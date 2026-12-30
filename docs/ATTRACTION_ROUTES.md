# Attraction routes (owner decisions, 21 and 27 December 2026)

Exactly five products have their own page (Infinity Tunnel and Mirror Maze since 27 December 2026). Seven illusions are presented on two grouped pages (27 December 2026). Every other product is explained on its category page, and every link to it ("View attraction" in the catalogue, homepage tiles, related lists, legacy URLs) leads to its section or block there (`#slug`). The resolver decides this (`href` / `destination` on each attraction, `src/lib/resolve.ts`); `tests/routes.test.ts` checks the records, the redirects and every attraction link in both builds.

**Production today:** every product is still `status: review`, so production builds `/attractions/` with its empty state and no product or category pages; consolidated URLs then redirect to `/attractions/` (the redirect generator only writes a rule when its destination was built, and never shadows a built page). The table shows the preview build, which is what production will build as records are published.

## Products

**Discontinued (owner, 28 Dec 2026):** 9D VR Egg — 2 Seats, 9D VR Simulator — 6 Seats, The Walk VR and Hunter Shooting Simulator, with the categories Virtual Reality Attractions and Interactive Entertainment Machines, are removed from the site and the content model. Every old address redirects to `/attractions/` (`discontinued` in `src/config/redirects.ts`; `tests/routes.test.ts` guards it). Do not reuse their slugs. The removed files are archived in `3d-poc/_discontinued-products-2026-12-28/`.

| Attraction | Category | Presentation | Visitors | Catalogue link leads to | Legacy `/attractions/{slug}/` redirects to |
|---|---|---|---|---|---|
| Haunted House | Themed Indoor Attractions | profile | listed | `/attractions/haunted-house/` | `(own page)` |
| Jungle Safari | Themed Indoor Attractions | profile | listed | `/attractions/jungle-safari/` | `(own page)` |
| 5D–9D Motion Theatre | Immersive Theatre Systems | profile | listed | `/attractions/motion-theatre/` | `(own page)` |
| Ames Room | Illusion Experiences | entry | listed | `/attractions/spatial-perspective-illusions/#ames-room` | `/attractions/spatial-perspective-illusions/#ames-room` |
| Beuchet Chair | Illusion Experiences | entry | listed | `/attractions/spatial-perspective-illusions/#beuchet-chair` | `/attractions/spatial-perspective-illusions/#beuchet-chair` |
| Clone Room | Illusion Experiences | entry | listed | `/attractions/interactive-visual-illusions/#clone-room` | `/attractions/interactive-visual-illusions/#clone-room` |
| Face Swap Illusion | Illusion Experiences | entry | listed | `/attractions/interactive-visual-illusions/#face-swap-illusion` | `/attractions/interactive-visual-illusions/#face-swap-illusion` |
| Head on a Platter | Illusion Experiences | entry | listed | `/attractions/interactive-visual-illusions/#head-on-a-platter` | `/attractions/interactive-visual-illusions/#head-on-a-platter` |
| Infinite Hexagon | Illusion Experiences | held (owner, 21 Dec 2026) | preview only | `/attractions/category/illusion-experiences/#infinite-hexagon` | `/attractions/category/illusion-experiences/#infinite-hexagon` |
| Infinite Room | Illusion Experiences | held (owner, 21 Dec 2026) | preview only | `/attractions/category/illusion-experiences/#infinite-room` | `/attractions/category/illusion-experiences/#infinite-room` |
| Infinity Tunnel | Illusion Experiences | profile | listed | `/attractions/infinity-tunnel/` | `(own page)` |
| Kaleidoscope | Illusion Experiences | entry | listed | `/attractions/interactive-visual-illusions/#kaleidoscope-illusion` | `/attractions/interactive-visual-illusions/#kaleidoscope-illusion` |
| Mirror Maze | Illusion Experiences | profile | listed | `/attractions/mirror-maze/` | `(own page)` |
| Tilt Room | Illusion Experiences | entry | listed | `/attractions/spatial-perspective-illusions/#tilt-room` | `/attractions/spatial-perspective-illusions/#tilt-room` |

## Pages

| Route | What it is |
|---|---|
| `/attractions/` | Photo-led catalogue (unchanged design); filters link to the category pages; no "overview" links |
| `/attractions/category/themed-walkthroughs/` | Overview of Haunted House and Jungle Safari, linking to their pages |
| `/attractions/category/immersive-theatres/` | Overview of the Motion Theatre, linking to its page |
| `/attractions/category/illusion-experiences/` | Nine illusion products; Infinity Tunnel and Mirror Maze link to their pages, which hold their 3D figures, photographs and films; the other seven appear as two group entries linking to the grouped pages; mirror principles; Photographs & Videos not tied to a listed product. `#infinity-tunnel` and `#mirror-maze` still work |
| `/attractions/spatial-perspective-illusions/` | Ames Room, Beuchet Chair, Tilt Room |
| `/attractions/interactive-visual-illusions/` | Face Swap Illusion, Clone Room, Kaleidoscope, Head on a Platter |
| `/attractions/haunted-house/`, `/attractions/jungle-safari/`, `/attractions/motion-theatre/`, `/attractions/infinity-tunnel/`, `/attractions/mirror-maze/` | The five profile pages |

Old-site product URLs (`/products/…`, `/latest-update/…`) follow the same rule: profile page, else grouped page section, else category block, else the catalogue (`src/config/redirects.ts`).
