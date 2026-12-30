/** Views of the Haunted House. Positions are metres in the model's own axes: x right, y towards the back, z up. */
const at = (x, y, z) => [x, z, -y];
/** a camera given by where it stands, what it looks at and its lens (36 mm wide picture, 8:5) */
const from = (eye, to, lens) => { const e = at(...eye), t = at(...to), d = e.map((v, i) => v - t[i]), dist = Math.hypot(...d), r = (v, n = 1000) => Math.round(v * n) / n; return { yaw: r(Math.atan2(d[0], d[2]) * 180 / Math.PI), pitch: r(Math.asin(d[1] / dist) * 180 / Math.PI), dist: r(dist), target: t, fov: r(2 * Math.atan(11.25 / lens) * 180 / Math.PI) }; };
export const HOME = { yaw: 26, pitch: 43, dist: 26, target: at(4.62, 2.95, .55), fov: 25.6 };
export const LIMITS = { minDist: .75, maxDist: 32, minPitch: -8, maxPitch: 88 };
/** The approved camera of every scene. */
export const APPROVED = { '1_whole': from([13.09, -14.24, 18.23], [4.75, 2.85, .5], 52), '12_opposite': from([-6.37, -11.38, 19.2], [4.75, 2.85, .5], 52), '3_facade': from([4.8, -8.6, 1.65], [4.8, 0, 1.75], 27), '4_threshold': from([1.5, -.9, 1.6], [1.3, 2, 1.62], 24), '5_ward': from([3.35, 4.75, 1.65], [1.35, 6.95, .85], 19), '6_corner': from([6.3, 5.3, 1.6], [8.2, 6.8, 1.15], 16), '7_coffinswing': from([6.85, 2.3, 1.6], [4.6, 3.6, 1], 19), '8_chair': from([7.6, 4.35, 1.6], [8.75, 2.95, .95], 22), '9_bound': from([6.95, .12, 1.6], [7.68, 1.6, 1.2], 18), '10_barrelview': from([1.35, 2.15, 1.6], [1.2, 4.6, 1.05], 19), '11_winged': from([4, 5, 1.6], [5.5, 6.9, 1.15], 20), '13_lantern': from([4.35, -1, 1.55], [4.68, 1.62, 1.1], 34), '14_exitghost': from([7.98, .42, 1.55], [9.1, 1.45, 1.12], 26), '15_crawler': from([2.05, 4.72, .95], [1.45, 5.75, .42], 26) };
const C = APPROVED;
/** The views a visitor can choose. scene: one stop on the route, in walking order, explained by a note. */
export const VIEWS = [
  { n: 'Whole attraction', v: HOME, t: 'The whole walkthrough at once, from the entrance to the exit.' },
  { n: 'From above', v: { yaw: 0, pitch: 84, dist: 24, target: at(4.8, 3.5, 0), fov: 25.6 }, t: 'The route winds from room to room, with a scene at every turn.' },
  { n: 'Entrance', v: C['3_facade'], t: 'A painted night scene and raised red letters face the queue. The way in and the way out share the same front.' },
  { n: 'Lantern ghost', scene: true, v: C['13_lantern'], t: 'A hooded figure holds out a flickering lantern just inside the entrance.' },
  { n: 'Threshold', scene: true, v: C['4_threshold'], t: 'Two giant hands grip red lanterns beside a stained drape, under a skull sign.' },
  { n: 'Barrel', scene: true, v: C['10_barrelview'], t: 'A figure looks out of a barrel, turning its head as the lid lifts and drops.' },
  { n: 'Ward', scene: true, v: C['5_ward'], t: 'Two old hospital beds, one covered figure, one that has risen, and something on the floor between them.' },
  { n: 'Crawler', scene: true, v: C['15_crawler'], t: 'A gaunt creature crawls out from between the beds and turns its head towards the route.' },
  { n: 'Winged figure', scene: true, v: C['11_winged'], t: 'A figure with painted wings stretches out both arms beside a seated skeleton.' },
  { n: 'Painted coffin', scene: true, v: C['6_corner'], t: 'A figure stands in a painted coffin, a skeleton waits in the corner and another figure leans out between the doors.' },
  { n: 'Chair', scene: true, v: C['8_chair'], t: 'A figure sits with its face behind its hair, between two bare bulbs.' },
  { n: 'Swing', scene: true, v: C['7_coffinswing'], t: 'A pale figure sways on a leaf-wrapped swing beside an open coffin.' },
  { n: 'Bound figures', scene: true, v: C['9_bound'], t: 'Wrapped shapes hang in the last corridor, close to the way through.' },
  { n: 'Exit ghost', scene: true, v: C['14_exitghost'], t: 'A long-haired ghost holds out its arms right beside the exit.' },
];
