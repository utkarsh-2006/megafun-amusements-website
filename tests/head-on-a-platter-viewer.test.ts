// Head on a Platter 3D figure: the reflections are exactly what two real mirrors show, they alone hide the guest, a light download on request.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { GUEST, MIRRORS, TABLE, UNDER, ab, place, pt, visible } from '../src/scripts/illusions/platter-geometry.js';
import { ILLUSIONS } from '../src/scripts/illusions/interaction.js';
import { figures } from '../src/config/illusion-figures.ts';

const read = (path: string) => readFileSync(path, 'utf8'), dir = 'src/assets/illusions/';
type V = [number, number, number];
const file = `${dir}head-on-a-platter.bin.gz`, raw = gunzipSync(readFileSync(file)), size = raw.readUInt32LE(0), head = JSON.parse(raw.subarray(4, 4 + size).toString());

/** Follows a ray for a length past the two real mirrors: where it ends and which mirror turned it (0: none); null when it passes too close to an edge to call. */
function trace(eye: V, ray: V, length: number): { p: V; n: number } | null {
  let hit = 0, best = length;
  for (const [k, m] of MIRRORS.entries()) {
    const [a, b] = [ab(eye), ab(eye.map((v, i) => v + ray[i]) as V)], d = b.map((v, i) => v - a[i]); if (Math.abs(d[k]) < 1e-9) continue;
    const t = (m.at - a[k]) / d[k], u = a[1 - k] + d[1 - k] * t, z = eye[2] + ray[2] * t; if (t < 1e-7 || u < m.from - 1e-4 || u > m.to + 1e-4 || z < -1e-4 || z > UNDER + 1e-4) continue;
    if (t < best + 1e-4) { if (u < m.from + 1e-4 || u > m.to - 1e-4 || z < 1e-4 || z > UNDER - 1e-4 || t > best - 1e-4) return null; if (d[k] > 0) continue; best = t; hit = k + 1; }
  }
  const at = eye.map((v, i) => v + ray[i] * best) as V; if (!hit) return { p: at, n: 0 };
  const m = hit === 1 ? [-Math.SQRT1_2, -Math.SQRT1_2] : [Math.SQRT1_2, -Math.SQRT1_2], k = ray[0] * m[0] + ray[1] * m[1], d = [ray[0] - 2 * k * m[0], ray[1] - 2 * k * m[1], ray[2]];
  return { p: at.map((v, i) => v + d[i] * (length - best)) as V, n: hit };
}

test('every reflection is the room itself, exactly where the two real mirrors show it', () => {
  let seed = 7, checked = 0; const met = [0, 0, 0], random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 20000; i++) {
    const [x, y] = pt(1.1 + random() * 2.5, 1.1 + random() * 2.5), eye: V = [x, y, 0.3 + random() * 2], [u, v] = pt(random() * 1.2, random() * 1.2), d = [u - x, v - y, random() * 1.2 - eye[2]], l = Math.hypot(...d), ray = d.map((q) => q / l) as V, length = l * (0.6 + random()), end = trace(eye, ray, length); if (!end) continue;
    const w = eye.map((q, k) => q + ray[k] * length) as V, shown = [0, 1, 2].filter((n) => visible(n, eye, w)); assert.deepEqual(shown, [end.n]); met[end.n]++; checked++;
    place(end.n, w).forEach((q: number, k: number) => assert.ok(Math.abs(q - end.p[k]) < 1e-6)); place(end.n, end.p).forEach((q: number, k: number) => assert.ok(Math.abs(q - w[k]) < 1e-6));
  }
  assert.ok(checked > 19000 && met.every((n) => n > 1000), `${checked} rays, ${met}`);
});

test('the mirrors alone hide the guest: from every opening view no point of the body is seen, directly or in a mirror, except behind the table itself', () => {
  const [from, count] = head.at.gp, P = new Int16Array(raw.buffer.slice(raw.byteOffset + 4 + size + from, raw.byteOffset + 4 + size + from + count * 2)), c = Math.cos(GUEST[2]), s = Math.sin(GUEST[2]); let body = 0;
  for (let i = 0; i < P.length; i += 3 * 5) {
    const x = P[i] / 16000, y = P[i + 1] / 16000, z = P[i + 2] / 16000; if (z > UNDER - 0.004) continue; const w: V = [c * x - s * y + GUEST[0], s * x + c * y + GUEST[1], z], [a, b] = ab(w); body++;
    assert.ok(a > 0 && b > 0 && a < MIRRORS[0].at && b < MIRRORS[1].at, 'the body stays behind the mirrors');
    for (const side of [-0.372, -0.2, -0.022, 0.2, 0.328]) {
      const eye: V = [Math.cos(0.2954) * 2.885 * Math.sin(side), pt(TABLE.side / 2, TABLE.b + TABLE.side / 2)[1] - Math.cos(0.2954) * 2.885 * Math.cos(side), 0.375 + Math.sin(0.2954) * 2.885], e = ab(eye);
      for (const n of [1, 2]) assert.ok(!visible(n, eye, place(n, w)), 'no reflection shows the body');
      if (!visible(0, eye, w)) continue; // seen past a mirror: then the table top or a leg must stand in between
      const cut = (h: number) => { const t = (eye[2] - h) / (eye[2] - w[2]); return [e[0] + (a - e[0]) * t, e[1] + (b - e[1]) * t]; }, [p, q] = cut(UNDER), top = p > 0 && q > TABLE.b && p < TABLE.side && q < TABLE.b + TABLE.side;
      const post = MIRRORS.some((m, k) => { const t = (m.at - e[k]) / ([a, b][k] - e[k]), u = e[1 - k] + ([a, b][1 - k] - e[1 - k]) * t; return t > 0 && t < 1 && (Math.abs(u - m.from) < TABLE.leg + 0.01 && u < m.from || Math.abs(u - m.to) < TABLE.leg + 0.01 && u > m.to); });
      assert.ok(top || post, `seen at ${w.map((v) => v.toFixed(2))} from ${side}`);
    }
  }
  assert.ok(body > 2000);
});

test('one guest, drawn in the room and in each mirror, never painted', () => {
  const code = read('src/scripts/illusions/head-on-a-platter.js'); assert.equal(code.match(/guest = shape\(/g)?.length, 1); assert.equal(code.match(/use\(BODY,/g)?.length, 1); assert.match(code, /copies = clear < 1 \? \[0, 1, 2\] : \[0\]/);
  assert.equal(code.match(/void main\(\)\{if\(!visible\(vW\)\)discard;/g)?.length, 4, 'guest, table, platter, floor and walls obey the mirrors'); assert.match(code, /if\(uC\.a>\.99&&!visible\(vW\)\)discard;/);
});

test('one light download that loads on request', () => {
  assert.equal(head.at.floor[1], head.grid.floor[0] * head.grid.floor[1] * 3); assert.equal(head.at.gl[1], (head.at.gp[1] / 3) * 4); assert.ok(statSync(file).size < 600_000);
  for (const s of ['wide-1280', 'wide-1920', 'wide-2560', 'square-800', 'square-1200']) for (const e of ['avif', 'webp']) assert.ok(existsSync(`${dir}head-on-a-platter-${s}.${e}`));
  assert.doesNotMatch(read('src/scripts/illusions/interaction.js'), /^import .*platter/m);
});

test('the words state no size, no angle and nothing the company has still to confirm', () => {
  const words = JSON.stringify([figures['head-on-a-platter'], ILLUSIONS['head-on-a-platter']]).replaceAll('3D', ''); assert.doesNotMatch(words, /\d|degree|angle|metre|mirror arrangement|compartment/i);
});
