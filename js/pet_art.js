/* =====================================================================
   靈寵精緻國風立繪渲染引擎（12 種原著神獸魔獸高精立繪＋無框飛舞渲染）
   - 結合真實 3D 光翼素材（assets/eq_wings.jpg）與多層光影、龍鱗、鳳羽、靈珠特效
   - 預留 CUSTOM_PET_URLS 接口，隨時可替換外部立繪圖檔
   ===================================================================== */
window.DOUPO_PET_ART = (() => {
  const CUSTOM_PET_URLS = {
    // 隨時可填入外部高精靈寵立繪 URL，例如：
    // pet_python: 'assets/pet_python.jpg',
    // pet_dragon: 'assets/pet_dragon.jpg'
  };

  const CACHE_CANVAS = {};
  const CACHE_DATAURL = {};
  const WING_IMG = new Image();
  let wingsLoaded = false;

  WING_IMG.onload = () => {
    wingsLoaded = true;
    // Rebuild cached pet portraits once real 3D wings texture finishes loading!
    Object.keys(CACHE_CANVAS).forEach(k => { delete CACHE_CANVAS[k]; delete CACHE_DATAURL[k]; });
  };
  WING_IMG.src = 'assets/eq_wings.jpg';

  function hexToHue(hex) {
    const clean = (hex || '#f5c451').replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0;
    if (max !== min) {
      const d = max - min;
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (max === g) h = ((b - r) / d + 2) * 60;
      else h = ((r - g) / d + 4) * 60;
    }
    return Math.round(h);
  }

  function renderPetPortraitCanvas(pet, transparentBg = false) {
    const S = 200;
    const oc = document.createElement('canvas');
    oc.width = S;
    oc.height = S;
    const c = oc.getContext('2d');
    const cx = S / 2, cy = S / 2;
    const c1 = pet.col1 || '#c084fc';
    const c2 = pet.col2 || '#f5c451';
    const hueShift = hexToHue(c1) - 22;

    if (!transparentBg) {
      const bg = c.createRadialGradient(cx, cy * 0.85, 10, cx, cy, S * 0.65);
      bg.addColorStop(0, c1 + '55');
      bg.addColorStop(0.55, '#121024');
      bg.addColorStop(1, '#05060b');
      c.fillStyle = bg;
      c.fillRect(0, 0, S, S);
    }

    // 1. Sacred Spirit Halo & Starlight Runes behind the mythical beast
    c.save();
    const halo = c.createRadialGradient(cx, cy, 8, cx, cy, 86);
    halo.addColorStop(0, c2 + '88');
    halo.addColorStop(0.5, c1 + '38');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = halo;
    c.beginPath(); c.arc(cx, cy, 86, 0, Math.PI * 2); c.fill();

    c.strokeStyle = c2 + '77';
    c.lineWidth = 1.6;
    c.beginPath(); c.arc(cx, cy, 66, 0, Math.PI * 2); c.stroke();
    c.setLineDash([6, 5]);
    c.strokeStyle = c1 + '99';
    c.beginPath(); c.arc(cx, cy, 74, 0, Math.PI * 2); c.stroke();
    c.setLineDash([]);
    c.restore();

    // 2. Real 3D Wings composite for winged/phoenix/dragon/lion beasts!
    const hasWings = pet.shape === 'bird' || pet.shape === 'lion' || pet.id === 'pet_ancestor_dragon' || pet.id === 'pet_black_snake';
    if (hasWings && wingsLoaded && WING_IMG.naturalWidth > 0) {
      c.save();
      c.globalCompositeOperation = 'screen';
      c.filter = `hue-rotate(${hueShift}deg) saturate(1.25) brightness(1.1)`;
      c.drawImage(WING_IMG, 2, 16, S - 4, S - 36);
      c.restore();
    }

    // 3. Detailed Painterly Beast Anatomy
    c.save();
    if (pet.shape === 'serpent') {
      // Iridescent Coiling Celestial Serpent (七彩吞天蟒 / 玄冰魔蛟 / 碧靈蟒)
      c.lineCap = 'round';
      // Outer energy glow
      c.strokeStyle = c2 + '55'; c.lineWidth = 30;
      c.beginPath();
      c.moveTo(42, 158);
      c.bezierCurveTo(16, 118, 174, 134, 152, 88);
      c.bezierCurveTo(136, 54, 62, 72, 92, 46);
      c.stroke();

      // Main scaled body gradient
      const sg = c.createLinearGradient(40, 160, 150, 44);
      sg.addColorStop(0, c1); sg.addColorStop(0.5, c2); sg.addColorStop(1, c1);
      c.strokeStyle = sg; c.lineWidth = 20;
      c.stroke();

      // Highlight spine scales
      c.strokeStyle = '#ffffffaa'; c.lineWidth = 3.5;
      c.setLineDash([4, 6]);
      c.stroke();
      c.setLineDash([]);

      // Regal Serpent Head + Glowing Crown Crest + Luminous Eyes
      c.save();
      c.translate(98, 52);
      c.fillStyle = c1;
      c.beginPath(); c.ellipse(0, 0, 24, 17, -0.25, 0, Math.PI * 2); c.fill();
      c.strokeStyle = c2; c.lineWidth = 2.2; c.stroke();
      // Crown horns
      c.strokeStyle = '#fde047'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(-10, -14); c.lineTo(-24, -30); c.moveTo(6, -15); c.lineTo(18, -32); c.stroke();
      // Glowing beast eyes
      c.fillStyle = '#fef08a';
      c.beginPath(); c.ellipse(-8, -3, 5, 3, -0.2, 0, Math.PI * 2); c.ellipse(9, -5, 5, 3, 0.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#dc2626';
      c.beginPath(); c.arc(-8, -3, 1.8, 0, Math.PI * 2); c.arc(9, -5, 1.8, 0, Math.PI * 2); c.fill();
      c.restore();

      // Floating Divine Spirit Orb held in coils
      const orbG = c.createRadialGradient(100, 118, 2, 100, 118, 18);
      orbG.addColorStop(0, '#fff'); orbG.addColorStop(0.45, c2); orbG.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = orbG; c.beginPath(); c.arc(100, 118, 18, 0, Math.PI * 2); c.fill();

    } else if (pet.shape === 'dragon') {
      // Imperial Ancient Void Dragon / Dragon-Phoenix Sovereign (太虛古龍 / 太古龍凰)
      // Swirling dragon body coils
      const dg = c.createLinearGradient(35, 165, 165, 35);
      dg.addColorStop(0, c1); dg.addColorStop(0.5, c2); dg.addColorStop(1, '#fef08a');
      c.strokeStyle = c1 + '66'; c.lineWidth = 32; c.lineCap = 'round';
      c.beginPath(); c.moveTo(40, 152); c.bezierCurveTo(32, 92, 168, 138, 146, 74); c.stroke();
      c.strokeStyle = dg; c.lineWidth = 21; c.stroke();

      // Dragon Head & Golden Mane
      c.save();
      c.translate(104, 72);
      // Blazing mane rays
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        c.fillStyle = i % 2 ? c2 : c1;
        c.beginPath();
        c.moveTo(Math.cos(a) * 18, Math.sin(a) * 18);
        c.lineTo(Math.cos(a + 0.14) * 44, Math.sin(a + 0.14) * 44);
        c.lineTo(Math.cos(a - 0.14) * 32, Math.sin(a - 0.14) * 32);
        c.closePath(); c.fill();
      }
      // Sculpted Dragon Snout
      const hg = c.createRadialGradient(-4, -6, 4, 0, 0, 30);
      hg.addColorStop(0, '#fff7ed'); hg.addColorStop(0.45, c2); hg.addColorStop(1, c1);
      c.fillStyle = hg;
      c.beginPath(); c.ellipse(0, 0, 27, 22, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fef08a'; c.lineWidth = 2; c.stroke();
      // Antler Dragon Horns
      c.strokeStyle = '#fde047'; c.lineWidth = 4;
      c.beginPath();
      c.moveTo(-14, -18); c.quadraticCurveTo(-30, -40, -18, -54);
      c.moveTo(14, -18); c.quadraticCurveTo(30, -40, 18, -54);
      c.stroke();
      // Dragon Whiskers
      c.strokeStyle = c2; c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(-22, 8); c.bezierCurveTo(-48, 14, -52, 34, -36, 46);
      c.moveTo(22, 8); c.bezierCurveTo(48, 14, 52, 34, 36, 46);
      c.stroke();
      // Fierce Glowing Eyes
      c.fillStyle = '#ffffff';
      c.beginPath(); c.moveTo(-15, -4); c.lineTo(-5, -1); c.lineTo(-13, 3); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(15, -4); c.lineTo(5, -1); c.lineTo(13, 3); c.closePath(); c.fill();
      c.restore();

    } else if (pet.shape === 'bird') {
      // Celestial Phoenix / Qingluan Divine Bird (天妖凰 / 赤焰青鸞)
      c.save();
      c.translate(cx, cy + 4);
      // Flowing phoenix tail plumes
      for (let t = -2; t <= 2; t++) {
        c.strokeStyle = t % 2 ? c2 : c1; c.lineWidth = 4;
        c.beginPath();
        c.moveTo(0, 18);
        c.quadraticCurveTo(t * 26, 48, t * 34, 78);
        c.stroke();
        c.fillStyle = '#fef08a';
        c.beginPath(); c.arc(t * 34, 78, 4.5, 0, Math.PI * 2); c.fill();
      }
      // Sculpted luminous body & chest
      const bg2 = c.createRadialGradient(0, -4, 4, 0, 0, 32);
      bg2.addColorStop(0, '#fff'); bg2.addColorStop(0.45, c2); bg2.addColorStop(1, c1);
      c.fillStyle = bg2;
      c.beginPath(); c.ellipse(0, 2, 22, 30, 0, 0, Math.PI * 2); c.fill();
      // Proud Phoenix Head & Crown Plumes
      c.fillStyle = c2;
      c.beginPath(); c.arc(0, -34, 15, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fef08a'; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(0, -48); c.quadraticCurveTo(-18, -68, -28, -56); c.moveTo(0, -48); c.quadraticCurveTo(18, -68, 28, -56); c.stroke();
      // Golden Beak & Eyes
      c.fillStyle = '#f59e0b';
      c.beginPath(); c.moveTo(-4, -32); c.lineTo(4, -32); c.lineTo(0, -22); c.closePath(); c.fill();
      c.fillStyle = '#fff';
      c.beginPath(); c.arc(-6, -36, 3, 0, Math.PI * 2); c.arc(6, -36, 3, 0, Math.PI * 2); c.fill();
      c.restore();

    } else if (pet.shape === 'lion') {
      // Amethyst Winged Lion King (紫晶翼獅幼王)
      c.save();
      c.translate(cx, cy + 6);
      // Crystalline Amethyst Mane
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        c.fillStyle = i % 2 ? c1 : c2;
        c.beginPath();
        c.moveTo(Math.cos(a) * 20, Math.sin(a) * 20);
        c.lineTo(Math.cos(a) * 52, Math.sin(a) * 52);
        c.lineTo(Math.cos(a + 0.35) * 32, Math.sin(a + 0.35) * 32);
        c.closePath(); c.fill();
      }
      const lg = c.createRadialGradient(0, -4, 4, 0, 0, 32);
      lg.addColorStop(0, '#fdf4ff'); lg.addColorStop(0.5, c2); lg.addColorStop(1, c1);
      c.fillStyle = lg;
      c.beginPath(); c.arc(0, 0, 30, 0, Math.PI * 2); c.fill();
      // Glowing Crystal Forehead Horn
      c.fillStyle = '#fef08a';
      c.beginPath(); c.moveTo(-6, -24); c.lineTo(0, -56); c.lineTo(6, -24); c.closePath(); c.fill();
      // Fierce Lion Eyes
      c.fillStyle = '#fef08a';
      c.beginPath(); c.arc(-11, -4, 5, 0, Math.PI * 2); c.arc(11, -4, 5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#4c1d95';
      c.beginPath(); c.arc(-11, -4, 2.2, 0, Math.PI * 2); c.arc(11, -4, 2.2, 0, Math.PI * 2); c.fill();
      c.restore();

    } else {
      // Golden Treasure Spirit Beast (遠古噬金鼠)
      c.save();
      c.translate(cx, cy + 8);
      // Glowing golden ears
      c.fillStyle = c1;
      c.beginPath(); c.ellipse(-26, -28, 16, 22, -0.4, 0, Math.PI * 2); c.ellipse(26, -28, 16, 22, 0.4, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fef08a';
      c.beginPath(); c.ellipse(-26, -28, 9, 13, -0.4, 0, Math.PI * 2); c.ellipse(26, -28, 9, 13, 0.4, 0, Math.PI * 2); c.fill();
      const sg2 = c.createRadialGradient(-6, -8, 4, 0, 0, 36);
      sg2.addColorStop(0, '#fffbeb'); sg2.addColorStop(0.5, c2); sg2.addColorStop(1, c1);
      c.fillStyle = sg2;
      c.beginPath(); c.arc(0, 0, 34, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fde047'; c.lineWidth = 2.5; c.stroke();
      // Sparkling eyes + Golden Treasure Pearl
      c.fillStyle = '#1e1b4b';
      c.beginPath(); c.arc(-12, -5, 5.5, 0, Math.PI * 2); c.arc(12, -5, 5.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff';
      c.beginPath(); c.arc(-10, -7, 2.2, 0, Math.PI * 2); c.arc(14, -7, 2.2, 0, Math.PI * 2); c.fill();
      const pearl = c.createRadialGradient(0, 26, 2, 0, 26, 15);
      pearl.addColorStop(0, '#fff'); pearl.addColorStop(0.5, '#f5c451'); pearl.addColorStop(1, '#b45309');
      c.fillStyle = pearl; c.beginPath(); c.arc(0, 26, 14, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    c.restore();

    // 4. Floating Magical Sparkles
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const rad = 52 + (i % 3) * 16;
      c.fillStyle = i % 2 ? '#fef08a' : c2;
      c.beginPath();
      c.arc(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, 1.5 + (i % 3) * 0.9, 0, Math.PI * 2);
      c.fill();
    }

    return oc;
  }

  function getPetCanvas(petId, transparentBg = false) {
    const key = `${petId}_${transparentBg ? 't' : 'b'}`;
    if (CACHE_CANVAS[key]) return CACHE_CANVAS[key];
    const pet = window.DOUPO_PETS && window.DOUPO_PETS.PETS.find(p => p.id === petId);
    if (!pet) return null;
    const cv = renderPetPortraitCanvas(pet, transparentBg);
    CACHE_CANVAS[key] = cv;
    return cv;
  }

  function getPetDataUrl(petId) {
    if (CUSTOM_PET_URLS[petId]) return CUSTOM_PET_URLS[petId];
    if (CACHE_DATAURL[petId]) return CACHE_DATAURL[petId];
    const cv = getPetCanvas(petId, false);
    if (!cv) return '';
    const url = cv.toDataURL('image/png');
    CACHE_DATAURL[petId] = url;
    return url;
  }

  function drawPetIllustration(ctx, petId, x, y, size, now) {
    const cv = getPetCanvas(petId, true);
    if (!cv) return false;
    const bob = Math.sin(now / 300) * 5.5;
    const pulse = 1 + Math.sin(now / 420) * 0.04;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(pulse, pulse);
    ctx.drawImage(cv, -size / 2, -size / 2, size, size);
    ctx.restore();
    return true;
  }

  return {
    CUSTOM_PET_URLS,
    getPetCanvas,
    getPetDataUrl,
    drawPetIllustration
  };
})();
