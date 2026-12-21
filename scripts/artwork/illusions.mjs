/**
 * Principle diagrams for the illusion attractions (class: principle). Each shows how the effect
 * works from textbook geometry and the product record only: no sizes, materials, angles or
 * construction of any Mega Fun installation. Proportions and angles are illustrative.
 *
 *   ames-room        Plan of the distorted room beside the view from the peephole.
 *   tilt-room        Section: a room built at an angle inside level ground, with true vertical.
 *   mirror-hexagon   Six mirrors facing inward and the rings of images they make.
 *   mirror-triangle  The classic three-mirror kaleidoscope (Q-KA1: the attraction's own arrangement is unconfirmed).
 *   mirror-square    Four mirrored walls (Q-IR1: form unconfirmed).
 *   mirror-maze      A typical triangular-grid maze plan (Q-MM1: the company's grid is unconfirmed).
 *
 *   node scripts/artwork/illusions.mjs
 */
import { pen, doc, anchors, saveDrawing, f } from './line.mjs';

const both = (name, fn) => {
  for (const scheme of ['light', 'dark']) {
    const { vb, body, callouts = {}, basis = 'principle' } = fn(scheme);
    saveDrawing(scheme === 'dark' ? `${name}-dark` : name, doc(vb, body, { scheme, basis }), scheme === 'light' ? { callouts: anchors(vb, callouts) } : {});
  }
};
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

/* ── Ames Room: plan + view from the peephole (3:2 sheet) ─────────────────────────────────── */
both('ames-room', (scheme) => {
  const p = pen(scheme, 'violet');
  const vb = [0, 40, 1200, 760];
  let g = '';
  g += p.line([600, 90], [600, 750], { w: 'fine', tone: 'context' });
  // PLAN. The eye at the peephole; the apparent (rectangular) room; the real room, whose back
  // corners lie on the same sightlines but at different distances (t = 1.45 far, 0.72 near).
  const P = [300, 700], front = 650;
  const AL = [140, 330], AR = [460, 330];
  const BL = lerp(P, AL, 1.45), BR = lerp(P, AR, 0.72);
  const FL = [140, front], FR = [460, front];
  g += p.rect(140, 330, 320, front - 330, { w: 'fine', tone: 'context', dash: '5 5' });
  g += p.poly([FL, BL, BR, FR], { fill: 'cut', stroke: false });
  // Walls: heavy line, hatched on the outside; the peephole is a gap in the front wall.
  for (const [a, b] of [[FL, BL], [BL, BR], [BR, FR], [[290, front], FL], [FR, [310, front]]]) g += p.line(a, b, { w: 'outline' }) + p.hatch(a, b, -1);
  // Sightlines to the two figures, and where the eye assumes they stand.
  const G1 = lerp(P, BL, 0.9), G2 = lerp(P, BR, 0.88);
  const A1 = lerp(P, G1, 1 / 1.45), A2 = lerp(P, G2, 1 / 0.72);
  for (const G of [G1, G2]) g += p.line(P, lerp(P, G, 1 - 16 / Math.hypot(G[0] - P[0], G[1] - P[1])), { accent: true });
  for (const G of [G1, G2]) g += p.circle(G, 14, { accent: true, fill: 'accent', fop: 0.14 });
  for (const A of [A1, A2]) g += p.circle(A, 10, { accent: true, w: 'fine', dash: '3 4' });
  g += p.circle(P, 7, { fill: 'surface', w: 'outline' });
  // VIEW FROM THE PEEPHOLE: the room reads as rectangular; the far figure looks tiny, the near one giant.
  const L = 650, R = 1130, T = 100, B = 720;
  const bw = { l: 745, r: 1035, t: 235, b: 485 };
  g += p.rect(L, T, R - L, B - T, { w: 'fine', tone: 'context' });
  g += p.rect(bw.l, bw.t, bw.r - bw.l, bw.b - bw.t, { fill: 'cut', w: 'outline' });
  for (const [a, b] of [[[bw.l, bw.t], [L, T]], [[bw.r, bw.t], [R, T]], [[bw.l, bw.b], [L, B]], [[bw.r, bw.b], [R, B]]]) g += p.line(a, b, { w: 'detail' });
  // Floor tiles: receding lines meet the back wall evenly, as in a true rectangle.
  for (let i = 1; i < 5; i++) g += p.line([bw.l + ((bw.r - bw.l) * i) / 5, bw.b], [L + ((R - L) * i) / 5, B], { w: 'fine' });
  for (const t of [0.22, 0.5, 0.82]) g += p.line(lerp([bw.l, bw.b], [L, B], t), lerp([bw.r, bw.b], [R, B], t), { w: 'fine' });
  g += p.rect(860, 275, 60, 74, { w: 'fine', tone: 'detail' }) + p.line([890, 275], [890, 349], { w: 'fine' });
  const H = 250 * 0.6;
  g += p.figure(800, bw.b, H / 1.45, { accent: true, fill: 'accent', fop: 0.12 });
  g += p.figure(975, bw.b, H / 0.72, { accent: true, fill: 'accent', fop: 0.12 });
  // Callouts: 1 viewpoint, 2 the far corner, 3 the near corner.
  const c1 = [372, 700], c2 = [G1[0], 118], c3 = [540, G2[1]];
  g += p.leader([P[0] + 9, P[1]], c1) + p.leader([G1[0], G1[1] - 16], c2) + p.leader([G2[0] + 16, G2[1]], c3);
  return { vb, body: g, callouts: { 1: c1, 2: c2, 3: c3 } };
});

/* ── Tilt Room: section (4:3) ──────────────────────────────────────────────────────────────── */
both('tilt-room', (scheme) => {
  const p = pen(scheme, 'violet');
  const vb = [80, 40, 1040, 780];
  const ground = 735, th = (-11 * Math.PI) / 180; // illustrative angle, not the attraction's
  const rot = (q, c) => [c[0] + (q[0] - c[0]) * Math.cos(th) - (q[1] - c[1]) * Math.sin(th), c[1] + (q[0] - c[0]) * Math.sin(th) + (q[1] - c[1]) * Math.cos(th)];
  const W = 600, H = 400, wall = 20, C = [600, 0];
  const box = (inset) => [[-W / 2 + inset, -H / 2 + inset], [W / 2 - inset, -H / 2 + inset], [W / 2 - inset, H / 2 - inset], [-W / 2 + inset, H / 2 - inset]];
  // Place the rotated room so its lowest corner stands just above the ground.
  const raw = box(0).map((q) => rot([C[0] + q[0], q[1]], C));
  const dy = ground - 26 - Math.max(...raw.map((q) => q[1]));
  const at = (q) => { const r = rot([C[0] + q[0], q[1]], C); return [r[0], r[1] + dy]; };
  const outer = box(0).map(at), inner = box(wall).map(at);
  let g = '';
  // Level ground (hatched below) and the built-up base under the sloping floor.
  g += p.line([110, ground], [1090, ground], { w: 'outline' }) + p.hatch([1090, ground], [110, ground], -1, { gap: 16, len: 10 });
  const [bl, br] = [outer[3], outer[2]];
  const floorY = (x) => bl[1] + ((br[1] - bl[1]) * (x - bl[0])) / (br[0] - bl[0]);
  g += p.poly([bl, br, [br[0], ground], [bl[0], ground]], { fill: 'cut', stroke: false });
  for (let x = bl[0] + 12; x < br[0] - 4; x += 14) g += p.line([x, floorY(x) + 3], [x, ground - 1], { w: 'fine', tone: 'context' });
  g += p.line(br, [br[0], ground], { w: 'detail' }) + p.line(bl, [bl[0], ground], { w: 'detail' });
  // The room in section: walls cut (tinted), a window on the far wall aligned with the room.
  g += p.path(`M${outer.map((q) => `${f(q[0])} ${f(q[1])}`).join(' L')} Z M${inner.map((q) => `${f(q[0])} ${f(q[1])}`).join(' L')} Z`, { fill: 'tint', w: 'outline' }).replace('<path ', '<path fill-rule="evenodd" ');
  const win = [[-70, -110], [70, -110], [70, 0], [-70, 0]].map(at);
  g += p.poly(win, { w: 'fine', tone: 'detail' }) + p.line(at([0, -110]), at([0, 0]), { w: 'fine' }) + p.line(at([-70, -55]), at([70, -55]), { w: 'fine' });
  // A true horizontal through the figure's feet (context), the room's own vertical (dashed) and
  // true vertical, a plumb line (accent). The figure stands to gravity, so it leans in the room.
  const fx = 690, feet = [fx, floorY(fx) - wall / Math.cos(th)];
  g += p.line([feet[0] - 250, feet[1]], [feet[0] + 210, feet[1]], { w: 'fine', tone: 'context', dash: '6 6' });
  const up = [Math.sin(-th), -Math.cos(th)];
  const roomTop = [feet[0] + up[0] * 330, feet[1] + up[1] * 330];
  g += p.line(feet, roomTop, { w: 'detail', dash: '7 6' });
  const plumbTop = [feet[0], feet[1] - 330];
  g += p.line(plumbTop, [feet[0], feet[1] - 4], { accent: true });
  g += p.path(`M${f(feet[0] - 6)} ${f(feet[1] - 312)} L${f(feet[0] + 6)} ${f(feet[1] - 312)} L${f(feet[0])} ${f(feet[1] - 298)} Z`, { fill: 'accent', stroke: false });
  // The angle between them, unmarked.
  const r = 120, a0 = -Math.PI / 2, a1 = a0 - th;
  g += p.path(`M${f(feet[0] + r * Math.cos(a0))} ${f(feet[1] + r * Math.sin(a0))} A${r} ${r} 0 0 1 ${f(feet[0] + r * Math.cos(a1))} ${f(feet[1] + r * Math.sin(a1))}`, { w: 'fine', tone: 'detail' });
  const gx = feet[0] - 56;
  g += p.figure(gx, floorY(gx) - wall / Math.cos(th) - 1, 175, { w: 'outline', tone: 'detail', fill: 'tint' });
  const c1 = [plumbTop[0] - 70, plumbTop[1]], c2 = [roomTop[0] + 60, roomTop[1]];
  g += p.leader([plumbTop[0] - 4, plumbTop[1]], c1) + p.leader([roomTop[0] + 5, roomTop[1]], c2);
  return { vb, body: g, callouts: { 1: c1, 2: c2 } };
});

/* ── Mirrored polygons: a family of three (1:1) ───────────────────────────────────────────── */
// Affine maps as [a, b, c, d, e, f]: x' = a x + c y + e, y' = b x + d y + f.
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const ap = (m, q) => [m[0] * q[0] + m[2] * q[1] + m[4], m[1] * q[0] + m[3] * q[1] + m[5]];
function mirrorIn(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
  const c = (dx * dx - dy * dy) / L2, s = (2 * dx * dy) / L2;
  // reflect about the line through a: R(q - a) + a
  return [c, s, s, -c, a[0] - c * a[0] - s * a[1], a[1] - s * a[0] + c * a[1]];
}
function polygonMirrors(scheme, n, { R, depth, field, rot = 0 }) {
  const p = pen(scheme, 'violet');
  const C = [600, 600];
  const base = Array.from({ length: n }, (_, i) => { const t = rot + (i * 2 * Math.PI) / n; return [C[0] + R * Math.cos(t), C[1] + R * Math.sin(t)]; });
  // An asymmetric marker (a guest seen from above, facing one way, one arm out), so mirroring shows.
  const m0 = [C[0] + R * 0.16, C[1] + R * 0.1];
  const motif = (m, op, w) => {
    const c = ap(m, m0), nose = ap(m, [m0[0] + R * 0.27, m0[1]]), arm = ap(m, [m0[0] + R * 0.04, m0[1] - R * 0.19]);
    return p.circle(c, R * 0.105, { accent: true, w, op, fill: 'accent', fop: op * 0.16 }) + p.line(c, nose, { accent: true, w, op }) + p.dot(arm, w === 'accent' ? 5 : 4, { accent: true, fop: op });
  };
    const centroid = (v) => [v.reduce((s, q) => s + q[0], 0) / v.length, v.reduce((s, q) => s + q[1], 0) / v.length];
  const seen = new Set([C]);
  const images = [];
  let frontier = [{ m: [1, 0, 0, 1, 0, 0], d: 0 }];
  for (let d = 1; d <= depth; d++) {
    const next = [];
    for (const im of frontier) {
      const v = base.map((q) => ap(im.m, q));
      for (let i = 0; i < n; i++) {
        const m = mul(mirrorIn(v[i], v[(i + 1) % n]), im.m);
        const c = centroid(base.map((q) => ap(m, q)));
        const far = Math.max(...base.map((q) => { const r = ap(m, q); return Math.hypot(r[0] - C[0], r[1] - C[1]); }));
        if (far > field || [...seen].some((k) => Math.hypot(k[0] - c[0], k[1] - c[1]) < 12)) continue;
        seen.add(c);
        const node = { m, d };
        images.push(node);
        next.push(node);
      }
    }
    frontier = next;
  }
  let g = '';
  for (const im of images.sort((x, y) => y.d - x.d)) {
    const op = [1, 0.85, 0.6, 0.42, 0.32, 0.26][im.d];
    g += p.poly(base.map((q) => ap(im.m, q)), { w: im.d === 1 ? 'detail' : 'fine', tone: 'context', op: 0.3 * op + 0.08 });
    g += motif(im.m, op * 0.9, im.d <= 2 ? 'detail' : 'fine');
  }
  g += p.poly(base, { fill: 'surface', stroke: false }) + p.poly(base, { fill: 'cut', stroke: false });
  for (let i = 0; i < n; i++) g += p.line(base[i], base[(i + 1) % n], { w: 'outline' }) + p.hatch(base[i], base[(i + 1) % n], -1, { gap: 10, len: 7 });
  g += motif([1, 0, 0, 1, 0, 0], 1, 'accent');
  // No callouts: at index size the caption carries the meaning.
  return { vb: [90, 90, 1020, 1020], body: g };
}
both('mirror-hexagon', (s) => polygonMirrors(s, 6, { R: 100, depth: 4, field: 505, rot: 0 }));
both('mirror-triangle', (s) => polygonMirrors(s, 3, { R: 165, depth: 6, field: 505, rot: -Math.PI / 2 }));
both('mirror-square', (s) => polygonMirrors(s, 4, { R: 105, depth: 5, field: 505, rot: Math.PI / 4 }));

/* ── Mirror maze: a typical triangular-grid plan (3:2) ────────────────────────────────────── */
both('mirror-maze', (scheme) => {
  const p = pen(scheme, 'violet');
  const s = 112, h = (s * Math.sqrt(3)) / 2, x0 = 90, y0 = 80, ROWS = 6, COLS = 10;
  const node = (r, k) => [x0 + k * s + (r % 2 ? s / 2 : 0), y0 + r * h];
  const key = (q) => `${Math.round(q[0])},${Math.round(q[1])}`;
  const tris = [];
  for (let r = 0; r < ROWS - 1; r++)
    for (let k = 0; k < COLS - 1; k++) {
      const a = node(r, k), b = node(r, k + 1), d = node(r + 1, k), e = node(r + 1, k + 1);
      if (r % 2 === 0) tris.push([a, b, d], [d, e, b]);
      else tris.push([d, e, a], [a, b, e]);
    }
  const T = tris.map((v, i) => ({ i, v, c: [(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3] }));
  const edges = new Map();
  for (const t of T)
    for (let j = 0; j < 3; j++) {
      const a = t.v[j], b = t.v[(j + 1) % 3], ek = [key(a), key(b)].sort().join('|');
      if (!edges.has(ek)) edges.set(ek, { a, b, tris: [] });
      edges.get(ek).tris.push(t.i);
    }
  const nbr = new Map(T.map((t) => [t.i, []]));
  for (const e of edges.values()) if (e.tris.length === 2) { nbr.get(e.tris[0]).push(e.tris[1]); nbr.get(e.tris[1]).push(e.tris[0]); }
  const nearest = (x, y) => T.reduce((best, t) => (Math.hypot(t.c[0] - x, t.c[1] - y) < Math.hypot(best.c[0] - x, best.c[1] - y) ? t : best)).i;
  const bfs = (from, to) => {
    const prev = new Map([[from, -1]]), q = [from];
    while (q.length) { const u = q.shift(); if (u === to) break; for (const v of nbr.get(u)) if (!prev.has(v)) { prev.set(v, u); q.push(v); } }
    const path = []; for (let u = to; u !== -1; u = prev.get(u)) path.unshift(u); return path;
  };
  const W = [[110, 330], [330, 130], [560, 140], [640, 470], [900, 480], [1135, 300]].map(([x, y]) => nearest(x, y));
  let route = [W[0]];
  for (let i = 1; i < W.length; i++) route = route.concat(bfs(W[i - 1], W[i]).slice(1));
  const onRoute = new Set(route);
  const branch = [route[Math.floor(route.length * 0.62)]];
  for (let i = 0; i < 3; i++) { const nx = nbr.get(branch.at(-1)).find((v) => !onRoute.has(v) && !branch.includes(v)); if (nx === undefined) break; branch.push(nx); }
  const open = new Set();
  const markOpen = (pth) => { for (let i = 1; i < pth.length; i++) for (const [ek, e] of edges) if (e.tris.includes(pth[i - 1]) && e.tris.includes(pth[i])) open.add(ek); };
  markOpen(route); markOpen(branch);
  const outer = (ti, side) => [...edges.entries()].filter(([, e]) => e.tris.length === 1 && e.tris[0] === ti).sort((a, b) => side * (a[1].a[0] + a[1].b[0] - (b[1].a[0] + b[1].b[0])))[0];
  const ent = outer(route[0], 1), ext = outer(route.at(-1), -1);
  if (ent) open.add(ent[0]);
  if (ext) open.add(ext[0]);
  let g = '';
  // Open grid lines: the floor pattern the corridors follow.
  for (const [ek, e] of edges) if (open.has(ek)) g += p.line(e.a, e.b, { w: 'fine', tone: 'context', dash: '2 6' });
  // Phantom corridors: the route reflected in mirror panels beside it.
  const reflect = (q, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy); const m = [a[0] + t * dx, a[1] + t * dy]; return [2 * m[0] - q[0], 2 * m[1] - q[1]]; };
  let ph = 0;
  for (let i = 2; i < route.length - 2 && ph < 5; i += 4) {
    const mir = [...edges.entries()].find(([ek, e]) => !open.has(ek) && e.tris.includes(route[i]) && e.tris.length === 2);
    if (!mir) continue;
    const seg = route.slice(Math.max(0, i - 2), i + 3).map((u) => reflect(T[u].c, mir[1].a, mir[1].b));
    if (seg.some(([x, y]) => x < x0 || x > x0 + (COLS - 1) * s + s / 2 || y < y0 || y > y0 + (ROWS - 1) * h)) continue;
    g += p.open(seg, { w: 'detail', tone: 'context', op: 0.5, dash: '5 6' });
    ph++;
  }
  for (const [ek, e] of edges) if (!open.has(ek)) g += p.line(e.a, e.b, { w: 'outline' });
  const seen = new Set();
  for (const e of edges.values()) for (const q of [e.a, e.b]) { const k = key(q); if (seen.has(k)) continue; seen.add(k); g += p.rect(q[0] - 4, q[1] - 4, 8, 8, { fill: 'outline', stroke: false }); }
  g += p.open(branch.map((u) => T[u].c), { accent: true, w: 'detail', dash: '1 7' });
  const rp = route.map((u) => T[u].c);
  if (ent) { const m = lerp(ent[1].a, ent[1].b, 0.5); rp.unshift([m[0] - 40, m[1]]); }
  if (ext) { const m = lerp(ext[1].a, ext[1].b, 0.5); rp.push([m[0] + 40, m[1]]); }
  g += p.open(rp, { accent: true }) + p.dot(rp[0], 6, { accent: true }) + p.arrow(rp.at(-2), rp.at(-1), { accent: true }, 16);
  // Callouts: 1 entrance, 2 a dead end.
  const c1 = [rp[0][0], rp[0][1] - 70], c3 = [T[branch.at(-1)].c[0], T[branch.at(-1)].c[1] + 64];
  g += p.leader([rp[0][0], rp[0][1] - 8], c1) + p.leader([T[branch.at(-1)].c[0], T[branch.at(-1)].c[1] + 6], c3);
  return { vb: [30, 30, 1180, 575], body: g, callouts: { 1: c1, 2: c3 } };
});
