/**
 * Kaleidoscope viewer: WebGL 2, no libraries. One guest looks into an open tube of three equal mirrors, with coloured light behind. The reflections are
 * true: the scene is drawn again, folded over a side of the triangle for every mirror a line of sight meets, and each point is kept only where that
 * line really leaves the tube through that copy's triangle (`visible`). Nothing is placed or painted to look like a reflection.
 */
import { read, toolbox, TONE, frustum, seen, basis, mix, ease, clamp, dot } from './kit.js';
import { S, H, LEN, REACH, CORNERS, MIDDLE, SEEN, back, visible, wanted } from './kaleidoscope-geometry.js';

export const TIMES = { view: 2, play: 5 };
const HOME = { az: 0.72, el: 0.20 }, LIMIT = { low: -0.25, high: 1.2 }, PAPER = [0.957, 0.957, 0.973], PALE = [0.990, 0.990, 1.089], v3 = (a) => `vec3(${a.map((v) => v.toFixed(5))})`;

/** Every point is worked out in the real scene (vP, vN, seen from uL), then folded into its copy (vW, seen from uE). */
const FOLD = `uniform mat4 uVP;uniform mat2 uM;uniform vec2 uT;out vec3 vP,vN,vW;void lay(vec3 p,vec3 n){vP=p;vN=n;vW=vec3(uM*p.xz+uT,p.y).xzy;gl_Position=uVP*vec4(vW,1.);}`;
const HEAD = `in vec3 vP,vN,vW;uniform vec3 uL;uniform float uOut;out vec4 o;${TONE}${SEEN}
/** What a mirror takes from the light, and the faint veil it adds, once for every reflection. */
void give(vec3 c,float a){float n=float(uN);c=mix(c*pow(vec3(.865,.905,.890),vec3(n)),mix(vec3(.30,.33,.36),vec3(.62,.67,.69),uOut),1.-pow(.965,n));o=vec4(tone(c,gl_FragCoord.xy),a);}`;

/** The guest carries two lights, both worked out beforehand: the coloured one at the opening, and plain daylight for the view from outside. */
const BODY_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aL;uniform float uSide,uOut,uLight;out vec3 vC,vQ,vL;flat out int vK;${FOLD}
void main(){vQ=aP/16000.;vC=aC.rgb*aC.rgb;vK=int(aC.a*255./36.+.5);vL=mix(aL.rgb*aL.rgb*1.65,vec3(aL.a*aL.a)*1.75,uOut)*uLight;lay(vQ+vec3(uSide,0.,0.),aN);}`;
const BODY_F = `in vec3 vC,vQ,vL;flat in int vK;${HEAD}
float hash(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),w=fract(x);w=w*w*(3.-2.*w);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),w.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),w.x),w.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),w.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),w.x),w.y),w.z);}
void main(){if(!visible(vW))discard;vec3 n=normalize(vN),v=normalize(uL-vP),c=vC,l=vL*.93+vec3(.050,.052,.064)*(.7+.3*n.z);float k=dot(l,vec3(.333)),px=length(fwidth(vQ)),e=pow(1.-max(dot(n,v),0.),4.),s=0.;vec3 h=normalize(normalize(mix(vec3(-.35,-.90,.62),vec3(-1.4,-1.6,2.4),uOut)-vP)+v);float d=max(dot(n,h),0.);
 if(vK==0||vK==5){c*=1.+(noise(vQ*90.)-.5)*.07;s=.040*pow(d,24.)+.022*pow(d,7.);c=mix(c,c*vec3(1.22,.92,.84),e*.5);if(vK==5)s+=.05*pow(d,40.);}
 else if(vK==1){float a=atan(vQ.x,-vQ.y+.16),w=noise(vec3(a*70.,vQ.z*9.,vQ.y*22.));c*=.75+.5*w;s=(.06*pow(d,20.)+.02*pow(d,6.))*(.6+.8*w);}
 else if(vK==2||vK==6){float fine=1.-smoothstep(.0003,.0007,px),q=vQ.z*2700.,g=(abs(n.x)>abs(n.y)?vQ.y:vQ.x)*2900.;c*=1.+(vK==2?.08*sin(g+1.4*sin(q*.5))*sin(q):.16*sin(g+q))*fine;c*=1.+(noise(vQ*55.)-.5)*.07;s=e*.05;}
 else if(vK==3){s=.9*pow(d,420.)+.05*pow(d,20.);c*=.9;}
 vec3 glow=mix(vec3(.10,.20,.70),vec3(.45),uOut);c=c*l+k*(s+.006)+e*(.05+.25*k)*glow*.30;c=mix(c,${v3(PALE)},uOut*smoothstep(-.10,-.45,vP.z));give(c,1.);}`;

/** Coloured light behind the guest, out of focus, in the colours of the photograph: soft shards of blue and violet with some pink and orange. */
const PLANE_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;${FOLD}void main(){lay(aP,aN);}`;
const LIGHT_F = `uniform float uA;${HEAD}
vec3 hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
vec3 dye(float k){return k<.36?vec3(.020,.115,.86):k<.56?vec3(.055,.36,.98):k<.76?vec3(.24,.065,.74):k<.85?vec3(.015,.025,.16):k<.93?vec3(.95,.085,.34):vec3(1.,.42,.045);}
/** Shards: each belongs to the nearest seed, measured along three slanting directions, with soft edges. */
vec3 shards(vec2 p,float soft){vec2 g=floor(p);vec3 c=vec3(0.);float s=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 q=g+vec2(i,j);vec3 r=hash(q);vec2 d=p-q-r.xy;float a=r.z*6.283,x=cos(a),y=sin(a);d=mat2(x,-y,y,x)*d;float m=max(max(-d.y,.866*d.x+.5*d.y),-.866*d.x+.5*d.y)+.10*length(d),w=exp(-m*soft);c+=w*dye(fract(r.x*7.3+r.z*3.1))*(.55+.9*r.y+.5*d.y);s+=w;}return c/s;}
void main(){if(!visible(vW))discard;vec2 q=abs(vN.y)>.5?vP.xz:abs(vN.x)>.5?vec2(vP.y+3.1,vP.z):vec2(vP.x,vP.y+5.3);q=mat2(.94,.34,-.34,.94)*q;vec3 c=mix(shards(q*vec2(2.1,2.6)+3.,16.),shards(q*vec2(4.6,5.4)+11.,14.),.38);float k=dot(c,vec3(.3,.5,.2));c=c*(.62+1.05*k)+vec3(.10,.16,.24)*smoothstep(.35,.9,k);give(c*1.12,uA);}`;
/** The mirrors' plain backs, their pale edges and the dark joints. The fourth colour value: 1 keeps its colour, 0 is lit. */
const SOLID_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;out vec4 vC;${FOLD}void main(){vC=aC;lay(aP,aN);}`;
const SOLID_F = `in vec4 vC;${HEAD}
void main(){if(!visible(vW))discard;vec3 n=normalize(vN),v=normalize(uL-vP),h=normalize(normalize(vec3(-1.4,-2.2,2.6)-vP)+v);float l=.40+.32*(n.z*.5+.5)+.36*max(0.,dot(n,normalize(vec3(-.40,-.55,.74))))+.10*max(0.,n.x);l*=.88+.24*smoothstep(-.02,.36,vP.z);vec3 c=vC.rgb;if(vC.a<.5)c=c*l+.045*pow(max(dot(n,h),0.),26.)+.05*pow(1.-max(dot(n,v),0.),4.);give(c,1.);}`;
/** Beyond the arrangement, seen from outside: paper (PALE, which TONE turns into PAPER). A mirror tints it like everything else. */
const SKY_F = `${HEAD}void main(){if(!visible(vW))discard;give(${v3(PALE)},1.);}`;

/** @param placed told where the labels belong, in pixels of the stage ({ eye, box, exact, on }), at every picture. @param around the labels' sizes and what they must keep clear of. */
export async function createViewer(canvas, { url, signal, fresh, onLost = () => {}, placed = () => {}, around = () => null }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' }); if (!gl) throw new Error('WebGL 2 is not available');
  const { head, get } = await read(url, { signal, cache: fresh ? 'reload' : 'default' }); if (signal?.aborted) throw new Error('Closed while loading');
  const box = toolbox(gl), { program, shape } = box, U8 = gl.UNSIGNED_BYTE, BODY = program(BODY_V, BODY_F), LIGHT = program(PLANE_V, LIGHT_F), SOLID = program(SOLID_V, SOLID_F), SKY = program(PLANE_V, SKY_F);
  /** The one guest, and the same guest with fewer points for reflections that are small and dim. */
  const [guest, distant] = ['g', 'h'].map((k) => shape([[get(k + 'p', Int16Array), 3, gl.SHORT], [get(k + 'n', Int8Array), 3, gl.BYTE, true], [get(k + 'c', Uint8Array), 4, U8, true], [get(k + 'l', Uint8Array), 4, U8, true]], get(k + 'f', Uint16Array)));

  const build = (add) => { const P = [], N = [], C = []; add((q, n, c) => { for (let i = 1; i < q.length - 1; i++) for (const k of [0, i, i + 1]) { P.push(...q[k]); N.push(...n); if (c) C.push(...c); } }); return shape([[new Float32Array(P), 3], [new Float32Array(N), 3], ...(C.length ? [[new Float32Array(C), 4]] : [])]); };
  const out = ([x, z], d) => { const a = x - MIDDLE[0], b = z - MIDDLE[1], m = Math.hypot(a, b); return [x + a / m * d, z + b / m * d]; };
  /** A bar along y with this outline, across and up. */
  const bar = (q, o, y0, y1, c, tip = c) => { const mx = o.reduce((s, p) => s + p[0], 0) / o.length, mz = o.reduce((s, p) => s + p[1], 0) / o.length; o.forEach((a, i) => { const b = o[(i + 1) % o.length]; let n = [b[1] - a[1], a[0] - b[0]]; const k = Math.hypot(...n) || 1, s = n[0] * (a[0] - mx) + n[1] * (a[1] - mz) < 0 ? -1 : 1; n = n.map((v) => v / k * s); q([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], [n[0], 0, n[1]], c); }); for (const [y, s] of [[y0, -1], [y1, 1]]) q(o.map((p) => [p[0], y, p[1]]), [0, s, 0], tip); };
  const BACK = [0.40, 0.40, 0.46, 0], GLASS = [0.60, 0.74, 0.74, 0], TIP = [0.24, 0.24, 0.29, 0], JOINT = [0.030, 0.032, 0.040, 1], EDGE = [0.52, 0.60, 0.62, 1];
  const backs = build((q) => CORNERS.forEach((a, i) => { const b = CORNERS[(i + 1) % 3]; bar(q, [out(a, 0.0006), out(b, 0.0006), out(b, 0.008), out(a, 0.008)], -LEN, 0, GLASS); bar(q, [out(a, 0.008), out(b, 0.008), out(b, 0.024), out(a, 0.024)], -LEN, 0, BACK, TIP); }));
  const joints = build((q) => CORNERS.forEach((a, i) => { // a dark joint in each corner, a pale edge round the guest's end
    const b = CORNERS[(i + 1) % 3], c = CORNERS[(i + 2) % 3], u = [(b[0] - a[0]) / S, (b[1] - a[1]) / S], w = [(c[0] - a[0]) / S, (c[1] - a[1]) / S], A = out(a, -0.0004), n = [MIDDLE[0] - (a[0] + b[0]) / 2, MIDDLE[1] - (a[1] + b[1]) / 2], m = Math.hypot(...n), at = (p, h) => [p[0] + n[0] / m * h, p[1] + n[1] / m * h];
    bar(q, [A, [A[0] + u[0] * 0.0018, A[1] + u[1] * 0.0018], [A[0] + w[0] * 0.0018, A[1] + w[1] * 0.0018]], -LEN + 0.002, -0.0005, JOINT); bar(q, [at(a, -0.0009), at(b, -0.0009), at(b, 0.0009), at(a, 0.0009)], -0.003, -0.0004, EDGE);
  }));
  const hall = build((q) => { const X = 2.1, Y = 1.7, y = 0.02, a = -1.31, b = 1.4; q([[-X, Y, a], [X, Y, a], [X, Y, b], [-X, Y, b]], [0, -1, 0]); q([[-X, y, a], [X, y, a], [X, Y, a], [-X, Y, a]], [0, 0, 1]); q([[-X, y, b], [X, y, b], [X, Y, b], [-X, Y, b]], [0, 0, -1]); for (const s of [-1, 1]) q([[s * X, y, a], [s * X, Y, a], [s * X, Y, b], [s * X, y, b]], [-s, 0, 0]); });
  const sky = build((q) => { const k = 9; for (const s of [-k, k]) { q([[s, -k, -k], [s, k, -k], [s, k, k], [s, -k, k]], [1, 0, 0]); q([[-k, s, -k], [k, s, -k], [k, s, k], [-k, s, k]], [1, 0, 0]); q([[-k, -k, s], [k, -k, s], [k, k, s], [-k, k, s]], [1, 0, 0]); } });

  const calm = matchMedia('(prefers-reduced-motion: reduce)'), st = { view: 0, side: 0, ...HOME }; let wantView = 0, playing = 0, raf = 0, last = 0, dead = false, visibleNow = true, first = true, frames = 0, held = false, parked = false, pick = [], band = null, drawn = 0, shown = 0;

  /** Fits the arrangement, seen from outside, into the clear part of the picture: under the message, above the buttons, with room for the labels. */
  function fit(lens, e, w, h) {
    const room = wantView && around(); if (room) { const [m, ...b] = room.keep; band = [m[3] / h, Math.min(1, ...b.map((r) => r[1] / h)), (Math.max(...room.sizes.map((s) => s[1])) + 14) / h, 10 / w]; } if (!band) band = [0.09, 0.9, 0.06, 0.02];
    const vp = frustum(lens, e, [w / h, 1, 0, 0]), q = CORNERS.flatMap(([x, z]) => [[x, -LEN, z], [x, 0, z]]); for (const x of [-0.34, 0.34]) q.push([x, 0.22, -0.32]); for (const x of [-0.18, 0.18]) q.push([x, 0.06, 0.33], [x, 0.26, 0.33]);
    const s = q.map((p) => seen(vp, p)), xs = s.map((p) => p[0] * w / h), ys = s.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), top = 1 - 2 * (band[0] + band[2]), low = 1 - 2 * band[1] + 2 * 12 / h, k = Math.max((y1 - y0) / (top - low), (x1 - x0) / (2 * (1 - 2 * band[3]) * w / h));
    return [k, (x0 + x1) / 2, (y0 + y1) / 2 - k * (top + low) / 2];
  }
  function camera() {
    const A = canvas.width / canvas.height, t = ease(st.view), d = 3.4, C = [0, -0.32, 0.10], far = [C[0] + d * Math.cos(st.el) * Math.sin(st.az), C[1] - d * Math.cos(st.el) * Math.cos(st.az), C[2] + d * Math.sin(st.el)];
    const e = [0, -LEN + 0.012, 0.150].map((v, i) => mix(v, far[i], t)), to = [0, 0, 0.150].map((v, i) => mix(v, C[i], t)), [s, x, y] = t ? fit(basis(far, C), far, canvas.clientWidth || canvas.width, canvas.clientHeight || canvas.height) : [0, 0, 0], hh = mix(0.40, s, t);
    return { e, vp: frustum(basis(e, to), e, [hh * A, hh, x * t, y * t], 0.008, 30) };
  }
  function draw() {
    const { e, vp } = camera(), away = clamp(ease(st.view) * 3, 0, 1), list = wanted(e, (p) => seen(vp, p)); shown = list.length; drawn = 0;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(...PAPER, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const use = ({ p, u }, things, edge = 0) => { gl.useProgram(p); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform3fv(u.uE, e); gl.uniform1f(u.uOut, away); gl.uniform1f(u.uLight, head.scale); gl.uniform1f(u.uSide, st.side); gl.uniform1f(u.uA, 1 - away); gl.uniform1f(u.uEdge, edge); for (const c of list) { const [x, z] = back(c, [e[0], e[2]]); gl.uniform1i(u.uN, c.n); gl.uniformMatrix2fv(u.uM, false, c.m); gl.uniform2fv(u.uT, c.t); gl.uniform3f(u.uL, x, e[1], z); for (const t of things(c)) { t.draw(); drawn += t.n / 3; } } };
    use(BODY, ({ n }) => [n < 3 ? guest : distant]); use(SOLID, ({ n }) => (n ? [] : [backs])); use(SOLID, () => [joints], 0.003); if (away) use(SKY, () => [sky]);
    if (away < 1) { if (away) { gl.enable(gl.BLEND); gl.depthMask(false); } use(LIGHT, () => [hall]); gl.disable(gl.BLEND); gl.depthMask(true); } // the coloured light fades as the view leaves the tube
    frames++; label(vp, e); return { share: (p) => { const [x, y] = seen(vp, p); return [x / 2 + 0.5, 0.5 - y / 2]; } };
  }
  /** Does the tube stand between the eye and this point? */
  const hidden = (e, p) => { let a = 0, b = 1; const d = p.map((v, i) => v - e[i]), cut = (n, k) => { const s = dot(n, e) - k, v = dot(n, d); if (Math.abs(v) < 1e-9) { if (s > 0) a = 2; } else if (v > 0) b = Math.min(b, -s / v); else a = Math.max(a, -s / v); }, r = Math.sqrt(3) / 2; cut([0, 1, 0], 0); cut([0, -1, 0], LEN); cut([0, 0, -1], 0); cut([r, 0, 0.5], r * S / 2); cut([-r, 0, 0.5], r * S / 2); return a < b; };
  /** Is the first point inside the outline of the rest? */
  const amid = ([p, ...q]) => { const a = q.map((v) => Math.atan2(v[1] - p[1], v[0] - p[0])).sort((x, y) => x - y); let g = a[0] + 2 * Math.PI - a[a.length - 1]; for (let i = 1; i < a.length; i++) g = Math.max(g, a[i] - a[i - 1]); return g < Math.PI; };
  /** Each label takes the clear place nearest to what it names: never on the guest's face, on the other label, on the message or on a button. */
  function label(vp, e) {
    const room = around(); if (!room || st.view < 1) return placed({ on: false }); const w = canvas.clientWidth, h = canvas.clientHeight, at = (p) => { const [x, y] = seen(vp, p); return [(x / 2 + 0.5) * w, (0.5 - y / 2) * h]; };
    const about = (r, ys, zs) => { const q = [-r, r].flatMap((x) => ys.flatMap((y) => zs.map((z) => at([st.side + x, y, z])))), a = q.map((p) => p[0]), b = q.map((p) => p[1]); return [Math.min(...a), Math.min(...b), Math.max(...a), Math.max(...b)]; }, over = (a, b, m = 3) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) + m > 0 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) + m > 0;
    const face = about(0.1, [0.05, 0.26], [0.03, 0.31]), body = about(0.36, [0, 0.34], [-0.3, 0.31]), ends = CORNERS.flatMap(([x, z]) => [-LEN, 0].map((y) => at([x, y, z]))), front = CORNERS.flatMap(([x, z]) => [-LEN, -0.12].map((y) => at([x, y, z]))), tube = [Math.min(...front.map((p) => p[0])), Math.min(...front.map((p) => p[1])), Math.max(...front.map((p) => p[0])), Math.max(...front.map((p) => p[1]))], away = hidden(e, [st.side, 0.14, 0.2]);
    const onTube = (b) => [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]], [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]].some((p) => amid([p, ...ends]));
    const spots = ([lw, lh], i) => { const [x0, y0, x1, y1] = i ? tube : face, c = (x0 + x1) / 2, y = (y0 + y1) / 2, all = [[c - lw / 2, y0 - lh - 8, 0], [c + 6, y0 - lh - 6, 1], [c - lw - 6, y0 - lh - 6, 1], [x1 + 10, y - lh / 2, 1.5], [x0 - lw - 10, y - lh / 2, 1.5], [c - lw / 2, y1 + 10, 2], [x1 + 10, y0, 2], [x0 - lw - 10, y0, 2], [c - lw / 2, y0 - 2 * lh - 14, 3], [c - lw / 2, body[3] + 8, 4], [body[2] + 8, y, 4], [body[0] - lw - 8, y, 4]]; if (!i) all.push([(body[0] + body[2] - lw) / 2, (body[1] + body[3]) / 2, 3], [body[2] - lw, body[1] - lh - 6, 3], [body[0], body[1] - lh - 6, 3]); return all; };
    const places = room.sizes.map((z, i) => spots(z, i).map(([x, t, k], j) => { const X = clamp(x, 6, w - z[0] - 6), T = clamp(t, 6, h - z[1] - 4), b = [X, T, X + z[0], T + z[1]]; return { b, j, k: k + (Math.abs(X - x) + Math.abs(T - t)) * 0.05 - (pick[i] === j ? 0.6 : 0) + (over(b, face) ? (away ? 14 : 30) : 0) + (!i && onTube(b) ? 20 : 0) + (i && over(b, body) ? 4 : 0) + 30 * room.keep.filter((q) => over(b, q, 6)).length }; }));
    let best = Infinity, chosen; for (const p of places[0]) for (const q of places[1]) { const k = p.k + q.k + (over(p.b, q.b) ? 30 : 0); if (k < best) { best = k; chosen = [p, q]; } }
    pick = chosen.map((p) => p.j); placed({ eye: chosen[0].b, box: chosen[1].b, exact: true, on: true });
  }
  function render() { const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr); if (!w || !h) return; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } draw(); }
  const ask = () => { if (!dead && !raf && visibleNow) raf = requestAnimationFrame(tick); };
  function tick(now) {
    raf = 0; if (dead || gl.isContextLost()) return; const dt = last ? Math.min(50, now - last) / 1000 : 0; last = now; let more = false; const d = wantView - st.view;
    if (d) { const s = calm.matches ? 1 : dt / TIMES.view; st.view = Math.abs(d) <= s ? wantView : st.view + Math.sign(d) * s; more = true; }
    if (playing) { playing = Math.max(0, playing - dt / TIMES.play); const q = 1 - playing; st.side = playing ? REACH * Math.sin(q * 4 * Math.PI) * Math.min(1, q * 6, (1 - q) * 6) : 0; more = true; }
    else if (st.side && !held && !parked) { st.side *= calm.matches ? 0 : Math.exp(-dt * 4); if (Math.abs(st.side) < 0.0006) st.side = 0; more = true; }
    render(); if (more) ask(); else last = 0;
  }

  const pts = new Map(), down = (e) => { if (e.button > 0 || pts.size) return; pts.set(e.pointerId, [e.clientX, e.clientY]); held = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } };
  const move = (e) => { const p = pts.get(e.pointerId); if (!p) return; const x = e.clientX - p[0], y = e.clientY - p[1]; if (wantView) api.turn(-x * 0.006, y * 0.005); else { playing = 0; parked = false; st.side = clamp(st.side + x * 0.5 / canvas.clientWidth, -REACH, REACH); ask(); } pts.set(e.pointerId, [e.clientX, e.clientY]); }, up = (e) => { pts.delete(e.pointerId); held = pts.size > 0; ask(); };
  const keys = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }, key = (e) => { if (e.ctrlKey || e.metaKey || e.altKey || !keys[e.key] || !wantView) return; api.turn(...keys[e.key]); e.preventDefault(); };
  const lost = (e) => { e.preventDefault(); if (dead) return; dead = true; onLost(); };
  const on = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['keydown', key], ['webglcontextlost', lost]]; on.forEach((a) => canvas.addEventListener(...a));
  const ro = new ResizeObserver(() => { if (dead) return; if (first) { first = false; ask(); } else render(); }), io = new IntersectionObserver((e) => { visibleNow = e[e.length - 1].isIntersecting; last = 0; ask(); }); ro.observe(canvas); io.observe(canvas);

  const api = {
    /** The guest moves to one side, to the other, and back. Where motion is reduced, each press is the next of those places, at once. */
    play() { if (calm.matches) { st.side = st.side > 0 ? -REACH : st.side < 0 ? 0 : REACH; parked = !!st.side; } else if (!playing) playing = 1; ask(); return true; },
    /** false: at the viewpoint. true: the whole arrangement. */
    outside(v) { wantView = +v; if (v) Object.assign(st, HOME); pts.clear(); held = false; ask(); },
    turn(a, b) { if (!wantView) return; st.az += a; if (Math.abs(st.az) > Math.PI) st.az -= Math.sign(st.az) * 2 * Math.PI; st.el = clamp(st.el + b, LIMIT.low, LIMIT.high); ask(); },
    get busy() { return !!raf; }, get stats() { return { ...st, playing, frames, copies: shown, triangles: drawn, error: gl.getError() }; }, render,
    lab: { st, draw, camera, gl, visible, hold(o) { Object.assign(st, o); if ('view' in o) wantView = Math.round(o.view); parked = !!st.side; render(); } },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); on.forEach(([k, h]) => canvas.removeEventListener(k, h)); box.free(); gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.width = canvas.height = 1; },
  };
  return api;
}
