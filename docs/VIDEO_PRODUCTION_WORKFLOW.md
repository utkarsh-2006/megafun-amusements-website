# Showcase video production workflow

Status: **research and plan, 19 December 2026. No video has been edited or exported. No software was installed.** This is part of Phases 6–7 of `REMAINING_DESIGN_IMPLEMENTATION_PLAN.md`.

## 1. Toolchain audit (this machine, checked 19 Dec 2026)

| Tool | Status | Notes |
|---|---|---|
| **FFmpeg 9.0.2** (gyan.dev "essentials", installed via winget) | Installed and working | `ffmpeg` and `ffprobe` are on PATH. Already used to make the four site clips. |
| Video encoders | libx264, libx265, libvpx-vp9, libaom-av1, ProRes (`prores_ks`) | Hardware encoders (NVENC, Quick Sync, AMF) are compiled in. Whether this PC's GPU supports them is **untested**. Software x264 is the reliable choice. |
| Audio encoders | AAC, Opus, MP3 | |
| Editing filters | `trim`, `xfade` (video dissolves), `acrossfade`, `fps`, `scale`/`pad`, `eq`, `colorlevels`, `lut3d`, `deflicker`, `vidstabdetect`/`vidstabtransform` (stabilisation) | Enough for cuts, restrained dissolves, conforming frame rates and sizes, basic exposure matching and stabilisation |
| Analysis filters | `blackdetect`, `freezedetect`, `scdet` (scene changes), `silencedetect`, `ebur128` and `loudnorm` (loudness), `signalstats`, `thumbnail`, `tile` | Enough for automatic QC and contact sheets |
| Input formats | H.264 MP4 and WMV3 (`.wmv`) both decode | |
| Node 24, Python 3.12, sharp | Installed | For scripts, contact sheets and reports |
| Shotcut, Kdenlive, Blender, DaVinci Resolve, HandBrake | **Not installed** | |
| CPU | 16 logical cores | Fine for 720p/1080p software encodes |

**What this means, honestly:**
- I can build a complete edit **as code**: an edit decision list (EDL) file is rendered by an FFmpeg script into the finished video. Every step is repeatable and the sources are never modified.
- This is **not** a non-linear editor. I cannot scrub a timeline, watch playback in real time, or hear audio.
- I judge pictures from sampled frames and contact sheets (I can look at those images). I judge audio from measurements: loudness, peaks, silence.
- So I can make the selection, the pacing to a planned rhythm, cuts, dissolves, conforming, level matching, encoding and technical QC.
- I **cannot** judge by ear whether ambience contains speech, a radio or copyrighted music. I also cannot fine-tune a cut "by feel" to a single frame of motion.
- Those two judgements need you to watch and listen to the rough cut. Optionally, you can open the edit in an NLE (§6).

## 2. What the current footage allows

The 31 supplied clips were probed (read-only):

| Property | Finding | Effect on the showcase |
|---|---|---|
| Resolution | 1 clip at 3840×2160 (jungle walkthrough, 233 s, recorded at 120 fps). 1 at 1280×720 (maze, with visitors). The rest are 848×478, 640×480 or 640×352. | Most footage is below 720p. A 1080p showcase would be upscaled and look soft. **The honest ceiling with current footage is 1280×720.** |
| Orientation | 6 vertical clips: the tunnel walks, two haunted, one jungle phone clip, the rotated maze and tunnel-ride files | Mixing them into a 16:9 edit needs pillarboxing. Blurred-background fills are excluded, because you rejected blurred versions for photographs. |
| Frame rate | 16.7, 24.9, 25, 29.97, 30, 50, 59 and 120 fps | Must be conformed to one rate (30 fps proposed). The 120 fps 4K clip can give clean slow motion. |
| Exposure | Haunted and most jungle footage is very dark; WhatsApp clips are heavily compressed | Only a few seconds of each are usable. Brightening dark, compressed footage brings out noise. |
| People | Several clips show identifiable visitors | Exclude them, unless you have consent. |
| Audio | All have audio (AAC or WMA). Content not assessed. | Must be listened to by you before any ambience is kept. |

**Conclusion.**
- A tasteful 45–60 s showcase *can* be cut from the current footage: motion bases and theatre, the tunnel walk, the maze, the crocodile animatronic, and the best seconds of the 4K jungle clip.
- It will look like good documentation, not like a premium film. Its look is limited by 480p phone footage, not by the editing.
- For the premium result you describe, new footage is needed (§3).

## 3. Footage needed from you

**Minimum** (this is enough for a first showcase): the current folder, plus confirmation of which clips show identifiable people with consent.

**Recommended for the premium version.** New footage of at least four attractions: motion theatre, mirror maze or tunnel, haunted house, jungle safari.

Shooting brief:
- **Format:** horizontal 16:9; 1920×1080 minimum (4K preferred); 25 or 30 fps (50 or 60 fps for slow motion); a phone on a gimbal is enough.
- **Shots per attraction:** 10–20 s each, slow and steady:
  - one wide establishing shot;
  - one slow push or walk-through along the guest route;
  - two or three details (a seat base, a mirror junction, an animatronic face);
  - one shot "in operation" (effects running, lights cycling).
- **Light:** themed lighting on, plus enough work light to keep shadows readable. Lock exposure, so it does not "breathe".
- **People:** none, or only with signed consent.
- **Sound:** 30 s of clean room tone per attraction, with no music playing. Note any music that is part of the show and its licence.
- **Delivery:** the original camera files in a new folder, e.g. `D:\megafun\megafun media\showcase-source\`. Not via WhatsApp, which recompresses them.

## 4. Workflow

**Folders:**
- Sources: `D:\megafun\megafun media\showcase-source\`, read-only, never written to.
- Work and outputs: `D:\megafun\megafun media\showcase-output\` (outside the repository, kept permanently).
- Scripts: `scripts/video/` (in the repository, small).

| Step | What happens | Tool | Output |
|---|---|---|---|
| 1 Inventory | Every file is listed with a checksum, so it can be proven unchanged | Node + ffprobe | `inventory.csv` |
| 2 Metadata | Duration, resolution, rotation, frame rate, codecs, audio presence, integrated loudness | ffprobe, `ebur128` | in `inventory.csv` |
| 3 Contact sheets | One sheet per clip: a frame every 2 s plus scene-change frames, timecoded | `select`/`scdet` + `tile` | `sheets/<clip>.jpg` |
| 4 Selection | I review every sheet and mark usable segments (in/out, subject, quality 1–5, motion direction, brightness). Black, frozen and shaky intervals are detected automatically. | Visual review, `blackdetect`/`freezedetect`, `vidstabdetect` statistics | `selects.json` + a selects sheet |
| 5 Edit plan | Running order and durations in an EDL. One segment per row: source, in, out, speed, transition, colour adjustment | Hand-written JSON | `edl.json` + a printable storyboard (one frame per shot) for your review |
| 6 Assembly | The EDL is rendered: trim; conform (scale, pad, 30 fps, SDR colour); per-shot exposure and colour match; cuts and restrained dissolves | FFmpeg filtergraph generated from the EDL | `rough-cut.mp4` (720p, quick encode, burnt-in timecode in the **review copy only**) |
| 7 Transitions | Straight cuts by default. 12–20-frame dissolves only between attractions or on a change of light. No wipes, zooms or flashes. | `xfade` (fade), `acrossfade` | — |
| 8 Audio | Either a silent web cut, or ambience you approved, level-matched, with 10-frame audio crossfades at every cut; the master normalised to −16 LUFS integrated, −1 dBTP | `loudnorm` (two-pass), `acrossfade` | — |
| 9 Final encode | Master and web versions (§5) | x264 / ProRes | `master/…`, `web/…` |
| 10 Preservation | Checksums of all sources are re-verified at the end; a report confirms no source changed | Node | `qc/sources-unchanged.txt` |

**Proposed sequence shape (to be confirmed against the footage):**
- 45–75 s; 9–14 shots; average 4–6 s per shot.
- Order: open on the strongest wide shot (the tiered motion theatre), then build through the illusion attractions (tunnel, maze), the themed walkthroughs (jungle, haunted) and the motion bases in test (engineering).
- End on a calm wide shot, with no end card.
- Adjacent shots alternate in motion direction and brightness to keep the rhythm without jarring changes.

## 5. Deliverables

| Version | Use | Specification |
|---|---|---|
| **Master** | Archive, later re-edits, social | With current footage: 1280×720, 30 fps. With new footage: 1920×1080 (or 3840×2160), 25 or 30 fps. ProRes 422 HQ `.mov` (large), or H.264 High CRF 16, plus 48 kHz stereo audio if sound is kept |
| **Website showcase** | Updates page and Home portfolio, click-to-play | 16:9, 1280×720 (1920×1080 with new footage), H.264 High, 4:2:0, CRF ~23, `+faststart`; about 10–18 MB for 60 s at 720p. Silent, or AAC 128 kb/s. A poster frame and a written description are required. |
| **Short attraction cuts** (optional) | Product pages, replacing the current clips | 8–15 s each, cut from the same EDL; silent; within the existing self-hosted clip rule (≤16 s, no audio) |
| **Vertical cut** (optional) | Social only | 9:16, 1080×1920, built from the vertical clips; no blurred fills |

**One showcase or several?** Both, from one edit.
- The full showcase demonstrates range, which matters most for a manufacturer with many products.
- Short cuts serve the product pages, where a visitor wants *that* product.
- Making both from one EDL costs little extra time and keeps the look consistent.

**Website constraints:**
- No autoplay with sound and no background video. These are your earlier instructions, and they also suit performance.
- The full showcase is longer than the 16 s self-hosted rule. It should go to an external host (YouTube or Vimeo, unlisted, embedded with a privacy-friendly embed), or you can relax the rule (D11 in the plan).
- Under `prefers-reduced-motion`, only the poster shows until the visitor presses play.

**Music:**
- I will not add music I cannot verify is licensed.
- If you want music on the master, choose a track from a library you hold a licence for (a royalty-free library subscription, or a commissioned piece). I can then cut the edit to its tempo.
- The web version is better silent, because browsers start video muted anyway.

## 6. Optional: finishing in a free editor

If you want to adjust the edit by hand, **Shotcut** is the recommended addition: free, open source, Windows-native and lighter than Kdenlive.
- Its project format (MLT XML) can be generated from the same `edl.json`, so you could open my cut and trim it on a real timeline.
- This needs a trial before I promise it.
- Installing Shotcut needs your approval.

Other options considered:
- **Kdenlive:** also MLT-based; heavier on Windows.
- **DaVinci Resolve (free):** the best colour grading, but it is not open source and needs registration; only worth it if someone will grade by hand.
- **Blender's video editor:** capable, but slower to work with for this task.

None of them is needed for the scripted workflow.

## 7. Quality control (before you see any version)

| Check | Method | Pass condition |
|---|---|---|
| Timeline matches the plan | Rendered duration and per-shot boundaries compared with the EDL | Within ±1 frame |
| Every cut and dissolve | A frame strip of 5 frames either side of every edit, reviewed visually | No flash frames, no half-dissolved leftovers, no jump in exposure |
| Black frames | `blackdetect` (d ≥ 0.1 s) | None, except where intended |
| Frozen frames | `freezedetect` (≥ 0.5 s) | None |
| Exposure and colour consistency | `signalstats` mean luma and saturation per shot, plotted | Adjacent shots within an agreed range; outliers re-matched |
| Audio | `ebur128` and `astats` | Master −16 LUFS ±1, true peak ≤ −1 dBTP, no clipping, no hard audio cuts |
| No overlays | A contact sheet of the final encode at 1 frame per second, reviewed | No titles, captions, logos or burnt-in timecode in deliverables |
| Encoding | ffprobe of each output | Correct codec, profile, size, frame rate and `faststart`; no audio track where silent is intended |
| Playback | Preview build in Chrome, Edge and Firefox (and Safari on a device, if you can) | Plays, seeks, shows the poster, does not autoplay |
| Sources untouched | Checksums before and after | Identical |

## 8. Inputs needed from you, in order

1. The footage folder: the current 31 clips, plus any new footage.
2. Which clips show people who have given consent, and which audio may be used.
3. The music decision: silent, ambience or licensed music.
4. Where the showcase lives: an external host, or a change to the self-hosted rule.
5. Optional: approval to install Shotcut.
