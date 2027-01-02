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
| `/attractions/spatial-perspective-illusions/`, `/attractions/interactive-visual-illusions/` | `pages/attractions/{group}/[...index].astro` (built while the group has a listed member) |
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

**Catalogue.** `Catalogue.astro` (index and category pages) renders a filter row (real links; on the index, JavaScript filters in place, sets `?group=` and announces the count in an `aria-live` region) and one section per group: name, count and summary on columns 1–3, entries on columns 4–12. `CatalogueEntry.astro` renders, on the main catalogue, the attraction's presentation picture (`src/config/presentation.ts`; owner, 28 Dec 2026); on category pages, or for an attraction without one, a photograph (natural ratio), a drawing plate (one fixed ratio, labelled "Illustration") or, in preview only, a "Drawing in preparation" plate. Visual entries share equal-height rows whose widths follow their ratios; a lone visual sits beside the group's text entries or its own description. `CatalogueTextList.astro` renders the remaining products as index rows (Attraction · Format · Enquire). An entry whose drawing is planned but not registered never falls back to a photograph, because its photographs' identity may be unconfirmed. There are no "overview" links (owner, 28 Dec 2026).

## Card highlight

`.mf-glow` (global.css) is a reusable animated border. A masked `::after` ring with a conic-gradient arc rotates through a registered `@property --mf-angle` (10 s per turn; opacity 0.55, 0.9 on hover). It ignores pointer events and does not animate under reduced motion. It is applied to attraction cards and the hero's featured-attraction tiles only.

## Hero curve

From `lg` up, the ribbon SVG is placed in a percentage box inside the hero (`top 24% / left −3% / 106% × 83%`; 26% / 81% at `lg`) with `preserveAspectRatio="xMaxYMax meet"`. The whole curve therefore keeps the same proportions and stays inside the panel at any width-to-height ratio (browser zoom, 1280–2560 px screens). An off-canvas `leadIn` continues the tail to the left edge. Measured with the curve fully visible at 2133, 1920, 1536, 1440, 1366 and 1280 px widths, clearing the CTA by at least 34 px.

## Product pages

`src/pages/attractions/[slug].astro` gives every product page, now and in future, one composition: "On its ground" (owner, 2 Jan 2027; it replaces the layout of 25 Dec 2026).

- **Opening**: category and name (columns 1–8), summary and "Email about this attraction" (9–12), then the main visual, all on the figure's own background colour, edge to edge. The figure has no frame; its controls sit on the page below.
- **Experience**: what guests experience in large type (1–7); the record's facts and the room layout note beside it (9–12).
- **Then**: further drawings · installed at · related (`MoreAttractions.astro`) · Photographs & Videos · enquiry (`<EnquiryClose compact />`: smaller, without the ribbon).

The opening has no buttons and there is no Specifications section; specifications stay on the records. Only the ground, the visual, and sections with their own content, differ by product.

**Grounds** (`src/config/attraction-grounds.ts`): one colour per product page and per illusion, read from the edge of its render. `dark` turns the text light; `blend` fades the edges of a pale studio backdrop into the ground (never over the Infinity Tunnel's inside view). A new attraction needs an entry; `tests/attraction-grounds.test.ts` checks that it exists and that text on it reaches 4.5:1. Styles are in `src/styles/attraction.css`, which also overrides the viewers' outer frame; the viewer components themselves are unchanged.

## Grouped attraction pages

Two pages present seven illusions together (owner, 27 Dec 2026). They are not product pages: the members have no page of their own.

- **Authored once** in `src/config/attraction-groups.ts`: slug, name, category, summary and members in display order. The attractions' own names and text stay on their records.
- **Resolver**: `groups`; each member gets `destination: 'group'` and `href: /attractions/{group}/#{slug}`, so every link follows. A group slug cannot be used by an attraction.
- **Page** (`AttractionGroupPage.astro`): category, name, summary and "Email about these attractions"; the attractions' names as anchors; one band per attraction (owner, 29 Dec 2026 and 2 Jan 2027), on its figure's own ground: name, summary, what guests experience and "Email about {name}" at the left · its 3D figure at the right, running to the window's edge (stacked below 1024 px); other Illusion Experiences; one Photos section for the whole page; enquiry. No photographs or drawings between the attractions (the records keep their drawings, unused here). The photographs share one height at their own proportions, in one row from 1024 px. `photoCopies` (same config file) lists second files of a photograph already shown.
- **Listings** (`GroupEntry.astro`): the catalogue and the category page show each group as one entry with a picture of every member: presentation pictures on the catalogue, photographs on the category page.
- **Redirects**: old addresses of the seven lead to their sections (`inGroup` in `src/config/redirects.ts`).

## Motion Theatre 3D viewer

Only the Motion Theatre page has it (`has3d` in `src/pages/attractions/[slug].astro`). `InstallationViewer.astro` replaces the opening drawing with a render that opens into the 3D model and explains its components. What guests experience and the record's facts follow directly under it, so this page has no separate About section. The `motion-theatre` drawing stays on the record, because other pages and the catalogue fallback use it, and `theatre-sheet` stays on the page.

- `src/scripts/installation/viewer.js` is a small WebGL 2 viewer with no libraries (16 KB). It and the model load on the first press of "Explore in 3D" or of a view button. Nothing moves until a visitor asks.
- `views.js` lists the views, their text, which groups each hides, and whether the screen shows. The first view is the complete installation.
- **Component notes** (owner, 25 Dec 2026): a view with `part: true` is a component. Choosing one turns the model to it and shows one note, joined to the point `at` by a fine line. From 1024 px the note stands in the stage and the model steps aside (`shift`); below that it sits under the stage, the line drops to it, and the controls move to the top. The line is drawn only while the part is in the picture and seen from roughly the side it was shown from. Never show more than one note or line at once.
- Notes explain the attraction and its parts. Never add notices about what a view hides or does not show (owner, 25 Dec 2026). Write notes from confirmed content only.
- The model's top-level nodes are the groups (`RAILS`, `SKIRTS`, `SCREEN` and so on) that views and the screen button switch.
- Behind the screen, the viewer reduces it to an outline so it never hides the seats.
- Without JavaScript or WebGL 2, or if the model fails to load, the picture remains and the component notes are listed as text. On small screens every note is laid out from the start, so opening the model moves nothing.
- `tests/installation-viewer.test.ts` checks that the model, the views and the page agree. The master copies of `viewer.js` and `views.js` are in `3d-poc/motion-theatre-installation/50_web/viewer/`; change both together.

## Jungle Safari 3D room

Only the Jungle Safari page has it (`hasRoom` in `src/pages/attractions/[slug].astro`). `JungleViewer.astro` follows the look and behaviour of the Motion Theatre viewer but shares no code with it, so either can change alone.

- The approved render shows at once. The viewer (26 KB) and the model load only when a visitor presses "Explore in 3D", a scene or a view.
- `viewer.js` fetches the packed model (1.49 MB) and `unpack.js` rebuilds it in the browser. If the packed file is missing, or the browser cannot unzip it or read AVIF, it loads the standard GLB (2.94 MB) instead.
- `views.js` lists the six scenes and three views. From 1024 px one note stands in the stage and the room steps aside; below that it sits under the stage.
- Figures breathe, blink and turn now and then. Drawing stops off-screen, in a hidden tab, when paused and after 45 seconds without use. Under reduced motion they start still.
- If the model fails to load, or the graphics are lost, the picture returns and the button works again. Without JavaScript or WebGL 2 the scene notes are listed as text.
- "What guests experience" on this page is written in `[slug].astro`; the category page keeps the record's one line.
- `tests/jungle-viewer.test.ts` checks the files, the views and the page.

## Haunted House 3D walkthrough

Only the Haunted House page has it (`hasHaunt` in `src/pages/attractions/[slug].astro`). `HauntedViewer.astro` follows the look and behaviour of the other two viewers but shares no code with them; its loading comes from the shared parts described below. The drawing `haunted-route` it replaces stays on the record, because other pages and the catalogue use it.

- The approved render shows at once. The viewer and the model load only when a visitor presses "Explore in 3D", a scene or a view.
- It loads in two stages. First the light model (2.24 MB): every part, with smaller pictures. Then, when a visitor chooses a scene, the approved sharp pictures of that scene only (0 to 0.63 MB); they fade in over the light ones. `scenes.js` lists which parts each scene needs. Overall views stay on the light model.
- If the light model fails, or the browser cannot unzip it or read AVIF, the standard GLB loads (9.54 MB). It holds the full pictures, so it has no second stage.
- `views.js` lists the eleven scenes in walking order and three overall views. The scene cameras are the approved Blender cameras.
- Light is baked: one picture per part for the night lamps, a second, smaller one for the soft light added when the attraction is seen from above. Haze and the flicker of lantern, torches and bulbs are drawn live.
- Walls are lowered when seen from above. Inside, a wall between the camera and its subject steps out of the way. `WALLS` in `viewer.js` holds their plan and must match the model.
- Movements are the approved ones only: the heads of the barrel figure, the crawler and the exit ghost, the barrel lid, and the swing. They repeat every 12 seconds.
- Drawing stops off-screen, in a hidden tab, when paused and after 45 seconds without use. Under reduced motion the model starts still. Small screens cap pictures at 1280 px and sharpen only what a scene is about.
- `tests/haunted-viewer.test.ts` checks the files, the scenes, the movements, the views and the page.

## Infinity Tunnel 3D figure

Only the Infinity Tunnel page has it (`hasTunnel` in `src/pages/attractions/[slug].astro`), as its main visual (owner, 27 Dec 2026). The product has no drawing, so the category page shows a still of the model instead (`stillOf`).

- Outside View shows the whole installation: drag to turn, zoom within limits. Inside View stands at one fixed spot on the walkway: look all the way round, up and down within limits, no zoom, no walking.
- The lining, the patterned part of both ends and their reflections all take their angle from one shader function, `round_()` in `viewer.js`. Never give one of them its own angle: the ends once stood still. Walkway, handrails, curtains, end walls and stairs do not turn. The pace (`PACE`) is judged by eye from footage; never state it to visitors.
- The page asks for the outside picture only. The inside picture loads when chosen; the viewer and the model (0.26 MB) when a visitor presses "Explore in 3D". Both views work with pictures alone. If the download fails the picture stays and the button offers another try; if the graphics are lost the picture returns.
- Drawing stops when paused, off-screen and in a hidden tab. Under reduced motion the tunnel starts still and views change at once.
- `src/scripts/infinity-tunnel/`: `interaction.js`, `viewer.js` (WebGL 2, no libraries), `views.js`. Loading and closing come from the shared `viewer3d/` parts below.
- `tests/infinity-tunnel-viewer.test.ts` checks the files, the turning, the views, the page and the wording.

## Mirror Maze 3D figure

Only the Mirror Maze page has it (`hasMaze` in `src/pages/attractions/[slug].astro`), as its main visual (owner, 27 Dec 2026); the principle drawing follows as "How It Works". `MazeViewer.astro` shows a still picture; the viewer and the model (0.18 MB) load when a visitor presses "Explore in 3D".

- Inside is the main view: drag or arrow keys to look, "Step forward" to walk. "View from above" shows the layout; "Back inside" returns to the same spot. The opening view stands behind the visitor and must match the still picture (`SHOULDER`, `lens` in `viewer.js`).
- **Mirrors are exact.** `see()` in `room.js` finds every stretch of maze in view, directly or by any number of bounces; each is drawn as the real room with a true reflection applied, cut to that mirror's outline. Never replace this with reflection pictures or copied corridors. Changing the mesh in `room.js` means baking its light again (a test checks that they match).
- **The light changes by itself** (owner, 27 Dec 2026): about 10 s ultraviolet, an 8 s fade, about 10 s red, and back (`LIGHTS`, `lampsAt` in `viewer.js`). There is no button. Both lights are baked for every place and mixed in the shaders, so room, visitor and every reflection change together. It opens in ultraviolet, to match the still picture, waits while out of sight, draws at most 30 pictures a second when only the light changes, and stays ultraviolet under reduced motion. Never make it quicker or add flashes.
- Movement is only between joined triangles, or up to a mirror and back, so nobody can pass through glass or walls.
- Nothing is drawn while nothing changes, off-screen or in a hidden tab. Touch devices draw 30 arches deep instead of 48. Under reduced motion steps are immediate.
- `src/scripts/mirror-maze/`: `interaction.js`, `viewer.js` (WebGL 2, no libraries), `shaders.js`, `room.js` (layout, reflections, mesh). Loading and closing come from the shared `viewer3d/` parts below.
- `tests/mirror-maze-viewer.test.ts` checks the files, the reflections, the layout, the limits of movement and the page.

## Illusion figures (grouped pages)

One figure per attraction, inside its own section of the grouped page, under its text (owner, 27 and 29 Dec 2026). They are built and approved one at a time: Ames Room (approved); Beuchet Chair (approved); Tilt Room (approved); Face Swap Illusion (approved); Clone Room (approved); Kaleidoscope (approved); Head on a Platter (approved). `src/config/illusion-figures.ts` lists which attractions have one and its words; `IllusionViewer.astro` shows a still picture, and the model loads when a visitor presses "Explore in 3D".

- **Ames Room is a true Ames room.** `ames-geometry.js` moves every point of a plain box along its own line of sight from the viewpoint, so the slanted room looks square from there. Both people are the same size and nothing is scaled; only distance differs. Never scale a person to exaggerate the effect (a test checks this).
- It opens at the viewpoint and must match the still picture. "Swap places" walks the two people across; "See the real room" pulls back outside, with the lines of sight and the room the eye believes in. Turning is possible only out there.
- **Beuchet Chair is two separate parts** (`beuchet-geometry.js`): the legs, rails and one post near; the seat and back farther away and larger, on the same lines of sight. Both people are drawn at one size; the standing one is nearer the viewer, as in the company's photograph. "Step to the side" (or dragging sideways at the viewpoint) moves the eye off the spot, and it always returns; "See how it works" shows the arrangement from outside.
- **Tilt Room is one rigid tilted box** (`tilt-geometry.js`, written in the room's own frame, where everything is square). The guest stands truly upright, balanced over the feet. At the viewpoint the camera is held square to the room, as in the company's photograph, so the room looks level and the guest seems to lean. "Level the view" turns only the camera, and it always returns; dragging sideways steps aside; "See the whole room" shows the box resting on its slant. Never tilt the guest or bend the room to exaggerate the effect (a test checks this), and show nothing rolling uphill (Q-TR2). The wall's print repeats once per panel, as in the photograph; the plain block under the room only shows that it is raised, not how it is built.
- **Face Swap shows a true reflection** (`face-swap-geometry.js`): level mirror strips stand in one plane with a guest on each side, equally far from it, so the near guest's image falls exactly where the far guest stands. The strips are marked, the whole scene is drawn again mirrored in their plane inside them, and the gaps show what stands behind. Never paint, cut or place a face to match (a test checks this). Dragging moves the near guest sideways and the match returns; "Take a step back" / "Step in again" also works outside. Outside, the camera fits the arrangement between the message and the buttons, and each label looks for a clear place, never on a face. How the real mirrors are arranged is still open (Q-FS1): the stand is plain and nothing is said about it.
- **Clone Room's reflections are the room itself** (`clone-geometry.js`): one guest, one piece of table and two light tubes stand between two mirrors that meet in a corner. The scene is drawn once and again in six folded copies, one for every mirror a line of sight meets (three at most), and each point is kept only where that line really crosses those mirrors inside their edges (`visible`; a test follows rays off the two mirrors and compares). Never add or paint a figure to fill the circle. "Turn the guest" turns the one guest; dragging sideways moves them, and they always return; "See how it works" shows the arrangement from outside. The angle between the mirrors is our reading of the photograph, not a confirmed fact: never state it, or a number of copies, in visitor copy.
- **Kaleidoscope's reflections are the scene itself** (`kaleidoscope-geometry.js`): one guest looks into an open tube of three equal mirrors. The scene is drawn once and again folded over the sides of the triangle, one copy for every triangle a line of sight can reach, and each point is kept only where that line leaves the tube through that copy's own triangle (`visible`; a test follows rays off the three mirrors and compares). Only the copies in the picture are drawn (`wanted`); reflections of three mirrors or more use a lighter mesh of the same guest. Never add or paint a face. "Move the guest" and dragging move the one guest, who always returns; "See how it works" shows the tube from outside, without the coloured light. Three equal mirrors are our reading of the photograph, not a confirmed fact: never state an angle, a size or a number of reflections in visitor copy.
- **Head on a Platter hides the guest with mirrors only** (`platter-geometry.js`): one guest kneels under the table and two upright mirrors, square to each other, stand between its legs. The scene is drawn once and again as each mirror shows it, and each point is kept only where the line of sight really passes that mirror (`visible`; tests follow rays off the two mirrors and confirm that no part of the body shows from any opening view). Never clip, hide or paint the body away. "See how it works" turns the mirrors to clear glass; dragging at the viewpoint looks from either side. The printed walls are our own drawing in the photograph's style, made in the browser (`platter-print.js`). Never use the phrase withheld under Q-HP1 in visitor words.
- A figure with `steps: true` keeps both buttons in every view; on phones they stand in a bar under the picture.
- `src/scripts/illusions/`: `interaction.js` (all figures), `kit.js` (WebGL 2 parts and the people, shared by all figures), `ames-geometry.js`, `ames-room.js`, `beuchet-geometry.js`, `beuchet-chair.js`, `tilt-geometry.js`, `tilt-room.js`, `face-swap-geometry.js`, `face-swap.js`, `clone-geometry.js`, `clone-room.js`, `kaleidoscope-geometry.js`, `kaleidoscope.js`, `platter-geometry.js`, `platter-print.js`, `head-on-a-platter.js`. Closing and memory come from `viewer3d/session.js`.
- Nothing is drawn at rest, off-screen or in a hidden tab. Under reduced motion the swap and the view change are immediate.
- `tests/ames-room-viewer.test.ts` checks the geometry, the equal heights, the walk, the files and the words; `tests/beuchet-chair-viewer.test.ts` and `tests/tilt-room-viewer.test.ts` check the same for the chair and the tilted room.

## Two-stage 3D delivery (shared)

`src/scripts/viewer3d/` holds loading and memory handling for any attraction viewer. It knows nothing about a particular attraction. Haunted House uses it; Motion Theatre and Jungle Safari keep their own code.

- `model.js`: loads the packed light model, or the fallback GLB. `unpack.js` rebuilds the pack.
- `detail.js`: the second stage. At most three downloads at once and one automatic retry; a download that stands still for 15 seconds counts as failed. A large picture goes to the graphics card in strips, one a frame, so the camera does not stutter. The chosen scene and the one before it stay in memory; others fade out and are released. A failure keeps the light picture and reports `failed`, and `retry()` asks again without the browser's stored copy.
- `session.js`: one open model on a page at a time. It closes when the visitor leaves the page, or after 90 seconds scrolled away or in a hidden tab. Closing releases the graphics memory; the files stay in the browser's cache, so opening again needs no download.
- `tests/viewer3d-detail.test.ts` checks this without a browser.

For another attraction: build a light pack whose shapes and picture layout match the sharp files exactly (otherwise the change is visible), put the sharp pictures in a `detail/` folder, list the parts of each scene in that attraction's `scenes.js`, and give its viewer `loadModel`, `createDetail` and `beginSession`. `HauntedViewer.astro` is the example, including the message and the "Try again" button.

## Hero scene

`HeroScene.astro` places the approved Motion Theatre artwork (one transparent picture, `src/assets/hero/`) in the hero. From 1024 px it is absolutely positioned on the right, in front of the curve; it does not affect the panel's height. Below 1280 px it keeps to the bottom so the audience stays clear of the tagline; from 1280 px it is vertically centred. Below 1024 px a separate mobile picture is stacked under the button.

With a mouse, `motion.ts` turns the whole picture as **one rigid plane** (at most 2.6° left/right, 1.8° up/down, 6 px of drift) and eases it back to rest when the pointer leaves. The pivot is the audience (`transform-origin: 20% 74%`), so the screen and T-Rex travel furthest without being separated. Never transform people, seats, screen or dinosaur individually. It does not run on touch, below 1024 px or under reduced motion, and the text is never transformed.

## Homepage interactions

Owner, 2 Jan 2027. `src/scripts/home-motion.ts` runs on Home only, without a library.

- **Category rows** (`components/home/CategoryRows.astro`): the row under a mouse, or focused by keyboard, lifts as one sheet and tilts up to 3.4°. The `li` never moves, so nothing shifts and the ring, hairline and hit area stay put; only `.face` inside it is transformed. Never transform the `h3`: it would shrink the link's full-row hit area. A family without a page does not react. Below 640 px and on touch the rows are plain and tint when pressed.
- **The room drawing** (`ProjectJourney.astro`, `RoomDrawing.astro`): one timeline (owner, 2 Jan 2027, replacing hover and scroll states). Time is a single number, 0 (bare grid) to 6 (finished room), one unit per stage; every part of the drawing and the three phase rules are functions of it (`score` in the script), so they cannot fall out of step. It plays once, about 8 seconds, when 45% of the drawing is on screen, and waits while it is out of view. The round button beside the caption pauses and resumes it, and afterwards replays it from the beginning (the drawing clears first); it is not there without script or under reduced motion. There is one clock, so nothing can overlap. It does not scrub with the scroll and the mouse has no part in it. Pressing a stage name travels to that stage through everything between; out of sight, the room goes back to finished. On phones the drawing stays under the header while the names pass. With any number of stages other than six, the finished room and a plain list show.
- To change the choreography, edit `score`: each part's keys must have settled at whole numbers, because those are the moments a visitor can stop at.
- The markup is the finished state. Without script nothing is hidden and the stage names are text (the script turns them into buttons). Under reduced motion the rows change light and colour only, and the drawing starts finished.
- Links to `#how-we-work` and `#engineering` appear only when the Turnkey page has those sections (same conditions in `src/pages/index.astro`).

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
