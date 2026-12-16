// GlowishCoding · Zeichnet das Bild der Einleitung: ein Kind sitzt im dunklen Zimmer vor dem Röhrenfernseher.
//
// Aufruf: node tools/intro-art.mjs                       schreibt assets/intro.png
//        node tools/intro-art.mjs vorschau.png 8        zusätzlich eine 8-fach vergrößerte Ansicht
//
// Reines Schwarzweiß. Graustufen entstehen nur durch geordnetes Dithering (4×4 Bayer) wie im Banner.
// Das Licht kommt allein vom Bildschirm: Es fällt auf Wand und Boden und zeichnet eine helle Kante ans Kind.
import { W, H, light, ink, set, rect, frame, line, silhouette, save } from './pixel-kit.mjs';

/* ---------- Raum: Licht vom Bildschirm ---------- */

const SCREEN = { x0: 80, y0: 33, x1: 100, y1: 51 };
const glowX = (SCREEN.x0 + SCREEN.x1) / 2,
  glowY = (SCREEN.y0 + SCREEN.y1) / 2;
const HORIZON = 60; // hier trifft die Wand auf den Boden

for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    let b;
    if (y < HORIZON) {
      const d = Math.hypot(x - glowX, (y - glowY) * 1.15);
      b = 0.72 * Math.exp(-((d / 48) ** 2)) + 0.25 * Math.exp(-((d / 20) ** 2));
    } else {
      // Lichtfleck auf dem Boden vor dem Gerät, nach vorn breiter
      const t = (y - HORIZON) / (H - HORIZON);
      const rx = 38 + 30 * t;
      b = 0.95 * Math.exp(-(((x - glowX + 10 * t) / rx) ** 2) - (((y - 68) / 11) ** 2));
    }
    light[y * W + x] = b;
  }
}
// Fußleiste: eine dunkle Fuge zwischen Wand und Boden
for (let x = 0; x < W; x++) light[HORIZON * W + x] *= 0.35;

/* ---------- Fernseher auf dem Schränkchen ---------- */

// Schränkchen
rect(70, 57, 117, 63, 0);
rect(70, 56, 117, 56, 1); // beleuchtete Oberkante
frame(70, 56, 117, 63, 1);
rect(73, 64, 74, 65, 0); // Füße
rect(113, 64, 114, 65, 0);
line(93, 58, 93, 62, 1); // zwei Türen
set(90, 60, 1);
set(96, 60, 1);

// Gehäuse
rect(76, 29, 113, 55, 0);
frame(76, 29, 113, 55, 1);
set(76, 29, -1), set(113, 29, -1), set(76, 55, -1), set(113, 55, -1); // runde Ecken
// Holzmaserung als lockere Punkte
for (let y = 31; y <= 53; y += 3) for (let x = 104; x <= 111; x++) if ((x * 7 + y * 3) % 11 === 0) set(x, y, 1);

// Bildschirm mit gewölbten Ecken und schwarzem Rand
rect(SCREEN.x0 - 2, SCREEN.y0 - 2, SCREEN.x1 + 2, SCREEN.y1 + 2, 0);
for (let y = SCREEN.y0; y <= SCREEN.y1; y++) {
  for (let x = SCREEN.x0; x <= SCREEN.x1; x++) {
    const cx = Math.min(x - SCREEN.x0, SCREEN.x1 - x),
      cy = Math.min(y - SCREEN.y0, SCREEN.y1 - y);
    if (cx + cy < 2) continue; // abgerundete Röhrenecken
    ink[y * W + x] = 1; // die Röhre leuchtet voll
  }
}
// Das Spiel im Fernseher: Boden, Plattform mit Fragezeichenblock, kleiner Held mitten im Sprung
rect(SCREEN.x0 + 1, 48, SCREEN.x1 - 1, 48, 0);
for (let x = SCREEN.x0 + 2; x < SCREEN.x1 - 1; x += 3) set(x, 49, 0);
rect(90, 40, 97, 40, 0); // Plattform
frame(93, 36, 96, 39, 0); // Block
set(94, 37, 0), set(95, 38, 0);
// Held (3×5) in der Luft
set(85, 40, 0);
rect(84, 41, 86, 43, 0);
set(84, 44, 0), set(86, 44, 0);
// Münze über ihm
set(85, 37, 0);
set(85, 36, 0);

// Drehknöpfe und Lautsprecher
const knob = (cx, cy) => {
  rect(cx - 1, cy - 2, cx + 1, cy + 2, 1);
  rect(cx - 2, cy - 1, cx + 2, cy + 1, 1);
  set(cx, cy, 0), set(cx, cy - 1, 0);
};
knob(107, 35);
knob(107, 42);
for (let y = 47; y <= 52; y += 2) rect(105, y, 110, y, 1);

// Zimmerantenne: schwarz mit hellem Saum, damit sie sich vom Lichtschein abhebt
const antenna = v => {
  line(91, 28, 84, 15, v);
  line(98, 28, 104, 14, v);
  rect(90, 27, 99, 28, v);
  rect(83, 14, 84, 15, v);
  rect(104, 13, 105, 14, v);
};
const keep = ink.slice();
for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1]]) {
  const shifted = (x0, y0, x1, y1) => line(x0 + dx, y0 + dy, x1 + dx, y1 + dy, 1);
  shifted(91, 28, 84, 15);
  shifted(98, 28, 104, 14);
}
rect(82, 13, 85, 16, 1);
rect(103, 12, 106, 15, 1);
// das Gehäuse bleibt, wie es war
for (let y = 29; y < H; y++) for (let x = 0; x < W; x++) ink[y * W + x] = keep[y * W + x];
antenna(0);

/* ---------- Kind, im Schneidersitz, Blick zum Fernseher ---------- */

const { pixels: kid, ellipse, disc, limb } = silhouette();

ellipse(54, 70.6, 12, 3.4); // gekreuzte Beine
disc(63.5, 68.8, 2.4); // Knie
ellipse(48, 68, 5.6, 4.4); // Po
limb(48, 66, 52, 53, 5); // Rücken, leicht nach vorn gebeugt
limb(53, 52, 54, 48, 2.4); // Hals
disc(54.5, 43, 6.4); // großer Kinderkopf
ellipse(50, 42.5, 2.6, 4); // Hinterkopf
disc(60.9, 44.6, 1); // Stupsnase
limb(53, 36.8, 54.5, 34.4, 0.9); // Haarwirbel
limb(54.5, 34.4, 57, 35, 0.7);
limb(55, 52, 60, 60, 1.9); // Arm zum Joystick
limb(60, 60, 63, 61, 1.8);

// Das Kind ist eine reine Silhouette vor dem Lichtschein
for (let i = 0; i < W * H; i++) if (kid[i]) ink[i] = 0;

// Joystick im Schoß: Sockel mit Feuerknopf, Knüppel mit Kugel
rect(62, 62, 68, 64, 0);
set(63, 63, 1);
line(66, 61, 67, 57, 0);
rect(66, 55, 68, 56, 0);

// Kabel schlängelt sich über den Boden zum Fernseher
let prev = null;
for (let i = 0; i <= 60; i++) {
  const t = i / 60;
  const x = Math.round((1 - t) ** 2 * 68 + 2 * (1 - t) * t * 76 + t * t * 84);
  const y = Math.round((1 - t) ** 2 * 64 + 2 * (1 - t) * t * 77 + t * t * 63);
  if (prev) line(prev[0], prev[1], x, y, 0);
  prev = [x, y];
}

save('intro.png');
