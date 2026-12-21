/**
 * The 2-D line standard for Mega Fun's engineering drawings (plans, sections, elevations,
 * principle diagrams). docs/ILLUSTRATION_CONCEPT_EXPANSION.md §8 and §12.
 *
 * - Three ink weights and one accent weight, in screen pixels (non-scaling strokes), so a drawing
 *   keeps the same line weight in a 300 px index card and a 900 px plate.
 * - Ink is one colour at fixed opacities (no black, no greys of their own). One accent hue per
 *   drawing: violet for optics and illusions, blue for space, routes and sightlines.
 * - Colours are hex attributes (+ opacity attributes), so the files import cleanly into Figma.
 * - No text inside drawings. Numbered callouts are HTML badges placed from the manifest
 *   (`callouts`: anchor points as fractions of the frame), so they stay 12 px, accessible and
 *   translatable at every size.
 */
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';

export const WEIGHT = { outline: 1.5, detail: 1, fine: 0.75, accent: 2 };
export const SCHEMES = {
  light: { surface: '#ffffff', ink: '#160f2b', blue: '#1983f1', violet: '#a352ed' },
  dark: { surface: '#160f2b', ink: '#f4f2fb', blue: '#7cbcff', violet: '#c79bff' },
};
/** Ink opacity per role. `context` is the grey for neighbouring or implied things. */
const TONE = { outline: 0.82, detail: 0.58, fine: 0.4, context: 0.24, cut: 0.05, tint: 0.07 };
export const REVIEW_DIR = 'src/assets/artwork/review';
/** Approved drawings go to src/assets/artwork/; set ARTWORK_REVIEW=1 to write a new batch for review. */
export const OUT_DIR = process.env.ARTWORK_REVIEW ? REVIEW_DIR : 'src/assets/artwork';

let DEC = 1;
/** Coordinate decimals (1 by default; 0 for dense sheets, where half a unit is invisible). */
export const precision = (d) => { DEC = d; };
export const f = (n) => +(+n).toFixed(DEC);
export const P = (pts) => pts.map((p) => `${f(p[0])},${f(p[1])}`).join(' ');

/**
 * A pen for one drawing in one scheme. Every element it writes has hex colours, an opacity
 * attribute where needed and `vector-effect="non-scaling-stroke"`.
 *   o.w: 'outline' | 'detail' | 'fine' | 'accent'      (weight; default detail)
 *   o.tone: a TONE key, when it differs from the weight's own (e.g. 'context')
 *   o.accent: true for the drawing's accent hue;  o.op: explicit stroke opacity
 *   o.fill: 'cut' | 'tint' | 'surface' | 'accent' | number (ink opacity);  o.fop: fill opacity
 *   o.dash: dasharray in px
 */
export function pen(scheme, hue = 'blue') {
  const s = SCHEMES[scheme];
  const acc = s[hue];
  const strokeA = (o = {}) => {
    if (o.stroke === false) return 'stroke="none"';
    const w = o.w ?? (o.accent ? 'accent' : 'detail');
    const op = o.op ?? (o.accent ? 1 : TONE[o.tone ?? w] ?? TONE.detail);
    return `stroke="${o.accent ? acc : s.ink}"${op < 1 ? ` stroke-opacity="${op}"` : ''} stroke-width="${WEIGHT[w]}" vector-effect="non-scaling-stroke"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}`;
  };
  const fillA = (o = {}) => {
    const v = o.fill;
    if (v === undefined || v === null) return 'fill="none"';
    if (v === 'surface') return `fill="${s.surface}"`;
    if (v === 'accent') return `fill="${acc}"${o.fop !== undefined ? ` fill-opacity="${o.fop}"` : ''}`;
    const op = typeof v === 'number' ? v : TONE[v];
    return `fill="${s.ink}" fill-opacity="${o.fop ?? op}"`;
  };
  const a = (o) => `${fillA(o)} ${strokeA(o)}`;
  const api = {
    s,
    acc,
    line: (p, q, o = {}) => `<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" fill="none" ${strokeA(o)}/>`,
    poly: (pts, o = {}) => `<polygon points="${P(pts)}" ${a(o)}/>`,
    /** Many segments in one style as one path (hatching, treads, backrests): smaller files. */
    lines: (segs, o = {}) => (segs.length ? `<path d="${segs.map(([p, q]) => `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`).join('')}" fill="none" ${strokeA(o)}/>` : ''),
    open: (pts, o = {}) => `<polyline points="${P(pts)}" fill="none" ${strokeA(o)}/>`,
    circle: (c, r, o = {}) => `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" ${a(o)}/>`,
    // Square rectangles are polygons: some renderers drop an unfilled <rect> with a non-scaling stroke.
    rect: (x, y, w, h, o = {}) => (o.rx ? `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(o.rx)}" ${a(o)}/>` : api.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o)),
    path: (d, o = {}) => `<path d="${d}" ${a(o)}/>`,
    /** A small filled dot: a point of interest, a leader end or a sensor. */
    dot: (c, r = 3.5, o = {}) => `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" ${fillA({ fill: o.accent ? 'accent' : 'outline', fop: o.fop ?? (o.accent ? 1 : TONE.outline) })} stroke="none"/>`,
    /** Hatching on one side of a segment p→q (a mirror back, a cut wall), `side` ±1. */
    hatch: (p, q, side = 1, { gap = 11, len = 9, o = { w: 'fine' } } = {}) => {
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L;
      const nx = -uy * side, ny = ux * side; // outward normal
      const segs = [];
      for (let t = gap / 2; t < L - 2; t += gap) {
        const x = p[0] + ux * t, y = p[1] + uy * t;
        segs.push([[x, y], [x + (nx + ux) * len * 0.7, y + (ny + uy) * len * 0.7]]);
      }
      return api.lines(segs, o);
    },
    /** An arrowhead at q, pointing from p to q. */
    arrow: (p, q, o = {}, size = 13) => {
      const ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
      const at = (d) => [q[0] - size * Math.cos(ang + d), q[1] - size * Math.sin(ang + d)];
      return api.open([at(0.42), q, at(-0.42)], o);
    },
    /** A leader from a feature to a callout anchor: 0°, 45° or 90° only, ending in a 2 px dot. */
    leader: (from, to) => api.line(from, to, { w: 'fine', tone: 'detail' }) + api.dot(from, 2.2),
    /**
     * A single-line figure (principle diagrams only, §8): head and body as one outline, no face.
     * (x, y) = feet centre, h = height; `lean` in radians about the feet.
     */
    figure: (x, y, h, o = {}, lean = 0) => {
      const r = h * 0.105, bw = h * 0.27, top = -h;
      const d = `M${f(-bw / 2)} 0 V${f(top + r * 2.7 + bw / 2)} a${f(bw / 2)} ${f(bw / 2)} 0 0 1 ${f(bw)} 0 V0 Z`;
      const tr = `translate(${f(x)} ${f(y)}) rotate(${f((lean * 180) / Math.PI)})`;
      return `<g transform="${tr}"><circle cx="0" cy="${f(top + r)}" r="${f(r)}" ${a(o)}/><path d="${d}" ${a(o)}/></g>`;
    },
  };
  return api;
}

/** The root element. `vb` = [x, y, w, h]. */
export function doc(vb, body, { scheme, basis }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(f).join(' ')}" fill="none" stroke-linecap="round" stroke-linejoin="round" data-surface="${SCHEMES[scheme].surface}" data-basis="${basis}">${body}</svg>\n`;
}

/** Callout anchors in frame fractions, for the manifest. */
export const anchors = (vb, pts) => Object.fromEntries(Object.entries(pts).map(([n, p]) => [n, [+((p[0] - vb[0]) / vb[2]).toFixed(4), +((p[1] - vb[1]) / vb[3]).toFixed(4)]]));

/**
 * Write a drawing (OUT_DIR/<name>.svg) and record its frame and callout anchors in manifest.json.
 * Review drawings (ARTWORK_REVIEW=1) sit outside Artwork.astro's glob, so no page can use them
 * until they are approved and regenerated into src/assets/artwork/.
 */
export function saveDrawing(name, svg, meta = {}) {
  const REVIEW_DIR = OUT_DIR;
  mkdirSync(REVIEW_DIR, { recursive: true });
  const out = svg.replace(/ width="[\d.]+" height="[\d.]+"/, '');
  writeFileSync(`${REVIEW_DIR}/${name}.svg`, out);
  const mf = `${REVIEW_DIR}/manifest.json`;
  const m = existsSync(mf) ? JSON.parse(readFileSync(mf, 'utf8')) : {};
  const vb = out.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  m[name] = { ratio: +(vb[2] / vb[3]).toFixed(3), bytes: out.length, ...meta };
  writeFileSync(mf, JSON.stringify(Object.fromEntries(Object.entries(m).sort()), null, 2) + '\n');
  console.log(`${REVIEW_DIR}/${name}.svg  ${(out.length / 1024).toFixed(1)} KB`);
}

/** Kernel (isometric) output → the same stroke discipline: every stroke non-scaling, 1 px. */
export const nonScaling = (svg) => svg.replace(/<(path|line|polyline|polygon|circle|ellipse|rect)\b(?![^>]*vector-effect)([^>]*\sstroke="#[^"]+")/g, '<$1 vector-effect="non-scaling-stroke"$2');
