# Second design toolkit audit

Research and preparation, 19 December 2026. No website code, styles, content or images were changed. Candidate repositories were cloned into `.tmp/skills-research/` (git-ignored by convention, safe to delete) and their files read before any recommendation.

**Bottom line.** The three installed skills cover design judgement and code-level review well. The real gaps are **(1)** a precise way to produce the technical line artwork, **(2)** rendered, repeatable visual QA (screenshots across widths and browsers, Lighthouse, automated accessibility), and **(3)** correct GSAP usage for the one or two drawings that animate. The recommended toolkit adds two skills, one optional MCP server and three free development tools, and rejects a good deal more.

---

## 1. Existing toolkit assessment

**Discovery now confirmed:** `frontend-design`, `impeccable` and `web-design-guidelines` appear in this session's skill list, so Claude Code discovers them from `.claude/skills/`. (The earlier document recorded this as unverified.)

| Tool | Covers well | Limits found |
|---|---|---|
| `frontend-design` (Anthropic) | Creative direction, grounding in the subject, restraint, a checklist of generic design habits. | One short page of principles. No layout system, no QA, nothing on illustration or motion. |
| `impeccable` (instructions only) | Deep playbooks: `layout`, `typeset`, `critique` (rubric), `quieter`, `polish`, `audit`, `animate`, `craft-floor`. Its anti-pattern list matches this brief closely (eyebrows, numbered labels, gradient text, nested cards). | Its mechanical tools (`detect` with 63 rules, `shot` screenshots, `live` variants, `generate-image` comps) all run through a downloaded engine binary that was deliberately not installed. So today it gives judgement but no automated checks. Its comp workflow (`visualize`) uses image generation, which conflicts with this project's "no generated imagery" stance. |
| `web-design-guidelines` (Vercel) | A terse, pinned rule list for accessibility, focus, forms, motion, typography and images, applied to source files. | Reads code only; never sees the rendered page. No contrast measurement, no layout checks. |
| Built-in browser pane (`mcp__Claude_Browser__*`) | Already used for all reference research: screenshots, page text, JS inspection, viewport emulation (375–1440 px). | Chromium only; no Lighthouse; no stored baselines to compare against. |
| Claude in Chrome, computer use | Available in this app. | Overlap with the browser pane; Chrome is the user's real profile, so it is not the right place for automated testing. |
| `docs/FINAL_DESIGN_DIRECTION.md` | Grid, spacing, page compositions, five artwork concepts, photography rules. | Assumed the artwork would be hand-drawn SVG without naming a method; QA step listed checks without the tools to run them. Both addressed below. |

---

## 2. Skills discovered and evaluated

Sources searched: GitHub, the official Anthropic and GreenSock repositories, skills.sh, Snyk's and Medium's skill round-ups, claudepluginhub, tessl, and the Astro docs. Every "inspected" entry below was cloned and its `SKILL.md`, scripts and licence read.

### Recommended

| Skill | Source | What it is | Inspection findings | Verdict |
|---|---|---|---|---|
| **`isometric-drawing`** | [medhychabour/skills](https://github.com/medhychabour/skills) @ `7d1d44c` (18 Dec 2026), MIT | Draws technical subjects as isometric SVG line art. Every point is computed from world coordinates by a bundled projection kernel; colours come from the project's tokens; a linter and contact-sheet renderer check the output. | Four ES modules (≈1,250 lines) with **no dependencies** and **no network access**. `sheet.mjs` optionally calls `rsvg-convert` or headless Chrome to rasterise a contact sheet. Its gallery (rack, keyboard, miner, single-board computer) is clean, Linear/Vercel-style line art. Its hard rules (compute every point, one stroke width, shade by role, bring no palette, scope ids, frame from geometry, look at the render) match the collection rules in `ILLUSTRATION_CONCEPT_EXPANSION.md` almost exactly. | **Essential.** It is the production method for concepts 1, 2, 5, 6, 7 and 8. |
| **GSAP skills** (`gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-performance`, `gsap-utils`) | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) @ `aed9cfd` (21 Apr 2026), MIT, official GreenSock | Correct usage patterns for GSAP, ScrollTrigger and plugins (including DrawSVG for line draw-ins), and performance rules. | Markdown only (≈12,500 words over 8 skills); no scripts or hooks. The site already depends on `gsap ^3.15.1` and keeps all motion in `src/scripts/motion.ts`. `gsap-react` and `gsap-frameworks` are irrelevant (no React) and are left out. | **Highly recommended**, small and authoritative. Used only for the two draw-in animations and reviewing `motion.ts`. |

**Installation status: installed 19 December 2026 with your approval** (see §7). Both now appear in Claude Code's skill list.

### Evaluated and not recommended (or optional)

| Skill | Source | Finding | Verdict |
|---|---|---|---|
| Anatomy | [wheresryan22/anatomy](https://github.com/wheresryan22/anatomy), MIT | Impressive interactive isometric figures (test rigs, engines, arcade cabinet). Its central rule is **"invent a real, well-made physical thing whose working is the concept"**, which directly conflicts with "do not invent mechanisms". Heavy: dozens of scripts, Chrome driving, WebGL shaders, and a `publish.mjs` that pushes figures to a public GitHub gallery (only when asked, via `gh`). | Rejected for this project. |
| diagram-design | [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design), MIT | 54 editorial diagram types as HTML+SVG, including axonometric plans and exploded axonometrics. No telemetry (its privacy policy says no server). Generated files load fonts from Google Fonts. | Optional. Good for a process diagram, but the stage vignettes are better made from the same geometry as the other drawings. |
| UI/UX Pro Max | nextlevelbuilder | Assessed in the first audit: CSV style catalogue driven by Python. | Rejected (unchanged). |
| Anthropic `algorithmic-art`, `canvas-design` | anthropics/skills | Generative p5.js art and poster design. | Rejected: not technical drawing, not web composition. |
| Anthropic `webapp-testing` | anthropics/skills | Playwright-based testing of local web apps via Python scripts. | Not needed: Playwright used directly in the project (§3) does the same with less glue. |
| Typography, design-review, critique skills from community directories (curiositech, rknall, secondsky, ArnavPuri) | Directory listings | Covered by Impeccable's `typeset`, `critique` and `audit`. | Rejected as duplicates. |
| Astro-specific skills | Searched | None official found. Astro instead publishes an official docs MCP server (§3). | n/a |

---

## 3. Plugins, MCP servers and development tools

"Works with Claude Code" means an MCP server added with `claude mcp add` or a project `.mcp.json`, or a CLI the agent runs. ChatGPT or claude.ai connectors were not assumed to carry over; each item below was checked against its own Claude Code instructions.

| Candidate | What it does | Help for this site | Claude Code | Cost / account | Data leaves the machine? | Security notes | Overlap | Verdict |
|---|---|---|---|---|---|---|---|---|
| **Playwright Test** (`@playwright/test`, Microsoft, Apache-2.0) as a dev dependency | Scripted browser tests in Chromium, Firefox and WebKit; `toHaveScreenshot()` stores baselines and fails on pixel differences; viewport matrix. | Locks the precise layouts in place: baselines at 375/768/1024/1440/1920 for every page, cross-browser (WebKit ≈ Safari). The direction's "mathematically intentional" alignment can only stay that way if regressions are caught. | Yes: run via `npx playwright test` from Bash. | Free. | No (local browsers; downloads browser binaries once). | Adds a dev dependency and browser downloads (~hundreds of MB). | Supersedes the Playwright MCP for testing. | **Essential at implementation.** Not installed now (it changes `package.json`). |
| **axe-core** via `@axe-core/playwright` (Deque, MPL-2.0) | Automated WCAG rule checks on the rendered page. | Runs inside the same Playwright tests; catches contrast, landmark and ARIA errors that Vercel's source-only rules cannot see. | Yes (through Playwright). | Free (Deque's paid axe DevTools not needed). | No. | Dev dependency only. | Complements `web-design-guidelines`. | **Essential at implementation.** |
| **Chrome DevTools MCP** ([ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp), Apache-2.0, Google) | An MCP server driving a real Chrome: Lighthouse audits, performance traces (LCP, CLS, INP), network and console inspection. | Measures performance after large images and SVGs are added; gives Lighthouse accessibility/SEO/best-practice scores per page. | Yes: `claude mcp add chrome-devtools -- npx chrome-devtools-mcp@latest …`. Needs Chrome stable (installed here) and Node ≥20.19 (here: 24.16). | Free. | **Yes, by default:** Google usage statistics are on by default; performance tools may send trace URLs to the CrUX API. Turn both off with `--no-usage-statistics --no-performance-crux`; use `--isolated` for a throwaway profile. | Runs `npx …@latest` (code fetched at each start); pin a version. Controls a browser the agent drives. | Partly overlaps the browser pane; adds Lighthouse and traces, which nothing else has. | **Highly recommended** for the QA phase, with the flags above and a pinned version. Needs your approval (persistent config). |
| Lighthouse CLI / Unlighthouse | Lighthouse from the command line; Unlighthouse scans every page of a site. | Site-wide scores in CI. | Yes, via Bash. | Free. | No (Unlighthouse local mode). | Dev dependency. | Overlaps Chrome DevTools MCP. | Optional alternative if the MCP is not approved. Not inspected this session. |
| **Impeccable engine CLI** (`detect`, `shot`) without hooks | Deterministic design linter: 63 rules (eyebrows, numbered labels, gradient text, line length, cramped padding, low contrast, text overflow…), on source or a rendered URL. | Turns the design rules of the direction into automated checks. | Yes, as a CLI the agent runs. | Free, Apache-2.0. | Optional: a daily update check and opt-in telemetry for its design catalogue; `IMPECCABLE_OFFLINE=1` and `DO_NOT_TRACK=1` stop all network use. | Downloads a platform binary from GitHub releases (checksums pinned in the skill). Windows Smart App Control on this machine may block unsigned binaries, as it does Astro's. Do **not** install its hooks (they run on every edit). | Complements Impeccable's playbooks. | **Highly recommended**, CLI only, offline. Needs your approval (downloaded executable). |
| **SVGO** (MIT) | SVG optimiser. | Shrinks the artwork without breaking `viewBox`, scoped ids or `vector-effect` (with a config). | CLI via Bash. | Free. | No. | Dev dependency. | None. | **Essential once artwork exists.** |
| Playwright MCP ([microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp), Apache-2.0) | Browser automation over the accessibility tree; Chromium/Firefox/WebKit; isolated profiles. | Interactive inspection. | Yes. | Free. | No. | Persistent profile by default (use `--isolated`). | **Duplicates the built-in browser pane** for inspection; Playwright Test covers cross-browser testing better. | Not recommended. |
| **Figma MCP** (official) | Lets the agent read Figma frames, variables and components. | Only useful if a designer will draw the layouts or artwork in Figma. | Remote server: yes, `claude mcp add` (project-scoped). Desktop server needs a paid Dev/Full seat. | Remote server free during beta on all plans, with tight monthly tool-call limits on Starter (figures differ between Figma's page and its forum); Figma says it will become usage-based paid. | Yes: design files are read through Figma's service. | OAuth to your Figma account. | None today: the project has no Figma files. | Optional, only if Figma enters the workflow. |
| Astro Docs MCP (official, `https://mcp.docs.astro.build/mcp`) | Search over current Astro documentation. | Useful for Astro 7 specifics during implementation. | Yes: `claude mcp add --transport http astro-docs …`. | Free. | Yes: queries go to kapa.ai's hosted index (queries only, not project files). | Read-only. | Web search covers it, more slowly. | Optional, low risk. |
| Icon libraries / icon MCPs (Iconify etc.) | Icon search. | The site already uses Lucide, and the direction reduces icon use. | — | — | — | — | Lucide. | Not needed. |
| Image MCPs / AI image tools (Midjourney, generative fill, Canva AI) | Generated imagery. | None: conflicts with "no generated imagery" and the credibility bar. | — | Paid. | Yes. | — | — | Rejected. |
| Paid visual-regression services (Percy, Chromatic, Argos) | Hosted screenshot diffing and review. | Nice review UI, but `toHaveScreenshot` covers a 30-page static site. | — | Paid tiers. | Yes (screenshots uploaded). | — | Playwright Test. | Not worth it at this scale. |

Image optimisation needs no new tool: Astro's built-in `astro:assets` (with `sharp`) already produces responsive AVIF/WebP. What it needs is the right source files (the unpadded originals) and fixed ratios, both already in the direction.

---

## 4. Illustration tools and workflows

Free and open source first; costs are list prices as found and should be confirmed before purchase.

| Tool | Role | Cost | Assessment |
|---|---|---|---|
| **`isometric-drawing` kernel** (skill above) | Primary: geometry-first SVG for every isometric plate. | Free (MIT). | Precise, reproducible, tokenised, and Claude can author it. Best fit for "technically credible and consistent". |
| Plain programmatic SVG (no kernel) | Orthographic optics plates (Ames room, Beuchet chair, mirrors) and the ribbon construction drawing. | Free. | 2-D geometry; no extra tool needed. |
| **Inkscape 1.x** | Finishing: tracing organic shapes over a locked photo, cleanup, export. Has axonometric grids. | Free (GPL). Not installed on this machine. | Recommended for hand finishing. |
| **Affinity (by Canva)** | Same role as Inkscape, more polished UI. | Free for individuals since Oct 2025; Canva's AI features inside it need a paid Canva plan (not needed). | Equal alternative to Inkscape; pick whichever the person finishing artwork prefers. |
| Adobe Illustrator | Industry-standard vector tool. | Paid subscription. | No advantage over the free tools for this collection. |
| **FreeCAD (TechDraw)** | True isometric/section views from CAD models, exported as SVG. | Free. | Only if Mega Fun can supply CAD (STEP/DWG) for an attraction. |
| **Blender** (Line Art / Freestyle) | Line drawings from 3-D models. | Free. | Powerful, but long-standing bugs exporting orthographic line art to SVG (Blender issues #86942, #86930) make it fiddly. Second choice behind FreeCAD for CAD-based plates. |
| Rhino (Make2D) | The professional standard for clean 2-D line drawings from 3-D. | Paid licence (price not verified this session). | Only if many CAD-based plates are needed. |
| vpype | Optimises line SVGs (merge, simplify, sort). | Free (Python). | Optional clean-up for very dense plates. |
| SVGO | Final optimisation. | Free. | Essential (above). |
| AI image generators | — | Paid. | Rejected: not traceable, inconsistent, fails the brief. |

**Recommended workflow:** reference sheet → geometry in code (kernel or 2-D) → shared style module → contact-sheet review of the whole set → hand finishing in Inkscape/Affinity only where organic → SVGO → owner check → placement. Full detail in `docs/ILLUSTRATION_CONCEPT_EXPANSION.md` §5.

---

## 5. Compatibility and security findings

- **Windows Smart App Control** blocks unsigned native binaries on this machine (it already blocks Astro's). Any downloaded binary (Impeccable engine, Playwright's browsers) should be tried once with that in mind; the project's `npm run wasm-fallback` is the precedent for working around it.
- **Network-by-default tools:** Chrome DevTools MCP (usage statistics and CrUX on by default), Impeccable engine (update check; telemetry only on opt-in), diagram-design output (Google Fonts). Each has a documented off switch, listed above.
- **Code that runs automatically:** only Impeccable's hooks (rejected). No recommended skill contains hooks.
- **`npx …@latest`** in MCP configs fetches new code each start; pin versions.
- **Nothing requires a paid account** in the recommended set. Figma (optional) needs an account and OAuth.
- **Not assumed:** ChatGPT-only plugins and claude.ai web connectors were not treated as Claude Code tools.

---

## 6. Recommended toolkit (one system)

| Stage | Tool | Status |
|---|---|---|
| Creative direction | `frontend-design` + Impeccable `shape`/`layout`/`typeset` | Installed |
| Reference inspection | Built-in browser pane | Available |
| Artwork | `isometric-drawing` kernel + plain SVG; Inkscape or Affinity for finishing; SVGO | Skill installed; apps and SVGO at production time |
| Implementation | Impeccable `craft-floor`; GSAP skills for the two draw-ins | Installed |
| Visual regression | Playwright Test `toHaveScreenshot` at 5 widths × 3 browsers | Add at implementation |
| Accessibility | axe-core in Playwright + `web-design-guidelines` on source | axe at implementation; skill installed |
| Design lint | Impeccable engine `detect` (CLI, offline, no hooks) | Awaits approval |
| Performance | Chrome DevTools MCP (Lighthouse, traces), flags off | Awaits approval |
| Critique | Impeccable `critique` rubric on screenshots | Installed |

**Essential:** `frontend-design`, `impeccable`, `web-design-guidelines` (installed); `isometric-drawing`; Playwright Test + axe-core; SVGO.
**Highly recommended:** GSAP skills; Chrome DevTools MCP (pinned, statistics and CrUX off, isolated); Impeccable engine CLI (offline, no hooks).
**Optional specialist:** Inkscape or Affinity; FreeCAD (only with CAD); Astro Docs MCP; diagram-design; Figma MCP (only with Figma files).
**Not worth installing:** Anatomy; UI/UX Pro Max; Playwright MCP; Impeccable hooks; Anthropic `algorithmic-art`/`canvas-design`/`webapp-testing`; community duplicates; AI image generators; paid visual-regression services; icon MCPs.

---

## 7. What was installed

With your explicit approval of the exact install command, on 19 December 2026:

- `.claude/skills/isometric-drawing/` from `medhychabour/skills` @ `7d1d44c`, plus its MIT `LICENSE`;
- `.claude/skills/gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-performance`, `gsap-utils` from `greensock/gsap-skills` @ `aed9cfd`, each with the MIT `LICENSE`.

No existing skill was overwritten (the command checks first; none existed). `.claude/` is git-ignored, so nothing enters the repository.

**Verification:**
- All seven appear in this session's skill list, so Claude Code discovers them.
- The kernel's example drawing rendered correctly (`node assets/example.mjs --mode flat` wrote a 25.9 KB SVG to `.tmp/design-direction/iso-example.svg`).
- The test step, `node --test test/`, reported **failed** with no further detail in the output shown (only the last four lines were kept). The likely cause is that Node 24 treats a bare directory argument as a file to run rather than a folder of tests, but this is **not verified**; running `node --test test/isometric.test.mjs` would settle it and needs a separate approval.

Still recommendations for the implementation phase, each needing your go-ahead because they add configuration, dependencies or downloaded executables: Chrome DevTools MCP, the Impeccable engine CLI, Playwright Test, axe-core and SVGO.
