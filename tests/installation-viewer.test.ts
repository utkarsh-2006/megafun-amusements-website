// Motion Theatre 3D installation: the model, the views and the page must agree with each other.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { VIEWS } from '../src/scripts/installation/views.js';

const file = 'src/assets/installation/motion-theatre.glb';
const glb = readFileSync(file);
const gltf = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString('utf8'));
const groups: any[] = gltf.scenes[0].nodes.map((n: number) => gltf.nodes[n]);

test('the model is a valid, light GLB with the screen as its own group', () => {
  assert.equal(glb.toString('latin1', 0, 4), 'glTF');
  assert.equal(glb.readUInt32LE(8), glb.length);
  assert.ok(statSync(file).size < 900_000, 'the model must stay under 900 KB');
  const screen = groups.find((g) => g.name === 'SCREEN');
  assert.deepEqual(screen.children.map((c: number) => gltf.nodes[c].name), ['SCREEN_Panel', 'SCREEN_Picture']);
  for (const g of groups.filter((x) => x.name !== 'SCREEN')) for (const c of g.children) assert.doesNotMatch(gltf.nodes[c].name, /SCREEN/);
});

test('the screen stands in front of the audience and faces it', () => {
  const at = (name: string) => gltf.nodes.find((n: any) => n.name === name).matrix;
  const rails = groups.find((g) => g.name === 'RAILS').children.map((c: number) => gltf.nodes[c].matrix[14]);
  assert.ok(at('SCREEN_Picture')[14] > Math.max(...rails) + 2, 'clear floor between the rail and the screen');
  assert.ok(at('SCREEN_Panel')[14] > at('SCREEN_Picture')[14], 'the panel is behind the picture');
});

test('views only hide groups that exist, and the default view is the complete installation', () => {
  assert.equal(VIEWS[0].n, 'Complete installation');
  assert.equal(VIEWS[0].screen, true);
  assert.ok(VIEWS.some((v) => v.n === 'Seating only' && v.screen === false));
  const names = groups.map((g) => g.name);
  for (const v of VIEWS) for (const g of v.hide ?? []) assert.ok(names.includes(g), `${v.n} hides unknown group ${g}`);
});

test('the page loads the viewer on request only, and only on the Motion Theatre page', () => {
  const component = readFileSync('src/components/InstallationViewer.astro', 'utf8');
  assert.match(component, /await import\('\.\.\/scripts\/installation\/viewer\.js'\)/);
  assert.doesNotMatch(component, /import \{ createViewer \} from/);
  const page = readFileSync('src/pages/attractions/[slug].astro', 'utf8');
  assert.match(page, /has3d = a\.slug === 'motion-theatre'/);
  assert.match(page, /has3d \? <InstallationViewer/);
  for (const s of [800, 1280, 1920, 2560]) for (const e of ['avif', 'webp']) assert.ok(existsSync(`src/assets/installation/installation-${s}.${e}`));
});

test('every component has a real explanation and a point on the model to join it to', () => {
  const parts = VIEWS.filter((v) => v.part);
  assert.deepEqual(parts.map((v) => v.n), ['Seats', 'Lap belt', 'Hand grips', 'Motion base', 'Foot bar', 'Safety rail', 'Projection screen']);
  for (const v of parts) {
    assert.equal(v.at?.length, 3, `${v.n} needs a point`);
    assert.ok(v.t.length > 80, `${v.n} needs more than a label`);
  }
  // Owner, 25 Dec 2026: notes explain the attraction, never what a camera angle leaves out.
  for (const v of VIEWS) assert.doesNotMatch(JSON.stringify(v), /hidden|not shown|not visible/i, v.n);
});

test('all product pages share one composition', () => {
  // Owner, 25 Dec 2026, composition of 2 Jan 2027: the same opening, order and facts on every product page; only the ground's colour differs.
  const page = readFileSync('src/pages/attractions/[slug].astro', 'utf8');
  const at = (s: string) => {
    assert.equal(page.split(s).length, 2, `${s} must appear once`);
    return page.indexOf(s);
  };
  const order = [at('id="h-product"'), at('<p class="at-lead">{a.summary}'), at('label="Email about this attraction"'), at('<JungleViewer fig'), at('<InstallationViewer fig'), at('What guests experience</h2>'), at('<dl class="at-facts">'), at('id="h-room"'), at('id="h-media"')];
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.doesNotMatch(page, /InstallationDetails|Prefer email|Request specifications|h-specs|btn btn-/);
});
