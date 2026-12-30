/**
 * Tilt Room viewer: WebGL 2, no libraries. One rigid tilted room and one guest who stands upright. From the viewpoint, held square to the room, the guest
 * seems to lean; turning the picture to true level, or looking from outside, shows that the room is what leans. Only the camera turns, never the model.
 */
import { read, toolbox, TONE, LINE_V, LINE_F, strips, frustum, seen, mix, ease, clamp, dot, cross, unit } from './kit.js';
import { EYE, PITCH, ROOM, THICK, PANEL, STRIPS, GUEST, GROUND, toLevel, toRoom, upright, level } from './tilt-geometry.js';

export const TIMES = { level: 7, view: 2.4 };
const { left: X0, right: X1, front: Y0, wall: Y1, height: H } = ROOM, STEP = 1.1, LIGHT = 1, HOME = { az: -0.42, el: 0.15 }, LIMIT = { az: 1.35, low: 0.03, high: 1.2 }, AWAY = 11;
const f = (v) => v.toFixed(4), v3 = (v) => `vec3(${v.map(f).join(',')})`, SUN = unit(toRoom([-0.5, -0.62, 0.72])), UP = upright(1), ACROSS = toRoom([1, 0, 0]);

const BODY_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aL;uniform mat4 uVP;uniform vec3 uAt;out vec3 vN,vC,vL,vP;
void main(){vN=vec3(-aN.xy,aN.z);vC=aC.rgb*aC.rgb;vL=aL.rgb*aL.rgb;vP=vec3(-aP.xy,aP.z)/16000.+uAt;gl_Position=uVP*vec4(vP,1.);}`;
const BODY_F = `in vec3 vN,vC,vL,vP;uniform vec3 uEye;uniform float uLight;out vec4 o;${TONE}
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP),l=vL*uLight;float e=pow(1.-max(dot(n,v),0.),4.);o=vec4(tone(vC*l+l*(.006+.045*e),gl_FragCoord.xy),1.);}`;
/** The inside of the room: 0 floor, 1 patterned wall, 2 side walls, 3 ceiling. */
const ROOM_V = `layout(location=0) in vec3 aP;layout(location=1) in vec2 aU;uniform mat4 uVP;out vec3 vP;out vec2 vU;void main(){vP=aP;vU=aU;gl_Position=uVP*vec4(aP,1.);}`;
const ROOM_F = `in vec3 vP;in vec2 vU;uniform sampler2D uSheet,uPanel;uniform vec3 uEye;uniform float uLight,uGloss;uniform int uKind;out vec4 o;${TONE}
float strip(vec2 p,float w){float m=0.;${STRIPS.x.map((x) => `m=max(m,1.-smoothstep(${f(STRIPS.half)}-w,${f(STRIPS.half)}+w,abs(p.x-(${f(x)}))));`).join('')}return m*smoothstep(${f(STRIPS.from)}-w,${f(STRIPS.from)}+w,p.y)*(1.-smoothstep(${f(STRIPS.to)}-w,${f(STRIPS.to)}+w,p.y));}
void main(){vec3 l=texture(uSheet,vU).rgb;l*=l*uLight;vec3 c=vec3(.74,.68,.55),add=vec3(0.),d=normalize(vP-uEye);
 if(uKind==0){float e=pow(1.-abs(d.z),4.);c=vec3(.050,.080,.30);add=l*(.012+.05*e);}
 if(uKind==1){float u=(vP.x-(${f(PANEL.joint)}))/${f(PANEL.width)},w=fwidth(vP.x);c=textureGrad(uPanel,vec2(u,vP.z/${f(H)}),vec2(dFdx(u),dFdx(vP.z)/${f(H)}),vec2(dFdy(u),dFdy(vP.z)/${f(H)})).rgb;
  float j=(abs(fract(u+.5)-.5))*${f(PANEL.width)};c*=1.-.55*(1.-smoothstep(.0012,.0012+w*1.2,j));vec3 r=vec3(d.x,-d.y,d.z);float e=.045+.30*pow(1.-abs(d.y),4.);add=l*e*.35;
  if(r.z>.01){vec3 q=vP+r*(${f(H)}-vP.z)/r.z;add+=vec3(1.,.95,.86)*strip(q.xy,.03)*e*5.*uGloss*step(q.y,${f(Y1)})*step(${f(Y0)},q.y);}}
 if(uKind==3){c=vec3(.80,.76,.66);add=vec3(1.25,1.20,1.10)*strip(vP.xy,.004);l=min(l,vec3(1.1));}
 o=vec4(tone(c*l+add,gl_FragCoord.xy),1.);}`;
/** The outside of the room and the plain block it rests on. */
const SHELL_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;uniform mat4 uVP;out vec3 vP,vN,vC;void main(){vP=aP;vN=aN;vC=aC;gl_Position=uVP*vec4(aP,1.);}`;
const SHELL_F = `in vec3 vP,vN,vC;out vec4 o;${TONE}
void main(){vec3 n=normalize(vN);float h=dot(vP,${v3(UP)})-(${f(GROUND)}),l=.40+.26*(dot(n,${v3(UP)})*.5+.5)+.42*max(0.,dot(n,${v3(SUN)}));l*=1.-.30*exp(-max(h,0.)/.22);o=vec4(tone(vC*l,gl_FragCoord.xy),1.);}`;
const GROUND_V = `layout(location=0) in vec2 a;uniform mat4 uVP;out vec2 P;void main(){P=a;gl_Position=uVP*vec4(a.x*${v3(ACROSS)}+vec3(0.,a.y,0.)+${f(GROUND)}*${v3(UP)},1.);}`;
const GROUND_F = `in vec2 P;uniform sampler2D uShade;uniform vec4 uBox;uniform float uScale;out vec4 o;
float seam(float v){float d=abs(fract(v+.5)-.5),p=fwidth(v);return (1.-smoothstep(.004,.004+p*1.2,d))*min(1.,.012/max(p,1e-4));}
void main(){vec2 u=(P-uBox.xz)/(uBox.yw-uBox.xz);vec3 s=texture(uShade,u).rgb;vec2 m=min(u,1.-u);s=mix(vec3(1.),s*s*uScale,smoothstep(0.,.14,min(m.x,m.y)));
 vec3 c=vec3(.845,.843,.880)*(1.-.07*max(seam(P.x/.8),seam(P.y/.8)));float r=length(P-vec2(.35,.9));c=mix(c,vec3(.957,.957,.973),smoothstep(2.4,6.4,r));o=vec4(c*pow(s,vec3(.62)),1.);o.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.;}`;

/** @param placed told where the labels belong, as shares of the stage ({ eye, box, on }), at every picture. */
export async function createViewer(canvas, { url, signal, fresh, onLost = () => {}, placed = () => {} }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' }); if (!gl) throw new Error('WebGL 2 is not available');
  const { head, get } = await read(url, { signal, cache: fresh ? 'reload' : 'default' }), pictures = await Promise.all(['light', 'panel', 'ground'].map((k) => createImageBitmap(new Blob([get(k, Uint8Array)], { type: 'image/webp' }), { imageOrientation: 'flipY' }))); if (signal?.aborted) throw new Error('Closed while loading');
  const box = toolbox(gl), { program, shape, keep } = box, BODY = program(BODY_V, BODY_F), INSIDE = program(ROOM_V, ROOM_F), SHELL = program(SHELL_V, SHELL_F), LEVEL = program(GROUND_V, GROUND_F), LINE = program(LINE_V, LINE_F), U8 = gl.UNSIGNED_BYTE;
  const guest = shape([[get('gp', Int16Array), 3, gl.SHORT], [get('gn', Int8Array), 3, gl.BYTE, true], [get('gc', Uint8Array), 4, U8, true], [get('gl', Uint8Array), 4, U8, true]], get('gf', Uint16Array)), ground = shape([[new Float32Array([-16, -16, 16, -16, 16, 16, -16, -16, 16, 16, -16, 16]), 2]]);
  const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
  pictures.forEach((p, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, keep(gl.createTexture(), 'Texture')); const print = i === 1; gl.texImage2D(gl.TEXTURE_2D, 0, print ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, U8, p); p.close(); if (print) { gl.generateMipmap(gl.TEXTURE_2D); if (sharp) gl.texParameteri(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
    for (const [k, v] of [['MIN_FILTER', print ? 'LINEAR_MIPMAP_LINEAR' : 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', print ? 'REPEAT' : 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
  });

  // the five sides of the room, each lit from its own tile of the sheet; corners anticlockwise from the lower left, seen from inside
  const tile = (k, p) => { const [x, y, w, h] = head.tiles[k], [W, T] = head.sheet, at = [[0, 0], [1, 0], [1, 1], [0, 1]], order = [0, 1, 2, 0, 2, 3]; return shape([[new Float32Array(order.flatMap((i) => p[i])), 3], [new Float32Array(order.flatMap((i) => [(x + at[i][0] * w) / W, (y + at[i][1] * h) / T])), 2]]); };
  const sides = {
    floor: [0, tile('floor', [[X0, Y0, 0], [X1, Y0, 0], [X1, Y1, 0], [X0, Y1, 0]])], back: [1, tile('back', [[X0, Y1, 0], [X1, Y1, 0], [X1, Y1, H], [X0, Y1, H]])],
    left: [2, tile('left', [[X0, Y0, 0], [X0, Y1, 0], [X0, Y1, H], [X0, Y0, H]])], right: [2, tile('right', [[X1, Y1, 0], [X1, Y0, 0], [X1, Y0, H], [X1, Y1, H]])], roof: [3, tile('roof', [[X0, Y1, H], [X1, Y1, H], [X1, Y0, H], [X0, Y0, H]])],
  };
  const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
  const solid = (list) => { const P = [], N = [], C = []; for (const [b, t, c] of list) for (const q of [[b[3], b[2], b[1], b[0]], t, ...[0, 1, 2, 3].map((i) => [b[i], b[(i + 1) % 4], t[(i + 1) % 4], t[i]])]) { const n = unit(cross(sub(q[1], q[0]), sub(q[2], q[0]))); for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...q[i]); N.push(...n); C.push(...c); } } return shape([[new Float32Array(P), 3], [new Float32Array(N), 3], [new Float32Array(C), 3]]); };
  const slab = ([x0, y0, z0], [x1, y1, z1], c) => [[[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], c];
  const T = THICK, G = 0.002, PALE = [0.80, 0.79, 0.84], BLOCK = [0.40, 0.40, 0.47], foot = [X0 - T, X1 + T].map((x) => toLevel([x, 0, -T])[0]), under = (y) => [toRoom([foot[0], y, GROUND]), toRoom([foot[1], y, GROUND])];
  const [a0, b0] = under(Y0 + 0.04), [a1, b1] = under(Y1), shell = {
    base: solid([slab([X0 - T, Y0, -T], [X1 + T, Y1 + T, -G], [0.06, 0.09, 0.32]), slab([X0 - T, Y1 + G, 0], [X1 + T, Y1 + T, H], PALE), [[a0, b0, b1, a1], [[X0 - T, Y0 + 0.04, -T], [X1 + T, Y0 + 0.04, -T], [X1 + T, Y1, -T], [X0 - T, Y1, -T]], BLOCK]]),
    left: solid([slab([X0 - T, Y0, 0], [X0 - G, Y1, H], PALE)]), right: solid([slab([X1 + G, Y0, 0], [X1 + T, Y1, H], PALE)]), roof: solid([slab([X0 - T, Y0, H + G], [X1 + T, Y1 + T, H + T], PALE)]),
  };
  const loop = (p) => p.map((q, i) => [q, p[(i + 1) % p.length]]), edge = (x) => shape(strips(loop([[x, Y0, 0], [x, Y0, H], [x, Y1, H], [x, Y1, 0]]))), rims = { left: edge(X0), right: edge(X1), roof: shape(strips(loop([[X0, Y0, H], [X1, Y0, H], [X1, Y1, H], [X0, Y1, H]]))) };
  // true upright through the guest, the room's own upright, and where to stand
  const HEEL = [GUEST[0], GUEST[1], 0.004], TOP = add(HEEL, upright(1), 1.92), plumb = shape(strips([[HEEL, TOP]])), square = shape(strips([[HEEL, add(HEEL, [0, 0, 1], 1.92)]])), arc = shape(strips(Array.from({ length: 24 }, (_, i) => [i, i + 1].map((k) => add(HEEL, upright(k / 24), 1.8)))));
  const mark = shape(strips([...[0.17, 0.1].flatMap((r) => loop(Array.from({ length: 40 }, (_, i) => [r * Math.cos(i * Math.PI / 20), r * Math.sin(i * Math.PI / 20), 0.004]))), [[0, 0, 0.004], EYE]]));
  const MIDDLE = toLevel([(X0 + X1) / 2, (Y0 + Y1) / 2, H * 0.36]), frame = [X0 - T, X1 + T].flatMap((x) => [Y0, Y1 + T].flatMap((y) => [[x, y, -T], [x, y, H + T], toRoom([toLevel([x, y, -T])[0], y, GROUND])]));

  const calm = matchMedia('(prefers-reduced-motion: reduce)'), st = { view: 0, step: 0, side: 0, held: 0, ...HOME }; let wantView = 0, wantStep = 0, raf = 0, last = 0, dead = false, visible = true, first = true, frames = 0, held = false;
  const looking = (from, to, up) => { const d = unit(sub(to, from)), r = unit(cross(d, up)); return { f: d, r, u: cross(r, d) }; };
  const ahead = [0, Math.cos(PITCH) * 1.9, EYE[2] - Math.sin(PITCH) * 1.9];

  /** At the viewpoint the camera is held square to the room, as in the photograph; it can turn to true level there. Outside, true level always. */
  function camera() {
    const A = canvas.width / canvas.height, tall = A < 1.12, t = ease(st.view), n = Math.max(level(st.step), st.held), aside = Math.min(1, Math.abs(st.side) / STEP), az = mix(HOME.az, st.az, t), el = mix(HOME.el, st.el, t);
    const stand = [st.side + 0.1 * n, Math.abs(st.side) * 0.1 - 0.42 * n, EYE[2]], away = toRoom(add(MIDDLE, [Math.cos(el) * Math.sin(az), -Math.cos(el) * Math.cos(az), Math.sin(el)], AWAY)), middle = toRoom(MIDDLE), look = ahead.map((v, i) => mix(i ? v : 0.18 * aside, [0.42, 1.8, 1][i], n));
    const e = stand.map((v, i) => mix(v, away[i], t)), now = looking(e, look.map((v, i) => mix(v, middle[i], t)), upright(mix(n, 1, t)));
    const [hh, cx, cy] = tall ? [mix(0.76, 0.86, n), mix(0.06, 0, n), mix(-0.10, -0.06, n)] : [mix(0.71, 0.73, n), 0, mix(-0.045, -0.05, n)], inside = [hh * A, hh, cx, cy];
    const B = looking(away, middle, upright(1)); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of frame) { const q = sub(p, away), z = dot(q, B.f), x = dot(q, B.r) / z, y = dot(q, B.u) / z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const pad = tall ? [0.90, 0.62, -0.02] : [0.86, 0.76, 0.005], h = Math.max((y1 - y0) / 2 / pad[1], (x1 - x0) / 2 / pad[0] / A), outside = [h * A, h, (x0 + x1) / 2, (y0 + y1) / 2 - h * pad[2] * 2];
    return { e, n, vp: frustum(now, e, inside.map((v, i) => mix(v, outside[i], t)), 0.05) };
  }
  function draw() {
    const { e, n, vp } = camera(), t = ease(st.view), use = ({ p, u }) => { gl.useProgram(p); gl.uniformMatrix4fv(u.uVP, false, vp); return u; }, light = LIGHT * head.scale; let u;
    const gone = { left: e[0] < X0 - T, right: e[0] > X1 + T, roof: e[2] > H + T }; // a side seen from behind is left out, so the inside stays in view
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0.957, 0.957, 0.973, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    if (t) { u = use(LEVEL); gl.uniform1i(u.uShade, 2); gl.uniform4f(u.uBox, ...head.ground); gl.uniform1f(u.uScale, head.groundScale); ground.draw(); }
    gl.enable(gl.CULL_FACE); if (t) { use(SHELL); for (const k in shell) if (!gone[k]) shell[k].draw(); }
    u = use(INSIDE); gl.uniform1i(u.uSheet, 0); gl.uniform1i(u.uPanel, 1); gl.uniform3fv(u.uEye, e); gl.uniform1f(u.uLight, light); gl.uniform1f(u.uGloss, 1 - t); for (const k in sides) if (!gone[k]) { gl.uniform1i(u.uKind, sides[k][0]); sides[k][1].draw(); }
    u = use(BODY); gl.uniform3fv(u.uEye, e); gl.uniform1f(u.uLight, light); gl.uniform3f(u.uAt, GUEST[0] + 0.017, GUEST[1], 0.001); guest.draw(); gl.disable(gl.CULL_FACE);
    const a = clamp(t * 2 - 1, 0, 1), b = Math.max(a, clamp(n * 2.5 - 1.5, 0, 1) * (1 - t));
    if (b > 0) {
      const px = canvas.width / canvas.clientWidth || 1, wide = (w) => gl.uniform1f(u.uWide, w * px); gl.enable(gl.BLEND); gl.depthMask(false); u = use(LINE); gl.uniform2f(u.uView, canvas.width, canvas.height); gl.uniform1f(u.uDash, 0); wide(1.2);
      if (a) { gl.uniform4f(u.uC, 0.30, 0.30, 0.42, a * 0.5); for (const k in rims) if (gone[k]) rims[k].draw(); gl.uniform4f(u.uC, 0.76, 0.06, 0.62, a); wide(1.8); mark.draw(); }
      wide(2.6); gl.uniform4f(u.uC, 1, 1, 1, b * 0.5); wide(4.4); plumb.draw(); square.draw(); gl.uniform4f(u.uC, 0.04, 0.27, 0.72, b); wide(2.6); plumb.draw(); gl.uniform1f(u.uDash, 0.075); gl.uniform4f(u.uC, 0.08, 0.07, 0.16, b); wide(1.8); square.draw(); gl.uniform1f(u.uDash, 0); arc.draw(); gl.disable(gl.BLEND); gl.depthMask(true);
    }
    frames++; const share = (p) => { const [x, y] = seen(vp, p); return [x / 2 + 0.5, 0.5 - y / 2]; };
    placed({ eye: clear(share([0, 0, 0]), share(HEEL), share(TOP)), box: share(TOP), on: st.view === 1 });
    const [p, q, r] = [HEEL, TOP, add(HEEL, [0, 0, 1])].map(share), slope = (m) => Math.atan2((m[0] - p[0]) * canvas.width, (p[1] - m[1]) * canvas.height); return { guest: slope(q), room: slope(r), share };
  }
  /** The viewpoint's label slides sideways, away from the guest, whenever the two would meet. */
  function clear([x, y], [hx, hy], [tx, ty]) { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, mid = (hx + tx) / 2, room = 52 / w + (hy - ty) * h * 0.24 / w; return y + 36 / h < ty || y > hy + 0.02 || Math.abs(x - mid) >= room ? [x, y] : [mid + (x < mid ? -room : room), y]; }
  function render() { const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr); if (!w || !h) return; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } draw(); }
  const ask = () => { if (!dead && !raf && visible) raf = requestAnimationFrame(tick); };
  function tick(now) {
    raf = 0; if (dead || gl.isContextLost()) return; const dt = last ? Math.min(50, now - last) / 1000 : 0; last = now; let more = false;
    const go = (k, to, time) => { const d = to - st[k]; if (!d) return; const s = calm.matches ? 1 : dt / time; st[k] = Math.abs(d) <= s ? to : st[k] + Math.sign(d) * s; more = true; };
    go('view', wantView, TIMES.view); if (wantStep) { go('step', 1, TIMES.level); if (st.step === 1) st.step = wantStep = 0; }
    if (st.side && !held) { st.side *= calm.matches ? 0 : Math.exp(-dt * 4); if (Math.abs(st.side) < 0.002) st.side = 0; more = true; }
    render(); if (more) ask(); else last = 0;
  }

  const pts = new Map(), down = (e) => { if (e.button > 0 || pts.size) return; pts.set(e.pointerId, [e.clientX, e.clientY]); held = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } };
  const move = (e) => { const p = pts.get(e.pointerId); if (!p) return; const x = p[0] - e.clientX, y = e.clientY - p[1]; if (wantView) api.turn(x * 0.006, y * 0.005); else if (!wantStep && !st.held) { st.side = clamp(st.side + x * 1.8 / canvas.clientWidth, -STEP, STEP); ask(); } pts.set(e.pointerId, [e.clientX, e.clientY]); }, up = (e) => { pts.delete(e.pointerId); held = pts.size > 0; ask(); };
  const keys = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }, key = (e) => { if (e.ctrlKey || e.metaKey || e.altKey || !keys[e.key] || !wantView) return; api.turn(...keys[e.key]); e.preventDefault(); };
  const lost = (e) => { e.preventDefault(); if (dead) return; dead = true; onLost(); };
  const on = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['keydown', key], ['webglcontextlost', lost]]; on.forEach((a) => canvas.addEventListener(...a));
  const ro = new ResizeObserver(() => { if (dead) return; if (first) { first = false; ask(); } else render(); }), io = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; last = 0; ask(); }); ro.observe(canvas); io.observe(canvas);

  const api = {
    /** The picture turns to true level and back. With reduced motion: there, and back when asked again. */
    play() { if (wantStep || wantView || st.view) return false; if (calm.matches) st.held = 1 - st.held; else { st.side = 0; wantStep = 1; } ask(); return true; },
    /** false: back to the viewpoint. true: the whole room, on level ground. */
    outside(v) { wantView = +v; if (v) Object.assign(st, HOME); else st.held = 0; pts.clear(); held = false; ask(); },
    turn(a, b) { if (!wantView) return; st.az = clamp(st.az + a, -LIMIT.az, LIMIT.az); st.el = clamp(st.el + b, LIMIT.low, LIMIT.high); ask(); },
    get busy() { return !!raf; }, get stats() { return { ...st, frames, triangles: guest.n / 3, error: gl.getError() }; }, render,
    lab: { st, draw, camera, gl, hold(o) { Object.assign(st, o); if ('view' in o) wantView = Math.round(o.view); render(); const { guest: g, room } = draw(); return { guest: g, room }; } },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); on.forEach(([k, h]) => canvas.removeEventListener(k, h)); box.free(); gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.width = canvas.height = 1; },
  };
  return api;
}
