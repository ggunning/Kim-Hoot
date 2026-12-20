// A very small MQTT 3.1.1 client over WebSocket: connect, subscribe, publish
// and keep-alive, all at QoS 0. That is everything the game needs.

const enc = new TextEncoder();
const dec = new TextDecoder();

const str = s => {
  const b = enc.encode(s);
  return [b.length >> 8, b.length & 255, ...b];
};

function packet(type, body) {
  const head = [type];
  let n = body.length;
  do {
    let byte = n % 128;
    n = Math.floor(n / 128);
    if (n) byte |= 128;
    head.push(byte);
  } while (n);
  const out = new Uint8Array(head.length + body.length);
  out.set(head);
  out.set(body, head.length);
  return out;
}

const KEEPALIVE_S = 30;
const MAX_PACKET = 256 * 1024;

export class Mqtt {
  constructor(url, { onMessage, onStatus }) {
    this.url = url;
    this.onMessage = onMessage;
    this.onStatus = onStatus || (() => {});
    this.topics = new Set();
    this.ready = false;
    this.closed = false;
    this.retry = 0;
    this.open();
  }

  open() {
    if (this.closed) return;
    this.buf = new Uint8Array(0);
    let ws;
    try { ws = new WebSocket(this.url, 'mqtt'); } catch { return this.again(); }
    this.ws = ws;
    ws.binaryType = 'arraybuffer';
    this.giveUp = setTimeout(() => ws.close(), 8000);
    ws.onopen = () => {
      const id = 'kh' + Math.random().toString(36).slice(2, 14);
      ws.send(packet(0x10, [...str('MQTT'), 4, 2, 0, KEEPALIVE_S, ...str(id)]));
    };
    ws.onmessage = e => { if (ws === this.ws) this.feed(new Uint8Array(e.data)); };
    ws.onclose = () => { if (ws === this.ws) this.lost(); };
    ws.onerror = () => {};
  }

  lost() {
    clearTimeout(this.giveUp);
    clearInterval(this.pinger);
    this.ws = null;
    if (this.ready) { this.ready = false; this.onStatus(false); }
    this.again();
  }

  again() {
    if (this.closed) return;
    clearTimeout(this.retryTimer);
    this.retryTimer = setTimeout(() => this.open(), Math.min(1000 * 2 ** this.retry++, 15000));
  }

  // Phones freeze pages in the background, and the connection may have died
  // without anyone noticing: check it, or reconnect at once.
  wake() {
    if (this.closed) return;
    this.retry = 0;
    if (!this.ws) { clearTimeout(this.retryTimer); this.open(); return; }
    if (!this.ready) return;
    const ws = this.ws, heard = this.heard;
    this.send(packet(0xc0, []));
    setTimeout(() => { if (ws === this.ws && heard === this.heard) this.abandon(); }, 2500);
  }

  abandon() {
    const ws = this.ws;
    this.lost();
    ws?.close();
  }

  feed(chunk) {
    const joined = new Uint8Array(this.buf.length + chunk.length);
    joined.set(this.buf);
    joined.set(chunk, this.buf.length);
    let at = 0;
    while (joined.length - at >= 2) {
      let len = 0, mul = 1, i = at + 1, byte;
      do {
        if (i >= joined.length) { this.buf = joined.slice(at); return; }
        byte = joined[i++];
        len += (byte & 127) * mul;
        mul *= 128;
      } while (byte & 128 && i - at <= 4);
      if (len > MAX_PACKET) { this.ws.close(); return; }
      if (joined.length - i < len) break;
      this.take(joined[at], joined.subarray(i, i + len));
      at = i + len;
    }
    this.buf = joined.slice(at);
  }

  take(first, body) {
    this.heard = Date.now();
    const type = first >> 4;
    if (type === 2) {
      if (body[1] !== 0) { this.ws.close(); return; }
      clearTimeout(this.giveUp);
      this.ready = true;
      this.retry = 0;
      for (const t of this.topics) this.sendSubscribe(t);
      this.pinger = setInterval(() => {
        if (Date.now() - this.heard > KEEPALIVE_S * 1500) this.abandon();
        else this.send(packet(0xc0, []));
      }, KEEPALIVE_S * 500);
      this.onStatus(true);
    } else if (type === 3) {
      const n = (body[0] << 8) | body[1];
      const topic = dec.decode(body.subarray(2, 2 + n));
      const skip = (first >> 1) & 3 ? 2 : 0;
      this.onMessage(topic, dec.decode(body.subarray(2 + n + skip)));
    }
  }

  send(bytes) {
    if (this.ws?.readyState === 1) this.ws.send(bytes);
  }

  sendSubscribe(topic) { this.send(packet(0x82, [0, 1, ...str(topic), 0])); }

  subscribe(topic) {
    this.topics.add(topic);
    if (this.ready) this.sendSubscribe(topic);
  }

  unsubscribe(topic) {
    this.topics.delete(topic);
    if (this.ready) this.send(packet(0xa2, [0, 2, ...str(topic)]));
  }

  publish(topic, text) {
    if (this.ready) this.send(packet(0x30, [...str(topic), ...enc.encode(text)]));
  }

  close() {
    this.closed = true;
    clearTimeout(this.retryTimer);
    clearTimeout(this.giveUp);
    clearInterval(this.pinger);
    this.send(packet(0xe0, []));
    this.ws?.close();
  }
}
