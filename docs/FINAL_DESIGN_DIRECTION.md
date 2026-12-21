# Final design direction — proposal for review

**Status:** proposal only. Nothing in this document is implemented. No page, component, CSS, token, content, image mapping or asset has been changed, and no artwork has been produced. Researched 19 December 2026.

**Central principle:** *engineering precision expressed through premium visual design.* The site should look measured: every edge lands on a column line, every comparable image has the same proportion, and every gap comes from one spacing scale. Mega Fun's brand colours, logo, track ribbon and swirl stay, and are used sparingly.

---

## 1. Design skills used and how they shaped this proposal

Installed in `.claude/skills/` (details and safety review: `docs/DESIGN_SKILLS_RESEARCH.md`).

| Skill | What it contributed here |
|---|---|
| Anthropic `frontend-design` | Ground the look in the subject (venues, theatres, mirrors, fabrication), not generic "tech". Spend boldness in one place (here: the line artwork). Its list of generated-design clichés was used as a check: tracked-out uppercase eyebrows above every heading, "01 / 02 / 03" numbering on content that isn't a sequence, monospace as a "technical" costume, a single gradient-accented word in a headline, identical rounded-card grids. The current site uses several of these; §4 says which to keep and why. |
| Impeccable (`layout`, `typeset`, `craft-floor`, `quieter`) | The layout method in §5: name the reading path, group by proximity before adding containers, make rhythm from deliberate tight/generous contrast, use a documented spacing scale on a 4-unit base. The typography checks: 45–75 character measure, clear steps between roles, tabular numerals. The "refinement preserves" rule: keep the identity, change the structure. |
| Vercel `web-design-guidelines` | Not a design source; reserved for the implementation review (§14, step 9): focus states, headings, `scroll-margin-top`, image dimensions, reduced motion. |

Both design skills say an explicit brief overrides their taste. Where your brief pins something (keep the logo, colours, ribbon, swirl, hero headline), this proposal follows the brief.

---

## 2. Reference analysis

### What I could inspect

| Site | Desktop (1440 px) | Mobile (375 px) | Pages opened | Interactions tried |
|---|---|---|---|---|
| Structure Consulting Engineers | Yes | Projects page | Home, Projects (grid and list views), project page *Interloop*, sector page *Public Art*, 404 | Grid/list toggle; *Public Art* filter (selection state changed; I did not confirm the result set re-rendered) |
| DC Carpentry & Construction (dcspaces.co.uk) | Yes | Home | Home, Our projects, project *1950s house to five-bedroom family home*, service page *Extensions* | Cookie banner: chose "Essential only". Did not open the stage accordions |
| Terminal Industries | Yes | Home (hero only) | Home | Opened the *Markets* menu. Did not open inner pages |
| Kortrijk Xpo | Yes | Home | Home, *Spaces*, *History* | None beyond scrolling |

`structureengineering.com.au/about/` returned 404; I did not search for the correct About URL. Your screenshot (the axonometric house drawing next to the "Our difference lies in how we think…" text) is the homepage section that opens with "Do it once. Do it right."

### 2.1 Structure Consulting Engineers

URLs: https://structureengineering.com.au/ · https://structureengineering.com.au/structural-engineering-projects/ · https://structureengineering.com.au/project/interloop/ · https://structureengineering.com.au/sectors/public-art-structural-engineers/

**Projects page, measured at 1440 × 900:**

- **Page margin:** 94 px left (≈6.5 vw). The filter label starts at x = 94; the intro paragraph block starts at x = 620 and is 710 px wide. So the page has a strong left edge and a second, internal edge about 43% across.
- **Header row:** a giant "Projects" (98 px, weight 400, on a white plate) sits left; a two-paragraph intro (19.2 px / 25 px leading, ≈70 characters a line) sits right. The two blocks align on their top edges.
- **Body:** a narrow **filter rail** on the left (*Filter by: All · Public art · Residential · Commercial*, small mono caps, light grey label, active item boxed) and the **catalogue** to its right. A grid/list toggle sits at the top of the catalogue column.
- **Grid:** 2 columns, each image **458 × 343 px (exactly 4:3)**, a **16 px gutter**, and a **row pitch of about 516 px** (image + title + space). Every image in the grid is the same ratio. 46 projects, flat list.
- **Tile anatomy:** photograph; a small sector tag over the image's top-left corner (*Commercial*); the project name below in 20 px regular. Nothing else: no description, no date, no button.
- **List view:** a table with three columns, *Projects · Client · Year*, hairline row dividers, name in medium weight, year right-aligned. Same page, same filter rail. This is the strongest idea on the page for a catalogue: one data set, two densities.
- **Visual order comes from:** one image ratio, one title style, one gutter, one left edge, and no decoration inside tiles.
- **Mobile:** header collapses to two large buttons (*Menu*, *Projects*); the filter becomes a horizontal scroller under the intro; tiles become full-width single column, with the image crop taller than desktop.

**Project page (Interloop):** full-bleed photo hero with the project name on a white plate and a sector tag; below, a **left metadata column** (Location, Date, Client, Artist, Architect, Photographer: small grey label above a value) and a **right reading column** (a large lead sentence, then body text in two columns). Then a sequence of large numbered photographs (01–07). The metadata column is what makes it feel like an engineering record.

**Homepage composition:** full-bleed photo hero with a 3-line headline bottom-left and, at the bottom, *See our work* sector filters plus three "latest work" tiles. Then a large statement paragraph whose text colour fills from grey to black as you scroll. Then *Creativity / Practicality* columns. Then a full-bleed photo with a large headline and mono body copy. Then the section from your screenshot: **the axonometric line drawing occupies roughly the left third (x 94–572 at 1440, image 478 × 316), and the heading "Do it once. Do it right." with its text starts at x = 889**, leaving a deliberate empty column between them. The drawing is a raster image (2560 × 1693 source), drawn in thin grey lines with contour lines for the site; it has no labels or dimensions.

**Sector page:** photo hero with the headline on white plates; then a two-column text intro; then a headline left with a stacked list right of *Design sensitivity · Constructability · Sustainability · Collaboration*, each a black label chip and one mono sentence, separated by hairlines.

**Borrow:** the filter rail plus a single-ratio grid; grid/list views of the same catalogue; the metadata column on detail pages; line artwork beside text, with an empty column between. **Don't borrow:** the white text plates over photos, or monospace body copy (the skills flag mono as a costume; Mega Fun's engineering cue should come from structure and drawings instead).

### 2.2 DC Carpentry & Construction (dcspaces.co.uk)

URLs: https://dcspaces.co.uk/ · https://dcspaces.co.uk/our-projects/ · https://dcspaces.co.uk/our-projects/1950s-house-to-five-bedroom-family-home/ · https://dcspaces.co.uk/our-services/extensions/

The site appears to have been rebuilt since its Awwwards entry: it now uses a warm cream page (`rgb(244 241 233)`), Satoshi 56 px bold headings, rounded image heroes and rounded cards.

**Content composition (the reason it is on this list):**

- **The section head is always the same two-part unit:** a small label, then a heading on the left (≈5 of 12 columns), and a short paragraph on the right, top-aligned with the heading. Examples: "See the whole build, not just the finish" with its explanation; "Why choose us?" with its explanation. Every section starts the same way, so the page reads as one system even when the content below changes shape.
- **Content below the head changes form with the content:** services as a 3-column card grid with check-lists; a value argument as text left plus stacked figure cards right; projects as three cards; reasons as four small tiles plus two wide tiles.
- **Project page is the best page:** photo hero with breadcrumb and summary → a before/after pair of equal photos → **"The job in short"**, a two-column definition table (*Before, After, The job, Inside, Outside*) on the left with a CTA panel on the right → narrative paragraphs → **"The build, stage by stage"**: six numbered stages (*01 The house as we found it … 06 The finished house*), each an accordion with a photo count, loading photos only when opened → a closing "next" section.
- **Service page:** an 8/4 split: long-form content in 8 columns, a sticky "Talk it through first" panel (phone, WhatsApp) in 4.
- **Handling different content lengths:** long text goes in the 8-column reading column beside a sticky aside; short items go in grids; a long list (the build stages) is collapsed into accordion rows of equal height.
- **Mobile:** single column; the heading/paragraph pair stacks; cards become a horizontal swipe row.

**Borrow:** the section-head unit (heading left, explanation right, shared top edge); the "in short" definition table; stage-by-stage presentation where stages really are a sequence; the 8/4 reading-column-plus-sticky-aside for long pages. **Don't borrow:** the cream background (the `frontend-design` skill names `#F4F1EA`-style cream as a generated-design default), rounded-card-everything, or the many chip tags.

### 2.3 Terminal Industries

URL: https://terminal-industries.com/

- **Hero:** a full-viewport, cinematic photograph (a lorry at dusk, truck at right, a strong horizon) with **no headline on the first screen**; just a floating, centred, rounded glass nav bar and "Scroll to explore". The text arrives on scroll over a darker, technical overlay ("AI-native technology that turns the space between your gate and your dock… into one connected, automated system").
- **Dark to light transition:** the dark hero ends in a dark grid of rounded squares, and the page turns white with a large centred headline ("Powering the yards behind the brands you know"). The transition is a single, clear change of surface, not alternating bands.
- **Customer needs:** a centred two-line headline ("Fix one yard problem today. Expand on your timetable.") then **three equal panels**: a numbered sequence by scale of need (*01 Fast start / 02 Single site & growing / 03 Enterprise network*), each with a title, two sentences, an aerial photo of the same ratio and one button. The numbering is justified because the three are a progression.
- **Complexity without overload:** the platform is introduced as four tabs (*At the gate / In the yard / At the dock / Across operations*), one large panel visible at a time, the next panel peeking in from the right. The *Markets* menu splits audience by *Size, Need, Role, Industry, Facility*.
- **Restraint:** one accent colour (acid green), used only on the primary nav button and small labels.
- **Mobile:** the hero becomes a vertical crop of the same photo; the nav bar collapses to logo + menu.

**Borrow:** one decisive dark-to-light change on the homepage; presenting buyer situations as a short, ordered set; tabs or a single focused panel for a complex topic. **Don't borrow:** the no-headline hero (Mega Fun's hero is settled), the glass nav, or the ROI calculator.

### 2.4 Kortrijk Xpo

URLs: https://kortrijkxpo.com/en · https://kortrijkxpo.com/en/organize/spaces · https://kortrijkxpo.com/en/about-kortrijk-xpo/history

- **Motif:** the "X" from the logo, drawn as an outlined chevron/arrow. Measured: a single red `rgb(210 37 31)`, one family (Urbanist; 80 px bold hero, 34 px semibold section headings, 16/24 body in a very dark red `rgb(80 4 4)` instead of black).
- **How the motif recurs without repeating itself:** outlined X shapes scattered on the red hero; an X *separator* between repetitions of the slogan in a red ticker band; a **chevron-shaped panel** that a photo is cut by (*Are you visiting Kortrijk Xpo soon?*); a **stack of chevron cards** that read as a vertical arrow (*6 halls / Meeting center / Rambla*); a small outlined X sitting on the corner of a photo carousel; a zig-zag border of chevrons framing a team photo; the same chevron as the *History* timeline card. Every use is the same shape at a different scale or role.
- **Layout consistency:** every inner page opens with the same header: breadcrumb, title left (5 columns), paragraph right (6 columns), action buttons under the paragraph. Inner pages are white with red type; only the homepage hero and the *Spaces* header are full red.
- **Technical drawing:** the *Spaces* page shows an **axonometric line drawing of the whole venue**, with every hall outlined and numbered, and red arrows marking entrances, beside an accordion of the halls. It is the closest existing precedent for the venue-plan artwork proposed in §11.
- **Mobile:** red hero with the headline centred, buttons stacked full width; event cards single column.

**Borrow:** one brand device applied at several scales and roles, and nowhere else; one fixed inner-page header; drawings that explain a space. **Don't borrow:** the shape itself, the full red surfaces, or the density of motif on the homepage.

---

## 3. Principles to carry over, by reference

| From | Principle |
|---|---|
| Structure | One image ratio per catalogue. Filter rail + catalogue on one grid. Two views (tiles and list) of the same data. Metadata column on detail pages. Line artwork with an empty column between it and the text. |
| DC Carpentry | Every section opens with the same head unit (heading left, explanation right). "In short" definition tables. Sequences shown as sequences. Long text in an 8-column reading column with a 4-column sticky aside. |
| Terminal | One deliberate dark→light change. Buyer situations as a short ordered set. Complex topics one panel at a time. One accent colour, used only for action. |
| Kortrijk Xpo | One brand device, applied at several scales, in a fixed small number of places. One inner-page header pattern for every page. Drawings that explain a space. |

---

## 4. Proposed Mega Fun visual identity and principles

**Keep:** logo (unaltered, light surfaces; plate on dark); brand blue/violet/magenta; Bricolage Grotesque (display) and Instrument Sans (text); ink/paper palette; the track ribbon and swirl; the refined hero.

**Principles:**

1. **Every edge on a column line.** Headings, paragraphs, images, rules and buttons start and end on the 12-column grid. Nothing is centred unless the whole section is symmetrical (hero excepted).
2. **One ratio per role.** Catalogue tiles share one ratio; detail-page heroes share one ratio; gallery tiles share one ratio (§12).
3. **Structure carries the engineering cue, not costume.** Definition lists, hairline-separated rows, aligned metadata and the line drawings say "engineered". Avoid monospace labels and decorative tick-marks.
4. **Colour is for brand moments and action.** Paper/ink for nearly everything. Deep purple (`brand-deep`) for primary actions. The blue→violet→magenta gradient only on the track ribbon. The three brand hues appear as hairline accents inside the artwork, at most one per drawing.
5. **The track ribbon is the one brand device (the Kortrijk lesson).** It appears in a fixed set of places: the home hero, the 404, and (proposed) as the construction line in the turnkey drawing. Nowhere else.
6. **Numbers only where order is real.** Keep numbering for the six delivery stages and for the stages inside a case study. Remove the indexed eyebrows ("01 — What we create") from other sections; both design skills identify them as a default, and they imply a sequence that isn't there.
7. **Two surfaces, one change.** Paper for content; ink "stage" panels only for the hero and one engineering section, so the dark→light change means something (Terminal).
8. **No invented facts** (unchanged project rule). Metadata appears only when the record has a verified value; empty fields are omitted, never shown as "—".

**Existing rules this proposal would change (owner decision needed):**

- **Indexed eyebrows** (`DESIGN_SYSTEM.md`: "Each section opens with an indexed eyebrow"): proposal is to drop them except in sequences, and use the section-head unit in §5 instead.
- **`.mf-glow` animated card border** (`CLAUDE.md` allows it on attraction cards): proposal is to retire it from catalogue tiles; the animated border works against the quiet catalogue. A static hairline under the title on hover would remain.
- **Gradient word "thrill."** in the hero: the skills flag single-word gradient accents, but the brief pins the hero, so it stays. Noted only for awareness.

---

## 5. Grid, spacing, alignment and typography

### Grid

- **Container:** keep `.wrap` (max 1360 px; side padding 20 / 32 / 48 px at <640 / ≥640 / ≥1024). At 1440 px that gives a 1264 px content width.
- **Columns:** 12 at ≥1024 px, 8 at 640–1023 px, 4 below 640 px.
- **Gutter:** 24 px at ≥1024, 20 px at 640–1023, 16 px below. (Structure uses 16 px; 24 px suits our larger type.)
- **At 1440 px:** one column = 83.3 px; 3 columns = 298 px; 5 columns = 513 px; 6 columns = 620 px; 9 columns = 942 px.
- **Two named internal edges** used by every page:
  - **Edge A**, column 1 (the left content edge).
  - **Edge B**, column 7 (half-way). Section heads, the artwork/text pairs and detail-page reading columns start their second block here.
  - Pages may also use column 4 (the catalogue edge after a 3-column rail), but no other starting columns.

### Spacing scale (4 px base)

| Token | px | Used for |
|---|---|---|
| `space-1…4` | 4, 8, 12, 16 | Inside components (label → value, icon → text) |
| `space-6` | 24 | Gutter; between tiles; title → meta |
| `space-8` | 32 | Paragraph groups; heading → paragraph inside a block |
| `space-14` | 56 | Section head → section content (desktop); 40 on mobile |
| `space-32` | 128 | Section → section (desktop); 80 on mobile |

Rule: space above a heading is always larger than below it; tight inside groups, generous between them. Replace today's mixed `py-20 / py-24 / lg:py-28 / lg:py-36` with one section token.

### The section-head unit (from DC Carpentry, aligned to our grid)

```
col 1 ─────────── col 5   col 7 ──────────── col 12
H2 heading (t-h2)         Explanation, 1–3 sentences,
                          t-lead, max 52ch, top edge
                          aligned to the heading's cap height
───────────────────── 56 px ─────────────────────────
section content
```

On mobile the explanation stacks under the heading, 16 px below.

### Typography

Keep both families. Tighten the roles to five, each clearly different:

| Role | Spec | Notes |
|---|---|---|
| Display | Bricolage, `.t-hero` / `.t-display` as today | Hero and page titles only |
| Heading | Bricolage, `.t-h2` (≤52 px), weight 640 | One per section |
| Subheading | Bricolage, `.t-h3` (≤28 px) | Tile titles use 20 px weight 600 instead (Structure's 20 px title is the right size for tiles) |
| Body / lead | Instrument Sans 17 / 1.6; lead ≤22 / 1.5 | Measure 60–70 characters; long-form max 68ch |
| Meta label | Instrument Sans 13 px, weight 560, sentence case, `muted`, tabular numerals | Replaces the 12.5 px uppercase tracked eyebrow. Used for definition-list labels, filter labels, category on tiles |

Uppercase is kept only for the logo and for one small use in the header (none proposed).

---

## 6. Homepage composition

Home introduces the company and previews; it reproduces no inner-page descriptions (project rule).

| # | Section | Composition (desktop) | Content source |
|---|---|---|---|
| 1 | **Hero** (ink stage) | As refined: headline cols 1–10, tagline, single "Discuss a Project"; ribbon and swirl right. | Unchanged |
| 2 | **Company** `#company` (paper) | **Artwork A (venue plan)** cols 1–5, vertically centred; cols 6 empty; statement cols 7–12: a lead sentence in `t-h3`, then the owner's About paragraphs. This is the Structure "Do it once" composition. | `homepage.ts` about |
| 3 | **Attractions** (paper) | Section-head unit. Then five **category rows** full width, hairline-separated: category name (`t-h3`) cols 1–5; one-line summary cols 7–10; count ("10 attractions") and arrow cols 11–12, right-aligned. When approved photos exist, a strip of up to three 1:1 thumbnails replaces the summary in cols 7–12. No hover fan-out. | Categories + counts from the resolver |
| 4 | **Venues** (only when published) | Section-head unit, then three equal 4-column text blocks (name + one line). | Venue records |
| 5 | **Engineering** (ink stage, the one dark section after the hero) | **Artwork B (theatre section)** drawn in `on-dark` lines, cols 1–6; heading + paragraph + the disciplines as a two-column definition list, cols 7–12. | `homepage.ts` engineering + capabilities |
| 6 | **Turnkey** (paper) | Section-head unit; the six delivery stages as one horizontal rail with numbered nodes (a real sequence), names only; one link to Turnkey & Engineering. | Delivery-stage capabilities |
| 7 | **Updates** (only when published) | Section-head unit; up to three updates in 4-column tiles, 3:2 images. | Updates |
| 8 | **Closing** | Heading cols 1–6, CTA cols 7–12 aligned to the heading's baseline. | `homepage.ts` closing |

Surface sequence: ink → paper → paper → (paper) → ink → paper → paper → paper. One dark interruption, as at Terminal.

---

## 7. Attractions index composition

Inspired by https://structureengineering.com.au/structural-engineering-projects/, adapted to 17 attractions in 5 categories.

```
cols 1──────3   4──────────────────────────────────────12
PAGE HEADER: title "Attractions" (t-display) cols 1–6;
             intro paragraph cols 7–12, top-aligned; Artwork C sits
             under the intro, cols 7–12, at 40% width (see §11)
──────────────────────────────── 56 px
FILTER RAIL          VIEW: [Tiles] [List]                17 attractions
(sticky)             ┌──────┐ ┌──────┐ ┌──────┐
All            17    │ 1:1  │ │ 1:1  │ │ 1:1  │   3 tiles per row,
Immersive       1    └──────┘ └──────┘ └──────┘   each 2 cols of 9
theatres             Name 20/600            ...    (298 px at 1440)
Virtual reality 3    Category · meta 13 px
Illusion       10
Themed indoor   2
Interactive     1
```

- **Rail (cols 1–3):** meta label "Category", then the five categories in resolver order with counts, right-aligned in tabular numerals. Without JS the rail items are anchor links to the category pages (`/attractions/category/{slug}/`); with JS they filter in place and update the URL hash. The rail sticks below the header.
- **Catalogue (cols 4–12):** a flat list in category order (Structure's model). A flat list avoids the ragged rows that grouped sections would produce with group sizes of 1, 1, 2, 3 and 10. The last row is left-aligned and never stretched.
- **Tile:** image at **1:1** (the owner's photo library is square, see §12); 16 px below, the name (20 px, weight 600); 4 px below, one meta line: the category name, plus the variants count if the record has variants (e.g. "Immersive theatre · 4 formats"). No summary, tag chip, button or glow. The whole tile is one link; hover darkens the image 6% and underlines the name.
- **List view:** a table across cols 4–12 with columns *Attraction · Category · Formats · Suitable venues*, hairline rows, 56 px row height. "Formats" and "Venues" columns appear only if at least one published record has values (today `suitableVenues` is empty everywhere, so that column would be hidden).
- **Density:** 3 tiles at ≥1280 px, 2 at 768–1279 px, 1 below 768 px (single column with a 4:5 crop is *not* proposed; mobile keeps 1:1).
- **Empty and preview states:** unchanged rules (deliberate empty state; draft flags in preview).
- **Mobile:** the rail becomes a horizontal scrolling row of filter buttons under the intro (as at Structure), and the view toggle sits right of it.

Category pages (`/attractions/category/{slug}/`) reuse the same catalogue with the rail showing the current category selected, plus the category description as the intro.

---

## 8. Individual attraction page structure

One template for all 17, modelled on the Structure project page and DC's "job in short".

```
1 HEADER (paper)
  breadcrumb (Attractions / Category)                     
  cols 1–6: name (t-display), summary (t-lead)    cols 7–12: lead photo, 1:1,
  primary action "Enquire about {name}"                     thumbnails row below
2 IN SHORT (paper, hairline top)
  cols 1–4: META COLUMN                   cols 5–12 (reading column, 8 cols):
   Category        Immersive theatres      "What guests experience" (t-h2)
   Formats         5D · 6D · 7D · 9D       experience paragraphs, 68ch max
   Suitable venues (only if verified)
   Delivery        (only if verified)
3 FEATURES (paper)
  Section-head unit; features as a two-column definition-style list with
  hairlines (not cards, no icons)
4 SPECIFICATIONS (only when records have them)
  Definition table, label cols 1–4, value cols 5–12
5 INSTALLED AT (only when projects exist)
6 RELATED (only when `related` is populated)
  three catalogue tiles, same tile as the index
7 ENQUIRY CLOSE
```

- **Photography:** the lead photo keeps its real proportion inside a 1:1 frame using `object-fit: contain` on an ink mat when the source is not square, rather than forcing a crop (your brief: "do not force images into unsuitable crops").
- **Meta column:** shows only fields with verified values; today that means Category and Formats/Variants (where present). It sticks on desktop as the reading column scrolls.
- **Consistency:** every attraction page has sections 1, 2 and 7; sections 3–6 appear only when the record has content. So a sparse record stays short instead of showing empty boxes.

---

## 9. Turnkey & Engineering page structure

| # | Section | Composition |
|---|---|---|
| 1 | **Page header** | Inner-page header pattern (title cols 1–6, intro cols 7–12). **Artwork D (ride path)** full width beneath, in place of the current Ribbon graphic in the header. |
| 2 | **How a project runs** | Section-head unit; six stages as a vertical list of equal rows: number (cols 1), stage name (cols 2–5), description (cols 7–12). Numbering justified: it is a sequence. Hairline between rows. |
| 3 | **Technical capabilities** (ink stage) | Section-head unit in `on-dark`; capabilities as a two-column definition list. |
| 4 | **Where it's made** | **Artwork E (FRP mould)** cols 1–5; facility text cols 7–12. When approved facility photographs exist they replace the drawing here, and the drawing moves to the empty state. |
| 5 | **Credentials** `#credentials` | Only when ≥2 current (unchanged rule); a definition table. |
| 6 | **Case studies** | Only when published; catalogue tiles at 3:2. |

---

## 10. Updates and Contact

**Updates (`/updates/`):** inner-page header; updates as a list, not cards: date (tabular, meta role) cols 1–2, title (`t-h3`) cols 3–8, 3:2 thumbnail cols 10–12, hairline-separated rows. `#gallery` keeps the existing `Gallery` component, with every slide at one ratio (1:1, matching the library) and a section-head unit above it.

**Update detail:** reading column cols 3–10 (centred, 68ch), meta row above the title (date, related attraction).

**Contact:** keep the owner-approved two-section structure (`#enquiry`, `#office`). Changes are alignment only: the informational column becomes cols 1–5 and the enquiry card cols 7–12, so the card's left edge lands on Edge B like every other two-part section; `#office` becomes map cols 1–8 and address/hours as a definition list cols 9–12.

---

## 11. Original engineering artwork: five concepts

### Shared drawing standard (what makes them a collection)

- **Projection:** true isometric (30°/30°) for all five, same eye level, so they can sit on different pages and still read as one set.
- **Line weights, three only** (at 1× display size): 1.0 px object outlines, 0.6 px detail, 0.4 px hatching/contours. `vector-effect: non-scaling-stroke` so the lines stay hair-thin at every size.
- **Colour:** `ink-900` at 70% on paper (or `on-dark` at 60% on the ink stage). **One accent stroke per drawing**, in a single brand hue, used for the one element that tells the story (the visitor path, the light path, the ride line). The full three-colour gradient appears only in Artwork D, where the line *is* the track ribbon.
- **Hidden lines:** dashed 0.4 px (3/3). No fills except a 4% ink tint on cut sections.
- **No text, numbers or dimension values inside drawings.** No specifications, part names or mechanisms that Mega Fun has not confirmed. Everything drawn is either visible in the owner's photos or is plain geometry.
- **Canvas:** 3:2, generous empty margin (≥12% each side); the drawing never touches the frame.
- **Format:** hand-authored SVG, under ~40 KB each, `aria-hidden="true"` with the adjacent text carrying meaning; no animation (a one-time stroke draw-in on first view is possible later, only if motion is approved, and never under reduced motion).

### A. Venue plan

- **Subject:** an isometric shell of an indoor entertainment hall, roof removed, with four attraction footprints inside: a stepped-seat theatre box, a hexagonal mirror chamber, a maze grid, and a row of two egg-shaped VR seats. Every one matches an attraction Mega Fun sells (motion theatre, infinite hexagon, mirror maze, 9D VR egg).
- **Accent:** a single violet dashed line traces the visitor route from the entrance through each attraction. This tells the turnkey story (planned as a whole venue) without words.
- **Composition:** hall occupies the left 70% of the canvas, rotated so the entrance is at the lower left; the route exits off the right edge, into the text column.
- **Placement:** Home `#company`, cols 1–5, beside the company statement (the Structure composition).
- **Honesty check:** no venue is named; no layout is presented as a real project.

### B. Theatre section

- **Subject:** an isometric cut-away of a small theatre: tiered rows of motion seats (drawn as simple seat blocks on a plain base box), the screen plane, and the projection cone as hidden lines from a projector box at the rear.
- **Accent:** the projection cone's two edge lines in blue.
- **Not drawn:** actuators, legs or any motion mechanism (not confirmed).
- **Composition:** seating occupies the lower left, the screen plane the upper right; a strong diagonal.
- **Placement:** Home Engineering section (ink stage), cols 1–6, drawn in `on-dark` lines.

### C. Mirror geometry

- **Subject:** plan and isometric of a hexagonal mirrored chamber side by side: on the left, the plan with three reflection rays bouncing between the walls; on the right, the chamber in isometric with the receding reflected hexagons drawn as successively finer lines.
- **Accent:** the reflection rays in magenta.
- **Why:** it explains the illusion category through pure geometry; nothing to invent.
- **Composition:** two drawings sharing one baseline, the plan slightly smaller.
- **Placement:** Attractions index header, under the intro, cols 7–12 (about 40% of the header's height).

### D. Ride path

- **Subject:** the track ribbon redrawn as a construction drawing: the ribbon's curve in plan, with its construction circles and tangent lines visible as fine lines, resolving into the logo swirl at the right end.
- **Accent:** the ribbon line itself in the brand gradient (the only drawing that uses all three hues, because it *is* the brand device).
- **Composition:** a long horizontal 4:1 band spanning the full container width.
- **Placement:** Turnkey & Engineering page header, under the title row, in place of the current Ribbon graphic.
- **Note:** this is the one place the motif is reinterpreted; the home hero keeps the existing animated ribbon.

### E. FRP mould

- **Subject:** an exploded isometric of a two-part mould opening vertically, with a moulded themed panel (an abstract rock-face panel) between the halves, and alignment dowels drawn as short hidden-line cylinders.
- **Accent:** the panel's outline in violet.
- **Grounding:** based on the confirmed capability "FRP moulding for attraction components, themed structures and decorative elements". No process steps, materials or sizes are shown.
- **Composition:** vertical stack, centred on the canvas.
- **Placement:** Turnkey "Where it's made", cols 1–5.

### Considered and rejected

A **motion-system** drawing (seat on a motion envelope) was considered; it would imply a mechanism Mega Fun has not described, so it was dropped. A **VR pod** detail was folded into Artwork A instead of standing alone.

### Placement summary

| Artwork | Page | Section | Columns |
|---|---|---|---|
| A Venue plan | Home | Company | 1–5 |
| B Theatre section | Home | Engineering (dark) | 1–6 |
| C Mirror geometry | Attractions | Header | 7–12 |
| D Ride path | Turnkey & Engineering | Header | full width |
| E FRP mould | Turnkey & Engineering | Where it's made | 1–5 |

No artwork repeats, and no page has more than two.

---

## 12. Image treatment and photography

**What the library actually contains** (`media/gallery/`, 22 files, all square 1080 or 1200 px):

- Files named `*_with_bgc` are **landscape or portrait photos letterboxed onto a square by a blurred, enlarged copy of themselves** (seen clearly in `1-9d_with_bgc`, `5d_with_bgc`, `1-egg_with_bgc`). The others are true squares or transparent PNGs.
- The photos are mostly low-light interiors with saturated light (pink and green mirror tunnels, the jungle tiger, the 5D theatre signage) and some venue branding inside the frame (e.g. "Xtreem 5D Theater").
- None of the media records is `rights: approved` yet, so production currently shows placeholders.

**Recommendations:**

1. **Ask for the unpadded originals** of every `*_with_bgc` image. The blurred padding should never be shown inside a precise grid; a crop of a padded file still shows blur bands.
2. **Catalogue and gallery ratio: 1:1**, because that is what the library supports. If landscape originals arrive for most attractions, switch the catalogue to **4:3** (Structure's ratio) all at once, never per tile.
3. **Detail-page lead photo:** 1:1 frame with `object-fit: contain` on an `ink-900` mat for non-square sources, so no attraction is cropped to fit.
4. **Do not desaturate or tint** the photos to match the palette; the colour of the light is the product. Do not add overlays or gradients on catalogue tiles.
5. **Venue branding** visible in photos (third-party theatre names) should be reviewed by the owner before approval.
6. **Shot list for the next photo session**, in priority order: each attraction in daylight or full working light, wide, from eye level, 4:3 landscape, no people or with consenting guests; then the FRP facility and workshop (would replace Artwork E's placeholder role); then installation-in-progress shots for future case studies (DC Carpentry's stage-by-stage model).

---

## 13. Responsive principles

- **Breakpoints:** 375 (check), 640, 768, 1024, 1280, 1440 (design), 1920 (check: content stays at 1360 max; the hero and ink stages may bleed).
- **Grid steps:** 12 → 8 → 4 columns; the section-head unit stacks below 1024; artwork/text pairs stack with the artwork first and capped at 60% of the viewport height.
- **Catalogue:** 3 → 2 → 1 tiles; filter rail → horizontal filter row below 1024.
- **Detail pages:** meta column moves above the reading column below 1024 and becomes a two-column definition list.
- **Artwork below 640 px:** A, B and E stay; C is hidden (the header is already long on mobile); D crops to its right half (the swirl end).
- **Type:** fluid `clamp()` as today; body never below 16 px; tap targets ≥44 px; no horizontal scrolling except the explicit filter row.

---

## 14. Implementation sequence (after approval)

1. **Owner decisions:** approve or amend §4's rule changes (eyebrows, `.mf-glow`), the 1:1 catalogue ratio, and which artworks to commission.
2. **Tokens:** add the spacing scale and section token, the meta-label role, gutters per breakpoint. Update `docs/DESIGN_SYSTEM.md` in the same change.
3. **Primitives:** section-head unit component; definition-list component; catalogue tile; MediaFrame `contain` mode for detail pages.
4. **Attractions index and category pages** (§7), including the no-JS anchor behaviour and list view.
5. **Attraction detail template** (§8).
6. **Homepage** sections 2–8 (§6); hero untouched.
7. **Turnkey, Updates, Contact** (§9–10).
8. **Artwork:** draw A–E as SVG to the shared standard; review as a set on one sheet before placing any.
9. **QA:** Impeccable `critique` and `layout` passes on each page; Vercel `web-design-guidelines` over changed `.astro` files; check at 375 / 768 / 1024 / 1440 / 1920; `npm run verify`; update `docs/CONTENT_REVIEW.md` for any copy change.

Each step lands as its own reviewable change; nothing is committed without your go-ahead.

---

## Revision 1 — proposed, 19 December 2026 (from the second toolkit audit)

Earlier sections above are unchanged. These revisions are proposals for your review; where one would replace an earlier decision, it says so. Sources: `docs/SECOND_DESIGN_TOOLKIT_AUDIT.md` and `docs/ILLUSTRATION_CONCEPT_EXPANSION.md`.

| # | Revises | Proposed change | Why it improves the direction |
|---|---|---|---|
| R1 | §11 (five concepts) | Replace the fixed set of five with the ranked collection in `ILLUSTRATION_CONCEPT_EXPANSION.md`. All five originals stay, re-ranked (venue plan, theatre section, mirror geometry, track-ribbon construction, FRP mould); three new concept families are added: **attraction technical plates** (one per product), **illusion geometry plates** (Ames room, Beuchet chair, mirrors) and **motion-seat degrees of freedom**. | The originals were page decorations; the new families explain the actual products, where most visitors land, and are grounded in photographs, records or standard optics. |
| R2 | §8 (attraction page), §7 (catalogue) | Each attraction page shows its technical plate beside the photograph in the in-short section. **Owner decision:** while a product photograph is pending, its catalogue tile may show the approved plate instead of a grey placeholder. | Gives all 17 products a consistent visual and removes the "empty" look of unapproved media without inventing anything. |
| R3 | §11 shared standard | Projection fixed as true isometric for plates and orthographic for optics; production method named: geometry-first SVG with the `isometric-drawing` kernel; text never inside drawings; captions as page text. | Makes the collection reproducible and consistent, instead of depending on freehand skill. |
| R4 | §11 motion note, §4 | Animation limited to a one-time draw-in on two drawings (venue plan route, ribbon construction), using GSAP DrawSVG or a CSS dash offset in `motion.ts`; everything else static. | One authored moment rather than scattered effects; matches the motion rules. |
| R5 | §12 | Unpadded originals are being sourced. Decide the catalogue ratio **after** they arrive: if most are landscape, use 4:3 for the whole catalogue (Structure's ratio); if mixed, keep 1:1. Apply to all tiles at once. | Avoids committing to 1:1 only because of the padded files. |
| R6 | §14 step 9 (QA) | Name the tools: Playwright Test screenshots at 375/768/1024/1440/1920 in Chromium, Firefox and WebKit; axe-core in the same tests; Lighthouse and performance traces through the Chrome DevTools MCP (statistics and CrUX off); Impeccable `detect` offline; SVGO for every drawing. | Turns "check alignment and quality" into repeatable checks that catch regressions. |
| R7 | §14 step 8 (artwork) | Order: illusion geometry and ribbon construction first (no inputs needed; they prove the line language), then the venue plan, then a pilot of three product plates (motion theatre, 9D VR egg, infinite tunnel), reviewed together on one contact sheet before the rest. | De-risks the collection early and cheaply. |

---

## Revision 2 — implemented, 19 December 2026

The direction above was implemented, with these deliberate changes. Each follows the owner's instruction of 19 Dec 2026, which takes precedence over earlier proposals in this document.

| # | Earlier decision | What was implemented | Why |
|---|---|---|---|
| I1 | §7, §12: catalogue tiles at one ratio (1:1); lead photos in a 1:1 frame | **No fixed ratio.** Photographs keep their natural proportions in equal-height rows (`PhotoRows`). Alignment comes from shared row heights and grid edges, not from cropping. | Owner: "Do not force a standard image ratio… Consistent alignment does not require identical image cropping." |
| I2 | §7: flat tile grid of all 17 with a filter rail and list view | Grouped catalogue: a sticky group rail (anchor links with counts, marking the group in view), photographed products as tiles, products without photographs as a hairline list. No grid/list toggle. | 11 of 17 products have no photograph. A flat grid would be mostly empty frames, and a toggle adds a control without a purpose at this size. |
| I3 | §4: indexed eyebrows dropped (proposal) | Done: `.meta` sentence-case labels; numbers only on delivery stages. | Proposal confirmed by the owner's "no repetitive section templates" and the design skills. |
| I4 | §4: retire `.mf-glow` from catalogue tiles (proposal) | Done for the catalogue (tiles are plain photographs). `.mf-glow` remains available for `AttractionCard`. | Quiet catalogue. |
| I5 | §10: Updates gallery keeps the 4:3 carousel | Replaced by `GroupedGallery` (by attraction type, natural proportions, lightbox) plus a Film group. `Gallery.astro` is kept, unused. | The carousel's 4:3 frames cropped photographs. |
| I6 | §6: Engineering section with artwork B | Engineering section shows the genuine "motion bases during trials" clip; the theatre drawing is its fallback and appears on Turnkey and the product page. | Real footage is stronger evidence than a drawing. |
| I7 | §6: venue plan in the Company section | Venue plan sits in the Turnkey section; the Company section is text plus a facts row. | The drawing explains turnkey planning, not the company introduction. |
| I8 | Videos only on an external host | Short muted self-hosted clips allowed (`public/media/video/`, resolver-validated, pruned from builds that do not reference them). | The owner asked for the videos to be used; no external host account is set up. |
