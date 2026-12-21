// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { writeFile, readdir, readFile, rm } from 'node:fs/promises';
import { redirects } from './src/config/redirects.ts';
import { siteUrl } from './src/config/build.ts';

/**
 * Writes Cloudflare Pages `_redirects` after the build. A redirect is only emitted
 * when its destination was actually built, so a gate that hides a page never
 * leaves a redirect pointing at a 404.
 */
/** @returns {import("astro").AstroIntegration} */
function cloudflareRedirects() {
  return {
    name: 'cloudflare-redirects',
    hooks: {
      'astro:build:done': async ({ pages, dir, logger }) => {
        const built = new Set(pages.map((p) => `/${p.pathname}`.replace(/\/+$/, '') + '/'));
        const lines = [];
        let skipped = 0;
        // Only a destination's path must exist: ignore any #fragment; ':splat' targets check their parent.
        const exists = (/** @type {string} */ t) => built.has(t.split('#')[0].replace(/:splat$/, ''));
        for (const r of redirects) {
          // Never shadow a page that was built (Cloudflare applies _redirects before static files).
          if (built.has(r.from.replace(/\/+$/, '') + '/')) {
            skipped++;
            continue;
          }
          const target = r.to.find(exists);
          if (target) lines.push(`${r.from} ${target} 301`);
          else skipped++;
        }
        // Cloudflare requires static rules before dynamic (splat/placeholder) ones.
        const dynamic = (/** @type {string} */ l) => /[*:]/.test(l.split(' ')[0]);
        lines.sort((x, y) => Number(dynamic(x)) - Number(dynamic(y)));
        await writeFile(new URL('_redirects', dir), lines.join('\n') + '\n');
        logger.info(`_redirects: ${lines.length} rules written, ${skipped} skipped (destination not built)`);
      },
    },
  };
}

/**
 * Self-hosted clips live in public/media/video/, which Astro copies wholesale. After the build,
 * remove every clip that no built page references, so a clip whose media record is not approved
 * (or whose attraction is not published) is never deployed to production.
 */
/** @returns {import("astro").AstroIntegration} */
function pruneUnusedClips() {
  return {
    name: 'prune-unused-clips',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const videoDir = new URL('media/video/', dir);
        const clips = await readdir(videoDir).catch(() => []);
        if (!clips.length) return;
        /** @param {URL} d @returns {Promise<string[]>} */
        const htmlFiles = async (d) =>
          (await readdir(d, { withFileTypes: true })).flatMap((e) => (e.isDirectory() ? [] : e.name.endsWith('.html') ? [new URL(e.name, d).href] : []))
            .concat(...(await Promise.all((await readdir(d, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => htmlFiles(new URL(`${e.name}/`, d))))));
        const html = (await Promise.all((await htmlFiles(dir)).map((f) => readFile(new URL(f), 'utf8')))).join('\n');
        let removed = 0;
        for (const c of clips) if (!html.includes(`/media/video/${c}`)) { await rm(new URL(c, videoDir)); removed++; }
        logger.info(`clips: ${clips.length - removed} referenced, ${removed} unreferenced removed from the build`);
      },
    },
  };
}

export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [cloudflareRedirects(), pruneUnusedClips()],
  vite: { plugins: [tailwindcss()] },
});
