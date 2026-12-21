/**
 * The brand track ribbon as a construction drawing: the exact Bézier path of Ribbon.astro with
 * its anchor points and tangent handles. Every line here is part of how the mark is built; nothing
 * is decorative. The ribbon keeps its blue → violet → magenta gradient (the one place it appears
 * as a drawing). 2-D, viewBox matches Ribbon.astro (1200 × 600).
 */
import { save } from './common.mjs';

// Must match src/components/Ribbon.astro (without the lead-in).
const start = [-40, 470];
const cmds = [
  ['C', [140, 520], [300, 360], [470, 392]],
  ['S', [760, 572], [905, 430]],
  ['S', [1060, 150], [950, 118]],
  ['C', [860, 92], [820, 222], [905, 246]],
  ['C', [962, 262], [1000, 196], [958, 178]],
  ['C', [930, 166], [905, 196], [925, 210]],
];
let p = start, prevC2 = null;
const segs = [];
for (const [t, ...pts] of cmds) {
  let c1, c2, end;
  if (t === 'C') [c1, c2, end] = pts;
  else { c1 = prevC2 ? [2 * p[0] - prevC2[0], 2 * p[1] - prevC2[1]] : p; [c2, end] = pts; }
  segs.push({ p0: p, c1, c2, p1: end });
  prevC2 = c2; p = end;
}
const f = (n) => +n.toFixed(1);
const d = 'M' + start.join(' ') + segs.map((s) => ` C ${s.c1.join(' ')}, ${s.c2.join(' ')}, ${s.p1.join(' ')}`).join('');

function svg(scheme) {
  const dark = scheme === 'dark';
  const ink = dark ? '#f4f2fb' : '#160f2b';
  const line = dark ? 'rgb(244 242 251 / 0.38)' : 'rgb(22 15 43 / 0.34)';
  const faint = dark ? 'rgb(244 242 251 / 0.16)' : 'rgb(22 15 43 / 0.14)';
  const surface = dark ? '#160f2b' : '#f6f5fa';
  let g = '';
  // Construction grid: the 100-unit module the curve was set out on.
  for (let x = 0; x <= 1200; x += 100) g += `<line x1="${x}" y1="40" x2="${x}" y2="560" stroke="${faint}" stroke-width="0.6"/>`;
  for (let y = 100; y <= 500; y += 100) g += `<line x1="0" y1="${y}" x2="1200" y2="${y}" stroke="${faint}" stroke-width="0.6"/>`;
  // Tangent handles: anchor → control point.
  for (const s of segs) {
    for (const [a, b] of [[s.p0, s.c1], [s.p1, s.c2]]) {
      g += `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${line}" stroke-width="0.8"/>`;
      g += `<circle cx="${f(b[0])}" cy="${f(b[1])}" r="3" fill="${surface}" stroke="${line}" stroke-width="0.8"/>`;
    }
  }
  // The ribbon itself.
  g += `<path d="${d}" stroke="url(#rc-g-${scheme})" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  // Anchor points (on the curve).
  for (const s of [{ p1: start }, ...segs]) g += `<rect x="${f(s.p1[0] - 3.5)}" y="${f(s.p1[1] - 3.5)}" width="7" height="7" fill="${surface}" stroke="${ink}" stroke-width="1"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 30 1290 545" fill="none" data-surface="${surface}">
<defs><linearGradient id="rc-g-${scheme}" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1983f1"/><stop offset="0.62" stop-color="#a352ed"/><stop offset="1" stop-color="#e332f1"/></linearGradient></defs>
<g data-draw-group="">${g}</g>
</svg>\n`;
}
save('ribbon-construction', svg('light'));
save('ribbon-construction-dark', svg('dark'));
