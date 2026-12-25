/* =====================================================================
   鬥破：一念分歧錄 — 手遊五大分頁 UI、120 假人視窗、6 存檔槽與變量面板
   ===================================================================== */
(() => {
  const E = window.DOUPO_ENGINE;
  const L = window.DOUPO_LORE;
  const B = window.DOUPO_BOTS;

  const uiState = {
    tab: 'cultivate',      // cultivate | story | flame | social | world
    storySub: 'main',      // main | side | sudden | journal | flags
    flameSub: 'flames',    // flames | pets | alchemy | skills
    socialSub: 'chat',     // chat | forum | dm | rank
    worldSub: 'market',    // market | auction | factions | companions
    marketCat: 'pills',    // pills | skills | relics
    botSearch: '',
    botFilter: 'all',
    questCat: 'all',
    lotusPick: [],
    flameAid: 'none',      // none | ice | pill
    selectedBotId: null,
    openModal: null,       // null | 'saves' | 'vars' | 'bot' | 'ending'
    renderedAdvId: null,
    caveMoreOpen: false
  };

  // Bottom Classic NPC Typewriter Dialogue State
  const npcDlg = {
    open: false,
    npcId: null,
    lines: [],
    lineIdx: 0,
    charIdx: 0,
    typing: false,
    timer: null
  };

  function fmtCountdown(ms) {
    const sec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function closeNpcDialogue() {
    if (npcDlg.timer) { clearInterval(npcDlg.timer); npcDlg.timer = null; }
    if (window.DOUPO_VOICE) window.DOUPO_VOICE.stop();
    npcDlg.open = false;
    const dock = document.getElementById('npcDialogueDock');
    if (dock) { dock.classList.remove('open'); dock.innerHTML = ''; }
  }

  function renderNpcDialogueFrame() {
    const dock = document.getElementById('npcDialogueDock');
    if (!dock || !npcDlg.open) return;
    const ext = window.DOUPO_EXT_DATA;
    const npc = ext && ext.NPC_PROFILES.find(n => n.id === npcDlg.npcId);
    if (!npc) { closeNpcDialogue(); return; }
    const s = E.getState();
    const val = npc.id === 'yaolao' ? s.yaolao : (s.companions[npc.id] || 0);
    const tierInfo = ext.getAffinityTier(val);
    const fullLine = npcDlg.lines[npcDlg.lineIdx] || '';
    const shown = fullLine.slice(0, npcDlg.charIdx);
    const hasMore = npcDlg.lineIdx < npcDlg.lines.length - 1;

    dock.classList.add('open');
    dock.innerHTML = `
      <img src="${npc.img}" alt="${esc(npc.name)}" class="npc-dock-avatar" />
      <div class="npc-dock-body">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
          <div style="display:flex;align-items:center;gap:5px;min-width:0;flex-wrap:wrap;">
            <strong style="color:${npc.color};font-size:13px;">${esc(npc.name)}</strong>
            <span class="badge" style="color:${tierInfo.color};border-color:${tierInfo.color};font-size:10px;padding:0 5px;">${tierInfo.label}</span>
          </div>
          <button class="icon-btn" style="padding:2px 6px;font-size:10.5px;" data-act="close-npc-dlg">✕</button>
        </div>
        <div style="font-size:10.5px;color:var(--muted);">${esc(npc.title)}</div>
        <div class="npc-dock-text" id="npcDockText">${esc(shown)}</div>
        <div class="npc-dock-hint">${npcDlg.typing ? '▼ 點擊立即顯示全文' : (hasMore ? '▶ 點擊進入下一句' : '✓ 點擊結束對話')} (${npcDlg.lineIdx + 1}/${npcDlg.lines.length})</div>
      </div>
    `;
  }

  function startNpcLineTyping() {
    if (npcDlg.timer) clearInterval(npcDlg.timer);
    npcDlg.charIdx = 0;
    npcDlg.typing = true;
    const fullLine = npcDlg.lines[npcDlg.lineIdx] || '';
    renderNpcDialogueFrame();
    if (window.DOUPO_VOICE && npcDlg.npcId) {
      window.DOUPO_VOICE.speakText(npcDlg.npcId, fullLine);
    }
    npcDlg.timer = setInterval(() => {
      npcDlg.charIdx++;
      const textEl = document.getElementById('npcDockText');
      if (textEl) textEl.textContent = fullLine.slice(0, npcDlg.charIdx);
      if (npcDlg.charIdx >= fullLine.length) {
        clearInterval(npcDlg.timer);
        npcDlg.timer = null;
        npcDlg.typing = false;
        renderNpcDialogueFrame();
      }
    }, 28);
  }

  function openNpcDialogue(npcId) {
    const ext = window.DOUPO_EXT_DATA;
    const npc = ext && ext.NPC_PROFILES.find(n => n.id === npcId);
    if (!npc) return;
    const s = E.getState();
    const val = npc.id === 'yaolao' ? s.yaolao : (s.companions[npc.id] || 0);
    const tierInfo = ext.getAffinityTier(val);
    const lines = [];
    for (let t = 0; t <= tierInfo.tier; t++) {
      if (npc.quotes[t]) lines.push(...npc.quotes[t]);
    }
    npcDlg.open = true;
    npcDlg.npcId = npcId;
    npcDlg.lines = lines;
    npcDlg.lineIdx = Math.max(0, lines.length - (npc.quotes[tierInfo.tier]?.length || 2));
    startNpcLineTyping();
  }

  function advanceNpcDialogue() {
    if (!npcDlg.open) return;
    const fullLine = npcDlg.lines[npcDlg.lineIdx] || '';
    if (npcDlg.typing) {
      // First click while typing: immediately display full current sentence!
      if (npcDlg.timer) { clearInterval(npcDlg.timer); npcDlg.timer = null; }
      npcDlg.charIdx = fullLine.length;
      npcDlg.typing = false;
      renderNpcDialogueFrame();
      return;
    }
    // Second click after finished: advance to next line or close cleanly
    if (npcDlg.lineIdx < npcDlg.lines.length - 1) {
      npcDlg.lineIdx++;
      startNpcLineTyping();
    } else {
      closeNpcDialogue();
    }
  }

  // Translucent Ancient Parchment Scroll Modal for Random Adventures & Realm Milestones
  function renderParchment(s) {
    const backdrop = document.getElementById('parchmentBackdrop');
    if (!backdrop) return;
    const adv = s.pendingAdventure;
    if (!adv) {
      if (uiState.renderedAdvId !== null) {
        uiState.renderedAdvId = null;
        backdrop.classList.remove('open');
        backdrop.innerHTML = '';
      }
      return;
    }
    if (uiState.renderedAdvId === adv.id && backdrop.classList.contains('open')) return;
    uiState.renderedAdvId = adv.id;
    backdrop.classList.add('open');
    if (window.DOUPO_VOICE) {
      window.DOUPO_VOICE.speakText('narrator', `${adv.title}。${adv.desc}`);
    }
    backdrop.innerHTML = `
      <div class="parchment-scroll">
        <div class="sec-head" style="margin-bottom:6px;">
          <div class="sec-title" style="color:var(--gold);font-size:14.5px;">📜 ${esc(adv.title)}</div>
          <span class="badge flame">${esc(adv.region || '鬥氣大陸奇遇')}</span>
        </div>
        <div class="parchment-text">${esc(adv.desc)}</div>
        <div class="choice-list">
          ${adv.choices.map((c, idx) => {
            const lackGold = c.costGold && s.gold < c.costGold;
            const lackHerb = c.costHerbs && s.herbs < c.costHerbs;
            const dis = lackGold || lackHerb;
            return `
              <button class="choice-btn" data-act="adv-choice" data-idx="${idx}" ${dis ? 'disabled' : ''}>
                <div class="choice-title">${idx + 1}. ${esc(c.label)}</div>
                ${dis ? `<div class="choice-hint" style="color:var(--danger);">資源不足（${lackGold ? `需金幣 ${c.costGold}` : `需靈藥 ${c.costHerbs}`}）</div>` : ''}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtNum(n) {
    if (n >= 100000000) return (n / 100000000).toFixed(2) + '億';
    if (n >= 10000) return (n / 10000).toFixed(1) + '萬';
    return Math.round(n).toLocaleString();
  }

  function showToast(msg) {
    const box = document.getElementById('toastBox');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.25s'; }, 2400);
    setTimeout(() => el.remove(), 2700);
  }

  // ==========================================================
  // Render Top HUD, Ticker, Bottom Nav Badges & Desktop Side Panel
  // ==========================================================
  function renderChrome(s) {
    const r = L.REALMS[s.realm];
    const pwr = E.calcPower(s);
    const tide = E.TIDES.find(t => t.id === s.spiritTide) || E.TIDES[0];

    const avEl = document.getElementById('hudAvatar');
    if (avEl) {
      if (s.playerAvatar) {
        avEl.innerHTML = `<img src="${esc(s.playerAvatar)}" alt="頭像" />`;
      } else {
        avEl.textContent = s.playerName.charAt(0) || '蕭';
      }
    }
    const vipTag = document.getElementById('hudVipTag');
    if (vipTag) vipTag.textContent = `V${E.getVipInfo(s).lvl}`;
    document.getElementById('hudName').textContent = s.playerName;
    document.getElementById('hudRealm').textContent = `${r.name} ${s.star}星`;
    document.getElementById('hudRealm').style.color = r.color;
    const pwrLine = document.getElementById('hudPowerLine');
    if (pwrLine) pwrLine.textContent = `戰力 ${fmtNum(pwr)}`;
    const region = window.DOUPO_EXT_DATA ? window.DOUPO_EXT_DATA.getRegionByRealm(s.realm) : { name: '烏坦城・蕭家' };
    document.getElementById('hudSub').textContent =
      `D${s.day} ${E.SHICHEN[s.shichenIdx]} ｜ ${tide.name} ｜ 📍${region.name}`;

    document.getElementById('resGold').textContent = fmtNum(s.gold);
    const xyEl = document.getElementById('resXianyu');
    if (xyEl) xyEl.textContent = fmtNum(s.xianyu || 0);
    document.getElementById('resHerb').textContent = s.herbs;
    document.getElementById('resMap').textContent = s.flameMaps;
    document.getElementById('tickerText').textContent = s.ticker;

    // Red dots on bottom navigation
    const unreadDm = s.dms.filter(d => !d.resolved).length;
    const dmDot = document.getElementById('dotSocial');
    dmDot.style.display = unreadDm > 0 ? 'grid' : 'none';
    dmDot.textContent = unreadDm;

    const storyAlert = s.activeSuddenEvent ? '!' : (L.MAIN_CHAPTERS[s.chapterIdx] && s.realm >= L.MAIN_CHAPTERS[s.chapterIdx].reqRealm ? '主' : '');
    const stDot = document.getElementById('dotStory');
    stDot.style.display = storyAlert ? 'grid' : 'none';
    stDot.textContent = storyAlert;

    const canBreak = s.qi >= s.qiNeed && s.realm < L.REALMS.length - 1;
    const cuDot = document.getElementById('dotCultivate');
    cuDot.style.display = canBreak ? 'grid' : 'none';
    cuDot.textContent = '破';

    // Active nav highlight
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === uiState.tab);
    });

    // Desktop side panel live log & world status
    const sideFlags = document.getElementById('sideFlags');
    if (sideFlags) {
      const fEntries = Object.entries(s.flags);
      sideFlags.innerHTML = fEntries.length
        ? fEntries.map(([k, v]) => `<span class="badge purple">${esc(k)}: ${esc(v)}</span>`).join(' ')
        : '<span style="font-size:12px;color:var(--muted);">尚未產生重大世界線分歧（前往「歷練 → 主線分歧」做出第一個選擇！）</span>';
    }
    const sideLogs = document.getElementById('sideLogs');
    if (sideLogs) {
      sideLogs.innerHTML = s.logs.slice(0, 18).map(l =>
        `<div class="log-line"><span style="color:var(--gold);font-family:var(--mono);font-size:11px;">[${esc(l.time)}]</span> ${esc(l.text)}</div>`
      ).join('');
    }
    const sideOnline = document.getElementById('sideOnlineCount');
    if (sideOnline) {
      const online = s.bots.filter(b => b.status !== '離線').length;
      sideOnline.textContent = `${online} / ${s.bots.length} 假人在線`;
    }

    // Auto-open ending modal if newly triggered
    if (s.activeEnding && uiState.openModal !== 'ending') {
      uiState.openModal = 'ending';
      renderModal(s);
    }

    // Auto-display translucent parchment scroll modal on random adventure / realm milestone
    renderParchment(s);
  }

  // ==========================================================
  // Tab 1: 洞府修煉
  // ==========================================================
  function renderCultivateTab(s) {
    const r = L.REALMS[s.realm];
    const pct = Math.min(100, Math.round((s.qi / Math.max(1, s.qiNeed)) * 100));
    const rate = E.getCultivateRate(s);
    const chance = E.getBreakthroughChance(s);
    const canBreak = s.qi >= s.qiNeed && s.realm < L.REALMS.length - 1;
    const isMinorBreak = canBreak && s.star < r.maxStar;
    const rBadges = E.getRetentionBadges ? E.getRetentionBadges(s) : { signin: false, daily: 0, tower: false, ach: 0 };

    let suddenHtml = '';
    if (s.activeSuddenEvent) {
      suddenHtml = `
        <button class="sudden-strip" data-act="goto-sudden" title="點擊前往處理突發劇情">
          <span class="sudden-strip-txt">⚡ <strong>${esc(s.activeSuddenEvent.title)}</strong>（${esc(s.activeSuddenEvent.tag)}）</span>
          <span class="sudden-strip-go">處理 ▸</span>
        </button>
      `;
    }
    const qiOverflowGlow = canBreak && s.qi >= s.qiNeed * 3;
    const inFever = Boolean(s.feverUntil && Date.now() < s.feverUntil);
    const feverSec = inFever ? Math.ceil((s.feverUntil - Date.now()) / 1000) : 0;
    const feverCharge = s.feverCharge || 0;
    const yaoClaimCnt = E.getYaoLaoClaimableCount ? E.getYaoLaoClaimableCount(s) : 0;
    const nem = E.getCurrentNemesis ? E.getCurrentNemesis(s) : null;

    const ownedFlamesHtml = s.flames.length
      ? s.flames.map(fid => {
          const f = L.FLAMES.find(x => x.id === fid);
          return f ? `<span class="badge flame" style="color:${f.color};border-color:${f.color};">🔥 ${f.name}</span>` : '';
        }).join(' ')
      : '<span style="font-size:12px;color:var(--muted);">尚未收服異火（推進主線或收集異火殘圖收服）</span>';

    const nowMs = Date.now();
    const tideActive = Boolean(s.energyTide && s.energyTide.active && nowMs < s.energyTide.endsAt);
    const tideCd = s.energyTide ? fmtCountdown((tideActive ? s.energyTide.endsAt : s.energyTide.nextAt) - nowMs) : '03:00';
    const yaoLeft = s.yaolaoBoostUntil && nowMs < s.yaolaoBoostUntil ? Math.ceil((s.yaolaoBoostUntil - nowMs) / 1000) : 0;
    const region = window.DOUPO_EXT_DATA ? window.DOUPO_EXT_DATA.getRegionByRealm(s.realm) : { name: '烏坦城・蕭家' };

    // Pinned Main Story Guide Card in Cave
    const curCh = L.MAIN_CHAPTERS[s.chapterIdx];
    let storyGuideHtml = '';
    if (curCh) {
      const chReady = s.realm >= curCh.reqRealm;
      const reqRealmName = L.REALMS[curCh.reqRealm].name;
      storyGuideHtml = `
        <div class="story-guide-bar ${chReady ? 'is-ready' : ''}">
          <div style="min-width:0;flex:1;">
            <div style="font-size:10px;color:${chReady ? '#fef08a' : '#94a3b8'};font-weight:800;">
              📖 主線推進（${s.chapterIdx + 1}/${L.MAIN_CHAPTERS.length}）${chReady ? '・✨ 可立即演繹！' : `・需突破至【${reqRealmName}】`}
            </div>
            <div style="font-size:11.5px;font-weight:800;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(curCh.title)}</div>
          </div>
          <button class="game-btn ${chReady ? 'gold' : ''}" style="padding:5px 9px;font-size:11px;flex-shrink:0;" data-act="${chReady ? 'open-main-theater' : 'goto-story-main'}">
            ${chReady ? '🎬 演繹本章' : '查看路線'}
          </button>
        </div>
      `;
    }

    return `
      ${suddenHtml}
      ${storyGuideHtml}
      <div class="tide-banner">
        <span>${tideActive ? `🔥 <strong>${esc(s.energyTide.name)}</strong> 爆發中（修煉 ×1.5｜剩 ${tideCd}）` : `📍 地域：<strong>${esc(region.name)}</strong>｜能量潮汐倒數 ${tideCd}`}</span>
        ${yaoLeft > 0 ? `<span class="badge cyan">👴 藥老×2 (${yaoLeft}s)</span>` : `<button class="icon-btn" style="padding:2px 7px;font-size:10.5px;" data-act="trigger-adv">📜 感應奇遇</button>`}
      </div>
      <div class="cultivate-orb-box ${inFever ? 'fever-active' : ''}" style="padding:10px 11px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:11px;gap:4px;flex-wrap:wrap;">
          <span class="badge gold">焚訣 Lv.${s.fenjueLvl}</span>
          <span style="color:${inFever ? '#fef08a' : 'var(--muted)'};font-family:var(--mono);font-weight:${inFever ? '900' : '400'};">
            ${inFever ? `🔥狂熱×3 (${feverSec}s)` : `+${fmtNum(rate)}/次 · 連擊 ${feverCharge}/10`}
          </span>
          <div style="display:flex;gap:4px;margin-left:auto;">
            <button class="icon-btn" style="padding:3px 6px;font-size:10.5px;${s.autoBreakMinor ? 'border-color:var(--purple);color:var(--purple);' : ''}" data-act="toggle-autobreak">${s.autoBreakMinor ? '⚡連破:開' : '連破:關'}</button>
            <button class="icon-btn" style="padding:3px 6px;font-size:10.5px;" data-act="toggle-auto">${s.autoCultivate ? '⏸ 掛機:開' : '▶ 掛機:關'}</button>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:4px;font-family:var(--mono);">
          <span>${r.name} ${s.star}星</span>
          <span>${fmtNum(s.qi)} / ${fmtNum(s.qiNeed)} (${pct}%)</span>
        </div>
        <div class="progress-track" style="margin-bottom:9px;">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>

        <div class="btn-grid-2">
          <button class="game-btn gold" data-act="cultivate">${inFever ? `🔥 狂熱暴走 (+${fmtNum(rate)})` : `🔥 聚氣吸納 (+${fmtNum(rate)})`}</button>
          ${isMinorBreak
            ? `<button class="game-btn purple ${qiOverflowGlow ? 'pulse-break' : ''}" data-act="auto-break">⚡ 一鍵連破小星</button>`
            : `<button class="game-btn ${canBreak ? 'purple' : ''} ${qiOverflowGlow ? 'pulse-break' : ''}" data-act="breakthrough" ${canBreak ? '' : 'disabled'}>⚡ 渡劫突破 (${chance}%)</button>`}
        </div>

        ${yaoClaimCnt > 0 ? `
          <button class="yaolao-sweep-btn" data-act="yaolao-sweep">
            <span>👴 藥老一鍵託管收菜（有 <strong>${yaoClaimCnt}</strong> 項可領獎勵）</span>
            <span style="font-weight:900;color:#fef08a;">1秒全領 ▸</span>
          </button>
        ` : ''}

        ${nem ? `
          <div class="nemesis-bar">
            <div style="min-width:0;flex:1;">
              <div style="font-size:10px;color:#fca5a5;font-weight:800;">⚔️ 當前宿敵（已斬 ${s.nemesisKills || 0} 位）· 勝獎 💎${nem.rewardXianyu}</div>
              <div style="font-size:11.5px;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                ${esc(nem.bot.name)} <span style="font-weight:400;color:#fde68a;font-family:var(--mono);font-size:10.5px;">戰力 ${fmtNum(nem.bot.power)}${nem.diffPct > 0 ? ` (+${nem.diffPct}%)` : ' (可穩殺)'}</span>
              </div>
            </div>
            <button class="game-btn danger" style="padding:5px 9px;font-size:11px;flex-shrink:0;" data-act="fight-nemesis" data-botid="${nem.bot.id}">⚔️ 越級斬殺</button>
          </div>
        ` : ''}

        <div class="ret-hub-strip">
          <button class="ret-hub-btn" data-act="open-ret" data-rtab="signin">📅 簽到${rBadges.signin ? '<span class="ret-dot"></span>' : ''}</button>
          <button class="ret-hub-btn" data-act="open-ret" data-rtab="daily">🎯 懸賞${rBadges.daily ? `<span class="ret-cnt">${rBadges.daily}</span>` : ''}</button>
          <button class="ret-hub-btn" data-act="open-ret" data-rtab="tower">🗼 煉氣塔${rBadges.tower ? '<span class="ret-dot"></span>' : ''}</button>
          <button class="ret-hub-btn" data-act="open-ret" data-rtab="ach">🏆 成就${rBadges.ach ? `<span class="ret-cnt">${rBadges.ach}</span>` : ''}</button>
        </div>

        <button class="cave-more-toggle" data-act="toggle-cave-more">
          <span>${uiState.caveMoreOpen ? '▾ 收起更多修行功能' : '▸ 展開更多功能（換裝 / 靈寵 / 尋寶閣 / 人物誌 / 演武 / 休養）'}</span>
        </button>

        ${uiState.caveMoreOpen ? `
          <div class="btn-grid-3" style="margin-top:6px;">
            <button class="game-btn" style="padding:7px 4px;font-size:11.5px;" data-act="open-wardrobe">👗 換裝(100)</button>
            <button class="game-btn" style="padding:7px 4px;font-size:11.5px;" data-act="goto-pets">🐾 靈寵(12)</button>
            <button class="game-btn jade" style="padding:7px 4px;font-size:11.5px;" data-act="rest-restore">🛏️ 回滿體力</button>
          </div>
          <div class="btn-grid-3" style="margin-top:5px;">
            <button class="game-btn purple" style="padding:6px 4px;font-size:11px;" data-act="open-rt-spar">⚔️ 即時演武</button>
            <button class="game-btn gold" style="padding:6px 4px;font-size:11px;" data-act="open-gacha">🔮 尋寶閣</button>
            <button class="game-btn" style="padding:6px 4px;font-size:11px;" data-act="open-world-npcs">📜 人物誌</button>
          </div>
          <div style="margin-top:5px;">
            <button class="game-btn" style="width:100%;padding:5px 8px;font-size:11px;" data-act="calm-mind">🧘 靜心壓制心魔（清除負面雜念）</button>
          </div>
        ` : ''}
      </div>

      <div class="panel-card">
        <div class="sec-head">
          <div class="sec-title">核心變量一覽</div>
          <button class="icon-btn" data-act="open-vars">查看全部 55+ 變量</button>
        </div>
        <div class="stat-grid">
          <div class="stat-cell"><div class="stat-k">體力 / 上限</div><div class="stat-v" style="color:var(--jade);">${s.stamina}/${s.maxStamina}</div></div>
          <div class="stat-cell"><div class="stat-k">心魔值 (越低越穩)</div><div class="stat-v" style="color:${s.mindDemon >= 40 ? 'var(--danger)' : 'var(--cyan)'};">${s.mindDemon}%</div></div>
          <div class="stat-cell"><div class="stat-k">氣運 / 機緣</div><div class="stat-v" style="color:var(--gold);">${s.luck}</div></div>
          <div class="stat-cell"><div class="stat-k">靈魂力</div><div class="stat-v">${s.soul}</div></div>
          <div class="stat-cell"><div class="stat-k">煉藥師品階</div><div class="stat-v" style="color:var(--purple);">${L.ALCHEMY_RANKS[s.alchemyRank]}</div></div>
          <div class="stat-cell"><div class="stat-k">殺氣 / 魂殿仇恨</div><div class="stat-v" style="color:var(--danger);">${s.killIntent} / ${s.hunHate}</div></div>
          <div class="stat-cell"><div class="stat-k">藥老親密度</div><div class="stat-v" style="color:var(--cyan);">${s.yaolao}</div></div>
          <div class="stat-cell"><div class="stat-k">善惡名望</div><div class="stat-v">${s.karma >= 0 ? '正' : '魔'}${Math.abs(s.karma)} / ${s.fame}</div></div>
          <div class="stat-cell"><div class="stat-k">壽元年齡</div><div class="stat-v">${s.age}/${s.lifespan}歲</div></div>
        </div>
      </div>

      <div class="panel-card">
        <div class="sec-head">
          <div class="sec-title">🔥 已融合異火 (${s.flames.length} / ${L.FLAMES.length})</div>
          <span class="badge">融合度 ${s.flameSync}%</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">${ownedFlamesHtml}</div>
      </div>
    `;
  }

  // ==========================================================
  // Tab 2: 劇情歷練（主線蝴蝶效應 / 支線 / 突發劇情 / 世界線結局）
  // ==========================================================
  function renderStoryTab(s) {
    const jCount = (s.journal || []).length;
    const subNav = `
      <div class="subtabs">
        <button class="subtab-btn ${uiState.storySub === 'main' ? 'active' : ''}" data-sub="story:main">主線分歧</button>
        <button class="subtab-btn ${uiState.storySub === 'arcs' ? 'active' : ''}" data-sub="story:arcs">🔥爽文劇場</button>
        <button class="subtab-btn ${uiState.storySub === 'side' ? 'active' : ''}" data-sub="story:side">支線任務</button>
        <button class="subtab-btn ${uiState.storySub === 'sudden' ? 'active' : ''}" data-sub="story:sudden">突發${s.activeSuddenEvent ? ' ⚡' : ''}</button>
        <button class="subtab-btn ${uiState.storySub === 'journal' ? 'active' : ''}" data-sub="story:journal">歷練札記(${jCount})</button>
        <button class="subtab-btn ${uiState.storySub === 'flags' ? 'active' : ''}" data-sub="story:flags">世界線</button>
      </div>
    `;

    let body = '';
    if (uiState.storySub === 'main') {
      const chapters = L.MAIN_CHAPTERS;
      const doneCount = Math.min(s.chapterIdx, chapters.length);
      const arcPct = Math.round((doneCount / chapters.length) * 100);
      const ch = chapters[s.chapterIdx];

      const roadmapHtml = `
        <div class="panel-card" style="padding:10px 11px;margin-bottom:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;margin-bottom:6px;">
            <strong style="color:var(--gold);">📜 七卷史詩畫卷（${doneCount}/${chapters.length} 已通關）</strong>
            <span style="font-family:var(--mono);color:var(--cyan);font-size:11px;">進度 ${arcPct}%</span>
          </div>
          <div class="progress-track" style="margin-bottom:8px;height:6px;"><div class="progress-fill" style="width:${arcPct}%;"></div></div>
          <div class="story-roadmap">
            ${chapters.map((item, idx) => {
              const isDone = idx < s.chapterIdx;
              const isCur = idx === s.chapterIdx;
              const reqNm = L.REALMS[item.reqRealm].name;
              const shortT = (item.title.split('・')[1] || item.title).split('：')[0];
              return `
                <button class="rm-node ${isDone ? 'done' : isCur ? 'cur' : 'locked'}" data-act="${isDone ? 'replay-chapter' : 'noop'}" data-idx="${idx}" title="${esc(item.title)}（需${reqNm}）${isDone ? ' — 點擊重播過場' : ''}">
                  <span class="rm-dot">${isDone ? '✓' : idx + 1}</span>
                  <span class="rm-lbl">${esc(shortT.slice(0, 3))}</span>
                </button>
              `;
            }).join('')}
          </div>
          ${doneCount > 0 ? '<div style="font-size:10px;color:var(--muted);text-align:center;margin-top:5px;">💡 點擊已通關的綠色卷軸節點，可隨時重播章節過場與配音！</div>' : ''}
        </div>
      `;

      const flagLabels = {
        wutanRoute: { oath: '烏坦城：立下【三年之約】正史逆襲線', merchant: '烏坦城：敲走丹藥資源【商道算計線】', stealth: '烏坦城：低調喚醒藥老【隱世苟王線】' },
        beastRoute: { save_both: '魔獸山脈：雙救小醫仙與雲芝【紅顏暗結線】', plunder: '魔獸山脈：獨吞紫靈晶【狠辣奪寶線】', poison_alchemy: '魔獸山脈：以毒入丹【毒丹雙絕線】' },
        desertRoute: { snatch_flame: '大漠：奪青蓮地心火與吞天蟒', ally_medusa: '大漠：結盟美杜莎女王改寫歷史', betray_snake: '大漠：聯手古河橫掃聖城' },
        yunlanRoute: { destroy: '雲嵐山：雙色火蓮重創山門', reform: '雲嵐山：揭穿雲山助雲韻掌權', devour_hun: '雲嵐山：生吞魂殿護法殘魂' },
        jiananRoute: { take_yunluo: '迦南：強行吞噬隕落心炎', kill_hanfeng: '迦南：手刃叛徒藥皇韓楓', black_overlord: '迦南：橫掃黑角域稱霸一方' },
        zhongzhouRoute: { champion_rescue: '中州：丹會奪魁並救出藥老', ancient_blood: '中州：天墓蕭玄換血傳承', infiltrate_hun: '中州：孤身潛入魂殿總壇' }
      };
      const chronEntries = Object.entries(s.flags || {})
        .filter(([k, v]) => flagLabels[k] && flagLabels[k][v])
        .map(([k, v]) => flagLabels[k][v]);
      const chronicleHtml = chronEntries.length ? `
        <div class="panel-card" style="padding:9px 11px;margin-top:8px;">
          <div style="font-size:11.5px;font-weight:800;color:#c084fc;margin-bottom:5px;">🦋 已寫下的蝴蝶效應編年史</div>
          <div style="display:flex;flex-direction:column;gap:4px;">
            ${chronEntries.map(line => `<div style="font-size:11px;color:#e2e8f0;padding:4px 7px;border-left:2px solid #c084fc;background:rgba(192,132,252,0.08);border-radius:0 6px 6px 0;">${esc(line)}</div>`).join('')}
          </div>
        </div>
      ` : '';

      if (!ch) {
        body = roadmapHtml + `
          <div class="panel-card gold-border">
            <div class="sec-title" style="color:var(--gold);margin-bottom:6px;">🏆 主線七卷已全數通關！</div>
            <div class="story-text">你已走完從烏坦城到古帝洞府的傳奇征途！你可以繼續探索支線、收集全 12 種異火、與 120 位假人爭奪榜首，或在「存檔管理」中開啟新輪迴解鎖其他蝴蝶效應結局！</div>
            <button class="game-btn gold" style="width:100%;" data-act="open-saves">💾 開啟存檔槽 / 新輪迴</button>
          </div>
        ` + chronicleHtml;
      } else {
        const reqR = L.REALMS[ch.reqRealm];
        const unlocked = s.realm >= ch.reqRealm;
        body = roadmapHtml + `
          <div class="panel-card gold-border">
            <div class="sec-head">
              <div class="sec-title" style="color:var(--gold);">${esc(ch.title)}</div>
              <span class="badge ${unlocked ? 'jade' : 'danger'}">需 ${reqR.name}</span>
            </div>
            <div style="font-size:11.5px;color:var(--cyan);margin-bottom:8px;">📍 ${esc(ch.location)}</div>
            <div class="story-text">${esc(ch.desc)}</div>
            ${!unlocked ? `
              <div class="badge danger" style="display:block;text-align:center;padding:7px;margin-bottom:8px;">目前境界不足（尚需突破至【${reqR.name}】方可推進本章）</div>
              <button class="game-btn purple" style="width:100%;margin-bottom:9px;padding:9px;" data-act="goto-cultivate">
                🔥 立即前往洞府聚氣／連破突破 ▶
              </button>
            ` : `
              <button class="game-btn gold" style="width:100%;margin-bottom:9px;padding:10px;font-size:13.5px;" data-act="open-main-theater">
                🎬 進入宏偉 CG 沉浸劇場（多輪精細對白＋命運分歧）
              </button>
            `}
            <div class="choice-list">
              ${ch.choices.map(c => `
                <button class="choice-btn" data-act="main-choice" data-id="${c.id}" ${unlocked ? '' : 'disabled'}>
                  <div class="choice-title">${esc(c.title)}</div>
                  <div class="choice-hint">🦋 蝴蝶效應：${esc(c.hint)}</div>
                </button>
              `).join('')}
            </div>
          </div>
        ` + chronicleHtml;
      }
    } else if (uiState.storySub === 'arcs') {
      const arcs = window.DOUPO_ARCS ? window.DOUPO_ARCS.ARCS : [];
      const doneSet = new Set(s.completedArcActs || []);
      body = arcs.map(arc => {
        const doneCnt = arc.acts.filter(x => doneSet.has(x.id)).length;
        const pct = Math.round((doneCnt / arc.acts.length) * 100);
        const allDone = doneCnt === arc.acts.length;
        return `
          <div class="panel-card gold-border" style="margin-bottom:10px;">
            <div class="sec-head" style="margin-bottom:4px;">
              <div class="sec-title" style="color:var(--gold);">🎬 ${esc(arc.title)}</div>
              <span class="badge ${allDone ? 'jade' : 'flame'}">${doneCnt}/${arc.acts.length} 幕</span>
            </div>
            <div style="font-size:11px;color:#cbd5e1;margin-bottom:5px;">${esc(arc.subtitle)}</div>
            <div class="progress-track" style="margin-bottom:8px;height:6px;"><div class="progress-fill" style="width:${pct}%;"></div></div>
            <div style="display:flex;flex-direction:column;gap:7px;">
              ${arc.acts.map(act => {
                const isDone = doneSet.has(act.id);
                return `
                  <div style="display:flex;gap:8px;align-items:center;padding:7px;border-radius:10px;background:rgba(10,14,26,0.88);border:1px solid ${isDone ? 'rgba(52,211,153,0.45)' : 'rgba(245,196,81,0.3)'};">
                    <img src="${act.sceneBg}" alt="" style="width:62px;height:44px;object-fit:cover;border-radius:7px;border:1px solid var(--gold);flex-shrink:0;" />
                    <div style="min-width:0;flex:1;">
                      <div style="font-size:11.5px;font-weight:900;color:${isDone ? '#34d399' : '#fef08a'};">${esc(act.ep)}・${esc(act.title)}</div>
                      <div style="font-size:10px;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">📍${esc(act.stageLabel)}｜👥${act.cast.join('、')}</div>
                      <div style="font-size:10px;color:#fb923c;">🔥 爽度 ${act.provocation}%${act.battle ? '｜⚔️含實戰' : ''}</div>
                    </div>
                    <button class="game-btn ${isDone ? 'jade' : 'gold'}" style="padding:5px 8px;font-size:10.5px;flex-shrink:0;" data-act="play-arc-act" data-arc="${arc.id}" data-epid="${act.id}">
                      ${isDone ? '重溫' : '🎬開演'}
                    </button>
                  </div>
                `;
              }).join('')}
            </div>
            <div style="margin-top:7px;font-size:10.5px;color:#fde68a;text-align:center;">
              ${allDone ? `👑 已解鎖封神稱號：【${esc(arc.rewardTitle)}】！` : `🎁 全幕通關解鎖稱號：【${esc(arc.rewardTitle)}】＋ 終極大禮包！`}
            </div>
          </div>
        `;
      }).join('');
    } else if (uiState.storySub === 'side') {
      const allVQs = window.DOUPO_QUESTS ? window.DOUPO_QUESTS.VARIABLE_QUESTS : [];
      const doneSet = new Set(s.completedQuests || []);
      const cats = ['all', '家族商戰', '紅顏情緣', '異火丹道', '黑角暗網', '中州魂殿', '江湖奇遇'];
      const filteredVQs = allVQs.filter(q => uiState.questCat === 'all' || q.cat === uiState.questCat);
      const availCount = allVQs.filter(q => !doneSet.has(q.id) && q.check(s)).length;

      body = `
        <div class="panel-card gold-border">
          <div class="sec-head" style="margin-bottom:6px;">
            <div class="sec-title" style="color:var(--gold);">🦋 36 大變量奇遇支線 (${doneSet.size}/${allVQs.length})</div>
            <span class="badge jade">可接取 ${availCount} 個</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;">
            ${cats.map(cat => `<button class="icon-btn" style="${uiState.questCat === cat ? 'border-color:var(--gold);color:var(--gold);' : ''}" data-act="quest-cat" data-val="${cat}">${cat === 'all' ? '全部(36)' : cat}</button>`).join('')}
          </div>
        </div>
      ` + filteredVQs.map(q => {
        const done = doneSet.has(q.id);
        const unlocked = !done && q.check(s);
        return `
          <div class="panel-card ${unlocked ? 'gold-border' : ''}" style="${done ? 'opacity:0.62;' : ''}">
            <div class="sec-head" style="margin-bottom:4px;">
              <div class="sec-title" style="font-size:12.5px;color:${unlocked ? 'var(--gold)' : 'var(--text)'};">${esc(q.title)}</div>
              <span class="badge ${done ? 'jade' : unlocked ? 'flame' : ''}">${done ? '✓ 已完成' : unlocked ? '可演出' : q.cat}</span>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11.5px;">
              <span style="color:${unlocked ? 'var(--cyan)' : 'var(--muted)'};">觸發條件：${esc(q.reqText)}</span>
              ${done ? '<span class="badge jade">已收錄</span>' : `
                <button class="game-btn ${unlocked ? 'gold' : ''}" style="padding:5px 10px;font-size:11.5px;" data-act="open-vquest" data-id="${q.id}" ${unlocked ? '' : 'disabled'}>
                  🎬 進入劇情
                </button>
              `}
            </div>
          </div>
        `;
      }).join('') + `
        <div class="panel-card" style="margin-top:4px;">
          <div class="sec-title" style="margin-bottom:6px;">🔄 日常資源委託（不限次數）</div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${L.SIDE_QUESTS.map(sq => {
              const cd = Math.max(0, (s.sideCooldowns[sq.id] || 0) - s.day);
              return `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 8px;background:rgba(8,11,20,0.5);border-radius:8px;">
                  <div style="font-size:12px;"><strong>${esc(sq.name)}</strong><div style="font-size:11px;color:var(--muted);">${esc(sq.reqText)}</div></div>
                  <button class="game-btn ${cd ? '' : 'jade'}" style="padding:5px 8px;font-size:11.5px;" data-act="side-quest" data-id="${sq.id}" ${cd ? 'disabled' : ''}>${cd ? `冷卻(${cd}日)` : sq.actionLabel}</button>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (uiState.storySub === 'sudden') {
      if (s.activeSuddenEvent) {
        const ev = s.activeSuddenEvent;
        body = `
          <div class="sudden-alert">
            <div class="sec-head">
              <div class="sec-title" style="color:#fdba74;">⚡ ${esc(ev.title)}</div>
              <span class="badge flame">${esc(ev.tag)}</span>
            </div>
            <div class="story-text">${esc(ev.text)}</div>
            <div class="choice-list">
              ${ev.choices.map((c, idx) => `
                <button class="choice-btn" data-act="sudden-choice" data-idx="${idx}">
                  <div class="choice-title">${idx + 1}. ${esc(c.label)}</div>
                  ${c.riskLuck ? `<div class="choice-hint">🎲 氣運檢定（目前氣運 ${s.luck}）</div>` : ''}
                </button>
              `).join('')}
            </div>
          </div>
        `;
      } else {
        body = `
          <div class="panel-card">
            <div class="sec-title" style="margin-bottom:6px;">🌪️ 動態突發奇遇引擎</div>
            <div class="story-text">突發劇情會隨著你的<strong>殺氣、氣運、魂殿仇恨、身上金幣與攜帶異火</strong>動態觸發（包含黑吃黑劫殺、暗網假人釣魚局、魂殿夜襲、異火暴動、地攤撿漏、紅顏傳書等）。</div>
            <button class="game-btn purple" style="width:100%;" data-act="explore-sudden">⚡ 立即外出遊歷（消耗 12 體力觸發突發事件）</button>
          </div>
        `;
      }
    } else if (uiState.storySub === 'journal') {
      const entries = s.journal || [];
      body = `
        <div class="panel-card gold-border">
          <div class="sec-head">
            <div class="sec-title" style="color:var(--gold);">📜 歷練札記（最近 ${entries.length} / 20 條奇遇與破境紀錄）</div>
            <button class="game-btn purple" style="padding:4px 8px;font-size:11px;" data-act="trigger-adv">📜 立即觸發古卷奇遇</button>
          </div>
          <div style="font-size:11.5px;color:var(--muted);margin-bottom:8px;">
            掛機修煉時每 <strong>60 秒有 20% 機率</strong>自動展開古卷軸奇遇，突破關鍵境界亦會觸發原著破境名場面並收錄於此！
          </div>
          <div style="display:flex;flex-direction:column;gap:5px;max-height:360px;overflow-y:auto;">
            ${entries.length ? entries.map(j => `
              <div class="log-line"><span style="color:var(--gold);font-family:var(--mono);font-size:11px;">[${esc(j.time)}]</span> ${esc(j.text)}</div>
            `).join('') : '<div style="font-size:12px;color:var(--muted);text-align:center;padding:16px 0;">尚無歷練奇遇紀錄，點擊上方按鈕或靜待掛機奇遇觸發！</div>'}
          </div>
        </div>
      `;
    } else {
      const fEntries = Object.entries(s.flags);
      body = `
        <div class="panel-card gold-border">
          <div class="sec-head">
            <div class="sec-title">🦋 當前世界線蝴蝶旗標</div>
            <span class="badge purple">第 ${Math.min(7, s.chapterIdx + 1)} / 7 卷</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
            ${fEntries.length ? fEntries.map(([k, v]) => `<span class="badge gold">${esc(k)} = ${esc(v)}</span>`).join('') : '<span style="font-size:12px;color:var(--muted);">尚未做出主線分歧抉擇</span>'}
          </div>
          <div class="sec-title" style="margin-top:8px;margin-bottom:6px;">🏅 已解鎖結局圖鑑 (${s.endingsUnlocked.length} / 8)</div>
          <div style="font-size:12px;color:var(--muted);">
            ${s.endingsUnlocked.length ? s.endingsUnlocked.map(id => `<span class="badge jade">${esc(id)}</span>`).join(' ') : '通關第七卷「雙帝之戰」後，系統會依據你的所有蝴蝶旗標、紅顏好感、善惡殺氣與煉藥品階判定專屬結局！'}
          </div>
        </div>
      `;
    }

    return subNav + body;
  }

  // ==========================================================
  // Tab 3: 異火丹道與靈寵（精細異火＋自創佛怒火蓮 / 12靈寵 / 煉丹 / 鬥技）
  // ==========================================================
  function renderFlameTab(s) {
    const subNav = `
      <div class="subtabs">
        <button class="subtab-btn ${uiState.flameSub === 'flames' ? 'active' : ''}" data-sub="flame:flames">🔥 異火(${s.flames.length}/12)</button>
        <button class="subtab-btn ${uiState.flameSub === 'pets' ? 'active' : ''}" data-sub="flame:pets">🐾 靈寵(${(s.ownedPets || []).length}/12)</button>
        <button class="subtab-btn ${uiState.flameSub === 'alchemy' ? 'active' : ''}" data-sub="flame:alchemy">⚗️ 煉藥</button>
        <button class="subtab-btn ${uiState.flameSub === 'skills' ? 'active' : ''}" data-sub="flame:skills">⚔️ 鬥技</button>
      </div>
    `;

    let body = '';
    if (uiState.flameSub === 'flames') {
      const traits = window.DOUPO_PETS ? window.DOUPO_PETS.FLAME_TRAITS : {};
      const aidBtn = (mode, lbl) => `<button class="icon-btn" style="${uiState.flameAid === mode ? 'border-color:var(--gold);color:var(--gold);' : ''}" data-act="set-flame-aid" data-val="${mode}">${lbl}</button>`;

      // Custom Multi-Flame Lotus Fusion Bench!
      const lotusHtml = `
        <div class="panel-card flame-border">
          <div class="sec-head" style="margin-bottom:5px;">
            <div class="sec-title" style="color:var(--gold);">🌺 自創佛怒火蓮融合台</div>
            <span class="badge flame">當前倍率 ${s.customLotus ? s.customLotus.mult : 2.95}x</span>
          </div>
          <div style="font-size:11.5px;color:var(--muted);margin-bottom:6px;">
            目前裝備必殺：<strong style="color:#fde68a;">${esc(s.customLotus ? s.customLotus.name : '佛怒火蓮')}</strong>
          </div>
          ${s.flames.length >= 2 ? `
            <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:7px;">
              ${s.flames.map(fid => {
                const f = L.FLAMES.find(x => x.id === fid);
                const sel = uiState.lotusPick.includes(fid);
                return `<button class="icon-btn" style="${sel ? `border-color:${f.color};color:${f.color};background:rgba(255,255,255,0.08);` : ''}" data-act="toggle-lotus-flame" data-id="${fid}">${sel ? '✓ ' : ''}${f.name}</button>`;
              }).join('')}
            </div>
            <button class="game-btn purple" style="width:100%;padding:6px;" data-act="fuse-lotus">🔥 融合所選異火（需選 2~4 朵）</button>
          ` : '<div style="font-size:11.5px;color:var(--muted);">收服至少 2 朵異火後，即可在此自由配比多色【佛怒火蓮】並帶入實戰！</div>'}
        </div>
        <div class="panel-card" style="font-size:11.5px;">
          <div style="margin-bottom:5px;">擁有 <strong style="color:var(--gold);">${s.flameMaps} 張異火殘圖</strong>｜吞噬前鎮壓輔助（降低反噬風險）：</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;">
            ${aidBtn('none', '徒手吞噬')}
            ${aidBtn('ice', '冰靈寒泉 (-15% / 600金)')}
            ${aidBtn('pill', `護脈丹 (-24% / 存${s.pills.humaidan || 0})`)}
          </div>
        </div>
      `;

      body = lotusHtml + L.FLAMES.map(f => {
        const owned = s.flames.includes(f.id);
        const tr = traits[f.id] || { origin: '天地火脈', temp: 3000, trait: '焚燒萬物' };
        const fd = (s.flameDetails && s.flameDetails[f.id]) || { lvl: 1, awaken: 25 };
        const reqR = L.REALMS[f.minRealm].name;
        const aidRed = uiState.flameAid === 'ice' ? 15 : uiState.flameAid === 'pill' ? 24 : 0;
        const estRisk = Math.max(5, Math.min(72, f.risk - aidRed - Math.floor(s.yaolao * 0.25) - (s.companions.medusa >= 40 ? 12 : 0) - Math.floor(s.soul / 40) + Math.floor(s.mindDemon * 0.3)));
        return `
          <div class="panel-card ${owned ? 'flame-border' : ''}">
            <div class="sec-head" style="margin-bottom:4px;">
              <div class="sec-title" style="color:${f.color};">第${f.rank}名・${f.name} ${owned ? `<span class="badge gold">Lv.${fd.lvl}</span>` : ''}</div>
              <span class="badge ${owned ? 'jade' : ''}">${owned ? `覺醒 ${fd.awaken}%` : `需 ${reqR}`}</span>
            </div>
            <div style="font-size:11px;color:var(--cyan);margin-bottom:3px;">📍 ${tr.origin} · 🔥 溫度 ${tr.temp}°C</div>
            <div style="font-size:11.5px;color:#fde68a;margin-bottom:5px;">✨ 神通：${tr.trait}</div>
            ${owned ? `
              <div class="progress-track" style="height:6px;margin-bottom:6px;"><div class="progress-fill" style="width:${fd.awaken}%"></div></div>
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;">
                <span style="font-family:var(--mono);">戰力 +${fmtNum(f.power * (1 + (fd.lvl - 1) * 0.18))}</span>
                <button class="game-btn gold" style="padding:4px 9px;font-size:11.5px;" data-act="nurture-flame" data-id="${f.id}">🔥 淬煉火靈 (2魔核)</button>
              </div>
            ` : `
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;">
                <span style="font-family:var(--mono);">戰力 +${fmtNum(f.power)}｜修煉 +${Math.round(f.cultBonus * 100)}%</span>
                <button class="game-btn gold" style="padding:5px 9px;font-size:11.5px;" data-act="devour-flame" data-id="${f.id}" ${(s.realm >= f.minRealm && s.flameMaps >= 1) ? '' : 'disabled'}>
                  吞噬 (風險 ${estRisk}%)
                </button>
              </div>
            `}
          </div>
        `;
      }).join('');
    } else if (uiState.flameSub === 'pets') {
      const pets = window.DOUPO_PETS ? window.DOUPO_PETS.PETS : [];
      const stages = ['幼生期', '成長期', '化形聖獸'];
      body = `
        <div class="panel-card gold-border" style="font-size:12px;">
          🐾 <strong>靈寵魔獸養成</strong>：契約出戰後會<strong>真實飛舞在主角身旁</strong>，並在實戰中每回合自動施放神通協同追擊！（魔核：${s.cores}｜靈藥：${s.herbs}）
        </div>
      ` + pets.map(p => {
        const owned = (s.ownedPets || []).includes(p.id);
        const active = s.activePet === p.id;
        const ps = (s.petStats && s.petStats[p.id]) || { lvl: 1, stage: 0 };
        const rCol = p.rarity === 'UR' ? '#f5c451' : p.rarity === 'SSR' ? '#c084fc' : '#38bdf8';
        const petImg = window.DOUPO_PET_ART ? window.DOUPO_PET_ART.getPetDataUrl(p.id) : '';
        return `
          <div class="panel-card ${active ? 'gold-border' : ''}">
            <div style="display:flex;gap:10px;align-items:flex-start;margin-bottom:7px;">
              <div class="pet-portrait-box" style="border-color:${rCol};">
                ${petImg ? `<img src="${petImg}" alt="${esc(p.name)}" />` : ''}
              </div>
              <div style="flex:1;min-width:0;">
                <div class="sec-head" style="margin-bottom:3px;">
                  <div class="sec-title" style="color:${rCol};font-size:13px;">[${p.rarity}] ${p.name}</div>
                  <span class="badge ${active ? 'jade' : ''}">${active ? '✓ 出戰中' : owned ? `${stages[ps.stage]} Lv.${ps.lvl}` : p.tier}</span>
                </div>
                <div style="font-size:11px;color:var(--muted);margin-bottom:4px;line-height:1.45;">${p.desc}</div>
                <div style="font-size:10.5px;color:var(--cyan);font-family:var(--mono);">神通：${p.skillName} · 戰+${fmtNum(p.basePower)} · 速+${Math.round(p.cultBonus * 100)}%</div>
              </div>
            </div>
            ${owned ? `
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                <button class="game-btn ${active ? 'jade' : 'gold'}" style="padding:4px 9px;font-size:11.5px;" data-act="deploy-pet" data-id="${p.id}" ${active ? 'disabled' : ''}>${active ? '隨行出戰中' : '召喚出戰'}</button>
                <button class="game-btn purple" style="padding:4px 9px;font-size:11.5px;" data-act="feed-pet" data-id="${p.id}">餵魔核升級(2核)</button>
                <button class="game-btn" style="padding:4px 9px;font-size:11.5px;" data-act="evolve-pet" data-id="${p.id}" ${ps.stage >= 2 ? 'disabled' : ''}>${ps.stage >= 2 ? '已滿階' : `血脈進階(Lv.${(ps.stage + 1) * 5})`}</button>
              </div>
            ` : `
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:11px;color:var(--muted);">需 ${L.REALMS[p.minRealm].name}</span>
                <button class="game-btn gold" style="padding:5px 10px;font-size:11.5px;" data-act="adopt-pet" data-id="${p.id}" ${s.realm >= p.minRealm ? '' : 'disabled'}>
                  契約 (${p.costXianyu ? `💎${p.costXianyu}` : `💰${p.costGold}`})
                </button>
              </div>
            `}
          </div>
        `;
      }).join('');
    } else if (uiState.flameSub === 'alchemy') {
      body = `
        <div class="panel-card" style="display:flex;justify-content:space-between;align-items:center;font-size:12px;">
          <span>品階：<strong style="color:var(--purple);">${L.ALCHEMY_RANKS[s.alchemyRank]}</strong> (經驗 ${s.alchemyXp}/100)</span>
          <span>靈藥 ${s.herbs}｜魔核 ${s.cores}</span>
        </div>
      ` + L.PILLS.map(p => {
        const owned = s.pills[p.id] || 0;
        const canCraft = s.alchemyRank >= Math.max(0, p.grade - 1) && s.herbs >= p.herbCost && s.cores >= p.coreCost;
        return `
          <div class="panel-card">
            <div class="sec-head">
              <div class="sec-title">${p.grade}品・${p.name}</div>
              <span class="badge gold">庫存 ×${owned}</span>
            </div>
            <div style="font-size:12px;color:var(--muted);margin-bottom:7px;">${p.desc}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <span style="font-size:11px;font-family:var(--mono);color:var(--muted);">耗: 藥${p.herbCost} 核${p.coreCost}｜售 ${p.goldVal}金</span>
              <div style="display:flex;gap:5px;">
                <button class="game-btn purple" style="padding:5px 8px;" data-act="craft-pill" data-id="${p.id}" ${canCraft ? '' : 'disabled'}>煉丹</button>
                <button class="game-btn jade" style="padding:5px 8px;" data-act="use-pill" data-id="${p.id}" ${owned > 0 ? '' : 'disabled'}>服用</button>
                <button class="game-btn" style="padding:5px 8px;" data-act="sell-pill" data-id="${p.id}" ${owned > 0 ? '' : 'disabled'}>售出</button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    } else {
      body = L.SKILLS.map(sk => {
        const owned = s.skills.includes(sk.id);
        const canBuy = !owned && s.realm >= sk.minRealm && s.gold >= sk.cost;
        return `
          <div class="panel-card ${owned ? 'gold-border' : ''}">
            <div class="sec-head">
              <div class="sec-title">${sk.name} <span class="badge purple">${sk.tier}</span></div>
              <span class="badge ${owned ? 'jade' : ''}">${owned ? '已習得' : `需 ${L.REALMS[sk.minRealm].name}`}</span>
            </div>
            <div style="font-size:12px;color:var(--muted);margin-bottom:7px;">${sk.desc}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:11.5px;font-family:var(--mono);color:var(--gold);">戰力加成 +${fmtNum(sk.power)}</span>
              ${owned ? '<span class="badge jade">修煉圓滿</span>' : `<button class="game-btn gold" data-act="learn-skill" data-id="${sk.id}" ${canBuy ? '' : 'disabled'}>習得 (${fmtNum(sk.cost)} 金)</button>`}
            </div>
          </div>
        `;
      }).join('');
    }

    return subNav + body;
  }

  // ==========================================================
  // Tab 4: 江湖社群（120 假人聊天 / 暗網論壇 / 私訊 / 120 人天榜）
  // ==========================================================
  function renderSocialTab(s) {
    const unreadDm = s.dms.filter(d => !d.resolved).length;
    const subNav = `
      <div class="subtabs">
        <button class="subtab-btn ${uiState.socialSub === 'chat' ? 'active' : ''}" data-sub="social:chat">世界頻道</button>
        <button class="subtab-btn ${uiState.socialSub === 'forum' ? 'active' : ''}" data-sub="social:forum">暗網論壇</button>
        <button class="subtab-btn ${uiState.socialSub === 'dm' ? 'active' : ''}" data-sub="social:dm">私訊 ${unreadDm ? `(${unreadDm})` : ''}</button>
        <button class="subtab-btn ${uiState.socialSub === 'rank' ? 'active' : ''}" data-sub="social:rank">120人天榜</button>
      </div>
    `;

    let body = '';
    if (uiState.socialSub === 'chat') {
      const online = s.bots.filter(b => b.status !== '離線').length;
      body = `
        <div class="panel-card">
          <div class="sec-head">
            <div class="sec-title">💬 一區・烏坦城 世界頻道</div>
            <span class="badge jade">🟢 ${online} / ${s.bots.length} 人在線</span>
          </div>
          <div class="chat-feed">
            ${s.worldChat.map(m => {
              if (m.type === 'redpacket') {
                return `
                  <div class="chat-msg redpacket">
                    <div class="chat-meta">
                      <strong style="color:#fde047;">🧧 [V${m.vip} 課金大佬] ${esc(m.name)} 發紅包！</strong>
                      <span style="color:#fed7aa;">${esc(m.time)}</span>
                    </div>
                    <div style="margin-bottom:6px;color:#fef3c7;">${esc(m.text)}</div>
                    <button class="game-btn ${m.claimed ? '' : 'gold'}" style="width:100%;padding:5px;font-size:11.5px;" data-act="claim-rp" data-id="${m.id}" ${m.claimed ? 'disabled' : ''}>
                      ${m.claimed ? '✓ 已領取紅包獎勵' : `🧧 立即搶紅包（💰+${m.goldAmt} · 💎+${m.xianyuAmt}）`}
                    </button>
                  </div>
                `;
              }
              if (m.type === 'system') {
                return `<div class="chat-msg system"><div class="chat-meta"><strong>📢 ${esc(m.name)}</strong><span>${esc(m.time)}</span></div><div>${esc(m.text)}</div></div>`;
              }
              if (m.type === 'player') {
                return `<div class="chat-msg player"><div class="chat-meta"><strong style="color:var(--cyan);">[主角] ${esc(m.name)}</strong><span>${esc(m.time)}</span></div><div>${esc(m.text)}</div></div>`;
              }
              const pInfo = B.PERSONAS[m.persona] || B.PERSONAS.lore;
              return `
                <div class="chat-msg">
                  <div class="chat-meta">
                    <span>
                      <span class="badge" style="color:${pInfo.color};border-color:${pInfo.color};padding:0 5px;">V${m.vip} ${pInfo.label}</span>
                      <a class="bot-link" style="color:${pInfo.color};margin-left:4px;" data-act="open-bot" data-id="${m.botId}">${esc(m.name)}</a>
                    </span>
                    <span style="color:var(--muted);">${esc(m.time)}</span>
                  </div>
                  <div>${esc(m.text)}</div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="chat-input-row">
            <input id="chatInput" type="text" placeholder="在世界頻道發言（120位假人會看懂並回覆你）..." />
            <button class="game-btn gold" data-act="send-chat">發送</button>
          </div>
        </div>
      `;
    } else if (uiState.socialSub === 'forum') {
      body = s.forumPosts.map(p => {
        const pInfo = B.PERSONAS[p.authorPersona] || B.PERSONAS.lore;
        return `
          <div class="panel-card">
            <div class="sec-head">
              <div class="sec-title" style="font-size:13px;">${esc(p.title)}</div>
              <span class="badge" style="color:${pInfo.color};">${pInfo.label}</span>
            </div>
            <div style="font-size:12px;color:var(--muted);margin-bottom:8px;">${esc(p.body)}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;">
              <span>發帖人：<a class="bot-link" style="color:${pInfo.color};" data-act="open-bot" data-id="${p.authorId}">${esc(p.authorName)}</a> · 👍 ${p.likes}</span>
              <button class="game-btn ${p.resolved ? '' : 'purple'}" style="padding:5px 9px;" data-act="forum-act" data-id="${p.id}" ${p.resolved ? 'disabled' : ''}>
                ${p.resolved ? '已處理' : p.actionLabel}
              </button>
            </div>
          </div>
        `;
      }).join('');
    } else if (uiState.socialSub === 'dm') {
      body = s.dms.length ? s.dms.map(dm => {
        const pInfo = B.PERSONAS[dm.botPersona] || B.PERSONAS.lore;
        return `
          <div class="panel-card ${dm.resolved ? '' : 'gold-border'}">
            <div class="sec-head">
              <div class="sec-title">
                <a class="bot-link" style="color:${pInfo.color};" data-act="open-bot" data-id="${dm.botId}">${esc(dm.botName)}</a>
                <span class="badge">${pInfo.label}</span>
              </div>
              <span class="badge ${dm.resolved ? '' : 'flame'}">${dm.resolved ? '已回覆' : '新私訊'}</span>
            </div>
            <div class="story-text" style="margin-bottom:8px;">${esc(dm.text)}</div>
            ${dm.resolved
              ? `<div style="font-size:12px;color:var(--jade);">✓ 結果：${esc(dm.resultText)}</div>`
              : `<div class="choice-list">${dm.replies.map((rep, idx) => `
                  <button class="choice-btn" style="padding:7px 9px;" data-act="reply-dm" data-id="${dm.id}" data-idx="${idx}">
                    <div class="choice-title" style="font-size:12px;">${esc(rep.label)}</div>
                  </button>
                `).join('')}</div>`
            }
          </div>
        `;
      }).join('') : '<div class="panel-card" style="text-align:center;color:var(--muted);">暫無私訊</div>';
    } else {
      // Full 120-bot + Player dynamic leaderboard with search & persona filter!
      const myPwr = E.calcPower(s);
      const combined = [
        { id: 'ME', name: s.playerName, realm: s.realm, star: s.star, power: myPwr, flames: s.flames.length, guild: '主角陣營', persona: 'me', vip: '主角', isMe: true },
        ...s.bots
      ].sort((a, b) => b.power - a.power);

      const myRank = combined.findIndex(x => x.isMe) + 1;
      const q = uiState.botSearch.trim().toLowerCase();
      const filtered = combined.filter(x => {
        if (x.isMe) return true;
        if (uiState.botFilter !== 'all' && x.persona !== uiState.botFilter) return false;
        if (q && !x.name.toLowerCase().includes(q) && !x.guild.toLowerCase().includes(q)) return false;
        return true;
      });

      const filterBtns = [
        ['all', `全部(${s.bots.length})`],
        ['whale', '課金大佬'],
        ['grinder', '肝帝'],
        ['pk', 'PK狂'],
        ['schemer', '暗網釣魚'],
        ['merchant', '黃牛']
      ].map(([k, lbl]) => `<button class="icon-btn" style="${uiState.botFilter === k ? 'border-color:var(--gold);color:var(--gold);' : ''}" data-act="bot-filter" data-val="${k}">${lbl}</button>`).join('');

      body = `
        <div class="panel-card">
          <div class="sec-head">
            <div class="sec-title">🏆 全服戰力天榜 (共 ${combined.length} 人)</div>
            <span class="badge gold">你的排名：第 ${myRank} 名</span>
          </div>
          <div style="display:flex;gap:6px;margin-bottom:7px;">
            <input id="botSearchInput" type="text" value="${esc(uiState.botSearch)}" placeholder="搜尋假人網名或宗門（共120位）..." style="flex:1;background:rgba(8,11,20,0.85);border:1px solid var(--border-soft);border-radius:8px;padding:6px 9px;color:var(--text);font-size:12px;" />
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:9px;">${filterBtns}</div>
          <div style="display:flex;flex-direction:column;gap:6px;max-height:390px;overflow-y:auto;">
            ${filtered.map(item => {
              const rankNum = combined.indexOf(item) + 1;
              const rName = L.REALMS[item.realm].name;
              const pInfo = item.isMe ? { label: '你', color: '#f5c451' } : (B.PERSONAS[item.persona] || B.PERSONAS.lore);
              return `
                <div class="bot-row ${item.isMe ? 'me' : ''}" ${item.isMe ? '' : `data-act="open-bot" data-id="${item.id}"`}>
                  <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                    <span style="font-family:var(--mono);font-weight:900;width:28px;color:${rankNum <= 3 ? 'var(--gold)' : 'var(--muted)'};">#${rankNum}</span>
                    <div style="min-width:0;">
                      <div style="font-weight:800;font-size:12.5px;color:${pInfo.color};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                        ${esc(item.name)} ${item.isFriend ? '🤝' : ''}${item.isEnemy ? '⚔️' : ''}
                      </div>
                      <div style="font-size:11px;color:var(--muted);">${rName}${item.star}星 · ${esc(item.guild)} · ${pInfo.label}${item.flames ? ` · 🔥${item.flames}` : ''}</div>
                    </div>
                  </div>
                  <div style="text-align:right;flex-shrink:0;">
                    <div style="font-family:var(--mono);font-weight:800;font-size:12.5px;color:var(--gold);">${fmtNum(item.power)}</div>
                    <div style="font-size:10.5px;color:var(--muted);">${item.isMe ? '本人' : item.status}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    return subNav + body;
  }

  // ==========================================================
  // Tab 5: 坊市、拍賣、勢力與紅顏師徒（坊市商城＋納戒 / 拍賣 / 勢力 / 四大NPC對話與贈禮）
  // ==========================================================
  function renderWorldTab(s) {
    const subNav = `
      <div class="subtabs">
        <button class="subtab-btn ${uiState.worldSub === 'market' ? 'active' : ''}" data-sub="world:market">🏪 坊市納戒</button>
        <button class="subtab-btn ${uiState.worldSub === 'auction' ? 'active' : ''}" data-sub="world:auction">🔨 拍賣</button>
        <button class="subtab-btn ${uiState.worldSub === 'factions' ? 'active' : ''}" data-sub="world:factions">🏯 勢力</button>
        <button class="subtab-btn ${uiState.worldSub === 'companions' ? 'active' : ''}" data-sub="world:companions">🌸 紅顏師徒</button>
      </div>
    `;

    let body = '';
    if (uiState.worldSub === 'market') {
      const ext = window.DOUPO_EXT_DATA;
      const items = (ext ? ext.MARKET_ITEMS : []).filter(x => x.cat === uiState.marketCat);
      const refreshLeft = fmtCountdown(((s.market && s.market.nextRefreshAt) || Date.now()) - Date.now());
      const shards = (s.bag && s.bag.flame_shard) || 0;
      const ownedPills = L.PILLS.filter(p => (s.pills[p.id] || 0) > 0);

      body = `
        <div class="panel-card gold-border">
          <div class="sec-head" style="margin-bottom:6px;">
            <div class="sec-title" style="color:var(--gold);">🏪 鬥氣大陸坊市（每 10 分鐘刷新）</div>
            <span class="badge cyan">刷新倒數 ${refreshLeft}</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
            <div style="display:flex;gap:4px;">
              <button class="icon-btn" style="${uiState.marketCat === 'pills' ? 'border-color:var(--gold);color:var(--gold);' : ''}" data-act="market-cat" data-val="pills">💊 丹藥坊</button>
              <button class="icon-btn" style="${uiState.marketCat === 'skills' ? 'border-color:var(--gold);color:var(--gold);' : ''}" data-act="market-cat" data-val="skills">📘 功法鬥技閣</button>
              <button class="icon-btn" style="${uiState.marketCat === 'relics' ? 'border-color:var(--gold);color:var(--gold);' : ''}" data-act="market-cat" data-val="relics">🏺 異寶藥鼎</button>
            </div>
            <button class="game-btn" style="padding:4px 8px;font-size:11px;" data-act="market-refresh" ${s.gold < 250 ? 'disabled' : ''}>🔄 手動刷新(250金)</button>
          </div>

          <div style="display:flex;flex-direction:column;gap:7px;">
            ${items.map(it => {
              const bought = (s.market && s.market.bought && s.market.bought[it.id]) || 0;
              const left = Math.max(0, it.limit - bought);
              const realmOk = s.realm >= it.minRealm;
              const goldOk = s.gold >= it.price;
              const dis = !realmOk || !goldOk || left <= 0;
              const reqR = L.REALMS[it.minRealm].name;
              return `
                <div style="padding:8px 9px;background:rgba(8,11,20,0.58);border:1px solid ${dis ? 'var(--border-soft)' : 'rgba(245,196,81,0.3)'};border-radius:10px;">
                  <div class="sec-head" style="margin-bottom:3px;">
                    <strong style="font-size:12.5px;color:${realmOk ? '#fef3c7' : 'var(--muted)'};">${esc(it.name)}</strong>
                    <span class="badge ${left > 0 ? 'gold' : 'danger'}">限購 ${left}/${it.limit}</span>
                  </div>
                  <div style="font-size:11.5px;color:var(--muted);margin-bottom:6px;">${esc(it.desc)}</div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <span style="font-size:11px;font-family:var(--mono);color:${realmOk ? 'var(--cyan)' : 'var(--danger)'};">
                      ${realmOk ? `✓ 需 ${reqR}` : `🔒 需達 ${reqR} 解鎖`}
                    </span>
                    <button class="game-btn ${dis ? '' : 'gold'}" style="padding:5px 10px;font-size:11.5px;" data-act="market-buy" data-id="${it.id}" ${dis ? 'disabled' : ''}>
                      ${left <= 0 ? '已售罄' : !realmOk ? '境界未達' : !goldOk ? `餘額不足(${fmtNum(it.price)}金)` : `💰 ${fmtNum(it.price)} 購買`}
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="panel-card">
          <div class="sec-head" style="margin-bottom:6px;">
            <div class="sec-title" style="color:var(--cyan);">💍 納戒（隨身背包）</div>
            <span class="badge">功法加成 +${Math.round((s.marketCultPerm || 0) * 100)}% 修煉 / +${fmtNum(s.marketPowerPerm || 0)} 戰</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(8,11,20,0.55);border-radius:8px;margin-bottom:6px;font-size:12px;">
            <span>🔥 異火碎片：<strong>${shards}</strong> 枚（2 枚可合成異火殘圖）</span>
            <button class="game-btn purple" style="padding:4px 8px;font-size:11px;" data-act="synth-shard" ${shards < 2 ? 'disabled' : ''}>合成殘圖</button>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(8,11,20,0.55);border-radius:8px;margin-bottom:7px;font-size:12px;">
            <span>🏺 裝備藥鼎：<strong style="color:var(--gold);">${s.equippedCauldron === 'wanshou' ? '萬獸鼎(+22%煉丹)' : s.equippedCauldron === 'heimo' ? '黑魔鼎(+10%煉丹)' : '凡鐵藥鼎'}</strong></span>
            <span style="font-size:11px;color:var(--muted);">已藏 ${(s.cauldrons || []).length} 尊</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;">
            ${ownedPills.length ? ownedPills.map(p => `
              <button class="icon-btn" data-act="use-pill" data-id="${p.id}" title="點擊直接服用">${esc(p.name)} ×${s.pills[p.id]}</button>
            `).join('') : '<span style="font-size:11.5px;color:var(--muted);">納戒中暫無丹藥，可在上方丹藥坊購入！</span>'}
          </div>
        </div>
      `;
    } else if (uiState.worldSub === 'auction') {
      const a = s.auction;
      body = `
        <div class="panel-card gold-border">
          <div class="sec-head">
            <div class="sec-title" style="color:var(--gold);">🔨 ${esc(a.name)}</div>
            <span class="badge flame">剩餘 ${a.roundsLeft} 輪落槌</span>
          </div>
          <div style="font-size:12px;color:var(--muted);margin-bottom:8px;">${esc(a.desc)}</div>
          <div class="stat-grid" style="grid-template-columns:1fr 1fr;margin-bottom:9px;">
            <div class="stat-cell"><div class="stat-k">當前最高價</div><div class="stat-v" style="color:var(--gold);">${fmtNum(a.currentBid)} 金幣</div></div>
            <div class="stat-cell"><div class="stat-k">目前領先者</div><div class="stat-v" style="color:${a.highestIsPlayer ? 'var(--jade)' : 'var(--danger)'};">${esc(a.highestBidder)}</div></div>
          </div>
          <div class="btn-grid-3" style="margin-bottom:10px;">
            <button class="game-btn gold" data-act="bid" data-step="150">加價 +150</button>
            <button class="game-btn purple" data-act="bid" data-step="500">豪氣 +500</button>
            <button class="game-btn" data-act="skip-lot">🔄 換下件</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;">
            ${a.bidLog.slice(0, 6).map(l => `<div class="log-line">${esc(l)}</div>`).join('')}
          </div>
        </div>
      `;
    } else if (uiState.worldSub === 'factions') {
      body = `
        <div class="panel-card flame-border" style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div class="sec-title" style="color:var(--danger);">💀 魂殿通緝仇恨度</div>
            <div style="font-size:11.5px;color:var(--muted);">仇恨越高越常遭遇魂殿護法夜襲</div>
          </div>
          <div style="font-family:var(--mono);font-size:18px;font-weight:900;color:var(--danger);">${s.hunHate} / 100</div>
        </div>
      ` + L.FACTIONS.map(fac => {
        const val = s.factions[fac.id] || 0;
        const pct = Math.max(0, Math.min(100, (val + 100) / 2));
        return `
          <div class="panel-card">
            <div class="sec-head">
              <div class="sec-title">${fac.name}</div>
              <span class="badge ${val >= 30 ? 'jade' : val < 0 ? 'danger' : ''}">聲望 ${val >= 0 ? '+' : ''}${val}</span>
            </div>
            <div style="font-size:12px;color:var(--muted);margin-bottom:6px;">${fac.desc}</div>
            <div class="progress-track"><div class="progress-fill ${val < 0 ? 'danger' : 'jade'}" style="width:${pct}%"></div></div>
          </div>
        `;
      }).join('');
    } else {
      const ext = window.DOUPO_EXT_DATA;
      const npcs = ext ? ext.NPC_PROFILES : [];
      body = `
        <div class="panel-card" style="font-size:11.5px;color:#fde68a;border-color:rgba(245,196,81,0.32);display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span>💬 全員真人普通話配音！贈送納戒資源解鎖台詞與福利（靈藥 ${s.herbs}｜魔核 ${s.cores}）</span>
          <button class="game-btn gold" style="padding:4px 8px;font-size:11px;flex-shrink:0;" data-act="open-world-npcs">📜 大陸人物誌</button>
        </div>
      ` + npcs.map(npc => {
        const val = npc.id === 'yaolao' ? s.yaolao : (s.companions[npc.id] || 0);
        const tierInfo = ext.getAffinityTier(val);
        const claimed = (s.npcDailyClaimed && s.npcDailyClaimed[npc.id] || 0) >= s.day;
        return `
          <div class="panel-card gold-border">
            <div class="sec-head" style="margin-bottom:4px;">
              <div class="sec-title" style="color:${npc.color};">${esc(npc.name)} <span class="badge" style="color:${tierInfo.color};border-color:${tierInfo.color};">${tierInfo.label}</span></div>
              <span style="font-family:var(--mono);font-size:12px;font-weight:800;color:${npc.color};">♥ ${val}/100</span>
            </div>
            <div style="font-size:11px;color:var(--muted);margin-bottom:5px;">${esc(npc.title)} · ${esc(npc.dailyDesc)}</div>
            <div class="progress-track" style="margin-bottom:8px;"><div class="progress-fill ${npc.id === 'yaolao' ? 'jade' : 'purple'}" style="width:${Math.max(0, val)}%"></div></div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;">
              <button class="game-btn gold" style="padding:4px 9px;font-size:11.5px;" data-act="npc-talk" data-id="${npc.id}">💬 語音對話</button>
              <button class="game-btn jade" style="padding:4px 9px;font-size:11.5px;" data-act="npc-daily" data-id="${npc.id}" ${claimed ? 'disabled' : ''}>${claimed ? '✓ 今日已領' : '✨ 每日福利'}</button>
              <button class="icon-btn" data-act="npc-gift" data-id="${npc.id}" data-gift="herb">🎁靈藥(3)</button>
              <button class="icon-btn" data-act="npc-gift" data-id="${npc.id}" data-gift="core">🎁魔核(1)</button>
              <button class="icon-btn" data-act="npc-gift" data-id="${npc.id}" data-gift="pill">🎁丹藥(1)</button>
            </div>
          </div>
        `;
      }).join('');
    }

    return subNav + body;
  }

  // ==========================================================
  // Modals: 6-Slot Save Manager, 55+ Variables, Bot Profile, Ending
  // ==========================================================
  function renderModal(s) {
    const backdrop = document.getElementById('modalBackdrop');
    const box = document.getElementById('modalBox');
    if (!uiState.openModal) {
      backdrop.classList.remove('open');
      return;
    }
    backdrop.classList.add('open');

    if (uiState.openModal === 'world_npcs') {
      const wn = window.DOUPO_WORLD_NPCS;
      const myReg = window.DOUPO_EXT_DATA ? window.DOUPO_EXT_DATA.getRegionByRealm(s.realm) : { id: 'wutan', name: '烏坦城・蕭家' };
      const list = s.npcData ? Object.values(s.npcData) : [];
      const nextNewsSec = Math.max(0, Math.ceil(((s.worldNpcLastNewsMs || 0) + 90000 - Date.now()) / 1000));
      const statusColor = (st) => st === '閉關修煉' ? 'var(--purple)' : (st === '重傷休養' || st === '靈魂虛弱') ? 'var(--danger)' : st === '尋寶中' ? 'var(--gold)' : 'var(--jade)';

      box.innerHTML = `
        <div class="sec-head" style="margin-bottom:6px;">
          <div class="sec-title" style="color:var(--gold);">📜 大陸人物誌（天機榜・動態演化）</div>
          <button class="icon-btn" data-act="close-modal">✕ 關閉</button>
        </div>
        <div class="panel-card gold-border" style="padding:8px 10px;margin-bottom:9px;font-size:11.5px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px;">
            <span>📍 你目前位於：<strong style="color:var(--jade);">${esc(myReg.name)}</strong>（${L.REALMS[s.realm].name}${s.star}星）</span>
            <button class="game-btn purple" style="padding:3px 8px;font-size:10.5px;" data-act="trigger-npc-news">⚡ 推演快報 (${nextNewsSec}s)</button>
          </div>
          <div style="color:var(--muted);font-size:11px;">
            同地域且對方非閉關時可解鎖【拜訪交談】【贈送丹藥】【切磋較量】；對方「重傷休養／靈魂虛弱」時送丹藥好感 <strong>×2</strong>！
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          ${list.map(npc => {
            if (wn) wn.syncFateFlags(s, npc);
            const respect = wn ? wn.calcRespect(s, npc) : (npc.respect || 20);
            const rObj = L.REALMS[npc.realm] || L.REALMS[0];
            const locName = (wn && wn.REGION_META[npc.location]) || npc.location;
            const sameRegion = npc.location === myReg.id;
            const secluded = npc.status === '閉關修煉';
            const canInteract = sameRegion && !secluded;
            const isWeak = npc.status === '重傷休養' || npc.status === '靈魂虛弱';
            const diff = npc.realm - s.realm;
            const gapTxt = diff > 0 ? `高你 ${diff} 大階` : diff < 0 ? `低你 ${Math.abs(diff)} 大階` : '與你同大境界';
            return `
              <div class="panel-card ${sameRegion ? 'gold-border' : ''}" style="padding:9px 10px;">
                <div style="display:flex;gap:9px;align-items:flex-start;margin-bottom:6px;">
                  <img src="${npc.img}" alt="${esc(npc.name)}" style="width:52px;height:68px;object-fit:cover;object-position:top;border-radius:9px;border:1.5px solid ${npc.color};flex-shrink:0;" />
                  <div style="flex:1;min-width:0;">
                    <div class="sec-head" style="margin-bottom:2px;">
                      <strong style="color:${npc.color};font-size:13px;">${esc(npc.name)}</strong>
                      <span class="badge" style="color:${statusColor(npc.status)};border-color:${statusColor(npc.status)};font-size:10px;">${esc(npc.status)}</span>
                    </div>
                    <div style="font-size:10.5px;color:var(--muted);margin-bottom:3px;">${esc(npc.title)}</div>
                    <div style="display:flex;align-items:center;justify-content:space-between;font-size:11px;font-family:var(--mono);margin-bottom:3px;">
                      <span style="color:${rObj.color};font-weight:800;">${rObj.name} ${npc.star}星 (${Math.round(npc.qi)}%)</span>
                      <span style="color:var(--muted);font-size:10px;">${gapTxt}</span>
                    </div>
                    <div class="progress-track" style="height:5px;margin-bottom:4px;"><div class="progress-fill" style="width:${Math.min(100, Math.round(npc.qi))}%"></div></div>
                    <div style="display:flex;flex-wrap:wrap;gap:6px;font-size:10.5px;">
                      <span style="color:${sameRegion ? 'var(--jade)' : 'var(--cyan)'};font-weight:700;">📍 ${esc(locName)}${sameRegion ? ' (同地域!)' : ''}</span>
                      <span>♥ 好感 ${npc.affinity}</span>
                      <span style="color:var(--gold);">👑 敬畏 ${respect}</span>
                    </div>
                  </div>
                </div>
                <div style="font-size:10.5px;color:#fde68a;background:rgba(245,196,81,0.08);border-left:2px solid var(--gold);padding:3px 7px;border-radius:0 6px 6px 0;margin-bottom:7px;">
                  🦋 命運標籤：${esc(npc.fateFlag?.label || '命運未決')}
                </div>
                ${canInteract ? `
                  <div class="btn-grid-3" style="gap:5px;">
                    <button class="game-btn gold" style="padding:5px 4px;font-size:11px;" data-act="wnpc-visit" data-id="${npc.id}">💬 拜訪交談</button>
                    <button class="game-btn jade" style="padding:5px 4px;font-size:11px;" data-act="wnpc-gift" data-id="${npc.id}">${isWeak ? '💊 雪中送炭×2' : '🎁 贈送丹藥'}</button>
                    <button class="game-btn purple" style="padding:5px 4px;font-size:11px;" data-act="wnpc-spar" data-id="${npc.id}">⚔️ 切磋較量</button>
                  </div>
                ` : `
                  <div style="font-size:11px;color:var(--muted);text-align:center;padding:4px;background:rgba(8,11,20,0.45);border-radius:7px;">
                    ${!sameRegion ? `🔒 對方目前在「${esc(locName)}」，突破至同地域或待其雲遊前來方可偶遇互動` : '🔒 對方正在閉關修煉中，切勿打擾'}
                  </div>
                `}
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (uiState.openModal === 'profile') {
      const presets = [
        ['蕭炎', 'assets/char_xiaoyan.jpg'],
        ['煉藥師蕭炎', 'assets/robe_alchemist.jpg'],
        ['青蓮蕭炎', 'assets/robe_azure.jpg'],
        ['古薰兒', 'assets/xuner_cg.jpg'],
        ['美杜莎', 'assets/char_medusa.jpg'],
        ['小醫仙', 'assets/char_yixian.jpg'],
        ['雲韻', 'assets/char_yunyun.jpg'],
        ['藥老', 'assets/char_yaolao.jpg']
      ];
      const vInfo = window.DOUPO_VOICE ? window.DOUPO_VOICE.getVoiceDiagnostics() : { male: 'zh-CN', female: 'zh-CN', provider: 'browser', neuralDetected: false };
      const vCfg = window.DOUPO_VOICE ? window.DOUPO_VOICE.getCloudConfig() : { provider: 'browser', apiKey: '', groupId: '' };
      box.innerHTML = `
        <div class="sec-head">
          <div class="sec-title" style="color:var(--gold);">🪪 個人檔案・自訂頭像與真人語音工作室</div>
          <button class="icon-btn" data-act="close-modal">✕ 關閉</button>
        </div>
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;padding:10px;background:var(--card);border-radius:12px;border:1px solid var(--border);">
          <div class="avatar-ring" style="width:62px;height:62px;font-size:24px;">
            ${s.playerAvatar ? `<img src="${esc(s.playerAvatar)}" alt="預覽頭像" />` : esc(s.playerName.charAt(0) || '蕭')}
          </div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:12.5px;font-weight:800;color:#fef3c7;margin-bottom:5px;">自行上傳本地頭像（GitHub Pages 靜態離線可用！）</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="game-btn gold" style="padding:5px 10px;font-size:11.5px;" data-act="upload-avatar-btn">📷 上傳本地圖片</button>
              ${s.playerAvatar ? '<button class="game-btn danger" style="padding:5px 8px;font-size:11.5px;" data-act="clear-avatar">恢復預設</button>' : ''}
            </div>
          </div>
        </div>
        <div style="font-size:11.5px;color:var(--muted);margin-bottom:4px;">或一鍵套用 3D 國風預設頭像：</div>
        <div class="avatar-preset-grid">
          ${presets.map(([nm, src]) => `
            <button class="avatar-preset-btn" data-act="set-preset-avatar" data-src="${src}" title="${nm}">
              <img src="${src}" alt="${nm}" />
            </button>
          `).join('')}
        </div>
        <div class="panel-card" style="margin-top:8px;">
          <div style="font-size:12px;font-weight:800;color:var(--gold);margin-bottom:6px;">✏️ 修改道號（實時顯示於天榜與聊天）</div>
          <div style="display:flex;gap:6px;">
            <input id="profileNameInput" type="text" value="${esc(s.playerName)}" maxlength="12" style="flex:1;background:rgba(8,11,20,0.85);border:1px solid var(--border-soft);border-radius:8px;padding:6px 8px;color:var(--text);font-size:12px;" />
            <button class="game-btn jade" data-act="save-profile-name">保存道號</button>
          </div>
        </div>
        <div class="panel-card gold-border" style="margin-top:8px;font-size:11.5px;">
          <div class="sec-head" style="margin-bottom:5px;">
            <span style="font-weight:800;color:var(--jade);">🐟 Fish Audio 真人級普通話語音工作室</span>
            <span class="badge ${vCfg.apiKey || vInfo.prebakedCount > 0 ? 'jade' : 'flame'}">${vCfg.provider === 'fish' && vCfg.apiKey ? '🐟 Fish Audio 連線中' : vInfo.prebakedCount > 0 ? `📦 已載入 ${vInfo.prebakedCount} 條真人音檔` : '待填入 Fish Key'}</span>
          </div>
          <div style="color:var(--muted);margin-bottom:6px;line-height:1.5;">
            支援 <a href="https://fish.audio/zh-CN/ai-voice-generator/" target="_blank" style="color:var(--cyan);">Fish Audio (OpenAudio S1/S2/S3)</a> 真人情感配音！本機測試時會自動透過 <code>/api/fish-tts</code> 零 CORS 播放並<strong>自動壓縮存成 .m4a 語音包</strong>，上傳 GitHub 後所有人免 Key 直接聽！
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;">
            <button class="icon-btn" data-act="audition-voice" data-role="xiaoyan">▶ 蕭炎</button>
            <button class="icon-btn" data-act="audition-voice" data-role="xuner">▶ 蕭薰兒</button>
            <button class="icon-btn" data-act="audition-voice" data-role="medusa">▶ 美杜莎</button>
            <button class="icon-btn" data-act="audition-voice" data-role="yixian">▶ 小醫仙</button>
            <button class="icon-btn" data-act="audition-voice" data-role="yaolao">▶ 藥老</button>
            <button class="icon-btn" data-act="audition-voice" data-role="yunyun">▶ 雲韻</button>
          </div>
          <div style="padding-top:7px;border-top:1px solid var(--border-soft);display:flex;flex-direction:column;gap:5px;">
            <div style="display:flex;gap:5px;">
              <select id="voiceProviderSel" style="flex:1;background:rgba(8,11,20,0.9);border:1px solid var(--border-soft);border-radius:7px;padding:5px;color:var(--text);font-size:11px;">
                <option value="fish" ${vCfg.provider === 'fish' ? 'selected' : ''}>🐟 Fish Audio（OpenAudio 真人情感・推薦）</option>
                <option value="minimax" ${vCfg.provider === 'minimax' ? 'selected' : ''}>MiniMax Speech-02（戲劇普通話）</option>
                <option value="gemini" ${vCfg.provider === 'gemini' ? 'selected' : ''}>Google Gemini Flash TTS</option>
                <option value="browser" ${vCfg.provider === 'browser' ? 'selected' : ''}>免費備用：瀏覽器內建普通話</option>
              </select>
              <select id="fishModelSel" style="width:108px;background:rgba(8,11,20,0.9);border:1px solid var(--border-soft);border-radius:7px;padding:5px;color:var(--gold);font-size:11px;">
                <option value="s3-pro-free" ${(vCfg.fishModel || 's3-pro-free') === 's3-pro-free' ? 'selected' : ''}>s3-pro-free(免費)</option>
                <option value="s3-pro" ${vCfg.fishModel === 's3-pro' ? 'selected' : ''}>s3-pro</option>
                <option value="s2.1-pro" ${vCfg.fishModel === 's2.1-pro' ? 'selected' : ''}>s2.1-pro</option>
                <option value="s1" ${vCfg.fishModel === 's1' ? 'selected' : ''}>s1</option>
              </select>
            </div>
            <div style="display:flex;gap:5px;">
              <input id="voiceApiKeyInp" type="password" value="${esc(vCfg.apiKey)}" placeholder="貼上 Fish Audio API Key (從 fish.audio 後台取得)" style="flex:1;background:rgba(8,11,20,0.85);border:1px solid var(--border-soft);border-radius:7px;padding:5px 7px;color:var(--text);font-size:11px;" />
              <button class="game-btn gold" style="padding:5px 9px;font-size:11px;" data-act="save-voice-cfg">套用保存</button>
            </div>
            <details style="margin-top:2px;">
              <summary style="cursor:pointer;color:var(--cyan);font-size:11px;">🎭 自訂各角色 Fish Audio 聲線 ID（可貼官網連結或 32 碼 ID）</summary>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:5px;">
                ${[['xiaoyan','蕭炎'],['xuner','蕭薰兒'],['medusa','美杜莎'],['yixian','小醫仙'],['yaolao','藥老'],['yunyun','雲韻']].map(([rk, rn]) => `
                  <input data-fishref="${rk}" type="text" value="${esc((vCfg.fishRefs && vCfg.fishRefs[rk]) || '')}" placeholder="${rn} reference_id" style="background:rgba(8,11,20,0.85);border:1px solid var(--border-soft);border-radius:6px;padding:4px 6px;color:var(--text);font-size:10.5px;" />
                `).join('')}
              </div>
            </details>
          </div>
        </div>
      `;
    } else if (uiState.openModal === 'saves') {
      const slots = E.listSaveSlots();
      box.innerHTML = `
        <div class="sec-head">
          <div class="sec-title" style="color:var(--gold);">💾 多槽存檔管理（1 自動 ＋ 5 手動）</div>
          <button class="icon-btn" data-act="close-modal">✕ 關閉</button>
        </div>
        <div style="font-size:12px;color:var(--muted);margin-bottom:10px;">
          本遊戲部署於 GitHub Pages 時，每位玩家的 6 個存檔槽皆獨立儲存在自己瀏覽器中，也可匯出 JSON 存檔碼跨手機／電腦轉移！
        </div>
        ${slots.map(sl => `
          <div class="slot-card ${sl.isAuto ? 'auto' : ''}">
            <div class="sec-head" style="margin-bottom:4px;">
              <strong style="font-size:13px;color:${sl.isAuto ? 'var(--cyan)' : 'var(--gold)'};">${sl.label}</strong>
              <span style="font-size:11px;color:var(--muted);font-family:var(--mono);">${sl.meta ? sl.meta.savedAt : '空存檔槽'}</span>
            </div>
            ${sl.meta ? `
              <div style="font-size:12px;margin-bottom:7px;">
                <strong>${esc(sl.meta.playerName)}</strong> · ${esc(sl.meta.realmText)} · 戰力 ${fmtNum(sl.meta.power)} · 第${sl.meta.day}日 · 🔥${sl.meta.flames} · 第${sl.meta.chapter}卷
                ${sl.meta.note ? `<div style="font-size:11px;color:var(--muted);">備註：${esc(sl.meta.note)}</div>` : ''}
              </div>
            ` : '<div style="font-size:12px;color:var(--muted);margin-bottom:7px;">尚無存檔紀錄</div>'}
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${sl.isAuto ? '' : `<button class="game-btn gold" style="padding:4px 9px;font-size:11.5px;" data-act="save-slot" data-slot="${sl.id}">存入此槽</button>`}
              <button class="game-btn jade" style="padding:4px 9px;font-size:11.5px;" data-act="load-slot" data-slot="${sl.id}" ${sl.meta ? '' : 'disabled'}>讀取</button>
              <button class="game-btn danger" style="padding:4px 9px;font-size:11.5px;" data-act="del-slot" data-slot="${sl.id}" ${sl.meta ? '' : 'disabled'}>清空</button>
            </div>
          </div>
        `).join('')}

        <div class="panel-card" style="margin-top:10px;">
          <div class="sec-title" style="margin-bottom:7px;">🔄 跨裝置存檔碼 / 新開輪迴</div>
          <div class="btn-grid-2" style="margin-bottom:8px;">
            <button class="game-btn" data-act="export-save">⬇ 匯出存檔 JSON</button>
            <button class="game-btn" data-act="import-save-btn">⬆ 匯入存檔 JSON</button>
          </div>
          <div style="display:flex;gap:6px;">
            <input id="newNameInput" type="text" placeholder="新角色道號（如：蕭炎）" style="flex:1;background:rgba(8,11,20,0.85);border:1px solid var(--border-soft);border-radius:8px;padding:6px 8px;color:var(--text);font-size:12px;" />
            <button class="game-btn purple" data-act="new-game">✨ 新開輪迴</button>
          </div>
        </div>
      `;
    } else if (uiState.openModal === 'vars') {
      const r = L.REALMS[s.realm];
      const rows = [
        ['境界 / 星級', `${r.name} ${s.star}星`],
        ['當前鬥氣 / 需求', `${fmtNum(s.qi)} / ${fmtNum(s.qiNeed)}`],
        ['綜合戰力', fmtNum(E.calcPower(s))],
        ['修煉速率', `+${fmtNum(E.getCultivateRate(s))}/次`],
        ['突破成功率', `${E.getBreakthroughChance(s)}% (丹藥加成+${s.breakthroughBonus}%)`],
        ['靈魂力 / 肉身', `${s.soul} / ${s.body}`],
        ['煉藥品階 / 經驗', `${L.ALCHEMY_RANKS[s.alchemyRank]} (${s.alchemyXp}%)`],
        ['焚訣等級 / 異火數', `Lv.${s.fenjueLvl} / ${s.flames.length} 朵`],
        ['異火融合度 / 反噬', `${s.flameSync}% / ${s.flameRisk}%`],
        ['體力 / 壽元年齡', `${s.stamina}/${s.maxStamina} ｜ ${s.age}/${s.lifespan}歲`],
        ['心魔 / 氣運', `${s.mindDemon}% / ${s.luck}`],
        ['殺氣 / 善惡 / 名望', `${s.killIntent} / ${s.karma} / ${s.fame}`],
        ['魂殿仇恨度', `${s.hunHate} / 100`],
        ['藥老親密度', `${s.yaolao} / 100`],
        ['金幣 / 魔核 / 靈藥 / 殘圖', `${fmtNum(s.gold)} / ${s.cores} / ${s.herbs} / ${s.flameMaps}`],
        ['蕭家 / 米特爾 / 雲嵐宗', `${s.factions.xiao} / ${s.factions.mitel} / ${s.factions.yunlan}`],
        ['迦南 / 丹塔 / 古族', `${s.factions.jianan} / ${s.factions.danta} / ${s.factions.gu}`],
        ['薰兒 / 美杜莎 / 小醫仙 / 雲韻', `${s.companions.xuner} / ${s.companions.medusa} / ${s.companions.yixian} / ${s.companions.yunyun}`],
        ['伺服器日 / 時辰 / 靈氣潮汐', `第${s.day}日 ${E.SHICHEN[s.shichenIdx]} / ${s.spiritTide}`],
        ['活躍假人帳號數', `${s.bots.length} 位`],
        ['世界線分歧旗標數', `${Object.keys(s.flags).length} 項`]
      ];
      box.innerHTML = `
        <div class="sec-head">
          <div class="sec-title" style="color:var(--cyan);">📊 全系統實時變量總覽 (55+ 聯動變量)</div>
          <button class="icon-btn" data-act="close-modal">✕ 關閉</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          ${rows.map(([k, v]) => `
            <div style="display:flex;justify-content:space-between;gap:8px;padding:6px 8px;background:var(--card);border-radius:8px;font-size:12px;">
              <span style="color:var(--muted);">${k}</span>
              <strong style="font-family:var(--mono);color:var(--gold);text-align:right;">${esc(v)}</strong>
            </div>
          `).join('')}
        </div>
      `;
    } else if (uiState.openModal === 'bot') {
      const b = s.bots.find(x => x.id === uiState.selectedBotId);
      if (!b) { uiState.openModal = null; backdrop.classList.remove('open'); return; }
      const pInfo = B.PERSONAS[b.persona] || B.PERSONAS.lore;
      const rName = L.REALMS[b.realm].name;
      box.innerHTML = `
        <div class="sec-head">
          <div class="sec-title" style="color:${pInfo.color};">${esc(b.name)} <span class="badge">V${b.vip} ${pInfo.label}</span></div>
          <button class="icon-btn" data-act="close-modal">✕ 關閉</button>
        </div>
        <div class="stat-grid" style="margin-bottom:10px;">
          <div class="stat-cell"><div class="stat-k">境界</div><div class="stat-v">${rName}${b.star}星</div></div>
          <div class="stat-cell"><div class="stat-k">戰力</div><div class="stat-v" style="color:var(--gold);">${fmtNum(b.power)}</div></div>
          <div class="stat-cell"><div class="stat-k">所屬宗門</div><div class="stat-v" style="font-size:11.5px;">${esc(b.guild)}</div></div>
          <div class="stat-cell"><div class="stat-k">異火 / 煉藥</div><div class="stat-v">🔥${b.flames} / ${b.alchemy}品</div></div>
          <div class="stat-cell"><div class="stat-k">與你關係</div><div class="stat-v">${b.affinity}</div></div>
          <div class="stat-cell"><div class="stat-k">暗網懸賞</div><div class="stat-v" style="color:var(--danger);">${b.bounty ? fmtNum(b.bounty) : '無'}</div></div>
        </div>
        <div class="btn-grid-3">
          <button class="game-btn gold" data-act="duel-bot" data-id="${b.id}">⚔️ 切磋搶寶</button>
          <button class="game-btn jade" data-act="rel-bot" data-kind="friend" data-id="${b.id}">${b.isFriend ? '✓ 已加好友' : '🤝 加為道友'}</button>
          <button class="game-btn danger" data-act="rel-bot" data-kind="enemy" data-id="${b.id}">${b.isEnemy ? '✓ 仇敵名單' : '💢 設為仇敵'}</button>
        </div>
      `;
    } else if (uiState.openModal === 'ending' && s.activeEnding) {
      const end = s.activeEnding;
      box.innerHTML = `
        <div style="text-align:center;padding:8px 4px;">
          <div style="font-size:36px;margin-bottom:6px;">🔥👑🔥</div>
          <div style="font-size:18px;font-weight:900;color:var(--gold);margin-bottom:4px;">${esc(end.title)}</div>
          <div style="font-size:13px;color:var(--purple);margin-bottom:10px;">${esc(end.subtitle)}</div>
          <div class="story-text" style="text-align:left;">${esc(end.desc)}</div>
          <div class="btn-grid-2">
            <button class="game-btn jade" data-act="continue-sandbox">繼續留在大陸遊玩</button>
            <button class="game-btn gold" data-act="open-saves">💾 讀檔重試其他結局</button>
          </div>
        </div>
      `;
    }
  }

  // ==========================================================
  // Main Render
  // ==========================================================
  function syncVisualStage() {
    if (!window.DOUPO_VISUALS) return;
    const sub = uiState.tab === 'story' ? uiState.storySub
      : uiState.tab === 'flame' ? uiState.flameSub
      : uiState.tab === 'social' ? uiState.socialSub
      : uiState.tab === 'world' ? uiState.worldSub
      : '';
    window.DOUPO_VISUALS.setContext(uiState.tab, sub);

    // Sync Fullmetal Alchemist-style dynamic orchestral BGM per scene!
    if (window.DOUPO_AUDIO) {
      const trackMap = {
        cultivate: 'cultivate',
        story: 'story',
        flame: 'alchemy',
        social: 'plaza',
        world: 'auction'
      };
      window.DOUPO_AUDIO.setTrack(trackMap[uiState.tab] || 'cultivate');
    }
  }

  function renderAll(s) {
    renderChrome(s);
    syncVisualStage();

    // If user is currently typing inside an input or managing saves/profile modal, avoid clobbering focus
    const activeId = document.activeElement ? document.activeElement.id : '';
    if (uiState.openModal === 'saves' || uiState.openModal === 'profile' || activeId === 'newNameInput' || activeId === 'profileNameInput') return;

    const body = document.getElementById('screenBody');
    const prevScroll = body.scrollTop;

    if (activeId === 'chatInput' && uiState.tab === 'social' && uiState.socialSub === 'chat') {
      const feed = body.querySelector('.chat-feed');
      if (feed) {
        const tmp = document.createElement('div');
        tmp.innerHTML = renderSocialTab(s);
        const newFeed = tmp.querySelector('.chat-feed');
        if (newFeed) feed.innerHTML = newFeed.innerHTML;
        return;
      }
    }
    if (activeId === 'botSearchInput' && uiState.tab === 'social' && uiState.socialSub === 'rank') {
      return;
    }

    const savedChatVal = document.getElementById('chatInput') ? document.getElementById('chatInput').value : '';

    if (uiState.tab === 'cultivate') body.innerHTML = renderCultivateTab(s);
    else if (uiState.tab === 'story') body.innerHTML = renderStoryTab(s);
    else if (uiState.tab === 'flame') body.innerHTML = renderFlameTab(s);
    else if (uiState.tab === 'social') body.innerHTML = renderSocialTab(s);
    else if (uiState.tab === 'world') body.innerHTML = renderWorldTab(s);

    body.scrollTop = prevScroll;

    if (savedChatVal && document.getElementById('chatInput')) {
      document.getElementById('chatInput').value = savedChatVal;
    }
    if (uiState.openModal === 'vars' || uiState.openModal === 'bot' || uiState.openModal === 'world_npcs') renderModal(s);
  }

  // ==========================================================
  // Event Delegation
  // ==========================================================
  document.addEventListener('click', (ev) => {
    const navBtn = ev.target.closest('.nav-item');
    if (navBtn) {
      uiState.tab = navBtn.dataset.tab;
      document.getElementById('screenBody').scrollTop = 0;
      renderAll(E.getState());
      return;
    }

    const subBtn = ev.target.closest('[data-sub]');
    if (subBtn) {
      const [group, val] = subBtn.dataset.sub.split(':');
      if (group === 'story') uiState.storySub = val;
      if (group === 'flame') uiState.flameSub = val;
      if (group === 'social') uiState.socialSub = val;
      if (group === 'world') uiState.worldSub = val;
      renderAll(E.getState());
      return;
    }

    const actEl = ev.target.closest('[data-act]');
    if (!actEl) return;
    const act = actEl.dataset.act;
    const s = E.getState();

    if (act === 'cultivate') {
      const gain = E.cultivateManual();
      if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('qi');
      if (window.DOUPO_VOICE && Math.random() < 0.35) window.DOUPO_VOICE.speakClip('xiaoyan_qi');
      if (window.DOUPO_VISUALS) window.DOUPO_VISUALS.triggerFX('cultivate', { text: `+${fmtNum(gain)} 鬥氣` });
      showToast(`🔥 吸納天地鬥氣 +${fmtNum(gain)}`);
    } else if (act === 'toggle-bgm') {
      if (window.DOUPO_AUDIO) {
        const on = window.DOUPO_AUDIO.toggle();
        const btn = document.getElementById('btnBgmToggle');
        if (btn) btn.style.opacity = on ? '1' : '0.42';
        showToast(on ? `🎻 已開啟東方配樂：${window.DOUPO_AUDIO.getTrackName()}` : '🔇 已靜音背景音樂');
      }
    } else if (act === 'toggle-voice') {
      if (window.DOUPO_VOICE) {
        const on = window.DOUPO_VOICE.toggle();
        const btn = document.getElementById('btnVoiceToggle');
        if (btn) btn.classList.toggle('voice-on', on);
        showToast(on ? '🎙️ 已開啟普通話（國語）全角色情感配音！' : '🔇 已關閉人物語音配音');
        if (on) window.DOUPO_VOICE.speakClip('xiaoyan_qi');
      }
    } else if (act === 'open-world-npcs') {
      uiState.openModal = 'world_npcs';
      renderModal(s);
    } else if (act === 'trigger-npc-news') {
      showToast(E.triggerWorldNpcNewsNow().msg);
      renderModal(E.getState());
    } else if (act === 'wnpc-visit') {
      showToast(E.visitWorldNpc(actEl.dataset.id).msg);
      renderModal(E.getState());
    } else if (act === 'wnpc-gift') {
      showToast(E.giftWorldNpc(actEl.dataset.id).msg);
      renderModal(E.getState());
    } else if (act === 'wnpc-spar') {
      const npc = s.npcData && s.npcData[actEl.dataset.id];
      if (npc && window.DOUPO_MODALS) {
        uiState.openModal = null;
        renderModal(s);
        const realmGap = Math.max(-2, Math.min(3, npc.realm - s.realm));
        const mult = Math.max(0.72, Math.min(1.38, 0.92 + realmGap * 0.14));
        window.DOUPO_MODALS.openBattleArena({ name: npc.name, powerMult: mult, realm: npc.realm, cg: 'assets/cg_dual_emperor.jpg' }, (won) => {
          const res = E.resolveWorldNpcSpar(npc.id, won);
          showToast(res.msg);
          renderAll(E.getState());
        });
      }
    } else if (act === 'open-profile') {
      uiState.openModal = 'profile';
      renderModal(s);
    } else if (act === 'upload-avatar-btn') {
      const inp = document.getElementById('avatarUploadInput');
      if (inp) inp.click();
    } else if (act === 'clear-avatar') {
      showToast(E.setPlayerAvatar('').msg);
      renderModal(E.getState());
    } else if (act === 'set-preset-avatar') {
      showToast(E.setPlayerAvatar(actEl.dataset.src).msg);
      renderModal(E.getState());
    } else if (act === 'save-profile-name') {
      const inp = document.getElementById('profileNameInput');
      if (inp) showToast(E.setPlayerName(inp.value).msg);
      renderModal(E.getState());
    } else if (act === 'audition-voice') {
      const role = actEl.dataset.role || 'xiaoyan';
      const clipMap = { xiaoyan: 'xiaoyan_qi', xuner: 'xuner_greet', medusa: 'medusa_greet', yixian: 'yixian_greet', yaolao: 'yaolao_greet', yunyun: 'yunyun_greet' };
      if (window.DOUPO_VOICE) {
        window.DOUPO_VOICE.speakClip(clipMap[role] || 'xiaoyan_qi');
        const nm = window.DOUPO_VOICE.ROLE_PROFILES[role]?.name || role;
        showToast(`🎙️ 正在試聽【${nm}】普通話情感配音...`);
      }
    } else if (act === 'save-voice-cfg') {
      const prov = document.getElementById('voiceProviderSel')?.value || 'fish';
      const fModel = document.getElementById('fishModelSel')?.value || 's1';
      const key = (document.getElementById('voiceApiKeyInp')?.value || '').trim();
      const fishRefs = {};
      document.querySelectorAll('[data-fishref]').forEach(el => {
        fishRefs[el.dataset.fishref] = el.value.trim();
      });
      if (window.DOUPO_VOICE) {
        window.DOUPO_VOICE.saveCloudConfig({ provider: prov, fishModel: fModel, apiKey: key, fishRefs });
        showToast(prov === 'fish' ? (key ? `🐟 Fish Audio (${fModel}) 已連線！現在所有對話都將使用真人語音並自動壓縮緩存！` : '已保存角色聲線設定（請貼上 Fish Audio API Key 啟用真人配音）') : `✓ 已切換語音引擎為 ${prov.toUpperCase()}！`);
        renderModal(E.getState());
      }
    } else if (act === 'claim-rp') {
      showToast(E.claimWorldRedPacket(actEl.dataset.id).msg);
    } else if (act === 'open-rt-spar') {
      if (window.DOUPO_MODALS) {
        const foes = [
          { name: '魂殿外圍護法', powerMult: 0.88, cg: 'assets/cg_dual_emperor.jpg' },
          { name: '雲嵐宗執法長老', powerMult: 0.94, cg: 'assets/cg_wutan_oath.jpg' },
          { name: '蛇人族沙場統領', powerMult: 0.90, cg: 'assets/cg_desert_flame.jpg' }
        ];
        const foe = foes[Math.floor(Math.random() * foes.length)];
        window.DOUPO_MODALS.openBattleArena(foe, (won) => {
          if (won) {
            const g = 320 + s.realm * 220;
            s.gold += g; s.cores += 2; s.fame += 18;
            showToast(`🏆 即時演武大捷！斬獲金幣 +${g}、魔核 +2！`);
          } else {
            showToast('💔 切磋惜敗，調整裝備與靈寵再戰！');
          }
          renderAll(E.getState());
        });
      }
    } else if (act === 'trigger-adv') {
      showToast(E.triggerRandomAdventureNow().msg);
    } else if (act === 'adv-choice') {
      const res = E.resolveAdventureChoice(Number(actEl.dataset.idx));
      showToast(res.msg);
    } else if (act === 'market-cat') {
      uiState.marketCat = actEl.dataset.val;
      renderAll(s);
    } else if (act === 'market-buy') {
      showToast(E.buyMarketItem(actEl.dataset.id).msg);
    } else if (act === 'market-refresh') {
      showToast(E.refreshMarketManual().msg);
    } else if (act === 'synth-shard') {
      showToast(E.synthesizeFlameShard().msg);
    } else if (act === 'npc-talk') {
      openNpcDialogue(actEl.dataset.id);
    } else if (act === 'close-npc-dlg') {
      closeNpcDialogue();
    } else if (act === 'npc-gift') {
      showToast(E.giftNpc(actEl.dataset.id, actEl.dataset.gift).msg);
    } else if (act === 'npc-daily') {
      showToast(E.claimNpcDaily(actEl.dataset.id).msg);
    } else if (act === 'open-wardrobe') {
      if (window.DOUPO_MODALS) window.DOUPO_MODALS.openShopModal('wardrobe');
    } else if (act === 'goto-pets') {
      uiState.tab = 'flame'; uiState.flameSub = 'pets'; renderAll(s);
    } else if (act === 'open-prologue') {
      if (window.DOUPO_MODALS) window.DOUPO_MODALS.openChapterTransition('prologue', 0);
    } else if (act === 'set-flame-aid') {
      uiState.flameAid = actEl.dataset.val; renderAll(s);
    } else if (act === 'toggle-lotus-flame') {
      const fid = actEl.dataset.id;
      if (uiState.lotusPick.includes(fid)) uiState.lotusPick = uiState.lotusPick.filter(x => x !== fid);
      else if (uiState.lotusPick.length < 4) uiState.lotusPick.push(fid);
      renderAll(s);
    } else if (act === 'fuse-lotus') {
      showToast(E.fuseCustomLotus(uiState.lotusPick).msg);
    } else if (act === 'nurture-flame') {
      showToast(E.nurtureFlame(actEl.dataset.id).msg);
    } else if (act === 'adopt-pet') {
      showToast(E.adoptPet(actEl.dataset.id).msg);
    } else if (act === 'deploy-pet') {
      showToast(E.setActivePet(actEl.dataset.id).msg);
    } else if (act === 'feed-pet') {
      showToast(E.feedPet(actEl.dataset.id).msg);
    } else if (act === 'evolve-pet') {
      showToast(E.evolvePet(actEl.dataset.id).msg);
    } else if (act === 'toggle-auto') {
      s.autoCultivate = !s.autoCultivate;
      renderAll(s);
    } else if (act === 'toggle-autobreak') {
      s.autoBreakMinor = !s.autoBreakMinor;
      showToast(s.autoBreakMinor ? '⚡ 已開啟自動連破小星（大境界仍由你親手渡劫！）' : '已關閉自動連破小星。');
      renderAll(s);
    } else if (act === 'breakthrough') {
      if (window.DOUPO_MODALS) {
        window.DOUPO_MODALS.openTribulationModal((res) => {
          if (res) showToast(res.msg);
          renderAll(E.getState());
        });
      } else {
        const res = E.attemptBreakthrough();
        showToast(res.msg);
      }
    } else if (act === 'open-shop') {
      if (window.DOUPO_MODALS) window.DOUPO_MODALS.openShopModal('topup');
    } else if (act === 'open-gacha') {
      if (window.DOUPO_MODALS) window.DOUPO_MODALS.openShopModal('gacha');
    } else if (act === 'auto-break') {
      showToast(E.autoBreakMinorStars().msg);
    } else if (act === 'yaolao-sweep') {
      showToast(E.claimAllByYaoLao().msg);
    } else if (act === 'toggle-cave-more') {
      uiState.caveMoreOpen = !uiState.caveMoreOpen;
      renderAll(s);
    } else if (act === 'fight-nemesis') {
      const nem = E.getCurrentNemesis(s);
      if (nem && window.DOUPO_MODALS && window.DOUPO_MODALS.openBattleArena) {
        const ratio = Math.max(0.7, Math.min(1.6, nem.bot.power / Math.max(1, nem.myPwr)));
        window.DOUPO_MODALS.openBattleArena({
          name: `宿敵・${nem.bot.name}`,
          cg: 'assets/cg_dual_emperor.jpg',
          powerMult: ratio
        }, (won) => {
          if (won) showToast(E.resolveNemesisWin(nem.bot.id).msg);
          else showToast(`暫時不敵宿敵【${nem.bot.name}】，強化戰力或運用極限閃避再戰！`);
          renderAll(E.getState());
        });
      }
    } else if (act === 'open-ret') {
      if (window.DOUPO_RETENTION_UI) {
        window.DOUPO_RETENTION_UI.setToast(showToast);
        window.DOUPO_RETENTION_UI.openHubModal(actEl.dataset.rtab || 'daily');
      }
    } else if (act === 'open-main-theater') {
      const ch = L.MAIN_CHAPTERS[s.chapterIdx];
      const th = window.DOUPO_QUESTS && ch ? window.DOUPO_QUESTS.CHAPTER_THEATER[ch.id] : null;
      if (ch && th && window.DOUPO_MODALS) {
        window.DOUPO_MODALS.openStoryTheater({
          title: ch.title,
          subtitle: th.bgmTag,
          cg: th.cg,
          script: th.script,
          choices: ch.choices.map(c => ({
            label: c.title,
            hint: `🦋 蝴蝶效應：${c.hint}`,
            onPick: () => {
              const res = E.chooseMainOption(c.id);
              window.DOUPO_MODALS.close();
              showToast(res.msg);
              const nextS = E.getState();
              // Automatically play Witcher-3 style Chapter Transition when entering a new volume!
              if (res.ok && nextS.chapterIdx < L.MAIN_CHAPTERS.length && !nextS.activeEnding) {
                window.DOUPO_MODALS.openChapterTransition('chapter', nextS.chapterIdx);
              }
              renderAll(nextS);
            }
          }))
        });
      }
    } else if (act === 'goto-story-main') {
      uiState.tab = 'story'; uiState.storySub = 'main'; renderAll(s);
    } else if (act === 'goto-cultivate') {
      uiState.tab = 'cultivate'; renderAll(s);
    } else if (act === 'play-arc-act') {
      const arcId = actEl.dataset.arc;
      const epId = actEl.dataset.epid;
      const arc = window.DOUPO_ARCS ? window.DOUPO_ARCS.ARCS.find(a => a.id === arcId) : null;
      const ep = arc ? arc.acts.find(x => x.id === epId) : null;
      if (arc && ep && window.DOUPO_MODALS) {
        window.DOUPO_MODALS.openStoryTheater({
          title: `${ep.ep}・${ep.title}`,
          subtitle: `📍 ${ep.stageLabel}（爽度 ${ep.provocation}%）`,
          cg: ep.sceneBg,
          bgTint: ep.sceneTint,
          script: ep.script,
          choices: [
            {
              label: ep.battle ? `⚔️ 霸氣迎戰【${ep.battle.name}】！` : '🔥 一念逆轉・引爆全場震驚！',
              hint: ep.battle ? '開啟 60fps 即時戰鬥，勝出後刷出 120 假人震驚彈幕！' : '完成本幕立即領取獎勵並引爆圍觀彈幕！',
              onPick: () => {
                if (ep.battle) {
                  window.DOUPO_MODALS.openBattleArena(ep.battle, (won) => {
                    if (won) {
                      const r = E.completeArcAct(arc.id, ep.id);
                      showToast(r.msg);
                    } else {
                      showToast('此戰失利，提升戰力後可隨時重新演繹！');
                    }
                    uiState.tab = 'story'; uiState.storySub = 'arcs'; renderAll(E.getState());
                  });
                } else {
                  window.DOUPO_MODALS.close();
                  const r = E.completeArcAct(arc.id, ep.id);
                  showToast(r.msg);
                  uiState.tab = 'story'; uiState.storySub = 'arcs'; renderAll(E.getState());
                }
              }
            }
          ]
        });
      }
    } else if (act === 'replay-chapter') {
      const idx = Number(actEl.dataset.idx);
      if (window.DOUPO_MODALS && L.MAIN_CHAPTERS[idx]) {
        window.DOUPO_MODALS.openChapterTransition('chapter', idx);
      }
    } else if (act === 'noop') {
      return;
    } else if (act === 'quest-cat') {
      uiState.questCat = actEl.dataset.val;
      renderAll(s);
    } else if (act === 'open-vquest') {
      const q = window.DOUPO_QUESTS.VARIABLE_QUESTS.find(x => x.id === actEl.dataset.id);
      if (q && window.DOUPO_MODALS) {
        window.DOUPO_MODALS.openStoryTheater({
          title: q.title,
          subtitle: `${q.cat} · 變量支線劇場`,
          cg: q.cg,
          script: q.script,
          choices: q.choices.map((ch, idx) => ({
            label: ch.label,
            hint: ch.battle ? `⚔️ 觸發多元動態實戰：迎戰【${ch.battle.name}】` : (ch.costGold ? `需金幣 ${ch.costGold}` : ch.costHerbs ? `需靈藥 ${ch.costHerbs}` : '立即推進蝴蝶抉擇'),
            onPick: () => {
              if (ch.battle) {
                window.DOUPO_MODALS.openBattleArena({ ...ch.battle, cg: q.cg }, (won) => {
                  const res = E.completeVariableQuest(q.id, idx, won);
                  showToast(res.msg);
                  renderAll(E.getState());
                });
              } else {
                const res = E.completeVariableQuest(q.id, idx, null);
                window.DOUPO_MODALS.close();
                showToast(res.msg);
                renderAll(E.getState());
              }
            }
          }))
        });
      }
    } else if (act === 'calm-mind') {
      const res = E.calmMind();
      if (res.ok && window.DOUPO_VISUALS) window.DOUPO_VISUALS.triggerFX('calm');
      showToast(res.msg);
    } else if (act === 'rest-restore') {
      showToast(E.restRestore().msg);
    } else if (act === 'explore-sudden') {
      const res = E.triggerExploreSudden();
      showToast(res.msg);
      if (res.ok) { uiState.tab = 'story'; uiState.storySub = 'sudden'; renderAll(E.getState()); }
    } else if (act === 'goto-sudden') {
      uiState.tab = 'story'; uiState.storySub = 'sudden'; renderAll(s);
    } else if (act === 'main-choice') {
      const res = E.chooseMainOption(actEl.dataset.id);
      showToast(res.msg);
      const nextS = E.getState();
      if (res.ok && nextS.chapterIdx < L.MAIN_CHAPTERS.length && !nextS.activeEnding && window.DOUPO_MODALS) {
        window.DOUPO_MODALS.openChapterTransition('chapter', nextS.chapterIdx);
      }
    } else if (act === 'side-quest') {
      showToast(E.runSideQuest(actEl.dataset.id).msg);
    } else if (act === 'sudden-choice') {
      showToast(E.resolveSuddenChoice(Number(actEl.dataset.idx)).msg);
    } else if (act === 'devour-flame') {
      showToast(E.devourFlame(actEl.dataset.id, uiState.flameAid).msg);
    } else if (act === 'learn-skill') {
      showToast(E.learnSkill(actEl.dataset.id).msg);
    } else if (act === 'craft-pill') {
      if (window.DOUPO_MODALS) {
        window.DOUPO_MODALS.openAlchemyMinigame(actEl.dataset.id, (res) => {
          if (res) showToast(res.msg);
          renderAll(E.getState());
        });
      } else {
        const res = E.craftPill(actEl.dataset.id);
        if (window.DOUPO_VISUALS) window.DOUPO_VISUALS.triggerFX('craft', { ok: res.ok });
        showToast(res.msg);
      }
    } else if (act === 'use-pill') {
      showToast(E.usePill(actEl.dataset.id).msg);
    } else if (act === 'sell-pill') {
      showToast(E.sellPill(actEl.dataset.id).msg);
    } else if (act === 'bid') {
      showToast(E.bidAuction(Number(actEl.dataset.step)).msg);
    } else if (act === 'skip-lot') {
      showToast(E.skipAuctionLot().msg);
    } else if (act === 'send-chat') {
      const inp = document.getElementById('chatInput');
      if (inp && inp.value.trim()) {
        const text = inp.value.trim();
        inp.value = '';
        E.sendPlayerChat(text);
      }
    } else if (act === 'forum-act') {
      showToast(E.interactForumPost(actEl.dataset.id).msg);
    } else if (act === 'reply-dm') {
      showToast(E.replyDM(actEl.dataset.id, Number(actEl.dataset.idx)).msg);
    } else if (act === 'bot-filter') {
      uiState.botFilter = actEl.dataset.val;
      renderAll(s);
    } else if (act === 'open-bot') {
      uiState.selectedBotId = actEl.dataset.id;
      uiState.openModal = 'bot';
      renderModal(s);
    } else if (act === 'duel-bot') {
      const bot = s.bots.find(x => x.id === actEl.dataset.id);
      if (bot && window.DOUPO_MODALS) {
        uiState.openModal = null;
        renderModal(s);
        const ratio = Math.max(0.65, Math.min(1.45, bot.power / Math.max(1, E.calcPower(s))));
        window.DOUPO_MODALS.openBattleArena({ name: bot.name, powerMult: ratio, realm: bot.realm, cg: 'assets/cg_dual_emperor.jpg' }, (won) => {
          if (won) {
            const prize = 350 + bot.realm * 260 + (bot.bounty || 0);
            s.gold += prize; s.fame += 25; s.cores += 2; bot.bounty = 0;
            showToast(`🏆 演武場擊敗【${bot.name}】，贏得 ${prize} 金幣與魔核！`);
          } else {
            showToast(`💔 不敵【${bot.name}】，待修煉變強後再戰！`);
          }
          renderAll(E.getState());
        });
      } else {
        const res = E.duelBot(actEl.dataset.id);
        if (window.DOUPO_VISUALS) window.DOUPO_VISUALS.triggerFX('duel', { ok: res.ok, foeName: bot ? bot.name : '對手' });
        showToast(res.msg);
        renderModal(E.getState());
      }
    } else if (act === 'rel-bot') {
      E.toggleBotRelation(actEl.dataset.id, actEl.dataset.kind);
      renderModal(E.getState());
    } else if (act === 'open-saves') {
      uiState.openModal = 'saves';
      renderModal(s);
    } else if (act === 'open-vars') {
      uiState.openModal = 'vars';
      renderModal(s);
    } else if (act === 'close-modal') {
      uiState.openModal = null;
      renderModal(s);
    } else if (act === 'continue-sandbox') {
      s.activeEnding = null;
      uiState.openModal = null;
      renderAll(s);
    } else if (act === 'save-slot') {
      const note = prompt('可輸入存檔備註（可留空）：', '') ?? '';
      showToast(E.saveToSlot(actEl.dataset.slot, note).msg);
      renderModal(E.getState());
    } else if (act === 'load-slot') {
      const res = E.loadFromSlot(actEl.dataset.slot);
      showToast(res.msg);
      if (res.ok) {
        uiState.openModal = null;
        renderModal(E.getState());
        renderAll(E.getState());
      }
    } else if (act === 'del-slot') {
      showToast(E.deleteSlot(actEl.dataset.slot).msg);
      renderModal(E.getState());
    } else if (act === 'export-save') {
      const dataStr = E.exportSaveCode();
      const blob = new Blob([dataStr], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `doupo_save_${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('已下載存檔 JSON 檔！');
    } else if (act === 'import-save-btn') {
      document.getElementById('saveImportInput').click();
    } else if (act === 'new-game') {
      const inp = document.getElementById('newNameInput');
      const name = (inp && inp.value.trim()) ? inp.value.trim() : '蕭炎（天命）';
      const keepEnds = [...(s.endingsUnlocked || [])];
      uiState.openModal = null;
      renderModal(s);
      E.createNewGame(name, keepEnds);
      uiState.tab = 'story';
      uiState.storySub = 'main';
      showToast(`✨ 新輪迴開啟！道號「${name}」，已保留結局圖鑑！`);
      renderAll(E.getState());
    }
  });

  document.addEventListener('input', (ev) => {
    if (ev.target && ev.target.id === 'bgmVolSlider') {
      const v = Number(ev.target.value) / 100;
      if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.setVolume(v);
      if (window.DOUPO_VOICE) window.DOUPO_VOICE.setVolume(Math.min(1, v * 1.4));
      return;
    }
    if (ev.target && ev.target.id === 'botSearchInput') {
      uiState.botSearch = ev.target.value;
      const body = document.getElementById('screenBody');
      const tmp = document.createElement('div');
      tmp.innerHTML = renderSocialTab(E.getState());
      const curList = body.querySelector('.bot-row')?.parentElement;
      const newList = tmp.querySelector('.bot-row')?.parentElement;
      if (curList && newList) curList.innerHTML = newList.innerHTML;
    }
  });

  // Clicking the bottom NPC typewriter dock: 1st click finishes line, 2nd click advances!
  const npcDockEl = document.getElementById('npcDialogueDock');
  if (npcDockEl) {
    npcDockEl.addEventListener('click', (ev) => {
      if (ev.target.closest('[data-act="close-npc-dlg"]')) return;
      advanceNpcDialogue();
    });
  }

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && ev.target && ev.target.id === 'chatInput') {
      const v = ev.target.value.trim();
      if (v) { ev.target.value = ''; E.sendPlayerChat(v); }
    }
  });

  // Custom Player Avatar Local File Upload (auto center-cropped & compressed to 128x128 JPEG DataURL for GitHub Pages localStorage!)
  const avUploadEl = document.getElementById('avatarUploadInput');
  if (avUploadEl) {
    avUploadEl.addEventListener('change', (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const S = 128;
          const cv = document.createElement('canvas');
          cv.width = S; cv.height = S;
          const c = cv.getContext('2d');
          const side = Math.min(img.naturalWidth, img.naturalHeight);
          const sx = (img.naturalWidth - side) / 2;
          const sy = (img.naturalHeight - side) / 2;
          c.drawImage(img, sx, sy, side, side, 0, 0, S, S);
          const dataUrl = cv.toDataURL('image/jpeg', 0.82);
          showToast(E.setPlayerAvatar(dataUrl).msg);
          if (uiState.openModal === 'profile') renderModal(E.getState());
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
      ev.target.value = '';
    });
  }

  document.getElementById('saveImportInput').addEventListener('change', (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = E.importSaveCode(String(reader.result || ''));
      showToast(res.msg);
      if (res.ok) { uiState.openModal = null; renderAll(E.getState()); }
      ev.target.value = '';
    };
    reader.readAsText(file);
  });

  document.getElementById('modalBackdrop').addEventListener('click', (ev) => {
    if (ev.target.id === 'modalBackdrop') {
      uiState.openModal = null;
      renderModal(E.getState());
    }
  });

  document.getElementById('tickerBar').addEventListener('click', () => {
    uiState.tab = 'social';
    uiState.socialSub = 'chat';
    renderAll(E.getState());
  });

  // Clicking the live 2D stage directly triggers cultivation Qi absorption on Cultivate tab!
  document.getElementById('liveSceneWrap').addEventListener('click', () => {
    if (uiState.tab === 'cultivate') {
      const gain = E.cultivateManual();
      if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('qi');
      if (window.DOUPO_VISUALS) window.DOUPO_VISUALS.triggerFX('cultivate', { text: `+${fmtNum(gain)} 鬥氣` });
    }
  });

  if (window.DOUPO_VISUALS) {
    window.DOUPO_VISUALS.init(document.getElementById('sceneCanvas'));
  }
  if (window.DOUPO_MODALS) {
    window.DOUPO_MODALS.init(document.getElementById('cinematicBackdrop'), showToast, () => {
      syncVisualStage();
      renderAll(E.getState());
    });
  }

  if (window.DOUPO_RETENTION_UI) {
    window.DOUPO_RETENTION_UI.setToast(showToast);
  }
  E.subscribe(renderAll);
  E.boot();

  // Trigger Witcher-3 style macro lore prologue on a brand-new game, else check offline cultivation rewards!
  const initS = E.getState();
  if (initS && !initS.seenPrologue && window.DOUPO_MODALS) {
    window.DOUPO_MODALS.openChapterTransition('prologue', 0);
  } else if (initS && initS.pendingOfflineReward && window.DOUPO_RETENTION_UI) {
    window.DOUPO_RETENTION_UI.openOfflineModal();
  }
})();
