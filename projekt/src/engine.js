/* ============================================================
   Tatort-Raster: Rätsel-Engine
   Läuft unverändert im Web Worker, im Hauptthread und in Node.
   ============================================================ */
var TR = (function () {
  'use strict';

  /* ---------- Zufall mit Seed ---------- */
  function hash(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function Rng(seed) {
    var a = hash(seed);
    function next() {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    next.int = function (n) { return Math.floor(next() * n); };
    next.pick = function (arr) { return arr[next.int(arr.length)]; };
    next.shuffle = function (arr) {
      for (var i = arr.length - 1; i > 0; i--) { var j = next.int(i + 1), t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
      return arr;
    };
    return next;
  }

  /* ---------- Spieldaten ---------- */
  var OBJ = {
    stuhl:    { name: 'Stuhl',     walk: true,  art: 'einem',  on: 'sass auf einem Stuhl' },
    bett:     { name: 'Bett',      walk: true,  art: 'einem',  on: 'sass auf einem Bett' },
    teppich:  { name: 'Teppich',   walk: true,  art: 'einem',  on: 'stand auf einem Teppich' },
    tisch:    { name: 'Tisch',     walk: false, art: 'einem' },
    regal:    { name: 'Regal',     walk: false, art: 'einem' },
    pflanze:  { name: 'Pflanze',   walk: false, art: 'einer' },
    tv:       { name: 'TV',        walk: false, art: 'einem' }
  };
  var SOFT = ['stuhl', 'bett', 'teppich'], HARD = ['tisch', 'regal', 'pflanze', 'tv'];

  /* Räume: Name, Ortsangabe, bevorzugte Objekte */
  function R(n, wo, o) { return { n: n, wo: wo, o: o.split(' ') }; }
  var ALL = 'stuhl teppich tisch regal pflanze tv';
  var THEMES = {
    berghotel: { name: 'Berghotel', rooms: [
      R('Küche', 'in der Küche', 'tisch regal stuhl tisch'), R('Stube', 'in der Stube', ALL),
      R('Rezeption', 'in der Rezeption', 'tisch regal pflanze stuhl teppich'), R('Sauna', 'in der Sauna', 'bett pflanze stuhl regal'),
      R('Speisesaal', 'im Speisesaal', 'tisch stuhl pflanze stuhl teppich'), R('Suite', 'in der Suite', 'bett tv teppich pflanze regal'),
      R('Bibliothek', 'in der Bibliothek', 'regal regal stuhl teppich tisch'), R('Weinkeller', 'im Weinkeller', 'regal regal tisch stuhl'),
      R('Skiraum', 'im Skiraum', 'regal stuhl teppich tisch'), R('Wintergarten', 'im Wintergarten', 'pflanze pflanze stuhl tisch teppich')] },
    nachtzug: { name: 'Nachtzug', rooms: [
      R('Speisewagen', 'im Speisewagen', 'tisch stuhl pflanze stuhl teppich'), R('Schlafwagen', 'im Schlafwagen', 'bett teppich regal bett tisch'),
      R('Salonwagen', 'im Salonwagen', ALL), R('Gepäckwagen', 'im Gepäckwagen', 'regal regal tisch stuhl'),
      R('Bordküche', 'in der Bordküche', 'tisch regal stuhl'), R('Barwagen', 'im Barwagen', 'tisch stuhl regal tv teppich'),
      R('Dienstabteil', 'im Dienstabteil', 'bett tv tisch regal stuhl'), R('Postwagen', 'im Postwagen', 'regal tisch stuhl regal'),
      R('Raucherabteil', 'im Raucherabteil', 'stuhl tisch pflanze teppich'), R('Panoramawagen', 'im Panoramawagen', 'stuhl pflanze teppich tv')] },
    museum: { name: 'Museum', rooms: [
      R('Ägyptensaal', 'im Ägyptensaal', 'regal teppich pflanze stuhl tisch'), R('Gemäldesaal', 'im Gemäldesaal', 'stuhl teppich pflanze regal'),
      R('Depot', 'im Depot', 'regal regal tisch stuhl'), R('Werkstatt', 'in der Werkstatt', 'tisch regal stuhl tisch'),
      R('Direktion', 'in der Direktion', 'tisch regal tv stuhl teppich'), R('Foyer', 'im Foyer', 'pflanze teppich stuhl tv tisch'),
      R('Archiv', 'im Archiv', 'regal regal tisch stuhl'), R('Museumscafé', 'im Museumscafé', 'tisch stuhl pflanze stuhl'),
      R('Münzkabinett', 'im Münzkabinett', 'regal teppich tisch stuhl'), R('Wachraum', 'im Wachraum', 'tv bett stuhl tisch regal')] },
    weingut: { name: 'Weingut', rooms: [
      R('Kelterhalle', 'in der Kelterhalle', 'tisch regal stuhl'), R('Fasskeller', 'im Fasskeller', 'regal regal tisch stuhl teppich'),
      R('Probierstube', 'in der Probierstube', 'tisch stuhl regal pflanze'), R('Labor', 'im Labor', 'tisch regal stuhl tv'),
      R('Gutsküche', 'in der Gutsküche', 'tisch regal stuhl pflanze'), R('Salon', 'im Salon', ALL),
      R('Büro', 'im Büro', 'tisch regal stuhl tv'), R('Flaschenlager', 'im Flaschenlager', 'regal regal tisch stuhl'),
      R('Gästezimmer', 'im Gästezimmer', 'bett teppich tv pflanze regal'), R('Orangerie', 'in der Orangerie', 'pflanze pflanze stuhl teppich tisch')] },
    theater: { name: 'Theater', rooms: [
      R('Bühne', 'auf der Bühne', 'teppich stuhl bett tisch pflanze'), R('Foyer', 'im Foyer', 'pflanze teppich stuhl tisch tv'),
      R('Garderobe', 'in der Garderobe', 'regal stuhl tisch teppich'), R('Requisite', 'in der Requisite', 'regal bett tv tisch stuhl'),
      R('Loge', 'in der Loge', 'stuhl teppich pflanze stuhl tisch'), R('Schneiderei', 'in der Schneiderei', 'tisch regal stuhl teppich'),
      R('Regieraum', 'im Regieraum', 'tv tisch stuhl regal'), R('Probebühne', 'auf der Probebühne', 'teppich stuhl tisch bett'),
      R('Theaterbar', 'in der Theaterbar', 'tisch stuhl regal pflanze tv'), R('Malersaal', 'im Malersaal', 'tisch regal teppich stuhl')] }
  };
  var THEME_KEYS = ['berghotel', 'nachtzug', 'museum', 'weingut', 'theater'];

  /* Figuren: Kürzel = eindeutige Initiale */
  var PEOPLE = [
    ['A', 'Alma', 'Zurbriggen', 'f'], ['B', 'Bruno', 'Casutt', 'm'], ['C', 'Cléo', 'Vautier', 'f'], ['D', 'Dora', 'Kesselring', 'f'],
    ['E', 'Elif', 'Aydin', 'f'], ['F', 'Fabio', 'Renzetti', 'm'], ['G', 'Greta', 'Lohner', 'f'], ['H', 'Hugo', 'Amstad', 'm'],
    ['I', 'Ines', 'Caduff', 'f'], ['J', 'Judith', 'Morf', 'f'], ['K', 'Kaspar', 'Wyss', 'm'], ['L', 'Leopold', 'Grau', 'm'],
    ['M', 'Milo', 'Sternberg', 'm'], ['N', 'Nils', 'Oberholzer', 'm'], ['O', 'Olga', 'Petrova', 'f'], ['P', 'Pascal', 'Duret', 'm'],
    ['Q', 'Quentin', 'Moor', 'm'], ['R', 'Rosa', 'Tschanz', 'f'], ['S', 'Samir', 'Haddad', 'm'], ['T', 'Thea', 'Brandis', 'f'],
    ['U', 'Urs', 'Zellweger', 'm'], ['V', 'Vera', 'Salis', 'f'], ['W', 'Walter', 'Imhof', 'm'], ['X', 'Xaver', 'Bühlmann', 'm'],
    ['Y', 'Yann', 'Corbaz', 'm'], ['Z', 'Zeno', 'Furrer', 'm']
  ].map(function (a) { return { id: a[0], n: a[1], sn: a[2], g: a[3] }; });

  var LEVELS = {
    leicht: { label: 'Leicht', N: 5, rooms: [4, 5], tech: 6 },
    mittel: { label: 'Mittel', N: 6, rooms: [5, 6], tech: 7 },
    schwer: { label: 'Schwer', N: 8, rooms: [7, 8], tech: 8 }
  };

  /* ---------- Geometrie ---------- */
  function near(P, c) {
    if (!P._near) {
      P._near = [];
      for (var i = 0; i < P.N * P.N; i++) {
        var r = (i / P.N) | 0, k = i % P.N, l = [];
        if (r > 0) l.push(i - P.N);
        if (r < P.N - 1) l.push(i + P.N);
        if (k > 0) l.push(i - 1);
        if (k < P.N - 1) l.push(i + 1);
        P._near.push(l.filter(function (j) { return P.room[j] === P.room[i]; }));
      }
    }
    return P._near[c];
  }
  function walkable(P, c) { return !P.obj[c] || OBJ[P.obj[c]].walk; }
  function cellName(P, c) { return String.fromCharCode(65 + c % P.N) + (((c / P.N) | 0) + 1); }

  /* ---------- Hinweise auswerten ---------- */
  var UNARY = { room: 1, notRoom: 1, near: 1, notNear: 1, on: 1, row: 1, col: 1, edge: 1, notEdge: 1 };
  var BINARY = { dir: 1, dirL: 1, same: 1, notSame: 1 };
  function unaryOk(P, cl, c) {
    var N = P.N, r = (c / N) | 0, k = c % N, e;
    switch (cl.t) {
      case 'room': return P.room[c] === cl.r;
      case 'notRoom': return P.room[c] !== cl.r;
      case 'near': return near(P, c).some(function (j) { return P.obj[j] === cl.o; });
      case 'notNear': return !near(P, c).some(function (j) { return P.obj[j] === cl.o; });
      case 'on': return P.obj[c] === cl.o;
      case 'row': return r === cl.i;
      case 'col': return k === cl.i;
      case 'edge': case 'notEdge':
        e = r === 0 || k === 0 || r === N - 1 || k === N - 1;
        return cl.t === 'edge' ? e : !e;
    }
    return true;
  }
  /* a = Feld von cl.p, b = Feld von cl.q */
  function binaryOk(P, cl, a, b) {
    var N = P.N, d;
    switch (cl.t) {
      case 'same': return P.room[a] === P.room[b];
      case 'notSame': return P.room[a] !== P.room[b];
      case 'dir':
      case 'dirL':
        d = cl.ax === 'r' ? ((b / N) | 0) - ((a / N) | 0) : (b % N) - (a % N);
        return cl.t === 'dir' ? d === cl.k : d * cl.k > 0;
    }
    return true;
  }
  function clueTrue(P, cl, sol) {
    if (UNARY[cl.t]) return unaryOk(P, cl, sol[cl.p]);
    if (BINARY[cl.t]) return binaryOk(P, cl, sol[cl.p], sol[cl.q]);
    var n = 0;
    for (var q = 0; q < P.N; q++) if (P.room[sol[q]] === P.room[sol[cl.p]]) n++;
    return cl.t === 'alone' ? n === 1 : n > 1;
  }

  /* ---------- Hinweise als Text ---------- */
  var ZAHL = ['', 'eine', 'zwei', 'drei'];
  function lineName(P, ax, i) {
    var w = ax === 'r' ? 'Zeile' : 'Spalte';
    if (i === 0) return 'in der ersten ' + w;
    if (i === P.N - 1) return 'in der letzten ' + w;
    return 'in ' + w + ' ' + (ax === 'r' ? i + 1 : String.fromCharCode(65 + i));
  }
  function clueText(P, cl) {
    var A = P.people[cl.p].n, B = cl.q == null ? '' : P.people[cl.q].n;
    var ihr = P.people[cl.p].g === 'f' ? 'ihrem' : 'seinem';
    switch (cl.t) {
      case 'room': return A + ' war ' + P.rooms[cl.r].wo + '.';
      case 'notRoom': return A + ' war nicht ' + P.rooms[cl.r].wo + '.';
      case 'near': return A + ' stand neben ' + OBJ[cl.o].art + ' ' + OBJ[cl.o].name + '.';
      case 'notNear': return A + ' stand nicht neben ' + OBJ[cl.o].art + ' ' + OBJ[cl.o].name + '.';
      case 'on': return A + ' ' + OBJ[cl.o].on + '.';
      case 'row': return A + ' war ' + lineName(P, 'r', cl.i) + '.';
      case 'col': return A + ' war ' + lineName(P, 'c', cl.i) + '.';
      case 'edge': return A + ' stand am Rand des Grundrisses.';
      case 'notEdge': return A + ' stand nicht am Rand des Grundrisses.';
      case 'alone': return A + ' war allein in ' + ihr + ' Raum.';
      case 'notAlone': return A + ' war nicht allein in ' + ihr + ' Raum.';
      case 'same': return A + ' war im selben Raum wie ' + B + '.';
      case 'notSame': return A + ' war nicht im selben Raum wie ' + B + '.';
      case 'dir': {
        var k = Math.abs(cl.k), w = cl.ax === 'r' ? (k === 1 ? 'Zeile' : 'Zeilen') : (k === 1 ? 'Spalte' : 'Spalten');
        var d = cl.ax === 'r' ? (cl.k > 0 ? 'nördlich' : 'südlich') : (cl.k > 0 ? 'westlich' : 'östlich');
        return A + ' war genau ' + ZAHL[k] + ' ' + w + ' ' + d + ' von ' + B + '.';
      }
      case 'dirL':
        return A + ' war weiter ' + (cl.ax === 'r' ? (cl.k > 0 ? 'nördlich' : 'südlich') : (cl.k > 0 ? 'westlich' : 'östlich')) + ' als ' + B + '.';
    }
    return '';
  }
  function kind(cl) {
    switch (cl.t) {
      case 'room': return 'Raum';
      case 'near': case 'on': return 'Objekt';
      case 'row': case 'col': case 'edge': return 'Position';
      case 'dir': case 'dirL': return 'Richtung';
      case 'alone': case 'same': return 'Beziehung';
      default: return 'Negativ';
    }
  }
  function isDirect(cl) { var k = kind(cl); return k === 'Raum' || k === 'Objekt' || k === 'Position'; }

  /* ---------- Backtracking-Solver: zählt Lösungen bis cap ---------- */
  function countSolutions(P, clues, cap, out) {
    var N = P.N, V = N - 1, n = 0;
    var dom = [], bin = [], alone = [], notAlone = [], p, c;
    for (p = 0; p < N; p++) {
      bin.push([]);
      var mine = clues.filter(function (cl) { return cl.p === p && UNARY[cl.t]; });
      var d = [];
      for (c = 0; c < N * N; c++) if (walkable(P, c) && mine.every(function (cl) { return unaryOk(P, cl, c); })) d.push(c);
      dom.push(d);
    }
    clues.forEach(function (cl) {
      if (BINARY[cl.t]) { bin[cl.p].push(cl); bin[cl.q].push(cl); }
      if (cl.t === 'alone') alone[cl.p] = true;
      if (cl.t === 'notAlone') notAlone[cl.p] = true;
    });
    var sol = new Array(N).fill(-1), rows = 0, cols = 0;
    var cnt = new Array(P.rooms.length).fill(0), lock = new Array(P.rooms.length).fill(0), vRoom = -1;
    function ok(p, c) {
      if (rows & (1 << ((c / N) | 0)) || cols & (1 << (c % N))) return false;
      var R = P.room[c];
      if (lock[R]) return false;
      if (alone[p] && (cnt[R] > 0 || R === vRoom)) return false;
      if (p === V && cnt[R] > 1) return false;
      if (R === vRoom && cnt[R] > 1) return false;
      var l = bin[p];
      for (var i = 0; i < l.length; i++) {
        var cl = l[i];
        if (cl.p === p) { if (sol[cl.q] >= 0 && !binaryOk(P, cl, c, sol[cl.q])) return false; }
        else if (sol[cl.p] >= 0 && !binaryOk(P, cl, sol[cl.p], c)) return false;
      }
      return true;
    }
    function rec(depth) {
      if (depth === N) {
        if (cnt[vRoom] !== 2) return;
        for (var q = 0; q < N; q++) if (notAlone[q] && cnt[P.room[sol[q]]] < 2) return;
        n++;
        if (out) out.push(sol.slice());
        return;
      }
      var best = -1, bl = null;
      for (var p = 0; p < N; p++) if (sol[p] < 0) {
        var l = [];
        for (var i = 0; i < dom[p].length; i++) if (ok(p, dom[p][i])) l.push(dom[p][i]);
        if (!l.length) return;
        if (!bl || l.length < bl.length) { best = p; bl = l; if (l.length === 1) break; }
      }
      for (var j = 0; j < bl.length && n < cap; j++) {
        var c = bl[j], r = 1 << ((c / N) | 0), k = 1 << (c % N), R = P.room[c];
        sol[best] = c; rows |= r; cols |= k; cnt[R]++;
        if (alone[best]) lock[R]++;
        if (best === V) vRoom = R;
        rec(depth + 1);
        if (best === V) vRoom = -1;
        if (alone[best]) lock[R]--;
        sol[best] = -1; rows &= ~r; cols &= ~k; cnt[R]--;
      }
    }
    rec(0);
    return n;
  }

  /* ---------- Logik-Solver: nur begründbare Schritte, kein Raten ----------
     cand[p][c] = 1, solange Person p auf Feld c möglich ist.             */
  function freshCand(P) {
    var res = [];
    for (var p = 0; p < P.N; p++) {
      var a = new Uint8Array(P.N * P.N);
      for (var c = 0; c < a.length; c++) a[c] = walkable(P, c) ? 1 : 0;
      res.push(a);
    }
    return res;
  }
  function list(a) { var l = []; for (var c = 0; c < a.length; c++) if (a[c]) l.push(c); return l; }

  function makeLogic(P, clues, cand) {
    var N = P.N, V = N - 1, M = N * N, nR = P.rooms.length;
    var row = function (c) { return (c / N) | 0; }, col = function (c) { return c % N; };
    var nm = function (p) { return P.people[p].n; };
    var alone = [], notAlone = [], pairs = [], noKill = [], by = [];
    for (var i = 0; i < N; i++) by.push([]);
    clues.forEach(function (cl) {
      by[cl.p].push(cl);
      if (cl.t === 'alone') { alone[cl.p] = cl; noKill[cl.p] = cl; }
      if (cl.t === 'notAlone') notAlone[cl.p] = cl;
      if (BINARY[cl.t]) pairs.push(cl);
      if (cl.t === 'same' && cl.p !== V && cl.q !== V) { noKill[cl.p] = noKill[cl.p] || cl; noKill[cl.q] = noKill[cl.q] || cl; }
    });
    function lists() { return cand.map(list); }
    /* sicherer Raum einer Person oder -1 */
    function sureRoom(l) {
      if (!l.length) return -1;
      var R = P.room[l[0]];
      for (var i = 1; i < l.length; i++) if (P.room[l[i]] !== R) return -1;
      return R;
    }
    function clash(a, b) { return row(a) === row(b) || col(a) === col(b); }
    function lineTxt(ax, i) { return ax === 'r' ? 'Zeile ' + (i + 1) : 'Spalte ' + String.fromCharCode(65 + i); }
    function names(ps) { var a = ps.map(nm); return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1]; }

    var T = [];
    /* 1: eigene direkte Hinweise */
    T.push(function (emit) {
      for (var p = 0; p < N; p++) {
        var cls = by[p].filter(function (cl) { return UNARY[cl.t]; });
        if (!cls.length) continue;
        var rem = [];
        for (var c = 0; c < M; c++) if (cand[p][c] && !cls.every(function (cl) { return unaryOk(P, cl, c); })) rem.push([p, c]);
        emit(rem, { who: p, clues: cls, why: (function (cls) { return function () { return 'Halte dich an die Aussage: «' + cls.map(function (cl) { return clueText(P, cl); }).join(' ') + '» Alle Felder, die nicht dazu passen, fallen weg.'; }; })(cls) });
      }
    });
    /* 2: feste Person sperrt Zeile und Spalte */
    T.push(function (emit) {
      lists().forEach(function (l, p) {
        if (l.length !== 1) return;
        var rem = [];
        for (var q = 0; q < N; q++) if (q !== p) for (var c = 0; c < M; c++) if (cand[q][c] && clash(c, l[0])) rem.push([q, c]);
        emit(rem, { who: p, cells: l, why: function () { return nm(p) + ' steht sicher auf ' + cellName(P, l[0]) + '. In dieser Zeile und Spalte ist für niemanden sonst Platz.'; } });
      });
    });
    /* 3: Raumregeln (allein, Opferraum) */
    T.push(function (emit) {
      var L = lists(), sure = L.map(sureRoom), p, q, R, c, rem;
      for (p = 0; p < N; p++) if (alone[p]) {
        (function (p) {
          var rem = [], full = {};
          if (sure[p] >= 0) {
            for (var q = 0; q < N; q++) if (q !== p) L[q].forEach(function (c) { if (P.room[c] === sure[p]) rem.push([q, c]); });
            emit(rem, { who: p, room: sure[p], clues: [alone[p]], why: function () { return nm(p) + ' war ' + P.rooms[sure[p]].wo + ', und zwar allein. Alle anderen kommen dort nicht in Frage.'; } });
          }
          rem = [];
          for (q = 0; q < N; q++) if (q !== p && sure[q] >= 0) full[sure[q]] = q;
          L[p].forEach(function (c) { if (full[P.room[c]] !== undefined) rem.push([p, c]); });
          emit(rem, { who: p, clues: [alone[p]], why: function () {
            var k = []; rem.forEach(function (x) { var r = P.room[x[1]]; if (k.indexOf(r) < 0) k.push(r); });
            return nm(p) + ' war allein. ' + k.map(function (r) { return P.rooms[r].wo.charAt(0).toUpperCase() + P.rooms[r].wo.slice(1) + ' war aber sicher ' + nm(full[r]) + '.'; }).join(' ') + ' Dort kann ' + nm(p) + ' also nicht gewesen sein.';
          } });
        })(p);
      }
      for (p = 0; p < N; p++) if (notAlone[p]) (function (p) {
        var rem = L[p].filter(function (a) {
          for (var q = 0; q < N; q++) if (q !== p && !alone[q] && L[q].some(function (b) { return P.room[b] === P.room[a] && !clash(a, b); })) return false;
          return true;
        }).map(function (c) { return [p, c]; });
        emit(rem, { who: p, clues: [notAlone[p]], why: function () { return nm(p) + ' war nicht allein. Felder, bei denen niemand sonst im selben Raum sein könnte, fallen weg.'; } });
      })(p);
      /* Opfer: genau eine weitere Person im Raum */
      var vR = sure[V];
      var vrem = L[V].filter(function (a) {
        var R = P.room[a], def = 0, any = false;
        for (var q = 0; q < V; q++) {
          if (sure[q] === R) { def++; if (noKill[q]) return true; }
          if (!noKill[q] && !any && L[q].some(function (b) { return P.room[b] === R && !clash(a, b); })) any = true;
        }
        return def > 1 || !any;
      }).map(function (c) { return [V, c]; });
      emit(vrem, { who: V, victim: true, why: function () {
        var rs = []; vrem.forEach(function (x) { var r = P.room[x[1]]; if (rs.indexOf(r) < 0) rs.push(r); });
        return nm(V) + ' war mit genau einer Person im Raum: dem Mörder. ' + rs.map(function (r) {
          var d = []; for (var q = 0; q < V; q++) if (sure[q] === r) d.push(q);
          var W = P.rooms[r].wo.charAt(0).toUpperCase() + P.rooms[r].wo.slice(1);
          if (d.length > 1) return W + ' waren schon ' + names(d) + '.';
          if (d.length && noKill[d[0]]) return W + ' war ' + nm(d[0]) + ', ' + (noKill[d[0]].t === 'alone' ? 'und zwar allein.' : 'laut Hinweis zusammen mit einer weiteren verdächtigen Person. Das wären zu viele.');
          return W + ' passt für einige Felder niemand als zweite Person dazu.';
        }).join(' ');
      } });
      if (vR >= 0) {
        var def = [], pos = [];
        for (q = 0; q < V; q++) { if (sure[q] === vR) def.push(q); else if (L[q].some(function (c) { return P.room[c] === vR; })) pos.push(q); }
        if (def.length === 1) {
          rem = [];
          pos.forEach(function (q) { L[q].forEach(function (c) { if (P.room[c] === vR) rem.push([q, c]); }); });
          emit(rem, { who: def[0], room: vR, victim: true, why: function () { return P.rooms[vR].wo.charAt(0).toUpperCase() + P.rooms[vR].wo.slice(1) + ' waren ' + nm(V) + ' und ' + nm(def[0]) + '. Mehr Personen dürfen im Raum des Opfers nicht sein.'; } });
        } else if (!def.length) {
          pos.filter(function (q) { return noKill[q]; }).forEach(function (q) {
            var rem = L[q].filter(function (c) { return P.room[c] === vR; }).map(function (c) { return [q, c]; });
            emit(rem, { who: q, room: vR, victim: true, clues: [noKill[q]], why: function () { return nm(V) + ' war ' + P.rooms[vR].wo + ', nur mit dem Mörder. «' + clueText(P, noKill[q]) + '» Das passt nicht zusammen, also war ' + nm(q) + ' nicht dort.'; } });
          });
          pos = pos.filter(function (q) { return !noKill[q]; });
          if (pos.length === 1) {
            q = pos[0];
            rem = L[q].filter(function (c) { return P.room[c] !== vR; }).map(function (c) { return [q, c]; });
            emit(rem, { who: q, room: vR, victim: true, why: function () { return nm(V) + ' war ' + P.rooms[vR].wo + '. Jemand muss dort dabei gewesen sein, und dafür kommt nur noch ' + nm(q) + ' in Frage.'; } });
          }
        }
      }
    });
    /* 4: nur eine Person kann in dieser Zeile oder Spalte stehen */
    T.push(function (emit) {
      var L = lists();
      ['r', 'c'].forEach(function (ax) {
        var f = ax === 'r' ? row : col;
        for (var i = 0; i < N; i++) (function (i) {
          var who = [];
          for (var p = 0; p < N; p++) if (L[p].some(function (c) { return f(c) === i; })) who.push(p);
          if (who.length !== 1) return;
          var p1 = who[0], rem = L[p1].filter(function (c) { return f(c) !== i; }).map(function (c) { return [p1, c]; });
          emit(rem, { who: p1, line: [ax, i], why: function () { return 'In ' + lineTxt(ax, i) + ' muss jemand stehen. Alle ausser ' + nm(p1) + ' sind dort bereits ausgeschlossen.'; } });
        })(i);
      });
    });
    /* 5: Hinweise zwischen zwei Personen */
    T.push(function (emit) {
      pairs.forEach(function (cl) {
        [[cl.p, cl.q], [cl.q, cl.p]].forEach(function (d, rev) {
          var A = list(cand[d[0]]), B = list(cand[d[1]]);
          var rem = A.filter(function (a) {
            return !B.some(function (b) { return !clash(a, b) && (rev ? binaryOk(P, cl, b, a) : binaryOk(P, cl, a, b)); });
          }).map(function (c) { return [d[0], c]; });
          emit(rem, { who: d[0], other: d[1], clues: [cl], why: function () {
            return '«' + clueText(P, cl) + '» ' + (B.length === 1 ? nm(d[1]) + ' steht auf ' + cellName(P, B[0]) + '. Für ' + nm(d[0]) + ' fallen damit alle Felder weg, die nicht dazu passen.'
              : 'Vergleiche das mit den Feldern, die für ' + nm(d[1]) + ' noch möglich sind: Einige Felder von ' + nm(d[0]) + ' gehen damit nicht mehr auf.');
          } });
        });
      });
    });
    /* 6: alle Möglichkeiten einer Person liegen in einer Linie */
    T.push(function (emit) {
      var L = lists();
      L.forEach(function (l, p) {
        if (l.length < 2) return;
        ['r', 'c'].forEach(function (ax) {
          var f = ax === 'r' ? row : col, i = f(l[0]);
          if (!l.every(function (c) { return f(c) === i; })) return;
          var rem = [];
          L.forEach(function (m, q) { if (q !== p) m.forEach(function (c) { if (f(c) === i) rem.push([q, c]); }); });
          emit(rem, { who: p, line: [ax, i], why: function () { return nm(p) + ' steht sicher in ' + lineTxt(ax, i) + ', auch wenn das genaue Feld noch offen ist. Alle anderen fallen in dieser ' + (ax === 'r' ? 'Zeile' : 'Spalte') + ' weg.'; } });
        });
      });
    });
    /* 7: ein Feld würde einer anderen Person jeden Platz nehmen */
    T.push(function (emit) {
      var L = lists();
      for (var q = 0; q < N; q++) if (L[q].length > 1 && L[q].length <= 2 * N) (function (q) {
        for (var p = 0; p < N; p++) if (p !== q && L[p].length > 1) (function (p) {
          var rem = L[p].filter(function (a) { return L[q].every(function (b) { return clash(a, b); }); }).map(function (c) { return [p, c]; });
          emit(rem, { who: p, other: q, why: function () { return 'Stünde ' + nm(p) + ' auf ' + rem.map(function (x) { return cellName(P, x[1]); }).join(' oder ') + ', wären alle übrigen Felder von ' + nm(q) + ' blockiert. Das geht nicht.'; } });
        })(p);
      })(q);
    });
    /* 8: Gruppen von Personen und Linien */
    T.push(function (emit) {
      var L = lists();
      ['r', 'c'].forEach(function (ax) {
        var f = ax === 'r' ? row : col, open = [], mask = [];
        for (var p = 0; p < N; p++) { mask[p] = 0; L[p].forEach(function (c) { mask[p] |= 1 << f(c); }); if (L[p].length > 1) open.push(p); }
        function bits(m) { var l = []; for (var i = 0; i < N; i++) if (m & (1 << i)) l.push(i); return l; }
        function test(g) {
          var m = 0; g.forEach(function (p) { m |= mask[p]; });
          var b = bits(m); if (b.length !== g.length) return;
          var rem = [];
          L.forEach(function (l, q) { if (g.indexOf(q) < 0) l.forEach(function (c) { if (m & (1 << f(c))) rem.push([q, c]); }); });
          emit(rem, { who: rem.length ? rem[0][0] : g[0], group: g, why: function () { return names(g) + ' passen nur noch in ' + b.map(function (i) { return lineTxt(ax, i); }).join(' und ') + '. Diese ' + (ax === 'r' ? 'Zeilen' : 'Spalten') + ' sind damit vergeben, alle anderen fallen dort weg.'; } });
        }
        for (var i = 0; i < open.length; i++) for (var j = i + 1; j < open.length; j++) {
          test([open[i], open[j]]);
          for (var k = j + 1; k < open.length; k++) test([open[i], open[j], open[k]]);
        }
      });
    });
    return T;
  }

  function solveLogic(P, clues, tech) {
    var cand = freshCand(P), T = makeLogic(P, clues, cand), max = 0, changed = false, steps = 0;
    function apply(rem) {
      if (!rem.length) return;
      for (var i = 0; i < rem.length; i++) cand[rem[i][0]][rem[i][1]] = 0;
      changed = true; steps++;
    }
    /* Techniken rechnen mit Momentaufnahmen. Entfernte Kandidaten waren falsch, das bleibt gültig. */
    for (var t = 0; t < tech && t < T.length;) {
      changed = false; T[t](apply);
      if (changed) { if (t > max) max = t; t = 0; } else t++;
    }
    var left = 0, dead = false;
    cand.forEach(function (a) { var n = 0; for (var c = 0; c < a.length; c++) n += a[c]; if (!n) dead = true; left += n - 1; });
    return { solved: left === 0 && !dead, dead: dead, left: left, cand: cand, tech: max + 1, steps: steps };
  }

  /* Nächster Schritt für die Tipp-Funktion */
  function nextStep(P, cand) {
    var T = makeLogic(P, P.clues, cand);
    for (var t = 0; t < T.length; t++) {
      var all = [];
      T[t](function (rem, info) { if (rem.length) { info.rem = rem; all.push(info); } });
      if (!all.length) continue;
      all.forEach(function (s) {
        var gone = {}, who = [];
        s.rem.forEach(function (x) { gone[x[0] + ':' + x[1]] = 1; if (who.indexOf(x[0]) < 0) who.push(x[0]); });
        s.after = who.map(function (p) { return { p: p, left: list(cand[p]).filter(function (c) { return !gone[p + ':' + c]; }) }; });
        s.after.sort(function (a, b) { return a.left.length - b.left.length; });
        s.min = s.after[0].left.length;
      });
      all.sort(function (a, b) { return a.min - b.min; });
      var s = all[0], end = '';
      s.after.filter(function (a) { return a.left.length === 1; }).forEach(function (a) { end += ' Damit bleibt für ' + P.people[a.p].n + ' nur noch ' + cellName(P, a.left[0]) + '.'; });
      if (!end && s.min <= 5) end = ' Für ' + P.people[s.after[0].p].n + ' bleiben ' + s.after[0].left.map(function (c) { return cellName(P, c); }).join(', ') + '.';
      s.text = s.why() + end;
      s.tech = t + 1;
      return s;
    }
    return null;
  }

  /* ---------- Schritt 1: Räume und Objekte ---------- */
  function makeRooms(rng, N, target) {
    for (;;) {
      var leaves = [{ r: 0, c: 0, h: N, w: N }], goal = target + (N > 4 ? 1 + rng.int(2) : 0), guard = 0;
      while (leaves.length < goal && guard++ < 200) {
        var tot = 0; leaves.forEach(function (l) { tot += l.h * l.w * l.h * l.w; });
        var x = rng() * tot, i = 0;
        while (i < leaves.length - 1 && (x -= Math.pow(leaves[i].h * leaves[i].w, 2)) > 0) i++;
        var l = leaves[i], vert = l.w > l.h ? rng() < 0.75 : rng() < 0.25, k;
        if (vert) {
          if (l.w < 4) continue;
          k = 2 + rng.int(l.w - 3);
          if (l.h * k < 3 || l.h * (l.w - k) < 3) continue;
          leaves.splice(i, 1, { r: l.r, c: l.c, h: l.h, w: k }, { r: l.r, c: l.c + k, h: l.h, w: l.w - k });
        } else {
          if (l.h < 2) continue;
          k = 1 + rng.int(l.h - 1);
          if (l.w * k < 3 || l.w * (l.h - k) < 3) continue;
          leaves.splice(i, 1, { r: l.r, c: l.c, h: k, w: l.w }, { r: l.r + k, c: l.c, h: l.h - k, w: l.w });
        }
      }
      if (leaves.length < goal) continue;
      var room = new Array(N * N);
      leaves.forEach(function (l, i) { for (var r = 0; r < l.h; r++) for (var c = 0; c < l.w; c++) room[(l.r + r) * N + l.c + c] = i; });
      /* Nachbarräume verschmelzen: ergibt L- und T-Formen */
      var n = leaves.length, size = leaves.map(function (l) { return l.h * l.w; }), maxA = Math.ceil(N * N / target * 1.75);
      var ok = true;
      while (n > target) {
        var opts = [];
        for (var a = 0; a < N * N; a++) {
          if (a % N < N - 1 && room[a] !== room[a + 1]) opts.push([room[a], room[a + 1]]);
          if (a + N < N * N && room[a] !== room[a + N]) opts.push([room[a], room[a + N]]);
        }
        opts = opts.filter(function (o) { return size[o[0]] + size[o[1]] <= maxA; });
        if (!opts.length) { ok = false; break; }
        var o = rng.pick(opts);
        size[o[0]] += size[o[1]]; size[o[1]] = 0; n--;
        for (a = 0; a < N * N; a++) if (room[a] === o[1]) room[a] = o[0];
      }
      if (!ok) continue;
      var map = {}, id = 0;
      return { room: room.map(function (x) { if (map[x] === undefined) map[x] = id++; return map[x]; }), n: id };
    }
  }
  function placeObjects(rng, P) {
    var N = P.N, obj = new Array(N * N).fill(null);
    P.rooms.forEach(function (R, ri) {
      var cells = [];
      for (var c = 0; c < N * N; c++) if (P.room[c] === ri) cells.push(c);
      rng.shuffle(cells);
      var hard = R.o.filter(function (o) { return !OBJ[o].walk; }), soft = R.o.filter(function (o) { return OBJ[o].walk; });
      var nh = Math.min(cells.length - 2, Math.floor(cells.length * 0.24 + rng() * 0.9)), ns = Math.floor(cells.length * 0.2 + rng());
      nh = Math.max(cells.length > 3 ? 1 : 0, nh);
      var tables = [];
      for (var i = 0; i < nh; i++) { c = cells.pop(); obj[c] = rng.pick(hard); if (obj[c] === 'tisch') tables.push(c); }
      for (i = 0; i < ns && cells.length > 1; i++) {
        var o = rng.pick(soft), at = cells.length - 1;
        if (o === 'stuhl') for (var j = 0; j < cells.length; j++) if (near(P, cells[j]).some(function (n) { return tables.indexOf(n) >= 0; })) { at = j; break; }
        obj[cells[at]] = o; cells.splice(at, 1);
      }
    });
    return obj;
  }

  /* ---------- Schritt 2: gültige Lösung ---------- */
  function makeSolution(rng, P) {
    var N = P.N;
    for (var tries = 0; tries < 60; tries++) {
      var cols = 0, cells = [], order;
      var go = function (r) {
        if (r === N) return true;
        var ks = []; for (var k = 0; k < N; k++) if (!(cols & (1 << k)) && walkable(P, r * N + k)) ks.push(k);
        rng.shuffle(ks);
        for (var i = 0; i < ks.length; i++) { cols |= 1 << ks[i]; cells[r] = r * N + ks[i]; if (go(r + 1)) return true; cols &= ~(1 << ks[i]); }
        return false;
      };
      if (!go(0)) return null;
      var cnt = new Array(P.rooms.length).fill(0);
      cells.forEach(function (c) { cnt[P.room[c]]++; });
      var duo = []; cnt.forEach(function (n, i) { if (n === 2) duo.push(i); });
      if (!duo.length) continue;
      var R = rng.pick(duo), v = rng.pick(cells.filter(function (c) { return P.room[c] === R; }));
      order = rng.shuffle(cells.filter(function (c) { return c !== v; }));
      order.push(v);
      return order;
    }
    return null;
  }

  /* ---------- Schritt 3: wahre Hinweise ---------- */
  function truePool(P, sol, p) {
    var N = P.N, V = N - 1, c = sol[p], r = (c / N) | 0, k = c % N, pool = {}, i, q;
    function add(key, cl) { cl.p = p; if (clueTrue(P, cl, sol)) (pool[key] = pool[key] || []).push(cl); }
    var present = {}; P.obj.forEach(function (o) { if (o) present[o] = (present[o] || 0) + 1; });
    P.rooms.forEach(function (_, i) { add('room', { t: 'room', r: i }); add('notRoom', { t: 'notRoom', r: i }); });
    Object.keys(OBJ).forEach(function (o) {
      if (!present[o]) return;
      add('near', { t: 'near', o: o });
      if (present[o] > 1) add('notNear', { t: 'notNear', o: o });
      if (OBJ[o].walk) add('on', { t: 'on', o: o });
    });
    add('line', { t: 'row', i: r }); add('line', { t: 'col', i: k });
    add('edge', { t: 'edge' }); add('notEdge', { t: 'notEdge' });
    add('alone', { t: 'alone' }); add('notAlone', { t: 'notAlone' });
    for (q = 0; q < N; q++) if (q !== p) {
      var dr = ((sol[q] / N) | 0) - r, dc = sol[q] % N - k;
      [['r', dr], ['c', dc]].forEach(function (d) {
        if (Math.abs(d[1]) <= 2) add('dir', { t: 'dir', q: q, ax: d[0], k: d[1] });
        else add('dirL', { t: 'dirL', q: q, ax: d[0], k: d[1] > 0 ? 1 : -1 });
      });
      if (q !== V) { add('same', { t: 'same', q: q }); add('notSame', { t: 'notSame', q: q }); }
    }
    return pool;
  }
  var WEIGHT = {
    leicht: { room: 5, near: 4, on: 4, line: 4, edge: 1, dir: 2, alone: 2, notRoom: 1 },
    mittel: { room: 2, near: 3, on: 2, line: 1.5, edge: 1, dir: 3, dirL: 1, alone: 2, same: 1.5, notSame: 1, notRoom: 2, notNear: 1.5, notAlone: 1, notEdge: 1 },
    schwer: { room: 0.5, near: 1.2, on: 0.8, line: 0.5, edge: 0.4, dir: 5, dirL: 2, alone: 2.5, same: 2.5, notSame: 1.5, notRoom: 3, notNear: 2, notAlone: 1.5, notEdge: 1.5 }
  };
  function draw(rng, pool, w) {
    var ks = Object.keys(pool), tot = 0;
    ks.forEach(function (k) { tot += w[k] || 0; });
    var x = rng() * tot;
    for (var i = 0; i < ks.length; i++) { x -= w[ks[i]] || 0; if (x < 0 && w[ks[i]]) return rng.pick(pool[ks[i]]); }
    return null;
  }
  function sameClue(a, b) { return a.t === b.t && a.p === b.p && a.q === b.q && a.r === b.r && a.o === b.o && a.i === b.i && a.ax === b.ax && a.k === b.k; }
  /* Zwei Hinweise derselben Person sollen sich nicht doppeln */
  function clashClue(a, b) {
    if (sameClue(a, b) || a.t === b.t && UNARY[a.t] && a.t !== 'notRoom' && a.t !== 'notNear') return true;
    if (a.q !== undefined && a.q === b.q && a.t.slice(0, 3) === b.t.slice(0, 3) && a.ax === b.ax) return true;
    var s = [a.t, b.t].sort().join();
    return s === 'notRoom,room' || s === 'alone,notSame' || s === 'notAlone,same' || s === 'near,notNear' && a.o === b.o;
  }
  /* Gewünschte Mischung je Schwierigkeit */
  function mixOk(diff, clues) {
    var kinds = {}, dir = 0;
    clues.forEach(function (cl) { kinds[kind(cl)] = (kinds[kind(cl)] || 0) + 1; if (isDirect(cl)) dir++; });
    var nk = Object.keys(kinds).length, share = dir / clues.length;
    if (diff === 'leicht') return share >= 0.6 && nk >= 3;
    if (diff === 'mittel') return share >= 0.25 && share <= 0.65 && nk >= 4;
    return share <= 0.35 && nk >= 4 && kinds.Richtung && kinds.Negativ && kinds.Beziehung;
  }

  function meta(seed) {
    var rng = Rng(seed + '|akte'), t = rng.pick(THEME_KEYS);
    return { theme: t, story: rng.int(4), motive: rng.int(2), nr: 1000 + rng.int(9000) };
  }

  /* ---------- Generator: liefert nach jedem kleinen Schritt die Kontrolle zurück ---------- */
  function* generate(seed, diff) {
    var L = LEVELS[diff], N = L.N, W = WEIGHT[diff], rng = Rng(seed + '|' + diff), m = meta(seed), th = THEMES[m.theme];
    var folk = Rng(seed + '|figuren').shuffle(PEOPLE.slice()).slice(0, N);
    var stats = { layouts: 0, trials: 0 };
    for (;;) {
      stats.layouts++;
      var P = { v: 1, seed: seed, diff: diff, N: N, theme: m.theme, story: m.story, motive: m.motive, nr: m.nr, people: folk };
      var rm = makeRooms(rng, N, L.rooms[0] + rng.int(L.rooms[1] - L.rooms[0] + 1));
      P.room = rm.room;
      P.rooms = rng.shuffle(th.rooms.slice()).slice(0, rm.n);
      P.obj = placeObjects(rng, P);
      var sol = makeSolution(rng, P);
      yield stats;
      if (!sol) continue;
      var pools = [], p;
      for (p = 0; p < N - 1; p++) pools.push(truePool(P, sol, p));
      /* zwei Hinweise pro verdächtige Person ziehen */
      var clues = [];
      for (p = 0; p < N - 1; p++) for (var j = 0; j < 2; j++) {
        for (var g = 0; g < 40; g++) {
          var cl = draw(rng, pools[p], W);
          if (cl && !clues.some(function (o) { return o.p === p && clashClue(o, cl); })) { clues.push(cl); break; }
        }
      }
      /* schrittweise verbessern, bis der Fall ohne Raten aufgeht */
      var res = solveLogic(P, clues, L.tech), stale = 0;
      while (!res.solved && stale < 60) {
        stats.trials++;
        var i = rng.int(clues.length), alt = draw(rng, pools[clues[i].p], W);
        if (alt && !clues.some(function (o, k) { return k !== i && o.p === alt.p && clashClue(o, alt); })) {
          var next = clues.slice(); next[i] = alt;
          var r2 = solveLogic(P, next, L.tech);
          if (r2.left <= res.left) { if (r2.left < res.left) stale = 0; else stale++; clues = next; res = r2; } else stale++;
        } else stale++;
        if (stats.trials % 4 === 0) yield stats;
      }
      if (!res.solved) continue;
      /* Schritt 4: unabhängig mit Backtracking zählen */
      if (countSolutions(P, clues, 2) !== 1) continue;
      yield stats;
      /* Schritt 5: überflüssige Hinweise entfernen */
      var order = rng.shuffle(clues.slice());
      if (diff === 'schwer') order.sort(function (a, b) { return isDirect(b) - isDirect(a); });
      if (diff === 'leicht') order.sort(function (a, b) { return isDirect(a) - isDirect(b); });
      for (i = 0; i < order.length; i++) {
        var o1 = order[i];
        if (clues.filter(function (c) { return c.p === o1.p; }).length < 2) continue;
        var less = clues.filter(function (c) { return c !== o1; });
        if (countSolutions(P, less, 2) === 1 && solveLogic(P, less, L.tech).solved) clues = less;
        yield stats;
      }
      if (!mixOk(diff, clues)) continue;
      clues.sort(function (a, b) { return a.p - b.p || isDirect(b) - isDirect(a); });
      /* Schlusskontrolle */
      var fin = solveLogic(P, clues, L.tech), found = [];
      if (countSolutions(P, clues, 5, found) !== 1 || !fin.solved || found[0].join() !== sol.join()) continue;
      P.clues = clues; P.sol = sol; P.tech = fin.tech;
      P.killer = killerOf(P);
      delete P._near;
      P.stats = { layouts: stats.layouts, trials: stats.trials };
      return P;
    }
  }
  function killerOf(P) {
    var V = P.N - 1, R = P.room[P.sol[V]], k = [];
    for (var q = 0; q < V; q++) if (P.room[P.sol[q]] === R) k.push(q);
    return k.length === 1 ? k[0] : -1;
  }
  function make(seed, diff) { var g = generate(seed, diff), x; do x = g.next(); while (!x.done); return x.value; }

  /* ---------- Übungsfall 4×4 ---------- */
  function tutorial() {
    var T = THEMES.berghotel.rooms, by = function (id) { return PEOPLE.filter(function (p) { return p.id === id; })[0]; };
    var P = { v: 1, seed: 'tutorial', diff: 'tutorial', N: 4, theme: 'berghotel', story: 0, motive: 0, nr: 1,
      people: [by('H'), by('A'), by('R'), by('W')],
      room: [0, 0, 1, 1, 0, 0, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2],
      rooms: [T[0], T[1], T[6]],
      obj: ['regal', null, 'pflanze', null, null, 'tisch', null, 'stuhl', null, 'regal', 'teppich', 'tv', 'bett', null, null, 'pflanze'],
      clues: [{ t: 'on', o: 'stuhl', p: 0 }, { t: 'room', r: 0, p: 1 }, { t: 'col', i: 0, p: 2 }, { t: 'dir', q: 3, ax: 'r', k: -1, p: 2 }],
      sol: [7, 1, 12, 10] };
    P.killer = killerOf(P);
    return P;
  }

  return { hash: hash, Rng: Rng, OBJ: OBJ, THEMES: THEMES, PEOPLE: PEOPLE, LEVELS: LEVELS, near: near, walkable: walkable, cellName: cellName,
    clueTrue: clueTrue, clueText: clueText, kind: kind, isDirect: isDirect, countSolutions: countSolutions, solveLogic: solveLogic, nextStep: nextStep,
    freshCand: freshCand, list: list, generate: generate, make: make, meta: meta, tutorial: tutorial, killerOf: killerOf };
})();
