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

  // اسپرایت قهرمان‌ها از شیت خود بروفرس — ۴۰×۳۴، ۱۶ قهرمان
  const BRO_ATLAS = new Image();
  BRO_ATLAS.src = 'data:image/png;base64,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';
  const BRO_RECT = {"ahangar":[0,0,40,34],"raad":[40,0,40,34],"nila":[80,0,40,34],"kooh":[120,0,40,34],"shoale":[0,34,40,34],"tir":[40,34,40,34],"sayeh":[80,34,40,34],"oghab":[120,34,40,34],"poolad":[0,68,40,34],"meh":[40,68,40,34],"azar":[80,68,40,34],"hunter":[120,68,40,34],"jasem":[0,102,40,34],"ismail":[40,102,40,34],"giso":[80,102,40,34],"asman":[120,102,40,34]};
  const broBase = new Map(), broCache = new Map();
  function broCanvas(kind) {
    const rc = BRO_RECT[kind];
    if (!rc || !BRO_ATLAS.complete || !BRO_ATLAS.naturalWidth) return null;
    let c = broBase.get(kind);
    if (c) return c;
    c = document.createElement('canvas'); c.width = 40; c.height = 34;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.drawImage(BRO_ATLAS, rc[0], rc[1], rc[2], rc[3], 0, 0, 40, 34);
    broBase.set(kind, c);
    return c;
  }
  // حالت‌ها: [گام پاها، جابه‌جایی بدن، جمع‌شدن (فرود)، خم به جلو]
  const BRO_POSE = {
    idle0: [0, 0, 0, 0], idle1: [0, -1, 0, 0],
    run0: [4, 0, 0, 1], run1: [2, -1, 0, 1], run2: [-4, 0, 0, 0], run3: [-2, -1, 0, 0],
    jump: [-1, -3, 0, 1], fall: [1, 1, 0, 0], land: [0, 0, 4, 0],
    climb0: [3, -1, 0, 1], climb1: [-2, 0, 0, 0], wall: [2, -1, 0, 1],
  };
  const HIP = 21;
  function broMan(kind, pose) {
    const base = broCanvas(kind);
    if (!base) return null;
    const key = kind + ':' + pose;
    let c = broCache.get(key);
    if (c) return c;
    const P = BRO_POSE[pose] || BRO_POSE.idle0, dx = P[0], dy = P[1], squash = P[2], lean = P[3];
    c = document.createElement('canvas'); c.width = 40; c.height = 34;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    if (squash) {
      g.drawImage(base, 0, 0, 40, 34, 0, squash, 40, 34 - squash);              // فرود: جمع‌شده
    } else {
      g.drawImage(base, 0, HIP, 40, 34 - HIP, dx, HIP + dy, 40, 34 - HIP);      // پاها با گام
      g.drawImage(base, 0, 0, 40, HIP + 4, lean, dy - 1, 40, HIP + 4);          // بدن، کمی خمیده
    }
    broCache.set(key, c);
    return c;
  }

  // بدن رو به راست، بوم ۴۰×۳۴؛ کف پا پایین بوم و وسط بدن x=18
  function man(kind, pose) {
    const bm = broMan(kind, pose);
    if (bm) return bm;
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
