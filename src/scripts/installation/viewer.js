/**
 * Product viewer: orbit, zoom and inspect one GLB. Plain WebGL 2, no libraries. Reusable for any Mega Fun attraction whose
 * GLB comes from scripts/v001/export_glb.py (16-bit positions, 8-bit normals, contact shading in COLOR_0, repeats as nodes).
 *
 *   const v = await createViewer(canvas, { url, home, onChange, onFrame });
 *   `backdrop` names a group that stands in front of the rest (a projection screen). Its picture is an unlit texture. Once the
 *   camera passes behind it, it clears to a thin outline, so it never hides the product. `lightYaw` is the yaw the studio
 *   lighting is set for (default: the home view).
 *   v.go({ yaw, pitch, dist, target }), v.zoom(f), v.turn(dYaw, dPitch), v.show(groupName, bool), v.project([x, y, z]), v.destroy()
 *
 * Draws only when something changes. One finger scrolls the page and turns the model sideways; two fingers zoom. The mouse
 * wheel scrolls the page unless Ctrl is held. Nothing moves by itself.
 */
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const look = (e, t) => { const z = norm(sub(e, t)), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); };
const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
const ortho = (s, n, f) => new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (f + n) / (n - f), 1]);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 c; layout(location=3) in mat4 m;
uniform mat4 vp; out vec3 W, N; out float A;
void main(){ vec4 w = m * vec4(p, 1.); W = w.xyz; N = mat3(m) * n; A = c.r; gl_Position = vp * w; }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 W, N; in float A; out vec4 o;
uniform vec3 eye, base; uniform vec2 turn; uniform mat4 sm; uniform float rough, metal, hl; uniform sampler2DShadow sh; uniform vec3 L;
// The sources turn with the camera, as on a studio turntable, so every side is lit alike.
// Studio: a bright room with one large overhead source, two tall side sources and a front strip.
float box(vec3 r, vec3 d, vec3 u, vec2 half_, float s){ float f = dot(r, d); if (f <= 0.) return 0.; vec3 v = cross(d, u); vec2 q = vec2(dot(r, v), dot(r, u)) / f;
  vec2 e = smoothstep(half_ + s, half_ - s, abs(q)); return e.x * e.y; }
vec3 env(vec3 r, float a){ r.xz = vec2(r.x * turn.x - r.z * turn.y, r.x * turn.y + r.z * turn.x); float s = .06 + a * 1.3; float y = r.y * .5 + .5;
  vec3 c = mix(vec3(.30,.305,.315), vec3(.56,.575,.595), smoothstep(.2, .9, y));
  c += vec3(1.,.985,.96) * 2.1 * box(r, normalize(vec3(-.25, 1., .15)), vec3(0,0,1), vec2(.75,.5), s);
  c += vec3(1.,.98,.95) * 1.25 * box(r, normalize(vec3(-1., .42, .55)), vec3(0,1,0), vec2(.35,.6), s);
  c += vec3(.94,.97,1.) * 1.1 * box(r, normalize(vec3(1., .35, .35)), vec3(0,1,0), vec2(.3,.6), s);
  c += vec3(1.) * 1.3 * box(r, normalize(vec3(.1, .45, -1.)), vec3(0,1,0), vec2(.9,.22), s);
  return c / (1. + a * .55); }
float shadow(vec3 n){ vec3 q = (sm * vec4(W + n * .006, 1.)).xyz * .5 + .5; if (any(greaterThan(abs(q - .5), vec3(.499)))) return 1.; float b = .0012 + .0022 * (1. - max(dot(n, L), 0.)); float t = 0.;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) t += texture(sh, vec3(q.xy + vec2(i, j) * 1.6 / 2048., q.z - b)); return t / 9.; }
void main(){ vec3 n = normalize(N), v = normalize(eye - W); if (!gl_FrontFacing) n = -n; if (dot(n, v) < 0.) n = normalize(n - v * dot(n, v) * 1.02);
  float nv = max(dot(n, v), 1e-3), a = rough * rough; vec3 f0 = mix(vec3(.04), base, metal), dc = base * (1. - metal); float ao = A * A * .55 + A * .45;
  vec3 r = reflect(-v, n); vec3 F = f0 + (max(vec3(1. - rough), f0) - f0) * pow(1. - nv, 5.);
  float so = clamp(pow(nv + ao, exp2(-9. * rough - 1.)) - 1. + ao, 0., 1.);
  vec3 col = dc * mix(vec3(.5,.5,.52), vec3(1.1), n.y * .5 + .5) * ao * 1.05 + env(r, rough) * mix(min(F * 1.6, vec3(.16)), F * 1.5, metal) * mix(so, sqrt(so), metal);
  float nl = max(dot(n, L), 0.); vec3 h = normalize(L + v); float nh = max(dot(n, h), 0.), vh = max(dot(v, h), 0.), ad = max(a, .3), a2 = ad * ad, d = nh * nh * (a2 - 1.) + 1.;
  float D = a2 / (3.1416 * d * d), k = (rough + 1.) * (rough + 1.) / 8., G = 1. / ((nv * (1. - k) + k) * (nl * (1. - k) + k) * 4.);
  col += (dc * .32 + min((f0 + (1. - f0) * pow(1. - vh, 5.)) * D * G, vec3(mix(.035, 1.2, metal)))) * nl * smoothstep(.05, .4, nl) * shadow(n) * 3.1 * vec3(1.,.985,.96) * mix(.6, 1., A);
  col *= 1.12; col = (col * (2.51 * col + .03)) / (col * (2.43 * col + .59) + .14); col = pow(clamp(col, 0., 1.), vec3(1. / 2.2));
  o = vec4(mix(col, vec3(.10,.51,.95), hl * (.16 + .5 * pow(1. - nv, 2.))), 1.); }`;
const FVS = `#version 300 es
uniform mat4 vp, sm; uniform vec4 rect; out vec3 W; out vec4 S; void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; W = vec3(q.x * 14. + rect.x, -.002, q.y * 14. + rect.y); S = sm * vec4(W, 1.); gl_Position = vp * vec4(W, 1.); }`;
const FFS = `#version 300 es
precision highp float; precision highp sampler2DShadow; in vec3 W; in vec4 S; out vec4 o; uniform sampler2DShadow sh; uniform vec4 rect, back; uniform float backOn;
void main(){ vec2 d2 = abs(W.xz - rect.xy) - rect.zw; float d = length(max(d2, 0.)); float a = .34 * exp(-d * 7.) + .16 * exp(-d * 1.7);
  vec3 q = S.xyz * .5 + .5; float t = 0.; if (all(lessThan(abs(q - .5), vec3(.499)))) { for (int i = -3; i <= 3; i++) for (int j = -3; j <= 3; j++) t += 1. - texture(sh, vec3(q.xy + vec2(i, j) * 3. / 2048., q.z - .001)); t /= 49.; }
  float e = length(max(abs(W.xz - back.xy) - back.zw, 0.)); a = 1. - (1. - a) * (1. - backOn * (.30 * exp(-e * 9.) + .13 * exp(-e * 1.5)));
  a = 1. - (1. - a) * (1. - .13 * t); o = vec4(vec3(.09,.08,.13) * a, a); }`;
const DVS = `#version 300 es
layout(location=0) in vec3 p; layout(location=3) in mat4 m; uniform mat4 vp; void main(){ gl_Position = vp * m * vec4(p, 1.); }`;
const DFS = `#version 300 es
void main(){}`;
// The backdrop: a picture that gives its own light, on a dark panel. `clear` runs from 0 (solid) to 1 (outline only).
const BVS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=3) in mat4 m; layout(location=7) in vec2 t;
uniform mat4 vp; out vec3 W, N; out vec2 T; void main(){ vec4 w = m * vec4(p, 1.); W = w.xyz; N = mat3(m) * n; T = t; gl_Position = vp * w; }`;
const BFS = `#version 300 es
precision highp float; in vec3 W, N; in vec2 T; out vec4 o; uniform sampler2D pic; uniform float hasPic, clear; uniform vec4 edge;
void main(){ vec3 n = normalize(N); vec3 c = hasPic > .5 ? texture(pic, T).rgb : vec3(.20,.20,.22) + .10 * max(n.y, 0.) + .05 * abs(n.x);
  vec2 d = min(W.xy - edge.xy, edge.zw - W.xy); vec2 px = max(fwidth(W.xy), 1e-4), k = d / px; float rim = max(1. - smoothstep(.03, .045, min(d.x, d.y)), 1. - smoothstep(1.5, 2.5, min(k.x, k.y)));
  float a = mix(1., hasPic > .5 ? 0. : .6 * rim, clear); o = vec4(c * a, a); }`;

function parse(buf) {
  const dv = new DataView(buf); if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('Not a GLB');
  const jl = dv.getUint32(12, true); return { j: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl))), bin: 28 + jl };
}

export async function createViewer(canvas, { url, home, limits = {}, noShadow = null, backdrop = null, lightYaw = home.yaw, onFrame = () => {}, onLost = () => {} }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) throw new Error('WebGL 2 is not available');
  const res = await fetch(url); if (!res.ok) throw new Error(`Model request failed: ${res.status}`);
  const buf = await res.arrayBuffer(); const { j, bin } = parse(buf);
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const main = prog(VS, FS), floor = prog(FVS, FFS), depth = prog(DVS, DFS), back = backdrop && prog(BVS, BFS);

  // one instanced draw per (group, mesh, primitive)
  const vb = j.bufferViews.map((v) => { if (!v.target) return null; const b = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(v.target, b); gl.bufferData(v.target, new Uint8Array(buf, bin + v.byteOffset, v.byteLength), gl.STATIC_DRAW); return b; });
  const draws = [], visible = {}; let triangles = 0; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], blo = [...lo], bhi = [...hi];
  for (const root of j.scenes[0].nodes) {
    const g = j.nodes[root], by = new Map(), [l, u] = g.name === backdrop ? [blo, bhi] : [lo, hi]; visible[g.name] = true;
    for (const c of g.children) { const n = j.nodes[c]; if (!by.has(n.mesh)) by.set(n.mesh, []); by.get(n.mesh).push(n.matrix);
      for (const p of j.meshes[n.mesh].primitives) { const a = j.accessors[p.attributes.POSITION]; for (let k = 0; k < 8; k++) { const q = [0, 1, 2].map((i) => (k >> i & 1 ? a.max[i] : a.min[i]) / 32767), m = n.matrix;
        for (let i = 0; i < 3; i++) { const w = m[i] * q[0] + m[4 + i] * q[1] + m[8 + i] * q[2] + m[12 + i]; l[i] = Math.min(l[i], w); u[i] = Math.max(u[i], w); } } } }
    for (const [mesh, ms] of by) { const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(ms.flat()), gl.STATIC_DRAW);
      for (const p of j.meshes[mesh].primitives) { const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
        ['POSITION', 'NORMAL', 'COLOR_0'].forEach((k, i) => { const a = j.accessors[p.attributes[k]], v = j.bufferViews[a.bufferView]; gl.bindBuffer(gl.ARRAY_BUFFER, vb[a.bufferView]); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, a.type === 'VEC4' ? 4 : 3, a.componentType, true, v.byteStride, a.byteOffset); });
        gl.bindBuffer(gl.ARRAY_BUFFER, ib); for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(3 + i); gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(3 + i, 1); }
        if (p.attributes.TEXCOORD_0 != null) { const a = j.accessors[p.attributes.TEXCOORD_0]; gl.bindBuffer(gl.ARRAY_BUFFER, vb[a.bufferView]); gl.enableVertexAttribArray(7); gl.vertexAttribPointer(7, 2, gl.FLOAT, false, 0, 0); }
        const ix = j.accessors[p.indices]; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, vb[ix.bufferView]); const mt = j.materials[p.material], pb = mt.pbrMetallicRoughness;
        draws.push({ vao, n: ix.count, type: ix.componentType, inst: ms.length, group: g.name, mesh: j.meshes[mesh].name, base: pb.baseColorFactor.slice(0, 3), metal: pb.metallicFactor, rough: pb.roughnessFactor, two: mt.doubleSided, pic: pb.baseColorTexture ? j.textures[pb.baseColorTexture.index].source : null }); triangles += ix.count / 3 * ms.length; } }
  }
  gl.bindVertexArray(null);
  const pics = await Promise.all((j.images || []).map(async (im) => { const v = j.bufferViews[im.bufferView], bmp = await createImageBitmap(new Blob([new Uint8Array(buf, bin + v.byteOffset, v.byteLength)], { type: im.mimeType })), t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp); gl.generateMipmap(gl.TEXTURE_2D); bmp.close();
    for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    const af = gl.getExtension('EXT_texture_filter_anisotropic'); if (af) gl.texParameteri(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return t; }));
  const solid = draws.filter((d) => d.group !== backdrop), front = draws.filter((d) => d.group === backdrop);

  // one shadow map, redrawn only when a group is shown or hidden
  const SZ = 2048, tex = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SZ, SZ);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const mid = lo.map((v, i) => (v + hi[i]) / 2), rad = Math.hypot(...sub(hi, lo)) / 2, L = norm([-.55, 1, .5]);
  const sm = mul(ortho(rad * 1.02, 1, rad * 4), look(mid.map((v, i) => v + L[i] * rad * 2), mid)); let shadowDirty = true, highlight = null;
  const rect = [mid[0], mid[2], (hi[0] - lo[0]) / 2, (hi[2] - lo[2]) / 2];

  home = { shift: 0, ...home }; const cam = { ...home, target: [...home.target] }; let anim = null, vp = null, raf = 0, dead = false, frames = 0;
  const lim = { minDist: 1.5, maxDist: home.dist * 1.35, minPitch: -2, maxPitch: 72, ...limits };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const fix = () => { cam.pitch = clamp(cam.pitch, lim.minPitch, lim.maxPitch); cam.dist = clamp(cam.dist, lim.minDist, lim.maxDist); };
  const ask = () => { if (!raf && !dead) raf = requestAnimationFrame(draw); };
  const eyeOf = () => { const y = cam.yaw * Math.PI / 180, p = cam.pitch * Math.PI / 180; return [cam.target[0] + cam.dist * Math.cos(p) * Math.sin(y), Math.max(.12, cam.target[1] + cam.dist * Math.sin(p)), cam.target[2] + cam.dist * Math.cos(p) * Math.cos(y)]; };

  function draw(now) {
    raf = 0; if (gl.isContextLost()) return;
    if (anim) { const t = clamp((now - anim.t0) / anim.ms, 0, 1), e = 1 - (1 - t) ** 4; for (const k of ['yaw', 'pitch', 'dist', 'shift']) cam[k] = anim.from[k] + (anim.to[k] - anim.from[k]) * e; cam.target = anim.from.target.map((v, i) => v + (anim.to.target[i] - v) * e); if (t < 1) ask(); else anim = null; }
    const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr); if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.enable(gl.DEPTH_TEST);
    if (shadowDirty) { shadowDirty = false; gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(depth.p); gl.uniformMatrix4fv(depth.u.vp, false, sm); gl.disable(gl.CULL_FACE);
      for (const d of solid) if (visible[d.group] && !(noShadow && noShadow.test(d.mesh))) { gl.bindVertexArray(d.vao); gl.drawElementsInstanced(gl.TRIANGLES, d.n, d.type, 0, d.inst); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    const eye = eyeOf(), asp = w / h, fov = asp > 1.7 ? 19 : 2 * Math.atan(Math.tan(19 * Math.PI / 360) * 1.7 / asp) * 180 / Math.PI;      // narrow screens keep the whole width in view
    vp = mul(persp(clamp(fov, 19, 50) * Math.PI / 180, asp, .1, 60), look(eye, cam.target));
    for (let c = 0; c < 16; c += 4) vp[c] += cam.shift * vp[c + 3];      // shift: moves the picture sideways (-1 to 1) without turning it, to leave room for a note
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.useProgram(main.p); const u = main.u; gl.uniformMatrix4fv(u.vp, false, vp); gl.uniformMatrix4fv(u.sm, false, sm); gl.uniform3fv(u.eye, eye); gl.uniform3fv(u.L, L); gl.uniform1i(u.sh, 0); { const t = (cam.yaw - lightYaw) * Math.PI / 180; gl.uniform2f(u.turn, Math.cos(t), Math.sin(t)); }
    for (const d of solid) { if (!visible[d.group]) continue; d.two ? gl.disable(gl.CULL_FACE) : gl.enable(gl.CULL_FACE); gl.uniform3fv(u.base, d.base); gl.uniform1f(u.metal, d.metal); gl.uniform1f(u.rough, d.rough); gl.uniform1f(u.hl, highlight && highlight(d) ? 1 : 0);
      gl.bindVertexArray(d.vao); gl.drawElementsInstanced(gl.TRIANGLES, d.n, d.type, 0, d.inst); }
    const shown = front.length && visible[backdrop], past = shown ? clamp((eye[2] - bhi[2]) / .9, 0, 1) : 0;     // 1: the camera is behind the backdrop
    if (eye[1] > 0) { gl.useProgram(floor.p); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindVertexArray(null); gl.uniformMatrix4fv(floor.u.vp, false, vp); gl.uniformMatrix4fv(floor.u.sm, false, sm); gl.uniform4fv(floor.u.rect, rect); gl.uniform1i(floor.u.sh, 0); gl.uniform4f(floor.u.back, (blo[0] + bhi[0]) / 2 || 0, (blo[2] + bhi[2]) / 2 || 0, (bhi[0] - blo[0]) / 2, (bhi[2] - blo[2]) / 2); gl.uniform1f(floor.u.backOn, shown ? 1 - past * .8 : 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); gl.disable(gl.BLEND); }
    if (shown) { gl.useProgram(back.p); gl.enable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniformMatrix4fv(back.u.vp, false, vp); gl.uniform1i(back.u.pic, 0); gl.uniform1f(back.u.clear, past); gl.uniform4f(back.u.edge, blo[0], blo[1], bhi[0], bhi[1]);
      for (const d of front) { gl.uniform1f(back.u.hasPic, d.pic == null ? 0 : 1); gl.bindTexture(gl.TEXTURE_2D, pics[d.pic ?? 0]); gl.bindVertexArray(d.vao); gl.drawElementsInstanced(gl.TRIANGLES, d.n, d.type, 0, d.inst); } gl.disable(gl.BLEND); }
    frames++; onFrame(api);
  }

  // pointer: drag turns, two pointers pinch
  const pts = new Map(); let pinch = 0;
  const down = (e) => { if (e.button > 0) return; pts.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); anim = null; pinch = 0; };
  const move = (e) => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) { cam.dist *= pinch / d; fix(); ask(); } pinch = d; return; }
    cam.yaw -= dx * .32; cam.pitch += dy * .25; fix(); ask(); };
  const up = (e) => { pts.delete(e.pointerId); pinch = 0; };
  const wheel = (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); anim = null; cam.dist *= Math.exp(e.deltaY * .0022); fix(); ask(); };
  const keys = { ArrowLeft: [12, 0], ArrowRight: [-12, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] };
  const key = (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (keys[e.key]) api.turn(...keys[e.key]); else if (e.key === '+' || e.key === '=') api.zoom(.82); else if (e.key === '-') api.zoom(1.22); else if (e.key === 'Home') api.go(home); else return; e.preventDefault(); };
  const lost = (e) => { e.preventDefault(); onLost(); };
  const on = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['wheel', wheel, { passive: false }], ['keydown', key], ['webglcontextlost', lost]]; on.forEach((a) => canvas.addEventListener(...a));
  const ro = new ResizeObserver(ask); ro.observe(canvas);

  const goal = () => (anim ? anim.to : cam);
  const api = {
    go(to, ms = 900) { const from = { ...cam, target: [...cam.target] }, t = { ...from, ...to }; t.yaw = from.yaw + ((((t.yaw - from.yaw) % 360) + 540) % 360) - 180; if (calm.matches || !ms) { Object.assign(cam, t); anim = null; } else anim = { from, to: t, t0: performance.now(), ms }; ask(); },
    zoom(f) { api.go({ dist: clamp(goal().dist * f, lim.minDist, lim.maxDist), yaw: goal().yaw, pitch: goal().pitch, target: goal().target, shift: goal().shift }, 260); },
    turn(dy, dp) { const g = goal(); api.go({ yaw: g.yaw + dy, pitch: clamp(g.pitch + dp, lim.minPitch, lim.maxPitch), dist: g.dist, target: g.target, shift: g.shift }, 260); },
    show(group, v) { visible[group] = v; shadowDirty = true; ask(); }, mark(fn) { highlight = fn; ask(); }, redraw: ask,
    project(p) { if (!vp) return null; const c = [0, 1, 3].map((r) => vp[r] * p[0] + vp[4 + r] * p[1] + vp[8 + r] * p[2] + vp[12 + r]); return c[2] <= 0 ? null : [(c[0] / c[2] * .5 + .5) * canvas.clientWidth, (.5 - c[1] / c[2] * .5) * canvas.clientHeight]; },
    get yaw() { return cam.yaw; },
    get stats() { return { triangles, draws: draws.length, frames, cam: { ...cam }, error: gl.getError() }; },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); on.forEach(([k, f]) => canvas.removeEventListener(k, f)); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
  ask(); return api;
}
