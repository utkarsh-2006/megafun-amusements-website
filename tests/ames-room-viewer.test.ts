// Ames Room 3D figure: a true Ames room (nothing scaled), two people of equal height, a light download, and one place on the grouped page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { BOX, FAR, LEFT, RIGHT, SPOTS, SIZE, real, believed, floorAt, people } from '../src/scripts/illusions/ames-geometry.js';
import { ILLUSIONS } from '../src/scripts/illusions/interaction.js';
import { figures } from '../src/config/illusion-figures.ts';
import { attractionGroups } from '../src/config/attraction-groups.ts';

const read = (path: string) => readFileSync(path, 'utf8');
const dir = 'src/assets/illusions/';
const open = (file: string) => { const raw = gunzipSync(readFileSync(dir + file)), n = raw.readUInt32LE(0); return { head: JSON.parse(raw.subarray(4, 4 + n).toString()), data: raw.subarray(4 + n) }; };
const corners = [BOX.left, BOX.right].flatMap((x) => [BOX.front, BOX.back].flatMap((y) => [BOX.floor, BOX.ceiling].map((z): [number, number, number] => [x, y, z])));

test('from the viewpoint the real room and the plain box are the same picture', () => {
  for (const p of corners) {
    const r = real(p) as [number, number, number];
    assert.ok(Math.abs(r[0] / r[1] - p[0] / p[1]) < 1e-12 && Math.abs(r[2] / r[1] - p[2] / p[1]) < 1e-12, 'on the same line of sight');
    believed(r).forEach((v: number, i: number) => assert.ok(Math.abs(v - p[i]) < 1e-9));
  }
});

test('the real room has flat walls, a far left corner, and a floor that falls towards it', () => {
  for (const side of [corners.filter((p) => p[1] === BOX.back), corners.filter((p) => p[2] === BOX.floor), corners.filter((p) => p[2] === BOX.ceiling)]) {
    const [a, b, c, d] = side.map((p) => real(p)), s = (u: number[], v: number[]) => u.map((x, i) => x - v[i]), [u, v, w] = [s(b, a), s(c, a), s(d, a)];
    assert.ok(Math.abs(u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0]) + u[2] * (v[0] * w[1] - v[1] * w[0])) < 1e-9);
  }
  assert.ok(Math.abs(real([BOX.left, BOX.back, 0])[1] / BOX.back - FAR) < 1e-9);
  assert.ok(floorAt(LEFT) < floorAt(RIGHT));
});

test('the two people have the same height; only their distance differs, by about as much as in the photograph', () => {
  assert.equal(open('people.bin.gz').head.height, 1.68);
  const { head, data } = open('people.bin.gz');
  for (const k of ['ap', 'bp']) { const [at, n] = head.at[k]; let top = 0; for (let i = 2; i < n; i += 3) top = Math.max(top, data.readInt16LE(at + i * 2)); assert.equal(top, 1.68 * 16000); }
  assert.match(read('src/scripts/illusions/ames-room.js'), /uniform1f\(u\.uSize, SIZE\); M\.forEach/, 'one size for both');
  const [far, near] = SPOTS.map((p: number[]) => (1.68 * SIZE) / p[1]);
  assert.ok(near / far > 1.5 && near / far < 1.75);
});

test('swapping: they trade corners exactly, stay on the floor and inside the room, and never touch', () => {
  const [a, b] = people(0), [c, d] = people(1), close = (p: number[], q: number[]) => p.every((v, i) => Math.abs(v - q[i]) < 1e-9);
  assert.ok(close(a.at, d.at) && close(b.at, c.at));
  for (let i = 0; i <= 200; i++) {
    const L = people(i / 200);
    for (const { at } of L) { assert.equal(at[2], floorAt(at[0])); const q = believed([at[0], at[1], 0]); assert.ok(q[0] > BOX.left && q[0] < BOX.right && q[1] > BOX.front && q[1] < BOX.back); }
    assert.ok(Math.hypot(L[0].at[0] - L[1].at[0], L[0].at[1] - L[1].at[1]) > 0.35, `apart at ${i / 200}`);
  }
});

test('the download is light, and the still pictures exist for wide and square stages', () => {
  assert.ok(statSync(`${dir}ames-room.bin.gz`).size + statSync(`${dir}people.bin.gz`).size < 500_000);
  for (const n of ['wide-1280', 'wide-1920', 'wide-2560', 'square-800', 'square-1200']) for (const e of ['avif', 'webp']) assert.ok(existsSync(`${dir}ames-room-${n}.${e}`));
});

test('one figure per attraction, on the grouped pages only, loaded on request, with words that state no size or limitation', () => {
  assert.match(read('src/components/AttractionGroupPage.astro'), /a\.slug in figures/);
  assert.doesNotMatch(read('src/pages/attractions/[slug].astro'), /IllusionViewer/);
  const members = attractionGroups.flatMap((g) => g.members);
  for (const slug of Object.keys(figures)) { assert.ok(members.includes(slug)); assert.ok(slug in ILLUSIONS); }
  assert.doesNotMatch(read('src/scripts/illusions/interaction.js'), /^import .*ames-room/m);
  const words = [...Object.values(figures).flatMap((f) => [f.alt, f.basis, f.play, ...f.labels.map((l) => l.text)]), ...Object.values(ILLUSIONS).flatMap((i) => Object.values(i).filter((v) => typeof v === 'string'))].join(' ');
  assert.doesNotMatch(words, /\d+(\.\d+)?\s?(m|cm|mm|ft|°|degrees)\b|not shown|hidden|not visible|cannot be seen|removed/i);
});
