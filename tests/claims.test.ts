// Claim gate (owner, 21 Dec 2026): customer copy awaiting confirmation is rewritten from verified
// facts or withheld, on every page and in every build. src/lib/claims.ts, scripts/check-claims.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { shown, shownList, withheldOf } from '../src/lib/claims.ts';
import { collectClaims, visibleText, phraseRe, scanBuild } from '../scripts/check-claims.mjs';

test('shown(): plain text passes, an open claim shows its verified rewrite or nothing, a verified one shows the original', () => {
  const c = { text: 'A walkthrough with sensor-triggered effects.', visitor: 'A walkthrough.', claims: [{ phrase: 'sensor', question: 'Q' }] };
  assert.equal(shown('Plain.'), 'Plain.');
  assert.equal(shown(c), 'A walkthrough.');
  assert.equal(shown({ ...c, visitor: null }), undefined);
  assert.equal(shown({ ...c, verified: true }), c.text);
  assert.deepEqual(shownList(['a', { ...c, visitor: null }, c]), ['a', 'A walkthrough.']);
  assert.deepEqual(withheldOf('Summary', c)[0].claims, c.claims);
  assert.deepEqual(withheldOf('Summary', { ...c, verified: true }), []);
});

test('every open claim names a question that is on record, and no rewrite repeats its own claim', async () => {
  // Every audited claim was confirmed by the owner (website approval, 21 Dec 2026); any new open
  // claim must still name a question on record.
  const claims = await collectClaims();
  const register = readFileSync('docs/COMPANY_FACTS_TO_CONFIRM.md', 'utf8') + readFileSync('docs/CONTENT_REVIEW.md', 'utf8');
  for (const c of claims) {
    if (c.question === 'specification') continue;
    for (const id of c.question.match(/\b(?:Q-[A-Z0-9]+|C\d+)\b/g) ?? []) {
      const base = id.replace(/^(Q-[A-Z]+)\d+$/, '$1');
      assert.ok(register.includes(id) || register.includes(`${base}1`), `${c.where}: question ${id} is not in the registers`);
    }
  }
  // A visitor rewrite must not contain any phrase it withholds.
  const walk = (v: unknown, where: string) => {
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${where}[${i}]`));
    if (v && typeof v === 'object') {
      const o = v as { visitor?: string | null; claims?: { phrase: string }[] };
      if (o.claims && o.visitor) for (const c of o.claims) assert.doesNotMatch(o.visitor, phraseRe(c.phrase), `${where}: rewrite repeats “${c.phrase}”`);
      for (const [k, x] of Object.entries(v)) if (k !== 'claims') walk(x, `${where}.${k}`);
    }
  };
  const { homepage } = await import('../src/config/homepage.ts');
  const { pageCopy } = await import('../src/config/page-copy.ts');
  const { drawings } = await import('../src/config/artwork.ts');
  walk(homepage, 'homepage');
  walk(pageCopy, 'pageCopy');
  walk(drawings, 'drawings');
});

test('visibleText() drops review notes (with nested content) and keeps alt, aria-label and meta text', () => {
  const html = `<html><head><meta name="description" content="Meta words"></head><body><p>Seen</p>
    <div data-review-note><span><b>Hidden PLC</b></span><img alt="hidden alt"></div>
    <img alt="Alt words"><svg aria-label="Aria words"><path d="M0 0"/></svg><script>var plc=1</script>
    <script type="application/ld+json">{"description":"Json words"}</script></body></html>`;
  const t = visibleText(html);
  for (const w of ['Seen', 'Meta words', 'Alt words', 'Aria words', 'Json words']) assert.ok(t.includes(w), w);
  for (const w of ['Hidden PLC', 'hidden alt', 'var plc']) assert.ok(!t.includes(w), w);
});

// Built output: run after `npm run build` and `npm run check:claims` (both part of `npm run verify`).
const builds = [
  ['production', 'dist'],
  ['preview (visitor view)', '.tmp/claims-preview'],
].filter(([, d]) => existsSync(d));

for (const [label, dir] of builds) {
  test(`${label}: no unconfirmed claim is visible on any page`, async () => {
    const problems = scanBuild(dir, await collectClaims());
    assert.deepEqual(problems.map((p: { file: string; phrase: string }) => `${p.file}: ${p.phrase}`), []);
  });
}

// Owner approval (21 Dec 2026): the confirmed original wording is what visitors read in production,
// and production carries no review markup or preview banner.
if (existsSync('dist/attractions')) {
  test('production: confirmed wording is visible and no review markup remains', () => {
    const page = (p: string) => readFileSync(`dist/${p}index.html`, 'utf8');
    const expect: [string, string[]][] = [
      ['attractions/', ['manufactured in Chennai', 'installed at the venue', 'gorilla']],
      ['attractions/haunted-house/', ['PLC-controlled show sequence', 'sensor-triggered effects']],
      ['attractions/jungle-safari/', ['gorilla']],
      ['attractions/motion-theatre/', ['polarised', 'smoke, snow and bubbles']],
      ['attractions/category/virtual-reality/', ['electric motion base']],
      ['attractions/category/interactive-games/', ['omni-directional']],
      ['attractions/category/illusion-experiences/', ['walk-in']],
      ['', ['FRP moulding facility', 'Hydraulic motion platforms']],
    ];
    for (const [p, words] of expect) {
      const text = visibleText(page(p)).toLowerCase();
      for (const w of words) assert.ok(text.includes(w.toLowerCase()), `${p}: should show “${w}”`);
    }
    for (const p of readdirSync('dist/attractions', { recursive: true }).map(String).filter((f) => f.endsWith('index.html')).map((f) => `attractions/${f.replace(/\\/g, '/').replace(/index\.html$/, '')}`).concat(['', 'turnkey-engineering/', 'updates/', 'contact/'])) {
      const html = page(p);
      assert.doesNotMatch(html, /data-review-note|draft-flag|Preview build|Show review notes/, `${p || 'home'}: review markup in production`);
    }
  });
}
