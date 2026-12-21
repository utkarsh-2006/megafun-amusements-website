/**
 * Layout helpers for photographs shown at their natural proportions (no cropping).
 *
 * Photos are grouped into rows that share one height: each item's width is proportional to
 * its aspect ratio, so every row is a clean band whose left and right edges sit on the grid,
 * whatever mix of portrait and landscape photographs it holds. See docs/DESIGN_SYSTEM.md →
 * Photography.
 */
import { imageFor, site } from './content.ts';
import type { Media } from './resolve.ts';

/** Width ÷ height of a media item as it will be displayed (video: its poster). 4:3 for placeholders. */
export async function ratioOf(m: Media | undefined): Promise<number> {
  if (!m || m.placeholder) return 4 / 3;
  if (m.kind === 'image') {
    const img = imageFor(m);
    return img ? img.width / img.height : 4 / 3;
  }
  if (m.kind === 'video' && m.poster) {
    const poster = (await site()).media.get(m.poster);
    const img = poster ? imageFor(poster) : undefined;
    return img ? img.width / img.height : 16 / 9;
  }
  return 16 / 9;
}

/**
 * Greedy row builder. `target` is the sum of aspect ratios that fills one full row (e.g. 3 means
 * "three 1:1 photos" or "one 2:1 and two 1:2 photos"). A row closes once adding the next photo
 * would overshoot the target by more than it undershoots. The last row may be short; PhotoRows
 * keeps it at the same height as a full row, aligned to the left edge.
 */
export function chunkRows<T>(items: T[], ratios: number[], target: number): { items: T[]; sum: number; full: boolean }[] {
  const rows: { items: T[]; sum: number; full: boolean }[] = [];
  let cur: T[] = [];
  let sum = 0;
  items.forEach((item, i) => {
    const r = ratios[i];
    if (cur.length && Math.abs(sum + r - target) > Math.abs(sum - target) && sum >= target * 0.6) {
      rows.push({ items: cur, sum, full: true });
      cur = [];
      sum = 0;
    }
    cur.push(item);
    sum += r;
  });
  if (cur.length) rows.push({ items: cur, sum, full: sum >= target * 0.8 });
  return rows;
}
