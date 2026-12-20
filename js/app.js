// The screens. Anything that came from another player is only ever put on the
// page as text, never as HTML.

import { QUESTIONS } from '../data/questions.js';
import { LANGUAGES, bank, decimal, getLang, localise, num, setLang, t, topics } from './i18n.js';
import { Game, cleanCode, cleanName, cleanState, ranked, shuffle, ANSWER_MS, FACES, GATHERED, hasPicture } from './game.js';
import { Net, newCode, newId } from './net.js';
import { Mosaic, PICTURES, sweep, COLS, ROWS } from './mosaic.js';
import { face } from './faces.js';
import { PHOTOS } from '../data/photos.js';
import { photoOf, picture, preload } from './pictures.js';
import { isMuted, play, setMuted, unlock } from './sound.js';

const LETTERS = ['A', 'B', 'C', 'D'];
const allTopics = () => {
  const [start, ...rest] = topics();
  return [{ id: 'mix', name: t('mix') }, start, { id: 'pics', name: t('pics') }, ...rest];
};
const topicName = id => (allTopics().find(x => x.id === id) || allTopics()[0]).name;

/* ---------- Small helpers ---------- */

function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k in el && k !== 'list') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter(k => k != null && k !== false));
  return el;
}

const store = {
  get(k, or) { try { return JSON.parse(localStorage.getItem(`kh-${k}`)) ?? or; } catch { return or; } },
  set(k, v) { try { localStorage.setItem(`kh-${k}`, JSON.stringify(v)); } catch { /* private mode */ } },
};
const session = {
  get() { try { return JSON.parse(sessionStorage.getItem('kh-game')); } catch { return null; } },
  set(v) { try { sessionStorage.setItem('kh-game', JSON.stringify(v)); } catch { /* private mode */ } },
  clear() { sessionStorage.removeItem('kh-game'); },
};

setLang(store.get('lang', /^de/i.test(navigator.language) ? 'de' : 'en'));

const main = document.querySelector('main');
const live = document.getElementById('live');
const say = text => { live.textContent = ''; requestAnimationFrame(() => { live.textContent = text; }); };

const saved = session.get();
const me = {
  id: saved?.id || newId(),
  name: store.get('name', ''),
  face: store.get('face', Math.floor(Math.random() * FACES)),
};
store.set('face', me.face);
const net = new Net(me.id);

let game = null;
let code = null; // null in a solo game
let view = null; // {key, update, stop}

function show(key, build) {
  if (view?.key === key) { view.update?.(); return; }
  view?.stop?.();
  view = { key };
  const made = build() || {};
  const el = made.el || made;
  main.replaceChildren(el);
  Object.assign(view, { update: made.update, stop: made.stop });
  scrollTo(0, 0);
}

/* ---------- Pieces used on several screens ---------- */

function soundButton() {
  const b = h('button', { class: 'quiet', type: 'button', onclick: () => { setMuted(!isMuted()); label(); } });
  const label = () => { b.textContent = t(isMuted() ? 'soundOff' : 'soundOn'); };
  label();
  return b;
}

// Kept on this device and never sent to anyone
function settings() {
  return h('section', { class: 'settings' }, h('div', { class: 'choice', role: 'group', 'aria-label': t('language') },
    h('span', {}, t('language')),
    LANGUAGES.map(([id, name]) => h('button', {
      type: 'button', lang: id, 'aria-pressed': String(id === getLang()),
      onclick: () => {
        store.set('lang', id);
        setLang(id);
        redraw();
        document.querySelector('.settings [aria-pressed=true]')?.focus({ preventScroll: true });
      },
    }, name))));
}

const quietNote = () => { document.getElementById('reconnect').textContent = t('quiet'); };
quietNote();

function redraw() {
  const at = scrollY;
  view?.stop?.();
  view = null;
  quietNote();
  if (game) draw(); else route();
  scrollTo(0, at);
}

const bar = (...kids) => h('header', { class: 'bar' }, kids);

function topicPicker(current, onPick, legend) {
  const all = allTopics();
  const buttons = all.map(x => h('button', {
    type: 'button', class: 'topic', 'aria-pressed': String(x.id === current), onclick: () => onPick(x.id),
  }, h('b', {}, x.name)));
  return {
    el: h('section', {}, h('h2', {}, legend), h('div', { class: 'topics' }, buttons)),
    set: id => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(all[i].id === id))),
  };
}

// span, not p: on the flashcards this stands inside a button
const moreBox = text => text && h('span', { class: 'more' }, h('b', {}, t('more')), h('span', {}, text));

function scoreRows(players, by = 'score', limit = Infinity) {
  const order = ranked(players, by);
  const rows = order.map((p, i) => ({ p, place: order.findIndex(o => o[by] === p[by]) + 1, i }));
  const shown = rows.filter(r => r.i < limit || r.p.id === me.id);
  return shown.map(({ p, place }) => h('li', { class: p.id === me.id ? 'me' : '' },
    h('span', { class: 'place' }, String(place)),
    face(p.face),
    h('span', { class: 'who' }, p.name, p.id === me.id && h('small', {}, t('you')), p.away && h('small', {}, t('left'))),
    p.gained > 0 && by === 'score' && game.state.phase === 'reveal' && h('span', { class: 'gain' }, `+${p.gained}`),
    h('span', { class: 'score' }, num(p[by]))));
}

/* ---------- Home ---------- */

let installEvent = null;
let games = [];

function home(message) {
  show('home', () => {
    const hero = h('canvas', { class: 'hero', 'aria-hidden': 'true' });
    const problem = h('p', { class: 'problem', role: 'alert' }, message || '');
    const name = h('input', {
      id: 'name', maxLength: 16, autocomplete: 'off', spellcheck: false, value: me.name, placeholder: t('nameHolder'),
      oninput: () => { me.name = name.value.trim() ? cleanName(name.value) : ''; store.set('name', me.name); problem.textContent = ''; },
    });
    const look = h('button', {
      type: 'button', class: 'look', 'aria-label': t('look'),
      onclick: () => { me.face = (me.face + 1) % FACES; store.set('face', me.face); look.replaceChildren(face(me.face)); },
    }, face(me.face));
    const named = then => () => {
      if (!me.name) { problem.textContent = t('nameFirst'); name.focus(); return; }
      then();
    };

    const list = h('div', { class: 'games' });
    const codeBox = h('input', {
      id: 'code', maxLength: 4, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, placeholder: 'ABCD',
      'aria-label': t('gameCode'),
    });
    const joinCode = h('form', {
      class: 'code-form',
      onsubmit: e => {
        e.preventDefault();
        const c = cleanCode(codeBox.value);
        if (!c) { problem.textContent = t('badCode'); codeBox.focus(); return; }
        named(() => join(c))();
      },
    }, h('label', { htmlFor: 'code' }, t('gotCode')), codeBox, h('button', { type: 'submit' }, t('join')));

    const install = h('div', { class: 'install' });

    const el = h('div', { class: 'home' },
      h('div', { class: 'poster' }, hero,
        h('h1', {}, 'Kim-Hoot'),
        h('p', { class: 'lead' }, t('lead'))),
      h('div', { class: 'desk' },
        settings(),
        h('section', { class: 'you' }, h('label', { htmlFor: 'name' }, t('yourName')),
          h('div', { class: 'name-row' }, look, name),
          h('p', { class: 'hint' }, t('nameHint'))),
        problem,
        h('div', { class: 'go' },
          h('button', { type: 'button', class: 'primary', onclick: named(create) }, t('create')),
          h('button', { type: 'button', onclick: () => practise(store.get('last', 'start')) }, t('practise'))),
        h('section', {}, h('h2', {}, t('openGames')), list, joinCode),
        h('a', { class: 'special', href: '#study/life' }, picture('photo-schoolway', getLang()),
          h('span', {}, h('small', {}, t('special')), h('b', {}, topicName('life')), h('span', {}, topics().find(x => x.id === 'life').line))),
        h('section', {}, h('h2', {}, t('studyFirst')),
          h('p', {}, t('studyWhy')),
          h('ul', { class: 'subjects' }, topics().map(x => h('li', {}, h('a', { href: `#study/${x.id}` },
            h('b', {}, x.name), h('span', {}, x.line)))))),
        install,
        h('p', { class: 'hint' }, h('a', { href: '#credits' }, t('credits')))));

    const m = new Mosaic(hero, COLS, ROWS);
    let n = 0;
    let calmFor = 1; // how many pictures until somebody slips up
    const turn = () => {
      if (m.slip) return; // let the guards finish
      m.show(PICTURES[n % PICTURES.length], sweep[n % sweep.length], calmFor === 0);
      calmFor = calmFor ? calmFor - 1 : 2 + Math.floor(Math.random() * 3);
      n++;
    };
    requestAnimationFrame(turn);
    const timer = setInterval(() => { if (!document.hidden) turn(); }, 5000);

    let drawn = null;
    const update = () => {
      const now = JSON.stringify([games, net.ready, navigator.onLine]);
      if (now !== drawn) {
        drawn = now;
        if (!net.ready) list.replaceChildren(h('p', { class: 'empty' }, t(navigator.onLine ? 'looking' : 'offline')));
        else if (!games.length) list.replaceChildren(h('p', { class: 'empty' }, t('noGames')));
        else {
          list.replaceChildren(...games.map(g => h('button', { type: 'button', class: 'game', onclick: named(() => join(g.code)) },
            h('b', {}, t('gameOf', g.host)),
            h('span', {}, `${topicName(g.topic)}, ${t('players', g.players)}${g.playing ? `, ${t('playing')}` : ''}`),
            h('span', { class: 'join' }, t('join')))));
        }
      }
      const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
      const iphone = /iPhone|iPad/.test(navigator.userAgent);
      const want = standalone ? '' : installEvent ? 'button' : iphone ? 'iphone' : '';
      if (install.dataset.for !== want) {
        install.dataset.for = want;
        install.replaceChildren(...(want === 'button'
          ? [h('button', { type: 'button', onclick: async () => { const e = installEvent; installEvent = null; await e?.prompt(); home(); } }, t('install'))]
          : want === 'iphone' ? [h('p', { class: 'hint' }, t('installIphone'))] : []));
      }
    };
    net.onStatus = () => { if (view?.key === 'home') update(); };
    net.start();
    net.watchLobby(found => { games = found; if (view?.key === 'home') update(); });
    update();
    return { el, update, stop: () => { m.stop(); clearInterval(timer); net.stopLobby(); games = []; } };
  });
}

/* ---------- Studying ---------- */

function studyIndex() {
  show('study', () => h('div', { class: 'page' },
    bar(h('a', { class: 'quiet', href: '#' }, t('home'))),
    h('h1', {}, t('study')),
    h('p', { class: 'lead' }, t('studyLead')),
    h('ul', { class: 'subjects' }, topics().map(x => h('li', {}, h('a', { href: `#study/${x.id}` },
      h('b', {}, x.name), h('span', {}, x.line)))))));
}

// A section is a title and paragraphs, and may also have
//   photo, caption   a picture above the text
//   facts            short facts in a box: [number or word, what it means]
//   day              a timeline: [time, what happens]
function section([title, paras, { photo, caption, facts, day } = {}], i) {
  return h('section', { id: `part-${i}` }, h('h2', {}, title),
    photo && h('figure', {}, picture(photo, getLang()), h('figcaption', {}, caption, ' ', h('small', {}, t('photo', photoOf(photo).by, licenceName(photoOf(photo)))))),
    paras.map(p => h('p', {}, p)),
    day && h('ol', { class: 'day' }, day.map(([when, what]) => h('li', {}, h('b', {}, when), h('span', {}, what)))),
    facts && h('dl', { class: 'facts' }, facts.map(([big, small]) => h('div', {}, h('dt', {}, big), h('dd', {}, small)))));
}

function studyTopic(x) {
  show(`study/${x.id}`, () => {
    const cards = h('div', { class: 'cards' });
    const deal = () => cards.replaceChildren(...shuffle(bank(x.id)).map(q => {
      const back = h('span', { class: 'back', hidden: true }, q.pics && picture(q.pics[0], getLang()), h('b', {}, q.a[0]), h('span', {}, q.why), moreBox(q.more));
      const card = h('button', {
        type: 'button', 'aria-expanded': 'false',
        onclick: () => { back.hidden = !back.hidden; card.setAttribute('aria-expanded', String(!back.hidden)); },
      }, h('span', { class: 'front' }, q.q), q.pic && picture(q.pic, getLang()), back);
      return card;
    }));
    deal();
    const all = topics(), after = all[(all.findIndex(y => y.id === x.id) + 1) % all.length];
    return h('article', { class: 'page read' },
      bar(h('a', { class: 'quiet', href: '#study' }, t('allTopics')), h('a', { class: 'quiet', href: '#' }, t('home'))),
      settings(),
      h('h1', {}, x.name),
      h('p', { class: 'lead' }, x.line),
      x.sections.length > 6 && h('nav', { 'aria-label': t('contents') }, h('ol', { class: 'contents' }, x.sections.map(([title], i) => h('li', {},
        h('button', { type: 'button', class: 'quiet', onclick: () => document.getElementById(`part-${i}`).scrollIntoView({ behavior: 'smooth' }) }, title))))),
      x.sections.map(section),
      h('section', {}, h('h2', {}, t('flashcards')),
        h('p', {}, t('flashHint')), cards,
        h('button', { type: 'button', onclick: deal }, t('shuffle'))),
      h('section', {}, h('h2', {}, t('readMore')),
        h('ul', { class: 'links' }, x.links.map(([text, url]) => h('li', {}, h('a', { href: url, target: '_blank', rel: 'noopener' }, text))))),
      h('div', { class: 'go' },
        h('button', { type: 'button', class: 'primary', onclick: () => practise(x.id) }, t('practiseTopic')),
        h('a', { class: 'button', href: `#study/${after.id}` }, t('nextTopic', after.name))));
  });
}

const licenceName = p => (p.licence === 'Public domain' ? t('publicDomain') : p.licence);

function credits() {
  show('credits', () => h('div', { class: 'page' },
    bar(h('a', { class: 'quiet', href: '#' }, t('home'))),
    h('h1', {}, t('credits')),
    h('p', { class: 'lead' }, t('creditsLead')),
    h('ul', { class: 'credits' }, Object.entries(PHOTOS).map(([id, p]) => h('li', {}, picture(`photo-${id}`, getLang()),
      h('div', {}, h('b', {}, p.by),
        p.licenceUrl ? h('a', { href: p.licenceUrl, target: '_blank', rel: 'noopener' }, p.licence) : h('span', {}, licenceName(p)),
        h('a', { href: p.page, target: '_blank', rel: 'noopener' }, t('original'))))))));
}

/* ---------- Starting, joining and leaving ---------- */

let ticker, wakeLock, shownPhase = '', lastSecond = 0, endMessage = '';

function begin(options, gameCode) {
  code = gameCode;
  shownPhase = '';
  game = new Game({
    bank: QUESTIONS, me, ...options,
    send: msg => { if (code) net.sendGame(code, msg); },
    onChange: () => { keep(); draw(); },
    onEnd: ended,
  });
  if (code) {
    net.start();
    net.joinGame(code, msg => game?.receive(msg));
    net.advertise(() => {
      const s = game?.state;
      if (!s || !game.isHost || !s.open) return null;
      const here = s.players.filter(p => !p.away).length;
      return { code, name: me.name, topic: s.topic, players: here, playing: s.phase !== 'lobby' && s.phase !== 'results' };
    });
  }
  clearInterval(ticker);
  ticker = setInterval(() => { game?.tick(); clock(); }, 100);
  if (location.hash !== '#game') location.hash = 'game';
  stayAwake();
  keep();
  draw();
}

const create = () => begin({ host: true, open: store.get('open', true) }, newCode());
const join = c => begin({}, c);
function practise(topic) {
  begin({ me: { ...me, name: me.name || 'Comrade' }, host: true, solo: true, topic }, null);
  game.startRound();
}

// Remember the game, so that reloading the page drops you back in
function keep() {
  if (code && game && !game.ended) session.set({ id: me.id, code, host: game.isHost, at: Date.now(), state: game.isHost ? game.state : null });
}

function stayAwake() {
  if (!document.hidden && game) navigator.wakeLock?.request('screen').then(l => { wakeLock = l; }, () => {});
}

function ended(why) {
  clearInterval(ticker);
  wakeLock?.release().catch(() => {});
  wakeLock = null;
  net.stopAdvertising();
  if (code) net.leaveGame(code);
  session.clear();
  game = null;
  code = null;
  endMessage = why === 'removed' || why === 'over' ? t(why) : '';
  if (location.hash === '#game') location.hash = '';
  else route();
}

function leave() {
  const s = game?.state;
  const playing = s && code && !['lobby', 'results'].includes(s.phase);
  if (playing && !confirm(t('confirmLeave'))) return false;
  if (game) game.leave();
  return true;
}

/* ---------- The game ---------- */

function draw() {
  if (!game) return;
  const s = game.state;
  if (!s) return searching();
  const phase = `${s.round}:${s.qi}:${s.phase}`;
  const fresh = phase !== shownPhase;
  shownPhase = phase;
  if (fresh) {
    cue(s);
    preload(s.queue.map(id => QUESTIONS.find(q => q.id === id)?.pic));
  }
  if (s.phase === 'lobby') lobby();
  else if (s.phase === 'results') results();
  else question();
}

function cue(s) {
  const q = s.q && localise(s.q);
  if (s.phase === 'read') say(t('sayQuestion', s.qi + 1, q.q));
  if (s.phase === 'draw') { play('draw'); navigator.vibrate?.(30); lastSecond = 99; say(t('draw')); }
  if (s.phase === 'results') play('end');
  if (s.phase === 'reveal') {
    const mine = game.self;
    const won = mine?.gained > 0;
    play(won ? 'right' : 'wrong');
    navigator.vibrate?.(won ? [40, 40, 80] : 200);
    say(`${won ? t('sayRight', mine.gained) : t('sayNone')} ${t('sayAnswer', q.a[s.q.right])} ${q.why}`);
  }
}

const leaveButton = text => h('button', { type: 'button', class: 'quiet', onclick: leave }, text);

function searching() {
  show(`search:${code}`, () => {
    const note = h('p', { class: 'lead' }, t('asking'));
    const timer = setTimeout(() => {
      note.textContent = net.ready
        ? t('nobody')
        : t('noNet');
    }, 9000);
    return { el: h('div', { class: 'page' }, bar(leaveButton(t('back'))), h('h1', {}, t('game', code)), note), stop: () => clearTimeout(timer) };
  });
}

async function invite(button) {
  const url = `${location.origin}${location.pathname}#join/${code}`;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    navigator.share({ title: 'Kim-Hoot', text: t('inviteText', code), url }).catch(() => {});
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    button.textContent = t('copied');
  } catch {
    button.textContent = url;
  }
  setTimeout(() => { button.textContent = t('invite'); }, 4000);
}

function lobby() {
  const host = game.isHost;
  show(`lobby:${host}`, () => {
    const people = h('ul', { class: 'people' });
    const count = h('h2', {});
    const picker = host && topicPicker(game.state.topic, t => game.setTopic(t), t('topic'));
    const wait = h('p', { class: 'lead' });
    const start = h('button', { type: 'button', class: 'primary', onclick: () => game.startRound() }, t('start'));
    const hidden = h('input', { type: 'checkbox', checked: game.state.open, onchange: () => { store.set('open', hidden.checked); game.setOpen(hidden.checked); net.adNow?.(); } });
    const fact = h('p', {});
    const tell = () => {
      const topic = game?.state?.topic;
      // Without its picture a picture question makes no sense here
      const q = topic && shuffle(bank(topic === 'pics' ? 'mix' : topic).filter(x => !hasPicture(x)))[0];
      if (q) fact.replaceChildren(h('b', {}, q.q), h('br'), `${q.a[0]}. ${q.why}`);
    };
    tell();
    const timer = setInterval(tell, 8000);

    let drawn = '';
    const update = () => {
      const s = game.state;
      const now = JSON.stringify(s.players.map(p => [p.id, p.name, p.face, p.away]));
      if (now !== drawn) {
        drawn = now;
        count.textContent = t('players', s.players.length);
        people.replaceChildren(...s.players.map(p => h('li', { class: p.away ? 'away' : '' }, face(p.face),
          h('span', {}, p.name, p.id === me.id && h('small', {}, t('you')), p.id === s.host && p.id !== me.id && h('small', {}, t('host'))),
          host && p.id !== me.id && h('button', { type: 'button', class: 'quiet', 'aria-label': t('removeWho', p.name), onclick: () => game.remove(p.id) }, t('remove')))));
      }
      picker?.set?.(s.topic);
      const boss = s.players.find(p => p.id === s.host)?.name || t('theHost');
      wait.textContent = t('waitStart', boss, topicName(s.topic));
    };
    update();
    return {
      el: h('div', { class: 'page' },
        bar(leaveButton(t(host ? 'close' : 'leave')), soundButton()),
        h('div', { class: 'ticket' }, h('span', {}, t('gameCode')), h('strong', {}, code),
          h('button', { type: 'button', onclick: e => invite(e.currentTarget) }, t('invite'))),
        host ? h('label', { class: 'check' }, hidden, h('span', {}, t('listed'))) : wait,
        h('section', {}, count, people),
        picker?.el,
        host && h('div', { class: 'go sticky' }, start),
        h('section', { class: 'fact' }, h('h2', {}, t('wait')), fact),
        settings()),
      update, stop: () => clearInterval(timer),
    };
  });
}

let timerCards = null, secondsEl = null, nextBar = null;

function question() {
  const s0 = game.state;
  show(`q:${s0.round}:${s0.qi}:${game.isHost}`, () => {
    const strip = h('canvas', { class: 'timer', 'aria-hidden': 'true' });
    const seconds = h('span', { class: 'seconds' });
    const status = h('p', { class: 'status' });
    const after = h('div', { class: 'after' });
    const asked = localise(s0.q);
    const buttons = asked.a.map((text, i) => h('button', {
      type: 'button', class: `answer a${i}`, disabled: true, onclick: () => { if (game.answer(i)) play('pick'); },
    }, h('span', { class: 'letter' }, LETTERS[i]), asked.pics && picture(asked.pics[i], getLang()), h('span', { class: 'text' }), h('span', { class: 'mark' })));
    const score = h('span', { class: 'mine' });

    let was = '';
    const update = () => {
      const s = game.state, mine = game.self, pick = game.myPick;
      score.textContent = mine ? t('points', num(mine.score)) : '';
      const waiting = s.players.filter(p => !p.away && !p.done).length;
      if (s.phase === 'read') status.textContent = t('ready');
      else if (s.phase === 'draw') {
        status.textContent = pick < 0 ? t('draw') : t('locked', decimal(game.mine.ms / 1000)) + (waiting && code ? t('waitMore', waiting) : '');
      }
      status.classList.toggle('shout', s.phase === 'draw' && pick < 0);
      buttons.forEach((b, i) => {
        const open = s.phase !== 'read';
        b.classList.toggle('closed', !open);
        // The words would give a picture away
        b.querySelector('.text').textContent = (asked.pics ? s.phase === 'reveal' : open) ? asked.a[i] : '';
        b.disabled = s.phase !== 'draw' || pick >= 0;
        b.classList.toggle('picked', pick === i);
        if (s.phase === 'reveal') {
          const chosen = (mine?.pick ?? -1) === i;
          b.classList.toggle('right', s.q.right === i);
          b.classList.toggle('wrong', chosen && s.q.right !== i);
          b.querySelector('.mark').textContent = s.q.right === i ? t(chosen ? 'gotIt' : 'rightAnswer') : chosen ? t('yourPick') : '';
        }
      });
      if (s.phase === 'reveal') {
        const now = JSON.stringify(s.players);
        if (now === was) return;
        was = now;
        const won = mine?.gained > 0;
        status.textContent = won ? `+${mine.gained}` : t(mine?.pick >= 0 ? 'wrong' : 'slow');
        status.className = `status verdict ${won ? 'yes' : 'no'}`;
        seconds.textContent = '';
        nextBar = h('span', {});
        const last = s.qi + 1 >= s.count;
        after.replaceChildren(...[
          h('p', { class: 'why' }, localise(s.q).why),
          moreBox(localise(s.q).more),
          photoOf(asked.pic) && h('p', { class: 'hint' }, t('photo', photoOf(asked.pic).by, licenceName(photoOf(asked.pic)))),
          code && h('ol', { class: 'scores' }, scoreRows(s.players, 'score', 5)),
          game.isHost && h('div', { class: 'go sticky' }, h('button', { type: 'button', class: 'primary next', onclick: () => game.next() }, t(last ? 'seeResult' : 'nextQuestion'), nextBar)),
          !game.isHost && h('div', { class: 'next thin' }, nextBar)].filter(Boolean));
        timerCards?.show(() => (won ? 'green' : 'mint'), x => x * 12);
      }
    };
    const el = h('div', { class: `page play${asked.pic || asked.pics ? ' pictured' : ''}` },
      bar(leaveButton(t('leave')), soundButton(), score),
      h('p', { class: 'count' }, t('question', s0.qi + 1, s0.count), h('span', {}, topicName(s0.q.topic))),
      h('h1', { class: 'ask' }, asked.q),
      asked.pic && h('div', { class: 'exhibit' }, picture(asked.pic, getLang())),
      h('div', { class: 'clock' }, strip, seconds),
      status,
      h('div', { class: `answers${asked.pics ? ' gallery' : ''}` }, buttons),
      after);
    timerCards = new Mosaic(strip, 30, 2);
    timerCards.show(() => 'red', x => x * 14);
    secondsEl = seconds;
    update();
    return { el, update, stop: () => { timerCards?.stop(); timerCards = secondsEl = nextBar = null; } };
  });
}

// Ten times a second: turn over the cards whose time is up
function clock() {
  const s = game?.state;
  if (!s) return;
  document.body.classList.toggle('waiting', game.hostQuiet);
  if (s.phase === 'draw' && timerCards) {
    const left = game.left;
    timerCards.show((x, y) => ((x + (y ? 0.5 : 0)) / 30 < left / ANSWER_MS ? 'red' : 'mint'));
    const n = Math.ceil(left / 1000);
    if (secondsEl) secondsEl.textContent = String(n);
    if (n !== lastSecond) { if (n <= 5 && n > 0 && game.myPick < 0) play('tick'); lastSecond = n; }
    const any = document.querySelector('.answer:not(:disabled)');
    if (left <= 0 && any) document.querySelectorAll('.answer').forEach(b => { b.disabled = true; });
  }
  if (s.phase === 'reveal' && nextBar && code) nextBar.style.transform = `scaleX(${Math.min(1, game.elapsed / s.dur)})`;
}

function results() {
  const s0 = game.state;
  show(`results:${s0.round}:${game.isHost}`, () => {
    const host = game.isHost;
    const order = ranked(s0.players), mine = game.self;
    const best = order[0], draws = order.filter(p => p.score === best?.score).length > 1;
    let title, record = '';
    if (code) title = !best?.score ? t('nobodyScored') : draws ? t('tie') : best.id === me.id ? t('youWin') : t('wins', best.name);
    else {
      title = t('outOf', mine.right, s0.count);
      store.set('last', s0.topic);
      const old = store.get(`best-${s0.topic}`, 0);
      if (mine.score > old) { store.set(`best-${s0.topic}`, mine.score); record = old ? t('newRecord', num(old)) : ''; } else record = t('best', num(old));
    }
    const picker = host && topicPicker(s0.topic, t => game.setTopic(t), t('again'));
    const wait = h('p', { class: 'lead' });
    const poster = h('canvas', { class: 'hero small', 'aria-hidden': 'true' });
    const table = h('ol', { class: 'scores' });
    const totals = h('ol', { class: 'scores' });
    const update = () => {
      const s = game.state;
      table.replaceChildren(...scoreRows(s.players));
      totals.replaceChildren(...scoreRows(s.players, 'total'));
      picker?.set?.(s.topic);
      wait.textContent = t('waitRound', s.players.find(p => p.id === s.host)?.name || t('theHost'));
    };
    const el = h('div', { class: 'page' },
      bar(leaveButton(t(code ? 'leave' : 'home')), soundButton()),
      poster,
      h('h1', {}, title),
      h('p', { class: 'lead' }, mine ? t('youGot', mine.right, num(mine.score)) : '', record),
      code && h('section', {}, h('h2', {}, t('round', s0.round)), table),
      code && s0.round > 1 && h('section', {}, h('h2', {}, t('allRounds')), totals),
      host ? [picker.el, h('div', { class: 'go' },
        h('button', { type: 'button', class: 'primary', onclick: () => game.startRound() }, t('start')),
        !code && h('a', { class: 'button', href: GATHERED.includes(s0.topic) ? '#study' : `#study/${s0.topic}` }, t('study')))] : wait,
      settings());
    const m = new Mosaic(poster, COLS, ROWS);
    requestAnimationFrame(() => m.show(PICTURES[best?.id === me.id ? 0 : 1], sweep[1], Math.random() < 0.4));
    update();
    return { el, update, stop: () => m.stop() };
  });
}

/* ---------- Getting around ---------- */

function route() {
  const hash = decodeURIComponent(location.hash.slice(1));
  if (game) {
    if (hash === 'game') { draw(); return; }
    // The Back button, or a link: that means leaving
    if (!leave()) history.pushState(null, '', '#game');
    return;
  }
  const message = endMessage;
  endMessage = '';
  const [page, arg] = hash.split('/');
  if (page === 'study') {
    const x = topics().find(y => y.id === arg);
    if (x) studyTopic(x); else studyIndex();
  } else if (page === 'credits') credits();
  else if (page === 'join' && cleanCode(arg)) {
    const c = cleanCode(arg);
    if (me.name) { history.replaceState(null, '', location.pathname + location.search); join(c); return; }
    home(t('typeNameToJoin', c));
    const box = document.getElementById('code');
    if (box) box.value = c;
    document.getElementById('name')?.focus();
  } else {
    if (hash) history.replaceState(null, '', location.pathname + location.search);
    home(message);
  }
}

addEventListener('hashchange', route);
addEventListener('pointerdown', unlock);
addEventListener('keydown', e => {
  unlock();
  const i = '1234'.indexOf(e.key);
  if (i >= 0 && e.key && !e.repeat && game?.state?.phase === 'draw' && !/INPUT/.test(e.target.tagName)) document.querySelectorAll('.answer')[i]?.click();
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (net.links.length) net.start(); stayAwake(); } });
addEventListener('online', () => { if (net.links.length) net.start(); });
addEventListener('offline', () => { if (view?.key === 'home') view.update(); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; if (view?.key === 'home') view.update(); });

// A reload mid-game keeps #game in the address; any other link goes where it says
if (location.hash === '#game' && saved && cleanCode(saved.code) && Date.now() - saved.at < 120000) {
  const state = saved.host ? cleanState(saved.state) : null;
  begin(state ? { resume: state } : {}, cleanCode(saved.code));
} else {
  session.clear();
  route();
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
