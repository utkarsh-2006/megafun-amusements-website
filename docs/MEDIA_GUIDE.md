# Media guide

Media records are canonical (brief §5.2). A product photo belongs to one record in `src/content/media/`. Attractions, projects and articles reference it by ID and never copy it.

## Adding a supplied asset

1. **Image**: put the optimised original (JPEG/PNG/WebP, long edge ≤ 3000 px) at `src/assets/media/<area>/<file>`. Astro generates responsive WebP sizes at build time.
2. **Video**: long footage goes to the approved external host (YouTube or Vimeo). A short muted clip (≤ about 16 s, no audio, H.264, a few MB) may be committed to `public/media/video/<name>.mp4` with `file: video/<name>.mp4`, a poster and a text alternative; the build rejects any other video file. Make clips with `scripts/media/derive-originals.mjs`.
3. **Document** (PDF): put it in `public/documents/<file>.pdf`.
4. Edit the existing media record (e.g. `src/content/media/attractions/mirror-maze-still-1.yaml`) or create one:

```yaml
kind: image                     # image | video | document
file: attractions/mirror-maze-01.jpg      # images: under src/assets/media/; documents: under public/documents/
# external: { provider: youtube, id: "VIDEO_ID" }   # videos only
alt: "Guests walking through the mirror maze corridors"   # required for informative images
decorative: false
caption: "Mirror Maze installation"
credit: "Mega Fun Amusements"
source: "Company media library"
rights: approved                # pending | approved | restricted | expired
rightsConfirmedBy: "Name / role who confirmed usage rights"   # required when approved
rightsConfirmedOn: 2026-11-20
expires: 2028-01-01             # if the licence or release expires
# videos: poster: <image media id>, captionsAvailable: true, textAlternative: "…"
```

5. Remove the `awaiting` line once the file exists. Run `npm run verify`.

The attraction page and its card switch from the placeholder to the real asset with no layout change, because every slot has a fixed aspect ratio. Recommended crops: attraction lead 4:3, card 4:3, hero tiles 4:5 and 3:4, project 3:2, case-study hero 21:9, news cover 16:9. Keep the subject centred, since frames crop with `object-cover`.

## Hero artwork

`src/assets/hero/` holds the approved Motion Theatre illustration, already compressed, with transparency: desktop 1000/1500/2000 px and mobile 750/1100 px wide, each as AVIF and WebP. `HeroScene.astro` serves these files as they are (Astro does not re-encode them). It is an illustration, not a photograph of a product, and its alt text says so. The masters and Blender sources are outside this repository, in `3d-poc/motion-theatre-hero/` (`50_final/v004/`); export with `scripts/v004/export_web.py`.

## Motion Theatre 3D installation

`src/assets/installation/` holds the approved 32-seat model with its projection screen, exported from Blender:

| File | What it is |
|---|---|
| `motion-theatre.glb` | The model for the viewer, 767 KB (481 KB gzipped). Loads only when a visitor asks for it. |
| `installation-{800,1280,1920,2560}.{avif,webp}` | The complete installation, transparent. The page's opening picture. |

These are renders, never photographs: they stay out of Photographs & Videos, and the captions say what they are. The seating follows photographs of one installed theatre. **The screen's size, distance and height, and the film on it, are visual estimates**, and the page says they are illustrative. Do not quote dimensions from the model. Sources, assumptions and Blender files are outside this repository, in `3d-poc/motion-theatre-installation/` (`00_docs/EVIDENCE.md`). To update: `scripts/v002/add_screen_glb.py` writes the GLB and `scripts/v002/site_assets.py` the pictures; copy both here.

## Jungle Safari 3D room

Files in `src/assets/jungle-safari/`, from the approved web version v002 (master copies: `3d-poc/jungle-safari/50_web/`).
- `jungle-safari.pack.gz` (1.49 MB) is the normal download; `jungle-safari.glb` (2.94 MB) is the fallback. Always replace the two together.
- `room-{800,1280,1920,2560}.avif/.webp`: the still picture, from the approved render `3d-poc/jungle-safari/40_renders/web_v003/primary.png`. Its background is transparent. It must match the first view in `views.js`, or the picture jumps when the model opens.
- `viewer.js` differs from its master only by the `fallback` option, which gives it the GLB's published address.

## Haunted House 3D walkthrough

Files in `src/assets/haunted-house/` (master copies: `3d-poc/haunted-house/50_web_v002/`; the GLB and the earlier single download: `50_web/`), made from the approved model `haunted_house_detailed_v002.blend`, which is never changed.
- `haunted-house.light.pack.gz` (2.24 MB) opens first; `detail/*.avif` (20 files, 3.62 MB together) are the approved sharp pictures, loaded scene by scene; `haunted-house.glb` (9.54 MB) is the fallback. Always replace all of them together.
- `walkthrough-{800,1280,1920,2560}.avif/.webp`: the still picture, from `3d-poc/haunted-house/40_renders/web_v001/primary.png`. It must match the first view in `views.js`, or the picture jumps when the model opens.
- The front carries the lettering of the photographed installation. The product is called Haunted House everywhere on the site.
- Sizes in the model are estimates for illustration. Do not quote them.
- To update: `3d-poc/haunted-house/scripts/web/` (`low.py`, `export.py`, `bake.py`, `volume.py`, `build.py`, `two_stage.py`, `poster.py`, `poster_site.py`); see `00_docs/WEB_v001.md` there.

## Infinity Tunnel 3D figure

Files in `src/assets/infinity-tunnel/` (master copies: `3d-poc/infinity-tunnel/50_web/src/`).
- `infinity-tunnel.bin.gz` (0.26 MB): the model with its baked light. The coloured marks are drawn by `viewer.js`.
- `outside-` and `inside-{1280,1920,2560}.avif/.webp`: pictures taken from the viewer itself. They must match `HOME` and `INSIDE` in `views.js`, or the picture jumps when the model opens.
- Sizes, the outside of the tube and the second stair are estimates from photographs and film. Do not quote them.
- To update: `3d-poc/infinity-tunnel/scripts/v002/` (`tunnel.py`, `posters.py`); checks against the built site: `scripts/site/`.

## Mirror Maze 3D figure

Files in `src/assets/mirror-maze/` (master copies: `3d-poc/mirror-maze/80_final/`).
- `mirror-maze.bin.gz` (0.16 MB): the baked light and the visitor. The room itself is built by `room.js`, and the coloured marks are drawn by `shaders.js`.
- `inside-{1280,1920,2560}.avif/.webp`: the opening view, taken from the viewer itself. Take it again if the opening view changes, or the picture jumps when the model opens.
- The size of the room, its layout and the arrangement of the marks are ours, made after the photographs. Do not quote them. The visitor is nobody's likeness.
- To update: `3d-poc/mirror-maze/80_final/blender/` (`dump.mjs`, `visitor.py`, `scene.py bake`, `pack.py`), `scripts/flab.py poster`; checks against the built site: `scripts/site/test.py`.

## Illusion figures

Files in `src/assets/illusions/` (sources: `3d-poc/ames-room/scripts/`).
- `people.bin.gz` (0.31 MB): the two people, equal in height and nobody's likeness, shared by the illusion figures. `ames-room.bin.gz` (0.08 MB): the wall print and the baked light.
- `ames-room-{wide,square}-*.avif/.webp`: the opening view, taken from the viewer itself; square for phones. Take them again (`stills.py`) if the opening view changes.
- The room's proportions are fitted to the company's photograph; its real size is not known. Do not quote them. The wall print is ours, in the photograph's style and colours.
- To update: `people.py`, `light.py`, `pack.py`, `stills.py`; checks against the built site: `site.py use|edges|sizes`.
- Beuchet Chair (sources: `3d-poc/beuchet-chair/scripts/`): `beuchet-chair.bin.gz` (0.40 MB) holds its two people, the chair and the baked light; `beuchet-chair-{wide,square}-*` are its opening view. Proportions are fitted to the company's photograph; its real size is not known. To update: `people_final.py`, `scene.py`, `pack.py`, `stills.py`, then `site.py`.
- Tilt Room (sources: `3d-poc/tilt-room/scripts/`): `tilt-room.bin.gz` (0.34 MB) holds its guest, one panel of the printed wall and the baked light; `tilt-room-{wide,square}-*` are its opening view. Proportions and the slant are fitted to the company's photograph; the real sizes and angle are not known. To update: `print.py`, `panel.py`, `guest_final.py`, `scene.py`, `pack.py`, `stills.py`, then `site.py`.
- Face Swap Illusion (sources: `3d-poc/face-swap/scripts/`): `face-swap-illusion.bin.gz` (0.66 MB) holds its two guests and the baked light; the reflection is drawn live, not stored. `face-swap-illusion-{wide,square}-*` are its opening view. Proportions are fitted to the company's photograph; the real sizes are not known. To update: `people.py a`, `people.py b`, `scene.py`, `pack.py`, `stills.py`, then `site.py`.
- Clone Room (sources: `3d-poc/clone-room/scripts/`): `clone-room.bin.gz` (0.43 MB) holds its one guest, one piece of the table and the baked light; the reflections are drawn live, not stored, and the wall prints are drawn by `clone-room.js`. `clone-room-{wide,square}-*` are its opening view. Proportions are fitted to the company's photograph; the real sizes and the angle between the mirrors are not known. To update: `scene.py`, `pack.py`, `stills.py`, then `site.py`.
- Kaleidoscope (sources: `3d-poc/kaleidoscope/scripts/`): `kaleidoscope-illusion.bin.gz` (0.42 MB) holds its one guest twice, in full and as a lighter mesh for small reflections, with the baked light; the reflections and the coloured light behind are drawn live by `kaleidoscope.js`. `kaleidoscope-illusion-{wide,square}-*` are its opening view. Proportions are fitted to the company's photograph; the real sizes are not known. To update: `mk_guest_final.py`, `guest_final.py a`, `scene.py`, `pack.py`, `stills.py`, then `site.py`.
- Head on a Platter (sources: `3d-poc/head-on-a-platter/scripts/`): `head-on-a-platter.bin.gz` (0.46 MB) holds its one guest, the table and the baked light, with the mirrors standing and without them; the reflections and the two printed walls are drawn live by `head-on-a-platter.js` and `platter-print.js`. `head-on-a-platter-{wide,square}-*` are its opening view. Proportions are fitted to the company's photograph; the real sizes are not known. To update: `mk_guest_final.py`, `guest_final.py a`, `scene.py`, `pack.py`, `stills.py`, then `site.py`.

## Presentation pictures

Renders of the approved 3D models for the homepage portfolio and the main attractions catalogue (owner, 28 Dec 2026). They replace nothing in the media records: every photograph is kept and still used on the product, grouped and category pages.

- **Where:** `src/config/presentation.ts` (file and description per attraction), `src/assets/presentation/{slug}-catalogue.jpg` and `{slug}-home.jpg`, shown by `PresentationImage.astro`.
- **Two purposes:** `catalogue` shows clearly what the attraction looks like; `home` (Motion Theatre, Infinity Tunnel, Mirror Maze, Jungle Safari) is composed for impact. The Motion Theatre `home` picture is also the film thumbnail on Turnkey & Engineering.
- **Shapes:** Motion Theatre 2:1; Haunted House, Infinity Tunnel, Jungle Safari and Mirror Maze 16:9; Ames Room, Beuchet Chair and Tilt Room 4:3; Face Swap, Clone Room, Kaleidoscope and Head on a Platter 4:5. Members of one group share a shape so their row stays even. Pictures are never cropped.
- **Made in** the external 3D workspace `3d-poc/product-visuals/` (Blender, from read-only copies of the approved models): `scripts/finals1.sh` and the scene scripts render to `40_renders/`; `scripts/export_web.py` writes the files here. No AI image generation.
- **Delivery:** Astro makes AVIF and WebP in up to eight widths; the browser takes the size it needs, only when the picture comes near the screen.

## Venue planning drawing

The picture of Turnkey & Engineering → Spatial Planning (owner, 30 Dec 2026: Study A). It was also on Home until 2 Jan 2027; Home now has its own line drawing, made in code (`RoomDrawing.astro`, `roomStages` in `src/config/artwork.ts`).

- **Where:** `src/assets/venue-planning/venue-planning.jpg`, and `venue-planning-phone.jpg` (the same drawing with a larger title, up to 640px wide). Shown by `VenueDrawing.astro`; description and caption in `src/config/artwork.ts` (`venuePlanning`, class `concept`).
- **What it shows:** a cutaway of a whole venue with its floor plan in the corner. Both come from one layout, `scripts/artwork/venue-study/layout.mjs`; the attractions are read-only copies of the approved 3D models. Illustrative: no dimensions, scale, structure or safety information, and no legend, numbers or labels.
- **Made in** the external 3D workspace `3d-poc/venue-axonometric/`. To remake it after a layout change: `node scripts/artwork/venue-study/export.mjs <workspace>/work/layout.json`; `node scripts/artwork/venue-study/draw.mjs` and copy `venue-study-plan.svg` to `<workspace>/work/plan.svg`; then in the workspace `assemble.py`, `render.py -28 48 3200 32 A 1.5`, `ink.py A`; then, from this folder, `compose.py`. Save `final/study-A.png` and `final/study-Aphone.png` here as JPEG. No AI image generation.
- **Replaced:** `venue-concept*.svg` and `PlanSheet.astro` are kept but unused.

## Placeholders

A media record with `rights: pending` and no file renders as a hatched **"Development placeholder"** panel showing its `awaiting` text, and only in preview builds. Production builds never include pending media. An `approved` record without a file fails the build. Stock or generated images must never be recorded as `approved` evidence of Mega Fun products or installations.

## Expiry

When `expires` passes, the asset disappears at the next build. Any page that then falls below its gate (for example an attraction with fewer than 2 stills) is withheld automatically, and the build log lists it.

## Inventory: awaited assets (as of 17 November 2026)

None of the company's media library has been supplied yet. The existing website has product tiles and unlabelled gallery images (hosted by NowFloats/withfloats). Their rights, resolution and subjects must be confirmed before use. They have **not** been downloaded.

| Needed for | Records awaiting | Minimum to publish |
|---|---|---|
| 5D–9D Motion Theatre | `motion-theatre-still-1/2` | 2 stills, or 1 video + poster |
| Haunted House | `haunted-house-still-1/2` | same |
| Jungle Safari | `jungle-safari-still-1/2` | same |
| Mirror Maze | `mirror-maze-still-1/2` | same |
| Tilt Room | `tilt-room-still-1/2` | same |
| Kaleidoscope | `kaleidoscope-illusion-still-1/2` | same |
| Infinity Tunnel | `infinite-tunnel-still-1/2` | same |
| Infinite Room | `infinite-room-still-1/2` | same |
| Infinite Hexagon | `infinite-hexagon-still-1/2` | same |
| Head on a Platter | `head-on-a-platter-still-1/2` | same |
| Face Swap Illusion | `face-swap-illusion-still-1/2` | same |
| Ames Room | `ames-room-still-1/2` | same |
| Beuchet Chair | `beuchet-chair-still-1/2` | same |
| Projects / Selected Work | none yet | 1 approved image per showcase; 3 for a case study |
| Capability evidence (FRP facility, engineering) | none yet | optional evidence images |
| Capability profile PDF | none | 1 approved PDF, then set `company.capabilityProfileMediaId` |
| News covers | none | 1 approved image per article |
| Demonstration videos | none | external host + poster + text alternative |
| Updates gallery | `gallery-01` … `gallery-10` (`src/content/media/gallery/`): the 10 unlabelled images on the old site's gallery page | Subject, caption and usage rights per image; then `file` + `rights: approved` |

Brochures, historical photographs and installation photographs: awaited. Record each one as a media record when supplied.
