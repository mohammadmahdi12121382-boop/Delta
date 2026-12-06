'use strict';
/* مرحلهٔ ۲ — «کندوی بیگانه». همان دستورهای ساده‌ی مرحلهٔ ۱ */
function buildLevel2() {
  const W = 232, H = 26;
  const world = new World(W, H);
  const things = [];
  const fill = (x, y, w, h, t) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) world.set(i, j, t); };
  const back = (x, y, w, h, v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (world.inside(i, j)) world.back[world.i(i, j)] = v; };
  const ladder = (x, y0, y1) => { for (let y = y0; y <= y1; y++) { world.set(x, y, T.EMPTY); world.ladders[world.i(x, y)] = 1; } };
  const ground = (x, w, top) => { fill(x, top, w, H - top, T.DIRT); back(x, top, w, H - top, 1); };
  const add = (type, x, y, extra) => things.push({ type, x, y, ...extra });
  const cave = (x, y, w, h) => fill(x, y, w, h, T.EMPTY);

  // ۱) ورودی کندو
  ground(0, 28, 17);
  add('start', 3, 17); add('crate', 8, 17); add('crate', 9, 17); add('propane', 12, 17);
  add('crawler', 17, 17); add('crawler', 22, 17); add('cage', 25, 17);

  // ۲) تپهٔ کندو با غار زیرش
  ground(28, 32, 15);
  fill(36, 11, 2, 4, T.STONE);
  add('crawler', 33, 15); add('spitter', 42, 15); add('crawler', 45, 15); add('barrel', 47, 15); add('barrel', 48, 15);
  add('floater', 51, 11); add('floater', 55, 11); add('flag', 58, 15); add('grunt', 52, 15); add('grunt', 53, 15);
  cave(30, 18, 16, 3); ladder(32, 15, 20);
  add('cage', 40, 21); add('crawler', 38, 21); add('propane', 36, 21); add('spitter', 44, 21);

  // ۳) گودال اسیدی با پل چوبی
  ground(60, 16, 20);
  fill(60, 15, 16, 1, T.WOOD);
  add('crawler', 64, 20); add('crawler', 68, 20); add('propane', 66, 20); add('barrel', 71, 20);
  add('floater', 63, 11); add('floater', 70, 11);

  // ۴) دشت بلند و دخمه
  ground(76, 58, 14);
  fill(84, 10, 2, 4, T.STONE);
  add('crawler', 80, 14); add('brute', 92, 14); add('crawler', 100, 14); add('barrel', 96, 14); add('propane', 104, 14);
  add('spitter', 112, 14); add('floater', 118, 10); add('crawler', 122, 14); add('brute', 128, 14);
  cave(80, 17, 28, 3); ladder(82, 14, 19);
  add('cage', 90, 19); add('spitter', 99, 19); add('heavy', 104, 19); add('barrel', 95, 19); add('barrel', 96, 19);
  add('flag', 115, 14); add('grunt', 86, 14); add('grunt', 109, 14); add('bomber', 114, 14); add('sniper', 121, 14);

  // ۵) قلعهٔ کندو
  ground(134, 26, 16);
  fill(140, 9, 2, 7, T.STONE); fill(140, 8, 18, 1, T.STONE); fill(156, 9, 2, 4, T.STONE);
  fill(142, 12, 14, 1, T.WOOD); back(142, 9, 14, 7, 1);
  ladder(139, 8, 15); ladder(146, 12, 15); ladder(152, 8, 11);
  fill(140, 14, 2, 2, T.EMPTY); world.set(148, 8, T.STEEL);
  add('crawler', 136, 16); add('brute', 137, 16); add('crawler', 145, 12); add('floater', 150, 10); add('barrel', 154, 12);
  add('spitter', 149, 8); add('crawler', 153, 16); add('heavy', 154, 16); add('propane', 146, 16);
  add('cage', 150, 16); add('cage', 144, 12); add('grunt', 138, 16); add('grunt', 152, 12); add('flag', 158, 16);

  // ۶) آشیانهٔ کرم
  ground(160, 72, 18);
  fill(160, 21, 72, 5, T.STEEL);
  fill(228, 4, 4, 22, T.STEEL);
  for (const x of [174, 200, 214]) { fill(x, 15, 5, 1, T.WOOD); world.set(x + 2, 15, T.STEEL); }
  add('cage', 176, 15); add('cage', 216, 15); add('propane', 190, 18); add('barrel', 206, 18); add('barrel', 207, 18);
  add('worm', 196, 18);

  const decor = [];
  for (let x = 2; x < W - 6; x++) {
    let y = 1;
    while (y < H && !world.get(x, y)) y++;
    if (world.get(x, y) !== T.DIRT || world.back[world.i(x, y - 1)]) continue;
    const r = hash(x, 77);
    if (x % 9 === 4 || r > 0.94) decor.push({ kind: 'pod', x, y, v: x % 3 });
    else if (r < 0.3) decor.push({ kind: 'spore', x, y, v: Math.floor(r * 90) % 3 });
  }
  return { world, things, decor, theme: 'hive', bossGate: 166 * D.TILE, arena: [162 * D.TILE, 226 * D.TILE], rescueX: 196,
    bossMsg: 'هشدار: کرم غول‌پیکر!', name: 'مرحلهٔ ۲ — کندوی بیگانه' };
}
