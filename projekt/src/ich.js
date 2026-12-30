/* ============================================================
   Meine Figur: persönliche Geheimnisse.
   Alle Angaben liegen nur im Speicher dieses Geräts, nie im Code.
   ============================================================ */
var ME = '★';
var ICH = {
  hair: [['short', 'Kurz'], ['side', 'Seitenscheitel'], ['quiff', 'Tolle'], ['slick', 'Zurückgekämmt'], ['curly', 'Locken'], ['long', 'Lang'], ['bob', 'Bob'], ['bun', 'Dutt'], ['braid', 'Zopf'], ['afro', 'Afro'], ['pixie', 'Pixie'], ['bald', 'Glatze'], ['flatcap', 'Schiebermütze'], ['beret', 'Béret'], ['fedora', 'Detektivhut']],
  hc: [['#17141b', 'Schwarz'], ['#4a2f1f', 'Dunkelbraun'], ['#8a5a34', 'Hellbraun'], ['#d9b15c', 'Blond'], ['#a4522a', 'Rot'], ['#b9b4ae', 'Grau'], ['#3f7a8c', 'Blau']],
  skin: [['0', 'Sehr hell'], ['1', 'Hell'], ['2', 'Mittel'], ['3', 'Braun'], ['4', 'Dunkel']],
  face: [['', 'Kein Bart'], ['stubble', 'Stoppeln'], ['beard', 'Vollbart'], ['goatee', 'Kinnbart'], ['pencil', 'Dünner Schnauz'], ['walrus', 'Dicker Schnauz'], ['handlebar', 'Zwirbelbart']],
  eye: [['', 'Keine Brille'], ['round', 'Runde Brille'], ['square', 'Eckige Brille'], ['cat', 'Cat-Eye-Brille']],
  wear: [['open', 'Offenes Hemd'], ['suit', 'Anzug'], ['bow', 'Fliege'], ['turtle', 'Rollkragen'], ['scarf', 'Schal'], ['trench', 'Trenchcoat'], ['collar', 'Bluse mit Kragen'], ['pearls', 'Perlenkette']],
  pal: [['', 'Niemand'], ['katze', 'Katze'], ['hund', 'Hund'], ['kaffee', 'Kaffee'], ['dose', 'Getränkedose'], ['pizza', 'Pizza'], ['ball', 'Fussball'], ['pad', 'Gamepad'], ['note', 'Musiknote']]
};
var PAL = {
  katze: '<path d="M8 44V20L10 5L19 13H31L40 5L42 20V44Z" fill="#d08b45"/><path d="M16 14V20M25 13V20M34 14V20" /><path d="M17 27V29M33 27V29M23 33H27L25 35ZM2 32L13 34M48 32L37 34"/>',
  hund: '<path d="M12 44V18C12 4 38 4 38 18V44Z" fill="#c79a63"/><path d="M13 12C2 8 1 28 9 32L14 20ZM37 12C48 8 49 28 41 32L36 20Z" fill="#6e4322"/><path d="M19 22V24M31 22V24M21 30H29L25 35ZM25 35V39"/>',
  kaffee: '<path d="M8 18H36L33 44H11Z" fill="#fffaf0"/><path d="M36 22C48 20 48 36 35 35"/><path d="M16 12C13 8 19 6 16 1M27 12C24 8 30 6 27 1" stroke="#f3e8cf"/><path d="M10 26H35" stroke="#6e4322"/>',
  dose: '<path d="M13 8L16 3H34L37 8V44H13Z" fill="#5b8fc7"/><path d="M13 9H37M28 14L19 27H26L22 38L33 23H26Z" fill="#f2c14e"/>',
  pizza: '<path d="M4 12C16 3 34 3 46 12L25 46Z" fill="#f2c14e"/><path d="M4 12C16 3 34 3 46 12L43 17C32 10 18 10 7 17Z" fill="#b9793f"/><circle cx="20" cy="21" r="4" fill="#a4522a"/><circle cx="30" cy="27" r="4" fill="#a4522a"/>',
  ball: '<circle cx="25" cy="25" r="20" fill="#fffaf0"/><path d="M25 16L34 22L30 32H20L16 22Z" fill="#1d1a22"/><path d="M25 5V16M34 22L44 19M30 32L36 41M20 32L14 41M16 22L6 19"/>',
  pad: '<path d="M12 12H38C49 12 50 42 42 42C36 42 36 33 31 33H19C14 33 14 42 8 42C0 42 1 12 12 12Z" fill="#6d4a94"/><path d="M11 22H19M15 18V26"/><circle cx="33" cy="25" r="2.500" fill="#f2c14e"/><circle cx="39" cy="20" r="2.500" fill="#a9d3d6"/>',
  note: '<path d="M18 36V8L40 4V31" /><ellipse cx="13" cy="37" rx="7" ry="5.500" fill="#f2c14e"/><ellipse cx="35" cy="32" rx="7" ry="5.500" fill="#f2c14e"/>'
};
function palSvg(k) { return '<svg viewBox="-1 -1 52 48" fill="none" stroke="' + INK + '" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + PAL[k] + '</svg>'; }
var MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
/* Eigene Eingaben landen im HTML: nur harmlose Zeichen durchlassen */
function clean(s, max) { return String(s == null ? '' : s).replace(/[<>&"`$\\{}«»]/g, '').replace(/\s+/g, ' ').trim().slice(0, max); }
function pick(k, v) { return ICH[k].some(function (o) { return o[0] === String(v); }) ? String(v) : ICH[k][0][0]; }
function safeMe(m) {
  if (!m || typeof m !== 'object' || !clean(m.n, 14)) return null;
  var r = { n: clean(m.n, 14), g: m.g === 'f' ? 'f' : 'm', rolle: clean(m.rolle, 22), spruch: clean(m.spruch, 70), tag: +m.tag || 0, mon: +m.mon || 0 };
  Object.keys(ICH).forEach(function (k) { r[k] = pick(k, m[k]); }); return r;
}
function setLook(m) {
  m = m || { hair: 'short', hc: '#4a2f1f', skin: '1', face: '', eye: '', wear: 'open', g: 'm' };
  LOOK[ME] = { skin: +m.skin, hair: m.hair, hc: m.hc, wear: m.wear, w: m.g === 'f' ? 17 : 18, jaw: m.g === 'f' ? 'oval' : 'square', face: m.face, eye: m.eye, g: m.g };
}
setLook(null);
/* Die eigene Figur übernimmt eine Rolle. Das Rätsel selbst bleibt unverändert. */
function castMe(P, m, wide) {
  var V = P.N - 1, rng = TR.Rng(P.seed + '|ich'), used = {}, slot = wide ? rng.int(P.N) : rng.int(V);
  P.people.forEach(function (p) { used[p.id] = 1; });
  P.people = P.people.map(function (p, i) {
    if (i === slot) return { id: ME, n: m.n, sn: '', g: m.g, r: m.rolle, q: m.spruch };
    if (p.n.toLowerCase() !== m.n.toLowerCase()) return p;
    return TR.PEOPLE.filter(function (x) { return !used[x.id] && x.g === p.g; })[0];
  });
}
function meIn(P) { for (var i = 0; i < P.N; i++) if (P.people[i].id === ME) return i; return -1; }
function egoStory(P) {
  var i = meIn(P), n = i < 0 ? 'Unbekannt' : P.people[i].n, k = i === P.killer;
  return { t: 'Der Fall ' + n, ort: 'Unter dem Vollmond', zeit: '23.59 Uhr',
    i: 'Diese Akte dürfte es nicht geben. {O}, {R}, liegt tot am Boden, und auf jeder Wand steht derselbe Name: ' + n + '. Zufall, Falle oder Geständnis? Alle schauen dich an.',
    m: [k ? 'Alle dachten an eine Falle. Dabei hat ' + n + ' den eigenen Namen selbst an die Wand geschrieben, weil das niemand glauben würde.' : '{M} wollte ' + n + ' die Tat anhängen und hat den Namen an jede Wand geschrieben. {o} kam im falschen Moment herein.'],
    f: 'Die Kreide an den Wänden passt genau zum Staub in einer einzigen Manteltasche.' };
}
