// Two-stage loading shared by the attraction viewers: what is fetched, kept, released and asked for again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDetail } from '../src/scripts/viewer3d/detail.js';

const flush = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); await new Promise((r) => setTimeout(r, 5)); };
function setup(options: Record<string, unknown> = {}) {
  let clock = 0;
  const log = { fetched: [] as string[], caches: [] as string[], live: new Set<string>(), closed: 0, undone: 0, status: [] as string[] };
  const net = { bad: new Set<string>(), hold: null as null | Promise<void> };
  const d = createDetail<any, string>({
    scenes: { One: { main: ['A'], also: ['W'] }, Two: { main: ['B'], also: ['W'] }, Three: { main: ['C'] } },
    urls: { A: 'a', B: 'b', C: 'c', W: 'w' },
    fetcher: async (url, { signal, cache }) => {
      log.fetched.push(url); log.caches.push(cache);
      if (net.hold) await Promise.race([net.hold, new Promise((_, no) => signal.addEventListener('abort', () => no(new Error('aborted'))))]);
      if (net.bad.has(url)) throw new Error('offline');
      return new TextEncoder().encode(url);
    },
    decode: async (b) => ({ name: new TextDecoder().decode(b), close: () => log.closed++ }),
    upload: function* (p) { assert.ok(!log.live.has(p.name), 'uploaded twice'); let done = false; try { for (let i = 1; i < (options.steps as number ?? 1); i++) yield; done = true; log.live.add(p.name); return p.name; } finally { if (!done) log.undone++; } },
    free: (t) => assert.ok(log.live.delete(t), 'released twice'),
    onStatus: (s) => log.status.push(`${s.scene}:${s.state}`),
    now: () => clock, wait: 1, linger: 1500, fade: 600, ...options,
  });
  const run = async (ms: number) => { for (let t = 0; t < ms; t += 50) { clock += 50; d.advance(); await Promise.resolve(); } await flush(); };
  return { d, log, net, run };
}

test('nothing is fetched until a scene is chosen, and an overview needs nothing', async () => {
  const { d, log, run } = setup();
  await run(500); assert.deepEqual(log.fetched, []);
  d.want('Overview'); await run(500); assert.deepEqual(log.fetched, []); assert.equal(log.status.at(-1), 'Overview:light');
  d.destroy();
});

test('a sharp picture fades in evenly from nothing, one upload per frame', async () => {
  const { d, log } = setup(); d.want('One'); await flush();
  assert.equal(d.advance(100).sent, true); assert.equal(log.live.size, 1); assert.equal(d.level('A')!.k, 0);
  d.advance(150); assert.equal(log.live.size, 2);
  let last = 0; for (let t = 200; t <= 800; t += 50) { d.advance(t); const k = d.level('A')!.k; assert.ok(k >= last && k - last < 0.2); last = k; }
  assert.equal(last, 1); assert.equal(log.status.at(-1), 'One:ready'); d.destroy(); assert.equal(log.live.size, 0);
});

test('only the chosen scene and the one before it stay in memory; shared parts are not fetched again', async () => {
  const { d, log, run } = setup();
  d.want('One'); await flush(); await run(3000); d.want('Two'); await flush(); await run(3000);
  assert.deepEqual([...log.live].sort(), ['a', 'b', 'w']); assert.deepEqual(log.fetched, ['a', 'w', 'b']);
  d.want('Three'); await flush(); await run(1400); assert.ok(log.live.has('a'), 'not released while the camera may still see it');
  await run(3000); assert.deepEqual([...log.live].sort(), ['b', 'c', 'w']);
  d.want('One'); await flush(); await run(3000); assert.deepEqual([...log.live].sort(), ['a', 'c', 'w']);
  d.want('Overview'); await run(3000); d.want('Overview 2'); await run(3000); assert.equal(log.live.size, 0);
  d.destroy();
});

test('returning to a scene while it fades out turns the fade round without a jump', async () => {
  const { d, run } = setup({ keep: 0 });
  d.want('Three'); await flush(); await run(1000); d.want('Overview'); await run(1800); const k = d.level('C')!.k; assert.ok(k > 0 && k < 1);
  d.want('Three'); await run(50); assert.ok(Math.abs(d.level('C')!.k - k) < 0.2); await run(1000); assert.equal(d.level('C')!.k, 1); d.destroy();
});

test('a failed download is tried once more, then reported; retry fetches past the cache and completes', async () => {
  const { d, log, net, run } = setup(); net.bad.add('a');
  d.want('One'); await flush(); await run(1000); await flush();
  assert.equal(log.fetched.filter((u) => u === 'a').length, 2); assert.equal(log.status.at(-1), 'One:failed'); assert.deepEqual([...log.live], ['w'], 'what did arrive is used');
  net.bad.clear(); log.caches.length = 0; d.retry(); await flush(); await run(1000); assert.equal(log.status.at(-1), 'One:ready'); assert.deepEqual(log.caches, ['reload']); d.destroy();
});

test('leaving a scene, or closing, stops its downloads and leaves nothing behind', async () => {
  const { d, log, net, run } = setup(); let go = () => {}; net.hold = new Promise((r) => (go = r));
  d.want('One'); await flush(); net.hold = null; d.want('Three'); await flush(); go(); await run(1000); assert.deepEqual([...log.live], ['c']);
  d.want('Two'); await flush(); d.destroy(); await flush(); assert.equal(log.live.size, 0); assert.equal(log.closed, 3);
});

test('a large picture goes up over several frames, shows only when whole, and is given back if the scene is left half-way', async () => {
  const { d, log } = setup({ steps: 4 }); d.want('Three'); await flush();
  for (let i = 1; i <= 3; i++) { assert.equal(d.advance(i * 10).busy, true); assert.equal(d.level('C'), null); }
  d.advance(40); assert.equal(d.level('C')!.k, 0);
  d.want('One'); await flush(); d.advance(50); d.want('Overview'); assert.equal(log.undone, 1); d.destroy(); assert.equal(log.live.size, 0);
});

test('small screens fetch the main parts only', async () => {
  const { d, log, run } = setup({ small: true }); d.want('One'); await flush(); await run(500); assert.deepEqual(log.fetched, ['a']); d.destroy();
});
