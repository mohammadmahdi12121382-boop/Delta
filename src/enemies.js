'use strict';
/* دشمن‌ها: گشت‌زنی، هشدار «!»، حمله؛ و رئیس مرحله (هلیکوپتر زرهی) */
const ENEMY_TYPES = {
  grunt: { hp: 1, speed: 38, range: 190, rate: 1.4, windup: 0.32, score: 100 },
  sniper: { hp: 1, speed: 0, range: 300, rate: 2.2, windup: 0.8, score: 150 },
  heavy: { hp: 14, speed: 22, range: 180, rate: 2.0, windup: 0.6, score: 400 },
  bomber: { hp: 1, speed: 34, range: 150, rate: 0, windup: 0.4, score: 150 },
};

class Enemy extends Body {
  constructor(kind, x, floor) {
    const heavy = kind === 'heavy';
    super(x - (heavy ? 7.5 : 5.5), floor - (heavy ? 25 : 20), heavy ? 15 : 11, heavy ? 25 : 20);
    Object.assign(this, ENEMY_TYPES[kind]);
    this.kind = kind; this.dir = -1; this.state = 'idle'; this.timer = rand(0.5, 2); this.cool = 0;
    this.burst = 0; this.aim = 0; this.aimMax = 0.8; this.anim = 0; this.flash = 0; this.fuse = -1; this.maxFall = 0;
  }
  hurt(dmg, dir, game) {
    if (this.dead) return;
    this.hp -= dmg; this.flash = 0.08;
    game.blood(this.cx, this.cy, dir, 4); Sound.play('hit');
    if (this.state === 'idle') { this.dir = -dir || this.dir; this.alert(); }
    if (this.hp <= 0) this.die(dir, game);
  }
  die(dir, game) {
    if (this.dead) return;
    this.dead = true; game.score += this.score; game.kills++;
    // جنازه می‌ماند؛ فقط انفجار همان لحظه تکه‌تکه‌اش می‌کند
    if (this.kind !== 'bomber' && !game.blasting) { game.corpse(this, this.kind, dir, this.burning > 0); game.blood(this.cx, this.cy, dir, 14); }
    else game.gib(this, this.kind, dir);
    game.freeze = Math.max(game.freeze, 0.025);
    if (this.kind === 'bomber') game.pending.push({ t: 0.1, x: this.cx, y: this.cy, r: 40 });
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
  sees(game) {
    const p = game.player;
    if (p.dead || p.cloakT > 0) return false;
    const dx = p.cx - this.cx, dy = p.cy - this.cy;
    if (Math.abs(dx) > this.range || Math.abs(dy) > 40) return false;
    if (this.state === 'idle' && sign(dx) !== this.dir && Math.abs(dx) > 40) return false;
    for (let s = 12; s < Math.abs(dx); s += 8) if (game.world.solidAt(this.cx + sign(dx) * s, this.y + 8)) return false;
    return true;
  }
  update(dt, game) {
    if (this.burning > 0) return this.panic(dt, game);
    const p = game.player, w = game.world;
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
  draw(g) {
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

class Boss {
  constructor(x, y) {
    Object.assign(this, { x: x - 40, y: y - 20, w: 80, h: 34, hp: 120, maxHp: 120, t: 0, cool: 2, mode: 0, active: false, dead: false, flash: 0, dying: -1, homeY: y - 20, dir: -1, vx: 0, shots: 0, score: 5000 });
  }
  get cx() { return this.x + this.w / 2; }
  get cy() { return this.y + this.h / 2; }
  hurt(dmg, dir, game) {
    if (!this.active || this.dying >= 0) return;
    this.hp -= dmg; this.flash = 0.06; Sound.play('hit');
    if (this.hp <= 0) { this.hp = 0; this.dying = 2.2; }
  }
  update(dt, game) {
    this.t += dt; this.flash -= dt;
    if (!this.active) return;
    const p = game.player;
    if (this.dying >= 0) {
      this.dying -= dt; this.y += 28 * dt;
      if (Math.random() < 0.18) game.explode(this.x + rand(0, this.w), this.y + rand(0, this.h), 24, true);
      if (this.dying < 0) {
        this.dead = true; game.score += this.score;
        game.explode(this.cx, this.cy, 80, true); game.bossDefeated();
      }
      return;
    }
    const target = clamp(p.cx + Math.sin(this.t * 0.8) * 110, 202 * D.TILE, 244 * D.TILE);
    this.vx += clamp(target - this.cx, -90, 90) * dt * 2; this.vx *= 1 - 1.5 * dt;
    this.x += this.vx * dt;
    this.dir = p.cx < this.cx ? -1 : 1;
    const hover = this.mode === 1 ? this.homeY - 20 : this.homeY + 34;
    this.y += (hover + Math.sin(this.t * 2.4) * 8 - this.y) * dt * 1.5;
    this.cool -= dt;
    if (this.cool <= 0 && !p.dead) {
      const gx = this.cx + this.dir * 34, gy = this.y + 28;
      if (this.mode === 0) {          // رگبار نشانه‌رو
        const a = Math.atan2(p.cy - gy, p.cx - gx) + rand(-0.09, 0.09);
        game.bullets.push(new Bullet(gx, gy, Math.cos(a) * 170, Math.sin(a) * 170, { friendly: false, life: 2.5, dig: 1 }));
        Sound.play('enemyShot');
        this.cool = 0.13; if (++this.shots >= 12) { this.shots = 0; this.mode = 1; this.cool = 1.2; }
      } else {                        // بمباران
        game.bombs.push({ x: this.cx, y: this.y + this.h, vy: 20, vx: this.vx * 0.5 });
        this.cool = 0.4; if (++this.shots >= 5) {
          this.shots = 0; this.mode = 0; this.cool = 1.6;
          if (game.enemies.filter(e => e.kind === 'bomber' || e.kind === 'grunt').length < 3 && this.hp < this.maxHp * 0.7) {
            const e = new Enemy(Math.random() < 0.5 ? 'bomber' : 'grunt', this.cx, this.y + this.h + 18);
            e.alert(); game.enemies.push(e);
          }
        }
      }
    }
  }
  draw(g, t) {
    const x = Math.round(this.x), y = Math.round(this.y);
    g.save();
    g.translate(x + 40, y);
    g.scale(-this.dir, 1);              // دماغه رو به بازیکن
    if (this.flash > 0) g.filter = 'brightness(2.4)';
    const r = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(a, b, c, d); };
    const spin = Math.abs(Math.sin(t * 30)) * 44 + 8;
    r(-spin, -6, spin * 2, 2, '#c9ced6'); r(-2, -5, 4, 7, '#2d3138');
    r(-30, 2, 48, 24, '#4c5636'); r(-38, 8, 10, 16, '#4c5636'); r(-30, 2, 48, 4, '#6f7c4d'); r(-30, 22, 48, 4, '#343c24');
    r(-36, 10, 16, 9, '#8fd4e8'); r(-34, 10, 4, 9, '#d6f4ff');
    r(18, 8, 28, 7, '#434c30'); r(42, -2, 7, 18, '#4c5636'); r(45, -8, 2, 22, '#c9ced6');
    r(-8, 10, 12, 12, '#a3281d'); r(-4, 13, 4, 6, '#e8d9b0');
    r(-26, 31, 40, 3, '#23262b'); r(-18, 26, 3, 6, '#23262b'); r(4, 26, 3, 6, '#23262b');
    r(-42, 25, 20, 5, '#1d1f23');
    g.restore();
  }
}
