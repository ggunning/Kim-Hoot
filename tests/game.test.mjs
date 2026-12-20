// node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Game, cleanState, pickQuestions, points, ranked, hasPicture, TOPIC_IDS, ANSWER_MS, ROUND_LENGTH } from '../js/game.js';
import { QUESTIONS } from '../data/questions.js';
import { QUESTIONS_DE } from '../data/questions.de.js';
import { TOPICS } from '../data/study.js';
import { STUDY_DE } from '../data/study.de.js';
import { WORDS, localise, setLang } from '../js/i18n.js';
import { ALT, PICTURE_IDS, markup } from '../js/pictures.js';
import { MORE } from '../data/more.js';
import { PHOTOS } from '../data/photos.js';

// A pretend network with a pretend clock
function world() {
  const w = { t: 1e6, games: [], cut: new Set() };
  w.add = (id, opts = {}) => {
    const g = new Game({
      bank: QUESTIONS, me: { id, name: id, face: 1 }, now: () => w.t,
      send: msg => {
        if (w.cut.has(id)) return;
        const raw = JSON.stringify({ ...msg, from: id });
        for (const o of w.games) if (o !== g && !w.cut.has(o.me.id)) o.receive(JSON.parse(raw));
      },
      ...opts,
    });
    w.games.push(g);
    return g;
  };
  w.run = ms => { for (let i = 0; i < ms; i += 100) { w.t += 100; w.games.forEach(g => w.cut.has(g.me.id) || g.tick()); } };
  w.until = (cond, max = 120000) => { for (let i = 0; i < max && !cond(); i += 100) w.run(100); assert.ok(cond(), 'timed out'); };
  return w;
}
const rightPick = g => g.state.q.a.indexOf(QUESTIONS.find(q => q.id === g.state.q.id).a[0]);

test('the question bank is well formed', () => {
  const ids = new Set();
  for (const q of QUESTIONS) {
    assert.ok(TOPIC_IDS.includes(q.topic), q.id);
    assert.ok(!ids.has(q.id), `${q.id} appears twice`);
    ids.add(q.id);
    assert.equal(q.a.length, 4, q.id);
    assert.equal(new Set(q.a).size, 4, `${q.id} has the same answer twice`);
    assert.ok(q.q && q.why && q.q.length <= 120 && q.why.length <= 160, q.id);
    assert.ok(q.a.every(a => a && a.length <= 40), q.id);
  }
  for (const t of TOPIC_IDS) assert.ok(QUESTIONS.filter(q => q.topic === t).length >= 2 * ROUND_LENGTH, t);
  assert.deepEqual(TOPICS.map(t => t.id), TOPIC_IDS);
});

test('everything is there in German too', () => {
  assert.deepEqual(Object.keys(WORDS.de).sort(), Object.keys(WORDS.en).sort());
  assert.deepEqual(Object.keys(QUESTIONS_DE).sort(), QUESTIONS.map(q => q.id).sort());
  for (const [id, [q, a, why]] of Object.entries(QUESTIONS_DE)) {
    assert.equal(a.length, 4, id);
    assert.equal(new Set(a).size, 4, `${id} has the same answer twice`);
    assert.ok(q && why && q.length <= 120 && why.length <= 160 && a.every(x => x && x.length <= 40), id);
  }
  const shape = ([, paras, more = {}]) => [paras.length, more.photo, !!more.caption, more.facts?.length, more.day?.length];
  for (const t of TOPICS) assert.deepEqual(STUDY_DE[t.id].sections.map(shape), t.sections.map(shape), t.id);
});

test('players with different languages see the same question', () => {
  const w = world();
  const a = w.add('hosthost1', { host: true });
  const b = w.add('playerbb1');
  w.run(4000);
  a.startRound();
  while (a.state.phase !== 'results') {
    w.until(() => a.state.phase === 'reveal' && b.state.phase === 'reveal');
    setLang('de');
    const de = localise(b.state.q);
    setLang('en');
    const en = localise(b.state.q);
    assert.equal(en.q, a.state.q.q);
    assert.deepEqual([de.q, de.a[de.right], de.why], [QUESTIONS_DE[en.id][0], QUESTIONS_DE[en.id][1][0], QUESTIONS_DE[en.id][2]]);
    w.until(() => a.state.phase !== 'reveal');
  }
  // A question this phone doesn't know yet is shown as it was sent
  const odd = { id: 'kim-new', a: ['1', '2', '3', '4'], order: [0, 1, 2, 3], q: 'New?', right: 0, why: '' };
  assert.equal(localise(odd), odd);
});

test('faster right answers score more', () => {
  assert.equal(points(0), 1000);
  assert.equal(points(ANSWER_MS), 500);
  assert.ok(points(2000) > points(3000));
});

test('a round asks ten different questions, and the next one asks new ones', () => {
  const one = pickQuestions(QUESTIONS, 'geo', []);
  assert.equal(new Set(one).size, 10);
  assert.ok(one.every(id => id.startsWith('geo-')));
  const two = pickQuestions(QUESTIONS, 'geo', one);
  assert.ok(two.every(id => !one.includes(id)));
});

test('every question has one more detail, in both languages', () => {
  for (const q of QUESTIONS) {
    assert.equal(q.more?.length, 2, q.id);
    assert.ok(q.more.every(x => x && x.length <= 240), q.id);
    assert.notEqual(q.more[0], q.why, q.id);
  }
  assert.deepEqual(Object.keys(MORE).sort(), QUESTIONS.map(q => q.id).sort());
});

test('practising alone, the answer stays until you go on', () => {
  const w = world();
  const a = w.add('hosthost1', { host: true, solo: true, topic: 'kim' });
  a.startRound();
  w.until(() => a.state.phase === 'draw');
  a.answer(0);
  w.run(120000);
  assert.equal(a.state.phase, 'reveal');
  a.next();
  assert.equal(a.state.phase, 'read');
});

test('pictures exist, are described, and turn up in every kind of round', () => {
  for (const q of QUESTIONS) for (const id of [q.pic, ...(q.pics || [])].filter(Boolean)) assert.ok(PICTURE_IDS.includes(id), `${q.id}: ${id}`);
  for (const t of TOPICS) for (const s of t.sections) if (s[2]?.photo) assert.ok(PICTURE_IDS.includes(s[2].photo), s[2].photo);
  for (const q of QUESTIONS) if (q.pics) assert.equal(new Set(q.pics).size, 4, q.id);
  for (const id of PICTURE_IDS) { assert.equal(ALT[id]?.length, 2, id); assert.ok(!/NaN|undefined/.test(markup(id)), id); }
  const pictures = topic => pickQuestions(QUESTIONS, topic, []).filter(id => hasPicture(QUESTIONS.find(q => q.id === id))).length;
  for (const topic of ['mix', ...TOPIC_IDS]) assert.equal(pictures(topic), 3, topic);
  assert.equal(pictures('pics'), 10);
});

test('every photo is there, credited and used, and the app works offline', () => {
  const files = dir => readdirSync(new URL(`../${dir}/`, import.meta.url)).map(f => `${dir}/${f}`);
  assert.deepEqual(files('photos').sort(), Object.keys(PHOTOS).map(k => `photos/${k}.webp`).sort());
  for (const [k, p] of Object.entries(PHOTOS)) {
    assert.ok(p.by && p.page.startsWith('https://commons.wikimedia.org/'), k);
    assert.ok(p.licence === 'Public domain' || p.licenceUrl.startsWith('https://creativecommons.org/licenses/by'), k);
    const shown = TOPICS.some(t => t.sections.some(s => s[2]?.photo === `photo-${k}`));
    assert.ok(shown || QUESTIONS.some(q => q.pic === `photo-${k}`), `${k} is not used`);
  }
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const f of ['js', 'data', 'css', 'photos'].flatMap(files)) assert.ok(sw.includes(`'${f}'`), `${f} is missing from sw.js`);
});

test('a mix has no starter questions', () => {
  assert.ok(pickQuestions(QUESTIONS, 'mix', [], 500).every(id => !id.startsWith('start-')));
  assert.ok(pickQuestions(QUESTIONS, 'start', []).every(id => id.startsWith('start-')));
});

test('three people play a whole round', () => {
  const w = world();
  const a = w.add('hosthost1', { host: true, topic: 'war' });
  const b = w.add('playerbb1'), c = w.add('playercc1');
  w.run(4000);
  assert.equal(a.state.players.length, 3);
  assert.equal(b.state.players.length, 3);
  a.startRound();
  let asked = 0;
  while (a.state.phase !== 'results') {
    w.until(() => [a, b, c].every(g => g.state.phase === 'draw'));
    assert.equal(b.state.q.right, null, 'players are not sent the answer early');
    asked++;
    w.run(1000); assert.ok(b.answer(rightPick(b)));
    assert.ok(!b.answer(0), 'only one answer each');
    w.run(3000); a.answer(rightPick(a));
    if (asked === 1) w.until(() => a.state.phase === 'reveal'); // c runs out of time
    else c.answer((rightPick(c) + 1) % 4);
    w.until(() => a.state.phase === 'reveal');
    assert.equal(c.state.q.right, rightPick(c));
    w.until(() => a.state.phase !== 'reveal');
  }
  w.run(100);
  assert.equal(asked, 10);
  const [first, second, third] = ranked(b.state.players);
  assert.equal(first.id, 'playerbb1'); assert.equal(first.right, 10);
  assert.equal(second.id, 'hosthost1'); assert.equal(second.right, 10);
  assert.ok(first.score > second.score);
  assert.equal(third.score, 0);

  // Totals carry over into another round
  const total = first.total;
  a.startRound('geo');
  w.run(200);
  assert.equal(b.self.score, 0);
  assert.equal(b.self.total, total);
  assert.equal(b.state.topic, 'geo');
});

test('the game goes on when the host vanishes mid-question, and answers still count', () => {
  const w = world();
  const a = w.add('hosthost1', { host: true });
  const b = w.add('playerbb1'), c = w.add('playercc1');
  w.run(4000);
  a.startRound();
  w.until(() => b.state.phase === 'draw' && c.state.phase === 'draw');
  w.cut.add('hosthost1');
  w.run(500);
  c.answer(rightPick(c));
  w.until(() => b.isHost, 20000);
  w.until(() => c.state.phase === 'reveal' && c.state.host === 'playerbb1', 20000);
  assert.ok(c.self.score > 0);
  assert.ok(!c.isHost);
  // The old host comes back as an ordinary player
  w.cut.delete('hosthost1');
  w.run(6000);
  assert.ok(!a.isHost);
  assert.equal([a, b, c].filter(g => g.isHost).length, 1);
  w.until(() => b.state.phase === 'results', 700000);
});

test('nobody takes over while the host is alive and everyone is thinking', () => {
  const w = world();
  const a = w.add('hosthost1', { host: true });
  const b = w.add('playerbb1');
  w.run(4000);
  a.startRound();
  while (a.state.phase !== 'results') { w.run(100); assert.ok(a.isHost && !b.isHost && !b.hostQuiet); }
});

test('leaving hands over at once, and the last one out ends the game', () => {
  const w = world();
  const a = w.add('hosthost1', { host: true });
  const b = w.add('playerbb1');
  w.run(4000);
  a.leave();
  assert.ok(b.isHost);
  assert.equal(a.ended, 'left');
});

test('a host who reloads carries on', () => {
  const w = world();
  const a = w.add('hosthost1', { host: true });
  const b = w.add('playerbb1');
  w.run(4000);
  a.startRound();
  w.until(() => b.state.phase === 'draw');
  const saved = JSON.parse(JSON.stringify(a.state));
  w.games.splice(w.games.indexOf(a), 1);
  w.run(2000);
  const a2 = w.add('hosthost1', { resume: cleanState(saved) });
  w.run(1000);
  assert.ok(a2.isHost && !b.isHost);
  w.until(() => b.state.phase === 'results', 700000);
});

test('someone who was removed stays out', () => {
  const w = world();
  const a = w.add('hosthost1', { host: true });
  const b = w.add('playerbb1');
  w.run(4000);
  a.remove('playerbb1');
  assert.equal(b.ended, 'removed');
  w.run(8000);
  assert.equal(a.state.players.length, 1);
});

test('solo practice works without a network', () => {
  const w = world();
  const a = w.add('hosthost1', { host: true, solo: true, topic: 'kim' });
  a.startRound();
  for (let i = 0; i < 10; i++) {
    w.until(() => a.state.phase === 'draw');
    a.answer(rightPick(a));
    w.run(100);
    assert.equal(a.state.phase, 'reveal');
    a.next();
  }
  assert.equal(a.state.phase, 'results');
  assert.equal(a.self.right, 10);
});

test('rubbish from the network is ignored or cleaned', () => {
  for (const bad of [null, 1, 'x', [], {}, { host: 'hosthost1' }, { host: '<b>', phase: 'lobby' }, { host: 'hosthost1', phase: 'draw' }, { host: 'hosthost1', phase: 'draw', q: { a: [1] } }]) {
    assert.equal(cleanState(bad), null);
  }
  const s = cleanState({ host: 'hosthost1', phase: 'lobby', players: [null, { id: 'x' }, { id: 'playerbb1', name: 'A'.repeat(999), score: 'lots', face: 99 }], asked: 'no' });
  assert.equal(s.players.length, 1);
  assert.equal(s.players[0].name.length, 16);
  assert.equal(s.players[0].score, 0);
  const w = world();
  const a = w.add('hosthost1', { host: true });
  for (const m of [null, {}, { t: 'hi' }, { t: 'hi', from: {} }, { t: 'hi', from: 'playerbb1', ans: 5, name: {} }, { t: 'state', from: 'playerbb1', state: 'x' }]) a.receive(m);
  assert.equal(a.state.players.length, 2);
  assert.ok(a.isHost);
});
