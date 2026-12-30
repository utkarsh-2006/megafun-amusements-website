/**
 * Motion choreography. Purposeful, small, and entirely optional:
 * - never runs under prefers-reduced-motion (content is simply visible)
 * - without JS nothing is hidden (html.motion-ok is only set by the inline head script)
 *
 * Hooks (data attributes):
 *   data-reveal              fade/rise in when scrolled into view (batched)
 *   data-hero-line           hero headline lines, staggered on load
 *   data-draw                SVG path drawn on load (hero ribbon)
 *   data-draw-scroll         SVG path drawn as its section scrolls through
 *   data-parallax="0.12"     subtle vertical drift relative to scroll
 *   data-hero-stage / -scene  the hero artwork tilts slightly with a mouse, as one rigid plane
 *   data-progress            element scaled on X with section scroll progress
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

declare global {
  interface Window {
    __mfMotion?: boolean;
  }
}

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reduce) {
  root.classList.remove('motion-ok');
} else {
  window.__mfMotion = true;
  gsap.registerPlugin(ScrollTrigger);
  const ease = 'expo.out';

  // Hero: headline lines then supporting elements.
  const lines = gsap.utils.toArray<HTMLElement>('[data-hero-line]');
  if (lines.length) {
    gsap.fromTo(lines, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.09, ease, delay: 0.05 });
  }

  // Ribbon paths drawn once on load.
  for (const path of gsap.utils.toArray<SVGPathElement>('[data-draw]')) {
    const len = path.getTotalLength();
    gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', delay: 0.2 });
  }

  // Hero scene: the whole artwork is one plane, turned a few degrees towards the pointer. Its pivot
  // (transform-origin, HeroScene.astro) sits at the audience, so the screen and T-Rex travel furthest.
  // Mouse on desktop layouts only; gsap.matchMedia resets it if the layout or motion setting changes.
  const stage = document.querySelector<HTMLElement>('[data-hero-stage]');
  const scene = stage?.querySelector<HTMLElement>('[data-hero-scene]');
  if (stage && scene) {
    gsap.matchMedia().add('(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      gsap.set(scene, { transformPerspective: 1400, willChange: 'transform' });
      const to = (prop: string) => gsap.quickTo(scene, prop, { duration: 1.1, ease: 'power3.out' });
      const [turn, tip, x, y] = [to('rotationY'), to('rotationX'), to('x'), to('y')];
      const aim = (nx: number, ny: number) => {
        turn(nx * 2.6);
        tip(ny * -1.8);
        x(nx * -6);
        y(ny * -4);
      };
      const move = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        const r = stage.getBoundingClientRect();
        aim(gsap.utils.clamp(-1, 1, ((e.clientX - r.left) / r.width) * 2 - 1), gsap.utils.clamp(-1, 1, ((e.clientY - r.top) / r.height) * 2 - 1));
      };
      const rest = () => aim(0, 0);
      stage.addEventListener('pointermove', move, { passive: true });
      stage.addEventListener('pointerleave', rest);
      return () => {
        stage.removeEventListener('pointermove', move);
        stage.removeEventListener('pointerleave', rest);
      };
    });
  }

  // Paths drawn with scroll (process track).
  for (const path of gsap.utils.toArray<SVGPathElement>('[data-draw-scroll]')) {
    const len = path.getTotalLength();
    gsap.fromTo(
      path,
      { strokeDasharray: len, strokeDashoffset: len },
      { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: path.closest('section') ?? path, start: 'top 70%', end: 'bottom 60%', scrub: 0.6 } },
    );
  }

  for (const bar of gsap.utils.toArray<HTMLElement>('[data-progress]')) {
    gsap.fromTo(
      bar,
      { scaleX: 0 },
      { scaleX: 1, ease: 'none', transformOrigin: 'left center', scrollTrigger: { trigger: bar.closest('section') ?? bar, start: 'top 65%', end: 'bottom 70%', scrub: 0.5 } },
    );
  }

  for (const el of gsap.utils.toArray<HTMLElement>('[data-parallax]')) {
    const amount = Number(el.dataset.parallax) || 0.1;
    gsap.fromTo(
      el,
      { yPercent: -amount * 50 },
      { yPercent: amount * 50, ease: 'none', scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  }

  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease, overwrite: true }),
  });

  // Fonts and images can change layout after load; keep trigger positions accurate.
  window.addEventListener('load', () => ScrollTrigger.refresh());
}
