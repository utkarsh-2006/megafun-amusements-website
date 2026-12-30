/**
 * The Clone Room arrangement. Metres: the two mirrors meet in an upright corner at x = y = 0 and open towards the viewer (-y), one on each side; z up.
 * A line of sight that meets a mirror goes straight on into a mirrored copy of the room, so the reflections are the room itself, folded over: once for
 * every mirror met on the way, three times at most. Fitted to the company's photograph, assuming a guest of ordinary height. The angle is our reading
 * of that photograph and the real sizes are not known, so none of these figures is a specification.
 */
export const HALF_ANGLE = Math.PI / 6, HIGH = 2.5, LONG = 2.54, JOINT = 1.27;
export const TABLE = { r: 0.797, z: 0.782 };
/** The two light tubes under the ceiling: how far in front of the corner, and half their length. */
export const TUBES = [{ y: -0.953, half: 0.505 }, { y: -0.5, half: 0.253 }];
/** Where the guest stands, and how far a hand can move them to either side. */
export const GUEST = -0.92, REACH = 0.27;
/** The room in front of the mirrors, which the photograph hardly shows: half its width, and its far wall. */
export const ROOM = { x: 3.1, y: -5.6 };

/** Along a mirror (or its image) that stands at this angle from straight ahead. */
export const dir = (a) => [Math.sin(a), -Math.cos(a)];
/** A point on the mirror on side s (-1 left, 1 right): `r` from the corner, `off` in front of the glass. */
export const along = (s, r, off = 0) => { const d = dir(s * HALF_ANGLE); return [d[0] * r - s * Math.cos(HALF_ANGLE) * off, d[1] * r - Math.sin(HALF_ANGLE) * off]; };
const fold = (a) => { const [x, y] = dir(a); return [2 * x * x - 1, 2 * x * y, 2 * x * y, 2 * y * y - 1]; }; // columns first
const times = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3]];
/** The room, and its six copies: how many mirrors a line of sight meets, on which side the first one is, and the fold that makes the copy. */
export const COPIES = [{ n: 0, s: 1, m: [1, 0, 0, 1] }];
for (const s of [-1, 1]) { let m = [1, 0, 0, 1]; for (let n = 1; n <= 3; n++) { m = times(m, fold((n % 2 ? s : -s) * HALF_ANGLE)); COPIES.push({ n, s, m }); } }
export const place = (m, [x, y, z]) => [m[0] * x + m[2] * y, m[1] * x + m[3] * y, z];
/** Back from a copy into the room (a fold undoes itself; two of them turn back). */
export const home = (m, [x, y, z]) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y, z];

const turn = (a, b) => a[0] * b[1] - a[1] * b[0];
/** Does the straight line from the eye to w cross the mirror (or image of one) at this angle, inside its real edges? */
export function meets(a, eye, w) { const d = dir(a), p = turn(d, eye), q = turn(d, w); if (p * q >= 0) return false; const t = p / (p - q), r = d[0] * (eye[0] + (w[0] - eye[0]) * t) + d[1] * (eye[1] + (w[1] - eye[1]) * t), z = eye[2] + (w[2] - eye[2]) * t; return r > 0 && r < LONG && z > 0 && z < HIGH; }
/** Is a point of a copy really seen: the line crosses exactly the mirrors of that copy. The shaders use the same rule (SEEN). */
export function visible({ n, s }, eye, w) {
  const A = HALF_ANGLE; if (!n) return !meets(A, eye, w) && !meets(-A, eye, w); if (turn(dir(A * s), eye) * s >= 0 || meets(-A * s, eye, w)) return false; // behind this mirror, or behind the other one
  for (let k = 0; k < n; k++) if (!meets(s * A * (1 + 2 * k), eye, w)) return false; return n === 3 || !meets(s * A * (1 + 2 * n), eye, w);
}
const f = (v) => v.toFixed(5);
export const SEEN = `uniform vec3 uE;uniform int uN;uniform float uS;float turn(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
bool meets(float a,vec3 w){vec2 d=vec2(sin(a),-cos(a));float p=turn(d,uE.xy),q=turn(d,w.xy);if(p*q>=0.)return false;vec3 x=mix(uE,w,p/(p-q));float r=dot(d,x.xy);return r>0.&&r<${f(LONG)}&&x.z>0.&&x.z<${f(HIGH)};}
bool visible(vec3 w){const float A=${f(HALF_ANGLE)};if(uN==0)return !meets(A,w)&&!meets(-A,w);if(turn(vec2(sin(A*uS),-cos(A)),uE.xy)*uS>=0.||meets(-A*uS,w))return false;for(int k=0;k<uN;k++)if(!meets(uS*A*(1.+2.*float(k)),w))return false;return uN==3||!meets(uS*A*(1.+2.*float(uN)),w);}`;
