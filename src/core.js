'use strict';
/* هسته: ثابت‌ها و توابع کمکی مشترک */
const D = {
  VERSION: 24,           // با هر انتشار آپدیت یک واحد زیاد شود
  TILE: 16,
  VIEW_H: 240,          // ارتفاع منطقی صفحه به پیکسل
  viewW: 427,           // با نسبت صفحهٔ گوشی تنظیم می‌شود
  GRAVITY: 1350,
  STEP: 1 / 60,
};
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rand = (a, b) => a + Math.random() * (b - a);
const irand = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const sign = v => v < 0 ? -1 : v > 0 ? 1 : 0;
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
// عدد شبه‌تصادفی ثابت برای بافت‌ها
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
