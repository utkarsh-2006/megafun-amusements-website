/**
 * The Ames Room's shape. The viewpoint is the origin; x runs right, y into the room, z up.
 * The eye believes in a plain box (BOX). Every real point lies on the same line of sight as its point in that box, only k times as far away,
 * and k changes evenly across the width, so flat walls stay flat. That is the whole illusion: from this one spot both rooms look the same.
 * Proportions are fitted to the company's photograph; the room's real size is not known, so none of these figures is a specification.
 */
export const BOX = { left: -0.825, right: 1.375, front: 0.6, back: 2.6, floor: -0.852, ceiling: 1.008 };
export const FAR = 1.8; // the left corner is this many times as far away as it looks; the right corner is where it looks
export const G = (1 - 1 / FAR) / (BOX.right - BOX.left), C = 1 - G * BOX.right;
export const real = ([x, y, z]) => { const k = 1 / (C + G * x); return [x * k, y * k, z * k]; };
export const believed = ([x, y, z]) => { const k = (1 - G * x) / C; return [x / k, y / k, z / k]; };
/** Real floor height at x: it falls towards the far corner. */
export const floorAt = (x) => BOX.floor * (1 - G * x) / C;
export const LEFT = BOX.left * FAR, RIGHT = BOX.right;
const backAt = (x) => BOX.back * (1 - G * x) / C, spot = (x) => [x, backAt(x) - 0.33];
/** Where the two people stand: the far left corner and the near right one. */
export const SPOTS = [spot(LEFT + 0.36), spot(RIGHT - 0.36)];
export const SIZE = 1.03; // the same for both people

const TURN = 0.14, ease = (t) => t * t * (3 - 2 * t), least = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Both people while they swap corners, s from 0 to 1: they turn, walk across, the one from the far corner passing in front, and turn to the viewpoint. */
export function people(s) {
  return [0, 1].map((i) => {
    const a = SPOTS[i], b = SPOTS[1 - i], way = i ? 0 : 0.54, w = Math.min(1, Math.max(0, (s - TURN) / (1 - 2 * TURN))), p = (ease(w) + w) / 2;
    const x = a[0] + (b[0] - a[0]) * p, y = a[1] + (b[1] - a[1]) * p - way * Math.sin(Math.PI * p), ahead = Math.atan2(b[1] - a[1] - way * Math.PI * Math.cos(Math.PI * p), b[0] - a[0]);
    const face = Math.atan2(-y, -x), q = s < TURN ? ease(s / TURN) : s > 1 - TURN ? ease((1 - s) / TURN) : 1;
    return { at: [x, y, floorAt(x)], heading: face + least(ahead - face) * q, walk: p * Math.hypot(b[0] - a[0], b[1] - a[1]) * 4.6, stride: Math.min(1, Math.min(w, 1 - w) * 8) };
  });
}
