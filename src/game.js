'use strict';
/* حلقهٔ اصلی و قوانین بازی */
class Game {
  constructor() { this.state = 'title'; this.time = 0; this.load(); }

  load(levelNo = 1, carry) {
    const level = levelNo === 2 ? buildLevel2() : buildLevel1();
    this.levelNo = levelNo; Render.setTheme(level.theme);
    this.pendingMsg = levelNo === 2 ? 'بیگانه‌ها دشمن همه‌اند؛ حتی تروریست‌ها' : null;
    this.level = level; this.world = level.world;
    Object.assign(this, {
      enemies: [], props: [], bullets: [], grenades: [], particles: [], bombs: [], pending: [], strikes: [],
      corpses: [], bolts: [], mines: [], spear: null, slowT: 0, freeze: 0, fires: [], score: 0, kills: 0, lives: 3, rescued: 0, totalCages: 0, shakeAmt: 0, msg: '', msgT: 0, respawnT: 0,
      boss: null, chopper: null, endT: 0, elapsed: 0, cagesDone: 0, saveT: 0, hurtT: 0, reported: 0, newRecord: false, bestScore: 0,
    });
    for (const t of level.things) {
      const x = (t.x + 0.5) * D.TILE, y = t.y * D.TILE;
      if (t.type === 'start') this.checkpoint = { x, y };
      else if (ENEMY_TYPES[t.type]) this.enemies.push(new Enemy(t.type, x, y));
      else if (t.type === 'cage') { this.props.push(new Cage(x, y)); this.totalCages++; }
      else if (t.type === 'flag') this.props.push(new Flag(x, y));
      else if (t.type === 'boss') { this.boss = new Terrorcopter(x, y); this.enemies.push(this.boss); }
      else if (t.type === 'worm') { this.boss = new Acidkrawler(x, y); this.enemies.push(this.boss); }
      else this.props.push(new Prop(t.type, x, y));
    }
    this.player = new Player(this.checkpoint.x, this.checkpoint.y, carry ? carry.hero : Menu.startHero);
    if (carry) { this.score = carry.score; this.lives = Math.max(3, carry.lives); this.kills = carry.kills; this.rescued = carry.rescued; this.elapsed = carry.elapsed; this.totalCages += carry.totalCages; }
    this.camX = 0; this.camY = this.player.y - D.VIEW_H * 0.6;
  }

  say(msg, t = 2.2) { this.msg = msg; this.msgT = t; }
  shake(a) { this.shakeAmt = Math.min(8, Math.max(this.shakeAmt, a)); }
  setCheckpoint(x, y) { this.checkpoint = { x, y }; Sound.play('flag'); this.say('ایست بازرسی ثبت شد'); this.snapshot(); }

  // وضعیت فعلی را برای «ادامهٔ بازی» ذخیره می‌کند
  snapshot() {
    const p = this.player;
    if (!p || p.dead || this.state !== 'play') return;
    Save.setResume({
      level: this.levelNo, hero: p.hero, score: this.score, lives: this.lives, kills: this.kills,
      rescued: this.rescued, totalCages: this.totalCages, cagesDone: this.cagesDone,
      elapsed: this.elapsed, cpX: Math.round(this.checkpoint.x), cpY: Math.round(this.checkpoint.y),
    });
  }

  // بازی نیمه‌تمام را از ایست بازرسی برمی‌گرداند
  resumeRun(sv) {
    this.load(sv.level, {
      hero: sv.hero, score: sv.score, lives: sv.lives, kills: sv.kills,
      rescued: sv.rescued, elapsed: sv.elapsed, totalCages: sv.totalCages,
    });
    this.lives = Math.max(1, sv.lives | 0);
    // load() با carry جمع می‌کند؛ عدد ذخیره‌شده خودش شامل مرحله‌های قبلی است
    this.totalCages = Math.max(1, sv.totalCages | 0);
    // قفس‌هایی که قبلاً آزاد شده‌اند دیگر روی نقشه نیستند
    let gone = 0;
    for (const limit = Math.max(0, sv.cagesDone | 0); gone < limit;) {
      const i = this.props.findIndex(o => o instanceof Cage);
      if (i < 0) break;
      this.props.splice(i, 1); gone++;
    }
    this.cagesDone = gone;
    this.checkpoint = { x: sv.cpX, y: sv.cpY };
    const p = this.player, w = this.world;
    p.x = clamp(sv.cpX - p.w / 2, 0, w.w * D.TILE - p.w);
    p.y = sv.cpY - p.h - 1; p.vx = p.vy = 0; p.invul = 2;
    // اگر ایست بازرسی داخل زمین باشد، بازیکن به نزدیک‌ترین جای خالی می‌رود
    for (let i = 0; i < 40 && w.rectSolid(p.x, p.y, p.w, p.h); i++) p.y -= D.TILE / 2;
    this.camX = clamp(p.cx - D.viewW * 0.45, 0, w.w * D.TILE - D.viewW);
    this.camY = clamp(p.cy - D.VIEW_H * 0.55, -16, w.h * D.TILE - D.VIEW_H);
    this.state = 'play'; this.stateT = 0;
    this.say('ادامهٔ ماموریت', 2);
  }

  // پایان بازی: ثبت رکورد و پاک کردن «ادامه»
  finish() {
    const r = Save.submit({
      level: this.levelNo, score: this.score, kills: this.kills,
      rescued: this.rescued, seconds: this.elapsed, won: this.state === 'win',
    });
    this.newRecord = r.record; this.bestScore = r.best;
  }

  rescue(cage) {
    this.rescued++; this.cagesDone++; this.lives++; this.score += 500; Sound.play('rescue');
    const next = pick(Object.keys(HEROES).filter(h => h !== this.player.hero));
    this.player.dashT = 0;
    this.player.setHero(next); this.spear = null; this.player.invul = Math.max(this.player.invul, 1);
    this.say(`${HEROES[next].name} به تیم پیوست — ${HEROES[next].gun}`);
    this.debris(cage.cx, cage.cy, ['#8a929d', '#4a5058'], 14);
    this.snapshot();
  }

  playerDied() {
    this.lives--; this.shake(5);
    this.respawnT = 1.1;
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
    this.slowT = 0; this.spear = null; this.mines = [];
    this.bullets = this.bullets.filter(b => b.friendly);
    this.bombs = [];
    for (const e of this.enemies) if (e instanceof Enemy && Math.abs(e.cx - x) < 130) { e.dead = true; }
    this.say(`${HEROES[hero].name} وارد میدان شد`);
  }

  explode(x, y, r, safe) {   // safe: به بازیکن آسیب نمی‌زند
    Sound.play('boom'); this.shake(r / 6);
    if (r >= 36) this.freeze = Math.max(this.freeze, 0.05);
    const S = D.TILE, w = this.world;
    for (let ty = Math.floor((y - r) / S); ty <= Math.floor((y + r) / S); ty++)
      for (let tx = Math.floor((x - r) / S); tx <= Math.floor((x + r) / S); tx++)
        if (Math.hypot((tx + 0.5) * S - x, (ty + 0.5) * S - y) < r) w.damage(tx, ty, 4, this);
    const near = o => Math.hypot(o.cx - x, o.cy - y) < r + 6;
    this.blasting = true;
    for (const e of this.enemies) if (!e.dead && e !== this.boss && near(e)) e.hurt(8, sign(e.cx - x), this);
    this.blasting = false;
    // آسیب انفجار به رئیس
    const b = this.boss;
    if (b && b.blast) b.blast(x, y, r, this);
    else if (b && !b.dead && b.dying < 0 && x > b.x - r * 0.6 && x < b.x + b.w + r * 0.6 && y > b.y - r * 0.6 && y < b.y + b.h + r * 0.6) b.hurt(9, 0, this);
    for (const o of this.props) if (!o.dead && o.shootable && near(o)) {
      o.hit(5, this);
      if (o.kind === 'barrel' && o.fuse >= 0) o.fuse = Math.min(o.fuse, rand(0.1, 0.22));   // زنجیرهٔ انفجار
    }
    const p = this.player;
    if (!safe && !p.dead && Math.hypot(p.cx - x, p.cy - y) < r * 0.95) p.hurt(this);
    this.burstCorpses({ x: x - r * 0.8, y: y - r * 0.8, w: r * 1.6, h: r * 1.6 }, 1);
    for (let i = 0; i < r * 0.9; i++) {
      const a = rand(0, 6.28), s = rand(20, r * 3);
      this.particle(x + Math.cos(a) * 4, y + Math.sin(a) * 4, Math.cos(a) * s, Math.sin(a) * s - 20,
        pick(['#fff3a0', '#ffb020', '#ff6a14', '#c2361a', '#8d8a85', '#55524e']), rand(0.2, 0.6), rand(3, 8), 40);
    }
    this.particles.push({ flash: true, x, y, r: r * 0.7, life: 0.08, max: 0.08 });
    this.particles.push({ ring: true, x, y, r: r * 1.3, life: 0.2, max: 0.2 });
    this.smoke(x, y, Math.round(r / 5));
    // آتشی که چند ثانیه روی زمین می‌ماند
    for (let i = 0; i < r / 12; i++) {
      const fx = x + rand(-r, r) * 0.8;
      for (let fy = y - 8; fy < y + r; fy += 4) if (w.solidAt(fx, fy) && !w.solidAt(fx, fy - 4)) { this.fires.push({ x: fx, y: fy - (fy % D.TILE), life: rand(1, 2.6) }); break; }
    }
    if (this.fires.length > 40) this.fires.splice(0, this.fires.length - 40);
  }

  crush(box, vy) {
    if (vy < 60) return;
    for (const e of this.enemies) if (e instanceof Enemy && !e.dead && overlap(box, e)) e.die(0, this);
    const p = this.player;
    if (!p.dead && overlap(box, p)) { p.invul = 0; p.hurt(this); }
    for (const o of this.props) if (!o.dead && o.shootable && overlap(box, o)) o.hit(5, this);
  }

  particle(x, y, vx, vy, color, life, size, grav) {
    if (this.particles.length < 900) this.particles.push({ x, y, vx, vy, color, life, max: life, size, grav });
  }
  debris(x, y, colors, n) { for (let i = 0; i < n; i++) this.particle(x + rand(-6, 6), y + rand(-6, 6), rand(-80, 80), rand(-150, 20), pick(colors), rand(0.4, 0.9), irand(2, 4), 600); }
  blood(x, y, dir, n, cols) {
    for (let i = 0; i < n * 2; i++) {
      if (this.particles.length >= 900) break;
      const life = rand(0.4, 1.1);
      this.particles.push({ x, y: y + rand(-4, 4), vx: dir * rand(20, 190) + rand(-50, 50), vy: rand(-220, 40), color: pick(cols || ['#d81c1c', '#b01212', '#7e0a0a']), life, max: life, size: pick([1, 2, 2, 3]), grav: 700, blood: true });
    }
  }
  alienDie(b, dir) {
    this.blood(b.cx, b.cy, dir, 16, ALIEN_BLOOD);
    this.debris(b.cx, b.cy, ['#3c2f66', '#5a49a0', '#a8ff4a', '#7dff5a'], 12);
  }
  // بدن به تکه‌های کوچکِ همان پیکسل‌های خودش تقسیم می‌شود
  gib(body, kind, dir, burnt) {
    const img = Sprites.man(kind, 'idle0');
    const data = img.getContext('2d').getImageData(0, 0, img.width, img.height).data;
    for (let sy = 0; sy < img.height; sy += 3) for (let sx = 0; sx < img.width; sx += 3) {
      const k = ((sy + 1) * img.width + sx + 1) * 4;
      if (data[k + 3] < 200 || this.particles.length >= 900) continue;
      const meat = Math.random() < (burnt ? 0.1 : 0.28), life = rand(0.7, 1.8);
      this.particles.push({
        x: body.cx + sx - 18, y: body.y + body.h + sy - 33, vx: dir * rand(10, 130) + (sx - 18) * rand(3, 9), vy: (sy - 24) * rand(3, 9) - rand(60, 200),
        color: meat ? pick(['#c41414', '#8a0c0c']) : burnt ? pick(['#1a1410', '#2e241c', '#45342a']) : `rgb(${data[k]},${data[k + 1]},${data[k + 2]})`, life, max: life, size: 3, grav: 700, blood: meat,
      });
    }
  }
  gore(x, y, dir) { this.blood(x, y, dir, 16); this.debris(x, y, ['#c01818', '#6a4a30', '#3a3526'], 7); }
  muzzle(x, y, dir = 1, size = 7) { this.particles.push({ muzzle: true, x, y, dir, size, life: 0.05, max: 0.05 }); }
  shell(x, y, dir) { this.particle(x, y, -dir * rand(30, 80), rand(-170, -90), '#e8b83a', 0.9, 2, 600); }
  dust(x, y, n) { for (let i = 0; i < n; i++) this.particle(x + rand(-6, 6), y - 1, rand(-45, 45), rand(-30, -4), '#b8a888', rand(0.15, 0.4), rand(2, 4), 40); }
  smoke(x, y, n) { for (let i = 0; i < n; i++) this.particle(x, y, rand(-30, 30), rand(-35, 5), '#bdbab2', rand(0.2, 0.5), rand(3, 6), 40); }
  corpse(body, kind, dir, burnt) {
    if (this.corpses.length >= 40) this.corpses.shift();
    const c = new Body(body.x, body.y, body.w, body.h);
    Object.assign(c, { kind, burnt, dir: -(dir || 1), vx: (dir || rand(-1, 1)) * rand(80, 170), vy: -rand(140, 260), angle: 0, spin: (dir || 1) * rand(5, 11), age: 0, lying: false });
    this.corpses.push(c);
  }
  // جنازه با تیر، ضربه یا انفجار می‌ترکد
  burstCorpses(box, dir) {
    for (const c of this.corpses) if (!c.dead && c.age > 0.2 && overlap(box, c)) {
      c.dead = true; this.gib(c, c.kind, dir || 1, c.burnt); this.blood(c.cx, c.cy, dir || 1, 10); Sound.play('hit');
    }
  }
  updateCorpses(dt) {
    for (const c of this.corpses) {
      c.age += dt; c.fall(dt);
      const vx = c.vx, vy = c.vy;
      c.move(this.world, dt);
      if (c.hitWall) c.vx = -vx * 0.4;
      if (c.onGround) {
        c.vx *= 0.8;
        if (vy > 160) c.vy = -vy * 0.3;
        else if (!c.lying) {                       // روی زمین دراز می‌شود
          const bottom = c.y + c.h, nx = c.cx - 11;
          if (!this.world.rectSolid(nx, bottom - 8, 22, 8)) { c.x = nx; c.y = bottom - 8; c.w = 22; c.h = 8; }
          c.lying = true; c.angle = -Math.PI / 2;
        }
      }
      if (!c.lying) c.angle += c.spin * dt;
      if (c.burnt && c.age < 3 && Math.random() < 0.25) this.particle(c.cx + rand(-8, 8), c.cy, rand(-8, 8), rand(-45, -15), pick(['#ff8a1e', '#ffd24a', '#555']), rand(0.2, 0.5), 3, 0);
      if (c.y > this.world.h * D.TILE) c.dead = true;
    }
    this.corpses = this.corpses.filter(c => !c.dead);
  }

  // صاعقه: نزدیک‌ترین دشمنِ روبه‌رو را می‌زند و به بعدی‌ها می‌پرد
  lightning(x, y, dir) {
    const hit = new Set(), points = [[x, y]];
    let from = { x, y };
    for (let n = 0; n < 4; n++) {
      let best = null, bd = n ? 90 : 170;
      for (const e of this.enemies) {
        if (e.dead || hit.has(e) || (!n && (e.cx - from.x) * dir < -8)) continue;
        const d = Math.hypot(e.cx - from.x, e.cy - from.y);
        if (d < bd) { best = e; bd = d; }
      }
      if (!best) break;
      hit.add(best); from = { x: best.cx, y: best.cy }; points.push([from.x, from.y]); best.hurt(n ? 2 : 4, dir, this);
    }
    if (points.length === 1) {                      // کسی نبود: به دیوار می‌خورد
      let ex = x;
      for (let i = 0; i < 20 && !this.world.solidAt(ex, y); i++) ex += dir * 6;
      this.world.damage(Math.floor(ex / D.TILE), Math.floor(y / D.TILE), 1, this);
      for (const o of this.props) if (!o.dead && o.shootable && Math.abs(o.cy - y) < 18 && (o.cx - x) * dir > -4 && Math.abs(o.cx - x) <= Math.abs(ex - x) + 8) o.hit(1, this);
      points.push([ex, y]);
    }
    this.bolts.push({ points, life: 0.12 });
  }
  shockwave(x, y) {
    this.shake(8); Sound.play('boom'); this.freeze = 0.06;
    this.particles.push({ ring: true, x, y, r: 110, life: 0.3, max: 0.3 });
    for (const e of this.enemies) if (!e.dead && Math.hypot(e.cx - x, e.cy - y) < 95) {
      e.hurt(e === this.boss ? 12 : 8, sign(e.cx - x) || 1, this); this.bolts.push({ points: [[x, y], [e.cx, e.cy]], life: 0.2 });
    }
    for (const o of this.props) if (!o.dead && o.shootable && Math.hypot(o.cx - x, o.cy - y) < 80) o.hit(5, this);
  }

  // نیزه می‌رود، از دشمن‌ها رد می‌شود و به دست صاحبش برمی‌گردد
  updateSpear(dt) {
    const s = this.spear, p = this.player;
    if (!s) return;
    if (p.dead || p.hero !== 'hunter') { this.spear = null; return; }
    s.t += dt;
    if (!s.back && s.t > 0.36) { s.back = true; s.hit.clear(); }
    if (s.back) {
      const dx = p.cx - s.x, dy = p.cy - s.y, d = Math.hypot(dx, dy) || 1;
      s.vx = dx / d * 520; s.vy = dy / d * 520;
      if (d < 14 || s.t > 3) { this.spear = null; Sound.play('hit'); return; }
    }
    for (let k = 0; k < 4; k++) {
      s.x += s.vx * dt / 4; s.y += s.vy * dt / 4;
      const box = { x: s.x - 9, y: s.y - 5, w: 18, h: 10 };
      for (const e of this.enemies) if (!e.dead && !s.hit.has(e) && overlap(box, e)) { s.hit.add(e); e.hurt(s.dmg, sign(s.vx), this); }
      for (const o of this.props) if (!o.dead && o.shootable && !s.hit.has(o) && overlap(box, o)) { s.hit.add(o); o.hit(1, this); }
      this.burstCorpses(box, sign(s.vx));
      if (!s.back && this.world.solidAt(s.x, s.y)) { this.world.damage(Math.floor(s.x / D.TILE), Math.floor(s.y / D.TILE), 1, this); s.back = true; s.hit.clear(); }
    }
  }
  // مین مغناطیسی: دشمن‌های نزدیک را می‌کشد و بعد منفجر می‌شود
  updateMines(dt) {
    for (const m of this.mines) {
      m.t += dt;
      if (!this.world.solidAt(m.x, m.y + 5)) m.y += 140 * dt;
      const near = this.enemies.filter(e => e instanceof Enemy && !e.dead && Math.hypot(e.cx - m.x, e.cy - m.y) < 80);
      if (m.t > 0.6 && near.length && m.pull === undefined) { m.pull = 1; Sound.play('hiss'); }
      if (m.pull !== undefined) {
        m.pull -= dt;
        for (const e of near) e.knock = sign(m.x - e.cx) * 110;
        if (m.pull <= 0) { m.dead = true; this.explode(m.x, m.y - 4, 44, true); }
      }
      if (m.t > 20) m.dead = true;
    }
    this.mines = this.mines.filter(m => !m.dead);
  }

  airstrike(x) {
    this.say('حملهٔ هوایی!', 1.2); Sound.play('alert');
    for (let i = 0; i < 5; i++) this.strikes.push({ t: 0.35 + i * 0.12, x: x + (i - 2) * 30 });
  }

  bossDefeated() {
    this.say('رئیس نابود شد! خودت را به هلیکوپتر برسان', 4);
    const rx = this.level.rescueX, x = rx * D.TILE;
    this.chopper = { x: x + 220, y: 11 * D.TILE, targetX: x };
    // اگر زیر نردبان خالی شده باشد، سکوی نجات ساخته می‌شود
    for (let tx = rx - 3; tx <= rx + 3; tx++) this.world.set(tx, 18, T.STEEL);
    for (let tx = rx - 2; tx <= rx + 2; tx++) for (let ty = 14; ty < 18; ty++) this.world.set(tx, ty, T.EMPTY);
    const p = this.player;
    if (!p.dead && this.world.rectSolid(p.x, p.y, p.w, p.h)) { p.y = 18 * D.TILE - p.h; p.vy = 0; }
  }

  update(dt) {
    this.time += dt;
    const P = Input.pressed, tapped = Input.taps.length > 0 || P.confirm;
    if (['title', 'heroes', 'update', 'pause'].includes(this.state)) return Menu.update(this);
    if (this.state === 'over' || this.state === 'win') {
      this.stateT += dt;
      if (!this.reported) { this.reported = 1; this.finish(); }
      if (this.stateT > 1.2 && tapped) {
        if (this.state === 'win' && this.levelNo === 1) {
          const c = { hero: this.player.hero, score: this.score, lives: this.lives, kills: this.kills, rescued: this.rescued, elapsed: this.elapsed, totalCages: this.totalCages };
          this.load(2, c); this.state = 'play'; this.say('بیگانه‌ها دشمن همه‌اند؛ حتی تروریست‌ها', 4);
        } else { this.load(); this.state = 'title'; }
      }
      if (this.state === 'win') this.updateParticles(dt);
      return;
    }
    if (P.pauseKey) { this.snapshot(); this.state = 'pause'; return; }
    // مکث بسیار کوتاه روی انفجارهای بزرگ تا ضربه حس شود
    if (this.freeze > 0) { this.freeze -= dt; return; }

    this.msgT -= dt; this.elapsed += dt;
    this.hurtT = Math.max(0, this.hurtT - dt);
    // هر چند ثانیه وضعیت برای «ادامه» ذخیره می‌شود
    if ((this.saveT += dt) >= 4) { this.saveT = 0; this.snapshot(); }
    Input.setExtra(HEROES[this.player.hero].labels);
    const p = this.player;
    if (this.state === 'play') p.update(dt, this);
    if (p.dead) { this.respawnT -= dt; if (this.respawnT <= 0) this.respawn(); }

    const camR = this.camX + D.viewW;
    // در حالت «کند کردن زمان» فقط دشمن‌ها و تیرهایشان کند می‌شوند
    this.slowT -= dt;
    const edt = this.slowT > 0 ? dt * 0.3 : dt;
    for (const b of this.bolts) b.life -= dt;
    this.bolts = this.bolts.filter(b => b.life > 0);
    // فقط موجودات نزدیک دوربین فعال‌اند
    for (const e of this.enemies) if (!e.dead && (e === this.boss || (e.x < camR + 60 && e.x > this.camX - 120))) e.update(edt, this);
    if (this.boss && !this.boss.active && !this.boss.dead && p.cx > this.level.bossGate) { this.boss.active = true; this.say(this.level.bossMsg, 3); }
    for (const o of this.props) if (!o.dead && o.x < camR + 150 && o.x > this.camX - 200) o.update(dt, this);
    for (const b of this.bullets) b.update(b.friendly ? dt : edt, this);
    for (const g of this.grenades) g.update(dt, this);
    for (const b of this.bombs) {
      b.vy += 420 * edt; b.x += b.vx * edt; b.y += b.vy * edt;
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
    this.updateSpear(dt);
    this.updateMines(edt);
    this.updateParticles(dt);
    this.updateCorpses(dt);
    for (const f of this.fires) {
      f.life -= dt;
      if (!this.world.solidAt(f.x, f.y + 2)) f.life = 0;
      for (const e of this.enemies) if (e instanceof Enemy && !e.dead && overlap({ x: f.x - 5, y: f.y - 8, w: 10, h: 8 }, e)) e.ignite(this);
      if (Math.random() < 0.35) this.particle(f.x + rand(-4, 4), f.y - 2, rand(-8, 8), rand(-55, -20), pick(['#ffd24a', '#ff8a1e', '#d8401a']), rand(0.2, 0.45), rand(2, 4), 0);
    }
    this.fires = this.fires.filter(f => f.life > 0);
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
      const tx = p.cx - D.viewW * 0.45 + p.dir * 36, ty = p.cy - D.VIEW_H * 0.55 - (this.boss && this.boss.big && this.boss.active ? 26 : 0);
      this.camX += (tx - this.camX) * Math.min(1, dt * 9);
      this.camY += (ty - this.camY) * Math.min(1, dt * 8);
    }
    this.camX = clamp(this.camX, 0, this.world.w * D.TILE - D.viewW);
    this.camY = clamp(this.camY, -16, this.world.h * D.TILE - D.VIEW_H);
    this.shakeAmt = Math.max(0, this.shakeAmt - dt * 18);
  }

  updateParticles(dt) {
    for (const q of this.particles) {
      q.life -= dt;
      if (q.flash || q.muzzle || q.ring) continue;
      q.vy += q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.grav > 300 && this.world.solidAt(q.x, q.y)) {
        if (q.blood) { this.world.stain(q.x, q.y, q.color); q.life = 0; continue; }
        const side = !this.world.solidAt(q.x - q.vx * dt, q.y);
        if (side) { q.x -= q.vx * dt; q.vx *= -0.35; }
        else { q.y -= q.vy * dt; q.vy = q.vy > 70 ? -q.vy * 0.35 : 0; q.vx *= 0.6; if (!q.vy) { q.vx = 0; q.grav = 0; } }
      }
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
    Render.decor(g, this.world, this.level.decor, cx);
    for (const c of this.corpses) {
      g.save(); g.translate(Math.round(c.cx), Math.round(c.lying ? c.y + c.h - 7 : c.cy)); g.scale(c.dir, 1); g.rotate(c.angle * c.dir);
      if (c.burnt) g.filter = 'brightness(.28)';
      g.drawImage(Sprites.man(c.kind, 'fall'), -18, -20); g.restore();
    }
    const vis = o => o.x < cx + D.viewW + 40 && o.x + (o.w || 0) > cx - 40;
    // سایهٔ نرم موجودات روی زمین (عمق می‌دهد)
    const groundBelow = (o) => {
      let y = o.y + o.h;
      for (let i = 0; i < 26; i++, y += 6) if (this.world.solidAt(o.cx, y + 2)) return y;
      return null;
    };
    const shadowOf = (o, scale, alpha) => {
      const gy = groundBelow(o);
      if (gy === null) return;
      const drop = Math.max(0, gy - (o.y + o.h));
      if (drop > 240) return;
      const w = Math.max(8, (o.w || 16) * scale) * (1 - Math.min(0.35, drop / 700));
      g.globalAlpha = clamp(alpha * (1 - drop / 320), 0, alpha);
      g.drawImage(Sprites.shadow(), Math.round(o.cx - w / 2), Math.round(gy - 3), w, 9);
      g.globalAlpha = 1;
    };
    for (const o of this.props) if (vis(o)) shadowOf(o, 1.25, 0.5);
    for (const e of this.enemies) {
      if (e === this.boss) { if (e.active && !e.dead) shadowOf(e, 2.6, 0.34); continue; }
      if (vis(e) && !e.dead) shadowOf(e, e.alien ? 1.15 : 1.3, 0.5);
    }
    if (!this.player.dead) shadowOf(this.player, 1.25, 0.55);
    for (const o of this.props) if (vis(o)) o.draw(g, this.time);
    for (const e of this.enemies) if ((vis(e) || e.big) && (e !== this.boss || e.active)) e.draw(g, this.time);
    if (this.chopper) this.drawChopper(g);
    this.player.draw(g);
    for (const b of this.bullets) b.draw(g);
    for (const n of this.grenades) n.draw(g);
    if (this.spear) {
      const s = this.spear;
      g.save(); g.translate(s.x, s.y); g.rotate(s.back ? this.time * 24 : Math.atan2(s.vy, s.vx));
      g.fillStyle = '#6a6e78'; g.fillRect(-14, -1, 28, 2); g.fillStyle = '#e8f4fa'; g.fillRect(12, -2, 7, 4); g.fillRect(-19, -2, 7, 4); g.fillStyle = '#2f9a92'; g.fillRect(-2, -2, 5, 4);
      g.restore();
    }
    for (const m of this.mines) {
      g.fillStyle = '#4a4e58'; g.fillRect(m.x - 5, m.y - 1, 10, 4);
      g.fillStyle = m.pull !== undefined || (this.time * 3 | 0) % 2 ? '#ff7a1e' : '#2f9a92'; g.fillRect(m.x - 1, m.y - 3, 3, 3);
      if (m.pull !== undefined) { g.strokeStyle = 'rgba(80,220,210,.6)'; g.lineWidth = 1; g.beginPath(); g.arc(m.x, m.y, 80 * ((m.pull * 3) % 1), 0, 6.3); g.stroke(); }
    }
    // نشانه‌گذاری دشمن‌ها (حالت شکار، دید ویژه، حس شکارچی)
    const pl = this.player;
    if (pl.huntT > 0 || pl.senseT > 0 || pl.hero === 'giso') for (const e of this.enemies) {
      if (e.dead || (e === this.boss && !e.active) || (pl.hero === 'giso' && Math.hypot(e.cx - pl.cx, e.cy - pl.cy) > 150)) continue;
      g.strokeStyle = '#ff7a2a'; g.lineWidth = 1; g.strokeRect(Math.round(e.x) - 2.5, Math.round(e.y) - 4.5, e.w + 5, e.h + 6);
    }
    for (const b of this.bolts) for (const [col, wd] of [['#3fb8ff', 4], ['#f0fcff', 1.5]]) {
      g.strokeStyle = b.color && wd > 2 ? b.color : col; g.lineWidth = wd; g.beginPath(); g.moveTo(...b.points[0]);
      for (let i = 1; i < b.points.length; i++) {
        const [ax, ay] = b.points[i - 1], [bx, by] = b.points[i];
        for (let k = 1; k < 5; k++) g.lineTo(ax + (bx - ax) * k / 5 + rand(-5, 5), ay + (by - ay) * k / 5 + rand(-5, 5));
        g.lineTo(bx, by);
      }
      g.stroke();
    }
    for (const b of this.bombs) {
      if (b.acid) { g.fillStyle = '#3c8a2a'; g.fillRect(b.x - 4, b.y - 4, 8, 8); g.fillStyle = '#a8ff4a'; g.fillRect(b.x - 3, b.y - 3, 6, 6); g.fillStyle = '#e8ffb0'; g.fillRect(b.x - 2, b.y - 2, 2, 2); continue; }
      g.fillStyle = '#1b1b1f'; g.fillRect(b.x - 3, b.y - 4, 6, 8); g.fillStyle = '#e0392b'; g.fillRect(b.x - 3, b.y - 6, 6, 2);
    }
    for (const q of this.particles) {
      if (q.muzzle) {
        const z = q.size, d = q.dir;
        g.fillStyle = '#ff9a1e'; g.fillRect(q.x - z / 2, q.y - z / 2, z, z);
        g.fillRect(d > 0 ? q.x : q.x - z * 2, q.y - 1, z * 2, 3); g.fillRect(q.x - 1, q.y - z, 2, z * 2);
        g.fillStyle = '#fff6c0'; g.fillRect(q.x - z / 4, q.y - z / 4, z / 2 + 1, z / 2 + 1);
        continue;
      }
      if (q.ring) {
        const k = q.life / q.max;
        g.strokeStyle = `rgba(255,240,200,${k})`; g.lineWidth = 1 + k * 3;
        g.beginPath(); g.arc(q.x, q.y, q.r * (1 - k * 0.8), 0, 6.3); g.stroke(); continue;
      }
      if (q.flash) { g.fillStyle = 'rgba(255,250,220,.85)'; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 6.3); g.fill(); continue; }
      g.fillStyle = q.color;
      const s = q.grav === 40 ? q.size * (q.life / q.max) + 1 : q.size;
      g.fillRect(Math.round(q.x - s / 2), Math.round(q.y - s / 2), Math.ceil(s), Math.ceil(s));
    }
    g.restore();
    if (this.slowT > 0) { g.fillStyle = 'rgba(90,60,200,.18)'; g.fillRect(0, 0, D.viewW, D.VIEW_H); }
    // باران از دهکدهٔ دشمن به بعد، کم‌کم شدید می‌شود
    Render.rain(g, clamp((cx + D.viewW / 2 - 126 * D.TILE) / (14 * D.TILE), 0, 1), this.time, cx);
    Render.hurt(g, this);
    if (!['title', 'heroes', 'update'].includes(this.state)) Render.hud(g, this);
    this.overlay(g);
  }

  drawChopper(g) {
    const c = this.chopper, x = Math.round(c.x), y = Math.round(c.y), t = this.time;
    g.drawImage(Sprites.rescue(), x - 50, y - 16);
    const spin = Math.abs(Math.sin(t * 30)) * 40 + 8;
    g.fillStyle = 'rgba(232,236,240,.6)'; g.fillRect(x - spin, y - 14, spin * 2, 2);
    g.fillStyle = '#fff'; g.fillRect(x - spin * 0.8, y - 14, spin * 1.6, 1);
    const tr = Math.abs(Math.sin(t * 40)) * 8 + 3;
    g.fillStyle = 'rgba(232,236,240,.7)'; g.fillRect(x + 46, y + 2 - tr, 2, tr * 2);
    // نردبان طنابی
    const sw = Math.sin(t * 1.6) * 2;
    for (let i = 14; i < 110; i++) {
      const s = Math.round(sw * (i - 14) / 96);
      g.fillStyle = '#b8863a'; g.fillRect(x - 6 + s, y + i, 2, 1); g.fillRect(x + 5 + s, y + i, 2, 1);
    }
    for (let i = 20; i < 110; i += 8) {
      const s = Math.round(sw * (i - 14) / 96);
      g.fillStyle = '#e8c46a'; g.fillRect(x - 6 + s, y + i, 13, 2); g.fillStyle = '#f6df9a'; g.fillRect(x - 6 + s, y + i, 13, 1);
    }
  }

  overlay(g) {
    const W = D.viewW, H = D.VIEW_H, mid = W / 2;
    const dim = a => { g.fillStyle = `rgba(5,10,16,${a})`; g.fillRect(0, 0, W, H); };
    if (['title', 'heroes', 'update', 'pause'].includes(this.state)) Menu.draw(g, this);
    else if (this.state === 'over') {
      dim(0.78);
      const w = Math.min(280, W - 40), x = mid - w / 2;
      Render.card(g, x, 58, w, 122);
      Render.text(g, 'ماموریت شکست خورد', mid, 78, 19, '#ff6a5a');
      Render.text(g, `امتیاز: ${this.score}`, mid, 106, 13, '#fff');
      if (this.newRecord) Render.badge(g, 'رکورد جدید!', mid, 128, this.time);
      else Render.text(g, `بهترین: ${this.bestScore}`, mid, 128, 10, '#9fb2c2');
      Render.text(g, 'برای برگشت به منو لمس کن', mid, 160, 10, this.stateT > 1.2 ? '#ffe14a' : '#7c8b98');
    } else if (this.state === 'win') {
      dim(0.72);
      const w = Math.min(300, W - 36), x = mid - w / 2;
      Render.card(g, x, 34, w, 168);
      Render.text(g, this.levelNo === 1 ? 'مرحلهٔ ۱ تمام شد!' : 'منطقه آزاد شد!', mid, 56, 21, '#ffe14a');
      const m = Math.floor(this.elapsed / 60), s = String(Math.floor(this.elapsed % 60)).padStart(2, '0');
      const rows = [
        ['امتیاز', String(this.score)],
        ['دشمنان', String(this.kills)],
        ['اسیران آزادشده', `${this.rescued} از ${this.totalCages}`],
        ['زمان', `${m}:${s}`],
      ];
      rows.forEach(([k, v], i) => {
        const y = 84 + i * 19;
        Render.text(g, k, x + w - 14, y, 10, '#9fb2c2', 'right');
        Render.text(g, v, x + 14, y, 11, '#fff', 'left');
      });
      if (this.newRecord) Render.badge(g, 'رکورد جدید!', mid, 168, this.time);
      else Render.text(g, `بهترین: ${this.bestScore}`, mid, 168, 10, '#9fb2c2');
      Render.text(g, this.levelNo === 1 ? 'برای رفتن به مرحلهٔ بعد لمس کن' : 'برای برگشت به منو لمس کن', mid, 188, 10, this.stateT > 1.2 ? '#8fe0ff' : '#5e7386');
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
  let booted = false;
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
    // به اندروید خبر می‌دهیم نسخه سالم بالا آمد (وگرنه به نسخهٔ قبلی برمی‌گردد)
    if (!booted) { booted = true; if (window.DeltaNative) window.DeltaNative.ready(); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
