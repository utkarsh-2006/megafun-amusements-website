/**
 * Claim gate, checked on built output (owner, 21 Dec 2026). Collects every phrase awaiting
 * confirmation from the records and config (src/lib/claims.ts objects, unverified specifications,
 * capability claims) and fails if any appears in what a visitor can see or a search engine reads:
 * page text, alt/aria/title/content/data-caption attributes and JSON-LD. Review notes
 * (`data-review-note`, reviewer mode only) are removed before the scan, and must still list the
 * withheld items in preview builds.
 *
 * Usage: node --experimental-strip-types scripts/check-claims.mjs [--production dist] [--preview .tmp/claims-preview]
 * `npm run check:claims` builds the preview into .tmp/ (git-ignored, outside Tailwind's scan) and
 * checks both. Exported functions are used by tests/claims-output.test.ts.
 */
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

/** Every open claim phrase, with where it comes from. */
export async function collectClaims(root = '.') {
  const out = [];
  const walk = (v, where) => {
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${where}[${i}]`));
    if (v && typeof v === 'object') {
      if (Array.isArray(v.claims) && v.verified !== true) for (const c of v.claims) out.push({ phrase: c.phrase, question: c.question, where });
      if ('value' in v && 'label' in v && v.verified === false) out.push({ phrase: String(v.value), question: v.question ?? 'specification', where });
      for (const [k, x] of Object.entries(v)) if (k !== 'claims') walk(x, `${where}.${k}`);
    }
  };
  for (const dir of ['attractions', 'categories', 'capabilities', 'media']) {
    const d = join(root, 'src/content', dir);
    for (const f of readdirSync(d, { recursive: true }).map(String).filter((x) => /\.ya?ml$/.test(x))) walk(parse(readFileSync(join(d, f), 'utf8')), `${dir}/${f}`);
  }
  const url = (p) => new URL(`../${p}`, import.meta.url).href;
  walk((await import(url('src/config/homepage.ts'))).homepage, 'homepage.ts');
  walk((await import(url('src/config/page-copy.ts'))).pageCopy, 'page-copy.ts');
  walk((await import(url('src/config/artwork.ts'))).drawings, 'artwork.ts');
  return out;
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);

/** The visitor-visible text of an HTML document (review notes, scripts other than JSON-LD and styles removed). */
export function visibleText(html) {
  html = html.replace(/<style\b[\s\S]*?<\/style>/gi, ' ').replace(/<script\b(?![^>]*application\/ld\+json)[\s\S]*?<\/script>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  // Drop every element carrying data-review-note, with its content.
  let out = '';
  let skip = 0;
  let last = 0;
  const stack = [];
  for (const m of html.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g)) {
    const [tag, close, name, attrs, selfClose] = m;
    if (!skip) out += html.slice(last, m.index);
    last = m.index + tag.length;
    const n = name.toLowerCase();
    if (close) {
      // Pop to the matching open tag.
      for (let i = stack.length - 1; i >= 0; i--) if (stack[i].n === n) { const [top] = stack.splice(i); if (top.review) skip--; break; }
      continue;
    }
    const keepAttrs = [...attrs.matchAll(/\s(?:alt|aria-label|title|content|data-caption|placeholder)="([^"]*)"/g)].map((a) => a[1]).join(' ');
    if (VOID.has(n) || selfClose) { if (!skip) out += ` ${keepAttrs} `; continue; }
    const review = /\sdata-review-note(?:[\s=>]|$)/.test(attrs + ' ');
    stack.push({ n, review });
    if (review) skip++;
    else if (!skip) out += ` ${keepAttrs} `;
  }
  if (!skip) out += html.slice(last);
  return out.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;|’/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ');
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const phraseRe = (p) => new RegExp(`(^|[^\\w])${esc(p.replace(/’/g, "'"))}($|[^\\w])`, 'i');

const htmlFiles = (dir) =>
  readdirSync(dir, { recursive: true })
    .map(String)
    .filter((f) => f.endsWith('.html') && !f.split(/[\\/]/).includes('design-lab'))
    .map((f) => join(dir, f));

/** Problems in one build directory: [{ file, phrase, question, where }]. */
export function scanBuild(dir, claims) {
  const problems = [];
  for (const file of htmlFiles(dir)) {
    const text = visibleText(readFileSync(file, 'utf8'));
    for (const c of claims) if (phraseRe(c.phrase).test(text)) problems.push({ file, ...c });
  }
  return problems;
}

if (process.argv[1] && import.meta.url.endsWith('check-claims.mjs') && process.argv[1].replace(/\\/g, '/').endsWith('scripts/check-claims.mjs')) {
  const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
  const dirs = [['production', arg('--production', 'dist')], ['preview (visitor view)', arg('--preview', '.tmp/claims-preview')]].filter(([, d]) => existsSync(d) && statSync(d).isDirectory());
  const claims = await collectClaims();
  let failed = 0;
  console.log(`${claims.length} open claim phrases from records and config.`);
  for (const [label, d] of dirs) {
    const problems = scanBuild(d, claims);
    const pages = htmlFiles(d).length;
    console.log(`${problems.length ? 'FAIL' : 'ok  '} ${label}: ${pages} pages scanned in ${d}${problems.length ? `, ${problems.length} visible claim(s)` : ', no unconfirmed claim visible'}`);
    for (const p of problems) console.log(`  - ${p.file}: “${p.phrase}” (${p.question}) from ${p.where}`);
    failed += problems.length;
  }
  if (dirs.length === 0) { console.log('No build directory found.'); process.exit(1); }
  process.exit(failed ? 1 : 0);
}
