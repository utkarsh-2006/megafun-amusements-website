/**
 * Ames Room viewer: WebGL 2, no libraries. One real, slanted room and two people of equal height. From the viewpoint the room looks like a plain
 * box and the people look like a giant and a miniature; nothing is scaled to make it so. Pulled back, the same room shows its true shape.
 */
import { read, toolbox, people as bodies, PERSON_V, PERSON_F, SHADE, TONE, LINE_V, LINE_F, strips, basis, frustum, seen, mix, ease, clamp, cross, unit, dot } from './kit.js';
import { BOX, G, C, SIZE, LEFT, RIGHT, real, floorAt, people } from './ames-geometry.js';

export const TIMES = { swap: 5, view: 2.2 };
const LIGHT = 1.75, MIDDLE = [-0.05, 2.6, -0.2], AWAY = 22, HOME = { az: -0.36, el: 0.6 }, WALL = 0.06, BASE = floorAt(LEFT) - 0.16;
const f = (x) => `(${x.toFixed(6)})`;

const ROOM_V = `layout(location=0) in vec3 a;layout(location=1) in float k;uniform mat4 uVP;out vec3 P;flat out int K;void main(){P=a;K=int(k+.5);gl_Position=uVP*vec4(a,1.);}`;
const ROOM_F = `in vec3 P;flat in int K;uniform sampler2D uPrint;uniform mediump sampler2DArray uBaked;uniform float uScale,uLight;uniform vec3 uNormal[5];out vec4 o;${TONE}${SHADE}
void main(){vec3 q=P*${f(C)}/(1.-${f(G)}*P.x);  // where the eye believes this point is: the print is made for that, so it looks straight from the viewpoint
 float W=${f(BOX.right - BOX.left)},D=${f(BOX.back - BOX.front)},H=${f(BOX.ceiling - BOX.floor)},X=q.x-${f(BOX.left)},Y=q.y-${f(BOX.front)},Z=q.z-${f(BOX.floor)};
 vec2 t=K<2?vec2(X/W,Y/D):K==2?vec2(Y/D,Z/H):K==3?vec2(X/W,Z/H):vec2(1.-Y/D,Z/H);
 vec2 s=vec2(K==2?Y:K==3?D+X:D+W+D-Y,H-Z)/vec2(D*2.+W,H);vec3 print=texture(uPrint,s).rgb;            // read outside the branch, so its sharpness is worked out properly
 vec3 c=K==0?vec3(.30,.31,.34):K==1?vec3(.60,.61,.63):print,l=texture(uBaked,vec3(t,float(K))).rgb;c*=l*l*uScale*uLight;
 c*=shade(P,uNormal[K]);
 if(K==1){float d=min(abs(q.x+.40),abs(q.x-.457)),e=fwidth(q.x),y=step(Y,D-.06);c+=vec3(1.,.86,.66)*.30*exp(-d*d/.004)*y;c=mix(c,vec3(1.6,1.52,1.38),(1.-smoothstep(.018-e,.018+e,d))*y);}
 o=vec4(tone(c,gl_FragCoord.xy),1.);}`;
// the cut edges of the walls and the block the room stands on
const CUT_V = `layout(location=0) in vec3 a;layout(location=1) in vec3 n;uniform mat4 uVP;out vec3 N;void main(){N=n;gl_Position=uVP*vec4(a,1.);}`;
const CUT_F = `in vec3 N;out vec4 o;void main(){vec3 n=normalize(N);o=vec4(vec3(.80,.80,.835)+.16*max(n.z,0.)-.07*max(n.x,0.)+.05*max(-n.y,0.),1.);}`;
const GROUND_V = `layout(location=0) in vec3 a;uniform mat4 uVP;out vec2 P;void main(){P=a.xy;gl_Position=uVP*vec4(a,1.);}`;
const GROUND_F = `in vec2 P;uniform vec3 uC[4];uniform float uOn;out vec4 o;
void main(){float d=-9.,m=9.;for(int i=0;i<4;i++){vec2 a=uC[i].xy,b=uC[(i+1)%4].xy,e=b-a;d=max(d,dot(P-a,vec2(e.y,-e.x))/length(e));m=min(m,length(P-a-e*clamp(dot(P-a,e)/dot(e,e),0.,1.)));}if(d<0.)m=0.;float s=.30*exp(-m*4.5)+.10*exp(-m*1.5);o=vec4(vec3(.13,.12,.25),s*uOn);}`;
const FAN_V = `layout(location=0) in float i;uniform mat4 uVP;uniform vec3 uT[3];void main(){gl_Position=uVP*vec4(uT[int(i+.5)],1.);}`, FAN_F = `uniform vec4 uC;out vec4 o;void main(){o=uC;}`;

/** @param placed told where the labels belong, as shares of the stage ({ eye, box, on }), at every picture. */
export async function createViewer(canvas, { url, peopleUrl, signal, fresh, onLost = () => {}, placed = () => {} }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' }); if (!gl) throw new Error('WebGL 2 is not available');
  const how = { signal, cache: fresh ? 'reload' : 'default' }, [pack, crowd] = await Promise.all([read(url, how), read(peopleUrl, how)]);
  const picture = await createImageBitmap(new Blob([pack.get('print', Uint8Array)], { type: 'image/webp' })); if (signal?.aborted) throw new Error('Closed while loading');
  const box = toolbox(gl), { program, shape, keep } = box, BODY = program(PERSON_V, PERSON_F), ROOM = program(ROOM_V, ROOM_F), CUT = program(CUT_V, CUT_F), GROUND = program(GROUND_V, GROUND_F), LINE = program(LINE_V, LINE_F), FAN = program(FAN_V, FAN_F);

  // the room: corners named by f(ront) or b(ack), l(eft) or r(ight), and at the ceiling in capitals
  const at = (x, y, z) => [BOX[x], BOX[y], BOX[z]], corner = {}, plain = {}; for (const [y, a] of [['front', 'f'], ['back', 'b']]) for (const [x, b] of [['left', 'l'], ['right', 'r']]) for (const z of ['floor', 'ceiling']) { const n = z === 'floor' ? a + b : (a + b).toUpperCase(); plain[n] = at(x, y, z); corner[n] = real(plain[n]); }
  const V = corner, faces = [['fl', 'fr', 'br', 'bl'], ['FL', 'BL', 'BR', 'FR'], ['fl', 'bl', 'BL', 'FL'], ['bl', 'br', 'BR', 'BL'], ['br', 'fr', 'FR', 'BR']], P = [], K = [];
  const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), normals = faces.map(([a, b, c, d]) => unit(cross(sub(V[c], V[a]), sub(V[d], V[b]))));
  faces.forEach((n, k) => { for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...V[n[i]]); K.push(k); } }); const room = shape([[new Float32Array(P), 3], [new Float32Array(K), 1]]);
  const cp = [], cn = [], quad = (a, b, c, d) => { const n = unit(cross(sub(c, a), sub(d, b))); for (const v of [a, b, c, a, c, d]) { cp.push(...v); cn.push(...n); } };
  const X = [LEFT - WALL, RIGHT + WALL], outBack = unit([normals[3][0], normals[3][1], 0]).map((v) => -v), slope = (BOX.back / C) * -G, behind = (x) => BOX.back / C + slope * x + WALL / Math.abs(outBack[1]), front = (x) => BOX.front / C * (1 - G * x), top = (x) => BOX.ceiling / C * (1 - G * x);
  const o = { fl: [X[0], front(X[0])], bl: [X[0], behind(X[0])], br: [X[1], behind(X[1])], fr: [X[1], front(X[1])] }, up = (n) => [...o[n], top(o[n][0])], low = (n) => [...o[n], BASE], sill = (n) => [...o[n], floorAt(o[n][0])];
  quad(up('fl'), V.FL, V.BL, up('bl')); quad(up('bl'), V.BL, V.BR, up('br')); quad(up('br'), V.BR, V.FR, up('fr')); // tops of the three walls
  quad(sill('fl'), V.fl, V.FL, up('fl')); quad(V.fr, sill('fr'), up('fr'), V.FR); // and their front ends
  quad(low('fl'), low('fr'), sill('fr'), sill('fl')); quad(low('fr'), low('br'), sill('br'), sill('fr')); quad(low('bl'), low('fl'), sill('fl'), sill('bl')); quad(low('br'), low('bl'), sill('bl'), sill('br'));
  const cut = shape([[new Float32Array(cp), 3], [new Float32Array(cn), 3]]), ground = shape([[new Float32Array([-9, -6, BASE, 9, -6, BASE, 9, 12, BASE, -9, -6, BASE, 9, 12, BASE, -9, 12, BASE]), 3]]), fan = shape([[new Float32Array([0, 1, 2]), 1]]);
  const edges = (c) => ['fl fr', 'fr br', 'br bl', 'bl fl', 'FL FR', 'FR BR', 'BR BL', 'BL FL', 'fl FL', 'fr FR', 'bl BL', 'br BR'].map((e) => e.split(' ').map((n) => c[n])), ghost = shape(strips(edges(plain))), ray = shape([[null, 3], [null, 3], strips([[[0, 0, 0], [0, 0, 0]]])[2]]);
  const frame = [...Object.values(V), low('fl'), low('fr'), low('bl'), low('br')], [people1, people2] = bodies(gl, box, crowd), body = [people1, people2];

  const texture = (unit_, kind, set) => { gl.activeTexture(gl.TEXTURE0 + unit_); gl.bindTexture(kind, keep(gl.createTexture(), 'Texture')); set(); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(kind, w, gl.CLAMP_TO_EDGE); gl.texParameteri(kind, gl.TEXTURE_MAG_FILTER, gl.LINEAR); };
  texture(0, gl.TEXTURE_2D, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, picture); picture.close(); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameteri(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8); });
  const n = pack.head.size; texture(1, gl.TEXTURE_2D_ARRAY, () => { gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, n, n, 5, 0, gl.RGBA, gl.UNSIGNED_BYTE, pack.get('light', Uint8Array)); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR); });
  const probe = pack.get('probe', Float32Array), x0 = LEFT + 0.36, x1 = RIGHT - 0.36;
  /** The light around somebody at x: four heights, six sides. */
  const around = (x) => { const t = clamp((x - x0) / (x1 - x0), 0, 1) * 8, i = Math.min(7, Math.floor(t)), a = new Float32Array(72); for (let k = 0; k < 72; k++) a[k] = mix(probe[i * 72 + k], probe[(i + 1) * 72 + k], t - i); return a; };

  const calm = matchMedia('(prefers-reduced-motion: reduce)'), st = { view: 0, swap: 0, ...HOME }; let wantView = 0, wantSwap = 0, raf = 0, last = 0, dead = false, visible = true, first = true, frames = 0;

  /** At the viewpoint the picture is exactly what an eye there sees; pulled back, the whole room is fitted into the stage. */
  function camera() {
    const A = canvas.width / canvas.height, t = ease(st.view), d = [Math.cos(st.el) * Math.sin(st.az), -Math.cos(st.el) * Math.cos(st.az), Math.sin(st.el)], away = MIDDLE.map((v, i) => v + d[i] * AWAY), e = away.map((v) => v * t);
    const now = basis(e, MIDDLE.map((v, i) => mix([0, 2.6, 0][i], v, t))), inside = A < 1.12 ? [0.5, 0.5 / A, 0.095, 0.008 - (A < 1.12 ? 0.075 : 0)] : [0.445 * A, 0.445, 0.095, 0.008];
    const B = basis(away, MIDDLE); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of frame) { const q = sub(p, away), z = dot(q, B.f), x = dot(q, B.r) / z, y = dot(q, B.u) / z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const pad = A < 1.12 ? [0.9, 0.59, 0.02] : canvas.clientHeight < 560 ? [0.9, 0.68, 0.01] : [0.9, 0.78, 0], hh = Math.max((y1 - y0) / 2 / pad[1], (x1 - x0) / 2 / pad[0] / A), outside = [hh * A, hh, (x0 + x1) / 2, (y0 + y1) / 2 - hh * pad[2] * 2];
    return { e, vp: frustum(now, e, inside.map((v, i) => mix(v, outside[i], t))) };
  }
  function draw() {
    const { e, vp } = camera(), M = people(st.swap), t = ease(st.view), view = [canvas.width, canvas.height], use = ({ p, u }) => { gl.useProgram(p); gl.uniformMatrix4fv(u.uVP, false, vp); return u; }; let u;
    gl.viewport(0, 0, ...view); gl.clearColor(0.957, 0.957, 0.973, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    if (t > 0) { gl.enable(gl.BLEND); gl.depthMask(false); u = use(GROUND); gl.uniform3fv(u.uC, ['fl', 'fr', 'br', 'bl'].flatMap(low)); gl.uniform1f(u.uOn, t); ground.draw(); gl.depthMask(true); gl.disable(gl.BLEND); use(CUT); cut.draw(); }
    gl.enable(gl.CULL_FACE); // a wall seen from behind is left out, so the room is always open towards the viewer
    u = use(ROOM); gl.uniform1i(u.uPrint, 0); gl.uniform1i(u.uBaked, 1); gl.uniform1f(u.uScale, pack.head.scale); gl.uniform1f(u.uLight, LIGHT); gl.uniform3fv(u.uNormal, normals.flat()); gl.uniform4fv(u.uFeet, M.flatMap((q) => [...q.at, q.heading])); room.draw();
    u = use(BODY); gl.uniform3fv(u.uEye, e); gl.uniform1f(u.uLight, LIGHT * 1.12); gl.uniform1f(u.uSize, SIZE); M.forEach((q, i) => { const dip = 0.9 * SIZE * (1 - Math.cos(0.33 * Math.sin(q.walk) * q.stride)); gl.uniform4f(u.uAt, q.at[0], q.at[1], q.at[2] - dip, q.heading); gl.uniform2f(u.uWalk, q.walk, q.stride); gl.uniform3fv(u.uAround, around(q.at[0])); body[i].draw(); });
    gl.disable(gl.CULL_FACE);
    if (t > 0.5) { // the lines of sight, and the room the eye believes in
      const a = (t - 0.5) * 2; gl.enable(gl.BLEND); gl.depthMask(false);
      const near = M.map((q) => { const k = 1 - 0.24 / Math.hypot(q.at[0], q.at[1]); return [q.at, add(q.at, [0, 0, 1.68 * SIZE])].map((v) => v.map((x) => x * k)); }); // up to just in front of each person
      u = use(FAN); gl.uniform4f(u.uC, 0.85, 0.12, 0.72, 0.13 * a); for (const q of near) { gl.uniform3fv(u.uT, [0, 0, 0, ...q[0], ...q[1]]); fan.draw(); }
      u = use(LINE); const px = canvas.width / canvas.clientWidth || 1; gl.uniform2fv(u.uView, view); gl.uniform1f(u.uWide, 1.5 * px); gl.uniform1f(u.uDash, 0); gl.uniform4f(u.uC, 0.76, 0.06, 0.62, a); for (const q of near) for (const v of q) { gl.vertexAttrib3f(0, 0, 0, 0); gl.vertexAttrib3f(1, ...v); ray.draw(); }
      gl.uniform1f(u.uDash, 0.11); gl.uniform4f(u.uC, 0.04, 0.27, 0.72, 0.95 * a); ghost.draw(); gl.disable(gl.BLEND); gl.depthMask(true);
    }
    frames++; const share = (p) => { const [x, y] = seen(vp, p); return [x / 2 + 0.5, 0.5 - y / 2]; }; placed({ eye: share([0, 0, 0]), box: share(plain.BL.map((v, i) => (v + plain.BR[i]) / 2)), on: st.view === 1 });
    return M.map((q) => (share(q.at)[1] - share(add(q.at, [0, 0, 1.68 * SIZE]))[1]) * canvas.height);
  }
  function render() { const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr); if (!w || !h) return; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } draw(); }
  const ask = () => { if (!dead && !raf && visible) raf = requestAnimationFrame(tick); };
  function tick(now) {
    raf = 0; if (dead || gl.isContextLost()) return; const dt = last ? Math.min(50, now - last) / 1000 : 0; last = now; let more = false;
    const go = (k, to, time) => { const d = to - st[k]; if (!d) return; const s = calm.matches ? 1 : dt / time; st[k] = Math.abs(d) <= s ? to : st[k] + Math.sign(d) * s; more = true; };
    go('view', wantView, TIMES.view); go('swap', wantSwap, TIMES.swap); render(); if (more) ask(); else last = 0;
  }

  const pts = new Map(), down = (e) => { if (e.button > 0 || pts.size || !wantView) return; pts.set(e.pointerId, [e.clientX, e.clientY]); try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } };
  const move = (e) => { const p = pts.get(e.pointerId); if (!p) return; api.turn((p[0] - e.clientX) * 0.006, (e.clientY - p[1]) * 0.005); pts.set(e.pointerId, [e.clientX, e.clientY]); }, up_ = (e) => pts.delete(e.pointerId);
  const keys = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }, key = (e) => { if (e.ctrlKey || e.metaKey || e.altKey || !keys[e.key] || !wantView) return; api.turn(...keys[e.key]); e.preventDefault(); };
  const lost = (e) => { e.preventDefault(); if (dead) return; dead = true; onLost(); };
  const on = [['pointerdown', down], ['pointermove', move], ['pointerup', up_], ['pointercancel', up_], ['keydown', key], ['webglcontextlost', lost]]; on.forEach((a) => canvas.addEventListener(...a));
  const ro = new ResizeObserver(() => { if (dead) return; if (first) { first = false; ask(); } else render(); }), io = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; last = 0; ask(); }); ro.observe(canvas); io.observe(canvas);

  const api = {
    /** The two people trade corners. Asked again on the way, they carry on. */
    play() { if (st.swap !== wantSwap) return false; wantSwap = 1 - wantSwap; ask(); return true; },
    /** false: back to the viewpoint. true: the room as it really is. */
    outside(v) { wantView = +v; if (v) Object.assign(st, HOME); pts.clear(); ask(); },
    turn(a, b) { if (!wantView) return; st.az = clamp(st.az + a, -1.1, 1.1); st.el = clamp(st.el + b, 0.12, 1.5); ask(); },
    get busy() { return !!raf; }, get stats() { return { ...st, frames, triangles: (room.n + cut.n + people1.n + people2.n) / 3, error: gl.getError() }; }, render,
    lab: { st, draw, camera, gl, corner, plain, seen, hold(o) { Object.assign(st, o); if ('view' in o) wantView = Math.round(o.view); if ('swap' in o) wantSwap = Math.round(o.swap); render(); return draw(); } },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); on.forEach(([k, h]) => canvas.removeEventListener(k, h)); box.free(); gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.width = canvas.height = 1; },
  };
  return api;
}
