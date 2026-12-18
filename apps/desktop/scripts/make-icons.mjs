// Draws the TeamHouse logo (Kai, the worker with the house on his cap) and writes it as PNG files.
// Original pixel art on a 32x32 grid, no outside images. No npm packages: PNG is encoded here with node:zlib.
// Output: resources/icons/<N>x<N>.png for N in SIZES (electron-builder reads the size from the file name).
// Deterministic: same grid, fixed zlib settings, no timestamps or metadata chunks, so a re-run gives the same bytes.
// Usage: node scripts/make-icons.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

export const GRID = 32;
export const SIZES = [16, 32, 48, 64, 128, 256, 512];

// One character per cell. '.' is transparent.
export const PALETTE = {
  '.': [0, 0, 0, 0],
  A: [0xe8, 0xb4, 0x54, 0xff], // the tile: TeamHouse's amber
  a: [0x8a, 0x5a, 0x00, 0xff], // tile edge
  K: [0x1c, 0x14, 0x20, 0xff], // outline and eyes
  W: [0xf1, 0xed, 0xe6, 0xff], // cap and hoodie
  G: [0xb3, 0xad, 0xae, 0xff], // their shade, the brim
  C: [0xff, 0xf6, 0xe2, 0xff], // badge and strings
  S: [0xc9, 0x8d, 0x62, 0xff], // skin
  s: [0xad, 0x77, 0x53, 0xff], // skin in the shade
  H: [0x1f, 0x25, 0x30, 0xff], // hair
  E: [0xff, 0xff, 0xff, 0xff], // light in the eyes
  P: [0xde, 0x80, 0x66, 0xff], // cheeks
  M: [0x5b, 0x2a, 0x33, 0xff], // mouth
};

// prettier-ignore
export const ART = [
  '....aaaaaaaaaaaaaaaaaaaaaaaa....',
  '..aaAAAAAAAAAAAAAAAAAAAAAAAAaa..',
  '.aAAAAAAAAAAAAAAAAAAAAAAAAAAAAa.',
  '.aAAAAAAAAAKKKKKKKKKAAAAAAAAAAa.',
  'aAAAAAAAKKKWWWWWWWWWKKKAAAAAAAAa',
  'aAAAAAAKWWWWWWWWWWWWWWWKAAAAAAAa',
  'aAAAAAKWWWWWWWWWWWWWWGGGKAAAAAAa',
  'aAAAAKWWWWWWCCCCCCWWWGGGGKAAAAAa',
  'aAAAAKWWWWWWCCAACCWWWGGGGKAAAAAa',
  'aAAAAKWWWWWWCAAAACWWWGGGGKAAAAAa',
  'aAAAAKWWWWWWCAAAACWWWGGGGKAAAAAa',
  'aAAAKKWWWWWWCCCCCCWWWGGGGKAAAAAa',
  'aAAKWWWWWWWWWWWWWWWWWGGGGKAAAAAa',
  'aAKGGGGGGGGGGGGGGGGGGGGGGKAAAAAa',
  'aAKGGGGGGGGGGGGGGGGGGGGGGKAAAAAa',
  'aAAKKKHHSSSSSSSSSSSSSSSHHKAAAAAa',
  'aAAAAKHHSSHHHSSSSHHHSssHHKAAAAAa',
  'aAAAAKHHSSSSSSSSSSSSSssHHKAAAAAa',
  'aAAAKKHHSSEEKSSSSEEKSssHHKKAAAAa',
  'aAAKSSSSSSEEKSSSSEEKSssssssKAAAa',
  'aAAKSSSSSSKKKSSSSKKKSssssssKAAAa',
  'aAAKSSSSSSKKKSSSSKKKSssssssKAAAa',
  'aAAKSSSSPPSSSSSSSSSSSPPssssKAAAa',
  'aAAAKKKSPPSSSMSSSMSSSPPsKKKAAAAa',
  'aAAAAAKSSSSSSSMMMSSSSsssKAAAAAAa',
  'aAAAAAAKsssssssssssssssKAAAAAAAa',
  'aAAAAAAAKGGGGGGGGGGGGGKAAAAAAAAa',
  'aAAAAAKKKGGsssssssssGGKKKAAAAAAa',
  '.aAAAKWWWWWWWWWWWWWWWGGGGKAAAAa.',
  '.aAAAKWWWWWWCWWWWWCWWGGGGKAAAAa.',
  '..aaAKWWWWWWCWWWWWCWWGGGGKAAaa..',
  '....aKWWWWWWCWWWWWCWWGGGGKaa....',
];

/** Throws when the grid is not GRID x GRID or uses a cell that has no colour. */
export function checkArt(art = ART) {
  if (art.length !== GRID) throw new Error(`art has ${art.length} rows, expected ${GRID}`);
  art.forEach((row, y) => {
    if (row.length !== GRID) throw new Error(`row ${y} has ${row.length} cells, expected ${GRID}`);
    for (const ch of row) if (!(ch in PALETTE)) throw new Error(`row ${y}: unknown cell '${ch}'`);
  });
}

/** RGBA pixels for a size x size image. Multiples of the grid are exact; other sizes average the cells they cover. */
export function render(size, art = ART) {
  const px = Buffer.alloc(size * size * 4);
  const n = size % GRID === 0 ? 1 : 4; // samples per pixel and side
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const sum = [0, 0, 0, 0];
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          const gy = Math.floor(((y + (j + 0.5) / n) * GRID) / size);
          const gx = Math.floor(((x + (i + 0.5) / n) * GRID) / size);
          const [r, g, b, a] = PALETTE[art[gy][gx]];
          [r * a, g * a, b * a, a].forEach((v, k) => (sum[k] += v));
        }
      const a = sum[3];
      if (a > 0)
        px.set([...sum.slice(0, 3).map((v) => Math.round(v / a)), Math.round(a / (n * n))], (y * size + x) * 4);
    }
  return px;
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

/** 8-bit RGBA PNG, filter 0 on every row, only IHDR/IDAT/IEND chunks (no time or text chunks). */
export function encodePng(size, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type RGBA
  // bytes 10-12 stay 0: deflate, adaptive filtering, no interlace
  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size); // each row starts with filter byte 0
  for (let y = 0; y < size; y++) rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9, memLevel: 9, strategy: 0 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** PNG bytes for every size, keyed by file name. */
export function buildIcons() {
  checkArt();
  return SIZES.map((size) => ({ name: `${size}x${size}.png`, png: encodePng(size, render(size)) }));
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'resources', 'icons');
  mkdirSync(outDir, { recursive: true });
  for (const { name, png } of buildIcons()) {
    writeFileSync(join(outDir, name), png);
    console.log(`${name} ${png.length} bytes`);
  }
}
