import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve, attractionHref, ContentError } from '../src/lib/resolve.ts';
import { NOW, daysAgo, img, cat, attr, venue, project, capability, credential, article, empty, thinLaunch } from './helpers.ts';

const prod = { preview: false, now: NOW };

test('navigation is always the same five items, even with no content', () => {
  assert.deepEqual(resolve(empty(), prod).nav.map((n) => n.href), ['/', '/attractions/', '/turnkey-engineering/', '/updates/', '/contact/']);
});

test('thin-launch baseline produces the structure required by brief §6.1', () => {
  const r = resolve(thinLaunch(), prod);
  assert.equal(r.attractions.length, 3);
  assert.equal(r.categories.length, 1);
  assert.equal(r.categories[0].hasPage, true, '3 attractions in one category → category page');
  assert.equal(r.projectsLive, false, '2 showcases → no Projects archive');
  assert.equal(r.selectedWork.length, 2, 'homepage Selected Work may show the 2 entries');
  assert.equal(r.solutionsLive, false);
  assert.equal(r.newsLive, true, '1 article → News index exists');
  assert.equal(r.homeNews.length, 0, 'Latest News module stays hidden with 1 article');
  assert.equal(r.credentialsLive, false);
  assert.equal(r.credentials.length, 0);
  assert.equal(r.turnkeyLive, true);
  assert.equal(r.capabilityProfile, null);
  assert.deepEqual(r.nav.map((n) => n.label), ['Home', 'Attractions', 'Turnkey & Engineering', 'Updates', 'Contact']);
});

test('attraction detail gate: 2 stills, or 1 video + 1 still/poster', () => {
  const c = empty();
  c.categories.push(cat('c'));
  c.media.push(img('s1'), img('s2'), img('poster'), { id: 'v', data: { ...img('v').data, kind: 'video', file: undefined, external: { provider: 'youtube', id: 'x' }, poster: 'poster', textAlternative: 't' } });
  c.attractions.push(attr('one-still', 'c', ['s1']), attr('two-stills', 'c', ['s1', 's2']), attr('video-poster', 'c', ['v']), attr('video-only-no-poster', 'c', []));
  const r = resolve(c, prod);
  assert.deepEqual(r.attractions.filter((a) => a.hasPage).map((a) => a.id).sort(), ['two-stills', 'video-poster']);
  assert.equal(r.attractions.length, 4, 'every offered product is listed, with or without a page');
});

test('pending, restricted and expired media never count in production', () => {
  const c = empty();
  c.categories.push(cat('c'));
  c.media.push(img('ok'), img('pend', { rights: 'pending' }), img('restr', { rights: 'restricted' }), img('old', { expires: daysAgo(1) }));
  c.attractions.push(attr('a', 'c', ['ok', 'pend']), attr('b', 'c', ['ok', 'restr']), attr('d', 'c', ['ok', 'old']));
  assert.equal(resolve(c, prod).attractions.filter((a) => a.hasPage).length, 0);
  assert.equal(resolve(c, { preview: true, now: NOW }).attractions.filter((a) => a.hasPage).length, 1, 'preview accepts pending media only');
});

test('preview shows draft records flagged as drafts; production hides them', () => {
  const c = thinLaunch();
  c.attractions[0].data.status = 'review';
  assert.equal(resolve(c, prod).attractions.length, 2);
  const p = resolve(c, { preview: true, now: NOW });
  assert.equal(p.attractions.length, 3);
  assert.equal(p.attractions.find((a) => a.id === 'a1')!.draft, true);
});

test('non-active attractions are excluded from category counts', () => {
  const c = thinLaunch();
  for (const a of c.attractions) if (a.data.primaryCategory === c.attractions[0].data.primaryCategory) a.data.operationalStatus = 'temporarily_unavailable';
  const r = resolve(c, prod);
  assert.equal(r.categories.some((x) => x.id === c.attractions[0].data.primaryCategory && x.hasPage), false, 'no active product → no category page');
});

test('projects archive at 3 showcases; case study needs archive + 3 media + brief/scope/delivery', () => {
  const c = thinLaunch();
  c.media.push(img('p3-1'), img('p3-2'), img('p3-3'));
  const full = { brief: 'b', scope: ['x'], delivery: [{ stage: 's', detail: 'd', model: 'in_house' as const }] };
  c.projects.push(project('p3', ['p3-1', 'p3-2', 'p3-3'], { depth: 'case-study', slug: 'p3', ...full }));
  const r = resolve(c, prod);
  assert.equal(r.projectsLive, true);
  assert.deepEqual(r.projects.filter((p) => p.hasPage).map((p) => p.id), ['p3']);

  c.projects[2].data.media = ['p3-1', 'p3-2'];
  assert.equal(resolve(c, prod).projects.find((p) => p.id === 'p3')!.hasPage, false, '2 media → shown as showcase only');
});

test('case study cannot have a page while the archive is not live', () => {
  const c = empty();
  c.media.push(img('m1'), img('m2'), img('m3'));
  c.projects.push(project('cs', ['m1', 'm2', 'm3'], { depth: 'case-study', slug: 'cs', brief: 'b', scope: ['s'], delivery: [{ stage: 's', detail: 'd', model: 'in_house' }] }));
  const r = resolve(c, prod);
  assert.equal(r.projectsLive, false);
  assert.equal(r.projects[0].hasPage, false);
});

test('undisclosed projects are withheld in production', () => {
  const c = thinLaunch();
  c.projects[0].data.disclosureApproved = false;
  assert.equal(resolve(c, prod).selectedWork.length, 1);
});

test('solutions gate: 3 attractions across 2 categories + (1 project or 3 verified planning points); nav needs 2 pages', () => {
  const c = empty();
  c.categories.push(cat('x'), cat('y'));
  const planning = [1, 2, 3].map((n) => ({ title: `p${n}`, text: 't', verified: true }));
  c.venues.push(venue('mall', { planning }), venue('park', { planning }), venue('fec', { planning: planning.slice(0, 2) }));
  for (const [id, category] of [['a', 'x'], ['b', 'x'], ['c', 'y']] as const) {
    c.media.push(img(`${id}1`), img(`${id}2`));
    c.attractions.push(attr(id, category, [`${id}1`, `${id}2`], { suitableVenues: ['mall', 'park', 'fec'] }));
  }
  let r = resolve(c, prod);
  assert.equal(r.solutionsLive, true);
  assert.deepEqual(r.venues.filter((v) => v.hasPage).map((v) => v.id), ['mall', 'park'], 'fec has only 2 planning points');

  c.venues[1].data.planning[0].verified = false;
  r = resolve(c, prod);
  assert.equal(r.solutionsLive, false, 'only 1 venue passes → no Solutions pages at all');
  assert.equal(r.venues.some((v) => v.hasPage), false);

  c.attractions[2].data.primaryCategory = 'x';
  assert.equal(resolve(c, { preview: true, now: NOW }).solutionsLive, false, 'one primary category fails the gate');
});

test('homepage Latest News: 2 within 180 days and newest within 90', () => {
  const c = empty();
  c.media.push(img('cov'));
  c.news.push(article('old', daysAgo(170), 'cov'), article('new', daysAgo(95), 'cov'));
  assert.equal(resolve(c, prod).homeNews.length, 0, 'newest is 95 days old');
  c.news.push(article('fresh', daysAgo(10), 'cov'));
  assert.deepEqual(resolve(c, prod).homeNews.map((a) => a.id), ['fresh', 'new', 'old']);
  c.news.push(article('future', daysAgo(-5), 'cov'));
  assert.equal(resolve(c, prod).news[0].id, 'fresh', 'future-dated articles wait for their date');
});

test('credentials page needs 2 current, permitted, verified credentials', () => {
  const c = empty();
  c.credentials.push(credential('a'), credential('b', { expires: daysAgo(1) }), credential('c', { displayPermission: false }));
  assert.equal(resolve(c, prod).credentialsLive, false);
  c.credentials.push(credential('d'));
  const r = resolve(c, prod);
  assert.equal(r.credentialsLive, true);
  assert.deepEqual(r.credentials.map((x) => x.id), ['a', 'd']);
});

test('capability needs a confirmed delivery model; profile CTA needs an approved document', () => {
  const c = empty();
  c.capabilities.push(capability('a', { deliveryModelConfirmed: false }));
  assert.equal(resolve(c, prod).turnkeyLive, false);
  c.media.push(img('pdf', { kind: 'document', file: 'profile.pdf' }));
  assert.equal(resolve(c, { ...prod, capabilityProfileId: 'pdf' }).capabilityProfile?.id, 'pdf');
  c.media[0].data.rights = 'pending';
  assert.equal(resolve(c, { preview: true, now: NOW, capabilityProfileId: 'pdf' }).capabilityProfile?.id, 'pdf');
  c.media[0].data.file = undefined;
  assert.equal(resolve(c, { preview: true, now: NOW, capabilityProfileId: 'pdf' }).capabilityProfile, null, 'no file → no download CTA even in preview');
});

test('project filters need the archive and ≥2 matches', () => {
  const c = thinLaunch();
  c.media.push(img('p3-1'));
  c.projects.push(project('p3', ['p3-1'], { attractions: ['a3'], venues: ['mall'] }));
  c.projects[0].data.venues = ['mall'];
  const r = resolve(c, prod);
  assert.deepEqual(r.filters.byAttraction.map((x) => x.id), ['illusions']);
  assert.deepEqual(r.filters.byVenue.map((x) => x.id), ['mall']);
});

test('validation rejects broken relationships, duplicate and reserved slugs', () => {
  const bad = (mutate: (c: ReturnType<typeof thinLaunch>) => void, pattern: RegExp) => {
    const c = thinLaunch();
    mutate(c);
    assert.throws(() => resolve(c, prod), (e: Error) => e instanceof ContentError && pattern.test(e.message));
  };
  bad((c) => (c.attractions[0].data.primaryCategory = 'nope'), /unknown categories "nope"/);
  bad((c) => (c.attractions[1].data.slug = 'a1'), /slug "a1" used by both/);
  bad((c) => (c.attractions[0].data.slug = 'category'), /reserved slug/);
  bad((c) => c.projects[0].data.attractions.push('ghost'), /unknown attractions "ghost"/);
  bad((c) => (c.media[0].data.file = undefined), /approved but has no file/);
});

test('gallery lists only approved, in-term images flagged for the gallery, in order', () => {
  const c = empty();
  c.media.push(img('g2', { gallery: true, galleryOrder: 2 }), img('g1', { gallery: true, galleryOrder: 1 }), img('gp', { gallery: true, rights: 'pending' }), img('gx', { gallery: true, expires: daysAgo(1) }), img('ng'));
  assert.deepEqual(resolve(c, prod).gallery.map((m) => m.id), ['g1', 'g2']);
  assert.equal(resolve(c, { preview: true, now: NOW }).gallery.length, 3, 'preview adds pending placeholders');
});

test('enquiry categories: visible classifications with at least one non-retired product, names only', () => {
  const c = empty();
  c.categories.push(cat('a', { name: 'A', order: 2 }), cat('b', { name: 'B', order: 1 }), cat('empty', { name: 'Empty' }), cat('hidden', { status: 'review' }), cat('old'));
  c.attractions.push(attr('x', 'a', [], { status: 'review' }), attr('y', 'b', []), attr('z', 'hidden', []), attr('r', 'old', [], { operationalStatus: 'retired' }));
  assert.deepEqual(resolve(c, prod).enquiryCategories, [{ id: 'b', name: 'B' }, { id: 'a', name: 'A' }]);
});

test('self-hosted clips: short mp4 under video/ with a poster; anything else is rejected', () => {
  const clip = (id: string, file: string, poster?: string) => ({ id, data: { ...img(id).data, kind: 'video' as const, file, poster, textAlternative: 't' } });
  const ok = empty();
  ok.categories.push(cat('c'));
  ok.media.push(img('p'), img('s1'), clip('v', 'video/motion-trials.mp4', 'p'));
  ok.attractions.push(attr('a', 'c', ['s1', 'v']));
  assert.equal(resolve(ok, prod).attractions[0].videos.length, 1);
  for (const [file, poster, pattern] of [
    ['clips/x.mp4', 'p', /short clip at public\/media\/video/],
    ['video/x.mov', 'p', /short clip at public\/media\/video/],
    ['video/x.mp4', undefined, /needs a poster/],
  ] as const) {
    const c = empty();
    c.media.push(img('p'), clip('v', file, poster));
    assert.throws(() => resolve(c, prod), (e: Error) => e instanceof ContentError && pattern.test(e.message));
  }
});

test('media category for unassigned photographs must be a known category', () => {
  const c = empty();
  c.media.push({ id: 'u', data: { ...img('u').data, category: 'nope' } });
  assert.throws(() => resolve(c, prod), (e: Error) => e instanceof ContentError && /unknown categories "nope"/.test(e.message));
});

// ── Presentation model (Phase 1) ─────────────────────────────────────────────

test('only a profile can have a page; an entry is listed without one', () => {
  const c = empty();
  c.categories.push(cat('c'));
  c.media.push(img('s1'), img('s2'));
  c.attractions.push(attr('p', 'c', ['s1', 's2']), attr('e', 'c', ['s1', 's2'], { presentation: 'entry' }));
  const r = resolve(c, prod);
  assert.equal(r.attractions.find((a) => a.id === 'p')!.hasPage, true);
  assert.equal(r.attractions.find((a) => a.id === 'e')!.hasPage, false);
  assert.equal(r.attractions.length, 2);
  assert.equal(attractionHref(r.attractions.find((a) => a.id === 'e')!), '/attractions/category/c/#e', 'an entry links to its block on its category page');
  assert.equal(attractionHref(r.attractions.find((a) => a.id === 'p')!), '/attractions/p/');
});

test('placeholders never count toward a page, even in preview', () => {
  const c = empty();
  c.categories.push(cat('c'));
  c.media.push(img('real'), img('ph', { file: undefined, rights: 'pending' }));
  c.attractions.push(attr('a', 'c', ['real', 'ph']));
  const r = resolve(c, { preview: true, now: NOW });
  const a = r.attractions[0];
  assert.equal(a.stills.length, 2, 'the placeholder is still available to preview layouts');
  assert.equal(a.photos.length, 1);
  assert.equal(a.hasPage, false, 'one real photograph and a placeholder is not enough');
});

test('one photograph plus a registered illustration earns a page; an unregistered one does not', () => {
  const c = empty();
  c.categories.push(cat('c'));
  c.media.push(img('s1'));
  c.attractions.push(attr('drawn', 'c', ['s1'], { illustrations: ['drawn-art'] }), attr('planned', 'c', ['s1'], { illustrations: ['not-yet'] }));
  const r = resolve(c, { ...prod, illustrations: ['drawn-art'] });
  const drawn = r.attractions.find((a) => a.id === 'drawn')!;
  assert.equal(drawn.hasPage, true);
  assert.equal(drawn.drawing, 'drawn-art');
  const planned = r.attractions.find((a) => a.id === 'planned')!;
  assert.equal(planned.hasPage, false);
  assert.equal(planned.drawing, undefined);
});

test('a held product is listed only in preview, flagged as a draft', () => {
  const c = empty();
  c.categories.push(cat('c'));
  c.media.push(img('s1'), img('s2'));
  c.attractions.push(attr('h', 'c', ['s1', 's2'], { presentation: 'held' }), attr('x', 'c', ['s1', 's2']));
  assert.deepEqual(resolve(c, prod).attractions.map((a) => a.id), ['x']);
  const p = resolve(c, { preview: true, now: NOW });
  const h = p.attractions.find((a) => a.id === 'h')!;
  assert.equal(h.draft, true);
  assert.equal(h.hasPage, false, 'held never gets a page');
});

test('the page gate has no word count: a profile with short copy still qualifies (Phase 0 decision)', () => {
  const c = empty();
  c.categories.push(cat('c'));
  c.media.push(img('s1'), img('s2'));
  c.attractions.push(attr('terse', 'c', ['s1', 's2'], { summary: 'One line.', experience: [] }));
  assert.equal(resolve(c, prod).attractions[0].hasPage, true);
});

test('unverified specifications never reach a page, in production or preview, whatever the status', () => {
  for (const opts of [prod, { preview: true, now: NOW }]) {
    const c = empty();
    c.categories.push(cat('c'));
    c.media.push(img('s1'), img('s2'));
    c.attractions.push(
      attr('spec', 'c', ['s1', 's2'], {
        specifications: [
          { label: 'Area', value: '600 sq ft', verified: false },
          { label: 'Power', value: 'Below 1 kW', verified: true },
        ],
      }),
    );
    const out = resolve(c, opts).attractions.find((a) => a.id === 'spec')!;
    assert.equal(out.hasPage, true);
    assert.deepEqual(out.specifications.map((s) => s.label), ['Power']);
    assert.equal(out.unverifiedSpecifications, 1);
  }
});

test('unverified feature claims never reach a page; descriptive features and confirmed claims do', () => {
  for (const opts of [prod, { preview: true, now: NOW }]) {
    const c = empty();
    c.categories.push(cat('c'));
    c.media.push(img('s1'), img('s2'));
    c.attractions.push(
      attr('f', 'c', ['s1', 's2'], {
        features: [
          'Two seats',
          { text: 'PLC-controlled show sequence', visitor: null, claims: [{ phrase: 'PLC', question: 'Q-HH3' }] },
          { text: 'Motion seating base with three degrees of freedom', visitor: 'Motion seating base', claims: [{ phrase: 'three degrees of freedom', question: 'Q-MT2' }] },
          { text: 'Electric motion base', verified: true, claims: [{ phrase: 'Electric', question: 'Q-EGG2' }] },
        ],
      }),
    );
    const out = resolve(c, opts).attractions.find((a) => a.id === 'f')!;
    assert.deepEqual(out.features, ['Two seats', 'Motion seating base', 'Electric motion base']);
    assert.deepEqual(out.withheld.map((w) => [w.original, w.shown ?? null]), [['PLC-controlled show sequence', null], ['Motion seating base with three degrees of freedom', 'Motion seating base']]);
  }
});

test('updates: an optional publication time (IST) orders same-day updates and holds back later ones', () => {
  const c = empty();
  c.media.push(img('cov'));
  const day = new Date('2026-11-16T00:00:00Z');
  c.news.push(article('morning', day, 'cov', { time: '09:15' }), article('evening', day, 'cov', { time: '18:40' }), article('undated-time', day, 'cov'));
  const r = resolve(c, prod);
  assert.deepEqual(r.news.map((a) => a.id), ['evening', 'morning', 'undated-time']);
  assert.equal(r.news[0].publishedAt.toISOString(), '2026-11-16T13:10:00.000Z', '18:40 IST is 13:10 UTC');
  // NOW is 2026-11-17 00:00 UTC = 05:30 IST: an update timed 06:00 IST that day waits in production.
  c.news.push(article('later-today', new Date('2026-11-17T00:00:00Z'), 'cov', { time: '06:00' }));
  assert.equal(resolve(c, prod).news.some((a) => a.id === 'later-today'), false);
  assert.equal(resolve(c, { preview: true, now: NOW }).news[0].id, 'later-today', 'preview shows it');
});
