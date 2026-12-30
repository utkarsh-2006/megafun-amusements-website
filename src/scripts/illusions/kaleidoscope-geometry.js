/**
 * The Kaleidoscope arrangement. Metres: three equal mirrors face each other and form an open tube, point up. It runs along y from the viewer's end (-LEN)
 * to the guest's end (0), its base at z = 0. Three equal mirrors fold the world into triangles that fill the plane without gaps, so a line of sight that
 * meets a mirror goes straight on into the next triangle, where everything is folded over once more. Fitted to the company's photograph, assuming a head
 * of ordinary width. The arrangement is our reading of that photograph and the real sizes are not known, so none of these figures is a specification.
 */
export const S = 0.41, H = S * Math.sqrt(3) / 2, LEN = 0.95;
/** How far the guest moves to either side. */
export const REACH = 0.085;
/** The corners of the opening, across and up, and its middle. */
export const CORNERS = [[-S / 2, 0], [S / 2, 0], [0, H]], MIDDLE = [0, H / 3];
const R3 = Math.sqrt(3), f = (v) => v.toFixed(5);

const fold = (a, b) => { const x = (b[0] - a[0]) / S, y = (b[1] - a[1]) / S, m = [2 * x * x - 1, 2 * x * y, 2 * x * y, 2 * y * y - 1]; return { m, t: [a[0] - m[0] * a[0] - m[2] * a[1], a[1] - m[1] * a[0] - m[3] * a[1]] }; }; // columns first
/** Where a copy shows a point of the opening's plane. */
export const lay = ({ m, t }, [x, z]) => [m[0] * x + m[2] * z + t[0], m[1] * x + m[3] * z + t[1]];
/** Back from a copy into the real tube. */
export const back = ({ m, t }, [x, z]) => { x -= t[0]; z -= t[1]; return [m[0] * x + m[1] * z, m[2] * x + m[3] * z]; };
const times = (a, b) => ({ m: [a.m[0] * b.m[0] + a.m[2] * b.m[1], a.m[1] * b.m[0] + a.m[3] * b.m[1], a.m[0] * b.m[2] + a.m[2] * b.m[3], a.m[1] * b.m[2] + a.m[3] * b.m[3]], t: lay(a, b.t) });
const SIDES = CORNERS.map((a, i) => fold(a, CORNERS[(i + 1) % 3]));
/** The real scene (n = 0) and its copies: folded over a side of the triangle, again and again, farther out than any picture here reaches. n: how many mirrors. */
export const COPIES = [{ n: 0, m: [1, 0, 0, 1], t: [0, 0] }];
const key = (c) => c.map((v) => Math.round(v * 1e3)).join(), met = new Set([key(MIDDLE)]);
for (let i = 0; i < COPIES.length; i++) for (const side of SIDES) { const q = times(COPIES[i], side), c = lay(q, MIDDLE), k = key(c); if (met.has(k) || Math.hypot(c[0], c[1] - MIDDLE[1]) > S * 6.6) continue; met.add(k); COPIES.push({ ...q, n: COPIES[i].n + 1 }); }

/** Is a point of the opening's plane inside the triangle? */
export const inside = ([x, z]) => z > 0 && R3 * (S / 2 - Math.abs(x)) > z;
const within = (e) => e[1] > -LEN && e[1] < 0 && inside([e[0], e[2]]);
/** Is a point of a copy really seen: the straight line from the eye leaves the tube through this copy's own triangle. Lines that never enter the tube show the real scene. The shaders use the same rule (SEEN); uEdge lets the thin lines on the edges between two triangles be drawn whole, by both. */
export function visible(copy, e, w) {
  const d = w.map((v, i) => v - e[i]), far = d[1] > 0 ? 0 : -LEN, near = d[1] > 0 ? -LEN : 0;
  if (!within(e)) { const a = (near - e[1]) / d[1]; if (!(a > 0 && a < 1 && inside([e[0] + d[0] * a, e[2] + d[2] * a]))) return !copy.n; }
  let b = (far - e[1]) / d[1]; b = b > 0 ? Math.min(b, 1) : 1; return inside(back(copy, [e[0] + d[0] * b, e[2] + d[2] * b]));
}
export const SEEN = `uniform vec3 uE;uniform mat2 uM;uniform vec2 uT;uniform int uN;uniform float uEdge;bool within(vec2 p,float g){return p.y>-g&&${f(R3)}*(${f(S / 2)}-abs(p.x))+2.*g>p.y;}bool inside(vec2 p){return within(p,0.);}
bool visible(vec3 w){vec3 d=w-uE;float far=d.y>0.?0.:${f(-LEN)},near=d.y>0.?${f(-LEN)}:0.;if(!(uE.y>${f(-LEN)}&&uE.y<0.&&inside(uE.xz))){float a=(near-uE.y)/d.y;if(!(a>0.&&a<1.&&inside(uE.xz+d.xz*a)))return uN==0;}float b=(far-uE.y)/d.y;b=b>0.?min(b,1.):1.;return within(transpose(uM)*(uE.xz+d.xz*b-uT),uEdge);}`;

const apart = (A, B) => A.some((a, i) => { const b = A[(i + 1) % 3], o = A[(i + 2) % 3], n = [b[1] - a[1], a[0] - b[0]], s = Math.sign(n[0] * (o[0] - a[0]) + n[1] * (o[1] - a[1])); return B.every((p) => s * (n[0] * (p[0] - a[0]) + n[1] * (p[1] - a[1])) <= 0); });
/** The copies that can show in a picture: those whose triangle is in the part of the far opening that the eye can reach. `at` gives a point's place in the picture, -1 to 1. */
export function wanted(e, at) {
  if (within(e)) return COPIES.filter((c) => { if (!c.n) return true; const q = CORNERS.map((p) => { const [x, z] = lay(c, p); return at([x, 0, z]); }); return ![0, 1].some((k) => q.every((p) => p[k] < -1) || q.every((p) => p[k] > 1)); });
  if (e[1] >= -LEN && e[1] <= 0) return [COPIES[0]]; const [near, far] = e[1] < 0 ? [-LEN, 0] : [0, -LEN], k = (far - e[1]) / (near - e[1]), Q = CORNERS.map((p) => [e[0] + (p[0] - e[0]) * k, e[2] + (p[1] - e[2]) * k]);
  return COPIES.filter((c) => { if (!c.n) return true; const T = CORNERS.map((p) => lay(c, p)); return !apart(Q, T) && !apart(T, Q); });
}
