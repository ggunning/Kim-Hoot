// Every picture in the quiz. Flags, maps and some buildings are drawn here;
// the photos are in /photos and described in data/photos.js. The questions
// name them by id, and photos start with "photo-". The words beside each one describe it to people
// who can't see it, without giving the answer away.

import { PHOTOS } from '../data/photos.js';
import { PICTURES, COLOURS, COLS, ROWS } from './mosaic.js';

const INK = '#14302f', RED = '#c81e28', SKY = '#bfe0ee', SEA = '#8ec3e0', LAND = '#f3efe0', GREY = '#b9c6c1', GREEN = '#3f8f6b', BUTTER = '#f6cf5f';
const rect = (x, y, w, h, f, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${more}/>`;
const disc = (x, y, r, f, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`;
const path = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
const line = (d, s, w, more = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" ${more}/>`;
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

// turn: which way the first tip points, in degrees from the top
function star(x, y, r, f, turn = 0) {
  const p = times(10, i => {
    const a = ((i * 36 + turn) * Math.PI) / 180, d = i % 2 ? r * 0.382 : r;
    return `${i ? 'L' : 'M'}${(x + Math.sin(a) * d).toFixed(2)} ${(y - Math.cos(a) * d).toFixed(2)}`;
  });
  return path(`${p}Z`, f);
}

/* ---------- Flags ---------- */

const bands = (colours, w = 60, h = 40) => {
  const all = colours.reduce((n, [, t]) => n + t, 0);
  let y = 0;
  return colours.map(([c, t]) => { const tall = (t / all) * h, out = rect(0, y, w, tall + 0.05, c); y += tall; return out; }).join('');
};

// The trigrams of the South Korean flag: three bars each, 1 for a broken one
const trigram = (bars, turn, at) => `<g transform="rotate(${turn})">${bars.map((broken, i) => {
  const y = at + i * 4;
  return line(broken ? `M-6 ${y}H-0.5M0.5 ${y}H6` : `M-6 ${y}H6`, '#000', 2);
}).join('')}</g>`;

const flag = (inside, w = 60, h = 40) => ({ box: `0 0 ${w} ${h}`, inside, flag: true });

const FLAGS = {
  // The shape of 2026: 20 to 33, with wider white stripes
  nk: flag(bands([['#024fa2', 3.3], ['#fff', 1.1], ['#ed1c27', 11.2], ['#fff', 1.1], ['#024fa2', 3.3]], 66, 40) + disc(22, 20, 8.9, '#fff') + star(22, 20, 8.9, '#ed1c27'), 66),
  sk: flag(`${rect(0, 0, 60, 40, '#fff')}<g transform="translate(30 20) scale(.8333)">
    ${trigram([0, 0, 0], -56.31, -26)}${trigram([1, 1, 1], -56.31, 18)}${trigram([1, 0, 1], 56.31, -26)}${trigram([0, 1, 0], 56.31, 18)}
    <g transform="rotate(-56.31)">${disc(0, 0, 12, '#cd2e3a')}${path('M0-12A6 6 0 0 0 0 0A6 6 0 0 1 0 12A12 12 0 0 1 0-12Z', '#0047a0')}</g></g>`),
  cn: flag(rect(0, 0, 60, 40, '#ee1c25') + star(10, 10, 6, '#ff0') + [[20, 4], [24, 8], [24, 14], [20, 18]].map(([x, y]) => star(x, y, 2, '#ff0', (Math.atan2(10 - x, y - 10) * 180) / Math.PI)).join('')),
  jp: flag(rect(0, 0, 60, 40, '#fff') + disc(30, 20, 12, '#bc002d')),
  vn: flag(rect(0, 0, 60, 40, '#da251d') + star(30, 20, 12, '#ff0')),
  ru: flag(bands([['#fff', 1], ['#0039a6', 1], ['#d52b1e', 1]])),
  us: flag(times(13, i => rect(0, (i * 40) / 13, 60, 40 / 13 + 0.05, i % 2 ? '#fff' : '#b22234')) + rect(0, 0, 25, (40 * 7) / 13, '#3c3b6e')
    + times(9, r => times(r % 2 ? 5 : 6, c => star((r % 2 ? 4.17 : 2.08) + c * 4.17, 2.15 * (r + 1), 1.25, '#fff')))),
  ch: flag(rect(0, 0, 40, 40, '#da291c') + rect(16.2, 7.5, 7.6, 25, '#fff') + rect(7.5, 16.2, 25, 7.6, '#fff'), 40),
  at: flag(bands([['#ed2939', 1], ['#fff', 1], ['#ed2939', 1]])),
  dk: flag(rect(0, 0, 60, 40, '#c8102e') + rect(19, 0, 6, 40, '#fff') + rect(0, 17, 60, 6, '#fff')),
  th: flag(bands([['#a51931', 1], ['#f4f5f8', 1], ['#2d2a4a', 2], ['#f4f5f8', 1], ['#a51931', 1]])),
  sg: flag(bands([['#ee2536', 1], ['#fff', 1]]) + disc(13, 10, 7.3, '#fff') + disc(16, 10, 7.3, '#ee2536')
    + times(5, i => star(18 + Math.sin(i * 1.2566) * 3.6, 10 - Math.cos(i * 1.2566) * 3.6, 1.5, '#fff'))),
  eu: flag(rect(0, 0, 60, 40, '#039') + times(12, i => star(30 + Math.sin(i * 0.5236) * 13, 20 - Math.cos(i * 0.5236) * 13, 2.3, '#fc0'))),
  un: flag(rect(0, 0, 60, 40, '#4b92db') + [2.6, 5.2, 7.8, 10.4].map(r => disc(30, 18.5, r, 'none', 'stroke="#fff" stroke-width=".55"')).join('')
    + times(4, i => line('M30 8.1V28.9', '#fff', 0.5, `transform="rotate(${i * 45} 30 18.5)"`))
    + path('M29 10c3-1 6 0 7 2l-3 2 1 2-4 1-2-3zM22 16l3-2 2 3-1 4-3-1zM32 20l4-2 2 3-3 4-3-1zM25 23l3-1 1 3-2 1z', '#fff')
    + [1, -1].map(m => `<g transform="translate(30 0) scale(${m} 1)">${line('M2 34C11 32 16 25 14 12', '#fff', 0.8)}${times(6, i => {
      const a = i * 0.34 + 0.15, x = Math.sin(a + 0.35) * 14.6, y = 31.5 - i * 4.1;
      return `<ellipse cx="${(x + 0.8).toFixed(1)}" cy="${y.toFixed(1)}" rx="2.4" ry="1" fill="#fff" transform="rotate(${-20 - i * 13} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    })}</g>`).join('')),
  ussr: flag(rect(0, 0, 60, 40, '#cc0000') + `<g transform="translate(12 12)">${line('M-1.5-6.2A6.3 6.3 0 1 1-5.6 3.8', '#ffd700', 1.9)}${line('M-5.2 3.4L-7.6 6', '#ffd700', 2)}${line('M-3.6-2.6L5.6 6.6', '#ffd700', 1.8)}${path('M-6.6-2.4L-3-6L-1.2-4.2L-4.8-.6Z', '#ffd700')}</g>` + star(12, 3.2, 2.1, '#ffd700') + star(12, 3.2, 1, '#cc0000')),
};

/* ---------- Maps ---------- */

const DMZ = [[126.65, 37.8], [126.7, 37.97], [127.1, 38.3], [127.6, 38.32], [128.2, 38.37], [128.36, 38.61]];
const NORTH = [...DMZ, [127.95, 38.95], [127.5, 39.25], [127.5, 39.65], [128, 39.98], [128.65, 40.2], [129.2, 40.65], [129.72, 40.87], [129.68, 41.4], [129.8, 41.75], [130.3, 42.2], [130.68, 42.3],
  [130.25, 42.88], [129.9, 42.97], [129.7, 42.43], [129.3, 42.42], [128.9, 42.04], [128.05, 41.98], [128.28, 41.55], [128.05, 41.4], [127.25, 41.5], [126.9, 41.78], [126.5, 41.36], [125.95, 40.9], [125, 40.5], [124.4, 40.1],
  [124.4, 39.9], [124.8, 39.65], [125.2, 39.6], [125.4, 39.3], [125.15, 38.8], [125.2, 38.6], [124.95, 38.55], [124.7, 38.1], [125.2, 37.95], [125.3, 37.7], [125.75, 37.75], [126.1, 37.72]];
const SOUTH = [...DMZ, [128.65, 38.15], [129.1, 37.6], [129.4, 37], [129.45, 36.05], [129.35, 35.4], [129, 35.05], [128.4, 34.85], [127.7, 34.75], [127.3, 34.5], [126.55, 34.32], [126.2, 34.75], [126.45, 35.4], [126.6, 35.95], [126.5, 36.5], [126.2, 36.8], [126.75, 37], [126.6, 37.5]];
const JEJU = [[126.17, 33.35], [126.55, 33.53], [126.92, 33.5], [126.8, 33.3], [126.4, 33.23]];
const MAINLAND = [[116, 47], [116, 39], [117.8, 39], [119.3, 39.5], [121, 40.9], [122.2, 40.5], [121.2, 38.8], [122.5, 39.4], [124.4, 39.9], ...[...NORTH.slice(16, 31)].reverse(), [131.2, 42.6], [132, 43.2], [133, 42.75], [135, 43.4], [137, 45], [139, 47]];
const SHANDONG = [[116, 38.2], [118.5, 38], [119.2, 37.2], [120.7, 37.8], [122.6, 37.3], [120.6, 36.1], [119.2, 35], [120.8, 33], [121.9, 31.5], [116, 31.5]];
const JAPAN = [
  [[129.7, 33.2], [130.4, 33.7], [131, 33.9], [131.9, 33.2], [131.4, 31.5], [130.7, 31.1], [130.2, 31.9]],
  [[132.4, 33.7], [133, 34.1], [134.3, 34.35], [134.7, 33.8], [134.2, 33.3], [133, 32.8]],
  [[130.95, 34], [131, 34.4], [132.5, 35.3], [133.3, 35.6], [135.2, 35.75], [136, 35.8], [136.7, 36.8], [137.2, 37.5], [137.2, 36.8], [138.6, 37.4], [139.5, 38.6], [140, 39.8], [140.2, 40.8], [141.4, 41.3], [142, 39.6], [141, 38.2], [140.9, 37], [140.8, 35.7], [139.8, 35], [138.9, 34.7], [137.9, 34.6], [136.8, 34.5], [135.8, 33.5], [135.1, 34.4], [133.9, 34.5], [132.4, 34.2]],
  [[140.1, 41.5], [140.5, 42.4], [140.4, 43.3], [141.4, 43.4], [141.7, 45.4], [143, 44.4], [145.2, 44], [145.4, 43.3], [143.3, 42], [141.8, 42.6]],
];

// The same scale both ways at 38 degrees north
function map(west, south, high, parts) {
  const k = 80 / high, at = ([lon, lat]) => [(lon - west) * 0.788 * k, (south + high - lat) * k];
  const shape = (points, f) => path(`${points.map((p, i) => `${i ? 'L' : 'M'}${at(p).map(v => v.toFixed(1)).join(' ')}`).join('')}Z`, f, `stroke="${INK}" stroke-width=".7" stroke-linejoin="round"`);
  return { box: '0 0 120 80', inside: rect(0, 0, 120, 80, SEA) + parts(shape, at) };
}
const region = red => map(116.5, 30.6, 15.5, shape => shape(MAINLAND, LAND) + shape(SHANDONG, LAND) + shape(NORTH, red === 'nk' ? RED : LAND) + shape(SOUTH, red === 'sk' ? RED : LAND) + JAPAN.map(p => shape(p, red === 'jp' ? RED : LAND)).join(''));
const korea = (extra, north = '#fff') => map(120.3, 33, 10.6, (shape, at) => shape(MAINLAND, GREY) + shape(NORTH, north) + shape(SOUTH, LAND) + shape(JEJU, LAND) + extra(at));
const pin = place => korea(at => { const [x, y] = at(place); return star(x, y, 6.2, INK) + star(x, y, 4.6, RED); });

/* ---------- Places ---------- */

const scene = (inside, sky = SKY) => ({ box: '0 0 120 80', inside: rect(0, 0, 120, 80, sky) + inside });
const ground = (c = '#9cc7ab', y = 70) => rect(0, y, 120, 80 - y, c);

const PLACES = {
  hotel: scene(`${path('M0 70V58h9v-5h10v8h12v-9h8v18zM84 70V56h9v5h9v-9h8v7h10v11z', GREY)}${ground()}
    ${path('M60 5L91 70H29Z', '#5d8ea6')}${path('M60 5L68.500 70H51.500Z', '#89b5c8')}${path('M60 5L91 70H84L60 17L36 70H29Z', '#47738a')}
    ${times(13, i => line(`M${60 - (i + 2) * 2.05} ${15 + i * 4.2}H${60 + (i + 2) * 2.05}`, '#fff', 0.45, 'opacity=".55"'))}${path('M60 5L63.600 12.500H56.400Z', INK)}${rect(26, 67, 68, 4, '#d9d3c3')}`),
  tower: scene(`${ground('#8ec3e0', 71)}${rect(0, 66, 120, 6, '#9cc7ab')}${path('M56 66L57.500 21H62.500L64 66Z', '#efe9da')}${path('M60 21H62.500L64 66H60Z', '#d5cdb9')}
    ${times(8, i => line(`M${57.3 - i * 0.17} ${26 + i * 5}H${62.7 + i * 0.17}`, '#b5ab93', 0.5))}${rect(55.5, 18, 9, 3.4, '#c9a227')}${path('M60 3C66 9 65 14 63 18H57C54 14 55 11 58 8C58 10 59 11 60 11C61 8 60 5 60 3Z', RED)}
    ${path('M42 66L46 60H74L78 66Z', '#d5cdb9')}${[28, 88].map(x => rect(x, 59, 5, 7, '#a59c84') + disc(x + 2.5, 57.5, 1.7, '#a59c84')).join('')}`),
  stadium: scene(`${ground()}<ellipse cx="60" cy="61" rx="54" ry="12" fill="#d5cdb9"/>${rect(10, 50, 100, 12, '#b5ab93')}
    ${times(9, i => { const c = 60 - Math.cos(((i + 0.5) / 9) * Math.PI) * 48, w = 4 + Math.sin(((i + 0.5) / 9) * Math.PI) * 6.5; return path(`M${c - w} 52Q${c - w} 30 ${c} ${29 - w * 0.5}Q${c + w} 30 ${c + w} 52Z`, '#f8fbf9', `stroke="${GREY}" stroke-width="1"`) + path(`M${c - w * 0.6} 52Q${c - w * 0.5} 41 ${c} 40Q${c + w * 0.5} 41 ${c + w * 0.6} 52Z`, '#6d8582'); })}
    ${rect(8, 51, 104, 3, '#f8fbf9')}${times(14, i => rect(13 + i * 7, 56, 3, 7, '#6d8582'))}`),
  arch: scene(`${ground('#d9d3c3', 72)}${path('M26 72V24H94V72H73V52A13 13 0 0 0 47 52V72Z', '#efe9da')}${rect(22, 18, 76, 7, '#d5cdb9')}${rect(28, 11, 64, 7, '#efe9da')}${rect(34, 6, 52, 5, '#d5cdb9')}
    ${line('M47 72V52A13 13 0 0 1 73 52V72', '#b5ab93', 1.5)}${rect(26, 31, 68, 1.2, '#b5ab93')}${[31, 81].map(x => rect(x, 38, 8, 20, '#d5cdb9')).join('')}${times(7, i => disc(48 + i * 4, 28, 0.9, '#b5ab93'))}`),
  volcano: scene(`${disc(98, 16, 8, RED)}${path('M0 62L22 40L36 26L48 30H74L86 24L100 40L120 58V80H0Z', '#6d8582')}${path('M36 26L48 30H74L86 24L95 34L84 38L76 33L62 41L47 34L38 40L28 34Z', '#fbfdfc')}
    <ellipse cx="61" cy="33" rx="21" ry="5.500" fill="#2f6f9e"/><ellipse cx="57" cy="32" rx="11" ry="1.600" fill="#8ec3e0"/>${path('M0 66L30 56L60 62L90 55L120 64V80H0Z', GREEN)}`),
  flagpole: scene(`${path('M0 62L30 48L55 58L85 46L120 60V80H0Z', '#7fb295')}${path('M58.500 70L59.600 8H60.400L61.500 70Z', INK)}${times(6, i => line(`M${59.6 - i * 0.6 - 0.8} ${18 + i * 9}L${60.4 + i * 0.6 + 0.8} ${26 + i * 9}`, INK, 0.5))}
    <svg x="61" y="9" width="33" height="20" viewBox="0 0 66 40">${FLAGS.nk.inside}</svg>${times(7, i => rect(14 + i * 13 + (i > 2 ? 6 : 0), 63, 9, 8, i % 2 ? '#f4a896' : '#f3efe0') + path(`M${13 + i * 13 + (i > 2 ? 6 : 0)} 63l5.500-4 5.500 4z`, '#45605d'))}${ground('#9cc7ab', 71)}`),
  monument: scene(`${ground('#d9d3c3', 72)}${[34, 60, 86].map(x => path(`M${x - 6} 60L${x - 4.500} 30H${x + 4.500}L${x + 6} 60Z`, '#b5ab93') + path(`M${x - 6} 30Q${x - 7} 22 ${x} 22Q${x + 7} 22 ${x + 6} 30Z`, '#a59c84')).join('')}
    ${rect(32.5, 8, 3, 15, '#8d846d')}${rect(27, 6, 14, 6, '#8d846d')}${path('M58.500 23V12H61.500V23Z', '#8d846d')}${path('M57 13Q57 7 60 2Q63 7 63 13Z', INK)}
    ${rect(84.5, 14, 3, 9, '#8d846d')}${line('M86 14.500C97 14 97 2 84 3.500', '#8d846d', 2.6)}<ellipse cx="60" cy="59" rx="46" ry="9" fill="#efe9da" stroke="#b5ab93"/><ellipse cx="60" cy="56.500" rx="38" ry="5" fill="#d5cdb9"/>${rect(10, 68, 100, 4, '#b5ab93')}`),
  cooling: scene(`${path('M62 10Q54 4 62 2Q66-3 74 1Q86-3 88 4Q97 5 92 11Q80 15 62 10Z', '#fff')}${ground()}${path('M40 70Q53 40 47 13H81Q75 40 88 70Z', '#e3ddcd')}${path('M64 13H81Q75 40 88 70H64Z', '#cdc5b1')}<ellipse cx="64" cy="13" rx="17" ry="2.800" fill="#6d8582"/>${times(9, i => line(`M${42 + i * 5.2} 70l2.600-6l2.600 6`, '#8d846d', 0.9))}${rect(8, 52, 24, 18, '#b5ab93')}${rect(12, 40, 4, 12, '#a59c84')}${rect(95, 58, 18, 12, '#b5ab93')}`),
};

/* ---------- Things ---------- */

const bloom = (petals, reach, wide, colour, heart, stem = GREEN) => scene(`${line('M60 42Q62 60 58 80', stem, 3)}${path('M59 66Q74 56 82 64Q72 72 59 70Z', stem)}${path('M60 60Q46 50 38 59Q48 66 59 64Z', stem)}
  ${times(petals, i => `<ellipse cx="60" cy="${32 - reach / 2}" rx="${wide}" ry="${reach / 2}" fill="${colour}" stroke="${INK}" stroke-opacity=".25" stroke-width=".8" transform="rotate(${(i * 360) / petals} 60 32)"/>`)}${heart}`, '#eef4ea');
const emoji = e => ({ box: '0 0 120 80', inside: `${rect(0, 0, 120, 80, '#eef4ea')}<text x="60" y="61" font-size="56" text-anchor="middle" font-family="'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif">${e}</text>` });

const THINGS = {
  begonia: bloom(9, 27, 8, RED, times(7, i => `<ellipse cx="60" cy="23" rx="5" ry="8" fill="#e8505a" transform="rotate(${i * 51.4 + 20} 60 32)"/>`) + disc(60, 32, 5, BUTTER)),
  sunflower: bloom(16, 27, 4, '#f2b705', disc(60, 32, 11, '#5b3716')),
  daisy: bloom(13, 25, 4, '#fff', disc(60, 32, 6.5, '#f2b705')),
  orchid: scene(`${line('M60 40Q64 60 56 80', GREEN, 3)}${path('M57 74Q78 60 90 70Q76 80 57 78Z', GREEN)}${[0, 125, -125].map(a => `<ellipse cx="60" cy="18" rx="6.500" ry="14" fill="#b06ab3" transform="rotate(${a} 60 32)"/>`).join('')}
    ${[1, -1].map(m => path(`M60 32Q${60 + m * 12} 12 ${60 + m * 29} 22Q${60 + m * 28} 40 60 34Z`, '#c98bd0')).join('')}${path('M60 31Q50 38 54 46Q60 52 66 46Q70 38 60 31Z', '#7b2d8b')}${disc(60, 33, 2.6, BUTTER)}`, '#eef4ea'),
  ship: scene(`${rect(0, 58, 120, 22, '#2f6f9e')}${path('M8 46H112L104 64H18Z', INK)}${rect(8.8, 48, 102.5, 1.4, BUTTER)}${rect(24, 38, 74, 8, '#fff')}${rect(32, 32, 58, 6, '#fff')}
    ${[38, 51, 64, 77].map(x => path(`M${x} 32L${x + 1.500} 16H${x + 7.500}L${x + 6} 32Z`, '#d98d3a') + path(`M${x + 1.100} 19.500L${x + 1.500} 14H${x + 7.700}L${x + 7} 19.500Z`, INK)).join('')}${times(20, i => disc(22 + i * 4.2, 53, 0.8, BUTTER))}${line('M18 46V14M104 46V14', INK, 0.9)}${path('M96 66L104 54L110 60L118 50V80H92Z', '#eef7fb')}`),
  radiation: { box: '0 0 120 80', inside: `${rect(0, 0, 120, 80, '#eef4ea')}${path('M60 5L102 75H18Z', '#f2b705', `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`)}${disc(60, 52, 4, INK)}
    ${[0, 120, 240].map(a => path('M52.500 39L48.500 32.070A23 23 0 0 1 71.500 32.070L67.500 39A15 15 0 0 0 52.500 39Z', INK, `transform="rotate(${a + 180} 60 52)"`) + path('M57 46.800L50 34.700A20 20 0 0 1 70 34.700L63 46.800A6 6 0 0 0 57 46.800Z', INK, `transform="rotate(${a + 180} 60 52)"`)).join('')}` },
  portrait: { box: `0 0 ${COLS} ${ROWS}`, inside: times(COLS * ROWS, i => { const x = i % COLS, y = Math.floor(i / COLS); return rect(x + 0.04, y + 0.04, 0.92, 0.92, COLOURS[PICTURES[1](x, y)]); }) },
  train: emoji('🚂'), balloon: emoji('🎈'), bicycle: emoji('🚲'), camel: emoji('🐪'),
  basketball: emoji('🏀'), football: emoji('⚽'), tennis: emoji('🎾'), bowling: emoji('🎳'),
  horse: emoji('🐎'), dog: emoji('🐕'), bird: emoji('🦜'), elephant: emoji('🐘'),
  bull: emoji('🐂'), rooster: emoji('🐓'), pig: emoji('🐖'), cat: emoji('🐈'),
};

/* ---------- Everything, with a description in both languages ---------- */

const MAPS = {
  'map-nk': region('nk'), 'map-sk': region('sk'), 'map-jp': region('jp'),
  'map-pyongyang': pin([125.75, 39.03]), 'map-wonsan': pin([127.45, 39.16]),
  'map-38': korea(at => { const [x1, y] = at([123.2, 38]), [x2] = at([131, 38]); return line(`M${x1} ${y}H${x2}`, RED, 2.4, 'stroke-dasharray="5 2"'); }),
};

const DRAWN = { ...Object.fromEntries(Object.entries(FLAGS).map(([k, v]) => [`flag-${k}`, v])), ...MAPS, ...PLACES, ...THINGS };

export const ALT = {
  ...Object.fromEntries(Object.entries(PHOTOS).map(([k, p]) => [`photo-${k}`, p.alt])),
  'flag-nk': ['Red flag with a red star in a white circle and blue stripes at the top and bottom', 'Rote Flagge mit rotem Stern in weißem Kreis und blauen Streifen oben und unten'],
  'flag-sk': ['White flag with a red and blue circle and black bars in the corners', 'Weiße Flagge mit rot-blauem Kreis und schwarzen Balken in den Ecken'],
  'flag-cn': ['Red flag with one big and four small yellow stars', 'Rote Flagge mit einem großen und vier kleinen gelben Sternen'],
  'flag-jp': ['White flag with a red disc', 'Weiße Flagge mit roter Scheibe'],
  'flag-vn': ['Red flag with one big yellow star', 'Rote Flagge mit einem großen gelben Stern'],
  'flag-ru': ['White, blue and red stripes', 'Weiße, blaue und rote Streifen'],
  'flag-us': ['Red and white stripes with white stars on blue', 'Rote und weiße Streifen mit weißen Sternen auf Blau'],
  'flag-ch': ['Square red flag with a white cross', 'Quadratische rote Flagge mit weißem Kreuz'],
  'flag-at': ['Red, white and red stripes', 'Rote, weiße und rote Streifen'],
  'flag-dk': ['Red flag with a white cross reaching the edges', 'Rote Flagge mit einem weißen Kreuz bis zum Rand'],
  'flag-th': ['Red, white and dark blue stripes', 'Rote, weiße und dunkelblaue Streifen'],
  'flag-sg': ['Red above white, with a crescent moon and five stars', 'Rot über Weiß, mit Halbmond und fünf Sternen'],
  'flag-eu': ['Blue flag with a ring of twelve gold stars', 'Blaue Flagge mit einem Ring aus zwölf goldenen Sternen'],
  'flag-un': ['Light blue flag with a white globe between two branches', 'Hellblaue Flagge mit weißer Weltkugel zwischen zwei Zweigen'],
  'flag-ussr': ['Red flag with a gold hammer, sickle and star', 'Rote Flagge mit goldenem Hammer, Sichel und Stern'],
  'map-nk': ['Map of East Asia. The northern half of the peninsula between China and Japan is red', 'Karte von Ostasien. Die nördliche Hälfte der Halbinsel zwischen China und Japan ist rot'],
  'map-sk': ['Map of East Asia. The southern half of the peninsula between China and Japan is red', 'Karte von Ostasien. Die südliche Hälfte der Halbinsel zwischen China und Japan ist rot'],
  'map-jp': ['Map of East Asia. The long chain of islands in the east is red', 'Karte von Ostasien. Die lange Inselkette im Osten ist rot'],
  'map-pyongyang': ['Map of Korea with a star in the west of the North', 'Karte von Korea mit einem Stern im Westen des Nordens'],
  'map-wonsan': ['Map of Korea with a star on the east coast of the North', 'Karte von Korea mit einem Stern an der Ostküste des Nordens'],
  'map-38': ['Map of Korea with a straight red line across the middle', 'Karte von Korea mit einer geraden roten Linie durch die Mitte'],
  hotel: ['A very tall, pointed glass building shaped like a pyramid', 'Ein sehr hohes, spitzes Gebäude aus Glas in Form einer Pyramide'],
  tower: ['A tall, thin stone tower with a red flame on top', 'Ein hoher, schmaler Turm aus Stein mit einer roten Flamme oben'],
  stadium: ['A huge round building with a roof of white arches like petals', 'Ein riesiges rundes Gebäude mit einem Dach aus weißen Bögen wie Blütenblätter'],
  arch: ['A big white stone arch with stepped layers on top', 'Ein großer weißer Steinbogen mit Stufen obenauf'],
  volcano: ['A snowy mountain with a wide blue lake in its crater', 'Ein verschneiter Berg mit einem breiten blauen See im Krater'],
  flagpole: ['A huge flag on a very tall pole above a small village', 'Eine riesige Flagge an einem sehr hohen Mast über einem kleinen Dorf'],
  monument: ['Three stone fists holding up a hammer, a tool with a pointed tip, and a sickle', 'Drei Fäuste aus Stein halten einen Hammer, ein Werkzeug mit spitzem Ende und eine Sichel'],
  cooling: ['A wide, curved tower with white steam rising from it', 'Ein breiter, geschwungener Turm, aus dem weißer Dampf steigt'],
  begonia: ['A big red flower with many petals', 'Eine große rote Blume mit vielen Blütenblättern'],
  sunflower: ['A yellow flower with a large brown centre', 'Eine gelbe Blume mit großer brauner Mitte'],
  daisy: ['A white flower with a yellow centre', 'Eine weiße Blume mit gelber Mitte'],
  orchid: ['A purple flower with two wide petals and a lip', 'Eine lila Blume mit zwei breiten Blütenblättern und einer Lippe'],
  ship: ['An old ocean liner with four funnels, close to an iceberg', 'Ein altes Passagierschiff mit vier Schornsteinen nahe an einem Eisberg'],
  radiation: ['Yellow warning triangle with a black dot and three black blades', 'Gelbes Warndreieck mit schwarzem Punkt und drei schwarzen Flügeln'],
  portrait: ['Picture of a man with black hair, shaved at the sides, in a dark suit', 'Bild eines Mannes mit schwarzem, an den Seiten rasiertem Haar und dunklem Anzug'],
  train: ['A train', 'Ein Zug'], balloon: ['A balloon', 'Ein Luftballon'], bicycle: ['A bicycle', 'Ein Fahrrad'], camel: ['A camel', 'Ein Kamel'],
  basketball: ['An orange ball with black lines', 'Ein oranger Ball mit schwarzen Linien'], football: ['A black and white ball', 'Ein schwarz-weißer Ball'], tennis: ['A small yellow ball', 'Ein kleiner gelber Ball'], bowling: ['A heavy ball and pins', 'Eine schwere Kugel und Kegel'],
  horse: ['A horse', 'Ein Pferd'], dog: ['A dog', 'Ein Hund'], bird: ['A parrot', 'Ein Papagei'], elephant: ['An elephant', 'Ein Elefant'],
  bull: ['A bull', 'Ein Stier'], rooster: ['A rooster', 'Ein Hahn'], pig: ['A pig', 'Ein Schwein'], cat: ['A cat', 'Eine Katze'],
};

export const photoOf = id => (id?.startsWith('photo-') ? PHOTOS[id.slice(6)] : undefined);
const fileOf = id => `photos/${id.slice(6)}.webp`;
export const PICTURE_IDS = [...Object.keys(DRAWN), ...Object.keys(PHOTOS).map(k => `photo-${k}`)];
export const isFlag = id => !!DRAWN[id]?.flag;
export const markup = id => {
  const p = DRAWN[id];
  if (!p) return '';
  const [, , w, h] = p.box.split(' ');
  // The inner svg cuts off whatever sticks out, such as the rest of China
  return `<svg viewBox="${p.box}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><svg width="${w}" height="${h}" viewBox="${p.box}" overflow="hidden">${p.inside}</svg></svg>`;
};

// Made only from the drawings above, never from anything another player sent
export function picture(id, lang, className = 'picture') {
  const box = document.createElement('span'), words = ALT[id][lang === 'de' ? 1 : 0];
  if (photoOf(id)) {
    box.className = `${className} photo`;
    const img = document.createElement('img');
    img.src = fileOf(id);
    img.alt = words;
    img.width = 840;
    img.height = 560;
    box.append(img);
    return box;
  }
  box.className = `${className}${isFlag(id) ? ' flag' : ''}`;
  box.setAttribute('role', 'img');
  box.setAttribute('aria-label', words);
  box.innerHTML = markup(id);
  return box;
}

// Fetches photos ahead of time, so that nobody waits while the clock runs
const fetched = new Map();
export function preload(ids) {
  for (const id of ids) {
    if (!photoOf(id) || fetched.has(id)) continue;
    const img = new Image();
    img.src = fileOf(id);
    fetched.set(id, img);
  }
}
