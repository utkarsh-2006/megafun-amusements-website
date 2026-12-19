# Design skills research

Research date: 19 December 2026. Purpose: give Claude Code a small, trustworthy set of design skills for the Mega Fun redesign planning and, later, its implementation and review. No website code was changed in this phase.

## Result in one paragraph

Three skills are installed project-locally in `.claude/skills/` (this folder is git-ignored, so nothing is added to the repository and no other project is affected):

| Skill | Source | Role |
|---|---|---|
| `frontend-design` | Anthropic, [anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/frontend-design) @ `c82f95b` (4 Dec 2026), Apache-2.0 | Design judgement: grounding in the subject, restraint, type scale, avoiding generic "AI" layouts |
| `impeccable` (instructions only) | Paul Bakaus, [pbakaus/impeccable](https://github.com/pbakaus/impeccable) @ `28f5b64` (19 Dec 2026), skill v4.13.16, Apache-2.0 | Structured design commands: layout, typeset, critique, quieter, polish, audit |
| `web-design-guidelines` | Vercel, [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) @ `18e8440` (11 Dec 2026), MIT | Code-level quality audit: accessibility, focus, forms, motion, typography, images |

## How candidates were found

Web searches for Claude Code design, UI/UX, typography, accessibility and design-review skills, plus the directories those results pointed to: [skills.sh](https://skills.sh/), Snyk's "Top Claude skills for UI/UX engineers", [zhuyansen/awesome-claude-design-skills](https://github.com/zhuyansen/awesome-claude-design-skills), [wilwaldon/Claude-Code-Frontend-Design-Toolkit](https://github.com/wilwaldon/Claude-Code-Frontend-Design-Toolkit). The four strongest candidates were cloned (shallow) into `.tmp/skills-research/` and their files read before anything was installed.

## Candidates considered

| Candidate | Verdict | Reason |
|---|---|---|
| **Anthropic `frontend-design`** | Installed | Short (~1,500 words), pure instructions, no scripts. Its guidance is about judgement: ground the design in the subject's materials and vernacular, spend boldness in one place, use structural devices (numbering, rules, labels) only when they encode real information, and a two-pass "plan, then review the plan against the brief" process. It also names the clichés generated designs fall into, which is useful as a check list for this project. |
| **Impeccable** (`pbakaus/impeccable`) | Installed, **instructions only** | The most thorough design skill found: 40+ reference playbooks (`layout`, `typeset`, `critique` with a 496-line rubric, `quieter`, `polish`, `audit`, `craft-floor`). Its layout playbook (reading order, grouping, rhythm, density, a documented spacing scale) maps directly onto this brief's emphasis on alignment and rhythm. **Not installed:** its `scripts/` folder (a launcher that downloads a platform binary "engine" from GitHub releases, checksum-verified), its `.claude/settings.json` hooks (SessionStart, PostToolUse on every Edit/Write, Stop) and its sub-agent definitions. Those would run a downloaded executable on every edit, which is more access than planning needs. The skill documents a fallback ("Launcher unavailable … read existing PRODUCT.md and DESIGN.md directly") so the playbooks still work; only the automated detector, screenshot and live-browser commands are unavailable. |
| **Vercel `web-design-guidelines`** | Installed | Small, well-maintained, and complementary: a terse rule list (accessibility, focus states, forms, animation, typography, images, performance) applied to source files with `file:line` output. The rules are bundled and pinned to upstream commit `434b7f9`; the bundled file's SHA-256 (with LF line endings) matches the published `d246b026…0234`. It explicitly does not fetch from the network. |
| UI/UX Pro Max (`nextlevelbuilder/ui-ux-pro-max-skill`) | Not installed | MIT and popular, but it is a searchable database (CSV catalogues of 80 styles, 194 palettes, 74 font pairings) driven by Python scripts. It pushes towards picking a preset style, which works against a brand-led direction, and it overlaps the other three for UX rules. Adds a Python dependency for little gain here. |
| Anthropic `canvas-design`, `theme-factory`, `brand-guidelines` | Not installed | Aimed at posters, artefact theming and Anthropic's own brand; not website composition. |
| Typography Expert (curiositech), UI/UX Design Review (rknall), Design Review (secondsky), Web Design (diegosouzapw) | Not installed | Single-maintainer community skills found only through directory listings; their scope (typography, WCAG review, 7-phase review) is already covered by Impeccable's `typeset`/`critique`/`audit` and Vercel's rules. Not inspected in depth because they would duplicate installed capability. |
| szilu/ux-designer-skill, mae616/design-skills, cuellarfr/design-skills | Not installed | General UX research and journey-mapping guidance; useful for product UX, less relevant to a brochure site's visual composition. |

## Safety review

- **frontend-design:** two files (`SKILL.md`, `LICENSE.txt`). No scripts, hooks or permissions.
- **web-design-guidelines:** `SKILL.md` and `references/command.md` (Markdown rules). No scripts or hooks. The "update" instructions in the skill (curl from GitHub) are manual and were not run.
- **impeccable:** installed `SKILL.md`, `reference/*.md` (Markdown only) and `LICENSE`. Excluded everything executable. Some reference files mention commands (`scripts/impeccable detect`, `live-server`); without the scripts folder those commands simply fail and the skill's own fallback applies. Nothing requests credentials.
- No existing skills or configuration were overwritten: `.claude/` previously contained only `launch.json`; no project `settings.json` was created or changed; the user-level `~/.claude/skills/` was not touched.

## Installation details

```
.claude/skills/
├── frontend-design/          SKILL.md, LICENSE.txt
├── impeccable/               SKILL.md, LICENSE, reference/ (≈500 KB of .md)
└── web-design-guidelines/    SKILL.md, references/command.md
```

Source clones remain in `.tmp/skills-research/` for audit and can be deleted.

## Discovery check (honest status)

- Each `SKILL.md` has valid frontmatter with the expected `name`.
- **The current Claude Code session does not list them**: skills are discovered when a session starts, and these were added mid-session (`Skill frontend-design` → "Unknown skill").
- A fresh headless check (`claude -p …`) could not run because the CLI's login on this machine has expired ("Failed to authenticate … run `claude auth login`").
- So discovery in a new session is expected but **not yet verified**. To verify: start a new Claude Code session in `D:\megafun\megafun_website_design` and type `/frontend-design`, `/impeccable` or `/web-design-guidelines`; they should be offered.
- For this planning task the skill instructions were read directly from the installed files and applied (see `docs/FINAL_DESIGN_DIRECTION.md` §1).

## How each skill should be used on this project

- **Planning and direction:** `frontend-design` (subject grounding, one bold element, cliché check) with Impeccable's `layout` and `typeset` playbooks for the grid, rhythm and type scale.
- **During implementation:** Impeccable `craft-floor` before each UI edit; `quieter` if a section gets loud.
- **Review:** Impeccable `critique` (rubric) for visual judgement; Vercel `web-design-guidelines` over the changed `.astro` files for accessibility and code-level quality.
- **The brief wins:** both Impeccable and `frontend-design` state that an explicit brief overrides their taste. Here the brief is the owner's requirements and `CLAUDE.md` (no invented facts, logo unaltered, motion rules, one `<h1>`).
