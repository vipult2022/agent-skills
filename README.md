# Agent skills

[Agent Skills](https://agentskills.io) that teach AI coding agents (GitHub Copilot, Claude Code, or any agent that reads `SKILL.md`) how to do specialised jobs. A skill is a folder with a `SKILL.md`. The agent loads it only when a task calls for it.

The skills are grouped into **plugins**, one per product or job. Install a whole plugin, or copy single skills.

## Plugins

| Plugin | Skills | Use it for |
|---|---|---|
| [`ew-extensions`](plugins/ew-extensions) | [`building-ew-extensions`](plugins/ew-extensions/skills/building-ew-extensions/SKILL.md), [`shipping-ew-extensions`](plugins/ew-extensions/skills/shipping-ew-extensions/SKILL.md) | Building, testing and shipping Experience Workspace (EW) extensions for any AEM Edge Delivery Services site: library panels, Prepare dialogs, fullscreen apps, third-party connectors, Marketplace listings and demo videos |

Each plugin's README explains its requirements, scripts and prompts.

## Install

Pick one option. All of them install from the `main` branch.

### 1. As a plugin (Copilot CLI or Claude Code)

GitHub Copilot CLI:

```sh
copilot plugin marketplace add vipult2022/agent-skills
copilot plugin install ew-extensions@vipult2022-skills
```

Claude Code:

```text
/plugin marketplace add vipult2022/agent-skills
/plugin install ew-extensions@vipult2022-skills
```

Without registering the marketplace, Copilot can install one plugin straight from its folder: `copilot plugin install vipult2022/agent-skills:plugins/ew-extensions`.

To update later:

- Copilot: `copilot plugin marketplace update && copilot plugin update ew-extensions`
- Claude Code: `/plugin marketplace update vipult2022-skills`

### 2. As personal skills (any agent, every project)

Keep one clone and copy the skills into your personal skills folder:

```sh
git clone https://github.com/vipult2022/agent-skills.git ~/code/agent-skills
sh ~/code/agent-skills/scripts/install.sh ew-extensions            # to ~/.copilot/skills
sh ~/code/agent-skills/scripts/install.sh ew-extensions --claude   # to ~/.claude/skills
```

Update later: `cd ~/code/agent-skills && git pull`, then run the same install command.

### 3. Per project (shared with a team)

Commit the skills into a project so everyone who opens it gets them:

```sh
sh ~/code/agent-skills/scripts/install.sh ew-extensions --project /path/to/site
```

This copies them to `/path/to/site/.github/skills/`. Then add one line to the project's `AGENTS.md`:

```markdown
- EW extensions: use the skills in `.github/skills/` (`building-ew-extensions`, `shipping-ew-extensions`).
```

### 4. With `npx skills`

```sh
npx skills add vipult2022/agent-skills --list
npx skills add vipult2022/agent-skills --skill building-ew-extensions
```

**Which one?** Use option 1 or 2 for yourself, especially in client repos you shouldn't add files to. Use option 3 when a team works in one repo.

## Use

Open your agent in the project and describe the task. The agent matches it against each skill's `description` and loads the skill by itself. To be sure, name it: *"use the building-ew-extensions skill"*.

Restart the agent after installing.

## Add a skill

See [CONTRIBUTING.md](CONTRIBUTING.md). In short:

1. Create `plugins/<plugin>/skills/<skill-name>/SKILL.md`, in an existing plugin or a new one.
2. For a new plugin, add `plugin.json`, `.claude-plugin/plugin.json` and a `README.md`, and register it in [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json).
3. Run `node scripts/validate.mjs`.

## License

[Apache-2.0](LICENSE)
