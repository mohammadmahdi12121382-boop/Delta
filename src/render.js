'use strict';
/* رسم پس‌زمینهٔ چندلایه، زمین، و رابط کاربری */
const Render = (() => {
  let layers = null;
  const THEMES = {
    jungle: { sky: ['#3a5870', '#87a0ab'], hills: ['#35586f', '#274459', '#1a3042'], palms: [7, 6, 8], clouds: true, g0: '#2c5018', g1: '#3a6a1c', g2: '#6a9a2c', tint: null },
    hive: { sky: ['#120a24', '#4a2250'], hills: ['#4a2a6a', '#34194f', '#220f38'], palms: [0, 0, 0], clouds: false, g0: '#5a2a7a', g1: '#7a3f9f', g2: '#d070f0', tint: 'rgba(120,40,160,.32)' },
  };
  let TH = THEMES.jungle, THN = 'jungle';
  function setTheme(n) {
    if (n === THN && layers) return;
    THN = n; TH = THEMES[n]; Sprites.setTheme(TH.tint); init();
  }
  function silhouettes(color, base, amp, palms, seed) {
    const c = document.createElement('canvas'); c.width = 512; c.height = D.VIEW_H;
    const g = c.getContext('2d'); g.fillStyle = color;
    for (let x = 0; x < 512; x += 8) {
      const k = x / 512 * Math.PI * 2;
      const h = base + Math.round((Math.sin(k * 2 + seed) + Math.sin(k * 5 + seed * 2) * 0.5) * amp / 4) * 4 + Math.floor(hash(x, seed) * 3) * 4;
      g.fillRect(x, D.VIEW_H - h, 8, h);
    }
    for (let i = 0; i < palms; i++) {
      const x = Math.floor((i + hash(i, seed) * 0.6) * 512 / palms), top = D.VIEW_H - base - 24 - Math.floor(hash(seed, i) * 50);
      g.fillRect(x, top, 5, D.VIEW_H - top);
      for (let a = 0; a < 6; a++) {
        const dir = a % 2 ? 1 : -1, lift = (a >> 1) * 6;
        for (let s = 0; s < 7; s++) g.fillRect(x + dir * s * 4, top - lift + Math.floor(s * s * (0.5 + (2 - (a >> 1)) * 0.15)), 8, 6);
      }
    }
    return c;
  }
  function init() {
    layers = [
      { img: silhouettes(TH.hills[0], 95, 24, TH.palms[0], 3), p: 0.15 },
      { img: silhouettes(TH.hills[1], 70, 22, TH.palms[1], 11), p: 0.3 },
      { img: silhouettes(TH.hills[2], 38, 18, TH.palms[2], 29), p: 0.5 },
    ];
  }
  function background(g, camX, camY) {
    const W = D.viewW, H = D.VIEW_H;
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, TH.sky[0]); sky.addColorStop(1, TH.sky[1]);
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    if (!TH.clouds) {                                      // هاگ‌های درخشان
      const tt = Date.now() / 1000;
      for (let i = 0; i < 36; i++) {
        const x = ((hash(i, 5) * 900 - camX * 0.1 + Math.sin(tt * 0.5 + i) * 8) % 480 + 480) % 480, y = (hash(i, 6) * H + tt * (6 + hash(i, 7) * 10)) % H;
        g.fillStyle = i % 3 ? 'rgba(160,255,120,.5)' : 'rgba(220,140,255,.5)'; g.fillRect(Math.round(x), Math.round(y), 2, 2);
      }
    }
    g.fillStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < (TH.clouds ? 5 : 0); i++) {
      const x = ((i * 160 - camX * 0.05) % 800 + 800) % 800 - 100, y = 20 + (i * 37) % 60;
      g.fillRect(x, y, 70, 12); g.fillRect(x + 14, y - 8, 36, 8);
    }
    for (const L of layers) {
      const ox = -Math.floor((camX * L.p) % 512), oy = Math.round(clamp((200 - camY) * L.p * 0.4, -10, 40));
      for (let x = ox; x < W; x += 512) {
        g.drawImage(L.img, x, oy);
      }
    }
  }
  function terrain(g, world, camX, camY) {
    const S = D.TILE;
    const x0 = Math.max(0, Math.floor(camX / S)), x1 = Math.min(world.w - 1, Math.ceil((camX + D.viewW) / S));
    const y0 = Math.max(0, Math.floor(camY / S)), y1 = Math.min(world.h - 1, Math.ceil((camY + D.VIEW_H) / S));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = world.i(x, y), px = x * S, py = y * S, t = world.tiles[i], b = world.back[i];
      if (!t && b) g.drawImage(b === 2 ? Sprites.backWood() : Sprites.backWall(Math.floor(hash(x, y) * 4)), px, py);
      if (world.ladders[i]) g.drawImage(Sprites.ladder(), px, py);
      if (!t) continue;
      g.drawImage(Sprites.tile(t, Math.floor(hash(x, y) * 4)), px, py);
      if (t === T.DIRT) {
        if (world.get(x, y - 1) === T.EMPTY) {          // لبهٔ سنگی و چمن
          g.fillStyle = '#55584a'; g.fillRect(px, py + 3, S, 8);
          g.fillStyle = '#787c66'; g.fillRect(px + 1, py + 4, S - 2, 2);
          g.fillStyle = '#2c2e24'; g.fillRect(px, py + 11, S, 2); g.fillRect(px + (x % 2 ? 0 : 9), py + 4, 1, 7);
          if (hash(x, y + 3) > 0.7) { g.fillRect(px + 4, py + 6, 8, 4); g.fillStyle = '#6a6d58'; g.fillRect(px + 5, py + 7, 6, 2); }
          if (hash(x + 5, y) > 0.72) for (let k = 0; k < 3; k++) {
            const fx = px + 2 + k * 5, fh = 3 + Math.floor(hash(x + k, y) * 4);
            g.fillStyle = TH.g0; g.fillRect(fx, py - fh, 1, fh); g.fillStyle = k % 2 ? '#e0402c' : '#f26a2c'; g.fillRect(fx - 1, py - fh - 2, 3, 2);
          }
          g.fillStyle = TH.g1; g.fillRect(px, py, S, 4);
          g.fillStyle = TH.g2; g.fillRect(px, py - 1, S, 2);
          for (let k = 0; k < 4; k++) {
            const r = hash(x * 4 + k, y);
            g.fillStyle = TH.g2; g.fillRect(px + k * 4 + 1, py - 1 - Math.floor(r * 4), 1, Math.floor(r * 4));
            g.fillStyle = TH.g1; g.fillRect(px + k * 4 + 2, py + 3, 2, Math.floor(r * 5));
          }
        }
        if (world.get(x, y + 1) === T.EMPTY && hash(x, y + 9) > 0.55) { g.fillStyle = '#3f6a22'; g.fillRect(px + 4, py + S, 2, 3 + Math.floor(hash(y, x) * 7)); }
      }
      if (t === T.THATCH) {
        for (let k = 0; k < S; k += 2) { g.fillStyle = k % 4 ? '#c8942c' : '#ecc052'; g.fillRect(px + k, py + S - 1, 2, 2 + Math.floor(hash(x * 8 + k, y) * 5)); }
        if (world.get(x, y - 1) === T.EMPTY) { g.fillStyle = '#5a3a1c'; g.fillRect(px - 1, py - 5, S + 2, 5); g.fillStyle = '#8a6030'; g.fillRect(px - 1, py - 5, S + 2, 1); g.fillStyle = '#d8c880'; g.fillRect(px + 6, py - 5, 2, 5); }
      }
      if (t === T.WOOD && world.get(x, y - 1) === T.EMPTY && x % 2) { g.fillStyle = '#d8c880'; g.fillRect(px + 5, py, 2, 7); g.fillRect(px + 9, py, 2, 7); }
      const stain = world.stains.get(i);
      if (stain) for (const s of stain) { g.fillStyle = s.c; g.fillRect(px + s.x, py + s.y, 2, 2); }
      if (world.hp[i] < TILE_HP[t]) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(px + 4, py + 3, 2, 6); g.fillRect(px + 6, py + 8, 5, 2); }
    }
    for (const f of world.falling) {
      const jitter = f.delay > 0 ? rand(-1, 1) : 0;
      for (const c of f.cells) g.drawImage(Sprites.tile(c.t, 0), c.x * S + jitter, Math.round(c.y * S + f.off));
    }
  }

  function text(g, str, x, y, size, color, align = 'center') {
    g.font = `bold ${size}px Tahoma, sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.direction = 'rtl';
    g.fillStyle = '#000'; g.fillText(str, x + 1, y + 1);
    g.fillStyle = color; g.fillText(str, x, y);
    g.direction = 'ltr';
  }

  // ---------- اجزای رابط ----------
  function roundRect(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }

  function panel(g, x, y, w, h, alpha = 0.55, r = 5) {
    g.fillStyle = `rgba(4,9,14,${alpha})`; roundRect(g, x, y, w, h, r); g.fill();
    g.strokeStyle = 'rgba(140,200,230,.22)'; g.lineWidth = 1; g.stroke();
  }

  function card(g, x, y, w, h) {
    g.fillStyle = 'rgba(8,16,24,.9)'; roundRect(g, x, y, w, h, 7); g.fill();
    g.strokeStyle = 'rgba(120,200,220,.35)'; g.lineWidth = 1; g.stroke();
    g.fillStyle = 'rgba(120,200,220,.45)'; g.fillRect(x + 12, y + 1, w - 24, 1);
  }

  const badgeW = str => Math.max(76, str.length * 7 + 24);
  function badge(g, str, x, y, t) {
    const w = badgeW(str), h = 19, k = 0.5 + 0.5 * Math.sin(t * 6);
    g.fillStyle = `rgba(255,190,40,${0.15 + k * 0.13})`; roundRect(g, x - w / 2, y - h / 2, w, h, 9); g.fill();
    g.strokeStyle = `rgba(255,214,90,${0.5 + k * 0.45})`; g.lineWidth = 1.4; g.stroke();
    text(g, str, x, y + 0.5, 10, '#ffe98a');
  }

  // فلاش آسیب و هالهٔ خطر وقتی جان آخر است
  let vig = null, vigW = 0, vigH = 0;
  function hurt(g, game) {
    const W = D.viewW, H = D.VIEW_H, p = game.player;
    if (!p) return;
    if (game.hurtT > 0) {
      g.fillStyle = `rgba(172,22,28,${0.42 * (game.hurtT / 0.5)})`;
      g.fillRect(0, 0, W, H);
    }
    const maxHp = (HEROES[p.hero] && HEROES[p.hero].hp) || 1;
    if (p.dead || maxHp < 2 || p.hp > 1) return;
    if (!vig || vigW !== W || vigH !== H) {
      vigW = W; vigH = H;
      const cx = W / 2, cy = H / 2;
      vig = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.24, cx, cy, Math.max(W, H) * 0.64);
      vig.addColorStop(0, 'rgba(190,20,30,0)');
      vig.addColorStop(1, 'rgba(190,20,30,.66)');
    }
    g.globalAlpha = 0.42 + 0.22 * Math.sin(game.time * 6);
    g.fillStyle = vig; g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
  }

  function hud(g, game) {
    const p = game.player, W = D.viewW, H = D.VIEW_H, Hh = HEROES[p.hero];
    // ---------- پنل قهرمان ----------
    panel(g, 4, 4, 152, 34, 0.52);
    g.save();
    roundRect(g, 7, 7, 27, 27, 3); g.clip();
    g.fillStyle = 'rgba(28,58,78,.75)'; g.fillRect(7, 7, 27, 27);
    g.drawImage(Sprites.man(p.hero, 'idle0'), 9, 0, 21, 17, 9, 8, 24, 22);
    g.restore();
    roundRect(g, 7, 7, 27, 27, 3);
    g.strokeStyle = 'rgba(150,210,235,.3)'; g.lineWidth = 1; g.stroke();
    text(g, Hh.name, 148, 13, 10, '#ffe14a', 'right');
    text(g, `جان ${game.lives}`, 148, 27, 8, '#cfe4f0', 'right');
    // نوار جان برای قهرمان‌های چندجانی
    const maxHp = Hh.hp || 1;
    if (maxHp > 1) {
      const bx = 38, bw = 70;
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(bx, 9, bw, 6);
      for (let i = 0; i < maxHp; i++) {
        const seg = (bw - 2) / maxHp;
        g.fillStyle = i < p.hp ? (p.hp === 1 ? '#ff8a4a' : '#e0392b') : 'rgba(255,255,255,.13)';
        g.fillRect(bx + 1 + i * seg, 10, Math.max(1, seg - 1.5), 4);
      }
    }
    // مهمات مهارت ویژه
    for (let i = 0; i < (Hh.ammo || 0); i++) {
      const x = 38 + i * 9, on = i < p.ammo;
      g.fillStyle = on ? '#7fe0ff' : 'rgba(127,224,255,.18)';
      g.beginPath(); g.moveTo(x + 3.5, 19); g.lineTo(x + 7, 23); g.lineTo(x + 3.5, 27); g.lineTo(x, 23); g.closePath(); g.fill();
    }
    const note = Hh.mag ? (p.reload > 0 ? 'پر کردن…' : `تیر ${p.mag}`) : Hh.knives ? `خنجر ${p.knives}` : '';
    if (note) text(g, note, 76, 23, 7, '#9fb2c2', 'left');
    if (p.cd && p.cd.special > 0) text(g, `ویژه ${Math.ceil(p.cd.special)}`, 76, 23, 7, '#ffe14a', 'left');

    // ---------- امتیاز و نجات ----------
    text(g, String(game.score), W - 6, 11, 11, '#fff', 'right');
    text(g, `نجات ${game.rescued}/${game.totalCages}`, W - 6, 24, 9, '#8fe0ff', 'right');

    // ---------- نوار جان رئیس ----------
    const boss = game.boss;
    if (boss && boss.active && !boss.dead) {
      // نوار در فضای آزاد سمت راست پنل قهرمان می‌نشیند تا روی نام نیفتد
      const bw = Math.max(90, Math.min(200, W - 172));
      const bx = Math.max(160, W - bw - 10);
      g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(bx - 2, 29, bw + 4, 9);
      g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(bx, 31, bw, 5);
      const fill = bw * clamp(boss.hp / boss.maxHp, 0, 1);
      g.fillStyle = '#e0392b'; g.fillRect(bx, 31, fill, 5);
      g.fillStyle = '#ff8a7a'; g.fillRect(bx, 31, fill, 1.5);
    }

    // دکمهٔ توقف
    const L = Input.layout();
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(L.pause.x - 10, 3, 20, 20);
    g.fillStyle = '#fff'; g.fillRect(L.pause.x - 5, 8, 3, 10); g.fillRect(L.pause.x + 2, 8, 3, 10);

    // ---------- پیام وسط صفحه ----------
    const playing = game.state === 'play' || game.state === 'escape';
    if (playing && game.msgT > 0) {
      g.globalAlpha = Math.min(1, game.msgT * 2);
      const mw = Math.min(W - 24, game.msg.length * 7.2 + 24);
      g.fillStyle = 'rgba(4,10,16,.55)'; roundRect(g, W / 2 - mw / 2, 46, mw, 18, 9); g.fill();
      text(g, game.msg, W / 2, 55, 11, '#ffe14a');
      g.globalAlpha = 1;
    }
    if (playing && Input.usingTouch) touchControls(g, L, game);
  }

  function touchControls(g, L, game) {
    const s = Input.state, p = game.player, Hh = HEROES[p.hero];
    const circle = (x, y, r, on) => {
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
      g.fillStyle = on ? 'rgba(255,225,74,.55)' : 'rgba(0,0,0,.3)'; g.fill();
      g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke();
    };
    const P = L.pad;
    circle(P.x, P.y, P.r, false);
    const arrow = (dx, dy, on) => {
      const x = P.x + dx * 29, y = P.y + dy * 29;
      g.fillStyle = on ? '#ffe14a' : 'rgba(255,255,255,.75)';
      g.beginPath(); g.moveTo(x + dx * 9, y + dy * 9); g.lineTo(x - dy * 8 - dx * 2, y + dx * 8 - dy * 2); g.lineTo(x + dy * 8 - dx * 2, y - dx * 8 - dy * 2); g.fill();
    };
    arrow(-1, 0, s.left); arrow(1, 0, s.right); arrow(0, -1, s.up); arrow(0, 1, s.down);
    const labels = { fire: 'آتش', jump: 'پرش', knife: 'ضربه', special: 'ویژه', ...Input.extra };
    for (const b of L.buttons) {
      const on = s[b.id];
      // مهارت ویژهٔ قهرمان‌های ساده با «مهمات» کار می‌کند، کیت‌ها با کول‌داون
      const out = b.id === 'special' && Hh.ammo > 0 && p.ammo <= 0;
      const cd = b.id === 'special' ? (Hh.ammo ? 0 : p.cd.special || 0) : b.id === 's1' ? p.cd.s1 || 0 : b.id === 's2' ? p.cd.s2 || 0 : 0;
      circle(b.x, b.y, b.r, on);
      if (out) { g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 6.3); g.fill(); }
      text(g, out ? 'تمام' : labels[b.id], b.x, b.y, b.r > 20 ? 11 : 9, out ? '#7f8b96' : '#fff');
      if (cd > 0 && !out) {
        g.strokeStyle = 'rgba(255,225,74,.85)'; g.lineWidth = 2.5;
        g.beginPath(); g.arc(b.x, b.y, b.r - 2, -1.5708, -1.5708 + 6.2832 * clamp(1 - cd / 1.6, 0, 1)); g.stroke();
      }
    }
  }

  // قهرمان کامل (بدن + سلاح) با کف پا در (x, y)
  function hero(g, id, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.drawImage(Sprites.man(id, 'idle0'), -18, -33);
    g.drawImage(Sprites.arm(id), -10, -22, 39, 18);
    g.restore();
  }
  function decor(g, world, list, camX) {
    for (const d of list) {
      const px = d.x * D.TILE, base = d.y * D.TILE;
      if (px < camX - 100 || px > camX + D.viewW + 80 || !world.get(d.x, d.y)) continue;
      if (d.kind === 'pod') {                                // تخم‌های کندو
        const h = 16 + d.v * 5, p = (Date.now() / 600 + d.x) % 6.28;
        g.fillStyle = '#1a0f2e'; g.fillRect(px - 6, base - h, 12, h); g.fillRect(px - 4, base - h - 2, 8, 2);
        g.fillStyle = '#6a3f9f'; g.fillRect(px - 5, base - h + 1, 10, h - 1); g.fillStyle = '#8a5fc0'; g.fillRect(px - 4, base - h + 2, 3, h - 4);
        g.fillStyle = Math.sin(p) > 0 ? '#c8ff7a' : '#8adf4a'; g.fillRect(px + 1, base - h + 5, 3, 3);
      } else if (d.kind === 'spore') {
        g.fillStyle = '#2a1648'; g.fillRect(px - 1, base - 6 - d.v * 2, 2, 6 + d.v * 2);
        g.fillStyle = d.v % 2 ? '#b8ff6a' : '#e090ff'; g.fillRect(px - 3, base - 8 - d.v * 2, 6, 3); g.fillRect(px - 2, base - 9 - d.v * 2, 4, 1);
      }
      else if (d.kind === 'palm') g.drawImage(Sprites.palm(d.v), px - 40, base - 119);
      else g.drawImage(Sprites.bush(d.v), px - 4, base - 13);
    }
  }

  function rain(g, amount, t, camX) {
    if (amount <= 0) return;
    const W = D.viewW, H = D.VIEW_H;
    g.fillStyle = `rgba(20,30,44,${0.34 * amount})`; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(190,215,240,.55)';
    for (let i = 0; i < 90 * amount; i++) {
      const speed = 330 + hash(i, 1) * 130;
      const y = (hash(i, 2) * H + t * speed) % (H + 12) - 12;
      const x = ((hash(i, 3) * 700 - t * 60 - camX * 0.8 - y * 0.18) % (W + 20) + W + 20) % (W + 20) - 10;
      g.fillRect(x, y, 1, 4); g.fillRect(x - 1, y + 4, 1, 3);
    }
  }

  return { init, setTheme, background, terrain, hud, text, hero, decor, rain, panel, card, badge, hurt, roundRect };
})();
