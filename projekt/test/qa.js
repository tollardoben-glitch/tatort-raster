/* Unabhängige Qualitätskontrolle. Aufruf: node test/qa.js [Anzahl pro Stufe] [leicht|mittel|schwer]
   Prüft die fertige HTML-Datei. Hinweise werden aus dem DEUTSCHEN TEXT gelesen,
   die Lösungen mit einem eigenen, simplen Zeilen-Solver gezählt. */
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'tatort-raster.html'), 'utf8');
const engine = html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const rest = html.match(/<\/script>\s*<script>([\s\S]*?)<\/script>/)[1];
const { TR, caseFile } = new Function(engine + rest + ';return {TR,caseFile}')();
const ANZ = +process.argv[2] || 200;
const WALK = { stuhl: 1, bett: 1, teppich: 1 };
const TYP = { Stuhl: 'stuhl', Bett: 'bett', Teppich: 'teppich', Tisch: 'tisch', Regal: 'regal', Pflanze: 'pflanze', TV: 'tv' };

function parse(P, txt) {
  const N = P.N, idx = n => { const i = P.people.findIndex(p => p.n === n); if (i < 0) throw Error('Name? ' + txt); return i; };
  let m; const s = txt.replace(/\.$/, ''), sp = s.indexOf(' '), p = idx(s.slice(0, sp)), r = s.slice(sp + 1);
  const R = c => Math.floor(c / N), C = c => c % N;
  const nachbar = (c, o) => [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([a, b]) => { const y = R(c) + a, x = C(c) + b; return y >= 0 && x >= 0 && y < N && x < N && P.room[y * N + x] === P.room[c] && P.obj[y * N + x] === o; });
  const un = f => ({ p, q: null, f }), bi = (q, f) => ({ p, q: idx(q), f });
  if (m = r.match(/^stand (nicht )?neben eine[mr] (\w+)$/)) return un(c => nachbar(c, TYP[m[2]]) === !m[1]);
  if (m = r.match(/^(?:sass|stand) auf einem (\w+)$/)) return un(c => P.obj[c] === TYP[m[1]]);
  if (m = r.match(/^stand (nicht )?am Rand des Grundrisses$/)) return un(c => (R(c) === 0 || C(c) === 0 || R(c) === N - 1 || C(c) === N - 1) === !m[1]);
  if (m = r.match(/^war in der (ersten|letzten) (Zeile|Spalte)$/)) return un(c => (m[2] === 'Zeile' ? R : C)(c) === (m[1] === 'ersten' ? 0 : N - 1));
  if (m = r.match(/^war in Zeile (\d)$/)) return un(c => R(c) === m[1] - 1);
  if (m = r.match(/^war in Spalte ([A-H])$/)) return un(c => C(c) === m[1].charCodeAt(0) - 65);
  if (m = r.match(/^war (nicht )?allein in (ihrem|seinem) Raum$/)) return { p, all: sol => (sol.filter(c => P.room[c] === P.room[sol[p]]).length === 1) === !m[1] };
  if (m = r.match(/^war (nicht )?im selben Raum wie (\S+)$/)) return bi(m[2], (a, b) => (P.room[a] === P.room[b]) === !m[1]);
  const D = { nördlich: [R, 1], südlich: [R, -1], westlich: [C, 1], östlich: [C, -1] };
  if (m = r.match(/^war genau (eine|zwei) (Zeilen?|Spalten?) (\S+) von (\S+)$/)) { const [f, z] = D[m[3]], k = m[1] === 'eine' ? 1 : 2; if ((f === R) !== m[2].startsWith('Zeile')) throw Error('Achse ' + txt); return bi(m[4], (a, b) => (f(b) - f(a)) * z === k); }
  if (m = r.match(/^war weiter (\S+) als (\S+)$/)) { const [f, z] = D[m[1]]; return bi(m[2], (a, b) => (f(b) - f(a)) * z > 0); }
  if (m = r.match(/^war (nicht )?(.+)$/)) { const i = P.rooms.findIndex(x => x.wo === m[2]); if (i < 0) throw Error('Unbekannt: ' + txt); return un(c => (P.room[c] === i) === !m[1]); }
}
function zaehle(P, cl, cap) {               /* Zeile für Zeile, keine Heuristik aus dem Spiel */
  const N = P.N, V = N - 1, sol = Array(N).fill(-1); let n = 0, cols = 0; const all = [];
  const un = [...Array(N)].map((_, p) => cl.filter(k => k.p === p && k.f && k.q === null)), bi = cl.filter(k => k.q !== null && k.f), gl = cl.filter(k => k.all);
  const okTab = [...Array(N)].map((_, p) => [...Array(N * N)].map((_, c) => (!P.obj[c] || !!WALK[P.obj[c]]) && un[p].every(k => k.f(c))));
  (function rec(r) {
    if (n >= cap) return;
    if (r === N) { if (sol.filter(c => P.room[c] === P.room[sol[V]]).length === 2 && gl.every(k => k.all(sol))) { n++; all.push(sol.slice()); } return; }
    for (let p = 0; p < N; p++) if (sol[p] < 0) for (let c = r * N; c < r * N + N; c++) {
      if (cols >> (c % N) & 1 || !okTab[p][c]) continue;
      sol[p] = c;
      if (bi.every(k => sol[k.p] < 0 || sol[k.q] < 0 || (k.p !== p && k.q !== p) || k.f(sol[k.p], sol[k.q]))) { cols |= 1 << c % N; rec(r + 1); cols &= ~(1 << c % N); }
      sol[p] = -1;
    }
  })(0);
  return { n, all };
}
let fehler = 0; const F = (P, m) => { fehler++; console.log('FEHLER', P.diff, P.seed, m); };
for (const diff of ['leicht', 'mittel', 'schwer'].filter(d => !process.argv[3] || d === process.argv[3])) {
  const st = { n: 0, eindeutig: 0, wahr: 0, moerder: 0, logik: 0, minimal: 0, tipps: 0, arten: {}, hinweise: 0, zeit: [], titel: {} };
  for (let i = 0; i < ANZ; i++) {
    const t = performance.now(), P = TR.make('qa-' + i, diff); st.zeit.push(performance.now() - t); st.n++;
    const N = P.N, V = N - 1, texte = P.clues.map(c => TR.clueText(P, c)), cl = texte.map(t => parse(P, t));
    /* Aufbau */
    if (N !== { leicht: 5, mittel: 6, schwer: 8 }[diff] || P.people.length !== N || new Set(P.people.map(p => p.n[0])).size !== N) F(P, 'Figuren');
    P.rooms.forEach((_, r) => { const z = []; P.room.forEach((x, c) => x === r && z.push(c)); const s = new Set([z[0]]), q = [z[0]]; while (q.length) { const c = q.pop(); for (const d of [c - N, c + N, c % N ? c - 1 : -1, c % N < N - 1 ? c + 1 : -1]) if (P.room[d] === r && !s.has(d)) { s.add(d); q.push(d); } } if (s.size !== z.length || !z.length) F(P, 'Raum nicht zusammenhängend'); });
    if (new Set(P.sol.map(c => Math.floor(c / N))).size !== N || new Set(P.sol.map(c => c % N)).size !== N || P.sol.some(c => P.obj[c] && !WALK[P.obj[c]])) F(P, 'Lösung verletzt Regeln');
    for (let p = 0; p < V; p++) { const n = cl.filter(k => k.p === p).length; if (n < 1 || n > 2) F(P, 'Hinweiszahl'); }
    if (cl.some(k => k.p === V)) F(P, 'Opfer hat Zusatzhinweis');
    /* Kernprüfungen */
    const z = zaehle(P, cl, 1e9); if (z.n === 1 && z.all[0].join() === P.sol.join()) st.eindeutig++; else F(P, z.n + ' Lösungen');
    if (cl.every(k => k.all ? k.all(P.sol) : k.q === null ? k.f(P.sol[k.p]) : k.f(P.sol[k.p], P.sol[k.q]))) st.wahr++; else F(P, 'falscher Hinweis');
    const im = P.sol.map((c, p) => p).filter(p => p !== V && P.room[P.sol[p]] === P.room[P.sol[V]]); if (im.length === 1 && im[0] === P.killer) st.moerder++; else F(P, 'Mörder');
    if (TR.solveLogic(P, P.clues, 8).solved) st.logik++; else F(P, 'nur mit Raten lösbar');
    /* Tippkette: nur mit Tipps bis zur Lösung, kein Tipp darf die Lösung ausschliessen */
    const cand = TR.freshCand(P); let s, k = 0, ok = true;
    while ((s = TR.nextStep(P, cand)) && k++ < 400) { for (const [p, c] of s.rem) { if (P.sol[p] === c) ok = false; cand[p][c] = 0; } if (/undefined|NaN|null|ß/.test(s.text)) ok = false; }
    if (ok && cand.every((a, p) => TR.list(a).join() === '' + P.sol[p])) st.tipps++; else F(P, 'Tippkette');
    /* überflüssige Hinweise */
    if (cl.every((k, j) => { if (cl.filter(x => x.p === k.p).length < 2) return true; const less = cl.filter((_, x) => x !== j); return zaehle(P, less, 2).n > 1 || !TR.solveLogic(P, P.clues.filter((_, x) => x !== j), TR.LEVELS[diff].tech).solved; })) st.minimal++; else F(P, 'überflüssiger Hinweis');
    if (JSON.stringify(TR.make('qa-' + i, diff)) !== JSON.stringify(TR.make('qa-' + i, diff))) F(P, 'nicht deterministisch');
    const cf = caseFile(P); if (/[{}ß]|undefined/.test(cf.intro + cf.motive + cf.title + cf.clue + texte.join())) F(P, 'Text');
    P.clues.forEach(c => { const a = TR.kind(c); st.arten[a] = (st.arten[a] || 0) + 1; st.hinweise++; });
  }
  st.zeit.sort((a, b) => a - b);
  console.log(`\n${diff.toUpperCase()}: ${st.n} Rätsel\n  genau eine Lösung ${st.eindeutig}/${st.n} | alle Hinweise wahr ${st.wahr}/${st.n} | genau ein Mörder ${st.moerder}/${st.n}\n  ohne Raten lösbar ${st.logik}/${st.n} | Tipps führen zur Lösung ${st.tipps}/${st.n} | kein überflüssiger Hinweis ${st.minimal}/${st.n}\n  Zeit Median ${st.zeit[ANZ >> 1].toFixed(0)} ms, Maximum ${st.zeit[ANZ - 1].toFixed(0)} ms | Hinweise pro Fall ${(st.hinweise / st.n).toFixed(1)}\n  Mischung ` + Object.entries(st.arten).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round(v / st.hinweise * 100)}%`).join(', '));
}
const T = TR.tutorial(), tz = zaehle(T, T.clues.map(c => parse(T, TR.clueText(T, c))), 1e9);
console.log(`\nÜBUNGSFALL: ${tz.n} Lösung, korrekt: ${tz.all[0].join() === T.sol.join()}`); if (tz.n !== 1) fehler++;
console.log(`\nFehler insgesamt: ${fehler}`); process.exit(fehler ? 1 : 0);
