/**
 * Amusement venue, spatial planning study: the one layout both views are drawn from.
 *
 * ILLUSTRATIVE. The hall, its size, its rooms and their positions are design decisions, not a site or a project.
 * What is taken from the approved material is the form of each attraction, at the relative size of its approved
 * 3D model (those models are themselves estimates, so no figure here is a dimension and none is ever printed):
 *   motion theatre   two blocks, four rows of four, central aisle, side stairs, front rails, screen (installation v002)
 *   haunted house    walls, openings, scenes and visitor rooms of the approved walkthrough model (layout v001/v002)
 *   jungle safari    room, path and scene positions of the approved model (layout v001–v003), turned a quarter
 *   mirror maze      the approved ten triangular cells and their openings (src/scripts/mirror-maze/room.js), turned a quarter
 *   infinity tunnel  drum, end walls and walkway proportions of the approved model
 *   illusions        the arrangements in src/scripts/illusions/*-geometry.js
 * Model units, x to the right, y up the sheet; the entrance front is y = 0.
 */
import * as Maze from '../../../src/scripts/mirror-maze/room.js';
import { ROOM as TILT, STRIPS } from '../../../src/scripts/illusions/tilt-geometry.js';
import { BOX, FAR, real } from '../../../src/scripts/illusions/ames-geometry.js';
import { HALF_ANGLE, LONG, TABLE, TUBES } from '../../../src/scripts/illusions/clone-geometry.js';
import { NEAR, FAR_SEAT } from '../../../src/scripts/illusions/beuchet-geometry.js';

export const W = 33.6, H = 24, T = 0.36, P = 0.16, S0 = 9.5, S1 = 14.5; // hall, outer wall, partition, concourse edges
export const BAYS = 5, COL = 0.42;

export const walls = []; // { x, y, w, d, kind } boxes; kind: outer | part | set
const box = (kind, x0, y0, x1, y1) => walls.push({ kind, x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), d: Math.abs(y1 - y0) });
/** A wall along x or y, centred on `at`, with openings [from, to]. */
function run(kind, axis, at, from, to, gaps = [], t = P) {
  let e = from;
  for (const [a, b] of [...gaps].sort((p, q) => p[0] - q[0]).concat([[to, to]])) {
    if (a - e > 0.1) axis === 'x' ? box(kind, e, at - t / 2, a, at + t / 2) : box(kind, at - t / 2, e, at + t / 2, a);
    e = b;
  }
}
// ── Building ───────────────────────────────────────────────────────────────
export const LOBBY = { x0: 16.2, x1: 23.4, y: 1.4 };
export const DOORS_IN = [17.3, 19.1], DOORS_OUT = [20.5, 22.3];
run('outer', 'x', H + T / 2, -T, W + T, [], T);
run('outer', 'y', -T / 2, -T, H, [[11.1, 12.9]], T);
run('outer', 'y', W + T / 2, -T, H, [[11.1, 12.9]], T);
run('outer', 'x', -T / 2, 0, LOBBY.x0, [], T);
run('outer', 'x', -T / 2, LOBBY.x1, W, [], T);
run('outer', 'y', LOBBY.x0 - T / 2, 0, LOBBY.y, [], T);
run('outer', 'y', LOBBY.x1 + T / 2, 0, LOBBY.y, [], T);
export const glazing = [[LOBBY.x0, DOORS_IN[0]], [DOORS_IN[1], DOORS_OUT[0]], [DOORS_OUT[1], LOBBY.x1]];
// ── Partitions ─────────────────────────────────────────────────────────────
const GX = 13.44, JX = 25.12, TX = 9.9, SX = 13.5, MX = 23.45, DX = 29.3;
export const X = { GX, JX, TX, SX, MX, DX };
run('part', 'x', S0, 0, GX + P / 2, [[1, 2.8], [11.1, 12.9]]);
run('part', 'x', S0, JX - P / 2, W, [[31.25, 32.55]]);
run('part', 'y', GX, 0, S0 - P / 2);
run('part', 'y', JX, 0, S0 - P / 2, [[0.45, 1.6]]);
run('part', 'x', S1, 0, SX + P / 2, [[1.2, 2.2], [7.9, 8.9], [10.15, 11.05]]);
run('part', 'x', S1, MX - P / 2, W, [[24.6, 26.2], [30.75, 32.05]]);
for (const x of [TX, SX, MX]) run('part', 'y', x, S1 + P / 2, H);
run('part', 'y', DX, S1 + P / 2, 21.3);
// Support rooms: a corridor and three rooms.
run('part', 'y', 11.25, S1 + P / 2, H, [[15.2, 16.05], [18.5, 19.35], [21.8, 22.65]], 0.12);
for (const y of [17.75, 21.05]) run('part', 'x', y, 11.31, SX - P / 2, [], 0.12);
export const support = { x0: TX + P / 2, x1: SX - P / 2, y0: S1 + P / 2, y1: H };
// Illusion gallery: open-fronted bays either side of one aisle.
export const AISLE = [4.45, 6.1];
for (const x of [3.42, 6.62, 10.22]) run('part', 'y', x, 0, AISLE[0], [], 0.1);
for (const x of [3.1, 7.16, 9.06, 10.98]) run('part', 'y', x, AISLE[1], S0 - P / 2, [], 0.1);

export const columns = [];
for (let i = 1; i < BAYS; i++) for (const y of [S0, S1]) columns.push([(W / BAYS) * i, y]);

/** Single doors: hinge, the way the opening runs from the hinge, the way the leaf stands open. */
export const doors = [
  { at: [1.2, S1], along: [1, 0], open: [0, 1], w: 1 }, { at: [8.9, S1], along: [-1, 0], open: [0, -1], w: 1 },
  { at: [10.15, S1], along: [1, 0], open: [0, 1], w: 0.9 },
  { at: [11.25, 15.2], along: [0, 1], open: [1, 0], w: 0.85 }, { at: [11.25, 18.5], along: [0, 1], open: [1, 0], w: 0.85 }, { at: [11.25, 21.8], along: [0, 1], open: [1, 0], w: 0.85 },
];
/** Pairs of doors: middle, half width, direction of the wall, the way they open. */
export const pairs = [
  { mid: [18.2, LOBBY.y], half: 0.9, along: [1, 0], open: [0, 1] }, { mid: [21.4, LOBBY.y], half: 0.9, along: [1, 0], open: [0, -1] },
  { mid: [-T / 2, 12], half: 0.9, along: [0, 1], open: [-1, 0] }, { mid: [W + T / 2, 12], half: 0.9, along: [0, 1], open: [1, 0] },
];

// ── 2 Motion theatre ───────────────────────────────────────────────────────
const PITCH = 0.62, CC = 0.95, TIER = 1.08, tcx = TX / 2 - 0.04;
export const theatre = (() => {
  const rail = 20.25, y0 = rail - 0.8, half = 3.44, inner = CC / 2 - PITCH / 2, outer = CC / 2 + 3.5 * PITCH;
  const seats = [], tiers = [];
  for (let r = 0; r < 4; r++) {
    const y = y0 - r * TIER;
    tiers.push({ x0: tcx - half, x1: tcx + half, y1: y + 0.66, y0: r === 3 ? y - 0.55 : y + 0.66 - TIER, h: 0.15 + 0.28 * r });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) seats.push({ x: tcx + s * (CC / 2 + i * PITCH), y, z: 0.15 + 0.28 * r });
  }
  return { cx: tcx, half, inner, outer, seats, tiers, rail, screen: { x0: tcx - 2.7, x1: tcx + 2.7, y: 23.55 } };
})();

// ── 3 Haunted house ────────────────────────────────────────────────────────
const smooth = (Q, n = 10) => {
  const out = [];
  for (let i = 0; i < Q.length - 1; i++) {
    const a = Q[Math.max(i - 1, 0)], b = Q[i], c = Q[i + 1], d = Q[Math.min(i + 2, Q.length - 1)];
    for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  }
  return [...out, Q.at(-1)];
};
const HX = 13.72, HY = 16.2, hh = ([x, y]) => [x + HX, y + HY];
export const haunted = (() => {
  const w = 9.6, d = 7.6, t = 0.1;
  for (const [ax, c, a, b, gaps] of [
    ['x', 0, 0, 5.2, [[4.2, 5.05]]], ['x', 0, 5.2, w, [[8.5, 9.35]]], ['x', d, 0, w, []], ['y', 0, 0, d, []], ['y', w, 0, d, []],
    ['x', 2, 0, 5.2, [[0.8, 1.8]]], ['x', 2, 5.2, w, [[5.55, 6.4]]], ['y', 5.2, 0, 2, []], ['x', 4.6, 0, w, [[1.7, 2.55], [7.65, 8.5]]],
    ['y', 2.6, 2, 4.6, []], ['y', 4.6, 2, 4.6, [[2.35, 4.25]]], ['y', 7, 2, 4.6, [[2.5, 3.35]]], ['y', 3.9, 4.6, d, [[4.68, 5.53]]], ['y', 6.2, 4.6, d, [[4.68, 5.53]]],
  ]) { const [o, q] = ax === 'x' ? [HX, HY] : [HY, HX]; run('set', ax, c + q, a + o, b + o, gaps.map(([m, n]) => [m + o, n + o]), t); }
  return {
    x0: HX, y0: HY, x1: HX + w, y1: HY + d,    beds: [[0.42, 5.72], [1.84, 5.72]].map(hh), bed: [0.84, 1.75], barrel: { at: hh([0.5, 4.08]), r: 0.29 },
    winged: hh([5.35, 6.95]), upright: hh([7.1, 7.18]), chair: hh([9.05, 2.6]), lamps: [[9.12, 2.2], [9.12, 3]].map(hh), swing: hh([3.55, 3.3]), hanging: [[7.35, 1.66], [7.98, 1.66]].map(hh),
    coffin: [[4.95, 3.83], [5.45, 3.7], [6.78, 3.86], [6.78, 4.24], [5.45, 4.4], [4.95, 4.27]].map(hh), leaves: [[[8.72, 6.52], [8.24, 6.24]], [[8.72, 5.36], [8.24, 5.62]], [[8.72, 6.52], [9.55, 6.52]], [[8.72, 5.36], [9.55, 5.36]]].map((l) => l.map(hh)),
  };
})();

// ── 4 Mirror maze: ten triangular cells ────────────────────────────────────
const mz = ([x, y]) => [-y + 25.95, x + 19.35];
export const maze = (() => {
  const cells = Maze.plan(), at = (n) => cells.find((c) => c.name === n), open = (n, k) => (at(n).mirror &= ~(1 << k));
  open('a1', 1); open('a4', 0); // the way in and the way out
  const sides = [], seen = new Set();
  for (const q of cells) for (let k = 0; k < 3; k++) {
    const s = q.f ? -1 : 1, m = [q.x + s * Maze.N[k][0] * Maze.IN, q.y + s * Maze.N[k][1] * Maze.IN], key = m.map((v) => v.toFixed(2)).join();
    if (seen.has(key)) continue; seen.add(key);
    const t = Maze.T[k], pt = (u) => mz([m[0] + t[0] * u, m[1] + t[1] * u]), h = Maze.S / 2;
    if (q.mirror >> k & 1) sides.push([pt(-h), pt(h)]); else sides.push([pt(-h), pt(-Maze.W)], [pt(Maze.W), pt(h)]);
  }
  const mid = (a, b) => [(at(a).x + at(b).x) / 2, (at(a).y + at(b).y) / 2];
  const way = [mid('a1', 'a2'), mid('a2', 'a3'), mid('a3', 'b3'), mid('b3', 'b4'), mid('b4', 'b5'), mid('b5', 'a5'), mid('a5', 'a4')].map(mz);
  const s = (n, k) => { const q = at(n), g = q.f ? -1 : 1; return mz([q.x + g * Maze.N[k][0] * Maze.IN, q.y + g * Maze.N[k][1] * Maze.IN]); };
  return { sides, cells: cells.map((q) => Maze.V.map((v) => mz(Maze.out(q, v)))), way, entry: s('a1', 1), exit: s('a4', 0) };
})();

// ── 5 Infinity tunnel ──────────────────────────────────────────────────────
export const tunnel = { x: 31.4, r: 1.74, y0: 15.35, y1: 21.35, walk: 0.41, door: 0.39, wall: 1.95 };
for (const y of [tunnel.y0, tunnel.y1]) run('set', 'x', y, tunnel.x - tunnel.wall, tunnel.x + tunnel.wall, [[tunnel.x - tunnel.door, tunnel.x + tunnel.door]], 0.12);

// ── 6 Jungle safari ────────────────────────────────────────────────────────
const JC = [29.35, 4.72], jg = ([x, y]) => [-y + JC[0], x + JC[1]];
export const jungle = (() => {
  const route = [[4.86, -2.55], [4.2, -2.55], [1.8, -2.45], [-0.9, -2.55], [-2.75, -2.15], [-3.3, -1.15], [-2.55, -0.2], [-0.6, 0.05], [1.4, -0.05], [2.75, 0.45], [3, 1.45], [2.1, 2.15], [0.2, 2.15], [-1.8, 2.2], [-3.3, 2.75], [-3.75, 3.7], [-3.75, 4.35]];
  const path = smooth(route, 8).map(jg), away = (p) => Math.min(...path.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])));
  // [x, y, heading in degrees, length, half width, form]: each scenic animal, seen from above, at the model's positions.
  const scenes = [[1.95, -1.1, 182, 1.7, 0.36, 'tiger'], [-1.4, -3.6, 4, 2.3, 0.36, 'croc'], [-2.75, 1.02, -14, 0.8, 0.3, 'cobra'], [-0.95, 1.02, 4, 1.5, 0.28, 'python'], [0.75, 1.02, 172, 1.2, 0.3, 'dino'], [4.02, 0.6, -84, 1.7, 0.36, 'dino'], [0.35, 3.42, 6, 1.8, 0.38, 'dino'], [-1.95, 3.42, -4, 0.95, 0.42, 'ape']]
    .map(([x, y, a, l, w, form]) => ({ at: jg([x, y]), turn: a + 90, l, w, form }));
  const trunks = [[3.55, -1.15, 0.3], [-0.62, 3.62, 0.28], [2.65, 3.62, 0.22], [2.05, 1.18, 0.2], [-4.1, 1.1, 0.24]].map(([x, y, r]) => ({ at: jg([x, y]), r }));
  // Planting fills what the path leaves free. A fixed seed, so every run draws the same sheet.
  let q = 7; const rnd = () => ((q = (q * 16807) % 2147483647) - 1) / 2147483646, plants = [];
  for (let i = 0; i < 9000 && plants.length < 175; i++) {
    const p = [25.3 + rnd() * 8.1, 0.12 + rnd() * 9.2], r = 0.17 + rnd() ** 1.6 * 0.36;
    if (away(p) < 0.62 + r || p[0] - r < 25.22 || p[0] + r > W - 0.02 || p[1] - r < 0.02 || p[1] + r > S0 - 0.1) continue;
    if (scenes.some((s) => { const c = Math.cos((s.turn * Math.PI) / 180), n = Math.sin((s.turn * Math.PI) / 180), dx = p[0] - s.at[0], dy = p[1] - s.at[1]; const u = Math.abs(dx * c + dy * n), v = Math.abs(-dx * n + dy * c); return u < s.l / 2 + r * 0.8 && v < s.w + r * 0.8; })) continue;
    if (trunks.some((t) => Math.hypot(p[0] - t.at[0], p[1] - t.at[1]) < t.r + r * 0.7) || plants.some((o) => Math.hypot(p[0] - o.at[0], p[1] - o.at[1]) < (r + o.r) * 0.84)) continue;
    plants.push({ at: p, r, a: rnd() * 6.28 });
  }
  return { path, half: 0.575, scenes, trunks, plants, x0: JX + P / 2, x1: W, y0: 0, y1: S0 - P / 2 };
})();

// ── 7 Illusion gallery ─────────────────────────────────────────────────────
export const illusions = (() => {
  const amesAt = [1.68, 5.02], a = ([x, y]) => [amesAt[0] - x, amesAt[1] - y];
  const corner = (x, y) => a(real([x, y, 0]));
  const bAt = [5.0, 4.25], b = ([x, y]) => [bAt[0] - x, bAt[1] - y];
  const tAt = [5.13, 6.78], t = ([x, y]) => [tAt[0] + x, tAt[1] + y];
  const c = [8.42, 0.42], ca = HALF_ANGLE;
  return {
    ames: { room: [corner(BOX.left, BOX.front), corner(BOX.left, BOX.back), corner(BOX.right, BOX.back), corner(BOX.right, BOX.front)], over: [-0.4, 0.457].map((x) => [corner(x, BOX.front), corner(x, BOX.back)]) }, // light strips in the ceiling
    beuchet: { near: NEAR.map(b), far: FAR_SEAT.map(b) },
    tilt: { room: [[TILT.left, TILT.front], [TILT.left, TILT.wall], [TILT.right, TILT.wall], [TILT.right, TILT.front]].map(t), over: STRIPS.x.map((x) => [t([x, STRIPS.from]), t([x, STRIPS.to])]), joints: [-1.8337 + 0, -0.5937, 0.6463].slice(1).map((x) => t([x, TILT.wall])) },
    clone: { corner: c, ends: [-1, 1].map((s) => [c[0] + s * Math.sin(ca) * LONG, c[1] + Math.cos(ca) * LONG]), r: TABLE.r, over: TUBES.map((q) => [[c[0] - q.half, c[1] - q.y], [c[0] + q.half, c[1] - q.y]]) },
    face: { mid: [8.11, 7.75], half: 0.55, stand: 0.45 },
    kaleido: { at: [11.85, 2.3], s: 0.41, len: 0.95 },
    platter: { corner: [9.11, S0 - P / 2], side: 0.81, r: 0.19 },
  };
})();

// ── 1 Reception and concourse ──────────────────────────────────────────────
export const reception = {
  counter: [[14.75, 2.7], [15.55, 2.7], [15.55, 7.3], [14.75, 7.3]], back: { x: GX + P / 2, y: 2.7, w: 0.5, d: 4.6 }, tills: [3.6, 5, 6.4],
  rails: [[[16.5, 3.1], [16.5, 6.9]], [[17.45, 2.7], [17.45, 6.3]], [[18.4, 3.1], [18.4, 6.9]]],
  gates: [14.3, 15.3, 16.3, 17.3, 18.3, 19.3], gateY: 8.35,
  divider: { x: 20.0, y: 2.6, w: 0.32, d: 5.6 },
};
export const benches = [[4.2, 11.75, 2.2, 0.5], [9.2, 11.75, 2.2, 0.5], [14.2, 11.75, 2.2, 0.5], [19.2, 11.75, 2.2, 0.5], [24.2, 11.75, 2.2, 0.5], [JX - 0.62, 3.2, 0.46, 2.1], [JX - 0.62, 6, 0.46, 2.1]].map(([x, y, w, d]) => ({ x, y, w, d }));
/** Support rooms: a store with a desk and shelving, and two washrooms. */
export const fittings = { desk: { x: 11.4, y: 23.4, w: 1.95, d: 0.52 }, shelves: { x: 12.9, y: 21.2, w: 0.45, d: 2.1 }, pans: [[13.42, 16.15], [13.42, 17.1], [13.42, 19.3], [13.42, 20.25]] };
export const queue = [[[14.5, 14.9], [17.6, 14.9]], [[14.5, 15.6], [17.6, 15.6]]]; // before the haunted house
