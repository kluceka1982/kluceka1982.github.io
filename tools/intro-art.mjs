// GlowishCoding · Zeichnet das Bild der Einleitung: ein Kind sitzt im dunklen Zimmer vor dem Röhrenfernseher.
//
// Aufruf: node tools/intro-art.mjs                       schreibt assets/intro.png
//        node tools/intro-art.mjs vorschau.png 8        zusätzlich eine 8-fach vergrößerte Ansicht
//
// Reines Schwarzweiß. Graustufen entstehen nur durch geordnetes Dithering (4×4 Bayer) wie im Banner.
// Das Licht kommt allein vom Bildschirm: Es fällt auf Wand und Boden und zeichnet eine helle Kante ans Kind.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const W = 128,
  H = 80;

/** Helligkeit 0…1 je Pixel; am Ende per Dithering auf Schwarz oder Weiß gebracht. */
const light = new Float32Array(W * H);
/** Fest gesetzte Pixel: 0 schwarz, 1 weiß, -1 frei (dann gilt light). */
const ink = new Int8Array(W * H).fill(-1);

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const set = (x, y, v) => inside(x, y) && (ink[y * W + x] = v);
const rect = (x0, y0, x1, y1, v) => {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, v);
};
const frame = (x0, y0, x1, y1, v) => {
  rect(x0, y0, x1, y0, v);
  rect(x0, y1, x1, y1, v);
  rect(x0, y0, x0, y1, v);
  rect(x1, y0, x1, y1, v);
};
/** Linie nach Bresenham. */
function line(x0, y0, x1, y1, v) {
  const dx = Math.abs(x1 - x0),
    dy = -Math.abs(y1 - y0),
    sx = x0 < x1 ? 1 : -1,
    sy = y0 < y1 ? 1 : -1;
  let e = dx + dy;
  for (;;) {
    set(x0, y0, v);
    if (x0 === x1 && y0 === y1) return;
    const e2 = 2 * e;
    if (e2 >= dy) (e += dy), (x0 += sx);
    if (e2 <= dx) (e += dx), (y0 += sy);
  }
}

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

const kid = new Uint8Array(W * H);
const fill = test => {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (test(x + 0.5, y + 0.5)) kid[y * W + x] = 1;
};
const ellipse = (cx, cy, rx, ry) => fill((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);
const disc = (cx, cy, r) => ellipse(cx, cy, r, r);
/** Dicker Strich von a nach b. */
const limb = (ax, ay, bx, by, r) =>
  fill((x, y) => {
    const vx = bx - ax,
      vy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
    return Math.hypot(x - ax - t * vx, y - ay - t * vy) <= r;
  });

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

/* ---------- Ausgabe ---------- */

const px = new Uint8Array(W * H);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = y * W + x;
    px[i] = ink[i] >= 0 ? ink[i] : light[i] > BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0;
  }
}

/** PNG mit zwei Farben (Palette, 1 Bit je Pixel). */
function png(bits, W, H) {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = buf => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const out = Buffer.alloc(12 + data.length);
    out.writeUInt32BE(data.length, 0);
    out.write(type, 4, 'ascii');
    data.copy(out, 8);
    out.writeUInt32BE(crc(out.subarray(4, 8 + data.length)), 8 + data.length);
    return out;
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 1; // Bittiefe
  ihdr[9] = 3; // Palette
  const rowBytes = Math.ceil(W / 8);
  const raw = Buffer.alloc((rowBytes + 1) * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) if (bits[y * W + x]) raw[y * (rowBytes + 1) + 1 + (x >> 3)] |= 0x80 >> (x & 7);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('PLTE', Buffer.from([0x00, 0x00, 0x00, 0xff, 0xff, 0xff])),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

const file = path.join(root, 'assets', 'intro.png');
fs.writeFileSync(file, png(px, W, H));
console.log(`${path.relative(root, file)} geschrieben (${W}×${H})`);

const [preview, scale = '8'] = process.argv.slice(2);
if (preview) {
  const k = Number(scale);
  const big = new Uint8Array(W * k * H * k);
  for (let y = 0; y < H * k; y++) for (let x = 0; x < W * k; x++) big[y * W * k + x] = px[((y / k) | 0) * W + ((x / k) | 0)];
  fs.writeFileSync(preview, png(big, W * k, H * k));
}
