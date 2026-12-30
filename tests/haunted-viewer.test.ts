// Haunted House 3D walkthrough: the packed model, its standard copy, the views and the page must agree with each other.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { VIEWS, HOME } from '../src/scripts/haunted-house/views.js';
import { MOVES, moveAt } from '../src/scripts/haunted-house/viewer.js';
import { SCENES, partOf } from '../src/scripts/haunted-house/scenes.js';
import { packed, unpack } from '../src/scripts/viewer3d/unpack.js';

const dir = 'src/assets/haunted-house/';
const glb = readFileSync(`${dir}haunted-house.glb`);
const gltf = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString('utf8'));
const extras = gltf.scenes[0].extras;

test('the light model opens within its target and is the same model as the standard GLB, part for part', () => {
  assert.ok(statSync(`${dir}haunted-house.light.pack.gz`).size < 2_500_000, 'the light model must stay under 2.5 MB');
  assert.equal(glb.toString('latin1', 0, 4), 'glTF');
  assert.equal(glb.readUInt32LE(8), glb.length);
  const raw = gunzipSync(readFileSync(`${dir}haunted-house.light.pack.gz`));
  const buffer = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer;
  assert.ok(packed(buffer));
  const { j } = unpack(buffer) as any;
  assert.deepEqual(j.nodes, gltf.nodes);
  assert.deepEqual(j.materials, gltf.materials);
  assert.deepEqual(j.scenes[0].extras, gltf.scenes[0].extras);
  assert.deepEqual(j.meshes.map((m: any) => [m.name, m.primitives.map((p: any) => p.material)]), gltf.meshes.map((m: any) => [m.name, m.primitives.map((p: any) => p.material)]));
});

test('every scene has its sharp pictures, within the target for one scene, and no file is left over', () => {
  const files = readdirSync(`${dir}detail`);
  const size = Object.fromEntries(files.map((f) => [partOf(f), statSync(`${dir}detail/${f}`).size]));
  const parts = new Set(gltf.nodes.map((n: any) => n.name));
  const used = new Set<string>();
  for (const [name, { main, also }] of Object.entries(SCENES)) {
    assert.ok(VIEWS.some((v) => v.n === name), name);
    const all = [...main, ...also];
    assert.equal(new Set(all).size, all.length, name);
    for (const p of all) {
      assert.ok(size[p] && parts.has(p), `${name}: ${p}`);
      used.add(p);
    }
    assert.ok(all.reduce((sum, p) => sum + size[p], 0) < 1_350_000, `${name} is over the target for one scene`);
  }
  assert.deepEqual(VIEWS.filter((v: any) => v.scene && !(v.n in SCENES)), []);
  assert.deepEqual([...used].sort(), Object.keys(size).sort());
});

test('the five approved movements are there and join up at the end of the loop', () => {
  assert.deepEqual(Object.keys(MOVES).sort(), ['BARREL', 'CRAWLER', 'LADY', 'LID', 'SWING']);
  assert.deepEqual([...new Set(gltf.materials.map((m: any) => m.extras?.move).filter(Boolean))].sort(), Object.keys(MOVES).sort());
  assert.equal(extras.loop, 12);
  for (const name of Object.keys(MOVES)) {
    const [a, b] = [0, 1].map((t) => moveAt(name, t, extras.pivots[name]));
    a.forEach((v: number, i: number) => assert.ok(Math.abs(v - b[i]) < 1e-5, name));
  }
});

test('three overall views and the eleven scenes are there, whole attraction first', () => {
  assert.deepEqual(VIEWS.filter((v: any) => !v.scene).map((v) => v.n), ['Whole attraction', 'From above', 'Entrance']);
  assert.deepEqual(VIEWS.filter((v: any) => v.scene).map((v) => v.n), ['Lantern ghost', 'Threshold', 'Barrel', 'Ward', 'Crawler', 'Winged figure', 'Painted coffin', 'Chair', 'Swing', 'Bound figures', 'Exit ghost']);
  assert.equal(VIEWS[0].v, HOME);
  for (const v of VIEWS) assert.doesNotMatch(v.t, /hidden|not shown|not visible/i, v.n);
});

test('the page loads the viewer on request only, only for the Haunted House, with the standard GLB as fallback', () => {
  const component = readFileSync('src/components/HauntedViewer.astro', 'utf8');
  assert.match(component, /await import\('\.\.\/scripts\/haunted-house\/viewer\.js'\)/);
  assert.doesNotMatch(component, /import \{ createViewer \} from/);
  assert.match(component, /fallback: root\.dataset\.fallback/);
  assert.doesNotMatch(component, /(scripts|assets)\/(installation|jungle-safari)|data-room/, 'isolated from the other two viewers');
  const page = readFileSync('src/pages/attractions/[slug].astro', 'utf8');
  assert.match(page, /hasHaunt = a\.slug === 'haunted-house'/);
  assert.match(page, /hasHaunt \? <HauntedViewer/);
  for (const s of [800, 1280, 1920, 2560]) for (const e of ['avif', 'webp']) assert.ok(existsSync(`${dir}walkthrough-${s}.${e}`));
});

test('the page calls the product Haunted House, and says the layout is one example', () => {
  const page = readFileSync('src/pages/attractions/[slug].astro', 'utf8');
  const component = readFileSync('src/components/HauntedViewer.astro', 'utf8');
  assert.match(page, /one possible Haunted House layout/);
  for (const text of [page, component, JSON.stringify(VIEWS)]) assert.doesNotMatch(text, /haunted hospital/i);
});
