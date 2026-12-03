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
    raad:   { skin: '#e8ac7c', shade: '#b97a52', hair: '#241710', vest: '#4a7a3a', vestD: '#31552a', pants: '#5a5236', band: '#f2c230', stubble: true },
    kooh:   { skin: '#a9714a', shade: '#7d4e30', hair: '#3a2314', vest: '#8a6436', vestD: '#5e4222', pants: '#33455c', beard: true, bald: true, scar: true, wide: 2 },
    shoale: { skin: '#f2c59c', shade: '#c9916a', hair: '#d4481c', vest: '#b8472a', vestD: '#7d2c18', pants: '#34343e', goggles: true, long: true, tank: '#e0aa22' },
    tir:    { skin: '#dc9e70', shade: '#aa7048', hair: '#8c8c8c', vest: '#34587a', vestD: '#223b54', pants: '#3d4a30', cap: '#2a486a', mustache: true, wide: 1 },
    sayeh:  { skin: '#d9a47e', shade: '#a87454', hair: '#e9eef2', vest: '#3b3150', vestD: '#251e36', pants: '#26222f', scarf: '#17b3a4', long: true },
    oghab:  { skin: '#c68c60', shade: '#96623e', hair: '#4a3018', vest: '#6c7246', vestD: '#484e2c', pants: '#4c452e', hat: '#8a7d4c', paint: '#3f5a2a' },
    grunt:  { skin: '#dba882', shade: '#a87656', hair: '#111', vest: '#8a7e44', vestD: '#625a2e', pants: '#514a32', mask: '#1b1b1b' },
    bomber: { skin: '#dba882', shade: '#a87656', hair: '#111', vest: '#c02a20', vestD: '#78140e', pants: '#514a32', mask: '#1b1b1b', tnt: true },
    heavy:  { skin: '#c99068', shade: '#966444', hair: '#111', vest: '#939050', vestD: '#646232', pants: '#3d3828', mask: '#26262a', helmet: '#5c6040', wide: 2 },
    sniper: { skin: '#dba882', shade: '#a87656', hair: '#111', vest: '#52664a', vestD: '#374632', pants: '#2f362a', mask: '#32382c', band: '#b0241c' },
    hostage:{ skin: '#e8ac7c', shade: '#b97a52', hair: '#8a5424', vest: '#e0dac8', vestD: '#aca690', pants: '#566686', beard: true },
  };

  // حالت پاها: [x پای عقب، بالا آمدن، x پای جلو، بالا آمدن]
  const POSES = {
    idle0: [9, 0, 16, 0], idle1: [9, 0, 16, 0],
    run0: [7, 0, 18, 1], run1: [11, 2, 14, 0], run2: [18, 1, 7, 0], run3: [14, 0, 11, 2],
    jump: [9, 4, 17, 2], fall: [7, 1, 18, 3], land: [7, 0, 18, 0],
    climb0: [9, 4, 16, 0], climb1: [9, 0, 16, 4], wall: [12, 3, 16, 0],
  };

  // بدن رو به راست، بوم ۳۲×۳۰؛ کف پا در پایین بوم و وسط بدن x=14
  function man(kind, pose) {
    return get(`man:${kind}:${pose}`, 32, 30, r => {
      const L = LOOKS[kind], wd = L.wide || 0;
      const [bx, bl, fx, fl] = POSES[pose];
      const y = (pose === 'idle1' || pose === 'run1' || pose === 'run3') ? 1 : pose === 'land' ? 3 : 0;
      const leg = (x, lift) => {
        const top = 22 + Math.min(y, 2) - Math.min(lift, 2);
        r(x, top, 4, 28 - lift - top, L.pants);
        r(x, 26 - lift, 5, 3, '#2a1c12'); r(x + 3, 26 - lift, 2, 1, '#4a3422');
      };
      leg(bx, bl); leg(fx, fl);
      // تنه
      const tx = 8 - wd, tw = 12 + wd * 2;
      if (L.tank) { r(tx - 3, 13 + y, 4, 9, L.tank); r(tx - 3, 16 + y, 4, 1, '#7a5a0c'); r(tx - 2, 12 + y, 2, 1, '#999'); }
      r(tx, 14 + y, tw, 8, L.vest); r(tx, 19 + y, tw, 3, L.vestD);
      r(tx, 21 + y, tw, 2, '#2c1e12'); r(13, 21 + y, 3, 2, '#d9b24a');
      r(tx + 2, 16 + y, 3, 3, L.vestD); r(tx + tw - 5, 16 + y, 3, 3, L.vestD);
      r(12, 14 + y, 4, 2, L.skin);
      r(tx - 1, 14 + y, 3, 7, L.shade);                       // دست عقب
      if (L.tnt) { for (let i = 0; i < 4; i++) { r(tx + 1 + i * 3, 16 + y, 2, 5, '#e8d49a'); r(tx + 1 + i * 3, 15 + y, 1, 1, '#ff8a1e'); } r(tx, 18 + y, tw, 1, '#111'); }
      // سر
      const face = L.mask || L.skin;
      r(8, 3 + y, 12, 11, face); r(8, 12 + y, 11, 2, L.mask || L.shade); r(7, 6 + y, 1, 5, face);
      if (L.mask) {
        r(12, 6 + y, 8, 4, L.skin); r(14, 7 + y, 2, 2, '#fff'); r(18, 7 + y, 2, 2, '#fff'); r(15, 7 + y, 1, 2, '#000'); r(19, 7 + y, 1, 2, '#000');
        r(13, 6 + y, 7, 1, '#3a1e14'); r(8, 3 + y, 12, 1, '#3c3c40');
      } else {
        if (!L.bald) { r(8, 1 + y, 12, 4, L.hair); r(7, 3 + y, 3, 7, L.hair); r(17, 5 + y, 3, 1, L.hair); r(10, 0 + y, 7, 1, L.hair); }
        else r(10, 3 + y, 5, 1, '#d9a47c');
        if (L.long) { r(5, 4 + y, 4, 12, L.hair); r(4, 9 + y, 2, 8, L.hair); }
        r(10, 8 + y, 2, 3, L.shade);                          // گوش
        r(13, 6 + y, 3, 1, '#2a160e'); r(17, 6 + y, 3, 1, '#2a160e');
        r(14, 7 + y, 2, 2, '#fff'); r(18, 7 + y, 2, 2, '#fff'); r(15, 7 + y, 1, 2, '#161018'); r(19, 7 + y, 1, 2, '#161018');
        r(19, 9 + y, 2, 2, L.shade);                          // بینی
        r(15, 12 + y, 4, 1, '#6e2a20');
        if (L.stubble) for (let i = 0; i < 7; i++) r(11 + i + (i % 2), 11 + y + (i % 3), 1, 1, '#6a4434');
        if (L.beard) { r(10, 10 + y, 10, 5, L.hair); r(12, 15 + y, 7, 2, L.hair); r(15, 11 + y, 4, 1, '#8a3a2c'); r(13, 10 + y, 8, 1, L.hair); }
        if (L.mustache) { r(14, 11 + y, 7, 2, L.hair); r(20, 12 + y, 1, 2, L.hair); }
        if (L.scar) { r(17, 4 + y, 1, 2, '#e8b89a'); r(18, 9 + y, 1, 3, '#d9a088'); }
        if (L.paint) { r(12, 10 + y, 4, 1, L.paint); r(12, 12 + y, 3, 1, L.paint); }
      }
      if (L.goggles) { r(8, 3 + y, 13, 2, '#2c2c30'); r(13, 2 + y, 3, 3, '#7fe0ff'); r(17, 2 + y, 3, 3, '#7fe0ff'); }
      if (L.band) { r(7, 4 + y, 13, 2, L.band); r(3, 5 + y, 4, 2, L.band); r(2, 7 + y, 3, 2, L.band); }
      if (L.cap) { r(8, 1 + y, 12, 4, L.cap); r(18, 4 + y, 5, 2, '#172c44'); r(14, 2 + y, 2, 2, '#f2c230'); }
      if (L.helmet) { r(7, 1 + y, 14, 5, L.helmet); r(9, 0 + y, 10, 1, L.helmet); r(8, 2 + y, 6, 1, '#7c8058'); }
      if (L.hat) { r(5, 4 + y, 18, 2, L.hat); r(9, 0 + y, 10, 4, L.hat); r(9, 3 + y, 10, 1, '#4c4426'); }
      if (L.scarf) { r(10, 12 + y, 10, 3, L.scarf); r(5, 13 + y, 6, 2, L.scarf); r(3, 15 + y, 4, 2, L.scarf); r(12, 11 + y, 9, 2, L.scarf); }
    }, true);
  }

  // دست جلو و سلاح؛ نقطهٔ شانه (۸،۸) است
  function arm(kind) {
    return get('arm:' + kind, 40, 18, r => {
      const L = LOOKS[kind];
      const hand = (x, y) => { r(x, y, 4, 4, L.skin); r(x, y + 3, 4, 1, L.shade); };
      const armBase = () => { r(6, 7, 5, 5, L.skin); r(6, 7, 5, 2, L.vest); r(9, 10, 6, 3, L.skin); };
      switch (kind) {
        case 'raad':                 // مسلسل
          armBase(); r(11, 7, 14, 5, '#3b3d45'); r(11, 7, 14, 1, '#6a6e79'); r(25, 8, 7, 2, '#23242a'); r(16, 12, 3, 5, '#2a2b30'); r(8, 8, 4, 3, '#5a3a20'); hand(13, 11); break;
        case 'kooh':                 // ساچمه‌ای دو لول
          armBase(); r(7, 8, 7, 5, '#6a4222'); r(13, 7, 18, 3, '#7a7e86'); r(13, 11, 18, 2, '#52565e'); r(17, 12, 8, 3, '#8a5a30'); hand(13, 11); break;
        case 'shoale':               // شعله‌افکن
          armBase(); r(10, 8, 15, 5, '#8c9199'); r(10, 8, 15, 1, '#c4c9d0'); r(25, 7, 4, 7, '#44474e'); r(29, 9, 2, 3, '#222'); r(14, 13, 5, 3, '#e0aa22'); r(30, 8, 2, 1, '#6ad4ff'); hand(12, 11); break;
        case 'tir':                  // بازوکا روی دوش
          r(0, 1, 36, 7, '#5d8a3c'); r(0, 1, 36, 2, '#8cbc5c'); r(0, 6, 36, 2, '#3c5e26'); r(0, 0, 4, 9, '#35501f'); r(33, 0, 5, 9, '#35501f'); r(37, 2, 2, 5, '#111');
          r(14, 0, 6, 2, '#2c2c30'); r(10, 3, 3, 3, '#c0302a'); r(17, 8, 3, 4, '#23262a'); r(27, 8, 3, 4, '#23262a'); armBase(); hand(16, 8); hand(26, 8); break;
        case 'sayeh':                // شمشیر
          armBase(); r(14, 9, 3, 6, '#d9b24a'); r(9, 11, 5, 2, '#4a1e2a'); r(17, 11, 18, 2, '#e8f2f8'); r(17, 12, 17, 1, '#8fa4b4'); r(35, 11, 2, 1, '#e8f2f8'); hand(12, 10); break;
        case 'oghab':                // تک‌تیر
          armBase(); r(7, 9, 10, 4, '#6a4a28'); r(16, 9, 16, 3, '#3a3c42'); r(32, 10, 7, 1, '#23242a'); r(15, 5, 11, 3, '#1c1d22'); r(25, 5, 2, 3, '#6ad4ff'); r(18, 12, 3, 3, '#222'); hand(13, 11); break;
        case 'grunt':
          armBase(); r(11, 8, 14, 4, '#33343a'); r(25, 9, 5, 2, '#222'); r(16, 12, 3, 4, '#222'); r(8, 9, 4, 3, '#5a3a20'); hand(13, 11); break;
        case 'heavy':
          armBase(); r(10, 7, 14, 8, '#5a5f68'); r(24, 8, 12, 2, '#b4bac2'); r(24, 11, 12, 2, '#8a9098'); r(33, 7, 2, 7, '#333'); r(12, 15, 6, 3, '#d9a521'); hand(13, 9); break;
        case 'sniper':
          armBase(); r(10, 9, 24, 3, '#4a3420'); r(34, 10, 5, 1, '#222'); r(15, 6, 9, 2, '#141416'); hand(13, 11); break;
        default:                     // دست خالی
          r(6, 7, 4, 4, L.vest); r(7, 10, 4, 7, L.skin);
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

  const palm = v => get('palm:' + v, 72, 96, r => {
    const lean = v % 2 ? 1 : -1;
    for (let y = 95; y > 22; y -= 4) { const x = 33 + Math.round(lean * Math.pow((95 - y) / 73, 2) * 8); r(x, y - 3, 6, 4, '#7a5a2c'); r(x, y - 3, 6, 1, '#a47e42'); r(x + 4, y - 3, 2, 4, '#523a1a'); }
    const cx = 36 + lean * 8, cy = 24;
    for (const [dx, drop, col] of [[-1, 0.9, '#2f6e24'], [1, 0.9, '#2f6e24'], [-1, 0.35, '#4c9a2c'], [1, 0.35, '#4c9a2c'], [-0.55, -0.7, '#63b436'], [0.55, -0.7, '#63b436']]) {
      for (let s = 0; s < 11; s++) {
        const x = Math.round(cx + dx * s * 3), y = Math.round(cy - s * (1.8 - Math.abs(drop)) * (drop < 0 ? 1.1 : 0.7) + Math.max(0, drop + 0.3) * s * s * 0.28);
        r(x - 2, y, 5, 3, col); r(x - 1, y + 3, 2, 3 - (s % 2), '#24561c'); r(x - 1, y, 3, 1, '#8ed44a');
      }
    }
    r(cx - 3, cy, 4, 4, '#8a5a1e'); r(cx + 1, cy + 1, 4, 4, '#a8702a');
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

  return { man, arm, knife, tile, palm, bush, ladder, backWall, backWood, barrel, propane, crate, cage, LOOKS };
})();
