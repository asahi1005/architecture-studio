---
name: arch-studio
description: Open the current project's interactive architecture diagram in the Codex right panel, or plan modules and dependencies in architecture.json for architecture-first development.
---

# Architecture Studio

When invoked as `$arch-studio` alone, open the current project's diagram immediately. Resolve panel.js relative to this SKILL.md and pass the target project's directory as its argument. If the model is missing, inspect the project and prepare its architecture.json first.

For Codex Desktop, reuse a known running panel URL only for the same project. Otherwise launch the bundled panel.js with Node on the desktop host (request host execution when the shell is network-isolated), passing the absolute project directory. Keep the process running. Before opening any tab, perform a bounded HTTP GET of the exact printed URL from the desktop host, check HTTP 200 and the architecture canvas in the HTML. A check inside an isolated launcher does not verify desktop reachability. If the probe fails, diagnose or restart the server and repeat the probe without opening a tab. After success use open_in_codex once with the browser target and right placement. A queued result already requested the tab: inspect or select that existing tab by URL; never create another just to verify. For a retry after navigation, navigate the existing tab to the verified replacement URL. Module links request a separate browser tab with a read-only source view. If the user asks for an editable source tab, open the corresponding workspace file with open_in_codex using the file target.

Design the architecture before writing implementation code. Keep the architecture useful as an implementation map rather than treating it as generated documentation.

When preparing the diagram, inspect the declared source files and fill missing module descriptions and fileNotes in architecture.json. Key each file note by its exact declared path. Write one short sentence in the user's language describing its concrete responsibility. Preserve user annotations. For missing files, identify planned behavior only when the model documents it. Generate notes during preparation so hovering can display them locally.

## Architecture-first workflow

1. Inspect the existing workspace and preserve its files, conventions, and Git history. Never initialize over or replace an existing project without explicit permission.
2. Create or update `architecture.json` before implementation. Give each independently understandable area a stable module ID, its real workspace-relative files, and its direct module dependencies.
3. Check that every `dependsOn` value names an existing module and that no listed file escapes the workspace.
4. Implement in dependency order when practical. Keep the module's `files` list synchronized when files are added, renamed, or removed.
5. Let `statusMode: "auto"` derive progress from files: no declared files present is `planned`, some present is `in-progress`, and all present is `completed`. Use `statusMode: "manual"` only when file existence cannot represent readiness. Use `blocked` to communicate an actual blocker.
6. Run the project's relevant checks and update the architecture if the implementation changed its boundaries.

## Git publication boundary

Git development state and remote synchronization are separate. The Architecture Studio preview may inspect Git state, diffs, dependencies, selected files, the current repository and branch, pending commits, and possible secrets without permission.

Do not commit or push automatically. The user chooses all modules, completed modules, or explicit modules; reviews the exact preview and commit message; and confirms the commit in the native confirmation dialog. A requested push requires a second native confirmation. Stop if the sensitive-information scan reports a finding, the workspace is not the repository root, or the target remote/branch is unexpected.

Never rewrite history, force-push, switch branches, create a remote, or overwrite unrelated files as part of this workflow unless the user separately requests that operation.
