/* KälteCoach – Prüfungstraining (Klassenarbeiten): Bildfragen, Erklären mit Sprechen, Rechnen.
   Daten in content5.js (KC.PT). Bilder sind eigene schematische SVG-Zeichnungen. */
(() => {
 const A = () => window.KCAPP, tx = (a, b) => A().tx(a, b), esc = s => A().esc(s), shuffle = a => A().shuffle(a), bar = p => A().bar(p), save = () => A().save(), render = k => A().render(k), today = () => A().today();
 const RED = '#e0453a', BLU = '#2f7de1', GRN = '#2e9d62', ORG = '#e08a1e', VIO = '#8e4fc4';
 /* ---------- Bilder ---------- */
 const svg = (w, h, inner, label) => `<svg class="ptimg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label || 'Schematische Darstellung'}" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" fill="none" stroke="currentColor">${inner}</svg>`;
 const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 12}" ${o.b ? 'font-weight="700"' : ''} fill="${o.c || 'currentColor'}" stroke="none" text-anchor="${o.a || 'start'}">${s}</text>`;
 const PX = (x, y) => [30 + x * 290, 200 - y * 180];
 const L1 = t => [0.16 + 0.30 * t ** 1.9, 0.04 + 0.84 * t], R1 = t => [0.46 + 0.22 * t ** 0.55, 0.88 - 0.84 * t];
 const xl = y => L1((y - 0.04) / 0.84)[0], xr = y => R1((0.88 - y) / 0.84)[0];
 const pl = (pts, st) => `<polyline points="${pts.map(p => PX(...p).map(v => v.toFixed(1)).join(',')).join(' ')}" ${st}/>`;
 const curve = (f, st) => pl(Array.from({ length: 41 }, (_, i) => f(i / 40)), st);
 const pc = 0.62, p0 = 0.30, X3 = () => xl(pc) - 0.045, X1 = () => xr(p0) + 0.035, X2 = () => X1() + 0.11;
 function lph(o = {}) {
  const hl = `stroke="${RED}" stroke-width="4"`;
  let s = `<line x1="30" y1="200" x2="330" y2="200" stroke-width="1.5"/><line x1="30" y1="200" x2="30" y2="12" stroke-width="1.5"/>` + T(326, 214, 'h', { a: 'end', b: 1 }) + T(34, 14, 'log p', { b: 1 });
  if (o.x) for (const f of [0.25, 0.5, 0.75]) s += pl(Array.from({ length: 31 }, (_, i) => { const y = 0.04 + 0.8 * i / 30; return [xl(y) + (xr(y) - xl(y)) * f, y]; }), `stroke-dasharray="3 3" stroke-width="1" opacity=".55"`);
  s += curve(L1, o.hl === 'siede' ? hl : 'stroke-width="2.2"') + curve(R1, o.hl === 'tau' ? hl : 'stroke-width="2.2"');
  const [kx, ky] = PX(0.46, 0.88); s += `<circle cx="${kx}" cy="${ky}" r="4" fill="${o.mark === 'K' ? RED : 'Canvas'}" stroke-width="1.5"/>`;
  if (o.hl === 'isobar') s += pl([[0.03, 0.5], [0.97, 0.5]], hl);
  if (o.hl === 'isenth') s += pl([[0.34, 0.02], [0.34, 0.96]], hl);
  if (o.hl === 'isotherm') { const y = 0.42; s += pl([[xl(y) - 0.02, 0.03], [xl(y), y], [xr(y), y], [xr(y) + 0.08, y - 0.12], [xr(y) + 0.16, y - 0.3]], hl); }
  if (o.hl === 'isentrop') s += pl([[0.74, 0.08], [0.83, 0.5], [0.88, 0.8]], hl);
  if (o.hl === 'isochor') s += pl([[0.70, 0.66], [0.84, 0.70], [0.98, 0.72]], hl);
  if (o.hl === 'xlin') s += pl(Array.from({ length: 31 }, (_, i) => { const y = 0.04 + 0.8 * i / 30; return [xl(y) + (xr(y) - xl(y)) * 0.4, y]; }), hl);
  if (o.cycle) {
   const P = { 1: [X1(), p0], 2: [X2(), pc], 3: [X3(), pc], 4: [X3(), p0] };
   s += pl([P[1], P[2], P[3], P[4], P[1]], `stroke="${BLU}" stroke-width="2.4"`);
   if (o.step) { const [a, b] = o.step.split(''); s += pl([P[a], P[b]], hl); const [ax, ay] = PX(...P[a]), [bx, by] = PX(...P[b]); s += `<circle cx="${(ax + bx) / 2}" cy="${(ay + by) / 2}" r="5" fill="${RED}" stroke="none"/>`; }
   for (const k of [1, 2, 3, 4]) { const [x, y] = PX(...P[k]); const on = o.pt == k; s += `<circle cx="${x}" cy="${y}" r="${on ? 7 : 4}" fill="${on ? RED : BLU}" stroke="none"/>` + (o.nums !== false ? T(x + (k <= 2 ? 7 : -16), y + (k === 2 || k === 3 ? -6 : 16), k, { b: 1, c: on ? RED : BLU }) : ''); }
  }
  if (o.mark && o.mark !== 'K') { const M = { A: [0.05, 0.5], B: [0.31, 0.42], C: [0.84, 0.48], D: [0.40, 0.96] }[o.mark]; const [x, y] = PX(...M); s += `<circle cx="${x}" cy="${y}" r="11" fill="${RED}" stroke="none"/>` + T(x, y + 4.5, '?', { a: 'middle', b: 1, c: '#fff', fs: 14 }); }
  if (o.labels) s += T(...PX(0.02, 0.6), 'unterkühlt', { fs: 10, c: BLU }) + T(...PX(0.27, 0.5), 'Nassdampf', { fs: 10, c: BLU }) + T(...PX(0.76, 0.62), 'überhitzt', { fs: 10, c: BLU });
  return svg(340, 220, s, 'log p-h-Diagramm (schematisch)');
 }
 function schema(ring) {
  const P = (x, y) => [30 + x * 290, 200 - y * 180];
  const yt = 0.12, xa = 0.10, xb = 0.16;
  const l2 = t => [xb + (0.53 - xb) * t ** 1.9, yt + (0.88 - yt) * t], r2 = t => [0.53 + 0.25 * t ** 0.55, 0.88 - 0.86 * t];
  const poly = f => `<polyline points="${Array.from({ length: 41 }, (_, i) => P(...f(i / 40)).join(',')).join(' ')}" stroke-width="2.2"/>`;
  let s = `<line x1="30" y1="200" x2="330" y2="200" stroke-width="1.5"/><line x1="30" y1="200" x2="30" y2="12" stroke-width="1.5"/>` + T(34, 14, 'lg p', { b: 1 }) + T(326, 214, 'h', { a: 'end', b: 1 });
  s += `<line x1="${P(xa, yt)[0]}" y1="${P(xa, yt)[1]}" x2="${P(xa, 0.98)[0]}" y2="${P(xa, 0.98)[1]}" stroke-width="1.8"/><line x1="${P(xb, yt)[0]}" y1="${P(xb, yt)[1]}" x2="${P(xb, 0.98)[0]}" y2="${P(xb, 0.98)[1]}" stroke-width="1.8"/>`;
  s += poly(l2) + poly(r2);
  const xe = r2((0.88 - yt) / 0.86)[0];
  s += `<line x1="${P(0.04, yt)[0]}" y1="${P(0.04, yt)[1]}" x2="${P(xe, yt)[0]}" y2="${P(xe, yt)[1]}" stroke-width="1.8"/><line x1="${P(0.04, yt)[0]}" y1="${P(0.04, yt)[1]}" x2="${P(0.04, 0.02)[0]}" y2="${P(0.04, 0.02)[1]}" stroke-width="1.8"/>`;
  const [kx, ky] = P(0.53, 0.88); s += `<circle cx="${kx}" cy="${ky}" r="4" fill="Canvas" stroke-width="1.5"/>`;
  const yr = 0.36, xa2 = l2((yr - yt) / (0.88 - yt))[0], xb2 = r2((0.88 - yr) / 0.86)[0];
  s += `<line x1="${P(xa, 0.33)[0]}" y1="${P(xa, 0.33)[1]}" x2="${P(xb, 0.33)[0]}" y2="${P(xb, 0.33)[1]}" stroke="${BLU}"/><line x1="${P(xa2, yr)[0]}" y1="${P(xa2, yr)[1]}" x2="${P(xb2, yr)[0]}" y2="${P(xb2, yr)[1]}" stroke="${BLU}"/>`;
  const lab = { 1: [0.03, 0.6], 2: [0.115, 0.6], 3: [0.28, 0.75], 4: [0.48, 0.55], 5: [0.86, 0.72], a: [0.065, 0.42], b: [0.17, 0.42], c: [0.27, 0.40], d: [0.80, 0.45], e: [0.42, 0.135], f: [0.74, 0.04], g: [0.005, 0.06], K: [0.53, 0.92], L: [0.36, 0.05], q: [0.11, 0.27], r: [0.45, 0.38] };
  for (const [k, [x, y]] of Object.entries(lab)) { const [X, Y] = P(x, y); if (k === ring) s += `<circle cx="${X + 4}" cy="${Y - 4}" r="11" stroke="${RED}" stroke-width="3"/>`; s += T(X, Y, k, { b: 1, fs: 12, c: 'qr'.includes(k) ? BLU : undefined }); }
  return svg(340, 220, s, 'Schematisches log p-h-Diagramm mit Festkörpergebieten');
 }
 function tri(x, y, d, fill) { const s = 8; const p = { r: [x, y, x - s * 1.6, y + s, x - s * 1.6, y - s], l: [x, y, x + s * 1.6, y + s, x + s * 1.6, y - s], d: [x, y, x - s, y + s * 1.6, x + s, y + s * 1.6] }[d]; return `<polygon points="${p.join(',')}" fill="${fill ? 'currentColor' : 'Canvas'}" stroke-width="1.6"/>`; }
 function valve(k) {
  const x = 60, y = 46; let s = '';
  if (['2w', 'hand', 'motor', 'mag', 'kappe'].includes(k)) {
   s += tri(x, y, 'r') + tri(x, y, 'l');
   if (k === 'hand') s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 18}" stroke-width="1.6"/><line x1="${x - 8}" y1="${y - 18}" x2="${x + 8}" y2="${y - 18}" stroke-width="1.6"/>`;
   if (k === 'motor') s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 13}" stroke-width="1.6"/><circle cx="${x}" cy="${y - 20}" r="7" fill="Canvas" stroke-width="1.6"/>` + T(x, y - 16.5, 'M', { a: 'middle', b: 1, fs: 9 });
   if (k === 'mag') s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 12}" stroke-width="1.6"/><rect x="${x - 7}" y="${y - 25}" width="14" height="13" fill="Canvas" stroke-width="1.6"/><line x1="${x - 7}" y1="${y - 12}" x2="${x + 7}" y2="${y - 25}" stroke-width="1.6"/>`;
   if (k === 'kappe') s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 13}" stroke-width="1.6"/><polygon points="${x - 8},${y - 13} ${x + 8},${y - 13} ${x + 5},${y - 21} ${x - 5},${y - 21}" fill="Canvas" stroke-width="1.6"/>`;
  }
  if (k === 'eck') s += tri(x, y, 'r') + tri(x, y, 'd');
  if (k === '3w') s += tri(x, y, 'r') + tri(x, y, 'l') + tri(x, y, 'd');
  if (k === '3wz') s += tri(x, y, 'r') + tri(x, y, 'l') + tri(x, y, 'd', 1);
  s += `<line x1="10" y1="${y}" x2="${x - 13}" y2="${y}" stroke-width="1.6"/>` + (k === 'eck' ? `<line x1="${x}" y1="${y + 13}" x2="${x}" y2="82" stroke-width="1.6"/>` : `<line x1="${x + 13}" y1="${y}" x2="110" y2="${y}" stroke-width="1.6"/>`) + (k.startsWith('3w') ? `<line x1="${x}" y1="${y + 13}" x2="${x}" y2="82" stroke-width="1.6"/>` : '');
  return svg(120, 90, s, 'Ventilsymbol');
 }
 function flasche() {
  let s = `<rect x="60" y="40" width="80" height="150" rx="22" stroke-width="2"/><rect x="88" y="22" width="24" height="18" stroke-width="2"/><line x1="78" y1="22" x2="122" y2="22" stroke-width="3"/>`;
  s += `<path d="M62 100 Q100 94 138 100 L138 168 Q138 188 118 188 L82 188 Q62 188 62 168 Z" fill="${BLU}" fill-opacity=".35" stroke="none"/>`;
  for (let i = 0; i < 4; i++) s += `<path d="M70 ${112 + i * 18} q10 -5 20 0 t20 0 t20 0 t20 0" stroke="${BLU}" stroke-width="1.2"/>`;
  for (let i = 0; i < 7; i++) s += `<circle cx="${74 + (i * 37) % 56}" cy="${58 + (i * 13) % 34}" r="2.2" fill="${RED}" stroke="none"/>`;
  s += `<rect x="64" y="122" width="34" height="26" fill="Canvas" stroke-width="1.2"/><line x1="68" y1="130" x2="94" y2="130" stroke-width="1"/><line x1="68" y1="137" x2="90" y2="137" stroke-width="1"/>`;
  s += `<line x1="140" y1="70" x2="170" y2="70" stroke="${RED}"/>` + T(174, 74, 'A', { b: 1, c: RED, fs: 15 }) + `<line x1="140" y1="160" x2="170" y2="160" stroke="${BLU}"/>` + T(174, 164, 'B', { b: 1, c: BLU, fs: 15 }) + `<line x1="64" y1="135" x2="34" y2="135"/>` + T(20, 139, 'C', { b: 1, fs: 15 });
  return svg(200, 200, s, 'Kältemittelflasche mit Beschriftungen A, B, C');
 }
 function magnet(ask) {
  let s = `<rect x="110" y="80" width="60" height="36" fill="${RED}" fill-opacity=".8" stroke="none"/><rect x="170" y="80" width="60" height="36" fill="${GRN}" fill-opacity=".8" stroke="none"/>`;
  s += T(140, 104, ask === 'pole' ? '?' : 'N', { a: 'middle', b: 1, c: '#fff', fs: 18 }) + T(200, 104, ask === 'pole' ? '?' : 'S', { a: 'middle', b: 1, c: '#fff', fs: 18 });
  for (const k of [1, 2, 3]) { const h = 30 * k; s += `<path d="M110 98 C ${80 - h / 3} ${98 - h} ${260 + h / 3} ${98 - h} 230 98" stroke-width="1.3"/><path d="M110 98 C ${80 - h / 3} ${98 + h} ${260 + h / 3} ${98 + h} 230 98" stroke-width="1.3"/>`; }
  if (ask !== 'dir') { const ar = (x, y, r) => `<polygon points="0,-5 9,0 0,5" transform="translate(${x},${y}) rotate(${r})" fill="currentColor" stroke="none"/>`; s += ar(170, 68 - 0, 0) + ar(170, 38, 0) + ar(170, 128, 0) + ar(170, 158, 0); }
  return svg(340, 200, s, 'Stabmagnet mit Feldlinien');
 }
 function coil() {
  let s = `<line x1="40" y1="100" x2="300" y2="100" stroke-dasharray="4 4" opacity=".5"/>`;
  for (let i = 0; i < 6; i++) { const x = 100 + i * 28; s += `<ellipse cx="${x}" cy="100" rx="10" ry="40" stroke-width="2"/><polygon points="${x + 10},92 ${x + 4},104 ${x + 16},104" fill="${RED}" stroke="none"/>`; }
  s += T(60, 106, '?', { b: 1, fs: 20, a: 'middle' }) + T(280, 106, '?', { b: 1, fs: 20, a: 'middle' }) + T(170, 175, 'Strom auf der Vorderseite der Windungen: nach oben ↑', { a: 'middle', fs: 11, c: RED });
  return svg(340, 190, s, 'Spule mit Stromrichtung');
 }
 function trafo(n1, n2, u1, u2) {
  let s = `<rect x="90" y="40" width="160" height="120" stroke-width="10" opacity=".55"/>`;
  for (let i = 0; i < 6; i++) s += `<line x1="78" y1="${58 + i * 16}" x2="102" y2="${66 + i * 16}" stroke="${BLU}" stroke-width="2.5"/>`;
  for (let i = 0; i < 3; i++) s += `<line x1="238" y1="${78 + i * 16}" x2="262" y2="${86 + i * 16}" stroke="${RED}" stroke-width="2.5"/>`;
  const lb = (k, v, d) => k + (v === '' ? '' : ' = ' + (v ?? d)); s += T(60, 100, lb('N1', n1), { a: 'end', b: 1, c: BLU }) + T(60, 118, lb('U1', u1), { a: 'end', c: BLU }) + T(280, 100, lb('N2', n2), { b: 1, c: RED }) + T(280, 118, lb('U2', u2, '?'), { c: RED });
  return svg(340, 200, s, 'Transformator');
 }
 function zange() {
  let s = `<line x1="20" y1="90" x2="320" y2="90" stroke-width="14" stroke-linecap="round" opacity=".35"/><line x1="20" y1="84" x2="320" y2="84" stroke="${ORG}" stroke-width="3"/><line x1="20" y1="96" x2="320" y2="96" stroke="${BLU}" stroke-width="3"/>`;
  s += `<polygon points="150,84 162,80 162,88" fill="${ORG}" stroke="none"/><polygon points="190,96 178,92 178,100" fill="${BLU}" stroke="none"/>`;
  s += `<ellipse cx="170" cy="90" rx="26" ry="34" stroke-width="7"/><rect x="155" y="124" width="30" height="60" rx="6" stroke-width="2"/><rect x="160" y="132" width="20" height="12" stroke-width="1.4"/>` + T(170, 142, '?', { a: 'middle', fs: 10, b: 1 });
  s += T(30, 76, 'L (hin)', { c: ORG, fs: 11 }) + T(30, 116, 'N (zurück)', { c: BLU, fs: 11 });
  return svg(340, 190, s, 'Stromzange um ein ganzes Kabel');
 }
 function schuetz() {
  let s = `<rect x="60" y="70" width="40" height="60" stroke-width="2"/><line x1="60" y1="130" x2="100" y2="70" stroke-width="1.4"/><line x1="80" y1="30" x2="80" y2="70"/><line x1="80" y1="130" x2="80" y2="170"/>` + T(88, 45, 'A1', { b: 1 }) + T(88, 165, 'A2', { b: 1 });
  s += `<line x1="100" y1="100" x2="190" y2="100" stroke-dasharray="5 4"/><line x1="210" y1="30" x2="210" y2="80"/><line x1="210" y1="80" x2="196" y2="118" stroke-width="2"/><line x1="210" y1="120" x2="210" y2="170"/>` + T(218, 45, '13', { b: 1 }) + T(218, 165, '14', { b: 1 });
  return svg(300, 190, s, 'Schaltzeichen Schütz mit Spule und Kontakt');
 }
 function scene(e, cap) { return `<div class="ptscene"><span class="ptemo" aria-hidden="true">${e}</span><span>${cap}</span></div>`; }
 function slip(rows, title) { return `<table class="ptslip"><caption>${title || 'Gehaltsabrechnung'}</caption>${rows.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</table>`; }
 KC.PTIMG = { lph, schema, valve, flasche, magnet, coil, trafo, zange, schuetz, scene, slip };
 const img = q => { if (!q.img) return ''; const [f, ...a] = q.img; return `<div class="ptfig">${KC.PTIMG[f](...a)}</div>`; };

 /* ---------- Logik ---------- */
 const nrm = s => String(s).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9,.%]+/g, ' ');
 const DECKS = () => KC.PT.decks, ITEMS = () => KC.PT.items;
 const st = () => { const S = A().S; return (S.pt = S.pt || { d: {}, wrong: {} }); };
 let PR = null;
 function startPT(deck, mode) {
  const all = ITEMS().filter(q => q.d === deck);
  let list = mode === 'bild' ? all.filter(q => q.img) : mode === 'erkl' ? all.filter(q => q.type === 'explain') : mode === 'rech' ? all.filter(q => q.type === 'num') : mode === 'mehr' ? [...shuffle(all.filter(q => q.type === 'multi')).slice(0, 10), ...shuffle(all.filter(q => q.type === 'mc')).slice(0, 10).map(q => ({ ...q, type: 'multi', a: [q.a], w: q.w }))] : mode === 'fehler' ? all.filter(q => st().wrong[q.id]) : all;
  list = shuffle(list);
  if (mode === 'mix') { const ex = list.filter(q => q.type === 'explain').slice(0, 3), nu = list.filter(q => q.type === 'num').slice(0, 4), im = list.filter(q => q.img && q.type === 'mc').slice(0, 6), mu = list.filter(q => q.type === 'multi').slice(0, 7), mc = list.filter(q => q.type === 'mc' && !q.img).slice(0, 5 + (nu.length ? 0 : 3)); list = shuffle([...ex, ...nu, ...im, ...mu, ...mc]); }
  else list = shuffle(list).slice(0, mode === 'alle' ? 999 : mode === 'mehr' ? 20 : 15);
  PR = { deck, mode, list, i: 0, open: false, pts: 0, ans: '', res: null, picked: null, opts: null, sel: [] };
 }
 const deVoices = () => { try { return speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith('de')); } catch (e) { return []; } };
 const vScore = v => (/natural|neural|online|premium|enhanced|wavenet|studio/i.test(v.name) ? 10 : 0) + (/google/i.test(v.name) ? 3 : 0) + (v.localService === false ? 2 : 0) + (/de-de/i.test(v.lang) ? 1 : 0);
 const pickVoice = () => { const L = deVoices(), want = st().voice; return L.find(v => v.name === want) || L.sort((a, b) => vScore(b) - vScore(a))[0]; };
 try { speechSynthesis.onvoiceschanged = () => { if (/-hoeren$/.test(location.hash) && !(POD && POD.playing)) render(true); }; } catch (e) { }
 function sayPT(t) { if (!('speechSynthesis' in window)) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(t).replace(/<[^>]+>/g, ' ').replace(/·/g, ' mal ').replace(/÷/g, ' geteilt durch ').replace(/=/g, ' gleich ').replace(/→/g, ', dann ')); u.lang = 'de-DE'; u.rate = 1; u.pitch = +(st().pitch || 1); const v = pickVoice(); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) { } }
 let rec = null;
 function listen(btn) {
  const SRc = window.SpeechRecognition || window.webkitSpeechRecognition; const ta = document.getElementById('ptans');
  if (!SRc) { alert(tx('Spracheingabe wird von diesem Browser nicht unterstützt. Tipp: Nutze das Mikrofon auf deiner Handytastatur im Textfeld.', 'Speech input is not supported in this browser. Tip: use the microphone on your phone keyboard.')); ta && ta.focus(); return; }
  if (rec) { rec.stop(); return; }
  rec = new SRc(); rec.lang = 'de-DE'; rec.interimResults = true; rec.continuous = true; const base = ta.value ? ta.value + ' ' : '';
  rec.onresult = e => { let t = ''; for (const r of e.results) t += r[0].transcript; ta.value = base + t; PR.ans = ta.value; };
  rec.onend = () => { rec = null; btn.classList.remove('listening'); btn.textContent = '🎤 ' + tx('Antwort sprechen', 'Speak answer'); };
  rec.onerror = () => { };
  btn.classList.add('listening'); btn.textContent = '⏹ ' + tx('Fertig gesprochen', 'Stop'); try { rec.start(); } catch (e) { rec = null; }
 }
 function check() {
  const q = PR.list[PR.i];
  if (q.type === 'explain') { const t = nrm(PR.ans); const hits = q.pts.map(([lab, kws]) => kws.some(k => t.includes(nrm(k).trim()))); const r = hits.filter(Boolean).length / hits.length; PR.res = { hits, ok: r >= 0.6, r }; }
  if (q.type === 'num') { const v = parseFloat(String(PR.ans).replace(/\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); const ok = isFinite(v) && Math.abs(v - q.ans) <= Math.max(Math.abs(q.ans) * (q.tol ?? 0.01), 0.011); PR.res = { ok, v }; }
  done(PR.res.ok);
 }
 function done(ok) {
  const q = PR.list[PR.i], D = st(); PR.open = true;
  if (ok) { PR.pts++; delete D.wrong[q.id]; A().S.ok = (A().S.ok || 0) + 1; A().addXP(q.type === 'mc' ? 3 : 6, document.querySelector('.ptnext')); }
  else D.wrong[q.id] = 1;
  save(); render(true); const v = document.getElementById('view') || document.querySelector('main'); if (v) v.classList.add('noanim');
 }
 function next() {
  PR.i++; PR.open = false; PR.ans = ''; PR.res = null; PR.picked = null; PR.opts = null; PR.sel = []; if (rec) rec.stop();
  if (PR.i >= PR.list.length) { const D = st(); const g = (D.d[PR.deck] = D.d[PR.deck] || { runs: 0, best: 0 }); g.runs++; const pc = Math.round(PR.pts / PR.list.length * 100); g.best = Math.max(g.best, pc); save(); if (pc >= 80) A().confetti(); }
  render(true); window.scrollTo({ top: 0, behavior: 'smooth' });
 }
 /* ---------- Ansichten ---------- */
 const daysTo = d => Math.round((new Date(d + 'T00:00:00') - new Date(today() + 'T00:00:00')) / 864e5);
 const ustore = () => { const S = A().S; return (S.ptUser = S.ptUser || []); };
 const fmtD = d => new Date(d + 'T00:00:00').toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: '2-digit' });
 const cdTxt = dd => dd === 0 ? tx('heute', 'today') : dd === 1 ? tx('morgen', 'tomorrow') : dd > 0 ? tx(`in ${dd} Tagen`, `in ${dd} days`) : tx('vorbei', 'past');
 KC.ptActive = () => { const t = today(); return DECKS().some(d => d.date >= t) || ustore().some(u => u.date >= t); };
 let EDIT = null;
 function uCard(u) {
  const dd = daysTo(u.date), mats = (A().S.own && A().S.own.mats) || [], m = mats.find(x => x.id === u.mat);
  return `<div class="ptu ${dd >= 0 && dd <= 3 ? 'soon' : ''} ${dd < 0 ? 'ptpast' : ''}"><div class="ptuh"><b>📝 ${esc(u.fach)}${u.lehrer ? ` · ${esc(u.lehrer)}` : ''}</b><span class="cd">${cdTxt(dd)}</span></div>
  <div class="muted small">${fmtD(u.date)}${u.std ? ` · ${esc(u.std.replace(/\.$/, ''))}. ${tx('Stunde', 'period')}` : ''}</div>${u.thema ? `<p style="margin:6px 0">${esc(u.thema)}</p>` : ''}${u.note ? `<p class="muted small" style="margin:4px 0">${esc(u.note)}</p>` : ''}
  <div class="row">${m ? `<a class="btn pri" href="#eigene-ueben-${m.id}">✍️ ${tx('Üben', 'Practise')}: ${esc(m.title)}</a>` : ''}${u.deck ? `<a class="btn pri" href="#pt-${u.deck}">🎯 ${tx('Training öffnen', 'Open training')}</a>` : ''}<button class="btn ghost" data-pt="uedit" data-id="${u.id}">✏️</button><button class="btn ghost" data-pt="udel" data-id="${u.id}" aria-label="${tx('Löschen', 'Delete')}">🗑️</button></div></div>`;
 }
 function uForm() {
  const u = EDIT ? ustore().find(x => x.id === EDIT) || {} : {}, mats = (A().S.own && A().S.own.mats) || [];
  return `<details class="card" ${EDIT ? 'open' : ''} style="padding:12px 14px;border-radius:16px"><summary><b>➕ ${EDIT ? tx('Prüfung bearbeiten', 'Edit test') : tx('Prüfung eintragen', 'Add a test')}</b></summary>
  <form id="ptadd" class="ptform" style="margin-top:10px"><input name="fach" required maxlength="40" placeholder="${tx('Fach, z. B. Mathe, LF 3, Englisch', 'Subject')}" value="${esc(u.fach || '')}">
  <div class="two"><input name="date" type="date" required value="${esc(u.date || '')}"><input name="std" maxlength="10" placeholder="${tx('Stunde, z. B. 3./4.', 'Period')}" value="${esc(u.std || '')}"></div>
  <input name="lehrer" maxlength="20" placeholder="${tx('Lehrer-Kürzel (optional)', 'Teacher (optional)')}" value="${esc(u.lehrer || '')}">
  <input name="thema" maxlength="120" placeholder="${tx('Thema, z. B. Ohmsches Gesetz, Reihenschaltung', 'Topic')}" value="${esc(u.thema || '')}">
  <textarea name="note" rows="2" maxlength="300" placeholder="${tx('Notizen (Hilfsmittel, Seiten im Buch …)', 'Notes')}">${esc(u.note || '')}</textarea>
  <select name="mat"><option value="">${tx('Eigenes Lernmaterial verknüpfen (optional)', 'Link own material (optional)')}</option>${mats.map(m => `<option value="${m.id}" ${u.mat === m.id ? 'selected' : ''}>${esc(m.title)}</option>`).join('')}</select>
  <select name="deck"><option value="">${tx('Training aus der App verknüpfen (optional)', 'Link app training (optional)')}</option>${DECKS().map(d => `<option value="${d.id}" ${u.deck === d.id ? 'selected' : ''}>${esc(d.t)}</option>`).join('')}</select>
  <div class="row"><button class="btn pri" type="submit">${EDIT ? tx('Speichern', 'Save') : tx('Eintragen', 'Add')}</button>${EDIT ? `<button class="btn ghost" type="button" data-pt="ucancel">${tx('Abbrechen', 'Cancel')}</button>` : ''}</div>
  <p class="muted small">${tx('Tipp: Eigene Lernkarten lädst du unter Wissen → Eigene. Vergangene Prüfungen verschwinden aus der Leiste, sobald nichts mehr ansteht.', 'Tip: add own flashcards under Knowledge → Own.')}</p></form></details>`;
 }
 function vList() {
  const D = st(), t = today(), us = ustore().slice().sort((a, b) => a.date.localeCompare(b.date));
  const deckCard = (d, i) => { const n = ITEMS().filter(q => q.d === d.id), g = D.d[d.id], dd = daysTo(d.date); return `<a class="act a${(i % 4) + 1}" href="#pt-${d.id}"><span aria-hidden="true">${d.icon}</span><b>${d.t}</b><span>${d.fach} · ${fmtD(d.date)} · ${cdTxt(dd)}</span><span>${n.length} ${tx('Aufgaben', 'tasks')}${g ? ` · ${tx('Bestwert', 'best')} ${g.best} %` : ''}</span></a>`; };
  const up = DECKS().filter(d => d.date >= t), past = DECKS().filter(d => d.date < t);
  const next = [...up.map(d => ({ date: d.date, t: d.t })), ...us.filter(u => u.date >= t).map(u => ({ date: u.date, t: u.fach }))].sort((a, b) => a.date.localeCompare(b.date))[0];
  return `<h1>📝 ${tx('Anstehende Prüfungen', 'Upcoming tests')}</h1><p class="muted">${tx('Übergangsbereich für deine Klassenarbeiten – mit Training, Bildern, Erklären per Sprache und Rechnen. Der Reiter verschwindet, wenn nichts mehr ansteht.', 'Temporary area for your class tests.')}</p>
  ${next ? `<div class="note box">⏰ ${tx('Als Nächstes', 'Next up')}: <b>${esc(next.t)}</b> – ${fmtD(next.date)} (${cdTxt(daysTo(next.date))})</div>` : ''}
  ${up.length ? `<h2 class="sec">🎯 ${tx('Training aus der App', 'App training')}</h2><div class="actions">${up.map(deckCard).join('')}</div>` : ''}
  <h2 class="sec">🗓️ ${tx('Deine eingetragenen Prüfungen', 'Your tests')}</h2>${us.filter(u => u.date >= t).map(uCard).join('') || `<p class="muted">${tx('Noch nichts eingetragen.', 'Nothing added yet.')}</p>`}
  ${uForm()}
  ${past.length || us.some(u => u.date < t) ? `<details style="margin-top:14px"><summary class="muted">${tx('Vergangene Prüfungen', 'Past tests')}</summary>${us.filter(u => u.date < t).map(uCard).join('')}<div class="actions">${past.map(deckCard).join('')}</div></details>` : ''}
  <p class="note">${tx('Die Bilder im Training sind eigene schematische Zeichnungen.', 'Pictures are own schematic drawings.')}</p>`;
 }
 const VIDS = id => (KC.PT.videos || []).filter(v => v.d === id);
 const vidList = id => VIDS(id).length ? `<h3>🎬 ${tx('Erklärvideos & Lesetipps', 'Videos & reading')}</h3><div class="ptvids">${VIDS(id).map(v => `<a class="ptvid" href="${esc(v.u)}" target="_blank" rel="noopener"><span class="ptvi" aria-hidden="true">${v.typ === 'Lesen' ? '📄' : '▶️'}</span><span><b>${esc(v.t)}</b><span class="muted small">${esc(v.who)} · ${v.typ === 'Lesen' ? tx('zum Lesen', 'reading') : 'Video'}</span><span class="small">${esc(v.n)}</span></span></a>`).join('')}</div><p class="muted small">${tx('Externe Seiten – öffnen sich im Browser oder in der YouTube-App. Bei Abweichungen gilt dein Unterricht.', 'External pages. Your lessons take priority.')}</p>` : '';
 function vDeck(id) {
  const d = DECKS().find(x => x.id === id); if (!d) return vList();
  const all = ITEMS().filter(q => q.d === id), c = t => all.filter(t).length, nw = all.filter(q => st().wrong[q.id]).length;
  const btn = (m, ic, t, n) => n ? `<button class="act" data-pt="start" data-m="${m}"><span aria-hidden="true">${ic}</span><b>${t}</b><span>${n} ${tx('Aufgaben', 'tasks')}</span></button>` : '';
  return `<p><a class="btn ghost" href="#pt">← ${tx('Alle Arbeiten', 'All tests')}</a></p><h1>${d.icon} ${d.t}</h1><p class="muted">${d.fach} · ${d.info || ''}</p>
  ${EPS(id).length ? `<a class="podcta" href="#pt-${id}-hoeren"><span aria-hidden="true">🎧</span><b>${tx('Anhören – Podcast', 'Listen – podcast')}</b><span>${EPS(id).length} ${tx('Folgen', 'episodes')} · ${tx('erklärt alles zum Zuhören', 'explains everything')}</span></a>` : ''}<div class="actions">${btn('mix', '🎲', tx('Gemischte Runde', 'Mixed round'), Math.min(20, all.length))}${btn('bild', '🖼️', tx('Bildfragen', 'Picture questions'), c(q => q.img))}${btn('erkl', '🗣️', tx('Erklären & Sprechen', 'Explain & speak'), c(q => q.type === 'explain'))}${btn('mehr', '☑️', tx('Ankreuzen gemischt – eine oder mehrere richtig', 'Mixed: one or more correct'), Math.min(20, c(q => q.type === 'multi' || q.type === 'mc')))}${btn('rech', '🧮', tx('Rechnen', 'Calculate'), c(q => q.type === 'num'))}${btn('alle', '📚', tx('Alle Aufgaben', 'All tasks'), all.length)}${btn('fehler', '🔁', tx('Fehler wiederholen', 'Repeat mistakes'), nw)}</div>${vidList(id)}`;
 }
 function vRun() {
  const R = PR, d = DECKS().find(x => x.id === R.deck);
  if (R.i >= R.list.length) { const pc = Math.round(R.pts / R.list.length * 100); return `<div class="endcard pop"><span class="medal big" aria-hidden="true">${pc >= 80 ? '🏆' : pc >= 50 ? '✅' : '💪'}</span><p class="big">${R.pts} / ${R.list.length} ${tx('richtig', 'correct')} (${pc} %)</p><p class="muted">${tx('Falsche Aufgaben findest du unter „Fehler wiederholen“.', 'Wrong tasks are under “Repeat mistakes”.')}</p><div class="row center"><button class="btn pri" data-pt="again">${tx('Nochmal', 'Again')}</button><a class="btn" href="#pt-${R.deck}">${tx('Zurück', 'Back')}</a></div></div>`; }
  const q = R.list[R.i];
  let body = '';
  if (q.type === 'mc') {
   R.opts = R.opts || shuffle([q.a, ...q.w]);
   body = `<div class="opts">${R.opts.map((o, k) => `<button class="opt ${R.open ? (o === q.a ? 'ok' : o === R.picked ? 'no' : '') : ''}" data-pt="pick" data-k="${k}" ${R.open ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>`;
   if (R.open) body += `<div class="ptfb ${R.picked === q.a ? 'good' : 'bad'}"><b>${R.picked === q.a ? tx('Richtig!', 'Correct!') : tx('Leider falsch.', 'Not quite.')}</b> ${R.picked === q.a ? '' : `${tx('Richtig ist', 'Correct is')}: <b>${esc(q.a)}</b>.`} ${q.why ? esc(q.why) : ''}</div>`;
  }
  if (q.type === 'multi') {
   R.opts = R.opts || shuffle([...q.a, ...q.w]); const isA = o => q.a.includes(o), on = o => R.sel.includes(o);
   body = `<p class="muted small">☑️ ${tx('Eine oder mehrere Antworten können richtig sein – tippe alle richtigen an.', 'One or more answers may be correct – tap all correct ones.')}</p><div class="opts">${R.opts.map((o, k) => `<button class="opt ${R.open ? (isA(o) ? (on(o) ? 'ok' : 'ok miss') : on(o) ? 'no' : '') : on(o) ? 'picked' : ''}" data-pt="tog" data-k="${k}" aria-pressed="${on(o)}" ${R.open ? 'disabled' : ''}>${R.open ? (isA(o) ? '✓ ' : on(o) ? '✗ ' : '') : on(o) ? '☑ ' : '☐ '}${esc(o)}${R.open && isA(o) && !on(o) ? ` <small>(${tx('vergessen', 'missed')})</small>` : ''}</button>`).join('')}</div>`;
   if (!R.open) body += `<div class="row"><button class="btn pri" data-pt="mcheck">${tx('Prüfen', 'Check')}</button></div>`;
   else { const ok = R.res && R.res.ok; body += `<div class="ptfb ${ok ? 'good' : 'bad'}"><b>${ok ? tx('Alles richtig!', 'All correct!') : tx('Nicht ganz.', 'Not quite.')}</b> ${tx('Richtig sind', 'Correct')}: <b>${q.a.map(esc).join(' · ')}</b>. ${q.why ? esc(q.why) : ''}</div>`; }
  }
  if (q.type === 'explain') {
   if (!R.open) body = `<p class="muted small">${tx('Erklär es laut oder schreib es auf – in ganzen Sätzen. Die App prüft, ob die wichtigen Punkte vorkommen.', 'Explain aloud or type it – in full sentences. The app checks whether the key points appear.')}</p><textarea id="ptans" class="ptta" rows="5" placeholder="${tx('Deine Erklärung …', 'Your explanation …')}">${esc(R.ans)}</textarea><div class="row"><button class="btn" data-pt="mic">🎤 ${tx('Antwort sprechen', 'Speak answer')}</button><button class="btn pri" data-pt="check">${tx('Prüfen', 'Check')}</button><button class="btn ghost" data-pt="reveal">${tx('Lösung zeigen', 'Show answer')}</button></div>`;
   else body = `${R.ans ? `<p class="ptyour"><b>${tx('Deine Antwort', 'Your answer')}:</b> ${esc(R.ans)}</p>` : ''}<ul class="ptpts">${q.pts.map(([lab], k) => `<li class="${R.res && R.res.hits[k] ? 'hit' : 'miss'}">${R.res && R.res.hits[k] ? '✓' : '○'} ${esc(lab)}</li>`).join('')}</ul><div class="ptfb ${R.res && R.res.ok ? 'good' : 'bad'}">${R.res ? `<b>${R.res.hits.filter(Boolean).length} / ${q.pts.length} ${tx('Punkte genannt', 'points covered')}</b><br>` : ''}<b>${tx('Musterantwort', 'Model answer')}:</b> ${esc(q.model)}</div><button class="btn" data-pt="say" data-t="model">🔊 ${tx('Musterantwort vorlesen', 'Read model answer')}</button>`;
  }
  if (q.type === 'num') {
   if (!R.open) body = `<div class="row ptnum"><input id="ptans" inputmode="decimal" autocomplete="off" placeholder="${tx('Ergebnis', 'Result')}" value="${esc(R.ans)}"><span class="unit">${esc(q.unit || '')}</span><button class="btn pri" data-pt="check">${tx('Prüfen', 'Check')}</button></div><p class="muted small">${tx('Komma oder Punkt sind egal. Kleine Rundungsunterschiede zählen als richtig.', 'Comma or point both work. Small rounding differences count as correct.')}</p>`;
   else body = `<div class="ptfb ${R.res.ok ? 'good' : 'bad'}"><b>${R.res.ok ? tx('Richtig!', 'Correct!') : tx('Noch nicht.', 'Not yet.')}</b> ${tx('Lösung', 'Answer')}: <b>${String(q.ans).replace('.', ',')} ${esc(q.unit || '')}</b><br>${esc(q.steps || '')}</div>`;
  }
  return `<div class="ghead"><a class="btn ghost" href="#pt-${R.deck}">←</a><b>${d.icon} ${d.t}</b></div><div class="rprog">${bar(R.i / R.list.length * 100)}<span class="muted small">${R.i + 1}/${R.list.length}</span></div>
  <div class="qcard big-q slide-in"><span class="lfbadge">${esc(d.t)}${q.sec ? ' · ' + esc(q.sec) : ''}${q.type === 'explain' ? ' · 🗣️' : q.type === 'num' ? ' · 🧮' : q.type === 'multi' ? ' · ☑️ ' + tx('ankreuzen', 'tick') : ''}</span>
  <p class="qq">${esc(q.q)} <button class="ptspk" data-pt="say" data-t="q" aria-label="${tx('Frage vorlesen', 'Read question')}">🔊</button></p>${img(q)}${body}
  ${R.open ? `<div class="row"><button class="btn pri ptnext" data-pt="next">${R.i + 1 < R.list.length ? tx('Weiter', 'Next') : tx('Auswertung', 'Results')} →</button></div>` : ''}</div>`;
 }

 /* ---------- Hör-Modus (Podcast) ---------- */
 const EPS = id => (KC.PT.audio || []).filter(e => e.d === id);
 const sents = t => String(t).match(/[^.!?]+[.!?]*(\s+|$)/g) || [t];
 const spk = t => String(t).replace(/(\d)\.(\d{3})/g, '$1$2').replace(/(\d),(\d)/g, '$1 komma $2').replace(/\bR(\d)/g, 'R $1').replace(/%/g, ' Prozent');
 let POD = null, WL = null;
 const heard = () => (st().heard = st().heard || {});
 function podStop() { if (POD) POD.playing = false; try { speechSynthesis.cancel(); } catch (e) { } try { WL && WL.release(); } catch (e) { } WL = null; }
 function podUI() {
  document.querySelectorAll('.pods.on').forEach(x => x.classList.remove('on'));
  if (!POD) return; const el = document.getElementById(`ps-${POD.p}-${POD.s}`);
  if (el) { el.classList.add('on'); if (POD.playing) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  const pb = document.getElementById('podplay'); if (pb) pb.textContent = POD.playing ? '⏸' : '▶';
  const L = POD.list, e = L[POD.e]; const tot = e.parts.length; const pr = document.getElementById('podprog'); if (pr) pr.style.width = Math.round((POD.p + POD.s / Math.max(1, sents(e.parts[POD.p]).length)) / tot * 100) + '%';
 }
 function podSpeak() {
  if (!POD || !POD.playing) return; const L = POD.list, e = L[POD.e];
  if (!e) { POD.playing = false; podUI(); return; }
  let S = sents(e.parts[POD.p]);
  if (POD.s >= S.length) { POD.s = 0; POD.p++; if (POD.p >= e.parts.length) { heard()[e.d + '|' + e.t] = 1; save(); if (POD.auto && POD.e + 1 < L.length) { POD.e++; POD.p = 0; render(true); setTimeout(podSpeak, 600); } else { POD.p = 0; POD.playing = false; render(true); } return; } S = sents(e.parts[POD.p]); }
  podUI();
  const u = new SpeechSynthesisUtterance(spk(S[POD.s])); u.lang = 'de-DE'; u.rate = POD.rate; u.pitch = +(st().pitch || 1);
  const v = pickVoice(); if (v) u.voice = v;
  const tok = POD.tok = (POD.tok || 0) + 1;
  u.onend = () => { if (!POD || tok !== POD.tok || !POD.playing) return; POD.s++; setTimeout(podSpeak, POD.s >= S.length ? 450 : 80); };
  u.onerror = u.onend;
  try { speechSynthesis.speak(u); } catch (err) { }
 }
 function podPlay(on) {
  if (!('speechSynthesis' in window)) { alert(tx('Dein Browser kann nicht vorlesen.', 'Your browser cannot read aloud.')); return; }
  POD.playing = on; POD.tok = (POD.tok || 0) + 1; try { speechSynthesis.cancel(); } catch (e) { }
  if (on) { try { navigator.wakeLock && navigator.wakeLock.request('screen').then(w => WL = w).catch(() => { }); } catch (e) { } setTimeout(podSpeak, 120); }
  else { try { WL && WL.release(); } catch (e) { } WL = null; podUI(); }
 }
 function vPod(id) {
  const d = DECKS().find(x => x.id === id), L = EPS(id); if (!d || !L.length) return vDeck(id);
  if (!POD || POD.deck !== id) { podStop(); POD = { deck: id, list: L, e: 0, p: 0, s: 0, playing: false, rate: +(st().rate || 1), auto: true }; }
  const e = L[POD.e], H = heard(), min = x => Math.max(1, Math.round(x.parts.join(' ').split(/\s+/).length / 115 / POD.rate));
  return `<div class="ghead"><a class="btn ghost" href="#pt-${id}">←</a><b>🎧 ${d.t}</b></div>
  <div class="podcard"><div class="podtop"><span class="lfbadge">${tx('Folge', 'Episode')} ${POD.e + 1}/${L.length} · ~${min(e)} min</span><h2>${esc(e.t)}</h2></div>
  ${e.img ? `<div class="ptfig">${KC.PTIMG[e.img[0]](...e.img.slice(1))}</div>` : ''}
  <div class="podbar"><i id="podprog"></i></div>
  <div class="podctl"><button class="btn" data-pt="pprev" aria-label="${tx('Vorherige Folge', 'Previous')}">⏮</button><button class="btn" data-pt="pback" aria-label="${tx('Absatz zurück', 'Back')}">↺</button><button class="btn pri podplay" id="podplay" data-pt="pplay" aria-label="Play/Pause">${POD.playing ? '⏸' : '▶'}</button><button class="btn" data-pt="pfwd" aria-label="${tx('Absatz vor', 'Forward')}">↻</button><button class="btn" data-pt="pnext" aria-label="${tx('Nächste Folge', 'Next')}">⏭</button></div>
  <div class="podvoice"><b>🎙️ ${tx('Stimme', 'Voice')}</b>
  <div class="pchips">${(deVoices().length ? deVoices().sort((a, b) => vScore(b) - vScore(a)) : [{ name: '' }]).map((v, k) => `<button class="chipbtn ${!v.name || v.name === (pickVoice() || {}).name ? 'sel' : ''}" data-pt="pvoice" data-v="${esc(v.name)}">${v.name ? esc(v.name.replace(/^(Google|Microsoft)\s*/i, '').replace(/\s*\((Natural|Germany|Deutschland)\)/ig, '').replace(/Deutsch( \(?Deutschland\)?)?/i, 'Deutsch') + (k ? ' ' + (k + 1) : '') || 'Stimme ' + (k + 1)) : tx('Handy-Stimme', 'Phone voice')}</button>`).join('')}</div>
  <div class="pchips">${[['0.75', '🐻 ' + tx('Tief', 'Deep')], ['1', '🙂 Normal'], ['1.3', '🐦 ' + tx('Hell', 'Bright')]].map(([p, l]) => `<button class="chipbtn ${String(st().pitch || 1) === String(+p) ? 'sel' : ''}" data-pt="ppitch" data-p="${p}">${l}</button>`).join('')}</div>
  <div class="row"><button class="btn small" data-pt="ptest">🔊 ${tx('Probehören', 'Preview')}</button><a class="btn small ghost" href="intent:#Intent;action=com.android.settings.TTS_SETTINGS;end">⚙️ ${tx('Weitere Stimmen am Handy', 'More phone voices')}</a></div>
  ${deVoices().length < 2 ? `<p class="muted small">${tx('Dein Handy bietet der App nur eine deutsche Stimme an. Andere Sprecher wählst du über „Weitere Stimmen am Handy“: Google-Sprachausgabe → ⚙️ → Deutsch → Stimme I–V antippen. Danach App neu öffnen.', 'Only one German voice available. Pick other speakers in your phone settings.')}</p>` : ''}</div>
  <div class="podopt"><label>${tx('Tempo', 'Speed')} <select id="podrate">${[0.8, 0.9, 1, 1.1, 1.25, 1.4].map(r => `<option value="${r}" ${r === POD.rate ? 'selected' : ''}>${String(r).replace('.', ',')}×</option>`).join('')}</select></label><label><input type="checkbox" id="podauto" ${POD.auto ? 'checked' : ''}> ${tx('Nächste Folge automatisch', 'Autoplay next')}</label></div>
  <div class="podtext">${e.parts.map((t, p) => `<p data-pt="pjump" data-p="${p}">${sents(t).map((x, k) => `<span class="pods" id="ps-${p}-${k}">${esc(x)}</span>`).join('')}</p>`).join('')}</div>
  <p class="muted small">${tx('Tipp: Tippe auf einen Absatz, um dort weiterzuhören. Bildschirm bitte anlassen – bei gesperrtem Handy stoppt das Vorlesen im Browser.', 'Tip: tap a paragraph to jump there. Keep the screen on.')}</p></div>
  <h3>${tx('Alle Folgen', 'All episodes')}</h3><div class="podlist">${L.map((x, k) => `<button class="podep ${k === POD.e ? 'cur' : ''}" data-pt="pep" data-k="${k}"><span>${H[x.d + '|' + x.t] ? '✅' : k === POD.e ? '🎧' : '○'}</span><b>${k + 1}. ${esc(x.t)}</b><span class="muted small">~${min(x)} min</span></button>`).join('')}</div>${vidList(id)}`;
 }
 window.addEventListener('hashchange', () => { const vv = document.getElementById('view'); if (vv) vv.classList.remove('noanim'); if (!/-hoeren$/.test(location.hash)) podStop(); });
 document.addEventListener('change', e => {
  if (!POD) return;
  if (e.target.id === 'podrate') { POD.rate = +e.target.value; st().rate = POD.rate; save(); if (POD.playing) podPlay(true); }
  if (e.target.id === 'podauto') POD.auto = e.target.checked;
  if (e.target.id === 'podvoice') { st().voice = e.target.value; save(); if (POD.playing) podPlay(true); else sayPT('Hallo! So klinge ich, wenn ich dir die Kältetechnik erkläre.'); }
 });
 document.addEventListener('click', e => {
  const b = e.target.closest('[data-pt]'); if (!b || !POD || !/^p(play|prev|next|back|fwd|ep|jump|test|voice|pitch)$/.test(b.dataset.pt)) return; const a = b.dataset.pt, L = POD.list;
  const go = k => { const was = POD.playing; podPlay(false); POD.e = Math.max(0, Math.min(L.length - 1, k)); POD.p = 0; POD.s = 0; render(true); if (was) podPlay(true); };
  if (a === 'pplay') podPlay(!POD.playing);
  if (a === 'pvoice' || a === 'ppitch') { if (a === 'pvoice') { if (b.dataset.v) st().voice = b.dataset.v; } else st().pitch = +b.dataset.p; save(); const was = POD.playing; podPlay(false); render(true); if (was) podPlay(true); else sayPT('Hallo! So klinge ich, wenn ich dir die Kältetechnik erkläre.'); return; }
  if (a === 'ptest') { podPlay(false); sayPT('Hallo! So klinge ich, wenn ich dir die Kältetechnik erkläre.'); }
  if (a === 'pprev') go(POD.p === 0 && POD.s === 0 ? POD.e - 1 : POD.e);
  if (a === 'pnext') go(POD.e + 1);
  if (a === 'pep') { go(+b.dataset.k); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  if (a === 'pback' || a === 'pfwd' || a === 'pjump') { const n = L[POD.e].parts.length; POD.p = a === 'pjump' ? +b.dataset.p : Math.max(0, Math.min(n - 1, POD.p + (a === 'pfwd' ? 1 : (POD.s > 0 ? 0 : -1)))); POD.s = 0; if (POD.playing) podPlay(true); else podUI(); }
 });
 KC.vPT = (R) => R.id === '' ? vList() : R.pod ? vPod(R.id) : (PR && PR.deck === R.id && R.run ? vRun() : vDeck(R.id));
 document.addEventListener('submit', e => {
  if (e.target.id !== 'ptadd') return; e.preventDefault(); const f = new FormData(e.target), g = k => String(f.get(k) || '').trim();
  const rec = { fach: g('fach'), date: g('date'), std: g('std'), lehrer: g('lehrer'), thema: g('thema'), note: g('note'), mat: g('mat'), deck: g('deck') };
  if (!rec.fach || !/^\d{4}-\d{2}-\d{2}$/.test(rec.date)) return;
  const U = ustore(); if (EDIT) { const u = U.find(x => x.id === EDIT); if (u) Object.assign(u, rec); EDIT = null; } else U.push(Object.assign({ id: Date.now().toString(36) }, rec));
  save(); render(true); const v = document.getElementById('view') || document.querySelector('main'); if (v) v.classList.add('noanim');
 });
 document.addEventListener('input', e => { if (e.target.id === 'ptans' && PR) PR.ans = e.target.value; });
 document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'ptans' && e.target.tagName === 'INPUT') { e.preventDefault(); document.querySelector('[data-pt="check"]')?.click(); } });
 document.addEventListener('click', e => {
  const b = e.target.closest('[data-pt]'); if (!b) return; const a = b.dataset.pt;
  if (a === 'start') { const id = location.hash.slice(4).replace(/-.*/, ''); startPT(id, b.dataset.m); location.hash = `pt-${id}-run`; return; }
  if (a === 'uedit') { EDIT = b.dataset.id; render(true); setTimeout(() => document.getElementById('ptadd')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50); return; }
  if (a === 'ucancel') { EDIT = null; render(true); return; }
  if (a === 'udel') { if (confirm(tx('Diese Prüfung löschen?', 'Delete this test?'))) { const U = ustore(), i = U.findIndex(x => x.id === b.dataset.id); if (i >= 0) U.splice(i, 1); save(); render(true); } return; }
  if (!PR) return; const q = PR.list[PR.i];
  if (a === 'pick' && !PR.open) { PR.picked = PR.opts[+b.dataset.k]; done(PR.picked === q.a); A().fx(PR.picked === q.a, b); }
  if (a === 'tog' && !PR.open) { const o = PR.opts[+b.dataset.k], i = PR.sel.indexOf(o), on = i < 0; if (on) PR.sel.push(o); else PR.sel.splice(i, 1); b.classList.toggle('picked', on); b.setAttribute('aria-pressed', on); b.firstChild.nodeValue = (on ? '☑ ' : '☐ ') + b.firstChild.nodeValue.slice(2); return; }
  if (a === 'mcheck' && !PR.open) { if (!PR.sel.length) return; const ok = PR.sel.length === q.a.length && PR.sel.every(o => q.a.includes(o)); PR.res = { ok }; done(ok); A().fx(ok, b); return; }
  if (a === 'check') { const el = document.getElementById('ptans'); PR.ans = el ? el.value : PR.ans; if (!String(PR.ans).trim()) { el && el.focus(); return; } check(); }
  if (a === 'reveal') { const el = document.getElementById('ptans'); PR.ans = el ? el.value : ''; PR.res = null; done(false); }
  if (a === 'mic') listen(b);
  if (a === 'say') sayPT(b.dataset.t === 'model' ? q.model : q.q + (q.type === 'mc' || q.type === 'multi' ? '. ' + (PR.opts || []).join('. ') : ''));
  if (a === 'next') { const v = document.getElementById('view'); if (v) v.classList.remove('noanim'); next(); }
  if (a === 'again') { startPT(PR.deck, PR.mode); render(true); }
 });
})();
