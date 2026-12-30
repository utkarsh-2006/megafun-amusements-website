/**
 * The Beuchet Chair's arrangement. The viewpoint stands above the origin; x runs right, y away from the visitor, z up.
 * The front legs, the rails and the right rear post are near. The seat and the back are farther away and larger: every far point lies on the same line
 * of sight as the point where the eye believes it to be, FAR times as far away. From this one spot the two parts are one chair. Nobody is scaled.
 * Fitted to the company's photograph, assuming an ordinary adult height; the real sizes are not known, so none of these figures is a specification.
 */
export const EYE = [0, 0, 1.2748], TILT = 0.09, ROLL = -0.0074, LENS = 363.83; // LENS: focal length, in pixels of the 282 x 500 photograph
export const FAR = 1.26657, SEAT = 0.52095; // SEAT: how high the seat seems to be
export const real = (p) => p.map((v, i) => EYE[i] + (v - EYE[i]) * FAR);
export const believed = (p) => p.map((v, i) => EYE[i] + (v - EYE[i]) / FAR);
/** Feet of the near posts: front left, front right, rear right. */
export const NEAR = [[-0.2193, 1.762], [0.3275, 1.597], [0.6538, 2.2278]];
/** The far seat's corners, front left first; the far back's top and lower edge, left then right. */
export const FAR_SEAT = [[-0.2526, 2.3534, 0.32], [0.4524, 2.0056, 0.32], [0.7912, 2.7944, 0.32], [-0.0049, 3.192, 0.32]];
export const FAR_BACK = { top: [[0.0018, 3.192, 1.237], [0.7764, 2.7944, 1.1633]], low: [[-0.002, 3.192, 0.7104], [0.7835, 2.7944, 0.7591]] };
/** The two people: where, and which way they face. SIZE is the same for both. */
export const SIZE = 1.0119;
export const STAND = { at: [-0.4165, 1.6686, 0], heading: -1.08210 }, SIT = { at: [0.2902, 2.8297, 0.322], heading: -1.67299 };

const ease = (t) => t * t * (3 - 2 * t), clamp = (v) => Math.min(1, Math.max(0, v));
/** Stepping aside and back, s from 0 to 1: how far the eye is from the viewpoint, as a share of the step. */
export const step = (s) => ease(clamp(s * 3.2)) - ease(clamp(s * 3.2 - 2.2));
