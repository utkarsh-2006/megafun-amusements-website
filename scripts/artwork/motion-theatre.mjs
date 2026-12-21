/**
 * Motion theatre, outer form — drawn from Mega Fun's installation photographs
 * (media: motion-theatre-auditorium, motion-theatre-to-screen, motion-bases-trials):
 * two blocks of seats on a stepped platform either side of a central stair, each seat on its own
 * base, facing a projection screen; fans on the side wall. Nothing inside the bases is drawn.
 * Proportions are illustrative; seat count and layout vary by installation. Not to scale.
 *
 *   node scripts/artwork/motion-theatre.mjs
 */
import { createIso, depthSort, fit, painter, roles, composer, TOKENS, ACCENT, save } from './common.mjs';

function draw(scheme, scope) {
  const paint = painter({ roles: roles({ ...TOKENS[scheme], accent: scheme === 'dark' ? '#c79bff' : ACCENT.violet }), mode: 'flat', scope });
  const SEAT = 9.2, PITCH = 10.4, PER = 4, ROWS = 3, ROW = 17, RISE = 3.4, AISLE = 13;
  const blockW = PER * PITCH;
  const W = 2 * blockW + AISLE + 12; // room width
  const Y0 = 34; // screen wall → first row
  const D = Y0 + ROWS * ROW + 18;
  const WALL = 2.2, HWALL = 44;
  const frame = fit([{ x: 0, y: 0, z: 0, w: W, d: D, h: HWALL }], { width: 1200, height: 800, pad: 28 });
  const k = createIso({ scale: frame.scale, origin: frame.origin, precision: 1 });
  const c = composer({ k, paint });
  const items = [];
  let defs = '';
  const add = (box, fn) => items.push(c.item(box, fn));

  // Room: floor, the screen wall (y = 0) and the left side wall (x = 0), cut away toward the viewer.
  const floor = { x: 0, y: 0, z: -1.2, w: W, d: D, h: 1.2 };
  add(floor, () => c.solid(k.slab(floor)));
  const back = { x: 0, y: 0, z: 0, w: W, d: WALL, h: HWALL };
  const sx = 16, sw = W - 32, sz = 9, sh = 25; // projection screen on the back wall
  add(back, () =>
    c.solid(k.slab(back)) +
    c.path('face-left', k.panel('y', [sx - 1.2, WALL, sz - 1.2], sw + 2.4, sh + 2.4, 0.2)) +
    c.path('face-left', k.panel('y', [sx, WALL, sz], sw, sh, 0), 'on'),
  );
  const side = { x: 0, y: WALL, z: 0, w: WALL, d: D - WALL, h: HWALL };
  add(side, () =>
    c.solid(k.slab(side)) +
    // Wall fans, as in the installation photographs: a rim and a hub.
    [18, 52].map((y) => c.path('etch', k.ring('x', [WALL, y, 32], 4.2)) + c.path('etch', k.ring('x', [WALL, y, 32], 1.2))).join('') +
    // Acoustic panel joints.
    c.path('etch', k.repeat(4, D * 0.2, D * 0.2, (y) => k.seg(k.iso(WALL, y, 2), k.iso(WALL, y, HWALL - 2)))),
  );

  // Stepped platform: one tier per row, full width; the central stair cuts through it.
  for (let r = 0; r < ROWS; r++) {
    const y = Y0 + r * ROW - 4, h = (r + 1) * RISE;
    for (const [x, w] of [[WALL + 2, blockW + 2], [WALL + 4 + blockW + AISLE, blockW + 2]]) {
      const tier = { x, y, z: 0, w, d: ROW, h };
      add(tier, () => c.solid(k.slab(tier)) + c.path('etch', k.seg(k.iso(x + 1, y + ROW, h - 0.8), k.iso(x + w - 1, y + ROW, h - 0.8))));
    }
    // Stair: two treads per tier in the aisle, nosings lit.
    for (let s = 0; s < 2; s++) {
      const step = { x: WALL + 4 + blockW + 1.5, y: y + s * (ROW / 2), z: 0, w: AISLE - 3, d: ROW / 2, h: r * RISE + (s + 1) * (RISE / 2) };
      add(step, () => c.solid(k.slab(step)) + c.path('etch', k.seg(k.iso(step.x + 0.8, step.y + 0.6, step.h), k.iso(step.x + step.w - 0.8, step.y + 0.6, step.h))));
    }
  }

  // Seats: a base under each seat (outer casing only), cushion, armrests and a tall backrest.
  // Every seat is the same shape, so one seat is drawn once (its parts depth-sorted) and placed
  // with <use>, each copy sorted as one item among the tiers and stairs (O8: file size).
  const seatParts = [];
  const sadd = (box, fn) => seatParts.push(c.item(box, fn));
  {
    const x = 0, y = 0, z0 = 0;
    const base = { x: x + 1.2, y: y + 1.5, z: z0, w: SEAT - 2.4, d: SEAT - 3, h: 3.2 };
    sadd(base, () => c.solid(k.slab(base)) + c.path('etch', k.panel('y', [base.x + 1, base.y + base.d, base.z + 0.9], base.w - 2, 1.2, 0.4)));
    const cushion = { x, y, z: z0 + 3.2, w: SEAT, d: SEAT - 1.4, h: 2.2, r: 1 };
    sadd(cushion, () => c.solid(k.slab(cushion)));
    for (const ax of [x - 0.2, x + SEAT - 1.4]) {
      const arm = { x: ax, y: y + 0.6, z: z0 + 5.4, w: 1.6, d: SEAT - 3.4, h: 1.6, r: 0.6 };
      sadd(arm, () => c.solid(k.slab(arm)));
    }
    const backrest = { x: x + 0.4, y: y + SEAT - 2.8, z: z0 + 5.4, w: SEAT - 0.8, d: 2.2, h: 11.5, inset: 0.9 };
    sadd(backrest, () =>
      c.solid(k.frustum(backrest)) +
      c.path('etch', k.seg(k.iso(backrest.x + 1.4, backrest.y + backrest.d, backrest.z + 8.2), k.iso(backrest.x + backrest.w - 1.4, backrest.y + backrest.d, backrest.z + 8.2))),
    );
  }
  const seatDef = `<g id="${paint.id('seat')}">${c.parts(seatParts, depthSort)}</g>`;
  const o = k.iso(0, 0, 0);
  for (let r = 0; r < ROWS; r++) {
    const z0 = (r + 1) * RISE, y = Y0 + r * ROW;
    for (let b = 0; b < 2; b++) {
      for (let i = 0; i < PER; i++) {
        const x = (b === 0 ? WALL + 3.5 : WALL + 5.5 + blockW + AISLE) + i * PITCH;
        const at = k.iso(x, y, z0);
        const box = { x: x - 0.2, y, z: z0, w: SEAT + 0.4, d: SEAT - 0.6, h: 16.9 };
        add(box, () => `<use href="#${paint.id('seat')}" transform="translate(${(at[0] - o[0]).toFixed(1)} ${(at[1] - o[1]).toFixed(1)})"/>`);
      }
    }
  }
  defs = seatDef;
  return c.svg(frame, c.parts(items, depthSort), { defs });
}

save('motion-theatre', draw('light', 'mf-mt'));
save('motion-theatre-dark', draw('dark', 'mf-mtd'));
