// Short sounds made on the spot, so there is nothing to download.
let ctx;
let muted = localStorage.getItem('kh-muted') === '1';

export const isMuted = () => muted;
export function setMuted(v) { muted = v; localStorage.setItem('kh-muted', v ? '1' : '0'); }

// Browsers only allow sound after a tap
export function unlock() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  ctx ||= new Audio();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}

function note(freq, at, length, type = 'square', loud = 0.06) {
  const osc = ctx.createOscillator(), vol = ctx.createGain(), t = ctx.currentTime + at;
  osc.type = type;
  osc.frequency.value = freq;
  vol.gain.setValueAtTime(loud, t);
  vol.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(vol).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length);
}

const TUNES = {
  draw: () => { note(392, 0, 0.09); note(784, 0.08, 0.22); },
  tick: () => note(1100, 0, 0.04, 'square', 0.03),
  pick: () => note(520, 0, 0.07, 'triangle', 0.12),
  right: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.07, 0.2, 'triangle', 0.14)),
  wrong: () => { note(196, 0, 0.2, 'sawtooth', 0.06); note(147, 0.16, 0.35, 'sawtooth', 0.06); },
  end: () => [392, 392, 523, 659, 784].forEach((f, i) => note(f, i * 0.13, 0.28, 'triangle', 0.14)),
};

export function play(name) {
  if (!muted && ctx?.state === 'running') TUNES[name]();
}
