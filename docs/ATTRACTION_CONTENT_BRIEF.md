# Attraction content and media brief (Phase 0)

**Prepared:** 20 December 2026.
**Status:** audit and recommendations only. Nothing on the website was changed: no records, publication statuses, media mappings, photographs, videos or code.

This document does three things:
1. It reports what was verified.
2. It recommends a presentation type for each of the 17 attractions, with evidence and a confidence level. **These are recommendations for your approval, not decisions.**
3. It acts as a questionnaire for you or the company. Each product lists its current text, what is sufficient, what is missing and what would make it genuinely good.

The questions are collected in `COMPANY_FACTS_TO_CONFIRM.md` → "Phase 0 audit (20 Dec 2026)".

---

## 1. Evidence used

| Code | Source | Read |
|---|---|---|
| **S1** | The company's existing site, www.megafunamusements.com, re-read on 20 Dec 2026: the 9 product pages, the "all products" listing, the "latest updates" listing and the update pages 59, 60 and 61. The `/products` and `/updates` index URLs now return 410 and 404. Image subjects could not be read from the pages, only their text. | 20 Dec 2026 |
| **S2** | The original photographs and videos supplied on 19 Dec 2026 (`D:\megafun\megafun media\New folder`). Each photograph discussed below was opened and examined for this audit. | 20 Dec 2026 |
| **S3** | The earlier padded legacy images in `media/gallery/`. No originals exist for three of them. | 20 Dec 2026 |
| **R** | The current content records in `src/content/attractions/` and `src/content/media/` (the text written in Nov 2026 from S1). | 20 Dec 2026 |

About S1's "Availability" field:
- Its listing shows "Availability: True/False" for each product.
- The Walk VR page also shows "Pay mode: COD only".
- That suggests a field from an online-shop template, so **"False" may mean "not in stock for direct sale" rather than "no longer made"**. It must not be read as a discontinuation without the company's answer.

---

## 2. Revised criteria for a dedicated product page

This replaces the criteria in `REMAINING_DESIGN_IMPLEMENTATION_PLAN.md` §4, as you asked:
- no word count;
- no requirement for several photographs.

A product earns its own page when a visitor who reads it would come away understanding the product. Concretely, **all four** of the following must hold.

1. **It explains the product.** From company-sourced or company-approved text, the page can answer three questions:
   - **What is it?** The physical thing: a room, a capsule, a walkthrough, a machine.
   - **What do guests experience?** What happens to the visitor, step by step or moment by moment.
   - **What makes it distinctive?** At least one point a buyer could not assume from the name alone. Examples: a format range, a control system, a construction method, a capacity, a planning requirement, a theme range.

   A paragraph that only restates the name ("a room with mirrors that looks infinite") fails, however long it is.
2. **It shows the product truthfully.** At least **one photograph that clearly shows this product**, with its identity confirmed by the company.
   - One excellent photograph is enough if it is paired with a **product-specific drawing**: "drawn from photographs" (class A) or a principle diagram whose principle the company has confirmed (class B).
   - Two or more photographs showing different aspects need no drawing.
3. **Its claims are sourced.** Every feature or specification on the page is either from the company or marked as unverified and kept off the public page.
4. **It is current.** The company confirms it is offered today.

Products that do not meet all four still appear in the catalogue, with an enquiry action:
- **Illustrated entry:** used when a credible drawing is possible, meaning the product's form or operating principle is known from a reliable source.
- **Text entry:** used otherwise.

**Hold** means the product is kept out of the catalogue until a question is answered. It is a recommendation for one product only (the 9D VR 6-seat).

---

## 3. Verification results

### V1. The "Infinity Tunnel" photographs and clip appear to show the Mirror Maze. Confidence: medium–high.

The four photographs and the walk clip mapped to the Infinity Tunnel show the **same installation** as the Mirror Maze panoramas (`IMG_20250707_120034/120041`). The evidence:
- **Arch profile:** identical moulded pointed arch frames, with the same raised keystone panel.
- **Decals:** the same scattered square, cross and circle decals on the frames.
- **Floor:** the floor is divided into **triangles by zig-zag LED strips**. A triangular grid is how mirror mazes are laid out; a single straight tunnel would not need one.
- **Corridor:** looking straight down one line of that grid gives exactly the "tunnel" view in these photographs.
- **Clip:** the walk clip (`infinite-tunnel-walk`) shows the same frames under blue light.
- **Fifth photograph:** the unassigned red photograph (`5-mirror.jpg`) is the same arches again, shot sideways through reflections.

S1 describes the Infinity Tunnel as mirrors and LED lighting that guests "walk through or view". That does not settle the form.

**Consequences, if the company confirms the reading:**
- **Mirror Maze** gains 4 photographs and 1 clip and becomes the strongest illusion profile.
- **Infinity Tunnel** has no photograph of its own. It becomes an illustrated entry, or a photo + drawing profile if V2b's photograph turns out to be it.

**Question Q-ID1:** are the magenta, red, amber and green arch photographs, and the blue walk clip, from the Mirror Maze or from a separate Infinity Tunnel product?

### V2. Three unassigned illusion photographs, plus one unused legacy image

| Photo | What it shows (examined) | Best match | Confidence | Reason |
|---|---|---|---|---|
| `illusion-unassigned-leaning` (legacy `illusion_house.png`) | A man leans forward at a steep angle, hands out, against a wall of coloured triangles. Blue floor. | **Tilt Room** | Medium | The pose is the standard tilt-room photograph. The room's tilt cannot be measured from the photo; it could also be a posed shot in a level room. |
| `illusion-unassigned-hexagon-room` (legacy `mirror_illusion.png`) | A guest in a small six-sided chamber of floor-to-ceiling mirror panels. Hexagonal ceiling light ring; hexagonal blue table. | **Kaleidoscope Illusion** or **Infinite Room** | Low–medium | S1 calls the Infinite Hexagon "an endless hexagonal tunnel", which this is not. A walk-in mirror chamber fits "kaleidoscope" (S1: "specially arranged mirrors… multiplied patterns") or "infinite room". |
| (V2b) Legacy `infinity_tunnel.png`, **not used on the site** | A free-standing hexagonal frame. Through it, a lit hexagonal mirror tunnel recedes endlessly. Photographed in a workshop (roof sheeting visible). | **Infinite Hexagon** ("an endless hexagonal tunnel", S1) | Medium | The wording in S1 matches. It could also be an Infinity Tunnel model. It is a strong photograph, and the workshop setting is evidence of in-house fabrication. |
| `illusion-unassigned-red-reflections` (`5-mirror.jpg`) | The pointed arches of V1, repeated through reflections, shot sideways. | **Mirror Maze** (same installation as V1) | Medium–high | Same frames and decals. |

**Further observation:** the leaning photograph, the hexagon chamber and the Head on a Platter photograph were all taken in **one illusion venue**.
- The same triangle wall is visible behind the hexagon chamber.
- The same gold-hexagon wall print appears behind the platter.
- The same person appears in two of them.

So they probably document one installed illusion house: a project, not three product shoots.

**Question Q-ID2:** which products do these images show? Is the venue a Mega Fun installation that may be named (or must stay unnamed)? May the people shown appear on the site?

### V3. 9D VR Egg seat count: **two seats.** Confidence: high, from the photographs.

- **S1:** the page title says "9D VR – 2 seater Egg model", but the description opens with "9D virtual reality electric motion base, six seats 9D cinema". That sentence matches the 6-seater product's wording, so it is almost certainly copied from it.
- **Photographs:** both (`1-egg.jpg`, `2-egg.jpg`) show **two single-person egg capsules side by side on one shared base**, each with one seat and one headset. One photo also shows a ticketing or operator kiosk.
- **Problem in our record, not the source:** the experience sentence says "Two guests sit in **an** egg-shaped capsule". The photographs show **two capsules, one guest each**. The wording must be corrected when the copy is revised (Phase 3, with approval). The record has not been changed.
- **Still open (Q-EGG):** is the product currently offered? S1 says "Availability: False" (see the note in §1). Is the motion base electric (S1 says so), and how does it move?

### V4. 9D VR Simulator, 6 seats: availability unknown. No visual evidence.

- **S1:** "Virtual reality electric motion simulator with 6 seats capacity". Availability: False. No specifications.
- **Media:** no photograph in the supplied folders, and no legacy image either. Its physical form (a row, two rows, a platform or a cabin) is unknown.

**Recommendation:** Hold until the company confirms it is offered. If it is, list it as a text entry.

**Question Q-6S:** is it offered today? Is there one photograph or brochure image?

### V5. Engineering and specification claims

| Claim (where it appears) | Source status | Verdict |
|---|---|---|
| Motion Theatre: "Motion seating base with three degrees of freedom" (record feature) | S1 states "3DOF Movements in Motion Base" on both theatre pages | **Company-sourced**, so not invented. Which three movements is unknown. Fine as a feature line; a DOF diagram must wait (Q-MT2). |
| Motion Theatre: "Polarised 3D projection" | S1: "Realistic Polarising 3D effects" | Sourced |
| Motion Theatre effects: record lists smoke, snow, bubbles | S1 lists smoke, snow fall, bubbles, thunder, storm, wind, rainfall | Sourced. The record lists **fewer** effects than S1. Expand only once the company confirms the current list. |
| Motion Theatre variants 5D/6D/7D/9D | S1: "5D Theatre" Availability **True**; "5D/6D/7D/9D Theatres" Availability **False**. A legacy image file of the tiered theatre is named `1-9d_with_bgc.png`. | **Unclear** which formats are offered and what distinguishes them (Q-MT1) |
| Motion type (electric, pneumatic or hydraulic) for the theatre | Not stated anywhere | Do not state |
| 9D VR Egg and 6-seat: "electric motion base" | S1 | Sourced |
| Haunted House: carpet area 600 sq ft or above; sensors & PLC | S1: "Carpet Area from 600 Sqft. or above"; "Completely operated with sensors & PLC" | Sourced, kept `verified: false` until the company confirms it for current builds |
| **"3-phase 415 V, 6 kVA"** (open question: which product?) | S1 lists it on **both Haunted House and Jungle Safari** | **Resolved:** it belongs to both. It is not in either record. Add it only after confirmation. |
| Jungle Safari: 800 sq ft or above | S1 | Sourced, unverified |
| Mirror Maze: minimum 600 sq ft; power below 1 kW | S1 | Sourced, unverified |
| Hunter: "omni-directional motion control" | S1: "Mature omni-directional dynamic control system" | Sourced. What it physically means (a moving seat? a moving gun mount?) is unknown. |
| The Walk VR: plank 400 m above a city | S1 | Sourced (it describes the game content) |
| Company engineering disciplines, PLC show control, FRP facility, delivery stages | S1 About text only | Unverified. Already listed in `COMPANY_FACTS_TO_CONFIRM.md` → Capabilities. |

### V6. Our record text that goes beyond, or differs from, the source

These are wording risks in the November records. They will be corrected in Phase 3 copy, with your approval, and not changed now.

| Record | Our wording | S1 says | Risk |
|---|---|---|---|
| Head on a Platter | "A hidden mirror arrangement conceals the guest's body" | "hidden compartments" | Mechanism conflict. The photograph *looks* like the classic mirror table (glass panels between the legs reflect the side walls), but the company's own word is "compartments". Planned drawing A5 must wait (Q-HP1). |
| Infinite Hexagon | "A six-sided mirrored chamber that multiplies guests into endless rings" | "an endless hexagonal tunnel" | Our wording describes a walk-in chamber; the source describes a tunnel. Planned drawing A4 (mirrored polygon) would draw the wrong object. |
| 9D VR Egg | "Two guests sit in an egg-shaped capsule" | (S1 wrong too: "six seats") | Photographs show two one-seat capsules (V3) |
| Ames Room | "its trapezoid shape" | "cleverly distorted shape" | Low. Trapezoid geometry is what defines an Ames room, so it is a correct principle, but not company wording. |
| Face Swap | "through the installation's optics" | "cleverly positioned mirrors" | Ours is vaguer. Mirrors are confirmed; the arrangement is not. |
| Infinite Room | "Mirrored walls and lighting repeat into the distance" | "seemingly infinite reflections" from mirrors and LED lighting | Consistent. Form (room size, shape) unknown. |

---

## 4. Recommended presentation for all 17 attractions

Key:
- **Profile** = its own page.
- **Profile, photo + drawing** = one or two photographs paired with a product drawing.
- **Illustrated entry** = catalogue entry with a drawing and an enquiry action; no page.
- **Text entry** = catalogue entry without a picture; no page.
- **Hold** = not listed until a question is answered.

"Ready" means ready on the evidence today, subject only to rights approval and your approval of the class.

| # | Attraction | Recommended | Conditions before it goes live | Confidence | Evidence in one line |
|---|---|---|---|---|---|
| 1 | 5D–9D Motion Theatre | **Profile, photo-led** | Q-MT1 (which formats), extended description, rights | High | 9 confirmed photos of several installations; S1 text with 3DOF and effects; existing drawing E1 |
| 2 | Haunted House | **Profile, photo-led** | Extended description (scenes, route, duration or capacity if known), Q-HH1, rights | High | 6 strong photos; S1 area, power and control data |
| 3 | Jungle Safari | **Profile, photo-led** | Extended description, Q-JS1, rights | High | 6 photos + animatronic clip; S1 area and power data |
| 4 | Mirror Maze | **Profile, photo-led** | Q-ID1, Q-MM1 (grid), rights | High for the class; medium for which photos belong | 4 photos (8 if V1 is confirmed) + clip; S1 area and power data |
| 5 | 9D VR Egg — 2 Seats | **Profile, photo + drawing** | Q-EGG (offered today?), corrected seat wording, rights | Medium (availability unknown) | 2 clear photos showing form and seating; sourced "electric motion base"; drawing A7 is drawable from the photos |
| 6 | Infinity Tunnel | **Undecided: wait for Q-ID1.** If the arch photos are the maze: **Illustrated entry** (existing drawing E2), or **Profile, photo + drawing** if `infinity_tunnel.png` is this product | Q-ID1, Q-ID2 | Medium | The current photos probably belong to the maze (V1) |
| 7 | Head on a Platter | **Illustrated entry now; profile candidate (photo + drawing)** | The original photograph (current one is 808 × 1080 legacy), Q-HP1 mechanism, current offer, permission for the person shown | Medium | One clear photograph that explains the illusion by itself; principle drawable once the mechanism is confirmed |
| 8 | Tilt Room | **Illustrated entry; profile candidate (photo + drawing)** if the leaning photo is confirmed and a description is supplied | Q-ID2 | Medium | S1 "built at an angle"; probable photo; principle is drawable (A3) |
| 9 | Infinite Hexagon | **Illustrated entry; profile candidate (photo + drawing)** if `infinity_tunnel.png` is confirmed | Q-ID2; correct the record wording (V6) | Medium | S1 "endless hexagonal tunnel"; a probable photo exists |
| 10 | Ames Room | **Illustrated entry** | Current offer | High | Principle sourced in S1 and fixed by the illusion itself (A1). No photograph. |
| 11 | Beuchet Chair | **Illustrated entry** | Current offer | High | S1 "split chair and forced-perspective"; principle fixed by the illusion (A2). No photograph. |
| 12 | Kaleidoscope Illusion | **Text entry now; illustrated entry** if the hexagon-chamber photo is this product or the mirror arrangement is confirmed | Q-ID2, Q-KA1 | Low–medium | S1 "specially arranged mirrors"; walk-in form unknown |
| 13 | Infinite Room | **Text entry now; illustrated entry** once its form is known | Q-IR1 | Low–medium | S1 "seemingly infinite reflections"; room form unknown |
| 14 | Face Swap Illusion | **Text entry** | Q-FS1 (how it works, one photo) | Medium | S1 "cleverly positioned mirrors"; arrangement unknown |
| 15 | The Walk VR | **Text entry** | Q-WV1 (physical set-up, photo) | Medium–high | S1 Availability True; good experience text; no image |
| 16 | Hunter Shooting Simulator | **Text entry** | Q-HU1 (form, photo) | Medium–high | S1 Availability True; feature text; no image |
| 17 | 9D VR Simulator — 6 Seats | **Hold** (text entry if offered) | Q-6S | Medium | S1 Availability False; no image; form unknown |

**Totals:**
- 5 profiles are recommended outright (rows 1–5).
- 3 are profile candidates that could become profiles as soon as one answer arrives (Head on a Platter, Tilt Room, Infinite Hexagon).
- Infinity Tunnel waits on Q-ID1.
- 2 are illustrated entries (Ames Room, Beuchet Chair).
- 5 are text entries, or 6 if the 6-seat is confirmed. Kaleidoscope and Infinite Room are text entries only until their form is known.
- 1 is a hold.

**Changes from the plan's §1.2 table, and why:**
- **Infinity Tunnel:** moved from "profile, photo-led" to *undecided*. Its photographs probably show the Mirror Maze (V1).
- **Infinite Room and Kaleidoscope:** moved from illustrated entry to *text entry for now*. Their walk-in form is not documented, so a "mirrored polygon" drawing would show an assumed shape. That is what your point 4 rules out.
- **Head on a Platter, Tilt Room, Infinite Hexagon:** now named as *profile candidates with one photograph*, following your point 3.
- **Head on a Platter:** its principle drawing (A5) is now blocked on the mechanism question (V6).
- **9D VR Egg:** the "current" condition is added, because S1 shows Availability False.

---

## 5. Attraction-by-attraction audit and questionnaire

For each product:
- **Sufficient:** what can be used today.
- **Missing:** what stops a good presentation.
- **What would make it genuinely good:** what to aim for.
- **Questions:** for you or the company.

Current text is the record wording (R), so the company only needs to correct and extend it.

### 1. 5D–9D Motion Theatre (`motion-theatre`)
**Current text:** "A 3D cinema on a motion seating base, with in-theatre effects, offered in 5D, 6D, 7D and 9D formats." / "Guests watch a 3D film through polarised glasses while the seating base moves in time with the action. Physical effects such as smoke, snow and bubbles are triggered during the film." Features: 3DOF motion base; polarised 3D; smoke, snow, bubbles.

- **Sufficient:**
  - 9 photographs covering several installations: tiered, raised-platform, compact, entrance, seat-row close-up.
  - 2 clips (trials and installation).
  - The S1 description.
  - Drawing E1.
  - This already explains what it is and what guests experience.
- **Missing:**
  - What distinguishes 5D, 6D, 7D and 9D.
  - Which formats are offered today (S1 marks the multi-format page as unavailable).
  - Which three movements the base provides.
  - Typical seat counts or configurations.
  - Whether "Xtreem 5D Theater" signage may be shown.
- **What would make it genuinely good:**
  - A short "formats" explanation in the company's words.
  - The seating plan and section drawings (B1, B2).
  - A planning line (seats per base, rows, typical hall size) if the company has one.
  - One installation named with permission.
- **Questions:**
  - **Q-MT1:** which formats are offered, and what does each add?
  - **Q-MT2:** which three movements (for example pitch, roll and heave)?
  - **Q-MT3:** typical capacities or room sizes?
  - **Q-MT4:** current effects list (S1 also names thunder, storm, wind and rainfall)?
  - **Q-MT5:** "Xtreem 5D Theater": company or client branding? May it be shown?
  - **Q-MT6:** which theatre is in which photograph? (Format and venue, only if they may be named.)

### 2. Haunted House (`haunted-house`)
**Current text:** "A horror-themed walkthrough with sensor-triggered effects." / "Guests follow a route through themed horror scenes; sensors detect them and trigger lighting, sound and figure effects along the way." Specs (unverified): 600 sq ft; sensors and PLC.

- **Sufficient:**
  - 6 strong photographs: façade plus five scenes.
  - The S1 area, power and control data.
- **Missing:**
  - A description beyond one sentence: themes offered, typical scene count or route length, visit duration, whether actors are used, and capacity per hour.
  - The 415 V / 6 kVA figure is not recorded yet.
  - The "Haunted Hospital" question.
- **What would make it genuinely good:**
  - Two or three sentences on how a visit unfolds.
  - A circulation drawing (B3) showing route and trigger points.
  - Confirmed planning data (area, power, control).
  - A usable clip, if brighter footage exists.
- **Questions:**
  - **Q-HH1:** is "Haunted Hospital" the product or one themed installation? Are other themes offered?
  - **Q-HH2:** typical number of scenes, route length, visit time, throughput?
  - **Q-HH3:** confirm 600 sq ft or above; 3-phase 415 V, 6 kVA; sensors and PLC for current builds.

### 3. Jungle Safari (`jungle-safari`)
**Current text:** "A jungle-themed walkthrough with dinosaur, crocodile, gorilla and tiger scenes." / "Guests walk through jungle scenery past themed animal and dinosaur scenes." Spec (unverified): 800 sq ft or above.

- **Sufficient:**
  - 6 photographs.
  - The animatronic crocodile clip.
  - S1 area and power data.
- **Missing:**
  - Which figures move (animatronic) and which are static.
  - Effects (sound, lighting, mist).
  - Visit format and duration.
  - A gorilla photograph: the gorilla is named in the features, but only the "ape man" videos show it, and they are dark.
- **What would make it genuinely good:**
  - A description of the animatronics and effects.
  - The environment plan (B4).
  - A brighter crocodile or gorilla clip.
- **Questions:**
  - **Q-JS1:** which scenes are animatronic, and what effects are included?
  - **Q-JS2:** confirm 800 sq ft or above and 3-phase 415 V, 6 kVA.
  - **Q-JS3:** are the dinosaur scenes part of the Jungle Safari product, or a separate theme?

### 4. Mirror Maze (`mirror-maze`)
**Current text:** "A walk-through maze where mirrors multiply every path and reflection." / "Guests find their way through corridors lined with mirrors, where reflections make the maze appear far larger than it is." Specs (unverified): minimum 600 sq ft; below 1 kW.

- **Sufficient:**
  - 4 photographs from two installations: pointed arches (2025) and round "confetti" arches (older camera).
  - S1 area and power data.
  - If V1 is confirmed: 4 more photographs and the walk clip.
- **Missing:**
  - Grid type.
  - Lighting control (the photos show colour-changing LED arches).
  - Whether the two arch styles are two designs offered.
  - Typical sizes.
- **What would make it genuinely good:**
  - A principle plan of the grid (A6, drawn to the real grid).
  - The two arch designs shown as options, if they are.
  - Confirmed planning data.
- **Questions:**
  - **Q-MM1:** triangular or rectangular mirror grid?
  - **Q-MM2:** are the pointed-arch and round-arch mazes two designs on offer?
  - **Q-MM3:** confirm 600 sq ft minimum and power below 1 kW.
  - **Q-ID1** (V1).

### 5. 9D VR Egg — 2 Seats (`9d-vr-egg-2-seater`)
**Current text:** "A two-seat, egg-shaped virtual-reality motion simulator." / "Two guests sit in an egg-shaped capsule wearing VR headsets while an electric motion base moves the capsule with the ride." *(The experience sentence must become "two capsules, one guest each"; see V3.)*

- **Sufficient:**
  - Two clear photographs: close-up of the form; installed in a themed booth with a kiosk.
  - Form and seating are unambiguous.
- **Missing:**
  - Current offer status.
  - Motion description (movements).
  - Content (ride library), session length, footprint.
  - The kiosk's role.
- **What would make it genuinely good:**
  - Photo + drawing A7 (front, side and isometric views from the photographs).
  - Three or four sourced points: seats, motion, content, footprint.
- **Questions:**
  - **Q-EGG1:** offered today?
  - **Q-EGG2:** how does the base move?
  - **Q-EGG3:** footprint and power, if known?
  - **Q-EGG4:** is the kiosk part of the product (ticketing or operator console)?

### 6. Infinity Tunnel (`infinity-tunnel`)
**Superseded, 27 Dec 2026 (owner):** a walk-through with a turning, patterned wall and no mirrors. Q-ID1 is answered (the arch photographs are the Mirror Maze). Current text: docs/CONTENT_REVIEW.md §8b. The notes below are history.

**Current text:** "A tunnel of mirrors and light that appears to stretch on without end." / "Facing mirrors and lighting create a tunnel that seems to continue endlessly ahead of the guest."

- **Sufficient:**
  - S1 confirms mirrors with "dynamic LED lighting" that guests walk through or view.
  - Drawing E2 explains facing mirrors.
- **Missing:** its own confirmed photograph (V1), and its physical form (walk-through corridor or viewing portal).
- **What would make it genuinely good:** one photograph of the actual product (possibly `infinity_tunnel.png`) plus E2, and a sentence on size and lighting modes.
- **Questions:**
  - **Q-ID1.**
  - **Q-IT1:** walk-through corridor or a viewing portal? Typical length?

### 7. Head on a Platter (`head-on-a-platter`)
**Current text:** "A classic photo illusion: a guest's head appears served on a plate." / "A hidden mirror arrangement conceals the guest's body…" *(S1 says "hidden compartments"; see V6.)*

- **Sufficient:**
  - One clear photograph that shows the effect by itself.
  - S1 confirms the product, with two update pages.
- **Missing:**
  - The original, full-resolution photograph.
  - The mechanism in the company's words.
  - Whether the guest in the photograph may appear.
- **What would make it genuinely good:** the original photo, a principle section (A5) once the mechanism is confirmed, and one sentence on the photo opportunity it creates for venues.
- **Questions:**
  - **Q-HP1:** mirrors under the table, a compartment, or both?
  - **Q-HP2:** the original photograph file, and permission for the person shown.
  - **Q-HP3:** offered today?

### 8. Tilt Room (`tilt-room`)
**Current text:** "A room built on a slant that makes balance and gravity feel wrong." / "The room is built at an angle while its contents appear level, so guests seem to lean impossibly and objects appear to roll uphill."

- **Sufficient:** S1 confirms the principle ("built at an angle"); drawing A3 is possible.
- **Missing:**
  - A confirmed photograph.
  - Our "objects appear to roll uphill" is not in S1. Keep it only if the company confirms.
  - Typical size and tilt angle.
- **What would make it genuinely good:** the leaning photograph confirmed, plus A3, plus a sentence on typical size.
- **Questions:**
  - **Q-ID2** (leaning photo).
  - **Q-TR1:** typical size and tilt angle?
  - **Q-TR2:** do rolling-ball or water effects feature?

### 9. Infinite Hexagon (`infinite-hexagon`)
**Current text:** "A six-sided mirrored chamber that multiplies guests into endless rings." *(S1: "an endless hexagonal tunnel"; see V6.)*

- **Sufficient:** S1 wording; a probable photograph (`infinity_tunnel.png`).
- **Missing:** confirmation, the original photograph, size, and whether guests walk in or look in.
- **What would make it genuinely good:** a confirmed photo plus a class A drawing of the hexagonal frame and its recession.
- **Questions:**
  - **Q-ID2.**
  - **Q-IH1:** is it a frame to look into, or a walk-through? Typical size?

### 10. Ames Room (`ames-room`)
**Current text:** "A distorted room that makes guests appear to grow or shrink as they cross it." / "…its trapezoid shape makes a guest in one corner look like a giant and in the other like a miniature."

- **Sufficient:** the principle is sourced and fixed by the illusion itself, so the A1 drawing is credible without product photographs.
- **Missing:** any photograph, size, and whether the company supplies a fixed camera or viewing point.
- **What would make it genuinely good:** one photograph of two guests in the room, from the viewpoint.
- **Questions:**
  - **Q-AR1:** offered today? Typical size?
  - **Q-AR2:** any photograph?

### 11. Beuchet Chair (`beuchet-chair`)
**Current text:** "A forced-perspective chair that makes one guest look tiny beside another." / "The chair is built in separated parts that line up from one viewpoint…"

- **Sufficient:** S1 confirms "split chair and forced-perspective"; A2 is credible.
- **Missing:** a photograph, and the viewing point and marker arrangement.
- **What would make it genuinely good:** one photograph from the camera point.
- **Question Q-BC1:** offered today? Any photograph?

### 12. Kaleidoscope Illusion (`kaleidoscope-illusion`)
- **Sufficient:** S1 "specially arranged mirrors and lighting effects" that multiply patterns.
- **Missing:** form (walk-in chamber or viewing device), mirror arrangement, and a photograph.
- **What would make it genuinely good:** confirming whether the hexagon-chamber photograph is this product. That would give it a photo and a credible drawing at once.
- **Questions:**
  - **Q-KA1:** form and mirror arrangement?
  - **Q-ID2.**

### 13. Infinite Room (`infinite-room`)
- **Sufficient:** S1 "seemingly infinite reflections" from mirrors and LED lighting.
- **Missing:** form (size, shape, whether mirrored on all sides including floor and ceiling) and a photograph.
- **What would make it genuinely good:** one photograph and a sentence on lighting effects.
- **Question Q-IR1:** form and size? Any photograph?

### 14. Face Swap Illusion (`face-swap-illusion`)
- **Sufficient:** S1 "cleverly positioned mirrors".
- **Missing:** the arrangement (for example a part-silvered glass between two seats with controlled lighting; this is **not** confirmed), and a photograph.
- **What would make it genuinely good:** one photograph of two guests mid-swap, and the arrangement confirmed, so it can become illustrated.
- **Question Q-FS1:** how is it arranged? Any photograph?

### 15. The Walk VR (`the-walk-vr`)
- **Sufficient:** a clear experience description (plank 400 m above a city). S1 Availability True.
- **Missing:** the physical set-up (a real plank prop? fans? floor area?) and a photograph.
- **What would make it genuinely good:** one photograph of a guest on the plank; footprint.
- **Question Q-WV1:** physical set-up and footprint? Any photograph?

### 16. Hunter Shooting Simulator (`hunter-shooting-simulator`)
- **Sufficient:** S1 "omni-directional dynamic control system". Availability True.
- **Missing:** what the machine is (cabinet, seat or platform; number of players), what "omni-directional" moves, the "environmental effects", and a photograph.
- **What would make it genuinely good:** one photograph and two or three concrete features.
- **Question Q-HU1:** form, players, motion and effects? Any photograph?

### 17. 9D VR Simulator — 6 Seats (`9d-vr-6-seater`)
- **Sufficient:** S1 "electric motion simulator with 6 seats capacity".
- **Missing:** current offer (S1 False), form and any image.
- **Question Q-6S:** offered today? If yes, one photograph or brochure image.

---

## 6. Other media questions found in this audit

- **Q-ID3:** Are the videos of a star-field tunnel ride, an Egyptian walkthrough and a religious diorama current products or past projects? S1 has no product pages for them. (Carried over from the media inventory.)
- **Q-RT1:** Rights approval for every photograph and clip. All 43 media records that have a file (photographs, clips and posters) are `rights: pending`. The other 31 records are placeholders without a file.
- **Q-PPL:** Permission for identifiable people. This covers the guest in the platter, leaning and hexagon photographs, which are the same person in two of them.
- **Q-WS1:** May `infinity_tunnel.png`, taken in a workshop, also be used on Turnkey & Engineering as fabrication evidence?

## 7. Proposed adjustments to the plan (for approval with this brief)

1. Replace the plan's §4 criteria with §2 above. A note has been added to the plan pointing here.
2. **Illustration inventory:**
   - **A4** (mirrored polygon) is narrowed to the Infinite Hexagon as a tunnel, and only after Q-ID2. Its Kaleidoscope and Infinite Room variants are deferred until their form is known.
   - **A5** (Head on a Platter) is blocked on Q-HP1.
   - **A6** (Mirror Maze) gains priority if V1 is confirmed.
3. **Video (Phase 6):** the tunnel walk clip may belong to the Mirror Maze (V1).

No other plan content changes.
