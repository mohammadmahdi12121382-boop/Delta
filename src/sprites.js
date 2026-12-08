'use strict';
/* همهٔ گرافیک‌ها پیکسل‌به‌پیکسل در کد ساخته می‌شوند (طراحی اختصاصی دلتا) */
const Sprites = (() => {
  const cache = new Map();
  function make(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    const r = (x, y, rw, rh, col) => { g.fillStyle = col; g.fillRect(x, y, rw, rh); };
    draw(r, g);
    return c;
  }
  // خط دور تیره تا آدم‌ها از پس‌زمینه جدا شوند
  function outline(src) {
    const sil = make(src.width, src.height, (r, g) => {
      g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; r(0, 0, src.width, src.height, '#120c0a');
    });
    return make(src.width, src.height, (r, g) => {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(sil, dx, dy);
      g.drawImage(src, 0, 0);
    });
  }
  // جلوهٔ جدی و ترسناک: رنگ‌های کم‌جان‌تر و تیره‌تر، کثیفی و لکهٔ خون خشک روی لباس‌ها
  function grim(s, key, mild) {
    const g = s.getContext('2d'), im = g.getImageData(0, 0, s.width, s.height), d = im.data;
    let seed = 0; for (let i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) | 0;
    const sat = mild ? 0.7 : 0.52, dark = mild ? 0.8 : 0.74, con = mild ? 1.05 : 1.14;
    for (let p = 0; p < d.length; p += 4) {
      if (d[p + 3] < 40) continue;
      const x = (p / 4) % s.width, y = Math.floor(p / 4 / s.width);
      let r = d[p], gg = d[p + 1], b = d[p + 2];
      const l = 0.3 * r + 0.59 * gg + 0.11 * b;
      r = l + (r - l) * sat; gg = l + (gg - l) * sat; b = l + (b - l) * sat;
      r = ((r - 120) * con + 120) * dark - 2; gg = ((gg - 120) * con + 120) * dark; b = ((b - 120) * con + 120) * dark + 5;
      const h = hash(x * 7 + (seed & 255), y * 13 + (seed >> 8 & 255));
      if (h < 0.1) { r *= 0.72; gg *= 0.72; b *= 0.72; }                        // خاک و دوده
      else if (!mild && h > 0.982 && l < 200) { r = 96; gg = 14; b = 14; }      // لکهٔ خون خشک‌شده
      d[p] = clamp(r, 0, 255); d[p + 1] = clamp(gg, 0, 255); d[p + 2] = clamp(b, 0, 255);
    }
    g.putImageData(im, 0, 0);
  }
  let themeTint = null;
  function setTheme(c) { themeTint = c; for (const k of [...cache.keys()]) if (/^(tile|back)/.test(k)) cache.delete(k); }
  function get(key, w, h, draw, lined) {
    let s = cache.get(key);
    if (!s) {
      s = make(w, h, draw); if (lined) s = outline(s);
      if (/^(man|arm|alien|palm|bush):/.test(key)) grim(s, key, /^(alien|palm|bush)/.test(key));
      if (themeTint && /^(tile|back)/.test(key)) { const g = s.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = themeTint; g.fillRect(0, 0, s.width, s.height); }
      cache.set(key, s);
    }
    return s;
  }

  const LOOKS = {
    raad:   { skin: '#e8ac7c', shade: '#b97a52', hair: '#241710', vest: '#4a7a3a', vestD: '#31552a', pants: '#5a5236', band: '#f2c230', stubble: true },
    kooh:   { skin: '#a9714a', shade: '#7d4e30', hair: '#3a2314', vest: '#8a6436', vestD: '#5e4222', pants: '#33455c', beard: true, bald: true, scar: true, wide: 2 },
    shoale: { skin: '#f2c59c', shade: '#c9916a', hair: '#d4481c', vest: '#b8472a', vestD: '#7d2c18', pants: '#34343e', goggles: true, long: true, tank: '#e0aa22' },
    tir:    { skin: '#dc9e70', shade: '#aa7048', hair: '#8c8c8c', vest: '#34587a', vestD: '#223b54', pants: '#3d4a30', cap: '#2a486a', mustache: true, wide: 1 },
    sayeh:  { skin: '#d9a47e', shade: '#a87454', hair: '#e9eef2', vest: '#3b3150', vestD: '#251e36', pants: '#26222f', scarf: '#17b3a4', long: true },
    oghab:  { skin: '#c68c60', shade: '#96623e', hair: '#4a3018', vest: '#6c7246', vestD: '#484e2c', pants: '#4c452e', hat: '#8a7d4c', paint: '#3f5a2a' },
    nila:   { skin: '#d89a74', shade: '#a86c4c', hair: '#8a3fb0', vest: '#e0701c', vestD: '#a84c0e', pants: '#2c3c4c', long: true },
    poolad: { skin: '#8a5a3c', shade: '#644028', hair: '#222', vest: '#7c8894', vestD: '#535e6a', pants: '#3a3a40', beard: true, helmet: '#e8b020', wide: 2 },
    meh:    { skin: '#e4b48c', shade: '#b4845c', hair: '#1c2428', vest: '#2f5a58', vestD: '#1e3c3c', pants: '#22302e', halfmask: '#8aa8a4' },
    azar:   { skin: '#c8906a', shade: '#98644a', hair: '#bfe8ff', vest: '#2c2c3a', vestD: '#1a1a26', pants: '#3c3418', band: '#3fd0ff', stubble: true },
    hunter:  { skin: '#b9805a', shade: '#8a5a3c', hair: '#2a2a32', vest: '#1f6262', vestD: '#4e5862', pants: '#3a4450', halfmask: '#5a646e', thermal: true, rag: '#35807a', pauldron: '#b07a3a', noPack: true },
    ahangar: { skin: '#c8946c', shade: '#98684a', hair: '#cfcac0', vest: '#4f9a94', vestD: '#a86a38', pants: '#8a5a34', mustache: true, bald: true, wide: 2, mech: true, noPack: true },
    jasem:   { skin: '#c88a62', shade: '#985f40', hair: '#1c120c', vest: '#8a1f34', vestD: '#6a1426', pants: '#6a1426', bald: true, mustache: true, shirt: '#f2d04a', wide: 1, noPack: true },
    ismail:  { skin: '#c8906a', shade: '#98644a', hair: '#2a1a10', vest: '#2c3c78', vestD: '#2e8a4a', pants: '#1c1c22', mustache: true, felt: '#6a4a30', noPack: true },
    giso:    { skin: '#e0a87c', shade: '#ae7a54', hair: '#14100e', vest: '#6a7a34', vestD: '#4a5622', pants: '#3c3426', long: true, band: '#25c4b4', cuff: '#c8783a', noPack: true },
    asman:   { skin: '#bd845c', shade: '#8c5a3a', hair: '#8a8a86', vest: '#bd845c', vestD: '#e09a24', pants: '#4a3a2a', beard: true, turban: '#e8a820', wings: true, wide: 2, noPack: true },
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
        r(x, top, 4, 31 - lift - top, col); r(x, top, 1, 31 - lift - top, tint(col, 0.18)); r(x + 1, top + 2, 3, 1, tint(col, -0.35));
        r(x, 29 - lift, 5, 4, '#221710'); r(x + 3, 29 - lift, 2, 1, '#5a4430'); r(x, 32 - lift, 6, 1, '#0e0906');
      };
      leg(bx, bl, true); leg(fx, fl, false);
      const tx = 13 - wd, tw = 11 + wd * 2, v = L.vest;
      // کوله یا مخزن پشت
      const packCol = L.tank || (L.mask || L.noPack ? null : tint(v, -0.18));
      if (L.wings) for (let i = 0; i < 8; i++) { const c = i % 2 ? '#c8783a' : '#25b4a8'; r(tx - 3 - i, 8 + y + i * 2, 5, 3, c); r(tx - 4 - i, 10 + y + i * 2, 3, 4, tint(c, -0.25)); }
      if (L.mech) { r(tx - 4, 8 + y, 3, 14, '#5a5048'); r(tx - 5, 7 + y, 5, 2, '#2c2824'); r(tx - 9, 6 + y, 13, 1, '#c9ced6'); }
      if (packCol) { r(tx - 3, 14 + y, 4, 8, packCol); r(tx - 3, 14 + y, 4, 1, tint(packCol, 0.3)); r(tx - 3, 20 + y, 4, 2, tint(packCol, -0.3)); }
      r(tx - 1, 14 + y, 3, 8, L.shade); r(tx - 1, 14 + y, 3, 3, tint(v, -0.15));          // بازوی عقب
      r(tx, 13 + y, tw, 7, v); r(tx + 1, 20 + y, tw - 2, 5, L.vestD);
      r(tx, 13 + y, tw, 1, tint(v, 0.28)); r(tx + tw - 2, 15 + y, 2, 5, tint(v, -0.18));
      r(tx + 2, 17 + y, 3, 3, tint(v, -0.2)); r(tx + tw - 4, 17 + y, 3, 3, tint(v, -0.2));
      r(tx + 1, 23 + y, tw - 2, 2, '#2a1c10'); r(18, 23 + y, 2, 2, '#d9b24a');
      for (let i = 0; i < 5; i++) r(tx + 1 + i * 2, 14 + y + i, 2, 1, i % 2 ? '#e8b83a' : '#8a6a1e');   // نوار فشنگ
      if (L.shirt) { r(17, 14 + y, 3, 8, L.shirt); r(16, 14 + y, 1, 3, tint(L.vest, 0.35)); r(20, 14 + y, 1, 3, tint(L.vest, 0.35)); }
      if (L.pauldron) { r(tx - 2, 12 + y, 6, 5, L.pauldron); r(tx - 2, 12 + y, 6, 1, tint(L.pauldron, 0.4)); r(tx + tw - 2, 13 + y, 3, 2, L.pauldron); }
      if (L.rag) { r(tx - 3, 16 + y, 4, 6, L.rag); r(tx - 3, 22 + y, 1, 3, L.rag); r(tx - 1, 22 + y, 1, 1, L.rag); }
      if (L.mech) { r(tx, 18 + y, tw, 1, '#c8783a'); for (let i = 1; i < tw; i += 4) r(tx + i, 15 + y, 1, 1, '#e8d8b0'); }
      if (L.tnt) { for (let i = 0; i < 4; i++) { r(tx + 1 + i * 3, 15 + y, 2, 7, '#ecd89c'); r(tx + 1 + i * 3, 14 + y, 1, 1, '#ff8a1e'); } r(tx, 18 + y, tw, 2, '#15100c'); }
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
      if (L.halfmask) { r(16, 9 + y, 10, 5, L.halfmask); r(16, 9 + y, 10, 1, tint(L.halfmask, 0.3)); r(13, 11 + y, 4, 2, L.halfmask); }
      if (L.thermal) { r(17, 6 + y, 10, 3, '#23262c'); r(18, 6 + y, 3, 3, '#ff8a1e'); r(23, 6 + y, 3, 3, '#ff8a1e'); r(19, 6 + y, 1, 1, '#ffe0a0'); r(24, 6 + y, 1, 1, '#ffe0a0'); }
      if (L.felt) { r(14, 2 + y, 11, 4, L.felt); r(16, 0 + y, 7, 2, L.felt); r(15, 2 + y, 7, 1, tint(L.felt, 0.25)); }
      if (L.turban) { r(13, 2 + y, 13, 4, L.turban); r(15, 0 + y, 9, 2, L.turban); r(14, 3 + y, 11, 1, tint(L.turban, -0.25)); r(11, 5 + y, 3, 6, L.turban); }
      if (L.cuff) r(tx - 1, 18 + y, 3, 2, L.cuff);
      if (L.goggles) { r(14, 3 + y, 12, 2, '#222226'); r(18, 2 + y, 3, 3, '#7fe0ff'); r(23, 2 + y, 3, 3, '#7fe0ff'); }
      if (L.band) { r(13, 4 + y, 12, 2, L.band); r(13, 4 + y, 12, 1, tint(L.band, 0.3)); r(9, 5 + y, 4, 2, L.band); r(7, 7 + y, 4, 2, tint(L.band, -0.25)); }
      if (L.cap) { r(14, 2 + y, 11, 4, L.cap); r(15, 1 + y, 8, 1, L.cap); r(23, 5 + y, 5, 2, tint(L.cap, -0.35)); r(19, 3 + y, 2, 2, '#f2c230'); }
      if (L.helmet) { r(13, 2 + y, 13, 5, L.helmet); r(15, 1 + y, 9, 1, L.helmet); r(14, 3 + y, 7, 1, tint(L.helmet, 0.3)); r(13, 6 + y, 13, 1, tint(L.helmet, -0.4)); }
      if (L.hat) { r(11, 5 + y, 17, 2, L.hat); r(15, 1 + y, 9, 4, L.hat); r(15, 4 + y, 9, 1, '#463e22'); r(16, 1 + y, 5, 1, tint(L.hat, 0.25)); }
      if (L.scarf) { r(15, 11 + y, 11, 3, L.scarf); r(10, 13 + y, 7, 2, L.scarf); r(7, 15 + y, 5, 2, tint(L.scarf, -0.25)); r(18, 10 + y, 8, 1, L.scarf); }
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
        case 'ahangar': armBase(); metal(6, 8, 8, 9, '#a86a38'); metal(14, 8, 15, 7, '#4f8a86'); metal(29, 10, 8, 3, '#c9ced6'); r(37, 11, 3, 1, '#fff'); metal(17, 15, 7, 4, '#6a6e78'); r(16, 10, 2, 2, '#e8d8b0'); r(24, 10, 2, 2, '#e8d8b0'); hand(13, 12); break;
        case 'jasem': armBase(); metal(15, 7, 13, 4, '#d4d8e0'); metal(15, 10, 4, 5, '#6a6e78'); metal(12, 13, 13, 4, '#b8bcc6'); metal(12, 16, 4, 4, '#5a5e68'); hand(13, 10); break;
        case 'ismail': armBase(); metal(14, 10, 14, 2, '#7a5230'); metal(28, 7, 3, 5, '#e0eaf0'); metal(30, 5, 7, 3, '#e0eaf0'); metal(36, 7, 3, 5, '#e0eaf0'); hand(13, 9); break;
        case 'giso': armBase(); metal(15, 10, 4, 5, '#c8783a'); metal(19, 9, 18, 5, '#e0eaf0'); r(37, 10, 3, 3, '#e0eaf0'); metal(9, 13, 3, 8, '#6a4424'); metal(6, 18, 9, 4, '#8a8e98'); hand(12, 10); break;
        case 'asman': r(5, 6, 6, 6, L.skin); metal(5, 9, 7, 3, '#e09a24'); r(7, 12, 5, 6, L.skin); r(9, 15, 10, 4, L.skin); r(9, 18, 10, 1, L.shade); metal(13, 14, 4, 6, '#e09a24'); r(14, 16, 2, 2, '#fff0c0'); hand(18, 14); break;
        case 'grunt': armBase(); metal(5, 9, 8, 5, '#6a4424'); metal(12, 8, 18, 5, '#3a3c44'); metal(30, 9, 7, 3, '#25262c'); r(18, 13, 3, 6, '#222'); r(20, 17, 3, 3, '#222'); hand(14, 12); break;
        case 'heavy': armBase(); metal(10, 6, 17, 12, '#5c626c'); metal(27, 7, 17, 3, '#b8bec6'); metal(27, 11, 17, 3, '#9097a0'); metal(27, 15, 17, 3, '#6c727a'); metal(40, 6, 3, 13, '#34373e'); metal(13, 17, 9, 4, '#d9a521'); hand(15, 10); break;
        case 'sniper': armBase(); metal(7, 10, 32, 4, '#54391e'); metal(39, 11, 7, 2, '#222'); metal(18, 6, 11, 4, '#17181c'); hand(14, 12); break;
        default: r(5, 6, 6, 6, L.vest); r(6, 11, 6, 9, L.skin); r(6, 11, 2, 9, tint(L.skin, 0.2)); r(6, 19, 7, 3, L.shade);   // دست خالی
      }
    }, true);
  }

  const knife = () => get('knife', 14, 7, r => { r(0, 2, 5, 3, '#4a2c18'); r(4, 0, 2, 7, '#d9b24a'); r(6, 2, 6, 3, '#e6f0f8'); r(12, 3, 1, 1, '#e6f0f8'); }, true);

  function tile(type, variant) {
    return get(`tile:${type}:${variant}`, 16, 16, r => {
      const v = variant | 0;
      const n = (a, b) => hash(a * 13 + type * 71 + v * 41, b * 7 + type * 29 + v * 97);
      const px = (x, y, c) => r(Math.floor(x), Math.floor(y), 1, 1, c);
      const speckle = (cols, count, seed = 0) => {
        for (let i = 0; i < count; i++) px(n(i + seed, 3) * 15, n(i + seed, 9) * 15, cols[i % cols.length]);
      };
      if (type === 1) {            // خاک: لایه‌های نرم، سنگ‌ریزه و ریشه
        r(0, 0, 16, 16, '#3b3422');
        for (let i = 0; i < 12; i++) {
          const x = Math.floor(n(i, 11) * 14), y = Math.floor(n(i, 17) * 14);
          r(x, y, 2 + (n(i, 5) > 0.55 ? 1 : 0), 2, i % 3 ? '#443c26' : '#2f2918');
        }
        speckle(['#4d452c', '#282313', '#5a5236', '#35301e'], 22, 4);
        for (let i = 0; i < 5; i++) {                       // سنگ‌ریزه با نور بالا
          const x = 1 + Math.floor(n(i, 23) * 12), y = 1 + Math.floor(n(i, 29) * 13), w = n(i, 31) > 0.6 ? 3 : 2;
          r(x, y, w, 2, '#5c5641'); px(x, y, '#7d775e'); r(x, y + 1, w, 1, '#3a3527');
        }
        if (v === 1) {                                      // تخته‌سنگ مدفون
          r(3, 4, 8, 6, '#4c4833'); r(3, 4, 8, 1, '#6b674c'); r(3, 9, 8, 1, '#2b2718');
          r(9, 4, 2, 6, '#38341f'); px(5, 6, '#7a7558'); px(6, 7, '#2a2616');
        } else if (v === 2) {                               // ریشه‌های نازک
          for (const [x0, y0, dx] of [[2, 1, 1], [12, 2, -1], [7, 9, 1]]) {
            let x = x0, y = y0;
            for (let i = 0; i < 7; i++) { px(x, y, i % 2 ? '#6a4a28' : '#54381e'); x += dx; if (i % 3 === 0) y++; }
          }
        } else if (v === 3) {
          r(9, 2, 5, 4, '#332d1b'); speckle(['#4a4229', '#231f11'], 8, 17);
          px(6, 5, '#8a8468'); px(7, 5, '#6a654c');
        }
      } else if (type === 2) {     // سنگ‌تراش: بلوک‌های لبه‌دار با خزه
        r(0, 0, 16, 16, '#1b1d14');
        const brick = (x, y, w, h, ci) => {
          r(x, y, w, h, ci);
          r(x, y, w, 1, '#93956d'); r(x, y, 1, h, '#7f815a');
          r(x, y + h - 1, w, 1, '#41432c'); r(x + w - 1, y, 1, h, '#3d3f2a');
          for (let i = 0; i < w - 2; i += 3) px(x + 1 + i, y + 2 + Math.floor(n(i, y) * (h - 3)), '#575943');
        };
        brick(1, 1, 14, 6, v % 2 ? '#666948' : '#5f6242');
        brick(1, 9, 14, 6, v % 2 ? '#5f6242' : '#666948');
        r(1, 7, 14, 2, '#26281b'); r(2, 7, 12, 1, '#4c4e36');
        r(v % 2 ? 5 : 10, 1, 1, 6, '#30321f'); r(v % 2 ? 9 : 4, 9, 1, 6, '#30321f');
        if (v === 0) { px(3, 3, '#8fa06a'); r(4, 4, 3, 1, '#6f8048'); r(13, 10, 2, 2, '#7e8f54'); }   // خزه
        if (v === 2) { for (let i = 0; i < 6; i++) px(5 + i, 3 + (i % 3), '#2a2c1c'); }                 // ترک
        if (v === 3) { r(10, 11, 5, 3, '#4e5036'); r(11, 12, 3, 1, '#6b6d4c'); }
      } else if (type === 3) {     // فولاد: ورق پرچ‌شده با خط جوش و زنگ
        r(0, 0, 16, 16, '#454c56');
        r(0, 0, 16, 2, '#7d8794'); r(0, 2, 16, 1, '#5a626d');
        r(0, 14, 16, 1, '#2b3037'); r(0, 15, 16, 1, '#20242a');
        for (let y = 5; y < 13; y += 3) r(1, y, 14, 1, '#3d434c');
        r(0, 7, 16, 1, '#2f343c'); r(0, 8, 16, 1, '#5d6673');
        for (const x of [2, 12]) { r(x, 3, 3, 3, '#8b95a1'); px(x + 1, 4, '#454b55'); px(x, 3, '#aeb8c4'); }
        for (const x of [3, 11]) { r(x, 10, 2, 2, '#7b858f'); px(x, 10, '#aab4bf'); }
        if (v % 2) { r(4, 10, 8, 1, '#262a30'); r(4, 12, 8, 1, '#262a30'); }                            // دریچهٔ هوا
        else { px(13, 4, '#9c6432'); px(12, 5, '#8a5426'); r(13, 6, 1, 3, '#7a4a22'); }                  // زنگ
        if (v === 3) { px(4, 5, '#5fa0b4'); px(5, 6, '#4a8a9c'); }
      } else if (type === 4) {     // چوب: الوار با گره و میخ
        r(0, 0, 16, 16, '#6a4424');
        r(0, 0, 16, 1, '#a57544'); r(0, 1, 16, 1, '#8a5d34');
        r(0, 15, 16, 2, '#3a2412');
        for (let i = 0; i < 5; i++) { const y = 3 + i * 2 + (v % 2); r(0, y, 16, 1, i % 2 ? '#5a3a1e' : '#7a4f2b'); }
        r(0, 7, 16, 1, '#2e1c0e'); r(0, 8, 16, 1, '#8f6236');
        const kx = 4 + v * 3, ky = 4 + (v % 2) * 4;
        r(kx, ky, 3, 2, '#4a2c16'); px(kx + 1, ky, '#8a5a30'); px(kx + 1, ky + 1, '#33200f');
        for (const [nx, ny] of [[2, 3], [13, 3], [2, 12], [13, 12]]) { px(nx, ny, '#c9a96c'); px(nx + 1, ny + 1, '#3d2713'); }
        if (v === 1) { r(10, 9, 4, 1, '#3d2713'); px(9, 9, '#8a5d34'); }
      } else if (type === 5) {     // کاه: رشته‌های روی‌هم با نور بالا
        r(0, 0, 16, 16, '#a8781f');
        for (let x = 0; x < 16; x += 2) {
          const top = Math.floor(n(x, 3) * 3);
          r(x, top, 2, 16 - top, x % 4 ? '#c29230' : '#b08024');
          r(x, top, 1, 16 - top, '#e0b448');
          r(x + 1, top + 2, 1, Math.max(1, 14 - top), '#8a6016');
        }
        for (let i = 0; i < 12; i++) px(n(i, 13) * 15, n(i, 19) * 15, i % 3 ? '#f0cc60' : '#6d4a10');
        r(0, 0, 16, 2, '#e8c05a'); r(0, 15, 16, 1, '#6d4a10');
        if (v === 2) r(0, 8, 16, 1, '#7a5414');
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
    r(0, 0, 16, 16, '#1b1a12');
    for (let y = 0; y < 16; y += 6) {                       // بلوک‌های پشت‌زمینه
      r(0, y, 16, 1, '#262318'); r(0, y + 1, 16, 1, '#14130d');
      const off = (y / 6 | 0) % 2 ? 0 : 7;
      for (let x = off; x < 16; x += 11) r(x, y, 1, 6, '#100f0a');
    }
    for (let i = 0; i < 14; i++) r(Math.floor(hash(i, v) * 15), Math.floor(hash(v + 9, i) * 15), 1, 1, i % 3 ? '#252217' : '#0f0e09');
    for (let i = 0; i < 4; i++) r(Math.floor(hash(i + v * 3, 5) * 14), Math.floor(hash(3, i + v) * 14), 2, 1, '#33301f');
    if (v === 1) { r(3, 7, 5, 1, '#3c4a22'); r(4, 8, 3, 1, '#2e3a1a'); }        // خزه
    if (v === 2) { for (let i = 0; i < 5; i++) r(4 + i, 7 + (i % 2), 1, 1, '#0c0b07'); }   // ترک
    if (v === 3) { r(9, 2, 4, 3, '#232014'); r(10, 3, 2, 1, '#15140d'); }
  });
  const backWood = () => get('backwood', 16, 16, r => {
    r(0, 0, 16, 16, 'rgba(34,22,12,.96)'); r(0, 0, 16, 1, '#4a3018');
    r(0, 0, 3, 16, '#3a2412'); r(2, 0, 1, 16, '#1c1108');
    for (let y = 3; y < 16; y += 5) { r(0, y, 16, 1, '#160d06'); r(0, y + 1, 16, 1, '#4a3018'); }
    r(8, 0, 1, 16, '#120b06');
    for (let i = 0; i < 8; i++) r(4 + Math.floor(hash(i, 2) * 10), Math.floor(hash(2, i) * 15), 2, 1, '#2a1a0d');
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

  // بیگانه‌ها (طرح اختصاصی دلتا)؛ نگاهشان به راست است
  const alien = (kind, fr) => get(`alien:${kind}:${fr}`, 36, 34, r => {
    const o = 2;                                           // حاشیه برای خط دور
    const R = (x, y, w, h, c) => r(x + o, y + o, w, h, c);
    if (kind === 'crawler') {
      R(0, 6, 5, 2, '#3c2f66'); R(4, 3, 12, 7, '#3c2f66'); R(5, 2, 10, 2, '#5a49a0'); R(14, 4, 5, 5, '#3c2f66'); R(17, 5, 2, 2, '#7dffb0');
      R(6, 0, 2, 3, '#8a78d8'); R(10, 0, 2, 3, '#8a78d8');
      const s = fr ? 2 : 0; R(4 + s, 10, 2, 3, '#2a2048'); R(9 - s, 10, 2, 3, '#2a2048'); R(14 + s, 10, 2, 3, '#2a2048');
    } else if (kind === 'spitter') {
      const p = fr ? 1 : 0;
      R(4, 20, 14, 4, '#3a2c66'); R(7, 10, 8, 11, '#4a3a7a');
      R(4 - p, 2 - p, 14 + p * 2, 10 + p, '#5d4a9a'); R(5, 2 - p, 12, 2, '#7a66b8');
      R(15, 5, 7 + p, 5 + p, '#1a0f2e'); R(17, 6, 3, 3, '#a8ff4a'); R(7, 4, 2, 2, '#a8ff4a'); R(11, 7, 2, 2, '#a8ff4a');
    } else if (kind === 'brute') {
      R(6, 6, 20, 16, '#33264f'); R(8, 10, 16, 2, '#5a49a0'); R(8, 15, 16, 2, '#5a49a0');
      R(4, 3, 6, 6, '#6a56b0'); R(22, 3, 6, 6, '#6a56b0'); R(20, 2, 10, 9, '#33264f'); R(26, 0, 4, 4, '#d8d0f0'); R(25, 5, 3, 2, '#ff5a3a');
      R(24, 12, 8, 5, '#33264f'); R(30, 11, 2, 2, '#e8e0ff'); R(30, 15, 2, 2, '#e8e0ff');
      const s = fr ? 2 : 0; R(8 + s, 22, 6, 8, '#271c40'); R(18 - s, 22, 6, 8, '#271c40');
    } else {                                                // floater
      const b = fr ? 1 : 0;
      R(3, 3, 12, 11, '#b05a9a'); R(4, 2, 10, 2, '#d88ac0'); R(5, 5, 2, 2, '#ffd0f0'); R(11, 6, 3, 3, '#fff0a0');
      R(5, 14, 2, 4 + b, '#8a3c7a'); R(9, 14, 2, 4 - b, '#8a3c7a'); R(12, 14, 2, 4 + b, '#8a3c7a');
    }
  }, true);

  // هلیکوپتر جنگی رئیس (طرح اختصاصی دلتا): دماغه سمت چپ؛ مبدأ تصویر (50, 8)
  const heli = () => get('heli', 104, 46, r => {
    r(14, 10, 48, 24, '#3d4a60'); r(14, 10, 48, 4, '#5e7491'); r(14, 30, 48, 4, '#252e3c');
    r(8, 14, 8, 18, '#3d4a60'); r(4, 19, 5, 11, '#33405a'); r(0, 30, 10, 3, '#1a1e28'); r(0, 31, 3, 1, '#9aa2ad');
    r(6, 16, 14, 10, '#7fd8f0'); r(8, 16, 5, 10, '#d6f6ff'); r(19, 16, 2, 10, '#1a2230'); r(6, 16, 14, 1, '#1a2230');
    r(24, 16, 24, 12, '#2f3b4e'); r(28, 18, 10, 8, '#3d4a60'); r(40, 19, 7, 7, '#c8302a'); r(42, 21, 3, 3, '#f2d36a');
    r(26, 5, 24, 6, '#33405a'); r(28, 3, 20, 3, '#4a5d78'); r(50, 6, 5, 5, '#1a1e28'); r(52, 7, 5, 3, '#ff7a1e');
    r(62, 16, 34, 7, '#33405a'); r(62, 16, 34, 2, '#566a85'); for (let i = 0; i < 3; i++) r(68 + i * 8, 16, 3, 7, '#e8c040');
    r(90, 3, 7, 26, '#33405a'); r(90, 3, 7, 4, '#c8302a'); r(80, 23, 12, 3, '#252e3c');
    r(30, 32, 22, 3, '#252e3c'); r(24, 34, 9, 6, '#4a5260'); r(22, 35, 3, 4, '#ff7a1e'); r(46, 34, 9, 6, '#4a5260'); r(44, 35, 3, 4, '#ff7a1e');
    r(14, 41, 44, 2, '#1a1e28'); r(24, 40, 2, 2, '#1a1e28'); r(48, 40, 2, 2, '#1a1e28');
    r(36, 0, 4, 4, '#1a1e28');
  }, true);
  // هلیکوپتر نجات: سبز-آبی با در باز؛ مبدأ تصویر (50, 16)
  const rescue = () => get('rescue', 104, 44, r => {
    r(24, 8, 48, 22, '#1f9d93'); r(24, 8, 48, 4, '#3fd0c4'); r(24, 26, 48, 4, '#146660'); r(24, 19, 48, 3, '#f2f6f8');
    r(14, 12, 12, 16, '#1f9d93'); r(16, 13, 10, 10, '#bfeefc'); r(17, 13, 4, 10, '#ffffff'); r(25, 13, 2, 10, '#146660');
    r(40, 12, 16, 14, '#0f2a2a'); r(44, 15, 4, 11, '#1f4a48'); r(50, 15, 4, 11, '#1f4a48');
    r(30, 12, 6, 2, '#fff'); r(31, 14, 4, 1, '#fff'); r(32, 15, 2, 1, '#fff');
    r(34, 4, 26, 5, '#177c74'); r(36, 2, 22, 3, '#2bb5a8');
    r(70, 14, 30, 6, '#146660'); r(70, 14, 30, 2, '#2bb5a8'); r(94, 4, 5, 22, '#1f9d93'); r(94, 4, 5, 3, '#f2f6f8');
    r(22, 35, 50, 2, '#23262b'); r(30, 30, 2, 6, '#23262b'); r(58, 30, 2, 6, '#23262b');
    r(47, 0, 4, 3, '#23262b');
  }, true);

  // ---------- ترورکوپتر: هلیکوپتر زرهی غول‌پیکر، دماغه سمت چپ، بوم ۲۰۸×۹۲ ----------
  const terrorcopter = () => get('terrorcopter', 208, 92, (r, g) => {
    const poly = (pts, c) => {
      g.fillStyle = c; g.beginPath(); g.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
      g.closePath(); g.fill();
    };
    const ln = (x1, y1, x2, y2, c, w) => { g.strokeStyle = c; g.lineWidth = w || 1; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    // ---------- بدنه ----------
    poly([30, 26, 142, 26, 156, 35, 156, 58, 144, 68, 30, 68, 16, 60, 10, 50, 14, 38], '#3e4d40');
    poly([30, 26, 142, 26, 150, 30, 30, 32], '#5c7057');                       // لبهٔ روشن بالا
    poly([30, 68, 144, 68, 140, 63, 34, 63], '#232c1d');                       // شکم تیره
    poly([142, 30, 158, 37, 158, 56, 144, 65, 146, 40], '#333f30');            // دماغهٔ عقب
    // ورق‌های زرهی و خط پنل
    r(56, 34, 40, 30, '#37432f'); r(56, 34, 40, 2, '#4d5c45'); r(95, 34, 2, 30, '#242c1f');
    r(98, 34, 40, 30, '#323d2b'); r(98, 34, 40, 2, '#485741'); r(137, 34, 1, 30, '#222a1e');
    for (const [x, y] of [[60, 38], [70, 38], [88, 38], [102, 38], [116, 38], [132, 38], [60, 58], [88, 58], [102, 58], [132, 58]]) {
      r(x, y, 2, 2, '#8a9682'); r(x + 1, y + 1, 1, 1, '#2c3426');
    }
    // نوار خطر زرد/سیاه
    for (let i = 0; i < 9; i++) r(118 + i * 4, 44, 2, 12, i % 2 ? '#d8b02c' : '#1d221a');
    r(118, 44, 36, 1, '#f0d060'); r(118, 55, 36, 1, '#131710');
    // ---------- کابین ----------
    poly([20, 32, 62, 32, 70, 42, 66, 58, 22, 60, 14, 50, 16, 38], '#1a231d');
    poly([22, 35, 58, 35, 65, 43, 61, 55, 24, 57, 18, 49, 19, 40], '#5b8790');
    poly([24, 37, 34, 37, 28, 52, 22, 47], '#b6dfe6');                          // انعکاس شیشه
    r(24, 38, 7, 10, '#d8f4fa'); r(23, 36, 30, 1, '#9ec7ce');
    ln(30, 35, 30, 56, '#22302c', 1); ln(46, 35, 44, 55, '#22302c', 1);
    r(22, 56, 40, 2, '#2a352c'); r(33, 33, 12, 2, '#2a352c');
    // چشم قرمز و ابروی زرهی
    r(31, 47, 12, 7, '#15110e'); r(33, 48, 8, 4, '#c8261c'); r(34, 49, 4, 2, '#ff6a4a'); r(35, 49, 2, 1, '#ffd8c0');
    r(29, 45, 17, 2, '#2b352c');
    // ---------- مسلسل چانه ----------
    poly([14, 60, 46, 60, 49, 70, 44, 77, 20, 77, 10, 69], '#2b342a');
    r(12, 62, 30, 2, '#4b5847'); r(15, 66, 26, 1, '#1c231b');
    r(0, 65, 22, 5, '#1e241d'); r(0, 65, 22, 1, '#6b7769'); r(4, 70, 16, 2, '#171b16');
    r(0, 64, 3, 7, '#454f43'); r(0, 64, 3, 1, '#8c998b');                        // دهانه
    r(36, 62, 11, 9, '#43502e'); r(37, 64, 8, 1, '#6a7a46'); r(37, 68, 8, 1, '#2c351d'); // جعبهٔ فشنگ
    for (let i = 0; i < 4; i++) r(39 + i * 2, 66, 1, 2, '#c8a63a');
    // ---------- بال‌ها و راکت‌ها ----------
    poly([64, 50, 150, 50, 150, 58, 64, 58], '#2d3828');
    r(64, 50, 86, 1, '#556546'); r(64, 57, 86, 1, '#1b2118');
    const pod = (x) => {
      r(x, 58, 24, 15, '#3a4630'); r(x, 58, 24, 1, '#63754f'); r(x, 72, 24, 1, '#1e251a');
      for (let i = 0; i < 3; i++) { r(x + 3 + i * 7, 62, 4, 6, '#121611'); r(x + 3 + i * 7, 62, 4, 1, '#78886a'); r(x + 4 + i * 7, 64, 2, 3, '#2a3022'); }
      r(x + 22, 60, 2, 11, '#232a1d');
    };
    pod(66); pod(112);
    r(60, 44, 30, 4, '#c3ccd2'); r(60, 44, 30, 1, '#eef4f6'); r(88, 45, 5, 2, '#c0402e'); r(58, 42, 6, 8, '#2c3328');   // موشک
    r(104, 42, 34, 4, '#b8c2c8'); r(104, 42, 34, 1, '#eef4f6'); r(136, 43, 5, 2, '#c0402e'); r(102, 40, 6, 8, '#2c3328');
    // ---------- دم ----------
    poly([142, 40, 190, 35, 198, 39, 198, 46, 142, 56], '#35412e');
    r(142, 40, 56, 1, '#526344'); r(142, 55, 56, 1, '#1f261a');
    poly([184, 21, 198, 19, 204, 47, 190, 56], '#313d2a');
    r(184, 21, 14, 2, '#566848'); r(190, 26, 10, 1, '#232a1d'); r(190, 34, 12, 1, '#232a1d');
    r(196, 20, 4, 3, '#c33a2a'); r(198, 26, 2, 2, '#c8a63a');
    r(198, 34, 7, 3, '#242c20'); r(204, 29, 2, 13, '#6a7768'); r(204, 29, 2, 1, '#aab6a8');
    // ---------- دکل و ملخ ----------
    r(86, 17, 13, 11, '#36412f'); r(84, 16, 18, 3, '#4d5c45');
    r(80, 20, 29, 7, '#232a20'); r(80, 20, 29, 1, '#5c6a53'); r(88, 14, 8, 3, '#5c6a53');
    // ---------- اگزوز و چراغ ----------
    r(136, 29, 11, 9, '#1b211a'); r(137, 31, 8, 5, '#0c0e0a'); r(138, 33, 5, 2, '#a84e1e'); r(139, 34, 3, 1, '#ff9a3a');
    r(22, 58, 11, 5, '#3e4a3b'); r(23, 60, 9, 2, '#ffe9a0'); r(24, 60, 4, 1, '#fffbe0');
    // ---------- ارابه ----------
    ln(48, 68, 44, 81, '#283023', 3); ln(116, 68, 121, 81, '#283023', 3);
    r(34, 80, 100, 3, '#1d2319'); r(34, 80, 100, 1, '#5a6754'); r(36, 83, 96, 1, '#11140f');
    // ---------- آنتن و لولهٔ بادسنج ----------
    ln(150, 26, 168, 11, '#1c231b', 1); r(167, 10, 2, 2, '#c33a2a');
    ln(10, 50, 0, 50, '#87948b', 1);
    // ---------- نشان دلتا و آثار آسیب ----------
    poly([122, 42, 130, 53, 114, 53], '#e0bc38'); poly([122, 45, 127, 52, 117, 52], '#7a6418');
    for (const [x, y] of [[71, 48], [72, 49], [105, 61], [106, 62], [90, 55]]) r(x, y, 2, 2, '#1a1f17');
    r(63, 61, 5, 1, '#1a1f17'); r(120, 37, 7, 1, '#1a1f17');
  }, true);

  // سایهٔ بیضی زیر موجودات
  const shadow = () => get('shadow', 32, 12, (r, g) => {
    const grd = g.createRadialGradient(16, 6, 1, 16, 6, 15);
    grd.addColorStop(0, 'rgba(0,0,0,.5)'); grd.addColorStop(0.55, 'rgba(0,0,0,.26)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 32, 12);
  });

  return { heli, rescue, terrorcopter, shadow, setTheme, alien, tint, man, arm, knife, tile, palm, bush, ladder, backWall, backWood, barrel, propane, crate, cage, LOOKS };
})();
