/* =====================================================================
   動態世界人物系統（World NPC Variables — 模組化擴充架構）
   - 6 位代表人物：藥老、蕭薰兒、納蘭嫣然、雲韻、美杜莎女王、海波東
   - 每位 NPC 獨立演進：境界/鬥氣進度、所在地域、即時狀態、好感、動態敬畏度、命運標籤
   - 每 90 秒背景演算大陸快報、每 3~5 分鐘跨地域移動、同地域偶遇解鎖專屬互動
   ===================================================================== */
window.DOUPO_WORLD_NPCS = (() => {
  const STATUS_LIST = ['閒逛', '閉關修煉', '重傷休養', '尋寶中', '靈魂虛弱'];

  const REGION_META = {
    wutan:     '烏坦城・蕭家',
    beast:     '魔獸山脈',
    desert:    '塔戈爾大沙漠',
    yunlan:    '雲嵐宗山巔',
    jianan:    '迦南學院內院',
    zhongzhou: '中州丹塔／古界'
  };

  // ★ 模組化 NPC 範本陣列（日後可直接在此新增小醫仙、魂天帝、古元等任意角色）
  const INITIAL_NPCS = [
    {
      id: 'yaolao',
      name: '藥老（藥塵）',
      title: '九品煉藥大宗師・星隕閣主',
      img: 'assets/char_yaolao.jpg',
      color: '#38bdf8',
      voiceRole: 'yaolao',
      realm: 7,        // 鬥宗殘魂起步，隨靈魂恢復逐步攀升
      star: 5,
      qi: 42,
      growthRate: 1.4,
      location: 'wutan',
      homeRegions: ['wutan', 'beast', 'jianan', 'zhongzhou'],
      status: '靈魂虛弱',
      affinity: 30,    // -100..100
      respectBonus: 0,
      fateFlag: {
        bodyRestored: false,
        savedFromHun: false,
        label: '古戒殘魂甦醒・待重塑肉身'
      },
      visitLines: [
        '「桀桀，小傢伙，能在這兒碰上也算有緣！過來讓為師瞧瞧你的靈魂力量長進了沒！」',
        '「修煉不可閉門造車，多去大陸各處走動，說不定能撞見異火與古丹方！」'
      ]
    },
    {
      id: 'xuner',
      name: '蕭薰兒（古薰兒）',
      title: '古族神女・金帝焚天炎傳人',
      img: 'assets/xuner_cg.jpg',
      color: '#34d399',
      voiceRole: 'xuner',
      realm: 1,        // 鬥者起步，隨時間飛速成長
      star: 6,
      qi: 55,
      growthRate: 2.1,
      location: 'wutan',
      homeRegions: ['wutan', 'jianan', 'zhongzhou'],
      status: '閒逛',
      affinity: 45,
      respectBonus: 0,
      fateFlag: {
        ancientOath: true,
        guClanApproved: false,
        label: '烏坦城暗中護道・情定少年'
      },
      visitLines: [
        '「蕭炎哥哥，真巧呀！薰兒正想找你切磋幾招順便分享修煉心得呢。」',
        '「無論未來踏入迦南學院還是中州古界，薰兒都會一直陪在哥哥身邊。」'
      ]
    },
    {
      id: 'nalan',
      name: '納蘭嫣然',
      title: '雲嵐宗少宗主・風屬性天驕',
      img: 'assets/char_yunyun.jpg',
      color: '#fb7185',
      voiceRole: 'nalan',
      realm: 2,        // 鬥師起步
      star: 3,
      qi: 30,
      growthRate: 1.75,
      location: 'yunlan',
      homeRegions: ['yunlan', 'wutan', 'zhongzhou'],
      status: '閉關修煉',
      affinity: -25,
      respectBonus: 0,
      fateFlag: {
        oathStatus: 'pending', // 'pending' | 'defeated' | 'reconciled'
        label: '三年之約未決・驕傲尚存'
      },
      visitLines: [
        '「哼，沒想到在這兒遇見你……別以為進步了一點就能在雲嵐之巔勝過我！」',
        '「我每日在生死門中苦修風屬性鬥技，絕不會輕易認輸！」'
      ]
    },
    {
      id: 'yunyun',
      name: '雲韻（雲芝）',
      title: '雲嵐宗宗主・三星鬥皇',
      img: 'assets/char_yunyun.jpg',
      color: '#60a5fa',
      voiceRole: 'yunyun',
      realm: 6,        // 鬥皇
      star: 3,
      qi: 24,
      growthRate: 1.15,
      location: 'beast',
      homeRegions: ['beast', 'yunlan', 'zhongzhou'],
      status: '重傷休養',
      affinity: 10,
      respectBonus: 0,
      fateFlag: {
        savedInBeastMtn: false,
        sectReformed: false,
        label: '魔獸山脈遇險・宗主重任在肩'
      },
      visitLines: [
        '「（輕撫衣袖）在塵世紛爭之外與你重逢，倒難得有片刻清靜。」',
        '「紫晶翼獅王留下的舊傷仍隱隱作痛……你外出歷練切記量力而行。」'
      ]
    },
    {
      id: 'medusa',
      name: '美杜莎女王（彩鱗）',
      title: '蛇人族女王・七彩吞天蟒',
      img: 'assets/char_medusa.jpg',
      color: '#f43f5e',
      voiceRole: 'medusa',
      realm: 6,        // 鬥皇巔峰
      star: 9,
      qi: 72,
      growthRate: 1.35,
      location: 'desert',
      homeRegions: ['desert', 'jianan', 'zhongzhou'],
      status: '尋寶中',
      affinity: -10,
      respectBonus: 0,
      fateFlag: {
        evolvedPython: false,
        bloodAlliance: false,
        label: '大漠守望青蓮・窺視鬥宗契機'
      },
      visitLines: [
        '「哼，人族小子竟敢主動湊到本王跟前？膽色倒還算過得去！」',
        '「塔戈爾沙漠地底的異火脈動愈發強烈，閒雜人等速速退散！」'
      ]
    },
    {
      id: 'haibodong',
      name: '冰皇・海波東',
      title: '昔日加瑪十大強者・米特爾太上長老',
      img: 'assets/char_yaolao.jpg',
      color: '#22d3ee',
      voiceRole: 'yaolao',
      realm: 4,        // 封印中：鬥靈二星，解封後直衝鬥皇！
      star: 2,
      qi: 48,
      growthRate: 1.3,
      location: 'wutan', // 初始巡查米特爾分部（烏坦城），方便玩家開局體驗同地域偶遇！
      homeRegions: ['desert', 'wutan', 'beast'],
      status: '尋寶中',
      affinity: 5,
      respectBonus: 0,
      fateFlag: {
        unsealed: false,
        label: '美杜莎封印未解（修為受限鬥靈）'
      },
      visitLines: [
        '「哈哈，小兄弟眼力不錯！老夫雖遭美杜莎封印修為大跌，但這加瑪帝國的門道還沒誰比我熟！」',
        '「若你能湊齊破厄丹藥助老夫解封，日後這冰皇的承諾絕不食言！」'
      ]
    }
  ];

  function createInitialNpcData() {
    const map = {};
    INITIAL_NPCS.forEach(n => {
      map[n.id] = JSON.parse(JSON.stringify(n));
    });
    return map;
  }

  // Ensure old saves or newly added template NPCs are cleanly merged
  function migrateNpcData(existing) {
    const fresh = createInitialNpcData();
    if (!existing || typeof existing !== 'object') return fresh;
    Object.keys(fresh).forEach(id => {
      if (existing[id] && typeof existing[id] === 'object') {
        fresh[id] = {
          ...fresh[id],
          ...existing[id],
          fateFlag: { ...fresh[id].fateFlag, ...(existing[id].fateFlag || {}) }
        };
      }
    });
    // Also preserve any custom user-added NPCs!
    Object.keys(existing).forEach(id => {
      if (!fresh[id]) fresh[id] = existing[id];
    });
    return fresh;
  }

  // Dynamic Respect (0..100) computed from Player vs NPC Realm/Star gap + Spar Victories!
  function calcRespect(playerState, npc) {
    const pScore = (playerState.realm || 0) * 10 + (playerState.star || 1);
    const nScore = (npc.realm || 0) * 10 + (npc.star || 1);
    const diff = pScore - nScore;
    let base = 28 + diff * 2.4 + (npc.respectBonus || 0);
    if ((playerState.fame || 0) >= 100) base += 8;
    if ((playerState.flames || []).length >= 2) base += 10;
    return Math.max(0, Math.min(100, Math.round(base)));
  }

  // Sync NPC fateFlags automatically with main-story butterfly flags!
  function syncFateFlags(playerState, npc) {
    const fl = playerState.flags || {};
    if (npc.id === 'nalan' && fl.yunlanRoute) {
      npc.fateFlag.oathStatus = fl.yunlanRoute === 'reform' ? 'reconciled' : 'defeated';
      npc.fateFlag.label = fl.yunlanRoute === 'reform' ? '三年之約化解・共守新雲嵐' : '雲嵐之巔落敗・遠赴中州歷練';
    }
    if (npc.id === 'yunyun' && fl.beastRoute === 'save_both') {
      npc.fateFlag.savedInBeastMtn = true;
      npc.fateFlag.label = fl.yunlanRoute === 'reform' ? '重掌革新雲嵐宗・心結已解' : '魔獸山脈結下救命恩情';
    }
    if (npc.id === 'medusa' && fl.desertRoute) {
      npc.fateFlag.evolvedPython = true;
      npc.fateFlag.bloodAlliance = fl.desertRoute === 'ally_medusa';
      npc.fateFlag.label = fl.desertRoute === 'ally_medusa' ? '蛇人血盟締結・並肩共闖大陸' : '七彩吞天蟒伴生・冷傲護道';
    }
    if (npc.id === 'yaolao' && fl.zhongzhouRoute === 'champion_rescue') {
      npc.fateFlag.savedFromHun = true;
      npc.fateFlag.bodyRestored = true;
      npc.fateFlag.label = '亡魂山脈獲救・重塑半聖肉身！';
    }
    // Sync affinity with existing companion/yaolao state so both screens stay 100% consistent
    if (npc.id === 'yaolao' && typeof playerState.yaolao === 'number') {
      npc.affinity = Math.max(-100, Math.min(100, playerState.yaolao));
    } else if (playerState.companions && typeof playerState.companions[npc.id] === 'number') {
      npc.affinity = Math.max(-100, Math.min(100, playerState.companions[npc.id]));
    }
  }

  // Background 90-second World Simulation Event (mutates real NPC variables & returns bulletin!)
  function simulateNpcEvent(playerState, npc) {
    const realms = window.DOUPO_LORE ? window.DOUPO_LORE.REALMS : [];
    const locName = REGION_META[npc.location] || '鬥氣大陸';
    const roll = Math.random();

    if (roll < 0.34) {
      // Breakthrough / Cultivation surge
      npc.qi += 45 + Math.floor(Math.random() * 45);
      let brokeMajor = false;
      if (npc.qi >= 100 && npc.realm < 10) {
        npc.qi -= 100;
        const maxS = realms[npc.realm] ? realms[npc.realm].maxStar : 9;
        if (npc.star >= maxS) {
          npc.realm++;
          npc.star = 1;
          brokeMajor = true;
        } else {
          npc.star++;
        }
      }
      const rName = realms[npc.realm] ? realms[npc.realm].name : '強者';
      npc.status = brokeMajor ? '閉關修煉' : '閒逛';
      return brokeMajor
        ? `⚡【大陸快報】${npc.name} 在「${locName}」引發天地異象，正式突破至【${rName}】！`
        : `✨【大陸快報】${npc.name} 於「${locName}」潛修有成，晉升【${rName} ${npc.star}星】！`;
    } else if (roll < 0.58) {
      // Treasure / Flame map / Secret ruin discovery
      npc.status = '尋寶中';
      npc.qi = Math.min(99, npc.qi + 18);
      const finds = ['上古異火殘圖線索', '五階魔獸精純魔核', '失傳地階鬥技殘卷', '百年冰靈焰草'];
      const found = finds[Math.floor(Math.random() * finds.length)];
      return `🔥【大陸快報】${npc.name} 於「${locName}」探秘古蹟，意外偶得【${found}】！`;
    } else if (roll < 0.78) {
      // Seclusion / Pushing realm bottleneck
      npc.status = '閉關修煉';
      const nextR = realms[Math.min(10, npc.realm + 1)]?.name || '鬥聖';
      return `🧘【大陸快報】${npc.name} 感應瓶頸鬆動，現正於「${locName}」閉關衝擊【${nextR}】！`;
    } else if (roll < 0.92) {
      // Battle injury / Soul exhaustion (unlocks 2x affinity when player gifts pills!)
      npc.status = npc.id === 'yaolao' ? '靈魂虛弱' : '重傷休養';
      return `🩸【大陸快報】${npc.name} 在「${locName}」遭遇強敵圍攻陷入【${npc.status}】，此時贈送丹藥好感加倍！`;
    } else {
      // Region travel
      const pool = npc.homeRegions && npc.homeRegions.length ? npc.homeRegions : Object.keys(REGION_META);
      const nextLoc = pool[Math.floor(Math.random() * pool.length)];
      npc.location = nextLoc;
      npc.status = '閒逛';
      return `🧭【大陸快報】有人目擊 ${npc.name} 破空而來，目前已現身於「${REGION_META[nextLoc] || nextLoc}」！`;
    }
  }

  return {
    STATUS_LIST,
    REGION_META,
    INITIAL_NPCS,
    createInitialNpcData,
    migrateNpcData,
    calcRespect,
    syncFateFlags,
    simulateNpcEvent
  };
})();
