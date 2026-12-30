/**
 * The two views of the Infinity Tunnel figure: the whole installation from outside, and the view from one fixed spot on the walkway inside.
 * Pictures come first and both views work with pictures alone; the 3D model takes their place only when the visitor asks for it.
 */
import { beginSession } from '../viewer3d/session.js';

export function mountTunnel(root, loadViewer = () => import('./viewer.js')) {
  const q = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)];
  let canvas = q('[data-canvas]'), viewer, abort = new AbortController(), end = () => {}, loading = false, failed = false, view = 'outside';
  const calm = matchMedia('(prefers-reduced-motion: reduce)'); let playing = !calm.matches;
  const start = q('[data-start]'), spin = q('[data-spin]'), message = q('[data-message]'), live = q('[data-live]'), views = all('[data-view]'), shots = all('[data-shot]');
  const probe = document.createElement('canvas').getContext('webgl2'), has3d = !!probe && typeof DecompressionStream !== 'undefined'; probe?.getExtension('WEBGL_lose_context')?.loseContext(); if (!has3d) root.classList.add('plain');

  /** A picture that waits with its address in data-*; resolves when it can be shown. */
  const fetchPicture = (box) => {
    const img = box.querySelector('img'); if (img.dataset.src) { box.querySelectorAll('[data-srcset]').forEach((s) => { s.srcset = s.dataset.srcset; delete s.dataset.srcset; }); img.src = img.dataset.src; delete img.dataset.src; } else if (img.complete && !img.naturalWidth) { const s = img.src; img.removeAttribute('src'); img.src = s; }
    return img.decode();
  };
  const say = (text = '') => { message.textContent = text; message.classList.toggle('on', !!text); };
  const label = () => { spin.textContent = playing ? 'Pause rotation' : 'Resume rotation'; };
  const name = () => canvas.setAttribute('aria-label', view === 'inside' ? 'Inside the Infinity Tunnel, standing on the walkway. Arrow keys look around, Home looks along the walkway.' : 'Interactive 3D model of the Infinity Tunnel. Arrow keys turn the model, plus and minus zoom, Home returns to the opening view.');

  function choose(next) {
    if (next === view) return; view = next; say(); views.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === next))); root.classList.toggle('inside', next === 'inside'); name();
    live.textContent = next === 'inside' ? 'Inside View: standing on the walkway, facing the far curtain.' : 'Outside View: the whole installation.';
    viewer?.show(next); const box = shots.find((s) => s.dataset.shot === next), show = () => { if (view === next) shots.forEach((s) => s.classList.toggle('on', s === box)); };
    return fetchPicture(box).then(show, () => { if (view === next && !viewer) say('That picture did not load. Choose the view again to retry.'); });
  }
  function turn(v) { playing = v; label(); viewer?.spin(v); live.textContent = v ? 'The tunnel is turning.' : 'The tunnel is standing still.'; }

  /** A canvas whose graphics were lost cannot be used again, so it is replaced. */
  const renew = () => { const fresh = canvas.cloneNode(); fresh.tabIndex = -1; canvas.replaceWith(fresh); canvas = fresh; };
  /** The pictures return, in the same view, and the model's memory is given back. */
  const close = () => { end(); abort.abort(); const old = viewer; viewer = undefined; old?.destroy(); root.classList.remove('live'); renew(); start.disabled = false; start.textContent = 'Explore in 3D'; };
  async function open() {
    if (loading || viewer) return; loading = true; start.disabled = true; start.textContent = 'Loading the model…'; const { signal } = (abort = new AbortController()); end = beginSession(root, close);
    try {
      const { createViewer } = await loadViewer(); viewer = await createViewer(canvas, { url: root.dataset.model, inside: view === 'inside', playing, signal, fresh: failed, onLost: close });
      failed = false; viewer.show(view, true); viewer.spin(playing); viewer.draw(); root.classList.add('live'); canvas.tabIndex = 0; canvas.focus({ preventScroll: true });
    } catch (error) { if (!signal.aborted) { console.error(error); failed = true; end(); renew(); start.disabled = false; start.textContent = 'The model did not load. Try again'; } }
    loading = false;
  }

  start.addEventListener('click', open); spin.addEventListener('click', () => turn(!playing)); views.forEach((b) => b.addEventListener('click', () => choose(b.dataset.view)));
  q('[data-reset]').addEventListener('click', () => viewer?.home()); all('[data-zoom]').forEach((b) => b.addEventListener('click', () => viewer?.zoom(Number(b.dataset.zoom)))); label();
  return { get view() { return view; }, get playing() { return playing; }, get viewer() { return viewer; }, open, choose, turn, close };
}
