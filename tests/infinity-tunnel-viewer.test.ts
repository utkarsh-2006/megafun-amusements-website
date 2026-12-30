// Infinity Tunnel 3D figure: the model, the pictures, the two views, the turning wall and the page must agree with each other.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { HOME, INSIDE, LIMITS, PACE } from '../src/scripts/infinity-tunnel/views.js';
import { artworkByName, usableArtwork } from '../src/config/artwork.ts';

const read = (path: string) => readFileSync(path, 'utf8');
const dir = 'src/assets/infinity-tunnel/';
const component = read('src/components/TunnelViewer.astro');
const interaction = read('src/scripts/infinity-tunnel/interaction.js');
const viewer = read('src/scripts/infinity-tunnel/viewer.js');
const page = read('src/pages/attractions/[slug].astro');
const record = read('src/content/attractions/infinity-tunnel.yaml');

test('the download is light and whole, and both pictures exist at every size', () => {
  assert.ok(statSync(`${dir}infinity-tunnel.bin.gz`).size < 400_000, 'the model must stay light');
  assert.ok(gunzipSync(readFileSync(`${dir}infinity-tunnel.bin.gz`)).length > 0);
  for (const name of ['outside', 'inside']) for (const w of [1280, 1920, 2560]) for (const e of ['avif', 'webp']) assert.ok(existsSync(`${dir}${name}-${w}.${e}`), `${name}-${w}.${e}`);
  assert.equal(readdirSync(dir).length, 13);
});

test('only the first picture is asked for by the page; the viewer, the model and the inside picture wait', () => {
  assert.match(interaction, /loadViewer = \(\) => import\('\.\/viewer\.js'\)/);
  assert.doesNotMatch(component + interaction, /import \{ createViewer \} from/);
  assert.equal(component.match(/ data-src=\{/g)?.length, 1);
  assert.equal(component.match(/fetchpriority="high"/g)?.length, 1);
});

test('the lining, both patterned ends and the reflections turn by one shared angle', () => {
  assert.equal(viewer.match(/float round_\(vec2/g)?.length, 1, 'one function gives the angle');
  assert.ok(viewer.match(/round_\(/g)!.length >= 4, 'every patterned surface asks it');
  assert.equal(viewer.match(/-\s*turn\b/g)?.length, 1, 'nothing else applies the turning by itself');
  assert.ok(PACE > 0);
});

test('inside, the visitor stands still and may look all the way round, but not straight up or down', () => {
  assert.deepEqual(Object.keys(INSIDE).sort(), ['across', 'pitch', 'yaw']);
  assert.ok(LIMITS.lookUp < 90 && LIMITS.lookDown > -90);
  assert.ok(!Object.keys(LIMITS).some((k) => /yaw/i.test(k)), 'no limit sideways');
  assert.match(component, /\.live:not\(\.inside\) \.tools \{ display: flex; \}/, 'zoom buttons belong to the outside view');
  assert.ok(HOME.dist > LIMITS.minDist && HOME.dist < LIMITS.maxDist);
});

test('the figure offers both views and pause, and stands once, on the Infinity Tunnel', () => {
  assert.match(component, /data-view="outside">Outside View</);
  assert.match(component, /data-view="inside">Inside View</);
  assert.match(component, /data-spin>Pause rotation</);
  assert.match(page, /hasTunnel = a\.slug === 'infinity-tunnel'/);
  assert.match(page, /\{hasTunnel && <div[^>]*><TunnelViewer/);
  assert.equal(page.match(/<TunnelViewer/g)?.length, 1);
});

test('the Infinity Tunnel is never explained with mirrors, and Mirror Maze pictures never carry its name', () => {
  const shownText = record.split('\n').filter((l) => !/^(sourceNote|related):/.test(l)).join('\n');
  assert.doesNotMatch(shownText, /mirror|endless|without end/i);
  assert.doesNotMatch(record, /^illustrations:/m);
  assert.ok(!usableArtwork(true).includes('facing-mirrors'));
  assert.doesNotMatch(JSON.stringify(artworkByName('facing-mirrors')), /tunnel/i);
  const media = 'src/content/media/attractions/';
  for (const n of ['amber', 'green', 'magenta', 'red', 'walk', 'walk-poster']) {
    const visible = read(`${media}infinite-tunnel-${n}.yaml`).split('\n').filter((l) => /^(alt|caption|textAlternative|  )/.test(l)).join('\n');
    assert.match(visible, /Mirror Maze/, n);
    assert.doesNotMatch(visible, /Infinit[ey] Tunnel/i, n);
  }
  for (const id of ['infinite-tunnel-photo', 'tunnel-ride']) { assert.match(read(`${media}${id}.yaml`), /Infinity Tunnel/); assert.ok(record.includes(`"${id}"`)); }
});
