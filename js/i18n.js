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
    keys: 'Pfeiltasten wählen, Enter startet'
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
    keys: 'Arrow keys to choose, Enter to start'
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
