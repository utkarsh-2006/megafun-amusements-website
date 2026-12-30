/**
 * Grouped attraction pages (owner, 27 Dec 2026): two pages that each present several illusions
 * together, at /attractions/{slug}/. Not product pages: the members have no page of their own.
 *
 * Authored once, here: which attractions belong to a group, and in which order. The resolver
 * (src/lib/resolve.ts) turns this into `groups`, and sends every link to a member to its section
 * on the group page (`/attractions/{group}/#{attraction}`). Names and descriptions of the
 * attractions themselves stay on their records.
 *
 * Imported by tests and by redirects.ts: relative imports with explicit extensions only.
 */
export interface AttractionGroupConfig {
  /** Page slug; must not equal any attraction's slug. */
  slug: string;
  name: string;
  /** The category every member belongs to (its page and catalogue section list the group). */
  category: string;
  summary: string;
  seoDescription: string;
  /** Attraction record ids, in display order. */
  members: string[];
}

export const attractionGroups: AttractionGroupConfig[] = [
  {
    slug: 'spatial-perspective-illusions',
    name: 'Spatial & Perspective Illusions',
    category: 'illusion-experiences',
    summary: 'Two rooms and a chair, built so that size, distance and balance look wrong.',
    seoDescription: 'Ames Room, Beuchet Chair and Tilt Room: illusions built with perspective and angle, by Mega Fun Amusements.',
    members: ['ames-room', 'beuchet-chair', 'tilt-room'],
  },
  {
    slug: 'interactive-visual-illusions',
    name: 'Interactive & Visual Illusions',
    category: 'illusion-experiences',
    summary: 'Four illusions that swap faces, multiply a guest or leave only a head in view.',
    seoDescription: 'Face Swap Illusion, Clone Room, Kaleidoscope and Head on a Platter: illusions guests take part in, by Mega Fun Amusements.',
    members: ['face-swap-illusion', 'clone-room', 'kaleidoscope-illusion', 'head-on-a-platter'],
  },
];

/** The group an attraction belongs to, if any. */
export const groupOf = (id: string): AttractionGroupConfig | undefined => attractionGroups.find((g) => g.members.includes(id));

/**
 * Second files of a photograph the grouped page already shows: smaller, tighter copies of the same frame, some with black edges.
 * They stay on their records (Updates gallery); the page's Photos section shows each photograph once.
 */
export const photoCopies: string[] = ['tilt-room-photo', 'clone-room-photo', 'head-on-a-platter-table'];
