/* =====================================================================
   鬥破蒼穹原著設定・主線蝴蝶效應劇本・支線任務・30+ 突發奇遇資料庫
   ===================================================================== */
window.DOUPO_LORE = (() => {
  const REALMS = [
    { id: 0, name: '鬥之氣', maxStar: 9, baseNeed: 100,   powerBase: 120,     lifespan: 80,   color: '#94a3b8' },
    { id: 1, name: '鬥者',   maxStar: 9, baseNeed: 320,   powerBase: 450,     lifespan: 110,  color: '#cbd5e1' },
    { id: 2, name: '鬥師',   maxStar: 9, baseNeed: 900,   powerBase: 1400,    lifespan: 150,  color: '#38bdf8' },
    { id: 3, name: '大鬥師', maxStar: 9, baseNeed: 2400,  powerBase: 4200,    lifespan: 210,  color: '#60a5fa' },
    { id: 4, name: '鬥靈',   maxStar: 9, baseNeed: 6200,  powerBase: 12500,   lifespan: 300,  color: '#34d399' },
    { id: 5, name: '鬥王',   maxStar: 9, baseNeed: 15500, powerBase: 36000,   lifespan: 450,  color: '#a3e635' },
    { id: 6, name: '鬥皇',   maxStar: 9, baseNeed: 38000, powerBase: 105000,  lifespan: 700,  color: '#facc15' },
    { id: 7, name: '鬥宗',   maxStar: 9, baseNeed: 92000, powerBase: 310000,  lifespan: 1200, color: '#fb923c' },
    { id: 8, name: '鬥尊',   maxStar: 9, baseNeed: 240000,powerBase: 950000,  lifespan: 2500, color: '#f472b6' },
    { id: 9, name: '半聖',   maxStar: 3, baseNeed: 620000,powerBase: 2800000, lifespan: 5000, color: '#c084fc' },
    { id: 10,name: '鬥聖',   maxStar: 9, baseNeed: 1600000,powerBase:8500000, lifespan: 12000,color: '#f43f5e' },
    { id: 11,name: '鬥帝',   maxStar: 1, baseNeed: 5000000,powerBase:35000000,lifespan: 99999,color: '#f5c451' }
  ];

  const ALCHEMY_RANKS = ['無品', '一品煉藥師', '二品煉藥師', '三品煉藥師', '四品煉藥師', '五品煉藥師', '六品煉藥師', '七品煉藥師', '八品煉藥宗師', '九品玄丹宗師'];

  const FLAMES = [
    { id: 'xuanhuang',  rank: 23, name: '玄黃炎',     minRealm: 1, power: 1800,   cultBonus: 0.20, risk: 18, color: '#eab308', desc: '大地玄黃之氣所凝，溫潤厚重，最適合初學者吞噬。' },
    { id: 'wan_shou',   rank: 22, name: '萬獸靈火',   minRealm: 2, power: 3600,   cultBonus: 0.28, risk: 24, color: '#f97316', desc: '萬獸之魂煉化而成，能壓制魔獸血脈。' },
    { id: 'qinglian',   rank: 19, name: '青蓮地心火', minRealm: 2, power: 8200,   cultBonus: 0.42, risk: 32, color: '#22c55e', desc: '塔戈爾大沙漠地底青蓮所孕，生生不息，威力驚人。' },
    { id: 'haixin',     rank: 15, name: '海心焰',     minRealm: 4, power: 22000,  cultBonus: 0.58, risk: 38, color: '#38bdf8', desc: '深藍如海之焰，攻勢如潮汐綿綿不絕。' },
    { id: 'yunluo',     rank: 14, name: '隕落心炎',   minRealm: 5, power: 48000,  cultBonus: 0.90, risk: 46, color: '#e2e8f0', desc: '迦南學院天焚煉氣塔之寶，「修煉作弊器」，無時無刻淬煉鬥氣！' },
    { id: 'guling',     rank: 11, name: '骨靈冷火',   minRealm: 5, power: 92000,  cultBonus: 0.95, risk: 42, color: '#bae6fd', desc: '藥老成名異火，極寒與極熱交織，煉藥成功率大增。' },
    { id: 'jiuyou',     rank: 10, name: '九幽風炎',   minRealm: 6, power: 165000, cultBonus: 1.10, risk: 52, color: '#4ade80', desc: '伴隨陰風的詭異異火，直襲靈魂。' },
    { id: 'sanqian',    rank: 9,  name: '三千焱炎火', minRealm: 6, power: 290000, cultBonus: 1.35, risk: 58, color: '#818cf8', desc: '成形於星空的「不死之火」，擁有恐怖恢復力。' },
    { id: 'honglian',   rank: 8,  name: '紅蓮業火',   minRealm: 7, power: 480000, cultBonus: 1.50, risk: 62, color: '#ef4444', desc: '深紅業火，殺氣越重威力越強。' },
    { id: 'jindi',      rank: 4,  name: '金帝焚天炎', minRealm: 8, power: 1200000,cultBonus: 2.10, risk: 70, color: '#facc15', desc: '古族傳承至寶，連鬥氣都能焚成虛無。' },
    { id: 'jinglian',   rank: 3,  name: '淨蓮妖火',   minRealm: 9, power: 3200000,cultBonus: 3.00, risk: 78, color: '#f8fafc', desc: '乳白妖火，擁有夢魘天霧，可淨化天地萬物。' },
    { id: 'xuwu',       rank: 2,  name: '虛無吞炎',   minRealm: 10,power: 7800000,cultBonus: 4.50, risk: 85, color: '#a855f7', desc: '生於虛無、無相無形，吞天噬地，魂族最大底牌。' }
  ];

  const SKILLS = [
    { id: 'xizhang',    name: '吸掌',     tier: '玄階低級', cost: 250,    minRealm: 0, power: 350,    desc: '牽引敵人破綻，前期實用近戰鬥技。' },
    { id: 'bajiben',    name: '八極崩',   tier: '玄階高級', cost: 900,    minRealm: 1, power: 1600,   desc: '暗勁八重疊加，近身爆發極強。' },
    { id: 'yanfen',     name: '焰分噬浪尺',tier:'地階低級', cost: 3500,   minRealm: 3, power: 7500,   desc: '重尺揮出火焰巨浪，需搭配玄重尺。' },
    { id: 'sanqianlei', name: '三千雷動', tier: '地階中級', cost: 11000,  minRealm: 4, power: 24000,  desc: '風雷閣鎮閣身法，極大幅度提升閃避與撤退率。' },
    { id: 'diyinjue',   name: '帝印決',   tier: '地階高級', cost: 36000,  minRealm: 6, power: 88000,  desc: '五印相疊堪比天階鬥技，薰兒所贈古族秘技。' },
    { id: 'fennu',      name: '佛怒火蓮', tier: '自創天階', cost: 65000,  minRealm: 5, power: 260000, desc: '融合多種異火毀天滅地！每多一種異火威力翻倍。' },
    { id: 'tianhuo',    name: '天火三玄變',tier:'秘法',     cost: 28000,  minRealm: 5, power: 110000, desc: '瞬間引爆異火之力，越級挑戰必備底牌。' },
    { id: 'huangquan',  name: '黃泉天怒', tier: '天階中級', cost: 220000, minRealm: 8, power: 1450000,desc: '靈魂音波攻擊，直接震碎魂殿強者魂體。' }
  ];

  const PILLS = [
    { id: 'zhujiling', name: '築基靈液', grade: 1, herbCost: 3,  coreCost: 0, goldVal: 180,   effect: { qi: 220, stamina: 20 }, desc: '溫養經脈，增加修為與體力。' },
    { id: 'juqisan',   name: '聚氣散',   grade: 2, herbCost: 6,  coreCost: 1, goldVal: 550,   effect: { qi: 780, breakthrough: 12 }, desc: '突破鬥者／鬥師必備靈丹，提升突破率 +12%。' },
    { id: 'humaidan',  name: '護脈丹',   grade: 3, herbCost: 10, coreCost: 2, goldVal: 1400,  effect: { mindDemon: -22, flameRisk: -15 }, desc: '穩固心神與經脈，大幅壓制心魔與異火反噬。' },
    { id: 'doushidan', name: '三紋青靈丹',grade:4, herbCost: 18, coreCost: 4, goldVal: 4200,  effect: { qi: 4500, breakthrough: 22 }, desc: '大鬥師衝擊鬥靈神丹，附帶三道丹紋。' },
    { id: 'huangjidan',name: '皇極丹',   grade: 5, herbCost: 32, coreCost: 8, goldVal: 12500, effect: { qi: 19000, soul: 45 }, desc: '鬥皇強者趨之若鶩，大幅增強鬥氣與靈魂力。' },
    { id: 'pozongdan', name: '破宗丹',   grade: 6, herbCost: 55, coreCost: 14,goldVal: 36000, effect: { qi: 68000, breakthrough: 30 }, desc: '衝擊鬥宗的關鍵六品丹藥，拍賣會天價搶手貨！' },
    { id: 'yinyangdan',name: '陰陽玄龍丹',grade:7,herbCost: 90, coreCost: 24,goldVal: 110000,effect: { qi: 280000, body: 180, mindDemon: -35 }, desc: '七品破而後立奇丹，淬煉肉身與無上修為。' },
    { id: 'dipindan',  name: '帝品雛丹', grade: 9, herbCost: 180,coreCost: 50,goldVal: 500000,effect: { qi: 1800000, soul: 500, luck: 15 }, desc: '蘊含一絲源氣的九品神丹，衝擊鬥聖／鬥帝神物。' }
  ];

  const FACTIONS = [
    { id: 'xiao',   name: '蕭家',       desc: '烏坦城起家之族，遠古帝族血脈後裔。' },
    { id: 'mitel',  name: '米特爾拍賣場',desc: '加瑪帝國財閥商會，情報與丹藥集散地。' },
    { id: 'yunlan', name: '雲嵐宗',     desc: '加瑪帝國第一大宗，與蕭家恩怨交纏。' },
    { id: 'jianan', name: '迦南學院',   desc: '黑角域最強學府，天焚煉氣塔所在地。' },
    { id: 'danta',  name: '中州丹塔',   desc: '全大陸煉藥師聖地，掌控丹會與三千焱炎火。' },
    { id: 'gu',     name: '古族',       desc: '遠古八族頂尖霸主，薰兒的真正身世所在。' }
  ];

  const COMPANIONS = [
    { id: 'xuner',   name: '蕭薰兒',   title: '古族千金',   bonus: '每日修煉速度 +15%、氣運提升', color: '#34d399' },
    { id: 'medusa',  name: '彩鱗(美杜莎)',title:'蛇人女王', bonus: '實戰戰力 +20%、異火抗性提升', color: '#f43f5e' },
    { id: 'yixian',  name: '小醫仙',   title: '厄難毒體',   bonus: '採藥收穫 +30%、心魔與毒傷免疫', color: '#c084fc' },
    { id: 'yunyun',  name: '雲韻',     title: '雲嵐宗主',   bonus: '身法與勢力聲望加成、雲嵐線關鍵', color: '#38bdf8' }
  ];

  // ===================================================================
  // 7 大主線章節（每一章都有 3-4 種「蝴蝶效應」抉擇，徹底改寫世界線！）
  // ===================================================================
  const MAIN_CHAPTERS = [
    {
      id: 'ch1_wutan',
      index: 1,
      title: '第一卷・烏坦城：納蘭退婚與戒指老者',
      reqRealm: 0,
      location: '加瑪帝國・烏坦城蕭家大廳',
      desc: '你穿越成為烏坦城蕭家備受冷眼的少年修士（或代蕭炎執掌命運）。今日大廳之中，雲嵐宗少宗主納蘭嫣然攜帶聚氣散登門退婚，全族長老面色鐵青。你手指上那枚古樸黑戒微微發燙，隱約傳來一道蒼老笑聲……',
      choices: [
        {
          id: 'c1_oath',
          title: '【原著血性】撕毀婚書，立下「三年之約」！',
          hint: '三十年河東，三十年河西，莫欺少年窮！名望大增、藥老好感+25、雲嵐宗仇恨上升，開啟正史逆襲線。',
          flag: { wutanRoute: 'oath' },
          fx: { fame: 35, yaolao: 25, qi: 120, luck: 5, fac: { xiao: 25, yunlan: -25 }, comp: { xuner: 15 } },
          news: '震撼！玩家在烏坦城當眾休妻納蘭嫣然，立下【三年之約】，世界頻道徹底炸鍋！'
        },
        {
          id: 'c1_deal',
          title: '【老銀幣交易】冷靜收下聚氣散，再敲詐十倍藥材與密信！',
          hint: '不爭一時意氣，先撈足啟動資金。金幣+1800、靈藥+15、聚氣散+2，但蕭家聲望微降，開啟「商道算計線」。',
          flag: { wutanRoute: 'merchant' },
          fx: { gold: 1800, herbs: 15, pill: { juqisan: 2 }, fame: -10, luck: 8, fac: { xiao: -10, mitel: 20, yunlan: 5 } },
          news: '奇聞！烏坦城退婚現場竟變成談判桌，納蘭家被反手敲走大批丹藥資源！'
        },
        {
          id: 'c1_hidden',
          title: '【暗度陳倉】低調應允退婚，暗中連夜唤醒藥老潛逃歷練！',
          hint: '扮豬吃老虎，避開雲嵐宗耳目。靈魂力+35、氣運+12、魂殿仇恨為 0，開啟「隱世苟王線」。',
          flag: { wutanRoute: 'stealth' },
          fx: { soul: 35, luck: 12, yaolao: 30, qi: 160, mindDemon: -10, fac: { yunlan: 0, mitel: 10 } },
          news: '烏坦城少年悄然退場，沒人知道他戒指裡沉睡著九品煉藥大宗師……'
        }
      ]
    },
    {
      id: 'ch2_beast',
      index: 2,
      title: '第二卷・魔獸山脈：厄難毒體與神秘雲芝',
      reqRealm: 1,
      location: '青山鎮・魔獸山脈深處',
      desc: '踏入魔獸山脈歷練，你先在採藥隊遇見溫柔卻暗藏「厄難毒體」的小醫仙，又在山洞中撞見被紫晶翼獅王封印修為的重傷絕美女子「雲芝」（實為雲嵐宗主雲韻）。山洞外狼頭傭兵團正蠢蠢欲動！',
      choices: [
        {
          id: 'c2_both',
          title: '【雙線馳援】幫小醫仙奪取七彩毒經，再冒死為雲芝療傷！',
          hint: '消耗體力與心神，但同時大幅提升小醫仙與雲韻好感，氣運+8，魔核+5，開啟「紅顏暗結線」。',
          flag: { beastRoute: 'save_both' },
          fx: { comp: { yixian: 28, yunyun: 30 }, cores: 5, herbs: 12, qi: 450, luck: 8, mindDemon: 5 },
          news: '魔獸山脈異變！紫晶翼獅王震怒，據傳有神秘少年從山洞帶走伴生紫晶源！'
        },
        {
          id: 'c2_treasure',
          title: '【狠辣奪寶】趁紫晶翼獅王與雲芝兩敗俱傷，獨吞紫靈晶與萬年靈藥！',
          hint: '殺氣+25、金幣+4200、魔核+12、修為暴漲，但雲韻好感大降且易引來暗網假人懸賞！',
          flag: { beastRoute: 'plunder' },
          fx: { gold: 4200, cores: 12, herbs: 25, qi: 900, karma: -30, killIntent: 25, comp: { yunyun: -20 } },
          news: '黑市轟動！有狠人在魔獸山脈虎口奪食，狼頭傭兵團全軍覆沒！'
        },
        {
          id: 'c2_alchemy',
          title: '【丹道悟機】與小醫仙聯手以毒入丹，潛心突破二品煉藥師！',
          hint: '煉藥師品階直接+1、靈魂力+60、靈藥+20，小醫仙好感+35，開啟「毒丹雙絕線」。',
          flag: { beastRoute: 'poison_alchemy' },
          fx: { alchemyUp: 1, soul: 60, herbs: 20, comp: { yixian: 35 }, fac: { danta: 15 } },
          news: '青山鎮傳出丹香百里，一名年輕煉藥師竟以厄難毒草煉出無瑕靈丹！'
        }
      ]
    },
    {
      id: 'ch3_desert',
      index: 3,
      title: '第三卷・塔戈爾大沙漠：青蓮地心火與美杜莎進化',
      reqRealm: 2,
      location: '塔戈爾大沙漠・蛇人聖城地底岩漿',
      desc: '你循著殘圖深入熾熱大漠，結識被封印的冰皇海波東，並潛入蛇人族聖地。高空雷雲翻滾，美杜莎女王正孤注一擲以青蓮地心火淬體進化！此時古河率領加瑪帝國強者殺到，青蓮地心火就在眼前！',
      choices: [
        {
          id: 'c3_snatch',
          title: '【原著經典】趁亂奪取青蓮地心火，並收留進化後的七彩吞天蟒！',
          hint: '直接免費獲得異火【青蓮地心火】！美杜莎好感+30、米特爾聲望+20，但成為蛇人族與古河追殺目標。',
          flag: { desertRoute: 'snatch_flame' },
          fx: { flame: 'qinglian', comp: { medusa: 30 }, fac: { mitel: 20 }, qi: 1800, fame: 50, killIntent: 10 },
          news: '全服震動！【青蓮地心火】易主！古河丹王空手而歸，蛇人族全境發布追殺令！'
        },
        {
          id: 'c3_ally',
          title: '【逆天改命】現身以藥老秘法助美杜莎穩住進化，與蛇人族結盟！',
          hint: '改寫原著！美杜莎好感直接+55（解鎖女王護道），獲得青蓮地心火子火＋蛇人族寶庫金幣+12000，魂殿開始盯上你。',
          flag: { desertRoute: 'ally_medusa' },
          fx: { flame: 'qinglian', comp: { medusa: 55 }, gold: 12000, soul: 80, hunHate: 20, fame: 65 },
          news: '世界線變動！蛇人族美杜莎女王竟與人族修士結為血盟，加瑪帝國震驚！'
        },
        {
          id: 'c3_guhe',
          title: '【暗中聯手古河】出賣蛇人防線情報換取六品丹方與米特爾股份！',
          hint: '殺氣+30、金幣+20000、煉藥品階+1、雲嵐宗與米特爾聲望大增，但美杜莎反目成仇。',
          flag: { desertRoute: 'betray_snake' },
          fx: { gold: 20000, alchemyUp: 1, herbs: 35, fac: { yunlan: 35, mitel: 30 }, comp: { medusa: -50 }, karma: -45, killIntent: 30 },
          news: '大漠血戰！古河聯手神秘煉藥師突襲蛇人聖城，雙方死傷慘重！'
        }
      ]
    },
    {
      id: 'ch4_yunlan',
      index: 4,
      title: '第四卷・雲嵐之巔：三年之約與佛怒火蓮',
      reqRealm: 4,
      location: '雲嵐山・宗門廣場',
      desc: '三年期滿！萬眾矚目下你踏上雲嵐宗石階。納蘭嫣然已臻大鬥師巔峰，大長老雲稜暗中佈下雲煙覆日陣，後山更潛伏著勾結魂殿的鬥宗老祖雲山！一念之間，加瑪帝國的未來將徹底改寫。',
      choices: [
        {
          id: 'c4_crush',
          title: '【血洗雲嵐】當場擊敗納蘭嫣然，怒擲「佛怒火蓮」硬撼雲山！',
          hint: '免費領悟自創天階鬥技【佛怒火蓮】！名望+120、蕭家聲望+50，但魂殿仇恨+35，需遠走黑角域避鋒芒。',
          flag: { yunlanRoute: 'destroy' },
          fx: { skill: 'fennu', fame: 120, qi: 9500, hunHate: 35, fac: { xiao: 50, yunlan: -80 }, comp: { xuner: 20 } },
          news: '驚世一戰！雙色火蓮炸毀雲嵐宗半座山頭，鬥宗雲山竟然負傷！'
        },
        {
          id: 'c4_yunyun',
          title: '【情定宗主】揭穿雲山勾結魂殿陰謀，助雲韻重掌雲嵐宗！',
          hint: '若雲韻好感高將觸發隱藏分歧！和平收編雲嵐宗勢力，雲韻好感+50、雲嵐聲望+80、魂殿仇恨+40。',
          flag: { yunlanRoute: 'reform' },
          fx: { comp: { yunyun: 50 }, fac: { yunlan: 80, xiao: 35 }, fame: 110, hunHate: 40, gold: 18000, qi: 8000 },
          news: '歷史改寫！雲嵐宗內亂平息，雲韻宣佈與蕭家停戰結盟，聯手抗擊魂殿！'
        },
        {
          id: 'c4_dark',
          title: '【入魔奪魂】趁魂殿鶩護法現身，反手設局吞噬其靈魂本源！',
          hint: '靈魂力暴漲+220、心魔+25、殺氣+45、魂殿仇恨+60，開啟「以魔制魔線」！',
          flag: { yunlanRoute: 'devour_hun' },
          fx: { soul: 220, qi: 16000, mindDemon: 25, killIntent: 45, hunHate: 60, karma: -40 },
          news: '毛骨悚然！魂殿鶩護法竟在雲嵐山反遭生吞靈魂，全服玩家直呼這人比魂殿還狠！'
        }
      ]
    },
    {
      id: 'ch5_jianan',
      index: 5,
      title: '第五卷・迦南學院：黑角域與天焚煉氣塔',
      reqRealm: 5,
      location: '黑角域・迦南學院內院地底岩漿',
      desc: '你進入強者雲集的迦南學院內院，創立勢力並在天焚煉氣塔修煉。今日塔底封印碎裂，異火榜第十四的「隕落心炎」化作無形火蟒破封而出！韓楓勾結黑角域諸多鬥皇強攻學院，千鈞一髮！',
      choices: [
        {
          id: 'c5_flame',
          title: '【死戰奪火】孤身跳入岩漿深處，以焚訣強行吞噬「隕落心炎」！',
          hint: '獲得修煉神火【隕落心炎】（修煉速度暴增+90%），迦南學院聲望+60、薰兒好感+25，但心魔+15。',
          flag: { jiananRoute: 'take_yunluo' },
          fx: { flame: 'yunluo', fac: { jianan: 60 }, comp: { xuner: 25 }, qi: 32000, mindDemon: 15, fame: 160 },
          news: '天焚煉氣塔劇震！【隕落心炎】被強行煉化，黑角域藥皇韓楓鎩羽而歸！'
        },
        {
          id: 'c5_hanfeng',
          title: '【斬殺叛徒】先聯手蘇千大長老擊殺藥皇韓楓，奪取「海心焰」與焚訣後半卷！',
          hint: '獲得【海心焰】、藥老親密度大增+40、金幣+45000、靈藥+50，清理師門叛徒！',
          flag: { jiananRoute: 'kill_hanfeng' },
          fx: { flame: 'haixin', yaolao: 40, gold: 45000, herbs: 50, fac: { jianan: 70 }, fame: 180 },
          news: '大快人心！欺師滅祖的藥皇韓楓伏誅，海心焰與半卷焚訣重歸正統！'
        },
        {
          id: 'c5_blackking',
          title: '【黑角稱帝】趁學院與韓楓血拚，揮軍收編黑角域血宗與魔炎谷！',
          hint: '建立黑角域暗黑霸權！金幣+90000、魔核+40、殺氣+40，開啟「黑角霸主線」。',
          flag: { jiananRoute: 'black_overlord' },
          fx: { gold: 90000, cores: 40, killIntent: 40, karma: -50, fame: 150, qi: 36000 },
          news: '黑角域變天！無主之地誕生新霸主，連迦南學院長老也不敢輕易招惹！'
        }
      ]
    },
    {
      id: 'ch6_zhongzhou',
      index: 6,
      title: '第六卷・中州丹會：營救藥老與三千焱炎火',
      reqRealm: 7,
      location: '中州聖丹城・丹塔星域',
      desc: '橫渡空間蟲洞踏入中州！此刻丹塔十年一度的「中州丹會」正舉行決賽，獎品竟是星空不死火——「三千焱炎火」。同時暗探傳回急報：藥老被魂殿關押在亡魂山脈分殿，即將被抽乾本源！',
      choices: [
        {
          id: 'c6_danta',
          title: '【奪冠救師】在丹會力壓曹穎與慕骨老人奪冠，收服「三千焱炎火」後直搗魂殿！',
          hint: '獲得【三千焱炎火】、煉藥品階+2、丹塔聲望+80、藥老成功獲救並突破半聖！',
          flag: { zhongzhouRoute: 'champion_rescue' },
          fx: { flame: 'sanqian', alchemyUp: 2, fac: { danta: 80 }, yaolao: 50, qi: 140000, fame: 300, hunHate: 50 },
          news: '中州沸騰！新科丹會冠軍獨吞【三千焱炎火】，隨即殺穿亡魂山脈救出藥尊者！'
        },
        {
          id: 'c6_guzu',
          title: '【赴約古界】先赴古族成人禮與天墓試煉，接受先祖蕭玄換血傳承！',
          hint: '血脈覺醒！修為暴增+260000、古族聲望+85、薰兒好感+55、肉身與靈魂大幅躍升。',
          flag: { zhongzhouRoute: 'ancient_blood' },
          fx: { qi: 260000, soul: 380, body: 320, fac: { gu: 85, xiao: 80 }, comp: { xuner: 55 }, fame: 280 },
          news: '古界震動！蕭族帝血重燃，天墓能量風暴席捲半個中州！'
        },
        {
          id: 'c6_join_hun',
          title: '【驚天反轉】假意投靠魂殿換取「虛無吞炎」子火與九品丹藥，實則圖謀魂天帝！',
          hint: '高風險魔道分歧！獲得【骨靈冷火】/魔功資源、殺氣+60、心魔+30，將解鎖「魂殿魔尊」隱藏結局線！',
          flag: { zhongzhouRoute: 'infiltrate_hun' },
          fx: { flame: 'guling', qi: 300000, gold: 180000, killIntent: 60, mindDemon: 30, karma: -80, hunHate: -40 },
          news: '全大陸譁然！傳聞那位絕世天驕竟現身魂殿總壇，正道聯盟一片恐慌！'
        }
      ]
    },
    {
      id: 'ch7_finale',
      index: 7,
      title: '終卷・古帝洞府：雙帝之戰與世界線終局',
      reqRealm: 9,
      location: '迦南學院地底・陀舍古帝洞府',
      desc: '陀舍古帝洞府現世！魂天帝謀劃千年，已吞噬無數生靈氣血、奪得帝品雛丹率先踏足【鬥帝】之境，整個鬥氣大陸陷入血海劫難！你一路走來的每一個選擇、每一朵異火、每一位紅顏與勢力，都在此刻匯聚成最終命運……',
      choices: [
        {
          id: 'c7_yandi',
          title: '【以火證道・炎帝降臨】集結諸多異火接受古帝傳承，決戰魂天帝拯救蒼生！',
          hint: '衝擊【鬥帝】境界，開啟「炎帝正史 / 雙美同途 / 萬火歸宗」終極結局！',
          flag: { finaleChoice: 'yandi' },
          fx: { qi: 1200000, fame: 1000, karma: 100 },
          triggersEnding: true,
          news: '天地變色！二十三道異火貫穿蒼穹，新任【炎帝】誕生，雙帝之戰震撼大千！'
        },
        {
          id: 'c7_demon',
          title: '【吞天噬帝・獨尊大千】趁魂天帝與古元兩敗俱傷，強吞帝品雛丹與虛無吞炎！',
          hint: '無視正邪束縛，以無上霸道登頂鬥氣大陸唯一主宰，開啟「噬帝魔尊」結局！',
          flag: { finaleChoice: 'demon_emperor' },
          fx: { qi: 1500000, killIntent: 100, karma: -100, fame: 900 },
          triggersEnding: true,
          news: '大劫降臨！一位凌駕正邪之上的無上魔帝吞盡源氣，遠古八族盡皆俯首！'
        },
        {
          id: 'c7_wander',
          title: '【破界飛昇・逍遙大千】攜摯愛紅顏與藥老破開位面通道，踏入無盡火域與大千世界！',
          hint: '不戀權位，以圓滿道心攜紅顏飛昇大千世界，開啟「逍遙火帝」結局！',
          flag: { finaleChoice: 'ascend' },
          fx: { qi: 1000000, mindDemon: -100, luck: 50, fame: 800 },
          triggersEnding: true,
          news: '天幕裂開！一代傳奇攜摯愛破空而去，留下無盡傳說流傳萬載！'
        }
      ]
    }
  ];

  // ===================================================================
  // 多條支線任務（可重複或階段推進，豐富玩法與變量聯動）
  // ===================================================================
  const SIDE_QUESTS = [
    {
      id: 'sq_alchemy_exam',
      name: '煉藥師公會品階考核',
      category: '丹道支線',
      desc: '前往加瑪帝國／中州煉藥師公會參加實戰煉丹考核，提升品階可解鎖高階丹藥與高額賣丹收益。',
      reqText: '靈魂力達標＋靈藥 8 株',
      actionLabel: '參加品階考核',
      cooldownDays: 2
    },
    {
      id: 'sq_xiao_trade',
      name: '蕭家坊市與米特爾商路',
      category: '勢力經營',
      desc: '調度療傷藥與築基靈液供應坊市，打壓加列家惡意競爭，穩定賺取金幣與蕭家聲望。',
      reqText: '消耗體力 15',
      actionLabel: '巡查坊市經營',
      cooldownDays: 1
    },
    {
      id: 'sq_black_bounty',
      name: '黑角域暗網懸賞獵殺',
      category: '戰鬥支線',
      desc: '接取暗網高危懸賞，獵殺血宗散修或通緝假人玩家，贏取海量魔核與高階殘圖（會增加殺氣）。',
      reqText: '消耗體力 25',
      actionLabel: '出擊獵殺懸賞',
      cooldownDays: 1
    },
    {
      id: 'sq_companion_date',
      name: '紅顏知己秘境同遊',
      category: '情緣支線',
      desc: '邀約薰兒、彩鱗、小醫仙或雲韻同遊星隕閣／青山溫泉，大幅提升好感並驅散心魔。',
      reqText: '消耗金幣 500＋體力 10',
      actionLabel: '前往秘境邀約',
      cooldownDays: 2
    },
    {
      id: 'sq_flame_map',
      name: '搜尋淨蓮妖火殘圖與古墓遺址',
      category: '奇遇探索',
      desc: '消耗氣運與體力探索上古遺跡，有機會挖出異火殘圖、功法殘頁，但也可能驚動魂殿暗探！',
      reqText: '消耗體力 20',
      actionLabel: '深入古墓探索',
      cooldownDays: 1
    }
  ];

  // ===================================================================
  // 30+ 動態突發劇情池（依變量條件動態觸發，每個事件都有蝴蝶效應選擇）
  // ===================================================================
  const SUDDEN_EVENTS = [
    {
      id: 'ev_auction_leak',
      title: '【突發奇遇】坊市地攤驚現殘破古鼎！',
      tag: '撿漏',
      cond: (s) => s.gold >= 300,
      text: '你在烏坦城偏僻地攤發現一塊焦黑鐵片，藥老突然傳音激動大喊：「小子快買下來！那是上古異火殘圖的一角！」攤主開價 400 金幣，身旁一名假人老黃牛也盯上了它。',
      choices: [
        { label: '立刻加價 600 金幣搶先買下', fx: { gold: -600, flameMaps: 1, luck: 4 }, res: '你果斷出手搶下殘圖，身旁老黃牛氣得在世界頻道連發十條酸文！' },
        { label: '裝作不懂行砍價到 250 金幣', fx: { gold: -250, flameMaps: 1, fame: 5 }, riskLuck: 35, failFx: { gold: 0, luck: -2 }, res: '你老練砍價成功撿漏！', failRes: '結果被旁邊的假人「丹塔老黃牛」當場截胡買走！' },
        { label: '暗中跟蹤攤主想黑吃黑', fx: { flameMaps: 1, killIntent: 15, karma: -18 }, res: '你在小巷震暈攤主奪得殘圖，但殺氣上漲，已被人暗中記下長相。' }
      ]
    },
    {
      id: 'ev_hun_ambush',
      title: '【突發危機】魂殿鐵護法夜襲！',
      tag: '魂殿追殺',
      cond: (s) => s.hunHate >= 20 || s.realm >= 3,
      text: '深夜黑霧籠罩洞府，數條漆黑鎖魂鏈破空而來！「桀桀桀，身上竟有上古靈魂體與異火氣息，跟本護法走一趟吧！」',
      choices: [
        { label: '催動全部異火與鬥技硬撼反殺！', fx: { qi: 1200, soul: 28, hunHate: 15, fame: 40, stamina: -25 }, res: '火光沖天！你重創魂殿護法逼退黑霧，戰意激昂，修為反增！' },
        { label: '引爆兩顆高階丹藥製造煙霧遁走', fx: { herbs: -6, gold: -600, mindDemon: -5 }, res: '你果斷棄財保命，憑藉身法甩開魂殿追兵。' },
        { label: '以靈魂密語試探與魂殿暗中交易', fx: { gold: 3500, hunHate: -20, karma: -30, mindDemon: 12 }, res: '你獻上幾株珍稀靈魂草換得暫時停戰，但心魔暗生。' }
      ]
    },
    {
      id: 'ev_bot_raid',
      title: '【突發挑釁】全服紅名假人強搶你的靈脈！',
      tag: '假人PVP',
      cond: (s) => s.day >= 2,
      text: '一名紅名玩家帶著幾個跟班殺到你正在吐納的靈脈礦點，公頻嘲諷：「這條靈脈我們公會包場了，識相的留下一半魔核滾蛋！」',
      choices: [
        { label: '當場教他做人！奪他儲物戒！', fx: { cores: 4, gold: 1200, fame: 25, killIntent: 10, stamina: -15 }, res: '三招將紅名假人轟飛！他在世界頻道破防大罵你開掛！' },
        { label: '假裝服軟，暗中下毒丹坑他們一波', fx: { herbs: -3, gold: 2200, cores: 3, karma: -12 }, res: '半柱香後整隊紅名口吐白沫倒地，你笑納全部戰利品。' },
        { label: '暫避鋒芒，轉去私訊高榜大佬借刀殺人', fx: { gold: -300, fame: 10, luck: 4 }, res: '榜一大哥為了面子直接幫你把那群紅名清出場！' }
      ]
    },
    {
      id: 'ev_flame_riot',
      title: '【突發異變】體內異火暴動反噬！',
      tag: '異火風險',
      cond: (s) => s.flames.length >= 1,
      text: '修煉途中，體內異火突然失去控制，狂暴火毒沿著經脈直衝靈台！若不立刻處置，輕則修為倒退，重則走火入魔！',
      choices: [
        { label: '咬牙以焚訣強行煉化這股狂暴火能', fx: { qi: 2200, flameSync: 10, mindDemon: 12, stamina: -20 }, res: '經脈雖灼痛無比，但成功轉化為精純鬥氣，異火融合度大增！' },
        { label: '立刻吞服護脈靈藥冰鎮丹田', fx: { herbs: -5, mindDemon: -15, flameSync: 4 }, res: '火毒平息，心神反而比之前更為澄澈。' },
        { label: '求助藥老消耗靈魂力協助鎮壓', fx: { yaolao: -5, soul: 18, mindDemon: -10 }, res: '藥老出手化解危局，雖略顯疲態，但傳授了你幾句控火口訣。' }
      ]
    },
    {
      id: 'ev_dark_trap',
      title: '【暗網釣魚局】論壇熱帖爆料「免費鬥宗遺府」',
      tag: '假人陰謀',
      cond: (s) => s.day >= 3,
      text: '暗網傳音論壇突然瘋傳一座標，號稱有「無人看守的鬥宗古墓」，發帖假人還熱情私訊拉你組隊分寶。但你感覺帖子裡細節太過完美……',
      choices: [
        { label: '將計就計！提前佈陣反殺埋伏的假人團隊', fx: { gold: 3200, cores: 6, fame: 35, luck: 5, stamina: -20 }, res: '果然是黑角域釣魚局！你反手一網打盡，全服論壇瘋傳你的智計！' },
        { label: '直接赴約搏一把富貴險中求', fx: { gold: 4500, flameMaps: 1, stamina: -30 }, riskLuck: 45, failFx: { gold: -1200, stamina: -30, mindDemon: 10 }, res: '竟真被你搶先摸走主殿寶箱脫身！', failRes: '中了假人埋伏，損失一筆盤纏才狼狽逃出！' },
        { label: '在論壇公開拆穿騙局賺取全服聲望', fx: { fame: 30, karma: 15, luck: 3 }, res: '無數萌新感謝你救命之恩，你的俠義名望直線上升！' }
      ]
    },
    {
      id: 'ev_mind_demon',
      title: '【心魔劫】往事幻象侵蝕道心！',
      tag: '心魔突發',
      cond: (s) => s.mindDemon >= 35,
      text: '閉關時四周景象扭曲，退婚之辱、昔日強敵與無數嘲笑聲在耳邊迴盪——心魔趁虛而入！',
      choices: [
        { label: '怒喝「莫欺少年窮」，以雷霆意志斬碎幻象', fx: { mindDemon: -28, soul: 25, qi: 800 }, res: '道心通透！你一劍斬破心魔，靈魂境界隱隱提升！' },
        { label: '順從殺意接納魔念，換取短暫暴漲力量', fx: { qi: 3200, killIntent: 25, mindDemon: 15, karma: -25 }, res: '漆黑鬥氣暴湧而出，修為暴漲，但雙眸已泛起一絲血紅……' }
      ]
    },
    {
      id: 'ev_spirit_tide',
      title: '【天地異象】中州靈氣潮汐席捲大陸！',
      tag: '靈氣爆發',
      cond: () => true,
      text: '天穹浮現七彩霞光，天地鬥氣濃度驟增三倍！全服百名修士紛紛盤膝搶吸靈氣。',
      choices: [
        { label: '全力運轉焚訣搶奪十里靈氣漩渦', fx: { qi: 1800, stamina: -15, fame: 15 }, res: '你搶佔靈氣眼，修為一日千里，引來旁邊數名假人眼紅！' },
        { label: '趁靈氣濃郁連夜開爐煉藥', fx: { herbs: 10, soul: 20, gold: 900 }, res: '靈氣入爐成丹率大增，收穫滿滿！' }
      ]
    },
    {
      id: 'ev_xuner_letter',
      title: '【紅顏傳書】蕭薰兒託人送來古族秘訊',
      tag: '情緣事件',
      cond: (s) => s.companions.xuner >= 10,
      text: '一隻金光靈雀飛入窗台，帶來薰兒的貼身玉簡：「哥哥／道友近來可好？古族內近日暗流湧動，這些聚靈藥材與鬥技心得請務必收下。」',
      choices: [
        { label: '回信傾訴衷腸，約定中州重逢', fx: { comp: { xuner: 18 }, herbs: 8, qi: 900, mindDemon: -12 }, res: '薰兒回訊含笑，你的道心倍感溫暖堅定。' },
        { label: '詢問古族天墓與金帝焚天炎線索', fx: { comp: { xuner: 8 }, fac: { gu: 15 }, soul: 25, luck: 5 }, res: '薰兒詳告了古族秘辛，你對未來布局更有把握。' }
      ]
    },
    {
      id: 'ev_medusa_duel',
      title: '【女王切磋】美杜莎彩鱗邀你一戰！',
      tag: '紅顏戰鬥',
      cond: (s) => s.realm >= 3,
      text: '紫金長裙翻飛，美杜莎冷眸鎖定你：「少整天只會躲著煉丹，接本王三招，贏了這枚五階魔核歸你！」',
      choices: [
        { label: '正面硬接女王三招，展現氣魄！', fx: { comp: { medusa: 20 }, cores: 4, body: 35, stamina: -20 }, res: '你雖氣血翻騰卻寸步不退，彩鱗嘴角竟罕見勾起一抹讚許弧度。' },
        { label: '以融靈丹與溫言安撫女王暴戾火氣', fx: { comp: { medusa: 15 }, herbs: -4, mindDemon: -10, qi: 1000 }, res: '彩鱗哼了一聲收下丹藥，態度柔和了不少。' }
      ]
    },
    {
      id: 'ev_mysterious_merchant',
      title: '【神秘游商】黑袍老者兜售來歷不明的古盒',
      tag: '商機賭運',
      cond: (s) => s.gold >= 800,
      text: '黑袍老者低聲道：「這裡有三件從空間裂縫撈出的古物，1000 金幣盲抽一次，開出天階殘頁或異火精粹概不退換！」',
      choices: [
        { label: '豪賭一把！花 1000 金幣開盲盒', fx: { gold: -1000, flameMaps: 1, cores: 5, luck: 6 }, riskLuck: 42, failFx: { gold: -1000, herbs: 3 }, res: '歐氣爆發！盒中竟藏著異火殘圖與五枚高階魔核！', failRes: '只開出幾株普通止血草，老者早已腳底抹油溜了……' },
        { label: '用靈魂感知偷偷掃描再決定', fx: { soul: 10, gold: -500, herbs: 14 }, res: '你精準挑出藥力最足的盒子，小賺一筆！' }
      ]
    },
    {
      id: 'ev_bounty_notice',
      title: '【全服通緝】殺氣過重引發正道懸賞！',
      tag: '蝴蝶後果',
      cond: (s) => s.killIntent >= 40,
      text: '由於你近期行事狠辣，三名自稱正義使者的假人高戰聯手在論壇懸賞你的人頭，城門口貼滿了你的畫像！',
      choices: [
        { label: '霸氣殺上門去，把懸賞榜直接燒成灰！', fx: { fame: 55, killIntent: 15, gold: 2800, cores: 4, stamina: -20 }, res: '你以雷霆手段震懾全服，無人再敢輕易接你的懸賞！' },
        { label: '花錢找米特爾商會擺平風波洗白名聲', fx: { gold: -1500, killIntent: -25, karma: 15, fac: { mitel: 10 } }, res: '鈔能力生效，懸賞令一夜之間全數撤下。' }
      ]
    },
    {
      id: 'ev_ancient_ruin',
      title: '【上古丹室】秘境崩塌前發現殘存丹雷！',
      tag: '高階奇遇',
      cond: (s) => s.realm >= 4,
      text: '你在峽谷縫隙發現一座遠古煉藥師遺留的丹室，半空懸浮著一枚引動紫色丹雷的殘缺七品丹！',
      choices: [
        { label: '以肉身硬抗丹雷強行收丹！', fx: { body: 45, soul: 35, pill: { pozongdan: 1 }, stamina: -25 }, res: '雷光洗禮肉身，你成功收下珍稀破宗靈丹！' },
        { label: '只臨摹丹室壁畫上的控火古陣', fx: { soul: 55, alchemyXp: 35, luck: 5 }, res: '你悟透古陣精髓，煉藥造詣突飛猛進！' }
      ]
    }
  ];

  // ===================================================================
  // 10+ 種蝴蝶效應多重結局判定
  // ===================================================================
  function evaluateEnding(s) {
    const fin = s.flags.finaleChoice;
    if (fin === 'demon_emperor' || (s.killIntent >= 85 && s.karma <= -60)) {
      return {
        id: 'end_demon_emperor',
        title: '【隱藏結局・噬帝魔尊】',
        subtitle: '順我者昌，逆我者煉成魂丹！',
        desc: '你走出了一條比魂天帝更瘋狂的霸道之路。吞噬虛無吞炎與帝品雛丹後，遠古八族震顫臣服，你以無上殺伐鎮壓整個鬥氣大陸，世界頻道百名玩家齊刷「跪求魔帝饒命」！'
      };
    }
    if (s.flags.zhongzhouRoute === 'infiltrate_hun' && s.hunHate <= 10) {
      return {
        id: 'end_hun_master',
        title: '【暗黑結局・魂殿新主】',
        subtitle: '深入虎穴，反客為主執掌魂族',
        desc: '誰也沒想到你潛入魂殿並非權宜之計，而是徹底架空魂天帝、整合魂族與中州暗網，成為幕後操縱整個大陸命運的無冕之皇。'
      };
    }
    if (s.companions.xuner >= 65 && s.companions.medusa >= 65) {
      return {
        id: 'end_dual_queen',
        title: '【完美結局・雙美同途・無盡炎帝】',
        subtitle: '左手古族千金，右手蛇人女王，萬火朝宗',
        desc: '你在雙帝之戰中以焚訣融匯萬火封印魂天帝，更在一路風雨中贏得薰兒與彩鱗的生死相隨！加瑪帝國、迦南學院與古族共尊你為萬古炎帝，攜雙美開闢無盡火域！'
      };
    }
    if (s.flags.yunlanRoute === 'reform' && s.companions.yunyun >= 60) {
      return {
        id: 'end_yunlan_peace',
        title: '【改命結局・雲嵐同盟・風火共主】',
        subtitle: '化解宿怨，以雲嵐與蕭家為基統一西北',
        desc: '你的蝴蝶效應徹底改寫了原著悲劇！雲嵐宗未曾覆滅，反與蕭家結成鐵血同盟，你與雲韻攜手平定魂殿之亂，成為鬥氣大陸最受敬仰的傳奇宗主。'
      };
    }
    if (s.alchemyRank >= 7) {
      return {
        id: 'end_alchemy_god',
        title: '【傳奇結局・九品丹帝】',
        subtitle: '一丹定乾坤，全大陸強者皆欠你人情',
        desc: '你不靠蠻力，而憑登峰造極的煉藥之術登頂丹塔之巔。雙帝之戰前夕，你煉出絕世帝丹號令天下鬥聖，成為萬古第一丹帝！'
      };
    }
    if (s.flags.jiananRoute === 'black_overlord' || s.gold >= 300000) {
      return {
        id: 'end_tycoon',
        title: '【商道結局・大千財神・黑角霸主】',
        subtitle: '異火能買，鬥聖能雇，鈔能力就是最強鬥技',
        desc: '你從烏坦城一路把生意做到中州拍賣行與黑角域，壟斷全大陸九成丹藥與異火殘圖，連魂殿護法都被你用天價金幣收編當保安！'
      };
    }
    if (fin === 'ascend') {
      return {
        id: 'end_ascend',
        title: '【逍遙結局・破界飛昇大千世界】',
        subtitle: '不戀凡塵帝位，笑看風雲踏破位面',
        desc: '在平息古帝洞府風波後，你婉拒了統御大陸的權柄，與藥老及紅顏知己撕裂位面晶壁，飛昇前往更浩瀚的大千世界開啟全新篇章！'
      };
    }
    return {
      id: 'end_yandi_canon',
      title: '【正史結局・焚天炎帝】',
      subtitle: '三十年河東，三十年河西，莫欺少年窮！',
      desc: '從烏坦城三段鬥之氣的沒落少年，一路吞噬異火、斬破荊棘，終成萬年來第一位突破【鬥帝】的絕世炎帝！你以異火封印魂天帝，名號永載鬥氣大陸史冊！'
    };
  }

  return {
    REALMS,
    ALCHEMY_RANKS,
    FLAMES,
    SKILLS,
    PILLS,
    FACTIONS,
    COMPANIONS,
    MAIN_CHAPTERS,
    SIDE_QUESTS,
    SUDDEN_EVENTS,
    evaluateEnding
  };
})();
