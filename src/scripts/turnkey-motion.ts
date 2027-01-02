/**
 * Turnkey & Engineering only (owner, 1 Jan 2027: "Recommended" motion direction). No library, no scroll
 * listener and no frame loop: pointer events set a few custom properties, CSS transitions do the rest and
 * stop by themselves. Styles live with their markup (PhaseBands.astro, turnkey-engineering/index.astro).
 *
 *   data-strips   the strip under the mouse lifts and tilts towards the pointer's height within it
 *   data-sheet    the venue drawing arrives once: plan first, then the building; afterwards the original alone
 *   data-drift    the film's picture leans a few pixels towards the mouse
 *
 * Touch never triggers the pointer effects. Without this script, or under reduced motion, nothing is hidden.
 */
const clamp = (v: number) => Math.max(-1, Math.min(1, v));
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

for (const set of document.querySelectorAll<HTMLElement>('[data-strips]')) {
  const bands = [...set.querySelectorAll<HTMLElement>('.phase-band')];
  const aim = (active?: HTMLElement) => bands.forEach((b) => b.classList.toggle('is-lifted', b === active));
  set.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      // The bands' own boxes never move, so a raised edge cannot take the pointer from its neighbour.
      const band = bands.find((b) => {
        const r = b.getBoundingClientRect();
        return e.clientY >= r.top && e.clientY < r.bottom;
      });
      if (band) {
        const r = band.getBoundingClientRect();
        band.style.setProperty('--n', clamp(((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      }
      aim(band);
    },
    { passive: true },
  );
  set.addEventListener('pointerleave', () => aim());
  set.addEventListener('pointercancel', () => aim());
}

for (const frame of document.querySelectorAll<HTMLElement>('[data-drift]')) {
  const lean = (x: number, y: number) => {
    frame.style.setProperty('--dx', x.toFixed(3));
    frame.style.setProperty('--dy', y.toFixed(3));
  };
  frame.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      const r = frame.getBoundingClientRect();
      lean(clamp(((e.clientX - r.left) / r.width) * 2 - 1), clamp(((e.clientY - r.top) / r.height) * 2 - 1));
      frame.classList.add('is-leaning');
    },
    { passive: true },
  );
  const rest = () => {
    frame.classList.remove('is-leaning');
    lean(0, 0);
  };
  frame.addEventListener('pointerleave', rest);
  frame.addEventListener('pointercancel', rest);
}

const picture = document.querySelector<HTMLElement>('[data-sheet] picture');
const art = picture?.querySelector('img');
if (picture && art && !reduce.matches && 'IntersectionObserver' in window && picture.getBoundingClientRect().bottom > 0) {
  // A blank sheet over the drawing, then copies of the same picture that each show one region of it.
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.setAttribute('aria-hidden', 'true');
  const copy = (region: string) => {
    const c = new Image();
    c.alt = '';
    c.className = `sheet-${region}`;
    c.src = art.currentSrc;
    return c;
  };
  const clear = () => sheet.remove();
  const loaded = new Promise<void>((ok) => {
    if (art.complete && art.currentSrc) ok();
    else {
      art.addEventListener('load', () => ok(), { once: true });
      art.addEventListener('error', clear, { once: true });
    }
  });
  picture.append(sheet);
  loaded.then(() => sheet.append(copy('title')));

  const play = async () => {
    await loaded;
    // Copies are made now, from whichever file the browser is showing at this size.
    const layers = ['title', 'plan', 'venue'].map(copy);
    await Promise.all(layers.map((l) => l.decode()));
    sheet.replaceChildren(...layers);
    void sheet.offsetWidth;
    layers[2].addEventListener('transitionend', (e) => e.propertyName === 'transform' && clear());
    setTimeout(clear, 2500);
    sheet.classList.add('is-drawn');
  };
  // Most of the sheet on screen (the plan is at its foot), or a short pause on part of it.
  let pause = 0;
  const seen = new IntersectionObserver(
    ([e]) => {
      clearTimeout(pause);
      const start = () => {
        seen.disconnect();
        play().catch(clear);
      };
      if (!e.isIntersecting && e.boundingClientRect.top < 0) {
        seen.disconnect();
        clear();
      } else if (e.intersectionRatio >= 0.62) start();
      else if (e.intersectionRatio >= 0.3) pause = window.setTimeout(start, 250);
    },
    { threshold: [0, 0.3, 0.62] },
  );
  seen.observe(picture);
  reduce.addEventListener('change', clear, { once: true });
}
