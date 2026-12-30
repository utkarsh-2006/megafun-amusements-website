/**
 * Face Swap viewer: WebGL 2, no libraries. Two guests stand on either side of level mirror strips. The strips show a true reflection: the whole scene is
 * drawn a second time, mirrored in their plane, and kept only inside them. The gaps show what stands behind. Nothing is painted, cut or placed to match.
 */
import { read, toolbox, TONE, LINE_V, LINE_F, strips, frustum, seen, mix, ease, clamp, dot, cross, unit } from './kit.js';
import { ROWS, STRIP, TOP, STAND, EYE, HALF, THICK, REACH, near, FAR } from './face-swap-geometry.js';

export const TIMES = { view: 2, back: 1.1 };
const HOME = { az: -0.62, el: 0.16 }, LIMIT = { low: 0.03, high: 1.2 }, FAR_WALL = 1.7, NEAR_WALL = -2.2, PAPER = 0.957, f = (v) => v.toFixed(4);

/** People: uTurn 1 faces the far side, -1 the near side. The fourth colour value says what a point is made of. */
const BODY_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aL;uniform mat4 uVP;uniform vec3 uAt;uniform float uTurn;out vec3 vN,vC,vL,vP,vQ;flat out int vK;
vec3 way(vec3 p){return vec3(-p.y*uTurn,p.x*uTurn,p.z);}void main(){vQ=aP/16000.;vN=way(aN);vC=aC.rgb*aC.rgb;vL=aL.rgb*aL.rgb;vK=int(aC.a*255./36.+.5);vP=way(vQ)+uAt;gl_Position=uVP*vec4(vP,1.);}`;
const BODY_F = `in vec3 vN,vC,vL,vP,vQ;flat in int vK;uniform vec3 uEye;uniform float uLight,uShow;out vec4 o;${TONE}
float hash(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),w=fract(x);w=w*w*(3.-2.*w);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),w.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),w.x),w.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),w.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),w.x),w.y),w.z);}
void main(){if(uShow<.995&&uShow<fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
 vec3 n=normalize(vN),v=normalize(uEye-vP),l=vL*uLight,c=vC,h=normalize(normalize(vec3(-.75,0.,2.75)-vP)+v);float px=length(fwidth(vQ)),e=pow(1.-max(dot(n,v),0.),4.),s=0.,k=max(dot(l,vec3(.333)),0.);
 if(vK==0||vK==5){float fine=1.-smoothstep(.0006,.0022,px);c*=1.+(noise(vQ*620.)-.5)*.10*fine+(noise(vQ*90.)-.5)*.07;float d=max(dot(n,h),0.);s=vK==5?.10*pow(d,60.)+.03*pow(d,12.):.035*pow(d,26.)+.022*pow(d,7.);s*=1.+(noise(vQ*900.)-.5)*.7*fine;c=mix(c,c*vec3(1.22,.92,.84),e*.5);}
 else if(vK==1){float a=atan(vQ.y,vQ.x+.02),fine=1.-smoothstep(.0008,.003,px),w=noise(vec3(a*70.,vQ.z*9.,vQ.x*22.)),t=noise(vec3(a*230.,vQ.z*14.,vQ.x*60.));c*=.75+.5*w+(t-.5)*.7*fine;float b=dot(n,h)+(w-.5)*.16;s=(.05*pow(max(b,0.),22.)+.02*pow(max(b,0.),6.))*(.55+.9*mix(.5,t,fine));}
 else if(vK==2||vK==6){float fine=1.-smoothstep(.0003,.0007,px),q=vQ.z*2700.,g=(abs(n.x)>abs(n.y)?vQ.y:vQ.x)*2900.;if(vK==2){c*=1.+(.08*sin(g+1.4*sin(q*.5))*sin(q)-.02)*fine;}else c*=1.+.16*sin(g+q)*fine;c*=1.+(noise(vQ*55.)-.5)*.07;s=e*.05;}
 else if(vK==3){float d=max(dot(n,h),0.);s=.9*pow(d,420.)+.05*pow(d,20.);c*=.86;}
 else s=.03*pow(max(dot(n,h),0.),16.);
 o=vec4(tone(c*l+k*(s+(.006+.030*e)),gl_FragCoord.xy),1.);}`;
/** The two walls, seen past the guests and a little out of focus: pale blocks behind the far guest, plain panels behind the near one. */
const WALL_V = `layout(location=0) in vec3 a;uniform mat4 uVP;out vec3 P;void main(){P=a;gl_Position=uVP*vec4(a,1.);}`;
const WALL_F = `in vec3 P;uniform float uA;uniform int uKind;out vec4 o;${TONE}
float side(float a,float w){return smoothstep(-w,w,a);}
void main(){vec3 c;float w=.012+fwidth(P.x);if(uKind==0){const float R=.27;vec2 p=vec2(P.x+.06,P.z-.02)/R,s=vec2(1.7320508,3.),a=mod(p,s)-s*.5,b=mod(p+s*.5,s)-s*.5,q=dot(a,a)<dot(b,b)?a:b;w/=R;
  float top=side(q.y-abs(q.x)*.57735,w),left=1.-side(q.x,w);float t=mix(mix(.56,.735,left),.86,top);t*=1.-.10*clamp(length(q),0.,1.)*(1.-top);c=vec3(1.,.985,.96)*t;}
 else{float x=abs(fract(P.x/.92+.5)-.5)*.92;c=vec3(.60,.70,.80)*(1.-.16*(1.-smoothstep(.0,.022+w,x)))*(1.+.10*smoothstep(.9,2.2,P.z));}
 float r=length(vec2(P.x*.32,(P.z-1.6)*.42));o=vec4(tone(c*mix(1.02,.72,smoothstep(.1,1.4,r)),gl_FragCoord.xy),uA);}`;
const GROUND_F = `in vec3 P;uniform vec4 uFeet;out vec4 o;float seam(float v){float d=abs(fract(v+.5)-.5),p=fwidth(v);return (1.-smoothstep(.004,.004+p*1.2,d))*min(1.,.012/max(p,1e-4));}
void main(){float s=0.,m=0.;for(int i=0;i<2;i++){vec2 g=i==0?uFeet.xy:uFeet.zw;vec2 b=(P.xy-g)/vec2(.34,.26);m+=exp(-dot(b,b));for(int k=-1;k<2;k+=2){vec2 d=(P.xy-g-vec2(.100*float(k),i==0?.02:-.02))/vec2(.062,.145);s=max(s,exp(-dot(d,d)*1.1));}}
 for(int k=-1;k<2;k+=2){vec2 d=(P.xy-vec2(${f(HALF + 0.02)}*float(k),.005))/vec2(.055,.225);d*=d;s=max(s,.55*exp(-dot(d,d)));}
 vec3 c=vec3(.845,.843,.880)*(1.-.07*max(seam(P.x/.6),seam(P.y/.6)))*(1.-.52*s)*(1.-.17*min(m,1.));o=vec4(mix(c,vec3(${PAPER},${PAPER},.973),smoothstep(1.9,4.6,length(P.xy))),1.);o.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.;}`;
/** The frame, and the glass of the strips where it is seen from the edge or from behind. */
const SOLID_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;uniform mat4 uVP;out vec3 vP,vN;out vec4 vC;void main(){vP=aP;vN=aN;vC=aC;gl_Position=uVP*vec4(aP,1.);}`;
const SOLID_F = `in vec3 vP,vN;in vec4 vC;uniform vec3 uEye;out vec4 o;${TONE}
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP),h=normalize(normalize(vec3(-.75,0.,2.75)-vP)+v);float l=.44+.26*(n.z*.5+.5)+.34*max(0.,dot(n,normalize(vec3(-.5,-.45,.72))))+.10*max(0.,n.x),e=pow(1.-max(dot(n,v),0.),4.);vec3 c=vC.rgb*l;
 if(vC.a>.5)c=mix(c*vec3(.86,1.,.96),vec3(.93,.98,.98),smoothstep(.0010,.0036,vP.y)*(1.-smoothstep(.0086,.0110,vP.y)))*mix(.92,1.,step(0.,n.z));else c+=.16*pow(max(dot(n,h),0.),34.)+.10*e;c*=mix(.72,1.,smoothstep(0.,.10,vP.z));o=vec4(tone(c,gl_FragCoord.xy),1.);}`;
/** What the glass itself adds to a reflection: a very light silver, and a ground edge along the top and bottom of each strip. */
const GLASS_V = `layout(location=0) in vec3 a;layout(location=1) in float b;uniform mat4 uVP;out vec3 P;out float vB;void main(){P=a;vB=b;gl_Position=uVP*vec4(a,1.);}`;
const GLASS_F = `in vec3 P;in float vB;uniform vec3 uEye;out vec4 o;void main(){float d=min(vB,${f(STRIP)}-vB),w=fwidth(P.z),e=1.-smoothstep(.0016,.0016+w,d),i=(1.-smoothstep(.0,w*1.1,abs(d-.0020)))*min(1.,.0012/w+.25);vec3 v=normalize(uEye-P);float g=.05+.25*pow(1.-abs(v.y),4.);vec4 c=vec4(.80,.89,.97,g);c=mix(c,vec4(.90,.96,.97,.62),e);c=mix(c,vec4(.16,.22,.26,.45),i*.7);o=c;}`;

/** @param placed told where the labels belong, in pixels of the stage ({ eye, box, exact, on }), at every picture. @param around the labels' sizes and what they must keep clear of. */
export async function createViewer(canvas, { url, signal, fresh, onLost = () => {}, placed = () => {}, around = () => null }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, stencil: true, powerPreference: 'low-power' }); if (!gl) throw new Error('WebGL 2 is not available');
  const { head, get } = await read(url, { signal, cache: fresh ? 'reload' : 'default' }); if (signal?.aborted) throw new Error('Closed while loading');
  const box = toolbox(gl), { program, shape } = box, BODY = program(BODY_V, BODY_F), WALL = program(WALL_V, WALL_F), GROUND = program(WALL_V, GROUND_F), SOLID = program(SOLID_V, SOLID_F), GLASS = program(GLASS_V, GLASS_F), LINE = program(LINE_V, LINE_F), U8 = gl.UNSIGNED_BYTE;
  const [far, by] = ['a', 'b'].map((k) => shape([[get(k + 'p', Int16Array), 3, gl.SHORT], [get(k + 'n', Int8Array), 3, gl.BYTE, true], [get(k + 'c', Uint8Array), 4, U8, true], [get(k + 'l', Uint8Array), 4, U8, true]], get(k + 'f', Uint16Array)));
  const quad = (a, b, c, d) => shape([[new Float32Array([a, b, c, a, c, d].flat()), 3]]), ground = quad([-9, -9, 0], [9, -9, 0], [9, 9, 0], [-9, 9, 0]), walls = [quad([-5, FAR_WALL, 0], [5, FAR_WALL, 0], [5, FAR_WALL, 4], [-5, FAR_WALL, 4]), quad([-9, NEAR_WALL, 0], [9, NEAR_WALL, 0], [9, NEAR_WALL, 4], [-9, NEAR_WALL, 4])];

  // the strips and a plain stand: what holds the real mirrors is not known
  const P = [], N = [], C = [], put = (q, n, c) => { for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...q[i]); N.push(...n); C.push(...c); } };
  const slab = ([x0, y0, z0], [x1, y1, z1], c) => { const q = Array.from({ length: 8 }, (_, i) => [i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0]); for (const [k, n] of [[[0, 1, 5, 4], [0, -1, 0]], [[3, 2, 6, 7], [0, 1, 0]], [[2, 0, 4, 6], [-1, 0, 0]], [[1, 3, 7, 5], [1, 0, 0]], [[4, 5, 7, 6], [0, 0, 1]], [[2, 3, 1, 0], [0, 0, -1]]]) put(k.map((i) => q[i]), n, c); };
  /** A bar with rounded corners, upright (axis 2) or along the floor (axis 1). */
  const bar = (m, half, r, axis, from, to, c) => { const u = axis === 2 ? [0, 1] : [0, 2], ring = []; for (let k = 0; k < 4; k++) for (let j = 0; j <= 4; j++) { const a = (k + j / 4) * Math.PI / 2, s = [k === 0 || k === 3 ? 1 : -1, k < 2 ? 1 : -1]; ring.push([[0, 1].map((i) => m[i] + s[i] * (half[i] - r) + r * [Math.cos(a), Math.sin(a)][i]), [Math.cos(a), Math.sin(a)]]); }
    const at = (p, z) => { const o = [0, 0, 0]; o[u[0]] = p[0]; o[u[1]] = p[1]; o[axis] = z; return o; }, n = ring.length; ring.forEach(([p, d], i) => { const [q, e] = ring[(i + 1) % n], A = at(p, from), B = at(q, from), D = at(q, to), E = at(p, to); for (const [v, w] of [[A, d], [B, e], [D, e], [A, d], [D, e], [E, d]]) { P.push(...v); N.push(...at(w, 0)); C.push(...c); } for (const [z, s] of [[from, -1], [to, 1]]) for (const v of [at(m, z), at(p, z), at(q, z)]) { P.push(...v); N.push(...at([0, 0], s)); C.push(...c); } }); };
  const PALE = [0.62, 0.70, 0.71, 1], METAL = [0.34, 0.35, 0.40, 0], face = [], up = [], high = ROWS[0][1];
  for (const [a, b] of ROWS) { slab([-HALF, 0.0004, a], [HALF, THICK, b], PALE); for (const [x, z] of [[-HALF, a], [HALF, a], [HALF, b], [-HALF, a], [HALF, b], [-HALF, b]]) { face.push(x, 0, z); up.push(z - a); } }
  for (const s of [-1, 1]) { const x = s * (HALF + 0.02); bar([x, 0.008], [0.02, 0.02], 0.006, 2, 0.028, high + 0.03, METAL); bar([x, 0.016], [0.03, 0.015], 0.008, 1, -0.2, 0.21, METAL); }
  const rack = shape([[new Float32Array(P), 3], [new Float32Array(N), 3], [new Float32Array(C), 4]]), glass = shape([[new Float32Array(face), 3], [new Float32Array(up), 1]]);
  // from the near guest's eyes: off a strip and back, and straight on through a gap
  const eyes = [0, -STAND + 0.1, 1.571], hit = [0, 0, TOP - STRIP / 2], sight = [shape(strips([[eyes, hit], [hit, [0, -STAND + 0.09, 2 * hit[2] - eyes[2]]]])), shape(strips([[eyes, [0, STAND - 0.1, 1.53]]]))];

  const calm = matchMedia('(prefers-reduced-motion: reduce)'), st = { view: 0, back: 0, side: 0, ...HOME }; let wantView = 0, wantBack = 0, raf = 0, last = 0, dead = false, visible = true, first = true, frames = 0, held = false, pick = [], band = null;
  const me = () => near(st.side, ease(st.back));

  /** Fits the arrangement, seen from outside, into the clear part of the picture: under the message, above the buttons, with room for the labels. */
  function fit(lens, e, w, h) {
    const room = wantView && around(); if (room) { const [m, ...b] = room.keep; band = [m[3] / h, Math.min(1, ...b.map((r) => r[1] / h)), ((room.sizes[0][1] + 6) * (w < 330 ? 2 : 1) + 8) / h, 10 / w]; }
    if (!band) return [1, 0, 0]; const g = me(), vp = frustum(lens, e, [w / h, 1, 0, 0]), q = [-HALF - 0.04, HALF + 0.04].flatMap((x) => [0, high + 0.03].map((z) => seen(vp, [x, 0, z]))); for (const c of [g, FAR]) for (const x of [-0.24, 0.24]) for (const z of [0, 1.7]) q.push(seen(vp, [c[0] + x, c[1], z])); for (const c of [g, FAR]) for (const y of [-0.13, 0.15]) q.push(seen(vp, [c[0], c[1] + y, 1.7]), seen(vp, [c[0], c[1] + y, 0]));
    const X = q.map((p) => p[0] * w / h), Y = q.map((p) => p[1]), [x0, x1, y0, y1] = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)], top = 1 - 2 * (band[0] + band[2]), low = 1 - 2 * band[1] + 16 / h, wide = (1 - 2 * band[3]) * w / h;
    const s = Math.max(0.33, (y1 - y0) / (top - low), (x1 - x0) / (2 * wide)); return [s, (x0 + x1) / 2, (y0 + y1) / 2 - s * (top + low) / 2];
  }
  /** Begins at the near guest's eyes; leaves them along an arc to one side, never through the head. */
  function camera() {
    const A = canvas.width / canvas.height, tall = A < 1.25, t = ease(st.view), g = me(), d = 4.1, C = [0, -0.05, tall ? 0.86 : 0.84];
    const from = [C[0] + d * Math.cos(st.el) * Math.sin(st.az), C[1] - d * Math.cos(st.el) * Math.cos(st.az), C[2] + d * Math.sin(st.el)], q = Math.sin(Math.PI * t), bow = [Math.sign(st.az || 1) * 0.35, 0, 0.12];
    const e = [g[0], g[1], EYE].map((v, i) => mix(v, from[i], t) + bow[i] * q), to = [g[0] * 0.55, STAND, tall ? 1.455 : 1.44].map((v, i) => mix(v, C[i], t)), look = (e, to) => { const f = unit(to.map((v, i) => v - e[i])), r = unit(cross(f, [0, 0, 1])); return { f, r, u: cross(r, f) }; }, lens = look(e, to), [s, x, y] = t ? fit(look(from, C), from, canvas.clientWidth || canvas.width, canvas.clientHeight || canvas.height) : [0, 0, 0], k = t * t, hh = mix(0.40, s, k);
    return { e, vp: frustum(lens, e, [hh * A, hh, x * k, y * k]) };
  }
  /** The view of a scene mirrored in y = 0. */
  const mirrored = (m) => m.map((v, i) => (i > 3 && i < 8 ? -v : v));
  function scene(vp, e, inMirror) {
    const g = me(), use = ({ p, u }) => { gl.useProgram(p); gl.uniformMatrix4fv(u.uVP, false, vp); return u; }, wall = inMirror ? 1 : 1 - Math.min(1, ease(st.view) * 2.2); let u;
    u = use(GROUND); gl.uniform4f(u.uFeet, g[0], g[1], FAR[0], FAR[1]); ground.draw();
    if (wall > 0) { u = use(WALL); gl.uniform1i(u.uKind, +inMirror); gl.uniform1f(u.uA, wall); if (wall < 1) { gl.enable(gl.BLEND); gl.depthMask(false); } walls[+inMirror].draw(); gl.disable(gl.BLEND); gl.depthMask(true); }
    u = use(BODY); gl.uniform3fv(u.uEye, e); gl.uniform1f(u.uLight, head.scale);
    const show = inMirror ? 1 : clamp((Math.hypot(e[0] - g[0], e[1] - g[1]) - 0.45) / 0.35, 0, 1); if (show > 0.02) { gl.uniform1f(u.uShow, show); gl.uniform1f(u.uTurn, 1); gl.uniform3f(u.uAt, ...g); by.draw(); }
    if (inMirror) return; gl.uniform1f(u.uShow, 1); gl.uniform1f(u.uTurn, -1); gl.uniform3f(u.uAt, ...FAR); far.draw(); u = use(SOLID); gl.uniform3fv(u.uEye, e); rack.draw();
  }
  function draw() {
    const { e, vp } = camera(), pane = () => { gl.useProgram(GLASS.p); gl.uniformMatrix4fv(GLASS.u.uVP, false, vp); gl.uniform3fv(GLASS.u.uEye, e); glass.draw(); };
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(PAPER, PAPER, 0.973, 1); gl.stencilMask(255); gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    if (e[1] < 0) { // in front of the mirrors: mark the strips, draw the mirrored scene inside them, add the glass, then set their depth
      gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.ALWAYS, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.colorMask(false, false, false, false); gl.disable(gl.DEPTH_TEST); pane(); gl.colorMask(true, true, true, true); gl.enable(gl.DEPTH_TEST); gl.stencilFunc(gl.EQUAL, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
      scene(mirrored(vp), [e[0], -e[1], e[2]], true); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); pane(); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.colorMask(false, false, false, false); pane(); gl.colorMask(true, true, true, true);
    }
    scene(vp, e, false);
    const shown = clamp(ease(st.view) * 2 - 1, 0, 1), rays = shown * (1 - ease(st.back)) * (1 - clamp(Math.abs(st.side) * 8, 0, 1));
    if (rays > 0.02) { const { p, u } = LINE, px = canvas.width / canvas.clientWidth || 1; gl.useProgram(p); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform2f(u.uView, canvas.width, canvas.height); gl.uniform1f(u.uDash, 0); gl.enable(gl.BLEND); gl.depthMask(false); sight.forEach((s, i) => { gl.uniform1f(u.uWide, 4.4 * px); gl.uniform4f(u.uC, 1, 1, 1, rays * 0.55); s.draw(); gl.uniform1f(u.uWide, 2.4 * px); gl.uniform4f(u.uC, ...(i ? [0.04, 0.27, 0.72] : [0.76, 0.06, 0.62]), rays); s.draw(); }); gl.disable(gl.BLEND); gl.depthMask(true); }
    frames++; label(vp); return { share: (p) => { const [x, y] = seen(vp, p); return [x / 2 + 0.5, 0.5 - y / 2]; } };
  }
  /** Each label takes the clear place nearest its guest: never on a face, on the other label, on the message or on a button. */
  function label(vp) {
    const room = around(); if (!room || st.view < 1) return placed({ on: false }); const w = canvas.clientWidth, h = canvas.clientHeight, g = me(), at = (p) => { const [x, y] = seen(vp, p); return [(x / 2 + 0.5) * w, (0.5 - y / 2) * h]; };
    const around4 = (c, turn, side, z0, z1, y0, y1) => { const q = [-side, side].flatMap((x) => [y0, y1].flatMap((y) => [z0, z1].map((z) => at([c[0] + x, c[1] + y * turn, z])))), X = q.map((p) => p[0]), Y = q.map((p) => p[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
    const heads = [[g, 1], [FAR, -1]].map(([c, k]) => around4(c, k, 0.085, 1.45, 1.69, -0.12, 0.10)), over = (a, b, m = 3) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) + m > 0 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) + m > 0;
    const Q = [-HALF, HALF].flatMap((x) => [ROWS[6][0], high].map((z) => at([x, 0, z]))), rows = [Math.min(...Q.map((p) => p[0])), Math.min(...Q.map((p) => p[1])), Math.max(...Q.map((p) => p[0])), Math.max(...Q.map((p) => p[1]))];
    const places = room.sizes.map(([lw, lh], i) => { const [x0, y0, x1, y1] = heads[i], c = (x0 + x1) / 2, y = (y0 + y1) / 2; return [[c - lw / 2, y0 - lh - 8, 0], [c - lw / 2, y0 - 2 * lh - 16, 2], [x1 - 10, y0 - lh - 8, 1], [x0 - lw + 10, y0 - lh - 8, 1], [x1 + 8, y - lh / 2, 2.4], [x0 - lw - 8, y - lh / 2, 2.4], [x1 + 8, y1, 4], [x0 - lw - 8, y1, 4], [c - lw / 2, y1 + 8, 9], [x1 - 10, y1 + 8, 9], [x0 - lw + 10, y1 + 8, 9], [c - lw / 2, y1 + lh + 16, 9.5], [x1 + 8, y1 + lh + 8, 5], [x0 - lw - 8, y1 + lh + 8, 5], ...[-90, -45, 0, 45, 90, 135].flatMap((d) => [[6, y + d, 5 + Math.abs(d + 20) / 40 + Math.abs(c - 6 - lw / 2) / 90], [w - lw - 6, y + d, 5 + Math.abs(d + 20) / 40 + Math.abs(w - 6 - lw / 2 - c) / 90]])].map(([x, t, k], j) => { const X = clamp(x, 6, w - lw - 6), T = clamp(t, 6, h - lh - 6), b = [X, T, X + lw, T + lh]; return { b, j, k: k + (Math.abs(X - x) + Math.abs(T - t)) * 0.01 - (pick[i] === j ? 0.6 : 0) + (over(b, rows, -6) ? 3 : 0) + 30 * (heads.filter((q) => over(b, q)).length + room.keep.filter((q) => over(b, q, 6)).length) }; }); });
    let best = Infinity, chosen; for (const p of places[0]) for (const q of places[1]) { const k = p.k + q.k + (over(p.b, q.b) ? 30 : 0); if (k < best) { best = k; chosen = [p, q]; } }
    pick = chosen.map((p) => p.j); placed({ eye: chosen[0].b, box: chosen[1].b, exact: true, on: true });
  }
  function render() { const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr); if (!w || !h) return; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } draw(); }
  const ask = () => { if (!dead && !raf && visible) raf = requestAnimationFrame(tick); };
  function tick(now) {
    raf = 0; if (dead || gl.isContextLost()) return; const dt = last ? Math.min(50, now - last) / 1000 : 0; last = now; let more = false;
    for (const [k, to] of [['view', wantView], ['back', wantBack]]) { const d = to - st[k]; if (!d) continue; const s = calm.matches ? 1 : dt / TIMES[k]; st[k] = Math.abs(d) <= s ? to : st[k] + Math.sign(d) * s; more = true; }
    if (st.side && !held) { st.side *= calm.matches ? 0 : Math.exp(-dt * 4); if (Math.abs(st.side) < 0.002) st.side = 0; more = true; }
    render(); if (more) ask(); else last = 0;
  }

  const pts = new Map(), down = (e) => { if (e.button > 0 || pts.size) return; pts.set(e.pointerId, [e.clientX, e.clientY]); held = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } };
  const move = (e) => { const p = pts.get(e.pointerId); if (!p) return; const x = e.clientX - p[0], y = e.clientY - p[1]; if (wantView) api.turn(-x * 0.006, y * 0.005); else { st.side = clamp(st.side + x * 0.9 / canvas.clientWidth, -REACH, REACH); ask(); } pts.set(e.pointerId, [e.clientX, e.clientY]); }, up_ = (e) => { pts.delete(e.pointerId); held = pts.size > 0; ask(); };
  const keys = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }, key = (e) => { if (e.ctrlKey || e.metaKey || e.altKey || !keys[e.key] || !wantView) return; api.turn(...keys[e.key]); e.preventDefault(); };
  const lost = (e) => { e.preventDefault(); if (dead) return; dead = true; onLost(); };
  const on = [['pointerdown', down], ['pointermove', move], ['pointerup', up_], ['pointercancel', up_], ['keydown', key], ['webglcontextlost', lost]]; on.forEach((a) => canvas.addEventListener(...a));
  const ro = new ResizeObserver(() => { if (dead) return; if (first) { first = false; ask(); } else render(); }), io = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; last = 0; ask(); }); ro.observe(canvas); io.observe(canvas);

  const api = {
    /** One step back, and in again when asked again. Says whether the guest has stepped back. */
    play() { wantBack = 1 - wantBack; ask(); return !!wantBack; },
    /** false: at the mirrors. true: the whole arrangement. */
    outside(v) { wantView = +v; if (v) Object.assign(st, HOME); pts.clear(); held = false; ask(); },
    turn(a, b) { if (!wantView) return; st.az += a; if (Math.abs(st.az) > Math.PI) st.az -= Math.sign(st.az) * 2 * Math.PI; st.el = clamp(st.el + b, LIMIT.low, LIMIT.high); ask(); },
    get busy() { return !!raf; }, get stats() { return { ...st, frames, triangles: (far.n + by.n + rack.n) / 3, error: gl.getError() }; }, render,
    lab: { st, draw, camera, gl, hold(o) { Object.assign(st, o); if ('view' in o) wantView = Math.round(o.view); if ('back' in o) wantBack = Math.round(o.back); held = 'side' in o && !!o.side; render(); } },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); on.forEach(([k, h]) => canvas.removeEventListener(k, h)); box.free(); gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.width = canvas.height = 1; },
  };
  return api;
}
