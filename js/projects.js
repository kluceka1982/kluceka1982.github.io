/* GlowishCoding · Projektliste. Ein neues Spiel = ein neuer Eintrag (Anleitung in README.md).

   id      Schlüssel, derselbe wie in js/versions.js und tools/update.mjs
   color   Leitfarbe der Kachel
   image   Szene aus assets/tiles (16:9, ab 320×180 für die obere Reihe, ab 240×135 für die untere)
   focus   welcher Bildteil sichtbar bleibt, wenn die Kachel das Bild beschneidet: [waagrecht, senkrecht], 0 bis 1
   tech    verwendete Technologien, in beiden Sprachen gleich
   big     true = obere Reihe, mit größerem Titel
   play    Adresse zum Spielen; ohne sie erscheint "In Arbeit"
   mobile  true = auch auf dem Smartphone spielbar, ein Schild auf dem Bild zeigt das
   source  Adresse des öffentlichen Quellcodes (optional)
   de/en   Genre, Beschreibung und Bildbeschreibung; "stage" ersetzt eine fehlende Versionsnummer */
const PROJECTS = [
  {
    id: 'biostorm',
    name: 'Biostorm',
    color: '#ff6f9c',
    image: 'assets/tiles/biostorm.png',
    focus: [0.5, 0.7],
    tech: ['JavaScript', 'PixiJS 8 (WebGL)', 'PeerJS (WebRTC)', 'Web Audio'],
    big: true,
    play: 'https://kluceka1982.github.io/biostorm/',
    mobile: true,
    source: 'https://github.com/kluceka1982/biostorm',
    de: {
      genre: 'Koop-Weltraum-Shooter',
      text: 'Zwei Piloten, ein Schwarm, das letzte Gefecht. Ihr wählt auf der Sternenkarte euren Weg durch acht Sektoren und besiegt Bosse mit Taktik statt Dauerfeuer. Allein, zu zweit an einem Rechner oder online.',
      alt: 'Zwei Raumschiffe beschießen einen riesigen, an Tentakeln aufgespannten Alien-Boss.'
    },
    en: {
      genre: 'Co-op space shooter',
      text: 'Two pilots, one swarm, the last stand. Pick your route through eight sectors on the star map and beat bosses with tactics, not just firepower. Play solo, side by side or online.',
      alt: 'Two spaceships fire at a huge alien boss suspended between tentacles.'
    }
  },
  {
    id: 'baalbarian',
    name: 'Baalbarian',
    color: '#ff9340',
    image: 'assets/tiles/baalbarian.png',
    focus: [0.75, 0.9],
    tech: ['JavaScript', 'HTML5 Canvas', 'WebGL 2', 'Web Audio'],
    big: true,
    play: 'https://kluceka1982.github.io/Baalbarian/',
    de: {
      genre: 'Arena-Brawler',
      text: 'Der rote Mond weckt die Horden der Nacht. Vier Barbaren mit eigener Kampfweise schlagen, treten und blocken sich Welle für Welle bis zum Thron des Blutgotts. Mit Blutsegen, Händler und vielen Bossen.',
      alt: 'Ein Barbar mit Hörnerhelm kämpft im dunklen Wald gegen Wölfe, einen Schildträger und einen Troll.'
    },
    en: {
      genre: 'Arena brawler',
      text: 'The red moon wakes the hordes of the night. Four barbarians, each with their own fighting style, slash, kick and block wave after wave up to the throne of the Blood God. With blood boons, a merchant and plenty of bosses.',
      alt: 'A barbarian in a horned helmet fights wolves, a shield bearer and a troll in a dark forest.'
    }
  },
  {
    id: 'alone',
    name: 'Alone',
    color: '#6fb4ff',
    image: 'assets/tiles/alone.png',
    focus: [0.6, 0.3],
    tech: ['JavaScript', 'PixiJS 8 (Canvas)', 'Web Audio', 'Vite'],
    big: true,
    play: 'https://kluceka1982.github.io/Alone-Idler/',
    mobile: true,
    source: 'https://github.com/kluceka1982/Alone-Idler',
    de: {
      genre: 'Idle-Spiel',
      text: 'Eine kleine Insel, ein Leuchtturm und du. Sammle Holz, fang Fisch, bau die Insel aus und halte das Licht am Brennen, während Tag und Nacht über die See ziehen. Auch wenn du kurz weg bist, geht die Arbeit weiter.',
      alt: 'Ein Leuchtturm wirft in der Abenddämmerung seinen Lichtkegel über die See, daneben ein Steinhaus mit hellen Fenstern, davor ein Steg mit Laternen, in der Ferne ein Felsbogen.'
    },
    en: {
      genre: 'Idle game',
      text: 'A small island, a lighthouse and you. Gather wood, catch fish, improve the island and keep the light burning while day and night drift across the sea. The work carries on even when you step away for a while.',
      alt: 'A lighthouse casts its beam across the sea at dusk, next to a stone house with lit windows, above a pier with lanterns and with a rock arch in the distance.'
    }
  },
  {
    id: 'knallermann',
    name: 'Knallermann',
    color: '#45e0c4',
    image: 'assets/tiles/knallermann.png',
    focus: [0.7, 0.5],
    tech: ['JavaScript', 'Phaser 4 (WebGL)', 'PeerJS (WebRTC)', 'Web Audio', 'Vite'],
    big: true,
    play: 'https://kluceka1982.github.io/knallermann/',
    source: 'https://github.com/kluceka1982/knallermann',
    de: {
      genre: 'Bomben-Partyspiel',
      text: 'Vier Wölfe, vier Bomben, eine verschneite Arena. Wer rausfliegt, spukt als Geist weiter und kann zurückkehren. Zu viert an einem Rechner, online oder im Turnier für bis zu zwölf Leute, Bots füllen freie Plätze.',
      alt: 'Ein blauer, ein roter und ein gelber Wolf in einer Arena aus Holzkisten und Steinblöcken, in der Mitte sprengt eine kreuzförmige Explosion mehrere Kisten.'
    },
    en: {
      genre: 'Bomb party game',
      text: 'Four wolves, four bombs, one snowy arena. If you get knocked out, you haunt the others as a ghost and can win your way back. Up to four on one computer, online or in a tournament for up to twelve, with bots for the empty seats.',
      alt: 'A blue, a red and a yellow wolf in an arena of wooden crates and stone blocks, with a cross-shaped blast breaking several crates in the middle.'
    }
  },
  {
    id: 'eboria',
    name: 'Eboria',
    color: '#8fd06a',
    image: 'assets/tiles/eboria.png',
    focus: [0.3, 0.5],
    tech: ['JavaScript', 'PixiJS 8 (WebGL)', 'HTML5 Canvas'],
    play: 'https://kluceka1982.github.io/Eboria-RPG/',
    de: {
      genre: 'Dark-Fantasy-Action-RPG',
      stage: 'Prototyp',
      text: 'Vom Dorf Eborhain durch Ruinen, düstere Wälder und alte Verliese, mit Echtzeitkampf und Erkundung von Raum zu Raum. Ein eigener Karteneditor gehört dazu.',
      alt: 'Eine Figur mit Kapuze und Schwert steht am Rand eines Marktplatzes mit Laterne und Marktstand.'
    },
    en: {
      genre: 'Dark fantasy action RPG',
      stage: 'Prototype',
      text: 'From the village of Eborhain through ruins, gloomy forests and old dungeons, with real-time combat and room-by-room exploration. Comes with its own map editor.',
      alt: 'A hooded figure with a sword stands at the edge of a market square with a lantern and a stall.'
    }
  },
  {
    id: 'crpg',
    name: 'CRPG',
    color: '#b98cff',
    image: 'assets/tiles/crpg.png',
    focus: [0.4, 0.5],
    tech: ['C++20', 'SFML 3', 'CMake'],
    de: {
      genre: 'Sci-Fi-Action-RPG',
      text: 'Arbeitstitel für ein Action-RPG mit Blick von oben. Bisher erkundest du die verbundenen Räume einer Raumstation, Kampf und Charakterwerte kommen als Nächstes.',
      alt: 'Blick von oben in einen Reaktorraum mit violett leuchtenden Maschinen und der Spielfigur.'
    },
    en: {
      genre: 'Sci-fi action RPG',
      text: 'Working title of a top-down action RPG. So far you explore the connected rooms of a space station, with combat and character stats coming next.',
      alt: 'Top-down view of a reactor room with glowing violet machines and the player character.'
    }
  },
  {
    id: 'nebelkarte',
    name: 'Nebelkarte',
    color: '#f0c25a',
    image: 'assets/tiles/nebelkarte.png',
    focus: [0.5, 0.6],
    tech: ['JavaScript', 'HTML5 Canvas', 'Web Audio', 'IndexedDB'],
    de: {
      genre: 'Werkzeug für Pen & Paper',
      text: 'Digitale Spielkarte für den Rollenspielabend: Figuren, Nebel des Krieges, Licht, Wetter und Musik. Die Spieler sehen auf dem zweiten Bildschirm nur, was sie sehen dürfen.',
      alt: 'Eine Dungeon-Karte mit Heldenfiguren und Gegnern, ringsum liegt Dunkelheit.'
    },
    en: {
      genre: 'Pen & paper tool',
      text: 'A digital battle map for role-playing nights: tokens, fog of war, lighting, weather and music. On the second screen, players only see what they are allowed to see.',
      alt: 'A dungeon map with hero and enemy tokens, surrounded by darkness.'
    }
  }
];
