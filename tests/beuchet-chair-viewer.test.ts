// Beuchet Chair 3D figure: two separate parts that make one chair from the viewpoint, two people of equal height, a light download.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { EYE, FAR, SEAT, NEAR, FAR_SEAT, FAR_BACK, SIZE, STAND, SIT, real, believed, step } from '../src/scripts/illusions/beuchet-geometry.js';
import { ILLUSIONS } from '../src/scripts/illusions/interaction.js';
import { figures } from '../src/config/illusion-figures.ts';

const read = (path: string) => readFileSync(path, 'utf8'), dir = 'src/assets/illusions/';
const raw = gunzipSync(readFileSync(`${dir}beuchet-chair.bin.gz`)), n = raw.readUInt32LE(0), head = JSON.parse(raw.subarray(4, 4 + n).toString()), data = raw.subarray(4 + n);

test('the far seat and back lie on the same lines of sight as the chair they seem to make', () => {
  for (const p of [...FAR_SEAT, ...FAR_BACK.top, ...FAR_BACK.low]) {
    const q = believed(p); real(q).forEach((v: number, i: number) => assert.ok(Math.abs(v - p[i]) < 1e-9));
    const [a, b] = [p, q].map((r) => [r[0] / r[1], (r[2] - EYE[2]) / r[1]]); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-9);
  }
  for (const p of FAR_SEAT) assert.ok(Math.abs(believed(p)[2] - SEAT) < 2e-3, 'the seat seems to rest on the near legs');
});

test('the parts are separate: the seat is lower than the legs it seems to rest on, and farther away', () => {
  assert.ok(FAR > 1 && FAR_SEAT.every((p: number[]) => p[2] < SEAT));
  const middle = (l: number[][]) => l.reduce((s, p) => s + p[1], 0) / l.length; assert.ok(middle(FAR_SEAT) > middle(NEAR) + 0.4);
  for (const i of [0, 1]) assert.ok(FAR_SEAT[i][1] > NEAR[i][1] + 0.3);
});

test('the two people have the same height and are drawn at one size; only their distance differs', () => {
  assert.match(read('src/scripts/illusions/beuchet-chair.js'), /uniform1f\(u\.uSize, SIZE\); \[STAND, SIT\]\.forEach/);
  const top = (k: string) => { const [at, c] = head.at[k]; let t = 0; for (let i = 2; i < c; i += 3) t = Math.max(t, data.readInt16LE(at + i * 2)); return t / 16000; };
  assert.ok(Math.abs(top('ap') - head.height) < 0.002); assert.ok(top('bp') / head.height > 0.48 && top('bp') / head.height < 0.56, 'an ordinary sitting height');
  assert.ok(SIZE > 0.95 && SIZE < 1.05); const ratio = SIT.at[1] / STAND.at[1]; assert.ok(ratio > 1.55 && ratio < 1.8);
});

test('stepping aside starts and ends exactly at the viewpoint', () => {
  assert.equal(step(0), 0); assert.equal(step(1), 0); assert.equal(step(0.5), 1);
  for (let i = 0; i <= 100; i++) assert.ok(step(i / 100) >= 0 && step(i / 100) <= 1);
});

test('one light download, its pictures, and a model that loads on request', () => {
  assert.ok(statSync(`${dir}beuchet-chair.bin.gz`).size < 500_000);
  for (const s of ['wide-1280', 'wide-1920', 'wide-2560', 'square-800', 'square-1200']) for (const e of ['avif', 'webp']) assert.ok(existsSync(`${dir}beuchet-chair-${s}.${e}`));
  assert.doesNotMatch(read('src/scripts/illusions/interaction.js'), /^import .*beuchet/m);
  assert.ok('beuchet-chair' in figures && 'beuchet-chair' in ILLUSIONS);
});
