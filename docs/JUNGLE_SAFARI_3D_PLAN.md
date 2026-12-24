# Jungle Safari in 3D: reference audit and modelling plan

25 Dec 2026. For owner review. Nothing has been modelled and the Jungle Safari page is unchanged.

## 1. What the references show

Studied: 6 original photographs, the 4K walkthrough (`VID_20230412_114603.mp4`, a frame about every 3 s), `jungle video with bg.mp4`, `walk through 1/2`, `movie part 4`, and the crocodile and "ape man" clips.

**Not used:** `16.09.23.mp4` shows a different attraction (a large hall with ride track). `Jungle_101.png` looks like a stock image (Q-JS5).

### Room and path
| Seen | Not seen |
|---|---|
| Enclosed, black-painted room; flat panels and door frames show where foliage thins out | A wide shot, floor plan or ceiling height |
| Narrow walking path with planting on both sides; it bends (older footage) | The full route, or where the entrance and exit are |
| Stone-look paving, rounded rocks and a sandy floor (older footage) | Whether today's room has the same floor |
| Yellow rope between path and scenes (4K film) | |
| A green-lit wall painted with a tree, beside the first planting (4K film) | |

The older clips and the 4K film may show different installations, so the model will be **a representative room, not a copy of one site**. The website lists "800 sq ft or more".

### Creatures
| Creature | Evidence | Placement seen | Confidence |
|---|---|---|---|
| Large teal dinosaur | Photo 1 | Head and neck at height, behind hanging roots | High: head, neck, small arm. Rest of body hidden |
| Green and yellow dinosaur | Photos 3, 5; 4K film | Leaning out of green and red-orange leaves | High: head, neck, upper body |
| Small teal striped dinosaur | 4K film, about 200 s | Upright among leaves, arms forward | Good |
| Crocodile | Photos 4, 6; four clips | Low beside the path, jaws open; moves in the clips | High: head. Body mostly hidden |
| Tiger | Photo 2; 4K film | Raised, front paws over a ledge, flowers around it. The film shows a different, snarling tiger | High |
| Python | 4K film; older clips | Draped along a branch, head down | High |
| Cobra | 4K film, about 188 s | Upright, hood open, behind the rope | High |
| Gorilla | 4K film | Standing behind leaves in blue light | Good: face, shoulders |
| **Birds** | **None found in any photograph or sampled frame** | Unknown | **Needs a reference** |

The 4K film also passes a coffin, a long-haired figure in a stained shirt and a werewolf figure. These read as horror scenes, so I propose leaving them out, along with the long-haired "ape man".

### Foliage, trees and light
- **Leaves:** large glossy oval leaves; pointed leaves with yellow veins; ivy and maple shapes; red-orange autumn maple; ferns and fan palms; hanging ivy strings; bare twisted roots; pink and red flowers.
- **Trees:** thick pale trunks with deep folds, dark bark trunks, thin bamboo-like poles.
- **Light:** near-black room with small pools of saturated red, blue and green, one colour per scene, and light haze around the crocodile.

### Accuracy
- **Can be recreated closely:** creature heads, colours and poses; leaf types; trunks; roots; rope; colour and mood of the light.
- **Reasoned, not measured:** creature sizes, hidden bodies, path shape, spacing, room size.
- **Left out:** vehicles, tracks, mechanisms, sensors, and anything else not seen.

## 2. Scene composition

A cutaway room, like an open stage set: floor, two dark walls, no ceiling, front open. Visitors see the whole attraction at once without foliage in the way.

- One bending path runs from front left to back right, edged with rope and low planting.
- Large teal dinosaur at the back corner as the focal point; green and yellow dinosaur in red leaves on the right.
- Crocodile low at the front, by the bend; tiger on a raised ledge on the left.
- Python on a branch over the path; cobra behind the rope; small dinosaur and gorilla half hidden, as things to discover.
- Tall foliage at the back and sides, low foliage in front. Working size about 9 × 8 m, illustrative and not published as a specification.

**Five views, no more:** Whole room · Along the path · Dinosaurs · Crocodile · Tiger and snakes. Each has a short note about the scene, in the same style as Motion Theatre.

## 3. Assets

- **Creatures (8, plus a bird if confirmed):** sculpted by script with the tools made for the Motion Theatre T-rex, then reduced for the web. Stripes, scales and colours are painted onto the model. The visible parts get the detail; hidden parts stay simple.
- **Foliage (about 8 leaf clusters, each reused many times):** real low-detail leaf shapes, not see-through image cards. Cards need sorting and often flicker or look flat up close.
- **Set (6 to 8 parts):** pale trunk, dark trunk, pole, roots, rocks, rope and posts, floor, walls with the painted tree.

No purchased or downloaded models are needed.

## 4. Lighting

- **Still render (Cycles):** night-time, with red, blue and green pools, faint haze and a soft fill so nothing important is lost in black. This is the image visitors see first.
- **3D model:** the same coloured pools, about six lights without extra shadows, a little brighter than the real room so shapes stay readable on phones. No flicker, sound or movement.

## 5. Blender organisation

New folder `D:/megafun/3d-poc/jungle-safari/`, same layout and rules as Motion Theatre (`00_docs`, `10_assets`, `20_model`, `40_renders`, `50_web`, `scripts`; new version, new file).

`ROOM` · `PATH` · `ROPE` · `TREES` · `ROOTS` · `ROCKS` · `LEAF_*` (one master per type) · `DINO_TEAL` · `DINO_GREEN` · `DINO_SMALL` · `CROCODILE` · `TIGER` · `PYTHON` · `COBRA` · `GORILLA` · `LIGHTS` · `CAMERAS`

Every creature and leaf cluster is one master with linked copies.

## 6. Website and performance

| | Motion Theatre today (measured) | Jungle Safari target |
|---|---|---|
| First image | 23 to 93 KB AVIF, by screen size | under 150 KB on desktop, under 50 KB on phones (dense foliage compresses less well) |
| 3D file, only after "Explore in 3D" | 767 KB (487 KB compressed) | under 1.5 MB, aim for 1.2 MB |
| Triangles drawn | 526,000 | under 500,000 |
| Libraries | none | none |

These targets are estimates until the first export. If the file runs over, foliage copies are cut first, then hidden creature detail.

**Reused as it is:** loading on request, turning, zooming, touch and keyboard control, notes, static image when JavaScript or WebGL is missing.

**Needs adding to the shared viewer, off by default so Motion Theatre does not change:** coloured lights, painted colours per point, a dark background, and a turning limit so visitors never end up behind the walls. The page component also has Motion Theatre's text, file and screen button built in, so it must accept each attraction's own.

**Page:** the render and viewer go in the opening section. Photographs and videos stay together near the enquiry.

## 7. Order of work

1. Evidence sheet and your answers to the questions below.
2. Grey block-out: room, path and simple creature shapes. **Your approval of layout and views.**
3. Teal dinosaur, one leaf cluster and one light pool finished as a quality sample. **Your approval of the look.**
4. Remaining creatures, foliage and set.
5. Lighting and draft renders. **Your approval, then the final render.**
6. Web export, size check, viewer additions, Motion Theatre re-checked for no change.
7. Page integration on your go-ahead, tested on desktop and mobile, for review.

**Main risks:** foliage hiding the creatures (settled at step 2), darkness hiding detail on phones (step 3), file size (first export at step 4).

## 8. Questions

1. **Birds:** which birds, and is there a photograph or clip? Without one, I suggest leaving them out.
2. **Horror figures:** leave out the coffin, long-haired figure, werewolf and "ape man"?
3. **Room:** is there a floor plan, a wide photograph with the lights on, or a typical size? Without one, I use the representative room above.
