# AGENTS.md

This repository holds Agent Skills, grouped into plugins. Read `CONTRIBUTING.md` before changing anything.

- A skill is `plugins/<plugin>/skills/<skill>/SKILL.md` plus optional `references/`, `assets/` and `scripts/`.
- New plugins must be registered in `.claude-plugin/marketplace.json` and the root `README.md`.
- Keep versions equal across `plugin.json`, `.claude-plugin/plugin.json` and `marketplace.json`.
- Run `node scripts/validate.mjs` before every commit.
- Never add secrets, client or customer names, or real people's data. Use fictional brands.
- Skill scripts run inside other people's projects. Keep them dependency-free and resolve paths from the script's own location.
