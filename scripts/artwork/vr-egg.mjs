/**
 * 9D VR Egg — outer form, drawn from the company's photographs (class: photographs).
 * References: src/assets/media/attractions/9d-vr-egg-2-seater/egg-pair.jpg and egg-booth.jpg.
 * What they show and what is drawn: two egg-shaped one-seat capsules side by side on one plinth;
 * each opening edged with a light; a round light on the capsule's side; the plinth with a dark
 * ribbed band and a row of light slots; a floor plate on castors. Not drawn: the motion base
 * inside the plinth, the seats' construction, any dimension, the kiosk beside it (Q-EGG4).
 * Proportions are read from the photographs; not to scale.
 *
 *   vr-egg        isometric (kernel)
 *   vr-egg-views  front and side elevations (2-D line standard)
 *
 *   node scripts/artwork/vr-egg.mjs
 */
import { createIso, depthSort, fit, painter, roles, composer, TOKENS, ACCENT } from './common.mjs';
import { saveDrawing, nonScaling, anchors, pen, doc, f } from './line.mjs';

/* The shell: a surface of revolution, narrower at the top. θ from 0 (bottom) to π (top). */
const H = 62, RM = 21;
const shell = (th) => ({ z: (H * (1 - Math.cos(th))) / 2, r: RM * Math.sin(th) * (1 - 0.16 * ((1 - Math.cos(th)) / 2)) });

function iso(scheme, scope) {
  const paint = painter({ roles: roles({ ...TOKENS[scheme], accent: scheme === 'dark' ? '#c79bff' : ACCENT.violet }), mode: 'flat', scope });
  const Z0 = 25; // shell bottom, sitting in its cup on the plinth
  const eggs = [{ x: 31, y: 30 }, { x: 81, y: 30 }];
  const frame = fit([{ x: -4, y: 0, z: 0, w: 118, d: 60, h: Z0 + H }], { width: 1200, height: 1000, pad: 36 });
  const k = createIso({ scale: frame.scale, origin: frame.origin, precision: 1 });
  const c = composer({ k, paint });
  const items = [];
  const add = (box, fn) => items.push(c.item(box, fn));
  const castor = (x, y) => ({ x, y, z: 0, radius: 1.6, h: 2 });
  for (const [x, y] of [[0, 4], [106, 4], [0, 54], [106, 54]]) add({ x: x - 1.6, y: y - 1.6, z: 0, w: 3.2, d: 3.2, h: 2 }, () => c.solid(k.cylinder(castor(x, y))));
  const plate = { x: -4, y: 0, z: 2, w: 118, d: 60, h: 2.5, r: 2 };
  add(plate, () => c.solid(k.slab(plate)) + c.path('etch', k.repeat(9, 6, 12, (x) => k.seg(k.iso(x, 1.5, 4.5), k.iso(x + 4, 1.5, 4.5)))));
  const lower = { x: 3, y: 9, z: 4.5, w: 104, d: 42, h: 9, r: 4 };
  add(lower, () => c.solid(k.slab(lower)) + c.path('etch', k.repeat(14, 10, 6.8, (x) => k.panel('y', [x, 51, 6.5], 1.4, 5, 0))));
  const band = { x: 4, y: 10, z: 13.5, w: 102, d: 40, h: 7, r: 3.6 };
  add(band, () => c.solid(k.slab(band)) + c.path('etch', k.repeat(3, 15.3, 1.8, (z) => k.seg(k.iso(7, 50, z), k.iso(103, 50, z)) + k.seg(k.iso(106, 13, z), k.iso(106, 47, z)))));
  const cap = { x: 2, y: 8, z: 20.5, w: 106, d: 44, h: 2.5, r: 4 };
  add(cap, () => c.solid(k.slab(cap)));
  for (const e of eggs) add({ x: e.x - 11, y: e.y - 11, z: 23, w: 22, d: 22, h: 2 }, () => c.solid(k.cylinder({ x: e.x - 11, y: e.y - 11, z: 23, radius: 11, h: 2 })));
  // The capsules: slices filled bottom to top, a few contour lines on the visible side, the
  // silhouette, then the opening (facing +y) with its lit edge and the round side light.
  const N = 10;
  for (const [i, e] of eggs.entries())
    add({ x: e.x - RM, y: e.y - RM, z: Z0, w: 2 * RM, d: 2 * RM, h: H }, () => {
      let g = '';
      const ring = (z, r, from = 0, to = 2 * Math.PI, n = 32) => Array.from({ length: n + 1 }, (_, j) => { const t = from + ((to - from) * j) / n; return k.iso(e.x + r * Math.cos(t), e.y + r * Math.sin(t), z); });
      const pts = [];
      for (let s = 1; s < N; s++) {
        const { z, r } = shell((s / N) * Math.PI);
        const poly = ring(Z0 + z, r);
        pts.push(...poly);
        g += `<path ${paint.attrs(s < N * 0.45 ? 'right' : 'top-fill')} d="M${poly.map((q) => q.map((v) => v.toFixed(0)).join(' ')).join('L')}Z"/>`;
      }
      // Contours: the half of a slice that faces the viewer (between −45° and 135°).
      for (const s of [0.3, 0.5, 0.7]) {
        const { z, r } = shell(s * Math.PI);
        const arc = ring(Z0 + z, r, -Math.PI / 4, (3 * Math.PI) / 4, 20);
        g += `<path ${paint.attrs('etch')} d="M${arc.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}"/>`;
      }
      for (let s = 1; s < 48; s++) { const { z, r } = shell((s / 48) * Math.PI); pts.push(...ring(Z0 + z, r, 0, 2 * Math.PI, 120)); }
      const hull = [];
      for (const q of hullPts(pts)) if (!hull.length || Math.hypot(q[0] - hull.at(-1)[0], q[1] - hull.at(-1)[1]) > 6) hull.push(q);
      g += `<path ${paint.attrs('edges')} d="M${hull.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}Z"/>`;
      // The opening: the shell cut by the plane y = e.y + 0.32 RM.
      const cy = e.y + 0.32 * RM, right = [], left = [];
      for (let s = 1; s < 44; s++) {
        const { z, r } = shell((s / 44) * Math.PI);
        if (r <= 0.32 * RM + 0.2 || z < H * 0.16) continue;
        const dx = Math.sqrt(r * r - (cy - e.y) ** 2);
        right.push(k.iso(e.x + dx, cy, Z0 + z));
        left.push(k.iso(e.x - dx, cy, Z0 + z));
      }
      const rim = [...right, ...left.reverse()];
      const d = `M${rim.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`;
      g += `<path fill="${TOKENS[scheme].surface}" d="${d}"/>`;
      g += `<path fill="${scheme === 'dark' ? '#0b0716' : TOKENS.light.ink}" fill-opacity="${scheme === 'dark' ? 0.55 : 0.16}" d="${d}"/>`;
      // The seat back inside, seen through the opening (outer form only: a curved panel line).
      const seatBack = Array.from({ length: 21 }, (_, j) => { const t = -0.8 + (1.6 * j) / 20; return k.iso(e.x + 11 * Math.sin(t), e.y - 4, Z0 + 18 + 22 * (1 - Math.abs(t) / 1.6) ** 0.4); });
      g += `<path ${paint.attrs('etch')} d="M${seatBack.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}"/>`;
      g += `<path ${paint.attrs('edges', 'on')} d="${d}"/>`;
      // Round side light (on the +x side), as on the right-hand capsule in egg-pair.jpg.
      if (i === 1) {
        const { z, r } = shell(0.52 * Math.PI);
        g += c.path('edges', k.ring('x', [e.x + r * Math.cos(0.18), e.y + r * Math.sin(0.18), Z0 + z], 3.4), 'on');
      }
      return g;
    });
  const body = c.parts(items, depthSort);
  const vb = [0, 0, frame.width, frame.height];
  const top = k.iso(81, 30 + 0.32 * RM, Z0 + H * 0.62), side = k.iso(81 + RM, 33, Z0 + 33), base = k.iso(55, 51, 16);
  const callouts = { 1: [top[0] + 70, top[1] - 120], 2: [side[0] + 80, side[1] - 20], 3: [base[0] - 60, base[1] + 120] };
  return { svg: nonScaling(c.svg(frame, body)), callouts: anchors(vb, callouts) };
}
function hullPts(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => { const h = []; for (const q of list) { while (h.length >= 2 && cross(h.at(-2), h.at(-1), q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  return [...half(p), ...half([...p].reverse())];
}

/* Front and side elevations on one baseline (3:2). Units: 1 = 4 px. */
function views(scheme) {
  const p = pen(scheme, 'violet');
  const u = 4.6, ground = 690;
  const Z = (z) => ground - z * u;
  const outlineAt = (cx, side = false) => {
    // The shell's outline in elevation: x = ±r(z) about its axis.
    const pts = [];
    for (let s = 0; s <= 60; s++) { const { z, r } = shell((s / 60) * Math.PI); pts.push([cx + r * u, Z(25 + z)]); }
    for (let s = 60; s >= 0; s--) { const { z, r } = shell((s / 60) * Math.PI); pts.push([cx - r * u, Z(25 + z)]); }
    return pts;
  };
  const plinth = (x0, w) =>
    p.rect(x0 - 4 * u, Z(4.5), w + 8 * u, 2.5 * u, { rx: 6, w: 'detail', fill: 'tint' }) +
    [0.6, w / u - 0.6].map((x) => p.circle([x0 + x * u, Z(1)], 1.6 * u, { w: 'fine', tone: 'detail' })).join('') +
    p.rect(x0, Z(13.5), w, 9 * u, { rx: 8, w: 'outline' }) +
    p.rect(x0 + u, Z(20.5), w - 2 * u, 7 * u, { fill: 'cut', w: 'detail' }) +
    [15.3, 17.1, 18.9].map((z) => p.line([x0 + 2 * u, Z(z)], [x0 + w - 2 * u, Z(z)], { w: 'fine' })).join('') +
    p.rect(x0 - u, Z(23), w + 2 * u, 2.5 * u, { rx: 5, w: 'outline' });
  let g = '';
  g += p.line([70, ground], [1150, ground], { w: 'detail' });
  g += p.line([735, 120], [735, 650], { w: 'fine', tone: 'context' });
  // FRONT: both capsules, openings facing the viewer.
  const fx0 = 130, fw = 104 * u;
  g += plinth(fx0, fw);
  for (const cx of [fx0 + 28 * u, fx0 + 76 * u]) {
    g += p.poly(outlineAt(cx), { fill: 'surface', w: 'outline' });
    g += p.rect(cx - 11 * u, Z(25), 22 * u, 2 * u, { w: 'fine', tone: 'detail' });
    // The opening, seen square-on: an oval from about a sixth of the height to near the top.
    const ry = 0.37 * H * u, cyo = Z(25 + 0.55 * H);
    g += p.path(`M${f(cx)} ${f(cyo - ry)} a${f(0.78 * RM * u)} ${f(ry)} 0 1 0 0.1 0Z`, { fill: 'cut', accent: true });
    g += p.path(`M${f(cx - 10 * u)} ${f(cyo + 0.3 * ry)} Q${f(cx)} ${f(cyo + 0.48 * ry)} ${f(cx + 10 * u)} ${f(cyo + 0.3 * ry)}`, { w: 'fine', tone: 'detail' });
    g += p.path(`M${f(cx - 9 * u)} ${f(cyo - 0.5 * ry)} Q${f(cx)} ${f(cyo - 0.78 * ry)} ${f(cx + 9 * u)} ${f(cyo - 0.5 * ry)}`, { w: 'fine', tone: 'detail' });
  }
  // SIDE: one capsule hides the other; the opening is an edge on the left; round side light.
  const sx0 = 800, sw = 50 * u, scx = sx0 + 25 * u;
  g += plinth(sx0, sw);
  g += p.poly(outlineAt(scx), { fill: 'surface', w: 'outline' });
  g += p.rect(scx - 11 * u, Z(25), 22 * u, 2 * u, { w: 'fine', tone: 'detail' });
  const cut = [];
  for (let s = 8; s <= 56; s++) { const { z, r } = shell((s / 60) * Math.PI); if (r > 0.32 * RM) cut.push([scx - 0.32 * RM * u - (r - 0.32 * RM) * 0.12 * u, Z(25 + z)]); }
  g += p.open(cut, { accent: true });
  const sl = shell(0.52 * Math.PI);
  g += p.circle([scx + sl.r * 0.55 * u, Z(25 + sl.z)], 3.4 * u, { accent: true }) + p.circle([scx + sl.r * 0.55 * u, Z(25 + sl.z)], 1.8 * u, { w: 'fine', tone: 'detail' });
  const vb = [80, 250, 1060, 470];
  return { vb, body: g };
}

const a = iso('light', 'mf-egg');
saveDrawing('vr-egg', a.svg, { callouts: a.callouts });
saveDrawing('vr-egg-dark', iso('dark', 'mf-eggd').svg);
for (const scheme of ['light', 'dark']) {
  const v = views(scheme);
  saveDrawing(scheme === 'dark' ? 'vr-egg-views-dark' : 'vr-egg-views', doc(v.vb, v.body, { scheme, basis: 'photographs' }));
}
