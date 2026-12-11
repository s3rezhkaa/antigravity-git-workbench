# Git Workbench for Antigravity

An interactive, GitHub-styled MCP App plugin for **Antigravity** to review diffs, stage/unstage files and folders, commit changes, and manage GitHub Pull Requests, Actions, and Issues without leaving your IDE.

![Git Workbench Changes Light](docs/screenshots/changes-light.png)

## Features

- **VS Code-style Changes Tree & Staging:** Stage, unstage, or discard individual files or entire folders (`+` / `−`), filter files, switch repositories or git worktrees, and commit with automatic scroll-anchor preservation.
- **GitHub-styled Diff Viewer:** Unified and Split views, Light and Dark themes, PrettyLights syntax highlighting, intraline word diffs, and on-demand hidden context expansion (`Expand down` / `Expand up`).
- **Fast on Large Working Trees:** Batched `git diff` execution, lightweight fingerprint polling every 3 seconds, DOM card caching, and `IntersectionObserver` lazy rendering.
- **Pull Requests:** Paginated PR list, Markdown rendering (tables, code blocks, collapsible `<details>`), CI checks, review threads (reply & resolve), conversation comments with in-panel image zoom, merge (`Create a merge commit`, `Squash and merge`, `Rebase and merge`), and remote branch deletion.
- **GitHub Actions:** Paginated workflow runs, job & step status, failed job logs, re-run failed jobs, and run cancellation.
- **Issues:** Paginated issue list with GitHub-colored labels, comment posting, and open/close state management.
- **Responsive Layout:** Adapts from wide desktop panes down to mobile viewports.

<details>
<summary>More screenshots (Dark Split View, Pull Requests, Mobile)</summary>

![Git Workbench Changes Dark](docs/screenshots/changes-dark.png)

![Git Workbench Pull Requests](docs/screenshots/pull-requests.png)

![Git Workbench Mobile](docs/screenshots/mobile.png)

</details>

## Prerequisites

- **Node.js** 20+ (`node` available on `PATH`)
- **git**
- **GitHub CLI (`gh`)** (optional, required for the Pull Requests, Actions, and Issues tabs)

## Installation (Antigravity Plugin)

1. Clone the repository into your Antigravity plugins directory (or clone anywhere and symlink it):

   ```bash
   git clone https://github.com/s3rezhkaa/antigravity-git-workbench.git ~/.gemini/config/plugins/git-workbench
   ```

2. Install dependencies and build the UI bundle:

   ```bash
   cd ~/.gemini/config/plugins/git-workbench
   npm install
   npm run build:ui
   ```

3. Enable **Git Workbench** in Antigravity's Plugins Manager (or restart Antigravity) and ask the agent to open Git Workbench, or click its entrypoint in the side pane.

> **macOS / GUI PATH note:** If Antigravity launches MCP servers without Homebrew's `bin` directory on `PATH` and `node` fails to start, set `"command": "/opt/homebrew/bin/node"` (or the output of `which node`) in `mcp_config.json`.

## Custom Quick Actions (Optional)

You can add your own chat-shortcut buttons to the top bar, post-commit box, and merged-PR panel without modifying the repository by creating `quick-actions.json` inside your plugin data directory (for example `~/.gemini/antigravity/plugin_data/git-workbench/quick-actions.json`):

```json
{
  "toolbar": [
    { "label": "Review", "message": "Please review the current changes.", "title": "Ask agent to review changes" }
  ],
  "postCommit": [
    { "label": "Run CI check", "message": "Committed {{shortHash}} ({{summary}}). Please run tests." }
  ],
  "postMerge": [
    { "label": "Clean up branch", "message": "PR #{{prNumber}} ({{branch}}) is merged. Please clean up local branches." }
  ]
}
```

Supported placeholders: `{{shortHash}}`, `{{summary}}`, `{{branch}}`, and `{{prNumber}}`.

## Development & Tests

```bash
npm run build:ui   # Bundle ui/app.js + ui/template.html -> dist/app.html
npm test           # Run unit, integration, and MCP server tests
```

## License

[MIT](LICENSE)
