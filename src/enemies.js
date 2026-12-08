'use strict';
/* دشمن‌ها: گشت‌زنی، هشدار «!»، حمله؛ و رئیس مرحله (ترورکوپتر — هلیکوپتر زرهی) */
const ENEMY_TYPES = {
  grunt: { hp: 1, speed: 38, range: 190, rate: 1.4, windup: 0.32, score: 100 },
  sniper: { hp: 1, speed: 0, range: 300, rate: 2.2, windup: 0.8, score: 150 },
  heavy: { hp: 14, speed: 22, range: 180, rate: 2.0, windup: 0.6, score: 400 },
  bomber: { hp: 1, speed: 34, range: 150, rate: 0, windup: 0.4, score: 150 },
  // بیگانه‌ها؛ فقط حرکت و فیزیک خودشان را دارند
  crawler: { hp: 2, speed: 88, range: 190, score: 120, alien: true, size: [16, 10] },
  spitter: { hp: 3, speed: 0, range: 240, score: 200, alien: true, size: [16, 22] },
  brute: { hp: 22, speed: 28, range: 230, score: 600, alien: true, size: [24, 26] },
  floater: { hp: 1, speed: 50, range: 230, score: 150, alien: true, size: [14, 14] },
};
const ALIEN_BLOOD = ['#7dff5a', '#4aa83a', '#c8ff7a'];

class Enemy extends Body {
  constructor(kind, x, floor) {
    const heavy = kind === 'heavy', sz = ENEMY_TYPES[kind].size;
    super(x - (sz ? sz[0] / 2 : heavy ? 7.5 : 5.5), floor - (sz ? sz[1] : heavy ? 25 : 20), sz ? sz[0] : heavy ? 15 : 11, sz ? sz[1] : heavy ? 25 : 20);
    Object.assign(this, ENEMY_TYPES[kind]);
    this.kind = kind; this.dir = -1; this.state = 'idle'; this.timer = rand(0.5, 2); this.cool = 0;
    this.burst = 0; this.aim = 0; this.aimMax = 0.8; this.anim = 0; this.flash = 0; this.fuse = -1; this.maxFall = 0;
  }
  hurt(dmg, dir, game) {
    if (this.dead) return;
    this.hp -= dmg; this.flash = 0.08; if (this.alien) this.kick = 3;
    game.blood(this.cx, this.cy, dir, 4, this.alien && ALIEN_BLOOD); Sound.play('hit');
    if (this.state === 'idle') { this.dir = -dir || this.dir; if (this.alien) { this.state = 'alert'; this.timer = 0.4; } else this.alert(); }
    if (this.hp <= 0) this.die(dir, game);
  }
  die(dir, game) {
    if (this.dead) return;
    this.dead = true; game.score += this.score; game.kills++;
    // جنازه می‌ماند؛ فقط انفجار همان لحظه تکه‌تکه‌اش می‌کند
    if (this.alien) game.alienDie(this, dir);
    else if (this.kind !== 'bomber' && !game.blasting) { game.corpse(this, this.kind, dir, this.burning > 0); game.blood(this.cx, this.cy, dir, 14); }
    else game.gib(this, this.kind, dir);
    game.freeze = Math.max(game.freeze, 0.025);
    if (this.kind === 'bomber') game.pending.push({ t: 0.1, x: this.cx, y: this.cy, r: 40 });
    if (this.kind === 'floater') game.pending.push({ t: 0.05, x: this.cx, y: this.cy, r: 34 });
  }
  ignite(game) {
    if (this.dead || this.burning > 0) return;
    this.burning = this.kind === 'heavy' ? 3.5 : rand(1.8, 2.6);
    this.burnTick = 0.5; this.dir = Math.random() < 0.5 ? -1 : 1; Sound.play('alert');
  }
  // دشمنِ آتش‌گرفته وحشت‌زده می‌دود، بقیه را هم آتش می‌زند و می‌سوزد
  panic(dt, game) {
    const w = game.world;
    this.burning -= dt; this.burnTick -= dt; this.timer -= dt; this.flash -= dt;
    if (this.timer <= 0 || this.hitWall) { this.dir *= -1; this.timer = rand(0.25, 0.8); }
    this.vx = this.dir * 115;
    if (this.onGround && Math.random() < 0.02) this.vy = -230;
    this.fall(dt); this.move(w, dt);
    this.anim += Math.abs(this.vx) * dt * 0.13;
    for (let i = 0; i < 2; i++) game.particle(this.cx + rand(-7, 7), this.y + rand(0, this.h), rand(-10, 10), rand(-70, -20), pick(['#fff0a0', '#ffb020', '#ff6a14', '#c2361a']), rand(0.15, 0.4), rand(2, 5), 0);
    for (const e of game.enemies) if (e !== this && e instanceof Enemy && !e.dead && overlap(this, e)) e.ignite(game);
    if (this.kind === 'heavy' && this.burnTick <= 0) { this.burnTick = 0.5; this.hp -= 2; }
    if (this.y > w.h * D.TILE) this.dead = true;
    else if (this.burning <= 0 || this.hp <= 0) {
      if (this.kind === 'heavy' && this.hp > 0) return;
      this.burning = 0.01; this.die(this.dir, game);
    }
  }
  alert() { if (this.state === 'idle') { this.state = 'alert'; this.timer = this.windup; Sound.play('alert'); } }
  // هدف: بازیکن یا (در مرحلهٔ ۲) نزدیک‌ترین بیگانه؛ بیگانه‌ها دشمن همه‌اند
  pickTarget(game) {
    const pl = game.player;
    let best = pl, bd = pl.dead ? 1e9 : Math.hypot(pl.cx - this.cx, pl.cy - this.cy);
    if (game.levelNo === 2) for (const e of game.enemies) if (e.alien && !e.dead) {
      const d = Math.hypot(e.cx - this.cx, e.cy - this.cy);
      if (d < bd && d < this.range) { best = e; bd = d; }
    }
    return best;
  }
  sees(game) {
    const p = this.tgt || game.player;
    if (p.dead || p.cloakT > 0) return false;
    const dx = p.cx - this.cx, dy = p.cy - this.cy;
    if (Math.abs(dx) > this.range || Math.abs(dy) > 40) return false;
    if (this.state === 'idle' && sign(dx) !== this.dir && Math.abs(dx) > 40) return false;
    for (let s = 12; s < Math.abs(dx); s += 8) if (game.world.solidAt(this.cx + sign(dx) * s, this.y + 8)) return false;
    return true;
  }
  // رفتار بیگانه‌ها: خزنده می‌جهد و از دیوار بالا می‌رود، تف‌انداز اسید پرتابی می‌زند،
  // غول بعد از هشدار با سرعت می‌دود و زمین را می‌شکند، بادکنکی شناور می‌آید و منفجر می‌شود
  alienUpdate(dt, game) {
    if (this.burning > 0) return this.panic(dt, game);
    const pl = game.player, w = game.world, k = this.kind;
    // نزدیک‌ترین هدف: بازیکن یا سربازهای انسانی
    let p = pl, bd = pl.dead || pl.cloakT > 0 ? 1e9 : Math.hypot(pl.cx - this.cx, pl.cy - this.cy);
    for (const e of game.enemies) if (e instanceof Enemy && !e.alien && !e.dead) {
      const d = Math.hypot(e.cx - this.cx, e.cy - this.cy);
      if (d < bd) { p = e; bd = d; }
    }
    this.flash -= dt; this.cool -= dt; this.timer -= dt; this.anim += dt * 8; this.kick = Math.max(0, (this.kick || 0) - dt * 30);
    const dx = p.cx - this.cx, dy = p.cy - this.cy, dist = Math.hypot(dx, dy);
    const aware = !p.dead && !(p.cloakT > 0) && dist < this.range && Math.abs(dy) < (k === 'floater' ? 240 : 80);
    const wasWall = this.hitWall;
    this.vx = 0;
    if (k === 'crawler') {
      if (this.leapT > 0) { this.leapT -= dt; this.vx = this.leapDir * 175; }
      else if (aware || (this.state === 'alert' && dist < this.range * 1.4 && !p.dead)) {
        this.state = 'alert'; this.dir = sign(dx) || this.dir; this.vx = this.dir * this.speed;
        if (this.onGround && Math.abs(dx) < 75 && Math.abs(dy) < 45 && this.cool <= 0) { this.vy = -290; this.leapT = 0.45; this.leapDir = this.dir; this.cool = 1.3; Sound.play('hiss'); }
      } else {
        this.state = 'idle';
        if (this.timer <= 0) { this.timer = rand(1, 2.5); this.walking = Math.random() < 0.6; if (Math.random() < 0.5) this.dir *= -1; }
        if (this.walking) this.walk(this.speed * 0.4, w, true);
      }
    } else if (k === 'spitter') {
      if (!p.dead) this.dir = sign(dx) || this.dir;
      if (this.state === 'idle' && aware && this.cool <= 0) { this.state = 'alert'; this.timer = 0.7; Sound.play('alert'); }
      else if (this.state === 'alert' && this.timer <= 0) {
        const sx = this.cx + this.dir * 8, sy = this.y + 5, T0 = clamp(dist / 200, 0.45, 1.3);
        for (const m of [0.88, 1.12]) {
          const T = T0 * m;
          game.bombs.push({ x: sx, y: sy, vx: (p.cx - sx) / T, vy: ((p.cy - sy) - 0.5 * 420 * T * T) / T, acid: true });
        }
        game.muzzle(sx + this.dir * 6, sy, this.dir, 7); Sound.play('hiss'); this.state = 'idle'; this.cool = 1.8; this.kick = 4;
      }
    } else if (k === 'brute') {
      if (this.state === 'idle') {
        if (aware) { this.state = 'alert'; this.timer = 0.8; this.dir = sign(dx) || this.dir; Sound.play('alert'); }
        else if (this.timer <= 0) { this.timer = rand(1, 2.5); this.walking = Math.random() < 0.6; if (Math.random() < 0.5) this.dir *= -1; }
        else if (this.walking) this.walk(this.speed * 0.6, w, true);
      } else if (this.state === 'alert') {
        this.vx = 0; this.shake = rand(-1, 1);
        if (this.timer <= 0) { this.state = 'charge'; this.timer = 1.6; }
      } else if (this.state === 'charge') {
        this.vx = this.dir * 215;
        const fx = Math.floor((this.cx + this.dir * (this.w / 2 + 4)) / D.TILE);
        for (let ty = Math.floor(this.y / D.TILE); ty <= Math.floor((this.y + this.h - 1) / D.TILE); ty++) w.damage(fx, ty, 2, game);
        if (Math.random() < 0.5) game.dust(this.cx - this.dir * 8, this.y + this.h, 1);
        if (this.hitWall || this.timer <= 0) {
          if (this.hitWall) { game.shake(4); Sound.play('boom'); }
          this.state = 'stun'; this.timer = 1.2; this.vy = -150;
        }
      } else if (this.state === 'stun') { this.vx = 0; if (this.timer <= 0) { this.state = 'idle'; this.timer = 1; } }
    } else {                                                 // floater
      if (this.fuse >= 0) { this.fuse -= dt; this.flash = (this.fuse * 20 | 0) % 2 ? 0.05 : 0; if (this.fuse < 0) this.die(0, game); }
      else if (aware || this.state === 'alert') {
        this.state = 'alert'; this.dir = sign(dx) || this.dir;
        const a = Math.atan2(dy - 4, dx);
        this.vx = Math.cos(a) * this.speed; this.vy = Math.sin(a) * this.speed + Math.sin(this.anim * 0.7) * 14;
        if (dist < 24) this.fuse = 0.35;
      } else { this.vx = Math.sin(this.anim * 0.2) * 12; this.vy = Math.sin(this.anim * 0.5) * 14; }
    }
    // برخورد با بازیکن کشنده است
    if (this.fuse < 0 && k !== 'spitter') {
      const box = { x: this.x + 1, y: this.y + 1, w: this.w - 2, h: this.h - 2 };
      if (!pl.dead && overlap(box, pl)) pl.hurt(game);
      this.biteCd = (this.biteCd || 0) - dt;
      if (this.biteCd <= 0) for (const e of game.enemies) if (e instanceof Enemy && !e.alien && !e.dead && overlap(box, e)) {
        e.hurt(k === 'brute' ? 8 : 2, this.dir, game); this.biteCd = 0.4; if (k === 'floater') this.fuse = 0.2;
      }
    }
    if (this.knock) { this.vx += this.knock; this.knock *= Math.max(0, 1 - dt * 7); if (Math.abs(this.knock) < 8) this.knock = 0; }
    if (k === 'crawler' && wasWall && !(this.leapT > 0) && p.cy < this.cy - 6 && this.state === 'alert') { this.vy = -110; this.vx = this.dir * 30; }   // از دیوار بالا می‌رود
    else if (k !== 'floater') this.fall(dt);
    this.move(w, dt);
    if (this.y > w.h * D.TILE) this.dead = true;
  }
  update(dt, game) {
    if (this.alien) return this.alienUpdate(dt, game);
    if (this.burning > 0) return this.panic(dt, game);
    const w = game.world, p = this.tgt = this.pickTarget(game);
    this.flash -= dt; this.cool -= dt; this.timer -= dt; this.kick = Math.max(0, (this.kick || 0) - dt * 30);
    const dx = p.cx - this.cx;
    this.vx = 0;
    const seen = this.sees(game);
    if (this.state === 'idle') {
      if (seen) this.alert();
      else if (this.speed) {
        if (this.timer <= 0) { this.timer = rand(1, 2.5); if (Math.random() < 0.5) this.dir *= -1; this.walking = Math.random() < 0.6; }
        if (this.walking) this.walk(this.speed * 0.6, w, true);
      }
    } else if (this.state === 'alert') {
      if (!p.dead) this.dir = sign(dx) || 1;
      if (this.timer <= 0) { this.state = 'attack'; this.timer = 2.5; this.aim = this.aimMax = 0.8; }
    } else {
      if (seen) { this.timer = 2.5; this.dir = sign(dx) || 1; }
      if (this.timer <= 0 || p.dead) { this.state = 'idle'; this.timer = 1; this.aim = 0; this.burst = 0; this.lastShot = false; }
      else if (this.kind === 'bomber') {
        this.dir = sign(dx) || this.dir;
        this.walk(100, w, false);
        if (this.hitWall && this.onGround) this.vy = -300;
        if (Math.hypot(dx, p.cy - this.cy) < 22 && this.fuse < 0) this.fuse = 0.35;
      } else {
        if (p.cloakT > 0) { this.burst = 0; this.aim = 0; }
        const aiming = this.aim > 0;
        if (aiming) this.aim -= dt;
        else if (Math.abs(dx) > 110 && this.speed && this.burst === 0) this.walk(this.speed, w, true);
        if (seen && !aiming && this.cool <= 0 && this.burst === 0) {
          this.burst = this.kind === 'heavy' ? 10 : this.kind === 'sniper' ? 1 : 3; this.cool = 0;
          if (this.lastShot) { this.aim = this.aimMax = 0.5; }          // رگبارهای بعدی هم هدف‌گیری دارند
          this.lastShot = true;
        }
        if (this.burst > 0 && this.cool <= 0 && !(this.aim > 0)) {
          this.burst--;
          this.cool = this.burst ? (this.kind === 'heavy' ? 0.09 : 0.14) : this.rate;
          const sp = this.kind === 'sniper' ? 430 : 240;
          const y = this.y + (this.kind === 'heavy' ? 16 : 12);
          this.kick = 4;
          const spread = this.kind === 'heavy' ? 28 : this.kind === 'sniper' ? 0 : 9;
          game.bullets.push(new Bullet(this.cx + this.dir * 10, y, this.dir * sp, rand(-spread, spread), { friendly: false, life: 1.6, dig: this.kind === 'heavy' ? 1 : 0 }));
          game.muzzle(this.cx + this.dir * 13, y); Sound.play('enemyShot');
        }
      }
    }
    if (this.fuse >= 0) { this.fuse -= dt; this.flash = (this.fuse * 20 | 0) % 2 ? 0.05 : 0; if (this.fuse < 0) this.die(0, game); }
    if (this.knock) { this.vx += this.knock; this.knock *= Math.max(0, 1 - dt * 7); if (Math.abs(this.knock) < 8) this.knock = 0; }
    this.fall(dt);
    const vy = this.vy;
    this.move(w, dt);
    if (this.onGround && vy > 450) this.die(0, game);
    if (this.y > w.h * D.TILE) this.dead = true;
    this.anim += Math.abs(this.vx) * dt * 0.09;
  }
  walk(speed, w, careful) {
    const ahead = this.cx + this.dir * (this.w / 2 + 3);
    if (careful && this.onGround) {
      // از لبهٔ پرتگاه نیفتد
      if (!w.solidAt(ahead, this.y + this.h + 4) && !w.solidAt(ahead, this.y + this.h + 20)) { this.dir *= -1; return; }
      if (w.solidAt(ahead, this.cy)) { this.dir *= -1; return; }
    }
    this.vx = this.dir * speed;
  }
  drawAlien(g) {
    const img = Sprites.alien(this.kind, Math.floor(this.anim) % 2);
    g.save();
    g.translate(Math.round(this.cx + (this.shake || 0)), Math.round(this.y + this.h));
    g.scale(this.dir, 1);
    if (this.flash > 0) g.filter = 'brightness(3)';
    else if (this.burning > 0) g.filter = 'brightness(.55) sepia(1) saturate(4)';
    else if (this.state === 'stun') g.filter = 'brightness(.6) saturate(.5)';
    g.drawImage(img, -Math.round(this.w / 2) - 2 - (this.kick || 0), -img.height + 4);
    g.restore();
    if (this.state === 'alert' && this.kind !== 'crawler' && this.kind !== 'floater' || this.fuse >= 0) {
      const x = Math.round(this.cx), y = Math.round(this.y) - 20;
      g.fillStyle = '#fff'; g.fillRect(x - 7, y, 14, 14); g.fillRect(x - 2, y + 14, 3, 2);
      g.fillStyle = '#111'; g.fillRect(x - 1, y + 2, 3, 6); g.fillRect(x - 1, y + 10, 3, 2);
    }
  }
  draw(g) {
    if (this.alien) return this.drawAlien(g);
    const heavy = this.kind === 'heavy';
    const pose = poseOf(this, this.anim, false, 0, 0);
    g.save();
    g.translate(Math.round(this.cx), Math.round(this.y + this.h));
    const s = heavy ? 1.2 : 1;
    g.scale(this.dir * s, s);
    if (this.flash > 0) g.filter = 'brightness(3)';
    else if (this.burning > 0) g.filter = 'brightness(.55) sepia(1) saturate(4)';
    g.drawImage(Sprites.man(this.kind, pose), -18, -33);
    if (this.kind !== 'bomber' && !(this.burning > 0)) {
      // از رو به بالا تا افقی، نرم
      const k = this.aim > 0 ? Math.min(1, this.aim / this.aimMax) : 0;
      g.translate(-3 - (this.kick || 0), -15); g.rotate(-1.45 * k * k * (3 - 2 * k));
      g.drawImage(Sprites.arm(this.kind), -7, -7, 39, 18);
    }
    g.restore();
    if ((this.state === 'alert' && !(this.burning > 0)) || this.fuse >= 0) {
      const x = Math.round(this.cx), y = Math.round(this.y) - 28;
      g.fillStyle = '#fff'; g.fillRect(x - 7, y, 14, 14); g.fillRect(x - 2, y + 14, 3, 2);
      g.fillStyle = '#111'; g.fillRect(x - 1, y + 2, 3, 6); g.fillRect(x - 1, y + 10, 3, 2);
    }
  }
}

class Terrorcopter {
  constructor(x, y) {
    Object.assign(this, {
      x: x - 66, y: y - 32, w: 132, h: 50, hp: 200, maxHp: 200,
      t: rand(0, 9), cool: 1.4, mode: 0, active: false, dead: false, flash: 0, hitT: 0,
      dying: -1, homeY: y - 32, dir: -1, vx: 0, vy: 0, shots: 0, burst: 0,
      score: 6000, big: true, label: 'ترورکوپتر', bar: '#e0392b', tint: '#ffc8c0', tilt: 0, smokeT: 0, spawnT: 2,
      gunT: 0, rage: false,
    });
  }
  get cx() { return this.x + this.w / 2; }
  get cy() { return this.y + this.h / 2; }
  get lowHp() { return this.hp < this.maxHp * 0.5; }
  get critical() { return this.hp < this.maxHp * 0.25; }

  hurt(dmg, dir, game) {
    if (!this.active || this.dying >= 0 || this.dead) return;
    this.hp -= dmg; this.flash = 0.07; this.hitT = 0.14;
    Sound.play('hit');
    if (!this.rage && this.hp <= this.maxHp * 0.5) {
      this.rage = true;
      game.say('زرهٔ ترورکوپتر ترک خورد — موشک‌ها آزاد شدند!', 2.4);
      game.explode(this.cx + rand(-40, 40), this.cy + rand(-12, 12), 26, true);
      Sound.play('boom');
    }
    if (this.hp <= 0) { this.hp = 0; this.dying = 2.8; Sound.play('boom'); game.shake(6); }
  }
  // انفجار فقط وقتی به بدنه نزدیک باشد
  blast(x, y, r, game) {
    if (!this.active || this.dying >= 0 || this.dead) return;
    if (Math.abs(x - this.cx) < this.w / 2 + r * 0.7 && Math.abs(y - this.cy) < this.h / 2 + r * 0.7) this.hurt(9, 0, game);
  }
  gunPos() { return { x: this.cx + this.dir * 104, y: this.cy + 21 }; }

  update(dt, game) {
    this.t += dt; this.flash -= dt; this.hitT -= dt; this.gunT -= dt;
    if (!this.active) return;
    const p = game.player;
    // ---------- دود و آتش موتور ----------
    if (this.dying < 0) {
      this.smokeT -= dt;
      if (this.smokeT <= 0 && this.lowHp) {
        this.smokeT = this.critical ? 0.05 : 0.1;
        const ex = this.cx - this.dir * 32, ey = this.cy - 12;
        game.particle(ex + rand(-4, 4), ey + rand(-3, 3), -this.dir * rand(8, 36), rand(-46, -12), pick(['#2c2c2c', '#4a4a4a', '#6a6a6a']), rand(0.4, 0.9), rand(3, 6), -20);
        if (this.critical) game.particle(ex + rand(-5, 5), ey + rand(-4, 4), -this.dir * rand(20, 60), rand(-64, -22), pick(['#ffd24a', '#ff8a1e', '#e0392b']), rand(0.12, 0.3), rand(2, 4), 0);
      }
      // گرد و غبار جریان ملخ روی زمین
      if (Math.random() < 0.3) {
        const dx = this.cx + rand(-26, 26);
        let gy = this.cy + 24;
        while (gy < this.cy + 170 && !game.world.solidAt(dx, gy)) gy += 10;
        if (gy < this.cy + 170) game.dust(dx, gy, 1);
      }
    }
    // ---------- مرگ ----------
    if (this.dying >= 0) {
      this.dying -= dt;
      this.tilt += dt * (1.4 + (2.8 - this.dying) * 2.1);
      this.x += this.vx * dt; this.vx *= 1 - 0.8 * dt;
      this.y += (16 + (2.8 - this.dying) * 34) * dt;
      // پیش از هر انفجار تازه، مرگ را قطعی کن تا انفجار خودش تایمر مرگ را ریست نکند
      if (this.dying < 0) {
        this.dead = true; game.score += this.score;
        game.explode(this.cx, this.cy, 92, true);
        game.explode(this.cx + rand(-44, 44), this.cy + rand(-20, 20), 62, true);
        game.bossDefeated();
        return;
      }
      game.shake(3);
      if (Math.random() < 0.5) game.explode(this.cx + rand(-60, 60), this.cy + rand(-22, 22), rand(16, 30), true);
      if (Math.random() < 0.35) game.particle(this.cx + rand(-54, 54), this.cy + rand(-18, 18), rand(-50, 50), rand(-90, -20), pick(['#ffd24a', '#ff8a1e', '#e0392b', '#4a4a4a']), rand(0.2, 0.5), rand(3, 6), 0);
      return;
    }
    // ---------- مانور ----------
    const [a0, a1] = game.level.arena || [200 * D.TILE, 249 * D.TILE];
    const tcx = clamp(p.cx + Math.sin(this.t * 0.55) * (this.rage ? 150 : 108), a0 + 88, a1 - 88);
    this.vx += clamp(tcx - this.cx, -130, 130) * dt * (this.rage ? 2.7 : 1.9);
    this.vx *= 1 - 1.7 * dt;
    this.x = clamp(this.x + this.vx * dt, a0 - 16, a1 + 16 - this.w);
    this.dir = p.cx < this.cx ? -1 : 1;
    this.tilt = clamp(this.vx * 0.0022, -0.13, 0.13) + Math.sin(this.t * 1.6) * 0.015;
    const low = this.homeY + 34, high = this.homeY - 26;
    const want = this.mode === 1 ? high : low;
    this.y += (want + Math.sin(this.t * 2.2) * 7 - this.y) * Math.min(1, dt * 2.2);
    // ---------- نیروی کمکی در فاز خشم ----------
    if (this.rage) {
      this.spawnT -= dt;
      if (this.spawnT <= 0) {
        this.spawnT = rand(6, 8);
        const kind = Math.random() < 0.5 ? 'bomber' : 'grunt';
        const e = new Enemy(kind, this.cx + rand(-40, 40), this.y + this.h + 12);
        e.alert(); game.enemies.push(e);
        game.say('نیروی کمکی پیاده شد!', 1.6);
      }
    }
    // ---------- شلیک ----------
    this.cool -= dt;
    if (this.cool > 0 || p.dead) return;
    if (this.mode === 0) {                       // رگبار مسلسل چانه
      const gun = this.gunPos();
      const a = Math.atan2(p.cy - gun.y, p.cx - gun.x) + rand(-0.1, 0.1);
      game.bullets.push(new Bullet(gun.x, gun.y, Math.cos(a) * 240, Math.sin(a) * 240, { friendly: false, life: 3, dmg: 1, dig: 1 }));
      game.muzzle(gun.x, gun.y, sign(Math.cos(a)) || 1, 8);
      Sound.play('enemyShot'); this.gunT = 0.1;
      if (++this.burst >= (this.rage ? 16 : 11)) { this.burst = 0; this.mode = this.rage && p.cy > this.cy ? 2 : 1; this.cool = 1.15; }
      else this.cool = this.rage ? 0.07 : 0.1;
    } else if (this.mode === 1) {                // موشک از غلاف‌ها
      for (const dx of [-34, 34]) {
        const sx = this.cx + dx, sy = this.cy + 18;
        const a = Math.atan2(p.cy - sy, p.cx - sx) + rand(-0.05, 0.05);
        game.bullets.push(new Bullet(sx, sy, Math.cos(a) * 255, Math.sin(a) * 255, { friendly: false, life: 2.8, kind: 'rocket', dmg: 1, dig: 1 }));
      }
      game.shake(2); Sound.play('rocket');
      if (++this.burst >= 2) { this.burst = 0; this.mode = 2; this.cool = 0.9; }
      else this.cool = 0.32;
    } else {                                     // بمباران ناپالم
      game.bombs.push({ x: this.cx + rand(-10, 10), y: this.cy + 22, vx: this.vx * 0.5, vy: 30 });
      Sound.play('hiss');
      if (++this.burst >= 3) { this.burst = 0; this.mode = 0; this.cool = 1.4; }
      else this.cool = 0.26;
    }
  }

  draw(g, t) {
    const x = Math.round(this.cx), y = Math.round(this.cy);
    g.save();
    g.translate(x, y);
    g.rotate(this.tilt);
    g.scale(-this.dir, 1);
    if (this.flash > 0) g.filter = 'brightness(2.1) saturate(1.3)';
    g.drawImage(Sprites.terrorcopter(), -104, -46);
    g.filter = 'none';
    // ---------- ملخ اصلی ----------
    const hubX = -10, hubY = -26;
    const spin = 26 + Math.abs(Math.sin(t * (this.critical ? 19 : 27))) * (this.critical ? 56 : 74);
    g.fillStyle = 'rgba(210,226,236,.10)';
    g.beginPath(); g.ellipse(hubX, hubY, spin, 6, 0, 0, 6.2832); g.fill();
    g.fillStyle = 'rgba(222,236,246,.6)'; g.fillRect(hubX - spin, hubY - 1, spin * 2, 2);
    g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(hubX - spin * 0.82, hubY - 1, spin * 1.64, 1);
    for (let i = 0; i < 4; i++) {
      const a = t * 26 + i * Math.PI / 2;
      g.strokeStyle = 'rgba(18,24,18,.72)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(hubX, hubY); g.lineTo(hubX + Math.cos(a) * 27, hubY + Math.sin(a) * 2.2); g.stroke();
    }
    // ---------- ملخ دم ----------
    const ts = 3 + Math.abs(Math.sin(t * 40)) * 11;
    g.fillStyle = 'rgba(222,236,246,.6)'; g.fillRect(93, -16 - ts, 2, ts * 2);
    g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(93, -16 - ts, 1, ts * 2);
    g.restore();
  }
}
// نام قدیمی برای سازگاری
const Boss = Terrorcopter;
