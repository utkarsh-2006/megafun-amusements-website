/**
 * Second loading stage for any attraction viewer: sharp pictures for the scene a visitor chooses, over a light model that is already complete.
 * Knows nothing about an attraction or about WebGL. The viewer gives it the list of scenes, the addresses, and how to put a picture on the graphics card.
 *
 * - A picture fades in over the light one (`level`), so nothing pops, and fades out again before its memory is released.
 * - Kept in memory: the chosen scene and the one before it (`keep: 0` for the chosen scene only). Everything else is released.
 * - The light picture is never removed. A failed download therefore costs nothing but sharpness, and `retry()` asks again.
 * - Downloads go through the browser's own cache, so a released scene or a later visit does not download again.
 */
const smooth = (t) => t * t * (3 - 2 * t);

/** Fetches a file; gives up when nothing has arrived for `stall` milliseconds, however long the whole file takes. */
export async function fetchFile(url, { signal, stall = 15000, cache = 'default' } = {}) {
  const ctrl = new AbortController(), stop = () => ctrl.abort(signal?.reason); if (signal?.aborted) stop(); signal?.addEventListener('abort', stop);
  let timer; const alive = () => { clearTimeout(timer); timer = setTimeout(() => ctrl.abort(new Error('The download stalled')), stall); };
  try {
    alive(); const res = await fetch(url, { signal: ctrl.signal, cache }); if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    if (!res.body) return new Uint8Array(await res.arrayBuffer());
    const parts = [], reader = res.body.getReader(); let size = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; alive(); parts.push(value); size += value.length; }
    const out = new Uint8Array(size); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out;
  } finally { clearTimeout(timer); signal?.removeEventListener('abort', stop); }
}

/**
 * @param o.scenes  scene name -> { main: [part], also: [part] }. main: what the scene is about, first in the queue. also: its surroundings.
 * @param o.urls    part -> address of its sharp picture
 * @param o.decode  (bytes) -> Promise of a bitmap
 * @param o.upload  (bitmap) -> an iterator that puts a part of the picture on the graphics card at each step and returns the texture: one step a frame, so a large picture never holds up the camera
 * @param o.free    (texture) -> void
 * @param o.changed asks the viewer for a new frame
 * @param o.onStatus ({ scene, state: 'light' | 'loading' | 'ready' | 'failed', done, total }) -> void
 * @param o.small   load only `main` (small screens)
 */
export function createDetail({ scenes, urls, decode, upload, free, changed = () => {}, onStatus = () => {}, small = false, keep = 1, parallel = 3, retries = 1, wait = 800, stall = 15000, fade = 600, linger = 1500, fetcher = fetchFile, now = () => performance.now() }) {
  const parts = new Map(), partsOf = (s) => { const v = scenes[s]; return v ? [...v.main, ...(small ? [] : v.also || [])].filter((n) => urls[n]) : []; };
  let current = null, before = [], need = [], running = 0, dead = false, told = '', bytes = 0, timer;
  const kept = (n) => need.includes(n) || before.includes(n);
  const tell = () => {
    if (dead) return; const st = need.map((n) => parts.get(n)?.state), done = st.filter((s) => s === 'ready').length;
    const state = !need.length ? 'light' : done === need.length ? 'ready' : st.some((s) => s === 'waiting' || s === 'loading' || s === 'decoded') ? 'loading' : 'failed', s = `${current} ${state} ${done}`;
    if (s !== told) { told = s; onStatus({ scene: current, state, done, total: need.length }); }
  };
  const pause = (ms, signal) => new Promise((ok, no) => { const t = setTimeout(ok, ms); signal.addEventListener('abort', () => { clearTimeout(t); no(signal.reason); }, { once: true }); });
  async function get(n, p) {
    p.state = 'loading'; const { signal } = p.ctrl;
    for (let i = 0; ; i++) {
      try {
        const b = await fetcher(urls[n], { signal, stall, cache: i || p.again ? 'reload' : 'default' }), pic = await decode(b);
        if (dead || signal.aborted) { pic.close?.(); return; } bytes += b.length; p.pic = pic; p.state = 'decoded'; changed(); return;
      } catch (e) {
        if (dead || signal.aborted) return;
        if (i >= retries) { p.state = 'failed'; p.error = e; return; }
        try { await pause(wait * 2 ** i, signal); } catch { return; }
      }
    }
  }
  function pump() {
    for (const n of need) { if (running >= parallel) break; const p = parts.get(n); if (p.state !== 'waiting') continue; running++; get(n, p).finally(() => { running--; if (dead) return; tell(); pump(); }); }
    tell();
  }
  const drop = (n, p) => { p.ctrl.abort(); p.job?.return?.(); p.pic?.close?.(); if (p.tex) free(p.tex); parts.delete(n); };
  const add = () => { for (const n of need) { const p = parts.get(n); if (!p) parts.set(n, { state: 'waiting', k: 0, tex: null, ctrl: new AbortController() }); else p.leave = 0; } };
  return {
    /** the visitor chose a scene; a name without sharp pictures (an overview) keeps the light model */
    want(scene) {
      if (dead) return; if (scene === current) return this.retry(); const last = need; current = scene; need = partsOf(scene); before = keep ? last : [];
      for (const [n, p] of parts) { if (need.includes(n)) continue; if (p.tex) { if (!kept(n)) p.leave ||= now() + linger; } else drop(n, p); }     // what has not arrived is no longer wanted
      add(); pump(); clearTimeout(timer); if ([...parts.values()].some((p) => p.leave)) timer = setTimeout(changed, linger + 20);      // a resting viewer draws nothing, so it is woken to let go
    },
    retry() { for (const n of need) { const p = parts.get(n); if (p?.state === 'failed') { p.state = 'waiting'; p.again = true; } } pump(); },
    /** once per frame: at most one new picture goes to the graphics card, fades move on, faded-out pictures are released. True while something still changes. */
    advance(t = now()) {
      let busy = false, sent = false;
      for (const [n, p] of parts) {
        if (p.state === 'decoded') { if (sent) { busy = true; continue; } sent = busy = true; p.job ||= upload(p.pic); const step = p.job.next(); if (!step.done) continue; p.tex = step.value; p.job = null; p.pic.close?.(); p.pic = null; p.state = 'ready'; p.from = t; p.k = 0; tell(); continue; }
        if (!p.tex) continue;
        if (p.leave && t >= p.leave) { if (!p.out) { p.out = true; p.from = t - (1 - p.k) * fade; } p.k = 1 - Math.min(1, (t - p.from) / fade); if (p.k <= 0) drop(n, p); busy = true; continue; }
        if (p.out) { p.out = false; p.from = t - p.k * fade; }
        if (p.k < 1) { p.k = Math.min(1, (t - p.from) / fade); busy = true; }
      }
      return { busy, sent };
    },
    /** the sharp picture of a part and how far it has faded in (0 to 1), or null while there is only the light one */
    level(n) { const p = parts.get(n); return p?.tex ? { tex: p.tex, k: smooth(p.k) } : null; },
    get stats() { return { scene: current, held: [...parts].filter(([, p]) => p.tex).map(([n]) => n), waiting: running, bytes, settled: [...parts.values()].every((p) => (p.tex ? p.k === 1 && !p.leave : p.state === 'failed')) }; },
    destroy() { dead = true; clearTimeout(timer); for (const [n, p] of [...parts]) drop(n, p); },
  };
}
