/* =====================================================================
   天機尋寶閣 — 抽獎（尋寶／祈願）系統全套玄幻 UI 與動畫控制器
   - 嚴格保留既有 DOUPO_ENGINE.rollGacha 機率、保底、扣款與存檔結構
   - 聚靈法陣／古玉羅盤 Canvas+CSS 動態圖騰 + 本期 UP 頂級大獎發光預覽
   - 1.2 秒四階品質開獎動畫（黃/玄/地/天階光柱、震屏、按鈕鎖定防連點）
   - 單抽大卡 & 十連 2×5（手機自動 2 列）階梯式彈出結算彈窗
   - 機率公示（動態由 GACHA_POOL 權重計算）與抽獎紀錄（最近 30 筆）
   ===================================================================== */
window.DOUPO_GACHA_UI = (() => {
  const E = () => window.DOUPO_ENGINE;
  const Q = () => window.DOUPO_QUESTS;

  // ★ 圖片素材替換接口（填入自訂圖片路徑即可一鍵替換羅盤圖騰、各品階卡背底圖與獎品立繪）
  const GACHA_ASSETS = {
    compassImg: '', // 可選：自訂古玉羅盤底圖 PNG，例如 'assets/gacha_compass.png'
    cardBg: {
      UR:  '',      // 可選：天階／異火金紅卡背圖，例如 'assets/card_bg_tian.png'
      SSR: '',      // 可選：地階紫金卡背圖，例如 'assets/card_bg_di.png'
      SR:  '',      // 可選：玄階湛藍卡背圖，例如 'assets/card_bg_xuan.png'
      R:   ''       // 可選：黃階翠玉卡背圖，例如 'assets/card_bg_huang.png'
    },
    itemIcons: {
      g_ur_map:   'assets/cg_desert_flame.jpg',
      g_ur_pill:  'assets/eq_crown.jpg',
      g_ur_xuner: 'assets/xuner_cg.jpg',
      g_ssr_poz:  'assets/cg_dual_emperor.jpg',
      g_ssr_map:  'assets/eq_wings.jpg',
      g_ssr_soul: 'assets/char_yaolao.jpg',
      g_ssr_gold: 'assets/char_yafei.jpg',
      g_sr_core:  'assets/eq_ruler.jpg',
      g_sr_herb:  'assets/char_yixian.jpg',
      g_sr_pill:  'assets/robe_alchemist.jpg'
    }
  };

  const TIER_SPEC = {
    UR:  { key: 'tian',  name: '天階・異火', short: '天階', color: '#f5c451', glow: 'rgba(245, 196, 81, 0.78)', beamName: '金紅焚天光柱' },
    SSR: { key: 'di',    name: '地階',       short: '地階', color: '#c084fc', glow: 'rgba(192, 132, 252, 0.72)', beamName: '紫氣東來光柱' },
    SR:  { key: 'xuan',  name: '玄階',       short: '玄階', color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.68)', beamName: '湛藍鬥氣波濤' },
    R:   { key: 'huang', name: '黃階',       short: '黃階', color: '#6ee7b7', glow: 'rgba(110, 231, 183, 0.55)', beamName: '微弱青玉靈光' }
  };

  const ITEM_DESC_MAP = {
    g_ur_map:   '集齊殘圖可覺醒並吞噬遠古異火，戰力暴漲！',
    g_ur_pill:  '九品丹道絕品，服用瞬間引動海量鬥氣與破境神效！',
    g_ur_xuner: '古族神女金帝焚天信物，薰兒好感 +20、靈魂 +90（重複自動轉化異火碎片＋靈石）',
    g_ssr_poz:  '六品破境聖藥，衝擊鬥宗境界必備奇丹',
    g_ssr_map:  '記載遠古異火下落之秘圖，推進異火收集進度',
    g_ssr_soul: '溫養神魂、平復心魔，靈魂力 +80 且心魔 -20',
    g_ssr_gold: '米特爾拍賣行至尊金票，立得 8,888 金幣',
    g_sr_core:  '蘊含精純魔獸能量，煉丹與坊市必備資源 ×8',
    g_sr_herb:  '百年珍稀藥材禮盒，大量煉丹材料 ×18',
    g_sr_pill:  '突破護道必備丹藥組合：護脈丹 ×2 ＋ 聚氣散 ×2'
  };

  let hostEl = null;
  let toastFn = () => {};
  let onStateChange = () => {};
  let onGotoTopup = () => {};
  let compassRaf = null;
  let isDrawing = false;
  let upIndex = 0;
  let ritualState = { active: false, phase: 'idle', tierKey: 'xuan', startMs: 0, particles: [] };

  function esc(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getTier(rarity) {
    return TIER_SPEC[rarity] || TIER_SPEC.SR;
  }

  function getOverlayRoot() {
    let el = document.getElementById('gachaPopupRoot');
    if (!el) {
      el = document.createElement('div');
      el.id = 'gachaPopupRoot';
      document.body.appendChild(el);
    }
    return el;
  }

  function closePopup() {
    const root = document.getElementById('gachaPopupRoot');
    if (root) root.innerHTML = '';
  }

  function unmount() {
    if (compassRaf) { cancelAnimationFrame(compassRaf); compassRaf = null; }
    ritualState.active = false;
    isDrawing = false;
    closePopup();
    hostEl = null;
  }

  // ===================================================================
  // 聚靈法陣／古玉羅盤 60fps Canvas 動態發光粒子與開獎聚氣特效
  // ===================================================================
  function startCompassCanvas() {
    if (compassRaf) { cancelAnimationFrame(compassRaf); compassRaf = null; }
    const cv = document.getElementById('gachaCompassCanvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width;
    const H = cv.height;
    const cx = W / 2;
    const cy = H / 2;

    const ambient = Array.from({ length: 28 }, (_, i) => ({
      angle: (i / 28) * Math.PI * 2,
      radius: 46 + (i % 5) * 14,
      speed: (i % 2 === 0 ? 1 : -1) * (0.008 + Math.random() * 0.012),
      size: 1.5 + Math.random() * 2.2,
      col: i % 3 === 0 ? '#f5c451' : i % 3 === 1 ? '#38bdf8' : '#c084fc'
    }));

    const tierColorMap = {
      huang: ['#6ee7b7', '#ffffff'],
      xuan:  ['#38bdf8', '#bae6fd'],
      di:    ['#c084fc', '#f0abfc', '#f5c451'],
      tian:  ['#f5c451', '#fb7138', '#fef08a', '#ef4444']
    };

    const tick = (now) => {
      if (!document.getElementById('gachaCompassCanvas')) { compassRaf = null; return; }
      ctx.clearRect(0, 0, W, H);

      const t = now * 0.001;
      const isRitual = ritualState.active;
      const elapsed = isRitual ? Math.min(1.25, (now - ritualState.startMs) / 1000) : 0;
      const accel = isRitual ? (1 + elapsed * 5.2) : 1;
      const cols = tierColorMap[ritualState.tierKey] || tierColorMap.xuan;

      // Center spirit nebula aura
      const auraR = isRitual ? 74 + Math.sin(t * 24) * 12 + elapsed * 24 : 66 + Math.sin(t * 2.4) * 6;
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, auraR);
      if (isRitual) {
        grad.addColorStop(0, cols[0]);
        grad.addColorStop(0.45, `${cols[0]}66`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
      } else {
        grad.addColorStop(0, 'rgba(245, 196, 81, 0.36)');
        grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.16)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
      ctx.fill();

      // Rotating Bagua / Sacred Octagon Geometry
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.42 * accel);
      ctx.strokeStyle = isRitual ? cols[0] : 'rgba(245, 196, 81, 0.48)';
      ctx.lineWidth = isRitual ? 2.2 : 1.3;
      const drawPoly = (sides, r, rot) => {
        ctx.beginPath();
        for (let i = 0; i <= sides; i++) {
          const a = rot + (i / sides) * Math.PI * 2;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      };
      drawPoly(8, 78, 0);
      drawPoly(4, 58, 0);
      drawPoly(4, 58, Math.PI / 4);
      ctx.restore();

      // Counter-rotating inner rune ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-t * 0.68 * accel);
      ctx.strokeStyle = isRitual ? (cols[1] || cols[0]) : 'rgba(56, 189, 248, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      // 8 lotus petals
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 34, Math.sin(a) * 34, 14, 5, a, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Orbiting Spirit Flame Particles (converge inward during ritual!)
      ambient.forEach(p => {
        p.angle += p.speed * accel;
        const r = isRitual ? Math.max(8, p.radius * (1 - elapsed * 0.65)) : p.radius + Math.sin(t * 2 + p.angle) * 4;
        const px = cx + Math.cos(p.angle) * r;
        const py = cy + Math.sin(p.angle) * r;
        ctx.fillStyle = isRitual ? cols[0] : p.col;
        ctx.globalAlpha = isRitual ? 0.92 : 0.72;
        ctx.beginPath();
        ctx.arc(px, py, isRitual ? p.size * 1.35 : p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Climax Burst Particles (at >= 0.72s of 1.2s ritual)
      for (let i = ritualState.particles.length - 1; i >= 0; i--) {
        const bp = ritualState.particles[i];
        bp.x += bp.vx;
        bp.y += bp.vy;
        bp.life -= 0.028;
        if (bp.life <= 0) { ritualState.particles.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.max(0, bp.life);
        ctx.fillStyle = bp.col;
        ctx.beginPath();
        ctx.arc(bp.x, bp.y, bp.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      compassRaf = requestAnimationFrame(tick);
    };
    compassRaf = requestAnimationFrame(tick);
  }

  function spawnRitualBurst(tierKey) {
    const cv = document.getElementById('gachaCompassCanvas');
    const cx = cv ? cv.width / 2 : 105;
    const cy = cv ? cv.height / 2 : 105;
    const palette = tierKey === 'tian'
      ? ['#f5c451', '#fb7138', '#fef08a', '#ef4444']
      : tierKey === 'di'
        ? ['#c084fc', '#e879f9', '#f5c451']
        : tierKey === 'xuan'
          ? ['#38bdf8', '#7dd3fc', '#ffffff']
          : ['#6ee7b7', '#ffffff'];
    const count = tierKey === 'tian' ? 68 : tierKey === 'di' ? 48 : tierKey === 'xuan' ? 32 : 18;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (tierKey === 'tian' ? 3.5 : 2.2) + Math.random() * 5.2;
      ritualState.particles.push({
        x: cx, y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: (tierKey === 'tian' ? 2.6 : 2.0) + Math.random() * 3.4,
        col: palette[i % palette.length],
        life: 1.0
      });
    }
  }

  // ===================================================================
  // 執行抽獎（含 1.2 秒四階品質開獎儀式＋防連點鎖定）
  // ===================================================================
  function handleDraw(count) {
    if (isDrawing) return;
    const s = E().getState();
    const cost = count === 10 ? 900 : 100;
    if (s.xianyu < cost) {
      toastFn(`仙玉不足！${count === 10 ? '十連祈願' : '單抽祈願'}需要 ${cost} 仙玉（目前 ${s.xianyu}）。`);
      return;
    }

    // Lock immediately to prevent duplicate clicks & duplicate deduction!
    isDrawing = true;
    closePopup();
    setButtonsLocked(true);

    const res = E().rollGacha(count);
    if (!res.ok) {
      isDrawing = false;
      setButtonsLocked(false);
      toastFn(res.msg);
      return;
    }

    const skipAnim = Boolean(E().getState().gachaSkipAnim);
    const peakKey = res.highestTierKey || 'xuan';

    // Sync top HUD currency / pity immediately (or right after ritual)
    if (skipAnim) {
      if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX(`gacha_${peakKey}`);
      isDrawing = false;
      render();
      onStateChange();
      openResultModal(res.results, count, peakKey);
      toastFn(res.msg);
      return;
    }

    // === Play ~1.2s Gather-Qi & Tier Beam Ritual ===
    ritualState.active = true;
    ritualState.tierKey = peakKey;
    ritualState.startMs = performance.now();
    ritualState.particles = [];

    const stageEl = document.getElementById('gachaPavilionRoot');
    const compassWrap = document.getElementById('gachaCompassWrap');
    const ritualLabel = document.getElementById('gachaRitualLabel');
    if (compassWrap) compassWrap.classList.add('ritual-spinning', `tier-${peakKey}`);
    if (stageEl) stageEl.classList.add('gacha-micro-shake');
    if (ritualLabel) {
      ritualLabel.textContent = '✦ 聚靈羅盤運轉・感應天地至寶中… ✦';
      ritualLabel.classList.add('active');
    }
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('gacha_charge');

    // At 720ms: Trigger tier-matched light beam flash, particle burst & UR screen quake!
    setTimeout(() => {
      if (!ritualState.active) return;
      spawnRitualBurst(peakKey);
      if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX(`gacha_${peakKey}`);

      const root = getOverlayRoot();
      const beamLabel = peakKey === 'tian'
        ? '🔥 天階異火降世・金光焚天！'
        : peakKey === 'di'
          ? '✨ 紫氣東來・地階奇珍現世！'
          : peakKey === 'xuan'
            ? '💠 湛藍氣浪・玄階寶光湧動！'
            : '🌿 靈光初現・黃階機緣！';

      root.innerHTML = `
        <div class="gacha-beam-flash beam-${peakKey}">
          <div class="gacha-beam-pillar"></div>
          <div class="gacha-beam-ring"></div>
          <div class="gacha-beam-caption">${beamLabel}</div>
        </div>
      `;

      if (peakKey === 'tian') {
        document.body.classList.add('gacha-ur-quake');
        setTimeout(() => document.body.classList.remove('gacha-ur-quake'), 520);
      }
    }, 720);

    // At 1220ms: End ritual cleanly and reveal the Staggered Result Modal!
    setTimeout(() => {
      ritualState.active = false;
      isDrawing = false;
      if (stageEl) stageEl.classList.remove('gacha-micro-shake');
      if (compassWrap) compassWrap.classList.remove('ritual-spinning', 'tier-huang', 'tier-xuan', 'tier-di', 'tier-tian');
      render();
      onStateChange();
      openResultModal(res.results, count, peakKey);
      toastFn(res.msg);
    }, 1220);
  }

  function setButtonsLocked(locked) {
    if (!hostEl) return;
    hostEl.querySelectorAll('.gacha-draw-btn, [data-gacha-modal]').forEach(btn => {
      btn.disabled = locked || btn.dataset.insufficient === '1';
      btn.classList.toggle('is-locked', locked);
    });
  }

  // ===================================================================
  // 三、單抽／十連抽結算彈窗（桌面 2行5列、手機 2列、0.08s 階梯彈出、流光邊框）
  // ===================================================================
  function openResultModal(results, count, peakKey) {
    const s = E().getState();
    const isTen = results.length > 1;
    const canTen = s.xianyu >= 900;
    const canOne = s.xianyu >= 100;
    const root = getOverlayRoot();

    const cardsHtml = results.map((item, idx) => {
      const t = getTier(item.rarity);
      const art = GACHA_ASSETS.itemIcons[item.id] || 'assets/cg_dual_emperor.jpg';
      const bgTex = GACHA_ASSETS.cardBg[item.rarity] ? `background-image:url('${GACHA_ASSETS.cardBg[item.rarity]}');` : '';
      const flowCls = item.rarity === 'UR' ? 'flow-tian' : item.rarity === 'SSR' ? 'flow-di' : item.rarity === 'SR' ? 'flow-xuan' : 'flow-huang';
      const desc = ITEM_DESC_MAP[item.id] || '';

      return `
        <div class="gacha-res-card ${flowCls} ${isTen ? '' : 'is-single'}" style="animation-delay:${(idx * 0.08).toFixed(2)}s;--card-col:${t.color};${bgTex}">
          <div class="gacha-res-card-inner">
            ${item.isNew ? '<span class="gacha-new-badge">NEW</span>' : ''}
            <span class="gacha-tier-pill" style="color:${t.color};border-color:${t.color};">${t.short} · ${item.rarity}</span>
            <div class="gacha-res-art">
              <img src="${art}" alt="${esc(item.name)}" />
            </div>
            <div class="gacha-res-name" style="color:${t.color};">${esc(item.name)}</div>
            ${!isTen ? `<div class="gacha-res-desc">${esc(desc)}</div>` : ''}
            ${item.dupNote
              ? `<div class="gacha-dup-note">♻️ ${esc(item.dupNote)}</div>`
              : `<div class="gacha-res-sub">${t.name}至寶已入納戒</div>`
            }
          </div>
        </div>
      `;
    }).join('');

    const urCount = results.filter(r => r.rarity === 'UR').length;
    const ssrCount = results.filter(r => r.rarity === 'SSR').length;
    const headerSummary = urCount > 0
      ? `🔥 金光破霄！斬獲 ${urCount} 件【天階・異火】絕世至寶！`
      : ssrCount > 0
        ? `✨ 紫氣東來！獲得 ${ssrCount} 件【地階】珍稀秘寶！`
        : '💠 天機感應完成，所獲至寶已自動存入納戒！';

    root.innerHTML = `
      <div class="gacha-popup-backdrop" id="gachaResultBackdrop">
        <div class="gacha-result-modal peak-${peakKey} ${isTen ? 'mode-ten' : 'mode-single'}">
          <div class="gacha-result-header">
            <div class="gacha-result-title">✨ 天機祈願結算（${isTen ? '十連大吉' : '單抽感應'}）</div>
            <div class="gacha-result-sub">${headerSummary}</div>
            <div class="gacha-result-meta">
              <span>💎 剩餘仙玉：<strong>${s.xianyu.toLocaleString()}</strong></span>
              <span>🔥 距天階保底還差：<strong>${20 - s.gachaPity}</strong> 抽</span>
            </div>
          </div>

          <div class="gacha-result-grid ${isTen ? 'grid-ten' : 'grid-single'}">
            ${cardsHtml}
          </div>

          <div class="gacha-result-actions">
            <button class="game-btn jade gacha-res-btn" id="btnGachaConfirm">✓ 確認收下</button>
            ${!isTen ? `
              <button class="game-btn purple gacha-res-btn" id="btnGachaAgain1" ${canOne ? '' : 'disabled'}>
                ✨ 再抽一次 (${canOne ? '100仙玉' : '仙玉不足'})
              </button>
            ` : ''}
            <button class="game-btn gold gacha-res-btn" id="btnGachaAgain10" ${canTen ? '' : 'disabled'}>
              👑 再抽十次 (${canTen ? '900仙玉' : '仙玉不足'})
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnGachaConfirm').onclick = closePopup;
    const b1 = document.getElementById('btnGachaAgain1');
    if (b1) b1.onclick = () => handleDraw(1);
    const b10 = document.getElementById('btnGachaAgain10');
    if (b10) b10.onclick = () => handleDraw(10);
  }

  // ===================================================================
  // 四、資訊透明化彈窗：【機率公示／獎池預覽】
  // ===================================================================
  function openOddsModal() {
    const pool = Q().GACHA_POOL;
    const totalW = pool.reduce((sum, x) => sum + x.weight, 0);
    const groups = ['UR', 'SSR', 'SR', 'R']
      .map(r => ({ rarity: r, meta: getTier(r), items: pool.filter(x => x.rarity === r) }))
      .filter(g => g.items.length > 0);

    const root = getOverlayRoot();
    root.innerHTML = `
      <div class="gacha-popup-backdrop" id="gachaInfoBackdrop">
        <div class="gacha-info-modal">
          <div class="gacha-info-head">
            <div>
              <div class="gacha-info-title">📜 天機尋寶閣・機率公示與獎池預覽</div>
              <div style="font-size:11px;color:var(--muted);margin-top:2px;">嚴格依獎池權重即時演算，透明公開</div>
            </div>
            <button class="icon-btn" id="btnCloseGachaInfo">✕ 關閉</button>
          </div>

          <div class="gacha-rule-banner">
            <div>👑 <strong>20 抽大保底</strong>：累計未出天階（UR）達第 20 抽時，必得隨機一件【天階・異火】絕世至寶並重置保底計數。</div>
            <div>✨ <strong>十連必出保底</strong>：十連祈願享 <strong>9 折優惠（900 仙玉）</strong>，且必出至少 1 件【地階（SSR）】或以上至寶！</div>
            <div>♻️ <strong>重複轉化規則</strong>：重複獲得唯一信物／功法／外觀時，除原獎勵外將額外轉化為【異火碎片】與【靈石】。</div>
          </div>

          <div class="gacha-odds-scroll">
            ${groups.map(g => {
              const gWeight = g.items.reduce((a, b) => a + b.weight, 0);
              const gPct = ((gWeight / totalW) * 100).toFixed(1);
              return `
                <div class="gacha-odds-group" style="border-color:${g.meta.color}55;">
                  <div class="gacha-odds-ghead">
                    <span class="badge" style="color:${g.meta.color};border-color:${g.meta.color};">${g.meta.name} (${g.rarity})</span>
                    <span style="font-family:var(--mono);font-size:12px;font-weight:800;color:${g.meta.color};">綜合機率 ${gPct}%</span>
                  </div>
                  <div class="gacha-odds-list">
                    ${g.items.map(it => {
                      const pct = ((it.weight / totalW) * 100).toFixed(2);
                      return `
                        <div class="gacha-odds-row">
                          <div style="min-width:0;flex:1;">
                            <div style="font-weight:800;font-size:12px;color:${g.meta.color};">${esc(it.name)}</div>
                            <div style="font-size:10.5px;color:var(--muted);">${esc(ITEM_DESC_MAP[it.id] || '')}</div>
                          </div>
                          <div style="font-family:var(--mono);font-size:11.5px;color:#e2e8f0;font-weight:700;flex-shrink:0;">${pct}%</div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
    document.getElementById('btnCloseGachaInfo').onclick = closePopup;
    document.getElementById('gachaInfoBackdrop').onclick = (ev) => {
      if (ev.target.id === 'gachaInfoBackdrop') closePopup();
    };
  }

  // ===================================================================
  // 四、資訊透明化彈窗：【抽獎紀錄（最近 30 筆）】
  // ===================================================================
  function openHistoryModal() {
    const s = E().getState();
    const list = (s.gachaHistory || []).slice(0, 30);
    const root = getOverlayRoot();

    root.innerHTML = `
      <div class="gacha-popup-backdrop" id="gachaInfoBackdrop">
        <div class="gacha-info-modal">
          <div class="gacha-info-head">
            <div>
              <div class="gacha-info-title">🕒 天機祈願紀錄（最近 30 筆）</div>
              <div style="font-size:11px;color:var(--muted);margin-top:2px;">累計總祈願：${s.gachaTotal} 抽｜當前距離天階保底：${20 - s.gachaPity} 抽</div>
            </div>
            <button class="icon-btn" id="btnCloseGachaInfo">✕ 關閉</button>
          </div>

          <div class="gacha-odds-scroll">
            ${list.length === 0 ? `
              <div style="text-align:center;padding:30px 12px;color:var(--muted);font-size:12.5px;">
                尚無祈願紀錄，點擊下方「單抽」或「十連祈願」開啟你的歐皇之路！
              </div>
            ` : list.map((rec, i) => {
              const t = getTier(rec.rarity);
              return `
                <div class="gacha-hist-row">
                  <div class="gacha-hist-time">
                    <span class="gacha-hist-idx">#${i + 1}</span>
                    <span>${esc(rec.timeStr || '')}</span>
                  </div>
                  <div class="gacha-hist-item">
                    <span class="badge" style="color:${t.color};border-color:${t.color};font-size:9.5px;padding:0 5px;">${t.short}</span>
                    <strong style="color:${t.color};font-size:12px;">${esc(rec.name)}</strong>
                    ${rec.isNew ? '<span class="gacha-mini-new">NEW</span>' : ''}
                  </div>
                  ${rec.dupNote ? `<div class="gacha-hist-dup">♻️ ${esc(rec.dupNote)}</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
    document.getElementById('btnCloseGachaInfo').onclick = closePopup;
    document.getElementById('gachaInfoBackdrop').onclick = (ev) => {
      if (ev.target.id === 'gachaInfoBackdrop') closePopup();
    };
  }

  // ===================================================================
  // 一、主介面渲染（天機尋寶閣：頂部狀態欄 + 羅盤/UP大獎 + 保底條 + 底部雙抽區）
  // ===================================================================
  function render() {
    if (!hostEl) return;
    const s = E().getState();
    const pool = Q().GACHA_POOL;
    const urList = pool.filter(x => x.rarity === 'UR');
    const featured = urList[upIndex % Math.max(1, urList.length)] || pool[0];
    const featArt = GACHA_ASSETS.itemIcons[featured.id] || 'assets/cg_desert_flame.jpg';

    const pityCur = s.gachaPity || 0;
    const pityRem = Math.max(1, 20 - pityCur);
    const pityPct = Math.min(100, Math.round((pityCur / 20) * 100));
    const nearPity = pityRem <= 3;

    const canOne = s.xianyu >= 100;
    const canTen = s.xianyu >= 900;
    const shards = (s.bag && s.bag.flame_shard) || 0;

    hostEl.innerHTML = `
      <div class="gacha-pavilion" id="gachaPavilionRoot">
        <!-- 1. 頂部固定狀態欄 -->
        <div class="gacha-top-bar">
          <div class="gacha-curr-group">
            <div class="gacha-curr-pill"><span class="gacha-curr-ic">💎</span><span>仙玉</span><strong style="color:#38bdf8;">${s.xianyu.toLocaleString()}</strong></div>
            <div class="gacha-curr-pill"><span class="gacha-curr-ic">💰</span><span>金幣</span><strong style="color:#f5c451;">${s.gold.toLocaleString()}</strong></div>
            <div class="gacha-curr-pill"><span class="gacha-curr-ic">🔥</span><span>碎片</span><strong style="color:#fb7138;">${shards}</strong></div>
          </div>
          <div class="gacha-top-btns">
            <button class="icon-btn gacha-mini-btn" data-gacha-modal="odds">📜 機率公示</button>
            <button class="icon-btn gacha-mini-btn" data-gacha-modal="history">🕒 紀錄(${(s.gachaHistory || []).length})</button>
          </div>
        </div>

        <!-- 2. 中央視覺區：聚靈法陣／古玉羅盤 + 本期 UP 頂級大獎卡片 -->
        <div class="gacha-center-stage">
          <div class="gacha-compass-col">
            <div class="gacha-compass-wrap" id="gachaCompassWrap">
              ${GACHA_ASSETS.compassImg ? `<img src="${GACHA_ASSETS.compassImg}" class="gacha-compass-custom" alt="" />` : ''}
              <div class="gacha-ring ring-outer"></div>
              <div class="gacha-ring ring-mid"></div>
              <div class="gacha-ring ring-inner"></div>
              <canvas id="gachaCompassCanvas" width="210" height="210"></canvas>
              <div class="gacha-compass-core">
                <span class="core-kanji">天機</span>
                <span class="core-sub">聚靈陣</span>
              </div>
            </div>
            <div class="gacha-ritual-label" id="gachaRitualLabel">萬火歸宗・感應天階機緣</div>
          </div>

          <div class="gacha-up-col">
            <div class="gacha-up-card flow-tian" id="btnCycleUp" title="點擊切換查看本期天階 UP 頂級大獎">
              <div class="gacha-up-card-inner">
                <div class="gacha-up-ribbon">🔥 本期 UP・天階絕品</div>
                <div class="gacha-up-art">
                  <img src="${featArt}" alt="${esc(featured.name)}" />
                </div>
                <div class="gacha-up-name">${esc(featured.name)}</div>
                <div class="gacha-up-desc">${esc(ITEM_DESC_MAP[featured.id] || '極品天階至寶')}</div>
                <div class="gacha-up-dots">
                  ${urList.map((u, idx) => `<span class="gacha-up-dot ${idx === (upIndex % urList.length) ? 'active' : ''}"></span>`).join('')}
                  <span style="margin-left:auto;font-size:9.5px;color:#fde68a;">點卡切換 ▸</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 3. 保底進度條（置於操作按鈕上方） -->
        <div class="gacha-pity-box ${nearPity ? 'near-pity' : ''}">
          <div class="gacha-pity-head">
            <span>🔥 距離必出【天階・UR 絕品保底】還差 <strong style="color:#fef08a;font-size:14px;">${pityRem}</strong> 抽</span>
            <span style="font-family:var(--mono);font-size:11px;color:#cbd5e1;">${pityCur} / 20（累抽 ${s.gachaTotal}）</span>
          </div>
          <div class="gacha-pity-track">
            <div class="gacha-pity-fill" style="width:${pityPct}%;"></div>
          </div>
          ${nearPity ? '<div class="gacha-pity-alert">✨ 金光將現！即將觸發 20 抽天階大保底！</div>' : ''}
        </div>

        <!-- 4. 底部操作區：並排單抽 / 十連抽 + 跳過動畫勾選框 -->
        <div class="gacha-action-dock">
          <div class="gacha-draw-row">
            <button class="gacha-draw-btn btn-draw-one ${canOne ? '' : 'is-poor'}" id="btnDrawOne" data-insufficient="${canOne ? '0' : '1'}" ${canOne && !isDrawing ? '' : 'disabled'}>
              <span class="draw-title">✨ 單抽祈願</span>
              <span class="draw-cost">${canOne ? '💎 100 仙玉' : '💎 100（餘額不足）'}</span>
            </button>
            <button class="gacha-draw-btn btn-draw-ten ${canTen ? '' : 'is-poor'}" id="btnDrawTen" data-insufficient="${canTen ? '0' : '1'}" ${canTen && !isDrawing ? '' : 'disabled'}>
              <span class="draw-tag">9折・必出地階+</span>
              <span class="draw-title">👑 十連祈願</span>
              <span class="draw-cost">${canTen ? '💎 900 仙玉' : '💎 900（餘額不足）'}</span>
            </button>
          </div>

          <div class="gacha-action-footer">
            <label class="gacha-skip-toggle">
              <input type="checkbox" id="chkGachaSkip" ${s.gachaSkipAnim ? 'checked' : ''} />
              <span>⚡ 跳過開獎動畫（極速連抽）</span>
            </label>
            ${!canTen ? '<button class="icon-btn gacha-topup-hint" id="btnGachaGotoTopup">💎 免費領/補仙玉 ▸</button>' : '<span style="font-size:10.5px;color:#94a3b8;">十連省 100 仙玉</span>'}
          </div>
        </div>
      </div>
    `;

    // Bind events
    const bOdds = hostEl.querySelector('[data-gacha-modal="odds"]');
    if (bOdds) bOdds.onclick = openOddsModal;
    const bHist = hostEl.querySelector('[data-gacha-modal="history"]');
    if (bHist) bHist.onclick = openHistoryModal;
    const bCycle = document.getElementById('btnCycleUp');
    if (bCycle) bCycle.onclick = () => { upIndex = (upIndex + 1) % Math.max(1, urList.length); render(); };
    const bOne = document.getElementById('btnDrawOne');
    if (bOne) bOne.onclick = () => handleDraw(1);
    const bTen = document.getElementById('btnDrawTen');
    if (bTen) bTen.onclick = () => handleDraw(10);
    const chk = document.getElementById('chkGachaSkip');
    if (chk) chk.onchange = () => E().setGachaSkipAnim(chk.checked);
    const bTop = document.getElementById('btnGachaGotoTopup');
    if (bTop) bTop.onclick = () => onGotoTopup();

    startCompassCanvas();
  }

  function mount(containerEl, opts = {}) {
    hostEl = containerEl;
    toastFn = opts.onToast || (() => {});
    onStateChange = opts.onStateChange || (() => {});
    onGotoTopup = opts.onGotoTopup || (() => {});
    render();
  }

  return {
    GACHA_ASSETS,
    mount,
    unmount,
    render,
    openOddsModal,
    openHistoryModal
  };
})();
