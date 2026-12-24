# Architecture

## Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Astro 7, `output: 'static'`, `trailingSlash: 'always'` | Every page is prerendered to `dist/` |
| Styling | Tailwind CSS v4 via `@tailwindcss/vite` | Tokens in `src/styles/global.css` |
| Content | Astro Content Collections (`glob` loader) | YAML records, Markdown for news/case studies |
| Motion | GSAP 3 + ScrollTrigger, lazy-loaded | Skipped entirely under reduced motion |
| Icons | `@lucide/astro` | Rendered to inline SVG at build time |
| Fonts | Bricolage Grotesque Variable (display), Instrument Sans Variable (text) | Self-hosted via Fontsource |
| Hosting | Cloudflare Pages (static, no Functions) | `_headers` in `public/`, `_redirects` generated |

## Data flow

```
src/content/**  ──getCollection──▶  src/lib/content.ts  ──▶  resolve()  ──▶  Resolved graph  ──▶  pages/components
                                                         ▲
                                         src/config/gates.ts, build.ts
```

`resolve()` (`src/lib/resolve.ts`) is pure and unit-tested. It:

1. **Validates**: unknown references, duplicate slugs, reserved slugs (`category`, `by-attraction`, `by-venue`), a primary category repeated as secondary, videos stored in the repo, and approved media with no file. Any of these fails the build.
2. **Filters media**: `approved` and not past `expires` (plus `pending` in preview builds).
3. **Applies gates** from `gates.ts`. Each gate is listed below.
4. **Derives** category membership, venue → attractions, venue → projects, attraction → projects, project categories, filter values and navigation.
5. Collects **warnings** for hidden content. Production builds print them to the console.

### Gates (brief §6; thresholds in `src/config/gates.ts`)

| Output | Rule |
|---|---|
| Attraction page | visible + `active` (or `retired` + `keepRetiredPage`) + ≥2 stills, or ≥1 video + ≥1 still/poster |
| Category page | ≥3 active publishable attractions with it as primary category |
| Attractions index | always built (top-level nav); empty state with 0 publishable attractions |
| Solution page | ≥3 suitable attractions across ≥2 primary categories, AND (≥1 related project OR ≥3 verified planning points), AND Solutions live |
| Solutions index / nav | ≥2 venue pages pass |
| Projects archive / nav | ≥3 showcase-grade projects (approved disclosure + ≥1 approved media) |
| Case study page | archive live + case-study depth + brief + scope + delivery + ≥3 media |
| Project filter value | archive live + ≥2 matching projects |
| Turnkey page | always built (top-level nav); "being confirmed" state with 0 publishable capabilities |
| Credentials section (Turnkey `#credentials`) | ≥2 current, permitted, verified credentials |
| Updates index | always built (top-level nav); empty state with 0 published articles (article needs an approved cover) |
| Homepage Latest Updates | ≥2 articles within 180 days and the newest ≤90 days old |
| Office address + map | `company.contact.location.verified` |

**Navigation** is fixed (owner decision, 17 Nov 2026): Home · Attractions · Turnkey & Engineering · Updates · Contact. Solutions and Projects are linked from content only.
| Capability profile CTA | approved document media with a file, referenced by `company.capabilityProfileMediaId` |

**Interpretation recorded:** a venue page that passes on its own is not published while the Solutions index is hidden (fewer than 2 passing). A lone venue page would have no parent index or navigation entry. This is the only point where the brief was ambiguous.

## Routes

| Route | File |
|---|---|
| `/` | `pages/index.astro` |
| `/attractions/` | `pages/attractions/index.astro` (always) |
| `/attractions/{slug}/` | `pages/attractions/[slug].astro` |
| `/attractions/category/{slug}/` | `pages/attractions/category/[slug].astro` |
| `/solutions/`, `/solutions/{slug}/` | `pages/solutions/` |
| `/turnkey-engineering/` | `pages/turnkey-engineering/index.astro` (always; includes `#credentials`) |
| `/projects/`, `/projects/{case-study}/` | `pages/projects/` |
| `/projects/by-attraction/{cat}/`, `/projects/by-venue/{venue}/` | noindex, canonical `/projects/` |
| `/updates/`, `/updates/{slug}/` | `pages/updates/` (index always) |
| `/contact/` | canonical `/contact/`; query variants get `noindex` at runtime; `#office` map |
| `/company/*` (removed) | 301 → `/#company`, `/updates/:splat`, `/turnkey-engineering/#credentials` |
| `/privacy/`, `/404.html`, `/sitemap.xml`, `/robots.txt` | utility |

## SEO

- `Base.astro` sets the title, description, canonical, robots, Open Graph and Twitter tags. It also emits Organization JSON-LD, which includes email, phone and founding date only once those facts are confirmed.
- Breadcrumbs emit BreadcrumbList JSON-LD. Attraction pages emit Product and articles emit NewsArticle.
- `sitemap.xml` is generated from the resolved graph, so it contains only live, indexable pages. Preview builds get an empty sitemap and `Disallow: /`.
- `_redirects` is generated by the `cloudflare-redirects` integration in `astro.config.mjs` from `src/config/redirects.ts`. Each rule uses the first candidate destination that was actually built; static rules are written before splat rules. `npm run check:redirects` simulates the rules for the legacy URLs and checks the destinations exist in `dist/`.

## Gallery

`Gallery.astro` takes any list of Media records. Desktop shows 4 per page, tablet 2 and mobile 1. Only the first item of each page is a scroll-snap point, so swiping, mouse drag, the previous and next buttons, the dots and ←/→ (with the track focused) all move one page at a time. Hidden filler slots complete the last page so it starts on a group boundary. The status reads "Page x of y · Images a–b of n". Images open in the shared `Lightbox`. Without JS it is a native scrollable strip, and the controls stay hidden. The data comes from `resolve().gallery`: images with `gallery: true`, approved and in-term (pending ones too in preview), ordered by `galleryOrder`.

## Contact enquiry (Pages Function)

```
contact card (src/scripts/contact.ts) ──POST JSON──▶ functions/api/enquiry.ts
   category id · name · phone · intent · message (edited) · Turnstile token · honeypot
                                                    ├─ same-origin, JSON, ≤4 KB, honeypot
                                                    ├─ validateEnquiry() vs /enquiry-options.json (env.ASSETS)
                                                    ├─ Turnstile siteverify (TURNSTILE_SECRET_KEY)
                                                    └─ exact message + details block → Resend (RESEND_API_KEY) → ENQUIRY_TO
```

- The message box starts with a suggested draft (`composeEnquiry()`) that follows category, name and phone until the visitor edits it. After that their text is never overwritten; "Restore suggested message" brings the draft back. The server sends the visitor's exact message (normalised line endings, control characters removed, at most 3000 characters), then an "Enquiry details" block (name, phone, category, enquiry type). The subject is generated (`enquirySubject()`), as shown in the card. Nothing is stored.
- Responses: `200 {ok:true}`, or `{ok:false,error}` where `error` is `invalid` (422, with field names), `verification`, `unavailable` (503, configuration missing), `send` (502) or `bad-request`. The card shows a matching message and keeps the inputs.
- Turnstile runs in `interaction-only` mode, so it is invisible unless Cloudflare needs a challenge. Its script loads only on /contact/ and only when `PUBLIC_TURNSTILE_SITE_KEY` is set.
- Tests: `tests/enquiry-function.test.ts` (mocked Turnstile, Resend and assets) and `tests/enquiry.test.ts`.

## Header and catalogue

**Header.** `Header.astro` renders the five navigation items as plain links, desktop and mobile (popover sheet). The attractions mega-menu was removed in Phase 1 (20 Dec 2026): products are explored on `/attractions/`.

**Presentation model.** Each attraction record has `presentation: profile | entry | held` and optionally `illustration` (an artwork file name from `src/config/artwork.ts`). The resolver (`src/lib/resolve.ts`) derives:
- `publishable`: listed in the catalogue (visible and operational; `held` only in preview).
- `photos`: photographs with a real file. Placeholders stay in `stills` for preview layouts but never count.
- `drawing`: the illustration, only when it is registered artwork.
- `hasPage`: `profile` and the page gate in `gates.attraction` (≥2 photos, or 1 photo plus a registered drawing, or an approved video plus a still).

`attractionHref(a)` returns the page or the catalogue anchor (`/attractions/#slug`), so nothing links to a page that was not built. Detail pages and the sitemap use `hasPage`. Held products never count toward a category page.

**Catalogue.** `Catalogue.astro` (index and category pages) renders a filter row (real links; on the index, JavaScript filters in place, sets `?group=` and announces the count in an `aria-live` region) and one section per group: name, count and summary on columns 1–3, entries on columns 4–12. `CatalogueEntry.astro` renders a photograph (natural ratio), a drawing plate (one fixed ratio, labelled "Illustration") or, in preview only, a "Drawing in preparation" plate. Visual entries share equal-height rows whose widths follow their ratios; a lone visual sits beside the group's text entries or its own description. `CatalogueTextList.astro` renders the remaining products as index rows (Attraction · Format · Enquire). An entry whose drawing is planned but not registered never falls back to a photograph, because its photographs' identity may be unconfirmed (for example the Infinite Tunnel, Q-ID1).

## Card highlight

`.mf-glow` (global.css) is a reusable animated border. A masked `::after` ring with a conic-gradient arc rotates through a registered `@property --mf-angle` (10 s per turn; opacity 0.55, 0.9 on hover). It ignores pointer events and does not animate under reduced motion. It is applied to attraction cards and the hero's featured-attraction tiles only.

## Hero curve

From `lg` up, the ribbon SVG is placed in a percentage box inside the hero (`top 24% / left −3% / 106% × 83%`; 26% / 81% at `lg`) with `preserveAspectRatio="xMaxYMax meet"`. The whole curve therefore keeps the same proportions and stays inside the panel at any width-to-height ratio (browser zoom, 1280–2560 px screens). An off-canvas `leadIn` continues the tail to the left edge. Measured with the curve fully visible at 2133, 1920, 1536, 1440, 1366 and 1280 px widths, clearing the CTA by at least 34 px.

## Motion Theatre 3D viewer

Only the Motion Theatre page has it (`has3d` in `src/pages/attractions/[slug].astro`). `InstallationViewer.astro` replaces the opening drawing with a render that opens into the 3D model and explains its components. What guests experience and the record's facts follow directly under it, so this page has no separate About section. The `motion-theatre` drawing stays on the record, because other pages and the catalogue fallback use it, and `theatre-sheet` stays on the page.

- `src/scripts/installation/viewer.js` is a small WebGL 2 viewer with no libraries (16 KB). It and the model load on the first press of "Explore in 3D" or of a view button. Nothing moves until a visitor asks.
- `views.js` lists the views, their text, which groups each hides, and whether the screen shows. The first view is the complete installation.
- **Component notes** (owner, 25 Dec 2026): a view with `part: true` is a component. Choosing one turns the model to it and shows one note, joined to the point `at` by a fine line. From 1024 px the note stands in the stage and the model steps aside (`shift`); below that it sits under the stage, the line drops to it, and the controls move to the top. The line is drawn only while the part is in the picture and seen from roughly the side it was shown from. Never show more than one note or line at once.
- Notes explain the attraction and its parts. Never add notices about what a view hides or does not show (owner, 25 Dec 2026). Write notes from confirmed content only.
- The page's opening has no actions; "Email about this attraction" stands under the experience text. The opening and that section share one grid (columns 1–6 and 7–12).
- The model's top-level nodes are the groups (`RAILS`, `SKIRTS`, `SCREEN` and so on) that views and the screen button switch.
- Behind the screen, the viewer reduces it to an outline so it never hides the seats.
- Without JavaScript or WebGL 2, or if the model fails to load, the picture remains and the component notes are listed as text. On small screens every note is laid out from the start, so opening the model moves nothing.
- `tests/installation-viewer.test.ts` checks that the model, the views and the page agree. The master copies of `viewer.js` and `views.js` are in `3d-poc/motion-theatre-installation/50_web/viewer/`; change both together.

## Hero scene

`HeroScene.astro` places the approved Motion Theatre artwork (one transparent picture, `src/assets/hero/`) in the hero. From 1024 px it is absolutely positioned on the right, in front of the curve; it does not affect the panel's height. Below 1280 px it keeps to the bottom so the audience stays clear of the tagline; from 1280 px it is vertically centred. Below 1024 px a separate mobile picture is stacked under the button.

With a mouse, `motion.ts` turns the whole picture as **one rigid plane** (at most 2.6° left/right, 1.8° up/down, 6 px of drift) and eases it back to rest when the pointer leaves. The pivot is the audience (`transform-origin: 20% 74%`), so the screen and T-Rex travel furthest without being separated. Never transform people, seats, screen or dinosaur individually. It does not run on touch, below 1024 px or under reduced motion, and the text is never transformed.

## Office map

`OfficeMap.astro` embeds `openstreetmap.org/export/embed.html` (free, no key) with a marker at `company.contact.location`, lazy-loaded (`loading="lazy"`), with a label chip, the written address, Google Maps directions and an OpenStreetMap link. A fallback panel with the same links sits behind the iframe and stays visible if the map fails to load. Coordinates come from the company's own map link and were cross-checked by OSM reverse geocoding (sources recorded in `company.ts`).

## Enquiries

- `src/lib/enquiry.ts` (pure, tested): `parseContext()`, `contactHref()`, `composeEnquiry()`, `validateEnquiry()`, `whatsappText()`/`whatsappHref()`, plus `composeDraft()`/`mailtoHref()` for the "Prefer email?" links on attraction pages.
- Contact page: context (`?intent=&source=&item=`) sets the enquiry type and preselects the classification (a category slug, or a publishable product's primary category). Without JS the card is hidden, and the left column's email, phone and WhatsApp details are the route.
- Source pages also print a direct `mailto:` with a contextual subject.
- `EmailLink.astro` entity-encodes the address as basic protection against naive scrapers. It does not prevent harvesting.

## Analytics

`src/config/analytics.ts` defines the event names and allowed properties (`page_type`, `source`, `intent`, `item`, all slug-shaped). `src/scripts/analytics.ts` listens for `[data-track]` clicks and forwards events to the provider, but only when `analytics.approved` is true and a provider and domain are configured. Recommended provider: Plausible, which is cookieless, supports custom events and works on static hosting. Cloudflare Web Analytics does not support custom events. The adapter is the only file to change if a different provider is chosen.

## Performance

- Images go through `astro:assets` (WebP, responsive `widths`/`sizes`, lazy below the fold, `fetchpriority=high` on the hero). Aspect ratios are fixed.
- JS: about 1 KB of analytics on every page. GSAP (about 45 KB gz) is dynamically imported only when motion is allowed. The contact builder is about 2 KB gz, on `/contact/` only.
- CSS: one stylesheet, about 10 KB gz. Fonts use `font-display: swap` with unicode-range subsets.
- Third-party video loads only after the visitor presses play.
