# Editorial Engineering: design research and artifact proposal

**Status:** research and proposal for review, 20 December 2026.
- Nothing was implemented. No pages, CSS, tokens, components, content, image mappings or illustrations were changed.
- Nothing was installed. No accounts were created. No project information was sent to any service.

**Continuity.** This proposal is an evolution of the approved direction, not a replacement. It builds on:
- `FINAL_DESIGN_DIRECTION.md` ("Premium Playful Engineering", with Revisions 1 and 2 as implemented);
- `DESIGN_SYSTEM.md`;
- `ILLUSTRATION_CONCEPT_EXPANSION.md`;
- `REMAINING_DESIGN_IMPLEMENTATION_PLAN.md`;
- `ATTRACTION_CONTENT_BRIEF.md`;
- `COMPANY_FACTS_TO_CONFIRM.md`.

Where it departs from an earlier decision it says so and gives the reason (§9.3).

**Phase 0 questions remain open.** The identity, availability and mechanism questions in `ATTRACTION_CONTENT_BRIEF.md` and `COMPANY_FACTS_TO_CONFIRM.md` are not resolved by this document. Examples:
- Q-ID1: are the arch photographs the Mirror Maze?
- Q-EGG1: is the 9D VR Egg still offered?
- Q-HP1: does Head on a Platter work with mirrors or compartments?

The design work below uses only verified information. Every product decision and every publication remains subject to company confirmation.

---

## 1. The Instagram post: resources extracted

**Post:** https://www.instagram.com/p/Dg71a12jQsU/
- Account: `craftwork.design` (Craftwork, a design-asset marketplace).
- Image alt text dates it 14 December 2026.

### What was accessible
- **Readable:** the page HTML, fetched once (HTTP 200, behind a login overlay). It contained the full caption and part of the comments.
- **Not readable:**
  - **The slide images themselves.** Their text is inside the images, and the page exposes one image with generic alt text ("May be a graphic of poster, magazine, book and text"). I could not confirm how many slides there are or what each slide shows.
  - **The comments**, beyond the first ones. The fetch was truncated.
  - **The earlier parts of the series.** The caption says "all 9 anti-slop UI libraries from **Part 3**", so Parts 1 and 2 are separate posts. They were not provided and were not searched for.
- **Blocked:** a first attempt that also tried the post's embed and API variants was blocked by this session's safety controls. Only the plain URL was then fetched.

The caption is an explicit numbered list ("Here are all 9…"), so **the list below is complete for this post**. If the slides show anything beyond the caption (for example screenshots with extra names), please send screenshots of the slides. The same goes for Parts 1 and 2, if you want those audited too.

### The complete list, verbatim from the caption

| # | Name | URL (as given) |
|---|---|---|
| 01 | Spell UI | https://spell.sh |
| 02 | Craftwork Components | https://craftwork.design/components |
| 03 | Aceternity UI | https://ui.aceternity.com |
| 04 | 8bitcn | https://8bitcn.com |
| 05 | Cult UI | https://cult-ui.com |
| 06 | Smooth UI | https://smoothui.dev |
| 07 | Planes | https://useplanes.com |
| 08 | Magic UI | https://magicui.design |
| 09 | Park UI | https://park-ui.com |

The caption also carries an advert for Craftwork's own sale (https://craftwork.design/advent). The post is promotional: the account sells one of the nine (Craftwork Components), which also aggregates several of the others.

---

## 2. Evaluation of the nine libraries, and of resources beyond the post

### 2.1 The nine libraries

**Sources.** Each official site was read on 20 Dec 2026: its home, docs or installation page, and pricing where one exists.

**Park UI** did not respond: two timeouts from the fetcher and two from the browser pane. Its entry comes from its GitHub README (`chakra-ui/park-ui`).

**Visuals.** I judged the components' look from their names and descriptions. I did not open each component demo.

| Resource | What it actually provides | Stack | Distribution | Cost / account | Credibility | Character of the output | Astro fit | Verdict for Mega Fun |
|---|---|---|---|---|---|---|---|---|
| **Spell UI** | Landing-page effects: Light Rays, Perspective Book, Animated Gradient, Tilt Card, Shimmer and Blur-reveal text, Marquee | React + Tailwind | Copy-paste | Pricing not found | GitHub `xxtomm/spell-ui`; no version info | Glow, gradient and shimmer effects | Needs React islands and client JS | **Not recommended.** The effects are what the brief excludes. |
| **Craftwork Components** | A marketplace aggregating 1,437 components from Magic UI, Smooth UI and others, plus Figma assets | React (Motion, Radix, a few GSAP/Three.js) | Download; MCP server; Figma plugin | **Account required.** 5 premium assets a month free; Pro $149 a year or $449 lifetime | Commercial vendor (and the post's author) | Mixed; mostly animated sections and text effects | React islands | **Not recommended.** It needs an account, and it repackages the others. |
| **Aceternity UI** | 119+ free components (Background Beams, Lamp, 3D Card, Sparkles, Macbook Scroll) plus paid blocks and templates | React, Tailwind, Motion, Next.js | Copy-paste or shadcn CLI | Free tier; Pro $169–199; login only to buy | Popular; no public repo linked | Spotlights, beams, aurora, glowing gradients: the signature "AI landing page" look | Poor: built for Next.js | **Not recommended.** It is the clearest example of the style the brief rejects. |
| **8bitcn** | Retro pixel-game components (health bars, XP bars, pixel font) | shadcn registry, Tailwind, React | shadcn CLI | Free, open source | GitHub `TheOrcDev/8bitcn-ui` | Deliberately 8-bit | React islands | **Not recommended.** Wrong genre. |
| **Cult UI** | 154 animated components (Dynamic Island, Dock, Halo button, device mockups) | shadcn, Tailwind, React | shadcn CLI | Free, MIT | GitHub `nolly-studio/cult-ui`, about 7–8k stars | Playful app-UI effects | React islands | **Not recommended.** No editorial or listing patterns we lack. |
| **Smooth UI** | Animated components (Siri Orb, Dynamic Island, Animated Tabs) plus hero, pricing and FAQ blocks | React 19, Motion (and GSAP), Tailwind v4 | CLI or shadcn registry | Free; licence not shown | GitHub `educlopez/smoothui`; updated Oct 2026; has an **Astro guide** | Spring-animated micro-interactions; quieter styling | Workable via React islands, still React | **Not recommended** as a dependency. Optionally study its Animated Tabs motion timing. |
| **Planes** | 250+ effect components (shaders, WebGL, dither, voxel, seasonal) | React, Tailwind v4, Motion | shadcn CLI, **gated by a licence key** | **Paid:** $99–139 one-time, no refunds; proprietary licence | No public repo | Shader and WebGL spectacle | React islands, heavy | **Not recommended.** Paid, with a key, and spectacle-led. |
| **Magic UI** | 150+ free animated components (Marquee, Bento Grid, Globe, Animated Beam, Shine Border, Number Ticker, Retro Grid) | React, TypeScript, Tailwind, Motion | shadcn CLI | Free; Pro $199 | GitHub `magicuidesign/magicui`, about 24k stars | Shine, glow, grid backgrounds, bento | React islands | **Not recommended.** Bento grids, number tickers and shine borders are generic patterns. |
| **Park UI** | Styled components built on Ark UI (headless, accessible) and Panda CSS | Ark UI (React, Solid, Vue, Svelte) + Panda or Tailwind | npm and registry | Free, MIT | Now under the Chakra UI organisation | Neutral, well-made design-system components | Needs a framework runtime; no plain-HTML option | **Not recommended** as a dependency (§2.3). It is the most restrained of the nine. |

**Conclusion on the post.** None of the nine would materially improve this website. All nine are React component kits:
- Using them in Astro means adding React islands and a client runtime for things the site already does with HTML, CSS and a little GSAP.
- Seven of them are built around visual effects: beams, glows, shimmers, shaders, docks and bento grids. In a B2B engineering context those are exactly what makes a site look generated. The post's "anti-slop" claim is marketing.
- The two neutral ones (Park UI, Smooth UI) solve problems we don't have. Native `<details>`, `<dialog>` and the Popover API, which the header already uses, cover our interactive needs accessibly without a framework.

### 2.2 Resources beyond the post

Each was checked on its official page on 20 Dec 2026 unless marked otherwise.

| Resource | URL | What it provides | Cost / account | Stack fit | How it would help Mega Fun |
|---|---|---|---|---|---|
| **Utopia** | https://utopia.fyi | Calculators for fluid type, space and grid; outputs plain CSS `clamp()` values | Free, no account, nothing to install | Perfect (CSS only) | Derive the type scale and the space scale from one ratio, so heading sizes, gaps and section spacing change in step between 375 and 1440 px. This replaces today's hand-tuned `clamp` values. |
| **Every Layout** | https://every-layout.dev | Intrinsic CSS layout primitives (Stack, Sidebar, Switcher, Cover, Frame…) and the reasoning behind them | Free rudiments; full book $34.50 (shown discounted from $69) | Plain CSS | Study the free Stack, Sidebar and Switcher. They are the right model for blocks that must hold alignment at any width without breakpoint hacks: the "metadata column + reading column" unit. Buying is optional. |
| **The Component Gallery** | https://component.gallery | 60 component types and 2,671 examples from 95 real design systems | Free reference | Reference only | Research for the few components we design: tabs, filters, accordions, definition lists. It shows how GOV.UK, Atlassian and others solve them, rather than effect libraries. |
| **Inclusive Components** | https://inclusive-components.design | Accessible patterns explained in depth (cards, tabs, data tables, menus, toggles) | Free | Framework-neutral | The reference for building the catalogue filter, the card-as-link pattern and a drawing toggle accessibly in plain HTML. |
| **Open Props** | https://open-props.style | CSS custom-property design tokens; MIT | Free | Plain CSS | **Study only.** Its easing curves and size ratios are well chosen. We already have our own tokens, so adding it would duplicate them. |
| **Ark UI** | https://ark-ui.com | Headless accessible components (React, Solid, Vue, Svelte) | Free | Framework runtime | Not needed. Native HTML elements cover our cases. |
| **Astro view transitions (built in)** | https://docs.astro.build/en/guides/view-transitions/ | Native cross-document view transitions, plus the optional `<ClientRouter />` | Free, already in Astro | Native | **Optional, later.** A catalogue entry's drawing or photo could morph into the product page's lead figure. One authored moment, no dependency, nothing under reduced motion. |
| **SiteInspire** | https://www.siteinspire.com | Curated website showcase, filterable by style and type (Slav Vitanov came from it) | Free | Inspiration | The best directory for restrained, editorial sites. Search "architecture", "engineering", "industrial", "minimal". |
| Godly | https://godly.website | Showcase | Now redirects to another host (recent.design); not followed | — | Not verified. Skip. |
| Fonts In Use | https://fontsinuse.com | Typography in real projects | Returned 403 on two attempts | — | Useful for pairing studies; not verified this session. |
| Refero | https://refero.design | UI reference library | Page content not readable | — | Not verified. Skip. |
| Tailwind Plus | https://tailwindcss.com/plus | Tailwind's paid component and template library | Fetch returned only a login page; price and licence unverified | Has HTML versions (unverified this session) | Not recommended: a paid, generic SaaS vocabulary for problems we have solved. |
| **Polypane** | https://polypane.app | Developer browser showing many viewports side by side, with built-in accessibility and layout overlays | Paid: €9/month individual, 14-day trial, account required | Any site | Optional. The browser pane plus Playwright cover responsive review without an account. |
| BackstopJS | https://github.com/garris/BackstopJS | Visual-regression screenshot diffs | Free, MIT; README says it **needs a new maintainer** | Any site | Not recommended. Playwright's `toHaveScreenshot()` does the same and is maintained. |
| Penpot | https://penpot.app | Open-source design tool (Figma alternative) | Free hosted version needs an account; self-host option | Design files | Not needed. The artifact is better made in code (§10). |

**Manufacturer sites** (the competitive frame for "specialist engineering company"). Read on 20 Dec 2026:

| Site | Product presentation found | Lesson for Mega Fun |
|---|---|---|
| Simworx, https://www.simworx.co.uk/products/stargazer/ | Hero render; key-figure strip ("6 degrees of freedom", capacity); effects list; footprint and electrical requirements in a tab; about 16 photos; brochure PDF site-wide. The listing is names only. | Planning data on the page is what B2B buyers look for. Ours appears only once verified. |
| Vekoma, https://www.vekoma.com/sitdown-thrill-coasters/ghostrider | Labelled specification block (lift height, footprint, minimum rider height, trains, capacity); four photos; marketing slogans in capitals. | A clean spec block is the norm. |
| Holovis, https://www.holovis.com/holotrac | Use-case sections with named case studies; no specifications or drawings. | Named installations persuade (needs client permission). |
| Trio-Tech | https://www.trio-tech.com timed out twice. | Not assessed. |

**None of these three manufacturers shows a layout drawing, footprint plan or principle diagram on its product pages.** That is the opening for Mega Fun:
- Original plans, sections and principle drawings would let a small company present its products with more engineering literacy than much larger competitors.
- The condition is honesty: a drawing must never imply data the company has not supplied.

### 2.3 Design and QA tool categories, assessed against the brief

| Category | Strongest option | Why it, and not the alternatives |
|---|---|---|
| Creative direction and critique | Installed `frontend-design` and `impeccable` (`shape`, `layout`, `typeset`, `critique`, `polish`, `quieter`) | They already encode the anti-patterns the brief lists. No other skill found adds to them (19 Dec audit). |
| Rule review of code | Installed `web-design-guidelines` | Pinned rule set; complements rendered checks. |
| Layout and type maths | Utopia (calculator, no install) + Every Layout (study) | Gives precise, explainable spacing and type relationships, which is the brief's top priority. |
| Component patterns | Native HTML + Inclusive Components + The Component Gallery (study) | Accessible and framework-free; no runtime cost. |
| Reference inspection | Built-in browser pane (used for this research) | Already available. Screenshots, computed styles, viewport emulation. |
| Visual regression and responsive QA | **Playwright Test** `toHaveScreenshot()` at 375/768/1024/1440/1920 px in Chromium, Firefox and WebKit | Free, maintained, local; recommended on 19 Dec and still awaiting installation approval. |
| Accessibility | **axe-core** via `@axe-core/playwright` | Checks the rendered page in the same test run. |
| Performance | Chrome DevTools MCP (Lighthouse, traces) with statistics and CrUX off | Recommended on 19 Dec; awaiting approval. Lighthouse CLI is the fallback. |
| Design lint | Impeccable engine `detect` (offline CLI, no hooks) | Recommended on 19 Dec; awaiting approval. |
| Original artwork | Installed `isometric-drawing` kernel + hand-written orthographic SVG; **SVGO** to optimise; Inkscape or Affinity (free) for hand finishing only | Geometry-first drawings stay consistent and reproducible. AI image generation is rejected (untraceable, inconsistent). |
| Motion | Installed GSAP skills; native view transitions | Motion stays rare and authored. |

---

## 3. Recommended design and implementation toolkit

A coherent set, in the order the work uses it. "Installed" means available now. Everything else needs your approval before installation.

### Essential
| Tool | URL | Purpose | Compatibility | Cost | Proposed use | Status |
|---|---|---|---|---|---|---|
| `frontend-design` skill | (installed) | Direction, restraint | Claude Code | Free | Before each page composition | Installed |
| `impeccable` skill | (installed) | `layout`, `typeset`, `critique`, `polish` playbooks | Claude Code | Free | Critique every artifact screen against its rubric | Installed |
| `web-design-guidelines` skill | (installed) | Code-level UI rules | Claude Code | Free | Review each component's source | Installed |
| `isometric-drawing` skill | https://github.com/medhychabour/skills | Geometry-first isometric SVG | Node, no dependencies | Free, MIT | All axonometric plates | Installed |
| Built-in browser pane | (app) | Inspect, screenshot, emulate viewports | — | Free | Artifact review at 375/768/1024/1440 px | Available |
| Utopia | https://utopia.fyi | Fluid type and space scales | CSS output | Free | Derive the artifact's type and space tokens | No install |
| Playwright Test + axe-core | https://playwright.dev · https://github.com/dequelabs/axe-core | Screenshot baselines, cross-browser, accessibility | npm dev dependencies | Free | Lock the approved compositions; catch regressions | **Awaiting approval** (from 19 Dec) |
| SVGO | https://github.com/svg/svgo | SVG optimisation | npm dev dependency | Free, MIT | Every drawing ≤ 40 KB | **Awaiting approval** |

### Highly recommended
| Tool | URL | Purpose | Cost | Status |
|---|---|---|---|---|
| GSAP skills | https://github.com/greensock/gsap-skills | Correct draw-in and scroll motion | Free | Installed |
| Every Layout (free rudiments; book optional) | https://every-layout.dev | Intrinsic layout primitives | Free / $34.50 | Study |
| Inclusive Components | https://inclusive-components.design | Accessible tabs, filters, card links | Free | Study |
| Chrome DevTools MCP | https://github.com/ChromeDevTools/chrome-devtools-mcp | Lighthouse and performance traces | Free | **Awaiting approval** |
| Impeccable engine CLI (`detect`) | https://github.com/pbakaus/impeccable | Automated design-lint rules | Free | **Awaiting approval** |

### Optional
- **The Component Gallery** (study).
- **SiteInspire** (inspiration).
- **Inkscape** (https://inkscape.org) or **Affinity** (free for individuals), for hand-finishing organic shapes.
- **FreeCAD TechDraw**, only if the company supplies CAD.
- **Astro native view transitions**, already in Astro.
- **Polypane** (paid), only if a human reviewer wants it.

### Not recommended
- All nine libraries from the Instagram post, as dependencies.
- Tailwind Plus.
- BackstopJS (maintenance), Percy, Chromatic and Argos (paid hosted diffing, unnecessary at this scale).
- Playwright MCP (duplicates the browser pane).
- Figma and Penpot for this artifact (account; drifts from code).
- Open Props as a dependency (duplicates our tokens).
- AI image generators.
- The Impeccable hooks.

---

## 4. The five visual references: what was inspected

### 4.1 What I inspected

**Method.** Each site was opened in the built-in browser pane on 20 Dec 2026:
- desktop at the pane's 1024 px width;
- phone emulation at 375 × 812 where noted;
- computed styles read in the page;
- page structure read separately as text.

**Not tested this session:** filter interactions, menus and accordions. Earlier inspections at 1440 px (19 Dec) are cited where used.

| Site | Desktop | 375 px | Pages | Measured |
|---|---|---|---|---|
| Structure | Yes | Projects list | Projects; projects *Castlecrag House* and *Picton Smart Hub*; home (text) | Sequel Sans (text and headings) + PP Fraktion Mono (labels, nav, tags); page `#f5f5f5`, text black; H1 66 px weight 400; intro 19.2/25 px at 710 px wide |
| DC Spaces | Yes | Home | Home; project *Contemporary remodel*; *Extensions*; *About* (text) | Satoshi only (H1 57 px, H2 45 px, weight 700); page `rgb(244 241 233)`, text `rgb(52 54 49)`; deep-green actions |
| Terminal Industries | Yes | Not inspected this session (hero only on 19 Dec) | Home; *What is Terminal YOS* (text) | Suisse Intl 70 px weight 400, tracking −3.6 px; Geist Mono 11 px labels with 18% tracking; 1 canvas, 4 videos |
| Kortrijk Xpo | Yes | Not this session (inspected 19 Dec) | Home; *Calendar*; *Spaces* (text) | Urbanist only (H1 68 px weight 700; H2 28 px weight 600); one red `rgb(210 37 31)`; body text dark red `rgb(80 4 4)` |
| Slav Vitanov | Yes | Home | Home; *Affinity*; *Pyramids of Meroë* (text) | Apple Garamond Light 50 px centred; Roboto Mono 12 px labels; image mosaic measured below |

### 4.2 Findings, and what Mega Fun should take

**A. Structure Consulting Engineers (catalogue reference).**
- **Projects page:**
  - A huge, quiet H1 ("Projects", weight 400), then a two-paragraph intro.
  - Below it, a **filter rail** on the left: "FILTER BY" in mono, separated by a vertical hairline.
  - A **two-column tile grid** on the right. Each tile is an image with a mono sector tag on its top-left corner, and a title below in regular weight. No description, no button.
  - Tags and navigation use the mono face; everything else uses one sans.
  - On a phone: full-width tiles, the same tag, the title below, and a sticky "Menu / Projects" pair.
- **Project page:**
  - A **narrow left metadata column**: mono uppercase labels above values (Location, Date, Architect, Builder, Photographer, Awards).
  - A **wide right reading column** that opens with a large statement sentence, then 3–4 paragraphs.
  - Then numbered photographs 01–05, full content width, uncaptioned.
  - It reads like a record, not a sales page.
- **Take:**
  - The metadata column, which becomes our "product record".
  - The tag on the corner of the image.
  - A list view of the same data.
  - Few type styles.
  - Numbered figures.
  - A quiet catalogue tile with nothing but image, tag and name.
- **Adapt, not copy:** the mono costume. Our labels stay Instrument Sans with tabular numerals (an existing decision, kept).

**B. DC Spaces (subpage composition).**
- **Section rhythm:**
  - A small uppercase label and a large heading on the left half.
  - A short supporting paragraph on the right, aligned to the heading's lower lines.
  - Large statement paragraphs (about 40 words at heading-like size) introduce the company.
- **Project page:**
  - A before/after pair, then "The job in short": a two-column definition table in a rounded panel.
  - Then a call-to-action panel, narrative paragraphs, and "The build, stage by stage" with photo counts.
- **On a phone:** everything stacks with the same order and the same left edge.
- **Take:**
  - The definition table as the product's "in short" record (already adopted).
  - Statement paragraphs.
  - Consistent section openings (already adopted as `SectionHead`).
- **Avoid:** cream page and rounded-everything (unchanged decision).

**C. Terminal Industries (hero and complexity).**
- **The insight:** the hero is a **photograph that becomes a technical drawing on scroll**. A lorry at dusk dissolves into a white wireframe point-cloud of the same lorry on black. It literally shows "we see the physical world as a system".
- **Surfaces:** the change from dark to light happens once, with a curved edge. Then a centred headline sits above a logo wall set in a fine line grid.
- **Complex offer:** shown as three numbered panels ordered by customer scale, each with a mono label, a heading, two sentences and a photo.
- **Flaw:** at 1024 px the page **scrolls horizontally**, showing that spectacle costs precision.
- **Take:**
  - The **photograph ↔ drawing pairing** as a core idea, done statically and honestly (our drawings are "drawn from photographs").
  - One deliberate dark-to-light change.
  - Ordered panels only where order is real.
- **Avoid:** WebGL, video heroes, calculators.

**D. Kortrijk Xpo (brand motif discipline).**
- **The motif:** the logo's **X is the whole identity**.
  - A full-screen solid X opens the page.
  - It dissolves into a field of outlined Xs behind the headline.
  - It returns as separators and frames.
- **Discipline:** one colour, one typeface family (Urbanist), and body text tinted dark red rather than black.
- **Take:**
  - **The track ribbon is our X.** Apply it at a few deliberate scales and roles (§5.6), never as wallpaper.
  - Tint dark text toward the brand (our ink `#150e29` is already a purple-black, so this is kept).
- **Avoid:** the motif density and the full-colour surfaces.

**E. Slav Vitanov (precision and image grouping).**
- **Type:** centred serif statements (50 px), with a single mono line of client and discipline above. Generous empty space above and below every statement.
- **Image mosaic:** strictly modular. Measured at 1024 px:
  - page margin 10 px; gutter **6 px**; all corners 15 px;
  - full-width image 989 px;
  - halves 491 px (2 × 491 + 6 = 988, close to the full 989);
  - quarters 243 px (2 × 243 + 6 = 492).
  - Heights also add up: a 610 px tall half beside a 306 px half above two 300 px quarters, including the gutter.
  - The groups alternate their tall half left and right from project to project, giving rhythm through mirrored symmetry.
- **On a phone:** the mosaic keeps its logic: full width, then two quarters side by side.
- **Construction drawing:** one tile is a **construction drawing of a letterform with Bézier handles**, the same idea as our ribbon construction drawing (E4). A brand drawing sits inside a photographic mosaic as an equal.
- **Take:**
  - **Arithmetic composition.** Every image group is built from one module and one gutter, so all edges meet.
  - Mirrored alternation between sections.
  - Drawings as equal members of image groups.
- **Constraint we add:** **we never crop photographs** (owner rule). Vitanov's mosaic depends on cropping into modules. Our version (§5.3) gets the same arithmetic from equal-height rows, and uses **drawings as the flexible modules**: drawings are the only images whose proportions we author.

---

## 5. Editorial Engineering: design principles for Mega Fun

The approved principles of `FINAL_DESIGN_DIRECTION.md` §4 stand: every edge on a column line; structure carries the engineering cue; colour for brand moments and action; the ribbon as the one brand device; numbers only where order is real; two surfaces, one change; no invented facts.

The additions below sharpen them toward "engineering precision expressed through premium editorial design".

### 5.1 One page frame
- **Keep** the `.wrap` and 12-column grid exactly as implemented: 1360 px maximum; 12 columns with 24 px gutters from 1024 px; 8 columns below that; 4 columns on phones.
- **Keep** the named edges: A = column 1, B = column 7 (half-way), C = column 4 (after a 3-column rail). Adopt the rule that **every block's left edge is A, B or C, and its right edge is column 12 or column 6.**
- **Add** an **editorial measure**: running text never exceeds about 68 characters. Statement paragraphs (lead size) run to about 36–44 characters. Both are derived, not eyeballed.

### 5.2 One spacing system, derived
- Generate the type and space scales with **Utopia**: one ratio at 375 px and one at 1440 px, interpolated.
- Space steps (3xs … 3xl) replace today's hand-tuned values one for one. The current rhythm stays (80/128 px between sections; 40/56 px after a head); it becomes formula-based.
- **Rule:** the space above a heading is always at least twice the space below it. A section's internal gap is never larger than the gap between sections.

### 5.3 Image groups built by arithmetic (the Vitanov lesson under our no-crop rule)
- **One gutter** for all image groups: the column gutter (24 px desktop, 16 px phone).
- **Group types,** all composed from equal-height rows (`PhotoRows`):
  1. **Single:** a full-width or half-width figure.
  2. **Pair:** two figures in one row of equal height. Their widths follow their ratios, so the pair fills exactly column 1 to column 12.
  3. **Lead + stack:** one tall figure on one half; two equal-height rows on the other half. The stack's total height (including the gutter) equals the tall figure's height.
- **The drawing closes the arithmetic.** When photographs' ratios won't fill a module exactly, the remaining cell is a drawing **authored at the exact ratio required**. Example: the drawing is generated at 1.37:1 because that is what the row needs. No photograph is ever cropped to fit.
- **Mirror the lead side** from one group to the next down a page (Vitanov's alternation), so long pages have rhythm without new layouts.

### 5.4 Typography (kept, refined)
- **Keep:**
  - **Bricolage Grotesque** for display: the "playful" voice, and Mega Fun's.
  - **Instrument Sans** for text.
- **Display weights:**
  - Use the lighter optical weights (about 400–500) for large headings and statements, in the manner of Structure's and Terminal's weight-400 display.
  - Bold display (600+) only for the hero accent.
  - This alone moves the site from "marketing" toward "editorial".
- **New roles, same two families:**
  - **Statement:** Bricolage at lead or H3 size, weight 400, about 40 characters a line. Used for the one paragraph that opens a page or section, as Structure and DC do.
  - **Record label:** Instrument Sans, 13 px, weight 560, tabular numerals, sentence case. The existing `.meta`.
  - **Figure caption:** Instrument Sans, 13–14 px, muted. Figure number, then title, then the authenticity class (for example "Fig. 2 · Principle diagram · not to scale").
- **No monospace.** All four reference sites with mono labels use it as a costume of precision. Our precision is shown by alignment, records and drawings. This is the existing decision, kept.
- **Headings** in sentence case, short (2–7 words), no slogans and no full stops. The one exception is the hero.

### 5.5 Colour (kept)
- **Surfaces:** paper and ink, with one dark "stage" moment per page at most.
- **Text accents:** deep purple and blue-700.
- **Drawings:**
  - Ink lines on paper, or paper lines on ink.
  - **One brand hue per drawing** for its subject of meaning: the guest's route, the sightline, the reflected path.
  - Blue for geometry; magenta for the guest; violet for light and reflection. A fixed key, so colour means the same thing in every drawing.
- **The ribbon gradient** stays the only gradient.

### 5.6 The track ribbon as the motif, at fixed scales (the Kortrijk lesson)
| Scale | Role | Where |
|---|---|---|
| Hero | The full sweep, drawn in once | Home hero (exists) |
| Construction | The ribbon with anchors and handles (E4) | Turnkey header (exists) |
| Route | The guest route inside plans uses the ribbon's curvature and its dashed rail, in magenta | Venue plan, circulation plans |
| Rule | A short ribbon segment as the section-opening rule on dark stages only | Engineering stage, enquiry close |
| Mark | The swirl alone, small | Favicon, 404 (exists) |

**Nowhere else.** The ribbon never decorates a background or a card.

### 5.7 Restraint list (what the artifact must not contain)
- Gradients other than the ribbon.
- Blobs, beams, glows or glass.
- Bento grids, number tickers or logo marquees.
- Cards inside cards.
- Indexed eyebrows.
- Icons used as decoration.
- Hover zoom on photographs.
- Fake labels: "Rev. 03", "Drawing no. MF-0042", made-up dimensions, "ISO" stamps, or coordinates in a title block that do not refer to anything real.
- Dashboard tiles.
- Autoplaying video.
- More than one dark stage per page.
- Anything that scrolls horizontally.

---

## 6. Recommended UI component system

Existing components are kept. New ones are marked **New**; extended ones are marked **Extend**.

| Component | Role | Anatomy | Status |
|---|---|---|---|
| `PageHeader` | Every inner page opens the same way | `.meta` label + H1 on columns 1–6; statement or lead on columns 7–12, aligned to the H1's last line; optional full-width figure below | Extend: add the statement role |
| `SectionHead` | Every section opens the same way | Heading on columns 1–5; explanation from column 7 | Keep |
| **`Record`** | The product's or project's facts, Structure-style | A narrow left column of label/value pairs (only verified values; empty fields omitted) beside a wide reading column | **New.** Replaces the separate "In short" band. |
| **`Figure`** | One image or drawing with its caption | Image or SVG; caption line: number, title, authenticity class | **New.** Wraps `Photo` and `Artwork` |
| **`FigureGroup`** | Arithmetic image groups (§5.3) | Single, Pair, Lead + stack; mirrored lead side; drawing as the closing module | **New**, built on `PhotoRows` |
| **`Sheet`** | A drawing presented as a sheet | Drawing on paper with a hairline frame; a small **key** (colour meanings); caption with class; "Not to scale" where it applies. No invented title-block data. | **New** |
| **`CatalogueIndex`** | Attractions listing | Grouped sections (Structure-style headings); filter row of real links; three entry variants (below); optional list view | **New**, replacing `Catalogue` + `AttractionRow` (Phase 1) |
| **`Entry`** (×3) | One product in the catalogue | **Photo entry:** photo, tag, name, one line, link to its page. **Drawing entry:** drawing on a paper tile, the class tag ("Principle diagram"), name, one line, "Enquire about…" action (no page). **Text entry:** name, one line, enquire action, on a hairline row. | **New** |
| `FactRows` (definition list) | Planning data, delivery model | Hairline rows, label left, value right | Keep (`CapabilityList`) |
| `ProcessTrack` | The six delivery stages | Numbered nodes; order is real | Keep |
| **`Stage`** | The single dark moment | Inset ink panel, 28 px radius; ribbon rule | Keep, limited to one per page |
| `EnquiryClose` | Closing call to action | Unchanged | Keep |
| **`Toggle view`** (optional) | Ames Room: "Plan / From the viewpoint" | Two-state, button-based, works without JS (both shown stacked) | **New, optional** |

Navigation and the enquiry card stay as they are. The mega-menu removal is Phase 1, already planned.

---

## 7. Expanded engineering illustration strategy

### 7.1 The idea
Drawings are not substitutes for photographs; they are **the company's way of explaining**.
- A photograph proves the product exists.
- A drawing shows the visitor that Mega Fun understands *why it works and how it fits a building*.
- The manufacturers we read show neither (§2.2).

So every profile page pairs **evidence (photograph)** with **understanding (drawing)**, and the catalogue gives drawable products a credible visual without pretending it is a photograph.

### 7.2 Authenticity classes (unchanged from `ILLUSTRATION_CONCEPT_EXPANSION.md` §8)

| Class | Caption label | Rule |
|---|---|---|
| A | "Drawn from photographs" | Form taken from the company's own photographs. No internals, no dimensions. |
| B | "Principle diagram" | Explains how an effect works. Illustrative proportions, marked "not to scale". The principle must be stated in a company source. |
| C | "Technical drawing" | Only from company drawings or verified dimensions. **None exist yet.** |
| D | (no label: brand artwork) | Ribbon and venue concepts that make no product claim. |

### 7.3 The collection (consolidated, with Phase 0 adjustments)

Each row lists: subject · drawing style · placement · what it communicates · references · production method · complexity · motion · priority.
- "Kernel" = the `isometric-drawing` projection kernel.
- "Ortho SVG" = hand-written orthographic SVG.

| # | Subject | Style, class | Placement | Communicates | Reference needed | Method | Cx | Motion | Pri |
|---|---|---|---|---|---|---|---|---|---|
| E1 | Motion Theatre cutaway | Isometric, A | Motion Theatre profile; Turnkey stage | Tiers, seats on bases, screen | Done (reduce 147 KB to ≤ 40 KB) | Kernel | L | Static | Keep |
| E2 | Facing mirrors | Plan, B | Infinite Tunnel entry; Turnkey geometry row | Why two mirrors make a tunnel | Done | Ortho SVG | M | Static | Keep |
| E3 | Venue plan | Isometric, D | Home turnkey section | Several attractions in one hall, with a guest route | Done | Kernel | L | Route draws once | Keep |
| E4 | Ribbon construction | Bézier construction, D | Turnkey header | Brand drawn with precision | Done | Ortho SVG | M | Draws once | Keep |
| A1 | Ames Room | Plan + view from the viewpoint, B | Drawing entry; profile with a photo later | Why one guest looks giant | None beyond the textbook geometry the illusion requires | Ortho SVG | M | Static (optional toggle) | 1 |
| A2 | Beuchet Chair | Side elevation + camera view, B | Drawing entry | Split parts align from one point | None | Ortho SVG | M | Static | 2 |
| A3 | Tilt Room | Section, B | Drawing entry; photo + drawing profile if Q-ID2 confirms the photo | Built at an angle; the eye trusts the room | None (angle illustrative) | Ortho SVG | S | Static | 2 |
| A4 | Infinite Hexagon | Front view of the hexagonal frame and its recession, A or B | Drawing entry; photo + drawing profile if Q-ID2 | An endless hexagonal tunnel | **Blocked on Q-ID2/Q-IH1** (the record wording is wrong; see brief V6) | Ortho SVG | M | Static | 2 after answer |
| A5 | Head on a Platter | Principle section, B | Profile candidate | Where the body goes | **Blocked on Q-HP1** (mirrors or compartments) | Ortho SVG | S | Static | 2 after answer |
| A6 | Mirror Maze | Plan of the panel grid with the open route and reflected "phantom corridors", B | Maze profile; Turnkey geometry row | Why a small maze feels huge | Q-MM1 (grid type). Until then the floor photographs suggest a triangular grid; labelled "typical arrangement" | Ortho SVG | M | Static | **1** (more so if Q-ID1 confirms) |
| A7 | 9D VR Egg | Front, side and small isometric views, A | Egg profile lead pair | Form and footprint at a glance: two one-seat capsules on one base | The two photographs; no dimensions | Kernel + ortho | M | Static | 1 |
| B1 | Motion Theatre seating plan | Plan, A | Turnkey sheet; theatre profile | Seats, aisles, sightlines | The photographs; seat count "as drawn" | Ortho SVG | M | Static | 1 |
| B2 | Motion Theatre section | Section, A/B | Pairs with B1 | Tiers and sightline | The tiered photograph; no projector unless confirmed | Ortho SVG | M | Static | 1 |
| B3 | Haunted House circulation | Plan-oblique axonometric, B | Haunted profile; Turnkey | One route through themed rooms, with sensor trigger points (S1: sensors and PLC) | Record; room count illustrative | Kernel | L | Route draws once | 2 |
| B4 | Jungle Safari environment plan | Plan, B | Jungle profile | Scenes along a path | Record | Ortho SVG | M | Static | 3 |
| B5 | FRP mould sequence | Isometric band, A/B | Turnkey "Where it's made" | Themed parts made in-house | **Blocked on D8** (process confirmation, facility photo) | Kernel | L | Static | 2 after answer |
| B6 | Concept to installation | One hall in four states, D | Turnkey, only if D7 = yes | The turnkey story | None | Kernel | L | Static | 4 |
| **N1** | **Motion base movements** | Small isometric seat block with three movement arrows, B | Theatre and Egg profiles | What "3 degrees of freedom" means | **Blocked on Q-MT2** (which three axes). The claim itself is company-sourced. | Kernel | S | Optional slow loop under motion preference | 2 after answer |
| **N2** | **Planning footprint comparison** | Plans at one common scale, B | Turnkey "Spatial planning" | Relative space needs | **Blocked on Q-HH3, Q-JS2, Q-MM3**: the area figures are company-published but unverified | Ortho SVG | M | Static | 3 after answer |

**Changes since `ILLUSTRATION_CONCEPT_EXPANSION.md` §10:**
- A4 is narrowed to the Infinite Hexagon only.
- The Kaleidoscope and Infinite Room variants are deferred until their form is known.
- A5 and A4 are blocked.
- A6 is raised to priority 1.
- N1 and N2 are added, both blocked.

**Count:**
- 4 existing.
- **8 can be drawn now:** A1, A2, A3, A6, A7, B1, B2, B3.
- 1 more at lower priority (B4).
- 5 more once answers arrive (A4, A5, B5, N1, N2).
- 1 optional (B6).

That is about 19 at most. Beyond that, drawings would repeat subjects.

### 7.4 Illustrated product cards
- **Drawing entry** (catalogue; Ames Room, Beuchet Chair, and the others once unblocked):
  - The drawing on a paper tile in the same frame proportion as photo entries in that group, so a group of mixed photo and drawing entries still forms clean rows.
  - Below it: the class tag, name, one line, and "Enquire about Ames Room".
  - It is visibly a drawing, never styled to pass as a photo.
- **Profile with one photograph** (Head on a Platter, Tilt Room or Infinite Hexagon once confirmed; the 9D VR Egg now):
  - Lead pair: photograph and drawing side by side, at equal height (§5.3 Pair).
  - Then the `Record`.
  - Then **explainer drawing cards**: two or three small sheets (plan, principle, footprint) only where each says something different.
  - Then the description.
- **Explainer cards are not decoration.** Each must answer a question a buyer would ask: How does it work? How big is it? How do guests move through it? If no question is answered, the card is left out.

### 7.5 How the drawings form one family
- **One line system:**
  - three stroke weights (0.75 / 1.25 / 2 px at 1:1, non-scaling);
  - ink on paper;
  - one brand hue for meaning (§5.5);
  - grey for reflections and hidden lines.
- **Projection fixed by type:** true isometric for objects and rooms; orthographic plan, section and elevation for principles.
- **Same figure convention:** simplified guests at one height (no faces), used only where scale or the effect needs a person.
- **Same frame:** a `Sheet` with a key and a caption. No fake title-block data.
- **Same size budget:** ≤ 40 KB each after SVGO. Contact-sheet review of the whole family before any goes live.

---

## 8. Three interpretations of Editorial Engineering

### Direction 1: Drawing Office (architectural engineering editorial)
1. **Character.** Quiet, paper-first and austere. The site reads like a studio's drawing set: drawings lead, photographs are evidence plates.
2. **Grid.** The 12-column grid is visible as faint construction lines in heroes. Strict symmetry within sheets.
3. **Type.** Light display weights; small captions everywhere.
4. **Photographs.** Secondary: numbered evidence plates after each drawing.
5. **Drawings.** The lead element on every page and entry.
6. **Components.** Sheet, Record, Figure.
7. **Home.** The venue plan as the hero image.
8. **Catalogue.** Every product shown as a drawing tile (photographs inside the pages).
9. **Product page.** Sheet first, then the record, then photographs.
10. **Turnkey.** A full drawing set: plan, section, sequence.
11. **Mobile.** Drawings re-flow to a single column; small labels become hard to read.
12. **Strengths and limits.** Most distinctive, and makes thin photography irrelevant. But: it needs about 15 drawings **before launch**; it loses Mega Fun's colour and excitement; it puts drawings in front of products whose principle is unconfirmed; and it tempts fake technical labelling. It departs furthest from the approved hero and brand.

### Direction 2: Installed Work (industrial portfolio editorial)
1. **Character.** Photograph-led and confident, like an architecture practice's portfolio.
2. **Grid.** Vitanov-style arithmetic mosaics.
3. **Type.** Statement paragraphs; few labels.
4. **Photographs.** Lead everywhere, in large groups.
5. **Drawings.** An appendix on Turnkey only.
6. **Components.** FigureGroup, Record.
7. **Home.** A photo mosaic after the hero.
8. **Catalogue.** Photo tiles; products without photographs as text rows.
9. **Product page.** Big image groups, then text.
10. **Turnkey.** Photographs of installations.
11. **Mobile.** Mosaics stack cleanly.
12. **Strengths and limits.** Real evidence and quick to build. But: **11 of 17 products have no photograph**, so the catalogue becomes half pictures and half bare text. The source photographs are mostly phone pictures (720–3600 px, some 480p video stills), which large mosaics expose. The illusion products would look like an afterthought. It does not show engineering knowledge.

### Direction 3: Engineering Studio (hybrid), **recommended**
1. **Character.** A specialist studio's publication: each product presented as **evidence + understanding + record**. Paper surfaces, one ink stage per page, brand colour only where it means something. The excitement comes from the photographs of colourful attractions and the ribbon at its fixed scales, not from effects.
2. **Grid.** The existing 12 columns and named edges. Arithmetic figure groups (§5.3), with drawings as the closing modules. Mirrored alternation down long pages.
3. **Type.** Bricolage at lighter display weights with a statement role; Instrument Sans for text, records and captions; no mono.
4. **Photographs.** Never cropped. Shown in pairs and groups of equal height. Each group has at most one lead.
5. **Drawings.** One per profile at least. Drawing entries in the catalogue where credible. A drawing set on Turnkey. Always classed and captioned.
6. **Components.** §6: PageHeader, SectionHead, Record, Figure, FigureGroup, Sheet, CatalogueIndex with three entry variants, FactRows, ProcessTrack, Stage, EnquiryClose.
7. **Home.**
   - The approved hero, unchanged.
   - A statement paragraph introducing the company.
   - A catalogue preview: three photo entries and one drawing entry, linking out.
   - The single ink stage, "Engineering", with the theatre plan and section sheet beside the trials clip or in place of it (decision D6).
   - The turnkey venue plan with the route drawing in once.
   - The enquiry close.
8. **Catalogue.** Structure's quiet index, grouped by family, with a filter row of real links; photo, drawing and text entries in one rhythm; an optional list view.
9. **Product page.** PageHeader → lead pair (photo + drawing) → Record (left) and description (right) → figure group → explainer sheets → related → enquiry.
10. **Turnkey.**
    - The construction header (E4).
    - The six stages (ProcessTrack).
    - A "Spatial planning" sheet (B1 + B2).
    - A geometry row (E2 + A6 + A1).
    - "Where it's made" (B5 when unblocked).
    - Credentials when they exist.
    - No videos (Phase 4).
11. **Mobile.** Single column with the same order. Pairs stay side by side when both fit at least 160 px wide, otherwise they stack. Records become label-above-value. Sheets keep their keys under the drawing.
12. **Strengths and limits.**
    - **Strengths:** it builds directly on what is implemented (grid, PhotoRows, Artwork, SectionHead, the brand); it turns the photography gap into a strength; it shows engineering knowledge.
    - **Limits:** it depends on a modest drawing programme (8 drawings at first); it needs discipline so "hybrid" never becomes "everything"; some profiles wait for company answers.

---

## 9. Preferred direction and rationale

### 9.1 Recommendation: **Direction 3, Engineering Studio**
- It is the only direction that works for all 17 products on today's evidence: 5–6 profiles, drawing entries for the drawable illusions, and honest text entries.
- It shows the quality the brief asks for (precision, editorial composition, technical credibility) through structure and drawings, not effects.
- It keeps Mega Fun's identity: logo, brand colours, Bricolage and Instrument Sans, the ribbon, the approved hero.
- It is also an evolution of the implemented site rather than a rebuild. Most of it is new composition rules and four or five new components.

### 9.2 What it takes from each reference
| Reference | Taken into Direction 3 |
|---|---|
| Structure | Quiet catalogue tiles with corner tags; the metadata `Record`; numbered figures; few type styles |
| DC Spaces | Statement paragraphs; consistent section openings; the "in short" record; sequences shown as sequences |
| Terminal | Photograph ↔ drawing pairing (static, honest); one dark-to-light change |
| Kortrijk Xpo | The ribbon as the single motif at fixed scales; brand-tinted dark text |
| Slav Vitanov | Arithmetic figure groups with one gutter; mirrored alternation; drawings as equal members of image groups; generous space around statements |

### 9.3 Departures from earlier decisions (for your approval)
| Earlier | Proposed | Why |
|---|---|---|
| Display headings at the current heavier weight | Lighter display weights (about 400–500); bold only for the hero accent | Editorial calm; every reference that reads as premium uses weight 400 display |
| "In short" facts in a separate band (implemented) | A `Record` column beside the description | The brief's O2 problem; Structure's strongest idea |
| Catalogue as rail + tiles + hairline list (implemented; Phase 1 already replaces it) | `CatalogueIndex` with three entry variants | Already in Phase 1; this defines its look |
| Hand-tuned `clamp` values | Utopia-derived scales | Precision you can explain |
| Engineering clip on Home (I6) | Decision D6 still open: keep the clip, or replace it with the theatre sheet | Consistency with removing clips from Turnkey |

---

## 10. Proposed artifact: scope and format

### 10.1 Format options
| Option | For | Against |
|---|---|---|
| **A. Isolated Astro preview route** (`/design-lab/…`, built only in dev and preview, `noindex`, excluded from production like other gated routes) | Uses the real tokens, fonts, grid, `astro:assets` images and existing SVGs, so what you approve is what ships. Responsive in a real browser. Reviewable through the dev server or the Cloudflare preview branch. Approved parts become production components with little rework. | Adds a few files to the repository (removable in one step); needs the dev server to view locally |
| B. Standalone HTML/CSS prototype | Opens from a file; easy to share | Duplicates tokens and components, so it drifts from the real site; images must be copied; approval doesn't carry over to code |
| C. Figma | Familiar for designers; comments | Needs an account; static widths, not true responsive; fonts and line lengths differ from the browser; double work |
| D. A hosted artifact page | Shareable link | Would publish photographs whose rights are still `pending` to an external service; not recommended until rights are approved |

**Recommendation: A**, an isolated Astro preview route. It is never part of a production build, and it is deleted or promoted after review.

### 10.2 Scope: one coherent specimen, six screens
All screens share one header, footer, grid, type scale and drawing family. A **grid overlay** (press G, or a visible toggle) shows the 12 columns and named edges, so alignment can be checked by eye.

| Screen | Path (proposed) | Demonstrates |
|---|---|---|
| 0. System sheet | `/design-lab/` | Type scale (Utopia), space scale, colour roles, the drawing key, Record, Figure and caption conventions, the three catalogue entry variants, buttons, the ribbon at its five scales |
| 1. Home | `/design-lab/home/` | The approved hero (unchanged) → company statement → catalogue preview (photo and drawing entries) → the ink Engineering stage → turnkey venue plan → enquiry close |
| 2. Attractions catalogue | `/design-lab/attractions/` | All 17 products with the **recommended** Phase 0 presentation, each marked "pending company confirmation" where it applies: grouped sections, filter row, photo, drawing and text entries, list view |
| 3. Profile, photo-rich | `/design-lab/attractions/motion-theatre/` | PageHeader, lead pair (photo + E1), Record, figure groups with mirrored leads, explainer sheets, related |
| 4. Profile, one or two photos | `/design-lab/attractions/9d-vr-egg/` | The "photo + drawing" model with A7, the corrected two-seat wording (draft copy, marked), the Record without unverified fields |
| 5. Turnkey & Engineering | `/design-lab/turnkey/` | Construction header, six stages, spatial planning sheet (B1 + B2), geometry row, "Where it's made" with its blocked state shown honestly; no videos |

**Content rules inside the artifact:**
- Only real Mega Fun copy and photographs, which are all `rights: pending`. That is why the artifact is preview-only.
- Draft copy that does not exist yet is shown as such, with a visible "draft" mark.
- Blocked drawings appear as labelled empty sheets ("awaiting company confirmation"), never as guesses.

**Drawings needed for the artifact:**
- The 4 existing ones (E1–E4).
- **Draft versions of A1 (Ames Room), A7 (9D VR Egg), B1 (theatre seating plan) and A6 (mirror maze, "typical arrangement")**, at review quality and visibly marked as drafts. This is the one place where the artifact goes slightly beyond "no new illustrations". It needs your approval (decision E3).

**Viewing:**
- Desktop at 1440 and 1024 px.
- Tablet at 768 px.
- Phone at 375 px.

I will review it at those widths in the browser pane and run an `impeccable` critique, then send you screenshots.

---

## 11. Example compositions

Spans refer to the 12-column grid ("1–6" means columns 1 to 6). Desktop first; phone notes after.

### Home (below the approved hero)
```
[ 1–6  .meta "Mega Fun Amusements" + statement paragraph (Bricolage 400, ~40 ch) ]
[ 7–12 company facts: Record rows (Established 2010 · Chennai) ]   only confirmed facts
--------------------------------------------------------------------------------------
[ 1–5  SectionHead "What we make" ]                  [ 7–12 one-sentence explanation ]
[ 1–3 photo entry ][ 4–6 photo entry ][ 7–9 photo entry ][ 10–12 drawing entry: Ames Room ]
                                                     [ 10–12 link "All 17 attractions" ]
--------------------------------------------------------------------------------------
STAGE (ink, one per page)
[ 1–5  "Engineering" + 2 sentences + link ]          [ 7–12 Sheet: B1 plan / B2 section pair ]
--------------------------------------------------------------------------------------
[ 1–12 venue plan (E3), route draws once ]
[ 1–5  SectionHead "Turnkey delivery" ]              [ 7–12 the six stage names, link ]
```
**Phone:** statement first, then facts; entries in pairs (2 × 2); the stage stacks the text above the sheet.

### Attractions catalogue
```
[ 1–6  .meta + H1 "Attractions" (light, large) ]     [ 7–12 statement intro ]
[ 1–12 filter row: All · Illusion · Themed walkthroughs · Motion theatres · VR · Games ]
--------------------------------------------------------------------------------------
[ 1–3  group name + count ]  [ 4–12 entries in equal-height rows: photo / drawing tiles ]
                             [ 4–12 text entries as hairline rows: name · one line · Enquire ]
... next group (each group opens with a 1 px ink rule)
```
**Phone:** the filter row scrolls horizontally inside its own strip (the page itself never scrolls sideways); the group name sits above the entries; tiles go one per row (or two when both fit at least 160 px).

### Profile, photo-rich (Motion Theatre)
```
[ 1–6  .meta "Motion theatres" + H1 ]               [ 7–12 statement: what it is, in one sentence ]
[ 1–12 lead pair: photo (auditorium) | E1 cutaway, equal height ]
[ 1–3  Record: Formats* · Motion base: 3 DOF (sourced) · Effects ]   [ 5–12 description, ≤68 ch ]
[ 1–12 FigureGroup: lead + stack (lead left) ]
[ 1–12 FigureGroup: lead + stack (lead right, mirrored) ]
[ 1–6  Sheet B1 plan ]                               [ 7–12 Sheet B2 section ]
[ related products ] [ enquiry close ]
```
*Formats shown only once Q-MT1 is answered.

### Profile, one or two photos (9D VR Egg)
```
[ 1–6  H1 ]                                          [ 7–12 statement ]
[ 1–6  photo (egg pair, portrait) ]                  [ 7–12 Sheet A7: front + side, same height ]
[ 1–3  Record: Seats: 2 (two capsules) · Motion: electric motion base (sourced) ]  [ 5–12 description ]
[ 1–12 second photo (booth) as a single figure, half width, edge B ]
```

### Turnkey & Engineering
```
[ 1–12 construction header (E4) with H1 on 1–6 ]
[ ProcessTrack: six stages ]
[ 1–5  SectionHead "Spatial planning" ] [ 7–12 explanation ]
[ 1–12 Sheet pair B1 | B2 ]
[ 1–12 geometry row: E2 | A6 | A1, three equal sheets, one caption line each ]
[ 1–5  "Where it's made" ]               [ 7–12 FactRows; B5 slot "awaiting confirmation" ]
```

---

## 12. Responsive principles
1. **Same order at every width.** Nothing is hidden on phones; nothing appears only on desktop.
2. **Edges collapse predictably.** Edge B becomes the left edge on tablet; on phones, every block starts at the margin.
3. **Pairs stay pairs while both figures are at least 160 px wide.** Otherwise they stack, keeping each figure whole.
4. **Portraits are capped** at 75% of the screen height on phones (implemented); still never cropped.
5. **Drawings have a phone version only if their labels would fall below 11 px.** In that case the drawing is re-authored with fewer labels; it is never just scaled down.
6. **Type and space scale fluidly** (Utopia). The space between sections never drops below the 3xl step.
7. **No horizontal page scroll at any width** (Terminal's flaw). Checked at 375, 768, 1024, 1440 and 1920 px.
8. **Touch:** tiles are whole links with at least 48 px targets. Hover effects are underline-only, and their touch equivalent is simply the link.

---

## 13. Risks and unresolved decisions

### Risks
| Risk | Mitigation |
|---|---|
| Drawings drift into fake technical drawings | Class labels on every caption; class C forbidden until data exists; a fake-label check in the review |
| The hybrid becomes busy | One lead per figure group; one stage per page; one hue per drawing; Impeccable `quieter` pass |
| Phase 0 answers change which products get pages | Presentation is data-driven (one field per product); the artifact shows the *recommended* classes, marked "pending confirmation" |
| Weak source photographs at large sizes | Never above native resolution; pairs rather than full-bleed where a source is small |
| Lighter display weights reduce the "playful" tone | Compare both weights in the system sheet (screen 0) before deciding |
| Artifact files left in the repository | One folder, preview-only route, removed or promoted after review |

### Decisions for you
| ID | Decision | My recommendation |
|---|---|---|
| E1 | Direction | Direction 3, Engineering Studio |
| E2 | Artifact format and scope (§10) | Isolated Astro preview route; six screens |
| E3 | May the artifact include **draft** drawings A1, A7, B1 and A6, visibly marked as drafts? | Yes. Without them the drawing system cannot be judged. |
| E4 | Lighter display weights for headings | Yes, compared side by side in screen 0 |
| E5 | Keep "no monospace" despite the references | Yes |
| E6 | Install Playwright Test, axe-core and SVGO now (for the artifact's QA), or at implementation | At implementation; the artifact is reviewed in the browser pane |
| E7 | Home Engineering stage: trials clip or the theatre sheet (= plan D6) | The theatre sheet, keeping the clip on the theatre's product page |
| — | Outstanding Phase 0 questions (Q-ID1, Q-ID2, Q-EGG1, Q-6S, Q-MT1–6, Q-HP1 and others) | Unchanged and still open; see `COMPANY_FACTS_TO_CONFIRM.md` |

### Material I could not inspect
- The Instagram slide images, and Parts 1 and 2 of the series.
- Park UI's site (timeouts; its README was read instead).
- Godly, Fonts In Use, Refero and Tailwind Plus content.
- Trio-Tech.
- Terminal and Kortrijk Xpo on a phone this session.
- Any filter, menu or accordion interaction on the reference sites this session.

---

## 14. Recommended next steps
1. You review this proposal and decide E1–E7.
2. On approval, I generate the artifact (§10): the system sheet first, then the five screens. Draft drawings follow the class rules.
3. I review it in the browser pane at 375, 768, 1024 and 1440 px, run an `impeccable` critique, fix what it finds, and send you screenshots with the grid overlay on and off.
4. You review the artifact. Approved parts feed Phases 1–5 of `REMAINING_DESIGN_IMPLEMENTATION_PLAN.md`: catalogue (1), drawing system (2), product pages (3), Turnkey (4), global consistency (5). Rejected parts are revised in the artifact first.
5. In parallel, and independent of design: the company answers the Phase 0 questions. Profiles and entries switch class as answers arrive.
