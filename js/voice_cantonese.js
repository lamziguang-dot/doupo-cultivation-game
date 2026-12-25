/* =====================================================================
   廣東話（粵語 zh-HK）全角色人聲配音引擎
   - 優先載入外部錄音室配音檔（Gemini 3.8 Flash TTS / MiniMax / Fish Audio 匯出之 .m4a）
   - 自動選用瀏覽器最先進香港粵語自然語音（Microsoft Neural / Natural zh-HK 或 Apple Sin-Ji）
   - 為蕭炎、古薰兒、美杜莎、小醫仙、藥老、系統旁白分別調校專屬聲線、音調與地道粵語台詞
   ===================================================================== */
window.DOUPO_VOICE = (() => {
  // ★ 外部錄音室廣東話配音檔接口（可放 Gemini TTS / MiniMax / Fish Audio 產出之 .m4a）
  const EXTERNAL_VOICE_URLS = {
    // 'xiaoyan_lotus': 'assets/voices/xiaoyan_lotus.m4a',
    // 'xiaoyan_break': 'assets/voices/xiaoyan_break.m4a',
    // 'xuner_greet':   'assets/voices/xuner_greet.m4a',
    // 'medusa_greet':  'assets/voices/medusa_greet.m4a',
    // 'yixian_greet':  'assets/voices/yixian_greet.m4a',
    // 'yaolao_greet':  'assets/voices/yaolao_greet.m4a'
  };

  // 各角色專屬粵語聲線設定（性別偏好 + 音高 pitch + 語速 rate）
  const ROLE_PROFILES = {
    xiaoyan: { name: '蕭炎',   gender: 'male',   pitch: 1.05, rate: 1.04 },
    yaolao:  { name: '藥老',   gender: 'male',   pitch: 0.76, rate: 0.90 },
    xuner:   { name: '蕭薰兒', gender: 'female', pitch: 1.16, rate: 0.98 },
    medusa:  { name: '美杜莎', gender: 'female', pitch: 0.88, rate: 0.95 },
    yixian:  { name: '小醫仙', gender: 'female', pitch: 1.22, rate: 1.02 },
    system:  { name: '旁白',   gender: 'female', pitch: 1.00, rate: 1.02 }
  };

  // 地道香港廣東話（粵語）全場景語音台詞庫
  const CANTONESE_LINES = {
    xiaoyan_qi: [
      '鬥氣運轉！吸納天地靈氣！',
      '三十年河東，三十年河西，莫欺少年窮！',
      '焚訣全力運轉，修為再上一層樓！'
    ],
    xiaoyan_break: [
      '破！今次天劫，休想阻我突破境界！',
      '哈！終於突破成功，感受吓呢股全新嘅鬥氣！'
    ],
    xiaoyan_ruler: [
      '食我一記玄重尺，崩山裂石！',
      '重尺無鋒，睇你點樣擋住呢一擊！'
    ],
    xiaoyan_baji: [
      '八極崩！八重暗勁，同我破！'
    ],
    xiaoyan_wave: [
      '焰分噬浪尺！漫天火浪，橫掃八方！'
    ],
    xiaoyan_thunder: [
      '三千雷動！雷盾護體，睇你點打中我！'
    ],
    xiaoyan_lotus: [
      '異火融合！佛怒火蓮，同我一齊爆啦！',
      '睇清楚啦，呢朵就係毀滅天地嘅佛怒火蓮！'
    ],
    xiaoyan_dodge: [
      '太慢啦！完美閃避，食我破招反擊！',
      '呢啲招式對我冇用㗎，反擊！'
    ],
    xiaoyan_win: [
      '承讓啦！呢場對決，係我贏咗！',
      '強者之路，先啱啱開始咋！'
    ],
    yaolao_greet: [
      '桀桀，臭小子，今日修煉冇偷懶啩？等師父指點吓你啦！',
      '靈魂力量係煉藥師嘅根本，記住唔好俾心魔趁虛而入呀！'
    ],
    yaolao_daily: [
      '好徒兒，師父用靈魂傳音幫你加速修煉六十秒，快啲捉緊時間聚氣啦！'
    ],
    xuner_greet: [
      '哥哥，無論你喺低谷定係巔峰，喺薰兒心目中永遠係最耀眼嗰個。',
      '修煉咁辛苦，記得要好好休息呀，呢啲古族資源留返俾你用㗎！'
    ],
    xuner_daily: [
      '哥哥，呢份係薰兒專登為你準備嘅資源，千祈唔好同我客氣呀！'
    ],
    medusa_greet: [
      '哼，區區人族小子都敢直視本王？有膽量就攞出足以震懾帝國嘅實力嚟睇吓！',
      '有本王喺你身邊護道，邊個敢傷你分毫，本王定必踏平佢宗門！'
    ],
    medusa_daily: [
      '攞去啦，呢啲高階魔核同異火氣息，唔好丟咗本王嘅架！'
    ],
    yixian_greet: [
      '喺青山鎮咁耐，得你一個唔會因為厄難毒體而驚咗我……多謝你呀。',
      '我啱啱採咗好多珍稀藥草，全部留返俾你開爐煉丹啦！'
    ],
    yixian_daily: [
      '唔使擔心心魔呀，等我用清心藥香幫你調息安神啦！'
    ]
  };

  let enabled = true;
  let volume = 0.85;
  let cachedVoices = [];
  let activeExtAudio = null;
  let lastSpokenAt = 0;

  function loadVoices() {
    if (!('speechSynthesis' in window)) return [];
    const list = window.speechSynthesis.getVoices() || [];
    if (list.length) cachedVoices = list;
    return cachedVoices;
  }

  if ('speechSynthesis' in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function pickCantoneseVoice(gender) {
    const voices = cachedVoices.length ? cachedVoices : loadVoices();
    if (!voices.length) return null;

    // 1. Prioritize Hong Kong Cantonese (zh-HK / yue) voices
    const hk = voices.filter(v => {
      const lang = (v.lang || '').toLowerCase();
      const name = (v.name || '').toLowerCase();
      return lang.includes('zh-hk') || lang.includes('yue') || name.includes('hong kong') || name.includes('cantonese') || name.includes('wanlung') || name.includes('hiumaan') || name.includes('hiugaai') || name.includes('sin-ji') || name.includes('sinji');
    });

    if (hk.length) {
      // Score voices: prefer Natural/Neural/Online + matching gender!
      const scored = hk.map(v => {
        const nm = (v.name || '').toLowerCase();
        let score = 0;
        if (nm.includes('natural') || nm.includes('neural') || nm.includes('online')) score += 40;
        if (gender === 'male' && (nm.includes('wanlung') || nm.includes('male') || nm.includes('danny'))) score += 30;
        if (gender === 'female' && (nm.includes('hiumaan') || nm.includes('hiugaai') || nm.includes('sin-ji') || nm.includes('tracy') || nm.includes('female'))) score += 30;
        return { v, score };
      }).sort((a, b) => b.score - a.score);
      return scored[0].v;
    }

    // 2. Fallback to Traditional Chinese (zh-TW) or zh-CN if browser lacks zh-HK pack
    const tw = voices.find(v => (v.lang || '').toLowerCase().includes('zh-tw'));
    if (tw) return tw;
    return voices.find(v => (v.lang || '').toLowerCase().startsWith('zh')) || voices[0];
  }

  function stop() {
    if (activeExtAudio) {
      activeExtAudio.pause();
      activeExtAudio.currentTime = 0;
      activeExtAudio = null;
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  function speakText(role, text, clipKey = '') {
    if (!enabled || !text) return false;
    const now = Date.now();
    // Gentle throttle for rapid clicking (except urgent battle/NPC dialogue)
    if (clipKey === 'xiaoyan_qi' && now - lastSpokenAt < 2600) return false;
    lastSpokenAt = now;

    stop();

    // Priority 1: Studio external .m4a Cantonese voice clip if provided
    if (clipKey && EXTERNAL_VOICE_URLS[clipKey]) {
      activeExtAudio = new Audio(EXTERNAL_VOICE_URLS[clipKey]);
      activeExtAudio.volume = volume;
      activeExtAudio.play().catch(() => {});
      return true;
    }

    // Priority 2: Browser Hong Kong Cantonese Neural SpeechSynthesis
    if (!('speechSynthesis' in window)) return false;
    try {
      const prof = ROLE_PROFILES[role] || ROLE_PROFILES.xiaoyan;
      const cleanText = String(text).replace(/[「」『』（）()【】✨🔥⚡💥🛡️🐾💖🎁👴💚🐍💜]/g, '').trim();
      if (!cleanText) return false;
      const utter = new SpeechSynthesisUtterance(cleanText);
      const voice = pickCantoneseVoice(prof.gender);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang || 'zh-HK';
      } else {
        utter.lang = 'zh-HK';
      }
      utter.pitch = prof.pitch;
      utter.rate = prof.rate;
      utter.volume = Math.max(0.1, Math.min(1, volume));
      window.speechSynthesis.speak(utter);
      return true;
    } catch (e) {
      return false;
    }
  }

  function speakClip(clipKey) {
    const pool = CANTONESE_LINES[clipKey];
    if (!pool || !pool.length) return false;
    const role = clipKey.split('_')[0] || 'xiaoyan';
    const line = pool[Math.floor(Math.random() * pool.length)];
    return speakText(role, line, clipKey);
  }

  function toggle() {
    enabled = !enabled;
    if (!enabled) stop();
    return enabled;
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, Number(v)));
    if (activeExtAudio) activeExtAudio.volume = volume;
  }

  function getActiveVoiceInfo() {
    const m = pickCantoneseVoice('male');
    const f = pickCantoneseVoice('female');
    return {
      male: m ? `${m.name} (${m.lang})` : '系統預設粵語男聲 (zh-HK)',
      female: f ? `${f.name} (${f.lang})` : '系統預設粵語女聲 (zh-HK)'
    };
  }

  return {
    EXTERNAL_VOICE_URLS,
    ROLE_PROFILES,
    CANTONESE_LINES,
    speakText,
    speakClip,
    stop,
    toggle,
    setVolume,
    isEnabled: () => enabled,
    getActiveVoiceInfo
  };
})();
