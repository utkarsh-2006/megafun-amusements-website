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
 * Production media safeguard. Astro copies every self-hosted clip (public/media/video/) and emits every
 * image the content loader imports (src/assets/media/**), whether or not a page uses it. After the
 * build, remove every clip and image that no built page, stylesheet, script or manifest references,
 * so unused, unassigned or unapproved media is never deployed.
 */
/** @returns {import("astro").AstroIntegration} */
function pruneUnusedMedia() {
  return {
    name: 'prune-unused-media',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        /** @param {URL} d @returns {Promise<URL[]>} */
        const walk = async (d) => {
          const entries = await readdir(d, { withFileTypes: true }).catch(() => []);
          const nested = await Promise.all(entries.filter((e) => e.isDirectory()).map((e) => walk(new URL(`${e.name}/`, d))));
          return entries.filter((e) => !e.isDirectory()).map((e) => new URL(e.name, d)).concat(...nested);
        };
        const files = await walk(dir);
        const text = (await Promise.all(files.filter((u) => /\.(html|css|js|json|xml|txt|webmanifest)$/.test(u.pathname)).map((u) => readFile(u, 'utf8')))).join('\n');
        const isMedia = (/** @type {URL} */ u) => /\/(_astro|media\/video)\/[^/]+\.(jpe?g|png|webp|avif|gif|mp4|webm)$/i.test(u.pathname);
        let kept = 0;
        let removed = 0;
        for (const u of files.filter(isMedia)) {
          const name = decodeURIComponent(u.pathname.split('/').pop() ?? '');
          if (text.includes(name)) kept++;
          else {
            await rm(u);
            removed++;
          }
        }
        logger.info(`media: ${kept} referenced files kept, ${removed} unreferenced removed from the build`);
      },
    },
  };
}

export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [cloudflareRedirects(), pruneUnusedMedia()],
  vite: { plugins: [tailwindcss()] },
});
