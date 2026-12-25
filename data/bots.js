/* =====================================================================
   120 位「假扮真人」AI 假人玩家生態：人設、世界聊天、暗網論壇、私訊互動
   ===================================================================== */
window.DOUPO_BOTS = (() => {
  const PERSONAS = {
    whale:    { label: '課金大佬', color: '#f5c451', vipRange: [11, 15], growth: 1.45 },
    grinder:  { label: '零氪肝帝', color: '#38bdf8', vipRange: [0, 3],   growth: 1.25 },
    lucky:    { label: '歐皇曬卡', color: '#34d399', vipRange: [2, 8],   growth: 1.15 },
    merchant: { label: '拍賣黃牛', color: '#fbbf24', vipRange: [4, 10],  growth: 1.05 },
    pk:       { label: '紅名PK狂', color: '#f87171', vipRange: [3, 12],  growth: 1.22 },
    newbie:   { label: '萌新求帶', color: '#94a3b8', vipRange: [0, 1],   growth: 0.78 },
    schemer:  { label: '暗網釣魚', color: '#c084fc', vipRange: [2, 9],   growth: 1.12 },
    lore:     { label: '吃瓜原著黨',color: '#60a5fa', vipRange: [0, 6],   growth: 1.00 }
  };

  const GUILDS = [
    '炎盟總部', '雲嵐鐵衛', '黑角狂刀', '丹塔商會',
    '磐門兄弟會', '古族禁衛', '米特爾財團', '散修聯盟',
    '天府前哨', '魂殿在逃組', '無盡火域', '蛇人親衛隊'
  ];

  // 120 個完全不重複、極具中文修仙手遊「活人感」的假人網名
  const BOT_NAMES = [
    '帝炎蕭傲天', '三段鬥之氣求帶', '黑角域打工仔', '十連雙異火歐皇', '納蘭嫣然我老婆',
    '丹塔老黃牛', '不氪金只爆肝', '美杜莎女王踩我', '烏坦城炒藥王', '雲嵐宗首席舔狗',
    '魂殿在逃護法', '半夜偷靈脈慣犯', '薰兒的小棉襖', '小醫仙毒不死我', '藥老戒裡蹲十年',
    '一發佛怒炸全服', '玄重尺拍碎天靈蓋', '加瑪帝國收租婆', '零氪衝榜第一人', '青蓮地心火烤串',
    '隕落心炎開外掛', '三千雷動跑得快', '古族大舅哥', '魔獸山脈採藥童', '米特爾拍賣托兒',
    '雲韻宗主看我一眼', '海波東修冰雕', '天焚煉氣塔釘子戶', '韓楓今天伏誅了嗎', '七彩吞天蟒飼養員',
    '淨蓮妖火夢遊中', '虛無吞炎別吞我', '八品丹藥批發商', '渡劫九次全失敗', '心魔比我修為高',
    '烏坦城第一深情', '蕭家外門掃地僧', '血宗紅名收割機', '迦南內院卷王', '中州蟲洞暈船王',
    '古帝洞府保安隊長', '魂天帝的債主', '紫晶翼獅王鏟屎官', '青山鎮狼頭終結者', '佛怒火蓮手殘黨',
    '只買打折聚氣散', '煉丹炸爐專業戶', '世界頻道複讀機', '玄學半夜抽殘圖', '暗網情報販子老K',
    '黑市倒爺阿財', '鬥皇以下皆螻蟻', '鬥宗強者恐怖如斯', '誰搶我靈脈我追誰', '求大佬帶過三年約',
    '雙帝之戰前排賣瓜', '帝品雛丹咬一口', '金帝焚天炎借火點煙', '骨靈冷火冰奶茶', '生靈之焱種香菜',
    '九幽風炎吹空調', '三千焱炎火不熬夜', '紅蓮業火燒作業', '萬獸靈火遛狗達人', '玄黃炎平替戰神',
    '太虛古龍小迷弟', '天妖凰族拔毛師', '花宗門口排隊中', '星隕閣夜間值班員', '焚訣抄作業大神',
    '吸掌吸走你錢包', '八極崩拍西瓜', '焰分噬浪尺切菜', '帝印決五指山', '黃泉天怒叫醒服務',
    '加列家破產清算員', '奧巴族長別跑', '木戰今天也在挨打', '林修崖帥不過我', '紫妍愛吃藥丸子',
    '蘇千大長老別扣分', '雅妃拍賣行鐵粉', '谷尼大師關門弟子', '法獁會長幫蓋章', '慕骨老人頭號黑粉',
    '曹穎小魔女的狗', '丹晨靈魂體質', '鳳清兒別瞪我', '風尊者快來救場', '藥塵門下三師弟',
    '蕭戰家主別失蹤', '蕭鼎大哥借點錢', '蕭厲二哥猛如虎', '林焱帶我刷內院', '吳昊嗜血狂魔',
    '琥嘉女俠饒命', '韓月學姐看這裡', '青鱗碧蛇三花瞳', '海心焰泡溫泉', '地底岩漿潛水冠軍',
    '天墓十年不出來', '蕭玄先祖給點血', '古元岳父我來了', '燭坤老龍王別吼', '魂滅生快出來挨打',
    '摘星老鬼手真長', '冰河谷凍成冰棒', '風雷閣電費催繳員', '四方閣大會黃牛', '中州空間船票販子',
    '一區唯一良心商人', '這遊戲爆率真玄學', '剛進服請問怎麼玩', '榜一哥發個紅包吧', '掛機睡覺醒來變鬥尊',
    '半聖卡關第三天', '誰有破宗丹私聊我', '黑角域組隊不坑人', '全服第一歐皇在此', '莫欺少年窮本窮'
  ];

  const PERSONA_KEYS = Object.keys(PERSONAS);

  function createInitialBots() {
    const bots = [];
    for (let i = 0; i < 120; i++) {
      const name = BOT_NAMES[i] || `鬥氣修士${i + 1}`;
      // Weighted realistic server distribution
      let pKey;
      if (i < 10) pKey = 'whale';
      else if (i < 28) pKey = 'grinder';
      else if (i < 42) pKey = 'lucky';
      else if (i < 56) pKey = 'merchant';
      else if (i < 72) pKey = 'pk';
      else if (i < 88) pKey = 'newbie';
      else if (i < 102) pKey = 'schemer';
      else pKey = 'lore';

      const p = PERSONAS[pKey];
      const vip = p.vipRange[0] + Math.floor(Math.random() * (p.vipRange[1] - p.vipRange[0] + 1));

      // Spread realms realistically across server
      let realm = 0;
      if (pKey === 'whale') realm = 2 + Math.floor(Math.random() * 4);
      else if (pKey === 'grinder' || pKey === 'pk') realm = 1 + Math.floor(Math.random() * 3);
      else if (pKey === 'newbie') realm = Math.random() < 0.7 ? 0 : 1;
      else realm = Math.floor(Math.random() * 3);

      const star = 1 + Math.floor(Math.random() * 9);
      const flames = pKey === 'whale' ? 1 + Math.floor(Math.random() * 2) : (pKey === 'lucky' && Math.random() < 0.6 ? 1 : 0);
      const alchemy = pKey === 'merchant' ? 2 + Math.floor(Math.random() * 3) : Math.floor(Math.random() * 3);
      const guild = GUILDS[i % GUILDS.length];
      const basePwr = window.DOUPO_LORE.REALMS[realm].powerBase * (1 + star * 0.14) + flames * 6500 + vip * 320;
      const statusPool = ['在線', '在線', '閉關中', '秘境爭奪', '離線'];

      bots.push({
        id: `bot_${i + 1}`,
        name,
        persona: pKey,
        vip,
        guild,
        realm,
        star,
        power: Math.round(basePwr * (0.88 + Math.random() * 0.28)),
        flames,
        alchemy,
        bounty: pKey === 'pk' || pKey === 'schemer' ? (Math.random() < 0.55 ? 500 + Math.floor(Math.random() * 4500) : 0) : 0,
        affinity: pKey === 'pk' ? -15 : 0,
        status: statusPool[i % statusPool.length],
        isFriend: false,
        isEnemy: false
      });
    }
    return bots;
  }

  // Generate lively, persona-accurate world chat messages
  function generateBotChat(bot, state, triggerContext = null) {
    const rName = window.DOUPO_LORE.REALMS[state.realm].name;
    const myName = state.playerName;

    if (triggerContext) {
      if (triggerContext.type === 'player_breakthrough') {
        const lines = {
          whale:    [`區區${rName}罷了，追上我再說，不過恭喜一下。`, `剛充完一筆就看「${myName}」突破${rName}，可以啊兄弟！`],
          grinder:  [`臥槽「${myName}」這麼快就${rName}了？你是不是 24 小時不睡覺在掛機？`, `完了我肝了一整天還是被「${myName}」反超了…`],
          lucky:    [`恭喜「${myName}」突破${rName}！吸一口歐氣，順便曬一下我剛撿的異火殘圖哈哈哈`],
          merchant: [`恭喜「${myName}」晉升${rName}！高價收你淘汰的低品丹藥，私聊不坑！`],
          pk:       [`「${myName}」剛升${rName}很囂張嘛？黑角域門口出來練練！`],
          newbie:   [`大佬「${myName}」突破${rName}好強！！求帶刷魔獸山脈！！`],
          schemer:  [`「${myName}」勢頭太猛了，各位高戰不考慮在論壇湊點錢懸賞他嗎？`],
          lore:     [`「${myName}」這速度，比原著蕭炎還離譜，恐怖如斯！`]
        };
        const arr = lines[bot.persona] || lines.lore;
        return arr[Math.floor(Math.random() * arr.length)];
      }
      if (triggerContext.type === 'player_story') {
        const lines = [
          `剛剛公告看到沒？「${myName}」居然走這條分歧路線，世界線直接歪了哈哈哈！`,
          `佩服「${myName}」的膽子，這波蝴蝶效應估計魂殿很快就要找上門了！`,
          `這劇情選項我上一個存檔也試過，後面超刺激！`,
          `「${myName}」是不是把全服的機緣都一個人吃光了？？`
        ];
        return lines[Math.floor(Math.random() * lines.length)];
      }
    }

    const pools = {
      whale: [
        `拍賣行那張異火殘圖誰也別跟我搶，我準備了十萬金幣。`,
        `剛把戰力拉到 ${bot.power.toLocaleString()}，這區還有能打的嗎？`,
        `【${bot.guild}】收鬥靈以上活躍兄弟，每天發丹藥補貼！`,
        `怎麼總有零氪黨在世界頻道酸？自己不努力怪誰。`
      ],
      grinder: [
        `實測：心魔超過 40 千萬別強行突破，剛炸掉我兩顆聚氣散血虧！`,
        `掛了三天魔獸山脈終於湊齊 30 顆魔核，肝帝永不言敗！`,
        `提醒一下大家，靈氣潮汐來的時候把體力全砸去修煉最賺。`,
        `剛研究出來：跟小醫仙刷好感採藥量真的暴增，平民神技！`
      ],
      lucky: [
        `隨手逛個地攤花 400 金幣撿漏異火殘圖，這遊戲也太簡單了吧？`,
        `剛剛開爐煉破宗丹居然出雙倍丹紋！！兄弟們接好歐氣！`,
        `不是吧，黑袍老者盲盒真能開出殘圖啊，我一次就出了哈哈哈哈！`
      ],
      merchant: [
        `【收購】長期高價收靈藥草、魔核、破宗丹，價格公道童叟無欺！`,
        `剛拍賣會低價撿了三顆護脈丹轉手翻倍賣出，修仙哪有炒丹賺錢快。`,
        `提醒新手別亂買地攤假貨，想買真貨找我「${bot.name}」私聊！`
      ],
      pk: [
        `剛在黑角域搶了條靈脈，爽！不服的報上名來！`,
        `哪個不長眼的半夜偷襲我？已經在暗網掛你 3000 金幣懸賞了！`,
        `這區怎麼一堆只會躲洞府閉關的烏龜，出來切磋啊！`,
        `紅名才是修仙的浪漫，殺氣滿了直接入魔！`
      ],
      newbie: [
        `請問各位大佬，鬥之氣九段卡住了突破一直失敗怎麼辦呀？`,
        `納蘭嫣然退婚那個選項選「敲詐藥材」還是「立三年之約」比較好？`,
        `這遊戲 100 多個活人好熱鬧啊，有人能借我 200 金幣買築基靈液嗎？`,
        `美杜莎女王怎麼攻略啊，我選錯選項直接掉 50 好感哭了！`
      ],
      schemer: [
        `內部消息！塔戈爾沙漠邊緣剛刷出無人看守的鬥宗古墓，想組隊分寶的私我！`,
        `剛剛看到榜三偷偷買了五顆毒丹，晚上拍賣會肯定要搞事。`,
        `有人想一起湊錢去暗網買【淨蓮妖火】假情報坑榜一大哥嗎？`
      ],
      lore: [
        `三十年河東，三十年河西，莫欺少年窮！每次看到退婚還是好燃！`,
        `鬥宗強者，恐怖如斯！（日常打卡）`,
        `其實我覺得雲韻線最意難平，這版能改寫雲嵐宗結局太香了！`,
        `等我練出佛怒火蓮，第一個去把魂殿分殿炸上天！`
      ]
    };

    const list = pools[bot.persona] || pools.lore;
    return list[Math.floor(Math.random() * list.length)];
  }

  // Generate dark-net forum posts with interactive outcomes (truth vs scam vs bounty)
  function generateForumPost(bot, state) {
    const templates = [
      {
        kind: 'bounty',
        title: `【暗網懸賞】通緝紅名「${bot.name}」，賞金 ${Math.max(800, bot.bounty || 1500)} 金幣！`,
        body: `此人屢次在黑角域強搶靈脈與丹藥，現由散修聯盟集資懸賞，能擊敗他者立得賞金與魔核！`,
        actionLabel: '接單追殺 (耗體力20)',
        mode: 'hunt_bot'
      },
      {
        kind: 'rumor',
        title: `【秘境爆料】魔獸山脈北麓發現殘破丹室，親測有靈藥！`,
        body: `剛從那邊出來，裡面還剩不少靈藥草跟一枚古玉簡，去晚了就被大公會包場了！`,
        actionLabel: '前往探查 (耗體力15)',
        mode: bot.persona === 'schemer' ? 'trap_or_loot' : 'real_loot'
      },
      {
        kind: 'guide',
        title: `【數據黨攻略】心魔與異火反噬最佳壓制公式分享`,
        body: `親測把心魔壓在 20 以下再吃聚氣散突破，成功率高一大截；而且異火數量多時「佛怒火蓮」倍率直接翻倍！`,
        actionLabel: '點讚收藏 (+靈魂力/氣運)',
        mode: 'read_guide'
      },
      {
        kind: 'gossip',
        title: `【吃瓜熱議】「${state.playerName}」最近風頭太盛，大家怎麼看？`,
        body: `從烏坦城一路殺出來，現在戰力榜排名直逼前列，雲嵐宗和魂殿都快坐不住了……`,
        actionLabel: '現身霸氣回應 (+名望)',
        mode: 'reply_fame'
      }
    ];
    const t = templates[Math.floor(Math.random() * templates.length)];
    return {
      id: `post_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
      authorId: bot.id,
      authorName: bot.name,
      authorPersona: bot.persona,
      kind: t.kind,
      title: t.title,
      body: t.body,
      actionLabel: t.actionLabel,
      mode: t.mode,
      likes: 3 + Math.floor(Math.random() * 48),
      resolved: false,
      day: state.day
    };
  }

  // Generate interactive Private Message (DM) from one of the 120 bots
  function generateBotDM(bot, state) {
    const templates = [
      {
        cond: () => bot.persona === 'merchant' || Math.random() < 0.3,
        text: `道友你好！我是【${bot.guild}】的 ${bot.name}，我手頭剛收到 1 張「異火殘圖」急著變現，1400 金幣賣你，比拍賣會便宜一半！要嗎？`,
        replies: [
          { label: '成交！花 1400 金幣買下殘圖', costGold: 1400, fx: { flameMaps: 1, botAff: 15 }, res: '交易愉快！你拿到一張真正的異火殘圖，對方對你印象極好。' },
          { label: '砍價到 900 金幣試試', costGold: 900, risk: 0.45, fx: { flameMaps: 1, botAff: 5 }, failRes: '對方嫌你砍太狠直接拉黑走人了！', res: '對方猶豫三秒居然答應了，血賺！' },
          { label: '婉拒（不買）', fx: {}, res: '你禮貌回絕了這筆私下交易。' }
        ]
      },
      {
        cond: () => bot.persona === 'pk' || Math.random() < 0.25,
        text: `喂，${state.playerName}！我看你排行榜快超我了，敢不敢現在押 800 金幣單挑一場？贏的全拿，輸的當孫子！`,
        replies: [
          { label: '應戰！讓你知道什麼叫莫欺少年窮！', duel: true, stake: 800 },
          { label: '懶得理你，反手發到世界頻道嘲諷他', fx: { fame: 12, botAff: -25 }, res: '你在公頻貼出挑釁截圖，吃瓜群眾笑成一片，你的名望上升了！' }
        ]
      },
      {
        cond: () => bot.persona === 'schemer' || Math.random() < 0.22,
        text: `兄弟小聲點，我發現一個沒人知道的「上古藥園」座標，但我一個人打不過守衛魔獸。你出 600 金幣買路費跟我組隊，寶物五五分！`,
        replies: [
          { label: '假裝答應，暗中防備反將一軍', fx: { cores: 4, herbs: 12, fame: 18, botAff: -40 }, res: '果然是假人設局偷襲！早有防備的你反手搶空他的藥袋！' },
          { label: '老實交 600 金幣一起去', costGold: 600, risk: 0.55, fx: { herbs: 22, cores: 5, luck: 4 }, failRes: '他拿了錢就把你引進魔獸群自己溜了！血虧 600 金幣！', res: '這次居然不是騙局！兩人聯手滿載而歸！' },
          { label: '直接拆穿並拉黑', fx: { soul: 10, luck: 2 }, res: '你一眼識破黑角域老套路，直接拉黑清靜。' }
        ]
      },
      {
        cond: () => true,
        text: `大佬 ${state.playerName} 求指點！我卡在瓶頸好久了，能送我 4 株靈藥草嗎？日後我一定報答你！`,
        replies: [
          { label: '慷慨贈送 4 株靈藥草結個善緣', costHerbs: 4, fx: { karma: 15, fame: 18, luck: 5, botAff: 45 }, res: '對方感激涕零並在世界頻道誇了你一整頁，氣運與善緣大增！' },
          { label: '賣他一份修煉心得收 450 金幣', fx: { gold: 450, botAff: 10 }, res: '你寫了幾句焚訣吐納心得，輕鬆賺到 450 金幣外快。' },
          { label: '已讀不回', fx: {}, res: '你選擇專心閉關，無視了私訊。' }
        ]
      }
    ];
    const picked = templates.find(t => t.cond()) || templates[templates.length - 1];
    return {
      id: `dm_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
      botId: bot.id,
      botName: bot.name,
      botPersona: bot.persona,
      botPower: bot.power,
      text: picked.text,
      replies: picked.replies,
      resolved: false,
      resultText: '',
      day: state.day
    };
  }

  // Generate lively, multi-thread, variable-aware world chat (reacts to previous messages + 20+ game variables!)
  function generateContextualChat(bot, state, recentChats = []) {
    const rName = window.DOUPO_LORE.REALMS[state.realm].name;
    const myName = state.playerName;
    const region = window.DOUPO_EXT_DATA ? window.DOUPO_EXT_DATA.getRegionByRealm(state.realm).name : '烏坦城';
    const shichen = window.DOUPO_ENGINE ? window.DOUPO_ENGINE.SHICHEN[state.shichenIdx] : '辰時';
    const tideActive = Boolean(state.energyTide && state.energyTide.active && Date.now() < state.energyTide.endsAt);

    // 1. 42% chance: Bot-to-Bot REAL conversation reply to the latest bot message!
    const lastBotMsg = (recentChats || []).find(m => m.type === 'bot' && m.botId !== bot.id);
    if (lastBotMsg && Math.random() < 0.42) {
      const t = lastBotMsg.text || '';
      const target = `@${lastBotMsg.name}`;
      if (t.includes('歐氣') || t.includes('殘圖') || t.includes('雙倍') || t.includes('抽')) {
        const rs = [
          `${target} 歐狗食我一記玄重尺！我連抽十次都係築基靈液…`,
          `${target} 吸一口歐氣！！希望下波十連唔好歪！`,
          `${target} 你係咪內部托兒？點解我次次都係 20 抽保底 QQ`
        ];
        return rs[Math.floor(Math.random() * rs.length)];
      }
      if (t.includes('收購') || t.includes('金幣') || t.includes('拍賣') || t.includes('價')) {
        const rs = [
          `${target} 你個價咁貴當大家水魚咩？坊市每 10 分鐘刷新都平過你！`,
          `${target} 啱啱睇拍賣行仲平過你報價，黃牛收斂啲啦哈哈`,
          `${target} 有冇破宗丹？有現貨我出雙倍金幣直接秒！`
        ];
        return rs[Math.floor(Math.random() * rs.length)];
      }
      if (t.includes('切磋') || t.includes('紅名') || t.includes('懸賞') || t.includes('黑角')) {
        const rs = [
          `${target} 咁囂張？我叫埋【${bot.guild}】啲兄弟去黑角域門口等你！`,
          `${target} 笑死，上次見你俾「${myName}」一招佛怒火蓮打返洞府仲咁大聲`,
          `${target} 唔好淨係把口勁，去暗網論壇睇吓你個懸賞幾多錢先啦`
        ];
        return rs[Math.floor(Math.random() * rs.length)];
      }
      if (t.includes('怎麼') || t.includes('請問') || t.includes('求帶') || t.includes('攻略')) {
        const rs = [
          `${target} 記住去紅顏頁每日領藥老福利，免費送 60 秒修煉 ×2 超爽！`,
          `${target} 新手前期先喺坊市買黃階功法，同埋搵小醫仙免費清空心魔就唔易爆爐！`,
          `${target} 放心掛機，記得解鎖換裝圖鑑，外觀同戰力分離，買齊就永久加戰力！`
        ];
        return rs[Math.floor(Math.random() * rs.length)];
      }
      const banter = [
        `${target} 講得啱，我啱啱喺${region}掛機都覺得今日爆率特別高`,
        `${target} +1，順便問吓有冇人一齊刷【${bot.guild}】公會副本？`,
        `${target} 哈哈哈哈笑死，呢區啲人真係個個都係人才`
      ];
      return banter[Math.floor(Math.random() * banter.length)];
    }

    // 2. 45% chance: Dynamic Live World-Variable Observation (Player outfit/pet/flames/auction/tide/time!)
    if (Math.random() < 0.45) {
      const dynamicPool = [];
      if (tideActive) {
        dynamicPool.push(`臥槽【${state.energyTide.name}】爆發緊！全服修煉速度 ×1.5 倍，仲唔快啲狂點聚氣！`);
        dynamicPool.push(`天地能量潮汐殺到！各位道友把握呢 45 秒衝破${rName}瓶頸啊！`);
      }
      if (state.shichenIdx <= 2) {
        dynamicPool.push(`已經${shichen}深夜仲有成百人喺線修仙，大家真係唔使瞓㗎？😂`);
      } else if (state.shichenIdx >= 3 && state.shichenIdx <= 5) {
        dynamicPool.push(`${shichen}早安各位！起身領每日 VIP 俸祿同薰兒資源未呀？`);
      }
      if (state.activePet && window.DOUPO_PETS) {
        const pet = window.DOUPO_PETS.PETS.find(p => p.id === state.activePet);
        if (pet) dynamicPool.push(`啱啱路過洞府見到「${myName}」隻【${pet.name}】喺身邊飛，神獸立繪帥到爆！`);
      }
      if (state.equipped && state.equipped.robe && state.equipped.robe !== 'r_01' && window.DOUPO_WARDROBE) {
        const rb = window.DOUPO_WARDROBE.ITEMS.find(x => x.id === state.equipped.robe);
        if (rb) dynamicPool.push(`「${myName}」新換套【${rb.name}】好搶眼！成個${region}焦點都喺佢身上！`);
      }
      if (state.equipped && state.equipped.back && window.DOUPO_WARDROBE) {
        const bk = window.DOUPO_WARDROBE.ITEMS.find(x => x.id === state.equipped.back);
        if (bk) dynamicPool.push(`前面嗰位係咪「${myName}」？對【${bk.name}】一展開氣場直接拉滿！`);
      }
      if (state.auction) {
        dynamicPool.push(`米特爾拍賣行件【${state.auction.name}】已經叫到 ${state.auction.currentBid.toLocaleString()} 金幣，${state.auction.highestBidder} 好狠！`);
      }
      if (state.flames.length > 0) {
        const fl = window.DOUPO_LORE.FLAMES.find(f => f.id === state.flames[state.flames.length - 1]);
        if (fl) dynamicPool.push(`「${myName}」已經收服 ${state.flames.length} 朵異火（連【${fl.name}】都有），佛怒火蓮邊個頂得順！`);
      }
      if (state.hunHate >= 30) {
        dynamicPool.push(`聽講魂殿已經將「${myName}」列入高危名單（仇恨 ${state.hunHate}），隨時會有護法夜襲！`);
      }
      if (state.vipLevel >= 3) {
        dynamicPool.push(`膜拜 VIP${state.vipLevel} 大佬「${myName}」！求大佬喺世界頻道發個紅包沾沾財氣！`);
      }
      if (state.mindDemon >= 40) {
        dynamicPool.push(`提醒「${myName}」，感應到你心魔偏高（${state.mindDemon}%），記得找小醫仙免費清心魔先好渡劫！`);
      }
      if (dynamicPool.length) {
        return dynamicPool[Math.floor(Math.random() * dynamicPool.length)];
      }
    }

    // 3. Fallback to persona-flavored message
    return generateBotChat(bot, state, null);
  }

  // Smart multi-topic reply when the real player types in World Chat!
  function generatePlayerReply(bot, state, cleanText) {
    const t = cleanText.toLowerCase();
    const me = `@${state.playerName}`;
    const rName = window.DOUPO_LORE.REALMS[state.realm].name;
    const pwr = window.DOUPO_ENGINE ? window.DOUPO_ENGINE.calcPower(state).toLocaleString() : '超高';

    if (t.includes('紅包') || t.includes('借') || t.includes('錢') || t.includes('金幣')) {
      return bot.persona === 'whale'
        ? `${me} 小意思，等陣我喺公頻派個大紅包，手快有手慢無！`
        : `${me} 哈哈我都等緊榜一大哥派紅包，一齊嗌大佬發財啦！`;
    }
    if (t.includes('早') || t.includes('你好') || t.includes('hi') || t.includes('hello') || t.includes('哈囉') || t.includes('各位')) {
      return `${me} 哈囉道友！見你已經修到${rName}（戰力 ${pwr}），今日準備衝邊個副本？`;
    }
    if (t.includes('換裝') || t.includes('時裝') || t.includes('衫') || t.includes('翼') || t.includes('頭像')) {
      return `${me} 你新換個造型同頭像勁型！順便一提衣櫃買完永久加戰力，可以隨便配搭！`;
    }
    if (t.includes('寵') || t.includes('蟒') || t.includes('龍') || t.includes('鳳')) {
      return `${me} 靈寵立繪超靚！實戰打架仲會自動衝出去協同追擊，強烈推薦養七彩吞天蟒或者太虛古龍！`;
    }
    if (t.includes('普通話') || t.includes('國語') || t.includes('配音') || t.includes('語音')) {
      return `${me} 全角色普通話情感配音太有代入感了！特別是蕭炎喊佛怒火蓮和薰兒說話超蘇！`;
    }
    if (t.includes('切磋') || t.includes('打') || t.includes('pk') || t.includes('單挑')) {
      return bot.persona === 'pk'
        ? `${me} 夠膽！點開我頭像入即時演武場，睇你閃唔閃得切我招必殺！`
        : `${me} 咪玩啦你戰力 ${pwr}，邊個敢同你即時對決呀，一朵佛怒火蓮就收工！`;
    }
    if (t.includes('薰兒') || t.includes('美杜莎') || t.includes('彩鱗') || t.includes('小醫仙') || t.includes('藥老')) {
      return `${me} 紅顏師徒頁送靈藥刷到「生死之交」會解鎖隱藏粵語台詞同超正每日福利㗎！`;
    }
    if (t.includes('異火') || t.includes('丹') || t.includes('坊市') || t.includes('拍賣')) {
      return `${me} 坊市每 10 分鐘刷新一次，見到異火碎片記得掃貨，2 枚就能喺納戒合成異火殘圖！`;
    }
    const smartFallbacks = [
      `${me} 認同！你依家${rName}進度好快，【${bot.guild}】隨時歡迎你嚟交流！`,
      `${me} 哈哈收到！講起「${cleanText.slice(0, 10)}」，我啱啱喺黑角域都遇到類似奇遇！`,
      `${me} 大佬講得有道理，順便加個道友日後秘境互相照應！`
    ];
    return smartFallbacks[Math.floor(Math.random() * smartFallbacks.length)];
  }

  return {
    PERSONAS,
    GUILDS,
    createInitialBots,
    generateBotChat,
    generateContextualChat,
    generatePlayerReply,
    generateForumPost,
    generateBotDM
  };
})();
