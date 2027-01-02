// Attraction architecture (owner, 21 Dec 2026): five profile pages, every other product on its
// category page; a photo-led catalogue; illustrations before photographs; promotional artwork
// never presented as a photograph; YouTube films where the owner placed them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { parse } from 'yaml';
import { resolve } from '../src/lib/resolve.ts';
import { attractionGroups, groupOf, photoCopies } from '../src/config/attraction-groups.ts';
import { figures } from '../src/config/illusion-figures.ts';
import { consolidated, discontinued } from '../src/config/redirects.ts';
import { NOW, attr, cat, img } from './helpers.ts';

const records = readdirSync('src/content/attractions')
  .filter((f) => f.endsWith('.yaml'))
  .map((f) => parse(readFileSync(`src/content/attractions/${f}`, 'utf8')));
const mediaRecord = (id: string) => parse(readFileSync(`src/content/media/attractions/${id}.yaml`, 'utf8'));
const PROFILES = ['haunted-house', 'infinity-tunnel', 'jungle-safari', 'mirror-maze', 'motion-theatre'];

test('exactly five products are profiles; every other one is consolidated into its category', () => {
  assert.deepEqual(records.filter((r) => r.presentation === 'profile').map((r) => r.slug).sort(), PROFILES);
  for (const r of records.filter((x) => x.presentation !== 'profile'))
    assert.equal(consolidated[r.slug], r.primaryCategory, `${r.slug}: redirects.ts consolidated map must match its primaryCategory`);
  for (const slug of PROFILES) assert.ok(!(slug in consolidated), `${slug} has its own page and must not redirect away from it`);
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

test('two grouped pages present the seven illusions, in the owner’s order and names (27 Dec 2026)', () => {
  const name = (id: string) => records.find((r) => r.slug === id).name;
  assert.deepEqual(attractionGroups.map((g) => [g.slug, g.name, g.members.map(name)]), [
    ['spatial-perspective-illusions', 'Spatial & Perspective Illusions', ['Ames Room', 'Beuchet Chair', 'Tilt Room']],
    ['interactive-visual-illusions', 'Interactive & Visual Illusions', ['Face Swap Illusion', 'Clone Room', 'Kaleidoscope', 'Head on a Platter']],
  ]);
  for (const g of attractionGroups) for (const id of g.members) {
    const r = records.find((x) => x.slug === id);
    assert.equal(r.presentation, 'entry', `${id} has no page of its own`);
    assert.equal(r.primaryCategory, g.category);
  }
});

test('resolver: a grouped attraction leads to its section on the group page', () => {
  const g = attractionGroups[0];
  const content = (extra: unknown[] = []) => ({
    attractions: [...g.members.map((id) => attr(id, g.category, ['s1'], { presentation: 'entry' })), ...extra],
    categories: [cat(g.category)],
    media: [img('s1')],
    venues: [], projects: [], credentials: [], capabilities: [], news: [],
  }) as never;
  const r = resolve(content(), { preview: false, now: NOW });
  assert.deepEqual(r.groups.map((x) => [x.slug, x.attractions.map((a) => a.id)]), [[g.slug, g.members]], 'a group without members is not built');
  for (const a of r.attractions) {
    assert.equal(a.destination, 'group');
    assert.equal(a.href, `/attractions/${g.slug}/#${a.slug}`);
  }
  assert.throws(() => resolve(content([attr(g.slug, g.category, ['s1'])]), { preview: false, now: NOW }), /slug/i, 'a product cannot take a group page’s address');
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
  assert.ok(media('infinity-tunnel').includes('tunnel-ride'), 'identified as the Infinity Tunnel (owner, 27 Dec 2026)');
  assert.ok(!records.some((r) => (r.media as string[]).includes('showcase-compilation')), 'the compilation is company-wide, not one product’s');
  // The compilation plays on Turnkey & Engineering only (owner, 2 Jan 2027: it left the homepage).
  assert.match(readFileSync('src/config/page-copy.ts', 'utf8'), /id: 'showcase-compilation'/);
  assert.doesNotMatch(readFileSync('src/pages/index.astro', 'utf8'), /VideoEmbed|<Photo\b|showcase-compilation/);
});

// Built output (npm run verify builds both before the tests run).
for (const [label, dir] of [['production', 'dist'], ['preview', '.tmp/claims-preview']] as const) {
  if (!existsSync(`${dir}/attractions/index.html`)) continue;
  const page = (p: string) => readFileSync(`${dir}${p}index.html`, 'utf8');
  const built = (p: string) => existsSync(`${dir}${p}index.html`);

  test(`${label}: only the five profiles and the two grouped pages have attraction pages`, () => {
    const dirs = readdirSync(`${dir}/attractions`, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'category').map((d) => d.name).sort();
    assert.deepEqual(dirs, [...PROFILES, ...attractionGroups.map((g) => g.slug)].sort());
  });

  test(`${label}: Infinity Tunnel and Mirror Maze stay listed on their category page, link to their pages and keep their 3D figures there`, () => {
    const category = page('/attractions/category/illusion-experiences/');
    assert.doesNotMatch(category, /data-tunnel|data-maze|data-canvas/, 'no interactive figure on the category page');
    for (const [slug, figure, other] of [['infinity-tunnel', 'data-tunnel', 'data-maze'], ['mirror-maze', 'data-maze', 'data-tunnel']]) {
      const block = category.slice(category.indexOf(`<article id="${slug}"`)).split('</article>')[0];
      assert.match(block, new RegExp(`href="/attractions/${slug}/"[^>]*>View attraction`));
      assert.match(page('/attractions/'), new RegExp(`href="/attractions/${slug}/"`));
      const html = page(`/attractions/${slug}/`);
      assert.match(html, new RegExp(`<figure[^>]*${figure}`));
      assert.doesNotMatch(html, new RegExp(`<figure[^>]*${other}`));
      assert.match(html, /id="h-media"/);
      assert.doesNotMatch(html, /Specifications<|Request specifications/);
    }
    assert.match(page('/attractions/infinity-tunnel/'), /embed\/vaSDc_ABI-o/);
    assert.match(page('/attractions/mirror-maze/'), /infinite-tunnel-walk\.mp4/);
    if (existsSync(`${dir}/_redirects`)) {
      const rules = readFileSync(`${dir}/_redirects`, 'utf8');
      assert.match(rules, /^\/products\/mirror-maze\/2 \/attractions\/mirror-maze\/ 301$/m);
      assert.match(rules, /^\/latest-update\/infinite-tunnel-the\/59 \/attractions\/infinity-tunnel\/ 301$/m);
      assert.match(rules, /^\/attractions\/infinite-tunnel\/ \/attractions\/infinity-tunnel\/ 301$/m);
      assert.doesNotMatch(rules, /^\/attractions\/(infinity-tunnel|mirror-maze)\/ /m);
    }
  });

  test(`${label}: each grouped page shows every member with its text and email link, and one Photos gallery at the bottom`, () => {
    for (const g of attractionGroups) {
      const html = page(`/attractions/${g.slug}/`);
      const at = g.members.map((id) => html.search(new RegExp(`<section[^>]*id="${id}"`)));
      assert.ok(at.every((x, i) => x > 0 && (i === 0 || x > at[i - 1])), `${g.slug}: sections in order`);
      g.members.forEach((id, i) => {
        const block = html.slice(at[i], html.indexOf('</section>', at[i]));
        const r = records.find((x) => x.slug === id);
        const summary = typeof r.summary === 'string' ? r.summary : r.summary.visitor;
        assert.match(block, new RegExp(`<h2[^>]*>\\s*${r.name}\\s*</h2>`), `${id}: heading`);
        assert.ok(block.includes(summary), `${id}: summary`);
        // Title, text, 3D figure; no photographs, no drawings (owner, 29 Dec 2026).
        const order = ['<h2', 'What guests experience', `data-illusion="${id}"`].map((s) => block.indexOf(s));
        assert.ok(order.every((x, k) => x > 0 && (k === 0 || x > order[k - 1])), `${id}: order ${order}`);
        assert.doesNotMatch(block, /data-lightbox-item|data-art=|>\s*Photos\s*</, `${id}: no photographs or drawings between the attractions`);
        const plain = block.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))); // EmailLink encodes addresses
        assert.match(plain, new RegExp(`href="mailto:[^"]*subject=[^"&]*${encodeURIComponent(r.name)}`), `${id}: email link names it`);
        assert.ok(block.includes(`Email about ${r.name}`), `${id}: email label`);
      });
      // One Photos section closes the page, after the last attraction: every photograph once, captioned, in the attractions' order.
      assert.equal((html.match(/<h2[^>]*>\s*Photos\s*<\/h2>/g) ?? []).length, 1, `${g.slug}: one Photos heading`);
      const from = html.indexOf('id="h-photos"');
      assert.ok(from > html.indexOf('</section>', at.at(-1)) && from < html.indexOf('id="enquiry-close"'), `${g.slug}: Photos at the bottom`);
      const gallery = html.slice(from, html.indexOf('</section>', from));
      const media = g.members.flatMap((id) => (records.find((x) => x.slug === id).media as string[]).filter((m) => !photoCopies.includes(m)).map(() => records.find((x) => x.slug === id).name as string));
      const captions = [...gallery.matchAll(/<figcaption[^>]*>([^<]*)/g)].map((m) => m[1]);
      assert.equal(captions.length, media.length, `${g.slug}: photographs`);
      media.forEach((name, k) => assert.ok(captions[k].startsWith(name), `${g.slug}: caption ${k + 1} names ${name}`));
      assert.equal((html.match(/<h1/g) ?? []).length, 1);
      assert.match(html, /id="enquiry-close"/);
      assert.doesNotMatch(html, /Specifications</);
      // 3D figures (owner, 27 Dec 2026): one inside the section of each attraction that has one, nowhere else.
      const own = g.members.filter((id) => id in figures);
      assert.equal((html.match(/<canvas/g) ?? []).length, own.length, `${g.slug}: one figure each`);
      for (const id of own) assert.ok(html.slice(html.search(new RegExp(`<section[^>]*id="${id}"`))).split('</section>')[0].includes(`data-illusion="${id}"`), `${id}: figure in its own section`);
    }
  });

  test(`${label}: the catalogue and the category page list each group once, and its members only inside it`, () => {
    for (const p of ['/attractions/', '/attractions/category/illusion-experiences/']) {
      const html = page(p);
      for (const g of attractionGroups) {
        assert.equal((html.match(new RegExp(`<article id="${g.slug}"`, 'g')) ?? []).length, 1, `${p}: one entry for ${g.slug}`);
        assert.match(html, new RegExp(`href="/attractions/${g.slug}/"`));
        for (const id of g.members) {
          assert.equal((html.match(new RegExp(` id="${id}"`, 'g')) ?? []).length, 1, `${p}: ${id} appears once`);
          assert.doesNotMatch(html, new RegExp(`/attractions/category/[^"]*#${id}"`), `${p}: ${id} no longer links to the category page`);
        }
      }
    }
    if (existsSync(`${dir}/_redirects`)) {
      const rules = readFileSync(`${dir}/_redirects`, 'utf8');
      for (const g of attractionGroups) for (const id of g.members) assert.ok(rules.includes(`/attractions/${id}/ /attractions/${groupOf(id)!.slug}/#${id} 301`), id);
    }
  });

  test(`${label}: discontinued products and categories appear nowhere on the site (owner, 28 Dec 2026)`, () => {
    const files = readdirSync(dir, { recursive: true }).map((f) => String(f).replace(/\\/g, '/'));
    assert.deepEqual(files.filter((f) => /vr-egg|egg-(pair|booth)|EggViewer|walk-vr|hunter|virtual-reality|interactive-games/i.test(f)), [], 'no page, image, model or script of theirs is built');
    for (const f of files.filter((x) => /\.(html|xml|json|txt|js|css|webmanifest)$/.test(x)))
      assert.doesNotMatch(readFileSync(`${dir}/${f}`, 'utf8'), /\bVR (Egg|headset|capsule|simulator)|9D VR|Walk VR|Hunter|Hunting Sim|virtual[- ]reality|Interactive Entertainment Machines|interactive-games|shooting (sim|game)|data-egg/i, f);
    const main = page('/attractions/').split('<main')[1].split('</main>')[0];
    assert.doesNotMatch(main, /overview\s*<|No attractions/i);
    const counts = Object.fromEntries([...main.matchAll(/data-group="([^"]+)" data-count="(\d+)"/g)].map(([, g, n]) => [g, Number(n)]));
    assert.deepEqual(counts, { 'themed-walkthroughs': 2, 'immersive-theatres': 1, 'illusion-experiences': 9 });
    if (!existsSync(`${dir}/_redirects`)) return;
    const rules = readFileSync(`${dir}/_redirects`, 'utf8').split('\n');
    for (const from of discontinued) assert.ok(rules.includes(`${from} /attractions/ 301`), from);
  });

  test(`${label}: every attraction link leads to a built page and an existing anchor`, () => {
    const cats = existsSync(`${dir}/attractions/category`) ? readdirSync(`${dir}/attractions/category`, { withFileTypes: true }) : [];
    const pages = ['/attractions/', '/', ...attractionGroups.map((g) => `/attractions/${g.slug}/`), ...cats.filter((d) => d.isDirectory()).map((d) => `/attractions/category/${d.name}/`)].filter(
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
