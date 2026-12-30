// Clone Room 3D figure: the folded copies are exactly what two real mirrors show, one guest is drawn once per copy, a light download on request.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { COPIES, HALF_ANGLE, HIGH, LONG, dir, home, place, visible } from '../src/scripts/illusions/clone-geometry.js';
import { ILLUSIONS } from '../src/scripts/illusions/interaction.js';
import { figures } from '../src/config/illusion-figures.ts';

const read = (path: string) => readFileSync(path, 'utf8'), dir0 = 'src/assets/illusions/';
type V = [number, number, number];

/** Follows a ray for a length, bouncing off the two real mirrors: where it ends, how many mirrors it met and which came first; null if it met the back of one or the crossing is too close to an edge to call. */
function trace(eye: V, ray: V, length: number): { p: V; n: number; s: number } | null {
  let p: V = [...eye], d: V = [...ray], left = length, n = 0, first = 0;
  for (;;) {
    let best = Infinity, side = 0;
    for (const s of [-1, 1]) {
      const m = dir(s * HALF_ANGLE), k = m[0] * d[1] - m[1] * d[0]; if (Math.abs(k) < 1e-9) continue;
      const t = -(m[0] * p[1] - m[1] * p[0]) / k; if (t < 1e-7) continue;
      const r = m[0] * (p[0] + d[0] * t) + m[1] * (p[1] + d[1] * t), z = p[2] + d[2] * t;
      if (r > -1e-4 && r < LONG + 1e-4 && z > -1e-4 && z < HIGH + 1e-4 && t < best) { if (t < left + 1e-4 && (r < 1e-4 || r > LONG - 1e-4 || z < 1e-4 || z > HIGH - 1e-4 || t > left - 1e-4)) return null; best = t; side = s; }
    }
    if (best > left) return { p: p.map((v, i) => v + d[i] * left) as V, n, s: first || 1 };
    const m = dir(side * HALF_ANGLE); if ((m[0] * p[1] - m[1] * p[0]) * side >= 0) return { p, n: -1, s: 0 };
    p = p.map((v, i) => v + d[i] * best) as V; left -= best; const k = d[0] * m[0] + d[1] * m[1]; d = [2 * k * m[0] - d[0], 2 * k * m[1] - d[1], d[2]]; n++; first ||= side;
  }
}

test('every reflection is the room itself, exactly where two real mirrors show it', () => {
  let seed = 7, checked = 0; const met = [0, 0, 0, 0], random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 20000; i++) {
    const eye: V = i % 2 ? [random() * 2 - 1, -4.5 + random(), 1 + random()] : [random() * 12 - 6, random() * 12 - 7, 0.6 + random() * 6], to = [random() * 6 - 3, random() * 6 - 3, random() * HIGH], d = to.map((v, k) => v - eye[k]), l = Math.hypot(...d), ray = d.map((v) => v / l) as V, length = l * (0.5 + random()), end = trace(eye, ray, length); if (!end) continue;
    const w = eye.map((v, k) => v + ray[k] * length) as V, shown = COPIES.filter((c) => visible(c, eye, w)); checked++;
    if (end.n < 0) { assert.equal(shown.length, 0, 'nothing is seen through the back of a mirror'); continue; }
    assert.equal(shown.length, 1); const [c] = shown; assert.equal(c.n, end.n); if (c.n) assert.equal(c.s, end.s); met[c.n]++;
    home(c.m, w).forEach((v: number, k: number) => assert.ok(Math.abs(v - end.p[k]) < 1e-6)); place(c.m, end.p).forEach((v: number, k: number) => assert.ok(Math.abs(v - w[k]) < 1e-6));
  }
  assert.ok(checked > 19000 && met.every((n) => n > 200), `${checked} rays, ${met}`);
});

test('one guest, drawn in the room and its copies, never placed or painted', () => {
  const code = read('src/scripts/illusions/clone-room.js'); assert.equal(COPIES.length, 7); assert.equal(code.match(/guest = shape\(/g)?.length, 1); assert.equal(code.match(/use\(BODY,/g)?.length, 1); assert.equal(code.match(/for \(const \{ n, s, m \} of COPIES\)/g)?.length, 1);
  assert.equal(code.match(/void main\(\)\{if\(!visible\(vW\)\)discard;/g)?.length, 6, 'every surface obeys the mirrors');
});

test('one light download that loads on request', () => {
  const file = `${dir0}clone-room.bin.gz`, raw = gunzipSync(readFileSync(file)), n = raw.readUInt32LE(0), head = JSON.parse(raw.subarray(4, 4 + n).toString()); assert.equal(head.at.floor[1], head.grid[0] * head.grid[1] * 3); assert.equal(head.at.gl[1], (head.at.gp[1] / 3) * 4); assert.ok(statSync(file).size < 600_000);
  for (const s of ['wide-1280', 'wide-1920', 'wide-2560', 'square-800', 'square-1200']) for (const e of ['avif', 'webp']) assert.ok(existsSync(`${dir0}clone-room-${s}.${e}`));
  assert.doesNotMatch(read('src/scripts/illusions/interaction.js'), /^import .*clone/m);
});

test('the words state no size, no angle and no count', () => {
  const words = JSON.stringify([figures['clone-room'], ILLUSIONS['clone-room']]).replaceAll('3D', ''); assert.doesNotMatch(words, /\d|degree|angle|metre|infinite|sixty|six\b/i);
});
