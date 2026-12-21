// Attraction architecture (owner, 21 Dec 2026): three profile pages, every other product on its
// category page; a photo-led catalogue; illustrations before photographs; promotional artwork
// never presented as a photograph; YouTube films where the owner placed them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { parse } from 'yaml';
import { resolve } from '../src/lib/resolve.ts';
import { consolidated } from '../src/config/redirects.ts';
import { NOW, attr, cat, img } from './helpers.ts';

const records = readdirSync('src/content/attractions')
  .filter((f) => f.endsWith('.yaml'))
  .map((f) => parse(readFileSync(`src/content/attractions/${f}`, 'utf8')));
const mediaRecord = (id: string) => parse(readFileSync(`src/content/media/attractions/${id}.yaml`, 'utf8'));
const PROFILES = ['haunted-house', 'jungle-safari', 'motion-theatre'];

test('exactly three products are profiles; every other one is consolidated into its category', () => {
  assert.deepEqual(records.filter((r) => r.presentation === 'profile').map((r) => r.slug).sort(), PROFILES);
  for (const r of records.filter((x) => x.presentation !== 'profile'))
    assert.equal(consolidated[r.slug], r.primaryCategory, `${r.slug}: redirects.ts consolidated map must match its primaryCategory`);
});

test('resolver: a product without a page leads to its block on its category page', () => {
  const c = {
    attractions: [attr('p', 'c', ['s1', 's2']), attr('e', 'c', ['s1'], { presentation: 'entry' }), attr('x', 'lonely', [], { presentation: 'entry' })],
    categories: [cat('c'), cat('lonely', { order: 2 })],
    media: [img('s1'), img('s2'), img('promo', { nature: 'promotional' })],
    venues: [], projects: [], credentials: [], capabilities: [], news: [],
  } as never;
  const r = resolve(c, { preview: false, now: NOW });
  const by = (id: string) => r.attractions.find((a) => a.id === id)!;
  assert.equal(by('p').href, '/attractions/p/');
  assert.equal(by('e').href, '/attractions/category/c/#e');
  assert.equal(by('e').destination, 'category');
  assert.equal(by('x').href, '/attractions/category/lonely/#x', 'one offered product is enough for a category page');
});

test('promotional artwork is never counted or shown as a photograph', () => {
  const c = {
    attractions: [attr('a', 'c', ['promo', 'promo2'])],
    categories: [cat('c')],
    media: [img('promo', { nature: 'promotional' }), img('promo2', { nature: 'promotional' })],
    venues: [], projects: [], credentials: [], capabilities: [], news: [],
  } as never;
  const a = resolve(c, { preview: false, now: NOW }).attractions[0];
  assert.equal(a.photos.length, 0);
  assert.equal(a.promotional.length, 2);
  assert.equal(a.hasPage, false, 'promotional artwork never opens a profile page');
  for (const id of ['the-walk-vr-promotional', 'hunter-shooting-simulator-promotional']) {
    const m = mediaRecord(id);
    assert.equal(m.nature, 'promotional');
    assert.notEqual(m.gallery, true, `${id} must stay out of photograph galleries`);
    assert.match(typeof m.caption === 'string' ? m.caption : m.caption.visitor, /promotional artwork/i);
  }
});

test('YouTube films are placed where the owner asked', () => {
  const yt = (id: string) => mediaRecord(id).external;
  assert.deepEqual(yt('showcase-compilation'), { provider: 'youtube', id: 'CzwWG6vVGuM' });
  assert.deepEqual(yt('tunnel-ride'), { provider: 'youtube', id: 'vaSDc_ABI-o' });
  assert.deepEqual(yt('horror-house-walkthrough'), { provider: 'youtube', id: 'ZL6PBo58dl4' });
  assert.deepEqual(yt('jungle-safari-walkthrough'), { provider: 'youtube', id: 'E4ibbq0g-Lg' });
  const media = (slug: string) => records.find((r) => r.slug === slug).media as string[];
  assert.ok(media('haunted-house').includes('horror-house-walkthrough'));
  assert.ok(media('jungle-safari').includes('jungle-safari-walkthrough'));
  assert.equal(mediaRecord('tunnel-ride').category, 'illusion-experiences');
  assert.ok(!records.some((r) => (r.media as string[]).includes('showcase-compilation')), 'the compilation is company-wide, not one product’s');
  assert.match(readFileSync('src/pages/index.astro', 'utf8'), /media\.get\('showcase-compilation'\)/);
});

// Built output (npm run verify builds both before the tests run).
for (const [label, dir] of [['production', 'dist'], ['preview', '.tmp/claims-preview']] as const) {
  if (!existsSync(`${dir}/attractions/index.html`)) continue;
  const page = (p: string) => readFileSync(`${dir}${p}index.html`, 'utf8');
  const built = (p: string) => existsSync(`${dir}${p}index.html`);

  test(`${label}: only the three profiles have product pages`, () => {
    const dirs = readdirSync(`${dir}/attractions`, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'category').map((d) => d.name).sort();
    assert.ok(dirs.every((d) => PROFILES.includes(d)), `unexpected product pages: ${dirs.join(', ')}`);
  });

  test(`${label}: every attraction link leads to a built page and an existing anchor`, () => {
    const cats = existsSync(`${dir}/attractions/category`) ? readdirSync(`${dir}/attractions/category`, { withFileTypes: true }) : [];
    const pages = ['/attractions/', '/', ...cats.filter((d) => d.isDirectory()).map((d) => `/attractions/category/${d.name}/`)].filter(
      (p) => existsSync(`${dir}${p}index.html`),
    );
    for (const p of pages) {
      for (const [, href] of page(p).matchAll(/href="(\/attractions\/[^"]*)"/g)) {
        const [path, hash] = href.split('#');
        assert.ok(built(path), `${p}: link to unbuilt ${href}`);
        if (hash) assert.match(page(path), new RegExp(`id="${hash}"`), `${p}: ${href} has no #${hash} target`);
      }
    }
  });

  test(`${label}: the catalogue is photo-led (no drawings)`, () => {
    assert.doesNotMatch(page('/attractions/'), /data-art=/);
  });

  test(`${label}: category and profile pages explain first and show photographs last`, () => {
    const targets = [...PROFILES.map((s) => `/attractions/${s}/`), ...(existsSync(`${dir}/attractions/category`) ? readdirSync(`${dir}/attractions/category`).map((s) => `/attractions/category/${s}/`) : [])].filter(built);
    for (const p of targets) {
      const html = page(p);
      const media = html.indexOf('id="h-media"');
      const lastDrawing = html.lastIndexOf('data-art=');
      if (media >= 0 && lastDrawing >= 0) assert.ok(lastDrawing < media, `${p}: a drawing appears after Photographs & Videos`);
      if (media >= 0) {
        const enquiry = html.indexOf('id="enquiry-close"');
        assert.ok(enquiry > media, `${p}: Photographs & Videos must come right before the enquiry`);
        assert.doesNotMatch(html.slice(media, enquiry), /<h2(?![^>]*sr-only)[^>]*>(?![^<]*Photographs)/, `${p}: no section after Photographs & Videos except the enquiry`);
      }
    }
  });
}

test('preview: films play from YouTube on click only (nothing loads before)', () => {
  if (!existsSync('.tmp/claims-preview/attractions/jungle-safari/index.html')) return;
  const html = readFileSync('.tmp/claims-preview/attractions/jungle-safari/index.html', 'utf8');
  assert.match(html, /data-embed="https:\/\/www\.youtube-nocookie\.com\/embed\/E4ibbq0g-Lg\?autoplay=1&amp;rel=0"/);
  assert.doesNotMatch(html, /<iframe[^>]*youtube/, 'no iframe before the visitor presses play');
});
