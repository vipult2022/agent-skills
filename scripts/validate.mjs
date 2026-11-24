#!/usr/bin/env node
// Checks every plugin and skill: manifests parse and agree, each skill has valid
// SKILL.md frontmatter, links resolve, and no secrets slipped in.
//   node scripts/validate.mjs [--deny "word,word"]
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warn = [];
const err = (m) => errors.push(m);
const json = (p) => {
  try { return JSON.parse(readFileSync(join(ROOT, p), 'utf8')); } catch (e) { err(`${p}: ${e.message}`); return null; }
};
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

const denyArg = process.argv.indexOf('--deny');
const deny = denyArg > -1 ? process.argv[denyArg + 1].split(',').map((w) => w.trim()).filter(Boolean) : [];

const market = json('.claude-plugin/marketplace.json');
const listed = new Map((market?.plugins || []).map((p) => [p.source.replace(/^\.\//, ''), p]));
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

for (const plugin of readdirSync(join(ROOT, 'plugins'))) {
  const dir = `plugins/${plugin}`;
  if (!statSync(join(ROOT, dir)).isDirectory()) continue;
  const entry = listed.get(dir);
  if (!entry) err(`${dir}: not listed in .claude-plugin/marketplace.json`);
  listed.delete(dir);
  const a = json(`${dir}/plugin.json`);
  const b = json(`${dir}/.claude-plugin/plugin.json`);
  for (const m of [a, b, entry]) {
    if (m && m.name !== plugin) err(`${dir}: manifest name "${m.name}" should be "${plugin}"`);
  }
  const versions = new Set([a?.version, b?.version, entry?.version].filter(Boolean));
  if (versions.size > 1) err(`${dir}: versions differ across manifests (${[...versions].join(', ')})`);
  if (!existsSync(join(ROOT, dir, 'README.md'))) err(`${dir}: README.md missing`);
  const skillsDir = join(ROOT, dir, 'skills');
  if (!existsSync(skillsDir)) { err(`${dir}: skills/ missing`); continue; }
  for (const skill of readdirSync(skillsDir)) {
    const sdir = join(skillsDir, skill);
    if (!statSync(sdir).isDirectory()) continue;
    const rel = `${dir}/skills/${skill}`;
    const file = join(sdir, 'SKILL.md');
    if (!existsSync(file)) { err(`${rel}: SKILL.md missing`); continue; }
    const text = readFileSync(file, 'utf8');
    const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
    if (!fm) { err(`${rel}/SKILL.md: frontmatter missing`); continue; }
    const get = (k) => (fm[1].match(new RegExp(`^${k}:\\s*(.*)$`, 'm')) || [])[1]?.replace(/^["']|["']$/g, '').trim();
    const name = get('name');
    const desc = get('description');
    if (name !== skill) err(`${rel}: frontmatter name "${name}" should be "${skill}"`);
    if (!NAME.test(skill) || skill.length > 64) err(`${rel}: name must be lowercase-hyphenated, max 64 chars`);
    if (!desc) err(`${rel}: description missing`);
    else if (desc.length > 1024) err(`${rel}: description is ${desc.length} chars (max 1024)`);
    const lines = text.split('\n').length;
    if (lines > 500) warn.push(`${rel}/SKILL.md: ${lines} lines (keep under 500; move detail to references/)`);
    for (const f of walk(sdir).filter((p) => p.endsWith('.md') && !p.includes('/assets/'))) {
      const body = readFileSync(f, 'utf8');
      for (const [, link] of body.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
        if (/^(https?:|mailto:)/.test(link) || link.includes('{') || link.includes('<')) continue;
        if (!existsSync(resolve(dirname(f), link))) err(`${f.slice(ROOT.length + 1)}: broken link ${link}`);
      }
    }
  }
}
for (const src of listed.keys()) err(`marketplace.json lists ${src}, which does not exist`);

const SECRET = /(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|xox[abpr]-[A-Za-z0-9-]{10,}|hooks\.slack\.com\/services\/T[A-Z0-9]+\/B[A-Z0-9]+\/[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/;
for (const f of walk(join(ROOT, 'plugins'))) {
  if (/\.(png|jpe?g|gif|mp4|webp)$/i.test(f)) continue;
  const t = readFileSync(f, 'utf8');
  const rel = f.slice(ROOT.length + 1);
  if (SECRET.test(t)) err(`${rel}: looks like it contains a secret`);
  for (const w of deny) {
    const re = new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (re.test(t)) err(`${rel}: contains denied word "${w}"`);
  }
}

warn.forEach((m) => console.log(`warn  ${m}`));
errors.forEach((m) => console.log(`error ${m}`));
console.log(errors.length ? `\n${errors.length} error(s)` : 'All plugins and skills are valid.');
process.exit(errors.length ? 1 : 0);
