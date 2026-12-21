/**
 * DESIGN LAB ONLY — draft drawings for the Editorial Engineering artifact (/design-lab/).
 * Output: src/design-lab/artwork/*.svg. Never used by production pages.
 *
 * Every drawing here is DRAFT / CONCEPTUAL and is captioned as such in the lab:
 * - ames-room            Principle diagram (class B). Textbook Ames-room geometry; not a Mega Fun build.
 * - vr-egg               Drawn from photographs (class A). Outer form from 1-egg.jpg / 2-egg.jpg; no dimensions, no internals.
 * - theatre-seating-plan Drawn from photographs (class A). Two seat blocks either side of a central stair,
 *                        as in 1-simulator.jpg / 4-simulator.jpg; seat count "as drawn", no dimensions.
 * - mirror-maze-typical  Principle diagram (class B). A typical triangular-grid mirror maze; the company's
 *                        grid type is unconfirmed (Q-MM1).
 * No text inside drawings: captions and keys are page text.
 *
 * Run: node scripts/design-lab/draft-drawings.mjs
 */
import { writeFileSync, mkdirSync } from 'node:fs';

const OUT = 'src/design-lab/artwork';
mkdirSync(OUT, { recursive: true });

const SCHEMES = {
  light: { surface: '#ffffff', ink: '#160f2b', line: 'rgb(22 15 43 / 0.55)', faint: 'rgb(22 15 43 / 0.18)', fill: 'rgb(22 15 43 / 0.04)', blue: '#1983f1', violet: '#a352ed', magenta: '#e332f1', magentaFill: 'rgb(227 50 241 / 0.12)' },
  dark: { surface: '#160f2b', ink: '#f4f2fb', line: 'rgb(244 242 251 / 0.6)', faint: 'rgb(244 242 251 / 0.2)', fill: 'rgb(244 242 251 / 0.05)', blue: '#7cbcff', violet: '#c79bff', magenta: '#f19af8', magentaFill: 'rgb(241 154 248 / 0.14)' },
};
const f = (n) => +n.toFixed(1);
const pts = (a) => a.map((p) => `${f(p[0])},${f(p[1])}`).join(' ');

function save(name, vb, body, scheme = 'light') {
  const c = SCHEMES[scheme];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="none" stroke-linecap="round" stroke-linejoin="round" data-surface="${c.surface}" data-draft="true">${body}</svg>\n`;
  const file = `${OUT}/${name}${scheme === 'dark' ? '-dark' : ''}.svg`;
  writeFileSync(file, svg);
  console.log(`${file}  ${(svg.length / 1024).toFixed(1)} KB`);
}

/* A simplified standing guest (no face): head circle + body capsule. (x = centre, y = feet.) */
function guest(x, y, h, c, { stroke, fill }) {
  const r = h * 0.11;
  const bw = h * 0.3;
  const top = y - h;
  return (
    `<circle cx="${f(x)}" cy="${f(top + r)}" r="${f(r)}" stroke="${stroke}" fill="${fill}" stroke-width="1.5"/>` +
    `<path d="M${f(x - bw / 2)} ${f(y)} V${f(top + r * 2.6 + bw / 2)} a${f(bw / 2)} ${f(bw / 2)} 0 0 1 ${f(bw)} 0 V${f(y)} Z" stroke="${stroke}" fill="${fill}" stroke-width="1.5"/>`
  );
}

/* ── 1. Ames Room: plan (left) + the view from the viewpoint (right). Class B. ───────────── */
function amesRoom(scheme) {
  const c = SCHEMES[scheme];
  let g = '';
  // Panel divider.
  g += `<line x1="600" y1="70" x2="600" y2="550" stroke="${c.faint}" stroke-width="1"/>`;
  // PLAN. Front wall at the bottom with the peephole; back wall slanted: left corner far, right corner near.
  const P = [320, 500]; // viewpoint (peephole)
  const FL = [110, 470], FR = [530, 470], BL = [120, 100], BR = [500, 300];
  g += `<polygon points="${pts([FL, BL, BR, FR])}" fill="${c.fill}" stroke="${c.ink}" stroke-width="2.2"/>`;
  // Wall hatching on the outside of the back wall (solid construction).
  const n = 14;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = BL[0] + (BR[0] - BL[0]) * t, y = BL[1] + (BR[1] - BL[1]) * t;
    g += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x + 6)}" y2="${f(y - 12)}" stroke="${c.line}" stroke-width="1"/>`;
  }
  // Peephole in the front wall.
  g += `<line x1="${P[0] - 16}" y1="470" x2="${P[0] + 16}" y2="470" stroke="${c.surface}" stroke-width="5"/>`;
  g += `<circle cx="${P[0]}" cy="${P[1]}" r="6" fill="${c.surface}" stroke="${c.ink}" stroke-width="1.5"/>`;
  // Guests in the two back corners (inset slightly).
  const G1 = [BL[0] + 42, BL[1] + 40]; // far corner → appears tiny
  const G2 = [BR[0] - 38, BR[1] + 4]; // near corner → appears giant
  // Apparent (assumed rectangular) back wall: a fronto-parallel line where both sightlines cross y = 210.
  const yA = 210;
  const cross = (Q) => [P[0] + ((Q[0] - P[0]) * (yA - P[1])) / (Q[1] - P[1]), yA];
  const A1 = cross(G1), A2 = cross(G2);
  g += `<line x1="${f(FL[0] + 4)}" y1="${yA}" x2="${f(FR[0] - 4)}" y2="${yA}" stroke="${c.line}" stroke-width="1.2" stroke-dasharray="6 6"/>`;
  // Sightlines from the viewpoint to each guest.
  for (const G of [G1, G2]) g += `<line x1="${P[0]}" y1="${P[1]}" x2="${f(G[0])}" y2="${f(G[1])}" stroke="${c.magenta}" stroke-width="1.4"/>`;
  // Guests (plan: circles) and where the eye assumes they stand (hollow, dashed).
  for (const G of [G1, G2]) g += `<circle cx="${f(G[0])}" cy="${f(G[1])}" r="13" fill="${c.magentaFill}" stroke="${c.magenta}" stroke-width="2"/>`;
  for (const A of [A1, A2]) g += `<circle cx="${f(A[0])}" cy="${f(A[1])}" r="9" stroke="${c.magenta}" stroke-width="1.2" stroke-dasharray="3 3"/>`;

  // VIEW FROM THE VIEWPOINT: the room appears rectangular; the near guest looks giant, the far one tiny.
  const L = 650, R = 1150, T = 80, B = 540; // picture frame
  const bw = { l: 760, r: 1040, t: 170, b: 420 }; // apparent back wall
  g += `<rect x="${L}" y="${T}" width="${R - L}" height="${B - T}" stroke="${c.faint}" stroke-width="1"/>`;
  g += `<rect x="${bw.l}" y="${bw.t}" width="${bw.r - bw.l}" height="${bw.b - bw.t}" fill="${c.fill}" stroke="${c.ink}" stroke-width="2.2"/>`;
  for (const [x1, y1, x2, y2] of [[bw.l, bw.t, L, T], [bw.r, bw.t, R, T], [bw.l, bw.b, L, B], [bw.r, bw.b, R, B]]) g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c.ink}" stroke-width="1.4"/>`;
  // Floor pattern lines (receding), as the classic chequered floor suggests.
  for (let i = 1; i < 4; i++) {
    const t = i / 4;
    const xb = bw.l + (bw.r - bw.l) * t, xf = L + (R - L) * t;
    g += `<line x1="${f(xb)}" y1="${bw.b}" x2="${f(xf)}" y2="${B}" stroke="${c.faint}" stroke-width="1"/>`;
  }
  for (const t of [0.35, 0.7]) {
    const y = bw.b + (B - bw.b) * t, xl = bw.l + (L - bw.l) * t, xr = bw.r + (R - bw.r) * t;
    g += `<line x1="${f(xl)}" y1="${f(y)}" x2="${f(xr)}" y2="${f(y)}" stroke="${c.faint}" stroke-width="1"/>`;
  }
  // Window in the back wall (shows the wall reads as level and square).
  g += `<rect x="870" y="215" width="60" height="70" stroke="${c.line}" stroke-width="1.2"/>`;
  // Guests as seen: far (left) tiny, near (right) giant — both appear to stand against the back wall.
  g += guest(805, bw.b, 92, c, { stroke: c.magenta, fill: c.magentaFill });
  g += guest(985, bw.b, 232, c, { stroke: c.magenta, fill: c.magentaFill });
  return g;
}

/* ── 2. 9D VR Egg: front and side elevations, from the photographs. Class A. ─────────────── */
function egg(cx, bottom, w, h) {
  // Egg outline: wider at the bottom, narrower top (cubic approximation).
  const x0 = cx - w / 2, x1 = cx + w / 2, top = bottom - h;
  return `M${f(cx)} ${f(top)} C${f(cx + w * 0.42)} ${f(top)} ${f(x1)} ${f(top + h * 0.42)} ${f(x1)} ${f(top + h * 0.66)} C${f(x1)} ${f(bottom - h * 0.06)} ${f(cx + w * 0.3)} ${f(bottom)} ${f(cx)} ${f(bottom)} C${f(cx - w * 0.3)} ${f(bottom)} ${f(x0)} ${f(bottom - h * 0.06)} ${f(x0)} ${f(top + h * 0.66)} C${f(x0)} ${f(top + h * 0.42)} ${f(cx - w * 0.42)} ${f(top)} ${f(cx)} ${f(top)} Z`;
}
function base(x0, x1, c) {
  let g = '';
  // Floor plate (chequer plate in the photographs), plinth with a bellows band, top deck.
  g += `<rect x="${x0 - 30}" y="600" width="${x1 - x0 + 60}" height="16" rx="8" stroke="${c.ink}" stroke-width="1.6" fill="${c.fill}"/>`;
  g += `<rect x="${x0}" y="470" width="${x1 - x0}" height="130" rx="18" stroke="${c.ink}" stroke-width="2"/>`;
  for (let y = 498; y <= 566; y += 17) g += `<line x1="${x0 + 2}" y1="${y}" x2="${x1 - 2}" y2="${y}" stroke="${c.line}" stroke-width="1.2"/>`;
  g += `<rect x="${x0 - 8}" y="456" width="${x1 - x0 + 16}" height="14" rx="4" stroke="${c.ink}" stroke-width="1.6"/>`;
  return g;
}
function vrEgg(scheme) {
  const c = SCHEMES[scheme];
  let g = '';
  g += `<line x1="40" y1="616" x2="1160" y2="616" stroke="${c.faint}" stroke-width="1"/>`;
  g += `<line x1="660" y1="90" x2="660" y2="600" stroke="${c.faint}" stroke-width="1"/>`;
  // FRONT ELEVATION: two capsules side by side on one base.
  g += base(120, 560, c);
  for (const cx of [235, 445]) {
    g += `<path d="${egg(cx, 456, 196, 318)}" stroke="${c.ink}" stroke-width="2.2" fill="${c.surface}"/>`;
    // Opening (front face) with its ring light; seat back inside.
    g += `<ellipse cx="${cx}" cy="${456 - 168}" rx="72" ry="118" stroke="${c.violet}" stroke-width="3.2"/>`;
    g += `<ellipse cx="${cx}" cy="${456 - 168}" rx="64" ry="110" stroke="${c.line}" stroke-width="1"/>`;
    g += `<path d="M${cx - 44} ${456 - 92} Q${cx} ${456 - 76} ${cx + 44} ${456 - 92}" stroke="${c.line}" stroke-width="1.2"/>`;
    g += `<path d="M${cx - 40} ${456 - 210} Q${cx} ${456 - 236} ${cx + 40} ${456 - 210}" stroke="${c.line}" stroke-width="1.2"/>`;
  }
  // SIDE ELEVATION: one capsule seen side-on (the second is hidden behind it); opening faces left.
  const sx = 900;
  g += base(780, 1020, c);
  g += `<path d="${egg(sx, 456, 236, 318)}" stroke="${c.ink}" stroke-width="2.2" fill="${c.surface}"/>`;
  // The opening seen edge-on: a slanted chord from upper front to lower front, lit.
  g += `<path d="M${sx - 52} ${456 - 296} Q${sx - 118} ${456 - 190} ${sx - 78} ${456 - 26}" stroke="${c.violet}" stroke-width="3.2"/>`;
  // Seat profile inside (dashed: hidden by the shell).
  g += `<path d="M${sx - 70} ${456 - 70} H${sx + 10} Q${sx + 36} ${456 - 70} ${sx + 40} ${456 - 110} L${sx + 52} ${456 - 236}" stroke="${c.line}" stroke-width="1.2" stroke-dasharray="5 5"/>`;
  // Round side light on the shell (visible in 1-egg.jpg).
  g += `<circle cx="${sx + 70}" cy="${456 - 150}" r="22" stroke="${c.violet}" stroke-width="2.4"/>`;
  g += `<circle cx="${sx + 70}" cy="${456 - 150}" r="13" stroke="${c.line}" stroke-width="1"/>`;
  return g;
}

/* ── 3. Motion Theatre seating plan, from the photographs. Class A. ─────────────────────── */
function seatingPlan(scheme) {
  const c = SCHEMES[scheme];
  let g = '';
  // Room outline (walls) and the screen at the front (top).
  g += `<rect x="100" y="70" width="1000" height="680" stroke="${c.ink}" stroke-width="2.6"/>`;
  g += `<path d="M230 128 Q600 110 970 128" stroke="${c.blue}" stroke-width="3.4"/>`;
  // Central stair: one step per row (tiered rows rise towards the back).
  const rows = 5, pitch = 80, y0 = 330, aisle = [548, 652];
  g += `<rect x="${aisle[0]}" y="${y0 - 40}" width="${aisle[1] - aisle[0]}" height="${rows * pitch + 20}" stroke="${c.line}" stroke-width="1.2"/>`;
  for (let i = 0; i <= rows; i++) g += `<line x1="${aisle[0]}" y1="${y0 - 40 + i * pitch}" x2="${aisle[1]}" y2="${y0 - 40 + i * pitch}" stroke="${c.line}" stroke-width="1"/>`;
  // Tier edges across each block, and seats (backrest towards the back of the room).
  const blocks = [[196, 532], [668, 1004]];
  for (const [bx0, bx1] of blocks) {
    for (let r = 0; r < rows; r++) {
      const ty = y0 - 40 + r * pitch;
      g += `<line x1="${bx0}" y1="${ty}" x2="${bx1}" y2="${ty}" stroke="${c.faint}" stroke-width="1"/>`;
      const n = 4, sw = 62, gap = (bx1 - bx0 - n * sw) / (n - 1);
      for (let s = 0; s < n; s++) {
        const x = bx0 + s * (sw + gap), y = ty + 12;
        g += `<rect x="${f(x)}" y="${y}" width="${sw}" height="50" rx="9" stroke="${c.ink}" stroke-width="1.6" fill="${c.fill}"/>`;
        g += `<line x1="${f(x + 8)}" y1="${y + 40}" x2="${f(x + sw - 8)}" y2="${y + 40}" stroke="${c.ink}" stroke-width="2.4"/>`;
      }
    }
    g += `<line x1="${bx0}" y1="${y0 - 40 + rows * pitch}" x2="${bx1}" y2="${y0 - 40 + rows * pitch}" stroke="${c.faint}" stroke-width="1"/>`;
  }
  // Sightlines from one rear seat to both ends of the screen (the geometry the plan protects).
  const eye = [227, y0 - 40 + 4 * pitch + 37];
  for (const sx of [230, 970]) g += `<line x1="${eye[0]}" y1="${eye[1]}" x2="${sx}" y2="128" stroke="${c.blue}" stroke-width="1.2" stroke-dasharray="7 6"/>`;
  g += `<circle cx="${eye[0]}" cy="${eye[1]}" r="5" fill="${c.blue}"/>`;
  return g;
}

/* ── 4. Mirror maze, typical arrangement on a triangular grid. Class B. ─────────────────── */
function mirrorMaze(scheme) {
  const c = SCHEMES[scheme];
  const s = 112, h = s * Math.sqrt(3) / 2, x0 = 90, y0 = 80, ROWS = 6, COLS = 10;
  const node = (r, k) => [x0 + k * s + (r % 2 ? s / 2 : 0), y0 + r * h];
  const key = (p) => `${Math.round(p[0])},${Math.round(p[1])}`;
  const tris = [];
  for (let r = 0; r < ROWS - 1; r++) {
    for (let k = 0; k < COLS - 1; k++) {
      const a = node(r, k), b = node(r, k + 1), d = node(r + 1, k), e = node(r + 1, k + 1);
      if (r % 2 === 0) tris.push([a, b, d], [d, e, b]);
      else tris.push([d, e, a], [a, b, e]);
    }
  }
  const T = tris.map((v, i) => ({ i, v, c: [(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3] }));
  const edges = new Map(); // edgeKey -> { a, b, tris: [] }
  for (const t of T)
    for (let j = 0; j < 3; j++) {
      const a = t.v[j], b = t.v[(j + 1) % 3];
      const ek = [key(a), key(b)].sort().join('|');
      if (!edges.has(ek)) edges.set(ek, { a, b, tris: [] });
      edges.get(ek).tris.push(t.i);
    }
  const nbr = new Map(T.map((t) => [t.i, []]));
  for (const e of edges.values()) if (e.tris.length === 2) { nbr.get(e.tris[0]).push(e.tris[1]); nbr.get(e.tris[1]).push(e.tris[0]); }
  const nearest = (x, y) => T.reduce((best, t) => (Math.hypot(t.c[0] - x, t.c[1] - y) < Math.hypot(best.c[0] - x, best.c[1] - y) ? t : best)).i;
  const bfs = (from, to) => {
    const prev = new Map([[from, -1]]); const q = [from];
    while (q.length) { const u = q.shift(); if (u === to) break; for (const v of nbr.get(u)) if (!prev.has(v)) { prev.set(v, u); q.push(v); } }
    const path = []; for (let u = to; u !== -1; u = prev.get(u)) path.unshift(u); return path;
  };
  // Waypoints: enter left-middle, rise, fall, leave right-middle.
  const W = [[110, 330], [330, 130], [560, 140], [640, 470], [900, 480], [1135, 300]].map(([x, y]) => nearest(x, y));
  let route = [W[0]];
  for (let i = 1; i < W.length; i++) route = route.concat(bfs(W[i - 1], W[i]).slice(1));
  // A dead end branching off the route (mazes have them).
  const onRoute = new Set(route);
  const branchFrom = route[Math.floor(route.length * 0.62)];
  const branch = [branchFrom];
  for (let i = 0; i < 3; i++) { const nx = nbr.get(branch.at(-1)).find((v) => !onRoute.has(v) && !branch.includes(v)); if (nx === undefined) break; branch.push(nx); }
  const open = new Set();
  const markOpen = (p) => { for (let i = 1; i < p.length; i++) for (const [ek, e] of edges) if (e.tris.includes(p[i - 1]) && e.tris.includes(p[i])) open.add(ek); };
  markOpen(route); markOpen(branch);
  // Entry and exit: the outer edge of the first and last triangles nearest the outside.
  const outer = (ti, side) => [...edges.entries()].filter(([, e]) => e.tris.length === 1 && e.tris[0] === ti).sort((p, q) => side * ((p[1].a[0] + p[1].b[0]) - (q[1].a[0] + q[1].b[0])))[0];
  const ent = outer(route[0], 1), ext = outer(route.at(-1), -1);
  if (ent) open.add(ent[0]);
  if (ext) open.add(ext[0]);
  let g = '';
  // Floor: the triangular grid (faint) — what the zig-zag floor lights trace in the photographs.
  for (const [ek, e] of edges) if (open.has(ek)) g += `<line x1="${f(e.a[0])}" y1="${f(e.a[1])}" x2="${f(e.b[0])}" y2="${f(e.b[1])}" stroke="${c.faint}" stroke-width="1" stroke-dasharray="2 5"/>`;
  // Phantom corridors: the route reflected in a few mirror panels beside it (grey, dashed).
  const reflect = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy); const q = [a[0] + t * dx, a[1] + t * dy]; return [2 * q[0] - p[0], 2 * q[1] - p[1]]; };
  let ph = 0;
  for (let i = 2; i < route.length - 2 && ph < 5; i += 4) {
    const t = route[i];
    const mirror = [...edges.entries()].find(([ek, e]) => !open.has(ek) && e.tris.includes(t) && e.tris.length === 2);
    if (!mirror) continue;
    const seg = route.slice(Math.max(0, i - 2), i + 3).map((u) => reflect(T[u].c, mirror[1].a, mirror[1].b));
    if (seg.some(([x, y]) => x < x0 || x > x0 + (COLS - 1) * s + s / 2 || y < y0 || y > y0 + (ROWS - 1) * h)) continue;
    g += `<polyline points="${pts(seg)}" stroke="${c.line}" stroke-width="1.4" stroke-dasharray="4 5" opacity="0.7"/>`;
    ph++;
  }
  // Mirror panels: every closed edge.
  for (const [ek, e] of edges) if (!open.has(ek)) g += `<line x1="${f(e.a[0])}" y1="${f(e.a[1])}" x2="${f(e.b[0])}" y2="${f(e.b[1])}" stroke="${c.ink}" stroke-width="2.6"/>`;
  // Arch frames at the grid nodes.
  const seen = new Set();
  for (const e of edges.values()) for (const p of [e.a, e.b]) { const k = key(p); if (seen.has(k)) continue; seen.add(k); g += `<rect x="${f(p[0] - 4)}" y="${f(p[1] - 4)}" width="8" height="8" fill="${c.ink}"/>`; }
  // The guest's route (and the dead end).
  g += `<polyline points="${pts(branch.map((u) => T[u].c))}" stroke="${c.magenta}" stroke-width="2" stroke-dasharray="1 7" />`;
  const rp = route.map((u) => T[u].c);
  if (ent) { const m = [(ent[1].a[0] + ent[1].b[0]) / 2, (ent[1].a[1] + ent[1].b[1]) / 2]; rp.unshift([m[0] - 40, m[1]]); }
  if (ext) { const m = [(ext[1].a[0] + ext[1].b[0]) / 2, (ext[1].a[1] + ext[1].b[1]) / 2]; rp.push([m[0] + 40, m[1]]); }
  g += `<polyline points="${pts(rp)}" stroke="${c.magenta}" stroke-width="2.8"/>`;
  g += `<circle cx="${f(rp[0][0])}" cy="${f(rp[0][1])}" r="6" fill="${c.magenta}"/>`;
  const [pa, pb] = [rp.at(-2), rp.at(-1)];
  const ang = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]);
  const ah = (d) => [pb[0] - 16 * Math.cos(ang + d), pb[1] - 16 * Math.sin(ang + d)];
  g += `<polyline points="${pts([ah(0.45), pb, ah(-0.45)])}" stroke="${c.magenta}" stroke-width="2.8"/>`;
  return g;
}

save('ames-room', '40 50 1140 520', amesRoom('light'));
save('vr-egg', '40 80 1140 560', vrEgg('light'));
save('theatre-seating-plan', '80 50 1040 720', seatingPlan('light'));
save('theatre-seating-plan', '80 50 1040 720', seatingPlan('dark'), 'dark');
save('mirror-maze-typical', '50 15 1150 540', mirrorMaze('light'));
