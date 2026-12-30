# Original media inventory

Inventory of the company's original photographs and videos supplied on 19 December 2026 in `D:\megafun\megafun media\New folder` (40 photographs, 31 videos, plus a `resize/` subfolder of 16 earlier padded copies). Every file was opened and looked at; identifications are from what the picture shows, not from file names alone.

**Source files are never modified.** Web derivatives are made by `scripts/media/derive-originals.mjs`:

- Photographs: EXIF orientation applied; long edge capped at 2400 px; **no cropping**; all metadata (including GPS) stripped; JPEG quality 84. Output in `src/assets/media/…`; Astro makes the responsive WebP sizes at build time.
- Three subjects exist only as the earlier padded squares in `media/gallery/` (no original supplied). For those, only the blurred padding was trimmed; the photograph inside is kept whole.
- Videos: short muted excerpts (no audio track), H.264, at most 16 s, in `public/media/video/`, with a poster frame in `src/assets/media/video-posters/`. They play only when the visitor presses play (`preload="none"`; no autoplay, no sound).

All media records are `rights: pending`. They appear in preview builds only. Production shows them once you approve each record (`rights: approved`, `rightsConfirmedBy`) **and** the attraction itself is published.

## 1. Photographs used on the site

Ratio is width ÷ height after orientation. Use: **H** home · **C** catalogue lead · **P** product page · **G** gallery · **T** Turnkey. Kind: wide view, close-up, installation (in place before opening), or context.

### 5D–9D Motion Theatre (`motion-theatre`)

Identified from what the photographs show: theatre seating rows facing a screen, seats on individual bases, effect fans. The 5D entrance sign confirms the format. **Question:** which formats (5D, 7D or 9D) each installation is.

| Source file | Original size | Ratio | Shows | Kind | Use | Media ID |
|---|---|---|---|---|---|---|
| 1-simulator.jpg | 3264 × 1472 | 2.22 | Two seat blocks either side of a violet-lit stair, from the screen end | wide | H, C (lead), P, G | motion-theatre-auditorium |
| 3-simulator.jpg | 3264 × 1472 | 2.22 | View over the seats to the screen; wall fans | wide | P | motion-theatre-to-screen |
| 4-simulator.jpg | 3519 × 1759 | 2.00 | Two seat blocks on a raised platform, blue walls, red aisle | wide | P, G | motion-theatre-raised-platform |
| 5-simulator.jpg | 1280 × 963 | 1.33 | Tiered theatre, seats still in protective film | installation | P, G | motion-theatre-tiered |
| 2-simulator.jpg | 1256 × 562 | 2.23 | Same theatre from the side | installation | P | motion-theatre-tiered-side |
| IMG_20240523_104958.jpg | 3264 × 1472 | 2.22 | Close view along a row of leather seats | close-up | P | motion-theatre-seat-row |
| simulator3.jpeg | 1024 × 768 | 1.33 | Compact theatre, black acoustic panels | wide | P, G | motion-theatre-compact |
| simulator4.jpeg | 768 × 1024 | 0.75 | Same, along the aisle | wide | P | motion-theatre-compact-aisle (record kept; taken off the product page at the owner’s request, 25 Dec 2026) |
| WhatsApp Image 2018-09-02 at 1.53.01 PM.jpeg | 864 × 1152 | 0.75 | Entrance signed “Xtreem 5D Theater” | context | held (21 Dec 2026: promotional signage, branding and identity unconfirmed, Q-MT5) | motion-theatre-5d-entrance |

**Question:** is “Xtreem 5D Theater” Mega Fun's own branding or a client's? If it is a client's, confirm that the client is happy for it to be shown.

### 9D VR Egg, 2 seats (`9d-vr-egg-2-seater`)

| Source file | Original size | Ratio | Shows | Kind | Use | Media ID |
|---|---|---|---|---|---|---|
| 1-egg.jpg | 2610 × 4640 | 0.56 | Two egg capsules with blue light rings on a lit base | close-up | H, C (lead), P, G | 9d-vr-egg-pair |
| 2-egg.jpg | 1280 × 960 | 1.33 | Installed in a themed “9D Zone” booth with a kiosk | installation | P, G | 9d-vr-egg-booth |

### Mirror Maze arches (media IDs still begin `infinite-tunnel-`)

Pointed arch frames repeating to a vanishing point. First filed under the Infinity Tunnel; they show the Mirror Maze (owner, 27 Dec 2026) and are captioned so.

| Source file | Original size | Ratio | Shows | Use | Media ID |
|---|---|---|---|---|---|
| 1-mirror.jpg | 1800 × 4000 | 0.45 | Magenta arches | H, C (lead), P, G | infinite-tunnel-magenta |
| 2-mirror.jpg | 1800 × 4000 | 0.45 | Red arches and floor lines | P, G | infinite-tunnel-red |
| IMG-20240127-WA0127.jpg | 720 × 1600 | 0.45 | Amber | P | infinite-tunnel-amber |
| 3-mirror.jpg | 720 × 1600 | 0.45 | Green frames, magenta tunnel | P | infinite-tunnel-green |

### Mirror Maze (`mirror-maze`)

Pointed arches multiplied in several directions (corridors branch), as in a maze. **Question:** please confirm that both the panoramic arch photographs and the painted “confetti” arches are the Mirror Maze. They look like two different installations.

| Source file | Original size | Ratio | Shows | Use | Media ID |
|---|---|---|---|---|---|
| IMG_20250707_120041.jpg | 3264 × 1472 | 2.22 | Green and blue arches | H, C (lead), P, G | mirror-maze-green |
| IMG_20250707_120034.jpg | 3264 × 1472 | 2.22 | Red arches | P, G | mirror-maze-red |
| 4-mirror.JPG | 2736 × 3648 | 0.75 | Painted confetti arches, red floor lines | G only, unassigned (21 Dec 2026: identity open, Q-MM2) | mirror-maze-confetti |
| DSC00233.JPG | 2736 × 3648 | 0.75 | Corridor of painted arches | G only, unassigned (21 Dec 2026: identity open, Q-MM2) | mirror-maze-confetti-corridor |

### Haunted House (`haunted-house`)

| Source file | Original size | Ratio | Shows | Use | Media ID |
|---|---|---|---|---|---|
| DSC02659.JPG | 3435 × 1856 | 1.85 | Painted façade, “Haunted Hospital” | C (lead), P, G | haunted-house-facade |
| 1-hh.JPG | 3648 × 2736 | 1.33 | Figures under bloodstained sheets on beds | P, G | haunted-house-ward |
| 8-hh.JPG | 3648 × 2736 | 1.33 | Skull and drapery between lanterns | P, G | haunted-house-lanterns |
| 6-hh.JPG | 2736 × 3648 | 0.75 | Ghost figure on a vine swing | P, G | haunted-house-swing |
| 3-hh.JPG | 2736 × 3648 (rotated) | 0.75 | Shrouded figure on a stretcher | P | haunted-house-stretcher |
| 7-hh.JPG | 2736 × 3648 | 0.75 | Hanging bound figure | P | haunted-house-bound-figure |

**Question:** is “Haunted Hospital” the name of this product, or of one installation of the Haunted House?

### Jungle Safari (`jungle-safari`)

| Source file | Original size | Ratio | Shows | Use | Media ID |
|---|---|---|---|---|---|
| 2-jungle.JPG | 3648 × 2736 | 1.33 | Tiger among flowers | H, C (lead), P, G | jungle-safari-tiger |
| 1-jungle.JPG | 2592 × 1944 | 1.33 | Dinosaur head through vines | P, G | jungle-safari-dinosaur-vines |
| 4-jungle.JPG | 3648 × 2736 | 1.33 | Crocodile | P, G | jungle-safari-crocodile |
| 3-jungle.JPG | 3648 × 2736 | 1.33 | Dinosaur in foliage | P | jungle-safari-dinosaur-foliage |
| 5-jungle.JPG | 3648 × 2736 | 1.33 | Painted dinosaur, autumn leaves | P, G | jungle-safari-dinosaur-autumn |
| 6-jungle.JPG | 3648 × 2736 | 1.33 | Crocodile under green light | P | jungle-safari-crocodile-green |

### Head on a Platter (`head-on-a-platter`), legacy file only

| Source | Size used | Ratio | Shows | Use | Media ID |
|---|---|---|---|---|---|
| media/gallery/2-illusion_house.png (padding trimmed) | 808 × 1080 | 0.75 | A guest's head on a brass platter on a glass-sided table | C (lead), P, G | head-on-a-platter-photo |

The product still needs a second photograph (the page gate needs two). **Request:** the original of this photograph and one more.

## 2. Photographs kept unassigned (identity uncertain)

The leaning and hexagonal-room photographs were identified on 27 Dec 2026 as the Tilt Room and the Clone Room (they are larger frames of the pictures the owner supplied under those names) and are used on those attractions; their media IDs are unchanged. The rest appear only in the gallery, under “Illusion Experiences”, and are not named as any product.

| Source | Size used | Shows | Probably | Media ID |
|---|---|---|---|---|
| 5-mirror.jpg | 1472 × 3264 | Red light lines repeated by facing mirrors | Infinite Room or Infinite Hexagon | illusion-unassigned-red-reflections |
| media/gallery/illusion_house.png (trimmed) | 808 × 1080 | A guest leaning steeply against a wall of coloured triangles | **Tilt Room** (identified) | illusion-unassigned-leaning |
| media/gallery/mirror_illusion.png (trimmed) | 798 × 1080 | A guest repeated in a mirrored room with a hexagonal ceiling light | **Clone Room** (identified) | illusion-unassigned-hexagon-room |

The black edges baked into the Ames Room, Face Swap and Kaleidoscope files are trimmed in the web copies (27 Dec 2026, `scripts/media/derive-originals.mjs`); nothing of the photographs is removed.

Not used: `media/gallery/infinity_tunnel.png`. It is a hexagonal light tunnel (Infinite Hexagon or Infinity Tunnel) and no original was supplied.

## 3. Photographs not used, and why

| Source | Reason |
|---|---|
| IMG_20171016_172238.jpg | Near-duplicate of 1-egg.jpg (same capsules, moments apart) |
| WhatsApp Image 2018-09-02 at 1.53.02 PM.jpeg | Near-duplicate of the 1.53.01 entrance photograph |
| IMG_20250707_120029.jpg | Third panoramic of the maze, very close to 120041 |
| 2-hh.JPG | Near-duplicate of 1-hh.JPG |
| 4-hh.JPG, 5-hh.JPG | Too dark to read at web sizes |
| simulator2.jpeg, simulator5.jpeg | Same compact theatre as simulator3/4; kept in reserve |
| resize/*.png | Earlier padded copies of the originals above (superseded) |

## 4. Videos

Each clip was viewed at three points (15%, 50%, 85%). Durations are original lengths.

### Used, as short muted clips

| Source | Original | Excerpt | Shows | Used on | Media ID |
|---|---|---|---|---|---|
| Motion bases during trials.mp4 | 848 × 478, 35 s | 2–18 s | Motion seats under test, haze effect | Home (Engineering), Turnkey (Technical), Motion Theatre page, gallery | motion-bases-trials |
| WhatsApp Video 2025-09-28 at 12.18.13_c5f6ef9d.mp4 | 848 × 478, 71 s | 4–18 s | Tiered theatre (seats in film) running before opening | Turnkey (stages), Motion Theatre page, gallery | motion-theatre-installation |
| WhatsApp Video 2024-12-14 at 9.19.21 AM.mp4 | 720 × 1280, 48 s | 1–13 s | Walking into the Mirror Maze, red/blue lighting | Illusion Experiences page, gallery | infinite-tunnel-walk |
| croco 3.wmv | 640 × 480, 9 s | whole | Animatronic crocodile moving its jaws and head | Jungle Safari page, gallery | jungle-crocodile-animatronic |

Total for the four clips: 8.7 MB.

### Not used

| Source | Shows | Reason |
|---|---|---|
| WhatsApp Video 2025-03-22 at 4.04.35 PM.mp4 | Mirror Maze walk | Byte-identical duplicate of the 2024-12-14 clip |
| Motion bases testing during trials.mp4, Motion bases without public.mp4 | Motion seats under test | Same scene as the clip used; the second shows identifiable people |
| WhatsApp Video 2023-11-16 at 12.43.14 PM.mp4 | Underside of a motion platform, actuators and wiring | Genuine engineering footage, but dark and unsteady. A steadier take of this would be the strongest engineering clip on the site. |
| WhatsApp Video 2025-03-22 at 4.04.38 PM.mp4 | Tunnel, then a green mirror maze with visitors | Identifiable people |
| maze vertical video.mp4 | Red arches, green laser mirror maze | Usable later; kept in reserve |
| GRS tunnel ride.mp4, tunnel ride.mp4 | The Infinity Tunnel | References for its 3D figure; the first is on YouTube (`tunnel-ride`) |
| WhatsApp Video 2018-05-22, 2018-09-03 | Egyptian-themed dark walkthrough | Product not in the catalogue; **question** |
| WhatsApp Video 2019-02-15 | Themed religious diorama | Product or project not in the catalogue; **question** |
| VID_20230412_114603.mp4 (4K, 1.2 GB), 16.09.23.mp4, jungle video with bg.mp4 | Jungle walkthrough | Mostly too dark; the 4K file could yield a good clip with grading |
| ape man*.wmv, crocodile*.wmv (other than croco 3), movie part 4.wmv, walk through 1/2.wmv | Jungle animatronics and walkthrough | Very dark or repetitive; croco 3 is the clearest |
| video full.mp4, video finished.mp4, WhatsApp Video 2025-09-04/09-27 (×2) | Haunted walkthrough | Too dark, shaky |

## 6. Added 21 December 2026

Thirteen new image files in the same folder (file dates 21 Dec 2026) and four YouTube videos supplied by the owner. Every image was opened; the illusion photographs are small web-sized originals (≤ 500 px), so they are shown near their natural size and never enlarged in processing. Identity comes from the owner's file names **and** what each picture shows. People appear in several photographs (Q-ID2b also applies: may they be shown?).

| Source file | Size | Ratio | Shows | Nature | Product | Media ID | Shown on |
|---|---|---|---|---|---|---|---|
| theatre1.png | 600 × 450 | 1.33 | Rows of black seats with red backs, black acoustic panels, projectors | photograph | Motion Theatre | motion-theatre-red-seat-rows | Motion Theatre page (Photographs & Videos), gallery |
| ames room.png | 500 × 281 | 1.78 | Two guests in the far corners, one far smaller | photograph | Ames Room | ames-room-photo | Catalogue, Illusion page gallery, Updates gallery |
| beuchet chair.png | 282 × 500 | 0.56 | A guest seated on a red chair, another appearing to touch the seated guest’s head | photograph | Beuchet Chair | beuchet-chair-photo | same |
| clone room.png | 500 × 500 | 1.00 | One guest repeated in a mirrored room with a hexagonal ceiling light | photograph | Clone Room (new record, Q-CR1) | clone-room-photo | same |
| face swap.png | 281 × 500 | 0.56 | A guest seen through horizontal mirror strips | photograph | Face Swap Illusion | face-swap-illusion-photo | same |
| headplatter.png | 400 × 500 | 0.80 | A guest's head on a yellow platter on a glass-sided table | photograph | Head on a Platter | head-on-a-platter-table | same (now its catalogue image) |
| infiitetunnel.png | 500 × 281 | 1.78 | A round tunnel of short coloured light lines | photograph | Infinity Tunnel | infinite-tunnel-photo | same |
| kalieidoscope.png | 500 × 400 | 1.25 | A face repeated in triangular mirror facets | photograph | Kaleidoscope Illusion | kaleidoscope-illusion-photo | same |
| tilt room2.png | 400 × 500 | 0.80 | A guest leaning steeply against a wall of coloured triangles | photograph | Tilt Room | tilt-room-photo | same |
| walkvr1.png | 1536 × 1024 | 1.50 | Illustrated woman in a VR headset on a plank above a city, "The Walk VR" | **promotional artwork** | The Walk VR | the-walk-vr-promotional | Catalogue image; VR page explanation (captioned as promotional artwork); never in photo galleries |
| huntingsimulator.png | 1086 × 1448 | 0.75 | Illustrated hunter and animals over a game cabinet, "Hunting Simulator" | **promotional artwork** | Hunter Shooting Simulator | hunter-shooting-simulator-promotional | Catalogue image; Interactive page explanation; never in photo galleries |
| 6-mirror.jpg | 800 × 533 | 1.50 | Pointed stone-coloured arches over red carpet repeating in mirrors | photograph | **held, not used** | — | Closely resembles a well-known mirror maze abroad (Moorish arches, red carpet); nothing ties it to a Mega Fun installation. **Q-MM4** |
| Jungle_101.png | 331 × 500 | 0.66 | A photo-real T-rex head among sunlit palms | photograph | **held, not used** | — | Unlike every Jungle Safari photograph (painted figures, indoor lighting); looks like a stock image. **Q-JS5** |

Videos (YouTube, uploaded from the owner's channel; titles read from YouTube and content checked against its frames at 0/25/50/75 %):

| Video | YouTube title | Shows | Placed on | Poster (local frame) | Media ID |
|---|---|---|---|---|---|
| https://youtu.be/CzwWG6vVGuM | megafunamusementsrides v2 | Compilation: blue-lit mirrored arches, a horror walkthrough figure, a jungle dinosaur | Home (company-wide showcase, Engineering section, replaces the motion-bases clip there) | WhatsApp Video 2025-03-22 at 4.04.38 PM.mp4 @ 19.7 s (blue arches, no people) | showcase-compilation |
| https://youtu.be/vaSDc_ABI-o | GRS tunnel ride | A walkway through a tunnel of coloured light lines | Illusion Experiences · Photographs & Videos (Infinity Tunnel) | GRS tunnel ride.mp4 @ 29.8 s | tunnel-ride |
| https://youtu.be/ZL6PBo58dl4 | megafunamusementshh v1 | Horror house figures and scenes in red and blue light | Haunted House · Photographs & Videos | video full.mp4 @ 30.4 s | horror-house-walkthrough |
| https://youtu.be/E4ibbq0g-Lg | megafunamusementsjs v1 | Jungle scenes: animal figures among foliage under coloured light | Jungle Safari · Photographs & Videos | jungle video with bg.mp4 @ 55.3 s | jungle-safari-walkthrough |

Derivatives: `node scripts/media/derive-originals.mjs "D:/megafun/megafun media/New folder" 21dec` (only the files above; originals untouched).

## 5. Still needed from the company

1. Rights confirmation for each record above (who confirmed, date).
2. Photographs of the products that still have none: Infinite Hexagon, Infinite Room, 9D VR Simulator 6 seats; installation photographs of The Walk VR and the Hunter Shooting Simulator (only promotional artwork so far); larger originals of the 21 Dec illusion photographs (they are 500 px), plus a second Head on a Platter photograph.
3. Photographs of the FRP moulding facility (a mould and a finished part) for Turnkey & Engineering.
4. Answers to the questions marked above.
