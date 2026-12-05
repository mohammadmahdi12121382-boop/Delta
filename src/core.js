'use strict';
/* هسته: ثابت‌ها و توابع کمکی مشترک */
const D = {
  VERSION: 19,           // با هر انتشار آپدیت یک واحد زیاد شود
  TILE: 48,
  viewW: 960,
  viewH: 540,
  GRAV: 1800,
};

const U = {
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  lerp: (a, b, t) => a + (b - a) * t,
  rand: (a, b) => a + Math.random() * (b - a),
  pick: a => a[Math.random() * a.length | 0],
  dist: (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
};

const Sound = { play() {} };

export { D, U, Sound };
