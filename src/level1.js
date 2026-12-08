'use strict';
/* مرحلهٔ ۱ — «اردوگاه جنگلی». نقشه با دستورهای ساده ساخته می‌شود تا ویرایشش آسان باشد.
   مختصات بر حسب تایل است؛ y از بالا به پایین. */
function buildLevel1() {
  const W = 250, H = 26;
  const world = new World(W, H);
  const things = [];
  const fill = (x, y, w, h, t) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) world.set(i, j, t); };
  const back = (x, y, w, h, v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (world.inside(i, j)) world.back[world.i(i, j)] = v; };
  const ladder = (x, y0, y1) => { for (let y = y0; y <= y1; y++) { world.set(x, y, T.EMPTY); world.ladders[world.i(x, y)] = 1; } };
  const ground = (x, w, top) => { fill(x, top, w, H - top, T.DIRT); back(x, top, w, H - top, 1); };
  const add = (type, x, y, extra) => things.push({ type, x, y, ...extra });  // y = ردیفی که روی آن می‌ایستد
  const cave = (x, y, w, h) => fill(x, y, w, h, T.EMPTY);

  // برج چوبی: دو طبقه با سقف کاهی
  const tower = (x, floorY) => {
    back(x, floorY - 8, 7, 8, 2);
    fill(x, floorY - 4, 7, 1, T.WOOD);
    fill(x, floorY - 9, 7, 1, T.THATCH);
    fill(x, floorY - 8, 1, 4, T.WOOD);
    fill(x + 6, floorY - 8, 1, 2, T.WOOD);
    ladder(x + 2, floorY - 4, floorY - 1);
  };

  // ۱) ساحل شروع
  ground(0, 26, 17);
  add('start', 3, 17);
  add('crate', 9, 17); add('crate', 10, 17); add('propane', 13, 17);
  add('grunt', 18, 17); add('cage', 22, 17);

  // ۲) تپه و اولین برج
  ground(26, 22, 15);
  tower(32, 15);
  add('grunt', 30, 15); add('grunt', 35, 11); add('barrel', 37, 15); add('barrel', 38, 15);
  add('grunt', 42, 15); add('bomber', 46, 15);
  // غار زیر تپه
  cave(28, 19, 12, 3); add('cage', 30, 22); add('barrel', 36, 22); add('grunt', 38, 22);

  // ۳) درهٔ کوچک با پل چوبی
  ground(48, 10, 21);
  fill(48, 15, 10, 1, T.WOOD);
  add('barrel', 52, 21); add('barrel', 53, 21); add('grunt', 55, 15); add('grunt', 50, 21);

  // ۴) ایست بازرسی و سنگر
  ground(58, 30, 16);
  add('flag', 61, 16);
  fill(68, 13, 2, 3, T.STONE);
  add('grunt', 72, 16); add('grunt', 75, 16); add('propane', 71, 16);
  tower(78, 16);
  add('sniper', 82, 12); add('heavy', 84, 16); add('cage', 79, 16);
  cave(62, 19, 20, 4); ladder(66, 16, 22);
  add('bomber', 74, 23); add('bomber', 78, 23); add('cage', 80, 23); add('propane', 70, 23);

  // ۵) کوه سنگی: بالا رفتن با نردبان و کندن
  ground(88, 10, 14);
  ground(98, 8, 10);
  ground(106, 14, 7);
  ladder(97, 10, 13); ladder(105, 7, 9);
  add('grunt', 93, 14); add('grunt', 101, 10); add('barrel', 103, 10);
  add('grunt', 110, 7); add('sniper', 117, 7); add('cage', 113, 7);
  cave(100, 14, 16, 3); fill(100, 17, 16, 1, T.STONE);
  add('heavy', 112, 17); add('barrel', 104, 17); add('barrel', 105, 17); add('cage', 101, 17);

  // ۶) پرتگاه و دومین ایست بازرسی
  ground(120, 6, 12);
  ground(126, 4, 22);
  ground(130, 28, 16);
  add('grunt', 123, 12); add('flag', 133, 16);

  // ۷) دهکدهٔ دشمن
  tower(138, 16); tower(148, 16);
  fill(145, 12, 3, 1, T.WOOD);
  add('grunt', 137, 16); add('grunt', 141, 12); add('sniper', 143, 7); add('grunt', 146, 16);
  add('propane', 144, 16); add('barrel', 150, 16); add('grunt', 152, 12); add('bomber', 155, 16);
  add('cage', 151, 16); add('grunt', 153, 7);
  cave(134, 19, 22, 4); add('barrel', 140, 23); add('barrel', 141, 23); add('heavy', 150, 23); add('cage', 136, 23);

  // ۸) پایگاه سنگی و فولادی
  ground(158, 40, 16);
  fill(164, 9, 2, 7, T.STONE);
  fill(164, 8, 18, 1, T.STONE);
  fill(180, 9, 2, 4, T.STONE);
  fill(166, 12, 14, 1, T.WOOD);
  back(166, 9, 14, 7, 1);
  ladder(163, 8, 15); ladder(170, 12, 15); ladder(176, 8, 11);
  fill(164, 14, 2, 2, T.EMPTY);
  world.set(172, 8, T.STEEL);   // تکیه‌گاه سقف دژ
  add('grunt', 161, 16); add('grunt', 169, 12); add('heavy', 174, 12); add('barrel', 178, 12);
  add('grunt', 172, 16); add('bomber', 176, 16); add('propane', 179, 16); add('cage', 168, 16);
  add('sniper', 167, 8); add('grunt', 173, 8); add('grunt', 179, 8);
  add('heavy', 188, 16); add('crate', 185, 16); add('crate', 186, 16);
  add('flag', 193, 16);

  // ۹) میدان نبرد با رئیس
  ground(198, 52, 18);
  fill(196, 16, 2, 2, T.DIRT);
  for (const x of [204, 218, 232]) { fill(x, 15, 5, 1, T.WOOD); world.set(x + 2, 15, T.STEEL); }   // سکوها با تکیه‌گاه فولادی
  fill(198, 20, 52, 6, T.STEEL);   // کف فولادی تا گودال‌ها کم‌عمق بمانند
  fill(247, 4, 3, 22, T.STEEL);
  add('cage', 206, 15); add('propane', 212, 18); add('barrel', 228, 18); add('cage', 235, 15);
  add('boss', 232, 13.5);

  // تزئینات روی زمین: نخل‌ها و بوته‌ها
  const decor = [];
  for (let x = 2; x < W - 6; x++) {
    let y = 1;
    while (y < H && !world.get(x, y)) y++;
    if (world.get(x, y) !== T.DIRT || world.back[world.i(x, y - 1)]) continue;
    const r = hash(x, 77);
    if (x % 11 === 5 || r > 0.95) decor.push({ kind: 'palm', x, y, v: x % 4 });
    else if (r < 0.28) decor.push({ kind: 'bush', x, y, v: Math.floor(r * 90) % 6 });
  }

  return { world, things, decor, theme: 'jungle', rescueX: 222, bossMsg: 'هشدار: ترورکوپتر!', bossGate: 210 * D.TILE, arena: [198 * D.TILE, 249 * D.TILE], name: 'مرحلهٔ ۱ — اردوگاه جنگلی' };
}
