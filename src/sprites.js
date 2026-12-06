'use strict';
/* همهٔ گرافیک‌ها پیکسل‌به‌پیکسل در کد ساخته می‌شوند (طراحی اختصاصی دلتا) */
const Sprites = (() => {
  const cache = new Map();
  function make(w, h, draw, res = 1) {
    const c = document.createElement('canvas');
    c.width = Math.round(w * res); c.height = Math.round(h * res);
    c._w = w; c._h = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.scale(res, res);
    const r = (x, y, rw, rh, col) => { g.fillStyle = col; g.fillRect(x, y, rw, rh); };
    draw(r, g);
    return c;
  }
  // خط دور تیره تا آدم‌ها از پس‌زمینه جدا شوند
  function outline(src) {
    const w = src._w, h = src._h, k = src.width / w;
    const sil = make(w, h, (r, g) => {
      g.drawImage(src, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; r(0, 0, w, h, '#120c0a');
    }, k);
    return make(w, h, (r, g) => {
      const o = 1;
      for (const [dx, dy] of [[o, 0], [-o, 0], [0, o], [0, -o], [o * 0.7, o * 0.7], [-o * 0.7, o * 0.7], [o * 0.7, -o * 0.7], [-o * 0.7, -o * 0.7]]) g.drawImage(sil, dx, dy, w, h);
      g.drawImage(src, 0, 0, w, h);
    }, k);
  }
  function get(key, w, h, draw, lined, res = 1) {
    let s = cache.get(key);
    if (!s) { s = make(w, h, draw, res); if (lined) s = outline(s); cache.set(key, s); }
    return s;
  }

  const LOOKS = {
    raad:   { skin: '#e8ac7c', shade: '#b97a52', hair: '#241710', vest: '#4a7a3a', vestD: '#31552a', pants: '#5a5236', band: '#c8281e', stubble: true },
    kooh:   { skin: '#a9714a', shade: '#7d4e30', hair: '#3a2314', vest: '#8a6436', vestD: '#5e4222', pants: '#33455c', beard: true, bald: true, scar: true, wide: 2 },
    shoale: { skin: '#f2c59c', shade: '#c9916a', hair: '#d4481c', vest: '#b8472a', vestD: '#7d2c18', pants: '#34343e', goggles: true, long: true, tank: '#e0aa22' },
    tir:    { skin: '#dc9e70', shade: '#aa7048', hair: '#8c8c8c', vest: '#34587a', vestD: '#223b54', pants: '#3d4a30', cap: '#2a486a', mustache: true, wide: 1 },
    sayeh:  { skin: '#d9a47e', shade: '#a87454', hair: '#e9eef2', vest: '#3b3150', vestD: '#251e36', pants: '#26222f', scarf: '#17b3a4', long: true },
    oghab:  { skin: '#c68c60', shade: '#96623e', hair: '#4a3018', vest: '#6c7246', vestD: '#484e2c', pants: '#4c452e', hat: '#8a7d4c', paint: '#3f5a2a' },
    nila:   { skin: '#e8c0a0', shade: '#c89878', hair: '#7a4a2a', vest: '#f0f0f0', vestD: '#c0c0c0', pants: '#4a4a50', shades: true, blood: true },
    poolad: { skin: '#8a5a3c', shade: '#644028', hair: '#222', vest: '#7c8894', vestD: '#535e6a', pants: '#3a3a40', beard: true, helmet: '#e8b020', wide: 2 },
    meh:    { skin: '#e4b48c', shade: '#b4845c', hair: '#1c2428', vest: '#2f5a58', vestD: '#1e3c3c', pants: '#22302e', halfmask: '#8aa8a4' },
    azar:   { skin: '#c8906a', shade: '#98644a', hair: '#bfe8ff', vest: '#2c2c3a', vestD: '#1a1a26', pants: '#3c3418', band: '#3fd0ff', stubble: true },
    hunter:  { skin: '#b9805a', shade: '#8a5a3c', hair: '#2a2a32', vest: '#1f6262', vestD: '#4e5862', pants: '#3a4450', halfmask: '#5a646e', thermal: true, rag: '#35807a', pauldron: '#b07a3a', noPack: true },
    ahangar: { skin: '#c0c8d0', shade: '#8a9098', hair: '#1a1a1a', vest: '#1a1a1a', vestD: '#0a0a0a', pants: '#2a2a30', bald: true, wide: 2, noPack: true, metalSuit: false, gold: '#c0c8d0', red: '#4a4a50', boots: '#1a1a20', bootTrim: '#c0c8d0' },
    jasem:   { skin: '#c88a62', shade: '#985f40', hair: '#1c120c', vest: '#8a1f34', vestD: '#6a1426', pants: '#6a1426', bald: true, mustache: true, shirt: '#f2d04a', wide: 1, noPack: true },
    ismail:  { skin: '#c8906a', shade: '#98644a', hair: '#2a1a10', vest: '#2c3c78', vestD: '#2e8a4a', pants: '#1c1c22', mustache: true, felt: '#6a4a30', noPack: true },
    giso:    { skin: '#e0a87c', shade: '#ae7a54', hair: '#14100e', vest: '#6a7a34', vestD: '#4a5622', pants: '#3c3426', long: true, band: '#25c4b4', cuff: '#c8783a', noPack: true },
    asman:   { skin: '#e8b48c', shade: '#b8845c', hair: '#e6c76a', vest: '#2748b8', vestD: '#18307c', pants: '#2748b8', cape: '#c3232a', boots: '#c3232a', bootTrim: '#e8b020', flagCape: true, epaulet: '#e8b020', eagleEmblem: true, goldBelt: true, wide: 2, noPack: true },
    grunt:  { skin: '#dba882', shade: '#a87656', hair: '#111', vest: '#8a7e44', vestD: '#625a2e', pants: '#514a32', mask: '#1b1b1b' },
    bomber: { skin: '#dba882', shade: '#a87656', hair: '#111', vest: '#c02a20', vestD: '#78140e', pants: '#514a32', mask: '#1b1b1b', tnt: true },
    heavy:  { skin: '#c99068', shade: '#966444', hair: '#111', vest: '#939050', vestD: '#646232', pants: '#3d3828', mask: '#26262a', helmet: '#5c6040', wide: 2 },
    sniper: { skin: '#dba882', shade: '#a87656', hair: '#111', vest: '#52664a', vestD: '#374632', pants: '#2f362a', mask: '#32382c', band: '#b0241c' },
    hostage:{ skin: '#e8ac7c', shade: '#b97a52', hair: '#8a5424', vest: '#e0dac8', vestD: '#aca690', pants: '#566686', beard: true },
  };

  // حالت پاها: [x پای عقب، بالا آمدن، x پای جلو، بالا آمدن]
  const POSES = {
    idle0: [13, 0, 19, 0], idle1: [13, 0, 19, 0],
    run0: [10, 0, 22, 1], run1: [15, 3, 18, 0], run2: [22, 1, 10, 0], run3: [18, 0, 15, 3],
    jump: [13, 4, 20, 2], fall: [11, 1, 21, 3], land: [11, 0, 21, 0],
    climb0: [13, 4, 19, 0], climb1: [13, 0, 19, 4], wall: [16, 3, 19, 0],
  };
  const tint = (hex, k) => {
    const n = parseInt(hex.slice(1).replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3'), 16);
    const c = v => Math.round(clamp(k > 0 ? v + (255 - v) * k : v * (1 + k), 0, 255));
    return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
  };

  // بدن رو به راست، بوم ۴۰×۳۴؛ کف پا پایین بوم و وسط بدن x=18
  function man(kind, pose) {
    return get(`man:${kind}:${pose}`, 40, 34, r => {
      const L = LOOKS[kind], wd = L.wide || 0;
      const [bx, bl, fx, fl] = POSES[pose];
      const y = (pose === 'idle1' || pose === 'run1' || pose === 'run3') ? 1 : pose === 'land' ? 3 : 0;
      const leg = (x, lift, dark) => {
        const top = 24 + Math.min(y, 2) - Math.min(lift, 2), col = dark ? tint(L.pants, -0.3) : L.pants;
        const boot = L.boots || '#221710';
        r(x, top, 4, 31 - lift - top, col); r(x, top, 1, 31 - lift - top, tint(col, 0.18)); r(x + 1, top + 2, 3, 1, tint(col, -0.35));
        r(x, 29 - lift, 5, 4, boot); r(x + 3, 29 - lift, 2, 1, L.boots ? tint(boot, 0.35) : '#5a4430'); r(x, 32 - lift, 6, 1, tint(boot, -0.45));
        if (L.bootTrim) { r(x, 28 - lift, 6, 1, L.bootTrim); r(x + 4, 29 - lift, 1, 4, tint(L.bootTrim, -0.15)); r(x, 28 - lift, 3, 1, '#ffe6a0'); }
        if (L.metalSuit) { r(x + 1, top + 5, 3, 2, '#e8b020'); r(x + 1, top + 5, 3, 1, '#ffd860'); }
      };
      leg(bx, bl, true); leg(fx, fl, false);
      const tx = 13 - wd, tw = 11 + wd * 2, v = L.vest;
      // کوله یا مخزن پشت
      const packCol = L.tank || (L.mask || L.noPack ? null : tint(v, -0.18));
      if (L.wings) for (let i = 0; i < 8; i++) { const c = i % 2 ? '#c8783a' : '#25b4a8'; r(tx - 3 - i, 8 + y + i * 2, 5, 3, c); r(tx - 4 - i, 10 + y + i * 2, 3, 4, tint(c, -0.25)); }
      if (L.flagCape) {                                 // شنل پرچم: نوار سفید و میدان آبی روی سرخی
        const c = L.cape, wh = '#efe6d4', bl = '#1b3a94';
        r(tx - 4, 10 + y, 4, 15, c); r(tx - 4, 10 + y, 4, 1, tint(c, 0.4));
        r(tx - 7, 14 + y, 3, 10, wh);
        r(tx - 7, 16 + y, 3, 2, c); r(tx - 7, 20 + y, 3, 2, c);
        r(tx - 9, 18 + y, 2, 6, tint(c, -0.25)); r(tx - 9, 20 + y, 2, 1, wh);
        r(tx - 4, 10 + y, 2, 3, bl); r(tx - 3, 11 + y, 1, 1, wh);
        r(tx - 4, 24 + y, 6, 1, tint(c, -0.35));
      } else if (L.cape) {                              // شنل قرمز پشت شانه
        r(tx - 5, 10 + y, 6, 15, L.cape); r(tx - 5, 10 + y, 6, 1, tint(L.cape, 0.35));
        r(tx - 8, 13 + y, 4, 12, tint(L.cape, -0.15)); r(tx - 10, 17 + y, 3, 9, tint(L.cape, -0.3));
        r(tx - 8, 19 + y, 4, 1, tint(L.cape, -0.4)); r(tx - 5, 23 + y, 6, 2, tint(L.cape, -0.25));
      }
      if (L.mech) { r(tx - 4, 8 + y, 3, 14, '#5a5048'); r(tx - 5, 7 + y, 5, 2, '#2c2824'); r(tx - 9, 6 + y, 13, 1, '#c9ced6'); }
      if (packCol) { r(tx - 3, 14 + y, 4, 8, packCol); r(tx - 3, 14 + y, 4, 1, tint(packCol, 0.3)); r(tx - 3, 20 + y, 4, 2, tint(packCol, -0.3)); }
      r(tx - 1, 14 + y, 3, 8, L.shade); r(tx - 1, 14 + y, 3, 3, tint(v, -0.15));          // بازوی عقب
      r(tx, 13 + y, tw, 7, v); r(tx + 1, 20 + y, tw - 2, 5, L.vestD);
      if (L.blood) { r(tx + 2, 15 + y, 3, 2, '#8a1414'); r(tx + 6, 17 + y, 2, 2, '#6a0a0a'); r(tx + 4, 19 + y, 2, 1, '#7a1010'); }
      r(tx, 13 + y, tw, 1, tint(v, 0.28)); r(tx + tw - 2, 15 + y, 2, 5, tint(v, -0.18));
      r(tx + 2, 17 + y, 3, 3, tint(v, -0.2)); r(tx + tw - 4, 17 + y, 3, 3, tint(v, -0.2));
      r(tx + 1, 23 + y, tw - 2, 2, '#2a1c10'); r(18, 23 + y, 2, 2, '#d9b24a');
      if (L.goldBelt) {                                // میان‌تنهٔ سرخ با ستاره و کمربند طلایی
        r(tx + 1, 20 + y, tw - 2, 3, '#a81c22');
        r(tx + 2, 21 + y, 1, 1, '#d8d8d8'); r(tx + 5, 20 + y, 1, 1, '#d8d8d8'); r(tx + 8, 21 + y, 1, 1, '#d8d8d8'); r(tx + 11, 20 + y, 1, 1, '#d8d8d8');
        r(tx + 1, 23 + y, tw - 2, 2, '#a81c22'); r(16, 23 + y, 4, 2, L.goldBelt); r(17, 23 + y, 2, 1, '#ffe6a0');
      }
      if (!L.metalSuit && !L.flagCape) for (let i = 0; i < 5; i++) r(tx + 1 + i * 2, 14 + y + i, 2, 1, i % 2 ? '#e8b83a' : '#8a6a1e');   // نوار فشنگ
      if (L.shirt) { r(17, 14 + y, 3, 8, L.shirt); r(16, 14 + y, 1, 3, tint(L.vest, 0.35)); r(20, 14 + y, 1, 3, tint(L.vest, 0.35)); }
      if (L.pauldron) { r(tx - 2, 12 + y, 6, 5, L.pauldron); r(tx - 2, 12 + y, 6, 1, tint(L.pauldron, 0.4)); r(tx + tw - 2, 13 + y, 3, 2, L.pauldron); }
      if (L.rag) { r(tx - 3, 16 + y, 4, 6, L.rag); r(tx - 3, 22 + y, 1, 3, L.rag); r(tx - 1, 22 + y, 1, 1, L.rag); }
      if (L.mech) { r(tx, 18 + y, tw, 1, '#c8783a'); for (let i = 1; i < tw; i += 4) r(tx + i, 15 + y, 1, 1, '#e8d8b0'); }
      if (L.tnt) { for (let i = 0; i < 4; i++) { r(tx + 1 + i * 3, 15 + y, 2, 7, '#ecd89c'); r(tx + 1 + i * 3, 14 + y, 1, 1, '#ff8a1e'); } r(tx, 18 + y, tw, 2, '#15100c'); }
      if (L.eagleEmblem) {                             // عقاب طلایی روی سینه
        const ex = tx + 4, ey = 13 + y;
        r(ex + 1, ey, 2, 1, '#ffd860'); r(ex + 5, ey, 2, 1, '#ffd860');   // نوک بال‌ها
        r(ex, ey + 1, 8, 1, '#e8b020'); r(ex + 1, ey + 2, 6, 1, '#c8961a');
        r(ex + 3, ey, 2, 1, '#fff0b0'); r(ex + 3, ey + 1, 2, 2, '#e8b020');
        r(ex + 3, ey + 3, 2, 1, '#c8961a');
      }
      if (L.arc) {                                     // واکنش‌گر قوس روی سینه
        const ax = tx + 5, ay = 15 + y;
        r(ax - 1, ay - 1, 8, 8, 'rgba(110,220,255,.22)');
        r(ax, ay, 6, 6, '#4a3c22'); r(ax, ay, 6, 1, '#8a7038');
        r(ax + 1, ay + 1, 4, 4, '#8fe8ff'); r(ax + 2, ay + 2, 2, 2, '#ffffff');
      }
      if (L.metalSuit) {                               // صفحات زره قرمز و طلایی
        r(tx, 13 + y, tw, 1, '#ff7a5e');
        r(tx, 14 + y, 1, 8, '#e8b020'); r(tx + tw - 1, 14 + y, 1, 8, '#b88a14');
        r(tx + 2, 14 + y, 3, 1, '#e8503c'); r(tx + tw - 5, 14 + y, 3, 1, '#e8503c');
        r(tx + 1, 22 + y, tw - 2, 2, '#a81c22'); r(tx + 1, 22 + y, tw - 2, 1, '#e8503c');
        r(tx + 2, 20 + y, 2, 2, '#8a1410'); r(tx + tw - 4, 20 + y, 2, 2, '#8a1410');
        r(tx + 2, 18 + y, 1, 1, '#ff9a84'); r(tx + tw - 3, 18 + y, 1, 1, '#ff9a84');
        r(tx + 4, 17 + y, 2, 3, '#8a1410'); r(tx + tw - 6, 17 + y, 2, 3, '#8a1410');
      }
      if (L.epaulet) {                                 // سردوشی‌های عقاب طلایی
        r(tx - 1, 12 + y, 3, 2, L.epaulet); r(tx + tw - 1, 12 + y, 3, 2, L.epaulet);
        r(tx - 1, 12 + y, 3, 1, '#ffe6a0'); r(tx + tw - 1, 12 + y, 3, 1, '#ffe6a0');
        r(tx - 1, 14 + y, 3, 1, '#a87810'); r(tx + tw - 1, 14 + y, 3, 1, '#a87810');
      }
      // سرِ کوچک‌تر با فک چهارگوش
      const face = L.mask || L.skin;
      r(16, 11 + y, 7, 3, L.mask || L.shade);
      r(14, 4 + y, 11, 9, face); r(15, 13 + y, 9, 1, L.mask || L.shade); r(14, 4 + y, 3, 9, L.mask ? tint(L.mask, -0.2) : L.shade);
      if (L.mask) {
        r(18, 7 + y, 7, 3, L.skin); r(19, 8 + y, 2, 1, '#120a08'); r(23, 8 + y, 2, 1, '#120a08'); r(18, 7 + y, 7, 1, L.shade);
        r(14, 4 + y, 11, 1, '#4a4a50'); r(19, 11 + y, 5, 1, '#000');
      } else {
        r(18, 6 + y, 7, 2, L.shade);                                     // سایهٔ ابرو
        r(19, 7 + y, 2, 1, '#1a0e0a'); r(23, 7 + y, 2, 1, '#1a0e0a'); r(18, 6 + y, 3, 1, tint(L.hair, -0.2)); r(22, 6 + y, 3, 1, tint(L.hair, -0.2));
        r(24, 8 + y, 2, 2, L.skin); r(24, 10 + y, 2, 1, L.shade); r(20, 11 + y, 4, 1, '#5a2018'); r(17, 8 + y, 2, 3, L.shade);
        if (!L.bald) { r(14, 2 + y, 11, 3, L.hair); r(13, 3 + y, 4, 7, L.hair); r(16, 1 + y, 7, 1, L.hair); r(15, 2 + y, 6, 1, tint(L.hair, 0.25)); }
        else { r(15, 3 + y, 9, 1, L.skin); r(18, 4 + y, 4, 1, tint(L.skin, 0.3)); }
        if (L.long) { r(11, 4 + y, 4, 10, L.hair); r(10, 9 + y, 3, 7, tint(L.hair, -0.2)); }
        if (L.stubble) { r(17, 10 + y, 7, 3, tint(L.skin, -0.32)); r(20, 11 + y, 4, 1, '#4a1a14'); }
        if (L.beard) { r(16, 9 + y, 10, 5, L.hair); r(18, 14 + y, 7, 3, L.hair); r(20, 11 + y, 4, 1, '#7a3a2c'); r(17, 10 + y, 2, 6, tint(L.hair, 0.2)); }
        if (L.mustache) { r(19, 10 + y, 7, 2, L.hair); r(25, 11 + y, 1, 3, L.hair); }
        if (L.scar) { r(21, 4 + y, 1, 3, '#ecc0a0'); r(22, 8 + y, 1, 3, '#ecc0a0'); }
        if (L.paint) { r(17, 9 + y, 5, 1, L.paint); r(18, 11 + y, 2, 2, L.paint); }
      }
      if (L.faceplate) {                               // کلاه‌خود فلزی با شکاف چشم
        r(13, 2 + y, 13, 7, L.faceplate); r(14, 4 + y, 11, 8, L.faceplate); r(13, 2 + y, 13, 1, tint(L.faceplate, 0.4));
        r(14, 9 + y, 11, 1, tint(L.faceplate, -0.35)); r(16, 11 + y, 7, 2, tint(L.faceplate, -0.2)); r(17, 11 + y, 5, 1, '#7a1410');
        r(17, 6 + y, 3, 2, '#dff6ff'); r(21, 6 + y, 3, 2, '#dff6ff'); r(18, 6 + y, 1, 1, '#fff'); r(22, 6 + y, 1, 1, '#fff');
      }
      if (L.halfmask) { r(16, 9 + y, 10, 5, L.halfmask); r(16, 9 + y, 10, 1, tint(L.halfmask, 0.3)); r(13, 11 + y, 4, 2, L.halfmask); }
      if (L.thermal) { r(17, 6 + y, 10, 3, '#23262c'); r(18, 6 + y, 3, 3, '#ff8a1e'); r(23, 6 + y, 3, 3, '#ff8a1e'); r(19, 6 + y, 1, 1, '#ffe0a0'); r(24, 6 + y, 1, 1, '#ffe0a0'); }
      if (L.felt) { r(14, 2 + y, 11, 4, L.felt); r(16, 0 + y, 7, 2, L.felt); r(15, 2 + y, 7, 1, tint(L.felt, 0.25)); }
      if (L.turban) { r(13, 2 + y, 13, 4, L.turban); r(15, 0 + y, 9, 2, L.turban); r(14, 3 + y, 11, 1, tint(L.turban, -0.25)); r(11, 5 + y, 3, 6, L.turban); }
      if (L.cuff) r(tx - 1, 18 + y, 3, 2, L.cuff);
      if (L.goggles) { r(14, 3 + y, 12, 2, '#222226'); r(18, 2 + y, 3, 3, '#7fe0ff'); r(23, 2 + y, 3, 3, '#7fe0ff'); }
      if (L.shades) { r(14, 3 + y, 12, 2, '#1a1a1a'); r(15, 2 + y, 2, 3, '#2a2a2a'); r(18, 2 + y, 3, 3, '#2a2a2a'); r(23, 2 + y, 3, 3, '#2a2a2a'); r(26, 2 + y, 2, 3, '#2a2a2a'); r(14, 5 + y, 12, 1, '#0a0a0a'); }
      if (L.band) { r(13, 4 + y, 12, 2, L.band); r(13, 4 + y, 12, 1, tint(L.band, 0.3)); r(9, 5 + y, 4, 2, L.band); r(7, 7 + y, 4, 2, tint(L.band, -0.25)); }
      if (L.cap) { r(14, 2 + y, 11, 4, L.cap); r(15, 1 + y, 8, 1, L.cap); r(23, 5 + y, 5, 2, tint(L.cap, -0.35)); r(19, 3 + y, 2, 2, '#f2c230'); }
      if (L.helmet) { r(13, 2 + y, 13, 5, L.helmet); r(15, 1 + y, 9, 1, L.helmet); r(14, 3 + y, 7, 1, tint(L.helmet, 0.3)); r(13, 6 + y, 13, 1, tint(L.helmet, -0.4)); }
      if (L.hat) { r(11, 5 + y, 17, 2, L.hat); r(15, 1 + y, 9, 4, L.hat); r(15, 4 + y, 9, 1, '#463e22'); r(16, 1 + y, 5, 1, tint(L.hat, 0.25)); }
      if (L.scarf) { r(15, 11 + y, 11, 3, L.scarf); r(10, 13 + y, 7, 2, L.scarf); r(7, 15 + y, 5, 2, tint(L.scarf, -0.25)); r(18, 10 + y, 8, 1, L.scarf); }
      if (kind === 'ahangar') {                        // جمجمهٔ فلزی T-800: کروم بزرگ، چشم‌های قرمز درخشان
        const S = '#c8d0d8', SL = '#f0f4f8', SD = '#707880', D = '#1a1a20', E = '#ff1010', EL = '#ff5050', EG = '#ff0000';
        // جمجمهٔ کروم بزرگ (15 پیکسل عرض، 11 پیکسل ارتفاع)
        r(12, 2 + y, 15, 11, S);
        // روشنایی بالا/چپ
        r(12, 2 + y, 15, 1, SL); r(13, 2 + y, 11, 1, SL); r(12, 3 + y, 4, 8, SL);
        r(13, 3 + y, 2, 2, SL); r(14, 3 + y, 1, 1, SL);
        // سایه راست/پایین
        r(24, 3 + y, 3, 9, SD); r(20, 11 + y, 7, 2, SD); r(12, 12 + y, 15, 1, D);
        r(13, 3 + y, 1, 7, SD); r(25, 4 + y, 2, 7, D); r(23, 4 + y, 1, 6, SD);
        // حفره‌های چشم (تیره و بزرگ)
        r(13, 5 + y, 6, 4, D); r(20, 5 + y, 6, 4, D);
        r(14, 5 + y, 4, 1, '#0a0a0a'); r(21, 5 + y, 4, 1, '#0a0a0a');
        r(14, 8 + y, 4, 1, '#0a0a0a'); r(21, 8 + y, 4, 1, '#0a0a0a');
        // چشم‌های قرمز درخشان (بزرگتر)
        r(14, 6 + y, 4, 2, E); r(21, 6 + y, 4, 2, E);
        r(15, 6 + y, 2, 2, EL); r(22, 6 + y, 2, 2, EL);
        r(14, 6 + y, 1, 1, EG); r(21, 6 + y, 1, 1, EG);
        r(17, 6 + y, 1, 2, '#ff8080'); r(24, 6 + y, 1, 2, '#ff8080');
        // بینی (کوچک و تیره)
        r(19, 9 + y, 2, 1, SD); r(18, 10 + y, 1, 1, SD); r(20, 10 + y, 1, 1, SD);
        // دهان/دندان‌ها (فلزی)
        r(14, 10 + y, 11, 2, S);
        r(15, 10 + y, 1, 2, D); r(17, 10 + y, 1, 2, D); r(19, 10 + y, 1, 2, D); r(21, 10 + y, 1, 2, D); r(23, 10 + y, 1, 2, D);
        r(14, 11 + y, 11, 1, SD);
        // خط فک
        r(12, 11 + y, 2, 1, D); r(25, 11 + y, 2, 1, D);
        // جزئیات بالای جمجمه (پیشانی)
        r(16, 2 + y, 7, 1, SL); r(18, 3 + y, 3, 1, SL);
        r(13, 4 + y, 1, 3, SD); r(26, 4 + y, 1, 3, D);
        // خط عمودی وسط (شکاف جمجمه)
        r(19, 3 + y, 1, 7, SD);
        // خط افقی (پیشانی)
        r(14, 4 + y, 11, 1, SD);
      }
      if (kind === 'asman') {                          // هوملندر: موی بلوند شانه‌شده، چشم آبی، فک و لبخند
        const H = '#e6c76a', HD = '#b8912e', HL = '#ffe89a', S = L.skin, SD = L.shade;
        r(14, 2 + y, 8, 2, H); r(15, 1 + y, 6, 1, H); r(14, 3 + y, 11, 2, H);
        r(15, 2 + y, 5, 1, HL); r(13, 4 + y, 3, 5, H); r(13, 4 + y, 2, 4, HL);
        r(21, 2 + y, 3, 1, HD); r(24, 3 + y, 1, 2, HD); r(19, 3 + y, 3, 1, tint(H, 0.25));
        r(15, 5 + y, 10, 8, S); r(15, 5 + y, 10, 1, tint(S, 0.2)); r(24, 6 + y, 2, 5, S); r(24, 11 + y, 2, 1, SD);
        r(18, 6 + y, 3, 1, HD); r(22, 6 + y, 3, 1, HD);
        r(19, 7 + y, 2, 1, '#2f6fbf'); r(23, 7 + y, 2, 1, '#2f6fbf');
        r(19, 7 + y, 1, 1, '#eaf6ff'); r(23, 7 + y, 1, 1, '#eaf6ff');
        r(23, 8 + y, 2, 2, SD); r(20, 10 + y, 3, 1, '#9a4a3a'); r(20, 11 + y, 3, 1, tint(S, 0.14));
        r(17, 9 + y, 2, 3, tint(S, 0.12)); r(22, 11 + y, 3, 1, SD); r(16, 12 + y, 9, 1, SD);
        r(21, 1 + y, 3, 2, H); r(22, 1 + y, 2, 1, HL); r(24, 2 + y, 1, 2, HD);
        r(15, 12 + y, 10, 1, L.vestD);
      }
    }, true);
  }

  // دست جلو و سلاح (درشت و کلفت)؛ نقطهٔ شانه (۸،۸) است
  function arm(kind) {
    return get('arm:' + kind, 48, 22, r => {
      const L = LOOKS[kind];
      const hand = (x, y) => { r(x, y, 5, 5, L.skin); r(x, y, 5, 1, tint(L.skin, 0.25)); r(x, y + 4, 5, 1, L.shade); r(x + 2, y + 1, 1, 3, L.shade); };
      const armBase = () => { r(6, 6, 5, 5, L.vest); r(6, 6, 5, 1, tint(L.vest, 0.3)); r(7, 10, 4, 5, L.skin); r(9, 13, 8, 3, L.skin); r(7, 15, 10, 1, L.shade); };
      const metal = (x, y, w, h, c) => { r(x, y, w, h, c); r(x, y, w, 1, tint(c, 0.4)); r(x, y + h - 1, w, 1, tint(c, -0.4)); };
      switch (kind) {
        case 'raad': armBase(); metal(6, 9, 7, 4, '#6a4424'); metal(12, 7, 17, 7, '#454852'); metal(29, 8, 9, 3, '#2c2e36'); r(36, 7, 2, 5, '#17181c');
          r(18, 14, 4, 7, '#25262c'); r(19, 19, 4, 3, '#25262c'); metal(14, 5, 8, 2, '#2c2e36'); for (let i = 0; i < 4; i++) r(23 + i * 2, 9, 1, 3, '#17181c'); hand(14, 12); break;
        case 'kooh': armBase(); metal(4, 9, 11, 6, '#7a4c26'); metal(15, 7, 23, 4, '#8a8f98'); metal(15, 11, 23, 3, '#5c616a'); r(37, 7, 2, 7, '#222'); metal(20, 14, 11, 4, '#9a6634'); hand(14, 12); break;
        case 'shoale': armBase(); metal(10, 7, 19, 7, '#8c929c'); metal(29, 6, 6, 9, '#4a4e56'); r(35, 9, 4, 3, '#222'); r(39, 9, 2, 2, '#6ad4ff'); metal(15, 14, 8, 5, '#e0aa22'); r(12, 9, 2, 3, '#c0302a'); hand(13, 12); break;
        case 'tir': metal(1, 1, 40, 10, '#5f8c3c'); metal(0, 0, 5, 12, '#3c5a26'); metal(37, 0, 7, 12, '#3c5a26'); r(43, 2, 3, 8, '#101010');
          r(9, 1, 2, 10, '#33501f'); r(32, 1, 2, 10, '#33501f'); metal(16, 0, 8, 3, '#303238'); r(14, 4, 4, 4, '#c0302a'); r(15, 5, 2, 2, '#fff'); r(21, 11, 4, 5, '#23262a'); r(32, 11, 4, 5, '#23262a'); armBase(); hand(19, 11); hand(30, 11); break;
        case 'sayeh': armBase(); metal(16, 9, 3, 9, '#d9b24a'); metal(9, 12, 7, 3, '#4a1e2a'); metal(19, 11, 24, 4, '#dce8f0'); r(43, 11, 3, 2, '#dce8f0'); hand(12, 11); break;
        case 'oghab': armBase(); metal(3, 9, 15, 6, '#6a4a28'); metal(17, 8, 18, 5, '#3c3f47'); metal(35, 9, 11, 3, '#2a2c32'); r(45, 8, 2, 5, '#111'); metal(15, 2, 16, 5, '#22242a'); r(30, 3, 2, 3, '#7fe0ff'); r(19, 7, 2, 2, '#111'); r(27, 7, 2, 2, '#111'); r(22, 13, 4, 5, '#222'); hand(15, 12); break;
        case 'nila': armBase(); metal(15, 7, 12, 4, '#c8ccd4'); metal(15, 10, 4, 5, '#3a3c44'); metal(12, 13, 12, 4, '#8a8e98'); metal(12, 16, 4, 4, '#2c2e36'); hand(13, 10); break;
        case 'poolad': armBase(); metal(10, 7, 20, 9, '#59636e'); metal(30, 6, 6, 11, '#333b44'); r(34, 9, 4, 5, '#4fffe0'); r(35, 10, 2, 3, '#fff'); r(14, 9, 3, 5, '#4fffe0'); r(20, 9, 3, 5, '#4fffe0'); hand(14, 13); break;
        case 'meh': armBase(); hand(14, 11); metal(19, 12, 4, 3, '#4a2c18'); metal(23, 12, 11, 3, '#d8e4ec'); r(34, 13, 2, 1, '#fff'); break;
        case 'azar': armBase(); metal(9, 9, 15, 6, '#46405a'); metal(24, 10, 13, 3, '#8a86a0'); for (let i = 0; i < 3; i++) r(25 + i * 4, 8, 2, 7, '#3fd0ff'); r(37, 9, 3, 5, '#e8faff'); hand(13, 12); break;
        case 'hunter': armBase(); metal(7, 10, 6, 5, '#b07a3a'); metal(3, 12, 30, 2, '#6a6e78'); metal(33, 11, 6, 4, '#dce8ee'); r(39, 12, 4, 2, '#dce8ee'); metal(0, 11, 4, 4, '#dce8ee'); r(18, 11, 3, 4, '#2f9a92'); hand(13, 11); break;
        case 'ahangar': {                                // زره نقره‌ای/فلزی؛ شلیک از کف دست باز
          const R = '#4a4a52', RD = '#2a2a30', RL = '#7a7a82', G = '#c0c8d0', GD = '#8a9098', GL = '#e0e8f0';
          metal(4, 5, 8, 9, G); r(4, 5, 8, 1, GL); r(4, 13, 8, 1, GD); r(9, 7, 1, 6, '#fff0b0');
          metal(12, 6, 11, 7, R); r(12, 6, 11, 1, RL); r(12, 12, 11, 1, RD); r(16, 7, 1, 5, RD);
          metal(23, 6, 4, 7, G); r(23, 6, 4, 1, GL); r(24, 8, 1, 3, GD);
          metal(27, 6, 10, 7, R); r(27, 6, 10, 1, RL); r(27, 12, 10, 1, RD); r(30, 7, 1, 5, RD);
          metal(37, 5, 6, 9, G); r(37, 5, 6, 1, GL); r(37, 13, 6, 1, GD);
          r(43, 6, 5, 8, R); r(43, 6, 5, 1, RL); r(43, 13, 5, 1, RD);
          r(44, 8, 4, 5, '#ff4040'); r(45, 9, 2, 3, '#ff2020'); r(45, 9, 1, 1, '#fff');
          r(42, 8, 1, 1, '#bff6ff'); r(42, 12, 1, 1, '#bff6ff');
          break;
        }
        case 'asman': {                                  // آستین آبی و مشت با دستکش قرمز
          const C = '#2748b8', CD = '#18307c', CL = '#5a7ae0', R = '#c3232a', RD = '#8a1216', RL = '#e8503c', G = '#e8b020';
          r(6, 6, 6, 6, C); r(6, 6, 6, 1, CL); r(6, 11, 6, 1, CD);
          r(12, 7, 7, 5, C); r(12, 7, 7, 1, CL); r(12, 11, 7, 1, CD);
          r(18, 7, 9, 5, R); r(18, 7, 9, 1, RL); r(18, 11, 9, 1, RD);
          r(26, 6, 5, 7, R); r(26, 6, 5, 1, RL); r(26, 12, 5, 1, RD);
          r(17, 7, 1, 5, G); r(30, 9, 1, 2, '#f07060'); r(28, 8, 1, 1, '#f07060');
          break;
        }
        case 'jasem': armBase(); metal(15, 7, 13, 4, '#d4d8e0'); metal(15, 10, 4, 5, '#6a6e78'); metal(12, 13, 13, 4, '#b8bcc6'); metal(12, 16, 4, 4, '#5a5e68'); hand(13, 10); break;
        case 'ismail': armBase(); metal(14, 10, 14, 2, '#7a5230'); metal(28, 7, 3, 5, '#e0eaf0'); metal(30, 5, 7, 3, '#e0eaf0'); metal(36, 7, 3, 5, '#e0eaf0'); hand(13, 9); break;
        case 'giso': armBase(); metal(15, 10, 4, 5, '#c8783a'); metal(19, 9, 18, 5, '#e0eaf0'); r(37, 10, 3, 3, '#e0eaf0'); metal(9, 13, 3, 8, '#6a4424'); metal(6, 18, 9, 4, '#8a8e98'); hand(12, 10); break;
        case 'asman': armBase(); metal(6, 6, 5, 5, L.vest); r(9, 11, 9, 4, L.skin); r(9, 14, 9, 1, L.shade); hand(17, 11); break;   // دست خالی، پرتو از چشم
        case 'grunt': armBase(); metal(5, 9, 8, 5, '#6a4424'); metal(12, 8, 18, 5, '#3a3c44'); metal(30, 9, 7, 3, '#25262c'); r(18, 13, 3, 6, '#222'); r(20, 17, 3, 3, '#222'); hand(14, 12); break;
        case 'heavy': armBase(); metal(10, 6, 17, 12, '#5c626c'); metal(27, 7, 17, 3, '#b8bec6'); metal(27, 11, 17, 3, '#9097a0'); metal(27, 15, 17, 3, '#6c727a'); metal(40, 6, 3, 13, '#34373e'); metal(13, 17, 9, 4, '#d9a521'); hand(15, 10); break;
        case 'sniper': armBase(); metal(7, 10, 32, 4, '#54391e'); metal(39, 11, 7, 2, '#222'); metal(18, 6, 11, 4, '#17181c'); hand(14, 12); break;
        default: r(5, 6, 6, 6, L.vest); r(6, 11, 6, 9, L.skin); r(6, 11, 2, 9, tint(L.skin, 0.2)); r(6, 19, 7, 3, L.shade);   // دست خالی
      }
    }, true);
  }

  /* ─────────── قهرمان‌های HD ───────────
     همان بوم منطقی ۴۰×۳۴ ولی با رزولوشن سه‌برابر و خطوط نرم؛
     بدن با مسیر و منحنی کشیده می‌شود تا نسبت‌ها و برجستگی‌های واقعی داشته باشد. */
  const cv = (g, pts, close) => {
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    if (close !== false) g.closePath();
  };
  const poly = (g, pts, col) => { g.fillStyle = col; cv(g, pts); g.fill(); };
  const limb = (g, pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; cv(g, pts, false); g.stroke(); };
  const oval = (g, x, y, rx, ry, col, rot) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 6.2832); g.fill(); };

  const HD = {
    asman: { suit: '#2a4ec4', suitD: '#1a307c', suitL: '#4f74e8', cape: '#c3232a', capeD: '#84141a', gold: '#e8b020', goldL: '#ffd860', goldD: '#a87810',
             skin: '#e8b48c', skinD: '#c48c62', skinDD: '#9a6644', hair: '#e6c76a', hairL: '#f8e7a6', hairD: '#b68f34', boot: '#b81f26', glove: '#c3232a' },
    ahangar: { red: '#4a4a52', redL: '#7a7a82', redD: '#2a2a30', gold: '#c0c8d0', goldL: '#e0e8f0', goldD: '#8a9098', eye: '#ff2020', arc: '#8fe8ff', dark: '#1a1a20' },
  };

  function hdMan(kind, pose) {
    const C = HD[kind], hero = kind === 'asman';
    const [bx, bl, fx, fl] = POSES[pose];
    return get('hd:' + kind + ':' + pose, 40, 34, (r, g) => {
      g.save();

      /* --- پاها: ران و ساق با زانو، بعد پوتین --- */
      const leg = (hipX, footX, lift, back) => {
        const kneeX = (hipX + footX) / 2, kneeY = 27.0 - lift * 0.7, ankleY = 32.2 - lift;
        const base = hero ? (back ? C.suitD : C.suit) : (back ? C.redD : C.red);
        limb(g, [[hipX, 21.6], [kneeX, kneeY]], 4.0, base);
        limb(g, [[kneeX, kneeY], [footX, ankleY]], 3.0, base);
        if (!back) limb(g, [[hipX + 0.3, 22.0], [kneeX + 0.3, kneeY - 0.4]], 0.9, hero ? C.suitL : C.redL);
        if (!hero) { oval(g, kneeX, kneeY - 0.1, 1.15, 0.95, C.gold); oval(g, kneeX, kneeY - 0.4, 0.75, 0.4, C.goldL); }
        const top = 29.2 - lift, bot = 33.5, bc = hero ? C.boot : C.red;
        poly(g, [[footX - 1.9, top], [footX + 1.6, top], [footX + 1.8, bot - 1.0], [footX + 3.0, bot - 0.6], [footX + 3.2, bot], [footX - 2.0, bot]], bc);
        poly(g, [[footX - 2.0, bot - 0.6], [footX + 3.2, bot - 0.6], [footX + 3.2, bot], [footX - 2.0, bot]], hero ? '#3a1013' : '#3a100c');
        oval(g, footX - 0.2, top + 1.6, 0.55, 1.4, hero ? '#e0503a' : C.redL);
        g.fillStyle = C.gold; g.fillRect(footX - 1.9, top, 3.5, 0.7);
        if (!hero) oval(g, footX + 1.9, bot - 1.5, 0.85, 0.75, C.gold);
      };
      leg(16.7, bx + 1.0, bl, true);
      leg(19.4, fx, fl, false);

      /* --- شنل هوملندر: پرچم با نوار سفید و میدان آبی و ستاره --- */
      if (hero) {
        const cape = [[14.5, 11.0], [13.0, 11.3], [10.6, 13.8], [8.6, 18.2], [7.0, 23.4], [6.6, 29.8], [8.1, 30.4], [9.6, 26.2], [10.5, 21.6], [11.9, 16.4], [13.6, 12.6]];
        poly(g, cape, C.cape);
        g.save(); cv(g, cape); g.clip();
        g.fillStyle = '#efe6d4';
        for (let i = 0; i < 4; i++) g.fillRect(5.6, 19.6 + i * 2.7, 9.4, 0.75);
        g.fillStyle = '#1b3a94'; g.fillRect(5.6, 11.2, 5.0, 4.6);
        g.fillStyle = '#efe6d4';
        for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) g.fillRect(6.4 + i * 1.6, 12.0 + j * 1.7, 0.55, 0.55);
        g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(12.6, 10.6, 3.2, 20);
        g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(8.8, 18.0, 1.0, 12);
        g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(6.0, 24.4, 5.4, 1.0);
        g.restore();
        g.strokeStyle = 'rgba(40,8,10,.55)'; g.lineWidth = 0.7; cv(g, cape); g.stroke();
      }

      /* --- بازوی عقب --- */
      limb(g, [[15.0, 13.2], [13.8, 17.4], [14.6, 20.4]], hero ? C.suitD : C.redD, 3.0);
      if (!hero) oval(g, 14.8, 20.8, 1.7, 1.55, C.redD);

      /* --- تنه --- */
      const torso = [[13.1, 12.3], [18.1, 11.2], [23.1, 12.4], [23.6, 16.2], [22.2, 20.6], [18.1, 21.8], [13.9, 20.6], [12.7, 16.2]];
      poly(g, torso, hero ? C.suit : C.red);
      g.save(); cv(g, torso); g.clip();
      g.fillStyle = hero ? 'rgba(10,20,70,.28)' : 'rgba(70,4,4,.35)'; g.fillRect(11.5, 11.0, 3.4, 11.5);
      g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(20.0, 12.2, 3.4, 4.6);
      if (hero) {
        /* میان‌تنهٔ سرخ با ستاره‌های ریز و کمربند طلایی */
        g.fillStyle = C.cape; g.fillRect(12.0, 19.0, 12.0, 2.4);
        g.fillStyle = '#dcdcdc';
        for (let i = 0; i < 4; i++) g.fillRect(13.0 + i * 2.6, 19.6, 0.6, 0.6);
        g.fillStyle = C.gold; g.fillRect(12.0, 20.7, 12.0, 1.15);
        g.fillStyle = C.goldL; g.fillRect(16.6, 20.7, 3.4, 1.15);
        g.fillStyle = C.capeD; g.fillRect(17.6, 20.95, 1.4, 0.65);
      } else {
        /* صفحات زره: طلای پهلوانی، خطوط شکم، سینهٔ برجسته */
        g.fillStyle = C.gold; g.fillRect(16.0, 11.4, 0.9, 5.4);
        g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(19.4, 12.0, 4.0, 3.0);
        g.fillStyle = 'rgba(90,6,6,.55)'; g.fillRect(14.0, 17.2, 8.4, 0.55); g.fillRect(14.2, 18.6, 8.0, 0.5);
        g.fillStyle = C.gold; g.fillRect(12.6, 20.0, 11.0, 1.5);
        g.fillStyle = C.goldL; g.fillRect(13.0, 20.0, 10.2, 0.45);
      }
      g.restore();
      g.strokeStyle = hero ? 'rgba(8,14,40,.35)' : 'rgba(60,4,4,.45)'; g.lineWidth = 0.5; cv(g, torso); g.stroke();
      /* یقه */
      poly(g, [[16.2, 11.5], [18.2, 11.0], [20.3, 11.6], [18.2, 12.5]], hero ? C.suitD : C.goldD);

      if (hero) {
        /* عقاب طلایی روی سینه */
        poly(g, [[14.1, 14.9], [16.4, 13.7], [18.1, 14.5], [19.8, 13.7], [22.1, 14.9], [19.7, 16.1], [18.1, 15.5], [16.5, 16.1]], C.gold);
        poly(g, [[14.6, 14.8], [16.5, 14.0], [18.1, 14.7], [19.7, 14.0], [21.6, 14.8], [19.4, 15.5], [18.1, 15.1], [16.8, 15.5]], C.goldL);
        oval(g, 18.1, 13.9, 0.56, 0.5, C.goldL);
        poly(g, [[17.5, 15.9], [18.7, 15.9], [18.4, 17.0], [17.9, 17.0]], C.goldD);
        g.strokeStyle = 'rgba(90,60,6,.5)'; g.lineWidth = 0.3; poly(g, [[14.1, 14.9], [16.4, 13.7], [18.1, 14.5], [19.8, 13.7], [22.1, 14.9], [19.7, 16.1], [18.1, 15.5], [16.5, 16.1]]); g.stroke();
      } else {
        /* واکنش‌گر قوس */
        oval(g, 18.1, 15.2, 3.0, 2.7, 'rgba(120,225,255,.20)');
        oval(g, 18.1, 15.2, 2.1, 1.95, '#463716');
        oval(g, 18.1, 15.2, 1.75, 1.6, C.goldD);
        oval(g, 18.1, 15.2, 1.35, 1.25, '#e8fdff');
        oval(g, 18.1, 15.2, 0.9, 0.82, C.arc);
        oval(g, 18.1, 15.2, 0.42, 0.4, '#ffffff');
      }

      /* --- گردن و سر --- */
      poly(g, [[16.8, 9.0], [19.5, 9.1], [19.9, 11.0], [16.5, 10.9]], hero ? C.skinD : C.redD);
      if (hero) {
        poly(g, [[15.2, 6.4], [15.8, 9.0], [18.4, 10.3], [20.9, 9.1], [21.3, 6.5], [18.1, 8.4]], C.skin);
        oval(g, 18.05, 6.0, 3.15, 3.3, C.skin);
        oval(g, 16.5, 6.8, 1.0, 2.5, C.skinD);
        oval(g, 18.9, 5.4, 2.0, 1.4, C.skin);
        oval(g, 15.1, 7.0, 0.62, 0.85, C.skinD);
        /* چشم آبی، ابرو، بینی و دهان */
        oval(g, 19.5, 6.55, 0.85, 0.62, '#f6f2ea');
        oval(g, 19.7, 6.55, 0.42, 0.5, '#3a72b8');
        oval(g, 19.8, 6.55, 0.2, 0.26, '#0d1a24');
        oval(g, 19.5, 6.15, 0.9, 0.22, '#8a6a20');
        limb(g, [[19.0, 5.85], [20.6, 5.7]], 0.32, C.hairD);
        poly(g, [[21.0, 6.6], [21.55, 7.5], [20.9, 7.6]], C.skinD);
        limb(g, [[19.2, 8.55], [20.8, 8.6]], 0.34, '#8a4536');
        limb(g, [[19.3, 8.85], [20.6, 8.9]], 0.22, C.skinD);
        /* موی بلوند شانه‌شده */
        poly(g, [[14.7, 7.4], [14.8, 4.4], [16.2, 2.5], [18.3, 2.1], [20.4, 2.7], [21.4, 4.2], [21.6, 6.0], [20.8, 4.9], [18.4, 4.2], [16.0, 4.8], [15.4, 7.4]], C.hair);
        poly(g, [[19.6, 4.0], [21.2, 3.3], [22.2, 4.2], [22.3, 5.3], [21.2, 4.9], [20.2, 4.7]], C.hairL);
        poly(g, [[15.0, 6.8], [15.6, 4.6], [17.2, 3.4], [17.0, 4.6], [15.9, 6.6]], C.hair);
        poly(g, [[16.0, 3.6], [18.2, 2.6], [20.2, 3.1], [18.4, 3.4], [17.0, 4.0]], C.hairL);
        limb(g, [[15.2, 5.6], [15.4, 7.2]], 0.5, C.hairD);
      } else {
        /* کلاه‌خود ترمیناتور */
        const helm = [[14.5, 6.6], [14.9, 3.6], [16.4, 2.3], [18.4, 1.9], [20.3, 2.6], [21.4, 4.2], [21.7, 6.6], [21.2, 9.2], [19.4, 10.6], [17.0, 10.3], [15.0, 9.0]];
        poly(g, helm, C.red);
        g.save(); cv(g, helm); g.clip();
        g.fillStyle = C.redL; g.fillRect(14.4, 2.0, 3.4, 2.6);
        g.fillStyle = C.redD; g.fillRect(20.2, 5.0, 2.0, 6.0);
        g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(15.4, 2.6, 1.5, 1.2);
        g.restore();
        /* صورت‌پوش طلایی */
        const face = [[17.4, 3.9], [20.9, 4.6], [21.5, 6.6], [21.2, 8.6], [19.9, 9.9], [18.3, 9.9], [17.2, 8.4], [17.0, 6.3]];
        poly(g, face, C.gold);
        g.save(); cv(g, face); g.clip();
        g.fillStyle = C.goldL; g.fillRect(17.0, 3.6, 5.0, 1.5);
        g.fillStyle = C.goldD; g.fillRect(17.0, 8.2, 5.2, 2.0);
        g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(17.0, 6.4, 1.2, 3.6);
        g.restore();
        /* شکاف چشم‌ها و دهان */
        poly(g, [[18.1, 6.2], [19.5, 6.35], [19.4, 7.05], [18.1, 6.9]], C.dark);
        poly(g, [[20.2, 6.5], [21.5, 6.65], [21.4, 7.35], [20.2, 7.2]], C.dark);
        oval(g, 18.85, 6.6, 0.62, 0.42, 'rgba(150,240,255,.45)');
        oval(g, 20.85, 6.9, 0.62, 0.42, 'rgba(150,240,255,.45)');
        oval(g, 18.85, 6.6, 0.42, 0.28, C.eye);
        oval(g, 20.85, 6.9, 0.42, 0.28, C.eye);
        oval(g, 18.85, 6.6, 0.18, 0.13, '#ffffff');
        oval(g, 20.85, 6.9, 0.18, 0.13, '#ffffff');
        poly(g, [[18.8, 8.6], [20.4, 8.7], [20.4, 9.1], [18.8, 9.0]], '#6b3f10');
        limb(g, [[19.2, 8.72], [20.0, 8.78]], 0.24, '#2a1008');
        /* درزهای فلزی کلاه‌خود */
        limb(g, [[15.9, 4.2], [16.2, 9.4]], 0.4, C.redD);
        limb(g, [[21.0, 3.4], [21.4, 5.2]], 0.35, C.redL);
        poly(g, [[18.9, 1.9], [20.2, 2.4], [19.9, 3.2], [18.7, 2.8]], C.redL);
      }

      g.restore();
    }, true, 3);
  }

  function hdArm(kind) {
    const C = HD[kind], hero = kind === 'asman';
    return get('hdarm:' + kind, 48, 22, (r, g) => {
      g.save();
      if (hero) {
        /* بازوی آویزان با آستین آبی و مشت قرمز */
        limb(g, [[8.6, 8.4], [10.3, 13.6]], 4.2, C.suit);
        limb(g, [[10.3, 13.6], [11.6, 17.8]], 3.5, C.suit);
        limb(g, [[8.9, 8.9], [10.4, 13.4]], 1.1, C.suitL);
        limb(g, [[9.0, 9.0], [10.2, 13.0]], 0.5, 'rgba(255,255,255,.25)');
        limb(g, [[11.2, 16.8], [11.9, 17.8]], 3.4, C.gold);
        limb(g, [[11.5, 17.6], [12.7, 20.0]], 3.4, C.glove);
        oval(g, 13.2, 20.2, 1.95, 1.8, C.glove);
        oval(g, 13.7, 19.5, 1.15, 0.95, '#e0503a');
        limb(g, [[12.4, 18.7], [14.2, 19.1]], 0.28, '#8a1418');
        limb(g, [[12.3, 19.5], [14.3, 19.9]], 0.28, '#8a1418');
        oval(g, 12.1, 18.4, 0.6, 0.9, C.suitD);
      } else {
        /* سرشانهٔ طلایی به شکل صفحهٔ زره */
        poly(g, [[5.4, 6.6], [8.8, 5.9], [11.4, 6.9], [12.0, 9.4], [10.4, 11.6], [7.2, 11.4], [5.4, 9.4]], C.gold);
        poly(g, [[5.8, 6.9], [8.7, 6.2], [11.0, 7.1], [9.0, 7.7], [6.4, 8.1]], C.goldL);
        poly(g, [[6.2, 10.4], [10.5, 10.3], [9.4, 11.4], [7.0, 11.2]], C.goldD);
        limb(g, [[6.4, 7.6], [9.6, 10.4]], 0.45, C.goldD);
        /* بازو */
        limb(g, [[10.8, 8.8], [17.0, 9.4]], 4.3, C.red);
        limb(g, [[10.9, 8.2], [16.8, 8.8]], 1.2, C.redL);
        /* آرنج */
        oval(g, 18.3, 9.4, 2.2, 2.1, C.gold);
        oval(g, 18.3, 9.0, 1.5, 1.0, C.goldL);
        /* ساعد */
        limb(g, [[19.5, 9.5], [23.5, 10.0]], 3.9, C.red);
        limb(g, [[19.7, 8.9], [23.3, 9.4]], 1.1, C.redL);
        limb(g, [[20.4, 10.9], [23.1, 11.3]], 0.6, C.redD);
        /* مچ و دستکش */
        poly(g, [[23.5, 7.5], [27.5, 7.8], [27.7, 12.0], [23.7, 11.7]], C.gold);
        poly(g, [[23.8, 7.6], [27.3, 7.9], [27.4, 8.8], [23.9, 8.5]], C.goldL);
        poly(g, [[23.7, 11.2], [27.6, 11.4], [27.6, 11.9], [23.7, 11.7]], C.goldD);
        /* کف دست باز رو به جلو */
        poly(g, [[27.5, 7.0], [30.6, 6.4], [32.2, 8.2], [32.0, 11.4], [30.4, 12.4], [27.5, 11.8]], C.gold);
        poly(g, [[27.7, 7.2], [30.4, 6.7], [31.8, 8.3], [31.6, 11.2], [30.2, 12.0], [27.7, 11.5]], C.goldL);
        limb(g, [[29.1, 6.6], [32.1, 6.0]], 0.85, C.gold);
        limb(g, [[29.3, 7.9], [32.4, 7.6]], 0.85, C.gold);
        limb(g, [[29.5, 9.2], [32.5, 9.2]], 0.85, C.gold);
        limb(g, [[29.4, 10.5], [31.9, 10.9]], 0.8, C.goldD);
        limb(g, [[28.9, 11.6], [31.1, 12.2]], 0.75, C.goldD);
        /* صفحهٔ پرتو */
        oval(g, 30.0, 9.6, 3.6, 3.2, 'rgba(140,230,255,.30)');
        oval(g, 30.0, 9.6, 2.2, 2.0, '#e6fdff');
        oval(g, 30.0, 9.6, 1.35, 1.2, C.arc);
        oval(g, 30.0, 9.6, 0.6, 0.55, '#ffffff');
      }
      g.restore();
    }, true, 3);
  }

  const knife = () => get('knife', 14, 7, r => { r(0, 2, 5, 3, '#4a2c18'); r(4, 0, 2, 7, '#d9b24a'); r(6, 2, 6, 3, '#e6f0f8'); r(12, 3, 1, 1, '#e6f0f8'); }, true);

  function tile(type, variant) {
    return get(`tile:${type}:${variant}`, 16, 16, r => {
      const n = (i) => hash(i + variant * 91, type * 17 + i * 3);
      const speckle = (cols, count) => { for (let i = 0; i < count; i++) r(Math.floor(n(i) * 15), Math.floor(n(i + 50) * 15), n(i + 7) > 0.6 ? 2 : 1, 1, cols[i % cols.length]); };
      if (type === 1) {            // خاک با سنگ‌های جاسازی‌شده
        r(0, 0, 16, 16, '#35301f'); speckle(['#454027', '#25220f', '#55502f'], 26);
        if (variant === 1) { r(2, 3, 9, 7, '#46462e'); r(2, 3, 9, 1, '#67674a'); r(2, 9, 9, 1, '#22220f'); }
        if (variant === 3) { r(7, 8, 7, 6, '#4c4a34'); r(7, 8, 7, 1, '#6e6b4e'); r(2, 2, 4, 3, '#46442c'); }
      } else if (type === 2) {     // آجر سنگی
        r(0, 0, 16, 16, '#23251a'); r(1, 1, 14, 14, '#66684a'); r(1, 1, 14, 2, '#92946a'); r(1, 1, 2, 14, '#7e8059'); r(1, 13, 14, 2, '#454730');
        if (variant % 2) { r(4, 4, 8, 8, '#3e402b'); r(5, 5, 6, 6, '#777956'); r(7, 7, 2, 2, '#3e402b'); }
        else { r(8, 3, 1, 10, '#40422d'); speckle(['#505235', '#85875f'], 10); r(2, 12, 5, 2, '#4f7a2c'); }
      } else if (type === 3) {     // فولاد
        r(0, 0, 16, 16, '#4b525c'); r(0, 0, 16, 2, '#828b97'); r(0, 14, 16, 2, '#2c3138');
        r(2, 3, 2, 2, '#aab2bd'); r(12, 3, 2, 2, '#aab2bd'); r(2, 11, 2, 2, '#aab2bd'); r(12, 11, 2, 2, '#aab2bd'); r(5, 7, 6, 2, '#373d45');
      } else if (type === 4) {     // الوار
        r(0, 0, 16, 16, '#6a4424'); r(0, 0, 16, 2, '#a5743f'); r(0, 7, 16, 1, '#2e1c0e'); r(0, 8, 16, 1, '#8a5d34'); r(0, 14, 16, 2, '#33200f');
        r(variant * 3 + 2, 0, 2, 16, '#c9a96c'); r(variant * 3 + 4, 0, 1, 16, '#3d2713'); r(13, 11, 1, 1, '#c9a46a');
      } else if (type === 5) {     // کاه
        r(0, 0, 16, 16, '#c08c2c');
        for (let i = 0; i < 16; i += 3) { r(i, Math.floor(n(i) * 3), 2, 13 + Math.floor(n(i + 4) * 3), '#e6b444'); r(i + 2, 0, 1, 12, '#94681c'); }
        r(0, 0, 16, 1, '#f8d870'); r(0, 7, 16, 1, '#a87820');
      }
    });
  }

  const palm = v => get('palm:' + v, 96, 120, r => {
    const lean = v % 2 ? 1 : -1;
    for (let y = 119; y > 34; y -= 5) {
      const x = 44 + Math.round(lean * Math.pow((119 - y) / 85, 2) * 10);
      r(x, y - 4, 8, 5, '#80602e'); r(x, y - 4, 8, 1, '#b8924c'); r(x, y - 4, 2, 5, '#9a7a3c'); r(x + 6, y - 4, 2, 5, '#4e3818'); r(x - 1, y, 10, 1, '#3c2a10');
    }
    const cx = 48 + lean * 10, cy = 36;
    const leaf = (dx, up, droop, len, c1, c2) => {
      for (let s = 0; s < len; s++) {
        const x = Math.round(cx + dx * s * 3.1), y = Math.round(cy - up * s + droop * s * s);
        const w = Math.max(2, Math.round(9 * Math.sin((s + 1) / (len + 1) * Math.PI)));
        r(x - 3, y, 6, w, c1); r(x - 3, y, 6, 2, c2); r(x - 1, y + w, 2, 3, c1); r(x - 3, y + 3, 6, 1, '#1e5018');
      }
    };
    leaf(-1, 0.6, 0.2, 13, '#256420', '#3c8a2a'); leaf(1, 0.6, 0.2, 13, '#256420', '#3c8a2a');
    leaf(-0.8, 2.4, 0.22, 13, '#3a8a26', '#6cbc34'); leaf(0.8, 2.4, 0.22, 13, '#3a8a26', '#6cbc34');
    leaf(-0.3, 4.2, 0.28, 11, '#54a82c', '#9cdc48'); leaf(0.35, 3.8, 0.25, 11, '#54a82c', '#9cdc48');
    for (const [vx, n] of [[-17, 30], [11, 44], [-5, 20]]) for (let i = 0; i < n; i += 3) r(cx + vx + Math.round(Math.sin(i / 7)), cy + 6 + i, 2, 3, i % 9 ? '#2c6c20' : '#5ca430');
    r(cx - 5, cy, 5, 6, '#9a641e'); r(cx + 1, cy + 2, 5, 6, '#b47a2c');
  });
  const bush = v => get('bush:' + v, 24, 14, r => {
    for (let i = 0; i < 26; i++) { const x = Math.floor(hash(i, v) * 20), h = 3 + Math.floor(hash(v, i) * 9 * (1 - Math.abs(x - 10) / 14)); r(x + 1, 14 - h, 2, h, i % 3 ? '#3f8226' : '#62ac34'); r(x + 1, 14 - h, 3, 2, '#7cc83e'); }
    if (v % 3 === 0) { r(5, 5, 2, 2, '#e8483a'); r(14, 7, 2, 2, '#e8483a'); r(18, 9, 2, 2, '#ffd04a'); }
  });

  const ladder = () => get('ladder', 16, 16, r => {
    r(3, 0, 2, 16, '#9a7038'); r(11, 0, 2, 16, '#9a7038'); r(5, 3, 6, 2, '#c8964a'); r(5, 11, 6, 2, '#c8964a'); r(5, 5, 6, 1, '#4a3418'); r(5, 13, 6, 1, '#4a3418');
  });
  const backWall = v => get('back:' + v, 16, 16, r => {
    r(0, 0, 16, 16, '#1c1b13');
    for (let i = 0; i < 9; i++) r(Math.floor(hash(i, v) * 14), Math.floor(hash(v, i) * 14), 2, 2, i % 2 ? '#27251a' : '#13120c');
    if (v === 2) { r(2, 3, 9, 8, '#232216'); r(2, 3, 9, 1, '#2e2d1e'); }
  });
  const backWood = () => get('backwood', 16, 16, r => {
    r(0, 0, 16, 16, 'rgba(30,19,10,.94)'); r(0, 0, 3, 16, '#3a2412'); r(8, 0, 1, 16, '#120b06'); r(0, 6, 16, 2, '#442c14'); r(0, 8, 16, 1, '#120b06');
  });
  const barrel = () => get('barrel', 14, 18, r => {
    r(2, 1, 10, 16, '#c42a20'); r(1, 3, 12, 2, '#701410'); r(1, 13, 12, 2, '#701410'); r(3, 1, 2, 16, '#ec5a46'); r(10, 1, 2, 16, '#8c1a14');
    r(4, 6, 6, 5, '#f4ecdc'); r(5, 7, 1, 2, '#111'); r(8, 7, 1, 2, '#111'); r(5, 10, 4, 2, '#f4ecdc'); r(6, 11, 1, 1, '#111'); r(8, 11, 1, 1, '#111');
  }, true);
  const propane = () => get('propane', 14, 20, r => {
    r(4, 1, 6, 3, '#8d949c'); r(2, 4, 10, 15, '#eceae0'); r(9, 4, 3, 15, '#b9bab2'); r(2, 17, 10, 2, '#7d7e78'); r(4, 9, 6, 6, '#c3271d'); r(6, 10, 2, 2, '#fff'); r(6, 13, 2, 1, '#fff');
  }, true);
  const crate = () => get('crate', 14, 14, r => {
    r(0, 0, 14, 14, '#8a5a2c'); r(1, 1, 12, 12, '#a8703a'); r(0, 6, 14, 2, '#5e3a18');
    for (let i = 1; i < 13; i++) r(i, i, 2, 1, '#5e3a18');
  });
  const cage = () => get('cage', 28, 32, r => {
    r(0, 0, 28, 4, '#7a818c'); r(0, 0, 28, 1, '#b4bcc6'); r(0, 28, 28, 4, '#50565f');
    for (let x = 1; x < 28; x += 6) { r(x, 4, 2, 24, '#9aa2ad'); r(x + 1, 4, 1, 24, '#5c636d'); }
  });

  // نقطهٔ چشم در فضای اسپرایت (برای شروع درست پرتو چشم)
  const EYE = { asman: [20.0, 6.6], ahangar: [20.0, 6.8] };
  // چهرهٔ کوچک برای نوار جان و منوها
  function icon(g, kind, dx, dy, dw, dh) {
    const s = man(kind, 'idle0'), k = s.width / 40;
    g.drawImage(s, 9 * k, 0, 21 * k, 17 * k, dx, dy, dw, dh);
  }

  // اسپرایت اصلی هلیکوپتر باس بروفرس (Terrorkopter) — ۱۱۴×۸۱ نمای بغل، از خود بازی
  const terrorkopter = new Image();
  terrorkopter.src = 'data:image/png;base64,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';

  // اسپرایت هلیکوپتر نجات از خود بازی بروفرس — ۱۵۲×۸۶ (نمای بغل)
  const chopper = new Image();
  chopper.src = 'data:image/png;base64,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';

  return { terrorkopter, chopper, tint, man, arm, knife, tile, palm, bush, ladder, backWall, backWood, barrel, propane, crate, cage, LOOKS, icon, eye: k => EYE[k] };
})();
