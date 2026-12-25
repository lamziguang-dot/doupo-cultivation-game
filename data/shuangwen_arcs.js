/* =====================================================================
   《鬥破：一念分歧錄》卷內多幕爽文連續劇系統（動態背景場面 + 人物切換 + 震驚彈幕）
   - 支援每幕獨立：CG 背景圖、環境色調、動態登場人物、多輪對白、可選實戰 Boss、
     120 假人即時震驚彈幕、以及全幕通關「封神稱號＋大禮包」
   ===================================================================== */
window.DOUPO_ARCS = (() => {
  const ARCS = [
    {
      id: 'arc_wutan',
      chapterIdx: 0,
      title: '第一卷・烏坦城爽文三幕',
      subtitle: '廢物嘲諷 → 拍賣戲耍 → 成人禮逆襲封神',
      reqRealm: 0,
      rewardTitle: '烏坦城・逆襲天驕',
      finishReward: { xianyu: 180, gold: 2500, fame: 40 },
      acts: [
        {
          id: 'wt_1',
          ep: '第 1 幕',
          title: '測驗石碑・一掌打臉蕭寧',
          sceneBg: 'assets/cg_wutan_oath.jpg',
          sceneTint: 'rgba(180, 45, 25, 0.30)',
          cast: ['蕭炎', '古薰兒', '藥老'],
          stageLabel: '烏坦城・蕭家廣場',
          provocation: 85,
          script: [
            { speaker: '蕭寧', title: '蕭家堂兄', portrait: 'assets/char_yaolao.jpg', side: 'right', motion: 'slide_in', text: '「哈哈，鬥之氣三段？族裡養了你三年，真是連條看門狗都不如！這塊靈地還是乖乖讓給本少爺吧！」' },
            { speaker: '古薰兒', title: '古族千金', portrait: 'assets/xuner_cg.jpg', side: 'left', motion: 'slide_in', effect: 'flash_gold', text: '「（眼神驟冷，金光微閃）蕭寧，你再多說一句試試看。」' },
            { speaker: '藥老', title: '戒中大宗師', portrait: 'assets/char_yaolao.jpg', side: 'left', effect: 'aura_fire', text: '「小娃娃，別讓女娃搶了風頭！催動老夫教你的【八極崩】，一掌讓他知道什麼叫天高地厚！」' },
            { speaker: '蕭炎', title: '覺醒少年', portrait: 'assets/char_xiaoyan.jpg', side: 'left', motion: 'lunge', effect: 'shake', text: '「三十年河東，三十年河西——今日這筆帳，當場連本帶利還給你！」' }
          ],
          battle: { name: '囂張堂兄・蕭寧', cg: 'assets/cg_wutan_oath.jpg', powerMult: 0.58 },
          reward: { xianyu: 60, gold: 800, fame: 25 },
          barrage: [
            '【圍觀震驚】臥槽！那個三段鬥之氣的廢物一掌把蕭寧打飛了？！',
            '【蕭家弟子】剛才那股暗勁……至少是七段以上吧！',
            '【全服吃瓜】打臉來得太快就像龍捲風，爽翻了！'
          ]
        },
        {
          id: 'wt_2',
          ep: '第 2 幕',
          title: '米特爾拍賣會・連環抬價戲耍加列家',
          sceneBg: 'assets/cg_desert_flame.jpg',
          sceneTint: 'rgba(16, 185, 129, 0.25)',
          cast: ['雅妃', '蕭炎', '藥老'],
          stageLabel: '米特爾拍賣行・貴賓雅間',
          provocation: 92,
          script: [
            { speaker: '雅妃', title: '拍賣場首席', portrait: 'assets/char_yafei.jpg', text: '「（掩唇輕笑）這瓶【築基靈液】可是黑袍神秘大師寄拍的極品，加列家出價三萬金幣，還有沒有更高？」' },
            { speaker: '加列奧', title: '加列家少主', portrait: 'assets/char_yaolao.jpg', text: '「哼！整個烏坦城誰敢跟我們加列家搶東西？四萬金幣，這瓶靈液我要定了！」' },
            { speaker: '蕭炎', title: '黑袍幕後買家', portrait: 'assets/char_xiaoyan.jpg', text: '「（冷笑加價）五萬——讓你這蠢貨多花一倍冤枉錢，替我賺飽啟動資金！」' },
            { speaker: '雅妃', title: '拍賣場首席', portrait: 'assets/char_yafei.jpg', text: '「（秋波流轉）好手段呀小弟弟，連拍賣行的抽成姐姐都替你免了，這就是你的分紅！」' }
          ],
          battle: null,
          reward: { xianyu: 80, gold: 1800, fame: 30, herbs: 8 },
          barrage: [
            '【加瑪豪商】笑死，加列奧花天價買了主角自己煉的靈液！',
            '【全服吃瓜】雅妃姐姐眼神都拉絲了，這波賺麻了！',
            '【黑市情報】加列家帳房當場哭暈在廁所哈哈哈！'
          ]
        },
        {
          id: 'wt_3',
          ep: '第 3 幕',
          title: '成人禮大比・當眾一掌封神',
          sceneBg: 'assets/cg_dual_emperor.jpg',
          sceneTint: 'rgba(245, 196, 81, 0.28)',
          cast: ['蕭炎', '納蘭嫣然', '古薰兒'],
          stageLabel: '烏坦城・成人禮演武台',
          provocation: 98,
          script: [
            { speaker: '納蘭嫣然', title: '雲嵐宗少宗主', portrait: 'assets/char_yunyun.jpg', text: '「（暗自傳音）他的氣息怎麼變得如此可怕……難道當日蕭家大廳，我真的看走眼了？」' },
            { speaker: '古薰兒', title: '古族千金', portrait: 'assets/xuner_cg.jpg', text: '「蕭炎哥哥，今日整個烏坦城都在看你重登巔峰！」' },
            { speaker: '蕭炎', title: '焚訣傳人', portrait: 'assets/char_xiaoyan.jpg', text: '「玄重尺，開——今日我便在這演武台上，讓全族記住誰才是真正的天命之子！」' }
          ],
          battle: { name: '成人禮守擂強敵・蕭玉隊', cg: 'assets/cg_dual_emperor.jpg', powerMult: 0.72 },
          reward: { xianyu: 100, gold: 2000, fame: 45, cores: 4 },
          barrage: [
            '【全服沸騰】一招碾壓全場！烏坦城第一天才正式歸位！',
            '【雲嵐宗密探】不好！快稟報宗主，那少年成長太恐怖了！',
            '【全服吃瓜】這就是傳說中的「莫欺少年窮」現場嗎？！'
          ]
        }
      ]
    },
    {
      id: 'arc_academy',
      chapterIdx: 4,
      title: '第五卷・迦南學院爽文五幕',
      subtitle: '搶火能 → 建磐門 → 強榜逆襲 → 吞隕落心炎 → 斬韓楓',
      reqRealm: 0, // 先開放作為沉浸爽文專題，讓玩家無門檻直接體驗學院 5 幕連演！
      rewardTitle: '迦南內院・磐門炎神',
      finishReward: { xianyu: 420, gold: 6500, fame: 120, flameMaps: 1 },
      acts: [
        {
          id: 'ac_1',
          ep: '第 1 幕',
          title: '火能獵捕賽・扮豬吃虎反搶老生',
          sceneBg: 'assets/cg_wutan_oath.jpg',
          sceneTint: 'rgba(56, 189, 248, 0.25)',
          cast: ['蕭炎', '古薰兒'],
          stageLabel: '迦南學院・森林關卡',
          provocation: 88,
          script: [
            { speaker: '內院老生領隊', title: '黑白關煞星', portrait: 'assets/char_yaolao.jpg', text: '「新來的菜鳥，識相的把青色火晶卡交出來，免得我們哥幾個動手傷筋動骨！」' },
            { speaker: '古薰兒', title: '新生第一', portrait: 'assets/xuner_cg.jpg', text: '「哥哥，他們自己送上門當火能提款機了呢。」' },
            { speaker: '蕭炎', title: '內院黑馬', portrait: 'assets/char_xiaoyan.jpg', text: '「搶新生的火能？不好意思，從今天起，規矩由我來改寫！」' }
          ],
          battle: { name: '內院黑白關・老生煞星', cg: 'assets/cg_wutan_oath.jpg', powerMult: 0.78 },
          reward: { xianyu: 80, gold: 1500, fame: 35 },
          barrage: [
            '【內院學員】天啊！歷屆第一次有新生把黑白關老生反搶到哭！',
            '【蘇千大長老】這屆新生，真是怪物扎堆啊……',
            '【全服吃瓜】扮豬吃虎教科書級示範，看得太解氣了！'
          ]
        },
        {
          id: 'ac_2',
          ep: '第 2 幕',
          title: '磐門立威・當眾開爐砸場白幫',
          sceneBg: 'assets/cg_desert_flame.jpg',
          sceneTint: 'rgba(16, 185, 129, 0.28)',
          cast: ['蕭炎', '藥老', '小醫仙'],
          stageLabel: '迦南內院・磐門交易殿',
          provocation: 92,
          script: [
            { speaker: '白幫護法', title: '內院舊勢力', portrait: 'assets/char_yaolao.jpg', text: '「想在內院賣丹藥？先問問我們白幫和藥幫同不同意！這條街的藥材生意歸我們管！」' },
            { speaker: '藥老', title: '九品大宗師', portrait: 'assets/char_yaolao.jpg', text: '「桀桀，跟老夫的徒弟比煉丹？直接亮出紫火壓住全場，讓他們看看什麼叫丹香百里！」' },
            { speaker: '蕭炎', title: '磐門門主', portrait: 'assets/char_xiaoyan.jpg', text: '「今日【磐門】正式立旗！藥幫收高價的劣質丹，我磐門半價供應極品丹紋！」' }
          ],
          battle: null,
          reward: { xianyu: 90, gold: 2600, fame: 45, herbs: 12 },
          barrage: [
            '【內院弟子】排隊排到山門外了！磐門丹藥又便宜又猛！',
            '【白幫幫主】完了完了，藥幫的客流一天之內全跑光了！',
            '【全服吃瓜】商業碾壓＋煉丹裝逼雙倍快樂！'
          ]
        },
        {
          id: 'ac_3',
          ep: '第 3 幕',
          title: '強榜大賽・火蓮逆轉絕殺',
          sceneBg: 'assets/cg_dual_emperor.jpg',
          sceneTint: 'rgba(192, 132, 252, 0.28)',
          cast: ['蕭炎', '雲韻', '古薰兒'],
          stageLabel: '迦南內院・強榜擂台',
          provocation: 96,
          script: [
            { speaker: '強榜前十・柳擎', title: '裂山槍天驕', portrait: 'assets/char_yaolao.jpg', text: '「區區剛入內院的新人也敢挑戰我？接我一記【大裂劈棺爪】！」' },
            { speaker: '古薰兒', title: '觀戰席', portrait: 'assets/xuner_cg.jpg', text: '「他已經準備好把兩種異火融合成那朵毀滅之蓮了……」' },
            { speaker: '蕭炎', title: '磐門門主', portrait: 'assets/char_xiaoyan.jpg', text: '「這朵【佛怒火蓮】，請強榜各位——好好品嚐！」' }
          ],
          battle: { name: '強榜天驕・裂山槍柳擎', cg: 'assets/cg_dual_emperor.jpg', powerMult: 0.90 },
          reward: { xianyu: 110, gold: 2800, fame: 60, cores: 5 },
          barrage: [
            '【內院震動】強榜擂台炸裂！新人越級擊敗前十怪物！',
            '【全院高呼】炎神！炎神！磐門萬歲！',
            '【全服吃瓜】那朵雙色火蓮出來的一瞬間雞皮疙瘩全起來了！'
          ]
        },
        {
          id: 'ac_4',
          ep: '第 4 幕',
          title: '天焚煉氣塔・墜入岩漿強吞隕落心炎',
          sceneBg: 'assets/cg_desert_flame.jpg',
          sceneTint: 'rgba(251, 113, 56, 0.34)',
          cast: ['蕭炎', '藥老', '美杜莎'],
          stageLabel: '天焚煉氣塔・地底岩漿海',
          provocation: 99,
          script: [
            { speaker: '蘇千大長老', title: '內院守護者', portrait: 'assets/char_yaolao.jpg', text: '「封印徹底爆裂了！沒人能從岩漿海裡活著回來……快退守山門！」' },
            { speaker: '美杜莎（彩鱗）', title: '七彩吞天蟒', portrait: 'assets/char_medusa.jpg', text: '「（冷哼化形）笨蛋，本王還不想跟你一起被燒成灰，要吞這天火就給我拼命撐住！」' },
            { speaker: '蕭炎', title: '焚訣傳人', portrait: 'assets/char_xiaoyan.jpg', text: '「想吞噬我？給我進焚訣裡化作修煉引擎吧——【隕落心炎】，收！」' }
          ],
          battle: null,
          reward: { xianyu: 120, gold: 3000, fame: 70, soul: 45, qi: 1200 },
          barrage: [
            '【天地異象】天焚煉氣塔沖天火柱消失了！有人真的吞了隕落心炎？！',
            '【美杜莎粉絲】女王化形護法這幕太帥了吧！！',
            '【全服吃瓜】從此體內自帶掛機外掛，修煉速度起飛！'
          ]
        },
        {
          id: 'ac_5',
          ep: '第 5 幕',
          title: '黑角域圍殺・攜火出關手刃韓楓',
          sceneBg: 'assets/cg_dual_emperor.jpg',
          sceneTint: 'rgba(220, 38, 38, 0.30)',
          cast: ['蕭炎', '藥老', '古薰兒'],
          stageLabel: '迦南內院・決戰蒼穹',
          provocation: 100,
          script: [
            { speaker: '藥皇・韓楓', title: '欺師滅祖叛徒', portrait: 'assets/char_yaolao.jpg', text: '「哈哈，蕭炎早就燒死在塔底了！把焚訣和薰兒都給我留——什麼？！那股壓倒性的異火氣息是誰？！」' },
            { speaker: '藥老', title: '戒中師尊', portrait: 'assets/char_yaolao.jpg', text: '「韓楓，你這個孽徒！今日便讓為師與你這好師弟，徹底清理門戶！」' },
            { speaker: '蕭炎', title: '攜雙火歸來', portrait: 'assets/char_xiaoyan.jpg', text: '「黑角域的雜碎，敢動我學院與師尊——今天一個都別想活著離開！」' }
          ],
          battle: { name: '黑角域藥皇・韓楓（海心焰）', cg: 'assets/cg_dual_emperor.jpg', powerMult: 0.96 },
          reward: { xianyu: 160, gold: 4500, fame: 95, flameShards: 2, cores: 6 },
          barrage: [
            '【全服史詩】霸氣破關一舉斬殺藥皇韓楓！黑角域徹底嚇破膽！',
            '【迦南學員】迎回炎神！整個西北大陸都知道我迦南出了一尊殺神！',
            '【全服吃瓜】這 5 幕學院爽文看得太過癮了，直接封神！'
          ]
        }
      ]
    }
  ];

  function getArcsForChapter(chIdx) {
    return ARCS.filter(a => a.chapterIdx === chIdx);
  }

  return { ARCS, getArcsForChapter };
})();
