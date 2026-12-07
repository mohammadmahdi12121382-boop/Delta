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
  startHero: Save.hero, page: 0, last: null, fade: 0, pressId: null, pressT: 0,
  buttons(game) {
    const mid = D.viewW / 2;
    const b = (id, label, y, x = mid, w = 150) => ({ id, label, x: x - w / 2, y, w, h: 21 });
    if (game.state === 'title') {
      const list = [];
      let y = Save.resume ? 92 : 104;
      if (Save.resume) { list.push(b('resume', `ادامه — مرحلهٔ ${Save.resume.level === 2 ? '۲' : '۱'}`, y, mid, 170)); y += 24; }
      list.push(b('start', 'شروع بازی', y, mid, 170)); y += 24;
      list.push(b('start2', 'مرحلهٔ ۲: کندوی بیگانه', y, mid, 170)); y += 24;
      list.push(b('heroes', 'قهرمان‌ها و راهنما', y, mid, 170)); y += 24;
      list.push(b('update', 'به‌روزرسانی بازی', y, mid, 170)); y += 24;
      list.push(b('sound', Sound.muted ? 'صدا: خاموش' : 'صدا: روشن', y, mid, 170));
      return list;
    }
    if (game.state === 'pause') return [
      b('resume', 'ادامه', 84), b('restart', 'شروع دوباره', 111),
      b('sound', Sound.muted ? 'صدا: خاموش' : 'صدا: روشن', 138), b('menu', 'منوی اصلی', 165),
    ];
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
    if (id.startsWith('pick:')) { this.startHero = id.slice(5); Save.setHero(this.startHero); return; }
    if (id === 'page') { this.page = (this.page + 1) % Math.ceil(Object.keys(HEROES).length / 8); return; }
    if (id === 'start') { Save.clearResume(); game.load(); game.state = 'play'; game.say('قفس‌ها را با شلیک بشکن و گروگان‌ها را نجات بده', 4); goFullscreen(); }
    else if (id === 'start2') { Save.clearResume(); game.load(2); game.state = 'play'; game.say('بیگانه‌ها دشمن همه‌اند؛ حتی تروریست‌ها', 4); goFullscreen(); }
    else if (id === 'resume') {
      if (game.state === 'pause') { game.state = 'play'; return; }
      const sv = Save.resume;
      if (sv) { game.resumeRun(sv); goFullscreen(); }
    }
    else if (id === 'heroes') game.state = 'heroes';
    else if (id === 'update') { game.state = 'update'; Updater.check(); }
    else if (id === 'check') Updater.check();
    else if (id === 'install') Updater.install();
    else if (id === 'sound') Sound.toggle();
    else if (id === 'restart') { game.load(game.levelNo); game.state = 'play'; }
    else if (id === 'menu') { game.snapshot(); game.load(); game.state = 'title'; }
  },

  update(game) {
    this.pressT = Math.max(0, this.pressT - 1 / 60);
    for (const t of Input.taps) {
      const hit = this.buttons(game).find(b => t.x >= b.x && t.x <= b.x + b.w && t.y >= b.y - 2 && t.y <= b.y + b.h + 2);
      if (hit) { this.pressId = hit.id; this.pressT = 0.14; return this.handle(game, hit.id); }
    }
    if (Input.pressed.confirm && game.state === 'title') this.handle(game, 'start');
    if (Input.pressed.pauseKey && game.state !== 'title') {
      if (game.state === 'pause') game.state = 'play';
      else { game.snapshot(); game.state = game.state === 'play' ? 'pause' : 'title'; }
    }
  },

  draw(g, game) {
    const W = D.viewW, H = D.VIEW_H, mid = W / 2, text = Render.text;
    if (this.last !== game.state) { this.last = game.state; this.fade = 1; }
    if (this.fade > 0) this.fade = Math.max(0, this.fade - 0.08);

    g.fillStyle = 'rgba(5,10,16,.74)'; g.fillRect(0, 0, W, H);

    if (game.state === 'title') {
      // نشان بازی
      g.fillStyle = '#19b3a6'; g.beginPath(); g.moveTo(mid, 6); g.lineTo(mid + 20, 38); g.lineTo(mid - 20, 38); g.fill();
      g.fillStyle = '#0b1218'; g.beginPath(); g.moveTo(mid, 19); g.lineTo(mid + 9, 33); g.lineTo(mid - 9, 33); g.fill();
      text(g, 'DELTA STRIKE', mid, 50, 26, '#ffe14a');
      text(g, 'نبرد در جزیره', mid, 70, 9, '#7fa8bd');
      const best = Save.bestOfAll;
      if (best) text(g, `رکورد شما: ${best}`, mid, 84, 9, '#8fe0ff');
      text(g, `نسخه ${D.VERSION}`, 8, 12, 8, '#7f95a5', 'left');
    } else if (game.state === 'pause') {
      text(g, 'توقف', mid, 52, 22, '#ffe14a');
      text(g, `امتیاز: ${game.score}`, mid, 70, 10, '#9fb2c2');
    } else if (game.state === 'heroes') {
      for (const c of this.cards()) {
        const h = HEROES[c.hero], mx = c.x + c.w / 2, on = c.hero === this.startHero;
        g.fillStyle = on ? 'rgba(24,120,112,.92)' : 'rgba(18,34,46,.82)'; g.fillRect(c.x, c.y, c.w, c.h);
        g.strokeStyle = on ? '#5fe8d4' : 'rgba(110,160,190,.25)'; g.lineWidth = on ? 1.5 : 1;
        g.strokeRect(c.x + 0.5, c.y + 0.5, c.w - 1, c.h - 1);
        Render.hero(g, c.hero, mx - 5, c.y + 33, 1);
        text(g, h.name, mx, c.y + 42, 10, '#ffe14a');
        text(g, h.gun, mx, c.y + 54, 8, '#fff');
        text(g, h.trait, mx, c.y + 66, 8, '#bcd');
        text(g, 'ویژه: ' + h.sp, mx, c.y + 78, 8, '#8fe0ff');
        if (on) {
          g.fillStyle = '#5fe8d4'; g.beginPath(); g.arc(c.x + c.w - 9, c.y + 9, 6, 0, 6.3); g.fill();
          text(g, '✓', c.x + c.w - 9, c.y + 9.5, 8, '#0b1218');
        }
      }
      text(g, 'برای شروع با هر قهرمان، کارتش را لمس کن', W / 2, 196, 9, '#fff');
      text(g, `صفحه ${this.page + 1} از ${Math.ceil(Object.keys(HEROES).length / 8)}`, W / 2, 205, 8, '#9fb2c2');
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
      if (!Save.canPersist) text(g, 'این نسخهٔ برنامه ذخیره‌سازی ندارد؛ نسخهٔ جدید را نصب کن', mid, 210, 8, '#ffb46a');
    }

    // ---------- دکمه‌ها ----------
    for (const b of this.buttons(game)) {
      if (b.card) continue;
      const main = b.id === 'start' || b.id === 'install';
      const gold = b.id === 'resume';
      const down = this.pressId === b.id && this.pressT > 0 ? 1 : 0;
      g.save();
      g.translate(0, down);
      g.fillStyle = 'rgba(0,0,0,.45)'; Render.roundRect(g, b.x, b.y + 2, b.w, b.h, 5); g.fill();
      const grd = g.createLinearGradient(0, b.y, 0, b.y + b.h);
      grd.addColorStop(0, gold ? '#d9a028' : main ? '#1aa79b' : '#243c51');
      grd.addColorStop(1, gold ? '#8a5f0c' : main ? '#0b6b62' : '#152634');
      g.fillStyle = grd; Render.roundRect(g, b.x, b.y, b.w, b.h, 5); g.fill();
      g.strokeStyle = gold ? 'rgba(255,225,140,.6)' : main ? 'rgba(120,255,235,.55)' : 'rgba(120,170,200,.3)';
      g.lineWidth = 1; g.stroke();
      text(g, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 10.5, gold ? '#221a05' : '#fff');
      g.restore();
    }

    if (this.fade > 0) { g.fillStyle = `rgba(3,7,11,${this.fade})`; g.fillRect(0, 0, W, H); }
  },
};
