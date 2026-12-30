// Jungle Safari 3D room: the packed model, its standard copy, the views and the page must agree with each other.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { VIEWS, HOME } from '../src/scripts/jungle-safari/views.js';
import { packed, unpack } from '../src/scripts/jungle-safari/unpack.js';

const dir = 'src/assets/jungle-safari/';
const glb = readFileSync(`${dir}jungle-safari.glb`);
const jsonLength = glb.readUInt32LE(12);
const gltf = JSON.parse(glb.subarray(20, 20 + jsonLength).toString('utf8'));
const figures = (j: any) => j.nodes.filter((n: any) => n.extras?.motion).map((n: any) => n.name).sort();

test('the packed download is light and unpacks to the same room as the standard GLB', () => {
  assert.ok(statSync(`${dir}jungle-safari.pack.gz`).size < 1_550_000, 'the packed model must stay about 1.5 MB');
  assert.equal(glb.toString('latin1', 0, 4), 'glTF');
  assert.equal(glb.readUInt32LE(8), glb.length);
  const raw = gunzipSync(readFileSync(`${dir}jungle-safari.pack.gz`));
  const buffer = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer;
  assert.ok(packed(buffer));
  const { j } = unpack(buffer) as any;
  assert.equal(j.nodes.length, gltf.nodes.length);
  assert.deepEqual(j.meshes, gltf.meshes);
  assert.deepEqual(figures(j), figures(gltf));
  assert.equal(figures(j).length, 16);
});

test('the nine approved views are there, whole room first', () => {
  assert.deepEqual(VIEWS.map((v) => v.n), ['Whole room', 'From above', 'Along the path', 'Tiger', 'Crocodile', 'Snakes', 'Dinosaurs', 'Gorilla', 'Birds']);
  assert.equal(VIEWS[0].v, HOME);
  for (const v of VIEWS) assert.doesNotMatch(v.t, /hidden|not shown|not visible/i, v.n);
});

test('the page loads the viewer on request only, only for Jungle Safari, with the standard GLB as fallback', () => {
  const component = readFileSync('src/components/JungleViewer.astro', 'utf8');
  assert.match(component, /await import\('\.\.\/scripts\/jungle-safari\/viewer\.js'\)/);
  assert.doesNotMatch(component, /import \{ createViewer \} from/);
  assert.match(component, /fallback: root\.dataset\.fallback/);
  assert.doesNotMatch(component, /scripts\/installation|assets\/installation/, 'isolated from the Motion Theatre viewer');
  const page = readFileSync('src/pages/attractions/[slug].astro', 'utf8');
  assert.match(page, /hasRoom = a\.slug === 'jungle-safari'/);
  assert.match(page, /\{hasRoom && <div[^>]*><JungleViewer/);
  for (const s of [800, 1280, 1920, 2560]) for (const e of ['avif', 'webp']) assert.ok(existsSync(`${dir}room-${s}.${e}`));
});

test('the page says the room is one example that can be customised, before the photographs', () => {
  const page = readFileSync('src/pages/attractions/[slug].astro', 'utf8');
  const room = page.indexOf('one possible Jungle Safari room layout');
  assert.ok(room > 0 && room < page.indexOf('id="h-media"'));
  assert.match(page, /selection, arrangement and quantity of animatronic figures/);
});
