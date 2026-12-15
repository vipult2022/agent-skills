# ew-extensions plugin

These two [Agent Skills](https://agentskills.io) package everything learned from building six Experience Workspace (EW) extensions: ShareReady, ReviewLoop, Airtable, Notion, Figma handoff and Block Studio. They help an AI coding agent (GitHub Copilot, Claude Code or any agent that reads `SKILL.md`) build a new EW extension for **any** AEM Edge Delivery Services site, and get it ready for the Marketplace.

| Skill | Use it for |
|---|---|
| [`building-ew-extensions`](skills/building-ew-extensions/SKILL.md) | Planning, scaffolding, coding, testing and debugging a library panel, Prepare dialog or fullscreen app, with or without a Cloudflare Worker |
| [`shipping-ew-extensions`](skills/shipping-ew-extensions/SKILL.md) | README, Marketplace card and image, demo video, PR, release, fresh-install test and nomination text |

## Contents

- [What you get](#what-you-get)
- [Requirements](#requirements)
- [Install](#install)
- [Use](#use)
- [Scripts](#scripts)
- [Troubleshooting](#troubleshooting)
- [Keep them current](#keep-them-current)

## What you get

- **Rules from real bugs:** 22 golden rules covering SDK timing, token refresh and origin checks, cursor and block limits, stale drafts, safe writes, layout shift, worker write access and secrets.
- **12 reference docs**, loaded only when a task needs them: SDK events, config sheets, document HTML, live block editing, DA/AEM APIs, the worker proxy, third-party recipes, generic design, UI patterns, testing, gotchas, and what is and isn't possible.
- **A one-command starter.** It creates a working panel with demo mode, a setup screen, tests, a README and an optional secure worker.
- **A pre-ship checker.** It catches a late SDK import, a missing timeout fallback, leaked secrets, files served by mistake, a wrong image size and README gaps.
- **A shipping kit:** README structure, Marketplace fields, an image template and renderer, a video shot list and compressor, PR and release steps.

Everything is generic. The code has no site, brand or customer names, and the sample data uses a fictional brand (Northwind Bank).

## Requirements

- An EDS site repo with the [aem-boilerplate](https://github.com/adobe/aem-boilerplate) layout: `tools/`, `.hlxignore`, `package.json`, ESLint and Stylelint.
- Node.js 20 or later.
- Optional:
  - a [Cloudflare](https://dash.cloudflare.com/sign-up) account (free) for workers;
  - `playwright-core` or `puppeteer` and Chrome for image rendering;
  - `ffmpeg` for video.

## Install

See the [repository README](../../README.md#install) for every option. The quickest:

```sh
copilot plugin marketplace add vipult2022/agent-skills
copilot plugin install ew-extensions@vipult2022-skills
```

Without a plugin system, copy `skills/building-ew-extensions` and `skills/shipping-ew-extensions` to `~/.copilot/skills/`, `~/.claude/skills/` or a project's `.github/skills/`. EDS doesn't serve dot folders (`.hlxignore` has `.*`), so `.github/skills` never reaches the site.

## Use

Open your agent in the **site repo root** and describe the author's problem. Mentioning EW, da.live, the DA SDK, the library or the Prepare menu loads the skill automatically. You can also name it: *"use the building-ew-extensions skill"*.

**Good prompts:**

- *"Build an EW library panel that lists open Jira issues for this page and inserts one as a block. The secret must stay in a worker."*
- *"Add a Prepare-menu action that posts the page to a Teams channel on publish."*
- *"My panel shows nothing inside EW but works with ?demo=1. Debug it."*
- *"Get tools/acme-tool ready for the Marketplace: README, image, and a video shot list."*

The best prompts state the author problem (who does what by hand today), the third party, and whether the extension should write anything back.

**The usual flow:**

1. **Plan.** The agent picks the surface (panel, Prepare dialog or app) and decides whether a worker is needed.
2. **Scaffold** (`new-extension.mjs`). You get a working demo at `http://localhost:3000/tools/{name}.html?demo=1` straight away.
3. **Build** the logic in `lib/`, with tests, then the live EW mode.
4. **Test** inside EW with `npx -y @adobe/aem-cli up` and `https://da.live/edit#/{org}/{site}/{page}?ref=local`.
5. **Check** (`check-extension.mjs`), then **ship** with the shipping skill.

## Scripts

Run these from the **site repo root**. `<skills>` is the folder the skills are installed in: `.github/skills`, `~/.copilot/skills`, `~/.claude/skills`, or the plugin's `skills/` folder. The agent knows the path; you only need it when running scripts yourself.

| Command | What it does |
|---|---|
| `node <skills>/building-ew-extensions/scripts/new-extension.mjs --name my-tool --title "My Tool" [--worker] [--dry-run]` | Scaffolds `tools/my-tool.html` and `tools/my-tool/`. Updates `.hlxignore` and `npm test`. Never overwrites existing files. |
| `node <skills>/building-ew-extensions/scripts/check-extension.mjs --name my-tool [--deny "client,words"]` | Pre-ship checks. Exits 1 on errors. Use `--deny` to make sure client names didn't slip into code or text. |
| `node <skills>/shipping-ew-extensions/scripts/render-image.mjs --html tools/my-tool/docs/marketplace.html --out tools/my-tool/marketplace.png` | Renders the 1200×896 Marketplace image (or panel screenshots, with `--url`). |
| `sh <skills>/shipping-ew-extensions/scripts/compress-video.sh raw.mov my-tool-demo.mp4` | Compresses a demo video to under 10 MB for GitHub. |

All scripts take `--root <path>` (the video script takes paths) if you run them from another folder.

## Troubleshooting

| Problem | Fix |
|---|---|
| The agent doesn't use the skill | Name it in the prompt. Check it is in the right folder: `SKILL.md` must be directly inside `<skills>/<skill-name>/`. Restart the agent after installing. |
| `template folder not found` | The skill folder was copied without `assets/`. Copy the whole folder. |
| `has no tools/ or scripts/ folder` | Run from the site repo root, or pass `--root /path/to/site`. |
| Scaffolded code fails lint | The project's lint rules differ from aem-boilerplate. Run `npx eslint --fix tools/{name}` and adjust. |
| `render-image.mjs`: install a browser driver | Run `npm i -D playwright-core`. It uses your installed Chrome; set `CHROME_PATH` if Chrome is elsewhere. |
| `ffmpeg not found` | Run `brew install ffmpeg`, or see `shipping-ew-extensions/references/demo-video.md` for an option without Homebrew. |

## Keep them current

This repository is the single source. When work in any project turns up something new, add it here in a PR, then update your installed copies (see [Install](../../README.md#install)). Paths below are relative to `skills/`.

| You learned | Update |
|---|---|
| A bug with a non-obvious cause | `building-ew-extensions/references/gotchas.md` (symptom → cause → fix) |
| SDK action, event, capability or timing | `references/sdk-and-events.md`, and a golden rule in `SKILL.md` if it cost real time |
| A new third-party API or auth detail | `references/third-party-recipes.md` |
| Something EW can or can't do | `references/capabilities.md` |
| A mistake a script could catch | `scripts/check-extension.mjs` |
| A pattern every new extension needs | `assets/template/`, then scaffold a test extension and run `npm run lint && npm test` |
| A shipping step (README, Marketplace, video, PR) | `shipping-ew-extensions/references/` |

Rules:

- Keep each `SKILL.md` under 500 lines and put detail in references.
- Never add client names, secrets or real people.
- Bump `metadata.version` in the `SKILL.md` frontmatter when behaviour changes.
