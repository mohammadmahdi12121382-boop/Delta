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
  function get(key, w, h, draw, lined) {
    let s = cache.get(key);
    if (!s) { s = make(w, h, draw); if (lined) s = outline(s); cache.set(key, s); }
    return s;
  }

  const LOOKS = {
    // ── قهرمان‌ها: یونیفرم و تجهیزات نظامی؛ رنگ نشانه و سرپوش هر کس جداست ──
    raad:   { skin: '#cf9a70', shade: '#a0714a', hair: '#2a2018', vest: '#4d6135', vestD: '#33431f', rig: '#3a4a22', pants: '#414d2e', boots: '#332a1e', helmet: '#4a5a33', accent: '#d6b23c', stubble: true },
    kooh:   { skin: '#a5764f', shade: '#7a5533', hair: '#33251a', vest: '#565032', vestD: '#3a3520', rig: '#453f24', pants: '#3b3a28', boots: '#2f2618', helmet: '#4b4a2c', accent: '#c9922e', beard: true, wide: 2, noPack: true },
    shoale: { skin: '#d09c74', shade: '#a2734c', hair: '#2a211a', vest: '#4e5a34', vestD: '#33401f', rig: '#3c4622', pants: '#404b2c', boots: '#332a1e', helmet: '#45532f', accent: '#df6a1c', tank: '#a8501a' },
    tir:    { skin: '#d9a077', shade: '#a9764c', hair: '#2b231c', vest: '#57653c', vestD: '#3a4626', rig: '#424c2a', pants: '#46512f', boots: '#332a1e', helmet: '#4d5c36', accent: '#c9a558', mustache: true, wide: 1 },
    sayeh:  { skin: '#cf9a72', shade: '#a0714a', hair: '#d8d6cc', vest: '#3b4030', vestD: '#262a1e', rig: '#2e3324', pants: '#33372a', boots: '#241f16', accent: '#2f9e92', band: '#2f9e92', scarf: '#26695f', long: true, noPack: true },
    oghab:  { skin: '#c08c62', shade: '#906440', hair: '#3a2a18', vest: '#5b5c38', vestD: '#3c3d22', rig: '#474826', pants: '#454630', boots: '#2f2a1c', hat: '#7a7340', accent: '#8a8a3a', paint: '#3f5a2a' },
    nila:   { skin: '#d29c72', shade: '#a2724c', hair: '#2a231c', vest: '#4f5f38', vestD: '#344022', rig: '#3e4a26', pants: '#414d2e', boots: '#2f261a', helmet: '#485734', accent: '#b0522a', long: true },
    poolad: { skin: '#ae7d56', shade: '#7f5836', hair: '#241d16', vest: '#5c636a', vestD: '#3b4147', rig: '#4a5058', pants: '#3f4348', boots: '#282c30', helmet: '#5a6169', accent: '#c9a02c', beard: true, pauldron: '#7c8894', wide: 2 },
    meh:    { skin: '#d3a077', shade: '#a3724c', hair: '#1c2224', vest: '#33473f', vestD: '#1f2e29', rig: '#293a34', pants: '#2a3630', boots: '#1d2521', helmet: '#32463e', accent: '#7fa8a0', halfmask: '#7c9a94' },
    azar:   { skin: '#c08a62', shade: '#90603c', hair: '#b8c8d4', vest: '#3a3a38', vestD: '#24241f', rig: '#2e2e28', pants: '#3a3824', boots: '#2a2818', helmet: '#43423c', accent: '#e0a91c', stubble: true, goggles: true },
    hunter:  { skin: '#b8815a', shade: '#8a5c39', hair: '#2a2a24', vest: '#3d5a4c', vestD: '#26382f', rig: '#324a3e', pants: '#3a4238', boots: '#282c22', accent: '#8a6a2e', halfmask: '#4e5a54', thermal: true, rag: '#2f5a4c', pauldron: '#8a5c2c', noPack: true },
    ahangar: { skin: '#c08a62', shade: '#90603c', hair: '#c8c4b8', vest: '#6a5236', vestD: '#463523', rig: '#54402a', pants: '#4a3a26', boots: '#2e2318', accent: '#c9a03a', mustache: true, bald: true, wide: 2, mech: true, noPack: true },
    jasem:   { skin: '#c48a62', shade: '#935f3c', hair: '#1c120c', vest: '#7a2b2b', vestD: '#521c1c', rig: '#5e2020', pants: '#3b3428', boots: '#2a2318', accent: '#c9a02e', bald: true, mustache: true, noPack: true },
    ismail:  { skin: '#c0895f', shade: '#8f6039', hair: '#2a1a10', vest: '#3e4a5e', vestD: '#27303e', rig: '#33404f', pants: '#26262a', boots: '#1e1e20', accent: '#4a7a4a', mustache: true, felt: '#5a4230', noPack: true },
    giso:    { skin: '#d6a077', shade: '#a3734c', hair: '#141010', vest: '#4e5c36', vestD: '#333d24', rig: '#3d4828', pants: '#3b3628', boots: '#2b2519', accent: '#2f9e8e', long: true, cuff: '#a8693a', noPack: true },
    asman:   { skin: '#bd8459', shade: '#8c5c38', hair: '#8a8a7e', vest: '#5c5636', vestD: '#3d3a22', rig: '#4a4526', pants: '#443a28', boots: '#2e2618', accent: '#c9971e', beard: true, turban: '#b08a2c', wings: true, wide: 2, noPack: true },
    // ── دشمن‌ها و گروگان ──
    grunt:  { skin: '#cf9a70', shade: '#9c6c46', hair: '#111', vest: '#6a6a38', vestD: '#494a24', rig: '#57582c', pants: '#4b4a2e', boots: '#2b2618', helmet: '#5a5c30', accent: '#8a8a3a', mask: '#23241d' },
    bomber: { skin: '#cf9a70', shade: '#9c6c46', hair: '#111', vest: '#8a2a20', vestD: '#5e1a14', rig: '#6e2018', pants: '#4b4a2e', boots: '#2b2618', helmet: '#6a2a1e', accent: '#c9a02e', mask: '#23241d', tnt: true },
    heavy:  { skin: '#bd8a62', shade: '#8c5f3e', hair: '#111', vest: '#6f7138', vestD: '#4b4c22', rig: '#5c5e2c', pants: '#3d3b28', boots: '#2a2618', helmet: '#54562c', accent: '#9aa04a', mask: '#2a2a22', wide: 2 },
    sniper: { skin: '#cf9a70', shade: '#9c6c46', hair: '#111', vest: '#4a5a3c', vestD: '#303c26', rig: '#3c4a2e', pants: '#343c2a', boots: '#242a1e', cap: '#3c4a2c', accent: '#9c2a20', mask: '#2c3226', band: '#9c2a20' },
    hostage:{ skin: '#d7a077', shade: '#a3734a', hair: '#7a4e22', vest: '#cfc9b4', vestD: '#a09a86', rig: '#b4ae9a', pants: '#4e5c78', boots: '#2a2a26', accent: '#8a8474', beard: true, noPack: true },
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
      const gear = L.vest, gearD = L.vestD, gearL = L.vestL || tint(gear, 0.24);
      const rig = L.rig || tint(gear, -0.3), boots = L.boots || '#342a1c';
      const pants = L.pants || tint(gear, -0.15), pantsD = L.pantsD || tint(pants, -0.32);
      const accent = L.accent || '#c9b45a';
      // ── پاها: شلوار نظامی، ساق‌پوش، پوتین ──
      const leg = (x, lift, back) => {
        const top = 22 + Math.min(y, 2) - Math.min(lift, 2), col = back ? pantsD : pants;
        r(x, top, 4, 28 - lift - top, col);
        r(x, top, 1, 28 - lift - top, tint(col, 0.18));
        r(x + 3, top, 1, 28 - lift - top, tint(col, -0.3));
        if (!back) r(x, top + 2, 4, 1, tint(col, -0.28));                       // زانوبند
        r(x - 1, 27 - lift, 6, 3, gearD); r(x - 1, 27 - lift, 6, 1, tint(gearD, 0.28));
        r(x - 1, 30 - lift, 6, 2, boots); r(x - 1, 30 - lift, 6, 1, tint(boots, 0.3));
        r(x - 1, 32 - lift, 6, 1, '#100c06');
      };
      leg(bx, bl, true); leg(fx, fl, false);
      const tx = 13 - wd, tw = 11 + wd * 2;
      // ── کوله‌پشتی و قمقمه ──
      const pack = L.tank || '#48512f';
      if (!(L.noPack || L.mask)) {
        r(tx - 4, 12 + y, 5, 9, pack);
        r(tx - 4, 12 + y, 5, 1, tint(pack, 0.3));
        r(tx - 4, 19 + y, 5, 2, tint(pack, -0.35));
        r(tx - 3, 14 + y, 2, 4, tint(pack, -0.22));
        r(tx - 4, 21 + y, 5, 1, tint(gearD, 0.1));
      }
      if (L.mech) { r(tx - 5, 10 + y, 3, 10, '#4a4640'); r(tx - 6, 9 + y, 4, 2, '#2a2722'); r(tx - 5, 8 + y, 8, 1, '#9aa0a8'); }
      // ── تنه: زره، جلیقهٔ فشنگ، کمربند ──
      r(tx, 11 + y, tw, 10, gear);
      r(tx, 11 + y, tw, 1, gearL);
      r(tx, 11 + y, 2, 10, tint(gearD, -0.1));
      r(tx + tw - 1, 12 + y, 1, 9, gearD);
      r(tx + 1, 13 + y, tw - 2, 1, tint(rig, -0.1));
      r(tx + 2, 15 + y, 3, 4, rig); r(tx + 2, 15 + y, 3, 1, tint(rig, 0.3));
      r(tx + tw - 5, 15 + y, 3, 4, rig); r(tx + tw - 5, 15 + y, 3, 1, tint(rig, 0.3));
      r(tx + 1, 19 + y, tw - 2, 1, tint(rig, -0.1));
      r(tx, 21 + y, tw, 2, '#251d12'); r(tx + 4, 21 + y, 3, 2, '#8a7a46');
      r(tx + tw - 4, 11 + y, 2, 3, accent);                                     // نشان شانه
      if (L.shirt) { r(tx + 3, 12 + y, 5, 6, L.shirt); r(tx + 3, 12 + y, 5, 1, tint(L.shirt, 0.2)); }
      if (L.tnt) { for (let i = 0; i < 4; i++) { r(tx + 1 + i * 3, 14 + y, 2, 6, '#b8a06a'); r(tx + 1 + i * 3, 13 + y, 1, 1, '#e0821c'); } r(tx, 17 + y, tw, 1, '#15100c'); }
      if (L.pauldron) { r(tx - 1, 10 + y, 5, 4, L.pauldron); r(tx - 1, 10 + y, 5, 1, tint(L.pauldron, 0.35)); }
      if (L.rag) { r(tx - 3, 14 + y, 4, 5, L.rag); r(tx - 3, 19 + y, 1, 3, L.rag); }
      if (L.cuff) r(tx - 1, 17 + y, 3, 2, L.cuff);
      // ── سر: گردن، صورت، چشم ──
      r(17, 11 + y, 3, 2, L.shade);
      r(14, 6 + y, 11, 6, L.skin);
      r(14, 6 + y, 2, 6, L.shade);
      r(14, 12 + y, 11, 1, tint(L.skin, -0.32));
      r(18, 8 + y, 2, 1, '#171008'); r(22, 8 + y, 2, 1, '#171008');
      r(19, 10 + y, 3, 1, tint(L.skin, -0.34));
      if (L.mask) {                                                             // ماسک گازی
        r(13, 6 + y, 13, 7, L.mask);
        r(13, 6 + y, 13, 1, tint(L.mask, 0.22));
        r(16, 7 + y, 7, 3, tint(L.mask, -0.28));
        r(17, 8 + y, 5, 1, tint(L.skin, 0.25));
        r(18, 10 + y, 3, 3, tint(L.mask, -0.4));
      } else {
        if (L.halfmask) { r(14, 9 + y, 11, 4, L.halfmask); r(14, 9 + y, 11, 1, tint(L.halfmask, 0.28)); }
        if (L.stubble) r(15, 10 + y, 9, 3, tint(L.skin, -0.28));
        if (L.beard) { r(14, 9 + y, 11, 5, L.hair); r(16, 13 + y, 8, 2, L.hair); r(17, 10 + y, 4, 1, tint(L.hair, 0.24)); }
        if (L.mustache) { r(17, 10 + y, 7, 1, L.hair); r(23, 11 + y, 1, 2, L.hair); }
        if (L.scar) { r(20, 6 + y, 1, 2, tint(L.skin, 0.35)); r(21, 10 + y, 1, 2, tint(L.skin, 0.35)); }
        if (L.paint) { r(16, 8 + y, 4, 1, L.paint); r(17, 10 + y, 2, 1, L.paint); }
        if (L.thermal) { r(16, 7 + y, 7, 2, '#24261e'); r(17, 7 + y, 2, 2, '#b4561a'); r(21, 7 + y, 2, 2, '#b4561a'); }
      }
      // ── کلاه‌خود یا سرپوش ──
      if (L.helmet) {
        const helm = L.helmet, helmD = L.helmetD || tint(helm, -0.38);
        r(13, 2 + y, 13, 4, helm);
        r(14, 1 + y, 11, 1, helm);
        r(15, 0 + y, 9, 1, tint(helm, 0.16));
        r(13, 2 + y, 2, 4, helmD);
        r(12, 6 + y, 15, 2, helmD);
        r(12, 6 + y, 15, 1, tint(helm, -0.12));
        r(15, 4 + y, 7, 1, accent);
        r(18, 9 + y, 1, 3, tint(helmD, -0.05));
      } else if (L.cap) {
        r(13, 3 + y, 12, 4, L.cap); r(14, 2 + y, 10, 1, L.cap);
        r(13, 3 + y, 12, 1, tint(L.cap, 0.25)); r(18, 7 + y, 8, 2, tint(L.cap, -0.34));
      } else if (L.hat) {
        r(11, 6 + y, 16, 2, tint(L.hat, -0.2));
        r(13, 2 + y, 11, 4, L.hat); r(13, 2 + y, 11, 1, tint(L.hat, 0.28)); r(13, 5 + y, 11, 1, tint(L.hat, -0.3));
      } else if (L.felt) {
        r(14, 2 + y, 11, 4, L.felt); r(16, 0 + y, 7, 2, L.felt);
        r(11, 5 + y, 17, 2, tint(L.felt, -0.25)); r(15, 2 + y, 7, 1, tint(L.felt, 0.25));
      } else if (L.turban) {
        r(12, 2 + y, 14, 5, L.turban); r(14, 0 + y, 10, 2, L.turban);
        r(12, 4 + y, 14, 1, tint(L.turban, -0.3)); r(9, 5 + y, 4, 6, tint(L.turban, -0.12));
      } else {
        if (!L.bald) { r(14, 4 + y, 11, 3, L.hair); r(13, 5 + y, 2, 4, L.hair); r(16, 3 + y, 7, 1, L.hair); r(16, 4 + y, 5, 1, tint(L.hair, 0.28)); }
        else { r(15, 4 + y, 9, 1, tint(L.skin, 0.28)); r(17, 3 + y, 4, 1, tint(L.skin, 0.16)); }
        if (L.long) { r(12, 6 + y, 3, 8, L.hair); r(11, 10 + y, 2, 6, tint(L.hair, -0.2)); }
        if (L.goggles) { r(13, 6 + y, 13, 2, '#20221a'); r(15, 6 + y, 3, 2, '#8a6a24'); r(21, 6 + y, 3, 2, '#8a6a24'); }
      }
      if (L.band && !L.helmet) { r(13, 5 + y, 13, 2, L.band); r(13, 5 + y, 13, 1, tint(L.band, 0.25)); r(9, 6 + y, 4, 2, L.band); r(7, 8 + y, 4, 2, tint(L.band, -0.25)); }
      if (L.scarf) { r(14, 11 + y, 11, 2, L.scarf); r(10, 13 + y, 6, 2, L.scarf); r(8, 15 + y, 4, 2, tint(L.scarf, -0.25)); }
      if (L.wings) { for (let i = 0; i < 7; i++) { const c = i % 2 ? '#8a7a52' : '#6a5a34'; r(tx - 4 - i, 10 + y + i * 2, 4, 3, c); r(tx - 5 - i, 12 + y + i * 2, 3, 3, tint(c, -0.28)); } }
    }, true);
  }

  // دست جلو و سلاح (درشت و کلفت)؛ نقطهٔ شانه (۸،۸) است
  function arm(kind) {
    return get('arm:' + kind, 48, 22, r => {
      const L = LOOKS[kind];
      const hand = (x, y) => { r(x, y, 5, 5, '#3c3b32'); r(x, y, 5, 1, '#605e4e'); r(x, y + 4, 5, 1, '#23221b'); r(x + 1, y + 1, 3, 3, '#2e2d26'); };
      const armBase = () => { r(6, 5, 6, 6, L.vest); r(6, 5, 6, 1, tint(L.vest, 0.3)); r(9, 10, 8, 4, L.vestD); r(7, 13, 4, 3, L.skin); r(9, 15, 8, 1, tint(L.skin, -0.3)); };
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

  return { tint, man, arm, knife, tile, palm, bush, ladder, backWall, backWood, barrel, propane, crate, cage, LOOKS };
})();
