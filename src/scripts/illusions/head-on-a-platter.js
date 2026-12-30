/**
 * Head on a Platter viewer: WebGL 2, no libraries. One guest kneels under the table; two upright mirrors between its legs show the walls and the floor
 * where the body would be. The reflections are true: the room is drawn again as each mirror shows it, and a point of an image is kept only where the line
 * of sight really passes that mirror inside its edges (`visible`). Nothing is hidden, cut or painted. In "See how it works" the mirrors turn to clear glass.
 */
import { read, toolbox, TONE, frustum, seen, basis, mix, ease, clamp } from './kit.js';
import { TABLE, HOLE, RIM, WALL, UNDER, MID, GUEST, FOOT, MIRRORS, NORMALS, SEEN, pt, place } from './platter-geometry.js';
import { PRINT, printLeft, printRight } from './platter-print.js';

export const TIMES = { view: 2, turn: 4 };
const HOME = { az: 0.47, el: 0.40 }, SIDE = 0.35, LOOK = 0.62, PAPER = [0.957, 0.957, 0.973], EXPOSE = 1.12, f = (v) => v.toFixed(5), H = TABLE.high, [MA, MB] = MIRRORS.map((m) => m.at);
/** The head looks one way, then the other, and comes back. */
const glance = (t) => LOOK * Math.sin(t * 2 * Math.PI) * ease(Math.min(1, Math.min(t, 1 - t) * 6));

/** Every point is worked out in the real room (vP, vN, seen from uL), then set where the mirror shows it (vW, seen from uE). uF: normal of the mirror, its distance. */
const FOLD = `uniform mat4 uVP;uniform vec3 uF;uniform highp int uN;out vec3 vP,vN,vW;void lay(vec3 p,vec3 n){vP=p;vN=n;vW=p;if(uN>0)vW.xy+=2.*(uF.z-dot(p.xy,uF.xy))*uF.xy;gl_Position=uVP*vec4(vW,1.);}`;
const HEAD = `in vec3 vP,vN,vW;uniform vec3 uL;uniform float uLight,uOut;uniform sampler2D uPrintA,uPrintB;out vec4 o;${TONE}${SEEN}
const vec2 MID=vec2(${f(MID[0])},${f(MID[1])});
/** What a mirror takes from the light, and the faint veil on its glass. */
void give(vec3 c,float a){if(uN>0)c=mix(c*vec3(.86,.90,.895),vec3(.50,.56,.66),.030);o=vec4(tone(c,gl_FragCoord.xy),a);}
/** Light from the hall in front, with its two lamps. */
vec3 hall(vec3 p,vec3 r,float rough){vec3 c=mix(vec3(.20,.21,.24),vec3(.52,.54,.58),smoothstep(-.1,.9,r.z));for(int i=0;i<2;i++){vec3 l=normalize(vec3(i==0?-.9:1.,i==0?-1.9:-2.1,2.5)-p);c+=vec3(2.6,2.55,2.45)*exp((dot(r,l)-1.)/rough);}return c;}
/** What a shiny surface at p sees along r: a printed wall, the floor, or the hall. */
vec3 room(vec3 p,vec3 r,float lod,float rough){vec3 P=ab(p),R=ab(r);float a=R.x<-1e-4?-P.x/R.x:1e3,b=R.y<-1e-4?-P.y/R.y:1e3,t=min(a,b);vec3 h=P+R*t;vec3 out0=hall(p,r,rough);if(t>50.)return r.z<-.02?vec3(.42):out0;
 vec2 q=vec2(a<b?h.y:h.x,max(h.z,0.))/vec2(${f(PRINT.wide)},${f(PRINT.high)});vec3 w=a<b?textureLod(uPrintB,q,lod).rgb:textureLod(uPrintA,q,lod).rgb;w=mix(w,out0,smoothstep(2.1,2.6,h.z));float s=.01+rough*6.;return mix(vec3(.30),w,smoothstep(-s,s,h.z));}`;

const BODY_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aL;uniform vec3 uAt;uniform float uLook;out vec3 vC,vQ;out float vL,vO;flat out int vK;${FOLD}
void main(){vec3 p=aP/16000.;vQ=p;vC=aC.rgb*aC.rgb;vK=int(aC.a*255./36.+.5);float k=uLook/${f(LOOK)};vec3 w=vec3(max(-k,0.),1.-abs(k),max(k,0.));vL=dot(aL.rgb*aL.rgb,w);vO=aL.a;
 float t=uLook*smoothstep(.70,.80,p.z),c=cos(t),s=sin(t);mat2 r=mat2(c,s,-s,c);p.xy=r*(p.xy+vec2(.02,0.))-vec2(.02,0.);vec3 n=vec3(r*aN.xy,aN.z);c=cos(uAt.z);s=sin(uAt.z);r=mat2(c,s,-s,c);lay(vec3(r*p.xy+uAt.xy,p.z),vec3(r*n.xy,n.z));}`;
const BODY_F = `in vec3 vC,vQ;in float vL,vO;flat in int vK;${HEAD}
float hash(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),w=fract(x);w=w*w*(3.-2.*w);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),w.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),w.x),w.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),w.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),w.x),w.y),w.z);}
void main(){if(!visible(vW))discard;vec3 n=normalize(vN),v=normalize(uL-vP),c=vC;float under=1.-smoothstep(${f(H - 0.05)},${f(H)},vP.z),k=vL*uLight+under*uOut*vO*(.34+.20*max(0.,dot(n,normalize(vec3(.5,-.8,.6))))),px=length(fwidth(vQ)),e=pow(1.-max(dot(n,v),0.),4.),s=0.;vec3 h=normalize(normalize(vec3(-.9,-1.9,2.5)-vP)+v),h2=normalize(normalize(vec3(1.,-2.1,2.5)-vP)+v);float d=max(dot(n,h),0.),d2=max(dot(n,h2),0.);
 vec3 l=k*vec3(1.,.985,.96);l+=vec3(.55,.34,.07)*k*.40*(1.-under)*smoothstep(${f(H + 0.075)},${f(H + 0.005)},vP.z)*max(0.,.6-n.z);
 if(vK==0||vK==5){c*=1.+(noise(vQ*90.)-.5)*.07+(noise(vQ*380.)-.5)*.06*(1.-smoothstep(.0006,.0014,px));s=.030*(pow(d,24.)+pow(d2,24.))+.018*(pow(d,7.)+pow(d2,7.));c=mix(c,c*vec3(1.22,.92,.84),e*.5);}
 else if(vK==1){float a=atan(vQ.y,vQ.x+.02),w=noise(vec3(a*70.,vQ.z*9.,vQ.x*22.));c*=.75+.5*w;s=(.05*pow(d,20.)+.02*pow(d,6.))*(.6+.8*w);}
 else if(vK==2||vK==6){float fine=1.-smoothstep(.0003,.0007,px),q=vQ.z*2700.,g=(abs(n.x)>abs(n.y)?vQ.y:vQ.x)*2900.;c*=1.+(vK==2?.08*sin(g+1.4*sin(q*.5))*sin(q):.16*sin(g+q))*fine;c*=1.+(noise(vQ*55.)-.5)*.07;s=e*.05;}
 else if(vK==3){s=.9*(pow(d,420.)+pow(d2,420.))+.05*pow(d,20.);c*=.92;}else s=.03*pow(d,16.);
 give(c*l+k*(s+.006+.030*e),1.);}`;
/** Table: smooth black laminate. It mirrors the walls softly, and the platter that stands on it. */
const TABLE_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aL;out vec3 vL;${FOLD}void main(){vL=aL.rgb*aL.rgb;lay(aP/16000.,aN);}`;
const TABLE_F = `in vec3 vL;${HEAD}
void main(){if(!visible(vW))discard;vec3 n=normalize(vN),v=normalize(uL-vP);if(dot(n,v)<0.)n=-n;vec3 l=vL*uLight+.03,r=reflect(-v,n),c=vec3(.016,.016,.022)*l;float F=.040+.96*pow(1.-max(dot(n,v),0.),5.),open=1.;vec3 g;
 if(vN.z>.5){g=room(vP,r,4.6,.012);float t=.026/max(r.z,.03);vec2 q=vP.xy+r.xy*t-MID;float x=length(q),w=.004+.10*t;g=mix(g,vec3(.62,.41,.10)*(.6+.4*l.g),smoothstep(.136-w,.136+w,x)*(1.-smoothstep(${f(RIM)}-w,${f(RIM)}+w,x)));t=.10/max(r.z,.03);q=vP.xy+r.xy*t-MID;w=.012+.10*t;g=mix(g,vec3(.10,.055,.035),1.-smoothstep(.075-w,.075+w,length(q)));open=smoothstep(.0,.16,length(vP.xy-MID)-.09);F*=.62;}
 else{g=room(vP,r,5.5,.05)*.7;F*=1.0;if(vN.z<-.5)g*=.1;}
 float inside=(vP.z<${f(UNDER)}&&ab(vP).x<${f(MA)}&&ab(vP).y<${f(MB)})?.5:1.;c+=g*F*open*inside;give(c,1.);}`;
/** Platter: stamped brass. A row of long raised beads runs round its sloping rim, a finer one along the edge. */
const PLATE_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aU;out vec2 vU;${FOLD}void main(){vU=aU;lay(aP,aN);}`;
const PLATE_F = `in vec2 vU;${HEAD}
void main(){if(!visible(vW))discard;vec3 v=normalize(uL-vP),n=normalize(vN);if(dot(n,v)<0.)n=-n;float r=vU.y,a=vU.x,dark=1.;vec3 T=vec3(-sin(a),cos(a),0.),S=normalize(cross(n,T));
 float band=smoothstep(.147,.152,r)*(1.-smoothstep(.174,.178,r)),edge=smoothstep(.1795,.182,r),fa=fwidth(a);if(fa>3.)fa=.01;float k=64.,s=1.-smoothstep(.25,.7,fa*k/3.),x=fract(a*k/6.28318)-.5,y=(r-.1625)/.0125,d=length(vec2(x*2.5,y));
 if(s>0.){float hole=1.-smoothstep(.70,1.0,d);n=normalize(n+s*band*(T*x*2.6*smoothstep(1.35,.9,d)*smoothstep(.45,.8,d)*1.6+S*y*.35*smoothstep(1.3,.6,d)));dark-=.62*hole*band*s;k=128.;s=1.-smoothstep(.25,.7,fa*k/3.);x=fract(a*k/6.28318)-.5;n=normalize(n+T*x*1.1*edge*s);}dark-=.22*band*(1.-s);
 vec3 R=reflect(-v,n),c=room(vP,R,5.,.02);c=mix(c,vec3(.40,.26,.08),smoothstep(.1,-.35,R.z)*.7);vec2 h=vP.xy+R.xy*.06-MID;c*=1.-.62*exp(-dot(h,h)/.009);
 vec3 F=mix(vec3(.96,.74,.22),vec3(1.,.92,.62),pow(1.-max(dot(n,v),0.),5.));c=c*F*1.45*dark+vec3(.42,.29,.045)*(.55+.45*max(n.z,0.))*dark;if(vP.z<${f(H + 0.001)})c*=.3;give(c,1.);}`;
/** The light on floor and walls lies in small pictures: one with the mirrors standing, one (…2) for the corner behind them when they are clear. */
const PLANE_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aU;out vec2 vU;${FOLD}void main(){vU=aU;lay(aP,aN);}`;
const PLANE_F = `in vec2 vU;uniform sampler2D uMap,uMap2;uniform vec4 uG;uniform int uKind;${HEAD}
void main(){if(!visible(vW))discard;vec3 p=ab(vP),n=normalize(vN),v=normalize(uL-vP);bool behind=uN==0&&p.x<${f(MA)}&&p.y<${f(MB)}&&p.z<${f(UNDER + 0.004)};
 vec3 l=behind?texture(uMap2,(vU/.02+.5)/uG.zw).rgb:texture(uMap,(vU*32.+.5)/uG.xy).rgb;l*=l*uLight;if(behind)l=l*.92+.12*uOut;vec3 r=reflect(-v,n),c;float F=.04+.96*pow(1.-max(dot(n,v),0.),5.);
 if(uKind==0){c=vec3(.70,.72,.75)*l;vec3 R=ab(r);float block=0.;if(!behind){vec2 i=(vec2(${f(TABLE.side)},${f(TABLE.b + TABLE.side)})-p.xy)/min(R.xy,-1e-4);float t=max(i.x,i.y);vec3 q=p+R*t;if(t>0.&&q.z<${f(H)}&&max(q.x-${f(TABLE.side)},q.y-${f(TABLE.b + TABLE.side)})<.002)block=1.;}c+=room(vP,r,6.,.05)*F*.42*(1.-block*.75)*(behind?.15:1.);}
 else{vec2 q=vec2(vU.x/${f(PRINT.wide)},vU.y/${f(PRINT.high)});vec3 k=uKind==1?texture(uPrintA,q).rgb:texture(uPrintB,q).rgb;c=k*(l*1.12+.05)+hall(vP,r,.06)*F*.055*clamp(l.g*1.2,0.,1.);}
 give(c,1.);}`;
/** The seals along the floor, and, once the mirrors are clear, the edges and the glass itself. */
const TRIM_F = `uniform vec4 uC;${HEAD}void main(){if(uC.a>.99&&!visible(vW))discard;vec3 v=normalize(uL-vP);float a=uC.a;if(a<.5)a*=1.+5.*pow(1.-abs(dot(normalize(vN),v)),4.);give(uC.rgb,min(a,1.));}`;

/** @param placed told where the labels belong, in pixels of the stage ({ eye, box, exact, on }), at every picture. @param around the labels' sizes and what they must keep clear of. */
export async function createViewer(canvas, { url, signal, fresh, onLost = () => {}, placed = () => {}, around = () => null }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' }); if (!gl) throw new Error('WebGL 2 is not available');
  const { head, get } = await read(url, { signal, cache: fresh ? 'reload' : 'default' }); if (signal?.aborted) throw new Error('Closed while loading');
  const box = toolbox(gl), { program, shape, keep } = box, U8 = gl.UNSIGNED_BYTE, BODY = program(BODY_V, BODY_F), TOP = program(TABLE_V, TABLE_F), PLATE = program(PLATE_V, PLATE_F), PLANE = program(PLANE_V, PLANE_F), TRIM = program(PLANE_V, TRIM_F);
  const guest = shape([[get('gp', Int16Array), 3, gl.SHORT], [get('gn', Int8Array), 3, gl.BYTE, true], [get('gc', Uint8Array), 4, U8, true], [get('gl', Uint8Array), 4, U8, true]], get('gf', Uint16Array));
  const table = shape([[get('tp', Int16Array), 3, gl.SHORT], [get('tn', Int8Array), 3, gl.BYTE, true], [get('tl', Uint8Array), 4, U8, true]], get('tf', Uint16Array));
  const picture = (fill, set) => { const t = keep(gl.createTexture(), 'Texture'); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); fill(); for (const [p, v] of set) gl.texParameteri(gl.TEXTURE_2D, p, v); return t; };
  const map = (k) => picture(() => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, ...head.grid[k], 0, gl.RGB, U8, get(k, Uint8Array)), [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]);
  const size = canvas.clientWidth * Math.min(devicePixelRatio || 1, 2) < 1100 ? 1024 : 2048, sharp = gl.getExtension('EXT_texture_filter_anisotropic');
  const print = (draw) => { const c = draw(size), t = picture(() => { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, U8, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); }, [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], ...(sharp ? [[sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8]] : [])]); c.width = c.height = 1; return t; };
  const prints = [print(printLeft), print(printRight)], light = Object.fromEntries(Object.keys(head.grid).map((k) => [k, map(k)]));

  const build = (add) => { const P = [], N = [], U = []; add((q, n, u) => { for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...q[i]); N.push(...(n[0].length ? n[i] : n)); U.push(...(u ? u[i] : [0, 0])); } }); return shape([[new Float32Array(P), 3], [new Float32Array(N), 3], [new Float32Array(U), 2]]); };
  const { long: L, high: T } = WALL, floor = build((q) => { const c = [[0, 0], [L, 0], [L, L], [0, L]]; q(c.map((p) => [...pt(...p), 0]), [0, 0, 1], c); });
  const wall = (at, n) => build((q) => { const c = [[0, 0], [L, 0], [L, T], [0, T]]; q(c.map(([u, z]) => [...at(u), z]), n, c); }), left = wall((u) => pt(u, 0), [...NORMALS[1], 0]), right = wall((u) => pt(0, u), [...NORMALS[0], 0]);
  const plate = build((q) => { // a turned shape with an open middle; from HOLE out and back again underneath
    const O = [[HOLE, 0.006], [0.122, 0.0061], [0.136, 0.0066], [0.143, 0.0085], [0.149, 0.0118], [0.1625, 0.0192], [0.176, 0.0270], [0.180, 0.0302], [0.1835, 0.0330], [0.1875, 0.0343], [RIM - 0.0012, 0.0334], [RIM, 0.0312], [RIM - 0.0012, 0.0286], [0.178, 0.0252], [0.142, 0.0032], [0.138, 0.002], [HOLE, 0.002], [HOLE, 0.006]], K = 160, e = O.slice(1).map((p, i) => { const d = [p[0] - O[i][0], p[1] - O[i][1]], m = Math.hypot(...d); return [-d[1] / m, d[0] / m]; });
    const soft = O.map((_, j) => { const a = e[j - 1] || e[0], b = e[j] || a; if (a[0] * b[0] + a[1] * b[1] < 0.3) return null; const s = [a[0] + b[0], a[1] + b[1]], m = Math.hypot(...s); return s.map((x) => x / m); });
    for (let i = 0; i < K; i++) for (let j = 0; j < e.length; j++) { const a = (i / K) * 2 * Math.PI, b = ((i + 1) / K) * 2 * Math.PI, at = ([r, z], t) => [MID[0] + r * Math.cos(t), MID[1] + r * Math.sin(t), H + z], up = (n, t) => [n[0] * Math.cos(t), n[0] * Math.sin(t), n[1]], n0 = soft[j] || e[j], n1 = soft[j + 1] || e[j]; q([at(O[j], a), at(O[j], b), at(O[j + 1], b), at(O[j + 1], a)], [up(n0, a), up(n0, b), up(n1, b), up(n1, a)], [[a, O[j][0]], [b, O[j][0]], [b, O[j + 1][0]], [a, O[j + 1][0]]]); }
  });
  /** A block given along the walls. */
  const block = (q, a0, a1, b0, b1, z0, z1) => { const c = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map((p) => pt(...p)); c.forEach((p, i) => { const r = c[(i + 1) % 4], n = [r[1] - p[1], p[0] - r[0]], m = Math.hypot(...n); q([[...p, z0], [...r, z0], [...r, z1], [...p, z1]], [n[0] / m, n[1] / m, 0]); }); q(c.map((p) => [...p, z1]), [0, 0, 1]); };
  /** Along mirror k, from u0 to u1 of its length, d0 to d1 before its plane. */
  const along = (q, k, u0, u1, d0, d1, z0, z1) => { const m = MIRRORS[k].at; if (k) block(q, u0, u1, m + d0, m + d1, z0, z1); else block(q, m + d0, m + d1, u0, u1, z0, z1); };
  const trim = build((q) => MIRRORS.forEach((m, k) => along(q, k, m.from, m.to, -0.004, 0.002, 0, 0.006)));
  const edges = build((q) => MIRRORS.forEach((m, k) => { for (const [a, b] of [[m.from, m.from + 0.004], [m.to - 0.004, m.to]]) along(q, k, a, b, -0.002, 0.002, 0.006, UNDER); for (const z of [0.006, UNDER - 0.005]) along(q, k, m.from, m.to, -0.002, 0.002, z, z + 0.005); }));
  const glass = build((q) => MIRRORS.forEach((m, k) => { const p = (u) => (k ? pt(u, m.at) : pt(m.at, u)); q([[...p(m.from), 0.006], [...p(m.to), 0.006], [...p(m.to), UNDER], [...p(m.from), UNDER]], [...NORMALS[k], 0]); }));

  const calm = matchMedia('(prefers-reduced-motion: reduce)'), st = { view: 0, side: 0, look: 0, ...HOME }; let wantView = 0, turning = 0, step = 0, raf = 0, last = 0, dead = false, visibleNow = true, first = true, frames = 0, pick = [], band = null, drawn = 0;

  function camera() {
    const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height, A = w / h, tall = A < 1.2, t = ease(st.view), az = mix(st.side - 0.022, st.az, t), el = mix(0.2954, st.el, t), d = mix(2.885, 3.1, t), C = [...MID, mix(tall ? 0.56 : 0.375, 0.46, t)];
    const e = [C[0] + d * Math.cos(el) * Math.sin(az), C[1] - d * Math.cos(el) * Math.cos(az), C[2] + d * Math.sin(el)], B = basis(e, C); let hh = tall ? Math.max(0.28, 0.262 / A) : 0.305, cy = 0;
    if (t) { // the whole table and the head, between the message and the buttons, with room for the labels
      const room = wantView && around(); if (room) { const [m, ...b] = room.keep, l = Math.max(...room.sizes.map((s) => s[1])); band = [(m[3] + l + 14) / h, (Math.min(h, ...b.map((r) => r[1])) - l - 16) / h]; } if (!band) band = [0.16, 0.80];
      const vp = frustum(B, e, [1, 1, 0, 0]), q = [[0, 0], [1, 0], [1, 1], [0, 1]].flatMap(([a, b]) => [0, H].map((z) => seen(vp, [...pt(a * TABLE.side, TABLE.b + b * TABLE.side), z]))); q.push(seen(vp, [...MID, 1])); const x = Math.max(...q.map((p) => Math.abs(p[0]))), y0 = Math.min(...q.map((p) => p[1])), y1 = Math.max(...q.map((p) => p[1])), p1 = 1 - 2 * band[0], p0 = 1 - 2 * band[1], s = Math.max(x / (0.92 * A), (y1 - y0) / (p1 - p0)); hh = mix(hh, s, t); cy = mix(0, (y0 + y1) / 2 - (s * (p0 + p1)) / 2, t);
    }
    return { e, vp: frustum(B, e, [hh * A, hh, 0, cy], 0.05, 30) };
  }
  function draw() {
    const { e, vp } = camera(), out = ease(st.view), clear = clamp(st.view * 1.6 - 0.3, 0, 1); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(...PAPER, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); drawn = 0;
    [...prints].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    const use = ({ p, u }, once, thing, copies = clear < 1 ? [0, 1, 2] : [0]) => { gl.useProgram(p); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform3fv(u.uE, e); gl.uniform1f(u.uGlass, clear); gl.uniform1f(u.uOut, out); gl.uniform1f(u.uLight, head.scale * EXPOSE); gl.uniform1i(u.uPrintA, 0); gl.uniform1i(u.uPrintB, 1); once?.(u); for (const n of copies) { gl.uniform1i(u.uN, n); gl.uniform3f(u.uF, ...(n ? [...NORMALS[n - 1], MIRRORS[n - 1].at] : [0, 0, 0])); gl.uniform3fv(u.uL, place(n, e)); thing.draw(); drawn += thing.n / 3; } };
    use(BODY, (u) => { gl.uniform3f(u.uAt, ...GUEST); gl.uniform1f(u.uLook, st.look); }, guest); use(TOP, null, table); use(PLATE, null, plate); use(TRIM, (u) => gl.uniform4f(u.uC, 0.035, 0.037, 0.048, 1), trim);
    [['floor', floor], ['wallA', left], ['wallB', right]].forEach(([k, s], i) => { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, light[k]); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, light[`${k}2`]); use(PLANE, (u) => { gl.uniform1i(u.uMap, 2); gl.uniform1i(u.uMap2, 3); gl.uniform1i(u.uKind, i); gl.uniform4f(u.uG, ...head.grid[k], ...head.grid[`${k}2`]); }, s); });
    const show = clamp(clear * 2 - 0.8, 0, 1); if (show) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); use(TRIM, (u) => gl.uniform4f(u.uC, 0.16, 0.36, 1, 0.92 * show), edges, [0]); gl.depthMask(false); use(TRIM, (u) => gl.uniform4f(u.uC, 0.42, 0.62, 1, 0.13 * show), glass, [0]); gl.depthMask(true); gl.disable(gl.BLEND); }
    frames++; label(vp); return { share: (p) => { const [x, y] = seen(vp, p); return [x / 2 + 0.5, 0.5 - y / 2]; } };
  }
  /** Each label takes the clear place nearest to what it names: never on the head, on the other label, on the message or on a button. */
  function label(vp) {
    const room = around(); if (!room || st.view < 1) return placed({ on: false }); const w = canvas.clientWidth, h = canvas.clientHeight, at = (p) => { const [x, y] = seen(vp, p); return [(x / 2 + 0.5) * w, (0.5 - y / 2) * h]; }, over = (a, b, m = 3) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) + m > 0 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) + m > 0;
    const q = [-0.09, 0.09].flatMap((x) => [-0.09, 0.09].flatMap((y) => [0.79, 1].map((z) => at([MID[0] + x, MID[1] + y, z])))), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), face = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], foot = at([...FOOT, 0]);
    const spots = ([lw, lh], i) => { const [x0, y0, x1, y1] = i ? [foot[0], foot[1], foot[0], foot[1]] : face, c = (x0 + x1) / 2; return i ? [[c - lw / 2, y1 + 8, 0], [c - lw - 8, y1 + 4, 1], [c + 8, y1 + 4, 1], [c - lw / 2, y1 + lh + 12, 2], [c - lw - 30, y1 - lh, 3], [c + 30, y1 - lh, 3]] : [[c - lw / 2, y0 - lh - 8, 0], [x1 + 8, y0 - lh / 2, 1], [x0 - lw - 8, y0 - lh / 2, 1], [x1 + 10, y0 + 6, 2], [x0 - lw - 10, y0 + 6, 2], [c - lw / 2, y0 - 2 * lh - 12, 3]]; };
    const places = room.sizes.map((z, i) => spots(z, i).map(([x, t, k], j) => { const X = clamp(x, 6, w - z[0] - 6), Y = clamp(t, 6, h - z[1] - 4), b = [X, Y, X + z[0], Y + z[1]]; return { b, j, k: k + (Math.abs(X - x) + Math.abs(Y - t)) * 0.05 - (pick[i] === j ? 0.6 : 0) + 30 * (over(b, face) + room.keep.filter((r) => over(b, r, 6)).length) }; }));
    let best = Infinity, chosen; for (const a of places[0]) for (const b of places[1]) { const k = a.k + b.k + (over(a.b, b.b) ? 30 : 0); if (k < best) { best = k; chosen = [a, b]; } } pick = chosen.map((p) => p.j); placed({ eye: chosen[0].b, box: chosen[1].b, exact: true, on: true });
  }
  function render() { const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr); if (!w || !h) return; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } draw(); }
  const ask = () => { if (!dead && !raf && visibleNow) raf = requestAnimationFrame(tick); };
  function tick(now) {
    raf = 0; if (dead || gl.isContextLost()) return; const dt = last ? Math.min(50, now - last) / 1000 : 0; last = now; let more = false; const d = wantView - st.view;
    if (d) { const s = calm.matches ? 1 : dt / TIMES.view; st.view = Math.abs(d) <= s ? wantView : st.view + Math.sign(d) * s; more = true; }
    if (turning) { turning = Math.max(0, turning - dt / TIMES.turn); st.look = turning ? glance(1 - turning) : 0; more = true; }
    render(); if (more) ask(); else last = 0;
  }

  const pts = new Map(), down = (e) => { if (e.button > 0 || pts.size) return; pts.set(e.pointerId, [e.clientX, e.clientY]); try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } };
  const move = (e) => { const p = pts.get(e.pointerId); if (!p) return; const x = e.clientX - p[0], y = e.clientY - p[1]; if (wantView) api.turn(-x * 0.006, y * 0.005); else { st.side = clamp(st.side - (x * 1.3) / canvas.clientWidth, -SIDE, SIDE); ask(); } pts.set(e.pointerId, [e.clientX, e.clientY]); }, up = (e) => { pts.delete(e.pointerId); };
  const keys = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }, key = (e) => { if (e.ctrlKey || e.metaKey || e.altKey || !keys[e.key] || !wantView) return; api.turn(...keys[e.key]); e.preventDefault(); };
  const lost = (e) => { e.preventDefault(); if (dead) return; dead = true; onLost(); };
  const on = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['keydown', key], ['webglcontextlost', lost]]; on.forEach((a) => canvas.addEventListener(...a));
  const ro = new ResizeObserver(() => { if (dead) return; if (first) { first = false; ask(); } else render(); }), io = new IntersectionObserver((e) => { visibleNow = e[e.length - 1].isIntersecting; last = 0; ask(); }); ro.observe(canvas); io.observe(canvas);

  const api = {
    /** The head looks to both sides and comes back. Where motion is reduced, each press is one look, at once. */
    play() { if (calm.matches) st.look = [LOOK, -LOOK, 0][step++ % 3]; else if (!turning) turning = 1; ask(); return true; },
    /** false: at the viewpoint. true: the whole arrangement, its mirrors turned to clear glass. */
    outside(v) { wantView = +v; if (v) Object.assign(st, HOME); else st.side = 0; pts.clear(); ask(); },
    turn(a, b) { if (!wantView) return; st.az = clamp(st.az + a, -0.74, 0.74); st.el = clamp(st.el + b, 0.08, 1.2); ask(); },
    get busy() { return !!raf; }, get stats() { return { ...st, turning, frames, triangles: drawn, error: gl.getError() }; }, render,
    lab: { st, draw, camera, gl, hold(o) { Object.assign(st, o); if ('view' in o) wantView = Math.round(o.view); render(); } },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); on.forEach(([k, h]) => canvas.removeEventListener(k, h)); box.free(); gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.width = canvas.height = 1; },
  };
  return api;
}
