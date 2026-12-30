/**
 * Amusement venue, spatial planning study: a floor plan and an axonometric drawn from one layout (layout.mjs).
 *   node scripts/artwork/venue-study/draw.mjs [folder]
 * Writes venue-study.svg (both views, with the title), venue-study-plan.svg and venue-study-axonometric.svg.
 * The plan is the inset of the approved venue planning drawing (docs/MEDIA_GUIDE.md); the other two files are earlier drafts, unused.
 *
 * Owner direction (29 Dec 2026): a restrained CAD drawing. No legend, numbers, labels, routes or notes; the geometry speaks.
 * Line weights, heaviest first: outer wall cut · partitions cut · attraction walls · objects · detail · paving. Dashed: overhead.
 * One accent, and it means one thing: blue is glass or mirror.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { createIso, depthSort } from '../kernel/isometric.js';
import * as L from './layout.mjs';

const INK = '#26252e', LINE = '#55535f', FINE = '#a2a0ab', HAIR = '#e3e2e8', SHEET = '#fdfdfb', TINT = '#ededf1', BLUE = '#3f78bd', GLASS = '#e6eef8';
const f = (n) => String(+n.toFixed(1)), rad = Math.PI / 180, path = (d, stroke, w, fill = 'none', more = '') => (d ? `<path fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${f(w * 10) / 10}"` : ''}${more} d="${d}"/>` : '');
const DASH = (w) => ` stroke-dasharray="${f(5 * w)} ${f(3.4 * w)}"`;

// ── Scenic shapes, drawn once in tenths of a model unit and placed in both views ───────────────────
const LEAVES = [7, 9, 11].map((n, i) => {
  let d = '';
  for (let k = 0; k < n; k++) { const at = (t, r) => `${f(r * Math.cos((t / n) * 2 * Math.PI))} ${f(r * Math.sin((t / n) * 2 * Math.PI))}`; d += `${k ? '' : `M${at(0, 10)}`}Q${at(k + 0.25, 12.6)} ${at(k + 0.5, 8.6)}Q${at(k + 0.75, 12.6)} ${at(k + 1, 10)}`; }
  return { edge: d + 'z', veins: [...Array(n)].filter((_, k) => !(i && k % 2)).map((_, k) => { const a = (((i ? 2 * k : k) + 0.25) / n) * 2 * Math.PI; return `M0 0L${f(6.5 * Math.cos(a))} ${f(6.5 * Math.sin(a))}`; }).join('') };
});
/** A capsule from a to b. */
const limb = ([ax, ay], [bx, by], r) => { const t = Math.atan2(by - ay, bx - ax), n = [-Math.sin(t) * r, Math.cos(t) * r], R = +r.toFixed(2), q = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`; return `M${q(ax + n[0], ay + n[1])}L${q(bx + n[0], by + n[1])}A${R} ${R} 0 0 0 ${q(bx - n[0], by - n[1])}L${q(ax - n[0], ay - n[1])}A${R} ${R} 0 0 0 ${q(ax + n[0], ay + n[1])}z`; };
/** A closed smooth outline through half of its points, mirrored about the spine. */
const outline = (half, l, w) => { const Q = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [x, -y])].map(([x, y]) => [x * l, y * w]), n = Q.length, q = (v) => v.map((c) => c.toFixed(2)).join(' '); let d = `M${q(Q[0])}`; for (let k = 0; k < n; k++) { const [a, b, c, e] = [Q[(k + n - 1) % n], Q[k], Q[(k + 1) % n], Q[(k + 2) % n]]; d += `C${q([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${q([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${q(c)}`; } return d + 'z'; };
/** The safari's scenic animals from above, head towards +x: half outline (length, half width), limbs, and how tall the body and its underside stand. */
const FAUNA = {
  tiger: { half: [[-0.25, 0], [-0.23, 0.42], [-0.12, 0.52], [0.03, 0.44], [0.15, 0.52], [0.23, 0.36], [0.28, 0.36], [0.36, 0.46], [0.42, 0.32], [0.46, 0]], limbs: [[0.13, 0.45, 0.22, 0.62, 0.028], [-0.17, 0.45, -0.1, 0.64, 0.032]], tail: [[-0.24, 0], [-0.38, 0.12], [-0.5, -0.12]], top: 0.72, under: 0.36 },
  croc: { half: [[-0.5, 0], [-0.36, 0.2], [-0.2, 0.42], [-0.02, 0.6], [0.13, 0.46], [0.21, 0.4], [0.29, 0.34], [0.4, 0.17], [0.48, 0.18], [0.5, 0]], limbs: [[0.1, 0.4, 0.15, 0.95, 0.02], [-0.13, 0.4, -0.17, 1, 0.022]], top: 0.26, under: 0.06 },
  dino: { half: [[-0.5, 0], [-0.32, 0.14], [-0.14, 0.42], [0, 0.5], [0.12, 0.36], [0.2, 0.2], [0.28, 0.27], [0.37, 0.3], [0.46, 0.16], [0.5, 0]], limbs: [[-0.08, 0.4, 0.03, 0.8, 0.036], [0.13, 0.26, 0.19, 0.46, 0.014]], top: 0.8, under: 0.4 },
  ape: { half: [[-0.4, 0], [-0.36, 0.42], [-0.14, 0.56], [0.08, 0.78], [0.2, 0.52], [0.24, 0]], limbs: [[0.05, 0.62, 0.32, 0.8, 0.09], [-0.28, 0.4, -0.12, 0.8, 0.09]], head: [0.2, 0, 0.17], top: 0.85, under: 0.3 },
};
const snake = ({ l: l0, w: w0, form }) => { const l = l0 * 10, w = w0 * 10; if (form === 'cobra') return [...Array(34)].map((_, i) => { const a = i * 0.42, r = w * (1 - i * 0.021); return `${i ? 'L' : 'M'}${f(r * Math.cos(a))} ${f(r * Math.sin(a))}`; }).join(''); return [...Array(37)].map((_, i) => `${i ? 'L' : 'M'}${f(-l / 2 + (l * i) / 36)} ${f(w * 0.75 * Math.sin((i / 36) * 4 * Math.PI) * (1 - i / 70))}`).join(''); };
/** One animal; `part` limits it to its legs or its body, for the axonometric. */
function animalSvg(c, w, stroke, fill, part = 'all') {
  const s = (q) => +q.toFixed(2), A = FAUNA[c.form], pen = (d) => `<path fill="${fill}" stroke="${stroke}" stroke-width="${s(w)}" stroke-linejoin="round" d="${d}"/>`, thick = (d, t) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="${stroke}" stroke-width="${s(t)}" d="${d}"/><path stroke="${fill}" stroke-width="${s(Math.max(0.1, t - 2 * w))}" d="${d}"/></g>`;
  if (!A) return thick(snake(c), c.form === 'cobra' ? 1.05 : 1.3);
  const l = c.l * 10, h = c.w * 10, legs = pen(A.limbs.flatMap(([ax, ay, bx, by, r]) => [-1, 1].map((e) => limb([ax * l, e * ay * h], [bx * l, e * by * h], r * l))).join('')); if (part === 'legs') return legs;
  const t = A.tail?.map(([x, y]) => `${f(x * l)} ${f(y * h * 2)}`);
  return (part === 'all' ? legs : '') + (t ? thick(`M${t[0]}Q${t[1]} ${t[2]}`, 0.75) : '') + pen(outline(A.half, l, h)) + (A.head ? `<circle cx="${f(A.head[0] * l)}" cy="0" r="${f(A.head[2] * l)}" fill="${fill}" stroke="${stroke}" stroke-width="${s(w)}"/>` : '');
}
/** Both edges of the safari path. */
const J = L.jungle, side = (e) => J.path.map((p, i) => { const a = J.path[Math.max(0, i - 1)], b = J.path[Math.min(J.path.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - ((b[1] - a[1]) / l) * e, p[1] + ((b[0] - a[0]) / l) * e]; });
/** The concourse paving, clear of the walls. */
const paving = (() => { const o = [], m = L.W / L.BAYS / 4, { GX, JX } = L.X, B = L.LOBBY; for (let x = m; x < L.W - 0.1; x += m) o.push([[x, x > GX + 0.1 && x < JX - 0.1 ? (x > B.x0 && x < B.x1 ? B.y : 0) : L.S0], [x, x > L.X.SX && x < L.X.MX ? L.haunted.y0 : L.S1]]); for (let y = L.S0 - 5 * m; y < L.S1; y += m) if (y > 0.2) y > L.S0 - 0.01 ? o.push([[0, y], [L.W, y]]) : y > B.y ? o.push([[GX, y], [JX, y]]) : o.push([[GX, y], [B.x0, y]], [[B.x1, y], [JX, y]]); return o; })();
/** Every door leaf standing open: hinge, tip, and where the arc lands. */
const leaves = [...L.doors.map((d) => [d.at, d.along, d.open, d.w]), ...L.pairs.flatMap((d) => [-1, 1].map((e) => [[d.mid[0] + d.along[0] * d.half * e, d.mid[1] + d.along[1] * d.half * e], d.along.map((v) => -v * e), d.open, d.half]))]
  .map(([h, al, op, w]) => ({ h, al, op, w, tip: [h[0] + op[0] * w, h[1] + op[1] * w], land: [h[0] + al[0] * w, h[1] + al[1] * w] }));
const arc = (c, r, a, b, n = 12) => [...Array(n + 1)].map((_, i) => { const t = (a + ((b - a) * i) / n) * rad; return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]; });
const coffin = ([x, y], w, h) => [[-0.3, -1], [0.3, -1], [0.5, 0.45], [0.32, 1], [-0.32, 1], [-0.5, 0.45]].map(([a, b]) => [x + a * w, y + (b * h) / 2]);
const WING = (e) => [[0.1, 0.08], [0.3, 0.26], [0.62, 0.2], [0.56, 0.04], [0.4, 0.05], [0.3, -0.08], [0.1, -0.06]].map(([x, y]) => [L.haunted.winged[0] + x * e, L.haunted.winged[1] + y]);

// ── Floor plan ─────────────────────────────────────────────────────────────
function plan(ox, oy, u, id) {
  const k = u / 36, P = ([x, y]) => [ox + x * u, oy + (L.H - y) * u], pt = (p) => P(p).map(f).join(' '), M = (Q) => 'M' + Q.map(pt).join('L'), Z = (Q) => M(Q) + 'z';
  const rect = (x, y, w, d) => { const [a, b] = P([x, y + d]); return `M${f(a)} ${f(b)}h${f(w * u)}v${f(d * u)}h${f(-w * u)}z`; }, box = (b) => rect(b.x, b.y, b.w, b.d);
  const oval = ([x, y], a, b = a) => { const [cx, cy] = P([x, y]), A = f(a * u), B = f(b * u); return `M${f(cx - a * u)} ${f(cy)}a${A} ${B} 0 1 0 ${f(2 * a * u)} 0a${A} ${B} 0 1 0 ${f(-2 * a * u)} 0z`; };
  let o = path(paving.map(M).join(''), HAIR, 0.9 * k);
  let obj = '', fine = '', wall = '', glass = '', over = '';

  // Jungle Safari.
  o += path(M(side(J.half)) + M(side(-J.half)), LINE, 1.3 * k);
  o += `<defs>${LEAVES.map((q, i) => `<g id="${id}-l${i}"><path d="${q.edge}"/><path d="${q.veins}"/></g>`).join('')}</defs><g fill="#fff" stroke="${FINE}">` + J.plants.map((q, i) => `<use href="#${id}-l${i % 3}" transform="translate(${pt(q.at)}) rotate(${Math.round(q.a / rad)}) scale(${((q.r * u) / 10.6).toFixed(2)})" stroke-width="${((0.85 * k * 10.6) / (q.r * u)).toFixed(2)}"/>`).join('') + '</g>';
  o += path(J.trunks.map((t) => oval(t.at, t.r) + oval(t.at, t.r * 0.62) + oval(t.at, t.r * 0.25)).join(''), LINE, 1.1 * k, '#fff');
  o += J.scenes.map((c) => `<g transform="translate(${pt(c.at)}) rotate(${Math.round(-c.turn)}) scale(${(u / 10).toFixed(3)})">${animalSvg(c, (1.25 * k * 10) / u, LINE, '#f1f0f4')}</g>`).join('');

  // Motion Theatre: tiers, stairs, seats, rails, screen.
  const th = L.theatre; for (const t of th.tiers) {
    obj += rect(t.x0, t.y0, t.x1 - t.x0, t.y1 - t.y0); const mid = (t.y0 + t.y1) / 2;
    for (const e of [-1, 1]) { const a = th.cx + e * (th.outer + 0.06), b = th.cx + e * th.half; fine += M([[a, t.y0], [a, t.y1]]) + [1, 2, 3].map((i) => M([[a, t.y0 + ((t.y1 - t.y0) * i) / 4], [b, t.y0 + ((t.y1 - t.y0) * i) / 4]])).join('') + M([[th.cx + e * th.inner, t.y0], [th.cx + e * th.inner, t.y1]]); }
    fine += M([[th.cx - th.inner, mid], [th.cx + th.inner, mid]]);
  }
  let seat = ''; for (const q of th.seats) { const a = 0.27; seat += rect(q.x - a, q.y - 0.2, 0.07, 0.46) + rect(q.x + a - 0.07, q.y - 0.2, 0.07, 0.46) + rect(q.x - a + 0.07, q.y - 0.16, 2 * a - 0.14, 0.44); const [x, y] = P([q.x - a, q.y - 0.2]); seat += `M${f(x)} ${f(y)}h${f(2 * a * u)}q${f(-0.02 * u)} ${f(0.13 * u)} ${f(-a * u)} ${f(0.13 * u)}t${f(-a * u)} ${f(-0.13 * u)}z`; }
  for (const e of [-1, 1]) obj += M([[th.cx + e * th.inner, th.rail - 0.3], [th.cx + e * th.inner, th.rail], [th.cx + e * th.outer, th.rail], [th.cx + e * th.outer, th.rail - 0.3]]) + M([[th.cx + e * th.inner, th.rail - 0.06], [th.cx + e * th.outer, th.rail - 0.06]]);
  const S = th.screen; wall += rect(S.x0, S.y - 0.05, S.x1 - S.x0, 0.1); for (const x of [S.x0 + 0.5, S.x1 - 0.5]) obj += rect(x - 0.05, S.y + 0.05, 0.1, L.H - S.y - 0.05);

  // Haunted House.
  const h = L.haunted; for (const [x, y] of h.beds) { const [w, d] = h.bed; obj += rect(x, y, w, d) + rect(x, y + d - 0.07, w, 0.07) + rect(x, y, w, 0.05); fine += rect(x + 0.13, y + d - 0.43, w - 0.26, 0.28) + M([[x, y + d - 0.6], [x + w, y + d - 0.6]]) + M([[x, y + d - 0.72], [x + w, y + d - 0.72]]); }
  obj += oval(h.barrel.at, h.barrel.r) + Z(h.coffin) + Z(coffin(h.upright, 0.72, 0.36)); fine += oval(h.barrel.at, h.barrel.r * 0.8) + oval(h.barrel.at, 0.11) + Z(h.coffin.map(([x, y]) => { const c = [h.coffin.reduce((a, q) => a + q[0], 0) / 6, h.coffin.reduce((a, q) => a + q[1], 0) / 6]; return [c[0] + (x - c[0]) * 0.86, c[1] + (y - c[1]) * 0.78]; })) + oval(h.upright, 0.12, 0.09);
  obj += [-1, 1].map((e) => Z(WING(e))).join('') + oval(h.winged, 0.13, 0.11); obj += rect(h.chair[0] - 0.22, h.chair[1] - 0.22, 0.4, 0.44) + rect(h.chair[0] + 0.18, h.chair[1] - 0.22, 0.06, 0.44) + h.lamps.map((q) => oval(q, 0.09)).join(''); fine += oval(h.chair, 0.12, 0.11) + h.lamps.map((q) => oval(q, 0.03)).join('');
  obj += rect(h.swing[0] - 0.3, h.swing[1] - 0.11, 0.6, 0.22); fine += oval([h.swing[0] - 0.25, h.swing[1]], 0.03) + oval([h.swing[0] + 0.25, h.swing[1]], 0.03) + oval(h.swing, 0.12, 0.1); for (const q of h.hanging) { obj += oval(q, 0.17, 0.13); fine += oval(q, 0.05); }
  obj += h.leaves.map(M).join('');

  // Infinity Tunnel: drum, hoops, walkway with rails.
  const t = L.tunnel, a0 = t.y0 + 0.06, a1 = t.y1 - 0.06; obj += rect(t.x - t.r, a0, 2 * t.r, a1 - a0); fine += M([[t.x - t.r + 0.1, a0], [t.x - t.r + 0.1, a1]]) + M([[t.x + t.r - 0.1, a0], [t.x + t.r - 0.1, a1]]);
  for (let i = 0; i < 7; i++) { const y = a0 + 0.12 + ((a1 - a0 - 0.24) * i) / 6; for (const e of [-1, 1]) for (const g of [-0.05, 0.05]) fine += M([[t.x + e * t.r, y + g], [t.x + e * (t.walk + 0.05), y + g]]); }
  for (const e of [-1, 1]) obj += rect(t.x + e * (t.walk + 0.025) - 0.025, t.y0 - 0.5, 0.05, t.y1 - t.y0 + 1); for (const y of [t.y0 - 0.5, t.y0 - 0.3, t.y1 + 0.3, t.y1 + 0.5]) fine += M([[t.x - t.walk, y], [t.x + t.walk, y]]); for (let y = t.y0 + 0.25; y < t.y1; y += 0.5) fine += M([[t.x - t.walk, y], [t.x + t.walk, y]]);

  // Illusions.
  const I = L.illusions, ribbon = (Q, w) => { const [a, b] = Q, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w]; return Z([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]); };
  const shell = [I.ames.room, I.tilt.room].map(M).join(''); over += [...I.ames.over, ...I.tilt.over, ...I.clone.over].map(M).join(''); fine += I.tilt.joints.map((q) => M([q, [q[0], q[1] - 0.14]])).join('') + M([I.ames.room[0], I.ames.room[3]]) + M([I.tilt.room[0], I.tilt.room[3]]);
  obj += Z(I.beuchet.far) + I.beuchet.near.map((q) => rect(q[0] - 0.05, q[1] - 0.05, 0.1, 0.1)).join(''); fine += I.beuchet.far.map((q) => oval(q, 0.05)).join('');
  glass += M([I.clone.ends[0], I.clone.corner, I.clone.ends[1]]) + M([[I.face.mid[0] - I.face.half, I.face.mid[1]], [I.face.mid[0] + I.face.half, I.face.mid[1]]]); { const c = I.clone; obj += M(arc(c.corner, c.r, 60, 120)); fine += M(arc(c.corner, c.r - 0.08, 60, 120)); } for (const e of [-1, 1]) obj += rect(I.face.mid[0] + e * I.face.half - 0.05, I.face.mid[1] - 0.06, 0.1, 0.12);
  const K = I.kaleido, kx = K.at[0], ky = K.at[1]; obj += rect(kx - 0.36, ky - 0.08, 0.72, K.len + 0.16); glass += rect(kx - K.s / 2, ky, K.s, K.len) + M([[kx, ky], [kx, ky + K.len]]);
  const G = I.platter, gx = G.corner[0], gy = G.corner[1] - G.side; obj += rect(gx, gy, G.side, G.side) + oval([gx + G.side / 2, gy + G.side / 2], G.r); fine += oval([gx + G.side / 2, gy + G.side / 2], 0.105); glass += M([[gx + 0.06, gy + 0.06], [gx + G.side / 2, gy + G.side / 2 - 0.22], [gx + G.side - 0.06, gy + G.side - 0.06]].slice(0, 0).concat([[gx + 0.05, gy + 0.05], [gx + G.side - 0.05, gy + 0.05], [gx + G.side - 0.05, gy + G.side - 0.05]]));

  // Reception, benches, support rooms.
  const R = L.reception, c = R.counter; obj += Z(c) + box(R.back) + box(R.divider); fine += rect(c[0][0] + 0.12, c[0][1] + 0.12, c[1][0] - c[0][0] - 0.24, c[2][1] - c[0][1] - 0.24); for (const y of R.tills) obj += rect(c[0][0] + 0.24, y - 0.18, 0.28, 0.36); for (let y = R.back.y + 0.92; y < R.back.y + R.back.d - 0.1; y += 0.92) fine += M([[R.back.x, y], [R.back.x + R.back.w, y]]);
  R.gates.forEach((x, i) => { obj += rect(x - 0.08, R.gateY - 0.45, 0.16, 0.9); if (i) fine += M([[R.gates[i - 1] + 0.08, R.gateY], [(R.gates[i - 1] + x) / 2 - 0.06, R.gateY]]) + M([[(R.gates[i - 1] + x) / 2 + 0.06, R.gateY], [x - 0.08, R.gateY]]); });
  let posts = ''; for (const [a, b] of [...R.rails, ...L.queue]) { fine += M([a, b]); for (const q of [0, 1 / 3, 2 / 3, 1]) posts += oval([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q], 0.06); }
  for (const b of L.benches) { obj += box(b); const v = b.w > b.d; for (let i = 1; i < 5; i++) fine += v ? M([[b.x, b.y + (b.d * i) / 5], [b.x + b.w, b.y + (b.d * i) / 5]]) : M([[b.x + (b.w * i) / 5, b.y], [b.x + (b.w * i) / 5, b.y + b.d]]); }
  const F = L.fittings; obj += box(F.desk) + box(F.shelves); fine += M([[F.shelves.x, F.shelves.y], [F.shelves.x + F.shelves.w, F.shelves.y + F.shelves.d]]) + M([[F.shelves.x + F.shelves.w, F.shelves.y], [F.shelves.x, F.shelves.y + F.shelves.d]]); for (const [x, y] of F.pans) { obj += rect(x - 0.2, y - 0.21, 0.2, 0.42) + oval([x - 0.42, y], 0.24, 0.17); }

  o += path(obj, LINE, 1.3 * k, '#fff', ' stroke-linejoin="round"') + path(seat, LINE, 1.05 * k, '#f1f0f4', ' stroke-linejoin="round"') + path(fine, FINE, 0.85 * k) + path(over, FINE, 1 * k, 'none', DASH(k)) + path(posts, '', 0, LINE);
  o += path(glass, BLUE, 1.9 * k, 'none', ' stroke-linejoin="round"') + path(L.maze.sides.map((q) => ribbon(q, 0.035)).join(''), BLUE, 0.9 * k, GLASS) + path(shell, INK, 2.7 * k, 'none', ' stroke-linejoin="miter"');
  o += path(wall, '', 0, INK);
  // Walls, solid where cut; glazing; doors.
  for (const kind of ['set', 'part', 'outer']) o += path(L.walls.filter((w) => w.kind === kind).map(box).join(''), INK, kind === 'outer' ? 0.6 * k : 0.2 * k, INK);
  o += path(L.columns.map(([x, y]) => rect(x - L.COL / 2, y - L.COL / 2, L.COL, L.COL)).join(''), '', 0, INK);
  o += path(L.glazing.map(([a, b]) => rect(a, L.LOBBY.y - 0.09, b - a, 0.18)).join(''), LINE, 1.1 * k, '#fff') + path(L.glazing.map(([a, b]) => M([[a, L.LOBBY.y], [b, L.LOBBY.y]])).join(''), BLUE, 1.6 * k);
  o += path(leaves.map((q) => `M${pt(q.tip)}A${f(q.w * u)} ${f(q.w * u)} 0 0 ${q.al[0] * q.op[1] - q.al[1] * q.op[0] > 0 ? 1 : 0} ${pt(q.land)}`).join(''), FINE, 0.95 * k) + path(leaves.map((q) => { const w = 0.06; return rect(Math.min(q.h[0], q.tip[0]) - (q.op[0] ? 0 : w / 2), Math.min(q.h[1], q.tip[1]) - (q.op[1] ? 0 : w / 2), q.op[0] ? q.w : w, q.op[1] ? q.w : w); }).join(''), INK, 0.9 * k, '#fff');
  return o;
}

// ── Axonometric: the same walls and objects, cut low, from the front right ─────────────────────────
const CUT = 1.2, BACK = 3.1, SPAN = L.W + L.H + 4 * L.T, unit = createIso({ scale: 1, origin: [0, 0], precision: 4 }), UX = unit.iso(1, 0, 0), UZ = unit.iso(0, 0, 1);
const axoSize = (width) => { const s = width / (SPAN * UX[0]); return { s, height: s * (SPAN * UX[1] - UZ[1] * (BACK + 0.35)) }; };
function axo(x0, y0, width, id) {
  const { s } = axoSize(width), k = s / 24, K = createIso({ scale: s, origin: [x0 + (L.H + 2 * L.T) * UX[0] * s, y0 - UZ[1] * s * BACK + L.T * 0], precision: 2 });
  const at = (x, y, z = 0) => K.iso(x + L.T, L.H + L.T - y, z), p = (Q) => 'M' + Q.map((q) => at(...q).map(f).join(' ')).join('L'), S = (n) => +(n * k).toFixed(2), items = [], add = (b, draw) => items.push({ b: { x: b.x, y: L.H - b.y - b.d, z: b.z ?? 0, w: b.w, d: b.d, h: b.h }, draw });
  const TOP = '#fff', LEFT = '#f8f8fa', RIGHT = TINT, face = (d, fill, edge, w) => `<path fill="${fill}" stroke="${edge}" stroke-width="${S(w)}" stroke-linejoin="round" d="${d}z"/>`;
  /** An upright prism on a convex outline: the walls that face the viewer, then the top. */
  const prism = (Q, z, h, { top = TOP, left = LEFT, right = RIGHT, edge = LINE, w = 1 } = {}) => {
    const n = Q.length, area = Q.reduce((a, q, i) => a + q[0] * Q[(i + 1) % n][1] - Q[(i + 1) % n][0] * q[1], 0), R = area > 0 ? Q : [...Q].reverse(); let o = '';
    for (let i = 0; i < n; i++) { const a = R[i], b = R[(i + 1) % n], nx = b[1] - a[1], ny = a[0] - b[0], l = Math.hypot(nx, ny); if (nx - ny > 1e-6) o += face(p([[...a, z], [...b, z], [...b, z + h], [...a, z + h]]), nx / l > 0.5 ? right : left, edge, w); }
    return o + face(p(R.map((q) => [...q, z + h])), top, edge, w);
  };
  const Q4 = (b) => [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.d], [b.x, b.y + b.d]], box = (b, tone) => add(b, () => prism(Q4(b), b.z ?? 0, b.h, tone)), group = (b, parts, extra) => add(b, () => parts.map(([q, tone]) => prism(Q4(q), q.z ?? 0, q.h, tone)).join('') + (extra ? extra() : ''));
  const round = ([x, y], r, h, tone = {}, z = 0) => { const { edge = LINE, w = 0.9, top = TOP } = tone, c = (a, zz) => [x + r * Math.cos(a * rad), y + r * Math.sin(a * rad), zz], A = [...Array(13)].map((_, i) => 225 + i * 15); return face(p([...A.map((a) => c(a, z)), ...[...A].reverse().map((a) => c(a, z + h))]), RIGHT, edge, w) + face(p([...Array(24)].map((_, i) => c(i * 15, z + h))), top, edge, w); };
  const post = (q, r, h, tone) => add({ x: q[0] - r, y: q[1] - r, w: 2 * r, d: 2 * r, h }, () => round(q, r, h, tone));
  /** The transform that lays a shape drawn from above, in tenths of a unit, on the level z. */
  const lay = ([x, y], z, turn = 0, scale = 1) => { const o = at(x, y, z), c = Math.cos(turn), n = Math.sin(turn), e = at(x + c, y + n, z), g = at(x + n, y - c, z), m = scale / 10; return `matrix(${[(e[0] - o[0]) * m, (e[1] - o[1]) * m, (g[0] - o[0]) * m, (g[1] - o[1]) * m].map((v) => +v.toFixed(3)).join(' ')} ${o.map(f).join(' ')})`; };
  const fineTone = { edge: '#8b8995', w: 0.8 }, cut = { top: INK, edge: INK, w: 0.9 }, set = { top: INK, edge: LINE, w: 0.8 };

  // Walls and columns.
  // Walls stop at the columns, and a face that carries on into its neighbour has no line at the joint.
  const cols = L.columns.map(([x, y]) => ({ x: x - L.COL / 2, y: y - L.COL / 2, w: L.COL, d: L.COL, h: CUT, tone: cut }));
  let solid = L.walls.map((w) => ({ ...w, h: w.kind === 'outer' && (w.y >= L.H - 0.01 || (w.x < -0.01 && w.w < 1)) ? BACK : w.kind === 'set' ? CUT * 0.92 : CUT, tone: w.kind === 'set' ? set : cut }));
  for (const c of cols) solid = solid.flatMap((w) => { const X = w.w > w.d, a = X ? 'x' : 'y', n = X ? 'w' : 'd', o = X ? 'y' : 'x', m = X ? 'd' : 'w'; if (c[o] > w[o] + w[m] || c[o] + c[m] < w[o] || c[a] >= w[a] + w[n] || c[a] + c[n] <= w[a]) return [w]; return [{ ...w, [n]: c[a] - w[a] }, { ...w, [a]: c[a] + c[n], [n]: w[a] + w[n] - c[a] - c[n] }].filter((q) => q[n] > 0.01); });
  solid.push(...cols);
  const near = (a, b) => Math.abs(a - b) < 0.02, spans = (a, n, v) => v > a - 0.02 && v < a + n + 0.02;
  const joins = (w, axis, x, y) => solid.some((q) => q !== w && near(q.h, w.h) && (axis === 'y' ? near(q.y, y) && spans(q.x, q.w, x) : near(q.x + q.w, x) && spans(q.y, q.d, y)));
  for (const w of solid) add(w, () => {
    const x1 = w.x + w.w, y1 = w.y + w.d, z = w.h, e = [], flat = (Q, fill) => `<path fill="${fill}" stroke="${fill}" stroke-width="${S(0.4)}" d="${p(Q)}z"/>`;
    e.push([[w.x, w.y, 0], [x1, w.y, 0]], [[x1, w.y, 0], [x1, y1, 0]]); const front = [joins(w, 'y', w.x, w.y), joins(w, 'y', x1, w.y)], sideR = [joins(w, 'x', x1, w.y), joins(w, 'x', x1, y1)];
    if (!front[0]) e.push([[w.x, w.y, 0], [w.x, w.y, z]]); if (!(front[1] || sideR[0])) e.push([[x1, w.y, 0], [x1, w.y, z]]); if (!sideR[1]) e.push([[x1, y1, 0], [x1, y1, z]]);
    return flat([[w.x, w.y, 0], [x1, w.y, 0], [x1, w.y, z], [w.x, w.y, z]], LEFT) + flat([[x1, w.y, 0], [x1, y1, 0], [x1, y1, z], [x1, w.y, z]], RIGHT) + `<path fill="none" stroke="${w.tone.edge}" stroke-width="${S(0.9)}" stroke-linecap="round" d="${e.map(p).join('')}"/>` + face(p([[w.x, w.y, z], [x1, w.y, z], [x1, y1, z], [w.x, y1, z]]), INK, INK, 0.7);
  });
  for (const q of leaves) box({ x: Math.min(q.h[0], q.tip[0]) - (q.op[0] ? 0 : 0.03), y: Math.min(q.h[1], q.tip[1]) - (q.op[1] ? 0 : 0.03), w: q.op[0] ? q.w : 0.06, d: q.op[1] ? q.w : 0.06, h: CUT }, { w: 0.8, edge: LINE });
  for (const [a, b] of L.glazing) box({ x: a, y: L.LOBBY.y - 0.06, w: b - a, d: 0.12, h: CUT }, { top: '#fff', left: GLASS, right: GLASS, edge: BLUE, w: 0.9 });

  // Motion Theatre. One seat is drawn once and placed 32 times.
  const th = L.theatre; for (const t of th.tiers) add({ x: t.x0, y: t.y0, w: t.x1 - t.x0, d: t.y1 - t.y0, h: t.h }, () => prism(Q4({ x: t.x0, y: t.y0, w: t.x1 - t.x0, d: t.y1 - t.y0 }), 0, t.h, fineTone) + `<path fill="none" stroke="${FINE}" stroke-width="${S(0.7)}" d="${[-1, 1].flatMap((e) => [p([[th.cx + e * (th.outer + 0.06), t.y0, t.h], [th.cx + e * (th.outer + 0.06), t.y1, t.h]]), p([[th.cx + e * th.inner, t.y0, t.h], [th.cx + e * th.inner, t.y1, t.h]]), ...[1, 2, 3].map((i) => p([[th.cx + e * (th.outer + 0.06), t.y0 + ((t.y1 - t.y0) * i) / 4, t.h], [th.cx + e * th.half, t.y0 + ((t.y1 - t.y0) * i) / 4, t.h]]))]).join('')}"/>`);
  const q0 = th.seats[0], [sx, sy] = at(q0.x, q0.y, q0.z), tone = { top: '#fff', left: '#f3f2f6', right: '#e2e1e8', edge: LINE, w: 0.75 }, seat = [[-0.27, -0.16, 0.07, 0.42, 0, 0.6], [-0.2, -0.16, 0.4, 0.44, 0, 0.42], [0.2, -0.16, 0.07, 0.42, 0, 0.6], [-0.27, -0.28, 0.54, 0.12, 0, 1.05]].map(([x, y, w, d, z, h]) => prism(Q4({ x: q0.x + x, y: q0.y + y, w, d }), q0.z + z, h, tone)).join('');
  for (const q of th.seats) add({ x: q.x - 0.27, y: q.y - 0.28, z: q.z, w: 0.54, d: 0.56, h: 1.05 }, () => { const [x, y] = at(q.x, q.y, q.z); return `<use href="#${id}-s" x="${f(x - sx)}" y="${f(y - sy)}"/>`; });
  const rail = (a, b, h, w = 1) => `<path fill="none" stroke="${LINE}" stroke-width="${S(w)}" d="${[0, 0.5, 1].map((t) => p([[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0], [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, h]])).join('') + p([[...a, h], [...b, h]]) + p([[...a, h * 0.55], [...b, h * 0.55]])}"/>`;
  for (const e of [-1, 1]) add({ x: Math.min(th.cx + e * th.inner, th.cx + e * th.outer), y: th.rail - 0.02, w: th.outer - th.inner, d: 0.04, h: 0.9 }, () => rail([th.cx + e * th.inner, th.rail], [th.cx + e * th.outer, th.rail], 0.85));
  { const q = th.screen, b = { x: q.x0, y: q.y - 0.05, z: 0.3, w: q.x1 - q.x0, d: 0.1, h: 2.45 }; add(b, () => prism(Q4(b), 0.3, 2.45, { edge: INK, left: '#fff', right: INK, top: INK, w: 1.1 }) + face(p([[q.x0 + 0.1, q.y - 0.05, 0.4], [q.x1 - 0.1, q.y - 0.05, 0.4], [q.x1 - 0.1, q.y - 0.05, 2.65], [q.x0 + 0.1, q.y - 0.05, 2.65]]), '#f6f6f9', FINE, 0.7)); }

  // Haunted House.
  const h = L.haunted; for (const [x, y] of h.beds) { const [w, d] = h.bed; group({ x, y, w, d, h: 0.8 }, [[{ x, y: y + d - 0.07, w, d: 0.07, h: 0.85 }, fineTone], [{ x, y: y + 0.05, w, d: d - 0.12, z: 0.18, h: 0.3 }, fineTone], [{ x: x + 0.13, y: y + d - 0.43, w: w - 0.26, d: 0.28, z: 0.48, h: 0.08 }, fineTone], [{ x, y, w, d: 0.05, h: 0.62 }, fineTone]]); }
  const hull = (Q, hh, z = 0) => { const xs = Q.map((q) => q[0]), ys = Q.map((q) => q[1]), x = Math.min(...xs), y = Math.min(...ys); add({ x, y, z, w: Math.max(...xs) - x, d: Math.max(...ys) - y, h: hh }, () => prism(Q, z, hh, fineTone)); };
  hull(h.coffin, 0.5); hull(coffin(h.upright, 0.72, 0.36), 1.1); post(h.barrel.at, h.barrel.r, 0.75, fineTone); add({ x: h.winged[0] - 0.62, y: h.winged[1] - 0.1, w: 1.24, d: 0.36, h: 1.1 }, () => [-1, 1].map((e) => prism(WING(e).filter((_, i) => i < 4 || i > 5), 0.45, 0.6, fineTone)).join('') + round(h.winged, 0.13, 1.1, fineTone));
  group({ x: h.chair[0] - 0.22, y: h.chair[1] - 0.22, w: 0.46, d: 0.44, h: 0.95 }, [[{ x: h.chair[0] - 0.22, y: h.chair[1] - 0.22, w: 0.4, d: 0.44, h: 0.42 }, fineTone], [{ x: h.chair[0] + 0.18, y: h.chair[1] - 0.22, w: 0.06, d: 0.44, h: 0.95 }, fineTone]]); for (const q of h.lamps) post(q, 0.07, 1.05, fineTone); box({ x: h.swing[0] - 0.3, y: h.swing[1] - 0.11, z: 0.42, w: 0.6, d: 0.22, h: 0.06 }, fineTone); for (const q of h.hanging) post(q, 0.14, 1.05, fineTone);

  // Mirrors and thin room shells: each set is one item, its panels ordered by their middles.
  const panels = (list, hh, fill, edge, cap) => { const all = list.flat(), x = Math.min(...all.map((q) => q[0])), y = Math.min(...all.map((q) => q[1])); add({ x, y, w: Math.max(0.05, Math.max(...all.map((q) => q[0])) - x), d: Math.max(0.05, Math.max(...all.map((q) => q[1])) - y), h: hh }, () => [...list].sort((a, b) => a[0][0] + a[1][0] - a[0][1] - a[1][1] - (b[0][0] + b[1][0] - b[0][1] - b[1][1])).map(([a, b]) => face(p([[...a, 0], [...b, 0], [...b, hh], [...a, hh]]), fill, edge, 0.8) + `<path fill="none" stroke="${edge === LINE ? INK : edge}" stroke-width="${S(cap)}" stroke-linecap="round" d="${p([[...a, hh], [...b, hh]])}"/>`).join('')); };
  const I = L.illusions, rooms = (Q) => [0, 1, 2].map((i) => [Q[i], Q[i + 1]]);
  panels(L.maze.sides, CUT * 0.92, GLASS, BLUE, 1.7); for (const Q of [I.ames.room, I.tilt.room]) panels(rooms(Q), CUT * 0.92, LEFT, LINE, 2.2);
  { const C = I.clone, h = CUT * 0.92, m = (e) => face(p([[...e, 0], [...C.corner, 0], [...C.corner, h], [...e, h]]), GLASS, BLUE, 0.8) + `<path stroke="${BLUE}" stroke-width="${S(1.7)}" stroke-linecap="round" d="${p([[...e, h], [...C.corner, h]])}"/>`, top = [...arc(C.corner, C.r, 62, 118), C.corner]; add({ x: C.ends[0][0], y: C.corner[1], w: C.ends[1][0] - C.ends[0][0], d: C.ends[0][1] - C.corner[1], h }, () => { const [a, b] = [...C.ends].sort((q, v) => q[0] - v[0]); return m(a) + prism(top, 0.7, 0.06, fineTone) + m(b); }); }
  { const F = I.face; panels([[[F.mid[0] - F.half, F.mid[1]], [F.mid[0] + F.half, F.mid[1]]]], CUT, GLASS, BLUE, 1.4); }
  { const K = I.kaleido, [x, y] = K.at, hs = (K.s * Math.sqrt(3)) / 2; add({ x: x - 0.36, y: y - 0.08, w: 0.72, d: K.len + 0.16, h: 1.2 }, () => prism(Q4({ x: x - 0.36, y: y - 0.08, w: 0.72, d: K.len + 0.16 }), 0, 0.75, fineTone) + face(p([[x + K.s / 2, y, 0.75], [x + K.s / 2, y + K.len, 0.75], [x, y + K.len, 0.75 + hs], [x, y, 0.75 + hs]]), GLASS, BLUE, 0.9) + face(p([[x - K.s / 2, y, 0.75], [x + K.s / 2, y, 0.75], [x, y, 0.75 + hs]]), '#fff', BLUE, 0.9)); }
  { const G = I.platter, x = G.corner[0], y = G.corner[1] - G.side; add({ x, y, w: G.side, d: G.side, h: 0.8 }, () => prism(Q4({ x, y, w: G.side, d: G.side }), 0, 0.72, { left: GLASS, right: GLASS, edge: BLUE, w: 0.7 }) + prism(Q4({ x, y, w: G.side, d: G.side }), 0.72, 0.06, fineTone) + face(p(arc([x + G.side / 2, y + G.side / 2], G.r, 0, 345, 23).map((q) => [...q, 0.78])), '#fff', LINE, 0.7)); }
  { const B = I.beuchet.far, xs = B.map((v) => v[0]), ys = B.map((v) => v[1]); add({ x: Math.min(...xs), y: Math.min(...ys), w: 1.05, d: 1.2, h: 0.5 }, () => B.map((q) => `<path fill="none" stroke="${LINE}" stroke-width="${S(1)}" d="${p([[...q, 0], [...q, 0.36]])}"/>`).join('') + prism(B, 0.36, 0.1, fineTone)); } for (const q of I.beuchet.near) box({ x: q[0] - 0.05, y: q[1] - 0.05, w: 0.1, d: 0.1, h: 0.45 }, fineTone);

  // Infinity Tunnel: the drum cut at the same height as the walls, so its hoops and walkway show.
  const t = L.tunnel, ZC = 1.76, H1 = CUT * 0.92, y0_ = t.y0 + 0.06, y1_ = t.y1 - 0.06, lip = Math.asin((ZC - H1) / t.r) / rad, tangent = -Math.atan(1.2247) / rad + 0, ring = (y, r, a, b, n = 40) => [...Array(n + 1)].map((_, i) => { const q = (a + ((b - a) * i) / n) * rad; return [t.x + r * Math.cos(q), y, ZC + r * Math.sin(q)]; });
  const LO = -180 + lip, HI = -lip, hoop = (y, r, a, b, w, c) => `<path fill="none" stroke="${c}" stroke-width="${S(w)}" d="${p(ring(y, r, a, b))}"/>`, YS = [...Array(7)].map((_, i) => y0_ + 0.12 + ((y1_ - y0_ - 0.24) * i) / 6);
  add({ x: t.x - t.r, y: y0_, w: 2 * t.r, d: y1_ - y0_, h: H1 }, () => {
    let o = face(p([...ring(y0_, t.r, LO, HI), ...ring(y1_, t.r, LO, HI).reverse()]), '#f1f1f5', LINE, 0.9); for (const y of YS) for (const g of [-0.05, 0.05]) o += hoop(y + g, t.r, LO, HI, 0.7, FINE);
    o += prism(Q4({ x: t.x - t.walk, y: y0_, w: 2 * t.walk, d: y1_ - y0_ }), 0.24, 0.08, fineTone) + `<path fill="none" stroke="${FINE}" stroke-width="${S(0.6)}" d="${[...Array(11)].map((_, i) => p([[t.x - t.walk, t.y0 + 0.5 * (i + 1), 0.32], [t.x + t.walk, t.y0 + 0.5 * (i + 1), 0.32]])).join('')}"/>`;
    for (const e of [-1, 1]) { const x = t.x + e * t.walk; o += `<path fill="none" stroke="${LINE}" stroke-width="${S(0.8)}" d="${p([[x, y0_, H1], [x, y1_, H1]]) + [...Array(5)].map((_, i) => { const y = y0_ + ((y1_ - y0_) * i) / 4; return p([[x, y, 0.32], [x, y, H1]]); }).join('')}"/>`; }
    const a = -50; o += face(p([...ring(y0_, t.r, a, HI, 12), ...ring(y1_, t.r, a, HI, 12).reverse()]), RIGHT, LINE, 0.9); for (const y of YS) for (const g of [-0.05, 0.05]) o += `<path fill="none" stroke="${FINE}" stroke-width="${S(0.7)}" d="${p(ring(y + g, t.r, a, HI, 12))}"/>`;
    for (const q of [LO, HI]) { const x = t.x + t.r * Math.cos(q * rad); o += `<path fill="none" stroke="${INK}" stroke-width="${S(2.2)}" d="${p([[x, y0_, H1], [x, y1_, H1]])}"/>`; } return o; });
  for (const [y, z] of [[t.y0 - 0.5, 0.11], [t.y0 - 0.3, 0.21], [t.y1 + 0.3, 0.11], [t.y1 + 0.1, 0.21]]) box({ x: t.x - t.walk, y, w: 2 * t.walk, d: 0.2, h: z }, fineTone);

  // Jungle Safari: plants in two tiers, trunks, scenic animals raised from their plan outline.
  for (const [i, q] of J.plants.entries()) { const hh = q.r * 1.7, use = (z, m) => `<use href="#${id}-l${i % 3}" transform="${lay(q.at, z, q.a, (q.r * 10) / 10.6 * m)}" stroke-width="${((0.8 * k * 10.6) / (q.r * m * s)).toFixed(2)}"/>`; add({ x: q.at[0] - q.r * 0.8, y: q.at[1] - q.r * 0.8, w: q.r * 1.6, d: q.r * 1.6, h: hh }, () => `<g fill="#fff" stroke="#9b99a5">${use(hh * 0.3, 1) + use(hh * 0.75, 0.68)}</g>`); }
  for (const q of J.trunks) add({ x: q.at[0] - q.r, y: q.at[1] - q.r, w: 2 * q.r, d: 2 * q.r, h: CUT }, () => round(q.at, q.r, CUT, { w: 1 }) + [0.62, 0.25].map((m) => `<path fill="none" stroke="${LINE}" stroke-width="${S(0.7)}" d="${p([...Array(25)].map((_, i) => [q.at[0] + q.r * m * Math.cos(i * 15 * rad), q.at[1] + q.r * m * Math.sin(i * 15 * rad), CUT]))}"/>`).join(''));
  for (const q of J.scenes) { // a rounded body in thin slices: one outline round them all, then a plain fill, so it reads as a solid and not as a slab
    const A = FAUNA[q.form], r = Math.max(0.3, q.l * 0.3), w = (0.95 * 10 * k) / s, l = q.l * 10, hw = q.w * 10;
    if (!A) { add({ x: q.at[0] - r * 0.6, y: q.at[1] - r, w: r * 1.2, d: 2 * r, h: 0.14 }, () => [0, 0.04, 0.08].map((z) => `<g transform="${lay(q.at, z, q.turn * rad)}">${animalSvg(q, w, LINE, z ? '#fff' : LINE)}</g>`).join('')); continue; }
    const M = (z, sx = 1, sy = 1) => `transform="${lay(q.at, z, q.turn * rad)} scale(${sx.toFixed(2)} ${sy.toFixed(2)})"`, rise = A.top - A.under, body = outline(A.half, l, hw), core = A.half.filter(([x]) => x > -0.25 && x < 0.47), trunk = outline([[core[0][0] - 0.04, 0], ...core.filter((v) => v[1]), [core.at(-1)[0] + 0.03, 0]], l, hw), slices = [...Array(9)].map((_, i) => { const u = i / 8, m = Math.sqrt(1 - (2 * u - 1) ** 2 * 0.8); return { z: A.under + rise * u, u, m }; });
    const pose = (o) => slices.map((v) => `<path ${M(v.z, 0.86 + 0.14 * v.m, v.m)} ${o(v)} d="${v.u === 0.5 ? body : trunk}"/>`).join(''), feet = A.limbs.filter((v) => q.form !== 'dino' || v[3] > 0.5).flatMap(([ax, ay, bx, by, t]) => [-1, 1].map((e) => p([[ax * q.l, e * ay * q.w * 0.8, A.under + rise * 0.3], [bx * q.l, e * (ay * 0.7 + by * 0.3) * q.w, 0]].map(([x, y, z]) => { const c = Math.cos(q.turn * rad), n = Math.sin(q.turn * rad); return [q.at[0] + x * c - y * n, q.at[1] + x * n + y * c, z]; })))).join('');
    const legW = q.form === 'croc' ? 3 : q.form === 'ape' ? 6 : 4, tail = A.tail && `M${A.tail.map(([x, y]) => `${f(x * l)} ${f(y * hw * 2)}`).join('L')}`;
    add({ x: q.at[0] - r * 0.6, y: q.at[1] - r, w: r * 1.2, d: 2 * r, h: A.top }, () => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="${LINE}" stroke-width="${S(legW)}" d="${feet}"/><path stroke="${TINT}" stroke-width="${S(legW - 1.8)}" d="${feet}"/>${tail ? `<path ${M(A.under + rise * 0.6)} stroke="${LINE}" stroke-width="0.4" d="${tail}"/>` : ''}<g stroke="${LINE}" stroke-width="${(2 * w).toFixed(2)}">${pose(() => '')}</g></g>` + pose((v) => `fill="${v.u < 0.45 ? '#e6e5eb' : '#fff'}"`) + (A.head ? (([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(A.head[2] * q.l * s)}" fill="#fff" stroke="${LINE}" stroke-width="${S(0.95)}"/>`)(at(q.at[0] + A.head[0] * q.l * Math.cos(q.turn * rad), q.at[1] + A.head[0] * q.l * Math.sin(q.turn * rad), A.top + 0.05)) : ''));
  }

  // Reception, benches, support rooms.
  const R = L.reception, c = R.counter, [cx, cy, cw, cd] = [c[0][0], c[0][1], c[1][0] - c[0][0], c[2][1] - c[0][1]]; group({ x: cx, y: cy, w: cw, d: cd, h: 1.15 }, [[{ x: cx + 0.05, y: cy + 0.05, w: cw - 0.1, d: cd - 0.1, h: 0.92 }, fineTone], [{ x: cx, y: cy, w: cw, d: cd, z: 0.92, h: 0.08 }, fineTone], ...[...R.tills].reverse().map((y) => [{ x: cx + 0.24, y: y - 0.18, z: 1, w: 0.12, d: 0.36, h: 0.28 }, fineTone])]);
  box({ ...R.back, h: 1.05 }, fineTone); box({ ...R.divider, h: 0.85 }, fineTone); for (const x of R.gates) box({ x: x - 0.08, y: R.gateY - 0.45, w: 0.16, d: 0.9, h: 0.95 }, fineTone);
  for (const [a, b] of [...R.rails, ...L.queue]) add({ x: Math.min(a[0], b[0]) - 0.05, y: Math.min(a[1], b[1]) - 0.05, w: Math.abs(b[0] - a[0]) + 0.1, d: Math.abs(b[1] - a[1]) + 0.1, h: 0.9 }, () => { const at3 = [0, 1 / 3, 2 / 3, 1].map((q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]); return `<path fill="none" stroke="${LINE}" stroke-width="${S(1.1)}" d="${at3.map((q) => p([[...q, 0], [...q, 0.85]])).join('') + p([[...a, 0.8], [...b, 0.8]])}"/>`; });
  for (const b of L.benches) { const v = b.w > b.d; add({ ...b, h: 0.45 }, () => prism(Q4(b), 0, 0.42, fineTone) + `<path fill="none" stroke="${FINE}" stroke-width="${S(0.6)}" d="${[1, 2, 3, 4].map((i) => (v ? p([[b.x, b.y + (b.d * i) / 5, 0.42], [b.x + b.w, b.y + (b.d * i) / 5, 0.42]]) : p([[b.x + (b.w * i) / 5, b.y, 0.42], [b.x + (b.w * i) / 5, b.y + b.d, 0.42]]))).join('')}"/>`); }
  const F = L.fittings; box({ ...F.desk, h: 0.75 }, fineTone); box({ ...F.shelves, h: 1.1 }, fineTone); for (const [x, y] of F.pans) { box({ x: x - 0.2, y: y - 0.21, w: 0.2, d: 0.42, h: 0.8 }, fineTone); add({ x: x - 0.66, y: y - 0.17, w: 0.45, d: 0.34, h: 0.42 }, () => round([x - 0.42, y], 0.19, 0.42, fineTone)); }

  // The slab, the floor's own lines, then every solid from back to front.
  const T = L.T, B = L.LOBBY; let o = `<defs>${LEAVES.map((q, i) => `<g id="${id}-l${i}"><path d="${q.edge}"/><path d="${q.veins}"/></g>`).join('')}<g id="${id}-s">${seat}</g></defs>`;
  o += prism([[-T, -T], [L.W + T, -T], [L.W + T, L.H + T], [-T, L.H + T]], -0.3, 0.3, { ...cut, top: SHEET, w: 1.2 }) + `<path fill="none" stroke="${HAIR}" stroke-width="${S(0.9)}" d="${paving.map((q) => p(q.map((v) => [...v, 0]))).join('')}"/>`;
  o += `<path fill="none" stroke="${LINE}" stroke-width="${S(1.1)}" d="${p(side(J.half).map((q) => [...q, 0])) + p(side(-J.half).map((q) => [...q, 0]))}"/>`;
  let cycles = 0; for (const i of depthSort(items, (q) => q.b, { onCycle: () => cycles++ })) o += i.draw(); if (cycles) console.log('axonometric: paint cycles', cycles);
  return o;
}

// ── Files ──────────────────────────────────────────────────────────────────
const TITLE = 'Amusement venue: spatial planning study', DESC = 'An illustrative floor plan and axonometric of one indoor hall, not a real site and not to scale. A central concourse leads from the entrance to a motion theatre, support rooms, a haunted house, a mirror maze, an infinity tunnel, a jungle safari and a gallery of seven illusions.';
const svg = (w, h, body, sheet = true) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" font-family="'Instrument Sans Variable','Instrument Sans',Arial,sans-serif"><title>${TITLE}</title><desc>${DESC}</desc>${sheet ? `<path fill="${SHEET}" d="M0 0h${w}v${h}H0z"/>` : ''}${body}</svg>`;
const planBox = (x, y, width, id) => { const u = width / (L.W + 2 * L.T + 1.8); return { body: plan(x + (L.T + 0.9) * u, y + L.T * u, u, id), height: (L.H + 2 * L.T) * u }; };
function both() {
  const w = 1400, m = 64, a = planBox(m, m, w - 2 * m, 'va'), aw = 1010, y = m + a.height + 54, h = Math.round(y + axoSize(aw).height + m);
  const t = (s, dy, o = '') => `<text x="${m + 34}" y="${h - m - dy}" font-size="23" letter-spacing=".05em"${o}>${s}</text>`;
  return svg(w, h, a.body + axo(w - m - aw - 8, y, aw, 'vb') + `<g fill="${INK}">${t('AMUSEMENT VENUE', 62, ' font-weight="600"') + t('SPATIAL PLANNING STUDY', 32) + t('MF-SP-01', 0, ` fill="#8b8995"`)}</g>`);
}
const alone = { plan: () => { const w = 1400, m = 50, b = planBox(m, m, w - 2 * m, 'vp'); return svg(w, Math.round(b.height + 2 * m), b.body); }, axonometric: () => { const w = 1400, m = 50; return svg(w, Math.round(axoSize(w - 2 * m).height + 2 * m), axo(m, m, w - 2 * m, 'vx')); } };
const out = process.argv[2] ?? '.tmp/venue-study'; mkdirSync(out, { recursive: true });
for (const [n, s] of [['venue-study', both()], ['venue-study-plan', alone.plan()], ['venue-study-axonometric', alone.axonometric()]]) { writeFileSync(`${out}/${n}.svg`, s); console.log(n, (s.length / 1024).toFixed(0) + ' KB'); }
