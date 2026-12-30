/* ============================================================
   Version 2: Karriere, Abzeichen, Schatten, Stimmen, Musik
   ============================================================ */
var RANKS = [[0, 'Streifenpolizei'], [150, 'Spurensicherung'], [400, 'Ermittlungsdienst'], [800, 'Kriminalassistenz'], [1400, 'Kriminalpolizei'], [2200, 'Kommissariat'], [3400, 'Hauptkommissariat'], [5000, 'Mordkommission'], [7500, 'Leitung Mordkommission'], [11000, 'Legende']];
function rankOf(xp) { var r = 0; RANKS.forEach(function (x, i) { if (xp >= x[0]) r = i; }); return r; }
function rankSvg(i) {
  var n = i % 5 + 1, s = '';
  for (var k = 0; k < n; k++) { var x = 50 + (k - (n - 1) / 2) * 15; s += '<path transform="translate(' + x + ' 52) scale(.62)" d="M0-11L3.200-3.500L11-3L5 2.500L7 10L0 6L-7 10L-5 2.500L-11-3L-3.200-3.500Z" fill="' + INK + '"/>'; }
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 5L62 14L78 12L82 28L92 40C92 66 74 86 50 96C26 86 8 66 8 40L18 28L22 12L38 14Z" fill="' + (i > 4 ? LAMP : '#b9c3cc') + '" stroke="' + INK + '" stroke-width="4"/><path d="M50 14C72 22 82 30 82 42C82 62 68 78 50 86C32 78 18 62 18 42C18 30 28 22 50 14Z" fill="none" stroke="' + INK + '" stroke-width="2"/>' + s + '<path d="M28 68H72M34 75H66" stroke="' + INK + '" stroke-width="3"/></svg>';
}
/* Abzeichen: Kürzel, Name, Bedingung, Zeichen */
var GLYPH = {
  berg: 'M-20 14L-6-12L2 2L8-8L20 14Z', zug: 'M-13-14H13V8H-13ZM-9-9H-1V-1H-9ZM1-9H9V-1H1ZM-10 8L-15 16M10 8L15 16', saeule: 'M-16-10L0-18L16-10ZM-12-8V10M-4-8V10M4-8V10M12-8V10M-16 13H16', traube: 'M-9-5a5 5 0 1 0 .1 0M1-5a5 5 0 1 0 .1 0M10-5a5 5 0 1 0 .1 0M-4 4a5 5 0 1 0 .1 0M5 4a5 5 0 1 0 .1 0M1 12a5 5 0 1 0 .1 0M0-6V-16L8-18',
  maske: 'M-15-12H15C16 6 8 15 0 16C-8 15-16 6-15-12ZM-9-4H-3M3-4H9M-6 6C-2 10 2 10 6 6', mond: 'M6-16A16 16 0 1 0 14 10A13 13 0 0 1 6-16Z', sonne: 'M-9 6A9 9 0 0 1 9 6M-18 6H18M0-10V-17M-11-6L-16-11M11-6L16-11M-12 13H12', auge: 'M-18 0C-8-13 8-13 18 0C8 13-8 13-18 0ZM0-5a5 5 0 1 0 .1 0', hand: 'M-12-4a8 8 0 1 0 .1 0M12-4a8 8 0 1 0 .1 0M-4 4H4', welt: 'M0-16a16 16 0 1 0 .1 0M-16 0H16M0-16C-10-6-10 6 0 16M0-16C10-6 10 6 0 16'
};
var BADGES = [
  ['f1', 'Erster Fall', 'Löse deinen ersten Fall', '1'], ['f5', 'Eingearbeitet', 'Löse 5 Fälle', '5'], ['f25', 'Routiniert', 'Löse 25 Fälle', '25'], ['f100', 'Aktenschrank', 'Löse 100 Fälle', '100'],
  ['kopf', 'Klarer Kopf', 'Schwerer Fall ohne Tipps', '8×8'], ['t1', 'Blitzverhaftung', 'Leichter Fall unter 1 Minute', '1′'], ['t2', 'Heisse Spur', 'Mittlerer Fall unter 3 Minuten', '3′'], ['t3', 'Meisterhirn', 'Schwerer Fall unter 8 Minuten', '8′'],
  ['s3', 'Drangeblieben', '3 Tagesfälle in Serie', '3T'], ['s7', 'Wochendienst', '7 Tagesfälle in Serie', '7T'], ['s30', 'Dauerdienst', '30 Tagesfälle in Serie', '30T'], ['rein', 'Weisse Weste', '10 Fälle in Folge ohne falsche Anklage', '10'],
  ['berghotel', 'Bergluft', '3 Fälle im Berghotel', 'berg'], ['nachtzug', 'Fahrschein', '3 Fälle im Nachtzug', 'zug'], ['museum', 'Kunstauge', '3 Fälle im Museum', 'saeule'], ['weingut', 'Feine Nase', '3 Fälle auf dem Weingut', 'traube'], ['theater', 'Premiere', '3 Fälle im Theater', 'maske'], ['welt', 'Überall gewesen', 'Alle fünf Schauplätze gelöst', 'welt'],
  ['nacht', 'Nachtschicht', 'Löse einen Fall nach Mitternacht', 'mond'], ['frueh', 'Frühdienst', 'Löse einen Fall vor 7 Uhr', 'sonne'], ['verhoer', 'Eiskaltes Verhör', 'Verhör ohne falschen Beweis', 'hand'], ['schatten', 'Schattenjagd', 'Überführe den Schatten', 'auge'],
  ['insider', 'Insider', 'Geheim. Beginnt bei «Meine Figur»', '★']
];
function medal(b, own) {
  var g = GLYPH[b[3]] ? '<path transform="translate(50 60)" d="' + GLYPH[b[3]] + '" fill="none" stroke="' + INK + '" stroke-width="3.200" stroke-linejoin="round" stroke-linecap="round"/>' : '<text x="50" y="69" text-anchor="middle" font-size="' + (b[3].length > 2 ? 19 : 26) + '" font-weight="900" fill="' + INK + '">' + b[3] + '</text>';
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 2H48L58 34H42ZM70 2H52L42 34H58Z" fill="' + (own ? '#2f5d8a' : '#a79c86') + '" stroke="' + INK + '" stroke-width="2"/><circle cx="50" cy="60" r="35" fill="' + (own ? LAMP : '#cfc3a8') + '" stroke="' + INK + '" stroke-width="4"/><circle cx="50" cy="60" r="28" fill="none" stroke="' + INK + '" stroke-width="1.500" stroke-dasharray="2 4"/>' + g + '</svg>';
}

/* ---------- Der Schatten ---------- */
var NEED = 12, TRACES = [
  'Eine schwarze Karte mit weisser Maske. Auf der Rückseite steht: «Sie suchen am falschen Ort. S.»', 'Ein Handschuh aus feinem Leder, nur der linke. Eingestickt ist ein einzelnes S.', 'Ein Zettel mit einem gezeichneten Raster. Genau dein Fall, aber gezeichnet, bevor er passiert ist.',
  'Eine Uhr, die rückwärts läuft. In den Deckel ist graviert: «Für meine beste Schülerin, meinen besten Schüler».', 'Ein Foto von dir am Schreibtisch, letzte Nacht aufgenommen, durch das Fenster.', 'Ein Lieferschein über zwölf schwarze Karten. Sechs hast du schon gesehen.',
  'Ein Brief: «Die Täter glauben, es sei ihre eigene Idee gewesen. Das glauben sie immer.»', 'Eine Eintrittskarte für eine Vorstellung, die nie stattgefunden hat. Platz in Reihe S.', 'Ein altes Polizeifoto. Eine Person ist sauber herausgeschnitten.',
  'Ein Dienstausweis, längst abgelaufen. Der Name ist geschwärzt, die Abteilung nicht: Mordkommission.', 'Ein Schlüssel mit Anhänger. Darauf steht dein eigenes Büro.', 'Die letzte Karte: «Genug gespielt. Kommen Sie allein. Alle Beteiligten sind schon da.»'
];
function traceCell(P, mode) {
  if ((mode !== 'daily' && mode !== 'endless') || TR.hash(P.seed + '|schatten') % 2) return -1;
  var l = []; P.obj.forEach(function (o, c) { if (o && !TR.OBJ[o].walk) l.push(c); });
  return l.length ? l[TR.hash(P.seed + '|spur') % l.length] : -1;
}
function cardSvg() { return '<svg viewBox="0 0 120 170" aria-hidden="true"><rect x="3" y="3" width="114" height="164" rx="8" fill="#15101f" stroke="#f3e8cf" stroke-width="2"/><path d="M28 52H92C95 98 78 122 60 125C42 122 25 98 28 52Z" fill="#f3e8cf"/><path d="M38 72C44 64 52 66 55 74C49 80 42 79 38 72ZM82 72C76 64 68 66 65 74C71 80 78 79 82 72Z" fill="#15101f"/><path d="M46 98C54 106 66 106 74 98" stroke="#15101f" stroke-width="3" fill="none"/><text x="14" y="26" font-size="18" fill="#f3e8cf">S</text><text x="98" y="158" font-size="18" fill="#f3e8cf">S</text></svg>'; }

/* ---------- Aussagen in der Ich-Form ---------- */
var MOODS = [['Muss das sein?', 'Kann ich jetzt gehen?'], ['Notieren Sie das genau.', 'Mehr sage ich ohne Anwalt nicht.'], ['Also, das war so.', 'Schrecklich, das Ganze.'], ['Ich habe nichts zu verbergen.', 'Fragen Sie die anderen.'], ['Sie schon wieder.', 'Sind wir fertig?'], ['Mir zittern noch die Hände.', 'Ich schwöre es.'], ['Wie aufregend!', 'Steht das morgen in der Zeitung?'], ['Hm.', 'Das ist alles.']];
function speech(P, p) {
  var m = MOODS[TR.hash(P.seed + P.people[p].id) % MOODS.length], n = P.people[p].n;
  var t = P.clues.filter(function (c) { return c.p === p; }).map(function (c) { return TR.clueText(P, c).replace(n + ' ', 'Ich ').replace(/in (ihrem|seinem) Raum/, 'in meinem Raum'); });
  return { a: m[0], t: t.join(' '), z: P.people[p].q || m[1] };
}

/* ---------- Verhör ---------- */
function interrogation(P, F) {
  var rng = TR.Rng(P.seed + '|verhoer'), V = P.N - 1, K = P.killer, wo = P.rooms[P.room[P.sol[V]]].wo, nm = function (p) { return P.people[p].n; };
  var inno = rng.shuffle(P.people.map(function (_, p) { return p; }).filter(function (p) { return p !== V && p !== K; }));
  var at = function (p) { return nm(p) + ' stand auf ' + TR.cellName(P, P.sol[p]) + ', ' + P.rooms[P.room[P.sol[p]]].wo + '.'; };
  var others = []; Object.keys(STORIES).forEach(function (k) { if (k !== P.theme) STORIES[k].forEach(function (s) { others.push(s.f); }); });
  rng.shuffle(others);
  function r(say, good, bad, hit) { return { say: say, hit: hit, opt: rng.shuffle([{ t: good, ok: true }].concat(bad.map(function (b) { return { t: b, ok: false }; }))) }; }
  return [
    r('Ich war gar nicht ' + wo + '. Das müssen Sie mir erst beweisen!', at(K), [at(inno[0]), at(inno[1])], 'Gut, vielleicht war ich kurz dort.'),
    r('Und wenn schon. Dort waren doch noch andere!', 'Im Raum waren nur zwei: ' + nm(V) + ' und ' + nm(K) + '.', [nm(inno[0]) + ' hat ein schlechtes Gewissen.', 'Der Raum hat eine Tür.'], 'Das ist Zufall. Reiner Zufall!'),
    r('Sie haben keine einzige Spur, die zu mir führt.', F.clue, others.slice(0, 2), 'Woher wissen Sie das?')
  ];
}
var NOPES = ['Lächerlich. Das beweist gar nichts.', 'Ist das alles, was Sie haben?', 'Sie raten doch nur.'];

/* ============================================================
   Musik: Noir-Jazz, vollständig im Browser erzeugt
   ============================================================ */
var Band = (function () {
  var ac = null, out = null, timer = null, step = 0, next = 0, level = 0, duck = 1, nb = null, mel = 0;
  var BPM = 88, SW = 60 / BPM;
  /* je Takt: Grundton und Akkord (Halbtöne ab A) */
  var CH = [[0, [0, 3, 7, 9, 14]], [0, [0, 3, 7, 10, 14]], [5, [5, 9, 12, 15, 19]], [5, [5, 8, 12, 15, 19]], [2, [2, 5, 8, 12, 15]], [7, [7, 11, 13, 17, 20]], [0, [0, 3, 7, 9, 14]], [7, [7, 11, 15, 17, 20]]];
  var SCALE = [0, 3, 5, 6, 7, 10, 12, 15];
  function hz(n) { return 110 * Math.pow(2, n / 12); }
  function note(f, t, len, vol, type, cut, att) {
    var o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter();
    o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = cut;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + (att || 0.012)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(l); l.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.03); return o;
  }
  function brush(t, len, vol, f) {
    var s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = nb; b.type = 'highpass'; b.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.5, len + 0.02);
  }
  function beat(t) {
    var bar = CH[(step >> 2) % 8], b = step % 4, nx = CH[((step >> 2) + 1) % 8], off = t + SW * 0.66;
    var line = [bar[0], bar[1][1], bar[1][2], nx[0] + (step & 4 ? 1 : -1)][b];
    note(hz(line - 12), t, SW * 0.95, 0.5, 'triangle', 420);
    if (b === 3 && Math.random() < 0.3) note(hz(bar[0] - 5), off, SW * 0.3, 0.3, 'triangle', 420);
    if (Math.random() < 0.5) brush(t + Math.random() * SW, 0.012, 0.05, 3000);      /* Plattenknistern */
    if (level > 0) { brush(t, 0.16, b % 2 ? 0.1 : 0.05, 5200); if (b % 2) brush(off, 0.07, 0.05, 7000); }
    if (level > 1 && (b === 0 || (b === 2 && Math.random() < 0.45))) bar[1].slice(1).forEach(function (n, i) { note(hz(n + 12), (b ? off : t) + i * 0.012, SW * (b ? 1 : 2.6), 0.075, 'sine', 1800); });
    if (level > 2 && (step >> 2) % 4 < 3 && Math.random() < 0.55) {
      mel = Math.max(0, Math.min(SCALE.length - 1, mel + Math.floor(Math.random() * 5) - 2));
      var late = Math.random() < 0.5, o = note(hz(SCALE[mel] + 24), late ? off : t, SW * (late ? 0.8 : 1.3), 0.06, 'sawtooth', 1100, 0.05);
      o.detune.setValueAtTime(-45, late ? off : t); o.detune.linearRampToValueAtTime(0, (late ? off : t) + 0.09);
    }
    step++;
  }
  function pump() { if (!ac || ac.state !== 'running') return; if (next < ac.currentTime - 0.3) next = ac.currentTime + 0.06; while (next < ac.currentTime + 0.35) { beat(next); next += SW; } }
  return {
    start: function (ctx) {
      if (timer || !ctx) return;
      if (ac !== ctx) {
        ac = ctx; out = ac.createGain(); out.gain.value = 0; var c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination);
        nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); var d = nb.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      out.gain.setTargetAtTime(0.17 * duck, ac.currentTime, 0.8); next = ac.currentTime + 0.1; timer = setInterval(pump, 110);
    },
    stop: function () { if (!timer) return; clearInterval(timer); timer = null; out.gain.setTargetAtTime(0, ac.currentTime, 0.15); },
    level: function (l) { level = l; },
    duck: function (v) { duck = v; if (timer) out.gain.setTargetAtTime(0.17 * v, ac.currentTime, 0.4); },
    on: function () { return !!timer; }
  };
})();
