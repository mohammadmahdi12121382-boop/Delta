'use strict';
/* قهرمان‌های چندقابلیتی (طرح‌های سازندهٔ بازی). هر کیت:
   move: تغییر حرکت قبل از فیزیک   act: دکمه‌ها بعد از فیزیک   labels: نام دکمه‌ها */
Object.assign(HEROES, {
  hunter:  { name: 'جنگجوی سایه', gun: 'نیزهٔ دوسر', trait: 'پرتاب و بازگشت', sp: 'حالت شکار', speed: 160, ammo: 0, hp: 1, kit: true, labels: { s1: 'جهش', s2: 'ابزار' } },
  ahangar: { name: 'ترمیناتور', gun: 'پرتو کف دست‌ها', trait: 'زره و پرواز', sp: 'موشک شانه', speed: 122, ammo: 0, hp: 3, kit: true, energy: true, labels: { s1: 'سپر' } },
  jasem:   { name: 'جاسم', gun: 'دو تپانچه', trait: 'دقیق و سریع', sp: 'تمرکز', speed: 164, ammo: 0, hp: 1, kit: true, mag: 14, labels: { s1: 'جاخالی' } },
  ismail:  { name: 'اسماعیل', gun: 'داس و قداره', trait: 'چابک و بی‌صدا', sp: 'شکار زنجیره‌ای', speed: 170, ammo: 0, hp: 1, kit: true, knives: 8, labels: { s1: 'سُر', s2: 'خنجر' } },
  giso:    { name: 'گیسو', gun: 'قداره و گرز', trait: 'سپر و شربت', sp: 'نَفَس پهلوان', speed: 138, ammo: 0, hp: 3, kit: true, labels: { s1: 'سپر', s2: 'شربت' } },
  asman:   { name: 'هوملندر', gun: 'لیزر چشم', trait: 'ابرانسان', sp: 'هجوم آتشین', speed: 134, ammo: 0, hp: 4, kit: true, labels: { s1: 'هجوم', s2: 'دید' } },
});

const Act = {
  // جهت حمله در چهار طرف
  aim(p) {
    const I = Input.state;
    if (I.up) return { x: 0, y: -1 };
    if (I.down && !p.onGround) return { x: 0, y: 1 };
    return { x: p.dir, y: 0 };
  },
  box(p, a, len, wide = 24) {
    if (a.x) {                                          // ضربهٔ افقی زمینِ زیر پا را نمی‌کند
      const y = p.cy - wide / 2;
      return { x: a.x > 0 ? p.cx : p.cx - len, y, w: len, h: Math.min(wide, p.y + p.h - y) };
    }
    return { x: p.cx - wide / 2, y: a.y > 0 ? p.cy : p.cy - len, w: wide, h: len };
  },
  mult(p) { return (p.huntT > 0 || p.powerT > 0 ? 2 : 1); },
  strike(game, box, dmg, dir, knock = 0, dig = 0) {
    let hits = 0;
    for (const e of game.enemies) if (!e.dead && overlap(box, e)) { e.hurt(dmg, dir, game); e.knock = dir * knock; hits++; }
    for (const o of game.props) if (!o.dead && o.shootable && overlap(box, o)) { if (o.kind === 'propane' && knock) o.push(dir, game); else o.hit(1, game); }
    game.burstCorpses(box, dir);
    if (dig) {
      const T_ = D.TILE;
      for (let ty = Math.floor(box.y / T_); ty <= Math.floor((box.y + box.h - 3) / T_); ty++)
        for (let tx = Math.floor(box.x / T_); tx <= Math.floor((box.x + box.w - 3) / T_); tx++) game.world.damage(tx, ty, dig, game);
    }
    if (hits) { game.shake(2); game.freeze = Math.max(game.freeze, 0.03); }
    return hits;
  },
  wave(game, x, y, r, dmg, knock, color = 'ring') {
    game.particles.push({ ring: true, x, y, r, life: 0.28, max: 0.28 });
    game.shake(5); Sound.play('boom');
    for (const e of game.enemies) if (!e.dead && Math.hypot(e.cx - x, e.cy - y) < r) { const d = sign(e.cx - x) || 1; e.hurt(dmg, d, game); e.knock = d * knock; if (e.vy !== undefined) e.vy = -220; }
    for (const o of game.props) if (!o.dead && o.shootable && Math.hypot(o.cx - x, o.cy - y) < r * 0.7) o.hit(3, game);
    game.burstCorpses({ x: x - r, y: y - r / 2, w: r * 2, h: r }, 1);
    game.dust(x, y + 8, 14);
  },
  swing(p, a, r, color, dur = 0.16) { p.swing = { t: dur, dur, r, color, a: Math.atan2(a.y, a.x * p.dir) }; },
  targets(game, p, range, max) {
    return game.enemies.filter(e => !e.dead && (e !== game.boss || e.active) && Math.hypot(e.cx - p.cx, e.cy - p.cy) < range)
      .sort((u, v) => Math.hypot(u.cx - p.cx, u.cy - p.cy) - Math.hypot(v.cx - p.cx, v.cy - p.cy)).slice(0, max);
  },
  ready(p, key) { return !(p.cd[key] > 0); },
};

const KITS = {
  /* ───── جنگجوی سایه ───── */
  hunter: {
    move(p) { if (p.huntT > 0) p.vx *= 1.35; },
    act(p, game, dt) {
      const I = Input.state, P = Input.pressed, a = Act.aim(p), m = Act.mult(p);
      if (I.fire && !game.spear) p.charge += dt;
      else if (p.charge > 0) {
        p.cloakT = 0;
        if (p.charge >= 0.28) { game.spear = { x: p.cx, y: p.cy - 2, vx: a.x * 460, vy: a.y * 460, t: 0, back: false, hit: new Set(), dmg: 5 * m }; Sound.play('rocket'); }
        else { Act.strike(game, Act.box(p, a, 34, 20), 4 * m, p.dir, 90, 1); Act.swing(p, a, 30, '#d8fff4'); Sound.play('knife'); }
        p.charge = 0;
      }
      if (P.knife) {
        if (I.down && p.onGround && Act.ready(p, 'wave')) { p.cd.wave = 3; Act.wave(game, p.cx, p.cy, 72, 3 * m, 260); }
        else p.knife(game);
      }
      if (P.s1 && Act.ready(p, 'dash')) { p.cd.dash = 1.1; p.dashT = 0.17; Sound.play('rocket'); }
      if (P.s2) {
        if (I.up) { if (Act.ready(p, 'cloak')) { p.cd.cloak = 15; p.cloakT = 4; Sound.play('hiss'); game.smoke(p.cx, p.cy, 10); } }
        else if (Act.ready(p, 'mine')) { p.cd.mine = 15; game.mines.push({ x: p.cx, y: p.y + p.h - 3, t: 0 }); Sound.play('hit'); }
      }
      if (P.special && Act.ready(p, 'special')) { p.cd.special = 15; p.huntT = 6; Sound.play('alert'); game.say('حالت شکار', 1.2); }
    },
  },

  /* ───── ترمیناتور ───── */
  ahangar: {
    move(p, game, dt) {
      const I = Input.state;
      if (I.jump && !p.onGround && !p.wall && p.energy > 1 && p.vy > -150) {
        p.energy -= 24 * dt; p.vy = Math.max(-150, p.vy - 2500 * dt); p.flying = 0.1;
        game.smoke(p.cx - p.dir * 9, p.y + 4, 1);
        if (Math.random() < 0.1) Sound.play('flame');
      }
      if (I.down && !p.onGround && !I.fire) p.vy = Math.max(p.vy, 340);       // فرود سریع
    },
    act(p, game) {
      const I = Input.state, P = Input.pressed, a = Act.aim(p), w = game.world;
      if (I.fire && p.cool <= 0) {
        p.cool = 0.15; p.kick = 3;
        for (const off of [-2.6, 2.6]) {                // پرتو از هر دو کف دست، بدون تفنگ
          game.bullets.push(new Bullet(p.cx + a.x * 19, p.cy - 4 + a.y * 12 + off, a.x * 520 + rand(-8, 8), a.y * 520 + off * 12 + rand(-6, 6), { kind: 'repulsor', dmg: 2, pierce: 2, dig: 0.5, life: 0.7 }));
        }
        game.muzzle(p.cx + a.x * 21, p.cy - 4 + a.y * 17, p.dir, 6, '#7fe0ff');   // جرقهٔ آبی، نه آتش تفنگ
        game.particle(p.cx - a.x * 5, p.cy - 3, 0, 0, '#bff6ff', 0.12, 4, 0);
        game.shake(1); Sound.play('shoot');
      }
      if (P.knife) {                                   // پتک پیستونی
        const box = Act.box(p, a, 26, 26);
        Act.strike(game, box, 9 * Act.mult(p), p.dir, 320, 3); Act.swing(p, a, 24, '#ffd9a0'); game.shake(4); Sound.play('shotgun');
        if (I.down) Act.wave(game, p.cx, p.y + p.h, 64, 3, 240);
      }
      if (P.s1 && Act.ready(p, 'shield') && p.energy >= 35) { p.cd.shield = 8; p.energy -= 35; p.shieldT = 3; Sound.play('flag'); }
      if (P.special && Act.ready(p, 'special') && p.energy >= 45) {
        const list = Act.targets(game, p, 280, 5);
        p.cd.special = 6; p.energy -= 45;
        for (let i = 0; i < 5; i++) game.bullets.push(new Bullet(p.cx, p.y, (i - 2) * 70, -230, { kind: 'rocket', homing: list.length ? list[i % list.length] : null, life: 2, dmg: 10 }));
        Sound.play('rocket');
      }
    },
  },

  /* ───── جاسم ───── */
  jasem: {
    move(p) { if (p.rollT > 0) { p.vx = p.rollDir * 330; } },
    act(p, game, dt) {
      const I = Input.state, P = Input.pressed, a = Act.aim(p);
      const shot = (ax, ay, last) => {
        for (const off of [-2.5, 2.5]) game.bullets.push(new Bullet(p.cx + ax * 12, p.cy + off, ax * 620, ay * 620, { dmg: last ? 6 : 1, dig: 0, life: 0.6, pierce: last ? 2 : undefined }));
        game.muzzle(p.cx + ax * 21, p.cy + ay * 18, p.dir, last ? 11 : 6); game.shell(p.cx, p.cy - 4, p.dir); Sound.play(last ? 'shotgun' : 'shoot');
      };
      if (p.reload > 0) { p.reload -= dt; if (p.reload <= 0) p.mag = HEROES.jasem.mag; }
      else if (I.fire && p.cool <= 0 && p.mag > 0) {
        p.cool = 0.12; p.kick = 3; p.mag--; shot(a.x, a.y, p.mag === 0); game.shake(1);
        if (p.mag === 0) p.reload = 1.2;
      }
      if (p.focusT > 0) {                              // تمرکز: قفل و شلیک پشت سر هم
        p.focusTick -= dt;
        if (p.focusTick <= 0) {
          p.focusTick = 0.16;
          const e = Act.targets(game, p, 230, 1)[0];
          if (e) { p.dir = sign(e.cx - p.cx) || p.dir; e.hurt(2, p.dir, game); game.bolts.push({ points: [[p.cx, p.cy - 2], [e.cx, e.cy]], life: 0.07, color: '#ffd84a' }); game.muzzle(p.cx + p.dir * 18, p.cy, p.dir, 7); Sound.play('shoot'); }
        }
      }
      if (P.knife) {                                   // قبضه + ضربهٔ تمام‌کننده
        const box = Act.box(p, { x: p.dir, y: 0 }, 20, 22);
        const weak = game.enemies.some(e => !e.dead && e.hp <= 6 && overlap(box, e));
        Act.strike(game, box, weak ? 8 : 3, p.dir, 160); p.knifeT = 0.26; p.throwing = true; Sound.play('knife');
      }
      if (P.s1 && Act.ready(p, 'roll')) {
        p.cd.roll = 0.8; p.rollDir = I.left ? -1 : I.right ? 1 : p.dir; p.rollT = 0.24; p.flip = 0.24; p.invul = Math.max(p.invul, 0.28); p.cool = 0; game.dust(p.cx, p.y + p.h, 6);
      }
      if (P.special && Act.ready(p, 'special')) { p.cd.special = 14; p.focusT = 3.5; game.slowT = 3.5; p.focusTick = 0.2; p.mag = HEROES.jasem.mag; p.reload = 0; Sound.play('hiss'); }
    },
  },

  /* ───── اسماعیل ───── */
  ismail: {
    move(p, game) {
      if (p.rollT > 0) p.vx = p.rollDir * 300;
      if (Act.targets(game, p, 90, 1).length) p.vx *= 1.2;          // نزدیک دشمن تندتر
      if (p.plunge) p.vy = 480;
    },
    act(p, game, dt) {
      const I = Input.state, P = Input.pressed, a = Act.aim(p);
      if (p.plunge && p.onGround) { p.plunge = false; Act.wave(game, p.cx, p.y + p.h, 46, 6, 200); }
      if (p.rollT > 0) Act.strike(game, { x: p.x - 4, y: p.y + p.h - 12, w: p.w + 8, h: 12 }, 3, p.rollDir, 200);
      if (p.chain) {
        const c = p.chain;
        c.t -= dt; p.invul = Math.max(p.invul, 0.3); p.vy = 0;
        if (c.t <= 0) {
          const e = c.list.shift();
          if (e && !e.dead) {
            const side = sign(e.cx - p.cx) || p.dir, nx = e.cx - side * 12 - p.w / 2, ny = e.y + e.h - p.h;
            game.bolts.push({ points: [[p.cx, p.cy], [e.cx, e.cy]], life: 0.14, color: '#7dff9a' });
            if (!game.world.rectSolid(nx, ny, p.w, p.h)) { p.x = nx; p.y = ny; }
            p.dir = side; e.hurt(c.list.length ? 8 : 20, side, game); Act.swing(p, { x: side, y: 0 }, 28, '#e8ffe8'); Sound.play('knife'); game.freeze = 0.05;
            if (!c.list.length) Act.wave(game, e.cx, e.cy, 44, 4, 220);
          }
          c.t = 0.13;
          if (!c.list.length) p.chain = null;
        }
        return;
      }
      if (I.fire && p.cool <= 0) {
        if (I.down && !p.onGround) { p.plunge = true; p.cool = 0.4; }
        else {
          p.cool = 0.22;
          const box = Act.box(p, a, 30, 22);
          const sneak = game.enemies.some(e => !e.dead && e.state === 'idle' && overlap(box, e));   // غافلگیری
          Act.strike(game, box, (sneak ? 12 : 3) * (p.counterT > 0 ? 2 : 1), p.dir, 70); Act.swing(p, a, 28, '#e8f2f8'); Sound.play('knife');
        }
      }
      if (P.knife) {                                   // قداره: دفاع + برگرداندن تیر
        p.parryT = 0.22; p.counterT = 0;
        Act.strike(game, Act.box(p, a, 24, 24), 3, p.dir, 130, 1); Act.swing(p, a, 22, '#ffe9a0', 0.2); p.cool = 0.1; Sound.play('knife');
      }
      if (p.parryT > 0) for (const b of game.bullets) if (!b.friendly && Math.hypot(b.x - p.cx, b.y - p.cy) < 26) { b.friendly = true; b.vx = -b.vx * 1.4; b.vy *= -1; p.counterT = 1.2; Sound.play('hit'); }
      if (P.s1 && p.onGround && Act.ready(p, 'roll')) { p.cd.roll = 0.9; p.rollDir = p.dir; p.rollT = 0.32; p.slideT = 0.32; game.dust(p.cx, p.y + p.h, 8); }
      if (P.s2 && p.knives > 0) { p.knives--; game.bullets.push(new Bullet(p.cx + a.x * 10, p.cy + a.y * 10, a.x * 520, a.y * 520 - (a.x ? 20 : 0), { kind: 'knife', dmg: 4, dig: 0, life: 0.8 })); Sound.play('knife'); }
      if (P.special && Act.ready(p, 'special')) {
        const list = Act.targets(game, p, 190, 5);
        if (list.length) { p.cd.special = 14; p.chain = { list, t: 0.25 }; for (const e of list) game.particles.push({ ring: true, x: e.cx, y: e.cy, r: 18, life: 0.25, max: 0.25 }); Sound.play('alert'); }
      }
    },
  },

  /* ───── گیسو ───── */
  giso: {
    move(p) {
      const I = Input.state;
      if (I.down && Input.pressed.jump && p.onGround && Act.ready(p, 'roll')) { p.cd.roll = 0.8; p.rollDir = p.dir; p.rollT = 0.24; p.flip = 0.24; p.invul = Math.max(p.invul, 0.26); p.buffer = 0; p.vy = 0; p.counterT = 0.8; }
      if (p.rollT > 0) p.vx = p.rollDir * 300;
      if (p.mintT > 0) p.vx *= 1.4;
    },
    act(p, game, dt) {
      const I = Input.state, P = Input.pressed, a = Act.aim(p), m = Act.mult(p) * (p.counterT > 0 ? 2 : 1);
      p.comboT -= dt; if (p.comboT <= 0) p.combo = 0;
      if (I.fire && p.cool <= 0) {                     // قداره: ترکیب سه‌ضربه
        const third = p.combo === 2;
        p.cool = third ? 0.34 : 0.18; p.comboT = 0.6; p.combo = (p.combo + 1) % 3;
        Act.strike(game, Act.box(p, a, third ? 38 : 30, third ? 32 : 22), (third ? 7 : 3) * m, p.dir, third ? 200 : 80, 1);
        Act.swing(p, a, third ? 34 : 28, third ? '#9fffe8' : '#eef6ff'); Sound.play('knife'); p.counterT = 0;
      }
      if (P.knife && Act.ready(p, 'mace')) {           // گرز: چرخشی و سنگین
        p.cd.mace = 0.8; p.cool = 0.4; p.flip = 0.28;
        Act.strike(game, { x: p.cx - 32, y: p.y - 8, w: 64, h: p.h + 10 }, 9 * m, p.dir, 240, 2); Act.swing(p, a, 32, '#ffc870', 0.28); game.shake(4); Sound.play('shotgun');
        if (I.down && p.onGround) Act.wave(game, p.cx, p.y + p.h, 70, 5, 260);
      }
      if (P.s1 && Act.ready(p, 'shield')) { p.cd.shield = 10; p.shieldT = 5; p.shieldHits = 3; Sound.play('flag'); }
      if (P.s2) {
        const q = p.potions;
        if (q.anar && p.hp < HEROES.giso.hp) { q.anar = 0; p.hp++; game.say('شربت انار: جان', 1.2); }
        else if (q.zaferan) { q.zaferan = 0; p.powerT = 8; game.say('شربت زعفران: قدرت', 1.2); }
        else if (q.nana) { q.nana = 0; p.mintT = 8; game.say('شربت نعنا: سرعت', 1.2); }
        else if (q.anar) { game.say('جانت کامل است', 1); }
        Sound.play('rescue');
      }
      if (P.special && Act.ready(p, 'special')) { p.cd.special = 10; Act.wave(game, p.cx, p.cy, 105, 8, 380); game.world && Act.strike(game, { x: p.cx - 34, y: p.y - 18, w: 68, h: 36 }, 1, p.dir, 0, 1); }
    },
  },

  /* ───── هوملندر ───── */
  asman: {
    move(p, game, dt) {
      const I = Input.state;
      if (I.jump && !p.onGround && !p.wall) p.hover = true;
      if (p.onGround) p.hover = false;
      if (p.hover) {                                   // پرواز آزاد: پرش/بالا اوج، پایین فرود
        p.vy = I.down ? 260 : (I.jump || I.up) ? -160 : 0;
        if (Math.random() < 0.3) game.particle(p.cx - p.dir * 8, p.cy, rand(-10, 10), rand(20, 60), '#ffd9a0', 0.25, 2, 0);
      }
      if (p.rushT > 0) { p.vx = p.dir * 430; p.vy = 0; }
    },
    act(p, game, dt) {
      const I = Input.state, P = Input.pressed, a = Act.aim(p);
      p.beam = null;
      if (I.fire) {                                    // دو پرتو داغ از چشم‌ها
        const e = Sprites.eye(p.hero) || [18, 6.4];
        const ex = p.cx + (e[0] - 18) * p.dir, ey = p.y + p.h - 33 + e[1];
        let len = 0;
        while (len < 230 && !game.world.solidAt(ex + a.x * len, ey + a.y * len)) len += 4;
        p.beam = { x: ex, y: ey, tx: ex + a.x * len, ty: ey + a.y * len };
        p.beamTick -= dt;
        if (p.beamTick <= 0) {
          p.beamTick = 0.12;
          const box = { x: Math.min(ex, p.beam.tx) - 3, y: Math.min(ey, p.beam.ty) - 3, w: Math.abs(p.beam.tx - ex) + 6, h: Math.abs(p.beam.ty - ey) + 14 };
          for (const e of game.enemies) if (!e.dead && overlap(box, e)) { e.hurt(2, p.dir, game); if (e instanceof Enemy) e.ignite(game); }
          for (const o of game.props) if (!o.dead && o.shootable && overlap(box, o)) o.hit(1, game);
          game.burstCorpses(box, p.dir);
          game.world.damage(Math.floor((p.beam.tx + a.x * 3) / D.TILE), Math.floor((p.beam.ty + a.y * 3) / D.TILE), 0.5, game);
          Sound.play('flame');
        }
        game.particle(p.beam.tx, p.beam.ty, rand(-40, 40), rand(-60, 10), pick(['#ff5a3c', '#ff1e2a']), 0.2, 3, 0);
      }
      if (P.knife) { Act.strike(game, Act.box(p, a, 28, 26), 10, p.dir, 380, 4); Act.swing(p, a, 24, '#ffd9a0'); game.shake(4); Sound.play('shotgun'); }
      if (P.s1 && Act.ready(p, 'rush')) { p.cd.rush = 2; p.rushT = 0.2; p.invul = Math.max(p.invul, 0.25); Sound.play('rocket'); }
      if (P.s2 && Act.ready(p, 'sight')) { p.cd.sight = 10; p.senseT = 5; Sound.play('alert'); }
      if (P.special && Act.ready(p, 'special')) { p.cd.special = 15; p.rushT = 0.9; p.fireRush = true; p.invul = Math.max(p.invul, 1.2); Sound.play('rocket'); }
      if (p.rushT > 0) {
        Act.strike(game, { x: p.cx + (p.dir > 0 ? -4 : -22), y: p.y - 3, w: 26, h: p.h + 4 }, p.fireRush ? 20 : 8, p.dir, 300, p.fireRush ? 9 : 1);
        for (let i = 0; i < (p.fireRush ? 4 : 1); i++) game.particle(p.cx - p.dir * 10, p.cy + rand(-9, 9), -p.dir * rand(20, 90), rand(-20, 20), pick(['#fff0a0', '#ffb020', '#ff6a14']), 0.3, 4, 0);
      } else p.fireRush = false;
    },
  },
};
