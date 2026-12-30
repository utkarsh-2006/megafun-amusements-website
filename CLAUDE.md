# CLAUDE.md

Guidance for Claude (and people) maintaining the Mega Fun Amusements website.

Static Astro 7 site, TypeScript, Tailwind CSS v4, GSAP for motion, Lucide icons, Astro Content Collections. Hosted on Cloudflare Pages from GitHub. The only server-side code is the owner-approved (18 Nov 2026) enquiry endpoint `functions/api/enquiry.ts` (Pages Function → Turnstile → Resend). No database, CMS, accounts or store; do not add other backend code without a separately approved requirement.

The structural source of truth is `Mega_Fun_Amusements_Website_Project_Brief_v0.3.docx` (in the project workspace; git-ignored). Section references below (§) point to it.

## Commands

```bash
npm run dev          # dev server (preview mode: drafts + placeholders visible), http://localhost:4321
npm run build        # PRODUCTION build → dist/  (only approved content)
npm run build:preview  # production-shaped build with drafts visible (what Cloudflare preview branches build)
npm run build:thin   # regenerate fixtures + build the §6.1 thin-launch library → dist-thin/
npm run build:full   # regenerate fixtures + build a library where every gate passes → dist-full/
npm run check        # astro check (types)
npm test             # node:test over tests/*.test.ts (gates, relationships, enquiry encoding)
npm run verify       # check + build + check:redirects + check:claims + test
npm run check:redirects  # simulate dist/_redirects for legacy URLs (after a build)
npm run check:claims     # build the preview into .tmp/claims-preview, then scan it and dist for unconfirmed claims
npm run wasm-fallback  # only if Windows Smart App Control blocks Astro's native binaries locally
```

Tests run TypeScript directly with `--experimental-strip-types`: files they import (`src/lib/resolve.ts`, `src/lib/enquiry.ts`, `src/config/gates.ts`) must use relative imports with explicit `.ts` extensions and no TS-only runtime syntax (enums, namespaces, parameter properties).

## How the site decides what to publish

1. `src/content/**` holds canonical records (YAML for structured records, Markdown for news and case studies). Schemas: `src/content.config.ts`.
2. `src/lib/resolve.ts` is a **pure function** that validates relationships, applies every publication gate and derives every reverse relationship. It throws on broken references, duplicate or reserved slugs, and approved media without a file.
3. `src/config/gates.ts` holds every numeric threshold (§6). Never hard-code a count in a component.
4. `src/lib/content.ts` loads the collections once and calls the resolver; pages call `await site()`.
5. Gated index pages (`/solutions/`, `/projects/`) use `[...index].astro` + `getStaticPaths()` returning `[]` when the gate fails, so the route is never generated. Detail pages only get paths for records that pass.

## Information architecture (owner decision, 17 Nov 2026 — supersedes brief §3 navigation)

- Primary navigation is **exactly five items**, in this order, desktop and mobile: Home · Attractions · Turnkey & Engineering · Updates · Contact (`nav` in `src/lib/resolve.ts`). The logo also links home. Do not add items.
- `/attractions/`, `/turnkey-engineering/` and `/updates/` **always exist** and show a deliberate empty state when nothing is publishable.
- There is no Company page. The company introduction lives only on Home (`#company`). `/company/*` redirects to it, to `/updates/` or to `/turnkey-engineering/#credentials`.
- Updates live at `/updates/{slug}/` (collection `updates`, folder `src/content/updates/`).
- Credentials render as a section of Turnkey & Engineering (`#credentials`) once ≥2 are current; there is no standalone page.
- Solutions and Projects keep their v0.3 gates and are linked from content (Home sections, attraction pages), not from the navigation.
- **Homepage company copy** (About, Portfolio, Engineering, Turnkey, Closing, H1, SEO) lives in `src/config/homepage.ts`: the owner's draft, rendered in production, flagged in preview until `approved`. Never copy these paragraphs onto other pages.
- **Contact has exactly two sections:** `#enquiry` and `#office` (map). LEFT column is informational only (intro, email, phone, WhatsApp; no fields). RIGHT is the enquiry card: "Select attraction category" (classification names from `resolve().enquiryCategories`, never individual products, never empty classifications), Your name (required), Phone (optional), the live email preview, **Send Enquiry** (POST `/api/enquiry`) and **WhatsApp Us** (same text). `composeEnquiry()`/`validateEnquiry()` in `src/lib/enquiry.ts` are shared by browser and server, so the server recomposes exactly the previewed email; the category allow-list reaches the function via the generated `/enquiry-options.json`. No mailto/Gmail/Outlook in the card.
- **Header**: all five items are plain links (owner-approved plan, Phase 1, 20 Dec 2026; the attractions mega-menu was removed). `/attractions/` is the one place to explore products. See docs/ARCHITECTURE.md → Header and catalogue.
- **Attraction architecture** (owner, 21 Dec 2026; two added 27 Dec 2026): exactly five products are `profile` and have a page at `/attractions/{slug}/` (Haunted House, Jungle Safari, Motion Theatre, Infinity Tunnel, Mirror Maze; page gate still applies). A product with a page keeps its 3D figure there, never on its category page. Every other product is `entry` and is explained on its **category page** (`/attractions/category/{c}/`, any category with ≥1 offered product), at `#{slug}`; `held` shows in preview only. **Grouped pages** (owner, 27 Dec 2026): seven illusions are presented together on two pages, `/attractions/spatial-perspective-illusions/` (Ames Room, Beuchet Chair, Tilt Room) and `/attractions/interactive-visual-illusions/` (Face Swap Illusion, Clone Room, Kaleidoscope, Head on a Platter), authored in `src/config/attraction-groups.ts`; the members stay `entry`, their links and redirects lead to `/attractions/{group}/#{slug}`, and the catalogue and category page list each group as one entry. Each attraction's section there runs (owner, 29 Dec 2026): title → text → its 3D figure (`src/config/illusion-figures.ts`, never on a page of its own). Exactly **one Photos section** closes each page, after every attraction: the real photographs of all of them, whole and captioned. Never photographs or drawings between the attractions; `photoCopies` lists second files of the same photograph, which are not repeated. The resolver sets each product's `href`/`destination`; link with `attractionHref()`, never build product URLs by hand. Consolidated product URLs redirect to their category block (`consolidated` in `src/config/redirects.ts`, checked against the records by `tests/routes.test.ts`; a redirect never shadows a built page).
- **Presentation pictures** (owner, 28 Dec 2026): the homepage portfolio and the main catalogue (`/attractions/`) show high-quality renders of the approved 3D models, one per attraction (`src/config/presentation.ts`, files in `src/assets/presentation/`, shown by `PresentationImage.astro`). The four homepage attractions have a separate, more atmospheric `home` picture. The Turnkey page's film thumbnail reuses the homepage Motion Theatre picture. Product, grouped and category pages keep the photographs; never use these pictures there, and never crop them. See docs/MEDIA_GUIDE.md → Presentation pictures.
- **Venue planning drawing** (owner, 30 Dec 2026): Home's Turnkey section and Turnkey & Engineering → Spatial Planning show the same picture, `VenueDrawing.astro` (cutaway with a small plan inset, from one layout and the approved models). No legend, numbers, labels or route panels in it. See docs/MEDIA_GUIDE.md → Venue planning drawing.
- **Catalogue entries**: without a presentation picture, and always on category pages, an entry shows the product's own photograph, or the company's promotional artwork (`nature: promotional`), else a clean text row. No drawings in the catalogue. No "overview" links under the group headings (owner, 28 Dec 2026). **Discontinued (owner, 28 Dec 2026):** 9D VR Egg — 2 Seats, 9D VR Simulator — 6 Seats, The Walk VR and Hunter Shooting Simulator, with the categories Virtual Reality Attractions and Interactive Entertainment Machines, are removed from the site and the content model. Every old address redirects to `/attractions/` (`discontinued` in `src/config/redirects.ts`; `tests/routes.test.ts` guards it). Do not reuse their slugs. The removed files are archived in `3d-poc/_discontinued-products-2026-12-28/`.
- **Product pages are identical in composition** (owner, 25 Dec 2026): every product page, including any redesigned or added later, follows the Motion Theatre page's composition, with no per-product layout exceptions; no buttons in the opening, only "Email about this attraction" under the summary; no Specifications section. See docs/ARCHITECTURE.md → Product pages.
- **Category and profile pages explain first, photograph last**: introduction → each product with its drawing/principle diagram (or promotional artwork, or text only) → further verified information → **Photographs & Videos** (all real photographs, clips and YouTube films together, penultimate) → one enquiry → footer. Never scatter photographs among explanations. Promotional artwork is captioned as such and never counted or shown as a photograph.
- **Videos**: YouTube films are media records with `external: { provider: youtube }` and a local poster (a frame of matching local footage); `VideoEmbed` loads nothing from YouTube until the visitor presses play. Homepage showcase: `showcase-compilation` (company-wide, not a Motion Theatre film).
- **Approved visual reference**: the preview-only design lab at `/design-lab/` (approved 20 Dec 2026). Build pages to it; do not introduce another visual direction.
- **Engineering drawings** carry exactly one authenticity class (`Basis` in `src/config/artwork.ts`: drawn from photographs, principle diagram, conceptual illustration, technical drawing, brand artwork), kept in the registry and as `data-basis`, **not shown as a badge** (owner, 21 Dec 2026); where a drawing is conceptual or illustrative, its caption says so in plain words. No dimensions, mechanisms or internals unless the class is `technical`, which needs company drawings or confirmed figures. Approved drawings are in `src/config/artwork.ts` (`drawings`); a product's drawings are authored once, on the attraction record (`illustrations: [...]`, the first is its catalogue visual). A drawing with `conditions` (open questions) appears in preview only; a `generic` diagram is never attached to a product. Present drawings with `Drawing.astro` (integrated beside photographs, plate, compact), never all in the same white card. New drawings go to review first (`ARTWORK_REVIEW=1`, `src/assets/artwork/review/` + `src/config/artwork-review.ts`) and reach pages only after owner approval. Rules and the 2-D line standard: docs/ILLUSTRATION_CONCEPT_EXPANSION.md §12–13; `npm test` validates them.
- **Review notes never show to visitors** (owner, 21 Dec 2026). Approval, confirmation and classification badges ("Awaiting approval", "Needs confirmation", "Principle diagram", "Not to scale", "Not a photograph") are not part of the interface. `DraftFlag` and anything marked `data-review-note` render only in preview builds and stay hidden there unless reviewer mode is on (`?review=1`, `?review=0` to leave; Base.astro). There is no preview banner and no visible reviewer control (owner, 21 Dec 2026). Statuses, classes and open questions live in the records and docs.
- **Unconfirmed claims are gated per sentence** (`src/lib/claims.ts`). Any customer-visible sentence carrying a factual, technical or company claim awaiting confirmation is written as `{ text, visitor, claims: [{ phrase, question }] }`: `text` is the original (kept), `visitor` a rewrite from verified facts only, or `null` to withhold it, and `verified: true` restores the original once confirmed. This applies to attraction summaries, experience paragraphs, features and formats, category copy, media captions/alt/descriptions, drawing captions, callouts and labels, `homepage.ts` and `src/config/page-copy.ts`; unverified specifications and capability records (`claims`) are gated the same way. Pages only receive visitor text (the resolver and `shown()` do it); `ReviewNotes` lists what was withheld and why in reviewer mode. `npm run check:claims` (part of `verify`) builds the preview into `.tmp/claims-preview` and fails if any open `phrase` is visible in either build. Never write an unconfirmed claim as a plain string; never put a claim phrase in a `visitor` rewrite. Questions: docs/COMPANY_FACTS_TO_CONFIRM.md and docs/CONTENT_REVIEW.md §7. **Owner approval, 21 Dec 2026:** every claim then on the site was confirmed (`verified: true`); the website is published from `main`, with only the three held products and unsupplied media kept out.
- **Catalogue order** (owner, 21 Dec 2026): Themed Indoor Attractions first, Illusion Experiences last (`order` on each category record).
- **Production media safeguard**: the `prune-unused-media` integration in `astro.config.mjs` deletes every image or clip in the build that no page, stylesheet, script or manifest references, so unassigned or unapproved media never deploys.
- **Scratch output** (screenshots, browser profiles, preview builds) goes only in git-ignored `.tmp/`, which `global.css` also excludes with `@source not`: Tailwind scans every non-ignored file, and a preview build left in a scanned folder once added ~85 KB of rules to production CSS. `tests/build-hygiene.test.ts` guards this.
- **`.mf-glow`** is the animated card border; use it only on attraction/product cards.
- **Enquiry message** is editable; the server sends it verbatim (plus a details block). Do not regenerate it after the visitor edits it.
- **Gallery** lives only on `/updates/#gallery`: media records with `gallery: true`, in one finite horizontal portfolio, `PagedGallery.astro` (owner, 21 Dec 2026). It shows a page of identical 4:3 mats: 3 per page from 1024px, 2 from 640px, 1 below that. Each photograph sits whole in its mat (contain, never cropped). Previous/Next are disabled at the ends (no looping); touch swipes snap to pages; a "3 of 12" indicator shows the position; the Lightbox steps through every photograph. Order: category order, then `galleryOrder`, then clips last. More photographs add pages, never height. QA: `GALLERY_QA_EXTRA=<n>` repeats the photographs in preview builds only. `GroupedGallery.astro` (the earlier vertical gallery) and `Gallery.astro` are kept but unused.
- **Photographs are never cropped** (owner instruction, 19 Dec 2026): use `Photo` / `PhotoRows` (natural proportions). Original sources and derivatives: `docs/ORIGINAL_MEDIA_INVENTORY.md`, `scripts/media/derive-originals.mjs`. Never overwrite a source file.
- **Section labels** use `.meta` (sentence case). No indexed eyebrows ("01 —"); numbers only where order is real.
- **One responsibility per page; no repeated copy.** Home introduces the company and previews; Attractions = what we make; attraction pages = the product; Turnkey = how we deliver (full stage/capability descriptions live only here); Updates = announcements; Contact = contact, office, enquiry. Home sections show names and link out; they never reproduce inner-page descriptions.

Build modes (`src/config/build.ts`):
- **production** (`npm run build`, Cloudflare `main`): only `status: published` records, only `rights: approved` and in-term media. Unconfirmed company facts are hidden.
- **preview** (`npm run dev`, `build:preview`, any non-`main` Cloudflare branch): also renders `draft`/`review` records and `pending` media as labelled **development placeholders**, `noindex` everywhere and an empty sitemap.

## Content rules (do not break)

- **Never invent facts**: no specs, clients, projects, certifications, statistics, testimonials, dates or contact details. Missing → `docs/COMPANY_FACTS_TO_CONFIRM.md`, keep the record at `status: review`.
- Relationships are authored once: `Attraction.suitableVenues` (Solutions derive from it), `Project.attractions` / `Project.venues` (attraction "installed at", filters and venue projects derive from them). Never add a second list on the other side.
- Every attraction has exactly one `primaryCategory`. Product slugs are flat (`/attractions/{slug}/`); `category` is reserved.
- Only `depth: case-study` projects have a `slug` and page. Showcase entries never get a URL.
- Media is canonical in `src/content/media/`. Reference media by ID; never duplicate a media record.
- Video: an external host, or a short muted clip (≤ about 16 s, no audio, H.264) at `public/media/video/<name>.mp4` with `file: video/<name>.mp4`, a poster image record and a `textAlternative`. The resolver rejects anything else. Long footage belongs on an external host.
- Company facts live in `src/config/company.ts` with a `confirmed` flag. The office address and map pin render publicly while `contact.location.verified` is true (cross-checked against the company's own published map link). Capability/facility facts live only in capability records; credentials only in credential records.
- Every page's copy and every claim, with its source, is listed in `docs/CONTENT_REVIEW.md`. Update it when copy or facts change.
- Retiring a product: set `operationalStatus: retired`, optionally `successor`, add the old URL to `src/config/redirects.ts`. Never reuse a retired slug.

See `docs/CONTENT_GUIDE.md` (how to add things) and `docs/MEDIA_GUIDE.md` (assets).

## Design rules

- Tokens in `src/styles/global.css` `@theme` (from the logo; see `docs/DESIGN_SYSTEM.md`). Brand blue/violet/magenta are for graphics and large display accents only — use `text-blue-700` / `text-brand-deep` for text on light surfaces.
- The logo is used unaltered (`Logo.astro`) on light surfaces only; on dark surfaces use `<Logo plate />`. Do not recolour or redraw it.
- One `<h1>` per page; sections are `aria-labelledby` their heading.
- Every media slot has a fixed aspect ratio (`MediaFrame`) so real assets cause no layout shift.
- Motion lives only in `src/scripts/motion.ts` via `data-*` hooks; nothing may depend on JS to be visible, and nothing runs under `prefers-reduced-motion`.
- No decorative-only controls. Showcase images open the `Lightbox` only when JS is present.

## Enquiries and analytics

- `src/lib/enquiry.ts` composes drafts and mailto / Gmail / Outlook links. Context travels in `?intent=&source=&item=` — slugs and enums only, never personal data. Link to Contact with `contactHref()`.
- Every contact CTA carries `data-track="<event>"`; `src/scripts/analytics.ts` is the only provider integration. Tracking stays off until `analytics.approved` is true **and** the Privacy page is approved (`src/pages/privacy.astro` `legalApproved`).

## Gotchas

- Astro 7's compiler and Markdown engine ship native `.node` binaries; on this Windows machine Smart App Control blocks them. `npm run wasm-fallback` installs the WASM builds without touching `package.json` (Cloudflare's Linux builders use the native ones).
- `_redirects` is generated after the build and only contains rules whose destination was built (a `#fragment` or `:splat` is allowed; only the path is checked). Static rules are sorted before dynamic ones. Cloudflare `_redirects` cannot return 410.
- Cloudflare's local runtime (`wrangler pages dev`) is blocked on this machine too (`spawn UNKNOWN`); use `npm run check:redirects` instead.
- The `AGENTS.md`/Next.js guidance in the sibling Saptaveda project does **not** apply here.
