/* =====================================================================
   鬥破：一念分歧錄 — 60fps 無卡牌框・高精 3D 國風角色建模＋換裝光效＋靈寵引擎
   ===================================================================== */
window.DOUPO_VISUALS = (() => {
  const W = 440;
  const H = 236;

  let canvas = null;
  let ctx = null;
  let currentTab = 'cultivate';
  let currentSub = '';
  let rafId = null;

  // High-res unified Gu Xun'er 3D donghua character models & grand CG backdrops
  // 【素材替換接口】可直接將下方任意路徑改為外部 PNG/JPG 圖片 URL，系統會自動預載並套用！
  const CUSTOM_ASSET_URLS = {
    portraits: {
      xiaoyan:        'assets/char_xiaoyan.jpg',
      robe_alchemist: 'assets/robe_alchemist.jpg',
      robe_azure:     'assets/robe_azure.jpg',
      xuner:          'assets/xuner_cg.jpg',
      medusa:         'assets/char_medusa.jpg',
      yixian:         'assets/char_yixian.jpg',
      yunyun:         'assets/char_yunyun.jpg',
      yaolao:         'assets/char_yaolao.jpg',
      yafei:          'assets/char_yafei.jpg'
    },
    weapons: {
      eq_ruler: 'assets/eq_ruler.jpg'
    },
    wings: {
      eq_wings: 'assets/eq_wings.jpg'
    },
    crowns: {
      eq_crown: 'assets/eq_crown.jpg'
    },
    backgrounds: {
      // 可為 6 大境界地域填入專屬背景圖 URL（留空則使用 60fps 動態玄幻繪製背景）
      wutan: '',
      beast: '',
      desert: '',
      yunlan: '',
      jianan: '',
      zhongzhou: ''
    },
    // ★ 三層景深透明 PNG 替換接口（遠景／中景／前景霧氣；留空則由高效能 Canvas 動態繪製）
    parallaxLayers: {
      far: '',   // 例：'assets/bg_far_sky.png'（0.25x 視差位移）
      mid: '',   // 例：'assets/bg_mid_sect.png'（0.65x 視差位移）
      fore: ''   // 例：'assets/bg_fore_mist.png'（1.25x 前景遮罩位移）
    },
    // ★ 透明背景 PNG 分層 / Spine / Live2D 角色外部替換接口
    characterRig: {
      bodyPng: '',    // 透明底角色素體 PNG
      weaponPng: '',  // 透明底背後武器 PNG
      wingsPng: '',   // 透明底鬥氣化翼 PNG
      adapter: null   // 可注入自訂 Spine / Live2D render(ctx, x, y, w, h, now, state) 函式
    }
  };

  const IMG_SRCS = {
    ...CUSTOM_ASSET_URLS.portraits,
    eq_ruler:  CUSTOM_ASSET_URLS.weapons.eq_ruler,
    eq_wings:  CUSTOM_ASSET_URLS.wings.eq_wings,
    eq_crown:  CUSTOM_ASSET_URLS.crowns.eq_crown,
    cg_wutan:  'assets/cg_wutan_oath.jpg',
    cg_desert: 'assets/cg_desert_flame.jpg',
    cg_dual:   'assets/cg_dual_emperor.jpg'
  };

  // Lightweight region ambient particles (28 particles, zero perf impact)
  const regionParticles = Array.from({ length: 28 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 1.1 + Math.random() * 2.2,
    sp: 0.25 + Math.random() * 0.65,
    ph: Math.random() * Math.PI * 2
  }));

  const IMGS = {};
  const FEATHERED = {}; // Cached frameless soft-feathered character sprites (ZERO card edges!)

  function buildFeatheredSprite(key, img) {
    const sw = 220;
    const sh = 330;
    const oc = document.createElement('canvas');
    oc.width = sw;
    oc.height = sh;
    const octx = oc.getContext('2d');

    // Cover-fit portrait centered smoothly on character silhouette
    const scale = Math.max(sw / img.naturalWidth, sh / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    octx.drawImage(img, (sw - dw) / 2, (sh - dh) * 0.25, dw, dh);

    // Apply silky elliptical radial feather mask so dark borders dissolve seamlessly into ANY scene!
    octx.globalCompositeOperation = 'destination-in';
    octx.save();
    octx.translate(sw / 2, sh * 0.48);
    octx.scale(1, sh / sw);
    const mask = octx.createRadialGradient(0, 0, sw * 0.22, 0, 0, sw * 0.50);
    mask.addColorStop(0.00, 'rgba(0,0,0,1)');
    mask.addColorStop(0.62, 'rgba(0,0,0,0.96)');
    mask.addColorStop(0.84, 'rgba(0,0,0,0.48)');
    mask.addColorStop(1.00, 'rgba(0,0,0,0)');
    octx.fillStyle = mask;
    octx.beginPath();
    octx.arc(0, 0, sw * 0.50, 0, Math.PI * 2);
    octx.fill();
    octx.restore();
    octx.globalCompositeOperation = 'source-over';

    FEATHERED[key] = oc;
  }

  Object.entries(IMG_SRCS).forEach(([k, src]) => {
    const im = new Image();
    im.onload = () => {
      if (!k.startsWith('cg_') && !k.startsWith('eq_')) buildFeatheredSprite(k, im);
    };
    im.src = src;
    IMGS[k] = im;
  });

  const particles = [];
  const floatTexts = [];
  const auctionBubbles = [];
  const plazaWalkers = [];
  const shockwaves = []; // Expanding Qi / Breakthrough shockwave rings
  let screenShake = 0;
  let thunderFlash = 0;
  let furnaceState = { mode: 'idle', timer: 0 };
  let auctionHammer = 0;

  // Interactive 3-Layer Micro-Parallax State (Mouse + Mobile Gyro + Smooth Idle Drift)
  const parallax = { tx: 0, ty: 0, x: 0, y: 0, bound: false };
  // Protagonist Behavioral Feedback Animation State (charge glow / recoil hit-flash)
  const heroAction = { chargeGlow: 0, hitFlash: 0, recoilX: 0 };
  // Lightweight 3D orbital spirit particles (12 motes alternating behind & in front of character)
  const orbitMotes = Array.from({ length: 12 }, (_, i) => ({
    angle: (i / 12) * Math.PI * 2,
    yOff: -55 + (i % 5) * 26,
    rx: 56 + (i % 3) * 14,
    ry: 13 + (i % 2) * 5,
    sp: (i % 2 === 0 ? 1 : -1) * (0.0011 + (i % 4) * 0.00025),
    r: 1.8 + (i % 3) * 0.85
  }));

  function bindParallaxInputs() {
    if (parallax.bound) return;
    parallax.bound = true;
    window.addEventListener('pointermove', (ev) => {
      const nx = (ev.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (ev.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      parallax.tx = Math.max(-1, Math.min(1, nx));
      parallax.ty = Math.max(-1, Math.min(1, ny));
    }, { passive: true });
    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', (ev) => {
        if (typeof ev.gamma === 'number' && typeof ev.beta === 'number') {
          parallax.tx = Math.max(-1, Math.min(1, ev.gamma / 30));
          parallax.ty = Math.max(-1, Math.min(1, (ev.beta - 45) / 30));
        }
      }, { passive: true });
    }
  }

  function init(canvasEl) {
    canvas = canvasEl;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!plazaWalkers.length) {
      const charKeys = ['xiaoyan', 'xuner', 'medusa', 'yixian', 'yunyun', 'yaolao', 'yafei'];
      for (let i = 0; i < 10; i++) {
        plazaWalkers.push({
          x: 42 + Math.random() * (W - 84),
          y: 124 + Math.random() * 68,
          vx: (Math.random() - 0.5) * 0.42,
          vy: (Math.random() - 0.5) * 0.14,
          botIdx: i * 11,
          charKey: charKeys[i % charKeys.length],
          bubble: '',
          bubbleT: 0
        });
      }
    }

    if (!rafId) {
      bindParallaxInputs();
      const loop = (now) => { render(now); rafId = requestAnimationFrame(loop); };
      rafId = requestAnimationFrame(loop);
    }
  }

  function setContext(tab, sub) {
    currentTab = tab;
    currentSub = sub || '';
  }

  function triggerFX(type, payload = {}) {
    if (type === 'cultivate') {
      heroAction.chargeGlow = 1.0;
      shockwaves.push({ x: W * 0.5, y: 122, r: 16, maxR: 112, col: '#f5c451', life: 1.0 });
      const cols = ['#f5c451', '#fb7138', '#38bdf8', '#34d399'];
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 70 + Math.random() * 110;
        particles.push({
          kind: 'converge',
          x: W * 0.5 + Math.cos(ang) * dist,
          y: 122 + Math.sin(ang) * (dist * 0.65),
          tx: W * 0.5, ty: 122,
          r: 2 + Math.random() * 2.5,
          col: cols[i % cols.length],
          life: 1.0, decay: 0.032 + Math.random() * 0.02
        });
      }
      if (payload.text) {
        floatTexts.push({ x: W * 0.5 + (Math.random() - 0.5) * 44, y: 66, text: payload.text, col: '#fde68a', life: 1.0 });
      }
    } else if (type === 'hit') {
      heroAction.hitFlash = 1.0;
      heroAction.recoilX = -14;
      screenShake = 8;
    } else if (type === 'breakthrough') {
      heroAction.chargeGlow = 1.3;
      shockwaves.push({ x: W * 0.5, y: 122, r: 12, maxR: 155, col: payload.ok ? '#fef08a' : '#f87171', life: 1.0 });
      if (!payload.ok) { heroAction.hitFlash = 1.0; heroAction.recoilX = -12; }
      screenShake = payload.ok ? 12 : 8;
      thunderFlash = payload.ok ? 1.0 : 0.65;
      const col = payload.ok ? '#f5c451' : '#f87171';
      for (let i = 0; i < 42; i++) {
        const ang = (i / 42) * Math.PI * 2;
        const sp = 1.6 + Math.random() * 3.8;
        particles.push({ kind: 'burst', x: W * 0.5, y: 122, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 0.8, r: 2.5 + Math.random() * 3, col, life: 1.0, decay: 0.02 });
      }
      floatTexts.push({ x: W * 0.5, y: 54, text: payload.ok ? '⚡ 渡劫突破成功！⚡' : '💥 經脈反噬！', col, life: 1.3 });
    } else if (type === 'calm') {
      for (let i = 0; i < 20; i++) {
        particles.push({ kind: 'burst', x: W * 0.5 + (Math.random() - 0.5) * 60, y: 150, vx: (Math.random() - 0.5) * 0.8, vy: -1.4 - Math.random() * 1.4, r: 2.5 + Math.random() * 2, col: '#34d399', life: 1.0, decay: 0.022 });
      }
      floatTexts.push({ x: W * 0.5, y: 72, text: '🧘 道心澄明', col: '#34d399', life: 1.0 });
    } else if (type === 'craft') {
      furnaceState = { mode: payload.ok ? 'success' : 'fail', timer: 70 };
      if (payload.ok) thunderFlash = 0.7;
      screenShake = payload.ok ? 6 : 10;
      for (let i = 0; i < 28; i++) {
        particles.push({
          kind: 'burst', x: W * 0.5, y: 112,
          vx: (Math.random() - 0.5) * 4.2, vy: -1.5 - Math.random() * 3.2,
          r: payload.ok ? 3 : 5 + Math.random() * 5,
          col: payload.ok ? (i % 2 ? '#f5c451' : '#c084fc') : '#475569',
          life: 1.0, decay: 0.02
        });
      }
      floatTexts.push({ x: W * 0.5, y: 56, text: payload.ok ? '✨ 丹雷成丹！' : '💨 控火失誤炸爐！', col: payload.ok ? '#fde68a' : '#f87171', life: 1.2 });
    } else if (type === 'auction_bid') {
      auctionHammer = 1.0;
      const seatX = payload.isPlayer ? W * 0.36 : (55 + Math.random() * (W - 140));
      auctionBubbles.push({ x: seatX, y: 178, who: payload.who || '貴賓', text: payload.text || '舉牌加價！', isPlayer: Boolean(payload.isPlayer), life: 1.0 });
      if (auctionBubbles.length > 4) auctionBubbles.shift();
    } else if (type === 'chat_bubble' && payload.text) {
      const w = plazaWalkers[Math.floor(Math.random() * plazaWalkers.length)];
      if (w) { w.bubble = payload.text.slice(0, 14) + (payload.text.length > 14 ? '…' : ''); w.bubbleT = 160; }
    }
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function drawFlameLotus(c, x, y, r, color, t) {
    const flick = 1 + Math.sin(t / 110) * 0.14;
    c.save();
    c.translate(x, y);
    const g = c.createRadialGradient(0, 0, 1, 0, 0, r * 2.3);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 2.3 * flick, 0, Math.PI * 2); c.fill();
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, -r * 1.45 * flick);
    c.quadraticCurveTo(r, 0, 0, r * 0.9);
    c.quadraticCurveTo(-r, 0, 0, -r * 1.45 * flick);
    c.fill();
    c.restore();
  }

  function drawMagicCircle(c, cx, cy, rx, ry, rot, col1, col2) {
    c.save();
    c.translate(cx, cy);
    c.scale(1, ry / rx);
    c.rotate(rot);
    const g = c.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
    g.addColorStop(0, col1 + '55'); g.addColorStop(0.7, (col2 || col1) + '1c'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill();
    c.strokeStyle = col1 + 'dd'; c.lineWidth = 1.6;
    c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(0, 0, rx * 0.72, 0, Math.PI * 2); c.stroke();
    for (let k = 0; k < 6; k++) {
      const a1 = (k / 6) * Math.PI * 2, a2 = ((k + 2) / 6) * Math.PI * 2;
      c.beginPath();
      c.moveTo(Math.cos(a1) * rx * 0.94, Math.sin(a1) * rx * 0.94);
      c.lineTo(Math.cos(a2) * rx * 0.94, Math.sin(a2) * rx * 0.94);
      c.stroke();
    }
    c.restore();
  }

  function getLookFromEquipped(s, customEq = null) {
    const items = window.DOUPO_WARDROBE ? window.DOUPO_WARDROBE.ITEMS : [];
    const eq = customEq || (s && s.equipped) || {};
    const find = (id) => items.find(x => x.id === id);
    const robe   = find(eq.robe)   || { id: 'r_01', c1: '#161f33', c2: '#f5c451', modelKey: 'xiaoyan', hueShift: 0 };
    const head   = find(eq.head)   || { id: 'h_01', c1: '#475569', c2: '#cbd5e1', hueShift: 0 };
    const weapon = find(eq.weapon) || { id: 'w_01', c1: '#1e293b', c2: '#fb7138', hueShift: 0 };
    const back   = find(eq.back)   || (s && s.realm >= 4 && !customEq ? { id: 'b_02', c1: '#7e22ce', c2: '#c084fc', style: 'wings', hueShift: -85 } : null);
    const aura   = find(eq.aura)   || { id: 'a_01', c1: '#f5c451', c2: '#fde68a', hueShift: 0 };
    return { robe, head, weapon, back, aura };
  }

  function getPlayerLook(s) {
    return getLookFromEquipped(s, null);
  }

  // ===================================================================
  // 嚴格 5 圖層由下到上疊加渲染引擎（保留高精無框 3D 國風建模，零卡牌框！）
  // Layer 1: [異火環繞光環]
  // Layer 2: [鬥氣化翼（紫雲翼/骨翼/火翼）]
  // Layer 3: [角色素體]（高精 3D 羽化無框立繪）
  // Layer 4: [服飾（黑袍/煉藥師長袍/蕭家勁裝流光絲帶與頭飾）]
  // Layer 5: [背後武器（玄重尺/古劍）]
  // ===================================================================
  function drawSeamlessModel(c, imgKey, x, y, w, h, now, opts = {}) {
    const {
      robe = null,
      head = null,
      weapon = null,
      back = null,
      aura = null,
      flames = [],
      label = '',
      alpha = 1,
      bobAmp = 3.4,
      phase = 0,
      flip = false,
      tint = null
    } = opts;

    const bob = Math.sin(now / 450 + phase) * bobAmp;
    const breathY = 1 + Math.sin(now / 720 + phase) * 0.015; // Natural chest breathing expansion
    const breathX = 1 - Math.sin(now / 720 + phase) * 0.008;
    const sway = Math.sin(now / 540 + phase) * 5;
    const isHero = Boolean(opts.isHero);
    const drawX = x + (isHero ? heroAction.recoilX : 0);

    c.save();
    c.globalAlpha = alpha;

    // ─── LAYER 0: [地面光影投射]（隨境界／異火變化之立體地面投影）───
    const floorGlowCol = flames.length && window.DOUPO_LORE
      ? (window.DOUPO_LORE.FLAMES.find(f => f.id === flames[0])?.color || (robe ? robe.c2 : '#f5c451'))
      : (robe ? robe.c2 : (tint || '#f5c451'));
    c.save();
    const shGrad = c.createRadialGradient(drawX, y + h * 0.45, 4, drawX, y + h * 0.45, w * 0.58);
    shGrad.addColorStop(0, 'rgba(0,0,0,0.68)');
    shGrad.addColorStop(0.55, floorGlowCol + '36');
    shGrad.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = shGrad;
    c.beginPath(); c.ellipse(drawX, y + h * 0.45, w * 0.58, 13, 0, 0, Math.PI * 2); c.fill();
    c.restore();

    // ─── LAYER 1: [異火環繞光環 + 3D 後層軌道粒子] ───
    if (aura) {
      drawMagicCircle(c, drawX, y + h * 0.44, w * 0.66, 14, now / 1800, aura.c1, aura.c2);
    }
    const glowCol = floorGlowCol;
    const chargeBoost = isHero && heroAction.chargeGlow > 0.02 ? heroAction.chargeGlow : 0;
    const bgAura = c.createRadialGradient(drawX, y + bob, w * 0.08, drawX, y + bob, Math.max(w, h) * (0.58 + chargeBoost * 0.22));
    bgAura.addColorStop(0, glowCol + (chargeBoost > 0.1 ? '99' : '60'));
    bgAura.addColorStop(0.6, (aura ? aura.c1 : glowCol) + '22');
    bgAura.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = bgAura;
    c.beginPath(); c.arc(drawX, y + bob, Math.max(w, h) * (0.58 + chargeBoost * 0.22), 0, Math.PI * 2); c.fill();

    // Back-side 3D orbiting spirit particles (behind hero body!)
    if (isHero) {
      orbitMotes.forEach(m => {
        const ang = m.angle + now * m.sp;
        if (Math.sin(ang) < 0) {
          const px = drawX + Math.cos(ang) * m.rx;
          const py = y + m.yOff + Math.sin(ang) * m.ry + bob * 0.5;
          c.save();
          c.globalAlpha = 0.42;
          c.fillStyle = floorGlowCol;
          c.beginPath(); c.arc(px, py, m.r * 0.72, 0, Math.PI * 2); c.fill();
          c.restore();
        }
      });
    }

    // Orbiting Heavenly Flame ring (back-side arcs rendered under wings & body)
    if (flames && flames.length > 0) {
      flames.forEach((fid, idx) => {
        const fObj = window.DOUPO_LORE.FLAMES.find(f => f.id === fid);
        if (!fObj) return;
        const ang = now / 860 + (idx / flames.length) * Math.PI * 2;
        if (Math.sin(ang) < 0) {
          drawFlameLotus(c, drawX + Math.cos(ang) * (w * 0.55), y + bob + Math.sin(ang) * (h * 0.22), 7.2, fObj.color, now + idx * 260);
        }
      });
    }

    // ─── LAYER 2: [鬥氣化翼（獨立懸浮節奏 ＋ 流光殘影）] ───
    if (back) {
      const wingBob = Math.sin(now / 360 + phase + 0.8) * (bobAmp * 1.45);
      c.save();
      c.translate(drawX, y - h * 0.10 + wingBob);
      const wingImg = IMGS.eq_wings;
      if (wingImg && wingImg.complete && wingImg.naturalWidth > 0) {
        const wingScaleX = 1 + Math.sin(now / 260) * 0.065;
        const wingScaleY = 1 - Math.sin(now / 260) * 0.035;
        const ww = w * 1.95;
        const wh = w * 1.65;
        // Subtle luminous afterimage ghost of wings
        c.save();
        c.globalAlpha = 0.24;
        c.scale(wingScaleX * 1.05, wingScaleY * 1.03);
        c.globalCompositeOperation = 'screen';
        if (back.hueShift) c.filter = `hue-rotate(${back.hueShift}deg) blur(2px)`;
        c.drawImage(wingImg, -ww / 2, -wh * 0.56 + 3, ww, wh);
        c.restore();
        // Main crisp wings
        c.save();
        c.scale(wingScaleX, wingScaleY);
        c.globalCompositeOperation = 'screen';
        if (back.hueShift) c.filter = `hue-rotate(${back.hueShift}deg) saturate(1.18) brightness(1.08)`;
        c.drawImage(wingImg, -ww / 2, -wh * 0.56, ww, wh);
        c.restore();
      }
      if (back.style === 'dragon_halo') {
        const hg = c.createRadialGradient(0, -10, 10, 0, -10, w * 0.72);
        hg.addColorStop(0, back.c1 + '66'); hg.addColorStop(0.55, back.c2 + '28'); hg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = hg; c.beginPath(); c.arc(0, -10, w * 0.72, 0, Math.PI * 2); c.fill();
        [-1, 1].forEach(side => {
          c.strokeStyle = back.c1; c.lineWidth = 2.6;
          c.beginPath(); c.arc(0, -4, w * 0.54, side > 0 ? -1.1 : Math.PI - 0.6, side > 0 ? 0.6 : Math.PI + 1.1); c.stroke();
          drawFlameLotus(c, side * w * 0.46, -26 + Math.sin(now / 260) * 3, 6.2, back.c1, now + side * 300);
        });
      } else if (back.style === 'halo') {
        c.rotate(now / 1500);
        c.strokeStyle = back.c1; c.lineWidth = 2.2; c.beginPath(); c.arc(0, 0, w * 0.48, 0, Math.PI * 2); c.stroke();
        c.setLineDash([7, 5]); c.strokeStyle = back.c2; c.beginPath(); c.arc(0, 0, w * 0.56, 0, Math.PI * 2); c.stroke();
        c.setLineDash([]);
      }
      c.restore();
    }

    // ─── LAYER 3: [角色素體＋自然呼吸微動]（支援外部 Spine / Live2D Adapter 優先接管）───
    const resolvedKey = (imgKey === 'xiaoyan' && robe && robe.modelKey && FEATHERED[robe.modelKey])
      ? robe.modelKey
      : imgKey;
    const sprite = FEATHERED[resolvedKey] || FEATHERED[imgKey];
    c.save();
    c.translate(drawX, y + bob);
    c.scale((flip ? -1 : 1) * breathX, breathY);
    if (isHero && CUSTOM_ASSET_URLS.characterRig.adapter) {
      CUSTOM_ASSET_URLS.characterRig.adapter(c, 0, 0, w, h, now);
    } else if (sprite) {
      if (isHero && heroAction.hitFlash > 0.05) {
        c.filter = `sepia(0.8) hue-rotate(-50deg) saturate(3) brightness(${(1 + heroAction.hitFlash * 0.4).toFixed(2)})`;
      } else if (chargeBoost > 0.08) {
        c.filter = `brightness(${(1 + chargeBoost * 0.25).toFixed(2)}) drop-shadow(0 0 8px ${floorGlowCol})`;
      }
      c.drawImage(sprite, -w / 2, -h / 2, w, h);
    } else {
      const raw = IMGS[resolvedKey] || IMGS[imgKey];
      if (raw && raw.complete && raw.naturalWidth > 0) {
        c.drawImage(raw, -w / 2, -h / 2, w, h);
      }
    }
    c.restore();

    // ─── LAYER 4: [服飾流光絲帶 ＋ 精緻 3D 玉冠頭飾立繪] ───
    if (robe && robe.id !== 'r_01') {
      c.save();
      c.globalCompositeOperation = 'lighter';
      [-1, 1].forEach(side => {
        c.strokeStyle = robe.c2 + 'aa';
        c.lineWidth = 2.8;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x + side * w * 0.22, y - h * 0.08 + bob);
        c.bezierCurveTo(
          x + side * w * 0.56, y + bob + sway,
          x + side * w * 0.52 + sway, y + h * 0.25 + bob,
          x + side * w * 0.34 + sway * 1.2, y + h * 0.42 + bob
        );
        c.stroke();
      });
      const sheen = c.createRadialGradient(x, y + h * 0.12 + bob, 4, x, y + h * 0.12 + bob, w * 0.42);
      sheen.addColorStop(0, robe.c1 + '44'); sheen.addColorStop(0.55, robe.c2 + '2c'); sheen.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = sheen; c.beginPath(); c.arc(x, y + h * 0.12 + bob, w * 0.42, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    if (head && head.id !== 'h_01') {
      const crownImg = IMGS.eq_crown;
      c.save();
      c.translate(x, y - h * 0.38 + bob);
      if (crownImg && crownImg.complete && crownImg.naturalWidth > 0) {
        c.globalCompositeOperation = 'screen';
        if (head.hueShift) c.filter = `hue-rotate(${head.hueShift}deg) saturate(1.2) brightness(1.1)`;
        const cw = w * 0.36;
        c.drawImage(crownImg, -cw / 2, -cw * 0.62, cw, cw);
      } else {
        c.strokeStyle = head.c2; c.lineWidth = 2;
        c.beginPath(); c.moveTo(-14, 0); c.lineTo(0, -9); c.lineTo(14, 0); c.stroke();
      }
      c.restore();
    }

    // ─── LAYER 5: [背後武器（精緻 3D 玄重神尺立繪 screen 無縫融合）] ───
    if (weapon && (weapon.id !== 'w_01' || opts.alwaysShowWeapon)) {
      const rulerImg = IMGS.eq_ruler;
      c.save();
      c.translate(x + (flip ? -w * 0.44 : w * 0.44), y - h * 0.04 + bob * 1.3);
      c.rotate(flip ? -0.26 : 0.26);
      if (rulerImg && rulerImg.complete && rulerImg.naturalWidth > 0) {
        c.globalCompositeOperation = 'screen';
        if (weapon.hueShift) c.filter = `hue-rotate(${weapon.hueShift}deg) saturate(1.22) brightness(1.12)`;
        const rw = w * 0.72;
        const rh = h * 0.68;
        c.drawImage(rulerImg, -rw / 2, -rh / 2, rw, rh);
      } else {
        const wg = c.createLinearGradient(0, -40, 0, 40);
        wg.addColorStop(0, weapon.c2); wg.addColorStop(0.5, weapon.c1); wg.addColorStop(1, weapon.c2);
        c.fillStyle = wg; c.strokeStyle = weapon.c2; c.lineWidth = 1.6;
        c.fillRect(-5.5, -38, 11, 74); c.strokeRect(-5.5, -38, 11, 74);
      }
      c.restore();
    }

    // Front-side 3D orbiting spirit particles (passes IN FRONT of hero body!)
    if (isHero) {
      orbitMotes.forEach(m => {
        const ang = m.angle + now * m.sp;
        if (Math.sin(ang) >= 0) {
          const px = drawX + Math.cos(ang) * m.rx;
          const py = y + m.yOff + Math.sin(ang) * m.ry + bob * 0.5;
          c.save();
          c.globalAlpha = 0.88;
          c.fillStyle = '#fef08a';
          c.shadowColor = floorGlowCol;
          c.shadowBlur = 7;
          c.beginPath(); c.arc(px, py, m.r * 1.15, 0, Math.PI * 2); c.fill();
          c.restore();
        }
      });
    }

    // Front-side orbiting Heavenly Flames
    if (flames && flames.length > 0) {
      flames.forEach((fid, idx) => {
        const fObj = window.DOUPO_LORE.FLAMES.find(f => f.id === fid);
        if (!fObj) return;
        const ang = now / 860 + (idx / flames.length) * Math.PI * 2;
        if (Math.sin(ang) >= 0) {
          drawFlameLotus(c, drawX + Math.cos(ang) * (w * 0.55), y + bob + Math.sin(ang) * (h * 0.22), 7.6, fObj.color, now + idx * 260);
        }
      });
    }

    // Clean Minimal Floating Nameplate (No card frame!)
    if (label) {
      c.font = 'bold 10.5px "Microsoft JhengHei", sans-serif';
      const tw = c.measureText(label).width + 12;
      c.fillStyle = 'rgba(8, 11, 20, 0.72)';
      roundRect(c, x - tw / 2, y + h * 0.42 + bob, tw, 17, 8); c.fill();
      c.fillStyle = '#fef3c7';
      c.textAlign = 'center';
      c.fillText(label, x, y + h * 0.42 + bob + 12);
      c.textAlign = 'left';
    }
    c.restore();
  }

  // ===================================================================
  // Frameless Illustrated Flying Spirit Pet Renderer (uses high-res DOUPO_PET_ART!)
  // ===================================================================
  function drawActivePet(c, s, x, y, now) {
    if (!s.activePet || !window.DOUPO_PETS) return;
    const pet = window.DOUPO_PETS.PETS.find(p => p.id === s.activePet);
    if (!pet) return;
    const ps = (s.petStats && s.petStats[s.activePet]) || { lvl: 1, stage: 0 };
    const bob = Math.sin(now / 300) * 5.5;
    const sc = 0.92 + ps.stage * 0.14;

    if (window.DOUPO_PET_ART && window.DOUPO_PET_ART.drawPetIllustration) {
      window.DOUPO_PET_ART.drawPetIllustration(c, s.activePet, x, y, Math.round(68 * sc), now);
    } else {
      c.save();
      c.translate(x, y + bob);
      c.fillStyle = pet.col1; c.beginPath(); c.arc(0, 0, 14, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    c.save();
    c.font = 'bold 9.5px "Microsoft JhengHei", sans-serif';
    const tag = `🐾 ${pet.name.slice(0, 6)} Lv.${ps.lvl}`;
    const tw = c.measureText(tag).width + 10;
    c.fillStyle = 'rgba(8, 11, 20, 0.72)';
    roundRect(c, x - tw / 2, y + bob + 26 * sc, tw, 15, 7); c.fill();
    c.fillStyle = pet.col2; c.textAlign = 'center';
    c.fillText(tag, x, y + bob + 26 * sc + 11);
    c.textAlign = 'left';
    c.restore();
  }

  // ===================================================================
  // Scene 1: 洞府修煉（境界自動切換 6 大大陸地域＋輕量環境粒子＋3分鐘能量潮汐）
  // ===================================================================
  function renderCultivateScene(c, s, now) {
    const ext = window.DOUPO_EXT_DATA;
    const region = ext ? ext.getRegionByRealm(s.realm) : { id: 'wutan', name: '烏坦城・蕭家', sky1: '#140c18', sky2: '#291522', particle: 'ember' };
    const tideActive = Boolean(s.energyTide && s.energyTide.active && Date.now() < s.energyTide.endsAt);
    const inFever = Boolean(s.feverUntil && Date.now() < s.feverUntil);
    const isNight = (s.shichenIdx <= 2 || s.shichenIdx >= 10);

    // Smooth interactive micro-parallax + gentle idle camera breathing
    const idleX = Math.sin(now / 3800) * 0.28;
    const idleY = Math.cos(now / 4600) * 0.18;
    parallax.x += ((parallax.tx + idleX) - parallax.x) * 0.06;
    parallax.y += ((parallax.ty + idleY) - parallax.y) * 0.06;
    const farX = parallax.x * 5,  farY = parallax.y * 3;
    const midX = parallax.x * 13, midY = parallax.y * 6;
    const foreX = parallax.x * 22, foreY = parallax.y * 9;

    // Decay hero action feedback cleanly
    if (heroAction.chargeGlow > 0.01) heroAction.chargeGlow *= 0.92;
    if (heroAction.hitFlash > 0.01) heroAction.hitFlash *= 0.88;
    if (Math.abs(heroAction.recoilX) > 0.2) heroAction.recoilX *= 0.84; else heroAction.recoilX = 0;

    // ─── DEPTH LAYER 1: 遠景層（天穹、日夜色溫、日月星辰、遠山）───
    const sky = c.createLinearGradient(0, 0, 0, H);
    if (tideActive || inFever) {
      sky.addColorStop(0, '#3b0a14');
      sky.addColorStop(0.55, '#4c1d09');
      sky.addColorStop(1, '#090712');
    } else if (isNight) {
      sky.addColorStop(0, '#070a18');
      sky.addColorStop(0.62, region.sky2);
      sky.addColorStop(1, '#05070e');
    } else {
      sky.addColorStop(0, region.sky1);
      sky.addColorStop(0.62, region.sky2);
      sky.addColorStop(1, '#070a12');
    }
    c.fillStyle = sky; c.fillRect(0, 0, W, H);

    // Volumetric God Rays (丁達爾斜射光束 — 隨日夜／異火／潮汐變換色溫)
    c.save();
    c.globalCompositeOperation = 'screen';
    const rayCol = (tideActive || inFever)
      ? 'rgba(251, 146, 60, 0.14)'
      : isNight ? 'rgba(125, 211, 252, 0.09)' : 'rgba(254, 240, 138, 0.11)';
    for (let r = 0; r < 3; r++) {
      const rx = 80 + r * 135 + Math.sin(now / 3200 + r) * 18 + farX;
      const rg = c.createLinearGradient(rx, 0, rx - 40, H);
      rg.addColorStop(0, rayCol);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = rg;
      c.beginPath();
      c.moveTo(rx - 14, 0);
      c.lineTo(rx + 36, 0);
      c.lineTo(rx - 10, H);
      c.lineTo(rx - 78, H);
      c.closePath();
      c.fill();
    }
    c.restore();

    // Far Moon / Sun with far parallax
    c.fillStyle = isNight ? 'rgba(186, 230, 253, 0.16)' : 'rgba(254, 243, 199, 0.18)';
    c.beginPath(); c.arc(386 + farX, 38 + farY, 26, 0, Math.PI * 2); c.fill();
    c.fillStyle = isNight ? '#e0f2fe' : '#fef3c7';
    c.beginPath(); c.arc(386 + farX, 38 + farY, 12, 0, Math.PI * 2); c.fill();

    // ─── DEPTH LAYER 2: 中景層（宗門／沙漠／雲海／煉氣塔剪影，0.65× 視差位移）───
    c.save();
    c.translate(midX, midY);
    c.fillStyle = 'rgba(5, 7, 14, 0.52)';
    if (region.id === 'desert') {
      c.beginPath(); c.moveTo(-24, H + 12); c.quadraticCurveTo(110, 148, 230, 184); c.quadraticCurveTo(340, 144, W + 24, 178); c.lineTo(W + 24, H + 12); c.closePath(); c.fill();
    } else if (region.id === 'yunlan') {
      c.fillStyle = 'rgba(186, 230, 253, 0.11)';
      for (let k = 0; k < 5; k++) {
        c.beginPath(); c.ellipse(((k * 115 + now * 0.012) % (W + 120)) - 60, 178 + (k % 2) * 14, 72, 16, 0, 0, Math.PI * 2); c.fill();
      }
    } else if (region.id === 'jianan') {
      c.fillRect(W * 0.14, 76, 24, 160); c.fillRect(W * 0.82, 84, 22, 152);
    } else {
      c.beginPath(); c.moveTo(-24, H + 12); c.lineTo(75, 146); c.lineTo(155, 182); c.lineTo(295, 142); c.lineTo(390, 176); c.lineTo(W + 24, 140); c.lineTo(W + 24, H + 12); c.closePath(); c.fill();
    }
    c.restore();

    // Lightweight Region Ambient Particles (火星 / 螢火 / 風沙 / 雲霧 / 心炎 / 星輝)
    regionParticles.forEach(p => {
      if (region.particle === 'sand') {
        p.x += p.sp * 1.9; p.y += Math.sin(now / 600 + p.ph) * 0.25;
        if (p.x > W + 5) { p.x = -5; p.y = Math.random() * H; }
        c.fillStyle = 'rgba(251, 191, 36, 0.45)';
      } else if (region.particle === 'cloud') {
        p.x += p.sp * 0.55;
        if (p.x > W + 8) p.x = -8;
        c.fillStyle = 'rgba(186, 230, 253, 0.35)';
      } else if (region.particle === 'firefly') {
        p.y -= p.sp * 0.5; p.x += Math.sin(now / 500 + p.ph) * 0.45;
        if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; }
        c.fillStyle = 'rgba(52, 211, 153, 0.65)';
      } else if (region.particle === 'heart') {
        p.y -= p.sp * 1.1; p.x += Math.sin(now / 360 + p.ph) * 0.6;
        if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; }
        c.fillStyle = 'rgba(192, 132, 252, 0.65)';
      } else if (region.particle === 'star') {
        p.y -= p.sp * 0.35;
        if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; }
        c.fillStyle = `rgba(254, 240, 138, ${(0.35 + 0.5 * Math.abs(Math.sin(now / 500 + p.ph))).toFixed(2)})`;
      } else {
        // ember (烏坦城 / 異火火星)
        p.y -= p.sp * 0.85; p.x += Math.sin(now / 450 + p.ph) * 0.35;
        if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; }
        c.fillStyle = 'rgba(251, 113, 56, 0.62)';
      }
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
    });

    // Intense Spirit-Flame Rising Streams during 3-Minute Energy Tide (×1.5)!
    if (tideActive) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 12; i++) {
        const sx = 24 + ((i * 37 + now * 0.04) % (W - 48));
        const sy = H - ((now * 0.14 + i * 29) % (H + 40));
        const sg = c.createLinearGradient(sx, sy, sx, sy + 42);
        sg.addColorStop(0, i % 2 ? 'rgba(52,211,153,0.75)' : 'rgba(251,146,60,0.8)');
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        c.strokeStyle = sg; c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.sin(now / 220 + i) * 6, sy + 42); c.stroke();
      }
      c.restore();
    }

    // Yao Lao frameless high-res 3D spirit floating right
    if (s.yaolao >= 10) {
      drawSeamlessModel(c, 'yaolao', W / 2 + 132, 118, 86, 132, now, {
        alpha: 0.78 + Math.sin(now / 520) * 0.08,
        tint: '#38bdf8',
        label: '藥老仙師',
        phase: 1.4
      });
    }

    // Gu Xun'er frameless high-res 3D guardian floating left
    if (s.companions.xuner >= 30 || s.flags.firstChargeXuner) {
      drawSeamlessModel(c, 'xuner', W / 2 - 132, 118, 86, 132, now, {
        alpha: 0.90,
        tint: '#34d399',
        aura: { c1: '#06b6d4', c2: '#34d399' },
        label: '古薰兒守護',
        phase: 2.9
      });
    }

    // Main Protagonist — 5-Layer FRAMELESS High-Res 3D 蕭炎 + 2.5D Breathing / 3D Orbiting Particles!
    const look = getPlayerLook(s);
    const rObj = window.DOUPO_LORE.REALMS[s.realm];
    drawSeamlessModel(c, 'xiaoyan', W / 2 + midX * 0.35, 116 + midY * 0.25, 126, 186, now, {
      isHero: true,
      robe: look.robe,
      head: look.head,
      weapon: look.weapon,
      back: look.back,
      aura: look.aura,
      flames: s.flames.slice(0, 6),
      label: `${s.playerName} · ${rObj.name}${s.star}星`
    });

    // Flying Spirit Pet orbiting beside protagonist
    drawActivePet(c, s, W / 2 - 68 + midX * 0.45, 76 + midY * 0.3, now);

    // Expanding Qi / Breakthrough Shockwave Rings
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.16;
      sw.life -= 0.045;
      if (sw.life <= 0) { shockwaves.splice(i, 1); continue; }
      c.save();
      c.globalAlpha = sw.life * 0.85;
      c.strokeStyle = sw.col;
      c.lineWidth = 2.6 * sw.life;
      c.beginPath(); c.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); c.stroke();
      c.restore();
    }

    // ─── DEPTH LAYER 3: 前景遮罩層（低透明度飄動雲霧與前景環境光暈，1.25× 視差位移）───
    c.save();
    c.globalAlpha = tideActive || inFever ? 0.22 : 0.14;
    for (let m = 0; m < 3; m++) {
      const mx = ((m * 180 + now * 0.018) % (W + 180)) - 90 + foreX;
      const my = H - 16 + (m % 2) * 8 + foreY * 0.4;
      const mg = c.createRadialGradient(mx, my, 8, mx, my, 95);
      mg.addColorStop(0, (tideActive || inFever) ? '#fb923c' : '#94a3b8');
      mg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = mg;
      c.beginPath(); c.ellipse(mx, my, 95, 28, 0, 0, Math.PI * 2); c.fill();
    }
    c.restore();

    // Top-left interactive hint & Top-right live Continent Region / Energy Tide pill
    c.fillStyle = 'rgba(8,11,20,0.72)';
    roundRect(c, 8, 8, 152, 22, 6); c.fill();
    c.fillStyle = '#fde68a'; c.font = 'bold 10.5px "Microsoft JhengHei", sans-serif';
    c.fillText('✨ 點擊聚氣・5圖層幻化', 15, 22.5);

    const regLabel = tideActive ? `🌊 ${s.energyTide.name} ×1.5` : `📍 ${region.name}`;
    const rw = Math.min(188, c.measureText(regLabel).width + 18);
    c.fillStyle = tideActive ? 'rgba(180, 50, 20, 0.88)' : 'rgba(8,11,20,0.76)';
    roundRect(c, W - rw - 8, 8, rw, 22, 6); c.fill();
    c.strokeStyle = tideActive ? '#f5c451' : 'rgba(52,211,153,0.45)';
    c.lineWidth = 1; c.stroke();
    c.fillStyle = tideActive ? '#fef08a' : '#34d399';
    c.textAlign = 'right';
    c.fillText(regLabel, W - 16, 22.5);
    c.textAlign = 'left';
  }

  // ===================================================================
  // Scene 2: 主線七大卷宏偉背景＋無框高精 3D 人物對峙
  // ===================================================================
  function renderStoryScene(c, s, now) {
    const chIdx = Math.min(6, s.chapterIdx);
    const themes = [
      { name: '烏坦城・蕭家大廳', cg: 'cg_wutan',  npcKey: 'yunyun', npcName: '納蘭嫣然' },
      { name: '魔獸山脈・青山秘林', cg: 'cg_wutan',  npcKey: 'yixian', npcName: '小醫仙 / 雲韻' },
      { name: '塔戈爾大沙漠・青蓮聖城', cg: 'cg_desert', npcKey: 'medusa', npcName: '美杜莎女王' },
      { name: '雲嵐之巔・三年之約', cg: 'cg_dual',   npcKey: 'yunyun', npcName: '雲嵐宗決戰' },
      { name: '迦南學院・天焚煉氣塔', cg: 'cg_desert', npcKey: 'xuner',  npcName: '古薰兒同行' },
      { name: '中州聖丹城・丹會星域', cg: 'cg_dual',   npcKey: 'yaolao', npcName: '丹會救師' },
      { name: '古帝洞府・雙帝之戰', cg: 'cg_dual',   npcKey: 'xuner',  npcName: '雙帝終戰' }
    ];
    const th = themes[chIdx];
    const bgIm = IMGS[th.cg];
    if (bgIm && bgIm.complete && bgIm.naturalWidth > 0) {
      const z = 1.03 + Math.sin(now / 2600) * 0.03;
      c.drawImage(bgIm, (W - W * z) / 2, (H - H * z) / 2, W * z, H * z);
      c.fillStyle = 'rgba(8, 11, 20, 0.36)'; c.fillRect(0, 0, W, H);
    } else {
      c.fillStyle = '#140c14'; c.fillRect(0, 0, W, H);
    }

    const look = getPlayerLook(s);
    drawSeamlessModel(c, 'xiaoyan', 92, 124, 102, 152, now, {
      robe: look.robe, weapon: look.weapon, back: look.back, aura: look.aura,
      flames: s.flames.slice(0, 3), label: s.playerName
    });
    drawSeamlessModel(c, th.npcKey, W - 92, 124, 102, 152, now, {
      tint: '#c084fc', flip: true, phase: 2,
      label: s.activeSuddenEvent && currentSub === 'sudden' ? s.activeSuddenEvent.tag : th.npcName
    });

    c.fillStyle = 'rgba(8,11,20,0.78)';
    roundRect(c, 8, 8, 204, 22, 6); c.fill();
    c.fillStyle = '#fde68a'; c.font = 'bold 11px "Microsoft JhengHei", sans-serif';
    c.fillText(`🎬 ${th.name}`, 16, 23);
  }

  // ===================================================================
  // Scene 3: 異火藥鼎＋藥老仙師護法
  // ===================================================================
  function renderAlchemyScene(c, s, now) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1a0e24'); g.addColorStop(1, '#070910');
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    // Yao Lao overseeing the alchemy hall framelessly on the right!
    drawSeamlessModel(c, 'yaolao', W - 76, 122, 92, 140, now, { alpha: 0.72, tint: '#38bdf8', label: '藥老指點控火' });

    const bestFlame = s.flames.length ? window.DOUPO_LORE.FLAMES.find(f => f.id === s.flames[s.flames.length - 1]) : null;
    const fCol = bestFlame ? bestFlame.color : '#fb7138';
    drawMagicCircle(c, W * 0.42, 198, 104, 22, -now / 1500, fCol, '#f5c451');

    for (let i = -3; i <= 3; i++) {
      drawFlameLotus(c, W * 0.42 + i * 15, 192 + Math.abs(i) * 2, 10 - Math.abs(i), fCol, now + i * 190);
    }

    const shakeX = furnaceState.timer > 0 ? Math.sin(now / 25) * 3 : 0;
    const cx = W * 0.42 + shakeX, cy = 132;
    c.save();
    c.fillStyle = '#475569';
    c.fillRect(cx - 38, cy + 28, 10, 32); c.fillRect(cx + 28, cy + 28, 10, 32); c.fillRect(cx - 5, cy + 32, 10, 30);
    const fg = c.createRadialGradient(cx - 14, cy - 8, 8, cx, cy, 56);
    fg.addColorStop(0, '#92400e'); fg.addColorStop(0.55, '#451a03'); fg.addColorStop(1, '#1c1917');
    c.fillStyle = fg; c.beginPath(); c.ellipse(cx, cy + 6, 52, 40, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#f5c451'; c.lineWidth = 2; c.stroke();
    c.fillStyle = fCol; c.font = 'bold 14px serif'; c.textAlign = 'center'; c.fillText('萬獸鼎', cx, cy + 11);
    const lidLift = furnaceState.timer > 0 && furnaceState.mode === 'success' ? 26 : Math.sin(now / 350) * 2;
    c.fillStyle = '#78350f'; c.beginPath(); c.ellipse(cx, cy - 28 - lidLift, 38, 11, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#f5c451'; c.stroke();
    if (furnaceState.timer > 0) furnaceState.timer--;
    c.restore();

    s.flames.forEach((fid, idx) => {
      const f = window.DOUPO_LORE.FLAMES.find(x => x.id === fid);
      const fd = (s.flameDetails && s.flameDetails[fid]) || { lvl: 1 };
      if (!f) return;
      const a = now / 950 + (idx / Math.max(1, s.flames.length)) * Math.PI * 2;
      drawFlameLotus(c, W * 0.42 + Math.cos(a) * 116, 118 + Math.sin(a) * 44, 8 + fd.lvl * 0.7, f.color, now + idx * 240);
    });

    c.fillStyle = 'rgba(8,11,20,0.74)';
    roundRect(c, 8, 8, 224, 22, 6); c.fill();
    c.fillStyle = '#fde68a'; c.font = 'bold 11px "Microsoft JhengHei", sans-serif';
    c.fillText(`🔥 焚訣融火台 · 已收服 ${s.flames.length} 異火 · ${window.DOUPO_LORE.ALCHEMY_RANKS[s.alchemyRank]}`, 15, 23);
  }

  // ===================================================================
  // Scene 4: 江湖 120 人演武廣場（無框高精小人漫步＋聊天氣泡）
  // ===================================================================
  function renderPlazaScene(c, s, now) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0f172a'); g.addColorStop(0.55, '#172238'); g.addColorStop(1, '#090e1a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    drawMagicCircle(c, W / 2, 168, 92, 24, now / 3500, '#f5c451', '#38bdf8');

    c.fillStyle = '#78350f'; roundRect(c, W / 2 - 68, 12, 136, 26, 6); c.fill();
    c.strokeStyle = '#f5c451'; c.stroke();
    c.fillStyle = '#f5c451'; c.font = 'bold 12.5px "Microsoft JhengHei", sans-serif'; c.textAlign = 'center';
    c.fillText('一區・烏坦城廣場', W / 2, 30); c.textAlign = 'left';

    plazaWalkers.forEach((w, idx) => {
      w.x += w.vx; w.y += w.vy;
      if (w.x < 34 || w.x > W - 34) w.vx *= -1;
      if (w.y < 92 || w.y > 190) w.vy *= -1;
      if (w.bubbleT > 0) w.bubbleT--;
      const bot = s.bots[w.botIdx % s.bots.length];
      if (!bot) return;
      const pInfo = window.DOUPO_BOTS.PERSONAS[bot.persona] || window.DOUPO_BOTS.PERSONAS.lore;

      drawSeamlessModel(c, w.charKey, w.x, w.y, 44, 66, now, {
        tint: pInfo.color, bobAmp: 1.8, phase: idx * 0.9
      });
      c.font = '9.5px "Microsoft JhengHei", sans-serif';
      c.fillStyle = pInfo.color; c.textAlign = 'center';
      c.fillText(bot.name.slice(0, 6), w.x, w.y + 38);
      if (w.bubbleT > 0 && w.bubble) {
        const bw = c.measureText(w.bubble).width + 10;
        c.fillStyle = 'rgba(15,23,42,0.9)'; roundRect(c, w.x - bw / 2, w.y - 44, bw, 16, 6); c.fill();
        c.strokeStyle = pInfo.color; c.lineWidth = 1; c.stroke();
        c.fillStyle = '#f8fafc'; c.fillText(w.bubble, w.x, w.y - 32);
      }
      c.textAlign = 'left';
    });
  }

  // ===================================================================
  // Scene 5: 米特爾拍賣會（無框高精雅妃）& 無框紅顏星隕亭（四位高精女神！）
  // ===================================================================
  function renderWorldScene(c, s, now) {
    if (currentSub === 'companions') {
      const sky = c.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#081121'); sky.addColorStop(0.55, '#190f2e'); sky.addColorStop(1, '#090912');
      c.fillStyle = sky; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 20; i++) {
        const px = (i * 47 + now * 0.025) % W, py = (i * 31 + now * 0.03) % H;
        c.fillStyle = 'rgba(244, 114, 182, 0.6)';
        c.beginPath(); c.ellipse(px, py, 3.5, 2, now / 400 + i, 0, Math.PI * 2); c.fill();
      }
      const comps = [
        { x: 58,  key: 'xuner',  name: '古薰兒', col: '#34d399', val: s.companions.xuner },
        { x: 166, key: 'medusa', name: '彩鱗',   col: '#f43f5e', val: s.companions.medusa },
        { x: 274, key: 'yixian', name: '小醫仙', col: '#c084fc', val: s.companions.yixian },
        { x: 382, key: 'yunyun', name: '雲韻',   col: '#38bdf8', val: s.companions.yunyun }
      ];
      comps.forEach((cp, idx) => {
        drawSeamlessModel(c, cp.key, cp.x, 116, 108, 174, now, {
          tint: cp.col,
          aura: { c1: cp.col, c2: '#f5c451' },
          label: `${cp.name} ♥${cp.val}`,
          phase: idx * 1.4
        });
      });
      return;
    }

    // Mittel Auction Hall with Frameless High-Res 3D Ya Fei!
    const hall = c.createLinearGradient(0, 0, 0, H);
    hall.addColorStop(0, '#2a0a12'); hall.addColorStop(0.55, '#42101a'); hall.addColorStop(1, '#14080d');
    c.fillStyle = hall; c.fillRect(0, 0, W, H);

    const spot = c.createRadialGradient(W / 2, 18, 10, W / 2, 115, 175);
    spot.addColorStop(0, 'rgba(254, 240, 138, 0.34)'); spot.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = spot; c.fillRect(0, 0, W, H);

    [[14, 18], [W - 114, 18]].forEach(([bx, by]) => {
      c.fillStyle = 'rgba(15, 6, 12, 0.72)'; roundRect(c, bx, by, 100, 44, 8); c.fill();
      c.strokeStyle = 'rgba(245, 196, 81, 0.45)'; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = '#fde68a'; c.font = 'bold 10px "Microsoft JhengHei", sans-serif'; c.fillText('👑 天字貴賓包廂', bx + 12, by + 18);
      c.fillStyle = '#94a3b8'; c.font = '10px monospace'; c.fillText('大佬觀望中...', bx + 14, by + 35);
    });

    const stg = c.createLinearGradient(0, 128, 0, 176);
    stg.addColorStop(0, '#7f1d1d'); stg.addColorStop(1, '#450a0a');
    c.fillStyle = stg; c.beginPath(); c.ellipse(W / 2, 152, 168, 28, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#f5c451'; c.lineWidth = 2; c.stroke();

    c.fillStyle = '#1e293b'; roundRect(c, W / 2 - 24, 118, 48, 34, 6); c.fill(); c.strokeStyle = '#f5c451'; c.stroke();
    const hoverY = 92 + Math.sin(now / 320) * 5;
    const itemG = c.createRadialGradient(W / 2, hoverY, 2, W / 2, hoverY, 28);
    itemG.addColorStop(0, '#fff'); itemG.addColorStop(0.4, '#f5c451'); itemG.addColorStop(1, 'rgba(245,196,81,0)');
    c.fillStyle = itemG; c.beginPath(); c.arc(W / 2, hoverY, 28, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fef3c7'; c.font = '20px sans-serif'; c.textAlign = 'center';
    const a = s.auction;
    const icon = a && a.name.includes('殘圖') ? '📜' : a && a.name.includes('丹') ? '💊' : a && a.name.includes('魔核') ? '💎' : '🌿';
    c.fillText(icon, W / 2, hoverY + 7); c.textAlign = 'left';

    if (auctionHammer > 0) auctionHammer = Math.max(0, auctionHammer - 0.04);
    drawSeamlessModel(c, 'yafei', W / 2 + 104, 116, 102, 154, now, {
      tint: '#f5c451', label: '首席拍賣師・雅妃', bobAmp: 2.2
    });

    for (let i = 0; i < 9; i++) {
      const ax = 36 + i * 46, ay = 216 + (i % 2) * 8;
      c.fillStyle = i === 4 ? '#0284c7' : '#1e1624';
      c.beginPath(); c.arc(ax, ay - 12, 7, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(ax, ay + 4, 13, 10, 0, Math.PI, Math.PI * 2); c.fill();
      if (i === 4) { c.fillStyle = '#38bdf8'; c.font = 'bold 9.5px sans-serif'; c.textAlign = 'center'; c.fillText('你', ax, ay + 12); c.textAlign = 'left'; }
    }

    for (let i = auctionBubbles.length - 1; i >= 0; i--) {
      const b = auctionBubbles[i];
      b.life -= 0.006; b.y -= 0.16;
      if (b.life <= 0) { auctionBubbles.splice(i, 1); continue; }
      c.save(); c.globalAlpha = Math.min(1, b.life * 2);
      const txt = `${b.who}: ${b.text}`;
      c.font = 'bold 10.5px "Microsoft JhengHei", sans-serif';
      const tw = c.measureText(txt).width + 12;
      const bx = Math.max(8, Math.min(W - tw - 8, b.x - tw / 2));
      c.fillStyle = b.isPlayer ? 'rgba(14,165,233,0.92)' : 'rgba(127,29,29,0.92)';
      roundRect(c, bx, b.y, tw, 20, 7); c.fill();
      c.strokeStyle = '#f5c451'; c.lineWidth = 1; c.stroke();
      c.fillStyle = '#fff'; c.fillText(txt, bx + 6, b.y + 14);
      c.restore();
    }

    c.fillStyle = 'rgba(8,11,20,0.72)'; roundRect(c, W / 2 - 74, 8, 148, 22, 6); c.fill();
    c.fillStyle = '#f5c451'; c.font = 'bold 11.5px "Microsoft JhengHei", sans-serif'; c.textAlign = 'center';
    c.fillText('🏛️ 米特爾拍賣行・實時競價', W / 2, 23); c.textAlign = 'left';
  }

  function render(now) {
    if (!ctx || !window.DOUPO_ENGINE) return;
    const s = window.DOUPO_ENGINE.getState();
    if (!s) return;

    ctx.save();
    if (screenShake > 0.2) {
      ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
      screenShake *= 0.86;
    }

    if (currentTab === 'cultivate') renderCultivateScene(ctx, s, now);
    else if (currentTab === 'story') renderStoryScene(ctx, s, now);
    else if (currentTab === 'flame') renderAlchemyScene(ctx, s, now);
    else if (currentTab === 'social') renderPlazaScene(ctx, s, now);
    else renderWorldScene(ctx, s, now);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= p.decay;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      if (p.kind === 'converge') { p.x += (p.tx - p.x) * 0.14; p.y += (p.ty - p.y) * 0.14; }
      else { p.x += p.vx; p.y += p.vy; p.vy += 0.05; }
      ctx.save(); ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }

    if (thunderFlash > 0.02) {
      ctx.fillStyle = `rgba(254, 249, 195, ${thunderFlash * 0.55})`; ctx.fillRect(0, 0, W, H);
      if (thunderFlash > 0.45) {
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(W * 0.5, 0); ctx.lineTo(W * 0.5 - 14, 52); ctx.lineTo(W * 0.5 + 12, 92); ctx.lineTo(W * 0.5, 138); ctx.stroke();
      }
      thunderFlash *= 0.88;
    }

    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const f = floatTexts[i];
      f.life -= 0.02; f.y -= 0.7;
      if (f.life <= 0) { floatTexts.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = Math.min(1, f.life);
      ctx.font = 'bold 13px "Microsoft JhengHei", sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#000'; ctx.fillText(f.text, f.x + 1, f.y + 1);
      ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
    ctx.restore();
  }

  // ===================================================================
  // Dedicated 60fps Live Dress-Up Preview Stage (for Wardrobe Modal!)
  // ===================================================================
  function renderWardrobePreview(canvasEl, s, previewEquipped, now) {
    if (!canvasEl || !s) return;
    const pc = canvasEl.getContext('2d');
    const pw = canvasEl.width;
    const ph = canvasEl.height;

    const look = getLookFromEquipped(s, previewEquipped);

    // Rich Imperial Xianxia Dressing Chamber backdrop
    const bg = pc.createLinearGradient(0, 0, 0, ph);
    bg.addColorStop(0, '#120d1e');
    bg.addColorStop(0.55, '#1d1428');
    bg.addColorStop(1, '#08090f');
    pc.fillStyle = bg;
    pc.fillRect(0, 0, pw, ph);

    // Dramatic overhead spotlight matching equipped robe color
    const spot = pc.createRadialGradient(pw / 2, 16, 12, pw / 2, ph * 0.52, pw * 0.56);
    spot.addColorStop(0, (look.robe ? look.robe.c2 : '#f5c451') + '38');
    spot.addColorStop(0.6, (look.back ? look.back.c1 : '#38bdf8') + '16');
    spot.addColorStop(1, 'rgba(0,0,0,0)');
    pc.fillStyle = spot;
    pc.fillRect(0, 0, pw, ph);

    // Floating golden embers inside dress-up chamber
    for (let i = 0; i < 18; i++) {
      const ex = (i * 49 + Math.sin(now / 700 + i) * 18) % pw;
      const ey = ph - ((now * 0.032 * (0.7 + (i % 3) * 0.3) + i * 37) % (ph + 20));
      pc.fillStyle = i % 2 ? 'rgba(245, 196, 81, 0.55)' : 'rgba(52, 211, 153, 0.48)';
      pc.beginPath(); pc.arc(ex, ey, 1.4 + (i % 3) * 0.6, 0, Math.PI * 2); pc.fill();
    }

    // Carved imperial stone pedestal
    pc.save();
    const ped = pc.createLinearGradient(0, ph - 48, 0, ph - 12);
    ped.addColorStop(0, 'rgba(245,196,81,0.22)');
    ped.addColorStop(1, 'rgba(15,23,42,0.85)');
    pc.fillStyle = ped;
    pc.beginPath(); pc.ellipse(pw / 2, ph - 26, 118, 22, 0, 0, Math.PI * 2); pc.fill();
    pc.strokeStyle = 'rgba(245, 196, 81, 0.55)';
    pc.lineWidth = 1.5;
    pc.stroke();
    pc.restore();

    // Large Full-Body 5-Layer Character Preview!
    drawSeamlessModel(pc, 'xiaoyan', pw / 2, ph * 0.50, 146, 212, now, {
      robe: look.robe,
      head: look.head,
      weapon: look.weapon,
      back: look.back,
      aura: look.aura,
      flames: s.flames.slice(0, 5),
      alwaysShowWeapon: true,
      bobAmp: 2.8,
      label: `${look.robe.name}`
    });
  }

  return { init, setContext, triggerFX, drawSeamlessModel, drawActivePet, getPlayerLook, getLookFromEquipped, renderWardrobePreview, CUSTOM_ASSET_URLS };
})();
