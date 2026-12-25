/* =====================================================================
   四大專屬沉浸互動演出系統：
   1. 宏偉 CG＋多輪對白劇情劇場（主線 & 36 變量任務）
   2. 多元化 60fps 技能打鬥競技場（5 種不同粒子特效鬥技）
   3. 互動天劫渡劫畫面（三波天雷＋點擊護體抗雷提升成功率）
   4. 互動開爐控火煉丹畫面（黃金火候區控溫＋丹雷雙倍出丹）
   5. 模擬內部儲值商城・VIP 0-15・月卡基金・十連異火抽卡
   ===================================================================== */
window.DOUPO_MODALS = (() => {
  const E = () => window.DOUPO_ENGINE;
  const L = () => window.DOUPO_LORE;
  const Q = () => window.DOUPO_QUESTS;

  let overlayEl = null;
  let activeRaf = null;
  let activeMode = null; // 'theater' | 'battle' | 'tribulation' | 'alchemy' | 'shop'
  let theaterTimers = [];
  let onToast = (m) => console.log(m);
  let onAfterClose = () => {};

  function clearTheaterTimers() {
    theaterTimers.forEach(id => { clearTimeout(id); clearInterval(id); });
    theaterTimers = [];
  }

  // Character Portrait mapping (All unified in Gu Xun'er 3D Donghua aesthetic!)
  const PORTRAITS = {
    '古薰兒': 'assets/xuner_cg.jpg',
    '蕭薰兒': 'assets/xuner_cg.jpg',
    '蕭炎':   'assets/char_xiaoyan.jpg',
    '你':     'assets/char_xiaoyan.jpg',
    '美杜莎': 'assets/char_medusa.jpg',
    '彩鱗':   'assets/char_medusa.jpg',
    '小醫仙': 'assets/char_yixian.jpg',
    '青鱗':   'assets/char_yixian.jpg',
    '紫妍':   'assets/char_yixian.jpg',
    '雲韻':   'assets/char_yunyun.jpg',
    '雲芝':   'assets/char_yunyun.jpg',
    '納蘭嫣然':'assets/char_yunyun.jpg',
    '鳳清兒': 'assets/char_yunyun.jpg',
    '夭夜':   'assets/char_yafei.jpg',
    '曹穎':   'assets/char_yafei.jpg',
    '雅妃':   'assets/char_yafei.jpg',
    '藥老':   'assets/char_yaolao.jpg',
    '蕭戰':   'assets/char_yaolao.jpg',
    '海波東': 'assets/char_yaolao.jpg',
    '法獁':   'assets/char_yaolao.jpg',
    '蘇千':   'assets/char_yaolao.jpg',
    '古元':   'assets/char_yaolao.jpg',
    '蕭玄':   'assets/char_yaolao.jpg',
    '陀舍古帝':'assets/char_yaolao.jpg',
    '玄空子': 'assets/char_yaolao.jpg',
    '天機':   'assets/char_yaolao.jpg'
  };

  function resolvePortrait(speaker, isEnemy = false) {
    if (!speaker) return isEnemy ? 'assets/cg_dual_emperor.jpg' : 'assets/char_xiaoyan.jpg';
    for (const key of Object.keys(PORTRAITS)) {
      if (speaker.includes(key)) return PORTRAITS[key];
    }
    return isEnemy ? 'assets/cg_dual_emperor.jpg' : 'assets/char_yaolao.jpg';
  }

  function init(containerEl, toastFn, afterCloseFn) {
    overlayEl = containerEl;
    if (toastFn) onToast = toastFn;
    if (afterCloseFn) onAfterClose = afterCloseFn;
  }

  function close() {
    if (activeRaf) { cancelAnimationFrame(activeRaf); activeRaf = null; }
    clearTheaterTimers();
    document.body.classList.remove('cinema-mode');
    if (window.DOUPO_GACHA_UI) window.DOUPO_GACHA_UI.unmount();
    if (window.DOUPO_VOICE) window.DOUPO_VOICE.stop();
    activeMode = null;
    if (overlayEl) {
      overlayEl.classList.remove('open');
      overlayEl.innerHTML = '';
    }
    onAfterClose();
  }

  // ===================================================================
  // 0. 巫師三風格・宏觀世界觀開場 & 每章節動態蝴蝶前情過渡動畫
  // ===================================================================
  function openChapterTransition(mode, chapterIdx = 0, onContinue = null) {
    // mode: 'prologue' | 'chapter'
    close();
    activeMode = 'transition';
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.setTrack('story');
    const s = E().getState();

    const flagNarratives = {
      wutanRoute: {
        oath: '烏坦城一戰，你當眾撕毀婚書立下三年之約，少年傲骨傳遍加瑪帝國，也令雲嵐宗暗中動了殺機。',
        merchant: '你在退婚大廳冷靜算計、敲走大批丹藥啟動資金，米特爾商會已開始關注這位深藏不露的少年。',
        stealth: '你隱忍退場、連夜喚醒古戒中的九品大宗師藥老，沒人知道一場風暴正從暗處悄然成形。'
      },
      beastRoute: {
        save_both: '魔獸山脈一行，你冒死相助小醫仙與神秘女強者雲芝，命運的紅線已悄悄改寫未來的敵我關係。',
        plunder: '你在魔獸山脈虎口奪食獨吞紫靈晶，修為暴漲的同時，黑角域暗網已記下了你的狠辣手段。',
        poison_alchemy: '你與小醫仙在山谷以毒入丹，丹道造詣突飛猛進，煉藥師公會的目光正投向於你。'
      },
      desertRoute: {
        snatch_flame: '塔戈爾大漠地底岩漿滾滾，你虎口奪下【青蓮地心火】，更收留了進化後的七彩吞天蟒，威震西北！',
        ally_medusa: '你以藥老秘法助美杜莎女王穩住進化，與蛇人族結成前所未有的血盟，歷史軌跡徹底偏移！',
        betray_snake: '你與丹王古河暗中交易橫掃蛇人聖城，賺得盆滿缽滿，卻也與美杜莎結下不死不休之仇。'
      },
      yunlanRoute: {
        destroy: '雲嵐之巔一記【佛怒火蓮】震碎雲嵐半座山門，你雖名揚大陸，魂殿的漆黑鎖魂鏈也已悄然逼近。',
        reform: '你揭穿雲山勾結魂殿之謀、助雲韻重掌雲嵐宗，化千年宿怨為鐵血同盟！',
        devour_hun: '你在雲嵐山反手生吞魂殿護法殘魂，連魔道強者都為你的瘋狂手段感到膽寒！'
      },
      jiananRoute: {
        take_yunluo: '天焚煉氣塔封印破碎之夜，你強行吞噬【隕落心炎】，從此體內無時無刻不在自動淬煉鬥氣！',
        kill_hanfeng: '你聯手蘇千大長老手刃欺師滅祖的藥皇韓楓，奪回海心焰與焚訣殘卷，為師門清理門戶！',
        black_overlord: '你趁亂揮軍橫掃黑角域血宗與魔炎谷，成為無主之地令所有人敬畏的新一代黑角霸主！'
      },
      zhongzhouRoute: {
        champion_rescue: '中州丹會你奪得【三千焱炎火】，更殺穿亡魂山脈救出藥老，整個中州正邪兩道徹底震動！',
        ancient_blood: '你踏入古界天墓承受先祖蕭玄換血傳承，枯竭千年的蕭族帝血再度燃燒！',
        infiltrate_hun: '你竟隻身打入魂殿總壇周旋於魂天帝身邊，沒人猜得透你布下的驚天殺局……'
      }
    };

    const chapters = L().MAIN_CHAPTERS;
    const ch = chapters[chapterIdx] || chapters[0];
    const th = Q().CHAPTER_THEATER[ch.id] || { cg: 'assets/cg_wutan_oath.jpg' };

    let heading, subhead, recapText, nextText, cgSrc;
    if (mode === 'prologue') {
      heading = '鬥氣大陸・宏觀編年史';
      subhead = '序幕・三十年河東，三十年河西';
      cgSrc = 'assets/cg_dual_emperor.jpg';
      recapText = '這是一片沒有魔法、唯有繁衍至巔峰的「鬥氣」大陸。萬年前，最後一位【鬥帝】陀舍古帝破空離去，世間源氣枯竭，從此鬥聖稱尊、鬥帝成謎。遠古八族隱居位面，魂殿暗中獵魂千年，而天地間誕生的二十三道狂暴【異火】，則是無數強者與煉藥師夢寐以求的逆天至寶。';
      nextText = '而在偏遠的加瑪帝國烏坦城，沒落的蕭家少年修為倒退三年、受盡冷眼。今日雲嵐宗登門退婚，你手指上的古樸黑戒正微微發燙——屬於你的蝴蝶效應傳奇，即將揭開第一頁！';
    } else {
      heading = ch.title;
      subhead = `章節過渡・踏入【${ch.location}】`;
      cgSrc = th.cg;
      // Dynamically recount the player's latest Butterfly Choice (Witcher-3 style!)
      const flagKeys = ['wutanRoute', 'beastRoute', 'desertRoute', 'yunlanRoute', 'jiananRoute', 'zhongzhouRoute'];
      const prevKey = flagKeys[Math.max(0, chapterIdx - 1)];
      const prevVal = s.flags[prevKey];
      recapText = (prevVal && flagNarratives[prevKey] && flagNarratives[prevKey][prevVal])
        ? `【前情回顧】${flagNarratives[prevKey][prevVal]}`
        : `【前情回顧】歷經連番血戰與奇遇，你已臻至【${L().REALMS[s.realm].name} ${s.star}星】，百名同服道友皆在見證你的崛起。`;
      nextText = `【新卷序幕】${ch.desc}`;
    }

    overlayEl.classList.add('open');
    overlayEl.innerHTML = `
      <div class="cinematic-box" style="border-color:rgba(245,196,81,0.75);background:#0c0a09;">
        <div class="cg-stage" style="height:215px;">
          <img src="${cgSrc}" alt="" class="cg-bg-img" style="filter:sepia(0.28) contrast(1.08);" />
          <div class="cg-vignette"></div>
          <canvas id="transFxCanvas" width="440" height="215" class="cg-fx-canvas"></canvas>
          <div class="cg-top-bar">
            <span class="badge gold">📖 ${esc(subhead)}</span>
            <span class="badge purple">🎻 鋼鍊交響配樂中</span>
          </div>
          <div style="position:absolute;left:14px;right:14px;bottom:12px;z-index:4;text-align:center;">
            <div style="font-size:19px;font-weight:900;color:#fef3c7;letter-spacing:0.06em;text-shadow:0 2px 12px #000;">${esc(heading)}</div>
          </div>
        </div>
        <div class="theater-dialogue-box" style="background:linear-gradient(180deg,#18130e,#0c0a09);border-top:1px solid rgba(245,196,81,0.35);">
          <div style="font-size:12.5px;line-height:1.72;color:#fde68a;padding:9px 11px;background:rgba(245,196,81,0.07);border-left:3px solid var(--gold);border-radius:0 8px 8px 0;margin-bottom:9px;">
            ${esc(recapText)}
          </div>
          <div style="font-size:12.5px;line-height:1.7;color:#e2e8f0;padding:8px 10px;background:rgba(255,255,255,0.03);border-radius:8px;margin-bottom:12px;">
            ${esc(nextText)}
          </div>
          <button class="game-btn gold" style="width:100%;padding:11px;font-size:14px;" id="btnEndTrans">
            ${mode === 'prologue' ? '🔥 踏入鬥氣大陸・開啟命運 ▶' : '⚔️ 翻開新章・繼續征途 ▶'}
          </button>
        </div>
      </div>
    `;

    document.getElementById('btnEndTrans').onclick = () => {
      if (mode === 'prologue') s.seenPrologue = true;
      else if (!s.seenChapters.includes(chapterIdx)) s.seenChapters.push(chapterIdx);
      close();
      if (onContinue) onContinue();
    };
    if (window.DOUPO_VOICE) {
      const transClipKey = mode === 'prologue' ? 'prologue_nar' : `ch_trans_${chapterIdx}`;
      window.DOUPO_VOICE.speakText('narrator', `${heading}。${recapText} ${nextText}`, transClipKey);
    }

    const cv = document.getElementById('transFxCanvas');
    const c = cv.getContext('2d');
    const motes = Array.from({ length: 30 }, () => ({
      x: Math.random() * 440, y: Math.random() * 215,
      vx: 0.25 + Math.random() * 0.5, vy: -0.35 - Math.random() * 0.65,
      r: 1.2 + Math.random() * 2.2
    }));
    const tick = () => {
      if (activeMode !== 'transition') return;
      c.clearRect(0, 0, 440, 215);
      motes.forEach(m => {
        m.x += m.vx; m.y += m.vy;
        if (m.y < -5 || m.x > 445) { m.x = Math.random() * 360; m.y = 220; }
        c.fillStyle = 'rgba(251, 191, 36, 0.72)';
        c.beginPath(); c.arc(m.x, m.y, m.r, 0, Math.PI * 2); c.fill();
      });
      activeRaf = requestAnimationFrame(tick);
    };
    activeRaf = requestAnimationFrame(tick);
  }

  function esc(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ===================================================================
  // 1. 電影感 Visual Novel 劇情推進系統（Letterbox 黑邊 + 雙側立繪明暗切換 +
  //    effect 鏡頭連動 + 打字機同步音效 + 自動播放 + 劇情回顧）
  // ===================================================================
  function openStoryTheater(cfg) {
    // cfg: { title, subtitle, cg, bgTint, script: [{speaker,title,text,portrait,side,motion,effect}], choices: [{label,hint,onPick}] }
    close();
    activeMode = 'theater';
    document.body.classList.add('cinema-mode');

    let lineIdx = 0;
    let autoPlay = false;
    let showHistory = false;
    let leftCast = null;   // { portrait, speaker }
    let rightCast = null;  // { portrait, speaker }
    let historyLog = [];
    let isTyping = false;
    let currentFullText = '';

    function resolveSide(line) {
      if (line.side === 'left' || line.side === 'right') return line.side;
      const sp = String(line.speaker || '');
      if (sp.includes('蕭炎') || sp.startsWith('你') || sp.includes('藥老') || sp.includes('古薰兒') || sp.includes('蕭薰兒') || sp.includes('小醫仙') || sp.includes('蕭戰')) {
        return 'left';
      }
      return 'right';
    }

    function resolveEffect(line) {
      if (line.effect) return line.effect;
      const t = String(line.text || '');
      if (t.includes('佛怒火蓮') || t.includes('青蓮地心火') || t.includes('隕落心炎') || t.includes('異火')) return 'aura_fire';
      if (t.includes('天雷') || t.includes('雷雲') || t.includes('閃電')) return 'weather_storm';
      if (t.includes('金光') || t.includes('帝炎')) return 'flash_gold';
      return '';
    }

    function finishTypewriterNow() {
      clearTheaterTimers();
      isTyping = false;
      const txtEl = document.getElementById('vnDialogueText');
      if (txtEl) txtEl.textContent = currentFullText;
    }

    function scheduleAutoNext() {
      if (!autoPlay || activeMode !== 'theater') return;
      if (lineIdx < cfg.script.length - 1) {
        const tid = setTimeout(() => {
          if (activeMode === 'theater' && autoPlay && !showHistory) {
            lineIdx++;
            renderTheater();
          }
        }, 2300);
        theaterTimers.push(tid);
      } else {
        autoPlay = false;
        const ab = document.getElementById('btnAutoPlay');
        if (ab) ab.textContent = '▶ 自動:關';
      }
    }

    function renderTheater() {
      clearTheaterTimers();
      const line = cfg.script[lineIdx] || cfg.script[cfg.script.length - 1];
      const atEnd = lineIdx >= cfg.script.length - 1;
      const portrait = line.portrait || resolvePortrait(line.speaker);
      const sceneBg = line.sceneBg || cfg.cg || 'assets/cg_wutan_oath.jpg';
      const activeSide = resolveSide(line);
      const effect = resolveEffect(line);
      const motion = line.motion || (lineIdx === 0 ? 'slide_in' : '');

      if (activeSide === 'left') leftCast = { portrait, speaker: line.speaker };
      else rightCast = { portrait, speaker: line.speaker };

      if (!historyLog.some(h => h.idx === lineIdx)) {
        historyLog.push({ idx: lineIdx, speaker: line.speaker, title: line.title || '', text: line.text });
      }

      const stageFxCls = [
        effect === 'shake' ? 'vn-fx-shake' : '',
        effect === 'aura_fire' ? 'vn-fx-fire' : '',
        effect === 'weather_storm' ? 'vn-fx-storm' : ''
      ].filter(Boolean).join(' ');

      const leftCls = [
        'vn-portrait vn-left',
        activeSide === 'left' ? 'is-speaking' : 'is-dimmed',
        activeSide === 'left' && motion ? `vn-mot-${motion}` : ''
      ].filter(Boolean).join(' ');

      const rightCls = [
        'vn-portrait vn-right',
        activeSide === 'right' ? 'is-speaking' : 'is-dimmed',
        activeSide === 'right' && motion ? `vn-mot-${motion}` : ''
      ].filter(Boolean).join(' ');

      overlayEl.classList.add('open');
      overlayEl.innerHTML = `
        <div class="vn-letterbox vn-lb-top"></div>
        <div class="vn-letterbox vn-lb-bot"></div>
        <div class="cinematic-box vn-cinema-box ${stageFxCls}">
          <div class="cg-stage vn-stage">
            <img src="${sceneBg}" alt="" class="cg-bg-img" />
            ${cfg.bgTint ? `<div style="position:absolute;inset:0;pointer-events:none;background:${cfg.bgTint};"></div>` : ''}
            ${effect === 'aura_fire' ? '<div class="vn-fire-overlay"></div>' : ''}
            ${effect === 'flash_gold' ? '<div class="vn-gold-flash"></div>' : ''}
            ${effect === 'weather_storm' ? '<div class="vn-storm-overlay"></div>' : ''}
            <div class="cg-vignette"></div>
            <canvas id="theaterFxCanvas" width="440" height="245" class="cg-fx-canvas"></canvas>

            <div class="cg-top-bar">
              <span class="badge gold">${esc(cfg.subtitle || '沉浸劇情演出')}</span>
              <div style="display:flex;gap:4px;">
                <button class="icon-btn" id="btnAutoPlay" style="${autoPlay ? 'border-color:var(--gold);color:var(--gold);' : ''}">${autoPlay ? '⏸ 自動:開' : '▶ 自動:關'}</button>
                <button class="icon-btn" id="btnStoryLog">📜 回顧</button>
                <button class="icon-btn" id="btnCloseTheater">✕ 暫離</button>
              </div>
            </div>

            <!-- 雙側角色立繪：說話者高亮放大、非說話者自動壓暗 -->
            ${leftCast ? `<img src="${leftCast.portrait}" alt="${esc(leftCast.speaker)}" class="${leftCls}" />` : ''}
            ${rightCast ? `<img src="${rightCast.portrait}" alt="${esc(rightCast.speaker)}" class="${rightCls}" />` : ''}

            <div class="cg-title-banner">${esc(cfg.title)}</div>

            ${showHistory ? `
              <div class="vn-history-drawer">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <strong style="color:var(--gold);font-size:12.5px;">📜 本幕劇情回顧（${historyLog.length} 句）</strong>
                  <button class="icon-btn" id="btnCloseHistory" style="padding:2px 7px;font-size:10.5px;">✕ 返回</button>
                </div>
                <div style="display:flex;flex-direction:column;gap:5px;overflow-y:auto;flex:1;">
                  ${historyLog.map(h => `
                    <div style="padding:5px 7px;border-radius:7px;background:rgba(15,20,34,0.85);font-size:11px;line-height:1.45;">
                      <strong style="color:#fde68a;">${esc(h.speaker)}</strong> <span style="color:#94a3b8;font-size:10px;">${esc(h.title)}</span>
                      <div style="color:#e2e8f0;margin-top:2px;">${esc(h.text)}</div>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>

          <div class="theater-dialogue-box" id="vnDialogueBox">
            <div class="speaker-row">
              <strong style="color:var(--gold);font-size:14px;">${esc(line.speaker)}</strong>
              <span class="badge purple">${esc(line.title || '關鍵人物')}</span>
              <button class="icon-btn" id="btnReplayLine" style="padding:2px 7px;font-size:10.5px;">🔊 重聽</button>
              ${effect ? `<span class="badge flame" style="font-size:9.5px;">✨ ${esc(effect)}</span>` : ''}
              <span style="margin-left:auto;font-size:11px;color:var(--muted);font-family:var(--mono);">${lineIdx + 1} / ${cfg.script.length}</span>
            </div>
            <div class="dialogue-text" id="vnDialogueText" style="min-height:48px;cursor:pointer;" title="點擊顯示全文或繼續"></div>

            ${!atEnd ? `
              <div class="btn-grid-2">
                <button class="game-btn" id="btnSkipScript">⏭ 跳至抉擇</button>
                <button class="game-btn gold" id="btnNextLine">繼續對白 ▶</button>
              </div>
            ` : `
              <div style="font-size:11.5px;color:#fde68a;font-weight:700;margin-bottom:6px;">🦋 命運分歧點 — 請做出你的抉擇：</div>
              <div class="choice-list">
                ${cfg.choices.map((c, i) => `
                  <button class="choice-btn" data-tchoice="${i}">
                    <div class="choice-title">${esc(c.label)}</div>
                    ${c.hint ? `<div class="choice-hint">${esc(c.hint)}</div>` : ''}
                  </button>
                `).join('')}
              </div>
            `}
          </div>
        </div>
      `;

      // Start synced Typewriter reveal + subtle tick SFX
      currentFullText = String(line.text || '');
      isTyping = true;
      let charPos = 0;
      const txtEl = document.getElementById('vnDialogueText');
      const typeInt = setInterval(() => {
        if (activeMode !== 'theater' || !txtEl) { clearInterval(typeInt); return; }
        charPos += 2;
        if (charPos >= currentFullText.length) {
          txtEl.textContent = currentFullText;
          isTyping = false;
          clearInterval(typeInt);
          scheduleAutoNext();
        } else {
          txtEl.textContent = currentFullText.slice(0, charPos);
          if (charPos % 6 === 0 && window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('type_tick');
        }
      }, 36);
      theaterTimers.push(typeInt);

      if (window.DOUPO_AUDIO && effect === 'flash_gold') window.DOUPO_AUDIO.playSFX('gacha_di');
      if (window.DOUPO_AUDIO && effect === 'weather_storm') window.DOUPO_AUDIO.playSFX('breakthrough');
      if (window.DOUPO_VOICE && !showHistory) {
        window.DOUPO_VOICE.speakText(line.speaker, line.text);
      }

      document.getElementById('btnCloseTheater').onclick = close;
      document.getElementById('btnAutoPlay').onclick = () => {
        autoPlay = !autoPlay;
        const ab = document.getElementById('btnAutoPlay');
        if (ab) {
          ab.textContent = autoPlay ? '⏸ 自動:開' : '▶ 自動:關';
          ab.style.borderColor = autoPlay ? 'var(--gold)' : '';
          ab.style.color = autoPlay ? 'var(--gold)' : '';
        }
        if (autoPlay && !isTyping) scheduleAutoNext();
      };
      document.getElementById('btnStoryLog').onclick = () => {
        showHistory = !showHistory;
        renderTheater();
      };
      const bCloseH = document.getElementById('btnCloseHistory');
      if (bCloseH) bCloseH.onclick = () => { showHistory = false; renderTheater(); };

      const btnReplay = document.getElementById('btnReplayLine');
      if (btnReplay) btnReplay.onclick = () => {
        if (window.DOUPO_VOICE) window.DOUPO_VOICE.speakText(line.speaker, line.text);
      };

      if (txtEl) {
        txtEl.onclick = () => {
          if (isTyping) { finishTypewriterNow(); scheduleAutoNext(); }
          else if (!atEnd) { lineIdx++; renderTheater(); }
        };
      }
      const btnNext = document.getElementById('btnNextLine');
      if (btnNext) btnNext.onclick = () => {
        if (isTyping) { finishTypewriterNow(); }
        else { lineIdx++; renderTheater(); }
      };
      const btnSkip = document.getElementById('btnSkipScript');
      if (btnSkip) btnSkip.onclick = () => { lineIdx = cfg.script.length - 1; renderTheater(); };

      overlayEl.querySelectorAll('[data-tchoice]').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.tchoice);
          const picked = cfg.choices[idx];
          if (picked && picked.onPick) picked.onPick();
        };
      });

      startTheaterEmbers(effect);
    }

    function startTheaterEmbers(effect) {
      if (activeRaf) cancelAnimationFrame(activeRaf);
      const cv = document.getElementById('theaterFxCanvas');
      if (!cv) return;
      const c = cv.getContext('2d');
      const cnt = effect === 'aura_fire' ? 48 : 26;
      const embers = Array.from({ length: cnt }, () => ({
        x: Math.random() * 440,
        y: Math.random() * 245,
        vy: effect === 'aura_fire' ? (-1.2 - Math.random() * 1.8) : (-0.4 - Math.random() * 0.9),
        vx: (Math.random() - 0.5) * (effect === 'aura_fire' ? 1.1 : 0.4),
        r: 1.2 + Math.random() * (effect === 'aura_fire' ? 3.2 : 2.2),
        col: effect === 'aura_fire'
          ? (Math.random() < 0.55 ? '#34d399' : '#fb923c')
          : effect === 'weather_storm' ? '#bae6fd'
          : (Math.random() < 0.5 ? '#f5c451' : '#38bdf8')
      }));
      let boltLife = effect === 'weather_storm' ? 1.0 : 0;
      const tick = () => {
        if (activeMode !== 'theater') return;
        c.clearRect(0, 0, 440, 245);
        embers.forEach(p => {
          p.x += p.vx; p.y += p.vy;
          if (p.y < -5) { p.y = 250; p.x = Math.random() * 440; }
          c.fillStyle = p.col;
          c.globalAlpha = 0.78;
          c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
        });
        if (effect === 'weather_storm') {
          if (Math.random() < 0.035) boltLife = 1.0;
          if (boltLife > 0.05) {
            c.save();
            c.globalAlpha = boltLife * 0.85;
            c.strokeStyle = '#e0f2fe';
            c.lineWidth = 2.6;
            const bx = 120 + Math.random() * 200;
            c.beginPath(); c.moveTo(bx, 0); c.lineTo(bx - 18, 70); c.lineTo(bx + 14, 130); c.lineTo(bx - 6, 200); c.stroke();
            c.restore();
            boltLife *= 0.82;
          }
        }
        c.globalAlpha = 1;
        activeRaf = requestAnimationFrame(tick);
      };
      activeRaf = requestAnimationFrame(tick);
    }

    renderTheater();
  }

  // ===================================================================
  // 2. 60fps 即時動作戰鬥競技場（實時CD、敵方蓄力紅光預警、極限閃避反擊、連擊與粵語喊招！）
  // ===================================================================
  function openBattleArena(spec, onComplete) {
    close();
    activeMode = 'battle';
    if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.setTrack('battle');
    const s = E().getState();
    const myPwr = E().calcPower(s);
    const foePwr = Math.max(250, Math.round(myPwr * (spec.powerMult || 0.88)));

    const lotusInfo = s.customLotus && s.customLotus.flames && s.customLotus.flames.length >= 2
      ? s.customLotus
      : { name: '佛怒火蓮', mult: 2.95 + s.flames.length * 0.45 };

    const COMBAT_SKILLS = [
      { id: 'ruler',   name: '玄重尺・崩山', cost: 0,  cd: 0.9, mult: 1.0,  col: '#f5c451', vfx: 'slash',   voice: 'xiaoyan_ruler',   desc: '疾斬 +22氣' },
      { id: 'baji',    name: '八極崩・暗勁', cost: 22, cd: 2.3, mult: 1.55, col: '#fb923c', vfx: 'rings',   voice: 'xiaoyan_baji',    desc: '雙重暗勁破防' },
      { id: 'wave',    name: '焰分噬浪尺',   cost: 36, cd: 3.6, mult: 1.95, col: '#ef4444', vfx: 'tsunami', voice: 'xiaoyan_wave',    desc: '火浪橫掃擊退' },
      { id: 'thunder', name: '三千雷動盾',   cost: 28, cd: 5.0, mult: 0.95, col: '#38bdf8', vfx: 'shield',  voice: 'xiaoyan_thunder', desc: '4秒雷盾減傷60%' },
      { id: 'lotus',   name: `🔥 ${lotusInfo.name}`, cost: 68, cd: 7.0, mult: lotusInfo.mult, col: '#c084fc', vfx: 'lotus', voice: 'xiaoyan_lotus', desc: `毀滅必殺 ${lotusInfo.mult}x！` }
    ];

    const bState = {
      myMaxHp: Math.round(140 + myPwr * 0.15),
      myHp: Math.round(140 + myPwr * 0.15),
      foeMaxHp: Math.round(130 + foePwr * 0.14),
      foeHp: Math.round(130 + foePwr * 0.14),
      myEnergy: 45 + (s.flames.includes('haixin') ? 15 : 0),
      shieldLeft: 0,
      dodgeWindow: 0,
      dodgeCd: 0,
      cds: { ruler: 0, baji: 0, wave: 0, thunder: 0, lotus: 0 },
      combo: 0,
      comboTimer: 0,
      foeAtkTimer: 1.9,
      foeAtkCount: 0,
      foeTelegraph: 0,   // > 0 means enemy is charging red ultimate!
      foeTelegraphMax: 1.65,
      petTimer: 2.8,
      petDiveX: 0,
      autoMode: false,
      ended: false,
      won: false,
      log: [`⚔️ 即時實戰開始！迎戰【${spec.name}】— 敵方紅光蓄力時點擊「極限閃避」可觸發破招反擊！`],
      fx: [],
      popups: [],
      cutinText: '',
      cutinAlpha: 0,
      hitStop: 0,
      shake: 0,
      myX: 98,
      foeX: 342
    };

    const bgImg = new Image(); bgImg.src = spec.cg || 'assets/cg_dual_emperor.jpg';

    function pushPopup(x, y, text, col = '#fde047', big = false) {
      bState.popups.push({ x, y, text, col, big, life: 1.0 });
    }

    function spawnBattleFX(vfx, fromPlayer) {
      const sx = fromPlayer ? 124 : 316;
      const tx = fromPlayer ? 332 : 108;
      bState.shake = vfx === 'lotus' ? 18 : vfx === 'tsunami' ? 12 : vfx === 'counter' ? 14 : 7;
      const cnt = vfx === 'lotus' ? 58 : vfx === 'tsunami' ? 38 : vfx === 'counter' ? 34 : 22;
      const cols = vfx === 'lotus' ? ['#22c55e', '#38bdf8', '#f5c451', '#f43f5e', '#c084fc']
        : vfx === 'shield' ? ['#38bdf8', '#bae6fd']
        : vfx === 'counter' ? ['#fde047', '#34d399', '#ffffff']
        : vfx === 'tsunami' ? ['#fb7138', '#ef4444', '#facc15']
        : ['#f5c451', '#fb923c'];

      for (let i = 0; i < cnt; i++) {
        bState.fx.push({
          vfx,
          x: (vfx === 'rings' || vfx === 'lotus' || vfx === 'counter') ? tx : sx,
          y: 118 + (Math.random() - 0.5) * 46,
          vx: (vfx === 'slash' || vfx === 'tsunami') ? (fromPlayer ? 8.2 : -8.2) + (Math.random() - 0.5) * 3 : (Math.random() - 0.5) * 8,
          vy: (Math.random() - 0.5) * 6.5,
          r: vfx === 'lotus' ? 4 + Math.random() * 6.5 : 2.5 + Math.random() * 3.5,
          col: cols[i % cols.length],
          life: 1.0
        });
      }
    }

    function dealPlayerDamage(mult, label, vfx, isCounter = false) {
      const baseDmg = Math.max(18, Math.round(bState.foeMaxHp * 0.16 * (myPwr / Math.max(1, foePwr))));
      const crit = isCounter || Math.random() < (0.18 + s.luck * 0.0028);
      const comboMult = 1 + Math.min(0.6, bState.combo * 0.05);
      const dmg = Math.round(baseDmg * mult * comboMult * (crit ? 1.45 : 1) * (0.92 + Math.random() * 0.16));
      bState.foeHp = Math.max(0, bState.foeHp - dmg);
      bState.combo++;
      bState.comboTimer = 3.2;
      bState.myX = 162;
      bState.foeX = 360;
      if (vfx === 'lotus' || isCounter) bState.hitStop = 0.07;
      spawnBattleFX(vfx, true);
      pushPopup(328 + (Math.random() - 0.5) * 28, 72, `-${dmg.toLocaleString()}${crit ? ' 暴擊!' : ''}`, crit ? '#fde047' : '#fb923c', crit || vfx === 'lotus');
      if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX(vfx === 'lotus' ? 'breakthrough' : 'hit');
      bState.log.unshift(`${isCounter ? '⚡' : '🔥'} ${label} 造成 ${dmg.toLocaleString()} 傷害${crit ? '（暴擊！）' : ''} [${bState.combo}連擊]`);

      if (s.flames.includes('sanqian') && bState.myHp < bState.myMaxHp) {
        const heal = Math.round(bState.myMaxHp * 0.04);
        bState.myHp = Math.min(bState.myMaxHp, bState.myHp + heal);
      }
      if (bState.foeHp <= 0) {
        bState.ended = true;
        bState.won = true;
        bState.log.unshift(`🏆 擊破【${spec.name}】！天地震顫，大獲全勝！`);
        if (window.DOUPO_VOICE) window.DOUPO_VOICE.speakClip('xiaoyan_win');
        syncBattleDom();
      }
    }

    function useBattleSkill(skillId) {
      if (bState.ended) return;
      const sk = COMBAT_SKILLS.find(x => x.id === skillId);
      if (!sk || bState.myEnergy < sk.cost || (bState.cds[skillId] || 0) > 0) return;

      bState.myEnergy = Math.min(100, bState.myEnergy - sk.cost + (sk.cost === 0 ? 22 : 6));
      bState.cds[skillId] = sk.cd;
      if (sk.vfx === 'shield') bState.shieldLeft = 4.0;
      if (sk.vfx === 'lotus') {
        bState.cutinText = `🔥 ${lotusInfo.name}・毀滅降臨！`;
        bState.cutinAlpha = 1.0;
      }
      if (window.DOUPO_VOICE && sk.voice && (sk.id === 'lotus' || sk.id === 'wave' || sk.id === 'baji' || Math.random() < 0.45)) {
        window.DOUPO_VOICE.speakClip(sk.voice);
      }
      dealPlayerDamage(sk.mult, `【${sk.name}】`, sk.vfx, false);
      syncBattleDom();
    }

    function triggerDodge() {
      if (bState.ended || bState.dodgeCd > 0) return;
      bState.dodgeCd = 2.4;
      if (bState.foeTelegraph > 0) {
        // PERFECT DODGE + COUNTER STRIKE!
        bState.foeTelegraph = 0;
        bState.foeAtkTimer = 2.4;
        bState.myEnergy = Math.min(100, bState.myEnergy + 35);
        bState.cutinText = '⚡ 完美閃避・極限破招反擊！';
        bState.cutinAlpha = 1.0;
        pushPopup(118, 62, '⚡ 完美閃避!', '#34d399', true);
        if (window.DOUPO_VOICE) window.DOUPO_VOICE.speakClip('xiaoyan_dodge');
        dealPlayerDamage(1.75, '【極限破招反擊】', 'counter', true);
      } else {
        bState.dodgeWindow = 0.75;
        bState.myX = 64;
        pushPopup(104, 72, '💨 瞬身閃避', '#38bdf8', false);
        bState.log.unshift('💨 施展三千雷動瞬身，0.75 秒內免疫傷害！');
      }
      syncBattleDom();
    }

    // Build initial real-time arena DOM once (updated cleanly in-place without flashing!)
    overlayEl.classList.add('open');
    overlayEl.innerHTML = `
      <div class="cinematic-box">
        <div class="cg-stage" style="height:228px;">
          <canvas id="battleCanvas" width="440" height="228" style="width:100%;height:100%;display:block;"></canvas>
          <div class="cg-top-bar">
            <span class="badge flame" id="rtComboBadge">⚔️ 即時戰鬥中</span>
            <button class="icon-btn" id="btnAutoFight">🤖 自動即時:關</button>
          </div>
        </div>

        <div class="theater-dialogue-box">
          <div id="rtTelegraphSlot"></div>
          <div class="btn-grid-2" style="margin-bottom:7px;">
            <div>
              <div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:2px;">
                <strong style="color:var(--jade);">${esc(s.playerName)}</strong>
                <span id="rtMyHpTxt" style="font-family:var(--mono);">${bState.myHp}/${bState.myMaxHp}</span>
              </div>
              <div class="progress-track"><div id="rtMyHpFill" class="progress-fill jade" style="width:100%"></div></div>
              <div id="rtMyEnergyTxt" style="font-size:10.5px;color:var(--gold);margin-top:2px;font-family:var(--mono);">鬥氣: 45/100</div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:2px;">
                <strong style="color:var(--danger);">${esc(spec.name)}</strong>
                <span id="rtFoeHpTxt" style="font-family:var(--mono);">${bState.foeHp}/${bState.foeMaxHp}</span>
              </div>
              <div class="progress-track"><div id="rtFoeHpFill" class="progress-fill danger" style="width:100%"></div></div>
              <div style="font-size:10.5px;color:var(--muted);margin-top:2px;font-family:var(--mono);">戰力 ${foePwr.toLocaleString()}</div>
            </div>
          </div>

          <div id="rtLogBox" style="background:rgba(8,11,20,0.68);border:1px solid var(--border-soft);border-radius:8px;padding:5px 8px;height:52px;overflow-y:auto;margin-bottom:7px;font-size:11px;color:#e2e8f0;"></div>

          <div id="rtSkillArea">
            <div class="btn-grid-3" style="gap:5px;margin-bottom:5px;">
              ${COMBAT_SKILLS.slice(0, 3).map(sk => `
                <button class="game-btn ${sk.id === 'ruler' ? 'gold' : ''}" style="padding:6px 4px;flex-direction:column;gap:1px;" data-bskill="${sk.id}">
                  <span style="font-size:11.5px;">${sk.name}</span>
                  <span class="rt-cd-sub" data-cd="${sk.id}" style="font-size:9.5px;opacity:0.85;">${sk.desc}</span>
                </button>
              `).join('')}
            </div>
            <div class="btn-grid-3" style="gap:5px;">
              <button class="game-btn" style="padding:6px 4px;flex-direction:column;gap:1px;" data-bskill="thunder">
                <span style="font-size:11.5px;">三千雷動盾</span>
                <span class="rt-cd-sub" data-cd="thunder" style="font-size:9.5px;opacity:0.85;">減傷60%</span>
              </button>
              <button class="game-btn jade" style="padding:6px 4px;flex-direction:column;gap:1px;" id="btnRtDodge">
                <span style="font-size:11.5px;">⚡ 極限閃避</span>
                <span id="rtDodgeSub" style="font-size:9.5px;opacity:0.9;">破招反擊</span>
              </button>
              <button class="game-btn purple" style="padding:6px 4px;flex-direction:column;gap:1px;" data-bskill="lotus">
                <span style="font-size:11.5px;">🔥 佛怒火蓮</span>
                <span class="rt-cd-sub" data-cd="lotus" style="font-size:9.5px;opacity:0.9;">耗68氣</span>
              </button>
            </div>
          </div>
          <div id="rtEndArea" style="display:none;margin-top:6px;"></div>
        </div>
      </div>
    `;

    overlayEl.querySelectorAll('[data-bskill]').forEach(btn => {
      btn.onclick = () => useBattleSkill(btn.dataset.bskill);
    });
    document.getElementById('btnRtDodge').onclick = triggerDodge;
    document.getElementById('btnAutoFight').onclick = () => {
      bState.autoMode = !bState.autoMode;
      const el = document.getElementById('btnAutoFight');
      if (el) el.textContent = bState.autoMode ? '🤖 自動即時:開' : '🤖 自動即時:關';
    };

    function syncBattleDom() {
      const myPct = Math.max(0, Math.round((bState.myHp / bState.myMaxHp) * 100));
      const foePct = Math.max(0, Math.round((bState.foeHp / bState.foeMaxHp) * 100));
      const elMyTxt = document.getElementById('rtMyHpTxt');
      if (!elMyTxt) return;
      elMyTxt.textContent = `${Math.max(0, bState.myHp)}/${bState.myMaxHp}`;
      document.getElementById('rtMyHpFill').style.width = `${myPct}%`;
      document.getElementById('rtFoeHpTxt').textContent = `${Math.max(0, bState.foeHp)}/${bState.foeMaxHp}`;
      document.getElementById('rtFoeHpFill').style.width = `${foePct}%`;
      document.getElementById('rtMyEnergyTxt').textContent = `鬥氣: ${Math.floor(bState.myEnergy)}/100${bState.shieldLeft > 0 ? ` 🛡️雷盾(${bState.shieldLeft.toFixed(1)}s)` : ''}`;
      document.getElementById('rtComboBadge').textContent = bState.combo >= 2 ? `🔥 ${bState.combo} 連擊・燃爆！` : '⚔️ 60fps 即時戰鬥';
      document.getElementById('rtLogBox').innerHTML = bState.log.slice(0, 3).map(l => `<div>${esc(l)}</div>`).join('');

      const tele = document.getElementById('rtTelegraphSlot');
      if (bState.foeTelegraph > 0 && !bState.ended) {
        tele.innerHTML = `<div class="rt-telegraph-bar">⚠️ 敵方紅光蓄力必殺（${bState.foeTelegraph.toFixed(1)}s）— 快點「⚡ 極限閃避」觸發破招反擊！</div>`;
      } else {
        tele.innerHTML = '';
      }

      COMBAT_SKILLS.forEach(sk => {
        const btn = overlayEl.querySelector(`[data-bskill="${sk.id}"]`);
        const sub = overlayEl.querySelector(`[data-cd="${sk.id}"]`);
        const cd = bState.cds[sk.id] || 0;
        if (btn) btn.disabled = bState.ended || cd > 0 || bState.myEnergy < sk.cost;
        if (sub) sub.textContent = cd > 0 ? `冷卻 ${cd.toFixed(1)}s` : (sk.cost ? `耗${sk.cost}氣` : sk.desc);
      });

      const dBtn = document.getElementById('btnRtDodge');
      const dSub = document.getElementById('rtDodgeSub');
      if (dBtn) dBtn.disabled = bState.ended || bState.dodgeCd > 0;
      if (dSub) dSub.textContent = bState.dodgeCd > 0 ? `冷卻 ${bState.dodgeCd.toFixed(1)}s` : (bState.foeTelegraph > 0 ? '🔥快按反擊!' : '破招反擊');

      if (bState.ended) {
        document.getElementById('rtSkillArea').style.display = 'none';
        const endArea = document.getElementById('rtEndArea');
        endArea.style.display = 'block';
        if (!endArea.dataset.rendered) {
          endArea.dataset.rendered = '1';
          endArea.innerHTML = `
            <button class="game-btn ${bState.won ? 'gold' : 'danger'}" style="width:100%;padding:10px;font-size:13.5px;" id="btnFinishBattle">
              ${bState.won ? '🏆 凱旋收割戰利品！' : '💔 撤退休養（不消耗任務機會）'}
            </button>
          `;
          document.getElementById('btnFinishBattle').onclick = () => {
            const won = bState.won;
            close();
            if (onComplete) onComplete(won);
          };
        }
      }
    }

    syncBattleDom();

    const cv = document.getElementById('battleCanvas');
    const c = cv.getContext('2d');
    let lastT = performance.now();
    let uiAccum = 0;

    const tick = (now) => {
      if (activeMode !== 'battle') return;
      const rawDt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;

      if (bState.hitStop > 0) {
        bState.hitStop = Math.max(0, bState.hitStop - rawDt);
      } else if (!bState.ended) {
        const dt = rawDt;
        // Real-time cooldowns, energy regen & spring-back positions
        bState.myEnergy = Math.min(100, bState.myEnergy + 9 * dt);
        bState.myX += (98 - bState.myX) * 0.14;
        bState.foeX += (342 - bState.foeX) * 0.14;
        Object.keys(bState.cds).forEach(k => { if (bState.cds[k] > 0) bState.cds[k] = Math.max(0, bState.cds[k] - dt); });
        if (bState.dodgeCd > 0) bState.dodgeCd = Math.max(0, bState.dodgeCd - dt);
        if (bState.dodgeWindow > 0) bState.dodgeWindow = Math.max(0, bState.dodgeWindow - dt);
        if (bState.shieldLeft > 0) bState.shieldLeft = Math.max(0, bState.shieldLeft - dt);
        if (bState.comboTimer > 0) { bState.comboTimer -= dt; if (bState.comboTimer <= 0) bState.combo = 0; }

        // Real-time Active Pet Dive Attack!
        if (s.activePet && window.DOUPO_PETS) {
          bState.petTimer -= dt;
          if (bState.petDiveX > 0) bState.petDiveX = Math.max(0, bState.petDiveX - 360 * dt);
          if (bState.petTimer <= 0) {
            bState.petTimer = 3.4;
            bState.petDiveX = 240;
            const pet = window.DOUPO_PETS.PETS.find(p => p.id === s.activePet);
            const ps = (s.petStats && s.petStats[s.activePet]) || { lvl: 1, stage: 0 };
            if (pet) {
              const pDmg = Math.max(12, Math.round(bState.foeMaxHp * 0.08 * pet.skillMult * (1 + ps.lvl * 0.06 + ps.stage * 0.3)));
              bState.foeHp = Math.max(0, bState.foeHp - pDmg);
              pushPopup(320, 96, `🐾 -${pDmg}`, pet.col2, false);
              bState.log.unshift(`🐾 靈寵【${pet.name}】衝鋒施放「${pet.skillName}」造成 ${pDmg} 傷害！`);
              if (bState.foeHp <= 0) {
                bState.ended = true; bState.won = true;
                if (window.DOUPO_VOICE) window.DOUPO_VOICE.speakClip('xiaoyan_win');
              }
            }
          }
        }

        // Auto-battle AI if enabled
        if (bState.autoMode) {
          if (bState.foeTelegraph > 0 && bState.dodgeCd <= 0) triggerDodge();
          else if (bState.myEnergy >= 68 && bState.cds.lotus <= 0) useBattleSkill('lotus');
          else if (bState.myEnergy >= 36 && bState.cds.wave <= 0) useBattleSkill('wave');
          else if (bState.myEnergy >= 22 && bState.cds.baji <= 0) useBattleSkill('baji');
          else if (bState.cds.ruler <= 0) useBattleSkill('ruler');
        }

        // Enemy Real-Time AI & Red Telegraph Ultimate
        if (bState.foeTelegraph > 0) {
          bState.foeTelegraph -= dt;
          if (bState.foeTelegraph <= 0) {
            // Enemy unleashes heavy ultimate!
            bState.foeX = 250;
            bState.foeAtkTimer = 2.2;
            if (bState.dodgeWindow > 0) {
              pushPopup(104, 68, 'MISS 閃避!', '#38bdf8', true);
            } else {
              let dmg = Math.max(18, Math.round(bState.myMaxHp * 0.24 * (foePwr / Math.max(1, myPwr))));
              if (bState.shieldLeft > 0) dmg = Math.round(dmg * 0.4);
              bState.myHp = Math.max(0, bState.myHp - dmg);
              spawnBattleFX('tsunami', false);
              pushPopup(104, 72, `-${dmg} 重擊!`, '#f87171', true);
              bState.log.unshift(`💥 【${spec.name}】必殺重創你 ${dmg} 點氣血！`);
              if (bState.myHp <= 0) { bState.ended = true; bState.won = false; }
            }
          }
        } else {
          bState.foeAtkTimer -= dt;
          if (bState.foeAtkTimer <= 0) {
            bState.foeAtkCount++;
            if (bState.foeAtkCount % 3 === 0) {
              bState.foeTelegraph = bState.foeTelegraphMax;
              pushPopup(326, 62, '⚠️ 蓄力必殺!', '#ef4444', true);
              if (window.DOUPO_VOICE) window.DOUPO_VOICE.speakClip('villain_charge');
            } else {
              bState.foeAtkTimer = 2.0 + Math.random() * 0.5;
              bState.foeX = 278;
              if (bState.dodgeWindow > 0) {
                pushPopup(104, 72, 'MISS!', '#38bdf8', false);
              } else {
                let dmg = Math.max(10, Math.round(bState.myMaxHp * 0.13 * (foePwr / Math.max(1, myPwr))));
                if (bState.shieldLeft > 0) dmg = Math.round(dmg * 0.4);
                bState.myHp = Math.max(0, bState.myHp - dmg);
                spawnBattleFX('slash', false);
                pushPopup(104, 76, `-${dmg}`, '#f87171', false);
                if (bState.myHp <= 0) { bState.ended = true; bState.won = false; }
              }
            }
          }
        }

        uiAccum += dt;
        if (uiAccum >= 0.12 || bState.ended) {
          uiAccum = 0;
          syncBattleDom();
        }
      }

      // Render 60fps Arena
      c.save();
      if (bState.shake > 0.3) {
        c.translate((Math.random() - 0.5) * bState.shake, (Math.random() - 0.5) * bState.shake);
        bState.shake *= 0.86;
      }
      if (bgImg.complete && bgImg.naturalWidth) {
        c.drawImage(bgImg, 0, 0, 440, 228);
        c.fillStyle = bState.foeTelegraph > 0 ? 'rgba(65, 10, 18, 0.58)' : 'rgba(8, 11, 20, 0.52)';
        c.fillRect(0, 0, 440, 228);
      } else {
        c.fillStyle = '#0f172a'; c.fillRect(0, 0, 440, 228);
      }

      // Ground Arena Energy Ring
      c.strokeStyle = 'rgba(245, 196, 81, 0.25)';
      c.lineWidth = 1.5;
      c.beginPath(); c.ellipse(220, 192, 185, 22, 0, 0, Math.PI * 2); c.stroke();

      // Frameless High-Res 3D Models + Real-Time Shield + Pet Dive!
      if (window.DOUPO_VISUALS && window.DOUPO_VISUALS.drawSeamlessModel) {
        const look = window.DOUPO_VISUALS.getPlayerLook(s);
        window.DOUPO_VISUALS.drawSeamlessModel(c, 'xiaoyan', bState.myX, 118, 108, 162, now, {
          robe: look.robe, head: look.head, weapon: look.weapon, back: look.back, aura: look.aura,
          flames: s.flames.slice(0, 4), alwaysShowWeapon: true,
          alpha: bState.myHp > 0 ? (bState.dodgeWindow > 0 ? 0.55 : 1) : 0.3,
          label: s.playerName
        });

        // Thunder Shield Dome VFX
        if (bState.shieldLeft > 0) {
          c.save();
          c.strokeStyle = '#38bdf8'; c.lineWidth = 2.6;
          c.fillStyle = 'rgba(56, 189, 248, 0.14)';
          c.beginPath(); c.arc(bState.myX, 116, 62 + Math.sin(now / 90) * 2, 0, Math.PI * 2); c.fill(); c.stroke();
          c.restore();
        }

        window.DOUPO_VISUALS.drawActivePet(c, s, bState.myX - 42 + bState.petDiveX, 72, now);

        const foeKey = spec.name.includes('美杜莎') || spec.name.includes('彩鱗') ? 'medusa'
          : spec.name.includes('雲韻') || spec.name.includes('鳳清兒') ? 'yunyun'
          : spec.name.includes('小醫仙') ? 'yixian'
          : 'yaolao';
        window.DOUPO_VISUALS.drawSeamlessModel(c, foeKey, bState.foeX, 118, 108, 162, now, {
          tint: bState.foeTelegraph > 0 ? '#ef4444' : '#c084fc',
          back: { c1: '#ef4444', c2: '#a855f7', style: 'halo' },
          flip: true,
          alpha: bState.foeHp > 0 ? 1 : 0.3,
          label: spec.name.slice(0, 9)
        });

        // Enemy Red Telegraph Charge Ring!
        if (bState.foeTelegraph > 0) {
          const prog = 1 - bState.foeTelegraph / bState.foeTelegraphMax;
          c.save();
          c.strokeStyle = '#ef4444'; c.lineWidth = 3.5;
          c.beginPath(); c.arc(bState.foeX, 114, 72 - prog * 34, 0, Math.PI * 2); c.stroke();
          c.restore();
        }
      }

      // Particles
      for (let i = bState.fx.length - 1; i >= 0; i--) {
        const p = bState.fx[i];
        p.x += p.vx; p.y += p.vy; p.life -= 0.04;
        if (p.life <= 0) { bState.fx.splice(i, 1); continue; }
        c.save(); c.globalAlpha = p.life; c.fillStyle = p.col;
        c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
        c.restore();
      }

      // Floating Damage & Dodge Popups
      for (let i = bState.popups.length - 1; i >= 0; i--) {
        const pp = bState.popups[i];
        pp.life -= 0.024; pp.y -= 0.9;
        if (pp.life <= 0) { bState.popups.splice(i, 1); continue; }
        c.save();
        c.globalAlpha = Math.min(1, pp.life * 1.6);
        c.font = `900 ${pp.big ? 16 : 12.5}px "Microsoft JhengHei", sans-serif`;
        c.textAlign = 'center';
        c.fillStyle = '#000'; c.fillText(pp.text, pp.x + 1.5, pp.y + 1.5);
        c.fillStyle = pp.col; c.fillText(pp.text, pp.x, pp.y);
        c.restore();
      }

      // Dramatic Ultimate / Perfect Counter Cut-In Banner!
      if (bState.cutinAlpha > 0.02) {
        bState.cutinAlpha *= 0.94;
        c.save();
        c.globalAlpha = Math.min(1, bState.cutinAlpha * 1.4);
        const cg = c.createLinearGradient(0, 92, 440, 128);
        cg.addColorStop(0, 'rgba(0,0,0,0)'); cg.addColorStop(0.2, 'rgba(180,30,50,0.88)'); cg.addColorStop(0.8, 'rgba(124,58,237,0.88)'); cg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = cg; c.fillRect(0, 92, 440, 36);
        c.font = '900 16px "Microsoft JhengHei", sans-serif';
        c.textAlign = 'center'; c.fillStyle = '#fef08a';
        c.fillText(bState.cutinText, 220, 116);
        c.restore();
      }

      c.restore();
      activeRaf = requestAnimationFrame(tick);
    };
    activeRaf = requestAnimationFrame(tick);
  }

  // ===================================================================
  // 3. 互動「天劫渡劫」專屬畫面（三波天雷＋點擊護體拉高成功率）
  // ===================================================================
  function openTribulationModal(onResult) {
    close();
    activeMode = 'tribulation';
    const s = E().getState();
    const baseChance = E().getBreakthroughChance(s);
    const tState = {
      timeLeft: 3.6,
      bonus: 0,
      taps: 0,
      settled: false,
      res: null,
      bolts: []
    };
    const charImg = new Image(); charImg.src = 'assets/char_xiaoyan.jpg';

    overlayEl.classList.add('open');
    overlayEl.innerHTML = `
      <div class="cinematic-box">
        <div class="cg-stage" style="height:230px;">
          <canvas id="tribCanvas" width="440" height="230" style="width:100%;height:100%;display:block;"></canvas>
          <div class="cg-top-bar">
            <span class="badge purple" id="tribTimerBadge">⚡ 九霄天劫降臨：3.6s</span>
            <span class="badge gold" id="tribChanceBadge">突破率：${baseChance}%</span>
          </div>
        </div>
        <div class="theater-dialogue-box" id="tribControls">
          <div style="font-size:12.5px;color:#fde68a;margin-bottom:8px;text-align:center;">
            紫霄劫雲壓頂！狂點下方按鈕催動異火與鬥氣抗衡天雷，最高額外提升 <strong>+15% 渡劫成功率</strong>！
          </div>
          <button class="game-btn gold" style="width:100%;padding:12px;font-size:15px;" id="btnResistBolt">
            🛡️ 運轉焚訣抗雷護體！(+0%)
          </button>
        </div>
      </div>
    `;

    document.getElementById('btnResistBolt').onclick = () => {
      if (tState.settled) return;
      tState.taps++;
      tState.bonus = Math.min(15, tState.taps * 2);
      document.getElementById('btnResistBolt').textContent = `🔥 異火護體抗雷中！(已額外提升 +${tState.bonus}%)`;
      document.getElementById('tribChanceBadge').textContent = `突破率：${Math.min(99, baseChance + tState.bonus)}%`;
      tState.bolts.push({ x: 220 + (Math.random() - 0.5) * 90, life: 1.0, col: '#f5c451' });
    };

    const cv = document.getElementById('tribCanvas');
    const c = cv.getContext('2d');
    let lastT = performance.now();

    const tick = (now) => {
      if (activeMode !== 'tribulation') return;
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;

      if (!tState.settled) {
        tState.timeLeft = Math.max(0, tState.timeLeft - dt);
        const tb = document.getElementById('tribTimerBadge');
        if (tb) tb.textContent = `⚡ 九霄天劫降臨：${tState.timeLeft.toFixed(1)}s`;
        if (Math.random() < 0.14) tState.bolts.push({ x: 160 + Math.random() * 120, life: 1.0, col: '#c084fc' });
        if (tState.timeLeft <= 0) {
          tState.settled = true;
          tState.res = E().attemptBreakthrough(tState.bonus);
          if (window.DOUPO_VISUALS) window.DOUPO_VISUALS.triggerFX('breakthrough', { ok: tState.res.ok });
          const ctrl = document.getElementById('tribControls');
          if (ctrl) {
            ctrl.innerHTML = `
              <div style="text-align:center;font-size:15px;font-weight:900;color:${tState.res.ok ? '#34d399' : '#f87171'};margin-bottom:8px;">
                ${tState.res.ok ? '👑 天劫已破・金光飛昇！' : '💥 渡劫失敗・經脈反噬！'}
              </div>
              <div style="font-size:12.5px;text-align:center;color:#e2e8f0;margin-bottom:10px;">${esc(tState.res.msg)}</div>
              <button class="game-btn gold" style="width:100%;" id="btnCloseTrib">收功返回洞府</button>
            `;
            document.getElementById('btnCloseTrib').onclick = () => {
              const r = tState.res;
              close();
              if (onResult) onResult(r);
            };
          }
        }
      }

      // Render storm sky, character & lightning arcs
      const g = c.createLinearGradient(0, 0, 0, 230);
      g.addColorStop(0, tState.settled && tState.res?.ok ? '#451a03' : '#120724');
      g.addColorStop(1, '#070910');
      c.fillStyle = g; c.fillRect(0, 0, 440, 230);

      // Swirling tribulation vortex at top
      c.strokeStyle = tState.settled && tState.res?.ok ? 'rgba(245,196,81,0.6)' : 'rgba(192,132,252,0.5)';
      c.lineWidth = 2;
      c.beginPath(); c.ellipse(220, 34, 150, 22, 0, 0, Math.PI * 2); c.stroke();

      // Golden Ascension Beam if succeeded!
      if (tState.settled && tState.res?.ok) {
        const bg = c.createLinearGradient(180, 0, 260, 0);
        bg.addColorStop(0, 'rgba(245,196,81,0)'); bg.addColorStop(0.5, 'rgba(245,196,81,0.55)'); bg.addColorStop(1, 'rgba(245,196,81,0)');
        c.fillStyle = bg; c.fillRect(170, 0, 100, 230);
      }

      // Character portrait centered inside protective Qi sphere
      c.save();
      c.beginPath(); c.arc(220, 148, 46, 0, Math.PI * 2); c.clip();
      if (charImg.complete && charImg.naturalWidth) c.drawImage(charImg, 170, 92, 100, 140);
      c.restore();
      c.strokeStyle = tState.bonus >= 8 ? '#f5c451' : '#38bdf8';
      c.lineWidth = 3;
      c.beginPath(); c.arc(220, 148, 48 + Math.sin(now / 120) * 3, 0, Math.PI * 2); c.stroke();

      // Lightning bolts
      for (let i = tState.bolts.length - 1; i >= 0; i--) {
        const b = tState.bolts[i];
        b.life -= 0.08;
        if (b.life <= 0) { tState.bolts.splice(i, 1); continue; }
        c.save();
        c.globalAlpha = b.life;
        c.strokeStyle = b.col;
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(b.x, 18);
        c.lineTo(b.x + (Math.random() - 0.5) * 34, 65);
        c.lineTo(220 + (Math.random() - 0.5) * 20, 110);
        c.stroke();
        c.restore();
      }

      activeRaf = requestAnimationFrame(tick);
    };
    activeRaf = requestAnimationFrame(tick);
  }

  // ===================================================================
  // 4. 互動「開爐控火煉丹」小遊戲畫面（黃金火候區控溫）
  // ===================================================================
  function openAlchemyMinigame(pillId, onDone) {
    const pill = L().PILLS.find(x => x.id === pillId);
    const s = E().getState();
    if (!pill) return;
    if (s.alchemyRank < Math.max(0, pill.grade - 1)) {
      onToast(`煉藥師品階不足！煉製 ${pill.grade} 品丹至少需 ${pill.grade - 1} 品。`); return;
    }
    if (s.herbs < pill.herbCost || s.cores < pill.coreCost) {
      onToast(`材料不足！需靈藥 ${pill.herbCost}、魔核 ${pill.coreCost}。`); return;
    }

    close();
    activeMode = 'alchemy';
    const aState = {
      temp: 35,          // 0..100
      sweetMin: 56,
      sweetMax: 78,
      heating: false,
      progress: 0,       // 0..100 (3.5s)
      goodTime: 0,
      totalTime: 0,
      settled: false,
      res: null
    };

    overlayEl.classList.add('open');
    overlayEl.innerHTML = `
      <div class="cinematic-box">
        <div class="cg-stage" style="height:215px;">
          <canvas id="alchCanvas" width="440" height="215" style="width:100%;height:100%;display:block;"></canvas>
          <div class="cg-top-bar">
            <span class="badge gold">⚗️ 正在煉製：${pill.grade}品・${pill.name}</span>
            <button class="icon-btn" id="btnAutoCraft">一鍵託管</button>
          </div>
        </div>
        <div class="theater-dialogue-box" id="alchControls">
          <div style="font-size:12px;color:#fde68a;margin-bottom:6px;text-align:center;">
            按住或連點「🔥 催動異火」讓指針維持在<strong>黃金火候區</strong>！維持越久越容易引動丹雷出雙倍極品丹！
          </div>
          <div id="alchHeatCue" style="text-align:center;font-size:12px;font-weight:900;color:#38bdf8;margin-bottom:5px;">❄️ 火候過弱・快按住催動異火！</div>
          <div style="position:relative;height:20px;border-radius:999px;background:#0f172a;border:1px solid var(--border);margin-bottom:8px;overflow:hidden;">
            <div style="position:absolute;left:${aState.sweetMin}%;width:${aState.sweetMax - aState.sweetMin}%;top:0;bottom:0;background:rgba(52,211,153,0.45);border-left:2px solid #34d399;border-right:2px solid #34d399;"></div>
            <div id="tempNeedle" style="position:absolute;left:35%;top:0;bottom:0;width:8px;margin-left:-4px;background:#f5c451;border-radius:4px;box-shadow:0 0 10px #f5c451;"></div>
          </div>
          <div class="progress-track" style="margin-bottom:9px;"><div id="alchProgFill" class="progress-fill purple" style="width:0%"></div></div>
          <button class="game-btn gold" style="width:100%;padding:12px;font-size:14.5px;user-select:none;" id="btnHeatHold">
            🔥 按住／連點催動異火控溫
          </button>
        </div>
      </div>
    `;

    const btnHeat = document.getElementById('btnHeatHold');
    btnHeat.onpointerdown = () => { aState.heating = true; aState.temp = Math.min(100, aState.temp + 6); };
    btnHeat.onpointerup = () => { aState.heating = false; };
    btnHeat.onpointerleave = () => { aState.heating = false; };

    document.getElementById('btnAutoCraft').onclick = () => {
      if (aState.settled) return;
      aState.settled = true;
      finishAlchemy(null);
    };

    function finishAlchemy(score) {
      aState.res = E().craftPill(pillId, score);
      if (window.DOUPO_VISUALS) window.DOUPO_VISUALS.triggerFX('craft', { ok: aState.res.ok });
      const ctrl = document.getElementById('alchControls');
      if (ctrl) {
        ctrl.innerHTML = `
          <div style="text-align:center;font-size:15px;font-weight:900;color:${aState.res.ok ? '#f5c451' : '#f87171'};margin-bottom:6px;">
            ${aState.res.doubleCrit ? '⚡ 丹雷出世・雙倍極品丹紋！' : aState.res.ok ? '✨ 順利成丹！' : '💨 火候失控炸爐！'}
          </div>
          <div style="font-size:12.5px;text-align:center;color:#e2e8f0;margin-bottom:10px;">${esc(aState.res.msg)}</div>
          <button class="game-btn gold" style="width:100%;" id="btnCloseAlch">收丹完成</button>
        `;
        document.getElementById('btnCloseAlch').onclick = () => {
          const r = aState.res;
          close();
          if (onDone) onDone(r);
        };
      }
    }

    const cv = document.getElementById('alchCanvas');
    const c = cv.getContext('2d');
    let lastT = performance.now();

    const tick = (now) => {
      if (activeMode !== 'alchemy') return;
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;

      if (!aState.settled) {
        aState.temp += (aState.heating ? 46 : -26) * dt + Math.sin(now / 260) * 0.45;
        aState.temp = Math.max(5, Math.min(98, aState.temp));
        aState.totalTime += dt;
        const inZone = aState.temp >= aState.sweetMin && aState.temp <= aState.sweetMax;
        if (inZone) aState.goodTime += dt;
        aState.progress = Math.min(100, (aState.totalTime / 3.2) * 100);

        const needle = document.getElementById('tempNeedle');
        if (needle) needle.style.left = `${aState.temp}%`;
        const cue = document.getElementById('alchHeatCue');
        if (cue) {
          if (aState.temp < aState.sweetMin) { cue.textContent = '❄️ 火候過弱・快按住催動異火！'; cue.style.color = '#38bdf8'; }
          else if (aState.temp > aState.sweetMax) { cue.textContent = '⚠️ 火候過猛・快鬆手降溫！'; cue.style.color = '#f87171'; }
          else { cue.textContent = '✨ 黃金火候・保持住！'; cue.style.color = '#34d399'; }
        }
        const pf = document.getElementById('alchProgFill');
        if (pf) pf.style.width = `${aState.progress}%`;

        if (aState.progress >= 100) {
          aState.settled = true;
          const quality = Math.min(100, Math.round(40 + (aState.goodTime / Math.max(0.1, aState.totalTime)) * 65));
          finishAlchemy(quality);
        }
      }

      // Draw blazing cauldron scene
      const bg = c.createLinearGradient(0, 0, 0, 215);
      bg.addColorStop(0, '#1e0b2e'); bg.addColorStop(1, '#090b12');
      c.fillStyle = bg; c.fillRect(0, 0, 440, 215);

      const flameH = 18 + (aState.temp / 100) * 52;
      const fg = c.createRadialGradient(220, 188, 6, 220, 175, flameH);
      fg.addColorStop(0, '#fff');
      fg.addColorStop(0.4, aState.temp > 82 ? '#ef4444' : aState.temp >= aState.sweetMin ? '#34d399' : '#fb923c');
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = fg; c.beginPath(); c.arc(220, 176, flameH, 0, Math.PI * 2); c.fill();

      // Bronze furnace
      c.fillStyle = '#451a03';
      c.beginPath(); c.ellipse(220, 124, 58, 42, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#f5c451'; c.lineWidth = 2.4; c.stroke();
      c.fillStyle = '#f5c451'; c.font = 'bold 20px serif'; c.textAlign = 'center';
      c.fillText('萬獸鼎', 220, 130);
      c.textAlign = 'left';

      activeRaf = requestAnimationFrame(tick);
    };
    activeRaf = requestAnimationFrame(tick);
  }

  // ===================================================================
  // 5. 模擬內部充值商城 / 100套霓裳換裝商場 / VIP / 十連異火抽卡
  // ===================================================================
  function openShopModal(defaultSub = 'topup') {
    close();
    activeMode = 'shop';
    let sub = defaultSub; // 'topup' | 'wardrobe' | 'gacha' | 'vip'
    let wSlot = 'robe';
    let lastGacha = null;
    const initState = E().getState();
    let previewEq = { ...(initState.equipped || {}) };

    function renderThumbHtml(it, rCol) {
      if (it.thumbImg) {
        const flt = it.hueShift ? `filter:hue-rotate(${it.hueShift}deg) saturate(1.12);` : '';
        return `<div class="wardrobe-thumb" style="border-color:${rCol};"><img src="${it.thumbImg}" alt="${esc(it.name)}" style="${flt}" /></div>`;
      }
      // Intricate glowing SVG Lotus Bagua Array for Foot Auras
      return `
        <div class="wardrobe-thumb aura-thumb" style="border-color:${rCol};background:radial-gradient(circle,${it.c1}44,#07090f 75%);">
          <svg viewBox="0 0 64 64" width="46" height="46">
            <circle cx="32" cy="32" r="26" fill="none" stroke="${it.c1}" stroke-width="2" stroke-dasharray="5 3"/>
            <circle cx="32" cy="32" r="19" fill="none" stroke="${it.c2}" stroke-width="1.8"/>
            <polygon points="32,8 52,44 12,44" fill="none" stroke="${it.c2}" stroke-width="1.5" opacity="0.9"/>
            <polygon points="32,56 52,20 12,20" fill="none" stroke="${it.c1}" stroke-width="1.5" opacity="0.9"/>
            <circle cx="32" cy="32" r="6" fill="${it.c2}" opacity="0.9"/>
          </svg>
        </div>
      `;
    }

    function startWardrobePreviewLoop() {
      if (activeRaf) { cancelAnimationFrame(activeRaf); activeRaf = null; }
      const cv = document.getElementById('wardrobePreviewCanvas');
      if (!cv || sub !== 'wardrobe') return;
      const tick = (now) => {
        if (activeMode !== 'shop' || sub !== 'wardrobe') return;
        if (window.DOUPO_VISUALS && window.DOUPO_VISUALS.renderWardrobePreview) {
          window.DOUPO_VISUALS.renderWardrobePreview(cv, E().getState(), previewEq, now);
        }
        activeRaf = requestAnimationFrame(tick);
      };
      activeRaf = requestAnimationFrame(tick);
    }

    function renderShop() {
      const s = E().getState();
      const vip = E().getVipInfo(s);
      const nextVip = Q().VIP_LEVELS.find(v => v.exp > s.vipExp);
      const allOutfits = window.DOUPO_WARDROBE ? window.DOUPO_WARDROBE.ITEMS : [];
      const wItems = allOutfits.filter(x => x.slot === wSlot);
      const isTryingNew = ['robe','head','weapon','back','aura'].some(k => (previewEq[k] || '') !== ((s.equipped && s.equipped[k]) || ''));
      const findNm = (id) => (allOutfits.find(x => x.id === id)?.name || '無');

      overlayEl.classList.add('open');
      overlayEl.innerHTML = `
        <div class="cinematic-box" style="max-height:88vh;overflow-y:auto;">
          <div style="padding:12px 14px;background:linear-gradient(135deg,#2b153d,#1a1026);border-bottom:1px solid var(--border);">
            <div class="sec-head" style="margin-bottom:6px;">
              <div class="sec-title" style="color:var(--gold);font-size:15px;">💎 仙玉商場・100套換裝 & 異火祈願</div>
              <button class="icon-btn" id="btnCloseShop">✕ 關閉</button>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;flex-wrap:wrap;gap:6px;">
              <span class="badge gold">${vip.title} (累充 ¥${s.totalRmb})</span>
              <span data-shop-bal style="font-family:var(--mono);color:#38bdf8;font-weight:800;">💰${s.gold.toLocaleString()}｜💎${s.xianyu.toLocaleString()}</span>
            </div>
            <div style="font-size:11px;color:#94a3b8;margin-top:5px;">
              ※ 本商城為<strong>純虛擬免費體驗</strong>，絕不扣除真實費用；換裝買完立刻實時穿戴於無框角色身上！
            </div>
          </div>

          <div style="padding:10px 12px;">
            <div class="subtabs" style="margin-bottom:10px;">
              <button class="subtab-btn ${sub === 'topup' ? 'active' : ''}" data-ssub="topup">💎 儲值</button>
              <button class="subtab-btn ${sub === 'wardrobe' ? 'active' : ''}" data-ssub="wardrobe">👗 換裝(100)</button>
              <button class="subtab-btn ${sub === 'gacha' ? 'active' : ''}" data-ssub="gacha">🔮 尋寶閣</button>
              <button class="subtab-btn ${sub === 'vip' ? 'active' : ''}" data-ssub="vip">👑 VIP基金</button>
            </div>

            ${sub === 'wardrobe' ? `
              <!-- 實時 60fps 全身換裝試穿預覽舞台 -->
              <div class="wardrobe-stage-wrap">
                <canvas id="wardrobePreviewCanvas" width="420" height="224" style="width:100%;height:224px;display:block;"></canvas>
                <div class="wardrobe-stage-top">
                  <span class="badge gold">✨ 即時試穿預覽（5圖層立繪疊加）</span>
                  ${isTryingNew ? '<button class="icon-btn" id="btnResetPreview" style="border-color:var(--cyan);color:var(--cyan);">🔄 還原已穿戴</button>' : '<span class="badge jade">✓ 當前穿戴外觀</span>'}
                </div>
                <div class="wardrobe-slot-strip">
                  <span>袍:${esc(findNm(previewEq.robe).slice(0,5))}</span>
                  <span>冠:${esc(findNm(previewEq.head).slice(0,4))}</span>
                  <span>兵:${esc(findNm(previewEq.weapon).slice(0,5))}</span>
                  <span>翼:${esc(findNm(previewEq.back).slice(0,4))}</span>
                  <span>陣:${esc(findNm(previewEq.aura).slice(0,4))}</span>
                </div>
              </div>

              <div class="panel-card gold-border" style="margin-bottom:8px;padding:8px 10px;">
                <div style="font-size:11px;color:#34d399;margin-bottom:6px;">
                  ✨ 點擊任意立繪卡片可<strong>立即在上方試穿預覽</strong>；已解鎖外觀自動生效永久收集戰力（外觀與數值分離）！
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:4px;">
                  ${window.DOUPO_WARDROBE.SLOTS.map(sl => `
                    <button class="icon-btn" style="${wSlot === sl.id ? 'border-color:var(--gold);color:var(--gold);' : ''}" data-wslot="${sl.id}">${sl.name}(${sl.count})</button>
                  `).join('')}
                </div>
              </div>

              <div class="wardrobe-grid">
                ${wItems.map(it => {
                  const owned = s.ownedOutfits.includes(it.id);
                  const equipped = s.equipped && s.equipped[it.slot] === it.id;
                  const previewing = previewEq[it.slot] === it.id;
                  const rCol = it.rarity === 'UR' ? '#f5c451' : it.rarity === 'SSR' ? '#c084fc' : it.rarity === 'SR' ? '#38bdf8' : '#94a3b8';
                  return `
                    <div class="wardrobe-card ${previewing ? 'previewing' : ''} ${equipped ? 'equipped' : ''}" data-wpreview="${it.id}">
                      <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;">
                        ${renderThumbHtml(it, rCol)}
                        <div style="min-width:0;flex:1;">
                          <div style="display:flex;align-items:center;justify-content:space-between;gap:3px;">
                            <span class="badge" style="color:${rCol};border-color:${rCol};font-size:9.5px;padding:0 4px;">${it.rarity}</span>
                            ${previewing && !equipped ? '<span style="font-size:9.5px;color:var(--cyan);font-weight:800;">👁️試穿中</span>' : ''}
                          </div>
                          <div style="font-size:11.5px;font-weight:800;color:${rCol};margin-top:2px;line-height:1.25;">${esc(it.name)}</div>
                          <div style="font-size:10px;color:var(--muted);font-family:var(--mono);margin-top:2px;">戰+${it.power.toLocaleString()} · 速+${Math.round(it.cult * 100)}%</div>
                        </div>
                      </div>
                      <button class="game-btn ${equipped ? 'jade' : owned ? '' : 'gold'}" style="width:100%;padding:4px 6px;font-size:11px;" data-outfit="${it.id}" ${equipped ? 'disabled' : ''}>
                        ${equipped ? '✓ 穿戴中' : owned ? '立即換上' : (it.xianyu ? `💎${it.xianyu} 購買並穿戴` : `💰${it.gold} 購買並穿戴`)}
                      </button>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : sub === 'topup' ? `
              <!-- 6元絕世首充禮包（展示古薰兒立繪！） -->
              <div class="panel-card gold-border" style="display:flex;gap:10px;align-items:center;background:linear-gradient(135deg,rgba(245,196,81,0.16),rgba(16,185,129,0.12));margin-bottom:10px;">
                <img src="assets/xuner_cg.jpg" alt="古薰兒" style="width:68px;height:96px;object-fit:cover;border-radius:10px;border:1.5px solid var(--gold);flex-shrink:0;" />
                <div style="flex:1;min-width:0;">
                  <div style="font-weight:900;color:var(--gold);font-size:13.5px;">🌸 6元首充・古薰兒神女守護禮</div>
                  <div style="font-size:11.5px;color:#dbe4f3;margin:3px 0 7px;">立得古薰兒好感+25、異火殘圖×2、聚氣散×3、護脈丹×2、3888金幣！</div>
                  <button class="game-btn ${s.firstChargeClaimed ? '' : 'gold'}" style="width:100%;padding:6px;" id="btnClaimFirst" ${s.firstChargeClaimed ? 'disabled' : ''}>
                    ${s.firstChargeClaimed ? '✓ 已領取首充豪禮' : s.totalRmb >= 6 ? '🎁 立即領取首充大禮包！' : '任意儲值 ≥ ¥6 即可領取'}
                  </button>
                </div>
              </div>

              <div class="btn-grid-2" style="gap:8px;">
                ${Q().TOPUP_PACKS.map(p => {
                  const isDbl = !s.topupDoubleUsed.includes(p.id);
                  return `
                    <div class="panel-card" style="padding:9px;text-align:center;border-color:${p.rmb >= 328 ? 'rgba(245,196,81,0.5)' : 'var(--border-soft)'};">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                        <span class="badge ${isDbl ? 'flame' : 'cyan'}" style="font-size:10px;">${isDbl ? '首充雙倍!' : p.tag}</span>
                        <span style="font-size:10.5px;color:var(--muted);">VIP+${p.vipExp}</span>
                      </div>
                      <div style="font-size:13px;font-weight:800;margin-bottom:2px;">${p.title}</div>
                      <div style="font-size:15px;font-weight:900;color:#38bdf8;font-family:var(--mono);margin-bottom:7px;">
                        💎 ${p.xianyu}${isDbl ? `+${p.bonusFirst}` : ''}
                      </div>
                      <button class="game-btn gold" style="width:100%;padding:6px;" data-topup="${p.id}">¥${p.rmb} 模擬儲值</button>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : sub === 'gacha' ? `
              <div id="gachaHostContainer"></div>
            ` : `
              <div class="panel-card gold-border" style="margin-bottom:9px;">
                <div class="sec-head">
                  <div class="sec-title" style="color:var(--gold);">👑 ${vip.title}</div>
                  <span class="badge cyan">修煉 +${Math.round(vip.cultBonus * 100)}%</span>
                </div>
                <div style="font-size:12px;color:var(--muted);margin-bottom:8px;">
                  ${nextVip ? `距離 ${nextVip.title} 還需 VIP經驗 ${nextVip.exp - s.vipExp}` : '已達滿級大千至尊！'}｜每日免費領 ${vip.dailyXianyu} 仙玉${s.monthCardDays > 0 ? ` ＋月卡 120 仙玉 (剩${s.monthCardDays}日)` : ''}
                </div>
                <div class="btn-grid-2">
                  <button class="game-btn jade" id="btnDailyVip">🎁 領取今日 VIP 俸祿</button>
                  <button class="game-btn purple" id="btnBuyMonth" ${s.monthCardDays > 0 ? 'disabled' : ''}>${s.monthCardDays > 0 ? `月卡生效中(${s.monthCardDays}日)` : '¥30 開通至尊月卡'}</button>
                </div>
              </div>

              <div class="panel-card">
                <div class="sec-head">
                  <div class="sec-title">📈 鬥帝境界成長基金 (12倍返利)</div>
                  <button class="game-btn gold" style="padding:4px 9px;font-size:11.5px;" id="btnBuyFund" ${s.growthFundBought ? 'disabled' : ''}>
                    ${s.growthFundBought ? '✓ 已開通' : '¥98 開通返利'}
                  </button>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                  ${[1, 2, 3, 4, 5, 6, 7, 8].map(rid => {
                    const rName = L().REALMS[rid].name;
                    const claimed = s.growthFundClaimed.includes(rid);
                    const canClaim = s.growthFundBought && s.realm >= rid && !claimed;
                    return `
                      <button class="game-btn ${canClaim ? 'gold' : ''}" style="padding:6px;font-size:11.5px;" data-fund="${rid}" ${canClaim ? '' : 'disabled'}>
                        ${rName}: ${claimed ? '✓已領' : `領💎${rid * 350 + 250}`}
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            `}
          </div>
        </div>
      `;

      document.getElementById('btnCloseShop').onclick = close;
      overlayEl.querySelectorAll('[data-ssub]').forEach(b => {
        b.onclick = () => {
          sub = b.dataset.ssub;
          if (sub !== 'wardrobe' && activeRaf) { cancelAnimationFrame(activeRaf); activeRaf = null; }
          if (sub !== 'gacha' && window.DOUPO_GACHA_UI) window.DOUPO_GACHA_UI.unmount();
          renderShop();
        };
      });
      overlayEl.querySelectorAll('[data-wslot]').forEach(b => {
        b.onclick = () => { wSlot = b.dataset.wslot; renderShop(); };
      });
      const btnResetPrev = document.getElementById('btnResetPreview');
      if (btnResetPrev) {
        btnResetPrev.onclick = () => {
          previewEq = { ...(E().getState().equipped || {}) };
          renderShop();
        };
      }
      overlayEl.querySelectorAll('[data-wpreview]').forEach(card => {
        card.onclick = (ev) => {
          if (ev.target.closest('[data-outfit]')) return;
          const it = allOutfits.find(x => x.id === card.dataset.wpreview);
          if (!it) return;
          previewEq[it.slot] = it.id;
          if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('qi');
          renderShop();
        };
      });
      overlayEl.querySelectorAll('[data-outfit]').forEach(b => {
        b.onclick = (ev) => {
          ev.stopPropagation();
          const res = E().buyOutfit(b.dataset.outfit);
          if (res.ok) {
            const it = allOutfits.find(x => x.id === b.dataset.outfit);
            if (it) previewEq[it.slot] = it.id;
            if (window.DOUPO_AUDIO) window.DOUPO_AUDIO.playSFX('gacha');
          }
          onToast(res.msg);
          renderShop();
        };
      });
      if (sub === 'wardrobe') startWardrobePreviewLoop();
      if (sub === 'gacha' && window.DOUPO_GACHA_UI) {
        const gHost = document.getElementById('gachaHostContainer');
        if (gHost) {
          window.DOUPO_GACHA_UI.mount(gHost, {
            onToast,
            onStateChange: () => {
              const cur = E().getState();
              const hdrBal = overlayEl.querySelector('[data-shop-bal]');
              if (hdrBal) hdrBal.textContent = `💰${cur.gold.toLocaleString()}｜💎${cur.xianyu.toLocaleString()}`;
            },
            onGotoTopup: () => {
              window.DOUPO_GACHA_UI.unmount();
              sub = 'topup';
              renderShop();
            }
          });
        }
      }
      const btnFC = document.getElementById('btnClaimFirst');
      if (btnFC) btnFC.onclick = () => { onToast(E().claimFirstCharge().msg); renderShop(); };
      overlayEl.querySelectorAll('[data-topup]').forEach(b => {
        b.onclick = () => { onToast(E().simulateTopUp(b.dataset.topup).msg); renderShop(); };
      });
      overlayEl.querySelectorAll('[data-gacha]').forEach(b => {
        b.onclick = () => {
          const res = E().rollGacha(Number(b.dataset.gacha));
          if (res.ok) lastGacha = res.results;
          onToast(res.msg);
          renderShop();
        };
      });
      const btnDV = document.getElementById('btnDailyVip');
      if (btnDV) btnDV.onclick = () => { onToast(E().claimDailyVip().msg); renderShop(); };
      const btnBM = document.getElementById('btnBuyMonth');
      if (btnBM) btnBM.onclick = () => { onToast(E().buyMonthCard().msg); renderShop(); };
      const btnBF = document.getElementById('btnBuyFund');
      if (btnBF) btnBF.onclick = () => { onToast(E().buyGrowthFund().msg); renderShop(); };
      overlayEl.querySelectorAll('[data-fund]').forEach(b => {
        b.onclick = () => { onToast(E().claimGrowthFund(Number(b.dataset.fund)).msg); renderShop(); };
      });
    }

    renderShop();
  }

  function openGachaModal() {
    openShopModal('gacha');
  }

  return { init, close, openChapterTransition, openStoryTheater, openBattleArena, openTribulationModal, openAlchemyMinigame, openShopModal, openGachaModal };
})();
