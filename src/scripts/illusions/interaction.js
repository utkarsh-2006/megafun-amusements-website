/**
 * An illusion figure: a still picture first, then, when the visitor asks for it, the illusion itself. It opens at the viewpoint, exactly as the
 * picture shows it; one button plays the illusion, the other shows how it is built. Words for each illusion are here, its drawing in its own viewer.
 */
import { beginSession } from '../viewer3d/session.js';

export const ILLUSIONS = {
  'ames-room': {
    load: () => import('./ames-room.js'),
    start: 'Both people are the same height.', outside: 'The left corner is much farther away.',
    look: 'See the real room', back: 'Back to the viewpoint',
    inside: 'The Ames Room from its viewpoint: one person looks tiny, the other looks like a giant.', built: 'The real, slanted Ames Room from outside, with both people at their true height. Arrow keys turn it.',
  },
  'beuchet-chair': {
    load: () => import('./beuchet-chair.js'),
    start: 'Both people are the same height.', playing: 'The seat stands well behind the legs.', outside: 'The seat is bigger and farther away than it looks.',
    look: 'See how it works', back: 'Back to the viewpoint',
    inside: 'The Beuchet Chair from its viewpoint: a tiny person seems to sit on an ordinary chair beside a giant.', built: 'The two separate parts of the Beuchet Chair from outside, with both people at their true height. Arrow keys turn it.',
  },
  'tilt-room': {
    load: () => import('./tilt-room.js'),
    start: 'The room looks level.', playing: 'The guest is upright.', outside: 'The whole room is built on a slant.',
    look: 'See the whole room', back: 'Back to the viewpoint',
    inside: 'The Tilt Room from its viewpoint: the room looks level and the guest seems to lean far forward without falling.', built: 'The whole Tilt Room from outside, resting on a slant, with the guest standing upright inside. Arrow keys turn it.',
  },
  'face-swap-illusion': {
    load: () => import('./face-swap.js'),
    start: 'Two guests share one face.', playing: 'One step back, and the faces no longer match.', outside: 'The mirrors show one guest, the gaps show the other.', again: 'Step in again',
    look: 'See how it works', back: 'Back to the mirrors',
    inside: 'The Face Swap Illusion as a guest at the mirrors sees it: level mirror strips show one guest, the gaps between them show the other, and the two share one face.', built: 'The Face Swap Illusion from outside: one guest on each side of the level mirror strips. Arrow keys turn it.',
  },
  'clone-room': {
    load: () => import('./clone-room.js'),
    start: 'One guest, seen all around.', playing: 'Every reflection turns too.', outside: 'There is only one guest. Two mirrors do the rest.',
    look: 'See how it works', back: 'Back to the viewpoint',
    inside: 'The Clone Room from its viewpoint: one guest in front of two mirrors is seen again and again, standing all around a table.', built: 'The Clone Room from outside: two mirrors meet in a corner, with one guest and one piece of a table between them. Arrow keys turn it.',
  },
  'kaleidoscope-illusion': {
    load: () => import('./kaleidoscope.js'),
    start: 'One guest, looking in.', playing: 'Every reflection moves too.', outside: 'There is only one guest. Three mirrors do the rest.',
    look: 'See how it works', back: 'Back to the viewpoint',
    inside: 'The Kaleidoscope from its viewpoint: one guest looks in through a triangle of mirrors and is repeated all around it.', built: 'The Kaleidoscope from outside: three long mirrors face each other, with one guest looking in at the far end. Arrow keys turn it.',
  },
  'head-on-a-platter': {
    load: () => import('./head-on-a-platter.js'),
    start: 'A head, and no body below.', playing: 'The head looks around.', outside: 'Two mirrors hide the guest.',
    look: 'See how it works', back: 'Back to the viewpoint',
    inside: 'The Head on a Platter from its viewpoint: a guest’s head seems to rest on a golden platter, and under the table only the floor and the walls can be seen.', built: 'The Head on a Platter with its two mirrors turned to clear glass: the guest kneels under the table, behind them. Arrow keys turn it.',
  },
};

export function mountIllusion(root, illusion = ILLUSIONS[root.dataset.illusion]) {
  const q = (s) => root.querySelector(s); let canvas = q('[data-canvas]'), viewer, abort = new AbortController(), end = () => {}, loading = false, failed = false, outside = false;
  const start = q('[data-start]'), play = q('[data-play]'), look = q('[data-look]'), message = q('[data-message]'), labels = [...root.querySelectorAll('[data-label]')];
  const probe = document.createElement('canvas').getContext('webgl2'), has3d = !!probe && typeof DecompressionStream !== 'undefined'; probe?.getExtension('WEBGL_lose_context')?.loseContext(); if (!has3d) root.classList.add('plain');

  const say = (text = '') => { message.textContent = text; message.classList.toggle('on', !!text); };
  const show = (v) => { outside = v; root.classList.toggle('outside', v); look.textContent = v ? illusion.back : illusion.look; canvas.setAttribute('aria-label', v ? illusion.built : illusion.inside); canvas.tabIndex = v ? 0 : -1; };
  const view = (v) => { if (!viewer || v === outside) return; show(v); viewer.outside(v); say(v ? illusion.outside : illusion.start); };
  /** Labels follow their points in the room, and stay inside the stage. */
  const placed = (at) => { root.classList.toggle('labelled', at.on); if (!at.on) return; if (at.exact) { for (const l of labels) { const [x, y] = at[l.dataset.label]; l.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; } return; } const w = canvas.clientWidth, h = canvas.clientHeight; for (const l of labels) { const [x, y] = at[l.dataset.label], half = l.offsetWidth / 2 + 8; l.style.transform = `translate(${Math.min(w - half, Math.max(half, x * w)).toFixed(1)}px, ${(y * h).toFixed(1)}px) translate(-50%, ${l.dataset.side === 'above' ? '-130%' : '45%'})`; } };

  /** The size of each label, and what labels must keep clear of, for a viewer that finds their places itself. */
  const around = () => { const s = canvas.getBoundingClientRect(), at = (e) => { const r = e.getBoundingClientRect(); return [r.left - s.left, r.top - s.top, r.right - s.left, r.bottom - s.top]; }; return { sizes: labels.map((l) => [l.offsetWidth, l.offsetHeight]), keep: [message, play, look].filter((e) => e.offsetWidth).map(at) }; };
  /** A figure whose button does and undoes one thing says which it will do next. */
  const name = play.textContent, next = (away) => { if (illusion.again) play.textContent = away ? illusion.again : name; };
  /** A canvas whose graphics were lost cannot be used again, so it is replaced. */
  const renew = () => { const fresh = canvas.cloneNode(); canvas.replaceWith(fresh); canvas = fresh; };
  /** The picture returns and the model's memory is given back. */
  const close = () => { end(); abort.abort(); const old = viewer; viewer = undefined; old?.destroy(); root.classList.remove('live', 'labelled'); say(); renew(); show(false); next(false); start.disabled = false; start.textContent = 'Explore in 3D'; };
  async function open() {
    if (loading || viewer) return; loading = true; start.disabled = true; start.textContent = 'Loading the model…'; const { signal } = (abort = new AbortController()); end = beginSession(root, close);
    try {
      const { createViewer } = await illusion.load(), { model: url, people: peopleUrl } = root.dataset; viewer = await createViewer(canvas, { url, peopleUrl, signal, fresh: failed, onLost: close, placed, around });
      failed = false; viewer.render(); root.classList.add('live'); say(illusion.start); play.focus({ preventScroll: true });
    } catch (error) { if (!signal.aborted) { console.error(error); failed = true; end(); renew(); show(false); say(); start.disabled = false; start.textContent = 'The model did not load. Try again'; } }
    loading = false;
  }

  start.addEventListener('click', open); play.addEventListener('click', () => { const played = viewer?.play(); next(played); if (outside) return; if (played) say(illusion.playing); else if (illusion.again) say(illusion.start); }); look.addEventListener('click', () => view(!outside)); show(false);
  return { get viewer() { return viewer; }, get outside() { return outside; }, open, view, close };
}
