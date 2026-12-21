/**
 * Venue plan — ILLUSTRATIVE. An indoor entertainment hall, roof off, with the outer forms of four
 * Mega Fun attraction types placed in it and the visitor route between them (the accent). It shows
 * the idea of planning a whole venue (turnkey), not a real project, size or layout.
 * Forms follow the installation photographs: a motion theatre (seat rows facing a screen), a mirror
 * maze (a grid of mirror panels), the Infinite Tunnel (a corridor of arch frames) and a 9D VR egg
 * pair (two capsules on a base).
 */
import { createIso, depthSort, fit, painter, roles, composer, cylinderBox, TOKENS, ACCENT, save } from './common.mjs';

function draw(scheme, scope) {
  const paint = painter({ roles: roles({ ...TOKENS[scheme], accent: scheme === 'dark' ? '#c79bff' : ACCENT.violet }), mode: 'flat', scope });
  const W = 200, D = 140, T = 2, HW = 16;
  const frame = fit([{ x: 0, y: 0, z: -1, w: W, d: D, h: HW + 1 }], { width: 1200, height: 760, pad: 24 });
  const k = createIso({ scale: frame.scale, origin: frame.origin });
  const c = composer({ k, paint });
  const items = [];
  const add = (box, fn) => items.push(c.item(box, fn));

  const floor = { x: 0, y: 0, z: -1, w: W, d: D, h: 1 };
  // Floor module grid (etched) — the planning grid a layout is set out on.
  add(floor, () => c.solid(k.slab(floor)) + c.path('etch', [...Array(9)].map((_, i) => k.seg(k.iso(20 * (i + 1), 0, 0), k.iso(20 * (i + 1), D, 0))).join('') + [...Array(6)].map((_, i) => k.seg(k.iso(0, 20 * (i + 1), 0), k.iso(W, 20 * (i + 1), 0))).join('')));
  const back = { x: 0, y: 0, z: 0, w: W, d: T, h: HW };
  add(back, () => c.solid(k.slab(back)));
  const side = { x: 0, y: T, z: 0, w: T, d: D - T, h: HW };
  add(side, () => c.solid(k.slab(side)) + c.path('face-right', k.panel('x', [T, D - 30, 0], 16, 11, 0.4)));

  // 1 Motion theatre: an enclosure (open top) with seat rows facing a screen.
  const th = { x: 10, y: 10, z: 0, w: 64, d: 52, h: 12 };
  add(th, () => {
    const ob = k.openBox({ ...th, wall: 1.4, floor: 0.6 });
    let s = c.path('left', ob.outer.left) + c.path('right', ob.outer.right) + c.path('edges', ob.outer.edges) + c.path('top', ob.outer.top);
    s += c.path('face-left', k.panel('y', [th.x + 8, th.y + 1.4, th.z + 3], th.w - 16, 7, 0));
    for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) {
      if (i === 4) continue;
      s += c.path('etch', k.panel('z', [th.x + 6 + i * 6.6, th.y + 18 + r * 8, th.z + 1 + r * 1.2], 4.6, 4.2, 0.8));
    }
    return s + c.path('edges', ob.rim);
  });
  // 2 Mirror maze: a grid of mirror panels on a platform.
  const mz = { x: 92, y: 12, z: 0, w: 56, d: 44, h: 1.2 };
  add(mz, () => c.solid(k.slab(mz)));
  // Walls on a 5 × 4 cell grid: perimeter (with an entrance and an exit) and a few inner runs.
  const C = 11, X0 = mz.x, Y0 = mz.y;
  const runs = [
    // [axis, i, j, length] — 'x' runs along x at grid line y=j; 'y' runs along y at grid line x=i
    ['x', 0, 0, 5], ['y', 0, 0, 4], ['y', 5, 0, 3], ['x', 0, 4, 2], ['x', 3, 4, 2],
    ['y', 1, 1, 2], ['x', 1, 1, 2], ['y', 3, 0, 2], ['x', 2, 3, 2], ['y', 4, 1, 2], ['y', 2, 2, 2],
  ];
  for (const [axis, i, j, len] of runs) {
    const p = axis === 'x' ? { x: X0 + i * C, y: Y0 + j * C - 0.4, z: 1.2, w: len * C, d: 0.8, h: 9 } : { x: X0 + i * C - 0.4, y: Y0 + j * C, z: 1.2, w: 0.8, d: len * C, h: 9 };
    add(p, () => c.solid(k.slab(p)));
  }
  // 3 Infinite Tunnel: a corridor of arch frames along y.
  const tn = { x: 160, y: 14, z: 0, w: 18, d: 70, h: 1 };
  add(tn, () => c.solid(k.slab(tn)));
  for (let n = 0; n < 8; n++) {
    const y = tn.y + 3 + n * 9;
    for (const x of [tn.x + 1, tn.x + tn.w - 2.4]) {
      const post = { x, y, z: 1, w: 1.4, d: 1.4, h: 11 };
      add(post, () => c.solid(k.slab(post)));
    }
    const beam = { x: tn.x + 1, y, z: 12, w: tn.w - 2, d: 1.4, h: 1.4 };
    add(beam, () => c.solid(k.slab(beam)));
  }
  // 4 9D VR egg pair: two capsules on one base.
  const base = { x: 104, y: 92, z: 0, w: 30, d: 18, h: 3.4, r: 2 };
  add(base, () => c.solid(k.slab(base)));
  for (const x of [112, 126]) {
    const egg = { x, y: 101, z: 3.4, radius: 6, h: 11 };
    add(cylinderBox(egg), () => c.solid(k.cylinder(egg)) + c.path('etch', k.ring('z', [x, 101, 14.4], 3.6)));
  }

  let body = c.parts(items, depthSort);
  // Visitor route (the one accent): entrance door → past the theatre, maze, tunnel and VR → exit. On the floor, over the grid.
  const route = [[2, D - 22], [82, D - 22], [82, 68], [154, 68], [154, 120], [96, 120], [96, D]];
  body += `<path ${paint.attrs('edges', 'on')} stroke-dasharray="5 5" stroke-width="1.6" d="M${route.map(([x, y]) => k.iso(x, y, 0.2).map((n) => n.toFixed(1)).join(' ')).join(' L')}"/>`;
  return c.svg(frame, body);
}
save('venue-plan', draw('light', 'mf-vp'));
save('venue-plan-dark', draw('dark', 'mf-vpd'));
