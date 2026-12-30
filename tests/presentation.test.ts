// Presentation pictures (owner, 28 Dec 2026): renders on the homepage and the main catalogue only, one per offered attraction,
// each in its own file; photographs everywhere else.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { presentation } from '../src/config/presentation.ts';

const DIR = 'src/assets/presentation';
const records = readdirSync('src/content/attractions').filter((f) => f.endsWith('.yaml')).map((f) => parse(readFileSync(`src/content/attractions/${f}`, 'utf8')));
const all = Object.entries(presentation).flatMap(([slug, p]) => [['catalogue', slug, p.catalogue], ...(p.home ? [['home', slug, p.home]] : [])] as ['catalogue' | 'home', string, typeof p.catalogue][]);

test('every offered attraction has a catalogue picture, and only offered attractions have one', () => {
  assert.deepEqual(Object.keys(presentation).sort(), records.filter((r) => r.presentation !== 'held').map((r) => r.slug).sort());
});

test('each picture is named after its own attraction, exists once, and says what it shows', () => {
  for (const [place, slug, p] of all) {
    assert.equal(p.file, `${slug}-${place}.jpg`);
    assert.match(p.alt, /^3D render /, `${p.file}: the description says it is a render, not a photograph`);
  }
  assert.deepEqual(readdirSync(DIR).sort(), all.map(([, , p]) => p.file).sort(), 'no unused or missing file');
});

test('the pictures are used by the homepage, the main catalogue and the Turnkey film thumbnail only', () => {
  const read = (f: string) => readFileSync(f, 'utf8');
  for (const f of ['src/pages/attractions/[slug].astro', 'src/pages/attractions/category/[slug].astro']) assert.doesNotMatch(read(f), /presentation(View|\.ts)|PresentationImage/, f);
  assert.match(read('src/pages/index.astro'), /presentationView\(a\.slug, 'home'\)/);
  assert.match(read('src/pages/turnkey-engineering/index.astro'), /view=\{presentationView\('motion-theatre', 'home'\)\}/);
  assert.match(read('src/components/Catalogue.astro'), /current \? undefined : presentationView\(a\.slug, 'catalogue'\)/, 'category pages keep the photographs');
});

test('the line above a review-only list stays hidden from visitors', () => {
  assert.match(readFileSync('src/components/Catalogue.astro', 'utf8'), /data-review-note=\{texts\.length === 0 \? '' : undefined\}/);
});
