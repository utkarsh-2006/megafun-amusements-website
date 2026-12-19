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

**Develop first:** 3 and 4 (no inputs needed; they prove the line language), then 2, then a pilot of 1 on three attractions with good photos (motion theatre, 9D VR egg, infinite tunnel). Review those six drawings together on one sheet before producing the rest.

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
