'use strict';
/* رئیس مرحلهٔ ۲: «اسیدکرالر» — کرم زره‌پوش غول‌پیکر با پولک‌های تیره و خارهای پشت.
   از زیر زمین بالا می‌آید، اسید می‌پاشد، گاز می‌گیرد و دوباره فرو می‌رود.
   فقط سرش آسیب‌پذیر است؛ تنه تیر را می‌گیرد و خراش کوچکی می‌خورد. */
const ACID = ['#a8ff4a', '#6ad23a', '#3c8a2a', '#e8ffb0'];
const KRAW = {
  dark: '#0b0512', deep: '#150b22', base: '#1f1233', plate: '#2b1a44',
  mid: '#3a2557', lit: '#523a78', hi: '#7a5aa8', seam: '#120a1e', acid: '#b6ff4a',
};

class Acidkrawler {
  constructor(x, floor) {
    Object.assign(this, { ax: x, floor, hx: x, hy: floor + 40, tx: x, ty: floor + 40, x: x - 20, y: floor + 26, w: 40, h: 36, hp: 200, maxHp: 200,
      active: false, dead: false, dying: -1, flash: 0, t: 0, state: 'hidden', st: 1.2, face: -1, cool: 1, shots: 0, lunge: 0, lungeT: 0, mouth: 0,
      rate: 6, seg: [], score: 8000, big: true, dust: 0, label: 'اسیدکرالر', bar: '#8fd83a', tint: '#d8ff9a', reveal: 0 });
    this.layout();
  }
  get cx() { return this.hx; }
  get cy() { return this.hy; }
  get phase2() { return this.hp < this.maxHp * 0.5; }
  get exposed() { return this.hy < this.floor - 10; }

  take(n, game, dir) {
    if (!this.active || this.dying >= 0 || this.dead) return;
    this.hp -= n; this.flash = 0.06;
    if (this.hp <= 0) { this.hp = 0; this.dying = 3; this.state = 'dying'; game.say('اسیدکرالر در حال فروپاشی است!', 2); }
  }
  hurt(dmg, dir, game) {
    if (!this.active || this.dying >= 0 || !this.exposed) return;
    this.take(dmg, game, dir); Sound.play('hit');
    game.blood(this.hx, this.hy, dir || this.face, 3, ACID);
  }
  // انفجار: به سر ضربهٔ کامل، به تنه خراش
  blast(x, y, r, game) {
    if (!this.active || this.dying >= 0 || this.dead) return;
    if (this.exposed && Math.hypot(x - this.hx, y - this.hy) < r + 26) return this.hurt(9, 0, game);
    for (const s of this.seg) if (s.y < this.floor && Math.hypot(x - s.x, y - s.y) < r + s.r) { this.take(2, game, 0); return; }
  }
  layout() {
    const B = { x: this.ax, y: this.floor + 14 }, f = this.face;
    const P1 = { x: this.ax, y: this.hy + (B.y - this.hy) * 0.25 }, P2 = { x: this.hx - f * 24, y: this.hy + 16 };
    const N = 22; this.seg.length = 0;
    for (let i = 0; i < N; i++) {
      const t = i / N, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      this.seg.push({ x: a * B.x + b * P1.x + c * P2.x + d * this.hx, y: a * B.y + b * P1.y + c * P2.y + d * this.hy, r: 23 - 4 * t });
    }
    this.x = this.hx - 20; this.y = this.hy - 18;
  }
  update(dt, game) {
    this.t += dt; this.flash -= dt; this.mouth = Math.max(0, this.mouth - dt * 2.5);
    if (!this.active) return;
    const p = game.player, [a0, a1] = game.level.arena, fl = this.floor;
    if (this.state !== 'hidden' && this.state !== 'warn' && this.lunge === 0) this.face = p.cx > this.hx ? 1 : -1;
    switch (this.state) {
      case 'hidden':
        this.tx = this.ax; this.ty = fl + 40; this.rate = 8; this.st -= dt;
        if (this.st <= 0) {
          this.ax = this.hx = this.tx = clamp(p.cx + (p.dead ? 0 : p.vx * 0.25), a0 + 24, a1 - 24); this.hy = fl + 40;
          this.state = 'warn'; this.st = this.phase2 ? 0.8 : 1.1; Sound.play('alert');
        }
        break;
      case 'warn':
        this.st -= dt; game.shake(2); this.dust -= dt;
        if (this.dust <= 0) { this.dust = 0.05; game.dust(this.ax + rand(-14, 14), fl, 2); game.particle(this.ax + rand(-10, 10), fl - 2, rand(-30, 30), rand(-90, -30), '#6a4a2a', 0.5, 3, 500); }
        if (this.st <= 0) {
          game.explode(this.ax, fl - 2, 30, false); game.shake(8);
          this.state = 'up'; this.st = 0.7; this.lunge = 0;
          if (this.phase2) for (const dx of [-34, 34]) { const e = new Enemy('crawler', this.ax + dx, fl); e.state = 'alert'; e.timer = 1; game.enemies.push(e); }
        }
        break;
      case 'up':
        this.st -= dt; this.rate = 7; this.tx = this.ax + this.face * 24; this.ty = fl - 100 + this.st * 90;
        if (this.st <= 0) { this.state = 'fight'; this.st = this.phase2 ? 5 : 7; this.cool = 0.8; }
        break;
      case 'fight': {
        this.cool -= dt; this.st -= dt;
        if (this.lunge === 0) {
          this.rate = 3.2;
          this.tx = clamp(p.cx * 0.75 + this.ax * 0.25 + this.face * 10, Math.max(a0, this.ax - 150), Math.min(a1, this.ax + 150));
          this.ty = clamp(p.cy - 24, fl - 105, fl - 60) + Math.sin(this.t * 1.7) * 12;
          if (this.cool <= 0 && !p.dead) {
            if (this.shots % 3 === 2) { this.lunge = 1; this.lungeT = 0.6; }
            else { this.spit(game); this.cool = this.phase2 ? 1.5 : 2.2; }
            this.shots++;
          }
        } else if (this.lunge === 1) {                       // عقب می‌کشد (نشانهٔ حمله)
          this.rate = 5; this.mouth = 1; this.tx = this.hx - this.face * 50; this.ty = this.hy - 18; this.lungeT -= dt;
          if (this.lungeT <= 0) { this.lunge = 2; this.lungeT = 0.4; this.lx = p.cx; this.ly = p.cy; Sound.play('boom'); }
        } else if (this.lunge === 2) {                       // یورش
          this.rate = 14; this.mouth = 1; this.tx = this.lx; this.ty = this.ly; this.lungeT -= dt;
          if (this.lungeT <= 0) { this.lunge = 3; this.lungeT = 0.55; }
        } else {                                             // بازگشت
          this.rate = 4; this.tx = this.ax + this.face * 40; this.ty = fl - 90; this.lungeT -= dt;
          if (this.lungeT <= 0) { this.lunge = 0; this.cool = 0.9; }
        }
        this.tx = clamp(this.tx, a0, a1); this.ty = Math.min(this.ty, fl - 8);
        if (this.st <= 0 && this.lunge === 0) { this.state = 'dive'; this.st = 0.9; }
        break;
      }
      case 'dive': {
        const was = this.hy; this.tx = this.ax; this.ty = fl + 45; this.rate = 8; this.st -= dt;
        if (was < fl && this.hy >= fl) { game.dust(this.ax, fl, 14); game.shake(5); Sound.play('boom'); }
        if (this.st <= 0) { this.state = 'hidden'; this.st = this.phase2 ? 0.9 : 1.6; }
        break;
      }
      case 'dying':
        this.dying -= dt; this.tx = this.hx; this.ty = fl + 30; this.rate = 0.8; game.shake(3);
        if (this.dying < 0) {                       // پیش از افکت‌ها مرگ را قطعی کن
          this.dead = true; game.score += this.score;
          game.explode(this.hx, Math.min(this.hy, fl - 10), 80, true); game.blood(this.hx, this.hy, 1, 30, ACID); game.bossDefeated();
          return this.move(dt);
        }
        if (Math.random() < 0.3) {
          const vis = this.seg.filter(s => s.y < fl), s = vis.length ? pick(vis) : { x: this.hx, y: this.hy };
          game.explode(s.x, s.y, 20, true); game.blood(s.x, s.y, rand(-1, 1) > 0 ? 1 : -1, 8, ACID);
        }
        return this.move(dt);
    }
    this.move(dt);
    // برخورد با بازیکن: سر و تنه کشنده‌اند
    if (this.state === 'up' || this.state === 'fight' || this.state === 'dive') {
      const hit = overlap({ x: this.hx - 18, y: this.hy - 15, w: 36, h: 30 }, p) || this.seg.some(s => s.y < fl + 2 && Math.hypot(p.cx - s.x, p.cy - s.y) < s.r + 3);
      if (hit && !p.dead) p.hurt(game);
    }
    // تنه تیرها را می‌گیرد
    if (this.state === 'up' || this.state === 'fight' || this.state === 'dive') for (const b of game.bullets) {
      if (!b.friendly || b.dead || b.kind === 'flame') continue;
      for (const s of this.seg) if (s.y < fl && Math.hypot(b.x - s.x, b.y - s.y) < s.r) {
        b.dead = true; this.take(b.dmg * 0.12, game, 0); game.particle(b.x, b.y, rand(-40, 40), rand(-60, 0), '#d8b890', 0.3, 2, 300);
        if (b.kind === 'rocket') game.explode(b.x, b.y, 34, true);
        break;
      }
    }
  }
  move(dt) {
    const k = Math.min(1, dt * this.rate);
    this.hx += (this.tx - this.hx) * k; this.hy += (this.ty - this.hy) * k;
    this.layout();
  }
  spit(game) {
    const p = game.player, f = this.face, sx = this.hx + f * 30, sy = this.hy + 6, n = this.phase2 ? 5 : 3;
    const dist = Math.hypot(p.cx - sx, p.cy - sy), T0 = clamp(dist / 190, 0.5, 1.4);
    for (let i = 0; i < n; i++) {
      const T = T0 * (1 + (i - (n - 1) / 2) * 0.17), tx = p.cx + (p.vx || 0) * 0.15;
      game.bombs.push({ x: sx, y: sy, vx: (tx - sx) / T, vy: ((p.cy - sy) - 0.5 * 420 * T * T) / T, acid: true });
    }
    this.mouth = 1; Sound.play('hiss'); game.muzzle(sx, sy, f, 9);
  }

  /* ---------- رسم ---------- */
  draw(g, t) {
    const fl = this.floor;
    if (this.state === 'warn') {
      const pulse = 0.5 + 0.5 * Math.sin(t * 14);
      g.save(); g.translate(this.ax, fl - 2);
      g.fillStyle = 'rgba(8,3,14,.6)';
      g.beginPath(); g.ellipse(0, 0, 32, 8, 0, 0, 6.2832); g.fill();
      g.strokeStyle = `rgba(196,90,255,${0.4 + 0.4 * pulse})`; g.lineWidth = 2;
      g.beginPath(); g.ellipse(0, 0, 25 + pulse * 6, 6 + pulse * 1.5, 0, 0, 6.2832); g.stroke();
      g.strokeStyle = `rgba(182,255,74,${0.45 + 0.35 * pulse})`; g.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * 6.2832 + t * 0.4;
        g.beginPath(); g.moveTo(Math.cos(a) * 9, Math.sin(a) * 2.5); g.lineTo(Math.cos(a) * 31, Math.sin(a) * 8); g.stroke();
      }
      g.restore();
    }
    g.save();
    g.beginPath(); g.rect(this.ax - 500, -4000, 1000, 4000 + fl + 2); g.clip();     // زیر زمین دیده نمی‌شود
    const hit = this.flash > 0;
    const C = c => hit ? '#f0ddff' : c;
    const pts = [];
    let pnx = 0, pny = -1;
    for (let i = 0; i < this.seg.length; i++) {
      const s = this.seg[i];
      const a = this.seg[Math.max(0, i - 1)], b = this.seg[Math.min(this.seg.length - 1, i + 1)];
      let dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      let nx = -dy, ny = dx;
      if (nx * pnx + ny * pny < 0) { nx = -nx; ny = -ny; }
      pnx = nx; pny = ny;
      pts.push({ x: s.x, y: s.y, r: s.r, tx: dx, ty: dy, nx, ny });
    }
    const tube = (grow = 0) => {
      g.beginPath();
      let p = pts[0];
      g.moveTo(p.x + p.nx * (p.r + grow), p.y + p.ny * (p.r + grow));
      for (let i = 1; i < pts.length; i++) { p = pts[i]; g.lineTo(p.x + p.nx * (p.r + grow), p.y + p.ny * (p.r + grow)); }
      for (let i = pts.length - 1; i >= 0; i--) { p = pts[i]; g.lineTo(p.x - p.nx * (p.r + grow), p.y - p.ny * (p.r + grow)); }
      g.closePath();
    };
    // ---------- تنهٔ زره‌پوش ----------
    g.fillStyle = C(KRAW.dark); tube(2.5); g.fill();
    g.fillStyle = C(KRAW.base); tube(0); g.fill();
    g.save(); tube(0); g.clip();
    g.translate(0, -2.5); g.fillStyle = C(KRAW.mid); tube(-0.5); g.fill();
    g.translate(0, -2.5); g.fillStyle = C(KRAW.plate); tube(-3.5); g.fill();
    g.translate(0, 3); g.fillStyle = 'rgba(8,3,14,.5)'; tube(-1); g.fill();       // شکم تیره‌تر
    g.restore();
    // رگهٔ نور طولی روی پشت بدن
    g.strokeStyle = C(KRAW.lit); g.lineWidth = 1.4; g.beginPath();
    for (let i = 1; i < pts.length; i++) {
      const s = pts[i], x = s.x + s.nx * (s.r - 2.6), y = s.y + s.ny * (s.r - 2.6);
      if (i === 1) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    // نوارهای زره و خارها
    for (let i = 1; i < pts.length; i++) {
      const s = pts[i], w = s.r * 0.98;
      g.strokeStyle = C(KRAW.seam); g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(s.x + s.nx * w, s.y + s.ny * w); g.lineTo(s.x - s.nx * w, s.y - s.ny * w); g.stroke();
      g.strokeStyle = C(KRAW.mid); g.lineWidth = 1;
      g.beginPath(); g.moveTo(s.x - s.nx * (w - 1), s.y - s.ny * (w - 1)); g.lineTo(s.x + s.nx * (w - 1), s.y + s.ny * (w - 1)); g.stroke();
      if (this.phase2 && i % 4 === 0) {                                     // شکاف‌های اسیدی در فاز دو
        g.fillStyle = 'rgba(182,255,74,.65)';
        g.fillRect(Math.round(s.x + s.nx * w * 0.15) - 1, Math.round(s.y + s.ny * w * 0.15), 2, 2);
      }
    }
    for (let i = 1; i < pts.length - 2; i++) {                              // خارهای پشت
      const s = pts[i], bx = s.x + s.nx * (s.r - 1), by = s.y + s.ny * (s.r - 1);
      const len = 3.5 + Math.min(4.5, s.r * 0.22) + (i % 3 === 0 ? 2 : 0), half = 2.1;
      g.fillStyle = C(KRAW.dark);
      g.beginPath();
      g.moveTo(bx + s.tx * (half + 1), by + s.ty * (half + 1));
      g.lineTo(bx - s.tx * (half + 1), by - s.ty * (half + 1));
      g.lineTo(bx + s.nx * (len + 2), by + s.ny * (len + 2)); g.closePath(); g.fill();
      g.fillStyle = C(i % 3 ? KRAW.plate : KRAW.mid);
      g.beginPath();
      g.moveTo(bx + s.tx * half, by + s.ty * half);
      g.lineTo(bx - s.tx * half, by - s.ty * half);
      g.lineTo(bx + s.nx * len, by + s.ny * len); g.closePath(); g.fill();
      g.fillStyle = C(KRAW.hi);
      g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + s.nx * (len - 2), by + s.ny * (len - 2)); g.lineTo(bx + s.tx * 1.1, by + s.ty * 1.1); g.closePath(); g.fill();
    }
    // ---------- سر ----------
    const last = pts[pts.length - 1], prev = pts[pts.length - 2];
    let tilt = Math.atan2(last.y - prev.y, Math.abs(last.x - prev.x) + 1);
    tilt = clamp(tilt, -0.5, 0.5);
    const m = this.mouth * 9;
    g.save();
    g.translate(Math.round(this.hx), Math.round(this.hy));
    g.scale(this.face * 1.3, 1.3);
    g.rotate(tilt);
    const R = (x, y, w, h, c) => { g.fillStyle = C(c); g.fillRect(x, y, w, h); };
    const P = (arr, c) => {
      g.fillStyle = C(c); g.beginPath(); g.moveTo(arr[0], arr[1]);
      for (let i = 2; i < arr.length; i += 2) g.lineTo(arr[i], arr[i + 1]);
      g.closePath(); g.fill();
    };
    // یقهٔ زرهی پشت سر
    P([-16, -7, -3, -15, 6, -3, -4, 8, -18, 5], '#241537');
    P([-13, -5, -4, -11, 2, -2, -5, 5, -15, 3], '#3a2554');
    // تاج و خارهای سر
    P([-7, -9, -20, -25, -12, -9], '#170d24');
    P([1, -12, -6, -29, 5, -14], '#1d102e');
    P([10, -11, 9, -27, 17, -11], '#241537');
    // جمجمهٔ کلاه‌خودمانند
    P([-14, -2, -6, -14, 8, -16, 20, -7, 23, -2, 4, -5, -6, -4], '#4a3268');
    P([-9, -5, -3, -12, 7, -13, 16, -7, 17, -4, 3, -6, -5, -5], '#6a4d94');
    R(-1, -7, 21, 3, '#241537'); R(1, -7, 17, 1, '#8f74c0');
    // چشم درخشان
    g.fillStyle = 'rgba(170,255,90,.16)'; g.beginPath(); g.arc(11, -3, 10, 0, 6.2832); g.fill();
    R(7, -5, 9, 5, '#0d0715'); R(9, -4, 5, 3, '#b6ff4a'); R(10, -4, 2, 1, '#f4ffd0');
    R(1, 1, 3, 3, '#8a1c2c');                                 // حسگر دوم
    // استخوان گونه و پوزه
    P([4, 1, 18, 0, 26, 4, 22, 8, 6, 8], '#432c60');
    P([6, 2, 18, 1, 22, 4, 8, 5], '#5a3f80');
    P([8, 4, 30, 3, 37, 7, 36, 11, 26, 13, 8, 11], '#3a2554');
    R(10, 5, 22, 2, '#5b3f80'); R(12, 7, 16, 1, '#2a1740');
    for (let i = 0; i < 6; i++) P([12 + i * 4, 11, 15 + i * 4, 11, 13.5 + i * 4, 15], '#ece4d6');   // دندان بالا
    // فک پایین متحرک
    g.save(); g.translate(6, 9); g.rotate(m * 0.055);
    P([0, 0, 28, -1, 30, 5, 6, 6], '#3a2554');
    P([1, 1, 26, 0, 27, 2, 3, 3], '#6a4d94');
    for (let i = 0; i < 6; i++) P([4 + i * 4, 0, 7 + i * 4, 0, 5.5 + i * 4, -4], '#f4ecdc');
    R(2, 3, 20, 1, '#241537');
    g.restore();
    // اسید چکه‌کننده از دهان
    for (let i = 0; i < 3; i++) {
      const dy = ((t * 34 + i * 11) % 22) * 0.5;
      g.fillStyle = `rgba(170,255,90,${0.75 - i * 0.18})`;
      g.fillRect(25 - i * 5, 11 + dy, 1.4, 3 + (i % 2));
    }
    // بازوی فک / مندیبل
    P([20, 8, 31, 14, 28, 17, 17, 11], '#241537');
    P([22, 9, 28, 13, 26, 15, 20, 11], '#4a3268');
    g.restore();
    g.restore();
  }
}
// نام قدیمی برای سازگاری
const Worm = Acidkrawler;
