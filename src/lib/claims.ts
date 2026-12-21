/**
 * Claim-aware customer copy (owner, 21 Dec 2026). Any customer-visible sentence that carries a
 * factual, technical or company claim awaiting confirmation is written as a ClaimText object:
 *
 *   text      the original sentence, kept verbatim in the record
 *   verified  true once the company confirms every claim in it; the original then shows
 *   visitor   the sentence rewritten from verified facts only, or null to withhold it
 *   claims    each unconfirmed phrase and the question in docs/COMPANY_FACTS_TO_CONFIRM.md
 *
 * A plain string is copy with no open claim. Pages only ever receive `shown()` text; reviewer
 * mode lists `withheldOf()` (what was withheld and why). `claims[].phrase` must not appear in
 * any visitor-visible output: scripts/check-claims.mjs scans both builds for it.
 *
 * Pure and imported by tests: relative imports with .ts, erasable syntax only.
 */
export interface ClaimRef {
  /** The unconfirmed wording, as it would appear on a page (matched case-insensitively). */
  phrase: string;
  /** Question ID in docs/COMPANY_FACTS_TO_CONFIRM.md or claim ID in docs/CONTENT_REVIEW.md §7. */
  question: string;
}
export interface ClaimObject {
  text: string;
  verified?: boolean;
  /** Verified-only rewrite; null (or omitted) withholds the sentence. */
  visitor?: string | null;
  claims: ClaimRef[];
}
export type ClaimText = string | ClaimObject;

/** A withheld or rewritten item, for reviewer mode. */
export interface Withheld {
  /** Where it appears, e.g. "Summary", "Guest experience ¶2", "Feature". */
  field: string;
  original: string;
  /** What visitors see instead; undefined when the sentence is withheld. */
  shown?: string;
  claims: ClaimRef[];
}

const isObj = (t: ClaimText): t is ClaimObject => typeof t !== 'string';

/** The visitor text, or undefined when the sentence is withheld. */
export function shown(t: ClaimText | undefined): string | undefined {
  if (t === undefined) return undefined;
  if (!isObj(t)) return t;
  if (t.verified === true) return t.text;
  return t.visitor ?? undefined;
}

/** Visible strings of a list, withheld items dropped. */
export const shownList = (list: ClaimText[] | undefined): string[] => (list ?? []).map(shown).filter((x): x is string => !!x);

/** The reviewer record of one field, when it is rewritten or withheld. */
export function withheldOf(field: string, t: ClaimText | undefined): Withheld[] {
  if (t === undefined || !isObj(t) || t.verified === true) return [];
  return [{ field, original: t.text, shown: t.visitor ?? undefined, claims: t.claims }];
}

/** Reviewer records of a list (paragraphs numbered from 1). */
export const withheldList = (field: string, list: ClaimText[] | undefined): Withheld[] =>
  (list ?? []).flatMap((t, i) => withheldOf((list ?? []).length > 1 ? `${field} ¶${i + 1}` : field, t));

/** Every open claim in a value (for the output scan and tests). */
export const openClaims = (t: ClaimText | undefined): ClaimRef[] => (t !== undefined && isObj(t) && t.verified !== true ? t.claims : []);
