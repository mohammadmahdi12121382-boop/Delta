'use strict';
/* پایهٔ موجودات فیزیکی، گلوله‌ها، انفجار و اشیای صحنه */
class Body {
  constructor(x, y, w, h) {
    Object.assign(this, { x, y, w, h, vx: 0, vy: 0, onGround: false, hitWall: 0, dead: false });
  }
  get cx() { return this.x + this.w / 2; }
  get cy() { return this.y + this.h / 2; }
  // حرکت با برخورد تایلی، در گام‌های کوچک تا از دیوار رد نشود
  move(world, dt) {
    this.hitWall = 0; this.onGround = false;
    let dx = this.vx * dt, dy = this.vy * dt;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 6));
    dx /= steps; dy /= steps;
    for (let s = 0; s < steps; s++) {
      if (dx) {
        if (world.rectSolid(this.x + dx, this.y, this.w, this.h)) {
          this.hitWall = sign(dx);
          this.x = dx > 0 ? Math.floor((this.x + this.w + dx) / D.TILE) * D.TILE - this.w
                          : Math.floor((this.x + dx) / D.TILE + 1) * D.TILE;
          dx = 0; this.vx = 0;
        } else this.x += dx;
      }
      if (dy) {
        if (world.rectSolid(this.x, this.y + dy, this.w, this.h)) {
          if (dy > 0) { this.onGround = true; this.y = Math.floor((this.y + this.h + dy) / D.TILE) * D.TILE - this.h; }
          else this.y = Math.floor((this.y + dy) / D.TILE + 1) * D.TILE;
          dy = 0; this.vy = 0;
        } else this.y += dy;
      }
    }
    if (!this.onGround && this.vy >= 0 && world.rectSolid(this.x, this.y + 1, this.w, this.h)) this.onGround = true;
  }
  fall(dt) { this.vy = Math.min(this.vy + D.GRAVITY * dt, 500); }
}

class Bullet {
  constructor(x, y, vx, vy, opt) {
    Object.assign(this, { x, y, vx, vy, friendly: true, dmg: 1, dig: 1, life: 0.8, kind: 'bullet', dead: false }, opt);
  }
  update(dt, game) {
    this.life -= dt;
    if (this.homing) {                                 // موشک هدایت‌شونده
      this.age = (this.age || 0) + dt;
      if (this.homing.dead) this.homing = Act.targets(game, { cx: this.x, cy: this.y }, 220, 1)[0] || null;
      if (this.homing && this.age > 0.18) {
        const a = Math.atan2(this.homing.cy - this.y, this.homing.cx - this.x), k = Math.min(1, dt * 9);
        this.vx += (Math.cos(a) * 340 - this.vx) * k; this.vy += (Math.sin(a) * 340 - this.vy) * k;
      }
    }
    if (this.life <= 0) { this.dead = true; if (this.kind === 'rocket') game.explode(this.x, this.y, 34, this.friendly); return; }
    if (this.kind === 'flame') { this.vy -= 60 * dt; this.vx *= 1 - 2.2 * dt; }
    if (this.kind === 'plasma') this.vy += 380 * dt;
    if (this.kind === 'knife') this.vy += 110 * dt;
    const steps = Math.ceil(Math.max(Math.abs(this.vx), Math.abs(this.vy)) * dt / 5) || 1;
    for (let s = 0; s < steps && !this.dead; s++) {
      this.x += this.vx * dt / steps; this.y += this.vy * dt / steps;
      this.collide(game);
    }
    if (this.kind === 'rocket' && Math.random() < 0.7) game.particle(this.x - sign(this.vx) * 6, this.y, rand(-10, 10), rand(-20, 5), '#cfcfc8', 0.35, 3, 0);
  }
  collide(game) {
    const w = game.world;
    const box = { x: this.x - 2, y: this.y - 2, w: 4, h: 4 };
    if (this.friendly && this.kind !== 'flame') game.burstCorpses(box, sign(this.vx));   // تیر از جنازه رد می‌شود
    if (this.friendly) {
      for (const e of game.enemies) {
        if (e.dead || !overlap(box, e) || (this.hitSet && this.hitSet.has(e))) continue;
        if (this.kind === 'rocket') return this.blow(game);
        if (this.kind === 'flame' && e instanceof Enemy) e.ignite(game);
        else e.hurt(this.dmg, sign(this.vx), game);
        if (this.kind === 'flame' || this.pierce > 0) { this.pierce--; (this.hitSet || (this.hitSet = new Set())).add(e); continue; }
        this.dead = true; return;
      }
    } else {
      for (const e of game.enemies) if (e.alien && !e.dead && overlap(box, e)) { e.hurt(this.dmg || 1, sign(this.vx), game); this.dead = true; return; }   // تیر دشمن‌ها به بیگانه هم می‌خورد
      const p = game.player;
      if (!p.dead && p.shieldT > 0 && !p.shieldHits && Math.hypot(this.x - p.cx, this.y - p.cy) < 20) { this.friendly = true; this.vx = -this.vx; this.vy = -this.vy; Sound.play('hit'); return; }
      if (!p.dead && overlap(box, p)) { this.dead = true; p.hurt(game); return; }
    }
    for (const o of game.props) {
      if (o.dead || !o.shootable || !overlap(box, o)) continue;
      if (this.kind === 'rocket') return this.blow(game);
      o.hit(this.dmg, game, sign(this.vx));
      if (this.kind !== 'flame') this.dead = true;
      return;
    }
    const tx = Math.floor(this.x / D.TILE), ty = Math.floor(this.y / D.TILE);
    if (w.get(tx, ty) !== T.EMPTY) {
      if (this.kind === 'plasma' && this.bounces > 0) {          // کمانه
        this.bounces--;
        const side = w.get(Math.floor((this.x - sign(this.vx) * 6) / D.TILE), ty) === T.EMPTY && !w.solidAt(this.x - this.vx / 60, this.y);
        w.damage(tx, ty, this.dig, game);
        if (side) { this.x -= sign(this.vx) * 5; this.vx = -this.vx; }
        else { this.y -= sign(this.vy) * 5; this.vy = -Math.max(150, Math.abs(this.vy)) * sign(this.vy || 1); }
        game.smoke(this.x, this.y, 2); return;
      }
      if (this.kind === 'rocket') return this.blow(game);
      if (this.pierce > 0 && w.get(tx, ty) !== T.STEEL) { this.pierce--; w.damage(tx, ty, this.dig, game); return; }
      this.dead = true;
      if (this.kind === 'flame') { const t = w.get(tx, ty); if (t === T.WOOD || t === T.THATCH) w.damage(tx, ty, 1, game); return; }
      if (this.dig > 0) { w.damage(tx, ty, this.dig, game); Sound.play('dig'); }
      game.particle(this.x - sign(this.vx) * 3, this.y, -this.vx * 0.1, rand(-60, 20), '#ffd76a', 0.2, 2, 300);
    }
  }
  blow(game) { this.dead = true; game.explode(this.x, this.y, 36, this.friendly); }
  draw(g) {
    if (this.kind === 'flame') {
      const s = 3 + (0.45 - this.life) * 14;
      g.fillStyle = this.life > 0.28 ? '#fff0a0' : this.life > 0.14 ? '#ff9a1e' : '#c2361a';
      g.fillRect(this.x - s / 2, this.y - s / 2, s, s);
    } else {
      g.save(); g.translate(this.x, this.y); g.rotate(Math.atan2(this.vy, this.vx));
      const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      if (this.kind === 'plasma') {
        r(-9, -3, 6, 6, 'rgba(79,255,224,.4)'); r(-5, -4, 9, 8, '#2fd8c0'); r(-3, -2, 6, 5, '#d8fff6');
      } else if (this.kind === 'knife') {
        r(-8, -1, 5, 3, '#4a2c18'); r(-3, -2, 2, 5, '#d9b24a'); r(-1, -1, 8, 3, '#e8f2f8'); r(7, 0, 2, 1, '#fff');
      } else if (this.kind === 'rocket') {
        const f = Math.random() * 4;
        r(-16 - f, -2, 9 + f, 4, '#ff7a1e'); r(-11, -1, 4, 2, '#fff3a0');
        r(-7, -3, 13, 6, '#52703a'); r(-7, -3, 13, 2, '#85a85a'); r(6, -2, 3, 4, '#c0342a'); r(9, -1, 2, 2, '#ff8a6a'); r(-8, -5, 3, 10, '#2e4020'); r(-1, -3, 2, 6, '#1c1e1c');
      } else if (this.friendly) {
        const long = this.pierce !== undefined ? 22 : 10;
        r(-long - 5, -0.5, long, 1, 'rgba(255,140,30,.45)'); r(-8, -1, 6, 2, '#ff9a1e'); r(-3, -2, 7, 4, '#ffd84a'); r(0, -1, 5, 2, '#fffbe0');
      } else {
        r(-11, -0.5, 8, 1, 'rgba(255,70,40,.5)'); r(-3, -2, 6, 4, '#e8341c'); r(-1, -1, 4, 2, '#ffd0a0');
      }
      g.restore();
    }
  }
}

class Grenade extends Body {
  constructor(x, y, dir, kind) {
    super(x, y, 6, 6);
    this.vx = dir * (kind === 'dynamite' ? 120 : 180); this.vy = -235; this.fuse = kind === 'dynamite' ? 1.5 : kind === 'firebomb' ? 2 : 1.0;
    this.kind = kind;
  }
  update(dt, game) {
    this.fall(dt);
    const vx = this.vx, vy = this.vy;
    this.move(game.world, dt);
    if (this.hitWall) this.vx = -vx * 0.5;
    if (this.onGround) { this.vy = vy > 80 ? -vy * 0.4 : 0; this.vx *= 0.85; }
    this.fuse -= dt;
    if (this.kind === 'firebomb' && (this.onGround || this.hitWall)) this.fuse = 0;
    if (this.fuse <= 0 || this.y > game.world.h * D.TILE) {
      this.dead = true;
      game.explode(this.cx, this.cy, this.kind === 'dynamite' ? 58 : this.kind === 'firebomb' ? 26 : 42, true);
      if (this.kind === 'firebomb') for (let i = 0; i < 40; i++) game.bullets.push(new Bullet(this.cx, this.cy - 4, rand(-190, 190), rand(-150, 20), { kind: 'flame', life: rand(0.3, 0.45) }));
    }
  }
  draw(g) {
    g.fillStyle = this.kind === 'dynamite' ? '#d1342a' : '#2f4a24';
    g.fillRect(this.x, this.y, 6, 6);
    g.fillStyle = (this.fuse * 12 | 0) % 2 ? '#fff' : '#ffb020';
    g.fillRect(this.x + 2, this.y - 3, 2, 3);
  }
}

/* بشکهٔ قرمز، کپسول گاز، جعبه */
class Prop extends Body {
  constructor(kind, x, floor) {
    const size = { barrel: [14, 18], propane: [14, 20], crate: [14, 14] }[kind];
    super(x - size[0] / 2, floor - size[1], size[0], size[1]);
    Object.assign(this, { kind, hp: kind === 'crate' ? 3 : 1, shootable: true, fuse: -1, flying: false });
  }
  hit(dmg, game) {
    if (this.dead) return;
    this.hp -= dmg;
    if (this.hp > 0) return;
    if (this.kind === 'crate') { this.dead = true; game.debris(this.cx, this.cy, ['#a8703a', '#5e3a18'], 12); }
    else if (this.kind === 'barrel') { if (this.fuse < 0) { this.fuse = 0.4; Sound.play('hiss'); } }
    else if (!this.flying) { this.flying = true; this.fuse = 1.1; this.vy = -60; Sound.play('hiss'); }
  }
  push(dir, game) {
    if (this.kind !== 'propane' || this.flying || this.tip || this.dead) return;
    this.tip = { dir, t: 0 }; this.vx = dir * 95; this.vy = -120; Sound.play('hit');
  }
  updateTipped(dt, game) {
    const T_ = this.tip;
    T_.t += dt;
    if (T_.t >= 0.3 && !T_.flat) {                    // خوابید: ابعاد افقی می‌شود
      T_.flat = true;
      const bottom = this.y + this.h, nx = this.cx - 10;
      if (!game.world.rectSolid(nx, bottom - 14, 20, 14)) { this.x = nx; this.y = bottom - 14; this.w = 20; this.h = 14; }
    }
    if (T_.t < 0.8) {
      this.fall(dt); this.move(game.world, dt);
      if (this.onGround) this.vx *= 1 - 3 * dt;
      if (T_.t > 0.45) { if (!T_.lit) { T_.lit = true; Sound.play('hiss'); } game.particle(this.cx - T_.dir * 11, this.cy, -T_.dir * rand(30, 90), rand(-20, 20), pick(['#ffdd55', '#ff8a1e']), 0.15, 3, 0); }
    } else {
      this.vx = T_.dir * Math.min(340, 120 + (T_.t - 0.8) * 600); this.vy = 0;
      this.move(game.world, dt);
      for (let i = 0; i < 2; i++) game.particle(this.cx - T_.dir * 11, this.cy, -T_.dir * rand(80, 200), rand(-30, 30), pick(['#fff3a0', '#ff8a1e', '#ccc']), 0.25, 4, 0);
      const struck = game.enemies.some(e => !e.dead && overlap(this, e));
      if (this.hitWall || struck || T_.t > 2.2) { this.dead = true; game.explode(this.cx, this.cy, 54, false); }
    }
    if (this.y > game.world.h * D.TILE) this.dead = true;
  }
  update(dt, game) {
    if (this.tip) return this.updateTipped(dt, game);
    const p = game.player;
    if (!p.dead && overlap(this, p) && Math.abs(p.vx) > 40 && sign(this.cx - p.cx) === sign(p.vx)) this.push(sign(p.vx), game);
    if (this.flying) {
      this.vy -= 380 * dt; this.vx += rand(-300, 300) * dt;
      const before = this.vy;
      this.move(game.world, dt);
      game.particle(this.cx, this.y + this.h, rand(-30, 30), rand(80, 160), pick(['#ffdd55', '#ff8a1e', '#ddd']), 0.25, 3, 0);
      if (this.vy === 0 && before < -100) this.fuse = 0;
    } else {
      this.fall(dt);
      const v = this.vy;
      this.move(game.world, dt);
      if (this.onGround && v > 390) this.hit(9, game);
    }
    if (this.fuse >= 0) {
      this.fuse -= dt;
      if (this.fuse < 0) { this.dead = true; game.explode(this.cx, this.cy, this.kind === 'propane' ? 54 : 48, false); }
    }
    if (this.y > game.world.h * D.TILE) this.dead = true;
  }
  draw(g) {
    const blink = this.kind === 'barrel' && this.fuse >= 0 && (this.fuse * 20 | 0) % 2;
    if (blink) g.filter = 'brightness(2.6)';
    if (this.tip) {
      const angle = this.tip.dir * Math.min(1, this.tip.t / 0.3) * Math.PI / 2;
      g.save(); g.translate(Math.round(this.cx), Math.round(this.cy)); g.rotate(angle); g.drawImage(Sprites.propane(), -7, -10); g.restore();
      return;
    }
    g.drawImage(Sprites[this.kind](), Math.round(this.x), Math.round(this.y));
    g.filter = 'none';
  }
}

/* قفس گروگان: اول با شلیک یا ضربه قفس را بشکن؛ گروگان سالم می‌ماند و با لمس نجات می‌یابد */
class Cage extends Body {
  constructor(x, floor) { super(x - 14, floor - 32, 28, 32); this.shootable = true; this.broken = false; this.t = rand(0, 6); this.safeT = 0; }
  hit(dmg, game) {
    if (this.broken) return;
    this.broken = true; this.shootable = false; this.safeT = 0.35; this.vy = -90;
    game.debris(this.cx, this.cy, ['#9aa2ad', '#5c636d', '#c4ccd6'], 22); game.shake(2); Sound.play('hit');
  }
  update(dt, game) {
    this.t += dt; this.safeT -= dt; this.fall(dt); this.move(game.world, dt);
    const p = game.player;
    if (this.broken && this.safeT <= 0 && !p.dead && overlap(this, p)) { this.dead = true; game.rescue(this); }
    if (this.y > game.world.h * D.TILE) this.dead = true;
  }
  draw(g) {
    const x = Math.round(this.x), y = Math.round(this.y);
    const wave = this.broken && (this.t * 5 | 0) % 2;
    g.drawImage(Sprites.man('hostage', wave ? 'idle1' : 'idle0'), x - 4, y - 1);
    g.save(); g.translate(x + 11, y + 17);
    if (this.broken) g.rotate(wave ? -2.1 : -1.5);
    g.drawImage(Sprites.arm('hostage'), -8, -8);
    g.restore();
    if (!this.broken) g.drawImage(Sprites.cage(), x, y);
    const by = y - 14 + Math.round(Math.sin(this.t * 4) * 1.5);
    g.fillStyle = '#fff'; g.fillRect(x + 1, by, 27, 11); g.fillRect(x + 12, by + 11, 4, 2);
    g.fillStyle = this.broken ? '#d4561c' : '#12877e'; g.font = 'bold 8px Tahoma, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(this.broken ? 'کمک!' : 'نجات', x + 14.5, by + 6);
  }
}

class Flag {
  constructor(x, floor) { Object.assign(this, { x: x - 8, y: floor - 40, w: 18, h: 40, raised: 0, active: false, shootable: false, dead: false, floor }); }
  update(dt, game) {
    if (!this.active && !game.player.dead && overlap(this, game.player)) {
      this.active = true; game.setCheckpoint(this.x + 8, this.floor);
    }
    if (this.active) this.raised = Math.min(1, this.raised + dt * 1.6);
  }
  draw(g, t) {
    const x = Math.round(this.x + 3), y = Math.round(this.y);
    g.fillStyle = '#9aa2ad'; g.fillRect(x, y, 2, 40);
    g.fillStyle = '#e0b83a'; g.fillRect(x - 1, y - 2, 4, 3);
    const fy = y + 24 - Math.round(this.raised * 23);
    for (let i = 0; i < 18; i++) {
      const wave = this.active ? Math.round(Math.sin(t * 8 - i * 0.5) * 1.2) : 0;
      g.fillStyle = this.active ? '#19b3a6' : '#6d6d66'; g.fillRect(x + 2 + i, fy + wave, 1, 12);
      if (this.active && Math.abs(i - 9) < 5) {   // نشان مثلثی دلتا
        const hh = 5 - Math.abs(i - 9);
        g.fillStyle = '#fff'; g.fillRect(x + 2 + i, fy + wave + 8 - hh, 1, hh);
      }
    }
  }
}
