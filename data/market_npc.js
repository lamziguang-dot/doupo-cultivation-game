/* =====================================================================
   模組化資料庫：
   1. 獨立 JSON 陣列格式：主線突破奇遇 & 60 秒隨機奇遇腳本
   2. 坊市商城（丹藥坊 / 功法鬥技閣 / 異寶與藥鼎，含限購與境界解鎖）
   3. 四大經典 NPC（藥老、蕭薰兒、美杜莎彩鱗、小醫仙）語錄庫與好感階段福利
   ===================================================================== */
window.DOUPO_EXT_DATA = (() => {
  // 1. 獨立 JSON 結構：掛機 60 秒 20% 機率彈出之古卷軸隨機奇遇（方便日後直接擴充）
  const RANDOM_ADVENTURES = [
    {
      id: 'adv_black_auction',
      title: '黑角域暗市・古樸青銅殘片撿漏',
      region: '黑角域拍賣會',
      desc: '你在黑角域雜貨拍賣席角落，察覺一塊沾滿塵土的玄鐵殘片隱隱共鳴體內鬥氣，似乎暗藏異火殘圖或地階鬥技線索！',
      choices: [
        { label: '果斷出價 300 金幣拍下殘片', costGold: 300, fx: { flameMaps: 1, soul: 18, fame: 12 }, res: '擦去塵土後竟浮現上古異火地圖紋路，獲得【異火殘圖 ×1】與靈魂力 +18！' },
        { label: '以靈魂力暗中拓印其上的鬥技秘紋', fx: { qi: 450, soul: 24 }, res: '雖未花錢買下，但成功臨摹出一絲地階發勁訣竅，修為 +450、靈魂 +24！' },
        { label: '轉手將情報賣給身旁的米特爾商販', fx: { gold: 520, fame: 5 }, res: '商販大喜付給你 520 金幣情報費，穩賺不賠！' }
      ]
    },
    {
      id: 'adv_hun_guard',
      title: '黑霧逼近・遭遇魂殿外圍護法',
      region: '加瑪邊境峽谷',
      desc: '幽冷黑霧自山谷湧出，一名身披漆黑斗篷的魂殿護法盯上了你身上的靈魂氣息，鎖魂鏈發出刺耳錚鳴！',
      choices: [
        { label: '催動鬥氣正面破陣反擊！', fx: { qi: 680, cores: 2, fame: 25, hunHate: 8 }, res: '你以凌厲鬥技震斷鎖魂鏈逼退護法，斬獲高階魔核 ×2 與聲望 +25！' },
        { label: '請藥老以靈魂威壓瞬間震懾遁走', fx: { soul: 28, yaolao: 6, mindDemon: -8 }, res: '九品大宗師一絲威壓令護法肝膽俱裂，你從容脫身且靈魂精進！' },
        { label: '擲出兩株誘魂靈草引開黑霧', costHerbs: 2, fx: { gold: 480, luck: 4 }, res: '趁護法分神之際順手摸走一袋遺落金幣與魔核！' }
      ]
    },
    {
      id: 'adv_beast_core',
      title: '密林雷鳴・發現高階魔獸遺骸',
      region: '魔獸山脈深谷',
      desc: '雷雨過後的山崖下躺著一頭剛與天敵同歸於盡的五階雷紋豹，胸口閃耀著精純的雷屬性魔核與數株紫靈草！',
      choices: [
        { label: '迅速剖取魔核與周邊所有靈藥', fx: { cores: 4, herbs: 8, qi: 320 }, res: '滿載而歸！收入魔核 ×4、靈藥草 ×8，並吸納殘餘雷鬥氣！' },
        { label: '就地引雷氣淬煉肉身經脈', fx: { body: 35, qi: 720, mindDemon: -6 }, res: '雷光洗髓伐毛，肉身強度 +35、修為暴增 +720！' }
      ]
    },
    {
      id: 'adv_scroll_ruin',
      title: '古碑現世・殘缺地階鬥技石刻',
      region: '塔戈爾古遺址',
      desc: '狂風捲走黃沙，露出一座半埋地底的遠古鬥宗石碑，碑面刻著若隱若現的地階鬥技運氣路線！',
      choices: [
        { label: '靜坐石碑前參悟半日', fx: { qi: 860, soul: 32, fame: 15 }, res: '靈台清明！修為大增 +860、靈魂力量 +32！' },
        { label: '撬下碑角鑲嵌的異火晶石', fx: { gold: 880, flameSync: 8, luck: 3 }, res: '獲得高純度火晶與異火融合度 +8%！' }
      ]
    },
    {
      id: 'adv_flame_whisper',
      title: '地脈灼熱・異火共鳴微光',
      region: '地底火脈裂隙',
      desc: '腳下岩縫突然竄起一縷淡青色火苗，令你丹田內的《焚訣》自主高速運轉起來！',
      choices: [
        { label: '引火入體淬煉鬥氣漩渦', fx: { qi: 950, flameSync: 10, mindDemon: 4 }, res: '火能奔騰！修為 +950、異火親和度 +10%！' },
        { label: '以玉瓶收集火靈精粹作煉丹火種', fx: { herbs: 10, alchemyXp: 35, soul: 18 }, res: '收穫靈藥 ×10 與煉藥經驗 +35！' }
      ]
    },
    {
      id: 'adv_elder_gift',
      title: '星夜偶遇・隱世煉藥宗師點撥',
      region: '中州古道茶寮',
      desc: '一名白髮老者見你指尖殘留丹香，笑問你對「魂力控火」與「丹雷凝紋」的體悟。',
      choices: [
        { label: '謙遜請教控火與破境心法', fx: { soul: 36, breakthrough: 10, fame: 18 }, res: '老者撫鬚讚許，賜你破境感悟（下次突破率 +10%）與靈魂 +36！' },
        { label: '贈老者一壇好酒換取古丹方殘頁', costGold: 200, fx: { alchemyXp: 55, pill: { juqisan: 1, humaidan: 1 } }, res: '老者大笑回贈【聚氣散】與【護脈丹】各一顆！' }
      ]
    }
  ];

  // 境界突破關鍵里程碑自動彈出名場面（不覆蓋既有主線，而是補充沉浸儀式感）
  const REALM_MILESTONES = {
    1: { title: '【破境名場面】凝氣成旋・正式踏入「鬥者」', desc: '九段鬥之氣化作金色氣旋在丹田緩緩旋轉！蕭家廣場上曾嘲笑你的族人無不瞠目結舌——三十年河東，三十年河西，今日方才開始！', fx: { fame: 25, gold: 400, soul: 15 } },
    2: { title: '【破境名場面】鬥氣外放・初成「鬥師」', desc: '你邁入魔獸山脈深處，鬥氣化作實質火焰繚繞周身！藥老在黑戒中哈哈大笑：「小子，這才算真正拿到闖蕩加瑪帝國的入場券！」', fx: { fame: 40, herbs: 10, cores: 2 } },
    3: { title: '【破境名場面】鬥氣鎧甲・晉升「大鬥師」', desc: '熾熱鬥氣於體表凝成璀璨火紋鎧甲！塔戈爾大沙漠地底的青蓮地心火正與你遙遙呼應，更廣闊的天地已在腳下展開！', fx: { fame: 65, flameMaps: 1, soul: 30 } },
    4: { title: '【破境名場面】鬥氣凝晶・解鎖「鬥靈」化翼', desc: '丹田氣旋凝結成晶，背後鬥氣雙翼初次舒展！你免費解鎖【紫雲鷹鬥氣雙翼】幻化外觀，從此御空而行！', unlockOutfit: 'b_02', fx: { fame: 90, gold: 1800 } },
    5: { title: '【破境名場面】鬥氣化翼・威震西北「鬥王」', desc: '一對璀璨火翼破雲而出！無論是雲嵐宗三年之約，還是黑角域諸多梟雄，皆不得不正視你這位年輕鬥王！', unlockOutfit: 'b_04', fx: { fame: 140, cores: 6, soul: 60 } },
    6: { title: '【破境名場面】調動天地元氣・登臨「鬥皇」', desc: '舉手投足間天地元氣呼嘯匯聚，迦南學院天焚煉氣塔與中州空間蟲洞已為你敞開大門！', unlockOutfit: 'b_10', fx: { fame: 220, flameMaps: 1, gold: 5000 } },
    7: { title: '【破境名場面】空間鎖定・一代宗師「鬥宗」', desc: '虛空在你掌心凝滯！你正式踏足中州強者行列，丹塔巨頭、遠古八族與魂殿天尊皆已將你的名字刻入密卷！', unlockOutfit: 'b_11', fx: { fame: 360, soul: 150, xianyu: 120 } }
  };

  // 2. 坊市商城（每 10 分鐘自動刷新 + 手動金幣刷新 + 限購 + 境界解鎖）
  const MARKET_ITEMS = [
    // 丹藥坊
    { id: 'mk_zhuji',    cat: 'pills',  name: '築基靈液',       minRealm: 0, price: 220,   limit: 5, bagType: 'pill', pillId: 'zhujiling',  desc: '收入納戒：服用增加修為 +220、體力 +20。' },
    { id: 'mk_juqi',     cat: 'pills',  name: '聚氣散',         minRealm: 0, price: 580,   limit: 3, bagType: 'pill', pillId: 'juqisan',    desc: '收入納戒：修為 +780，破境成功率 +12%。' },
    { id: 'mk_humai',    cat: 'pills',  name: '護脈丹',         minRealm: 1, price: 1100,  limit: 3, bagType: 'pill', pillId: 'humaidan',   desc: '收入納戒：大幅壓制心魔 -22 與異火反噬。' },
    { id: 'mk_huangji',  cat: 'pills',  name: '五品・皇極丹',   minRealm: 4, price: 7800,  limit: 2, bagType: 'pill', pillId: 'huangjidan', desc: '收入納戒：修為 +19,000、靈魂力 +45。' },
    { id: 'mk_pozong',   cat: 'pills',  name: '六品・破宗丹',   minRealm: 5, price: 22000, limit: 1, bagType: 'pill', pillId: 'pozongdan',  desc: '限購神丹：修為 +68,000、突破成功率 +30%！' },
    // 功法鬥技閣
    { id: 'mk_huang_qi', cat: 'skills', name: '黃階高級・裂石掌殘卷', minRealm: 0, price: 420,  limit: 2, bagType: 'buff', fx: { cultPerm: 0.08, powerPerm: 260 }, desc: '永久提升掛機速率 +8%、戰力 +260。' },
    { id: 'mk_xuan_qi',  cat: 'skills', name: '玄階高級・吹火掌秘本', minRealm: 1, price: 1450, limit: 2, bagType: 'buff', fx: { cultPerm: 0.14, powerPerm: 950 }, desc: '永久提升掛機速率 +14%、戰力 +950。' },
    { id: 'mk_fenjue',   cat: 'skills', name: '《焚決》地階演化殘卷', minRealm: 2, price: 3800, limit: 1, bagType: 'buff', fx: { fenjueUp: 1, cultPerm: 0.22 },   desc: '限購珍本：《焚決》等級 +1，修煉速率永久 +22%！' },
    { id: 'mk_di_skill', cat: 'skills', name: '地階中級・五輪離火法', minRealm: 4, price: 11500,limit: 1, bagType: 'buff', fx: { cultPerm: 0.30, powerPerm: 14000 }, desc: '限購地階：五火歸一，戰力 +14,000、修煉 +30%！' },
    { id: 'mk_tian_sk',  cat: 'skills', name: '天階低級・大天造化掌', minRealm: 6, price: 48000,limit: 1, bagType: 'buff', fx: { cultPerm: 0.48, powerPerm: 65000 }, desc: '限購天階：鎮壓全場，戰力 +65,000、修煉 +48%！' },
    // 異寶與藥鼎
    { id: 'mk_herbs',    cat: 'relics', name: '百年靈藥捆 ×10',       minRealm: 0, price: 320,   limit: 5, bagType: 'res',  fx: { herbs: 10 },        desc: '煉丹與贈送紅顏必備靈藥。' },
    { id: 'mk_cores',    cat: 'relics', name: '高階魔核匣 ×4',        minRealm: 1, price: 820,   limit: 3, bagType: 'res',  fx: { cores: 4 },         desc: '可用於煉丹、淬煉異火或餵食靈寵。' },
    { id: 'mk_flame_sh', cat: 'relics', name: '異火碎片（合成殘圖）', minRealm: 1, price: 980,   limit: 2, bagType: 'bag',  itemId: 'flame_shard',desc: '收入納戒：集齊 2 枚可立即合成【異火殘圖 ×1】！' },
    { id: 'mk_cauldron1',cat: 'relics', name: '黑魔鼎（天鼎榜第八）', minRealm: 2, price: 4600,  limit: 1, bagType: 'cauldron', cauldronId: 'heimo', bonus: 10, desc: '收入納戒並裝備：永久提升煉丹成功率 +10%、修煉 +12%！' },
    { id: 'mk_cauldron2',cat: 'relics', name: '萬獸鼎（天鼎榜第五）', minRealm: 5, price: 24000, limit: 1, bagType: 'cauldron', cauldronId: 'wanshou', bonus: 22, desc: '收入納戒並裝備：煉丹成功率 +22%、異火親和 +20%！' }
  ];

  // 3. 四大經典 NPC（藥老、蕭薰兒、美杜莎彩鱗、小醫仙）打字機對話語錄與每日福利
  const NPC_PROFILES = [
    {
      id: 'yaolao',
      name: '藥老（藥塵）',
      title: '九品煉藥大宗師・戒中師尊',
      img: 'assets/char_yaolao.jpg',
      color: '#38bdf8',
      dailyDesc: '戒指傳音指點：獲得「60 秒修煉速度 ×2」神效！',
      quotes: {
        0: [
          '「桀桀，小傢伙，三年修為倒退不過是老夫借了點鬥氣沉睡。如今老夫既已醒來，這鬥氣大陸便任你縱橫！」',
          '「修煉切忌急躁，心魔一起便容易走火入魔。有空多溫養靈魂，日後成為煉藥師才不愁資源。」'
        ],
        1: [
          '「不錯不錯，這份控火天賦比當年韓楓那逆徒強上百倍！今日老夫再傳你兩句《焚訣》吐納要義。」',
          '「異火雖狂暴，但只要準備好冰靈寒泉與護脈丹，再加上老夫替你壓陣，何懼反噬？」'
        ],
        2: [
          '「能收你為徒，是老夫此生最大的幸事。待有朝一日重塑肉身，咱們師徒便一起殺上魂殿！」',
          '「（欣慰大笑）你如今的靈魂造詣已隱隱觸及天境，連丹塔那幾個老傢伙見了都要汗顏！」'
        ]
      }
    },
    {
      id: 'xuner',
      name: '蕭薰兒（古薰兒）',
      title: '古族神女・金帝焚天炎傳人',
      img: 'assets/xuner_cg.jpg',
      color: '#34d399',
      dailyDesc: '古族私贈資源：每日領取金幣 +1200、靈藥 +8、仙玉 +40！',
      quotes: {
        0: [
          '「哥哥無論處於低谷還是巔峰，在薰兒心中始終是那個最耀眼的少年。」',
          '「烏坦城只是起點，這袋聚靈藥草請務必收下，別太勉強自己了。」'
        ],
        1: [
          '「（眸光溫柔）每次聽見你突破境界的傳音，薰兒都很開心……這是古族珍藏的修煉資源，請收好。」',
          '「雲嵐宗與魂殿都不是善類，若真遇到無法抵擋的危局，記得喚醒我留給你的金帝印記。」'
        ],
        2: [
          '「（青金火蓮綻放）無論將來古族長老如何阻攔，薰兒此生只認你一人。哪怕與天下為敵，我也會與你並肩而立！」',
          '「等雙帝之戰落幕，我們便一同去看遍大千世界的萬里星河，好不好？」'
        ]
      }
    },
    {
      id: 'medusa',
      name: '美杜莎女王（彩鱗）',
      title: '蛇人族女王・七彩吞天蟒',
      img: 'assets/char_medusa.jpg',
      color: '#f43f5e',
      dailyDesc: '女王戰魂賜福：每日領取高階魔核 +4、異火融合度 +6%！',
      quotes: {
        0: [
          '「哼，區區人族小子也敢直視本王？若非看在丹藥與異火的份上，你早已化作大漠枯骨！」',
          '「想讓本王刮目相看，就拿出足以震懾加瑪帝國的實力來！」'
        ],
        1: [
          '「你這小子倒有幾分骨氣，比古河那種虛偽之輩順眼多了。拿著這些魔核，別丟了本王護道的臉面。」',
          '「體內異火若再暴動，隨時喚本王前來替你鎮壓便是。」'
        ],
        2: [
          '「（冷豔眉眼微柔）這世間唯有你能讓本王卸下防備……誰敢傷你分毫，本王便率蛇人全族踏平其宗門！」',
          '「七彩吞天蟒與你氣息相連，無論去往中州還是古帝洞府，本王都會守在你身側。」'
        ]
      }
    },
    {
      id: 'yixian',
      name: '小醫仙',
      title: '先天厄難毒體・青山醫仙',
      img: 'assets/char_yixian.jpg',
      color: '#c084fc',
      dailyDesc: '醫仙安神調息：每日領取靈藥 +14 並清空心魔值！',
      quotes: {
        0: [
          '「在青山鎮採藥這麼久，只有你不會因為我的毒體而害怕疏遠我……」',
          '「這是我新配的清心藥包，修煉累了就歇一會兒吧。」'
        ],
        1: [
          '「你上次幫我壓制厄難毒體，我一直記在心裡。以後無論你去哪裡歷練，讓我替你照看丹藥與傷勢吧！」',
          '「（淺笑）採了好多珍稀藥草，全部留給你開爐煉丹！」'
        ],
        2: [
          '「厄難毒體曾是我一生的夢魘，可遇見你之後，它竟成了我守護你的力量。」',
          '「只要你在身邊，心魔與劇毒都再也無法傷到我們分毫。」'
        ]
      }
    },
    {
      id: 'yunyun',
      name: '雲韻（雲芝）',
      title: '雲嵐宗宗主・清冷劍尊',
      img: 'assets/char_yunyun.jpg',
      color: '#38bdf8',
      dailyDesc: '雲嵐青風劍意：每日領取金幣 +900、靈魂力 +35、心魔 -15！',
      quotes: {
        0: [
          '「魔獸山脈一別，沒想到你竟已成長至此……這份毅力，確實令人刮目相看。」',
          '「雲嵐宗與蕭家的紛爭，我只希望有朝一日能以和平收場。」'
        ],
        1: [
          '「（微蹙秀眉，輕聲嘆息）我雖身為一宗之主，有許多身不由己……但我從未真正想與你為敵。」',
          '「這道青風劍意留在你身邊護體，外出歷練時務必多加小心。」'
        ],
        2: [
          '「（眸光微柔）卸下雲嵐宗主重擔的那一刻，我只想以『雲芝』的身份，與你並肩看一場魔獸山脈的日出。」',
          '「無論前路還有多少強敵與宿命阻隔，這一次，我不再退縮。」'
        ]
      }
    }
  ];

  // 4. 境界對應之鬥氣大陸 6 大動態地域
  const REALM_REGIONS = [
    { minRealm: 0, maxRealm: 1, id: 'wutan',   name: '烏坦城・蕭家',     sky1: '#140c18', sky2: '#291522', particle: 'ember',   desc: '燈火初上，三段鬥之氣的少年起點' },
    { minRealm: 2, maxRealm: 3, id: 'beast',   name: '魔獸山脈',         sky1: '#071f1a', sky2: '#10342b', particle: 'firefly', desc: '古木參天，靈霧與魔獸低吼交織' },
    { minRealm: 4, maxRealm: 4, id: 'desert',  name: '塔戈爾大沙漠',     sky1: '#2e1406', sky2: '#54260c', particle: 'sand',    desc: '漫天黃沙，地底青蓮異火脈動' },
    { minRealm: 5, maxRealm: 5, id: 'yunlan',  name: '雲嵐宗山巔',       sky1: '#0b1d3a', sky2: '#1a365d', particle: 'cloud',   desc: '雲海翻湧，青鋒劍意直指蒼穹' },
    { minRealm: 6, maxRealm: 6, id: 'jianan',  name: '迦南學院內院',     sky1: '#1b0d29', sky2: '#2e1445', particle: 'heart',   desc: '天焚煉氣塔矗立，無形心炎奔騰' },
    { minRealm: 7, maxRealm: 11,id: 'zhongzhou',name:'中州丹塔／古界',   sky1: '#0a0d26', sky2: '#1b1d4a', particle: 'star',    desc: '星河倒懸，遠古八族與聖者雲集' }
  ];

  function getRegionByRealm(realm) {
    return REALM_REGIONS.find(r => realm >= r.minRealm && realm <= r.maxRealm) || REALM_REGIONS[0];
  }

  function getAffinityTier(val) {
    if (val >= 65) return { tier: 2, label: '生死之交', color: '#f5c451' };
    if (val >= 30) return { tier: 1, label: '信賴至深', color: '#34d399' };
    return { tier: 0, label: '初識結緣', color: '#38bdf8' };
  }

  return {
    RANDOM_ADVENTURES,
    REALM_MILESTONES,
    MARKET_ITEMS,
    NPC_PROFILES,
    REALM_REGIONS,
    getRegionByRealm,
    getAffinityTier
  };
})();
