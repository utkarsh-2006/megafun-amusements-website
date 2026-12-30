// Kaleidoscope 3D figure: the folded copies are exactly what three real mirrors show, one guest is drawn once per copy, a light download on request.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { COPIES, CORNERS, LEN, S, back, inside, visible, wanted } from '../src/scripts/illusions/kaleidoscope-geometry.js';
import { ILLUSIONS } from '../src/scripts/illusions/interaction.js';
import { figures } from '../src/config/illusion-figures.ts';

const read = (path: string) => readFileSync(path, 'utf8'), folder = 'src/assets/illusions/';
type V = [number, number, number];

/** Follows a ray for a length, bouncing off the three real mirrors: where it ends and how many it met; null if it passes too close to an edge to call, or never enters the tube. */
function trace(eye: V, ray: V, length: number): { p: V; n: number } | null {
  let p: V = [...eye], d: V = [...ray], left = length, n = 0; const near = (q: number[]) => CORNERS.some((a, i) => { const b = CORNERS[(i + 1) % 3]; return Math.abs((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / S < 2e-4; });
  if (!(p[1] > -LEN && p[1] < 0)) { const t = ((d[1] > 0 ? -LEN : 0) - p[1]) / d[1], q: [number, number] = [p[0] + d[0] * t, p[2] + d[2] * t]; if (!(t > 0 && t < left && inside(q)) || near(q)) return null; p = p.map((v, i) => v + d[i] * t) as V; left -= t; }
  for (;;) {
    let best = Infinity, normal = [0, 0];
    CORNERS.forEach((a, i) => { const b = CORNERS[(i + 1) % 3], m = [-(b[1] - a[1]) / S, (b[0] - a[0]) / S], v = m[0] * d[0] + m[1] * d[2]; if (v > -1e-9) return; const t = -(m[0] * (p[0] - a[0]) + m[1] * (p[2] - a[1])) / v; if (t < best) { best = Math.max(t, 0); normal = m; } });
    const end = ((d[1] > 0 ? 0 : -LEN) - p[1]) / d[1]; if (Math.min(end, left) < best) { const t = Math.min(end, left); return near([p[0] + d[0] * t, p[2] + d[2] * t]) ? null : { p: p.map((v, i) => v + d[i] * left) as V, n }; }
    p = p.map((v, i) => v + d[i] * best) as V; left -= best; const k = 2 * (normal[0] * d[0] + normal[1] * d[2]); d = [d[0] - k * normal[0], d[1], d[2] - k * normal[1]]; n++;
  }
}

test('every reflection is the scene itself, exactly where three real mirrors show it', () => {
  let seed = 7, checked = 0; const met: number[] = [], random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 20000; i++) {
    const eye: V = i % 2 ? [0, -LEN + 0.012, 0.15] : [random() * 3 - 1.5, (random() < 0.5 ? -LEN - 0.4 : 0.4) + random() * 0.8 - 0.4, random() * 2 - 0.7], to: V = i % 2 ? [random() * 2.6 - 1.3, 0.3 + random(), random() * 1.6 - 0.65] : [random() * 0.3 - 0.15, -random() * LEN, 0.02 + random() * 0.2];
    const d = to.map((v, k) => v - eye[k]), l = Math.hypot(...d), ray = d.map((v) => v / l) as V, length = l * (i % 2 ? 1 : 1.2 + random()), end = trace(eye, ray, length); if (!end || end.n > 7) continue;
    const w = eye.map((v, k) => v + ray[k] * length) as V, shown = COPIES.filter((c) => visible(c, eye, w)); checked++;
    assert.equal(shown.length, 1); const [c] = shown, [x, z] = back(c, [w[0], w[2]]); assert.equal(c.n, end.n); met[c.n] = (met[c.n] ?? 0) + 1; [x, w[1], z].forEach((v, k) => assert.ok(Math.abs(v - end.p[k]) < 1e-6));
  }
  assert.ok(checked > 8000 && [0, 1, 2, 3, 4].every((n) => met[n] > 200), `${checked} rays, ${met}`);
});

test('the copies left out of a picture are never in it', () => {
  const eye: V = [0, -LEN + 0.012, 0.15]; // looking straight in, as the figure opens
  for (const half of [0.4, 0.72]) { const at = ([x, y, z]: number[]) => [x / (y - eye[1]) / half, (z - eye[2]) / (y - eye[1]) / 0.4], list = new Set(wanted(eye, at)); for (let x = -0.98; x < 1; x += 0.04) for (let z = -0.98; z < 1; z += 0.04) { const w: V = [x * half * 1.4, eye[1] + 1.4, eye[2] + z * 0.4 * 1.4]; for (const c of COPIES) if (visible(c, eye, w)) assert.ok(list.has(c)); } assert.ok(list.size < 40); }
});

test('one guest, drawn in the scene and its copies, never placed or painted', () => {
  const code = read('src/scripts/illusions/kaleidoscope.js'); assert.equal(code.match(/use\(BODY,/g)?.length, 1); assert.equal(code.match(/for \(const c of list\)/g)?.length, 1);
  assert.equal(code.match(/void main\(\)\{if\(!visible\(vW\)\)discard;/g)?.length, 4, 'every surface obeys the mirrors');
});

test('one light download that loads on request', () => {
  const file = `${folder}kaleidoscope-illusion.bin.gz`, raw = gunzipSync(readFileSync(file)), n = raw.readUInt32LE(0), head = JSON.parse(raw.subarray(4, 4 + n).toString()); for (const k of ['g', 'h']) assert.equal(head.at[`${k}l`][1], (head.at[`${k}p`][1] / 3) * 4); assert.ok(statSync(file).size < 600_000);
  for (const s of ['wide-1280', 'wide-1920', 'wide-2560', 'square-800', 'square-1200']) for (const e of ['avif', 'webp']) assert.ok(existsSync(`${folder}kaleidoscope-illusion-${s}.${e}`));
  assert.doesNotMatch(read('src/scripts/illusions/interaction.js'), /^import .*kaleidoscope/m);
});

test('the words state no size, no angle and no count of reflections, and do not call it walk-in', () => {
  const words = JSON.stringify([figures['kaleidoscope-illusion'], ILLUSIONS['kaleidoscope-illusion']]).replaceAll('3D', ''); assert.doesNotMatch(words, /\d|degree|angle\b(?<!triangle)|metre|infinite|endless|walk-in/i);
});
