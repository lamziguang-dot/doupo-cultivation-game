# =====================================================================
# 鬥破：一念分歧錄 — 開發伺服器 + Fish Audio 零 CORS 語音代理與自動壓縮存檔
# =====================================================================
$root = 'c:\Users\User\Downloads\Coding Animation\doupo-cultivation-game'
$voicesDir = Join-Path $root 'assets\voices'
New-Item -ItemType Directory -Force -Path $voicesDir | Out-Null

$ffmpegPath = 'C:\Users\User\AppData\Local\JianyingPro\Apps\3.9.0.9723\ffmpeg.exe'
$mime = @{
  '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8';
  '.js'='application/javascript; charset=utf-8'; '.json'='application/json; charset=utf-8';
  '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.png'='image/png'; '.svg'='image/svg+xml';
  '.m4a'='audio/mp4'; '.mp3'='audio/mpeg'; '.ogg'='audio/ogg'; '.wav'='audio/wav'
}

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add('http://127.0.0.1:8766/')
$listener.Start()
Write-Output 'GAME_SERVER_V4_FISH_PROXY_READY'

while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  try {
    $req = $ctx.Request
    $res = $ctx.Response
    $localPath = $req.Url.LocalPath

    # 1. Official Fish Audio TTS Proxy (/api/fish-tts) — solves browser CORS & auto-saves compressed .m4a!
    if ($localPath -eq '/api/fish-tts' -and $req.HttpMethod -eq 'POST') {
      $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
      $bodyStr = $reader.ReadToEnd()
      $reader.Close()
      $payload = $bodyStr | ConvertFrom-Json

      $apiKey = [string]$payload.apiKey
      $model = if ($payload.model) { [string]$payload.model } else { 's1' }
      $refId = [string]$payload.reference_id
      $text = [string]$payload.text
      $cacheKey = ([string]$payload.cacheKey) -replace '[^a-zA-Z0-9_\-]', ''

      if ([string]::IsNullOrWhiteSpace($apiKey) -or [string]::IsNullOrWhiteSpace($text)) {
        $res.StatusCode = 400
        $err = [System.Text.Encoding]::UTF8.GetBytes('{"error":"Missing apiKey or text"}')
        $res.ContentType = 'application/json; charset=utf-8'
        $res.OutputStream.Write($err, 0, $err.Length)
        $res.Close()
        continue
      }

      # Check local pre-cached .m4a first!
      if ($cacheKey) {
        $cachedM4a = Join-Path $voicesDir ($cacheKey + '.m4a')
        if (Test-Path $cachedM4a -PathType Leaf) {
          $bytes = [System.IO.File]::ReadAllBytes($cachedM4a)
          $res.ContentType = 'audio/mp4'
          $res.ContentLength64 = $bytes.Length
          $res.OutputStream.Write($bytes, 0, $bytes.Length)
          $res.Close()
          continue
        }
      }

      $fishBodyObj = @{ text = $text; format = 'mp3'; mp3_bitrate = 64 }
      if (-not [string]::IsNullOrWhiteSpace($refId)) {
        $fishBodyObj['reference_id'] = $refId.Trim()
      }
      $fishJson = $fishBodyObj | ConvertTo-Json -Compress
      $fishBytes = [System.Text.Encoding]::UTF8.GetBytes($fishJson)

      $httpReq = [System.Net.HttpWebRequest]::Create('https://api.fish.audio/v1/tts')
      $httpReq.Method = 'POST'
      $httpReq.ContentType = 'application/json'
      $httpReq.Headers.Add('Authorization', "Bearer $apiKey")
      $httpReq.Headers.Add('model', $model)
      $httpReq.ContentLength = $fishBytes.Length
      $reqStream = $httpReq.GetRequestStream()
      $reqStream.Write($fishBytes, 0, $fishBytes.Length)
      $reqStream.Close()

      try {
        $httpRes = $httpReq.GetResponse()
        $ms = New-Object System.IO.MemoryStream
        $httpRes.GetResponseStream().CopyTo($ms)
        $httpRes.Close()
        $mp3Data = $ms.ToArray()

        # Auto-compress to tiny .m4a in assets/voices/ so GitHub Pages gets real Fish Audio clips for free!
        if ($cacheKey -and (Test-Path $ffmpegPath)) {
          $tmpMp3 = Join-Path $voicesDir ($cacheKey + '.tmp.mp3')
          $outM4a = Join-Path $voicesDir ($cacheKey + '.m4a')
          [System.IO.File]::WriteAllBytes($tmpMp3, $mp3Data)
          & $ffmpegPath -y -hide_banner -loglevel error -i $tmpMp3 -vn -c:a aac -ac 1 -ar 22050 -b:a 32k -movflags +faststart $outM4a
          Remove-Item $tmpMp3 -Force -ErrorAction SilentlyContinue
          if (Test-Path $outM4a) {
            # Update manifest.json automatically
            $manifestPath = Join-Path $voicesDir 'manifest.json'
            $keys = @()
            if (Test-Path $manifestPath) {
              try { $keys = @((Get-Content $manifestPath -Raw | ConvertFrom-Json)) } catch { $keys = @() }
            }
            if ($keys -notcontains $cacheKey) {
              $keys += $cacheKey
              $keys | ConvertTo-Json -Compress | Set-Content $manifestPath -Encoding UTF8
            }
          }
        }

        $res.ContentType = 'audio/mpeg'
        $res.ContentLength64 = $mp3Data.Length
        $res.OutputStream.Write($mp3Data, 0, $mp3Data.Length)
      } catch [System.Net.WebException] {
        $status = 502
        $detail = $_.Exception.Message
        if ($_.Exception.Response) {
          $status = [int]$_.Exception.Response.StatusCode
          $sr = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
          $detail = $sr.ReadToEnd()
          $sr.Close()
        }
        $res.StatusCode = $status
        $errObj = @{ error = $detail } | ConvertTo-Json -Compress
        $errBytes = [System.Text.Encoding]::UTF8.GetBytes($errObj)
        $res.ContentType = 'application/json; charset=utf-8'
        $res.OutputStream.Write($errBytes, 0, $errBytes.Length)
      }
      $res.Close()
      continue
    }

    # 2. Static Game File Serving
    $rel = $localPath.TrimStart('/')
    if ([string]::IsNullOrEmpty($rel)) { $rel = 'index.html' }
    $full = Join-Path $root ($rel -replace '/', '\')
    if (Test-Path $full -PathType Leaf) {
      $ext = [System.IO.Path]::GetExtension($full).ToLower()
      $res.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
      $res.Headers.Add('Cache-Control', 'no-cache')
      $bytes = [System.IO.File]::ReadAllBytes($full)
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $res.StatusCode = 404
    }
  } catch {}
  try { $ctx.Response.Close() } catch {}
}
