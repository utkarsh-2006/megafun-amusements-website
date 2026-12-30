import { packed, unpack } from './unpack.js';
/**
 * Jungle Safari viewer: orbit, zoom and inspect one GLB with subtly moving figures. Plain WebGL 2, no libraries.
 * Same architecture and API as the Motion Theatre viewer (createViewer, go, zoom, turn, project, destroy). Added here: baked
 * night lighting, a light volume for the planting, movement of the figures, walls that clear when the camera is behind
 * them, and planting that clears when it stands between the camera and the figure being inspected.
 *
 *   const v = await createViewer(canvas, { url, fallback, home, limits, onFrame, onLost, onState });
 *   v.go(view), v.zoom(f), v.turn(dYaw, dPitch), v.play(bool), v.project([x, y, z]), v.stats, v.destroy()
 *
 * Movement bends the surface in the vertex shader, from a few numbers per figure stored in the GLB (node.extras.motion).
 * Nothing is drawn while the canvas is off-screen, the tab is hidden, the visitor has been idle, or no visible figure moved.
 */
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const look = (e, t) => { const z = norm(sub(e, t)), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); };
const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const step = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 c; layout(location=3) in vec2 t; layout(location=4) in mat4 m; layout(location=8) in vec4 tint;
uniform mat4 vp; uniform vec4 frame; uniform float fig;
uniform vec4 t0, t1, t2, tail, br, bird; uniform vec3 now; uniform vec4 tailAt;   // now: turn (radians), tail (metres), breath
out vec3 W, N; out vec4 C; out vec2 T; flat out float R;
float st(float a, float b, float x){ float k = clamp((x - a) / (b - a), 0., 1.); return k * k * (3. - 2. * k); }
void main(){ vec3 q = p, nn = n;
  if (fig > .5) { q = frame.xyz + frame.w * p; vec3 b = vec3(q.x, -q.z, q.y), k = vec3(n.x, -n.z, n.y), r = b; float w;
    if (bird.w > .5) { w = st(bird.z, bird.z + .055, b.z); if (bird.w > 1.5) w *= 1. - st(.075, .10, abs(b.x - bird.x)); }
    else { w = st(0., 1., dot(b - t0.xyz, t1.xyz) / t0.w); if (t2.w > 0.) w *= st(t2.z, t2.w, b.z); }
    if (tail.w != 0.) { float a = tail.x < .5 ? b.x : b.y, d = tail.w * now.y * pow(clamp((a - tail.y) / (tail.z - tail.y), 0., 1.), 1.6); if (tailAt.x < .5) r.x += d; else r.y += d; }
    if (br.z > 0.) { vec2 e = b.yz - br.xy; float g = exp(-dot(e, e) / (br.z * br.z)); g = g > .05 ? g * st(0., .35, b.z / max(br.y, .01)) * (1. - w) * now.z * br.w : 0.; r.x += b.x * g; r.z += e.y * .7 * g; }
    float a = now.x * w, s = sin(a), o = cos(a); vec2 pv = bird.w > .5 ? bird.xy : t2.xy, d = r.xy - pv; r.xy = pv + vec2(d.x * o - d.y * s, d.x * s + d.y * o); k.xy = vec2(k.x * o - k.y * s, k.x * s + k.y * o);
    q = vec3(r.x, r.z, -r.y); nn = vec3(k.x, k.z, -k.y); }
  vec4 w4 = m * vec4(q, 1.); W = w4.xyz; N = mat3(m) * nn; C = vec4(c.rgb * tint.rgb, c.a); T = t; R = tint.a; gl_Position = vp * w4; }`;
const FS = `#version 300 es
precision highp float; precision highp sampler3D;
in vec3 W, N; in vec4 C; in vec2 T; flat in float R; out vec4 o;
uniform vec3 eye, base, aim, lo, hi; uniform float plain, rough, gain, baked, vein, twist, grain, fade, clear, lgain; uniform sampler2D pic; uniform sampler3D L0, L1, lut;
const vec3 SKY = normalize(vec3(-7., 10., 8.)), RIM = normalize(vec3(6., 6., -8.));
float h3(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float gg(float nh, float a){ float a2 = a * a, d = nh * nh * (a2 - 1.) + 1.; return a2 / (3.1416 * d * d); }
void main(){
  float dn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), keep = fade;
  if (clear > 0.) { vec3 a = aim - eye; float l = length(a), k = dot(W - eye, a) / (l * l); if (k < 1. - .42 / l) keep = min(keep, smoothstep(clear * .8, clear * 1.15, length(W - eye - a * k) / max(k, .15)) ); }
  if (keep < .995 && keep <= dn) discard;
  vec3 v = normalize(eye - W), n = normalize(N); if (!gl_FrontFacing) n = -n; if (dot(n, v) < 0. ) n = normalize(n - v * dot(n, v) * 1.02); float nv = max(dot(n, v), .001);
  vec3 q = vec3(W.x, -W.z, W.y); q = (q - lo) / (hi - lo); vec3 li = texture(L0, q).rgb; li *= li * lgain; if (baked < .5) li *= 1.18; if (plain > .5) li = vec3(.10, .115, .15) * (.7 + .8 * max(N.y, 0.));  vec3 D = (texture(L1, q).rgb - .5) * 3.; vec3 col; float ao = 1.;
  if (baked > .5) { col = texture(pic, T).rgb * gain; if (grain > 0.) { vec3 g = W * 95.; float f = 1. - smoothstep(.25, .9, max(length(dFdx(g)), length(dFdy(g)))); col *= 1. + f * grain * (vn(g) + .6 * vn(g * .43) - .8); } }
  else { vec3 a = C.rgb * base; ao = C.a;
    if (vein > 0. && T.x + T.y > 0.) { float av = abs(T.y - .5) * 2., fr = abs(fract(T.x * 9. - av * 2.4) - .5), aa = fwidth(T.x * 9. - av * 2.4), ve = min(1., max(0., 1. - av * 15.) + .6 * smoothstep(.445 - aa, .5, fr) * (1. - smoothstep(.25, .7, aa))); a = mix(a, vec3(.36, .50, .09), ve * vein * (.3 + .3 * (1. - smoothstep(.02, .3, aa)))); a *= .8 + .45 * R; }
    if (twist > 0.) { float s = fract(T.x * twist * 3. + T.y), aa = fwidth(T.x * twist * 3.); a *= mix(mix(.28, 1.25, sin(s * 3.1416)), .9, smoothstep(.3, 1., aa)); }
    if (grain > 0.) a *= .45 + .95 * vn(vec3(W.x * 110., W.y * 9., W.z * 110.));
    col = a * li * max(1. + dot(n, D), .06) * mix(ao, 1., .15) * (1. - plain) + a * li * plain; }
  col += li * .04 * ao * (1. - plain);      // the wide, soft part of every highlight
  // highlights: the nearby lamps (main direction of the light volume) and the two large soft lamps outside the room
  float s = length(D), al = max(rough * rough, .03); vec3 ld = normalize(D + vec3(0., .25, 0.)), h = normalize(ld + v); float fr = .04 + .96 * pow(1. - max(dot(h, v), 0.), 5.); float so = ao * ao;
  col += li * min(gg(max(dot(n, h), 0.), max(al, .1)) * .25, 6.) * fr * s * max(dot(n, ld), 0.) * so * 2.2;
  vec3 r = reflect(-v, n); float w = .18 + rough * .5, fv = .04 + (1. - rough) * .7 * pow(1. - nv, 5.); col += (vec3(.50, .62, 1.) * smoothstep(1. - w, 1., dot(r, SKY)) * 1.1 + vec3(.22, .62, 1.) * smoothstep(1. - w, 1., dot(r, RIM)) * .7) * fv * so * (1.2 - rough) * (1. - plain);
  vec3 x = (log2(max(col, vec3(1e-6))) + 13.) / 17.; col = texture(lut, clamp(x, 0., 1.) * (31. / 32.) + .5 / 32.).rgb;
  o = vec4(col + (dn - .5) / 255., 1.); }`;

/** Reads the packed download (.pack.gz), or the standard .glb (fallback) in a browser that cannot unpack it or show its pictures, or when the packed file cannot be fetched. */
const bitmap = (bytes, type) => createImageBitmap(new Blob([bytes], { type }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
async function load(url, fallback) {
  if (typeof DecompressionStream !== 'undefined') try {
    const res = await fetch(url); if (!res.ok) throw new Error(`Model request failed: ${res.status}`);
    const raw = await res.arrayBuffer(), b = new Uint8Array(raw, 0, 2), buf = b[0] === 31 && b[1] === 139 ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : raw;            // a host may already have unpacked it
    if (!packed(buf)) return standard(buf); const m = unpack(buf); m.bytes = raw.byteLength; m.bmps = await Promise.all(m.pictures.map((p, i) => (p ? bitmap(p, m.j.images[i].mimeType) : null))); return m;
  } catch (e) { if (!fallback) throw e; console.info('Using the standard model file:', e.message); }
  const res = await fetch(fallback || url); if (!res.ok) throw new Error(`Model request failed: ${res.status}`); return standard(await res.arrayBuffer());
}
async function standard(buf) {
  const { j, bin } = parse(buf), LV = j.scenes[0].extras.light, bmps = await Promise.all(j.images.map((im) => { const v = j.bufferViews[im.bufferView]; return bitmap(new Uint8Array(buf, bin + v.byteOffset, v.byteLength), im.mimeType); }));
  const pixels = (b) => { const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); return x.getImageData(0, 0, b.width, b.height); };
  const [nx, ny, nz] = LV.size, lp = pixels(bmps[LV.image]), half = (k) => { const o = new Uint8Array(nx * ny * nz * 4); for (let y = 0; y < ny * nz; y++) o.set(lp.data.subarray((y * nx * 2 + k * nx) * 4, (y * nx * 2 + (k + 1) * nx) * 4), y * nx * 4); return o; };
  const volume = [half(0), half(1), new Uint8Array(pixels(bmps[LV.look]).data.buffer)]; for (const i of [LV.image, LV.look]) { bmps[i].close(); bmps[i] = null; }
  return { j, bin: new Uint8Array(buf, bin), volume, bmps, bytes: buf.byteLength };
}
function parse(buf) {
  const dv = new DataView(buf); if (buf.byteLength < 28 || dv.getUint32(0, true) !== 0x46546c67) throw new Error('Not a GLB');
  const jl = dv.getUint32(12, true); return { j: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl))), bin: 28 + jl };
}
/** Movement of one figure: long rests, slow eased turns to a random angle, blinks at random. Every figure has its own sequence. */
function performer(name, m, seed, beat) {
  let s = Math.imul(seed, 0x9e3779b1); const rnd = (a, b) => { s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return a + (b - a) * (((x ^ (x >>> 14)) >>> 0) / 4294967296); };
  const bird = !!m.bird, max = (bird ? 20 : m.turn[4]) * Math.PI / 180, blinks = !/COBRA|PYTHON/.test(name), P = rnd(5.2, 8.4), B = rnd(3.7, 5.4), f0 = rnd(0, 6.28), f1 = rnd(0, 6.28);
  let from = 0, to = rnd(.45, 1) * (rnd(0, 1) < .5 ? -1 : 1), at = .4 + (seed * .618034 % 1) * 8, ms = bird ? .5 : 1.3 + Math.abs(to) * 1.2, eye = rnd(.8, 5), going = false; const kind = bird ? 'bird' : 'animal', gap = bird ? .25 : .5;
  return { name, max, blinks, turn: 0, tail: 0, breath: 0, lid: 0, tick(t) {
    // no two animals (or two birds) begin a move together: whoever is second waits a little
    if (!going && t >= at) { if (t < (beat[kind] || 0)) at = beat[kind] + rnd(.02, .3); else { going = true; at = t; beat[kind] = t + gap; } }
    if (going && t > at + ms) { going = false; from = to; at = t + (bird ? rnd(1.6, 5.5) : rnd(2.8, 7.5)); to = Math.abs(from) > .3 && rnd(0, 1) < .45 ? 0 : rnd(.45, 1) * (rnd(0, 1) < .5 ? -1 : 1); if (from * to > 0) to = -to * .8; ms = bird ? rnd(.35, .6) : 1.3 + Math.abs(to - from) * rnd(1, 1.5); }
    this.starts = going ? at : this.starts; this.turn = (from + (to - from) * smoother(clamp((t - at) / ms, 0, 1))) * max;
    this.tail = Math.sin(t * 6.283 / P + f0) * (.55 + .45 * Math.sin(t * 6.283 / (P * 2.7) + f1)); this.breath = .5 - .5 * Math.cos(t * 6.283 / B + f1);
    if (blinks) { const k = (t - eye) / .34; if (k > 1) eye = t + (rnd(0, 1) < .16 ? .18 : rnd(2.4, 7)); this.lid = k > 0 && k < 1 ? step(0, .3, k) * (1 - step(.55, 1, k)) : 0; } } };
}

export async function createViewer(canvas, { url, fallback, home, limits = {}, idleAfter = 45, onFrame = () => {}, onLost = () => {}, onState = () => {} }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) throw new Error('WebGL 2 is not available');
  const { j, bin, volume, bmps, bytes } = await load(url, fallback), sx = j.scenes[0].extras, LV = sx.light;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const main = prog(VS, FS), u = main.u;

  // pictures
  const par = (t, list) => { for (const [k, v] of list) gl.texParameteri(t, k, v); }, af = gl.getExtension('EXT_texture_filter_anisotropic');
  const pics = bmps.map((bmp, i) => { if (!bmp) return null; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, bmp); gl.generateMipmap(gl.TEXTURE_2D);
    par(gl.TEXTURE_2D, [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]); if (af) gl.texParameteri(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return t; });
  const vol = (w, h, d, data) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, t); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, w, h, d, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); par(gl.TEXTURE_3D, [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]); return t; };
  const [nx, ny, nz] = LV.size, l0 = vol(nx, ny, nz, volume[0]), l1 = vol(nx, ny, nz, volume[1]), lut = vol(32, 32, 32, volume[2]); bmps.forEach((b) => b?.close());

  // one instanced draw per (group, mesh, primitive)
  const vb = j.bufferViews.map((v) => { if (!v.target) return null; const b = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(v.target, b); gl.bufferData(v.target, bin.subarray(v.byteOffset, v.byteOffset + v.byteLength), gl.STATIC_DRAW); return b; });
  const draws = [], figures = [], beat = {}, IDLE = [0, 0, 0]; let triangles = 0;
  const add = (group, mesh, ms, tints, figure, dynamic) => { const ib = gl.createBuffer(), data = new Float32Array(ms.length * 20); ms.forEach((m, i) => { data.set(m, i * 20); data.set(tints[i], i * 20 + 16); }); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, data, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    for (const p of j.meshes[mesh].primitives) { const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      ['POSITION', 'NORMAL', 'COLOR_0', 'TEXCOORD_0'].forEach((k, i) => { if (p.attributes[k] == null) { gl.vertexAttrib4f(i, ...(i === 3 ? [0, 0, 0, 0] : [1, 1, 1, 1])); return; } const a = j.accessors[p.attributes[k]], v = j.bufferViews[a.bufferView]; gl.bindBuffer(gl.ARRAY_BUFFER, vb[a.bufferView]); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, +a.type[3], a.componentType, true, v.byteStride, a.byteOffset); });
      gl.bindBuffer(gl.ARRAY_BUFFER, ib); for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 80, i * 16); gl.vertexAttribDivisor(4 + i, 1); }
      const ix = j.accessors[p.indices]; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, vb[ix.bufferView]); const mt = j.materials[p.material], pb = mt.pbrMetallicRoughness, tx = mt.emissiveTexture, x = mt.extras || {};
      draws.push({ vao, ib, data, n: ix.count, type: ix.componentType, inst: ms.length, group, figure, name: j.meshes[mesh].name, base: pb.baseColorFactor.slice(0, 3), rough: pb.roughnessFactor, two: !!mt.doubleSided, pic: tx ? pics[j.textures[tx.index].extensions.EXT_texture_webp.source] : null, gain: tx ? mt.extensions.KHR_materials_emissive_strength.emissiveStrength : 1, vein: x.vein || 0, plant: !!x.plant, twist: x.twist || 0, grain: mt.name === 'FLOOR' ? .5 : mt.name === 'POST' ? 1 : 0, plain: /^(KERB|SHELL)/.test(mt.name) ? 1 : 0 }); triangles += ix.count / 3 * ms.length; } };
  let k = 0;
  for (const root of j.scenes[0].nodes) { const g = j.nodes[root], by = new Map();
    for (const c of g.children) { const n = j.nodes[c]; if (n.extras?.motion) { const [cx, cy, cz, s] = n.extras.frame, m = n.matrix, M = m.map((v, i) => (i < 12 ? v / s : v)); for (let i = 0; i < 3; i++) M[12 + i] -= M[i] * cx + M[4 + i] * cy + M[8 + i] * cz;
      const mo = n.extras.motion, f = { ...performer(n.name, mo, ++k, beat), M, frame: n.extras.frame, mo, eyes: n.extras.eyes, lid: 0, pos: M.slice(12, 15), size: s * Math.hypot(M[0], M[1], M[2]), drawn: { turn: 9, tail: 9, breath: 9, lid: 9 } }; f.colour = n.extras.lid; const e = f.eyes, mid = [0, 1, 2].map((i) => e.reduce((a, q) => a + q.loc[i], 0) / e.length); f.mid = mid; f.centre = [0, 1, 2].map((i) => M[i] * cx + M[4 + i] * cy + M[8 + i] * cz + M[12 + i]); figures.push(f); add(g.name, n.mesh, [M], [[1, 1, 1, .5]], f); continue; }
      if (!by.has(n.mesh)) by.set(n.mesh, []); by.get(n.mesh).push(n.matrix); }
    for (const [mesh, ms] of by) add(g.name, mesh, ms, ms.map((_, i) => [1, 1, 1, (i * .618034 + mesh * .37) % 1]), null); }
  const lids = figures.filter((f) => f.blinks).flatMap((f) => f.eyes.map((e) => ({ f, e }))); add('LIDS', sx.eyelid, lids.map((l) => l.f.M), lids.map((l) => [...l.f.colour, .5]), null, true); const lidDraw = draws[draws.length - 1]; gl.bindVertexArray(null);

  // an eyelid is a dome that rests inside the eye, slides over it and turns with the head
  const toY = (v) => [v[0], v[2], -v[1]];
  const place = () => { lids.forEach(({ f, e }, i) => { const b = f.lid, a = b < .5 ? b * 2 : b * 2 - 1, tilt = (b < .5 ? 100 - 52 * a : 48 - 44 * a) * Math.PI / 180, r = e.r * (b < .5 ? .55 + .52 * a : 1.07), d = norm(e.look), up = norm([-d[0] * d[2], -d[1] * d[2], 1 - d[2] * d[2]]), side = cross(d, up), z = [0, 1, 2].map((q) => d[q] * Math.cos(tilt) + up[q] * Math.sin(tilt)), y = cross(z, side);
      const s = Math.sin(f.turn), c = Math.cos(f.turn), pv = f.mo.bird ? [f.mid[0], f.mid[1] + .035] : f.mo.turn[3], w = f.mo.bird ? 1 : step(0, 1, dot(sub(e.loc, f.mo.turn[0]), f.mo.turn[1]) / f.mo.turn[2] / Math.hypot(...f.mo.turn[1])), sw = Math.sin(f.turn * w), cw = Math.cos(f.turn * w), rot = (v) => [v[0] * cw - v[1] * sw, v[0] * sw + v[1] * cw, v[2]], q = rot([e.loc[0] - pv[0], e.loc[1] - pv[1], e.loc[2]]), at = [q[0] + pv[0], q[1] + pv[1], q[2]];
      // the dome is stored with its pole along Blender's +Z, that is +Y here
      const cols = [side, z, y.map((v) => -v)].map((v) => toY(rot(v)).map((x) => x * r)), K = sx.eyelidAt, o = toY(at).map((v, n) => v + cols[0][n] * K[0] + cols[1][n] * K[1] + cols[2][n] * K[2]); cols.forEach((c, n) => { cols[n] = c.map((v) => v * K[3]); }); lidDraw.data.set(mul(f.M, [...cols[0], 0, ...cols[1], 0, ...cols[2], 0, ...o, 1]), i * 20); });
    gl.bindBuffer(gl.ARRAY_BUFFER, lidDraw.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, lidDraw.data); };

  home = { shift: 0, clear: 0, ...home }; const cam = { ...home, target: [...home.target] }; let anim = null, vp = null, raf = 0, timer = 0, dead = false, frames = 0, dirty = true, clock = 0, last = 0, drewAt = 0;
  const lim = { minDist: 1.1, maxDist: home.dist * 1.3, minPitch: 1, maxPitch: 80, ...limits }, calm = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !calm.matches, onScreen = true, active = performance.now(), quality = 1, slow = 0, state = '';
  const fix = () => { cam.pitch = clamp(cam.pitch, lim.minPitch, lim.maxPitch); cam.dist = clamp(cam.dist, lim.minDist, lim.maxDist); };
  const eyeOf = () => { const y = cam.yaw * Math.PI / 180, p = cam.pitch * Math.PI / 180; return [cam.target[0] + cam.dist * Math.cos(p) * Math.sin(y), Math.max(.25, cam.target[1] + cam.dist * Math.sin(p)), cam.target[2] + cam.dist * Math.cos(p) * Math.cos(y)]; };
  const status = () => (!onScreen ? 'off-screen' : document.hidden ? 'hidden' : !playing ? 'paused' : performance.now() - active > idleAfter * 1000 ? 'idle' : 'moving');
  const tell = () => { const s = status(); if (s !== state) { state = s; onState(s); } return s; };
  const ask = (d) => { if (d) dirty = true; if (dead || raf || !onScreen || document.hidden) return; clearTimeout(timer); timer = 0; raf = requestAnimationFrame(tick); };
  const wake = () => { const was = status(); active = performance.now(); if (was === 'idle' && onScreen && !document.hidden) { last = 0; } tell(); ask(); };

  /** true when a figure in view has moved by about a third of a pixel since it was last drawn */
  function moved(eye) { const px = canvas.height / (2 * Math.tan(fovNow() * Math.PI / 360)); return figures.some((f) => { const d = Math.max(Math.hypot(...sub(f.centre, eye)), .3), c = f.centre, w = vp ? vp[3] * c[0] + vp[7] * c[1] + vp[11] * c[2] + vp[15] : 1; if (vp) { const x = vp[0] * c[0] + vp[4] * c[1] + vp[8] * c[2] + vp[12], y = vp[1] * c[0] + vp[5] * c[1] + vp[9] * c[2] + vp[13], m = w + f.size * 6; if (w < -f.size || Math.abs(x) > m || Math.abs(y) > m) return false; }
      const D = f.drawn, reach = f.mo.bird ? .12 : f.name === 'COBRA' ? .25 : .55, k = px / d * f.size / (f.frame[3] || 1); return k * Math.max(Math.abs(f.turn - D.turn) * reach, Math.abs(f.tail - D.tail) * (f.mo.tail?.[4] || 0), Math.abs(f.breath - D.breath) * (f.mo.breathe?.[3] || 0) * .3, Math.abs(f.lid - D.lid) * f.eyes[0].r * 2) > .34; }); }
  const fovNow = () => { const asp = canvas.clientWidth / Math.max(1, canvas.clientHeight), f = cam.fov || 26; return asp > 1.6 ? f : clamp(2 * Math.atan(Math.tan(f * Math.PI / 360) * 1.6 / asp) * 180 / Math.PI, f, 62); };      // narrow screens keep the whole width in view

  function tick(now) {
    raf = 0; if (dead || gl.isContextLost()) return; const s = tell(), live = s === 'moving', gap = last ? now - last : 0;
    if (live) { clock += Math.min(gap, 100) / 1000; for (const f of figures) f.tick(clock); } last = live || anim ? now : 0;
    if (gap && gap < 400) { slow = slow * .9 + gap * .1; if (slow > 42 && quality > .55 && frames > 20) { quality *= .82; slow = 20; dirty = true; } }
    if (anim) { const t = clamp((now - anim.t0) / anim.ms, 0, 1), e = 1 - (1 - t) ** 4; for (const q of ['yaw', 'pitch', 'dist', 'shift', 'clear', 'fov']) cam[q] = anim.from[q] + (anim.to[q] - anim.from[q]) * e; cam.target = anim.from.target.map((v, i) => v + (anim.to.target[i] - v) * e); if (t >= 1) anim = null; dirty = true; }
    const eye = eyeOf(); if (dirty || (live && now - drewAt > 30 && moved(eye))) { dirty = false; drewAt = now; render(eye); }
    if (anim || live) { if (anim || moved(eye) || now - drewAt < 60) ask(); else { timer = setTimeout(() => { timer = 0; ask(); }, 70); } }
  }

  function render(eye) {
    const dpr = Math.min(devicePixelRatio || 1, 2) * quality, w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr); if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    place(); vp = mul(persp(fovNow() * Math.PI / 180, w / h, .08, 70), look(eye, cam.target)); for (let c = 0; c < 16; c += 4) vp[c] += cam.shift * vp[c + 3];      // shift: moves the picture sideways without turning it, to leave room for a note
    gl.viewport(0, 0, w, h); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(main.p); gl.uniformMatrix4fv(u.vp, false, vp); gl.uniform3fv(u.eye, eye); gl.uniform3fv(u.aim, cam.target); gl.uniform3fv(u.lo, LV.min); gl.uniform3fv(u.hi, LV.max); gl.uniform1f(u.lgain, LV.gain);
    ['pic', 'L0', 'L1', 'lut'].forEach((q, i) => gl.uniform1i(u[q], i)); [l0, l1, lut].forEach((t, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_3D, t); }); gl.activeTexture(gl.TEXTURE0);
    const back = step(4.25, 3.35, -eye[2]), right = step(4.75, 3.85, eye[0]);            // a wall clears once the camera goes behind it
    for (const d of draws) { const fade = d.group === 'WALL_BACK' ? back : d.group === 'WALL_RIGHT' ? right : 1; if (fade <= .004) continue; d.two ? gl.disable(gl.CULL_FACE) : gl.enable(gl.CULL_FACE); gl.uniform1f(u.fade, fade); gl.uniform1f(u.clear, d.plant ? cam.clear : 0);
      gl.uniform3fv(u.base, d.base); gl.uniform1f(u.rough, d.rough); gl.uniform1f(u.gain, d.gain); gl.uniform1f(u.baked, d.pic ? 1 : 0); gl.uniform1f(u.vein, d.vein); gl.uniform1f(u.twist, d.twist); gl.uniform1f(u.grain, d.grain); gl.uniform1f(u.plain, d.plain); if (d.pic) gl.bindTexture(gl.TEXTURE_2D, d.pic); const f = d.figure; gl.uniform1f(u.fig, f ? 1 : 0);
      if (f) { const m = f.mo; gl.uniform4fv(u.frame, f.frame); gl.uniform3f(u.now, f.turn, f.tail, f.breath); gl.uniform4f(u.br, ...(m.breathe || [0, 0, 0, 0])); if (m.tail) { gl.uniform4f(u.tail, m.tail[0], m.tail[1], m.tail[2], m.tail[4]); gl.uniform4f(u.tailAt, m.tail[3], 0, 0, 0); } else gl.uniform4f(u.tail, 0, 0, 1, 0);
        if (m.bird) gl.uniform4f(u.bird, f.mid[0], f.mid[1] + .035, f.mid[2] - .085, /BIRD_D/.test(f.name) ? 2 : 1); else { const [p0, dir, len, pv] = m.turn, l = Math.hypot(...dir); gl.uniform4f(u.bird, 0, 0, 0, 0); gl.uniform4f(u.t0, ...p0, len); gl.uniform4f(u.t1, dir[0] / l, dir[1] / l, dir[2] / l, 0); gl.uniform4f(u.t2, pv[0], pv[1], ...(m.floor || [0, 0])); } }
      gl.bindVertexArray(d.vao); gl.vertexAttrib4f(2, 1, 1, 1, 1); gl.vertexAttrib4f(3, 0, 0, 0, 0); gl.drawElementsInstanced(gl.TRIANGLES, d.n, d.type, 0, d.inst); }
    gl.bindVertexArray(null); for (const f of figures) Object.assign(f.drawn, { turn: f.turn, tail: f.tail, breath: f.breath, lid: f.lid }); frames++; onFrame(api);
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
  const io = new IntersectionObserver(([e]) => { const v = e.intersectionRatio >= .2; if (v === onScreen) return; onScreen = v; if (v) { last = 0; wake(); ask(1); } else { cancelAnimationFrame(raf); raf = 0; clearTimeout(timer); timer = 0; last = 0; tell(); } }, { threshold: [0, .1, .2, .3, .5] }); io.observe(canvas);

  const goal = () => (anim ? anim.to : cam);
  const api = {
    go(to, ms = 1100) { wake(); const from = { fov: 26, ...cam, target: [...cam.target] }, t = { ...from, shift: 0, clear: 0, fov: 26, ...to }; t.yaw = from.yaw + ((((t.yaw - from.yaw) % 360) + 540) % 360) - 180; if (calm.matches || !ms) { Object.assign(cam, t); anim = null; } else anim = { from, to: t, t0: performance.now(), ms }; ask(1); },
    zoom(f) { const g = goal(); api.go({ ...g, dist: clamp(g.dist * f, lim.minDist, lim.maxDist) }, 260); },
    turn(dy, dp) { const g = goal(); api.go({ ...g, yaw: g.yaw + dy, pitch: clamp(g.pitch + dp, lim.minPitch, lim.maxPitch) }, 260); },
    play(v) { playing = v; last = 0; wake(); }, get playing() { return playing; }, get state() { return status(); },
    redraw() { ask(1); }, pose(fn) { figures.forEach(fn); dirty = true; ask(); },
    project(p) { if (!vp) return null; const c = [0, 1, 3].map((r) => vp[r] * p[0] + vp[4 + r] * p[1] + vp[8 + r] * p[2] + vp[12 + r]); return c[2] <= 0 ? null : [(c[0] / c[2] * .5 + .5) * canvas.clientWidth, (.5 - c[1] / c[2] * .5) * canvas.clientHeight]; },
    get stats() { return { triangles, draws: draws.length, frames, clock, quality, state: status(), bytes, cam: { ...cam }, turns: Object.fromEntries(figures.map((f) => [f.name, +(f.turn * 57.296).toFixed(2)])), starts: figures.map((f) => [/^BIRD/.test(f.name), f.starts || 0]), error: gl.getError() }; },
    destroy() { dead = true; cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); io.disconnect(); on.forEach(([n, f]) => canvas.removeEventListener(n, f)); page.forEach(([n, f]) => document.removeEventListener(n, f)); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
  if (!playing) for (const f of figures) f.tick(0);
  tell(); ask(1); return api;
}
