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
  function get(key, w, h, draw) {
    let s = cache.get(key);
    if (!s) { s = make(w, h, draw); cache.set(key, s); }
    return s;
  }

  const LOOKS = {
    raad:   { skin: '#e2a876', hair: '#2a1b12', vest: '#3f6b34', vestD: '#2c4b25', pants: '#3b3a2a', band: '#f2c230', gun: '#33343a' },
    kooh:   { skin: '#a8714a', hair: '#15100c', vest: '#7a5a34', vestD: '#58401f', pants: '#2f3b4a', band: null, gun: '#5a3a22', beard: true, wide: true },
    shoale: { skin: '#efc096', hair: '#c4411d', vest: '#b04a28', vestD: '#7d3018', pants: '#2c2c34', band: '#222', gun: '#8a8f96', tank: '#d9a521' },
    tir:    { skin: '#d79a6c', hair: '#6b6b6b', vest: '#2f4f6b', vestD: '#1f3547', pants: '#33402c', band: null, gun: '#4f7a36', cap: '#27435c' },
    grunt:  { skin: '#d7a27a', hair: '#111', vest: '#77703f', vestD: '#565028', pants: '#4a4430', band: null, gun: '#2b2b2f', mask: '#141414' },
    bomber: { skin: '#d7a27a', hair: '#111', vest: '#b3261e', vestD: '#6f130e', pants: '#4a4430', band: null, gun: null, mask: '#141414', tnt: true },
    heavy:  { skin: '#c98f66', hair: '#111', vest: '#8a8a4c', vestD: '#5d5d30', pants: '#3a3526', band: null, gun: '#9a9ea6', mask: '#222', wide: true },
    sniper: { skin: '#d7a27a', hair: '#111', vest: '#4d5f45', vestD: '#33422e', pants: '#2d3328', band: '#a3201a', gun: '#3a2a1c', mask: '#2d3328' },
    hostage:{ skin: '#e2a876', hair: '#7a4a22', vest: '#d8d2c0', vestD: '#a8a28f', pants: '#51607a', band: null, gun: null },
  };

  // آدم کوچک رو به راست در بوم ۲۴×۲۲؛ پاها پایین بوم
  function man(kind, frame) {
    return get(`man:${kind}:${frame}`, 24, 22, r => {
      const L = LOOKS[kind], wide = L.wide ? 2 : 0;
      const bob = (frame === 1 || frame === 3) ? 1 : 0;
      const legs = { 0: [[8, 0], [13, 0]], 1: [[7, 0], [14, 1]], 2: [[9, 0], [12, 0]], 3: [[10, 1], [13, 0]], 4: [[7, 2], [14, 1]] }[frame];
      for (const [lx, lift] of legs) {
        r(lx, 16 - lift, 3, 5, L.pants);
        r(lx, 20 - lift, 4, 2, '#1b1410');
      }
      const y = bob;
      // تنه
      r(7 - wide, 9 + y, 10 + wide * 2, 7, L.vest);
      r(7 - wide, 13 + y, 10 + wide * 2, 3, L.vestD);
      r(7 - wide, 15 + y, 10 + wide * 2, 1, '#241a10');
      r(5 - wide, 9 + y, 3, 6, L.skin);
      if (L.tank) { r(3, 8 + y, 4, 8, L.tank); r(3, 11 + y, 4, 1, '#7a5a0c'); }
      if (L.tnt) { for (let i = 0; i < 3; i++) r(8 + i * 3, 11 + y, 2, 4, '#e8d8a0'); r(8, 12 + y, 8, 1, '#111'); }
      // سر
      r(8, 2 + y, 8, 7, L.mask || L.skin);
      if (L.mask) { r(12, 4 + y, 4, 2, L.skin); r(14, 4 + y, 1, 1, '#000'); }
      else {
        r(8, 1 + y, 8, 2, L.hair); r(8, 2 + y, 2, 4, L.hair);
        r(13, 4 + y, 1, 2, '#1a1010'); r(15, 4 + y, 1, 2, '#1a1010');
      }
      if (L.beard) { r(10, 6 + y, 6, 4, L.hair); }
      if (L.band) { r(8, 3 + y, 8, 1, L.band); r(5, 3 + y, 3, 1, L.band); r(4, 4 + y, 2, 1, L.band); }
      if (L.cap) { r(8, 0 + y, 8, 3, L.cap); r(14, 2 + y, 4, 1, L.cap); }
      // اسلحه و دست جلو
      if (L.gun) {
        if (kind === 'tir') { r(7, 8 + y, 16, 4, L.gun); r(21, 8 + y, 2, 4, '#2d481f'); r(13, 12 + y, 2, 2, '#222'); }
        else if (kind === 'heavy') { r(11, 11 + y, 12, 4, L.gun); r(20, 11 + y, 1, 4, '#444'); r(22, 12 + y, 1, 2, '#222'); }
        else if (kind === 'sniper') { r(9, 11 + y, 15, 2, L.gun); r(12, 10 + y, 5, 1, '#111'); }
        else { r(11, 11 + y, 10, 3, L.gun); r(20, 11 + y, 3, 1, '#17171a'); r(14, 14 + y, 2, 2, L.gun); }
      }
      r(11, 12 + y, 4, 3, L.skin);
    });
  }

  function portrait(kind) {
    return get('face:' + kind, 20, 20, r => {
      const L = LOOKS[kind];
      r(0, 0, 20, 20, '#14202c'); r(3, 16, 14, 4, L.vest);
      r(4, 3, 12, 13, L.skin); r(4, 2, 12, 4, L.hair); r(3, 4, 2, 7, L.hair);
      r(7, 8, 3, 1, L.hair); r(12, 8, 3, 1, L.hair); r(8, 9, 2, 2, '#111'); r(13, 9, 2, 2, '#111');
      r(10, 13, 5, 1, '#6a2a20');
      if (L.beard) { r(6, 12, 10, 6, L.hair); r(10, 13, 4, 1, '#6a2a20'); }
      if (L.band) r(3, 5, 14, 2, L.band);
      if (L.cap) { r(3, 1, 13, 5, L.cap); r(13, 5, 6, 1, L.cap); }
    });
  }

  function tile(type, variant) {
    return get(`tile:${type}:${variant}`, 16, 16, r => {
      const n = (i) => hash(i + variant * 91, type * 17 + i * 3);
      const speckle = (cols, count) => { for (let i = 0; i < count; i++) r(Math.floor(n(i) * 15), Math.floor(n(i + 50) * 15), n(i + 7) > 0.6 ? 2 : 1, 1, cols[i % cols.length]); };
      if (type === 1) {            // خاک
        r(0, 0, 16, 16, '#3a3322'); speckle(['#4a422c', '#2a2418', '#55492e'], 28);
        if (variant === 3) { r(4, 6, 6, 4, '#4d4a3c'); r(5, 6, 4, 1, '#66624f'); }
      } else if (type === 2) {     // آجر سنگی
        r(0, 0, 16, 16, '#2b2c20'); r(1, 1, 14, 14, '#5d5e44'); r(1, 1, 14, 2, '#7b7c59'); r(1, 13, 14, 2, '#45462f');
        if (variant % 2) { r(4, 4, 8, 8, '#3e3f2c'); r(5, 5, 6, 6, '#6a6b4c'); r(7, 7, 2, 2, '#3e3f2c'); }
        else { r(8, 3, 1, 10, '#3e3f2c'); speckle(['#4a4b34', '#767755'], 10); }
      } else if (type === 3) {     // فولاد
        r(0, 0, 16, 16, '#4b525c'); r(0, 0, 16, 2, '#828b97'); r(0, 14, 16, 2, '#2c3138');
        r(2, 3, 2, 2, '#aab2bd'); r(12, 3, 2, 2, '#aab2bd'); r(2, 11, 2, 2, '#aab2bd'); r(12, 11, 2, 2, '#aab2bd');
        r(5, 7, 6, 2, '#373d45');
      } else if (type === 4) {     // چوب
        r(0, 0, 16, 16, '#5a3a20'); r(0, 0, 16, 2, '#8a5d34'); r(0, 7, 16, 1, '#2e1c0e'); r(0, 15, 16, 1, '#2e1c0e');
        r(variant * 3 + 2, 0, 1, 16, '#3d2713'); r(2, 3, 1, 1, '#c9a46a'); r(13, 11, 1, 1, '#c9a46a');
      } else if (type === 5) {     // کاه (سقف کلبه)
        r(0, 0, 16, 16, '#b8862c');
        for (let i = 0; i < 16; i += 3) { r(i, Math.floor(n(i) * 3), 2, 13 + Math.floor(n(i + 4) * 3), '#d9a93f'); r(i + 2, 0, 1, 12, '#8d641c'); }
        r(0, 0, 16, 1, '#f0cb62');
      }
    });
  }

  const ladder = () => get('ladder', 16, 16, r => {
    r(3, 0, 2, 16, '#8a6230'); r(11, 0, 2, 16, '#8a6230'); r(5, 3, 6, 2, '#b3843f'); r(5, 11, 6, 2, '#b3843f');
  });

  const backWall = v => get('back:' + v, 16, 16, r => {
    r(0, 0, 16, 16, '#1c1b14');
    for (let i = 0; i < 9; i++) r(Math.floor(hash(i, v) * 14), Math.floor(hash(v, i) * 14), 2, 2, i % 2 ? '#25231a' : '#14130e');
  });
  const backWood = () => get('backwood', 16, 16, r => {
    r(0, 0, 16, 16, 'rgba(26,16,9,.92)'); r(0, 0, 3, 16, '#2c1c0f'); r(8, 0, 1, 16, '#120b06'); r(0, 6, 16, 2, '#34220f');
  });

  const barrel = () => get('barrel', 12, 16, r => {
    r(1, 0, 10, 16, '#b3231c'); r(0, 2, 12, 2, '#6f130e'); r(0, 12, 12, 2, '#6f130e'); r(2, 0, 2, 16, '#d94a3c');
    r(4, 5, 5, 4, '#f2e9da'); r(5, 6, 1, 1, '#111'); r(7, 6, 1, 1, '#111'); r(5, 9, 3, 1, '#f2e9da');
  });
  const propane = () => get('propane', 12, 18, r => {
    r(3, 0, 6, 3, '#8d949c'); r(1, 3, 10, 15, '#e8e8e0'); r(8, 3, 3, 15, '#b9bab2'); r(1, 16, 10, 2, '#7d7e78');
    r(3, 8, 6, 5, '#c3271d'); r(5, 9, 2, 2, '#fff');
  });
  const crate = () => get('crate', 14, 14, r => {
    r(0, 0, 14, 14, '#8a5a2c'); r(1, 1, 12, 12, '#a8703a'); r(0, 6, 14, 2, '#5e3a18');
    for (let i = 1; i < 13; i++) r(i, i, 2, 1, '#5e3a18');
  });
  const cage = () => get('cage', 22, 24, r => {
    r(0, 0, 22, 3, '#6b727c'); r(0, 21, 22, 3, '#4a5058');
    for (let x = 1; x < 22; x += 5) r(x, 3, 2, 18, '#8a929d');
  });

  return { man, portrait, tile, ladder, backWall, backWood, barrel, propane, crate, cage, get, LOOKS };
})();
