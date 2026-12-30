/**
 * The Face Swap arrangement. Metres: x runs right along the mirrors, y away from the near guest, z up. Level mirror strips stand in the plane y = 0,
 * facing the near guest, with open gaps as high as the strips. Both guests stand equally far from that plane, one on each side, so the near guest's
 * mirror image falls exactly where the far guest stands: every eye that looks sees one guest in the strips and the other through the gaps.
 * Fitted to the company's photograph, assuming a phone of ordinary width. The real sizes are not known, so none of these figures is a specification.
 */
export const STRIP = 0.051914, TOP = 1.626958, STAND = 0.45, EYE = 1.602, HALF = 0.55, THICK = 0.012;
/** Bottom and top of each strip, from the highest down: the five in the photograph, and one more above and below. */
export const ROWS = Array.from({ length: 7 }, (_, i) => { const t = TOP + (1 - i) * 2 * STRIP; return [t - STRIP, t]; });
/** How far the near guest can lean aside by hand, and how far one step back is. */
export const REACH = 0.32, BACK = 0.55;
/** Where the near guest stands, moved aside and stepped back (0 to 1); the far guest stays. */
export const near = (side = 0, back = 0) => [side, -STAND - back * BACK, 0], FAR = [0, STAND, 0];
/** The mirror image of a point. @param {number[]} p */
export const reflect = ([x, y, z]) => [x, -y, z];
