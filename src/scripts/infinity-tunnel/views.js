/** Places the visitor sees the Infinity Tunnel from. */
export const HOME = { yaw: -43, pitch: 11, dist: 14.5, fov: 27, target: [0, 1.42, 0] };
/** Narrowest shape of stage in which the whole installation fits at the opening distance. */
export const FIT = 1.52;
/** Standing on the walkway, looking along it to the far curtain. The spot never changes; only the gaze does. across: how wide the view is, in degrees. */
export const INSIDE = { yaw: 0, pitch: -5, across: 88 };
export const LIMITS = { minDist: 6.5, maxDist: 19, minPitch: 1.5, maxPitch: 62, lookDown: -58, lookUp: 62 };
/** How fast the drawn wall turns, in degrees a second: a steady pace judged by eye from the footage, for this picture only. */
export const PACE = 48;
