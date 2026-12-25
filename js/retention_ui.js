/* =====================================================================
   《鬥破：一念分歧錄》修行中樞 UI 模組
   1. 離線閉關修煉收益結算彈窗 (openOfflineModal)
   2. 七日飛升簽到 + 每日活躍懸賞 + 寶箱 (openHubModal 'signin'|'daily'|'tower'|'ach')
   3. 天焚煉氣塔・無盡鎮火爬塔挑戰（串接 60fps 即時戰鬥競技場）
   4. 鬥帝成就殿堂（道果圖鑑）
   ===================================================================== */
window.DOUPO_RETENTION_UI = (() => {
  const E = () => window.DOUPO_ENGINE;
  const R = () => window.DOUPO_RETENTION;
  let toastFn = () => {};

  function esc(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getRoot() {
    let el = document.getElementById('retentionPopupRoot');
    if (!el) {
      el = document.createElement('div');
      el.id = 'retentionPopupRoot';
      document.body.appendChild(el);
    }
    return el;
  }

  function close() {
    const el = document.getElementById('retentionPopupRoot');
    if (el) el.innerHTML = '';
  }

  function setToast(fn) {
    if (typeof fn === 'function') toastFn = fn;
  }

  function openOfflineModal() {
    const s = E().getState();
    if (!s || !s.pendingOfflineReward) return;
    const rw = s.pendingOfflineReward;
    const mins = Math.max(1, Math.floor(rw.elapsedSec / 60));
    const hrs = Math.floor(mins / 60);
    const remM = mins % 60;
    const timeLabel = hrs > 0 ? `${hrs} 小時 ${remM} 分鐘` : `${mins} 分鐘`;

    const root = getRoot();
    root.innerHTML = `
      <div class="gacha-popup-backdrop" id="retBackdrop">
        <div class="gacha-info-modal" style="max-width:410px;border-color:#f5c451;">
          <div class="gacha-info-head">
            <div>
              <div class="gacha-info-title">🧘 閉關歸來・離線修煉收益</div>
              <div style="font-size:11px;color:var(--muted);">本次閉關歷時：${timeLabel}（上限 12 小時）</div>
            </div>
          </div>
          <div style="padding:14px;display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div class="stat-cell" style="text-align:center;"><div class="stat-k">鬥氣累積</div><div class="stat-v" style="color:var(--cyan);">+${rw.qi.toLocaleString()}</div></div>
            <div class="stat-cell" style="text-align:center;"><div class="stat-k">金幣收益</div><div class="stat-v" style="color:var(--gold);">+${rw.gold.toLocaleString()}</div></div>
            <div class="stat-cell" style="text-align:center;"><div class="stat-k">採集靈藥</div><div class="stat-v" style="color:var(--jade);">+${rw.herbs}</div></div>
            <div class="stat-cell" style="text-align:center;"><div class="stat-k">天道仙玉</div><div class="stat-v" style="color:#c084fc;">+${rw.xianyu}</div></div>
          </div>
          <div style="padding:0 14px 14px;">
            <button class="game-btn gold" style="width:100%;padding:11px;font-size:14px;" id="btnClaimOffline">✨ 一鍵領取全部閉關收穫</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('btnClaimOffline').onclick = () => {
      const res = E().claimOfflineReward();
      toastFn(res.msg);
      close();
    };
  }

  function openHubModal(defaultTab = 'daily') {
    let tab = defaultTab;

    function render() {
      const s = E().getState();
      const badges = E().getRetentionBadges(s);
      const pts = E().getDailyActivityPts(s);
      const today = E().getTodayKey();
      const root = getRoot();

      let bodyHtml = '';
      if (tab === 'signin') {
        const claimedToday = s.signin.lastDate === today;
        const doneCount = s.signin.day || 0;
        bodyHtml = `
          <div class="gacha-rule-banner">
            <div>📅 每日登錄領豪禮，第 <strong>3 日</strong> 贈異火殘圖、第 <strong>7 日</strong> 贈破宗丹＋500 仙玉！</div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;padding:10px 12px 6px;">
            ${R().SIGNIN_REWARDS.map(rw => {
              const isDone = rw.day <= doneCount && (claimedToday || doneCount < 7);
              const isNext = !claimedToday && rw.day === ((doneCount % 7) + 1);
              return `
                <div style="padding:9px;border-radius:11px;background:${isNext ? 'rgba(245,196,81,0.14)' : 'rgba(14,18,32,0.86)'};border:1.5px solid ${isNext ? '#f5c451' : isDone ? '#34d39955' : 'rgba(148,163,184,0.2)'};${rw.day === 7 ? 'grid-column:span 2;' : ''}">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
                    <strong style="color:${isNext ? '#fef08a' : isDone ? '#34d399' : '#e2e8f0'};font-size:12.5px;">第 ${rw.day} 日・${esc(rw.title)}</strong>
                    <span class="badge ${isDone ? 'jade' : isNext ? 'gold' : ''}" style="font-size:9.5px;">${isDone ? '✓已領' : isNext ? '今日可領' : '待解鎖'}</span>
                  </div>
                  <div style="font-size:11px;color:#cbd5e1;">${esc(rw.desc)}</div>
                </div>
              `;
            }).join('')}
          </div>
          <div style="padding:6px 12px 14px;">
            <button class="game-btn ${claimedToday ? '' : 'gold'}" style="width:100%;padding:10px;" id="btnDoSignin" ${claimedToday ? 'disabled' : ''}>
              ${claimedToday ? '✓ 今日已簽到（明日再來）' : '📅 立即領取今日飛升簽到禮！'}
            </button>
          </div>
        `;
      } else if (tab === 'daily') {
        const pct = Math.min(100, Math.round((pts / 100) * 100));
        bodyHtml = `
          <div style="padding:10px 12px 6px;">
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
              <span>🔥 今日活躍度：<strong style="color:#fef08a;">${pts} / 100</strong></span>
              <span style="font-size:11px;color:var(--muted);">每日 00:00 重置</span>
            </div>
            <div class="progress-track" style="margin-bottom:8px;"><div class="progress-fill" style="width:${pct}%;"></div></div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:10px;">
              ${R().DAILY_CHESTS.map(c => {
                const claimed = s.daily.chestsClaimed.includes(c.pts);
                const ready = !claimed && pts >= c.pts;
                return `
                  <button class="game-btn ${ready ? 'gold' : claimed ? 'jade' : ''}" style="padding:6px 3px;flex-direction:column;gap:1px;font-size:10.5px;" data-chest="${c.pts}" ${ready ? '' : 'disabled'}>
                    <span>${claimed ? '✓' : '🎁'} ${c.label}</span>
                    <span style="font-size:9px;opacity:0.85;">${claimed ? '已領' : esc(c.desc.split('・')[0])}</span>
                  </button>
                `;
              }).join('')}
            </div>
            <div style="display:flex;flex-direction:column;gap:7px;">
              ${R().DAILY_TASKS.map(t => {
                const cur = Math.min(t.target, s.daily.progress[t.id] || 0);
                const claimed = !!s.daily.claimed[t.id];
                const ready = !claimed && cur >= t.target;
                return `
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:11px;background:rgba(14,18,32,0.85);border:1px solid ${ready ? '#f5c451' : 'rgba(148,163,184,0.18)'};">
                    <div style="min-width:0;flex:1;">
                      <div style="font-size:12px;font-weight:800;color:${claimed ? '#64748b' : '#f8fafc'};">${esc(t.title)} <span style="font-family:var(--mono);color:var(--gold);">(${cur}/${t.target})</span></div>
                      <div style="font-size:10.5px;color:var(--muted);">${esc(t.hint)}｜活躍 +${t.act}</div>
                    </div>
                    <button class="game-btn ${ready ? 'gold' : ''}" style="padding:5px 10px;font-size:11px;flex-shrink:0;" data-dtask="${t.id}" ${ready ? '' : 'disabled'}>
                      ${claimed ? '✓已領' : ready ? '領獎' : '未完成'}
                    </button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      } else if (tab === 'tower') {
        const best = (s.tower && s.tower.bestFloor) || 0;
        const nextF = best + 1;
        const spec = R().getTowerFloorSpec(nextF);
        const myPwr = E().calcPower(s);
        const swept = s.tower && s.tower.sweepDate === today;
        const winEst = myPwr >= spec.recPower ? '勝率極高' : myPwr >= spec.recPower * 0.72 ? '勢均力敵' : '強敵警告';
        const winCol = myPwr >= spec.recPower ? '#34d399' : myPwr >= spec.recPower * 0.72 ? '#f5c451' : '#f87171';
        bodyHtml = `
          <div style="padding:10px 12px 14px;display:flex;flex-direction:column;gap:10px;">
            <div style="padding:12px;border-radius:14px;background:radial-gradient(circle at 50% 20%,rgba(251,113,56,0.22),rgba(10,12,22,0.96));border:1.5px solid rgba(245,196,81,0.52);text-align:center;">
              <div style="font-size:11px;color:var(--gold);margin-bottom:2px;">🔥 迦南學院・無盡鎮火試煉</div>
              <div style="font-size:17px;font-weight:900;color:#fef08a;">${esc(spec.name)}</div>
              <div style="display:flex;justify-content:center;gap:10px;margin:8px 0;font-size:11.5px;font-family:var(--mono);">
                <span>你的戰力：<strong>${myPwr.toLocaleString()}</strong></span>
                <span style="color:${winCol};">推薦：${spec.recPower.toLocaleString()}（${winEst}）</span>
              </div>
              <div style="font-size:11.5px;color:#cbd5e1;margin-bottom:10px;">
                首通獎勵：💎仙玉 +${spec.rewardXianyu}・💰金幣 +${spec.rewardGold.toLocaleString()}・魔核 +${spec.rewardCores}${spec.rewardShards ? `・🔥異火碎片 +${spec.rewardShards}` : ''}
              </div>
              <div class="btn-grid-2">
                <button class="game-btn gold" style="padding:10px;" id="btnFightTower">⚔️ 挑戰第 ${nextF} 層</button>
                <button class="game-btn jade" style="padding:10px;" id="btnSweepTower" ${best >= 1 && !swept ? '' : 'disabled'}>
                  ${best < 1 ? '通關1層解鎖掃蕩' : swept ? '✓ 今日已掃蕩' : `⚡ 一鍵掃蕩(1~${best}層)`}
                </button>
              </div>
            </div>
            <div class="stat-grid">
              <div class="stat-cell" style="text-align:center;"><div class="stat-k">歷史最高層數</div><div class="stat-v" style="color:var(--gold);">第 ${best} 層</div></div>
              <div class="stat-cell" style="text-align:center;"><div class="stat-k">下個首領大層</div><div class="stat-v" style="color:#c084fc;">第 ${Math.ceil(nextF / 5) * 5} 層</div></div>
              <div class="stat-cell" style="text-align:center;"><div class="stat-k">每日掃蕩</div><div class="stat-v" style="color:${swept ? 'var(--muted)' : 'var(--jade)'};">${swept ? '已完成' : best >= 1 ? '可領取' : '未解鎖'}</div></div>
            </div>
          </div>
        `;
      } else {
        bodyHtml = `
          <div style="padding:10px 12px 14px;display:flex;flex-direction:column;gap:7px;">
            ${R().ACHIEVEMENTS.map(a => {
              const claimed = s.achievementsClaimed.includes(a.id);
              const ok = a.check(s);
              const ready = ok && !claimed;
              const curVal = Math.min(a.target, a.cur(s));
              return `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:11px;background:rgba(14,18,32,0.85);border:1px solid ${ready ? '#f5c451' : claimed ? 'rgba(52,211,153,0.3)' : 'rgba(148,163,184,0.18)'};">
                  <div style="min-width:0;flex:1;">
                    <div style="font-size:12px;font-weight:800;color:${ready ? '#fef08a' : claimed ? '#34d399' : '#f8fafc'};">🏆 ${esc(a.title)} <span style="font-family:var(--mono);font-size:10.5px;color:var(--muted);">(${curVal}/${a.target})</span></div>
                    <div style="font-size:10.5px;color:var(--muted);">${esc(a.desc)}</div>
                  </div>
                  <button class="game-btn ${ready ? 'gold' : claimed ? 'jade' : ''}" style="padding:5px 10px;font-size:11px;flex-shrink:0;" data-ach="${a.id}" ${ready ? '' : 'disabled'}>
                    ${claimed ? '✓已領' : ready ? '領獎' : '未達成'}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        `;
      }

      root.innerHTML = `
        <div class="gacha-popup-backdrop" id="retBackdrop">
          <div class="gacha-info-modal" style="max-width:460px;">
            <div class="gacha-info-head">
              <div class="gacha-info-title">🏮 修行中樞・簽到／懸賞／煉氣塔／成就</div>
              <button class="icon-btn" id="btnCloseRet">✕ 關閉</button>
            </div>
            <div class="subtabs" style="padding:8px 12px 0;">
              <button class="subtab-btn ${tab === 'signin' ? 'active' : ''}" data-rtab="signin">📅 簽到${badges.signin ? '🔴' : ''}</button>
              <button class="subtab-btn ${tab === 'daily' ? 'active' : ''}" data-rtab="daily">🎯 懸賞${badges.daily ? `(${badges.daily})` : ''}</button>
              <button class="subtab-btn ${tab === 'tower' ? 'active' : ''}" data-rtab="tower">🗼 煉氣塔${badges.tower ? '🔴' : ''}</button>
              <button class="subtab-btn ${tab === 'ach' ? 'active' : ''}" data-rtab="ach">🏆 成就${badges.ach ? `(${badges.ach})` : ''}</button>
            </div>
            <div class="gacha-odds-scroll" style="padding:0;">
              ${bodyHtml}
            </div>
          </div>
        </div>
      `;

      document.getElementById('btnCloseRet').onclick = close;
      document.getElementById('retBackdrop').onclick = (ev) => {
        if (ev.target.id === 'retBackdrop') close();
      };
      root.querySelectorAll('[data-rtab]').forEach(b => {
        b.onclick = () => { tab = b.dataset.rtab; render(); };
      });
      const bSign = document.getElementById('btnDoSignin');
      if (bSign) bSign.onclick = () => { toastFn(E().claimSignin().msg); render(); };
      root.querySelectorAll('[data-chest]').forEach(b => {
        b.onclick = () => { toastFn(E().claimDailyChest(Number(b.dataset.chest)).msg); render(); };
      });
      root.querySelectorAll('[data-dtask]').forEach(b => {
        b.onclick = () => { toastFn(E().claimDailyTask(b.dataset.dtask).msg); render(); };
      });
      root.querySelectorAll('[data-ach]').forEach(b => {
        b.onclick = () => { toastFn(E().claimAchievement(b.dataset.ach).msg); render(); };
      });
      const bSweep = document.getElementById('btnSweepTower');
      if (bSweep) bSweep.onclick = () => { toastFn(E().sweepTower().msg); render(); };
      const bFight = document.getElementById('btnFightTower');
      if (bFight) {
        bFight.onclick = () => {
          const curBest = (E().getState().tower && E().getState().tower.bestFloor) || 0;
          const nextFloor = curBest + 1;
          const spec = R().getTowerFloorSpec(nextFloor);
          const myPwr = E().calcPower(E().getState());
          const ratio = Math.max(0.45, Math.min(2.2, spec.recPower / Math.max(1, myPwr)));
          close();
          if (window.DOUPO_MODALS && window.DOUPO_MODALS.openBattleArena) {
            window.DOUPO_MODALS.openBattleArena({
              name: spec.name,
              cg: spec.cg,
              powerMult: ratio
            }, (won) => {
              if (won) {
                const res = E().recordTowerWin(nextFloor);
                toastFn(res.msg);
              } else {
                toastFn(`挑戰第 ${nextFloor} 層失利，提升戰力後再來一戰！`);
              }
              openHubModal('tower');
            });
          }
        };
      }
    }

    render();
  }

  return { setToast, openOfflineModal, openHubModal, close };
})();
