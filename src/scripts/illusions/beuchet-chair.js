/**
 * Beuchet Chair viewer: WebGL 2, no libraries. A near part (legs, rails, one post) and a far part (seat and back) that make one chair from the
 * viewpoint, with two people of equal height. One step to the side, or the view from outside, shows the gap. Nothing is scaled to make it so.
 */
import { read, toolbox, TONE, LINE_V, LINE_F, strips, basis, frustum, seen, mix, ease, clamp, least, dot } from './kit.js';
import { EYE, TILT, ROLL, LENS, SIZE, STAND, SIT, NEAR, FAR_SEAT, FAR_BACK, believed, step } from './beuchet-geometry.js';

export const TIMES = { step: 5.5, view: 2.4 };
const STEP = 0.95, LIGHT = 1.0, MIDDLE = [0.16, 1.6, 0.58], AWAY = 11, HOME = { az: 0.92, el: 0.4 }, AHEAD = 2.3;

const BODY_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aL;uniform mat4 uVP;uniform vec4 uAt;uniform float uSize;out vec3 vN,vC,vL,vP;
void main(){float c=cos(uAt.w),s=sin(uAt.w);mat2 r=mat2(c,s,-s,c);vec3 q=aP/16000.*uSize;vN=vec3(r*aN.xy,aN.z);vC=aC.rgb*aC.rgb;vL=aL.rgb*aL.rgb;vP=vec3(r*q.xy+uAt.xy,q.z+uAt.z);gl_Position=uVP*vec4(vP,1.);}`;
const BODY_F = `in vec3 vN,vC,vL,vP;uniform vec3 uEye;uniform float uLight;out vec4 o;${TONE}
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP),l=vL*uLight;float e=pow(1.-max(dot(n,v),0.),4.);o=vec4(tone(vC*l+l*(.006+.045*e),gl_FragCoord.xy),1.);}`;
const CHAIR_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aU;layout(location=3) in vec4 aC;uniform mat4 uVP;out vec3 vN,vC,vP;out vec2 vU;
void main(){vN=aN;vC=aC.rgb*aC.rgb;vP=aP/8000.;vU=aU;gl_Position=uVP*vec4(vP,1.);}`;
const CHAIR_F = `in vec3 vN,vC,vP;in vec2 vU;uniform sampler2D uAtlas;uniform vec3 uEye;uniform float uLight;out vec4 o;${TONE}
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP),l=texture(uAtlas,vU).rgb;l*=l*uLight;vec3 h=normalize(v+normalize(vec3(-1.9,-.9,3.6)-vP));
 float e=pow(1.-max(dot(n,v),0.),5.);o=vec4(tone(vC*l+l*(.010+.10*e+.10*pow(max(dot(n,h),0.),38.)),gl_FragCoord.xy),1.);}`;
const FLOOR_V = `layout(location=0) in vec2 a;uniform mat4 uVP;out vec2 P;void main(){P=a;gl_Position=uVP*vec4(a,0.,1.);}`;
const FLOOR_F = `in vec2 P;uniform sampler2D uFloor;uniform vec4 uBox;uniform float uScale;out vec4 o;
float seam(float v){float d=abs(fract(v+.5)-.5),p=fwidth(v);return (1.-smoothstep(.004,.004+p*1.2,d))*min(1.,.012/max(p,1e-4));}
void main(){vec2 u=(P-uBox.xz)/(uBox.yw-uBox.xz),q=mat2(.957,-.289,.289,.957)*(P-vec2(-.2,1.4))/.8;vec3 s=texture(uFloor,u).rgb;vec2 m=min(u,1.-u);s=mix(vec3(1.),s*s*uScale,smoothstep(0.,.12,min(m.x,m.y)));
 vec3 c=vec3(.845,.843,.880)*(1.-.07*max(seam(q.x),seam(q.y)));float r=length((P-vec2(.2,1.9))*vec2(1.,.92));c=mix(c,vec3(.957,.957,.973),smoothstep(1.2,4.4,r));o=vec4(c*mix(vec3(1.),pow(s,vec3(.62)),1.),1.);o.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.;}`;

/** @param placed told where the labels belong, as shares of the stage ({ eye, box, on }), at every picture. */
export async function createViewer(canvas, { url, signal, fresh, onLost = () => {}, placed = () => {} }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' }); if (!gl) throw new Error('WebGL 2 is not available');
  const { head, get } = await read(url, { signal, cache: fresh ? 'reload' : 'default' }), pictures = await Promise.all(['atlas', 'floor'].map((k) => createImageBitmap(new Blob([get(k, Uint8Array)], { type: 'image/webp' }), { imageOrientation: 'flipY' }))); if (signal?.aborted) throw new Error('Closed while loading');
  const box = toolbox(gl), { program, shape, keep } = box, BODY = program(BODY_V, BODY_F), CHAIR = program(CHAIR_V, CHAIR_F), FLOOR = program(FLOOR_V, FLOOR_F), LINE = program(LINE_V, LINE_F), U8 = gl.UNSIGNED_BYTE;
  const body = ['a', 'b'].map((k) => shape([[get(k + 'p', Int16Array), 3, gl.SHORT], [get(k + 'n', Int8Array), 3, gl.BYTE, true], [get(k + 'c', Uint8Array), 4, U8, true], [get(k + 'l', Uint8Array), 4, U8, true]], get(k + 'f', Uint16Array)));
  const chair = shape([[get('cp', Int16Array), 3, gl.SHORT], [get('cn', Int8Array), 3, gl.BYTE, true], [get('cu', Uint16Array), 2, gl.UNSIGNED_SHORT, true], [get('cc', Uint8Array), 4, U8, true]], get('cf', Uint16Array)), floor = shape([[new Float32Array([-14, -14, 14, -14, 14, 14, -14, -14, 14, 14, -14, 14]), 2]]);
  pictures.forEach((p, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, keep(gl.createTexture(), 'Texture')); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, U8, p); p.close(); for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]); });

  // the chair the eye believes in, with the fourth leg that is not there; the lines of sight; where to stand
  const loop = (p) => p.map((q, i) => [q, p[(i + 1) % p.length]]), seat = FAR_SEAT.map(believed), [tl, tr] = FAR_BACK.top.map(believed), [ll, lr] = FAR_BACK.low.map(believed);
  const ghost = shape(strips([...loop(seat), ...loop([tl, tr, lr, ll]), [tl, [tl[0], tl[1], 0]]])), rays = shape(strips([...FAR_SEAT.slice(0, 2), ...FAR_BACK.top].map((q) => [EYE, q])));
  const mark = shape(strips([...[0.17, 0.1].flatMap((r) => loop(Array.from({ length: 40 }, (_, i) => [r * Math.cos(i * Math.PI / 20), r * Math.sin(i * Math.PI / 20), 0.004]))), [[0, 0, 0.004], EYE]]));
  const frame = [[-0.17, 0, 0], [0.17, 0, 0], EYE, ...NEAR.map((p) => [...p, 0]), ...FAR_SEAT, ...FAR_SEAT.map(([x, y]) => [x, y, 0]), ...FAR_BACK.top, [STAND.at[0] - 0.2, STAND.at[1], 0], [STAND.at[0], STAND.at[1], 1.7 * SIZE]];

  const calm = matchMedia('(prefers-reduced-motion: reduce)'), st = { view: 0, step: 0, side: 0, ...HOME }; let wantView = 0, wantStep = 0, raf = 0, last = 0, dead = false, visible = true, first = true, frames = 0, held = false;
  const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), ahead = add(EYE, [0, Math.cos(TILT), -Math.sin(TILT)], AHEAD);
  const polar = (p) => { const [x, y, z] = sub(p, MIDDLE), d = Math.hypot(x, y, z); return [Math.atan2(x, -y), Math.asin(z / d), Math.log(d)]; }, place = ([a, e, d]) => add(MIDDLE, [Math.cos(e) * Math.sin(a), -Math.cos(e) * Math.cos(a), Math.sin(e)], Math.exp(d));

  /** At the viewpoint the picture is the photograph's own perspective; outside, the whole arrangement is fitted into the stage. The eye travels round it in an arc. */
  function camera() {
    const A = canvas.width / canvas.height, t = ease(st.view), away = place([st.az, st.el, Math.log(AWAY)]), side = STEP * step(st.step) + st.side, stand = add(EYE, [side, Math.abs(side) * 0.12, 0]);
    const from = polar(stand), to = polar(away), e = t === 0 ? stand : t === 1 ? away : place([from[0] + least(to[0] - from[0]) * t, mix(from[1], to[1], t), mix(from[2], to[2], t)]);
    const now = basis(e, ahead.map((v, i) => mix(v, MIDDLE[i], t))), a = ROLL * (1 - t), turned = { f: now.f, r: add(now.r.map((v) => v * Math.cos(a)), now.u, Math.sin(a)), u: add(now.u.map((v) => v * Math.cos(a)), now.r, -Math.sin(a)) };
    const [hh, cx, cy] = A < 1.12 ? [258, 130, 348] : [234, 150, 328], inside = [hh * A, hh, cx - 141, 250 - cy].map((v) => v / LENS);
    const B = basis(away, MIDDLE); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of frame) { const q = sub(p, away), z = dot(q, B.f), x = dot(q, B.r) / z, y = dot(q, B.u) / z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const pad = A < 1.12 ? [0.84, 0.51, -0.025] : canvas.clientHeight < 560 ? [0.86, 0.62, 0.02] : [0.86, 0.70, 0.01], h = Math.max((y1 - y0) / 2 / pad[1], (x1 - x0) / 2 / pad[0] / A), outside = [h * A, h, (x0 + x1) / 2, (y0 + y1) / 2 - h * pad[2] * 2];
    return { e, vp: frustum(turned, e, inside.map((v, i) => mix(v, outside[i], t)), 0.05) };
  }
  function draw() {
    const { e, vp } = camera(), t = ease(st.view), use = ({ p, u }) => { gl.useProgram(p); gl.uniformMatrix4fv(u.uVP, false, vp); return u; }; let u;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0.957, 0.957, 0.973, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    u = use(FLOOR); gl.uniform1i(u.uFloor, 1); gl.uniform4f(u.uBox, ...head.floor); gl.uniform1f(u.uScale, head.floorScale); floor.draw();
    gl.enable(gl.CULL_FACE); const light = LIGHT * head.scale;
    u = use(CHAIR); gl.uniform1i(u.uAtlas, 0); gl.uniform3fv(u.uEye, e); gl.uniform1f(u.uLight, light); chair.draw();
    u = use(BODY); gl.uniform3fv(u.uEye, e); gl.uniform1f(u.uLight, light); gl.uniform1f(u.uSize, SIZE); [STAND, SIT].forEach((q, i) => { gl.uniform4f(u.uAt, ...q.at, q.heading); body[i].draw(); });
    gl.disable(gl.CULL_FACE);
    if (t > 0.5) {
      const a = (t - 0.5) * 2, px = canvas.width / canvas.clientWidth || 1; gl.enable(gl.BLEND); gl.depthMask(false); u = use(LINE); gl.uniform2f(u.uView, canvas.width, canvas.height); gl.uniform1f(u.uWide, 1.5 * px); gl.uniform1f(u.uDash, 0);
      gl.uniform4f(u.uC, 0.76, 0.06, 0.62, a * 0.8); rays.draw(); mark.draw(); gl.disable(gl.DEPTH_TEST); gl.uniform1f(u.uDash, 0.055); gl.uniform4f(u.uC, 0.04, 0.27, 0.72, 0.95 * a); ghost.draw(); gl.disable(gl.BLEND); gl.depthMask(true);
    }
    frames++; const share = (p) => { const [x, y] = seen(vp, p); return [x / 2 + 0.5, 0.5 - y / 2]; }, tall = (q, h) => (share(q.at)[1] - share(add(q.at, [0, 0, h * SIZE]))[1]) * canvas.height;
    placed({ eye: share(add(EYE, [0, 0, 0.03])), box: share([tl[0], tl[1], 0]), on: st.view === 1 });
    return { share, stand: tall(STAND, 1.68), sit: tall(SIT, 0.88) };
  }
  function render() { const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr); if (!w || !h) return; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } draw(); }
  const ask = () => { if (!dead && !raf && visible) raf = requestAnimationFrame(tick); };
  function tick(now) {
    raf = 0; if (dead || gl.isContextLost()) return; const dt = last ? Math.min(50, now - last) / 1000 : 0; last = now; let more = false;
    const go = (k, to, time) => { const d = to - st[k]; if (!d) return; const s = calm.matches ? 1 : dt / time; st[k] = Math.abs(d) <= s ? to : st[k] + Math.sign(d) * s; more = true; };
    go('view', wantView, TIMES.view); if (wantStep) { go('step', 1, TIMES.step); if (st.step === 1) st.step = wantStep = 0; }
    if (st.side && !held && !(calm.matches && !wantView)) { st.side *= calm.matches ? 0 : Math.exp(-dt * 4); if (Math.abs(st.side) < 0.002) st.side = 0; more = true; }
    render(); if (more) ask(); else last = 0;
  }

  const pts = new Map(), down = (e) => { if (e.button > 0 || pts.size) return; pts.set(e.pointerId, [e.clientX, e.clientY]); held = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } };
  const move = (e) => { const p = pts.get(e.pointerId); if (!p) return; const x = p[0] - e.clientX, y = e.clientY - p[1]; if (wantView) api.turn(x * 0.006, y * 0.005); else if (!wantStep) { st.side = clamp(st.side + x * 1.6 / canvas.clientWidth, -1.1, 1.1); ask(); } pts.set(e.pointerId, [e.clientX, e.clientY]); }, up = (e) => { pts.delete(e.pointerId); held = pts.size > 0; ask(); };
  const keys = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }, key = (e) => { if (e.ctrlKey || e.metaKey || e.altKey || !keys[e.key] || !wantView) return; api.turn(...keys[e.key]); e.preventDefault(); };
  const lost = (e) => { e.preventDefault(); if (dead) return; dead = true; onLost(); };
  const on = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['keydown', key], ['webglcontextlost', lost]]; on.forEach((a) => canvas.addEventListener(...a));
  const ro = new ResizeObserver(() => { if (dead) return; if (first) { first = false; ask(); } else render(); }), io = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; last = 0; ask(); }); ro.observe(canvas); io.observe(canvas);

  const api = {
    /** One step to the side and back. With reduced motion: there, and back when asked again. */
    play() { if (wantStep || wantView || st.view) return false; if (calm.matches) st.side = st.side ? 0 : STEP; else { st.side = 0; wantStep = 1; } ask(); return true; },
    /** false: back to the viewpoint. true: the arrangement as it really is. */
    outside(v) { wantView = +v; if (v) Object.assign(st, HOME); if (calm.matches) st.side = 0; pts.clear(); held = false; ask(); },
    turn(a, b) { if (!wantView) return; st.az = least(st.az + a); st.el = clamp(st.el + b, 0.05, 1.5); ask(); },
    get busy() { return !!raf; }, get stats() { return { ...st, frames, triangles: (chair.n + body[0].n + body[1].n) / 3, error: gl.getError() }; }, render,
    lab: { st, draw, camera, gl, hold(o) { Object.assign(st, o); if ('view' in o) wantView = Math.round(o.view); render(); const { stand, sit } = draw(); return { stand, sit }; } },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); on.forEach(([k, h]) => canvas.removeEventListener(k, h)); box.free(); gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.width = canvas.height = 1; },
  };
  return api;
}
