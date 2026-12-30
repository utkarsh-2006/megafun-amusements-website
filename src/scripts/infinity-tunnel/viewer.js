/**
 * The Infinity Tunnel in the browser: the whole installation from outside, and the view from one fixed spot on the walkway.
 * Shapes and matt light come from one small file. The coloured marks are drawn here, on the wall that turns; the walkway, the handrails,
 * the doorways and the curtains never turn. The pattern that closes each end around the doorway turns with the wall, as one surface. Nothing is drawn while the figure is off the screen, or while nothing moves.
 */
import { fetchFile } from '../viewer3d/detail.js';
import { FIT, HOME, INSIDE, LIMITS, PACE } from './views.js';

const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const look = (e, t) => { const z = norm(sub(e, t)), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); };
const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), RAD = Math.PI / 180, TAU = Math.PI * 2;

/** Marks round the tube, and rings of marks along it. */
const ROUND = 64, RINGS = 58;

/** One place decides every mark, so the near drawing, the far picture and the end walls always agree.
 * A cell holds one mark (short rounded bar or small blue burst); a wider net of cells holds the five-point stars. */
const PATTERN = `
const vec2 GRID = vec2(${ROUND}., ${RINGS}.); const vec2 CELL = vec2(${(TAU * 1.74 / ROUND).toFixed(5)}, ${(6 / RINGS).toFixed(5)});
float hash(vec3 p){ uvec3 v = uvec3(ivec3(p) + 4096) * uvec3(1597334673u, 3812015801u, 2798796415u); uint n = (v.x ^ v.y ^ v.z) * 1597334673u; n ^= n >> 15; n *= 2246822519u; n ^= n >> 13; return float(n >> 8) / 16777216.; }
vec3 ink(float h){ return h < .29 ? vec3(.015, .60, .16) : h < .55 ? vec3(.95, .145, .012) : h < .73 ? vec3(.80, .022, .13) : h < .90 ? vec3(.86, .43, .075) : vec3(.05, .085, .95); }
float star(vec2 p, float r){ float a = atan(p.x, p.y), k = 6.2831853 / 5.; a = abs(mod(a + k * .5, k) - k * .5); vec2 q = length(p) * vec2(sin(a), cos(a)), A = vec2(0., r), B = r * .40 * vec2(sin(k * .5), cos(k * .5)), e = B - A, d = q - A; float s = clamp(dot(d, e) / dot(e, e), 0., 1.); return length(d - e * s) * sign(d.x * -e.y + d.y * e.x); }
/** colour and how much of it. g: place in cells (x round, y along); size: metres of one cell; px: metres seen by one screen dot; seed: which surface */
vec4 marks(vec2 g, vec2 size, float px, float seed){
  float ring = floor(g.y); g.x += mod(ring, 2.) * .5; vec2 c = vec2(mod(floor(g.x), GRID.x), ring), f = fract(g) - .5; float h = hash(vec3(c, seed)), h2 = hash(vec3(c, seed + 1.)), h3 = hash(vec3(c, seed + 2.)); float s = size.x / CELL.x;
  vec2 p = (f - (vec2(h2, h3) - .5) * vec2(.46, .34)) * size / s; vec3 col = ink(h) * (.62 + .5 * hash(vec3(c, seed + 7.))); float d;
  if (h < .90) { p.x = abs(p.x); d = length(vec2(max(p.x - .0135, 0.), p.y)) - .0175; } else d = length(p) - .024 * (.70 + .30 * cos(6. * atan(p.y, p.x) + h2 * 6.));
  d *= s; vec4 o = vec4(col, h < .90 ? smoothstep(.5, -.5, d / px) : .85 * smoothstep(max(px, .007 * s), -max(px, .007 * s), d)); vec2 w = smoothstep(.5, .36, abs(f)); o.a += (1. - o.a) * .13 * exp(-max(d, 0.) / (.009 * s)) * w.x * w.y;
  vec2 G = vec2(g.x - mod(ring, 2.) * .5, g.y) / vec2(8., 7.); vec2 C = floor(G); C.x = mod(C.x, GRID.x / 8.); float q = hash(vec3(C, seed + 3.));
  if (q < .74) { vec2 t = (fract(G) - .5 - (vec2(hash(vec3(C, seed + 4.)), hash(vec3(C, seed + 5.))) - .5) * vec2(.62, .60)) * vec2(8., 7.) * size / s; float b = q * 40.; t = mat2(cos(b), -sin(b), sin(b), cos(b)) * t; d = star(t, .070) * s; float a = smoothstep(.5, -.5, d / px); a += (1. - a) * .14 * exp(-max(d, 0.) / (.016 * s)) * smoothstep(.09, .03, d / s); vec3 sc = vec3(.10, .125, .98); o = vec4(mix(o.rgb * o.a, sc, a), max(o.a, a)); } else o.rgb *= o.a;
  return o; }`;

/** paints the unrolled wall once, for everything seen from far away */
const PAINT_VS = '#version 300 es\nout vec2 T; void main(){ vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1); T = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }';
const PAINT_FS = `#version 300 es
precision highp float; precision highp int; in vec2 T; out vec4 o; uniform vec2 grid; ${PATTERN}
void main(){ vec4 m = marks(T * GRID, CELL, .0028, 0.); o = vec4(pow(m.rgb, vec3(1. / 2.2)), 1.); }`;

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in uint k; layout(location=3) in vec2 l;
uniform mat4 vp; uniform float scale, turn, axis, spin; out vec3 W, N, Q; out vec2 E; flat out uint K;
void main(){ vec3 w = p * scale, m = n; Q = w; if (spin > .5) { float c = cos(turn), s = sin(turn); mat2 r = mat2(c, s, -s, c); w.xy = r * w.xy; m.xy = r * m.xy; w.y += axis; } W = w; N = m; K = k; E = l * l; gl_Position = vp * vec4(w, 1.); }`;

const COMMON = `
uniform vec3 eye; uniform float turn, axis, R, LEN, walk, time; uniform vec2 door; uniform sampler2D wall, light;
const float PI = 3.14159265; float noise(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec3 shown(vec3 c){ c = max(c, 0.); c = 1. - exp(-c * 1.35); return pow(c, vec3(1. / 2.2)); }
float line(float x, float w, float px){ return 1. - smoothstep(w - px * .5, w + px * .5 + 1e-5, abs(x)); }`;

/** outside: studio light on the paper-coloured floor */
const OUT_FS = `#version 300 es
precision highp float; precision highp int; in vec3 W, N, Q; in vec2 E; flat in uint K; out vec4 o; ${COMMON}
uniform vec3 paper; uniform float gain, shellGain, floorSize; uniform float hoops[7]; uniform sampler2D ground;
vec3 studio(vec3 r, float rough){ float w = .06 + rough; vec3 c = vec3(.34 + .3 * smoothstep(-.3, .9, r.y));
  c += 3.2 * smoothstep(w, 0., 1. - dot(r, normalize(vec3(-.62, .62, .58)))); c += 1.5 * smoothstep(w * 1.4, 0., 1. - dot(r, normalize(vec3(.75, .4, .55)))); c += 2.2 * smoothstep(w * 1.2, 0., 1. - dot(r, normalize(vec3(.45, .6, -.72)))); return c * mix(.5, 1., smoothstep(-.45, .25, r.y)); }
void main(){ float dn = noise(gl_FragCoord.xy); vec3 v = normalize(eye - W), n = normalize(N); if (dot(n, v) < 0.) n = -n;
  if (K == 99u) { float d = length(W.xz * vec2(1., .92)), s = texture(ground, vec2(W.x, -W.z) / floorSize + .5).r; s *= s; s = min(s, 1.); s = mix(s, 1., smoothstep(5.2, 7.6, d)); o = vec4(paper * pow(max(s, 0.), .4545) + (dn - .5) / 255., 1.); return; }
  float nv = clamp(dot(n, v), .02, 1.), rough = .5, f0 = .03; vec3 c, L = vec3(E.x * gain); vec3 a = vec3(0.); float cloth = 0.;
  float fx = length(fwidth(Q)) + 1e-5;
  if (K == 0u) { a = vec3(.265, .0155, .0145); float x = abs(Q.x); a *= 1. - .22 * line(x - 1.32, .003, fx) ; a *= .94 + .06 * sin(Q.x * 900.) * sin(Q.y * 900.) * smoothstep(.004, .0008, fx) + .05 * sin(Q.x * 2.3 + sin(Q.y * 1.7) * 1.4); cloth = 1.; }
  else if (K == 1u) { L = pow(L, vec3(1.35)); a = vec3(.33, .018, .017) * (.97 + .03 * sin(Q.x * 1100.) * smoothstep(.004, .0008, fx)); cloth = 1.; }
  else if (K == 2u) { a = vec3(.36, .37, .41); rough = .3; f0 = .06; }
  else if (K == 3u) { a = vec3(.19, .195, .215); rough = .24; f0 = .22;        // raised diamond pattern, as on the step in the footage
    if (abs(n.y) > .7) { vec2 q = Q.xz * 26.; q = vec2(q.x + q.y, q.x - q.y) * .5; vec2 g = abs(fract(q) - .5); float m = smoothstep(.40, .46, max(g.x, g.y)), k = smoothstep(.028, .006, fx); a *= mix(1., mix(1.12, .62, m), k); n = normalize(n + k * .10 * vec3(fract(q.x) - .5, 0., fract(q.y) - .5)); } }
  else if (K == 5u) { a = vec3(.026, .026, .031); cloth = 2.; }
  else if (K == 7u || K == 8u) { float u = atan(W.y - axis, W.x) / (2. * PI); L = vec3(texture(light, vec2(u + .5 / 128., (.5 - W.z / LEN) * 48. / 49. + .5 / 49.)).r); L = L * L * shellGain;
    if (K == 7u) { a = vec3(.024, .025, .033); rough = .4; f0 = .032; float d = 9.; for (int i = 0; i < 7; i++) d = min(d, abs(Q.z - hoops[i])); float s = abs(fract(atan(Q.y, Q.x) / (2. * PI) * 12.) - .5) , e = s * 2. * PI * R / 12.; a *= 1. - .45 * exp(-max(d - .03, 0.) / .022) - .32 * exp(-max(e - .01, 0.) / .016);
      a *= .93 + .14 * fract(sin(mod(floor(atan(Q.y, Q.x) / (2. * PI) * 12. + .5), 12.) * 12.9 + 3.) * 43758.5); }
    else { a = vec3(.17, .175, .20); rough = .3; f0 = .07; vec3 rd = normalize(vec3(W.x, W.y - axis, 0.)); L *= .55 + .45 * clamp(dot(n, rd), 0., 1.); } }
  c = a * L; vec3 r = reflect(-v, n); float F = f0 + (1. - f0) * pow(1. - nv, 5.) * (1. - rough) * .7; float vis = clamp(dot(L, vec3(.4)) * 1.1, 0., 1.);
  if (cloth > .5) c += a * L * .55 * step(cloth, 1.5) * pow(1. - nv, 2.5); else c += studio(r, rough) * F * vis * (K == 3u ? .75 : 1.);
  o = vec4(shown(c) + (dn - .5) / 255., 1.); }`;

/** inside: dark surfaces, lit by the marks themselves and a low blue-violet light */
const IN_FS = `#version 300 es
precision highp float; precision highp int; in vec3 W, N, Q; in vec2 E; flat in uint K; out vec4 o; ${COMMON} ${PATTERN}
uniform vec3 markLight, blueLight; uniform float blueGain; uniform float hoops[7];
/** the turning wall as seen at a place on it; blur chooses a softer picture for reflections */
vec3 far(vec2 g, float lod){ vec3 c = textureLod(wall, g / GRID, lod).rgb; return pow(c, vec3(2.2)); }
/** the one rotation of the patterned interior: the angle of a place, measured on the turning tube. The lining, both ends and the reflections all use it */
float round_(vec2 p){ return atan(p.y - axis, p.x) - turn; }
vec2 place(vec3 p){ return vec2(round_(p.xy), .5 - p.z / LEN) * vec2(GRID.x / (2. * PI), GRID.y); }
vec3 glint(vec3 p, vec3 r, float lod){ vec2 a = r.xy, b = p.xy - vec2(0., axis); float A = dot(a, a) + 1e-5, B = dot(a, b), C = dot(b, b) - R * R, t = (-B + sqrt(max(B * B - A * C, 0.))) / A; vec3 h = p + r * t; float in_ = smoothstep(LEN * .5 + .5, LEN * .5 - .1, abs(h.z)); return far(place(h), lod) * in_; }
void main(){ float dn = noise(gl_FragCoord.xy); vec3 v = normalize(eye - W), n = normalize(N); if (dot(n, v) < 0.) n = -n; float nv = clamp(dot(n, v), .02, 1.); vec3 c = vec3(0.); float fx = length(fwidth(W)) + 1e-5;
  vec3 L = E.x * markLight + E.y * blueLight;
  if (K == 20u) {                                                          // the lining
    vec2 g = place(W); vec2 dx = dFdx(W.xy), dy = dFdy(W.xy); vec2 rd = normalize(W.xy - vec2(0., axis)), tg = vec2(-rd.y, rd.x); vec2 fu = vec2(dot(tg, dx), dot(tg, dy)), fv = vec2(dFdx(W.z), dFdy(W.z)); float across = length(fu), along = length(fv), px = max(across, along);
    vec4 m = marks(g, CELL, clamp(px, .0004, .03), 0.); vec2 ddx = vec2(fu.x / (2. * PI * R), -fv.x / LEN), ddy = vec2(fu.y / (2. * PI * R), -fv.y / LEN); vec3 fr = pow(textureGrad(wall, g / GRID, ddx, ddy).rgb, vec3(2.2)); c = mix(m.rgb, fr, smoothstep(.0035, .008, px));
    float dist = length(eye - W); c *= mix(1.25, .80, smoothstep(1., 7., dist)); c *= step(abs(W.z), LEN * .5);
    float b = texture(light, vec2((g.x / GRID.x + turn / (2. * PI)) + .5 / 128., (.5 - W.z / LEN) * 48. / 49. + .5 / 49.)).r; b *= b;
    float d = 9.; for (int i = 0; i < 7; i++) d = min(d, abs(W.z - hoops[i])); float a = round_(W.xy); float fold = .5 + .5 * sin(W.z * 9. + 2.2 * sin(a * 5.) + 1.3 * sin(a * 11. + W.z * 3.)); fold = pow(fold, 3.);
    vec3 cloth = vec3(.030, .030, .038) * (.72 + .38 * fold) * (1. - .55 * line(d, .012, max(px, .004)) + .5 * line(d - .022, .006, max(px, .004)));
    c += cloth * (blueLight * b * blueGain + markLight * .30); o = vec4(shown(c) + (dn - .5) / 255., 1.); return; }
  if (K == 5u) {                                                           // the ends: the pattern closes in rings toward the doorway and turns with the lining; only the doorway in front of it stands still
    vec2 q = vec2(W.x, W.y - axis); float rr = length(q), s = rr / R; float ring = log(max(s, .02)) / log(.925); vec2 size = vec2(2. * PI * rr / GRID.x, rr * .078); vec2 g = vec2(round_(W.xy) / (2. * PI) * GRID.x, ring + (W.z > 0. ? 200. : 0.)); vec2 e = abs(vec2(W.x, W.y - walk - door.y * .5)) - vec2(door.x, door.y) * .5; float clear_ = smoothstep(.016, .022, max(e.x, e.y));
    float cell = size.y / max(fx, 1e-5); vec4 m = marks(g, size, fx * .8, 20.); c = m.rgb * .62 * smoothstep(1.6, 3.6, cell) + vec3(.035, .03, .045) * smoothstep(3.6, 1.6, cell); c *= clear_ * smoothstep(.998, .985, s) * smoothstep(.16, .24, s) * mix(1., .72, smoothstep(2., 6., length(eye - W)));
    c += vec3(.008, .008, .012) * L * (.5 + .5 * s) + vec3(.0016, .0012, .0032); o = vec4(shown(c) + (dn - .5) / 255., 1.); return; }
  vec3 a = vec3(.05); float gloss = 0., lod = 5.;
  if (K == 4u) { a = vec3(.060, .058, .068); gloss = .13; lod = 6.2; vec2 q = W.xz * 21.; vec2 i = floor(q); float od = mod(i.x + i.y, 2.); vec2 f = fract(q) - .5; vec2 t = od > .5 ? f : f.yx; t = mat2(.7071, -.7071, .7071, .7071) * t; float bar = smoothstep(.10, .05, length(vec2(t.x, max(abs(t.y) - .26, 0.)))) * smoothstep(.03, .006, fx); a *= .8 + 1.1 * bar; gloss *= .6 + 1.6 * bar; n = normalize(n + bar * .12 * vec3(t.x, 0., t.y) * 6.); }
  else if (K == 9u) { a = vec3(.115, .115, .135); gloss = .8; lod = 6.6; }
  else if (K == 10u) { a = vec3(.13, .13, .15); gloss = .32; lod = 6.6; }
  else if (K == 6u) { a = vec3(.24, .225, .27); }
  else if (K == 1u) { a = vec3(.22, .009, .011); }
  else if (K == 0u) { a = vec3(.13, .006, .007); }
  c = a * L; if (K == 1u) c += a * L * .5 * pow(1. - nv, 2.);
  if (gloss > 0.) { vec3 r = reflect(-v, n); float F = .10 + .90 * pow(1. - nv, 4.); vec3 e = glint(W, r, lod) * 2.1 + blueLight * .055 * smoothstep(.2, -.8, r.y) + markLight * .012; c += e * F * gloss * clamp(.25 + E.x * 1.2, 0., 1.); }
  o = vec4(shown(c) + (dn - .5) / 255., 1.); }`;

const VEIL_FS = '#version 300 es\nprecision highp float; in vec2 T; out vec4 o; uniform float veil; void main(){ o = vec4(.008, .006, .016, veil); }';

async function read(url, how) {
  const raw = await fetchFile(url, how); const buf = raw[0] === 31 && raw[1] === 139 ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : raw.slice().buffer;
  const dv = new DataView(buf); if (dv.getUint32(0, false) !== 0x4954554e) throw new Error('Not a tunnel model'); const n = dv.getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))); return { head, buf, at: 8 + n, bytes: raw.length };
}

export async function createViewer(canvas, { url, inside = false, playing = true, signal, fresh, onLost = () => {} }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' }); if (!gl) throw new Error('WebGL 2 is not available');
  const { head, buf, at, bytes } = await read(url, { signal, cache: fresh ? 'reload' : 'default' }); if (signal?.aborted) throw new Error('Closed while loading');
  const small = Math.min(screen.width, screen.height) < 700, made = [];
  const program = (vs, fs) => { const p = gl.createProgram(); made.push(() => gl.deleteProgram(p)); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); gl.deleteShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u }; };
  const OUT = program(VS, OUT_FS), IN = program(VS, IN_FS), PAINT = program(PAINT_VS, PAINT_FS), VEIL = program(PAINT_VS, VEIL_FS);
  const texture = (make, list) => { const t = gl.createTexture(); made.push(() => gl.deleteTexture(t)); gl.bindTexture(gl.TEXTURE_2D, t); make(); for (const [k, v] of list) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const maps = Object.fromEntries(head.maps.map((m) => [m.name, texture(() => { gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, m.w, m.h, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(buf, at + m.at, m.w * m.h)); }, [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, m.name === 'floor' ? gl.CLAMP_TO_EDGE : gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])]));
  // the unrolled wall, painted once by the graphics chip
  const w = small ? 2048 : 4096, h = w / 2, levels = Math.log2(w) + 1, wall = texture(() => gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, w, h), [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]), fb = gl.createFramebuffer(), empty = gl.createVertexArray(); made.push(() => gl.deleteVertexArray(empty));
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, wall, 0); gl.viewport(0, 0, w, h); gl.useProgram(PAINT.p); gl.bindVertexArray(empty); gl.disable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.bindTexture(gl.TEXTURE_2D, wall); gl.generateMipmap(gl.TEXTURE_2D);
  const af = gl.getExtension('EXT_texture_filter_anisotropic'); if (af) gl.texParameteri(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(small ? 8 : 16, gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));

  let triangles = 0; const buffer = (target, data) => { const b = gl.createBuffer(); made.push(() => gl.deleteBuffer(b)); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); };
  /** undoes the packing: differences back to values */
  const undo = (o, n, bytes) => { const b = new Uint8Array(buf, at + o, n * bytes), r = new Int32Array(n); let v = 0; for (let i = 0; i < n; i++) { let z = b[i]; for (let k = 1; k < bytes; k++) z |= b[i + n * k] << (8 * k); v += z & 1 ? -(z + 1) / 2 : z / 2; r[i] = v; } return r; };
  const points = (o, n) => { const b = new ArrayBuffer(n * 12), d = new DataView(b); for (let i = 0; i < 3; i++) { const c = undo(o + n * 3 * i, n, 3); for (let k = 0; k < n; k++) d.setInt16(k * 12 + i * 2, c[k], true); } for (let i = 0; i < 6; i++) { const c = undo(o + n * 9 + n * 2 * i, n, 2); for (let k = 0; k < n; k++) d.setUint8(k * 12 + 6 + i, c[k]); } return new Uint8Array(b); };
  const shape = (v, i, n) => { const a = gl.createVertexArray(); made.push(() => gl.deleteVertexArray(a)); gl.bindVertexArray(a); buffer(gl.ARRAY_BUFFER, v); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.SHORT, true, 12, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 12, 6); gl.enableVertexAttribArray(2); gl.vertexAttribIPointer(2, 1, gl.UNSIGNED_BYTE, 12, 9); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.UNSIGNED_BYTE, true, 12, 10); buffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bindVertexArray(null); triangles += n / 3; return { a, n }; };
  const S = Object.fromEntries(head.parts.map((p) => [p.name, shape(points(p.v, p.nv), new Uint32Array(undo(p.i, p.ni, 3)), p.ni)]));
  const plain = (verts, kind, faces) => { const b = new ArrayBuffer(verts.length * 12), d = new DataView(b); verts.forEach(([p, n], i) => { p.forEach((c, k) => d.setInt16(i * 12 + k * 2, Math.round(c / head.scale * 32767), true)); n.forEach((c, k) => d.setInt8(i * 12 + 6 + k, Math.round(c * 127))); d.setUint8(i * 12 + 9, kind); }); return shape(new Uint8Array(b), new Uint32Array(faces), faces.length); };
  { const n = 160, v = [], f = []; for (let i = 0; i <= n; i++) for (const z of [head.L / 2 + 0.012, -head.L / 2 - 0.012]) { const a = i / n * TAU; v.push([[head.R * Math.cos(a), head.R * Math.sin(a) + head.axis, z], [-Math.cos(a), -Math.sin(a), 0]]); } for (let i = 0; i < n; i++) f.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); S.lining = plain(v, 20, f); }
  const ground = (() => { const a = gl.createVertexArray(); made.push(() => gl.deleteVertexArray(a)); gl.bindVertexArray(a); buffer(gl.ARRAY_BUFFER, new Float32Array([-60, 0, -60, -60, 0, 60, 60, 0, -60, 60, 0, 60])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); return a; })();

  const calm = matchMedia('(prefers-reduced-motion: reduce)'), out = { ...HOME, target: [...HOME.target] }, eyeIn = [0, head.walk + head.eye, head.eyeZ], gaze = { ...INSIDE };
  let mode = inside ? 'in' : 'out', veil = 0, turn = 0.12, speed = playing ? 1 : 0, wish = speed, anim = null, raf = 0, dead = false, seen = true, frames = 0, quality = 1, slow = 0, last = 0, settle = 0, first = true;
  const fix = () => { if (mode === 'in') { gaze.pitch = clamp(gaze.pitch, LIMITS.lookDown, LIMITS.lookUp); return; } out.pitch = clamp(out.pitch, LIMITS.minPitch, LIMITS.maxPitch); out.dist = clamp(out.dist, LIMITS.minDist, LIMITS.maxDist); };
  const moving = () => seen && (anim || speed > 0 || wish > 0);
  const ask = () => { if (!dead && !raf && seen) raf = requestAnimationFrame(tick); };
  function tick(now) {
    raf = 0; clearTimeout(settle); if (dead || gl.isContextLost()) return; const gap = last ? now - last : 0; last = now; const dt = Math.min(gap || 16, 60) / 1000;
    if (gap && gap < 400) { slow = slow * 0.92 + gap * 0.08; if (slow > 36 && quality > 0.5 && frames > 30) { quality *= 0.85; slow = 18; } }
    if (speed !== wish) speed = wish > speed ? Math.min(wish, speed + dt / 0.9) : Math.max(wish, speed - dt / 0.9); turn = (turn + speed * PACE * RAD * dt) % TAU;
    if (anim) anim(now);
    render(); if (moving()) ask(); else { last = 0; if (quality < 1) settle = setTimeout(() => { if (!dead && !raf) render(1); }, 180); }
  }
  const outFov = (asp) => (asp >= FIT ? out.fov : 2 * Math.atan(Math.tan(out.fov * RAD / 2) * FIT / asp) / RAD);
  const inFov = (asp) => clamp(2 * Math.atan(Math.tan(INSIDE.across * RAD / 2) / asp) / RAD, 52, 80);
  function render(q = quality) {
    const dpr = Math.min(devicePixelRatio || 1, small ? 1.75 : 2) * q, w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr); if (!w || !h) return; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); const asp = w / h, bind = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };
    const draw = (s, u, spin) => { gl.uniform1f(u.spin, spin); gl.uniform1f(u.scale, head.scale); gl.bindVertexArray(s.a); gl.drawElements(gl.TRIANGLES, s.n, gl.UNSIGNED_INT, 0); };
    const common = (u, eye, vp) => { gl.uniformMatrix4fv(u.vp, false, vp); gl.uniform3fv(u.eye, eye); gl.uniform1f(u.turn, turn); gl.uniform1f(u.axis, head.axis); gl.uniform1f(u.R, head.R); gl.uniform1f(u.LEN, head.L); gl.uniform1f(u.walk, head.walk); gl.uniform2fv(u.door, head.door); gl.uniform1fv(u.hoops, head.hoops); gl.uniform1i(u.wall, 0); gl.uniform1i(u.light, 1); gl.uniform1i(u.ground, 2); };
    if (mode === 'out') {
      const y = out.yaw * RAD, p = out.pitch * RAD, eye = [out.target[0] + out.dist * Math.cos(p) * Math.sin(y), Math.max(0.05, out.target[1] + out.dist * Math.sin(p)), out.target[2] + out.dist * Math.cos(p) * Math.cos(y)];
      gl.clearColor(236 / 255, 238 / 255, 241 / 255, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(OUT.p); const u = OUT.u; common(u, eye, mul(persp(outFov(asp) * RAD, asp, 0.25, 90), look(eye, out.target)));
      gl.uniform3f(u.paper, 236 / 255, 238 / 255, 241 / 255); gl.uniform1f(u.gain, head.gain.out * 0.86); gl.uniform1f(u.shellGain, head.gain.shell * 0.86); gl.uniform1f(u.floorSize, head.floor); bind(1, maps.shell); bind(2, maps.floor); draw(S.rot, u, 1); draw(S.out, u, 0);
      gl.uniform1f(u.spin, 0); gl.uniform1f(u.scale, 1); gl.vertexAttribI4ui(2, 99, 0, 0, 0); gl.vertexAttrib3f(1, 0, 1, 0); gl.bindVertexArray(ground); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } else {
      const y = gaze.yaw * RAD, p = gaze.pitch * RAD, at = [eyeIn[0] + Math.cos(p) * Math.sin(y), eyeIn[1] + Math.sin(p), eyeIn[2] - Math.cos(p) * Math.cos(y)];
      gl.clearColor(0.004, 0.003, 0.008, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(IN.p); const u = IN.u; common(u, eyeIn, mul(persp(inFov(asp) * RAD, asp, 0.05, 20), look(eyeIn, at)));
      gl.uniform3f(u.markLight, 0.265, 0.205, 0.275); gl.uniform3f(u.blueLight, 0.30, 0.16, 1.15); gl.uniform1f(u.blueGain, 1); bind(0, wall); bind(1, maps.lining); draw(S.in, u, 0); draw(S.lining, u, 0);
    }
    if (veil > 0) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.useProgram(VEIL.p); gl.uniform1f(VEIL.u.veil, veil); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.bindVertexArray(null); frames++;
  }

  const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
  let settleAnim = null, crossing = false;      // crossing: on the way in or out, which a drag or a key must not interrupt
  const stop = () => { anim = null; crossing = false; veil = 0; const s = settleAnim; settleAnim = null; s?.(false); };
  const play = (ms, step, across = false) => { stop(); if (calm.matches || !ms) { step(1); ask(); return Promise.resolve(true); } return new Promise((done) => { settleAnim = done; crossing = across; const t0 = performance.now(); anim = (now) => { const t = clamp((now - t0) / ms, 0, 1); step(t); if (t >= 1) { anim = null; settleAnim = null; crossing = false; done(true); } }; ask(); }); };
  const fly = (to, from = { ...out, target: [...out.target] }) => { const yaw = from.yaw + ((((to.yaw - from.yaw) % 360) + 540) % 360) - 180; return (k) => { out.yaw = from.yaw + (yaw - from.yaw) * k; out.pitch = from.pitch + (to.pitch - from.pitch) * k; out.dist = from.dist * (to.dist / from.dist) ** k; out.target = from.target.map((v, i) => v + (to.target[i] - v) * k); }; };

  // pointer: drag looks around inside, and turns the installation outside; two pointers zoom, outside only
  const pts = new Map(); let pinch = 0;
  const down = (e) => { if (e.button > 0 || crossing) return; pts.set(e.pointerId, [e.clientX, e.clientY]); try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } if (anim) stop(); pinch = 0; };
  const move = (e) => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (mode === 'in') { const k = inFov(canvas.clientWidth / canvas.clientHeight) / canvas.clientHeight * 1.15; gaze.yaw -= dx * k; gaze.pitch += dy * k; fix(); ask(); return; }
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) { out.dist *= pinch / d; fix(); ask(); } pinch = d; return; }
    out.yaw -= dx * 0.3; out.pitch += dy * 0.22; fix(); ask(); };
  const up = (e) => { pts.delete(e.pointerId); pinch = 0; };
  const wheel = (e) => { if (mode === 'in' || (!e.ctrlKey && !e.metaKey)) return; e.preventDefault(); if (crossing) return; if (anim) stop(); out.dist *= Math.exp(e.deltaY * 0.0022); fix(); ask(); };
  const keys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  const key = (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (crossing) { if (keys[e.key] || e.key === 'Home') e.preventDefault(); return; } if (keys[e.key]) api.turn(...keys[e.key]); else if (mode === 'out' && (e.key === '+' || e.key === '=')) api.zoom(0.82); else if (mode === 'out' && e.key === '-') api.zoom(1.22); else if (e.key === 'Home') api.home(); else return; e.preventDefault(); };
  const lost = (e) => { e.preventDefault(); if (dead) return; dead = true; onLost(); };
  const on = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['wheel', wheel, { passive: false }], ['keydown', key], ['webglcontextlost', lost]]; on.forEach((a) => canvas.addEventListener(...a));
  const ro = new ResizeObserver(() => { if (dead) return; if (!first) render(); else ask(); first = false; }), io = new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; last = 0; ask(); }); ro.observe(canvas); io.observe(canvas);

  const api = {
    /** Into the tunnel through the entrance curtain, or back out to the whole installation. Resolves false when a newer choice took over. */
    show(name, now = false) {
      const next = name === 'inside' ? 'in' : 'out'; if (next === mode && !anim) return Promise.resolve(true); if (now) { stop(); mode = next; ask(); return Promise.resolve(true); }
      if (next === 'in') { Object.assign(gaze, INSIDE); if (mode === 'in') return play(300, () => {}); const go = fly({ yaw: 0, pitch: 3, dist: 3.4, target: [0, head.walk + 1.35, head.L / 2] }); let inn = false; return play(1900, (t) => { if (t < 0.62) { go(ease(t / 0.62)); veil = clamp((t / 0.62 - 0.62) / 0.36, 0, 1); } else { if (!inn) { inn = true; mode = 'in'; } veil = clamp(1 - (t - 0.66) / 0.3, 0, 1); } if (t >= 1) { mode = 'in'; veil = 0; } }, true); }
      const start = { yaw: 0, pitch: 5, dist: 5.4, target: [0, head.walk + 1.1, head.L / 2] }, go = fly(HOME, start); let away = mode === 'out'; return play(1900, (t) => { if (t < 0.24) { if (!away) veil = clamp(t / 0.2, 0, 1); } else { mode = 'out'; away = true; go(ease((t - 0.24) / 0.76)); veil = clamp(1 - (t - 0.26) / 0.2, 0, 1); } if (t >= 1) { mode = 'out'; Object.assign(out, HOME, { target: [...HOME.target] }); veil = 0; } }, true);
    },
    home() { if (crossing) return; if (mode === 'in') { const f = { ...gaze }, y = f.yaw - Math.round((f.yaw - INSIDE.yaw) / 360) * 360; return play(700, (t) => { const k = ease(t); gaze.yaw = y + (INSIDE.yaw - y) * k; gaze.pitch = f.pitch + (INSIDE.pitch - f.pitch) * k; }); } const go = fly(HOME); return play(900, (t) => go(ease(t))); },
    zoom(f) { if (mode === 'in' || crossing) return; const go = fly({ ...out, dist: clamp(out.dist * f, LIMITS.minDist, LIMITS.maxDist) }); return play(260, (t) => go(1 - (1 - t) ** 4)); },
    turn(x, y) { if (mode === 'in') { const f = { ...gaze }; return play(240, (t) => { const k = 1 - (1 - t) ** 4; gaze.yaw = f.yaw + x * 14 * k; gaze.pitch = clamp(f.pitch + y * 9 * k, LIMITS.lookDown, LIMITS.lookUp); }); } const go = fly({ ...out, yaw: out.yaw - x * 12, pitch: clamp(out.pitch + y * 6, LIMITS.minPitch, LIMITS.maxPitch) }); return play(260, (t) => go(1 - (1 - t) ** 4)); },
    /** the wall eases to a stop, or back to its steady pace */
    spin(v) { wish = v ? 1 : 0; ask(); },
    /** for tests and still pictures */
    pose({ at, view, look: g, from }) { stop(); if (at !== undefined) turn = at; if (view) mode = view === 'inside' ? 'in' : 'out'; if (g) Object.assign(gaze, g); if (from) Object.assign(out, from); speed = wish = 0; render(1); },
    get stats() { return { mode, turn, speed, veil, eye: [...eyeIn], gaze: { ...gaze }, out: { ...out, target: [...out.target] }, triangles, frames, quality, bytes, slow, error: gl.getError() }; },
    draw() { if (!dead) render(); },
    destroy() { dead = true; stop(); clearTimeout(settle); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); on.forEach(([n, f]) => canvas.removeEventListener(n, f)); made.forEach((f) => f()); gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.width = canvas.height = 1; },
  };
  ask(); return api;
}
