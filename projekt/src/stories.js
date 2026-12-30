/* ============================================================
   Fallakten. Platzhalter: {O}/{o} Opfer, {M}/{m} Mörder,
   {R} Rolle des Opfers mit Artikel.
   {R} steht immer als Beisatz im Nominativ.
   ============================================================ */
var ROLES = {
  berghotel: [['Koch', 'Köchin'], ['Bergführer', 'Bergführerin'], ['Hotelier', 'Hotelière'], ['Skilehrer', 'Skilehrerin'], ['Portier', 'Portière'], ['Kurarzt', 'Kurärztin'], ['Pianist', 'Pianistin'], ['Seilbahnwart', 'Seilbahnwartin'], ['Geologe', 'Geologin']],
  nachtzug: [['Schaffner', 'Schaffnerin'], ['Lokführer', 'Lokführerin'], ['Diplomat', 'Diplomatin'], ['Barkeeper', 'Barkeeperin'], ['Kurier', 'Kurierin'], ['Sänger', 'Sängerin'], ['Uhrmacher', 'Uhrmacherin'], ['Romanautor', 'Romanautorin'], ['Kartenspieler', 'Kartenspielerin']],
  museum: [['Kurator', 'Kuratorin'], ['Restaurator', 'Restauratorin'], ['Nachtwächter', 'Nachtwächterin'], ['Mäzen', 'Mäzenin'], ['Archäologe', 'Archäologin'], ['Kunsthändler', 'Kunsthändlerin'], ['Archivar', 'Archivarin'], ['Gutachter', 'Gutachterin'], ['Fotograf', 'Fotografin']],
  weingut: [['Winzer', 'Winzerin'], ['Kellermeister', 'Kellermeisterin'], ['Önologe', 'Önologin'], ['Küfer', 'Küferin'], ['Sommelier', 'Sommelière'], ['Gutsverwalter', 'Gutsverwalterin'], ['Weinhändler', 'Weinhändlerin'], ['Notar', 'Notarin'], ['Etikettenmaler', 'Etikettenmalerin']],
  theater: [['Regisseur', 'Regisseurin'], ['Souffleur', 'Souffleuse'], ['Bühnenbildner', 'Bühnenbildnerin'], ['Schauspieler', 'Schauspielerin'], ['Kritiker', 'Kritikerin'], ['Beleuchter', 'Beleuchterin'], ['Garderobier', 'Garderobiere'], ['Dirigent', 'Dirigentin'], ['Inspizient', 'Inspizientin']]
};
var STORIES = {
  berghotel: [
    { t: 'Der letzte Schnee', ort: 'Hotel Firnblick, 1940 m ü. M.', zeit: '23.40 Uhr',
      i: 'Seit drei Tagen ist das Hotel Firnblick eingeschneit, die Seilbahn steht still. Als der Generator kurz aussetzt, liegt {O}, {R}, danach reglos am Boden. Niemand ist gekommen, niemand ist gegangen.',
      m: ['{o} wollte am Morgen verkünden, dass das Hotel verkauft wird. {M} hatte das ganze Ersparte hineingesteckt, ohne je einen Vertrag zu sehen.', '{o} hatte herausgefunden, wer die Lawinensperre am Nordhang manipuliert hatte. {M} brauchte nur zwei Minuten Dunkelheit.'],
      f: 'Der Generator ist nicht ausgefallen. Jemand hat den Schalter gedrückt, und am Schalter klebt noch Skiwachs.' },
    { t: 'Zimmer ohne Aussicht', ort: 'Grandhotel Gletscherhorn', zeit: '06.15 Uhr',
      i: 'Ein Nebelmorgen im Grandhotel Gletscherhorn. Das Frühstück ist gedeckt, doch {O}, {R}, erscheint nicht. Die Gästeliste ist kurz, die Liste der Lügen deutlich länger.',
      m: ['{o} erpresste seit Jahren die halbe Belegschaft. {M} zahlte immer pünktlich, bis zur Rechnung von gestern.', '{o} hatte ein altes Testament gefunden, das den Besitz am Gletscher neu verteilt hätte. {M} stand nicht mehr darin.'],
      f: 'Der Nebel hat die Fenster von aussen beschlagen. Nur eines wurde von innen abgewischt, genau auf Augenhöhe.' },
    { t: 'Das kalte Seil', ort: 'Berghaus Kaltenegg', zeit: '21.05 Uhr',
      i: 'Im Berghaus Kaltenegg wird das Jubiläum der Erstbesteigung gefeiert. Kurz vor der Rede verstummt die Musik, und {O}, {R}, hält sie nie. Auf dem Boden liegt ein sauber durchtrenntes Seil.',
      m: ['Vor zwanzig Jahren stand nicht {o} zuerst auf dem Gipfel, sondern {M}. Heute sollte die Lüge auch noch in Bronze gegossen werden.', '{o} wollte in der Rede sagen, wessen Fehler damals ein Leben gekostet hat. {M} kannte das Manuskript.'],
      f: 'Der Schnitt im Seil ist frisch, der Knoten daneben uralt. So knüpft ihn nur, wer damals dabei war.' },
    { t: 'Stille über Firn', ort: 'Kurhotel Alpenruh', zeit: '02.30 Uhr',
      i: 'Das Kurhotel Alpenruh verspricht absolute Stille, und in dieser Nacht hält es Wort. {O}, {R}, wird nach dem letzten Rundgang tot aufgefunden. Im Schnee vor dem Haus gibt es keine einzige Spur.',
      m: ['{o} wusste, dass das heilende Quellwasser aus der Leitung kommt. {M} verdiente an jeder Flasche mit.', '{M} und {o} teilten ein Konto und ein Geheimnis. Als {o} beides auflösen wollte, blieb nur noch eine Lösung.'],
      f: 'In der Stille hört man alles, sogar eine Standuhr, die jemand um zwanzig Minuten zurückgestellt hat.' }
  ],
  nachtzug: [
    { t: 'Endstation Mitternacht', ort: 'Nachtexpress 471, kurz vor der Grenze', zeit: '00.00 Uhr',
      i: 'Der Nachtexpress 471 rollt ohne Halt durch die Dunkelheit. Punkt Mitternacht zieht jemand die Notbremse, und {O}, {R}, steht nicht mehr auf. Bis zur Grenze bleibt genug Zeit für eine einzige richtige Frage.',
      m: ['Im Koffer von {o} lagen Pläne, für die zwei Länder bezahlt hätten. {M} hatte bereits kassiert und konnte nicht liefern.', '{o} reiste unter falschem Namen, genau wie {M}. Nur eine der beiden Tarnungen durfte die Grenze erreichen.'],
      f: 'Die Notbremse trägt einen halben Handschuhabdruck. Der passende Handschuh steckt in einer sehr vornehmen Manteltasche.' },
    { t: 'Das leere Abteil', ort: 'Transalpin, Wagen 9', zeit: '03.12 Uhr',
      i: 'Im Transalpin ist Abteil 14 gebucht, bezahlt und leer. Dafür liegt {O}, {R}, zwei Wagen weiter und wird die Reise nicht beenden. Alle Türen nach draussen waren die ganze Nacht verriegelt.',
      m: ['Abteil 14 gab es nur auf dem Papier, als Versteck für Schmuggelware. {o} wollte es melden, {M} hatte es gebucht.', '{o} gewann beim Kartenspiel ein ganzes Haus. {M} hatte es gesetzt, ohne dass die Familie davon wusste.'],
      f: 'Zwei Fahrkarten, dieselbe Lochung, dieselbe Minute. Wer beide in der Hand hatte, lügt über den ganzen Abend.' },
    { t: 'Signal auf Rot', ort: 'Schlafwagenzug Aurora', zeit: '01.47 Uhr',
      i: 'Auf offener Strecke zwingt ein rotes Signal den Schlafwagenzug Aurora zum Halten. Elf Minuten steht er still, und in dieser Zeit stirbt {O}, {R}. Laut Stellwerk war das Signal die ganze Nacht grün.',
      m: ['{o} hatte {M} vor Jahren ins Gefängnis gebracht, für eine Tat, die ein anderer beging. Elf Minuten waren lange genug geplant.', '{o} trug einen Umschlag mit den Namen aller Bestochenen bei sich. Der erste Name auf der Liste war {M}.'],
      f: 'Eine rote Laterne, noch warm, liegt unter einem Sitz. Der Docht riecht nach dem Parfum einer einzigen Person.' },
    { t: 'Der stumme Fahrgast', ort: 'Winterexpress nach Osten', zeit: '22.20 Uhr',
      i: 'Seit der Abfahrt hat {O}, {R}, mit niemandem gesprochen. Nach dem dritten Tunnel wird klar, warum es auch dabei bleibt. Im Winterexpress will niemand etwas gehört haben.',
      m: ['{o} schwieg, um {M} zu schützen. {M} glaubte nicht, dass das bis zum nächsten Bahnhof hält.', '{o} hatte {M} am Bahnsteig wiedererkannt, trotz neuer Papiere und neuer Haarfarbe. Ein Blick hat gereicht.'],
      f: 'Drei Tunnel, dreimal Dunkelheit. Aber nur einmal brannte im Abteil nebenan ein Streichholz.' }
  ],
  museum: [
    { t: 'Die falsche Göttin', ort: 'Museum am Lindenplatz', zeit: '20.45 Uhr',
      i: 'Zur Eröffnung strömt die ganze Stadt ins Museum am Lindenplatz. Als der Saal sich leert, liegt {O}, {R}, neben dem Prunkstück der Sammlung. Die Statue lächelt, als wüsste sie mehr.',
      m: ['Die Göttin ist eine Fälschung, und {o} konnte es beweisen. {M} hatte das Echtheitszertifikat unterschrieben.', '{o} hatte die echte Statue längst wiedergefunden, im Privathaus von {M}. Die Einladung zur Aussprache war eine Falle.'],
      f: 'Am Sockel klebt frischer Gips, kaum älter als die Einladungskarten. Göttinnen altern sonst besser.' },
    { t: 'Nachtwache', ort: 'Naturhistorisches Haus Sternberg', zeit: '02.08 Uhr',
      i: 'Um 02.08 Uhr bleiben im Haus Sternberg alle Überwachungsuhren stehen. Als sie wieder laufen, fehlt nichts, ausser einem Menschenleben: {O}, {R}. Der Alarm war von innen abgeschaltet.',
      m: ['Jede Nacht verschwand ein kleines Stück aus dem Depot. {o} führte heimlich Buch, und jede Zeile führte zu {M}.', '{o} hatte den Code für den Alarm nur einer Person verraten, aus Vertrauen. {M} hat es verkauft.'],
      f: 'Vier Ziffern schalten den Alarm ab. Auf den Tasten liegt Staub, nur auf vier davon nicht.' },
    { t: 'Rahmen ohne Bild', ort: 'Kunsthalle Obertor', zeit: '17.55 Uhr',
      i: 'Fünf Minuten vor Schliessung hängt in der Kunsthalle Obertor ein leerer Rahmen. Davor liegt {O}, {R}, mit einem Rest blauer Farbe an den Fingern. Die Ausgänge sind sofort verriegelt worden.',
      m: ['Unter dem gestohlenen Bild lag ein zweites, viel wertvolleres. {o} hatte es entdeckt und nur {M} davon erzählt.', '{o} hatte das Bild selbst gemalt und wollte endlich die Anerkennung. {M} hatte es als alten Meister verkauft.'],
      f: 'Blaue Farbe trocknet langsam. Sie sitzt noch an einem Manschettenknopf, dort, wo man selbst nie hinsieht.' },
    { t: 'Das Lächeln der Mumie', ort: 'Antikensammlung Rosenegg', zeit: '19.30 Uhr',
      i: 'Die Antikensammlung Rosenegg öffnet zum ersten Mal den Sarkophag aus Saal 3. Statt Applaus folgt ein Schrei, denn darin liegt {O}, {R}. Den Fluch hat das Haus schnell ausgeschlossen, die Anwesenden nicht.',
      m: ['Der Sarkophag diente jahrelang als Schmuggelkiste. {o} öffnete ihn einen Tag zu früh, und {M} stand daneben.', '{o} wollte die Sammlung an ihr Ursprungsland zurückgeben. {M} hatte die besten Stücke schon einem Käufer versprochen.'],
      f: 'Dreitausend Jahre alter Staub ist hellgrau. Der Staub auf einem gewissen Paar Schuhe auch.' }
  ],
  weingut: [
    { t: 'Ein später Jahrgang', ort: 'Weingut Sonnhalde', zeit: '18.20 Uhr',
      i: 'Auf dem Weingut Sonnhalde wird der Jahrhundertwein verkostet. {O}, {R}, nimmt den ersten Schluck und kippt lautlos um. Das Glas ist leer, die Flasche trägt kein Etikett.',
      m: ['Der Jahrhundertwein war billiger Verschnitt. {o} hätte es beim zweiten Schluck gemerkt, {M} sorgte für keinen zweiten.', '{o} hatte die Rebberge heimlich überschrieben bekommen. {M} pflegte sie seit dreissig Jahren und erfuhr es aus der Zeitung.'],
      f: 'Der Korken wurde zweimal gezogen. Der Korkenzieher dazu fehlt in der Schublade und steckt in einer Jackentasche.' },
    { t: 'Unter den Reben', ort: 'Domaine Les Tilleuls', zeit: '05.50 Uhr',
      i: 'Im Morgengrauen soll auf der Domaine Les Tilleuls die Lese beginnen. Doch {O}, {R}, erscheint nicht zur Einteilung, und die Hunde sind verdächtig still. Am Tor hängt noch die Laterne der letzten Nacht.',
      m: ['Unter der alten Parzelle liegt etwas begraben, das {o} beim Umpflügen gefunden hätte. {M} hat es selbst dort vergraben.', '{o} wollte an einen Baukonzern verkaufen. {M} hatte dem sterbenden Vater versprochen, dass das nie geschieht.'],
      f: 'Die Hunde bellen jeden Fremden an. In dieser Nacht haben sie geschwiegen, denn sie kannten die Schritte.' },
    { t: 'Der letzte Tropfen', ort: 'Kellerei Goldwand', zeit: '22.10 Uhr',
      i: 'Eine Gewitternacht über der Kellerei Goldwand. Im Donner hört niemand, wie {O}, {R}, zum letzten Mal um Hilfe ruft. Aus einem angestochenen Fass läuft noch immer Rotwein über die Steinplatten.',
      m: ['Im Fass lag seit Jahren das Schwarzgeld der Kellerei. {o} hatte es angestochen, und {M} kam eine Minute zu spät für eine Ausrede.', '{o} hatte das Rezept der Hauscuvée an die Konkurrenz verkauft. {M} hatte es ein Leben lang entwickelt.'],
      f: 'Die Weinspur endet mitten im Raum. Wer dort stand, trägt sie jetzt an der Sohle nach oben.' },
    { t: 'Bittere Mandel', ort: 'Schlossgut Rebstein', zeit: '15.35 Uhr',
      i: 'Das Schlossgut Rebstein feiert eine Verlobung. Beim Anstossen riecht es ganz leicht nach Mandeln, und {O}, {R}, sinkt vom Stuhl. Alle haben aus derselben Karaffe getrunken.',
      m: ['Die Verlobung hätte zwei Güter vereint und {M} enterbt. {o} hatte den Ehevertrag aufgesetzt.', '{M} liebte {o} seit einem Sommer vor langer Zeit. Die Rede beim Anstossen galt jemand anderem.'],
      f: 'Nicht der Wein war vergiftet, sondern der Rand eines einzigen Glases. Und jemand hat die Gläser verteilt.' }
  ],
  theater: [
    { t: 'Vorhang für einen Toten', ort: 'Theater zur Laterne', zeit: '21.17 Uhr',
      i: 'Im Theater zur Laterne läuft der dritte Akt, und das Publikum tobt. Nur {O}, {R}, verbeugt sich nicht mehr. Die Requisitenpistole war geladen, und niemand will sie berührt haben.',
      m: ['{o} hatte die Hauptrolle für die Tournee neu vergeben. {M} erfuhr es aus dem gedruckten Programmheft.', '{o} spielte die Schurkenrolle zu gut, denn der Text handelte von {M}. Das Publikum hätte es am nächsten Tag verstanden.'],
      f: 'Der Schuss fiel eine Zeile zu früh. Wer den Text auswendig konnte, hätte gewartet, wer ihn fürchtete, nicht.' },
    { t: 'Die dritte Klingel', ort: 'Stadttheater Aurelia', zeit: '19.58 Uhr',
      i: 'Zweimal hat es im Stadttheater Aurelia geklingelt, das dritte Mal bleibt aus. {O}, {R}, wird kurz vor der Premiere tot gefunden. Im Saal warten achthundert Menschen, hinter der Bühne wartet jemand auf sein Alibi.',
      m: ['{o} wollte die Premiere absagen und den Grund nennen. {M} hatte die Subventionen längst verspielt.', '{M} hatte das Stück geschrieben, auf dem Plakat stand der Name von {o}. Der Applaus wäre unerträglich gewesen.'],
      f: 'Die Klingelschnur wurde abgeschnitten, sauber und auf Schulterhöhe. Die passende Schere hängt am falschen Haken.' },
    { t: 'Der Mann im Souffleurkasten', ort: 'Kammerspiele Rosshof', zeit: '20.33 Uhr',
      i: 'In den Kammerspielen Rosshof flüstert eine Stimme aus dem Kasten den falschen Text. Sekunden später geht das Licht aus, und {O}, {R}, ist tot. Das Ensemble schwört, die Stimme nicht erkannt zu haben.',
      m: ['Der falsche Text war ein Geständnis, das {o} erzwingen wollte. {M} hat zugehört und die Hand am Lichtschalter gehabt.', '{o} hatte Liebesbriefe gefunden, die das Ensemble zerrissen hätten. Alle trugen die Handschrift von {M}.'],
      f: 'Im Kasten liegt ein Textbuch, falsch herum aufgeschlagen. Nur eine Person hier liest es von dieser Seite.' },
    { t: 'Maskenspiel', ort: 'Varieté Mondschein', zeit: '23.55 Uhr',
      i: 'Maskenball im Varieté Mondschein. Um Mitternacht sollen alle Masken fallen, doch {O}, {R}, wird fünf Minuten vorher tot entdeckt. Unter einer der übrigen Masken schwitzt jemand ganz gewaltig.',
      m: ['Um Mitternacht hätte {o} gezeigt, wer sich hinter dem berühmten Phantom verbirgt. {M} trug die Maske schon zu lange.', '{o} hatte in der Kasse des Varietés eine Lücke gefunden, genau so gross wie die Schulden von {M}.'],
      f: 'Alle Masken sind mit Seidenband gebunden, eine mit doppeltem Knoten. So bindet, wer nicht erkannt werden darf.' }
  ]
};

/* baut den Text einer Akte für ein konkretes Rätsel */
function caseFile(P) {
  var S = P.diff === 'tutorial' ? { t: 'Der erste Fall', ort: 'Berghaus Anfang', zeit: '20.15 Uhr',
      i: 'Dein erster Abend bei der Kripo, und schon klingelt das Telefon. {O}, {R}, liegt tot in der Bibliothek. Drei Verdächtige, drei Räume, und deine Vorgesetzte schaut dir über die Schulter.',
      m: ['{o} hatte ein ausgeliehenes Buch nie zurückgegeben. Darin lag ein Brief, den {M} um jeden Preis zurückhaben wollte.'], f: 'Zwischen zwei Regalen fehlt genau ein Band. Er liegt unter dem Bett, mitsamt dem Brief.' }
    : /^mond-/.test(P.seed) ? egoStory(P)
    : /^schatten-/.test(P.seed) ? { t: 'Der Schatten', ort: 'Adresse unbekannt', zeit: '00.00 Uhr',
      i: 'Zwölf Karten, zwölf Spuren, eine Einladung. Als du eintriffst, ist {O}, {R}, bereits tot, und alle Türen fallen ins Schloss. Eine dieser Personen hat jeden deiner Fälle geschrieben.',
      m: ['{M} war früher selbst bei der Mordkommission und wurde vergessen. Jeder Fall war eine Prüfung, und du hast sie alle bestanden. {o} wusste davon und wollte reden.', '{M} hat Fremden Pläne für den perfekten Mord verkauft. Nur eine Person hat die Handschrift erkannt: {o}.'],
      f: 'In der Manteltasche steckt ein Stapel schwarzer Karten. Die Tinte auf der obersten ist noch feucht.' }
    : STORIES[P.theme][P.story];
  var V = P.N - 1, roles = TR.Rng(P.seed + '|rollen').shuffle(ROLES[P.theme].slice()).slice(0, P.N);
  var role = function (p) { return P.people[p].r || roles[p][P.people[p].g === 'f' ? 1 : 0]; };
  var full = function (p) { return (P.people[p].n + ' ' + P.people[p].sn).trim(); };
  var K = P.killer;
  function fill(s) {
    return s.replace(/\{O\}/g, full(V)).replace(/\{o\}/g, P.people[V].n).replace(/\{M\}/g, full(K)).replace(/\{m\}/g, P.people[K].n)
      .replace(/\{R\}/g, (P.people[V].g === 'f' ? 'die ' : 'der ') + role(V));
  }
  return { title: S.t, place: S.ort, time: S.zeit, intro: fill(S.i), motive: fill(S.m[P.diff === 'tutorial' || S.m.length < 2 ? 0 : P.motive]), clue: S.f, role: role, full: full };
}
