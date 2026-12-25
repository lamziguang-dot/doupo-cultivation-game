/* =====================================================================
   靈寵魔獸養成系統 — 12 種原著經典魔獸靈寵（隨行飛舞＋實戰協同神通）
   ===================================================================== */
window.DOUPO_PETS = (() => {
  const PETS = [
    {
      id: 'pet_python', name: '七彩吞天蟒（小彩）', tier: '神獸幼體', rarity: 'UR',
      costGold: 0, costXianyu: 280, minRealm: 0,
      col1: '#c084fc', col2: '#34d399', shape: 'serpent',
      basePower: 4800, cultBonus: 0.22, skillName: '七彩吞天噬', skillMult: 0.55,
      desc: '美杜莎進化伴生上古神獸，體型嬌小卻蘊含焚山煮海之力，大幅提升異火抗性與暴擊！'
    },
    {
      id: 'pet_dragon', name: '太虛古龍幼龍', tier: '遠古皇族', rarity: 'UR',
      costGold: 0, costXianyu: 420, minRealm: 1,
      col1: '#6366f1', col2: '#f5c451', shape: 'dragon',
      basePower: 8500, cultBonus: 0.30, skillName: '空間撕裂龍爪', skillMult: 0.70,
      desc: '魔獸界至高皇族太虛古龍幼體，天生親近天材地寶，採藥與破甲能力極強！'
    },
    {
      id: 'pet_lion', name: '紫晶翼獅幼王', tier: '六階霸主', rarity: 'SSR',
      costGold: 2200, costXianyu: 0, minRealm: 1,
      col1: '#9333ea', col2: '#fb7185', shape: 'lion',
      basePower: 2600, cultBonus: 0.16, skillName: '紫晶烈焰吐息', skillMult: 0.42,
      desc: '魔獸山脈王者之後裔，能噴吐熾熱紫火協助煉丹與修煉。'
    },
    {
      id: 'pet_mouse', name: '遠古噬金鼠', tier: '尋寶奇獸', rarity: 'SR',
      costGold: 950, costXianyu: 0, minRealm: 0,
      col1: '#f59e0b', col2: '#fef08a', shape: 'spirit',
      basePower: 900, cultBonus: 0.08, skillName: '尋金探寶波', skillMult: 0.25,
      desc: '對金幣與異火殘圖有著驚人嗅覺，出戰時掛機額外撿取金幣！'
    },
    {
      id: 'pet_ice_drake', name: '玄冰魔蛟', tier: '五階冰獸', rarity: 'SR',
      costGold: 1600, costXianyu: 0, minRealm: 1,
      col1: '#38bdf8', col2: '#e0f2fe', shape: 'serpent',
      basePower: 1850, cultBonus: 0.12, skillName: '極寒鎮心息', skillMult: 0.35,
      desc: '寒氣逼人的水屬性靈蛟，能持續安撫宿主心魔並凍結對手。'
    },
    {
      id: 'pet_phoenix', name: '天妖凰雷雛', tier: '遠古鳳族', rarity: 'SSR',
      costGold: 0, costXianyu: 240, minRealm: 2,
      col1: '#ef4444', col2: '#facc15', shape: 'bird',
      basePower: 5200, cultBonus: 0.24, skillName: '妖凰焚天羽', skillMult: 0.52,
      desc: '體內流淌遠古天妖凰血脈，雙翼展開捲起萬丈雷火風暴。'
    },
    {
      id: 'pet_black_snake', name: '六翼黑蛇皇', tier: '五階毒獸', rarity: 'SR',
      costGold: 2800, costXianyu: 0, minRealm: 2,
      col1: '#1e293b', col2: '#22c55e', shape: 'serpent',
      basePower: 3200, cultBonus: 0.15, skillName: '黑毒蝕骨霧', skillMult: 0.44,
      desc: '黑角域聞風喪膽的毒蛇皇者，擅長以劇毒壓制敵方戰力。'
    },
    {
      id: 'pet_fire_bird', name: '赤焰青鸞', tier: '火靈神鳥', rarity: 'SSR',
      costGold: 5500, costXianyu: 0, minRealm: 3,
      col1: '#fb7138', col2: '#34d399', shape: 'bird',
      basePower: 6400, cultBonus: 0.28, skillName: '青鸞淨世炎', skillMult: 0.56,
      desc: '與天地異火極為親和的靈鳥，出戰時提升所有異火淬煉效率！'
    },
    {
      id: 'pet_hydra', name: '九幽冥魂蛟', tier: '七階魂獸', rarity: 'SSR',
      costGold: 9800, costXianyu: 0, minRealm: 4,
      col1: '#4c1d95', col2: '#38bdf8', shape: 'serpent',
      basePower: 12000, cultBonus: 0.32, skillName: '九幽噬魂嘯', skillMult: 0.62,
      desc: '吞噬靈魂能量成長的異種靈獸，極大幅度強化宿主靈魂境界。'
    },
    {
      id: 'pet_jade_snake', name: '三花碧靈蟒', tier: '控獸靈寵', rarity: 'SR',
      costGold: 4200, costXianyu: 0, minRealm: 3,
      col1: '#10b981', col2: '#a7f3d0', shape: 'serpent',
      basePower: 4500, cultBonus: 0.20, skillName: '碧蛇萬瞳束', skillMult: 0.48,
      desc: '青鱗碧蛇三花瞳所感應的遠古蛇靈，攻守兼備。'
    },
    {
      id: 'pet_nether_king', name: '九幽地冥蟒王', tier: '八階聖獸', rarity: 'UR',
      costGold: 28000, costXianyu: 0, minRealm: 6,
      col1: '#0f172a', col2: '#f43f5e', shape: 'dragon',
      basePower: 38000, cultBonus: 0.45, skillName: '黃泉震地尾', skillMult: 0.78,
      desc: '鎮守黃泉妖聖遺府的恐怖霸主，肉身堅不可摧。'
    },
    {
      id: 'pet_ancestor_dragon', name: '太古龍凰至尊虛影', tier: '九階帝獸', rarity: 'UR',
      costGold: 0, costXianyu: 780, minRealm: 4,
      col1: '#f5c451', col2: '#a855f7', shape: 'dragon',
      basePower: 65000, cultBonus: 0.65, skillName: '龍凰破界焚天滅', skillMult: 0.95,
      desc: '融合太虛古龍與遠古天凰雙重皇血的傳說神獸，一出世萬獸俯首！'
    }
  ];

  // Enhanced Heavenly Flame details: traits, awakening skills, and suppression items
  const FLAME_TRAITS = {
    xuanhuang:  { origin: '大地玄黃地脈', temp: 1800, trait: '厚土護脈：每次渡劫成功率額外 +3%' },
    wan_shou:   { origin: '萬獸靈火谷',   temp: 2400, trait: '萬獸臣服：出戰靈寵傷害 +18%' },
    qinglian:   { origin: '塔戈爾大沙漠', temp: 3600, trait: '生生不息：每場戰鬥自動回復 6% 氣血' },
    haixin:     { origin: '無盡深海火眼', temp: 4500, trait: '潮汐鬥氣：戰鬥起始鬥氣 +15' },
    yunluo:     { origin: '迦南天焚煉氣塔',temp: 5200, trait: '修煉作弊器：掛機修煉效率再 ×1.35！' },
    guling:     { origin: '極北極寒冰淵', temp: 5800, trait: '極寒極熱：煉丹成丹率 +18%，極易出丹紋' },
    jiuyou:     { origin: '九幽陰風洞',   temp: 6400, trait: '蝕魂陰風：戰鬥暴擊率 +12%' },
    sanqian:    { origin: '太虛星域深處', temp: 7200, trait: '星空不死體：戰鬥中每回合回復 10% 氣血！' },
    honglian:   { origin: '深淵業火池',   temp: 7900, trait: '業火焚罪：殺氣越高，佛怒火蓮威力越強' },
    jindi:      { origin: '古族聖界傳承', temp: 9200, trait: '焚燒鬥氣：無視敵方 25% 防禦力' },
    jinglian:   { origin: '妖火降世空間', temp: 11500,trait: '淨化萬物：自動壓制心魔並大幅增幅全屬性' },
    xuwu:       { origin: '虛無空間裂縫', temp: 14000,trait: '吞天噬地：戰鬥吸血＋全服最高異火威壓' }
  };

  return { PETS, FLAME_TRAITS };
})();
