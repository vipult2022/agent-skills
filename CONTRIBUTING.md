# Contributing

## Layout

```text
.claude-plugin/marketplace.json     lists every plugin (Copilot CLI and Claude Code read it)
plugins/<plugin>/
  plugin.json                       Agent Plugins manifest (Copilot CLI reads this one)
  .claude-plugin/plugin.json        Claude Code manifest
  README.md                         what the plugin is for, requirements, scripts
  skills/<skill>/
    SKILL.md                        required: frontmatter + instructions
    references/                     detail loaded only when needed
    assets/                         templates and files the skill copies
    scripts/                        code the agent runs instead of writing
scripts/install.sh                  copies skills to a personal or project folder
scripts/validate.mjs                checks everything below; CI runs it
```

## Add a skill to an existing plugin

1. Create `plugins/<plugin>/skills/<skill-name>/SKILL.md`:

   ```markdown
   ---
   name: skill-name
   description: What it does and when to use it, with the words a user would type. Max 1024 characters.
   license: Apache-2.0
   metadata:
     version: "1.0"
   ---

   # Skill title

   Short checklist and rules. Link to references/ for detail.
   ```

2. Add the skill to the plugin README's table.
3. Bump the plugin `version` in all three manifests (both `plugin.json` files and `marketplace.json`).
4. Run `node scripts/validate.mjs`.

## Add a plugin

1. Create `plugins/<plugin>/` with `plugin.json`, `.claude-plugin/plugin.json`, `README.md` and `skills/`. Copy them from `plugins/ew-extensions` and change the name, description and keywords.
2. Add an entry to `plugins` in `.claude-plugin/marketplace.json` with `"source": "./plugins/<plugin>"`.
3. Add a row to the Plugins table in the root `README.md`.
4. Run `node scripts/validate.mjs`.

## Rules

- `name` in the frontmatter matches the folder name: lowercase letters, digits and hyphens.
- The `description` decides when the agent loads the skill. Say what it does **and** when to use it.
- Keep `SKILL.md` under 500 lines. Put detail in `references/`, one level deep, and link to each file from `SKILL.md`.
- Prefer scripts over long instructions for anything deterministic. Scripts must work from any install folder: resolve their own files relative to `import.meta.url` or `$0`, and act on the current directory or a `--root` option.
- Skill names must be unique across plugins, because Copilot CLI exposes skills by bare name.
- No secrets, client or customer names, or real people's data. Use fictional brands in examples. Check with `node scripts/validate.mjs --deny "client1,client2"`.
- When a skill's behaviour changes, bump its `metadata.version` and the plugin version.

## Test locally

```sh
node scripts/validate.mjs
copilot plugin install ./plugins/<plugin>                  # or:
sh scripts/install.sh <plugin> --to /tmp/skills-test
```

Then open an agent in a sample project and try a prompt that should trigger the skill.
