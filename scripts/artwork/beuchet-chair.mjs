/**
 * Beuchet Chair — principle diagram (class: principle), isometric.
 * The record: "The chair is built in separated parts that line up from one viewpoint, so a guest
 * on the seat appears miniature." Here the legs stand near the viewpoint and the seat with its
 * backrest lies far behind on the floor; every sightline from the eye passes a leg-top corner and
 * lands on the matching seat corner (constructed exactly below). No size, material or layout of
 * any Mega Fun installation is shown. Not to scale.
 *
 *   node scripts/artwork/beuchet-chair.mjs
 */
import { createIso, depthSort, fit, painter, roles, composer, TOKENS, ACCENT } from './common.mjs';
import { saveDrawing, nonScaling, anchors } from './line.mjs';

function draw(scheme, scope) {
  const paint = painter({ roles: roles({ ...TOKENS[scheme === 'dark' ? 'dark' : 'light'], accent: scheme === 'dark' ? '#c79bff' : ACCENT.violet }), mode: 'flat', scope });
  // The construction: eye at E; a point at distance d along x from the eye drops linearly in z.
  const E = { x: 190, y: 35, z: 30 };
  const legTopZ = 4 + ((30 - 4) * (140 - 60)) / 140; // so the line eye → front-leg top lands on the seat front edge
  const seatFront = 190 - 140, seatBack = 190 - 168, half = 15 * (140 / 60); // ±35
  const frame = fit([{ x: -6, y: -10, z: -2, w: 206, d: 90, h: 64 }], { width: 1200, height: 800, pad: 50 });
  const k = createIso({ scale: frame.scale, origin: frame.origin });
  const c = composer({ k, paint });
  const items = [];
  const add = (box, fn) => items.push(c.item(box, fn));
  const floor = { x: -6, y: -10, z: -2, w: 206, d: 90, h: 2 };
  add(floor, () => c.solid(k.slab(floor)) + c.path('etch', k.repeat(9, 14, 22, (x) => k.seg(k.iso(x, -10, 0), k.iso(x, 80, 0)))));
  // Far part: the seat lying on the floor and its giant backrest.
  const seat = { x: seatBack, y: E.y - half, z: 0, w: seatFront - seatBack, d: 2 * half, h: 4 };
  add(seat, () => c.solid(k.slab(seat)) + c.path('etch', k.seg(k.iso(seatBack + 3, E.y - half + 3, 4), k.iso(seatFront - 3, E.y - half + 3, 4))));
  const back = { x: seatBack, y: E.y - half, z: 4, w: 5, d: 2 * half, h: 58 };
  add(back, () => c.solid(k.slab(back)) + c.path('etch', k.panel('x', [seatBack + 5, E.y - half + 6, 14], 2 * half - 12, 40, 2)));
  // A guest on the far seat (single-line figure: body and head).
  const body = { x: 34, y: 31, z: 4, radius: 6, h: 17 };
  add({ x: 28, y: 25, z: 4, w: 12, d: 12, h: 28 }, () => {
    const hc = k.iso(34, 31, 4 + 17 + 5.5);
    return c.solid(k.cylinder(body)) + `<circle cx="${hc[0].toFixed(1)}" cy="${hc[1].toFixed(1)}" r="${(5 * frame.scale).toFixed(1)}" ${paint.attrs('top')}/>`;
  });
  // Near part: four legs whose tops line up with the seat corners, braced by stretchers.
  const legs = [];
  for (const lx of [118, 127]) for (const ly of [20, 47]) legs.push({ x: lx, y: ly, z: 0, w: 3, d: 3, h: legTopZ });
  for (const leg of legs) add(leg, () => c.solid(k.slab(leg)));
  for (const s of [{ x: 121, y: 20.5, z: 7, w: 6, d: 2, h: 1.6 }, { x: 121, y: 47.5, z: 7, w: 6, d: 2, h: 1.6 }, { x: 118.5, y: 23, z: 10, w: 2, d: 24, h: 1.6 }, { x: 127.5, y: 23, z: 10, w: 2, d: 24, h: 1.6 }]) add(s, () => c.solid(k.slab(s)));
  // The viewpoint: a post with the eye at its top.
  const post = { x: E.x - 1.5, y: E.y - 1.5, z: 0, radius: 1.5, h: E.z - 2 };
  add({ x: E.x - 3, y: E.y - 3, z: 0, w: 6, d: 6, h: E.z + 3 }, () => c.solid(k.cylinder(post)));
  let body2 = c.parts(items, depthSort);
  // Sightlines (accent): eye → leg-top corner → seat corner, for the four corners.
  const eye = k.iso(E.x, E.y, E.z);
  for (const [near, far] of [[60, 140], [72, 168]])
    for (const dy of [-15, 15]) {
      const top = k.iso(E.x - near, E.y + dy, legTopZ), end = k.iso(E.x - far, E.y + (dy * far) / near, 4);
      body2 += c.path('leader', k.seg(eye, end), 'on');
      body2 += `<circle cx="${top[0].toFixed(1)}" cy="${top[1].toFixed(1)}" r="2.6" ${paint.attrs('light', 'on')}/>`;
    }
  body2 += `<circle cx="${eye[0].toFixed(1)}" cy="${eye[1].toFixed(1)}" r="6" ${paint.attrs('anchor')}/>`;
  const vb = [0, 0, frame.width, frame.height];
  const callouts = { 1: [eye[0] + 34, eye[1] - 40], 2: [k.iso(127, 47, legTopZ)[0] + 46, k.iso(127, 47, legTopZ)[1] + 70], 3: [k.iso(seatBack, E.y + half, 62)[0] - 10, k.iso(seatBack, E.y + half, 62)[1] - 34] };
  return { svg: nonScaling(c.svg(frame, body2)), callouts: anchors(vb, callouts) };
}

const light = draw('light', 'mf-bc');
saveDrawing('beuchet-chair', light.svg, { callouts: light.callouts });
saveDrawing('beuchet-chair-dark', draw('dark', 'mf-bcd').svg);
