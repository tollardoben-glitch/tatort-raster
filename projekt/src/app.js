(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
var calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ============================================================
   Speicher (localStorage, abgesichert)
   ============================================================ */
var KEY = 'tatort-raster-v1';
var store = { set: { autoX: true, sound: true, music: true, storm: true }, best: {}, count: {}, streak: { last: '', n: 0, max: 0 }, days: {}, daily: null, endless: null, tut: false, final: null, xp: -1, badges: {}, wall: [], themes: {}, clean: 0, trace: 0, finals: 0, ich: null, mond: null, funde: {} };
try {
  var raw = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (raw && typeof raw === 'object') Object.keys(store).forEach(function (k) {
    if (raw[k] === undefined || raw[k] === null) return;
    if (k === 'set' || k === 'streak') Object.assign(store[k], raw[k]); else store[k] = raw[k];
  });
} catch (e) { /* ohne Speicher weiterspielen */ }
function persist() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* Speicher gesperrt oder voll */ } }
function validSave(s) {
  try { return !!(s && s.P && s.P.v === 1 && s.P.sol.length === s.P.N && s.placed.length === s.P.N && s.x.length === s.P.N * s.P.N && s.notes.length === s.x.length); } catch (e) { return false; }
}
if (!validSave(store.daily)) store.daily = null;
if (!validSave(store.endless)) store.endless = null;
if (!validSave(store.final)) store.final = null;
if (!validSave(store.mond)) store.mond = null;
store.ich = safeMe(store.ich); setLook(store.ich);
if (!Array.isArray(store.wall)) store.wall = [];
/* Punkte für Fälle, die vor Version 2 gelöst wurden */
var BASE = { leicht: 100, mittel: 200, schwer: 400 };
if (!(store.xp >= 0)) { store.xp = 0; Object.keys(BASE).forEach(function (k) { store.xp += (store.count[k] || 0) * BASE[k]; }); }

/* ============================================================
   Ton: kleine synthetische Geräusche
   ============================================================ */
var ac = null;
function audio() { return store.set.sound ? context() : null; }
function context() {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; }
  return ac;
}
function tone(f, t, len, vol, type, to) {
  var a = audio(); if (!a) return;
  var o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t;
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + len);
  g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(vol, s + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, s + len);
  o.connect(g); g.connect(a.destination); o.start(s); o.stop(s + len + 0.02);
}
function noise(t, len, vol, freq, q) {
  var a = audio(); if (!a) return;
  var n = Math.floor(a.sampleRate * len), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
  var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q || 0.8; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(a.destination); s.start(a.currentTime + t);
}
var sfx = {
  place: function () { tone(190, 0, 0.12, 0.25, 'triangle', 90); noise(0, 0.06, 0.25, 900); },
  lift: function () { noise(0, 0.08, 0.14, 2400); },
  pencil: function () { noise(0, 0.07, 0.22, 3600, 2); noise(0.09, 0.07, 0.2, 3000, 2); },
  tick: function () { noise(0, 0.03, 0.25, 2200, 3); },
  no: function () { tone(130, 0, 0.16, 0.2, 'triangle', 95); },
  stamp: function () { tone(95, 0, 0.35, 0.6, 'sine', 38); noise(0, 0.14, 0.6, 420); },
  flash: function () { noise(0, 0.22, 0.4, 5200, 0.5); tone(2400, 0.05, 0.7, 0.03, 'sine', 5200); },
  bars: function () { [0, 0.07, 0.12].forEach(function (t) { tone(330, t, 0.7, 0.12, 'square', 310); tone(812, t, 0.5, 0.06, 'triangle'); }); noise(0, 0.3, 0.6, 700); },
  paper: function () { noise(0, 0.5, 0.25, 1500, 0.4); noise(0.35, 0.4, 0.22, 2200, 0.4); },
  sting: function () { [110, 130.8, 164.8, 207.7].forEach(function (f) { tone(f, 0, 2, 0.12, 'sawtooth'); }); },
  spot: function () { noise(0, 0.09, 0.3, 1200, 2); tone(420, 0, 0.09, 0.06, 'square'); },
  win: function () { [220, 261.6, 329.6, 415.3, 523.2, 659.3].forEach(function (f, i) { tone(f, i * 0.1, 0.9, 0.13, 'triangle'); }); }
};
/* Musik läuft erst nach der ersten Berührung und nie im Hintergrund */
var touched = false;
function music() {
  if (!touched || !store.set.music || document.hidden) { Band.stop(); if (document.hidden && ac && ac.state === 'running') ac.suspend(); return; }
  Band.start(context());
  var lv = 0; if (G && !$('game').hidden) { var n = G.placed.filter(function (c) { return c >= 0; }).length / G.P.N; lv = n >= 0.7 ? 3 : n >= 0.35 ? 2 : 1; } Band.level(lv);
}
['pointerup', 'keydown'].forEach(function (e) { window.addEventListener(e, function () { if (!touched) { touched = true; music(); } else if (ac && ac.state !== 'running' && !document.hidden) { ac.resume(); } }, true); });
document.addEventListener('visibilitychange', music);
function voice(id, len) {
  var f = id === ME ? LOOK[ME] : TR.PEOPLE.filter(function (p) { return p.id === id; })[0], base = (f.g === 'f' ? 260 : 125) * (0.85 + TR.hash('stimme' + id) % 40 / 100), n = Math.min(16, Math.max(4, Math.round(len / 6)));
  for (var i = 0; i < n; i++) tone(base * (0.88 + Math.random() * 0.3), i * 0.085, 0.07, 0.07, TR.hash(id) % 2 ? 'square' : 'triangle', base * 0.9);
}
function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* nicht unterstützt */ } }

/* ============================================================
   Generator im Worker, sonst häppchenweise im Hauptthread
   ============================================================ */
var worker = null, jobs = {}, jobId = 0;
function chunked(seed, diff) {
  return new Promise(function (res) {
    var g = TR.generate(seed, diff);
    (function run() {
      var end = performance.now() + 9, x;
      do { x = g.next(); } while (!x.done && performance.now() < end);
      if (x.done) res(x.value); else setTimeout(run, 0);
    })();
  });
}
function killWorker() {
  if (worker) { try { worker.terminate(); } catch (e) { /* schon beendet */ } }
  worker = false;
  Object.keys(jobs).forEach(function (k) { var j = jobs[k]; delete jobs[k]; clearTimeout(j.t); chunked(j.seed, j.diff).then(j.res); });
}
function generate(seed, diff) {
  if (worker === null) try {
    var src = $('engine').textContent + ';onmessage=function(e){postMessage({id:e.data.id,P:TR.make(e.data.seed,e.data.diff)})}';
    worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    worker.onmessage = function (e) { var j = jobs[e.data.id]; if (j) { clearTimeout(j.t); delete jobs[e.data.id]; j.res(e.data.P); } };
    worker.onerror = killWorker;
  } catch (e) { worker = false; }
  if (!worker) return chunked(seed, diff);
  return new Promise(function (res) {
    var id = ++jobId; jobs[id] = { res: res, seed: seed, diff: diff, t: setTimeout(killWorker, 8000) };
    worker.postMessage({ id: id, seed: seed, diff: diff });
  });
}

/* ============================================================
   Hilfen
   ============================================================ */
function fmt(s) { s = Math.floor(s); var h = Math.floor(s / 3600), p = function (n) { return (n < 10 ? '0' : '') + n; }; return (h ? h + ':' : '') + p(Math.floor(s / 60) % 60) + ':' + p(s % 60); }
function dkey(d) { var p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
function shift(key, n) { var a = key.split('-'); return dkey(new Date(+a[0], a[1] - 1, +a[2] + n)); }
function longDate(key) { var a = key.split('-'), d = new Date(+a[0], a[1] - 1, +a[2]); return ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'][d.getDay()] + ', ' + d.getDate() + '. ' + ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'][d.getMonth()] + ' ' + d.getFullYear(); }
function dailyDiff(key) { var a = key.split('-'), w = new Date(+a[0], a[1] - 1, +a[2]).getDay(); return w === 1 || w === 2 ? 'leicht' : w === 0 || w === 6 ? 'schwer' : 'mittel'; }
function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
var tt;
function toast(msg) { var t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 2300); }
function tint(P, p) { return p === P.N - 1 ? RED : TINTS[p]; }
function face(P, p) { return '<span class="face' + (p === P.N - 1 ? ' v' : '') + '" style="--t:' + tint(P, p) + '">' + portrait(P.people[p].id, tint(P, p)) + '<b>' + P.people[p].id + '</b></span>'; }
/* Überlagerung */
var ovClose = null, lastFocus = null;
function openOv(html, closable) {
  var o = $('ov'); if (o.hidden) lastFocus = document.activeElement;
  o.innerHTML = html; o.hidden = false; o.scrollTop = 0; ovClose = closable || null;
  var b = o.querySelector('button'); if (b) b.focus({ preventScroll: true });
}
function closeOv() { $('ov').hidden = true; $('ov').innerHTML = ''; ovClose = null; if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true }); }
$('ov').addEventListener('click', function (e) { if (e.target === this && ovClose) ovClose(); });
function on(sel, fn) { $('ov').querySelectorAll(sel).forEach(function (el) { el.addEventListener('click', function (e) { fn(el, e); }); }); }

/* ============================================================
   Übersicht
   ============================================================ */
var installEvt = null;
function renderHome() {
  var today = dkey(new Date()), diff = dailyDiff(today), m = TR.meta('tag-' + today), st = STORIES[m.theme][m.story];
  var done = store.days[today], cur = store.daily && store.daily.key === today && !store.daily.solved ? store.daily : null;
  var sk = store.streak, streak = sk.last === today || sk.last === shift(today, -1) ? sk.n : 0;
  var week = rep(7, function (i) { var k = shift(today, i - 6), d = new Date(+k.slice(0, 4), k.slice(5, 7) - 1, +k.slice(8)); return '<i class="' + (store.days[k] ? 'on ' : '') + (i === 6 ? 'now' : '') + '">' + ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d.getDay()] + '</i>'; });
  var L = 'TATORTRASTER'.split('');
  var logo = L.map(function (c, i) { return i === 4 ? '<span class="pic" style="animation-delay:.2s">' + portrait('K', '#3f7a4f') + '</span>' : '<span class="' + (i === 7 ? 'lit' : '') + '" style="animation-delay:' + i * 0.05 + 's">' + c + '</span>'; }).join('');
  var e = store.endless && !store.endless.solved ? store.endless : null;
  $('home').innerHTML = '<div class="hero">' + sceneSvg('stadt') + '<h1 class="logo" aria-label="Tatort-Raster">' + logo + '</h1></div>' + (heute() ? '<div class="extra grain"><small>Extrablatt</small><b>Heute gehört die Stadt ' + store.ich.n + '!</b><span>Kripo gratuliert. Alle Verdächtigen haben ein Alibi und Kuchen.</span></div>' : '') + '<div class="files">' +
    '<article class="folder daily grain" data-tab="Fall des Tages"><div class="sheet grain"><div class="photo">' + sceneSvg(m.theme) + '</div><div class="txt"><p class="meta">' + longDate(today) + '<br>' + TR.LEVELS[diff].label + ', ' + TR.LEVELS[diff].N + '×' + TR.LEVELS[diff].N + ', ' + TR.THEMES[m.theme].name + '</p><h2>' + st.t + '</h2><p>' +
    (done ? 'Gelöst in ' + fmt(done.t) + (done.tips ? ' mit ' + done.tips + (done.tips === 1 ? ' Tipp' : ' Tipps') : ' ohne Tipps') + '. Morgen liegt eine neue Akte auf dem Tisch.' : st.ort + '. Heute ermitteln alle im selben Fall.') +
    '</p><div class="week" aria-label="Letzte sieben Tage">' + week + '</div><div class="row"><button class="btn" id="hDaily">' + (done ? 'Auflösung lesen' : cur ? 'Weiter ermitteln' : 'Akte öffnen') + '</button><span class="meta">Serie: ' + streak + (streak === 1 ? ' Tag' : ' Tage') + (sk.max > 1 ? '<br>Längste: ' + sk.max + ' Tage' : '') + '</span></div></div></div></article>' +
    '<div class="right">' + careerCard() + '<section class="folder grain" data-tab="Endlosmodus">' + (e ? '<button class="btn resume" id="hResume">Weiter: ' + caseFile(e.P).title + '</button>' : '') + '<div class="lv">' +
    ['leicht', 'mittel', 'schwer'].map(function (d) {
      var n = TR.LEVELS[d].N, g = n - 1, pat = rep(g * g, function (i) { return '<i class="' + ((((i / g) | 0) * 2 + 1) % g === i % g ? 'p' : '') + '"></i>'; });
      return '<button class="grain" data-d="' + d + '"><span class="mini" style="grid-template-columns:repeat(' + g + ',1fr)" aria-hidden="true">' + pat + '</span><span><b>' + TR.LEVELS[d].label + '</b><small>' + n + '×' + n + ', ' + { leicht: 'viele direkte Hinweise', mittel: 'gemischte Hinweise', schwer: 'viele Beziehungen und Richtungen' }[d] + '</small></span><span class="best">' + (store.best[d] ? fmt(store.best[d]) + '<small>Bestzeit</small>' : store.count[d] ? store.count[d] + '<small>gelöst</small>' : '') + '</span></button>';
    }).join('') + '</div></section><section class="folder grain" data-tab="Büro"><div class="foot"><button class="btn" id="hTut">' + (store.tut ? 'Übungsfall wiederholen' : 'Neu hier? Übungsfall starten') + '</button><button class="btn alt" id="hRules">Spielregeln</button><button class="btn alt" id="hIch">Meine Figur' + (store.ich ? ': ' + store.ich.n : '') + '</button><button class="btn alt" id="hStats">Statistik</button>' + (installEvt ? '<button class="btn alt" id="hInst">Als App installieren</button>' : '') + '</div></section></div></div>';
  music();
  $('hDaily').onclick = function () {
    if (store.daily && store.daily.key === today) { if (store.daily.solved) { G = store.daily; newspaper(false); } else startSave(store.daily, true); return; }
    newCase('daily', 'tag-' + today, diff, today);
  };
  if (e) $('hResume').onclick = function () { startSave(store.endless, true); };
  $('home').querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { askEndless(b.dataset.d); }; });
  $('hIch').onclick = figur; $('hWall').onclick = wall; $('hBadges').onclick = badges;
  if ($('hFinal')) $('hFinal').onclick = function () { if (store.final && !store.final.solved) startSave(store.final, true); else newCase('final', 'schatten-' + (store.finals + 1), 'schwer', ''); };
  $('hTut').onclick = startTutorial; $('hRules').onclick = rules; $('hStats').onclick = statistics;
  if ($('hInst')) $('hInst').onclick = function () { var e = installEvt; installEvt = null; e.prompt(); renderHome(); };
}
/* ---------- Meine Figur und ihre Geheimnisse ---------- */
function heute() { var i = store.ich, d = new Date(); return !!i && i.tag === d.getDate() && i.mon === d.getMonth() + 1; }
function fund(k, still) {
  if (store.funde[k]) return false;
  store.funde[k] = 1; var i = store.ich, need = ['mond', 'gast'].concat(i && i.pal ? ['pal'] : []), done = need.every(function (x) { return store.funde[x]; });
  if (done && !store.badges.insider) { store.badges.insider = 1; if (still) G.neu.push('insider'); else setTimeout(function () { sfx.win(); toast('Geheimes Abzeichen: Insider'); }, 2500); }
  persist(); return true;
}
function palShow() {
  var o = $('board').querySelector('.pal'); if (o) o.remove();
  var i = store.ich; if (!i || !i.pal || G.mode === 'tutorial' || (G.mode !== 'mond' && TR.hash(G.P.seed + '|begleiter') % 2)) return;
  var b = document.createElement('button'), N = G.P.N; b.className = 'pal'; b.style.left = (1 + TR.hash(G.P.seed + '|wo') % (N - 1)) * 100 / N + '%'; b.setAttribute('aria-label', 'Versteckter Begleiter'); b.innerHTML = '<span>' + palSvg(i.pal) + '</span>';
  b.onclick = function (e) { e.stopPropagation(); if (ui.busy) return; b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); sfx.place(); var neu = fund('pal'); toast(neu ? 'Gefunden! Der Begleiter von ' + i.n + '.' : i.spruch || 'Pst, ich ermittle verdeckt.'); };
  $('board').appendChild(b);
}
var mondN = 0, mondT = 0;
window.addEventListener('click', function (e) {
  if ($('home').hidden || !$('ov').hidden || e.target.closest('button')) return;
  var m = document.querySelector('#home .mond'); if (!m) return; var r = m.getBoundingClientRect();
  if (e.clientX < r.left - 12 || e.clientX > r.right + 12 || e.clientY < r.top - 12 || e.clientY > r.bottom + 12) return;
  if (Date.now() - mondT > 2500) mondN = 0; mondT = Date.now(); mondN++; sfx.tick(); m.classList.remove('tap'); void m.getBoundingClientRect(); m.classList.add('tap');
  if (mondN < 5) return; mondN = 0;
  if (!store.ich) { toast('Der Mond kennt dich noch nicht. Leg im Büro «Meine Figur» an.'); return; }
  sfx.sting(); if (store.mond && !store.mond.solved) startSave(store.mond, true); else newCase('mond', 'mond-' + Date.now().toString(36), 'mittel', '');
});
function figur() {
  var i = store.ich || { n: '', g: 'm', rolle: '', spruch: '', tag: 0, mon: 0, hair: 'short', hc: '#4a2f1f', skin: '1', face: '', eye: '', wear: 'open', pal: '' };
  function sel(k, l, opts) { return '<label>' + l + '<select data-f="' + k + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(i[k]) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; }
  function txt(k, l, max, ph) { return '<label class="w">' + l + '<input data-f="' + k + '" maxlength="' + max + '" value="' + i[k] + '" placeholder="' + ph + '" autocomplete="off"></label>'; }
  openOv('<div class="dlg grain wide fig"><h2>Meine Figur</h2><p class="meta">Bleibt nur auf diesem Gerät. Nichts davon wird hochgeladen.</p><div class="figtop"><div id="fPic"></div><div>' + txt('n', 'Name oder Spitzname', 14, 'Pflichtfeld') + txt('rolle', 'Rolle im Spiel', 22, 'z. B. Barista') + '</div></div>' + txt('spruch', 'Dein Spruch', 70, 'Sagt deine Figur im Verhör') + '<div class="grid">' +
    sel('g', 'Anrede', [['m', 'er'], ['f', 'sie']]) + sel('hair', 'Haare', ICH.hair) + sel('hc', 'Haarfarbe', ICH.hc) + sel('skin', 'Hautton', ICH.skin) + sel('face', 'Bart', ICH.face) + sel('eye', 'Brille', ICH.eye) + sel('wear', 'Kleidung', ICH.wear) + sel('pal', 'Begleiter', ICH.pal) +
    sel('tag', 'Dein Tag', [[0, 'Keiner']].concat(rep(31, function (d) { return d + 1 + ','; }).split(',').slice(0, 31).map(function (d) { return [d, d + '.']; }))) + sel('mon', 'Monat', [[0, 'Keiner']].concat(MONATE.map(function (m, k) { return [k + 1, m]; }))) +
    '</div><p class="meta">Deine Figur taucht danach in manchen neuen Endlosfällen auf. Weitere Geheimnisse musst du selbst finden. Nur so viel: Schau nachts nach oben.</p><div class="stack"><button class="btn" id="fOk">Speichern</button>' + (store.ich ? '<button class="btn alt" id="fDel">Figur löschen</button>' : '') + '<button class="btn alt" data-x>Abbrechen</button></div></div>', zu);
  function read() { var r = {}; $('ov').querySelectorAll('[data-f]').forEach(function (e) { r[e.dataset.f] = e.value; }); return r; }
  function show() { var r = read(); r.n = r.n || 'x'; setLook(safeMe(r)); $('fPic').innerHTML = portrait(ME, TINTS[0]); }
  function zu() { setLook(store.ich); closeOv(); }
  $('ov').querySelectorAll('select').forEach(function (e) { e.onchange = show; }); show(); on('[data-x]', zu);
  $('fOk').onclick = function () { var m = safeMe(read()); if (!m) { toast('Ein Name fehlt noch.'); $('ov').querySelector('[data-f="n"]').focus(); return; } store.ich = m; persist(); sfx.stamp(); zu(); showHome(); toast('Willkommen in der Akte, ' + m.n + '.'); };
  if ($('fDel')) $('fDel').onclick = function () { store.ich = null; store.mond = null; [store.endless].forEach(function (g) { if (g && meIn(g.P) >= 0) store.endless = null; }); store.wall = store.wall.filter(function (w) { return w.id !== ME; }); persist(); zu(); showHome(); toast('Figur und Angaben gelöscht.'); };
}
function careerCard() {
  var r = rankOf(store.xp), nx = RANKS[r + 1], pc = nx ? (store.xp - RANKS[r][0]) / (nx[0] - RANKS[r][0]) * 100 : 100, tr = Math.min(NEED, store.trace), own = Object.keys(store.badges).length;
  var fin = store.final && !store.final.solved;
  return '<section class="folder grain" data-tab="Dienstausweis"><div class="sheet grain idc"><div class="rk">' + rankSvg(r) + '</div><div><b>' + RANKS[r][1] + '</b><p class="meta">' + store.xp + ' Punkte' + (nx ? ', noch ' + (nx[0] - store.xp) + ' bis ' + nx[1] : ', höchster Rang') + '</p><div class="xp"><i style="width:' + pc.toFixed(1) + '%"></i></div></div></div>' +
    '<div class="two"><button class="btn alt" id="hWall">Pinnwand</button><button class="btn alt" id="hBadges">Abzeichen ' + own + '/' + BADGES.length + '</button></div>' +
    '<div class="shad">' + cardSvg() + '<div><b>Der Schatten</b><p>' + (tr >= NEED || fin ? 'Alle Spuren führen an einen Ort.' : tr || store.finals ? tr + ' von ' + NEED + ' Spuren. Durchsuche funkelnde Möbel.' : 'In manchen Fällen funkelt ein Möbelstück. Durchsuche es.') + '</p><div class="dots">' + rep(NEED, function (i) { return '<i class="' + (i < tr ? 'on' : '') + '"></i>'; }) + '</div>' + (tr >= NEED || fin ? '<button class="btn" id="hFinal">' + (fin ? 'Finalfall fortsetzen' : 'Zum Finalfall') + '</button>' : '') + '</div></div></section>';
}
function badges() {
  openOv('<div class="dlg grain wide"><h2>Abzeichen</h2><div class="meds">' + BADGES.map(function (b) { var o = !!store.badges[b[0]]; return '<div class="' + (o ? 'own' : '') + '">' + medal(b, o) + '<b>' + b[1] + '</b><small>' + b[2] + '</small></div>'; }).join('') + '</div><div class="stack"><button class="btn" data-x>Schliessen</button></div></div>', closeOv);
  on('[data-x]', closeOv);
}
function wall() {
  var l = store.wall.slice(-24).reverse(), more = store.wall.length - l.length;
  openOv('<div class="cork"><h2>Überführt</h2>' + (l.length ? '<div class="pol">' + l.map(function (w, i) { return '<div style="--r:' + (TR.hash(w.s) % 11 - 5) + 'deg;animation-delay:' + i * 0.05 + 's"><i class="pin"></i>' + portrait(w.id, w.f ? INK : '#8c8577') + '<b>' + w.n + '</b><small>' + w.c + '<br>' + fmt(w.t) + '</small></div>'; }).join('') + '<svg class="yarn"></svg></div>' : '<p class="leer">Noch hängt hier niemand. Löse deinen ersten Fall, dann landet das Foto an dieser Wand.</p>') + (more > 0 ? '<p class="leer">und ' + more + ' weitere im Archiv</p>' : '') + '<button class="btn" data-x>Schliessen</button></div>', closeOv);
  on('[data-x]', closeOv);
  var y = $('ov').querySelector('.yarn'); if (!y) return;
  var o = y.parentNode.getBoundingClientRect(), pts = [].map.call($('ov').querySelectorAll('.pol>div'), function (d) { return [d.offsetLeft + d.offsetWidth / 2, d.offsetTop + 5]; });
  y.setAttribute('viewBox', '0 0 ' + o.width + ' ' + o.height); y.innerHTML = '<path pathLength="1" d="M' + pts.map(function (p, i) { return i ? 'Q' + (p[0] + pts[i - 1][0]) / 2 + ' ' + ((p[1] + pts[i - 1][1]) / 2 + 16) + ' ' + p : p; }).join('') + '"/>';
}
function askEndless(d) {
  var go = function () { newCase('endless', 'E' + Date.now().toString(36) + Math.floor(Math.random() * 1e6), d, ''); };
  var e = store.endless;
  if (!e || e.solved || !e.placed.some(function (c) { return c >= 0; })) return go();
  openOv('<div class="dlg grain"><h2>Offener Fall</h2><p>«' + caseFile(e.P).title + '» ist noch nicht gelöst. Mit einem neuen Fall geht dieser Stand verloren.</p><div class="stack"><button class="btn" data-a="1">Alten Fall fortsetzen</button><button class="btn alt" data-a="2">Neuen Fall beginnen</button></div></div>', closeOv);
  on('[data-a]', function (b) { closeOv(); if (b.dataset.a === '1') startSave(store.endless, true); else go(); });
}
function showHome() { stopTut(); G = null; $('game').hidden = true; $('game').classList.remove('fin'); $('home').hidden = false; document.body.style.overflow = ''; renderHome(); window.scrollTo(0, 0); }
function statistics() {
  var tot = 0; Object.keys(store.count).forEach(function (k) { tot += store.count[k]; });
  openOv('<div class="dlg grain"><h2>Statistik</h2><p>' + (tot ? tot + (tot === 1 ? ' Fall' : ' Fälle') + ' gelöst. ' : 'Noch kein Fall gelöst. ') + 'Bestzeiten zählen nur ohne Tipps.</p><h3>Fälle und Bestzeiten</h3><ul>' + ['leicht', 'mittel', 'schwer'].map(function (d) { return '<li>' + TR.LEVELS[d].label + ': ' + (store.count[d] || 0) + ' gelöst, Bestzeit ' + (store.best[d] ? fmt(store.best[d]) : 'offen') + '</li>'; }).join('') + '</ul><h3>Fall des Tages</h3><ul><li>Gelöste Tage: ' + Object.keys(store.days).length + '</li><li>Längste Serie: ' + store.streak.max + (store.streak.max === 1 ? ' Tag' : ' Tage') + '</li></ul><div class="stack"><button class="btn" data-x>Schliessen</button></div></div>', closeOv);
  on('[data-x]', closeOv);
}
function rules() {
  var leg = function (l) { return '<div class="leg">' + l.map(function (o) { return '<div>' + objSvg(o) + TR.OBJ[o].name + '</div>'; }).join('') + '</div>'; };
  openOv('<div class="dlg grain"><h2>Spielregeln</h2><ul><li>Platziere alle Personen auf dem Grundriss.</li><li>In jeder Zeile und jeder Spalte steht genau eine Person.</li><li>Im Raum des Opfers war genau eine weitere Person. Sie ist der Mörder.</li><li>«Neben» heisst direkt links, rechts, oben oder unten und im selben Raum. Diagonal oder durch eine Tür zählt nicht.</li><li>Norden ist oben, Osten ist rechts.</li></ul><h3>Hier kann jemand stehen</h3>' + leg(['stuhl', 'bett', 'teppich']) + '<h3>Hier ist kein Platz</h3>' + leg(['tisch', 'regal', 'pflanze', 'tv']) + '<h3>Bedienung</h3><ul><li>Person antippen, dann Feld antippen. Oder die Person auf das Feld ziehen.</li><li>Notiz: trägt die gewählte Person klein ins Feld ein.</li><li>Sperren: schliesst Felder mit einem X aus. Du kannst auch darüberwischen.</li><li>Tastatur: Pfeile, Enter, 1 bis 8 für Personen, P, N und X für Werkzeuge, Ctrl+Z für Rückgängig.</li></ul><div class="stack"><button class="btn" data-x>Verstanden</button></div></div>', closeOv);
  on('[data-x]', closeOv);
}

/* ============================================================
   Fall starten
   ============================================================ */
var G = null;               /* aktueller Fall */
var ui = { sel: -1, mode: 'place', hl: null, fresh: -1, busy: false };
var hist = [], fut = [];
function blank(P, mode, key) {
  return { P: P, mode: mode, key: key || '', placed: P.people.map(function () { return -1; }), x: new Array(P.N * P.N).fill(0), notes: new Array(P.N * P.N).fill(0), done: {}, t: 0, tips: 0, miss: 0, solved: false, known: null, read: false };
}
function newCase(mode, seed, diff, key) {
  openOv('<div class="load"><svg viewBox="0 0 100 100"><circle cx="42" cy="42" r="28" fill="#a9d3d6" fill-opacity=".25" stroke="#f3e8cf" stroke-width="8"/><path d="M63 63L90 90" stroke="#f3e8cf" stroke-width="12" stroke-linecap="round"/></svg>Spuren werden gesichert</div>');
  Promise.all([generate(seed, diff), new Promise(function (r) { setTimeout(r, calm ? 0 : 650); })]).then(function (a) {
    var i = store.ich; if (i && (mode === 'mond' || (mode === 'endless' && TR.hash(seed + '|gast') % 3 === 0))) castMe(a[0], i, mode !== 'mond');
    var g = blank(a[0], mode, key);
    store[mode] = g; persist(); startSave(g, false);
  });
}
function startSave(g, resume) {
  G = g; hist = []; fut = []; ui = { sel: -1, mode: 'place', hl: null, fresh: -1, busy: false };
  $('home').hidden = true; $('game').hidden = false; $('game').classList.remove('fin'); document.body.style.overflow = ''; window.scrollTo(0, 0);
  buildGame(); render();
  if (resume && g.read) closeOv(); else briefing();
}
function briefing() {
  var P = G.P, F = caseFile(P), i = 0;
  var typed = F.intro.split(' ').map(function (w) { return '<span style="animation-delay:' + (1.7 + i++ * 0.055).toFixed(2) + 's">' + w + ' </span>'; }).join('');
  openOv('<div class="akte"><div class="in grain">' + (G.read ? '' : '<div class="cover grain"><b>Akte Nr. ' + P.nr + '</b><i>VERTRAULICH</i></div>') + '<div class="sheet grain"><div class="top"><div class="photo">' + sceneSvg(P.theme) + '</div><div><p class="meta">Akte Nr. ' + P.nr + '<br>' + F.place + '<br>Tatzeit ' + F.time + '</p><h2>' + F.title + '</h2><p class="type">' + (G.read ? F.intro : typed) + '</p></div></div><div class="cast">' +
    P.people.map(function (_, p) { return p; }).sort(function (a, b) { return (b === P.N - 1) - (a === P.N - 1); }).map(function (p, k) { var v = p === P.N - 1; return '<div class="' + (v ? 'vic' : '') + '" style="animation-delay:' + (G.read ? 0 : 1.3 + k * 0.08) + 's">' + face(P, p) + '<strong>' + P.people[p].n + '</strong>' + (v ? 'Opfer' : F.role(p)) + '</div>'; }).join('') + '</div><div class="row"><button class="btn" id="go">' + (G.read ? 'Zurück zum Grundriss' : 'Ermittlung aufnehmen') + '</button></div></div></div></div>');
  if (!G.read) { sfx.paper(); setTimeout(function () { sfx.stamp(); }, 260); }
  $('go').onclick = function () { G.read = true; save(); closeOv(); sfx.tick(); if (G.mode === 'tutorial') tutStep(0); };
}

/* ============================================================
   Spielfeld aufbauen und zeichnen
   ============================================================ */
var cellEls = [], cellKeys = [], tokEls = [];
function buildGame() {
  var P = G.P, N = P.N, F = caseFile(P), h = '';
  $('ttl').textContent = F.title;
  $('sub').textContent = G.mode === 'daily' ? 'Fall des Tages, ' + TR.LEVELS[P.diff].label : G.mode === 'tutorial' ? 'Übungsfall' : G.mode === 'mond' ? 'Geheimfall, 6×6' : G.mode === 'final' ? 'Finalfall, 8×8' : TR.LEVELS[P.diff].label + ', ' + N + '×' + N;
  $('game').classList.toggle('small', N < 8 && G.mode !== 'tutorial'); $('game').classList.toggle('tut', G.mode === 'tutorial');
  $('plan').innerHTML = boardSvg(P);
  var b = $('board'); b.parentNode.style.setProperty('--n', N); b.style.setProperty('--vb', N * 100 + 16); b.style.setProperty('--n', N);
  document.querySelector('.cl').innerHTML = rep(N, function (i) { return '<span>' + String.fromCharCode(65 + i) + '</span>'; });
  document.querySelector('.rl').innerHTML = rep(N, function (i) { return '<span>' + (i + 1) + '</span>'; });
  for (var c = 0; c < N * N; c++) h += '<button class="c ' + (TR.walkable(P, c) ? 'w' : 'b') + '" role="gridcell" data-c="' + c + '" tabindex="' + (c ? -1 : 0) + '"></button>';
  $('cells').innerHTML = h; cellEls = [].slice.call($('cells').children); cellKeys = [];
  $('toks').innerHTML = ''; $('fx').innerHTML = ''; tokEls = [];
  $('strip').innerHTML = P.people.map(function (o, p) { return '<button data-p="' + p + '" aria-label="' + o.n + (p === N - 1 ? ', Opfer' : '') + ' wählen">' + face(P, p) + '</button>'; }).join('');
  $('clues').innerHTML = P.people.map(function (o, p) {
    var v = p === N - 1, cl = P.clues.map(function (cl, i) { return [cl, i]; }).filter(function (a) { return a[0].p === p; });
    return '<li class="card' + (v ? ' vic' : '') + '" data-card="' + p + '"><button class="who" data-p="' + p + '" aria-label="' + o.n + ' wählen">' + face(P, p) + '</button><div><button class="nm" data-p="' + p + '" tabindex="-1"><b>' + F.full(p) + '</b> ' + (v ? 'Opfer, ' : '') + F.role(p) + '</button>' +
      (v ? clueBtn('v', o.n + ' war allein mit dem Mörder.') : cl.map(function (a) { return clueBtn(a[1], TR.clueText(P, a[0])); }).join('')) + '</div></li>';
  }).join('');
  $('coach').hidden = true; hush();
  $('game').classList.toggle('noir', G.mode !== 'tutorial'); $('game').classList.toggle('storm', store.set.storm && stormy());
  spur = traceCell(P, G.mode); if (spur >= 0 && !G.tr) cellEls[spur].classList.add('tr');
  palShow();
  roomEls = [].slice.call($('plan').querySelectorAll('.rm'));
  music();
}
/* ---------- Lebendiger Tatort ---------- */
var spur = -1, roomEls = [], nextBolt = 0, sayT;
function stormy() { return !!G && G.mode !== 'tutorial' && (G.mode === 'final' || TR.hash(G.P.seed + '|wetter') % 5 < 2); }
function torch(x, y) { var r = $('board').getBoundingClientRect(); $('torch').firstChild.style.transform = 'translate(' + (x - r.left).toFixed(0) + 'px,' + (y - r.top).toFixed(0) + 'px)'; }
window.addEventListener('pointermove', function (e) { if (G && !$('game').hidden && !ui.busy) torch(e.clientX, e.clientY); }, { passive: true });
window.addEventListener('pointerdown', function (e) { if (G && !$('game').hidden && !ui.busy && e.target.closest('#board')) torch(e.clientX, e.clientY); }, { passive: true });
setInterval(function () {
  if (document.hidden || calm) return;
  var l = document.querySelectorAll($('game').hidden ? '.logo .por' : '#say .por,#toks .por,#strip .por,#clues .por,.verh .por'); if (!l.length) return;
  var p = l[Math.floor(Math.random() * l.length)]; p.classList.add('bl'); setTimeout(function () { p.classList.remove('bl'); }, 140);
  if ($('game').hidden || ui.busy || !$('ov').hidden || !store.set.storm || !stormy()) return;
  var n = Date.now(); if (!nextBolt) nextBolt = n + 7000;
  if (n > nextBolt) { nextBolt = n + 15000 + Math.random() * 20000; var b = $('bolt'); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); noise(0.5, 2.2, 0.5, 90, 0.4); noise(0.7, 1.4, 0.3, 200, 0.5); }
}, 800);
function hush() { clearTimeout(sayT); $('say').hidden = true; }
function say(p) {
  if (tut || !$('coach').hidden) return hush();
  var P = G.P, v = p === P.N - 1, s = v ? { a: '', t: P.people[p].n + ' sagt nichts mehr. Fest steht nur: allein mit dem Mörder.', z: '' } : speech(P, p), el = $('say');
  el.innerHTML = '<div class="pp' + (v ? ' v' : ' talk') + '">' + portrait(P.people[p].id, tint(P, p)) + '</div><button aria-label="Aussage schliessen"><small>' + P.people[p].n + (v ? ', Opfer' : '') + '</small>' + (s.a ? '<em>' + s.a + '</em> ' : '') + '<b>' + s.t + '</b>' + (s.z ? ' <em>' + s.z + '</em>' : '') + '</button>';
  el.hidden = true; void el.offsetWidth; el.hidden = false; el.querySelector('button').onclick = function (e) { e.stopPropagation(); hush(); };
  if (!v) voice(P.people[p].id, s.t.length);
  clearTimeout(sayT); sayT = setTimeout(function () { var q = el.querySelector('.pp'); if (q) q.classList.remove('talk'); sayT = setTimeout(hush, 4500); }, 1500);
}
function findTrace() {
  G.tr = 1; cellEls[spur].classList.remove('tr'); save(); sfx.sting(); hush();
  openOv('<div class="find">' + cardSvg() + '<div class="dlg grain"><h2>Spur ' + Math.min(NEED, store.trace + 1) + ' von ' + NEED + '</h2><p>' + TRACES[Math.min(NEED - 1, store.trace)] + '</p><p class="meta">Die Spur zählt, sobald der Fall gelöst ist.</p><div class="stack"><button class="btn" data-x>Einstecken</button></div></div></div>', closeOv);
  on('[data-x]', closeOv);
}
function clueBtn(i, t) { return '<button class="clue" data-clue="' + i + '" role="checkbox"><span class="bx">' + icon('check') + '</span><span>' + t + '</span></button>'; }
function autoMask() {
  var P = G.P, N = P.N, m = new Array(N * N).fill(0);
  if (!store.set.autoX) return m;
  G.placed.forEach(function (c) { if (c < 0) return; for (var i = 0; i < N; i++) { m[((c / N) | 0) * N + i] = 1; m[i * N + c % N] = 1; } });
  return m;
}
function render() {
  if (!G) return;
  var P = G.P, N = P.N, au = autoMask(), who = {}, hl = ui.hl || {};
  G.placed.forEach(function (c, p) { if (c >= 0) who[c] = p; });
  for (var c = 0; c < N * N; c++) {
    var w = TR.walkable(P, c), man = w && G.x[c], a = w && !man && au[c] && who[c] === undefined, n = who[c] === undefined && !man && !a ? G.notes[c] : 0;
    var k = [man, a, n, who[c], hl.cells && hl.cells.indexOf(c) >= 0, hl.why && hl.why.indexOf(c) >= 0].join();
    if (cellKeys[c] === k) continue;
    cellKeys[c] = k;
    var el = cellEls[c], h = '';
    if (who[c] === undefined && (man || a)) h = '<svg class="xx' + (man ? '' : ' a') + '" viewBox="0 0 100 100"><path d="M14 17C40 40 62 64 87 84"/><path d="M85 14C62 38 38 62 15 87"/></svg>';
    if (n) { h = '<span class="nt">'; for (var p = 0; p < N; p++) if (n & (1 << p)) h += '<i class="' + (p === N - 1 ? 'v' : '') + '" style="background:' + tint(P, p) + '">' + P.people[p].id + '</i>'; h += '</span>'; }
    el.innerHTML = h;
    el.classList.toggle('hl', !!(hl.cells && hl.cells.indexOf(c) >= 0));
    el.classList.toggle('why', !!(hl.why && hl.why.indexOf(c) >= 0));
    el.setAttribute('aria-label', TR.cellName(P, c) + ', ' + P.rooms[P.room[c]].n + (P.obj[c] ? ', ' + TR.OBJ[P.obj[c]].name + (w ? '' : ', blockiert') : '') + (who[c] !== undefined ? ', ' + P.people[who[c]].n : '') + (man || a ? ', ausgeschlossen' : ''));
  }
  for (p = 0; p < N; p++) {
    var pos = G.placed[p], t = tokEls[p];
    if (pos < 0) { if (t) { t.remove(); tokEls[p] = null; } continue; }
    if (!t) { t = document.createElement('div'); t.className = 'tok'; t.innerHTML = face(P, p); $('toks').appendChild(t); tokEls[p] = t; }
    if (ui.fresh === p) { t.classList.remove('new'); void t.offsetWidth; t.classList.add('new'); }
    t.style.left = (pos % N) * 100 / N + '%'; t.style.top = ((pos / N) | 0) * 100 / N + '%';
    t.classList.toggle('sel', ui.sel === p);
  }
  var lit = {}; G.placed.forEach(function (c) { if (c >= 0) lit[P.room[c]] = 1; });
  roomEls.forEach(function (g) { g.classList.toggle('on', !!lit[g.dataset.rm]); });
  if (ui.sel < 0) hush();
  ui.fresh = -1;
  $('board').classList.toggle('sel', ui.sel >= 0 && ui.mode !== 'x');
  document.querySelectorAll('#game [data-p]').forEach(function (b) {
    var p = +b.dataset.p; b.classList.toggle('on', ui.sel === p); b.classList.toggle('set', G.placed[p] >= 0);
    if (!b.classList.contains('nm')) b.setAttribute('aria-pressed', ui.sel === p);
  });
  document.querySelectorAll('.card').forEach(function (li) {
    var p = +li.dataset.card; li.classList.toggle('on', p === ui.sel || !!(hl.cards && hl.cards.indexOf(p) >= 0));
    li.classList.toggle('men', ui.sel >= 0 && p !== ui.sel && P.clues.some(function (cl) { return cl.p === p && cl.q === ui.sel; }));
  });
  document.querySelectorAll('.clue').forEach(function (b) { var ok = !!G.done[b.dataset.clue]; b.classList.toggle('ok', ok); b.setAttribute('aria-checked', ok); });
  document.querySelectorAll('#modes button').forEach(function (b) { b.classList.toggle('on', b.dataset.m === ui.mode); b.setAttribute('aria-pressed', b.dataset.m === ui.mode); });
  $('undo').disabled = !hist.length; $('redo').disabled = !fut.length;
  var left = G.placed.filter(function (c) { return c < 0; }).length;
  $('accuse').disabled = left > 0;
  $('accuse').innerHTML = 'Anklagen' + (left ? '<small>noch ' + left + '</small>' : '');
  $('timer').textContent = fmt(G.t);
}
$('modes').innerHTML = [['place', 'hand', 'Setzen'], ['note', 'pen', 'Notiz'], ['x', 'x', 'Sperren']].map(function (m) { return '<button data-m="' + m[0] + '" aria-label="' + m[2] + '">' + icon(m[1]) + '<span>' + m[2] + '</span></button>'; }).join('');
$('back').innerHTML = icon('back'); $('menu').innerHTML = icon('menu'); $('undo').innerHTML = icon('undo'); $('redo').innerHTML = icon('redo'); $('tip').innerHTML = icon('tip');

/* ============================================================
   Spielzüge
   ============================================================ */
function snap() { return JSON.stringify([G.placed, G.x, G.notes]); }
function change(fn) {
  var b = snap(); fn(); if (snap() === b) return false;
  hist.push(b); if (hist.length > 300) hist.shift(); fut = []; ui.hl = null; save(); render(); return true;
}
function restore(s) { var a = JSON.parse(s); G.placed = a[0]; G.x = a[1]; G.notes = a[2]; ui.hl = null; save(); render(); }
function undo() { if (!hist.length || tut) return; fut.push(snap()); restore(hist.pop()); sfx.lift(); }
function redo() { if (!fut.length || tut) return; hist.push(snap()); restore(fut.pop()); sfx.lift(); }
function save() { if (!G || G.mode === 'tutorial') return; store[G.mode] = G; persist(); }
function select(p) {
  if (tut && !tutAllows('sel', p)) return;
  ui.sel = ui.sel === p ? -1 : p; if (ui.mode === 'x' && ui.sel >= 0) ui.mode = 'place';
  sfx.tick(); render(); if (ui.sel >= 0) say(p);
  if (ui.sel >= 0) { var li = document.querySelector('[data-card="' + p + '"]'), ul = $('clues'); if (li && ul.scrollHeight > ul.clientHeight + 4) ul.scrollTo({ top: li.offsetTop - ul.offsetTop - 30, behavior: calm ? 'auto' : 'smooth' }); }
  if (tut) tutCheck();
}
function shake(c) { var el = cellEls[c]; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); sfx.no(); buzz(30); }
function place(p, c) {
  var P = G.P, N = P.N;
  if (!TR.walkable(P, c)) { shake(c); toast({ tisch: 'Da steht ein Tisch.', regal: 'Da steht ein Regal.', pflanze: 'Da steht eine Pflanze.', tv: 'Da steht ein TV.' }[P.obj[c]] + ' Hier ist kein Platz.'); return; }
  var other = G.placed.indexOf(c);
  if (other >= 0 && other !== p) { shake(c); toast('Hier steht schon ' + P.people[other].n + '.'); return; }
  if (tut && !tutAllows('place', p, c)) { shake(c); toast('Noch nicht ganz. Lies den Hinweis nochmals.'); return; }
  ui.sel = -1;
  if (G.placed[p] === c) { render(); return; }
  ui.fresh = p;
  change(function () { G.placed[p] = c; G.x[c] = 0; });
  sfx.place(); buzz(12); music();
  if (G.placed.every(function (d) { return d >= 0; }) && !tut) { sfx.sting(); toast('Alle stehen. Wer war es?'); }
  var row = -1; G.placed.forEach(function (d, q) { if (q !== p && d >= 0 && (((d / N) | 0) === ((c / N) | 0) || d % N === c % N)) row = q; });
  if (row >= 0) toast('In dieser ' + (((G.placed[row] / N) | 0) === ((c / N) | 0) ? 'Zeile' : 'Spalte') + ' steht schon ' + P.people[row].n + '.');
  if (tut) tutCheck();
}
function tapCell(c) {
  if (!G || ui.busy) return;
  if (c === spur && !G.tr) { findTrace(); return; }
  var p = G.placed.indexOf(c);
  if (ui.mode === 'x') { paint(c, !G.x[c]); return; }
  if (ui.mode === 'note' && p < 0) {
    if (ui.sel < 0) { toast('Wähle zuerst eine Person für die Notiz.'); sfx.no(); return; }
    if (!TR.walkable(G.P, c)) { shake(c); return; }
    if (tut && !tutAllows('note', ui.sel, c)) { shake(c); return; }
    change(function () { G.notes[c] ^= 1 << ui.sel; if (G.x[c]) G.x[c] = 0; }); sfx.pencil(); if (tut) tutCheck(); return;
  }
  if (p >= 0) {
    if (ui.sel === p) { if (tut) return; change(function () { G.placed[p] = -1; }); sfx.lift(); render(); }
    else select(p);
    return;
  }
  if (ui.sel < 0) { toast('Wähle zuerst eine Person.'); sfx.no(); return; }
  place(ui.sel, c);
}
function paint(c, v) {
  if (!TR.walkable(G.P, c) || G.placed.indexOf(c) >= 0 || !!G.x[c] === !!v) return false;
  if (tut) { toast('Das brauchst du später. Folge zuerst dem Übungsfall.'); return false; }
  var r = change(function () { G.x[c] = v ? 1 : 0; }); if (r) { v ? sfx.pencil() : sfx.lift(); } return r;
}
function setMode(m) { if (tut && !tutAllows('mode', m)) return; ui.mode = m; if (m === 'x') ui.sel = -1; sfx.tick(); render(); if (tut) tutCheck(); }

/* Zeigersteuerung: Tippen, Ziehen, Wischen */
var drag = null, mute = false;
function cellAt(x, y) {
  var r = $('cells').getBoundingClientRect(), N = G.P.N, c = Math.floor((x - r.left) / r.width * N), q = Math.floor((y - r.top) / r.height * N);
  return c >= 0 && q >= 0 && c < N && q < N ? q * N + c : -1;
}
$('game').addEventListener('pointerdown', function (e) {
  if (!G || ui.busy || e.button) return;
  mute = false;
  var ce = e.target.closest('.c'), pe = e.target.closest('[data-p]');
  if (ce && ui.mode === 'x') {
    var c0 = +ce.dataset.c; if (!TR.walkable(G.P, c0) || G.placed.indexOf(c0) >= 0) return;
    drag = { paint: true, v: !G.x[c0], n: hist.length }; mute = true; paint(c0, drag.v); e.preventDefault(); return;
  }
  var p = pe ? +pe.dataset.p : ce ? G.placed.indexOf(+ce.dataset.c) : -1;
  if (p < 0 || (e.pointerType === 'touch' && pe && pe.closest('#clues'))) return;
  if (ui.mode === 'note' && ce) return;
  drag = { p: p, x: e.clientX, y: e.clientY, on: false };
});
window.addEventListener('pointermove', function (e) {
  if (!drag || !G) return;
  if (drag.paint) { var c = cellAt(e.clientX, e.clientY); if (c >= 0 && paint(c, drag.v) && hist.length > drag.n + 1) hist.splice(drag.n + 1); return; }
  if (!drag.on) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
    if (tut && !tutAllows('drag', drag.p)) { drag = null; return; }
    drag.on = true; mute = true; ui.sel = drag.p; if (ui.mode !== 'place') ui.mode = 'place'; render(); sfx.lift();
    drag.g = document.createElement('div'); drag.g.className = 'ghost'; drag.g.innerHTML = face(G.P, drag.p); document.body.appendChild(drag.g);
    if (tokEls[drag.p]) tokEls[drag.p].style.opacity = 0.25;
  }
  drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px';
  var o = cellAt(e.clientX, e.clientY);
  if (o !== drag.o) { if (drag.o >= 0) cellEls[drag.o].classList.remove('over'); if (o >= 0 && TR.walkable(G.P, o)) cellEls[o].classList.add('over'); drag.o = o; }
});
function endDrag(e, cancel) {
  var d = drag; drag = null; if (!d || !d.on) return;
  d.g.remove(); if (d.o >= 0) cellEls[d.o].classList.remove('over'); if (tokEls[d.p]) tokEls[d.p].style.opacity = '';
  setTimeout(function () { mute = false; }, 60);
  if (!G) return;
  if (cancel) { ui.sel = -1; render(); return; }
  var c = cellAt(e.clientX, e.clientY);
  if (c >= 0) { place(d.p, c); return; }
  ui.sel = -1;
  if (G.placed[d.p] >= 0 && !tut) { change(function () { G.placed[d.p] = -1; }); sfx.lift(); }
  render();
}
window.addEventListener('pointerup', function (e) { endDrag(e); });
window.addEventListener('pointercancel', function (e) { endDrag(e, true); });
$('game').addEventListener('click', function (e) {
  if (mute) { mute = false; return; }
  if (!G || ui.busy) return;
  var b = e.target.closest('button'); if (!b) return;
  if (b.dataset.c !== undefined) tapCell(+b.dataset.c);
  else if (b.dataset.p !== undefined) select(+b.dataset.p);
  else if (b.dataset.clue !== undefined) { var k = b.dataset.clue; if (G.done[k]) delete G.done[k]; else G.done[k] = 1; sfx.pencil(); save(); render(); }
  else if (b.dataset.m) setMode(b.dataset.m);
});
$('undo').onclick = undo; $('redo').onclick = redo; $('tip').onclick = tip; $('back').onclick = function () { if (ui.busy) return; save(); showHome(); }; $('menu').onclick = menu; $('accuse').onclick = accuse;
document.addEventListener('keydown', function (e) {
  if (!$('ov').hidden) {
    if (e.key === 'Escape' && ovClose) ovClose();
    if (e.key === 'Tab') { var f = $('ov').querySelectorAll('button'); if (f.length) { var i = [].indexOf.call(f, document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } }
    return;
  }
  if (!G || $('game').hidden || ui.busy) return;
  var k = e.key.toLowerCase(), N = G.P.N;
  if (e.ctrlKey || e.metaKey) { if (k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); } if (k === 'y') { e.preventDefault(); redo(); } return; }
  if (e.altKey) return;
  if (k >= '1' && k <= '9' && +k <= N) return select(+k - 1);
  if (k === 'p') return setMode('place'); if (k === 'n') return setMode('note'); if (k === 'x') return setMode('x');
  if (k === 'escape') { ui.sel = -1; ui.hl = null; if (!tut) $('coach').hidden = true; return render(); }
  var a = document.activeElement, c = a && a.dataset ? a.dataset.c : undefined;
  if (c === undefined) return; c = +c;
  if ((k === 'delete' || k === 'backspace') && G.placed.indexOf(c) >= 0 && !tut) { change(function () { G.placed[G.placed.indexOf(c)] = -1; }); return; }
  var d = { arrowup: c >= N ? -N : 0, arrowdown: c < N * N - N ? N : 0, arrowleft: c % N ? -1 : 0, arrowright: c % N < N - 1 ? 1 : 0 }[k];
  if (d === undefined) return; e.preventDefault();
  a.tabIndex = -1; cellEls[c + d].tabIndex = 0; cellEls[c + d].focus();
});

/* Zeit */
var lastTick = performance.now(), sinceSave = 0;
setInterval(function () {
  var n = performance.now(), d = (n - lastTick) / 1000; lastTick = n;
  if (!G || G.solved || ui.busy || document.hidden || !$('ov').hidden || $('game').hidden || d > 3) return;
  G.t += d; sinceSave += d; $('timer').textContent = fmt(G.t);
  if (sinceSave > 5) { sinceSave = 0; save(); }
}, 250);
document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });
window.addEventListener('pagehide', save);

function menu() {
  function tog(k, t) { return '<button class="tog" role="switch" aria-checked="' + !!store.set[k] + '" data-t="' + k + '">' + t + '<i></i></button>'; }
  openOv('<div class="dlg grain"><h2>Pause</h2>' + tog('autoX', 'Zeile und Spalte beim Setzen automatisch ausschliessen') + tog('sound', 'Geräusche und Stimmen') + tog('music', 'Musik') + tog('storm', 'Gewitter mit Blitzen') + '<div class="stack"><button class="btn" data-a="go">Weiter ermitteln</button><button class="btn alt" data-a="file">Akte nochmals lesen</button><button class="btn alt" data-a="rules">Spielregeln</button>' + (tut ? '' : '<button class="btn alt" data-a="reset">Grundriss zurücksetzen</button>') + '<button class="btn alt" data-a="home">Zur Übersicht</button></div></div>', closeOv);
  on('[data-t]', function (b) { store.set[b.dataset.t] = !store.set[b.dataset.t]; b.setAttribute('aria-checked', store.set[b.dataset.t]); persist(); sfx.tick(); music(); $('game').classList.toggle('storm', store.set.storm && stormy()); render(); });
  on('[data-a]', function (b) {
    var a = b.dataset.a; closeOv();
    if (a === 'file') briefing2(); if (a === 'rules') rules(); if (a === 'home') { save(); showHome(); }
    if (a === 'reset') { ui.sel = -1; G.known = null; $('coach').hidden = true; change(function () { G.placed = G.placed.map(function () { return -1; }); G.x.fill(0); G.notes.fill(0); }); G.done = {}; save(); render(); sfx.paper(); toast('Zurückgesetzt. Rückgängig holt alles zurück.'); }
  });
}
function briefing2() { G.read = true; briefing(); if (tut) $('go').onclick = closeOv; }

/* ============================================================
   Tipps: nächster logischer Schritt mit Begründung
   ============================================================ */
function coach(title, text, btns, right) {
  hush();
  var c = $('coach');
  c.innerHTML = '<h3><span>' + title + '</span>' + (right ? '<span>' + right + '</span>' : '<button aria-label="Tipp schliessen" data-close>' + icon('x') + '</button>') + '</h3><p>' + text + '</p><div class="row">' + btns.map(function (b, i) { return '<button class="btn' + (i ? ' alt' : '') + '" data-i="' + i + '">' + b[0] + '</button>'; }).join('') + '</div>';
  c.hidden = true; void c.offsetWidth; c.hidden = false; c.scrollTop = 0;
  var x = c.querySelector('[data-close]'); if (x) x.onclick = function (e) { e.stopPropagation(); endTip(); };
  c.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); btns[+b.dataset.i][1](); }; });
}
function endTip() { $('coach').hidden = true; ui.hl = null; render(); }
function tip() {
  if (tut || !G || ui.busy) return;
  var P = G.P, N = P.N, p, c;
  ui.sel = -1;
  /* 1. Steht schon etwas falsch? Dann zuerst das ansprechen, ohne die Stelle zu nennen. */
  var badP = [], badX = [];
  G.placed.forEach(function (d, q) { if (d >= 0 && d !== P.sol[q]) badP.push(q); });
  P.sol.forEach(function (d) { if (G.x[d]) badX.push(d); });
  if (badP.length || badX.length) {
    G.tips++; save(); sfx.no(); ui.hl = null; render();
    coach('Moment', (badP.length ? 'Mindestens eine Person steht auf einem Feld, das nicht zu allen Hinweisen passt.' : 'Mindestens ein X sitzt auf einem Feld, auf dem jemand stehen muss.') + ' Prüfe deine letzten Schritte. Ich kann falsche Einträge auch entfernen.', [['Selber prüfen', endTip], ['Falsches entfernen', function () {
      change(function () { badP.forEach(function (q) { G.placed[q] = -1; }); badX.forEach(function (d) { G.x[d] = 0; }); }); endTip(); sfx.lift();
    }]]);
    return;
  }
  if (G.placed.every(function (d) { return d >= 0; })) { coach('Tipp', 'Alle stehen an ihrem Platz. Schau, wer mit dem Opfer im selben Raum war, und erhebe Anklage.', [['Alles klar', endTip]]); return; }
  /* 2. Wissen = frühere Tipps + das, was auf dem Plan steht */
  if (!G.known) G.known = TR.freshCand(P).map(function (a) { return Array.from(a); });
  var cand = G.known.map(function (a) { return a.slice(); });
  G.placed.forEach(function (d, q) {
    if (d < 0) return;
    for (c = 0; c < N * N; c++) { if (c !== d) cand[q][c] = 0; for (p = 0; p < N; p++) if (p !== q && (((c / N) | 0) === ((d / N) | 0) || c % N === d % N)) cand[p][c] = 0; }
  });
  G.x.forEach(function (v, d) { if (v) for (p = 0; p < N; p++) cand[p][d] = 0; });
  G.tips++; save();
  for (p = 0; p < N; p++) if (G.placed[p] < 0 && TR.list(cand[p]).length === 1) {
    c = TR.list(cand[p])[0];
    ui.hl = { cells: [c], cards: [p] }; render(); sfx.spot(); scrollCard(p);
    coach('Tipp', 'Für ' + P.people[p].n + ' ist nur noch ' + TR.cellName(P, c) + ' übrig. Alle anderen Felder sind durch Hinweise, Zeilen und Spalten ausgeschlossen.', tipBtns(p, [c]));
    return;
  }
  var s = TR.nextStep(P, cand);
  if (!s) { coach('Tipp', 'Hier hilft nur genaues Lesen: Geh alle Hinweise noch einmal durch.', [['Schliessen', endTip]]); return; }
  s.rem.forEach(function (x) { G.known[x[0]][x[1]] = 0; });
  var a = s.after[0], cards = []; (s.clues || []).forEach(function (cl) { if (cards.indexOf(cl.p) < 0) cards.push(cl.p); });
  if (s.victim) cards.push(N - 1); if (!cards.length) cards = s.group ? s.group.slice() : [s.who];
  ui.hl = { cells: a.left, why: s.cells || [], cards: cards }; save(); render(); sfx.spot(); scrollCard(cards[0]);
  coach('Tipp', s.text, tipBtns(a.p, a.left));
}
function scrollCard(p) { var li = document.querySelector('[data-card="' + p + '"]'), ul = $('clues'); if (li) ul.scrollTop = li.offsetTop - ul.offsetTop - 30; }
function tipBtns(p, left) {
  var P = G.P, first = left.length === 1 ? [P.people[p].n + ' setzen', function () { $('coach').hidden = true; ui.sel = p; ui.mode = 'place'; place(p, left[0]); }]
    : [left.length <= 8 ? 'Notieren' : 'Verstanden', function () { $('coach').hidden = true; if (left.length <= 8) { change(function () { G.notes = G.notes.map(function (n, c) { return left.indexOf(c) >= 0 ? n | (1 << p) : n & ~(1 << p); }); }); sfx.pencil(); } endTip(); }];
  return [first, ['Nächster Schritt', tip]];
}

/* ============================================================
   Übungsfall
   ============================================================ */
var tut = null;
/* Personen: 0 Hugo, 1 Alma, 2 Rosa, 3 Walter (Opfer) */
var STEPS = [
  { t: 'Das ist der Tatort von oben: drei Räume, vier Zeilen, vier Spalten. In jeder Zeile und jeder Spalte steht genau eine Person.', b: 'Weiter' },
  { t: '«Hugo sass auf einem Stuhl.» Im ganzen Haus gibt es nur einen. Tippe Hugo an und danach das Feld mit dem Stuhl.', sel: 0, place: [0, 7], hl: [7], card: 0, ok: function () { return G.placed[0] === 7; } },
  { t: 'Die kleinen X zeigen: Zeile 2 und Spalte D sind jetzt vergeben. «Alma war in der Küche.» Dort ist nur noch ein Feld frei. Setze Alma.', sel: 1, place: [1, 1], hl: [], card: 1, ok: function () { return G.placed[1] === 1; } },
  { t: '«Rosa war in der ersten Spalte.» Dafür kommen zwei Felder in Frage. Wähle unten «Notiz», dann Rosa, und trage sie in beide Felder ein.', sel: 2, mode: 'note', note: [2, [8, 12]], hl: [8, 12], card: 2, ok: function () { return (G.notes[8] & 4) && (G.notes[12] & 4); } },
  { t: '«Rosa war genau eine Zeile südlich von Walter.» Für die beiden sind nur die Zeilen 3 und 4 übrig. Also steht Rosa in der unteren. Wechsle zu «Setzen» und platziere sie.', sel: 2, mode: 'place', place: [2, 12], hl: [], card: 2, ok: function () { return G.placed[2] === 12; } },
  { t: 'Für Walter, das Opfer, bleiben Zeile 3 und Spalte C. Setze ihn dorthin, wo sich beide kreuzen.', sel: 3, place: [3, 10], hl: [], card: 3, ok: function () { return G.placed[3] === 10; } },
  { t: 'Alle stehen. Im Raum des Opfers war genau eine weitere Person, und die ist der Mörder. Schau in die Bibliothek und klage an.', b: 'Zur Anklage', act: function () { $('coach').hidden = true; accuse(); } }
];
function startTutorial() { startSave(blank(TR.tutorial(), 'tutorial'), false); }
function stopTut() { tut = null; $('coach').hidden = true; }
function tutStep(i) {
  tut = { i: i }; var s = STEPS[i]; ui.hl = { cells: s.hl || [], cards: s.card === undefined ? [] : [s.card] }; render();
  if (s.card !== undefined) scrollCard(s.card);
  coach('Übungsfall', s.t, s.b ? [[s.b, s.act || function () { tutStep(i + 1); }]] : [], (i + 1) + ' von ' + STEPS.length);
}
function tutAllows(kind, a, c) {
  var s = STEPS[tut.i];
  if (kind === 'sel' || kind === 'drag') { if (a === s.sel || a === ui.sel && kind === 'sel') return true; toast(s.sel === undefined ? 'Lies zuerst den Hinweis unten.' : 'Jetzt ist ' + G.P.people[s.sel].n + ' an der Reihe.'); return false; }
  if (kind === 'mode') return a === 'place' || a === s.mode;
  if (kind === 'place') return !!s.place && s.place[0] === a && s.place[1] === c;
  if (kind === 'note') return !!s.note && s.note[0] === a && s.note[1].indexOf(c) >= 0;
  return false;
}
function tutCheck() { var i = tut.i, s = STEPS[i]; if (s.ok && s.ok()) setTimeout(function () { if (tut && tut.i === i) { if (i === 3) { ui.sel = -1; } tutStep(i + 1); } }, calm ? 0 : 520); }

/* ============================================================
   Anklage
   ============================================================ */
function accuse() {
  if (!G || G.placed.some(function (c) { return c < 0; }) || ui.busy) return;
  var P = G.P, pick = -1, F = caseFile(P); ui.sel = -1; ui.hl = null; if (!tut) $('coach').hidden = true; render(); sfx.spot();
  openOv('<div class="lineup"><h2>Wer war es?</h2><p>Wähle die Person, die mit ' + P.people[P.N - 1].n + ' allein im Raum war.</p><div class="wall">' + P.people.slice(0, -1).map(function (o, p) { return '<button class="sus" data-s="' + p + '" style="animation-delay:' + p * 0.06 + 's" aria-label="' + F.full(p) + ', ' + F.role(p) + '">' + portrait(o.id, tint(P, p)) + '<b>' + o.n + '</b></button>'; }).join('') + '</div><div class="row" style="justify-content:center"><button class="btn red" id="charge" disabled>Anklage erheben</button><button class="btn" id="nope">Zurück zum Grundriss</button></div></div>', closeAcc);
  function closeAcc() { closeOv(); if (tut) tutStep(6); }
  on('[data-s]', function (b) { pick = +b.dataset.s; $('ov').querySelectorAll('.sus').forEach(function (x) { x.classList.toggle('on', x === b); }); $('ov').querySelector('.lineup').classList.add('has'); $('charge').disabled = false; $('charge').textContent = P.people[pick].n + ' anklagen'; sfx.spot(); });
  $('nope').onclick = closeAcc;
  $('charge').onclick = function () {
    var ok = pick === P.killer && G.placed.every(function (c, p) { return c === P.sol[p]; });
    this.disabled = true; sfx.stamp(); buzz(60);
    if (ok) { closeOv(); finale(); return; }
    G.miss++; save();
    var v = document.createElement('div'); v.className = 'verdict'; v.innerHTML = '<div class="stampx">Nicht schlüssig</div>'; $('ov').appendChild(v); $('ov').firstChild.classList.add('quake');
    setTimeout(function () { closeAcc(); toast('Etwas stimmt nicht. Geh die Hinweise noch einmal durch.'); }, calm ? 900 : 1500);
  };
}

/* ============================================================
   Finale
   ============================================================ */
function book() {
  /* Ergebnis verbuchen, genau einmal pro Fall */
  if (G.solved) return; G.solved = true; G.rec = false; G.neu = [];
  if (G.mode === 'tutorial') { store.tut = true; persist(); return; }
  var d = G.P.diff; store.count[d] = (store.count[d] || 0) + 1;
  if (!G.tips && (!store.best[d] || G.t < store.best[d])) { G.rec = true; store.best[d] = Math.floor(G.t); }
  if (G.mode === 'daily' && !store.days[G.key]) {
    var s = store.streak; store.days[G.key] = { t: Math.floor(G.t), tips: G.tips };
    if (G.key > s.last) { s.n = s.last === shift(G.key, -1) ? s.n + 1 : 1; s.last = G.key; s.max = Math.max(s.max, s.n); }
  }
  /* Karriere */
  var m = G.mode, old = rankOf(store.xp), g = m === 'final' ? 1000 : BASE[d], h = new Date().getHours(), neu = [];
  if (m === 'daily') g *= 1.5; if (!G.tips) g *= 1.5; if (!G.miss) g *= 1.2;
  G.gain = Math.round(g / 10) * 10; store.xp += G.gain; G.up = rankOf(store.xp) > old ? rankOf(store.xp) : 0;
  store.clean = G.miss ? 0 : store.clean + 1; store.themes[G.P.theme] = (store.themes[G.P.theme] || 0) + 1;
  if (G.tr) store.trace++;
  if (m === 'final') { store.trace = Math.max(0, store.trace - NEED); store.finals++; }
  var F = caseFile(G.P), K = G.P.killer; store.wall.push({ s: G.P.seed, id: G.P.people[K].id, n: F.full(K), c: F.title, t: Math.floor(G.t), f: m === 'final' ? 1 : 0 }); if (store.wall.length > 200) store.wall.shift();
  var tot = 0; Object.keys(store.count).forEach(function (k) { tot += store.count[k]; });
  var ok = { f1: tot >= 1, f5: tot >= 5, f25: tot >= 25, f100: tot >= 100, kopf: d === 'schwer' && !G.tips, t1: d === 'leicht' && G.t < 60 && !G.tips, t2: d === 'mittel' && G.t < 180 && !G.tips, t3: d === 'schwer' && G.t < 480 && !G.tips,
    s3: store.streak.max >= 3, s7: store.streak.max >= 7, s30: store.streak.max >= 30, rein: store.clean >= 10, welt: Object.keys(TR.THEMES).every(function (k) { return store.themes[k]; }), nacht: h < 4, frueh: h >= 4 && h < 7, schatten: m === 'final' };
  Object.keys(TR.THEMES).forEach(function (k) { ok[k] = store.themes[k] >= 3; });
  BADGES.forEach(function (b) { if (ok[b[0]] && !store.badges[b[0]]) { store.badges[b[0]] = 1; neu.push(b[0]); } });
  G.neu = neu;
  if (m === 'mond') fund('mond', true); if (m === 'endless' && meIn(G.P) >= 0) fund('gast', true);
  save(); persist();
}
/* ---------- Verhör ---------- */
function verhoer(bindSkip) {
  return new Promise(function (done) {
    var P = G.P, F = caseFile(P), R = interrogation(P, F), i = 0, bad = 0, el = document.createElement('div'), over = false, lock = false;
    el.className = 'verh'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Verhör');
    el.innerHTML = (calm ? '<button class="skip weg">Überspringen</button>' : '') + '<div class="lampe"><i></i></div><div class="vp">' + portrait(P.people[P.killer].id, '#4a4460') + '</div><div class="vt"><div class="press" aria-hidden="true"><span>Druck</span><b><i></i></b></div><p class="vs" aria-live="polite"></p><div class="ev"></div></div>';
    document.body.appendChild(el); sfx.spot(); Band.duck(0.45);
    var pic = el.querySelector('.vp'), txt = el.querySelector('.vs'), ev = el.querySelector('.ev');
    function end() { if (over) return; over = true; el.remove(); Band.duck(1); done(); }
    bindSkip(end); if (calm) el.querySelector('.weg').onclick = end;
    function talk(t, cls) { pic.className = 'vp talk ' + (cls || ''); txt.textContent = '«' + t + '»'; txt.classList.remove('in'); void txt.offsetWidth; txt.classList.add('in'); voice(P.people[P.killer].id, t.length); setTimeout(function () { pic.classList.remove('talk'); }, 1400); }
    function round() {
      lock = false; var r = R[i]; talk(r.say, i ? 'fear' : '');
      ev.innerHTML = '<small>Welcher Beweis widerlegt das?</small>' + r.opt.map(function (o, k) { return '<button data-k="' + k + '" class="grain" style="animation-delay:' + (0.25 + k * 0.1) + 's">' + o.t + '</button>'; }).join('');
      ev.querySelectorAll('button').forEach(function (b) { b.onclick = function () {
        if (lock) return; var o = r.opt[+b.dataset.k];
        if (!o.ok) { bad++; b.disabled = true; sfx.no(); talk(NOPES[bad % NOPES.length], 'mad'); return; }
        lock = true; i++; b.classList.add('hit'); sfx.stamp(); buzz(50); el.classList.remove('quake'); void el.offsetWidth; el.classList.add('quake');
        el.querySelector('.press i').style.width = i * 100 / 3 + '%'; talk(r.hit, 'fear');
        setTimeout(function () { if (over) return; if (i < 3) round(); else confess(); }, 1700);
      }; });
    }
    function confess() {
      if (!bad && !store.badges.verhoer && G.mode !== 'tutorial') { store.badges.verhoer = 1; G.neu.push('verhoer'); save(); }
      el.classList.add('broke'); var q = P.people[P.killer].q; talk((q ? q + (/[.!?…]$/.test(q) ? ' ' : '. ') : '') + 'Also gut. Ich war es.', 'fear'); sfx.sting();
      ev.innerHTML = '<p class="mot grain">' + F.motive + '</p><button class="btn red">Festnehmen</button>'; ev.querySelector('button').onclick = end; ev.querySelector('button').focus({ preventScroll: true });
    }
    round();
  });
}
function finale() {
  var P = G.P, N = P.N, V = N - 1, K = P.killer, skipped = false, wake = null;
  $('toast').classList.remove('on'); book(); ui.busy = true; tut = null; $('coach').hidden = true; ui.hl = null; render();
  hush();
  if (calm) { verhoer(function () {}).then(function () { ui.busy = false; newspaper(true); }); return; }
  function wait(ms) { return skipped ? Promise.resolve() : new Promise(function (r) { var t = setTimeout(r, ms); wake = function () { clearTimeout(t); r(); }; }); }
  var game = $('game'), fx = $('fx'), sk = document.createElement('button'), rv = null;
  sk.className = 'skip'; sk.textContent = 'Überspringen'; document.body.appendChild(sk);
  sk.onclick = function () { skipped = true; if (wake) wake(); };
  game.classList.add('fin'); window.scrollTo(0, 0);
  function at(p) { var c = P.sol[p]; return [((c % N) + 0.5) * 100 / N, (((c / N) | 0) + 0.5) * 100 / N]; }
  fx.innerHTML = '<div class="clip"><div class="spot" style="left:50%;top:-30%"></div></div>';
  var spot = fx.querySelector('.spot');
  function go(p, h) { var a = at(p); spot.style.left = a[0] + '%'; spot.style.top = a[1] + '%'; spot.style.setProperty('--h', (h || 72 / N) / 4 * 1 + '%'); }
  var inn = P.people.map(function (_, p) { return p; }).filter(function (p) { return p !== V && p !== K; });
  var chain = wait(500);
  inn.forEach(function (p) {
    chain = chain.then(function () { if (skipped) return; go(p); sfx.spot(); return wait(620); }).then(function () {
      if (skipped) return; tokEls[p].classList.add('free'); tokEls[p].insertAdjacentHTML('beforeend', '<span class="clr">' + icon('check') + '</span>'); sfx.tick(); return wait(260);
    });
  });
  chain = chain.then(function () { if (skipped) return; go(V); tokEls[V].classList.add('dead'); sfx.sting(); return wait(1300); })
  .then(function () {
    if (skipped) return; var a = at(V), b = at(K), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 9;
    fx.insertAdjacentHTML('beforeend', '<svg class="thread" viewBox="0 0 100 100"><path pathLength="1" d="M' + a + 'Q' + mx + ' ' + my + ' ' + b + '"/></svg>');
    return wait(500);
  }).then(function () { if (skipped) return; go(K, 96 / N); tokEls[K].classList.add('guilty'); sfx.stamp(); buzz([40, 60, 120]); return wait(1700); })
  .then(function () { if (skipped) return; return verhoer(function (end) { wake = end; }); })
  .then(function () {
    if (skipped) return;
    rv = document.createElement('div'); rv.className = 'reveal';
    rv.innerHTML = '<div class="blinds"></div><div class="mug">' + portrait(P.people[K].id, RED) + '<div class="pl">' + caseFile(P).full(K) + '<small>' + caseFile(P).role(K) + ', Akte Nr. ' + P.nr + '</small></div></div><div class="gitter">' + rep(9, function () { return '<i></i>'; }) + '</div><div class="flash"></div>';
    document.body.appendChild(rv); sfx.sting(); return wait(1150);
  });
  function flash() { var f = rv.querySelector('.flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); sfx.flash(); }
  chain = chain.then(function () { if (skipped || !rv) return; rv.querySelector('.mug').classList.add('lit'); flash(); return wait(520); })
  .then(function () { if (skipped || !rv) return; flash(); return wait(800); })
  .then(function () { if (skipped || !rv) return; rv.querySelector('.gitter').classList.add('go'); setTimeout(sfx.bars, 340); return wait(850); })
  .then(function () { if (skipped || !rv) return; rv.insertAdjacentHTML('beforeend', '<div class="stampx r">Überführt</div>'); setTimeout(function () { sfx.stamp(); buzz(120); if (rv) rv.classList.add('quake'); }, 320); return wait(1900); })
  .then(function () { sk.remove(); newspaper(true); if (rv) rv.remove(); ui.busy = false; });
}
var QUOTES = ['Ich hätte den Grundriss verbrennen sollen.', 'Ohne die Sitzordnung hätten Sie nichts in der Hand.', 'Eine Zeile weiter südlich, und ich wäre frei.', 'Sie zählen Spalten wie andere Leute Schafe.', 'Alle haben gelogen. Nur ich war schlecht darin.', 'Ich dachte, auf Teppichen hört man keine Schritte.', 'Der Raum war einfach zu klein für drei.', 'Fragen Sie das Regal, es stand daneben.'];
function gains() {
  var r = rankOf(store.xp), nx = RANKS[r + 1], lo = RANKS[r][0], sp = nx ? nx[0] - lo : 1, to = nx ? (store.xp - lo) / sp * 100 : 100, from = G.up ? 0 : nx ? Math.max(0, (store.xp - G.gain - lo) / sp * 100) : 100;
  return '<section class="gain"><div class="rk">' + rankSvg(r) + '</div><div><b>+' + G.gain + ' Punkte</b><span class="meta">' + RANKS[r][1] + (nx ? ', noch ' + (nx[0] - store.xp) + ' bis ' + nx[1] : '') + '</span><div class="xp"><i style="--from:' + from.toFixed(1) + '%;width:' + to.toFixed(1) + '%"></i></div></div>' +
    (G.neu.length ? '<div class="meds">' + BADGES.filter(function (b) { return G.neu.indexOf(b[0]) >= 0; }).map(function (b, i) { return '<div class="own" style="animation-delay:' + (1.6 + i * 0.25) + 's">' + medal(b, true) + '<b>' + b[1] + '</b></div>'; }).join('') + '</div>' : '') + (G.tr ? '<p class="meta">Spur gesichert: ' + Math.min(NEED, store.trace) + ' von ' + NEED + ' zum Schatten.</p>' : '') + '</section>';
}
function promotion(r) {
  var e = document.createElement('button'); e.className = 'promo'; e.innerHTML = '<span>' + rankSvg(r) + '</span><b>Befördert</b><small>' + RANKS[r][1] + '</small>'; document.body.appendChild(e); sfx.win(); sfx.stamp(); buzz(80);
  var bye = function () { if (e.isConnected) e.remove(); }; e.onclick = bye; setTimeout(bye, 3600);
}
function newspaper(fresh) {
  var P = G.P, F = caseFile(P), K = P.killer, V = P.N - 1, tu = G.mode === 'tutorial', wo = P.rooms[P.room[P.sol[V]]].wo;
  var today = G.mode === 'daily' ? longDate(G.key) : longDate(dkey(new Date()));
  openOv('<article class="news grain ' + (fresh ? 'spin' : '') + '"><div class="mast">Das Nachtblatt</div><div class="sub"><span>' + today + '</span><span>Extrablatt</span></div><h2>' + F.full(K) + ' des Mordes überführt</h2><div class="pics"><div>' + sceneSvg(P.theme) + '</div><div>' + portrait(P.people[K].id, '#888') + '</div></div><div class="cols"><div><h3>' + F.title + '</h3><p>' + F.place + '. Um ' + F.time + ' starb ' + F.full(V) + ' ' + wo + '. Allein im selben Raum: ' + F.full(K) + ', ' + F.role(K) + '.</p><p style="margin-top:8px">' + F.motive + '</p><p style="margin-top:8px">' + F.clue + '</p><blockquote>«' + QUOTES[TR.hash(P.seed) % QUOTES.length] + '»</blockquote></div><aside class="res"><span class="meta">Fall gelöst in</span><div class="big">' + fmt(G.t) + '</div>' + (G.rec ? '<span class="rec">Neue Bestzeit</span>' : '') + '<dl><dt>Tipps</dt><dd>' + G.tips + '</dd><dt>Falsche Anklagen</dt><dd>' + G.miss + '</dd>' + (tu ? '' : '<dt>Bestzeit ' + TR.LEVELS[P.diff].label + '</dt><dd>' + (store.best[P.diff] ? fmt(store.best[P.diff]) : 'offen') + '</dd>') + (G.mode === 'daily' ? '<dt>Serie</dt><dd>' + store.streak.n + (store.streak.n === 1 ? ' Tag' : ' Tage') + '</dd>' : '') + '</dl></aside></div>' + (fresh && !tu ? gains() : '') + '<div class="row">' + (G.mode === 'endless' ? '<button class="btn" id="nNext">Nächster Fall</button>' : tu ? '<button class="btn" id="nEasy">Ersten echten Fall öffnen</button>' : G.mode === 'daily' ? '<button class="btn" id="nCopy">Ergebnis kopieren</button>' : '') + '<button class="btn alt" id="nHome">Zur Übersicht</button></div></article>');
  $('nHome').onclick = function () { closeOv(); showHome(); };
  if ($('nNext')) $('nNext').onclick = function () { newCase('endless', 'E' + Date.now().toString(36) + Math.floor(Math.random() * 1e6), P.diff, ''); };
  if ($('nEasy')) $('nEasy').onclick = function () { askEndless('leicht'); };
  if ($('nCopy')) $('nCopy').onclick = function () {
    var t = 'Tatort-Raster, ' + longDate(G.key) + '\n«' + F.title + '» (' + TR.LEVELS[P.diff].label + ') gelöst in ' + fmt(G.t) + (G.tips ? ', Tipps: ' + G.tips : ', ohne Tipps');
    if (window.TatortApp) { TatortApp.copy(t); toast('Ergebnis kopiert.'); return; }
    try { navigator.clipboard.writeText(t).then(function () { toast('Ergebnis kopiert.'); }, function () { toast('Kopieren ist hier nicht möglich.'); }); } catch (e) { toast('Kopieren ist hier nicht möglich.'); }
  };
  if (fresh) {
    if (G.up) setTimeout(function () { promotion(G ? G.up : 1); }, calm ? 300 : 2000);
    sfx.paper(); setTimeout(sfx.win, 900);
    if (!calm) for (var i = 0; i < 46; i++) { var s = document.createElement('i'); s.className = 'snip'; s.style.cssText = 'left:' + Math.random() * 100 + 'vw;background:' + ['#f3e8cf', '#f2c14e', '#a9c3c6', '#1d1a22', '#c3cf9f'][i % 5] + ';--dx:' + (Math.random() * 160 - 80) + 'px;--rot:' + (Math.random() * 1400 - 700) + 'deg;animation-duration:' + (2.6 + Math.random() * 2.6) + 's;animation-delay:' + (0.9 + Math.random() * 1.2) + 's'; document.body.appendChild(s); s.addEventListener('animationend', function () { this.remove(); }); }
  }
}

/* ============================================================
   App-Betrieb: Zurück-Taste, Installation, Offline
   ============================================================ */
function goBack() {
  var sk = document.querySelector('.skip') || document.querySelector('.verh .weg');
  if (sk) { sk.click(); return true; }
  if (ui.busy) return true;
  if (!$('ov').hidden) {
    if (ovClose) { ovClose(); return true; }
    if (!G) return true;               /* Fall wird gerade erstellt */
    closeOv(); save(); showHome(); return true;
  }
  if (!$('game').hidden) { save(); showHome(); return true; }
  return false;
}
window.tatortBack = goBack;
var standalone = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode:standalone)').matches), guard = false;
if (standalone) {
  var arm = function () { if (guard) return; try { history.pushState({ t: 1 }, ''); guard = true; } catch (e) { /* ohne Verlauf */ } };
  document.addEventListener('click', arm, true);
  window.addEventListener('popstate', function () { guard = false; if (goBack()) arm(); });
}
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; if (!$('home').hidden) renderHome(); });
window.addEventListener('appinstalled', function () { installEvt = null; if (!$('home').hidden) renderHome(); });

renderHome();
})();
