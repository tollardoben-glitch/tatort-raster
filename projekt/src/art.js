/* ============================================================
   Grafiken: Porträts, Objekte, Grundriss, Szenen. Alles eigene SVGs.
   ============================================================ */
var INK = '#1d1a22', PAPER = '#efe3c8', RED = '#b3202a', LAMP = '#f2c14e';
/* Farben für Verdächtige, bewusst ohne Rot */
var TINTS = ['#2f5d8a', '#c98a1b', '#3f7a4f', '#6d4a94', '#1f7f86', '#8a5a34', '#5b6470', '#a8a02c'];

/* ---------- Porträts ---------- */
var LOOK = {
  A: { skin: 1, hair: 'wave', hc: '#d9b15c', wear: 'pearls', w: 17, jaw: 'oval', extra: 'mole' },
  B: { skin: 2, hair: 'flatcap', hc: '#3a2c25', wear: 'scarf', w: 20, jaw: 'square', face: 'walrus' },
  C: { skin: 4, hair: 'cloche', hc: '#1b1720', wear: 'fur', w: 17, jaw: 'oval', extra: 'earring' },
  D: { skin: 0, hair: 'bun', hc: '#b9b4ae', wear: 'collar', w: 17, jaw: 'oval', eye: 'round', old: 1 },
  E: { skin: 2, hair: 'long', hc: '#241a1c', wear: 'turtle', w: 17, jaw: 'oval', extra: 'earring' },
  F: { skin: 2, hair: 'slick', hc: '#17141b', wear: 'bow', w: 18, jaw: 'square', face: 'pencil' },
  G: { skin: 1, hair: 'bob', hc: '#8c4a22', wear: 'collar', w: 18, jaw: 'oval' },
  H: { skin: 1, hair: 'bald', hc: '#8b857d', wear: 'suit', w: 20, jaw: 'square', face: 'beard', old: 1 },
  I: { skin: 2, hair: 'braid', hc: '#4a2f1f', wear: 'apron', w: 17, jaw: 'oval' },
  J: { skin: 0, hair: 'pixie', hc: '#cfc8bd', wear: 'turtle', w: 17, jaw: 'square', eye: 'cat' },
  K: { skin: 1, hair: 'fedora', hc: '#4c3a2c', wear: 'trench', w: 18, jaw: 'square', face: 'stubble' },
  L: { skin: 0, hair: 'side', hc: '#d8d4cc', wear: 'bow', w: 18, jaw: 'oval', face: 'handlebar', eye: 'mono', old: 1 },
  M: { skin: 3, hair: 'curly', hc: '#2a1d1b', wear: 'open', w: 18, jaw: 'oval', eye: 'round' },
  N: { skin: 0, hair: 'quiff', hc: '#d6a13f', wear: 'suit', w: 18, jaw: 'square' },
  O: { skin: 0, hair: 'updo', hc: '#2a2430', wear: 'fur', w: 17, jaw: 'oval', extra: 'mole', old: 1 },
  P: { skin: 1, hair: 'beret', hc: '#5d3c25', wear: 'scarf', w: 17, jaw: 'oval', face: 'goatee' },
  Q: { skin: 4, hair: 'short', hc: '#17131a', wear: 'suit', w: 19, jaw: 'square', eye: 'square' },
  R: { skin: 1, hair: 'afro', hc: '#a4522a', wear: 'pearls', w: 18, jaw: 'oval' },
  S: { skin: 3, hair: 'side', hc: '#17141b', wear: 'turtle', w: 18, jaw: 'square', face: 'beard' },
  T: { skin: 4, hair: 'updo', hc: '#1c161c', wear: 'pearls', w: 18, jaw: 'oval', eye: 'cat' },
  U: { skin: 1, hair: 'cap', hc: '#6b5138', wear: 'uniform', w: 20, jaw: 'square', face: 'walrus' },
  V: { skin: 2, hair: 'bob', hc: '#17141b', wear: 'fur', w: 17, jaw: 'oval', extra: 'band' },
  W: { skin: 0, hair: 'bald', hc: '#cfc9c0', wear: 'bow', w: 19, jaw: 'oval', eye: 'round', old: 1 },
  X: { skin: 1, hair: 'bowler', hc: '#2d2320', wear: 'suit', w: 19, jaw: 'oval', face: 'handlebar' },
  Y: { skin: 2, hair: 'long', hc: '#6a4a30', wear: 'open', w: 18, jaw: 'square', face: 'stubble' },
  Z: { skin: 3, hair: 'bald', hc: '#1b171d', wear: 'turtle', w: 19, jaw: 'square', face: 'goatee', extra: 'earring' }
};
var SKIN = [['#f3d9bd', '#d4a883'], ['#ecc6a0', '#c4926a'], ['#d9a679', '#aa7349'], ['#b57c52', '#83522f'], ['#7f5238', '#553220']];

function portrait(id, tint, o) {
  o = o || {};
  var L = LOOK[id], sk = SKIN[L.skin], h = L.hc, w = L.w, yb = L.jaw === 'square' ? 69 : 70, s = '';
  function P(d, f, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '" ' + (x || '') + '/>'; }
  function S(d, c, sw, x) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round" ' + (x || '') + '/>'; }
  function E(x, y, rx, ry, f, e) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" ' + (e || '') + '/>'; }
  function half(d) {
    var a = 50 + d * w, m = L.jaw === 'square';
    return 'C' + (50 + d * w * 0.75) + ' 21 ' + a + ' 29 ' + a + ' 43 C' + a + ' ' + (m ? 58 : 55) + ' ' + (50 + d * w * (m ? 0.78 : 0.6)) + ' ' + yb + ' ' + (50 + d * w * (m ? 0.34 : 0.12)) + ' ' + yb + ' L50 ' + yb;
  }
  /* Hintergrund: Lampenlicht durch Jalousien */
  s += '<g><rect width="100" height="100" fill="' + tint + '"/>';
  s += '<path d="M0 0H100V100H0Z" fill="#fff3d0" opacity=".16"/>';
  for (var i = 0; i < 6; i++) s += '<path d="M-10 ' + (4 + i * 17) + 'L110 ' + (-14 + i * 17) + 'v8L-10 ' + (12 + i * 17) + 'Z" fill="#fff3d0" opacity=".2"/>';
  s += '<path d="M60 100 C62 60 74 20 100 0V100Z" fill="' + INK + '" opacity=".28"/></g><g class="fig">';
  /* Haare hinten */
  var back = {
    wave: 'M27 40C25 15 42 9 53 10C67 11 77 22 75 42C74 56 81 66 76 80C70 87 62 83 60 76H38C34 85 25 84 23 76C21 64 29 56 27 40Z',
    long: 'M28 40C26 16 42 11 50 11C60 11 74 16 72 40C72 56 77 70 74 84C68 88 63 86 61 80H39C37 86 32 88 26 84C23 70 28 56 28 40Z',
    bob: 'M28 42C25 17 42 11 50 11C60 11 75 17 72 42L75 61C70 67 64 66 62 60H38C36 66 30 67 25 61Z',
    bun: 'M30 42C27 22 40 15 50 15C60 15 73 22 70 42L66 56H34Z',
    updo: 'M29 44C20 30 28 6 48 7C68 2 82 22 71 44L66 56H34Z',
    braid: 'M30 42C27 20 40 14 50 14C60 14 73 20 70 42L67 58H33Z',
    cloche: 'M31 44L29 58C32 62 37 61 38 56H62C63 61 68 62 71 58L69 44Z',
    pixie: 'M30 42C28 20 40 13 50 13C61 13 73 20 70 42L67 52H33Z'
  }[L.hair];
  if (back) s += P(back, h);
  if (L.hair === 'bun') s += E(50, 11, 10, 8.5, h) + S('M43 9C47 5 54 5 57 9M44 13C48 10 53 10 56 13', '#fff', 1, 'opacity=".25"');
  if (L.hair === 'afro') { [[50, 17, 15], [35, 22, 12], [65, 22, 12], [28, 36, 12], [72, 36, 12], [28, 52, 11], [72, 52, 11], [33, 63, 8], [67, 63, 8]].forEach(function (c) { s += E(c[0], c[1], c[2], c[2], h); }); }
  /* Hals und Kleidung */
  var body = 'M6 101C8 83 26 77 41 74H59C74 77 92 83 94 101Z';
  s += P('M41 60H59V78C56 84 44 84 41 78Z', sk[1]);
  if (L.wear === 'pearls') {
    s += P('M6 101C9 86 24 81 34 79C38 90 62 90 66 79C76 81 91 86 94 101Z', '#2b2733') + P('M20 82C26 80 30 79 36 78C40 88 60 88 64 78C70 79 74 80 80 82L70 101H30Z', sk[0], 'opacity="0"') + P('M35 78C40 91 60 91 65 78L59 74H41Z', sk[0]);
    for (i = 0; i < 9; i++) { var a = Math.PI * (0.08 + 0.84 * i / 8); s += '<circle cx="' + (50 - Math.cos(a) * 12.5).toFixed(1) + '" cy="' + (74 + Math.sin(a) * 9.5).toFixed(1) + '" r="2.1" fill="#fbf4e2" stroke="' + INK + '" stroke-width=".5"/>'; }
  } else if (L.wear === 'fur') {
    s += P(body, '#2b2733') + P('M41 74L50 88L59 74L56 72H44Z', sk[0]);
    s += P('M8 96C12 80 30 72 38 71C44 78 48 88 50 98C52 88 56 78 62 71C70 72 88 80 92 96C80 86 66 92 50 101C34 92 20 86 8 96Z', '#c7b295') + S('M18 86l3 4M27 80l3 5M36 77l3 6M64 77l-3 6M73 80l-3 5M82 86l-3 4', '#7a6850', 1.6);
  } else if (L.wear === 'turtle') {
    s += P(body, tint) + P(body, INK, 'opacity=".35"') + P('M38 69C44 73 56 73 62 69L63 80C56 85 44 85 37 80Z', tint) + P('M38 69C44 73 56 73 62 69L63 80C56 85 44 85 37 80Z', INK, 'opacity=".18"') + S('M39 74C45 78 55 78 61 74', INK, 1, 'opacity=".4"');
  } else if (L.wear === 'scarf') {
    s += P(body, '#3b3640') + P('M34 72C42 78 58 78 66 72L69 82C58 90 42 90 31 82Z', tint) + P('M54 84L66 82L70 101H56Z', tint) + S('M36 78C44 83 56 83 65 78M58 90l9-2M59 95l9-2', '#fff3d0', 1.6, 'opacity=".55"');
  } else if (L.wear === 'trench') {
    s += P(body, '#a58a5f') + P('M44 76L50 88L56 76L50 74Z', '#f4ead2') + P('M48 80h4l2 21h-8Z', INK) + P('M41 69L28 74L36 92L49 84Z', '#8d744b') + P('M59 69L72 74L64 92L51 84Z', '#77603c') + S('M28 74L36 92L49 84M72 74L64 92L51 84', INK, 1.2);
  } else if (L.wear === 'apron') {
    s += P(body, '#e9dec5') + P('M34 78L38 101H62L66 78L58 80C54 86 46 86 42 80Z', tint) + S('M34 78C40 72 42 74 42 74M66 78C60 72 58 74 58 74', tint, 3);
  } else if (L.wear === 'collar') {
    s += P(body, tint) + P(body, INK, 'opacity=".45"') + P('M41 73L30 80L42 89L50 80L58 89L70 80L59 73L50 79Z', '#f6ecd6', 'stroke="' + INK + '" stroke-width="1"') + '<circle cx="50" cy="83" r="2.6" fill="' + LAMP + '" stroke="' + INK + '" stroke-width=".8"/>';
  } else if (L.wear === 'uniform') {
    s += P(body, '#27364f') + P('M40 72L36 82L50 84L64 82L60 72L50 78Z', '#1a2538') + S('M50 84V101', LAMP, 1.5) + E(45, 92, 1.8, 1.8, LAMP) + E(55, 92, 1.8, 1.8, LAMP) + P('M10 90L26 82L30 86L13 95Z', LAMP) + P('M90 90L74 82L70 86L87 95Z', LAMP);
  } else {
    s += P(body, '#2a2630') + P('M41 73L50 97L59 73L50 78Z', '#f4ead2');
    if (L.wear === 'suit') s += P('M47.5 79H52.5L51.5 84L54 97L50 101L46 97L48.500 84Z', tint);
    if (L.wear === 'bow') s += P('M50 81L40 76V87ZM50 81L60 76V87Z', tint, 'stroke="' + INK + '" stroke-width="1"') + E(50, 81.500, 2.4, 2.8, INK);
    if (L.wear === 'open') s += P('M43 74L50 92L57 74Z', sk[1]) + P('M41 72L36 80L48 92L50 88L43 75ZM59 72L64 80L52 92L50 88L57 75Z', tint, 'stroke="' + INK + '" stroke-width=".8"');
    s += P('M40 73L26 79L31 86L28 88L48 101H50Z', '#3c3745') + P('M60 73L74 79L69 86L72 88L52 101H50Z', '#1a1720');
  }
  s += P('M42 66C46 72 54 72 58 66L59 73C54 79 46 79 41 73Z', INK, 'opacity=".28"');
  /* Kopf */
  s += E(50 - w, 46, 3.4, 5, sk[0]) + E(50 + w, 46, 3.4, 5, sk[1]);
  s += P('M50 21' + half(1) + 'V21Z', sk[0]) + P('M50 21' + half(-1) + 'V21Z', sk[0]);
  s += P('M50 21' + half(1) + 'C57 64 56 58 58 54L54.500 53L52 42C56 36 55 28 51 21Z', sk[1], 'opacity=".9"');
  /* Bart unter den Gesichtszügen */
  if (L.face === 'stubble') s += P('M' + (51 - w) + ' 52C40 58 42 56 50 56C58 56 60 58 ' + (49 + w) + ' 52C' + (49 + w) + ' 62 60 ' + yb + ' 54 ' + yb + 'H46C40 ' + yb + ' ' + (51 - w) + ' 62 ' + (51 - w) + ' 52Z', INK, 'opacity=".2"');
  if (L.face === 'beard') s += P('M' + (50 - w) + ' 44C' + (52 - w) + ' 54 40 55 43 55C47 53 53 53 57 55C60 55 ' + (48 + w) + ' 54 ' + (50 + w) + ' 44C' + (51 + w) + ' 62 62 77 50 78C38 77 ' + (49 - w) + ' 62 ' + (50 - w) + ' 44Z', h) + P('M50 78C62 77 ' + (51 + w) + ' 62 ' + (50 + w) + ' 44L56 57Z', INK, 'opacity=".25"');
  /* Augen, Brauen, Nase, Mund */
  var fem = (L.g || TR.PEOPLE.filter(function (p) { return p.id === id; })[0].g) === 'f';
  var br = '', lid = '';
  [-1, 1].forEach(function (d) {
    var x = 50 + d * 8.2;
    lid += E(x, 45, 5, 3.6, d > 0 ? sk[1] : sk[0]) + S('M' + (x - 4.4) + ' 45.500C' + (x - 2) + ' 47.800 ' + (x + 2) + ' 47.800 ' + (x + 4.4) + ' 45.500', INK, 1.5);
    s += P('M' + (x - 4.2) + ' 45.500C' + (x - 2) + ' 42 ' + (x + 2) + ' 42 ' + (x + 4.2) + ' 45C' + (x + 2) + ' 47.500 ' + (x - 2) + ' 47.500 ' + (x - 4.2) + ' 45.500Z', '#fffaf0');
    s += E(x + 0.6, 45, 2, 2.2, INK) + E(x - 0.1, 44.2, 0.7, 0.7, '#fff');
    s += S('M' + (x - 4.4) + ' 45.300C' + (x - 2) + ' 41.800 ' + (x + 2) + ' 41.800 ' + (x + 4.4) + ' 45', INK, fem ? 1.7 : 1.2);
    if (fem) s += S('M' + (x + d * 4.2) + ' 44.800l' + d * 2 + ' -1.800', INK, 1.3);
    br += S('M' + (x - d * 4.4) + ' ' + (L.wear === 'fur' ? 37 : 39.5) + 'C' + x + ' ' + (fem ? 35.5 : 36.8) + ' ' + (x + d * 3) + ' ' + (fem ? 36 : 37.2) + ' ' + (x + d * 5.6) + ' 39', L.old || h === '#d9b15c' ? '#7d6f62' : h, fem ? 1.5 : 2.6);
    if (L.old) s += S('M' + (x - 3) + ' 49.500C' + x + ' 51 ' + (x + 2) + ' 50.500 ' + (x + 3.5) + ' 49.500', sk[1], 1);
  });
  s += '<g class="lid" opacity="0">' + lid + '</g><g class="brow">' + br + '</g>';
  s += S('M51.500 44C52 48 53.500 51 54 53C53 55 50 55 48.500 54', L.skin > 2 ? '#3a2015' : '#7d4d31', 1.4);
  if (fem) s += P('M44.500 61C47 58.800 49 59.200 50 59.800C51 59.200 53 58.800 55.500 61C53 64.500 47 64.500 44.500 61Z', L.skin > 2 ? '#4a2330' : '#7a3f4f') + S('M44.500 61C48 61.800 52 61.800 55.500 61', INK, 0.8);
  else s += S('M44.500 61.500C48 ' + (L.face === 'beard' ? 63 : 62) + ' 52 62.500 56 60.500', INK, 1.5);
  if (L.face === 'pencil') s += S('M44 57.500C47 56 49 56.500 50 57.200C51 56.500 53 56 56 57.500', h, 1.5);
  if (L.face === 'walrus') s += P('M38 61C40 54 47 54 50 56C53 54 60 54 62 61C58 63 54 62 50 60C46 62 42 63 38 61Z', h);
  if (L.face === 'handlebar') s += P('M50 56.500C46 54.500 42 57 39 59C36 60 35 57 36 55C33 58 35 63 40 62C45 61 48 60 50 59C52 60 55 61 60 62C65 63 67 58 64 55C65 57 64 60 61 59C58 57 54 54.500 50 56.500Z', h);
  if (L.face === 'goatee') s += P('M44 64C47 66 53 66 56 64C57 71 53 76 50 77C47 76 43 71 44 64Z', h) + S('M44 57.500C47 56 53 56 56 57.500', h, 2);
  s += '<g class="mo" opacity="0">' + E(50, 61.6, 4.4, 3.4, '#35131c') + E(50, 63.2, 2.6, 1.3, '#9c5560') + '</g>';
  /* Haare vorn und Hüte */
  var front = {
    wave: 'M31 46C27 24 40 14 54 15C66 16 73 28 69 46C68 38 64 29 57 24C54 34 43 34 36 40C33 43 32 45 31 46Z',
    long: 'M31 46C28 24 40 14 50 14C60 14 72 24 69 46C67 34 60 26 51 22C41 26 33 34 31 46Z',
    bob: 'M31 46C28 23 40 14 50 14C60 14 72 23 69 46C68 40 67 36 66 33.500H34C33 36 32 40 31 46Z',
    bun: 'M31.500 44C29 24 40 17 50 17C60 17 71 24 68.500 44C66 33 60 27 50 24C40 27 34 33 31.500 44Z',
    updo: 'M31 44C24 28 32 10 48 11C66 7 77 26 69 44C67 34 62 29 55 27C47 31 36 30 31 44Z',
    braid: 'M31.500 44C29 22 40 15 50 15C60 15 71 22 68.500 44C67 35 63 29 58 26C48 31 36 31 31.500 44Z',
    pixie: 'M31 45C28 22 41 13 54 14C68 15 72 30 69 45L66 37C60 35 55 31 52 25C47 32 37 33 34 38Z',
    afro: 'M31 42C30 30 36 22 50 22C64 22 70 30 69 42C66 34 61 30 55 31C50 28 46 32 42 30C37 32 33 36 31 42Z',
    slick: 'M31.500 42C28 22 40 14 51 14C64 14 72 23 68.500 42C67 34 62 27 50 25C39 27 33 33 31.500 42Z',
    side: 'M31 43C27 24 36 14 49 14C65 11 73 25 69 43C68 36 66 32 63 30C53 31 45 28 40 23C38 30 33 35 31 43Z',
    quiff: 'M31.500 42C28 30 31 21 38 20C39 8 64 5 68 16C73 23 71 34 68.500 42C67 35 65 31 61 29C53 31 45 30 39 28C35 31 33 36 31.500 42Z',
    curly: 'M31 42C24 36 26 26 32 25C31 16 42 12 47 15C53 9 65 12 66 20C75 22 75 36 69 42C68 36 66 33 62 33C58 35 55 30 50 32C45 34 42 30 38 32C34 34 32 38 31 42Z',
    short: 'M31 41C29 23 40 17 50 17C60 17 71 23 69 41L66 34C64 29 58 27 50 27C42 27 36 29 34 34Z',
    bald: 'M' + (50 - w) + ' 48C' + (47 - w) + ' 40 ' + (48 - w) + ' 33 ' + (52 - w) + ' 31C' + (53 - w) + ' 36 ' + (51 - w) + ' 42 ' + (52 - w) + ' 47ZM' + (50 + w) + ' 48C' + (53 + w) + ' 40 ' + (52 + w) + ' 33 ' + (48 + w) + ' 31C' + (47 + w) + ' 36 ' + (49 + w) + ' 42 ' + (48 + w) + ' 47Z'
  }[L.hair];
  if (front) s += P(front, h) + (L.hair !== 'bald' ? P(front, INK, 'opacity=".12"') : '');
  if (/wave|long|updo|slick|quiff|side|bun|bob|braid/.test(L.hair)) s += S({ wave: 'M36 27C41 20 50 18 56 21M29 56C27 64 25 70 27 77M72 56C75 64 78 70 74 77', long: 'M37 27C41 21 46 18 50 18M29 56C27 66 27 74 29 81', updo: 'M34 24C38 15 48 13 56 15M38 28C46 20 58 18 64 24', slick: 'M37 25C42 19 52 17 60 20M40 27C46 23 54 22 62 26', quiff: 'M42 21C46 12 58 9 64 15M46 25C52 17 60 16 66 20', side: 'M42 22C50 17 60 17 66 24M46 25C54 23 60 23 66 29', bun: 'M37 27C41 21 47 19 50 19', bob: 'M36 25C40 19 48 17 54 17', braid: 'M37 26C42 19 50 17 56 19' }[L.hair], '#fff', 1.5, 'opacity=".28"');
  if (L.hair === 'bald') s += E(43, 28, 5, 2.6, '#fff', 'opacity=".35" transform="rotate(-24 43 28)"');
  if (L.hair === 'braid') [[69, 60, 5], [71, 68, 5], [71.5, 76, 4.6], [71, 84, 4]].forEach(function (c) { s += E(c[0], c[1], c[2], c[2] + 0.6, h, 'stroke="' + INK + '" stroke-width=".8"'); });
  function side() { s += P('M' + (50 - w) + ' 47L' + (49 - w) + ' 30H' + (54 - w) + 'L' + (52.5 - w) + ' 42ZM' + (50 + w) + ' 47L' + (51 + w) + ' 30H' + (46 + w) + 'L' + (47.5 + w) + ' 42Z', h); }
  if (L.hair === 'fedora') { side(); s += P('M33 28C33 12 38 7 44 9C48 11 52 11 56 9C62 7 67 12 67 28Z', '#5c5048') + P('M56 9C62 7 67 12 67 28H55Z', INK, 'opacity=".3"') + P('M32.500 23H67.500V30H32.500Z', INK) + P('M18 33C28 25 72 25 82 31C76 38 62 34 50 34C38 34 26 40 18 33Z', '#6d6056') + P('M30 35C38 33 62 33 70 34L68 41C60 37 40 37 32 41Z', INK, 'opacity=".32"'); }
  if (L.hair === 'bowler') { side(); s += P('M32 30C30 8 40 5 50 5C60 5 70 8 68 30Z', '#2a2630') + S('M38 22C38 13 42 10 47 9', '#fff', 2, 'opacity=".25"') + P('M32 25H68V30H32Z', tint) + P('M23 30C30 27 70 27 77 30C79 34 72 34 50 34C28 34 21 34 23 30Z', '#1d1a22'); }
  if (L.hair === 'flatcap') { side(); s += P('M29 31C26 16 38 10 50 10C64 9 76 17 72 31C62 27 40 27 29 31Z', '#75654d') + P('M28 31C38 25 62 25 73 31C70 37 58 33 48 33C40 33 32 37 28 31Z', '#54472f') + S('M40 12L38 27M50 10V26M61 12L63 27', '#54472f', 1) + E(50, 10, 2.4, 1.6, '#54472f'); }
  if (L.hair === 'beret') { side(); s += P('M27 28C20 12 42 5 58 8C78 11 82 26 69 30C58 27 40 27 27 28Z', tint) + P('M27 28C20 12 42 5 58 8C78 11 82 26 69 30C58 27 40 27 27 28Z', INK, 'opacity=".3"') + P('M31 27C40 24 60 24 69 28V32C60 29 40 29 31 32Z', INK) + S('M54 8L56 3', INK, 2.4); }
  if (L.hair === 'cap') { side(); s += P('M26 22C28 9 72 9 74 22L69 30H31Z', '#27364f') + P('M31 25H69V31H31Z', '#141c2b') + P('M32 31C42 29 58 29 68 31C66 39 56 36 50 36C44 36 34 39 32 31Z', INK) + P('M50 13L52 18H57L53 21L54.500 25.500L50 23L45.500 25.500L47 21L43 18H48Z', LAMP); }
  if (L.hair === 'cloche') s += P('M28 44C23 14 40 7 50 7C60 7 77 14 72 44C66 36 60 34 50 34C40 34 34 36 28 44Z', tint) + P('M58 9C72 12 76 24 72 44C68 38 64 36 60 35Z', INK, 'opacity=".28"') + S('M29.500 34C38 27 62 27 70.500 34', INK, 4) + '<circle cx="66" cy="29" r="5" fill="#fbf4e2" stroke="' + INK + '"/><circle cx="66" cy="29" r="1.800" fill="' + INK + '"/>';
  s += '<g class="sw" opacity="0"><path d="M35 33C32 38 33 41 35 41S38 38 35 33ZM66 36C63 41 64 44 66 44S69 41 66 36Z" fill="#cfe8ee" stroke="' + INK + '" stroke-width=".7"/></g>';
  /* Brillen und Schmuck */
  if (L.eye === 'round') s += '<g fill="#fff" fill-opacity=".18" stroke="' + INK + '" stroke-width="1.700"><circle cx="41.500" cy="45" r="6.600"/><circle cx="58.500" cy="45" r="6.600"/><path d="M48 44C49 43 51 43 52 44M35 44L' + (50 - w) + ' 43M65 44L' + (50 + w) + ' 43"/></g>';
  if (L.eye === 'square') s += '<g fill="#fff" fill-opacity=".16" stroke="' + INK + '" stroke-width="2.200"><rect x="34" y="40" width="14" height="10" rx="2"/><rect x="52" y="40" width="14" height="10" rx="2"/><path d="M48 43.500H52"/></g>';
  if (L.eye === 'cat') s += '<g fill="#fff" fill-opacity=".16" stroke="' + INK + '" stroke-width="1.900"><path d="M32 39C38 40 44 40 48 43C48 50 36 53 34.500 44Z"/><path d="M68 39C62 40 56 40 52 43C52 50 64 53 65.500 44Z"/><path d="M48 44C49 43 51 43 52 44"/></g>';
  if (L.eye === 'mono') s += '<circle cx="58.500" cy="45" r="7" fill="#fff" fill-opacity=".22" stroke="' + LAMP + '" stroke-width="1.700"/><path d="M65 48C70 58 66 68 68 80" fill="none" stroke="' + LAMP + '" stroke-width=".9"/>';
  if (L.extra === 'mole') s += E(57, 57, 1, 1, INK);
  if (L.extra === 'earring') s += '<circle cx="' + (50 - w - 1) + '" cy="53" r="2.400" fill="' + LAMP + '" stroke="' + INK + '" stroke-width=".7"/>' + (fem ? '<circle cx="' + (50 + w + 1) + '" cy="53" r="2.400" fill="' + LAMP + '" stroke="' + INK + '" stroke-width=".7"/>' : '');
  if (L.extra === 'band') s += S('M31 32C40 27 60 27 69 32', LAMP, 3) + P('M64 29C66 18 72 14 74 8C78 18 74 26 67 31Z', tint, 'stroke="' + INK + '" stroke-width=".8"');
  return '<svg viewBox="0 0 100 100" class="por" aria-hidden="true">' + s + '</g></svg>';
}

/* ---------- Objekte (100×100, von oben) ---------- */
var K = 'stroke="' + INK + '" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"';
var OBJ_ART = {
  stuhl: '<ellipse cx="54" cy="86" rx="34" ry="9" fill="#1d1a22" opacity=".25"/><path d="M27 58L22 90M73 58L78 90M34 56L33 78M66 56L67 78" stroke="#1d1a22" stroke-width="10" stroke-linecap="round"/><path d="M27 58L22 90M73 58L78 90M34 56L33 78M66 56L67 78" stroke="#a8692f" stroke-width="4.500" stroke-linecap="round"/><path d="M26 8H74L71 54H29Z" fill="#a8692f" ' + K + '/><path d="M36 18H64L62 46H38Z" fill="#f4e3bd" stroke="#1d1a22" stroke-width="2"/><path d="M45 18V46M55 18V46" stroke="#a8692f" stroke-width="5"/><path d="M25 50H75L82 66C82 71 18 71 18 66Z" fill="#dba35a" ' + K + '/><path d="M32 55H68L72 63H28Z" fill="#f0c98a"/>',
  bett: '<rect x="20" y="13" width="66" height="80" rx="6" fill="#1d1a22" opacity=".2"/><rect x="16" y="9" width="66" height="80" rx="6" fill="#7a5230" ' + K + '/><rect x="21" y="15" width="56" height="70" rx="4" fill="#f8efdc" stroke="#1d1a22" stroke-width="2"/><rect x="27" y="19" width="44" height="18" rx="7" fill="#fff" stroke="#1d1a22" stroke-width="2.500"/><path d="M21 44C36 40 62 48 77 43V81C77 84 75 85 73 85H25C23 85 21 84 21 81Z" fill="#7d97ad" stroke="#1d1a22" stroke-width="2.500"/><path d="M21 44C36 40 62 48 77 43V52C62 57 36 49 21 53Z" fill="#dfe6ea" stroke="#1d1a22" stroke-width="2"/><path d="M36 60V80M50 62V80M63 60V80" stroke="#1d1a22" stroke-width="1.500" opacity=".35"/>',
  teppich: '<path d="M10 24l-5 0M10 34l-5 0M10 44l-5 0M10 54l-5 0M10 64l-5 0M10 74l-5 0M90 24l5 0M90 34l5 0M90 44l5 0M90 54l5 0M90 64l5 0M90 74l5 0" stroke="#1d1a22" stroke-width="3" stroke-linecap="round"/><rect x="10" y="17" width="80" height="66" fill="#4f6d6a" ' + K + '/><rect x="17" y="24" width="66" height="52" fill="none" stroke="#e8cf94" stroke-width="3"/><path d="M50 29L74 50L50 71L26 50Z" fill="#e8cf94"/><path d="M50 38L63 50L50 62L37 50Z" fill="#4f6d6a"/><circle cx="50" cy="50" r="4" fill="#e8cf94"/>',
  tisch: '<ellipse cx="55" cy="58" rx="39" ry="37" fill="#1d1a22" opacity=".3"/><circle cx="50" cy="50" r="38" fill="#6e4322" ' + K + '/><circle cx="50" cy="50" r="31" fill="#8f5c30"/><path d="M24 42C36 36 62 38 77 44M21 52C38 47 60 50 79 54M27 64C40 59 60 62 72 66" fill="none" stroke="#5a3519" stroke-width="2"/><circle cx="40" cy="42" r="10" fill="#f8efdc" stroke="#1d1a22" stroke-width="2.500"/><circle cx="40" cy="42" r="5.500" fill="#4a2c18"/><path d="M56 52L72 47L77 62L61 67Z" fill="#f8efdc" stroke="#1d1a22" stroke-width="2.500"/><path d="M61 55l9-3M63 60l9-3" stroke="#1d1a22" stroke-width="1.500"/>',
  regal: '<rect x="11" y="14" width="84" height="80" fill="#1d1a22" opacity=".3"/><rect x="7" y="9" width="84" height="80" rx="2" fill="#4b2f1b" ' + K + '/><rect x="13" y="15" width="72" height="31" fill="#23160e"/><rect x="13" y="52" width="72" height="31" fill="#23160e"/><g stroke="#1d1a22" stroke-width="1.500"><rect x="15" y="20" width="10" height="26" fill="#d6a13f"/><rect x="25" y="17" width="8" height="29" fill="#5f8a8b"/><rect x="33" y="22" width="11" height="24" fill="#efe3c8"/><path d="M46 46L53 19L61 21L54 46Z" fill="#7a8a4a"/><rect x="63" y="18" width="9" height="28" fill="#7c6a9c"/><rect x="72" y="22" width="11" height="24" fill="#c07a3c"/><rect x="15" y="57" width="12" height="26" fill="#7c6a9c"/><rect x="27" y="55" width="8" height="28" fill="#efe3c8"/><rect x="35" y="59" width="9" height="24" fill="#c07a3c"/><rect x="58" y="56" width="10" height="27" fill="#5f8a8b"/><rect x="68" y="58" width="7" height="25" fill="#d6a13f"/><rect x="75" y="55" width="8" height="28" fill="#7a8a4a"/></g><circle cx="51" cy="75" r="6" fill="#efe3c8"/>',
  pflanze: '<ellipse cx="55" cy="60" rx="37" ry="34" fill="#1d1a22" opacity=".28"/><circle cx="50" cy="52" r="20" fill="#b9793f" ' + K + '/><g fill="#4c8a4a" stroke="#1d1a22" stroke-width="3" stroke-linejoin="round"><path d="M50 52C34 44 30 22 38 8C52 16 58 36 50 52Z"/><path d="M50 52C54 34 72 20 88 24C86 42 68 54 50 52Z"/><path d="M50 52C68 50 86 62 90 78C74 84 54 72 50 52Z"/><path d="M50 52C56 68 48 88 34 94C24 80 34 60 50 52Z"/><path d="M50 52C38 66 18 68 7 58C14 42 34 40 50 52Z"/></g><g fill="#76b065" stroke="#1d1a22" stroke-width="2"><path d="M50 52C44 40 48 28 56 22C64 32 60 44 50 52Z"/><path d="M50 52C62 52 70 60 70 68C60 70 50 62 50 52Z"/><path d="M50 52C44 62 32 62 26 54C32 46 44 46 50 52Z"/></g><circle cx="50" cy="52" r="4" fill="#d8e3a0"/>',
  tv: '<rect x="12" y="26" width="82" height="66" rx="8" fill="#1d1a22" opacity=".3"/><path d="M50 26L30 5M50 26L70 5" stroke="#1d1a22" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="5" r="3.500" fill="#1d1a22"/><circle cx="70" cy="5" r="3.500" fill="#1d1a22"/><rect x="8" y="22" width="82" height="64" rx="8" fill="#8a5a34" ' + K + '/><rect x="15" y="29" width="54" height="50" rx="9" fill="#1d1a22"/><rect x="19" y="33" width="46" height="42" rx="8" fill="#a9d3d6"/><path d="M19 48H65M19 56H65M19 64H65M19 41H65" stroke="#fff" stroke-width="2" opacity=".55"/><path d="M26 38L40 37L28 62Z" fill="#fff" opacity=".6"/><circle cx="79" cy="40" r="5.500" fill="#f2c14e" stroke="#1d1a22" stroke-width="2"/><circle cx="79" cy="56" r="4" fill="#efe3c8" stroke="#1d1a22" stroke-width="2"/><path d="M74 68H84M74 74H84" stroke="#1d1a22" stroke-width="2.500"/>'
};
function objSvg(o) { return '<svg viewBox="0 0 100 100" aria-hidden="true">' + OBJ_ART[o] + '</svg>'; }

/* ---------- Böden: 10 Muster, jeder Raum bekommt ein eigenes ---------- */
var FLOORS = [
  ['#e3c08a', '<path d="M0 25H100M0 50H100M0 75H100M30 0V25M78 25V50M20 50V75M64 75V100" stroke="#a87b42" stroke-width="2"/>'],
  ['#a9c3c6', '<path d="M0 0H50V50H0ZM50 50H100V100H50Z" fill="#8fafb4"/>'],
  ['#c3cf9f', '<path d="M50 0L100 50L50 100L0 50Z" fill="#b0be88"/><path d="M50 32L68 50L50 68L32 50Z" fill="#c3cf9f"/>'],
  ['#d3bfdb', '<g fill="#bba3c7"><circle cx="25" cy="25" r="7"/><circle cx="75" cy="75" r="7"/><path d="M75 15l8 10-8 10-8-10zM25 65l8 10-8 10-8-10z"/></g>'],
  ['#e9dfc9', '<path d="M0 33H100M0 66H100M50 0V33M25 33V66M75 33V66M50 66V100" stroke="#bfb18f" stroke-width="2.500"/>'],
  ['#d9a878', '<path d="M0 50L50 0M0 100L100 0M50 100L100 50M25 25L50 50M50 0L100 50M0 50L50 100M50 50L75 75" stroke="#b27f4d" stroke-width="2"/>'],
  ['#9fb1cf', '<path d="M0 0L100 100M50 0L100 50M0 50L50 100" stroke="#839ac0" stroke-width="5"/>'],
  ['#b7b2a8', '<path d="M0 45L30 40L45 0M30 40L55 70L100 60M55 70L50 100M100 25L70 30L45 0M70 30L78 62" stroke="#8f897d" stroke-width="2.500" fill="none"/>'],
  ['#ecd57f', '<path d="M12 0V100M37 0V100M62 0V100M87 0V100" stroke="#d9bd58" stroke-width="7"/>'],
  ['#92bfa6', '<path d="M0 25C25 0 25 50 50 25S75 50 100 25M0 75C25 50 25 100 50 75S75 100 100 75" stroke="#73a58a" stroke-width="4" fill="none"/>']
];

/* ---------- Grundriss ---------- */
function boardSvg(P) { return uniq(boardRaw(P)); }
function boardRaw(P) {
  var N = P.N, U = 100, W = N * U, s = '', i, r, c, rng = TR.Rng(P.seed + '|plan');
  var order = rng.shuffle(FLOORS.map(function (_, i) { return i; }));
  var floors = P.rooms.map(function (_, i) { return order[i]; });
  s += '<defs>';
  floors.forEach(function (f, i) { s += '<pattern id="fl' + i + '" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="' + FLOORS[f][0] + '"/><g transform="scale(.5)">' + FLOORS[f][1] + '</g></pattern>'; });
  s += '<linearGradient id="shT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1a22" stop-opacity=".45"/><stop offset="1" stop-color="#1d1a22" stop-opacity="0"/></linearGradient>';
  s += '<linearGradient id="shL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1d1a22" stop-opacity=".32"/><stop offset="1" stop-color="#1d1a22" stop-opacity="0"/></linearGradient>';
  s += '<radialGradient id="lamp" cx=".35" cy=".25" r=".95"><stop offset="0" stop-color="#ffe9ad" stop-opacity=".42"/><stop offset=".55" stop-color="#ffe9ad" stop-opacity="0"/><stop offset="1" stop-color="#1d1a22" stop-opacity=".22"/></radialGradient></defs>';
  var wall = function (a, b) { return a < 0 || b < 0 || P.room[a] !== P.room[b]; };
  var floor = '', shade = '', thin = '', walls = '', objs = '', id;
  for (r = 0; r < N; r++) for (c = 0; c < N; c++) {
    id = r * N + c;
    var up = r ? id - N : -1, lf = c ? id - 1 : -1;
    floor += '<rect class="fc" data-r="' + P.room[id] + '" x="' + c * U + '" y="' + r * U + '" width="100.500" height="100.500" fill="url(#fl' + P.room[id] + ')"/>';
    if (wall(id, up)) { shade += '<rect x="' + c * U + '" y="' + r * U + '" width="100" height="26" fill="url(#shT)"/>'; walls += 'M' + c * U + ' ' + r * U + 'h100'; } else thin += 'M' + (c * U + 8) + ' ' + r * U + 'h84';
    if (wall(id, lf)) { shade += '<rect x="' + c * U + '" y="' + r * U + '" width="20" height="100" fill="url(#shL)"/>'; walls += 'M' + c * U + ' ' + r * U + 'v100'; } else thin += 'M' + c * U + ' ' + (r * U + 8) + 'v84';
  }
  walls += 'M0 ' + W + 'h' + W + 'M' + W + ' 0v' + W;
  /* Dunkelheit je Raum: liegt unter Objekten, Wänden und Schildern */
  var dark = P.rooms.map(function (_, ri) { return '<g class="rm" data-rm="' + ri + '">' + P.room.map(function (x, i) { return x === ri ? '<rect x="' + (i % N) * U + '" y="' + ((i / N) | 0) * U + '" width="100.500" height="100.500"/>' : ''; }).join('') + '</g>'; }).join('');
  /* Raumschilder: oberster Lauf mit genug Breite */
  var labels = '', tagged = {};
  P.rooms.forEach(function (R, ri) {
    var best = null;
    for (r = 0; r < N; r++) for (c = 0; c < N; c++) {
      if (P.room[r * N + c] !== ri || (c && P.room[r * N + c - 1] === ri)) continue;
      var len = 1; while (c + len < N && P.room[r * N + c + len] === ri) len++;
      var top = r === 0 || P.room[(r - 1) * N + c] !== ri;
      var sc = Math.min(len, 2) * 10 + (top ? 5 : 0) - r * 0.1;
      if (!best || sc > best.sc) best = { sc: sc, r: r, c: c, len: len };
    }
    var fs = Math.min(23, (best.len * 100 - 24) / (R.n.length * 0.6)), tw = R.n.length * fs * 0.6 + 14;
    for (i = 0; i < Math.ceil((tw + 8) / 100); i++) tagged[best.r * N + best.c + i] = 1;
    labels += '<g class="tag" transform="translate(' + (best.c * U + 6) + ' ' + (best.r * U + 6) + ')"><rect width="' + tw.toFixed(1) + '" height="25" fill="#f7edd6" stroke="' + INK + '" stroke-width="2"/><text x="' + (tw / 2).toFixed(1) + '" y="18.500" font-size="' + fs.toFixed(1) + '" text-anchor="middle" textLength="' + (tw - 12).toFixed(1) + '" lengthAdjust="spacingAndGlyphs">' + R.n + '</text></g>';
  });
  P.obj.forEach(function (o, i) {
    if (!o) return;
    var t = tagged[i], k = t ? 0.68 : 0.84;
    objs += '<g transform="translate(' + ((i % N) * U + (100 - 100 * k) / 2) + ' ' + (((i / N) | 0) * U + (t ? 29 : 9)) + ') scale(' + k + ')">' + OBJ_ART[o] + '</g>';
  });
  /* Türen: ein Spannbaum über alle Räume */
  var par = P.rooms.map(function (_, i) { return i; }), find = function (x) { while (par[x] !== x) x = par[x]; return x; };
  var edges = [], doors = '';
  for (i = 0; i < N * N; i++) {
    if (i % N < N - 1 && P.room[i] !== P.room[i + 1]) edges.push([i, i + 1, 'v']);
    if (i + N < N * N && P.room[i] !== P.room[i + N]) edges.push([i, i + N, 'h']);
  }
  rng.shuffle(edges);
  edges.sort(function (a, b) { var f = function (e) { return (TR.walkable(P, e[0]) ? 0 : 1) + (TR.walkable(P, e[1]) ? 0 : 1); }; return f(a) - f(b); });
  edges.forEach(function (e) {
    var a = find(P.room[e[0]]), b = find(P.room[e[1]]); if (a === b) return; par[a] = b;
    var x = (e[1] % N) * U, y = ((e[1] / N) | 0) * U;
    doors += e[2] === 'v' ? '<path d="M' + x + ' ' + (y + 30) + 'v44" stroke="#c99a5b" stroke-width="13"/><path d="M' + (x - 6) + ' ' + (y + 30) + 'h12M' + (x - 6) + ' ' + (y + 74) + 'h12M' + x + ' ' + (y + 30) + 'v44" stroke="' + INK + '" stroke-width="3"/>'
      : '<path d="M' + (x + 28) + ' ' + y + 'h44" stroke="#c99a5b" stroke-width="13"/><path d="M' + (x + 28) + ' ' + (y - 6) + 'v12M' + (x + 72) + ' ' + (y - 6) + 'v12M' + (x + 28) + ' ' + y + 'h44" stroke="' + INK + '" stroke-width="3"/>';
  });
  /* Fenster in den Aussenwänden */
  var win = '';
  for (i = 0; i < N; i++) {
    if (rng() < 0.45) win += 'M' + (i * U + 25) + ' 0h50'; if (rng() < 0.45) win += 'M' + (i * U + 25) + ' ' + W + 'h50';
    if (rng() < 0.45) win += 'M0 ' + (i * U + 25) + 'v50'; if (rng() < 0.45) win += 'M' + W + ' ' + (i * U + 25) + 'v50';
  }
  return '<svg class="plan" viewBox="-8 -8 ' + (W + 16) + ' ' + (W + 16) + '" aria-hidden="true">' + s + floor + '<path d="' + thin + '" stroke="' + INK + '" stroke-width="2" stroke-dasharray="3 7" stroke-linecap="round" opacity=".45"/>' + shade +
    '<rect width="' + W + '" height="' + W + '" fill="url(#lamp)"/>' + dark + objs + '<path d="' + walls + '" stroke="' + INK + '" stroke-width="13" stroke-linecap="square"/><path d="' + walls + '" stroke="#4a4350" stroke-width="3" opacity=".8"/>' + doors +
    '<path d="' + win + '" stroke="#bcd6da" stroke-width="7"/><path d="' + win + '" stroke="' + INK + '" stroke-width="1.500"/>' + labels + '</svg>';
}

/* ---------- Szenen (800×450) ---------- */
function rep(n, f) { var s = ''; for (var i = 0; i < n; i++) s += f(i); return s; }
function sceneSvg(name) { return uniq(sceneRaw(name)); }
function sceneRaw(name) {
  var g = TR.Rng('szene' + name), s = '', d = '', q = 'sc' + name;
  function sky(a, b, m) { d += '<linearGradient id="' + q + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset=".6" stop-color="' + b + '"/><stop offset="1" stop-color="' + (m || b) + '"/></linearGradient>'; return '<rect width="800" height="450" fill="url(#' + q + 's)"/>'; }
  function stars(n, h) { return '<g fill="#f7edd6">' + rep(n, function (i) { return '<circle class="' + (i % 4 ? '' : 'tw') + '" style="animation-delay:' + (-g() * 4).toFixed(1) + 's" cx="' + g.int(800) + '" cy="' + g.int(h) + '" r="' + (0.6 + g() * 1.3).toFixed(1) + '" opacity="' + (0.35 + g() * 0.6).toFixed(2) + '"/>'; }) + '</g>'; }
  function moon(x, y, r) { d += '<radialGradient id="' + q + 'm"><stop offset="0" stop-color="#fff1c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff1c4" stop-opacity="0"/></radialGradient>'; return '<circle cx="' + x + '" cy="' + y + '" r="' + r * 3 + '" fill="url(#' + q + 'm)"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="mond" fill="#f9eecb"/><g fill="#e2d2a2"><circle cx="' + (x - r * 0.3) + '" cy="' + (y - r * 0.2) + '" r="' + r * 0.2 + '"/><circle cx="' + (x + r * 0.3) + '" cy="' + (y + r * 0.3) + '" r="' + r * 0.14 + '"/><circle cx="' + (x + r * 0.15) + '" cy="' + (y - r * 0.5) + '" r="' + r * 0.1 + '"/></g>'; }
  function win(x, y, w, h, off) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (off ? '#35304a' : LAMP) + '"' + (!off && g() < 0.18 ? ' class="flick" style="animation-delay:' + (-g() * 6).toFixed(1) + 's"' : '') + '/>'; }
  function detective(x, y, k) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><path d="M-6 0L-150 74L-60 74L22 0Z" fill="#0b0912" opacity=".5"/>' +
      '<path d="M-24 0L-20 -62H22L26 0H6L2 -44L-6 0Z" fill="#14111b"/><path d="M-34 -30C-38 -92 -32 -138 -10 -146H14C36 -138 40 -92 38 -30C18 -22 -14 -22 -34 -30Z" fill="#3a3140"/><path d="M8 -146H14C36 -138 40 -92 38 -30L16 -25C22 -70 20 -110 8 -146Z" fill="#1d1826"/>' +
      '<path d="M-34 -82H38V-72H-35Z" fill="#14111b"/><path d="M-14 -150L-26 -128L0 -108L20 -130L14 -150Z" fill="#5b4c58"/><path d="M-34 -120C-46 -100 -48 -80 -40 -62L-26 -66L-24 -110Z" fill="#4a3e4c"/><path d="M-13 -172H13V-146C8 -140 -8 -140 -13 -146Z" fill="#d9a679"/><path d="M2 -172H13V-146C10 -142 6 -142 2 -142Z" fill="#8a5c3d"/>' +
      '<path d="M-17 -170C-17 -194 -12 -198 -5 -195C0 -193 4 -193 8 -196C14 -197 18 -192 18 -170Z" fill="#3a3140"/><path d="M-17 -178H18V-170H-17Z" fill="#14111b"/><path d="M-33 -166C-22 -176 24 -176 34 -167C24 -160 -20 -160 -33 -166Z" fill="#241e2c"/><path d="M-13 -153L-25 -151" stroke="#f7edd6" stroke-width="2.500"/><circle class="flick" cx="-26" cy="-151" r="2.500" fill="' + LAMP + '"/>' +
      '<path class="smoke" d="M-27 -156C-35 -168 -22 -176 -31 -190C-38 -200 -26 -208 -31 -222" fill="none" stroke="#f7edd6" stroke-width="2.500" opacity=".5" stroke-linecap="round"/></g>';
  }
  if (name === 'stadt') {
    s = sky('#17142a', '#3b3357', '#8a6470').replace('width="800" height="450"', 'x="-400" y="-170" width="1600" height="620"') + '<g transform="translate(-400 -170) scale(2 1.6)">' + stars(90, 200) + '</g>' + moon(610, 60, 46);
    s += '<path d="M-400 260' + rep(40, function (i) { var h = 150 + g.int(90); return 'V' + h + 'H' + (i * 42 - 380) + 'V' + (h + g.int(30)) + 'H' + (i * 42 - 358); }) + 'V450H-400Z" fill="#332c4c"/>';
    s += '<path d="M0 450V170H60V140H78V120H86V140H104V170H150V230H210V160L250 124L290 160V260H350V450Z" fill="#231e38"/><path d="M520 450V210H560V180H640V210H660V130H700L712 96L724 130H764V200H800V450Z" fill="#231e38"/>';
    s += rep(5, function (r) { return rep(4, function (c) { return win(20 + c * 32, 188 + r * 34, 13, 19, g() < 0.62); }); }) + rep(4, function (r) { return rep(2, function (c) { return win(228 + c * 28, 182 + r * 38, 13, 21, g() < 0.5); }); }) + rep(5, function (r) { return rep(4, function (c) { return win(536 + c * 28, 226 + r * 32, 11, 18, g() < 0.6); }); }) + rep(6, function (r) { return rep(3, function (c) { return win(676 + c * 28, 150 + r * 36, 12, 20, g() < 0.55); }); });
    s += '<path d="M-400 450V150H-330V118H-318V150H-270V240H-210V190H-120V160H-84V190H-60V260H0V450ZM800 450V236H850V150H960V170H1000V260H1040V190L1085 150L1130 190V230H1200V450Z" fill="#231e38"/>' + rep(5, function (r) { return rep(3, function (c) { return win(-384 + c * 36, 172 + r * 36, 13, 20, g() < 0.6); }) + rep(4, function (c) { return win(-196 + c * 32, 212 + r * 32, 12, 18, g() < 0.6); }) + rep(3, function (c) { return win(866 + c * 34, 176 + r * 36, 13, 20, g() < 0.55); }) + rep(2, function (c) { return win(1060 + c * 34, 206 + r * 34, 13, 20, g() < 0.55); }); });
    d += '<linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9a8" stop-opacity=".06"/></linearGradient><linearGradient id="str" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2540"/><stop offset="1" stop-color="#110e1c"/></linearGradient>';
    s += '<path d="M-400 372H1200V450H-400Z" fill="url(#str)"/><path d="M-400 366H1200V374H-400Z" fill="#453c5c"/><g fill="' + LAMP + '" opacity=".22"><path d="M30 384h14v52h-14zM120 380h10v40h-10zM240 382h12v46h-12zM560 384h12v48h-12zM690 380h14v44h-14z"/><ellipse cx="432" cy="410" rx="120" ry="17"/></g>';
    s += '<path class="cone" d="M418 122L286 408C330 424 530 424 580 408L446 122Z" fill="url(#cone)"/><path d="M428 122H436V404H428Z" fill="#0f0c18"/><path d="M416 404H448V412H416ZM412 124L420 98H444L452 124ZM424 98L432 86L440 98Z" fill="#0f0c18"/><path d="M420 120L425 103H439L444 120Z" fill="#fff3c4"/>';
    s += detective(384, 408, 1.02);
    s += '<g class="rain" stroke="#dfe6f2" stroke-width="1.500" opacity=".34">' + rep(80, function () { var x = g.int(1800) - 400, y = g.int(620) - 790; return '<path d="M' + x + ' ' + y + 'l-7 26M' + (x - 167) + ' ' + (y + 620) + 'l-7 26"/>'; }) + '</g>';
  }
  if (name === 'berghotel') {
    s = sky('#152238', '#3d5a7d', '#9fb4c4') + stars(50, 170) + moon(140, 84, 34);
    s += '<path d="M0 290L110 170L170 220L300 70L410 200L480 140L600 250L700 130L800 230V450H0Z" fill="#6d88a3"/><path d="M300 70L342 120L318 128L306 112L286 134L262 116ZM700 130L730 160L708 164L694 154L676 160ZM480 140L502 160L478 170L460 158ZM110 170L132 188L108 196L90 192Z" fill="#eef3f5"/>';
    s += '<path d="M0 340C120 280 220 330 330 300C470 262 620 320 800 270V450H0Z" fill="#b9cad6"/><path d="M0 392C180 330 420 400 800 336V450H0Z" fill="#e9f0f2"/>';
    s += '<g transform="translate(430 150)"><path d="M0 70L20 40H230L250 70V220H0Z" fill="#5d3c26"/><path d="M165 70H250V220H165Z" fill="#442a1a"/><path d="M-18 74L60 6H190L268 74L254 78L186 22H64L-4 78Z" fill="#f4f8f8"/><path d="M64 22H186L250 76H0Z" fill="#7a5233"/><rect x="100" y="-14" width="20" height="34" fill="#442a1a"/><path d="M96 -18h28v8h-28z" fill="#f4f8f8"/><path class="smoke" d="M110 -22C98 -40 122 -50 110 -70C100 -84 118 -92 112 -108" fill="none" stroke="#e9f0f2" stroke-width="7" opacity=".45" stroke-linecap="round"/>' +
      rep(3, function (r) { return rep(6, function (c) { return win(16 + c * 38, 86 + r * 42, 20, 24, g() < 0.35) + '<path d="M' + (12 + c * 38) + ' ' + (112 + r * 42) + 'h28v5h-28z" fill="#f4f8f8"/>'; }); }) + win(112, 36, 26, 26) + '</g>';
    s += rep(9, function (i) { var x = [20, 70, 130, 330, 385, 715, 760, 240, 300][i], y = [390, 372, 396, 372, 382, 356, 376, 414, 408][i], k = 0.8 + g() * 0.6; return '<g transform="translate(' + x + ' ' + y + ') scale(' + k.toFixed(2) + ')"><path d="M-5 0H5V14H-5Z" fill="#33241c"/><path d="M0 -88L22 -48H12L30 -20H16L36 4H-36L-16 -20H-30L-12 -48H-22Z" fill="#1f3a3c"/><path d="M0 -88L10 -70L-4 -62L-14 -62ZM-12 -48L4 -44L-20 -30ZM-16 -20L2 -14L-30 -2Z" fill="#dfe9ec"/></g>'; });
    s += '<g class="snow" fill="#fff">' + rep(46, function () { var x = g.int(830), y = g.int(450) - 450, e = '" r="' + (1 + g() * 2.4).toFixed(1) + '" opacity="' + (0.5 + g() * 0.5).toFixed(2) + '"/>'; return '<circle cx="' + x + '" cy="' + y + e + '<circle cx="' + (x - 30) + '" cy="' + (y + 450) + e; }) + '</g>';
  }
  if (name === 'nachtzug') {
    s = sky('#0f1830', '#28406a', '#5f7a94') + stars(70, 220) + moon(660, 90, 38);
    s += '<path d="M0 300C90 240 170 280 260 250C380 208 470 280 580 246C680 216 740 250 800 230V450H0Z" fill="#1f3352"/><g class="poles">' + rep(6, function (i) { return '<path d="M' + (i * 200 + 60) + ' 200h6v170h-6zM' + (i * 200 + 40) + ' 212h46v5h-46z" fill="#0c1220"/><path d="M' + (i * 200 + 63) + ' 214Q' + (i * 200 + 163) + ' 246 ' + (i * 200 + 263) + ' 214" stroke="#0c1220" stroke-width="1.500" fill="none"/>'; }) + '</g>';
    s += '<path d="M0 380H800V450H0Z" fill="#141b2c"/><path d="M0 392H800" stroke="#7b879a" stroke-width="4"/><g class="ties" stroke="#33281f" stroke-width="8">' + rep(26, function (i) { return '<path d="M' + i * 40 + ' 398l-10 12"/>'; }) + '</g>';
    d += '<linearGradient id="nzl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff0b8" stop-opacity=".85"/><stop offset="1" stop-color="#fff0b8" stop-opacity="0"/></linearGradient>';
    s += '<path d="M640 330L800 270V400L640 352Z" fill="url(#nzl)"/><g class="train">';
    s += rep(2, function (k) { var x = -30 + k * 225; return '<g transform="translate(' + x + ' 256)"><path d="M0 14C0 4 8 0 16 0H202C210 0 216 4 216 14V112H0Z" fill="#24405a"/><path d="M0 74H216V112H0Z" fill="#17293c"/><path d="M0 70H216V76H0Z" fill="' + LAMP + '"/><path d="M10 0H206V-6H10Z" fill="#0f1a28"/>' + rep(5, function (c) { return win(14 + c * 40, 22, 28, 34, g() < 0.2); }) + (k ? '<path d="M66 56C66 40 72 38 76 38S86 40 86 56ZM71 32a5 6 0 0 1 10 0a5 6 0 0 1 -10 0" fill="#17142a"/>' : '<path d="M146 56C146 40 152 38 156 38S166 40 166 56ZM146 28C152 24 160 24 166 28L161 24V20H151V24ZM151 32a5 6 0 0 1 10 0a5 6 0 0 1 -10 0" fill="#17142a"/>') + '<circle cx="40" cy="116" r="13" fill="#0b101a" stroke="#7b879a" stroke-width="3"/><circle cx="74" cy="116" r="13" fill="#0b101a" stroke="#7b879a" stroke-width="3"/><circle cx="146" cy="116" r="13" fill="#0b101a" stroke="#7b879a" stroke-width="3"/><circle cx="180" cy="116" r="13" fill="#0b101a" stroke="#7b879a" stroke-width="3"/><path d="M216 92h9v8h-9z" fill="#0b101a"/></g>'; });
    s += '<g transform="translate(420 256)"><path d="M0 -4H62V40H190C214 44 226 62 226 82V112H0Z" fill="#1a1d2b"/><path d="M62 40H190C214 44 226 62 226 70H62Z" fill="#34394e"/><path d="M-6 -12H70V-2H-6Z" fill="#0b0d16"/>' + win(12, 12, 36, 30) + '<path d="M150 40V8H142V0H178V8H170V40ZM92 40C92 24 116 24 116 40Z" fill="#0b0d16"/><path d="M80 40V112M128 40V112" stroke="' + LAMP + '" stroke-width="3"/><circle cx="220" cy="66" r="9" fill="#fff3c4" stroke="#0b0d16" stroke-width="3"/><path d="M226 100L250 130H214Z" fill="#0b0d16"/>' + rep(3, function (i) { return '<g class="wheel" style="transform-origin:' + (54 + i * 54) + 'px 112px"><circle cx="' + (54 + i * 54) + '" cy="112" r="22" fill="#0b101a" stroke="#8b96a8" stroke-width="4"/><path d="M' + (54 + i * 54) + ' 92V132M' + (34 + i * 54) + ' 112H' + (74 + i * 54) + '" stroke="#8b96a8" stroke-width="3"/></g>'; }) + '</g></g>';
    s += '<g fill="#dfe6ee">' + rep(6, function (i) { return '<circle class="puff" style="animation-delay:' + -i * 0.55 + 's" cx="580" cy="236" r="20"/>'; }) + '</g>';
  }
  if (name === 'museum') {
    s = sky('#1c1a33', '#4a4468', '#a88378') + stars(45, 160) + moon(690, 80, 30);
    s += '<path d="M0 300C60 250 120 290 150 260V450H0ZM800 290C740 250 690 280 650 262V450H800Z" fill="#26233e"/><path d="M0 390H800V450H0Z" fill="#2b2741"/>';
    s += '<path d="M150 180H650V390H150Z" fill="#8f8478"/><path d="M400 180H650V390H400Z" fill="#7a7068"/><path d="M130 182L400 74L670 182Z" fill="#cdbfa6"/><path d="M176 172L400 86L624 172Z" fill="#8f8478"/><path d="M122 180H678V198H122Z" fill="#e2d5ba"/>';
    s += '<path d="M352 168C356 138 376 126 400 118C424 126 444 138 448 168Z" fill="#cdbfa6"/><circle cx="400" cy="146" r="13" fill="#4a4468"/><path d="M400 138v9l6 4" stroke="' + LAMP + '" stroke-width="2.500" fill="none"/>';
    d += '<linearGradient id="col" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3e8d0"/><stop offset=".5" stop-color="#d8c9ac"/><stop offset="1" stop-color="#8f8270"/></linearGradient>';
    s += '<path d="M196 214H604V376H196Z" fill="#2a2540"/><path d="M356 236H444V376H356Z" fill="' + LAMP + '"/><path d="M356 236H444V376H356Z" fill="#fff3c4" class="flick" opacity=".5"/><path d="M398 236h4v140h-4z" fill="#2a2540"/><path d="M412 376C410 340 414 326 422 324C430 326 434 340 432 376ZM414 316a8 9 0 0 1 16 0a8 9 0 0 1 -16 0" fill="#17142a"/>';
    s += rep(6, function (i) { var x = 170 + i * 86; return '<path d="M' + x + ' 216h30l3 154h-36z" fill="url(#col)"/><path d="M' + (x + 8) + ' 218v150M' + (x + 16) + ' 218v150M' + (x + 24) + ' 218v150" stroke="#8f8270" stroke-width="1.500"/><path d="M' + (x - 8) + ' 198h46v10l-6 8h-34l-6-8zM' + (x - 8) + ' 368h46v10h-46z" fill="#efe3c8"/>'; });
    s += '<path d="M140 378H660V390H140ZM116 390H684V404H116ZM90 404H710V420H90Z" fill="#d8c9ac"/><path d="M140 388H660V391H140ZM116 402H684V405H116ZM90 418H710V421H90Z" fill="#6f655c"/>';
    s += '<path d="M400 420L356 236H444L480 450H300Z" fill="' + LAMP + '" opacity=".13"/><path class="beam" d="M60 430L300 40L380 70Z" fill="#fff3c4" opacity=".16"/><path d="M44 432C52 420 70 420 78 432V446H44Z" fill="#14111f"/>';
    s += '<g transform="translate(232 402)"><path d="M-22 0H22V18H-22Z" fill="#6f655c"/><path d="M-20 0C-24 -20 -10 -26 0 -28C-6 -44 10 -52 16 -40C22 -34 14 -28 14 -22C22 -16 22 -6 20 0Z" fill="#3a3450"/></g><g transform="translate(568 402) scale(-1 1)"><path d="M-22 0H22V18H-22Z" fill="#6f655c"/><path d="M-20 0C-24 -20 -10 -26 0 -28C-6 -44 10 -52 16 -40C22 -34 14 -28 14 -22C22 -16 22 -6 20 0Z" fill="#3a3450"/></g>';
  }
  if (name === 'weingut') {
    s = sky('#2a1f3d', '#7a4a63', '#e0a164') + stars(30, 120) + '<circle cx="560" cy="226" r="46" fill="#f7cf7a"/><circle cx="560" cy="226" r="84" fill="#f7cf7a" opacity=".2"/>';
    s += '<path d="M0 260C120 200 240 240 340 214C470 180 640 250 800 196V450H0Z" fill="#6b4560"/><path d="M0 300C160 250 300 300 460 262C600 232 700 270 800 250V450H0Z" fill="#4d3a52"/>';
    s += '<g transform="translate(120 148)"><path d="M0 60H170V150H0Z" fill="#d9c6a1"/><path d="M110 60H170V150H110Z" fill="#a8906c"/><path d="M-12 62L20 24H150L182 62Z" fill="#7a4a35"/><path d="M150 -10H190V150H150Z" fill="#c9b48c"/><path d="M172 -10H190V150H172Z" fill="#94805f"/><path d="M142 -8L170 -50L198 -8Z" fill="#5f3828"/>' + rep(3, function (i) { return win(14 + i * 32, 78, 16, 22, i === 1); }) + win(163, 10, 13, 20) + win(163, 60, 13, 20, 1) + '<path d="M48 150V122C48 110 74 110 74 122V150Z" fill="#4a2f22"/></g>';
    s += '<g fill="#2a2436"><path d="M330 296C322 250 326 214 338 190C350 214 354 250 346 296ZM362 292C356 258 358 226 368 206C378 226 382 258 376 292Z"/></g>';
    s += '<path d="M0 320C200 280 420 330 800 290V450H0Z" fill="#3c3340"/>';
    s += rep(6, function (r) { var y = 316 + r * r * 3.6 + r * 5, k = 0.45 + r * 0.17; return '<path d="M0 ' + y + 'C200 ' + (y - 26) + ' 420 ' + (y + 14) + ' 800 ' + (y - 20) + '" stroke="#2a1f24" stroke-width="' + (2 * k).toFixed(1) + '" fill="none"/>' + rep(Math.round(26 - r * 2.6), function (i) { var n = 26 - r * 2.6, x = (i + 0.5) / n * 800 + g() * 8, yy = y - Math.sin(x / 800 * Math.PI) * 6; return '<g transform="translate(' + x.toFixed(0) + ' ' + yy.toFixed(0) + ') scale(' + k.toFixed(2) + ')"><path d="M-2 0h4v18h-4z" fill="#2a1f24"/><path d="M-17 2C-22 -10 -10 -18 0 -16C12 -20 22 -8 16 3C10 12 -10 12 -17 2Z" fill="' + (r % 2 ? '#4f6a45' : '#5f7a4a') + '"/><path d="M4 2l9 0-4 12z" fill="#54315f"/></g>'; }); });
    s += '<g transform="translate(676 392)"><ellipse cx="0" cy="34" rx="66" ry="9" fill="#120d16" opacity=".5"/><path d="M-50 -30C-58 -12 -58 14 -50 32H50C58 14 58 -12 50 -30Z" fill="#8a5a34"/><path d="M10 -30H50C58 -12 58 14 50 32H10C18 14 18 -12 10 -30Z" fill="#5f3a20"/><path d="M-36 -30C-42 -12 -42 14 -36 32M-14 -30C-18 -12 -18 14 -14 32M12 -30C16 -12 16 14 12 32M36 -30C42 -12 42 14 36 32" stroke="#2a1a12" stroke-width="4" fill="none"/><path d="M-16 -30V-60C-16 -66 -10 -68 -10 -74V-90H0V-74C0 -68 6 -66 6 -60V-30Z" fill="#22382c"/><path d="M-16 -56H6V-40H-16Z" fill="#efe3c8"/><path d="M18 -34H36V-31H18ZM25.500 -34V-48C16 -50 17 -62 18 -68H36C37 -62 38 -50 28.500 -48V-34Z" fill="#efe3c8" opacity=".85"/><path d="M19 -58H35C34 -50 30 -50 27 -50S20 -50 19 -58Z" fill="#5a2540"/></g>';
    s += '<g fill="' + LAMP + '">' + rep(14, function () { return '<circle class="tw" style="animation-delay:' + (-g() * 4).toFixed(1) + 's" cx="' + g.int(800) + '" cy="' + (300 + g.int(120)) + '" r="2"/>'; }) + '</g>';
  }
  if (name === 'theater') {
    s = '<rect width="800" height="450" fill="#1a1422"/>';
    d += '<radialGradient id="ths" cx=".5" cy=".9" r=".8"><stop offset="0" stop-color="#6d5a86"/><stop offset="1" stop-color="#241c33"/></radialGradient><linearGradient id="cur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2e4a52"/><stop offset=".45" stop-color="#5b8a8e"/><stop offset="1" stop-color="#1c3138"/></linearGradient><linearGradient id="spt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4" stop-opacity=".75"/><stop offset="1" stop-color="#fff3c4" stop-opacity=".12"/></linearGradient>';
    s += '<path d="M110 60H690V350H110Z" fill="url(#ths)"/><g fill="#352a4a"><path d="M180 350V210H230V180H262V210H300V350ZM500 350V230H540L560 196L580 230H620V350Z"/></g>' + win(196, 230, 14, 20) + win(236, 260, 14, 20) + win(552, 250, 14, 20) + win(520, 290, 14, 20, 1);
    s += '<path d="M60 350H740L800 420H0Z" fill="#8a5f3a"/><path d="M130 350L90 420M210 350L186 420M290 350L280 420M370 350L368 420M450 350L456 420M530 350L546 420M610 350L638 420M690 350L734 420" stroke="#5a3a20" stroke-width="2"/><path d="M0 420H800V450H0Z" fill="#3a2516"/>';
    s += '<ellipse cx="400" cy="378" rx="112" ry="20" fill="#fff3c4" opacity=".6"/><path class="beam2" d="M386 20L290 380C340 396 460 396 510 380L414 20Z" fill="url(#spt)"/>';
    s += '<g transform="translate(400 380)"><ellipse cx="10" cy="0" rx="46" ry="7" fill="#1a1422" opacity=".6"/><path d="M-18 -4L-12 -70H14L20 -4H6L1 -50L-4 -4Z" fill="#1a1422"/><path d="M-22 -58C-28 -100 -20 -120 0 -122C22 -120 28 -100 24 -58L36 -14C20 -26 -20 -26 -34 -14Z" fill="#3a2d52"/><path d="M4 -122C24 -118 28 -100 24 -58L36 -14C28 -22 18 -24 10 -24C16 -60 14 -96 4 -122Z" fill="#1f1830"/><path d="M-20 -108L-58 -140L-52 -148L-10 -122Z" fill="#3a2d52"/><circle cx="1" cy="-134" r="13" fill="#e8c9a4"/><path d="M-13 -136C-10 -152 14 -152 15 -134C8 -140 -4 -142 -13 -136Z" fill="#1a1422"/><g transform="translate(-62 -152) rotate(-14)"><path d="M-13 -12H13C14 8 6 16 0 17C-6 16 -14 8 -13 -12Z" fill="#f7edd6" stroke="#1a1422" stroke-width="2"/><path d="M-8 -4h5M3 -4h5M-6 6C-2 10 2 10 6 6" stroke="#1a1422" stroke-width="2.500" fill="none"/></g></g>';
    s += '<g class="curL">' + rep(5, function (i) { return '<path d="M' + (i * 36 - 4) + ' 30H' + (i * 36 + 36) + 'C' + (i * 34 + 34) + ' 160 ' + (i * 26 + 30) + ' 240 ' + (i * 30 + 32) + ' 384C' + (i * 30 + 20) + ' 392 ' + (i * 30 + 10) + ' 390 ' + (i * 30 - 2) + ' 384C' + (i * 26 - 6) + ' 240 ' + (i * 34) + ' 160 ' + (i * 36 - 4) + ' 30Z" fill="url(#cur)"/>'; }) + '</g><g class="curR" transform="translate(800 0) scale(-1 1)">' + rep(5, function (i) { return '<path d="M' + (i * 36 - 4) + ' 30H' + (i * 36 + 36) + 'C' + (i * 34 + 34) + ' 160 ' + (i * 26 + 30) + ' 240 ' + (i * 30 + 32) + ' 384C' + (i * 30 + 20) + ' 392 ' + (i * 30 + 10) + ' 390 ' + (i * 30 - 2) + ' 384C' + (i * 26 - 6) + ' 240 ' + (i * 34) + ' 160 ' + (i * 36 - 4) + ' 30Z" fill="url(#cur)"/>'; }) + '</g>';
    s += rep(8, function (i) { return '<path d="M' + i * 100 + ' 0H' + (i + 1) * 100 + 'V46C' + (i * 100 + 80) + ' 92 ' + (i * 100 + 20) + ' 92 ' + i * 100 + ' 46Z" fill="url(#cur)"/><path d="M' + i * 100 + ' 46C' + (i * 100 + 20) + ' 92 ' + (i * 100 + 80) + ' 92 ' + (i + 1) * 100 + ' 46" fill="none" stroke="' + LAMP + '" stroke-width="5"/>'; });
    s += '<path d="M0 0H800V14H0Z" fill="' + LAMP + '"/>' + rep(13, function (i) { return '<path d="M' + (40 + i * 60) + ' 430C' + (40 + i * 60) + ' 412 ' + (64 + i * 60) + ' 412 ' + (64 + i * 60) + ' 430Z" fill="#fff3c4" class="' + (i % 3 ? '' : 'flick') + '"/>'; });
  }
  return '<svg class="scene" viewBox="' + (name === 'stadt' ? '-400 -170 1600 620' : '0 0 800 450') + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' + d + '</defs>' + s + '</svg>';
}

/* IDs eindeutig machen, damit mehrere SVGs auf einer Seite sich nicht stören */
var svgCount = 0;
function uniq(svg) { var n = '_' + (++svgCount); return svg.replace(/id="([^"]+)"/g, 'id="$1' + n + '"').replace(/url\(#([^)]+)\)/g, 'url(#$1' + n + ')'); }

/* ---------- Bedienungssymbole ---------- */
var ICON = {
  back: 'M15 5L8 12L15 19', undo: 'M9 7L4 12L9 17M4 12H14C18 12 20 14.500 20 18', redo: 'M15 7L20 12L15 17M20 12H10C6 12 4 14.500 4 18', reset: 'M5 12A7 7 0 1 0 7.500 6.600M8 3V7.500H12.500',
  tip: 'M9 18H15M10 21H14M8.500 15C6 13 5.500 11 5.500 9.500A6.500 6.500 0 0 1 18.500 9.500C18.500 11 18 13 15.500 15Z', menu: 'M4 7H20M4 12H20M4 17H20', x: 'M6 6L18 18M18 6L6 18', check: 'M5 13L10 18L19 7',
  pen: 'M4 20L5 15L16 4L20 8L9 19ZM14 6L18 10', hand: 'M12 3A4 4 0 1 1 12 11A4 4 0 1 1 12 3M5 21C5 16 8 14 12 14S19 16 19 21Z', sound: 'M4 10V14H8L13 18V6L8 10ZM16 9C17.500 10.500 17.500 13.500 16 15M18.500 7C21 9.500 21 14.500 18.500 17', mute: 'M4 10V14H8L13 18V6L8 10ZM16 10L21 15M21 10L16 15'
};
function icon(n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICON[n] + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
