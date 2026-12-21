/**
 * Content collections — canonical records (brief §5).
 * Relationships are authored once, on the record listed in docs/CONTENT_GUIDE.md,
 * and every reverse link is derived in src/lib/resolve.ts.
 */
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { contentRoot } from './config/build.ts';

const base = (name: string) => `${contentRoot}/${name}`;
// Sub-folders are for organisation only: an entry's ID is its file name.
const generateId = ({ entry }: { entry: string }) => entry.split('/').pop()!.replace(/\.(ya?ml|md)$/, '');
const yaml = (name: string) => glob({ pattern: '**/[^_]*.yaml', base: base(name), generateId });
const md = (name: string) => glob({ pattern: '**/[^_]*.md', base: base(name), generateId });

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'lowercase-kebab-case slug');
const editorial = z.enum(['draft', 'review', 'published', 'archived']);
const seo = z.object({ title: z.string().optional(), description: z.string().max(170).optional() }).default({});
const ids = z.array(z.string()).default([]);

/**
 * Claim-aware copy (src/lib/claims.ts). A plain string carries no open claim. A sentence with a
 * claim awaiting confirmation is an object: the original `text`, a verified-only `visitor`
 * rewrite (or null to withhold it), and each unconfirmed `phrase` with its `question`.
 */
const claimRef = z.object({ phrase: z.string(), question: z.string() });
const claimText = z.union([
  z.string(),
  z.object({ text: z.string(), verified: z.boolean().default(false), visitor: z.string().nullable().optional(), claims: z.array(claimRef).min(1) }),
]);

const media = defineCollection({
  loader: yaml('media'),
  schema: z
    .object({
      kind: z.enum(['image', 'video', 'document']),
      /**
       * Images: path under src/assets/media/. Documents: path under public/documents/.
       * Videos: a short, muted, compressed clip under public/media/ (path starts with `video/`),
       * or an external host below. Long or full-quality footage belongs on an external host.
       */
      file: z.string().optional(),
      external: z.object({ provider: z.enum(['youtube', 'vimeo']), id: z.string() }).optional(),
      /**
       * Images: `photograph` (default) or `promotional` artwork supplied by the company. Promotional
       * artwork is never presented as an installation photograph: it does not count toward a page
       * gate and stays out of photograph galleries; its caption says what it is.
       */
      nature: z.enum(['photograph', 'promotional']).default('photograph'),
      alt: claimText.default(''),
      decorative: z.boolean().default(false),
      caption: claimText.optional(),
      credit: z.string().optional(),
      source: z.string().optional(),
      rights: z.enum(['pending', 'approved', 'restricted', 'expired']),
      rightsConfirmedBy: z.string().optional(),
      rightsConfirmedOn: z.coerce.date().optional(),
      expires: z.coerce.date().optional(),
      /** Video: poster image media ID. */
      poster: z.string().optional(),
      captionsAvailable: z.boolean().default(false),
      /** Video: text alternative describing what the video shows. */
      textAlternative: claimText.optional(),
      /** What the awaited asset should show — drives the development placeholder. */
      awaiting: z.string().optional(),
      /** Curated into the Updates page gallery (images only). The record stays canonical. */
      gallery: z.boolean().default(false),
      galleryOrder: z.number().default(100),
      /**
       * Category ID for media not yet tied to one product (identity unconfirmed). Used only to
       * group the Updates gallery; attraction media take their group from the attraction.
       */
      category: z.string().optional(),
    })
    .refine((m) => m.rights !== 'approved' || !!m.rightsConfirmedBy, { message: 'approved media needs rightsConfirmedBy' })
    .refine((m) => m.decorative || m.kind === 'document' || (typeof m.alt === 'string' ? m.alt : m.alt.text).length > 0 || m.rights === 'pending', {
      message: 'informative media needs alt text',
    })
    .refine((m) => m.kind !== 'video' || m.rights === 'pending' || !!m.textAlternative, { message: 'video needs a text alternative' }),
});


const categories = defineCollection({
  loader: yaml('categories'),
  schema: z.object({
    name: z.string(),
    slug,
    /** One-line description for cards. */
    summary: claimText,
    /** What the visitor can discover in this group (category page intro). */
    description: claimText,
    order: z.number().default(100),
    status: editorial,
    seo,
  }),
});

const spec = z.object({ label: z.string(), value: z.string(), verified: z.boolean().default(false), question: z.string().optional() });

const attractions = defineCollection({
  loader: yaml('attractions'),
  schema: z.object({
    name: z.string(),
    slug,
    operationalStatus: z.enum(['active', 'temporarily_unavailable', 'retired']),
    status: editorial,
    primaryCategory: z.string(),
    secondaryCategories: ids,
    /** One line: what it is. */
    summary: claimText,
    /** Guest experience: what visitors experience and how it operates. */
    experience: z.array(claimText).default([]),
    features: z.array(claimText).default([]),
    /** Formats on offer; a format awaiting confirmation carries `claims` and stays off every page. */
    variants: z.array(z.object({ name: z.string(), description: z.string().optional(), verified: z.boolean().default(false), claims: z.array(claimRef).optional() })).default([]),
    /** Canonical venue suitability — Solution pages derive from this. */
    suitableVenues: ids,
    media: ids,
    specifications: z.array(spec).default([]),
    related: ids,
    /** Retired only: confirmed successor attraction ID. */
    successor: z.string().optional(),
    /** Retired only: keep the page (labelled as no longer offered) when it has history or inbound value. */
    keepRetiredPage: z.boolean().default(false),
    /**
     * Catalogue presentation, approved per product by the owner: `profile` (a detail page once the
     * page gate passes), `entry` (listed with an enquire action, no page) or `held` (preview only,
     * until the company confirms the product is offered).
     */
    presentation: z.enum(['profile', 'entry', 'held']).default('entry'),
    /** Artwork name from src/config/artwork.ts that explains this product (counts only once registered). */
    /** Registered drawings that explain this product, in order: the first is its catalogue visual. */
    illustrations: z.array(z.string()).default([]),
    seo,
    /** Internal note on where the information came from. Never rendered. */
    sourceNote: z.string().optional(),
  }),
});

const venues = defineCollection({
  loader: yaml('venues'),
  schema: z.object({
    name: z.string(),
    slug,
    summary: z.string(),
    /** Venue context and operator needs — specific to this venue type. */
    context: z.array(z.string()).default([]),
    needs: z.array(z.object({ title: z.string(), text: z.string() })).default([]),
    planning: z.array(z.object({ title: z.string(), text: z.string(), verified: z.boolean().default(false) })).default([]),
    combinations: z.array(z.object({ title: z.string(), text: z.string(), attractions: ids, validated: z.boolean().default(false) })).default([]),
    order: z.number().default(100),
    status: editorial,
    seo,
  }),
});

const projects = defineCollection({
  loader: md('projects'),
  schema: z
    .object({
      title: z.string(),
      depth: z.enum(['showcase', 'case-study']),
      /** Case studies only. Showcase entries never get a public URL. */
      slug: slug.optional(),
      status: editorial,
      /** Project identity, client and location disclosure approved by the company/client. */
      disclosureApproved: z.boolean().default(false),
      summary: z.string(),
      venues: ids,
      attractions: ids,
      client: z.string().optional(),
      location: z.string().optional(),
      year: z.number().optional(),
      brief: z.string().optional(),
      scope: z.array(z.string()).default([]),
      delivery: z
        .array(z.object({ stage: z.string(), detail: z.string(), model: z.enum(['in_house', 'partner', 'external']) }))
        .default([]),
      /** Only a documented, approved outcome. */
      outcome: z.string().optional(),
      media: ids,
      order: z.number().default(100),
      seo,
    })
    .refine((p) => (p.depth === 'case-study') === !!p.slug, { message: 'case studies need a slug; showcase entries must not have one' }),
});

const capabilities = defineCollection({
  loader: yaml('capabilities'),
  schema: z.object({
    name: z.string(),
    kind: z.enum(['delivery_stage', 'technical', 'facility', 'service']),
    deliveryModel: z.enum(['in_house', 'partner', 'external']),
    /** In-house/partner/external status confirmed by the company (brief §6). */
    deliveryModelConfirmed: z.boolean().default(false),
    /** The capability itself awaits confirmation (src/lib/claims.ts): shown to reviewers only until `verified`. */
    verified: z.boolean().default(false),
    claims: z.array(claimRef).optional(),
    description: z.string(),
    evidence: ids,
    order: z.number().default(100),
    status: editorial,
  }),
});

const credentials = defineCollection({
  loader: yaml('credentials'),
  schema: z.object({
    name: z.string(),
    issuer: z.string(),
    type: z.string(),
    identifier: z.string().optional(),
    issued: z.coerce.date().optional(),
    expires: z.coerce.date().optional(),
    document: z.string().optional(),
    displayPermission: z.boolean().default(false),
    verifiedOn: z.coerce.date().optional(),
    status: editorial,
  }),
});

const updates = defineCollection({
  loader: md('updates'),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    /** Optional publication time, 24-hour "HH:MM", India Standard Time (owner, 21 Dec 2026). */
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'time must be "HH:MM" (24-hour, IST)').optional(),
    summary: z.string(),
    type: z.string().optional(),
    cover: z.string(),
    media: ids,
    relatedAttractions: ids,
    relatedProjects: ids,
    status: editorial,
    seo,
  }),
});

export const collections = { media, categories, attractions, venues, projects, capabilities, credentials, updates };
