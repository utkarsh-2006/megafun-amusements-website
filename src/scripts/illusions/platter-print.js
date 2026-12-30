/**
 * The two printed walls behind the table, drawn here in the style and colours of the company's photograph. What the photograph shows, directly or in the
 * mirrors, stands at its measured place (metres from the corner, metres high) in a simplified form; the rest goes on in the same manner.
 */
export const PRINT = { wide: 2.44, high: 2.4 };
const SEAM = 1.22;

function sheet(size) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.setTransform(size / PRINT.wide, 0, 0, -size / PRINT.high, 0, size); g.lineCap = 'butt'; g.lineJoin = 'miter';
  let seed = 11; return { c, g, rnd: () => (seed = (seed * 48271) % 2147483647) / 2147483647 };
}
const path = (g, p, close) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
const glow = (g, x, y, r, c) => { const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, c); k.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = k; g.fillRect(x - r, y - r, 2 * r, 2 * r); };

/** Left: indigo and violet, with rows of blocks, dots, hexagons and lines. */
export function printLeft(size) {
  const { c, g } = sheet(size), { wide: W, high: H } = PRINT; g.fillStyle = '#17132b'; g.fillRect(0, 0, W, H);
  const line = (p, w, col, dash = []) => { path(g, p); g.lineWidth = w; g.strokeStyle = col; g.setLineDash(dash); g.stroke(); g.setLineDash([]); };
  const blocks = (x0, y0, x1, y1, n, w, from, to) => { const d = [x1 - x0, y1 - y0], l = Math.hypot(...d), s = l / n; g.save(); g.translate(x0, y0); g.rotate(Math.atan2(d[1], d[0])); for (let i = 0; i < n; i++) { g.globalAlpha = 0.35 + (0.65 * (i + 1)) / n; g.fillStyle = i < n / 2 ? from : to; g.beginPath(); g.roundRect(i * s, -w / 2, s * 0.86, w, 0.003); g.fill(); } g.restore(); };
  const dots = (x, y, ax, ay, bx, by, n, m, r, col, fade = 0) => { g.fillStyle = col; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { g.globalAlpha = 1 - (fade * j) / m; g.beginPath(); g.arc(x + ax * i + bx * j, y + ay * i + by * j, r, 0, 7); g.fill(); } g.globalAlpha = 1; };
  const hex = (x, y, r, col) => { path(g, [0, 1, 2, 3, 4, 5].map((i) => [x + r * Math.sin((i * Math.PI) / 3), y + r * Math.cos((i * Math.PI) / 3)]), true); g.lineWidth = 0.0032; g.strokeStyle = col; g.stroke(); };
  const cross = (x, y, r, col) => { for (const s of [-1, 1]) line([[x - r, y - s * r], [x + r, y + s * r]], r * 0.6, col); };
  const wave = (x0, y0, x1, y1, h, col) => { g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + (x1 - x0) * 0.4, y0 - h, x0 + (x1 - x0) * 0.4, y1 + h, x1, y1); g.lineWidth = 0.003; g.strokeStyle = col; g.stroke(); g.fillStyle = col; g.fillRect(x0 - 0.009, y0 - 0.009, 0.018, 0.018); g.fillStyle = '#f2ecb0'; g.fillRect(x1 - 0.006, y1 - 0.006, 0.012, 0.012); };
  const bolt = (x, y, s, a) => { g.save(); g.translate(x, y); g.rotate(a); glow(g, 0, 0, 0.13 * s, 'rgba(196,60,200,0.55)'); path(g, [[-0.10, -0.012], [-0.005, 0.030], [0.004, 0.010], [0.11, 0.030], [0.012, -0.030], [0.002, -0.008]].map((p) => p.map((v) => v * s)), true); g.fillStyle = '#d153cf'; g.fill(); g.restore(); };
  const upper = () => {
    path(g, [[-0.02, 0.88], [0.595, 1.22], [0.595, 1.80], [0.48, 1.80], [-0.02, 1.35]], true); const v = g.createLinearGradient(0.05, 1.0, 0.56, 1.5); v.addColorStop(0, '#221748'); v.addColorStop(0.55, '#43289a'); v.addColorStop(1, '#5a37c6'); g.fillStyle = v; g.fill();
    path(g, [[0.595, 1.22], [1.0, 0.70], [1.22, 0.70], [1.22, 1.80], [0.595, 1.80]], true); const d = g.createLinearGradient(0.6, 1.1, 1.1, 1.5); d.addColorStop(0, '#2a1f58'); d.addColorStop(1, '#161228'); g.fillStyle = d; g.fill();
    line([[-0.02, 1.342], [0.49, 1.81]], 0.0045, '#d9d9e6'); g.fillStyle = '#d98f3c'; g.beginPath(); g.arc(0.985, 1.395, 0.145, 0, 7); g.fill();
    const Y = ['#f0a040', '#f2ee3c'], R = ['#c8362f', '#f0453a']; for (const b of [[0.33, 1.52, 0.49, 1.645, 6, 0.036, ...Y], [0.21, 1.355, 0.385, 1.492, 7, 0.030, ...R], [0.0, 1.20, 0.145, 1.302, 5, 0.034, ...R], [0.43, 1.24, 0.58, 1.348, 6, 0.022, '#e07fb0', '#f2ee3c'], [0.582, 1.575, 0.582, 1.445, 6, 0.019, ...Y], [0.558, 1.58, 0.558, 1.665, 4, 0.019, ...R], [0.43, 1.055, 0.585, 1.157, 7, 0.026, ...R], [0.525, 1.062, 0.38, 0.968, 7, 0.026, ...R], [0.48, 0.988, 0.62, 1.087, 7, 0.026, ...R]]) blocks(...b);
    for (const h of [[0.478, 1.465, 0.021, '#e9e6a4'], [0.516, 1.380, 0.021, '#8f9ff0'], [0.500, 1.420, 0.017, '#4c6be0'], [0.336, 1.403, 0.012, '#e9e6a4'], [0.306, 1.365, 0.011, '#c9b6f0'], [0.060, 1.134, 0.021, '#c9c27a'], [0.096, 1.050, 0.019, '#a8584a'], [0.280, 1.062, 0.021, '#e9e6a4'], [0.348, 1.121, 0.021, '#c08be6']]) hex(...h);
    line([[0.290, 1.075], [0.315, 1.112], [0.335, 1.112]], 0.003, '#4c6be0'); bolt(0.30, 1.262, 1.05, 0.38); line([[0.225, 1.215], [0.20, 1.17], [0.17, 1.12]], 0.003, '#8f3aa6'); line([[0.36, 1.305], [0.39, 1.37], [0.43, 1.40]], 0.003, '#8f3aa6');
    dots(0.435, 1.225, 0.0148, 0.0088, 0, -0.0150, 11, 7, 0.0042, '#c04ad0', 0.5); dots(0.065, 0.955, 0.0165, 0.0105, 0, -0.0165, 9, 5, 0.0045, '#a83a78', 0.4); dots(0.752, 1.092, 0.0125, -0.0195, -0.0170, -0.0115, 6, 6, 0.0048, '#ee6a3e'); dots(0.752, 1.092, 0.0125, 0.0001, 0.0088, -0.0195, 4, 7, 0.0048, '#ee6a3e');
    wave(0.525, 0.937, 0.722, 0.887, 0.09, '#d45ad0'); wave(0.670, 1.203, 0.766, 1.102, 0.05, '#d45ad0'); wave(0.022, 1.502, 0.185, 1.582, -0.05, '#c8463c'); g.beginPath(); g.moveTo(0.642, 0.885); g.bezierCurveTo(0.68, 0.86, 0.70, 0.83, 0.70, 0.775); g.lineWidth = 0.003; g.strokeStyle = '#c8463c'; g.stroke();
    cross(0.135, 1.660, 0.022, '#ee5a5a'); cross(0.866, 1.565, 0.022, '#f0ec3c'); for (const [x0, y0, x1, y1] of [[0.70, 1.42, 0.735, 1.36], [0.732, 1.335, 0.765, 1.275], [0.77, 1.325, 0.817, 1.20], [0.82, 1.172, 0.842, 1.11], [0.856, 1.162, 0.905, 1.05]]) line([[x0, y0], [x1, y1]], 0.004, '#e0533f', [0.006, 0.004]);
    for (const [x, y, r, col] of [[0.29, 0.915, 0.034, 'rgba(226,80,206,0.95)'], [0.275, 0.812, 0.022, 'rgba(226,80,206,0.95)'], [0.336, 0.815, 0.011, 'rgba(226,80,206,0.95)'], [0.41, 0.836, 0.010, 'rgba(226,80,206,0.95)'], [0.905, 0.878, 0.024, 'rgba(120,90,250,0.95)'], [0.898, 0.818, 0.013, 'rgba(120,90,250,0.95)']]) glow(g, x, y, r, col); line([[0.482, 0.868], [0.532, 0.778]], 0.0045, '#e8e8f2', [0.009, 0.005]);
  };
  const moved = (x, y, box, draw) => { g.save(); g.beginPath(); g.rect(...box); g.clip(); g.translate(x, y); draw(); g.restore(); };
  moved(0.42, 0.95, [0, 1.66, W, H - 1.66], upper); moved(1.64, 0.95, [1.42, 1.66, W, H - 1.66], upper); moved(-0.80, 0.95, [0, 1.66, 0.42, H - 1.66], upper); moved(1.22, 0, [SEAM, 0.60, W, 1.075], upper); moved(0, 0, [0, 0.60, SEAM, 1.075], upper);
  const lower = () => { // behind and beside the table
    dots(0.9118, 0.5901, 0.0203, -0.0308, -0.0216, -0.0414, 7, 6, 0.0074, '#d8584a'); dots(0.9118 + 0.0216, 0.6315, 0.0203, -0.0308, 0, 0, 7, 1, 0.0074, '#d8584a');
    for (let i = 0; i < 4; i++) { const k = i / 3.6, x = 1.259 + 0.0824 * k, y = 0.5335 - 0.2122 * k; g.save(); g.translate(x + 0.0033, y - 0.01); g.rotate(-1.22); g.fillStyle = i ? '#eeb63a' : '#c98a3a'; g.beginPath(); g.roundRect(-0.0245, -0.026, 0.049, 0.052, 0.004); g.fill(); g.restore(); }
    cross(0.8187, 0.6797, 0.020, '#e0609c'); bolt(1.165, 0.525, 0.55, 0.85); line([[1.13, 0.49], [1.12, 0.40]], 0.003, '#7a3a90'); line([[1.05, 0.334], [1.22, 0.337]], 0.004, '#d6d6e2', [0.012, 0.007]); line([[1.22, 0.268], [0.93, -0.01]], 0.004, '#d6d6e2', [0.012, 0.007]); line([[1.305, 0.53], [1.40, 0.297]], 0.0035, '#c9c9d8'); line([[1.365, 0.51], [1.46, 0.275]], 0.005, '#d6d6e2', [0.006, 0.006]);
    path(g, [[0.94, 0.185], [1.04, 0.225], [1.05, 0.185], [1.0, 0.150]], true); g.fillStyle = 'rgba(176,66,52,0.55)'; g.fill(); dots(1.30, 0.185, 0.0200, 0.0070, 0.0040, -0.0260, 9, 7, 0.0062, '#93404a', 0.5);
  };
  moved(0, 0, [0, 0, W, 0.80], lower); moved(1.22, 0, [1.95, 0, W, 0.80], lower); moved(-0.62, 0.02, [0, 0, 0.62, 0.72], lower);
  line([[-0.01, 0.100], [W + 0.01, 0.108]], 0.018, '#e9e9f2'); seams(g); return c;
}

/** The joints between the printed sheets. */
const seams = (g) => { g.fillStyle = 'rgba(214,214,226,0.75)'; for (const x of [0, SEAM, PRINT.wide]) g.fillRect(x - 0.0019, 0, 0.0038, PRINT.high); };

/** Right: glowing pentagons within pentagons, orange and gold on near black. */
export function printRight(size) {
  const { c, g, rnd } = sheet(size), { wide: W, high: H } = PRINT; g.fillStyle = '#1b0d0a'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  const corner = (x, y, r, up, i) => { const a = (i * 2 * Math.PI) / 5 + (up ? 0 : Math.PI); return [x + r * Math.sin(a), y + r * Math.cos(a)]; };
  /** One pentagon: brushed edges of many fine strokes, light within, and smaller ones inside it. `hot` from 0 (dull) to 1 (gold). */
  const pent = (x, y, r, up, hot, deep, wide = 0.075, top = true) => {
    const P = [0, 1, 2, 3, 4].map((i) => corner(x, y, r, up, i)), n = Math.min(26, Math.round(6 + r * 60)); if (top) { g.globalCompositeOperation = 'source-over'; path(g, P, true); g.fillStyle = '#1d0e0a'; g.fill(); g.globalCompositeOperation = 'lighter'; }
    glow(g, x, y, r * 0.95, `rgba(${Math.round(110 + 100 * hot)},${Math.round(34 + 46 * hot)},14,${(0.20 + 0.34 * hot).toFixed(3)})`);
    for (let k = 0; k < n; k++) { const s = 1 - wide * (k / n) + (rnd() - 0.5) * 0.03, q = P.map(([a, b]) => [x + (a - x) * s, y + (b - y) * s]), pale = rnd() < 0.14; for (let i = 0; i < 5; i++) { const [a, b] = [q[i], q[(i + 1) % 5]], o = rnd() * 0.07 - 0.03, e = rnd() * 0.07 - 0.03, d = [b[0] - a[0], b[1] - a[1]], t = (rnd() - 0.5) * 0.022; path(g, [[a[0] - d[0] * o - d[1] * t, a[1] - d[1] * o + d[0] * t], [b[0] + d[0] * e, b[1] + d[1] * e]]); g.lineWidth = Math.max(0.0013, r * 0.010 * (0.4 + rnd())); g.strokeStyle = pale ? `rgba(214,170,120,${(0.10 + 0.14 * hot).toFixed(3)})` : `rgba(${Math.round(150 + 90 * hot)},${Math.round(62 + 74 * hot + 30 * rnd())},${Math.round(22 + 10 * rnd())},${(0.10 + 0.24 * hot * rnd() + 0.03).toFixed(3)})`; g.stroke(); } }
    if (!deep || r < 0.034) return; pent(x, y, r * 0.42, !up, Math.min(1, hot * 1.02), deep - 1, 0.12, false); for (let i = 0; i < 5; i++) { const [a, b] = corner(x, y, r * 0.64, up, i); pent(a, b, r * 0.225, up, hot * 0.62, deep - 1, 0.11, false); const [u, v] = corner(x, y, r * 0.56, !up, i); pent(u, v, r * 0.14, !up, hot * 0.34, deep - 2 > 0 ? 1 : 0, 0.11, false); }
  };
  const back = []; for (let i = 0; i < 90; i++) back.push([rnd() * W, rnd() * H, 0.05 + rnd() * 0.07, rnd() > 0.5, 0.10 + rnd() * 0.12, 1]); back.forEach((p) => pent(...p));
  const set = [[0.575, 1.482, 0.51, 1, 1, 3, 0.085], [0.535, 0.672, 0.358, 0, 0.72, 3, 0.085], [0.80, 0.278, 0.232, 1, 0.62, 3, 0.09], [0.14, 0.905, 0.170, 1, 0.42, 2], [-0.06, 1.27, 0.255, 1, 0.55, 2], [0.985, 0.84, 0.165, 1, 0.36, 2], [1.017, 0.512, 0.128, 0, 0.42, 2, 0.1], [1.10, 0.146, 0.142, 0, 0.42, 2, 0.1], [1.112, 0.352, 0.078, 1, 0.24, 2], [1.268, 0.352, 0.070, 1, 0.24, 2], [1.335, 0.520, 0.135, 0, 0.36, 2], [1.268, 0.150, 0.118, 0, 0.36, 2], [0.36, 0.20, 0.185, 0, 0.46, 2, 0.1], [0.10, 0.42, 0.150, 0, 0.36, 2], [1.20, 1.30, 0.235, 0, 0.62, 3, 0.09], [1.20, 0.80, 0.150, 0, 0.36, 2], [0.13, 0.10, 0.105, 1, 0.3, 2], [1.13, 1.80, 0.21, 0, 0.5, 2], [0.02, 1.86, 0.20, 0, 0.45, 2], [0.36, 2.26, 0.25, 0, 0.6, 2], [0.88, 2.24, 0.24, 0, 0.6, 2]];
  set.reverse(); g.save(); g.translate(1.36, 0.02); set.forEach((p) => pent(...p)); g.restore(); set.forEach((p) => pent(...p));
  g.globalCompositeOperation = 'source-over'; path(g, [[0, 0.888], [0.729, 0.888], [0.729, 0.774]]); g.lineWidth = 0.003; g.strokeStyle = 'rgba(206,206,220,0.85)'; g.stroke(); seams(g); return c;
}
