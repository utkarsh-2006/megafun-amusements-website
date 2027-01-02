# Design system — "Premium Playful Engineering"

## Logo

- Source files (workspace root): `logo no background.png` (3808×3696 RGBA) and `logo with bg.jpg`.
- Web asset: `src/assets/brand/megafun-logo.png`. This is the transparent version, trimmed to its visible bounds (3477×1150) and resized to 1600 px wide. Nothing else is changed.
- The logo's purple wordmark is designed for light backgrounds, so the site header and footer are light. On dark panels use `<Logo plate />` (a white plate). Never recolour, outline or redraw it.
- Favicon and app icons (`public/favicon.png`, `apple-touch-icon.png`, `icon-512.png`) are generated from the owner-supplied `favicon.png` at the project root (the swirl mark, centred on white).
- `public/og-default.png` is the full logo centred on the paper colour (1200×630).

## Colour

Sampled from the logo by averaging saturated pixels per hue band:

| Token | Hex | Sampled from | Use |
|---|---|---|---|
| `brand-blue` | `#1983f1` | "MegaFun" wordmark | Graphics, ribbon, focus ring, large accents |
| `brand-violet` | `#a352ed` | swirl underside | Graphics, bullets |
| `brand-magenta` | `#e332f1` | swirl | Graphics, ribbon end |
| `brand-deep` | `#3f057b` | "Amusements" | Primary buttons, text accents (AA on light) |
| `blue-700` | `#0a62c2` | derived | Links and eyebrows on light (≈5.3:1 on paper) |
| `blue-300` | `#7cbcff` | derived | Links and eyebrows on dark |
| `ink-900` / `ink-950` | `#160f2b` / `#0e0a1c` | derived (deep purple-black) | Dark "stage" panels |
| `paper` | `#f6f5fa` | — | Page background |
| `mist` / `line` / `line-strong` | `#eeecf5` / `#e3dfee` / `#c9c2dc` | — | Surfaces and rules |
| `text` / `muted` | `#150e29` / `#595270` | — | Body text (muted ≈7:1 on paper) |
| `on-dark` / `on-dark-muted` | `#f4f2fb` / `#b4adca` | — | Text on stage panels |

Rules: brand blue, violet and magenta fail text contrast on light surfaces, so use them for graphics only. The three-colour gradient is reserved for the **track ribbon** and the single accent word in the hero. There are no gradients elsewhere.

## Type

- **Display**: Bricolage Grotesque Variable, with optical sizing and tight tracking. Its slightly quirky letterforms carry the "playful" side.
- **Text**: Instrument Sans Variable, 17 px base, 1.6 line height.
- Scale (fluid `clamp`): `.t-hero` (to 102 px), `.t-display` (to 74 px), `.t-h2` (to 52 px), `.t-h3` (to 28 px), `.t-lead` (to 22 px).
- `.meta` (revised 19 Dec 2026): 13 px, weight 560, sentence case, muted, tabular numerals. It names sections, fields and groups. It replaces the indexed uppercase eyebrow ("01 — About"); numbers now appear only where order is real (the six delivery stages). `.eyebrow` remains as a legacy alias with the same quiet styling.

## Layout

Revised 19 December 2026 (implementation of `docs/FINAL_DESIGN_DIRECTION.md`).

- `.wrap`: max 1360 px, side padding 20 / 32 / 48 px.
- `.grid-12`: one grid for every page. 4 columns with a 16 px gutter below 640 px, 8 columns / 20 px to 1023 px, 12 columns / 24 px from 1024 px. Blocks start and end on column lines.
- **Named edges.** Edge A is column 1. Edge B is column 7 (half-way); every second block starts here (section explanations, reading columns, the enquiry card). The catalogue also uses column 4, after its 3-column rail. No other starting columns.
- **Section head** (`SectionHead`): optional meta label and heading on columns 1–5; the explanation from column 7, top-aligned to the heading. Stacks on small screens.
- **Inner page header** (`PageHeader`): meta label and H1 on columns 1–6; lead and actions from column 7, aligned to the title's last line. An optional engineering drawing sits full width below.
- **Spacing:** `.section` gives 80 px between sections on small screens and 128 px from 1024 px. `.after-head` gives 40 / 56 px from a section head to its content. Inside components use 4 / 8 / 12 / 16 / 24 / 32 px. Space above a heading is always larger than below it.
- **Rules:** a 1 px `text`-coloured rule opens a group (catalogue groups, definition lists, fact rows); `line`-coloured hairlines separate rows inside it.
- **Stage**: an inset dark panel with a 28 px radius. Used for the hero, the one Engineering section on Home and Turnkey, the enquiry close and the 404.

### Attraction pages (owner, 2 Jan 2027)

Product and grouped pages have their own type scale, one job per size (`src/styles/attraction.css`): name (48–116 px) · section heading (32–56) · experience (22–30) · lead (22–26) · text (16) · label (15). Text and figure stand on the figure's own colour (`src/config/attraction-grounds.ts`). Do not use these classes on other pages.

## Photography (revised 19 December 2026)

- **No photograph is cropped.** Photographs display at their natural proportions (`Photo.astro`). A fixed region with `object-fit: contain` is used only by the legacy `MediaFrame`.
- **Equal-height rows** (`PhotoRows.astro`). In a group of photographs, each one's width is proportional to its aspect ratio, so every row is a clean band whose two outer edges sit on the grid. A short last row keeps the same height and aligns left. Rows are composed by hand (`rows`) or built from a target (`target` = sum of aspect ratios per row).
- **Narrow portraits** in catalogue tiles keep their whole frame at the row height, set at the start of a cell at least 0.7 wide, so titles stay legible (`minRatio`). On phones, stacked portraits are capped at 75% of the screen height (still uncropped).
- **Photo corner:** 4 px (`--radius-photo`). The photograph is the subject; no shadows, frames or hover zoom.
- **Clips**: short muted MP4s, click to play, with a poster and a written description. Never autoplay or play with sound.
- Source originals and the derivation rules are in `docs/ORIGINAL_MEDIA_INVENTORY.md`.

## Engineering artwork

Generated SVG line drawings (`scripts/artwork/*.mjs` → `src/assets/artwork/`, inlined by `Artwork.astro`, registered in `src/config/artwork.ts`). The shared standard is in `docs/ILLUSTRATION_CONCEPT_EXPANSION.md` §2: true isometric or orthographic projection; fine strokes; faces shaded by role, in ink only; one accent (brand violet) per drawing on the element that carries the meaning; no text inside drawings. Each drawing is captioned with what it is and is not. A light and a dark (ink-surface) version are generated where needed.

## Signature elements

- **Track ribbon** (`Ribbon.astro`): a ride-track sweep that resolves into the logo's swirl, with a dashed "rail" alongside. It draws in on load in the hero and on the 404.
- **Process track** (`ProcessTrack.astro`): numbered stage nodes on a rail that fills with scroll progress. It runs horizontally on desktop and vertically on mobile.
- **Spec sheet** (`CapabilityList`, attraction specifications): definition-list rows with hairlines, plus a delivery-model tag (In-house / Partner-delivered / Externally sourced).
- **Portfolio rows** (home): the six attraction families as hairline rows (name, description, count), after one composed group of real photographs.
- **Catalogue** (`Catalogue.astro`, `CatalogueEntry.astro`, `CatalogueTextList.astro`): a filter row (All plus each group, with counts), then each group with its name, count and summary on columns 1–3 and its entries on columns 4–12. Three entry kinds, always distinguishable: **photograph** (natural proportions; a profile links to its page with "View attraction", otherwise "Enquire about X"), **drawing** (a white plate of one fixed ratio with an "Illustration" tag and the caption "Illustration of how it works; not a photograph") and **text** (index rows: name, summary, format, Enquire). Profile tiles never scale their photograph on hover: the title underlines, the label takes the brand colour and a 1 px rule draws under the tile.
- **Statement** (`.t-statement`): Bricolage 440, about 38 characters a line; a page's one-sentence description beside its title (columns 7–12).
- **Construction drawing**: the track ribbon drawn with its anchors and tangent handles (Turnkey header). It draws in once on load.

## Components

`Header` (sticky; popover mobile menu that works without JS), `Footer`, `Logo`, `SectionHead`, `PageHeader`, `Breadcrumbs`, `Photo`, `PhotoRows`, `Catalogue`, `AttractionRow`, `GroupedGallery`, `Artwork`, `MediaFrame`, `VideoEmbed`, `AttractionCard`, `ProjectCard`, `NewsCard`, `ProcessTrack`, `CapabilityList`, `ModelTag`, `EnquiryClose`, `EmailLink`, `Lightbox`, `DraftFlag`, `ProjectsArchive`, `Ribbon`, `OfficeMap`. `ProcessTrack compact` shows stage names only (the Home preview).

Buttons: `.btn` plus `.btn-primary` (deep purple), `.btn-light`, `.btn-outline` and `.btn-ghost-dark`. All are at least 48 px high.

## Motion (`src/scripts/motion.ts`)

| Hook | Effect |
|---|---|
| `data-hero-line` | Staggered rise of the hero and page-header lines on load |
| `data-draw` | Ribbon stroke draws on load (2.2 s) |
| `data-draw-scroll` / `data-progress` | Scrubbed with section scroll |
| `data-parallax="0.1"` | Subtle drift |
| `data-hero-stage` / `data-hero-scene` | The hero artwork turns slightly towards a mouse as one rigid plane and returns to rest (desktop pointers only) |
| `data-reveal` | Batched fade and rise once, when scrolled into view |

Two pages have their own small script, without GSAP: `home-motion.ts` (`data-rows`, `data-journey`) and `turnkey-motion.ts`. Their raised surfaces share one physical language: a surface lifts a few pixels with its words on it, tilts towards the pointer and throws a shadow; its box never moves.

- Reduced motion: GSAP is never downloaded and content renders statically.
- No JS: nothing is hidden. The `motion-ok` class that hides reveal targets is added only when motion will run, and it is removed after 2.5 s if `motion.ts` fails to load.

## Responsive

Checked at 375/390, 768, 1024, 1280, 1440 and 1600 px (19 Dec 2026). The rules for every breakpoint: the mobile menu is a full-screen sheet; the hero stacks media below the copy; grids collapse 3 → 2 → 1; the process track turns vertical; the contact draft panel moves below the form. Nothing scrolls horizontally (checked at 390 px).
