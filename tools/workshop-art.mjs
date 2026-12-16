// GlowishCoding · Zeichnet das Bild zur zweiten Box: Das Kind von damals ist groß und baut nachts sein eigenes Spiel.
//
// Aufruf: node tools/workshop-art.mjs                    schreibt assets/workshop.png
//        node tools/workshop-art.mjs vorschau.png 8     zusätzlich eine 8-fach vergrößerte Ansicht
//
// Gegenstück zu intro-art.mjs und deshalb gespiegelt: Die beiden Figuren schauen einander an.
// Auf dem Bildschirm springt derselbe Held wie damals im Fernseher, daneben steht jetzt sein Code.
import { W, H, light, ink, set, rect, frame, line, silhouette, save } from './pixel-kit.mjs';

/* ---------- Raum: Licht vom Bildschirm ---------- */

const SCREEN = { x0: 17, y0: 28, x1: 51, y1: 48 };
const glowX = (SCREEN.x0 + SCREEN.x1) / 2,
  glowY = (SCREEN.y0 + SCREEN.y1) / 2;
const HORIZON = 66; // hier trifft die Wand auf den Boden

for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    let b;
    if (y < HORIZON) {
      const d = Math.hypot(x - glowX, (y - glowY) * 1.1);
      b = 0.66 * Math.exp(-((d / 62) ** 4)) + 0.28 * Math.exp(-((d / 24) ** 2));
    } else {
      const t = (y - HORIZON) / (H - HORIZON);
      b = 0.9 * Math.exp(-(((x - glowX - 20) / (50 + 20 * t)) ** 2) - (((y - 72) / 11) ** 2));
    }
    light[y * W + x] = b;
  }
}
for (let x = 0; x < W; x++) light[HORIZON * W + x] *= 0.35; // Fußleiste

/** Zeichnet Dinge schwarz mit hellem Saum, damit sie sich vom Raster der Wand abheben. */
function outlined(draw) {
  const before = ink.slice();
  ink.fill(-1);
  draw();
  const shape = ink.slice();
  ink.set(before);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (shape[y * W + x] >= 0) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) set(x + dx, y + dy, 1);
  shape.forEach((v, i) => v >= 0 && (ink[i] = v));
}

/* ---------- Fenster mit Nachthimmel ---------- */

rect(98, 9, 121, 37, 0);
frame(98, 9, 121, 37, 1);
line(98, 23, 121, 23, 1); // Sprossen
line(109, 9, 109, 37, 1);
rect(96, 38, 123, 39, 1); // Fensterbrett
// Mondsichel
for (let y = 11; y <= 21; y++)
  for (let x = 111; x <= 120; x++)
    if (Math.hypot(x - 115, y - 16) <= 3.6 && Math.hypot(x - 117, y - 15) > 3.2) set(x, y, 1);
for (const [x, y] of [[101, 13], [105, 19], [103, 28], [107, 33], [113, 27], [118, 31], [119, 12]]) set(x, y, 1);

/* ---------- Regal mit Andenken ---------- */

outlined(() => {
  // Der Joystick von damals
  rect(17, 12, 26, 15, 0);
  rect(19, 13, 20, 13, 1);
  rect(22, 8, 22, 11, 0);
  rect(21, 5, 23, 7, 0);
  // Ein Kolben für die Experimente, es blubbert
  [
    '..#....',
    '....#..',
    '.......',
    '.#####.',
    '..#.#..',
    '..#.#..',
    '..#.#..',
    '.#...#.',
    '.#...#.',
    '#.....#',
    '#######',
    '##.####',
    '####.##',
    '#######'
  ].forEach((row, y) => [...row].forEach((c, x) => c === '#' && set(34 + x, 2 + y, 0)));
  // Das Glas ist durchsichtig und hell
  for (const [x0, x1, y] of [[37, 37, 6], [37, 37, 7], [37, 37, 8], [36, 38, 9], [36, 38, 10], [35, 39, 11]]) rect(x0, y, x1, y, 1);
  set(36, 13, 1), set(38, 14, 1);
});
rect(13, 16, 47, 17, 0);
rect(13, 18, 47, 18, 1); // von unten beleuchtet

/* ---------- Schreibtisch und Bildschirm ---------- */

rect(3, 55, 72, 58, 0);
frame(3, 54, 72, 58, 1); // beleuchtete Kanten
rect(6, 59, 8, 75, 0); // Beine
rect(60, 59, 62, 75, 0);

rect(31, 51, 37, 53, 0); // Fuß
rect(27, 53, 41, 53, 0);
rect(14, 25, 54, 51, 0); // Gehäuse
frame(14, 25, 54, 51, 1);
for (const [x, y] of [[14, 25], [54, 25], [14, 51], [54, 51]]) set(x, y, -1);
rect(SCREEN.x0, SCREEN.y0, SCREEN.x1, SCREEN.y1, 1); // leuchtet voll

// Links der Code: Einzug und Länge je Zeile
[[0, 8], [2, 9], [2, 5], [4, 8], [4, 6], [2, 3], [0, 2], [0, 10], [2, 7]].forEach(([indent, length], row) => {
  const y = SCREEN.y0 + 2 + row * 2;
  rect(SCREEN.x0 + 2 + indent, y, SCREEN.x0 + 1 + Math.min(indent + length, 12), y, 0);
});
rect(32, SCREEN.y0, 32, SCREEN.y1, 0);

// Rechts das Spiel: Boden, Plattform mit Block, der Held im Sprung nach seiner Münze
rect(34, 45, 50, 45, 0);
for (let x = 35; x < 50; x += 3) set(x, 46, 0);
rect(43, 37, 49, 37, 0);
frame(45, 33, 48, 36, 0);
set(46, 34, 0), set(47, 35, 0);
set(37, 37, 0);
rect(36, 38, 38, 40, 0);
set(36, 41, 0), set(38, 41, 0);
set(37, 33, 0), set(37, 34, 0);

// Tastatur und dampfende Tasse
rect(57, 52, 67, 53, 0);
outlined(() => {
  rect(5, 48, 9, 53, 0);
  set(10, 49, 0), set(11, 50, 0), set(11, 51, 0), set(10, 52, 0);
  set(6, 45, 0), set(7, 44, 0), set(6, 43, 0), set(7, 42, 0);
});
rect(3, 54, 72, 54, 1); // Tischkante liegt vor dem Saum

/* ---------- Figur am Schreibtisch, Blick zum Bildschirm ---------- */

const { pixels: figure, ellipse, disc, limb } = silhouette();

limb(88, 64, 88, 51, 5); // Rücken
limb(87.5, 51, 85, 46, 4.6); // Schultern, leicht nach vorn
limb(84.5, 43, 83.5, 39, 2.5); // Hals
ellipse(82.5, 33, 5.9, 6.4); // Kopf
ellipse(86, 32, 3.4, 4.8); // Hinterkopf
disc(76.4, 34.8, 1); // Nase
limb(84, 27, 82.5, 24.6, 0.9); // derselbe Haarwirbel wie damals
limb(82.5, 24.6, 80, 25.2, 0.7);
limb(83, 47, 77, 53, 2); // Arm zur Tastatur
limb(77, 53, 67, 51, 1.6);
limb(88, 64, 74, 63.5, 3.2); // Oberschenkel
limb(74, 64, 75, 74, 2.2); // Unterschenkel
limb(75, 75, 70, 75.4, 1.5); // Fuß
for (let i = 0; i < W * H; i++) if (figure[i]) ink[i] = 0;

// Stuhl: Lehne, Sitz, Säule, Rollen
rect(96, 46, 97, 66, 0);
rect(98, 46, 98, 67, 1); // Mondlicht auf der Lehne
rect(80, 68, 97, 69, 0);
rect(88, 70, 89, 75, 0);
rect(81, 75, 96, 76, 0);
rect(81, 77, 82, 78, 0);
rect(95, 77, 96, 78, 0);

save('workshop.png');
