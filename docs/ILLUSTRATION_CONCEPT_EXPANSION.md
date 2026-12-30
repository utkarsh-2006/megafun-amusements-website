# Illustration concept expansion

Research and planning only. No artwork has been produced, and nothing here is placed on the site. This expands §11 of `docs/FINAL_DESIGN_DIRECTION.md`; the five earlier concepts are re-assessed here alongside new ones. 19 December 2026.

## 1. The creative brief, restated

**What the artwork is for.** Mega Fun's photographs show what guests experience: dark rooms, saturated light, themed scenery. Nothing on the site yet shows the *engineering* side that the company describes (design, fabrication, installation, commissioning). The drawings are there to carry that second idea, so photographs and drawings do two different jobs and never compete.

**The test every concept must pass:**

1. It has one clear place on one page, where it explains something the text would otherwise have to say.
2. Everything drawn is either visible in Mega Fun's own photographs, stated in a confirmed record, or plain geometry (optics, perspective, a seating rake). Nothing internal or mechanical is invented.
3. It belongs to the same family as the others: same projection, line weights, accent rule and margins.
4. It is restrained enough to sit beside a photograph without fighting it.

**What the collection must never become:** blueprint-blue backgrounds, fake dimension strings, invented part callouts, circuit patterns, generic "AI machinery", or cartoon figures.

## 2. Shared visual language (the collection's rules)

These refine the standard in `FINAL_DESIGN_DIRECTION.md` §11.

| Rule | Specification |
|---|---|
| Projection | True isometric (30°). Plans and sections are orthographic and drawn at the same scale as their isometric companion when they appear together. |
| Line weights | Three only, at display size: 1.0 px outline, 0.6 px detail, 0.4 px hatching and hidden lines. Non-scaling strokes. |
| Ink | `ink-900` at 70% on paper; `on-dark` at 60% on ink panels. No black. |
| Fills | None, except a 4% ink tint on cut faces in sections and a 6% tint on the one "subject" face of a plate. |
| Accent | Exactly one accent stroke per drawing, in one brand hue, on the element that carries the meaning (visitor route, light ray, motion arc). The three-hue gradient only on the track-ribbon drawing. |
| Hidden lines | 0.4 px dashed 3/3. |
| People | None. Scale is given by objects (a seat, a door) rather than figures. |
| Text | None inside drawings. Captions, when needed, sit outside the drawing as normal page text. |
| Frame | Fixed ratios: plates 4:3, landscape bands 4:1, square plates 1:1. ≥12% empty margin. Drawings never touch the frame edge. |
| Output | Hand-checked SVG, scoped ids, hex colour attributes (they survive Figma/Inkscape import), under ~40 KB. `role="img"` with a written description when the drawing carries meaning; `aria-hidden` when the adjacent text says everything. |

## 3. Concepts (fifteen considered, twelve proposed)

Each entry gives: subject · style · placement · what it communicates · reference needed · production · static or animated · priority.

### Tier 1: develop first (greatest impact)

**1. Attraction technical plates (a product-specific system)**

- **Subject:** one plate per attraction, showing the attraction's *outer* form and footprint as it appears in Mega Fun's photographs: the motion theatre's seat rows on their platform; the 9D VR egg's two shells on a base; the six-seat VR simulator's row; the hexagonal infinite chamber; the mirror maze's panel grid in plan; the tilt room's slanted box; the Hunter shooting simulator cabinet; the walkthroughs as a plan of the route.
- **Style:** isometric plate, 4:3, outline and detail weights only, accent on the one thing that defines it (the slant line of the tilt room, the reflection ray of the infinite room, the visitor route of the haunted house).
- **Placement:** on each attraction page, beside the photograph, in the **in-short** section (§8 of the direction) where the metadata column is: a photograph says how it feels, the plate says what it is. Also the **catalogue fallback**: while an attraction has no approved photograph, its tile shows its plate instead of a grey placeholder (needs your decision, see §6).
- **Communicates:** these are manufactured products with a defined form, not one-off theme-park scenery. Makes the 17-item catalogue look like one engineered range.
- **Reference needed per attraction:** two or three owner photographs from different angles (front, three-quarter, overhead if possible); overall proportions (approximate length × width × height, used only to keep proportion, never shown); the number of seats where seats are drawn.
- **Production:** programmatic SVG with the `isometric-drawing` kernel (every point from world coordinates), proportions taken from the photos; one shared module so every plate uses identical weights and framing.
- **Static.**
- **Priority:** 1. The highest-impact concept: it gives every product page and the catalogue a consistent visual element, and it removes the empty look of unapproved photos.
- **Risk:** a plate that misrepresents a product. Mitigation: each plate is checked by the owner against the real product before publication, and plates show outer form only.

**2. Venue plan** (was A)

- **Subject:** an indoor entertainment hall in isometric, roof off, with footprints of four Mega Fun attraction types inside and a dashed visitor route.
- **Placement:** Home, company section, cols 1–5.
- **Communicates:** Mega Fun plans whole venues, not single machines (the turnkey message), at a glance.
- **Reference:** none strictly; better if based on the outline of a real venue Mega Fun has fitted out (a floor plan or an overhead photo), shown as "illustrative" either way. Never labelled as a real project unless it is one.
- **Production:** programmatic SVG reusing the attraction plates' footprints (concept 1), so the two concepts share geometry.
- **Animated, once:** the visitor route draws in on first view (≈1.6 s, ease-out), then stays still. Static under reduced motion.
- **Priority:** 2. The best single "signature" image for the homepage.

**3. Illusion geometry plates**

- **Subject:** the optics behind three illusion attractions, as plan and elevation drawings:
  - **Ames room:** the trapezoidal floor plan, the single viewing point, and the two sightlines that make the far corners appear equidistant.
  - **Beuchet chair:** the side elevation with the eye point and the sightline that aligns the near and far parts.
  - **Infinite room / hexagon / kaleidoscope:** a plan of facing mirrors with the reflected images receding as finer and finer copies.
- **Style:** orthographic, the accent on the sightline or light ray.
- **Placement:** on each of those attraction pages in the features section; the infinite-hexagon plate also serves as the Attractions index header drawing (was C).
- **Communicates:** these illusions are constructed precisely, which is exactly the engineering message, and visitors understand the trick.
- **Reference:** none for the geometry (it is standard optics). One photograph of each Mega Fun installation to match proportions.
- **Production:** programmatic SVG (pure 2-D geometry; no kernel needed).
- **Static**, with one optional exception: the Ames sightlines could draw in on first view.
- **Priority:** 3. Credible, impossible to get "wrong", and unique to Mega Fun's illusion range (10 of 17 attractions).

**4. Track-ribbon construction drawing** (was D)

- **Subject:** the brand's track ribbon redrawn as a setting-out drawing: construction circles, tangent points and the centreline, resolving into the logo swirl.
- **Placement:** Turnkey & Engineering page header, full width, 4:1.
- **Communicates:** the brand mark is itself engineered; links identity and engineering.
- **Reference:** the existing `Ribbon.astro` path and the logo swirl (both in the project).
- **Production:** programmatic: derive circles and tangents from the existing path's curve segments.
- **Animated, once:** construction lines appear, then the ribbon draws along them (≈2 s). Static under reduced motion.
- **Priority:** 4.

### Tier 2: develop after Tier 1

**5. Motion-seat degrees of freedom**

- **Subject:** a single motion seat drawn as a simple block on a base box, with three dashed arcs or arrows showing its movements.
- **Grounding:** the motion-theatre record states "Motion seating base with three degrees of freedom". **Which three** (e.g. pitch, roll, heave) is not recorded, so the drawing needs the owner to name them. No actuators or linkages are drawn.
- **Placement:** motion-theatre page, features section; optionally the 9D VR pages if their motion bases are confirmed.
- **Production:** kernel SVG.
- **Optionally animated** (the seat rocks gently through its three movements on hover or focus only; never autoplaying).
- **Priority:** 5. Strong, but blocked on one fact.

**6. Theatre section** (was B)

- **Subject:** an isometric cut-away of a theatre: tiered rows of seats, the screen plane, the projection cone in hidden lines.
- **Placement:** Home engineering section (ink panel), cols 1–6.
- **Reference:** photograph of an installed Mega Fun theatre (one exists: `1-9d_with_bgc.png` shows tiered seating); row and seat counts of a typical installation.
- **Production:** kernel SVG; it reuses the seat geometry of concepts 1 and 5.
- **Static.**
- **Priority:** 6.

**7. FRP mould, exploded** (was E)

- **Subject:** a two-part mould opening, with a moulded themed panel between the halves.
- **Placement:** Turnkey "Where it's made", cols 1–5.
- **Grounding:** confirmed capability "FRP moulding for attraction components, themed structures and decorative elements".
- **Reference:** at least two photographs from the FRP facility: a mould (open or closed) and a finished moulded part. Without them the drawing would be generic and should not be made.
- **Production:** kernel SVG for the mould boxes; the moulded panel's relief traced from a photograph in Inkscape.
- **Static.**
- **Priority:** 7.

**8. Six delivery-stage vignettes**

- **Subject:** six small square drawings, one per stage, all built from the same objects so they read as one story: a site outline (concept) → footprints placed in it (selection) → one footprint as a section (design & engineering) → the mould (manufacturing) → parts arriving on the site outline (installation) → the finished footprint with its route lit in the accent (testing & commissioning).
- **Placement:** Turnkey "How a project runs", one beside each stage row; the Home turnkey rail shows names only (no vignettes), keeping Home light.
- **Communicates:** the sequence as one continuous object rather than six icons.
- **Reference:** none beyond concepts 1, 2 and 7.
- **Production:** derived from concept 2's geometry.
- **Static.**
- **Priority:** 8. Only worth doing once 2 and 7 exist; otherwise it becomes an icon set.

### Tier 3: optional

**9. Walkthrough route plans** (haunted house, jungle safari): a plan of the route with scene positions as numbered points. Needs the real floor plans; without them, skip. Static.

**10. Drawing-and-photo diptych** (a layout pattern, not a drawing): wherever a plate sits beside a photograph, both share one frame size and baseline. Costs nothing once 1 exists.

**11. Footer signature line:** a 0.6 px single-line trace of the ribbon running across the footer top. Optional; only if the Turnkey header drawing (4) is not used, so the motif stays rare.

**12. Interactive Ames-room plate:** on hover or keyboard focus, the viewer's eye point moves and the room's distortion becomes visible. A delightful explainer, but it adds JavaScript and testing; only after everything else ships.

### Considered and rejected

| Concept | Why not |
|---|---|
| Exploded view of a motion base or VR simulator internals | Would invent actuators, linkages and electronics that Mega Fun has not described. |
| Animatronic skeleton or control-system diagram | Same reason; also reads as generic "tech". |
| Traced line drawings of the themed scenes (tiger, haunted façade) | Turns into illustration-by-numbers; the photographs already do this better. |
| Facility or Chennai location map as line art | The contact page already has a real map; a drawing would duplicate it. |
| Blueprint or grid backgrounds behind sections | Decorative only; exactly what the brief excludes. |
| AI-generated renders | Not traceable to real products; style drifts between images; cannot meet the "technically credible" bar. |

## 4. Ranking summary

| Rank | Concept | Impact | Effort | Blocked on |
|---|---|---|---|---|
| 1 | Attraction technical plates | Very high (17 pages + catalogue) | High | Owner photos per attraction (in progress) and owner sign-off per plate |
| 2 | Venue plan | Very high (home signature) | Medium | Nothing (illustrative) |
| 3 | Illusion geometry plates | High (10 attractions) | Low–medium | Nothing |
| 4 | Track-ribbon construction | Medium–high | Low | Nothing |
| 5 | Motion-seat degrees of freedom | Medium | Low | Which three movements |
| 6 | Theatre section | Medium | Medium | Seat/row counts |
| 7 | FRP mould | Medium | Medium | Facility photographs |
| 8 | Stage vignettes | Medium | Medium | Concepts 2 and 7 |
| 9–12 | Optional | Low–medium | Varies | Various |

**Greatest visual impact:** 2 (the homepage image), 1 (consistency across the whole catalogue) and 4 (the one place the brand device becomes a drawing).

**Develop first:** 3 and 4 (no inputs needed; they prove the line language), then 2, then a pilot of 1 on three attractions with good photos (motion theatre, 9D VR egg, infinity tunnel). Review those six drawings together on one sheet before producing the rest.

## 5. Production workflow

1. **Reference intake.** For each drawing, a short sheet listing the photographs, proportions and facts used, kept in `docs/` beside `MEDIA_GUIDE.md` so every line can be traced to a source.
2. **Geometry first, in code.** Model each subject as boxes, cylinders and extrusions in world units with the `isometric-drawing` kernel (or plain 2-D geometry for the optics plates). Proportions come from the reference sheet; the code never contains dimensions that are displayed.
3. **One shared style module** sets the three line weights, ink, accent and framing for every drawing, so a change to the language changes all of them.
4. **Contact sheet review.** Render all drawings together at the same scale (the kernel's `sheet.mjs`, or a browser screenshot) and review the set as one collection before any is placed.
5. **Hand finishing where needed.** Organic shapes (moulded relief, foliage on a route plan) are traced over a locked photograph in Inkscape (free) or Affinity (free), then merged into the SVG.
6. **Optimise.** SVGO with a config that keeps `viewBox`, scoped ids and `vector-effect`; check the file size budget.
7. **Owner check.** Every product plate is approved against the real product, exactly like photographs (`status: review` until approved).
8. **Motion last.** Only concepts 2 and 4 (and optionally 3's Ames plate) get a one-time draw-in, implemented in the existing `src/scripts/motion.ts` with GSAP's DrawSVG plugin or a CSS dash offset, off under `prefers-reduced-motion`.

If Mega Fun can supply CAD files (STEP, DWG, SolidWorks) for any attraction, a better path exists for that attraction: import into FreeCAD (free, TechDraw workbench produces true isometric line views as SVG) or Blender (free; Line Art/Freestyle, with known bugs exporting orthographic line art to SVG), then finish in Inkscape. Rhino's Make2D is the professional standard for this and is paid. That path gives exact geometry, but it is only worth it for products with CAD; photographs plus the kernel are enough for outer-form plates.

## 6. Decisions needed from you

1. **Catalogue fallback:** may an attraction tile show its technical plate (once you have approved the plate) while its photograph is still pending? It would replace the grey placeholder in production.
2. **Motion seat:** which three movements does the motion base provide?
3. **Reference photographs:** in addition to the unpadded attraction originals you are sourcing, two from the FRP facility (a mould and a finished part) and, if available, one overhead or floor-plan view of a completed venue.
4. **Which tier to commission first** (recommendation: concepts 3 and 4, then 2, then the pilot of 1).

## 7. Produced (19 December 2026, implementation phase)

Four drawings were made, chosen for impact and because each needs no invented information. All are generated from code (`scripts/artwork/*.mjs` → `src/assets/artwork/*.svg`, registered in `src/config/artwork.ts`, inlined by `Artwork.astro`). Re-run a script after editing it. The isometric kernel (`scripts/artwork/kernel/`, MIT, copied unmodified from the `isometric-drawing` skill) passes its own 21 tests (`node --test test/isometric.test.mjs` in the skill folder). The earlier "failure" came only from passing a folder to `node --test`.

| Drawing | Concept | Grounded in | Where | Static or animated |
|---|---|---|---|---|
| `motion-theatre` (light + dark) | Product plate (concept 1, pilot) and theatre section (6) combined | Installation photographs (seat blocks either side of a lit stair, individual seat bases, wall fans, screen). Outer form only. | Motion Theatre page (Drawing section); Turnkey Technical section (dark); Home fallback when the trial clip is unavailable | Static |
| `facing-mirrors` | Illusion geometry (3) | The product record ("facing mirrors and lighting") and exact reflection geometry: the light path is unfolded at each mirror. | Design lab only. Removed from the Infinity Tunnel, which has no mirrors (27 Dec 2026) | Static |
| `venue-plan` (light + dark) | Venue plan (2) | Labelled as an illustration, not a project. Footprints follow the photographed forms. | Design lab only. Home and Turnkey show `venue-planning` (30 Dec 2026; docs/MEDIA_GUIDE.md) | Static |
| `ribbon-construction` (light + dark) | Track-ribbon construction (4) | The exact Bézier path of `Ribbon.astro`, with its real anchors and tangent handles. | Turnkey & Engineering header | Curve draws in once on load; static under reduced motion |

Each drawing carries a visible note on what it is and is not, plus an accessible description.

**Not produced yet, and why:**
- FRP mould (7): no facility photographs yet.
- 9D VR egg plate: the egg is a lofted shape. Worth doing with the kernel's slice technique once the motion theatre plate is approved as the standard.
- Ames room and Beuchet chair geometry: those products have no photographs to check proportions against.
- Motion-seat degrees of freedom (5): still needs the owner to say which three movements.
- Stage vignettes (8): only once 2 and 7 are approved.

---

# Part two — Illustration-led product presentation (planning, 19 December 2026)

Status: **proposal; nothing produced.** This part extends §1–§7 and does not replace them. It feeds Phases 2–4 of `docs/REMAINING_DESIGN_IMPLEMENTATION_PLAN.md`.

**The goal.** Drawings are how the website shows engineering authority. They explain *how a product works, how it is laid out and how it is made*, so a visitor understands that Mega Fun knows its products, spaces and processes. A drawing that only decorates does not belong in the collection.

## 8. Revised rules (changes to §2)

| Rule | Was (§2) | Proposed | Why |
|---|---|---|---|
| Text in drawings | None | **Restrained annotation allowed.** Numbered callouts (①②③) or labels of at most 3 words, set in the site text face at one size (12 px at display size, `ink-700`). Leader lines are 0.6 px and run at 0°, 45° or 90° only; they end in a 2 px dot. The callout key sits in HTML beside the drawing, so it stays accessible and translatable. | You asked that "every line, proportion, label" feel deliberate. Professional sheets are annotated. |
| Dimensions | Not addressed | **Only in a verified technical drawing.** Never on principle diagrams or drawings from photographs. A plain "Not to scale" mark appears where proportions are illustrative. | Credibility |
| Accent | One hue per drawing | **One accent role per drawing** (the meaning-carrier: route, ray, sightline, motion arc), in brand blue *or* violet. A second **grey** (`ink-300`) may mark context such as a neighbouring room or a future stage. The three-hue gradient appears on brand artwork only. | The restrained "blue, violet and grey" palette you described |
| Projection | Isometric; orthographic for plans and sections | Unchanged. Plans and sections shown together share one scale and baseline. **Axonometric (plan-oblique 45°/45°)** is added for spatial layouts, where plan geometry must stay true. | More variety of view |
| People | None | Unchanged for photo-based and technical drawings. **Principle diagrams may show a simplified figure outline** where the illusion depends on a person (Ames Room, Beuchet Chair, Head on a Platter). It is drawn as a single-line silhouette, never a character. | These illusions cannot be explained without a figure |
| Size budget | ~40 KB | Enforced by `scripts/artwork/render.mjs` (the build fails above 40 KB). Repeated elements are drawn once and reused through `<use>` (the motion theatre is about 147 KB today). | Performance |
| Frames | 4:3, 4:1, 1:1 | 4:3 plates, 4:1 bands, 1:1 index, **3:2 sheets** (plan and section pairs) | Plan and section pairs need a wider frame |

**Authenticity classes.** Every drawing has exactly one class. It is stored in `src/config/artwork.ts` and printed at the start of the caption.

| Class | Caption label | May show | May never show |
|---|---|---|---|
| A. Drawn from photographs | "Drawn from photographs" | The outer form and arrangement visible in company photographs | Hidden parts, mechanisms, dimensions, anything not visible |
| B. Principle diagram | "Principle diagram" | How an effect or a typical arrangement works, as described in the product record or established physics | Specific installations, dimensions, proprietary mechanisms, components |
| C. Technical drawing | "Technical drawing" | Dimensions and parts, **only** from company drawings or confirmed figures. **None exist today.** | Anything not in the supplied source |
| D. Brand artwork | (no label; it is not information) | Logo-derived geometry, the ribbon construction | Any suggestion that it depicts a product |

A drawing never moves between classes without its source changing. A class B diagram is never captioned or styled as class C.

## 9. Card and composition formats

The drawing is always the subject. Cards share one frame language but differ in emphasis, so pages do not look like dashboards.

| Format | Composition | Where | Text |
|---|---|---|---|
| **Plate** | A drawing on the paper tone, at 4:3 or 3:2, with ≥12% margin, a caption line below (class label and one sentence) and an optional callout key to the right on wide screens | Profile pages (beside or below the text), Turnkey | Caption only |
| **Explainer** | A drawing (4:3) above a 2–3 line explanation and an optional small heading; set in rows of 2 or 3 at equal height | The "distinctive points" row on profiles; the Turnkey geometry row | Short |
| **Index** | A small drawing (1:1 or 4:3) with the name, the category and the one-line description; enquire action | Catalogue illustrated entries | Name and line |
| **Band** | A 4:1 horizontal sequence (process, route) across columns 1–12 | Turnkey fabrication; optional process strip | Callout key below |
| **Sheet** | A 3:2 plan and section pair on a shared baseline, with a callout key | Turnkey "Spatial planning", Motion Theatre profile | Callout key |

On the catalogue, **Index** cards sit in the same equal-height rows as photo tiles. A drawing plate is visibly a drawing (paper tone and a thin frame line), so it is never mistaken for a missing photograph.

## 10. Illustration inventory

Columns: subject · type · what the visitor should understand · placement · with a photo, or replacing a missing one · reference needs · complexity (S/M/L) · static or animated · priority (1 = highest).

### Existing (produced Dec 2026)

| # | Subject | Type, class | Visitor understands | Placement | Photo relation | References | Cx | Motion | Pri |
|---|---|---|---|---|---|---|---|---|---|
| E1 | Motion Theatre | Isometric cutaway, A | The arrangement of a motion theatre: tiers, seats on bases, screen | Motion Theatre profile; Turnkey (dark) | Accompanies | Done | L | Static | Keep; reduce the file size |
| E2 | Infinity Tunnel | Plan principle, B | Why two facing mirrors create an endless tunnel | Withdrawn from the Infinity Tunnel (no mirrors; owner, 27 Dec 2026) | — | Done | M | Static | Generic only |
| E3 | Venue plan | Isometric plan, B | How several attractions share one hall, with a guest route | Home turnkey section | Neither (concept) | Done | L | Static | Keep |
| E4 | Ribbon construction | Bézier construction, D | Brand drawn with engineering precision | Turnkey header | n/a | Done | M | Draws once | Keep |

### Batch A — needed by the catalogue and profiles (Phase 2)

| # | Subject | Type, class | Visitor understands | Placement | Photo relation | References | Cx | Motion | Pri |
|---|---|---|---|---|---|---|---|---|---|
| A1 | **Ames Room** | Plan (trapezoid room, peephole, two figure positions) beside a viewpoint elevation (how it looks rectangular), B | Why one guest looks giant and the other tiny | Catalogue entry (Index); a profile later if a photo arrives | **Replaces** a missing photo | None beyond the record and textbook geometry. Angles drawn illustratively, marked "Not to scale" | M | Static | 1 |
| A2 | **Beuchet Chair** | Side elevation with sightline, plus the view from the camera point, B | Separated chair parts line up from one viewpoint | Catalogue entry | Replaces | Record only | M | Static | 2 |
| A3 | **Tilt Room** | Section: the tilted floor and room versus the true horizontal, with a figure leaning to the room's "vertical", B | Why balance feels wrong | Catalogue entry; Tilt Room profile if the photo is confirmed | Replaces (or accompanies the unassigned leaning photo) | Record only; the tilt angle is shown as "illustrative" | S | Static | 2 |
| A4 | **Mirrored polygon** (Infinite Hexagon, Kaleidoscope, Infinite Room) | Plan of a hexagonal or polygonal mirror chamber with the first reflection rings, B. One drawing family with three variants (hexagon, triangle-prism kaleidoscope, square room) | How a few mirrors make endless repeats | Three catalogue entries | Replaces | Record only | M | Static | 2 |
| A5 | **Head on a Platter** | Principle section: the guest's head above a table whose mirrors hide the body (the record says "hidden mirror arrangement"), B | Where the body goes | Catalogue entry; a profile with the photo if the original arrives | Accompanies the one legacy photo | Record only; the mirror angle is illustrative | S | Static | 2 |
| A6 | **Mirror Maze** | Principle plan: a grid of mirror panels and an open route, with reflected "phantom corridors" in grey, B | Why a small maze feels huge | Maze profile (Plate); Turnkey geometry row | Accompanies | **Question:** is the company's maze laid out on a triangular or a rectangular grid? Until answered: labelled "typical arrangement" | M | Static | 1 |
| A7 | **9D VR Egg** | Orthographic front and side plus a small isometric view: shell, ring light, base, A | The product's form and footprint at a glance | Egg profile lead (photo + drawing); VR category | Accompanies (2 photos) | The two photographs. No dimensions, no internals | M | Static | 1 |

### Batch B — Turnkey & Engineering and profile depth (Phases 3–4)

| # | Subject | Type, class | Visitor understands | Placement | Photo relation | References | Cx | Motion | Pri |
|---|---|---|---|---|---|---|---|---|---|
| B1 | **Motion Theatre seating plan** | Top-down plan: two seat blocks, central stair, screen, entry, A | Planning seats, aisles and sightlines in a room | Turnkey "Spatial planning" sheet; Motion Theatre profile | Accompanies | Photographs 1-simulator and 4-simulator. Seat counts shown as drawn, captioned "varies by installation" | M | Static | 1 |
| B2 | **Motion Theatre longitudinal section** | Section through tiers, seats on bases, screen; sightline as the accent, A/B | Tiered seating and sightline design | Pairs with B1 on one sheet | Accompanies | Photograph 5-simulator (tiered). The projector position is **not** drawn unless confirmed | M | Static | 1 |
| B3 | **Haunted House circulation** | Plan-oblique axonometric: a sequence of themed rooms on one route, with sensor trigger points as callouts (the record states sensor-triggered effects), B | How a walkthrough is choreographed | Haunted profile (Plate); Turnkey geometry row | Accompanies | Record. The room count is illustrative; it can be redrawn to a real layout if one is supplied | L | Static | 2 |
| B4 | **Jungle Safari environment plan** | Plan: a winding route through scene zones (dinosaur, crocodile, gorilla, tiger, from the record), B | Scenes placed along a guest path | Jungle profile (Plate) | Accompanies | Record. The 800 sq ft figure is not used (unverified) | M | Static | 3 |
| B5 | **FRP mould sequence** | 4:1 band: pattern → mould → lay-up → release and finish; each step an isometric of the same simple part, A/B | That themed elements are made in-house | Turnkey "Where it's made" | Replaces missing facility photos | **Blocked:** company confirmation of the process and one facility photo (plan D8) | L | Static, or a one-time draw-in | 2 once unblocked |
| B6 | **Concept-to-installation strip** | 4:1 band: one hall at four states (empty → set out → installed → open) | The turnkey process as one continuous story | Turnkey, after "How a project runs", **only if D7 = yes** | Neither | None | L | Static | 4 (optional) |
| B7 | **Venue plan, dark variant use** | The existing E3 reused | — | Home | — | — | — | — | — |

### Considered and not recommended now

| Subject | Reason |
|---|---|
| Face Swap Illusion optics | The record only says "the installation's optics". Drawing a mechanism would be invention. |
| 9D VR 6-seat, The Walk VR, Hunter Shooting Simulator forms | No photographs or form references. An invented product form would mislead buyers. They become drawable as A-class from one photo or brochure image each. |
| Motion-platform degrees-of-freedom diagram | Waits on the confirmed movements (question open since Dec). Then it is a strong S-sized explainer (B). |
| Engineering-discipline "systems" diagram on a figure | Would imply internals. The disciplines stay as typographic content. |
| Exploded views of any product | Need real parts information (class C). Revisit if CAD drawings are supplied. |

### How many are worthwhile

- **11 new drawings:** A1–A7 and B1–B4. With the 4 existing ones, that makes **15**.
- **1 more when unblocked:** B5.
- **Optional:** B6.
- Two variants of A4 cover the remaining illusion products without separate effort.

That is enough to:
- give every drawable product a visual;
- give every profile at least one drawing;
- give Turnkey four different drawing types (sheet, principle, circulation, process).

Going beyond this would start repeating subjects.

## 11. Which products use which presentation

| Presentation | Products |
|---|---|
| Photo-led profile (photographs plus one Plate drawing) | Motion Theatre (E1, B1, B2), Haunted House (B3), Jungle Safari (B4), Mirror Maze (A6), Infinity Tunnel (E2) |
| Photo plus drawing profile | 9D VR Egg (A7). Later, once photos are confirmed: Head on a Platter (A5), Tilt Room (A3), Infinite Hexagon (A4) |
| Illustrated catalogue entry (no page) | Ames Room (A1), Beuchet Chair (A2), Tilt Room (A3), Infinite Hexagon, Kaleidoscope, Infinite Room (A4), Head on a Platter (A5) |
| Text catalogue entry (no page) | Face Swap Illusion, 9D VR 6-seat, The Walk VR, Hunter Shooting Simulator |

**Dependencies.**
- Photographs decide the class A drawings (A7, B1, B2).
- Product records decide the class B drawings.
- Page layouts depend on the card formats (§9), so the formats are fixed in Phase 2 before the pages in Phase 3.
- Video is independent of the drawings. Where a page has a drawing and a clip, they never share a band.

## 12. Phase 2 — illustration system and batch A (20 Dec 2026; approved with conditions 21 Dec 2026, see §13)

Status: **produced for review; nothing is on the website.** The owner reviews the contact sheet at `/design-lab/illustrations/` (preview builds only) and approves, rejects or asks for changes per drawing before Phase 3 places any of them.

### Where things are

| What | Where |
|---|---|
| 2-D line standard (plans, sections, elevations, principle diagrams) | `scripts/artwork/line.mjs` |
| Drawing scripts | `scripts/artwork/illusions.mjs` (Ames, Tilt, three mirror polygons, maze), `beuchet-chair.mjs`, `vr-egg.mjs`, `theatre-sheet.mjs`, `haunted-route.mjs` |
| Output (light and `-dark`), frame ratios and callout anchors | `src/assets/artwork/review/*.svg`, `manifest.json`. Outside `Artwork.astro`'s glob, so no page can render them |
| Registry: class, view, products, format, placement, title, caption, callout key, label, sources, open questions, limits | `src/config/artwork-review.ts` |
| Authenticity classes and labels | `src/config/artwork.ts` (`Basis`, `basisLabel`; the four existing drawings now carry `basis`) |
| Validation | `scripts/artwork/validate.mjs`, run by `npm test` (`tests/artwork.test.ts`) |
| Card component (plate, sheet, explainer, index) | `src/components/IllustrationCard.astro` (scoped CSS; used only by the lab in Phase 2) |
| Contact sheet and card previews | `src/design-lab/screens/Illustrations.astro` → `/design-lab/illustrations/` |

Regenerate: `node scripts/artwork/illusions.mjs` (and the other four scripts), then `node scripts/artwork/validate.mjs`.

### The standard as built (changes to §8 for approval)

- **Line weights:** three ink weights and one accent weight, in screen pixels with non-scaling strokes, so a drawing keeps its weight from a 300 px index card to a 1000 px sheet: outline 1.5, detail 1, fine 0.75 (hatching, hidden, construction), accent 2. Isometric drawings keep the kernel's single 1 px edge. *This replaces "1.0 / 0.6 / 0.4 px"*: at 0.4 px hatching disappears on ordinary screens.
- **Ink:** one ink colour at fixed opacities (outline 0.82, detail 0.58, fine 0.4, context 0.24); cut faces tinted at 5%. On dark, the same roles on `#f4f2fb`.
- **Accent:** one hue per drawing. **Violet** for optics and illusions; **blue** for space, routes and sightlines.
- **Callouts:** numbered badges are HTML, placed from the manifest at fractions of the frame, so they stay 12 px, readable and translatable at every size. The key is part of the caption. Small index drawings carry no callouts.
- **No text, no dimensions, no CSS colours inside any drawing.** Hex attributes only, so files import cleanly into Figma.
- **Captions** always begin with the class label and, unless the drawing is a technical drawing, "Not to scale".
- **Size budget:** 40 KB per file, enforced by the validator.

### Authenticity classes

| Class | Label on the card | Batch A |
|---|---|---|
| photographs | Drawn from photographs | vr-egg, vr-egg-views, theatre-sheet |
| principle | Principle diagram | ames-room, beuchet-chair, tilt-room, mirror-hexagon, mirror-triangle, mirror-square, mirror-maze |
| concept | Conceptual illustration | haunted-route |
| technical | Technical drawing | none. The validator rejects a technical drawing without a company drawing or confirmed figures as its source |
| brand | Brand artwork | ribbon-construction (existing) |

### Batch A

| # | Drawing | Class | View | Format | Intended placement |
|---|---|---|---|---|---|
| 1 | ames-room | Principle | Plan beside the view from the peephole | Sheet | Ames Room catalogue entry; Turnkey "How our illusions work" |
| 2 | beuchet-chair | Principle | Isometric | Explainer / index | Beuchet Chair entry; Turnkey |
| 3 | tilt-room | Principle | Section | Explainer / index | Tilt Room entry |
| 4 | mirror-hexagon | Principle | Plan | Index | Infinite Hexagon entry |
| 5 | mirror-triangle | Principle | Plan | Index | Kaleidoscope entry |
| 6 | mirror-square | Principle | Plan | Index | Infinite Room entry |
| 7 | mirror-maze | Principle | Plan | Plate | Mirror Maze page; Turnkey |
| 8 | vr-egg | From photographs | Isometric | Plate | 9D VR Egg page beside the lead photo |
| 9 | vr-egg-views | From photographs | Front and side elevations | Sheet | 9D VR Egg page (optional) |
| 10 | theatre-sheet | From photographs | Plan and section at one scale | Sheet | Motion Theatre page; Turnkey "Spatial planning" |
| 11 | haunted-route | Conceptual | Plan-oblique axonometric | Plate | Haunted House page; Turnkey |

### Deliberately not drawn

- **Head on a Platter**: the mechanism is in dispute (old site: hidden compartments; record: mirrors; Q-HP1). Drawing either would settle the question by assumption.
- **Face Swap, 9D VR 6-seat, The Walk VR, Hunter**: no photographs or confirmed form (unchanged from §10).
- **Jungle Safari environment plan (B4)** and **FRP mould sequence (B5)**: later batches; B5 is still blocked on company confirmation.
- In the drawings made: no dimensions, motion bases or internals, projector or effects equipment, the Egg kiosk (Q-EGG4), tilt-room rolling-ball effects (Q-TR2), or a confirmed maze grid (Q-MM1). Each registry entry's `limits` field says what was left out.

### Known limits for review

- The 4 existing drawings were not changed. `motion-theatre.svg` (147 KB) still needs the planned size optimisation (O8). It is deferred to Phase 3, because regenerating it now would change a production page.
- In the Egg isometric, the plinth's dark band is shown by its rib lines, not a dark tone (the kernel's shading roles are tonal only).
- The mirror family shows the textbook arrangements. Their captions say so where the attraction's own arrangement is unconfirmed (Q-KA1, Q-IR1).


## 13. Batch A approval and Phase 3 placement (21 Dec 2026)

Owner approval of batch A, with conditions, and how each is enforced:

| Drawing | Class | Decision | Where it appears | Enforcement |
|---|---|---|---|---|
| ames-room, beuchet-chair, tilt-room | Principle diagram | Approved for their catalogue entries | Catalogue (compact visual) | `illustrations` on the record |
| vr-egg, vr-egg-views | Drawn from photographs | Approved for the product profile, subject to the product still being offered | Egg page: beside the lead photograph; beside the booth photograph | `conditions: ['Q-EGG1']`: preview only until answered |
| theatre-sheet | Drawn from photographs | Illustrative; dimensions and seat configuration are not universal | Motion Theatre page, "Seating and Room Layout" plate | Caption: "drawn from photographs of one installed theatre … differ from one installation to the next" |
| haunted-route | Conceptual illustration | Concept only; rooms and sensors indicative | Haunted House page, plate on an ink band | Title "an indicative layout"; caption "not an installation plan"; callout "Sensor point (indicative)" |
| mirror-hexagon, mirror-triangle, mirror-square | Principle diagram | Generic principle diagrams; not associated with Infinite Hexagon, Kaleidoscope or Infinite Room | None yet (candidate: Turnkey, Phase 4) | `generic: true`; the validator rejects attaching them |
| mirror-maze | Principle diagram | A typical arrangement only, not Mega Fun's layout | Mirror Maze page, "How It Works" plate | Caption "a typical arrangement, not the layout of a particular Mega Fun maze"; `conditions: ['Q-ID1', 'Q-MM1']`: preview only |

The open company questions behind these conditions (Q-EGG1, Q-ID1, Q-MM1 and those listed per drawing under `open`) stay in docs/COMPANY_FACTS_TO_CONFIRM.md, unanswered.

**Presentation roles** (`src/components/Drawing.astro`):
- *integrated*: part of a product composition, at equal height beside a photograph in one figure row, on a white print (paper on white sections); the row's caption numbers both figures.
- *plate*: a large engineering sheet with a hairline frame and a title strip (figure number, title, class, "Not to scale"), numbered callouts and key; never taller than about two thirds of the screen. A conceptual plate sits on an ink band.
- *compact*: catalogue entries; no frame, the drawing on the page's own paper over a hairline base, its class in the corner.

The Motion Theatre isometric (O8) was 147 KB: every seat is now drawn once and placed with `<use>`; 19 KB, pixel-identical (max channel difference 16/255, antialiasing only).
