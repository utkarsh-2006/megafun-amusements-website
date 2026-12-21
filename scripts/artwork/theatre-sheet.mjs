/**
 * Motion theatre — plan and longitudinal section at one scale, on one ground line (class: photographs).
 * References: src/assets/media/attractions/motion-theatre/tiered-before-opening.jpg,
 * tiered-side.jpg and auditorium-to-screen.jpg: two blocks of seats on stepped tiers either side
 * of a central stair, side stairs along both walls, each seat on its own skirted base, open floor
 * in front of the first row, the tiers rising to the back wall, a screen on the front wall.
 * Not drawn: the projector, effects equipment and anything inside the seat bases; no dimensions.
 * Five rows of six seats per block are drawn, as in the photographs; counts and sizes vary by
 * installation. The sightlines show what the tiers are for; they are not a design calculation.
 * Not to scale.
 *
 *   node scripts/artwork/theatre-sheet.mjs
 */
import { pen, doc, anchors, saveDrawing, precision } from './line.mjs';

precision(0);

function sheet(scheme) {
  const p = pen(scheme, 'blue');
  const D = 520; // room depth, shared by plan (vertical) and section (horizontal)
  const ROWS = 5, PER = 6, S = 31, PITCH = 62, FIRST = 0.4 * D, RISE = 13;
  const rowAt = (r) => FIRST + r * PITCH; // distance from the screen wall
  const ground = 660;
  let g = '';

  /* PLAN (left): screen wall at the top, rows towards the back. */
  const PX = 70, PY = ground - D, W = 500;
  const side = 26, aisle = 30, mid = PX + W / 2;
  const blocks = [[PX + side + 6, mid - aisle / 2 - 4], [mid + aisle / 2 + 4, PX + W - side - 6]];
  g += p.rect(PX, PY, W, D, { w: 'outline' }) + p.hatch([PX, PY], [PX + W, PY], -1, { gap: 12, len: 9 });
  g += p.line([PX + 80, PY + 13], [PX + W - 80, PY + 13], { w: 'outline' }) + p.line([PX + 80, PY + 19], [PX + W - 80, PY + 19], { w: 'fine' });
  const stairs = [[PX, PX + side], [mid - aisle / 2, mid + aisle / 2], [PX + W - side, PX + W]];
  for (let r = 0; r <= ROWS; r++) {
    const y = PY + rowAt(r) - 8;
    if (r < ROWS || true) for (const [a, b] of blocks) g += p.line([a, y], [b, y], { w: 'fine', tone: 'detail' });
    for (const [a, b] of stairs) {
      g += p.line([a, y], [b, y], { w: 'detail' });
      if (r < ROWS) g += p.line([a, y + PITCH / 2], [b, y + PITCH / 2], { w: 'fine' });
    }
  }
  for (const x of [PX + side, PX + W - side, mid - aisle / 2, mid + aisle / 2]) g += p.line([x, PY + rowAt(0) - 8], [x, PY + D], { w: 'fine', tone: 'detail' });
  const backs = [];
  let seats = '';
  for (let r = 0; r < ROWS; r++)
    for (const [a, b] of blocks) {
      const sw = (b - a) / PER;
      for (let i = 0; i < PER; i++) {
        const x = a + i * sw + 2, y = PY + rowAt(r) + 6, w = sw - 4, rr = 4;
        seats += `M${x + rr} ${y}H${x + w - rr}Q${x + w} ${y} ${x + w} ${y + rr}V${y + S - rr}Q${x + w} ${y + S} ${x + w - rr} ${y + S}H${x + rr}Q${x} ${y + S} ${x} ${y + S - rr}V${y + rr}Q${x} ${y} ${x + rr} ${y}Z`;
        backs.push([[x + 3, y + S - 6], [x + sw - 7, y + S - 6]]);
      }
    }
  g += p.path(seats.replace(/\d+\.\d+/g, (n) => String(Math.round(+n))), { w: 'detail', tone: 'outline', fill: 'tint' }) + p.lines(backs, { w: 'outline' });
  // Section cut A–A through the left block, viewed from the left.
  const cutX = (blocks[0][0] + blocks[0][1]) / 2 + 2;
  g += p.line([cutX, PY - 30], [cutX, PY + D + 30], { w: 'fine', tone: 'detail', dash: '18 5 3 5' });
  for (const y of [PY - 30, PY + D + 30]) g += p.line([cutX, y], [cutX + 22, y], { w: 'detail' }) + p.arrow([cutX, y], [cutX + 22, y], { w: 'detail' }, 8);

  /* SECTION A–A (right): screen wall on the left, the same depth scale, the same ground. */
  const SX = 650, X = (d) => SX + d, H = 250;
  g += p.line([SX - 30, ground], [X(D) + 30, ground], { w: 'outline' }) + p.hatch([X(D) + 30, ground], [SX - 30, ground], -1, { gap: 16, len: 9 });
  for (const [a, b] of [[SX - 12, SX], [X(D), X(D) + 12]]) g += p.rect(a, ground - H, b - a, H, { fill: 'cut', w: 'outline' });
  g += p.line([SX, ground - H], [X(D), ground - H], { w: 'fine', tone: 'context', dash: '6 6' });
  const top = (r) => ground - RISE * (r + 1);
  const prof = [[X(rowAt(0) - 8), ground]];
  for (let r = 0; r < ROWS; r++) prof.push([X(rowAt(r) - 8), top(r)], [X(rowAt(r + 1) - 8), top(r)]);
  prof.length -= 1;
  prof.push([X(D), top(ROWS - 1)], [X(D), ground]);
  g += p.poly(prof, { fill: 'cut', w: 'outline' });
  const scrTop = ground - 205, scrBot = ground - 70;
  g += p.rect(SX + 8, scrTop, 5, scrBot - scrTop, { fill: 'outline', stroke: false });
  const eyes = [];
  for (let r = 0; r < ROWS; r++) {
    const t = top(r), x = X(rowAt(r)) + 4;
    g += p.rect(x + 4, t - 13, 26, 13, { w: 'detail', tone: 'outline', fill: 'surface' });
    g += p.rect(x, t - 19, 33, 6, { rx: 2, w: 'detail', tone: 'outline', fill: 'surface' });
    g += p.poly([[x + 27, t - 19], [x + 34, t - 19], [x + 39, t - 56], [x + 32, t - 56]], { w: 'detail', tone: 'outline', fill: 'surface' });
    eyes.push([x + 24, t - 46]);
  }
  for (const e of [eyes[0], eyes[ROWS - 1]]) g += p.line(e, [SX + 13, scrBot], { accent: true }) + p.dot(e, 3.5, { accent: true });

  // Callouts: 1 screen, 2 seat blocks, 3 central stair, 4 stepped tiers, 5 sightline.
  const c = { 1: [PX + 40, PY + 50], 2: [blocks[1][1] - 20, PY + rowAt(0) - 48], 3: [mid, PY + D + 40], 4: [X(rowAt(3)) + 20, ground + 46], 5: [X(rowAt(1)), ground - 150] };
  g += p.leader([PX + 82, PY + 16], [PX + 52, PY + 46]);
  g += p.leader([blocks[1][1] - 20, PY + rowAt(0) + 4], [blocks[1][1] - 20, PY + rowAt(0) - 36]);
  g += p.leader([mid, PY + D - 10], [mid, PY + D + 28]);
  g += p.leader([X(rowAt(3)) + 20, top(3) + 5], [X(rowAt(3)) + 20, ground + 34]);
  return { vb: [30, 90, 1170, 650], body: g, callouts: c };
}

for (const scheme of ['light', 'dark']) {
  const { vb, body, callouts } = sheet(scheme);
  saveDrawing(scheme === 'dark' ? 'theatre-sheet-dark' : 'theatre-sheet', doc(vb, body, { scheme, basis: 'photographs' }), scheme === 'light' ? { callouts: anchors(vb, callouts) } : {});
}
