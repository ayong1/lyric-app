// Pure Node.js PNG icon generator - no external dependencies
const zlib = require('zlib');
const fs = require('fs');

const SIZE = 1024;
const OUTPUT = 'assets/icon.png';

// ---- PNG Helpers ----
function crc32(buf) {
  let table = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function createChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function createIHDR() {
  const buf = Buffer.alloc(13);
  buf.writeUInt32BE(SIZE, 0);   // width
  buf.writeUInt32BE(SIZE, 4);   // height
  buf.writeUInt8(8, 8);         // bit depth
  buf.writeUInt8(2, 9);         // color type: RGB
  buf.writeUInt8(0, 10);        // compression
  buf.writeUInt8(0, 11);        // filter method
  buf.writeUInt8(0, 12);        // interlace
  return createChunk('IHDR', buf);
}

// ---- Drawing ----
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v) { return Math.max(0, Math.min(255, Math.round(v))); }

function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  let r, g, b;
  if (h < 60) { r = c; g = x; b = 0; }
  else if (h < 120) { r = x; g = c; b = 0; }
  else if (h < 180) { r = 0; g = c; b = x; }
  else if (h < 240) { r = 0; g = x; b = c; }
  else if (h < 300) { r = x; g = 0; b = c; }
  else { r = c; g = 0; b = x; }
  return [clamp((r + m) * 255), clamp((g + m) * 255), clamp((b + m) * 255)];
}

// ---- Build pixels ----
console.log('Generating icon...');

// Create raw pixel buffer: (row filter + 3 bytes RGB per pixel)
const rowSize = 1 + SIZE * 3;
const raw = Buffer.alloc(SIZE * rowSize);

for (let y = 0; y < SIZE; y++) {
  const rowOffset = y * rowSize;
  raw[rowOffset] = 0; // filter: None

  for (let x = 0; x < SIZE; x++) {
    const cx = x - SIZE / 2;
    const cy = y - SIZE / 2;
    const dist = Math.sqrt(cx * cx + cy * cy) / (SIZE / 2); // 0..1
    const angle = Math.atan2(cy, cx);

    let r, g, b;

    // Background: dark gradient (hsla ~230, 30%)
    const bgHue = 228;
    const bgSat = 0.34;
    const bgLight = 0.09 + dist * 0.05 + Math.sin(angle * 2) * 0.015;
    [r, g, b] = hslToRgb(bgHue, bgSat, bgLight);

    // Accent ring glow at ~70% radius
    const ringPos = Math.abs(dist - 0.38);
    const ringAlpha = Math.exp(-ringPos * ringPos * 60) * 0.12;
    const [ar, ag, ab] = hslToRgb(145, 0.61, 0.43); // #1DB954-ish
    r = lerp(r, ar, ringAlpha);
    g = lerp(g, ag, ringAlpha);
    b = lerp(b, ab, ringAlpha);

    // ---- Draw music note (♪) ----
    // Note is centered, sized relative to icon
    const nx = cx / (SIZE * 0.28);
    const ny = cy / (SIZE * 0.28);

    let noteAlpha = 0;

    // Note head (oval): positioned at bottom-left of note
    const headX = nx + 0.42;
    const headY = ny - 0.12;
    const headDist = Math.sqrt((headX * headX) / 0.64 + (headY * headY) / 0.49);
    if (headDist < 0.95) noteAlpha = 1;

    // Note stem (vertical line): above the head
    if (nx > 0.23 && nx < 0.43 && ny > -1.25 && ny < 0.1) noteAlpha = 1;

    // Note flag (top curve)
    if (ny < -1.08 && ny > -1.35) {
      const flagW = 0.78 - (ny + 1.08) * 1.8;
      if (nx > 0.23 && nx < 0.23 + flagW + 0.15) noteAlpha = 1;
    }

    // Refine flag shape
    if (ny < -1.0 && ny > -1.4) {
      const fx = nx - 0.38;
      const fy = ny + 1.2;
      const flagCurve = fy * fy * 0.7 + fx * fx * 0.3;
      if (nx > 0.23 && nx < 0.4 + Math.max(0, (1.35 + ny) * 1.8) && 
          fy * fy + (nx - 0.33) * (nx - 0.33) * 2 < 0.25) {
        noteAlpha = 1;
      }
    }

    // Soften note edges
    const noteGlow = Math.min(1, noteAlpha);
    if (noteGlow > 0) {
      const noteBright = dist < 0.6 ? 0.95 : 0.7;
      r = lerp(r, ar * 1.1 * noteBright, noteGlow);
      g = lerp(g, ag * 1.1 * noteBright, noteGlow);
      b = lerp(b, ab * 1.1 * noteBright, noteGlow);
    }

    // Vignette
    const vignette = 1 - Math.pow(dist, 3) * 0.55;
    r = clamp(r * vignette);
    g = clamp(g * vignette);
    b = clamp(b * vignette);

    const px = rowOffset + 1 + x * 3;
    raw[px] = r;
    raw[px + 1] = g;
    raw[px + 2] = b;
  }
}

// Compress and build PNG
console.log('Compressing...');
const compressed = zlib.deflateSync(raw, { level: 9 });

const png = Buffer.concat([
  SIGNATURE,
  createIHDR(),
  createChunk('IDAT', compressed),
  createChunk('IEND', Buffer.alloc(0)),
]);

fs.writeFileSync(OUTPUT, png);
console.log(`Icon saved to ${OUTPUT} (${(png.length / 1024).toFixed(0)} KB)`);
