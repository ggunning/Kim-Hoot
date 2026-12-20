// Twelve simple players to choose from: a haircut, a colour and a detail.
import { COLOURS as C } from './mosaic.js';

const HAIR = [
  'M10 17 8 7 12 3h16l4 4-2 10-2-4H12z', // the famous one
  'M9 20C7 8 14 3 20 3s13 5 11 17l-3-7c-5 1-11 0-14-2l-2 2z',
  'M8 27C5 9 12 3 20 3s15 6 12 24h-5l1-14c-5 0-12-1-14-3l-1 17z',
  'M10 16c-3-6 0-9 3-9 1-5 6-5 7-3 2-3 7-1 7 2 4 0 5 5 3 10l-2-3c-5 2-11 2-16 0z',
  'M10 15c0-7 4-10 10-10s10 3 10 10l3 1v2H10z',
  'M18 2h4v6c5 0 8 3 8 9l-3-4H13l-3 4c0-6 3-9 8-9z',
];
const DETAIL = [
  '',
  '<path d="M11 19h7v5h-7zM22 19h7v5h-7zM18 21h4" fill="none" stroke="#14302f" stroke-width="1.6"/>',
  '<path d="M15 26c2-2 8-2 10 0-2 1-8 1-10 0z" fill="#14302f"/>',
];
const SKIN = ['#f3cfae', '#c98f65', '#e8b48c', '#8a5a3c'];
const GROUND = [C.red, C.sky, C.butter, C.green, C.lilac, C.salmon];
const TINT = [C.ink, '#6b3a1e', C.ink, '#b5482a', C.lake, '#4a2a52'];

// Built from the numbers above only, never from anything a player typed
export function face(n, className = 'face') {
  const i = ((n % 12) + 12) % 12, more = Math.floor(i / 6);
  const box = document.createElement('span');
  box.className = className;
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `<svg viewBox="0 0 40 40"><rect width="40" height="40" fill="${GROUND[(i + more * 2) % 6]}"/>
    <path d="M5 40c0-7 6-9 15-9s15 2 15 9z" fill="${i % 2 ? C.white : C.ink}"/>
    <rect x="11" y="9" width="18" height="23" rx="8" fill="${SKIN[(i + more) % 4]}"/>
    <circle cx="16" cy="21" r="1.4" fill="${C.ink}"/><circle cx="24" cy="21" r="1.4" fill="${C.ink}"/>
    <path d="M17 28q3 2 6 0" fill="none" stroke="${C.ink}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="${HAIR[i % 6]}" fill="${TINT[(i + more) % 6]}"/>${DETAIL[(i + more) % 3]}</svg>`;
  return box;
}
