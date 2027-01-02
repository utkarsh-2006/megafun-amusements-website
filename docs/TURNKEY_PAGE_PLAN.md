# Turnkey & Engineering — implementation plan (21 Dec 2026)

Scope: `/turnkey-engineering/` only, plus the components and artwork it needs. Home, Attractions, product pages, Updates and Contact are not touched.

## What makes the current page weak

1. **Intro:** the H1 and lead sit in two disconnected halves. Beneath them, a large ribbon construction drawing (brand artwork) fills a grid with empty space and explains nothing about the service.
2. **"How a project runs":** six thin table rows. The descriptions sit in a narrow right column, the left two-thirds of each row is empty, and the numbers and names misalign on mobile.
3. **Installation clip:** it floats under the list with its caption pinned to the opposite edge, unrelated to anything near it.
4. **"Technical capabilities":** every capability record awaits confirmation (C5, C6, Q-HH3). Visitors therefore see a heading beside an empty column. Below it, a drawing and a clip at unrelated widths sit bottom-aligned at random column spans.
5. **Production:** every stage and capability record is `status: review`, so production shows only the header and a boxed "being confirmed" note.
6. **Copy:**
   - The H1 ("One partner from first idea to opening day") and the search description claim full turnkey delivery (C2).
   - The stage lead ("A project can join at any of them") implies Mega Fun can take on every stage (C2).

## Grid and rhythm (every section)

The 12-column `grid-12` inside `.wrap` (1360 px frame), as on every page:

- **Heading block:** columns 1–5. **Explanation:** columns 7–12, top-aligned to the heading's first line (the site's "Edge B").
- **Major visuals:** columns 1–12, inside one sheet with a title strip (the plate pattern used on product pages).
- **Supporting rows** (planning considerations, stages): equal column spans (4 × 3, 6 × 2), so every edge falls on a column line.
- **Section spacing:** the site's `.section` padding, with `after-head` between a section's head and its body.

> **Update, 30 Dec 2026 (owner):** the Spatial Planning drawing below (`venue-concept`, `PlanSheet`, numbered zones and key) is replaced by the venue planning cutaway, shown by `VenueDrawing.astro` with one caption. See docs/MEDIA_GUIDE.md → Venue planning drawing.

## Section order

| | Section | Visual | Content (visitor text only, claim gate applies) |
|---|---|---|---|
| A | **Introduction** | none (type only) | H1 on columns 1–7; a plain lead on columns 8–12 explaining what the page covers: choosing attractions, planning the venue around them, and how a project progresses. The ribbon construction drawing is removed: it was decoration. |
| B | **Spatial Planning** | **1. Venue planning axonometric** (`venue-concept`), full width in a plate, with numbered zone badges and a key | Heading and an explanation of how attraction choice, space, audience and circulation shape a layout. Below the drawing, four considerations on 4 × 3 columns. Caption: a planning concept, not a real project, layout or scale. |
| C | **How We Work** | **2. Project-stage diagram**, drawn as the brand ribbon: one continuous gradient line through six nodes, grouped Plan · Develop · Deliver | The six stage records. Their names and one-line descriptions sit on 6 × 2 columns; on mobile the diagram becomes a vertical line with the stages beside it. The lead is rewritten so it does not claim that every stage is in-house (C2). |
| D | **Engineering & Manufacturing** | **3. Real footage** instead of a third drawing: motion seats under trial, and a tiered theatre running before opening | One ink band. The capability records (disciplines, FRP, PLC) are all unconfirmed, so they appear for reviewers only. Visitors see what the footage shows. The whole section is omitted when nothing in it can be shown (production today). |
| E | **Enquiry** | existing branded `EnquiryClose` | unchanged |

Kept but conditional (they render only when their data exists): the delivery-model key, Credentials (`#credentials`, ≥2 current) and Case studies. The boxed "Delivery details are being confirmed" note is removed: production now shows A, B and E, which are complete in themselves.

## Illustrations: fewer, better

1. **Venue planning axonometric** (`venue-concept`, conceptual). Refined for this page:
   - Each zone's floor is tinted, so the room divisions read at a glance.
   - Numbered zone badges come from the drawing's own callout anchors, with a key underneath.
2. **Project-stage diagram** (new, HTML and CSS rather than SVG). The stage names stay real text, it is responsive, and it is drawn on the same column lines as the text. The brand gradient line is the page's one memorable element.
3. **No third drawing.** No engineering or manufacturing capability is confirmed, so a drawing of one would be invented. The genuine trial footage is the honest supporting visual.

## Responsive behaviour

- **1440 / 1024:** as above. At 1024 the planning considerations become 2 × 2 and the stage diagram stays horizontal.
- **768:** the stage diagram becomes a 2-column grid, with the line running beside each phase.
- **390:** composed, not just stacked.
  - The intro is single-column with a tighter lead measure.
  - The axonometric keeps its full frame, with the zone key below as a 2-column list.
  - The stage diagram becomes a vertical ribbon line on the left with numbered nodes; names and descriptions sit beside it.
  - The footage stacks.

## Claims

- New copy goes in `src/config/page-copy.ts` (`turnkey.*`), as ClaimText wherever it touches C2, C5 or C6. Records keep their gating.
- `check:claims` covers `page-copy.ts`, so any open phrase reaching either build fails `verify`.

## Revision 2 (owner review, 21 Dec 2026)

The owner judged the first build too ordinary. Each section now composes the grid differently while sharing one language: hairline rules, the ribbon gradient, display type.

- **Introduction:**
  - H1 on columns 1–7 and the description on 8–12, with no eyebrow (the breadcrumb already names the page).
  - A ruled "On this page" row, one cell per section shown (4 + 4 + 4 columns). It is real navigation, and it is omitted when only one section exists.
- **Spatial Planning** (`PlanSheet.astro`):
  - From 1280px, the text column sits on columns 1–3 and stays in view while the sheet scrolls: heading, body, and the four considerations as ruled entries. The drawing sheet sits on columns 4–12.
  - The sheet is a drawing field above a ruled title block: Fig. 1 and title | numbered zone key | note saying it is a planning concept.
  - Zone markers have a white clearance ring.
  - Below 1280px the parts stack. At 768–1279px the note takes its own row.
- **How We Work** (`StageRibbon.astro`), on a white band:
  - From 1280px the line runs across seven tracks with a marker at the start of tracks 1–6.
  - Stages alternate above (1, 3, 5, each opening its phase under a bracket) and below (2, 4, 6) the line. Each text block spans two tracks, about 34ch, instead of the cramped 140px columns.
  - Hairline leaders join each marker to its text. Markers are rings in the line's colour at their position.
  - Below 1280px the line is vertical. The phase names open their groups, and the line runs exactly from the first marker to the last.
- **Engineering & Manufacturing:**
  - The two Motion Theatre clips are replaced by the company compilation (`showcase-compilation`, YouTube `CzwWG6vVGuM`). It uses the record already used on Home; the homepage is unchanged.
  - The film is a single 16:9 feature on columns 1–8: its own poster, a bottom scrim, and a labelled "Play film" control (`VideoEmbed variant="feature"`). It is click-to-load, with no autoplay and no YouTube request before the click.
  - Columns 9–12 hold the heading, a plain lead, and "Seen in the film": links to Illusion Experiences, Haunted House and Jungle Safari, each with what the film shows (taken from the record's text alternative). A link appears only when its page is built.
  - Below 1280px the order is heading → film → list.
  - Capability records stay reviewer-only until confirmed. The local clips and product-page videos are untouched.
- **Surfaces:** paper (intro, Spatial Planning, with a white sheet) → white band (How We Work) → paper (Engineering) → the ink enquiry. Only one dark panel remains: the enquiry.

## Revision 3 (owner's selection, 31 Dec 2026)

The three sections between the introduction and the enquiry follow the approved design explorations. It replaces the Revision 2 layouts of these sections; copy, drawing and film are unchanged.

- **Spatial Planning** ("Page B"): heading on columns 1-6, body on 7-12. From 1200px the drawing sits on columns 1-9 and the four considerations on 10-12, ruled to exactly the drawing's height. Below that the considerations follow the drawing, in two columns from 640px.
- **How We Work** ("Page A", `PhaseBands.astro`, replacing `StageRibbon.astro`): heading and lead on white, then Plan, Develop and Deliver as three full-width bands deepening to brand violet.
- **Engineering & Manufacturing** ("Page B"): heading on columns 1-6, text on 7-12. From 1024px the film sits on columns 1-9 and "Seen in the film" on 10-12 at the film's height, with the caption below.
- **Motion** (owner, 1 Jan 2027, "Recommended" direction): this page only, in `src/scripts/turnkey-motion.ts` with its styles beside the markup. No library and no frame loop; the site-wide `motion.ts` is unchanged. At rest the page is identical to the static design.
  - *How We Work:* the strip under a mouse lifts 3 to 11px as one rigid surface, words included, and tilts up to 6° about its horizontal axis. The edge nearer the pointer comes up. It throws shade on its neighbours, which give way by 2px. Strip boxes never move, so nothing shifts.
  - *Spatial Planning:* once the picture has loaded and is on screen, the plan inset appears, then the building (about 1.3s, once). The overlay is then removed and only the original picture remains. Its regions are set as percentages in `.sheet` (`turnkey-engineering/index.astro`): **if the drawing is redrawn, check them.**
  - *Film:* the picture leans up to 5px with the mouse at 102%, and the play button presses in.
  - *Seen in the film:* a 7% violet tint on hover or keyboard focus.
  - Touch gets no pointer effects. Reduced motion keeps only the light, shade and tint. Without JavaScript the page is the static design.
