/**
 * Redirect & retired-slug registry (brief §3.2, §5.4).
 *
 * `to` is an ordered list of candidate destinations. At build time the first one
 * that was actually built wins and becomes a 301 in Cloudflare's `_redirects`.
 * If none were built the rule is skipped (no redirect to a 404, no blanket
 * redirect to the homepage). Cloudflare Pages `_redirects` cannot return 410;
 * obsolete URLs with no successor fall through to the custom 404.
 *
 * Legacy paths below come from the existing site's sitemap and navigation (2026-11-17).
 * When an attraction is retired with a successor, add it here; never reuse its slug.
 * Destinations may carry a #fragment or Cloudflare's :splat; only the path part is checked.
 * Rules are written static-first, as Cloudflare requires.
 */
import { groupOf } from './attraction-groups.ts';

export interface Redirect {
  from: string;
  to: string[];
  note?: string;
}

/**
 * Haunted House, Jungle Safari and the Motion Theatre (owner, 21 Dec 2026), Infinity Tunnel and
 * Mirror Maze (owner, 27 Dec 2026) have their own page; every other product is explained on its category page, or on a grouped page
 * (attraction-groups.ts) which then takes precedence. Mirror of each product's
 * `primaryCategory` (tests/routes.test.ts checks it against the records).
 */
export const consolidated: Record<string, string> = {
  'ames-room': 'illusion-experiences',
  'beuchet-chair': 'illusion-experiences',
  'head-on-a-platter': 'illusion-experiences',
  'tilt-room': 'illusion-experiences',
  'clone-room': 'illusion-experiences',
  'face-swap-illusion': 'illusion-experiences',
  'kaleidoscope-illusion': 'illusion-experiences',
  'infinite-hexagon': 'illusion-experiences',
  'infinite-room': 'illusion-experiences',
};
/**
 * No longer offered (owner, 28 Dec 2026): the virtual-reality and interactive-machine products and their
 * two categories. Every address they ever had leads to the catalogue, never to another product.
 * Slugs are retired for good: do not reuse them.
 */
export const discontinued = [
  '/products/9d-vr-2-seater-egg/6',
  '/products/9d-vr-2-seater-egg-model/6',
  '/products/9d-vr-6-seater/7',
  '/products/hunter-shooting-simu/8',
  '/products/hunter-shooting-simulator/8',
  '/products/the-walk-vr/9',
  ...['9d-vr-egg-2-seater', '9d-vr-6-seater', 'the-walk-vr', 'hunter-shooting-simulator', 'category/virtual-reality', 'category/interactive-games'].flatMap((p) => [`/attractions/${p}/`, `/attractions/${p}`]),
];
/** A product's section on its grouped page (attraction-groups.ts), when it belongs to one. */
const inGroup = (slug: string) => { const g = groupOf(slug); return g ? [`/attractions/${g.slug}/#${slug}`] : []; };
/** Candidate destinations for a product: its page, else its grouped page, else its category block, else the catalogue. */
const product = (slug: string) => [`/attractions/${slug}/`, ...inGroup(slug), ...(consolidated[slug] ? [`/attractions/category/${consolidated[slug]}/#${slug}`] : []), `/attractions/#${slug}`, '/attractions/'];

export const redirects: Redirect[] = [
  // Product pages (old IDs are path segments; both the linked and sitemap spellings are listed)
  { from: '/products/haunted-house/1', to: product('haunted-house') },
  { from: '/products/mirror-maze/2', to: product('mirror-maze') },
  { from: '/products/jungle-safari/3', to: product('jungle-safari') },
  { from: '/products/5d-theatre/4', to: product('motion-theatre'), note: 'Merged with the 5D/6D/7D/9D page' },
  { from: '/products/5d-6d-7d-9d-theatre/5', to: product('motion-theatre') },
  { from: '/products/5d-6d-7d-9d-theatres/5', to: product('motion-theatre') },

  // Discontinued products and categories
  ...discontinued.map((from) => ({ from, to: ['/attractions/'] })),

  // Illusion attractions were published as "updates" on the old site
  { from: '/latest-update/tilt-room-the-tilt/61', to: product('tilt-room') },
  { from: '/latest-update/kaleidoscope-illusio/60', to: product('kaleidoscope-illusion') },
  { from: '/latest-update/infinite-tunnel-the/59', to: product('infinity-tunnel') },
  { from: '/latest-update/infinite-room-the-i/58', to: product('infinite-room') },
  { from: '/latest-update/infinite-hexagon-th/57', to: product('infinite-hexagon') },
  { from: '/latest-update/head-platter-illusio/56', to: product('head-on-a-platter') },
  { from: '/latest-update/head-platter-illusio/55', to: product('head-on-a-platter') },
  { from: '/latest-update/face-swapping-illusi/54', to: product('face-swap-illusion') },
  { from: '/latest-update/ames-room-the-ames/53', to: product('ames-room') },
  { from: '/latest-update/beuchet-chair-effect/52', to: product('beuchet-chair') },

  // Product pages consolidated into their category pages (owner, 21 Dec 2026), seven illusions into two
  // grouped pages (owner, 27 Dec 2026). Every consolidated product URL leads to its category block.
  ...Object.entries(consolidated).map(([slug, cat]) => ({ from: `/attractions/${slug}/`, to: [...inGroup(slug), `/attractions/category/${cat}/#${slug}`, `/attractions/#${slug}`, '/attractions/'] })),

  // Name corrected from Infinite to Infinity Tunnel (owner, 26 Dec 2026)
  { from: '/attractions/infinite-tunnel/', to: product('infinity-tunnel') },

  // Former Company namespace (removed 17 Nov 2026: company content now lives on Home, news is /updates/)
  { from: '/company/', to: ['/#company'] },
  { from: '/company', to: ['/#company'] },
  { from: '/company/news/', to: ['/updates/'] },
  { from: '/company/credentials/', to: ['/turnkey-engineering/#credentials', '/turnkey-engineering/'] },
  { from: '/company/news/*', to: ['/updates/:splat'], note: 'Article slugs are unchanged' },

  // Old-site pages
  { from: '/about-us', to: ['/#company'] },

  // Section listings
  { from: '/all-products/*', to: ['/attractions/'] },
  { from: '/image-gallery/*', to: ['/updates/#gallery'] },
  { from: '/latest-updates/*', to: ['/updates/'] },
  { from: '/mapview/*', to: ['/contact/#office', '/contact/'] },
];
