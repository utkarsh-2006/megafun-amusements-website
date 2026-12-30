/** The Haunted House in the browser. All light is in the pictures: one for the night lamps, one for the soft light that is added when the whole attraction is seen from above. */
import { bitmap, loadModel } from '../viewer3d/model.js';
import { createDetail } from '../viewer3d/detail.js';

const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const look = (e, t) => { const z = norm(sub(e, t)), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); };
const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), step = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, RAD = Math.PI / 180, TAU = Math.PI * 2;

/** The approved movements as turns (degrees, Blender axes) at time t of a 12 second loop. Same formulas as scripts/v002/motion.py. */
const sn = (t, k, ph = 0) => Math.sin(TAU * (k * t + ph)), head = (amp, ph, tilt) => (t) => [tilt * sn(t, 1, ph + .3), 0, amp * (.75 * sn(t, 1, ph) + .25 * sn(t, 2, ph + .1))];
export const MOVES = { LADY: head(6, 0, 1.2), BARREL: head(7, .35, 1), CRAWLER: head(5, .6, 2), LID: (t) => [-76 + 10 * (step(.30, .42, t) - step(.62, .72, t)), 0, 23.8], SWING: (t) => [0, 2.6 * sn(t, 4), 0] };
const euler = ([a, b, c]) => { const [x, y, z] = [a, b, c].map((v) => v * RAD), cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z); return [[cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx], [sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx], [-sy, cy * sx, cy * cx]]; };
/** Turn from the pose the pictures were made in (t = 0) to the pose at t, about the pivot, in the viewer's axes (y up). */
export function moveAt(name, t, pivot) { const A = euler(MOVES[name](t)), B = euler(MOVES[name](0)), q = [0, 1, 2].map((r) => [0, 1, 2].map((c) => A[r][0] * B[c][0] + A[r][1] * B[c][1] + A[r][2] * B[c][2])), at = [0, 2, 1], s = [1, 1, -1], M = new Float32Array(16), p = [pivot[0], pivot[2], -pivot[1]];
  for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) M[c * 4 + r] = q[at[r]][at[c]] * s[r] * s[c]; M[12 + r] = p[r] - (M[r] * p[0] + M[4 + r] * p[1] + M[8 + r] * p[2]); } M[15] = 1; return M; }

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 p; layout(location=1) in vec2 t; uniform mat4 vp, m; uniform vec4 frame; uniform float ride; out vec3 W; out vec2 T;
void main(){ vec4 w = m * vec4(frame.xyz + frame.w * p, 1.); w.y += ride; W = w.xyz; T = t; gl_Position = vp * w; }`;
const FS = `#version 300 es
precision highp float; precision highp sampler3D;
in vec3 W; in vec2 T; out vec4 o;
uniform vec3 eye, lo, hi; uniform vec4 lamp[5]; uniform vec4 look; uniform vec2 gain, curve; uniform float top, holes, lgain, sharp; uniform sampler2D A, F, S; uniform sampler3D air, lut;   // look: overview light, exposure, haze, dim of cloth backs
void main(){
  if (W.y > top) discard; float dn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), a = 1.;
  vec4 c = texture(A, T); if (sharp > 0.) c = mix(c, texture(S, T), sharp); if (holes > .5) { a = c.a; if (a < .06) discard; a = floor(a * 4. + .6) / 4.; }
  vec3 col = pow(c.rgb, vec3(curve.x)) * gain.x; float fl = 0.; for (int i = 0; i < 5; i++) { vec3 d = W - lamp[i].xyz; fl += lamp[i].w / (1. + dot(d, d) * 2.8); } col *= 1. + fl;
  if (look.x > .002 && gain.y > 0.) col += pow(texture(F, T).rgb, vec3(curve.y)) * gain.y * look.x;
  if (look.z > .002) { vec3 r = W - eye; float l = length(r); vec3 s = vec3(0.); float n = 0.; for (int i = 0; i < 6; i++) { vec3 q = (eye + r * (float(i) + dn) / 6. - lo) / (hi - lo); if (all(greaterThan(q, vec3(0.))) && all(lessThan(q, vec3(1.)))) { vec3 g = texture(air, q).rgb; s += g * g; } } col = col * exp(-.03 * l * look.z) + s / 6. * lgain * .02 * l * look.z; }
  col *= look.y; vec3 x = (log2(max(col, vec3(1e-6))) + 13.) / 17.; o = vec4(texture(lut, clamp(x, 0., 1.) * (31. / 32.) + .5 / 32.).rgb + (dn - .5) / 255., a); }`;

/** Small screens: no picture wider than this, and only a scene's main parts in sharp form. */
const SMALL = 1280;

/** Walls in plan as [x, z] to [x, z] in metres, with their doorways, so that a wall between the camera and its subject can step out of the way. */
const WALLS = { Front_Exit: [5.2, 0, 9.6, 0, 8.5, 9.35], Back: [0, -7.6, 9.6, -7.6], Left: [0, 0, 0, -7.6], Right: [9.6, 0, 9.6, -7.6], Threshold: [0, -2, 5.2, -2, .8, 1.8], Corridor: [5.2, -2, 9.6, -2, 5.55, 6.4], Vestibule_End: [5.2, 0, 5.2, -2], Mid: [0, -4.6, 9.6, -4.6, 1.7, 2.55, 7.65, 8.5], Barrel_Swing: [2.6, -2, 2.6, -4.6], Swing_Coffin: [4.6, -2, 4.6, -4.6, 2.35, 4.25], Coffin_Chair: [7, -2, 7, -4.6, 2.5, 3.35], Ward_Winged: [3.9, -4.6, 3.9, -7.6, 4.68, 5.53], Winged_Corner: [6.2, -4.6, 6.2, -7.6, 4.68, 5.53], FACADE: [0, 0, 5.2, 0] };

export async function createViewer(canvas, { url, fallback, home, limits = {}, detail, signal, fresh, idleAfter = 45, onFrame = () => {}, onLost = () => {}, onState = () => {} }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' }); if (!gl) throw new Error('WebGL 2 is not available');
  const small = Math.min(screen.width, screen.height) < 700, cap = small ? SMALL : Infinity;
  const { j, bin, volume, bmps, bytes, complete } = await loadModel(url, fallback, { cap, signal, fresh }); if (signal?.aborted) throw new Error('Closed while loading'); const X = j.scenes[0].extras, LV = X.light;
  const p0 = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p0, x); }
  gl.linkProgram(p0); if (!gl.getProgramParameter(p0, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p0)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p0, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p0, i).name; u[n] = gl.getUniformLocation(p0, n); }
  const par = (t, list) => { for (const [k, v] of list) gl.texParameteri(t, k, v); }, af = gl.getExtension('EXT_texture_filter_anisotropic'); let texels = 0;
  const held = new Map(), picture = (b) => { const t = gl.createTexture(), n = b.width * b.height; held.set(t, n); texels += n; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); if (b.close) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, b); b.close(); finish(); } return t; };
  const finish = () => { gl.generateMipmap(gl.TEXTURE_2D); par(gl.TEXTURE_2D, [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]); if (af) gl.texParameteri(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); };
  /** the same in strips, one a frame */
  const inStrips = function* (b) { const { width, height } = b, rows = Math.ceil(1.1e6 / width), t = picture({ width, height }), bind = () => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); }; let done = false;
    try { gl.texStorage2D(gl.TEXTURE_2D, 1 + Math.floor(Math.log2(Math.max(width, height))), gl.SRGB8_ALPHA8, width, height); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      for (let y = 0; y < height; y += rows) { if (y) yield; bind(); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, width, Math.min(rows, height - y), gl.RGBA, gl.UNSIGNED_BYTE, b); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); }
      yield; bind(); finish(); done = true; return t; } finally { if (!done) drop(t); } };
  const drop = (t) => { texels -= held.get(t); held.delete(t); gl.deleteTexture(t); }, pics = bmps.map((b) => (b ? picture(b) : null));
  const vol = (w, h, d, data) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, t); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, w, h, d, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); par(gl.TEXTURE_3D, [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]); return t; };
  // the air table is stored in order height, depth, width; the sampler wants width, height, depth
  const [nx, ny, nz] = LV.size, turned = new Uint8Array(volume[0].length); for (let h = 0; h < nz; h++) for (let d = 0; d < ny; d++) for (let x = 0; x < nx; x++) turned.set(volume[0].subarray((h * ny + d) * nx * 4 + x * 4, (h * ny + d) * nx * 4 + x * 4 + 4), ((d * nz + h) * nx + x) * 4);
  const air = vol(nx, nz, ny, turned), lut = vol(32, 32, 32, volume[1]);

  const draws = []; let triangles = 0;
  const vb = j.bufferViews.map((v) => { if (!v.target) return null; const b = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(v.target, b); gl.bufferData(v.target, bin.subarray(v.byteOffset, v.byteOffset + v.byteLength), gl.STATIC_DRAW); return b; });
  for (const n of j.nodes) for (const p of j.meshes[n.mesh].primitives) { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); ['POSITION', 'TEXCOORD_0'].forEach((k, i) => { const a = j.accessors[p.attributes[k]], v = j.bufferViews[a.bufferView]; gl.bindBuffer(gl.ARRAY_BUFFER, vb[a.bufferView]); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, +a.type[3], a.componentType, true, v.byteStride, a.byteOffset); });
    const ix = j.accessors[p.indices], mt = j.materials[p.material], x = mt.extras || {}; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, vb[ix.bufferView]); triangles += ix.count / 3;
    draws.push({ vao, n: ix.count, type: ix.componentType, group: n.name, wall: x.wall, move: x.move, frame: [...n.translation, n.scale[0]], two: !!mt.doubleSided, holes: mt.alphaMode ? 1 : 0, A: pics[mt.emissiveTexture.index], F: x.fill == null ? null : pics[x.fill], gain: [mt.extensions.KHR_materials_emissive_strength.emissiveStrength, x.fillGain || 0], curve: x.curve || [1, 1] }); }
  gl.bindVertexArray(null); draws.sort((a, b) => a.holes - b.holes);

  home = { shift: 0, fov: 26, ...home }; const cam = { ...home, target: [...home.target] }; let anim = null, vp = null, raf = 0, dead = false, frames = 0, dirty = true, clock = 0, last = 0, drewAt = 0;
  const lim = { minDist: .7, maxDist: home.dist * 1.25, minPitch: -12, maxPitch: 88, ...limits }, calm = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !calm.matches, onScreen = true, active = performance.now(), quality = 1, slow = 0, state = '';
  // second stage: sharp pictures of the chosen scene over the light ones
  const sharp = detail && !complete ? createDetail({ ...detail, small, decode: (b) => bitmap(b, 'image/avif', cap), upload: inStrips, free: drop, changed: () => ask(1) }) : null;
  const heights = Object.fromEntries([...X.walls, 'FACADE'].map((w) => [w, 9]));
  const fix = () => { cam.pitch = clamp(cam.pitch, lim.minPitch, lim.maxPitch); cam.dist = clamp(cam.dist, lim.minDist, lim.maxDist); };
  const eyeOf = (c = cam) => { const y = c.yaw * RAD, p = c.pitch * RAD; return [c.target[0] + c.dist * Math.cos(p) * Math.sin(y), Math.max(.25, c.target[1] + c.dist * Math.sin(p)), c.target[2] + c.dist * Math.cos(p) * Math.cos(y)]; };
  const status = () => (!onScreen ? 'off-screen' : document.hidden ? 'hidden' : !playing ? 'paused' : performance.now() - active > idleAfter * 1000 ? 'idle' : 'moving');
  const tell = () => { const s = status(); if (s !== state) { state = s; onState(s); } return s; };
  const ask = (d) => { if (d) dirty = true; if (dead || raf || !onScreen || document.hidden) return; raf = requestAnimationFrame(tick); };
  const wake = () => { const was = status(); active = performance.now(); if (was === 'idle') last = 0; tell(); ask(); };
  const fovNow = () => { const asp = canvas.clientWidth / Math.max(1, canvas.clientHeight), f = cam.fov; return asp > 1.6 ? f : clamp(2 * Math.atan(Math.tan(f * Math.PI / 360) * 1.6 / asp) / RAD, f, 76); };      // narrow screens keep the whole width in view

  /** where each wall should end: cut low when seen from above, full height inside, out of the way when it stands between the camera and the subject */
  function wanted(eye, t) {
    const over = eye[1] > 2.75, o = {}, hit = ([x0, z0, x1, z1, ...doors]) => { const dx = t[0] - eye[0], dz = t[2] - eye[2], ex = x1 - x0, ez = z1 - z0, d = dx * ez - dz * ex; if (Math.abs(d) < 1e-6) return false; const s = ((x0 - eye[0]) * ez - (z0 - eye[2]) * ex) / d, k = ((x0 - eye[0]) * dz - (z0 - eye[2]) * dx) / d, m = .35 / Math.hypot(ex, ez), q = ex ? x0 + ex * k : -(z0 + ez * k); for (let i = 0; i < doors.length; i += 2) if (q > doors[i] + .05 && q < doors[i + 1] - .05) return false; return s > -.12 / Math.hypot(dx, dz) && s < .97 && k > -m && k < 1 + m; };
    for (const w of X.walls) { const b = hit(WALLS[w]); o[w] = over ? (w === 'Back' && eye[2] > -7.6 ? 2.7 : 1.15) : b ? .08 : 2.7; }
    o.FACADE = over ? (cam.pitch < 62 && eye[2] > 0 && eye[0] > 6.2 ? 3.9 : -.1) : eye[2] > -.2 && t[2] < -.45 && hit(WALLS.FACADE) ? -.1 : 3.9; return o; }
  function settle(eye, dt) { const g = wanted(eye, cam.target); let moving = false; for (const w in heights) { const d = g[w] - heights[w]; if (Math.abs(d) < .004 || dt < 0) heights[w] = g[w]; else { heights[w] += d * (1 - Math.exp(-dt * 7)); moving = true; } } return moving; }

  function tick(now) {
    raf = 0; if (dead || gl.isContextLost()) return; const live = tell() === 'moving', gap = last ? now - last : 0; if (live) clock += Math.min(gap, 100) / 1000; last = now;
    if (gap && gap < 400) { slow = slow * .9 + gap * .1; if (slow > 42 && quality > .55 && frames > 20) { quality *= .82; slow = 20; dirty = true; } }
    if (anim) { const t = clamp((now - anim.t0) / anim.ms, 0, 1), e = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, k = anim.ms < 400 ? 1 - (1 - t) ** 4 : e; for (const q of ['yaw', 'pitch', 'shift', 'fov']) cam[q] = anim.from[q] + (anim.to[q] - anim.from[q]) * k; cam.dist = anim.from.dist * (anim.to.dist / anim.from.dist) ** k; cam.target = anim.from.target.map((v, i) => v + (anim.to.target[i] - v) * k); if (t >= 1) anim = null; dirty = true; }
    const sharpening = sharp?.advance(now); if (sharpening?.busy) dirty = true; if (sharpening?.sent) last = 0;      // the frame that received a picture says nothing about the speed of this device
    const eye = eyeOf(), walls = settle(eye, frames ? Math.min(gap, 60) / 1000 : -1); if (dirty || walls || (live && now - drewAt > 30)) { dirty = false; drewAt = now; render(eye); }
    if (anim || live || walls || sharpening?.busy) ask(); else last = 0;
  }

  function render(eye) {
    const dpr = Math.min(devicePixelRatio || 1, 2) * quality, w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr); if (!w || !h) return; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    vp = mul(persp(fovNow() * RAD, w / h, Math.min(.08, cam.dist * .05), 60), look(eye, Math.abs(cam.pitch) > 87 ? cam.target.map((v, i) => v + (i === 2 ? -.02 : 0)) : cam.target)); for (let c = 0; c < 16; c += 4) vp[c] += cam.shift * vp[c + 3];      // shift: moves the picture sideways without turning it, to leave room for a note
    const t = clock / X.loop % 1, over = step(2.5, 4.6, eye[1]), out = step(1.6, 4, eye[2]), k = Math.max(over, out);
    gl.viewport(0, 0, w, h); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor((4 + 6 * k) / 255, (6 + 14 * k) / 255, (10 + 22 * k) / 255, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(p0); gl.uniformMatrix4fv(u.vp, false, vp); gl.uniform3fv(u.eye, eye); gl.uniform3fv(u.lo, LV.min); gl.uniform3fv(u.hi, LV.max); gl.uniform1f(u.lgain, LV.gain);
    const lamps = new Float32Array(20); X.lamps.forEach((l, i) => { const q = t * l.f.length, a = Math.floor(q), e = q - a; lamps.set([...l.at, l.f[a % l.f.length] + (l.f[(a + 1) % l.f.length] - l.f[a % l.f.length]) * e * e * (3 - 2 * e) - 1], i * 4); }); gl.uniform4fv(u['lamp[0]'], lamps); gl.uniform4f(u.look, over * 1.12, 2 ** (-.4 * k), 1 - k, 0);
    ['A', 'F', 'air', 'lut', 'S'].forEach((q, i) => gl.uniform1i(u[q], i)); [air, lut].forEach((x, i) => { gl.activeTexture(gl.TEXTURE2 + i); gl.bindTexture(gl.TEXTURE_3D, x); }); const still = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    let holes = -1; for (const d of draws) { if (d.group === 'CEILING' && (eye[1] > 2.45 || out > .5)) continue; const top = d.group === 'FACADE' ? heights.FACADE : d.group === 'WALLS' ? (heights[d.wall] ?? 9) : 9; if (top <= 0) continue; const cap = d.group === 'CAPS' ? heights[d.wall] : 0; if (cap && cap > 2.55 && eye[1] < 2.55) continue;
      if (d.holes !== holes) { holes = d.holes; holes ? gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE) : gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.uniform1f(u.holes, holes); }
      d.two ? gl.disable(gl.CULL_FACE) : gl.enable(gl.CULL_FACE); gl.uniformMatrix4fv(u.m, false, d.move ? moveAt(d.move, t, X.pivots[d.move]) : still); gl.uniform4fv(u.frame, d.frame); gl.uniform1f(u.ride, cap ? cap - 1.15 : 0); gl.uniform1f(u.top, top); gl.uniform2fv(u.gain, d.gain); gl.uniform2fv(u.curve, d.curve);
      const s = sharp?.level(d.group); gl.uniform1f(u.sharp, s ? s.k : 0); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, s ? s.tex : d.A);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, d.A); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, d.F || d.A); gl.bindVertexArray(d.vao); gl.drawElements(gl.TRIANGLES, d.n, d.type, 0); }
    gl.bindVertexArray(null); frames++; onFrame(api);
  }

  // pointer: drag turns, two pointers pinch
  const pts = new Map(); let pinch = 0;
  const down = (e) => { if (e.button > 0) return; pts.set(e.pointerId, [e.clientX, e.clientY]); try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } anim = null; pinch = 0; wake(); };
  const move = (e) => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); wake();
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) { cam.dist *= pinch / d; fix(); ask(1); } pinch = d; return; }
    cam.yaw -= dx * .3; cam.pitch += dy * .22; fix(); ask(1); };
  const up = (e) => { pts.delete(e.pointerId); pinch = 0; };
  const wheel = (e) => { wake(); if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); anim = null; cam.dist *= Math.exp(e.deltaY * .0022); fix(); ask(1); };
  const keys = { ArrowLeft: [12, 0], ArrowRight: [-12, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] };
  const key = (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; wake(); if (keys[e.key]) api.turn(...keys[e.key]); else if (e.key === '+' || e.key === '=') api.zoom(.82); else if (e.key === '-') api.zoom(1.22); else if (e.key === 'Home') api.go(home); else return; e.preventDefault(); };
  const lost = (e) => { e.preventDefault(); dead = true; onLost(); };
  const on = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['wheel', wheel, { passive: false }], ['keydown', key], ['webglcontextlost', lost]]; on.forEach((a) => canvas.addEventListener(...a));
  const page = [['visibilitychange', () => { tell(); if (!document.hidden) { last = 0; wake(); ask(1); } }], ['pointermove', wake], ['scroll', wake], ['keydown', wake]]; page.forEach(([n, f]) => document.addEventListener(n, f, { passive: true }));
  const ro = new ResizeObserver(() => ask(1)); ro.observe(canvas);
  const io = new IntersectionObserver((seen) => { const v = seen[seen.length - 1].intersectionRatio >= .2; if (v === onScreen) return; onScreen = v; if (v) { last = 0; wake(); ask(1); } else { cancelAnimationFrame(raf); raf = 0; last = 0; tell(); } }, { threshold: [0, .1, .2, .3, .5] }); io.observe(canvas);

  const goal = () => (anim ? anim.to : cam);
  const api = {
    go(to, ms = 1100) { wake(); const from = { ...cam, target: [...cam.target] }, t = { ...from, shift: 0, fov: 26, ...to }; t.yaw = from.yaw + ((((t.yaw - from.yaw) % 360) + 540) % 360) - 180; if (calm.matches || !ms) { Object.assign(cam, t); anim = null; settle(eyeOf(), -1); } else anim = { from, to: t, t0: performance.now(), ms }; ask(1); },
    zoom(f) { const g = goal(); api.go({ ...g, dist: clamp(g.dist * f, lim.minDist, lim.maxDist) }, 260); },
    turn(dy, dp) { const g = goal(); api.go({ ...g, yaw: g.yaw + dy, pitch: clamp(g.pitch + dp, lim.minPitch, lim.maxPitch) }, 260); },
    play(v) { playing = v; last = 0; wake(); }, get playing() { return playing; }, get state() { return status(); },
    redraw() { ask(1); }, scene(name) { sharp?.want(name); }, retry() { sharp?.retry(); }, at(t) { clock = t; ask(1); },
    get stats() { return { triangles, draws: draws.length, frames, clock, quality, state: status(), bytes, texels, sharp: sharp?.stats ?? null, complete: !!complete, cam: { ...cam }, heights: { ...heights }, error: gl.getError() }; },
    destroy() { dead = true; sharp?.destroy(); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); on.forEach(([n, f]) => canvas.removeEventListener(n, f)); page.forEach(([n, f]) => document.removeEventListener(n, f)); held.forEach((_, t) => gl.deleteTexture(t)); held.clear(); [air, lut].forEach((t) => gl.deleteTexture(t)); vb.forEach((b) => b && gl.deleteBuffer(b)); draws.forEach((d) => gl.deleteVertexArray(d.vao)); gl.deleteProgram(p0); gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.width = canvas.height = 1; },
  };
  tell(); ask(1); return api;
}
