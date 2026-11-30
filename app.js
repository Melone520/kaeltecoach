/* KälteCoach – App-Logik. Keine externen Abhängigkeiten.
   Aufbau: Speicher · Sprache · Fragen-Pool · Fortschritt/XP/Abzeichen · Grafiken · Ansichten · Spiele · Ereignisse */
{
const KC = window.KC;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss');

/* ---------- Lokaler Speicher ---------- */
const KEY = 'kaeltecoach.v1';
const DEF = () => ({ lang: (navigator.language || 'de').toLowerCase().startsWith('en') ? 'en' : 'de', rm: null, q: {}, done: {}, xp: 0, ok: 0, ans: 0, day: { last: '', streak: 0 }, best: {}, badges: {}, seen: {}, mix: '', exam: null, game: { best: null, wins: 0, perfect: 0 }, login: '', qd: null, qtot: 0, rev: {}, lek: {}, wrong: {}, gpRes: [], gpScope: 10, dates: [], own: null });
let S;
try { S = Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = DEF(); }
['q', 'done', 'best', 'badges', 'seen', 'rev', 'lek', 'wrong'].forEach(k => S[k] = S[k] || {});
let storageOk = true;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); storageOk = true; } catch (e) { storageOk = false; } if (typeof scheduleSnap === 'function') scheduleSnap(); }

/* ---------- Sprache ---------- */
const tx = (de, en) => S.lang === 'en' ? en : de;
const L = o => (o && typeof o === 'object') ? (o[S.lang] ?? o.de) : o;
const num = (x, d) => Number(x).toLocaleString(S.lang === 'de' ? 'de-DE' : 'en-GB', { maximumFractionDigits: d ?? 2, minimumFractionDigits: 0 });
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fmtDate = iso => new Date(iso + 'T00:00:00').toLocaleDateString(S.lang === 'de' ? 'de-DE' : 'en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
const LEVELS = [[0, 'Einstieg', 'Starter'], [10, 'Grundlagen', 'Basics'], [30, 'Aufbau', 'Building up'], [55, 'Vertiefung', 'Deepening'], [80, 'Prüfungsfit', 'Exam-ready'], [100, 'Ausbildungsprofi', 'Apprenticeship pro']];
const fieldTitle = n => { const f = KC.FIELDS[n - 1]; return S.lang === 'de' ? f[3] : f[4]; };

/* ---------- Animationen ---------- */
const sysRM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const reduce = () => S.rm === null ? sysRM.matches : !!S.rm;
const applyRM = () => document.documentElement.classList.toggle('rm', reduce());

/* ---------- Fragen-Pool ---------- */
const UN = KC.UNITS;
const POOL = [];
UN.forEach(u => u.quiz.forEach((q, k) => POOL.push({ id: `${u.id}-${k}`, lf: 1, unit: u.id, q: q.q, opts: q.o.map((o, j) => ({ t: o, ok: j === q.a })), why: q.why, src: q.src })));
KC.Q.forEach((q, i) => !q.dup && POOL.push({ id: `b${i}`, lf: q.lf, q: q.q, opts: q.o.map((o, j) => ({ t: o, ok: j === q.a })), why: q.why, src: q.src }));
const byLf = n => POOL.filter(q => q.lf === n);
const TERMS = [...KC.TERMS.map(t => Object.assign({ lf: 1 }, t)), ...KC.TERMS2];
/* Zusätzliche Fragen, automatisch aus geprüften Daten erzeugt:
   1) Begriff erkennen (aus KC.TERMS/TERMS2), 2) Formeln umstellen (KC.UMST). Quellen werden übernommen. */
TERMS.forEach((t, i) => {
 if (norm(t.s.de).includes(norm(t.k[0]).slice(0, 6))) return;
 let others = TERMS.filter(x => x !== t && x.lf === t.lf && norm(x.k[0]) !== norm(t.k[0]));
 if (others.length < 2) others = TERMS.filter(x => x !== t && Math.abs(x.lf - t.lf) <= 2 && norm(x.k[0]) !== norm(t.k[0]));
 if (others.length < 2) return;
 const ds = shuffle(others).slice(0, 2), nm = (x, l) => x.k[l === 'de' ? 0 : Math.min(1, x.k.length - 1)];
 POOL.push({ id: `t${i}`, lf: t.lf, gen: 'term', acc: t.k, q: { de: `Welcher Begriff passt? „${t.s.de}“`, en: `Which term fits? “${t.s.en}”` }, opts: [{ t: { de: nm(t, 'de'), en: nm(t, 'en') }, ok: true }, ...ds.map(x => ({ t: { de: nm(x, 'de'), en: nm(x, 'en') }, ok: false }))], why: { de: `${nm(t, 'de')}: ${t.s.de}`, en: `${nm(t, 'en')}: ${t.s.en}` }, src: t.src });
});
KC.UMST.forEach((u, i) => POOL.push({ id: `f${i}`, lf: u.lf, gen: 'umst', q: { de: `Stelle ${u.f} nach ${u.v} um.`, en: `Rearrange ${u.f} for ${u.v}.` }, opts: [{ t: { de: u.a, en: u.a }, ok: true }, ...u.w.map(w => ({ t: { de: w, en: w }, ok: false }))], why: { de: `Richtig: ${u.a}. Tipp: Was auf der einen Seite multipliziert, wird beim Umstellen auf der anderen Seite geteilt – und umgekehrt.`, en: `Correct: ${u.a}. Tip: what multiplies on one side divides on the other when rearranging – and vice versa.` }, src: u.src }));
/* 3) Formelzeichen und Formel-Zuordnung (aus KC.CALC + KC.FN) */
(() => {
 const fs = KC.CALC.map(g => { let how; try { how = g.gen().how; } catch (e) { return null; } return { g, how, fn: KC.FN[g.id] }; }).filter(x => x && x.fn && (x.g.cat || (() => { try { return x.g.gen().cat; } catch (e) { return ''; } })()) !== 'unit');
 const pairs = (txt) => String(txt).split(' · ').map(p => { const i = p.indexOf(': '); return i > 0 ? [p.slice(0, i).trim(), p.slice(i + 2).trim()] : null; }).filter(Boolean);
 const allMean = { de: [...new Set(fs.flatMap(f => pairs(f.fn[2]).map(p => p[1])))], en: [...new Set(fs.flatMap(f => pairs(f.fn[3]).map(p => p[1])))] };
 const seenSym = new Set();
 fs.forEach(f => {
  const de = pairs(f.fn[2]), en = pairs(f.fn[3]);
  de.forEach(([sym, mean], k) => {
   const key = sym + '|' + mean; if (seenSym.has(key) || !en[k]) return; seenSym.add(key);
   const wrongDe = shuffle(allMean.de.filter(m => m !== mean)).slice(0, 2), wrongEn = wrongDe.map(w => allMean.en[allMean.de.indexOf(w)] || w);
   POOL.push({ id: `s${f.g.id}-${k}`, lf: f.g.lf, gen: 'sym', q: { de: `Was bedeutet „${sym}“ in der Formel ${f.how.de}?`, en: `What does “${sym}” mean in ${f.how.en}?` }, opts: [{ t: { de: mean, en: en[k][1] }, ok: true }, ...wrongDe.map((w, i) => ({ t: { de: w, en: wrongEn[i] }, ok: false }))], why: { de: `${f.fn[0]}: ${f.how.de} – ${f.fn[2]}`, en: `${f.fn[1]}: ${f.how.en} – ${f.fn[3]}` }, src: f.g.src });
  });
 });
 const seenName = new Set(), seenFam = new Set();
 fs.forEach(f => {
  const fam = [...new Set(String(f.how.de).match(/[A-Za-zΔηλρφεϑ][a-z₀-₉]*/g) || [])].sort().join(','); if (seenName.has(f.fn[0]) || seenFam.has(fam)) return; seenName.add(f.fn[0]); seenFam.add(fam);
  const others = shuffle(fs.filter(x => x.how.de !== f.how.de)).slice(0, 2);
  POOL.push({ id: `g${f.g.id}`, lf: f.g.lf, gen: 'form', q: { de: `Welche Formel gehört zu „${f.fn[0]}“?`, en: `Which formula belongs to “${f.fn[1]}”?` }, opts: [{ t: f.how, ok: true }, ...others.map(x => ({ t: x.how, ok: false }))], why: { de: `${f.fn[0]}: ${f.how.de} (${f.fn[2]})`, en: `${f.fn[1]}: ${f.how.en} (${f.fn[3]})` }, src: f.g.src });
 });
})();

/* 4) Weitere Fragen aus geprüften Daten der App: Kältemittel-Tabellen (NIST), Abläufe, Störungsfälle,
      Werkzeug je Auftrag, Schaltzeichen, Einheiten (NIST SP 811). Quelle wird jeweils übernommen. */
(() => {
 const D = (de, en) => ({ de, en: en || de }), opt = (t, ok) => ({ t, ok }), add = o => POOL.push(o);
 const nf = (x, l) => { const s = x >= 10 ? x.toFixed(1) : x >= 1 ? x.toFixed(2) : x.toFixed(3); return l === 'de' ? s.replace('.', ',') : s; };
 const ND = x => D(`${nf(x, 'de')} bar`, `${nf(x, 'en')} bar`);
 // NIST: Sättigungsdruck zu Temperatur und umgekehrt
 Object.entries(KC.SAT).forEach(([f, d]) => {
  const rows = d.res.filter(r => r[0] % 10 === 0 && r[0] >= -30 && r[0] <= 50), keepP = [-20, 0, 20].filter(t => rows.some(r => r[0] === t)), keepM = rows.some(r => r[0] === 40) ? 40 : 0;
  rows.forEach((r, k) => {
   const far = rows.filter(x => Math.abs(x[0] - r[0]) >= 20), other = Object.entries(KC.SAT).filter(([g]) => g !== f).map(([, v]) => v.res.find(x => x[0] === r[0])).filter(Boolean).filter(x => Math.abs(x[1] / r[1] - 1) > .25);
   const ws = shuffle([...far.map(x => x[1]), ...other.map(x => x[1])]).filter((v, i, a) => a.indexOf(v) === i && Math.abs(v / r[1] - 1) > .2).slice(0, 2);
   if (ws.length < 2) return;
   if (keepP.includes(r[0])) add({ id: `n${f}${r[0]}`, lf: 6, gen: 'sat', num: { v: r[1], rel: .06, u: 'bar' }, q: D(`${KC.SATN[f]}: Welcher Sättigungsdruck (absolut) gehört zu ${r[0]} °C?`, `${f}: which saturation pressure (absolute) belongs to ${r[0]} °C?`), opts: [opt(ND(r[1]), true), ...ws.map(w => opt(ND(w), false))], why: D(`Laut NIST-Tabelle: ${nf(r[1], 'de')} bar absolut, also etwa ${nf(Math.max(0, r[1] - 1.013), 'de')} bar Überdruck.`, `NIST table: ${nf(r[1], 'en')} bar absolute, i.e. about ${nf(Math.max(0, r[1] - 1.013), 'en')} bar gauge.`), src: ['nist'] });
   if (r[0] === keepM && r[1] > 1.6) {
    const pe = r[1] - 1.01325, wt = shuffle(rows.filter(x => Math.abs(x[0] - r[0]) >= 15).map(x => x[0])).slice(0, 2);
    add({ id: `m${f}${r[0]}`, lf: 10, gen: 'sat', num: { v: r[0], abs: 3, u: '°C' }, q: D(`Anlage mit ${KC.SATN[f]}: Das Manometer zeigt ${nf(pe, 'de')} bar Überdruck. Welche Sättigungstemperatur gehört dazu?`, `System with ${f}: the gauge shows ${nf(pe, 'en')} bar gauge. Which saturation temperature belongs to it?`), opts: [opt(D(`${r[0]} °C`), true), ...wt.map(w => opt(D(`${w} °C`), false))], why: D(`Erst in Absolutdruck umrechnen: ${nf(pe, 'de')} + 1,013 ≈ ${nf(r[1], 'de')} bar. Laut NIST-Tabelle gehört dazu ${r[0]} °C.`, `First convert to absolute: ${nf(pe, 'en')} + 1.013 ≈ ${nf(r[1], 'en')} bar. The NIST table gives ${r[0]} °C.`), src: ['nist'] });
   }
  });
  add({ id: `k${f}`, lf: 6, gen: 'sat', q: D(`Bei welcher Temperatur liegt der kritische Punkt von ${KC.SATN[f]}?`, `At what temperature is the critical point of ${f}?`), opts: shuffle([opt(D(`≈ ${Math.round(d.Tc)} °C`), true), ...shuffle(Object.entries(KC.SAT).filter(([g, v]) => g !== f && Math.abs(v.Tc - d.Tc) > 8).map(([, v]) => opt(D(`≈ ${Math.round(v.Tc)} °C`), false))).slice(0, 2)]), why: D(`NIST: ${String(d.Tc).replace('.', ',')} °C bei ${String(d.pc).replace('.', ',')} bar. Oberhalb davon kann das Kältemittel nicht mehr verflüssigt werden.`, `NIST: ${d.Tc} °C at ${d.pc} bar. Above it the refrigerant can no longer be condensed.`), src: ['nist'] });
 });
 // Abläufe: Was kommt als Nächstes?
 const SEQLF = { inb: 10, loet: 2, evak: 10, fsr: 4, kuehl: 5, sich: 10, abp: 10 };
 KC.SEQ.forEach(s => s.steps.forEach((st, i) => {
  if (i >= s.steps.length - 1) return;
  const n1 = s.steps.length - 1, pick3 = [0, Math.floor(n1 / 2), n1 - 1]; if (!pick3.includes(i)) return;
  const ws = shuffle(s.steps.filter((x, j) => j !== i + 1 && j !== i)).slice(0, 2); if (ws.length < 2) return;
  add({ id: `q${s.id}${i}`, lf: SEQLF[s.id] || 10, gen: 'seq', q: D(`Ablauf „${s.t.de}“: Was kommt direkt nach „${st.de}“?`, `Sequence “${s.t.en}”: what comes right after “${st.en}”?`), opts: [opt(s.steps[i + 1], true), ...ws.map(w => opt(w, false))], why: D(`Reihenfolge: ${s.steps.map((x, j) => `${j + 1}. ${x.de}`).join(' → ')}`, `Order: ${s.steps.map((x, j) => `${j + 1}. ${x.en}`).join(' → ')}`), src: s.src });
 }));
 // Störungsfälle: Ursache und Abhilfe
 const lvl = v => ({ lo: ['niedrig', 'low'], ok: ['normal', 'normal'], hi: ['hoch', 'high'] })[v];
 KC.SIM.forEach(c => {
  const ab = KC.MEAS.filter(([m]) => c.meas[m].v !== 'ok').map(([m, , n]) => [`${n.de}: ${c.meas[m].t.de}`, `${n.en}: ${c.meas[m].t.en}`]);
  const ctx = [`„${c.call.de}“ Saugdruck ${lvl(c.lp)[0]}, Hochdruck ${lvl(c.hp)[0]}${ab.length ? '; ' + ab.map(x => x[0]).join('; ') : ''}.`, `“${c.call.en}” Suction ${lvl(c.lp)[1]}, high pressure ${lvl(c.hp)[1]}${ab.length ? '; ' + ab.map(x => x[1]).join('; ') : ''}.`];
  const others = shuffle(KC.SIM.filter(x => x.id !== c.id));
  add({ id: `z${c.id}`, lf: 5, gen: 'sim', q: D(`${ctx[0]} Welche Ursache passt?`, `${ctx[1]} Which cause fits?`), opts: [opt(KC.DIAG[c.id], true), ...others.slice(0, 2).map(x => opt(KC.DIAG[x.id], false))], why: c.why, src: c.src });
  add({ id: `y${c.id}`, lf: 5, gen: 'sim', q: D(`Diagnose: ${KC.DIAG[c.id].de}. Was ist die richtige Abhilfe?`, `Diagnosis: ${KC.DIAG[c.id].en}. What is the right remedy?`), opts: [opt(c.fix, true), ...others.slice(2, 4).map(x => opt(x.fix, false))], why: c.why, src: c.src });
 });
 // Schaltzeichen aus der Beschreibung erkennen
 KC.SYM.forEach(s => {
  const ws = shuffle(KC.SYM.filter(x => x.id !== s.id)).slice(0, 2);
  add({ id: `x${s.id}`, lf: ['sks', 'sko', 'spu', 'thr'].includes(s.id) ? 9 : 3, gen: 'symb', q: D(`Welches Schaltzeichen ist das: ${s.h.de}`, `Which symbol is this: ${s.h.en}`), opts: [opt(s.n, true), ...ws.map(w => opt(w.n, false))], why: D(`${s.n.de} – nach EN 60617.`, `${s.n.en} – to EN 60617.`), src: s.src });
 });
 // Einheiten umrechnen (Faktoren aus NIST SP 811)
 const U = [
  [1, 'psi', 'bar', 0.06894757, [30, 150]],
  [6, 'Btu/h', 'W', 0.2930711, [9000, 24000]],
  [7, 'inch (Zoll)', 'mm', 25.4, [0.375, 0.875]],
  [1, 'kWh', 'MJ', 3.6, [5]]
 ];
 U.forEach(([lf, a, b, k, vals]) => vals.forEach(v => {
  const r = v * k, f = x => x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2), dd = x => f(x).replace('.', ',');
  const ws = [r * 10, r / 10, v / k].filter(x => Math.abs(x / r - 1) > .3).slice(0, 2);
  const va = String(v).replace('.', ',');
  add({ id: `u${a}${v}`, lf, gen: 'unit', num: { v: r, rel: .04, u: b }, q: D(`Wie viel sind ${va} ${a} in ${b}?`, `How much is ${v} ${a} in ${b}?`), opts: [opt(D(`≈ ${dd(r)} ${b}`, `≈ ${f(r)} ${b}`), true), ...ws.map(w => opt(D(`≈ ${dd(w)} ${b}`, `≈ ${f(w)} ${b}`), false))], why: D(`1 ${a} = ${String(k).replace('.', ',')} ${b} → ${va} × ${String(k).replace('.', ',')} ≈ ${dd(r)} ${b}.`, `1 ${a} = ${k} ${b} → ${v} × ${k} ≈ ${f(r)} ${b}.`), src: ['nsi811'] });
 }));
 [[-40, -40], [77, 25]].forEach(([F, C]) => {
  const ws = shuffle([C + 18, C - 18, F - 32, Math.round(F / 1.8)].filter(x => x !== C)).slice(0, 2);
  add({ id: `uF${F}`, lf: 1, gen: 'unit', num: { v: C, abs: 1.5, u: '°C' }, q: D(`Wie viel sind ${F} °F in °C?`, `How much is ${F} °F in °C?`), opts: [opt(D(`${C} °C`), true), ...ws.map(w => opt(D(`${w} °C`), false))], why: D(`t in °C = (t in °F − 32) / 1,8 = (${F} − 32) / 1,8 = ${C} °C.`, `t in °C = (t in °F − 32) / 1.8 = (${F} − 32) / 1.8 = ${C} °C.`), src: ['nsi811'] });
 });
})();


/* 5) Mehrfachauswahl: handgeschrieben (KC.QM) und aus Werkzeug-, Ablauf- und Störungsdaten */
(() => {
 const D = (de, en) => ({ de, en: en || de }), mk = (id, lf, src, q, ok, no, why) => POOL.push({ id, lf, gen: 'multi', type: 'multi', src, q, why, opts: [...ok.map(t => ({ t, ok: true })), ...no.map(t => ({ t, ok: false }))] });
 KC.QM.forEach((m, i) => mk(`M${i}`, m.lf, m.src, m.q, m.ok, m.no, m.why));
 const PLLF = { loet: 2, evak: 10, fuell: 10, leck: 10, elek: 3, rueck: 5 };
 KC.PLAN.forEach(p => mk(`MP${p.id}`, PLLF[p.id] || 10, p.src, D(`Auftrag „${p.t.de}“: Was brauchst du dafür? (mehrere richtig)`, `Job “${p.t.en}”: what do you need? (several correct)`), shuffle(p.need).slice(0, 4).map(k => KC.TOOLS[k]), shuffle(p.no).slice(0, 2).map(k => KC.TOOLS[k]), p.note));
})();

/* 6) Ähnliche Fragen vermeiden: automatisch erzeugte Fragen fallen weg, wenn eine andere Frage
      (handgeschrieben oder Mehrfachauswahl) denselben Inhalt schon abfragt. */
(() => {
 const L = x => (x && x.de) || x || '', stop = new Set('welche welcher welches warum wofür wozu womit wodurch woran gehört gehören passt passen nach einer einem eines eine einen dieser diese dieses beim nicht immer etwa ungefähr werden wird sind ist hat haben kann können mehrere richtig begriff zeichen formel'.split(' '));
 const tok = q => new Set(norm(L(q.q) + ' ' + q.opts.filter(o => o.ok).map(o => L(o.t)).join(' ')).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 3 && !stop.has(w)).map(w => w.slice(0, 6)));
 const prio = q => !q.gen ? 0 : q.gen === 'multi' ? 1 : 2, fam = new Set(['sat', 'seq', 'unit', 'sim', 'symb', 'term']);
 const order = POOL.map((q, i) => [prio(q), i, q]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
 const kept = [], drop = new Set();
 order.forEach(q => {
  const T = tok(q); q._t = T;
  if (q.gen && q.gen !== 'multi') {
   for (const k of kept) { if (k.gen && k.gen === q.gen && fam.has(q.gen)) continue; let n = 0; T.forEach(w => k._t.has(w) && n++); if (n >= 3 && n / Math.min(T.size, k._t.size) >= (q.gen === 'term' && !k.gen ? .6 : .7)) { drop.add(q); break; } }
  }
  if (!drop.has(q)) kept.push(q);
 });
 for (let i = POOL.length - 1; i >= 0; i--) if (drop.has(POOL[i])) POOL.splice(i, 1);
 POOL.forEach(q => delete q._t);
})();
window.KCPOOL = POOL;
/* Rechenaufgaben als Auswahlfrage – jedes Mal mit neuen Zahlen */
const fmtNum = (x, d) => Number(x).toLocaleString(S.lang === 'de' ? 'de-DE' : 'en-GB', { maximumFractionDigits: d, minimumFractionDigits: 0 });
function calcMC(g) {
 const c = g.gen(), d = c.d ?? 2, f = v => `${fmtNum(v, d)}${c.u ? ' ' + c.u : ''}`, right = f(c.a);
 const alts = [c.a * 10, c.a / 10, c.a * 2, c.a / 2, c.a * 100, c.a / 100, c.a + (Math.abs(c.a) >= 10 ? 10 : 1)].map(f).filter(x => x !== right);
 const wrong = [...new Set(alts)]; const pickW = shuffle(wrong).slice(0, 2);
 const qtxt = { de: c.q.de.replace(/(\d)\.(\d)/g, '$1,$2'), en: c.q.en };
 return { id: `c:${g.id}`, lf: g.lf, gen: 'calc', q: qtxt, opts: [{ t: { de: right, en: right }, ok: true }, ...pickW.map(w => ({ t: { de: w, en: w }, ok: false }))], why: { de: `Rechenweg: ${c.how.de} → ${right}`, en: `Working: ${c.how.en} → ${right}` }, src: g.src };
}
const calcFor = (pred, n) => shuffle(KC.CALC.filter(pred)).slice(0, n).map(calcMC);


/* ---------- Fortschritt, XP, Serie, Abzeichen ---------- */
const lfPct = n => { const qs = byLf(n); return qs.length ? Math.round(qs.filter(q => S.q[q.id]).length / qs.length * 100) : 0; };
const overall = () => Math.round(KC.FIELDS.reduce((a, f) => a + lfPct(f[0]), 0) / KC.FIELDS.length * 10) / 10;
const level = () => { const p = overall(); let i = 0; LEVELS.forEach((l, j) => { if (p >= l[0]) i = j; }); return { i, p }; };
const unitDone = u => !!S.done[u.id];
const doneCount = () => UN.filter(unitDone).length;
function touchDay() {
 const d = today(); if (S.day.last === d) return;
 const y = new Date(); y.setDate(y.getDate() - 1);
 const ys = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
 S.day.streak = S.day.last === ys ? S.day.streak + 1 : 1; S.day.last = d;
}
const BADGES = [
 { id: 'first', i: '🎯', t: ['Erster Treffer', 'First hit'], d: ['Erste richtige Antwort', 'First correct answer'], c: () => S.ok >= 1 },
 { id: 'c50', i: '⭐', t: ['50 richtig', '50 correct'], d: ['50 richtige Antworten', '50 correct answers'], c: () => S.ok >= 50 },
 { id: 'c200', i: '🌟', t: ['200 richtig', '200 correct'], d: ['200 richtige Antworten', '200 correct answers'], c: () => S.ok >= 200 },
 { id: 'c500', i: '🏆', t: ['500 richtig', '500 correct'], d: ['500 richtige Antworten', '500 correct answers'], c: () => S.ok >= 500 },
 { id: 's3', i: '🔥', t: ['3 Tage Serie', '3-day streak'], d: ['3 Tage in Folge gelernt', 'Learned 3 days in a row'], c: () => S.day.streak >= 3 },
 { id: 's7', i: '🔥', t: ['7 Tage Serie', '7-day streak'], d: ['7 Tage in Folge gelernt', 'Learned 7 days in a row'], c: () => S.day.streak >= 7 },
 { id: 'lf1', i: '❄️', t: ['Lernfeld 1 komplett', 'Learning field 1 done'], d: ['Alle Einheiten von LF 1', 'All LF 1 units'], c: () => doneCount() === UN.length },
 { id: 'all17', i: '🧭', t: ['Entdecker', 'Explorer'], d: ['In allen 17 Lernfeldern geübt', 'Practised in all 17 fields'], c: () => KC.FIELDS.every(f => S.seen[f[0]]) },
 { id: 'kreis', i: '🔄', t: ['Kreislauf-Profi', 'Cycle pro'], d: ['Kreislauf ohne Fehler gebaut', 'Built the cycle without mistakes'], c: () => S.game.perfect > 0 },
 { id: 'blitz', i: '⚡', t: ['Blitzmerker', 'Quick thinker'], d: ['15 Punkte in der Blitzrunde', '15 points in Lightning round'], c: () => (S.best.blitz || 0) >= 15 },
 { id: 'tf', i: '👍', t: ['Faktenchecker', 'Fact checker'], d: ['15 richtig bei Wahr oder falsch', '15 right in True or false'], c: () => (S.best.tf || 0) >= 15 },
 { id: 'mem', i: '🧠', t: ['Gedächtnis', 'Memory'], d: ['Memory gelöst', 'Solved Memory'], c: () => !!S.best.mem },
 { id: 'calc', i: '🧮', t: ['Rechenkönig', 'Number cruncher'], d: ['10 Rechnungen in Folge richtig', '10 calculations in a row'], c: () => (S.best.calc || 0) >= 10 },
 { id: 'sort', i: '🗂️', t: ['Ordnungsprofi', 'Sorting pro'], d: ['Ein Sortierspiel fehlerfrei', 'A sorting game without mistakes'], c: () => !!S.best.sortPerfect },
 { id: 'mix', i: '📅', t: ['Tagesmix', 'Daily mix'], d: ['Tagesmix abgeschlossen', 'Finished a daily mix'], c: () => !!S.mix },
 { id: 'lv5', i: '❄️', t: ['Schneeflocke', 'Snowflake'], d: ['Spieler-Level 5 erreicht', 'Reached player level 5'], c: () => plv(S.xp).L >= 5 },
 { id: 'lv10', i: '🧊', t: ['Eiszapfen', 'Icicle'], d: ['Spieler-Level 10 erreicht', 'Reached player level 10'], c: () => plv(S.xp).L >= 10 },
 { id: 'lv20', i: '🏔️', t: ['Kältemeister', 'Cold master'], d: ['Spieler-Level 20 erreicht', 'Reached player level 20'], c: () => plv(S.xp).L >= 20 },
 { id: 'q1', i: '🎯', t: ['Erste Quest', 'First quest'], d: ['Erste Tagesquest abgeholt', 'Claimed a first daily quest'], c: () => (S.qtot || 0) >= 1 },
 { id: 'q10', i: '🎖️', t: ['Questjäger', 'Quest hunter'], d: ['10 Tagesquests abgeholt', 'Claimed 10 daily quests'], c: () => (S.qtot || 0) >= 10 },
 { id: 'k1', i: '📖', t: ['Erstes Kapitel', 'First chapter'], d: ['Ein Lektionskapitel geschafft', 'Finished a lesson chapter'], c: () => lekCount() >= 1 },
 { id: 'k10', i: '📚', t: ['Leseratte', 'Bookworm'], d: ['10 Lektionskapitel geschafft', 'Finished 10 chapters'], c: () => lekCount() >= 10 },
 { id: 'kall', i: '🎓', t: ['Alle Lektionen', 'All lessons'], d: ['Alle Kapitel in LF 2–17 geschafft', 'Finished all chapters in LF 2–17'], c: () => ALLCH.length && lekCount() === ALLCH.length },
 { id: 'gp1', i: '📝', t: ['Probelauf', 'Test run'], d: ['Eine Probeprüfung abgeschlossen', 'Finished a mock exam'], c: () => (S.gpRes || []).length > 0 },
 { id: 'gp50', i: '✅', t: ['Bestanden', 'Passed'], d: ['Probeprüfung mit 50 Punkten oder mehr', 'Mock exam with 50 points or more'], c: () => (S.gpRes || []).some(r => r.pts >= 50) },
 { id: 'gp81', i: '🏅', t: ['Gut vorbereitet', 'Well prepared'], d: ['Probeprüfung mit 81 Punkten oder mehr', 'Mock exam with 81 points or more'], c: () => (S.gpRes || []).some(r => r.pts >= 81) },
 { id: 'own1', i: '🗂️', t: ['Selbstlerner', 'Self-learner'], d: ['Eigenes Material in Lernkarten verwandelt', 'Turned own material into flashcards'], c: () => !!(S.own && S.own.cards.length) },
 { id: 'wiso', i: '⚖️', t: ['Rechtskundig', 'Law-savvy'], d: ['Alle WiSo-Fragen sicher', 'All WiSo questions mastered'], c: () => WPOOL.every(q => S.q[q.id]) },
 { id: 's30', i: '🌋', t: ['30 Tage Serie', '30-day streak'], d: ['30 Tage in Folge dabei', '30 days in a row'], c: () => S.day.streak >= 30 },
 ...KC.FIELDS.map(f => ({ id: `m${f[0]}`, i: '🎓', t: [`LF ${f[0]} sicher`, `LF ${f[0]} mastered`], d: [`80 % der Fragen in LF ${f[0]} richtig`, `80 % of LF ${f[0]} questions right`], c: () => lfPct(f[0]) >= 80 }))
];
function checkBadges() {
 const fresh = BADGES.filter(b => !S.badges[b.id] && b.c());
 fresh.forEach(b => S.badges[b.id] = today());
 if (fresh.length) { save(); fresh.forEach((b, k) => setTimeout(() => toast(`${b.i} ${tx('Abzeichen', 'Badge')}: ${b.t[S.lang === 'de' ? 0 : 1]}`, 'badge'), 400 + k * 900)); confetti(); }
}
function addXP(n, el, reward) {
 touchDay(); const before = plv(S.xp).L; S.xp += n; if (!reward) { QD().c.xp = (QD().c.xp || 0) + n; wkInc('xp', n); } save();
 if (el && !reduce()) { const r = el.getBoundingClientRect(), f = document.createElement('div'); f.className = 'xpfly'; f.textContent = `+${n} XP`; f.style.left = `${r.left + r.width / 2}px`; f.style.top = `${r.top}px`; document.body.appendChild(f); setTimeout(() => f.remove(), 1100); coins(el, 3); }
 updateChips(true);
 const after = plv(S.xp).L; if (after > before) levelUp(before, after);
 if (!reward) qcheck();
}
function markAnswer(q, ok) { srsUpd(q.id, ok); S.ans++; if (ok) { S.ok++; S.q[q.id] = 1; if (q.unit) { const u = UN.find(x => x.id === q.unit); if (u.quiz.every((_, k) => S.q[`${u.id}-${k}`])) S.done[u.id] = 1; } } S.seen[q.lf] = 1; if (ok) delete S.wrong[q.id]; else S.wrong[q.id] = 1; save(); if (ok) qinc('ok'); }

/* ---------- Effekte ---------- */
function toast(msg, kind) { const t = document.createElement('div'); t.className = `toast ${kind || ''}`; t.setAttribute('role', 'status'); t.textContent = msg; $('#toasts').appendChild(t); setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3200); }
function confetti() {
 if (reduce()) return;
 const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
 const W = c.width = innerWidth, H = c.height = innerHeight, x = c.getContext('2d');
 const cols = ['#d6452f', '#e8890c', '#5fb4ee', '#1f6fd1', '#ffd54f', '#4fd08f'];
 const P = Array.from({ length: 140 }, () => ({ x: W / 2 + (Math.random() - .5) * 80, y: H * .45, vx: (Math.random() - .5) * 14, vy: -Math.random() * 15 - 4, r: Math.random() * 6 + 3, c: pick(cols), a: Math.random() * 6, s: Math.random() > .5 }));
 let f = 0; const step = () => { x.clearRect(0, 0, W, H); P.forEach(p => { p.vy += .42; p.x += p.vx; p.y += p.vy; p.a += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; p.s ? x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r) : (x.beginPath(), x.arc(0, 0, p.r / 1.4, 0, 7), x.fill()); x.restore(); }); if (++f < 120) requestAnimationFrame(step); else c.remove(); }; step();
}
function updateChips(gain) {
 const c = $('#chips'); if (!c) return; const p = plv(S.xp), st = S.day.streak, fl = st >= 14 ? 4 : st >= 7 ? 3 : st >= 3 ? 2 : 1, cl = claimable();
 c.innerHTML = `<a id="lvpill" class="lvpill ${gain ? 'gain' : ''}" href="#profil" title="${tx('Spieler-Level', 'Player level')} ${p.L} · ${S.xp} XP"><span id="lvring" class="lvring" style="--p:${p.pct}"><b>${p.L}</b></span><span class="lvinfo"><span class="lvrank">${esc(rankName(p.L))}</span><span class="xpbar"><i style="width:${p.pct}%"></i></span></span>${cl ? `<span class="qdot" aria-label="${tx('Quest-Belohnung bereit', 'Quest reward ready')}">${cl}</span>` : ''}</a><span class="chip-s flame f${fl}" title="${tx('Tage in Folge', 'Days in a row')}"><span class="fl" aria-hidden="true">🔥</span>${st}</span>`;
}


/* ---------- Belohnungssystem: Spieler-Level, Tages-Login, Tagesquests ---------- */
const need = L => 80 + 20 * (L - 1);
function plv(xp) { let L = 1, r = xp; while (r >= need(L)) { r -= need(L); L++; } return { L, cur: r, need: need(L), pct: r / need(L) * 100 }; }
const RANKS = [[1, 'Frischling', 'Rookie', '🌱'], [5, 'Schneeflocke', 'Snowflake', '❄️'], [10, 'Eiszapfen', 'Icicle', '🧊'], [15, 'Frostprofi', 'Frost pro', '🥶'], [20, 'Kältemeister', 'Cold master', '🏔️'], [30, 'Polarlegende', 'Polar legend', '🐻‍❄️'], [50, 'Absoluter Nullpunkt', 'Absolute zero', '🌌']];
const rankOf = L => { let r = RANKS[0]; RANKS.forEach(x => { if (L >= x[0]) r = x; }); return r; };
const rankName = L => { const r = rankOf(L); return r[S.lang === 'de' ? 1 : 2]; };
const LOGIN = [20, 30, 40, 50, 60, 80, 150];
const loginIdx = () => ((Math.max(1, S.day.streak) - 1) % 7) + 1;
const QUESTS = [
 { id: 'ok10', k: 'ok', n: 10, xp: 40, t: ['10 Fragen richtig beantworten', 'Answer 10 questions correctly'] },
 { id: 'ok25', k: 'ok', n: 25, xp: 80, t: ['25 Fragen richtig beantworten', 'Answer 25 questions correctly'] },
 { id: 'blitz', k: 'blitz', n: 1, xp: 40, t: ['Eine Blitzrunde spielen', 'Play a lightning round'] },
 { id: 'calc5', k: 'calc', n: 5, xp: 60, t: ['5 Rechenaufgaben richtig lösen', 'Solve 5 calculations'] },
 { id: 'mix', k: 'mix', n: 1, xp: 50, t: ['Den Tagesmix abschließen', 'Finish the daily mix'] },
 { id: 'game2', k: 'game', n: 2, xp: 50, t: ['2 Spiele zu Ende spielen', 'Finish 2 games'] },
 { id: 'combo5', k: 'combo', n: 5, xp: 60, t: ['Eine Combo ×5 schaffen', 'Reach a ×5 combo'] },
 { id: 'lek1', k: 'lek', n: 1, xp: 50, t: ['Ein Lektionskapitel abschließen', 'Finish a lesson chapter'] },
 { id: 'gp', k: 'gp', n: 1, xp: 80, t: ['Eine Probeprüfung schreiben', 'Take a mock exam'] },
 { id: 'xp150', k: 'xp', n: 150, xp: 50, t: ['150 XP an einem Tag sammeln', 'Earn 150 XP in one day'] }
];
function QD() { if (!S.qd || S.qd.d !== today()) S.qd = { d: today(), c: {}, got: {}, note: {} }; return S.qd; }
function todaysQuests() {
 const d = today(); let h = 0; for (const ch of d) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
 const pool = QUESTS.slice(), out = [];
 while (out.length < 3) { h = (h * 1103515245 + 12345) >>> 0; const q = pool.splice(h % pool.length, 1)[0]; if (!out.some(o => o.k === q.k)) out.push(q); }
 return out;
}
const qProg = q => q.k === 'mix' ? (S.mix === today() ? 1 : 0) : Math.min(q.n, QD().c[q.k] || 0);
const claimable = () => todaysQuests().filter(q => qProg(q) >= q.n && !QD().got[q.id]).length;
function qcheck() {
 const D = QD(); let fresh = 0;
 todaysQuests().forEach(q => { if (qProg(q) >= q.n && !D.note[q.id]) { D.note[q.id] = 1; fresh++; toast(`🎯 ${tx('Quest erfüllt', 'Quest done')}: ${q.t[S.lang === 'de' ? 0 : 1]} – ${tx('Belohnung abholen!', 'claim your reward!')}`, 'quest'); } });
 if (fresh) { save(); updateChips(); }
}
function qinc(k, n) { wkInc(k, n); const D = QD(); D.c[k] = (D.c[k] || 0) + (n || 1); save(); qcheck(); }
function qmax(k, v) { const D = QD(); if (v > (D.c[k] || 0)) { D.c[k] = v; save(); qcheck(); } }
function claimQuest(id, btn) {
 const q = QUESTS.find(x => x.id === id), D = QD(); if (!q || D.got[id] || qProg(q) < q.n) return;
 D.got[id] = 1; S.qtot = (S.qtot || 0) + 1; save(); frost(.45);
 coins(btn, 8); setTimeout(() => { addXP(q.xp, null, true); checkBadges(); render(true); }, reduce() ? 0 : 650);
}

/* Effekte */
const center = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
function coins(from, n) {
 const ring = $('#lvring'); if (!from || !ring || reduce()) return;
 const [x0, y0] = center(from), [x1, y1] = center(ring);
 for (let i = 0; i < n; i++) {
  const c = document.createElement('div'); c.className = 'coin'; c.textContent = i % 3 ? '✦' : '❄'; document.body.appendChild(c);
  const mx = x0 + (Math.random() - .5) * 220, my = Math.min(y0, y1) - 60 - Math.random() * 120;
  const a = c.animate([{ transform: `translate(${x0}px,${y0}px) scale(.4)`, opacity: 0 }, { transform: `translate(${mx}px,${my}px) scale(1.3)`, opacity: 1, offset: .45 }, { transform: `translate(${x1}px,${y1}px) scale(.5)`, opacity: .9 }], { duration: 750 + i * 60, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
  a.onfinish = () => { c.remove(); if (i % 3 === 0) tone('coin'); const p = $('#lvpill'); if (p) { p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); } };
 }
}
function burst(el, ok) {
 if (!el || reduce()) return;
 const [x, y] = center(el), cols = ok ? ['#4fd08f', '#5fb4ee', '#ffd54f', '#ffffff'] : ['#ff8a80', '#d6452f'];
 for (let i = 0; i < (ok ? 16 : 8); i++) {
  const p = document.createElement('i'); p.className = 'spark'; p.style.background = pick(cols); document.body.appendChild(p);
  const ang = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
  p.animate([{ transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1 }, { transform: `translate(${x + Math.cos(ang) * d}px,${y + Math.sin(ang) * d}px) scale(0)`, opacity: 0 }], { duration: 600 + Math.random() * 300, easing: 'cubic-bezier(.1,.8,.3,1)' }).onfinish = () => p.remove();
 }
}
function flash(ok) {
 if (reduce()) return;
 const f = document.createElement('div'); f.className = `edge ${ok ? 'ok' : 'no'}`; f.setAttribute('aria-hidden', 'true'); document.body.appendChild(f); setTimeout(() => f.remove(), 700);
}
const fx = (ok, el) => { tone(ok ? 'ok' : 'no'); buzz(ok ? 15 : [40, 30, 40]); flash(ok); if (ok) snowBurst(el); else { burst(el, false); shatter(el); } };


/* ---------- Eis-Effekte: Frost, Schneeflocken, Eisrisse ---------- */
function fxCanvas() { const c = document.createElement('canvas'); c.className = 'icefx'; c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; document.body.appendChild(c); const x = c.getContext('2d'); x.scale(devicePixelRatio, devicePixelRatio); return [c, x]; }
/* Frost wächst als verästelte Kristalle von den Rändern ins Bild */
function frost(power) {
 if (power >= .45) tone('freeze');
 if (reduce()) return; power = Math.min(1, power || .6);
 const [c, x] = fxCanvas(), W = innerWidth, H = innerHeight, segs = [], max = 1400 * power;
 const grow = (px, py, ang, len, depth, t) => {
  if (segs.length > max || depth < 0 || len < 3) return;
  const nx = px + Math.cos(ang) * len, ny = py + Math.sin(ang) * len; segs.push([px, py, nx, ny, t, depth]);
  const dt = t + len * 4;
  grow(nx, ny, ang + (Math.random() - .5) * .35, len * .9, depth - 1, dt);
  if (Math.random() < .55) grow(nx, ny, ang + .6 + Math.random() * .5, len * .55, depth - 2, dt);
  if (Math.random() < .55) grow(nx, ny, ang - .6 - Math.random() * .5, len * .55, depth - 2, dt);
 };
 const seeds = Math.round(10 + 22 * power);
 for (let i = 0; i < seeds; i++) {
  const side = i % 4, r = Math.random(); let sx, sy, a;
  if (side === 0) { sx = r * W; sy = -4; a = Math.PI / 2; } else if (side === 1) { sx = W + 4; sy = r * H; a = Math.PI; } else if (side === 2) { sx = r * W; sy = H + 4; a = -Math.PI / 2; } else { sx = -4; sy = r * H; a = 0; }
  grow(sx, sy, a + (Math.random() - .5) * .9, 14 + Math.random() * 16 * power, 7 + Math.round(4 * power), Math.random() * 120);
 }
 const end = Math.max(...segs.map(s => s[4])) + 200, t0 = performance.now(); let drawn = 0;
 x.lineCap = 'round'; x.shadowColor = 'rgba(190,230,255,.9)'; x.shadowBlur = 6;
 const vign = () => { const g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, 'rgba(200,235,255,0)'); g.addColorStop(1, `rgba(200,235,255,${.35 * power})`); return g; };
 segs.sort((a, b) => a[4] - b[4]);
 const step = now => {
  const el = now - t0;
  if (el < end) {
   while (drawn < segs.length && segs[drawn][4] <= el) { const s = segs[drawn++]; x.strokeStyle = `rgba(235,248,255,${.45 + s[5] * .05})`; x.lineWidth = Math.max(.6, s[5] * .35); x.beginPath(); x.moveTo(s[0], s[1]); x.lineTo(s[2], s[3]); x.stroke(); }
   requestAnimationFrame(step);
  } else { x.shadowBlur = 0; x.fillStyle = vign(); x.fillRect(0, 0, W, H); c.classList.add('melt'); setTimeout(() => c.remove(), 1600); }
 };
 c.style.opacity = 1; requestAnimationFrame(step);
}
/* Schneeflocken-Explosion bei richtigen Antworten */
function snowBurst(el, n) {
 if (!el || reduce()) return;
 const [x, y] = center(el), G = ['❄', '❅', '❆', '✻', '·'];
 for (let i = 0; i < (n || 14); i++) {
  const p = document.createElement('i'); p.className = 'flake'; p.textContent = pick(G); p.style.fontSize = `${10 + Math.random() * 16}px`; document.body.appendChild(p);
  const ang = Math.random() * Math.PI * 2, d = 50 + Math.random() * 90, rx = x + Math.cos(ang) * d, ry = y + Math.sin(ang) * d;
  p.animate([{ transform: `translate(${x}px,${y}px) scale(.2) rotate(0)`, opacity: 1 }, { transform: `translate(${rx}px,${ry}px) scale(1) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: .55 }, { transform: `translate(${rx + (Math.random() - .5) * 30}px,${ry + 40}px) scale(.6) rotate(${Math.random() * 540}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.15,.8,.3,1)' }).onfinish = () => p.remove();
 }
}
/* Eisriss bei falschen Antworten: Risse wachsen vom Element aus, Scherben fallen */
function shatter(el) {
 if (!el || reduce()) return;
 const [c, x] = fxCanvas(), r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, cracks = [];
 const crack = (px, py, a, len, d) => { if (d < 0) return; const nx = px + Math.cos(a) * len, ny = py + Math.sin(a) * len; cracks.push([px, py, nx, ny]); crack(nx, ny, a + (Math.random() - .5) * .8, len * .8, d - 1); if (Math.random() < .35) crack(nx, ny, a + (Math.random() < .5 ? 1 : -1) * (.5 + Math.random() * .6), len * .5, d - 2); };
 for (let i = 0; i < 9; i++) crack(cx, cy, i / 9 * Math.PI * 2 + Math.random() * .4, 14 + Math.random() * 12, 5);
 const shards = Array.from({ length: 14 }, () => ({ x: cx + (Math.random() - .5) * r.width * .7, y: cy + (Math.random() - .5) * r.height * .6, vx: (Math.random() - .5) * 4, vy: -Math.random() * 3, rot: Math.random() * 6, vr: (Math.random() - .5) * .3, s: 5 + Math.random() * 9, p: Array.from({ length: 3 }, () => [Math.random() - .5, Math.random() - .5]) }));
 const t0 = performance.now();
 const step = now => {
  const t = now - t0, W = innerWidth, H = innerHeight; x.clearRect(0, 0, W, H);
  const k = Math.min(1, t / 180), fade = t > 500 ? Math.max(0, 1 - (t - 500) / 500) : 1;
  x.globalAlpha = fade; x.strokeStyle = 'rgba(225,245,255,.95)'; x.shadowColor = '#7cc4ff'; x.shadowBlur = 5; x.lineWidth = 1.6;
  cracks.slice(0, Math.ceil(cracks.length * k)).forEach(s => { x.beginPath(); x.moveTo(s[0], s[1]); x.lineTo(s[2], s[3]); x.stroke(); });
  if (t > 160) shards.forEach(s => { s.vy += .35; s.x += s.vx; s.y += s.vy; s.rot += s.vr; x.save(); x.translate(s.x, s.y); x.rotate(s.rot); x.fillStyle = 'rgba(200,235,255,.75)'; x.strokeStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.moveTo(s.p[0][0] * s.s * 2, s.p[0][1] * s.s * 2); s.p.slice(1).forEach(q => x.lineTo(q[0] * s.s * 2, q[1] * s.s * 2)); x.closePath(); x.fill(); x.stroke(); x.restore(); });
  if (t < 1000) requestAnimationFrame(step); else c.remove();
 };
 requestAnimationFrame(step);
}
/* Combo-Frost: Bildschirmränder bleiben bereift, solange die Combo läuft */
const comboFrost = on => document.body.classList.toggle('frosty', !!on && !reduce());
/* Tropfende Eiszapfen am Kopfbereich */
function icicles() {
 const h = $('.top'); if (!h || h.querySelector('.icicles')) return;
 const d = document.createElement('div'); d.className = 'icicles'; d.setAttribute('aria-hidden', 'true');
 d.innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="--h:${6 + (i * 7 % 11)}px;--l:${(i * 3.9) % 100}%;--d:${4 + (i * 1.7) % 7}s;--dl:${(i * .83) % 6}s"></i>`).join('');
 h.appendChild(d);
}


/* ---------- Töne (selbst erzeugt, keine Dateien) und Vibration ---------- */
let AC = null;
function tone(kind) {
 if (!S.snd) return;
 try {
  AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
  const t = AC.currentTime, note = (f, at, dur, type, vol) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t + at); g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(vol || .12, t + at + .01); g.gain.exponentialRampToValueAtTime(.001, t + at + dur); o.connect(g).connect(AC.destination); o.start(t + at); o.stop(t + at + dur + .02); };
  if (kind === 'ok') { note(1046.5, 0, .18); note(1318.5, .07, .25); }
  else if (kind === 'no') { note(196, 0, .22, 'triangle', .1); note(155.6, .09, .28, 'triangle', .1); }
  else if (kind === 'coin') { note(1568, 0, .08, 'square', .04); note(2093, .05, .12, 'square', .04); }
  else if (kind === 'level') [523.3, 659.3, 784, 1046.5, 1318.5].forEach((f, i) => note(f, i * .09, .35, 'triangle', .1));
  else if (kind === 'freeze') { const n = AC.createBufferSource(), b = AC.createBuffer(1, AC.sampleRate * .6, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); n.buffer = b; const f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.setValueAtTime(1500, t); f.frequency.linearRampToValueAtTime(7000, t + .6); const g = AC.createGain(); g.gain.value = .06; n.connect(f).connect(g).connect(AC.destination); n.start(t); }
 } catch (e) { }
}
const buzz = p => { if (S.vib !== false && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { } };

/* ---------- Einführung beim ersten Start ---------- */
function onboarding() {
 if (S.onb) return;
 const slides = () => [
  [kaltiSVG(96), tx('Willkommen bei KälteCoach!', 'Welcome to KälteCoach!'), tx('Deine Lern-App für die Ausbildung zum Mechatroniker/zur Mechatronikerin für Kältetechnik – alle 17 Lernfelder, jede Aussage mit Quelle.', 'Your study app for refrigeration mechatronics – all 17 learning fields, every statement sourced.')],
  ['<span class="obi">📚</span>', tx('Lernen & Nachschlagen', 'Learn & look up'), tx('Lektionen mit Merkkarten, der Bereich „Wissen“ zum Nachlesen, Formelsammlung, geprüfte Videos – und deine eigenen Mitschriften als Lernkarten.', 'Lessons with study cards, a knowledge area, formula sheet, checked videos – and your own notes as flashcards.')],
  ['<span class="obi">🎯</span>', tx('Fit für Prüfung Teil 1', 'Ready for exam part 1'), tx('Countdown bis zur nächsten Klausur, Probeprüfung mit Note, Fachgespräch-Training und eine Fehlerkiste, die sich deine Fehler merkt.', 'Countdown to your next test, mock exam with grade, discussion practice and a mistake box that remembers your errors.')],
  ['<span class="obi">🏆</span>', tx('Jeden Tag ein bisschen', 'A little every day'), tx('Tägliche Truhe, Tagesquests, Level und Ränge bis zum „Absoluten Nullpunkt“. Stell hier ein, wie es sich anfühlen soll:', 'Daily chest, quests, levels and ranks up to “Absolute zero”. Choose how it should feel:')]
 ];
 let i = 0;
 overlay((o, close) => {
  if (S.onb) { close(); return; }
  o.classList.add('onb'); o.setAttribute('aria-labelledby', 'obt');
  const draw = () => {
   const s = slides()[i], last = i === 3;
   o.innerHTML = `<div class="ovcard pop onbcard"><div class="obart">${s[0]}</div><h2 id="obt">${s[1]}</h2><p>${s[2]}</p>
   ${last ? `<div class="obset"><label><input type="checkbox" id="ob-snd" ${S.snd ? 'checked' : ''}> 🔊 ${tx('Töne', 'Sounds')}</label><label><input type="checkbox" id="ob-vib" ${S.vib !== false ? 'checked' : ''}> 📳 ${tx('Vibration', 'Vibration')}</label><label><input type="checkbox" id="ob-rm" ${reduce() ? 'checked' : ''}> 🐢 ${tx('Weniger Animationen', 'Fewer animations')}</label></div>` : ''}
   <div class="obdots" aria-hidden="true">${[0, 1, 2, 3].map(k => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
   <div class="row obnav">${i ? `<button class="btn" data-ob="back">←</button>` : `<button class="btn" data-ov="1">${tx('Überspringen', 'Skip')}</button>`}<button class="btn pri big-btn" ${last ? 'data-ov="1"' : 'data-ob="next"'}>${last ? tx('Los geht’s! 🚀', 'Let’s go! 🚀') : tx('Weiter', 'Next')}</button></div></div>`;
   o.querySelectorAll('[data-ob]').forEach(b => b.onclick = () => { i += b.dataset.ob === 'next' ? 1 : -1; draw(); o.querySelector('[data-ob=next],[data-ov]:last-child')?.focus(); });
   o.querySelectorAll('[data-ov]').forEach(b => b.onclick = () => {
    const sn = o.querySelector('#ob-snd'), vi = o.querySelector('#ob-vib'), rm = o.querySelector('#ob-rm');
    if (sn) S.snd = sn.checked; if (vi) S.vib = vi.checked; if (rm && rm.checked !== reduce()) { S.rm = rm.checked; applyRM(); }
    S.onb = 1; save(); close(); if (S.snd) tone('level');
   });
  };
  draw();
 });
}

/* Overlays mit Warteschlange */
const OQ = []; let ovOpen = false, lastFocus = null;
function overlay(build) { OQ.push(build); if (!ovOpen) nextOverlay(); }
function nextOverlay() {
 const b = OQ.shift(); if (!b) { ovOpen = false; if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true }); return; }
 ovOpen = true; lastFocus = lastFocus || document.activeElement;
 const o = document.createElement('div'); o.className = 'ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); document.body.appendChild(o);
 const close = () => { o.classList.add('out'); setTimeout(() => { o.remove(); nextOverlay(); }, reduce() ? 0 : 280); };
 b(o, close);
 o.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); o.querySelector('[data-ov]')?.click(); } if (e.key === 'Tab') { const f = [...o.querySelectorAll('button')]; if (f.length === 1) { e.preventDefault(); f[0].focus(); } } });
 setTimeout(() => o.querySelector('[data-ov]')?.focus(), 30);
}
function levelUp(from, to) {
 frost(1); setTimeout(() => tone('level'), 200); buzz([20, 40, 20, 40, 60]);
 const newRank = rankOf(to)[0] !== rankOf(from)[0];
 overlay((o, close) => {
  o.classList.add('lvup');
  o.setAttribute('aria-labelledby', 'lvt');
  o.innerHTML = `<div class="rays" aria-hidden="true"></div><div class="ovcard pop">
   <div class="lvkalti" aria-hidden="true">${kaltiSVG(86)}</div>
   <p class="lvsmall">LEVEL UP!</p>
   <div class="lvnum" aria-hidden="true"><span id="lvn">${from}</span></div>
   <h2 id="lvt" class="shim">${tx('Level', 'Level')} ${to} · ${rankOf(to)[3]} ${esc(rankName(to))}</h2>
   ${newRank ? `<p class="newrank">${tx('Neuer Rang freigeschaltet!', 'New rank unlocked!')}</p>` : ''}
   <p class="muted">${tx(`Bis Level ${to + 1}: ${need(to)} XP`, `To level ${to + 1}: ${need(to)} XP`)}</p>
   <button class="btn pri big-btn" data-ov="1">${tx('Weiter', 'Continue')}</button></div>`;
  o.querySelector('[data-ov]').onclick = close;
  if (!reduce()) { let v = from; const n = o.querySelector('#lvn'); const t = setInterval(() => { v++; n.textContent = v; n.parentNode.classList.remove('tick'); void n.offsetWidth; n.parentNode.classList.add('tick'); if (v >= to) clearInterval(t); }, Math.max(120, 600 / Math.max(1, to - from))); setTimeout(confetti, 250); }
  else o.querySelector('#lvn').textContent = to;
 });
}
function chestSVG() {
 return `<svg class="chest" viewBox="0 0 120 100" aria-hidden="true"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb4ee"/><stop offset="1" stop-color="#1f6fd1"/></linearGradient></defs>
 <g class="cglow"><circle cx="60" cy="52" r="44" fill="#ffd54f" opacity=".35"/></g>
 <rect x="16" y="46" width="88" height="46" rx="8" fill="url(#cg)" stroke="#0e1b26" stroke-width="3"/><rect x="52" y="46" width="16" height="46" fill="#ffd54f" stroke="#0e1b26" stroke-width="3"/><rect x="54" y="56" width="12" height="12" rx="3" fill="#0e1b26"/>
 <g class="lid"><path d="M16,46 V34 Q16,16 60,16 Q104,16 104,34 V46 Z" fill="url(#cg)" stroke="#0e1b26" stroke-width="3"/><rect x="52" y="17" width="16" height="29" fill="#ffd54f" stroke="#0e1b26" stroke-width="3"/></g>
 <g fill="#fff" class="cstars"><path d="M60,2 l2,6 6,2 -6,2 -2,6 -2,-6 -6,-2 6,-2z"/><path d="M14,14 l1.5,4 4,1.5 -4,1.5 -1.5,4 -1.5,-4 -4,-1.5 4,-1.5z"/><path d="M106,12 l1.5,4 4,1.5 -4,1.5 -1.5,4 -1.5,-4 -4,-1.5 4,-1.5z"/></g></svg>`;
}
function dailyLogin() {
 if (S.login === today()) return;
 const idx = loginIdx(), xp = LOGIN[idx - 1];
 overlay((o, close) => {
  if (S.login === today()) { close(); return; }
  o.classList.add('login'); o.setAttribute('aria-labelledby', 'lgt');
  o.innerHTML = `<div class="ovcard pop">
   <p class="lvsmall">${tx('Tägliche Belohnung', 'Daily reward')}</p>
   <h2 id="lgt">${tx(`Tag ${idx} von 7`, `Day ${idx} of 7`)} · 🔥 ${S.day.streak} ${tx(S.day.streak === 1 ? 'Tag' : 'Tage in Folge', S.day.streak === 1 ? 'day' : 'days in a row')}</h2>
   <ol class="cal">${LOGIN.map((x, i) => `<li class="${i + 1 < idx ? 'past' : i + 1 === idx ? 'now' : ''} ${i === 6 ? 'd7' : ''}"><span>${tx('Tag', 'Day')} ${i + 1}</span><b>${i + 1 < idx ? '✓' : i === 6 ? '🎁' : '❄'}</b><small>${x} XP</small></li>`).join('')}</ol>
   <div class="chestwrap">${chestSVG()}</div>
   <p class="muted small">${tx('Komm jeden Tag wieder – die Belohnung steigt bis Tag 7. Wer einen Tag auslässt, beginnt wieder bei Tag 1.', 'Come back every day – rewards grow until day 7. Miss a day and you start again at day 1.')}</p>
   <button class="btn pri big-btn" data-ov="1">${tx(`Truhe öffnen: +${xp} XP`, `Open chest: +${xp} XP`)}</button></div>`;
  const btn = o.querySelector('[data-ov]');
  btn.onclick = () => {
   if (btn.dataset.done) return; btn.dataset.done = 1; btn.disabled = true;
   S.login = today(); save();
   const ch = o.querySelector('.chest'); ch.classList.add('open');
   setTimeout(() => { coins(ch, 12); }, reduce() ? 0 : 350);
   setTimeout(() => { close(); setTimeout(() => { addXP(xp, null, true); checkBadges(); render(true); }, reduce() ? 0 : 500); }, reduce() ? 0 : 1100);
  };
 });
}

/* ---------- Quellen ---------- */
function srcChips(ids, extra) {
 if (!ids || !ids.length) return '';
 const items = ids.map(id => { const s = KC.SOURCES[id]; if (!s) return ''; return `<a class="chip" href="${esc(s.u)}" target="_blank" rel="noopener"><span class="chip-k">${tx('Quelle', 'Source')}</span> ${esc(s.t)} · ${esc(L(s.w))}<span class="sr"> ${tx('(öffnet extern)', '(opens externally)')}</span></a>`; }).join('');
 const time = (extra && extra.time) || ids.some(id => KC.SOURCES[id] && KC.SOURCES[id].time);
 return `<div class="srcs">${items}<span class="checked">${tx('geprüft', 'checked')} ${fmtDate(KC.CHECKED)}${time ? ` · <b>${tx('zeitabhängig', 'time-dependent')}</b>` : ''}</span></div>`;
}

/* ---------- Kreislauf-Schema (eigene, vereinfachte Darstellung) ---------- */
const POS = [[320, 125], [180, 40], [40, 125], [180, 210]];
const SEG = ['M320,125 V40 H180', 'M180,40 H40 V125', 'M40,125 V210 H180', 'M180,210 H320 V125'];
const CHEV = [[320, 82, -90], [110, 40, 180], [40, 168, 90], [250, 210, 0]];
const STATE_OF = { comp: 'hot', cond: 'liq', exp: 'mix', evap: 'cold' };
const ST = { hot: ['Gas, hoher Druck', 'gas, high pressure'], liq: ['Flüssigkeit, hoher Druck', 'liquid, high pressure'], mix: ['Flüssigkeit + Dampf, niedriger Druck', 'liquid + vapour, low pressure'], cold: ['Gas, niedriger Druck', 'gas, low pressure'] };
const partName = id => L(KC.PARTS.find(p => p.id === id).name);
function symbol(id, x, y, mono) {
 const st = mono ? 'var(--ink)' : 'var(--sym)';
 const g = inner => `<g class="part" data-part="${id}" transform="translate(${x},${y})" tabindex="0" role="button">${inner}</g>`;
 const box = `<rect x="-38" y="-20" width="76" height="40" rx="6" fill="var(--card)" stroke="${st}" stroke-width="2.5"/>`;
 const zig = `<path d="M-28,8 L-21,-8 L-14,8 L-7,-8 L0,8 L7,-8 L14,8 L21,-8 L28,8" fill="none" stroke="${st}" stroke-width="2"/>`;
 if (id === 'comp') return g(`<circle r="25" fill="var(--card)" stroke="${st}" stroke-width="2.5"/><path d="M-16,-18 L18,-8 M-16,18 L18,8" stroke="${st}" stroke-width="2.2" fill="none"/>`);
 if (id === 'exp') return g(`<rect x="-26" y="-22" width="52" height="44" fill="transparent"/><path d="M-18,-13 L18,13 L18,-13 L-18,13 Z" transform="rotate(90)" fill="var(--card)" stroke="${st}" stroke-width="2.5" stroke-linejoin="round"/><path d="M0,0 L22,0" stroke="${st}" stroke-width="2"/><circle cx="26" cy="0" r="4" fill="var(--card)" stroke="${st}" stroke-width="2"/>`);
 if (id === 'cond') return g(`${box}${zig}<path d="M-38,-26 H38" stroke="${st}" stroke-width="1.5" stroke-dasharray="4 4"/>`);
 return g(`${box}${zig}<path d="M-38,26 H38" stroke="${st}" stroke-width="1.5" stroke-dasharray="4 4"/>`);
}
function cycleSVG(o) {
 o = o || {};
 const order = o.order || ['comp', 'cond', 'exp', 'evap'];
 const segs = SEG.map((d, k) => { const p = order[k]; const cls = (o.mono || !p || !order[(k + 1) % 4]) ? 'seg seg-off' : `seg st-${STATE_OF[p]}`; return `<path class="${cls}" id="${o.id || 'cy'}-s${k}" d="${d}"/>`; }).join('');
 const chev = CHEV.map(([x, y, r], k) => (order[k] && order[(k + 1) % 4] && !o.mono) ? `<path class="chev" d="M-5,-6 L4,0 L-5,6" transform="translate(${x},${y}) rotate(${r})"/>` : '').join('');
 const parts = order.map((p, k) => p ? symbol(p, POS[k][0], POS[k][1], o.mono) : `<g class="slot" transform="translate(${POS[k][0]},${POS[k][1]})"><circle r="26" class="slot-c"/><text text-anchor="middle" dy="6" class="slot-n">${k + 1}</text></g>`).join('');
 const lab = o.labels ? order.map((p, k) => { if (!p) return ''; const [x, y] = POS[k]; const dy = k === 1 ? -28 : k === 3 ? 40 : 54; const ax = k === 0 ? 'end' : k === 2 ? 'start' : 'middle', lx = k === 0 ? x + 28 : k === 2 ? x - 30 : x; return `<text class="plab" x="${lx}" y="${y + dy}" text-anchor="${ax}">${esc(partName(p))}</text>`; }).join('') : '';
 const sides = o.sides ? `<text class="side hp" x="180" y="${o.labels ? 104 : 70}" text-anchor="middle">${tx('Hochdruckseite', 'High-pressure side')}</text><text class="side lp" x="180" y="${o.labels ? 152 : 184}" text-anchor="middle">${tx('Niederdruckseite', 'Low-pressure side')}</text>` : '';
 return `<svg class="cycle" viewBox="-10 -10 380 280" role="img" aria-label="${esc(o.aria || tx('Schematische eigene Darstellung des Kältekreislaufs', 'Own schematic of the refrigeration cycle'))}">${segs}${chev}<g class="dots" id="${o.id || 'cy'}-d"></g>${sides}${parts}${lab}</svg>`;
}
const anims = [];
function animateDots(prefix) {
 const segEls = [0, 1, 2, 3].map(k => document.getElementById(`${prefix}-s${k}`));
 const g = document.getElementById(`${prefix}-d`);
 if (!g || segEls.some(s => !s || s.classList.contains('seg-off'))) return;
 const N = 12, lens = segEls.map(s => s.getTotalLength());
 g.innerHTML = Array.from({ length: N }, () => '<circle r="4.5" class="dot"/>').join('');
 const dots = [...g.children];
 const place = ph => dots.forEach((d, i) => { const p = (ph + i * 4 / N) % 4, k = Math.floor(p), pt = segEls[k].getPointAtLength((p - k) * lens[k]); d.setAttribute('cx', pt.x); d.setAttribute('cy', pt.y); d.setAttribute('class', 'dot ' + [...segEls[k].classList].find(c => c.startsWith('st-'))); });
 if (reduce()) { place(0.15); return; }
 let start = null; const a = { on: true }; anims.push(a);
 const step = ts => { if (!a.on || !g.isConnected) return; if (start === null) start = ts; place(((ts - start) / 2600) % 4); requestAnimationFrame(step); };
 requestAnimationFrame(step);
}
const stopAnims = () => { anims.forEach(a => a.on = false); anims.length = 0; timers.forEach(clearInterval); timers.length = 0; };
const timers = [];
const legend = () => `<div class="legend">${Object.keys(ST).map(k => `<span><i class="lg st-${k}"></i>${ST[k][S.lang === 'de' ? 0 : 1]}</span>`).join('')}</div>`;

/* ---------- Kälti ---------- */
function kaltiSVG(size) {
 const eye = x => `<g transform="translate(${x},44)"><circle r="11" fill="#fff" stroke="#123" stroke-width="2.5"/><path d="M-7,4 A8,8 0 1 1 7,4" fill="none" stroke="#c9d6e2" stroke-width="2"/><g class="needle-eye"><path d="M0,0 L5,-6" stroke="#d6452f" stroke-width="2.4" stroke-linecap="round"/></g><circle r="2" fill="#123"/></g>`;
 return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><path d="M50,6 V16" stroke="#123" stroke-width="3"/><g transform="translate(50,6)" stroke="#2b8be0" stroke-width="2.4" stroke-linecap="round"><path d="M0,-6 V6 M-5.2,-3 L5.2,3 M-5.2,3 L5.2,-3"/></g><rect x="14" y="18" width="72" height="56" rx="18" fill="#e9f3fb" stroke="#123" stroke-width="3"/><rect x="8" y="38" width="7" height="16" rx="3" fill="#2b8be0"/><rect x="85" y="38" width="7" height="16" rx="3" fill="#2b8be0"/>${eye(35)}${eye(65)}<path class="kmouth" d="M40,63 Q50,70 60,63" fill="none" stroke="#123" stroke-width="3" stroke-linecap="round"/><rect x="30" y="76" width="40" height="18" rx="7" fill="#2b8be0" stroke="#123" stroke-width="3"/><g transform="translate(50,85)" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M0,-6 V6 M-5.2,-3 L5.2,3 M-5.2,3 L5.2,-3"/></g></svg>`;
}

/* ---------- Routen ---------- */
const view = $('#view');
function route() {
 const h = location.hash.slice(1);
 let m;
 if ((m = h.match(/^lf1-(u\d+)$/)) && UN.find(u => u.id === m[1])) return { r: 'unit', u: m[1] };
 if ((m = h.match(/^lek-(\d+)-(\d+)$/)) && +m[1] >= 2 && +m[1] <= 17) return { r: 'lek', n: +m[1], k: +m[2] };
 if ((m = h.match(/^lf-(\d+)$/)) && +m[1] >= 1 && +m[1] <= 17) return { r: 'lf', n: +m[1] };
 if ((m = h.match(/^ueben-(\d+)$/)) && +m[1] >= 1 && +m[1] <= 17) return { r: 'game', g: 'ueben', n: +m[1] };
 if ((m = h.match(/^spiel-([a-z][a-z0-9]*)(?:-(\d+))?$/))) return { r: 'game', g: m[1], n: m[2] ? +m[2] : 0 };
 if ((m = h.match(/^wissen(?:-(\d+))?$/))) return { r: 'wissen', n: m[1] ? +m[1] : 0 };
 if ((m = h.match(/^eigene-ueben(?:-([a-z0-9]+))?$/))) return { r: 'ownrun', id: m[1] || '' };
 if (h === 'lf1') return { r: 'lf', n: 1 };
 return { r: ['home', 'felder', 'suche', 'spiele', 'profil', 'quellen', 'gp1', 'formeln', 'videos', 'termine', 'eigene', 'wiso', 'lernplan', 'statistik', 'challenges'].includes(h) ? h : 'home' };
}
let searchQ = '';

/* ---------- Ansichten ---------- */
const bar = (p, cls) => `<span class="bar ${cls || ''}"><i style="--w:${p}%"></i></span>`;

const snow = () => reduce() ? '' : `<div class="snow" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${6 + (i * 7) % 9}s;--s:${4 + (i * 3) % 7}px;--l:${-(i * 1.3) % 9}s">❄</i>`).join('')}</div>`;
function playerCard(big) {
 const p = plv(S.xp), r = rankOf(p.L), nx = RANKS.find(x => x[0] > p.L), idx = loginIdx(), claimed = S.login === today();
 return `<section class="card player ${big ? 'big' : ''}"><div class="prow"><span class="pring" style="--p:${p.pct}"><b>${p.L}</b><small>Level</small></span><div class="pinfo"><p class="prank"><span aria-hidden="true">${r[3]}</span> ${esc(rankName(p.L))}</p>
  <span class="xpbig" role="progressbar" aria-valuemin="0" aria-valuemax="${p.need}" aria-valuenow="${p.cur}" aria-label="${tx('XP bis zum nächsten Level', 'XP to next level')}"><i style="--w:${p.pct}%"></i></span>
  <p class="muted small">${p.cur} / ${p.need} XP · ${tx(`noch ${p.need - p.cur} XP bis Level ${p.L + 1}`, `${p.need - p.cur} XP to level ${p.L + 1}`)}</p></div></div>
  <ol class="cal mini" aria-label="${tx('Tägliche Belohnung', 'Daily reward')}">${LOGIN.map((x, i) => `<li class="${i + 1 < idx || (i + 1 === idx && claimed) ? 'past' : i + 1 === idx ? 'now' : ''} ${i === 6 ? 'd7' : ''}"><span>${tx('Tag', 'Day')} ${i + 1}</span><b>${i + 1 < idx || (i + 1 === idx && claimed) ? '✓' : i === 6 ? '🎁' : '❄'}</b></li>`).join('')}</ol>
  <p class="muted small">${claimed ? tx(`Heutige Truhe geöffnet. Morgen: +${LOGIN[idx % 7]} XP`, `Today's chest opened. Tomorrow: +${LOGIN[idx % 7]} XP`) : tx('Deine Tages-Truhe wartet!', 'Your daily chest is waiting!')}${nx ? ` · ${tx('Nächster Rang', 'Next rank')}: ${nx[3]} ${nx[S.lang === 'de' ? 1 : 2]} (Level ${nx[0]})` : ''}</p>
  ${big ? `<ol class="ranks">${RANKS.map(x => `<li class="${p.L >= x[0] ? 'on' : ''}"><span aria-hidden="true">${x[3]}</span><b>${x[S.lang === 'de' ? 1 : 2]}</b><small>Level ${x[0]}</small></li>`).join('')}</ol>` : ''}
  <p class="note">${tx('Das Spieler-Level belohnt Fleiß (XP). Dein Wissensstand steht im Ausbildungslevel.', 'Player level rewards effort (XP). Your knowledge is shown in the training level.')}</p></section>`;
}
function questCard() {
 const D = QD();
 return `<section class="card quests"><h2>${tx('Tagesquests', 'Daily quests')}</h2><ul class="qlist">${todaysQuests().map(q => { const pr = qProg(q), done = pr >= q.n, got = D.got[q.id]; return `<li class="${got ? 'got' : done ? 'ready' : ''}"><div><b>${q.t[S.lang === 'de' ? 0 : 1]}</b>${bar(pr / q.n * 100)}<span class="small muted">${pr} / ${q.n}</span></div>${got ? `<span class="qok" aria-label="${tx('abgeholt', 'claimed')}">✓</span>` : `<button class="btn ${done ? 'pri glow' : ''}" data-claim="${q.id}" ${done ? '' : 'disabled'}>+${q.xp} XP</button>`}</li>`; }).join('')}</ul><p class="muted small">${tx('Jeden Tag drei neue Quests.', 'Three new quests every day.')}</p></section>`;
}
function vHome() {
 const nx = UN.find(u => !unitDone(u)), lv = level(), nIdx = Math.min(lv.i + 1, LEVELS.length - 1), mixDone = S.mix === today();
 return `
 <section class="hero">
  <div class="hero-txt">
   <p class="kicker">${tx('Mechatroniker/-in für Kältetechnik', 'Refrigeration mechatronics')}</p>
   <h1>${tx('Lernen, das sich wie ein Spiel anfühlt', 'Learning that feels like a game')}</h1>
   <p class="lead">${tx(`${POOL.length} Fragen, ${KC.CALC.length} Rechentrainer, ${TERMS.length} Begriffe und ${GAMES.length} Spiele – zu allen 17 Lernfeldern plus WiSo, jede Aussage mit Quelle.`, `${POOL.length} questions, ${KC.CALC.length} calculation trainers, ${TERMS.length} terms and ${GAMES.length} games – across all 17 learning fields plus WiSo, every statement sourced.`)}</p>
   <form class="qs" id="qs" role="search"><label class="sr" for="qsi">${tx('Schnell nachschlagen', 'Quick look-up')}</label><input id="qsi" type="search" placeholder="${tx('Begriff suchen, z. B. Taupunkt', 'Search a term, e.g. dew point')}" autocomplete="off"><button class="btn pri" type="submit">${tx('Suchen', 'Search')}</button></form>
  </div>
  <div class="hero-fig">${snow()}${cycleSVG({ id: 'hero', labels: true })}<p class="fig-note">${tx('Schematische eigene Darstellung', 'Own schematic illustration')}</p></div>
 </section>
 <div class="stats">
  <div class="stat"><span class="sv">${S.xp}</span><span class="sl">XP</span></div>
  <div class="stat"><span class="sv">${S.day.streak}</span><span class="sl">${tx('Tage in Folge', 'day streak')}</span></div>
  <div class="stat"><span class="sv">${S.ok}</span><span class="sl">${tx('richtige Antworten', 'correct answers')}</span></div>
  <div class="stat"><span class="sv">${Object.keys(S.badges).length}</span><span class="sl">${tx('Abzeichen', 'badges')}</span></div>
 </div>
 <a class="gpcta" href="#gp1"><span class="mixi" aria-hidden="true">🎯</span><span><b>${tx('Prüfung Teil 1', 'Exam part 1')}</b><span>${S.exam && S.exam.date ? (d => d >= 0 ? tx(`Noch ${d} Tage · Probeprüfung, Fachgespräch, Lernzettel`, `${d} days left · mock exam, discussion, notes`) : tx('Probeprüfung, Fachgespräch, Lernzettel', 'Mock exam, discussion, notes'))(Math.round((new Date(S.exam.date + 'T00:00:00') - new Date(today() + 'T00:00:00')) / 864e5)) : tx('Probeprüfung, Fachgespräch, Fehlerkiste, Lernzettel', 'Mock exam, discussion, mistake box, notes')}</span></span><span class="arrow" aria-hidden="true">→</span></a>
 ${examCard()}
 ${backupCard()}
 ${countdownCard(nextDate())}
 <div class="grid pgrid">${playerCard()}${questCard()}</div>
 <a class="mixcta ${mixDone ? 'done' : ''}" href="#spiel-mix"><span class="mixi" aria-hidden="true">📅</span><span><b>${tx('Tagesmix', 'Daily mix')}</b><span>${mixDone ? tx('Heute erledigt – morgen gibt es einen neuen.', 'Done today – a new one tomorrow.') : tx('10 Fragen aus allen Lernfeldern · +50 XP Bonus', '10 questions from all fields · +50 XP bonus')}</span></span><span class="arrow" aria-hidden="true">→</span></a>
 <a class="mixcta wkcta" href="#challenges"><span class="mixi" aria-hidden="true">🏅</span><span><b>${tx('Wochen-Challenges', 'Weekly challenges')}</b><span>${(() => { const cs = wkChallenges(), d = cs.filter(c => c.have >= c.goal).length; return tx(`${d} von 3 geschafft · Saison-Abzeichen sammeln`, `${d} of 3 done · collect season badges`); })()}</span></span><span class="arrow" aria-hidden="true">→</span></a>
 <div class="grid">
  <section class="card"><h2>${tx('Nächster Lernblock', 'Next learning block')}</h2>
   ${nx ? `<p class="muted">LF 1 · ${tx('Einheit', 'Unit')} ${UN.indexOf(nx) + 1}/${UN.length}</p><p class="big">${esc(L(nx.title))}</p><a class="btn pri" href="#lf1-${nx.id}">${tx('Weiter lernen', 'Continue')}</a>` : (nc => nc ? `<p class="muted">LF ${nc.n} · ${tx('Kapitel', 'Chapter')} ${nc.k + 1}/${CHAPS[nc.n].length}</p><p class="big">${esc(L(nc.t))}</p><a class="btn pri" href="#lek-${nc.n}-${nc.k}">${tx('Weiter lernen', 'Continue')}</a>` : `<p>${tx('Alle Lektionen geschafft! Übe weiter mit den Spielen.', 'All lessons done! Keep practising with the games.')}</p><a class="btn pri" href="#spiele">${tx('Spiele', 'Games')}</a>`)(ALLCH.find(c => !chDone(c)))}
  </section>
  <section class="card"><h2>${tx('Ausbildungslevel', 'Training level')}</h2>
   <p class="big">${LEVELS[lv.i][S.lang === 'de' ? 1 : 2]}</p>
   <ol class="levels">${LEVELS.map((l, i) => `<li class="${i <= lv.i ? 'on' : ''}" ${i === lv.i ? 'aria-current="step"' : ''}>${l[S.lang === 'de' ? 1 : 2]}</li>`).join('')}</ol>
   ${bar(lv.p)}<p class="muted small">${num(lv.p, 1)} % ${tx('aller Fragen sicher', 'of all questions mastered')}${lv.i < LEVELS.length - 1 ? ` · ${tx('nächstes Level ab', 'next level from')} ${LEVELS[nIdx][0]} %` : ''}</p>
   <p class="note">${tx('Zeigt nur deinen Fortschritt in dieser App – kein Einstufungstest.', 'Reflects only your progress in this app – not a placement test.')}</p>
  </section>
  <section class="card"><h2>${tx('Prüfungstermine', 'Exam dates')}</h2>${examBlock()}</section>
  <section class="card"><h2>${tx('Spiele', 'Games')}</h2><div class="minigames">${GAMES.slice(0, 4).map(g => `<a class="mg g-${g.id}" href="#spiel-${g.id}"><span aria-hidden="true">${g.icon}</span>${g.t[S.lang === 'de' ? 0 : 1]}</a>`).join('')}</div><a class="btn" href="#spiele">${tx(`Alle ${GAMES.length} Spiele`, `All ${GAMES.length} games`)} →</a></section>
 </div>
 <h2 class="sec">${tx('Lernfelder', 'Learning fields')}</h2>
 <div class="lfgrid">${KC.FIELDS.map(f => lfTile(f[0])).join('')}</div>`;
}
function lfTile(n) {
 const p = lfPct(n), y = KC.FIELDS[n - 1][1];
 return `<a class="lftile y${y} ${p >= 80 ? 'frozen' : ''}" href="#lf-${n}" ${p >= 80 ? `title="${tx('Eingefroren: zu 80 % sicher', 'Frozen: 80 % mastered')}"` : ''}><span class="ring" style="--p:${p}"><span>${n}</span></span><span class="lft"><b>${esc(fieldTitle(n))}</b><span class="muted small">${tx(`${y}. Ausbildungsjahr`, `Year ${y}`)} · ${byLf(n).length} ${tx('Fragen', 'questions')} · ${p} %</span></span></a>`;
}
function examBlock() {
 if (S.exam && S.exam.date) {
  const d = new Date(S.exam.date + 'T00:00:00'), t0 = new Date(); t0.setHours(0, 0, 0, 0);
  const n = Math.round((d - t0) / 864e5);
  return `<p class="big">${esc(S.exam.name || tx('Prüfung', 'Exam'))}</p><p class="countdown"><b>${n < 0 ? tx('vorbei', 'past') : n}</b> ${n < 0 ? '' : tx('Tage', 'days')} · ${fmtDate(S.exam.date)}</p><p class="note">${tx('Nur auf diesem Gerät gespeichert.', 'Stored on this device only.')}</p><button class="btn" data-act="exam-del">${tx('Löschen', 'Delete')}</button>`;
 }
 return `<p class="muted">${tx('Noch kein Termin eingetragen. Deine Termine stehen im Blockplan deiner Klasse.', 'No date yet. Your dates are in your class block schedule.')} <a href="${KC.SOURCES.bbbk.u}" target="_blank" rel="noopener">BBBK ↗</a></p>
 <form id="examf" class="examf"><label>${tx('Bezeichnung', 'Name')}<input name="n" maxlength="60" placeholder="GP 1"></label><label>${tx('Datum', 'Date')}<input name="d" type="date" required></label><button class="btn pri" type="submit">${tx('Speichern', 'Save')}</button></form>`;
}

function vFields() {
 return `<h1>${tx('Lernfelder', 'Learning fields')}</h1>
 <p class="note box">${tx('Grundlage ist der bundesweite KMK-Rahmenlehrplan (2007). Das ist kein Stunden- oder Blockplan des BBBK Duisburg – Reihenfolge und Inhalte im Unterricht können abweichen. Eigene Unterrichtsinhalte können später ergänzt werden.', 'Based on the nationwide KMK framework curriculum (2007). Not a timetable of BBBK Duisburg – order and content in class may differ. Your own class content can be added later.')}</p>${srcChips(['rlp1'])}
 ${[1, 2, 3, 4].map(y => `<h2 class="sec">${tx(`${y}. Ausbildungsjahr`, `Year ${y}`)}</h2><div class="lfgrid">${KC.FIELDS.filter(f => f[1] === y).map(f => lfTile(f[0])).join('')}</div>`).join('')}
 <section class="card"><h2>📄 ${tx('Lernzettel als PDF (für Goodnotes)', 'Study notes as PDF (for Goodnotes)')}</h2><p class="muted small">${tx('Ein PDF pro Lernfeld mit Fragen, Antworten, Formeln, Begriffen, Notizlinien und Quellen. Oder alles für Teil 1 in einem:', 'One PDF per field with questions, answers, formulas, terms, note lines and sources. Or everything for part 1 in one:')} <a href="lernzettel-gp1.pdf" target="_blank" rel="noopener">${tx('Gesamt LF 1–10', 'All LF 1–10')}</a></p><div class="pdfchips">${KC.FIELDS.map(f => `<a class="btn small" href="pdf/lernzettel-lf${f[0]}.pdf" target="_blank" rel="noopener" aria-label="${tx('Lernzettel Lernfeld', 'Study notes field')} ${f[0]}">LF ${f[0]}</a>`).join('')}</div></section>`;
}

function vLf(n) {
 const f = KC.FIELDS[n - 1], qs = byLf(n), p = lfPct(n), terms = TERMS.filter(t => t.lf === n), calcs = KC.CALC.filter(c => c.lf === n), sorts = KC.SORTS.filter(s => s.lf === n);
 const topics = KC.TOPICS[n];
 return `<p class="crumb"><a href="#felder">${tx('Lernfelder', 'Learning fields')}</a> › LF ${n}</p>
 <div class="lfhead y${f[1]}"><div class="lfhead-art">${lfArt(n)}</div><span class="ring big" style="--p:${p}"><span>${n}</span></span><div><h1>${esc(fieldTitle(n))}</h1>${S.lang === 'en' ? `<p class="muted small" lang="de">${esc(f[3])}</p>` : ''}<p class="muted">${tx(`${f[1]}. Ausbildungsjahr · ${f[2]} Std. Zeitrichtwert`, `Year ${f[1]} · ${f[2]} h guideline`)} · ${p} % ${tx('sicher', 'mastered')}</p></div></div>
 <div class="actions">
  <a class="act a1" href="#ueben-${n}"><span aria-hidden="true">✍️</span><b>${tx('Üben', 'Practise')}</b><span>${qs.length} ${tx('Fragen, je Runde 10', 'questions, 10 per round')}</span></a>
  <a class="act a2" href="#spiel-blitz-${n}"><span aria-hidden="true">⚡</span><b>${tx('Blitzrunde', 'Lightning round')}</b><span>60 ${tx('Sekunden', 'seconds')}</span></a>
  <a class="act a3" href="#spiel-wf-${n}"><span aria-hidden="true">👍</span><b>${tx('Wahr oder falsch', 'True or false')}</b><span>${tx('Wischen oder tippen', 'Swipe or tap')}</span></a>
  ${calcs.length ? `<a class="act a4" href="#spiel-rechnen-${n}"><span aria-hidden="true">🧮</span><b>${tx('Rechentrainer', 'Calculation trainer')}</b><span>${calcs.length} ${tx('Aufgabentypen, endlos', 'task types, endless')}</span></a>` : ''}
  ${terms.length >= 3 ? `<a class="act a5" href="#spiel-memory-${n}"><span aria-hidden="true">🧠</span><b>Memory</b><span>${terms.length} ${tx('Begriffe', 'terms')}</span></a>` : ''}
  <a class="act a6" href="pdf/lernzettel-lf${n}.pdf" target="_blank" rel="noopener"><span aria-hidden="true">📄</span><b>${tx('Lernzettel-PDF', 'Study notes PDF')}</b><span>${tx(`Nur LF ${n} – für Goodnotes`, `LF ${n} only – for Goodnotes`)}</span></a>
  ${sorts.map(s => `<a class="act a6" href="#spiel-sortieren-${KC.SORTS.indexOf(s)}"><span aria-hidden="true">🗂️</span><b>${tx('Sortieren', 'Sort')}</b><span>${esc(L(s.title))}</span></a>`).join('')}
 </div>
 ${n === 1 ? `<h2 class="sec">${tx('Lektionen', 'Lessons')}</h2><ol class="units">${UN.map((u, i) => `<li><a href="#lf1-${u.id}" class="${unitDone(u) ? 'done' : ''}"><span class="un">${unitDone(u) ? '✓' : i + 1}</span><span>${esc(L(u.title))}</span></a></li>`).join('')}</ol>` : `<h2 class="sec">${tx('Lektionen', 'Lessons')}</h2><ol class="units">${CHAPS[n].map((c, i) => `<li><a href="#lek-${n}-${i}" class="${chDone(c) ? 'done' : ''}"><span class="un">${chDone(c) ? '✓' : i + 1}</span><span>${esc(L(c.t))}<small class="muted"> · ${chCards(c).length} ${tx('Karten', 'cards')}</small></span></a></li>`).join('')}</ol><p class="muted small">${tx('Die Kapitel bestehen aus den geprüften Fragen und Begriffen dieses Lernfelds – jede Karte mit Quelle.', 'Chapters are built from the checked questions and terms of this field – every card sourced.')}</p>`}
 ${topics ? `<h2 class="sec">${tx('Themen laut Rahmenlehrplan', 'Topics in the framework curriculum')}</h2><div class="topics">${topics.split('; ').map(t => `<span>${esc(t)}</span>`).join('')}</div>${S.lang === 'en' ? `<p class="muted small">${tx('', 'Original German terms of the curriculum.')}</p>` : ''}${srcChips([n === 1 ? 'rlp9' : `rlp${n}`])}` : ''}
 ${terms.length ? `<h2 class="sec">${tx('Begriffe', 'Terms')}</h2><div class="cards">${terms.map(t => `<article class="term"><h3>${esc(t.k[S.lang === 'de' ? 0 : Math.min(1, t.k.length - 1)])}</h3><p>${esc(L(t.s))}</p>${srcChips(t.src, t)}</article>`).join('')}</div>` : ''}`;
}


/* ---------- Lektionen LF 2–17 (Kapitel aus geprüften Fragen und Begriffen) ---------- */
const CHAPS = {};
for (let n = 2; n <= 17; n++) {
 const ch = (KC.LEK[n] || []).map(([de, en, ids], k) => ({ n, k, t: { de, en }, ids: ids.split(' '), qs: [], terms: [] }));
 const find = src => ch.find(c => c.ids.includes(src && src[0])) || ch[ch.length - 1];
 POOL.filter(q => q.lf === n && !q.gen).forEach(q => find(q.src).qs.push(q));
 KC.TERMS2.filter(t => t.lf === n).forEach((t, i) => find(t.src).terms.push(Object.assign({ id: `t${n}-${i}` }, t)));
 CHAPS[n] = ch;
}
const ALLCH = Object.values(CHAPS).flat();
const chKey = c => `${c.n}-${c.k}`;
const chDone = c => !!(S.lek && S.lek[chKey(c)]);
const chCards = c => [...c.qs.map(q => q.id), ...c.terms.map(t => t.id)];
const chChecks = c => c.qs.slice(0, Math.min(3, c.qs.length));
const chRev = c => chCards(c).filter(id => S.rev[id]).length;
const lekCount = () => ALLCH.filter(chDone).length;
function vLek(n, k) {
 const chs = CHAPS[n], c = chs[k]; if (!c) return vLf(n);
 S.seen[n] = 1;
 const tot = chCards(c).length, rv = chRev(c);
 const card = (id, i, front, back, kind) => { const open = !!S.rev[id]; return `<div class="mk ${open ? 'open' : ''}"><button class="mkq" data-mk="${id}" aria-expanded="${open}"><span class="mkn">${kind === 't' ? '📘' : i + 1}</span><span class="mkt">${front}</span><span class="mkh">${open ? '' : tx('Aufdecken', 'Reveal')}</span></button><div class="mka" ${open ? '' : 'hidden'}>${back}</div></div>`; };
 const qcards = c.qs.map((q, i) => card(q.id, i, esc(L(q.q)), `<p class="mkans">✓ ${esc(L(q.opts.find(o => o.ok).t))}</p><p>${esc(L(q.why))}</p>${srcChips(q.src)}`, 'q')).join('');
 const tcards = c.terms.map((t, i) => card(t.id, i, `${tx('Begriff', 'Term')}: <b>${esc(t.k[S.lang === 'de' ? 0 : Math.min(1, t.k.length - 1)])}</b>`, `<p>${esc(L(t.s))}</p>${srcChips(t.src, t)}`, 't')).join('');
 const prev = k > 0 ? `#lek-${n}-${k - 1}` : `#lf-${n}`, last = k === chs.length - 1;
 const next = !last ? `#lek-${n}-${k + 1}` : n < 17 ? `#lek-${n + 1}-0` : '#felder';
 return `<p class="crumb"><a href="#felder">${tx('Lernfelder', 'Learning fields')}</a> › <a href="#lf-${n}">LF ${n}</a> › ${tx('Kapitel', 'Chapter')} ${k + 1}/${chs.length}</p>
 <ol class="chsteps" aria-label="${tx('Kapitel', 'Chapters')}">${chs.map((x, i) => `<li><a href="#lek-${n}-${i}" class="${chDone(x) ? 'done' : ''} ${i === k ? 'cur' : ''}" ${i === k ? 'aria-current="step"' : ''} aria-label="${tx('Kapitel', 'Chapter')} ${i + 1}">${chDone(x) ? '✓' : i + 1}</a></li>`).join('')}</ol>
 <h1>${esc(L(c.t))}</h1><p class="muted small">LF ${n} · ${esc(fieldTitle(n))}</p>
 <p class="note box">${tx('Erst überlegen, dann aufdecken: Jede Karte stellt dir eine Frage. Sag dir die Antwort im Kopf und tippe dann, um Lösung, Erklärung und Quelle zu sehen.', 'Think first, then reveal: each card asks a question. Answer it in your head, then tap to see the answer, explanation and source.')}</p>
 <div class="lekprog"><span>${tx('Aufgedeckt', 'Revealed')} <b id="rvn">${rv}</b> / ${tot}</span>${bar(tot ? rv / tot * 100 : 0)}</div>
 <h2 class="sec">${tx('Merkkarten', 'Study cards')}</h2><div class="mks">${qcards}</div>
 ${tcards ? `<h2 class="sec">${tx('Begriffe', 'Terms')}</h2><div class="mks">${tcards}</div>` : ''}
 <h2 class="sec">${tx('Kapitel-Check', 'Chapter check')}</h2><p class="muted">${tx('Beantworte alle Fragen richtig und decke alle Karten auf, dann ist das Kapitel geschafft (+30 XP).', 'Answer all questions correctly and reveal all cards to finish the chapter (+30 XP).')}</p>
 ${chChecks(c).map((q, i) => quizCard(q, i)).join('')}
 <div id="lekdone">${chDone(c) ? lekBanner() : ''}</div>
 <div class="row lekfoot"><a class="btn" href="${prev}">← ${k > 0 ? tx('Voriges Kapitel', 'Previous chapter') : `LF ${n}`}</a><a class="btn pri" href="${next}">${!last ? tx('Nächstes Kapitel', 'Next chapter') : n < 17 ? tx(`Weiter mit LF ${n + 1}`, `On to LF ${n + 1}`) : tx('Alle Lernfelder', 'All fields')} →</a></div>`;
}
const lekBanner = () => `<div class="donebox pop" role="status"><span class="medal" aria-hidden="true">★</span>${tx('Kapitel geschafft!', 'Chapter complete!')}</div>`;
function revealCard(btn) {
 const id = btn.dataset.mk, box = btn.closest('.mk'); if (S.rev[id]) return;
 S.rev[id] = 1; save();
 box.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); btn.querySelector('.mkh').textContent = '';
 const a = box.querySelector('.mka'); a.hidden = false; a.classList.add('unfold');
 burst(btn.querySelector('.mkn'), true); addXP(2, btn.querySelector('.mkn'));
 const R = route(); if (R.r === 'lek') { const c = CHAPS[R.n][R.k], tot = chCards(c).length, rv = chRev(c); const n = $('#rvn'); if (n) n.textContent = rv; const b = view.querySelector('.lekprog .bar i'); if (b) b.style.setProperty('--w', `${rv / tot * 100}%`); lekCheck(c); }
}
function lekCheck(c) {
 if (!c || chDone(c)) return;
 if (chRev(c) < chCards(c).length || !chChecks(c).every(q => S.q[q.id])) return;
 S.lek[chKey(c)] = today(); save(); qinc('lek'); frost(.7);
 const d = $('#lekdone'); if (d) d.innerHTML = lekBanner();
 confetti(); addXP(30, d); checkBadges();
 view.querySelectorAll('.chsteps a.cur').forEach(a => { a.classList.add('done'); a.textContent = '✓'; });
}

/* ---------- LF-1-Einheiten ---------- */
function vUnit(id) {
 const i = UN.findIndex(u => u.id === id), u = UN[i];
 S.seen[1] = 1;
 const blocks = u.blocks.map(b => `<div class="blk">${b.own ? `<span class="tag own">${tx('Eigenes Lernbeispiel', 'Own learning example')}</span>` : ''}<p>${L(b)}</p>${srcChips(b.src, b)}</div>`).join('');
 const quiz = u.quiz.map((q, k) => quizCard(POOL.find(p => p.id === `${u.id}-${k}`), k)).join('');
 return `<p class="crumb"><a href="#felder">${tx('Lernfelder', 'Learning fields')}</a> › <a href="#lf-1">LF 1</a> › ${tx('Einheit', 'Unit')} ${i + 1}</p>
 <h1>${esc(L(u.title))}</h1><p class="muted small">${tx('Lehrplanbezug', 'Curriculum link')}: ${esc(L(u.rlp))}</p>${srcChips(['rlp9'])}
 <div class="unit-body"><div>${blocks}</div><div class="widget" id="widget">${widget(u)}</div></div>
 <section class="quiz"><h2>${tx('Lernkontrolle', 'Check yourself')}</h2>${quiz}<div id="udone">${unitDone(u) ? doneBanner() : ''}</div></section>
 <nav class="pager">${i > 0 ? `<a class="btn" href="#lf1-${UN[i - 1].id}">← ${tx('Zurück', 'Back')}</a>` : `<a class="btn" href="#lf-1">${tx('Übersicht', 'Overview')}</a>`}${i < UN.length - 1 ? `<a class="btn pri" href="#lf1-${UN[i + 1].id}">${tx('Weiter', 'Next')} →</a>` : `<a class="btn pri" href="#spiel-kreislauf">${tx('Zum Spiel', 'To the game')} →</a>`}</nav>`;
}
const doneBanner = () => `<div class="donebox pop" role="status"><span class="medal" aria-hidden="true">★</span>${tx('Einheit abgeschlossen', 'Unit complete')}</div>`;
function quizCard(q, k) {
 const opts = shuffle(q.opts.map((o, j) => ({ o, j })));
 return `<div class="qcard" data-qid="${q.id}"><p class="qq"><b>${k + 1}.</b> ${esc(L(q.q))}</p><div class="opts">${opts.map(x => `<button class="opt" data-qid="${q.id}" data-j="${x.j}">${esc(L(x.o.t))}</button>`).join('')}</div><div class="fb" aria-live="polite"></div></div>`;
}
function answerInline(btn) {
 const q = POOL.find(p => p.id === btn.dataset.qid), j = +btn.dataset.j, ok = q.opts[j].ok, card = btn.closest('.qcard');
 card.querySelectorAll('.opt').forEach(b => { b.disabled = true; if (q.opts[+b.dataset.j].ok && ok) b.classList.add('ok'); });
 if (!ok) { btn.classList.add('no'); card.classList.add('shake'); }
 card.querySelector('.fb').innerHTML = `<p class="${ok ? 'okt' : 'not'}"><b>${ok ? tx('Richtig!', 'Correct!') : tx('Noch nicht.', 'Not yet.')}</b> ${esc(L(q.why))}</p>${srcChips(q.src)}${ok ? '' : `<button class="btn" data-act="retry">${tx('Nochmal versuchen', 'Try again')}</button>`}`;
 const wasDone = q.unit && S.done[q.unit];
 markAnswer(q, ok); fx(ok, btn);
 if (ok) { addXP(10, btn); if (q.unit && !wasDone && S.done[q.unit]) { $('#udone').innerHTML = doneBanner(); confetti(); } }
 checkBadges();
 { const R = route(); if (R.r === 'lek' && ok) lekCheck(CHAPS[R.n][R.k]); }
}

function widget(u) {
 const own = `<span class="tag own">${tx('Eigenes Lernbeispiel', 'Own learning example')}</span>`, schema = `<p class="fig-note">${tx('Schematische eigene Darstellung', 'Own schematic illustration')}</p>`;
 if (u.widget === 'cycleHero') return `${cycleSVG({ id: 'w', labels: true, sides: true })}${legend()}${schema}`;
 if (u.widget === 'cycleTap') return `${cycleSVG({ id: 'w', labels: true })}<div class="info" id="tapinfo" aria-live="polite"><p class="muted">${tx('Tippe auf ein Bauteil.', 'Tap a component.')}</p></div>${schema}`;
 if (u.widget === 'cycleSteps') return `${cycleSVG({ id: 'w', labels: true, sides: true })}${legend()}<div class="info" id="stepinfo" aria-live="polite"></div><button class="btn pri" data-act="step">${tx('Nächste Station', 'Next station')}</button>${schema}`;
 if (u.widget === 'pressure') return `<div class="calc"><label>${tx('Überdruck', 'Gauge pressure')}: <output id="pg"></output> bar<input id="pgi" type="range" min="-1" max="25" step="0.5" value="2"></label><div class="gauge" id="gaugeW"></div><p>${tx('Luftdruck (angenommen: Normaldruck)', 'Air pressure (assumed standard)')}: ${num(1.013, 3)} bar</p><p class="big">${tx('Absolutdruck', 'Absolute pressure')}: <output id="pa"></output> bar</p>${srcChips(['dfh', 'drk'])}<label>${tx('Temperatur in °C', 'Temperature in °C')}<input id="tc" type="number" value="20" step="0.1" inputmode="decimal"></label><p class="big">= <output id="tk"></output> K</p>${srcChips(['kel'])}${own}</div>`;
 if (u.widget === 'heat') return `<div class="calc"><label>${tx('Masse Wasser (kg)', 'Mass of water (kg)')}<input id="hm" type="number" value="2" min="0" step="0.1" inputmode="decimal"></label><label>${tx('Temperaturdifferenz ΔT (K)', 'Temperature difference ΔT (K)')}<input id="hd" type="number" value="10" step="0.5" inputmode="decimal"></label><p class="big">Q ≈ <output id="hq"></output> kJ</p><p class="muted small">c ≈ ${num(4.2, 1)} kJ/(kg·K)</p>${srcChips(['cwk'])}${own}</div>
  <figure class="curve"><svg viewBox="0 0 320 170" role="img" aria-label="${tx('Erwärmen von Wasser (schematisch)', 'Heating water (schematic)')}"><path d="M30,150 H300 M30,150 V12" stroke="var(--muted)" stroke-width="1.5" fill="none"/><path class="hc draw" d="M30,140 L120,70 L230,70 L290,25" fill="none" stroke="var(--hot)" stroke-width="4" stroke-linecap="round"/><text x="84" y="128" class="ann">${tx('sensibel', 'sensible')}</text><text x="175" y="60" text-anchor="middle" class="ann">${tx('latent: Verdampfen', 'latent: evaporating')}</text><text x="300" y="166" text-anchor="end" class="ax">${tx('zugeführte Energie →', 'energy supplied →')}</text><text x="34" y="10" class="ax">${tx('Temperatur', 'Temperature')}</text></svg><figcaption class="fig-note">${tx('schematisch, nicht maßstäblich', 'schematic, not to scale')}</figcaption>${srcChips(['dfh', 'lat'])}</figure>`;
 if (u.widget === 'states') { const s = [tx('fest', 'solid'), tx('flüssig', 'liquid'), tx('gasförmig', 'gas')]; return `<div class="states"><div class="sbox">${s[0]}</div><div class="sarr"><span>${tx('Schmelzen', 'melting')} ↓</span><span>↑ ${tx('Erstarren', 'freezing')}</span></div><div class="sbox">${s[1]}</div><div class="sarr hl"><span>${tx('Verdampfen', 'evaporating')} ↓</span><span>↑ ${tx('Kondensieren', 'condensing')}</span></div><div class="sbox">${s[2]}</div></div><p>${tx('Im Kältekreislauf: Verdampfen im Verdampfer, Kondensieren im Verflüssiger.', 'In the cycle: evaporating in the evaporator, condensing in the condenser.')}</p>${srcChips(['agg', 'dfh'])}${schema}`; }
 if (u.widget === 'humidity') return `<figure><figcaption><b>${tx('Maximaler Wasserdampf in Luft (Sättigung, 1013,25 hPa)', 'Maximum water vapour in air (saturation, 1013.25 hPa)')}</b></figcaption><div class="hbars"><div><span>10 °C</span>${bar(9.41 / 31 * 100, 'hb')}<b>≈ ${num(9.4, 1)} g/m³</b></div><div><span>30 °C</span>${bar(30.38 / 31 * 100, 'hb')}<b>≈ ${num(30.4, 1)} g/m³</b></div></div><p>${tx('Beispiel aus der Quelle: Luft mit 34,4 °C und 20 % relativer Feuchte enthält etwa 7,6 g/m³ – sie wäre schon bei etwa 6,8 °C gesättigt.', 'Example from the source: air at 34.4 °C and 20 % RH holds about 7.6 g/m³ – saturated already at about 6.8 °C.')}</p>${srcChips(['luf'])}</figure>`;
 if (u.widget === 'ri') return `<p class="big" id="riq"></p>${cycleSVG({ id: 'ri', mono: true })}<div class="info" id="rif" aria-live="polite"></div><p class="fig-note">${tx('Schematische eigene Darstellung – nicht normgerecht (DIN EN 1861)', 'Own schematic – not to DIN EN 1861')}</p>`;
 if (u.widget === 'cases') return u.cases.map(c => `<details class="case"><summary>${esc(L(c.t))}</summary><p>${esc(L(c.s))}</p>${srcChips(['bos'])}</details>`).join('');
 return `<div class="kalti-hint">${kaltiSVG(64)}<p>${tx('Hier gibt es kein Schema – lies die Absätze und prüfe dich unten.', 'No diagram here – read the paragraphs and check yourself below.')}</p></div>`;
}
let stepI = -1, riQ = [], riI = 0;
function gaugeSVG(p) { const a = -120 + Math.max(-1, Math.min(25, p)) / 25 * 240; return `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M15,70 A50,50 0 1 1 105,70" fill="none" stroke="var(--line)" stroke-width="8" stroke-linecap="round"/><path d="M15,70 A50,50 0 1 1 105,70" fill="none" stroke="var(--hot)" stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray="${(a + 120) / 240 * 100} 100"/><g class="gneedle" style="transform:rotate(${a}deg)"><path d="M58,46 L60,14 L62,46 Z" fill="var(--ink)"/></g><circle cx="60" cy="46" r="5" fill="var(--ink)"/><text x="60" y="76" text-anchor="middle" class="ax">bar</text></svg>`; }
function initWidget(u) {
 if (['cycleHero', 'cycleSteps'].includes(u.widget)) animateDots('w');
 if (u.widget === 'cycleTap') view.querySelectorAll('#widget .part').forEach(p => p.setAttribute('aria-label', partName(p.dataset.part)));
 if (u.widget === 'cycleSteps') { stepI = -1; doStep(); }
 if (u.widget === 'pressure') { const f = () => { const g = +$('#pgi').value; $('#pg').textContent = num(g, 1); $('#pa').textContent = num(g + 1.013, 3); $('#gaugeW').innerHTML = gaugeSVG(g); const c = parseFloat(String($('#tc').value).replace(',', '.')); $('#tk').textContent = isNaN(c) ? '–' : num(c + 273.15, 2); }; $('#pgi').oninput = f; $('#tc').oninput = f; f(); }
 if (u.widget === 'heat') { const f = () => { const m = parseFloat($('#hm').value), d = parseFloat($('#hd').value); $('#hq').textContent = (isNaN(m) || isNaN(d)) ? '–' : num(4.2 * m * d, 1); }; $('#hm').oninput = f; $('#hd').oninput = f; f(); }
 if (u.widget === 'ri') { riQ = shuffle(['comp', 'cond', 'exp', 'evap']); riI = 0; view.querySelectorAll('#widget .part').forEach(p => p.setAttribute('aria-label', tx('Bauteil im Schema', 'Component in diagram'))); riAsk(); }
}
function doStep() {
 stepI = (stepI + 1) % 4; const p = KC.PARTS[stepI];
 view.querySelectorAll('#widget .part').forEach(g => g.classList.toggle('hl', g.dataset.part === p.id));
 $('#stepinfo').innerHTML = `<p class="big"><span class="num">${stepI + 1}</span> ${esc(L(p.name))}</p><p>${esc(L(p.name))} ${esc(L(p.does))}</p><p><b>${tx('Danach:', 'Afterwards:')}</b> <i class="lg st-${STATE_OF[p.id]}"></i> ${esc(L(p.after))}</p>${srcChips(['dfh', 'ubf'])}`;
}
function riAsk() { if (riI >= 4) { $('#riq').textContent = tx('Alle vier gefunden!', 'All four found!'); $('#rif').innerHTML = `<button class="btn" data-act="ri-again">${tx('Nochmal', 'Again')}</button>`; return; } $('#riq').textContent = tx(`Tippe auf: ${partName(riQ[riI])}`, `Tap: ${partName(riQ[riI])}`); }

/* ---------- Nachschlagen ---------- */
const vLookup = () => `<h1>${tx('Schnell nachschlagen', 'Quick look-up')}</h1><p class="muted">${tx(`${TERMS.length} Begriffe aus allen Lernfeldern, auf Deutsch und Englisch durchsuchbar.`, `${TERMS.length} terms from all fields, searchable in German and English.`)}</p><form class="qs" id="ls" role="search"><label class="sr" for="lsi">${tx('Suche', 'Search')}</label><input id="lsi" type="search" placeholder="${tx('Begriff suchen, z. B. Taupunkt', 'Search a term, e.g. dew point')}" value="${esc(searchQ)}" autocomplete="off"></form><p class="muted small" id="lcount" aria-live="polite"></p><div id="lres" class="cards"></div>`;
function renderLookup() {
 const q = norm(searchQ.trim());
 const list = TERMS.filter(e => !q || norm(e.k.join(' ') + ' ' + e.s.de + ' ' + e.s.en).includes(q));
 list.sort((a, b) => (norm(a.k.join(' ')).includes(q) ? 0 : 1) - (norm(b.k.join(' ')).includes(q) ? 0 : 1) || a.lf - b.lf);
 $('#lcount').textContent = list.length ? tx(`${list.length} Treffer`, `${list.length} results`) : '';
 $('#lres').innerHTML = list.length ? list.slice(0, 60).map(e => `<article class="term"><span class="lfbadge">LF ${e.lf}</span><h3>${esc(e.k[0])}${e.k.length > 1 ? `<span class="muted small"> · ${esc(e.k.slice(1).join(' · '))}</span>` : ''}</h3><p>${esc(L(e.s))}</p>${L(e.d) ? `<details><summary>${tx('Mehr Details', 'More details')}</summary><p>${esc(L(e.d))}</p></details>` : ''}${srcChips(e.src, e)}</article>`).join('') : `<p class="box">${tx('Kein Treffer. Versuch einen anderen Begriff.', 'No results. Try another term.')}</p>`;
}

/* ---------- Spiele ---------- */
const GAMES = [
 { id: 'frei', icon: '✍️', t: ['Selbst beantworten', 'Answer yourself'], d: ['Ohne Auswahl: Antwort eintippen, die App prüft oder zeigt die Musterantwort.', 'No options: type the answer, the app checks it or shows the model answer.'] },
 { id: 'kartei', icon: '🗃️', t: ['Karteikasten', 'Card box'], d: ['5 Fächer: Was du kannst, kommt seltener, was du falsch hast, morgen wieder.', '5 boxes: what you know comes back less often, mistakes return tomorrow.'] },
 { id: 'blitz', icon: '⚡', t: ['Blitzrunde', 'Lightning round'], d: ['60 Sekunden, so viele richtige Antworten wie möglich. Combos geben Bonus-XP.', '60 seconds, as many right answers as possible. Combos give bonus XP.'] },
 { id: 'wf', icon: '👍', t: ['Wahr oder falsch', 'True or false'], d: ['Stimmt die Aussage? Wische nach rechts oder links.', 'Is the statement right? Swipe right or left.'] },
 { id: 'memory', icon: '🧠', t: ['Begriffe-Memory', 'Term memory'], d: ['Finde Begriff und Erklärung als Paar.', 'Match each term with its explanation.'] },
 { id: 'rechnen', icon: '🧮', t: ['Rechentrainer', 'Calculation trainer'], d: ['Endlos neue Aufgaben mit Lösungsweg.', 'Endless new tasks with worked solutions.'] },
 { id: 'kreislauf', icon: '🔄', t: ['Kältekreislauf bauen', 'Build the cycle'], d: ['Setze die vier Hauptbauteile in die richtige Reihenfolge.', 'Put the four main parts in the right order.'] },
 { id: 'sortieren', icon: '🗂️', t: ['Sortieren', 'Sorting'], d: [`${KC.SORTS.length} Sortierspiele: ordne Begriffe der richtigen Gruppe zu.`, `${KC.SORTS.length} sorting games: put items in the right group.`] },
 { id: 'gp', icon: '📝', t: ['Probeprüfung Teil 1', 'Mock exam part 1'], d: ['30 Fragen, 60 Minuten, Note nach Punkteschlüssel.', '30 questions, 60 minutes, graded with the points key.'] },
 { id: 'gp2', icon: '🧾', t: ['Probeprüfung Teil 2', 'Mock exam part 2'], d: ['4 Kundenfälle mit Diagnose, Maßnahme, Fachfrage und Rechnung + WiSo.', '4 customer cases with diagnosis, remedy, question and calculation + WiSo.'] },
 { id: 'duell', icon: '⚔️', t: ['Duell', 'Duel'], d: ['Zu zweit an einem Handy: abwechselnd antworten.', 'Two players, one phone: answer in turns.'] },
 { id: 'fach', icon: '🗣️', t: ['Fachgespräch üben', 'Practise the discussion'], d: ['Laut erklären, aufdecken, selbst einschätzen.', 'Explain aloud, reveal, rate yourself.'] },
 { id: 'fehler', icon: '🧰', t: ['Fehlerkiste', 'Mistake box'], d: ['Nur Fragen, die du falsch hattest.', 'Only questions you got wrong.'] },
 { id: 'umst', icon: '🔀', t: ['Formeln umstellen', 'Rearrange formulas'], d: [`${KC.UMST.length} Formeln: Welche Umstellung stimmt?`, `${KC.UMST.length} formulas: which rearrangement is right?`] },
 { id: 'wiso', icon: '⚖️', t: ['WiSo-Quiz', 'WiSo quiz'], d: ['Ausbildungsrecht, Sozialversicherung, Tarifrecht – für Teil 2.', 'Training law, social insurance, collective bargaining – for part 2.'] },
 { id: 'diag', icon: '🩺', t: ['Fehlersuch-Simulator', 'Fault-finding simulator'], d: [`${KC.SIM.length} Störfälle: Manometer lesen, nachmessen, Diagnose stellen.`, `${KC.SIM.length} fault cases: read gauges, measure, diagnose.`] },
 { id: 'ablauf', icon: '🪜', t: ['Arbeitsablauf', 'Work sequence'], d: [`${KC.SEQ.length} Abläufe: Löten, Evakuieren, Inbetriebnahme, Sicherheitsregeln.`, `${KC.SEQ.length} sequences: brazing, evacuation, commissioning, safety rules.`] },
 { id: 'plan', icon: '🛠️', t: ['Arbeitsplanung', 'Job planning'], d: [`${KC.PLAN.length} Aufträge: Welches Werkzeug und Material brauchst du?`, `${KC.PLAN.length} jobs: which tools and materials do you need?`] },
 { id: 'schalt', icon: '⚡', t: ['Schaltplan-Trainer', 'Circuit trainer'], d: ['Selbsthaltung live bedienen und versteckte Fehler finden.', 'Operate a latching circuit live and find hidden faults.'] },
 { id: 'symbol', icon: '🔣', t: ['Symbol-Trainer', 'Symbol trainer'], d: [`${KC.SYM.length + KC.PARTS.length} Schaltzeichen und Kältekreis-Symbole erkennen.`, `Recognise ${KC.SYM.length + KC.PARTS.length} electrical and refrigeration symbols.`] },
 { id: 'lgph', icon: '📈', t: ['log p,h-Diagramm', 'log p,h chart'], d: ['Kreisprozess mit echten Stoffdaten (NIST) einstellen.', 'Set up the cycle with real property data (NIST).'] },
 { id: 'ptemp', icon: '🌡️', t: ['Druck-Temperatur-Schieber', 'Pressure-temperature slider'], d: [`${Object.keys(KC.SAT).length} Kältemittel: Sättigungsdruck zu jeder Temperatur.`, `${Object.keys(KC.SAT).length} refrigerants: saturation pressure for any temperature.`] },
 { id: 'verdichter', icon: '⚙️', t: ['Verdichter in 3D', 'Compressors in 3D'], d: ['Hubkolben und Scroll in Bewegung – mit dem Finger drehen.', 'Reciprocating and scroll in motion – rotate with your finger.'] },
 { id: 'einheiten', icon: '📐', t: ['Einheitenrechner', 'Unit converter'], d: ['bar, psi, kW, Btu/h, Zoll, °F und mehr umrechnen.', 'Convert bar, psi, kW, Btu/h, inch, °F and more.'] },
 { id: 'mix', icon: '📅', t: ['Tagesmix', 'Daily mix'], d: ['Jeden Tag 10 neue Fragen aus allen Lernfeldern.', 'Every day 10 new questions from all fields.'] }
];
const vGames = () => `<h1>${tx('Spiele', 'Games')}</h1><p class="lead">${tx('Wähle ein Spiel. Mit der Auswahl „Lernfeld“ übst du gezielt.', 'Pick a game. Use the learning-field filter to practise specific topics.')}</p>
 <div class="gamegrid">${GAMES.map(g => `<a class="gcard g-${g.id}" href="#spiel-${g.id}"><span class="gi" aria-hidden="true">${g.icon}</span><b>${g.t[S.lang === 'de' ? 0 : 1]}</b><span>${g.d[S.lang === 'de' ? 0 : 1]}</span>${bestLine(g.id)}</a>`).join('')}</div>`;
function bestLine(id) {
 const b = S.best; const m = { blitz: b.blitz, wf: b.tf, memory: b.mem && `${b.mem} ${tx('Züge', 'moves')}`, rechnen: b.calc && `${b.calc} ${tx('in Folge', 'in a row')}`, kreislauf: S.game.best !== null ? `${S.game.best} ${tx('Fehler', 'mistakes')}` : null, mix: S.mix === today() ? tx('heute erledigt', 'done today') : null, diag: b.diag && `${b.diag} ${tx('gelöst', 'solved')}`, ablauf: b.abl && `${b.abl} ${tx('geschafft', 'done')}`, plan: b.plan && `${b.plan} ${tx('perfekt', 'perfect')}`, schalt: b.schalt && `${b.schalt} ${tx('Fehler gefunden', 'faults found')}`, symbol: b.sym && `${b.sym}/10` }[id];
 return m ? `<span class="best">🏅 ${tx('Bestwert', 'Best')}: ${m}</span>` : '';
}
const lfFilter = (g, n) => `<label class="lfsel">${tx('Lernfeld', 'Learning field')} <select data-lfsel="${g}"><option value="0">${tx('Alle', 'All')}</option>${KC.FIELDS.map(f => `<option value="${f[0]}" ${n === f[0] ? 'selected' : ''}>LF ${f[0]}</option>`).join('')}</select></label>`;
const gameHead = (g, n, extra) => { const G = GAMES.find(x => x.id === g) || { icon: '✍️', t: ['Üben', 'Practise'] }; return `<div class="ghead"><a class="btn ghost" href="${g === 'ueben' ? `#lf-${n}` : g === 'wiso' ? '#wiso' : ['gp', 'fach', 'fehler'].includes(g) ? '#gp1' : '#spiele'}">←</a><h1><span aria-hidden="true">${G.icon}</span> ${G.t[S.lang === 'de' ? 0 : 1]}${g === 'ueben' ? ` · LF ${n}` : ''}</h1>${extra || ''}</div>`; };

/* Quiz-Runde (Üben, Blitz, Mix) */
let RUN = null;
function seeded(seed) { let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
/* Abwechslung: zuerst nie gesehene, dann fällige, dann am längsten nicht gesehene Fragen; je Fragetyp höchstens 2 pro Runde */
function pickVaried(list, n) {
 const t = today(), B = S.box || {}, rank = q => { const b = B[q.id]; return b ? (b.due <= t ? 1 : 2) : 0; };
 const sorted = shuffle(list).map(q => [rank(q), (B[q.id] || {}).due || '', Math.random(), q]).sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0) || a[2] - b[2]).map(x => x[3]);
 const out = [], per = {};
 for (const q of sorted) { const g = q.gen || 'hand'; if (g !== 'hand' && (per[g] || 0) >= 2) continue; per[g] = (per[g] || 0) + 1; out.push(q); if (out.length >= n) break; }
 if (out.length < n) for (const q of sorted) { if (!out.includes(q)) out.push(q); if (out.length >= n) break; }
 return out;
}
function startRun(mode, n) {
 let list = n ? byLf(n) : POOL;
 if (mode === 'blitz') list = pickVaried(list.filter(q => q.type !== 'multi'), 40);
 if (mode === 'mix') { const r = seeded(today()); list = shuffle([...POOL.map(q => [r(), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, 8), ...calcFor(() => true, 2)]); }
 else if (mode === 'gp') list = gpList();
 else if (mode === 'gp2') list = gp2List();
 else if (mode === 'umst') list = shuffle([...POOL.filter(q => q.gen === 'umst'), ...calcFor(c => true, 0)]).slice(0, 10);
 else if (mode === 'wiso') { const fresh = shuffle(WPOOL.filter(q => !S.q[q.id])), old = shuffle(WPOOL.filter(q => S.q[q.id])); list = [...fresh, ...old].slice(0, 10); }
 else if (mode === 'fehler') list = shuffle(wrongList()).slice(0, 10);
 else if (mode === 'kartei') list = karteiList();
 else if (mode === 'ueben') { const cs = calcFor(c => c.lf === n, 2); list = shuffle([...pickVaried(list, 10 - cs.length), ...cs]); }
 else if (mode === 'frei') list = pickVaried((n ? byLf(n) : POOL).filter(canOpen), 10).map(asOpen);
 else list = shuffle(list);
 if (['ueben', 'mix', 'kartei', 'fehler'].includes(mode)) list = variants(list, .3);
 RUN = { mode, n, list, i: 0, score: 0, combo: 0, maxCombo: 0, xp: 0, wrong: [], answered: false, end: mode === 'blitz' ? Date.now() + 60000 : mode === 'gp' ? Date.now() + GPMIN * 60000 : mode === 'gp2' ? Date.now() + GP2MIN * 60000 : 0, start: Date.now(), over: false, opts: null };
 if (n) S.seen[n] = 1;
}

/* ---------- Mehrfachauswahl und freie Antwort ---------- */
function multiBody(q, R) { return `<p class="mhint">☑️ ${tx('Mehrere Antworten können richtig sein – wähle alle richtigen.', 'Several answers may be correct – select all correct ones.')}</p><div class="opts">${R.opts.map(x => `<button class="mopt" data-mj="${x.j}" aria-pressed="false">${esc(L(x.o.t))}</button>`).join('')}</div><button class="btn pri big-btn" data-act="run-mcheck">${tx('Prüfen', 'Check')}</button>`; }
function openBody(q) { return `<p class="mhint">✍️ ${q.num ? tx(`Zahl eintippen (in ${q.num.u})`, `Type the number (in ${q.num.u})`) : tx('Antwort selbst eintippen', 'Type your own answer')}</p><form id="openf" class="openf"><input id="oin" autocomplete="off" autocapitalize="off" ${q.num ? 'inputmode="decimal"' : ''} aria-label="${tx('Deine Antwort', 'Your answer')}" placeholder="${tx('Deine Antwort …', 'Your answer …')}">${q.num ? `<span class="ounit">${esc(q.num.u)}</span>` : ''}<button class="btn pri" type="submit">${tx('Prüfen', 'Check')}</button></form><button class="btn ghost small" data-act="run-oskip">${tx('Weiß ich nicht', 'I don’t know')}</button>`; }
const lev = (a, b) => { const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; };
const OSTOP = new Set('und oder der die das den dem des ein eine einer eines einem einen mit von vom zum zur bei auf aus für nach über unter durch wird werden ist sind kann nicht nur auch sowie dann wenn etwa ungefähr also immer'.split(' '));
function openCheck(q, val) {
 const v = norm(val).trim(); if (!v) return { ok: false, sure: true };
 if (q.num) { const m = String(val).replace(/\s/g, '').replace(',', '.').match(/-?\d+(\.\d+)?/); if (!m) return { ok: false, sure: true }; const x = +m[0], t = q.num.v; return { ok: q.num.abs ? Math.abs(x - t) <= q.num.abs : Math.abs(x - t) <= Math.abs(t) * q.num.rel, sure: true }; }
 const accs = q.acc ? q.acc : q.opts.filter(o => o.ok).map(o => L(o.t));
 for (const a of accs) { const n = norm(a).replace(/[^a-z0-9 ]/g, ' ').trim(); if (!n) continue; if (v.includes(n) || lev(v, n) <= Math.max(1, Math.floor(n.length / 6))) return { ok: true, sure: true }; }
 if (q.acc) return { ok: false, sure: true };
 const numOf = x => { const m = String(x).replace(/(\d)\s(?=\d{3}\b)/g, '$1').replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? +m[0] : null; }, mn = numOf(accs[0]);
 if (mn !== null && norm(accs[0]).replace(/[^a-z]/g, '').length <= 6) { const un = numOf(val); return { ok: un !== null && Math.abs(un - mn) <= Math.abs(mn) * .02, sure: true }; }
 const key = [...new Set(norm(accs[0] || '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 3 && !OSTOP.has(w)).map(w => w.slice(0, 5)))], have = new Set(v.replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).map(w => w.slice(0, 5)));
 const hit = key.filter(k => have.has(k) || [...have].some(h => h.length >= 4 && lev(h, k) <= 1)).length;
 if (key.length && hit / key.length >= (key.length <= 2 ? 1 : .6)) return { ok: true, sure: true };
 return { ok: false, sure: key.length > 0 && key.length <= 2 };
}
function openSubmit(skip) {
 const R = RUN; if (!R || R.answered) return; const q = R.list[R.i % R.list.length], card = $('[data-run]'), inp = $('#oin'), val = skip ? '' : (inp ? inp.value : '');
 if (!skip && !norm(val).trim()) { inp && inp.focus(); return; }
 R.answered = true; const res = skip ? { ok: false, sure: true } : openCheck(q, val), model = q.num ? `${fmtNum(q.num.v, 2)} ${q.num.u}` : q.acc ? q.acc[0] : L(q.opts.find(o => o.ok).t);
 card.querySelectorAll('#openf input,#openf button,[data-act=run-oskip]').forEach(b => b.disabled = true);
 const box = `<div class="model"><small>${tx('Musterantwort', 'Model answer')}</small><b>${esc(model)}</b>${val ? `<small>${tx('Deine Antwort', 'Your answer')}: ${esc(val)}</small>` : ''}</div>`;
 if (res.sure || isGP(R.mode)) { runFinish(q, res.ok, inp || card, card, box); return; }
 card.querySelector('.fb').innerHTML = `${box}<p>${tx('Vergleiche selbst: Hattest du das Wichtigste?', 'Compare yourself: did you have the key point?')}</p><div class="row"><button class="btn pri" data-act="run-self-ok">👍 ${tx('Hatte ich richtig', 'I had it right')}</button><button class="btn" data-act="run-self-no">👎 ${tx('Hatte ich falsch', 'I had it wrong')}</button></div>`;
 R.selfBox = box;
}
function multiCheck(btn) {
 const R = RUN; if (!R || R.answered) return; const q = R.list[R.i % R.list.length], card = btn.closest('[data-run]');
 const sel = new Set([...card.querySelectorAll('.mopt[aria-pressed=true]')].map(b => +b.dataset.mj)); if (!sel.size) return;
 R.answered = true; let ok = true;
 card.querySelectorAll('.mopt').forEach(b => { const j = +b.dataset.mj, good = q.opts[j].ok, s = sel.has(j); b.disabled = true; if (good && s) b.classList.add('ok'); else if (good) { b.classList.add('miss'); ok = false; } else if (s) { b.classList.add('no'); ok = false; } });
 btn.remove(); runFinish(q, ok, card.querySelector('.mopt'), card, ok ? '' : `<p class="muted small">${tx('Grün = richtig gewählt, gestrichelt = fehlte, rot = falsch gewählt.', 'Green = correctly chosen, dashed = missing, red = wrongly chosen.')}</p>`);
}
/* Darstellung wählen: manche Fragen kommen als freie Antwort */
function asOpen(q) { if (q.type === 'multi') return q; return Object.assign(Object.create(q), { type: 'open' }); }
const canOpen = q => q.type !== 'multi' && !q.ctx && (q.num || q.acc || !q.gen) && (q.num || q.acc || L(q.opts.find(o => o.ok).t).length <= 70);
function variants(list, share) { return list.map(q => canOpen(q) && Math.random() < share ? asOpen(q) : q); }
function vRun() {
 const R = RUN; if (!R) return '';
 if (R.over) return runEnd();
 const q = R.list[R.i % R.list.length];
 if (!R.opts) R.opts = shuffle(q.opts.map((o, j) => ({ o, j })));
 const total = R.mode === 'blitz' ? '' : `${R.i + 1}/${R.list.length}`;
 return `<div class="runbar">${R.mode === 'blitz' ? `<div class="timer"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="tbg"/><circle cx="22" cy="22" r="19" class="tfg" id="tfg" pathLength="100"/></svg><span id="tsec">60</span></div>` : `<div class="rprog">${bar((R.i) / R.list.length * 100)}<span class="muted small">${total}${isGP(R.mode) ? ` · ⏱ <b id="gpt">${mmss(R.end - Date.now())}</b>` : ''}</span></div>`}<div class="score" ${isGP(R.mode) ? 'hidden' : ''}><span>${tx('Punkte', 'Score')} <b id="sc">${R.score}</b></span><span class="combo ${R.combo >= 3 ? 'hot' : ''}" id="cb">${R.combo >= 2 ? `🔥 ×${R.combo}` : ''}</span></div></div>
 <div class="qcard big-q slide-in" data-run="1">${q.ctx ? `<div class="case">${q.ctx}</div>` : ''}<span class="lfbadge">${lfLab(q.lf)}</span><p class="qq">${esc(L(q.q))}</p>${q.type === 'multi' ? multiBody(q, R) : q.type === 'open' ? openBody(q) : `<div class="opts">${R.opts.map(x => `<button class="opt" data-run-j="${x.j}">${esc(L(x.o.t))}</button>`).join('')}</div>`}<div class="fb" aria-live="polite"></div></div>`;
}
function answerRun(btn) {
 const R = RUN; if (R.answered || R.over) return;
 const q = R.list[R.i % R.list.length], j = +btn.dataset.runJ, ok = q.opts[j].ok, card = btn.closest('.qcard');
 R.answered = true;
 if (isGP(R.mode)) { card.querySelectorAll('.opt').forEach(b => b.disabled = true); btn.classList.add('picked'); markAnswer(q, ok); if (ok) R.score++; else R.wrong.push(q); setTimeout(() => nextRun(), 300); return; }
 card.querySelectorAll('.opt').forEach(b => { b.disabled = true; if (q.opts[+b.dataset.runJ].ok) b.classList.add('ok'); });
 if (!ok) btn.classList.add('no');
 runFinish(q, ok, btn, card);
}
function runFinish(q, ok, btn, card, extra) {
 const R = RUN;
 if (isGP(R.mode)) { markAnswer(q, ok); if (ok) R.score++; else R.wrong.push(q); setTimeout(() => nextRun(), 300); return; }
 markAnswer(q, ok); fx(ok, btn);
 if (ok) { R.score++; R.combo++; R.maxCombo = Math.max(R.maxCombo, R.combo); qmax('combo', R.combo); if (R.combo === 3 || R.combo === 6 || R.combo === 10) frost(.25 + R.combo * .05); comboFrost(R.combo >= 5); const x = 10 + (R.combo >= 3 ? 5 : 0); R.xp += x; addXP(x, btn); }
 else { card.classList.add('shake'); R.combo = 0; R.wrong.push(q); comboFrost(false); }
 $('#sc') && ($('#sc').textContent = R.score); $('#cb') && ($('#cb').textContent = R.combo >= 2 ? `🔥 ×${R.combo}` : '');
 if (R.mode === 'blitz') { setTimeout(() => nextRun(), ok ? 450 : 1100); return; }
 card.querySelector('.fb').innerHTML = `${extra || ''}<p class="${ok ? 'okt' : 'not'}"><b>${ok ? tx('Richtig!', 'Correct!') : tx('Leider falsch.', 'Wrong.')}</b> ${esc(L(q.why))}</p>${srcChips(q.src)}<button class="btn pri" data-act="run-next">${R.i + 1 >= R.list.length ? tx('Auswertung', 'Results') : tx('Weiter', 'Next')} →</button>`;
 card.querySelector('[data-act=run-next]').focus({ preventScroll: true });
 checkBadges();
}
function nextRun() { const R = RUN; if (!R || R.over) return; R.i++; R.answered = false; R.opts = null; if (R.mode !== 'blitz' && R.i >= R.list.length) finishRun(); else render(true); }
function finishRun() {
 const R = RUN; R.over = true; comboFrost(false);
 if (R.mode === 'blitz') { S.best.blitz = Math.max(S.best.blitz || 0, R.score); qinc('blitz'); }
 qinc('game');
 if (isGP(R.mode)) { R.used = Math.min((R.mode === 'gp2' ? GP2MIN : GPMIN) * 60000, Date.now() - R.start); R.list.slice(R.i).forEach(q => { if (!R.wrong.includes(q)) R.wrong.push(q); }); R.pts = Math.round(R.score / R.list.length * 100); if (R.mode === 'gp2') S.gp2Res = [{ d: today(), pts: R.pts }, ...(S.gp2Res || [])].slice(0, 10); else S.gpRes = [{ d: today(), pts: R.pts, sc: gpScope() }, ...(S.gpRes || [])].slice(0, 10); R.xp = R.score * 5 + (R.pts >= 50 ? 50 : 0); addXP(R.xp); qinc('gp'); }
 if (R.mode === 'mix' && S.mix !== today()) { S.mix = today(); R.xp += 50; addXP(50); qcheck(); }
 save(); checkBadges(); if (isGP(R.mode) ? R.pts >= 50 : R.score >= (R.mode === 'blitz' ? 10 : 8)) confetti(); render(true);
}
function runEnd() {
 if (isGP(RUN.mode)) return gpEnd();
 const R = RUN, tot = R.mode === 'blitz' ? R.i + (R.answered ? 1 : 0) : R.list.length;
 return `<div class="endcard pop"><span class="medal big" aria-hidden="true">${R.score >= tot * .8 ? '🏆' : R.score >= tot * .5 ? '⭐' : '💪'}</span><p class="big">${R.score} / ${tot} ${tx('richtig', 'correct')}</p><p>+${R.xp} XP · ${tx('beste Combo', 'best combo')} ${R.maxCombo}${R.mode === 'blitz' ? ` · ${tx('Bestwert', 'Best')} ${S.best.blitz}` : ''}</p>
 <div class="row center"><button class="btn pri" data-act="run-again">${tx('Nochmal', 'Again')}</button><a class="btn" href="${R.n ? `#lf-${R.n}` : '#spiele'}">${tx('Zurück', 'Back')}</a></div></div>
 ${R.wrong.length ? `<h2 class="sec">${tx('Das solltest du wiederholen', 'Review these')}</h2>${R.wrong.map(q => `<div class="qcard"><span class="lfbadge">${lfLab(q.lf)}</span><p class="qq">${esc(L(q.q))}</p><p class="okt"><b>${esc(L(q.opts.find(o => o.ok).t))}</b></p><p class="muted">${esc(L(q.why))}</p>${srcChips(q.src)}</div>`).join('')}` : ''}`;
}
function startTimer() {
 const id = setInterval(() => { const R = RUN; if (!R || R.mode !== 'blitz' || R.over) { clearInterval(id); return; } const left = Math.max(0, R.end - Date.now()); const s = $('#tsec'), f = $('#tfg'); if (s) s.textContent = Math.ceil(left / 1000); if (f) f.style.strokeDashoffset = 100 - left / 600; if (left <= 0) { clearInterval(id); finishRun(); } }, 200);
 timers.push(id);
}

/* Wahr oder falsch */
let TF = null;
function newTF(n) { TF = { n, list: shuffle(n ? byLf(n) : POOL), i: 0, score: 0, lives: 3, card: null, over: false }; nextTF(); }
function nextTF() { const q = TF.list[TF.i++ % TF.list.length], truth = Math.random() < .5, opt = truth ? q.opts.find(o => o.ok) : pick(q.opts.filter(o => !o.ok)); TF.card = { q, opt, truth }; }
function vTF() {
 if (TF.over) return `<div class="endcard pop"><span class="medal big" aria-hidden="true">👍</span><p class="big">${TF.score} ${tx('richtig', 'correct')}</p><p>${tx('Bestwert', 'Best')}: ${S.best.tf || 0}</p><div class="row center"><button class="btn pri" data-act="tf-again">${tx('Nochmal', 'Again')}</button><a class="btn" href="#spiele">${tx('Zurück', 'Back')}</a></div></div>`;
 const c = TF.card;
 return `<div class="tfbar"><span>${'❤️'.repeat(TF.lives)}${'🤍'.repeat(3 - TF.lives)}</span><span>${tx('Punkte', 'Score')} <b>${TF.score}</b></span></div>
 <div class="tfstage"><div class="tfcard" id="tfcard" tabindex="0"><span class="lfbadge">${lfLab(c.q.lf)}</span><p class="qq">${esc(L(c.q.q))}</p><p class="tfans">→ ${esc(L(c.opt.t))}</p><p class="muted small">${tx('Stimmt diese Antwort?', 'Is this answer right?')}</p></div></div>
 <div class="tfbtns"><button class="btn tfno" data-tf="0">✗ ${tx('Falsch', 'False')}</button><button class="btn tfyes" data-tf="1">✓ ${tx('Wahr', 'True')}</button></div><div class="fb" id="tffb" aria-live="polite"></div>
 <p class="muted small center">${tx('Tipp: Karte nach rechts (wahr) oder links (falsch) wischen, oder Pfeiltasten.', 'Tip: swipe right (true) or left (false), or use arrow keys.')}</p>`;
}
function answerTF(yes) {
 if (!TF || TF.over || TF.busy) return; TF.busy = true;
 const c = TF.card, ok = yes === c.truth, card = $('#tfcard');
 markAnswer(c.q, ok && c.truth); fx(ok, card);
 if (ok) { TF.score++; addXP(5, card); } else TF.lives--;
 card.classList.add(yes ? 'fly-r' : 'fly-l', ok ? 'good' : 'bad');
 $('#tffb').innerHTML = `<p class="${ok ? 'okt' : 'not'}"><b>${ok ? tx('Richtig!', 'Correct!') : tx('Falsch!', 'Wrong!')}</b> ${c.truth ? tx('Die Antwort stimmt.', 'The answer is right.') : tx(`Richtig wäre: ${L(c.q.opts.find(o => o.ok).t)}`, `Correct: ${L(c.q.opts.find(o => o.ok).t)}`)}</p>`;
 setTimeout(() => { TF.busy = false; if (TF.lives <= 0) { TF.over = true; S.best.tf = Math.max(S.best.tf || 0, TF.score); qinc('game'); save(); checkBadges(); if (TF.score >= 10) confetti(); } else nextTF(); render(true); }, ok ? 650 : 1500);
}
function bindSwipe() {
 const el = $('#tfcard'); if (!el) return;
 let x0 = null, dx = 0;
 el.addEventListener('pointerdown', e => { x0 = e.clientX; el.setPointerCapture(e.pointerId); el.classList.add('drag'); });
 el.addEventListener('pointermove', e => { if (x0 === null) return; dx = e.clientX - x0; el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; el.dataset.lean = dx > 40 ? 'r' : dx < -40 ? 'l' : ''; });
 const up = () => { if (x0 === null) return; el.classList.remove('drag'); x0 = null; if (Math.abs(dx) > 90) { el.style.transform = ''; answerTF(dx > 0); } else el.style.transform = ''; el.dataset.lean = ''; dx = 0; };
 el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}

/* Memory */
let MEM = null;
function newMem(n) {
 let pool = TERMS.filter(t => !n || t.lf === n); if (pool.length < 3) pool = TERMS;
 const pairs = shuffle(pool).slice(0, 6);
 MEM = { n, cards: shuffle(pairs.flatMap((t, i) => [{ p: i, k: 't', txt: t.k[S.lang === 'de' ? 0 : Math.min(1, t.k.length - 1)] }, { p: i, k: 'd', txt: L(t.s) }])), open: [], found: {}, moves: 0, pairs, start: Date.now() };
}
function vMem() {
 const M = MEM, done = Object.keys(M.found).length === M.pairs.length;
 return `<div class="tfbar"><span>${tx('Züge', 'Moves')} <b>${M.moves}</b></span><span>${tx('Paare', 'Pairs')} <b>${Object.keys(M.found).length}/${M.pairs.length}</b></span></div>
 <div class="memgrid">${M.cards.map((c, i) => { const up = M.open.includes(i) || M.found[c.p]; return `<button class="mcard ${up ? 'up' : ''} ${M.found[c.p] ? 'found' : ''} k-${c.k}" data-mem="${i}" ${M.found[c.p] ? 'disabled' : ''} aria-label="${up ? esc(c.txt) : tx('Verdeckte Karte', 'Hidden card')}"><span class="mf front">❄</span><span class="mf back">${esc(c.txt)}</span></button>`; }).join('')}</div>
 ${done ? `<div class="endcard pop"><span class="medal big" aria-hidden="true">🧠</span><p class="big">${tx('Geschafft!', 'Done!')} ${M.moves} ${tx('Züge', 'moves')}</p><div class="row center"><button class="btn pri" data-act="mem-again">${tx('Neue Runde', 'New round')}</button></div></div>
 <h2 class="sec">${tx('Die Begriffe', 'The terms')}</h2><div class="cards">${M.pairs.map(t => `<article class="term"><span class="lfbadge">LF ${t.lf}</span><h3>${esc(t.k[0])}</h3><p>${esc(L(t.s))}</p>${srcChips(t.src)}</article>`).join('')}</div>` : ''}`;
}
function flipMem(i) {
 const M = MEM; if (M.open.length >= 2 || M.open.includes(i) || M.found[M.cards[i].p]) return;
 M.open.push(i); render(true);
 if (M.open.length === 2) {
  M.moves++; const [a, b] = M.open.map(k => M.cards[k]);
  setTimeout(() => { if (a.p === b.p) { M.found[a.p] = 1; addXP(8); if (Object.keys(M.found).length === M.pairs.length) { S.best.mem = Math.min(S.best.mem || 999, M.moves); qinc('game'); save(); checkBadges(); confetti(); } } M.open = []; render(true); }, a.p === b.p ? 450 : 1100);
 }
}

/* Rechentrainer */
let CALC = null;
const CCAT = { all: ['Alle', 'All'], unit: ['Einheiten umrechnen', 'Unit conversion'], umst: ['Formel umstellen', 'Rearranged formula'], multi: ['Mehrschritt', 'Multi-step'], basic: ['Grundformeln', 'Basic formulas'] };
const catOf = g => { try { return g.gen().cat || 'basic'; } catch (e) { return 'basic'; } };
KC.CALC.forEach(g => g.cat = catOf(g));
function newCalc(n, cat) { cat = cat || 'all'; let gens = KC.CALC.filter(c => (!n || c.lf === n) && (cat === 'all' || c.cat === cat)); if (!gens.length) gens = KC.CALC.filter(c => cat === 'all' || c.cat === cat); CALC = { n, cat, gens: gens.length ? gens : KC.CALC, streak: 0, cur: null, state: 'ask' }; nextCalc(); }
function nextCalc() { const g = pick(CALC.gens); CALC.cur = Object.assign({ src: g.src, lf: g.lf }, g.gen()); CALC.state = 'ask'; }
function vCalc() {
 const c = CALC.cur;
 return `<div class="ccats">${Object.entries(CCAT).map(([k, v]) => `<button class="chipbtn ${CALC.cat === k ? 'sel' : ''}" data-ccat="${k}">${v[S.lang === 'de' ? 0 : 1]} <small>${k === 'all' ? KC.CALC.length : KC.CALC.filter(c => c.cat === k).length}</small></button>`).join('')}</div><div class="tfbar"><span>${tx('Serie', 'Streak')} <b>${CALC.streak}</b> 🔥</span><span>${tx('Bestwert', 'Best')} <b>${S.best.calc || 0}</b></span></div>
 <div class="qcard big-q slide-in calc-card"><span class="lfbadge">LF ${c.lf}</span><p class="qq">${esc(S.lang === 'de' ? L(c.q).replace(/(\d)\.(\d)/g, '$1,$2') : L(c.q))}</p>
 <form id="calcf" class="calcrow"><label class="sr" for="cin">${tx('Ergebnis', 'Result')}</label><input id="cin" inputmode="decimal" autocomplete="off" placeholder="${tx('Ergebnis', 'Result')}" ${CALC.state !== 'ask' ? 'disabled' : ''}><span class="unit">${esc(c.u)}</span><button class="btn pri" type="submit" ${CALC.state !== 'ask' ? 'disabled' : ''}>${tx('Prüfen', 'Check')}</button></form>
 <div class="fb" id="cfb" aria-live="polite">${CALC.state !== 'ask' ? calcFb() : ''}</div>
 <p class="muted small">${tx('Runde auf', 'Round to')} ${c.d} ${tx('Nachkommastellen; kleine Rundungsabweichungen zählen als richtig.', 'decimals; small rounding differences count as correct.')}</p></div>`;
}
function calcFb() { const c = CALC.cur, ok = CALC.state === 'ok'; return `<p class="${ok ? 'okt' : 'not'}"><b>${ok ? tx('Richtig!', 'Correct!') : tx('Noch nicht.', 'Not yet.')}</b> ${tx('Lösung', 'Solution')}: ${esc(L(c.how))} = <b>${num(c.a, c.d)} ${esc(c.u)}</b></p>${srcChips(c.src)}<button class="btn pri" data-act="calc-next">${tx('Nächste Aufgabe', 'Next task')} →</button>`; }
function checkCalc() {
 const raw = String($('#cin').value).trim().replace(/\s/g, '').replace(',', '.'); if (!raw) return;
 const v = parseFloat(raw), c = CALC.cur, tol = Math.max(Math.abs(c.a) * 0.01, 0.5 * Math.pow(10, -c.d));
 const ok = Math.abs(v - c.a) <= tol;
 CALC.state = ok ? 'ok' : 'no';
 if (ok) { CALC.streak++; S.ok++; S.best.calc = Math.max(S.best.calc || 0, CALC.streak); fx(true, $('#cin')); addXP(15, $('#cin')); qinc('calc'); qinc('ok'); } else { fx(false, $('#cin')); CALC.streak = 0; }
 S.ans++; S.seen[c.lf] = 1; save(); checkBadges(); render(true);
 const b = view.querySelector('[data-act=calc-next]'); if (b) b.focus({ preventScroll: true });
 if (!ok) view.querySelector('.calc-card').classList.add('shake');
}

/* Sortieren */
let SORT = null;
function newSort(k) { const set = KC.SORTS[k] || KC.SORTS[0]; SORT = { k: KC.SORTS.indexOf(set), set, items: shuffle(set.items.map((it, i) => ({ i, c: it[0], t: [it[1], it[2]] }))), placed: {}, sel: null, mist: 0, msg: '' }; }
function vSort() {
 const s = SORT, set = s.set, left = s.items.filter(it => !(it.i in s.placed)), done = !left.length;
 return `<p class="lead">${esc(L(set.title))} ${set.own ? `<span class="tag own">${tx('Beispiele selbst formuliert', 'Own example wording')}</span>` : ''}</p>
 <label class="lfsel">${tx('Spiel wählen', 'Choose set')} <select data-sortsel="1">${KC.SORTS.map((x, i) => `<option value="${i}" ${i === s.k ? 'selected' : ''}>LF ${x.lf}: ${esc(L(x.title))}</option>`).join('')}</select></label>
 ${done ? '' : `<p class="muted">${s.sel === null ? tx('1. Tippe auf eine Karte.', '1. Tap a card.') : tx('2. Tippe jetzt auf die passende Gruppe.', '2. Now tap the matching group.')}</p><div class="pool">${left.map(it => `<button class="chipbtn ${s.sel === it.i ? 'sel' : ''}" data-sorti="${it.i}">${esc(it.t[S.lang === 'de' ? 0 : 1])}</button>`).join('')}</div>`}
 <div class="buckets c${set.cats.length}">${set.cats.map((c, ci) => `<button class="bucket" data-sortc="${ci}" ${s.sel === null ? 'aria-disabled="true"' : ''}><b>${esc(L(c))}</b><span class="bitems">${s.items.filter(it => s.placed[it.i] === ci).map(it => `<span class="bi pop">${esc(it.t[S.lang === 'de' ? 0 : 1])}</span>`).join('')}</span></button>`).join('')}</div>
 <div class="fb" aria-live="polite">${s.msg}</div>
 ${done ? `<div class="endcard pop"><span class="medal big" aria-hidden="true">🗂️</span><p class="big">${tx('Alles einsortiert!', 'All sorted!')} ${s.mist ? tx(`${s.mist} Fehlversuche`, `${s.mist} wrong tries`) : tx('Ohne Fehler!', 'No mistakes!')}</p><div class="row center"><button class="btn pri" data-act="sort-again">${tx('Nochmal', 'Again')}</button><button class="btn" data-act="sort-next">${tx('Nächstes Set', 'Next set')}</button></div></div>` : ''}
 ${srcChips(set.src)}`;
}
function placeSort(ci) {
 const s = SORT; if (s.sel === null) return;
 const it = s.items.find(x => x.i === s.sel);
 if (it.c === ci) { s.placed[it.i] = ci; s.msg = `<p class="okt"><b>${tx('Passt!', 'Correct!')}</b></p>`; addXP(5); }
 else { s.mist++; s.msg = `<p class="not"><b>${tx('Passt nicht.', 'Not quite.')}</b> „${esc(it.t[S.lang === 'de' ? 0 : 1])}“ ${tx('gehört nicht zu', 'does not belong to')} „${esc(L(s.set.cats[ci]))}“.</p>`; }
 s.sel = null;
 if (s.items.every(x => x.i in s.placed)) { if (!s.mist) { S.best.sortPerfect = 1; } S.seen[s.set.lf] = 1; qinc('game'); save(); checkBadges(); confetti(); }
 render(true);
}

/* Kältekreislauf bauen */
let G;
const newCycle = () => { G = { order: [], deck: shuffle(['comp', 'cond', 'exp', 'evap']), mist: 0, msg: null, won: false }; };
newCycle();
const succ = id => KC.PARTS[(KC.PARTS.findIndex(p => p.id === id) + 1) % 4].id;
function vCycle() {
 const order = [0, 1, 2, 3].map(k => G.order[k] || null);
 return `<p class="lead">${tx('Wähle die Bauteile in der Reihenfolge, in der das Kältemittel durch sie strömt. Du darfst mit jedem Bauteil beginnen – der Kreislauf hat keinen Anfang.', 'Pick the parts in the order the refrigerant flows through them. Start anywhere – the cycle has no beginning.')}</p>
 <div class="gboard">${cycleSVG({ id: 'g', order, labels: true, sides: G.won })}</div>${G.won ? legend() : ''}
 <div class="gmsg ${G.msg ? G.msg.k : ''}" aria-live="polite">${G.msg ? G.msg.h : `<p>${tx('Welches Bauteil kommt als Nächstes?', 'Which part comes next?')}</p>`}</div>
 ${G.won ? `<div class="endcard pop"><span class="medal big" aria-hidden="true">🔄</span><p class="big">${tx('Kreislauf geschlossen!', 'Cycle closed!')}</p><p>${G.mist ? tx(`${G.mist} Fehlversuche`, `${G.mist} wrong tries`) : tx('Ohne Fehler – stark!', 'No mistakes – great!')}</p><button class="btn pri" data-act="g-again">${tx('Nochmal', 'Again')}</button></div>` :
 `<div class="tiles">${G.deck.filter(id => !G.order.includes(id)).map(id => `<button class="tile t-${id}" data-g="${id}"><svg viewBox="-45 -32 90 64" width="64" height="46" aria-hidden="true">${symbol(id, 0, 0).replace(' tabindex="0" role="button"', '')}</svg><span>${esc(partName(id))}</span></button>`).join('')}</div>`}
 ${srcChips(['dfh', 'ubf'])}`;
}
function playCycle(id) {
 const p = KC.PARTS.find(x => x.id === id);
 if (!G.order.length) { G.order.push(id); G.msg = { k: 'ok', h: `<p><b>${tx('Startpunkt:', 'Start:')}</b> ${esc(L(p.name))} – ${esc(L(p.does))}</p>` }; addXP(5); }
 else { const prev = G.order[G.order.length - 1];
  if (succ(prev) === id) { G.order.push(id); addXP(5); G.msg = { k: 'ok', h: `<p><b>${tx('Richtig:', 'Correct:')}</b> ${esc(L(p.name))} ${esc(L(p.does))}</p>` };
   if (G.order.length === 4) { G.won = true; S.game.wins++; if (S.game.best === null || G.mist < S.game.best) S.game.best = G.mist; if (!G.mist) S.game.perfect++; S.seen[1] = 1; qinc('game'); addXP(20); save(); checkBadges(); confetti(); } }
  else { G.mist++; G.msg = { k: 'no', h: `<p><b>${tx('Passt noch nicht.', 'Not yet.')}</b> ${esc(L(KC.NEED[prev]))} ${esc(L(KC.ROLE[id]))}</p>` }; }
 }
 render(true);
}

function vGame(R) {
 const g = R.g, n = R.n;
 if (g === 'fehler' && !RUN && !wrongList().length) return gameHead(g, 0) + `<div class="endcard"><span class="medal big" aria-hidden="true">🧰</span><p class="big">${tx('Deine Fehlerkiste ist leer.', 'Your mistake box is empty.')}</p><p class="muted">${tx('Falsch beantwortete Fragen landen automatisch hier, bis du sie richtig hast.', 'Wrongly answered questions land here until you get them right.')}</p><a class="btn pri" href="#gp1">${tx('Zur Prüfungsseite', 'To the exam page')}</a></div>`;
 if (g === 'fach') { if (!FACH) newFach(); return gameHead(g, 0) + vFach(); }
 if (g === 'ueben' || g === 'blitz' || g === 'mix' || g === 'gp' || g === 'fehler' || g === 'wiso' || g === 'umst' || g === 'kartei' || g === 'gp2' || g === 'frei') { const z = ['mix', 'gp', 'fehler', 'wiso', 'umst', 'kartei', 'gp2'].includes(g); if (!RUN || RUN.mode !== g || RUN.n !== (z ? 0 : n)) startRun(g, z ? 0 : n); return gameHead(g, n, g === 'blitz' ? lfFilter('blitz', n) : '') + (g === 'kartei' && RUN.i === 0 && !RUN.answered ? karteiHead() : '') + (g === 'gp2' && RUN.i === 0 && !RUN.answered ? gp2Head() : '') + vRun(); }
 if (g === 'wf') { if (!TF || TF.n !== n) newTF(n); return gameHead(g, n, lfFilter('wf', n)) + vTF(); }
 if (g === 'memory') { if (!MEM || MEM.n !== n) newMem(n); return gameHead(g, n, lfFilter('memory', n)) + vMem(); }
 if (g === 'rechnen') { if (!CALC || CALC.n !== n) newCalc(n); return gameHead(g, n, lfFilter('rechnen', n)) + vCalc(); }
 if (g === 'sortieren') { if (!SORT || SORT.k !== n) newSort(n); return gameHead(g, 0) + vSort(); }
 if (g === 'kreislauf') return gameHead(g, 0) + vCycle();
 if (g === 'duell') return gameHead(g, 0) + vDuel();
 if (g === 'lgph') return gameHead(g, 0) + vLg();
 if (g === 'ptemp') return gameHead(g, 0) + vPT();
 if (g === 'verdichter') return gameHead(g, 0) + vComp();
 if (g === 'einheiten') return gameHead(g, 0) + vUnits();
 if (g === 'schalt') { if (!SP) newSchalt('live'); return gameHead(g, 0) + vSchalt(); }
 if (g === 'symbol') { if (!SY) newSym(); return gameHead(g, 0) + vSym(); }
 if (g === 'diag') { if (!DG) newDiag(); return gameHead(g, 0) + vDiag(); }
 if (g === 'ablauf') { if (!AB || AB.k !== n) newAbl(n); return gameHead(g, 0) + vAbl(); }
 if (g === 'plan') { if (!PL || PL.k !== n) newPlan(n); return gameHead(g, 0) + vPlan(); }
 const chk = () => { if (!GAMES.find(x => x.id === g) && !/^#duell-/.test(location.hash)) location.hash = 'spiele'; }; if (document.readyState === 'complete') chk(); else addEventListener('load', chk, { once: true }); return '';
}


/* ---------- Praxis: Fehlersuch-Simulator, Arbeitsablauf, Arbeitsplanung ---------- */
const LVL = { lo: ['niedrig', 'low', -55], ok: ['normal', 'normal', 0], hi: ['hoch', 'high', 55] };
const lvl = v => tx(LVL[v][0], LVL[v][1]);
function gauge(lab, v, hunt) {
 const a = LVL[v][2];
 return `<figure class="gauge g-${v}"><svg viewBox="0 0 100 64" aria-hidden="true"><path d="M10 56a40 40 0 0 1 80 0" class="garc"/><path d="M10 56a40 40 0 0 1 22-35.7" class="gz lo"/><path d="M68 20.3A40 40 0 0 1 90 56" class="gz hi"/><g class="ndl ${hunt ? 'hunt' : ''}" style="--a:${a}deg"><line x1="50" y1="56" x2="50" y2="22"/><circle cx="50" cy="56" r="5"/></g></svg><figcaption><b>${lab}</b> ${lvl(v)}</figcaption></figure>`;
}
let DG = null;
function newDiag() {
 const last = DG && DG.c.id, pool = KC.SIM.filter(c => c.id !== last), c = pick(pool);
 DG = { c, rev: {}, wrong: {}, solved: false, mist: 0, opts: shuffle([c.id, ...shuffle(Object.keys(KC.DIAG).filter(k => k !== c.id)).slice(0, 3)]) };
}
function vDiag() {
 const D = DG, c = D.c, nrev = Object.keys(D.rev).length;
 return `<p class="lead">${tx('Ein Kunde ruft an. Lies die Manometer, miss gezielt nach und stelle die Diagnose. Je weniger Messungen du brauchst, desto mehr XP.', 'A customer calls. Read the gauges, take targeted measurements and make the diagnosis. The fewer measurements you need, the more XP.')}</p>
 <div class="dgcall slide-in"><span aria-hidden="true">📞</span><p>„${esc(L(c.call))}“</p></div>
 <div class="gauges">${gauge(tx('Saugdruck', 'Suction'), c.lp, c.id === 'txv')}${gauge(tx('Hochdruck', 'High pressure'), c.hp)}</div>
 <h2 class="sec">${tx('Messen und prüfen', 'Measure and check')} <span class="muted small">${nrev}/${KC.MEAS.length}</span></h2>
 <div class="meas">${KC.MEAS.map(([k, i, n]) => { const r = D.rev[k] || D.solved, v = c.meas[k]; return `<button class="mbtn ${r ? `open v-${v.v}` : ''}" data-dgm="${k}" ${r ? 'aria-disabled="true"' : ''}><span class="mi" aria-hidden="true">${i}</span><b>${esc(L(n))}</b>${r ? `<span class="mv">${v.v !== 'ok' ? `<i>${v.v === 'hi' ? '▲' : '▼'}</i> ` : '✓ '}${esc(L(v.t))}</span>` : `<span class="mv muted">${tx('tippen zum Messen', 'tap to measure')}</span>`}</button>`; }).join('')}</div>
 <h2 class="sec">${tx('Deine Diagnose', 'Your diagnosis')}</h2>
 <div class="opts dgopts">${D.opts.map(k => `<button class="opt ${D.solved && k === c.id ? 'ok' : ''} ${D.wrong[k] ? 'no' : ''}" data-dgd="${k}" ${D.solved || D.wrong[k] ? 'disabled' : ''}>${esc(L(KC.DIAG[k]))}</button>`).join('')}</div>
 <div class="gmsg ${D.solved ? 'ok' : D.mist ? 'no' : ''}" aria-live="polite">${D.solved ? `<p><b>${tx('Richtig diagnostiziert!', 'Correct diagnosis!')}</b> ${esc(L(c.why))}</p><p><b>${tx('Abhilfe:', 'Remedy:')}</b> ${esc(L(c.fix))}</p>${srcChips(c.src)}<button class="btn pri" data-act="dg-next">${tx('Nächster Fall', 'Next case')} →</button>` : D.mist ? `<p>${tx('Passt nicht zu allen Werten. Miss noch etwas nach.', 'That does not fit all readings. Take another measurement.')}</p>` : `<p class="muted">${tx('Tipp: Erst Manometer lesen, dann zwei, drei gezielte Messungen.', 'Tip: read the gauges first, then two or three targeted measurements.')}</p>`}</div>
 <p class="note">${tx('Eigener Übungsfall: Die Messwerte sind schematisch (niedrig/normal/hoch). Ursachen, Prüfungen und Abhilfe stammen aus den Quellen.', 'Own practice case: readings are schematic (low/normal/high). Causes, checks and remedies come from the sources.')} ${S.best.diag ? `🏅 ${S.best.diag} ${tx(S.best.diag === 1 ? 'Fall gelöst' : 'Fälle gelöst', S.best.diag === 1 ? 'case solved' : 'cases solved')}` : ''}</p>`;
}
function diagPick(k, el) {
 const D = DG; if (D.solved || D.wrong[k]) return;
 if (k === D.c.id) {
  D.solved = true; const xp = Math.max(10, 40 - 4 * Math.max(0, Object.keys(D.rev).length - 2) - 10 * D.mist);
  S.best.diag = (S.best.diag || 0) + 1; save(); fx(true, el); addXP(xp, el); qinc('game'); if (!D.mist) frost(.5); checkBadges();
 } else { D.wrong[k] = 1; D.mist++; fx(false, el); }
 render(true);
}
let AB = null;
function newAbl(k) { const s = KC.SEQ[k] || KC.SEQ[0]; AB = { k: KC.SEQ.indexOf(s), s, order: [], deck: shuffle(s.steps.map((_, i) => i)), mist: 0, msg: null, won: false }; }
function vAbl() {
 const A = AB, s = A.s;
 return `<div class="chipsrow">${KC.SEQ.map((x, i) => `<a class="chip2 ${i === A.k ? 'on' : ''}" href="#spiel-ablauf-${i}">${esc(L(x.t))}</a>`).join('')}</div>
 <p class="lead">${tx('Tippe die Arbeitsschritte in der richtigen Reihenfolge an.', 'Tap the work steps in the right order.')}</p>
 <ol class="ablist">${A.order.map((i, n) => `<li class="${n === A.order.length - 1 && !A.won ? 'pop' : ''}"><span>${n + 1}</span>${esc(L(s.steps[i]))}</li>`).join('')}${A.won ? '' : `<li class="ghost"><span>${A.order.length + 1}</span>?</li>`}</ol>
 <div class="gmsg ${A.msg ? A.msg.k : ''}" aria-live="polite">${A.msg ? A.msg.h : `<p class="muted">${esc(L(s.t))}: ${s.steps.length} ${tx('Schritte', 'steps')}</p>`}</div>
 ${A.won ? `<div class="endcard pop"><span class="medal big" aria-hidden="true">🪜</span><p class="big">${tx('Ablauf sitzt!', 'Sequence mastered!')}</p><p>${A.mist ? tx(`${A.mist} Fehlversuche`, `${A.mist} wrong tries`) : tx('Ohne Fehler!', 'No mistakes!')}</p><p class="muted">${esc(L(s.note))}</p>${srcChips(s.src)}<div class="row center"><button class="btn pri" data-act="ab-again">${tx('Nochmal', 'Again')}</button><a class="btn" href="#spiel-ablauf-${(A.k + 1) % KC.SEQ.length}">${tx('Nächster Ablauf', 'Next sequence')} →</a></div></div>`
 : `<div class="abtiles">${A.deck.filter(i => !A.order.includes(i)).map(i => `<button class="abtile" data-ab="${i}">${esc(L(s.steps[i]))}</button>`).join('')}</div>`}`;
}
function ablTap(i, el) {
 const A = AB; if (A.won) return;
 if (i === A.order.length) { A.order.push(i); A.msg = null; tone('ok'); buzz(10); if (A.order.length === A.s.steps.length) { A.won = true; const xp = Math.max(5, 30 - 5 * A.mist); addXP(xp, el); qinc('game'); S.best.abl = (S.best.abl || 0) + 1; save(); if (!A.mist) confetti(); else frost(.4); checkBadges(); } }
 else { A.mist++; fx(false, el); A.msg = { k: 'no', h: `<p><b>${tx('Noch nicht.', 'Not yet.')}</b> ${i < A.order.length ? '' : tx('Davor fehlt noch ein Schritt.', 'Another step comes before this one.')}</p>` }; }
 render(true);
}
let PL = null;
function newPlan(k) { const p = KC.PLAN[k] || KC.PLAN[0]; PL = { k: KC.PLAN.indexOf(p), p, sel: {}, done: false, opts: shuffle([...p.need, ...p.no]) }; }
function vPlan() {
 const P = PL, p = P.p, ok = P.done && p.need.every(t => P.sel[t]) && !p.no.some(t => P.sel[t]);
 return `<div class="chipsrow">${KC.PLAN.map((x, i) => `<a class="chip2 ${i === P.k ? 'on' : ''}" href="#spiel-plan-${i}">${esc(L(x.t))}</a>`).join('')}</div>
 <div class="dgcall"><span aria-hidden="true">📋</span><p><b>${tx('Auftrag', 'Job')}:</b> ${esc(L(p.t))}<br><span class="muted small">${tx('Was packst du ein? Wähle alles, was du für genau diesen Arbeitsschritt brauchst.', 'What do you pack? Pick everything you need for exactly this job.')}</span></p></div>
 <div class="toolgrid">${P.opts.map(t => { const need = p.need.includes(t), s = P.sel[t]; const st = P.done ? (need && s ? 'ok' : need ? 'miss' : s ? 'extra' : 'off') : s ? 'sel' : ''; return `<button class="toolc ${st}" data-pt="${t}" aria-pressed="${!!s}" ${P.done ? 'disabled' : ''}>${esc(L(KC.TOOLS[t]))}${P.done && st === 'miss' ? ` <i>${tx('fehlt', 'missing')}</i>` : P.done && st === 'extra' ? ` <i>${tx('nicht nötig', 'not needed')}</i>` : ''}</button>`; }).join('')}</div>
 ${P.done ? `<div class="gmsg ${ok ? 'ok' : 'no'}" aria-live="polite"><p><b>${ok ? tx('Perfekt gepackt!', 'Perfectly packed!') : tx('Fast – schau dir die markierten Teile an.', 'Almost – look at the marked items.')}</b> ${esc(L(p.note))}</p>${srcChips(p.src)}<div class="row center"><button class="btn" data-act="pl-again">${tx('Nochmal', 'Again')}</button><a class="btn pri" href="#spiel-plan-${(P.k + 1) % KC.PLAN.length}">${tx('Nächster Auftrag', 'Next job')} →</a></div></div>` : `<button class="btn pri big-btn" data-act="pl-check" ${Object.values(P.sel).some(Boolean) ? '' : 'disabled'}>${tx('Prüfen', 'Check')}</button>`}`;
}
function planCheck(el) {
 const P = PL, p = P.p; P.done = true;
 const ok = p.need.every(t => P.sel[t]) && !p.no.some(t => P.sel[t]);
 fx(ok, el); addXP(ok ? 25 : 5, el); qinc('game'); if (ok) { S.best.plan = (S.best.plan || 0) + 1; save(); frost(.4); checkBadges(); }
 render(true);
}

/* ---------- Schaltplan-Trainer: Selbsthaltung live + Fehlersuche ---------- */
const SFAULT = {
 hk: d2(`Hilfskontakt K1 13-14 fehlt (nicht angeschlossen)`, `Auxiliary contact K1 13-14 missing (not wired)`, `Ohne den parallelen Schließer gibt es keine Selbsthaltung: K1 zieht nur an, solange S2 gedrückt ist – das ist Tippbetrieb.`, `Without the parallel make contact there is no latch: K1 only stays on while S2 is held – that is jog mode.`),
 s1: d2(`Aus-Taster S1 als Schließer statt Öffner angeschlossen`, `OFF button S1 wired as make instead of break contact`, `Der Steuerstromkreis ist im Ruhezustand offen. K1 zieht nur an, wenn S1 und S2 zugleich gedrückt werden, und fällt beim Loslassen von S1 ab.`, `The control circuit is open at rest. K1 only energises if S1 and S2 are pressed together and drops out when S1 is released.`),
 f1: d2(`Steuersicherung F1 defekt`, `Control fuse F1 blown`, `Ohne Spannung im Steuerstromkreis passiert bei keinem Taster etwas.`, `With no voltage in the control circuit, nothing happens with any button.`),
 h1: d2(`Meldeleuchte H1 defekt`, `Indicator lamp H1 faulty`, `Die Selbsthaltung funktioniert – K1 zieht an und hält –, nur die Meldeleuchte bleibt dunkel.`, `The latch works – K1 energises and holds – only the indicator stays dark.`)
};
function d2(a, b, c, e) { return { n: { de: a, en: b }, why: { de: c, en: e } }; }
let SP = null;
function newSchalt(mode) { SP = { mode: mode || 'live', s1: false, s2: false, k: false, fault: mode === 'fehler' ? pick(Object.keys(SFAULT)) : null, tried: {}, solved: false, mist: 0, acts: 0 }; }
function spEval() {
 const P = SP, f = P.fault, fuse = f !== 'f1';
 const s1c = f === 's1' ? P.s1 : !P.s1, hk = f !== 'hk';
 const live1 = fuse, live2 = live1 && s1c;
 const k = live2 && (P.s2 || (P.k && hk));
 P.k = k;
 return { live1, live2, s2b: live2 && P.s2, kb: live2 && k && hk, coil: k, lamp: k && f !== 'h1', kc: k, s1c, hk };
}
function cNO(x, y, closed, live, lab, kont) { /* Schließer: fester Kontakt oben bei y, Drehpunkt unten bei y+34 */
 return `<g class="ct ${live ? 'live' : ''}"><path class="w" d="M${x} ${y - 14}V${y}"/>${kont ? `<path class="w" d="M${x} ${y - 10}a5 5 0 0 1 0 10"/>` : ''}<path class="w" d="M${x} ${y + 34}V${y + 48}"/><line class="blade" x1="${x}" y1="${y + 34}" x2="${x}" y2="${y + 2}" style="transform-origin:${x}px ${y + 34}px;transform:rotate(${closed ? 0 : -28}deg)"/><text x="${x - 30}" y="${y + 22}" class="cl">${lab}</text></g>`;
}
function cNC(x, y, closed, live, lab) {
 return `<g class="ct ${live ? 'live' : ''}"><path class="w" d="M${x} ${y - 14}V${y}H${x + 10}"/><path class="w" d="M${x} ${y + 34}V${y + 48}"/><line class="blade" x1="${x}" y1="${y + 34}" x2="${x}" y2="${y - 2}" style="transform-origin:${x}px ${y + 34}px;transform:rotate(${closed ? 18 : -14}deg)"/><text x="${x - 30}" y="${y + 22}" class="cl">${lab}</text></g>`;
}
function schaltSVG() {
 const e = spEval(), P = SP;
 return `<svg viewBox="0 0 300 380" class="splan" role="img" aria-label="${tx('Stromlaufplan Selbsthaltung', 'Circuit diagram latching')}">
 <path class="w rail live" d="M20 20H280"/><text x="6" y="24" class="cl">L</text><path class="w rail" d="M20 360H280"/><text x="6" y="364" class="cl">N</text>
 <g class="${e.live1 ? 'live' : ''}"><path class="w" d="M100 20V40"/><rect x="91" y="40" width="18" height="36" class="sym"/><path class="w" d="M100 34V82"/><text x="118" y="62" class="cl">F1</text></g>
 ${cNC(100, 96, e.s1c, e.live1, 'S1')}
 <g class="${e.live2 ? 'live' : ''}"><path class="w" d="M100 144V160H60V176M100 160H140V176"/></g>
 ${cNO(60, 190, P.s2, e.live2, 'S2')}
 ${P.fault === 'hk' ? `<g><path class="w" d="M140 160V176" /><text x="128" y="215" class="cl">K1</text><text x="146" y="205" class="cl miss">?</text></g>` : cNO(140, 190, e.kc, e.live2, '', true) + `<text x="150" y="214" class="cl">K1</text><text x="150" y="180" class="cn">13</text><text x="150" y="236" class="cn">14</text>`}
 <g class="${e.s2b || e.kb ? 'live' : ''}"><path class="w" d="M60 238V254H140V238M100 254V272"/></g>
 <g class="coil ${e.coil ? 'on' : ''}"><rect x="82" y="272" width="36" height="26" class="sym"/><text x="124" y="290" class="cl">K1</text><text x="104" y="268" class="cn">A1</text><text x="104" y="312" class="cn">A2</text></g>
 <path class="w ${e.coil ? 'live' : ''}" d="M100 298V360"/>
 <path class="w live" d="M230 20V60"/>${cNO(230, 74, e.kc, true, '', true)}<text x="240" y="98" class="cl">K1</text><text x="240" y="64" class="cn">23</text><text x="240" y="120" class="cn">24</text>
 <g class="lamp ${e.lamp ? 'on' : ''} ${e.kc ? 'live' : ''}"><path class="w" d="M230 122V246"/><circle cx="230" cy="262" r="16" class="sym"/><path class="w" d="M218.7 250.7L241.3 273.3M241.3 250.7L218.7 273.3"/><text x="252" y="266" class="cl">H1</text><path class="w" d="M230 278V360"/></g>
 </svg>`;
}
function vSchalt() {
 const P = SP, f = P.mode === 'fehler', e = spEval();
 return `<div class="seg2"><button class="btn ${!f ? 'pri' : ''}" data-act="sp-live" aria-pressed="${!f}">${tx('Selbsthaltung erleben', 'Explore the latch')}</button><button class="btn ${f ? 'pri' : ''}" data-act="sp-fehler" aria-pressed="${f}">${tx('Fehler finden', 'Find the fault')}</button></div>
 <p class="lead">${f ? tx('In dieser Schaltung steckt ein Fehler. Bediene die Taster, beobachte Schütz und Leuchte – und tippe dann auf den Fehler.', 'This circuit has a fault. Operate the buttons, watch contactor and lamp – then tap the fault.') : tx('Halte S2 (Ein) gedrückt und lass los. Dann S1 (Aus). Strom führende Leitungen leuchten.', 'Hold S2 (ON) and release. Then S1 (OFF). Live conductors light up.')}</p>
 <div class="gboard spwrap">${schaltSVG()}</div>
 <div class="spbtns"><button class="hold on-btn" data-hold="s2">S2 · ${tx('EIN', 'ON')}<span>${tx('gedrückt halten', 'press and hold')}</span></button><button class="hold off-btn" data-hold="s1">S1 · ${tx('AUS', 'OFF')}<span>${tx('gedrückt halten', 'press and hold')}</span></button></div>
 <p class="spstate" id="spstate" aria-live="polite">${spState(e)}</p>
 ${f ? `<h2 class="sec">${tx('Welcher Fehler steckt drin?', 'Which fault is it?')}</h2><div class="opts">${Object.keys(SFAULT).map(k => `<button class="sopt ${P.solved && k === P.fault ? 'ok' : ''} ${P.tried[k] ? 'no' : ''}" data-spf="${k}" ${P.solved || P.tried[k] ? 'disabled' : ''}>${esc(L(SFAULT[k].n))}</button>`).join('')}</div>
 <div class="gmsg ${P.solved ? 'ok' : P.mist ? 'no' : ''}" aria-live="polite">${P.solved ? `<p><b>${tx('Gefunden!', 'Found it!')}</b> ${esc(L(SFAULT[P.fault].why))}</p><button class="btn pri" data-act="sp-next">${tx('Nächster Fehler', 'Next fault')} →</button>` : P.mist ? `<p>${tx('Passt nicht zu dem, was du beobachtest. Probier die Taster noch einmal.', 'That does not match what you observe. Try the buttons again.')}</p>` : `<p class="muted">${tx('Tipp: Teste Ein, Loslassen und Aus nacheinander.', 'Tip: test ON, release and OFF one after the other.')}</p>`}</div>` : `<details class="box"><summary>${tx('So funktioniert die Selbsthaltung', 'How the latch works')}</summary><p>${tx('S2 (Schließer) schaltet die Spule K1 ein. Der Schütz-Schließer K1 13-14 liegt parallel zu S2 und überbrückt ihn – K1 bleibt nach dem Loslassen angezogen. S1 (Öffner) unterbricht den Steuerstromkreis, K1 fällt ab. So verdrahtet ist die Schaltung vorrangig rücksetzend: Drückst du beide, zieht K1 nicht an. Nach Stromausfall bleibt sie aus.', 'S2 (make) energises coil K1. Contactor make contact K1 13-14 is parallel to S2 and bridges it – K1 stays on after release. S1 (break) interrupts the control circuit and K1 drops out. Wired like this the latch is reset-dominant: pressing both keeps K1 off. After a power cut it stays off.')}</p><p>${tx('Bezeichnungen: Spule A1/A2; Hilfskontakte zweistellig – erste Ziffer Ordnungsziffer, zweite Funktionsziffer (3-4 Schließer, 1-2 Öffner). Gezeichnet wird stromlos.', 'Labels: coil A1/A2; auxiliary contacts two digits – first the sequence number, second the function (3-4 make, 1-2 break). Drawn de-energised.')}</p></details>`}
 <p class="note">${tx('Vereinfachte Darstellung (Taster ohne Betätigungszeichen). Fehlerfälle sind eigene Übungsbeispiele.', 'Simplified drawing (buttons without actuator symbol). Fault cases are own practice examples.')}</p>${srcChips(['sth', 'alf', 'szl'])}`;
}
function spState(e) { return e.coil ? `<b class="okt">K1 ${tx('angezogen', 'energised')}</b> · H1 ${e.lamp ? tx('leuchtet', 'on') : tx('aus', 'off')}` : `<b>K1 ${tx('abgefallen', 'de-energised')}</b> · H1 ${tx('aus', 'off')}`; }
function spSet(which, v) {
 if (!SP || SP[which] === v) return; SP[which] = v; SP.acts++;
 const before = SP.k, e = spEval(), w = view.querySelector('.spwrap');
 if (w) { const old = [...w.querySelectorAll('.blade')].map(b => b.style.transform); w.innerHTML = schaltSVG(); if (!reduce()) w.querySelectorAll('.blade').forEach((b, i) => { const t = b.style.transform; if (old[i] && old[i] !== t) { b.style.transition = 'none'; b.style.transform = old[i]; b.getBoundingClientRect(); b.style.transition = ''; b.style.transform = t; } }); } const st = $('#spstate'); if (st) st.innerHTML = spState(e);
 view.querySelectorAll('[data-hold]').forEach(b => b.classList.toggle('down', !!SP[b.dataset.hold]));
 if (e.coil !== before) { tone(e.coil ? 'coin' : 'no'); buzz(e.coil ? 20 : 8); }
}
function spGuess(k, el) {
 const P = SP; if (P.solved || P.tried[k]) return;
 if (k === P.fault) { P.solved = true; fx(true, el); addXP(Math.max(10, 30 - 10 * P.mist), el); qinc('game'); S.best.schalt = (S.best.schalt || 0) + 1; save(); checkBadges(); }
 else { P.tried[k] = 1; P.mist++; fx(false, el); }
 render(true);
}

/* ---------- Symbol-Trainer ---------- */
const symAll = () => [...KC.SYM.map(s => ({ ...s, vb: '0 0 80 80' })), ...KC.PARTS.map(p => ({ id: 'p-' + p.id, n: p.name, h: p.does, src: ['dfh', 'ubf'], vb: '-45 -32 90 64', svg: symbol(p.id, 0, 0).replace(' tabindex="0" role="button"', '').replace('class="part"', '') }))];
const symSVG = (s, big) => `<svg viewBox="${s.vb}" class="symsvg ${big ? 'big' : ''}" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${s.svg}</g></svg>`;
let SY = null;
function newSym() { const all = symAll(); SY = { list: shuffle(all).slice(0, 10), i: 0, score: 0, pick: null, all }; symQ(); }
function symQ() { const Y = SY, c = Y.list[Y.i]; Y.rev = Y.i % 2 === 1; Y.pick = null; Y.opts = shuffle([c, ...shuffle(Y.all.filter(s => s.id !== c.id && L(s.n) !== L(c.n))).slice(0, 3)]); }
function vSym() {
 const Y = SY;
 if (Y.i >= Y.list.length) return `<div class="endcard pop"><span class="medal big" aria-hidden="true">🔣</span><p class="big">${Y.score} / ${Y.list.length} ${tx('erkannt', 'recognised')}</p><div class="row center"><button class="btn pri" data-act="sy-again">${tx('Neue Runde', 'New round')}</button><a class="btn" href="#spiele">${tx('Zurück', 'Back')}</a></div></div>`;
 const c = Y.list[Y.i], done = Y.pick !== null;
 return `<div class="rprog">${bar(Y.i / Y.list.length * 100)}<span class="muted small">${Y.i + 1}/${Y.list.length}</span></div>
 <div class="qcard big-q slide-in">${Y.rev ? `<p class="qq">${tx('Welches Zeichen ist', 'Which symbol is')}: <b>${esc(L(c.n))}</b>?</p><div class="symgrid">${Y.opts.map(o => `<button class="symbtn ${done && o.id === c.id ? 'ok' : ''} ${done && Y.pick === o.id && o.id !== c.id ? 'no' : ''}" data-sy="${o.id}" ${done ? 'disabled' : ''} aria-label="${esc(L(o.n))}">${symSVG(o)}</button>`).join('')}</div>`
 : `<div class="symshow">${symSVG(c, true)}</div><p class="qq">${tx('Was bedeutet dieses Zeichen?', 'What does this symbol mean?')}</p><div class="opts">${Y.opts.map(o => `<button class="sopt ${done && o.id === c.id ? 'ok' : ''} ${done && Y.pick === o.id && o.id !== c.id ? 'no' : ''}" data-sy="${o.id}" ${done ? 'disabled' : ''}>${esc(L(o.n))}</button>`).join('')}</div>`}
 ${done ? `<div class="fb"><p class="${Y.pick === c.id ? 'okt' : 'not'}"><b>${Y.pick === c.id ? tx('Richtig!', 'Correct!') : tx('Das war:', 'That was:')}</b> ${esc(L(c.n))} – ${esc(L(c.h))}</p>${srcChips(c.src)}<button class="btn pri" data-act="sy-next">${tx('Weiter', 'Next')} →</button></div>` : ''}</div>
 <p class="note">${tx('Elektrische Zeichen nach EN 60617, abgeglichen mit den Abbildungen der Wikipedia-Liste; Kältekreis-Zeichen wie im Kältekreislauf der App.', 'Electrical symbols to EN 60617, checked against the pictures in the Wikipedia list; refrigeration symbols as in the app’s cycle.')}</p>`;
}
function symPick(id, el) {
 const Y = SY; if (Y.pick !== null) return; Y.pick = id; const ok = id === Y.list[Y.i].id;
 if (ok) { Y.score++; addXP(5, el); } fx(ok, el);
 if (Y.i + 1 >= Y.list.length) { qinc('game'); S.best.sym = Math.max(S.best.sym || 0, Y.score); save(); if (Y.score >= 9) confetti(); checkBadges(); }
 render(true);
}

/* ---------- Besser lernen: Karteikasten, Lernplan, Statistik, PDF ---------- */
const BOXI = [0, 1, 2, 4, 8, 16];
const dPlus = (iso, n) => { const x = new Date(iso + 'T12:00:00'); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
function srsUpd(id, ok) {
 S.box = S.box || {}; const b = S.box[id] || { b: 0 }, nb = ok ? Math.min(5, (b.b || 0) + 1) : 1;
 S.box[id] = { b: nb, due: dPlus(today(), ok ? BOXI[nb] : 1) };
 S.hist = S.hist || {}; S.hist[today()] = (S.hist[today()] || 0) + 1;
 { const q = POOLID()[id]; if (q) { if (!S.hlf || S.hlf.d !== today()) S.hlf = { d: today(), n: {} }; S.hlf.n[q.lf] = (S.hlf.n[q.lf] || 0) + 1; } }
 const ks = Object.keys(S.hist); if (ks.length > 70) ks.sort().slice(0, ks.length - 70).forEach(k => delete S.hist[k]);
}
const boxCounts = () => { const c = [0, 0, 0, 0, 0, 0], due = []; const t = today(); [...POOL, ...WPOOL].forEach(q => { const b = (S.box || {})[q.id]; if (b) { c[b.b]++; if (b.due <= t) due.push(q); } }); return { c, due }; };
function karteiList() { const { due } = boxCounts(); const list = shuffle(due).slice(0, 15); if (list.length < 10) list.push(...shuffle(POOL.filter(q => !(S.box || {})[q.id])).slice(0, 10 - list.length)); return list.length ? list : shuffle(POOL).slice(0, 10); }
function karteiHead() {
 const { c, due } = boxCounts();
 return `<div class="kbox" aria-label="${tx('Karteikasten', 'Card box')}">${[1, 2, 3, 4, 5].map(i => `<div class="kfach kf${i}"><b>${c[i]}</b><span>${tx('Fach', 'Box')} ${i}</span><small>${BOXI[i]} ${tx(BOXI[i] === 1 ? 'Tag' : 'Tage', BOXI[i] === 1 ? 'day' : 'days')}</small></div>`).join('')}</div>
 <p class="muted small">${tx(`Heute fällig: ${due.length}. Richtig → ein Fach weiter, später wieder dran. Falsch → zurück in Fach 1, morgen wieder.`, `Due today: ${due.length}. Right → next box, back later. Wrong → box 1, again tomorrow.`)}</p>`;
}
let _pid = null; const POOLID = () => _pid || (_pid = Object.fromEntries(POOL.map(q => [q.id, q])));
/* Prüfungs-Countdown mit Tagesplan: täglich die schwächsten Lernfelder, Tagesziel aus offenen Fragen ÷ Resttage (eigene Rechnung der App) */
function examPlan() {
 const ex = (S.exam && S.exam.date) || '2027-04-14', t = today(), days = Math.round((new Date(ex + 'T12:00:00') - new Date(t + 'T12:00:00')) / 864e5);
 const lfs = KC.FIELDS.filter(f => f[0] <= gpScope()).map(f => { const qs = byLf(f[0]), ok = qs.filter(q => S.q[q.id]).length, bad = qs.filter(q => S.wrong[q.id]).length; return { n: f[0], all: qs.length, ok, bad, open: qs.length - ok, p: qs.length ? ok / qs.length : 0, h: f[2] }; });
 const all = lfs.reduce((a, x) => a + x.all, 0), ok = lfs.reduce((a, x) => a + x.ok, 0), open = all - ok;
 const score = x => (1 - x.p) * (0.6 + x.h / 160) + Math.min(x.bad, 20) * 0.02;
 const ranked = [...lfs].sort((a, b) => score(b) - score(a)), dayNo = Math.floor(new Date(t + 'T12:00:00') / 864e5);
 const top = ranked.slice(0, Math.min(4, ranked.length));
 if (!S.focus || S.focus.d !== t || S.focus.sc !== gpScope()) { S.focus = { d: t, sc: gpScope(), a: top[dayNo % top.length].n, b: top[(dayNo + 1) % top.length].n }; save(); }
 const f1 = lfs.find(x => x.n === S.focus.a) || top[0], f2 = lfs.find(x => x.n === S.focus.b) || top[1];
 const goal = days > 0 ? Math.min(40, Math.max(10, Math.ceil(open * 1.3 / Math.max(1, days)))) : 10, did = (S.hist || {})[t] || 0;
 const hl = S.hlf && S.hlf.d === t ? S.hlf.n : {}, { due } = boxCounts(), final = days <= 21;
 const tasks = [
  { href: `#ueben-${f1.n}`, ic: '🎯', t: tx(`Schwerpunkt heute: LF ${f1.n} – 10 Fragen`, `Today’s focus: LF ${f1.n} – 10 questions`), sub: `${esc(fieldTitle(f1.n))} · ${Math.round(f1.p * 100)} % ${tx('sicher', 'mastered')}`, done: (hl[f1.n] || 0) >= 10, prog: Math.min(10, hl[f1.n] || 0) + '/10' },
  { href: '#spiel-kartei', ic: '🗃️', t: tx(`Karteikasten: ${due.length} fällige Karten`, `Card box: ${due.length} due`), sub: tx('Wiederholen, was bald vergessen wird', 'Review before you forget'), done: !due.length, prog: '' },
  final ? { href: '#spiel-gp', ic: '📝', t: tx('Probeprüfung schreiben', 'Take a mock exam'), sub: tx('Letzte 3 Wochen: unter Prüfungsbedingungen üben', 'Final 3 weeks: practise under exam conditions'), done: (S.gpRes || []).some(r => r.d === t), prog: '' }
   : f2 && f2.n !== f1.n ? { href: `#ueben-${f2.n}`, ic: '➕', t: tx(`Zweites Lernfeld: LF ${f2.n} – 5 Fragen`, `Second field: LF ${f2.n} – 5 questions`), sub: esc(fieldTitle(f2.n)), done: (hl[f2.n] || 0) >= 5, prog: Math.min(5, hl[f2.n] || 0) + '/5' }
   : { href: '#spiel-fehler', ic: '🧯', t: tx('Fehlerkiste leeren', 'Clear mistake box'), sub: '', done: false, prog: '' }
 ];
 return { ex, days, ready: all ? Math.round(ok / all * 100) : 0, open, goal, did, tasks, weak: ranked.slice(0, 3) };
}
function examCard(full) {
 const P = examPlan(); if (P.days < 0) return '';
 const set = !!(S.exam && S.exam.date), pct = Math.min(100, Math.round(P.did / P.goal * 100)), nDone = P.tasks.filter(x => x.done).length;
 return `<section class="card excard"><div class="exhead"><div class="exring" style="--p:${P.ready}"><b>${P.days}</b><span>${tx(P.days === 1 ? 'Tag' : 'Tage', P.days === 1 ? 'day' : 'days')}</span></div><div><h2>${tx('Bis zur Prüfung Teil 1', 'Until exam part 1')}</h2><p class="small">${fmtDate(P.ex)}${set ? '' : ` · <a href="#gp1">${tx('Termin prüfen', 'check date')}</a>`} · ${tx('Lernstand', 'progress')} <b>${P.ready} %</b> (LF 1–${gpScope()})</p>
 <div class="exgoal"><span>${tx('Tagesziel', 'Daily goal')}: <b>${P.did}/${P.goal}</b> ${tx('Antworten', 'answers')}</span>${bar(pct)}</div></div></div>
 <ol class="extasks">${P.tasks.map((x, i) => `<li class="${x.done ? 'done' : ''}" style="--i:${i}"><a href="${x.href}"><span class="exi" aria-hidden="true">${x.done ? '✅' : x.ic}</span><span><b>${x.t}</b>${x.sub ? `<small>${x.sub}</small>` : ''}</span>${x.prog ? `<em>${x.prog}</em>` : ''}</a></li>`).join('')}</ol>
 <p class="muted small">${nDone === P.tasks.length ? `🎉 ${tx('Tagesplan geschafft!', 'Daily plan done!')} ` : ''}${tx(`Noch ${P.open} Fragen offen. Die App wechselt täglich zwischen deinen schwächsten Lernfeldern – eigene Rechnung, kein offizieller Plan.`, `${P.open} questions open. The app rotates daily between your weakest fields – the app’s own calculation, not an official plan.`)}${full ? '' : ` <a href="#lernplan">${tx('Wochenplan', 'Weekly plan')} →</a>`}</p></section>`;
}
/* Lernplan bis zur Prüfung: eigener Vorschlag */
function planData() {
 const ex = (S.exam && S.exam.date) || '2027-04-14', t = today();
 const days = Math.round((new Date(ex + 'T12:00:00') - new Date(t + 'T12:00:00')) / 864e5), weeks = Math.max(1, Math.ceil(days / 7));
 const lfs = KC.FIELDS.filter(f => f[0] <= gpScope()), rep = weeks >= 4 ? 2 : weeks >= 2 ? 1 : 0, W = weeks - rep;
 const mast = f => { const qs = byLf(f[0]); return qs.length ? qs.filter(q => S.q[q.id]).length / qs.length : 0; };
 const wgt = lfs.map(f => f[2] * (1.2 - mast(f))), H = wgt.reduce((a, b) => a + b, 0);
 const alloc = wgt.map(w => W * w / H), base = alloc.map(a => Math.max(W >= lfs.length ? 1 : 0, Math.floor(a)));
 let left = W - base.reduce((a, b) => a + b, 0); alloc.map((a, i) => [a - Math.floor(a), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { base[i]++; left--; } });
 while (left < 0) { const i = base.indexOf(Math.max(...base)); base[i]--; left++; }
 const seq = []; lfs.forEach((f, i) => { for (let k = 0; k < base[i]; k++) seq.push(f[0]); });
 const out = []; let st = t;
 for (let w = 0; w < weeks; w++) { const end = w === weeks - 1 ? ex : dPlus(st, 6); out.push({ st, end, lf: w < seq.length ? seq[w] : 0 }); st = dPlus(st, 7); }
 if (!seq.length && W > 0) out.forEach(x => x.lf = lfs[0][0]);
 return { ex, days, weeks: out };
}
function vPlanPage() {
 const P = planData(), t = today(), { due } = boxCounts();
 const cur = P.weeks.find(w => w.st <= t && t <= w.end) || P.weeks[0];
 return `<h1>${tx('Lernplan', 'Study plan')}</h1><p class="lead">${tx(`Noch ${P.days} Tage bis ${fmtDate(P.ex)}. Lernfelder mit mehr Stunden und weniger Fortschritt bekommen mehr Zeit; die letzten Wochen sind für Probeprüfungen.`, `${P.days} days until ${fmtDate(P.ex)}. Fields with more hours and less progress get more time; the last weeks are for mock exams.`)}</p>
 ${examCard(true)}
 <h2 class="sec">${tx('Wochen bis zur Prüfung', 'Weeks until the exam')}</h2>
 <ol class="wplan">${P.weeks.map((w, i) => { const on = w === cur, past = w.end < t, done = (S.plan || {})[w.st]; return `<li class="${on ? 'now' : ''} ${past ? 'past' : ''} ${done ? 'done' : ''}" style="--i:${i}"><button class="wchk" data-wplan="${w.st}" aria-pressed="${!!done}" aria-label="${tx('Woche erledigt', 'Week done')}">${done ? '✓' : ''}</button><div><small>${fmtDate(w.st)} – ${fmtDate(w.end)}</small><b>${w.lf ? `LF ${w.lf} · ${esc(fieldTitle(w.lf))}` : tx('Probeprüfungen, Fehlerkiste, Fachgespräch', 'Mock exams, mistake box, discussion')}</b>${w.lf ? `<span class="wl"><a href="#wissen-${w.lf}">${tx('Lernen', 'Learn')}</a> · <a href="#ueben-${w.lf}">${tx('Üben', 'Practise')}</a></span>` : `<span class="wl"><a href="#spiel-gp">${tx('Probeprüfung', 'Mock exam')}</a> · <a href="#spiel-fach">${tx('Fachgespräch', 'Discussion')}</a></span>`}</div></li>`; }).join('')}</ol>
 <p class="note">${tx('Eigener Vorschlag der App, kein offizieller Plan. Lernfelder für Teil 1 und Stundenwerte laut Lehrplan; Termin aus deinen Einstellungen (sonst 14.04.2027 laut BBBK-Blockplan). Umfang LF 1–5 oder 1–10 stellst du auf der Prüfungsseite ein.', 'The app’s own suggestion, not an official plan. Fields for part 1 and hours from the curriculum; date from your settings (otherwise 14 April 2027 from the BBBK schedule). Set scope LF 1–5 or 1–10 on the exam page.')}</p>${srcChips(['llp', 'bbbk'])}`;
}
/* Statistik */
function vStats() {
 const t = today(), { c, due } = boxCounts(), H = S.hist || {}, days = Array.from({ length: 14 }, (_, i) => dPlus(t, i - 13)), mx = Math.max(1, ...days.map(d => H[d] || 0));
 const lfRows = KC.FIELDS.map(f => { const qs = byLf(f[0]), ok = qs.filter(q => S.q[q.id]).length, bad = qs.filter(q => S.wrong[q.id]).length; return { n: f[0], ok, bad, all: qs.length, p: qs.length ? ok / qs.length * 100 : 0 }; });
 const weak = [...lfRows].filter(r => r.n <= gpScope()).sort((a, b) => a.p - b.p)[0], gp = (S.gpRes || []).slice(0, 10).reverse(), acc = S.ans ? Math.round(S.ok / S.ans * 100) : 0;
 return `<h1>${tx('Statistik', 'Statistics')}</h1>
 <div class="stats"><div class="stat"><span class="sv cu" data-n="${S.ans}">${S.ans}</span><span class="sl">${tx('Antworten', 'answers')}</span></div><div class="stat"><span class="sv">${acc} %</span><span class="sl">${tx('richtig', 'correct')}</span></div><div class="stat"><span class="sv">${Object.keys(S.q).length}</span><span class="sl">${tx('Fragen gelöst', 'questions solved')}</span></div><div class="stat"><span class="sv">${due.length}</span><span class="sl">${tx('fällig', 'due')}</span></div></div>
 <section class="card"><h2>${tx('Letzte 14 Tage', 'Last 14 days')}</h2><div class="hist">${days.map(d => `<div class="hb ${d === t ? 'today' : ''}" title="${fmtDate(d)}: ${H[d] || 0}"><i style="--h:${(H[d] || 0) / mx * 100}%"></i><span>${new Date(d + 'T12:00:00').getDate()}</span></div>`).join('')}</div><p class="muted small">${tx('Beantwortete Fragen pro Tag (wird ab jetzt gezählt).', 'Questions answered per day (counted from now on).')}</p></section>
 ${weak ? `<a class="gpcta" href="#ueben-${weak.n}"><span class="mixi" aria-hidden="true">🎯</span><span><b>${tx('Schwächstes Lernfeld', 'Weakest field')}: LF ${weak.n}</b><span>${Math.round(weak.p)} % ${tx('gelöst – jetzt üben', 'solved – practise now')}</span></span><span class="arrow" aria-hidden="true">→</span></a>` : ''}
 <section class="card"><h2>${tx('Fortschritt je Lernfeld', 'Progress by field')}</h2><div class="lfstat">${lfRows.map(r => `<a href="#lf-${r.n}" class="lfr"><span class="lfbadge">LF ${r.n}</span>${bar(r.p)}<small>${r.ok}/${r.all}${r.bad ? ` · <b class="not">${r.bad} ✗</b>` : ''}</small></a>`).join('')}</div></section>
 <section class="card"><h2>${tx('Karteikasten', 'Card box')}</h2>${karteiHead()}<a class="btn pri" href="#spiel-kartei">${tx('Fällige Karten lernen', 'Learn due cards')}</a></section>
 ${gp.length ? `<section class="card"><h2>${tx('Probeprüfungen', 'Mock exams')}</h2><div class="hist gph">${gp.map(r => `<div class="hb ${r.pts >= 50 ? 'pass' : 'fail'}"><i style="--h:${r.pts}%"></i><span>${r.pts}</span></div>`).join('')}</div><p class="muted small">${tx('Punkte von 100, ab 50 bestanden.', 'Points out of 100, 50 or more is a pass.')}</p></section>` : ''}
 <p class="note">${tx('Alles wird nur auf diesem Gerät gespeichert.', 'Everything is stored on this device only.')}</p>`;
}
/* Eigene Karten als PDF drucken (Goodnotes) */
function printOwn() {
 const O = OWN(); if (!O.cards.length) return;
 let p = $('#printarea'); if (!p) { p = document.createElement('div'); p.id = 'printarea'; document.body.appendChild(p); }
 p.innerHTML = `<h1>KälteCoach – ${tx('Eigene Lernkarten', 'Own flashcards')}</h1><p>${fmtDate(today())} · ${O.cards.length} ${tx('Karten', 'cards')}</p>${O.mats.map(m => { const cs = O.cards.filter(c => c.mat === m.id); return cs.length ? `<h2>${esc(m.title)}${m.lf ? ` · LF ${m.lf}` : ''}</h2><table><thead><tr><th>${tx('Frage', 'Question')}</th><th>${tx('Antwort', 'Answer')}</th></tr></thead><tbody>${cs.map((c, i) => `<tr><td><b>${i + 1}.</b> ${esc(c.q)}</td><td>${esc(c.a)}</td></tr>`).join('')}</tbody></table>` : ''; }).join('')}`;
 document.body.classList.add('printing'); toast(tx('Im Druckdialog „Als PDF sichern“ wählen – dann in Goodnotes öffnen.', 'Choose “Save as PDF” in the print dialog – then open it in Goodnotes.'));
 setTimeout(() => { try { window.print(); } catch (e) { } }, 300);
 const off = () => { document.body.classList.remove('printing'); removeEventListener('afterprint', off); }; addEventListener('afterprint', off);
}

/* ---------- Werkzeuge: Druck-Temperatur, log p,h, Verdichter 3D, Einheiten ---------- */
const PAMB = 1.01325;
let FL = 'R134a';
const satRows = f => KC.SAT[f].res;
function satAt(f, t) { const r = satRows(f); if (t <= r[0][0]) return { p: r[0][1], hl: r[0][2], hv: r[0][3] }; for (let i = 1; i < r.length; i++) if (t <= r[i][0]) { const a = r[i - 1], b = r[i], k = (t - a[0]) / (b[0] - a[0]); return { p: Math.exp(Math.log(a[1]) + (Math.log(b[1]) - Math.log(a[1])) * k), hl: a[2] + (b[2] - a[2]) * k, hv: a[3] + (b[3] - a[3]) * k }; } const z = r[r.length - 1]; return { p: z[1], hl: z[2], hv: z[3] }; }
function tAtP(f, p) { const r = satRows(f); if (p <= r[0][1]) return null; for (let i = 1; i < r.length; i++) if (p <= r[i][1]) { const a = r[i - 1], b = r[i]; return a[0] + (b[0] - a[0]) * (Math.log(p) - Math.log(a[1])) / (Math.log(b[1]) - Math.log(a[1])); } return null; }
const tRange = f => { const r = satRows(f); return [r[0][0], r[r.length - 1][0]]; };
const flChips = act => `<div class="chipsrow">${Object.keys(KC.SAT).map(k => `<button class="chip2 ${k === FL ? 'on' : ''}" data-fl="${k}" data-flact="${act}">${k}</button>`).join('')}</div>`;
const satNote = () => `<p class="note">${tx('Sättigungswerte reiner Kältemittel aus dem NIST WebBook (5-K-Raster, dazwischen interpoliert). Zeotrope Gemische wie R404A oder R407C haben einen Temperaturgleit und sind deshalb nicht enthalten. Überdruck = Absolutdruck − 1,013 bar.', 'Saturation values of pure refrigerants from the NIST WebBook (5 K grid, interpolated in between). Zeotropic blends such as R404A or R407C have a temperature glide and are not included. Gauge pressure = absolute − 1.013 bar.')}</p>${srcChips(['nist'])}`;
let PTT = -10;
function ptBody() {
 const [a, b] = tRange(FL); PTT = Math.min(b, Math.max(a, PTT)); const s = satAt(FL, PTT), pe = s.p - PAMB, frac = (PTT - a) / (b - a), pmax = satAt(FL, b).p, ang = -120 + 240 * Math.min(1, s.p / pmax);
 return `<div class="ptview"><svg viewBox="0 0 60 200" class="thermo" aria-hidden="true"><rect x="22" y="10" width="16" height="150" rx="8" class="tglass"/><rect x="25" y="${13 + 144 * (1 - frac)}" width="10" height="${144 * frac + 6}" rx="5" class="tfill" style="--c:${frac < .4 ? '#5fb4ee' : frac < .7 ? '#e8890c' : '#d6452f'}"/><circle cx="30" cy="172" r="16" class="tbulb" style="--c:${frac < .4 ? '#5fb4ee' : frac < .7 ? '#e8890c' : '#d6452f'}"/></svg>
 <div class="ptnums"><p class="ptbig"><b>${num(PTT, 1)}</b> °C</p><p>⇅</p><p class="ptbig"><b>${num(s.p, s.p < 10 ? 3 : 2)}</b> bar <small>abs.</small></p><p class="muted">${num(pe, pe < 10 && pe > -1 ? 3 : 2)} bar ${tx('Überdruck', 'gauge')}</p></div>
 <svg viewBox="0 0 120 120" class="ptgauge" aria-hidden="true"><circle cx="60" cy="60" r="52" class="gface"/><path d="M60 60 L60 16" class="gneedle" style="transform:rotate(${ang}deg)"/><circle cx="60" cy="60" r="6" class="ghub"/><text x="60" y="96" text-anchor="middle" class="gtxt">bar</text></svg></div>`;
}
function vPT() {
 const [a, b] = tRange(FL);
 return `${flChips('pt')}<p class="lead">${tx('Zieh am Regler: Welcher Druck gehört im Nassdampfgebiet zu welcher Temperatur?', 'Move the slider: which pressure belongs to which temperature in the wet-vapour region?')}</p>
 <div class="card" id="ptbox">${ptBody()}</div>
 <label class="ptslide"><span>${tx('Sättigungstemperatur', 'Saturation temperature')}</span><input type="range" id="ptT" min="${a}" max="${b}" step="0.5" value="${PTT}" aria-valuetext="${num(PTT, 1)} °C"></label>
 <section class="card"><h2>${tx('Umgekehrt: Manometer ablesen', 'Reverse: read the gauge')}</h2><label class="ptrev">${tx('Manometer zeigt', 'Gauge shows')} <input id="ptP" inputmode="decimal" placeholder="2,5"> bar ${tx('Überdruck', 'gauge')}</label><p id="ptPo" class="big" aria-live="polite"></p></section>
 ${satNote()}`;
}
function ptRev(v) { const p = parseFloat(String(v).replace(',', '.')); const o = $('#ptPo'); if (!o) return; if (isNaN(p)) { o.textContent = ''; return; } const t = tAtP(FL, p + PAMB); o.innerHTML = t === null ? tx('Außerhalb der Tabelle.', 'Outside the table.') : `${tx('Sättigungstemperatur', 'Saturation temperature')} <b>${num(t, 1)} °C</b> (${FL})`; }
/* log p,h */
let LG = { t0: -10, tc: 40 };
function lgSVG() {
 const f = FL, rows = satRows(f), D = KC.SAT[f], [a, b] = tRange(f);
 LG.t0 = Math.max(a, Math.min(b - 10, LG.t0)); LG.tc = Math.max(LG.t0 + 5, Math.min(b, LG.tc));
 const close = D.Tc - b < 8, dome = [...rows.map(r => [r[2], r[1]]), ...(close ? [[D.hc, D.pc]] : []), ...rows.slice().reverse().map(r => [r[3], r[1]])];
 const hs = dome.map(x => x[0]), hmin = Math.min(...hs), hmax = Math.max(...hs), pad = (hmax - hmin) * .12, H0 = hmin - pad, H1 = hmax + pad * 1.6;
 const pmin = rows[0][1], pmax = close ? D.pc : rows[rows.length - 1][1], L0 = Math.log10(pmin) - .1, L1 = Math.log10(pmax) + .15;
 const X = h => 40 + (h - H0) / (H1 - H0) * 300, Y = p => 250 - (Math.log10(p) - L0) / (L1 - L0) * 230;
 const s0 = satAt(f, LG.t0), sc = satAt(f, LG.tc), h1 = s0.hv, h3 = sc.hl, h2 = Math.max(sc.hv, h1) + (h1 - h3) * .15;
 const P = [[h1, s0.p], [h2, sc.p], [h3, sc.p], [h3, s0.p]].map(([h, p]) => [X(h), Y(p)]);
 const path = `M${P[0]}L${P[1]}L${P[2]}L${P[3]}Z`;
 const ticks = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100].filter(p => Math.log10(p) >= L0 && Math.log10(p) <= L1);
 return `<svg viewBox="0 0 360 290" class="lgph" role="img" aria-label="log p,h ${f}">
 ${ticks.map(p => `<line x1="40" x2="340" y1="${Y(p)}" y2="${Y(p)}" class="grid"/><text x="34" y="${Y(p) + 4}" class="ax" text-anchor="end">${num(p, p < 1 ? 1 : 0)}</text>`).join('')}
 <text x="8" y="14" class="ax">p bar</text><text x="340" y="280" class="ax" text-anchor="end">h kJ/kg</text>
 <path d="M${dome.map(([h, p]) => `${X(h).toFixed(1)},${Y(p).toFixed(1)}`).join('L')}" class="dome" style="${close ? '' : 'stroke:none'}"/>${close ? '' : ['hl', 'hv'].map(k => `<path d="M${rows.map(r => `${X(r[k === 'hl' ? 2 : 3]).toFixed(1)},${Y(r[1]).toFixed(1)}`).join('L')}" class="dome" style="fill:none"/>`).join('') + `<text x="${X((rows[rows.length - 1][2] + rows[rows.length - 1][3]) / 2)}" y="${Y(pmax) - 4}" class="ax" text-anchor="middle">${tx('Daten bis', 'data to')} ${b} °C</text>`}
 <text x="${X((hmin + hmax) / 2)}" y="${Y(pmin) - 30}" class="ax" text-anchor="middle">${tx('Nassdampf', 'wet vapour')}</text>
 <text x="${X(hmin) - 2}" y="${Y(pmax) + 18}" class="ax" text-anchor="end">${tx('flüssig', 'liquid')}</text><text x="${X(hmax) + 6}" y="${Y(pmin) - 6}" class="ax">${tx('Dampf', 'vapour')}</text>
 <path d="${path}" class="cyc"/><path d="M${P[0]}L${P[1]}" class="cyc2"/>
 ${reduce() ? '' : `<circle r="5" class="cdot"><animateMotion dur="5s" repeatCount="indefinite" path="${path}"/></circle>`}
 ${P.map((q, i) => `<circle cx="${q[0]}" cy="${q[1]}" r="4.5" class="cpt"/><text x="${q[0] + (i === 2 || i === 3 ? -12 : 8)}" y="${q[1] + (i < 2 && i === 1 ? -6 : i === 0 || i === 3 ? 14 : -6)}" class="cpl">${i + 1}</text>`).join('')}
 </svg>`;
}
function lgNums() {
 const s0 = satAt(FL, LG.t0), sc = satAt(FL, LG.tc), q0 = s0.hv - sc.hl;
 return `<div class="lgnums"><div><small>p₀ (${num(LG.t0, 0)} °C)</small><b>${num(s0.p, 2)} bar</b></div><div><small>p_c (${num(LG.tc, 0)} °C)</small><b>${num(sc.p, 2)} bar</b></div><div><small>h₁ (${tx('Taulinie', 'dew line')})</small><b>${num(s0.hv, 1)}</b></div><div><small>h₃ = h₄</small><b>${num(sc.hl, 1)}</b></div><div class="hl"><small>q₀ = h₁ − h₄</small><b>${num(q0, 1)} kJ/kg</b></div><div><small>${tx('Druckverhältnis', 'Pressure ratio')}</small><b>${num(sc.p / s0.p, 2)}</b></div></div>`;
}
function vLg() {
 const [a, b] = tRange(FL);
 return `${flChips('lg')}<p class="lead">${tx('Stell Verdampfungs- und Verflüssigungstemperatur ein. 4→1 Verdampfen, 1→2 Verdichten, 2→3 Verflüssigen, 3→4 Entspannen.', 'Set evaporating and condensing temperature. 4→1 evaporate, 1→2 compress, 2→3 condense, 3→4 expand.')}</p>
 <div class="card lgbox"><div id="lgsvg">${lgSVG()}</div><div id="lgnum">${lgNums()}</div></div>
 <label class="ptslide"><span>t₀ ${tx('Verdampfung', 'evaporating')}: <b id="lgt0">${LG.t0}</b> °C</span><input type="range" id="lgT0" min="${a}" max="${b - 10}" step="5" value="${LG.t0}"></label>
 <label class="ptslide"><span>t_c ${tx('Verflüssigung', 'condensing')}: <b id="lgtc">${LG.tc}</b> °C</span><input type="range" id="lgTc" min="${a + 5}" max="${b}" step="5" value="${LG.tc}"></label>
 <p class="note">${tx('Vereinfacht: Punkt 1 liegt auf der Taulinie (ohne Überhitzung), Punkt 3 auf der Siedelinie (ohne Unterkühlung). Die Lage von Punkt 2 ist nur schematisch, weil dafür Daten des überhitzten Dampfs nötig wären – q₀ ist aber mit den NIST-Werten gerechnet. Die Enthalpie-Nullpunkte sind je Stoff verschieden; vergleiche nur Differenzen.', 'Simplified: point 1 is on the dew line (no superheat), point 3 on the bubble line (no subcooling). Point 2 is only schematic, as superheated-vapour data would be needed – but q₀ is calculated from NIST values. Enthalpy zero points differ per fluid; only compare differences.')}</p>${srcChips(['nist'])}`;
}
/* Verdichter 3D (Drahtmodell, mit dem Finger drehen) */
let CMP = { k: 'hub', ay: -.6, ax: .35, run: true, ph: 0 };
function vComp() {
 const hub = CMP.k === 'hub';
 return `<div class="seg2"><button class="btn ${hub ? 'pri' : ''}" data-cmp="hub" aria-pressed="${hub}">${tx('Hubkolben', 'Reciprocating')}</button><button class="btn ${!hub ? 'pri' : ''}" data-cmp="scroll" aria-pressed="${!hub}">Scroll</button></div>
 <div class="card cmpbox"><canvas id="cmpc" width="640" height="460" aria-label="${tx('3D-Modell, mit dem Finger drehen', '3D model, rotate with your finger')}"></canvas><p class="cmpph" id="cmpph" aria-live="off"></p>
 <div class="row center"><button class="btn" data-act="cmp-run">${CMP.run ? '⏸' : '▶'} ${CMP.run ? tx('Pause', 'Pause') : tx('Abspielen', 'Play')}</button><span class="muted small">${tx('Zum Drehen wischen', 'Swipe to rotate')}</span></div></div>
 <section class="card"><h2>${hub ? tx('So arbeitet der Hubkolbenverdichter', 'How the reciprocating compressor works') : tx('So arbeitet der Scrollverdichter', 'How the scroll compressor works')}</h2>
 <p>${hub ? tx('Ein Kolben bewegt sich im Zylinder hin und her. Er saugt das Gas in den Arbeitsraum, verdichtet es und stößt es aus. Saug- und Druckventil sind selbsttätige Plattenventile. In der Kältetechnik gibt es vollhermetische, halbhermetische und offene Bauarten.', 'A piston moves back and forth in the cylinder. It draws gas into the working space, compresses it and pushes it out. Suction and discharge valves are automatic plate valves. Refrigeration uses hermetic, semi-hermetic and open types.') : tx('Zwei Spiralen greifen ineinander: Eine steht fest, die andere bewegt sich exzentrisch auf einer Kreisbahn. Das Gas wird außen angesaugt, in den kleiner werdenden Kammern zur Mitte hin verdichtet und dort ausgestoßen. Scrollverdichter laufen ruhiger als Hubkolbenverdichter und werden in Kältemaschinen, Klimaanlagen und Wärmepumpen eingesetzt.', 'Two spirals mesh: one is fixed, the other moves eccentrically on a circular path. Gas is drawn in at the outside, compressed towards the centre in shrinking pockets and discharged there. Scroll compressors run more quietly than reciprocating ones and are used in chillers, AC units and heat pumps.')}</p>${srcChips([hub ? 'whub' : 'wscr'])}<p class="note">${tx('Eigenes vereinfachtes Modell, nicht maßstäblich.', 'Own simplified model, not to scale.')}</p></section>`;
}
function startComp() {
 const c = $('#cmpc'); if (!c) return; const x = c.getContext('2d'), Wd = c.width, Ht = c.height;
 const a = { on: true }; anims.push(a);
 let drag = null;
 c.onpointerdown = e => { drag = [e.clientX, e.clientY, CMP.ay, CMP.ax]; c.setPointerCapture(e.pointerId); };
 c.onpointermove = e => { if (!drag) return; CMP.ay = drag[2] + (e.clientX - drag[0]) / 120; CMP.ax = Math.max(-1.2, Math.min(1.2, drag[3] + (e.clientY - drag[1]) / 120)); if (reduce() || !CMP.run) draw(); };
 c.onpointerup = c.onpointercancel = () => drag = null;
 const cv = v => { const e = document.createElement('i'); e.style.color = `var(${v})`; document.body.appendChild(e); const r = getComputedStyle(e).color; e.remove(); return r; }, ink = cv('--ink'), mut = cv('--muted');
 const proj = ([X, Y, Z]) => { const cy = Math.cos(CMP.ay), sy = Math.sin(CMP.ay), cx = Math.cos(CMP.ax), sx = Math.sin(CMP.ax); let x1 = X * cy + Z * sy, z1 = -X * sy + Z * cy; let y1 = Y * cx - z1 * sx, z2 = Y * sx + z1 * cx; const k = 1.55 * 520 / (520 + z2); return [Wd / 2 + x1 * k, Ht / 2 + 20 - y1 * k]; };
 const line = (pts, col, w, close, fill) => { x.beginPath(); pts.forEach((p, i) => { const q = proj(p); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); if (close) x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } x.strokeStyle = col; x.lineWidth = w * 1.8; x.lineCap = 'round'; x.lineJoin = 'round'; if (w) x.stroke(); };
 const ring = (r, y, n, cx0, cz0) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI * 2; return [cx0 + r * Math.cos(t), y, cz0 + r * Math.sin(t)]; });
 function hub(ph) {
  const R = 40, rod = 120, cr = 50, py = R * Math.cos(ph) + Math.sqrt(rod * rod - (R * Math.sin(ph)) ** 2) - 60, suc = Math.sin(ph) > 0;
  const top = 150; line(ring(cr, top, 40, 0, 0), mut, 2); line(ring(cr, -10, 40, 0, 0), mut, 2);
  [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => { const t = i / 8 * Math.PI * 2; line([[cr * Math.cos(t), -10, cr * Math.sin(t)], [cr * Math.cos(t), top, cr * Math.sin(t)]], mut, 1); });
  const g = (top - py) / 150; line(ring(cr - 2, py + 18, 40, 0, 0), 'transparent', 0, true, suc ? `rgba(95,180,238,${.25 + .2 * g})` : `rgba(214,69,47,${.55 - .3 * g})`);
  line(ring(cr - 3, py, 40, 0, 0), ink, 3, true, 'rgba(120,130,140,.35)'); line(ring(cr - 3, py + 18, 40, 0, 0), ink, 3);
  const pin = [R * Math.sin(ph), -60 + R * Math.cos(ph) - 60, 0]; line([[0, py, 0], pin], '#e8890c', 4);
  line(ring(R, -120, 40, 0, 0).map(([X, , Z]) => [X, -120 + Z * 0, 0]).map((p, i) => { const t = i / 40 * Math.PI * 2; return [R * Math.sin(t), -120 + R * Math.cos(t), 0]; }), mut, 2);
  line([[0, -120, -30], [0, -120, 30]], ink, 5); line([[0, -120, 0], pin], ink, 3);
  const vo = (xo, open, col) => line([[xo - 14, top, 0], [xo + 14, top + (open ? 14 : 0), 0]], col, 4);
  vo(-25, suc, '#1f6fd1'); vo(25, !suc && Math.cos(ph) > -.2 && Math.cos(ph) < .95, '#d6452f');
  line([[-25, top, 0], [-25, top + 50, 0]], '#1f6fd1', 3); line([[25, top, 0], [25, top + 50, 0]], '#d6452f', 3);
  return suc ? tx('Ansaugen: Kolben geht nach unten, Saugventil offen', 'Suction: piston moves down, suction valve open') : tx('Verdichten und Ausschieben: Kolben geht nach oben, Druckventil öffnet', 'Compression and discharge: piston moves up, discharge valve opens');
 }
 function scr(ph) {
  const sp = (rot, ox, oz, y) => Array.from({ length: 90 }, (_, i) => { const t = .6 + i / 89 * 3.2 * Math.PI, r = 7.5 * t; return [ox + r * Math.cos(t + rot), y, oz + r * Math.sin(t + rot)]; });
  const e = 12, ox = e * Math.cos(ph), oz = e * Math.sin(ph);
  [0, 40].forEach(y => line(sp(0, 0, 0, y), mut, 2.5)); [0, 40].forEach(y => line(sp(Math.PI, ox, oz, y), '#e8890c', 2.5));
  [10, 30, 50, 70, 89].forEach(i => { const A = sp(0, 0, 0, 0)[i], B = sp(Math.PI, ox, oz, 0)[i]; line([A, [A[0], 40, A[2]]], mut, 1); line([B, [B[0], 40, B[2]]], '#e8890c', 1); });
  line([[0, 40, 0], [0, 110, 0]], '#d6452f', 4); line(ring(7, 40, 20, 0, 0), '#d6452f', 2);
  return tx('Bewegliche Spirale (orange) kreist ohne sich zu drehen – die Kammern wandern nach innen', 'Moving spiral (orange) orbits without rotating – the pockets move inwards');
 }
 let last = 0;
 function draw() { x.clearRect(0, 0, Wd, Ht); const t = CMP.k === 'hub' ? hub(CMP.ph) : scr(CMP.ph); const p = $('#cmpph'); if (p && p.textContent !== t) p.textContent = t; }
 const step = ts => { if (!a.on || !c.isConnected) return; if (CMP.run) { const dt = last ? (ts - last) / 1000 : 0; CMP.ph += dt * (CMP.k === 'hub' ? 2.2 : 2.6); if (!drag) CMP.ay += dt * .15; } last = ts; draw(); requestAnimationFrame(step); };
 if (reduce()) { CMP.run = false; draw(); } else requestAnimationFrame(step);
}
/* Einheitenrechner */
const UCAT = {
 p: [['Druck', 'Pressure'], { bar: 1e5, mbar: 100, Pa: 1, kPa: 1e3, MPa: 1e6, psi: 6894.757 }],
 t: [['Temperatur', 'Temperature'], { '°C': 0, K: 0, '°F': 0 }],
 w: [['Leistung', 'Power'], { W: 1, kW: 1e3, 'Btu/h': 0.2930711, 'TR (12 000 Btu/h)': 3516.853 }],
 e: [['Energie', 'Energy'], { J: 1, kJ: 1e3, MJ: 1e6, Wh: 3600, kWh: 3.6e6 }],
 l: [['Länge', 'Length'], { m: 1, cm: .01, mm: .001, 'inch (Zoll)': .0254 }],
 v: [['Volumen', 'Volume'], { 'm³': 1, 'dm³ = l': 1e-3, 'cm³': 1e-6, 'gal (US)': 0.003785412 }]
};
let UC = { c: 'p', u: 'bar', v: '1' };
function convAll() {
 const v = parseFloat(String(UC.v).replace(',', '.')), units = UCAT[UC.c][1];
 if (isNaN(v)) return Object.keys(units).map(u => [u, '–']);
 if (UC.c === 't') { const C = UC.u === '°C' ? v : UC.u === 'K' ? v - 273.15 : (v - 32) / 1.8; return [['°C', C], ['K', C + 273.15], ['°F', C * 1.8 + 32]].map(([u, x]) => [u, x]); }
 const base = v * units[UC.u]; return Object.entries(units).map(([u, f]) => [u, base / f]);
}
const fmtU = x => typeof x !== 'number' ? x : (Math.abs(x) >= 1e9 || (Math.abs(x) < 1e-4 && x !== 0)) ? x.toExponential(4).replace('.', S.lang === 'de' ? ',' : '.') : new Intl.NumberFormat(S.lang === 'de' ? 'de-DE' : 'en-GB', { maximumSignificantDigits: 6 }).format(x);
function unitList() { return `<ul class="ulist">${convAll().map(([u, x]) => `<li class="${u === UC.u ? 'from' : ''}"><b>${fmtU(x)}</b><span>${u}</span></li>`).join('')}</ul>`; }
function vUnits() {
 return `<div class="chipsrow">${Object.entries(UCAT).map(([k, v]) => `<button class="chip2 ${k === UC.c ? 'on' : ''}" data-ucat="${k}">${v[0][S.lang === 'de' ? 0 : 1]}</button>`).join('')}</div>
 <div class="card"><div class="urow"><input id="uin" inputmode="decimal" value="${esc(UC.v)}" aria-label="${tx('Wert', 'Value')}"><select id="usel" aria-label="${tx('Einheit', 'Unit')}">${Object.keys(UCAT[UC.c][1]).map(u => `<option ${u === UC.u ? 'selected' : ''}>${u}</option>`).join('')}</select></div><div id="uout" aria-live="polite">${unitList()}</div></div>
 <p class="note">${tx('Bei Druck: Manometer zeigen meist Überdruck. Absolutdruck = Überdruck + Luftdruck (rund 1 bar). Temperaturdifferenzen: 1 K = 1 °C.', 'For pressure: gauges usually show gauge pressure. Absolute = gauge + air pressure (about 1 bar). Temperature differences: 1 K = 1 °C.')}</p>${srcChips(['nsi811'])}`;
}

/* ---------- Probeprüfung Teil 2: fallorientiert ---------- */
const GP2MIN = 60;
function gp2List() {
 const out = [], cases = shuffle(KC.SIM).slice(0, 4), qs = shuffle(POOL.filter(q => q.lf >= 11 && !q.gen)), calcs = calcFor(c => c.lf >= 11, 4);
 while (calcs.length < 4) calcs.push(...calcFor(() => true, 4 - calcs.length));
 const lv = v => tx(LVL[v][0], LVL[v][1]);
 cases.forEach((c, k) => {
  const meas = KC.MEAS.map(([m, , n]) => `${L(n)}: ${L(c.meas[m].t)}`).join(' · ');
  const ctx = `<b>${tx('Fall', 'Case')} ${k + 1}</b> · ${tx('Kundenmeldung', 'Customer report')}: „${esc(L(c.call))}“<br><small>${tx('Saugdruck', 'Suction')} ${lv(c.lp)}, ${tx('Hochdruck', 'high pressure')} ${lv(c.hp)} · ${esc(meas)}</small>`;
  const others = shuffle(KC.SIM.filter(x => x.id !== c.id));
  out.push({ id: `p2d:${c.id}`, lf: 16, ctx, q: { de: 'a) Welche Ursache passt zu allen Messwerten?', en: 'a) Which cause fits all readings?' }, opts: shuffle([{ t: KC.DIAG[c.id], ok: true }, ...others.slice(0, 3).map(x => ({ t: KC.DIAG[x.id], ok: false }))]), why: c.why, src: c.src });
  out.push({ id: `p2f:${c.id}`, lf: 17, ctx, q: { de: 'b) Welche Maßnahme ist richtig?', en: 'b) Which measure is right?' }, opts: shuffle([{ t: c.fix, ok: true }, ...others.slice(3, 5).map(x => ({ t: x.fix, ok: false }))]), why: c.fix, src: c.src });
  const q = qs[k]; if (q) out.push(Object.assign(Object.create(q), { ctx: `${ctx}<br><i>${tx('Zusatzfrage zum Fall', 'Additional question')}</i>`, q: { de: 'c) ' + q.q.de, en: 'c) ' + q.q.en } }));
  const cc = calcs[k]; if (cc) out.push(Object.assign(Object.create(cc), { ctx: `${ctx}<br><i>${tx('Berechnung', 'Calculation')}</i>`, q: { de: 'd) ' + cc.q.de, en: 'd) ' + cc.q.en } }));
 });
 out.push(...shuffle(WPOOL).slice(0, 4).map(q => Object.assign(Object.create(q), { ctx: `<b>${tx('Wirtschafts- und Sozialkunde', 'Economic and social studies')}</b>` })));
 return out;
}
function gp2Head() { return `<p class="note box">${tx('Übung für den Prüfungsbereich „Kälte- und Klimatechnik“ (fallorientiert, schriftlich, echt 240 Minuten) plus WiSo (echt 60 Minuten). Hier verkürzt auf 60 Minuten mit Fällen aus dem Fehlersuch-Simulator. Eigene Übung – keine offiziellen Prüfungsaufgaben.', 'Practice for the exam area “refrigeration and air conditioning” (case-based, written, 240 minutes in reality) plus WiSo (60 minutes). Shortened to 60 minutes here, using cases from the fault simulator. Own practice – not official exam tasks.')}</p>${srcChips(['vo'])}`; }
const isGP = m => m === 'gp' || m === 'gp2';

/* ---------- Duell: 2 Spieler an einem Handy ---------- */
let DU = null;
function newDuel(names, n) { const list = shuffle((n ? byLf(n) : POOL.filter(q => !q.gen)).filter(q => q.type !== 'multi')).slice(0, 14); DU = { names, list, i: 0, sc: [0, 0], phase: 'pass', pick: null, n }; }
function vDuel() {
 if (!DU) return `<p class="lead">${tx('Zwei Spieler, ein Handy: Ihr beantwortet abwechselnd je 7 Fragen. Wer mehr richtig hat, gewinnt.', 'Two players, one phone: answer 7 questions each in turns. Most correct answers wins.')}</p>
 <form id="duf" class="card dform"><label>${tx('Spieler 1', 'Player 1')}<input name="a" maxlength="16" value="${esc(S.duN ? S.duN[0] : '')}" placeholder="${tx('Name', 'Name')}" required></label><label>${tx('Spieler 2', 'Player 2')}<input name="b" maxlength="16" value="${esc(S.duN ? S.duN[1] : '')}" placeholder="${tx('Name', 'Name')}" required></label>
 <label>${tx('Lernfeld', 'Learning field')}<select name="lf"><option value="0">${tx('Alle', 'All')}</option>${KC.FIELDS.map(f => `<option value="${f[0]}">LF ${f[0]}</option>`).join('')}</select></label><button class="btn pri big-btn" type="submit">⚔️ ${tx('Duell starten', 'Start duel')}</button></form>`;
 const D = DU, p = D.i % 2, nm = esc(D.names[p]);
 const board = `<div class="duboard"><div class="dp p0 ${p === 0 && D.phase !== 'end' ? 'on' : ''}"><b>${esc(D.names[0])}</b><span>${D.sc[0]}</span></div><div class="dvs">⚔️</div><div class="dp p1 ${p === 1 && D.phase !== 'end' ? 'on' : ''}"><b>${esc(D.names[1])}</b><span>${D.sc[1]}</span></div></div>`;
 if (D.phase === 'end') { const w = D.sc[0] === D.sc[1] ? -1 : D.sc[0] > D.sc[1] ? 0 : 1; return board + `<div class="endcard pop"><span class="medal big" aria-hidden="true">${w < 0 ? '🤝' : '🏆'}</span><p class="big">${w < 0 ? tx('Unentschieden!', 'Draw!') : `${esc(D.names[w])} ${tx('gewinnt!', 'wins!')}`}</p><p>${D.sc[0]} : ${D.sc[1]}</p><div class="row center"><button class="btn pri" data-act="du-again">${tx('Revanche', 'Rematch')}</button><button class="btn" data-act="du-new">${tx('Neue Spieler', 'New players')}</button></div></div>`; }
 if (D.phase === 'pass') return board + `<div class="dupass pop p${p}"><p class="muted">${tx('Frage', 'Question')} ${D.i + 1} / ${D.list.length}</p><p class="big">📱 ${tx('Handy an', 'Hand the phone to')} <b>${nm}</b></p><button class="btn pri big-btn" data-act="du-go">${tx('Ich bin', 'I am')} ${nm} – ${tx('los!', 'go!')}</button></div>`;
 const q = D.list[D.i]; if (!D.opts) D.opts = shuffle(q.opts.map((o, j) => ({ o, j }))); const done = D.pick !== null;
 return board + `<div class="qcard big-q slide-in duq p${p}"><span class="lfbadge">${lfLab(q.lf)}</span> <b>${nm}</b><p class="qq">${esc(L(q.q))}</p><div class="opts">${D.opts.map(x => `<button class="sopt ${done && x.o.ok ? 'ok' : ''} ${done && D.pick === x.j && !x.o.ok ? 'no' : ''}" data-du="${x.j}" ${done ? 'disabled' : ''}>${esc(L(x.o.t))}</button>`).join('')}</div>
 ${done ? `<div class="fb"><p class="muted">${esc(L(q.why))}</p>${srcChips(q.src)}<button class="btn pri" data-act="du-next">${D.i + 1 >= D.list.length ? tx('Ergebnis', 'Result') : tx('Weiter', 'Next')} →</button></div>` : ''}</div>`;
}
function duPick(j, el) { const D = DU; if (D.pick !== null) return; D.pick = j; const ok = D.list[D.i].opts[j].ok; if (ok) D.sc[D.i % 2]++; fx(ok, el); render(true); }

/* ---------- Wochen-Challenges und Saison-Abzeichen ---------- */
const isoWeek = iso => { const d = new Date(iso + 'T12:00:00'), t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return `${t.getUTCFullYear()}-W${String(Math.ceil(((t - y) / 864e5 + 1) / 7)).padStart(2, '0')}`; };
const WCH = [
 { id: 'ok', i: '✅', n: [80, 120, 160], t: ['richtige Antworten', 'correct answers'] },
 { id: 'game', i: '🎮', n: [8, 12, 16], t: ['Spielrunden beenden', 'finish game rounds'] },
 { id: 'xp', i: '⭐', n: [800, 1200, 1600], t: ['XP sammeln', 'earn XP'] },
 { id: 'days', i: '📅', n: [4, 5, 6], t: ['Tage lernen', 'study days'] },
 { id: 'gp', i: '📝', n: [1, 2, 2], t: ['Probeprüfungen', 'mock exams'] }
];
const SEASONS = [['Winter', 'Winter', '❄️'], ['Frühling', 'Spring', '🌱'], ['Sommer', 'Summer', '☀️'], ['Herbst', 'Autumn', '🍂']];
const seasonOf = iso => { const d = new Date(iso + 'T12:00:00'), m = d.getMonth(), y = m === 11 ? d.getFullYear() + 1 : d.getFullYear(), k = m === 11 || m < 2 ? 0 : m < 5 ? 1 : m < 8 ? 2 : 3; return { id: `${y}-${k}`, k, y }; };
function WK() { const w = isoWeek(today()); if (!S.wk || S.wk.id !== w) { S.wk = { id: w, c: {}, days: [], got: {} }; } if (!S.wk.days.includes(today())) S.wk.days.push(today()); return S.wk; }
function wkChallenges() { const w = WK(), r = seeded(w.id); return shuffle(WCH.slice()).sort(() => r() - .5).slice(0, 3).map(c => ({ ...c, goal: c.n[Math.floor(r() * 3)] })).map(c => ({ ...c, have: c.id === 'days' ? w.days.length : (w.c[c.id] || 0) })); }
function wkInc(k, n) { const w = WK(); w.c[k] = (w.c[k] || 0) + (n || 1); }
const SEASON_TIERS = [[3, '🥉', 'Bronze', 'Bronze'], [6, '🥈', 'Silber', 'Silver'], [9, '🥇', 'Gold', 'Gold']];
function vChall() {
 const w = WK(), cs = wkChallenges(), se = seasonOf(today()), cnt = (S.season || {})[se.id] || 0, nx = SEASON_TIERS.find(t => cnt < t[0]);
 return `<h1>${tx('Wochen-Challenges', 'Weekly challenges')}</h1><p class="lead">${tx('Jede Woche drei neue Aufgaben. Jede geschaffte Challenge gibt 150 XP und zählt für dein Saison-Abzeichen.', 'Three new tasks every week. Each completed challenge gives 150 XP and counts towards your season badge.')}</p>
 <div class="wch">${cs.map((c, i) => { const done = c.have >= c.goal, got = w.got[c.id]; return `<div class="wcc ${done ? 'done' : ''} ${got ? 'got' : ''}" style="--i:${i}"><span class="wci" aria-hidden="true">${c.i}</span><div><b>${c.goal} ${tx(c.t[0], c.t[1])}</b>${bar(Math.min(100, c.have / c.goal * 100))}<small>${Math.min(c.have, c.goal)} / ${c.goal}</small></div>${got ? '<span class="wcok">✓</span>' : done ? `<button class="btn pri" data-wch="${c.id}">+150 XP</button>` : ''}</div>`; }).join('')}</div>
 <section class="card season s${se.k}"><h2>${SEASONS[se.k][2]} ${tx('Saison', 'Season')} ${tx(SEASONS[se.k][0], SEASONS[se.k][1])} ${se.y}</h2><p>${cnt} ${tx('Challenges geschafft', 'challenges completed')}${nx ? ` · ${tx('nächstes Abzeichen bei', 'next badge at')} ${nx[0]}` : ''}</p>
 <div class="stiers">${SEASON_TIERS.map(t => `<div class="stier ${cnt >= t[0] ? 'got' : ''}"><span aria-hidden="true">${t[1]}</span><b>${tx(t[2], t[3])}</b><small>${t[0]}</small></div>`).join('')}</div></section>
 ${Object.keys(S.seasonB || {}).length ? `<section class="card"><h2>${tx('Deine Saison-Abzeichen', 'Your season badges')}</h2><div class="stiers">${Object.entries(S.seasonB).map(([id, t]) => { const [y, k] = id.split('-'); return `<div class="stier got"><span>${SEASON_TIERS[t][1]}</span><b>${SEASONS[k][2]} ${tx(SEASONS[k][0], SEASONS[k][1])} ${y}</b></div>`; }).join('')}</div></section>` : ''}
 <p class="note">${tx('Woche = Kalenderwoche (Mo–So). Saisons: Winter Dez–Feb, Frühling Mär–Mai, Sommer Jun–Aug, Herbst Sep–Nov.', 'Week = calendar week (Mon–Sun). Seasons: winter Dec–Feb, spring Mar–May, summer Jun–Aug, autumn Sep–Nov.')}</p>`;
}
function claimWch(id, el) {
 const w = WK(); if (w.got[id]) return; const c = wkChallenges().find(x => x.id === id); if (!c || c.have < c.goal) return;
 w.got[id] = 1; const se = seasonOf(today()); S.season = S.season || {}; S.season[se.id] = (S.season[se.id] || 0) + 1;
 const cnt = S.season[se.id], tier = SEASON_TIERS.findIndex(t => t[0] === cnt);
 addXP(150, el, true); frost(.7); confetti();
 if (tier >= 0) { S.seasonB = S.seasonB || {}; S.seasonB[se.id] = tier; setTimeout(() => toast(`${SEASON_TIERS[tier][1]} ${tx('Saison-Abzeichen', 'Season badge')} ${tx(SEASON_TIERS[tier][2], SEASON_TIERS[tier][3])}!`, 'badge'), 600); }
 save(); render(true);
}

/* ---------- Prüfung Teil 1: Probeprüfung, Fachgespräch, Fehlerkiste ---------- */
const NOTES = [[92, 1, 'sehr gut', 'very good'], [81, 2, 'gut', 'good'], [67, 3, 'befriedigend', 'satisfactory'], [50, 4, 'ausreichend', 'sufficient'], [30, 5, 'mangelhaft', 'poor'], [0, 6, 'ungenügend', 'insufficient']];
const noteOf = p => NOTES.find(x => p >= x[0]);
const gpScope = () => S.gpScope === 5 ? 5 : 10;
const GPN = 30, GPMIN = 60;
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function gpList() {
 const lfs = Array.from({ length: gpScope() }, (_, i) => i + 1), per = Math.floor(GPN / lfs.length), out = [];
 lfs.forEach(n => out.push(...shuffle(byLf(n)).slice(0, per)));
 const calc = calcFor(c => c.lf <= gpScope(), 5);
 out.splice(GPN - calc.length);
 out.push(...shuffle(POOL.filter(q => q.lf <= gpScope() && !out.includes(q))).slice(0, GPN - calc.length - out.length), ...calc);
 return shuffle(out);
}
const wrongList = () => [...POOL, ...WPOOL].filter(q => S.wrong[q.id]);
function startGpTimer() {
 const id = setInterval(() => { const R = RUN; if (!R || !isGP(R.mode) || R.over) { clearInterval(id); return; } const left = R.end - Date.now(), e = $('#gpt'); if (e) { e.textContent = mmss(left); e.classList.toggle('late', left < 5 * 60000); } if (left <= 0) { clearInterval(id); finishRun(); } }, 500);
 timers.push(id);
}
function gpEnd() {
 const R = RUN, nt = noteOf(R.pts), pass = R.pts >= 50;
 return `<div class="endcard pop gpres ${pass ? 'pass' : 'fail'}"><span class="medal big" aria-hidden="true">${pass ? (R.pts >= 81 ? '🏆' : '✅') : '💪'}</span>
 <p class="gppts"><b>${R.pts}</b> / 100 ${tx('Punkte', 'points')}</p><p class="big">${tx('Note', 'Grade')} ${nt[1]} · ${nt[S.lang === 'de' ? 2 : 3]}</p>
 <p>${R.score} ${tx('von', 'of')} ${R.list.length} ${tx('richtig', 'correct')} · ${tx('Zeit', 'time')} ${mmss(R.used)} · +${R.xp} XP</p>
 <p class="note">${tx('Umrechnung nach dem 100-Punkte-Schlüssel der Kammern; ab 50 Punkten ausreichend. Eigene Übung aus App-Fragen – keine offizielle Prüfung.', 'Converted with the chambers’ 100-point key; 50 points or more is a pass. Own practice from app questions – not an official exam.')}</p>${srcChips(['nsk', 'nsi'])}
 <div class="row center"><button class="btn pri" data-act="run-again">${tx('Neue Probeprüfung', 'New mock exam')}</button><a class="btn" href="#gp1">${tx('Zurück', 'Back')}</a>${R.wrong.length ? `<a class="btn" href="#spiel-fehler">${tx('Fehlerkiste üben', 'Practise mistakes')}</a>` : ''}</div></div>
 ${R.wrong.length ? `<h2 class="sec">${tx('Das solltest du wiederholen', 'Review these')}</h2>${R.wrong.map(q => `<div class="qcard"><span class="lfbadge">${lfLab(q.lf)}</span><p class="qq">${esc(L(q.q))}</p><p class="okt"><b>${esc(L(q.opts.find(o => o.ok).t))}</b></p><p class="muted">${esc(L(q.why))}</p>${srcChips(q.src)}</div>`).join('')}` : ''}`;
}
/* Fachgespräch-Training: offen beantworten, aufdecken, selbst einschätzen */
let FACH = null;
function newFach() { FACH = { list: shuffle(POOL.filter(q => q.lf <= gpScope())).slice(0, 8), i: 0, open: false, ok: 0 }; }
function vFach() {
 const F = FACH;
 if (F.i >= F.list.length) return `<div class="endcard pop"><span class="medal big" aria-hidden="true">🗣️</span><p class="big">${F.ok} / ${F.list.length} ${tx('sicher erklärt', 'explained confidently')}</p><p class="muted">${tx('Unsichere Fragen liegen jetzt in deiner Fehlerkiste.', 'Unsure questions are now in your mistake box.')}</p><div class="row center"><button class="btn pri" data-act="fach-again">${tx('Nochmal', 'Again')}</button><a class="btn" href="#gp1">${tx('Zurück', 'Back')}</a></div></div>`;
 const q = F.list[F.i];
 return `<p class="note box">${tx('Im echten Fachgespräch (höchstens 15 Minuten) fragt dich der Prüfungsausschuss zu deiner Arbeitsaufgabe. Übe hier, Antworten laut und in ganzen Sätzen zu erklären – erst sprechen, dann aufdecken.', 'In the real technical discussion (max. 15 minutes) the examiners ask about your work task. Practise explaining answers out loud in full sentences – speak first, then reveal.')}</p>${srcChips(['vo'])}
 <div class="rprog">${bar(F.i / F.list.length * 100)}<span class="muted small">${F.i + 1}/${F.list.length}</span></div>
 <div class="qcard big-q slide-in"><span class="lfbadge">${lfLab(q.lf)}</span><p class="qq">🗣️ ${esc(L(q.q))}</p>
 ${F.open ? `<div class="mka unfold" style="padding:0"><p class="mkans">✓ ${esc(L(q.opts.find(o => o.ok).t))}</p><p>${esc(L(q.why))}</p>${srcChips(q.src)}</div><p class="muted">${tx('Wie gut konntest du es erklären?', 'How well could you explain it?')}</p><div class="tfbtns"><button class="btn tfno" data-act="fach-no">✗ ${tx('Noch unsicher', 'Not sure yet')}</button><button class="btn tfyes" data-act="fach-ok">✓ ${tx('Konnte ich', 'Got it')}</button></div>` : `<button class="btn pri big-btn" data-act="fach-show">${tx('Antwort aufdecken', 'Reveal answer')}</button>`}</div>`;
}
function fachRate(ok) {
 const F = FACH, q = F.list[F.i];
 if (ok) { F.ok++; delete S.wrong[q.id]; addXP(5, view.querySelector('.tfyes')); fx(true, view.querySelector('.tfyes')); } else { S.wrong[q.id] = 1; }
 S.seen[q.lf] = 1; save(); F.i++; F.open = false;
 if (F.i >= F.list.length) { qinc('game'); checkBadges(); if (F.ok >= 6) confetti(); }
 render(true);
}
function vGp() {
 const res = S.gpRes || [], best = res.reduce((a, r) => Math.max(a, r.pts), 0), nw = wrongList().length;
 return `<h1>${tx('Prüfung Teil 1', 'Exam part 1')}</h1><p class="muted">${tx('„Zwischenprüfung“ / Gesellenprüfung Teil 1', '“Intermediate exam” / journeyman exam part 1')}</p>
 <section class="card"><h2>${tx('Dein Termin', 'Your date')} <a class="small" href="#termine">${tx('alle Termine', 'all dates')} →</a></h2>${S.exam && S.exam.date ? examBlock() : `<p>${tx('Im Blockplan der BBBK steht für deine Klasse „GP 1“ schriftlich am 14.04.2027. Prüfe den Termin im aktuellen Blockplan – er kann sich ändern.', 'The BBBK block schedule lists the written “GP 1” for your class on 14 April 2027. Check the current schedule – it can change.')}</p><button class="btn pri" data-act="gp-date">${tx('14.04.2027 als Termin eintragen', 'Save 14 April 2027 as my date')}</button>${srcChips(['bbbk'])}`}</section>
 <div class="actions">
  <a class="act a1" href="#spiel-gp"><span aria-hidden="true">📝</span><b>${tx('Probeprüfung', 'Mock exam')}</b><span>${GPN} ${tx('Fragen', 'questions')} · ${GPMIN} ${tx('Minuten', 'minutes')}${best ? ` · ${tx('Bestwert', 'best')} ${best}` : ''}</span></a>
  <a class="act a3" href="#spiel-fach"><span aria-hidden="true">🗣️</span><b>${tx('Fachgespräch üben', 'Practise discussion')}</b><span>${tx('Laut erklären, dann aufdecken', 'Explain aloud, then reveal')}</span></a>
  <a class="act a2" href="#spiel-fehler"><span aria-hidden="true">🧰</span><b>${tx('Fehlerkiste', 'Mistake box')}</b><span>${nw} ${tx('Fragen zum Wiederholen', 'questions to review')}</span></a>
  <a class="act a2" href="#lernplan"><span aria-hidden="true">🗓️</span><b>${tx('Lernplan', 'Study plan')}</b><span>${tx('Woche für Woche bis zur Prüfung', 'Week by week to the exam')}</span></a>
  <a class="act a3" href="#statistik"><span aria-hidden="true">📊</span><b>${tx('Statistik', 'Statistics')}</b><span>${tx('Wo stehst du?', 'Where do you stand?')}</span></a>
  <a class="act a4" href="#spiel-kartei"><span aria-hidden="true">🗃️</span><b>${tx('Karteikasten', 'Card box')}</b><span>${boxCounts().due.length} ${tx('heute fällig', 'due today')}</span></a>
  <a class="act a1" href="#spiel-gp2"><span aria-hidden="true">🧾</span><b>${tx('Probeprüfung Teil 2', 'Mock exam part 2')}</b><span>${tx('Fallaufgaben für später', 'Case tasks for later')}</span></a>
  <a class="act a6" href="#spiel-diag"><span aria-hidden="true">🩺</span><b>${tx('Fehlersuche', 'Fault finding')}</b><span>${KC.SIM.length} ${tx('Störfälle simulieren', 'fault cases to simulate')}</span></a>
  <a class="act a5" href="#spiel-ablauf"><span aria-hidden="true">🪜</span><b>${tx('Arbeitsablauf', 'Work sequence')}</b><span>${tx('Für die Arbeitsaufgabe', 'For the practical task')}</span></a>
  <a class="act a1" href="#spiel-plan"><span aria-hidden="true">🛠️</span><b>${tx('Arbeitsplanung', 'Job planning')}</b><span>${tx('Werkzeug und Material', 'Tools and materials')}</span></a>
  <a class="act a4" href="#wissen"><span aria-hidden="true">📚</span><b>${tx('Lernzettel', 'Study notes')}</b><span>${tx('Alles Wissen nach Lernfeld', 'All knowledge by field')}</span></a>
  <a class="act a5" href="#formeln"><span aria-hidden="true">🧮</span><b>${tx('Formelsammlung', 'Formula sheet')}</b><span>${KC.CALC.length} ${tx('Formeln', 'formulas')}</span></a>
  <a class="act a6" href="lernzettel-gp1.pdf" target="_blank" rel="noopener"><span aria-hidden="true">📄</span><b>${tx('PDF für Goodnotes', 'PDF for Goodnotes')}</b><span>${tx('Lernzettel LF 1–10 zum Ausdrucken', 'Study notes LF 1–10 to print')}</span></a>
 </div>
 <section class="card"><h2>${tx('Umfang der Übungen', 'Scope of practice')}</h2><div class="seg2"><button class="btn ${gpScope() === 5 ? 'pri' : ''}" data-act="gp-s5" aria-pressed="${gpScope() === 5}">LF 1–5</button><button class="btn ${gpScope() === 10 ? 'pri' : ''}" data-act="gp-s10" aria-pressed="${gpScope() === 10}">LF 1–10</button></div>
 <p class="note">${tx('Geprüft wird der Stoff der ersten drei Ausbildungshalbjahre. Laut NRW-Lehrplan gehören LF 1–5 ins 1. und LF 6–10 ins 2. Ausbildungsjahr. Welche Lernfelder bis zu deinem Termin dran sind, legt deine Schule fest – im Zweifel LF 1–10 üben.', 'The exam covers the first three half-years of training. In the NRW curriculum LF 1–5 belong to year 1 and LF 6–10 to year 2. Your school decides which fields are covered by your date – if unsure, practise LF 1–10.')}</p>${srcChips(['vo', 'llp'])}</section>
 <section class="card"><h2>${tx('Das sagt die Ausbildungsverordnung', 'What the training regulation says')}</h2><ul class="clean">
  <li>${tx('Teil 1 soll am Ende des zweiten Ausbildungsjahres stattfinden und zählt 30 % der Gesamtnote.', 'Part 1 should take place at the end of the second year and counts 30 % of the overall result.')}</li>
  <li>${tx('Geprüft werden die Inhalte der ersten drei Ausbildungshalbjahre und der dafür wesentliche Berufsschulstoff.', 'It covers the content of the first three half-years and the relevant vocational-school content.')}</li>
  <li>${tx('Prüfungsbereich „Arbeitsauftrag“: Arbeitsaufgabe an einem Bauteil oder einer Baugruppe der Kälte- oder Klimatechnik nach Kundenauftrag.', 'Exam area “work assignment”: a task on a refrigeration or air-conditioning component or assembly, based on a customer order.')}</li>
  <li>${tx('Dazu: Arbeitsschritte planen, messen und protokollieren, bearbeiten, fügen und montieren, Komponenten verdrahten, einstellen und prüfen, dokumentieren – mit Arbeitssicherheit, Umweltschutz und Wirtschaftlichkeit.', 'This includes planning, measuring and logging, machining, joining and assembling, wiring, adjusting and testing components, documenting – with safety, environmental protection and economy in mind.')}</li>
  <li>${tx('Gesamtzeit 5 bis 7 Stunden; darin situatives Fachgespräch höchstens 15 Minuten und schriftliche Aufgaben höchstens 60 Minuten.', 'Total 5 to 7 hours, including a situational technical discussion of max. 15 minutes and written tasks of max. 60 minutes.')}</li></ul>${srcChips(['vo'])}</section>
 <section class="card"><h2>${tx('So wird Teil 1 gewichtet', 'How part 1 is weighted')}</h2><div class="wbar"><span style="--w:55%" class="w1">${tx('Arbeitsaufgabe', 'Work task')} 55 %</span><span style="--w:35%" class="w2">${tx('Schriftlich', 'Written')} 35 %</span><span style="--w:10%" class="w3">10 %</span></div><p class="muted small">${tx('Arbeitsaufgabe 55 % · schriftliche Aufgaben zur Arbeitsaufgabe 35 % · Fachgespräch 10 %. Für Teil 1 allein gibt es keine eigene Bestehensregel.', 'Work task 55 % · written tasks on the work task 35 % · discussion 10 %. Part 1 has no separate pass rule of its own.')}</p>${srcChips(['bpo'])}<p class="note">${tx('Genaue Themen der Arbeitsaufgabe veröffentlicht die BBBK nicht. Frag deinen Klassenlehrer oder die Kreishandwerkerschaft Düsseldorf, die die Prüfung abnimmt.', 'BBBK does not publish the exact task topics. Ask your class teacher or the Kreishandwerkerschaft Düsseldorf, which runs the exam.')}</p></section>
 <section class="card"><h2>${tx('Notenschlüssel', 'Grading key')}</h2><table class="ntab"><tbody>${NOTES.map((x, i) => `<tr><td>${i ? `${tx('unter', 'below')} ${NOTES[i - 1][0]} – ` : '100 – '}${x[0]}</td><td><b>${x[1]}</b></td><td>${x[S.lang === 'de' ? 2 : 3]}</td></tr>`).join('')}</tbody></table>${srcChips(['nsk', 'nsi'])}</section>
 ${res.length ? `<section class="card"><h2>${tx('Deine Probeprüfungen', 'Your mock exams')}</h2><ul class="gplist">${res.map(r => `<li><span>${fmtDate(r.d)} · LF 1–${r.sc}</span><b class="${r.pts >= 50 ? 'okt' : 'not'}">${r.pts} ${tx('Pkt.', 'pts')} · ${noteOf(r.pts)[1]}</b></li>`).join('')}</ul></section>` : ''}
 <p class="note box">${tx('Alle Übungen nutzen die geprüften Fragen dieser App. Es sind keine offiziellen Prüfungsaufgaben – in der echten Prüfung beziehen sich die schriftlichen Aufgaben auf deine Arbeitsaufgabe.', 'All practice uses this app’s checked questions. They are not official exam tasks – in the real exam the written tasks relate to your work task.')}</p>`;
}

/* ---------- Wissen (Lernzettel) und Formelsammlung ---------- */
const FORMS = KC.CALC.map(c => { const g = c.gen(); return { id: c.id, lf: c.lf, src: c.src, how: g.how, u: g.u, fn: KC.FN[c.id] }; });
const fname = f => f.fn ? f.fn[S.lang === 'de' ? 0 : 1] : f.id;
/* ---------- Animierte Lernfeld-Illustrationen (eigene, schematische Darstellungen) ---------- */
const YC = { 1: ['#1f6fd1', '#5fb4ee'], 2: ['#0d9488', '#5eead4'], 3: ['#c2410c', '#fdba74'], 4: ['#b91c1c', '#fca5a5'] };
const mv = (path, dur, begin, r, fill) => reduce() ? '' : `<circle r="${r || 4}" fill="${fill || '#fff'}"><animateMotion dur="${dur}s" begin="${begin || 0}s" repeatCount="indefinite" path="${path}"/></circle>`;
const an = (attr, vals, dur, extra) => reduce() ? '' : `<animate attributeName="${attr}" values="${vals}" dur="${dur}s" repeatCount="indefinite" ${extra || ''}/>`;
const rot = (from, to, dur, cx, cy) => reduce() ? '' : `<animateTransform attributeName="transform" type="rotate" values="${from} ${cx} ${cy};${to} ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>`;
const sw = (a, b, dur, cx, cy) => reduce() ? '' : `<animateTransform attributeName="transform" type="rotate" values="${a} ${cx} ${cy};${b} ${cx} ${cy};${a} ${cx} ${cy}" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="${dur}s" repeatCount="indefinite"/>`;
const tr = (vals, dur, extra) => reduce() ? '' : `<animateTransform attributeName="transform" type="translate" values="${vals}" dur="${dur}s" repeatCount="indefinite" ${extra || ''}/>`;
function lfArt(n) {
 const W = 'stroke="#fff" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"', S2 = 'stroke="#fff" fill="none" stroke-width="2" stroke-linecap="round"';
 const loop = 'M40,30 H160 V90 H40 Z';
 const wave = (y, ph, amp) => { let d = `M${-80 + ph},${y}`; for (let x = -80; x <= 280; x += 20) d += ` Q${x + 10 + ph},${y + (((x / 20) % 2) ? amp : -amp)} ${x + 20 + ph},${y}`; return d; };
 const A = {
  1: `<path d="${loop}" ${W} stroke-dasharray="6 6" opacity=".5"/><path d="M40,30 H160" stroke="#ff8a80" stroke-width="5"/><path d="M160,90 H40" stroke="#bfe3ff" stroke-width="5"/>${[0, 1, 2, 3, 4, 5].map(i => mv(loop, 6, -i, 4.5)).join('')}<rect x="85" y="18" width="30" height="24" rx="5" fill="#ff8a80" stroke="#fff" stroke-width="2"/><rect x="85" y="78" width="30" height="24" rx="5" fill="#5fb4ee" stroke="#fff" stroke-width="2"/><circle cx="160" cy="60" r="13" fill="#0e1b26" stroke="#fff" stroke-width="2.5">${rot(0, 360, 2, 160, 60)}</circle><path d="M152,54 L168,60 L152,66" ${S2}/><path d="M34,52 L46,68 M46,52 L34,68" stroke="#fff" stroke-width="3"/>`,
  2: `<rect x="10" y="52" width="80" height="16" rx="4" fill="#d18a4b" stroke="#fff" stroke-width="2"/><rect x="110" y="52" width="80" height="16" rx="4" fill="#d18a4b" stroke="#fff" stroke-width="2"/><rect x="86" y="49" width="28" height="22" rx="5" fill="#ffd54f" stroke="#fff" stroke-width="2">${an('fill', '#ffd54f;#ff9800;#ffd54f', 1.2)}</rect><g transform="translate(100,40)"><path d="M0,0 C-10,-14 -4,-24 0,-36 C4,-24 10,-14 0,0Z" fill="#ff6d00">${an('d', 'M0,0 C-10,-14 -4,-24 0,-36 C4,-24 10,-14 0,0Z;M0,0 C-12,-12 -6,-28 2,-40 C6,-24 12,-14 0,0Z;M0,0 C-10,-14 -4,-24 0,-36 C4,-24 10,-14 0,0Z', .5)}</path><path d="M0,0 C-5,-8 -2,-14 0,-20 C2,-14 5,-8 0,0Z" fill="#ffe082"/></g>${[0, 1, 2, 3].map(i => reduce() ? '' : `<circle cx="${92 + i * 6}" cy="45" r="1.8" fill="#fff59d"><animate attributeName="cy" values="45;8" dur="${1 + i * .3}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="${1 + i * .3}s" repeatCount="indefinite"/></circle>`).join('')}`,
  3: `<path d="${loop}" ${W}/><rect x="30" y="48" width="20" height="24" fill="#0e1b26" stroke="#fff" stroke-width="2"/><path d="M36,56 h8 M40,52 v8 M36,66 h8" ${S2}/><path d="M85,30 l5,-8 l10,16 l10,-16 l10,16 l5,-8" stroke="#fff" stroke-width="3" fill="none" transform="translate(0,0)"/><circle cx="160" cy="60" r="12" fill="#ffd54f" stroke="#fff" stroke-width="2">${an('opacity', '.4;1;.4', 1.4)}</circle><path d="M152,52 L168,68 M168,52 L152,68" stroke="#0e1b26" stroke-width="2"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => mv(loop, 5, -i * .62, 3, '#bfe3ff')).join('')}`,
  4: `<path d="M0,60 H200" stroke="#fff" stroke-width="1" opacity=".4"/><g>${tr('0,0;-40,0', 1.2)}<path d="${wave(60, 0, 26)}" stroke="#fff" stroke-width="3.5" fill="none"/></g><g opacity=".6">${tr('-20,0;-60,0', 1.2)}<path d="${wave(60, 0, 26)}" stroke="#ffd54f" stroke-width="2" fill="none" stroke-dasharray="4 5"/></g><text x="12" y="22" fill="#fff" font-size="13" font-weight="800">~ 230 V · 50 Hz</text>`,
  5: `<g>${rot(0, 360, 6, 70, 60)}<circle cx="70" cy="60" r="26" ${W}/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<rect x="66" y="26" width="8" height="10" fill="#fff" transform="rotate(${a} 70 60)"/>`).join('')}<circle cx="70" cy="60" r="8" fill="#fff"/></g><g>${sw(25, -25, 2, 150, 60)}<path d="M150,60 L150,105" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M140,30 a14,14 0 1 0 20,0 l-4,10 h-12 z" fill="#fff"/></g>`,
  6: `<rect x="92" y="10" width="16" height="100" fill="#fff" opacity=".85"/><text x="20" y="24" fill="#fff" font-size="14" font-weight="800">${tx('warm', 'warm')}</text><text x="135" y="24" fill="#fff" font-size="14" font-weight="800">${tx('kalt', 'cold')}</text>${[35, 60, 85].map((y, i) => `<g>${tr('0,0;90,0', 2, `begin="${-i * .6}s"`)}<path d="M20,${y} h26 m-8,-6 l8,6 l-8,6" stroke="#ff8a80" stroke-width="4" fill="none" stroke-linecap="round">${an('opacity', '1;1;0', 2, `begin="${-i * .6}s"`)}</path></g>`).join('')}<rect x="165" y="35" width="10" height="60" rx="5" fill="#fff"/><rect x="167" y="60" width="6" height="33" rx="3" fill="#5fb4ee">${an('height', '33;20;33', 3)}${an('y', '60;73;60', 3)}</rect>`,
  7: `<path d="M10,40 H110 Q130,40 130,60 V90 H190" stroke="#fff" stroke-width="16" fill="none" stroke-linejoin="round" opacity=".9"/><path id="p7" d="M10,40 H110 Q130,40 130,60 V90 H190" stroke="#0d9488" stroke-width="10" fill="none"/>${[0, 1, 2, 3, 4, 5].map(i => mv('M10,40 H110 Q130,40 130,60 V90 H190', 3, -i * .5, 3.5, '#5eead4')).join('')}<text x="150" y="26" fill="#fff" font-size="13" font-weight="800">V̇ = A·v</text>`,
  8: `<rect x="90" y="18" width="20" height="84" fill="#fff" opacity=".85"/><rect x="56" y="18" width="88" height="84" rx="6" ${W}/>${[30, 44, 58, 72].map(y => `<path d="M48,${y} h16" stroke="#ffd54f" stroke-width="5" stroke-linecap="round"/>`).join('')}${[34, 50, 66, 82].map(y => `<path d="M136,${y} h16" stroke="#ffd54f" stroke-width="5" stroke-linecap="round"/>`).join('')}<rect x="66" y="28" width="68" height="64" rx="4" stroke="#5fb4ee" stroke-width="2.5" fill="none" stroke-dasharray="8 6">${an('stroke-dashoffset', '0;-28', 1)}</rect><text x="8" y="112" fill="#fff" font-size="11" font-weight="800">N₁</text><text x="176" y="112" fill="#fff" font-size="11" font-weight="800">N₂</text>`,
  9: `<rect x="30" y="58" width="44" height="34" rx="4" ${W}/><path d="M38,66 h28 M38,74 h28 M38,82 h28" ${S2}/><g>${tr('0,0;0,0;0,-14;0,-14;0,0', 2, 'keyTimes="0;.4;.5;.9;1"')}<rect x="24" y="34" width="56" height="10" rx="3" fill="#fff"/><path d="M40,44 v14" stroke="#fff" stroke-width="3"/></g><path d="M20,26 h18 M66,26 h18" stroke="#fff" stroke-width="4"/><path d="M84,26 H150 V50" ${S2}/><circle cx="150" cy="66" r="14" fill="#ffd54f" stroke="#fff" stroke-width="2">${an('opacity', '.25;.25;1;1;.25', 2, 'keyTimes="0;.45;.5;.9;1"')}</circle><path d="M142,58 L158,74 M158,58 L142,74" stroke="#0e1b26" stroke-width="2"/>`,
  10: `<circle cx="100" cy="64" r="44" fill="#0e1b26" stroke="#fff" stroke-width="4"/><path d="M68,90 A40,40 0 1 1 132,90" stroke="#5fb4ee" stroke-width="6" fill="none"/><path d="M118,96 A40,40 0 0 0 132,90" stroke="#ff8a80" stroke-width="6" fill="none"/>${[-120, -60, 0, 60, 120].map(a => `<path d="M100,30 v8" stroke="#fff" stroke-width="2" transform="rotate(${a} 100 64)"/>`).join('')}<g>${sw(-70, 55, 3, 100, 64)}<path d="M100,64 L100,30" stroke="#ff6d00" stroke-width="3.5" stroke-linecap="round"/></g><circle cx="100" cy="64" r="5" fill="#fff"/><text x="86" y="100" fill="#fff" font-size="10" font-weight="800">bar</text>`,
  11: `<rect x="10" y="30" width="180" height="20" rx="10" fill="#ff8a80" opacity=".85"/><rect x="10" y="70" width="180" height="20" rx="10" fill="#5fb4ee" opacity=".85"/>${[0, 1, 2, 3, 4].map(i => mv('M20,40 H180', 3, -i * .6, 4)).join('')}${[0, 1, 2, 3, 4].map(i => mv('M180,80 H20', 3, -i * .6, 4)).join('')}<path d="M150,22 l12,-4 l-12,-4" stroke="#fff" stroke-width="2.5" fill="none" transform="translate(0,4)"/><path d="M50,98 l-12,4 l12,4" stroke="#fff" stroke-width="2.5" fill="none" transform="translate(0,-2)"/><text x="62" y="64" fill="#fff" font-size="12" font-weight="800">${tx('Gegenstrom', 'Counterflow')}</text>`,
  12: `<rect x="70" y="8" width="60" height="64" rx="4" ${W}/><path d="M70,8 h60" stroke="#fff" stroke-width="5"/><g>${tr('0,0;0,22;0,0', 1.2)}<rect x="74" y="22" width="52" height="18" rx="3" fill="#fff"/></g><circle cx="100" cy="96" r="16" ${W}/><g>${rot(0, 360, 1.2, 100, 96)}<circle cx="100" cy="82" r="4" fill="#ffd54f"/></g><path d="M62,4 v8 M138,4 v8" stroke="#5fb4ee" stroke-width="4"/>`,
  13: `<path d="M0,60 H200" stroke="#fff" stroke-width="1" opacity=".35"/>${['#ff8a80', '#ffd54f', '#5fb4ee'].map((c, i) => `<g>${tr(`${-i * 13.3},0;${-i * 13.3 - 40},0`, 1.5)}<path d="${wave(60, 0, 28)}" stroke="${c}" stroke-width="3" fill="none"/></g>`).join('')}<text x="10" y="112" fill="#fff" font-size="12" font-weight="800">L1 · L2 · L3 – 120°</text>`,
  14: `<rect x="20" y="20" width="50" height="30" rx="6" ${W}/><text x="33" y="40" fill="#fff" font-size="12" font-weight="800">SPS</text><rect x="130" y="20" width="50" height="30" rx="6" ${W}/><text x="139" y="40" fill="#fff" font-size="11" font-weight="800">${tx('Strecke', 'Plant')}</text><path id="lp14" d="M70,35 H130 M155,50 V90 H45 V50" ${S2} stroke-dasharray="5 5"/>${[0, 1, 2].map(i => mv('M70,35 H130 L155,50 V90 H45 V50 L70,35', 3, -i, 4.5, '#ffd54f')).join('')}<text x="80" y="108" fill="#fff" font-size="11" font-weight="800">${tx('Ist → Soll', 'Actual → set')}</text>`,
  15: `<g>${rot(0, 360, 1, 50, 60)}${[0, 120, 240].map(a => `<path d="M50,60 C40,40 55,28 62,34 C66,40 58,52 50,60Z" fill="#fff" transform="rotate(${a} 50 60)"/>`).join('')}</g><circle cx="50" cy="60" r="34" ${S2}/>${[42, 60, 78].map((y, i) => `<g>${tr('0,0;60,0', 1.6, `begin="${-i * .5}s"`)}<path d="M90,${y} q10,-8 20,0 t20,0" stroke="#bfe3ff" stroke-width="3" fill="none" stroke-linecap="round">${an('opacity', '0;1;0', 1.6, `begin="${-i * .5}s"`)}</path></g>`).join('')}`,
  16: `<path d="M30,60 L70,28 L110,60 V100 H30 Z" ${W}/><path d="M60,100 V78 H80 V100" ${S2}/>${[0, 1, 2].map(i => `<g>${tr('0,0;0,-14', 1.4, `begin="${-i * .45}s"`)}<path d="M${52 + i * 12},70 q-4,-6 0,-12" stroke="#ff8a80" stroke-width="3" fill="none" stroke-linecap="round">${an('opacity', '1;0', 1.4, `begin="${-i * .45}s"`)}</path></g>`).join('')}<rect x="130" y="62" width="50" height="38" rx="6" ${W}/><g>${rot(0, 360, 1.4, 155, 81)}<path d="M155,81 l0,-12 M155,81 l10,7 M155,81 l-10,7" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g><path d="M110,82 H130" stroke="#ffd54f" stroke-width="3" stroke-dasharray="4 4">${an('stroke-dashoffset', '8;0', .6)}</path>`,
  17: `<g>${rot(0, 360, 8, 100, 60)}${[0, 120, 240].map(a => `<path d="M100,22 A38,38 0 0 1 133,41" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" transform="rotate(${a} 100 60)"/><path d="M128,32 l9,11 l-14,2 z" fill="#fff" transform="rotate(${a} 100 60)"/>`).join('')}</g><rect x="88" y="48" width="24" height="30" rx="5" fill="#5fb4ee" stroke="#fff" stroke-width="2"/><rect x="95" y="42" width="10" height="8" fill="#fff"/>`
 };
 const y = KC.FIELDS[n - 1][1], [c1, c2] = YC[y];
 return `<svg class="lfart" viewBox="0 0 200 120" aria-hidden="true"><defs><linearGradient id="g${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="200" height="120" rx="16" fill="url(#g${n})"/>${A[n] || ''}</svg>`;
}
const LFI = ['', '❄️', '🔥', '⚡', '🔌', '🔧', '📐', '🚰', '🧲', '🔁', '🎛️', '♨️', '⚙️', '〰️', '🤖', '🌬️', '🏭', '♻️'];

/* ---------- WiSo (Prüfung Teil 2) ---------- */
const lfLab = n => typeof n === 'number' ? `LF ${n}` : n;
const WPOOL = KC.WISO.map((q, i) => ({ id: `w${i}`, lf: 'WiSo', g: q.g, q: q.q, opts: q.o.map((o, j) => ({ t: o, ok: j === q.a })), why: q.why, src: q.src }));
function vWiso() {
 const done = WPOOL.filter(q => S.q[q.id]).length;
 return `<p class="crumb"><a href="#wissen">${tx('Wissen', 'Knowledge')}</a> › WiSo</p>
 <section class="wlf y4"><div class="wlf-art"><svg class="lfart" viewBox="0 0 200 120" aria-hidden="true"><defs><linearGradient id="gw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b21b6"/><stop offset="1" stop-color="#c4b5fd"/></linearGradient></defs><rect width="200" height="120" rx="16" fill="url(#gw)"/><g>${tr('0,0;0,-6;0,0', 2.4)}<rect x="60" y="30" width="80" height="62" rx="6" fill="#fff"/><path d="M72,46 h56 M72,58 h56 M72,70 h36" stroke="#7c3aed" stroke-width="4" stroke-linecap="round"/><circle cx="124" cy="78" r="9" fill="#ffd54f"/></g><g>${rot(-12, 12, 1.6, 40, 90)}<path d="M28,96 l24,-24 m-4,-8 l12,12" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g></svg></div>
 <div class="wlf-txt"><span class="wlf-n" style="background:linear-gradient(120deg,#5b21b6,#a78bfa)">WiSo</span><h1>${tx('Wirtschafts- und Sozialkunde', 'Economics and social studies')}</h1><p class="muted">${tx('Prüfungsbereich in Teil 2 (60 Min., 10 %) – nicht in Teil 1.', 'Exam area in part 2 (60 min, 10 %) – not in part 1.')} · ${done}/${WPOOL.length} ${tx('sicher', 'mastered')}</p>
 <div class="row"><a class="btn pri" href="#spiel-wiso">✍️ ${tx('WiSo üben', 'Practise')}</a></div></div></section>
 <p class="note box">${tx('Rechtsstand zeitabhängig – geprüft am Prüfdatum. Konkrete Beträge (z. B. Mindestvergütung, Beitragssätze) ändern sich regelmäßig und stehen deshalb nicht in den Fragen.', 'Legal status is time-dependent – checked on the check date. Specific amounts (e.g. minimum pay, contribution rates) change regularly and are therefore not in the questions.')}</p>${srcMini(['vo'])}
 ${Object.entries(KC.WISO_GROUPS).map(([g, t], i) => `<details class="chap" style="--i:${i}" ${i === 0 ? 'open' : ''}><summary><span class="chn">${i + 1}</span><span class="cht">${t[S.lang === 'de' ? 0 : 1]}</span><span class="chc">${WPOOL.filter(q => q.g === g).length}</span><span class="chv" aria-hidden="true">⌄</span></summary><div class="chb"><div class="fgrid">${WPOOL.filter(q => q.g === g).map(fact).join('')}</div></div></details>`).join('')}`;
}

/* ---------- Wissen: Übersicht, Lernfeld-Seiten, Suche ---------- */
const srcMini = ids => ids && ids.length ? `<details class="srcd"><summary>📎 ${ids.length > 1 ? `${ids.length} ${tx('Quellen', 'sources')}` : tx('Quelle', 'Source')}</summary>${srcChips(ids)}</details>` : '';
const fact = (q, i) => `<div class="fc" style="--i:${i || 0}"><p class="fq">${esc(L(q.q))}</p><p class="fa">✓ ${esc(L(q.opts.find(o => o.ok).t))}</p><details class="why"><summary>${tx('Warum?', 'Why?')}</summary><p>${esc(L(q.why))}</p>${srcChips(q.src)}</details></div>`;
const formRow = f => `<div class="frow"><div><b>${esc(fname(f))}</b>${f.fn ? `<p class="muted small">${esc(f.fn[S.lang === 'de' ? 2 : 3])}</p>` : ''}</div><code class="fml">${esc(L(f.how))}</code>${srcMini(f.src)}</div>`;
const lfFacts = n => POOL.filter(q => q.lf === n).length;
function wChapters(n) {
 if (n === 1) return [...UN.map(u => ({ t: u.title, blocks: u.blocks, qs: POOL.filter(q => q.unit === u.id) })), { t: { de: 'Weitere Fragen zu LF 1', en: 'More questions on LF 1' }, blocks: [], qs: POOL.filter(q => q.lf === 1 && !q.unit) }];
 return CHAPS[n].map((c, i) => ({ t: c.t, blocks: [], qs: c.qs, lek: `#lek-${n}-${i}` }));
}
function vWissenHub() {
 return `<section class="whero"><div><p class="kicker">${tx('Nachschlagen', 'Look up')}</p><h1>${tx('Wissen', 'Knowledge')}</h1><p class="lead">${tx('Wähle ein Lernfeld oder such direkt nach einem Begriff.', 'Pick a learning field or search directly.')}</p></div>
 <form class="qs wsearch" role="search" onsubmit="return false"><label class="sr" for="wsi">${tx('Im Wissen suchen', 'Search knowledge')}</label><input id="wsi" type="search" placeholder="${tx('z. B. Überhitzung, Schütz, U-Wert …', 'e.g. superheat, contactor, U-value …')}" autocomplete="off" value="${esc(wq)}"></form></section>
 <div id="wres" aria-live="polite">${wq ? wResults(wq) : ''}</div>
 <div class="wquick">
  <a class="wq q1" href="#formeln" style="--i:0"><span aria-hidden="true">🧮</span><b>${tx('Formeln', 'Formulas')}</b><small>${FORMS.length}</small></a>
  <a class="wq q2" href="#videos" style="--i:1"><span aria-hidden="true">▶</span><b>${tx('Videos', 'Videos')}</b><small>${tx('geprüft', 'checked')}</small></a>
  <a class="wq q3" href="#suche" style="--i:2"><span aria-hidden="true">📘</span><b>${tx('Begriffe', 'Terms')}</b><small>${TERMS.length}</small></a>
  <a class="wq q5" href="#eigene" style="--i:4"><span aria-hidden="true">🗂️</span><b>${tx('Eigene', 'Own')}</b><small>${OWN().cards.length} ${tx('Karten', 'cards')}</small></a>
  <a class="wq q4" href="lernzettel-gp1.pdf" target="_blank" rel="noopener" style="--i:3"><span aria-hidden="true">📄</span><b>PDF</b><small>LF 1–10</small></a>
 </div>
 ${[1, 2, 3, 4].map(y => `<h2 class="sec ysec y${y}"><span></span>${y}. ${tx('Ausbildungsjahr', 'training year')}${y <= 2 ? ` <em class="gptag">${tx('Prüfung Teil 1', 'Exam part 1')}</em>` : ''}</h2>
 <div class="wtiles">${KC.FIELDS.filter(f => f[1] === y).map((f, i) => `<a class="wt y${y} ${lfPct(f[0]) >= 80 ? 'frozen' : ''}" href="#wissen-${f[0]}" style="--i:${i}"><span class="wtn">${f[0]}</span><span class="wti" aria-hidden="true">${LFI[f[0]]}</span><b>${esc(fieldTitle(f[0]))}</b><small>${lfFacts(f[0])} ${tx('Fakten', 'facts')} · ${TERMS.filter(t => t.lf === f[0]).length} ${tx('Begriffe', 'terms')}</small><i class="wtp" style="--w:${lfPct(f[0])}%"></i></a>`).join('')}</div>`).join('')}
 <h2 class="sec ysec"><span style="background:#7c3aed"></span>${tx('Prüfung Teil 2', 'Exam part 2')}</h2><div class="wtiles"><a class="wt" href="#wiso" style="--yc:#5b21b6;--yc2:#a78bfa"><span class="wtn">⚖️</span><span class="wti" aria-hidden="true">💶</span><b>${tx('Wirtschafts- und Sozialkunde', 'Economics and social studies')}</b><small>${WPOOL.length} ${tx('Fakten', 'facts')} · ${tx('Ausbildungsrecht, Sozialversicherung, Tarif', 'training law, social insurance, bargaining')}</small><i class="wtp" style="--w:${Math.round(WPOOL.filter(q => S.q[q.id]).length / WPOOL.length * 100)}%"></i></a></div>`;
}
let wq = '';
function wResults(q) {
 const s = q.trim().toLowerCase(); if (s.length < 2) return '';
 const hit = t => String(t).toLowerCase().includes(s);
 const qs = [...POOL, ...WPOOL].filter(x => hit(L(x.q)) || hit(L(x.opts.find(o => o.ok).t)) || hit(L(x.why))).slice(0, 12);
 const ts = TERMS.filter(t => t.k.some(hit) || hit(L(t.s))).slice(0, 8);
 const fs = FORMS.filter(f => hit(fname(f)) || hit(L(f.how)));
 if (!qs.length && !ts.length && !fs.length) return `<p class="muted">${tx('Nichts gefunden. Versuch ein anderes Wort.', 'Nothing found. Try another word.')}</p>`;
 const mark = t => esc(t).replace(new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), m => `<mark>${m}</mark>`);
 return `<div class="wrbox">${fs.map(formRow).join('')}${ts.map((t, i) => `<div class="fc" style="--i:${i}"><p class="fq">📘 ${mark(t.k[S.lang === 'de' ? 0 : Math.min(1, t.k.length - 1)])} <a class="lfb" href="#wissen-${t.lf}">LF ${t.lf}</a></p><p>${mark(L(t.s))}</p>${srcMini(t.src)}</div>`).join('')}${qs.map((x, i) => `<div class="fc" style="--i:${i}"><p class="fq">${mark(L(x.q))} <a class="lfb" href="${typeof x.lf === 'number' ? `#wissen-${x.lf}` : '#wiso'}">${lfLab(x.lf)}</a></p><p class="fa">✓ ${mark(L(x.opts.find(o => o.ok).t))}</p><details class="why"><summary>${tx('Warum?', 'Why?')}</summary><p>${esc(L(x.why))}</p>${srcChips(x.src)}</details></div>`).join('')}</div>`;
}
function vWissen(n) {
 if (!n) return vWissenHub();
 const f = KC.FIELDS[n - 1], y = f[1], terms = TERMS.filter(t => t.lf === n), fs = FORMS.filter(x => x.lf === n), vids = vidsFor(n), ch = wChapters(n), topics = KC.TOPICS[n];
 const tabs = [['ov', tx('Überblick', 'Overview')], ['ch', `${tx('Kapitel', 'Chapters')} ${ch.length}`], fs.length && ['fo', `${tx('Formeln', 'Formulas')} ${fs.length}`], terms.length && ['te', `${tx('Begriffe', 'Terms')} ${terms.length}`], vids.length && ['vi', `Videos ${vids.length}`]].filter(Boolean);
 return `<p class="crumb"><a href="#wissen">${tx('Wissen', 'Knowledge')}</a> › LF ${n}</p>
 <section class="wlf y${y}"><div class="wlf-art">${lfArt(n)}</div><div class="wlf-txt"><span class="wlf-n">LF ${n}</span><h1>${esc(fieldTitle(n))}</h1><p class="muted">${tx(`${y}. Ausbildungsjahr · ${f[2]} Std.`, `Year ${y} · ${f[2]} h`)} · ${lfPct(n)} % ${tx('sicher', 'mastered')}</p>
 <div class="row"><a class="btn pri" href="${n === 1 ? '#lf1-u1' : `#lek-${n}-0`}">📖 ${tx('Lektion starten', 'Start lesson')}</a><a class="btn" href="#ueben-${n}">✍️ ${tx('Üben', 'Practise')}</a></div></div></section>
 <nav class="wtabs" aria-label="${tx('Abschnitte', 'Sections')}">${tabs.map(([id, t]) => `<button class="wtab" data-jump="w-${id}">${t}</button>`).join('')}</nav>
 <section id="w-ov" class="wsec"><h2 class="sec">${tx('Überblick', 'Overview')}</h2>${topics ? `<div class="topics">${topics.split('; ').map((t, i) => `<span style="--i:${i}">${esc(t)}</span>`).join('')}</div>${srcMini([n === 1 ? 'rlp9' : `rlp${n}`])}` : ''}</section>
 <section id="w-ch" class="wsec"><div class="secrow"><h2 class="sec">${tx('Kapitel', 'Chapters')}</h2><button class="btn small" data-act="w-all">${tx('Alle aufklappen', 'Expand all')}</button></div>
 ${ch.map((c, i) => `<details class="chap" style="--i:${i}" ${i === 0 ? 'open' : ''}><summary><span class="chn">${i + 1}</span><span class="cht">${esc(L(c.t))}</span><span class="chc">${c.qs.length}</span><span class="chv" aria-hidden="true">⌄</span></summary><div class="chb">
  ${c.blocks.map(b => `<div class="blk">${b.own ? `<span class="tag own">${tx('Eigenes Lernbeispiel', 'Own learning example')}</span>` : ''}<p>${L(b)}</p>${srcMini(b.src)}</div>`).join('')}
  <div class="fgrid">${c.qs.map(fact).join('')}</div>${c.lek ? `<a class="btn small" href="${c.lek}">📖 ${tx('Als Lektion lernen', 'Learn as lesson')} →</a>` : ''}</div></details>`).join('')}</section>
 ${fs.length ? `<section id="w-fo" class="wsec"><h2 class="sec">${tx('Formeln', 'Formulas')}</h2>${fs.map(formRow).join('')}<a class="btn small" href="#spiel-rechnen-${n}">🧮 ${tx('Rechnen üben', 'Practise calculations')}</a></section>` : ''}
 ${terms.length ? `<section id="w-te" class="wsec"><h2 class="sec">${tx('Begriffe', 'Terms')}</h2><div class="tchips">${terms.map((t, i) => `<details class="tchip" style="--i:${i}"><summary>${esc(t.k[S.lang === 'de' ? 0 : Math.min(1, t.k.length - 1)])}</summary><p>${esc(L(t.s))}</p>${srcMini(t.src)}</details>`).join('')}</div></section>` : ''}
 ${vids.length ? `<section id="w-vi" class="wsec"><h2 class="sec">Videos</h2><div class="vids">${vids.map(vidCard).join('')}</div></section>` : ''}
 <div class="row lekfoot">${n > 1 ? `<a class="btn" href="#wissen-${n - 1}">← LF ${n - 1}</a>` : '<span></span>'}${n < 17 ? `<a class="btn pri" href="#wissen-${n + 1}">LF ${n + 1} →</a>` : ''}</div>`;
}

function vFormeln() {
 const lfs = [...new Set(FORMS.map(f => f.lf))];
 return `<p class="crumb"><a href="#wissen">${tx('Wissen', 'Knowledge')}</a> › ${tx('Formelsammlung', 'Formula sheet')}</p><h1>${tx('Formelsammlung', 'Formula sheet')}</h1><p class="lead">${tx('Alle Formeln aus dem Rechentrainer – mit Bedeutung der Zeichen und Quelle.', 'All formulas from the calculation trainer – with symbol meanings and sources.')}</p>
 ${lfs.map(n => `<h2 class="sec">LF ${n}: ${esc(fieldTitle(n))}</h2>${FORMS.filter(f => f.lf === n).map(formRow).join('')}<a class="btn" href="#spiel-rechnen-${n}">🧮 ${tx('Üben', 'Practise')} LF ${n}</a>`).join('')}`;
}


/* ---------- Videos & Links ---------- */
const VST = { ok: ['✅', 'Geprüft: passt', 'Checked: fits'], hint: ['⚠️', 'Geprüft: mit Korrektur', 'Checked: with correction'], info: ['ℹ️', 'Nur Thema geprüft', 'Topic checked only'] };
const vidCard = v => `<article class="vid s-${v.s}"><div class="vtop"><span class="vbadge">${VST[v.s][0]} ${VST[v.s][S.lang === 'de' ? 1 : 2]}</span><span class="muted small">${esc(v.who)} · ${esc(v.len)} · ${esc(v.lang[S.lang === 'de' ? 0 : 1])}</span></div>
 <h3><a href="${esc(v.u)}" target="_blank" rel="noopener">▶ ${esc(v.t[S.lang === 'de' ? 0 : 1])}<span class="sr"> ${tx('(öffnet extern)', '(opens externally)')}</span></a></h3><p class="${v.s === 'hint' ? 'vnote' : 'muted'}">${esc(v.n[S.lang === 'de' ? 0 : 1])}</p>
 <p class="small muted">${v.lf[0] ? `LF ${v.lf.join(', ')}` : tx('Alle Lernfelder', 'All fields')} · ${tx('geprüft', 'checked')} ${fmtDate(KC.CHECKED)}</p></article>`;
const vidsFor = n => KC.VIDEOS.filter(v => v.lf.includes(n));
function vVideos() {
 const lfs = [...new Set(KC.VIDEOS.flatMap(v => v.lf))].filter(Boolean).sort((a, b) => a - b);
 return `<p class="crumb"><a href="#wissen">${tx('Wissen', 'Knowledge')}</a> › ${tx('Videos & Links', 'Videos & links')}</p><h1>${tx('Videos & Links', 'Videos & links')}</h1>
 <p class="lead">${tx('Fachvideos und Lernseiten von außen – jede Seite habe ich geöffnet und fachlich geprüft. Wo etwas ungenau oder falsch ist, steht die Korrektur direkt dabei.', 'External videos and learning pages – I opened and checked every page. Where something is imprecise or wrong, the correction is shown right there.')}</p>
 <p class="note box">${tx('Geprüft wurde jeweils der Text auf der Seite; vom Video selbst nur, dass es existiert und zum Thema passt. Die Inhalte gehören den Anbietern, die App verlinkt nur. YouTube und Hersteller setzen eigene Cookies.', 'I checked the text on each page; for the video itself only that it exists and fits the topic. Content belongs to the providers; the app only links. YouTube and manufacturers set their own cookies.')}</p>
 <h2 class="sec">${tx('Für alle Lernfelder', 'For all fields')}</h2><div class="vids">${KC.VIDEOS.filter(v => !v.lf[0]).map(vidCard).join('')}</div>
 ${lfs.map(n => `<h2 class="sec">LF ${n}: ${esc(fieldTitle(n))}</h2><div class="vids">${vidsFor(n).map(vidCard).join('')}</div>`).join('')}
 <h2 class="sec">${tx('Bewusst nicht aufgenommen', 'Deliberately left out')}</h2><ul class="clean">${KC.VIDEOS_OUT.map(v => `<li><b>${esc(v.t[S.lang === 'de' ? 0 : 1])}</b> – ${esc(v.n[S.lang === 'de' ? 0 : 1])}</li>`).join('')}</ul>`;
}


/* ---------- Termine & Countdown ---------- */
const KINDS = { klausur: ['📝', 'Klausur', 'Test'], pruefung: ['🎯', 'Prüfung', 'Exam'], sonst: ['📌', 'Termin', 'Date'] };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function allDates() {
 const out = (S.dates || []).map(d => Object.assign({}, d));
 if (S.exam && S.exam.date) out.push({ id: 'gp1', name: S.exam.name || tx('Prüfung Teil 1', 'Exam part 1'), date: S.exam.date, time: '08:00', kind: 'pruefung', fixed: true });
 return out.sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
}
const dtOf = d => new Date(`${d.date}T${d.time || '08:00'}:00`);
const nextDate = () => allDates().find(d => dtOf(d) > new Date());
function cdParts(ms) { const s = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60]; }
function countdownCard(d, big) {
 if (!d) return `<section class="card cdcard empty"><h2>⏳ ${tx('Countdown', 'Countdown')}</h2><p class="muted">${tx('Trag deine nächste Klausur ein – dann läuft hier der Countdown.', 'Add your next test – the countdown runs here.')}</p><a class="btn pri" href="#termine">+ ${tx('Termin eintragen', 'Add date')}</a></section>`;
 const ms = dtOf(d) - new Date(), [D, H, M, Sx] = cdParts(ms), urgent = ms < 3 * 864e5, k = KINDS[d.kind] || KINDS.sonst;
 const open = d.lf ? byLf(d.lf).filter(q => !S.q[q.id]).length : 0, perDay = d.lf && D > 0 ? Math.ceil(open / D) : open;
 const cell = (v, l, id) => `<div class="cdc"><b id="${id}" class="flip">${String(v).padStart(2, '0')}</b><small>${l}</small></div>`;
 return `<section class="card cdcard ${urgent ? 'urgent' : ''} ${big ? 'big' : ''}" data-cd="${d.date}T${d.time || '08:00'}"><div class="cdhead"><span class="cdk">${k[0]} ${k[S.lang === 'de' ? 1 : 2]}</span><h2>${esc(d.name)}</h2><p class="muted small">${fmtDate(d.date)}${d.time ? ` · ${d.time}` : ''}${d.lf ? ` · LF ${d.lf}` : ''}</p></div>
 <div class="cdgrid">${cell(D, tx('Tage', 'days'), 'cdD')}${cell(H, tx('Std', 'hrs'), 'cdH')}${cell(M, 'Min', 'cdM')}${cell(Sx, tx('Sek', 'sec'), 'cdS')}</div>
 ${d.lf ? `<p class="cdplan">${open ? tx(`Noch ${open} Fragen in LF ${d.lf} offen – das sind etwa <b>${perDay} pro Tag</b>.`, `${open} questions left in LF ${d.lf} – about <b>${perDay} per day</b>.`) : tx(`Alle Fragen in LF ${d.lf} sicher – wiederhole mit der Blitzrunde.`, `All LF ${d.lf} questions mastered – review with the lightning round.`)}</p>` : ''}
 <div class="row"><a class="btn pri" href="${d.lf ? `#ueben-${d.lf}` : d.kind === 'pruefung' ? '#gp1' : '#spiel-mix'}">🚀 ${tx('Jetzt dafür lernen', 'Study for it now')}</a><a class="btn" href="#termine">📅 ${tx('Alle Termine', 'All dates')}</a></div></section>`;
}
function tickCountdowns() {
 const els = view.querySelectorAll('[data-cd]'); if (!els.length) return;
 const id = setInterval(() => {
  view.querySelectorAll('[data-cd]').forEach(c => {
   const [D, H, M, Sx] = cdParts(new Date(c.dataset.cd + ':00') - new Date());
   [['cdD', D], ['cdH', H], ['cdM', M], ['cdS', Sx]].forEach(([k, v]) => { const e = c.querySelector('#' + k); if (!e) return; const t = String(v).padStart(2, '0'); if (e.textContent !== t) { e.textContent = t; if (!reduce()) { e.classList.remove('tick'); void e.offsetWidth; e.classList.add('tick'); } } });
  });
 }, 1000);
 timers.push(id);
}
function vTermine() {
 const ds = allDates(), now = new Date();
 return `<h1>${tx('Termine', 'Dates')}</h1><p class="lead">${tx('Klausuren und Prüfungen mit Countdown. Bleibt nur auf diesem Gerät.', 'Tests and exams with countdown. Stays on this device only.')}</p>
 ${countdownCard(nextDate(), true)}
 <section class="card"><h2>+ ${tx('Neuer Termin', 'New date')}</h2><form id="datef" class="dform">
  <label>${tx('Bezeichnung', 'Name')}<input name="n" required maxlength="60" placeholder="${tx('z. B. Klausur Elektrotechnik', 'e.g. Electrical test')}"></label>
  <label>${tx('Datum', 'Date')}<input name="d" type="date" required></label><label>${tx('Uhrzeit', 'Time')}<input name="t" type="time" value="08:00"></label>
  <label>${tx('Art', 'Type')}<select name="k">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}">${v[0]} ${v[S.lang === 'de' ? 1 : 2]}</option>`).join('')}</select></label>
  <label>${tx('Lernfeld (optional)', 'Field (optional)')}<select name="lf"><option value="">–</option>${KC.FIELDS.map(f => `<option value="${f[0]}">LF ${f[0]}</option>`).join('')}</select></label>
  <button class="btn pri" type="submit">${tx('Speichern', 'Save')}</button></form>
  <p class="note">${tx('Mit Lernfeld rechnet die App aus, wie viele Fragen du pro Tag schaffen solltest.', 'With a field, the app works out how many questions per day you should do.')}</p></section>
 <section class="card"><h2>${tx('Deine Termine', 'Your dates')}</h2>${ds.length ? `<ul class="dlist">${ds.map((d, i) => { const past = dtOf(d) < now, days = Math.ceil((dtOf(d) - now) / 864e5), k = KINDS[d.kind] || KINDS.sonst; return `<li class="${past ? 'past' : ''}" style="--i:${i}"><span class="dk">${k[0]}</span><div><b>${esc(d.name)}</b><small class="muted">${fmtDate(d.date)}${d.time ? ` · ${d.time}` : ''}${d.lf ? ` · LF ${d.lf}` : ''}</small></div><span class="dd ${days <= 3 && !past ? 'hot' : ''}">${past ? tx('vorbei', 'past') : days === 0 ? tx('heute', 'today') : `${days} ${tx('T.', 'd')}`}</span>${d.fixed ? '' : `<button class="btn small ghost" data-deldate="${d.id}" aria-label="${tx('Löschen', 'Delete')}">✕</button>`}</li>`; }).join('')}</ul>` : `<p class="muted">${tx('Noch keine Termine.', 'No dates yet.')}</p>`}</section>`;
}

/* ---------- Eigene Materialien → Lernkarten (regelbasiert, ohne KI) ---------- */
const STOP = new Set('Der Die Das Ein Eine Einer Eines Dem Den Des Und Oder Aber Wenn Weil Dann Dabei Damit Diese Dieser Dieses Bei Mit Von Für Aus Nach Zum Zur Im In An Auf Es Er Sie Wir Man Hier Dort Auch Noch Nicht Kein Keine Wie Was Wer Wo Alle Jede Jeder Beim Durch Über Unter Zwischen Somit Also Außerdem Beispiel Zum Hinweis Achtung Seite Kapitel'.split(' '));
const NUMRE = /(\d+(?:[.,]\d+)?)\s?(°C|K|bar|mbar|Pa|kPa|V|kV|mV|A|mA|W|kW|Wh|kWh|Hz|Ω|kΩ|µF|mm²|mm|cm|m³\/h|m³|m²|m|kg|g|l|h|min|s|%|°)(?![\wäöüß])/;
/* Text aus .txt, PDF (pdf.js) und Fotos (Tesseract-OCR) – alles läuft auf dem Gerät */
const isPdf = f => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name), isImg = f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name);
function tidyText(t) {
 return t.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/(\p{Ll})-\n(\p{Ll})/gu, '$1$2').replace(/([^\n.:!?;])\n(?=\p{Ll})/gu, '$1 ').replace(/\n{3,}/g, '\n\n').split('\n').map(l => l.trim()).join('\n').trim();
}
let PDFJS = null;
async function pdfLib() { if (!PDFJS) { PDFJS = await import('./lib/pdf.mjs'); PDFJS.GlobalWorkerOptions.workerSrc = new URL('lib/pdf.worker.mjs', location.href).href; } return PDFJS; }
let OCRW = null;
function ocrImage(blob, prog) {
 return new Promise(async (res, rej) => {
  if (!OCRW) OCRW = new Worker('lib/ocr-worker.js');
  OCRW.onmessage = e => { const m = e.data; if (m.t === 's') prog(m.s === 'load' ? tx('Texterkennung wird geladen …', 'Loading text recognition …') : tx('Text wird erkannt …', 'Recognising text …')); else if (m.t === 'p') prog(`${tx('Text wird erkannt', 'Recognising text')} … ${Math.round(m.p * 100)} %`); else if (m.t === 'done') res(m.text || ''); else if (m.t === 'err') rej(new Error(m.e)); };
  OCRW.onerror = () => { OCRW = null; rej(new Error('worker')); };
  OCRW.postMessage({ img: await blob.arrayBuffer() });
 });
}
async function imgToPng(src, max) {
 const bmp = src instanceof HTMLCanvasElement ? src : await createImageBitmap(src, { imageOrientation: 'from-image' });
 const sc = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
 c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
 const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.filter = 'grayscale(1) contrast(1.3)'; g.drawImage(bmp, 0, 0, c.width, c.height);
 return new Promise(r => c.toBlob(r, 'image/png'));
}
async function pdfText(file, prog) {
 const lib = await pdfLib(), doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise, n = Math.min(doc.numPages, 40), out = [];
 let ocrPages = 0;
 for (let p = 1; p <= n; p++) {
  prog(`${file.name}: ${tx('Seite', 'page')} ${p}/${n}`);
  const page = await doc.getPage(p), tc = await page.getTextContent();
  let t = tc.items.map(it => it.str + (it.hasEOL ? '\n' : '')).join('');
  if (t.replace(/\s/g, '').length < 25 && ocrPages < 10) { /* gescannte Seite: als Bild erkennen */
   ocrPages++;
   const vp = page.getViewport({ scale: 2 }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
   await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
   t = await ocrImage(await imgToPng(c, 2200), m => prog(`${file.name}, ${tx('Seite', 'page')} ${p}: ${m}`));
  }
  out.push(t);
 }
 return { text: tidyText(out.join('\n\n')), more: doc.numPages > n, ocr: ocrPages };
}
async function readTextFiles(files, done, err, prog = () => { }) {
 const list = [...files].slice(0, 20);
 if (list.some(f => !isPdf(f) && !isImg(f) && f.size > 400000)) return err(tx('Eine Textdatei ist zu groß (max. 400 KB pro Datei).', 'A text file is too large (max. 400 KB each).'));
 if (list.some(f => f.size > 25e6)) return err(tx('Eine Datei ist zu groß (max. 25 MB).', 'A file is too large (max. 25 MB).'));
 const rs = [];
 for (const f of list) {
  try {
   if (isPdf(f)) { const r = await pdfText(f, prog); rs.push({ name: f.name, text: r.text, ocr: r.ocr > 0, more: r.more }); }
   else if (isImg(f)) { prog(`${f.name}: ${tx('Bild wird vorbereitet …', 'Preparing image …')}`); const t = await ocrImage(await imgToPng(f, 2200), m => prog(`${f.name}: ${m}`)); rs.push({ name: f.name, text: tidyText(t), ocr: true }); }
   else rs.push({ name: f.name, text: await f.text() });
  } catch (e) { rs.push({ name: f.name, text: '', fail: true }); }
 }
 done(rs);
}
function readInfo(rs) {
 const fail = rs.filter(r => r.fail || !r.text.trim()), ocr = rs.some(r => r.ocr && r.text.trim()), more = rs.some(r => r.more);
 return `<p class="muted small">${rs.length - fail.length} ${tx(rs.length - fail.length === 1 ? 'Datei gelesen' : 'Dateien gelesen', 'file(s) read')}.${ocr ? ` <b>${tx('Text aus Fotos/Scans wurde automatisch erkannt – bitte kurz prüfen und Fehler korrigieren.', 'Text from photos/scans was recognised automatically – please check and fix errors.')}</b>` : ''}${more ? ` ${tx('Nur die ersten 40 Seiten wurden gelesen.', 'Only the first 40 pages were read.')}` : ''}</p>${fail.length ? `<p class="not">${tx('Kein Text gefunden in', 'No text found in')}: ${fail.map(r => esc(r.name)).join(', ')}${tx(' – Handschrift kann die App leider nicht lesen.', ' – the app cannot read handwriting.')}</p>` : ''}`;
}
function makeCards(text, matId) {
 const cards = [], seen = new Set(), add = c => { const k = c.q + '|' + c.a; if (!seen.has(k) && cards.length < 80) { seen.add(k); cards.push(Object.assign({ id: uid(), mat: matId, ok: 0, bad: 0 }, c)); } };
 const lines = text.replace(/\r/g, '').split('\n').map(l => l.trim()).filter(Boolean);
 const defs = [], sents = [];
 lines.forEach(l => {
  const m = l.match(/^[-•*\d.)\s]*([^:=–—]{2,60}?)\s*(?::|=|–|—|\s-\s)\s*(.{3,})$/);
  if (m && m[1].trim().split(/\s+/).length <= 6 && !/^\d/.test(m[1].trim())) defs.push([m[1].trim(), m[2].trim()]);
  else l.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9])/).forEach(s => { const w = s.split(/\s+/).length; if (w >= 5 && w <= 45) sents.push(s.trim()); });
 });
 defs.forEach(([k, v]) => { add({ type: 'self', q: tx(`Was bedeutet „${k}“?`, `What does “${k}” mean?`), a: v, from: `${k}: ${v}` }); if (v.length <= 90) add({ type: 'self', q: v, a: k, rev: 1, from: `${k}: ${v}` }); });
 const termPool = defs.map(d => d[0]);
 const cand = sents.map(s => {
  const n = s.match(NUMRE);
  if (n) return { s, kind: 'num', ans: n[0], num: parseFloat(n[1].replace(',', '.')), unit: n[2], dec: (n[1].split(/[.,]/)[1] || '').length, sep: n[1].includes(',') ? ',' : '.' };
  const words = s.split(/\s+/).slice(1).map(w => w.replace(/^[„"(]+|[)",.;:!?“”]+$/g, '')).filter(w => /^[A-ZÄÖÜ][a-zäöüß\-]{5,}$/.test(w) && !STOP.has(w));
  if (!words.length) return null;
  const w = words.sort((a, b) => b.length - a.length)[0]; return { s, kind: 'word', ans: w };
 }).filter(Boolean);
 const words = [...new Set(cand.filter(c => c.kind === 'word').map(c => c.ans).concat(termPool.filter(t => !/\s/.test(t))))];
 cand.forEach(c => {
  const cloze = c.s.replace(c.ans, '_____');
  let opts = [];
  if (c.kind === 'num') {
   const f = v => { const t = v.toFixed(c.dec); return (c.sep === ',' ? t.replace('.', ',') : t) + (c.unit ? ' ' + c.unit : ''); };
   const alt = [c.num * 2, c.num / 2, c.num * 10, c.num + (c.num >= 10 ? 10 : 1), Math.max(0, c.num - (c.num >= 10 ? 10 : 1))].filter(v => v > 0 && Math.abs(v - c.num) > 1e-9).map(f);
   const right = f(c.num); opts = [...new Set(alt)].filter(o => o !== right).slice(0, 2);
   if (opts.length === 2) add({ type: 'mc', q: cloze, a: right, opts, from: c.s });
  } else {
   opts = shuffle(words.filter(w => w !== c.ans && w.toLowerCase() !== c.ans.toLowerCase())).slice(0, 2);
   add(opts.length === 2 ? { type: 'mc', q: cloze, a: c.ans, opts, from: c.s } : { type: 'self', q: cloze, a: c.ans, from: c.s });
  }
 });
 return cards;
}
const OWN = () => (S.own = S.own || { mats: [], cards: [] });
let OWNRUN = null;
function startOwn(matId) {
 const pool = OWN().cards.filter(c => !matId || c.mat === matId);
 const score = c => (c.bad - c.ok) * 2 + (c.ok + c.bad === 0 ? 3 : 0) + Math.random() * 2;
 OWNRUN = { mat: matId, list: pool.slice().sort((a, b) => score(b) - score(a)).slice(0, 10).map(c => Object.assign({}, c, { opts2: c.type === 'mc' ? shuffle([c.a, ...c.opts]) : null })), i: 0, open: false, picked: null, score: 0 };
}
function vOwnRun() {
 const R = OWNRUN; if (!R || !R.list.length) return `<div class="endcard"><p class="big">${tx('Noch keine Karten.', 'No cards yet.')}</p><a class="btn pri" href="#eigene">${tx('Material hinzufügen', 'Add material')}</a></div>`;
 if (R.i >= R.list.length) return `<div class="endcard pop"><span class="medal big" aria-hidden="true">${R.score >= R.list.length * .8 ? '🏆' : '💪'}</span><p class="big">${R.score} / ${R.list.length} ${tx('gewusst', 'known')}</p><div class="row center"><button class="btn pri" data-act="own-again">${tx('Nochmal', 'Again')}</button><a class="btn" href="#eigene">${tx('Zurück', 'Back')}</a></div></div>`;
 const c = R.list[R.i], mat = OWN().mats.find(m => m.id === c.mat);
 const reveal = R.open ? `<div class="mka unfold" style="padding:0"><p class="mkans">✓ ${esc(c.a)}</p>${c.from ? `<p class="muted small">${tx('Aus deinem Material', 'From your material')}${mat ? ` „${esc(mat.title)}“` : ''}: ${esc(c.from)}</p>` : ''}</div>` : '';
 let body;
 if (c.type === 'mc') body = `<div class="opts">${c.opts2.map(o => `<button class="opt ${R.open ? (o === c.a ? 'ok' : o === R.picked ? 'no' : '') : ''}" data-ownopt="${esc(o)}" ${R.open ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>${reveal}${R.open ? `<button class="btn pri" data-act="own-next">${tx('Weiter', 'Next')} →</button>` : ''}`;
 else body = R.open ? `${reveal}<div class="tfbtns"><button class="btn tfno" data-act="own-no">✗ ${tx('Nicht gewusst', 'Didn’t know')}</button><button class="btn tfyes" data-act="own-ok">✓ ${tx('Gewusst', 'Knew it')}</button></div>` : `<button class="btn pri big-btn" data-act="own-show">${tx('Antwort aufdecken', 'Reveal answer')}</button>`;
 return `<div class="rprog">${bar(R.i / R.list.length * 100)}<span class="muted small">${R.i + 1}/${R.list.length}</span></div><div class="qcard big-q slide-in"><span class="lfbadge">${tx('Eigene Karte', 'Own card')}${mat && mat.lf ? ` · LF ${mat.lf}` : ''}</span><p class="qq">${esc(c.q)}</p>${body}</div>`;
}
function ownRate(ok, el) {
 const R = OWNRUN, c = R.list[R.i], real = OWN().cards.find(x => x.id === c.id);
 if (real) { ok ? real.ok++ : real.bad++; }
 if (ok) { R.score++; addXP(5, el); } fx(ok, el); if (ok) qinc('ok'); save();
}
function vEigene() {
 const O = OWN(), used = (() => { try { return (localStorage.getItem(KEY) || '').length; } catch (e) { return 0; } })();
 return `<h1>${tx('Eigene Materialien', 'Own materials')}</h1><p class="lead">${tx('Füg deine Mitschriften oder Arbeitsblätter als Text ein – die App macht Lernkarten daraus.', 'Paste your notes or worksheets as text – the app turns them into flashcards.')}</p>
 <p class="note box">${tx('So funktioniert’s (ohne KI): Zeilen wie „Begriff: Erklärung“ werden zu Karteikarten. Aus normalen Sätzen entstehen Lückentexte – die App blendet eine Zahl mit Einheit oder ein langes Fachwort aus und baut daraus Auswahlfragen. Prüf die Karten und lösch unpassende. Alles bleibt auf diesem Gerät.', 'How it works (no AI): lines like “term: explanation” become flashcards. Normal sentences become fill-in-the-blank cards – the app hides a number with unit or a long technical word and builds choice questions. Check the cards and delete unsuitable ones. Everything stays on this device.')}</p>
 ${O.cards.length ? `<button class="btn" data-act="own-pdf">🖨️ ${tx('Alle Karten als PDF (für Goodnotes)', 'All cards as PDF (for Goodnotes)')}</button>` : ''}
 ${O.cards.length ? `<a class="gpcta own" href="#eigene-ueben"><span class="mixi" aria-hidden="true">🗂️</span><span><b>${tx('Alle eigenen Karten üben', 'Practise all own cards')}</b><span>${O.cards.length} ${tx('Karten aus', 'cards from')} ${O.mats.length} ${tx('Materialien', 'materials')}</span></span><span class="arrow" aria-hidden="true">→</span></a>` : ''}
 <details class="card addmat" ${O.mats.length ? '' : 'open'}><summary><h2>+ ${tx('Neues Material', 'New material')}</h2></summary><form id="matf" class="dform">
  <label>${tx('Titel', 'Title')}<input name="t" required maxlength="60" placeholder="${tx('z. B. Mitschrift Löten', 'e.g. Notes on soldering')}"></label>
  <label>${tx('Lernfeld (optional)', 'Field (optional)')}<select name="lf"><option value="">–</option>${KC.FIELDS.map(f => `<option value="${f[0]}">LF ${f[0]}</option>`).join('')}</select></label>
  <label class="full">${tx('Text', 'Text')}<textarea name="x" rows="8" maxlength="20000" placeholder="${tx('Text hier einfügen …\nz. B.\nHartlöten: Löten über 450 °C mit Hartlot.\nDer Überdruck wird mit dem Manometer gemessen.', 'Paste text here …')}"></textarea></label>
  <label class="full">${tx('… oder Dateien laden: Text, PDF oder Fotos (auch mehrere auf einmal)', '… or load files: text, PDF or photos (several at once)')}<input type="file" id="matfile" multiple accept=".txt,.md,.csv,text/plain,.pdf,application/pdf,image/*"></label>
  <button class="btn pri" type="submit">✨ ${tx('Lernkarten erzeugen', 'Create flashcards')}</button></form>
  <p class="note">${tx('PDFs und Fotos von gedruckten Arbeitsblättern liest die App direkt auf deinem Handy aus – nichts wird hochgeladen. Beim ersten Foto lädt sie einmalig die Texterkennung (ca. 4 MB). Handschrift kann sie nicht lesen. Prüf den erkannten Text, bevor du Karten erzeugst.', 'The app reads PDFs and photos of printed worksheets right on your phone – nothing is uploaded. The first photo loads text recognition once (about 4 MB). It cannot read handwriting. Check the recognised text before creating cards.')}</p><div id="matmsg" aria-live="polite"></div></details>
 ${O.mats.length ? `<details class="card"><summary><h2>✍️ ${tx('Karte selbst schreiben', 'Write a card yourself')}</h2></summary><form id="cardf" class="dform"><label class="full">${tx('Frage', 'Question')}<input name="q" required maxlength="200"></label><label class="full">${tx('Antwort', 'Answer')}<input name="a" required maxlength="200"></label><label>${tx('Material', 'Material')}<select name="m">${O.mats.map(m => `<option value="${m.id}">${esc(m.title)}</option>`).join('')}</select></label><button class="btn pri" type="submit">${tx('Karte speichern', 'Save card')}</button></form></details>` : ''}
 ${O.mats.map((m, i) => { const cs = O.cards.filter(c => c.mat === m.id), known = cs.filter(c => c.ok > c.bad).length; return `<section class="card mat" style="--i:${i}"><div class="matrow"><div><h2>${esc(m.title)}</h2><p class="muted small">${m.lf ? `LF ${m.lf} · ` : ''}${m.parts > 1 ? `${m.parts} ${tx('Texte', 'texts')} · ` : ''}${cs.length} ${tx('Karten', 'cards')} · ${known} ${tx('sicher', 'known')} · ${fmtDate(m.date)}</p></div><a class="btn pri" href="#eigene-ueben-${m.id}">▶ ${tx('Üben', 'Practise')}</a></div>${bar(cs.length ? known / cs.length * 100 : 0)}
 <details class="matcards"><summary>${tx('Karten ansehen und bearbeiten', 'View and edit cards')}</summary><ul class="clist">${cs.map(c => `<li><div><b>${esc(c.q)}</b><span class="okt">✓ ${esc(c.a)}</span>${c.type === 'mc' ? `<small class="muted">${tx('Auswahl', 'choices')}: ${c.opts.map(esc).join(' · ')}</small>` : ''}</div><button class="btn small ghost" data-delcard="${c.id}" aria-label="${tx('Karte löschen', 'Delete card')}">🗑</button></li>`).join('')}</ul></details>
 <details class="matcards addmore"><summary>➕ ${tx('Weiteren Text oder Dateien hinzufügen', 'Add more text or files')}</summary><form class="dform addf" data-addmat="${m.id}"><label class="full">${tx('Text', 'Text')}<textarea name="x" rows="5" maxlength="20000" placeholder="${tx('Neuen Text einfügen …', 'Paste new text …')}"></textarea></label><label class="full">${tx('… oder Dateien laden: Text, PDF oder Fotos', '… or load files: text, PDF or photos')}<input type="file" class="addfile" multiple accept=".txt,.md,.csv,text/plain,.pdf,application/pdf,image/*"></label><button class="btn pri" type="submit">✨ ${tx('Karten ergänzen', 'Add cards')}</button><div class="addmsg" aria-live="polite"></div></form></details>
 <div class="row"><button class="btn small ghost" data-delmat="${m.id}">🗑 ${tx('Material löschen', 'Delete material')}</button></div></section>`; }).join('')}
 <p class="muted small">${tx('Speicher belegt', 'Storage used')}: ${Math.round(used / 1024)} KB ${tx('von ca. 5000 KB', 'of approx. 5000 KB')}</p>`;
}

/* ---------- Sicherung ---------- */
/* ---------- Automatische Sicherung: Schnappschüsse (IndexedDB), Ordner-Sicherung, Erinnerung ---------- */
const IDB = (() => {
 let dbp = null;
 const open = () => dbp || (dbp = new Promise((res, rej) => { if (!('indexedDB' in window)) return rej(new Error('no idb')); const r = indexedDB.open('kaeltecoach', 1); r.onupgradeneeded = () => { r.result.createObjectStore('snaps', { keyPath: 'd' }); r.result.createObjectStore('kv'); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
 const tx2 = (store, mode, fn) => open().then(db => new Promise((res, rej) => { const t = db.transaction(store, mode), st = t.objectStore(store), out = fn(st); t.oncomplete = () => res(out && out.result !== undefined ? out.result : out); t.onerror = () => rej(t.error); }));
 return { put: (s, v, k) => tx2(s, 'readwrite', st => st.put(v, k)), get: (s, k) => tx2(s, 'readonly', st => st.get(k)), all: s => tx2(s, 'readonly', st => st.getAll()), del: (s, k) => tx2(s, 'readwrite', st => st.delete(k)) };
})();
const packState = () => ({ app: 'kaeltecoach', v: 1, date: today(), t: Date.now(), state: S });
function applyState(st) {
 if (!st || typeof st.xp !== 'number') throw new Error('invalid');
 S = Object.assign(DEF(), st); ['q', 'done', 'best', 'badges', 'seen', 'rev', 'lek', 'wrong'].forEach(k => S[k] = S[k] || {}); save();
 RUN = TF = MEM = CALC = SORT = FACH = OWNRUN = null; applyRM(); render(true);
}
let snapTimer = null, lastSnap = 0;
function scheduleSnap() { clearTimeout(snapTimer); snapTimer = setTimeout(snapshot, Date.now() - lastSnap > 60000 ? 3000 : 60000); }
async function snapshot() {
 lastSnap = Date.now();
 try {
  if (!S.xp && !S.ans && !(S.own && S.own.cards.length)) return;
  await IDB.put('snaps', Object.assign(packState(), { d: today(), lv: plv(S.xp).L }));
  const all = (await IDB.all('snaps')).sort((a, b) => b.d.localeCompare(a.d));
  for (const old of all.slice(7)) await IDB.del('snaps', old.d);
  await folderBackup();
 } catch (e) { }
}
/* Ordner-Sicherung (File System Access API – Chrome/Edge am PC) */
const canFolder = 'showDirectoryPicker' in window;
let DIR = null, dirState = 'none';
async function loadDir() { if (!canFolder) return; try { DIR = await IDB.get('kv', 'dir'); dirState = DIR ? await DIR.queryPermission({ mode: 'readwrite' }) : 'none'; } catch (e) { DIR = null; dirState = 'none'; } }
async function pickFolder() {
 try { DIR = await window.showDirectoryPicker({ id: 'kaeltecoach', mode: 'readwrite' }); await IDB.put('kv', DIR, 'dir'); dirState = 'granted'; await folderBackup(true); toast(`📁 ${tx('Automatische Sicherung eingerichtet', 'Automatic backup set up')}`, 'badge'); render(true); } catch (e) { }
}
async function regrantFolder() { try { dirState = await DIR.requestPermission({ mode: 'readwrite' }); if (dirState === 'granted') await folderBackup(true); render(true); } catch (e) { } }
async function folderBackup(force) {
 if (!DIR || dirState !== 'granted') return;
 if (!force && S.lastFolder === today()) { /* einmal täglich eine Tagesdatei, die Hauptdatei immer aktuell */ }
 const write = async name => { const fh = await DIR.getFileHandle(name, { create: true }), w = await fh.createWritable(); await w.write(JSON.stringify(packState())); await w.close(); };
 try { await write('kaeltecoach-sicherung-aktuell.json'); if (S.lastFolder !== today()) { await write(`kaeltecoach-sicherung-${today()}.json`); S.lastFolder = today(); S.lastDl = today(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } } } catch (e) { dirState = 'prompt'; }
}
/* Speicher dauerhaft anfordern (schützt vor automatischem Löschen durch den Browser) */
let persisted = null;
async function askPersist() { try { if (navigator.storage && navigator.storage.persist) persisted = await navigator.storage.persisted() || await navigator.storage.persist(); } catch (e) { } }
const daysSince = d => d ? Math.floor((new Date(today() + 'T00:00:00') - new Date(d + 'T00:00:00')) / 864e5) : 999;
function backupDue() { return (S.xp > 0 || S.ans > 0) && !(DIR && dirState === 'granted') && daysSince(S.lastDl) >= 7 && S.bkSnooze !== today(); }
function backupCard() {
 if (!backupDue()) return '';
 const n = daysSince(S.lastDl);
 return `<section class="card bkcard"><div class="bkicon" aria-hidden="true">📦</div><div><h2>${tx('Zeit für eine Sicherung', 'Time for a backup')}</h2><p class="muted small">${n >= 999 ? tx('Du hast noch nie eine Sicherungsdatei gespeichert.', 'You have never saved a backup file.') : tx(`Letzte Sicherungsdatei vor ${n} Tagen.`, `Last backup file ${n} days ago.`)} ${tx('Ein Tipp – die Datei landet in deinen Downloads bzw. „Dateien“.', 'One tap – the file goes to your downloads / Files.')}</p><div class="row"><button class="btn pri" data-act="export">⬇️ ${tx('Jetzt sichern', 'Back up now')}</button><button class="btn ghost" data-act="bk-later">${tx('Später', 'Later')}</button></div></div></section>`;
}
async function snapsHtml() {
 let list = []; try { list = (await IDB.all('snaps')).sort((a, b) => b.d.localeCompare(a.d)); } catch (e) { }
 const box = $('#snaps'); if (!box) return;
 box.innerHTML = list.length ? `<ul class="snaplist">${list.map((s, i) => `<li style="--i:${i}"><span class="snd">📸</span><div><b>${fmtDate(s.d)}</b><small class="muted">Level ${s.lv || '–'} · ${s.state.xp} XP · ${s.state.ok || 0} ${tx('richtig', 'correct')}</small></div><button class="btn small" data-snap="${s.d}">${tx('Wiederherstellen', 'Restore')}</button></li>`).join('')}</ul>` : `<p class="muted">${tx('Noch keine Schnappschüsse – sie entstehen automatisch, sobald du lernst.', 'No snapshots yet – they are created automatically as you learn.')}</p>`;
}
function backupSection() {
 return `<section class="card" id="bksec"><h2>🛡️ ${tx('Automatische Sicherung', 'Automatic backup')}</h2>
 <p>${tx('Die App macht jeden Tag automatisch einen Schnappschuss deines Lernstands und hebt die letzten 7 Tage auf – getrennt vom normalen Speicher.', 'The app automatically snapshots your progress every day and keeps the last 7 days – separate from normal storage.')}</p>
 <div id="snaps"><p class="muted">…</p></div>
 <p class="muted small">${persisted === true ? `✅ ${tx('Der Browser hält den Speicher dauerhaft fest.', 'The browser keeps storage persistent.')}` : `ℹ️ ${tx('Der Browser kann den Speicher bei Platzmangel oder beim Löschen der Browserdaten leeren – dann hilft nur eine Sicherungsdatei.', 'The browser may clear storage when space is low or when you clear browsing data – then only a backup file helps.')}`}</p>
 <h3>${tx('Sicherungsdatei auf dem Gerät', 'Backup file on your device')}</h3>
 ${canFolder ? (DIR && dirState === 'granted' ? `<p>✅ ${tx('Ordner verbunden: Die App schreibt bei jeder Änderung „kaeltecoach-sicherung-aktuell.json“ und einmal täglich eine Datei mit Datum.', 'Folder connected: the app writes “kaeltecoach-sicherung-aktuell.json” on every change and a dated file once a day.')} <span class="muted small">(${esc(DIR.name)})</span></p><button class="btn small" data-act="bk-folder">${tx('Anderen Ordner wählen', 'Choose another folder')}</button>`
  : DIR ? `<p class="not">${tx('Der Browser braucht nach dem Neustart deine Erlaubnis für den Sicherungsordner.', 'After a restart the browser needs your permission for the backup folder.')}</p><button class="btn pri" data-act="bk-regrant">📁 ${tx('Zugriff erlauben', 'Allow access')}</button>`
  : `<p>${tx('Wähl einmal einen Ordner (z. B. in OneDrive oder Google Drive für den PC) – danach sichert die App automatisch dorthin.', 'Pick a folder once (e.g. in OneDrive or Google Drive for desktop) – the app then backs up there automatically.')}</p><button class="btn pri" data-act="bk-folder">📁 ${tx('Ordner wählen', 'Choose folder')}</button>`)
  : `<p>${tx('Auf diesem Gerät darf eine Web-App nicht von selbst Dateien speichern. Die App erinnert dich deshalb alle 7 Tage – ein Tipp genügt.', 'On this device a web app may not save files by itself. The app reminds you every 7 days – one tap is enough.')}</p>`}
 <p class="muted small">${tx('Letzte Sicherungsdatei', 'Last backup file')}: ${S.lastDl ? fmtDate(S.lastDl) : tx('noch keine', 'none yet')}</p></section>`;
}
async function offerRestore() {
 if (S.xp || S.ans || S.onb) return;
 try { const list = (await IDB.all('snaps')).sort((a, b) => b.d.localeCompare(a.d)); if (!list.length) return; const s = list[0];
  overlay((o, close) => { o.classList.add('login'); o.innerHTML = `<div class="ovcard pop"><div class="obart"><span class="obi">🛟</span></div><h2>${tx('Sicherung gefunden!', 'Backup found!')}</h2><p class="muted">${tx(`Dein Lernstand war weg, aber es gibt einen Schnappschuss vom ${fmtDate(s.d)} (Level ${s.lv}, ${s.state.xp} XP).`, `Your progress was gone, but there is a snapshot from ${fmtDate(s.d)} (level ${s.lv}, ${s.state.xp} XP).`)}</p><div class="row obnav"><button class="btn" data-x="no">${tx('Neu starten', 'Start fresh')}</button><button class="btn pri big-btn" data-ov="1">${tx('Wiederherstellen', 'Restore')}</button></div></div>`;
   o.querySelector('[data-ov]').onclick = () => { applyState(s.state); close(); frost(.8); toast(tx('Lernstand wiederhergestellt', 'Progress restored'), 'badge'); };
   o.querySelector('[data-x]').onclick = close; });
 } catch (e) { }
}

function exportState() {
 S.lastDl = today(); save(); const blob = new Blob([JSON.stringify(packState())], { type: 'application/json' });
 const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `kaeltecoach-sicherung-${today()}.json`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
 toast(tx('Sicherung heruntergeladen', 'Backup downloaded'));
}
function importState(file) {
 const r = new FileReader();
 r.onload = () => {
  try {
   const o = JSON.parse(r.result);
   if (!o || o.app !== 'kaeltecoach' || !o.state || typeof o.state.xp !== 'number') throw 0;
   applyState(o.state); toast(tx('Sicherung eingespielt', 'Backup restored'), 'badge');
  } catch (e) { const m = $('#impmsg'); if (m) m.innerHTML = `<p class="not">${tx('Das ist keine gültige KälteCoach-Sicherung.', 'This is not a valid KälteCoach backup.')}</p>`; }
 };
 r.readAsText(file);
}

/* ---------- Profil & Quellen ---------- */
function vProfile() {
 const lv = level(), got = BADGES.filter(b => S.badges[b.id]);
 return `<h1>${tx('Dein Profil', 'Your profile')}</h1>
 <div class="stats"><div class="stat"><span class="sv">${S.xp}</span><span class="sl">XP</span></div><div class="stat"><span class="sv">${S.day.streak}</span><span class="sl">${tx('Tage in Folge', 'day streak')}</span></div><div class="stat"><span class="sv">${S.ans ? Math.round(S.ok / S.ans * 100) : 0} %</span><span class="sl">${tx('Trefferquote', 'accuracy')}</span></div><div class="stat"><span class="sv">${got.length}/${BADGES.length}</span><span class="sl">${tx('Abzeichen', 'badges')}</span></div></div>
 ${playerCard(true)}
 <div class="row"><a class="btn pri" href="#statistik">📊 ${tx('Statistik', 'Statistics')}</a><a class="btn" href="#lernplan">🗓️ ${tx('Lernplan', 'Study plan')}</a></div>
 <section class="card"><h2>${tx('Ausbildungslevel', 'Training level')}: ${LEVELS[lv.i][S.lang === 'de' ? 1 : 2]}</h2>${bar(lv.p, 'big-bar')}<p class="muted small">${num(lv.p, 1)} %</p><p class="note">${tx('Zeigt nur deinen Fortschritt in dieser App (Anteil sicher beantworteter Fragen über alle 17 Lernfelder) – kein Einstufungstest.', 'Reflects only your app progress (share of mastered questions across all 17 fields) – not a placement test.')}</p></section>
 <section class="card"><h2>${tx('Abzeichen', 'Badges')}</h2><div class="badgegrid">${BADGES.map(b => `<div class="badge ${S.badges[b.id] ? 'got' : ''}" title="${esc(b.d[S.lang === 'de' ? 0 : 1])}"><span aria-hidden="true">${b.i}</span><b>${esc(b.t[S.lang === 'de' ? 0 : 1])}</b><span class="small muted">${S.badges[b.id] ? fmtDate(S.badges[b.id]) : esc(b.d[S.lang === 'de' ? 0 : 1])}</span></div>`).join('')}</div></section>
 <section class="card"><h2>${tx('Fortschritt je Lernfeld', 'Progress per field')}</h2><ul class="prog">${KC.FIELDS.map(([n]) => `<li><a href="#lf-${n}" class="lfn">${n}</a>${bar(lfPct(n))}<span class="small muted">${lfPct(n)} %</span></li>`).join('')}</ul></section>
 <section class="card"><h2>${tx('Einstellungen', 'Settings')}</h2>
  <div class="setrow"><span>${tx('Sprache', 'Language')}</span><div class="seg2"><button class="btn ${S.lang === 'de' ? 'pri' : ''}" data-act="lang-de" aria-pressed="${S.lang === 'de'}">Deutsch</button><button class="btn ${S.lang === 'en' ? 'pri' : ''}" data-act="lang-en" aria-pressed="${S.lang === 'en'}">English</button></div></div>
  <label class="setrow"><span>${tx('Animationen reduzieren', 'Reduce animations')}<span class="muted small" style="display:block">${tx('Ohne Auswahl gilt die Einstellung deines Geräts.', 'If not set, your device setting applies.')}</span></span><input type="checkbox" id="rmc" ${reduce() ? 'checked' : ''}></label>
  <label class="setrow"><span>🔊 ${tx('Töne', 'Sounds')}<span class="muted small" style="display:block">${tx('Kurze Klänge bei Antworten, Level-up und Frost.', 'Short sounds for answers, level-up and frost.')}</span></span><input type="checkbox" id="sndc" ${S.snd ? 'checked' : ''}></label>
  <label class="setrow"><span>📳 ${tx('Vibration', 'Vibration')}<span class="muted small" style="display:block">${tx('Nur auf Geräten, die das unterstützen (z. B. Android).', 'Only on supported devices (e.g. Android).')}</span></span><input type="checkbox" id="vibc" ${S.vib !== false ? 'checked' : ''}></label>
  <div class="setrow"><span>👋 ${tx('Einführung', 'Intro')}</span><button class="btn small" data-act="onb">${tx('Nochmal ansehen', 'Show again')}</button></div></section>
 <section class="card"><h2>${tx('Was wird gespeichert?', 'What is stored?')}</h2><p>${tx('Nur auf diesem Gerät (lokaler Speicher des Browsers): Sprache, Animations-, Ton- und Vibrations-Einstellung, tägliche Schnappschüsse (7 Tage), beantwortete Fragen, XP, Lerntage, Termine, eigene Materialien und Karten, aufgedeckte Karten, Lektionsfortschritt, Tages-Truhe, Tagesquests, Bestwerte, Abzeichen und ein selbst eingetragener Prüfungstermin. Kein Konto, keine Namen, keine Übertragung an Server.', 'Only on this device (browser storage): language, animation, sound and vibration settings, answered questions, XP, learning days, dates, own materials and cards, revealed cards, lesson progress, daily chest, daily quests, best scores, badges and an exam date you enter. No account, no names, nothing sent to a server.')}</p>${storageOk ? '' : `<p class="not">${tx('Lokaler Speicher ist hier nicht verfügbar – dein Fortschritt geht beim Schließen verloren.', 'Local storage is unavailable – progress will be lost on close.')}</p>`}</section>${backupSection()}<section class="card"><h2>${tx('Sicherung von Hand', 'Manual backup')}</h2><p class="muted">${tx('Lade deinen Lernstand als Datei herunter, z. B. vor einem Handywechsel, und spiel ihn später wieder ein.', 'Download your progress as a file, e.g. before switching phones, and restore it later.')}</p><div class="row"><button class="btn" data-act="export">⬇️ ${tx('Sicherung herunterladen', 'Download backup')}</button><label class="btn">⬆️ ${tx('Sicherung einspielen', 'Restore backup')}<input type="file" id="impf" accept=".json,application/json" class="sr"></label></div><div id="impmsg" aria-live="polite"></div><div id="rst"><button class="btn" data-act="reset">${tx('Lernstand zurücksetzen', 'Reset progress')}</button></div></section>
 <section class="card"><h2>${tx('Später geplant', 'Planned for later')}</h2><p class="note">${tx('Noch nicht verfügbar – nur als Ausblick.', 'Not available yet – outlook only.')}</p><ul class="road">${(S.lang === 'de' ? ['Einstufungstest über die ganze Ausbildung', 'Probeprüfung Teil 2 (Kundenauftrag, fallorientierte Aufgaben)', 'Praktische Auftragsmissionen mit Bewertung', 'Lernkalender mit Erinnerungen', 'Bildsuche und Texterkennung in eigenen Unterlagen', 'Eigene Materialien aus PDFs und Fotos lesen', 'Kälti mit echter KI – nur mit Zustimmung und klarer Kostenangabe'] : ['Placement test across the whole apprenticeship', 'Mock exam part 2 (customer order, case-based tasks)', 'Practical job missions with assessment', 'Study calendar with reminders', 'Image search and text recognition in your materials', 'Read own materials from PDFs and photos', 'Kälti with real AI – only with consent and clear cost info']).map(x => `<li>${x}</li>`).join('')}</ul></section>
 <p><a class="btn" href="#quellen">${tx('Alle Quellen', 'All sources')}</a></p>`;
}
function vSources() {
 const seen = new Set(), list = Object.values(KC.SOURCES).filter(s => { const k = s.u + L(s.w); if (seen.has(k)) return false; seen.add(k); return true; });
 const ind = list.filter(s => !s.u.includes('wikipedia')), wiki = list.filter(s => s.u.includes('wikipedia'));
 const li = s => `<li><a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a><span class="muted small">${esc(L(s.w))} · ${tx('geprüft', 'checked')} ${fmtDate(KC.CHECKED)}${s.time ? ` · <b>${tx('zeitabhängig', 'time-dependent')}</b>` : ''}</span></li>`;
 return `<h1>${tx('Quellen', 'Sources')}</h1><p class="note box">${tx(`Alle Quellen zuletzt geprüft am ${fmtDate(KC.CHECKED)}. Die App aktualisiert Quellen nicht automatisch. Bei Kälte-Themen steht die Fachquelle zuerst, Wikipedia dient für Physik- und Elektro-Grundlagen als Zweitquelle.`, `All sources last checked on ${fmtDate(KC.CHECKED)}. The app does not update sources automatically. For refrigeration topics the trade source comes first; Wikipedia serves as a second source for physics and electrical basics.`)}</p>
 <h2 class="sec">${tx('Lehrpläne, Behörden und Kälte-Fachquellen', 'Curricula, authorities and refrigeration sources')}</h2><ul class="srclist">${ind.map(li).join('')}</ul>
 <h2 class="sec">${tx('Grundlagen (Wikipedia)', 'Basics (Wikipedia)')}</h2><ul class="srclist">${wiki.map(li).join('')}</ul>`;
}

/* ---------- Rendern ---------- */

/* ================= Bewegungs-System: Übergänge, Scroll, Tippen, Hintergrund ================= */
const canHover = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
const DEPTH = { home: 0, felder: 1, wissen: 1, spiele: 1, profil: 1, gp1: 1, termine: 1, suche: 2, formeln: 2, videos: 2, eigene: 2, wiso: 2, quellen: 2, lf: 2, unit: 3, lek: 3, game: 3, ownrun: 3 };
let lastDepth = 0, tapX = innerWidth / 2, tapY = innerHeight / 2;
const depthOf = R => (DEPTH[R.r] ?? 1) + (R.r === 'wissen' && R.n ? 1 : 0);
document.addEventListener('pointerdown', e => { tapX = e.clientX; tapY = e.clientY; }, { capture: true, passive: true });
/* Seitenwechsel: Kreis wächst vom Tipp-Punkt (View Transitions), sonst Frost-Wischer */
function navTo() {
 const R = route(), d = depthOf(R), dir = d > lastDepth ? 'fwd' : d < lastDepth ? 'back' : 'side'; lastDepth = d;
 const root = document.documentElement;
 root.style.setProperty('--tx', `${tapX}px`); root.style.setProperty('--ty', `${tapY}px`); root.dataset.dir = dir;
 if (!reduce() && document.startViewTransition) { try { if (navTo.vt) navTo.vt.skipTransition(); const t = navTo.vt = document.startViewTransition(() => render(false, true)); [t.ready, t.finished, t.updateCallbackDone].forEach(pr => pr && pr.catch(() => {})); t.finished.then(() => { if (navTo.vt === t) navTo.vt = null; }, () => {}); return; } catch (e) { } }
 if (!reduce()) { const w = document.createElement('div'); w.className = `wipe ${dir}`; document.body.appendChild(w); setTimeout(() => w.remove(), 700); }
 render();
}
/* Gleitende Markierung in der Navigation */
function navPill() {
 const nav = $('.nav'); if (!nav) return;
 let p = nav.querySelector('.navpill'); if (!p) { p = document.createElement('span'); p.className = 'navpill'; p.setAttribute('aria-hidden', 'true'); nav.prepend(p); }
 const cur = nav.querySelector('[aria-current="page"]');
 if (!cur) { p.style.opacity = 0; return; }
 p.style.opacity = 1; p.style.width = `${cur.offsetWidth}px`; p.style.height = `${cur.offsetHeight}px`; p.style.transform = `translate(${cur.offsetLeft}px,${cur.offsetTop}px)`;
 if (nav.dataset.cur !== cur.dataset.nav) { nav.dataset.cur = cur.dataset.nav; const ic = cur.querySelector('svg'); if (ic && !reduce()) ic.animate([{ transform: 'scale(1) translateY(0)' }, { transform: 'scale(1.35) translateY(-5px) rotate(-8deg)' }, { transform: 'scale(.92) translateY(1px)' }, { transform: 'scale(1) translateY(0)' }], { duration: 650, easing: 'cubic-bezier(.3,1.6,.5,1)' }); }
}
/* Einblenden beim Scrollen + Zähler */
const RVSEL = '.card,.fc,.chap,.wt,.lftile,.act,.stat,.vid,.frow,.mat,.term,.gcard,.mg,.wq,.mixcta,.gpcta,.qcard:not([data-run]),.units li,.dlist li,.badge,.blk,.mk,.endcard,.topics span,.tchip,.lfhead,.wlf,.hero-txt,.srclist li,.ysec,.sec';
let RVO = null;
function countUp(el) {
 const t = el.textContent.trim(), m = t.match(/^(\d+)(.*)$/); if (!m) return; const to = +m[1], rest = m[2]; if (to < 2) return;
 const t0 = performance.now(), dur = Math.min(1400, 400 + to * 4);
 const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = Math.round(to * e) + rest; if (k < 1) requestAnimationFrame(step); };
 requestAnimationFrame(step);
}
function reveal() {
 if (RVO) RVO.disconnect();
 const all = [...view.querySelectorAll(RVSEL)], set = new Set(all);
 const els = all.filter(e => { for (let p = e.parentElement; p && p !== view; p = p.parentElement) if (set.has(p)) return false; return true; });
 if (reduce() || !('IntersectionObserver' in window)) return;
 els.forEach(e => e.classList.add('rv'));
 RVO = new IntersectionObserver(ents => {
  let k = 0;
  ents.filter(en => en.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left).forEach(en => {
   const el = en.target; el.style.setProperty('--rd', `${Math.min(k++, 10) * 55}ms`); el.classList.add('in'); RVO.unobserve(el);
   el.querySelectorAll('.sv,.gppts b,.stat b').forEach(countUp);
  });
 }, { rootMargin: '0px 0px -6% 0px', threshold: .08 });
 els.forEach(e => RVO.observe(e));
}
/* 3D-Kippen mit Lichtreflex (Maus) */
const TILT = '.wt,.lftile,.act,.gcard,.wq,.mixcta,.gpcta,.card.player,.cdcard,.mg,.vid,.badge';
if (canHover) {
 document.addEventListener('pointermove', e => {
  if (reduce()) return; const el = e.target.closest && e.target.closest(TILT); if (!el) return;
  const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, s = el.classList.contains('cdcard') || el.classList.contains('player') ? 3 : 8;
  if (!el.querySelector(':scope>.glare')) { el.classList.add('rphost'); el.insertAdjacentHTML('beforeend', '<i class="glare" aria-hidden="true"></i>'); }
  el.classList.add('tilting'); el.style.setProperty('--rx', `${(.5 - y) * s}deg`); el.style.setProperty('--ry', `${(x - .5) * s}deg`); el.style.setProperty('--gx', `${x * 100}%`); el.style.setProperty('--gy', `${y * 100}%`);
 }, { passive: true });
 document.addEventListener('pointerout', e => { const el = e.target.closest && e.target.closest(TILT); if (el && !el.contains(e.relatedTarget)) { el.classList.remove('tilting'); el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); } }, { passive: true });
}
/* Eis-Welle beim Antippen */
const RIP = '.btn,.wt,.lftile,.act,.gcard,.opt,.wtab,.nav a,.wq,.mixcta,.gpcta,.mg,.chap>summary,.mkq,.chipbtn,.bucket,.units a';
document.addEventListener('pointerdown', e => {
 if (reduce()) return; const el = e.target.closest && e.target.closest(RIP); if (!el) return;
 const r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, s = document.createElement('span');
 s.className = 'ripple'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
 el.classList.add('rphost'); el.appendChild(s); setTimeout(() => s.remove(), 700);
}, { passive: true });
/* Weiches Auf- und Zuklappen */
document.addEventListener('click', e => {
 const sum = e.target.closest && e.target.closest('details.chap>summary,details.why>summary,details.tchip>summary,details.matcards>summary');
 if (!sum || reduce()) return;
 const det = sum.parentElement, body = [...det.children].filter(c => c !== sum);
 if (!body.length || !det.animate) return;
 e.preventDefault();
 const h0 = det.offsetHeight;
 if (det.open) {
  const h1 = sum.offsetHeight + (parseFloat(getComputedStyle(det).paddingTop) || 0) + (parseFloat(getComputedStyle(det).paddingBottom) || 0) + (parseFloat(getComputedStyle(det).borderTopWidth) || 0) * 2;
  det.style.overflow = 'hidden'; det.classList.add('closing');
  det.animate([{ height: `${h0}px` }, { height: `${h1}px` }], { duration: 320, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => { det.open = false; det.style.overflow = ''; det.classList.remove('closing'); };
 } else {
  det.open = true; const h1 = det.offsetHeight; det.style.overflow = 'hidden';
  det.animate([{ height: `${h0}px` }, { height: `${h1}px` }], { duration: 420, easing: 'cubic-bezier(.2,1,.3,1)' }).onfinish = () => { det.style.overflow = ''; };
 }
}, true);
/* Kopfzeile wird beim Scrollen zu Milchglas; Parallaxe für Titelbilder */
let ticking = false;
function onScroll() {
 if (ticking) return; ticking = true;
 requestAnimationFrame(() => {
  ticking = false; const y = scrollY;
  $('.top')?.classList.toggle('scrolled', y > 8);
  if (!reduce()) view.querySelectorAll('.hero-fig,.wlf-art,.lfhead-art').forEach(el => { el.style.transform = `translate3d(0,${Math.min(y, 500) * .12}px,0) scale(${1 - Math.min(y, 400) / 4000})`; });
  BG && (BG.sy = y);
 });
}
addEventListener('scroll', onScroll, { passive: true });
/* Hintergrund: langsam treibende Eiskristalle mit Tiefe */
let BG = null;
function bgCrystals() {
 if (BG || reduce()) return;
 const c = document.createElement('canvas'); c.id = 'bgfx'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c);
 const x = c.getContext('2d'); BG = { sy: scrollY, on: true };
 const size = () => { c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; x.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); };
 size(); addEventListener('resize', size);
 const N = innerWidth < 600 ? 16 : 30;
 const P = Array.from({ length: N }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, z: .3 + Math.random() * .9, r: Math.random() * 6, vr: (Math.random() - .5) * .004, vy: .08 + Math.random() * .18, vx: (Math.random() - .5) * .12 }));
 const flake = (px, py, s, rot, a) => { x.save(); x.translate(px, py); x.rotate(rot); x.globalAlpha = a; x.beginPath(); for (let i = 0; i < 6; i++) { x.rotate(Math.PI / 3); x.moveTo(0, 0); x.lineTo(0, -s); x.moveTo(0, -s * .55); x.lineTo(s * .22, -s * .75); x.moveTo(0, -s * .55); x.lineTo(-s * .22, -s * .75); } x.stroke(); x.restore(); };
 let last = 0;
 const step = t => {
  if (!BG || !BG.on) return; requestAnimationFrame(step);
  if (document.hidden || t - last < 33) return; last = t;
  const dark = matchMedia('(prefers-color-scheme: dark)').matches; x.clearRect(0, 0, innerWidth, innerHeight);
  x.strokeStyle = dark ? '#7cc4ff' : '#5fa9e8'; x.lineCap = 'round';
  P.forEach(p => { p.y += p.vy * p.z; p.x += p.vx * p.z; p.r += p.vr; const py = ((p.y - BG.sy * p.z * .25) % (innerHeight + 60) + innerHeight + 60) % (innerHeight + 60) - 30; if (p.x < -30) p.x = innerWidth + 30; if (p.x > innerWidth + 30) p.x = -30; x.lineWidth = .8 + p.z; flake(p.x, py, 5 + p.z * 11, p.r, (dark ? .22 : .18) * p.z); });
 };
 requestAnimationFrame(step);
}
function bgStop() { if (BG) { BG.on = false; $('#bgfx')?.remove(); BG = null; } }
/* Nach jedem Rendern */
function afterRender(keep) {
 navPill();
 if (!keep) reveal();
 reduce() ? bgStop() : bgCrystals();
 onScroll();
}
addEventListener('resize', () => navPill());

function render(keep, vt) {
 stopAnims();
 const R = route();
 document.documentElement.lang = S.lang;
 $('#langBtn').textContent = S.lang === 'de' ? 'EN' : 'DE'; $('#langBtn').setAttribute('aria-label', tx('Sprache wechseln zu Englisch', 'Switch language to German'));
 const navT = { home: tx('Start', 'Home'), felder: tx('Lernfelder', 'Fields'), wissen: tx('Wissen', 'Knowledge'), spiele: tx('Spiele', 'Games'), profil: tx('Profil', 'Profile') };
 document.querySelectorAll('[data-nav]').forEach(a => { const k = a.dataset.nav; a.querySelector('span').textContent = navT[k]; const cur = R.r === k || (k === 'felder' && ['lf', 'unit', 'lek'].includes(R.r)) || (k === 'spiele' && R.r === 'game') || (k === 'wissen' && ['suche', 'formeln', 'videos', 'eigene', 'ownrun', 'wiso'].includes(R.r)) || (k === 'home' && R.r === 'termine') || (k === 'home' && R.r === 'gp1'); cur ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
 $('#kaltiBtn').setAttribute('aria-label', tx('Kälti fragen', 'Ask Kälti'));
 $('#footSrc').textContent = tx('Quellen', 'Sources');
 updateChips();
 let html = '';
 if (R.r === 'home') html = vHome(); else if (R.r === 'felder') html = vFields(); else if (R.r === 'lf') html = vLf(R.n); else if (R.r === 'unit') html = vUnit(R.u); else if (R.r === 'lek') html = vLek(R.n, R.k);
 else if (R.r === 'suche') html = vLookup(); else if (R.r === 'spiele') html = vGames(); else if (R.r === 'game') html = vGame(R); else if (R.r === 'profil') html = vProfile(); else if (R.r === 'gp1') html = vGp(); else if (R.r === 'wissen') html = vWissen(R.n); else if (R.r === 'formeln') html = vFormeln(); else if (R.r === 'videos') html = vVideos(); else if (R.r === 'termine') html = vTermine(); else if (R.r === 'wiso') html = vWiso(); else if (R.r === 'eigene') html = vEigene(); else if (R.r === 'lernplan') html = vPlanPage(); else if (R.r === 'statistik') html = vStats(); else if (R.r === 'challenges') html = vChall(); else if (R.r === 'ownrun') { if (!OWNRUN || OWNRUN.mat !== R.id) startOwn(R.id); html = `<div class="ghead"><a class="btn ghost" href="#eigene">←</a><h1><span aria-hidden="true">🗂️</span> ${tx('Eigene Karten', 'Own cards')}</h1></div>` + vOwnRun(); } else html = vSources();
 view.innerHTML = html;
 view.classList.toggle('enter', !keep && !vt && !reduce() && !document.startViewTransition); if (!keep) void view.offsetWidth;
 if (!keep && !reduce()) { const h1 = view.querySelector('h1'); if (h1) h1.classList.add('frz'); }
 if (R.r !== 'game') comboFrost(false);
 if (R.r === 'suche') renderLookup();
 if (R.r === 'home') animateDots('hero');
 if (R.r === 'unit') initWidget(UN.find(u => u.id === R.u));
 if (R.r === 'game' && R.g === 'kreislauf' && G.won) animateDots('g');
 if (R.r === 'game' && R.g === 'blitz' && RUN && !RUN.over) startTimer();
 if (R.r === 'game' && (R.g === 'gp' || R.g === 'gp2') && RUN && !RUN.over) startGpTimer();
 if (R.r === 'game' && R.g === 'verdichter') startComp();
 tickCountdowns();
 if (R.r === 'game' && R.g === 'wf') bindSwipe();
 if (!keep) { window.scrollTo(0, 0); const h = view.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
 if ($('#kpanel').open) fillKalti();
 afterRender(keep);
 if (R.r === 'profil') snapsHtml();
}
window.addEventListener('hashchange', () => { const R = route(); if (R.r === 'ownrun') OWNRUN = null; if (R.r === 'game') { if (['ueben', 'blitz', 'mix', 'gp', 'gp2', 'fehler', 'wiso', 'umst', 'kartei'].includes(R.g)) RUN = null; if (R.g === 'diag') DG = null; if (R.g === 'symbol') SY = null; if (R.g === 'schalt') SP = null; if (R.g === 'fach') FACH = null; if (R.g === 'wf') TF = null; if (R.g === 'memory') MEM = null; if (R.g === 'rechnen') CALC = null; if (R.g === 'sortieren') SORT = null; } navTo(); });

/* ---------- Ereignisse ---------- */
const holdOf = e => e.target.closest && e.target.closest('[data-hold]');
view.addEventListener('pointerdown', e => { const h = holdOf(e); if (h) { e.preventDefault(); try { h.setPointerCapture(e.pointerId); } catch (_) { } spSet(h.dataset.hold, true); } });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => view.addEventListener(ev, e => { const h = holdOf(e); if (h) spSet(h.dataset.hold, false); }));
view.addEventListener('keydown', e => { const h = holdOf(e); if (h && (e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); spSet(h.dataset.hold, true); } });
view.addEventListener('keyup', e => { const h = holdOf(e); if (h && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); spSet(h.dataset.hold, false); } });
view.addEventListener('click', e => {
 const t = e.target;
 const opt = t.closest('.opt'); if (opt && !opt.disabled && opt.dataset.ownopt === undefined && opt.dataset.dgd === undefined && opt.dataset.k2 === undefined) { opt.dataset.runJ !== undefined ? answerRun(opt) : answerInline(opt); return; }
 const part = t.closest('.part'); if (part) { partClick(part); return; }
 const gb = t.closest('[data-g]'); if (gb) { playCycle(gb.dataset.g); const f = view.querySelector('.tile'); if (f) f.focus({ preventScroll: true }); return; }
 const tf = t.closest('[data-tf]'); if (tf) { answerTF(tf.dataset.tf === '1'); return; }
 const mc = t.closest('[data-mem]'); if (mc) { flipMem(+mc.dataset.mem); return; }
 const si = t.closest('[data-sorti]'); if (si) { SORT.sel = +si.dataset.sorti; SORT.msg = ''; render(true); view.querySelector('.bucket')?.focus({ preventScroll: true }); return; }
 const sc = t.closest('[data-sortc]'); if (sc) { placeSort(+sc.dataset.sortc); return; }
 const jp = t.closest('[data-jump]'); if (jp) { const el = document.getElementById(jp.dataset.jump); if (el) { const d = el.querySelector('details.chap:not([open])'); el.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' }); view.querySelectorAll('.wtab').forEach(b => b.classList.toggle('on', b === jp)); } return; }
 const sn = t.closest('[data-snap]'); if (sn) { if (sn.dataset.sure) { IDB.get('snaps', sn.dataset.snap).then(x => { if (x) { applyState(x.state); frost(.6); toast(tx('Schnappschuss wiederhergestellt', 'Snapshot restored'), 'badge'); } }); } else { sn.dataset.sure = 1; sn.textContent = tx('Sicher? Aktueller Stand wird ersetzt', 'Sure? Current progress is replaced'); sn.classList.add('danger'); } return; }
 const mk = t.closest('[data-mk]'); if (mk) { revealCard(mk); return; }
 const dd = t.closest('[data-deldate]'); if (dd) { S.dates = S.dates.filter(d => d.id !== dd.dataset.deldate); save(); render(true); return; }
 const dc = t.closest('[data-delcard]'); if (dc) { const O = OWN(); O.cards = O.cards.filter(c => c.id !== dc.dataset.delcard); save(); const li = dc.closest('li'); if (li && !reduce()) { li.classList.add('gone'); setTimeout(() => render(true), 250); } else render(true); return; }
 const dm = t.closest('[data-delmat]'); if (dm) { if (dm.dataset.sure) { const O = OWN(); O.mats = O.mats.filter(m => m.id !== dm.dataset.delmat); O.cards = O.cards.filter(c => c.mat !== dm.dataset.delmat); save(); render(true); } else { dm.dataset.sure = 1; dm.textContent = tx('Wirklich löschen? Nochmal tippen', 'Really delete? Tap again'); dm.classList.add('danger'); } return; }
 const oo = t.closest('[data-ownopt]'); if (oo && OWNRUN && !OWNRUN.open) { const c = OWNRUN.list[OWNRUN.i]; OWNRUN.picked = oo.dataset.ownopt; OWNRUN.open = true; ownRate(OWNRUN.picked === c.a, oo); render(true); return; }
 const cc = t.closest('[data-ccat]'); if (cc) { newCalc(CALC.n, cc.dataset.ccat); render(true); return; }
 const qc = t.closest('[data-claim]'); if (qc) { qc.disabled = true; claimQuest(qc.dataset.claim, qc); return; }
 const wp = t.closest('[data-wplan]'); if (wp) { S.plan = S.plan || {}; if (S.plan[wp.dataset.wplan]) delete S.plan[wp.dataset.wplan]; else { S.plan[wp.dataset.wplan] = 1; addXP(20, wp); frost(.4); } save(); render(true); return; }
 const flb = t.closest('[data-fl]'); if (flb) { FL = flb.dataset.fl; render(true); return; }
 const cmb = t.closest('[data-cmp]'); if (cmb) { CMP.k = cmb.dataset.cmp; render(true); return; }
 const ucb = t.closest('[data-ucat]'); if (ucb) { UC.c = ucb.dataset.ucat; UC.u = Object.keys(UCAT[UC.c][1])[0]; render(true); return; }
 const dub = t.closest('[data-du]'); if (dub && !dub.disabled) { duPick(+dub.dataset.du, dub); return; }
 const wcb = t.closest('[data-wch]'); if (wcb) { wcb.disabled = true; claimWch(wcb.dataset.wch, wcb); return; }
 const spf = t.closest('[data-spf]'); if (spf && !spf.disabled) { spGuess(spf.dataset.spf, spf); return; }
 const syb = t.closest('[data-sy]'); if (syb && !syb.disabled) { symPick(syb.dataset.sy, syb); return; }
 const mop = t.closest('.mopt'); if (mop && !mop.disabled) { mop.setAttribute('aria-pressed', mop.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); tone('coin'); return; }
 const dgm = t.closest('[data-dgm]'); if (dgm && DG && !DG.rev[dgm.dataset.dgm] && !DG.solved) { DG.rev[dgm.dataset.dgm] = 1; tone('coin'); render(true); return; }
 const dgd = t.closest('[data-dgd]'); if (dgd && !dgd.disabled) { diagPick(dgd.dataset.dgd, dgd); return; }
 const abt = t.closest('[data-ab]'); if (abt) { ablTap(+abt.dataset.ab, abt); return; }
 const ptb = t.closest('[data-pt]'); if (ptb && PL && !PL.done) { PL.sel[ptb.dataset.pt] = !PL.sel[ptb.dataset.pt]; tone('coin'); render(true); return; }
 const a = t.closest('[data-act]'); if (!a) return;
 const act = a.dataset.act;
 if (act === 'retry') { const card = a.closest('.qcard'); card.classList.remove('shake'); card.querySelectorAll('.opt').forEach(b => { b.disabled = false; b.classList.remove('ok', 'no'); }); card.querySelector('.fb').innerHTML = ''; card.querySelector('.opt').focus(); }
 if (act === 'step') doStep();
 if (act === 'ri-again') { riQ = shuffle(['comp', 'cond', 'exp', 'evap']); riI = 0; $('#rif').innerHTML = ''; view.querySelectorAll('#widget .part').forEach(p => p.classList.remove('found')); riAsk(); }
 if (act === 'run-next') nextRun();
 if (act === 'run-again') { startRun(RUN.mode, RUN.n); render(true); }
 if (act === 'tf-again') { newTF(TF.n); render(true); }
 if (act === 'mem-again') { newMem(MEM.n); render(true); }
 if (act === 'calc-next') { nextCalc(); render(true); $('#cin')?.focus({ preventScroll: true }); }
 if (act === 'sort-again') { newSort(SORT.k); render(true); }
 if (act === 'sort-next') { location.hash = `spiel-sortieren-${(SORT.k + 1) % KC.SORTS.length}`; }
 if (act === 'g-again') { newCycle(); render(true); }
 if (act === 'dg-next') { newDiag(); render(true); }
 if (act === 'own-pdf') printOwn();
 if (act === 'run-mcheck') multiCheck(a);
 if (act === 'run-oskip') openSubmit(true);
 if ((act === 'run-self-ok' || act === 'run-self-no') && RUN) { const q = RUN.list[RUN.i % RUN.list.length], card = $('[data-run]'); runFinish(q, act === 'run-self-ok', a, card, RUN.selfBox); }
 if (act === 'du-go') { DU.phase = 'q'; DU.pick = null; DU.opts = null; render(true); }
 if (act === 'du-next') { DU.i++; if (DU.i >= DU.list.length) { DU.phase = 'end'; qinc('game'); confetti(); } else DU.phase = 'pass'; render(true); }
 if (act === 'du-again') { newDuel(DU.names, DU.n); render(true); }
 if (act === 'du-new') { DU = null; render(true); }
 if (act === 'cmp-run') { CMP.run = !CMP.run; a.innerHTML = `${CMP.run ? '⏸' : '▶'} ${CMP.run ? tx('Pause', 'Pause') : tx('Abspielen', 'Play')}`; }
 if (act === 'sp-live') { newSchalt('live'); render(true); }
 if (act === 'sp-fehler' || act === 'sp-next') { newSchalt('fehler'); render(true); }
 if (act === 'sy-next') { SY.i++; if (SY.i < SY.list.length) symQ(); render(true); }
 if (act === 'sy-again') { newSym(); render(true); }
 if (act === 'ab-again') { newAbl(AB.k); render(true); }
 if (act === 'pl-again') { newPlan(PL.k); render(true); }
 if (act === 'pl-check') planCheck(a);
 if (act === 'fach-show') { FACH.open = true; render(true); view.querySelector('.tfyes')?.focus({ preventScroll: true }); }
 if (act === 'fach-ok' || act === 'fach-no') fachRate(act === 'fach-ok');
 if (act === 'fach-again') { newFach(); render(true); }
 if (act === 'gp-s5' || act === 'gp-s10') { S.gpScope = act === 'gp-s5' ? 5 : 10; FACH = null; save(); render(true); }
 if (act === 'gp-date') { S.exam = { name: tx('GP 1 schriftlich', 'GP 1 written'), date: '2027-04-14' }; save(); render(true); }
 if (act === 'export') { exportState(); if (a.closest('.bkcard')) setTimeout(() => render(true), 300); }
 if (act === 'bk-later') { S.bkSnooze = today(); save(); render(true); }
 if (act === 'bk-folder') pickFolder();
 if (act === 'bk-regrant') regrantFolder();
 if (act === 'onb') { S.onb = 0; onboarding(); }
 if (act === 'own-show') { OWNRUN.open = true; render(true); }
 if (act === 'own-ok' || act === 'own-no') { ownRate(act === 'own-ok', a); OWNRUN.i++; OWNRUN.open = false; OWNRUN.picked = null; if (OWNRUN.i >= OWNRUN.list.length) { qinc('game'); if (OWNRUN.score >= OWNRUN.list.length * .8) confetti(); } render(true); }
 if (act === 'own-next') { OWNRUN.i++; OWNRUN.open = false; OWNRUN.picked = null; if (OWNRUN.i >= OWNRUN.list.length) { qinc('game'); if (OWNRUN.score >= OWNRUN.list.length * .8) confetti(); } render(true); }
 if (act === 'own-again') { startOwn(OWNRUN.mat); render(true); }
 if (act === 'w-all') { const all = [...view.querySelectorAll('details.chap')], open = all.some(d => !d.open); all.forEach(d => d.open = open); a.textContent = open ? tx('Alle zuklappen', 'Collapse all') : tx('Alle aufklappen', 'Expand all'); }
 if (act === 'exam-del') { S.exam = null; save(); render(true); }
 if (act === 'lang-de' || act === 'lang-en') { S.lang = act.slice(5); save(); if (MEM) MEM = null; render(true); }
 if (act === 'reset') $('#rst').innerHTML = `<p><b>${tx('Wirklich alles löschen?', 'Really delete everything?')}</b></p><button class="btn danger" data-act="reset-yes">${tx('Ja, löschen', 'Yes, delete')}</button> <button class="btn" data-act="reset-no">${tx('Abbrechen', 'Cancel')}</button>`;
 if (act === 'reset-no') render(true);
 if (act === 'reset-yes') { const lang = S.lang, rm = S.rm; S = Object.assign(DEF(), { lang, rm }); save(); newCycle(); RUN = TF = MEM = CALC = SORT = FACH = null; render(true); }
});
view.addEventListener('keydown', e => {
 const p = e.target.closest && e.target.closest('.part'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); partClick(p); }
});
document.addEventListener('keydown', e => { if (route().g === 'wf' && TF && !TF.over && !e.target.closest('input,select,textarea')) { if (e.key === 'ArrowRight') answerTF(true); if (e.key === 'ArrowLeft') answerTF(false); } });
function partClick(p) {
 const R = route(); if (R.r !== 'unit') return;
 const u = UN.find(x => x.id === R.u), id = p.dataset.part, info = KC.PARTS.find(x => x.id === id);
 if (u.widget === 'cycleTap') { view.querySelectorAll('#widget .part').forEach(g => g.classList.toggle('hl', g === p)); $('#tapinfo').innerHTML = `<p class="big">${esc(L(info.name))}</p><p>${esc(L(info.name))} ${esc(L(info.does))}</p><p><b>${tx('Danach:', 'Afterwards:')}</b> <i class="lg st-${STATE_OF[id]}"></i> ${esc(L(info.after))}</p>${srcChips(['dfh', 'ubf'])}`; }
 if (u.widget === 'ri' && riI < 4) {
  if (id === riQ[riI]) { p.classList.add('found'); riI++; $('#rif').innerHTML = `<p class="okt"><b>${tx('Richtig erkannt!', 'Correct!')}</b> ${esc(L(info.name))}</p>`; addXP(3, p); riAsk(); }
  else { $('#rif').innerHTML = `<p class="not"><b>${tx('Das ist ein anderes Bauteil.', "That's a different component.")}</b></p>`; }
 }
}
view.addEventListener('submit', e => {
 e.preventDefault();
 if (e.target.id === 'qs') { searchQ = $('#qsi').value; location.hash = 'suche'; }
 if (e.target.id === 'examf') { const f = new FormData(e.target); const d = f.get('d'); if (!d) return; S.exam = { name: String(f.get('n') || '').slice(0, 60), date: d }; save(); render(true); }
 if (e.target.id === 'calcf') checkCalc();
 if (e.target.id === 'datef') { const f = new FormData(e.target); S.dates = S.dates || []; S.dates.push({ id: uid(), name: String(f.get('n')).slice(0, 60), date: f.get('d'), time: f.get('t') || '08:00', kind: f.get('k'), lf: +f.get('lf') || 0 }); save(); toast(`📅 ${tx('Termin gespeichert', 'Date saved')}`); render(true); }
 if (e.target.id === 'openf') { openSubmit(false); return; }
 if (e.target.id === 'duf') { const f = new FormData(e.target), a = String(f.get('a')).trim() || 'A', b = String(f.get('b')).trim() || 'B'; S.duN = [a, b]; save(); newDuel([a, b], +f.get('lf') || 0); render(true); return; }
 if (e.target.dataset && e.target.dataset.addmat) { const fm = e.target, msg = fm.querySelector('.addmsg'), text = String(new FormData(fm).get('x') || '').trim(), O = OWN(), m = O.mats.find(x => x.id === fm.dataset.addmat); if (!m) return; if (text.length < 20) { msg.innerHTML = `<p class="not">${tx('Bitte etwas mehr Text einfügen.', 'Please paste a bit more text.')}</p>`; return; } const have = new Set(O.cards.filter(c => c.mat === m.id).map(c => (c.q + '|' + c.a).toLowerCase())), cards = makeCards(text, m.id).filter(c => !have.has((c.q + '|' + c.a).toLowerCase())); if (!cards.length) { msg.innerHTML = `<p class="not">${tx('Keine neuen Karten – der Text war schon drin oder hatte kein passendes Format.', 'No new cards – the text was already in or had no usable format.')}</p>`; return; } m.text = ((m.text || '') + '\n\n' + text).slice(0, 100000); m.parts = (m.parts || 1) + 1; m.date = today(); O.cards.push(...cards); save(); checkBadges(); confetti(); toast(`✨ ${cards.length} ${tx('neue Karten in', 'new cards in')} „${m.title}“`, 'badge'); render(true); return; }
 if (e.target.id === 'matf') { const f = new FormData(e.target), text = String(f.get('x') || '').trim(); if (text.length < 20) { $('#matmsg').innerHTML = `<p class="not">${tx('Bitte etwas mehr Text einfügen.', 'Please paste a bit more text.')}</p>`; return; } const O = OWN(), id = uid(), cards = makeCards(text, id); if (!cards.length) { $('#matmsg').innerHTML = `<p class="not">${tx('Daraus konnte ich keine Karten bauen. Tipp: Schreib Zeilen wie „Begriff: Erklärung“ oder ganze Sätze.', 'Could not build cards. Tip: use lines like “term: explanation” or full sentences.')}</p>`; return; } O.mats.unshift({ id, title: String(f.get('t')).slice(0, 60), lf: +f.get('lf') || 0, date: today(), text: text.slice(0, 20000) }); O.cards.push(...cards); save(); checkBadges(); confetti(); toast(`✨ ${cards.length} ${tx('Lernkarten erzeugt', 'flashcards created')}`, 'badge'); render(true); }
 if (e.target.id === 'cardf') { const f = new FormData(e.target); OWN().cards.push({ id: uid(), mat: f.get('m'), type: 'self', q: String(f.get('q')), a: String(f.get('a')), ok: 0, bad: 0 }); save(); toast(tx('Karte gespeichert', 'Card saved')); render(true); }
});
view.addEventListener('input', e => {
 const id = e.target.id;
 if (id === 'ptT') { PTT = +e.target.value; const b = $('#ptbox'); if (b) b.innerHTML = ptBody(); e.target.setAttribute('aria-valuetext', `${num(PTT, 1)} °C`); return; }
 if (id === 'ptP') { ptRev(e.target.value); return; }
 if (id === 'lgT0' || id === 'lgTc') { LG[id === 'lgT0' ? 't0' : 'tc'] = +e.target.value; if (LG.tc < LG.t0 + 5) { if (id === 'lgT0') LG.tc = LG.t0 + 5; else LG.t0 = LG.tc - 5; } $('#lgsvg').innerHTML = lgSVG(); $('#lgnum').innerHTML = lgNums(); $('#lgt0').textContent = LG.t0; $('#lgtc').textContent = LG.tc; $('#lgT0').value = LG.t0; $('#lgTc').value = LG.tc; return; }
 if (id === 'uin') { UC.v = e.target.value; $('#uout').innerHTML = unitList(); return; } if (e.target.id === 'wsi') { wq = e.target.value; const r = $('#wres'); if (r) r.innerHTML = wResults(wq); return; } if (e.target.id === 'lsi') { searchQ = e.target.value; renderLookup(); } });
view.addEventListener('change', e => {
 if (e.target.id === 'usel') { UC.u = e.target.value; $('#uout').innerHTML = unitList(); return; }
 if (e.target.id === 'impf' && e.target.files[0]) importState(e.target.files[0]);
 if ((e.target.id === 'matfile' || e.target.classList.contains('addfile')) && e.target.files.length) {
  const inp = e.target, fm = inp.closest('form'), msg = inp.id === 'matfile' ? $('#matmsg') : fm.querySelector('.addmsg'), ta = fm.querySelector('textarea'), ti = fm.querySelector('[name=t]'), btn = fm.querySelector('[type=submit]');
  btn.disabled = true; inp.disabled = true; msg.innerHTML = `<p class="muted small" role="status">⏳ ${tx('Dateien werden gelesen …', 'Reading files …')}</p>`;
  readTextFiles(inp.files, rs => { const joined = rs.map(r => r.text.trim()).filter(Boolean).join('\n\n'); ta.value = ((ta.value.trim() ? ta.value.trim() + '\n\n' : '') + joined).slice(0, 20000); if (ti && !ti.value && rs[0]) ti.value = rs[0].name.replace(/\.[^.]+$/, '').slice(0, 60); btn.disabled = false; inp.disabled = false; inp.value = ''; msg.innerHTML = readInfo(rs) + (inp.id === 'matfile' ? '' : `<p class="muted small">${tx('Jetzt „Karten ergänzen“ tippen.', 'Now tap “Add cards”.')}</p>`); },
   m => { btn.disabled = false; inp.disabled = false; msg.innerHTML = `<p class="not">${m}</p>`; },
   t => { msg.innerHTML = `<p class="muted small" role="status">⏳ ${esc(t)}</p>`; });
 }
 if (e.target.id === 'sndc') { S.snd = e.target.checked; save(); if (S.snd) tone('ok'); }
 if (e.target.id === 'vibc') { S.vib = e.target.checked; save(); buzz(30); }
 if (e.target.id === 'rmc') { S.rm = e.target.checked; save(); applyRM(); render(true); }
 if (e.target.dataset.lfsel) { const n = +e.target.value, g = e.target.dataset.lfsel; location.hash = n ? `spiel-${g}-${n}` : `spiel-${g}`; }
 if (e.target.dataset.sortsel) location.hash = `spiel-sortieren-${e.target.value}`;
});
$('#langBtn').addEventListener('click', () => { S.lang = S.lang === 'de' ? 'en' : 'de'; save(); MEM = null; render(true); });

/* Kälti-Panel (Demo) */
const kp = $('#kpanel');
const TIPS = { home: ['Hol dir jeden Tag deine Truhe und erledige die drei Tagesquests – das gibt am meisten XP.', 'Open your chest every day and finish the three daily quests – that earns the most XP.'], felder: ['Jedes Lernfeld hat Üben, Blitzrunde und Wahr-oder-falsch.', 'Every field has practice, lightning round and true-or-false.'], lf: ['Beim Üben kommen zuerst Fragen, die du noch nicht sicher kannst.', 'Practice shows questions you have not mastered first.'], unit: ['Unter jedem Absatz steht die Quelle – tippe darauf.', 'Each paragraph shows its source – tap it.'], lek: ['Erst im Kopf antworten, dann aufdecken – so bleibt es am besten hängen.', 'Answer in your head first, then reveal – that is how it sticks best.'], suche: ['Suche auch auf Englisch, z. B. „dew point“.', 'You can also search in German, e.g. "Taupunkt".'], spiele: ['Combos ab 3 richtigen Antworten geben Bonus-XP.', 'Combos of 3+ give bonus XP.'], game: ['Lies die Erklärung nach falschen Antworten – dort lernst du am meisten.', 'Read the explanation after wrong answers – that is where you learn most.'], profil: ['Dein Ausbildungslevel wächst mit jeder sicher beantworteten Frage, dein Spieler-Level mit jedem XP.', 'Your training level grows with every mastered question, your player level with every XP.'], gp1: ['Schreib die Probeprüfung unter echten Bedingungen: 60 Minuten, ohne Spickzettel.', 'Take the mock exam under real conditions: 60 minutes, no notes.'], wissen: ['Lies ein Lernfeld durch und mach danach die passende Lektion.', 'Read a field, then do the matching lesson.'], videos: ['Lies bei ⚠️ immer die Korrektur – sonst lernst du einen Fehler mit.', 'Always read the correction on ⚠️ items – otherwise you learn the mistake too.'], termine: ['Trag auch Klausuren mit Lernfeld ein – dann siehst du, wie viele Fragen pro Tag nötig sind.', 'Add tests with a field – then you see how many questions per day you need.'], eigene: ['Je klarer deine Sätze, desto besser die Lückentexte. „Begriff: Erklärung“ klappt am besten.', 'The clearer your sentences, the better the cards. “term: explanation” works best.'], wiso: ['WiSo kommt erst in Teil 2 – übe es nebenbei, dann sitzt es später.', 'WiSo is only in part 2 – practise it alongside so it sticks later.'], formeln: ['Schreib jede Formel einmal mit der Hand ab – das hilft beim Merken.', 'Copy each formula by hand once – it helps you remember.'], quellen: ['Achte auf das Prüfdatum bei zeitabhängigen Inhalten.', 'Watch the check date on time-dependent content.'] };
/* ---------- Kälti: Sprach- und Text-Assistent (ohne KI – antwortet aus dem geprüften App-Wissen) ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const canTTS = 'speechSynthesis' in window;
const KCHAT = [];
let REC = null, listening = false;
const KSTOP = new Set('was ist sind wie wo wer wann warum wieso weshalb welche welcher welches der die das den dem des ein eine einer eines einen einem und oder mir mich ich du kannst bitte erklaer erklaere erklar sag sage zeig zeige mal denn eigentlich noch auch es man bei mit von zu zum zur im in an auf fuer heisst bedeutet bedeutung gibt macht passiert hat haben wird werden kaelti kalti hey hallo frage what is the a an of to how why which does do explain tell me'.split(' '));
const stem = w => w.length > 5 ? w.replace(/(ungen|ung|en|er|es|e|n|s)$/, '') : w;
const toks = s => norm(s).replace(/ä/g, 'a').replace(/[^a-z0-9äöü ]+/g, ' ').split(/\s+/).filter(w => w.length > 1 && !KSTOP.has(w)).map(stem);
const NUMW = { eins: 1, ein: 1, zwei: 2, drei: 3, vier: 4, fuenf: 5, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwoelf: 12, zwolf: 12, dreizehn: 13, vierzehn: 14, fuenfzehn: 15, funfzehn: 15, sechzehn: 16, siebzehn: 17 };
const lfNum = t => { const m = t.match(/(?:lernfeld|lf)\s*(\d{1,2}|[a-z]+)/); if (!m) return 0; const n = +m[1] || NUMW[m[1]] || 0; return n >= 1 && n <= 17 ? n : 0; };
function kIndex() {
 if (kIndex.c) return kIndex.c;
 const items = [];
 TERMS.forEach(t => items.push({ k: 't', lf: t.lf, head: t.k.map(toks).flat(), body: toks(L(t.s)), ans: () => `„${t.k[S.lang === 'de' ? 0 : Math.min(1, t.k.length - 1)]}“: ${L(t.s)}`, src: t.src, link: `#wissen-${t.lf}` }));
 [...POOL, ...WPOOL].forEach(q => { const a = q.opts.find(o => o.ok); items.push({ k: 'q', lf: q.lf, head: toks(L(q.q)), body: [...toks(L(a.t)), ...toks(L(q.why))], ans: () => `${L(a.t)}. ${L(q.why)}`, q: () => L(q.q), src: q.src, link: typeof q.lf === 'number' ? `#wissen-${q.lf}` : '#wiso' }); });
 FORMS.forEach(f => items.push({ k: 'f', id: f.id, lf: f.lf, head: toks(fname(f) + ' formel formula'), body: toks(f.fn ? f.fn[S.lang === 'de' ? 2 : 3] : ''), ans: () => `${tx('Formel', 'Formula')} ${fname(f)}: ${L(f.how)}${f.fn ? ` (${f.fn[S.lang === 'de' ? 2 : 3]})` : ''}`, src: f.src, link: '#formeln' }));
 return (kIndex.c = items);
}
function kSearch(text) {
 const qt = toks(text); if (!qt.length) return [];
 const wantF = /formel|formula|berechn|rechn/.test(norm(text));
 return kIndex().map(it => {
  let s = 0; qt.forEach(w => { if (it.head.some(h => h === w)) s += it.k === 't' ? 6 : 3; else if (it.head.some(h => h.startsWith(w) || w.startsWith(h) && h.length > 3)) s += it.k === 't' ? 3 : 1.5; if (it.body.includes(w)) s += 1; });
  if (wantF && it.k === 'f') s += 3; if (it.k === 't' && qt.length <= 2) s += 1;
  return { it, s: s / Math.sqrt(qt.length) };
 }).filter(x => x.s >= 2.4).sort((a, b) => b.s - a.s).slice(0, 6);
}
const KJOKES = [['Warum ist der Kältemechatroniker so entspannt? Er bleibt auch unter Druck cool.', 'Why is the refrigeration tech so relaxed? He stays cool under pressure.'], ['Was sagt der Verdampfer zum Verdichter? „Saug nicht so!“', 'What does the evaporator say to the compressor? “Stop sucking!”'], ['Mein Lieblingsgetränk? Kältemittel – nein, Spaß: Wasser, schön unterkühlt.', 'My favourite drink? Refrigerant – just kidding: water, nicely subcooled.']];
function kRechenweg(top, text) {
 const c = KC.CALC.find(x => x.id === top.id), g = c && c.gen(), fn = KC.FN[top.id];
 if (!g) return { say: top.ans(), src: top.src };
 const steps = [tx(`1. Formel: ${L(g.how)}`, `1. Formula: ${L(g.how)}`), fn ? tx(`2. Bedeutung: ${fn[2]}`, `2. Meaning: ${fn[3]}`) : '', tx(`${fn ? 3 : 2}. Beispiel: ${L(g.q).replace(/(\d)\.(\d)/g, '$1,$2')}`, `${fn ? 3 : 2}. Example: ${L(g.q)}`), tx(`${fn ? 4 : 3}. Werte in die Formel einsetzen und ausrechnen: ${num(g.a, g.d)} ${g.u}`, `${fn ? 4 : 3}. Insert the values and calculate: ${num(g.a, g.d)} ${g.u}`)].filter(Boolean);
 return { say: steps.join('\n'), q: fn ? fn[S.lang === 'de' ? 0 : 1] : '', src: c.src, more: [['kq:' + text, tx('Noch ein Beispiel', 'Another example')], [`#spiel-rechnen-${c.lf}`, tx('Selbst rechnen', 'Calculate yourself')], ['#formeln', tx('Formelsammlung', 'Formula sheet')]] };
}
function kAnswer(text) {
 const t = norm(text), n = lfNum(t);
 const go = (h, say) => ({ say, nav: h });
 if (/^(hallo|hi|hey|moin|servus|guten (morgen|tag|abend)|hello)\b/.test(t)) return { say: tx('Hallo! Frag mich zum Beispiel: „Was ist Überhitzung?“ oder sag „Starte eine Blitzrunde“.', 'Hi! Ask me e.g. “What is superheat?” or say “start a lightning round”.') };
 if (/wer bist du|was kannst du|hilfe|who are you|what can you/.test(t)) return { say: tx('Ich bin Kälti. Ich suche Antworten im geprüften Wissen dieser App – Begriffe, Fakten, Formeln – und kann Übungen starten. Ich bin keine KI und erfinde nichts.', 'I’m Kälti. I look up answers in this app’s checked knowledge – terms, facts, formulas – and can start practice. I’m not an AI and make nothing up.') };
 if (/danke|thanks|thank you/.test(t)) return { say: tx('Gern! Bleib cool. ❄️', 'You’re welcome! Stay cool. ❄️') };
 if (/witz|joke/.test(t)) return { say: pick(KJOKES)[S.lang === 'de' ? 0 : 1] };
 if (/(pruefung|prufung|klausur|termin|exam|test)/.test(t) && /(wann|wie lange|wie viele tage|countdown|when|how long)/.test(t)) { const d = nextDate(); if (!d) return go('#termine', tx('Du hast noch keinen Termin eingetragen. Ich öffne die Termine.', 'No date saved yet. Opening dates.')); const days = Math.ceil((dtOf(d) - new Date()) / 864e5); return go('#termine', tx(`${d.name} ist am ${fmtDate(d.date)} – noch ${days} Tage.`, `${d.name} is on ${fmtDate(d.date)} – ${days} days left.`)); }
 if (/(level|xp|punkte|rang|rank|streak|serie)/.test(t) && /(mein|wie viel|welch|my|how many|what)/.test(t)) { const p = plv(S.xp); return { say: tx(`Du bist Level ${p.L} (${rankName(p.L)}) mit ${S.xp} XP. Bis Level ${p.L + 1} fehlen ${p.need - p.cur} XP. Serie: ${S.day.streak} Tage.`, `You’re level ${p.L} (${rankName(p.L)}) with ${S.xp} XP. ${p.need - p.cur} XP to level ${p.L + 1}. Streak: ${S.day.streak} days.`) }; }
 if (/blitz|lightning/.test(t)) return go(n ? `#spiel-blitz-${n}` : '#spiel-blitz', tx('Los geht’s – Blitzrunde, 60 Sekunden!', 'Here we go – lightning round, 60 seconds!'));
 if (/probepruefung|probeprufung|mock exam|pruefung starten|prufung starten/.test(t)) return go('#spiel-gp', tx('Ich starte die Probeprüfung. Viel Erfolg!', 'Starting the mock exam. Good luck!'));
 if (/tagesmix|daily mix/.test(t)) return go('#spiel-mix', tx('Hier ist dein Tagesmix.', 'Here’s your daily mix.'));
 if (/fehlerkiste|fehler ueben|fehler uben|mistake/.test(t)) return go('#spiel-fehler', tx('Ich öffne deine Fehlerkiste.', 'Opening your mistake box.'));
 if (/fachgespraech|fachgesprach|discussion/.test(t)) return go('#spiel-fach', tx('Fachgespräch-Training – erklär laut!', 'Discussion practice – explain aloud!'));
 if (/rechn|calculat/.test(t) && /(ueben|uben|training|starte|practi)/.test(t)) return go(n ? `#spiel-rechnen-${n}` : '#spiel-rechnen', tx('Rechentrainer läuft.', 'Calculation trainer is on.'));
 if (n && /(ueb|ub|quiz|practi|frag mich|teste)/.test(t)) return go(`#ueben-${n}`, tx(`Wir üben Lernfeld ${n}.`, `Practising learning field ${n}.`));
 if (n && /(oeffne|offne|zeig|geh|lektion|open|show|go)/.test(t)) return go(/lektion|lesson/.test(t) && n > 1 ? `#lek-${n}-0` : `#wissen-${n}`, tx(`Hier ist Lernfeld ${n}: ${fieldTitle(n)}.`, `Here is learning field ${n}: ${fieldTitle(n)}.`));
 if (/challenge|herausforderung/.test(t)) return go('#challenges', tx('Hier sind deine Wochen-Challenges.', 'Here are your weekly challenges.'));
 if (/duell|duel/.test(t)) return go('#spiel-duell', tx('Duell! Holt euch zu zweit ein Handy.', 'Duel! Grab one phone for two.'));
 if (/teil 2|part 2/.test(t)) return go('#spiel-gp2', tx('Probeprüfung Teil 2 – Fallaufgaben.', 'Mock exam part 2 – case tasks.'));
 if (/lernplan|study plan/.test(t)) return go('#lernplan', tx('Hier ist dein Lernplan bis zur Prüfung.', 'Here is your study plan.'));
 if (/statistik|statistics|fortschritt|progress/.test(t)) return go('#statistik', tx('Hier ist deine Statistik.', 'Here are your statistics.'));
 if (/karteikasten|kartei|card box/.test(t)) return go('#spiel-kartei', tx('Ich öffne den Karteikasten.', 'Opening the card box.'));
 if (/formelsammlung|formula sheet/.test(t)) return go('#formeln', tx('Hier ist die Formelsammlung.', 'Here is the formula sheet.'));
 if (/wiso|sozialversicherung|ausbildungsrecht/.test(t) && /(oeffne|offne|zeig|open|show)/.test(t)) return go('#wiso', tx('Hier ist WiSo.', 'Here is WiSo.'));
 const hits = kSearch(text);
 if (!hits.length) return { say: tx('Dazu habe ich im geprüften App-Wissen nichts gefunden. Frag anders – zum Beispiel nach einem Fachbegriff – oder schau im Wissen-Bereich.', 'I found nothing on that in the app’s checked knowledge. Try rephrasing – e.g. ask about a technical term – or check the knowledge area.'), more: [['#wissen', tx('Wissen öffnen', 'Open knowledge')]] };
 const fh = /rechn|berechn|formel|calculat/.test(t) && hits.find(h => h.it.k === 'f');
 if (fh) return kRechenweg(fh.it, text);
 const top = hits[0].it;
 if (top.k === 'f') return kRechenweg(top, text);
 return { say: top.ans(), q: top.q ? top.q() : '', src: top.src, more: [[top.link, top.k === 'f' ? tx('Zur Formelsammlung', 'To formula sheet') : `${tx('Mehr zu', 'More on')} ${typeof top.lf === 'number' ? `LF ${top.lf}` : top.lf}`], ...hits.slice(1).filter(h => h.it.q || h.it.k === 't').map(h => [`kq:${h.it.k === 't' ? h.it.ans().split('“')[0].replace('„', '') : h.it.q()}`, h.it.k === 't' ? h.it.ans().split(':')[0] : h.it.q()])] };
}
function speak(text) {
 if (!canTTS || S.kVoice === false) return;
 try {
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/[„“"]/g, '').replace(/·/g, ' mal ').replace(/\//g, ' durch ').replace(/=/g, ' gleich '));
  u.lang = S.lang === 'de' ? 'de-DE' : 'en-GB'; u.rate = 1.02; u.pitch = 1.15;
  const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith(S.lang)); if (v) u.voice = v;
  u.onstart = () => kp.classList.add('speaking'); u.onend = u.onerror = () => kp.classList.remove('speaking');
  speechSynthesis.speak(u);
 } catch (e) { }
}
function kAsk(text) {
 text = String(text || '').trim(); if (!text) return;
 KCHAT.push({ me: 1, t: text });
 const a = kAnswer(text); KCHAT.push(Object.assign({ me: 0, t: a.say }, a));
 drawChat(); speak(a.say);
 if (a.nav) setTimeout(() => { kp.close ? kp.close() : kp.removeAttribute('open'); location.hash = a.nav.slice(1); }, canTTS && S.kVoice !== false ? 1400 : 700);
}
function drawChat() {
 const box = kp.querySelector('.kchat'); if (!box) return;
 box.innerHTML = KCHAT.map(m => m.me ? `<div class="kmsg me">${esc(m.t)}</div>` : `<div class="kmsg bot">${m.q ? `<small class="muted">${esc(m.q)}</small>` : ''}<p>${esc(m.t)}</p>${m.src ? srcMini(m.src) : ''}${m.more ? `<div class="kmore">${m.more.map(([h, l]) => h.startsWith('kq:') ? `<button class="chipbtn" data-kq="${esc(h.slice(3))}">${esc(l)}</button>` : `<a class="chipbtn" href="${h}">${esc(l)} →</a>`).join('')}</div>` : ''}</div>`).join('');
 box.scrollTop = box.scrollHeight;
}
function micToggle() {
 if (!SR) return;
 if (!S.micOk) { const c = kp.querySelector('.kconsent'); if (c) { c.hidden = false; c.querySelector('button')?.focus(); } return; }
 if (listening && REC) { REC.stop(); return; }
 try {
  REC = new SR(); REC.lang = S.lang === 'de' ? 'de-DE' : 'en-GB'; REC.interimResults = true; REC.maxAlternatives = 1;
  const inp = kp.querySelector('#kin');
  REC.onstart = () => { listening = true; kp.classList.add('listening'); if (canTTS) speechSynthesis.cancel(); };
  REC.onresult = e => { const r = [...e.results].map(x => x[0].transcript).join(' '); inp.value = r; if (e.results[e.results.length - 1].isFinal) { REC.stop(); kAsk(r); inp.value = ''; } };
  REC.onerror = e => { kp.classList.remove('listening'); listening = false; if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { KCHAT.push({ me: 0, t: tx('Ich darf das Mikrofon nicht benutzen. Erlaube es in den Browser-Einstellungen – oder tipp deine Frage einfach ein.', 'I’m not allowed to use the microphone. Allow it in your browser settings – or just type your question.') }); drawChat(); } };
  REC.onend = () => { listening = false; kp.classList.remove('listening'); };
  REC.start();
 } catch (e) { listening = false; kp.classList.remove('listening'); }
}
function fillKalti() {
 const R = route(), tip = TIPS[R.r] || TIPS.home;
 if (!KCHAT.length) KCHAT.push({ me: 0, t: tx(`Hallo, ich bin Kälti! Frag mich etwas – per Mikrofon oder Tastatur. Tipp: ${tip[0]}`, `Hi, I’m Kälti! Ask me something – by voice or keyboard. Tip: ${tip[1]}`) });
 kp.querySelector('.kbody').innerHTML = `<div class="khead"><div class="kava">${kaltiSVG(64)}</div><div><h2 id="kt">Kälti</h2><p class="muted small">${tx('Antwortet aus dem geprüften App-Wissen · keine KI', 'Answers from the app’s checked knowledge · no AI')}</p></div><button class="btn small ghost" data-k="close" aria-label="${tx('Schließen', 'Close')}">✕</button></div>
 <div class="kchat" aria-live="polite"></div>
 <div class="kconsent" hidden><p class="small">${tx('Für die Spracheingabe nutzt die App die Spracherkennung deines Browsers. Dabei kann deine Aufnahme an den Browser-Anbieter übertragen werden (z. B. Google bei Chrome, Apple bei Safari). KälteCoach selbst speichert nichts davon.', 'Voice input uses your browser’s speech recognition. Your recording may be sent to the browser vendor (e.g. Google for Chrome, Apple for Safari). KälteCoach itself stores nothing.')}</p><button class="btn pri small" data-k="consent">${tx('Verstanden, Mikrofon nutzen', 'Got it, use microphone')}</button></div>
 <form class="kform" id="kform"><label class="sr" for="kin">${tx('Frage an Kälti', 'Question for Kälti')}</label><input id="kin" autocomplete="off" placeholder="${tx('z. B. Was macht der Verdichter?', 'e.g. What does the compressor do?')}">
 ${SR ? `<button type="button" class="kmic" data-k="mic" aria-label="${tx('Per Mikrofon fragen', 'Ask by voice')}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><i class="kwave"></i><i class="kwave w2"></i></button>` : ''}
 <button class="btn pri" type="submit" aria-label="${tx('Senden', 'Send')}">➤</button></form>
 <div class="ksug">${(S.lang === 'de' ? ['Was ist Überhitzung?', 'Formel Ohmsches Gesetz', 'Starte eine Blitzrunde', 'Wann ist meine Prüfung?', 'Mein Level', 'Erzähl einen Witz'] : ['What is superheat?', 'Formula Ohm’s law', 'Start a lightning round', 'When is my exam?', 'My level', 'Tell a joke']).map(s => `<button class="chipbtn" data-kq="${esc(s)}">${esc(s)}</button>`).join('')}</div>
 <div class="kfoot">${canTTS ? `<label class="small"><input type="checkbox" id="kvoice" ${S.kVoice !== false ? 'checked' : ''}> 🔈 ${tx('Antworten vorlesen', 'Read answers aloud')}</label>` : ''}${SR ? '' : `<span class="muted small">${tx('Spracheingabe gibt es in diesem Browser nicht – tippen geht immer.', 'Voice input is not available in this browser – typing always works.')}</span>`}</div>`;
 drawChat();
}
$('#kaltiBtn').innerHTML = kaltiSVG(46);
$('#kaltiBtn').addEventListener('click', () => { fillKalti(); if (kp.showModal) kp.showModal(); else kp.setAttribute('open', ''); kp.querySelector('#kin').focus({ preventScroll: true }); const c = kp.querySelector('.kchat'); if (c) c.scrollTop = c.scrollHeight; });
kp.addEventListener('submit', e => { e.preventDefault(); const i = kp.querySelector('#kin'); kAsk(i.value); i.value = ''; });
kp.addEventListener('change', e => { if (e.target.id === 'kvoice') { S.kVoice = e.target.checked; save(); if (!S.kVoice && canTTS) speechSynthesis.cancel(); } });
kp.addEventListener('close', () => { if (canTTS) speechSynthesis.cancel(); if (REC && listening) REC.stop(); });
kp.addEventListener('click', e => {
 if (e.target === kp || e.target.closest('[data-k=close]')) { kp.close ? kp.close() : kp.removeAttribute('open'); return; }
 const q = e.target.closest('[data-kq]'); if (q) { kAsk(q.dataset.kq); return; }
 if (e.target.closest('[data-k=mic]')) { micToggle(); return; }
 if (e.target.closest('[data-k=consent]')) { S.micOk = 1; save(); kp.querySelector('.kconsent').hidden = true; micToggle(); return; }
 if (e.target.closest('.kchat a')) { kp.close ? kp.close() : kp.removeAttribute('open'); }
});

if (sysRM.addEventListener) sysRM.addEventListener('change', () => { applyRM(); render(true); });
applyRM(); icicles();
touchDay(); save();
render(true);
if (!reduce()) { view.querySelectorAll('.rv').forEach(e => e.classList.remove('rv', 'in')); reveal(); }
loadDir().then(() => { if (route().r === 'profil') render(true); snapshot(); }); askPersist();
addEventListener('visibilitychange', () => { if (document.hidden) snapshot(); });
setTimeout(async () => { await offerRestore(); onboarding(); dailyLogin(); }, reduce() ? 0 : 450);
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
 const hadSW = !!navigator.serviceWorker.controller, t0 = Date.now(); let reloading = false;
 navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => { reg.update().catch(() => {}); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); }); }).catch(() => {});
 navigator.serviceWorker.addEventListener('controllerchange', () => {
  if (!hadSW || reloading) return;
  const busy = RUN || TF || MEM || CALC || SORT || FACH || OWNRUN;
  if (Date.now() - t0 < 20000 && !busy) { reloading = true; try { sessionStorage.setItem('kc-upd', '1'); } catch (e) { } location.reload(); }
  else toast(`🔄 ${tx('Update geladen – App neu öffnen, um es zu nutzen', 'Update ready – reopen the app to use it')}`, 'badge');
 });
 try { if (sessionStorage.getItem('kc-upd')) { sessionStorage.removeItem('kc-upd'); setTimeout(() => toast(`✅ ${tx('App aktualisiert', 'App updated')}`, 'badge'), 800); } } catch (e) { }
}

/* ===== Erweiterungen (Bauteile, Fallgeschichten, Link-Duell, Klassen-Modus) ===== */
/* KälteCoach – Erweiterungen: Bauteil-Bilder, Fallgeschichten, Duell per Link, Klassen-Modus. Läuft nach app.js. */
(() => {
GAMES.splice(GAMES.findIndex(g => g.id === 'mix'), 0,
 { id: 'bauteil', icon: '📷', t: ['Bauteile erkennen', 'Spot the component'], d: [`${KC.PARTPICS.length} Bauteil-Bilder plus deine eigenen Fotos aus Betrieb und Schule.`, `${KC.PARTPICS.length} component pictures plus your own photos from work and school.`] },
 { id: 'fall', icon: '🕵️', t: ['Fehlersuche: Fallgeschichten', 'Fault-finding stories'], d: [`${KC.CASES.length} Kundenfälle: Entscheide Schritt für Schritt, was du prüfst.`, `${KC.CASES.length} customer cases: decide step by step what to check.`] },
 { id: 'linkduell', icon: '🔗', t: ['Duell per Link', 'Duel by link'], d: ['Fordere Mitschüler heraus: gleiche Fragen, Ergebnis per Link vergleichen.', 'Challenge classmates: same questions, compare results by link.'] },
 { id: 'klasse', icon: '🏫', t: ['Klassen-Modus', 'Class mode'], d: ['Lernstand-Bericht für den Lehrer, Fragen-Pakete teilen und laden.', 'Progress report for your teacher, share and load question packs.'] });

const _route0 = route;
route = function () { const h = location.hash.slice(1); if (/^duell-[A-Za-z0-9_-]+$/.test(h)) return { r: 'game', g: 'lduell', p: h.slice(6) }; return _route0(); };
const _vGame0 = vGame;
vGame = function (R) {
 if (R.g === 'bauteil') return gameHead('bauteil', 0) + vBT();
 if (R.g === 'fall') return gameHead('fall', 0) + vFall();
 if (R.g === 'linkduell') return gameHead('linkduell', 0) + vLD(null);
 if (R.g === 'lduell') return gameHead('linkduell', 0) + vLD(R.p);
 if (R.g === 'klasse') return gameHead('klasse', 0) + vKlasse();
 return _vGame0(R);
};
const P = id => KC.PARTPICS.find(x => x.id === id);
const fileDl = (name, text, type = 'application/json') => { const blob = new Blob([text], { type }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); return blob; };
async function shareFile(name, text) {
 try { const f = new File([text], name, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: name }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
 fileDl(name, text); toast(tx('Datei gespeichert – jetzt z. B. per Messenger oder Mail verschicken.', 'File saved – now send it e.g. by messenger or mail.'));
}
const slug = s => String(s || 'paket').toLowerCase().replace(/[äöüß]/g, c => ({ ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' })[c]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'paket';

/* ---------- 1) Bauteile erkennen + eigene Fotos ---------- */
let BT = null, PHC = {}; /* PHC: Cache id -> dataURL */
const PHOTOS = () => (S.photos = S.photos || []);
async function loadPhotos() { for (const p of PHOTOS()) if (!PHC[p.id]) { try { const o = await IDB.get('kv', 'ph:' + p.id); if (o) PHC[p.id] = o.url; } catch (e) { } } }
function newBT(mode) {
 const parts = KC.PARTPICS.map(p => ({ k: 'p', id: p.id, n: L(p.n) })), own = PHOTOS().map(p => ({ k: 'f', id: p.id, n: p.name }));
 const items = mode === 'own' ? own : mode === 'mix' ? [...parts, ...own] : parts, names = [...new Set([...parts, ...own].map(x => x.n))];
 const list = shuffle(items).slice(0, 10).map(x => ({ ...x, opts: shuffle([x.n, ...shuffle(names.filter(n => n !== x.n)).slice(0, 3)]) }));
 BT = { mode, list, i: 0, pick: null, score: 0 };
}
function btImg(x) {
 if (x.k === 'p') return `<div class="btpic" role="img" aria-label="${tx('Zeichnung eines Bauteils', 'Drawing of a component')}">${P(x.id).svg}</div>`;
 return `<div class="btpic">${PHC[x.id] ? `<img src="${PHC[x.id]}" alt="${tx('Dein Foto', 'Your photo')}">` : `<p class="muted">…</p>`}</div>`;
}
function vBT() {
 const ph = PHOTOS();
 if (!BT) return `<p class="lead">${tx('Erkennst du das Bauteil? Die Bilder sind eigene Zeichnungen nach echten Bauteilen. Noch besser: Fotografier Bauteile im Betrieb oder in der Schule – die App macht daraus Bildkarten.', 'Can you name the component? Pictures are own drawings of real parts. Even better: photograph parts at work or school – the app turns them into picture cards.')}</p>
 <div class="row"><button class="btn pri big-btn" data-k2="bt-go" data-m="parts">▶ ${tx('Bauteil-Quiz starten', 'Start component quiz')}</button>${ph.length >= 2 ? `<button class="btn big-btn" data-k2="bt-go" data-m="own">📷 ${tx(`Meine Fotos (${ph.length})`, `My photos (${ph.length})`)}</button><button class="btn big-btn" data-k2="bt-go" data-m="mix">🔀 ${tx('Gemischt', 'Mixed')}</button>` : ''}</div>
 <section class="card"><h2>📷 ${tx('Eigene Bauteil-Fotos', 'Own component photos')}</h2><p class="muted small">${tx('Foto aufnehmen oder auswählen, Namen eintragen, speichern. Fotos bleiben nur auf diesem Gerät (nicht in der Sicherungsdatei). Ab 2 Fotos kannst du sie abfragen.', 'Take or choose a photo, enter a name, save. Photos stay on this device only (not in the backup file). From 2 photos you can quiz yourself.')}</p>
 <form id="phf" class="dform"><label>${tx('Name des Bauteils', 'Component name')}<input name="n" required maxlength="50" list="ptnames" placeholder="${tx('z. B. Schauglas', 'e.g. sight glass')}"></label><datalist id="ptnames">${KC.PARTPICS.map(p => `<option value="${esc(L(p.n))}">`).join('')}</datalist>
 <label>${tx('Foto', 'Photo')}<input type="file" name="f" accept="image/*" capture="environment" required></label><button class="btn pri" type="submit">💾 ${tx('Foto speichern', 'Save photo')}</button><div id="phmsg" aria-live="polite"></div></form>
 ${ph.length ? `<div class="phgrid">${ph.map(p => `<figure>${PHC[p.id] ? `<img src="${PHC[p.id]}" alt="${esc(p.name)}">` : '<div class="phload"></div>'}<figcaption>${esc(p.name)}</figcaption><button class="btn small ghost" data-k2="ph-del" data-id="${p.id}" aria-label="${tx('Foto löschen', 'Delete photo')}: ${esc(p.name)}">🗑</button></figure>`).join('')}</div>` : ''}</section>
 <details class="card"><summary><h2>🔎 ${tx('Alle Bauteil-Bilder ansehen', 'View all component pictures')}</h2></summary><div class="btall">${KC.PARTPICS.map(p => `<figure>${p.svg}<figcaption><b>${esc(L(p.n))}</b><span class="small">${esc(L(p.h))}</span>${srcChips(p.src)}</figcaption></figure>`).join('')}</div></details>
 <p class="note">${tx('Eigene, vereinfachte Zeichnungen – echte Bauteile sehen je nach Hersteller anders aus. Erklärungen mit Quelle.', 'Own simplified drawings – real parts vary by manufacturer. Explanations with sources.')}</p>`;
 const B = BT;
 if (B.i >= B.list.length) { const xp = B.score * 5; return `<div class="endcard pop"><span class="medal big" aria-hidden="true">${B.score >= 8 ? '🏆' : '📷'}</span><p class="big">${B.score} / ${B.list.length} ${tx('richtig', 'correct')}</p><p class="muted">+${xp} XP</p><div class="row"><button class="btn pri" data-k2="bt-go" data-m="${B.mode}">${tx('Nochmal', 'Again')}</button><button class="btn" data-k2="bt-menu">${tx('Übersicht', 'Overview')}</button></div></div>`; }
 const x = B.list[B.i], done = B.pick !== null, part = x.k === 'p' ? P(x.id) : null;
 return `<div class="rprog">${bar(B.i / B.list.length * 100)}<span class="muted small">${B.i + 1}/${B.list.length}</span></div><div class="qcard big-q slide-in"><p class="qq">${tx('Welches Bauteil ist das?', 'Which component is this?')}</p>${btImg(x)}
 <div class="opts">${x.opts.map(o => `<button class="opt ${done && o === x.n ? 'ok' : ''} ${done && o === B.pick && o !== x.n ? 'no' : ''}" data-k2="bt-pick" data-o="${esc(o)}" ${done ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
 ${done ? `<div class="fb">${part ? `<p>${esc(L(part.h))}</p>${srcChips(part.src)}` : `<p class="muted">${tx('Dein eigenes Foto.', 'Your own photo.')}</p>`}<button class="btn pri" data-k2="bt-next">${tx('Weiter', 'Next')} →</button></div>` : ''}</div>`;
}
async function savePhoto(form) {
 const f = new FormData(form), file = f.get('f'), name = String(f.get('n') || '').trim().slice(0, 50), msg = $('#phmsg');
 if (!file || !file.size || !name) return;
 msg.innerHTML = `<p class="muted small">⏳ ${tx('Foto wird verkleinert …', 'Shrinking photo …')}</p>`;
 try {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }), sc = Math.min(1, 900 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const url = c.toDataURL('image/jpeg', .72), id = uid();
  await IDB.put('kv', { id, name, url }, 'ph:' + id); PHC[id] = url; PHOTOS().push({ id, name, date: today() }); save(); toast(`📷 ${tx('Foto gespeichert', 'Photo saved')}`, 'badge'); render(true);
 } catch (e) { msg.innerHTML = `<p class="not">${tx('Das Foto konnte nicht gespeichert werden.', 'The photo could not be saved.')}</p>`; }
}

/* ---------- 4) Fallgeschichten ---------- */
let FS = null;
function vFall() {
 if (!FS) return `<p class="lead">${tx('Ein Kunde ruft an. Du entscheidest Schritt für Schritt, was du prüfst. Falsche Wege kosten Punkte – und du erfährst, warum sie nicht weiterhelfen.', 'A customer calls. You decide step by step what to check. Wrong paths cost points – and you learn why they don’t help.')}</p>
 <ol class="caselist">${KC.CASES.map((c, i) => { const b = (S.cases || {})[i]; return `<li><button class="btn caseb" data-k2="fs-go" data-i="${i}"><span aria-hidden="true">📞</span><span><b>${esc(L(c.t))}</b><small>${esc(L(c.call))}</small></span>${b !== undefined ? `<em>🏅 ${b}</em>` : ''}</button></li>`; }).join('')}</ol>
 <p class="note">${tx('Eigene Übungsfälle. Die Fachaussagen in den Rückmeldungen stammen aus den angegebenen Quellen.', 'Own practice cases. Technical statements in the feedback come from the listed sources.')}</p>`;
 const c = KC.CASES[FS.i];
 if (FS.node === 'end') { const best = Math.max(FS.pts, (S.cases || {})[FS.i] || 0); return `<div class="dgcall"><span aria-hidden="true">📞</span><p>${esc(L(c.call))}</p></div><div class="endcard pop"><span class="medal big" aria-hidden="true">${FS.pts >= 80 ? '🏆' : FS.pts >= 50 ? '🥈' : '🔧'}</span><p class="big">${tx('Fall gelöst', 'Case solved')}: ${FS.pts} ${tx('Punkte', 'points')}</p><p class="muted">${tx('Bestwert', 'Best')}: ${best} · +${Math.round(FS.pts / 5)} XP</p>${srcChips(c.src)}<div class="row"><button class="btn pri" data-k2="fs-menu">${tx('Andere Fälle', 'Other cases')}</button><button class="btn" data-k2="fs-go" data-i="${FS.i}">${tx('Nochmal', 'Again')}</button></div></div>`; }
 const n = c.nodes[FS.node];
 return `<div class="dgcall slide-in"><span aria-hidden="true">📞</span><p>${esc(L(c.call))}</p></div>
 ${FS.log.map(l => `<p class="fslog">✓ ${esc(l)}</p>`).join('')}
 <div class="qcard slide-in"><div class="fspts">${tx('Punkte', 'Points')}: <b>${FS.pts}</b></div><p class="qq">${esc(L(n.txt))}</p>
 <div class="opts">${n.ch.map((ch, j) => { const w = FS.wrong[j], o = FS.okj === j; return `<button class="opt ${w ? 'no' : ''} ${o ? 'ok' : ''}" data-k2="fs-pick" data-j="${j}" ${w || FS.okj !== null ? 'disabled' : ''}>${esc(L(ch.t))}</button>`; }).join('')}</div>
 <div class="gmsg ${FS.okj !== null ? 'ok' : FS.last !== null ? 'no' : ''}" aria-live="polite">${FS.last !== null ? `<p>${esc(L(n.ch[FS.last].fb))}</p>` : ''}${FS.okj !== null ? `<button class="btn pri" data-k2="fs-next">${tx('Weiter', 'Next')} →</button>` : ''}</div></div>`;
}

/* ---------- 5) Duell per Link ---------- */
let LD = null;
const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = s => { try { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(decodeURIComponent(escape(atob(s)))); } catch (e) { return null; } };
const ldLink = o => `${location.origin}${location.pathname}#duell-${enc(o)}`;
const ldQs = ids => ids.map(id => POOLID()[id]).filter(Boolean);
function ldStart(qs, role, ch) { LD = { role, ch, list: qs, i: 0, pick: null, score: 0, a: [], opts: null }; }
function vLD(p) {
 const ch = p ? dec(p) : null;
 if (p && (!ch || !Array.isArray(ch.q))) return `<p class="not">${tx('Dieser Duell-Link ist ungültig.', 'This duel link is invalid.')}</p>`;
 if (ch && ch.r && (!LD || LD.ch !== p)) { /* Ergebnis-Link: beide Ergebnisse vergleichen */
  const qs = ldQs(ch.q), w = ch.s === ch.r.s ? -1 : ch.s > ch.r.s ? 0 : 1;
  return `<div class="duboard"><div class="dp p0 ${w === 0 ? 'on' : ''}"><b>${esc(ch.n)}</b><span>${ch.s}</span></div><div class="dvs">⚔️</div><div class="dp p1 ${w === 1 ? 'on' : ''}"><b>${esc(ch.r.n)}</b><span>${ch.r.s}</span></div></div>
  <div class="endcard pop"><span class="medal big" aria-hidden="true">${w < 0 ? '🤝' : '🏆'}</span><p class="big">${w < 0 ? tx('Unentschieden!', 'Draw!') : `${esc(w === 0 ? ch.n : ch.r.n)} ${tx('gewinnt!', 'wins!')}`}</p></div>
  <ol class="ldres">${qs.map((q, i) => `<li><span>${esc(L(q.q))}</span><b>${ch.a[i] ? '✅' : '❌'} ${ch.r.a[i] ? '✅' : '❌'}</b></li>`).join('')}</ol><a class="btn pri" href="#spiel-linkduell">${tx('Neues Duell starten', 'Start a new duel')}</a>`;
 }
 if (!LD || (ch && LD.ch !== p) || (!ch && LD.role === 'opp')) {
  if (ch) return `<div class="dgcall pop"><span aria-hidden="true">⚔️</span><p><b>${esc(ch.n)}</b> ${tx(`fordert dich heraus: ${ch.s} von ${ch.q.length} richtig${ch.lf ? ` (LF ${ch.lf})` : ''}. Schaffst du mehr?`, `challenges you: ${ch.s} of ${ch.q.length} correct${ch.lf ? ` (LF ${ch.lf})` : ''}. Can you beat it?`)}</p></div>
  <form id="ldf2" class="card dform" data-p="${esc(p)}"><label>${tx('Dein Name', 'Your name')}<input name="n" required maxlength="16" value="${esc(S.ldName || '')}"></label><button class="btn pri big-btn" type="submit">▶ ${tx('Herausforderung annehmen', 'Accept challenge')}</button></form>`;
  return `<p class="lead">${tx('Spiel 7 Fragen und schick den Link an Mitschüler. Sie bekommen genau dieselben Fragen und schicken dir ihr Ergebnis zurück – ganz ohne Anmeldung.', 'Play 7 questions and send the link to classmates. They get exactly the same questions and send their result back – no sign-up.')}</p>
  <form id="ldf" class="card dform"><label>${tx('Dein Name', 'Your name')}<input name="n" required maxlength="16" value="${esc(S.ldName || '')}"></label><label>${tx('Lernfeld', 'Learning field')}<select name="lf"><option value="0">${tx('Alle', 'All')}</option>${KC.FIELDS.map(f => `<option value="${f[0]}">LF ${f[0]}</option>`).join('')}</select></label><button class="btn pri big-btn" type="submit">⚔️ ${tx('Duell erstellen', 'Create duel')}</button></form>`;
 }
 const D = LD;
 if (D.i >= D.list.length) {
  if (D.role === 'me') { const link = ldLink({ v: 1, n: S.ldName, q: D.list.map(q => q.id), s: D.score, a: D.a, lf: D.lf || 0 }); return `<div class="endcard pop"><span class="medal big" aria-hidden="true">🔗</span><p class="big">${D.score} / ${D.list.length} ${tx('richtig', 'correct')}</p><p class="muted">${tx('Jetzt den Link an Mitschüler schicken:', 'Now send the link to classmates:')}</p><input class="ldlink" readonly value="${esc(link)}" aria-label="${tx('Duell-Link', 'Duel link')}"><div class="row"><button class="btn pri" data-k2="ld-share" data-l="${esc(link)}">📤 ${tx('Link teilen', 'Share link')}</button><button class="btn" data-k2="ld-new">${tx('Neues Duell', 'New duel')}</button></div></div>`; }
  const c = dec(D.ch), link = ldLink({ ...c, r: { n: S.ldName, s: D.score, a: D.a } }), w = c.s === D.score ? -1 : c.s > D.score ? 0 : 1;
  return `<div class="duboard"><div class="dp p0 ${w === 0 ? 'on' : ''}"><b>${esc(c.n)}</b><span>${c.s}</span></div><div class="dvs">⚔️</div><div class="dp p1 ${w === 1 ? 'on' : ''}"><b>${esc(S.ldName)}</b><span>${D.score}</span></div></div>
  <div class="endcard pop"><span class="medal big" aria-hidden="true">${w < 0 ? '🤝' : w === 1 ? '🏆' : '💪'}</span><p class="big">${w < 0 ? tx('Unentschieden!', 'Draw!') : w === 1 ? tx('Du gewinnst!', 'You win!') : `${esc(c.n)} ${tx('gewinnt', 'wins')}`}</p><p class="muted">${tx('Schick dein Ergebnis zurück:', 'Send your result back:')}</p><input class="ldlink" readonly value="${esc(link)}"><div class="row"><button class="btn pri" data-k2="ld-share" data-l="${esc(link)}">📤 ${tx('Ergebnis senden', 'Send result')}</button><a class="btn" href="#spiel-linkduell">${tx('Selbst ein Duell starten', 'Start your own duel')}</a></div></div>`;
 }
 const q = D.list[D.i]; if (!D.opts) D.opts = shuffle(q.opts.map((o, j) => ({ o, j }))); const done = D.pick !== null;
 return `<div class="rprog">${bar(D.i / D.list.length * 100)}<span class="muted small">${D.i + 1}/${D.list.length}</span></div>${D.role === 'opp' ? `<p class="muted small">⚔️ ${tx('gegen', 'vs')} ${esc(dec(D.ch).n)}</p>` : ''}
 <div class="qcard big-q slide-in"><span class="lfbadge">${lfLab(q.lf)}</span><p class="qq">${esc(L(q.q))}</p><div class="opts">${D.opts.map(x => `<button class="opt ${done && x.o.ok ? 'ok' : ''} ${done && D.pick === x.j && !x.o.ok ? 'no' : ''}" data-k2="ld-pick" data-j="${x.j}" ${done ? 'disabled' : ''}>${esc(L(x.o.t))}</button>`).join('')}</div>
 ${done ? `<div class="fb"><p class="muted">${esc(L(q.why))}</p>${srcChips(q.src)}<button class="btn pri" data-k2="ld-next">${D.i + 1 >= D.list.length ? tx('Ergebnis', 'Result') : tx('Weiter', 'Next')} →</button></div>` : ''}</div>`;
}

/* ---------- 7) Klassen-Modus ---------- */
function report() {
 const rows = KC.FIELDS.map(f => { const qs = byLf(f[0]), ok = qs.filter(q => S.q[q.id]).length, bad = qs.filter(q => S.wrong[q.id]).length; return { n: f[0], t: fieldTitle(f[0]), all: qs.length, ok, bad, p: qs.length ? Math.round(ok / qs.length * 100) : 0 }; });
 const H = S.hist || {}, d14 = Array.from({ length: 14 }, (_, i) => dPlus(today(), i - 13)).reduce((a, d) => a + (H[d] || 0), 0);
 return { app: 'kaeltecoach-bericht', v: 1, date: today(), name: S.rpName || '', klasse: S.rpKl || '', xp: S.xp, answers: S.ans || 0, correct: S.ok || 0, acc: S.ans ? Math.round(S.ok / S.ans * 100) : 0, streak: S.day.streak, last14: d14, exam: (S.exam && S.exam.date) || '', mock: (S.gpRes || []).slice(0, 5), fields: rows };
}
function printReport() {
 const R = report(); let p = $('#printarea'); if (!p) { p = document.createElement('div'); p.id = 'printarea'; document.body.appendChild(p); }
 p.innerHTML = `<h1>KälteCoach – ${tx('Lernstand-Bericht', 'Progress report')}</h1><p>${esc(R.name)}${R.klasse ? ` · ${esc(R.klasse)}` : ''} · ${fmtDate(R.date)}</p>
 <p>${tx('Antworten', 'Answers')}: ${R.answers} · ${tx('richtig', 'correct')}: ${R.acc} % · ${tx('letzte 14 Tage', 'last 14 days')}: ${R.last14} · ${tx('Tage in Folge', 'day streak')}: ${R.streak}${R.exam ? ` · ${tx('Prüfung', 'Exam')}: ${fmtDate(R.exam)}` : ''}</p>
 ${R.mock.length ? `<p>${tx('Probeprüfungen (Punkte)', 'Mock exams (points)')}: ${R.mock.map(m => `${m.pts} (${fmtDate(m.d)})`).join(', ')}</p>` : ''}
 <table><thead><tr><th>${tx('Lernfeld', 'Field')}</th><th>${tx('sicher gelöst', 'mastered')}</th></tr></thead><tbody>${R.fields.map(f => `<tr><td>LF ${f.n}: ${esc(f.t)}</td><td>${f.ok} / ${f.all} (${f.p} %)${f.bad ? ` · ${f.bad} ${tx('falsch', 'wrong')}` : ''}</td></tr>`).join('')}</tbody></table>
 <p style="font-size:9pt">${tx('Automatisch erstellt von der Lern-App KälteCoach. Zeigt nur den Übungsstand in der App, keine Prüfungsleistung.', 'Generated by the KälteCoach app. Shows practice progress in the app only, not exam performance.')}</p>`;
 document.body.classList.add('printing'); toast(tx('Im Druckdialog „Als PDF sichern“ wählen.', 'Choose “Save as PDF” in the print dialog.'));
 setTimeout(() => { try { window.print(); } catch (e) { } }, 300);
 const off = () => { document.body.classList.remove('printing'); removeEventListener('afterprint', off); }; addEventListener('afterprint', off);
}
function makePack(matIds, title) {
 const O = OWN(), mats = O.mats.filter(m => matIds.includes(m.id)).map(m => ({ title: m.title, lf: m.lf || 0, cards: O.cards.filter(c => c.mat === m.id).map(c => ({ type: c.type, q: c.q, a: c.a, opts: c.opts || [], from: c.from || '' })) }));
 return { app: 'kaeltecoach-paket', v: 1, title: title || (mats[0] && mats[0].title) || 'Paket', by: S.rpName || '', date: today(), mats };
}
function textPack(title, lf, txt) {
 const cards = txt.split('\n').map(l => l.split('|').map(x => x.trim())).filter(x => x.length >= 2 && x[0] && x[1]).slice(0, 200).map(([q, a, ...w]) => w.filter(Boolean).length ? { type: 'mc', q, a, opts: w.filter(Boolean).slice(0, 3) } : { type: 'self', q, a });
 return { app: 'kaeltecoach-paket', v: 1, title, by: S.rpName || '', date: today(), mats: [{ title, lf: +lf || 0, cards }] };
}
function importPack(o) {
 if (!o || o.app !== 'kaeltecoach-paket' || !Array.isArray(o.mats)) throw new Error('fmt');
 const O = OWN(); let n = 0;
 o.mats.slice(0, 30).forEach(m => {
  const id = uid(), cards = (m.cards || []).slice(0, 300).filter(c => c && c.q && c.a).map(c => ({ id: uid(), mat: id, ok: 0, bad: 0, type: c.type === 'mc' && Array.isArray(c.opts) && c.opts.length ? 'mc' : c.type === 'mc' ? 'self' : (c.type || 'self'), q: String(c.q).slice(0, 300), a: String(c.a).slice(0, 200), opts: (c.opts || []).map(x => String(x).slice(0, 200)).slice(0, 3), from: String(c.from || '').slice(0, 300) }));
  if (!cards.length) return;
  O.mats.unshift({ id, title: String(m.title || o.title || 'Paket').slice(0, 60), lf: +m.lf || 0, date: today(), text: '', pack: { t: String(o.title || '').slice(0, 60), by: String(o.by || '').slice(0, 40) } }); O.cards.push(...cards); n += cards.length;
 });
 if (!n) throw new Error('empty');
 save(); return n;
}
function vKlasse() {
 const O = OWN(), R = report();
 return `<p class="lead">${tx('Für Unterricht und Lerngruppe: Schick deinem Lehrer deinen Lernstand, teil eigene Fragen mit der Klasse oder lade Fragen-Pakete, die andere erstellt haben.', 'For class and study group: send your progress to your teacher, share your own questions with the class or load packs others made.')}</p>
 <section class="card"><h2>📊 ${tx('Lernstand-Bericht', 'Progress report')}</h2><form id="rpf" class="dform"><label>${tx('Name', 'Name')}<input name="n" maxlength="40" value="${esc(S.rpName || '')}"></label><label>${tx('Klasse', 'Class')}<input name="k" maxlength="20" value="${esc(S.rpKl || '')}" placeholder="${tx('z. B. MKK 2a', 'e.g. MKK 2a')}"></label></form>
 <p class="muted small">${R.answers} ${tx('Antworten', 'answers')} · ${R.acc} % ${tx('richtig', 'correct')} · ${R.fields.filter(f => f.ok).length} ${tx('Lernfelder begonnen', 'fields started')}</p>
 <div class="row"><button class="btn pri" data-k2="rp-print">🖨️ ${tx('Als PDF (drucken)', 'As PDF (print)')}</button><button class="btn" data-k2="rp-file">📤 ${tx('Als Datei senden', 'Send as file')}</button></div>
 <p class="note">${tx('Der Bericht enthält nur Übungszahlen aus der App – keine Fragen, keine Fotos, keine eigenen Texte.', 'The report contains only practice numbers – no questions, photos or own texts.')}</p></section>
 <section class="card"><h2>📦 ${tx('Fragen-Paket teilen', 'Share a question pack')}</h2>
 ${O.mats.length ? `<form id="pkf" class="dform"><fieldset class="full pkmats"><legend>${tx('Welche eigenen Materialien?', 'Which own materials?')}</legend>${O.mats.map(m => `<label class="chk"><input type="checkbox" name="m" value="${m.id}"> ${esc(m.title)} <small class="muted">(${O.cards.filter(c => c.mat === m.id).length} ${tx('Karten', 'cards')})</small></label>`).join('')}</fieldset><label>${tx('Titel des Pakets', 'Pack title')}<input name="t" maxlength="60"></label><button class="btn pri" type="submit">📤 ${tx('Paket erstellen und senden', 'Create and send pack')}</button></form>` : `<p class="muted">${tx('Du hast noch keine eigenen Materialien.', 'You have no own materials yet.')} <a href="#eigene">${tx('Jetzt anlegen', 'Create now')} →</a></p>`}</section>
 <section class="card"><h2>📥 ${tx('Fragen-Paket laden', 'Load a question pack')}</h2><p class="muted small">${tx('Datei „kaeltecoach-paket-….json“ vom Lehrer oder aus der Klassengruppe auswählen. Die Fragen landen unter „Eigene Materialien“.', 'Choose a “kaeltecoach-paket-….json” file from your teacher or class group. Questions go to “Own materials”.')}</p><input type="file" id="pkfile" accept=".json,application/json"><div id="pkmsg" aria-live="polite"></div></section>
 <details class="card"><summary><h2>✏️ ${tx('Für Lehrkräfte: Paket schnell schreiben', 'For teachers: write a pack quickly')}</h2></summary><p class="muted small">${tx('Eine Frage pro Zeile: Frage | richtige Antwort | falsch | falsch | falsch. Ohne falsche Antworten wird es eine Karteikarte.', 'One question per line: question | right answer | wrong | wrong | wrong. Without wrong answers it becomes a flashcard.')}</p>
 <form id="tpf" class="dform"><label>${tx('Titel', 'Title')}<input name="t" required maxlength="60"></label><label>${tx('Lernfeld', 'Field')}<select name="lf"><option value="">–</option>${KC.FIELDS.map(f => `<option value="${f[0]}">LF ${f[0]}</option>`).join('')}</select></label>
 <label class="full">${tx('Fragen', 'Questions')}<textarea name="x" rows="7" required placeholder="${tx('Wo sitzt das Schauglas? | In der Flüssigkeitsleitung | In der Saugleitung | Am Verdichter', 'Where is the sight glass? | In the liquid line | In the suction line | At the compressor')}"></textarea></label><button class="btn pri" type="submit">📤 ${tx('Paket erstellen und senden', 'Create and send pack')}</button><div id="tpmsg" aria-live="polite"></div></form></details>`;
}

/* ---------- Ereignisse ---------- */
view.addEventListener('click', e => {
 const b = e.target.closest('[data-k2]'); if (!b) return;
 const k = b.dataset.k2;
 if (k === 'bt-go') { newBT(b.dataset.m); loadPhotos().then(() => render(true)); render(true); }
 else if (k === 'bt-menu') { BT = null; render(true); }
 else if (k === 'bt-pick') { const x = BT.list[BT.i]; if (BT.pick !== null) return; BT.pick = b.dataset.o; const ok = BT.pick === x.n; if (ok) { BT.score++; addXP(5, b); } fx(ok, b); render(true); }
 else if (k === 'bt-next') { BT.i++; BT.pick = null; if (BT.i >= BT.list.length) { qinc && qinc('game'); } render(true); }
 else if (k === 'ph-del') { const id = b.dataset.id; S.photos = PHOTOS().filter(p => p.id !== id); delete PHC[id]; IDB.del('kv', 'ph:' + id).catch(() => { }); save(); render(true); }
 else if (k === 'fs-go') { FS = { i: +b.dataset.i, node: 'a', wrong: {}, okj: null, last: null, pts: 100, log: [] }; render(); }
 else if (k === 'fs-menu') { FS = null; render(); }
 else if (k === 'fs-pick') { const n = KC.CASES[FS.i].nodes[FS.node], j = +b.dataset.j, ch = n.ch[j]; FS.last = j; if (ch.ok) { FS.okj = j; fx(true, b); } else { FS.wrong[j] = true; FS.pts = Math.max(0, FS.pts - 20); fx(false, b); } render(true); }
 else if (k === 'fs-next') { const n = KC.CASES[FS.i].nodes[FS.node], ch = n.ch[FS.okj]; FS.log.push(L(ch.t)); FS.node = ch.to; FS.wrong = {}; FS.okj = null; FS.last = null; if (FS.node === 'end') { S.cases = S.cases || {}; S.cases[FS.i] = Math.max(FS.pts, S.cases[FS.i] || 0); addXP(Math.round(FS.pts / 5), b); if (FS.pts >= 60) confetti(); save(); } render(true); }
 else if (k === 'ld-pick') { const D = LD; if (D.pick !== null) return; D.pick = +b.dataset.j; const ok = D.list[D.i].opts[D.pick].ok; D.a.push(ok ? 1 : 0); if (ok) { D.score++; addXP(5, b); } fx(ok, b); render(true); }
 else if (k === 'ld-next') { LD.i++; LD.pick = null; LD.opts = null; render(true); }
 else if (k === 'ld-new') { LD = null; render(); }
 else if (k === 'ld-share') { const url = b.dataset.l, text = tx('KälteCoach-Duell: Schaffst du mehr als ich?', 'KälteCoach duel: can you beat me?'); if (navigator.share) navigator.share({ title: 'KälteCoach', text, url }).catch(() => { }); else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast(tx('Link kopiert', 'Link copied'))); }
 else if (k === 'rp-print') printReport();
 else if (k === 'rp-file') { const R = report(); shareFile(`kaeltecoach-bericht-${slug(R.name)}-${R.date}.json`, JSON.stringify(R, null, 1)); }
});
view.addEventListener('submit', e => {
 const id = e.target.id;
 if (id === 'phf') savePhoto(e.target);
 else if (id === 'ldf') { const f = new FormData(e.target), n = +f.get('lf') || 0; S.ldName = String(f.get('n')).trim().slice(0, 16); save(); const qs = shuffle((n ? byLf(n) : POOL).filter(q => !q.gen && q.type !== 'multi' && /^b\d+$/.test(q.id))).slice(0, 7); ldStart(qs, 'me', null); LD.lf = n; render(true); }
 else if (id === 'ldf2') { const f = new FormData(e.target), p = e.target.dataset.p, c = dec(p); S.ldName = String(f.get('n')).trim().slice(0, 16); save(); const qs = ldQs(c.q); if (!qs.length) { toast(tx('Die Fragen dieses Duells gibt es in deiner App-Version nicht.', 'This duel’s questions are not in your app version.')); return; } ldStart(qs, 'opp', p); render(true); }
 else if (id === 'pkf') { const f = new FormData(e.target), ids = f.getAll('m'); if (!ids.length) { toast(tx('Bitte mindestens ein Material wählen.', 'Please pick at least one material.')); return; } const pk = makePack(ids, String(f.get('t') || '').trim()); shareFile(`kaeltecoach-paket-${slug(pk.title)}.json`, JSON.stringify(pk)); }
 else if (id === 'tpf') { const f = new FormData(e.target), pk = textPack(String(f.get('t')).trim(), f.get('lf'), String(f.get('x') || '')); const n = pk.mats[0].cards.length; if (!n) { $('#tpmsg').innerHTML = `<p class="not">${tx('Keine gültige Zeile gefunden. Format: Frage | Antwort | falsch | …', 'No valid line. Format: question | answer | wrong | …')}</p>`; return; } $('#tpmsg').innerHTML = `<p class="muted small">${n} ${tx('Fragen im Paket', 'questions in pack')}</p>`; shareFile(`kaeltecoach-paket-${slug(pk.title)}.json`, JSON.stringify(pk)); }
});
view.addEventListener('input', e => { if (e.target.closest('#rpf')) { const f = new FormData($('#rpf')); S.rpName = String(f.get('n') || '').slice(0, 40); S.rpKl = String(f.get('k') || '').slice(0, 20); save(); } });
view.addEventListener('change', e => {
 if (e.target.id === 'pkfile' && e.target.files[0]) { const fl = e.target.files[0], msg = $('#pkmsg'); if (fl.size > 2e6) { msg.innerHTML = `<p class="not">${tx('Datei zu groß.', 'File too large.')}</p>`; return; }
  fl.text().then(t => { const n = importPack(JSON.parse(t)); toast(`📥 ${n} ${tx('Fragen geladen', 'questions loaded')}`, 'badge'); confetti(); msg.innerHTML = `<p class="okt">✓ ${n} ${tx('Fragen geladen – zu finden unter', 'questions loaded – find them under')} <a href="#eigene">${tx('Eigene Materialien', 'Own materials')}</a>.</p>`; }).catch(() => { msg.innerHTML = `<p class="not">${tx('Das ist kein gültiges KälteCoach-Fragen-Paket.', 'This is not a valid KälteCoach question pack.')}</p>`; }); }
});
/* beim Betreten der Bauteil-Seite Fotos laden */
window.addEventListener('hashchange', () => { if (/^#spiel-bauteil/.test(location.hash) && PHOTOS().length) loadPhotos().then(() => render(true)); if (/^#duell-/.test(location.hash)) LD = null; });
if (/^#spiel-bauteil/.test(location.hash) && PHOTOS().length) loadPhotos().then(() => render(true));
render(true);
})();

}
