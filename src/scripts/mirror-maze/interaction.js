/**
 * The Mirror Maze figure: a still picture first, then, when the visitor asks for it, the mirror room itself. Inside is the main view:
 * drag to look, step forward to walk. The view from above shows how the room is laid out, and leads back to the same spot inside.
 */
import { beginSession } from '../viewer3d/session.js';

const WORDS = { start: 'That is you. Drag to look around.', path: '', mirror: 'That one is a mirror.', 'dead end': 'A dead end. Turn around.', finish: 'You found the way through.' };

export function mountMaze(root, loadViewer = () => import('./viewer.js')) {
  const q = (s) => root.querySelector(s); let canvas = q('[data-canvas]'), viewer, abort = new AbortController(), end = () => {}, loading = false, failed = false, top = false;
  const start = q('[data-start]'), step = q('[data-step]'), above = q('[data-above]'), message = q('[data-message]'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const probe = document.createElement('canvas').getContext('webgl2'), has3d = !!probe && typeof DecompressionStream !== 'undefined'; probe?.getExtension('WEBGL_lose_context')?.loseContext(); if (!has3d) root.classList.add('plain');

  const say = (text = '') => { message.textContent = text; message.classList.toggle('on', !!text); };
  const name = () => canvas.setAttribute('aria-label', top ? 'The mirror room from above, with the visitor standing in it.' : 'Inside the mirror room. Left and right arrow keys look around, up steps forward, down turns round.');
  function view(v) {
    if (!viewer || v === top) return; top = v; if (v) say(); viewer.above(v); if (v) say(); root.classList.toggle('top', v); above.textContent = v ? 'Back inside' : 'View from above'; name();
    if (!calm.matches) canvas.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
  }

  /** A canvas whose graphics were lost cannot be used again, so it is replaced. */
  const renew = () => { const fresh = canvas.cloneNode(); fresh.tabIndex = -1; canvas.replaceWith(fresh); canvas = fresh; };
  /** The picture returns and the model's memory is given back. */
  const close = () => { end(); abort.abort(); const old = viewer; viewer = undefined; old?.destroy(); top = false; root.classList.remove('live', 'top'); above.textContent = 'View from above'; say(); renew(); name(); start.disabled = false; start.textContent = 'Explore in 3D'; };
  async function open() {
    if (loading || viewer) return; loading = true; start.disabled = true; start.textContent = 'Loading the model…'; const { signal } = (abort = new AbortController()); end = beginSession(root, close);
    try {
      const { createViewer } = await loadViewer(); viewer = await createViewer(canvas, { url: root.dataset.model, small: matchMedia('(pointer: coarse)').matches, signal, fresh: failed, onLost: close, changed: (s) => say(WORDS[s]) });
      failed = false; viewer.render(); root.classList.add('live'); canvas.tabIndex = 0; canvas.focus({ preventScroll: true });
    } catch (error) { if (!signal.aborted) { console.error(error); failed = true; end(); renew(); say(); start.disabled = false; start.textContent = 'The model did not load. Try again'; } }
    loading = false;
  }

  start.addEventListener('click', open); step.addEventListener('click', () => viewer?.step()); above.addEventListener('click', () => view(!top)); name();
  return { get viewer() { return viewer; }, get top() { return top; }, open, view, close };
}
