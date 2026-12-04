'use strict';
/* قهرمان‌ها: هر کدام سلاح، لگد، مهارت ویژه و ویژگی خودش را دارد.
   recoil = سرعت پرتاب به عقب با هر شلیک، kick = عقب‌رفتن تصویر سلاح */
/* هر کاراکتر، کاراکتر واقعی خودش در Broforce است: همان سلاح و همان مهارت ویژه.
   w = نوع شلیک، special = بمب/مهارت ویژه */
const HEROES = {
  raad:   { name: 'رامبور',   gun: 'مسلسل M60',        w: 'mg',      trait: 'آتش بی‌امان',      sp: 'نارنجک',        rate: 0.09, special: 'grenade',  ammo: 3, speed: 156, recoil: 26,  kick: 3, shake: 1.2 },
  kooh:   { name: 'بروماندو', gun: 'راکت‌انداز',       w: 'rocket',  trait: 'ضربهٔ سنگین',      sp: 'نارنجک',        rate: 0.9,  special: 'grenade',  ammo: 2, speed: 132, recoil: 230, kick: 9, shake: 4 },
  shoale: { name: 'برو مکس',  gun: 'ساچمه‌ای',         w: 'shotgun', trait: 'شلیک پهن',        sp: 'کوکتل مولوتوف', rate: 0.55, special: 'firebomb', ammo: 3, speed: 148, recoil: 170, kick: 7, shake: 4 },
  tir:    { name: 'برو هارد', gun: 'کلت',              w: 'pistol',  trait: 'سریع و سبک',      sp: 'نارنجک',        rate: 0.16, special: 'grenade',  ammo: 4, speed: 154, recoil: 12,  kick: 2, shake: 0.8 },
  sayeh:  { name: 'اسنیک براسکین', gun: 'کلت بی‌صدا',  w: 'pistol',  trait: 'بی‌صدا',          sp: 'موشک هدایت‌شو', rate: 0.22, special: 'missile',  ammo: 2, speed: 168, recoil: 10,  kick: 2, shake: 0.5 },
  oghab:  { name: 'سرهنگ برادوک', gun: 'تفنگ تهاجمی', w: 'rifle',   trait: 'دقت بالا',        sp: 'نارنجک',        rate: 0.3,  special: 'grenade',  ammo: 3, speed: 140, recoil: 40,  kick: 4, shake: 1.6 },
  nila:   { name: 'الن ریپ‌برو', gun: 'شعله‌افکن',     w: 'flame',   trait: 'آتش‌زا',          sp: 'نارنجک',        rate: 0.04, special: 'grenade',  ammo: 3, speed: 150, recoil: 5,   kick: 1, shake: 0.4 },
  poolad: { name: 'بروبوکاپ', gun: 'کلت خودکار',       w: 'burst',   trait: 'زره‌پوش',         sp: 'نارنجک',        rate: 0.12, special: 'grenade',  ammo: 3, speed: 138, recoil: 20,  kick: 3, shake: 1 },
  meh:    { name: 'د برود',   gun: 'دو کلت',           w: 'dual',    trait: 'کند کردن زمان',   sp: 'کند کردن زمان', rate: 0.09, special: 'slow',     ammo: 2, speed: 164, recoil: 8,   kick: 3, shake: 0.8 },
  azar:   { name: 'برودیتور', gun: 'مینی‌گان',         w: 'minigun', trait: 'گلولهٔ پیوسته',   sp: 'نارنجک',        rate: 0.05, special: 'grenade',  ammo: 3, speed: 128, recoil: 8,   kick: 2, shake: 1 },
  hunter: { name: 'برولندر',  gun: 'شمشیر',            w: 'sword',   trait: 'ضربهٔ برنده',     sp: 'صاعقه',         rate: 0.3,  special: 'shock',    ammo: 3, speed: 162, recoil: 0,   kick: 0, shake: 0.6 },
  ahangar:{ name: 'بروشت',    gun: 'ساطور',            w: 'machete', trait: 'ضربهٔ تیغه',      sp: 'نارنجک',        rate: 0.26, special: 'grenade',  ammo: 3, speed: 158, recoil: 0,   kick: 1, shake: 0.8 },
  jasem:  { name: 'بی‌ای بروراکوس', gun: 'ساچمه‌ای',  w: 'shotgun', trait: 'قدرت بدنی',       sp: 'دینامیت',       rate: 0.6,  special: 'dynamite', ammo: 3, speed: 130, recoil: 180, kick: 7, shake: 4 },
  ismail: { name: 'د بروفشنال', gun: 'تک‌تیرانداز',   w: 'sniper',  trait: 'تیر نفوذی',       sp: 'نارنجک',        rate: 0.75, special: 'grenade',  ammo: 3, speed: 146, recoil: 60,  kick: 8, shake: 3 },
  giso:   { name: 'دابل برو سِوِن', gun: 'کلت با صداگیر', w: 'pistol', trait: 'دقیق',         sp: 'موشک هدایت‌شو', rate: 0.2,  special: 'missile',  ammo: 2, speed: 160, recoil: 12,  kick: 2, shake: 0.6 },
  asman:  { name: 'برونان',   gun: 'شمشیر دو دست',     w: 'sword',   trait: 'ضربهٔ وحشی',      sp: 'موج ضربه',      rate: 0.34, special: 'shock',    ammo: 3, speed: 150, recoil: 0,   kick: 0, shake: 0.6 },
};

const game_spearOut = () => !!(window.__game && window.__game.spear);
const poseOf = (b, anim, climbing, wall, landT) => {
  if (climbing) return 'climb' + ((anim | 0) % 2);
  if (wall) return 'wall';
  if (!b.onGround) return b.vy < 0 ? 'jump' : 'fall';
  if (landT > 0) return 'land';
  if (Math.abs(b.vx) > 8) return 'run' + ((anim | 0) % 4);
  return 'idle' + ((performance.now() / 420 | 0) % 2);
};

class Player extends Body {
  constructor(x, floor, hero) {
    super(x - 5.5, floor - 20, 11, 20);
    Object.assign(this, { dir: 1, cool: 0, knifeT: 0, slashT: 0, anim: 0, coyote: 0, buffer: 0, climbing: false, wall: 0, invul: 1.6,
      kick: 0, push: 0, landT: 0, spin: 0, jumps: 0, dashT: 0, flip: 0, fuel: 1.6, shieldT: 0, cloakT: 0, side: 0 });
    this.setHero(hero);
  }
  setHero(h) {
    const H = HEROES[h];
    this.hero = h; this.ammo = H.ammo; this.fuel = 1.6;
    Object.assign(this, { hp: H.hp || 1, energy: 100, mag: H.mag || 0, reload: 0, knives: H.knives || 0, cd: {}, charge: 0, combo: 0, comboT: 0,
      shieldT: 0, shieldHits: 0, cloakT: 0, huntT: 0, powerT: 0, mintT: 0, senseT: 0, focusT: 0, focusTick: 0, rollT: 0, rollDir: 1, slideT: 0,
      parryT: 0, counterT: 0, rushT: 0, fireRush: false, hover: false, plunge: false, chain: null, swing: null, beam: null, flying: 0, beamTick: 0,
      potions: { anar: 1, zaferan: 1, nana: 1 } });
  }
  hurt(game) {
    if (this.dead || this.invul > 0 || this.dashT > 0) return;
    if (this.shieldT > 0) {
      if (this.shieldHits > 0 && --this.shieldHits === 0) { this.shieldT = 0; this.invul = 0.6; Act.wave(game, this.cx, this.cy, 50, 4, 200); }   // شکستن سپر
      else if (this.shieldHits > 0) this.invul = 0.2;
      return;
    }
    if (this.hp > 1) { this.hp--; this.invul = 1.1; game.blood(this.cx, this.cy, -this.dir, 6); game.shake(4); Sound.play('hit'); return; }
    this.die(game);
  }
  die(game) {
    if (this.dead) return;
    this.dead = true; game.gib(this, this.hero, -this.dir); game.gore(this.cx, this.cy, 0); Sound.play('die'); game.playerDied();
  }
  update(dt, game) {
    if (this.dead) return;
    const I = Input.state, P = Input.pressed, w = game.world, H = HEROES[this.hero];
    for (const k of ['invul', 'cool', 'knifeT', 'slashT', 'landT', 'dashT', 'flip', 'shieldT', 'cloakT']) this[k] -= dt;
    this.kick = Math.max(0, this.kick - dt * 40);
    for (const k of ['huntT', 'powerT', 'mintT', 'senseT', 'focusT', 'rollT', 'slideT', 'parryT', 'counterT', 'rushT', 'flying']) this[k] -= dt;
    for (const k in this.cd) this.cd[k] -= dt;
    if (this.swing && (this.swing.t -= dt) <= 0) this.swing = null;
    if (H.energy) this.energy = Math.min(100, this.energy + (this.flying > 0 ? 0 : this.onGround ? 18 : 7) * dt);
    const kit = H.kit ? KITS[this.hero] : null;
    this.push *= Math.max(0, 1 - dt * 9);
    const move = (I.right ? 1 : 0) - (I.left ? 1 : 0);
    if (move) this.dir = move;

    const onLadder = w.ladderAt(this.cx, this.cy) || w.ladderAt(this.cx, this.y + this.h - 1);
    const ladderBelow = w.ladderAt(this.cx, this.y + this.h + 2);
    if ((I.up && onLadder) || (I.down && ladderBelow)) this.climbing = true;
    if (!onLadder && !ladderBelow) this.climbing = false;

    this.vx = move * H.speed + this.push;
    if (this.onGround) { this.coyote = 0.09; this.jumps = 0; } else this.coyote -= dt;
    if (P.jump) this.buffer = 0.12; else this.buffer -= dt;

    const wasWall = this.wall;
    this.wall = 0;
    if (!this.onGround && !this.climbing && move && w.rectSolid(this.x + move, this.y + 2, this.w, this.h - 6)) this.wall = move;

    // رسیدن به لبه هنگام بالا رفتن از دیوار: خودش را بالا می‌کشد
    if (wasWall && !this.wall && move === wasWall && !this.onGround && !this.climbing && this.vy < 0) {
      this.vy = -250; game.dust(this.cx + move * 5, this.y + this.h, 3);
    }

    if (this.climbing) {
      this.vy = ((I.down ? 1 : 0) - (I.up ? 1 : 0)) * 100;
      if (!move) this.x += clamp((Math.floor(this.cx / D.TILE) + 0.5) * D.TILE - this.cx, -60 * dt, 60 * dt);
      if (this.buffer > 0) { this.climbing = false; this.vy = -360; this.buffer = 0; Sound.play('jump'); }
    } else {
      this.fall(dt);
      if (this.wall) {
        if (I.jump || I.up) this.vy = -135;
        else this.vy = Math.min(this.vy, 45);
        if (Math.random() < 0.15) game.dust(this.cx + this.wall * 6, this.y + this.h, 1);
      } else if (this.buffer > 0 && this.coyote > 0) {
        this.vy = -432; this.coyote = 0; this.buffer = 0; this.jumps = 1; Sound.play('jump'); game.dust(this.cx, this.y + this.h, 5);
      }
      if (!I.jump && this.vy < -165 && !this.wall) this.vy = -165;
    }
    if (kit && kit.move) kit.move(this, game, dt);
    if (this.dashT > 0) {
      this.vx = this.dir * 380; this.vy = 0;
      if (this.hero === 'sayeh') this.slash(game, 6); game.particle(this.cx - this.dir * 8, this.cy + rand(-8, 8), 0, 0, '#17b3a4', 0.2, 4, 0);
    }
    const wasAir = !this.onGround, fallV = this.vy, wasClimbing = this.climbing;
    this.move(w, dt);
    if (wasAir && this.onGround && fallV > 230) { this.landT = 0.1; game.dust(this.cx, this.y + this.h, 7); if (fallV > 400) game.shake(3); }
    if (wasClimbing && this.onGround && I.down && !ladderBelow) this.climbing = false;
    this.anim += (this.climbing ? Math.abs(this.vy) * 0.08 : Math.abs(this.vx) * 0.098) * dt;
    if (this.onGround && move && (this.anim | 0) % 2 === 0 && Math.random() < 0.2) game.dust(this.cx - this.dir * 5, this.y + this.h, 1);

    if (kit) kit.act(this, game, dt);
    else {
      if (I.fire && this.cool <= 0) this.shoot(game, H);
      if (P.special) this.useSpecial(game, H);
      if (P.knife && this.knifeT <= 0) this.knife(game);
    }

    this.x = clamp(this.x, 0, w.w * D.TILE - this.w);
    if (this.y < -6) { this.y = -6; this.vy = Math.max(this.vy, 0); }     // سقف آسمان
    if (this.y > w.h * D.TILE + 20) { this.invul = 0; this.dashT = 0; this.die(game); }
  }

  shoot(game, H) {
    this.cool = H.rate; this.kick = H.kick;
    const d = this.dir, y = this.y + 11, x = this.cx + d * 13;
    this.push = -d * H.recoil;
    if (!this.onGround && !this.climbing && H.recoil > 100) this.vy = Math.min(this.vy, 0) - 35;   // لگد در هوا
    if (H.shake) game.shake(H.shake);
    const add = b => game.bullets.push(b);
    const sx = game.world.solidAt(x, y) ? this.cx + d * 4 : x;
    const flash = (len, size) => { if (!game.world.solidAt(this.cx + d * 8, y)) game.muzzle(this.cx + d * len, y, d, size); };
    switch (H.w) {
      case 'rocket':                                  // راکت‌انداز
        add(new Bullet(sx, y - 4, d * 360, 0, { kind: 'rocket', life: 1.4 })); flash(30, 12);
        for (let i = 0; i < 14; i++) game.particle(this.cx - d * 16, y - 4, -d * rand(60, 190), rand(-35, 35), pick(['#ffd24a', '#ff7a1e', '#bbb', '#888']), rand(0.15, 0.4), rand(2, 5), 0);
        Sound.play('rocket'); break;
      case 'shotgun':                                 // ساچمه‌ای
        for (let i = -3; i <= 3; i++) add(new Bullet(sx, y, d * rand(420, 560), i * 52, { life: 0.23, dig: 1.5 }));
        flash(27, 13); game.shell(this.cx, y - 2, d); game.smoke(this.cx + d * 24, y, 6); Sound.play('shotgun'); break;
      case 'flame':                                   // شعله‌افکن
        add(new Bullet(sx, y, d * rand(200, 270), rand(-38, 38), { kind: 'flame', life: 0.45 })); Sound.play('flame'); break;
      case 'sword':                                   // شمشیر
        this.slashT = 0.18; this.slash(game, 4); Sound.play('knife'); break;
      case 'machete':                                 // ساطور
        this.slashT = 0.18; this.slash(game, 3.5); Sound.play('knife'); break;
      case 'sniper':                                  // تک‌تیرانداز
        add(new Bullet(sx, y, d * 900, 0, { dmg: 5, dig: 4, pierce: 3, life: 0.9 })); flash(32, 9); game.shell(this.cx, y - 2, d); Sound.play('shotgun'); break;
      case 'dual':                                    // دو کلت
        this.side ^= 1;
        add(new Bullet(sx, y - 1 + this.side * 4, d * 600, rand(-14, 14), { dmg: 2 })); flash(22, 6); game.shell(this.cx + d * 4, y - 2, d); Sound.play('shoot'); break;
      case 'minigun':                                 // مینی‌گان
        add(new Bullet(sx, y + rand(-2, 2), d * 640, rand(-42, 42))); flash(26, 7); game.shell(this.cx + d * 6, y - 2, d); Sound.play('shoot'); break;
      case 'burst':                                   // کلت خودکار
        add(new Bullet(sx, y, d * 620, rand(-8, 8), { dmg: 2 })); flash(24, 7); game.shell(this.cx + d * 4, y - 2, d); Sound.play('shoot'); break;
      case 'rifle':                                   // تفنگ تهاجمی
        add(new Bullet(sx, y, d * 720, rand(-6, 6), { dmg: 2, dig: 1.2, pierce: 1, life: 0.7 })); flash(28, 8); game.shell(this.cx, y - 2, d); Sound.play('shoot'); break;
      case 'pistol':                                  // کلت
        add(new Bullet(sx, y, d * 700, 0, { dmg: 2, life: 0.7 })); flash(20, 6); game.shell(this.cx + d * 4, y - 2, d); Sound.play('shoot'); break;
      default:                                        // مسلسل
        add(new Bullet(sx, y + rand(-1.5, 1.5), d * 580, rand(-20, 20))); flash(27, 7); game.shell(this.cx + d * 6, y - 2, d); Sound.play('shoot');
    }
  }
  // ضربهٔ شمشیر: دشمن، اشیا، گلولهٔ دشمن و زمین
  slash(game, dmg) {
    const d = this.dir, box = { x: d > 0 ? this.cx : this.cx - 28, y: this.y - 4, w: 28, h: this.h + 6 };
    for (const e of game.enemies) if (!e.dead && overlap(box, e)) e.hurt(dmg, d, game);
    for (const o of game.props) if (!o.dead && o.shootable && overlap(box, o)) o.hit(1, game);
    for (const b of game.bullets) if (!b.friendly && overlap(box, { x: b.x - 2, y: b.y - 2, w: 4, h: 4 })) { b.friendly = true; b.vx = -b.vx * 1.4; b.vy *= -1; Sound.play('hit'); }
    game.burstCorpses(box, d);
    const tx = Math.floor((this.cx + d * 12) / D.TILE);
    for (const yy of [this.y + 3, this.y + this.h - 3]) game.world.damage(tx, Math.floor(yy / D.TILE), 1, game);
  }
  useSpecial(game, H) {
    if (this.ammo <= 0) return;
    this.ammo--;
    if (H.special === 'missile') {                    // موشک هدایت‌شو
      const t = Act.targets(game, this, 340, 1)[0];
      game.bullets.push(new Bullet(this.cx + this.dir * 12, this.cy - 3, this.dir * 260, -70, { kind: 'rocket', homing: t || null, life: 2.4, dmg: 10 }));
      Sound.play('rocket');
      return;
    }
    if (H.special === 'airstrike') game.airstrike(this.cx + this.dir * 90);
    else if (H.special === 'slow') { game.slowT = 4; Sound.play('hiss'); game.say('زمان کند شد', 1.2); }
    else if (H.special === 'shield') { this.shieldT = 4.5; Sound.play('flag'); }
    else if (H.special === 'cloak') { this.cloakT = 5; Sound.play('hiss'); game.smoke(this.cx, this.cy, 10); }
    else if (H.special === 'shock') game.shockwave(this.cx, this.cy);
    else if (H.special === 'dash') { this.dashT = 0.28; this.slashT = 0.28; this.climbing = false; Sound.play('rocket'); }
    else { game.grenades.push(new Grenade(this.cx - 3 + this.dir * 5, this.y + 2, this.dir, H.special)); this.knifeT = 0.2; this.throwing = true; Sound.play('knife'); }
  }
  knife(game) {
    this.knifeT = 0.26; this.throwing = false; Sound.play('knife');
    const strong = this.hero === 'kooh';
    const box = { x: this.dir > 0 ? this.x + this.w : this.x - 17, y: this.y, w: 17, h: this.h };
    for (const e of game.enemies) if (!e.dead && overlap(box, e)) { e.hurt(strong ? 8 : 3, this.dir, game); game.shake(2); }
    for (const o of game.props) if (!o.dead && o.shootable && overlap(box, o)) {
      if (o.kind === 'propane') o.push(this.dir, game); else o.hit(1, game);      // لگد به کپسول
    }
    game.burstCorpses(box, this.dir);
    const w = game.world, dmg = strong ? 3 : 1;
    if (Input.state.down) w.damage(Math.floor(this.cx / D.TILE), Math.floor((this.y + this.h + 4) / D.TILE), dmg, game);
    else {
      const tx = Math.floor((this.cx + this.dir * 12) / D.TILE);
      w.damage(tx, Math.floor((this.y + 4) / D.TILE), dmg, game);
      w.damage(tx, Math.floor((this.y + this.h - 2) / D.TILE), dmg, game);
    }
    if (strong) game.shake(3);
  }

  draw(g) {
    if (this.dead || (this.invul > 0 && (this.invul * 14 | 0) % 2)) return;
    const dir = this.wall || this.dir;
    if (this.shieldT > 0) {
      g.strokeStyle = this.shieldT > 1 || (this.shieldT * 10 | 0) % 2 ? '#6ad4ff' : '#fff'; g.lineWidth = 2;
      g.beginPath(); g.arc(this.cx, this.cy - 3, 19, 0, 6.3); g.stroke();
    }
    if (this.hero === 'shoale' && this.fuel < 1.6) {
      g.fillStyle = '#000'; g.fillRect(this.cx - 10, this.y + this.h + 3, 20, 3);
      g.fillStyle = '#ffb020'; g.fillRect(this.cx - 10, this.y + this.h + 3, 20 * Math.max(0, this.fuel / 1.6), 3);
    }
    const pose = poseOf(this, this.anim, this.climbing, this.wall, this.landT);
    g.save();
    if (this.cloakT > 0) g.globalAlpha = 0.3;
    g.translate(Math.round(this.cx), Math.round(this.y + this.h));
    g.scale(dir, 1);
    // کشیدگی هنگام پرش و پهن‌شدن هنگام فرود
    if (this.slideT > 0) { g.translate(-4, 0); g.rotate(-0.75); }
    else if (this.flip > 0) { g.translate(0, -12); g.rotate((1 - this.flip / 0.35) * Math.PI * 2); g.translate(0, 12); }
    else if (!this.onGround && !this.climbing && this.vy < -150) g.scale(0.92, 1.1);
    else if (this.landT > 0) g.scale(1.12, 0.9);
    // لگد: تنه کمی به عقب خم می‌شود
    if (this.kick > 2) { g.translate(-this.kick * 0.35, 0); g.rotate(-this.kick * 0.016); }
    g.drawImage(Sprites.man(this.hero, pose), -18, -33);

    const bob = pose === 'land' ? 3 : (pose === 'run1' || pose === 'run3' || pose === 'idle1') ? 1 : 0;
    g.translate(-3, -15 + bob);                    // شانه
    g.scale(0.82, 0.82);
    if (this.knifeT > 0) {
      const t = 1 - this.knifeT / 0.26;            // ۰ تا ۱: عقب‌بردن، ضربه، برگشت
      const a = t < 0.25 ? -2.2 * (t / 0.25) : t < 0.6 ? -2.2 + 3.1 * ((t - 0.25) / 0.35) : 0.9 * (1 - (t - 0.6) / 0.4);
      if (!this.throwing && t > 0.25 && t < 0.7) {
        g.strokeStyle = 'rgba(230,244,255,.85)'; g.lineWidth = 3;
        g.beginPath(); g.arc(2, 0, 17, -1.3, a + 0.2); g.stroke();
      }
      g.rotate(a);
      g.drawImage(Sprites.arm('hostage'), -8, -8);
      if (!this.throwing) { g.rotate(-0.1); g.drawImage(Sprites.knife(), 0, 5); }
    } else if (this.slashT > 0) {
      const a = -2 + 3 * (1 - Math.max(0, this.slashT) / 0.18);
      g.strokeStyle = 'rgba(160,255,240,.85)'; g.lineWidth = 4;
      g.beginPath(); g.arc(2, 0, 26, -1.8, Math.min(a, 1.1)); g.stroke();
      g.rotate(Math.min(a, 1));
      g.drawImage(Sprites.arm(this.hero), -8, -11);
    } else {
      const climbRaise = this.climbing ? -1.2 + ((this.anim | 0) % 2) * 0.4 : 0;
      g.rotate(climbRaise - this.kick * 0.03);
      const empty = this.climbing || (this.hero === 'hunter' && game_spearOut());
      g.drawImage(Sprites.arm(empty ? 'hostage' : this.hero), -8 - this.kick, -8);
    }
    g.restore();
    if (this.swing) {                                  // رد ضربه
      const s = this.swing, k = 1 - s.t / s.dur;
      g.save(); g.translate(this.cx, this.cy - 2); g.scale(this.dir, 1); g.rotate(s.a);
      g.strokeStyle = s.color; g.globalAlpha = 0.9 - k * 0.5; g.lineWidth = 4;
      g.beginPath(); g.arc(0, 0, s.r, -1.4, -1.4 + 2.8 * Math.min(1, k * 1.6)); g.stroke(); g.restore();
    }
    if (this.beam) for (const off of [0, 3]) for (const [c, wd] of [['rgba(255,70,20,.8)', 2.5], ['#fff0c0', 1]]) {
      g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); g.moveTo(this.beam.x, this.beam.y + off); g.lineTo(this.beam.tx, this.beam.ty + off); g.stroke();
    }
    if (this.charge >= 0.28) { g.fillStyle = (this.charge * 12 | 0) % 2 ? '#fff' : '#ffb020'; g.fillRect(this.cx - 6, this.y + this.h + 3, 12, 2); }
    if (HEROES[this.hero].energy) {
      g.fillStyle = '#000'; g.fillRect(this.cx - 10, this.y + this.h + 3, 20, 3);
      g.fillStyle = '#7fe0ff'; g.fillRect(this.cx - 10, this.y + this.h + 3, 20 * Math.max(0, this.energy) / 100, 3);
    }
    g.fillStyle = '#ffe14a';
    const x = Math.round(this.cx), y = Math.round(this.y) - 18;
    g.fillRect(x - 3, y, 7, 2); g.fillRect(x - 1, y + 2, 3, 2);
  }
}
