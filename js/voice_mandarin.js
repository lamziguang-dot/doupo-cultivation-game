/* =====================================================================
   最先進普通話（國語 zh-CN）全角色情感配音引擎
   支援三層真人級語音架構（自動由高到低無縫切換）：
   1. 外部錄音室配音檔（assets/voices/*.m4a）
   2. 官方 2026 電影級 AI 語音 API 直連（Google Gemini TTS / MiniMax Speech-02，純本地 Key）
   3. 瀏覽器高階神經普通話引擎（優先鎖定 Microsoft Xiaoxiao/Yunxi/Yunjian/Xiaoyi Natural
      與 Google 神經普通話，並加入「情緒解析＋自然換氣停頓＋角色聲線區分」）
   ===================================================================== */
window.DOUPO_VOICE = (() => {
  const CFG_KEY = 'doupo_mandarin_voice_cfg_v1';

  // ★ Tier 1：外部錄音室普通話配音檔接口（可放 MiniMax / Gemini TTS / CosyVoice 2 匯出之 .m4a）
  const EXTERNAL_VOICE_URLS = {
    // 'xiaoyan_lotus': 'assets/voices/xiaoyan_lotus.m4a',
    // 'xuner_greet':   'assets/voices/xuner_greet.m4a'
  };

  // 全原著 25+ 角色專屬普通話聲線與真人演繹情緒設定
  const ROLE_PROFILES = {
    xiaoyan: {
      name: '蕭炎', gender: 'male', pitch: 1.03, rate: 1.04,
      edgePref: ['yunxi', 'yunjian', 'yunyang'],
      geminiVoice: 'Puck', minimaxVoice: 'male-qn-qingse',
      actingStyle: '熱血不屈的少年英雄普通話，聲音清亮有爆發力，帶點少年意氣與堅定'
    },
    yaolao: {
      name: '藥老（藥塵）', gender: 'male', pitch: 0.80, rate: 0.91,
      edgePref: ['yunyang', 'yunjian', 'yunxi'],
      geminiVoice: 'Algenib', minimaxVoice: 'male-qn-jingying',
      actingStyle: '慈祥灑脫又略帶頑童笑意的九品煉藥大宗師老者普通話，語氣從容溫厚'
    },
    xuner: {
      name: '蕭薰兒（古薰兒）', gender: 'female', pitch: 1.12, rate: 0.96,
      edgePref: ['xiaoxiao', 'hsiaochen', 'xiaoyi'],
      geminiVoice: 'Aoede', minimaxVoice: 'female-shaonv',
      actingStyle: '溫柔清甜、端莊深情的古風少女普通話，語氣輕柔似水卻暗藏堅定'
    },
    medusa: {
      name: '美杜莎女王（彩鱗）', gender: 'female', pitch: 0.88, rate: 0.94,
      edgePref: ['xiaoxiao', 'hsiaoyu', 'xiaoyi'],
      geminiVoice: 'Kore', minimaxVoice: 'female-yujie',
      actingStyle: '冷豔霸氣、高傲威嚴的女王御姐普通話，語調凌厲中偶爾流露一絲柔情'
    },
    yixian: {
      name: '小醫仙', gender: 'female', pitch: 1.16, rate: 0.98,
      edgePref: ['xiaoyi', 'xiaoxiao', 'hsiaochen'],
      geminiVoice: 'Sulafat', minimaxVoice: 'female-tianmei',
      actingStyle: '清澈溫軟、善解人意的治癒系少女普通話，語氣真誠帶著淡淡關切'
    },
    yunyun: {
      name: '雲韻', gender: 'female', pitch: 0.96, rate: 0.93,
      edgePref: ['hsiaochen', 'xiaoxiao', 'xiaoyi'],
      geminiVoice: 'Gacrux', minimaxVoice: 'female-chengshu',
      actingStyle: '溫婉清冷、雍容克制的宗主女聲普通話，帶著淡淡的宿命感與隱忍'
    },
    yafei: {
      name: '雅妃', gender: 'female', pitch: 1.02, rate: 1.00,
      edgePref: ['xiaoxiao', 'xiaoyi'],
      geminiVoice: 'Aoede', minimaxVoice: 'female-yujie',
      actingStyle: '機敏優雅、嫵媚大氣的拍賣會首席御姐普通話，字正腔圓帶笑意'
    },
    nalan: {
      name: '納蘭嫣然', gender: 'female', pitch: 1.08, rate: 1.02,
      edgePref: ['xiaoyi', 'xiaoxiao'],
      geminiVoice: 'Kore', minimaxVoice: 'female-shaonv',
      actingStyle: '高傲清冷、語氣鋒利的大小姐普通話'
    },
    villain: {
      name: '魂殿強者／強敵', gender: 'male', pitch: 0.74, rate: 0.95,
      edgePref: ['yunjian', 'yunyang', 'yunxi'],
      geminiVoice: 'Fenrir', minimaxVoice: 'male-qn-badao',
      actingStyle: '陰冷霸道、極具壓迫感的反派強者普通話，語氣森寒桀驁'
    },
    narrator: {
      name: '史詩旁白', gender: 'male', pitch: 0.90, rate: 0.96,
      edgePref: ['yunyang', 'yunjian', 'xiaoxiao'],
      geminiVoice: 'Charon', minimaxVoice: 'male-qn-jingying',
      actingStyle: '大氣磅礴、富有電影紀錄片質感的玄幻史詩說書人普通話'
    }
  };

  // 全角色自然口語普通話台詞庫（配合情感語氣詞與真實斷句）
  const MANDARIN_LINES = {
    xiaoyan_qi: [
      '鬥氣運轉，吐納天地靈氣！',
      '三十年河東，三十年河西……莫欺少年窮！',
      '焚訣全開！這股熾熱的鬥氣，正在節節攀升！'
    ],
    xiaoyan_break: [
      '給我破！區區天劫，休想攔住我登臨巔峰！',
      '成功了！這就是全新境界的力量嗎，真是暢快！'
    ],
    xiaoyan_ruler: [
      '吃我一記玄重尺，崩山裂石！',
      '重尺無鋒，接招吧！'
    ],
    xiaoyan_baji: [
      '八極崩！八重暗勁，給我破開防禦！'
    ],
    xiaoyan_wave: [
      '焰分噬浪尺！漫天火浪，席捲八方！'
    ],
    xiaoyan_thunder: [
      '三千雷動！雷盾護體，看你如何傷我！'
    ],
    xiaoyan_lotus: [
      '異火融合……佛怒火蓮，給我爆吧！',
      '見識一下吧，這就是毀天滅地的佛怒火蓮！'
    ],
    xiaoyan_dodge: [
      '太慢了！完美閃避……吃我一記破招反擊！',
      '破綻百出！看我極限反擊！'
    ],
    xiaoyan_win: [
      '承讓了！這場對決，是我贏了！',
      '強者之路，這才剛剛開始。'
    ],
    villain_charge: [
      '哼，受死吧！接我這招絕命必殺！',
      '狂妄小輩，讓你見識真正的殺招！',
      '桀桀桀……你的靈魂，歸我魂殿了！'
    ],
    yaolao_greet: [
      '哈哈，臭小子，今天修煉可沒有偷懶吧？來，讓為師指點你幾句。',
      '記住了，靈魂力量才是煉藥師的根本，切忌急躁讓心魔乘虛而入。'
    ],
    yaolao_daily: [
      '好徒兒，為師以靈魂傳音助你催動焚訣，這六十秒修煉速度翻倍，快抓緊聚氣！'
    ],
    yaolao_gift: [
      '喲，還算你小子有孝心！這份靈材品質不錯，為師就笑納了。'
    ],
    xuner_greet: [
      '蕭炎哥哥，無論處於低谷還是巔峰，在薰兒心中，你永遠是最耀眼的那個人。',
      '修煉再忙也要照顧好自己呀，這些古族的修煉資源，薰兒一直替你留著呢。'
    ],
    xuner_daily: [
      '哥哥，這是我特意為你準備的古族資源，快收下吧，別跟我客氣呀。'
    ],
    xuner_gift: [
      '謝謝哥哥！只要是哥哥送的東西，薰兒都很喜歡。'
    ],
    medusa_greet: [
      '哼，區區人族小子也敢直視本王？想讓本王高看一眼，就拿出震懾帝國的實力來！',
      '既然結下盟約，有本王為你護道，誰敢傷你分毫，本王便踏平其宗門！'
    ],
    medusa_daily: [
      '拿去吧，這些高階魔核與異火氣息，別丟了本王護道的顏面。'
    ],
    medusa_gift: [
      '算你有點誠意……這份厚禮，本王便勉強收下了。'
    ],
    yixian_greet: [
      '在青山鎮這麼久，只有你不會因為我的厄難毒體而害怕疏遠我……謝謝你。',
      '我剛採了好多珍稀藥草，全部留給你開爐煉丹，可別又炸爐了喲。'
    ],
    yixian_daily: [
      '別太勉強自己啦，讓我用清心藥香幫你調息安神，把心魔都驅散吧！'
    ],
    yixian_gift: [
      '哇，這是送給我的嗎？和你在一起歷練，每天都很安心呢！'
    ],
    yunyun_greet: [
      '世事難料……當年魔獸山脈一別，沒想到你如今已成長到如此地步。',
      '雲嵐宗與你的恩怨是非，我只盼能以和平收場，不再徒增無謂殺戮。'
    ],
    yunyun_daily: [
      '這縷雲嵐青風劍意便贈予你護體，願你前路順遂，早日平復心魔。'
    ],
    yunyun_gift: [
      '你有心了……這份心意，我會好好珍藏的。'
    ]
  };

  let enabled = true;
  let volume = 0.88;
  let cachedVoices = [];
  let activeAudio = null;
  let queueCancelToken = 0;
  let lastQuickAt = 0;
  const cloudBlobCache = {};

  // Cloud SOTA TTS Config (Fish Audio / MiniMax / Gemini — persisted in localStorage)
  let cloudCfg = {
    provider: 'fish',   // 'fish' (recommended!) | 'minimax' | 'gemini' | 'browser'
    apiKey: '',
    groupId: '',
    fishModel: 's3-pro-free', // 's3-pro-free' (免費!) | 's3-pro' | 's2.1-pro' | 's1'
    fishRefs: {
      xiaoyan:  '54bb123f256947d08eb184541793926d', // 青年男聲（清晰自然、充滿活力純男聲）
      xuner:    'faccba1a8ac54016bcfc02761285e67f', // 溫柔動聽女聲
      medusa:   '6d3b9742ddb841088cb9ff2dd43fa1a2', // INFJ高冷御姐
      yixian:   'fbe02f8306fc4d3d915e9871722a39d5', // 嘉嵐3.0柔和少女
      yaolao:   '3b61be4892cd4de8b09dd776fab213ac', // 古風老者
      yunyun:   'e069bd47f75d49a1bf6b8c7857f24ecd', // 古風小龍女溫婉成熟
      yafei:    '6ce7ea8ada884bf3889fa7c7fb206691', // 御女茉莉（嫵媚溫柔御姐女聲）
      nalan:    '5c353fdb312f4888836a9a5680099ef0', // 清亮少女
      villain:  '0131c3620512431c8b5a93d6aa307525', // 低沉古風強敵男聲
      narrator: '59cb5986671546eaa6ca8ae6f29f6d22'  // 央視配音（標準字正腔圓普通話大氣旁白）
    }
  };
  try {
    const raw = localStorage.getItem(CFG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const mergedRefs = { ...cloudCfg.fishRefs };
      if (parsed.fishRefs) {
        Object.entries(parsed.fishRefs).forEach(([k, v]) => { if (v) mergedRefs[k] = v; });
      }
      cloudCfg = {
        ...cloudCfg,
        ...parsed,
        fishRefs: mergedRefs
      };
    }
  } catch (e) {}

  // Auto-load pre-baked Fish Audio voice packs (voice_map.json + manifest.json) for 0ms & $0 GitHub Pages playback!
  const prebakedKeys = new Set();
  const prebakedMap = {};
  fetch('assets/voices/voice_map.json', { cache: 'no-cache' })
    .then(r => r.ok ? r.json() : {})
    .then(obj => {
      if (obj && typeof obj === 'object') {
        Object.entries(obj).forEach(([k, v]) => { prebakedMap[k] = v; });
      }
    })
    .catch(() => {});
  fetch('assets/voices/manifest.json', { cache: 'no-cache' })
    .then(r => r.ok ? r.json() : [])
    .then(arr => { if (Array.isArray(arr)) arr.forEach(k => prebakedKeys.add(k)); })
    .catch(() => {});

  // Helper: extract 32-hex Fish Audio reference_id even if user pastes a full fish.audio URL!
  function normalizeFishRef(input) {
    const str = String(input || '').trim();
    const m = str.match(/[a-f0-9]{32}/i);
    return m ? m[0].toLowerCase() : str;
  }

  function hashLineKey(role, text) {
    let h = 2166136261;
    const s = `${role}:${text}`;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `line_${role}_${(h >>> 0).toString(16)}`;
  }

  function buildFishEmotionText(role, rawText, cleanText) {
    const useBrackets = cloudCfg.fishModel && cloudCfg.fishModel !== 's1';
    const wrap = (tag) => useBrackets ? `[${tag}] ` : `(${tag}) `;
    const r = String(rawText || '');
    if (r.includes('大笑') || r.includes('哈哈') || r.includes('桀桀')) return wrap('laughing') + cleanText;
    if (r.includes('嘆') || r.includes('無奈')) return wrap('sigh') + cleanText;
    if (r.includes('冷笑') || r.includes('冷哼') || r.includes('怒') || r.includes('破！') || r.includes('爆')) return wrap('angry') + cleanText;
    if (r.includes('輕聲') || r.includes('溫柔') || r.includes('微柔') || role === 'xuner' || role === 'yixian') return wrap('gentle') + cleanText;
    if (role === 'xiaoyan' && (r.includes('！') || r.includes('!'))) return wrap('excited') + cleanText;
    return cleanText;
  }

  function saveCloudConfig(nextCfg) {
    if (nextCfg && nextCfg.fishRefs) {
      const cleaned = {};
      Object.entries(nextCfg.fishRefs).forEach(([k, v]) => { cleaned[k] = normalizeFishRef(v); });
      nextCfg = { ...nextCfg, fishRefs: { ...cloudCfg.fishRefs, ...cleaned } };
    }
    cloudCfg = { ...cloudCfg, ...nextCfg };
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cloudCfg)); } catch (e) {}
    return cloudCfg;
  }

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

  // Map ALL 49+ speaker names across main story, 36 quests, battles & NPCs with STRICT gender accuracy!
  function resolveRoleBySpeaker(speakerName) {
    const s = String(speakerName || '');
    if (!s || s.includes('旁白') || s.includes('系統')) return 'narrator';
    // Female characters -> STRICT female voices
    if (s.includes('薰兒') || s.includes('古薰兒')) return 'xuner';
    if (s.includes('美杜莎') || s.includes('彩鱗')) return 'medusa';
    if (s.includes('小醫仙') || s.includes('青鱗') || s.includes('紫妍')) return 'yixian';
    if (s.includes('雲韻') || s.includes('雲芝') || s.includes('曹穎')) return 'yunyun';
    if (s.includes('雅妃') || s.includes('夭夜')) return 'yafei';
    if (s.includes('納蘭') || s.includes('鳳清兒') || s.includes('花錦')) return 'nalan';
    // Male arrogant rivals / thugs / fierce bosses -> deep fierce male voice
    if (s.includes('魂') || s.includes('護法') || s.includes('韓楓') || s.includes('雲山') || s.includes('血宗') || s.includes('魔') || s.includes('慕骨') || s.includes('范凌') || s.includes('冰河谷') || s.includes('摘星') || s.includes('黃泉妖聖') || s.includes('紅名') || s.includes('敵') || s.includes('蕭寧') || s.includes('加列') || s.includes('白幫') || s.includes('藥幫') || s.includes('老生') || s.includes('柳擎') || s.includes('黑角') || s.includes('叛徒')) return 'villain';
    // Male young / protagonist characters -> young male voice
    if (s.includes('蕭炎') || s.startsWith('你') || s.includes('主角') || s.includes('林修崖') || s.includes('古妖') || s.includes('蕭鼎') || s.includes('蕭厲') || s.includes('蕭家暗衛') || s.includes('求帶') || s.includes('蕭傲天') || s.includes('弟子')) return 'xiaoyan';
    // Male elder / grandmaster / merchant characters -> mature elder male voice
    if (s.includes('藥老') || s.includes('藥塵') || s.includes('蕭戰') || s.includes('海波東') || s.includes('法獁') || s.includes('蘇千') || s.includes('古元') || s.includes('蕭玄') || s.includes('陀舍') || s.includes('玄空子') || s.includes('老者') || s.includes('天機') || s.includes('大管事') || s.includes('老黃牛') || s.includes('鬼市') || s.includes('菩提') || s.includes('淨蓮') || s.includes('長老')) return 'yaolao';
    return 'narrator';
  }

  function isCantoneseVoice(v) {
    if (!v) return false;
    const nm = (v.name || '').toLowerCase();
    const lang = (v.lang || '').toLowerCase();
    return (
      lang.includes('hk') ||
      lang.includes('yue') ||
      nm.includes('cantonese') ||
      nm.includes('hong kong') ||
      nm.includes('hongkong') ||
      nm.includes('hiugaai') ||
      nm.includes('hiumaan') ||
      nm.includes('wanlung') ||
      nm.includes('sinji') ||
      nm.includes('sin-ji') ||
      nm.includes('粵') ||
      nm.includes('廣東')
    );
  }

  // Pick the highest-realism Neural Mandarin (zh-CN / cmn / zh-TW) voice — STRICTLY excludes Cantonese!
  function pickMandarinVoice(role) {
    const voices = cachedVoices.length ? cachedVoices : loadVoices();
    if (!voices.length) return null;
    const prof = ROLE_PROFILES[role] || ROLE_PROFILES.narrator;

    const zh = voices.filter(v => {
      if (isCantoneseVoice(v)) return false;
      const lang = (v.lang || '').toLowerCase();
      return lang.startsWith('zh-cn') || lang.startsWith('cmn') || lang.startsWith('zh-hans') || lang.startsWith('zh-sg') || lang.startsWith('zh-tw') || lang.startsWith('zh-hant');
    });
    // NEVER fall back to a Hong Kong / Cantonese voice; returning null forces utter.lang = 'zh-CN'
    if (!zh.length) return null;

    const scored = zh.map(v => {
      const nm = (v.name || '').toLowerCase();
      const lang = (v.lang || '').toLowerCase();
      let score = 0;

      // Strongly prefer true Neural / Online / Natural / Google Mandarin voices!
      if (nm.includes('natural') || nm.includes('neural') || nm.includes('online')) score += 120;
      if (nm.includes('google') && (lang.includes('cn') || nm.includes('普通话') || nm.includes('mandarin'))) score += 95;
      if (nm.includes('tingting') || nm.includes('ting-ting') || nm.includes('meijia') || nm.includes('enhanced') || nm.includes('premium')) score += 75;
      if (lang.includes('zh-cn')) score += 20;

      // Character-specific neural voice match (e.g., Yunxi / Xiaoxiao / Yunjian / Xiaoyi / Yunyang)
      (prof.edgePref || []).forEach((kw, idx) => {
        if (nm.includes(kw)) score += (55 - idx * 12);
      });

      // Gender alignment
      const isMaleName = nm.includes('yunxi') || nm.includes('yunjian') || nm.includes('yunyang') || nm.includes('yunxia') || nm.includes('kangkang') || nm.includes('male') || nm.includes('yunjie');
      const isFemaleName = nm.includes('xiaoxiao') || nm.includes('xiaoyi') || nm.includes('hsiaochen') || nm.includes('hsiaoyu') || nm.includes('huihui') || nm.includes('yaoyao') || nm.includes('tingting') || nm.includes('female');
      if (prof.gender === 'male' && isMaleName) score += 35;
      if (prof.gender === 'female' && isFemaleName) score += 35;

      // Penalize legacy robotic SAPI Desktop voices when any neural voice exists
      if (nm.includes('desktop') || nm.includes('huihui') || nm.includes('yaoyao') || nm.includes('kangkang')) score -= 60;

      return { v, score };
    }).sort((a, b) => b.score - a.score);

    return scored[0].v;
  }

  // Analyze stage directions & punctuation to modulate human-like emotional pitch & cadence!
  function analyzeEmotion(rawText) {
    let pitchDelta = 0;
    let rateDelta = 0;
    const t = String(rawText || '');
    if (t.includes('輕笑') || t.includes('淺笑') || t.includes('溫柔') || t.includes('微柔') || t.includes('柔聲')) {
      pitchDelta += 0.04; rateDelta -= 0.05;
    } else if (t.includes('冷笑') || t.includes('冷哼') || t.includes('怒') || t.includes('喝') || t.includes('爆')) {
      pitchDelta -= 0.04; rateDelta += 0.06;
    } else if (t.includes('大笑') || t.includes('欣慰') || t.includes('哈哈') || t.includes('桀桀')) {
      pitchDelta += 0.05; rateDelta += 0.05;
    } else if (t.includes('嘆') || t.includes('低聲') || t.includes('……')) {
      pitchDelta -= 0.03; rateDelta -= 0.06;
    }
    return { pitchDelta, rateDelta };
  }

  // Clean out emojis and parenthetical stage cues so the actor performs them rather than reading them aloud!
  function cleanSpeechText(rawText) {
    return String(rawText || '')
      .replace(/（[^）]{1,14}）/g, '，')
      .replace(/\([^)]{1,14}\)/g, '，')
      .replace(/[「」『』【】✨🔥⚡💥🛡️🐾💖🎁👴💚🐍💜📜🌊🏆💔⚔️💎💰🌿🎭🎬]/g, '')
      .replace(/\s+/g, ' ')
      .replace(/^，+|，+$/g, '')
      .trim();
  }

  // Split text into natural breathing clauses for dramatic human pacing
  function splitClauses(text) {
    const parts = text.split(/(?<=[。！？；…]+)/).map(s => s.trim()).filter(Boolean);
    return parts.length ? parts : [text];
  }

  function stop() {
    queueCancelToken++;
    if (activeAudio) {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio = null;
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  // Tier 2: Official Cloud SOTA Mandarin TTS (Fish Audio S1/S2/S3 | MiniMax Speech-02 | Gemini TTS)
  async function tryCloudSotaTTS(role, rawText, text, token, clipKey = '') {
    if (!cloudCfg.apiKey || cloudCfg.provider === 'browser') return false;
    const prof = ROLE_PROFILES[role] || ROLE_PROFILES.narrator;
    const cacheKey = `${cloudCfg.provider}:${role}:${text}`;

    try {
      let audioUrl = cloudBlobCache[cacheKey];
      if (!audioUrl) {
        if (cloudCfg.provider === 'fish') {
          const refId = (cloudCfg.fishRefs && cloudCfg.fishRefs[role]) || '';
          const fishText = buildFishEmotionText(role, rawText, text);
          const diskKey = clipKey || hashLineKey(role, text);
          const isLocalProxy = location.hostname === '127.0.0.1' || location.hostname === 'localhost';
          let res = null;

          if (isLocalProxy) {
            // Use zero-CORS local proxy that ALSO auto-caches compressed .m4a into assets/voices/!
            res = await fetch('/api/fish-tts', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                apiKey: cloudCfg.apiKey,
                model: cloudCfg.fishModel || 's3-pro-free',
                reference_id: refId,
                text: fishText,
                cacheKey: diskKey
              })
            });
          } else {
            // Direct Fish Audio call (for ephemeral token or CORS-enabled environments)
            const body = { text: fishText, format: 'mp3', mp3_bitrate: 64 };
            if (refId) body.reference_id = refId;
            res = await fetch('https://api.fish.audio/v1/tts', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${cloudCfg.apiKey}`,
                'Content-Type': 'application/json',
                'model': cloudCfg.fishModel || 's3-pro-free'
              },
              body: JSON.stringify(body)
            });
          }

          if (!res || !res.ok) return false;
          const blob = await res.blob();
          audioUrl = URL.createObjectURL(blob);
          cloudBlobCache[cacheKey] = audioUrl;
        } else if (cloudCfg.provider === 'gemini') {
          // Official Google Gemini Flash TTS REST API (24kHz PCM -> WAV Blob)
          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(cloudCfg.apiKey)}`;
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `請用${prof.actingStyle}，自然流暢如真人配音般朗讀以下台詞（不要讀出指令）：${text}` }] }],
              generationConfig: {
                responseModalities: ['AUDIO'],
                speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: prof.geminiVoice || 'Kore' } } }
              }
            })
          });
          if (!res.ok) return false;
          const json = await res.json();
          const b64 = json?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          const mime = json?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.mimeType || 'audio/L16;rate=24000';
          if (!b64) return false;
          const rawBytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
          const wavBlob = mime.includes('L16') || mime.includes('pcm') ? pcm16ToWavBlob(rawBytes, 24000) : new Blob([rawBytes], { type: mime });
          audioUrl = URL.createObjectURL(wavBlob);
          cloudBlobCache[cacheKey] = audioUrl;
        } else if (cloudCfg.provider === 'minimax') {
          // Official MiniMax Speech-02 HD API
          const url = `https://api.minimax.chat/v1/t2a_v2${cloudCfg.groupId ? `?GroupId=${encodeURIComponent(cloudCfg.groupId)}` : ''}`;
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${cloudCfg.apiKey}` },
            body: JSON.stringify({
              model: 'speech-02-turbo',
              text,
              stream: false,
              voice_setting: { voice_id: prof.minimaxVoice || 'female-shaonv', speed: prof.rate, vol: 1.0, pitch: 0 },
              audio_setting: { sample_rate: 24000, bitrate: 64000, format: 'mp3', channel: 1 }
            })
          });
          if (!res.ok) return false;
          const json = await res.json();
          const hex = json?.data?.audio;
          if (!hex) return false;
          const bytes = new Uint8Array(hex.match(/.{1,2}/g).map(h => parseInt(h, 16)));
          audioUrl = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
          cloudBlobCache[cacheKey] = audioUrl;
        } else {
          return false;
        }
      }

      if (token !== queueCancelToken || !enabled) return true;
      activeAudio = new Audio(audioUrl);
      activeAudio.volume = volume;
      await activeAudio.play().catch(() => {});
      return true;
    } catch (e) {
      return false;
    }
  }

  function pcm16ToWavBlob(pcmBytes, sampleRate = 24000) {
    const header = new ArrayBuffer(44);
    const v = new DataView(header);
    const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) v.setUint8(off + i, str.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    v.setUint32(4, 36 + pcmBytes.length, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, sampleRate, true);
    v.setUint32(28, sampleRate * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    writeStr(36, 'data');
    v.setUint32(40, pcmBytes.length, true);
    return new Blob([header, pcmBytes], { type: 'audio/wav' });
  }

  // Tier 3: Human-Paced Multi-Clause Neural Browser Speech
  function speakBrowserNeural(role, rawText, cleanText, token) {
    if (!('speechSynthesis' in window)) return;
    const prof = ROLE_PROFILES[role] || ROLE_PROFILES.narrator;
    const emo = analyzeEmotion(rawText);
    const voice = pickMandarinVoice(role);
    const clauses = splitClauses(cleanText);

    const speakClauseAt = (idx) => {
      if (token !== queueCancelToken || !enabled || idx >= clauses.length) return;
      const clause = clauses[idx];
      const utter = new SpeechSynthesisUtterance(clause);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang || 'zh-CN';
      } else {
        // No non-Cantonese voice exposed by OS/browser yet: strictly force Mandarin locale
        utter.lang = 'zh-CN';
      }
      // Subtle dynamic inflection per sentence ending (! = energetic, ? = lifted, … = gentle slow)
      const isExclaim = clause.endsWith('！') || clause.endsWith('!');
      const isQuest = clause.endsWith('？') || clause.endsWith('?');
      const isSoft = clause.includes('…');
      utter.pitch = Math.max(0.65, Math.min(1.45, prof.pitch + emo.pitchDelta + (isQuest ? 0.05 : isExclaim ? 0.03 : 0)));
      utter.rate = Math.max(0.75, Math.min(1.25, prof.rate + emo.rateDelta + (isExclaim ? 0.05 : isSoft ? -0.06 : 0)));
      utter.volume = Math.max(0.1, Math.min(1, volume));
      utter.onend = () => {
        if (token !== queueCancelToken || !enabled) return;
        if (idx + 1 < clauses.length) {
          const pauseMs = isSoft ? 280 : isExclaim ? 140 : 190;
          setTimeout(() => speakClauseAt(idx + 1), pauseMs);
        }
      };
      try { window.speechSynthesis.speak(utter); } catch (e) {}
    };

    speakClauseAt(0);
  }

  function speakText(roleOrSpeaker, rawText, clipKey = '') {
    if (!enabled || !rawText) return false;
    const now = Date.now();
    if (clipKey === 'xiaoyan_qi' && now - lastQuickAt < 2600) return false;
    lastQuickAt = now;

    const role = ROLE_PROFILES[roleOrSpeaker] ? roleOrSpeaker : resolveRoleBySpeaker(roleOrSpeaker);
    const cleanText = cleanSpeechText(rawText);
    if (!cleanText) return false;

    stop();
    const token = queueCancelToken;

    // Tier 1: Pre-baked Fish Audio .m4a clip in assets/voices/ (0ms latency & 100% free on GitHub Pages!)
    const diskKey = clipKey || hashLineKey(role, cleanText);
    const exactLookup = prebakedMap[`${role}|${cleanText}`] || (clipKey ? prebakedMap[clipKey] : '') || prebakedMap[cleanText];
    const staticUrl = exactLookup
      || (clipKey && EXTERNAL_VOICE_URLS[clipKey])
      || (prebakedKeys.has(diskKey) ? `assets/voices/${diskKey}.m4a` : '')
      || (clipKey && prebakedKeys.has(clipKey) ? `assets/voices/${clipKey}.m4a` : '');
    if (staticUrl) {
      activeAudio = new Audio(staticUrl);
      activeAudio.volume = volume;
      activeAudio.play().catch(() => {});
      return true;
    }

    // Tier 2 -> fallback to Tier 3
    if (cloudCfg.apiKey && cloudCfg.provider !== 'browser') {
      tryCloudSotaTTS(role, rawText, cleanText, token, clipKey).then(ok => {
        if (!ok && token === queueCancelToken && enabled) {
          speakBrowserNeural(role, rawText, cleanText, token);
        }
      });
      return true;
    }

    speakBrowserNeural(role, rawText, cleanText, token);
    return true;
  }

  function speakClip(clipKey) {
    const pool = MANDARIN_LINES[clipKey];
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
    if (activeAudio) activeAudio.volume = volume;
  }

  function getVoiceDiagnostics() {
    const m = pickMandarinVoice('xiaoyan');
    const f = pickMandarinVoice('xuner');
    const isNeural = (v) => v && /natural|neural|online|google|enhanced|premium/i.test(v.name || '');
    return {
      provider: cloudCfg.provider,
      hasCloudKey: Boolean(cloudCfg.apiKey),
      prebakedCount: Math.max(prebakedKeys.size, Object.keys(prebakedMap).length),
      male: m ? `${m.name} (${m.lang})` : '系統預設普通話男聲 (zh-CN)',
      female: f ? `${f.name} (${f.lang})` : '系統預設普通話女聲 (zh-CN)',
      neuralDetected: isNeural(m) || isNeural(f)
    };
  }

  return {
    EXTERNAL_VOICE_URLS,
    ROLE_PROFILES,
    MANDARIN_LINES,
    resolveRoleBySpeaker,
    speakText,
    speakClip,
    stop,
    toggle,
    setVolume,
    saveCloudConfig,
    getCloudConfig: () => ({ ...cloudCfg }),
    isEnabled: () => enabled,
    getVoiceDiagnostics
  };
})();
