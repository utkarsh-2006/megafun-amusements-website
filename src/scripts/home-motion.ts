/**
 * Homepage only (owner, 2 Jan 2027). No library and nothing that runs for ever. Styles live with their markup.
 *
 *   data-rows      the category row under the mouse, or focused by keyboard, lifts (CategoryRows.astro)
 *   data-journey   the room drawing and its phases, on one timeline (ProjectJourney.astro, RoomDrawing.astro)
 *
 * Touch never triggers the pointer effects. Without this script, or under reduced motion, nothing is hidden
 * and the drawing is finished.
 */
export {}; // A module, so its names stay its own.

const clamp = (v: number) => Math.max(-1, Math.min(1, v));
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

for (const set of document.querySelectorAll<HTMLElement>('[data-rows]')) {
  const rows = [...set.querySelectorAll<HTMLElement>(':scope > li')];
  const aim = (active?: HTMLElement | null, x = 0, y = 0) => {
    const row = active?.dataset.row === 'link' ? active : undefined;
    rows.forEach((r) => r.classList.toggle('is-lifted', r === row));
    row?.style.setProperty('--x', x.toFixed(3));
    row?.style.setProperty('--y', y.toFixed(3));
  };
  set.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      // The rows' own boxes never move, so a raised edge cannot take the pointer from its neighbour.
      for (const row of rows) {
        const r = row.getBoundingClientRect();
        if (e.clientY < r.top || e.clientY >= r.bottom) continue;
        return aim(row, clamp(((e.clientX - r.left) / r.width) * 2 - 1), clamp(((e.clientY - r.top) / r.height) * 2 - 1));
      }
      aim();
    },
    { passive: true },
  );
  set.addEventListener('pointerleave', () => aim());
  set.addEventListener('pointercancel', () => aim());
  set.addEventListener('focusin', (e) => {
    const link = e.target as HTMLElement;
    if (link.matches(':focus-visible')) aim(link.closest('li'));
  });
  set.addEventListener('focusout', () => aim());
}

/*
 * The room taking shape. Time is counted in stages: 0 is the bare grid, 1 the end of the first stage, 6 the finished
 * room. Every part below is a pure function of that one number, so the drawing and the phases cannot fall out of
 * step, any moment can be shown, and moving between two moments passes through everything in between.
 */
const SECONDS_PER_STAGE = 1.3;
type Keys = [time: number, value: number][];
const ease = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2);
const valueAt = (keys: Keys, t: number) => {
  const next = keys.findIndex(([at]) => at > t);
  if (next === 0) return keys[0][1];
  if (next < 0) return keys[keys.length - 1][1];
  const [a, from] = keys[next - 1];
  const [b, to] = keys[next];
  return from + (to - from) * ease((t - a) / (b - a));
};

/** What moves: `o` opacity, `d` line still to draw, `away` distance from its place (1 = set apart), `on` lights. */
type Track = { o?: Keys; d?: Keys; away?: Keys; on?: Keys };
const draw = (from: number, to: number): Keys => [[from, 1], [to, 0]];
const fade = (from: number, to: number): Keys => [[from, 0], [to, 1]];
const score: Record<string, Track> = {
  // Plan. The floor is set out and the space sketched; then volumes rise on it, beside two alternatives.
  grid: { o: [[0, 0.55], [3.5, 0.55], [4.4, 0]] },
  foot: { d: draw(0, 0.7), o: [[0, 1], [4.3, 1], [4.8, 0]] },
  'idea-up': { d: draw(0.35, 0.8) },
  'idea-top': { d: draw(0.6, 1) },
  idea: { o: [[0, 1], [1.9, 1], [2.5, 0]] },
  pick: { o: [[0, 1], [2.5, 1], [3.2, 0]] },
  other: { o: [[1.3, 0], [1.9, 1], [2.05, 1], [2.6, 0]] },
  // Develop. The chosen volumes become line work; then each part is made, set apart above its own outline.
  wire: { o: [[0, 1], [3.2, 1], [4, 0.45], [4.3, 0.45], [4.9, 0]] },
  solid: { on: fade(5.05, 5.85) },
  // Deliver. The parts settle into place (below), and the lights come up.
  lit: { o: fade(5.05, 5.7) },
  beam: { o: fade(5.3, 5.95) },
};
[['pick-0', 1.05], ['pick-1', 1.15], ['pick-2', 1.25], ['pick-screen', 1.35]].forEach(([k, t]) => {
  score[k] = { o: fade(+t, +t + 0.5), away: [[+t, 1], [+t + 0.6, 0]] };
});
for (let i = 0; i < 10; i++) score[`axis-${i}`] = { d: draw(2 + i * 0.045, 2.5 + i * 0.045) };
['line-0', 'line-1', 'line-2', 'line-screen', 'line-seats-0', 'line-seats-1', 'line-seats-2'].forEach((k, i) => {
  score[k] = { d: draw(2.2 + i * 0.05, 2.7 + i * 0.05) };
});
// Made and set down in building order.
['floor', 'wall-b', 'wall-a', 'deck-0', 'deck-1', 'deck-2', 'screen', 'seats-0', 'seats-1', 'seats-2'].forEach((k, i) => {
  const made = 3 + i * 0.04;
  const down = 4 + i * 0.045;
  score[k] = { o: fade(made, made + 0.5), away: [[made, 1.25], [made + 0.6, 1], [down, 1], [down + 0.58, 0]] };
});

for (const el of document.querySelectorAll<HTMLElement>('[data-journey]')) {
  const room = el.querySelector<SVGSVGElement>('.room')!;
  const phases = [...el.querySelectorAll<HTMLElement>('.phase')];
  const steps = [...el.querySelectorAll<HTMLElement>('[data-step]')];
  const last = steps.length;
  const parts = [...room.querySelectorAll<SVGElement>('[data-k]')].map((node) => ({ node, track: score[node.dataset.k!], off: (node.dataset.off ?? '0 14').split(' ').map(Number) }));

  const button = el.querySelector<HTMLButtonElement>('[data-replay]');

  let time = last;
  let held = 0;
  /** How present the drawing is (1: fully). Before a replay it clears to 0, then the sequence begins again. */
  let presence = 1;
  let clearing = false;
  /** Running the sequence, as opposed to travelling to a stage; and whether the visitor paused it. */
  let playing = false;
  let paused = false;
  const show = (t: number) => {
    time = t;
    for (const { node, track, off } of parts) {
      if (track.o) node.style.opacity = valueAt(track.o, t).toFixed(3);
      if (track.d) node.style.setProperty('--d', valueAt(track.d, t).toFixed(4));
      if (track.on) node.style.setProperty('--on', valueAt(track.on, t).toFixed(3));
      if (track.away) {
        const k = valueAt(track.away, t);
        node.style.transform = k ? `translate(${(off[0] * k).toFixed(2)}px, ${(off[1] * k).toFixed(2)}px)` : 'none';
      }
    }
    room.style.opacity = presence.toFixed(3);
    phases.forEach((p, i) => p.style.setProperty('--p', (presence * Math.max(0, Math.min(1, t / 2 - i))).toFixed(4)));
    const now = clearing ? 0 : Math.ceil(t);
    steps.forEach((li, i) => {
      li.classList.toggle('is-past', i + 1 < now);
      li.classList.toggle('is-now', i + 1 === now);
    });
  };
  const hold = (n: number) => {
    held = n;
    steps.forEach((li, i) => li.firstElementChild?.setAttribute('aria-pressed', String(i + 1 === n)));
  };

  const label = () => {
    button?.classList.toggle('is-playing', playing);
    button?.setAttribute('aria-label', playing ? 'Pause animation' : time >= last || held ? 'Replay animation' : 'Play animation');
  };

  // One clock: starting anything stops what was running. `step` moves on and says whether there is more to come.
  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    playing = false;
    label();
  };
  const run = (step: (seconds: number) => boolean) => {
    stop();
    let before = 0;
    const tick = (ms: number) => {
      // A late frame slows the drawing down; it never makes it jump.
      const seconds = before ? Math.min((ms - before) / 1000, 0.05) : 0;
      before = ms;
      if (step(seconds)) frame = requestAnimationFrame(tick);
      else stop();
    };
    frame = requestAnimationFrame(tick);
  };
  const appear = (s: number) => (presence = Math.min(1, presence + s / 0.35));
  const play = () => {
    run((s) => {
      if (clearing) {
        presence = Math.max(0, presence - s / 0.45);
        clearing = presence > 0;
        show(clearing ? time : 0);
        return true;
      }
      appear(s);
      show(Math.min(last, time + s / SECONDS_PER_STAGE));
      return time < last;
    });
    playing = true;
    paused = false;
    label();
  };
  /** Travel to a stage through everything between, slowing at both ends. */
  const travel = (to: number) => {
    const from = time;
    clearing = false;
    const seconds = 0.5 + 0.4 * Math.abs(to - from);
    let spent = 0;
    run((s) => {
      spent = Math.min(seconds, spent + s);
      appear(s);
      show(from + (to - from) * ease(spent / seconds));
      return spent < seconds;
    });
  };

  steps.forEach((li, i) => {
    const name = document.createElement('button');
    name.type = 'button';
    name.className = 'step';
    name.textContent = li.textContent!.trim();
    name.addEventListener('click', () => {
      paused = false;
      hold(i + 1);
      if (!reduce.matches) return travel(i + 1);
      stop();
      show(i + 1);
    });
    li.replaceChildren(name);
  });
  hold(0);

  const size = new ResizeObserver(([e]) => e.contentRect.width && room.style.setProperty('--w', (room.viewBox.baseVal.width / e.contentRect.width).toFixed(4)));
  size.observe(room);
  room.classList.add('is-live');
  show(reduce.matches ? last : 0);

  // While it plays the button pauses it; part-way, it goes on from there; finished, or at a stage, it starts again.
  button?.addEventListener('click', () => {
    if (playing) {
      stop();
      paused = true;
    } else {
      if (held || (time >= last && !clearing)) {
        clearing = true;
        hold(0);
      }
      play();
    }
  });
  if (button) button.hidden = reduce.matches;
  label();

  // It starts when the drawing is well on screen and waits whenever it is not, so its course is never missed.
  new IntersectionObserver(
    ([e]) => {
      if (held) {
        // A stage was being looked at: out of sight, the room goes back to finished.
        if (e.isIntersecting) return;
        stop();
        hold(0);
        show(last);
      } else if (e.intersectionRatio >= 0.45) {
        if (!frame && !paused && (time < last || clearing)) play();
      } else if (e.intersectionRatio < 0.15) stop();
    },
    { threshold: [0, 0.15, 0.45] },
  ).observe(room);

  const finish = () => {
    clearing = paused = false;
    presence = 1;
    hold(0);
    show(last);
    stop();
  };
  reduce.addEventListener('change', () => {
    if (button) button.hidden = reduce.matches;
    if (reduce.matches) finish();
  });
  window.addEventListener('beforeprint', finish);
}
