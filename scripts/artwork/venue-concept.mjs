/**
 * Venue planning concept — CONCEPTUAL ILLUSTRATION (class: concept). A cut-away architectural
 * axonometric of one indoor entertainment hall, set out the way a planning team would: outer walls
 * cut low at the front, a structural grid on the floor, attraction zones walled off, and one
 * visitor route (the accent) from the entrance through the concourse to every zone.
 *
 * Zones and what each is drawn from (outer forms only):
 *   entrance and ticketing  generic counter, queue rails and benches (no operator detail)
 *   motion theatre          the approved seating plan: two seat blocks either side of a central
 *                           stair on stepped tiers, facing a screen (theatre-sheet, photographs)
 *   walkthrough attraction  the approved indicative walkthrough: themed rooms joined by doorways,
 *                           one route from entrance to exit (haunted-route); props are plain blocks
 *   mirror maze             a typical panel grid (mirror-maze principle drawing)
 *   VR area                 egg capsule pairs on plinths (9D VR Egg photographs)
 *   illusion rooms          an Ames-room floor outline, a tilt room and a hexagonal mirror room
 *                           (principle drawings)
 * Not drawn: dimensions, structure sizes, services, sensors, motion bases or any equipment the
 * company has not confirmed. Not a real project, layout or scale.
 *
 *   node scripts/artwork/venue-concept.mjs   (venue-concept: Home; venue-concept-zoned: Turnkey)
 */
import { createIso, depthSort, fit, painter, roles, composer, cylinderBox, TOKENS, ACCENT } from './common.mjs';
import { saveDrawing, nonScaling, anchors } from './line.mjs';

const W = 300, D = 212, HW = 16, WT = 2, PH = 11, PT = 1.2;

function draw(scheme, scope, { zoned = false } = {}) {
  const paint = painter({ roles: roles({ ...TOKENS[scheme], accent: scheme === 'dark' ? '#c79bff' : ACCENT.violet }), mode: 'flat', scope });
  const frame = fit([{ x: 0, y: 0, z: -1.5, w: W, d: D, h: HW + 1.5 }], { width: 1500, height: 1040, pad: 30 });
  const k = createIso({ scale: frame.scale, origin: frame.origin, precision: 1 });
  const c = composer({ k, paint });
  const items = [];
  const add = (box, fn) => items.push(c.item(box, fn));
  const solid = (b) => add(b, () => c.solid(k.slab(b)));
  const P = (pts, z = 0) => `M${pts.map(([x, y]) => k.iso(x, y, z).map((n) => n.toFixed(1)).join(' ')).join('L')}`;

  /** A wall run along x (at y) or along y (at x), with door gaps [from, to] in run coordinates. */
  const wall = (axis, at, from, to, h, t, gaps = []) => {
    const cuts = [from, ...gaps.flat(), to];
    for (let i = 0; i < cuts.length; i += 2) {
      const a = cuts[i], b = cuts[i + 1];
      if (b - a < 0.5) continue;
      solid(axis === 'x' ? { x: a, y: at - t / 2, z: 0, w: b - a, d: t, h } : { x: at - t / 2, y: a, z: 0, w: t, d: b - a, h });
    }
  };

  // ── Floor: slab, a fine setting-out grid and the structural grid (column marks). ─────────────
  const floor = { x: 0, y: 0, z: -1.5, w: W, d: D, h: 1.5 };
  add(floor, () => {
    let g = c.solid(k.slab(floor));
    // Zone floors, one quiet tone each, so the room divisions read before the detail does.
    // [x0, y0, x1, y1] in plan; the concourse and route stay on the bare floor.
    const zones = [
      [2, 2, 104, 92], // motion theatre
      [116, 2, 216, 80], // walkthrough
      [227, 3, 297, 97], // mirror maze
      [222, 114, 297, 202], // VR area
      [2, 106, 104, 209], // illusion rooms
    ];
    if (zoned) g += `<path ${paint.attrs('left')} d="${zones.map(([x0, y0, x1, y1]) => k.panel('z', [x0, y0, 0], x1 - x0, y1 - y0, 0)).join('')}"/>`;
    const fine = [];
    for (let x = 10; x < W; x += 10) fine.push(k.seg(k.iso(x, 0, 0), k.iso(x, D, 0)));
    for (let y = 10; y < D; y += 10) fine.push(k.seg(k.iso(0, y, 0), k.iso(W, y, 0)));
    g += `<path ${paint.attrs('etch')} stroke-opacity="0.45" d="${fine.join('')}"/>`;
    const cols = [];
    for (let x = 50; x < W; x += 50) for (let y = 53; y < D; y += 53) cols.push(k.panel('z', [x - 1.5, y - 1.5, 0], 3, 3, 0));
    g += c.path('etch', cols.join(''));
    return g;
  });

  // ── Building envelope: full-height back walls, front walls cut low (the section line). ──────
  wall('x', WT / 2, 0, W, HW, WT);
  wall('y', WT / 2, WT, D, HW, WT);
  wall('x', D - WT / 2, WT, W, 2.4, WT, [[136, 172]]); // entrance doors
  wall('y', W - WT / 2, WT, D - WT, 2.4, WT, [[150, 166]]); // side exit

  const o0 = k.iso(0, 0, 0);
  const seat0 = { x: 0, y: 0, z: 0, w: 5, d: 5, h: 3.2, inset: 0.6 };
  const seatDef = `<g id="${paint.id('seat')}">${c.solid(k.frustum(seat0))}${c.path('etch', k.seg(k.iso(0.6, 4.2, 3.2), k.iso(4.4, 4.2, 3.2)))}</g>`;
  // ── Zone 1 · Motion theatre (back left): stepped tiers, two seat blocks, central stair, screen.
  wall('y', 104, WT, 92, PH, PT, [[72, 82]]); // exit door
  wall('x', 92, WT, 104, PH, PT, [[44, 56]]); // entrance
  const screen = { x: 20, y: 7, z: 2, w: 66, d: 1, h: 8 };
  add(screen, () => c.path('face-left', k.panel('y', [screen.x, screen.y + screen.d, screen.z], screen.w, screen.h, 0), 'on') + c.solid(k.slab(screen)));
  for (let r = 0; r < 5; r++) {
    const tier = { x: 10, y: 38 + r * 9.6, z: 0, w: 88, d: 9.6, h: 0.9 + r * 1.3 };
    add(tier, () => c.solid(k.slab(tier)));
    const z = tier.h;
    for (const x0 of [12, 59]) for (let i = 0; i < 6; i++) {
      const x = x0 + i * 6.3, y = tier.y + 2.2, at = k.iso(x, y, z);
      // One seat drawn once (below) and placed with <use>, each copy sorted as one item.
      add({ x, y, z, w: 5, d: 5, h: 3.2 }, () => `<use href="#${paint.id('seat')}" transform="translate(${(at[0] - o0[0]).toFixed(1)} ${(at[1] - o0[1]).toFixed(1)})"/>`);
    }
    // Central stair: one step per tier, etched.
    add({ x: 50, y: tier.y, z: 0, w: 8, d: 9.6, h: z }, () => c.path('etch', k.seg(k.iso(50, tier.y + 4.8, z), k.iso(58, tier.y + 4.8, z))));
  }

  // ── Zone 2 · Walkthrough attraction (back centre): six themed rooms, one route. ────────────
  const WX = [116, 150, 183, 216], WY = [WT, 42, 80];
  wall('y', 116, WT, 80, PH, PT);
  wall('y', 216, WT, 80, PH, PT);
  wall('x', 80, 116, 216, PH, PT, [[121, 131], [195, 205]]); // entrance, exit
  wall('x', 42, 116, 216, PH, PT, [[120, 130], [195, 205]]);
  wall('y', 150, WT, 80, PH, PT, [[14, 24]]);
  wall('y', 183, WT, 80, PH, PT, [[14, 24]]);
  // Scene props (plain blocks: beds, a plinth, a cabinet), no figures or effects.
  for (const b of [
    { x: 120, y: 8, z: 0, w: 12, d: 6, h: 3 }, { x: 120, y: 30, z: 0, w: 12, d: 6, h: 3 },
    { x: 158, y: 6, z: 0, w: 8, d: 8, h: 5 }, { x: 189, y: 28, z: 0, w: 20, d: 5, h: 6 },
    { x: 155, y: 52, z: 0, w: 22, d: 20, h: 1.6 }, { x: 205, y: 50, z: 0, w: 6, d: 14, h: 7 },
  ]) solid(b);

  // ── Zone 3 · Mirror maze (back right): a panel grid on a platform. ─────────────────────────
  const MX = 230, MY = 6, C = 11;
  const mz = { x: MX - 2, y: MY - 2, z: 0, w: 6 * C + 4, d: 8 * C + 4, h: 0.8 };
  solid(mz);
  const runs = [
    ['x', 0, 0, 6], ['y', 0, 0, 8], ['y', 6, 0, 8], ['x', 0, 8, 1], ['x', 2, 8, 2], ['x', 5, 8, 1],
    ['y', 1, 1, 3], ['x', 1, 1, 3], ['y', 4, 0, 2], ['x', 2, 3, 3], ['y', 2, 4, 2], ['x', 3, 5, 2],
    ['y', 5, 2, 4], ['x', 0, 6, 2], ['y', 3, 6, 2], ['x', 4, 7, 2], ['y', 1, 5, 2],
  ];
  for (const [axis, i, j, len] of runs) {
    const b = axis === 'x' ? { x: MX + i * C, y: MY + j * C - 0.35, z: 0.8, w: len * C, d: 0.7, h: 9 } : { x: MX + i * C - 0.35, y: MY + j * C, z: 0.8, w: 0.7, d: len * C, h: 9 };
    solid(b);
  }

  // ── Zone 4 · VR area (front right): three egg capsule pairs on plinths, a queue rail. ──────
  // Egg profile as in vr-egg.mjs (narrower at the top), cut into thin slices.
  const hull = (P0) => { const p = [...P0].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = []; for (const q of p) { while (lo.length > 1 && cr(lo.at(-2), lo.at(-1), q) <= 0) lo.pop(); lo.push(q); } for (const q of p.reverse()) { while (up.length > 1 && cr(up.at(-2), up.at(-1), q) <= 0) up.pop(); up.push(q); } return [...lo.slice(0, -1), ...up.slice(0, -1)]; };
  const eggSlices = [...Array(9)].map((_, i) => { const t0 = 0.12 + (i / 9) * 0.86, t1 = 0.12 + ((i + 1) / 9) * 0.86, th = (t) => t * Math.PI, z = (t) => 3.2 + (12.5 * (1 - Math.cos(th(t)))) / 2; return { r: 6.4 * Math.sin(th((t0 + t1) / 2)) * (1 - 0.16 * ((1 - Math.cos(th(t0))) / 2)), z: z(t0) - z(0.12) + 3.2, h: z(t1) - z(t0) }; });
  // One plinth with its capsule pair, drawn once at the origin and placed three times with <use>.
  const pair = (() => {
    const base = { x: 0, y: 0, z: 0, w: 34, d: 16, h: 3.2, r: 1.5 };
    let g = c.solid(k.slab(base));
    for (const x of [9, 25]) {
      // Egg form (photographs): a tapering stack, its opening edged with light (accent).
      // Silhouette: hull of the projected egg profile (as vr-egg.mjs), one tone, one outline, a mid seam.
      const pts = [];
      for (let n = 0; n <= 24; n++) { const th = (n / 24) * Math.PI, z = 3.2 + (16 * (1 - Math.cos(th))) / 2, r = 6 * Math.sin(th) * (1 - 0.16 * ((1 - Math.cos(th)) / 2)); for (let a = 0; a < 36; a++) pts.push(k.iso(x + r * Math.cos((a / 36) * 2 * Math.PI), 8 + r * Math.sin((a / 36) * 2 * Math.PI), z)); }
      const d = 'M' + hull(pts).map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z';
      g += `<path ${paint.attrs('right')} d="${d}"/>` + `<path ${paint.attrs('edges')} d="${d}"/>`;
      g += c.path('edges', k.ring('y', [x, 8 + 5.4, 11.5], 3.2), 'on');
    }
    return `<g id="${paint.id('pair')}">${g}</g>`;
  })();
  for (const y of [124, 152, 180]) {
    const at = k.iso(236, y, 0);
    add({ x: 236, y, z: 0, w: 34, d: 16, h: 15 }, () => `<use href="#${paint.id('pair')}" transform="translate(${(at[0] - o0[0]).toFixed(1)} ${(at[1] - o0[1]).toFixed(1)})"/>`);
  }
  for (let y = 118; y <= 194; y += 8) add({ x: 226, y, z: 0, w: 0.8, d: 0.8, h: 4 }, () => c.solid(k.slab({ x: 226, y, z: 0, w: 0.8, d: 0.8, h: 4 })));
  add({ x: 226, y: 118, z: 4, w: 0.8, d: 76, h: 0.4 }, () => c.path('etch', k.seg(k.iso(226.4, 118, 4), k.iso(226.4, 194, 4))));

  // ── Zone 5 · Illusion rooms (front left): Ames room, tilt room, hexagonal mirror room. ─────
  wall('x', 106, WT, 104, PH, PT);
  wall('y', 104, 106, 200, PH, PT, [[118, 128], [168, 178]]);
  wall('y', 52, 106, 150, PH, PT);
  wall('x', 150, WT, 104, PH, PT, [[60, 70]]);
  wall('x', 200, WT, 104, 2.4, PT, [[22, 32], [76, 86]]); // front, cut low
  // Ames room: trapezoid floor outline with the viewpoint (accent ring) on its front wall.
  add({ x: 6, y: 108, z: 0, w: 44, d: 40, h: 0.1 }, () => c.path('etch', P([[10, 112], [48, 118], [48, 146], [10, 146]]) + 'Z') + c.path('edges', k.ring('z', [29, 146, 0.1], 1.6), 'on'));
  // Tilt room: an inner room whose floor and walls lean (drawn as a sloping floor plane and frame).
  add({ x: 58, y: 110, z: 0, w: 42, d: 36, h: 9 }, () => {
    const lo = 0.4, hi = 5;
    const fl = [k.iso(60, 112, lo), k.iso(98, 112, hi), k.iso(98, 144, hi), k.iso(60, 144, lo)];
    let g = `<path ${paint.attrs('top')} d="M${fl.map((q) => q.join(' ')).join('L')}Z"/>`;
    g += c.path('edges', `M${[k.iso(60, 112, lo), k.iso(60, 112, lo + 8), k.iso(98, 112, hi + 8), k.iso(98, 112, hi)].map((q) => q.join(' ')).join('L')}`);
    return g;
  });
  // Hexagonal mirror room: six thin panels round a hexagon.
  const hx = 54, hy = 176, hr = 17;
  const hex = [...Array(6)].map((_, i) => [hx + hr * Math.cos((Math.PI / 3) * i), hy + hr * Math.sin((Math.PI / 3) * i)]);
  add({ x: hx - hr, y: hy - hr, z: 0, w: 2 * hr, d: 2 * hr, h: 9 }, () => {
    let g = c.path('etch', P(hex) + 'Z');
    for (let i = 0; i < 6; i++) {
      if (i === 1) continue; // the doorway
      const [a, b] = [hex[i], hex[(i + 1) % 6]];
      g += `<path ${paint.attrs('right')} d="M${[k.iso(a[0], a[1], 0), k.iso(b[0], b[1], 0), k.iso(b[0], b[1], 9), k.iso(a[0], a[1], 9)].map((q) => q.join(' ')).join('L')}Z"/>`;
      g += c.path('edges', `M${k.iso(a[0], a[1], 9).join(' ')}L${k.iso(b[0], b[1], 9).join(' ')}`);
    }
    return g;
  });

  // ── Zone 6 · Entrance and concourse (front centre): counter, queue rails, benches. ─────────
  solid({ x: 128, y: 160, z: 0, w: 24, d: 5, h: 4.5 });
  solid({ x: 128, y: 165, z: 0, w: 5, d: 12, h: 4.5 });
  for (const y of [136, 142]) {
    for (let x = 170; x <= 206; x += 6) solid({ x, y, z: 0, w: 0.8, d: 0.8, h: 4 });
    add({ x: 170, y, z: 4, w: 37, d: 0.8, h: 0.3 }, () => c.path('etch', k.seg(k.iso(170, y + 0.4, 4), k.iso(206.8, y + 0.4, 4))));
  }
  for (const x of [118, 148, 178]) solid({ x, y: 112, z: 0, w: 16, d: 4, h: 2.2 });

  let body = c.parts(items, depthSort);
  // ── Visitor route (the only accent): entrance → concourse → each zone, on the floor. ──────
  const dash = (pts) => `<path ${paint.attrs('edges', 'on')} stroke-dasharray="6 5" d="${P(pts, 0.3)}"/>`;
  body += dash([[154, 214], [154, 100], [50, 100], [50, 88]]); // spine to the theatre
  body += dash([[154, 100], [126, 100], [126, 22], [130, 19], [200, 19], [200, 86], [200, 100], [154, 100]]); // walkthrough loop
  body += dash([[154, 126], [214, 126], [214, 160], [230, 160]]); // VR area
  body += dash([[200, 100], [262, 100], [262, 96]]); // mirror maze
  body += dash([[154, 100], [112, 100], [112, 123], [104, 123]]); // illusion rooms
  body += dash([[78, 92], [78, 100]]); // theatre exit back to the concourse
  // Arrowheads at each zone's door.
  for (const [x, y, dx, dy] of [[50, 90, 0, -1], [262, 97, 0, -1], [228, 160, 1, 0], [105, 123, -1, 0]]) {
    const tip = k.iso(x, y, 0.3), l = k.iso(x - dx * 4 + dy * 2.2, y - dy * 4 + dx * 2.2, 0.3), r = k.iso(x - dx * 4 - dy * 2.2, y - dy * 4 - dx * 2.2, 0.3);
    body += `<path ${paint.attrs('edges', 'on')} d="M${l.join(' ')}L${tip.join(' ')}L${r.join(' ')}"/>`;
  }

  const vb = [0, 0, frame.width, frame.height];
  const at = (x, y, z) => k.iso(x, y, z);
  const callouts = {
    1: at(140, 172, 10), // entrance and ticketing
    2: at(54, 30, 22), // motion theatre
    3: at(166, 22, 20), // walkthrough
    4: at(262, 30, 20), // mirror maze
    5: at(253, 152, 26), // VR area
    6: at(52, 128, 18), // illusion rooms
    7: at(154, 190, 1), // visitor route
  };
  return { svg: nonScaling(c.svg(frame, body, { defs: seatDef + pair })), callouts: anchors(vb, callouts) };
}

/** Drop consecutive duplicate points the kernel writes at every corner (same geometry, smaller file). */
const dedupe = (svg) =>
  svg.replace(/ d="([^"]+)"/g, (_, d) => {
    let prev = '';
    const out = d.replace(/([ML])(-?[\d.]+ -?[\d.]+)/g, (m, cmd, pt) => {
      if (cmd === 'L' && pt === prev) return '';
      prev = pt;
      return m;
    });
    return ` d="${out}"`;
  });

const light = draw('light', 'mf-vc');
light.svg = dedupe(light.svg);
saveDrawing('venue-concept', light.svg, { callouts: light.callouts });
saveDrawing('venue-concept-dark', dedupe(draw('dark', 'mf-vcd').svg));
// Turnkey & Engineering (21 Dec 2026): the same plan with each zone's floor toned, for the zone key.
const zoned = draw('light', 'mf-vcz', { zoned: true });
saveDrawing('venue-concept-zoned', dedupe(zoned.svg), { callouts: zoned.callouts });
