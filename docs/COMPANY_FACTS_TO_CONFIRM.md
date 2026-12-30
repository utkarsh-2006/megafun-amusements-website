# Company facts and decisions to confirm

Nothing below is published in production until confirmed, except the contact email and phone. Those are the company's currently published channels and must work from day one. Sources: brief v0.3 §9 and the existing site www.megafunamusements.com (read 17 Nov 2026).

**Discontinued (owner, 28 Dec 2026):** 9D VR Egg — 2 Seats, 9D VR Simulator — 6 Seats, The Walk VR and Hunter Shooting Simulator, with the categories Virtual Reality Attractions and Interactive Entertainment Machines, are removed from the site and the content model. Every old address redirects to `/attractions/` (`discontinued` in `src/config/redirects.ts`; `tests/routes.test.ts` guards it). Do not reuse their slugs. The removed files are archived in `3d-poc/_discontinued-products-2026-12-28/`. Questions about them below (Q-EGG, Q-6S, Q-WV, Q-HU) are closed.

## Owner approval, 21 Dec 2026 (website publication)

The owner confirmed that every company fact, technical claim, product description, engineering capability, service description and specification currently on the website is approved by the company. This closes C1–C11 (including C1, C2, C5 and C6) and every product-specific question (Q-…) for wording already on the site; each claim object now carries `verified: true` and shows its original text. Company descriptor, email, phone and address are `confirmed: true`. Drawing conditions Q-ID1, Q-MM1 and Q-EGG1 are cleared. The questions and claim phrases below are kept as the audit history.

Still open (no value has been supplied, so nothing is published for them): markets / geographies, people / team, social profiles, the "what happens next" response process, and legal sign-off of the Privacy page (analytics stays off). Held products (Infinite Hexagon, Infinite Room, 9D VR 6-Seater) stay out of the public site.

## Contact and identity (`src/config/company.ts`)

| Item | Current value / status | Action |
|---|---|---|
| Enquiry email | `megafunamusements@gmail.com` (from existing site; **rendered**) | Confirm it is the shared enquiry mailbox. A domain address (e.g. enquiries@…) is recommended. |
| Phone | +91 95662 01124 (existing site; **rendered**). The site also lists 080 4803 4870. | Confirm the official number and which one to publish |
| Address | #13D, 4th Street, Reddipalayam Road, Mogappair Industrial Estate, Chennai 600037 (**rendered** with map) | Cross-checked: the site's own map pin (13.086445, 80.167355) reverse-geocodes to "Mogappair West Estate 4th Street", 600037. Confirm the exact wording to publish. |
| Hours | — | **Decided 18 Nov 2026:** working hours are not published anywhere. |
| WhatsApp | +91 95662 01124 (wa.me/919566201124) | **Confirmed 18 Nov 2026** as an official contact number; shown publicly with "WhatsApp Us". |
| Founded | 2010 | **Confirmed 18 Nov 2026**; shown on the homepage. |
| Company description and range | Owner's refined draft in `src/config/homepage.ts` (rendered) | Approve; claims C1–C11 in CONTENT_REVIEW.md §7 |
| Hero headline and lead | Working copy | Approve wording |
| Markets / geographies | Unknown | Supply |
| People / team | None | Supply only if approved for publication |
| Social profiles | None found | Supply official links, if any |
| "What happens next" after an enquiry | Hidden | Confirm the response process |
| Canonical domain | `https://www.megafunamusements.com` (`src/config/build.ts`) | Confirm `www` vs apex |
| Favicon / app icon | Generated from the owner-supplied `favicon.png` (18 Nov 2026) | Done |

## Products (`src/content/attractions/`, all `status: review`)

For every attraction: confirm it is **currently offered**, its name, summary, guest-experience text, features, variants, specifications, suitable venue types, and supply media (see MEDIA_GUIDE).

Specific questions:
- **5D Theatre** and **5D/6D/7D/9D Theatres** are two near-identical pages on the old site. They are merged here as "5D–9D Motion Theatre" with variants 5D, 6D, 7D and 9D. Is that right?
- **9D VR 6-Seater** and **9D VR Egg 2-Seater** both show "Availability: False" on the old site. Are they active? *(20 Dec 2026: the egg's seat count is settled by its photographs: two one-seat capsules on one base. The "six seats" text on the old site is copied from the 6-seater. Availability is still open: Q-EGG1, Q-6S below.)*
- **Illusion attractions** (Tilt Room, Kaleidoscope, Infinity Tunnel, Infinite Room/Hexagon, Head on a Platter, Face Swap, Ames Room, Beuchet Chair) appear only as "updates" on the old site. Are they products Mega Fun builds and supplies?
- "Motion-based attractions" (hydraulic motion platforms, flying theatres) and "VR simulators" are named in the old About text, but no product pages exist. Should they be added?
- *(21 Dec 2026, owner: **customer-copy claim audit.** Every customer-visible sentence with a claim awaiting confirmation is now rewritten from verified facts or withheld, in every build; the original wording, its phrase and question stay in the record (src/lib/claims.ts; reviewer mode lists them per page). Rewritten or withheld:*
  - *Haunted House summary and experience (sensors, lighting/sound/figure effects: Q-HH3); walkthrough drawing caption, "Sensor point" callout and screen-reader description (Q-HH3).*
  - *Jungle Safari summary and experience (gorilla: Q-JS4; dinosaur, crocodile: Q-JS1).*
  - *Hunter summary and experience (omni-directional motion control, environmental effects: Q-HU1).*
  - *9D VR Egg and 6-seater (electric motion base: Q-EGG2, Q-6S).*
  - *Motion Theatre summary (6D/7D/9D formats: Q-MT1), experience (polarised glasses: Q-MT7; smoke, snow and bubbles: Q-MT4); the formats list (Q-MT1). The product name "5D–9D Motion Theatre" is unchanged and still implies the formats.*
  - *Head on a Platter (mirror arrangement: Q-HP1), Infinite Hexagon (chamber, guests inside: Q-IH1), Kaleidoscope (walk-in: Q-KA1), Tilt Room (roll uphill: Q-TR2), The Walk VR (400 metres: Q-WV1).*
  - *Categories: Immersive Theatre Systems (from 5D upward, physical effects), Virtual Reality (electric motion bases), Themed Indoor Attractions (triggered effects).*
  - */attractions/ introduction and search description (manufactured in Chennai: Q-MFG1; installed at the venue: Q-MFG2; manufactures: C1).*
  - *Home portfolio (5D and 7D, simulation theatres, hydraulic platforms, flying theatres, VR simulators, 9D VR equipment, arcade attractions: Q-MT1, C4, Q-EGG1/Q-6S) and engineering (in-house disciplines: C5; FRP facility: C6).*
  - *Turnkey: in-house/partner tags (C2, C5, C6) and the engineering-disciplines, FRP and PLC capability records (C5, C6, Q-HH3) show to reviewers only.*
  - *Updates gallery introduction ("Installed Mega Fun attractions": Q-ID2b); the arch photographs and walk clip detached from Infinity Tunnel and captioned without the product name (Q-ID1).*
  - *Still shown, for the owner to decide: the company positioning C1 ("manufacturer") and C2 (turnkey delivery of every stage) in the Home heading, title, search description, About and Turnkey sections, the Turnkey page's description and stage list, and "What we make" on the empty /attractions/ page.*
  - *Kept because the footage shows it: motion seats that pitch and roll and haze in the trial clips; the moving (animatronic) crocodile.*
- *(21 Dec 2026, owner: technical and factual product **features** are now claims with a `verified` flag, withheld on every page until confirmed, like specifications. Withheld today: Haunted House "Sensor-triggered effects", "PLC-controlled show sequence" (Q-HH3); Motion Theatre "three degrees of freedom" (Q-MT2), "Polarised 3D projection" (Q-MT7), "Smoke, snow and bubble effects" (Q-MT4); 9D VR Egg and 9D VR 6-seater "Electric motion base" (Q-EGG2, Q-6S); Hunter "Omni-directional motion control", "Environmental effects" (Q-HU1); Jungle Safari "Dinosaur, crocodile, gorilla and tiger scenes" (Q-JS4); The Walk VR "Single-guest walk-through format" (Q-WV2). Still shown as descriptive: egg-shaped capsule, two seats (settled by photographs), six seats, VR headset. Not yet gated: summaries and experience paragraphs, which repeat some of these points (e.g. sensors, polarised glasses, formats); confirming the questions above settles them.)*
- *(21 Dec 2026: unverified specifications are now withheld field by field on every page, in preview too, until marked `verified: true`; the values stay in the records.)*
- Specifications currently recorded (all `verified: false`): Haunted House 600 sq ft, sensors + PLC; Jungle Safari 800 sq ft+; Mirror Maze min. 600 sq ft, below 1 kW. Confirm them. *(20 Dec 2026: the old site gives "3 phase, 415 volts – 6KVA" for **both** Haunted House and Jungle Safari. Confirm it for current builds; it is not yet in either record.)*
- Venue suitability for each attraction is blank. This is needed for any Solutions page.

## Categories (`src/content/categories/`, `review`)

**Decided 18 Nov 2026:** mirror mazes, infinite rooms and infinity tunnels are Illusion experiences. Final groups: Illusion experiences (10), Virtual reality simulators (3), Themed walkthroughs (2), Motion theatres (1), Interactive games (1). No empty category is published. Categories with fewer than 3 attractions appear only as sections on /attractions/.

## Venue types (`src/content/venues/`, `review`)

Amusement & theme parks, Malls & multiplexes, Family entertainment centres. The operator-needs text is general industry context. Approve it, and supply **verified planning points** (space, power, capacity, operations) and/or approved related projects.

## Capabilities (`src/content/capabilities/`, `review`, `deliveryModelConfirmed: false`)

| Record | Claimed on existing site | Confirm |
|---|---|---|
| Delivery stages: Concept, Attraction selection, Design & engineering, Manufacturing, Installation, Testing & commissioning | "from concept development … to testing and commissioning" | Which stages are in-house, partner-delivered or externally sourced |
| Engineering disciplines (hydraulics, pneumatics, mechatronics, electronics, automation, control systems, animatronics) | "in-house technical expertise and R&D" | In-house? Evidence? |
| Sensor and PLC show control | product pages | In-house? |
| FRP moulding facility | "in-house FRP moulding facility" | Location, scope, evidence photos |

Also supply quality, safety, warranty and after-sales information. These sections stay hidden until documents support them.

## Evidence not yet available

Projects and installations (with client disclosure permission), credentials and certifications (issuer, validity, permission to display), news articles, the capability profile PDF, and the full media library and its rights.

## Enquiry sending (owner decision, 18 Nov 2026)

The Contact card now sends enquiries through a Cloudflare Pages Function, Turnstile and Resend. **To do before it works in production:** verify the sending domain in Resend; create the Resend API key and Turnstile widget; set the five environment values (see DEPLOYMENT.md); confirm the receiving inbox (`ENQUIRY_TO`). Note: the card collects a name and an optional phone number only, with no email address, so enquiries sent without a phone number cannot be answered. Consider making the phone number required, or adding an email field.

## Legal / analytics

- The Privacy page (`src/pages/privacy.astro`) describes only how the site works. It needs company and legal review, then set `legalApproved = true`.
- Analytics provider: **Plausible** is recommended (cookieless, custom events, works with static Cloudflare hosting). Approve the provider, add it to Privacy, then set `analytics.approved = true` and the `PUBLIC_ANALYTICS_*` variables.
- News owner and publishing cadence.

## Structural decisions to sign off (brief §9.2)

- The numeric thresholds in `src/config/gates.ts` (the v0.3 defaults, unchanged).
- English only. The hosted-form review trigger (§7.5).
- **Interpretation:** venue pages publish only when the Solutions index is live (at least 2 passing).
- **Owner decision, 17 Nov 2026:** a fixed five-item navigation (Home, Attractions, Turnkey & Engineering, Updates, Contact). The Company page merged into Home. News is now `/updates/`. Credentials moved into Turnkey. This supersedes brief §3 navigation gates for those items.
- **Redirects:** old product URLs 301 to the product page, or to `/attractions/` while that product has no page. Unpublished-section URLs (gallery, updates) are skipped until the destination exists.
- **Hosting:** Cloudflare's docs now recommend Workers static assets for new projects. This static `dist/` deploys to either; Pages is used here as the brief specifies (see DEPLOYMENT.md).

## Media identification and rights (added 19 Dec 2026)

See `docs/ORIGINAL_MEDIA_INVENTORY.md` for the full list. In short:
- Rights confirmation for every photograph and clip now on the site. All are `rights: pending`, so preview shows them and production does not.
- Is "Xtreem 5D Theater" Mega Fun's branding or a client's? Is "Haunted Hospital" the product name or one installation?
- Do the arch-tunnel photographs show the Infinity Tunnel (not the Infinite Room)? Are both sets of maze photographs the Mirror Maze?
- Identify three illusion photographs that are not tied to a product yet (probably Tilt Room, Infinite Hexagon and Infinite Room).
- Which three movements does the motion seating base provide? This is needed for a motion-seat drawing. *(The "3DOF" claim itself is company-sourced: the old site says "3DOF Movements in Motion Base".)*
- Are the star-field tunnel ride, the Egyptian-themed walkthrough and the religious diorama (videos only) current products or projects?

## Phase 0 audit (added 20 Dec 2026)

Full evidence, recommendations and per-product detail: `docs/ATTRACTION_CONTENT_BRIEF.md`. Nothing on the site was changed. The question IDs match that brief.

### Identity of photographs and clips (highest priority: they decide which products can have pages)

| ID | Question | Current reading (confidence) |
|---|---|---|
| Q-ID1 | Are the magenta, red, amber and green arch photographs and the blue walk clip (now mapped to the **Infinity Tunnel**) actually the **Mirror Maze**? | **Answered, 27 Dec 2026 (owner): the Mirror Maze.** Captions corrected. |
| Q-ID2 | Leaning-man photograph: Tilt Room? Hexagonal mirror chamber photograph: Kaleidoscope or Infinite Room? Hexagonal light tunnel in a workshop (`infinity_tunnel.png`, unused): Infinite Hexagon? | **Partly answered, 27 Dec 2026:** the leaning and chamber photographs are larger frames of the pictures the owner supplied as Tilt Room and Clone Room. Workshop light tunnel: Infinite Hexagon (medium), still open |
| Q-ID2b | The platter, leaning and hexagon-chamber photographs were taken in one illusion venue. Is it a Mega Fun installation, may it be named, and may the person shown appear? | — |
| Q-ID3 | Is the "GRS tunnel ride" film (walkway through a tunnel of coloured light lines) the **Infinity Tunnel**, or a different product? It is shown on the Illusion Experiences page without a product name until confirmed. | **Answered, 27 Dec 2026: the Infinity Tunnel** (the owner approved it as the reference for the 3D model). Named on the site. |
| Q-CR1 | **Clone Room** (added from the owner's 21 Dec list and photograph): is it a separate product from the Infinite Hexagon and Kaleidoscope, and is it currently offered? | **Answered, 27 Dec 2026 (owner):** listed as its own attraction, separate from the Kaleidoscope |
| Q-MM4 | `6-mirror.jpg` (stone-coloured pointed arches, red carpet): is this a Mega Fun installation? It closely resembles a well-known mirror maze abroad; held, not shown. | — |
| Q-JS5 | `Jungle_101.png` (photo-real T-rex among sunlit palms): is this a Mega Fun figure? It differs from every Jungle Safari photograph; held, not shown. | — |
| Q-ID3 | Star-field tunnel ride, Egyptian walkthrough, religious diorama (videos only): current products or past projects? | — |
| Q-WS1 | May the workshop photograph (`infinity_tunnel.png`) also be used as fabrication evidence on Turnkey & Engineering? | — |

### Availability (the old site shows an "Availability" field that may mean stock, not discontinuation)

| ID | Product | Old site | Question |
|---|---|---|---|
| Q-EGG1 | 9D VR Egg — 2 Seats | False | Offered today? |
| Q-6S | 9D VR Simulator — 6 Seats | False | Offered today? If yes, one photograph or brochure image. Recommended: hold until answered. |
| Q-MT1 | 5D–9D Motion Theatre | "5D Theatre" True; "5D/6D/7D/9D Theatres" False | Which formats are offered, and what does each add? |
| — | Nine illusion products (Ames, Beuchet, Tilt, Kaleidoscope, Infinity Tunnel, Infinite Room/Hexagon, Head on a Platter, Face Swap) | Listed only as "updates" | Still open from November: are they current products? |

### Product facts needed for a good presentation

| ID | Product | Question |
|---|---|---|
| Q-MT2–6 | Motion Theatre | Which three movements; typical capacities or room sizes; current effects list (old site also names thunder, storm, wind, rainfall); "Xtreem 5D Theater" branding permission; which theatre is in which photograph |
| Q-HH1–3 | Haunted House | "Haunted Hospital": product or one theme; scenes, route, visit time, throughput; confirm 600 sq ft, 415 V 6 kVA, sensors & PLC |
| Q-JS1–3 | Jungle Safari | Which scenes are animatronic and which effects are used; confirm 800 sq ft and 415 V 6 kVA; are the dinosaur scenes part of this product |
| Q-MM1–3 | Mirror Maze | Triangular or rectangular grid; are the pointed-arch and round-arch mazes two designs on offer; confirm 600 sq ft and below 1 kW |
| Q-EGG2–4 | 9D VR Egg | How the base moves; footprint and power; is the kiosk part of the product |
| Q-IT1 | Infinity Tunnel | It is a walk-through (its film shows it). Still open: typical length and other sizes; what the outside looks like. The 3D figure estimates both |
| Q-HP1–3 | Head on a Platter | **Mechanism: the old site says "hidden compartments", our record says mirrors.** Which is it? Until answered the site says only that the body is hidden (27 Dec 2026). Original photo file; permission for the person shown |
| Q-TR1–2 | Tilt Room | Typical size and tilt angle; do rolling-ball or water effects feature (our record says objects "roll uphill"; the old site does not; withheld from visitors since 27 Dec 2026) |
| Q-IH1 | Infinite Hexagon | Look-in frame or walk-through; size. (Old site: "an endless hexagonal tunnel"; our record wrongly says "chamber".) |
| Q-AR1–2 | Ames Room | Typical size; any photograph |
| Q-BC1 | Beuchet Chair | Any photograph |
| Q-KA1 | Kaleidoscope | Form and mirror arrangement. Do guests walk in, or look through an opening as in the photograph? "Walk-in" withheld since 27 Dec 2026 |
| Q-IR1 | Infinite Room | Form and size; any photograph |
| Q-FS1 | Face Swap | How the mirrors are arranged. The photograph shows horizontal strips; is that how guests always see it? |
| Q-WV1 | The Walk VR | Physical set-up (plank prop, fans) and footprint; any photograph |
| Q-HU1 | Hunter | Form, number of players, what moves, which effects; any photograph |
| Q-MT7 | Motion Theatre | Is the projection polarised 3D in every format (claim from the old site; withheld until confirmed) |
| Q-JS4 | Jungle Safari | Is a gorilla scene part of the product? The photographs show dinosaur, crocodile and tiger scenes only (feature withheld until confirmed) |
| Q-WV2 | The Walk VR | One guest at a time, or more? (feature withheld until confirmed) |
| Q-MFG1 | Company | Where are the attractions made: in Chennai (a workshop or the FRP facility), elsewhere or by partners? ("manufactured in Chennai" withheld from /attractions/) |
| Q-MFG2 | Company | Does Mega Fun install every attraction at the venue itself? ("installed at the venue" withheld from /attractions/) |

### Photographs still needed (in order of value)

1. The **original files** of the three legacy illusion photographs (platter, leaning, hexagon chamber) and of `infinity_tunnel.png`.
2. One photograph each of: Ames Room, Beuchet Chair, Kaleidoscope, Infinite Room, Face Swap, The Walk VR, Hunter, and the 9D VR 6-seat (if offered).
3. A larger photograph of the Infinity Tunnel (the one on the site is 500 px wide), and one of its outside.
4. A brighter Jungle Safari gorilla scene and a brighter Haunted House clip, if any exist.
5. FRP facility photographs (open since November).

### Record wording to correct later (Phase 3, with approval; not changed now)

- 9D VR Egg: "Two guests sit in an egg-shaped capsule" → two capsules, one guest each.
- Infinite Hexagon: "chamber … rings" → tunnel, per the old site.
- Head on a Platter: "hidden mirror arrangement" → the company's confirmed mechanism.
- Tilt Room: "objects appear to roll uphill" → keep only if confirmed.

