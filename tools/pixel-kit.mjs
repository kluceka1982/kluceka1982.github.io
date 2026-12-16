// GlowishCoding · Gemeinsames Werkzeug für die Schwarzweißbilder der Einleitung (intro-art.mjs, workshop-art.mjs).
//
// Reines Schwarzweiß. Graustufen entstehen nur durch geordnetes Dithering (4×4 Bayer) wie im Banner.
// Ein Bild setzt light (Helligkeit) und ink (feste Pixel) und ruft am Ende save() auf.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const W = 128,
  H = 80;

/** Helligkeit 0…1 je Pixel; am Ende per Dithering auf Schwarz oder Weiß gebracht. */
export const light = new Float32Array(W * H);
/** Fest gesetzte Pixel: 0 schwarz, 1 weiß, -1 frei (dann gilt light). */
export const ink = new Int8Array(W * H).fill(-1);

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
export const set = (x, y, v) => inside(x, y) && (ink[y * W + x] = v);
export const rect = (x0, y0, x1, y1, v) => {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, v);
};
export const frame = (x0, y0, x1, y1, v) => {
  rect(x0, y0, x1, y0, v);
  rect(x0, y1, x1, y1, v);
  rect(x0, y0, x0, y1, v);
  rect(x1, y0, x1, y1, v);
};
/** Linie nach Bresenham. */
export function line(x0, y0, x1, y1, v) {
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

/** Leere Maske für eine Figur samt Formen, die sie füllen. */
export function silhouette() {
  const pixels = new Uint8Array(W * H);
  const fill = test => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (test(x + 0.5, y + 0.5)) pixels[y * W + x] = 1;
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
  return { pixels, ellipse, disc, limb };
}

/* ---------- Ausgabe ---------- */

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

/** Schreibt assets/<name>; mit Argumenten auf der Befehlszeile zusätzlich eine vergrößerte Vorschau. */
export function save(name) {
  const px = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      px[i] = ink[i] >= 0 ? ink[i] : light[i] > BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0;
    }
  }

  const file = path.join(root, 'assets', name);
  fs.writeFileSync(file, png(px, W, H));
  console.log(`${path.relative(root, file)} geschrieben (${W}×${H})`);

  const [preview, scale = '8'] = process.argv.slice(2);
  if (preview) {
    const k = Number(scale);
    const big = new Uint8Array(W * k * H * k);
    for (let y = 0; y < H * k; y++) for (let x = 0; x < W * k; x++) big[y * W * k + x] = px[((y / k) | 0) * W + ((x / k) | 0)];
    fs.writeFileSync(preview, png(big, W * k, H * k));
  }
}
