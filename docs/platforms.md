# Cross-platform installation and use

Architecture Studio shares **one** `SKILL.md`, `architecture.json` schema, Node.js viewer (`panel.js`), and safe Git workflow across coding agents. Platform differences concern skill discovery, terminal permissions, and whether a browser can show the local page. This is **coding-agent** support, not a claim that the ordinary ChatGPT, Claude, Gemini, or Grok consumer chat sites can load local Node.js skills.

## Requirements

- Node.js 20+ on the machine/host that has the source project.
- Permission to run Node.js and read that project's workspace.
- A local browser reachable from the same host, or an explicitly approved port-forward when using a remote agent.
- Git is needed for Git-related features; the diagram itself does not require authentication to GitHub.

Current GitHub clone URL (valid before the repository is renamed):

```text
https://github.com/asahi1005/codex-architecture-studio.git
```

When the owner renames the GitHub repository to `architecture-studio`, use `https://github.com/asahi1005/architecture-studio.git` for new installations. GitHub redirects old clone/fetch/push URLs, but existing local `origin` URLs should still be updated.

## Install as a personal skill (Unix/macOS)

Each command installs the **whole repository**, not only SKILL.md: the Node.js viewer depends on sibling `panel.js`, `lib/`, and `media/` files.

### OpenAI Codex

```sh
mkdir -p ~/.codex/skills
git clone https://github.com/asahi1005/codex-architecture-studio.git ~/.codex/skills/arch-studio
```

Use `$arch-studio` in a new Codex project session. Codex Desktop may open its own browser/right panel **only when that UI integration is available**; otherwise the local viewer URL is the fallback.

### Anthropic Claude Code

```sh
mkdir -p ~/.claude/skills
git clone https://github.com/asahi1005/codex-architecture-studio.git ~/.claude/skills/arch-studio
```

Use `/arch-studio` in Claude Code. The viewer is a local web page, **not** a Claude-native sidebar. For a shared skill scoped to one project, install the full directory under that project's `.claude/skills/arch-studio/`.

### Google Gemini CLI

```sh
mkdir -p ~/.gemini/skills
git clone https://github.com/asahi1005/codex-architecture-studio.git ~/.gemini/skills/arch-studio
```

Use `/skills list` to confirm discovery, then ask Gemini to use `arch-studio` for the project (or use the skill activation mechanism supported by that Gemini CLI version). Restart/reload the CLI session after installation if needed. The viewer remains a local web page, not a Gemini-native sidebar.

### xAI Grok Build (coding agent)

```sh
mkdir -p ~/.grok/skills
git clone https://github.com/asahi1005/codex-architecture-studio.git ~/.grok/skills/arch-studio
```

Use Grok Build's skill invocation / discovery to load `arch-studio`. Some Grok Build surfaces document `.cursor/skills/` rather than `.grok/skills/`; choose the skill root supported by your specific Grok Build client. Grok's consumer chat website is **not** the deployment target. Like the other CLI agents, Grok must have permission to execute Node and access the target project to start the viewer.

## Windows PowerShell example

Replace the target skill directory to install for the relevant client:

```powershell
git clone https://github.com/asahi1005/codex-architecture-studio.git "$env:USERPROFILE\.codex\skills\arch-studio"
# Claude: "$env:USERPROFILE\.claude\skills\arch-studio"
# Gemini: "$env:USERPROFILE\.gemini\skills\arch-studio"
# Grok Build: "$env:USERPROFILE\.grok\skills\arch-studio"
```

## Universal manual launch

To open the actual architecture graph independently of any agent, run:

```sh
node "<absolute-path-to-installed-arch-studio>/panel.js" "<absolute-path-to-target-project>"
```

Read the URL printed to the terminal and open it in a browser on the same host. This starts a loopback-only, random-port server with a random URL prefix; **do not** publish it to the Internet. Ensure that `<target-project>/architecture.json` exists first.

The diagram includes architecture planning, planned-versus-present file status, relationships, source previews, and export. The separately packaged VS Code extension provides Git review/commit/push UI; the standalone `panel.js` viewer does **not** expose those actions. A model loading this skill cannot invent unavailable editor integrations.

## Validation checklist (run separately for each coding agent)

1. Confirm the agent discovers `arch-studio` from its skill folder and reads this SKILL.md.
2. In a temporary project, prepare an `architecture.json` containing both present and missing files.
3. Run `node panel.js <project>` and verify an HTTP 200 response and a `<section class="canvas"` diagram.
4. Add one previously absent declared file and confirm its status updates after refresh.
5. Click an existing file and confirm the read-only code preview works.
6. Confirm export options. Check that unavailable native sidebar controls are **not** claimed as supported.
7. For Git review, use the VS Code extension and verify the separate commit/push confirmation gates.
8. If an agent runs remotely, verify that local-browser reachability is handled explicitly.

## Upgrading installations

```sh
cd ~/.codex/skills/arch-studio && git pull --ff-only
# Repeat in any other installed agent skill directories.
```

If the repository is renamed, update each installed clone's origin:

```sh
git remote set-url origin https://github.com/asahi1005/architecture-studio.git
```

## Vendor documentation

- Codex: https://developers.openai.com/codex/skills/
- Claude Code: https://code.claude.com/docs/en/skills
- Gemini CLI: https://geminicli.com/docs/cli/skills/
- Grok Build: https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/08-skills.md
