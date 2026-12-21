/**
 * Artwork validation (docs/ILLUSTRATION_CONCEPT_EXPANSION.md §8, §12, §13): the approved drawings
 * in src/config/artwork.ts (`drawings`, files in src/assets/artwork/) and any batch in review
 * (src/config/artwork-review.ts, files in src/assets/artwork/review/).
 * Run: node scripts/artwork/validate.mjs   (also run by `npm test`, tests/artwork.test.ts)
 *
 * Checks, per drawing:
 *  - a light and a dark SVG exist, and every SVG in the folder is registered;
 *  - one authenticity class, which the SVG carries in data-basis; a technical drawing needs a
 *    company source (none exist today), and every other class is marked "not to scale";
 *  - ≤ 40 KB per file; a viewBox; no <text>, <style>, var(), rgb() or class; hex colours only;
 *  - line weights only from the standard (0.75 / 1 / 1.5 / 2 px, or the kernel's single 1 px),
 *    and every stroke non-scaling;
 *  - the kernel lint (scripts/artwork/kernel/lint.mjs) passes, except its single-width rule for
 *    2-D drawings, which use the three-weight standard by design;
 *  - callouts in the manifest match the registry's callout key;
 *  - media ids exist; no dimension appears in any customer-facing text;
 *  - approved: every attraction's `illustrations` are registered; a generic diagram is attached
 *    to no attraction; every open condition is a question listed in COMPANY_FACTS_TO_CONFIRM.md.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { reviewDrawings } from '../../src/config/artwork-review.ts';
import { drawings, allArtwork } from '../../src/config/artwork.ts';

const SITE = 'src/assets/artwork';
const REVIEW = 'src/assets/artwork/review';
const BUDGET = 40 * 1024;
const WEIGHTS = new Set(['0.75', '1', '1.5', '2']);
const BASES = new Set(['photographs', 'principle', 'concept', 'technical', 'brand']);
const DIMENSION = /\b\d+(\.\d+)?\s?(mm|cm|m|metres?|meters?|ft|feet|sq\.?\s?ft|°|degrees?|kw|kva|v)\b/i;

/** Every attraction's `illustrations` list, read from its YAML record. */
function attractionIllustrations() {
  const out = new Map();
  for (const f of readdirSync('src/content/attractions').filter((x) => /\.ya?ml$/.test(x))) {
    const m = readFileSync(`src/content/attractions/${f}`, 'utf8').match(/^illustrations:\s*\[([^\]]*)\]/m);
    out.set(f.replace(/\.ya?ml$/, ''), m ? m[1].split(',').map((x) => x.trim()).filter(Boolean) : []);
  }
  return out;
}

export function validateArtwork() {
  const problems = [];
  const bad = (name, msg) => problems.push(`${name}: ${msg}`);
  const media = new Set(readdirSync('src/content/media', { recursive: true }).filter((f) => /\.ya?ml$/.test(f)).map((f) => String(f).split(/[\\/]/).pop().replace(/\.ya?ml$/, '')));
  check(drawings, SITE, media, bad);
  if (existsSync(REVIEW)) {
    const names = new Set(reviewDrawings.map((d) => d.name));
    for (const f of readdirSync(REVIEW).filter((x) => x.endsWith('.svg'))) if (!names.has(f.replace(/(-dark)?\.svg$/, ''))) bad(f, 'SVG in the review folder has no registry entry');
  }
  if (reviewDrawings.length) check(reviewDrawings, REVIEW, media, bad);
  for (const d of reviewDrawings) if (allArtwork.some((a) => a.name === d.name)) bad(d.name, 'is both in review and approved');

  // Attachments are authored on the attraction records.
  const registered = new Map(allArtwork.map((a) => [a.name, a]));
  const facts = readFileSync('docs/COMPANY_FACTS_TO_CONFIRM.md', 'utf8');
  for (const [slug, names] of attractionIllustrations()) {
    for (const n of names) {
      const a = registered.get(n);
      if (!a) bad(slug, `illustration "${n}" is not registered in src/config/artwork.ts`);
      else if (a.generic) bad(slug, `"${n}" is approved only as a generic principle diagram and may not be attached to a product`);
    }
  }
  for (const a of drawings) for (const q of a.conditions ?? []) if (!facts.includes(q)) bad(a.name, `condition ${q} is not an open question in docs/COMPANY_FACTS_TO_CONFIRM.md`);
  return problems;
}

function check(list, DIR, media, bad) {
  const manifest = JSON.parse(readFileSync(`${DIR}/manifest.json`, 'utf8'));
  for (const d of list) {
    if (!BASES.has(d.basis)) bad(d.name, `unknown class "${d.basis}"`);
    if (d.basis === 'technical' && !d.sources.some((s) => s.startsWith('company-drawing:'))) bad(d.name, 'a technical drawing needs a company drawing or confirmed figures as its source');
    if (d.basis !== 'technical' && !d.notToScale) bad(d.name, 'only a technical drawing may omit "Not to scale"');
    const txt = (t) => (typeof t === 'string' ? t : (t?.text ?? ''));
    const vis = (t) => (typeof t === 'string' ? t : (t?.visitor ?? ''));
    for (const k of ['title', 'caption', 'label', 'placement', 'limits']) if (!txt(d[k]).trim()) bad(d.name, `missing ${k}`);
    for (const text of [d.title, txt(d.caption), vis(d.caption), txt(d.label), vis(d.label), d.section ?? '', ...d.callouts.map(txt), ...d.callouts.map(vis)]) if (DIMENSION.test(text)) bad(d.name, `customer text contains a dimension: "${text.match(DIMENSION)[0]}"`);
    for (const s of d.sources) {
      const m = s.match(/^media: ([\w-]+)/);
      if (m && !media.has(m[1])) bad(d.name, `unknown media id ${m[1]}`);
    }
    const mfCallouts = Object.keys(manifest[d.name]?.callouts ?? {}).map(Number).sort();
    const want = d.callouts.map((_, i) => i + 1);
    if (mfCallouts.join() !== want.join()) bad(d.name, `callouts in the drawing (${mfCallouts}) do not match the key (${want})`);

    for (const variant of [d.name, `${d.name}-dark`]) {
      const file = `${DIR}/${variant}.svg`;
      if (!existsSync(file)) { bad(variant, 'file missing'); continue; }
      const svg = readFileSync(file, 'utf8');
      const root = svg.match(/<svg\b[^>]*>/)[0];
      if (svg.length > BUDGET) bad(variant, `${(svg.length / 1024).toFixed(1)} KB, over the 40 KB budget`);
      if (!/viewBox="/.test(root)) bad(variant, 'no viewBox');
      const kernel = /class="mf-/.test(root);
      if (!kernel && !root.includes(`data-basis="${d.basis}"`)) bad(variant, `data-basis does not match the registry (${d.basis})`);
      if (/<text\b/.test(svg)) bad(variant, 'text inside the drawing (callouts are HTML)');
      if (/<style\b|var\(|rgb\(|color-mix/.test(svg)) bad(variant, 'CSS colour, style or var() (hex attributes only)');
      for (const [, c] of svg.matchAll(/(?:fill|stroke)="([^"]+)"/g)) if (c !== 'none' && !/^#[0-9a-f]{6}$/i.test(c)) bad(variant, `colour "${c}" is not a hex value`);
      const widths = new Set([...svg.matchAll(/stroke-width="([\d.]+)"/g)].map((m) => m[1]));
      for (const w of widths) if (!WEIGHTS.has(w)) bad(variant, `line weight ${w} px is not in the standard`);
      const strokes = [...svg.matchAll(/<(path|line|polyline|polygon|circle|rect)\b[^>]*\sstroke="#[^>]*>/g)];
      const scaling = strokes.filter((m) => !m[0].includes('vector-effect="non-scaling-stroke"'));
      if (scaling.length) bad(variant, `${scaling.length} strokes scale with the drawing`);
      let lint = '';
      try { lint = execFileSync(process.execPath, ['scripts/artwork/kernel/lint.mjs', file, '--flat'], { encoding: 'utf8' }); }
      catch (e) { lint = String(e.stdout ?? e.message); }
      for (const line of lint.split('\n').filter((l) => l.trim().startsWith('- '))) {
        if (!kernel && /more than one stroke width/.test(line)) continue;
        bad(variant, `kernel lint: ${line.trim().slice(2)}`);
      }
    }
  }
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  const problems = validateArtwork();
  const all = [...drawings.map((d) => [d, SITE]), ...reviewDrawings.map((d) => [d, REVIEW])];
  for (const [d, DIR] of all) {
    const kb = [d.name, `${d.name}-dark`].map((n) => (existsSync(`${DIR}/${n}.svg`) ? (readFileSync(`${DIR}/${n}.svg`).length / 1024).toFixed(1) : '—'));
    console.log(`${problems.some((p) => p.startsWith(d.name)) ? 'FAIL' : 'ok  '} ${d.name.padEnd(16)} ${d.basis.padEnd(12)} ${kb.join(' / ')} KB${DIR === REVIEW ? '  (in review)' : ''}${d.conditions?.length ? `  conditional: ${d.conditions.join(', ')}` : ''}${d.generic ? '  generic' : ''}`);
  }
  for (const p of problems) console.log(`  - ${p}`);
  console.log(problems.length ? `${problems.length} problem(s)` : `All ${all.length} drawings (light and dark) pass.`);
  process.exit(problems.length ? 1 : 0);
}
