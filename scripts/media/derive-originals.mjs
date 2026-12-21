/**
 * Non-destructive web derivatives of the company's original photographs and videos.
 *
 *   node scripts/media/derive-originals.mjs "D:/megafun/megafun media/New folder"
 *
 * - Reads originals from the source folder; never writes to it.
 * - Photos: EXIF orientation applied, long edge capped at 2400 px, no cropping, metadata
 *   (including GPS) stripped, JPEG q84. Astro then makes responsive WebP sizes at build time.
 * - Legacy padded files (media/gallery/*.png, square with a blurred fill): only the blurred
 *   padding is trimmed (`trim`), recovering the photograph inside it unchanged.
 * - Videos: short, muted H.264 clips (no audio track) for click-to-play, plus a poster frame.
 * The mapping and the reasons for each choice are in docs/ORIGINAL_MEDIA_INVENTORY.md.
 */
import { mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';

const src = process.argv[2];
if (!src || !existsSync(src)) throw new Error('Pass the originals folder as the first argument.');
const out = 'src/assets/media';
const legacy = 'media/gallery';

/** [source file, output path under src/assets/media, optional trim box {left, width} for legacy padded files] */
export const photos = [
  ['1-simulator.jpg', 'attractions/motion-theatre/auditorium-screen-end.jpg'],
  ['3-simulator.jpg', 'attractions/motion-theatre/auditorium-to-screen.jpg'],
  ['4-simulator.jpg', 'attractions/motion-theatre/raised-platform.jpg'],
  ['5-simulator.jpg', 'attractions/motion-theatre/tiered-before-opening.jpg'],
  ['2-simulator.jpg', 'attractions/motion-theatre/tiered-side.jpg'],
  ['IMG_20240523_104958.jpg', 'attractions/motion-theatre/seat-row.jpg'],
  ['simulator3.jpeg', 'attractions/motion-theatre/compact-theatre.jpg'],
  ['simulator4.jpeg', 'attractions/motion-theatre/compact-aisle.jpg'],
  ['WhatsApp Image 2018-09-02 at 1.53.01 PM.jpeg', 'attractions/motion-theatre/5d-entrance.jpg'],
  ['1-egg.jpg', 'attractions/9d-vr-egg-2-seater/egg-pair.jpg'],
  ['2-egg.jpg', 'attractions/9d-vr-egg-2-seater/egg-booth.jpg'],
  ['1-mirror.jpg', 'attractions/infinite-tunnel/magenta.jpg'],
  ['2-mirror.jpg', 'attractions/infinite-tunnel/red.jpg'],
  ['IMG-20240127-WA0127.jpg', 'attractions/infinite-tunnel/amber.jpg'],
  ['3-mirror.jpg', 'attractions/infinite-tunnel/green.jpg'],
  ['IMG_20250707_120041.jpg', 'attractions/mirror-maze/green-arches.jpg'],
  ['IMG_20250707_120034.jpg', 'attractions/mirror-maze/red-arches.jpg'],
  ['4-mirror.JPG', 'attractions/mirror-maze/confetti-arches.jpg'],
  ['DSC00233.JPG', 'attractions/mirror-maze/confetti-corridor.jpg'],
  ['DSC02659.JPG', 'attractions/haunted-house/facade.jpg'],
  ['1-hh.JPG', 'attractions/haunted-house/ward.jpg'],
  ['8-hh.JPG', 'attractions/haunted-house/lanterns.jpg'],
  ['6-hh.JPG', 'attractions/haunted-house/swing.jpg'],
  ['3-hh.JPG', 'attractions/haunted-house/stretcher.jpg'],
  ['7-hh.JPG', 'attractions/haunted-house/bound-figure.jpg'],
  ['2-jungle.JPG', 'attractions/jungle-safari/tiger.jpg'],
  ['1-jungle.JPG', 'attractions/jungle-safari/dinosaur-vines.jpg'],
  ['4-jungle.JPG', 'attractions/jungle-safari/crocodile.jpg'],
  ['3-jungle.JPG', 'attractions/jungle-safari/dinosaur-foliage.jpg'],
  ['5-jungle.JPG', 'attractions/jungle-safari/dinosaur-autumn.jpg'],
  ['6-jungle.JPG', 'attractions/jungle-safari/crocodile-green.jpg'],
  ['5-mirror.jpg', 'unassigned/red-reflections.jpg'],
  // Legacy-only subjects (no original supplied): trim the blurred padding, keep the photograph whole.
  ['legacy:2-illusion_house.png', 'attractions/head-on-a-platter/platter.jpg', { left: 136, width: 808 }],
  ['legacy:illusion_house.png', 'unassigned/leaning-pose.jpg', { left: 136, width: 808 }],
  ['legacy:mirror_illusion.png', 'unassigned/hexagonal-mirror-room.jpg', { left: 141, width: 798 }],
  // Supplied 21 Dec 2026 (same folder; docs/ORIGINAL_MEDIA_INVENTORY.md §6). Small web-sized PNGs:
  // flattened on white (their alpha is fully opaque), never enlarged.
  ['theatre1.png', 'attractions/motion-theatre/red-seat-rows.jpg'],
  ['ames room.png', 'attractions/ames-room/two-guests.jpg'],
  ['beuchet chair.png', 'attractions/beuchet-chair/guest-and-chair.jpg'],
  ['clone room.png', 'attractions/clone-room/repeated-guest.jpg'],
  ['face swap.png', 'attractions/face-swap-illusion/slatted-mirror.jpg'],
  ['headplatter.png', 'attractions/head-on-a-platter/platter-table.jpg'],
  ['infiitetunnel.png', 'attractions/infinite-tunnel/light-tunnel.jpg'],
  ['kalieidoscope.png', 'attractions/kaleidoscope-illusion/mirror-facets.jpg'],
  ['tilt room2.png', 'attractions/tilt-room/leaning-guest.jpg'],
  // Promotional artwork (not photographs of an installation): shown as such, never in photo galleries.
  ['walkvr1.png', 'attractions/the-walk-vr/promotional.jpg'],
  ['huntingsimulator.png', 'attractions/hunter-shooting-simulator/promotional.jpg'],
];

/** Posters for YouTube videos: a frame of the matching local footage [source, poster name, time s]. */
export const posters = [
  ['WhatsApp Video 2025-03-22 at 4.04.38 PM.mp4', 'showcase-compilation', 19.7],
  ['GRS tunnel ride.mp4', 'tunnel-ride', 29.8],
  ['video full.mp4', 'horror-house-walkthrough', 30.4],
  ['jungle video with bg.mp4', 'jungle-safari-walkthrough', 55.3],
];

/** [source, output under public/media/video, start s, duration s, max height] */
export const videos = [
  ['Motion bases during trials.mp4', 'motion-bases-trials', 2, 16, 478],
  ['WhatsApp Video 2025-09-28 at 12.18.13_c5f6ef9d.mp4', 'motion-theatre-installation', 4, 14, 478],
  ['WhatsApp Video 2024-12-14 at 9.19.21 AM.mp4', 'infinite-tunnel-walk', 1, 12, 1280],
  ['croco 3.wmv', 'jungle-crocodile-animatronic', 0, 9, 480],
];

// Optional third argument: only process outputs whose path contains it (e.g. "21dec").
const only = process.argv[3] ? new RegExp(process.argv[3]) : undefined;
const pick = (dest) => !only || only.test(dest);
const NEW_21_DEC = /red-seat-rows|two-guests|guest-and-chair|repeated-guest|slatted-mirror|platter-table|light-tunnel|mirror-facets|leaning-guest|promotional|^poster:/;

for (const [file, dest, trim] of photos) {
  if (!pick(dest) && !(process.argv[3] === '21dec' && NEW_21_DEC.test(dest))) continue;
  const from = file.startsWith('legacy:') ? join(legacy, file.slice(7)) : join(src, file);
  const to = join(out, dest);
  mkdirSync(dirname(to), { recursive: true });
  let img = sharp(from).rotate();
  if (trim) {
    const { height } = await sharp(from).metadata();
    img = img.extract({ left: trim.left, top: 0, width: trim.width, height });
  }
  if (file.endsWith('.png')) img = img.flatten({ background: '#ffffff' });
  const info = await img
    .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(to);
  console.log(`${dest}\t${info.width}x${info.height}\t${Math.round(info.size / 1024)} KB`);
}

const ffmpeg = process.env.FFMPEG || 'ffmpeg';
for (const [file, name, t] of posters) {
  if (only && process.argv[3] !== '21dec' && !only.test(`poster:${name}`)) continue;
  mkdirSync(join(out, 'video-posters'), { recursive: true });
  execFileSync(process.env.FFMPEG || 'ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', join(src, file), '-frames:v', '1', '-q:v', '3', join(out, 'video-posters', `${name}.jpg`)]);
  console.log(`poster ${name}`);
}
for (const [file, name, start, dur, maxH] of videos) {
  if (only) continue;
  const dir = 'public/media/video';
  mkdirSync(dir, { recursive: true });
  const from = join(src, file);
  execFileSync(ffmpeg, ['-v', 'error', '-y', '-ss', String(start), '-t', String(dur), '-i', from, '-an',
    '-vf', `scale=-2:'min(${maxH},ih)',fps=30`, '-c:v', 'libx264', '-profile:v', 'high', '-crf', '25', '-preset', 'slow',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(dir, `${name}.mp4`)]);
  // Poster: the first frame of the clip, as an image asset (gets responsive sizes like any photo).
  mkdirSync(join(out, 'video-posters'), { recursive: true });
  execFileSync(ffmpeg, ['-v', 'error', '-y', '-ss', String(start + 0.5), '-i', from, '-frames:v', '1', '-q:v', '3',
    '-vf', `scale=-2:'min(${maxH},ih)'`, join(out, 'video-posters', `${name}.jpg`)]);
  console.log(`video ${name}`);
}
