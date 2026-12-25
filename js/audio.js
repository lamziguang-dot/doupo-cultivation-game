/* =====================================================================
   古風玄幻 × 鋼之煉金術師風格多場景音樂與專屬音效引擎
   - 支援 Web Audio API 五聲音階／交響合成（免外掛離線可播）
   - 預留外部 .mp3 音檔載入接口（EXTERNAL_AUDIO_URLS）
   - 支援右上角開關、音量滑桿與首次點擊解鎖 AudioContext
   ===================================================================== */
window.DOUPO_AUDIO = (() => {
  // ★ 外部壓縮音檔接口（已自動接入 Free Asian Music Pack 無縫循環壓縮版 .m4a，總體積僅 3.1 MB！）
  const EXTERNAL_AUDIO_URLS = {
    cultivate: 'assets/music/bgm_cultivate.m4a', // 主畫面／洞府大廳：The Dragon's Dream (Loop)
    story:     'assets/music/bgm_story.m4a',     // 主線劇情過場：Wind from the East (Loop)
    battle:    'assets/music/bgm_battle.m4a',    // 實戰打鬥競技：Steel and Spirit (Loop)
    alchemy:   'assets/music/bgm_alchemy.m4a',   // 異火煉丹融火：Echoes of the Old Temple (Loop)
    auction:   'assets/music/bgm_auction.m4a',   // 拍賣行與坊市：Jade River (Loop)
    plaza:     'assets/music/bgm_plaza.m4a'      // 烏坦城江湖廣場：The Village Beyond the Clouds (Loop)
  };

  // ★ 開獎與互動外部音效替換接口（填入 .mp3/.m4a/.wav 路徑即自動改播外部音檔，留空則使用內建玄幻合成音效）
  const EXTERNAL_SFX_URLS = {
    gacha_charge: '', // 例：'assets/sfx/gacha_charge.mp3'（聚靈法陣蓄力加速音）
    gacha_huang:  '', // 例：'assets/sfx/gacha_huang.mp3'（黃階・微弱靈光）
    gacha_xuan:   '', // 例：'assets/sfx/gacha_xuan.mp3'（玄階・湛藍氣浪）
    gacha_di:     '', // 例：'assets/sfx/gacha_di.mp3'（地階・紫氣東來）
    gacha_tian:   ''  // 例：'assets/sfx/gacha_tian.mp3'（天階／異火・金光震屏）
  };

  let ctx = null;
  let masterGain = null;
  let enabled = true;
  let volume = 0.42; // 0..1 controlled by top-right slider
  let started = false;
  let audioUnlocked = false;
  let currentTrack = 'cultivate';
  let timerId = null;
  let step = 0;
  let externalAudioEl = null;
  const audioCache = {};

  // D Minor / Chinese Pentatonic (D E F G A Bb C) frequencies
  const N = {
    D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.00, A2: 110.00, Bb2: 116.54, B2: 123.47, C3: 130.81,
    D3: 146.83, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Gs3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00
  };

  const TRACKS = {
    cultivate: {
      name: '〈龍夢東方・洞府大廳〉(The Dragon\'s Dream)',
      bpm: 84,
      bass:   [N.D2, 0, N.A2, 0, N.G2, 0, N.A2, 0, N.C3, 0, N.G2, 0, N.A2, 0, N.D2, 0],
      arp:    [N.D4, N.E4, N.A4, N.D5, N.G3, N.D4, N.A4, N.G4, N.C4, N.G4, N.E4, N.A4, N.A3, N.E4, N.D4, N.A4],
      melody: [N.A4, 0, N.C5, N.A4, N.G4, 0, N.E4, 0, N.D4, 0, N.E4, N.G4, N.A4, 0, N.D5, 0],
      leadType: 'strings',
      drums: false
    },
    story: {
      name: '〈東風浩蕩・史詩劇情〉(Wind from the East)',
      bpm: 78,
      bass:   [N.A2, 0, N.E2, 0, N.F2, 0, N.C3, 0, N.D2, 0, N.A2, 0, N.E2, 0, N.E2, 0],
      arp:    [N.A3, N.E4, N.C4, N.E4, N.F3, N.C4, N.A3, N.C4, N.D3, N.A3, N.F3, N.A3, N.E3, N.B3, N.Gs3, N.B3],
      melody: [N.E4, 0, N.A4, N.B4, N.C5, 0, N.B4, N.A4, N.F4, 0, N.A4, N.G4, N.E4, 0, N.Gs4, 0],
      leadType: 'brass',
      drums: 'timpani'
    },
    battle: {
      name: '〈鋼魂戰意・鬥技對決〉(Steel and Spirit)',
      bpm: 142,
      bass:   [N.D2, N.D2, N.D3, N.D2, N.Bb2, N.Bb2, N.F2, N.Bb2, N.G2, N.G2, N.D2, N.G2, N.A2, N.A2, N.E2, N.A2],
      arp:    [N.D4, N.F4, N.A4, N.D5, N.Bb3, N.D4, N.F4, N.Bb4, N.G3, N.Bb3, N.D4, N.G4, N.A3, N.Cs4, N.E4, N.A4],
      melody: [N.D5, 0, N.C5, N.D5, N.F5, 0, N.E5, N.D5, N.Bb4, 0, N.C5, N.D5, N.A4, 0, N.Cs5, 0],
      leadType: 'brass',
      drums: 'war'
    },
    alchemy: {
      name: '〈古剎迴響・異火丹鼎〉(Echoes of the Old Temple)',
      bpm: 92,
      bass:   [N.E2, 0, 0, 0, N.C3, 0, 0, 0, N.D2, 0, 0, 0, N.B2, 0, 0, 0],
      arp:    [N.E4, N.B4, N.G4, N.E5, N.C4, N.G4, N.E4, N.C5, N.D4, N.A4, N.Fs4, N.D5, N.B3, N.Fs4, N.B4, N.E5],
      melody: [N.B4, 0, N.C5, 0, N.G4, 0, N.E4, 0, N.A4, 0, N.Fs4, 0, N.B4, 0, 0, 0],
      leadType: 'choir',
      drums: false
    },
    auction: {
      name: '〈碧玉長河・拍賣坊市〉(Jade River)',
      bpm: 112,
      bass:   [N.G2, N.D3, N.B2, N.G2, N.C3, N.G3, N.E3, N.C3, N.D2, N.A2, N.Fs3, N.D3, N.G2, N.D3, N.B2, N.D3],
      arp:    [N.B4, N.G4, N.D4, N.G4, N.C5, N.G4, N.E4, N.G4, N.A4, N.Fs4, N.D4, N.Fs4, N.B4, N.G4, N.D4, N.B4],
      melody: [N.D5, 0, N.B4, N.G4, N.E5, 0, N.C5, 0, N.D5, N.C5, N.A4, N.Fs4, N.G4, 0, N.B4, 0],
      leadType: 'harp',
      drums: false
    },
    plaza: {
      name: '〈雲外山村・烏坦廣場〉(The Village Beyond the Clouds)',
      bpm: 116,
      bass:   [N.C3, 0, N.G2, 0, N.A2, 0, N.G2, 0, N.F2, 0, N.C3, 0, N.G2, 0, N.C3, 0],
      arp:    [N.C4, N.E4, N.G4, N.A4, N.G4, N.E4, N.D4, N.G4, N.C4, N.D4, N.E4, N.G4, N.A4, N.G4, N.E4, N.C5],
      melody: [N.G4, N.A4, N.C5, 0, N.A4, N.G4, N.E4, 0, N.D4, N.E4, N.G4, N.A4, N.C5, 0, 0, 0],
      leadType: 'flute',
      drums: 'light'
    }
  };

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    masterGain = ctx.createGain();
    masterGain.gain.value = enabled ? volume * 0.55 : 0;
    masterGain.connect(ctx.destination);
    return true;
  }

  function playTone(freq, dur, type, vol, attack = 0.04, detune = 0) {
    if (!ctx || !enabled || !freq) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (detune) osc.detune.setValueAtTime(detune, now);
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(type === 'sawtooth' ? 1450 : 2400, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), now + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(filt); filt.connect(g); g.connect(masterGain);
    osc.start(now); osc.stop(now + dur + 0.03);
  }

  function playNoiseBurst(dur, filterFreq, vol) {
    if (!ctx || !enabled) return;
    const bufSize = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = filterFreq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(filt); filt.connect(g); g.connect(masterGain);
    src.start();
  }

  function playDrum(kind) {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    if (kind === 'timpani') {
      osc.frequency.setValueAtTime(105, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.28);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    } else {
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    }
    osc.connect(g); g.connect(masterGain);
    osc.start(now); osc.stop(now + 0.36);
  }

  function stopExternalAudio() {
    if (externalAudioEl) {
      externalAudioEl.pause();
      externalAudioEl.currentTime = 0;
      externalAudioEl = null;
    }
  }

  function getOrCreateTrackAudio(trackName, url) {
    if (!audioCache[trackName]) {
      const a = new Audio(url);
      a.loop = true; // 確保所有背景音樂自動無縫循環播放
      a.preload = 'auto';
      a.volume = enabled ? volume : 0;
      audioCache[trackName] = a;
    }
    return audioCache[trackName];
  }

  function scheduleLoop() {
    if (timerId) { clearInterval(timerId); timerId = null; }
    stopExternalAudio();

    const extUrl = EXTERNAL_AUDIO_URLS[currentTrack];
    if (extUrl && enabled) {
      const a = getOrCreateTrackAudio(currentTrack, extUrl);
      a.loop = true;
      a.volume = volume;
      externalAudioEl = a;
      const playPromise = a.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => {
          audioUnlocked = true;
          removeUnlockListeners();
        }).catch(() => {
          // Autoplay Policy blocked before first user gesture — wait for gesture listener
        });
      }
      return;
    }

    const tr = TRACKS[currentTrack] || TRACKS.cultivate;
    const stepMs = Math.round((60 / tr.bpm / 2) * 1000);
    timerId = setInterval(() => {
      if (!enabled || !ctx || ctx.state !== 'running') return;
      const i = step % 16;
      const bNote = tr.bass[i], aNote = tr.arp[i], mNote = tr.melody[i];
      if (bNote) {
        playTone(bNote, 0.72, 'sawtooth', 0.15, 0.06, -5);
        playTone(bNote * 2, 0.65, 'triangle', 0.07, 0.06, 4);
      }
      if (aNote) playTone(aNote, 0.42, 'triangle', 0.11, 0.015);
      if (mNote) {
        if (tr.leadType === 'strings') {
          playTone(mNote, 0.95, 'sawtooth', 0.10, 0.14, -7);
          playTone(mNote, 0.95, 'sawtooth', 0.10, 0.14, 7);
        } else if (tr.leadType === 'brass') {
          playTone(mNote, 0.68, 'sawtooth', 0.13, 0.05, 0);
          playTone(mNote * 0.5, 0.68, 'triangle', 0.11, 0.05, 3);
        } else if (tr.leadType === 'choir') {
          playTone(mNote, 1.25, 'sine', 0.14, 0.22, -4);
          playTone(mNote * 1.5, 1.15, 'sine', 0.06, 0.26, 5);
        } else if (tr.leadType === 'harp') {
          playTone(mNote, 0.5, 'triangle', 0.14, 0.01);
          playTone(mNote * 2, 0.3, 'sine', 0.05, 0.01);
        } else {
          playTone(mNote, 0.52, 'sine', 0.14, 0.04);
          playTone(mNote * 2, 0.42, 'triangle', 0.04, 0.04);
        }
      }
      if (tr.drums === 'war' && (i % 4 === 0 || i === 14)) playDrum('war');
      if (tr.drums === 'timpani' && (i === 0 || i === 8)) playDrum('timpani');
      if (tr.drums === 'light' && i % 4 === 0) playDrum('timpani');
      step++;
    }, stepMs);
  }

  function unlockAndPlay(trackName) {
    ensureContext();
    started = true;
    if (trackName && TRACKS[trackName]) currentTrack = trackName;
    if (!enabled) return;
    if (externalAudioEl && externalAudioEl.paused) {
      externalAudioEl.loop = true;
      externalAudioEl.volume = volume;
      externalAudioEl.play().then(() => {
        audioUnlocked = true;
        removeUnlockListeners();
      }).catch(() => {});
    } else if (!externalAudioEl && !timerId) {
      scheduleLoop();
    }
  }

  function setTrack(trackName) {
    if (!TRACKS[trackName] || currentTrack === trackName) return;
    currentTrack = trackName;
    step = 0;
    if (started && enabled) scheduleLoop();
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, Number(v)));
    ensureContext();
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(enabled ? volume * 0.55 : 0.0001, ctx.currentTime, 0.05);
    }
    if (externalAudioEl) externalAudioEl.volume = enabled ? volume : 0;
    Object.values(audioCache).forEach(a => { a.volume = enabled ? volume : 0; });
  }

  function toggle() {
    ensureContext();
    enabled = !enabled;
    started = true;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(enabled ? volume * 0.55 : 0.0001, ctx.currentTime, 0.08);
    }
    if (externalAudioEl) {
      if (enabled) {
        externalAudioEl.loop = true;
        externalAudioEl.volume = volume;
        externalAudioEl.play().then(() => { audioUnlocked = true; removeUnlockListeners(); }).catch(() => {});
      } else {
        externalAudioEl.pause();
      }
    } else if (enabled && !timerId) {
      scheduleLoop();
    }
    return enabled;
  }

  // 專屬動作合成音效（低沉鬥氣、清脆金幣、天雷氣浪、火焰鐘鳴、天機尋寶閣四階開獎音效）
  function playSFX(kind) {
    if (!enabled) return;
    if (EXTERNAL_SFX_URLS[kind]) {
      try {
        const sfxEl = new Audio(EXTERNAL_SFX_URLS[kind]);
        sfxEl.volume = Math.min(1, volume * 1.15);
        sfxEl.play().catch(() => {});
        return;
      } catch (e) { /* fall back to Web Audio synthesis */ }
    }
    if (!ensureContext()) return;
    if (kind === 'qi') {
      playTone(146.83, 0.22, 'sine', 0.24, 0.01);
      playTone(220.00, 0.20, 'triangle', 0.14, 0.02);
      setTimeout(() => playTone(440.00, 0.18, 'sine', 0.10, 0.01), 50);
    } else if (kind === 'coin') {
      playTone(1318.5, 0.12, 'sine', 0.22, 0.004);
      setTimeout(() => playTone(1760.0, 0.22, 'triangle', 0.20, 0.004), 65);
    } else if (kind === 'breakthrough') {
      playNoiseBurst(0.55, 220, 0.36);
      playDrum('timpani');
      [293.66, 369.99, 440, 587.33, 880].forEach((f, idx) =>
        setTimeout(() => playTone(f, 0.58, 'sawtooth', 0.14, 0.02), idx * 70)
      );
    } else if (kind === 'flame_event') {
      playNoiseBurst(0.42, 620, 0.26);
      playTone(392.0, 0.85, 'sine', 0.22, 0.005);
      playTone(784.0, 0.65, 'triangle', 0.10, 0.005);
    } else if (kind === 'hit') {
      playDrum('war');
      playNoiseBurst(0.14, 480, 0.22);
      playTone(185, 0.14, 'sawtooth', 0.18, 0.005);
    } else if (kind === 'gavel') {
      playTone(660, 0.12, 'triangle', 0.22, 0.005);
      setTimeout(() => playTone(880, 0.2, 'sine', 0.18, 0.005), 80);
    } else if (kind === 'type_tick') {
      playTone(860 + Math.random() * 140, 0.028, 'sine', 0.045, 0.002);
    } else if (kind === 'gacha') {
      [440, 554.37, 659.25, 880].forEach((f, idx) =>
        setTimeout(() => playTone(f, 0.45, 'triangle', 0.16, 0.01), idx * 80)
      );
    } else if (kind === 'gacha_charge') {
      // 聚靈羅盤蓄力加速嗡鳴（持續約 0.8s 攀升）
      [146.83, 196.00, 261.63, 329.63, 440.00, 587.33].forEach((f, idx) =>
        setTimeout(() => {
          playTone(f, 0.24, 'triangle', 0.11 + idx * 0.018, 0.015);
          if (idx >= 3) playNoiseBurst(0.12, 650 + idx * 180, 0.09);
        }, idx * 115)
      );
    } else if (kind === 'gacha_huang') {
      playTone(523.25, 0.35, 'sine', 0.18, 0.01);
      setTimeout(() => playTone(659.25, 0.42, 'triangle', 0.14, 0.01), 70);
    } else if (kind === 'gacha_xuan') {
      playNoiseBurst(0.24, 900, 0.18);
      [392.0, 523.25, 659.25, 783.99].forEach((f, idx) =>
        setTimeout(() => playTone(f, 0.48, 'triangle', 0.16, 0.01), idx * 55)
      );
    } else if (kind === 'gacha_di') {
      playDrum('timpani');
      playNoiseBurst(0.36, 720, 0.24);
      [293.66, 440.0, 587.33, 659.25, 880.0].forEach((f, idx) =>
        setTimeout(() => playTone(f, 0.65, 'sawtooth', 0.13, 0.015, idx % 2 ? 5 : -5), idx * 55)
      );
    } else if (kind === 'gacha_tian') {
      // 天階／異火全螢幕金光爆發：重鼓＋雷嘯＋輝煌五聲金鐘和弦
      playDrum('timpani');
      playNoiseBurst(0.65, 420, 0.36);
      [293.66, 440.0, 587.33, 739.99, 880.0, 1174.66].forEach((f, idx) =>
        setTimeout(() => {
          playTone(f, 0.95, 'sawtooth', 0.15, 0.015, -6);
          playTone(f, 0.95, 'triangle', 0.14, 0.015, 6);
        }, idx * 58)
      );
    }
  }

  function handleUserGestureUnlock() {
    if (!enabled) return;
    unlockAndPlay(currentTrack);
  }

  function removeUnlockListeners() {
    window.removeEventListener('pointerdown', handleUserGestureUnlock, true);
    window.removeEventListener('click', handleUserGestureUnlock, true);
    window.removeEventListener('touchstart', handleUserGestureUnlock, true);
    window.removeEventListener('keydown', handleUserGestureUnlock, true);
  }

  window.addEventListener('pointerdown', handleUserGestureUnlock, true);
  window.addEventListener('click', handleUserGestureUnlock, true);
  window.addEventListener('touchstart', handleUserGestureUnlock, true);
  window.addEventListener('keydown', handleUserGestureUnlock, true);

  return {
    EXTERNAL_AUDIO_URLS,
    EXTERNAL_SFX_URLS,
    TRACKS,
    setTrack,
    setVolume,
    toggle,
    playSFX,
    getVolume: () => volume,
    isEnabled: () => enabled,
    isUnlocked: () => audioUnlocked,
    getActiveAudio: () => externalAudioEl,
    getTrackName: () => (TRACKS[currentTrack] ? TRACKS[currentTrack].name : '')
  };
})();
