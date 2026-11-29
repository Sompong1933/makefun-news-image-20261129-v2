// Entry for the make.fun news-image bounty (Node 22, standard library only).
//
// The repository ships one file, entry.png: a 1024 by 1024 newspaper-style
// infographic of the world news of Sunday 29 November 2026. This program
// copies that image into the directory the grader hands it (/output), or into
// MAKEFUN_OUTPUT_DIR when that variable is set, so the judge sees the exact
// bytes that live in the repository.
//
// Local check:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync } from 'node:fs';
import { mkdirSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, 'entry.png');
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(targetDir, 'entry.png');

mkdirSync(targetDir, { recursive: true });
copyFileSync(source, target);

// The grader runs this program twice and demands identical bytes each time,
// so the copy has to be exact. Check the result before finishing: it must be
// a real PNG, no bigger than 1 MiB, and exactly 1024 by 1024 pixels.
const copied = readFileSync(target);
const magic = copied.subarray(0, 8).toString('hex');
if (magic !== '89504e470d0a1a0a') {
  throw new Error('copied file is not a PNG');
}
if (copied.length > 1024 * 1024) {
  throw new Error('copied file is over the 1 MiB cap');
}
const pngWidth = copied.readUInt32BE(16);
const pngHeight = copied.readUInt32BE(20);
if (pngWidth !== 1024 || pngHeight !== 1024) {
  throw new Error(`image must be 1024 by 1024, found ${pngWidth} by ${pngHeight}`);
}
console.log(`wrote ${target} (${copied.length} bytes, ${pngWidth}x${pngHeight})`);
