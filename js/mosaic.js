// Pictures made of flipping cards, like the crowd at the mass games.

import { Slip } from './guards.js';

export const COLOURS = {
  red: '#d3222b', deep: '#9c141f', butter: '#f6cf5f', sky: '#8ec3e0', mint: '#b9dccf',
  salmon: '#f4a896', lilac: '#c9b3dc', white: '#fbfdfc', ink: '#14302f', green: '#3f8f6b', lake: '#3f7fae', skin: '#f3cfae',
};

const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const FLIP_MS = 320;

export class Mosaic {
  constructor(canvas, cols, rows) {
    Object.assign(this, { canvas, cols, rows });
    this.g = canvas.getContext('2d');
    this.cells = Array.from({ length: cols * rows }, () => ({ from: 'mint', to: 'mint', at: -1e9 }));
    this.watch = new ResizeObserver(() => this.fit());
    this.watch.observe(canvas);
    this.fit();
  }

  fit() {
    const scale = Math.min(3, devicePixelRatio || 1);
    const w = Math.round(this.canvas.clientWidth * scale), h = Math.round(this.canvas.clientHeight * scale);
    if (!w || !h) return;
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    this.draw();
  }

  // picture(x, y) gives a colour name; delay(x, y) says when that card turns.
  // With slip, somebody in the crowd gets it wrong (see guards.js).
  show(picture, delay = () => 0, slip = false) {
    const now = performance.now();
    this.slip = null;
    const before = slip && !calm?.matches && this.cells.map(c => c.to);
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const c = this.cells[y * this.cols + x], to = picture(x, y);
        if (to === c.to) continue;
        c.from = c.to;
        c.to = to;
        c.at = calm?.matches ? -1e9 : now + delay(x, y);
      }
    }
    if (before) this.slipUp(before, now, delay);
    this.run();
  }

  // Somewhere in the middle, where there is room for the guards
  slipUp(before, now, delay) {
    const x = 6 + Math.floor(Math.random() * (this.cols - 12)), y = 6 + Math.floor(Math.random() * (this.rows - 10));
    const i = y * this.cols + x, from = before[i], right = this.cells[i].to;
    let last = 0;
    for (let cy = 0; cy < this.rows; cy++) for (let cx = 0; cx < this.cols; cx++) last = Math.max(last, delay(cx, cy));
    // Half of them are too slow, the others drop their card
    const wrong = from !== right && Math.random() < 0.5 ? from : null;
    this.slip = new Slip({ x, y, cols: this.cols, from, wrong, right, start: now + delay(x, y), settled: now + last + FLIP_MS });
  }

  run() {
    if (this.frame) return;
    const step = () => {
      this.frame = 0;
      if (this.draw() && this.canvas.isConnected) this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }

  draw() {
    const { g, cols, rows, canvas } = this, now = performance.now();
    const cw = canvas.width / cols, ch = canvas.height / rows, gap = Math.max(1, Math.min(cw, ch) * 0.07);
    let busy = false;
    if (this.slip && now >= this.slip.end) this.slip = null;
    const { slip } = this, odd = slip ? slip.y * cols + slip.x : -1;
    g.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < this.cells.length; i++) {
      if (i === odd) continue;
      const c = this.cells[i], t = (now - c.at) / FLIP_MS;
      if (t < 1) busy = true;
      const k = Math.min(1, Math.max(0, t));
      const tall = Math.abs(Math.cos(k * Math.PI)) * (ch - gap);
      g.fillStyle = COLOURS[k < 0.5 ? c.from : c.to];
      g.fillRect((i % cols) * cw + gap / 2, (Math.floor(i / cols) + 0.5) * ch - tall / 2, cw - gap, tall);
    }
    if (slip) {
      const box = { x: slip.x * cw + gap / 2, y: slip.y * ch + gap / 2, w: cw - gap, h: ch - gap };
      slip.drawCard(g, now, COLOURS, box);
      slip.drawPeople(g, now, box, Math.min(cw, ch), canvas.width);
      busy = true;
    }
    return busy;
  }

  stop() { this.watch.disconnect(); cancelAnimationFrame(this.frame); this.frame = 0; }
}

/* ---------- The pictures, 28 cards wide and 18 high ---------- */

export const COLS = 28, ROWS = 18;

const art = (rows, key, ground) => (x, y) => {
  const left = Math.floor((COLS - rows[0].length) / 2), top = ROWS - rows.length;
  const ch = rows[y - top]?.[x - left];
  return key[ch] || ground(x, y);
};

const rays = (a, b) => (x, y) => (Math.floor((Math.atan2(y - 9, x - 13.5) / Math.PI + 1) * 8) % 2 ? a : b);

// Ten corners, in and out by turns, starting with the tip at the top
const CORNERS = Array.from({ length: 10 }, (_, i) => {
  const a = (i * Math.PI) / 5, r = i % 2 ? 0.42 : 1;
  return [Math.sin(a) * r, -Math.cos(a) * r];
});
function inStar(px, py, r) {
  let inside = false;
  CORNERS.forEach(([ax, ay], i) => {
    const [bx, by] = CORNERS[(i + 1) % 10];
    if ((ay * r > py) !== (by * r > py) && px < ((bx - ax) * r * (py - ay * r)) / ((by - ay) * r) + ax * r) inside = !inside;
  });
  return inside;
}

const star = (x, y) => (inStar(x - 13.5, y - 9.2, 9.6) ? 'butter' : rays('red', 'deep')(x, y));

const mountain = (x, y) => {
  const out = Math.abs(x - 13.5); // the crater rim is the highest part
  const ridge = out < 4 ? 6 : 4.4 + (out - 4) * 0.95 + (x % 3 === 0 ? 0.8 : 0);
  if (y < ridge) return Math.hypot(x - 23, y - 3.5) < 2.8 ? 'red' : 'sky';
  if (out < 4 && y < 8 - (out > 2 ? 1 : 0)) return 'lake';
  if (y < ridge + 2 + (x % 2)) return 'white';
  return y > 14 + (x % 4 === 0) ? 'mint' : 'green';
};

const leader = art([
  '....kkkkkkkk....',
  '..kkkkkkkkkkkk..',
  '..kkkkkkkkkkkk..',
  '..kkkkkkkkkkkk..',
  '...kssssssssk...',
  '...skkssskkss...',
  '...ssssssssss...',
  '...sskssskss....',
  '...ssssssssss...',
  '...psssssssps...',
  '...ssskkkssss...',
  '....ssssssss....',
  '.....ssssss.....',
  '..kkkkwsswkkkk..',
  '.kkkkkkwwkkkkkk.',
  'kkkrkkkkkkkkkkkk',
  'kkkkkkkkkkkkkkkk',
].map(r => r.replace('...sskssskss....', '...ssksssskss...')), { k: 'ink', s: 'skin', w: 'white', r: 'red', p: 'salmon' }, rays('butter', 'salmon'));

const rocket = art([
  '......rr......',
  '.....rrrr.....',
  '.....wwww.....',
  '.....wwww.....',
  '.....wkkw.....',
  '.....wwww.....',
  '.....wwww.....',
  '.....wrrw.....',
  '.....wrrw.....',
  '.....wwww.....',
  '....rwwwwr....',
  '...rrwwwwrr...',
  '...rrkkkkrr...',
  '.....bbbb.....',
  '....bbssbb....',
  '...wbbbbbbw...',
  '.wwwwwbbwwwww.',
], { r: 'red', w: 'white', k: 'ink', b: 'butter', s: 'salmon' }, (x, y) => (y > 13 ? 'lilac' : (x * 7 + y * 13) % 41 === 0 ? 'white' : 'lake'));

export const PICTURES = [star, leader, mountain, rocket];
export const sweep = [
  (x, y) => x * 28 + y * 10,
  (x, y) => Math.hypot(x - 13.5, y - 9) * 55,
  (x, y) => (ROWS - y) * 45 + ((x * 7) % 5) * 12,
  (x, y) => (COLS - x) * 22 + y * 14,
];
