/**
 * The Head on a Platter arrangement. Metres: two walls meet in an upright corner at x = y = 0 and open towards the viewer (-y); z up. `a` is the way
 * along the left wall, `b` along the right one. The table stands square in the corner and two upright mirrors stand between its front legs, square to
 * each other. Fitted to the company's photograph from the size of an ordinary head; the real sizes are not known, so no figure here is a specification.
 */
const Q = Math.SQRT1_2;
export const TABLE = { side: 0.8083872782, high: 0.7756700121, thick: 0.0139918147, b: 0.0093470678, over: 0.003416815, leg: 0.0884109895 }, INSET = 0.0216285562;
export const HOLE = 0.105, RIM = 0.1915, WALL = { long: 5, high: 2.4 }, SHEET = 1.22;
const { side: W, high: H, thick, b: B0, over, leg } = TABLE;
/** The underside of the table top, which is also the upper edge of the mirrors. */
export const UNDER = H - thick;
/** From the walls to the room and back. */
export const pt = (a, b) => [(b - a) * Q, -(a + b) * Q];
/** @param {number[]} p */
export const ab = ([x, y]) => [-(x + y) * Q, (x - y) * Q];
export const MID = pt(W / 2, B0 + W / 2), GUEST = [MID[0] - 0.02, MID[1], -Math.PI / 2], FOOT = pt(W, B0 + W);
/** The two mirrors: how far each stands from the corner, and where it starts and ends along itself, from leg to leg. */
export const MIRRORS = [{ at: W - over - INSET, from: B0 + over + leg, to: B0 + W - over - leg }, { at: B0 + W - over - INSET, from: over + leg, to: W - over - leg }];

/** Which way each mirror looks away from: the direction from the corner to its plane. */
export const NORMALS = [[-Q, -Q], [Q, -Q]];
/** A point as mirror n (1 or 2) shows it; the same step leads back. n = 0 is the room itself. */
export const place = (n, [x, y, z]) => { if (!n) return [x, y, z]; const [p, q] = NORMALS[n - 1], d = 2 * (MIRRORS[n - 1].at - (x * p + y * q)); return [x + d * p, y + d * q, z]; };
/** Does the straight line from the eye to w pass mirror k from the front, inside its real edges? */
export function meets(k, eye, w) {
  const { at, from, to } = MIRRORS[k], e = ab(eye), p = ab(w), x = e[k] - at, y = p[k] - at; if (x <= 0 || y >= 0) return false;
  const t = x / (x - y), s = e[1 - k] + (p[1 - k] - e[1 - k]) * t, z = eye[2] + (w[2] - eye[2]) * t; return s > from && s < to && z > 0 && z < UNDER;
}
/** Is a point of the room (n = 0) or of a mirror's image really seen there? The mirrors turn outwards, so a line of sight meets one at most. */
export const visible = (n, eye, w) => (n ? meets(n - 1, eye, w) : !meets(0, eye, w) && !meets(1, eye, w));

const f = (v) => v.toFixed(6), pair = (k) => `vec2(${f(MIRRORS[0][k])},${f(MIRRORS[1][k])})`;
/** The same rule for the shaders. uGlass turns the mirrors to clear glass, little by little. */
export const SEEN = `uniform vec3 uE;uniform highp int uN;uniform float uGlass;vec3 ab(vec3 p){return vec3(-(p.x+p.y)*${f(Q)},(p.x-p.y)*${f(Q)},p.z);}
bool meets(int k,vec3 w){vec3 e=ab(uE);w=ab(w);if(k==1){e=e.yxz;w=w.yxz;}float x=e.x-${pair('at')}[k],y=w.x-${pair('at')}[k];if(x<=0.||y>=0.)return false;vec3 c=mix(e,w,x/(x-y));return c.y>${pair('from')}[k]&&c.y<${pair('to')}[k]&&c.z>0.&&c.z<${f(UNDER)};}
bool visible(vec3 w){bool clear=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))<uGlass;if(uN==0)return clear||(!meets(0,w)&&!meets(1,w));return !clear&&meets(uN-1,w);}`;
