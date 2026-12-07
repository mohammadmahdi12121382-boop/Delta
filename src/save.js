'use strict';
/* ذخیرهٔ پیشرفت، رکورد و تنظیمات.
   سه سطح پشتیبان به ترتیب: پل اندروید (DeltaNative) ← localStorage ← حافظهٔ موقت.
   هیچ‌کدام موجود نباشد هم بازی کار می‌کند، فقط چیزی ذخیره نمی‌شود. */
const Save = (() => {
  const KEY = 'delta.save.v1';
  const KEEP_DAYS = 30;          // ادامهٔ بازی بعد از این مدت دور ریخته می‌شود
  let backend = 'memory';
  let data = null;

  const blank = () => ({
    v: 1,
    hero: 'hunter',
    sound: true,
    best: {},                    // بهترین امتیاز هر مرحله: { '1': 2400, '2': 3100 }
    runs: 0, wins: 0, kills: 0, rescued: 0, seconds: 0,
    resume: null,                // بازی نیمه‌تمام برای «ادامه»
  });

  function bridge() {
    const n = window.DeltaNative;
    return n && typeof n.kvGet === 'function' && typeof n.kvSet === 'function' ? n : null;
  }

  function localOk() {
    try {
      localStorage.setItem(KEY + '.probe', '1');
      localStorage.removeItem(KEY + '.probe');
      return true;
    } catch (_) { return false; }        // حالت خصوصی یا دسترسی بسته
  }

  function readRaw() {
    const n = bridge();
    if (n) {
      try { const s = n.kvGet(KEY); if (s) { backend = 'native'; return s; } } catch (_) { /* پل قدیمی */ }
    }
    if (localOk()) {
      backend = 'local';
      try { return localStorage.getItem(KEY); } catch (_) { /* بی‌خیال */ }
    }
    backend = 'memory';
    return null;
  }

  function writeRaw() {
    const str = JSON.stringify(data);
    const n = bridge();
    if (n) { try { n.kvSet(KEY, str); backend = 'native'; return true; } catch (_) { /* بعدی */ } }
    if (localOk()) { try { localStorage.setItem(KEY, str); backend = 'local'; return true; } catch (_) { /* بعدی */ } }
    backend = 'memory';
    return false;
  }

  // دادهٔ ناقص یا قدیمی را با مقادیر پیش‌فرض کامل می‌کند
  function sanitize(raw) {
    let o = null;
    try { o = raw ? JSON.parse(raw) : null; } catch (_) { o = null; }
    const d = Object.assign(blank(), o && typeof o === 'object' ? o : {});
    d.best = d.best && typeof d.best === 'object' ? d.best : {};
    d.sound = d.sound !== false;
    for (const k of ['runs', 'wins', 'kills', 'rescued', 'seconds']) d[k] = Math.max(0, Number(d[k]) || 0);
    const r = d.resume;
    if (r && (typeof r !== 'object' || !r.level || !isFinite(r.cpX) || !isFinite(r.cpY) ||
        !r.at || Date.now() - r.at > KEEP_DAYS * 864e5)) d.resume = null;
    return d;
  }

  function load() { data = sanitize(readRaw()); return data; }

  function set(key, value) { data[key] = value; writeRaw(); }

  return {
    load,
    get backend() { return backend; },
    get canPersist() { return backend !== 'memory'; },
    get data() { return data; },

    // ---------- قهرمان و صدا ----------
    // HEROES با const تعریف شده و روی window نیست، پس با نام مستقیم خوانده می‌شود
    heroOk(h) { return typeof HEROES !== 'undefined' && !!HEROES[h]; },
    get hero() {
      const h = data.hero;
      return this.heroOk(h) ? h : 'hunter';
    },
    setHero(h) {
      if (!this.heroOk(h)) return;
      data.hero = h; writeRaw();
    },
    get sound() { return data.sound !== false; },
    setSound(on) { data.sound = !!on; writeRaw(); },

    // ---------- رکورد ----------
    best(level) { return Math.max(0, Number(data.best[String(level)]) || 0); },
    get bestOfAll() {
      let m = 0;
      for (const k in data.best) m = Math.max(m, Number(data.best[k]) || 0);
      return m;
    },
    get stats() { return data; },

    /** پایان یک بازی: رکورد، آمار کلی و پاک شدن «ادامه» */
    submit(run) {
      const level = String(run.level);
      const prev = this.best(run.level);
      const score = Math.max(0, Math.round(run.score || 0));
      const record = score > prev;
      if (record) data.best[level] = score;
      data.runs++;
      if (run.won) data.wins++;
      data.kills += Math.max(0, run.kills | 0);
      data.rescued += Math.max(0, run.rescued | 0);
      data.seconds += Math.max(0, run.seconds | 0);
      data.resume = null;
      writeRaw();
      return { record, best: Math.max(prev, score), prev };
    },

    // ---------- ادامهٔ بازی ----------
    get resume() { return data.resume; },
    setResume(r) {
      data.resume = r ? Object.assign({}, r, { at: Date.now() }) : null;
      writeRaw();
    },
    clearResume() { if (data.resume) { data.resume = null; writeRaw(); } },

    reset() { data = blank(); writeRaw(); },
  };
})();

Save.load();
