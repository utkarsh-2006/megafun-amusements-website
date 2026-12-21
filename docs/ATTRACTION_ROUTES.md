# Attraction routes (owner decision, 21 December 2026)

Exactly three products have their own page. Every other product is explained on its category page, and every link to it ("View attraction" in the catalogue, homepage tiles, related lists, legacy URLs) leads to its block there (`#slug`). The resolver decides this (`href` / `destination` on each attraction, `src/lib/resolve.ts`); `tests/routes.test.ts` checks the records, the redirects and every attraction link in both builds.

**Production today:** every product is still `status: review`, so production builds `/attractions/` with its empty state and no product or category pages; consolidated URLs then redirect to `/attractions/` (the redirect generator only writes a rule when its destination was built, and never shadows a built page). The table shows the preview build, which is what production will build as records are published.

## Products

| Attraction | Category | Presentation | Visitors | Catalogue link leads to | Legacy `/attractions/{slug}/` redirects to |
|---|---|---|---|---|---|
| Haunted House | Themed Indoor Attractions | profile | listed | `/attractions/haunted-house/` | `(own page)` |
| Jungle Safari | Themed Indoor Attractions | profile | listed | `/attractions/jungle-safari/` | `(own page)` |
| 5D–9D Motion Theatre | Immersive Theatre Systems | profile | listed | `/attractions/motion-theatre/` | `(own page)` |
| 9D VR Egg — 2 Seats | Virtual Reality Attractions | entry | listed | `/attractions/category/virtual-reality/#9d-vr-egg-2-seater` | `/attractions/category/virtual-reality/#9d-vr-egg-2-seater` |
| 9D VR Simulator — 6 Seats | Virtual Reality Attractions | held | held (preview only, reviewer note) | `/attractions/category/virtual-reality/#9d-vr-6-seater (reviewer only)` | `/attractions/category/virtual-reality/#9d-vr-6-seater` |
| The Walk VR | Virtual Reality Attractions | entry | listed | `/attractions/category/virtual-reality/#the-walk-vr` | `/attractions/category/virtual-reality/#the-walk-vr` |
| Hunter Shooting Simulator | Interactive Entertainment Machines | entry | listed | `/attractions/category/interactive-games/#hunter-shooting-simulator` | `/attractions/category/interactive-games/#hunter-shooting-simulator` |
| Ames Room | Illusion Experiences | entry | listed | `/attractions/category/illusion-experiences/#ames-room` | `/attractions/category/illusion-experiences/#ames-room` |
| Beuchet Chair | Illusion Experiences | entry | listed | `/attractions/category/illusion-experiences/#beuchet-chair` | `/attractions/category/illusion-experiences/#beuchet-chair` |
| Clone Room | Illusion Experiences | entry | listed | `/attractions/category/illusion-experiences/#clone-room` | `/attractions/category/illusion-experiences/#clone-room` |
| Face Swap Illusion | Illusion Experiences | entry | listed | `/attractions/category/illusion-experiences/#face-swap-illusion` | `/attractions/category/illusion-experiences/#face-swap-illusion` |
| Head on a Platter | Illusion Experiences | entry | listed | `/attractions/category/illusion-experiences/#head-on-a-platter` | `/attractions/category/illusion-experiences/#head-on-a-platter` |
| Infinite Hexagon | Illusion Experiences | held (owner, 21 Dec 2026) | preview only | `/attractions/category/illusion-experiences/#infinite-hexagon` | `/attractions/category/illusion-experiences/#infinite-hexagon` |
| Infinite Room | Illusion Experiences | held (owner, 21 Dec 2026) | preview only | `/attractions/category/illusion-experiences/#infinite-room` | `/attractions/category/illusion-experiences/#infinite-room` |
| Infinite Tunnel | Illusion Experiences | entry | listed | `/attractions/category/illusion-experiences/#infinite-tunnel` | `/attractions/category/illusion-experiences/#infinite-tunnel` |
| Kaleidoscope Illusion | Illusion Experiences | entry | listed | `/attractions/category/illusion-experiences/#kaleidoscope-illusion` | `/attractions/category/illusion-experiences/#kaleidoscope-illusion` |
| Mirror Maze | Illusion Experiences | entry | listed | `/attractions/category/illusion-experiences/#mirror-maze` | `/attractions/category/illusion-experiences/#mirror-maze` |
| Tilt Room | Illusion Experiences | entry | listed | `/attractions/category/illusion-experiences/#tilt-room` | `/attractions/category/illusion-experiences/#tilt-room` |

## Pages

| Route | What it is |
|---|---|
| `/attractions/` | Photo-led catalogue (unchanged design); filters link to the category pages |
| `/attractions/category/themed-walkthroughs/` | Overview of Haunted House and Jungle Safari, linking to their pages |
| `/attractions/category/immersive-theatres/` | Overview of the Motion Theatre, linking to its page |
| `/attractions/category/virtual-reality/` | 9D VR Egg and The Walk VR explained; 6-seater held (reviewer only); Photographs & Videos |
| `/attractions/category/interactive-games/` | Hunter Shooting Simulator explained beside its promotional artwork (no photographs yet) |
| `/attractions/category/illusion-experiences/` | Eleven illusion products explained; mirror principles; Photographs & Videos incl. the tunnel ride film |
| `/attractions/haunted-house/`, `/attractions/jungle-safari/`, `/attractions/motion-theatre/` | The three profile pages |

Old-site product URLs (`/products/…`, `/latest-update/…`) follow the same rule: profile page, else category block, else the catalogue (`src/config/redirects.ts`).
