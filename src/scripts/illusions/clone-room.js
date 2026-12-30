/**
 * Clone Room viewer: WebGL 2, no libraries. One guest, one wedge of table and two light tubes stand between two mirrors that meet in a corner. The
 * reflections are true: the room is drawn again, folded over, for every mirror a line of sight meets, and each point is kept only where that line
 * really crosses those mirrors inside their edges (`visible`). Nothing is placed or painted to look like a reflection.
 */
import { read, toolbox, TONE, frustum, seen, basis, mix, ease, clamp } from './kit.js';
import { HALF_ANGLE, HIGH, LONG, JOINT, TUBES, GUEST, REACH, ROOM, COPIES, SEEN, along, home, meets } from './clone-geometry.js';

export const TIMES = { view: 2, turn: 4.5 };
const HOME = { az: -0.2, el: 0.42 }, LIMIT = { low: 0.12, high: 1.35 }, PAPER = [0.957, 0.957, 0.973], PALE = [0.990, 0.990, 1.089], EXPOSE = 1.35, f = (v) => v.toFixed(5), v3 = (a) => `vec3(${a.map(f)})`;

/** Every point is worked out in the real room (vP, vN, seen from uL), then folded into its copy (vW, seen from uE). */
const FOLD = `uniform mat4 uVP;uniform mat2 uM;out vec3 vP,vN,vW;void lay(vec3 p,vec3 n){vP=p;vN=n;vW=vec3(uM*p.xy,p.z);gl_Position=uVP*vec4(vW,1.);}`;
const HEAD = `in vec3 vP,vN,vW;uniform vec3 uL;uniform float uOut;out vec4 o;${TONE}${SEEN}
/** What a mirror takes from the light, once for every reflection. */
void give(vec3 c,float a){float n=float(uN);c=mix(c*pow(vec3(.87,.915,.905),vec3(n)),vec3(.62,.68,.72),.012*n);o=vec4(tone(c,gl_FragCoord.xy),a);}`;
/** The tubes and their images, seen in a glossy level surface: where the mirrored line of sight meets the plane of the tubes. */
const SHINE = `float shine(vec3 p,vec3 v,float rough){if(p.z>${f(HIGH - 0.05)})return 0.;vec3 r=vec3(-v.xy,abs(v.z));float t=(${f(HIGH - 0.034)}-p.z)/max(r.z,.02);vec2 x=p.xy+r.xy*t;float w=.03+rough*t,s=0.,a=atan(x.x,-x.y);a=abs(mod(a+${f(HALF_ANGLE)},${f(2 * HALF_ANGLE)})-${f(HALF_ANGLE)});x=length(x)*vec2(sin(a),-cos(a));
 vec2 d=vec2(max(abs(x.x)-${f(TUBES[0].half)},0.),x.y-(${f(TUBES[0].y)}))/w;s+=exp(-dot(d,d));d=vec2(max(abs(x.x)-${f(TUBES[1].half)},0.),x.y-(${f(TUBES[1].y)}))/w;s+=exp(-dot(d,d));return s*min(1.,.05/w)*(.045+.75*pow(1.-clamp(v.z,0.,1.),5.));}`;

const BODY_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aA;layout(location=4) in vec4 aB;uniform vec3 uAt;uniform vec4 uWa,uWb;out vec3 vC,vQ;out float vL;flat out int vK;${FOLD}
void main(){vQ=aP/16000.;vC=aC.rgb*aC.rgb;vK=int(aC.a*255./36.+.5);vL=dot(aA*aA,uWa)+dot(aB*aB,uWb);float c=cos(uAt.z),s=sin(uAt.z);mat2 r=mat2(c,s,-s,c);lay(vec3(r*vQ.xy+uAt.xy,vQ.z),vec3(r*aN.xy,aN.z));}`;
const BODY_F = `in vec3 vC,vQ;in float vL;flat in int vK;uniform float uLight;${HEAD}
float hash(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),w=fract(x);w=w*w*(3.-2.*w);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),w.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),w.x),w.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),w.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),w.x),w.y),w.z);}
void main(){if(!visible(vW))discard;vec3 n=normalize(vN),v=normalize(uL-vP),c=vC;float k=vL*uLight*mix(1.,1.12,uOut),px=length(fwidth(vQ)),e=pow(1.-max(dot(n,v),0.),4.),s=0.;vec3 h=normalize(normalize(vec3(clamp(vP.x,-.5,.5),-1.2,2.46)-vP)+v);float d=max(dot(n,h),0.);
 k=k*.90+.085*(.6+.4*n.z);vec3 l=k*vec3(1.,.975,.94);
 if(vK==0||vK==5){c*=1.+(noise(vQ*90.)-.5)*.07;s=.030*pow(d,24.)+.020*pow(d,7.);c=mix(c,c*vec3(1.22,.92,.84),e*.5);}
 else if(vK==1){float a=atan(vQ.y,vQ.x+.02),w=noise(vec3(a*70.,vQ.z*9.,vQ.x*22.));c*=.75+.5*w;s=(.05*pow(d,20.)+.02*pow(d,6.))*(.6+.8*w);}
 else if(vK==2||vK==6){float fine=1.-smoothstep(.0003,.0007,px),q=vQ.z*2700.,g=(abs(n.x)>abs(n.y)?vQ.y:vQ.x)*2900.;c*=1.+(vK==2?.08*sin(g+1.4*sin(q*.5))*sin(q):.16*sin(g+q))*fine;c*=1.+(noise(vQ*55.)-.5)*.07;s=e*.05;}
 else if(vK==3){s=.9*pow(d,420.)+.05*pow(d,20.);c*=.86;}else s=.03*pow(d,16.);
 give(c*l+k*(s+.006+.030*e),1.);}`;
/** Table: satin laminate with its baked light. */
const TABLE_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aL;out vec3 vC,vL;${FOLD}
void main(){vC=aC.rgb*aC.rgb;vL=aL.rgb*aL.rgb;lay(aP/16000.,aN);}`;
const TABLE_F = `in vec3 vC,vL;uniform float uLight;uniform vec4 uGuest;${HEAD}${SHINE}
void main(){if(!visible(vW))discard;vec3 n=normalize(vN),v=normalize(uL-vP),l=vL*uLight+.045;float e=pow(1.-max(dot(n,v),0.),5.);vec2 b=(vP.xy-uGuest.xy)/vec2(.30,.24);l*=1.-.55*exp(-dot(b,b));
 vec3 c=vC*l*(1.+.10*uOut)+dot(l,vec3(.333))*(.010+.10*e);if(n.z>.5)c+=vec3(1.,.97,.92)*shine(vP,v,.045)*1.3;give(c,1.);}`;
/** Floor and ceiling carry their light in a picture seen from above. The guest's shadow follows the guest. */
const PLANE_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;${FOLD}void main(){lay(aP,aN);}`;
const PLANE_F = `uniform sampler2D uMap;uniform float uLight,uA;uniform vec4 uGuest;uniform bool uRoof;${HEAD}${SHINE}
void main(){if(!visible(vW))discard;vec3 v=normalize(uL-vP);if(uRoof&&v.z>0.)discard;vec2 q=(vP.xy-vec2(-3.2,-5.6))/.05;vec3 l=texture(uMap,(q+.5)/vec2(129.,118.)).rgb;l*=l*uLight;float r=length(vP.xy),a=abs(atan(vP.x,-vP.y));
 bool past=!uRoof&&uN==0&&a>${f(HALF_ANGLE)};if(past)l=vec3(1.30,1.27,1.22);if(uRoof){vec3 c=vec3(.40,.40,.41)*l+.004;give(c,uA);return;}
 float s=0.,m;vec2 g=vP.xy-uGuest.xy,b=g/vec2(.33,.27);m=exp(-dot(b,b));float c0=cos(uGuest.z),s0=sin(uGuest.z);g=vec2(c0*g.x+s0*g.y,-s0*g.x+c0*g.y);for(int k=-1;k<2;k+=2){vec2 d=(g-vec2(.02,.100*float(k)))/vec2(.145,.062);s=max(s,exp(-dot(d,d)*1.1));}float dim=(1.-.62*s)*(1.-.34*min(m,1.));if(past)dim=1.-.42*exp(-r*sin(min(a-${f(HALF_ANGLE)},1.57))/.10)*step(r,${f(LONG)}+.05);
 vec3 c=vec3(.50,.488,.452)*l*dim;if(!past)c+=vec3(1.,.97,.92)*shine(vP,v,.030)*(1.-.8*s)*smoothstep(.05,.5,l.g)*(1.-uOut*.5);
 float e=dot(l,vec3(.333))*dim;vec3 pale=vec3(.78,.775,.82)*mix(.42,1.02,smoothstep(.05,1.75,e));c=mix(c,pale,uOut*.88);if(uOut>0.){float w=uOut*smoothstep(1.9,5.0,length(vP.xy+vec2(0.,1.)));c=mix(c,${v3(PALE)},w);}give(c,1.);}`;
/** The walls of the room in front, a little out of focus: dark printed panels under a pale band, after the colours in the photograph. */
const WALL_F = `uniform float uA;${HEAD}
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float line(float x,float w){return 1.-smoothstep(w,w*2.2,abs(x));}
vec3 tunnel(vec2 p){vec2 q=abs(p)/vec2(.62,1.02);float m=max(q.x,q.y),k=log(max(m,.02))/log(.72),w=fwidth(k)+.05,d=abs(fract(k)-.5);vec3 c=vec3(.022,.012,.075)+vec3(.05,.02,.20)*exp(-m*3.);return c+vec3(.26,.10,.95)*(1.-smoothstep(.0,w*1.6,d))*step(m,1.)*(.35+.65*m);}
vec3 curls(vec2 p){vec3 c=vec3(.006,.020,.034);for(int i=0;i<2;i++){float s=i==0?.62:.34;vec2 u=p/s+float(i)*vec2(.37,.61),g=floor(u);u=fract(u)-.5+(vec2(hash(g),hash(g+7.))-.5)*.25;float r=length(u)+1e-3,t=atan(u.y,u.x)*(hash(g+3.)>.5?1.:-1.),b=sin(t*2.+log(r)*7.);c+=vec3(.010,.26,.28)*smoothstep(-.1,1.1,b)*(1.-smoothstep(.22,.52,r))*(i==0?.8:.45);}return c;}
vec3 star(vec2 p){float m=0.;for(int i=0;i<5;i++){float a=float(i)*1.2566+1.5708;m=max(m,dot(p,vec2(cos(a),sin(a))));}float k=m*7.,w=fwidth(k)+.10,d=abs(fract(k)-.5);vec3 c=mix(vec3(.10,.030,.014),vec3(.30,.10,.030),smoothstep(.55,.05,m));return c+vec3(.75,.30,.07)*(1.-smoothstep(.02,.02+w,d))*exp(-m*1.6)*.9;}
void main(){if(!visible(vW))discard;vec3 n=normalize(vN);if(dot(n,uL-vP)<0.)discard;vec3 c;float z=vP.z,x;if(n.x<-.5){x=mod(vP.y+5.6,1.6)-.8;c=tunnel(vec2(x,z-1.05));}else if(n.x>.5){x=mod(vP.y+5.6,1.6)-.8;c=star(vec2(x,z-1.15));}else if(n.y>.5){x=abs(vP.x);c=x>1.05?curls(vec2(vP.x,z)):tunnel(vec2(vP.x*.62,z-1.05))*.8;x=mod(vP.x,2.1)-1.05;}else c=vec3(.020,.019,.042);
 c*=.55+.45*smoothstep(0.,.5,z);vec3 band=vec3(.30,.40,.50);c*=.62;c=mix(c,n.y<-.5?band*.35:band*.75,smoothstep(2.07,2.09,z));c*=mix(1.,.55,line(z-2.08,.008));
 float l=0.;vec3 d=vec3(0.,-1.2,2.4)-vP;l=1.05/(1.+.16*dot(d,d))+.62;c=c*l*1.5;give(c+.004,uA);}`;
/** Trims, joints, tubes and the plain backs of the mirrors. The fourth colour value: 1 gives light, 0 is lit. */
const SOLID_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;out vec4 vC;${FOLD}void main(){vC=aC;lay(aP,aN);}`;
const SOLID_F = `in vec4 vC;${HEAD}
void main(){if(!visible(vW))discard;vec3 n=normalize(vN),v=normalize(uL-vP);float l=.42+.30*(n.z*.5+.5)+.34*max(0.,dot(n,normalize(vec3(-.35,-.55,.76))))+.12*max(0.,n.x);l*=mix(.78,1.,smoothstep(0.,.25,vP.z));vec3 c=vC.rgb;if(vC.a<.5)c=c*l+.05*pow(1.-max(dot(n,v),0.),4.);give(c,1.);}`;
/** Beyond the arrangement, seen from outside: paper (PALE, which TONE turns into PAPER). A mirror tints it like everything else. */
const SKY_F = `${HEAD}void main(){if(!visible(vW))discard;give(${v3(PALE)},1.);}`;

/** @param placed told where the labels belong, in pixels of the stage ({ eye, box, exact, on }), at every picture. @param around the labels' sizes and what they must keep clear of. */
export async function createViewer(canvas, { url, signal, fresh, onLost = () => {}, placed = () => {}, around = () => null }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' }); if (!gl) throw new Error('WebGL 2 is not available');
  const { head, get } = await read(url, { signal, cache: fresh ? 'reload' : 'default' }); if (signal?.aborted) throw new Error('Closed while loading');
  const box = toolbox(gl), { program, shape, keep } = box, U8 = gl.UNSIGNED_BYTE, BODY = program(BODY_V, BODY_F), TOP = program(TABLE_V, TABLE_F), PLANE = program(PLANE_V, PLANE_F), WALL = program(PLANE_V, WALL_F), SOLID = program(SOLID_V, SOLID_F), SKY = program(PLANE_V, SKY_F);
  const guest = shape([[get('gp', Int16Array), 3, gl.SHORT], [get('gn', Int8Array), 3, gl.BYTE, true], [get('gc', Uint8Array), 4, U8, true], [get('gl', Uint8Array), 4, U8, true], [get('gm', Uint8Array), 4, U8, true]], get('gf', Uint16Array));
  const table = shape([[get('tp', Int16Array), 3, gl.SHORT], [get('tn', Int8Array), 3, gl.BYTE, true], [get('tc', Uint8Array), 4, U8, true], [get('tl', Uint8Array), 4, U8, true]], get('tf', Uint16Array));
  const map = (k) => { const t = keep(gl.createTexture(), 'Texture'); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, ...head.grid, 0, gl.RGB, U8, get(k, Uint8Array)); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v); return t; }, light = { floor: map('floor'), roof: map('roof') };

  const build = (add) => { const P = [], N = [], C = []; add((q, n, c) => { for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...q[i]); N.push(...n); if (c) C.push(...c); } }); return shape([[new Float32Array(P), 3], [new Float32Array(N), 3], ...(C.length ? [[new Float32Array(C), 4]] : [])]); };
  const { x: X, y: Y } = ROOM, H = HIGH, end = [-1, 1].map((s) => along(s, LONG));
  const floor = build((q) => q([[-15, -15, 0], [15, -15, 0], [15, 15, 0], [-15, 15, 0]], [0, 0, 1])), roof = build((q) => q([[-X, Y, H], [X, Y, H], [X, 0.3, H], [-X, 0.3, H]], [0, 0, -1]));
  const walls = build((q) => { q([[-X, Y, 0], [X, Y, 0], [X, Y, H], [-X, Y, H]], [0, 1, 0]); for (const s of [-1, 1]) { const [ex, ey] = end[(s + 1) / 2]; q([[s * X, Y, 0], [s * X, ey, 0], [s * X, ey, H], [s * X, Y, H]], [-s, 0, 0]); q([[ex, ey, 0], [s * X, ey, 0], [s * X, ey, H], [ex, ey, H]], [0, -1, 0]); } });
  const sky = build((q) => { const k = 14; for (const s of [-1, 1]) { q([[s * k, -k, 0], [s * k, k, 0], [s * k, k, k], [s * k, -k, k]], [1, 0, 0]); q([[-k, s * k, 0], [k, s * k, 0], [k, s * k, k], [-k, s * k, k]], [1, 0, 0]); } q([[-k, -k, k], [k, -k, k], [k, k, k], [-k, k, k]], [0, 0, 1]); });
  const solids = build((q) => {
    /** A bar along a mirror, from r0 to r1 of its length, o0 to o1 in front of the glass, z0 to z1 high. */
    const bar = (s, r0, r1, o0, o1, z0, z1, c) => { let p = [along(s, r0, o0), along(s, r1, o0), along(s, r1, o1), along(s, r0, o1)]; if (s < 0) p = p.reverse(); p.forEach((a, i) => { const b = p[(i + 1) % 4], e = [b[1] - a[1], a[0] - b[0]], m = Math.hypot(...e) || 1; q([[...a, z0], [...b, z0], [...b, z1], [...a, z1]], [e[0] / m, e[1] / m, 0], c); }); for (const [z, n] of [[z1, 1], [z0, -1]]) q(p.map((a) => [...a, z]), [0, 0, n], c); };
    const WOOD = [0.125, 0.078, 0.052, 0], DARK = [0.035, 0.035, 0.040, 0], EDGE = [0.62, 0.74, 0.76, 0];
    for (const s of [-1, 1]) { bar(s, 0, LONG, 0.001, 0.018, 0, 0.022, WOOD); bar(s, 0, LONG, 0.001, 0.007, H - 0.010, H, DARK); bar(s, JOINT - 0.0022, JOINT + 0.0022, 0.0008, 0.0022, 0.022, H, EDGE); bar(s, LONG - 0.016, LONG, 0.001, 0.010, 0, H, [0.10, 0.10, 0.12, 0]); bar(s, 0, 0.0045, 0.0008, 0.0030, 0, H, DARK); bar(s, 0, LONG, -0.045, -0.002, 0, H, [0.36, 0.36, 0.42, 0]); }
    for (const { y, half } of TUBES) {
      const at = (x, a, r = 0.017) => [x, y + r * Math.cos(a), H - 0.034 + r * Math.sin(a)], K = 18, a = (i) => (i / K) * 2 * Math.PI;
      for (let i = 0; i < K; i++) { const n = [0, Math.cos(a(i + 0.5)), Math.sin(a(i + 0.5))]; for (const [x0, x1, r, c] of [[-half + 0.022, half - 0.022, 0.017, [2.6, 2.52, 2.36, 1]], [-half, -half + 0.022, 0.0185, [0.55, 0.55, 0.56, 0]], [half - 0.022, half, 0.0185, [0.55, 0.55, 0.56, 0]]]) q([at(x0, a(i), r), at(x1, a(i), r), at(x1, a(i + 1), r), at(x0, a(i + 1), r)], n, c); for (const s of [-1, 1]) q([at(s * half, 0, 0), at(s * half, a(i), 0.0185), at(s * half, a(i + 1), 0.0185), at(s * half, 0, 0)], [s, 0, 0], [0.5, 0.5, 0.5, 0]); }
      const B = [[-half, y - 0.02], [half, y - 0.02], [half, y + 0.02], [-half, y + 0.02]]; B.forEach((p, i) => { const r = B[(i + 1) % 4]; q([[...p, H - 0.016], [...r, H - 0.016], [...r, H], [...p, H]], [Math.sign(r[1] - p[1]), Math.sign(p[0] - r[0]), 0], [0.62, 0.62, 0.62, 0]); }); q(B.map((p) => [...p, H - 0.016]), [0, 0, -1], [1.5, 1.45, 1.35, 1]); q(B.map((p) => [...p, H]), [0, 0, 1], [0.6, 0.6, 0.6, 0]);
    }
  });

  const calm = matchMedia('(prefers-reduced-motion: reduce)'), st = { view: 0, side: 0, spin: 0, ...HOME }; let wantView = 0, turning = 0, raf = 0, last = 0, dead = false, visibleNow = true, first = true, frames = 0, held = false, pick = [], band = null, drawn = 0;

  /** Fits the arrangement, seen from outside, into the clear part of the picture: under the message, above the buttons, with room for the labels. */
  function fit(lens, e, w, h) {
    const room = wantView && around(); if (room) { const [m, ...b] = room.keep; band = [m[3] / h, Math.min(1, ...b.map((r) => r[1] / h)), (Math.max(...room.sizes.map((s) => s[1])) + 14) / h, 10 / w]; } if (!band) band = [0.09, 0.9, 0.06, 0.02];
    const vp = frustum(lens, e, [w / h, 1, 0, 0]), q = [[0, 0, 0], [0, 0, H], [0, GUEST - 0.4, 0]]; for (const [x, y] of end) q.push([x, y, 0], [x, y, H]); const s = q.map((p) => seen(vp, p)), xs = s.map((p) => p[0] * w / h), ys = s.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), top = 1 - 2 * (band[0] + band[2]), low = 1 - 2 * band[1] + 2 * 10 / h, k = Math.max((y1 - y0) / (top - low), (x1 - x0) / (2 * (1 - 2 * band[3]) * w / h));
    return [k, (x0 + x1) / 2, (y0 + y1) / 2 - k * (top + low) / 2];
  }
  function camera() {
    const A = canvas.width / canvas.height, tall = A < 1.25, t = ease(st.view), d = 7, C = [0, -1, 1.05], out = [C[0] + d * Math.cos(st.el) * Math.sin(st.az), C[1] - d * Math.cos(st.el) * Math.cos(st.az), C[2] + d * Math.sin(st.el)];
    const e = [0, -4.12, 1.55].map((v, i) => mix(v, out[i], t)), to = [0, 0, tall ? 1.20 : 1.06].map((v, i) => mix(v, C[i], t)), [s, x, y] = t ? fit(basis(out, C), out, canvas.clientWidth || canvas.width, canvas.clientHeight || canvas.height) : [0, 0, 0], hh = mix(tall ? 0.51 : 0.54, s, t);
    return { e, vp: frustum(basis(e, to), e, [hh * A, hh, x * t, y * t], 0.05) };
  }
  function draw() {
    const { e, vp } = camera(), out = clamp(ease(st.view) * 1.9, 0, 1), alpha = 1 - out, g = [st.side, GUEST, -Math.PI / 2 + st.spin], a = (((st.spin / (Math.PI / 4)) % 8) + 8) % 8, i = Math.floor(a) % 8, w = new Float32Array(8), E = head.scale * EXPOSE; w[i] = 1 - (a - Math.floor(a)); w[(i + 1) % 8] = a - Math.floor(a);
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(...PAPER, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); drawn = 0;
    const use = ({ p, u }, once, things) => { gl.useProgram(p); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform3fv(u.uE, e); gl.uniform1f(u.uOut, out); gl.uniform1f(u.uLight, E); gl.uniform4f(u.uGuest, ...g, 0); once?.(u); for (const { n, s, m } of COPIES) { gl.uniform1i(u.uN, n); gl.uniform1f(u.uS, s); gl.uniformMatrix2fv(u.uM, false, m); gl.uniform3fv(u.uL, home(m, e)); for (const t of [things].flat()) { t.draw(); drawn += t.n / 3; } } };
    use(BODY, (u) => { gl.uniform3f(u.uAt, ...g); gl.uniform4fv(u.uWa, w.subarray(0, 4)); gl.uniform4fv(u.uWb, w.subarray(4)); }, guest); use(TOP, null, table); use(SOLID, null, solids);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, light.floor); use(PLANE, (u) => { gl.uniform1i(u.uMap, 0); gl.uniform1i(u.uRoof, 0); gl.uniform1f(u.uA, 1); }, floor); if (out) use(SKY, null, sky);
    if (alpha > 0.004) { // the room in front fades away as the view leaves it; its walls are seen only from inside
      if (out) { gl.enable(gl.BLEND); gl.depthMask(false); } use(WALL, (u) => gl.uniform1f(u.uA, alpha), walls); gl.bindTexture(gl.TEXTURE_2D, light.roof); use(PLANE, (u) => { gl.uniform1i(u.uMap, 0); gl.uniform1i(u.uRoof, 1); gl.uniform1f(u.uA, alpha); }, roof); gl.disable(gl.BLEND); gl.depthMask(true);
    }
    frames++; label(vp, e); return { share: (p) => { const [x, y] = seen(vp, p); return [x / 2 + 0.5, 0.5 - y / 2]; } };
  }
  /** Does a mirror stand between the eye and the guest? Then the guest has no label. */
  const hidden = (e) => [-1, 1].some((s) => meets(s * HALF_ANGLE, e, [st.side, GUEST, 1.2]));
  /** Each label takes the clear place nearest to what it names: never on the guest's face, on the other label, on the message or on a button. */
  function label(vp, e) {
    const room = around(); if (!room || st.view < 1) return placed({ on: false }); const w = canvas.clientWidth, h = canvas.clientHeight, at = (p) => { const [x, y] = seen(vp, p); return [(x / 2 + 0.5) * w, (0.5 - y / 2) * h]; }, away = hidden(e);
    const about = (r, z0, z1) => { const q = [-r, r].flatMap((x) => [-r, r].flatMap((y) => [z0, z1].map((z) => at([st.side + x, GUEST + y, z])))), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }, face = about(0.1, 1.45, 1.7), body = about(0.2, 0, 1.7), top = at([0, 0, H]), over = (a, b, m = 3) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) + m > 0 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) + m > 0;
    const spots = ([lw, lh], i) => { if (!i) { const [x0, , x1, y1] = body, c = (x0 + x1) / 2; return [[c - lw / 2, y1 + 7, 0], [c - lw, y1 + 7, 1], [c, y1 + 7, 1], [x1 + 8, y1 - lh, 2], [x0 - lw - 8, y1 - lh, 2], [x1 + 8, (body[1] + y1) / 2, 3], [x0 - lw - 8, (body[1] + y1) / 2, 3], [c - lw / 2, body[1] - lh - 8, 4]]; }
      const [c, y] = top; return [[c - lw / 2, y - lh - 7, 0], [c + 8, y - lh - 5, 1], [c - lw - 8, y - lh - 5, 1], [c + 14, y - lh / 2, 2], [c - lw - 14, y - lh / 2, 2], [c + 10, y + 8, 3], [c - lw - 10, y + 8, 3], [c + 44, y + 8, 4], [c - lw - 44, y + 8, 4], [c - lw / 2, y + lh + 16, 6], [c + 20, y + lh + 20, 6], [c - lw - 20, y + lh + 20, 6]]; };
    const places = room.sizes.map((z, i) => spots(z, i).map(([x, t, k], j) => { const X = clamp(x, 6, w - z[0] - 6), T = clamp(t, 6, h - z[1] - 4), b = [X, T, X + z[0], T + z[1]]; return { b, j, k: k + (Math.abs(X - x) + Math.abs(T - t)) * 0.05 - (pick[i] === j ? 0.6 : 0) + 30 * ((!away && over(b, face)) + room.keep.filter((q) => over(b, q, 6)).length) }; }));
    let best = Infinity, chosen; for (const p of places[0]) for (const q of places[1]) { const k = p.k + q.k + (!away && over(p.b, q.b) ? 30 : 0); if (k < best) { best = k; chosen = [p, q]; } }
    pick = chosen.map((p) => p.j); placed({ eye: away ? [-999, -999] : chosen[0].b, box: chosen[1].b, exact: true, on: true });
  }
  function render() { const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr); if (!w || !h) return; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } draw(); }
  const ask = () => { if (!dead && !raf && visibleNow) raf = requestAnimationFrame(tick); };
  function tick(now) {
    raf = 0; if (dead || gl.isContextLost()) return; const dt = last ? Math.min(50, now - last) / 1000 : 0; last = now; let more = false; const d = wantView - st.view;
    if (d) { const s = calm.matches ? 1 : dt / TIMES.view; st.view = Math.abs(d) <= s ? wantView : st.view + Math.sign(d) * s; more = true; }
    if (turning) { turning = Math.max(0, turning - dt / TIMES.turn); st.spin = turning ? ease(1 - turning) * 2 * Math.PI : 0; more = true; }
    if (st.side && !held) { st.side *= calm.matches ? 0 : Math.exp(-dt * 4); if (Math.abs(st.side) < 0.002) st.side = 0; more = true; }
    render(); if (more) ask(); else last = 0;
  }

  const pts = new Map(), down = (e) => { if (e.button > 0 || pts.size) return; pts.set(e.pointerId, [e.clientX, e.clientY]); held = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } };
  const move = (e) => { const p = pts.get(e.pointerId); if (!p) return; const x = e.clientX - p[0], y = e.clientY - p[1]; if (wantView) api.turn(-x * 0.006, y * 0.005); else { st.side = clamp(st.side + x * 1.1 / canvas.clientWidth, -REACH, REACH); ask(); } pts.set(e.pointerId, [e.clientX, e.clientY]); }, up = (e) => { pts.delete(e.pointerId); held = pts.size > 0; ask(); };
  const keys = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }, key = (e) => { if (e.ctrlKey || e.metaKey || e.altKey || !keys[e.key] || !wantView) return; api.turn(...keys[e.key]); e.preventDefault(); };
  const lost = (e) => { e.preventDefault(); if (dead) return; dead = true; onLost(); };
  const on = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['keydown', key], ['webglcontextlost', lost]]; on.forEach((a) => canvas.addEventListener(...a));
  const ro = new ResizeObserver(() => { if (dead) return; if (first) { first = false; ask(); } else render(); }), io = new IntersectionObserver((e) => { visibleNow = e[e.length - 1].isIntersecting; last = 0; ask(); }); ro.observe(canvas); io.observe(canvas);

  const api = {
    /** The guest turns once on the spot. Where motion is reduced, each press is a quarter turn, at once. */
    play() { if (calm.matches) st.spin = (st.spin + Math.PI / 2) % (2 * Math.PI); else if (!turning) turning = 1; ask(); return true; },
    /** false: at the viewpoint. true: the whole arrangement. */
    outside(v) { wantView = +v; if (v) Object.assign(st, HOME); pts.clear(); held = false; ask(); },
    turn(a, b) { if (!wantView) return; st.az += a; if (Math.abs(st.az) > Math.PI) st.az -= Math.sign(st.az) * 2 * Math.PI; st.el = clamp(st.el + b, LIMIT.low, LIMIT.high); ask(); },
    get busy() { return !!raf; }, get stats() { return { ...st, turning, frames, triangles: drawn, error: gl.getError() }; }, render,
    lab: { st, draw, camera, gl, hold(o) { Object.assign(st, o); if ('view' in o) wantView = Math.round(o.view); held = !!st.side; render(); } },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); on.forEach(([k, h]) => canvas.removeEventListener(k, h)); box.free(); gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.width = canvas.height = 1; },
  };
  return api;
}
