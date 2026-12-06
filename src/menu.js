'use strict';
/* منوها: اصلی، قهرمان‌ها، آپدیت، توقف */
const Updater = {
  state: 'idle', info: null, message: '',
  get native() { return window.DeltaNative || null; },
  check() {
    if (!this.native) { this.state = 'web'; return; }
    this.state = 'checking'; this.native.check();
  },
  install() { this.state = 'downloading'; this.native.download(); },
  // از سمت اندروید صدا زده می‌شود
  onResult(r) { this.state = r.state; this.info = r; this.message = r.message || ''; },
};
window.Updater = Updater;

const Menu = {
  startHero: 'hunter', page: 0,
  buttons(game) {
    const mid = D.viewW / 2;
    const b = (id, label, y, x = mid, w = 150) => ({ id, label, x: x - w / 2, y, w, h: 23 });
    if (game.state === 'title') return [
      b('start', 'شروع بازی', 90), b('start2', 'مرحلهٔ ۲: کندوی بیگانه', 116), b('heroes', 'قهرمان‌ها و راهنما', 142),
      b('update', 'به‌روزرسانی بازی', 168), b('sound', Sound.muted ? 'صدا: خاموش' : 'صدا: روشن', 194)];
    if (game.state === 'pause') return [
      b('resume', 'ادامه', 84), b('restart', 'شروع دوباره', 111),
      b('sound', Sound.muted ? 'صدا: خاموش' : 'صدا: روشن', 138), b('menu', 'منوی اصلی', 165)];
    if (game.state === 'heroes') return [
      b('menu', 'برگشت', 211, mid - 80, 100), b('page', 'صفحهٔ بعد', 211, mid + 40, 100), ...this.cards()];
    if (game.state === 'update') {
      const list = [];
      if (Updater.state === 'available') list.push(b('install', 'دانلود و نصب', 150));
      if (['latest', 'error', 'idle'].includes(Updater.state)) list.push(b('check', 'بررسی دوباره', 150));
      if (Updater.state !== 'downloading') list.push(b('menu', 'برگشت', 180));
      return list;
    }
    return [];
  },

  // کارت هر قهرمان؛ با لمس، قهرمانِ شروع انتخاب می‌شود
  cards() {
    const cw = Math.min(130, (D.viewW - 8) / 4), ids = Object.keys(HEROES);
    return ids.slice(this.page * 8, this.page * 8 + 8).map((id, i) => ({ id: 'pick:' + id, hero: id, card: true, x: D.viewW / 2 - cw * 2 + (i % 4) * cw + 1, y: 2 + Math.floor(i / 4) * 91, w: cw - 2, h: 87 }));
  },
  handle(game, id) {
    Sound.play('alert');
    if (id.startsWith('pick:')) { this.startHero = id.slice(5); return; }
    if (id === 'page') { this.page = (this.page + 1) % Math.ceil(Object.keys(HEROES).length / 8); return; }
    if (id === 'start') { game.load(); game.state = 'play'; game.say('قفس‌ها را با شلیک بشکن و گروگان‌ها را نجات بده', 4); goFullscreen(); }
    else if (id === 'start2') { game.load(2); game.state = 'play'; game.say('بیگانه‌ها دشمن همه‌اند؛ حتی تروریست‌ها', 4); goFullscreen(); }
    else if (id === 'heroes') game.state = 'heroes';
    else if (id === 'update') { game.state = 'update'; Updater.check(); }
    else if (id === 'check') Updater.check();
    else if (id === 'install') Updater.install();
    else if (id === 'sound') Sound.toggle();
    else if (id === 'resume') game.state = 'play';
    else if (id === 'restart') { game.load(game.levelNo); game.state = 'play'; }
    else if (id === 'menu') { game.load(); game.state = 'title'; }
  },

  update(game) {
    for (const t of Input.taps) {
      const hit = this.buttons(game).find(b => t.x >= b.x && t.x <= b.x + b.w && t.y >= b.y - 2 && t.y <= b.y + b.h + 2);
      if (hit) return this.handle(game, hit.id);
    }
    if (Input.pressed.confirm && game.state === 'title') this.handle(game, 'start');
    if (Input.pressed.pauseKey && game.state !== 'title') game.state = game.state === 'pause' ? 'play' : 'title';
  },

  draw(g, game) {
    const W = D.viewW, H = D.VIEW_H, mid = W / 2, text = Render.text;
    g.fillStyle = 'rgba(5,10,16,.72)'; g.fillRect(0, 0, W, H);
    if (game.state === 'title') {
      g.fillStyle = '#19b3a6'; g.beginPath(); g.moveTo(mid, 8); g.lineTo(mid + 18, 38); g.lineTo(mid - 18, 38); g.fill();
      g.fillStyle = '#0b1218'; g.beginPath(); g.moveTo(mid, 20); g.lineTo(mid + 8, 33); g.lineTo(mid - 8, 33); g.fill();
      text(g, 'DELTA STRIKE', mid, 55, 26, '#ffe14a');
      text(g, `نسخه ${D.VERSION}`, W - 8, H - 10, 8, '#9fb2c2', 'right');
    } else if (game.state === 'pause') text(g, 'توقف', mid, 55, 22, '#ffe14a');
    else if (game.state === 'heroes') {
      for (const c of this.cards()) {
        const h = HEROES[c.hero], mx = c.x + c.w / 2, on = c.hero === this.startHero;
        g.fillStyle = on ? 'rgba(30,140,130,.9)' : 'rgba(25,60,80,.75)'; g.fillRect(c.x, c.y, c.w, c.h);
        Render.hero(g, c.hero, mx - 5, c.y + 33, 1);
        text(g, h.name, mx, c.y + 42, 10, '#ffe14a');
        text(g, h.gun, mx, c.y + 54, 8, '#fff');
        text(g, h.trait, mx, c.y + 66, 8, '#bcd');
        text(g, 'ویژه: ' + h.sp, mx, c.y + 78, 8, '#8fe0ff');
      }
      text(g, 'برای شروع با هر قهرمان، کارتش را لمس کن', W / 2, 194, 9, '#fff');
      text(g, `صفحه ${this.page + 1} از ${Math.ceil(Object.keys(HEROES).length / 8)}`, W / 2, 204, 8, '#9fb2c2');
    } else if (game.state === 'update') {
      const u = Updater, i = u.info || {};
      text(g, 'به‌روزرسانی', mid, 40, 20, '#ffe14a');
      text(g, `نسخهٔ فعلی: ${D.VERSION}`, mid, 70, 11, '#9fb2c2');
      const line = {
        checking: 'در حال بررسی…', latest: 'بازی به‌روز است', available: `نسخهٔ ${i.version} آماده است`,
        downloading: 'در حال دانلود…', installed: 'نصب شد؛ بازی دوباره باز می‌شود', error: 'بررسی آپدیت ناموفق بود',
        needsApk: 'این آپدیت فایل نصبی جدید (APK) لازم دارد', web: 'آپدیت داخلی فقط در نسخهٔ نصبی اندروید است', idle: '',
      }[u.state];
      text(g, line, mid, 100, 13, '#fff');
      if (u.state === 'available' && i.notes) text(g, i.notes.slice(0, 60), mid, 124, 9, '#8fe0ff');
      if (u.state === 'error') text(g, u.message, mid, 124, 9, '#ff9a8a');
    }
    for (const b of this.buttons(game)) {
      if (b.card) continue;
      const main = b.id === 'start' || b.id === 'install';
      g.fillStyle = main ? '#12877e' : '#1d2f40'; g.fillRect(b.x, b.y, b.w, b.h);
      g.fillStyle = main ? '#3fd8c8' : '#4a708c'; g.fillRect(b.x, b.y, b.w, 2);
      g.fillStyle = '#05090d'; g.fillRect(b.x, b.y + b.h - 2, b.w, 2);
      text(g, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 11, '#fff');
    }
  },
};
