'use strict';
/* رئیس مرحلهٔ ۲: کرم غول‌پیکر. از زیر زمین بالا می‌آید، اسید می‌پاشد، گاز می‌گیرد و دوباره فرو می‌رود.
   فقط سرش آسیب‌پذیر است؛ تنه تیر را می‌گیرد و خراش کوچکی می‌خورد. */
const ACID = ['#a8ff4a', '#6ad23a', '#3c8a2a', '#e8ffb0'];
const disc = (g, x, y, r, c) => {
  g.fillStyle = c; r = Math.round(r);
  for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j)); g.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1); }
};

class Worm {
  constructor(x, floor) {
    Object.assign(this, { ax: x, floor, hx: x, hy: floor + 40, tx: x, ty: floor + 40, x: x - 20, y: floor + 26, w: 40, h: 36, hp: 170, maxHp: 170,
      active: false, dead: false, dying: -1, flash: 0, t: 0, state: 'hidden', st: 1.2, face: -1, cool: 1, shots: 0, lunge: 0, lungeT: 0, mouth: 0,
      rate: 6, seg: [], score: 8000, big: true, dust: 0 });
    this.layout();
  }
  get cx() { return this.hx; }
  get cy() { return this.hy; }
  get phase2() { return this.hp < this.maxHp * 0.5; }
  get exposed() { return this.hy < this.floor - 10; }

  take(n, game, dir) {
    if (!this.active || this.dying >= 0) return;
    this.hp -= n; this.flash = 0.06;
    if (this.hp <= 0) { this.hp = 0; this.dying = 3; this.state = 'dying'; game.say('کرم در حال مرگ است!', 2); }
  }
  hurt(dmg, dir, game) {
    if (!this.active || this.dying >= 0 || !this.exposed) return;
    this.take(dmg, game, dir); Sound.play('hit');
    game.blood(this.hx, this.hy, dir || this.face, 3, ACID);
  }
  // انفجار: به سر ضربهٔ کامل، به تنه خراش
  blast(x, y, r, game) {
    if (!this.active || this.dying >= 0) return;
    if (this.exposed && Math.hypot(x - this.hx, y - this.hy) < r + 24) return this.hurt(9, 0, game);
    for (const s of this.seg) if (s.y < this.floor && Math.hypot(x - s.x, y - s.y) < r + s.r) { this.take(2, game, 0); return; }
  }
  layout() {
    const B = { x: this.ax, y: this.floor + 14 }, f = this.face;
    const P1 = { x: this.ax, y: this.hy + (B.y - this.hy) * 0.25 }, P2 = { x: this.hx - f * 24, y: this.hy + 16 };
    const N = 17; this.seg.length = 0;
    for (let i = 0; i < N; i++) {
      const t = i / N, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      this.seg.push({ x: a * B.x + b * P1.x + c * P2.x + d * this.hx, y: a * B.y + b * P1.y + c * P2.y + d * this.hy, r: 20 - 8 * t });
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
        if (Math.random() < 0.3) {
          const vis = this.seg.filter(s => s.y < fl), s = vis.length ? pick(vis) : { x: this.hx, y: this.hy };
          game.explode(s.x, s.y, 20, true); game.blood(s.x, s.y, rand(-1, 1) > 0 ? 1 : -1, 8, ACID);
        }
        if (this.dying < 0) {
          this.dead = true; game.score += this.score;
          game.explode(this.hx, Math.min(this.hy, fl - 10), 80, true); game.blood(this.hx, this.hy, 1, 30, ACID); game.bossDefeated();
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
    const p = game.player, f = this.face, sx = this.hx + f * 24, sy = this.hy + 6, n = this.phase2 ? 5 : 3;
    const dist = Math.hypot(p.cx - sx, p.cy - sy), T0 = clamp(dist / 190, 0.5, 1.4);
    for (let i = 0; i < n; i++) {
      const T = T0 * (1 + (i - (n - 1) / 2) * 0.17), tx = p.cx + (p.vx || 0) * 0.15;
      game.bombs.push({ x: sx, y: sy, vx: (tx - sx) / T, vy: ((p.cy - sy) - 0.5 * 420 * T * T) / T, acid: true });
    }
    this.mouth = 1; Sound.play('hiss'); game.muzzle(sx, sy, f, 9);
  }
  draw(g, t) {
    const fl = this.floor;
    if (this.state === 'warn') {                            // علامت هشدار روی زمین
      const on = (t * 10 | 0) % 2;
      g.fillStyle = on ? '#ff3a2a' : '#ffb020';
      for (let i = -2; i <= 2; i++) g.fillRect(this.ax + i * 6 - 2, fl - 3 - (i % 2 ? 0 : 2), 4, 3);
    }
    g.save();
    g.beginPath(); g.rect(this.ax - 400, -3000, 800, 3000 + fl + 2); g.clip();     // زیر زمین دیده نمی‌شود
    const hit = this.flash > 0, C = c => hit ? '#ffd8c0' : c;    // فیلتر کانواس روی هر مستطیل بسیار کند است؛ رنگ را عوض می‌کنیم
    for (let i = this.seg.length - 1; i >= 0; i--) {
      const s = this.seg[i];
      if (s.y > fl + s.r + 4) continue;
      disc(g, s.x, s.y, s.r, '#2a1008'); disc(g, s.x, s.y, s.r - 1.5, C(i % 2 ? '#a8532f' : '#8a4228'));
      g.fillStyle = '#d8905a'; g.fillRect(Math.round(s.x - s.r * 0.6), Math.round(s.y - s.r * 0.6), 3, 2);
      if (i % 3 === 0) { g.fillStyle = '#a8ff4a'; g.fillRect(Math.round(s.x + s.r * 0.3), Math.round(s.y), 2, 2); }
      g.fillStyle = '#5a2a14'; g.fillRect(Math.round(s.x - s.r + 2), Math.round(s.y + s.r * 0.55), Math.round(s.r * 2 - 4), 1);
    }
    g.translate(Math.round(this.hx), Math.round(this.hy)); g.scale(this.face * 1.5, 1.5);
    const m = this.mouth * 8, r = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(a, b, c, d); };
    disc(g, -3, -3, 13, '#2a1008'); disc(g, -3, -3, 11.5, C('#9a4a2a'));
    disc(g, 9, -2, 8, '#2a1008'); disc(g, 9, -2, 6.5, C('#a8532f'));
    r(4, 1, 13, 3 + m, '#3a0a14');
    for (let i = 0; i < 4; i++) r(5 + i * 3, 1, 2, 3, '#f4ecd8');
    disc(g, 8, 7 + m, 6.5, '#2a1008'); disc(g, 8, 7 + m, 5, '#8a4228');
    for (let i = 0; i < 4; i++) r(5 + i * 3, 3 + m, 2, 3, '#f4ecd8');
    r(0, -9, 3, 3, '#a8ff4a'); r(5, -8, 2, 2, '#a8ff4a'); r(-9, -12, 5, 2, '#d8905a');
    r(-13, -13, 3, 4, '#d8c0a0'); r(-8, -15, 3, 4, '#d8c0a0'); r(-3, -14, 3, 3, '#d8c0a0');
    g.restore();
  }
}
