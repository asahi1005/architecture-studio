'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');

test('portable Agent Skill has standard metadata and bundled viewer', () => {
  const skill = fs.readFileSync(path.join(root, 'SKILL.md'), 'utf8');
  assert.match(skill, /^---\r?\nname: arch-studio\r?\ndescription: .+\r?\n---\r?\n/);
  assert.match(skill, /node "<SKILL_ROOT>\/panel\.js" "<PROJECT_ROOT>"/);
  assert.match(skill, /Codex/);
  assert.match(skill, /Claude Code/);
  assert.match(skill, /Gemini CLI/);
  assert.match(skill, /Grok Build/);
  assert.match(skill, /Do not claim the diagram opened when it did not/);
  for (const file of ['panel.js', 'lib/diagram.js', 'lib/architecture-store.js', 'media/export.js', 'docs/platforms.md']) {
    assert.equal(fs.existsSync(path.join(root, file)), true, file);
  }
});

test('platform guide distinguishes local viewer from editor Git controls', () => {
  const guide = fs.readFileSync(path.join(root, 'docs/platforms.md'), 'utf8');
  for (const pathName of ['.codex/skills', '.claude/skills', '.gemini/skills', '.grok/skills']) {
    assert.ok(guide.includes(pathName), pathName);
  }
  assert.match(guide, /standalone `panel\.js` viewer does \*\*not\*\* expose those actions/);
  assert.match(guide, /Settings → General → Repository name|repository is renamed/);
});
