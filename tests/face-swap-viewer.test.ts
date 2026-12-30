// Face Swap 3D figure: a true reflection between two guests at equal distances, the approved strips and gaps, a light download on request.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { FAR, ROWS, STAND, STRIP, TOP, near, reflect } from '../src/scripts/illusions/face-swap-geometry.js';
import { ILLUSIONS } from '../src/scripts/illusions/interaction.js';
import { figures } from '../src/config/illusion-figures.ts';

const read = (path: string) => readFileSync(path, 'utf8'), dir = 'src/assets/illusions/', close = (a: number, b: number, e = 1e-6) => Math.abs(a - b) < e;

test('the near guest’s mirror image falls exactly where the far guest stands, until that guest moves', () => {
  reflect(near()).forEach((v: number, i: number) => assert.ok(close(v, FAR[i])));
  assert.ok(!close(reflect(near(0.2))[0], FAR[0], 0.1)); assert.ok(reflect(near(0, 1))[1] > FAR[1] + 0.4);
});

test('strips and gaps are equal and level, as fitted to the photograph and approved', () => {
  assert.ok(close(STRIP, 0.051914)); assert.ok(close(TOP, 1.626958)); assert.equal(STAND, 0.45); assert.equal(ROWS.length, 7);
  ROWS.forEach(([a, b]: number[], i: number) => { assert.ok(close(b - a, STRIP)); if (i) assert.ok(close(ROWS[i - 1][0] - b, STRIP)); });
});

test('the reflection is the scene itself, mirrored and kept inside the strips', () => {
  const code = read('src/scripts/illusions/face-swap.js'); assert.match(code, /scene\(mirrored\(vp\)/); assert.match(code, /stencilFunc\(gl\.EQUAL, 1/); assert.equal(code.match(/by\.draw\(\)/g)?.length, 1, 'one near guest, drawn once in the scene');
});

test('both guests are equally tall, in one light download that loads on request', () => {
  const file = `${dir}face-swap-illusion.bin.gz`, raw = gunzipSync(readFileSync(file)), n = raw.readUInt32LE(0), head = JSON.parse(raw.subarray(4, 4 + n).toString()), data = raw.subarray(4 + n);
  const tall = ['ap', 'bp'].map((k) => { const [at, c] = head.at[k]; let m = 0; for (let i = 2; i < c; i += 3) m = Math.max(m, data.readInt16LE(at + i * 2)); return m / 16000; });
  assert.ok(close(tall[0], tall[1], 0.002)); assert.ok(statSync(file).size < 800_000);
  for (const s of ['wide-1280', 'wide-1920', 'wide-2560', 'square-800', 'square-1200']) for (const e of ['avif', 'webp']) assert.ok(existsSync(`${dir}face-swap-illusion-${s}.${e}`));
  assert.doesNotMatch(read('src/scripts/illusions/interaction.js'), /^import .*face/m);
});

test('the words state no size and no unconfirmed construction', () => {
  const words = JSON.stringify([figures['face-swap-illusion'], ILLUSIONS['face-swap-illusion']]).replaceAll('3D', ''); assert.doesNotMatch(words, /\d|frame|stand |patent|two-way/i);
});
