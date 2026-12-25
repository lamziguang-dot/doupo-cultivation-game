/* =====================================================================
   鬥破：一念分歧錄 — 55+ 變量修仙核心引擎 + 120 假人模擬 + 6 槽存檔系統
   ===================================================================== */
window.DOUPO_ENGINE = (() => {
  const SAVE_PREFIX = 'doupo_cultivation_save_v1_';
  const AUTO_SLOT = 'auto';
  const MANUAL_SLOTS = ['slot1', 'slot2', 'slot3', 'slot4', 'slot5'];

  const SHICHEN = ['子時', '丑時', '寅時', '卯時', '辰時', '巳時', '午時', '未時', '申時', '酉時', '戌時', '亥時'];
  const TIDES = [
    { id: 'calm',   name: '靈氣平穩', mult: 1.0, desc: '天地鬥氣如常運轉' },
    { id: 'surge',  name: '靈氣潮汐', mult: 1.55, desc: '鬥氣濃度暴增，修煉速度 +55%' },
    { id: 'flame',  name: '地脈火湧', mult: 1.35, desc: '火屬性鬥氣活躍，煉藥與異火共鳴提升' },
    { id: 'demon',  name: '煞氣暗潮', mult: 0.90, desc: '心魔較易滋生，但奇遇與殺伐獎勵加倍' }
  ];

  let state = null;
  let listeners = [];

  function notify() {
    listeners.forEach(fn => { try { fn(state); } catch (e) { console.error(e); } });
  }

  function subscribe(fn) {
    listeners.push(fn);
  }

  function createNewGame(playerName = '蕭炎（天命）', preserveEndings = []) {
    const bots = window.DOUPO_BOTS.createInitialBots();
    const s = {
      version: 1,
      playerName,
      playerAvatar: '',   // Base64 JPEG DataURL for user-uploaded custom avatar (persisted in localStorage!)
      createdAt: Date.now(),
      updatedAt: Date.now(),

      // 1. Core Cultivation Variables
      realm: 0,           // 0..11
      star: 3,            // Starts at classic 3段鬥之氣!
      qi: 30,
      qiNeed: 100,
      soul: 35,
      body: 30,
      alchemyRank: 0,     // 0..9
      alchemyXp: 0,
      fenjueLvl: 1,
      stamina: 100,
      maxStamina: 100,
      age: 15,
      lifespan: 80,
      breakthroughBonus: 0,

      // 2. Destiny / Psychological Variables
      mindDemon: 8,       // 0..100
      luck: 52,           // 1..100
      killIntent: 0,      // 0..100
      karma: 10,          // -100..+100
      fame: 5,
      hunHate: 0,         // 0..100
      flameSync: 0,       // 0..100
      flameRisk: 0,       // 0..100
      yaolao: 20,         // 0..100

      // 3. Resources & Inventory
      gold: 500,
      xianyu: 120,        // 仙玉（免費贈送開局 120 仙玉，可透過任務與模擬儲值獲得）
      cores: 2,
      herbs: 10,
      flameMaps: 1,
      pills: { zhujiling: 2, juqisan: 1, humaidan: 1 },
      flames: [],         // owned flame IDs
      skills: ['xizhang'],// owned skill IDs

      // 3b. Simulated Top-Up, VIP, Monthly Card, Growth Fund & Gacha
      vipExp: 0,
      vipLevel: 0,
      totalRmb: 0,
      firstChargeClaimed: false,
      topupDoubleUsed: [],
      monthCardDays: 0,
      lastDailyVipDay: 0,
      growthFundBought: false,
      growthFundClaimed: [],
      gachaPity: 0,
      gachaTotal: 0,
      gachaHistory: [],
      gachaSeenIds: [],
      gachaSkipAnim: false,
      completedQuests: [],
      completedArcActs: [],
      claimedArcTitles: [],

      // 3c. Wardrobe (100 Outfits), Pets (12 Beasts), Refined Flames & Witcher-3 Cutscenes
      ownedOutfits: ['r_01', 'h_01', 'w_01', 'a_01'],
      equipped: { robe: 'r_01', head: 'h_01', weapon: 'w_01', back: '', aura: 'a_01' },
      ownedPets: [],
      petStats: {},      // petId -> { lvl: 1, stage: 0 }
      activePet: null,
      flameDetails: {},  // flameId -> { lvl: 1, awaken: 25 }
      customLotus: { name: '佛怒火蓮', flames: [], mult: 2.95 },
      seenPrologue: false,
      seenChapters: [],

      // 3d. 歷練札記、60秒隨機奇遇、坊市10分刷新、納戒藥鼎、NPC福利與3分鐘能量潮汐
      journal: [],
      pendingAdventure: null,
      seenMilestones: [],
      lastAdventureCheckMs: Date.now(),
      market: { nextRefreshAt: Date.now() + 600000, bought: {}, manualRefreshes: 0 },
      bag: { flame_shard: 0 },
      cauldrons: [],
      equippedCauldron: null,
      marketCultPerm: 0,
      marketPowerPerm: 0,
      npcDailyClaimed: {},
      yaolaoBoostUntil: 0,
      energyTide: { active: false, name: '天焚煉氣塔爆發', endsAt: 0, nextAt: Date.now() + 180000 },

      // 3e. 動態世界人物系統（World NPC Variables — 6 大經典角色獨立演化）
      npcData: window.DOUPO_WORLD_NPCS ? window.DOUPO_WORLD_NPCS.createInitialNpcData() : {},
      worldNpcLastNewsMs: Date.now(),
      worldNpcNextMoveMs: Date.now() + 180000 + Math.floor(Math.random() * 120000),

      // 3f. 對標修仙手遊留存核心（離線收益 / 七日簽到 / 每日懸賞 / 天焚煉氣塔 / 成就）
      lastOnlineAt: Date.now(),
      pendingOfflineReward: null,
      signin: { day: 0, lastDate: '' },
      daily: { date: '', progress: {}, claimed: {}, chestsClaimed: [] },
      tower: { bestFloor: 0, sweepDate: '' },
      achievementsClaimed: [],
      feverCharge: 0,
      feverUntil: 0,
      nemesisKills: 0,
      defeatedNemesisIds: [],

      // 4. Factions & Companions
      factions: { xiao: 35, mitel: 10, yunlan: 0, jianan: 0, danta: 0, gu: 15 },
      companions: { xuner: 30, medusa: 0, yixian: 0, yunyun: 0 },

      // 5. Story, Butterfly Flags & Endings
      chapterIdx: 0,      // 0..6
      flags: {},
      endingsUnlocked: [...preserveEndings],
      activeEnding: null,
      activeSuddenEvent: null,
      sideCooldowns: {},
      autoCultivate: true,
      autoBreakMinor: false,

      // 6. Server Time, Tide & Auction
      day: 1,
      shichenIdx: 4,
      spiritTide: 'calm',
      auction: null,

      // 7. 120 Fake Players & Social Ecosystem
      bots,
      worldChat: [],
      forumPosts: [],
      dms: [],
      logs: [],
      ticker: '【全服公告】歡迎來到《鬥破：一念分歧錄》一區・烏坦城，當前 120 位道友在線修煉中！'
    };

    recalcQiNeed(s);
    s.auction = createAuctionLot(s);

    // Seed initial lively world chat & forum posts from the 120 bots
    for (let i = 0; i < 8; i++) {
      const b = s.bots[Math.floor(Math.random() * s.bots.length)];
      s.worldChat.push({
        id: `init_${i}`,
        type: 'bot',
        botId: b.id,
        name: b.name,
        persona: b.persona,
        vip: b.vip,
        text: window.DOUPO_BOTS.generateBotChat(b, s),
        time: `第1日 ${SHICHEN[s.shichenIdx]}`
      });
    }
    for (let i = 0; i < 5; i++) {
      const b = s.bots[Math.floor(Math.random() * s.bots.length)];
      s.forumPosts.push(window.DOUPO_BOTS.generateForumPost(b, s));
    }
    // Seed 1 starter DM so the user immediately sees the DM red dot
    const starterBot = s.bots.find(b => b.persona === 'merchant') || s.bots[0];
    s.dms.push(window.DOUPO_BOTS.generateBotDM(starterBot, s));

    addLog(s, '你睜開雙眼，身處烏坦城蕭家小院，三段鬥之氣的屈辱與黑戒中的悸動正等待你的選擇……');
    state = s;
    saveToSlot(AUTO_SLOT, '自動存檔');
    notify();
    return state;
  }

  function recalcQiNeed(s) {
    const r = window.DOUPO_LORE.REALMS[s.realm];
    s.qiNeed = Math.round(r.baseNeed * Math.pow(1.22, s.star - 1));
    s.lifespan = r.lifespan;
  }

  function calcPower(s) {
    const r = window.DOUPO_LORE.REALMS[s.realm];
    let pwr = r.powerBase * (1 + s.star * 0.16);
    pwr += s.soul * 18 + s.body * 15 + s.fenjueLvl * 450 + s.alchemyRank * 1200;
    s.flames.forEach(fid => {
      const f = window.DOUPO_LORE.FLAMES.find(x => x.id === fid);
      const fd = (s.flameDetails && s.flameDetails[fid]) || { lvl: 1, awaken: 20 };
      if (f) pwr += f.power * (1 + s.flameSync / 150 + (fd.lvl - 1) * 0.18 + fd.awaken / 200);
    });
    // Wardrobe permanent collection power (外觀與數值分離：所有已解鎖外觀自動生效永久收集加成！)
    if (window.DOUPO_WARDROBE && Array.isArray(s.ownedOutfits)) {
      s.ownedOutfits.forEach(oid => {
        const it = window.DOUPO_WARDROBE.ITEMS.find(x => x.id === oid);
        if (it) pwr += it.power;
      });
    }
    // Market permanent martial skill power
    if (s.marketPowerPerm) pwr += s.marketPowerPerm;
    // Active pet power
    if (window.DOUPO_PETS && s.activePet) {
      const pet = window.DOUPO_PETS.PETS.find(p => p.id === s.activePet);
      const ps = (s.petStats && s.petStats[s.activePet]) || { lvl: 1, stage: 0 };
      if (pet) pwr += pet.basePower * (1 + (ps.lvl - 1) * 0.15 + ps.stage * 0.65);
    }
    s.skills.forEach(sid => {
      const sk = window.DOUPO_LORE.SKILLS.find(x => x.id === sid);
      if (sk) {
        const mult = sid === 'fennu' ? Math.max(1, s.flames.length * 1.4) : 1;
        pwr += sk.power * mult;
      }
    });
    if (s.companions.medusa >= 40) pwr *= 1.18;
    if (s.killIntent >= 50) pwr *= 1.08;
    return Math.round(pwr);
  }

  function getVipInfo(s = state) {
    const lvls = window.DOUPO_QUESTS ? window.DOUPO_QUESTS.VIP_LEVELS : [{ lvl: 0, exp: 0, cultBonus: 0, riskRed: 0, dailyXianyu: 20, title: '平民散修' }];
    let cur = lvls[0];
    for (const v of lvls) {
      if ((s.vipExp || 0) >= v.exp) cur = v;
    }
    return cur;
  }

  function migrateState(s) {
    if (typeof s.playerAvatar !== 'string') s.playerAvatar = '';
    if (typeof s.xianyu !== 'number') s.xianyu = 120;
    if (typeof s.vipExp !== 'number') s.vipExp = 0;
    if (typeof s.vipLevel !== 'number') s.vipLevel = getVipInfo(s).lvl;
    if (typeof s.totalRmb !== 'number') s.totalRmb = 0;
    if (typeof s.firstChargeClaimed !== 'boolean') s.firstChargeClaimed = false;
    if (!Array.isArray(s.topupDoubleUsed)) s.topupDoubleUsed = [];
    if (typeof s.monthCardDays !== 'number') s.monthCardDays = 0;
    if (typeof s.lastDailyVipDay !== 'number') s.lastDailyVipDay = 0;
    if (typeof s.growthFundBought !== 'boolean') s.growthFundBought = false;
    if (!Array.isArray(s.growthFundClaimed)) s.growthFundClaimed = [];
    if (typeof s.gachaPity !== 'number') s.gachaPity = 0;
    if (typeof s.gachaTotal !== 'number') s.gachaTotal = 0;
    if (!Array.isArray(s.gachaHistory)) s.gachaHistory = [];
    if (!Array.isArray(s.gachaSeenIds)) s.gachaSeenIds = [];
    if (typeof s.gachaSkipAnim !== 'boolean') s.gachaSkipAnim = false;
    if (!Array.isArray(s.completedQuests)) s.completedQuests = [];
    if (!Array.isArray(s.completedArcActs)) s.completedArcActs = [];
    if (!Array.isArray(s.claimedArcTitles)) s.claimedArcTitles = [];
    if (!Array.isArray(s.ownedOutfits)) s.ownedOutfits = ['r_01', 'h_01', 'w_01', 'a_01'];
    if (!s.equipped) s.equipped = { robe: 'r_01', head: 'h_01', weapon: 'w_01', back: '', aura: 'a_01' };
    if (!Array.isArray(s.ownedPets)) s.ownedPets = [];
    if (!s.petStats) s.petStats = {};
    if (s.activePet === undefined) s.activePet = null;
    if (!s.flameDetails) s.flameDetails = {};
    if (!s.customLotus) s.customLotus = { name: '佛怒火蓮', flames: [], mult: 2.95 };
    if (typeof s.seenPrologue !== 'boolean') s.seenPrologue = true;
    if (!Array.isArray(s.seenChapters)) s.seenChapters = [];
    // Backward-compatible migration for newly added v2 fields
    if (!Array.isArray(s.journal)) s.journal = [];
    if (s.pendingAdventure === undefined) s.pendingAdventure = null;
    if (!Array.isArray(s.seenMilestones)) s.seenMilestones = [];
    if (typeof s.lastAdventureCheckMs !== 'number') s.lastAdventureCheckMs = Date.now();
    if (!s.market || typeof s.market !== 'object') {
      s.market = { nextRefreshAt: Date.now() + 600000, bought: {}, manualRefreshes: 0 };
    } else {
      if (typeof s.market.nextRefreshAt !== 'number') s.market.nextRefreshAt = Date.now() + 600000;
      if (!s.market.bought || typeof s.market.bought !== 'object') s.market.bought = {};
      if (typeof s.market.manualRefreshes !== 'number') s.market.manualRefreshes = 0;
    }
    if (!s.bag || typeof s.bag !== 'object') s.bag = { flame_shard: 0 };
    if (typeof s.bag.flame_shard !== 'number') s.bag.flame_shard = 0;
    if (!Array.isArray(s.cauldrons)) s.cauldrons = [];
    if (s.equippedCauldron === undefined) s.equippedCauldron = null;
    if (typeof s.marketCultPerm !== 'number') s.marketCultPerm = 0;
    if (typeof s.marketPowerPerm !== 'number') s.marketPowerPerm = 0;
    if (!s.npcDailyClaimed || typeof s.npcDailyClaimed !== 'object') s.npcDailyClaimed = {};
    if (typeof s.yaolaoBoostUntil !== 'number') s.yaolaoBoostUntil = 0;
    if (!s.energyTide || typeof s.energyTide !== 'object') {
      s.energyTide = { active: false, name: '天焚煉氣塔爆發', endsAt: 0, nextAt: Date.now() + 180000 };
    }
    if (window.DOUPO_WORLD_NPCS) {
      s.npcData = window.DOUPO_WORLD_NPCS.migrateNpcData(s.npcData);
    } else if (!s.npcData) {
      s.npcData = {};
    }
    if (typeof s.worldNpcLastNewsMs !== 'number') s.worldNpcLastNewsMs = Date.now();
    if (typeof s.worldNpcNextMoveMs !== 'number') s.worldNpcNextMoveMs = Date.now() + 210000;
    if (typeof s.autoBreakMinor !== 'boolean') s.autoBreakMinor = false;
    if (typeof s.lastOnlineAt !== 'number') s.lastOnlineAt = Date.now();
    if (s.pendingOfflineReward === undefined) s.pendingOfflineReward = null;
    if (!s.signin || typeof s.signin !== 'object') s.signin = { day: 0, lastDate: '' };
    if (!s.daily || typeof s.daily !== 'object') s.daily = { date: '', progress: {}, claimed: {}, chestsClaimed: [] };
    if (!s.daily.progress) s.daily.progress = {};
    if (!s.daily.claimed) s.daily.claimed = {};
    if (!Array.isArray(s.daily.chestsClaimed)) s.daily.chestsClaimed = [];
    if (!s.tower || typeof s.tower !== 'object') s.tower = { bestFloor: 0, sweepDate: '' };
    if (!Array.isArray(s.achievementsClaimed)) s.achievementsClaimed = [];
    if (typeof s.feverCharge !== 'number') s.feverCharge = 0;
    if (typeof s.feverUntil !== 'number') s.feverUntil = 0;
    if (typeof s.nemesisKills !== 'number') s.nemesisKills = 0;
    if (!Array.isArray(s.defeatedNemesisIds)) s.defeatedNemesisIds = [];
    return s;
  }

  function getCultivateRate(s) {
    const r = window.DOUPO_LORE.REALMS[s.realm];
    let base = Math.max(12, Math.round(r.baseNeed * 0.045));
    let mult = 1 + (s.fenjueLvl - 1) * 0.18 + (getVipInfo(s).cultBonus || 0) + (s.marketCultPerm || 0);
    s.flames.forEach(fid => {
      const f = window.DOUPO_LORE.FLAMES.find(x => x.id === fid);
      const fd = (s.flameDetails && s.flameDetails[fid]) || { lvl: 1, awaken: 20 };
      if (f) mult += f.cultBonus * (1 + (fd.lvl - 1) * 0.12);
    });
    if (s.flames.includes('yunluo')) mult *= 1.25; // 隕落心炎被動加速
    // Wardrobe permanent collection cultivation bonus (外觀與數值分離！)
    if (window.DOUPO_WARDROBE && Array.isArray(s.ownedOutfits)) {
      s.ownedOutfits.forEach(oid => {
        const it = window.DOUPO_WARDROBE.ITEMS.find(x => x.id === oid);
        if (it) mult += it.cult;
      });
    }
    // Equipped cauldron cultivation bonus
    if (s.equippedCauldron === 'heimo') mult += 0.12;
    if (s.equippedCauldron === 'wanshou') mult += 0.20;
    // Active pet cultivation bonus
    if (window.DOUPO_PETS && s.activePet) {
      const pet = window.DOUPO_PETS.PETS.find(p => p.id === s.activePet);
      const ps = (s.petStats && s.petStats[s.activePet]) || { lvl: 1, stage: 0 };
      if (pet) mult += pet.cultBonus * (1 + ps.stage * 0.35);
    }
    if (s.companions.xuner >= 30) mult += 0.15;
    if (s.yaolao >= 40) mult += 0.15;
    const tide = TIDES.find(t => t.id === s.spiritTide) || TIDES[0];
    mult *= tide.mult;
    // 3-minute Heaven-Earth Energy Tide / Blazing Tower Eruption (×1.5)
    if (s.energyTide && s.energyTide.active && Date.now() < s.energyTide.endsAt) mult *= 1.5;
    // Yao Lao daily mentor boost (60s ×2)
    if (s.yaolaoBoostUntil && Date.now() < s.yaolaoBoostUntil) mult *= 2.0;
    // 焚訣連擊狂熱暴走 (15s ×3)
    if (s.feverUntil && Date.now() < s.feverUntil) mult *= 3.0;
    if (s.mindDemon >= 50) mult *= 0.72;
    return Math.round(base * mult);
  }

  function addJournal(msg, s = state) {
    if (!s) return;
    if (!Array.isArray(s.journal)) s.journal = [];
    s.journal.unshift({ time: `D${s.day} ${SHICHEN[s.shichenIdx]}`, text: msg });
    if (s.journal.length > 20) s.journal.length = 20;
  }

  function addLog(s, msg) {
    s.logs.unshift({ time: `D${s.day} ${SHICHEN[s.shichenIdx]}`, text: msg });
    if (s.logs.length > 60) s.logs.pop();
  }

  function pushSystemChat(s, text) {
    s.ticker = text;
    s.worldChat.unshift({
      id: `sys_${Date.now()}_${Math.random()}`,
      type: 'system',
      name: '全服傳音',
      text,
      time: `第${s.day}日 ${SHICHEN[s.shichenIdx]}`
    });
    if (s.worldChat.length > 50) s.worldChat.pop();
  }

  function applyEffects(s, fx) {
    if (!fx) return;
    if (fx.qi) s.qi += fx.qi;
    if (fx.gold) s.gold = Math.max(0, s.gold + fx.gold);
    if (fx.xianyu) s.xianyu = Math.max(0, (s.xianyu || 0) + fx.xianyu);
    if (fx.cores) s.cores = Math.max(0, s.cores + fx.cores);
    if (fx.herbs) s.herbs = Math.max(0, s.herbs + fx.herbs);
    if (fx.flameMaps) s.flameMaps = Math.max(0, s.flameMaps + fx.flameMaps);
    if (fx.flameShards) {
      if (!s.bag) s.bag = { flame_shard: 0 };
      s.bag.flame_shard = Math.max(0, (s.bag.flame_shard || 0) + fx.flameShards);
    }
    if (fx.soul) s.soul = Math.max(1, s.soul + fx.soul);
    if (fx.body) s.body = Math.max(1, s.body + fx.body);
    if (fx.fame) s.fame += fx.fame;
    if (fx.luck) s.luck = Math.max(1, Math.min(100, s.luck + fx.luck));
    if (fx.karma) s.karma = Math.max(-100, Math.min(100, s.karma + fx.karma));
    if (fx.killIntent) s.killIntent = Math.max(0, Math.min(100, s.killIntent + fx.killIntent));
    if (fx.mindDemon) s.mindDemon = Math.max(0, Math.min(100, s.mindDemon + fx.mindDemon));
    if (fx.hunHate) s.hunHate = Math.max(0, Math.min(100, s.hunHate + fx.hunHate));
    if (fx.yaolao) s.yaolao = Math.max(0, Math.min(100, s.yaolao + fx.yaolao));
    if (fx.flameSync) s.flameSync = Math.max(0, Math.min(100, s.flameSync + fx.flameSync));
    if (fx.flameRisk) s.flameRisk = Math.max(0, Math.min(100, s.flameRisk + fx.flameRisk));
    if (fx.stamina) s.stamina = Math.max(0, Math.min(s.maxStamina, s.stamina + fx.stamina));
    if (fx.breakthrough) s.breakthroughBonus = Math.min(50, s.breakthroughBonus + fx.breakthrough);
    if (fx.alchemyUp) s.alchemyRank = Math.min(9, s.alchemyRank + fx.alchemyUp);
    if (fx.alchemyXp) {
      s.alchemyXp += fx.alchemyXp;
      if (s.alchemyXp >= 100 && s.alchemyRank < 9) { s.alchemyXp -= 100; s.alchemyRank++; }
    }
    if (fx.flame && !s.flames.includes(fx.flame)) {
      s.flames.push(fx.flame);
      s.fenjueLvl++;
    }
    if (fx.skill && !s.skills.includes(fx.skill)) {
      s.skills.push(fx.skill);
    }
    if (fx.pill) {
      Object.entries(fx.pill).forEach(([pid, cnt]) => {
        s.pills[pid] = (s.pills[pid] || 0) + cnt;
      });
    }
    if (fx.fac) {
      Object.entries(fx.fac).forEach(([fid, val]) => {
        s.factions[fid] = Math.max(-100, Math.min(100, (s.factions[fid] || 0) + val));
      });
    }
    if (fx.flag) {
      Object.assign(s.flags, fx.flag);
    }
    if (fx.comp) {
      Object.entries(fx.comp).forEach(([cid, val]) => {
        s.companions[cid] = Math.max(-100, Math.min(100, (s.companions[cid] || 0) + val));
      });
    }
  }

  // ==========================================================
  // Core Player Actions
  // ==========================================================
  function cultivateManual() {
    const now = Date.now();
    const inFever = Boolean(state.feverUntil && now < state.feverUntil);
    const gain = getCultivateRate(state);
    state.qi += gain;
    bumpDailyTask('d_cult', 1);

    if (inFever) {
      // Bonus gold & occasional herb drop during 15s Fever Mode!
      state.gold += 35 + state.realm * 25;
      if (Math.random() < 0.25) state.herbs += 1;
    } else {
      state.feverCharge = (state.feverCharge || 0) + 1;
      if (state.feverCharge >= 10) {
        state.feverCharge = 0;
        state.feverUntil = now + 15000;
        state.gold += 120 + state.realm * 80;
        if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('gacha_tian');
        addLog(state, '🔥【焚訣連擊狂熱】引爆！15 秒內修煉速度 ×3，聚氣額外爆金幣與靈藥！');
      }
    }

    if (Math.random() < 0.08) state.mindDemon = Math.min(100, state.mindDemon + 1);
    advanceTime(0.25);
    notify();
    return gain;
  }

  function calmMind() {
    if (state.mindDemon <= 0) return { ok: false, msg: '當前心境澄明無塵（心魔 0%），無需消耗體力壓制！' };
    if (state.stamina < 8) return { ok: false, msg: '體力不足，請先休養或服用築基靈液。' };
    state.stamina -= 8;
    const drop = Math.min(state.mindDemon, 14 + Math.floor(state.soul * 0.08));
    state.mindDemon = Math.max(0, state.mindDemon - drop);
    state.soul += 4;
    addLog(state, `靜心吐納清靈，心魔下降 ${drop} 點，靈魂力 +4。`);
    advanceTime(1);
    notify();
    return { ok: true, msg: `心魔 -${drop}，靈魂力 +4` };
  }

  function restRestore() {
    if (state.stamina >= state.maxStamina && state.mindDemon <= 0) {
      return { ok: false, msg: '目前精力充沛、心境無塵，無需閉關休養！' };
    }
    state.stamina = state.maxStamina;
    state.mindDemon = Math.max(0, state.mindDemon - 6);
    advanceTime(3);
    addLog(state, '在洞府中調息養神，體力完全恢復！');
    notify();
    return { ok: true, msg: '體力已完全恢復！' };
  }

  function autoBreakMinorStars() {
    const r = window.DOUPO_LORE.REALMS[state.realm];
    if (!r) return { ok: false, msg: '境界異常。' };
    if (state.star >= r.maxStar) {
      return { ok: false, msg: `已達【${r.name} ${r.maxStar}星】巔峰，請點擊「渡劫突破」迎戰大境界天劫！` };
    }
    let gained = 0;
    while (state.star < r.maxStar && state.qi >= state.qiNeed) {
      state.qi -= state.qiNeed;
      state.star++;
      gained++;
      recalcQiNeed(state);
    }
    if (gained === 0) return { ok: false, msg: '鬥氣尚未蓄滿，請繼續聚氣修煉。' };
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('gacha_xuan');
    if (window.DOUPO_VISUALS) window.DOUPO_VISUALS.triggerFX('breakthrough', { ok: true });
    const msg = `⚡ 連破 ${gained} 星！晉升至【${r.name} ${state.star}星】${state.star >= r.maxStar ? '（已達巔峰，可迎戰大境界天劫！）' : ''}`;
    addLog(state, msg);
    addJournal(msg, state);
    saveToSlot(AUTO_SLOT, '連破存檔');
    notify();
    return { ok: true, gained, msg };
  }

  function getBreakthroughChance(s = state) {
    const isMajor = s.star >= window.DOUPO_LORE.REALMS[s.realm].maxStar;
    let base = isMajor ? 58 : 84;
    base += Math.min(20, Math.floor(s.luck * 0.22));
    base += Math.min(15, Math.floor(s.soul / 25));
    base += s.breakthroughBonus;
    base -= Math.floor(s.mindDemon * 0.65);
    return Math.max(12, Math.min(98, Math.round(base)));
  }

  function attemptBreakthrough(extraBonus = 0) {
    const r = window.DOUPO_LORE.REALMS[state.realm];
    if (state.realm >= window.DOUPO_LORE.REALMS.length - 1) {
      return { ok: false, msg: '你已登頂傳說中的【鬥帝】之境！' };
    }
    if (state.qi < state.qiNeed) {
      return { ok: false, msg: `鬥氣不足！還差 ${Math.ceil(state.qiNeed - state.qi)} 點修為。` };
    }

    const chance = Math.min(99, getBreakthroughChance(state) + extraBonus);
    const roll = Math.random() * 100;
    state.qi -= state.qiNeed;
    state.breakthroughBonus = 0;

    if (roll <= chance) {
      const wasMajor = state.star >= r.maxStar;
      if (wasMajor) {
        state.realm++;
        state.star = 1;
        state.maxStamina += 10;
        state.stamina = state.maxStamina;
        state.soul += 18 * state.realm;
        state.body += 15 * state.realm;
        const newR = window.DOUPO_LORE.REALMS[state.realm];
        const ann = `【破境賀電】恭喜「${state.playerName}」渡劫成功，正式踏入【${newR.name}】境界！`;
        pushSystemChat(state, ann);
        addLog(state, `大境界突破成功！晉升【${newR.name} 一星】！`);
        addJournal(`⚡ 渡劫破境成功，踏入【${newR.name} 一星】！`, state);
        triggerBotReactions({ type: 'player_breakthrough' }, 3);

        // Auto-trigger Realm Milestone Scene & Cosmetic Unlock (e.g. 鬥氣化翼)
        const ext = window.DOUPO_EXT_DATA;
        const ms = ext && ext.REALM_MILESTONES ? ext.REALM_MILESTONES[state.realm] : null;
        if (ms && !state.seenMilestones.includes(state.realm)) {
          state.seenMilestones.push(state.realm);
          if (ms.unlockOutfit && !state.ownedOutfits.includes(ms.unlockOutfit)) {
            state.ownedOutfits.push(ms.unlockOutfit);
            const it = window.DOUPO_WARDROBE && window.DOUPO_WARDROBE.ITEMS.find(x => x.id === ms.unlockOutfit);
            if (it && it.slot === 'back') state.equipped.back = ms.unlockOutfit;
          }
          applyEffects(state, ms.fx);
          addJournal(`📜 ${ms.title}`, state);
          state.pendingAdventure = {
            id: `ms_${state.realm}`,
            isMilestone: true,
            title: ms.title,
            region: ext.getRegionByRealm(state.realm).name,
            desc: ms.desc,
            choices: [
              { label: '銘記此刻・繼續邁向鬥帝之路！', fx: {}, res: `已將【${ms.title}】銘刻於歷練札記！` }
            ]
          };
        }
      } else {
        state.star++;
        state.soul += 5;
        state.body += 5;
        addLog(state, `修為精進！突破至【${r.name} ${state.star}星】！`);
      }
      if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('breakthrough');
      if (window.DOUPO_VOICE) window.DOUPO_VOICE.speakClip('xiaoyan_break');
      recalcQiNeed(state);
      saveToSlot(AUTO_SLOT, '突破自動存檔');
      notify();
      return { ok: true, major: wasMajor, msg: `突破成功！目前為【${window.DOUPO_LORE.REALMS[state.realm].name} ${state.star}星】！` };
    } else {
      // Backlash
      state.qi = Math.round(state.qiNeed * 0.45);
      state.mindDemon = Math.min(100, state.mindDemon + 12);
      state.stamina = Math.max(0, state.stamina - 20);
      addLog(state, '衝擊瓶頸時鬥氣反噬！修為倒退部分，心魔 +12，建議先壓制心魔或服用突破丹藥。');
      notify();
      return { ok: false, msg: `渡劫失敗（成功率 ${chance}%）！經脈輕微受損，心魔 +12。` };
    }
  }

  // Story Butterfly Choice
  function chooseMainOption(choiceId) {
    const ch = window.DOUPO_LORE.MAIN_CHAPTERS[state.chapterIdx];
    if (!ch) return { ok: false, msg: '主線章節已全數完成！' };
    if (state.realm < ch.reqRealm) {
      const needR = window.DOUPO_LORE.REALMS[ch.reqRealm].name;
      return { ok: false, msg: `境界不足！開啟本章需達到【${needR}】境界。` };
    }
    const c = ch.choices.find(x => x.id === choiceId);
    if (!c) return { ok: false, msg: '無效選項' };

    Object.assign(state.flags, c.flag || {});
    applyEffects(state, c.fx);
    if (c.news) pushSystemChat(state, `【世界線變動】${c.news}`);
    addLog(state, `完成《${ch.title}》，抉擇：${c.title}`);
    triggerBotReactions({ type: 'player_story' }, 3);

    state.chapterIdx++;
    if (c.triggersEnding) {
      const ending = window.DOUPO_LORE.evaluateEnding(state);
      state.activeEnding = ending;
      if (!state.endingsUnlocked.includes(ending.id)) state.endingsUnlocked.push(ending.id);
    }

    advanceTime(4);
    saveToSlot(AUTO_SLOT, `完成第${ch.index}卷自動存檔`);
    notify();
    return { ok: true, msg: `已完成抉擇：${c.title}` };
  }

  // Side Quest execution
  function runSideQuest(qid) {
    const sq = window.DOUPO_LORE.SIDE_QUESTS.find(x => x.id === qid);
    if (!sq) return { ok: false, msg: '找不到支線' };
    const cdUntil = state.sideCooldowns[qid] || 0;
    if (state.day < cdUntil) return { ok: false, msg: `此支線冷卻中，需至第 ${cdUntil} 日再進行。` };

    let msg = '';
    if (qid === 'sq_alchemy_exam') {
      if (state.herbs < 8) return { ok: false, msg: '需要至少 8 株靈藥草才能參加考核。' };
      const reqSoul = (state.alchemyRank + 1) * 45;
      if (state.soul < reqSoul) return { ok: false, msg: `靈魂力不足！晉升 ${state.alchemyRank + 1} 品需靈魂力 ${reqSoul}（目前 ${state.soul}）。` };
      state.herbs -= 8;
      state.alchemyRank = Math.min(9, state.alchemyRank + 1);
      state.fame += 30;
      state.factions.danta = Math.min(100, (state.factions.danta || 0) + 12);
      msg = `考核通過！正式晉升為【${window.DOUPO_LORE.ALCHEMY_RANKS[state.alchemyRank]}】！`;
      pushSystemChat(state, `【丹塔捷報】「${state.playerName}」通過公會考核，成為【${window.DOUPO_LORE.ALCHEMY_RANKS[state.alchemyRank]}】！`);
    } else if (qid === 'sq_xiao_trade') {
      if (state.stamina < 15) return { ok: false, msg: '體力不足 15。' };
      state.stamina -= 15;
      const earn = 450 + state.realm * 380 + Math.max(0, state.factions.mitel) * 12;
      state.gold += earn;
      state.factions.xiao = Math.min(100, state.factions.xiao + 6);
      state.factions.mitel = Math.min(100, state.factions.mitel + 5);
      msg = `巡查蕭家坊市大獲全勝！賺取 ${earn} 金幣，蕭家與米特爾聲望提升。`;
    } else if (qid === 'sq_black_bounty') {
      if (state.stamina < 25) return { ok: false, msg: '體力不足 25。' };
      state.stamina -= 25;
      const coresGain = 2 + Math.floor(Math.random() * 4) + Math.floor(state.realm * 0.5);
      const goldGain = 650 + state.realm * 450;
      state.cores += coresGain;
      state.gold += goldGain;
      state.killIntent = Math.min(100, state.killIntent + 12);
      state.fame += 20;
      msg = `黑角域獵殺完成！斬獲魔核 +${coresGain}、金幣 +${goldGain}（殺氣 +12）。`;
    } else if (qid === 'sq_companion_date') {
      if (state.gold < 500 || state.stamina < 10) return { ok: false, msg: '需要 500 金幣與 10 體力。' };
      state.gold -= 500;
      state.stamina -= 10;
      const ids = ['xuner', 'medusa', 'yixian', 'yunyun'];
      const pick = ids[Math.floor(Math.random() * ids.length)];
      const compObj = window.DOUPO_LORE.COMPANIONS.find(c => c.id === pick);
      state.companions[pick] = Math.min(100, (state.companions[pick] || 0) + 15);
      state.mindDemon = Math.max(0, state.mindDemon - 16);
      msg = `與【${compObj.name}】同遊秘境，好感度 +15，心魔大減 -16！`;
    } else if (qid === 'sq_flame_map') {
      if (state.stamina < 20) return { ok: false, msg: '體力不足 20。' };
      state.stamina -= 20;
      const foundMap = Math.random() * 100 < (26 + state.luck * 0.35);
      const herbGain = 5 + Math.floor(Math.random() * 8) + (state.companions.yixian >= 25 ? 4 : 0);
      state.herbs += herbGain;
      if (foundMap) {
        state.flameMaps += 1;
        msg = `古墓探險大捷！挖出【異火殘圖 ×1】與靈藥草 +${herbGain}！`;
      } else {
        state.cores += 2;
        msg = `深入古墓搜得靈藥草 +${herbGain}、魔核 +2。`;
      }
      if (Math.random() < 0.35) state.hunHate = Math.min(100, state.hunHate + 6);
    }

    state.sideCooldowns[qid] = state.day + sq.cooldownDays;
    addLog(state, msg);
    advanceTime(2);
    maybeTriggerSuddenEvent(0.45);
    notify();
    return { ok: true, msg };
  }

  // Trigger or resolve Sudden Events
  function maybeTriggerSuddenEvent(prob = 0.28) {
    if (state.activeSuddenEvent || Math.random() > prob) return false;
    const candidates = window.DOUPO_LORE.SUDDEN_EVENTS.filter(ev => !ev.cond || ev.cond(state));
    if (!candidates.length) return false;
    state.activeSuddenEvent = candidates[Math.floor(Math.random() * candidates.length)];
    addLog(state, `觸發突發事件：${state.activeSuddenEvent.title}`);
    return true;
  }

  function triggerExploreSudden() {
    if (state.stamina < 12) return { ok: false, msg: '體力不足 12，無法外出遊歷。' };
    state.stamina -= 12;
    advanceTime(2);
    const forced = maybeTriggerSuddenEvent(1.0);
    notify();
    return { ok: forced, msg: forced ? '遭遇突發奇遇！' : '一路平靜無波。' };
  }

  function resolveSuddenChoice(idx) {
    const ev = state.activeSuddenEvent;
    if (!ev || !ev.choices[idx]) return { ok: false, msg: '無效選項' };
    const ch = ev.choices[idx];
    let text = ch.res;
    if (ch.riskLuck) {
      const success = Math.random() * 100 < (ch.riskLuck + state.luck * 0.45);
      if (success) {
        applyEffects(state, ch.fx);
      } else {
        applyEffects(state, ch.failFx || {});
        text = ch.failRes || '運氣欠佳，未能如願。';
      }
    } else {
      applyEffects(state, ch.fx);
    }
    state.activeSuddenEvent = null;
    addLog(state, `突發事件結果：${text}`);
    notify();
    return { ok: true, msg: text };
  }

  // Flame Devouring (with Suppression Aids), Nurturing & Custom Multi-Flame Lotus Fusion
  function devourFlame(flameId, aidMode = 'none') {
    const f = window.DOUPO_LORE.FLAMES.find(x => x.id === flameId);
    if (!f) return { ok: false, msg: '無此異火' };
    if (state.flames.includes(flameId)) return { ok: false, msg: '你已收服此異火！' };
    if (state.realm < f.minRealm) return { ok: false, msg: `境界不足！吞噬【${f.name}】至少需要【${window.DOUPO_LORE.REALMS[f.minRealm].name}】。` };
    if (state.flameMaps < 1) return { ok: false, msg: '需要 1 張【異火殘圖】才能定位並收服此異火！' };

    let aidRed = 0;
    if (aidMode === 'ice') {
      if (state.gold < 600) return { ok: false, msg: '購買「冰靈寒泉」護體需 600 金幣。' };
      state.gold -= 600;
      aidRed = 15;
    } else if (aidMode === 'pill') {
      if (!(state.pills.humaidan > 0)) return { ok: false, msg: '庫存沒有【護脈丹】可供護體。' };
      state.pills.humaidan--;
      aidRed = 24;
    }

    state.flameMaps -= 1;
    const vipRed = getVipInfo(state).riskRed || 0;
    const petRed = state.activePet === 'pet_python' ? 12 : 0;
    let risk = f.risk - aidRed - vipRed - petRed - Math.floor(state.yaolao * 0.25) - (state.companions.medusa >= 40 ? 12 : 0) - Math.floor(state.soul / 40) + Math.floor(state.mindDemon * 0.3);
    risk = Math.max(5, Math.min(72, risk));

    if (Math.random() * 100 >= risk) {
      state.flames.push(flameId);
      state.flameDetails[flameId] = { lvl: 1, awaken: 25 };
      state.fenjueLvl++;
      state.flameSync = Math.min(100, state.flameSync + 18);
      if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('flame_event');
      if (window.DOUPO_VOICE) window.DOUPO_VOICE.speakText('xiaoyan', `異火入體！成功吞噬${f.name}，焚訣再度進化！`);
      pushSystemChat(state, `【異火易主】震撼全服！「${state.playerName}」成功以焚訣吞噬異火榜第 ${f.rank} 名【${f.name}】！`);
      addLog(state, `成功吞噬【${f.name}】！焚訣進化至 Lv.${state.fenjueLvl}！`);
      addJournal(`🔥 以焚訣吞噬異火榜第${f.rank}名【${f.name}】！`, state);
      triggerBotReactions({ type: 'player_story' }, 3);
      saveToSlot(AUTO_SLOT, `收服${f.name}自動存檔`);
      notify();
      return { ok: true, msg: `成功收服【${f.name}】！解鎖專屬異火神通！` };
    } else {
      state.mindDemon = Math.min(100, state.mindDemon + 16);
      state.stamina = Math.max(0, state.stamina - 28);
      addLog(state, `吞噬【${f.name}】遭到狂暴反噬！殘圖損毀，心魔 +16。`);
      notify();
      return { ok: false, msg: `吞噬失敗（反噬風險 ${risk}%）！建議使用「冰靈寒泉」或「護脈丹」鎮壓。` };
    }
  }

  function nurtureFlame(flameId) {
    if (!state.flames.includes(flameId)) return { ok: false, msg: '尚未收服此異火。' };
    if (state.cores < 2) return { ok: false, msg: '溫養淬煉異火需要 2 枚魔核。' };
    const fd = state.flameDetails[flameId] || { lvl: 1, awaken: 25 };
    if (fd.lvl >= 10 && fd.awaken >= 100) return { ok: false, msg: '此異火已淬煉至滿階火靈覺醒！' };
    state.cores -= 2;
    fd.awaken = Math.min(100, fd.awaken + 20);
    if (fd.awaken >= 100 && fd.lvl < 10) {
      fd.lvl++;
      fd.awaken = 20;
    }
    state.flameDetails[flameId] = fd;
    state.flameSync = Math.min(100, state.flameSync + 5);
    const f = window.DOUPO_LORE.FLAMES.find(x => x.id === flameId);
    const msg = `🔥 淬煉【${f.name}】成功！目前 Lv.${fd.lvl}（火靈覺醒 ${fd.awaken}%）！`;
    addLog(state, msg);
    notify();
    return { ok: true, msg };
  }

  function fuseCustomLotus(flameIds) {
    const valid = (flameIds || []).filter(id => state.flames.includes(id));
    if (valid.length < 2) return { ok: false, msg: '至少需選擇 2 朵已收服的異火才能融合【佛怒火蓮】！' };
    if (valid.length > 4) return { ok: false, msg: '當前焚訣最多同時融合 4 朵異火！' };
    const names = valid.map(id => window.DOUPO_LORE.FLAMES.find(f => f.id === id)?.name.slice(0, 2) || '火');
    const tierName = valid.length === 2 ? '雙色佛怒火蓮' : valid.length === 3 ? '三色毀滅火蓮' : '四色帝炎滅世蓮';
    const mult = Number((2.8 + valid.length * 0.95 + state.flameSync * 0.015).toFixed(2));
    state.customLotus = {
      name: `${tierName}（${names.join('×')}）`,
      flames: valid,
      mult
    };
    if (!state.skills.includes('fennu')) state.skills.push('fennu');
    const msg = `🔥 融合成功！自創必殺【${state.customLotus.name}】，戰鬥倍率高達 ${mult}x！`;
    addLog(state, msg);
    pushSystemChat(state, `【自創天階】「${state.playerName}」於焚訣融火台凝出【${state.customLotus.name}】，天地色變！`);
    notify();
    return { ok: true, msg };
  }

  // ==========================================================
  // 100-Outfit Wardrobe System
  // ==========================================================
  function buyOutfit(itemId) {
    const it = window.DOUPO_WARDROBE.ITEMS.find(x => x.id === itemId);
    if (!it) return { ok: false, msg: '找不到該時裝' };
    if (state.ownedOutfits.includes(itemId)) return equipOutfit(itemId);
    if (it.gold > 0 && state.gold < it.gold) return { ok: false, msg: `金幣不足（需要 ${it.gold}）。` };
    if (it.xianyu > 0 && state.xianyu < it.xianyu) return { ok: false, msg: `仙玉不足（需要 ${it.xianyu}）。` };
    if (it.gold > 0) state.gold -= it.gold;
    if (it.xianyu > 0) state.xianyu -= it.xianyu;
    state.ownedOutfits.push(itemId);
    state.equipped[it.slot] = itemId;
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('coin');
    const msg = `👗 購得【${it.name}】！已永久生效收集加成（戰力 +${it.power.toLocaleString()}）並立即幻化穿戴！`;
    addLog(state, msg);
    saveToSlot(AUTO_SLOT, '換裝存檔');
    notify();
    return { ok: true, msg };
  }

  function equipOutfit(itemId) {
    const it = window.DOUPO_WARDROBE.ITEMS.find(x => x.id === itemId);
    if (!it || !state.ownedOutfits.includes(itemId)) return { ok: false, msg: '尚未擁有此時裝。' };
    state.equipped[it.slot] = itemId;
    saveToSlot(AUTO_SLOT, '幻化存檔');
    notify();
    return { ok: true, msg: `✨ 已換裝【${it.name}】！` };
  }

  // ==========================================================
  // 12-Beast Pet System (Adopt, Feed, Evolve, Deploy)
  // ==========================================================
  function adoptPet(petId) {
    const pet = window.DOUPO_PETS.PETS.find(p => p.id === petId);
    if (!pet) return { ok: false, msg: '找不到此靈寵' };
    if (state.ownedPets.includes(petId)) return setActivePet(petId);
    if (state.realm < pet.minRealm) return { ok: false, msg: `需要達到【${window.DOUPO_LORE.REALMS[pet.minRealm].name}】才能契約此靈獸。` };
    if (pet.costGold > 0 && state.gold < pet.costGold) return { ok: false, msg: `金幣不足（需 ${pet.costGold}）。` };
    if (pet.costXianyu > 0 && state.xianyu < pet.costXianyu) return { ok: false, msg: `仙玉不足（需 ${pet.costXianyu}）。` };
    if (pet.costGold > 0) state.gold -= pet.costGold;
    if (pet.costXianyu > 0) state.xianyu -= pet.costXianyu;

    state.ownedPets.push(petId);
    state.petStats[petId] = { lvl: 1, stage: 0 };
    state.activePet = petId;
    const msg = `🐾 契約成功！【${pet.name}】已化作流光隨行護主！`;
    addLog(state, msg);
    pushSystemChat(state, `【萬獸歸心】「${state.playerName}」成功契約 ${pet.tier}【${pet.name}】！`);
    notify();
    return { ok: true, msg };
  }

  function setActivePet(petId) {
    if (!state.ownedPets.includes(petId)) return { ok: false, msg: '尚未契約此靈寵。' };
    state.activePet = petId;
    const pet = window.DOUPO_PETS.PETS.find(p => p.id === petId);
    notify();
    return { ok: true, msg: `🐾 已召喚【${pet.name}】出戰隨行！` };
  }

  function feedPet(petId) {
    if (!state.ownedPets.includes(petId)) return { ok: false, msg: '尚未契約。' };
    if (state.cores < 2) return { ok: false, msg: '餵食升級需要 2 枚魔核。' };
    state.cores -= 2;
    const ps = state.petStats[petId] || { lvl: 1, stage: 0 };
    ps.lvl++;
    state.petStats[petId] = ps;
    const pet = window.DOUPO_PETS.PETS.find(p => p.id === petId);
    const msg = `🐾 【${pet.name}】吞食魔核，升至 Lv.${ps.lvl}！`;
    addLog(state, msg);
    notify();
    return { ok: true, msg };
  }

  function evolvePet(petId) {
    if (!state.ownedPets.includes(petId)) return { ok: false, msg: '尚未契約。' };
    const ps = state.petStats[petId] || { lvl: 1, stage: 0 };
    if (ps.stage >= 2) return { ok: false, msg: '此靈獸已達【化形聖獸】最高血脈階段！' };
    const needLvl = (ps.stage + 1) * 5;
    if (ps.lvl < needLvl) return { ok: false, msg: `需先餵食升至 Lv.${needLvl} 方可血脈進階！` };
    if (state.herbs < 12) return { ok: false, msg: '血脈進階需要 12 株靈藥草。' };
    state.herbs -= 12;
    ps.stage++;
    state.petStats[petId] = ps;
    const stages = ['幼生期', '成長期', '化形聖獸'];
    const pet = window.DOUPO_PETS.PETS.find(p => p.id === petId);
    const msg = `✨ 血脈覺醒！【${pet.name}】成功進階至【${stages[ps.stage]}】，神通大幅強化！`;
    addLog(state, msg);
    notify();
    return { ok: true, msg };
  }

  function learnSkill(skillId) {
    const sk = window.DOUPO_LORE.SKILLS.find(x => x.id === skillId);
    if (!sk) return { ok: false, msg: '無此鬥技' };
    if (state.skills.includes(skillId)) return { ok: false, msg: '已習得此鬥技。' };
    if (state.realm < sk.minRealm) return { ok: false, msg: `需要達到【${window.DOUPO_LORE.REALMS[sk.minRealm].name}】方可修習。` };
    if (state.gold < sk.cost) return { ok: false, msg: `金幣不足（需要 ${sk.cost}）。` };
    state.gold -= sk.cost;
    state.skills.push(skillId);
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('coin');
    addLog(state, `消耗 ${sk.cost} 金幣習得 ${sk.tier} 鬥技【${sk.name}】！`);
    notify();
    return { ok: true, msg: `成功習得【${sk.name}】！` };
  }

  function craftPill(pillId, qualityScore = null) {
    const p = window.DOUPO_LORE.PILLS.find(x => x.id === pillId);
    if (!p) return { ok: false, msg: '無此丹方' };
    if (state.alchemyRank < Math.max(0, p.grade - 1)) {
      return { ok: false, msg: `煉藥師品階不足！煉製 ${p.grade} 品丹至少需 ${p.grade - 1} 品煉藥師。` };
    }
    if (state.herbs < p.herbCost || state.cores < p.coreCost) {
      return { ok: false, msg: `材料不足！需要靈藥 ${p.herbCost} 株、魔核 ${p.coreCost} 枚。` };
    }
    state.herbs -= p.herbCost;
    state.cores -= p.coreCost;

    const cauldronBonus = state.equippedCauldron === 'wanshou' ? 22 : state.equippedCauldron === 'heimo' ? 10 : 0;
    let rate = 68 + state.alchemyRank * 5 + cauldronBonus + (state.flames.includes('guling') ? 15 : 0) - Math.floor(state.mindDemon * 0.4);
    if (qualityScore !== null) {
      rate = Math.max(15, Math.min(100, Math.round(qualityScore)));
    } else {
      rate = Math.max(25, Math.min(98, rate));
    }

    if (Math.random() * 100 <= rate) {
      const doubleCrit = (qualityScore !== null && qualityScore >= 88) || Math.random() * 100 < (12 + state.luck * 0.25);
      const qty = doubleCrit ? 2 : 1;
      state.pills[pillId] = (state.pills[pillId] || 0) + qty;
      state.alchemyXp += 18 + p.grade * 6;
      if (state.alchemyXp >= 100 && state.alchemyRank < 9) {
        state.alchemyXp -= 100;
        state.alchemyRank++;
      }
      const msg = doubleCrit ? `⚡ 紫霄丹雷降世！完美火候引動丹紋一次成丹【${p.name} ×2】！` : `成丹成功！獲得【${p.name} ×1】。`;
      bumpDailyTask('d_alchemy', 1);
      addLog(state, msg);
      notify();
      return { ok: true, doubleCrit, msg };
    } else {
      state.herbs += 1;
      state.alchemyXp += 5;
      if (state.alchemyXp >= 100 && state.alchemyRank < 9) {
        state.alchemyXp -= 100;
        state.alchemyRank++;
      }
      addLog(state, `控火失誤炸爐（【${p.name}】失敗），但有所感悟：返還靈藥 +1、丹道經驗 +5！`);
      notify();
      return { ok: false, msg: `炸爐了（火候成丹率 ${rate}%），返還殘藥 +1、丹道經驗 +5！` };
    }
  }

  // ==========================================================
  // 36 Variable-Driven Story Quests & Interactive Battle Rewards
  // ==========================================================
  function completeVariableQuest(questId, choiceIdx, battleWon = null) {
    const q = window.DOUPO_QUESTS.VARIABLE_QUESTS.find(x => x.id === questId);
    if (!q) return { ok: false, msg: '無此任務' };
    if (state.completedQuests.includes(questId)) return { ok: false, msg: '此奇遇任務已完成過！' };
    const ch = q.choices[choiceIdx];
    if (!ch) return { ok: false, msg: '無效抉擇' };

    if (ch.costGold && state.gold < ch.costGold) return { ok: false, msg: `金幣不足 ${ch.costGold}。` };
    if (ch.costHerbs && state.herbs < ch.costHerbs) return { ok: false, msg: `靈藥不足 ${ch.costHerbs} 株。` };

    if (battleWon === false) {
      state.stamina = Math.max(0, state.stamina - 15);
      state.mindDemon = Math.min(100, state.mindDemon + 8);
      addLog(state, `任務【${q.title}】實戰落敗，待提升戰力後再來復仇！`);
      notify();
      return { ok: false, msg: '實戰不敵，重整修為後可再次挑戰此任務！' };
    }

    if (ch.costGold) state.gold -= ch.costGold;
    if (ch.costHerbs) state.herbs -= ch.costHerbs;
    if (battleWon === true && ch.battle) {
      if (ch.battle.rewardGold) state.gold += ch.battle.rewardGold;
      if (ch.battle.rewardCores) state.cores += ch.battle.rewardCores;
      if (ch.battle.rewardHerbs) state.herbs += ch.battle.rewardHerbs;
    }

    applyEffects(state, ch.fx);
    state.completedQuests.push(questId);
    addLog(state, `完成變量任務【${q.title}】：${ch.res}`);
    if (ch.fx && (ch.fx.flame || ch.fx.skill || ch.fx.xianyu >= 200)) {
      pushSystemChat(state, `【奇遇轟動】「${state.playerName}」完成【${q.title}】，收穫驚天造化！`);
      triggerBotReactions({ type: 'player_story' }, 2);
    }
    advanceTime(2);
    saveToSlot(AUTO_SLOT, `完成任務:${q.title.slice(0, 10)}`);
    notify();
    return { ok: true, msg: ch.res };
  }

  // ==========================================================
  // Simulated In-App Top-Up, VIP 0-15, Monthly Card, Fund & Gacha
  // (100% Virtual Simulation — Zero Real Money!)
  // ==========================================================
  function simulateTopUp(packId) {
    const pack = window.DOUPO_QUESTS.TOPUP_PACKS.find(p => p.id === packId);
    if (!pack) return { ok: false, msg: '無此儲值檔位' };

    const isDouble = !state.topupDoubleUsed.includes(packId);
    const totalXianyu = pack.xianyu + (isDouble ? pack.bonusFirst : 0);
    if (isDouble) state.topupDoubleUsed.push(packId);

    const oldVip = getVipInfo(state).lvl;
    state.xianyu += totalXianyu;
    state.vipExp += pack.vipExp;
    state.totalRmb += pack.rmb;
    const newVipObj = getVipInfo(state);
    state.vipLevel = newVipObj.lvl;

    let msg = `💎【模擬儲值成功】獲得 ${totalXianyu} 仙玉${isDouble ? '（含首充雙倍！）' : ''}，VIP經驗 +${pack.vipExp}！`;
    if (newVipObj.lvl > oldVip) {
      msg += ` 晉升【${newVipObj.title}】！`;
      pushSystemChat(state, `【至尊賀電】豪氣沖天！「${state.playerName}」晉升【${newVipObj.title}】，全服 120 位道友前來抱大腿！`);
      triggerBotReactions({ type: 'player_breakthrough' }, 3);
    }
    addLog(state, msg);
    saveToSlot(AUTO_SLOT, '儲值自動存檔');
    notify();
    return { ok: true, msg };
  }

  function claimFirstCharge() {
    if (state.firstChargeClaimed) return { ok: false, msg: '已領取過首充大禮包！' };
    if (state.totalRmb < 6) return { ok: false, msg: '任意模擬儲值 ≥ 6元 即可領取絕世首充豪禮！' };
    state.firstChargeClaimed = true;
    applyEffects(state, {
      flameMaps: 2,
      comp: { xuner: 25 },
      pill: { juqisan: 3, humaidan: 2 },
      gold: 3888,
      soul: 60,
      flag: { firstChargeXuner: true }
    });
    pushSystemChat(state, `【首充尊享】「${state.playerName}」激活【古薰兒神女守護】並獲得異火殘圖 ×2！`);
    addLog(state, '領取【6元首充大禮包】：古薰兒好感+25、異火殘圖×2、聚氣散×3、3888金幣！');
    notify();
    return { ok: true, msg: '🎉 已領取首充大禮包（古薰兒好感+25＋異火殘圖×2＋丹藥豪禮）！' };
  }

  function buyMonthCard() {
    if (state.monthCardDays > 0) return { ok: false, msg: `至尊月卡仍剩餘 ${state.monthCardDays} 日！` };
    state.monthCardDays = 30;
    state.xianyu += 300;
    state.vipExp += 300;
    state.totalRmb += 30;
    state.vipLevel = getVipInfo(state).lvl;
    addLog(state, '開通【30元・至尊修仙月卡】：立得 300 仙玉，之後每日可額外領取 120 仙玉！');
    notify();
    return { ok: true, msg: '開通至尊月卡成功！立得 300 仙玉！' };
  }

  function claimDailyVip() {
    if (state.lastDailyVipDay >= state.day) {
      return { ok: false, msg: `第 ${state.day} 日俸祿已領取，請推進至明日再來！` };
    }
    state.lastDailyVipDay = state.day;
    const vip = getVipInfo(state);
    let xy = vip.dailyXianyu;
    if (state.monthCardDays > 0) {
      xy += 120;
      state.monthCardDays--;
    }
    const goldBonus = 400 + vip.lvl * 250;
    state.xianyu += xy;
    state.gold += goldBonus;
    state.cores += 2 + Math.floor(vip.lvl / 3);
    addLog(state, `領取每日 VIP 俸祿：仙玉 +${xy}、金幣 +${goldBonus}！`);
    notify();
    return { ok: true, msg: `已領取今日俸祿：仙玉 +${xy}、金幣 +${goldBonus}！` };
  }

  function buyGrowthFund() {
    if (state.growthFundBought) return { ok: false, msg: '已購買過境界成長基金！' };
    state.growthFundBought = true;
    state.xianyu += 980;
    state.vipExp += 980;
    state.totalRmb += 98;
    state.vipLevel = getVipInfo(state).lvl;
    addLog(state, '開通【98元・鬥帝成長基金】，突破各境界總計可返還 12,000+ 仙玉！');
    notify();
    return { ok: true, msg: '開通境界成長基金成功！立得 980 仙玉，突破各境界即可狂領返利！' };
  }

  function claimGrowthFund(realmId) {
    if (!state.growthFundBought) return { ok: false, msg: '需先開通【境界成長基金】！' };
    if (state.realm < realmId) return { ok: false, msg: `需先突破至【${window.DOUPO_LORE.REALMS[realmId].name}】！` };
    if (state.growthFundClaimed.includes(realmId)) return { ok: false, msg: '此境界返利已領取。' };
    state.growthFundClaimed.push(realmId);
    const reward = realmId * 350 + 250;
    state.xianyu += reward;
    addLog(state, `領取【${window.DOUPO_LORE.REALMS[realmId].name}】成長基金返利：仙玉 +${reward}！`);
    notify();
    return { ok: true, msg: `領取返利成功：仙玉 +${reward}！` };
  }

  function getGachaTierMeta(rarity) {
    if (rarity === 'UR')  return { tierKey: 'tian',  tierRank: 4, tierLabel: '天階・異火', color: '#f5c451' };
    if (rarity === 'SSR') return { tierKey: 'di',    tierRank: 3, tierLabel: '地階',       color: '#c084fc' };
    if (rarity === 'SR')  return { tierKey: 'xuan',  tierRank: 2, tierLabel: '玄階',       color: '#38bdf8' };
    return                       { tierKey: 'huang', tierRank: 1, tierLabel: '黃階',       color: '#6ee7b7' };
  }

  function setGachaSkipAnim(flag) {
    if (!state) return;
    state.gachaSkipAnim = !!flag;
    saveToSlot(AUTO_SLOT, '自動存檔');
  }

  function rollGacha(count = 1) {
    const cost = count === 10 ? 900 : 100;
    if (state.xianyu < cost) return { ok: false, msg: `仙玉不足！需要 ${cost} 仙玉（目前 ${state.xianyu}）。` };
    state.xianyu -= cost;

    if (!Array.isArray(state.gachaHistory)) state.gachaHistory = [];
    if (!Array.isArray(state.gachaSeenIds)) state.gachaSeenIds = [];
    if (!state.bag) state.bag = { flame_shard: 0 };

    const pool = window.DOUPO_QUESTS.GACHA_POOL;
    const totalW = pool.reduce((s, x) => s + x.weight, 0);
    const results = [];
    let gotUR = false;
    let highestTierRank = 1;
    let highestTierKey = 'huang';

    const nowDate = new Date();
    const pad2 = n => String(n).padStart(2, '0');
    const clockStr = `${pad2(nowDate.getHours())}:${pad2(nowDate.getMinutes())}:${pad2(nowDate.getSeconds())}`;

    for (let i = 0; i < count; i++) {
      state.gachaPity++;
      state.gachaTotal++;
      let picked = null;
      // 10-pull guaranteed at least SSR, 20-pity guaranteed UR!
      if (state.gachaPity >= 20) {
        const urs = pool.filter(x => x.rarity === 'UR');
        picked = urs[Math.floor(Math.random() * urs.length)];
        state.gachaPity = 0;
      } else if (count === 10 && i === 9 && !results.some(r => r.rarity === 'UR' || r.rarity === 'SSR')) {
        const high = pool.filter(x => x.rarity === 'UR' || x.rarity === 'SSR');
        picked = high[Math.floor(Math.random() * high.length)];
      } else {
        let r = Math.random() * totalW;
        for (const item of pool) {
          r -= item.weight;
          if (r <= 0) { picked = item; break; }
        }
        if (!picked) picked = pool[pool.length - 1];
      }
      if (picked.rarity === 'UR') { state.gachaPity = 0; gotUR = true; }

      const meta = getGachaTierMeta(picked.rarity);
      if (meta.tierRank > highestTierRank) {
        highestTierRank = meta.tierRank;
        highestTierKey = meta.tierKey;
      }

      const wasSeen = state.gachaSeenIds.includes(picked.id);
      const isNew = !wasSeen;
      if (isNew) state.gachaSeenIds.push(picked.id);

      // Detect duplicate collectible/skill/outfit items and convert bonus shards/spirit-stones
      const isUniqueCollectible = Boolean(
        picked.unique ||
        picked.id === 'g_ur_xuner' ||
        (picked.fx && (picked.fx.skill || picked.fx.outfit))
      );
      let dupNote = '';
      if (wasSeen && isUniqueCollectible) {
        const shardGain = picked.rarity === 'UR' ? 5 : picked.rarity === 'SSR' ? 3 : 1;
        const stoneGain = picked.rarity === 'UR' ? 1200 : picked.rarity === 'SSR' ? 500 : 200;
        state.bag.flame_shard = (state.bag.flame_shard || 0) + shardGain;
        state.gold += stoneGain;
        dupNote = `重複轉化：異火碎片 +${shardGain}・靈石 +${stoneGain.toLocaleString()}`;
      }

      applyEffects(state, picked.fx);
      const entry = {
        ...picked,
        tierKey: meta.tierKey,
        tierRank: meta.tierRank,
        tierLabel: meta.tierLabel,
        isNew,
        dupNote
      };
      results.push(entry);

      state.gachaHistory.unshift({
        ts: Date.now(),
        timeStr: `第${state.day}日 ${clockStr}`,
        id: picked.id,
        name: picked.name,
        rarity: picked.rarity,
        tierKey: meta.tierKey,
        tierLabel: meta.tierLabel,
        color: picked.color || meta.color,
        isNew,
        dupNote
      });
    }

    if (state.gachaHistory.length > 30) {
      state.gachaHistory = state.gachaHistory.slice(0, 30);
    }

    if (gotUR) {
      const urNames = results.filter(r => r.rarity === 'UR').map(r => r.name).join('、');
      pushSystemChat(state, `【歐皇降世】「${state.playerName}」在異火天機閣抽中絕世金光【${urNames}】！！`);
      triggerBotReactions({ type: 'player_story' }, 3);
    }
    addLog(state, `異火天機閣 ${count} 連祈願：抽得 ${results.slice(0, 3).map(r => r.name).join('、')}${count > 3 ? ' 等 ' + count + ' 件至寶' : ''}！`);
    bumpDailyTask('d_gacha', 1);
    saveToSlot(AUTO_SLOT, '抽卡自動存檔');
    notify();
    return {
      ok: true,
      results,
      gotUR,
      highestTierKey,
      highestTierRank,
      msg: gotUR ? '✨ 天階金光爆發！抽中 UR 絕世至寶！' : `已完成 ${count} 連祈願！`
    };
  }

  function usePill(pillId) {
    const p = window.DOUPO_LORE.PILLS.find(x => x.id === pillId);
    if (!p || !(state.pills[pillId] > 0)) return { ok: false, msg: '丹藥庫存不足。' };
    state.pills[pillId]--;
    applyEffects(state, p.effect);
    addLog(state, `服用【${p.name}】，藥力迅速化開！`);
    notify();
    return { ok: true, msg: `已服用【${p.name}】！` };
  }

  function sellPill(pillId) {
    const p = window.DOUPO_LORE.PILLS.find(x => x.id === pillId);
    if (!p || !(state.pills[pillId] > 0)) return { ok: false, msg: '庫存不足。' };
    state.pills[pillId]--;
    const earn = Math.round(p.goldVal * (1 + Math.max(0, state.factions.mitel) * 0.005));
    state.gold += earn;
    addLog(state, `在米特爾商行售出【${p.name}】，獲得 ${earn} 金幣。`);
    notify();
    return { ok: true, msg: `售出【${p.name}】獲得 ${earn} 金幣！` };
  }

  // ==========================================================
  // Live Auction House with 120 Bots Bidding Against Player
  // ==========================================================
  function createAuctionLot(s) {
    const earlyLots = [
      { id: 'lot_juqi',  name: '二品【聚氣散】禮盒 ×2', basePrice: 280,  fx: { pill: { juqisan: 2 } }, desc: '突破瓶頸必備靈丹，起標價親民！' },
      { id: 'lot_herbs', name: '百年靈藥草禮盒 ×12',    basePrice: 320,  fx: { herbs: 12 },    desc: '煉藥師日常消耗品，多組假人競標中。' },
      { id: 'lot_cores', name: '三階魔獸魔核組 ×4',     basePrice: 420,  fx: { cores: 4 },     desc: '蘊含精純鬥氣，煉丹與修煉皆宜。' },
      { id: 'lot_map',   name: '上古異火殘圖（真品）',  basePrice: 900,  fx: { flameMaps: 1 }, desc: '集齊線索可收服異火榜奇火！' }
    ];
    const highLots = [
      { id: 'lot_map2',  name: '上古異火殘圖（真品）',  basePrice: 1600, fx: { flameMaps: 1 }, desc: '集齊線索可收服異火榜奇火！' },
      { id: 'lot_herbs2',name: '百年冰靈焰草禮盒 ×22',  basePrice: 1100, fx: { herbs: 22 },    desc: '高階煉藥師搶破頭的稀有藥材。' },
      { id: 'lot_cores2',name: '高階魔獸魔核組 ×10',    basePrice: 1400, fx: { cores: 10 },    desc: '蘊含精純能量，煉丹與修煉皆宜。' },
      { id: 'lot_pill',  name: '六品【破宗丹】拍賣專場',basePrice: 4200, fx: { pill: { pozongdan: 1 } }, desc: '鬥皇衝擊鬥宗保命神丹，全服大佬虎視眈眈！' },
      { id: 'lot_soul',  name: '遠古養魂涎（靈魂力+80）',basePrice: 2600, fx: { soul: 80, mindDemon: -20 }, desc: '滋養靈魂本源，大幅壓制心魔。' }
    ];
    const pool = s.realm <= 2 ? earlyLots : [...earlyLots.slice(2), ...highLots];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const bot = s.bots[Math.floor(Math.random() * 40)];
    return {
      ...pick,
      currentBid: pick.basePrice,
      highestBidder: bot.name,
      highestIsPlayer: false,
      roundsLeft: 4,
      bidLog: [`【開拍】${bot.name} 率先出價 ${pick.basePrice} 金幣！`]
    };
  }

  function skipAuctionLot() {
    state.auction = createAuctionLot(state);
    notify();
    return { ok: true, msg: `已切換新拍品：【${state.auction.name}】！` };
  }

  function bidAuction(step = 300) {
    const a = state.auction;
    if (!a) return { ok: false, msg: '拍賣場籌備中' };
    const nextBid = a.currentBid + step;
    if (state.gold < nextBid) return { ok: false, msg: `金幣不足！需 ${nextBid} 金幣。` };

    a.currentBid = nextBid;
    a.highestBidder = state.playerName;
    a.highestIsPlayer = true;
    a.roundsLeft--;
    bumpDailyTask('d_market', 1);
    a.bidLog.unshift(`你舉牌出價 ${nextBid} 金幣！`);

    // A wealthy or merchant bot may counter-bid!
    if (window.DOUPO_VISUALS) {
      window.DOUPO_VISUALS.triggerFX('auction_bid', { who: state.playerName, text: `${nextBid} 金幣！`, isPlayer: true });
    }
    if (a.roundsLeft > 0 && Math.random() < 0.62) {
      const rivals = state.bots.filter(b => b.persona === 'whale' || b.persona === 'merchant');
      const rival = rivals[Math.floor(Math.random() * rivals.length)] || state.bots[0];
      const botBid = nextBid + Math.round(step * (0.8 + Math.random() * 0.7));
      a.currentBid = botBid;
      a.highestBidder = rival.name;
      a.highestIsPlayer = false;
      a.bidLog.unshift(`${rival.name} 冷笑加價至 ${botBid} 金幣：「這寶物歸我了！」`);
      if (window.DOUPO_VISUALS) {
        setTimeout(() => window.DOUPO_VISUALS.triggerFX('auction_bid', { who: rival.name, text: `${botBid} 金幣！`, isPlayer: false }), 260);
      }
    }

    if (a.roundsLeft <= 0) {
      if (a.highestIsPlayer) {
        state.gold -= a.currentBid;
        applyEffects(state, a.fx);
        pushSystemChat(state, `【米特爾拍賣】「${state.playerName}」以 ${a.currentBid} 金幣拍下【${a.name}】！`);
        addLog(state, `拍賣得標！花費 ${a.currentBid} 金幣獲得【${a.name}】。`);
        state.auction = createAuctionLot(state);
        notify();
        return { ok: true, msg: `恭喜得標【${a.name}】！` };
      } else {
        addLog(state, `拍賣流標，【${a.name}】被 ${a.highestBidder} 以 ${a.currentBid} 金幣搶走。`);
        state.auction = createAuctionLot(state);
        notify();
        return { ok: false, msg: `被假人 ${a.highestBidder} 截胡拍走了！新拍品已上架。` };
      }
    }

    notify();
    return { ok: true, msg: a.highestIsPlayer ? `目前由你領先（剩 ${a.roundsLeft} 輪落槌）` : `遭 ${a.highestBidder} 抬價反超！` };
  }

  // ==========================================================
  // 120 Fake Players: World Chat, Forum, DMs, Duels & Tick
  // ==========================================================
  function sendPlayerChat(text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    state.worldChat.unshift({
      id: `pl_${Date.now()}`,
      type: 'player',
      name: state.playerName,
      vip: '主角',
      text: clean,
      time: `第${state.day}日 ${SHICHEN[state.shichenIdx]}`
    });
    if (state.worldChat.length > 50) state.worldChat.pop();

    // 1-2 fake players immediately react intelligently to what the player typed!
    setTimeout(() => {
      if (!state) return;
      const b = state.bots[Math.floor(Math.random() * state.bots.length)];
      const reply = window.DOUPO_BOTS.generatePlayerReply
        ? window.DOUPO_BOTS.generatePlayerReply(b, state, clean)
        : `哈哈 @${state.playerName} 說得對！`;
      state.worldChat.unshift({
        id: `br_${Date.now()}`,
        type: 'bot',
        botId: b.id,
        name: b.name,
        persona: b.persona,
        vip: b.vip,
        text: reply,
        time: `第${state.day}日 ${SHICHEN[state.shichenIdx]}`
      });
      if (state.worldChat.length > 50) state.worldChat.pop();
      notify();
    }, 620);

    // Optional second lively chime-in from another bot for real MMO crowd feel
    if (Math.random() < 0.55) {
      setTimeout(() => {
        if (!state) return;
        const b2 = state.bots[Math.floor(Math.random() * state.bots.length)];
        const reply2 = window.DOUPO_BOTS.generateContextualChat
          ? window.DOUPO_BOTS.generateContextualChat(b2, state, state.worldChat)
          : `+1 支持 @${state.playerName}！`;
        state.worldChat.unshift({
          id: `br2_${Date.now()}`,
          type: 'bot',
          botId: b2.id,
          name: b2.name,
          persona: b2.persona,
          vip: b2.vip,
          text: reply2,
          time: `第${state.day}日 ${SHICHEN[state.shichenIdx]}`
        });
        if (state.worldChat.length > 50) state.worldChat.pop();
        notify();
      }, 1550);
    }

    notify();
  }

  function setPlayerAvatar(dataUrl) {
    state.playerAvatar = String(dataUrl || '');
    saveToSlot(AUTO_SLOT, '更換頭像存檔');
    notify();
    return { ok: true, msg: state.playerAvatar ? '📸 頭像已更新並自動寫入本機存檔！' : '已恢復預設文字頭像。' };
  }

  function setPlayerName(newName) {
    const clean = String(newName || '').trim().slice(0, 12);
    if (!clean) return { ok: false, msg: '道號不可為空。' };
    state.playerName = clean;
    saveToSlot(AUTO_SLOT, '修改道號存檔');
    notify();
    return { ok: true, msg: `✨ 已更名為【${clean}】！` };
  }

  function claimWorldRedPacket(msgId) {
    const msg = state.worldChat.find(m => m.id === msgId && m.type === 'redpacket');
    if (!msg) return { ok: false, msg: '找不到該紅包。' };
    if (msg.claimed) return { ok: false, msg: '這個全服紅包你已經領過啦！' };
    msg.claimed = true;
    const g = msg.goldAmt || 388;
    const xy = msg.xianyuAmt || 25;
    state.gold += g;
    state.xianyu = (state.xianyu || 0) + xy;
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('coin');
    const txt = `🧧 手速極快！搶到【${msg.name}】發放的紅包：金幣 +${g}、仙玉 +${xy}！`;
    addLog(state, txt);
    notify();
    return { ok: true, msg: txt };
  }

  function triggerBotReactions(ctx, count = 2) {
    for (let i = 0; i < count; i++) {
      const b = state.bots[Math.floor(Math.random() * state.bots.length)];
      state.worldChat.unshift({
        id: `react_${Date.now()}_${i}`,
        type: 'bot',
        botId: b.id,
        name: b.name,
        persona: b.persona,
        vip: b.vip,
        text: window.DOUPO_BOTS.generateBotChat(b, state, ctx),
        time: `第${state.day}日 ${SHICHEN[state.shichenIdx]}`
      });
    }
    if (state.worldChat.length > 50) state.worldChat.length = 50;
  }

  function duelBot(botId, stake = 0) {
    const b = state.bots.find(x => x.id === botId);
    if (!b) return { ok: false, msg: '找不到該道友' };
    if (state.stamina < 12) return { ok: false, msg: '體力不足 12。' };
    if (stake > 0 && state.gold < stake) return { ok: false, msg: `押注金幣不足 ${stake}。` };

    state.stamina -= 12;
    const myPwr = calcPower(state) * (0.9 + Math.random() * 0.25);
    const botPwr = b.power * (0.9 + Math.random() * 0.22);

    if (myPwr >= botPwr) {
      const prize = stake > 0 ? stake : (260 + b.realm * 220 + (b.bounty || 0));
      state.gold += prize;
      state.fame += 22;
      state.cores += 1 + Math.floor(b.realm * 0.4);
      b.affinity = Math.max(-100, b.affinity - 15);
      const oldBounty = b.bounty;
      b.bounty = 0;
      const msg = `切磋大勝【${b.name}】！贏得 ${prize} 金幣${oldBounty ? '（含懸賞金）' : ''}與魔核！`;
      addLog(state, msg);
      state.worldChat.unshift({
        id: `pk_${Date.now()}`,
        type: 'bot',
        botId: b.id,
        name: b.name,
        persona: b.persona,
        vip: b.vip,
        text: `可惡「${state.playerName}」居然陰我！！等我收服異火再找你報仇！`,
        time: `第${state.day}日 ${SHICHEN[state.shichenIdx]}`
      });
      notify();
      return { ok: true, msg };
    } else {
      const loss = stake > 0 ? stake : Math.min(state.gold, 200);
      state.gold -= loss;
      state.mindDemon = Math.min(100, state.mindDemon + 6);
      const msg = `不敵【${b.name}】（戰力 ${b.power.toLocaleString()}），損失 ${loss} 金幣，心魔 +6！`;
      addLog(state, msg);
      notify();
      return { ok: false, msg };
    }
  }

  function interactForumPost(postId) {
    const p = state.forumPosts.find(x => x.id === postId);
    if (!p || p.resolved) return { ok: false, msg: '此帖已處理完畢。' };
    let msg = '';
    if (p.mode === 'hunt_bot') {
      const res = duelBot(p.authorId, 0);
      p.resolved = true;
      return res;
    } else if (p.mode === 'real_loot') {
      if (state.stamina < 15) return { ok: false, msg: '體力不足 15。' };
      state.stamina -= 15;
      state.herbs += 10;
      state.gold += 600;
      msg = '情報屬實！你在丹室順走 10 株靈藥與 600 金幣。';
    } else if (p.mode === 'trap_or_loot') {
      if (state.stamina < 15) return { ok: false, msg: '體力不足 15。' };
      state.stamina -= 15;
      if (Math.random() * 100 < 38 + state.luck * 0.4) {
        state.flameMaps += 1;
        state.fame += 20;
        msg = '識破暗網釣魚局並反殺埋伏假人，意外奪得【異火殘圖 ×1】！';
      } else {
        const lost = Math.min(state.gold, 500);
        state.gold -= lost;
        msg = `中了【${p.authorName}】的暗網釣魚陷阱！損失 ${lost} 金幣才脫身！`;
      }
    } else if (p.mode === 'read_guide') {
      state.soul += 12;
      state.luck = Math.min(100, state.luck + 2);
      p.likes++;
      msg = '收穫頗豐！靈魂力 +12、氣運 +2。';
    } else {
      state.fame += 20;
      p.likes += 5;
      msg = '你在帖子下方霸氣留名，引來數十位道友按讚，名望 +20！';
    }
    p.resolved = true;
    addLog(state, msg);
    notify();
    return { ok: true, msg };
  }

  function replyDM(dmId, replyIdx) {
    const dm = state.dms.find(x => x.id === dmId);
    if (!dm || dm.resolved) return { ok: false, msg: '此私訊已回覆。' };
    const rep = dm.replies[replyIdx];
    if (!rep) return { ok: false, msg: '無效回覆' };

    if (rep.duel) {
      const res = duelBot(dm.botId, rep.stake || 0);
      dm.resolved = true;
      dm.resultText = res.msg;
      notify();
      return res;
    }
    if (rep.costGold && state.gold < rep.costGold) return { ok: false, msg: `金幣不足 ${rep.costGold}。` };
    if (rep.costHerbs && state.herbs < rep.costHerbs) return { ok: false, msg: `靈藥不足 ${rep.costHerbs} 株。` };

    if (rep.costGold) state.gold -= rep.costGold;
    if (rep.costHerbs) state.herbs -= rep.costHerbs;

    let msg = rep.res;
    if (rep.risk && Math.random() > rep.risk) {
      msg = rep.failRes || '交易談崩了。';
    } else {
      applyEffects(state, rep.fx);
      if (rep.fx && rep.fx.botAff) {
        const b = state.bots.find(x => x.id === dm.botId);
        if (b) b.affinity = Math.max(-100, Math.min(100, b.affinity + rep.fx.botAff));
      }
    }
    dm.resolved = true;
    dm.resultText = msg;
    addLog(state, `私訊【${dm.botName}】：${msg}`);
    notify();
    return { ok: true, msg };
  }

  function toggleBotRelation(botId, kind) {
    const b = state.bots.find(x => x.id === botId);
    if (!b) return;
    if (kind === 'friend') { b.isFriend = !b.isFriend; if (b.isFriend) { b.isEnemy = false; b.affinity = Math.max(b.affinity, 25); } }
    if (kind === 'enemy')  { b.isEnemy = !b.isEnemy;   if (b.isEnemy)  { b.isFriend = false; b.affinity = Math.min(b.affinity, -35); } }
    notify();
  }

  // ==========================================================
  // World Clock & Background Simulation Tick (Every ~2.2s)
  // ==========================================================
  function advanceTime(shichenDelta = 1) {
    state.shichenIdx += shichenDelta;
    while (state.shichenIdx >= 12) {
      state.shichenIdx -= 12;
      state.day++;
      state.stamina = Math.min(state.maxStamina, state.stamina + 20);
      if (state.day % 30 === 0) state.age++;
      // Shift spirit tide every 3 days
      if (state.day % 3 === 0) {
        const t = TIDES[Math.floor(Math.random() * TIDES.length)];
        state.spiritTide = t.id;
        pushSystemChat(state, `【天地異象】第 ${state.day} 日，大陸進入【${t.name}】——${t.desc}！`);
      }
    }
    state.shichenIdx = Math.floor(state.shichenIdx);
  }

  let tickCounter = 0;
  function gameTick() {
    if (!state) return;
    state.lastOnlineAt = Date.now();
    tickCounter++;

    // 1. Auto-cultivation gain + Passive Pet perks
    if (state.autoCultivate && !state.activeEnding) {
      state.qi += Math.round(getCultivateRate(state) * 0.45);
      if (state.autoBreakMinor) {
        const curR = window.DOUPO_LORE.REALMS[state.realm];
        if (curR && state.star < curR.maxStar && state.qi >= state.qiNeed) {
          state.qi -= state.qiNeed;
          state.star++;
          recalcQiNeed(state);
          addLog(state, `⚡ 自動連破：晉升至【${curR.name} ${state.star}星】！`);
        }
      }
      if (state.activePet === 'pet_mouse' && tickCounter % 3 === 0) state.gold += 35 + state.realm * 25;
      if (state.activePet === 'pet_ice_drake' && tickCounter % 5 === 0) state.mindDemon = Math.max(0, state.mindDemon - 1);
    }

    // 2. Simulate 4 random bots growing each tick (keeps 120-bot leaderboard alive!)
    for (let i = 0; i < 4; i++) {
      const b = state.bots[Math.floor(Math.random() * state.bots.length)];
      const p = window.DOUPO_BOTS.PERSONAS[b.persona];
      const delta = Math.round((45 + b.realm * 140) * p.growth * (0.7 + Math.random() * 0.8));
      b.power += delta;
      // Occasional bot breakthrough
      const rObj = window.DOUPO_LORE.REALMS[b.realm];
      if (b.realm < 10 && Math.random() < 0.015 * p.growth) {
        if (b.star >= rObj.maxStar) {
          b.realm++;
          b.star = 1;
          const nr = window.DOUPO_LORE.REALMS[b.realm];
          state.ticker = `【全服動態】玩家「${b.name}」突破至【${nr.name}】境界，戰力達 ${b.power.toLocaleString()}！`;
        } else {
          b.star++;
        }
      }
    }

    // 3. Lively contextual multi-thread world chat every 2 ticks (~4.5s) + occasional Whale Red Packet!
    if (tickCounter % 2 === 0) {
      if (tickCounter % 14 === 0 && !state.worldChat.slice(0, 6).some(m => m.type === 'redpacket' && !m.claimed)) {
        const whales = state.bots.filter(x => x.persona === 'whale');
        const w = whales[Math.floor(Math.random() * whales.length)] || state.bots[0];
        state.worldChat.unshift({
          id: `rp_${Date.now()}_${tickCounter}`,
          type: 'redpacket',
          botId: w.id,
          name: w.name,
          persona: w.persona,
          vip: w.vip,
          goldAmt: 350 + state.realm * 180 + Math.floor(Math.random() * 250),
          xianyuAmt: 20 + Math.floor(Math.random() * 35),
          claimed: false,
          text: `全服兄弟辛苦掛機，本座【${w.name}】派發豪門紅包！手快有手慢無！`,
          time: `第${state.day}日 ${SHICHEN[state.shichenIdx]}`
        });
      } else {
        const b = state.bots[Math.floor(Math.random() * state.bots.length)];
        const line = window.DOUPO_BOTS.generateContextualChat
          ? window.DOUPO_BOTS.generateContextualChat(b, state, state.worldChat)
          : window.DOUPO_BOTS.generateBotChat(b, state);
        state.worldChat.unshift({
          id: `chat_${Date.now()}_${tickCounter}`,
          type: 'bot',
          botId: b.id,
          name: b.name,
          persona: b.persona,
          vip: b.vip,
          text: line,
          time: `第${state.day}日 ${SHICHEN[state.shichenIdx]}`
        });
        if (window.DOUPO_VISUALS) window.DOUPO_VISUALS.triggerFX('chat_bubble', { text: line });
      }
      if (state.worldChat.length > 50) state.worldChat.pop();
    }

    // 4. Advance server clock slightly & occasionally generate new Forum Post / Bot DM / Sudden Event
    if (tickCounter % 5 === 0) advanceTime(1);

    if (tickCounter % 9 === 0 && state.forumPosts.length < 18) {
      const b = state.bots[Math.floor(Math.random() * state.bots.length)];
      state.forumPosts.unshift(window.DOUPO_BOTS.generateForumPost(b, state));
      if (state.forumPosts.length > 15) state.forumPosts.pop();
    }

    if (tickCounter % 13 === 0) {
      const unread = state.dms.filter(d => !d.resolved).length;
      if (unread < 4) {
        const b = state.bots[Math.floor(Math.random() * state.bots.length)];
        state.dms.unshift(window.DOUPO_BOTS.generateBotDM(b, state));
        if (state.dms.length > 12) state.dms.pop();
      }
    }

    if (tickCounter % 16 === 0 && !state.activeSuddenEvent) {
      maybeTriggerSuddenEvent(0.35);
    }

    // 5. 60秒 20% 隨機奇遇古卷軸、10分鐘坊市自動刷新、3分鐘天地能量潮汐（×1.5）
    const nowMs = Date.now();
    if (!state.activeEnding && nowMs - (state.lastAdventureCheckMs || 0) >= 60000) {
      state.lastAdventureCheckMs = nowMs;
      if (!state.pendingAdventure && window.DOUPO_EXT_DATA && Math.random() < 0.20) {
        const list = window.DOUPO_EXT_DATA.RANDOM_ADVENTURES;
        if (list && list.length) {
          state.pendingAdventure = list[Math.floor(Math.random() * list.length)];
          if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('flame_event');
          addLog(state, `📜 掛機奇遇觸發：【${state.pendingAdventure.title}】！`);
        }
      }
    }

    if (state.market && nowMs >= (state.market.nextRefreshAt || 0)) {
      state.market.bought = {};
      state.market.nextRefreshAt = nowMs + 600000;
      addLog(state, '🏪 坊市 10 分鐘自動補貨刷新完成！');
    }

    if (state.energyTide) {
      if (state.energyTide.active && nowMs >= state.energyTide.endsAt) {
        state.energyTide.active = false;
        state.energyTide.nextAt = nowMs + 180000;
        addLog(state, `🌊 【${state.energyTide.name}】能量潮汐平息，恢復常態修煉。`);
      } else if (!state.energyTide.active && nowMs >= (state.energyTide.nextAt || 0)) {
        state.energyTide.active = true;
        state.energyTide.name = state.energyTide.name === '天焚煉氣塔爆發' ? '天地能量潮汐' : '天焚煉氣塔爆發';
        state.energyTide.endsAt = nowMs + 45000;
        pushSystemChat(state, `【天地異象】${state.energyTide.name}降臨！45 秒內修煉速度 ×1.5 倍！`);
        addLog(state, `🌊 觸發【${state.energyTide.name}】，45 秒內修煉速度 ×1.5！`);
        if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('flame_event');
      }
    }

    // 6. 動態世界人物系統（NPC 自主修煉成長 + 每 90 秒大陸動態快報 + 每 3~5 分鐘跨地域移動）
    if (window.DOUPO_WORLD_NPCS && state.npcData) {
      const wn = window.DOUPO_WORLD_NPCS;
      const npcList = Object.values(state.npcData);

      // Slow autonomous NPC cultivation progress every 3 ticks
      if (tickCounter % 3 === 0) {
        npcList.forEach(npc => {
          wn.syncFateFlags(state, npc);
          const mult = npc.status === '閉關修煉' ? 1.8 : (npc.status === '重傷休養' || npc.status === '靈魂虛弱') ? 0.35 : 1.0;
          npc.qi = Number((npc.qi + (npc.growthRate || 1.2) * mult).toFixed(1));
          if (npc.qi >= 100 && npc.realm < 10) {
            npc.qi -= 100;
            const maxS = window.DOUPO_LORE.REALMS[npc.realm]?.maxStar || 9;
            if (npc.star >= maxS) { npc.realm++; npc.star = 1; }
            else { npc.star++; }
          }
          npc.respect = wn.calcRespect(state, npc);
        });
      }

      // Every 90 seconds: simulate a Continental Dynamic News Flash!
      if (nowMs - (state.worldNpcLastNewsMs || 0) >= 90000 && npcList.length) {
        state.worldNpcLastNewsMs = nowMs;
        const picked = npcList[Math.floor(Math.random() * npcList.length)];
        const news = wn.simulateNpcEvent(state, picked);
        picked.respect = wn.calcRespect(state, picked);
        state.ticker = news;
        addLog(state, news);
        addJournal(news, state);
      }

      // Every 3~5 minutes: migrate 1 non-secluded NPC to another region!
      if (nowMs >= (state.worldNpcNextMoveMs || 0) && npcList.length) {
        state.worldNpcNextMoveMs = nowMs + 180000 + Math.floor(Math.random() * 120000);
        const movers = npcList.filter(n => n.status !== '閉關修煉');
        if (movers.length) {
          const mv = movers[Math.floor(Math.random() * movers.length)];
          const pool = mv.homeRegions && mv.homeRegions.length ? mv.homeRegions : Object.keys(wn.REGION_META);
          const nextLoc = pool[Math.floor(Math.random() * pool.length)];
          if (nextLoc !== mv.location) {
            mv.location = nextLoc;
            const mMsg = `🧭【行蹤變動】${mv.name} 已離開原地，前往「${wn.REGION_META[nextLoc] || nextLoc}」！`;
            state.ticker = mMsg;
            addLog(state, mMsg);
          }
        }
      }
    }

    // 7. Auto-save every 12 ticks (~26s)
    if (tickCounter % 12 === 0) {
      saveToSlot(AUTO_SLOT, '定時自動存檔');
    }

    notify();
  }

  // ==========================================================
  // World NPC Variables Actions (Same-Region Visit, Gift x2 on Injured, Spar & Manual News)
  // ==========================================================
  function getPlayerRegionId() {
    return window.DOUPO_EXT_DATA ? window.DOUPO_EXT_DATA.getRegionByRealm(state.realm).id : 'wutan';
  }

  function syncNpcAffinityBack(npcId, newVal) {
    const clamped = Math.max(-100, Math.min(100, newVal));
    if (state.npcData && state.npcData[npcId]) state.npcData[npcId].affinity = clamped;
    if (npcId === 'yaolao') state.yaolao = Math.max(0, clamped);
    else if (state.companions && typeof state.companions[npcId] === 'number') state.companions[npcId] = clamped;
  }

  function triggerWorldNpcNewsNow() {
    if (!window.DOUPO_WORLD_NPCS || !state.npcData) return { ok: false, msg: '人物誌資料尚未載入。' };
    const list = Object.values(state.npcData);
    const picked = list[Math.floor(Math.random() * list.length)];
    const news = window.DOUPO_WORLD_NPCS.simulateNpcEvent(state, picked);
    picked.respect = window.DOUPO_WORLD_NPCS.calcRespect(state, picked);
    state.worldNpcLastNewsMs = Date.now();
    state.ticker = news;
    addLog(state, news);
    addJournal(news, state);
    notify();
    return { ok: true, msg: news };
  }

  function visitWorldNpc(npcId) {
    const npc = state.npcData && state.npcData[npcId];
    if (!npc) return { ok: false, msg: '找不到此人物。' };
    if (npc.location !== getPlayerRegionId()) return { ok: false, msg: `${npc.name} 目前位於「${window.DOUPO_WORLD_NPCS.REGION_META[npc.location]}」，與你不在同一地域！` };
    if (npc.status === '閉關修煉') return { ok: false, msg: `${npc.name} 正處於【閉關修煉】，此時不便打擾！` };

    const newAff = (npc.affinity || 0) + 5;
    syncNpcAffinityBack(npcId, newAff);
    state.soul += 6;
    const lines = npc.visitLines || ['「能在這片地域相逢，也算一場緣分。」'];
    const line = lines[Math.floor(Math.random() * lines.length)];
    if (window.DOUPO_VOICE) window.DOUPO_VOICE.speakText(npc.voiceRole || npcId, line);
    const msg = `💬 拜訪【${npc.name}】：${line}（好感 +5、靈魂 +6）`;
    bumpDailyTask('d_social', 1);
    addLog(state, msg);
    notify();
    return { ok: true, line, msg };
  }

  function giftWorldNpc(npcId) {
    const npc = state.npcData && state.npcData[npcId];
    if (!npc) return { ok: false, msg: '找不到此人物。' };
    if (npc.location !== getPlayerRegionId()) return { ok: false, msg: '需與對方處於相同地域才能當面贈禮！' };
    if (npc.status === '閉關修煉') return { ok: false, msg: `${npc.name} 正在【閉關修煉】，無法送禮！` };

    // Prefer gifting a pill from Storage Ring, else 3 herbs
    const pillKey = (state.pills.humaidan > 0) ? 'humaidan' : (state.pills.juqisan > 0 ? 'juqisan' : (state.pills.zhujiling > 0 ? 'zhujiling' : null));
    let itemLabel = '';
    if (pillKey) {
      state.pills[pillKey]--;
      itemLabel = pillKey === 'humaidan' ? '護脈丹' : pillKey === 'juqisan' ? '聚氣散' : '築基靈液';
    } else if (state.herbs >= 3) {
      state.herbs -= 3;
      itemLabel = '百年靈藥 ×3';
    } else {
      return { ok: false, msg: '納戒中沒有可用於贈送的丹藥或靈藥（需 1 顆丹藥或 3 株靈藥）！' };
    }

    const isWeak = npc.status === '重傷休養' || npc.status === '靈魂虛弱';
    const gain = isWeak ? 24 : 12;
    syncNpcAffinityBack(npcId, (npc.affinity || 0) + gain);

    let extraNote = '';
    if (isWeak) {
      npc.status = '閒逛';
      extraNote = '【雪中送炭！好感 ×2 並助其傷勢／魂力恢復！】';
    }
    if (npcId === 'haibodong' && !npc.fateFlag.unsealed && npc.affinity >= 35) {
      npc.fateFlag.unsealed = true;
      npc.fateFlag.label = '冰皇封印已解・重返鬥皇巔峰！';
      npc.realm = Math.max(npc.realm, 6);
      npc.star = 2;
      extraNote += ' ❄️【命運改寫】海波東破除美杜莎封印，重回鬥皇境界！';
      addJournal('❄️【命運改寫】你助冰皇・海波東解除封印，他重返鬥皇境界並許下生死承諾！', state);
    }

    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('coin');
    if (window.DOUPO_VOICE) window.DOUPO_VOICE.speakClip(`${npc.voiceRole || npcId}_gift`);
    const msg = `🎁 贈予【${npc.name}】${itemLabel}，好感 +${gain}！${extraNote}`;
    addLog(state, msg);
    notify();
    return { ok: true, msg };
  }

  function resolveWorldNpcSpar(npcId, won) {
    const npc = state.npcData && state.npcData[npcId];
    if (!npc) return { ok: false, msg: '無此人物。' };
    if (won) {
      npc.respectBonus = Math.min(50, (npc.respectBonus || 0) + 18);
      npc.respect = window.DOUPO_WORLD_NPCS.calcRespect(state, npc);
      const fameGain = 35 + npc.realm * 15;
      const goldGain = 450 + npc.realm * 300;
      state.fame += fameGain;
      state.gold += goldGain;
      state.cores += 2;
      if (npcId === 'nalan' && npc.fateFlag.oathStatus === 'pending') {
        npc.fateFlag.oathStatus = 'defeated';
        npc.fateFlag.label = '當面切磋落敗・震驚於你的天賦';
      }
      const msg = `⚔️ 切磋擊敗【${npc.name}】！名望 +${fameGain}、敬畏度大增（目前 ${npc.respect}）、金幣 +${goldGain}！`;
      addLog(state, msg);
      addJournal(msg, state);
      notify();
      return { ok: true, msg };
    } else {
      state.soul += 12;
      const msg = `⚔️ 與【${npc.name}】切磋落敗，但於實戰中有所領悟（靈魂 +12）！`;
      addLog(state, msg);
      notify();
      return { ok: false, msg };
    }
  }

  // ==========================================================
  // New Modular Systems: Parchment Adventures, Market + Storage Ring,
  // Four Classic NPC Gifting & Daily Perks, Energy Tide
  // ==========================================================
  function triggerRandomAdventureNow() {
    if (!window.DOUPO_EXT_DATA) return { ok: false, msg: '奇遇資料庫尚未載入。' };
    const list = window.DOUPO_EXT_DATA.RANDOM_ADVENTURES;
    state.pendingAdventure = list[Math.floor(Math.random() * list.length)];
    state.lastAdventureCheckMs = Date.now();
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('flame_event');
    notify();
    return { ok: true, msg: `📜 展開奇遇卷軸：【${state.pendingAdventure.title}】！` };
  }

  function resolveAdventureChoice(choiceIdx) {
    const adv = state.pendingAdventure;
    if (!adv || !adv.choices || !adv.choices[choiceIdx]) return { ok: false, msg: '無效奇遇選項' };
    const ch = adv.choices[choiceIdx];
    if (ch.costGold && state.gold < ch.costGold) return { ok: false, msg: `金幣不足（需要 ${ch.costGold} 金幣）。` };
    if (ch.costHerbs && state.herbs < ch.costHerbs) return { ok: false, msg: `靈藥不足（需要 ${ch.costHerbs} 株）。` };

    if (ch.costGold) state.gold -= ch.costGold;
    if (ch.costHerbs) state.herbs -= ch.costHerbs;
    applyEffects(state, ch.fx);
    state.pendingAdventure = null;
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX(ch.costGold ? 'coin' : 'qi');
    addLog(state, `📜 奇遇【${adv.title}】：${ch.res}`);
    if (!adv.isMilestone) addJournal(`📜 ${adv.title} → ${ch.res}`, state);
    saveToSlot(AUTO_SLOT, '奇遇自動存檔');
    notify();
    return { ok: true, msg: ch.res };
  }

  function buyMarketItem(itemId) {
    const ext = window.DOUPO_EXT_DATA;
    if (!ext) return { ok: false, msg: '坊市資料尚未載入。' };
    const item = ext.MARKET_ITEMS.find(x => x.id === itemId);
    if (!item) return { ok: false, msg: '坊市無此商品。' };
    if (state.realm < item.minRealm) {
      return { ok: false, msg: `境界不足！需達【${window.DOUPO_LORE.REALMS[item.minRealm].name}】解鎖購買。` };
    }
    const boughtCount = (state.market.bought && state.market.bought[itemId]) || 0;
    if (boughtCount >= item.limit) {
      return { ok: false, msg: `【${item.name}】本輪已售罄（限購 ${item.limit} 次），請等待刷新！` };
    }
    if (state.gold < item.price) {
      return { ok: false, msg: `金幣不足！需要 ${item.price.toLocaleString()} 金幣。` };
    }

    state.gold -= item.price;
    state.market.bought[itemId] = boughtCount + 1;
    bumpDailyTask('d_market', 1);

    let msg = '';
    if (item.bagType === 'pill') {
      state.pills[item.pillId] = (state.pills[item.pillId] || 0) + 1;
      msg = `💊 已購入【${item.name} ×1】並收入納戒（丹藥庫存）！`;
    } else if (item.bagType === 'buff') {
      if (item.fx.cultPerm) state.marketCultPerm = Number(((state.marketCultPerm || 0) + item.fx.cultPerm).toFixed(3));
      if (item.fx.powerPerm) state.marketPowerPerm = (state.marketPowerPerm || 0) + item.fx.powerPerm;
      if (item.fx.fenjueUp) state.fenjueLvl += item.fx.fenjueUp;
      msg = `📘 研習【${item.name}】成功！永久屬性立即生效！`;
      addJournal(`📘 於功法閣購入【${item.name}】，戰力與修煉速率永久提升！`, state);
    } else if (item.bagType === 'res') {
      applyEffects(state, item.fx);
      msg = `📦 已購入【${item.name}】，資源立即入庫！`;
    } else if (item.bagType === 'bag') {
      state.bag[item.itemId] = (state.bag[item.itemId] || 0) + 1;
      msg = `🔥 已收入納戒：【${item.name} ×1】（目前持有 ${state.bag[item.itemId]} 枚）！`;
    } else if (item.bagType === 'cauldron') {
      if (!state.cauldrons.includes(item.cauldronId)) state.cauldrons.push(item.cauldronId);
      state.equippedCauldron = item.cauldronId;
      msg = `🏺 購得天鼎榜名鼎【${item.name}】並已自動裝備，煉丹成功率 +${item.bonus}%！`;
      addJournal(`🏺 購入並裝備名鼎【${item.name}】！`, state);
    }

    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('coin');
    addLog(state, `🏪 坊市購買：${msg}`);
    saveToSlot(AUTO_SLOT, '坊市購物自動存檔');
    notify();
    return { ok: true, msg };
  }

  function refreshMarketManual() {
    const cost = 250;
    if (state.gold < cost) return { ok: false, msg: `手動刷新坊市需要 ${cost} 金幣！` };
    state.gold -= cost;
    state.market.bought = {};
    state.market.nextRefreshAt = Date.now() + 600000;
    state.market.manualRefreshes = (state.market.manualRefreshes || 0) + 1;
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('coin');
    addLog(state, `🏪 消耗 ${cost} 金幣手動刷新坊市，全部限購商品已重新補貨！`);
    notify();
    return { ok: true, msg: '🔄 坊市貨架已刷新，所有限購次數重置！' };
  }

  function synthesizeFlameShard() {
    const cnt = (state.bag && state.bag.flame_shard) || 0;
    if (cnt < 2) return { ok: false, msg: `異火碎片不足（目前 ${cnt}/2 枚）。` };
    state.bag.flame_shard -= 2;
    state.flameMaps += 1;
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('flame_event');
    const msg = '🔥 納戒融合成功！2 枚異火碎片合成【上古異火殘圖 ×1】！';
    addLog(state, msg);
    addJournal(msg, state);
    notify();
    return { ok: true, msg };
  }

  function equipCauldron(cauldronId) {
    if (!state.cauldrons.includes(cauldronId)) return { ok: false, msg: '納戒中尚無此藥鼎。' };
    state.equippedCauldron = cauldronId;
    notify();
    return { ok: true, msg: `🏺 已裝備【${cauldronId === 'wanshou' ? '萬獸鼎' : '黑魔鼎'}】！` };
  }

  function giftNpc(npcId, giftType) {
    const ext = window.DOUPO_EXT_DATA;
    const npc = ext && ext.NPC_PROFILES.find(n => n.id === npcId);
    if (!npc) return { ok: false, msg: '無此角色。' };

    let addAff = 0;
    let giftName = '';
    if (giftType === 'herb') {
      if (state.herbs < 3) return { ok: false, msg: '納戒靈藥不足 3 株！' };
      state.herbs -= 3; addAff = 8; giftName = '百年靈藥 ×3';
    } else if (giftType === 'core') {
      if (state.cores < 1) return { ok: false, msg: '納戒魔核不足 1 枚！' };
      state.cores -= 1; addAff = 12; giftName = '高階魔核 ×1';
    } else if (giftType === 'pill') {
      const pid = (state.pills.juqisan > 0) ? 'juqisan' : (state.pills.zhujiling > 0 ? 'zhujiling' : null);
      if (!pid) return { ok: false, msg: '納戒中沒有多餘的【築基靈液】或【聚氣散】可贈送！' };
      state.pills[pid]--; addAff = 16; giftName = pid === 'juqisan' ? '聚氣散 ×1' : '築基靈液 ×1';
    } else {
      return { ok: false, msg: '無效禮物。' };
    }

    const oldVal = npcId === 'yaolao' ? state.yaolao : (state.companions[npcId] || 0);
    const oldTier = ext.getAffinityTier(oldVal).tier;
    const newVal = Math.min(100, oldVal + addAff);
    if (npcId === 'yaolao') state.yaolao = newVal;
    else state.companions[npcId] = newVal;

    const newTierObj = ext.getAffinityTier(newVal);
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('coin');
    if (window.DOUPO_VOICE) window.DOUPO_VOICE.speakClip(`${npcId}_gift`);
    let msg = `🎁 贈予【${npc.name}】${giftName}，好感度 +${addAff}（目前 ${newVal} · ${newTierObj.label}）！`;
    if (newTierObj.tier > oldTier) {
      msg += ` ✨ 解鎖【${newTierObj.label}】專屬劇情台詞！`;
      addJournal(`💖 與【${npc.name}】情誼進階至「${newTierObj.label}」！`, state);
    }
    addLog(state, msg);
    notify();
    return { ok: true, msg };
  }

  function claimNpcDaily(npcId) {
    const ext = window.DOUPO_EXT_DATA;
    const npc = ext && ext.NPC_PROFILES.find(n => n.id === npcId);
    if (!npc) return { ok: false, msg: '無此角色。' };
    if ((state.npcDailyClaimed[npcId] || 0) >= state.day) {
      return { ok: false, msg: `第 ${state.day} 日已領取過【${npc.name}】的福利，請等待明日！` };
    }
    state.npcDailyClaimed[npcId] = state.day;
    const val = npcId === 'yaolao' ? state.yaolao : (state.companions[npcId] || 0);
    const tier = ext.getAffinityTier(val).tier;
    let msg = '';

    if (npcId === 'yaolao') {
      state.yaolaoBoostUntil = Date.now() + 60000;
      const soulGain = 15 + tier * 15;
      state.soul += soulGain;
      msg = `👴 藥老戒指傳音指點：獲得「60 秒修煉速度 ×2」與靈魂力 +${soulGain}！`;
    } else if (npcId === 'xuner') {
      const g = 1200 + tier * 800;
      state.gold += g; state.herbs += 8 + tier * 4; state.xianyu += 40 + tier * 20;
      msg = `💚 蕭薰兒私贈古族資源：金幣 +${g}、靈藥 +${8 + tier * 4}、仙玉 +${40 + tier * 20}！`;
    } else if (npcId === 'medusa') {
      const c = 4 + tier * 2;
      state.cores += c; state.flameSync = Math.min(100, state.flameSync + 6 + tier * 3);
      msg = `🐍 美杜莎女王賜福：高階魔核 +${c}、異火融合度 +${6 + tier * 3}%！`;
    } else if (npcId === 'yixian') {
      state.herbs += 14 + tier * 6;
      state.mindDemon = 0;
      msg = `💜 小醫仙清心調息：靈藥 +${14 + tier * 6}，心魔值已徹底清空！`;
    } else if (npcId === 'yunyun') {
      const g = 900 + tier * 500;
      const so = 35 + tier * 15;
      state.gold += g; state.soul += so; state.mindDemon = Math.max(0, state.mindDemon - 15);
      msg = `🌪️ 雲韻青風劍意護體：金幣 +${g}、靈魂力 +${so}、心魔 -15！`;
    }

    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('flame_event');
    if (window.DOUPO_VOICE) window.DOUPO_VOICE.speakClip(`${npcId}_daily`);
    addLog(state, msg);
    addJournal(msg, state);
    notify();
    return { ok: true, msg };
  }

  function triggerEnergyTideNow() {
    state.energyTide.active = true;
    state.energyTide.name = state.energyTide.name === '天焚煉氣塔爆發' ? '天地能量潮汐' : '天焚煉氣塔爆發';
    state.energyTide.endsAt = Date.now() + 45000;
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('flame_event');
    pushSystemChat(state, `【天地異象】${state.energyTide.name}爆發！45 秒內修煉速度 ×1.5 倍！`);
    addJournal(`🌊 感應【${state.energyTide.name}】，修煉速率暴漲 ×1.5！`, state);
    notify();
    return { ok: true, msg: `🌊 【${state.energyTide.name}】已降臨，修煉速度 ×1.5 倍！` };
  }

  // ==========================================================
  // 6-Slot Save System (1 Auto + 5 Manual + Export/Import JSON)
  // ==========================================================
  function getSlotKey(slotId) { return SAVE_PREFIX + slotId; }

  function buildSlotMeta(s, note) {
    const r = window.DOUPO_LORE.REALMS[s.realm];
    return {
      playerName: s.playerName,
      realmText: `${r.name} ${s.star}星`,
      power: calcPower(s),
      day: s.day,
      flames: s.flames.length,
      chapter: Math.min(7, s.chapterIdx + 1),
      note: note || '',
      savedAt: new Date().toLocaleString('zh-TW', { hour12: false })
    };
  }

  function saveToSlot(slotId, note = '') {
    if (!state) return { ok: false, msg: '無遊戲資料可存檔' };
    try {
      state.updatedAt = Date.now();
      const payload = {
        meta: buildSlotMeta(state, note),
        data: state
      };
      localStorage.setItem(getSlotKey(slotId), JSON.stringify(payload));
      return { ok: true, msg: `已儲存至【${slotId === AUTO_SLOT ? '自動存檔槽' : '存檔槽 ' + slotId.replace('slot', '')}】！` };
    } catch (e) {
      return { ok: false, msg: `存檔失敗：${e.message}` };
    }
  }

  // ==========================================================
  // 離線閉關收益 / 七日簽到 / 每日懸賞 / 天焚煉氣塔 / 鬥帝成就
  // ==========================================================
  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function ensureDailyReset(s = state) {
    if (!s) return;
    const today = getTodayKey();
    if (!s.daily || s.daily.date !== today) {
      s.daily = { date: today, progress: {}, claimed: {}, chestsClaimed: [] };
    }
    if (!s.signin) s.signin = { day: 0, lastDate: '' };
    if (!s.tower) s.tower = { bestFloor: 0, sweepDate: '' };
    if (!Array.isArray(s.achievementsClaimed)) s.achievementsClaimed = [];
  }

  function bumpDailyTask(taskId, amount = 1) {
    if (!state) return;
    ensureDailyReset(state);
    state.daily.progress[taskId] = (state.daily.progress[taskId] || 0) + amount;
  }

  function getDailyActivityPts(s = state) {
    ensureDailyReset(s);
    const R = window.DOUPO_RETENTION;
    if (!R) return 0;
    return R.DAILY_TASKS.reduce((sum, t) => sum + (s.daily.claimed[t.id] ? t.act : 0), 0);
  }

  function canClaimSignin(s = state) {
    ensureDailyReset(s);
    return s.signin.lastDate !== getTodayKey();
  }

  function claimSignin() {
    ensureDailyReset(state);
    const today = getTodayKey();
    if (state.signin.lastDate === today) return { ok: false, msg: '今日已完成飛升簽到，明日再來吧！' };
    const nextDay = (state.signin.day % 7) + 1;
    const reward = window.DOUPO_RETENTION.SIGNIN_REWARDS.find(x => x.day === nextDay);
    if (!reward) return { ok: false, msg: '簽到獎勵讀取異常。' };
    state.signin.day = nextDay;
    state.signin.lastDate = today;
    applyEffects(state, reward.fx);
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('coin');
    const msg = `📅 七日簽到第 ${nextDay} 日【${reward.title}】：${reward.desc}`;
    addLog(state, msg);
    saveToSlot(AUTO_SLOT, '簽到存檔');
    notify();
    return { ok: true, msg };
  }

  function claimDailyTask(taskId) {
    ensureDailyReset(state);
    const task = window.DOUPO_RETENTION.DAILY_TASKS.find(x => x.id === taskId);
    if (!task) return { ok: false, msg: '找不到此懸賞任務。' };
    if (state.daily.claimed[taskId]) return { ok: false, msg: '此懸賞獎勵已領取。' };
    const cur = state.daily.progress[taskId] || 0;
    if (cur < task.target) return { ok: false, msg: `進度未滿（${cur}/${task.target}），${task.hint}` };
    state.daily.claimed[taskId] = true;
    applyEffects(state, task.reward);
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('coin');
    const msg = `🎯 完成每日懸賞【${task.title}】，活躍度 +${task.act}！`;
    addLog(state, msg);
    saveToSlot(AUTO_SLOT, '懸賞存檔');
    notify();
    return { ok: true, msg };
  }

  function claimDailyChest(pts) {
    ensureDailyReset(state);
    const chest = window.DOUPO_RETENTION.DAILY_CHESTS.find(x => x.pts === pts);
    if (!chest) return { ok: false, msg: '找不到此寶箱。' };
    if (state.daily.chestsClaimed.includes(pts)) return { ok: false, msg: '此活躍寶箱已領取。' };
    const curPts = getDailyActivityPts(state);
    if (curPts < pts) return { ok: false, msg: `活躍度不足（${curPts}/${pts}）。` };
    state.daily.chestsClaimed.push(pts);
    applyEffects(state, chest.fx);
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('gacha_di');
    const msg = `🎁 開啟【${chest.label}】寶箱：${chest.desc}！`;
    addLog(state, msg);
    saveToSlot(AUTO_SLOT, '寶箱存檔');
    notify();
    return { ok: true, msg };
  }

  function claimAchievement(achId) {
    ensureDailyReset(state);
    const ach = window.DOUPO_RETENTION.ACHIEVEMENTS.find(x => x.id === achId);
    if (!ach) return { ok: false, msg: '找不到此成就。' };
    if (state.achievementsClaimed.includes(achId)) return { ok: false, msg: '此成就已領獎。' };
    if (!ach.check(state)) return { ok: false, msg: `尚未達成：${ach.desc}` };
    state.achievementsClaimed.push(achId);
    applyEffects(state, ach.fx);
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('gacha_tian');
    const msg = `🏆 達成道果成就【${ach.title}】，獎勵已收入納戒！`;
    addLog(state, msg);
    addJournal(msg, state);
    saveToSlot(AUTO_SLOT, '成就存檔');
    notify();
    return { ok: true, msg };
  }

  function recordTowerWin(floor) {
    ensureDailyReset(state);
    const spec = window.DOUPO_RETENTION.getTowerFloorSpec(floor);
    const isFirst = floor > (state.tower.bestFloor || 0);
    if (isFirst) state.tower.bestFloor = floor;
    const mult = isFirst ? 1.0 : 0.4;
    const goldGain = Math.round(spec.rewardGold * mult);
    const xyGain = Math.round(spec.rewardXianyu * mult);
    state.gold += goldGain;
    state.xianyu += xyGain;
    if (isFirst) {
      state.cores += spec.rewardCores;
      if (spec.rewardShards > 0) {
        if (!state.bag) state.bag = { flame_shard: 0 };
        state.bag.flame_shard = (state.bag.flame_shard || 0) + spec.rewardShards;
      }
    }
    bumpDailyTask('d_battle', 1);
    const msg = isFirst
      ? `🗼 首通天焚煉氣塔第 ${floor} 層！仙玉 +${xyGain}・金幣 +${goldGain.toLocaleString()}・魔核 +${spec.rewardCores}${spec.rewardShards ? `・異火碎片 +${spec.rewardShards}` : ''}`
      : `🗼 再度擊破第 ${floor} 層，獲得歷練獎：仙玉 +${xyGain}・金幣 +${goldGain.toLocaleString()}`;
    addLog(state, msg);
    saveToSlot(AUTO_SLOT, '煉氣塔存檔');
    notify();
    return { ok: true, isFirst, msg };
  }

  function sweepTower() {
    ensureDailyReset(state);
    const today = getTodayKey();
    const best = state.tower.bestFloor || 0;
    if (best < 1) return { ok: false, msg: '需至少首通第 1 層後才可開啟一鍵掃蕩！' };
    if (state.tower.sweepDate === today) return { ok: false, msg: '今日已掃蕩過天焚煉氣塔，明日再來吧！' };
    state.tower.sweepDate = today;
    const goldGain = best * 380 + 300;
    const xyGain = best * 12 + 30;
    const shardGain = Math.max(1, Math.floor(best / 3));
    state.gold += goldGain;
    state.xianyu += xyGain;
    if (!state.bag) state.bag = { flame_shard: 0 };
    state.bag.flame_shard = (state.bag.flame_shard || 0) + shardGain;
    bumpDailyTask('d_battle', 1);
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('coin');
    const msg = `⚡ 一鍵掃蕩【第 1～${best} 層】：金幣 +${goldGain.toLocaleString()}・仙玉 +${xyGain}・異火碎片 +${shardGain}！`;
    addLog(state, msg);
    saveToSlot(AUTO_SLOT, '掃蕩存檔');
    notify();
    return { ok: true, msg };
  }

  function computeOfflineReward(s) {
    if (!s || !s.autoCultivate || s.activeEnding) return null;
    const now = Date.now();
    const last = s.lastOnlineAt || now;
    const elapsedSec = Math.floor((now - last) / 1000);
    if (elapsedSec < 60) return null;
    const cappedSec = Math.min(43200, elapsedSec);
    const effTicks = Math.floor(cappedSec / 2.2) * 0.55;
    const qiGain = Math.max(30, Math.round(getCultivateRate(s) * 0.45 * effTicks * 0.16));
    const goldGain = Math.max(60, Math.round((cappedSec / 60) * (18 + s.realm * 14)));
    const herbsGain = Math.max(1, Math.min(60, Math.floor(cappedSec / 240)));
    const xianyuGain = Math.max(5, Math.min(180, Math.floor(cappedSec / 180) * 3));
    return { elapsedSec: cappedSec, qi: qiGain, gold: goldGain, herbs: herbsGain, xianyu: xianyuGain };
  }

  function claimOfflineReward() {
    if (!state || !state.pendingOfflineReward) return { ok: false, msg: '目前沒有待領取的離線收益。' };
    const rw = state.pendingOfflineReward;
    state.qi += rw.qi;
    state.gold += rw.gold;
    state.herbs += rw.herbs;
    state.xianyu += rw.xianyu;
    state.pendingOfflineReward = null;
    state.lastOnlineAt = Date.now();
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('gacha_xuan');
    const mins = Math.max(1, Math.floor(rw.elapsedSec / 60));
    const msg = `🧘 閉關 ${mins} 分鐘歸來：鬥氣 +${rw.qi.toLocaleString()}・金幣 +${rw.gold.toLocaleString()}・靈藥 +${rw.herbs}・仙玉 +${rw.xianyu}！`;
    addLog(state, msg);
    saveToSlot(AUTO_SLOT, '離線收益存檔');
    notify();
    return { ok: true, msg };
  }

  function getRetentionBadges(s = state) {
    ensureDailyReset(s);
    const R = window.DOUPO_RETENTION;
    if (!R) return { signin: false, daily: 0, tower: false, ach: 0 };
    const signin = canClaimSignin(s);
    const taskReady = R.DAILY_TASKS.filter(t => !s.daily.claimed[t.id] && (s.daily.progress[t.id] || 0) >= t.target).length;
    const pts = getDailyActivityPts(s);
    const chestReady = R.DAILY_CHESTS.filter(c => !s.daily.chestsClaimed.includes(c.pts) && pts >= c.pts).length;
    const tower = (s.tower.bestFloor || 0) >= 1 && s.tower.sweepDate !== getTodayKey();
    const ach = R.ACHIEVEMENTS.filter(a => !s.achievementsClaimed.includes(a.id) && a.check(s)).length;
    return { signin, daily: taskReady + chestReady, tower, ach };
  }

  function completeArcAct(arcId, actId) {
    if (!window.DOUPO_ARCS) return { ok: false, msg: '爽文劇情模組未載入。' };
    const arc = window.DOUPO_ARCS.ARCS.find(a => a.id === arcId);
    if (!arc) return { ok: false, msg: '找不到此卷爽文劇情。' };
    const act = arc.acts.find(x => x.id === actId);
    if (!act) return { ok: false, msg: '找不到此幕劇情。' };
    if (!Array.isArray(state.completedArcActs)) state.completedArcActs = [];
    if (!Array.isArray(state.claimedArcTitles)) state.claimedArcTitles = [];

    const firstClear = !state.completedArcActs.includes(actId);
    if (firstClear) {
      state.completedArcActs.push(actId);
      applyEffects(state, act.reward);
    }

    // Push live shocking barrage lines from the 120-bot crowd into World Chat & Ticker!
    const barrage = act.barrage || [];
    barrage.slice().reverse().forEach((line, i) => {
      state.worldChat.unshift({
        id: `arcb_${Date.now()}_${i}`,
        type: 'system',
        name: '圍觀彈幕',
        text: line,
        time: `第${state.day}日 ${SHICHEN[state.shichenIdx]}`
      });
    });
    if (barrage.length) state.ticker = barrage[0];
    if (state.worldChat.length > 50) state.worldChat.length = 50;

    let msg = firstClear
      ? `🔥 通關【${act.ep}・${act.title}】！爽度爆表，獎勵已入納戒！`
      : `🎬 已重溫【${act.ep}・${act.title}】高燃名場面！`;

    // Check full arc clear bonus
    const allCleared = arc.acts.every(x => state.completedArcActs.includes(x.id));
    if (allCleared && !state.claimedArcTitles.includes(arc.id)) {
      state.claimedArcTitles.push(arc.id);
      applyEffects(state, arc.finishReward);
      msg = `👑【全幕封神】通關《${arc.title}》！獲稱號「${arc.rewardTitle}」＋ 終極大禮包！`;
      addJournal(`👑 ${msg}`, state);
    }

    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX(allCleared ? 'gacha_tian' : 'gacha_di');
    addLog(state, msg);
    saveToSlot(AUTO_SLOT, '爽文劇場存檔');
    notify();
    return { ok: true, firstClear, allCleared, msg };
  }

  function getCurrentNemesis(s = state) {
    if (!s || !Array.isArray(s.bots) || !s.bots.length) return null;
    const myPwr = calcPower(s);
    const defeated = new Set(s.defeatedNemesisIds || []);
    const candidates = s.bots
      .filter(b => !defeated.has(b.id))
      .sort((a, b) => a.power - b.power);
    if (!candidates.length) return null;
    // Prefer a rival slightly above player's power (+5% ~ +45%) for exciting underdog kills!
    const targetMin = myPwr * 1.05;
    let pick = candidates.find(b => b.power >= targetMin);
    if (!pick) pick = candidates[candidates.length - 1];
    const diffPct = Math.round(((pick.power - myPwr) / Math.max(1, myPwr)) * 100);
    return {
      bot: pick,
      myPwr,
      diffPct,
      rewardXianyu: 80 + (s.nemesisKills || 0) * 15,
      rewardGold: 1200 + s.realm * 650 + (s.nemesisKills || 0) * 350
    };
  }

  function resolveNemesisWin(botId) {
    const nem = getCurrentNemesis(state);
    const bot = (state.bots || []).find(b => b.id === botId) || (nem && nem.bot);
    if (!bot) return { ok: false, msg: '找不到該宿敵。' };
    if (!Array.isArray(state.defeatedNemesisIds)) state.defeatedNemesisIds = [];
    if (!state.defeatedNemesisIds.includes(bot.id)) state.defeatedNemesisIds.push(bot.id);
    const xy = 80 + (state.nemesisKills || 0) * 15;
    const gd = 1200 + state.realm * 650 + (state.nemesisKills || 0) * 350;
    state.nemesisKills = (state.nemesisKills || 0) + 1;
    state.xianyu += xy;
    state.gold += gd;
    state.fame += 30;
    bumpDailyTask('d_battle', 1);
    const msg = `⚔️ 越級斬殺宿敵【${bot.name}】（第 ${state.nemesisKills} 斬）！奪得 💎仙玉 +${xy}・💰金幣 +${gd.toLocaleString()}・名望 +30！`;
    pushSystemChat(state, `【宿敵易主】「${state.playerName}」當眾斬殺宿敵【${bot.name}】，威震全服！`);
    addLog(state, msg);
    addJournal(msg, state);
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('gacha_tian');
    saveToSlot(AUTO_SLOT, '斬殺宿敵存檔');
    notify();
    return { ok: true, msg };
  }

  function getYaoLaoClaimableCount(s = state) {
    if (!s) return 0;
    const b = getRetentionBadges(s);
    const rp = (s.worldChat || []).filter(m => m.type === 'redpacket' && !m.claimed).length;
    const vipReady = (s.lastDailyVipDay || 0) < s.day ? 1 : 0;
    return (b.signin ? 1 : 0) + b.daily + (b.tower ? 1 : 0) + b.ach + rp + vipReady;
  }

  function claimAllByYaoLao() {
    ensureDailyReset(state);
    const R = window.DOUPO_RETENTION;
    const done = [];
    if (canClaimSignin(state)) {
      const r = claimSignin();
      if (r.ok) done.push('七日簽到');
    }
    if ((state.lastDailyVipDay || 0) < state.day) {
      const r = claimDailyVip();
      if (r.ok) done.push('VIP每日俸祿');
    }
    if (R) {
      let tCnt = 0;
      R.DAILY_TASKS.forEach(t => {
        if (!state.daily.claimed[t.id] && (state.daily.progress[t.id] || 0) >= t.target) {
          if (claimDailyTask(t.id).ok) tCnt++;
        }
      });
      if (tCnt) done.push(`${tCnt}項懸賞`);

      const pts = getDailyActivityPts(state);
      let cCnt = 0;
      R.DAILY_CHESTS.forEach(c => {
        if (!state.daily.chestsClaimed.includes(c.pts) && pts >= c.pts) {
          if (claimDailyChest(c.pts).ok) cCnt++;
        }
      });
      if (cCnt) done.push(`${cCnt}個活躍寶箱`);

      let aCnt = 0;
      R.ACHIEVEMENTS.forEach(a => {
        if (!state.achievementsClaimed.includes(a.id) && a.check(state)) {
          if (claimAchievement(a.id).ok) aCnt++;
        }
      });
      if (aCnt) done.push(`${aCnt}項成就`);
    }
    if ((state.tower.bestFloor || 0) >= 1 && state.tower.sweepDate !== getTodayKey()) {
      if (sweepTower().ok) done.push('煉氣塔掃蕩');
    }
    let rpCnt = 0;
    (state.worldChat || []).forEach(m => {
      if (m.type === 'redpacket' && !m.claimed) {
        if (claimWorldRedPacket(m.id).ok) rpCnt++;
      }
    });
    if (rpCnt) done.push(`${rpCnt}個全服紅包`);

    if (!done.length) {
      return { ok: false, msg: '👴 藥老：目前沒有待領取的雜項獎勵，專心修煉或斬殺宿敵吧！' };
    }
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('gacha_tian');
    const msg = `👴 藥老一鍵代管完成！已自動領取：${done.join('、')}！`;
    addLog(state, msg);
    saveToSlot(AUTO_SLOT, '藥老託管存檔');
    notify();
    return { ok: true, count: done.length, msg };
  }

  function loadFromSlot(slotId) {
    try {
      const raw = localStorage.getItem(getSlotKey(slotId));
      if (!raw) return { ok: false, msg: '此存檔槽為空。' };
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.data || !parsed.data.bots) return { ok: false, msg: '存檔格式損毀。' };
      state = migrateState(parsed.data);
      if (slotId === AUTO_SLOT && !state.pendingOfflineReward) {
        const off = computeOfflineReward(state);
        if (off) state.pendingOfflineReward = off;
      }
      state.lastOnlineAt = Date.now();
      notify();
      return { ok: true, msg: `已讀取【${parsed.meta.playerName}｜${parsed.meta.realmText}】！` };
    } catch (e) {
      return { ok: false, msg: `讀檔失敗：${e.message}` };
    }
  }

  function deleteSlot(slotId) {
    localStorage.removeItem(getSlotKey(slotId));
    return { ok: true, msg: '已清除該存檔槽。' };
  }

  function listSaveSlots() {
    const allIds = [AUTO_SLOT, ...MANUAL_SLOTS];
    return allIds.map((id, idx) => {
      const raw = localStorage.getItem(getSlotKey(id));
      let meta = null;
      if (raw) {
        try { meta = JSON.parse(raw).meta; } catch (e) { meta = null; }
      }
      return {
        id,
        label: id === AUTO_SLOT ? '自動存檔槽 (Auto)' : `手動存檔槽 ${idx}`,
        isAuto: id === AUTO_SLOT,
        meta
      };
    });
  }

  function exportSaveCode() {
    if (!state) return '';
    return JSON.stringify({ meta: buildSlotMeta(state, '匯出存檔'), data: state });
  }

  function importSaveCode(jsonText) {
    try {
      const parsed = JSON.parse(jsonText);
      const data = parsed.data || parsed;
      if (!data || typeof data.realm !== 'number' || !Array.isArray(data.bots)) {
        return { ok: false, msg: '匯入失敗：存檔碼格式不正確。' };
      }
      state = migrateState(data);
      saveToSlot(AUTO_SLOT, '匯入還原存檔');
      notify();
      return { ok: true, msg: `匯入成功！歡迎回來，${state.playerName}！` };
    } catch (e) {
      return { ok: false, msg: '匯入失敗：無法解析 JSON 存檔碼。' };
    }
  }

  function boot() {
    const loaded = loadFromSlot(AUTO_SLOT);
    if (!loaded.ok) {
      createNewGame('蕭炎（天命）');
    }
    setInterval(gameTick, 2200);
  }

  return {
    SHICHEN,
    TIDES,
    AUTO_SLOT,
    MANUAL_SLOTS,
    getState: () => state,
    subscribe,
    boot,
    createNewGame,
    calcPower,
    getVipInfo,
    getCultivateRate,
    getBreakthroughChance,
    cultivateManual,
    calmMind,
    restRestore,
    attemptBreakthrough,
    chooseMainOption,
    completeVariableQuest,
    runSideQuest,
    triggerExploreSudden,
    resolveSuddenChoice,
    devourFlame,
    nurtureFlame,
    fuseCustomLotus,
    buyOutfit,
    equipOutfit,
    adoptPet,
    setActivePet,
    feedPet,
    evolvePet,
    learnSkill,
    craftPill,
    usePill,
    sellPill,
    bidAuction,
    skipAuctionLot,
    simulateTopUp,
    claimFirstCharge,
    buyMonthCard,
    claimDailyVip,
    buyGrowthFund,
    claimGrowthFund,
    rollGacha,
    setGachaSkipAnim,
    getGachaTierMeta,
    sendPlayerChat,
    duelBot,
    interactForumPost,
    replyDM,
    toggleBotRelation,
    saveToSlot,
    loadFromSlot,
    deleteSlot,
    listSaveSlots,
    exportSaveCode,
    importSaveCode,
    addJournal,
    triggerRandomAdventureNow,
    resolveAdventureChoice,
    buyMarketItem,
    refreshMarketManual,
    synthesizeFlameShard,
    equipCauldron,
    giftNpc,
    claimNpcDaily,
    triggerEnergyTideNow,
    setPlayerAvatar,
    setPlayerName,
    claimWorldRedPacket,
    triggerWorldNpcNewsNow,
    visitWorldNpc,
    giftWorldNpc,
    resolveWorldNpcSpar,
    autoBreakMinorStars,
    bumpDailyTask,
    getDailyActivityPts,
    canClaimSignin,
    claimSignin,
    claimDailyTask,
    claimDailyChest,
    claimAchievement,
    recordTowerWin,
    sweepTower,
    claimOfflineReward,
    getRetentionBadges,
    getTodayKey,
    completeArcAct,
    getCurrentNemesis,
    resolveNemesisWin,
    getYaoLaoClaimableCount,
    claimAllByYaoLao
  };
})();
