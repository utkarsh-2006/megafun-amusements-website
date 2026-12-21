/**
 * Haunted House — how a walkthrough is choreographed (class: concept), plan-oblique.
 * From the product record only: "Guests follow a route through themed horror scenes; sensors
 * detect them and trigger lighting, sound and figure effects along the way." The rooms, their
 * number, shapes and the sensor positions are illustrative: this is not a Mega Fun layout, and no
 * scene, size, capacity or control system is shown (Q-HH1–3 are open). Not to scale.
 *
 * Plan-oblique: the plan keeps its true shape (rotated 30°) and walls rise vertically, cut low,
 * so the route stays readable.
 *
 *   node scripts/artwork/haunted-route.mjs
 */
import { pen, doc, anchors, saveDrawing, f } from './line.mjs';

// Frame from the geometry: the 100 × 64 plan plus the route stubs outside it, walls H high.
const PHI = (30 * Math.PI) / 180, H = 6, VB = [0, 0, 1200, 860], PAD = 90;
const raw = (x, y, z = 0) => [x * Math.cos(PHI) - y * Math.sin(PHI), x * Math.sin(PHI) + y * Math.cos(PHI) - z];
const ext = [[0, 0, 0], [100, 0, 0], [100, 64, 0], [0, 64, 0], [0, 0, H], [100, 0, H], [10, 72, 0], [34, 72, 0]].map((q) => raw(...q));
const [mnx, mxx, mny, mxy] = [Math.min(...ext.map((q) => q[0])), Math.max(...ext.map((q) => q[0])), Math.min(...ext.map((q) => q[1])), Math.max(...ext.map((q) => q[1]))];
const S = Math.min((VB[2] - 2 * PAD) / (mxx - mnx), (VB[3] - 2 * PAD) / (mxy - mny));
const O = [(VB[2] - S * (mxx - mnx)) / 2 - S * mnx, (VB[3] - S * (mxy - mny)) / 2 - S * mny];
const pr = (x, y, z = 0) => { const q = raw(x, y, z); return [O[0] + S * q[0], O[1] + S * q[1]]; };

// Walls as plan segments [x1, y1, x2, y2]; openings are gaps between segments.
const WALLS = [
  // outer walls
  [0, 0, 100, 0], [100, 0, 100, 64], [0, 64, 6, 64], [14, 64, 30, 64], [38, 64, 100, 64], [0, 0, 0, 64],
  // foyer | room A
  [0, 40, 8, 40], [14, 40, 22, 40],
  // A | B, B | C, C | D
  [22, 0, 22, 10], [22, 16, 22, 64], [50, 0, 50, 18], [50, 24, 50, 30], [78, 0, 78, 6], [78, 12, 78, 40],
  // B, C above F, E
  [22, 30, 56, 30], [56, 30, 78, 30],
  // D | E
  [78, 40, 86, 40], [92, 40, 100, 40],
  // E | F
  [56, 30, 56, 50], [56, 56, 56, 64],
];
const ROUTE = [[10, 72], [10, 52], [11, 40], [11, 22], [22, 13], [36, 15], [50, 21], [64, 15], [78, 9], [89, 22], [89, 40], [78, 52], [56, 53], [39, 47], [34, 64], [34, 72]];
const SENSORS = [[6, 26], [36, 6], [66, 24], [94, 20], [70, 58], [44, 40]];

function draw(scheme) {
  const p = pen(scheme, 'blue');
  let g = '';
  g += p.poly([pr(0, 0), pr(100, 0), pr(100, 64), pr(0, 64)], { fill: 'cut', stroke: false });
  // The route on the floor (accent), with direction arrows and the entrance dot.
  const rp = ROUTE.map(([x, y]) => pr(x, y));
  g += p.open(rp, { accent: true, dash: '9 6' });
  g += p.dot(rp[0], 5.5, { accent: true }) + p.arrow(rp.at(-2), rp.at(-1), { accent: true }, 14);
  for (const i of [3, 7, 11]) g += p.arrow(rp[i - 1], [(rp[i - 1][0] + rp[i][0]) / 2, (rp[i - 1][1] + rp[i][1]) / 2], { accent: true }, 11);
  // Sensor points: where a passing guest triggers a scene's effects.
  for (const [x, y] of SENSORS) g += p.circle(pr(x, y), 10, { accent: true, w: 'fine', fill: 'accent', fop: 0.12 }) + p.dot(pr(x, y), 3, { accent: true });
  // Walls, back to front: visible side faces (tinted), then the cut top.
  const T = 0.7;
  const blocks = WALLS.map(([x1, y1, x2, y2]) => {
    const horiz = y1 === y2;
    const [ax, bx] = [Math.min(x1, x2), Math.max(x1, x2)], [ay, by] = [Math.min(y1, y2), Math.max(y1, y2)];
    const fp = horiz ? [[ax, ay - T], [bx, ay - T], [bx, ay + T], [ax, ay + T]] : [[ax - T, ay], [ax + T, ay], [ax + T, by], [ax - T, by]];
    return { fp, key: Math.max(...fp.map(([x, y]) => pr(x, y)[1])) };
  });
  for (const { fp } of blocks.sort((a, b) => a.key - b.key)) {
    const [a, b, c, d] = fp; // a: min-min, b: max x, c: max-max, d: max y
    // Faces toward the viewer: +y (front) and +x (right); both visible at 30°.
    g += p.poly([pr(...d), pr(...c), pr(...c, H), pr(...d, H)], { fill: 0.1, w: 'fine', tone: 'detail' });
    g += p.poly([pr(...b), pr(...c), pr(...c, H), pr(...b, H)], { fill: 0.16, w: 'fine', tone: 'detail' });
    g += p.poly(fp.map(([x, y]) => pr(x, y, H)), { fill: 'surface', w: 'detail', tone: 'outline' });
  }
  // Callouts: 1 entrance, 2 a sensor point, 3 exit.
  const s2 = pr(...SENSORS[2], H + 3);
  const c = { 1: [rp[0][0] - 60, rp[0][1] + 20], 2: [s2[0] + 40, s2[1] - 60], 3: [rp.at(-1)[0] + 60, rp.at(-1)[1] + 20] };
  g += p.leader(rp[0], [rp[0][0] - 44, rp[0][1]]);
  g += p.leader(rp.at(-1), [rp.at(-1)[0] + 44, rp.at(-1)[1]]);
  const vb = VB;
  return { vb, body: g, callouts: c };
}

for (const scheme of ['light', 'dark']) {
  const { vb, body, callouts } = draw(scheme);
  saveDrawing(scheme === 'dark' ? 'haunted-route-dark' : 'haunted-route', doc(vb, body, { scheme, basis: 'concept' }), scheme === 'light' ? { callouts: anchors(vb, callouts) } : {});
}
void f;
