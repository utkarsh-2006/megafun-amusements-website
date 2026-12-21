# Remaining design implementation plan

Status: **proposal for review, 19 December 2026. Nothing in this plan has been implemented.** Each phase starts only after you approve it, and the next phase starts only after you have reviewed the result.

Companion documents:
- `docs/ILLUSTRATION_CONCEPT_EXPANSION.md` §8–§11: the revised illustration system, card formats and the full drawing inventory.
- `docs/VIDEO_PRODUCTION_WORKFLOW.md`: the showcase video toolchain, workflow and output specifications.
- `docs/ORIGINAL_MEDIA_INVENTORY.md`: what every photograph and video shows.

**Note on the seven screenshots:** they did not come through with the message; only the text arrived. Every finding below comes from the rendered pages (preview build at 1440 px and 1024 px) and the source code. I matched your descriptions to the sections they name. Each match is given in §1 so you can check it.

---

## 1. What I found

### 1.1 The structural causes behind the visible problems

The screenshots show symptoms. Four underlying causes explain almost all of them.

1. **Page eligibility is decided by counting media, not by content quality.**
   - The resolver (`src/lib/resolve.ts`, `gates.attraction.minStills: 2`) gives a product a page when it has two stills.
   - In preview, the *placeholder* media records count as stills. That is why the Ames Room (no photographs at all) gets a full page with a "Development placeholder" box (your screenshot 5).
   - Nothing in the model asks whether the description is substantial, whether the photographs show the product, or whether a drawing could stand in for photography.
2. **The page template lays out sections whether or not they have content.** On the 9D VR Egg page (screenshots 6–7):
   - The opening band holds the title, a one-line summary and two small photographs.
   - A separate band below holds the "In short" facts (Category; "Photographs: 2 of installed examples") beside "What guests experience". That section has one sentence and three one-word features.
   - Next comes a full "Planning and installation" specifications band, which has **no specifications** for any of the 17 products.
   - The explanation of the product is spread across three bands with large gaps between them. This is the fragmentation you describe.
3. **The catalogue is exposed in two places with different rules.**
   - The mega-menu (screenshot 4) lists every published product under every category, and the mobile menu has the same expandable groups.
   - The Attractions index then repeats it. The menu makes the 11 under-documented products as prominent as the six strong ones.
4. **Video was used to fill space rather than to explain.** Turnkey has two clips:
   - the installation clip directly after "How a project runs" (screenshot 2);
   - the motion-bases trial clip beside the theatre drawing in "Technical capabilities" (screenshot 1).

   Both sit where an explanation of engineering should be. The drawing is the only engineering visual on the page, and it is a single theatre cutaway.

### 1.2 Attraction-by-attraction audit (Phase 0 input)

Source of every description: the existing site, read 17 Nov 2026. "Words" counts the summary plus the experience text. No product has verified specifications. Photographs are those listed in `ORIGINAL_MEDIA_INVENTORY.md`.

| Attraction | Relevant photos (identity) | Clip | Words | Verified features | Drawing possible now | Material today | Recommended presentation |
|---|---|---|---|---|---|---|---|
| 5D–9D Motion Theatre | 9, confirmed | 2 | ~50 | 2 + 1 unconfirmed ("three degrees of freedom") | Yes (exists; plan and section possible) | Strong | **Profile page, photo-led** |
| Haunted House | 6, confirmed | 0 | ~30 | 2 | Yes (conceptual circulation plan) | Strong imagery, thin text | **Profile page, photo-led**, once text is extended |
| Jungle Safari | 6, confirmed | 1 | ~25 | 1 | Yes (conceptual environment plan) | Strong imagery, thin text | **Profile page, photo-led**, once text is extended |
| Mirror Maze | 4 (two sets; confirm both are the maze) | 0 | ~30 | 0 (2 unverified specs) | Yes (principle plan) | Good imagery, thin text | **Profile page, photo-led**, after identity check |
| Infinite Tunnel | 4 (confirm not the Infinite Room) | 1 | ~25 | 0 | Yes (exists) | Good imagery, thin text | **Profile page, photo-led**, after identity check |
| 9D VR Egg — 2 Seats | 2, confirmed | 0 | ~30 | 3 | Yes (external form, from photos) | Moderate | **Profile page, photo + drawing** |
| Head on a Platter | 1 (low-resolution legacy file) | 0 | ~25 | 0 | Yes (principle section) | Weak | **Illustrated entry** now; profile page if the original photograph arrives |
| Tilt Room | 0 confirmed (1 probable, unassigned) | 0 | ~30 | 0 | Yes (principle section) | Weak | **Illustrated entry**; photo + drawing profile if the photo is confirmed |
| Infinite Hexagon | 0 confirmed (1 probable) | 0 | ~25 | 0 | Yes (principle plan) | Weak | **Illustrated entry**; as Tilt Room |
| Infinite Room | 0 confirmed (1 possible) | 0 | ~25 | 0 | Shares the hexagon/tunnel geometry | Weak | **Illustrated entry** (shared drawing) |
| Ames Room | 0 | 0 | ~35 | 0 | Yes (textbook geometry: plan + viewpoint) | Weak | **Illustrated entry** |
| Beuchet Chair | 0 | 0 | ~35 | 0 | Yes (elevation + viewpoint) | Weak | **Illustrated entry** |
| Kaleidoscope Illusion | 0 | 0 | ~25 | 0 | Yes (principle plan) | Weak | **Illustrated entry** |
| Face Swap Illusion | 0 | 0 | ~25 | 0 | **No.** The optics are not described, and drawing them would be invention. | Minimal | **Text entry** |
| 9D VR Simulator — 6 Seats | 0 | 0 | ~30 | 3 | **No.** Its form is unknown. | Minimal; the existing site says "Availability: False" | **Text entry**, or hold if it is no longer offered |
| The Walk VR | 0 | 0 | ~35 | 2 | **No.** The physical set-up is unknown. | Minimal | **Text entry** |
| Hunter Shooting Simulator | 0 | 0 | ~20 | 2 | **No.** Its form is unknown. | Minimal | **Text entry** |

Result: **6 profile pages** (5 photo-led and 1 photo-plus-drawing), **7 illustrated entries** and **4 text entries**. All 17 genuine products stay visible, and none is sent to a thin page.

### 1.3 Other issues found across the site (section 6 of your brief)

| # | Where | Issue | Plan phase |
|---|---|---|---|
| O1 | Every attraction page | Empty "Planning and installation" specifications band. It has a heading, intro and buttons but no data. | 3 |
| O2 | Every attraction page | "In short" facts in a separate column ("Photographs: 2 of installed examples" is awkward and not useful to a visitor) | 3 |
| O3 | Updates gallery (preview) | `gallery-01…10` placeholder records still exist. They do not show in production, but they clutter preview. | 0 decision, 5 |
| O4 | Motion Theatre | The feature "three degrees of freedom" is shown although it is unconfirmed (open question since Dec). | 0 |
| O5 | 9D VR Egg | The source text on the existing site says "six seats" for the two-seat model. | 0 |
| O6 | Home, Engineering section | Uses the same motion-bases trial clip you are removing from Turnkey. You did not mention Home; **decision needed** whether that clip stays there. | 0 decision |
| O7 | Attraction pages | The Film sections (Motion Theatre, Infinite Tunnel, Jungle Safari) sit after the photographs. They do not interrupt; keep them unless the showcase video replaces them (Phase 7). | 7 |
| O8 | Artwork | `motion-theatre.svg` is about 147 KB, above the 40 KB target in the illustration rules. | 2 |
| O9 | Interactive Entertainment Machines | One product only (Hunter), with no photographs or drawing: a one-line category. | 1 (catalogue handles it) |
| O10 | Home | Company copy is still the owner's draft (flagged in preview). Unchanged; listed for completeness. | none (your approval) |
| O11 | Docs and rules | `CLAUDE.md` and `docs/ARCHITECTURE.md` describe the mega-menu. These must change with Phase 1. | 1 |
| O12 | Illustration rules | "No text inside drawings" conflicts with your request for deliberate labels. A revision is proposed in the illustration doc §8. | 2 |

Not issues, and kept as they are: typography, the hero, the grid system, the ribbon-construction header, the contact page and enquiry, the grouped gallery, the photo-row system and the redirect set.

---

## 2. Phase sequence

The work is split into a **website track** (Phases 0–5 and 8) and a **video track** (Phases 6–7). The video track is independent until its output is placed on the site.

| Phase | Name | Corresponds to your brief |
|---|---|---|
| 0 | Content and media readiness | Phase 0 |
| 1 | Attractions information architecture | Phase 1 |
| 2 | Illustration system: rules, card formats, first drawing set | Phase 4 and the new "illustration system phase" |
| 3 | Product presentation: attraction pages and illustrated catalogue entries | Phase 2 and the new "product presentation phase" |
| 4 | Turnkey & Engineering refinement | Phase 3 |
| 5 | Global composition and consistency | Phase 5 |
| 6 | Video production: inventory, edit plan, rough cut | New "video production phase" |
| 7 | Video finishing and site integration | New |
| 8 | Final quality assurance | Phase 6 |

**Why the illustration system moves before the attraction pages.** Seven catalogue entries and at least two profile pages depend on drawings. Building pages first would mean designing them around empty drawing slots and then redesigning them. Phase 1 still goes first because the eligibility model and catalogue structure decide *which* drawings are needed and in what format.

Dependencies:

```
Phase 0 ──► Phase 1 ──► Phase 2 ──► Phase 3 ──► Phase 5 ──► Phase 8
                         │                     ▲
                         └──────► Phase 4 ─────┘
Phase 6 (needs footage) ──► Phase 7 (needs Phase 3/4 layouts to place it) ──► Phase 8
```

---

## 3. Phases

Each phase is described under the same headings: Objective, Pages and components, Changes, Preserve, Inputs needed, Depends on, Acceptance criteria and Your review.

### Phase 0 — Content and media readiness

**Objective.** Settle, per product, what can be said and shown before any layout work, so that later phases never design around missing or unverified material.

**Pages and components.** No website code. Outputs are documents only:
- the §1.2 table, finalised;
- `docs/ATTRACTION_CONTENT_BRIEF.md`: a per-product questionnaire for you or the company;
- updates to `COMPANY_FACTS_TO_CONFIRM.md`.

**Changes.**
1. Finalise the presentation class of each product (profile, illustrated entry or text entry) against the criteria in §4.
2. For each profile product, write a content brief. It lists exactly which facts are needed to bring the description to profile standard: what it is, how guests experience it, what makes it distinctive and verified features. It also includes the existing sourced text, so the company only has to correct and extend it.
3. Settle these open identity and claim questions: O4 and O5, mirror maze and tunnel identity, and the three unassigned illusion photographs.
4. Record the decisions you make in §6.

**Preserve.** All records, statuses, media mappings and files as they are.

**Inputs needed from you or the company.**
- Answers to the identity questions.
- Extended descriptions for the 6 profile products (about 80–150 words each, in the company's words or approved by it).
- Whether the 9D VR 6-seat is still offered.
- Rights approval for the photographs.

**Depends on.** Nothing.

**Acceptance criteria.**
- Every one of the 17 products has a class, a list of missing material and named questions.
- No class decision rests on invented content.

**Your review.** You read the finalised table and the content brief, answer the questions and approve the classes. Phase 1 can start once the classes are approved, even while descriptions are still being written.

### Phase 1 — Attractions information architecture

**Objective.**
- The Attractions index becomes the single place to explore products, modelled on the Structure Engineering project listing.
- Navigation becomes a plain link.

**Reference study** (re-checked 19 Dec 2026):
- Structure Engineering's listing is one page: a large "Projects" heading with a short intro, then a "Filter by" row (All plus sector filters), then a column header ("Projects · Client · Year") above the items.
- Every item shows a sector label, title, client and year, and links to the project.
- There is no pagination; 43 items are on one page.
- The detail pages have a title and sector, one large image, a short metadata list (location, date, architect, builder), three or four paragraphs, then a numbered image set (01–03).
- What to take from it: the **filter row**, the **item metadata line**, a **single calm list with one rhythm**, and **numbered image sets** on detail pages.
- What not to take from it: forced crops, if it uses them (that could not be confirmed from its markup). Our photographs stay uncropped.

**Pages and components.**
- `src/components/Header.astro`: remove the mega-menu panel, the chevron toggle and the mobile expandable groups. "Attractions" becomes a plain link, like the other four items.
- `src/pages/attractions/index.astro`, `src/components/Catalogue.astro` (rebuilt), `src/components/AttractionRow.astro`; a new `CatalogueEntry.astro` with three variants.
- `src/content.config.ts`, `src/lib/resolve.ts`, `src/config/gates.ts`: an explicit presentation model (below) and tests.
- `src/pages/attractions/category/[slug].astro`: keep the category pages, which use the same entry components.
- Docs: `CLAUDE.md`, `docs/ARCHITECTURE.md` and `docs/DESIGN_SYSTEM.md`.

**Changes.**

1. **Presentation model.** Add an authored field `presentation: profile | entry` to each attraction, defaulting to `entry`. The resolver gives a product a detail page only when *all* of the following hold:
   - `presentation: profile` and `status: published`;
   - at least one **approved, product-confirmed** photograph;
   - at least two such photographs, **or** one photograph plus a registered product illustration;
   - ~~a description and experience text above a configurable minimum (proposed 60 words, in `gates.ts`).~~ **Not implemented (Phase 1, 20 Dec 2026):** the Phase 0 decision removed any word count. Content quality is an editorial judgement made when a record moves to `published`; the gate checks only photographs, a registered drawing or a video. A test (`tests/resolve.test.ts`) pins this.

   Preview placeholders **no longer count** toward the page gate, which removes the Ames Room placeholder page. A product that fails the gate falls back to an entry automatically. It never becomes a broken link.
2. **Catalogue layout.** One page, on the existing 12-column grid:
   - Header: H1 and intro on columns 1–6, a count summary from column 7 ("17 attractions in 5 groups").
   - **Filter row**: "All" plus the five categories. These are real `<a href="/attractions/category/…/">` links, so filtering works without JavaScript. With JavaScript, they filter in place, update the URL and announce the change through an `aria-live` count. This replaces the sticky side rail.
   - **Group sections** in category order. Each has a group label and count, then the entries:
     - **Profile tiles**: photographs at their natural proportions in equal-height rows, as now.
     - **Illustrated entries**: drawing plates at one fixed ratio (4:3, which is allowed for drawings, not for photographs), placed in the same row system so they align with the photo tiles.
     - **Text entries**: a compact index list under each group, with Structure-style columns: *Attraction · Format · Enquire*.

   **Alternative for you to choose (§6, D3):** a single flat list ordered by category, with no group sections, closer to Structure. I recommend grouped sections, because five categories of uneven size read better as groups.
3. **Interaction rules.**
   - **Profile tile** (links to the page).
     - Desktop hover or focus: the title underline animates in, a "View attraction →" label appears in the metadata line, and a 1 px rule extends under the tile. The photograph is not scaled, because scaling inside a frame crops it.
     - Touch: the "View attraction" label is always visible. The whole tile is the link target (at least 48 px).
     - The pointer cursor and a visible focus ring are on the whole tile.
   - **Illustrated entry** (no page). No hover lift, so it does not suggest navigation. It has a visible secondary action, "Enquire about the Ames Room". This goes to `contactHref({intent: 'attraction', item: slug})`, so the enquiry card opens with its category preselected. The short description is shown in full on the entry.
   - **Text entry.** The row shows the name, a one-line description, the format, and the same enquire action.
   - **Never** a dead link or a link to a placeholder page.
4. **Navigation.**
   - "Attractions" becomes a plain link; the mega-menu script and styles are removed.
   - The five-item rule, the order and the mobile sheet stay. The mobile sheet loses only the expand button.
   - The owner decision recorded in `CLAUDE.md` is updated (rule O11).
5. **SEO.**
   - Products without pages get no URL, so there is nothing to redirect today. None are live in production yet.
   - If a product later moves from profile to entry, its URL is added to `redirects.ts` → `/attractions/#slug`. The resolver warns when that happens.
   - The sitemap lists only profile pages. The index page carries `ItemList` structured data for all 17 entries.

**Preserve.**
- Five-item navigation, logo link and mobile menu behaviour.
- Category pages and their gates, `primaryCategory` and flat product slugs.
- Enquiry intent parameters (slugs and enums only).
- The uncropped photo rows, the empty states and the production and preview modes.
- All 17 products visible.

**Inputs needed.** Phase 0 classes (decision D1); decision D3 on the layout. The illustrated entries show a labelled "drawing in preparation" plate until Phase 2 delivers the drawings. That plate is visible in preview only; production shows the entry without a visual.

**Depends on.** Phase 0.

**Acceptance criteria.**
- The mega-menu and mobile groups are gone; the five items are unchanged.
- Every product appears exactly once in the catalogue.
- Profile tiles link to pages; entries never link to a product page.
- Filters work with and without JavaScript; keyboard and screen-reader paths are tested.
- Equal-height rows align to the column 1 and column 12 edges at 1024, 1280, 1440 and 1600 px. Entries stack cleanly at 375 and 768 px.
- `npm run verify` passes, and new resolver tests cover the presentation gate, including "placeholders never count".

**Your review.**
- A preview build at 1440 and 390 px, with screenshots of the catalogue, a filtered state, the hover and focus states, and the header.
- A table showing each product's resulting class.

### Phase 2 — Illustration system: rules, card formats, first drawing set

**Objective.** Turn the four existing drawings into a coherent, varied illustration language: different drawing types, scales and subjects, with an explicit authenticity class. Then produce the first set needed by the catalogue and the profile pages.

**Pages and components.**
- `scripts/artwork/*`, `src/assets/artwork/*` and `src/config/artwork.ts` (registry gains `basis`, `subject`, `type` and `products` fields).
- `Artwork.astro`, which renders the basis label in the caption automatically.
- A new `IllustrationCard.astro` in three formats (illustration doc §9).
- `docs/ILLUSTRATION_CONCEPT_EXPANSION.md`.

**Changes.**
1. **Revised drawing rules** (illustration doc §8):
   - Restrained annotation is allowed: numbered callouts and short labels in the site's text face at one size, with leader lines on a 45°/90° discipline.
   - **Dimensions are only allowed in verified technical drawings.**
   - Line weights stay at three.
   - The blue, violet and grey accents are defined.
   - The 40 KB budget is enforced by the build script.
2. **Authenticity classes**, each shown on the drawing's caption as a short label:
   - **Drawn from photographs** (outer form of an installed product);
   - **Principle diagram** (how an effect or arrangement works; not a design);
   - **Technical drawing** (from company drawings or confirmed dimensions only; none exist today);
   - **Brand artwork**.

   The registry rejects a drawing without a class. The classes can never be swapped or merged.
3. **Card formats** (illustration doc §9): Plate (drawing-dominant), Explainer (drawing plus a 2–3 line explanation) and Index (a small drawing with a name, for entries).
4. **First drawing set** (Batch A in the inventory, illustration doc §10). This covers the catalogue entries and profile pages:
   - Ames Room plan and viewpoint;
   - Beuchet Chair elevation;
   - Tilt Room section;
   - mirrored-polygon plan (Hexagon, Kaleidoscope, Room);
   - Head on a Platter principle section;
   - Mirror Maze principle plan;
   - 9D VR Egg external form (orthographic and isometric).
5. Optimise `motion-theatre.svg` to the size budget (O8) without changing how it looks.

**Preserve.**
- The four existing drawings and their look; ribbon-construction as is.
- The kernel (MIT, unmodified), static SVG by default and the reduced-motion rule.

**Inputs needed.**
- D5: approval of the revised rules and the four authenticity labels.
- Answers to the mirror-maze layout question (illustration doc §10). The Batch A drawings otherwise need nothing new.

**Depends on.** Phase 1 (which entries need drawings, and at what ratio).

**Acceptance criteria.**
- Every drawing has a basis class, caption, accessible description and stays under 40 KB.
- Line weights and colours are consistent across the set, checked on one contact sheet.
- No drawing shows a dimension, mechanism or internal part that is not in the product record.
- Each drawing passes the kernel lint.

**Your review.**
- One contact sheet of all drawings at display size, light and dark.
- Each drawing rendered in its intended card format.
- You approve, reject or ask for changes per drawing before any are placed on pages.

### Phase 3 — Product presentation: attraction pages and illustrated catalogue entries

**Objective.**
- Each profile page reads as one composed product profile: a visitor understands the product from the opening composition.
- Entries in the catalogue get their final drawings.

**Pages and components.**
- `src/pages/attractions/[slug].astro` (restructured).
- New `ProductIntro.astro` and `ProductExplainers.astro`; `Catalogue.astro` (illustrated entries); `PhotoRows` and `Photo` (reused, unchanged).

**Changes. Shared profile structure.**
1. **Opening composition.** One band, aligned to the grid, so the text and the imagery read as one unit:
   - Columns 1–5:
     - the category label;
     - the H1;
     - **the full explanation**: what it is and how guests experience it, in 2–4 short paragraphs from the extended description;
     - an inline metadata line, Structure-style: *Category · Formats · Photographs (n)*;
     - the primary CTA and the email link.
   - Columns 7–12: the lead image group. Its top aligns with the H1 and its bottom with the last text line where proportions allow; otherwise it aligns to the top, without stretching.

   The current separate "In short" column and "What guests experience" band are merged into this band.
2. **Distinctive points.** Directly below, on columns 1–12: a row of 2–3 **explainer cards** (drawing plus a short text, or text only). These cover what makes the product distinctive. Only facts from the record appear here; the verified features become these points.
3. **Photographs.** A numbered image set (01, 02, …) in equal-height rows, with captions. The lightbox stays.
4. **Drawing.**
   - For photo-led profiles: one Plate drawing in a band, with the text column beside it.
   - For photo-plus-drawing profiles: the drawing moves up into the explainer row.
5. **Specifications.**
   - Shown **only** when verified specifications exist, as a definition list.
   - Otherwise: a single sentence in the enquiry band ("Dimensions, capacity and power are given per project. Ask for the specification sheet"). This removes the empty band (O1).
6. **Film**, if any; then related attractions (profile tiles and entries); then the enquiry close.

**Two variants, from the same components.**
- **Photo-led** (Motion Theatre, Haunted House, Jungle Safari, Mirror Maze, Infinite Tunnel):
  - the lead image group is 2–3 photographs;
  - the numbered set is 4–8 photographs;
  - one Plate drawing.
- **Photo plus drawing** (9D VR Egg; later Head on a Platter, Tilt Room and Infinite Hexagon if photographs are confirmed):
  - the lead is one photograph beside one Plate drawing at equal height;
  - the explainer row carries the drawings;
  - there is no numbered set when only one or two photographs exist.

**Illustrated catalogue entries.** The Phase 2 drawings are placed in Index or Plate format, together with the entry's full short description and the enquire action.

**Preserve.**
- One H1 per page; sections labelled by their headings.
- Uncropped photographs; the lightbox; related-attraction logic; the enquiry context parameters.
- No invented specifications. Features appear only if they are in the record.

**Inputs needed.**
- Extended descriptions from Phase 0, for each profile product.
- Without them, a profile cannot pass the word gate and stays an entry. That is the intended behaviour, not a failure.

**Depends on.** Phases 1 and 2.

**Acceptance criteria.**
- On each profile at 1440 px, the opening band explains the product without scrolling past one viewport.
- No empty section anywhere, and no specification band without data.
- Every element starts on a grid edge (column 1, 7 or 4); this is checked by script.
- Both variants are reviewed at all six widths.

**Your review.** Screenshots of the Motion Theatre (photo-led) and 9D VR Egg (photo-plus-drawing) pages before the other four are done. Then the full set.

### Phase 4 — Turnkey & Engineering refinement

**Objective.** The page demonstrates engineering capability through a composed collection of drawings of different types and scales, with no video.

**Pages and components.** `src/pages/turnkey-engineering/index.astro`; Phase 2 card formats; new drawings (Batch B).

**Changes.**
1. **Remove the installation clip** after "How a project runs" (screenshot 2).
   - Recommended: **leave the space empty**, so the stage list ends and the next section begins. The six stages read better uninterrupted.
   - Optional (D7): a "concept to installation" sequence drawing, a horizontal 4:1 band showing one hall at four states. Only if you want it.
2. **Remove the trial clip** from "Technical capabilities" (screenshot 1).
   - The **source video files and media records stay**. The clips remain on product pages and in the gallery unless you decide otherwise.
3. **Rebuild "Technical capabilities" as an engineering sheet**, a sequence of three compositions:
   - **a. Spatial planning.** One large composition across columns 1–8:
     - the Motion Theatre **seating plan** (top-down, new) beside its **longitudinal section** (new), drawn at the same scale and aligned on a shared baseline, as on a drawing sheet;
     - the discipline text on columns 9–12 (hydraulics, pneumatics, mechatronics, electronics, automation, control and animatronics, from the homepage copy).
   - **b. Attraction geometry.** A row of three Explainer cards at equal height:
     - Mirror Maze principle plan;
     - Infinite Tunnel reflection geometry (existing);
     - Haunted House guest-circulation diagram (new).

     Each card has one line on what the drawing shows.
   - **c. Fabrication.** The FRP mould sequence (mould → lay-up → release → finish), as a 4:1 band.
     - Only once the company confirms that this is how they work and supplies one facility photograph (D8).
     - Until then, the "Where it's made" section stays text only, as now.
4. **Header.** Keep the ribbon-construction drawing. Its role is defined as the page's *brand* drawing, so it is the one place the gradient appears. All drawings below it use the restrained palette, which gives the page one visual system rather than unrelated decorations.

**Balance rules.**
- Large and small drawings alternate.
- Drawings never sit side by side with video or photographs in the same band.
- Every drawing has adjacent text that says what it shows. No drawing appears without a reason.

**Preserve.**
- The stage list (numbers, delivery-model tags, confirmation flags), credentials, case studies, the closing enquiry and the ribbon header.

**Inputs needed.**
- D7 (process band: yes or no).
- D8 (FRP process confirmation and a facility photo).
- The answer about the motion-seat movements, needed only if a motion-platform diagram is wanted.

**Depends on.** Phase 2 (rules, formats). It can run in parallel with Phase 3.

**Acceptance criteria.**
- No video on the page.
- At least four different drawing types (section, plan, principle diagram, process) and no repeated theatre cutaway.
- Each drawing carries its basis label.
- The page validates at all six widths; drawings collapse to one column on mobile with readable line weights.

**Your review.** Full-page screenshots at 1440 and 390 px, plus the drawing contact sheet.

### Phase 5 — Global composition and consistency

**Objective.** Apply the Phase 1–4 decisions consistently and fix the remaining minor layout issues, without redesigning pages that work.

**Pages and components.**
- Home (portfolio rows link only to profiles; entries go to the catalogue anchor).
- The category pages, Updates, Contact, the 404 and privacy pages.
- `global.css` spacing tokens and `DESIGN_SYSTEM.md`.

**Changes.**
1. Run an automated alignment audit: every block's left edge on an allowed column line, at four widths. Fix any outliers.
2. Check vertical rhythm: section spacing comes only from `.section` and `.after-head`. Remove any one-off margins.
3. Home: portfolio rows link correctly by product class; decision D6 on the Engineering clip.
4. Updates: decision on the `gallery-01…10` placeholders (O3).
5. Documentation: the design system, CLAUDE.md and the content review.

**Preserve.** Hero, typography, contact and enquiry, gallery behaviour, analytics gating.

**Inputs needed.** D6, and the O3 decision.

**Depends on.** Phases 3 and 4.

**Acceptance criteria.**
- The alignment audit reports zero outliers.
- No horizontal overflow at any width.
- Docs updated.

**Your review.** A before-and-after screenshot pair for each changed page.

### Phase 6 — Video production: inventory, edit plan, rough cut

See `docs/VIDEO_PRODUCTION_WORKFLOW.md` for the details.

**Objective.** Produce an edit plan and a reviewable rough cut of the showcase from footage you supply, without touching the sources.

**Changes.**
- Inventory and contact sheets of the supplied folder.
- A shot list with the best segments.
- An edit decision list (EDL).
- A rough cut at review quality.

**Preserve.** Every source file is read-only. The outputs go to a separate folder outside the repository.

**Inputs needed.**
- The footage folder (D9).
- Music decision (D10).
- Ideally new footage (the workflow doc §3 explains why the current footage limits quality).

**Depends on.** Nothing on the website side; it can start whenever footage arrives.

**Acceptance criteria.** The EDL and rough cut match the agreed running order; the QC report is clean (no black or frozen frames, consistent levels).

**Your review.** You watch the rough cut and mark changes against the EDL timestamps.

### Phase 7 — Video finishing and site integration

**Objective.** Final masters and web versions, placed where they help.

**Changes.**
- Encode the master and web versions.
- Decide the hosting: the full showcase exceeds the self-hosted clip rule, so it needs an external host or a rule change (D11).
- Place it in the agreed slot. The recommendation is Updates and the Home portfolio, as click-to-play, never as a background.
- Optionally, replace product-page clips with per-attraction cuts.

**Depends on.** Phase 6 approval, plus the Phase 3 and 5 layouts.

**Acceptance criteria.**
- Playback works on Chrome, Edge, Firefox, Safari and mobile.
- Poster and text alternative present; no autoplay with sound; the reduced-motion rule respected.
- Production builds include only approved media.

**Your review.** Played in the preview build.

### Phase 8 — Final quality assurance

**Visual.**
- Every page at 375, 390, 768, 1024, 1280, 1440 and 1600 px, with screenshots.
- Alignment audit script; drawing contact sheet; photo-proportion check (rendered ratio equals source ratio, ±0.5%).

**Functional.**
- Navigation and mobile menu; catalogue filters with and without JavaScript; every profile link; every enquire action pre-selecting its category.
- Enquiry send in preview without submitting real data; lightbox; video playback.
- `npm run verify`, `build:preview`, `build:thin`, `build:full`, `check:redirects`.

**Accessibility.**
- Heading order, landmark labels, alt and description text, focus order and visible focus.
- Hover affordances have touch and keyboard equivalents; contrast on drawings with labels; the reduced-motion pass.

**Performance.**
- Page weight per template; drawing sizes (≤ 40 KB each); image formats and `loading`; no video preloading; Lighthouse on Home, Catalogue, one profile and Turnkey.

**Content.**
- Every claim traced in `CONTENT_REVIEW.md`; no unverified feature visible in production; every basis label correct.

**Your review.** The QA report with all results, followed by your sign-off.

---

## 4. Criteria: when a product earns a detail page

> **Revised 20 Dec 2026 (Phase 0), pending your approval.** The criteria below are proposed to be replaced by `ATTRACTION_CONTENT_BRIEF.md` §2. That version has no word count; one photograph plus a product-specific drawing can qualify. The per-product classes in §1.2 are updated by the brief's §4.

A product earns a profile page when **all four** hold. Counting images alone is not enough, which is your requirement.

1. **Shown accurately.** At least one approved photograph that clearly shows this product, with its identity confirmed by the company.
2. **Visually substantial.** Either two or more such photographs showing different aspects (overall, detail, in operation), or one excellent photograph plus at least one product-specific drawing in the "Drawn from photographs" or "Principle diagram" class.
3. **Explained.** A company-sourced description of what it is and how guests experience it ~~of at least about 60 words~~ (no word count: superseded by the Phase 0 decision; judged editorially), plus at least two distinctive points or verified features.
4. **Current.** Confirmed as an active product.

Everything else is an **illustrated entry** (when a credible drawing is possible) or a **text entry**. Each entry has its full short description and an enquire action. Moving a product between classes is a one-line data change; the page appears or disappears with redirects handled automatically.

## 5. What can run now, and what waits for you

| Work | Can start after approval without further input | Waits for |
|---|---|---|
| Phase 0 audit documents | Yes | — |
| Phase 1 navigation, presentation model, catalogue structure | Yes (D1, D3) | — |
| Phase 2 rules, card formats, Batch A drawings | Yes (D5) | Mirror-maze layout answer, for that one drawing |
| Phase 3 page structure and the Motion Theatre and Egg pilots | Yes | Extended descriptions, before the profiles go live |
| Phase 3, the other four profiles | Structure yes | Descriptions; identity answers (maze, tunnel) |
| Phase 4 video removal, plan and section drawings, geometry row | Yes | — |
| Phase 4 FRP band | No | D8 confirmation and a facility photo |
| Phase 5 | After 3 and 4 | D6, O3 |
| Phase 6 | No | Footage folder (D9); music decision (D10) |
| Phase 7 | No | Phase 6 approval; hosting decision (D11) |
| Publishing anything in production | No | Rights approval and `status: published` (your action) |

## 6. Decisions needed from you

| ID | Decision | My recommendation |
|---|---|---|
| D1 | Approve the presentation class of each product (§1.2) | As tabled |
| D2 | Is the 9D VR 6-seat still offered (existing site: "Availability: False")? | Text entry if yes; hidden if not |
| D3 | Catalogue: grouped sections or one flat list | Grouped sections with a filter row |
| D4 | Entry action wording: "Enquire about X" or "Ask about X" | "Enquire about X" (matches "Send Enquiry") |
| D5 | Revised drawing rules: labels allowed, four authenticity classes | Approve |
| D6 | Home Engineering section: keep the trial clip, or use a drawing (the theatre plan and section) | Replace it with the plan and section drawing for consistency with Turnkey |
| D7 | Turnkey: leave the space after "How a project runs" empty, or add a process drawing | Leave empty |
| D8 | FRP: does the company make attractions by open-mould lay-up? Can it supply one facility photo? | Needed for the fabrication band |
| D9 | Video: supply the source folder; ideally new footage (shot list in the workflow doc) | New footage for at least 4 attractions |
| D10 | Showcase sound: silent, clean ambience, or licensed music | Silent web cut; licensed music for the master, chosen by you |
| D11 | Showcase hosting: external host (YouTube or Vimeo unlisted) or relax the self-hosted rule | External host for the full showcase; short self-hosted cuts only |
