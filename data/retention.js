/* =====================================================================
   《鬥破：一念分歧錄》對標現代修仙手遊留存核心資料模組
   1. 七日飛升簽到獎勵表 (SIGNIN_REWARDS)
   2. 每日修煉懸賞任務 (DAILY_TASKS) + 活躍度寶箱 (DAILY_CHESTS)
   3. 天焚煉氣塔・無盡鎮火爬塔關卡生成 (getTowerFloorSpec)
   4. 鬥帝成就殿堂・道果里程碑 (ACHIEVEMENTS)
   ===================================================================== */
window.DOUPO_RETENTION = (() => {
  const SIGNIN_REWARDS = [
    { day: 1, title: '初入蕭家',   desc: '仙玉 +100・金幣 +800・聚氣散 ×1', fx: { xianyu: 100, gold: 800, pill: { juqisan: 1 } } },
    { day: 2, title: '靈藥啟爐',   desc: '靈藥 +15・魔核 +4・金幣 +1,500',   fx: { herbs: 15, cores: 4, gold: 1500 } },
    { day: 3, title: '異火秘訊',   desc: '異火殘圖 ×1・仙玉 +150',           fx: { flameMaps: 1, xianyu: 150 } },
    { day: 4, title: '紅顏信物',   desc: '薰兒好感 +12・靈魂力 +25・仙玉 +120', fx: { comp: { xuner: 12 }, soul: 25, xianyu: 120 } },
    { day: 5, title: '護道靈丹',   desc: '護脈丹 ×2・仙玉 +200・魔核 +6',    fx: { pill: { humaidan: 2 }, xianyu: 200, cores: 6 } },
    { day: 6, title: '丹道頓悟',   desc: '仙玉 +260・靈藥 +25・金幣 +3,000', fx: { xianyu: 260, herbs: 25, gold: 3000 } },
    { day: 7, title: '飛升大禮',   desc: '仙玉 +500・異火殘圖 ×1・破宗丹 ×1', fx: { xianyu: 500, flameMaps: 1, pill: { pozongdan: 1 } } }
  ];

  const DAILY_TASKS = [
    { id: 'd_cult',    title: '聚氣吸納 3 次',     target: 3, act: 20, reward: { gold: 450, xianyu: 25 },  hint: '於洞府點擊「聚氣吸納」' },
    { id: 'd_alchemy', title: '開爐煉丹 1 次',     target: 1, act: 20, reward: { herbs: 6, xianyu: 30 },   hint: '於「異火丹道」煉製任意丹藥' },
    { id: 'd_battle',  title: '實戰或爬塔 1 次',   target: 1, act: 25, reward: { cores: 2, xianyu: 40 },   hint: '挑戰「即時演武」或「煉氣塔」' },
    { id: 'd_gacha',   title: '天機祈願 1 次',     target: 1, act: 15, reward: { gold: 600, flameShards: 1 }, hint: '於「尋寶閣」進行祈願' },
    { id: 'd_social',  title: '拜訪/贈禮 NPC 1 次', target: 1, act: 15, reward: { xianyu: 25, soul: 6 },   hint: '於「大陸人物誌」互動任意角色' },
    { id: 'd_market',  title: '坊市或拍賣 1 次',   target: 1, act: 15, reward: { gold: 800, xianyu: 20 },  hint: '於坊市購買或拍賣行出價' }
  ];

  const DAILY_CHESTS = [
    { pts: 20,  label: '20 活躍',  desc: '金幣 +600・靈藥 +5',     fx: { gold: 600, herbs: 5 } },
    { pts: 50,  label: '50 活躍',  desc: '仙玉 +60・異火碎片 +2',   fx: { xianyu: 60, flameShards: 2 } },
    { pts: 80,  label: '80 活躍',  desc: '仙玉 +100・魔核 +4',      fx: { xianyu: 100, cores: 4 } },
    { pts: 100, label: '100 活躍', desc: '仙玉 +200・異火殘圖 ×1',  fx: { xianyu: 200, flameMaps: 1 } }
  ];

  const TOWER_BOSSES = [
    { name: '塔層赤焰靈',   cg: 'assets/cg_desert_flame.jpg' },
    { name: '迦南執法長老', cg: 'assets/cg_wutan_oath.jpg' },
    { name: '黑角域血宗客', cg: 'assets/cg_dual_emperor.jpg' },
    { name: '雲嵐劍陣殘影', cg: 'assets/cg_wutan_oath.jpg' },
    { name: '隕落心炎分身', cg: 'assets/cg_desert_flame.jpg' },
    { name: '魂殿鎖魂護法', cg: 'assets/cg_dual_emperor.jpg' }
  ];

  function getTowerFloorSpec(floor) {
    const f = Math.max(1, Math.floor(floor));
    const isBoss = f % 5 === 0;
    const bossTpl = TOWER_BOSSES[(f - 1) % TOWER_BOSSES.length];
    const recPower = Math.round(1100 * Math.pow(1.26, f - 1) * (isBoss ? 1.18 : 1.0));
    const rewardGold = Math.round(450 + f * 320 * (isBoss ? 1.8 : 1));
    const rewardXianyu = isBoss ? 80 + f * 6 : 25 + Math.floor(f * 2.5);
    const rewardShards = isBoss ? 2 : (f % 2 === 0 ? 1 : 0);
    const rewardCores = isBoss ? 3 : 1;
    return {
      floor: f,
      isBoss,
      name: `第 ${f} 層・${isBoss ? '【鎮塔首領】' : ''}${bossTpl.name}`,
      cg: bossTpl.cg,
      recPower,
      rewardGold,
      rewardXianyu,
      rewardShards,
      rewardCores
    };
  }

  const ACHIEVEMENTS = [
    { id: 'ach_realm_1',  title: '脫胎換骨',     desc: '突破至【鬥者】境界',          fx: { xianyu: 80, fame: 10 },       check: s => s.realm >= 1, cur: s => s.realm, target: 1 },
    { id: 'ach_realm_3',  title: '加瑪揚名',     desc: '突破至【大鬥師】境界',        fx: { xianyu: 160, fame: 25 },      check: s => s.realm >= 3, cur: s => s.realm, target: 3 },
    { id: 'ach_realm_5',  title: '鬥氣化翼',     desc: '突破至【鬥王】境界',          fx: { xianyu: 300, fame: 50 },      check: s => s.realm >= 5, cur: s => s.realm, target: 5 },
    { id: 'ach_flame_1',  title: '火種覺醒',     desc: '成功吞噬第 1 朵異火',         fx: { xianyu: 150, flameShards: 2 }, check: s => s.flames.length >= 1, cur: s => s.flames.length, target: 1 },
    { id: 'ach_flame_3',  title: '萬火朝宗',     desc: '累計融合 3 朵異火',           fx: { xianyu: 360, flameMaps: 1 },  check: s => s.flames.length >= 3, cur: s => s.flames.length, target: 3 },
    { id: 'ach_gacha_10', title: '天機初探',     desc: '天機尋寶閣累計祈願 10 次',    fx: { xianyu: 120, gold: 2000 },    check: s => (s.gachaTotal || 0) >= 10, cur: s => s.gachaTotal || 0, target: 10 },
    { id: 'ach_gacha_30', title: '氣運之子',     desc: '天機尋寶閣累計祈願 30 次',    fx: { xianyu: 300, flameMaps: 1 },  check: s => (s.gachaTotal || 0) >= 30, cur: s => s.gachaTotal || 0, target: 30 },
    { id: 'ach_tower_5',  title: '破塔新星',     desc: '通關天焚煉氣塔第 5 層',       fx: { xianyu: 180, cores: 4 },      check: s => ((s.tower && s.tower.bestFloor) || 0) >= 5, cur: s => (s.tower && s.tower.bestFloor) || 0, target: 5 },
    { id: 'ach_tower_15', title: '鎮塔至尊',     desc: '通關天焚煉氣塔第 15 層',      fx: { xianyu: 420, flameMaps: 1 },  check: s => ((s.tower && s.tower.bestFloor) || 0) >= 15, cur: s => (s.tower && s.tower.bestFloor) || 0, target: 15 },
    { id: 'ach_outfit_8', title: '華服傾城',     desc: '解鎖 8 件以上霓裳外觀',       fx: { xianyu: 140, luck: 4 },       check: s => (s.ownedOutfits || []).length >= 8, cur: s => (s.ownedOutfits || []).length, target: 8 },
    { id: 'ach_pet_1',    title: '靈獸締約',     desc: '契約第 1 隻靈寵',             fx: { xianyu: 120, herbs: 12 },     check: s => (s.ownedPets || []).length >= 1, cur: s => (s.ownedPets || []).length, target: 1 },
    { id: 'ach_xuner_60', title: '青梅執手',     desc: '古薰兒好感度達到 60',         fx: { xianyu: 200, soul: 40 },      check: s => ((s.companions && s.companions.xuner) || 0) >= 60, cur: s => (s.companions && s.companions.xuner) || 0, target: 60 }
  ];

  return {
    SIGNIN_REWARDS,
    DAILY_TASKS,
    DAILY_CHESTS,
    getTowerFloorSpec,
    ACHIEVEMENTS
  };
})();
