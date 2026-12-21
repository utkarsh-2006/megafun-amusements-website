/**
 * Shared drawing standard for Mega Fun's engineering artwork (docs/ILLUSTRATION_CONCEPT_EXPANSION.md §2).
 * Colours come from the site's tokens (src/styles/global.css). One accent per drawing.
 * Kernel: scripts/artwork/kernel/ (isometric-drawing skill, MIT, copied unmodified).
 */
export * from './kernel/isometric.js';
export { painter, roles, mix } from './kernel/paint.js';
export { composer } from './kernel/compose.js';
import { writeFileSync, mkdirSync } from 'node:fs';

export const TOKENS = {
  // Paper sections (bg-paper / bg-white) and ink "stage" sections (bg-ink-900).
  light: { surface: '#ffffff', ink: '#160f2b' },
  paper: { surface: '#f6f5fa', ink: '#160f2b' },
  dark: { surface: '#160f2b', ink: '#f4f2fb' },
};
export const ACCENT = { violet: '#a352ed', blue: '#1983f1', magenta: '#e332f1', deep: '#3f057b' };

export function save(name, svg) {
  mkdirSync('src/assets/artwork', { recursive: true });
  // Responsive: drop the fixed width/height so the drawing scales with its column (viewBox kept).
  const out = svg.replace(/ width="[\d.]+" height="[\d.]+">/, '>');
  writeFileSync(`src/assets/artwork/${name}.svg`, out);
  console.log(`src/assets/artwork/${name}.svg  ${(out.length / 1024).toFixed(1)} KB`);
}
