// زعما؟ : moteur du jeu (l'hôte décide de tout) et écrans.
{
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('zaama.' + k)) ?? d; } catch { return d; } };
const store = (k, v) => { try { v == null ? localStorage.removeItem('zaama.' + k) : localStorage.setItem('zaama.' + k, JSON.stringify(v)); } catch {} };
const shuffle = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const MAX = 8;
// Le mode « chacun son téléphone » demande une vraie page web, pas un aperçu dans un cadre.
const LIVE = /^https?:$/.test(location.protocol) && window.top === window.self && !!(window.crypto && crypto.subtle);

const C = [
  ['rel', 'علاقات جزائرية', '#ff9fae', '<path d="M19.5 12.6 12 20l-7.500-7.400A5 5 0 1 1 12 6a5 5 0 1 1 7.500 6.600"/><path d="M12 6 8.700 9.300a1 1 0 0 0 0 1.400l.5.5c.7.7 1.800.7 2.500 0l1-1a3.200 3.200 0 0 1 4.500 0l2.300 2.300M12.500 15.500l2 2M15 13l2 2"/>'],
  ['sport', 'رياضة', '#ffd166', '<path d="M11 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M4 17l5 1 .8-1.500M15 21v-4l-4-3 1-6M7 12V9l5-1 3 3 3 1"/>'],
  ['foot', 'كرة القدم', '#a5e08a', '<path d="M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"/><path d="m12 7 4.800 3.500L15 16H9l-1.800-5.500zM12 7V3m3 13 2.500 3m-.7-8.500L20.500 9M9 16l-2.500 3m.7-8.500L3.500 9"/>'],
  ['riddle', 'ألغاز غريبة', '#d3bdff', '<path d="M4 7h3a1 1 0 0 0 1-1V5a2 2 0 0 1 4 0v1a1 1 0 0 0 1 1h3a1 1 0 0 1 1 1v3a1 1 0 0 0 1 1h1a2 2 0 0 1 0 4h-1a1 1 0 0 0-1 1v3a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-1a2 2 0 0 0-4 0v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a2 2 0 0 0 0-4H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1"/>'],
  ['food', 'ماكلة', '#ffb871', '<path d="M4 11h16a1 1 0 0 1 1 1v.5c0 1.500-2.500 5.600-4 6.500v1a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-1c-1.700-1-4-5-4-6.500V12a1 1 0 0 1 1-1M12 4a2.400 2.400 0 0 0-1 2 2.400 2.400 0 0 0 1 2M16 4a2.400 2.400 0 0 0-1 2 2.400 2.400 0 0 0 1 2M8 4a2.400 2.400 0 0 0-1 2 2.400 2.400 0 0 0 1 2"/>'],
  ['geo', 'عواصم وجغرافيا', '#8fd8ff', '<path d="M21 11.300a9 9 0 1 0-8.400 9.700M3.600 9h16.800M3.600 15h8.900M11.500 3a17 17 0 0 0 0 18M12.500 3a17 17 0 0 1 2.600 9M21.100 20.100a3 3 0 1 0-4.200 0L19 22zM19 18v0"/>'],
  ['quran', 'قرآن كريم', '#8ee3cf', '<path d="M12 3h.4a7.500 7.500 0 0 0 7.900 12.400A9 9 0 1 1 12 3M17 4a2 2 0 0 0 2 2 2 2 0 0 0-2 2 2 2 0 0 0-2-2 2 2 0 0 0 2-2M19 11h2m-1-1v2"/>'],
  ['science', 'علوم وفيزياء', '#b9ecff', '<path d="M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M12 21v0M3 9v0M21 9v0M8 20.100A9 9 0 0 1 3 13M16 20.100a9 9 0 0 0 5-7.100M6.200 5a9 9 0 0 1 11.400 0"/>'],
  ['brands', 'ماركات عالمية', '#ffc4e3', '<path d="M6.300 8h11.400a2 2 0 0 1 2 2.300l-1.300 8.200a3 3 0 0 1-3 2.500H8.600a3 3 0 0 1-3-2.500l-1.300-8.200a2 2 0 0 1 2-2.300M9 11V6a3 3 0 0 1 6 0v5"/>'],
  ['films', 'أفلام ومسلسلات', '#f7e07a', '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM8 4v16M16 4v16M4 8h4M4 16h4M4 12h16M16 8h4M16 16h4"/>'],
  ['general', 'ثقافة عامة', '#ffe6b0', '<path d="M3 12h1m8-9v1m8 8h1M5.600 5.600l.7.7m12.100-.7-.7.7M9 16a5 5 0 1 1 6 0 3.500 3.500 0 0 0-1 3 2 2 0 0 1-4 0 3.500 3.500 0 0 0-1-3M9.700 17h4.600"/>'],
  ['history', 'تاريخ', '#e9bf97', '<path d="m8 18 2-13 2-2 2 2 2 13M5 21v-3h14v3M3 21h18"/>'],
  ['it', 'إعلام آلي', '#c3ccff', '<path d="M3 19h18M5 7a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z"/>']
].map(([id, n, c, i]) => ({ id, n, c, i, quiz: id === 'quran' }));
const cat = id => C.find(c => c.id === id);
const I = {
  x: '<path d="M18 6 6 18M6 6l12 12"/>', crown: '<path d="m12 6 4 6 5-4-2 10H5L3 8l5 4z"/>',
  mask: '<path d="M10 9v0M14 9v0M12 3a7 7 0 0 1 7 7v1h1a2 2 0 1 1 0 4h-1v3l2 3H11a6 6 0 0 1-6-5.800V15H4a2 2 0 0 1 0-4h1v-1a7 7 0 0 1 7-7M11 14h2a1 1 0 0 0-2 0"/>',
  eye: '<path d="M10 12a2 2 0 1 0 4 0 2 2 0 0 0-4 0M12 18q-5.400 0-9-6 3.600-6 9-6t8.700 5.600M15 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0M20.200 20.200 22 22"/>',
  heart: '<path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6a5 5 0 1 1 7.5 6.6"/>'
};
const many = n => n === 1 ? 'لاعب واحد' : n === 2 ? 'لاعبان' : `${n} لاعبين`;
const ic = p => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const FUR = ['#ffc583', '#8ee3cf', '#ff9fae', '#8fd8ff', '#f7e07a', '#d3bdff', '#ffffff', '#ff8a5c'];
const INK = '#3a1030';

// Le fennec : mêmes formes, humeurs différentes.
const face = {
  wink: `<ellipse cx="42" cy="62" rx="5.500" ry="6.500" fill="${INK}"/><circle cx="44" cy="59.500" r="1.800" fill="#fff"/><path d="M71 63q7-7 14 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M60 85q6 8 15 2" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  look: `<ellipse cx="42" cy="61" rx="6.500" ry="7.500" fill="#fff"/><ellipse cx="78" cy="61" rx="6.500" ry="7.500" fill="#fff"/><circle cx="45" cy="61" r="4" fill="${INK}"/><circle cx="81" cy="61" r="4" fill="${INK}"/><path d="M53 88q7 3 14 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  shock: `<circle cx="42" cy="60" r="8" fill="#fff"/><circle cx="78" cy="60" r="8" fill="#fff"/><circle cx="42" cy="60" r="3.500" fill="${INK}"/><circle cx="78" cy="60" r="3.500" fill="${INK}"/><ellipse cx="60" cy="91" rx="4.500" ry="5.500" fill="${INK}"/>`,
  happy: `<path d="M35 64q7-8 14 0M71 64q7-8 14 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M50 85q10 12 20 0z" fill="${INK}"/>`
};
const head = (m, c) => `<path d="M30 56 9 5q33 10 46 39zM90 56l21-51Q78 15 65 44z" fill="${c}"/><path d="M31 48 18 17q19 9 27 25zM89 48l13-31Q83 26 75 42z" fill="#e4604d"/><path d="M60 34c28 0 42 22 36 40-6 18-22 28-36 28S30 92 24 74c-6-18 8-40 36-40z" fill="${c}"/><path d="M60 34c-28 0-42 22-36 40 6 18 22 28 36 28-14-8-22-22-20-38 1-12 8-22 20-30z" fill="${INK}" opacity=".1"/><path d="M60 72c12-10 32-6 36 2-6 18-22 28-36 28S30 92 24 74c4-8 24-12 36-2z" fill="#fffaf5"/>${face[m]}<ellipse cx="60" cy="80" rx="6" ry="4.200" fill="${INK}"/>`;
const fox = (m = 'wink', c = FUR[0], k = '') => `<svg class="fx ${k}" viewBox="0 0 120 106" aria-hidden="true">${head(m, c)}</svg>`;
const BGS = ['#7a1f33', '#5a2a4e', '#a92832', '#3a1030'];
const av = (a, m = 'wink') => `<span class="av" style="background:${BGS[a % 4]}"><svg viewBox="-14 -12 148 148" aria-hidden="true">${head(m, FUR[a % 8])}</svg></span>`;

const scene = `<svg class="scene" viewBox="0 0 390 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<circle cx="195" cy="170" r="138" fill="#f0743e"/><circle cx="195" cy="170" r="112" fill="#ff9a56"/>
<g fill="#a92832"><path d="M286 214v-34h15v-16h13v-13h13l3-46h11l3 46h12v17h14v18h20v30z"/><path d="M-12 224v-24h20v-15h16v-10h18v14h14v35z"/></g>
<g fill="#ffb45c"><path d="M307 172h4v7h-4zM320 162h4v7h-4zM333 126h5v8h-5zM349 160h4v7h-4zM364 178h4v7h-4zM18 193h4v7h-4zM36 184h4v7h-4z"/></g>
<path d="M-40 210c60-26 120 14 200-4s150 12 270-18v150H-40z" fill="#e4573f"/>
<g transform="translate(99 96) scale(1.600)">${head('wink', FUR[0])}</g>
<path d="M-40 258c90-34 150 14 240-8s130 8 230-18v110H-40z" fill="#f0843e"/><path d="M-40 258c90-34 150 14 240-8-50 26-110 20-240 34z" fill="#ffa45f"/>
<path d="M-40 300c110-28 210 22 470-24v70H-40z" fill="#ffc06f"/></svg>`;

const norm = s => String(s).toLowerCase().replace(/[\u064B-\u0652\u0670\u0640«»"'.,!؟?()،:]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ڨ/g, 'ق').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).split(/\s+/).filter(Boolean).map(w => w.length > 3 ? w.replace(/^ال/, '') : w).join(' ');
const clean = s => String(s).replace(/[\u064B-\u0652]/g, '').replace(/\s+/g, ' ').replace(/^[«"'\s]+|[»"'\s.،,]+$/g, '').slice(0, 44);
const near = (a, b) => { // une seule faute de frappe d'écart
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, e = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; } else { if (e++) return false; if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; } } }
  return e + (a.length - i) + (b.length - j) <= 1;
};
const STOP = new Set('في من هو هي الى على مع مدينه بلد دوله حيوان كلمه حرف لون لونه اسم اسمه اسمها نحو حوالي تقريبا كان كانت انه انها ب ال هذا هذه جدا فقط'.split(' '));
const nums = x => [...new Set(x.match(/\d+/g) || [])].join();
const isTrue = (q, t) => { // la réponse proposée est-elle en fait la vraie ?
  const x = norm(t), w = x.split(' ');
  return q.a.some(a => {
    const y = norm(a), z = y.split(' ');
    if (x === y) return true;
    if (/\d/.test(x + y)) return /^\d+$/.test(y) && nums(x) === y;
    return (y.length > 4 && near(x, y)) || (y.length > 1 && z.every(k => w.includes(k)) && w.every(k => z.includes(k) || STOP.has(k)));
  });
};
const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };

let B = [];            // la banque de questions
let G = null;          // partie complète (hôte ou téléphone unique)
let S = null;          // état visible par tous
let net = null, mode = 'home', code = '', spect = false;
let me = load('me', { id: '', n: '', a: Math.random() * 8 | 0 });
let mine = { k: '', x: null };     // ma dernière réponse envoyée
let draft = { k: '', x: null };    // choix pas encore confirmé
let hand = '', last = '', err = '', beatT = 0, tickT = 0, seenAt = 0, joinAt = 0, revealed = '', revealing = '';
const newId = () => ZNet.id();
if (!me.id) me.id = newId();

// ---------- moteur ----------
const E = {
  create(local, players) {
    G = { rid: newId(), local, code, host: local ? '' : me.id, v: 0, g: 0, n: 0, ph: 'lobby', k: 'lobby', cfg: load('cfg', { cats: C.map(c => c.id), N: 10, T: 60 }), pl: players, ban: [], lies: {}, votes: {}, opts: [], q: -1, pk: null, dl: 0, seen: [] };
    G.cfg.cats = G.cfg.cats.filter(cat);
    if (!G.cfg.cats.length) G.cfg.cats = C.map(c => c.id);
    E.push();
  },
  player: (id, n, a) => ({ id, n: String(n).slice(0, 14), a: a | 0, s: 0, on: true, t: Date.now(), fool: 0, hit: 0, fell: 0 }),
  push() {
    G.v++; G.at = Date.now();
    store(G.local ? 'local' : 'host', G);
    E.show();
  },
  show() {
    const g = G;
    S = { rid: g.rid, v: g.v, code: g.code, host: g.host, ph: g.ph, k: g.k, g: g.g, n: g.n, cfg: { N: g.cfg.N, T: g.cfg.T, c: g.cfg.cats.length }, q: g.q, pk: g.pk,
      pl: g.pl.map(p => ({ id: p.id, n: p.n, a: p.a, s: p.s, on: p.on })), done: Object.keys(g.ph === 'write' ? g.lies : g.ph === 'vote' ? g.votes : {}),
      ban: g.ban, left: g.dl ? Math.max(0, g.dl - Date.now()) : 0, full: g.full || 0 };
    if (g.ph === 'vote') S.o = g.opts.map(o => ({ t: o.t }));
    if (g.ph === 'show') { S.o = g.opts; S.gain = g.gain; }
    if (g.ph === 'end') S.aw = g.aw;
    seenAt = Date.now();
    if (net) net.sendState(S);
    render();
  },
  phase(ph, secs) {
    G.ph = ph; G.k = `${G.rid.slice(0, 4)}-${G.g}-${G.n}-${ph}`; G.lies = ph === 'write' ? {} : G.lies; G.votes = ph === 'vote' ? {} : G.votes;
    G.full = G.cfg.T && secs && !G.local ? secs * 1000 : 0; G.dl = G.full ? Date.now() + G.full : 0;
    E.push();
  },
  start() {
    G.g++; G.n = 0; G.seen = [];
    G.pl.forEach(p => Object.assign(p, { s: 0, fool: 0, hit: 0, fell: 0 }));
    store('cfg', G.cfg);
    E.next();
  },
  next() {
    if (G.n >= G.cfg.N) return E.finish();
    G.n++;
    const on = G.pl.filter(p => p.on), by = on[(G.n - 1 + G.g) % on.length];
    const o = shuffle(G.cfg.cats).slice(0, 4);
    G.pk = { by: by.id, o };
    if (o.length === 1) return E.choose(o[0]);
    E.phase('pick', 25);
  },
  choose(id) {
    const used = new Set(load('used', [])), all = B.filter(q => q.c === id), fresh = q => !G.seen.includes(q.i);
    let pool = all.filter(q => fresh(q) && !used.has(hash(q.q)));
    if (!pool.length) { all.forEach(q => used.delete(hash(q.q))); pool = all.filter(fresh); }
    if (!pool.length) pool = all;
    const q = pool[Math.random() * pool.length | 0];
    used.add(hash(q.q)); store('used', [...used]);
    G.seen.push(q.i); G.q = q.i; G.lies = {};
    if (cat(id).quiz) E.toVote(); else E.phase('write', G.cfg.T);
  },
  input(id, x) {
    const p = G.pl.find(p => p.id === id);
    if (!p) return;
    if (G.ph === 'pick' && G.pk.by === id && G.pk.o.includes(x)) return E.choose(x);
    if (G.ph === 'write' && !G.lies[id] && clean(x)) { G.lies[id] = clean(x); return E.check(); }
    if (G.ph === 'vote' && G.votes[id] == null && G.opts[x] && !G.opts[x].by.includes(id)) { G.votes[id] = x; return E.check(); }
  },
  check() {
    const got = G.ph === 'write' ? G.lies : G.votes, on = G.pl.filter(p => p.on);
    if (on.length && on.every(p => got[p.id] != null)) return E.go();
    E.push();
  },
  go() { // passe à la suite, même s'il manque quelqu'un
    if (G.ph === 'pick') E.choose(G.pk.o[Math.random() * G.pk.o.length | 0]);
    else if (G.ph === 'write') E.toVote();
    else if (G.ph === 'vote') E.toShow();
  },
  toVote() {
    const q = B[G.q], m = new Map(), truth = clean(q.a[0]);
    for (const [id, t] of Object.entries(G.lies)) { if (isTrue(q, t)) continue; const k = norm(t); m.has(k) ? m.get(k).by.push(id) : m.set(k, { t, by: [] }).get(k).by.push(id); }
    const min = cat(q.c).quiz ? 4 : 5;
    for (const d of shuffle(q.d)) if (m.size + 1 < min && !m.has(norm(d))) m.set(norm(d), { t: clean(d), by: [] });
    G.opts = shuffle([...m.values(), { t: truth, by: [], ok: 1 }]);
    E.phase('vote', G.cfg.T && Math.max(30, G.cfg.T / 1.5 | 0));
  },
  toShow() {
    const gain = {}, add = (id, n) => gain[id] = (gain[id] || 0) + n, P = id => G.pl.find(p => p.id === id);
    G.opts.forEach(o => o.v = []);
    for (const [id, x] of Object.entries(G.votes)) {
      const o = G.opts[x]; o.v.push(id);
      if (o.ok) { add(id, 2); if (P(id)) P(id).hit++; }
      else { if (P(id)) P(id).fell++; o.by.forEach(a => { add(a, 1); if (P(a)) P(a).fool++; }); }
    }
    G.pl.forEach(p => p.s += gain[p.id] || 0);
    G.gain = gain;
    E.phase('show');
  },
  finish() {
    const best = k => { const m = Math.max(...G.pl.map(p => p[k])); return m > 0 ? { n: G.pl.filter(p => p[k] === m).map(p => p.n).join(' و'), v: m } : null; };
    G.aw = { fool: best('fool'), hit: best('hit'), fell: best('fell') };
    E.phase('end');
  },
  hear(o) { // message d'un joueur
    if (!o || !o.id || G.ban.includes(o.id)) return;
    let p = G.pl.find(p => p.id === o.id);
    if (o.bye) { if (p && p.id !== G.host) { if (G.ph === 'lobby') G.pl = G.pl.filter(q => q !== p); else p.on = false; E.after(); } return; }
    if (!p) { if (G.pl.length >= MAX) return; p = E.player(o.id, o.n || 'لاعب', o.a); while (G.pl.some(q => q.a === p.a)) p.a = (p.a + 1) % 8; G.pl.push(p); E.push(); }
    p.t = Date.now();
    if (!p.on) { p.on = true; E.push(); }
    if (o.k === G.k && o.x != null) E.input(o.id, o.x);
  },
  after() { ['write', 'vote'].includes(G.ph) ? E.check() : G.ph === 'pick' && !G.pl.find(p => p.id === G.pk.by)?.on ? E.go() : E.push(); },
  tick() {
    if (!G || G.local) return;
    const now = Date.now();
    if (now - (E.last || now) > 5000) G.pl.forEach(p => p.t = now); // le téléphone de l'hôte dormait
    E.last = now;
    G.pl.forEach(p => { if (p.id === G.host) p.t = now; });
    const gone = G.pl.filter(p => p.on && now - p.t > 16000);
    if (gone.length) { gone.forEach(p => p.on = false); return E.after(); }
    if (G.dl && now > G.dl) { G.dl = 0; return E.go(); }
    if (now - seenAt > 3500) E.show();
  }
};

// ---------- liaison ----------
function openHost(resume) {
  mode = 'game'; spect = false;
  net = new ZNet(code, true);
  net.onData = E.hear; net.onChange = () => { if (net.up) E.show(); else live(); };
  history.replaceState(null, '', '#' + code);
  if (resume) { G.pl.forEach(p => p.t = Date.now()); G.dl = G.full ? Date.now() + G.full : 0; E.show(); } else E.create(false, [E.player(me.id, me.n, me.a)]);
  net.open(); awake();
}
function openGuest() {
  mode = 'game'; S = null; G = null; joinAt = Date.now(); mine = { k: '', x: null };
  net = new ZNet(code, false);
  net.onData = s => { if (S && s.rid === S.rid && s.v <= S.v) { if (s.v === S.v) { seenAt = Date.now(); left(s); } return; } S = s; left(s); seenAt = Date.now(); render(); };
  net.onChange = () => { beat(); live(); };
  history.replaceState(null, '', '#' + code);
  net.open(); clearInterval(beatT); beatT = setInterval(beat, 3000); awake(); render();
}
const left = s => { S.end = s.left ? Date.now() + s.left : 0; };
const beat = () => { if (net && !net.host && !spect) net.sendMe({ id: me.id, n: me.n, a: me.a, k: mine.k, x: mine.x }); };
function leave() {
  if (net) { if (!net.host && !spect) net.sendMe({ id: me.id, bye: 1 }); const n = net; setTimeout(() => n.close(), 400); }
  clearInterval(beatT); net = null; spect = false; G = S = null; mode = 'home'; code = ''; hand = ''; err = '';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  render();
}
async function awake() { try { if (navigator.wakeLock) { const l = await navigator.wakeLock.request('screen'); awake.l = l; } } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && mode === 'game') awake(); });

function answer(x) { // réponse du joueur qui tient ce téléphone
  const id = who();
  draft = { k: '', x: null }; err = '';
  if (G) return E.input(id, x);
  mine = { k: S.k, x, t: Date.now() }; beat(); render();
}

// ---------- écrans ----------
const who = () => G && G.local ? hand.split('|')[1] || '' : spect ? '' : me.id;
const P = id => S.pl.find(p => p.id === id) || { n: '؟', a: 0, s: 0 };
const names = a => a.map(id => esc(P(id).n)).join('، ');
const pill = q => { const c = cat(q.c); return `<span class="pill" style="background:${c.c}">${ic(c.i)}${c.n}</span>`; };
const top_ = q => `<div class="top">${pill(q)}<span style="margin-inline-start:auto">السؤال ${S.n} من ${S.cfg.N}</span></div><div class="bar" data-l="bar" hidden><i></i></div>`;
const isHost = () => !!G;
const did = id => S.done.includes(id) || (mine.k === S.k && id === me.id && mine.x != null && !G);
const dots = () => `<ul class="dots" data-l="dots">${dotsIn()}</ul>`;
const dotsIn = () => S.pl.filter(p => p.on).map(p => `<li class="${did(p.id) ? 'ok' : ''}">${av(p.a, did(p.id) ? 'happy' : 'look')}<b>${esc(p.n)}</b></li>`).join('');
const force = (t = 'كمّل بدون البقية') => isHost() && !G.local ? `<button class="link" data-a="force">${t}</button>` : '';
const seg = (name, list, cur) => `<div class="seg" role="group">${list.map(([v, t]) => `<button data-a="cfg" data-n="${name}" data-v="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div>`;
const settings = () => `<div class="set"><h3>عدد الأسئلة</h3>${seg('N', [[5, 5], [10, 10], [15, 15], [20, 20]], G.cfg.N)}</div>
${G.local ? '' : `<div class="set"><h3>وقت الكتابة</h3>${seg('T', [[0, 'مفتوح'], [45, '45 ث'], [60, '60 ث'], [90, '90 ث']], G.cfg.T)}</div>`}
<div class="set"><h3>الفئات (${G.cfg.cats.length} من ${C.length})</h3><div class="chips">${C.map(c => `<button data-a="cat" data-v="${c.id}" aria-pressed="${G.cfg.cats.includes(c.id)}">${c.n}</button>`).join('')}</div></div>`;
const avatars = (cur, act) => `<div class="avs" role="radiogroup" aria-label="اختر ثعلبك">${FUR.map((_, i) => `<button role="radio" aria-checked="${i === cur}" aria-label="ثعلب ${i + 1}" data-a="${act}" data-v="${i}">${av(i)}</button>`).join('')}</div>`;
const link = () => location.href.split('#')[0] + '#' + code;
function qr(t) {
  const q = qrcode(0, 'M'); q.addData(t); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return `<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="رمز QR للدخول إلى الغرفة"><path d="${d}" fill="${INK}"/></svg>`;
}

const V = {
  home() {
    const r = load('local'), h = load('host'), ok = g => g && !['end', 'lobby'].includes(g.ph) && Date.now() - g.at < 4e7;
    return ['home', '#c8373f', `<div class="home"><h1>زعما؟</h1><p class="c">اكتب كذبة مقنعة، واكشف كذبات أصحابك</p></div>${scene}
${ok(r) ? `<button class="btn alt" data-a="resume" data-v="local">كمّل اللعبة السابقة</button>` : LIVE && ok(h) ? `<button class="btn alt" data-a="resume" data-v="host">ارجع إلى غرفتك ${esc(h.code)}</button>` : ''}
${LIVE ? `<button class="btn" data-a="go" data-v="host">كل واحد بهاتفه</button><button class="btn alt" data-a="go" data-v="local">هاتف واحد للجميع</button><button class="link" data-a="go" data-v="join">عندي رمز غرفة</button>`
      : `<button class="btn" data-a="go" data-v="local">ابدأ على هاتف واحد</button><p class="c sm dim">وضع «كل واحد بهاتفه» مع رمز QR يعمل بعد نشر اللعبة على رابطها الخاص.</p>`}`];
  },
  host: () => ['host', '#c8373f', `<h1 class="c">غرفة جديدة</h1><label class="set">اسمك<input class="in" id="name" maxlength="14" autocomplete="off" value="${esc(me.n)}" placeholder="مثلًا: سارة"></label><p>اختر ثعلبك</p>${avatars(me.a, 'av')}<p class="err" aria-live="polite">${esc(err)}</p><button class="btn push" data-a="create">افتح الغرفة</button><button class="link" data-a="home">رجوع</button>`],
  join: () => ['join', '#c8373f', `<h1 class="c">ادخل الغرفة</h1><label class="set">رمز الغرفة<input class="in" id="code" maxlength="5" autocomplete="off" autocapitalize="characters" dir="ltr" value="${esc(code)}" placeholder="K7M2P" style="letter-spacing:.25em;text-align:center"></label><label class="set">اسمك<input class="in" id="name" maxlength="14" autocomplete="off" value="${esc(me.n)}" placeholder="مثلًا: أمين"></label><p>اختر ثعلبك</p>${avatars(me.a, 'av')}<p class="err" aria-live="polite">${esc(err)}</p><button class="btn push" data-a="enter">ادخل</button><button class="link" data-a="screen">هذا الجهاز للعرض فقط (تلفاز)</button><button class="link" data-a="home">رجوع</button>`],
  local() {
    const L = V.names;
    return ['local', '#c8373f', `<h1 class="c">هاتف واحد للجميع</h1><p class="c">اكتبوا الأسماء، ثم مرّروا الهاتف من يد إلى يد.</p><div class="set">${L.map((n, i) => `<input class="in" data-i="${i}" id="p${i}" maxlength="14" autocomplete="off" value="${esc(n)}" placeholder="اللاعب ${i + 1}" aria-label="اسم اللاعب ${i + 1}">`).join('')}</div>${L.length < MAX ? '<button class="link" data-a="more">أضف لاعبًا</button>' : ''}<p class="err" aria-live="polite">${esc(err)}</p><button class="btn push" data-a="localgo">التالي</button><button class="link" data-a="home">رجوع</button>`];
  },
  names: load('names', ['', '', '', '', '', '']),
  wait: () => ['wait' + !!S, '#c8373f', `<div class="mid c">${fox(S ? 'happy' : 'look')}<h2 style="font-size:2rem">${S ? 'وجدنا الغرفة' : `نبحث عن الغرفة <bdi>${esc(code)}</bdi>`}</h2><p ${S ? `>ننتظر أن تُفتح اللعبة من جديد على هاتف ${esc(P(S.host).n)}.` : 'data-l="late">'}</p></div><button class="link push" data-a="leave">رجوع</button>`],
  closed: () => ['closed', '#c8373f', `<div class="mid c">${fox('look')}<h1>انتهت اللعبة</h1><p>أغلق صاحب الغرفة الغرفة.</p></div><button class="btn push" data-a="leave">الصفحة الأولى</button>`],
  out: () => ['out', '#c8373f', `<div class="mid c">${fox('shock')}<h1>لا مكان لك الآن</h1><p>الغرفة ممتلئة (${MAX} لاعبين)، أو أخرجك صاحبها.</p></div><button class="btn push" data-a="leave">رجوع</button>`],
  lobby() {
    const n = S.pl.length;
    if (G && G.local) return ['lobby' + S.v, '#c8373f', `<h1 class="c">قبل أن نبدأ</h1><ul class="pl">${S.pl.map(p => `<li>${av(p.a)}<b>${esc(p.n)}</b></li>`).join('')}</ul>${settings()}<p class="err" aria-live="polite">${esc(err)}</p><button class="btn push stick" data-a="start">ابدأ اللعبة</button><button class="link" data-a="leave">رجوع</button>`];
    const list = S.pl.map(p => `<li class="${p.on ? '' : 'off'}">${av(p.a, 'happy')}<b>${esc(p.n)}</b>${p.id === S.host ? 'صاحب الغرفة' : p.id === me.id ? 'أنت' : ''}${G && p.id !== S.host ? `<button class="kick" data-a="kick" data-v="${esc(p.id)}" aria-label="إخراج ${esc(p.n)}"><i>${ic(I.x)}</i></button>` : ''}</li>`).join('') + Array.from({ length: Math.max(0, 6 - n) }, () => '<li class="free"><span class="av"></span></li>').join('');
    return [`lobby${S.v}`, '#c8373f', `<div class="lob"><div class="room card">${qr(link())}<p>امسحوا الرمز بالكاميرا، أو افتحوا الرابط واكتبوا</p><p class="code">${esc(S.code)}</p><div class="two" style="width:100%"><button class="btn" data-a="share">أرسل الرابط</button><button class="btn alt" data-a="copy" style="box-shadow:0 0 0 2px #e0b9b4">انسخه</button></div></div>
<div style="display:grid;gap:.9rem"><h2 class="c" style="font-size:1.7rem">${many(n)} في الغرفة</h2><ul class="pl${n > 6 ? ' four' : ''}">${list}</ul>${G ? settings() : ''}</div></div><p class="err" aria-live="polite">${esc(err)}</p>
${G ? '<button class="btn push stick" data-a="start">ابدأ اللعبة</button>' : `<p class="c push">${spect ? 'هذه الشاشة للعرض.' : 'أنت في الغرفة.'} زر البداية عند ${esc(P(S.host).n)}.</p>`}<button class="link" data-a="leave">خروج</button>`, true];
  },
  pass(id, why) {
    return ['pass' + S.k + id, '#3a1030', `<div class="mid c"><div style="width:10rem;margin:auto">${av(P(id).a)}</div><h1 style="font-size:2.6rem">الهاتف عند ${esc(P(id).n)}</h1><p>${why}</p></div><button class="btn push" data-a="hand" data-v="${esc(id)}">أنا ${esc(P(id).n)}</button>`];
  },
  pick() {
    const by = S.pk.by, my = by === me.id && !spect || G && G.local;
    return ['pick' + S.k, '#cc4b1c', `<div class="top"><span>السؤال ${S.n} من ${S.cfg.N}</span></div><div class="bar" data-l="bar" hidden><i></i></div>${my
      ? `<div class="mid"><h1 class="c">${G && G.local ? `دور ${esc(P(by).n)}: أي فئة؟` : 'دورك: أي فئة؟'}</h1><div class="tiles">${S.pk.o.map(id => { const c = cat(id); return `<button data-a="pick" data-v="${id}" style="background:${c.c}">${ic(c.i)}${c.n}</button>`; }).join('')}</div></div>`
      : `<div class="mid c"><div style="width:9rem;margin:auto">${av(P(by).a, 'look')}</div><div><h1>الدور على ${esc(P(by).n)}</h1><p>لاختيار الفئة</p></div><ul class="chips" style="justify-content:center">${S.pk.o.map(id => `<li class="pill" style="background:${cat(id).c}">${ic(cat(id).i)}${cat(id).n}</li>`).join('')}</ul></div>${force('اختيار عشوائي')}`}`];
  },
  write() {
    const q = B[S.q], id = who();
    if (G && G.local) { const nx = S.pl.find(p => !S.done.includes(p.id)); if (nx && hand !== S.k + '|' + nx.id) return V.pass(nx.id, 'اكتب كذبتك ولا تدع أحدًا يرى الشاشة.'); }
    if (spect || did(id)) return ['wrote' + S.k, '#cc4b1c', `${top_(q)}<div class="mid"><p class="q">${esc(q.q)}</p>${spect ? '' : `<p class="c">كذبتك: <b>${esc(G ? G.lies[id] : mine.x)}</b></p>`}<p class="c" data-l="cnt"></p>${dots()}</div>${force()}`];
    return ['write' + S.k + id, '#cc4b1c', `${top_(q)}<div class="mid">${fox('wink', FUR[P(id).a % 8], 's')}<p class="q">${esc(q.q)}</p><label class="set"><span class="c">اكتب جوابًا كاذبًا يصدّقه الجميع</span><input class="in" id="lie" maxlength="44" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send"></label><p class="err" id="lerr" aria-live="polite"></p></div><button class="btn push" data-a="lie">أرسل الكذبة</button><button class="link" data-a="idea">اقترح عليّ كذبة</button>`];
  },
  vote() {
    const q = B[S.q], id = who(), quiz = cat(q.c).quiz;
    if (G && G.local) { const nx = S.pl.find(p => !S.done.includes(p.id)); if (nx && hand !== S.k + '|' + nx.id) return V.pass(nx.id, quiz ? 'اختر الجواب الصحيح.' : 'ابحث عن الحقيقة بين الكذبات.'); }
    const done = spect || did(id), lie = G ? G.lies[id] : mineLie();
    const o = i => !quiz && lie && norm(S.o[i].t) === norm(lie);
    if (done) return ['voted' + S.k, '#3a1030', `${top_(q)}<div class="mid"><p class="q s">${esc(q.q)}</p>${spect ? `<div class="opts">${S.o.map(x => `<button disabled style="background:#fff;color:${INK}">${esc(x.t)}</button>`).join('')}</div>` : `<p class="c">اخترت: <b>${esc(S.o[G ? G.votes[id] : mine.x]?.t)}</b></p>`}<p class="c" data-l="cnt"></p>${dots()}</div>${force()}`];
    return ['vote' + S.k + id, '#3a1030', `${top_(q)}<h1 class="c">${quiz ? 'ما الجواب الصحيح؟' : 'أين الحقيقة؟'}</h1><p class="q s">${esc(q.q)}</p><div class="opts">${S.o.map((x, i) => o(i) ? `<button disabled>${esc(x.t)}<small>هذه كذبتك</small></button>` : `<button data-a="opt" data-v="${i}" aria-pressed="false">${esc(x.t)}</button>`).join('')}</div><button class="btn push" data-a="vote" hidden>أكّد اختياري</button>`];
  },
  show() {
    const q = B[S.q], quiz = cat(q.c).quiz, truth = S.o.find(o => o.ok), done = revealed === S.k;
    const lies = S.o.filter(o => !o.ok && (o.by.length || o.v.length)).sort((a, b) => a.v.length - b.v.length);
    let t = 0, tTrue = 0; const d = s => done ? '--d:0s' : `--d:${(t += s).toFixed(1)}s`;
    const top = Math.max(1, ...S.pl.map(p => p.s)), hits = truth.v;
    const html = `${top_(q)}<p class="q s">${esc(q.q)}</p><div class="opts">${lies.map(o => { const w = o.by.length ? `كذبة ${names(o.by)}` : quiz ? 'جواب خاطئ' : 'كذبة من اللعبة'; return `<div class="lie rv${o.v.length ? '' : ' z'}" style="${d(o.v.length ? 1.1 : .4)}"><b>${esc(o.t)}</b><p>${o.v.length ? `${w}. <span class="hit">وقع فيها: ${names(o.v)}</span>` : w}</p></div>`; }).join('')}
<div class="true rv" style="${d(1.4)}${(tTrue = t, '')}"><p>الجواب الصحيح</p><p class="d">${esc(clean(truth.t))}</p>${q.n ? `<p>${esc(q.n)}</p>` : ''}<p><b>${hits.length ? `عرفها: ${names(hits)}` : 'لم يعرفها أحد!'}</b></p></div></div>
<ol class="sc rv" style="${d(.8)}">${[...S.pl].sort((a, b) => b.s - a.s).map(p => `<li>${av(p.a, S.gain[p.id] ? 'happy' : 'look')}<b>${esc(p.n)}</b><span style="width:${p.s / top * 100}%"></span><em>${p.s}${S.gain[p.id] ? ` <small><bdi dir="ltr">+${S.gain[p.id]}</bdi></small>` : ''}</em></li>`).join('')}</ol>
${G ? `<button class="btn push rv" style="${d(.2)}" data-a="next">${S.n >= S.cfg.N ? 'النتيجة النهائية' : 'السؤال التالي'}</button>` : `<p class="c push dim sm">زر السؤال التالي عند ${esc(P(S.host).n)}</p>`}`;
    const k = S.k;
    if (revealed !== k && revealing !== k) {
      revealing = k;
      setTimeout(() => { if (S && S.k === k) $('.true')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, tTrue * 1000 + 100);
      setTimeout(() => { if (S && S.k === k) revealed = k; }, t * 1000 + 600);
    }
    return ['show' + k, '#3a1030', html];
  },
  end() {
    const r = [...S.pl].sort((a, b) => b.s - a.s), win = r.filter(p => p.s === r[0].s).map(p => esc(p.n)), p3 = [r[1], r[0], r[2]], H = ['5.2rem', '8rem', '3.6rem'], A = S.aw || {};
    const aw = [[I.mask, 'أكبر كذّاب', A.fool, 'كذبات صدّقها الآخرون'], [I.eye, 'كاشف الحقيقة', A.hit, 'أجوبة صحيحة'], [I.heart, 'أطيب قلب', A.fell, 'مرات الوقوع في الفخ']];
    return ['end' + S.k, '#c8373f', `<h1 class="c" style="font-size:3rem">${win.length > 1 ? `فوز مشترك: ${win.join(' و')}` : `الفوز من نصيب ${win[0]}!`}</h1><div class="pod">${p3.map((p, i) => p ? `<div class="${i === 1 ? 'w' : ''}">${i === 1 ? ic(I.crown) : ''}${av(p.a, i === 1 ? 'happy' : 'wink')}${esc(p.n)}<i style="height:${H[i]}">${p.s}</i></div>` : '<div></div>').join('')}</div>
${r.length > 3 ? `<ol class="sc">${r.slice(3).map(p => `<li>${av(p.a, 'look')}<b>${esc(p.n)}</b><span style="width:${p.s / Math.max(1, r[0].s) * 100}%"></span><em>${p.s}</em></li>`).join('')}</ol>` : ''}
<ul class="aw">${aw.filter(a => a[2]).map(a => `<li>${ic(a[0])}<span><b>${a[1]}: ${esc(a[2].n)}</b><br>${a[3]}: ${a[2].v}</span></li>`).join('')}</ul>
${G ? `<button class="btn push" data-a="again">لعبة جديدة بنفس اللاعبين</button>` : '<p class="c push">ننتظر صاحب الغرفة للعبة جديدة.</p>'}<button class="link" data-a="leave">خروج</button>${Array.from({ length: 22 }, (_, i) => `<i class="cf" style="inset-inline-start:${i * 4.6}%;background:${FUR[i % 8]};--t:${3 + i % 5 * .7}s;--w:-${i * .63 % 4}s"></i>`).join('')}`];
  }
};
let lieMem = load('lie', { q: -1, t: '' });
const mineLie = () => lieMem.q === S.q && lieMem.r === S.rid ? lieMem.t : '';

function render() {
  let v;
  if (mode !== 'game') v = V[mode]();
  else if (!S) v = V.wait();
  else if (S.ph === 'closed') v = V.closed();
  else if (!G && !spect && !S.pl.some(p => p.id === me.id)) v = S.ban.includes(me.id) || S.pl.length >= MAX ? V.out() : V.wait();
  else v = V[S.ph]();
  const key = mode + v[0] + err + (mode === 'host' || mode === 'join' ? me.a : '');
  if (key !== last) {
    const keep = document.activeElement?.id, val = keep && $('#' + keep)?.value;
    const jump = !(last.startsWith('gamelobby') && key.startsWith('gamelobby'));
    app.innerHTML = `<div class="net" data-l="net" hidden></div>` + v[2];
    app.classList.toggle('wide', !!v[3]);
    document.documentElement.classList.toggle('tv', spect);
    document.body.style.setProperty('--bg', v[1]);
    last = key;
    if (jump) { scrollTo(0, 0); if (mode === 'game' && navigator.vibrate && navigator.userActivation?.hasBeenActive) try { navigator.vibrate(40); } catch {} }
    if (keep && $('#' + keep)) { const e = $('#' + keep); if (val != null && mode !== 'game') e.value = val; }
  }
  live();
}
function live() {
  const set = (k, f) => { const e = $(`[data-l=${k}]`); if (e) f(e); };
  const off = mode === 'game' && net && !net.up && Date.now() - joinAt > 4000, mute = mode === 'game' && S && !G && Date.now() - seenAt > 12000;
  set('net', e => { e.hidden = !(off || mute); e.textContent = off ? 'انقطع الاتصال، نحاول من جديد…' : `ننتظر عودة ${S ? P(S.host).n : ''}…`; });
  set('late', e => { e.textContent = Date.now() - joinAt > 10000 ? 'لم نجدها بعد. تأكد من الرمز، ومن أن صاحب الغرفة فتح اللعبة.' : ''; });
  if (!S) return;
  // Réponse envoyée mais jamais confirmée par l'hôte : on redonne la main au joueur.
  if (!G && net && net.up && mine.k === S.k && mine.x != null && !S.done.includes(me.id) && Date.now() - mine.t > 9000 && Date.now() - seenAt < 5000) {
    mine = { k: '', x: null }; last = ''; return render();
  }
  const end = G ? G.dl : S.end;
  set('bar', e => { e.hidden = !end; if (end) e.firstChild.style.width = Math.max(0, Math.min(100, (end - Date.now()) / (S.full || 60000) * 100)) + '%'; });
  set('cnt', e => { const on = S.pl.filter(p => p.on), w = on.filter(p => !did(p.id)); e.textContent = w.length ? `ننتظر: ${w.map(p => p.n).join('، ')}` : 'لحظة…'; });
  set('dots', e => { const h = dotsIn(); if (e._h !== h) { e._h = h; e.innerHTML = h; } });
}

const readName = () => { const n = $('#name').value.trim(); if (!n) { err = 'اكتب اسمك أولًا.'; $('.err').textContent = err; return false; } me.n = n; store('me', me); err = ''; return true; };
const A = {
  home() { err = ''; mode = 'home'; code = ''; render(); },
  go(b) { err = ''; mode = b.dataset.v; render(); },
  av(b) { me.a = +b.dataset.v; const n = $('#name'); if (n) me.n = n.value; const c = $('#code'); if (c) code = c.value.toUpperCase(); render(); },
  create() { if (!readName()) return; code = ZNet.code(); openHost(); },
  enter() { code = $('#code').value.trim().toUpperCase(); if (!readName()) return; if (!/^[A-Z2-9]{5}$/.test(code)) { $('.err').textContent = 'الرمز خمسة أحرف أو أرقام.'; return; } spect = false; openGuest(); },
  screen() { code = $('#code').value.trim().toUpperCase(); if (!/^[A-Z2-9]{5}$/.test(code)) { $('.err').textContent = 'اكتب رمز الغرفة أولًا.'; return; } spect = true; openGuest(); },
  more() { V.names.push(''); last = ''; render(); $('#p' + (V.names.length - 1)).focus(); },
  localgo() {
    const L = V.names.map(n => n.trim()).filter(Boolean);
    if (L.length < 2) { $('.err').textContent = 'اكتب اسمين على الأقل.'; return; }
    if (new Set(L).size < L.length) { $('.err').textContent = 'كل لاعب يحتاج اسمًا مختلفًا.'; return; }
    store('names', V.names); mode = 'game'; hand = ''; E.create(true, L.map((n, i) => E.player('p' + i, n, i)));
  },
  resume(b) { G = load(b.dataset.v); if (!G) return render(); mode = 'game'; hand = ''; if (G.local) E.show(); else { code = G.code; me.id = G.host; openHost(true); } },
  cfg(b) { G.cfg[b.dataset.n] = +b.dataset.v; E.push(); },
  cat(b) { const v = b.dataset.v, c = G.cfg.cats; if (c.includes(v)) { if (c.length > 1) G.cfg.cats = c.filter(x => x !== v); } else c.push(v); E.push(); },
  kick(b) { G.ban.push(b.dataset.v); G.pl = G.pl.filter(p => p.id !== b.dataset.v); E.push(); },
  start() { if (G.pl.filter(p => p.on).length < 2) { err = 'تحتاج لاعبين اثنين على الأقل.'; return render(); } err = ''; E.start(); },
  async copy(b) { try { await navigator.clipboard.writeText(link()); b.textContent = 'تم النسخ'; } catch { b.textContent = link(); } setTimeout(() => { if (b.isConnected) b.textContent = 'انسخه'; }, 2500); },
  async share(b) { if (navigator.share) { try { await navigator.share({ title: 'زعما؟', text: `تعالوا نلعب «زعما؟». رمز الغرفة: ${code}`, url: link() }); } catch {} } else A.copy(b.nextElementSibling); },
  hand(b) { hand = S.k + '|' + b.dataset.v; render(); $('#lie')?.focus(); },
  pick(b) { if (G && G.local) return E.choose(b.dataset.v); answer(b.dataset.v); },
  lie() {
    const e = $('#lie'), t = clean(e.value), q = B[S.q];
    if (!t) { $('#lerr').textContent = 'اكتب شيئًا أولًا.'; return e.focus(); }
    if (isTrue(q, t)) { $('#lerr').textContent = 'هذا هو الجواب الصحيح! اكتب كذبة.'; return e.focus(); }
    lieMem = { q: S.q, r: S.rid, t }; store('lie', lieMem); answer(t);
  },
  idea() { const q = B[S.q], e = $('#lie'), o = q.d.map(clean).filter(d => d !== e.value); e.value = o[Math.random() * o.length | 0]; $('#lerr').textContent = ''; },
  opt(b) { document.querySelectorAll('[data-a=opt]').forEach(x => x.setAttribute('aria-pressed', x === b)); draft = { k: S.k, x: +b.dataset.v }; const v = $('[data-a=vote]'); v.hidden = false; v.scrollIntoView({ block: 'nearest' }); },
  vote() { if (draft.k === S.k && draft.x != null) answer(draft.x); },
  force() { E.go(); }, next() { E.next(); },
  again() { hand = ''; G.ph = G.k = 'lobby'; E.push(); },
  leave() { if (G && net) net.sendState({ ...S, v: G.v + 1, ph: 'closed' }); if (G) store(G.local ? 'local' : 'host', null); leave(); }
};
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && A[b.dataset.a]) A[b.dataset.a](b); });
app.addEventListener('input', e => { const t = e.target; if (t.dataset.i) V.names[t.dataset.i] = t.value; if (t.id === 'lie') $('#lerr').textContent = ''; if (t.id === 'code') t.value = t.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
app.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (e.target.id === 'lie') A.lie(); else if (e.target.id === 'name') (A[mode === 'host' ? 'create' : 'enter'])(); });
tickT = setInterval(() => { E.tick(); if (mode === 'game') live(); }, 500);

(async () => {
  try { B = await (await fetch('questions.json')).json(); } catch { app.innerHTML = '<div class="mid c"><h1>تعذّر تحميل الأسئلة</h1><p>تأكد من الاتصال، ثم أعد فتح الصفحة.</p></div>'; return; }
  const h = location.hash.slice(1).toUpperCase();
  const boot = d => {
    if (d && d.G && d.G.local) { G = d.G; mode = 'game'; hand = d.hand || ''; return E.show(); }
    if (LIVE && /^[A-Z2-9]{5}$/.test(h)) {
      code = h; const g = load('host');
      if (g && g.code === h && Date.now() - g.at < 2e7) { G = g; me.id = g.host; return openHost(true); }
      mode = 'join';
    }
    render();
  };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ G, hand }));
  hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
})();
}
