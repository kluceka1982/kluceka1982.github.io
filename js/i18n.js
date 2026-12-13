/* GlowishCoding · Feste Texte der Seite in beiden Sprachen und die Wahl der Sprache. */
const TEXTS = {
  de: {
    title: 'GlowishCoding: Spiele im 16-Bit-Stil',
    skip: 'Zur Spielauswahl',
    language: 'Sprache',
    choose: 'Wähle dein Spiel',
    play: 'Spielen',
    playName: '{name} spielen',
    source: 'Quellcode',
    sourceName: 'Quellcode von {name}',
    wip: 'In Arbeit',
    version: 'Version',
    updated: 'Stand',
    tech: 'Technik',
    mobile: 'Auch auf dem Smartphone',
    keys: 'Pfeiltasten wählen, Enter startet',
    rights: 'Alle Rechte vorbehalten',
    introTitle: 'Ein Kindertraum aus Pixeln',
    introArt: 'Pixelbild in Schwarzweiß: Ein Kind sitzt im dunklen Zimmer mit einem Joystick auf dem Boden vor einem Röhrenfernseher, dessen Licht den Raum erhellt.',
    intro1: 'Als Kind in den 80ern saß ich vor flimmernden Bildschirmen, lauschte dem Piepsen der Soundchips und träumte davon, eines Tages eigene Spiele zu bauen: Welten aus Pixeln, voller Helden, Geheimnisse und Abenteuer.',
    intro2: 'Heute werden diese Träume wahr. Den Code schreibe ich gemeinsam mit Claude, die Pixelgrafiken zeichne ich selbst, Pixel für Pixel. Erst Claude macht es überhaupt möglich, all das ganz allein zu verwirklichen.',
    intro3: 'Auch die Musik entsteht von Grund auf: Note für Note komponiert für einen Synthesizer, der direkt im Code steckt. Oszillatoren, Filter, Hüllkurven und Hall formen jeden Ton, ganz wie bei den Soundchips von damals, nur mit ein paar Stimmen mehr.',
    intro4: 'Doch auch mit Claude fällt kein Spiel vom Himmel: In jedem Projekt stecken viele, viele, viele Stunden Arbeit, unzählige Ideen und jede Menge Herzblut.',
    intro5: 'Das Kind von damals vor dem Röhrenfernseher hätte es nicht für möglich gehalten.',
    intro6: 'Und jetzt bist du dran: Such dir unten ein Spiel aus, drück Start und lass dich ein Stück zurücktragen in die Zeit, in der ein flimmernder Bildschirm die ganze Welt war.'
  },
  en: {
    title: 'GlowishCoding: games in 16-bit style',
    skip: 'Skip to the games',
    language: 'Language',
    choose: 'Choose your game',
    play: 'Play',
    playName: 'Play {name}',
    source: 'Source code',
    sourceName: 'Source code of {name}',
    wip: 'In progress',
    version: 'Version',
    updated: 'Updated',
    tech: 'Built with',
    mobile: 'Also on smartphones',
    keys: 'Arrow keys to choose, Enter to start',
    rights: 'All rights reserved',
    introTitle: 'A childhood dream made of pixels',
    introArt: 'Black and white pixel art: a child sits on the floor of a dark room with a joystick, in front of a CRT television whose light fills the room.',
    intro1: 'As a kid in the 80s I sat in front of flickering screens, listened to the beeps of sound chips and dreamed of one day building games of my own: worlds made of pixels, full of heroes, secrets and adventures.',
    intro2: 'Today those dreams come true. I write the code together with Claude and draw the pixel art myself, pixel by pixel. Claude is what makes it possible at all to bring all of this to life on my own.',
    intro3: 'The music is built from scratch too: composed note by note for a synthesizer that lives right inside the code. Oscillators, filters, envelopes and reverb shape every sound, just like the sound chips back then, only with a few more voices.',
    intro4: 'Still, even with Claude no game falls from the sky: every project holds many, many, many hours of work, countless ideas and a whole lot of heart and soul.',
    intro5: 'The kid in front of that old CRT would never have believed it.',
    intro6: "And now it's your turn: pick a game below, press Start and let yourself drift back to a time when a flickering screen was the whole world."
  }
};

const LANG_KEY = 'glowishcoding.lang';

/** Gespeicherte Wahl, sonst Browsersprache: Deutsch für deutschsprachige Browser, für alle anderen Englisch. */
function startLanguage() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (TEXTS[saved]) return saved;
  } catch {
    // Speicher gesperrt (z. B. privates Fenster): dann gilt die Browsersprache
  }
  return /^de/i.test(navigator.language || '') ? 'de' : 'en';
}

function saveLanguage(lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Ohne Speicher gilt die Wahl nur bis zum Neuladen
  }
}
