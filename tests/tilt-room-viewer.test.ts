// Tilt Room 3D figure: one rigid tilted room, one guest who stands upright, a camera that returns to its viewpoint, a light download.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { GUEST, GROUND, ROOM, TILT, THICK, level, toLevel, toRoom, upright } from '../src/scripts/illusions/tilt-geometry.js';
import { ILLUSIONS } from '../src/scripts/illusions/interaction.js';
import { figures } from '../src/config/illusion-figures.ts';

const read = (path: string) => readFileSync(path, 'utf8'), dir = 'src/assets/illusions/';
const raw = gunzipSync(readFileSync(`${dir}tilt-room.bin.gz`)), n = raw.readUInt32LE(0), head = JSON.parse(raw.subarray(4, 4 + n).toString()), data = raw.subarray(4 + n);
const numbers = (k: string, wide: boolean) => { const [at, c] = head.at[k]; return Array.from({ length: c }, (_, i) => (wide ? data.readInt16LE(at + i * 2) / 16000 : data.readUInt16LE(at + i * 2))); };

test('the room is one rigid box: turning to true level changes no distance', () => {
  const p = [ROOM.left, ROOM.front, 0], q = [ROOM.right, ROOM.wall, ROOM.height], d = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]));
  assert.ok(Math.abs(d(p, q) - d(toLevel(p), toLevel(q))) < 1e-9); toRoom(toLevel(q)).forEach((v: number, i: number) => assert.ok(Math.abs(v - q[i]) < 1e-9));
  assert.ok(toLevel([ROOM.left, 0, 0])[2] > toLevel([ROOM.right, 0, 0])[2], 'the floor falls towards the right');
  assert.ok(GROUND < toLevel([ROOM.right + THICK, 0, -THICK])[2], 'the whole room is above the ground');
});

test('the guest stands truly upright: the body balances over the feet, and only the room is tilted', () => {
  const P = numbers('gp', true), F = numbers('gf', false), at = (i: number) => [-P[i * 3], -P[i * 3 + 1], P[i * 3 + 2]];
  let vol = 0, sum = [0, 0, 0];
  for (let i = 0; i < F.length; i += 3) { const [a, b, c] = [at(F[i]), at(F[i + 1]), at(F[i + 2])], v = a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]); vol += v; sum = sum.map((s, k) => s + (a[k] + b[k] + c[k]) * v / 4); }
  const middle = toLevel(sum.map((s) => s / vol)), feet = []; for (let i = 0; i < P.length / 3; i++) if (at(i)[2] < 0.02) feet.push(toLevel(at(i))[0]);
  assert.ok(middle[0] > Math.min(...feet) + 0.05 && middle[0] < Math.max(...feet) - 0.05, 'the balance point is above the feet');
  const up = upright(1); assert.ok(Math.abs(toLevel(up)[0]) < 1e-9 && Math.abs(toLevel(up)[2] - 1) < 1e-9); assert.ok(TILT > 0 && GUEST[2] === 0);
});

test('turning to true level starts and ends exactly at the viewpoint', () => {
  assert.equal(level(0), 0); assert.equal(level(1), 0); assert.equal(level(0.5), 1);
  for (let i = 0; i <= 100; i++) assert.ok(level(i / 100) >= 0 && level(i / 100) <= 1);
});

test('one light download, its pictures, and a model that loads on request', () => {
  assert.ok(statSync(`${dir}tilt-room.bin.gz`).size < 500_000);
  for (const s of ['wide-1280', 'wide-1920', 'wide-2560', 'square-800', 'square-1200']) for (const e of ['avif', 'webp']) assert.ok(existsSync(`${dir}tilt-room-${s}.${e}`));
  assert.doesNotMatch(read('src/scripts/illusions/interaction.js'), /^import .*tilt/m);
});

test('the words claim no angle, size or rolling effect', () => {
  const words = JSON.stringify([figures['tilt-room'], ILLUSIONS['tilt-room']]); assert.doesNotMatch(words.replace('3D', ''), /\d|degree|roll|uphill/i);
});
