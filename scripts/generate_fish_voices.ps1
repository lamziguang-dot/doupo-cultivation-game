# =====================================================================
# 一鍵批次生成 Fish Audio 真人級普通話語音包（並自動壓縮為超小 .m4a 供 GitHub Pages 使用）
# 用法範例：
#   powershell -ExecutionPolicy Bypass -File scripts\generate_fish_voices.ps1 -ApiKey "你的_FISH_API_KEY"
# =====================================================================
param(
  [Parameter(Mandatory=$true)]
  [string]$ApiKey,
  [string]$Model = 's3-pro-free',
  # 可替換為你在 https://fish.audio/zh-CN/voices 挑選的 32 碼角色聲線 reference_id
  [string]$RefXiaoyan = '',
  [string]$RefXuner   = '',
  [string]$RefMedusa  = '',
  [string]$RefYixian  = '',
  [string]$RefYaolao  = '',
  [string]$RefYunyun  = '',
  [string]$RefVillain = ''
)

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root 'assets\voices'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$ff = 'C:\Users\User\AppData\Local\JianyingPro\Apps\3.9.0.9723\ffmpeg.exe'

$refs = @{
  xiaoyan = $RefXiaoyan; xuner = $RefXuner; medusa = $RefMedusa;
  yixian = $RefYixian; yaolao = $RefYaolao; yunyun = $RefYunyun; villain = $RefVillain
}

$clips = @(
  @{ key='xiaoyan_qi';      role='xiaoyan'; text='[excited] 三十年河東，三十年河西，莫欺少年窮！' },
  @{ key='xiaoyan_break';   role='xiaoyan'; text='[excited] 給我破！區區天劫，休想攔住我登臨巔峰！' },
  @{ key='xiaoyan_ruler';   role='xiaoyan'; text='[angry] 吃我一記玄重尺，崩山裂石！' },
  @{ key='xiaoyan_baji';    role='xiaoyan'; text='[excited] 八極崩！八重暗勁，給我破！' },
  @{ key='xiaoyan_wave';    role='xiaoyan'; text='[excited] 焰分噬浪尺！漫天火浪，席捲八方！' },
  @{ key='xiaoyan_thunder'; role='xiaoyan'; text='[confident] 三千雷動！雷盾護體，看你如何傷我！' },
  @{ key='xiaoyan_lotus';   role='xiaoyan'; text='[shouting] 異火融合！佛怒火蓮，給我爆吧！' },
  @{ key='xiaoyan_dodge';   role='xiaoyan'; text='[confident] 太慢了！完美閃避，吃我一記破招反擊！' },
  @{ key='xiaoyan_win';     role='xiaoyan'; text='[happy] 承讓了！這場對決，是我贏了！' },
  @{ key='villain_charge';  role='villain'; text='[angry] 狂妄小輩，接我這招絕命必殺！' },
  @{ key='yaolao_greet';    role='yaolao';  text='[laughing] 哈哈，臭小子，今天修煉可沒有偷懶吧？來，讓為師指點你幾句。' },
  @{ key='yaolao_daily';    role='yaolao';  text='[happy] 好徒兒，為師以靈魂傳音助你加速修煉六十秒，快抓緊聚氣！' },
  @{ key='yaolao_gift';     role='yaolao';  text='[happy] 喲，還算你小子有孝心，這份靈材為師笑納了！' },
  @{ key='xuner_greet';     role='xuner';   text='[gentle] 蕭炎哥哥，無論處於低谷還是巔峰，在薰兒心中，你永遠是最耀眼的那個人。' },
  @{ key='xuner_daily';     role='xuner';   text='[happy] 哥哥，這是我特意為你準備的古族資源，快收下吧，別跟我客氣呀。' },
  @{ key='xuner_gift';      role='xuner';   text='[happy] 謝謝哥哥！只要是哥哥送的東西，薰兒都很喜歡。' },
  @{ key='medusa_greet';    role='medusa';  text='[cold] 哼，區區人族小子也敢直視本王？有膽量就拿出震懾帝國的實力來！' },
  @{ key='medusa_daily';    role='medusa';  text='[confident] 拿去吧，這些高階魔核與異火氣息，別丟了本王護道的顏面。' },
  @{ key='medusa_gift';     role='medusa';  text='[soft] 算你有點誠意……這份厚禮，本王便勉強收下了。' },
  @{ key='yixian_greet';    role='yixian';  text='[gentle] 在青山鎮這麼久，只有你不會因為我的厄難毒體而害怕疏遠我，謝謝你。' },
  @{ key='yixian_daily';    role='yixian';  text='[gentle] 別太勉強自己啦，讓我用清心藥香幫你調息安神，把心魔都驅散吧！' },
  @{ key='yixian_gift';     role='yixian';  text='[happy] 哇，這是送給我的嗎？和你在一起歷練，每天都很安心呢！' },
  @{ key='yunyun_greet';    role='yunyun';  text='[sigh] 魔獸山脈一別，沒想到你竟已成長至此，這份毅力確實令人刮目相看。' },
  @{ key='yunyun_daily';    role='yunyun';  text='[gentle] 這縷雲嵐青風劍意便贈予你護體，願你前路順遂，早日平復心魔。' },
  @{ key='yunyun_gift';     role='yunyun';  text='[soft] 你有心了，這份心意我會好好珍藏的。' }
)

$manifest = @()
foreach ($c in $clips) {
  Write-Host "正在透過 Fish Audio 生成：$($c.key)..."
  $body = @{ text = $c.text; format = 'mp3'; mp3_bitrate = 64 }
  $rId = $refs[$c.role]
  if (-not [string]::IsNullOrWhiteSpace($rId)) { $body['reference_id'] = $rId.Trim() }
  $json = $body | ConvertTo-Json -Compress
  $tmpMp3 = Join-Path $outDir ($c.key + '.tmp.mp3')
  $outM4a = Join-Path $outDir ($c.key + '.m4a')

  Invoke-WebRequest -Uri 'https://api.fish.audio/v1/tts' -Method POST `
    -Headers @{ 'Authorization'="Bearer $ApiKey"; 'model'=$Model } `
    -ContentType 'application/json; charset=utf-8' `
    -Body ([System.Text.Encoding]::UTF8.GetBytes($json)) `
    -OutFile $tmpMp3

  if (Test-Path $ff) {
    & $ff -y -hide_banner -loglevel error -i $tmpMp3 -vn -c:a aac -ac 1 -ar 22050 -b:a 32k -movflags +faststart $outM4a
    Remove-Item $tmpMp3 -Force
    $kb = [math]::Round((Get-Item $outM4a).Length / 1024, 1)
    Write-Host "  -> 完成：$($c.key).m4a ($kb KB)" -ForegroundColor Green
  } else {
    Move-Item $tmpMp3 (Join-Path $outDir ($c.key + '.mp3')) -Force
  }
  $manifest += $c.key
}

$manifest | ConvertTo-Json -Compress | Set-Content (Join-Path $outDir 'manifest.json') -Encoding UTF8
Write-Host "`n全部 $($manifest.Count) 條 Fish Audio 真人語音已生成並寫入 assets/voices/manifest.json！" -ForegroundColor Cyan
