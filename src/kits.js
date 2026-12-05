'use strict';
/* قهرمان‌های چندقابلیتی */
Object.assign(HEROES, {
  hunter:  { name: 'جنگجوی سایه', gun: 'نیزهٔ دوسر', trait: 'پرتاب و بازگشت', sp: 'حالت شکار', speed: 160, ammo: 0, hp: 1, kit: true, labels: { s1: 'جهش', s2: 'ابزار' } },
  ahangar: { name: 'ترمیناتور', gun: 'پرتو کف دست‌ها', trait: 'زره و پرواز', sp: 'موشک شانه', speed: 122, ammo: 0, hp: 3, kit: true, energy: true, labels: { s1: 'سپر' } },
  jasem:   { name: 'جاسم', gun: 'دو تپانچه', trait: 'دقیق و سریع', sp: 'تمرکز', speed: 164, ammo: 0, hp: 1, kit: true, mag: 14, labels: { s1: 'جاخالی' } },
  ismail:  { name: 'اسماعیل', gun: 'داس و قداره', trait: 'چابک و بی‌صدا', sp: 'شکار زنجیره‌ای', speed: 170, ammo: 0, hp: 1, kit: true, knives: 8, labels: { s1: 'سُر', s2: 'خنجر' } },
  giso:    { name: 'گیسو', gun: 'قداره و گرز', trait: 'سپر و شربت', sp: 'نَفَس پهلوان', speed: 138, ammo: 0, hp: 3, kit: true, labels: { s1: 'سپر', s2: 'شربت' } },
  asman:   { name: 'هوملندر', gun: 'لیزر چشم', trait: 'ابرانسان', sp: 'هجوم آتشین', speed: 134, ammo: 0, hp: 4, kit: true, labels: { s1: 'هجوم', s2: 'دید' } },
});
