/**
 * Mirror Maze viewer: WebGL 2, no libraries. A mirror shows the room reflected in its plane, seen only through that mirror's own outline.
 * This draws exactly that: for each mirror in view, the same room (and visitor, and light) with a true reflection applied, clipped to the
 * mirror, and so on for mirrors within mirrors (`see` in room.js). Nothing is copied from a picture, so every reflection follows each movement.
 */
import { S, H, N, STRIDE, START, FINISH, plan, see, mesh, cellAt, sgn, ap } from './room.js';
import { ROOM_V, ROOM_F, BODY_V, BODY_F, PANE_V, PANE_F, RED_GAIN } from './shaders.js';
import { fetchFile } from '../viewer3d/detail.js';

const HOLD = [0.36, -0.05, 1.5];           // where the visitor's phone (the view) is, from their feet: ahead, to the left, up
const SHOULDER = [-0.86, -0.42, 1.62];     // the opening view, from behind their shoulder
const BACK = 0.2, TURNED = 0.227, OPENING = -0.12, LEVEL = -0.05, LOOK = { up: 0.45, down: -0.6 };
export const LIGHTS = { rest: 10, fade: 8 }; // seconds each light stays, and seconds it takes to turn into the other
const ease = (t) => t * t * (3 - 2 * t);
/** How far the two groups of lamps are turned up (red: 0 ultraviolet, 1 red). One dims low before the other rises, and their light adds up, as in a real room, so everything in view changes together. */
export const lampsAt = (red) => [1 - ease(Math.min(1, red / 0.75)), ease(Math.max(0, (red - 0.25) / 0.75)) * RED_GAIN];
export const DEPTH = { full: 48, small: 30 }; // how many arches deep the reflections run
export const near = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** The packed light and visitor (made by pack.py): a list of what is where, then the numbers. */
async function read(url, how) {
  const raw = await fetchFile(url, how), b = raw[0] === 31 && raw[1] === 139 ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : raw; // a host may already have unpacked it
  const n = new DataView(b.buffer, b.byteOffset).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), data = b.slice(4 + n).buffer;
  return { head, bytes: raw.length, get: (k, C) => new C(data, ...head.at[k]) };
}

/** @param changed told where the visitor is: 'start', 'path', 'mirror', 'dead end' or 'finish'. */
export async function createViewer(canvas, { url, small = false, signal, fresh, onLost = () => {}, changed = () => {} }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' }); if (!gl) throw new Error('WebGL 2 is not available');
  const { head, bytes, get } = await read(url, { signal, cache: fresh ? 'reload' : 'default' }); if (signal?.aborted) throw new Error('Closed while loading');
  const made = [], keep = (x, kind) => { made.push(() => gl['delete' + kind](x)); return x; };
  const program = (vs, fs) => {
    const p = keep(gl.createProgram(), 'Program'); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); gl.deleteShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u };
  };
  const ROOM = program(ROOM_V, ROOM_F), BODY = program(BODY_V, BODY_F), PANE = program(PANE_V, PANE_F), cells = plan(), named = (n) => cells.find((q) => q.name === n);

  // shapes: every one is drawn many times at once, each time with its own reflection (attributes 3 to 7)
  const store = (target, data) => { const b = keep(gl.createBuffer(), 'Buffer'); gl.bindBuffer(target, b); if (data) gl.bufferData(target, data, gl.STATIC_DRAW); return b; }, inst = store(gl.ARRAY_BUFFER);
  const shape = (parts, faces) => {
    const a = keep(gl.createVertexArray(), 'VertexArray'); gl.bindVertexArray(a);
    for (const [data, list, stride = 0] of parts) { store(gl.ARRAY_BUFFER, data); for (const [i, n, type, norm, off = 0] of list) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, stride, off); } }
    store(gl.ELEMENT_ARRAY_BUFFER, faces); gl.bindBuffer(gl.ARRAY_BUFFER, inst); let o = 0; [3, 4, 2, 4, 4].forEach((n, i) => { gl.enableVertexAttribArray(i + 3); gl.vertexAttribPointer(i + 3, n, gl.FLOAT, false, 68, o); gl.vertexAttribDivisor(i + 3, 1); o += n * 4; });
    gl.bindVertexArray(null); return { a, n: faces.length };
  };
  const M = mesh(), solid = [], glass = []; for (let i = 0; i < M.F.length; i += 3) (M.P[M.F[i] * STRIDE + 4] === 6 ? glass : solid).push(M.F[i], M.F[i + 1], M.F[i + 2]);
  const numbers = [M.P, [[0, 3, gl.FLOAT, false], [1, 4, gl.FLOAT, false, 12], [9, 2, gl.FLOAT, false, 28], [10, 3, gl.FLOAT, false, 36]], STRIDE * 4], room = shape([numbers], new Uint16Array([...solid, ...glass])), pane = shape([[numbers[0], numbers[1].slice(0, 2), numbers[2]]], new Uint16Array(glass));
  const figure = (k) => { const q = get(k + 'p', Int16Array), p = new Float32Array(q.length); q.forEach((v, i) => { p[i] = v / 16000; }); const F = get(k + 'f', Uint16Array);
    return { P: p, F, ...shape([[p, [[0, 3, gl.FLOAT, false]]], [get(k + 'n', Int8Array), [[1, 3, gl.BYTE, true]]], [get(k + 'c', Uint8Array), [[2, 4, gl.UNSIGNED_BYTE, true]]], [get(k + 'l', Uint8Array), [[8, 2, gl.UNSIGNED_BYTE, false]]]], F) }; };
  const body = figure('v'), far = figure('w'); // the same visitor, and a lighter copy for distant reflections
  { const w = M.P.length / STRIDE, px = new Uint8Array(w * cells.length * 8).fill(255); for (const [t, L] of ['light', 'red'].map((k) => get(k, Uint8Array)).entries()) for (let c = 0; c < cells.length; c++) for (let i = 0; i < head.room; i++) for (let k = 0; k < 3; k++) px[((t * cells.length + c) * w + i) * 4 + k] = L[(c * head.room + i) * 3 + k];
    gl.bindTexture(gl.TEXTURE_2D, keep(gl.createTexture(), 'Texture')); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, cells.length * 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST); }
  const probe = get('probe', Float32Array), redProbe = get('redProbe', Float32Array);

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const st = { body: [0, 0], yaw: 0, face: 0, pitch: LEVEL, behind: 1, walk: 0, stride: 0, red: 0, top: false, cell: 0, steps: small ? DEPTH.small : DEPTH.full, fix: null, stats: {} };
  let raf = 0, last = 0, go = null, turn = null, enter = null, dead = false, seen = true, first = true, quality = 1, slow = 0, settleTimer = 0, frames = 0, fade = null, restTimer = 0, drawn = 0, moving = false;

  // the maze, as directions the visitor can face
  const heading = (q, k) => Math.atan2(N[k][1] * sgn(q), N[k][0] * sgn(q)), openings = (q) => [0, 1, 2].filter((k) => !(q.mirror >> k & 1)), least = (L, d) => L.reduce((a, b) => (d(b) < d(a) - 1e-6 ? b : a)), off = (a) => Math.abs(near(a, st.yaw));
  const ahead = (q, L = [0, 1, 2]) => least(L, (k) => off(heading(q, k)));
  /** The way to face for side k: along the corridor beyond an opening, or straight at a mirror. */
  const toward = (q, k) => { const h = heading(q, k); if (q.mirror >> k & 1) return h; const o = cells[q.near[k]], side = (s) => openings(o).some((e) => o.near[e] !== q.id && s * near(heading(o, e), h) > 0), L = [1, -1].filter(side); return least((L.length ? L : [1, -1]).map((s) => h + s * Math.PI / 6), off); };
  const place = () => { const q = cells[st.cell]; return q.name === FINISH ? 'finish' : openings(q).length === 1 && q.name !== START ? 'dead end' : 'path'; };
  const feet = () => (st.fix ? st.fix.body : [st.body[0] - BACK * Math.cos(st.face), st.body[1] - BACK * Math.sin(st.face), st.face]); // st.body is the middle of where they stand and turn
  function eyeOf() { if (st.fix) return st.fix.eye; const e = HOLD.map((v, i) => v + (SHOULDER[i] - v) * st.behind), c = Math.cos(st.face), s = Math.sin(st.face), p = feet(); return [p[0] + c * e[0] - s * e[1], p[1] + s * e[0] + c * e[1], e[2]]; }

  const basis = (yaw, pitch) => { const c = Math.cos(pitch), F = [Math.cos(yaw) * c, Math.sin(yaw) * c, Math.sin(pitch)], r = [Math.sin(yaw), -Math.cos(yaw), 0]; return { F, r, u: [r[1] * F[2] - r[2] * F[1], r[2] * F[0] - r[0] * F[2], r[0] * F[1] - r[1] * F[0]] }; };
  const camera = ({ F, r, u }, ty, tx, e) => { const n = 0.02, z = 90, A = -(z + n) / (z - n), B = -2 * z * n / (z - n), d = (v) => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]), m = []; for (let i = 0; i < 3; i++) m.push(r[i] / tx, u[i] / ty, -A * F[i], F[i]); m.push(d(r) / tx, d(u) / ty, -A * d(F) + B, d(F)); return m; };
  /** How wide the view is. The opening fills the stage exactly as the still picture does (16:9, cut to fit); inside, a narrow stage sees a little more. */
  const lens = () => { const a = canvas.width / canvas.height, open = Math.min(0.62, 0.62 * 16 / 9 / a), ty = st.fix?.ty || open + (a < 0.8 ? 0.26 : a < 1.3 ? 0.1 : 0) * (1 - st.behind); return [ty, ty * a]; };
  const pose = () => ({ yaw: st.fix ? st.fix.yaw : st.yaw + st.behind * TURNED, pitch: st.fix ? st.fix.pitch : st.pitch });
  /** After a while in one light the lamps turn slowly into the other, by themselves. It waits while the figure is out of sight. */
  function rest() { clearTimeout(restTimer); restTimer = setTimeout(() => { if (dead) return; if (calm.matches) return rest(); fade = { from: st.red, to: st.red > 0.5 ? 0 : 1, t: 0 }; ask(); }, LIGHTS.rest * 1000); }
  /** The light where the visitor stands: what comes from around (18 directions and heights), and the lamps nearest to them. */
  function light() {
    const a = new Float32Array(54), p = feet(), L = [], [uv, red] = lampsAt(st.red); let s = 0; for (const q of cells) { const w = Math.max(0, 1 - Math.hypot(q.x - p[0], q.y - p[1]) / (S * 0.58)) ** 2; if (w) { s += w; L.push([w, q]); } } L.sort((x, y) => y[0] - x[0]);
    for (const [w, q] of L) for (let i = 0; i < 54; i++) a[i] += w / s * (probe[q.id * 54 + i] * uv + redProbe[q.id * 54 + i] * red); return [a, new Float32Array([0, 1].flatMap((i) => (L[i] ? [L[i][1].x, L[i][1].y, L[i][0] / s] : [0, 0, 0])))];
  }
  const put = (v, L) => {
    if (!L.length) return; const a = new Float32Array(L.length * 17); L.forEach((v, i) => a.set([v.q.x, v.q.y, sgn(v.q), ...v.m, ...(v.all ? [0, 0, 0, 0] : [Math.cos(v.r), Math.sin(v.r), Math.cos(v.l), Math.sin(v.l)]), v.q.id, v.q.zone, v.n, v.q.mirror], i * 17));
    gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); gl.bindVertexArray(v.a); gl.drawElementsInstanced(gl.TRIANGLES, v.n, gl.UNSIGNED_SHORT, 0, L.length);
  };
  function draw(debug = 0) {
    const w = canvas.width, h = canvas.height, { yaw, pitch } = pose(), t0 = performance.now(); let [ty, tx] = lens(), B = basis(yaw, pitch), eye = eyeOf(), L; st.cell = cellAt(cells, feet());
    if (st.top) { const tall = w < h; B = basis(tall ? 0 : Math.PI / 2, -1.12); ty = 0.2; tx = ty * w / h; const d = Math.max((tall ? 2.5 : 4) / tx, (tall ? 4.3 : 2.75) / ty) + 1; eye = [tall ? -0.3 : 0, tall ? 0 : -0.3, 0.4].map((v, i) => v - B.F[i] * d); L = cells.map((q) => ({ q, m: [1, 0, 0, 1, 0, 0], all: true, n: 0 })); }
    else { let a = 0; for (const i of [-1, 1]) for (const j of [-1, 1]) a = Math.max(a, Math.abs(near(Math.atan2(B.F[1] + i * tx * B.r[1] + j * ty * B.u[1], B.F[0] + i * tx * B.r[0] + j * ty * B.u[0]), yaw))); L = see(cells, eye, cellAt(cells, eye), yaw, Math.min(a + 0.01, 2.9), { steps: st.steps }); }
    const vp = camera(B, ty, tx, eye), use = ({ p, u }) => { gl.useProgram(p); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uBody, feet()); gl.uniform1f(u.uTop, +st.top); gl.uniform1f(u.uDebug, debug); gl.uniform2fv(u.uScale, head.scale); gl.uniform2fv(u.uGlow, lampsAt(st.red)); return u; };
    if (!debug) { gl.viewport(0, 0, w, h); if (st.top) gl.clearColor(0.045, 0.05, 0.085, 1); else gl.clearColor(0, 0, 0, 1); } gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    use(ROOM); put(room, L);
    // the visitor: their own figure from behind, and every reflection of it
    const b = cells[st.cell], here = (q) => q.id === b.id || b.near.some((o, k) => o === q.id && !(b.mirror >> k & 1)), shown = st.behind > 0.35 || st.fix?.show, F = st.top ? L.filter((v) => v.q.id === st.cell) : L.filter((v) => (v.n > 0 || shown) && here(v.q)), at = feet(), away = (v) => { const p = ap(v.m, at); return !st.top && Math.hypot(p[0] - eye[0], p[1] - eye[1]) > 5; };
    const u = use(BODY), [around, lamps] = light(); gl.uniform1f(u.uWalk, st.walk); gl.uniform1f(u.uStride, st.stride); gl.uniform3fv(u.uProbe, around); gl.uniform3fv(u.uLamp, lamps); const D = debug ? [] : F.filter(away), C = debug ? F : F.filter((v) => !away(v)); put(body, C); put(far, D);
    if (!st.top && !debug) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.depthFunc(gl.LEQUAL); use(PANE); put(pane, L.filter((v) => v.q.mirror).reverse()); gl.depthMask(true); gl.depthFunc(gl.LESS); gl.disable(gl.BLEND); }
    gl.bindVertexArray(null); frames++; st.stats = { pieces: L.length, deep: Math.max(...L.map((v) => v.n)), triangles: (L.length * room.n + C.length * body.n + D.length * far.n) / 3, js: performance.now() - t0 }; return L;
  }
  function render(q = quality) { const dpr = Math.min(devicePixelRatio || 1, small ? 1.75 : 2) * q, w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr); if (!w || !h) return; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } draw(); }

  // Moving: only ever between the middles of two joined triangles, or up to a mirror and back. No route through glass or wall exists.
  const ask = () => { if (!dead && !raf && seen && !st.fix) raf = requestAnimationFrame(tick); };
  const face = (yaw) => { turn = { from: st.yaw, by: near(yaw, st.yaw), t: 0 }; };
  function begin() { if (st.behind < 1 || enter) return false; const q = cells[st.cell]; enter = { t: 0, from: [...st.body], to: [q.x, q.y], pitch: st.pitch }; face(toward(q, openings(q)[0])); ask(); changed('path'); return true; }
  function tick(now) {
    raf = 0; clearTimeout(settleTimer); if (dead || gl.isContextLost()) return;
    if (fade && !go && !turn && !enter && !moving && now - drawn < 30) return ask(); // only the light is changing: 30 pictures a second are plenty
    drawn = now; const gap = last ? now - last : 0, dt = Math.min(50, gap) / 1000, still = calm.matches; last = now; let more = false; const run = (o, time) => { o.t = still ? 1 : Math.min(1, o.t + dt / time); more = true; return o.t; }, mix = (o, e) => { for (const i of [0, 1]) st.body[i] = o.from[i] + (o.to[i] - o.from[i]) * e; };
    if (moving && gap && gap < 400) { slow = slow * 0.9 + gap * 0.1; if (slow > 34 && quality > 0.5 && frames > 20) { quality *= 0.85; slow = 18; } } // a slow machine draws fewer dots while things move
    if (enter) { const e = ease(run(enter, 1.5)); st.behind = 1 - e; st.pitch = enter.pitch + (LEVEL - enter.pitch) * e; mix(enter, e); if (enter.t === 1) enter = null; }
    if (go) { const t = run(go, go.mirror ? 0.9 : 1.5), e = go.mirror ? Math.sin(t * Math.PI) : ease(t); mix(go, e); st.stride = Math.sin(t * Math.PI) * (go.mirror ? 0.35 : 1); st.walk = (go.mirror ? 1 : 2) * Math.PI * e;
      if (t === 1) { st.stride = st.walk = 0; st.cell = cellAt(cells, st.body); if (!go.mirror) { const q = cells[st.cell], L = openings(q); face(toward(q, ahead(q, L.length === 1 ? [0, 1, 2] : L.filter((k) => q.near[k] !== go.was)))); changed(place()); } go = null; } }
    if (turn && !go) { st.yaw = turn.from + turn.by * ease(run(turn, 1.1)); if (turn.t === 1) turn = null; }
    const lag = near(st.yaw, st.face); if (Math.abs(lag) > 0.0005) { st.face += still ? lag : lag * Math.min(1, dt * 14); more = true; }
    moving = more; if (fade) { fade.t = Math.min(1, fade.t + dt / LIGHTS.fade); st.red = fade.from + (fade.to - fade.from) * fade.t; if (fade.t === 1) { fade = null; rest(); } else more = true; }
    render(); if (more) ask(); else { last = 0; if (quality < 1) settleTimer = setTimeout(() => { if (!dead && !raf) render(1); }, 180); }
  }

  /** Ends a movement at once, where it was leading. */
  function finish() { if (enter) { st.body = enter.to; st.behind = 0; st.pitch = LEVEL; } else if (go) { st.body = go.mirror ? go.from : go.to; st.cell = cellAt(cells, st.body); if (!go.mirror) changed(place()); } if (turn) st.yaw = turn.from + turn.by; if (enter || (go && !go.mirror)) { const q = cells[st.cell], L = openings(q), was = go?.was; st.yaw = toward(q, ahead(q, L.length === 1 ? [0, 1, 2] : L.filter((k) => q.near[k] !== was))); } st.face = st.yaw; st.stride = st.walk = 0; go = turn = enter = null; }

  const pts = new Map(), down = (e) => { if (e.button > 0 || pts.size) return; pts.set(e.pointerId, [e.clientX, e.clientY]); try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } };
  const move = (e) => { const p = pts.get(e.pointerId); if (!p) return; api.look(e.clientX - p[0], e.clientY - p[1]); pts.set(e.pointerId, [e.clientX, e.clientY]); }, up = (e) => pts.delete(e.pointerId);
  const keys = { ArrowLeft: () => api.look(40, 0), ArrowRight: () => api.look(-40, 0), ArrowUp: () => api.step(), ArrowDown: () => api.look(-Math.PI / 0.0045, 0) }, key = (e) => { if (e.ctrlKey || e.metaKey || e.altKey || !keys[e.key]) return; keys[e.key](); e.preventDefault(); };
  const lost = (e) => { e.preventDefault(); if (dead) return; dead = true; onLost(); };
  const on = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['keydown', key], ['webglcontextlost', lost]]; on.forEach((a) => canvas.addEventListener(...a));
  const ro = new ResizeObserver(() => { if (dead || st.fix) return; if (first) { first = false; ask(); } else render(); }), io = new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; last = 0; ask(); }); ro.observe(canvas); io.observe(canvas);

  const api = {
    /** One step the way the visitor faces. A mirror lets nobody through: they walk up to it and back. */
    step() {
      if (st.top || begin() || go || enter) return; turn = null; const q = cells[st.cell], k = ahead(q), mirror = !!(q.mirror >> k & 1), c = N[k].map((v) => v * sgn(q));
      go = { t: 0, mirror, from: [...st.body], to: mirror ? [q.x + c[0] * 0.3, q.y + c[1] * 0.3] : [cells[q.near[k]].x, cells[q.near[k]].y], was: q.id }; if (mirror) changed('mirror'); ask();
    },
    look(dx, dy) { if (st.top || enter || begin()) return; turn = null; st.yaw += dx * 0.0045; st.pitch = clamp(st.pitch + dy * 0.003, LOOK.down, LOOK.up); ask(); },
    /** The room from above, with the visitor standing where they are; and back inside at the same spot. */
    above(v) { finish(); if (st.behind === 1 && v) { const q = cells[st.cell]; st.behind = 0; st.body = [q.x, q.y]; st.yaw = st.face = toward(q, openings(q)[0]); st.pitch = LEVEL; } st.top = v; pts.clear(); if (raf) { cancelAnimationFrame(raf); raf = 0; } if (seen) render(); ask(); },
    /** Back to the opening view. */
    start() { const q = named(START), k = [0, 1, 2].find((k) => q.mirror >> k & 1); st.cell = q.id; st.top = false; st.yaw = st.face = heading(q, k); st.body = [q.x + Math.cos(st.yaw) * 0.05, q.y + Math.sin(st.yaw) * 0.05]; st.pitch = OPENING; st.behind = 1; st.walk = st.stride = 0; go = turn = enter = null; ask(); changed('start'); },
    get busy() { return !!(go || turn || enter || moving || (raf && !fade)); }, get stats() { return { ...st.stats, name: cells[st.cell].name, top: st.top, frames, red: st.red, quality, slow, bytes, error: gl.getError() }; }, render,
    /** For the checks only. where(): the real spot whose light reaches each of these dots, and the direction it is seen in. */
    lab: { st, cells, mesh: M, visitor: body, draw, /** Holds one light (0 ultraviolet, 1 red). */ light(v) { clearTimeout(restTimer); fade = null; st.red = v; render(); }, eyeOf, gl, near, where(pts) {
      const w = canvas.width, h = canvas.height, B = gl.createFramebuffer(), t = gl.createTexture(), d = gl.createRenderbuffer(); gl.getExtension('EXT_color_buffer_float'); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, w, h); gl.activeTexture(gl.TEXTURE0); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, B); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); draw(1);
      const { yaw, pitch } = pose(), { F, r, u } = basis(yaw, pitch), [ty, tx] = lens(), v = new Float32Array(4), o = pts.map(([x, y]) => { gl.readPixels(x, y, 1, 1, gl.RGBA, gl.FLOAT, v); const a = (x + 0.5) / w * 2 - 1, b = (y + 0.5) / h * 2 - 1; return { hit: [...v], dir: [0, 1, 2].map((i) => F[i] + a * tx * r[i] + b * ty * u[i]) }; }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(B); gl.deleteTexture(t); gl.deleteRenderbuffer(d); return o; } },
    destroy() { dead = true; clearTimeout(settleTimer); clearTimeout(restTimer); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); on.forEach(([n, f]) => canvas.removeEventListener(n, f)); made.forEach((f) => f()); gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.width = canvas.height = 1; },
  };
  api.start(); rest(); return api;
}
