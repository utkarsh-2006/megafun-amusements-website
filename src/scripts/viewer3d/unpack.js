/** Turns the packed download back into the arrays of the standard .glb. The reverse of scripts/web/codec.py; both use whole numbers or plain double arithmetic, so the result is exact. */
const un = (v) => (v & 1 ? -(v + 1) >> 1 : v >> 1), I = [0, 1, 2];

export const packed = (buf) => buf.byteLength > 8 && new DataView(buf).getUint32(0, true) === 0x31534848;

export function unpack(buf) {
  const src = new Uint8Array(buf), jl = new DataView(buf).getUint32(4, true), j = JSON.parse(new TextDecoder().decode(src.subarray(8, 8 + jl))), K = j.pack, [ps, us] = K.step; let at = 8 + jl;
  const take = (n) => src.subarray(at, at += n), [gate, op, far, pos, uv] = K.streams.map(take), wide = (s, parts) => { const n = s.length / parts / 2; return (i, c) => un(s[(2 * c) * n + i] | s[(2 * c + 1) * n + i] << 8); };
  const dp = wide(pos, 3), du = wide(uv, 2), w16 = (v) => v << 16 >> 16; let cg = 0, co = 0, cf = 0, ip = 0, iu = 0;
  const out = [], views = [], acc = []; let size = 0; const put = (a, comp, type, target, stride) => { const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); size = (size + 3) & ~3; out.push([size, b]); views.push({ buffer: 0, byteOffset: size, byteLength: b.length, target, ...(stride && { byteStride: stride }) }); size += b.length; acc.push({ bufferView: views.length - 1, byteOffset: 0, componentType: comp, count: stride ? b.length / stride : a.length, type }); return acc.length - 1; };
  const built = K.info.map(([nv, tris]) => {
    const P = [], vs = new Uint16Array(nv), U = new Uint16Array(nv * 2), G = [], open = new Map(); let np = 0, n = 0, last = [0, 0, 0], corners = new Map();
    const point = (g) => { for (const i of I) P.push(last[i] = w16(g[i] + dp(ip, i))); ip++; return np++; }, XYZ = (p) => [P[p * 3], P[p * 3 + 1], P[p * 3 + 2]];
    const E = new Float64Array(9), F = new Float64Array(6); let prevU = [0, 0], o0 = 0, o1 = 0, o2 = 0, u0 = 0, u1 = 0, dirs = -1;
    const place = (p, v) => {                    // texture position of a corner: a patch is a flat view of the surface, so most of them follow from the shape
      const r0 = du(iu, 0), r1 = du(iu, 1), x = P[p * 3], y = P[p * 3 + 1], z = P[p * 3 + 2]; iu++;
      if (dirs < 0) { prevU[0] = u0 = prevU[0] + r0 & 65535; prevU[1] = u1 = prevU[1] + r1 & 65535; o0 = x; o1 = y; o2 = z; dirs = 0; U[v * 2] = u0 * us; U[v * 2 + 1] = u1 * us; return; }
      let d0 = x - o0, d1 = y - o1, d2 = z - o2, q0 = 0, q1 = 0; const full = Math.sqrt(d0 * d0 + d1 * d1 + d2 * d2);
      for (let k = 0; k < dirs; k++) { const a = E[k * 3], b = E[k * 3 + 1], c = E[k * 3 + 2], h = d0 * a + d1 * b + d2 * c; q0 += h * F[k * 2]; q1 += h * F[k * 2 + 1]; d0 -= h * a; d1 -= h * b; d2 -= h * c; }
      const m = Math.sqrt(d0 * d0 + d1 * d1 + d2 * d2);
      if (dirs < 3 && m > 2 && m > full * .04) { const s0 = dirs === 1 ? -F[1] : 0, s1 = dirs === 1 ? F[0] : 0; q0 += m * s0; q1 += m * s1; E[dirs * 3] = d0 / m; E[dirs * 3 + 1] = d1 / m; E[dirs * 3 + 2] = d2 / m; F[dirs * 2] = s0 + r0 / m; F[dirs * 2 + 1] = s1 + r1 / m; dirs++; }
      U[v * 2] = (u0 + Math.floor(q0 + .5) + r0) * us; U[v * 2 + 1] = (u1 + Math.floor(q1 + .5) + r1) * us; };
    const ix = tris.map((count) => { const o = new Uint16Array(count * 3); let w = 0;
      for (let t = 0; t < count; t++) {
        let back = gate[cg++]; if (back === 255) { back = gate[cg] | gate[cg + 1] << 8; cg += 2; } const code = op[co++], tri = [], find = () => { const d = far[cf] | far[cf + 1] << 8; cf += 2; return d; };
        if (code & 4) { corners = new Map(); dirs = -1; }
        if (back) { const [a, b, z] = G[G.length - back]; tri.push(a, b); let c; const kind = code & 3;
          if (kind === 0) c = point(I.map((i) => P[a * 3 + i] + P[b * 3 + i] - P[z * 3 + i]));
          else if (kind === 3) c = np - 1 - find();
          else for (let i = G.length - 1; i >= 0; i--) if (G[i][kind - 1] === (kind === 1 ? b : a)) { c = G[i][2 - kind]; break; }
          tri.push(c); }
        else for (const k of I) { const d = find(); tri.push(d ? np - d : point(k ? XYZ(tri[k - 1]) : last)); }
        for (const p of tri) { let v = corners.get(p); if (v === undefined) { corners.set(p, v = n++); vs[v] = p; place(p, v); } o[w++] = v; }
        for (const k of I) { const a = tri[k], b = tri[(k + 1) % 3]; const e = a * 65536 + b; const times = open.get(e); if (times) { let i = G.length - 1; while (G[i][0] !== a || G[i][1] !== b) i--; G.splice(i, 1); open.set(e, times - 1); } else { G.push([b, a, tri[(k + 2) % 3]]); open.set(b * 65536 + a, (open.get(b * 65536 + a) || 0) + 1); } }
      } return o; });
    const Q = new Int16Array(nv * 4); for (let v = 0; v < nv; v++) { const p = vs[v]; for (const i of I) Q[v * 4 + i] = P[p * 3 + i] * ps; }
    const a = { POSITION: put(Q, 5122, 'VEC3', 34962, 8), TEXCOORD_0: put(U, 5123, 'VEC2', 34962, 4) };
    return [a, ix.map((o) => put(o, 5123, 'SCALAR', 34963))]; });
  const bin = new Uint8Array(size + 3 & ~3); for (const [o, b] of out) bin.set(b, o);
  j.meshes = K.mesh.map((m, k) => ({ name: m.name, primitives: m.m.map((material, i) => ({ attributes: built[k][0], indices: built[k][1][i], material })) }));
  const cube = (x, y, z, mean, max) => { const n = x * y * z, s = take(n * 3), o = new Uint8Array(n * 4).fill(255); for (let c = 0; c < 3; c++) { const v = new Uint8Array(n), dy = x, dz = x * y; let i = 0;
    for (let Z = 0; Z < z; Z++) for (let Y = 0; Y < y; Y++) for (let X = 0; X < x; X++, i++) { const a = Z ? v[i - dz] : 0, b = Y ? v[i - dy] : 0, d = X ? v[i - 1] : 0;
      const guess = mean ? Math.floor((a + b + d) / ((X > 0) + (Y > 0) + (Z > 0) || 1)) : a + b + d - (Y && Z ? v[i - dy - dz] : 0) - (X && Z ? v[i - 1 - dz] : 0) - (X && Y ? v[i - 1 - dy] : 0) + (X && Y && Z ? v[i - 1 - dy - dz] : 0);
      v[i] = guess + un(s[c * n + i]); o[i * 4 + c] = Math.round(v[i] * 255 / max); } } return o; };
  const [nx, ny, nz] = j.scenes[0].extras.light.size, volume = [cube(nx, ny, nz, 1, 255), cube(32, 32, 32, 0, 255)], pictures = K.pics.map((n) => (n ? take(n) : null)); j.accessors = acc; j.bufferViews = views; delete j.pack;
  return { j, bin, volume, pictures };
}
