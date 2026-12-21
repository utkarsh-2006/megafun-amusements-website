// The drawings (src/config/artwork.ts `drawings`, and any batch in src/config/artwork-review.ts)
// against the drawing rules: scripts/artwork/validate.mjs. See docs/ILLUSTRATION_CONCEPT_EXPANSION.md §12–13.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateArtwork } from '../scripts/artwork/validate.mjs';
import { drawings, usableArtwork } from '../src/config/artwork.ts';
import { shown } from '../src/lib/claims.ts';

test('every drawing passes the artwork rules (class, budget, weights, colours, lint, callouts, attachments)', () => {
  assert.deepEqual(validateArtwork(), []);
});

test('a "technical drawing" without a company source is rejected, and so is a dimension in a caption', () => {
  const fake = { ...drawings[0], basis: 'technical' as const, notToScale: false, sources: ['principle: something'], caption: 'A room about 12 m long.' };
  drawings.push(fake);
  try {
    const problems = validateArtwork().filter((p) => p.startsWith(`${fake.name}:`));
    assert.ok(problems.some((p) => p.includes('needs a company drawing')));
    assert.ok(problems.some((p) => p.includes('contains a dimension')));
  } finally {
    drawings.pop();
  }
});

test('owner conditions (21 Dec 2026): generic diagrams are never attachable; conditional drawings only in preview', () => {
  const prod = new Set(usableArtwork(false));
  const prev = new Set(usableArtwork(true));
  for (const n of ['mirror-hexagon', 'mirror-triangle', 'mirror-square']) assert.ok(!prod.has(n) && !prev.has(n), `${n} must stay generic`);
  // Conditions Q-ID1, Q-MM1 and Q-EGG1 confirmed by the owner (website approval, 21 Dec 2026).
  for (const n of ['vr-egg', 'vr-egg-views', 'mirror-maze']) assert.ok(prod.has(n) && prev.has(n), `${n} is approved`);
  assert.ok(drawings.every((d) => !d.conditions?.length), 'no drawing carries an open condition');
  for (const n of ['ames-room', 'beuchet-chair', 'tilt-room', 'theatre-sheet', 'haunted-route', 'motion-theatre']) assert.ok(prod.has(n), `${n} is approved`);
  const byName = new Map(drawings.map((d) => [d.name, d]));
  assert.equal(byName.get('haunted-route')!.basis, 'concept');
  assert.match(shown(byName.get('haunted-route')!.caption)!, /indicative/i);
  assert.match(shown(byName.get('haunted-route')!.caption)!, /sensor/i, 'sensor wording confirmed (Q-HH3)');
  assert.match(shown(byName.get('theatre-sheet')!.caption)!, /differ from one installation/i);
  assert.match(shown(byName.get('mirror-maze')!.caption)!, /typical arrangement, not the layout/i);
});
