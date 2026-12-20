// Carries messages between phones.
//
// GitHub Pages only hands out files, so it can't pass live messages from one
// player to another. Two free public MQTT relays do that instead. Everything
// is sent through both and the copies are thrown away, so the game goes on if
// one of them is down. The relays are open to anyone and nothing is stored.

import { Mqtt } from './mqtt.js';
import { cleanCode, cleanId, cleanName, cleanTopic } from './game.js';

const local = new URLSearchParams(globalThis.location?.search || '').get('relay');
export const RELAYS = local && /^ws:\/\/(localhost|127\.0\.0\.1):\d+$/.test(local)
  ? [local] // for the tests
  : ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'];

const BASE = 'kim-hoot/1';
const LOBBY = `${BASE}/lobby`;
const BEACON_MS = 3000;
const LISTED_MS = 10000;
const MAX_LISTED = 50;

const rand = n => {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), b => chars[b % 36]).join('');
};
export const newId = () => rand(16);
export const newCode = () => {
  const chars = 'BCDFGHJKLMNPQRSTVWXZ'; // no vowels, so no accidental words
  return Array.from(crypto.getRandomValues(new Uint8Array(4)), b => chars[b % 20]).join('');
};

export class Net {
  constructor(myId) {
    this.id = myId;
    this.links = [];
    this.handlers = new Map();
    this.seen = new Set();
    this.onStatus = () => {};
  }

  start() {
    if (this.links.length) { this.links.forEach(l => l.wake()); return; }
    this.links = RELAYS.map(url => new Mqtt(url, {
      onMessage: (topic, raw) => this.receive(topic, raw),
      onStatus: () => this.onStatus(this.ready),
    }));
    for (const topic of this.handlers.keys()) this.links.forEach(l => l.subscribe(topic));
  }

  get ready() { return this.links.some(l => l.ready); }

  receive(topic, raw) {
    const handler = this.handlers.get(topic);
    if (!handler || raw.length > 60000) return;
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    if (!msg || typeof msg !== 'object' || typeof msg.mid !== 'string' || msg.from === this.id) return;
    if (this.seen.has(msg.mid)) return;
    this.seen.add(msg.mid);
    if (this.seen.size > 2000) this.seen = new Set([...this.seen].slice(1000));
    handler(msg);
  }

  on(topic, handler) {
    this.handlers.set(topic, handler);
    this.links.forEach(l => l.subscribe(topic));
  }

  off(topic) {
    this.handlers.delete(topic);
    this.links.forEach(l => l.unsubscribe(topic));
  }

  send(topic, msg) {
    const raw = JSON.stringify({ ...msg, from: this.id, mid: rand(10) });
    this.links.forEach(l => l.publish(topic, raw));
  }

  /* ----- one game ----- */

  joinGame(code, onMessage) { this.on(`${BASE}/game/${code}`, onMessage); }
  leaveGame(code) { this.off(`${BASE}/game/${code}`); }
  sendGame(code, msg) { this.send(`${BASE}/game/${code}`, msg); }

  /* ----- the list of open games ----- */

  // Hosts call out every few seconds; a game that goes quiet drops off the list.
  watchLobby(onList) {
    this.stopLobby();
    const games = new Map();
    const list = () => [...games.values()].sort((a, b) => (a.playing - b.playing) || a.first - b.first);
    let last = '';
    const tell = () => {
      const now = JSON.stringify(list().map(({ at, ...g }) => g));
      if (now !== last) { last = now; onList(list()); }
    };
    this.on(LOBBY, msg => {
      const code = cleanCode(msg.code);
      if (msg.t === 'gone' && code) games.delete(code);
      if (msg.t === 'game' && code && cleanId(msg.from) && (games.has(code) || games.size < MAX_LISTED)) {
        games.set(code, {
          code, host: cleanName(msg.name), topic: cleanTopic(msg.topic), playing: !!msg.playing,
          players: Math.min(99, Math.max(1, Math.round(Number(msg.players)) || 1)),
          first: games.get(code)?.first ?? Date.now(), at: Date.now(),
        });
      }
      tell();
    });
    this.lobbyTimer = setInterval(() => {
      for (const [code, g] of games) if (Date.now() - g.at > LISTED_MS) games.delete(code);
      tell();
    }, 1000);
  }

  stopLobby() {
    clearInterval(this.lobbyTimer);
    if (this.handlers.has(LOBBY)) this.off(LOBBY);
  }

  // `describe` returns the line to show, or null to stay off the list.
  advertise(describe) {
    this.stopAdvertising();
    let code = null;
    const call = () => {
      const line = describe();
      if (line) { code = line.code; this.send(LOBBY, { t: 'game', ...line }); }
      else if (code) { this.send(LOBBY, { t: 'gone', code }); code = null; }
    };
    this.adTimer = setInterval(call, BEACON_MS);
    this.adNow = call;
    this.adStop = () => { if (code) this.send(LOBBY, { t: 'gone', code }); };
    call();
  }

  stopAdvertising() {
    clearInterval(this.adTimer);
    this.adStop?.();
    this.adStop = this.adNow = null;
  }
}
