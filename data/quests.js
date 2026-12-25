/* =====================================================================
   36 個變量驅動支線任務庫 + 7 大主線沉浸式多輪精細對白與宏偉 CG 綁定
   ===================================================================== */
window.DOUPO_QUESTS = (() => {
  // 每個主線章節對應的宏偉 CG 與多輪沉浸式對白腳本
  const CHAPTER_THEATER = {
    ch1_wutan: {
      cg: 'assets/cg_wutan_oath.jpg',
      bgTint: 'rgba(180, 50, 20, 0.25)',
      bgmTag: '🔥 宿命覺醒・烏坦城宗堂',
      script: [
        { speaker: '納蘭嫣然', title: '雲嵐宗少宗主', side: 'right', motion: 'slide_in', text: '「蕭家少爺，這枚三枚聚氣散是我師尊雲韻親手求來的。你我天資雲泥之別，今日這紙婚約，就此作罷吧！」' },
        { speaker: '蕭戰', title: '蕭家族長', side: 'left', motion: 'shock', effect: 'shake', text: '「納蘭小姐！退婚之事豈能如此當眾羞辱我蕭家顏面？！」' },
        { speaker: '古薰兒', title: '古族千金', side: 'left', motion: 'slide_in', effect: 'flash_gold', text: '「（低聲傳音）哥哥別怕，無論你做出何種決定，薰兒永遠站在你這邊。若真動手，古族影衛就在門外……」' },
        { speaker: '藥老（戒中傳音）', title: '九品大宗師殘魂', side: 'left', effect: 'aura_fire', text: '「桀桀，小娃娃，這女娃眼高於頂。你手指黑戒裡老夫已甦醒，今日是立誓雪恥，還是趁機狠狠敲她一筆，全憑你一念之間！」' },
        { speaker: '你（內心獨白）', title: '天命修士', side: 'left', motion: 'lunge', effect: 'flash_gold', text: '「全場長老與族人的目光如刀般刺來，指尖鬥氣微微灼燙——這一步的抉擇，將掀起撼動整個加瑪帝國的蝴蝶效應！」' }
      ]
    },
    ch2_beast: {
      cg: 'assets/xuner_cg.jpg',
      bgTint: 'rgba(16, 185, 129, 0.20)',
      bgmTag: '🌿 魔獸秘林・毒體與雲芝',
      script: [
        { speaker: '小醫仙', title: '青山鎮採藥女', text: '「這山谷裡藏著七彩毒經，狼頭傭兵團的穆力已經帶人堵在洞口了……你真的願意為我冒險嗎？」' },
        { speaker: '雲芝（雲韻）', title: '重傷神秘女強者', text: '「咳……紫晶翼獅王的封印壓制了我九成鬥氣。小傢伙，這枚海心甲與伴生紫晶源就在峭壁下，你究竟是救人，還是奪寶？」' },
        { speaker: '藥老', title: '戒中師尊', text: '「有趣！一邊是百年難遇的厄難毒體，一邊是加瑪帝國頂尖鬥皇強者。小子，你的選擇會決定日後雲嵐山巔是敵是友！」' }
      ]
    },
    ch3_desert: {
      cg: 'assets/cg_desert_flame.jpg',
      bgTint: 'rgba(16, 185, 129, 0.25)',
      bgmTag: '🌋 塔戈爾大沙漠・青蓮異火覺醒',
      script: [
        { speaker: '美杜莎（彩鱗）', title: '蛇人族女王', text: '「區區人族螻蟻，也敢窺伺本王用性命換來的【青蓮地心火】？！今日便讓岩漿埋葬你們！」' },
        { speaker: '冰皇・海波東', title: '昔日加瑪十大強者', text: '「小心！美杜莎正在借異火衝擊鬥宗，天雷一落便是最虛弱的一瞬——古河那老狐狸也已經殺進聖城了！」' },
        { speaker: '藥老', title: '九品大宗師', text: '「青蓮地心火近在咫尺！是要趁亂奪火、聯手美杜莎逆天改命，還是借古河之手漁翁得利？一念定乾坤！」' }
      ]
    },
    ch4_yunlan: {
      cg: 'assets/cg_dual_emperor.jpg',
      bgTint: 'rgba(234, 88, 12, 0.28)',
      bgmTag: '⚔️ 雲嵐之巔・三年之約',
      script: [
        { speaker: '納蘭嫣然', title: '雲嵐宗少宗主', text: '「三年已到，今日我便以雲嵐宗風之極・隕殺，驗證你當年在蕭家大廳許下的誓言！」' },
        { speaker: '雲山', title: '雲嵐宗鬥宗老祖', text: '「哼！贏了我徒孫便想全身而退？大長老雲稜，立刻啟動雲煙覆日陣，將此子永久留在雲嵐山！」' },
        { speaker: '雲韻', title: '雲嵐宗主', text: '「師尊住手！他……他曾於魔獸山脈救我性命！而且您體內那股詭異黑霧，分明是魂殿的氣息！」' },
        { speaker: '你（掌心雙色火蓮旋轉）', title: '焚訣傳人', text: '「雙色異火在掌心發出毀滅嘶鳴！今日雲嵐宗是血洗覆滅，還是助雲韻革新除奸，抑或反吞魂殿護法？！」' }
      ]
    },
    ch5_jianan: {
      cg: 'assets/cg_desert_flame.jpg',
      bgTint: 'rgba(139, 92, 246, 0.25)',
      bgmTag: '🔥 迦南學院・天焚煉氣塔暴動',
      script: [
        { speaker: '蘇千大長老', title: '迦南內院守護者', text: '「不好！地底岩漿封印徹底破碎，【隕落心炎】化形衝塔了！韓楓那個叛徒竟勾結黑角域五大鬥皇趁火打劫！」' },
        { speaker: '韓楓', title: '黑角域藥皇', text: '「師弟，把老師留給你的那半卷焚訣交出來！今日隕落心炎與迦南學院，全都是我的囊中之物！」' },
        { speaker: '古薰兒', title: '古族千金', text: '「（金帝焚天炎驟然燃起）敢傷我哥哥一根寒毛，我便讓整個黑角域化作焦土！」' }
      ]
    },
    ch6_zhongzhou: {
      cg: 'assets/xuner_cg.jpg',
      bgTint: 'rgba(56, 189, 248, 0.25)',
      bgmTag: '🌌 中州星域・丹會奪魁與救師',
      script: [
        { speaker: '玄空子', title: '丹塔三巨頭', text: '「本屆中州丹會決賽開啟！能降服星域中那頭【三千焱炎火】紫黑巨龍者，便是我丹塔新一代冠軍！」' },
        { speaker: '慕骨老人', title: '魂殿尊老', text: '「桀桀桀，你的好老師藥塵此刻正被鎖在亡魂山脈的鐵鏈上等死呢！你有膽子分心救他嗎？」' },
        { speaker: '古薰兒', title: '古族神女', text: '「哥哥，古族天墓即將開啟，先祖蕭玄的殘魂仍在等你……無論去丹塔、古界還是亡魂山，我都陪你同往！」' }
      ]
    },
    ch7_finale: {
      cg: 'assets/cg_dual_emperor.jpg',
      bgTint: 'rgba(245, 196, 81, 0.30)',
      bgmTag: '👑 雙帝之戰・萬火朝宗',
      script: [
        { speaker: '魂天帝', title: '魂族鬥帝', text: '「哈哈哈哈！千年謀劃今日終成！本帝已吞盡源氣成就【鬥帝】，整個鬥氣大陸皆為我魂族血食！」' },
        { speaker: '陀舍古帝殘影', title: '萬年前最後一位鬥帝', text: '「後輩，二十二道異火已在你體內共鳴。唯集齊萬火化作【帝炎】，方能與魂天帝一決生死！」' },
        { speaker: '古薰兒 & 彩鱗', title: '生死紅顏', text: '「這一戰，整個大陸百名天驕與我等皆為你護法！去吧，以炎帝之名，終結這場浩劫！」' }
      ]
    }
  };

  // ===================================================================
  // 36 個獨立不重複、由多項變量驅動解鎖與分歧的深度支線任務！
  // ===================================================================
  const VARIABLE_QUESTS = [
    // ---- 1. 家族與商戰線 (6 個) ----
    {
      id: 'vq_xiao_01', cat: '家族商戰', title: '烏坦城坊市暗戰・加列家下毒',
      cg: 'assets/cg_wutan_oath.jpg',
      reqText: '蕭家聲望 ≥ 20', check: (s) => s.factions.xiao >= 20,
      script: [
        { speaker: '蕭家大管事', title: '坊市總管', text: '「少爺不好了！加列奧買通了黑心藥師柳席，在我們坊市的回春散裡摻了麻痺毒草，大批客人都鬧上門了！」' },
        { speaker: '藥老', title: '戒中師尊', text: '「區區一品毒粉也敢班門弄斧？你大可當場以異火驗毒反將一軍，或直接殺去加列家搶空他們的藥庫！」' }
      ],
      choices: [
        { label: '當眾開爐重煉「極品療傷藥」反殺口碑', fx: { gold: 950, fame: 28, alchemyXp: 30, fac: { xiao: 18, mitel: 12 }, flag: { xiaoMarket: 'boom' } }, res: '蕭家坊市名聲大噪，加列家客流暴跌一半！' },
        { label: '夜襲柳席住所，開戰奪回所有藥材！', battle: { name: '一品藥師・柳席與護衛', powerMult: 0.72, realm: 1, rewardGold: 1350, rewardHerbs: 12, rewardCores: 3 }, fx: { killIntent: 10, fac: { xiao: 15 } }, res: '雷霆除害，繳獲大批珍稀藥材！' }
      ]
    },
    {
      id: 'vq_xiao_02', cat: '家族商戰', title: '米特爾雅妃密室私宴',
      cg: 'assets/cg_wutan_oath.jpg',
      reqText: '金幣 ≥ 800 或 米特爾聲望 ≥ 15', check: (s) => s.gold >= 800 || s.factions.mitel >= 15,
      script: [
        { speaker: '雅妃', title: '米特爾拍賣場首席', text: '「（掩唇輕笑）小弟弟手段真不簡單，這份『加瑪帝國頂級客戶黑名單』與 VIP 拍賣免佣金令牌，姐姐可以送你，不過你得答應幫我煉兩爐美顏聚靈液哦。」' }
      ],
      choices: [
        { label: '欣然接單，耗 6 株靈藥換取米特爾貴賓密約', costHerbs: 6, fx: { gold: 1800, xianyu: 60, fame: 22, fac: { mitel: 28 }, flag: { yafeiAlly: true } }, res: '雅妃大喜，直接奉上貴賓紅利 1800 金幣＋60 仙玉！' },
        { label: '反問拍賣行地下室那塊「殘破異火圖」下落', fx: { flameMaps: 1, gold: -500, fac: { mitel: 10 }, luck: 6 }, res: '雅妃驚訝你竟知曉秘辛，暗中將殘圖讓給了你！' }
      ]
    },
    {
      id: 'vq_xiao_03', cat: '家族商戰', title: '漠鐵傭兵團・沙之傭兵團圍剿',
      cg: 'assets/cg_desert_flame.jpg',
      reqText: '境界 ≥ 鬥師', check: (s) => s.realm >= 2,
      script: [
        { speaker: '蕭鼎 & 蕭厲', title: '漠鐵傭兵團長', text: '「三弟！沙之傭兵團羅布仗著蛇人族暗線，包圍了我們石漠城駐地，快幫二哥殺出一條血路！」' }
      ],
      choices: [
        { label: '正面拔尺迎戰沙之傭兵團長・羅布！', battle: { name: '沙之傭兵團長・羅布', powerMult: 0.85, realm: 2, rewardGold: 2400, rewardCores: 6, rewardHerbs: 10 }, fx: { fac: { xiao: 25 }, fame: 35 }, res: '沙之傭兵團徹底除名，石漠城從此歸蕭家掌控！' },
        { label: '先以大批靈丹補給團員，再佈陣反包圍', costGold: 800, fx: { fac: { xiao: 32 }, fame: 45, xianyu: 80, karma: 15 }, res: '零傷亡大勝，全城傭兵尊你為智勇雙全的少主！' }
      ]
    },
    {
      id: 'vq_xiao_04', cat: '家族商戰', title: '蕭戰失蹤之謎・魂殿黑袍密探',
      cg: 'assets/cg_wutan_oath.jpg',
      reqText: '已完成第2卷 且 蕭家聲望 ≥ 30', check: (s) => s.chapterIdx >= 2 && s.factions.xiao >= 30,
      script: [
        { speaker: '蕭家暗衛', title: '重傷密探', text: '「少爺！雲嵐宗與一名戴著鬼臉面具的魂殿黑袍人突襲了祖宅，族長為了守護【陀舍古帝玉】與他們拼死血戰後下落不明！」' }
      ],
      choices: [
        { label: '立刻追截魂殿外圍探子，逼問父親下落！', battle: { name: '魂殿外圍鬼面探子', powerMult: 0.92, realm: 3, rewardGold: 3200, rewardCores: 8 }, fx: { hunHate: 18, soul: 45, flag: { knowFatherClue: true } }, res: '從探子殘魂中讀出關鍵線索：父親竟被關押在魂族密牢！' },
        { label: '緊急轉移蕭家族人至米特爾與古族庇護所', fx: { gold: -1000, fac: { xiao: 35, gu: 15, mitel: 15 }, karma: 20, xianyu: 90 }, res: '成功保全蕭家全部血脈，薰兒暗中派古族影衛接應！' }
      ]
    },
    {
      id: 'vq_xiao_05', cat: '家族商戰', title: '加瑪帝國皇室・夭夜公主招攬',
      cg: 'assets/cg_wutan_oath.jpg',
      reqText: '名望 ≥ 80 且 境界 ≥ 大鬥師', check: (s) => s.fame >= 80 && s.realm >= 3,
      script: [
        { speaker: '夭夜公主', title: '加瑪皇室統帥', text: '「雲嵐宗勢大難制，皇室願封你為『護國供奉』，並開放帝國千年藥庫，條件是日後帝國有難時請你出手相助。」' }
      ],
      choices: [
        { label: '接受供奉之位，打開皇室千年藥庫！', fx: { herbs: 32, gold: 4500, fame: 40, fac: { mitel: 15, yunlan: -15 }, flag: { royalAlly: true } }, res: '海量珍藥入庫，加瑪皇室成為你最穩固的後盾！' },
        { label: '婉拒官職，只要求皇室公開支持「炎盟」成立', fx: { fame: 65, xianyu: 120, fac: { xiao: 25, danta: 10 }, luck: 8 }, res: '夭夜欽佩你的氣度，親頒皇室金印！' }
      ]
    },
    {
      id: 'vq_xiao_06', cat: '家族商戰', title: '炎盟建盟大典・西北第一勢力',
      cg: 'assets/cg_dual_emperor.jpg',
      reqText: '境界 ≥ 鬥王 且 名望 ≥ 180', check: (s) => s.realm >= 5 && s.fame >= 180,
      script: [
        { speaker: '海波東 & 法獁會長', title: '加瑪聯盟元老', text: '「煉藥師公會、米特爾家族、皇室與蛇人族皆已齊聚聖城！今日正式推舉你為【炎盟】盟主，執掌西北大陸！」' }
      ],
      choices: [
        { label: '登台接印，大宴全服百名道友！', fx: { gold: 16000, xianyu: 240, fame: 150, fac: { xiao: 40, mitel: 35, danta: 25 }, flag: { yanmengFounded: true } }, res: '【炎盟】正式成立！世界頻道 120 位道友齊刷「恭賀盟主」！' },
        { label: '設立「異火戰堂」，重金懸賞魂殿餘孽', fx: { cores: 18, soul: 90, hunHate: 25, killIntent: 15, xianyu: 180 }, res: '炎盟戰意沖天，魂殿西北分殿聞風喪膽！' }
      ]
    },

    // ---- 2. 紅顏情緣專屬宏偉 CG 線 (6 個) ----
    {
      id: 'vq_comp_xuner', cat: '紅顏情緣', title: '【絕世CG】古薰兒・金帝焚天炎神女覺醒',
      cg: 'assets/xuner_cg.jpg',
      reqText: '薰兒好感 ≥ 35', check: (s) => s.companions.xuner >= 35,
      script: [
        { speaker: '古薰兒', title: '古族神女・帝血傳人', text: '「（萬道青金蓮華自腳下綻放，金帝焚天炎化作雙龍虛影在背後盤旋）哥哥，這便是我古族傳承千年的血脈真容……長老們催我返回古界了。」' },
        { speaker: '古薰兒', title: '古族神女', text: '「但我不想讓你獨自面對魂殿與雲嵐宗。這縷【金帝焚天炎本源火種】與【帝印決】心法，請你收下——答應我，一定要來古界接我！」' }
      ],
      choices: [
        { label: '緊握薰兒雙手立誓：「我必踏平古界阻礙去迎娶你！」', fx: { comp: { xuner: 35 }, skill: 'diyinjue', qi: 3200, soul: 75, xianyu: 180, luck: 12, flag: { xunerVow: true } }, res: '金蓮綻放滿天星輝！獲得地階高級鬥技【帝印決】＋薰兒好感暴漲＋180 仙玉！' },
        { label: '請薰兒傳授古族靈魂秘術，以實力證明自己', fx: { comp: { xuner: 22 }, soul: 140, fac: { gu: 30 }, xianyu: 120 }, res: '古族長老凌影暗中點頭稱讚，古族聲望大升！' }
      ]
    },
    {
      id: 'vq_comp_medusa', cat: '紅顏情緣', title: '【絕世CG】美杜莎彩鱗・岩漿深處女王護道',
      cg: 'assets/cg_desert_flame.jpg',
      reqText: '彩鱗好感 ≥ 20 或 擁有青蓮地心火', check: (s) => s.companions.medusa >= 20 || s.flames.includes('qinglian'),
      script: [
        { speaker: '美杜莎（彩鱗）', title: '蛇人族女王', text: '「（紫金長裙獵獵作響，七彩吞天蟒虛影盤踞天穹）你體內的異火太過狂暴，若非本王替你壓制，你早已被焚成飛灰！」' },
        { speaker: '美杜莎（彩鱗）', title: '蛇人族女王', text: '「少拿那種眼神看本王……想要本王替你護道一年，就先在實戰中接住本王的七彩蛇影殺！」' }
      ],
      choices: [
        { label: '正面與彩鱗女王切磋三合，展現王者氣魄！', battle: { name: '美杜莎女王（壓制修為試煉）', powerMult: 0.90, realm: Math.max(2, 3), rewardGold: 3600, rewardCores: 10 }, fx: { comp: { medusa: 35 }, body: 75, flameSync: 20, xianyu: 160, flag: { medusaGuard: true } }, res: '女王眼波流轉，正式允諾替你護道，實戰戰力與異火抗性大增！' },
        { label: '親手煉製六品融靈藥香贈予女王安神', costHerbs: 10, fx: { comp: { medusa: 28 }, alchemyXp: 40, mindDemon: -20, xianyu: 100 }, res: '彩鱗嘴硬心軟地收下藥香，殺意收斂了大半。' }
      ]
    },
    {
      id: 'vq_comp_yixian', cat: '紅顏情緣', title: '小醫仙・厄難毒體失控前夕',
      cg: 'assets/xuner_cg.jpg',
      reqText: '小醫仙好感 ≥ 15 或 煉藥師 ≥ 1品', check: (s) => s.companions.yixian >= 15 || s.alchemyRank >= 1,
      script: [
        { speaker: '小醫仙', title: '厄難毒體少女', text: '「紫黑毒紋又蔓延到鎖骨了……別靠近我！我不想連累你變成我毒體下的亡魂……」' },
        { speaker: '藥老', title: '九品大宗師', text: '「只要以異火逼出毒丹雛形，再輔以菩提化體涎之法，日後便能徹底煉化毒丹！」' }
      ],
      choices: [
        { label: '不顧劇毒反噬，以異火助她凝結「毒丹雛形」', fx: { comp: { yixian: 40 }, herbs: 24, soul: 65, mindDemon: -15, xianyu: 140, flag: { yixianSaved: true } }, res: '小醫仙熱淚盈眶，厄難毒體暫時穩住，從此死心塌地追隨於你！' },
        { label: '連夜帶她遠赴出雲帝國收集萬毒古方', fx: { comp: { yixian: 25 }, alchemyUp: 1, gold: 2600 }, res: '你在萬毒窟參悟以毒入丹之法，煉藥師品階直接突破！' }
      ]
    },
    {
      id: 'vq_comp_yunyun', cat: '紅顏情緣', title: '雲韻・魔獸山洞遺落的海心甲',
      cg: 'assets/cg_wutan_oath.jpg',
      reqText: '雲韻好感 ≥ 15 或 境界 ≥ 鬥靈', check: (s) => s.companions.yunyun >= 15 || s.realm >= 4,
      script: [
        { speaker: '雲韻', title: '雲嵐宗主', text: '「（輕撫當年你送她的烤魚玉佩）如果當初在魔獸山洞裡，我們不是藥師與雲嵐宗主，該有多好……」' }
      ],
      choices: [
        { label: '坦露真心，邀她脫離宗門束縛共遊中州', fx: { comp: { yunyun: 40 }, fac: { yunlan: 35 }, mindDemon: -25, xianyu: 150, flag: { yunyunHeart: true } }, res: '雲韻低頭淺笑，贈你風屬性身法秘卷與貼身護甲！' },
        { label: '託她暗中查探雲山勾結魂殿的鐵證', fx: { comp: { yunyun: 20 }, hunHate: -10, soul: 55, fame: 40 }, res: '雲韻冒險取得魂殿密信，為日後決戰佔盡先機！' }
      ]
    },
    {
      id: 'vq_comp_qinglin', cat: '紅顏情緣', title: '青鱗・碧蛇三花瞳覺醒風波',
      cg: 'assets/cg_desert_flame.jpg',
      reqText: '境界 ≥ 鬥師 且 氣運 ≥ 45', check: (s) => s.realm >= 2 && s.luck >= 45,
      script: [
        { speaker: '青鱗', title: '蛇人混血少女', text: '「少爺！我的眼睛裡突然出現三朵碧綠小花，天蛇府的黑衣長老說要把我抓走！」' }
      ],
      choices: [
        { label: '挺身而出，硬撼天蛇府綠蠻長老！', battle: { name: '天蛇府強者・綠蠻', powerMult: 0.88, realm: 3, rewardGold: 3000, rewardCores: 8 }, fx: { fame: 45, karma: 25, flameMaps: 1, xianyu: 120 }, res: '你救下青鱗，她的碧蛇三花瞳替你感應到一張地底【異火殘圖】！' },
        { label: '與天蛇府談判，換取天蛇府雙修保護與海量魔核', fx: { cores: 12, gold: 4000, herbs: 15, karma: 5 }, res: '天蛇府承諾善待青鱗並奉上重禮！' }
      ]
    },
    {
      id: 'vq_comp_ziyan', cat: '紅顏情緣', title: '紫妍・內院偷吃丹藥的暴力蘿莉',
      cg: 'assets/xuner_cg.jpg',
      reqText: '境界 ≥ 鬥靈 或 靈藥 ≥ 20', check: (s) => s.realm >= 4 || s.herbs >= 20,
      script: [
        { speaker: '紫妍', title: '太虛古龍王族幼女', text: '「（腮幫子塞滿藥丸）喂！你煉的藥丸比林修崖的好吃一百倍！再給我十顆藥丸子，我帶你去挖地底萬年火蓮果！」' }
      ],
      choices: [
        { label: '爽快投餵 10 株靈藥，跟紫妍去尋寶！', costHerbs: 10, fx: { flameMaps: 1, cores: 10, body: 90, luck: 10, xianyu: 160, flag: { ziyanBuddy: true } }, res: '紫妍憑古龍血脈一拳轟開上古秘庫，幫你搬回異火殘圖與十顆高階魔核！' },
        { label: '教她辨認高階靈藥，請她當你的試藥小助手', fx: { herbs: 28, alchemyXp: 50, body: 40 }, res: '紫妍隔天就幫你從後山薅回來一大捆稀有靈藥！' }
      ]
    },

    // ---- 3. 異火與丹道秘聞 (6 個) ----
    {
      id: 'vq_alch_01', cat: '異火丹道', title: '藥老殘魂暗傷・七幻青靈涎',
      cg: 'assets/cg_wutan_oath.jpg',
      reqText: '藥老親密 ≥ 25', check: (s) => s.yaolao >= 25,
      script: [
        { speaker: '藥老', title: '九品大宗師', text: '「先前幾次借力給你消耗過大，老夫靈魂力已近枯竭。聽聞納蘭桀老爺子府中珍藏著【七幻青靈涎】，若能助他驅除烙毒……」' }
      ],
      choices: [
        { label: '偽裝成「岩梟」上門替納蘭桀以異火驅毒！', fx: { yaolao: 35, soul: 70, gold: 3200, fame: 40, xianyu: 110 }, res: '成功逼出烙毒！納蘭家族奉上七幻青靈涎，藥老靈魂大幅恢復！' },
        { label: '先以自己靈魂力溫養黑戒，換取藥老傳授秘法', fx: { yaolao: 28, alchemyUp: 1, flameSync: 15 }, res: '藥老感動不已，傾囊相授《靈魂控火真解》，煉藥師品階 +1！' }
      ]
    },
    {
      id: 'vq_alch_02', cat: '異火丹道', title: '加瑪煉藥師大會・決戰出雲毒師炎利',
      cg: 'assets/cg_dual_emperor.jpg',
      reqText: '煉藥師 ≥ 2品', check: (s) => s.alchemyRank >= 2,
      script: [
        { speaker: '法獁會長', title: '加瑪煉藥師公會會長', text: '「出雲帝國毒師炎利喬裝闖入決賽，竟煉出四品紫心破障丹挑釁我加瑪帝國！全場只有你能用【三紋青靈丹】壓制他！」' }
      ],
      choices: [
        { label: '登台以雙火凝丹，煉出三紋青靈丹奪冠！', fx: { alchemyUp: 1, fame: 90, gold: 8000, xianyu: 200, pill: { doushidan: 2 }, fac: { danta: 25, mitel: 20 } }, res: '紫雷貫頂三紋齊現！你奪下煉藥師大會總冠軍，全服假人瘋狂膜拜！' },
        { label: '當眾揭穿炎利出雲間諜身分並將其擊殺！', battle: { name: '出雲毒師・炎利', powerMult: 0.88, realm: 3, rewardGold: 6500, rewardHerbs: 25 }, fx: { fame: 80, killIntent: 15, xianyu: 150 }, res: '當場擊斃敵國密探，加瑪皇室重賞！' }
      ]
    },
    {
      id: 'vq_alch_03', cat: '異火丹道', title: '焚訣進化之謎・藥皇韓楓密室殘卷',
      cg: 'assets/cg_desert_flame.jpg',
      reqText: '擁有異火 ≥ 1 朵', check: (s) => s.flames.length >= 1,
      script: [
        { speaker: '藥老', title: '九品大宗師', text: '「老夫感應到黑角域楓城藏有韓楓當年偷走的半卷焚訣拓本！取得它，你的異火融合度與反噬抗性將發生質變！」' }
      ],
      choices: [
        { label: '強闖楓城寶庫，硬撼韓楓心腹衛隊！', battle: { name: '楓城海心衛統領', powerMult: 0.92, realm: 4, rewardGold: 7500, rewardCores: 12 }, fx: { flameSync: 30, flameRisk: -20, qi: 6500, xianyu: 180 }, res: '奪得焚訣殘頁！異火融合度大幅飆升，修煉如虎添翼！' },
        { label: '暗中買通楓城煉藥徒弟偷出拓本', costGold: 2200, fx: { flameSync: 25, flameMaps: 1, soul: 60 }, res: '兵不血刃拿到焚訣拓本與一張額外異火殘圖！' }
      ]
    },
    {
      id: 'vq_alch_04', cat: '異火丹道', title: '丹塔三千幻境・靈魂境大考',
      cg: 'assets/xuner_cg.jpg',
      reqText: '靈魂力 ≥ 250', check: (s) => s.soul >= 250,
      script: [
        { speaker: '曹穎', title: '丹塔妖女', text: '「哼，聽說西北來了個靈魂力奇高的傢伙？敢不敢跟我比一場，誰先闖過丹塔幻境第十層！」' }
      ],
      choices: [
        { label: '以無上意志直闖第十層幻境！', fx: { soul: 140, alchemyUp: 1, fame: 110, fac: { danta: 35 }, xianyu: 220, mindDemon: -25 }, res: '靈魂踏入凡境大圓滿，曹穎驚愕折服！' },
        { label: '在幻境中借機吞噬殘留丹氣溫養肉身', fx: { body: 140, qi: 22000, herbs: 35 }, res: '肉身與鬥氣雙雙暴漲，滿載而歸！' }
      ]
    },
    {
      id: 'vq_alch_05', cat: '異火丹道', title: '菩提古樹出世・百世輪迴悟道',
      cg: 'assets/cg_dual_emperor.jpg',
      reqText: '境界 ≥ 鬥宗', check: (s) => s.realm >= 7,
      script: [
        { speaker: '菩提古樹神念', title: '遠古神樹', text: '「莽荒古域萬年一開，唯心境無瑕、承受百世輪迴而不迷失者，方可得我【菩提心】與【菩提子】！」' }
      ],
      choices: [
        { label: '盤坐古樹之下，強渡百世輪迴劫！', fx: { qi: 180000, soul: 260, mindDemon: -60, luck: 20, xianyu: 350, pill: { yinyangdan: 2 } }, res: '大徹大悟！獲得無上【菩提心】，心魔徹底淨化！' },
        { label: '力戰太虛古龍與魂殿搶奪九顆菩提子！', battle: { name: '魂殿九天尊分身', powerMult: 0.96, realm: 7, rewardGold: 55000, rewardCores: 30 }, fx: { qi: 220000, fame: 180, xianyu: 300 }, res: '殺退群雄獨吞菩提子，中州震動！' }
      ]
    },
    {
      id: 'vq_alch_06', cat: '異火丹道', title: '淨蓮妖火・夢魘天霧幻界',
      cg: 'assets/cg_desert_flame.jpg',
      reqText: '境界 ≥ 鬥尊 且 異火 ≥ 2 朵', check: (s) => s.realm >= 8 && s.flames.length >= 2,
      script: [
        { speaker: '淨蓮妖火靈智', title: '異火榜第三', text: '「凡人，踏入本座的妖火空間，你的七情六慾皆會化作心魔焚盡神魂！」' }
      ],
      choices: [
        { label: '祭出佛怒火蓮與古帝殘念硬撼妖火之靈！', battle: { name: '淨蓮妖火・火奴鬥聖', powerMult: 0.98, realm: 8, rewardGold: 120000, rewardCores: 45 }, fx: { flame: 'jinglian', flameSync: 35, xianyu: 500, fame: 350 }, res: '奇蹟發生！你強行壓服【淨蓮妖火】，離鬥帝僅差一步之遙！' },
        { label: '先吸收空間外圍妖火精粹穩固根基', fx: { qi: 320000, soul: 240, flameMaps: 2, xianyu: 250 }, res: '穩健收割海量妖火本源與兩張上古殘圖！' }
      ]
    },

    // ---- 4. 黑角域與暗網勢力 (6 個) ----
    {
      id: 'vq_blk_01', cat: '黑角暗網', title: '血宗少主・范凌截殺拍賣車隊',
      cg: 'assets/cg_desert_flame.jpg',
      reqText: '境界 ≥ 大鬥師', check: (s) => s.realm >= 3,
      script: [
        { speaker: '范凌', title: '血宗少主', text: '「嘿嘿，剛在黑印拍賣會拍到寶貝就想走？把你身上的【陰陽玄龍丹】和儲物戒乖乖交出來！」' }
      ],
      choices: [
        { label: '絕不退讓！當場斬殺血宗少主范凌！', battle: { name: '血宗少主・范凌', powerMult: 0.86, realm: 3, rewardGold: 4800, rewardCores: 9 }, fx: { killIntent: 18, fame: 55, flameMaps: 1, xianyu: 130 }, res: '范凌伏誅，反從他懷裡搜出一張【異火殘圖】！' },
        { label: '以三千雷動甩開伏兵，反手在暗網懸賞血宗', fx: { gold: -600, fame: 40, fac: { jianan: 18 }, luck: 6 }, res: '十幾位假人賞金獵人把血宗老巢抄了個底朝天！' }
      ]
    },
    {
      id: 'vq_blk_02', cat: '黑角暗網', title: '迦南內院強榜・挑戰林修崖',
      cg: 'assets/cg_wutan_oath.jpg',
      reqText: '境界 ≥ 鬥靈', check: (s) => s.realm >= 4,
      script: [
        { speaker: '林修崖', title: '內院強榜第二', text: '「你在天焚煉氣塔鬧出這麼大動靜，整個內院都在討論你。來演武場一戰，贏了我便將強榜前二席位讓給你！」' }
      ],
      choices: [
        { label: '登上內院演武台，與林修崖全力一戰！', battle: { name: '強榜第二・林修崖', powerMult: 0.90, realm: 4, rewardGold: 6200, rewardCores: 12 }, fx: { fac: { jianan: 35 }, fame: 85, qi: 12000, xianyu: 160 }, res: '全場內院弟子歡呼震天！你一戰登頂強榜前列！' },
        { label: '約定點到為止，交換鬥技修煉心得', fx: { soul: 65, body: 65, fac: { jianan: 22 }, karma: 15 }, res: '與林修崖結為生死戰友，修為根基更加紮實！' }
      ]
    },
    {
      id: 'vq_blk_03', cat: '黑角暗網', title: '魔炎谷三老・黑角域圍剿令',
      cg: 'assets/cg_dual_emperor.jpg',
      reqText: '殺氣 ≥ 25 或 境界 ≥ 鬥王', check: (s) => s.killIntent >= 25 || s.realm >= 5,
      script: [
        { speaker: '魔炎谷大長老', title: '鬥皇強者', text: '「小雜種竟敢壞我黑角域規矩！今日魔炎谷三位鬥皇聯手封山，插翅難飛！」' }
      ],
      choices: [
        { label: '祭出最強殺招，單挑魔炎谷長老陣！', battle: { name: '魔炎谷鬥皇長老', powerMult: 0.95, realm: 5, rewardGold: 15000, rewardCores: 18 }, fx: { fame: 130, killIntent: 20, xianyu: 220, pill: { huangjidan: 2 } }, res: '魔炎谷徹底除名，黑角域無人再敢直視你的雙眼！' },
        { label: '暗中聯手迦南學院蘇千長老裡應外合', fx: { fac: { jianan: 35 }, gold: 9500, herbs: 30, karma: 20 }, res: '正邪大戰一舉肅清黑角域毒瘤！' }
      ]
    },
    {
      id: 'vq_blk_04', cat: '黑角暗網', title: '風雷閣追殺令・奪取三千雷幻身',
      cg: 'assets/cg_dual_emperor.jpg',
      reqText: '習得「三千雷動」或 境界 ≥ 鬥皇', check: (s) => s.skills.includes('sanqianlei') || s.realm >= 6,
      script: [
        { speaker: '雷尊者門徒・鳳清兒', title: '風雷閣聖女', text: '「你竟敢偷學我風雷閣鎮閣身法【三千雷動】？！立刻自廢修為，否則風雷北閣長老將追殺你至天涯海角！」' }
      ],
      choices: [
        { label: '當面擊敗鳳清兒，順手奪走【三千雷幻身】秘卷！', battle: { name: '風雷閣聖女・鳳清兒', powerMult: 0.92, realm: 6, rewardGold: 22000, rewardCores: 20 }, fx: { skill: 'sanqianlei', qi: 45000, fame: 140, xianyu: 240 }, res: '雷光閃爍！你不但擊敗鳳清兒，更將風雷身法推演至化境！' },
        { label: '亮出星隕閣與丹塔背景震退風雷閣', fx: { fame: 90, fac: { danta: 20 }, gold: 12000 }, res: '風雷閣忌憚你的背後勢力，只得灰溜溜撤退。' }
      ]
    },
    {
      id: 'vq_blk_05', cat: '黑角暗網', title: '冰河谷圍捕・誓死守護小醫仙',
      cg: 'assets/xuner_cg.jpg',
      reqText: '境界 ≥ 鬥皇 且 小醫仙好感 ≥ 20', check: (s) => s.realm >= 6 && s.companions.yixian >= 20,
      script: [
        { speaker: '冰河谷尊者', title: '鬥尊強者', text: '「這具先天厄難毒體本尊找了三十年！識相的滾開，否則連你一起凍成冰渣！」' }
      ],
      choices: [
        { label: '燃燒異火血戰冰河谷，哪怕越級絕不退半步！', battle: { name: '冰河谷玄冰護法', powerMult: 0.95, realm: 6, rewardGold: 28000, rewardCores: 24 }, fx: { comp: { yixian: 45 }, fame: 170, xianyu: 280, flameSync: 18 }, res: '冰河谷大敗潰逃！小醫仙感動落淚，好感直衝巔峰！' },
        { label: '引動空間玉簡召來薰兒與古族強者鎮場', fx: { comp: { yixian: 25, xuner: 20 }, fac: { gu: 20 }, herbs: 40 }, res: '古族鬥尊一掌震碎冰河大陣，敵軍全數逃竄！' }
      ]
    },
    {
      id: 'vq_blk_06', cat: '黑角暗網', title: '黑印城地下鬼市・天價賭石局',
      cg: 'assets/cg_desert_flame.jpg',
      reqText: '金幣 ≥ 3000 且 氣運 ≥ 50', check: (s) => s.gold >= 3000 && s.luck >= 50,
      script: [
        { speaker: '鬼市掌櫃', title: '黑角域暗商', text: '「三塊從遠古火山挖出的火晶原石，開價 2500 金幣！裡頭不是廢渣，就是上古異火精粹或天階鬥技！」' }
      ],
      choices: [
        { label: '以靈魂力細細感知後豪擲 2500 金幣切開原石！', costGold: 2500, fx: { flameMaps: 2, cores: 14, xianyu: 150, luck: 8 }, res: '刀光落下霞光萬丈！竟切出【異火殘圖 ×2】與十四枚極品火晶魔核！' },
        { label: '暗中跟假人黃牛對賭誰切出的原石更值錢', fx: { gold: 4800, fame: 45, luck: 5 }, res: '你憑藥老眼力完勝黃牛，大賺 4800 金幣！' }
      ]
    },

    // ---- 5. 中州古族與魂殿陰謀 (6 個) ----
    {
      id: 'vq_zz_01', cat: '中州魂殿', title: '亡魂山脈・血戰摘星老鬼救藥老',
      cg: 'assets/cg_dual_emperor.jpg',
      reqText: '境界 ≥ 鬥宗 且 藥老親密 ≥ 40', check: (s) => s.realm >= 7 && s.yaolao >= 40,
      script: [
        { speaker: '摘星老鬼', title: '魂殿五星鬥尊', text: '「桀桀桀！自己送上門來送死？這亡魂山脈的噬魂大陣，便是你師徒二人的葬身之地！」' },
        { speaker: '藥老', title: '被囚師尊', text: '「快走……別管老夫……（眼中滿是欣慰）好小子，竟然真的殺到中州魂殿分殿來了！」' }
      ],
      choices: [
        { label: '怒擲三色毀滅火蓮，硬撼摘星老鬼奪回師尊！', battle: { name: '魂殿天尊・摘星老鬼', powerMult: 0.96, realm: 7, rewardGold: 60000, rewardCores: 32 }, fx: { yaolao: 50, flame: 'guling', fame: 260, hunHate: 40, xianyu: 400 }, res: '摘星老鬼斷臂潰逃！你救出藥老並繼承【骨靈冷火】！' },
        { label: '與風尊者、小醫仙設下空間陷阱強襲劫獄', fx: { yaolao: 40, qi: 110000, soul: 180, xianyu: 280 }, res: '成功破陣救出藥老，全身而退返回星隕閣！' }
      ]
    },
    {
      id: 'vq_zz_02', cat: '中州魂殿', title: '古界成人禮・一掌震懾古妖與古族長老',
      cg: 'assets/xuner_cg.jpg',
      reqText: '境界 ≥ 鬥宗 且 薰兒好感 ≥ 50', check: (s) => s.realm >= 7 && s.companions.xuner >= 50,
      script: [
        { speaker: '古妖', title: '古族黑湮軍統領', text: '「沒落蕭族的廢物血脈，也配站在神女薰兒身旁？接我一記大寂滅指！」' },
        { speaker: '古元', title: '古族族長（九星鬥聖）', text: '「（高座之上微微頷首）年輕人，若你能接下古妖全力一擊，本座便允你踏入【天墓】！」' }
      ],
      choices: [
        { label: '以蕭族之名堂堂正正擊敗古妖！', battle: { name: '黑湮軍統領・古妖', powerMult: 0.94, realm: 7, rewardGold: 50000, rewardCores: 26 }, fx: { fac: { gu: 45, xiao: 40 }, comp: { xuner: 30 }, fame: 220, xianyu: 350 }, res: '古界震撼！古元親口讚許，賜予你進入天墓的最高資格！' },
        { label: '以高階異火威壓直接震散大寂滅指', fx: { fac: { gu: 30 }, soul: 150, flameSync: 20, xianyu: 220 }, res: '古族長老無不變色，再不敢輕視蕭族！' }
      ]
    },
    {
      id: 'vq_zz_03', cat: '中州魂殿', title: '古族天墓第三層・先祖蕭玄換血傳承',
      cg: 'assets/cg_dual_emperor.jpg',
      reqText: '境界 ≥ 鬥尊 且 古族聲望 ≥ 25', check: (s) => s.realm >= 8 && s.factions.gu >= 25,
      script: [
        { speaker: '蕭玄', title: '蕭族遠古絕世先祖', text: '「等了千年，終於等到一名身懷多種異火的蕭族後人……我願燃盡最後殘魂，助你覺醒【天境靈魂】與遠古帝血！」' }
      ],
      choices: [
        { label: '跪拜先祖，承受萬火換血劇痛重燃帝脈！', fx: { qi: 360000, soul: 420, body: 360, fame: 300, xianyu: 480, flag: { emperorBlood: true } }, res: '帝血甦醒，天地同鳴！靈魂踏入天境大圓滿，離鬥聖僅一步之遙！' },
        { label: '請先祖傳授失傳天階鬥技與破聖心得', fx: { skill: 'huangquan', qi: 240000, soul: 300, xianyu: 320 }, res: '習得天階靈魂鬥技【黃泉天怒】，魂殿聞之喪膽！' }
      ]
    },
    {
      id: 'vq_zz_04', cat: '中州魂殿', title: '花宗宗主之爭・助雲韻接掌花婆婆傳承',
      cg: 'assets/xuner_cg.jpg',
      reqText: '境界 ≥ 鬥宗 且 雲韻好感 ≥ 35', check: (s) => s.realm >= 7 && s.companions.yunyun >= 35,
      script: [
        { speaker: '花錦', title: '花宗叛逆代宗主', text: '「老宗主已死，花宗鬥氣傳承只能歸我！雲韻這個外來者憑什麼繼承宗主之位？！」' }
      ],
      choices: [
        { label: '出手鎮壓花錦與妖花邪君，護送雲韻登位！', battle: { name: '妖花邪君', powerMult: 0.94, realm: 7, rewardGold: 52000, rewardCores: 25 }, fx: { comp: { yunyun: 40 }, fame: 190, herbs: 60, xianyu: 320 }, res: '雲韻正式成為花宗之主，花宗全宗成為你的盟友！' },
        { label: '以丹塔長老身分施壓並以七品丹藥收服花宗長老', costGold: 15000, fx: { comp: { yunyun: 30 }, fac: { danta: 25 }, xianyu: 240 }, res: '花宗長老全數倒戈支持雲韻，不戰而勝！' }
      ]
    },
    {
      id: 'vq_zz_05', cat: '中州魂殿', title: '九幽地冥蟒・黃泉妖聖遺府血戰',
      cg: 'assets/cg_dual_emperor.jpg',
      reqText: '境界 ≥ 半聖 或 戰力 ≥ 80萬', check: (s) => s.realm >= 9 || window.DOUPO_ENGINE.calcPower(s) >= 800000,
      script: [
        { speaker: '黃泉妖聖殘念', title: '遠古絕世鬥聖', text: '「區區半聖也敢窺探本聖精血與【黃泉天怒】？先過本聖石碑三劫再說！」' }
      ],
      choices: [
        { label: '硬撼黃泉妖聖殘影，奪取妖聖精血！', battle: { name: '黃泉妖聖殘影', powerMult: 0.96, realm: 9, rewardGold: 180000, rewardCores: 55 }, fx: { skill: 'huangquan', body: 450, qi: 550000, xianyu: 600 }, res: '妖聖精血入體，肉身堪比太虛古龍，戰力暴漲！' },
        { label: '專心參悟石碑靈魂音波，避開精血煞氣', fx: { soul: 420, mindDemon: -40, xianyu: 360 }, res: '靈魂境界直逼帝境，毫髮無損！' }
      ]
    },
    {
      id: 'vq_zz_06', cat: '中州魂殿', title: '魂族血洗靈族・截殺魂滅生',
      cg: 'assets/cg_dual_emperor.jpg',
      reqText: '魂殿仇恨 ≥ 40 或 境界 ≥ 鬥尊', check: (s) => s.hunHate >= 40 || s.realm >= 8,
      script: [
        { speaker: '魂殿副殿主・魂滅生', title: '五星鬥聖', text: '「遠古八族的靈族、石族、藥族很快都會消失！下一個，就輪到你們天府聯盟！」' }
      ],
      choices: [
        { label: '率領天府聯盟與 120 位道友血戰魂滅生！', battle: { name: '魂殿殿主・魂滅生', powerMult: 0.98, realm: 9, rewardGold: 220000, rewardCores: 60 }, fx: { fame: 420, karma: 60, pill: { dipindan: 1 }, xianyu: 680 }, res: '魂滅生重傷遁走！搶回【帝品雛丹殘胚 ×1】，全大陸士氣大振！' },
        { label: '分兵突襲魂族後方藥庫，切斷魂殿補給', fx: { herbs: 140, gold: 150000, flameMaps: 2, xianyu: 350 }, res: '燒毀魂殿三座靈魂分庫，繳獲海量神藥！' }
      ]
    },

    // ---- 6. 江湖假人與天機奇遇線 (6 個) ----
    {
      id: 'vq_bot_01', cat: '江湖奇遇', title: '全服榜一大哥・跨服約戰帖',
      cg: 'assets/cg_wutan_oath.jpg',
      reqText: '遊玩天數 ≥ 2', check: (s) => s.day >= 2,
      script: [
        { speaker: '帝炎蕭傲天 [V15 課金大佬]', title: '一區榜一', text: '「聽說全服都在吹你這新人？本座出 3000 金幣＋100 仙玉彩頭，敢不敢上演武台讓我看看你的成色？」' }
      ],
      choices: [
        { label: '接下榜一大哥戰帖！以弱勝強打臉全服！', battle: { name: '帝炎蕭傲天 [V15分身]', powerMult: 0.88, realm: Math.max(1, 2), rewardGold: 3000, rewardCores: 6 }, fx: { fame: 80, xianyu: 150 }, res: '你擊敗榜一大哥分身！世界頻道瞬間被「臥槽牛逼」「零氪逆襲」刷爆！' },
        { label: '高情商捧殺大佬，騙他發全服紅包！', fx: { gold: 1600, xianyu: 80, luck: 5 }, res: '大佬被你誇得飄飄然，爽快發了 1600 金幣＋80 仙玉見面禮！' }
      ]
    },
    {
      id: 'vq_bot_02', cat: '江湖奇遇', title: '暗網百人團圍剿紅名・立場抉擇',
      cg: 'assets/cg_desert_flame.jpg',
      reqText: '遊玩天數 ≥ 3', check: (s) => s.day >= 3,
      script: [
        { speaker: '半夜偷靈脈慣犯 [紅名PK狂]', title: '被全服通緝的狠人', text: '「兄弟救我！那群自詡名門正派的假人組了百人團堵我，你幫我殺出去，我把搶來的【異火殘圖】分你一張！」' }
      ],
      choices: [
        { label: '正義制裁！親手拿下紅名領取全服懸賞！', battle: { name: '半夜偷靈脈慣犯 [紅名]', powerMult: 0.84, realm: 2, rewardGold: 2800, rewardCores: 5 }, fx: { karma: 25, fame: 55, xianyu: 100 }, res: '百人團齊聲稱讚，全服正道聲望飆升！' },
        { label: '黑吃黑！假裝救他再把殘圖與百人團物資全收！', fx: { flameMaps: 1, gold: 2400, killIntent: 25, karma: -30, xianyu: 120 }, res: '手段老辣！殘圖與金幣全進你腰包，成為暗網傳說！' }
      ]
    },
    {
      id: 'vq_bot_03', cat: '江湖奇遇', title: '丹塔老黃牛・私密天字黑拍場',
      cg: 'assets/cg_wutan_oath.jpg',
      reqText: '金幣 ≥ 1200', check: (s) => s.gold >= 1200,
      script: [
        { speaker: '丹塔老黃牛 [拍賣黃牛]', title: '一區地下首富', text: '「噓！今晚子時有場只有 VIP 能進的地下黑拍，流出一批古族秘藥與 150 仙玉兌換券，入場費 1000 金幣！」' }
      ],
      choices: [
        { label: '豪氣付 1000 金幣進場掃貨撿漏！', costGold: 1000, fx: { xianyu: 180, herbs: 20, pill: { humaidan: 2 }, luck: 6 }, res: '血賺！低價掃走 180 仙玉與兩顆護脈丹，黃牛直呼虧大了！' },
        { label: '向米特爾拍賣場舉報黑拍換取官方賞金', fx: { gold: 2200, fac: { mitel: 22 }, karma: 15 }, res: '雅妃親自簽發 2200 金幣線人獎金！' }
      ]
    },
    {
      id: 'vq_bot_04', cat: '江湖奇遇', title: '天外隕星墜落・神秘異火碎屑',
      cg: 'assets/cg_dual_emperor.jpg',
      reqText: '氣運 ≥ 55', check: (s) => s.luck >= 55,
      script: [
        { speaker: '天機道人', title: '神秘散修', text: '「夜觀星象，一顆裹挾異火碎屑的天外隕石剛落在魔獸山脈北側，已有十多名假人高戰御空趕去！」' }
      ],
      choices: [
        { label: '全速御空搶先奪下隕星核心！', battle: { name: '搶寶高戰・黑角狂刀副會長', powerMult: 0.90, realm: 4, rewardGold: 6500, rewardCores: 12 }, fx: { flameMaps: 1, flameSync: 18, xianyu: 200 }, res: '搶在眾假人之前奪走隕星異火核心，全服刷屏哀嚎！' },
        { label: '趁眾人混戰，默默收走隕坑周圍被烘熟的靈藥', fx: { herbs: 35, gold: 3200, luck: 6 }, res: '低調發大財，三十五株火屬性神藥輕鬆到手！' }
      ]
    },
    {
      id: 'vq_bot_05', cat: '江湖奇遇', title: '全服萌新聯名求帶・建立你的宗門聲望',
      cg: 'assets/xuner_cg.jpg',
      reqText: '境界 ≥ 鬥者 且 名望 ≥ 30', check: (s) => s.realm >= 1 && s.fame >= 30,
      script: [
        { speaker: '三段鬥之氣求帶 [萌新代表]', title: '烏坦城散修聯盟', text: '「大佬救命！我們三十幾個新手在魔獸山脈外圍被狼群堵住了，只要大佬出手帶飛，我們湊錢送你 120 仙玉＋靈藥！」' }
      ],
      choices: [
        { label: '仗義出手，一尺蕩平魔獸狼群！', battle: { name: '三階魔獸・赤焰狼王', powerMult: 0.78, realm: 1, rewardGold: 1800, rewardCores: 5 }, fx: { xianyu: 140, herbs: 16, karma: 30, fame: 60 }, res: '三十名假人萌新齊刷「大佬牛逼」，奉上 140 仙玉謝禮！' },
        { label: '免費授課《焚訣基礎吐納術》廣收門徒', fx: { fame: 90, karma: 40, soul: 45, xianyu: 100 }, res: '桃李滿天下，你的名號傳遍烏坦城！' }
      ]
    },
    {
      id: 'vq_bot_06', cat: '江湖奇遇', title: '【終極挑戰】古帝殘影・跨維度試煉',
      cg: 'assets/cg_dual_emperor.jpg',
      reqText: '已通關 ≥ 3 卷 或 VIP ≥ 3', check: (s) => s.chapterIdx >= 3 || (s.vipLevel || 0) >= 3,
      script: [
        { speaker: '陀舍古帝虛影', title: '萬古炎帝之源', text: '「時空裂縫短暫開啟，吾乃陀舍古帝一縷戰意！若能在此跨維試煉中撐過吾之帝炎轟擊，賜你無上造化！」' }
      ],
      choices: [
        { label: '熱血迎戰陀舍古帝殘影！', battle: { name: '陀舍古帝・一縷戰意', powerMult: 0.96, realm: 6, rewardGold: 45000, rewardCores: 25 }, fx: { xianyu: 500, flameMaps: 2, qi: 90000, fame: 250 }, res: '古帝虛影撫鬚大笑，賜下 500 仙玉與兩張遠古異火殘圖！' },
        { label: '靜坐感悟古帝威壓，洗滌全身經脈', fx: { soul: 180, body: 180, mindDemon: -50, xianyu: 250 }, res: '肉身與靈魂雙重蛻變，境界瓶頸徹底鬆動！' }
      ]
    }
  ];

  // ===================================================================
  // 模擬內部充值商城 / VIP 0~15 特權 / 異火天機閣十連抽卡池
  // ===================================================================
  const TOPUP_PACKS = [
    { id: 'pack_6',   rmb: 6,   xianyu: 60,   bonusFirst: 60,   vipExp: 60,   tag: '首充雙倍', title: '聚氣小禮包' },
    { id: 'pack_30',  rmb: 30,  xianyu: 300,  bonusFirst: 300,  vipExp: 300,  tag: '超值推薦', title: '異火啟靈箱' },
    { id: 'pack_98',  rmb: 98,  xianyu: 980,  bonusFirst: 980,  vipExp: 980,  tag: '首充雙倍', title: '丹塔貴賓匣' },
    { id: 'pack_198', rmb: 198, xianyu: 1980, bonusFirst: 1980, vipExp: 1980, tag: '熱銷爆款', title: '鬥宗破境禮' },
    { id: 'pack_328', rmb: 328, xianyu: 3280, bonusFirst: 3280, vipExp: 3280, tag: '大佬首選', title: '古族天墓寶匣' },
    { id: 'pack_648', rmb: 648, xianyu: 6480, bonusFirst: 6480, vipExp: 6480, tag: '至尊帝炎', title: '焚天鬥帝神箱' }
  ];

  const VIP_LEVELS = [
    { lvl: 0,  exp: 0,     cultBonus: 0.00, riskRed: 0,  dailyXianyu: 20,  title: '平民散修' },
    { lvl: 1,  exp: 60,    cultBonus: 0.15, riskRed: 3,  dailyXianyu: 40,  title: 'VIP1・初入仙途' },
    { lvl: 2,  exp: 200,   cultBonus: 0.25, riskRed: 6,  dailyXianyu: 60,  title: 'VIP2・蕭家貴客' },
    { lvl: 3,  exp: 500,   cultBonus: 0.40, riskRed: 9,  dailyXianyu: 90,  title: 'VIP3・米特爾金卡' },
    { lvl: 4,  exp: 1000,  cultBonus: 0.55, riskRed: 12, dailyXianyu: 120, title: 'VIP4・黑角豪商' },
    { lvl: 5,  exp: 2000,  cultBonus: 0.75, riskRed: 15, dailyXianyu: 160, title: 'VIP5・丹塔客卿' },
    { lvl: 6,  exp: 3500,  cultBonus: 0.95, riskRed: 18, dailyXianyu: 200, title: 'VIP6・迦南名宿' },
    { lvl: 8,  exp: 6500,  cultBonus: 1.35, riskRed: 22, dailyXianyu: 300, title: 'VIP8・中州尊主' },
    { lvl: 10, exp: 12000, cultBonus: 1.85, riskRed: 26, dailyXianyu: 450, title: 'VIP10・遠古帝裔' },
    { lvl: 12, exp: 22000, cultBonus: 2.50, riskRed: 32, dailyXianyu: 700, title: 'VIP12・無盡火主' },
    { lvl: 15, exp: 40000, cultBonus: 3.60, riskRed: 40, dailyXianyu: 1200,title: 'VIP15・大千至尊' }
  ];

  // 異火天機閣抽卡池（100 仙玉單抽 / 900 仙玉十連保底金！）
  const GACHA_POOL = [
    { id: 'g_ur_map',   rarity: 'UR', name: '🔥 上古異火殘圖 ×2',     weight: 4,  fx: { flameMaps: 2 },             color: '#f5c451' },
    { id: 'g_ur_pill',  rarity: 'UR', name: '👑 九品【帝品雛丹】×1',    weight: 2,  fx: { pill: { dipindan: 1 } },    color: '#f5c451' },
    { id: 'g_ur_xuner', rarity: 'UR', name: '🌸 古薰兒・金帝蓮花信物',  weight: 4,  fx: { comp: { xuner: 20 }, soul: 90 }, color: '#f5c451' },
    { id: 'g_ssr_poz',  rarity: 'SSR',name: '💎 六品【破宗丹】×1',      weight: 8,  fx: { pill: { pozongdan: 1 } },   color: '#c084fc' },
    { id: 'g_ssr_map',  rarity: 'SSR',name: '📜 上古異火殘圖 ×1',       weight: 10, fx: { flameMaps: 1 },             color: '#c084fc' },
    { id: 'g_ssr_soul', rarity: 'SSR',name: '✨ 萬年養魂玉 (靈魂+80)',  weight: 10, fx: { soul: 80, mindDemon: -20 }, color: '#c084fc' },
    { id: 'g_ssr_gold', rarity: 'SSR',name: '💰 米特爾黃金票 (8888金)', weight: 10, fx: { gold: 8888 },               color: '#c084fc' },
    { id: 'g_sr_core',  rarity: 'SR', name: '💠 高階魔核寶袋 ×8',       weight: 16, fx: { cores: 8 },                 color: '#38bdf8' },
    { id: 'g_sr_herb',  rarity: 'SR', name: '🌿 百年靈藥禮盒 ×18',      weight: 18, fx: { herbs: 18 },                color: '#38bdf8' },
    { id: 'g_sr_pill',  rarity: 'SR', name: '💊 護脈丹 ×2 ＋ 聚氣散 ×2',weight: 18, fx: { pill: { humaidan: 2, juqisan: 2 } }, color: '#38bdf8' }
  ];

  return {
    CHAPTER_THEATER,
    VARIABLE_QUESTS,
    TOPUP_PACKS,
    VIP_LEVELS,
    GACHA_POOL
  };
})();
