// The game itself, with no screen and no network code in it.
//
// One device is the host: it picks the questions, keeps the clock and adds up
// the scores, then sends everyone a full picture of the game ("state") every
// time something changes, and every two seconds besides. Players only ever
// send "hi" (who I am, and my answer to the current question), over and over,
// so a lost message never matters.
//
// If the host disappears, the next player in the list takes over.

export const TOPIC_IDS = ['start', 'life', 'kim', 'family', 'geo', 'nukes', 'war', 'arts'];
export const hasPicture = q => !!(q.pic || q.pics);
// Two more choices gather questions from all topics. A mix leaves out the
// starter questions, which are too easy for it.
export const GATHERED = ['mix', 'pics'];
export const fits = (q, topic) => (topic === 'mix' ? q.topic !== 'start' : topic === 'pics' ? hasPicture(q) : q.topic === topic);
const PICTURES_PER_ROUND = 3;
export const ROUND_LENGTH = 10;
export const ANSWER_MS = 15000;
export const MAX_PLAYERS = 40;
export const FACES = 12;

const LATE_MS = 1200; // how long after the bell an answer may still arrive
const STATE_EVERY = 2000;
const HI_EVERY = 3000;
const AWAY_MS = 12000;
const GONE_MS = 30000;
const HOST_LOST_MS = 8000;
const NAP_MS = 4000;

// Time to read the question before the answers appear. It is unhurried,
// because not everybody reads at the same speed.
export const readMs = text => Math.min(8000, 2500 + text.length * 50);

// Time to read what comes after the answer. The host can move on sooner, and
// in a solo game nothing happens until the player does.
export const revealMs = (why, more) => Math.min(30000, 6000 + (why.length + Math.max(0, ...(more || []).map(x => x.length))) * 65);

// A right answer is worth 500 to 1000 points, depending only on speed.
export const points = ms => Math.round(1000 - 500 * Math.min(Math.max(ms, 0), ANSWER_MS) / ANSWER_MS);

export function shuffle(list, random = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function pickQuestions(bank, topic, asked, count = ROUND_LENGTH, random = Math.random) {
  const pool = shuffle(bank.filter(q => fits(q, topic)), random);
  const fresh = pool.filter(q => !asked.includes(q.id));
  // Once a topic runs out, questions come round again
  const all = [...fresh, ...pool.filter(q => asked.includes(q.id))];
  const some = topic === 'pics' ? all : fresh.filter(hasPicture).slice(0, PICTURES_PER_ROUND);
  const words = all.filter(q => !hasPicture(q) && !some.includes(q));
  const rest = all.filter(q => !some.includes(q) && !words.includes(q));
  return shuffle([...some, ...words, ...rest].slice(0, count), random).map(q => q.id);
}

/* ---------- Messages from strangers are never trusted ---------- */

const text = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '').slice(0, max) : '');
const whole = (v, min, max) => (Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : min);
export const cleanName = v => text(v, 16).trim().replace(/\s+/g, ' ') || 'Comrade';
export const cleanId = v => (typeof v === 'string' && /^[a-z0-9]{8,24}$/.test(v) ? v : null);
export const cleanCode = v => {
  const code = String(v || '').toUpperCase().replace(/[^A-Z]/g, '');
  return /^[BCDFGHJKLMNPQRSTVWXZ]{4}$/.test(code) ? code : null;
};
export const cleanTopic = v => (GATHERED.includes(v) || TOPIC_IDS.includes(v) ? v : 'mix');

const PHASES = ['lobby', 'read', 'draw', 'reveal', 'results'];

export function cleanState(s) {
  if (!s || typeof s !== 'object' || !cleanId(s.host) || !PHASES.includes(s.phase)) return null;
  const players = (Array.isArray(s.players) ? s.players : []).slice(0, MAX_PLAYERS).map(p => cleanId(p?.id) && {
    id: p.id,
    name: cleanName(p.name),
    face: whole(p.face, 0, FACES - 1),
    score: whole(p.score, 0, 1e6),
    total: whole(p.total, 0, 1e7),
    right: whole(p.right, 0, 100),
    gained: whole(p.gained, 0, 1000),
    pick: whole(p.pick ?? -1, -1, 3),
    ms: whole(p.ms, 0, ANSWER_MS),
    done: !!p.done,
    away: !!p.away,
  }).filter(Boolean);
  let q = null;
  if (s.q && typeof s.q === 'object' && Array.isArray(s.q.a) && s.q.a.length === 4) {
    q = {
      id: text(s.q.id, 40), topic: cleanTopic(s.q.topic), q: text(s.q.q, 200), a: s.q.a.map(x => text(x, 80)),
      order: Array.isArray(s.q.order) && [...s.q.order].sort().join() === '0,1,2,3' ? s.q.order.map(Number) : null,
      right: Number.isInteger(s.q.right) ? whole(s.q.right, 0, 3) : null, why: text(s.q.why, 300),
    };
  }
  if (!q && ['read', 'draw', 'reveal'].includes(s.phase)) return null;
  const ids = v => (Array.isArray(v) ? v : []).slice(0, 400).map(x => text(x, 40));
  return {
    host: s.host, epoch: whole(s.epoch, 0, 1e6), seq: whole(s.seq, 0, 1e9), phase: s.phase,
    open: !!s.open, topic: cleanTopic(s.topic), round: whole(s.round, 0, 1000), qi: whole(s.qi, 0, 50),
    count: whole(s.count, 1, 50), dur: whole(s.dur, 0, 60000), elapsed: whole(s.elapsed, 0, 60000),
    q, players, asked: ids(s.asked), queue: ids(s.queue), banned: ids(s.banned),
  };
}

/* ---------- The game ---------- */

const newPlayer = ({ id, name, face }) => ({
  id, name: cleanName(name), face: whole(face, 0, FACES - 1),
  score: 0, total: 0, right: 0, gained: 0, pick: -1, ms: 0, done: false, away: false,
});

export class Game {
  // me: {id, name, face}. send: puts a message on the wire, or does nothing
  // in a solo game. onChange: redraw. Pass `resume` to carry on after a reload.
  constructor({ bank, me, send = () => {}, onChange = () => {}, onEnd = () => {}, host = false, open = true, topic = 'mix', solo = false, resume = null, now = () => Date.now(), random = Math.random }) {
    Object.assign(this, { bank, me, send, onChange, onEnd, solo, now, random });
    this.byId = new Map(bank.map(q => [q.id, q]));
    this.state = null;
    this.answers = new Map(); // player id -> {key, pick, ms}, for this question
    this.heard = new Map(); // player id -> when
    this.hostHeard = now();
    this.mine = null;
    this.started = now();
    this.lastState = 0;
    this.lastHi = 0;
    if (resume) {
      this.state = resume;
      this.phaseAt = now() - resume.elapsed;
      this.claim = resume.host === me.id; // taken up on the first tick
    } else if (host) {
      this.state = {
        host: me.id, epoch: 1, seq: 0, phase: 'lobby', open, topic, round: 0, qi: 0, count: ROUND_LENGTH,
        dur: 0, elapsed: 0, q: null, players: [newPlayer(me)], asked: [], queue: [], banned: [],
      };
      this.phaseAt = now();
    }
  }

  get isHost() { return this.state?.host === this.me.id; }
  get key() { const s = this.state; return s && `${s.round}:${s.qi}:${s.q?.id}`; }
  get self() { return this.state?.players.find(p => p.id === this.me.id); }
  get elapsed() { return this.now() - this.phaseAt; }
  get left() { return Math.max(0, this.state.dur - this.elapsed); }

  /* ----- everyone ----- */

  // Call this often: it runs the clock.
  tick() {
    if (this.ended) return;
    const t = this.now();
    const gap = t - (this.lastTick ?? t);
    this.lastTick = t;
    if (gap > NAP_MS && !this.solo) {
      // This phone was asleep. Others may have moved on or taken over, so
      // listen for a moment before deciding that anyone is missing.
      this.hostHeard = t;
      for (const id of this.heard.keys()) this.heard.set(id, t);
      this.holdUntil = t + 2500;
    }
    if (this.isHost && t < (this.holdUntil || 0)) return;
    if (this.isHost) {
      if (this.claim) { this.claim = false; this.takeOver(); }
      this.hostTick(t);
    } else {
      // The screen moves from "read" to "draw" by itself, so that a slow
      // network never eats into anyone's answering time.
      if (this.state?.phase === 'read' && this.elapsed >= this.state.dur) this.enter('draw', ANSWER_MS);
      if (t - this.lastHi >= HI_EVERY) this.hi();
      if (this.state) this.watchHost(t);
    }
  }

  hi() {
    this.lastHi = this.now();
    this.send({ t: 'hi', name: this.me.name, face: this.me.face, ans: this.mine?.key === this.key ? this.mine : null });
  }

  answer(pick) {
    const s = this.state;
    if (s?.phase !== 'draw' || this.mine?.key === this.key || !this.self || this.left <= 0) return false;
    this.mine = { key: this.key, pick, ms: Math.round(this.elapsed) };
    if (this.isHost) this.take(this.me.id, this.mine);
    else this.hi();
    this.onChange();
    return true;
  }

  get myPick() { return this.mine?.key === this.key ? this.mine.pick : -1; }

  receive(msg) {
    if (this.ended) return;
    const from = cleanId(msg?.from);
    if (!from || from === this.me.id) return;
    if (msg.t === 'state') this.hear(from, cleanState(msg.state));
    else if (msg.t === 'hi') this.meet(from, msg);
    else if (msg.t === 'bye') this.farewell(from);
  }

  hear(from, next) {
    if (!next || next.host !== from) return;
    const cur = this.state;
    if (cur) {
      if (next.epoch < cur.epoch) return;
      if (next.epoch === cur.epoch) {
        if (next.host !== cur.host && next.host > cur.host) return;
        if (next.host === cur.host && next.seq < cur.seq) return;
      }
    }
    this.hostHeard = this.now();
    if (next.banned.includes(this.me.id)) return this.finish('removed');
    const place = s => `${s.round}:${s.qi}:${s.phase}`;
    const early = cur && this.phaseAhead(cur, next);
    if (early) {
      // We already moved on to answering: keep our own clock
      next.phase = cur.phase; next.dur = cur.dur;
    } else if (!cur || place(cur) !== place(next)) {
      this.phaseAt = this.now() - next.elapsed;
    }
    if (cur && `${cur.round}:${cur.qi}` !== `${next.round}:${next.qi}`) this.answers.clear();
    this.state = next;
    this.onChange();
  }

  phaseAhead(cur, next) {
    return cur.round === next.round && cur.qi === next.qi && cur.phase === 'draw' && next.phase === 'read';
  }

  // Everyone keeps note of the answers, in case they have to take over.
  meet(from, msg) {
    if (!this.state) return;
    this.heard.set(from, this.now());
    const ans = msg.ans;
    if (ans && typeof ans === 'object' && ans.key === this.key) {
      this.take(from, { key: this.key, pick: whole(ans.pick, 0, 3), ms: whole(ans.ms, 0, ANSWER_MS) });
    }
    if (!this.isHost) return;
    const s = this.state;
    if (s.banned.includes(from)) { this.broadcast(); return; }
    const name = cleanName(msg.name), face = whole(msg.face, 0, FACES - 1);
    const p = s.players.find(x => x.id === from);
    if (!p) {
      if (s.players.length >= MAX_PLAYERS) return;
      s.players.push(newPlayer({ id: from, name, face }));
      this.changed();
    } else if (p.away || p.name !== name || p.face !== face) {
      Object.assign(p, { away: false, name, face });
      this.changed();
    }
  }

  farewell(from) {
    if (!this.state) return;
    this.heard.delete(from);
    if (this.isHost) this.drop(from);
    else if (from === this.state.host) {
      const mine = this.heirs().findIndex(p => p.id === this.me.id);
      this.hostHeard = this.now() - HOST_LOST_MS; // no need to wait
      if (mine === 0) this.takeOver();
      else if (mine < 0) this.finish('over');
    }
  }

  leave() {
    this.send({ t: 'bye' });
    this.finish('left');
  }

  finish(why) {
    if (this.ended) return;
    this.ended = why;
    this.onEnd(why);
  }

  /* ----- when the host disappears ----- */

  heirs() { return this.state.players.filter(p => p.id !== this.state.host && !p.away); }

  watchHost(t) {
    const quiet = t - this.hostHeard;
    if (quiet < HOST_LOST_MS) return;
    const place = this.heirs().findIndex(p => p.id === this.me.id);
    if (place >= 0 && quiet >= HOST_LOST_MS + place * 4000) this.takeOver();
  }

  get hostQuiet() { return !this.isHost && this.now() - this.hostHeard > 5000; }

  takeOver() {
    const s = this.state, old = s.host;
    s.host = this.me.id;
    s.epoch++;
    s.seq = 0;
    if (!s.players.some(p => p.id === this.me.id)) s.players.push(newPlayer(this.me));
    if (old !== this.me.id) {
      const p = s.players.find(x => x.id === old);
      if (p) p.away = true;
    }
    const t = this.now();
    for (const p of s.players) this.heard.set(p.id, t);
    // Answers that reached us count, including our own
    if (this.mine?.key === this.key) this.take(this.me.id, this.mine);
    for (const [id, a] of this.answers) if (a.key === this.key) this.mark(id);
    this.changed();
  }

  /* ----- host only ----- */

  take(id, ans) {
    if (this.answers.get(id)?.key === ans.key) return; // the first answer counts
    if (this.isHost && !['read', 'draw'].includes(this.state.phase)) return;
    this.answers.set(id, ans);
    if (this.isHost) { this.mark(id); this.changed(); }
  }

  mark(id) {
    const p = this.state.players.find(x => x.id === id);
    if (p) p.done = true;
  }

  broadcast() {
    const s = this.state;
    s.seq++;
    s.elapsed = Math.round(this.elapsed);
    this.lastState = this.now();
    this.send({ t: 'state', state: s });
  }

  changed() { this.broadcast(); this.onChange(); }

  enter(phase, dur) {
    this.state.phase = phase;
    this.state.dur = dur;
    this.phaseAt = this.now();
    if (this.isHost) this.changed();
    else this.onChange();
  }

  hostTick(t) {
    const s = this.state;
    let moved = false;
    for (const p of [...s.players]) {
      if (p.id === this.me.id) continue;
      const quiet = t - (this.heard.get(p.id) ?? this.started);
      if (!p.away && quiet > AWAY_MS) { p.away = true; moved = true; }
      if (s.phase === 'lobby' && quiet > GONE_MS) { s.players.splice(s.players.indexOf(p), 1); moved = true; }
    }
    if (moved) this.changed();

    if (s.phase === 'read' && this.elapsed >= s.dur) this.enter('draw', ANSWER_MS);
    else if (s.phase === 'draw') {
      const here = s.players.filter(p => !p.away);
      const all = here.length > 0 && here.every(p => p.done);
      if (all || this.elapsed >= s.dur + (this.solo ? 0 : LATE_MS)) this.reveal();
    } else if (s.phase === 'reveal' && !this.solo && this.elapsed >= s.dur) this.next();

    // Also the sign that the host is alive, so it has to go out in every phase
    if (!this.solo && t - this.lastState >= STATE_EVERY) this.broadcast();
  }

  startRound(topic = this.state.topic) {
    const s = this.state;
    if (!this.isHost || !['lobby', 'results'].includes(s.phase)) return;
    s.topic = cleanTopic(topic);
    s.round++;
    s.queue = pickQuestions(this.bank, s.topic, s.asked, ROUND_LENGTH, this.random);
    s.count = s.queue.length;
    s.players = s.players.filter(p => !p.away);
    for (const p of s.players) Object.assign(p, { score: 0, right: 0 });
    this.ask(0);
  }

  ask(qi) {
    const s = this.state;
    const q = this.byId.get(s.queue[qi]);
    if (!q) return qi < s.queue.length ? this.ask(qi + 1) : this.enter('results', 0);
    s.qi = qi;
    s.asked = [...s.asked.filter(id => id !== q.id), q.id];
    const order = shuffle([0, 1, 2, 3], this.random);
    s.q = { id: q.id, topic: q.topic, q: q.q, a: order.map(i => q.a[i]), order, right: null, why: '' };
    this.answers.clear();
    for (const p of s.players) Object.assign(p, { gained: 0, pick: -1, ms: 0, done: false });
    this.enter('read', readMs(q.q));
  }

  reveal() {
    const s = this.state;
    const full = this.byId.get(s.q.id);
    // Only missing if we took over from a host with newer questions than ours
    if (!full) return this.next();
    s.q.right = s.q.a.indexOf(full.a[0]);
    s.q.why = full.why;
    for (const p of s.players) {
      const a = this.answers.get(p.id);
      if (!a || a.key !== this.key) continue;
      p.pick = a.pick;
      p.ms = a.ms;
      if (a.pick === s.q.right) {
        p.gained = points(a.ms);
        p.score += p.gained;
        p.total += p.gained;
        p.right++;
      }
    }
    this.enter('reveal', revealMs(full.why, full.more));
  }

  next() {
    const s = this.state;
    if (!this.isHost || s.phase === 'lobby' || s.phase === 'results') return;
    if (s.qi + 1 < s.queue.length) this.ask(s.qi + 1);
    else this.enter('results', 0);
  }

  drop(id) {
    const s = this.state;
    const p = s.players.find(x => x.id === id);
    if (!p) return;
    if (s.phase === 'lobby') s.players.splice(s.players.indexOf(p), 1);
    else p.away = true;
    this.changed();
  }

  remove(id) {
    const s = this.state;
    if (!this.isHost || id === this.me.id) return;
    s.banned.push(id);
    s.players = s.players.filter(p => p.id !== id);
    this.changed();
  }

  setTopic(topic) {
    if (!this.isHost || !['lobby', 'results'].includes(this.state.phase)) return;
    this.state.topic = cleanTopic(topic);
    this.changed();
  }

  setOpen(open) {
    if (!this.isHost) return;
    this.state.open = !!open;
    this.changed();
  }
}

export const ranked = (players, by = 'score') => [...players].sort((a, b) => b[by] - a[by] || b.right - a.right || (a.id < b.id ? -1 : 1));
