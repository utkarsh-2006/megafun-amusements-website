// Mirror Maze 3D figure: true reflections, a maze nobody can leave through a mirror, a light download, and one place on the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { plan, see, mesh, flip, ap, mul, out, sgn, cellAt, N, IN, S, D, STRIDE, START, FINISH } from '../src/scripts/mirror-maze/room.js';
import { LIGHTS, lampsAt } from '../src/scripts/mirror-maze/viewer.js';

const read = (path: string) => readFileSync(path, 'utf8');
const dir = 'src/assets/mirror-maze/';
const component = read('src/components/MazeViewer.astro');
const interaction = read('src/scripts/mirror-maze/interaction.js');
const viewer = read('src/scripts/mirror-maze/viewer.js');
const page = read('src/pages/attractions/[slug].astro');
const cells = plan();
const openings = (q: any) => [0, 1, 2].filter((k) => !((q.mirror >> k) & 1));

test('the download is light and whole, and the picture exists at every size', () => {
  assert.ok(statSync(`${dir}mirror-maze.bin.gz`).size < 200_000, 'the model must stay light');
  const raw = gunzipSync(readFileSync(`${dir}mirror-maze.bin.gz`)), n = raw.readUInt32LE(0), head = JSON.parse(raw.subarray(4, 4 + n).toString());
  assert.equal(head.room, mesh().baked, 'the baked light belongs to this exact mesh');
  for (const light of ['light', 'red']) assert.equal(head.at[light][1], head.room * cells.length * 3, 'both lights are baked for every place');
  assert.equal(head.at.redProbe[1], head.at.probe[1]);
  assert.equal(head.scale.length, 2);
  for (const w of [1280, 1920, 2560]) for (const e of ['avif', 'webp']) assert.ok(existsSync(`${dir}inside-${w}.${e}`));
  assert.equal(readdirSync(dir).length, 7);
});

test('the room keeps its approved size', () => {
  assert.equal(+(S * 3).toFixed(1), 7.2);
  assert.equal(+(S * Math.sqrt(3)).toFixed(1), 4.2);
});

test('a reflection is a true mirror image: distances kept, the mirror still, and twice gives back the room', () => {
  for (const q of cells) for (let k = 0; k < 3; k++) {
    const m = flip(q, k), p = [0.31, -0.47], r = ap(m, p), n = N[k].map((v: number) => v * sgn(q)), dist = (x: number[]) => (x[0] - q.x) * n[0] + (x[1] - q.y) * n[1] - IN;
    assert.ok(Math.abs(dist(p) + dist(r)) < 1e-9, 'as far behind the glass as in front of it');
    assert.ok(Math.abs(m[0] * m[3] - m[1] * m[2] + 1) < 1e-9, 'left and right change places');
    const on = out(q, [N[k][0] * IN, N[k][1] * IN]); assert.ok(Math.hypot(ap(m, on)[0] - on[0], ap(m, on)[1] - on[1]) < 1e-9);
    mul(m, m).forEach((v: number, i: number) => assert.ok(Math.abs(v - [1, 0, 0, 1, 0, 0][i]) < 1e-9));
  }
});

test('the view changes with every place and direction, and reflections run deep', () => {
  const at = (dx: number, yaw: number) => { const q = cells[0], eye = [q.x + dx, q.y, 1.5]; return see(cells, eye, cellAt(cells, eye), yaw, 0.8, { steps: 48 }); };
  const key = (L: any[]) => JSON.stringify(L.slice(1, 9).map((v) => [v.q.id, +v.l.toFixed(4)]));
  assert.notEqual(key(at(0, 0.5)), key(at(0.05, 0.5)));
  assert.notEqual(key(at(0, 0.5)), key(at(0, 0.6)));
  assert.ok(Math.max(...at(0, 2.2).map((v: any) => v.n)) >= 5);
});

test('every place can be reached, the way out exists, and an opening is open from both sides', () => {
  const seen = new Set([cells.find((q: any) => q.name === START)!.id]);
  for (const id of seen) for (const k of openings(cells[id])) { const o = cells[id].near[k]; assert.ok(o >= 0, 'no opening leads out of the room'); assert.ok(openings(cells[o]).some((j) => cells[o].near[j] === id)); seen.add(o); }
  assert.equal(seen.size, cells.length);
  assert.ok(cells.some((q: any) => q.name === FINISH));
});

test('a step up to a mirror keeps the visitor and their view in front of the glass', () => {
  assert.match(viewer, /mirror \? \[q\.x \+ c\[0\] \* 0\.3, q\.y \+ c\[1\] \* 0\.3\]/);
  const [, ahead, side] = viewer.match(/HOLD = \[([\d.]+), (-?[\d.]+)/)!.map(Number), back = Number(viewer.match(/BACK = ([\d.]+)/)![1]);
  assert.ok(0.3 - back + Math.hypot(ahead, side) < IN - D, 'the view stays clear of the frame and the glass');
});

test('the light turns slowly from ultraviolet to red and back, without a jump or a flash', () => {
  assert.ok(LIGHTS.fade >= 6 && LIGHTS.rest >= 6, 'slow enough to be comfortable');
  assert.deepEqual(lampsAt(0), [1, 0]); assert.equal(lampsAt(1)[0], 0); assert.ok(lampsAt(1)[1] > 0);
  const steps = 30 * LIGHTS.fade, full = lampsAt(1)[1];
  for (let i = 0; i < steps; i++) {
    const [a, b] = lampsAt(i / steps), [c, d] = lampsAt((i + 1) / steps);
    assert.ok(c <= a && d >= b, 'one only dims while the other only rises');
    assert.ok(a - c < 0.01 && (d - b) / full < 0.01, 'under a hundredth from one picture to the next');
  }
  assert.match(viewer, /red: 0, top: false/); // it opens in the light of the still picture
  assert.match(viewer, /if \(calm\.matches\) return rest\(\)/); // no changing light under reduced motion
  assert.doesNotMatch(component, /data-(light|red)/); // and no button for it
});

test('nothing but the still picture loads by itself', () => {
  assert.match(interaction, /loadViewer = \(\) => import\('\.\/viewer\.js'\)/);
  assert.doesNotMatch(component + interaction, /import \{ createViewer \} from/);
  assert.equal(component.match(/<img/g)?.length, 1);
  assert.match(component, /fetchpriority="high"/);
});

test('the figure has its three controls and stands once, on the Mirror Maze', () => {
  assert.match(component, /data-step>Step forward</);
  assert.match(component, /data-above>View from above</);
  assert.match(interaction, /'Back inside'/);
  assert.match(page, /hasMaze = a\.slug === 'mirror-maze'/);
  assert.match(page, /\{hasMaze && <div[^>]*><MazeViewer/);
  assert.equal(page.match(/<MazeViewer/g)?.length, 1);
  assert.equal(mesh().P.length % STRIDE, 0);
});
