/** What the illusion viewers share: reading a packed file, WebGL 2 programs, matrices, and the two people of equal height. */
import { fetchFile } from '../viewer3d/detail.js';

/** A packed file: a list of what is where, then the numbers. */
export async function read(url, how) {
  const raw = await fetchFile(url, how), b = raw[0] === 31 && raw[1] === 139 ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : raw; // a host may already have unpacked it
  const n = new DataView(b.buffer, b.byteOffset).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), data = b.slice(4 + n).buffer;
  return { head, get: (k, C) => new C(data, ...head.at[k]) };
}

/** Remembers everything it makes on the graphics card, so that all of it can be given back. */
export function toolbox(gl) {
  const made = [], keep = (x, kind) => { made.push(() => gl['delete' + kind](x)); return x; };
  const program = (vs, fs) => {
    const p = keep(gl.createProgram(), 'Program');
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, `#version 300 es\nprecision highp float;\n${s}`); gl.compileShader(x); gl.attachShader(p, x); gl.deleteShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u };
  };
  /** parts: [numbers, how many to a point, type, spread over 0 to 1]. Without `faces`, every three points are a triangle. No numbers: the same value for all, set while drawing. */
  const shape = (parts, faces) => {
    const a = keep(gl.createVertexArray(), 'VertexArray'); gl.bindVertexArray(a);
    parts.forEach(([data, n, type = gl.FLOAT, norm = false], i) => { if (!data) return; gl.bindBuffer(gl.ARRAY_BUFFER, keep(gl.createBuffer(), 'Buffer')); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, 0, 0); });
    if (faces) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, keep(gl.createBuffer(), 'Buffer')); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW); } gl.bindVertexArray(null);
    const n = faces ? faces.length : parts[parts.length - 1][0].length / parts[parts.length - 1][1]; return { n, draw() { gl.bindVertexArray(a); if (faces) gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0); else gl.drawArrays(gl.TRIANGLES, 0, n); gl.bindVertexArray(null); } };
  };
  return { keep, program, shape, free: () => made.forEach((f) => f()) };
}

/** The two people of people.bin.gz, as shapes for PERSON_V. */
export const people = (gl, { shape }, { get }) => ['a', 'b'].map((k) => shape([[get(k + 'p', Int16Array), 3, gl.SHORT], [get(k + 'n', Int8Array), 3, gl.BYTE, true], [get(k + 'c', Uint8Array), 4, gl.UNSIGNED_BYTE, true], [get(k + 'l', Uint8Array), 1, gl.UNSIGNED_BYTE]], get(k + 'f', Uint16Array)));

/** One person: uAt feet and heading, uWalk phase and length of the step, uSize scale; light from six sides at four heights (uAround). */
export const PERSON_V = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in float aL;
uniform mat4 uVP;uniform vec4 uAt;uniform vec2 uWalk;uniform float uSize;out vec3 vN,vC,vP;out float vO,vH;
void bend(inout vec3 q,inout vec3 m,float x,float z,float t){float c=cos(t),s=sin(t);vec2 d=vec2(q.x-x,q.z-z);q.x=x+c*d.x-s*d.y;q.z=z+s*d.x+c*d.y;m.xz=vec2(c*m.x-s*m.z,s*m.x+c*m.z);}
void main(){vec3 q=aP/16000.,m=aN;vH=q.z;
 if(aL>.5){float g=(aL<1.5||aL>3.5)?1.:-1.,swing=sin(uWalk.x)*g*uWalk.y,z=q.z;
  if(aL<2.5){bend(q,m,0.,.48,-.70*max(0.,sin(uWalk.x+(g>0.?1.9:5.04)))*uWalk.y*(1.-smoothstep(.40,.56,z)));bend(q,m,-.01,.90,.33*swing*(1.-smoothstep(.68,.90,z)));}
  else{bend(q,m,-.045,1.09,(.22+.16*max(0.,swing))*uWalk.y*(1.-smoothstep(1.03,1.13,z)));bend(q,m,-.026,1.34,.36*swing);}}
 float c=cos(uAt.w),s=sin(uAt.w);mat2 r=mat2(c,s,-s,c);vN=vec3(r*m.xy,m.z);vC=aC.rgb*aC.rgb;vO=aC.a;vP=vec3(r*q.xy*uSize+uAt.xy,q.z*uSize+uAt.z);gl_Position=uVP*vec4(vP,1.);}`;

/** Bright light rolls off softly instead of clipping; the last step hides bands. */
export const TONE = `vec3 tone(vec3 c,vec2 p){c=mix(c,.62+.38*tanh((c-.62)/.38),step(.62,c));c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));return c+(fract(sin(dot(p,vec2(12.99,78.23)))*43758.5)-.5)/255.;}`;

export const PERSON_F = `in vec3 vN,vC,vP;in float vO,vH;uniform vec3 uAround[24],uEye;uniform float uLight;out vec4 o;${TONE}
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP),q=n*n;float h=vH<.6?(vH-.1)/.5:vH<1.1?1.+(vH-.6)/.5:2.+(vH-1.1)/.52;h=clamp(h,0.,3.);int i=min(int(h),2)*6;float f=h-float(i/6);
 vec3 a=vec3(0.);
#define SIDE(k,w) a+=w*mix(uAround[i+k],uAround[i+k+6],f);
 if(n.x>0.){SIDE(0,q.x)}else{SIDE(1,q.x)} if(n.y>0.){SIDE(2,q.y)}else{SIDE(3,q.y)} if(n.z>0.){SIDE(4,q.z)}else{SIDE(5,q.z)}
 float e=pow(1.-max(dot(n,v),0.),4.);o=vec4(tone((vC*a*mix(vec3(pow(vO,1.5)),vec3(vO),vC)+a*(.012+.05*e)*vO)*uLight,gl_FragCoord.xy),1.);}`;

/** Shade a standing person casts on a surface at p: two legs and a body, as soft upright rods. uFeet: where each stands, and their heading. */
export const SHADE = `uniform vec4 uFeet[2];
float rod(vec3 p,vec3 n,vec3 a,float h,float r){vec3 b=a+vec3(0.,0.,h),d=a+vec3(0.,0.,clamp(p.z-a.z,0.,h))-p;float l=length(d);return clamp(dot(n,d)/l,0.,1.)*r*r/(l*l);}
float shade(vec3 p,vec3 n){float s=1.;for(int i=0;i<2;i++){vec3 f=uFeet[i].xyz;vec2 w=vec2(-sin(uFeet[i].w),cos(uFeet[i].w))*.10;if(dot(p.xy-f.xy,p.xy-f.xy)>2.)continue;
  s*=1.-min(.75,rod(p,n,f+vec3(w,.04),.75,.10))*.75;s*=1.-min(.75,rod(p,n,f+vec3(-w,.04),.75,.10))*.75;s*=1.-min(.8,rod(p,n,f+vec3(0.,0.,.85),.72,.19))*.8;}return s;}`;

/** A line of a set width on the screen, dashed or not: a flat strip that always faces the viewer. */
export const LINE_V = `layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 e;uniform mat4 uVP;uniform vec2 uView;uniform float uWide;out float vD;
void main(){vec4 p=uVP*vec4(a,1.),q=uVP*vec4(b,1.);vec2 d=normalize((q.xy/q.w-p.xy/p.w)*uView+1e-6);vec4 r=e.x<.5?p:q;r.xy+=vec2(-d.y,d.x)*e.y*uWide/uView*r.w;vD=e.x*distance(a,b);gl_Position=r;}`;
export const LINE_F = `in float vD;uniform vec4 uC;uniform float uDash;out vec4 o;void main(){if(uDash>0.&&fract(vD/uDash)>.55)discard;o=uC;}`;
export const strips = (list) => { const A = [], B = [], E = []; for (const [a, b] of list) for (const [i, s] of [[0, -1], [1, -1], [1, 1], [0, -1], [1, 1], [0, 1]]) { A.push(...a); B.push(...b); E.push(i, s); } return [[new Float32Array(A), 3], [new Float32Array(B), 3], [new Float32Array(E), 2]]; };

export const mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const least = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
export const basis = (from, to) => { const f = unit(to.map((v, i) => v - from[i])), r = unit(cross(f, [0, 0, 1])); return { f, r, u: cross(r, f) }; };
/** The view from `e`: half width and height at distance one, and how far its middle is moved aside. */
export function frustum({ f, r, u }, e, [hw, hh, cx, cy], n = 0.03, z = 60) {
  const A = -(z + n) / (z - n), B = -2 * z * n / (z - n), m = [], d = (v) => -dot(v, e);
  for (let i = 0; i < 3; i++) m.push((r[i] - cx * f[i]) / hw, (u[i] - cy * f[i]) / hh, -A * f[i], f[i]); m.push((d(r) - cx * d(f)) / hw, (d(u) - cy * d(f)) / hh, -A * d(f) + B, d(f)); return m;
}
export const seen = (m, p) => { const o = [0, 1, 3].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]); return [o[0] / o[2], o[1] / o[2]]; };
