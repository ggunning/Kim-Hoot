// Now and then somebody in the crowd drops their card or turns it too late.
// Two guards march in, drag them away, and somebody new takes their place.

const INK = '#14302f', DARK = '#0b1a19', SKIN = '#f3cfae', PAPER = '#fbfdfc', RED = '#d3222b', BUTTER = '#f6cf5f';
const KEY = { g: '#66753f', d: '#4a5630', r: RED, k: INK, s: SKIN, b: BUTTER, w: PAPER, h: '#2c1d16', n: '#7a4a24' };

// Both guards face right; they are mirrored to walk the other way
const GUARD = [
  '..ggggg..',
  '.ggggggg.',
  '..rrrbr..',
  '..kkkkkk.',
  '..sssks..',
  '...ssss..',
  '..ggggg..',
  '.ggggbgg.',
  '.gdggggg.',
  '.gdkkbkk.',
  '.sdggggs.',
];
const GUARD_LEGS = [
  ['..ddggggk', '..dd...kk', '..dd.....', '..kkk....'], // the goose step
  ['..ddgg...', '..ddgg...', '..dkgk...', '..kkkkk..'],
];
const PERSON = [
  '...hhhh...',
  '..hhhhhh..',
  '..hssssh..',
  's.skssks.s',
  's.ssssss.s',
  'ws.skks.sw',
  '.wwrrrrww.',
  '..wwrrww..',
  '..wwwwww..',
  '..wwwwww..',
];
const PERSON_LEGS = [
  ['..kkkkkk..', '..kk..kk..', '.kk....kk.', '.k......k.'],
  ['..kkkkkk..', '...kkkk...', '..kk.kk...', '..k...kk..'],
];

const clamp = v => Math.min(1, Math.max(0, v));
const FLIP = 320, NOTICE = 1300, GRAB = 650, MARCH = 8.5, DRAG = 6.5; // cards per second

export class Slip {
  // x, y: whose card it is. from: the colour it had. wrong: the colour it is stuck on, or null if it
  // was dropped. start: when they should have turned it. settled: when
  // everyone else has.
  constructor({ x, y, cols, from, wrong, right, start, settled }) {
    Object.assign(this, { x, y, from, wrong, right, start });
    this.dir = x < cols / 2 ? 1 : -1; // in from the nearer side
    const cards = (this.dir > 0 ? x : cols - x) + 5;
    this.enter = Math.max(start, settled) + NOTICE;
    this.arrive = this.enter + (cards / MARCH) * 1000;
    this.away = this.arrive + GRAB;
    this.gone = this.away + (cards / DRAG) * 1000;
    this.fresh = this.away + 900; // the new face pops up
    this.fixed = this.fresh + 900;
    this.end = Math.max(this.gone, this.fixed + FLIP);
  }

  // The place in the picture. box: where the card goes, in pixels
  drawCard(g, now, colours, { x, y, w, h }) {
    const cy = y + h / 2;
    const card = (colour, k) => { g.fillStyle = colour; g.fillRect(x, cy - (h * k) / 2, w, h * k); };
    const dropped = this.wrong ? this.arrive : this.start;
    if (now < dropped) return card(colours[this.wrong || this.from], 1);
    if (now >= this.fixed + FLIP) return card(colours[this.right], 1);

    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.fillStyle = DARK;
    g.fillRect(x, y, w, h);
    if (now < this.arrive + GRAB * 0.3) this.face(g, now, x, y, w, h, 0, KEY.h);
    else if (now >= this.fresh) this.face(g, now, x, y, w, h, 1 - clamp((now - this.fresh) / 250), KEY.n);
    // The dropped card slides out of sight
    const fall = (now - dropped) / 350;
    if (fall < 1) { g.fillStyle = colours[this.wrong || this.from]; g.fillRect(x, y + h * fall * fall, w, h); }
    g.restore();
    if (now >= this.fixed) card(colours[this.right], clamp((now - this.fixed) / FLIP));
  }

  face(g, now, x, y, w, h, low, hair) {
    const f = Math.min(w, h), p = f / 8, left = x + w / 2 - 3 * p, top = y + h - 7 * p + low * h;
    const look = Math.floor(now / 260) % 2 ? 0.5 * p : -0.5 * p;
    g.fillStyle = SKIN;
    g.fillRect(left, top, 6 * p, 8 * p);
    g.fillStyle = hair;
    g.fillRect(left - p / 2, top - p, 7 * p, 2.4 * p);
    g.fillStyle = INK;
    g.fillRect(left + 1.2 * p + look, top + 2.6 * p, 1.1 * p, 1.4 * p);
    g.fillRect(left + 3.7 * p + look, top + 2.6 * p, 1.1 * p, 1.4 * p);
    g.fillRect(left + 2.2 * p, top + 5 * p, 1.6 * p, 1.2 * p);
  }

  // Everyone who walks in front of the picture. u: the size of a card
  drawPeople(g, now, box, u, width) {
    const p = (u * 4.4) / 15, base = box.y + box.h + u * 0.9, mid = box.x + box.w / 2;

    if (now > Math.max(this.start + 300, this.enter - NOTICE) && now < this.enter + 400) {
      // Somebody has noticed
      const s = u * 1.5, bx = mid - s / 2, by = box.y - s * 1.35 - Math.abs(Math.sin(now / 130)) * u * 0.25;
      g.fillStyle = INK; g.fillRect(bx - p * 0.6, by - p * 0.6, s + p * 1.2, s + p * 1.2);
      g.fillStyle = PAPER; g.fillRect(bx, by, s, s);
      g.fillStyle = RED;
      g.fillRect(bx + s * 0.42, by + s * 0.16, s * 0.18, s * 0.42);
      g.fillRect(bx + s * 0.42, by + s * 0.69, s * 0.18, s * 0.17);
    }
    if (now < this.enter || now >= this.gone) return;

    const far = (this.dir > 0 ? mid : width - mid) + u * 5;
    const out = now < this.arrive ? 1 - clamp((now - this.enter) / (this.arrive - this.enter)) : clamp((now - this.away) / (this.gone - this.away));
    const shift = -this.dir * far * out;
    const walking = now < this.arrive || now >= this.away;
    const leaving = now >= this.away;
    const step = walking ? Math.floor(now / 190) % 2 : 1;
    const hop = walking && step === 0 ? p * 0.7 : 0;
    const facing = leaving ? -this.dir : this.dir;

    const grab = clamp((now - this.arrive) / GRAB);
    if (now >= this.arrive + GRAB * 0.3) {
      const k = clamp((grab - 0.3) / 0.7), size = 0.45 + 0.55 * k;
      const kick = Math.floor(now / 120) % 2;
      // Pulled along backwards, heels trailing
      this.sprite(g, [...PERSON, ...PERSON_LEGS[kick]], mid + shift, base - u * 0.35 * k, p * size, 1, leaving ? this.dir * 0.3 : (kick - 0.5) * 0.2);
    }
    for (const side of [-1, 1]) this.sprite(g, [...GUARD, ...GUARD_LEGS[step]], mid + shift + side * u * 2.05, base - hop, p, facing, 0);
  }

  // Draws a figure standing at (x, base), with a pale edge so that it stands
  // out from the cards behind it
  sprite(g, rows, x, base, p, facing, tilt) {
    const n = rows[0].length;
    g.save();
    g.translate(x, base);
    g.rotate(tilt);
    g.scale(facing, 1);
    for (const edge of [p * 0.65, 0]) {
      rows.forEach((row, r) => {
        for (let c = 0; c < n; c++) {
          const colour = KEY[row[c]];
          if (!colour) continue;
          g.fillStyle = edge ? PAPER : colour;
          // A hair wider than one dot, so that no gaps show when it is tilted
          g.fillRect((c - n / 2) * p - edge, (r - rows.length) * p - edge, p * 1.04 + edge * 2, p * 1.04 + edge * 2);
        }
      });
    }
    g.restore();
  }
}
