'use strict';
/* ورودی: دکمه‌های لمسی چندانگشتی + کیبورد */
const Input = (() => {
  const keys = {};
  const touches = new Map();
  const state = { left: false, right: false, up: false, down: false, jump: false, fire: false, special: false, knife: false, s1: false, s2: false };
  const pressed = {};
  let prev = {};
  let taps = [];
  let usingTouch = 'ontouchstart' in window;
  let extra = {};

  const MAP = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
    Space: 'jump', KeyK: 'jump', KeyZ: 'jump', KeyJ: 'fire', KeyX: 'fire',
    KeyL: 'special', KeyC: 'special', KeyI: 'knife', KeyV: 'knife',
    KeyU: 's1', ShiftLeft: 's1', KeyO: 's2', KeyE: 's2',
  };

  // جای دکمه‌ها در مختصات منطقی صفحه
  function layout() {
    const W = D.viewW, H = D.VIEW_H;
    return {
      pad: { x: 54, y: H - 54, r: 44 },
      buttons: [
        { id: 'fire', x: W - 36, y: H - 54, r: 24 },
        { id: 'jump', x: W - 84, y: H - 28, r: 23 },
        { id: 'knife', x: W - 88, y: H - 80, r: 18 },
        { id: 'special', x: W - 40, y: H - 106, r: 18 },
        // دکمه‌های اضافه فقط برای قهرمان‌هایی که لازم دارند
        ...(extra.s1 ? [{ id: 's1', x: W - 132, y: H - 28, r: 18 }] : []),
        ...(extra.s2 ? [{ id: 's2', x: W - 134, y: H - 74, r: 18 }] : []),
      ],
      pause: { x: W / 2, y: 13, r: 13 },
    };
  }

  function toLogical(e) {
    return { x: e.clientX / window.innerWidth * D.viewW, y: e.clientY / window.innerHeight * D.VIEW_H };
  }

  function attach(canvas) {
    window.addEventListener('keydown', e => {
      Sound.unlock();
      if (MAP[e.code]) { keys[MAP[e.code]] = true; e.preventDefault(); usingTouch = false; }
      if (e.code === 'Escape' || e.code === 'KeyP') pressed.pauseKey = true;
      if (e.code === 'Enter' || e.code === 'Space') pressed.confirm = true;
    });
    window.addEventListener('keyup', e => { if (MAP[e.code]) keys[MAP[e.code]] = false; });
    window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; touches.clear(); });

    canvas.addEventListener('pointerdown', e => {
      e.preventDefault(); Sound.unlock();
      if (e.pointerType !== 'mouse') usingTouch = true;
      const p = toLogical(e), L = layout();
      let role = null;
      if (p.x < D.viewW * 0.42 && p.y > D.VIEW_H * 0.35) role = 'pad';
      else if (p.x > D.viewW * 0.56 && p.y > D.VIEW_H * 0.35) role = 'btn';
      touches.set(e.pointerId, { ...p, role });
      taps.push(p);
      if (Math.hypot(p.x - L.pause.x, p.y - L.pause.y) < L.pause.r + 6) pressed.pauseKey = true;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* اختیاری */ }
    });
    canvas.addEventListener('pointermove', e => {
      const t = touches.get(e.pointerId);
      if (t) Object.assign(t, toLogical(e));
    });
    const end = e => touches.delete(e.pointerId);
    canvas.addEventListener('pointerup', e => { Sound.unlock(); end(e); });   // iOS صدا را با برداشتن انگشت باز می‌کند
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  function update() {
    const L = layout();
    for (const k in state) state[k] = !!keys[k];
    for (const t of touches.values()) {
      if (t.role === 'pad') {
        const dx = t.x - L.pad.x, dy = t.y - L.pad.y;
        if (dx < -10) state.left = true;
        if (dx > 10) state.right = true;
        if (dy < -20) state.up = true;
        if (dy > 20) state.down = true;
      } else if (t.role === 'btn') {
        // نزدیک‌ترین دکمه، تا انگشت بتواند بین دکمه‌ها سُر بخورد
        let best = null, bd = 1e9;
        for (const b of L.buttons) {
          const d = Math.hypot(t.x - b.x, t.y - b.y) - b.r;
          if (d < bd) { bd = d; best = b; }
        }
        if (bd < 16) state[best.id] = true;
      }
    }
    for (const k in state) { pressed[k] = state[k] && !prev[k]; }
    prev = { ...state };
  }

  function consume() { pressed.pauseKey = false; pressed.confirm = false; taps = []; for (const k in state) pressed[k] = false; }

  return { state, pressed, attach, update, consume, layout, setExtra(e) { extra = e || {}; }, get extra() { return extra; }, get taps() { return taps; }, get usingTouch() { return usingTouch; } };
})();
