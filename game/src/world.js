'use strict';
/* دنیای تایلی: تخریب، ریزش بخش‌های بی‌تکیه‌گاه */
const T = { EMPTY: 0, DIRT: 1, STONE: 2, STEEL: 3, WOOD: 4, THATCH: 5 };
const TILE_HP = [0, 1, 3, Infinity, 1, 1];

class World {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.tiles = new Uint8Array(w * h);
    this.hp = new Float32Array(w * h);
    this.back = new Uint8Array(w * h);     // ۱ = دیوار غار، ۲ = دیوار چوبی
    this.ladders = new Uint8Array(w * h);
    this.falling = [];
    this.dirty = new Set();                // خانه‌هایی که باید پایداری‌شان بررسی شود
    this.stains = new Map();               // لکه‌های خون روی هر خانه
  }
  i(x, y) { return y * this.w + x; }
  inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  get(x, y) {
    if (x < 0 || x >= this.w) return T.STEEL;
    if (y < 0 || y >= this.h) return T.EMPTY;
    return this.tiles[this.i(x, y)];
  }
  set(x, y, t) {
    if (!this.inside(x, y)) return;
    const i = this.i(x, y); this.tiles[i] = t; this.hp[i] = TILE_HP[t];
  }
  solidAt(px, py) { return this.get(Math.floor(px / D.TILE), Math.floor(py / D.TILE)) !== T.EMPTY; }
  ladderAt(px, py) {
    const x = Math.floor(px / D.TILE), y = Math.floor(py / D.TILE);
    return this.inside(x, y) && this.ladders[this.i(x, y)] === 1;
  }
  rectSolid(x, y, w, h) {
    const T_ = D.TILE;
    for (let ty = Math.floor(y / T_); ty <= Math.floor((y + h - 0.01) / T_); ty++)
      for (let tx = Math.floor(x / T_); tx <= Math.floor((x + w - 0.01) / T_); tx++)
        if (this.get(tx, ty) !== T.EMPTY) return true;
    return false;
  }

  damage(tx, ty, dmg, game) {
    if (!this.inside(tx, ty)) return false;
    const i = this.i(tx, ty), t = this.tiles[i];
    if (t === T.EMPTY || t === T.STEEL) return false;
    this.hp[i] -= dmg;
    if (this.hp[i] > 0) return false;
    this.destroy(tx, ty, game);
    return true;
  }
  destroy(tx, ty, game) {
    const i = this.i(tx, ty), t = this.tiles[i];
    if (t === T.EMPTY || t === T.STEEL) return;
    this.tiles[i] = T.EMPTY; this.stains.delete(i);
    if (!this.back[i] && (t === T.DIRT || t === T.STONE)) this.back[i] = 1;
    const col = { 1: ['#4a422c', '#2a2418'], 2: ['#7b7c59', '#45462f'], 4: ['#8a5d34', '#3d2713'], 5: ['#d9a93f', '#8d641c'] }[t];
    game.debris((tx + 0.5) * D.TILE, (ty + 0.5) * D.TILE, col, 9);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) this.dirty.add(this.i(clamp(tx + dx, 0, this.w - 1), clamp(ty + dy, 0, this.h - 1)));
  }

  stain(px, py, color) {
    const tx = Math.floor(px / D.TILE), ty = Math.floor(py / D.TILE);
    if (!this.inside(tx, ty) || !this.tiles[this.i(tx, ty)]) return;
    const i = this.i(tx, ty);
    let list = this.stains.get(i);
    if (!list) this.stains.set(i, list = []);
    if (list.length < 14) list.push({ x: clamp(Math.floor(px) - tx * D.TILE, 0, 14), y: clamp(Math.floor(py) - ty * D.TILE, 0, 14), c: color });
  }

  // گروه متصل را پیدا می‌کند؛ اگر به کف، فولاد یا توده‌ای بزرگ وصل نباشد می‌ریزد
  settle() {
    if (!this.dirty.size) return;
    const checked = new Set();
    for (const start of this.dirty) {
      if (!this.tiles[start] || checked.has(start)) continue;
      const group = [start], seen = new Set(group);
      let anchored = false;
      for (let n = 0; n < group.length && !anchored; n++) {
        const i = group[n], x = i % this.w, y = (i / this.w) | 0;
        if (y >= this.h - 1 || this.tiles[i] === T.STEEL || group.length > 70) { anchored = true; break; }
        for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (!this.inside(nx, ny)) continue;
          const j = this.i(nx, ny);
          if (this.tiles[j] && !seen.has(j)) { seen.add(j); group.push(j); }
        }
      }
      for (const i of group) checked.add(i);
      if (anchored) continue;
      const cells = group.map(i => ({ x: i % this.w, y: (i / this.w) | 0, t: this.tiles[i] }));
      for (const i of group) { this.tiles[i] = T.EMPTY; this.stains.delete(i); }
      this.falling.push({ cells, off: 0, vy: 0, delay: 0.22 });
    }
    this.dirty.clear();
  }

  update(dt, game) {
    this.settle();
    for (let n = this.falling.length - 1; n >= 0; n--) {
      const f = this.falling[n];
      if (f.delay > 0) { f.delay -= dt; continue; }
      f.vy = Math.min(f.vy + D.GRAVITY * 0.6 * dt, 260);
      f.off += f.vy * dt;
      let landed = false;
      while (f.off >= D.TILE && !landed) {
        if (this.blocked(f)) { landed = true; break; }
        for (const c of f.cells) c.y++;
        f.off -= D.TILE;
      }
      if (!landed && this.blocked(f)) landed = true;
      if (f.cells.every(c => c.y >= this.h)) { this.falling.splice(n, 1); continue; }
      for (const c of f.cells)
        game.crush({ x: c.x * D.TILE + 1, y: c.y * D.TILE + f.off + 4, w: D.TILE - 2, h: D.TILE - 3 }, f.vy);
      if (landed) {
        for (const c of f.cells) if (this.inside(c.x, c.y)) this.set(c.x, c.y, c.t);
        this.falling.splice(n, 1);
        game.shake(Math.min(7, 2 + f.cells.length / 5)); Sound.play(f.cells.length > 8 ? 'boom' : 'dig');
        for (const c of f.cells) if (Math.random() < 0.5) game.dust((c.x + 0.5) * D.TILE, (c.y + 1) * D.TILE, 3);
      }
    }
  }
  blocked(f) { return f.cells.some(c => c.y + 1 < this.h && c.y + 1 >= 0 && this.tiles[this.i(c.x, c.y + 1)] !== T.EMPTY); }
}
