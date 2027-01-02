# Content review

Every piece of copy and every factual claim on the site, with where it lives, where it came from and its approval state. It is written for the owner's personal review. Snapshot: 18 November 2026 (fourth pass: owner decisions on working hours, WhatsApp, establishment year and illusion categorisation).

**Legend**
- ✅ **Verified**: cross-checked against a primary source (still yours to approve).
- ⚠️ **Awaiting verification**: from the existing website or your supplied draft, not yet confirmed.
- ✍️ **Working copy**: written for this site (headings, interface text). It contains no new facts, but needs your approval of wording.
- 🚫 **Not available**: no source exists; the section stays hidden.

**Sources**
- **[S1]** Existing site www.megafunamusements.com: home and About text, product pages, updates list (read 17 Nov 2026).
- **[S2]** The existing site's map link `/mapview/13-086445395696511/80-16735468059778`.
- **[S3]** OpenStreetMap Nominatim reverse geocode of the [S2] coordinates.
- **[S4]** Existing site WhatsApp widget: `<span id="whatsapp-number">919566201124</span>` (home page HTML).
- **[D]** Owner decisions, 18 Nov 2026: no working hours; WhatsApp +91 95662 01124 official; established 2010; mirror mazes, infinite rooms and infinity tunnels are Illusion Experiences.
- **[D]** Owner decisions, 18 Nov 2026: no working hours; WhatsApp +91 95662 01124 official; established 2010; mirror mazes, infinite rooms and infinity tunnels are Illusion Experiences.
- **[O]** Your refined company draft, supplied 17 Nov 2026. It is based on [S1].
- **[B]** Project brief v0.3.

**Where to edit**
| What | File |
|---|---|
| Homepage company copy, H1, SEO title and description | `src/config/homepage.ts` (`approved: false` → `true` removes the preview flags) |
| Contact details, address, map pin, WhatsApp, founding year | `src/config/company.ts` (`confirmed: true` per fact) |
| Products, categories, venue types, capabilities | `src/content/**` (`status: published`) |
| Gallery images | `src/content/media/**` (`gallery: true`, `rights: approved`) |
| Other page headings and leads | the page files named below |

**What renders in production today:** Home (all company copy, including Established 2010), Attractions (empty state), Turnkey & Engineering (empty state), Updates (empty updates and gallery states), Contact (email, phone, WhatsApp, address, map, enquiry), Privacy. Preview builds also show the 17 products, categories, venue types, capability records and gallery placeholders. Working hours are not shown anywhere [D].

---

**Discontinued (owner, 28 Dec 2026):** 9D VR Egg — 2 Seats, 9D VR Simulator — 6 Seats, The Walk VR and Hunter Shooting Simulator, with the categories Virtual Reality Attractions and Interactive Entertainment Machines, are removed from the site and the content model. Every old address redirects to `/attractions/` (`discontinued` in `src/config/redirects.ts`; `tests/routes.test.ts` guards it). Do not reuse their slugs. The removed files are archived in `3d-poc/_discontinued-products-2026-12-28/`.

## 1. SEO titles, meta descriptions and headings (extracted from the built pages)

| Page (URL) | SEO title | Meta description | H1 | H2 headings |
|---|---|---|---|---|
| `/` | Amusement Attractions Manufacturer & Turnkey Projects \| Mega Fun Amusements | Chennai-based amusement attractions manufacturer: immersive theatres, themed indoor attractions and illusion experiences, with turnkey solutions from concept to commissioning. | Amusement Attractions Manufacturer \| Innovative Entertainment Solutions \| Turnkey Projects | About Mega Fun Amusements · Our Attraction Portfolio · Planned around the venue · Engineering Expertise & Innovation · Complete Turnkey Amusement Solutions · Creating Memorable Entertainment Experiences · Have a venue or project in mind? |
| `/attractions/` | Attractions \| Mega Fun Amusements | The attractions Mega Fun Amusements manufactures and supplies, grouped by format, with details for each attraction. | Our Attractions | Themed Indoor Attractions · Immersive Theatre Systems · Illusion Experiences · Not sure which attraction fits? |
| `/attractions/category/illusion-experiences/` | Illusion Experiences \| Mega Fun Amusements | Walk-in illusion rooms and photo installations that play with perspective, reflection and scale. | Illusion Experiences | Ames Room · Beuchet Chair · Face Swap Illusion · Head on a Platter · Infinite Hexagon · Infinite Room · Infinity Tunnel · Kaleidoscope Illusion · Mirror Maze · Tilt Room · Have a venue or project in mind? |
| `/attractions/mirror-maze/` | Mirror Maze \| Mega Fun Amusements | A walk-through maze where mirrors multiply every path and reflection. | Mirror Maze | What guests experience · Planning and installation · Related attractions · Planning a venue with Mirror Maze? |
| `/turnkey-engineering/` | Turnkey & Engineering \| Mega Fun Amusements | How Mega Fun Amusements helps plan attraction projects: choosing attractions, laying out the venue, and the stages from concept to opening. | Planning and developing attraction projects | Spatial Planning · How We Work (preview) · Engineering & Manufacturing (preview) · Have a venue or project in mind? |
| `/updates/` | Updates & Gallery \| Mega Fun Amusements | Company updates, announcements and a photo gallery from Mega Fun Amusements. | Company updates | No updates published yet · Gallery · Have a venue or project in mind? |
| `/contact/` | Contact \| Mega Fun Amusements | Contact Mega Fun Amusements: send an enquiry from this page, email, phone or WhatsApp us, and find our Chennai office. | Discuss a project, or just get in touch | Your enquiry · Office location |
| `/privacy/` | Privacy \| Mega Fun Amusements | How the Mega Fun Amusements website handles information. | Privacy | Enquiries sent from the contact page · WhatsApp · Cookies · Analytics · Videos · Map · Hosting · Questions |
| `/(404)` | Page not found \| Mega Fun Amusements | The page you were looking for could not be found. | This ride doesn’t exist. |  |


Product, category and article pages take their title and description from each record (`seo` fields, otherwise name + summary).

---

## 2. Homepage `/` — body copy (`src/config/homepage.ts`)

The supplied draft is used as written. Its six parts map to these sections:

| # | Section | Copy | Status |
|---|---|---|---|
| 1 | Hero — H1 | "Amusement Attractions Manufacturer \| Innovative Entertainment Solutions \| Turnkey Projects" (the large visual line below it, "Attractions, engineered to thrill.", is a styled tagline, not a heading) | [S1] page title / ✍️ |
| 1 | Hero — lead | "Engineering Innovation. Creating Extraordinary Entertainment Experiences." | [S1] tagline, ⚠️ |
| 2 | About Mega Fun Amusements | "Mega Fun Amusements is an amusement attractions manufacturer and turnkey solutions provider based in Chennai, India. The company specialises in the design, engineering, manufacturing, installation and commissioning of amusement attractions and entertainment systems." / "Serving amusement parks, theme parks, shopping malls, multiplexes, Family Entertainment Centres (FECs) and other leisure destinations, we develop entertainment solutions suited to different spaces, audiences and operational requirements." | [O] ⚠️ claims C1–C3 |
| 2 | — facts panel | Established 2010 · Based in Chennai, India · Attractions listed (count, once products publish) | 2010 ✅ [D]; Chennai ✅ [S1][S2][S3]; count is derived |
| 3 | Our Attraction Portfolio | Intro: "Our product portfolio covers a diverse range of immersive and interactive entertainment experiences, including:" then 4 groups: **Immersive Theatre Systems** — 3D, 5D and 7D theatres, simulation theatres and immersive cinema experiences…; **Motion-Based Attractions** — hydraulic motion platforms, flying theatres and advanced motion simulation systems…; **Themed Indoor Attractions** — "Haunted houses, jungle safari experiences and other themed walkthrough attractions."; **Illusion Experiences** — "Mirror mazes, infinite rooms, infinity tunnels and other illusion attractions." (split out of your Themed Indoor text per [D])| [O] ⚠️ C4. Rows link to attraction groups only when those groups are published. **Motion-Based Attractions** is not shown on Home since 2 Jan 2027 (owner); its text is kept in `homepage.ts` (`onHome: false`). Three rows show. |
| — | Where they go (preview only, from venue records) | "Planned around the venue" / "Different venues ask different questions about space, guest flow and operation." | ✍️ |
| 4 | Engineering Expertise & Innovation | One sentence (engineering and product development are central), then "Our in-house technical capabilities encompass" with hydraulics, pneumatics, mechatronics, electronics, automation, control systems and animatronics as a list; wording unchanged. Two further paragraphs (integration of disciplines; in-house FRP moulding facility) are kept in the file but not displayed since 2 Jan 2027 (owner) | [O] ⚠️ C1, C5 |
| 4a | Engineering film | Left Home on 2 Jan 2027 (owner). It plays on Turnkey & Engineering only, with the homepage portfolio's Motion Theatre picture as its thumbnail. The earlier Home thumbnail (`src/assets/showcase/`) is kept but unused. | — |
| 5 | Complete Turnkey Amusement Solutions | First paragraph: concept development and attraction selection through design, engineering, manufacturing, installation, testing and commissioning. Then the stage names (from capability records) under Plan / Develop / Deliver, beside a room drawing captioned "Illustrative drawing. Not to scale.", and links to the Turnkey page's sections. The second paragraph (working with customers on space, audience, operations and objectives) is kept but not displayed since 2 Jan 2027 (owner) | [O] ⚠️ C2 |
| 6 | Creating Memorable Entertainment Experiences | Two paragraphs: "We believe successful entertainment destinations bring together…" / "By combining attraction development, technical expertise and turnkey project capabilities, Mega Fun Amusements aims to help operators, developers and investors…" | [O] statement of aim, ✍️ |
| — | Enquiry close (shared) | "Have a venue or project in mind?" / "Tell us about the site, the audience and the timeline. We will prepare a draft email you can review and send." | ✍️ |

The closing tagline of your draft ("Mega Fun Amusements — Engineering Innovation. Creating Extraordinary Entertainment Experiences.") appears once, as the hero lead, rather than twice.

**Repetition check (automated scan of every built page):** in the production build, no paragraph over 70 characters appears on more than one page, apart from the shared enquiry call to action. In the preview build, the only repeats are the development-placeholder labels on image slots. The Attractions index now shows a category's short summary when that category has its own page, so the full description appears only once. Home carries the company overview; Turnkey & Engineering shows stage and capability *records* (one line each), not the homepage paragraphs; Attractions shows products.

---

## 3. Other pages — body copy

### Attractions `/attractions/`
- (20 Dec 2026, Phase 1) H1 "Our Attractions"; meta line "{n} attractions in {n} groups" (computed).
- Statement: "Motion theatres, themed walkthroughs and illusion attractions, manufactured in Chennai and installed at the venue." ✍️ ("manufactured" ⚠️ C1; "in Chennai" — the company is Chennai-based [S1], where it manufactures is not separately confirmed ⚠️ C1; "installed at the venue" ⚠️ C2)
- Group text is each category's `summary`; entry text is each product's `summary`. Entries without a page carry "Enquire about {name}" / "Enquire"; drawings carry "Illustration of how it works; not a photograph."
- Superseded: the previous H1 "Attractions built around the guest experience" and its lead "What we manufacture and supply…".
- Empty state (production today): "Our attraction catalogue is being prepared" / "Detailed attraction pages will appear here once product information and photographs are approved. Ask us about a specific attraction in the meantime." ✍️
- The separate Gallery section was removed from attraction pages. Product photographs now sit with each product: the lead image plus a row of thumbnails under it, all opening in the image viewer.

### Attractions catalogue — presentation (21 Dec 2026)
- Presentation pictures (28 Dec 2026, owner): the homepage portfolio and the main catalogue show renders of the approved 3D models instead of photographs. Their descriptions for screen readers are in `src/config/presentation.ts`, each begins “3D render” and describes only what the picture shows. No visible copy changed.
- Category order: Themed Indoor Attractions, Immersive Theatre Systems, Illusion Experiences (last). Filters and the contact form's category list follow it.
- No review or classification badges on screen (removed: "Awaiting approval", "Needs confirmation", "Principle diagram", "Not to scale", "Not a photograph", "Photograph(s)" caption suffixes, "Photographs awaiting supply"). They show only in reviewer mode on preview builds. Drawing classes: src/config/artwork.ts; captions that explain an illustrative drawing in words are unchanged (theatre plan, walkthrough layout, maze).
- Features withheld until confirmed: see docs/COMPANY_FACTS_TO_CONFIRM.md (21 Dec 2026 note).

### Attraction detail `/attractions/{slug}/`
Phase 3 (21 Dec 2026, in review). Fixed headings ✍️: "What guests experience", "Photographs", "Film" ("Short clips of the {name}, without sound."), "Specifications" (only when the record has specifications), "Where it’s installed", "More {category}". Record column labels: Category, Format(s), Features, Suitable venues. Drawing section headings come from the drawing registry: "Seating and Room Layout" (Motion Theatre), "Form and Installation" (9D VR Egg, preview only until Q-EGG1), "Planning the Route" (Haunted House), "How It Works" (Mirror Maze, preview only until Q-ID1/Q-MM1). Drawing captions and classes: docs/ILLUSTRATION_CONCEPT_EXPANSION.md §13. Enquiry close: "Planning a venue with the {name}?"; when no specifications are published its lead is "Detailed specifications and installation requirements are shared on request, matched to your site. Tell us about the site, the audience and the timeline." (the first sentence is the earlier approved wording). Figure captions use each photograph's own caption. All product facts are in §4. *Superseded:* "Available formats and variants", "Planning and installation", "Need full technical specifications?".

### Turnkey & Engineering `/turnkey-engineering/` (rebuilt 21 Dec 2026; plan: docs/TURNKEY_PAGE_PLAN.md; copy: `pageCopy.turnkey`)
- H1 shown: "Planning and developing attraction projects" ✍️. Withheld original "One partner from first idea to opening day" (C2).
- Lead: "We help venue owners and developers plan attraction projects: which attractions suit the space and its visitors, how they fit together, and how a project moves from the first idea to opening day." ✍️ (C7-type process description).
- **Spatial Planning:** body paragraph plus four considerations (Attractions, Space, Audience, Circulation) ✍️. Drawing `venue-planning` (Study A, approved by the owner 30 Dec 2026; on this page only since 2 Jan 2027). Caption: "Illustrative venue concept. Not a built project, and not to scale." Text inside the drawing: "AMUSEMENT VENUE / SPATIAL PLANNING / MF-SP-01" only.
- **How We Work** (only when stage records are publishable; preview today): six stage records on the stage diagram, grouped Plan / Develop / Deliver (a reading aid, not a claim about who delivers). Lead shown: "Every attraction project moves through these six stages… Tell us where yours stands." ✍️. Withheld: "A project can join at any of them" (C2). Delivery-model tags are reviewer-only.
- **Engineering & Manufacturing** (only when the company film or a confirmed capability can be shown; preview today, because the film is `rights: pending`): the YouTube compilation `showcase-compilation` (on this page only since 2 Jan 2027). Lead: "Engineering is easiest to judge in a finished attraction. This film was recorded inside several Mega Fun attractions." ✍️. "Seen in the film" links to Illusion Experiences, Haunted House and Jungle Safari, with notes taken from the record's text alternative. Withheld: in-house disciplines (C5) and FRP facility (C6). The capability records (disciplines, PLC/show control, FRP) are reviewer-only until confirmed. The two Motion Theatre clips no longer appear on this page.
- SEO description shown: "How Mega Fun Amusements helps plan attraction projects…" Withheld: "delivers attraction projects" (C2).
- Production today: Introduction, Spatial Planning and the enquiry. The "Delivery details are being confirmed" box is removed.

### Updates `/updates/` — two sections
1. **Company updates**: H1 "Company updates"; lead "Dated announcements on new attractions, projects and company developments, followed by our photo gallery."; empty state "No updates published yet". No articles exist 🚫.
2. **Gallery**: H2 "Gallery"; text "Photographs of our attractions, workshop and installations. Select any image to view it larger."; empty state "Photographs coming soon" (production today). Ten awaited images from the old site's gallery page (unlabelled, rights unknown) are recorded as `gallery-01…10` with `rights: pending`, so they show only as placeholders in preview. "Workshop" in the gallery text assumes facility photos will be supplied; edit if not.

### Contact `/contact/` — two sections (18 Nov redesign)
1. **Contact & enquiry**
   - **Left (information only):** H1 "Discuss a project, or just get in touch"; paragraph "Choose the type of attraction you're interested in, add your name and send your enquiry straight from this page. Or reach us directly by email, phone or WhatsApp."; email, phone, WhatsApp (+91 95662 01124).
   - **Right (enquiry card):** "Your enquiry". "Select attraction category" lists the five classifications (§4); "Any / not sure yet" is the default. Then Your name * and Phone number (optional), To "Mega Fun Amusements team", the Subject, a letter-style preview, **Send Enquiry** and **WhatsApp Us**.
   - **Note under the buttons:** "Your enquiry is sent directly to our team from this page. Add a phone number so we can call or message you back. WhatsApp opens with the same message for you to send."
   - **Generated email** (example): Subject "Project enquiry — Illusion Experiences — Asha Rao". Body: "Hello Mega Fun Amusements team," / "I'd like to discuss a project involving your Illusion Experiences." / "Please contact me on +91 98765 43210 to discuss the details." / "Kind regards, Asha Rao, +91 98765 43210". The wording varies with the enquiry type passed from the linking page (project, specification, existing customer, general). ✍️
   - **Status messages:** "Sending your enquiry…", "Thank you, {name}. Your enquiry has been sent to our team.", "Please check the highlighted fields.", "We couldn't verify the request…", "Sending from this page isn't available right now…", "Your enquiry couldn't be delivered…" ✍️
2. **Office location**: H2 "Office location", plus the map, address, Google Maps directions and the OpenStreetMap link. No working hours [D].

### Privacy `/privacy/`
Describes how the site works: the enquiry card (what is sent when the visitor presses Send Enquiry, routed through Cloudflare and Resend to the company inbox, no copy kept by the site, and Cloudflare Turnstile's human check), the WhatsApp option [D], no cookies of its own, analytics off, click-to-load video, the OpenStreetMap map and hosting. **Legal review still pending** for the page as a whole; it makes no compliance claims.

---

### All product pages (owner, 25 Dec 2026)

Haunted House, Jungle Safari and the Motion Theatre share one composition. "Discuss this attraction", "Request specifications" and "Prefer email?" are removed from the opening; "Email about this attraction", with an envelope icon, stands under the summary. The Specifications section is removed from the pages (Haunted House: carpet area, control; Jungle Safari: area); the values stay on the records.

**2 Jan 2027, "On its ground":** the seven attraction pages are recomposed. Wording is unchanged, except that the product's name no longer repeats above "Photographs & Videos".

### Motion Theatre 3D model (25 Dec 2026, in review)

Motion Theatre page only. Source for the seating: photographs and video of one installed theatre (`3d-poc/motion-theatre-installation/00_docs/EVIDENCE.md`).
- Title strip: "Complete installation, 32-seat arrangement" and "3D model built from photographs. The screen’s size, its position and the film are illustrative." ✍️ That seat numbers and room size differ between installations is said in the "Seating and Room Layout" caption.
- Component notes (Seats, Lap belt, Hand grips, Motion base, Foot bar, Safety rail, Projection screen) and view notes: `src/scripts/installation/views.js` ✍️. Sources: the photographs, the experience paragraphs and features in §4, and the render captions they replace. No dimensions, mechanisms or performance claims.
- "What guests experience" stands directly under the viewer, with the two paragraphs from §4 unchanged. The three-render section is removed. The opening's "Discuss this attraction", "Request specifications" and "Prefer email?" are removed on this page only (owner, 25 Dec 2026).
- 25 Dec 2026 (owner): its text is on columns 1–5 and the record's facts start at column 7 (Edge B), so one free column separates them from 1024px. Each value starts 40px after the longest label there; stacked below 1024px. The email link carries an envelope icon.

### Jungle Safari 3D room (25 Dec 2026, in review)

Jungle Safari page only. Every figure in the room is illustrative; its selection and quantity are not a product specification.
- "What guests experience" on this page ✍️: a path through an indoor jungle, past animatronic animals and dinosaurs, snakes, birds, artificial foliage and coloured lighting. Source: the owner's brief of 25 Dec 2026 and the photographs. The category page keeps the text in §4.
- "Room Layout" ✍️: one possible layout; the selection, arrangement and quantity of figures, props and decoration can be customised. Source: the owner's brief.
- Title strip: "3D model. The layout and the figures are illustrative." Scene and view notes: `src/scripts/jungle-safari/views.js` ✍️. They describe the model only: no species, dimensions, mechanisms or quantities for an installation.

### Haunted House 3D walkthrough (25 Dec 2026, in review)

Haunted House page only. The model follows the approved Blender model; its layout, figures, lighting and movements are illustrative.
- "What guests experience" ✍️: the record's paragraph (§4) unchanged, plus "Hospital beds, coffins, a swing and wrapped figures stand close to the path, in dark rooms with low coloured light." Source: the photographs and films. The category page keeps the record's text.
- "Room Layout" ✍️: one possible layout with a single route; rooms, figures and lighting are illustrative; the layout is planned to suit each client's site. Source: the enquiry text already on the page ("matched to your site"). **Owner to confirm the last statement.**
- Title strip: "3D model. The layout and the figures are illustrative." Scene and view notes: `src/scripts/haunted-house/views.js` ✍️. They describe the model only: no dimensions, mechanisms or quantities.
- Loading messages ✍️: "Sharpening this scene…" (only when it takes longer than 1.5 seconds); "The sharper pictures of this scene did not load." with the button "Try again".
- The opening drawing "Planning a walkthrough" is replaced by the 3D model on this page; it stays on the record.

## 4. Products, classifications and categories

All 17 records are `status: review`. Their text is paraphrased from [S1].

**Final categorisation [D]** (one primary category per product; categories with no products are never published). On 18 Nov the category records were renamed to match your classification labels; URLs and slugs are unchanged:

| Category | Products |
|---|---|
| Illusion Experiences (10) | Mirror Maze, Infinite Room, Infinity Tunnel, Infinite Hexagon, Kaleidoscope Illusion, Tilt Room, Ames Room, Beuchet Chair, Head on a Platter, Face Swap Illusion |
| Themed Indoor Attractions (2) | Haunted House, Jungle Safari |
| Immersive Theatre Systems (1) | 5D–9D Motion Theatre |

Mirror Maze no longer carries a secondary *Themed walkthroughs* tag, so it appears only under Illusion experiences (its primary category, filters and related links). The homepage portfolio row *Motion-Based Attractions* is your copy, with no product records behind it. It is not a category, has no page and is not linked; no products were invented for it (claim C4).

| # | Attraction (`slug`) | Primary / secondary category | Summary (as written) | Guest experience (as written) | Features / variants | Specifications (all unverified) | Source note |
|---|---|---|---|---|---|---|---|
| 3 | Ames Room (`ames-room`) | Illusion Experiences | A distorted room that makes guests appear to grow or shrink as they cross it. | Seen from a fixed viewpoint the room looks rectangular, but its trapezoid shape makes a guest in one corner look like a giant and in the other like a miniature. | — | — | Existing site — Published as an "update" on the existing site; confirm it is an active product. |
| 4 | Beuchet Chair (`beuchet-chair`) | Illusion Experiences | A forced-perspective chair that makes one guest look tiny beside another. | The chair is built in separated parts that line up from one viewpoint, so a guest on the seat appears miniature next to someone standing behind it. | — | — | Existing site — Published as an "update" on the existing site; confirm it is an active product. |
| 5 | Face Swap Illusion (`face-swap-illusion`) | Illusion Experiences | An illusion installation that appears to swap two guests’ faces. | Two guests take their places and, through the installation’s optics, appear to trade faces. | — | — | Existing site — Published as an "update" on the existing site; confirm it is an active product. Confirm how it works. |
| 6 | Haunted House (`haunted-house`) | Themed Indoor Attractions | A horror-themed walkthrough with sensor-triggered effects. | Guests follow a route through themed horror scenes; sensors detect them and trigger lighting, sound and figure effects along the way. | Sensor-triggered effects; PLC-controlled show sequence | Carpet area: 600 sq ft; Control: Sensors and PLC | Existing site |
| 7 | Head on a Platter (`head-on-a-platter`) | Illusion Experiences | A classic photo illusion: a guest’s head appears served on a plate. | A hidden mirror arrangement conceals the guest’s body so only the head appears, resting on a platter. | — | — | Existing site — Two "update" pages on the existing site (/55, /56); confirm it is an active product. |
| 9 | Infinite Hexagon (`infinite-hexagon`) | Illusion Experiences | A six-sided mirrored chamber that multiplies guests into endless rings. | Six mirrored faces reflect each other so guests see themselves repeated in rings that recede into the distance. | — | — | Existing site — Published as an "update" on the existing site; confirm it is an active product. |
| 10 | Infinite Room (`infinite-room`) | Illusion Experiences | A mirrored room where light and reflections seem to extend in every direction. | Mirrored walls and lighting repeat into the distance so the room appears to have no boundaries. | — | — | Existing site — Published as an "update" on the existing site; confirm it is an active product. |
| 11 | Infinity Tunnel (`infinity-tunnel`) | Illusion Experiences | A walk through a dark, round tunnel whose wall turns around you, covered in glowing colour. | Guests cross a straight, still walkway with a handrail on each side. All around them the wall of the tunnel turns, carrying hundreds of small coloured marks through the dark. | — | — | Its photograph and film (owner correction, 27 Dec 2026: no mirrors). Existing site — Published as an "update" on the existing site; confirm it is an active product. |
| 12 | Jungle Safari (`jungle-safari`) | Themed Indoor Attractions | A jungle-themed walkthrough with dinosaur, crocodile, gorilla and tiger scenes. | Guests walk through jungle scenery past themed animal and dinosaur scenes. | Dinosaur, crocodile, gorilla and tiger scenes | Area: 800 sq ft or more | Existing site |
| 13 | Kaleidoscope Illusion (`kaleidoscope-illusion`) | Illusion Experiences | A walk-in kaleidoscope of mirrored surfaces that repeats guests into patterns. | Angled mirrors repeat the guest and the space into symmetrical kaleidoscope patterns. | — | — | Existing site — Published as an "update" on the existing site; confirm it is an active product. |
| 14 | Mirror Maze (`mirror-maze`) | Illusion Experiences | A walk-through maze where mirrors multiply every path and reflection. | Guests find their way through corridors lined with mirrors, where reflections make the maze appear far larger than it is. | — | Minimum area: 600 sq ft; Power: Below 1 kW | Existing site |
| 15 | 5D–9D Motion Theatre (`motion-theatre`) | Immersive Theatre Systems | A 3D cinema on a motion seating base, with in-theatre effects, offered in 5D, 6D, 7D and 9D formats. | Guests watch a 3D film through polarised glasses while the seating base moves in time with the action. Physical effects such as smoke, snow and bubbles are triggered during the film. | Motion seating base with three degrees of freedom; Polarised 3D projection; Smoke, snow and bubble effects; Variants: 5D, 6D, 7D, 9D | — | Existing site — Existing site has two near-identical pages (/products/5d-theatre/4 and /products/5d-6d-7d-9d-theatre/5); merged here pending confirmation. |
| 17 | Tilt Room (`tilt-room`) | Illusion Experiences | A room built on a slant that makes balance and gravity feel wrong. | The room is built at an angle while its contents appear level, so guests seem to lean impossibly and objects appear to roll uphill. | — | — | Existing site — Published as an "update" on the existing site; confirm it is an active product. |


| Category (`id`) | Summary | Description |
|---|---|---|
| Illusion Experiences (`illusion-experiences`) | Rooms and installations built on optical and perspective illusions. | Walk-in illusion rooms and photo installations that play with perspective, reflection and scale. |
| Immersive Theatre Systems (`immersive-theatres`) | 3D films with moving seats and in-theatre effects. | Cinema-format attractions that combine 3D projection with a motion seating base and physical effects, in formats from 5D upward. |
| Themed Indoor Attractions (`themed-walkthroughs`) | Story-led indoor attractions guests walk through. | Indoor themed attractions that guests walk through, with scenery, figures and triggered effects that tell a story along the route. |


| Capability | Kind | Delivery model (claimed) | Description (as written) |
|---|---|---|---|
| Concept | delivery_stage | in_house (unconfirmed) | Shaping the attraction or venue idea with the client: audience, story and the space available. |
| Attraction selection | delivery_stage | in_house (unconfirmed) | Choosing the attractions that suit the venue, its visitors and its space. |
| Design & engineering | delivery_stage | in_house (unconfirmed) | Developing the design and engineering for the selected attractions and the site. |
| Manufacturing | delivery_stage | in_house (unconfirmed) | Producing the attraction systems, structures and themed elements. |
| Installation | delivery_stage | in_house (unconfirmed) | Installing the attraction on site. |
| Testing & commissioning | delivery_stage | in_house (unconfirmed) | Testing the attraction and commissioning it for operation. |
| Engineering disciplines | technical | in_house (unconfirmed) | Hydraulics, pneumatics, mechatronics, electronics, automation, control systems and animatronics. |
| Sensor and PLC show control | technical | in_house (unconfirmed) | Attraction effects triggered by sensors and run on programmable logic controllers (PLCs). |
| FRP moulding facility | facility | in_house (unconfirmed) | Fibre-reinforced plastic moulding for attraction components, themed structures and decorative elements. |


| Venue type | Summary | Context paragraphs | Operator needs |
|---|---|---|---|
| Amusement & theme parks | Outdoor and indoor parks adding new attractions or themed zones. | Park operators plan attractions around guest flow, ride capacity and how a new attraction fits an existing themed zone. They need a supplier that can take an attraction from selection through installation and commissioning on an operating site. | Throughput — Attractions sized for park visitor volumes.; Theming — Attractions that fit an existing zone or story.; Delivery on a live site — Installation and commissioning planned around park operations. |
| Family entertainment centres | A mixed set of attractions under one roof for families and groups. | FEC owners and investors build a mix of attractions that appeal across ages and keep guests on site longer. They need help choosing a coherent combination and planning the space it needs. | Attraction mix — A balanced combination across ages and interests.; Repeat visits — Experiences guests want to return to.; Project support — Help from selection through to opening. |
| Malls & multiplexes | Indoor entertainment for retail and cinema destinations. | Mall and multiplex developers look for compact indoor attractions that draw footfall and fit within a defined floor plate. Space, ceiling height, power supply and operating hours shape which attractions are practical. | Compact footprint — Attractions that fit leased indoor space.; Footfall — Experiences that bring visitors into the centre.; Site constraints — Clear space, power and ceiling requirements early in planning. |


---

## 5. Contact information

| Item | Value on site | Source | Status | Renders in production |
|---|---|---|---|---|
| Email | megafunamusements@gmail.com | [S1] | ⚠️ confirm it is the shared enquiry mailbox | Yes |
| Phone | +91 95662 01124 | [S1] (the site also lists 080 4803 4870) | ⚠️ confirm which number to show | Yes |
| WhatsApp | +91 95662 01124 → wa.me/919566201124 (prefilled message: greeting, intention, enquiry type, attraction, any details given) | [S4], [D] | ✅ confirmed official | Yes ("WhatsApp Us" + contact list) |
| Office address | #13D, 4th Street, Reddipalayam Road, Mogappair Industrial Estate, Chennai 600037, India | [S1]; "Chennai" from the old site's footer and map page title | ✅ cross-checked with [S2][S3] | Yes |
| Map pin | 13.086445395696511, 80.16735468059778 | [S2] | ✅ [S3] places it on "Mogappair West Estate 4th Street", postcode 600037. The rendered map shows it beside Reddipalayam Road. | Yes |
| Working hours | — | [D] | Not published anywhere (removed from config) | No |
| Response process | — | — | 🚫 | No |

---

## 6. Updates and gallery

- **Articles:** none. None have been written or dated on the company's behalf.
- **Gallery:** 10 awaited images (old-site gallery). Each needs a subject, caption and usage rights before `rights: approved`.

---

## 7. Claims needing verification

**Owner approval, 21 Dec 2026:** every claim listed in this section, and every product-specific question, is confirmed for the wording currently on the website (see docs/COMPANY_FACTS_TO_CONFIRM.md, "Owner approval"). Records carry `verified: true` and production shows the original wording. The table is kept as the audit history.

*21 Dec 2026: every claim below that is still open is gated sentence by sentence on all pages (src/lib/claims.ts); see the audit note in docs/COMPANY_FACTS_TO_CONFIRM.md for what visitors see instead. C1 and C2 remain visible pending the owner's decision.*

| # | Claim | Appears in | Source | Status |
|---|---|---|---|---|
| C1 | Mega Fun Amusements is an amusement attractions **manufacturer** | Home About, Attractions lead, SEO title and description | [S1] [O] | ⚠️ |
| C2 | Turnkey solutions provider covering design, engineering, manufacturing, installation and commissioning (and concept development, attraction selection and testing) | Home About and Turnkey sections, Turnkey stages | [S1] [O] | ⚠️ Which stages are in-house? |
| C3 | Serves amusement parks, theme parks, shopping malls, multiplexes, FECs and other leisure destinations | Home About | [O] | ⚠️ (no projects published as evidence yet) |
| C4 | Portfolio includes 3D/5D/7D theatres, simulation theatres, hydraulic motion platforms, flying theatres, VR simulators, arcade attractions | Home Portfolio | [S1] [O] | ⚠️ Flying theatres, hydraulic platforms and arcade attractions have no product records |
| C5 | **In-house** hydraulics, pneumatics, mechatronics, electronics, automation, control systems and animatronics | Home Engineering, capability record | [S1] [O] | ⚠️ owner to verify separately; not marked verified |
| C6 | **In-house FRP moulding facility** | Capability record (not displayed on Home since 2 Jan 2027) | [S1] [O] | ⚠️ owner to verify separately; location, scope, evidence photos |
| C7 | Works with customers on space, audience, operations and objectives | Not displayed since 2 Jan 2027 (was Home Turnkey) | [O] | ✍️ process description |
| C8 | Established 2010 | Home facts panel | [S1], [D] | ✅ confirmed by owner |
| C9 | Product facts and specifications (§4) | Attraction pages | [S1] | ⚠️ all unverified |
| C10 | Two VR products currently available | Attraction pages | [S1] shows "Availability: False" | ⚠️ |
| C11 | Nine illusion attractions are company products | Attraction pages | [S1] lists them as "updates" | ⚠️ |

No statistics, clients, installations, certifications or testimonials are claimed anywhere.

---

## 8. Changes made in the 18 Nov contact pass

- Contact card redesigned: category selector (classification names only), name (required) and phone (optional), live letter preview, **Send Enquiry** sending directly via Cloudflare Pages Function + Turnstile + Resend, and WhatsApp Us with the same text. Gmail, Outlook and copy buttons removed. The left column now holds information only.
- Category records renamed to your labels: Immersive Theatre Systems, Virtual Reality Attractions, Illusion Experiences, Themed Indoor Attractions, Interactive Entertainment Machines. Motion-Based Attractions has no products, so it is not offered.
- Privacy page updated to describe the enquiry card and its processors (no compliance claims).
- Favicon and app icons regenerated from the newly supplied mark.
- **Open point:** with no email field, an enquiry sent without a phone number has no reply route.

## 8a. Changes made in the 18 Nov decisions pass

- Working hours removed from the site and from config [D].
- WhatsApp confirmed and shown without a draft flag [D]. The Privacy page now describes the WhatsApp option [D].
- Established 2010 confirmed and now shown in production [D].
- Illusion categorisation [D]: Mirror Maze's secondary *Themed walkthroughs* tag removed; homepage portfolio split into *Themed Indoor Attractions* and *Illusion Experiences* (text drawn from your draft, no new claims).
- Engineering claims C1–C7 left unchanged and still flagged.

## 8b. Infinity Tunnel, 27 Dec 2026 (owner)

- Summary and "What guests experience" rewritten from what the photograph and the film show. The facing-mirrors wording and diagram are removed; the diagram stays in the design lab as a general principle only.
- 3D figure added (Outside View, Inside View, Pause rotation). Strip text: "3D model drawn from photographs and video." No sizes or speeds are stated.
- The four arch photographs and the walk clip are captioned as the Mirror Maze: "Mirror Maze arches, lit magenta / red / amber / green and magenta", "Walking through the Mirror Maze" (closes Q-ID1).
- The film "Tunnel ride" is now "Inside the Infinity Tunnel" and belongs to the product (closes Q-ID3 for this film).

## 8c. Mirror Maze, 27 Dec 2026 (owner)

- 3D figure added under the drawing (Step forward, View from above). Product text unchanged. Strip text: "Illustrative layout, drawn from photographs." No sizes are stated.
- Messages in the figure: "That is you. Drag to look around.", "That one is a mirror.", "A dead end. Turn around.", "You found the way through."

## 8d. Infinity Tunnel and Mirror Maze pages, 27 Dec 2026 (owner)

- Each has its own page in the shared product-page composition. Summaries and the first "What guests experience" paragraph are the records' text, unchanged.
- New sentences, each from the approved 3D models, the photographs or the film:
  - Infinity Tunnel, experience: "Ahead, the marks draw together towards a dark point, while the walkway and its handrails stay still." How It Works: the walkway, handrails, curtains and stairs stand still; only the lining and the patterned surfaces around both doorways turn. Features: "Rotating, patterned lining", "Still walkway with handrails".
  - Mirror Maze, experience: "Pointed arches frame the openings and the mirrors alike, and coloured light fills the passages, so a way through and its reflection look the same until guests reach them." Room Layout: one possible layout, illustrative. Features: "Mirrors set between pointed arches", "Coloured lighting".
- The four arch photographs and the walk clip (§8b) now belong to the Mirror Maze. The two painted-arch photographs stay unassigned on the category page (Q-MM2).
- No sizes, speeds or specifications are shown.

## 8e. Grouped illusion pages, 27 Dec 2026 (owner)

- Names, grouping and order are the owner's. "Kaleidoscope Illusion" is now "Kaleidoscope" (its address part stays `kaleidoscope-illusion`).
- New copy: "Two rooms and a chair, built so that size, distance and balance look wrong." and "Four illusions that swap faces, multiply a guest or leave only a head in view."
- Corrected from the references: Beuchet Chair (the photograph and the drawing show the second guest nearer the viewer, not behind the chair); Face Swap Illusion (horizontal strips of mirror, as in the photograph).
- Withheld again, because the references do not support them (originals kept on the records, `verified: false`): Kaleidoscope "walk-in" (Q-KA1), Tilt Room "roll uphill" (Q-TR2), Head on a Platter "mirror arrangement" (Q-HP1; the company's earlier text says hidden compartments).
- The two larger frames of the Tilt Room and Clone Room photographs, unassigned until now, are used on their attractions.
- No sizes, mechanisms or specifications are stated. None of the seven has a video.
- 29 Dec 2026 (owner): the drawings are removed from both pages, and the photographs moved from beside the text to one "Photos" section at the bottom of each page. All text, captions and claims unchanged. Each attraction has one distinct photograph; more are wanted.

## 9. Changes made in the 17 Nov pass

- Homepage company content replaced with your draft (six parts, about the same length as the original), with a descriptive H1, a unique SEO title and a unique meta description.
- Contact is now two sections. The product selector and the "Attraction of interest" field share one state, the message is editable, and "WhatsApp Us" was added.
- The Gallery moved from attraction pages to Updates (paginated carousel, four per desktop page).
- On the Attractions index, a category with its own page now shows its short summary instead of the full description.

## Ames Room 3D figure, 27 Dec 2026 (approved)

- Added inside the Ames Room section of `/attractions/spatial-perspective-illusions/`. Heading, description, photograph, drawing and email link unchanged.
- Words in the figure: "Swap places", "See the real room", "Back to the viewpoint", "Both people are the same height.", "The left corner is much farther away.", "Viewpoint", "The room you seem to see". Strip text: "Illustrative proportions, drawn from a photograph." No sizes are stated.

## Beuchet Chair 3D figure, 27 Dec 2026 (approved)

- Added inside the Beuchet Chair section of `/attractions/spatial-perspective-illusions/`. Heading, description, photograph, drawing and email link unchanged.
- Words in the figure: "Step to the side", "See how it works", "Back to the viewpoint", "Both people are the same height.", "The seat stands well behind the legs.", "The seat is bigger and farther away than it looks.", "Viewpoint", "The chair you seem to see". Strip text: "Illustrative proportions, drawn from a photograph." No sizes are stated.
- The support under the seat and the post out of sight behind the guest are not visible in the photograph; they are drawn plainly and nothing is said about them.

## Tilt Room 3D figure, 27 Dec 2026 (approved)

- Added inside the Tilt Room section of `/attractions/spatial-perspective-illusions/`. Heading, description, photographs, drawing and email link unchanged.
- Words in the figure: "Level the view", "See the whole room", "Back to the viewpoint", "The room looks level.", "The guest is upright.", "The whole room is built on a slant.", "Viewpoint", "True upright". Strip text: "Illustrative proportions, drawn from a photograph." No size or angle is stated.
- Not visible in the photograph, so drawn plainly and nothing is said about them: the side walls, the ceiling, the outside of the room and what it rests on. Nothing rolls uphill (Q-TR2 is still open).

## Face Swap Illusion 3D figure, 27 Dec 2026 (approved)

- Added inside the Face Swap Illusion section of `/attractions/interactive-visual-illusions/`. Heading, description, photograph, drawing and email link unchanged.
- Words in the figure: "Take a step back", "Step in again", "See how it works", "Back to the mirrors", "Two guests share one face.", "One step back, and the faces no longer match.", "The mirrors show one guest, the gaps show the other.", "Seen in the mirrors", "Seen through the gaps". Strip text: "Illustrative proportions, drawn from a photograph." No size is stated.
- Not visible in the photograph, so drawn plainly and nothing is said about them: what holds the mirror strips, their thickness and backs, and how many there are above and below the picture. How the mirrors are arranged is still to be confirmed (Q-FS1). The two guests are invented figures, not the people in the photograph.

## Clone Room 3D figure, 27 Dec 2026 (approved)

- Added inside the Clone Room section of `/attractions/interactive-visual-illusions/`. Heading, description, photographs and email link unchanged.
- Words in the figure: "Turn the guest", "See how it works", "Back to the viewpoint", "One guest, seen all around.", "Every reflection turns too.", "There is only one guest. Two mirrors do the rest.", "One guest", "Two mirrors meet here". Strip text: "Illustrative proportions, drawn from a photograph." No size, angle or number of reflections is stated.
- "Two mirrors" is our reading of the photograph: the joints, the table and the ceiling lights all fit two mirrors meeting in a corner. The company has not confirmed it, nor the angle between them.
- Not visible in the photograph, so drawn plainly and nothing is said about them: the backs of the mirrors and what holds them. The room in front of the mirrors is simplified and its wall prints are ours, in the photograph's style and colours. The guest is an invented figure, not a person in the photograph.

## Kaleidoscope 3D figure, 27 Dec 2026 (approved)

- Added inside the Kaleidoscope section of `/attractions/interactive-visual-illusions/`. Heading, description, photograph and email link unchanged.
- Words in the figure: "Move the guest", "See how it works", "Back to the viewpoint", "One guest, looking in.", "Every reflection moves too.", "There is only one guest. Three mirrors do the rest.", "One guest", "Three mirrors, face to face". Strip text: "Illustrative proportions, drawn from a photograph." No size, angle or number of reflections is stated.
- "Three mirrors" is our reading of the one photograph: a triangular opening, mirrored on all three sides, whose reflections fit three equal mirrors. The company has not confirmed it. "Walk-in" stays withheld (Q-KA1).
- Not visible in the photograph, so drawn plainly and nothing is said about them: the outside of the mirrors, what holds them, how long they are and what makes the coloured light. The light is ours, in the photograph's colours, and is left out of the outside view. The guest is an invented figure, not the person in the photograph.

## Head on a Platter 3D figure, 27 Dec 2026 (approved)

- Added inside the Head on a Platter section of `/attractions/interactive-visual-illusions/`. Heading, description, photograph and email link unchanged.
- Words in the figure: "Turn the head", "See how it works", "Back to the viewpoint", "A head, and no body below.", "The head looks around.", "Two mirrors hide the guest.", "One guest", "Two mirrors". Strip text: "Illustrative proportions, drawn from a photograph." No size or angle is stated.
- "Two mirrors" is our reading of the photograph: under the table, both openings show the walls and the floor in mirror image, and they fit two upright mirrors meeting behind the front leg. The company's own text says "hidden compartments" instead; the experience sentence on this stays withheld (Q-HP1).
- Not visible in the photograph, so assumed and not described as fact: that the guest kneels, the round opening under the platter, the fourth leg, and how a guest gets in and out. The purpose of the thin white outline on the right wall is unknown; it is drawn as photographed.
- The two printed walls are our own simplified drawing after the photograph, and go on in the same manner where the photograph ends. The guest is an invented figure, not the person in the photograph.
