'use strict';
/* قهرمان‌ها: هر کدام سلاح و مهارت ویژهٔ خودش را دارد */
const HEROES = {
  raad: { name: 'رعد', gun: 'مسلسل', rate: 0.11, special: 'grenade', ammo: 3, speed: 105 },
  kooh: { name: 'کوه', gun: 'ساچمه‌ای', rate: 0.5, special: 'dynamite', ammo: 3, speed: 95 },
  shoale: { name: 'شعله', gun: 'شعله‌افکن', rate: 0.045, special: 'grenade', ammo: 4, speed: 112 },
  tir: { name: 'تیر', gun: 'راکت‌انداز', rate: 0.65, special: 'airstrike', ammo: 2, speed: 100 },
};

class Player extends Body {
  constructor(x, floor, hero) {
    super(x - 5, floor - 17, 10, 17);
    this.dir = 1; this.cool = 0; this.knifeT = 0; this.anim = 0; this.coyote = 0; this.buffer = 0;
    this.climbing = false; this.wall = 0; this.invul = 1.6; this.kick = 0;
    this.setHero(hero);
  }
  setHero(h) { this.hero = h; this.ammo = HEROES[h].ammo; }
  hurt(game) { if (!this.dead && this.invul <= 0) this.die(game); }
  die(game) {
    if (this.dead) return;
    this.dead = true; game.gore(this.cx, this.cy, 0); Sound.play('die'); game.playerDied();
  }
  update(dt, game) {
    if (this.dead) return;
    const I = Input.state, P = Input.pressed, w = game.world, H = HEROES[this.hero];
    this.invul -= dt; this.cool -= dt; this.knifeT -= dt; this.kick = Math.max(0, this.kick - dt * 20);
    const move = (I.right ? 1 : 0) - (I.left ? 1 : 0);
    if (move) this.dir = move;

    const onLadder = w.ladderAt(this.cx, this.cy) || w.ladderAt(this.cx, this.y + this.h - 1);
    const ladderBelow = w.ladderAt(this.cx, this.y + this.h + 2);
    if ((I.up && onLadder) || (I.down && ladderBelow)) this.climbing = true;
    if (!onLadder && !ladderBelow) this.climbing = false;

    this.vx = move * H.speed;
    if (this.onGround) this.coyote = 0.09; else this.coyote -= dt;
    if (P.jump) this.buffer = 0.12; else this.buffer -= dt;

    // چسبیدن و بالا رفتن از دیوار
    this.wall = 0;
    if (!this.onGround && !this.climbing && move && w.rectSolid(this.x + move, this.y + 2, this.w, this.h - 6)) this.wall = move;

    if (this.climbing) {
      this.vy = ((I.down ? 1 : 0) - (I.up ? 1 : 0)) * 80;
      if (!move) this.x += clamp((Math.floor(this.cx / D.TILE) + 0.5) * D.TILE - this.cx, -60 * dt, 60 * dt);
      if (this.buffer > 0) { this.climbing = false; this.vy = -250; this.buffer = 0; Sound.play('jump'); }
    } else {
      this.fall(dt);
      if (this.wall) {
        if (I.jump || I.up) this.vy = -92;
        else this.vy = Math.min(this.vy, 45);
      } else if (this.buffer > 0 && this.coyote > 0) {
        this.vy = -300; this.coyote = 0; this.buffer = 0; Sound.play('jump');
      }
      if (!I.jump && this.vy < -120 && !this.wall) this.vy = -120;
    }
    const wasClimbing = this.climbing;
    this.move(w, dt);
    if (wasClimbing && this.onGround && I.down && !ladderBelow) this.climbing = false;
    this.anim += Math.abs(this.vx) * dt * 0.09 + (this.climbing ? Math.abs(this.vy) * dt * 0.08 : 0);

    if (I.fire && this.cool <= 0) this.shoot(game, H);
    if (P.special) this.useSpecial(game, H);
    if (P.knife && this.knifeT <= 0) this.knife(game);

    // لبهٔ چپ مرحله و سقوط
    this.x = clamp(this.x, 0, w.w * D.TILE - this.w);
    if (this.y > w.h * D.TILE + 20) { this.invul = 0; this.die(game); }
  }
  shoot(game, H) {
    this.cool = H.rate; this.kick = 2;
    const d = this.dir, x = this.cx + d * 11, y = this.y + 9;
    if (!game.world.solidAt(this.cx + d * 6, y)) game.muzzle(x + d * 3, y);
    const add = b => game.bullets.push(b);
    const sx = game.world.solidAt(x, y) ? this.cx + d * 4 : x;   // چسبیده به دیوار هم بشود کند
    if (this.hero === 'raad') {
      add(new Bullet(sx, y + rand(-1.5, 1.5), d * 430, rand(-12, 12))); Sound.play('shoot'); game.shake(1);
    } else if (this.hero === 'kooh') {
      for (let i = -3; i <= 3; i++) add(new Bullet(sx, y, d * rand(330, 420), i * 38, { life: 0.24, dig: 1.5 }));
      this.x -= game.world.rectSolid(this.x - d * 3, this.y, this.w, this.h) ? 0 : d * 3;
      Sound.play('shotgun'); game.shake(3);
    } else if (this.hero === 'shoale') {
      add(new Bullet(sx, y, d * rand(200, 260), rand(-35, 35), { kind: 'flame', life: 0.45, dmg: 1 })); Sound.play('flame');
    } else {
      add(new Bullet(sx, y, d * 270, 0, { kind: 'rocket', life: 1.4 })); Sound.play('rocket'); game.shake(2);
    }
  }
  useSpecial(game, H) {
    if (this.ammo <= 0) return;
    this.ammo--;
    if (H.special === 'airstrike') {
      game.airstrike(this.cx + this.dir * 90);
    } else {
      game.grenades.push(new Grenade(this.cx - 3 + this.dir * 4, this.y + 2, this.dir, H.special));
      Sound.play('knife');
    }
  }
  knife(game) {
    this.knifeT = 0.25; Sound.play('knife');
    const box = { x: this.dir > 0 ? this.x + this.w : this.x - 14, y: this.y, w: 14, h: this.h };
    for (const e of game.enemies) if (!e.dead && overlap(box, e)) e.hurt(3, this.dir, game);
    for (const o of game.props) if (!o.dead && o.shootable && overlap(box, o)) o.hit(1, game);
    const w = game.world;
    // پایین نگه داشته شود، زمین زیر پا کنده می‌شود
    if (Input.state.down) w.damage(Math.floor(this.cx / D.TILE), Math.floor((this.y + this.h + 4) / D.TILE), 1, game);
    else {
      const tx = Math.floor((this.cx + this.dir * 12) / D.TILE);
      w.damage(tx, Math.floor((this.y + 4) / D.TILE), 1, game);
      w.damage(tx, Math.floor((this.y + this.h - 2) / D.TILE), 1, game);
    }
  }
  draw(g) {
    if (this.dead || (this.invul > 0 && (this.invul * 14 | 0) % 2)) return;
    let f = 0;
    if (!this.onGround && !this.climbing) f = 4;
    else if (Math.abs(this.vx) > 1 || this.climbing) f = (this.anim | 0) % 4;
    const dir = this.wall || this.dir;
    g.save();
    g.translate(Math.round(this.cx - dir * this.kick), Math.round(this.y + this.h));
    g.scale(dir, 1);
    g.drawImage(Sprites.man(this.hero, f), -12, -21);
    if (this.knifeT > 0.1) { g.fillStyle = '#eef6ff'; g.fillRect(8, -13, 9, 2); g.fillRect(13, -16, 3, 8); }
    g.restore();
    // نشانگر بالای سر بازیکن
    g.fillStyle = '#ffe14a';
    const x = Math.round(this.cx), y = Math.round(this.y) - 9;
    g.fillRect(x - 3, y, 7, 2); g.fillRect(x - 1, y + 2, 3, 2);
  }
}
