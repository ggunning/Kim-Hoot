// Draws the app icons out of the same cards as the game: npm run icons
import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { COLOURS } from '../js/mosaic.js';

const ART = [
  '................',
  '....kkkkkkkk....',
  '..kkkkkkkkkkkk..',
  '..kkkkkkkkkkkk..',
  '..kkkkkkkkkkkk..',
  '...kssssssssk...',
  '...skksssskks...',
  '...ssssssssss...',
  '...ssksssskss...',
  '...ssssssssss...',
  '...pssssssssp...',
  '...ssskkkksss...',
  '....ssssssss....',
  '..kkkkwsswkkkk..',
  '.kkkkkkwwkkkkkk.',
  '.kkbkkkkkkkkkkk.',
];
const KEY = { k: 'ink', s: 'skin', w: 'white', b: 'butter', p: 'salmon' };
const rgb = name => [1, 3, 5].map(i => parseInt(COLOURS[name].slice(i, i + 2), 16));

function png(size, pad) {
  const n = 16 + pad * 2, cell = size / n, gap = Math.max(1, cell * 0.07);
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cx = Math.floor(x / cell), cy = Math.floor(y / cell);
      const ray = Math.floor((Math.atan2(cy + 0.5 - n / 2, cx + 0.5 - n / 2) / Math.PI + 1) * 8) % 2;
      const row = cy - pad < 16 ? ART[cy - pad] : ART[15];
      let name = KEY[row?.[cx - pad]] || (ray ? 'red' : 'deep');
      const edge = x - cx * cell < gap || y - cy * cell < gap;
      let c = rgb(name);
      if (edge) c = c.map(v => Math.round(v * 0.82));
      raw.set(c, y * (size * 3 + 1) + 1 + x * 3);
    }
  }
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0);
  head.writeUInt32BE(size, 4);
  head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

for (const [name, size, pad] of [['icon-192', 192, 0], ['icon-512', 512, 0], ['icon-maskable', 512, 2], ['apple-touch-icon', 180, 0]]) {
  writeFileSync(new URL(`../icons/${name}.png`, import.meta.url), png(size, pad));
}
