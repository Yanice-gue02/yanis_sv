// Liaison entre les téléphones : petit client MQTT 3.1.1 sur WebSocket.
// Les messages passent par des relais publics gratuits, chiffrés avec le code de la salle.
// Chaque message porte l'état complet, donc un message perdu est remplacé par le suivant.
(() => {
  const RELAYS = window.ZAAMA_RELAYS || [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt',
    'wss://test.mosquitto.org:8081/mqtt'
  ];
  const enc = new TextEncoder(), dec = new TextDecoder();
  const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rnd = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => ABC[b % 32]).join('');
  const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  const join = (a, b) => { const u = new Uint8Array(a.length + b.length); u.set(a); u.set(b, a.length); return u; };
  const pack = (type, body) => {
    const head = [type]; let n = body.length;
    do { const d = n % 128; n >>= 7; head.push(n ? d | 128 : d); } while (n);
    return join(head, body);
  };

  class Relay {
    constructor(url, onMsg, onChange) {
      Object.assign(this, { url, onMsg, onChange, subs: new Set(), ok: false, dead: false, wait: 700 });
      this.open();
    }
    open() {
      if (this.dead) return;
      clearTimeout(this.retryT);
      let ws, buf = new Uint8Array(0);
      try { ws = this.ws = new WebSocket(this.url, ['mqtt']); } catch { return this.retry(); }
      ws.binaryType = 'arraybuffer';
      const limit = setTimeout(() => { if (!this.ok) ws.close(); }, 9000);
      ws.onopen = () => ws.send(pack(0x10, [...str('MQTT'), 4, 2, 0, 40, ...str('z' + rnd(14))]));
      ws.onmessage = e => {
        buf = join(buf, new Uint8Array(e.data));
        for (;;) {
          if (buf.length < 2) return;
          let i = 1, len = 0, m = 1, b;
          do { if (i >= buf.length) return; b = buf[i++]; len += (b & 127) * m; m *= 128; } while (b & 128);
          if (buf.length < i + len) return;
          const t = buf[0], p = buf.slice(i, i + len);
          buf = buf.slice(i + len);
          this.got(t, p);
        }
      };
      ws.onclose = () => {
        if (ws !== this.ws) return;
        clearTimeout(limit); clearInterval(this.ping);
        const was = this.ok; this.ok = false;
        if (was) this.onChange();
        this.retry();
      };
    }
    retry() {
      if (this.dead) return;
      clearTimeout(this.retryT);
      this.retryT = setTimeout(() => this.open(), this.wait);
      this.wait = Math.min(this.wait * 1.8, 12000);
    }
    got(t, p) {
      if (t >> 4 === 2) {
        if (p[1]) return this.ws.close();
        this.ok = true; this.wait = 700;
        this.subs.forEach(s => this.askSub(s));
        this.ping = setInterval(() => this.tx(pack(0xC0, [])), 25000);
        this.onChange();
      } else if (t >> 4 === 3) {
        const n = p[0] << 8 | p[1];
        this.onMsg(dec.decode(p.slice(2, 2 + n)), p.slice(2 + n + (t >> 1 & 3 ? 2 : 0)));
      }
    }
    tx(u) { if (this.ws && this.ws.readyState === 1) this.ws.send(u); }
    askSub(s) { this.tx(pack(0x82, [0, 1, ...str(s), 0])); }
    sub(s) { this.subs.add(s); if (this.ok) this.askSub(s); }
    pub(topic, data, keep) { if (this.ok) this.tx(pack(keep ? 0x31 : 0x30, [...str(topic), ...data])); }
    close() { this.dead = true; clearTimeout(this.retryT); clearInterval(this.ping); try { this.ws.close(); } catch {} }
  }

  window.ZNet = class {
    static code() { return rnd(5); }
    static id() { return rnd(10); }
    constructor(code, host) { this.code = code; this.host = host; this.relays = []; }
    async open() {
      const h = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('zaama|' + this.code)));
      this.key = await crypto.subtle.importKey('raw', h.slice(0, 16), 'AES-GCM', false, ['encrypt', 'decrypt']);
      this.base = 'zaama/' + [...h.slice(16, 28)].map(b => b.toString(16).padStart(2, '0')).join('');
      this.relays = RELAYS.map(u => {
        const r = new Relay(u, (t, p) => this.rx(p), () => this.onChange && this.onChange());
        r.sub(this.base + (this.host ? '/p/+' : '/s'));
        return r;
      });
      this.wake = () => {
        if (document.visibilityState === 'visible') this.relays.forEach(r => { if (!r.ok) { r.wait = 700; r.open(); } });
      };
      document.addEventListener('visibilitychange', this.wake);
    }
    async rx(p) {
      let o;
      try {
        const u = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: p.slice(0, 12) }, this.key, p.slice(12));
        o = JSON.parse(dec.decode(u));
      } catch { return; }
      if (this.onData) this.onData(o);
    }
    async send(topic, o, keep) {
      if (!this.key) return;
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key, enc.encode(JSON.stringify(o)));
      const u = join(iv, new Uint8Array(c));
      this.relays.forEach(r => r.pub(this.base + topic, u, keep));
    }
    sendState(o) { return this.send('/s', o, true); }
    sendMe(o) { return this.send('/p/' + o.id, o, false); }
    get up() { return this.relays.some(r => r.ok); }
    close() {
      document.removeEventListener('visibilitychange', this.wake);
      this.relays.forEach(r => r.close());
      this.relays = [];
    }
  };
})();
