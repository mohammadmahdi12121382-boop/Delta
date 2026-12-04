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
      g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; r(0, 0, src.width, src.height, '#0c0d0b');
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
    // ── قهرمان‌ها ──
    raad:   { skin: '#d29a70', hair: '#141210', vest: '#3e5a28', pants: '#5a3f22', boots: '#171614', bandana: '#c3201a', accent: '#e3bb3a', bare: true, strap: '#4a6a30', stubble: true, hairBig: true, wide: 1, noPack: true },
    kooh:   { skin: '#a97a4e', hair: '#2b2018', vest: '#4f5d34', pants: '#4b5334', boots: '#31281b', helmet: '#4f5d34', accent: '#caa03a', bare: true, strap: '#5b4127', beard: true, wide: 1 },
    shoale: { skin: '#cd986c', hair: '#2a211a', vest: '#4a522f', pants: '#434c2c', boots: '#382e1e', tank: '#b4511f', helmet: '#c8901e', accent: '#e07418', stubble: true },
    tir:    { skin: '#d09a6f', hair: '#2b231c', vest: '#5b6b3c', pants: '#4a5530', boots: '#3a2f1f', helmet: '#5a6a3c', accent: '#d8b455', pack: '#4f5d33', mustache: true },
    sayeh:  { skin: '#c8956c', hair: '#ded9cc', hood: '#27332f', vest: '#33413a', pants: '#313a2e', boots: '#26201a', scarf: '#2fa596', accent: '#2fa596', long: true, noPack: true },
    oghab:  { skin: '#b8845a', hair: '#3a2a18', vest: '#5f6238', pants: '#474a2c', boots: '#332c1c', hat: '#7d7642', accent: '#9a9a44', pack: '#4d5029', paint: '#3f5a2a' },
    nila:   { skin: '#d09a70', hair: '#2c241a', vest: '#55663a', pants: '#454f2e', boots: '#342a1c', bandana: '#b0522a', accent: '#b0522a', long: true },
    poolad: { skin: '#a97a55', hair: '#241d16', vest: '#5f6874', pants: '#41464c', boots: '#2b2f34', helmet: '#626b78', core: '#54ffe4', accent: '#d0a42c', beard: true, wide: 1 },
    meh:    { skin: '#cb986f', hair: '#1c2224', hood: '#22302b', vest: '#2e3f39', pants: '#28332e', boots: '#1e2622', halfmask: '#7c9a94', accent: '#86b6ac', noPack: true },
    azar:   { skin: '#ba835a', hair: '#dfe7ee', vest: '#3c3f46', pants: '#3a3828', boots: '#2c2a1c', helmet: '#474a52', accent: '#f0b41c', goggles: true, stubble: true },
    hunter: { skin: '#ae7850', hair: '#2a2a24', hood: '#2f4a3f', vest: '#3d5a4c', pants: '#3a4238', boots: '#282c22', halfmask: '#54615a', paint: '#2f6a4a', rag: '#2f5a4c', accent: '#c0862c', noPack: true },
    ahangar:{ skin: '#b8845a', hair: '#c8c4b8', vest: '#6a5236', pants: '#4a3a26', boots: '#2e2318', accent: '#c9a03a', bare: true, strap: '#7a5a34', mustache: true, bald: true, mech: true, wide: 1, noPack: true },
    jasem:  { skin: '#bc825a', hair: '#1c120c', vest: '#7a2b2b', pants: '#3b3428', boots: '#2a2318', bandana: '#a8302a', accent: '#c9a02e', bare: true, strap: '#7a2b2b', bald: true, mustache: true, noPack: true },
    ismail: { skin: '#b8815a', hair: '#2a1a10', vest: '#33404f', shirtC: '#3e4a5e', pants: '#26262a', boots: '#1e1e20', felt: '#5a4230', accent: '#4a7a4a', mustache: true, noPack: true },
    giso:   { skin: '#c9966d', hair: '#141010', vest: '#3d4828', shirtC: '#4e5c36', pants: '#3b3628', boots: '#2b2519', scarf: '#2f9e8e', accent: '#2f9e8e', long: true, noPack: true },
    asman:  { skin: '#b48055', hair: '#8a8a7e', vest: '#5c5636', pants: '#443a28', boots: '#2e2618', turban: '#b08a2c', accent: '#c9971e', bare: true, strap: '#6a4a28', beard: true, wings: true, wide: 1, noPack: true },
    // ── دشمن‌ها و گروگان ──
    grunt:  { skin: '#c99668', hair: '#111', vest: '#6a6a38', pants: '#4b4a2e', boots: '#2b2618', helmet: '#5a5c30', accent: '#8a8a3a', mask: '#2f3126' },
    bomber: { skin: '#c99668', hair: '#111', vest: '#8a2a20', pants: '#4b4a2e', boots: '#2b2618', helmet: '#6a2a1e', accent: '#c9a02e', mask: '#332b26', tnt: true },
    heavy:  { skin: '#b0805a', hair: '#111', vest: '#6f7138', pants: '#3d3b28', boots: '#2a2618', helmet: '#54562c', accent: '#9aa04a', mask: '#33332a', wide: 1 },
    sniper: { skin: '#c99668', hair: '#111', vest: '#4a5a3c', pants: '#343c2a', boots: '#242a1e', cap: '#3c4a2c', bandana: '#9c2a20', accent: '#9c2a20', mask: '#343a2e' },
    hostage:{ skin: '#cc976c', hair: '#7a4e22', vest: '#b4ae9a', shirtC: '#cfc9b4', pants: '#4e5c78', boots: '#2a2a26', accent: '#8a8474', beard: true, noPack: true },
  };

  // حالت پاها: [x پای عقب، بالا آمدن، x پای جلو، بالا آمدن]
  const POSES = {
    idle0: [12, 0, 20, 0], idle1: [12, 0, 20, 0],
    run0: [10, 0, 20, 1], run1: [14, 3, 18, 0], run2: [20, 1, 11, 0], run3: [17, 0, 14, 3],
    jump: [13, 4, 19, 2], fall: [11, 1, 20, 3], land: [11, 0, 20, 0],
    climb0: [13, 4, 18, 0], climb1: [13, 0, 18, 4], wall: [15, 3, 18, 0],
  };
  // رنگ را کمی زنده‌تر می‌کند (سایه‌ها ملایم بمانند)
  const boost = (hex, sat = 1.2, lit = 0.02) => {
    const n = parseInt(hex.slice(1).replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3'), 16);
    const r0 = (n >> 16) / 255, g0 = ((n >> 8) & 255) / 255, b0 = (n & 255) / 255;
    const mx = Math.max(r0, g0, b0), mn = Math.min(r0, g0, b0), d = mx - mn;
    let h = 0; const l0 = (mx + mn) / 2;
    if (d) { h = mx === r0 ? ((g0 - b0) / d + (g0 < b0 ? 6 : 0)) : mx === g0 ? (b0 - r0) / d + 2 : (r0 - g0) / d + 4; h /= 6; }
    const s = Math.min(1, (d ? d / (1 - Math.abs(2 * l0 - 1)) : 0) * sat), l = Math.min(1, l0 + lit);
    const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return `rgb(${Math.round(f(h + 1 / 3) * 255)},${Math.round(f(h) * 255)},${Math.round(f(h - 1 / 3) * 255)})`;
  };
  const parseCol = c => {
    if (c[0] === '#') { const n = parseInt(c.slice(1).replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3'), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
    const m = c.match(/\d+/g) || [0, 0, 0]; return [+m[0], +m[1], +m[2]];
  };
  const tint = (col, k) => {
    const [r0, g0, b0] = parseCol(col);
    const c = v => Math.round(clamp(k > 0 ? v + (255 - v) * k : v * (1 + k), 0, 255));
    return `rgb(${c(r0)},${c(g0)},${c(b0)})`;
  };

  /* ── رعد: پیکسل‌به‌پیکسل از اسپرایت بروفرس (رامبو) کپی شده ── */
  const RAAD_PAL = {
    '0': '#000000', '1': '#c20000', '2': '#610000', '3': '#870000', '4': '#9a0000',
    '5': '#c3866d', '6': '#e9a68c', '7': '#aa735d', '8': '#274620', '9': '#1e3619',
    'a': '#d79479', 'b': '#cf8c71', 'c': '#b57c65', 'd': '#6f401b', 'e': '#4c2709',
  };
  const RAAD_UP = [
    '..........................',
    '..........................',
    '..........................',
    '..........................',
    '..........................',
    '..........................',
    '..........................',
    '..........................',
    '..........000000..........',
    '..........000000..........',
    '........0000000000........',
    '111..1110002333300........',
    '...11..333041111..........',
    '...11..333041111..........',
    '.....33000056656..........',
    '...33..000056666..........',
    '....666000777777886.......',
    '....666000777777886.......',
    '...666697777777788666.....',
    '...aaaa98888888888aaa.....',
    '.....bb98888888888bbb.....',
    '.....bb98888888888bbb.....',
    '.....9998888888888ccc.....',
    '.....9999988888899ccc.....',
    '.....9999999999999........',
    '.....9999999999999........',
    '.....9999999999999........',
    '.....ddddddddddddd........',
    '.....ddddddddddddd........',
    '.....dddeeeeeeeeee........',
  ];
  const RAAD_LEGS = [['eee', '000', '000', '00000'], ['eee', '000', '000', '0000']];
  function blit(r, map, x0, y0) {
    for (let yy = 0; yy < map.length; yy++) {
      const row = map[yy];
      for (let xx = 0; xx < row.length; xx++) {
        const c = row[xx];
        if (c !== '.') r(x0 + xx, y0 + yy, 1, 1, RAAD_PAL[c]);
      }
    }
  }
  function raadMan(pose) {
    return get('raadman:' + pose, 40, 34, r => {
      const [bx, bl, fx, fl] = POSES[pose] || POSES.idle0;
      blit(r, RAAD_UP, 5, 0);
      blit(r, RAAD_LEGS[0], 10 + Math.round((bx - 12) * 0.8), 30 - bl);
      blit(r, RAAD_LEGS[1], 20 + Math.round((fx - 20) * 0.8), 30 - fl);
    });
  }

  /* تناسب مثل بروفرس: بوم ۴۰×۳۴، کف پا روی ۳۳، مرکز بدن x=18.
     سر ۱۰ پیکسل، تنه باریک و کشیده، پاهای نازک، خط دور مشکی. */
  function man(kind, pose) {
    if (kind === 'raad') return raadMan(pose);
    return get(`man:${kind}:${pose}`, 40, 34, r => {
      const L = LOOKS[kind], wd = L.wide || 0;
      const [bx, bl, fx, fl] = POSES[pose];
      const y = (pose === 'idle1' || pose === 'run1' || pose === 'run3') ? 1 : pose === 'land' ? 2 : 0;

      const skin = boost(L.skin, 1.12, 0);
      const skL = tint(skin, 0.16), skD = tint(skin, -0.22), skX = tint(skin, -0.42);
      const gear = boost(L.vest), geL = tint(gear, 0.26), geM = tint(gear, 0.08), geD = tint(gear, -0.28), geX = tint(gear, -0.48);
      const pants = boost(L.pants), paL = tint(pants, 0.22), paD = tint(pants, -0.2);
      const boot = boost(L.boots), boL = tint(boot, 0.26), boD = tint(boot, -0.25);
      const accent = L.accent || '#d9b23c', INK = '#0c0d0b';
      const topC = L.bare ? skin : (L.shirtC ? boost(L.shirtC) : gear);
      const topL = tint(topC, L.bare ? 0.08 : 0.24), topD = tint(topC, L.bare ? -0.14 : -0.26), topX = tint(topC, L.bare ? -0.3 : -0.42);

      // ── پاها: نازک، زانوبند، پوتین کوچک ──
      const leg = (x, lift, back) => {
        const bot = 33 - lift, bTop = bot - 4, top = 22 + y;
        const col = back ? paD : pants, hi = back ? tint(col, 0.16) : paL;
        r(x, top, 5, bTop - top, col);
        r(x, top, 1, bTop - top, hi);
        r(x + 4, top, 1, bTop - top, tint(col, -0.28));
        r(x, top + 3, 5, 1, tint(col, -0.32));                   // زانو
        r(x - 1, bTop, 6, 4, back ? boD : boot);                 // پوتین
        r(x - 1, bTop, 6, 1, back ? tint(boD, 0.22) : boL);
        r(x - 1, bTop + 2, 6, 1, tint(boot, -0.35));
        if (!back) { r(x + 5, bTop + 1, 1, 2, boot); }
        r(x - 1, bot, 6 + (back ? 0 : 1), 1, INK);               // کف
      };
      leg(bx, bl, true); leg(fx, fl, false);

      // ── پشت: کوله/مخزن/بال/بازوی عقب ──
      const pack = L.pack || '#4a5330';
      if (L.mech) {
        r(6, 10 + y, 3, 10, '#4c4840'); r(5, 9 + y, 4, 2, '#2a2722'); r(7, 8 + y, 5, 1, '#9aa0a8');
      } else if (L.tank) {
        r(6, 11 + y, 4, 9, L.tank); r(6, 11 + y, 4, 1, tint(L.tank, 0.3)); r(6, 18 + y, 4, 2, tint(L.tank, -0.34));
        r(7, 9 + y, 2, 2, '#8d949c');
      } else if (L.wings) {
        for (let i = 0; i < 5; i++) { const c = i % 2 ? '#8a7a52' : '#6a5a34'; r(8 - i, 11 + y + i * 2, 3, 3, c); }
      } else if (!(L.noPack || L.mask)) {
        r(7, 11 + y, 4, 9, pack);
        r(7, 11 + y, 4, 1, tint(pack, 0.3));
        r(7, 18 + y, 4, 1, tint(pack, -0.34));
        r(8, 13 + y, 1, 4, tint(pack, -0.18));
        r(9, 20 + y, 1, 2, '#2a2416');
      }
      // بازوی عقب
      r(11, 12 + y, 3, 5, skD); r(11, 12 + y, 3, 1, skin); r(11, 16 + y, 2, 4, skin); r(12, 20 + y, 2, 1, '#33322a');

      // ── تنه: شانهٔ شیب‌دار، کمر باریک ──
      const sw = 11 + wd * 2, sx = 13 - wd;      // شانه ۱۳..۲۳
      const cw = 9 + wd * 2, cx2 = 14 - wd;      // سینه ۱۴..۲۲
      const ww = 7 + wd * 2, wx = 15 - wd;       // کمر ۱۵..۲۱
      r(sx, 11 + y, sw, 3, topC);
      r(cx2, 14 + y, cw, 4, topC);
      r(wx, 18 + y, ww, 3, topC);
      r(sx, 11 + y, sw, 1, topL);
      r(sx, 12 + y, 1, 3, topX);
      r(sx + sw - 1, 12 + y, 1, 6, topX);
      r(wx + ww - 1, 18 + y, 1, 3, topX);

      if (L.bare) {                                              // رکابی + شانهٔ لخت
        r(sx, 11 + y, sw, 1, skin);
        r(sx - 1, 12 + y, 3, 4, skin); r(sx + sw - 2, 12 + y, 3, 4, skin);
        r(sx - 1, 12 + y, 3, 1, skin); r(sx - 1, 15 + y, 3, 1, skD);
        r(sx + 2, 12 + y, sw - 4, 7, gear);
        r(sx + 2, 12 + y, sw - 4, 1, geL);
        r(sx + 3, 13 + y, sw - 6, 1, geD);
        r(17, 14 + y, 1, 5, geX);
      } else if (L.shirtC) {                                     // پیراهن
        r(17, 12 + y, 1, 8, topD);
        r(15, 16 + y, 3, 1, topD); r(19, 18 + y, 3, 1, topD);
      } else {                                                    // جلیقه
        r(cx2, 13 + y, cw, 4, geD);
        r(cx2, 13 + y, cw, 1, geM);
        r(cx2, 16 + y, cw, 1, geX);
        for (const px of [14 - wd, 19 + wd]) { r(px, 14 + y, 2, 3, tint(geM, 0.1)); r(px, 14 + y, 2, 1, geL); }
        if (L.core) { r(17, 14 + y, 2, 2, L.core); r(17, 14 + y, 1, 1, '#fff'); }
      }
      if (L.tnt) { for (let i = 0; i < 3; i++) { r(14 + i * 2, 13 + y, 1, 6, '#b8a06a'); r(14 + i * 2, 12 + y, 1, 1, '#e0821c'); } }
      if (L.rag) { r(12, 13 + y, 3, 4, L.rag); r(11, 17 + y, 2, 4, tint(L.rag, -0.2)); }
      if (L.mech) { r(11, 16 + y, 3, 3, '#7d858f'); r(10, 19 + y, 4, 2, '#5c646e'); }
      if (L.pauldron) { r(11 - wd, 11 + y, 3, 3, '#8d99a6'); }

      // کمربند و سگک
      r(14 - wd, 21 + y, 9 + wd * 2, 2, '#3a2e1a');
      r(14 - wd, 21 + y, 9 + wd * 2, 1, '#6f5a30');
      r(17, 21 + y, 2, 2, accent);
      r(sx + sw - 3, 11 + y, 2, 1, accent);                      // نشان شانه

      // ── سر (۱۴..۲۳) ──
      r(17, 10 + y, 3, 2, skD);                                  // گردن
      r(14, 3 + y, 10, 9, skin);
      r(14, 3 + y, 1, 9, skD);
      r(23, 3 + y, 1, 9, skX);
      r(15, 3 + y, 5, 1, skL);
      r(21, 8 + y, 1, 1, skL);

      if (L.mask) {                                              // ماسک گازی
        const mk = tint(L.mask, 0.14);
        r(13, 4 + y, 12, 8, mk);
        r(13, 4 + y, 12, 1, tint(mk, 0.28)); r(13, 11 + y, 12, 1, tint(mk, -0.3));
        r(15, 6 + y, 2, 2, '#15170f'); r(20, 6 + y, 2, 2, '#15170f');
        r(15, 6 + y, 1, 1, '#9fc4bc'); r(20, 6 + y, 1, 1, '#9fc4bc');
        r(16, 9 + y, 4, 2, tint(mk, -0.28));
      } else {
        if (L.hood) {
          const hd = boost(L.hood);
          r(12, 5 + y, 2, 7, hd); r(24, 5 + y, 2, 7, hd);
          r(14, 2 + y, 10, 2, hd); r(14, 2 + y, 10, 1, tint(hd, 0.24));
        }
        if (L.halfmask) { r(14, 9 + y, 10, 3, L.halfmask); r(14, 9 + y, 10, 1, tint(L.halfmask, 0.26)); }
        if (L.stubble) r(15, 10 + y, 8, 2, tint(skin, -0.24));
        if (L.beard) { r(14, 9 + y, 10, 3, L.hair); r(15, 9 + y, 8, 1, tint(L.hair, 0.24)); }
        if (L.paint) { r(16, 9 + y, 3, 1, L.paint); r(17, 6 + y, 2, 1, L.paint); }
        r(16, 7 + y, 1, 2, '#17130e'); r(21, 7 + y, 1, 2, '#17130e');   // چشم‌ها
        r(15, 8 + y, 1, 1, tint(skin, -0.12)); r(22, 8 + y, 1, 1, tint(skin, -0.12));
        r(15, 6 + y, 2, 1, L.hair); r(20, 6 + y, 2, 1, L.hair);         // ابرو
        r(24, 8 + y, 1, 2, skin);                                       // بینی
        if (L.mustache) { r(18, 9 + y, 4, 1, L.hair); r(17, 9 + y, 1, 1, L.hair); r(22, 9 + y, 1, 1, L.hair); }
        else r(18, 10 + y, 4, 1, skX);
        r(17, 11 + y, 5, 1, tint(skin, -0.28));                          // چانه
      }

      // ── سرپوش ──
      if (L.helmet) {
        const hm = boost(L.helmet), hmL = tint(hm, 0.28), hmM = tint(hm, 0.1), hmD = tint(hm, -0.3), hmX = tint(hm, -0.5);
        r(16, 0 + y, 6, 1, hmL);
        r(14, 1 + y, 10, 1, hmM);
        r(14, 2 + y, 10, 2, hm);
        r(14, 2 + y, 1, 2, hmD);
        r(23, 2 + y, 1, 2, hmX);
        r(13, 4 + y, 12, 2, hmD);                                // لبه
        r(13, 4 + y, 12, 1, hmM);
        r(14, 5 + y, 10, 1, hmX);
        r(16, 2 + y, 6, 1, accent);
      } else if (L.cap) {
        r(14, 2 + y, 10, 4, L.cap);
        r(14, 2 + y, 10, 1, tint(L.cap, 0.3));
        r(18, 6 + y, 7, 2, tint(L.cap, -0.36));
        r(18, 6 + y, 7, 1, tint(L.cap, -0.16));
      } else if (L.hat) {
        r(12, 6 + y, 14, 2, tint(L.hat, -0.22));
        r(14, 2 + y, 10, 4, L.hat);
        r(14, 2 + y, 10, 1, tint(L.hat, 0.28));
      } else if (L.felt) {
        r(15, 2 + y, 9, 4, L.felt); r(17, 0 + y, 5, 2, L.felt);
        r(13, 5 + y, 13, 2, tint(L.felt, -0.22)); r(16, 2 + y, 6, 1, tint(L.felt, 0.24));
      } else if (L.turban) {
        r(14, 2 + y, 10, 4, L.turban); r(16, 0 + y, 7, 2, L.turban);
        r(14, 3 + y, 10, 1, tint(L.turban, -0.26)); r(14, 2 + y, 10, 1, tint(L.turban, 0.26));
        r(10, 4 + y, 3, 6, tint(L.turban, -0.12)); r(9, 8 + y, 3, 3, tint(L.turban, -0.26));
      } else {
        if (L.bald) { r(16, 2 + y, 6, 1, tint(skin, 0.26)); r(17, 1 + y, 5, 1, tint(skin, 0.14)); }
        else {
          r(15, 2 + y, 8, 2, L.hair);
          r(14, 3 + y, 2, 3, L.hair);
          r(16, 1 + y, 6, 1, L.hair);
          r(17, 1 + y, 4, 1, tint(L.hair, 0.3));
        }
        if (L.long) { r(13, 4 + y, 2, 7, L.hair); r(12, 7 + y, 1, 6, tint(L.hair, -0.2)); }
        if (L.hairBig) {                                           // موی پرپشت و بلند (سبک رامبو)
          r(13, 0 + y, 9, 2, L.hair);
          r(11, 2 + y, 15, 2, L.hair);
          r(10, 1 + y, 3, 2, L.hair); r(23, 1 + y, 3, 2, L.hair);    // تیغه‌های مو
          r(11, 4 + y, 4, 6, L.hair);
          r(12, 10 + y, 3, 2, L.hair);
          r(24, 4 + y, 2, 5, L.hair);
          r(12, 0 + y, 9, 1, tint(L.hair, 0.3));
          r(12, 9 + y, 3, 1, tint(L.hair, 0.16));
        }
      }
      if (L.bandana) {                                           // باندانا + دنباله
        r(14, 4 + y, 10, 2, L.bandana);
        r(14, 4 + y, 10, 1, tint(L.bandana, 0.26));
        r(11, 4 + y, 3, 2, tint(L.bandana, -0.1));
        r(9, 6 + y, 2, 3, tint(L.bandana, -0.26));
        if (L.hairBig) {                                          // دنباله‌های باندانا که در باد می‌لرزند
          r(8, 3 + y, 3, 2, L.bandana);
          r(6, 6 + y, 3, 2, tint(L.bandana, -0.16));
          r(4, 9 + y, 2, 2, tint(L.bandana, -0.3));
          r(11, 4 + y, 1, 1, tint(L.bandana, -0.1));
        }
      }
      if (L.goggles) { r(13, 5 + y, 12, 2, '#1e2018'); r(15, 5 + y, 2, 2, '#c08c22'); r(20, 5 + y, 2, 2, '#c08c22'); }
      if (L.scarf) { r(15, 12 + y, 8, 2, L.scarf); r(12, 14 + y, 5, 2, L.scarf); r(10, 16 + y, 3, 1, tint(L.scarf, -0.26)); }
    }, true);
  }

  // دست جلو و سلاح؛ نقطهٔ شانه (۸،۸) است. بوم کمی جمع می‌شود تا سلاح به تناسب بدن بروفرس باشد
  const ARM_SCALE = 0.85;
  function arm(kind) {
    const raw = get('arm:' + kind + ':raw', 48, 22, r => {
      const L = LOOKS[kind];
      const sk = boost(L.skin, 1.12, 0), skL = tint(sk, 0.18), skD = tint(sk, -0.24);
      const sleeve = L.bare ? sk : (L.shirtC ? boost(L.shirtC) : boost(L.vest));
      const hand = (x, y) => {
        r(x, y, 4, 4, '#3a382c'); r(x, y, 4, 1, '#615d46'); r(x + 1, y + 1, 2, 2, '#4c4936');
        r(x, y + 3, 4, 1, '#171610');
      };
      const armBase = () => {
        r(6, 4, 5, 6, sk);                                     // بازو
        r(6, 4, 5, 1, skL); r(6, 9, 5, 1, skD);
        if (!L.bare) { r(7, 4, 4, 3, sleeve); r(7, 4, 4, 1, tint(sleeve, 0.26)); }
        r(8, 10, 7, 3, sk); r(8, 10, 7, 1, skL); r(8, 12, 7, 1, skD);   // ساعد
        r(7, 9, 2, 1, skD);                                    // آرنج
      };
      const metal = (x, y, w, h, c) => { r(x, y, w, h, c); r(x, y, w, 1, tint(c, 0.4)); r(x, y + h - 1, w, 1, tint(c, -0.4)); };
      switch (kind) {
        case 'raad': armBase(); metal(6, 9, 7, 4, '#6a4424'); metal(12, 7, 17, 7, '#454852'); metal(29, 8, 12, 3, '#2c2e36'); r(41, 6, 3, 6, '#17181c');
          r(18, 14, 4, 7, '#25262c'); r(19, 19, 4, 3, '#25262c'); metal(14, 5, 8, 2, '#2c2e36'); r(33, 5, 2, 4, '#17181c'); r(20, 8, 5, 1, '#2c2e36');
          for (let i = 0; i < 4; i++) r(23 + i * 2, 9, 1, 3, '#17181c'); hand(14, 12); break;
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
        case 'asman': r(6, 6, 4, 6, sk); metal(6, 9, 6, 3, '#e09a24'); r(8, 12, 4, 5, sk); r(9, 14, 8, 3, sk); r(9, 16, 8, 1, tint(sk, -0.24)); metal(13, 13, 3, 5, '#e09a24'); r(14, 15, 1, 1, '#fff0c0'); hand(17, 13); break;
        case 'grunt': armBase(); metal(5, 9, 8, 5, '#6a4424'); metal(12, 8, 18, 5, '#3a3c44'); metal(30, 9, 7, 3, '#25262c'); r(18, 13, 3, 6, '#222'); r(20, 17, 3, 3, '#222'); hand(14, 12); break;
        case 'heavy': armBase(); metal(10, 6, 17, 12, '#5c626c'); metal(27, 7, 17, 3, '#b8bec6'); metal(27, 11, 17, 3, '#9097a0'); metal(27, 15, 17, 3, '#6c727a'); metal(40, 6, 3, 13, '#34373e'); metal(13, 17, 9, 4, '#d9a521'); hand(15, 10); break;
        case 'sniper': armBase(); metal(7, 10, 32, 4, '#54391e'); metal(39, 11, 7, 2, '#222'); metal(18, 6, 11, 4, '#17181c'); hand(14, 12); break;
        default: r(7, 4, 4, 6, sk); r(7, 4, 4, 1, skL); r(8, 9, 5, 8, sk); r(8, 9, 1, 8, skL); r(8, 15, 5, 2, skD);   // دست خالی
      }
    }, true);
    let s = cache.get('arm:' + kind);
    if (!s) {
      s = make(48, 22, (r, g) => {
        g.imageSmoothingEnabled = false;
        const ARM_SC = kind === 'raad' ? 0.62 : ARM_SCALE;   // رعد لاغرتر است، سلاحش هم کوچک‌تر
        const t = ARM_SC, p = 8 - 8 * ARM_SC;      // شانه در جای خودش می‌ماند
        const dy = kind === 'raad' ? 3 : 0;        // سلاح هم‌ارتفاع سینه
        g.setTransform(t, 0, 0, t, p, p + dy);
        g.drawImage(raw, 0, 0);
      });
      cache.set('arm:' + kind, s);
    }
    return s;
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
