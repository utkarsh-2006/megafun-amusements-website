/**
 * Two facing mirrors, as a plan: a generic principle, never attached to a product. (It once stood for
 * the Infinity Tunnel, which has no mirrors.) This is the standard geometry of two parallel mirrors:
 * a lit frame between them is reflected again and again, each image one mirror-spacing further
 * away. Nothing about the attraction's construction (sizes, materials, number of frames) is
 * shown or implied. 2-D, orthographic plan.
 */
import { save } from './common.mjs';

function svg(scheme) {
  const dark = scheme === 'dark';
  const ink = dark ? '#f4f2fb' : '#160f2b';
  const line = dark ? 'rgb(244 242 251 / 0.55)' : 'rgb(22 15 43 / 0.5)';
  const faint = dark ? 'rgb(244 242 251 / 0.22)' : 'rgb(22 15 43 / 0.2)';
  const accent = dark ? '#c79bff' : '#a352ed';
  const surface = dark ? '#160f2b' : '#ffffff';
  const W = 1200, H = 520, cy = 260;
  const m1 = 470, m2 = 730, gap = m2 - m1; // mirror planes
  const frameX = 600; // the lit frame, between the mirrors
  const half = 70; // frame half-width in plan
  let g = '';
  // Mirrors: a solid line with hatching on the back face.
  for (const [x, dir] of [[m1, -1], [m2, 1]]) {
    g += `<line x1="${x}" y1="${cy - 150}" x2="${x}" y2="${cy + 150}" stroke="${ink}" stroke-width="2.2"/>`;
    for (let y = cy - 146; y <= cy + 146; y += 12) g += `<line x1="${x}" y1="${y}" x2="${x + dir * 9}" y2="${y + 9}" stroke="${line}" stroke-width="1"/>`;
  }
  // The real frame.
  // In plan an arch frame is two posts with the arch passing overhead (dotted); guests walk between.
  const frame = (x, attrs) =>
    [cy - half, cy + half].map((y) => `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" ${attrs}/>`).join('') +
    `<line x1="${x}" y1="${cy - half + 5}" x2="${x}" y2="${cy + half - 5}" stroke-dasharray="2 5" ${attrs.replace(/fill="[^"]*"/, '')} stroke-width="0.9"/>`;
  g += frame(frameX, `fill="${accent}" stroke="${accent}"`);
  // Virtual images: reflections of the frame in each mirror, receding at 2 × spacing steps.
  const images = [];
  for (let n = 1; n <= 4; n++) {
    // images behind m2 (to the right) and behind m1 (to the left)
    images.push(2 * m2 - frameX + (n - 1) * 2 * gap, 2 * m1 - frameX - (n - 1) * 2 * gap);
    if (n > 1) images.push(frameX + (n - 1) * 2 * gap, frameX - (n - 1) * 2 * gap);
  }
  for (const x of [...new Set(images)].filter((x) => x > 20 && x < W - 20 && x !== frameX)) {
    const k = Math.abs(x - frameX) / (2 * gap);
    g += `<g opacity="${Math.max(0.3, 1 - k * 0.2).toFixed(2)}">${frame(x, `fill="none" stroke="${line}"`)}</g>`;
  }
  // Spacing marks: each image sits one more mirror-spacing away (no dimensions given).
  for (let x = frameX; x + gap <= W - 40; x += gap) g += `<line x1="${x}" y1="${cy + 186}" x2="${x + gap}" y2="${cy + 186}" stroke="${faint}" stroke-width="0.8"/><line x1="${x}" y1="${cy + 180}" x2="${x}" y2="${cy + 192}" stroke="${faint}" stroke-width="0.8"/>`;
  // Viewer and sightline, constructed exactly: the eye sees the second image behind the right
  // mirror along a straight line; folding that line at each mirror gives the real light path,
  // which ends on the real frame (angle in = angle out at both mirrors).
  const eye = [frameX - 80, cy + 140];
  const yv = cy - half;
  const v2 = [2 * m2 - (2 * m1 - frameX), yv]; // image of (image of the frame in m1) in m2
  const at = (x) => [x, eye[1] + ((v2[1] - eye[1]) * (x - eye[0])) / (v2[0] - eye[0])];
  const A = at(m2);
  const v1 = [2 * m2 - v2[0], yv]; // unfold once: heading for the first image behind m1
  const B = [m1, A[1] + ((v1[1] - A[1]) * (m1 - A[0])) / (v1[0] - A[0])];
  const T = [frameX, yv];
  g += `<circle cx="${eye[0]}" cy="${eye[1]}" r="5" fill="${surface}" stroke="${ink}" stroke-width="1.2"/>`;
  g += `<polyline points="${[eye, A, B, T].map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')}" stroke="${accent}" stroke-width="2" fill="none"/>`;
  // What the eye perceives: the straight continuation to the image.
  g += `<line x1="${A[0].toFixed(1)}" y1="${A[1].toFixed(1)}" x2="${v2[0]}" y2="${yv}" stroke="${accent}" stroke-width="1" stroke-dasharray="3 4" opacity="0.75"/>`;
  g += `<circle cx="${v2[0]}" cy="${yv}" r="3.5" fill="${accent}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 80 ${W - 120} ${H - 80}" fill="none" data-surface="${surface}">${g}</svg>\n`;
}
save('facing-mirrors', svg('light'));
