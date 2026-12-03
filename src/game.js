'use strict';
/* حلقهٔ اصلی و قوانین بازی */
class Game {
  constructor() { this.state = 'title'; this.time = 0; this.load(); }

  load() {
    const level = buildLevel1();
    this.level = level; this.world = level.world;
    Object.assign(this, {
      enemies: [], props: [], bullets: [], grenades: [], particles: [], bombs: [], pending: [], strikes: [],
      score: 0, kills: 0, lives: 3, rescued: 0, totalCages: 0, shakeAmt: 0, msg: '', msgT: 0, respawnT: 0,
      boss: null, chopper: null, endT: 0, elapsed: 0,
    });
    for (const t of level.things) {
      const x = (t.x + 0.5) * D.TILE, y = t.y * D.TILE;
      if (t.type === 'start') this.checkpoint = { x, y };
      else if (ENEMY_TYPES[t.type]) this.enemies.push(new Enemy(t.type, x, y));
      else if (t.type === 'cage') { this.props.push(new Cage(x, y)); this.totalCages++; }
      else if (t.type === 'flag') this.props.push(new Flag(x, y));
      else if (t.type === 'boss') { this.boss = new Boss(x, y); this.enemies.push(this.boss); }
      else this.props.push(new Prop(t.type, x, y));
    }
    this.player = new Player(this.checkpoint.x, this.checkpoint.y, 'raad');
    this.camX = 0; this.camY = this.player.y - D.VIEW_H * 0.6;
  }

  say(msg, t = 2.2) { this.msg = msg; this.msgT = t; }
  shake(a) { this.shakeAmt = Math.min(8, Math.max(this.shakeAmt, a)); }
  setCheckpoint(x, y) { this.checkpoint = { x, y }; Sound.play('flag'); this.say('ایست بازرسی ثبت شد'); }

  rescue(cage) {
    this.rescued++; this.lives++; this.score += 500; Sound.play('rescue');
    const next = pick(Object.keys(HEROES).filter(h => h !== this.player.hero));
    this.player.setHero(next); this.player.invul = Math.max(this.player.invul, 1);
    this.say(`${HEROES[next].name} به تیم پیوست — ${HEROES[next].gun}`);
    this.debris(cage.cx, cage.cy, ['#8a929d', '#4a5058'], 14);
  }

  playerDied() {
    this.lives--; this.shake(5);
    this.respawnT = 1.6;
  }
  respawn() {
    if (this.lives <= 0) { this.state = 'over'; this.stateT = 0; return; }
    let { x, y } = this.checkpoint;
    // اگر زمین ایست بازرسی تخریب شده باشد، سکوی امن ساخته می‌شود
    const tx = Math.floor(x / D.TILE), ty = Math.floor(y / D.TILE);
    for (let dx = -1; dx <= 1; dx++) {
      if (this.world.get(tx + dx, ty) === T.EMPTY) this.world.set(tx + dx, ty, T.STEEL);
      for (let dy = 1; dy <= 2; dy++) if (this.world.get(tx + dx, ty - dy) !== T.STEEL) this.world.set(tx + dx, ty - dy, T.EMPTY);
    }
    const hero = pick(Object.keys(HEROES));
    this.player = new Player(x, y, hero);
    this.bullets = this.bullets.filter(b => b.friendly);
    this.bombs = [];
    for (const e of this.enemies) if (e instanceof Enemy && Math.abs(e.cx - x) < 130) { e.dead = true; }
    this.say(`${HEROES[hero].name} وارد میدان شد`);
  }

  explode(x, y, r, safe) {   // safe: به بازیکن آسیب نمی‌زند
    Sound.play('boom'); this.shake(r / 8);
    const S = D.TILE, w = this.world;
    for (let ty = Math.floor((y - r) / S); ty <= Math.floor((y + r) / S); ty++)
      for (let tx = Math.floor((x - r) / S); tx <= Math.floor((x + r) / S); tx++)
        if (Math.hypot((tx + 0.5) * S - x, (ty + 0.5) * S - y) < r) w.damage(tx, ty, 4, this);
    const near = o => Math.hypot(o.cx - x, o.cy - y) < r + 6;
    for (const e of this.enemies) if (!e.dead && e !== this.boss && near(e)) e.hurt(8, sign(e.cx - x), this);
    // آسیب انفجار به رئیس
    const b = this.boss;
    if (b && !b.dead && b.dying < 0 && x > b.x - r * 0.6 && x < b.x + b.w + r * 0.6 && y > b.y - r * 0.6 && y < b.y + b.h + r * 0.6) b.hurt(9, 0, this);
    for (const o of this.props) if (!o.dead && o.shootable && near(o)) o.hit(5, this);
    const p = this.player;
    if (!safe && !p.dead && Math.hypot(p.cx - x, p.cy - y) < r * 0.8) p.hurt(this);
    for (let i = 0; i < r * 0.9; i++) {
      const a = rand(0, 6.28), s = rand(20, r * 3);
      this.particle(x + Math.cos(a) * 4, y + Math.sin(a) * 4, Math.cos(a) * s, Math.sin(a) * s - 20,
        pick(['#fff3a0', '#ffb020', '#ff6a14', '#c2361a', '#8d8a85', '#55524e']), rand(0.2, 0.6), rand(3, 8), 40);
    }
    this.particles.push({ flash: true, x, y, r: r * 0.7, life: 0.08, max: 0.08 });
  }

  crush(box, vy) {
    if (vy < 60) return;
    for (const e of this.enemies) if (e instanceof Enemy && !e.dead && overlap(box, e)) e.die(0, this);
    const p = this.player;
    if (!p.dead && overlap(box, p)) { p.invul = 0; p.hurt(this); }
    for (const o of this.props) if (!o.dead && o.shootable && overlap(box, o)) o.hit(5, this);
  }

  particle(x, y, vx, vy, color, life, size, grav) {
    if (this.particles.length < 700) this.particles.push({ x, y, vx, vy, color, life, max: life, size, grav });
  }
  debris(x, y, colors, n) { for (let i = 0; i < n; i++) this.particle(x + rand(-6, 6), y + rand(-6, 6), rand(-80, 80), rand(-150, 20), pick(colors), rand(0.4, 0.9), irand(2, 4), 600); }
  blood(x, y, dir, n) { for (let i = 0; i < n; i++) this.particle(x, y, dir * rand(20, 120) + rand(-30, 30), rand(-100, 30), pick(['#c01818', '#8a0e0e']), rand(0.3, 0.7), 2, 600); }
  gore(x, y, dir) { this.blood(x, y, dir, 16); this.debris(x, y, ['#c01818', '#6a4a30', '#3a3526'], 7); }
  muzzle(x, y) { this.particle(x, y, 0, 0, '#fff0a0', 0.045, 6, 0); }

  airstrike(x) {
    this.say('حملهٔ هوایی!', 1.2); Sound.play('alert');
    for (let i = 0; i < 5; i++) this.strikes.push({ t: 0.35 + i * 0.12, x: x + (i - 2) * 30 });
  }

  bossDefeated() {
    this.say('رئیس نابود شد! خودت را به هلیکوپتر برسان', 4);
    const x = 222 * D.TILE;
    this.chopper = { x: x + 220, y: 11 * D.TILE, targetX: x };
    // اگر زیر نردبان خالی شده باشد، سکوی نجات ساخته می‌شود
    for (let tx = 219; tx <= 225; tx++) this.world.set(tx, 18, T.STEEL);
    for (let tx = 220; tx <= 224; tx++) for (let ty = 14; ty < 18; ty++) this.world.set(tx, ty, T.EMPTY);
  }

  update(dt) {
    this.time += dt;
    const P = Input.pressed, tapped = Input.taps.length > 0 || P.confirm;
    if (this.state === 'title') { if (tapped) { this.state = 'play'; this.say(this.level.name, 3); goFullscreen(); } return; }
    if (this.state === 'pause') {
      const tap = Input.taps[0];
      if (tap && tap.y > 150 && tap.y < 180) { this.load(); this.state = 'play'; }
      else if (tap && tap.y > 182 && tap.y < 212) Sound.toggle();
      else if (tap || P.pauseKey || P.confirm) this.state = 'play';
      return;
    }
    if (this.state === 'over' || this.state === 'win') {
      this.stateT += dt;
      if (this.stateT > 1.2 && tapped) { this.load(); this.state = 'play'; this.say(this.level.name, 3); }
      if (this.state === 'win') this.updateParticles(dt);
      return;
    }
    if (P.pauseKey) { this.state = 'pause'; return; }

    this.msgT -= dt; this.elapsed += dt;
    const p = this.player;
    if (this.state === 'play') p.update(dt, this);
    if (p.dead) { this.respawnT -= dt; if (this.respawnT <= 0) this.respawn(); }

    const camR = this.camX + D.viewW;
    // فقط موجودات نزدیک دوربین فعال‌اند
    for (const e of this.enemies) if (!e.dead && (e === this.boss || (e.x < camR + 60 && e.x > this.camX - 120))) e.update(dt, this);
    if (this.boss && !this.boss.active && !this.boss.dead && p.cx > this.level.bossGate) { this.boss.active = true; this.say('هشدار: هلیکوپتر زرهی!', 3); }
    for (const o of this.props) if (!o.dead && o.x < camR + 150 && o.x > this.camX - 200) o.update(dt, this);
    for (const b of this.bullets) b.update(dt, this);
    for (const g of this.grenades) g.update(dt, this);
    for (const b of this.bombs) {
      b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (this.world.solidAt(b.x, b.y) || (!p.dead && overlap({ x: b.x - 3, y: b.y - 3, w: 6, h: 6 }, p)) || b.y > this.world.h * D.TILE) { b.dead = true; this.explode(b.x, b.y, 28, false); }
    }
    for (const s of this.strikes) {
      s.t -= dt;
      if (s.t <= 0) {
        let y = this.camY;
        while (y < this.world.h * D.TILE && !this.world.solidAt(s.x, y + 8) && !this.enemies.some(e => !e.dead && overlap({ x: s.x - 6, y, w: 12, h: 8 }, e))) y += 8;
        s.dead = true; this.explode(s.x, y, 38, true);
      }
    }
    for (const q of this.pending) { q.t -= dt; if (q.t <= 0) { q.dead = true; this.explode(q.x, q.y, q.r, false); } }
    this.world.update(dt, this);
    this.updateParticles(dt);
    for (const k of ['enemies', 'props', 'bullets', 'grenades', 'bombs', 'strikes', 'pending']) this[k] = this[k].filter(o => !o.dead);

    // هلیکوپتر نجات
    const c = this.chopper;
    if (c) {
      c.x += (c.targetX - c.x) * dt * 1.4;
      if (this.state === 'play' && !p.dead && overlap({ x: c.x - 8, y: c.y + 20, w: 16, h: 90 }, p)) { this.state = 'escape'; this.endT = 0; Sound.play('win'); }
    }
    if (this.state === 'escape') {
      this.endT += dt; c.targetX += 130 * dt; c.y -= 40 * dt;
      p.x = c.x - p.w / 2; p.y = c.y + 50; p.vx = p.vy = 0; p.climbing = true; p.invul = 0;
      if (Math.random() < 0.2) this.explode(this.camX + rand(0, D.viewW), rand(14, 19) * D.TILE, rand(24, 48), true);
      if (this.endT > 3.2) { this.state = 'win'; this.stateT = 0; }
    }

    // دوربین
    if (!p.dead && this.state === 'play') {
      const tx = p.cx - D.viewW * 0.45 + p.dir * 36, ty = p.cy - D.VIEW_H * 0.55;
      this.camX += (tx - this.camX) * Math.min(1, dt * 6);
      this.camY += (ty - this.camY) * Math.min(1, dt * 5);
    }
    this.camX = clamp(this.camX, 0, this.world.w * D.TILE - D.viewW);
    this.camY = clamp(this.camY, -16, this.world.h * D.TILE - D.VIEW_H);
    this.shakeAmt = Math.max(0, this.shakeAmt - dt * 18);
  }

  updateParticles(dt) {
    for (const q of this.particles) {
      q.life -= dt;
      if (q.flash) continue;
      q.vy += q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.grav > 300 && this.world.solidAt(q.x, q.y)) { q.vx = 0; q.vy = 0; q.grav = 0; q.y = Math.floor(q.y / D.TILE) * D.TILE - 1; }
    }
    this.particles = this.particles.filter(q => q.life > 0);
  }

  draw(g) {
    const sx = Math.round(rand(-this.shakeAmt, this.shakeAmt) * 0.7), sy = Math.round(rand(-this.shakeAmt, this.shakeAmt) * 0.7);
    const cx = Math.round(this.camX) + sx, cy = Math.round(this.camY) + sy;
    Render.background(g, cx, cy);
    g.save();
    g.translate(-cx, -cy);
    Render.terrain(g, this.world, cx, cy);
    const vis = o => o.x < cx + D.viewW + 40 && o.x + (o.w || 0) > cx - 40;
    for (const o of this.props) if (vis(o)) o.draw(g, this.time);
    for (const e of this.enemies) if (vis(e) && (e !== this.boss || e.active)) e.draw(g, this.time);
    if (this.chopper) this.drawChopper(g);
    this.player.draw(g);
    for (const b of this.bullets) b.draw(g);
    for (const n of this.grenades) n.draw(g);
    for (const b of this.bombs) { g.fillStyle = '#1b1b1f'; g.fillRect(b.x - 3, b.y - 4, 6, 8); g.fillStyle = '#e0392b'; g.fillRect(b.x - 3, b.y - 6, 6, 2); }
    for (const q of this.particles) {
      if (q.flash) { g.fillStyle = 'rgba(255,250,220,.85)'; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 6.3); g.fill(); continue; }
      g.fillStyle = q.color;
      const s = q.grav === 40 ? q.size * (q.life / q.max) + 1 : q.size;
      g.fillRect(Math.round(q.x - s / 2), Math.round(q.y - s / 2), Math.ceil(s), Math.ceil(s));
    }
    g.restore();
    if (this.state !== 'title') Render.hud(g, this);
    this.overlay(g);
  }

  drawChopper(g) {
    const c = this.chopper, x = Math.round(c.x), y = Math.round(c.y);
    const r = (a, b, w, h, col) => { g.fillStyle = col; g.fillRect(x + a, y + b, w, h); };
    const spin = Math.abs(Math.sin(this.time * 30)) * 40 + 8;
    r(-spin, -16, spin * 2, 2, '#e8ecf0'); r(-2, -15, 4, 7, '#2d3138');
    r(-26, -8, 46, 22, '#19807a'); r(-26, -8, 46, 4, '#27b3a8'); r(-34, -2, 8, 14, '#19807a');
    r(-32, 0, 14, 8, '#bfeefc'); r(20, -2, 28, 6, '#146660'); r(44, -12, 6, 18, '#19807a');
    r(-22, 18, 38, 3, '#23262b');
    r(-6, 14, 2, 96, '#c9a05a'); r(5, 14, 2, 96, '#c9a05a');
    for (let i = 20; i < 110; i += 8) r(-4, i, 9, 2, '#e8c47a');
  }

  overlay(g) {
    const W = D.viewW, H = D.VIEW_H, mid = W / 2;
    const dim = a => { g.fillStyle = `rgba(5,10,16,${a})`; g.fillRect(0, 0, W, H); };
    if (this.state === 'title') {
      dim(0.6);
      g.fillStyle = '#19b3a6'; g.beginPath(); g.moveTo(mid, 22); g.lineTo(mid + 26, 66); g.lineTo(mid - 26, 66); g.fill();
      g.fillStyle = '#0b1218'; g.beginPath(); g.moveTo(mid, 38); g.lineTo(mid + 12, 59); g.lineTo(mid - 12, 59); g.fill();
      Render.text(g, 'DELTA STRIKE', mid, 88, 28, '#ffe14a');
      Render.text(g, 'مرحلهٔ ۱ — اردوگاه جنگلی', mid, 112, 11, '#fff');
      Object.keys(HEROES).forEach((h, i) => {
        const x = mid - 90 + i * 60;
        g.drawImage(Sprites.man(h, 0), x - 18, 126, 36, 33);
        Render.text(g, HEROES[h].name, x, 170, 10, '#8fe0ff');
      });
      if ((this.time * 2 | 0) % 2 === 0) Render.text(g, 'برای شروع لمس کن', mid, 192, 13, '#fff');
      Render.text(g, 'کیبورد: جهت‌ها • Space پرش • J آتش • L ویژه • I چاقو', mid, 222, 8, '#9fb2c2');
    } else if (this.state === 'pause') {
      dim(0.7);
      Render.text(g, 'توقف', mid, 70, 22, '#ffe14a');
      Render.text(g, 'برای ادامه لمس کن', mid, 110, 12, '#fff');
      Render.text(g, '↻ شروع دوباره', mid, 165, 12, '#ff9a8a');
      Render.text(g, Sound.muted ? 'صدا: خاموش' : 'صدا: روشن', mid, 197, 12, '#8fe0ff');
    } else if (this.state === 'over') {
      dim(0.75);
      Render.text(g, 'ماموریت شکست خورد', mid, 90, 20, '#ff6a5a');
      Render.text(g, `امتیاز: ${this.score}`, mid, 124, 12, '#fff');
      Render.text(g, 'برای تلاش دوباره لمس کن', mid, 165, 12, '#ffe14a');
    } else if (this.state === 'win') {
      dim(0.7);
      Render.text(g, 'منطقه آزاد شد!', mid, 60, 24, '#ffe14a');
      const m = Math.floor(this.elapsed / 60), s = String(Math.floor(this.elapsed % 60)).padStart(2, '0');
      [`امتیاز: ${this.score}`, `دشمنان: ${this.kills}`, `اسیران آزادشده: ${this.rescued} از ${this.totalCages}`, `زمان: ${m}:${s}`]
        .forEach((t, i) => Render.text(g, t, mid, 100 + i * 20, 12, '#fff'));
      Render.text(g, 'برای بازی دوباره لمس کن', mid, 200, 12, '#8fe0ff');
    }
  }
}

function goFullscreen() {
  if (!Input.usingTouch) return;
  const el = document.documentElement;
  try {
    const p = el.requestFullscreen && el.requestFullscreen();
    if (p) p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {});
  } catch (_) { /* روی بعضی گوشی‌ها در دسترس نیست */ }
}

(function main() {
  const canvas = document.getElementById('game');
  const g = canvas.getContext('2d');
  let portrait = false;
  function resize() {
    const w = window.innerWidth || 800, h = window.innerHeight || 450;
    portrait = h > w * 1.05;
    D.viewW = Math.round(clamp(D.VIEW_H * w / h, 320, 560));
    canvas.width = D.viewW; canvas.height = D.VIEW_H;
    g.imageSmoothingEnabled = false;
  }
  window.addEventListener('resize', resize);
  resize();
  Input.attach(canvas);
  Render.init();
  const game = new Game();
  window.__game = game;   // برای تست خودکار
  let last = performance.now(), acc = 0;
  function frame(now) {
    acc += Math.min(0.1, (now - last) / 1000); last = now;
    if (portrait) {
      acc = 0;
      // در حالت عمودی بازی متوقف می‌شود
      canvas.width = 240; canvas.height = Math.round(240 * window.innerHeight / window.innerWidth);
      g.fillStyle = '#0b1218'; g.fillRect(0, 0, canvas.width, canvas.height);
      Render.text(g, '⟳ گوشی را افقی بگیر', 120, canvas.height / 2, 16, '#ffe14a');
    } else {
      if (canvas.width !== D.viewW) resize();
      while (acc >= D.STEP) {
        Input.update(); game.update(D.STEP); Input.consume(); acc -= D.STEP;
      }
      g.imageSmoothingEnabled = false;
      game.draw(g);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
