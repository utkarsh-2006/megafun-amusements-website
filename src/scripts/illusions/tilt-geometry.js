/**
 * The Tilt Room's arrangement, in the ROOM's own frame: x runs right along the patterned wall, y away from the visitor, z up from the room's floor.
 * The room is one rigid box, turned as a whole by TILT, so in its own frame everything is square; only the guest and the ground keep to true level.
 * The viewpoint is held square to the room, which is why the room looks level and the guest seems to lean. Nothing is drawn differently to make it so.
 * Fitted to the company's photograph, assuming an ordinary adult height. The real sizes and angle are not known, so none of these figures is a specification.
 */
export const EYE = [0, 0, 1.2734], PITCH = 0.1234, TILT = 0.314159;
export const ROOM = { left: -1.8337, right: 1.8862, front: -0.55, wall: 2.09, height: 2.2829 }, THICK = 0.05;
/** The printed wall is made of panels that all carry the same print: where one joint is, and how wide a panel is. */
export const PANEL = { joint: -0.5937, width: 1.24 };
/** Light strips on the ceiling, running away from the visitor: their middles, half width, and where they begin and end. */
export const STRIPS = { x: [-1.16, -0.17, 0.82], half: 0.035, from: 0.35, to: 1.95 };
export const GUEST = [0.5528, 1.8019, 0]; // between the guest's feet

const c = Math.cos(TILT), s = Math.sin(TILT);
/** True level seen from the room. @param {number[]} p */
export const toLevel = ([x, y, z]) => [x * c + z * s, y, z * c - x * s];
/** And back again. @param {number[]} p */
export const toRoom = ([x, y, z]) => [x * c - z * s, y, x * s + z * c];
/** Which way is up, from the room's own upright (0) to true upright (1). */
export const upright = (t) => [-Math.sin(TILT * t), 0, Math.cos(TILT * t)];
/** The height of the level ground, just under the room's lowest corner. */
export const GROUND = toLevel([ROOM.right + THICK, 0, -THICK])[2] - 0.1;

const ease = (t) => t * t * (3 - 2 * t), clamp = (v) => Math.min(1, Math.max(0, v));
/** Turning the picture to true level and back, s from 0 to 1. */
export const level = (s) => ease(clamp(s * 3.6)) - ease(clamp(s * 3.6 - 2.6));
