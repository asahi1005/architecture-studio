---
name: arch-studio
description: Design, inspect, and track a project's file-backed interactive architecture diagram. Use for architecture-first coding, file-existence progress, module dependencies, or safe Git review across Codex, Claude Code, Gemini CLI, and Grok Build.
---

# Architecture Studio

This is a portable Agent Skill. The architecture model, viewer, and Git rules are the same on supported coding agents. Do not assume Codex-only tools or UI are present.

## Open the current project's diagram

When invoked alone, open the diagram of the **current target project**, not the installed skill's own repository (unless that repository is the target). Resolve the directory containing this SKILL.md as `SKILL_ROOT`, and the user's target project as an absolute `PROJECT_ROOT`. Keep the two paths distinct.

1. Check that Node.js 20+ is available, and that `SKILL_ROOT/panel.js` exists. If a model is missing, inspect `PROJECT_ROOT` and prepare `PROJECT_ROOT/architecture.json` first, preserving existing code and intended missing modules.
2. Start the bundled local viewer in a persistent host terminal, using argument arrays where possible:
   `node "<SKILL_ROOT>/panel.js" "<PROJECT_ROOT>"`
   The server binds to 127.0.0.1 with a random port and prints a project-scoped URL. Do not replace this with a static diagram.
3. From the **same host network context as the browser**, GET the exact URL, verify HTTP 200 and a page containing `<section class="canvas"`. A network-isolated agent shell's successful probe does not prove the desktop browser can reach the server. If the host is remote, arrange an explicitly authorized port forward first; do not expose the server on a public interface.
4. Reuse an existing verified panel for the **same** project when possible. Open the URL using the current agent's available browser/open-page capability. For Codex Desktop only, if `open_in_codex` is available, prefer the browser target with right placement. For Claude Code, Gemini CLI, and Grok Build, use their available browser integration or give the exact verified local URL to the user. Do not claim a native right panel exists if the client cannot display it.
5. If no browser or host execution capability is available, report the limitation and the precise launch command. Never claim the diagram opened when it did not.
6. Node links open a read-only file preview in a separate browser tab. If the user requests editing a file, use the agent's normal workspace-file opening/editing capability.

For agent-specific installation, invocation, and UI behavior, see `docs/platforms.md` alongside this SKILL.md.

## Architecture-first workflow

1. Inspect the existing workspace and preserve its files, conventions, and Git history. Never initialize over or replace an existing project without explicit permission.
2. Create or update `architecture.json` **before** implementing planned files. Give each independently understandable area a stable module ID, workspace-relative file paths, a description, and direct dependencies.
3. Validate that each `dependsOn` points to an existing module and that no declared file escapes the workspace.
4. Preserve planned nodes even when the referenced files do not exist. The complete graph describes the planned system; presence indicators describe the local workspace.
5. For missing module `description` or path-keyed `fileNotes`, inspect the source and provide a concise responsibility statement in the user's language. Preserve user-written notes; describe planned behavior of missing files only when documented by the model.
6. Implement in dependency order when practical, updating file paths on additions, renames, and deletions.
7. `statusMode: "auto"` derives module progress from file existence only: none = `planned`, some = `in-progress`, all = `completed`. `statusMode: "manual"` preserves a declared status. Use `blocked` only for an actual blocker. A present file does not prove it is functionally complete; optional per-file `fileStatus` is independent.
8. Run project checks where possible. Do not silently reclassify a module as functionally tested solely because its files exist.

## Git publication boundary

Development state and remote synchronization are separate. Read-only review may inspect Git status, diffs, dependencies, selected files, branch and remote, pending commits, and possible secrets.

Never commit or push automatically. The user chooses all changes, completed modules, or explicit modules; reviews the exact diff, scope, and commit message; and explicitly confirms commit. Pushing requires a **separate** explicit confirmation. If the current agent has no trusted native confirmation dialog, obtain explicit approval in conversation for each operation. Stop if sensitive content is detected, the workspace is not the repository root, or the expected remote/branch differs.

Never force-push, rewrite history, change branches or remotes, or overwrite unrelated files without separate authorization.
