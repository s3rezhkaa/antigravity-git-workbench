import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import {
  commitChanges,
  discardFiles,
  getGitFingerprint,
  listWorktrees,
  loadGitState,
  loadQuickActions,
  loadRecentRepos,
  readFileContextLines,
  readImageDiff,
  resolveRepoRoot,
  saveRecentRepo,
  stageFiles,
  unstageFiles,
} from "../server/git-ops.mjs";
import {
  deleteRemoteBranch,
  detectGitHubRepo,
  fetchGitHubImage,
  parseGitHubBlobImageUrl,
  parseGitHubRepoFromRemoteUrl,
} from "../server/github-ops.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, "..");

function git(args, cwd) {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
  });
}

function createTempRepo(withInitialCommit = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gw-test-"));
  git(["init", "-b", "main"], dir);
  git(["config", "user.name", "Test User"], dir);
  git(["config", "user.email", "test@example.com"], dir);
  if (withInitialCommit) {
    fs.writeFileSync(path.join(dir, "README.md"), "hello\n", "utf8");
    fs.writeFileSync(path.join(dir, "keep.txt"), "line1\nline2\n", "utf8");
    fs.writeFileSync(path.join(dir, "old-name.txt"), "rename me\n", "utf8");
    git(["add", "."], dir);
    git(["commit", "-m", "init"], dir);
  }
  return fs.realpathSync(dir);
}

test("unborn HEAD supports stage, unstage, and initial commit", () => {
  const repo = createTempRepo(false);
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "gw-data-"));
  try {
    fs.writeFileSync(path.join(repo, "first.txt"), "first line\n", "utf8");
    let state = loadGitState(repo, dataDir);
    assert.equal(state.branch, "main");
    assert.equal(state.counts.staged, 0);
    assert.equal(state.counts.untracked, 1);

    stageFiles(repo, ["first.txt"]);
    state = loadGitState(repo, dataDir);
    assert.equal(state.counts.staged, 1);
    assert.equal(state.counts.untracked, 0);

    unstageFiles(repo, ["first.txt"]);
    state = loadGitState(repo, dataDir);
    assert.equal(state.counts.staged, 0);
    assert.equal(state.counts.untracked, 1);

    stageFiles(repo, [], true);
    const commit = commitChanges(repo, "feat: initial commit\n\n- added first file");
    assert.equal(commit.summary, "feat: initial commit");
    assert.equal(commit.branch, "main");
    const fullBody = git(["log", "-1", "--pretty=%B"], repo);
    assert.equal(fullBody.includes("Co-Authored-By:"), false);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});

test("loadGitState handles partially staged, renamed, deleted, untracked, and binary files", () => {
  const repo = createTempRepo(true);
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "gw-data-"));
  try {
    // Partially staged file
    fs.writeFileSync(path.join(repo, "README.md"), "hello\nstaged line\n", "utf8");
    git(["add", "README.md"], repo);
    fs.writeFileSync(
      path.join(repo, "README.md"),
      "hello\nstaged line\nunstaged line\n",
      "utf8",
    );

    // Rename
    git(["mv", "old-name.txt", "new-name.txt"], repo);

    // Delete unstaged
    fs.rmSync(path.join(repo, "keep.txt"));

    // Untracked text & binary
    fs.writeFileSync(path.join(repo, "src.ts"), "const x: number = 42;\n", "utf8");
    fs.writeFileSync(path.join(repo, "img.bin"), Buffer.from([0, 1, 2, 3, 0]));

    const state = loadGitState(repo, dataDir);
    assert.equal(state.repoRoot, repo);
    assert.ok(state.stagedFiles.some((f) => f.id === "staged:README.md"));
    assert.ok(state.unstagedFiles.some((f) => f.id === "unstaged:README.md"));

    const renamed = state.stagedFiles.find((f) => f.path === "new-name.txt");
    assert.ok(renamed);
    assert.equal(renamed.status, "R");
    assert.equal(renamed.oldPath, "old-name.txt");

    const deleted = state.unstagedFiles.find((f) => f.path === "keep.txt");
    assert.ok(deleted);
    assert.equal(deleted.status, "D");

    const untrackedTs = state.unstagedFiles.find((f) => f.path === "src.ts");
    assert.ok(untrackedTs);
    assert.equal(untrackedTs.untracked, true);
    assert.equal(untrackedTs.additions, 1);

    const binary = state.unstagedFiles.find((f) => f.path === "img.bin");
    assert.ok(binary);
    assert.equal(binary.binary, true);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});

test("worktree listing, stage/unstage all, discard, and commit validation", () => {
  const repo = createTempRepo(true);
  const wtParent = fs.mkdtempSync(path.join(os.tmpdir(), "gw-wt-"));
  const wtPath = path.join(wtParent, "feature-branch");
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "gw-data-"));
  try {
    git(["worktree", "add", "-b", "feat/demo", wtPath], repo);
    const resolvedWt = resolveRepoRoot(wtPath);
    const worktrees = listWorktrees(resolvedWt);
    assert.equal(worktrees.length, 2);
    assert.ok(worktrees.some((w) => w.branch === "feat/demo" && w.isCurrent));

    saveRecentRepo(dataDir, resolvedWt);
    assert.deepEqual(loadRecentRepos(dataDir), [resolvedWt]);

    fs.writeFileSync(path.join(resolvedWt, "README.md"), "modified\n", "utf8");
    fs.writeFileSync(path.join(resolvedWt, "temp.txt"), "untracked\n", "utf8");

    assert.throws(() => commitChanges(resolvedWt, ""), /empty/i);
    assert.throws(() => commitChanges(resolvedWt, "feat: nothing"), /No staged/i);
    assert.throws(
      () => discardFiles(resolvedWt, [{ path: "../escape.txt", untracked: true }]),
      /escapes/i,
    );

    stageFiles(resolvedWt, [], true);
    let state = loadGitState(resolvedWt, dataDir);
    assert.equal(state.counts.staged, 2);

    unstageFiles(resolvedWt, [], true);
    state = loadGitState(resolvedWt, dataDir);
    assert.equal(state.counts.staged, 0);

    discardFiles(resolvedWt, [
      { path: "README.md", untracked: false },
      { path: "temp.txt", untracked: true },
    ]);
    state = loadGitState(resolvedWt, dataDir);
    assert.equal(state.counts.staged, 0);
    assert.equal(state.counts.unstaged, 0);
  } finally {
    try {
      git(["worktree", "remove", "--force", wtPath], repo);
    } catch {
      // Ignore cleanup errors.
    }
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(wtParent, { recursive: true, force: true });
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});

test("MCP server exposes UI resource, entrypoints, app-only tools, and open_git_workbench", async () => {
  const repo = createTempRepo(true);
  const storageFolder = fs.mkdtempSync(path.join(os.tmpdir(), "gw-data-"));
  fs.writeFileSync(path.join(repo, "README.md"), "changed via mcp\n", "utf8");

  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [path.join(PLUGIN_ROOT, "server", "index.mjs"), `--data-dir=${storageFolder}`],
  });
  const client = new Client({ name: "gw-test-client", version: "1.0.0" });

  try {
    await client.connect(transport);
    const { tools } = await client.listTools();

    const openTool = tools.find((tool) => tool.name === "open_git_workbench");
    assert.ok(openTool);
    assert.equal(openTool._meta?.ui?.resourceUri, "ui://git-workbench/app.html");
    assert.equal(openTool._meta?.["com.google.antigravity/ui"]?.entrypoints?.length, 2);

    for (const appOnlyName of [
      "git_load_state",
      "git_read_context",
      "git_stage_files",
      "git_unstage_files",
      "git_discard_files",
      "git_commit",
      "gh_list_prs",
      "gh_get_pr_detail",
      "gh_resolve_thread",
      "gh_reply_thread",
      "gh_merge_pr",
      "gh_delete_remote_branch",
      "gh_list_runs",
      "gh_get_run_detail",
      "gh_get_run_failed_logs",
      "gh_rerun_failed",
      "gh_cancel_run",
      "gh_list_issues",
      "gh_get_issue_detail",
      "gh_comment_issue",
      "gh_set_issue_state",
      "gh_fetch_image",
    ]) {
      const matchedTool = tools.find((tool) => tool.name === appOnlyName);
      assert.ok(matchedTool, `Missing tool ${appOnlyName}`);
      assert.deepEqual(matchedTool._meta?.ui?.visibility, ["app"]);
    }

    const uiResource = await client.readResource({ uri: "ui://git-workbench/app.html" });
    assert.equal(uiResource.contents[0].mimeType, "text/html;profile=mcp-app");
    const uiHtml = uiResource.contents[0].text;
    assert.ok(uiHtml.includes("Git Workbench"));
    assert.match(uiHtml, /html\[data-theme="dark"\]\s*\{[^}]*color-scheme:\s*dark;/);
    assert.match(uiHtml, /html\[data-theme="dark"\]\s*\{[^}]*--bg-canvas:\s*#262427;/);
    assert.match(uiHtml, /html\[data-theme="dark"\]\s*\{[^}]*--bg-subtle:\s*#2e2c30;/);
    assert.match(uiHtml, /html\[data-theme="dark"\]\s*\{[^}]*--bg-hover:\s*#363338;/);
    assert.match(uiHtml, /html\[data-theme="dark"\]\s*\{[^}]*--border:\s*#434046;/);
    assert.match(uiHtml, /html\[data-theme="dark"\]\s*\{[^}]*--text-muted:\s*#a6a3a9;/);
    assert.match(uiHtml, /html\[data-theme="dark"\]\s*\{[^}]*--accent-text:\s*#6cb6ff;/);

    const openToolOutput = await client.callTool({
      name: "open_git_workbench",
      arguments: { repoPath: repo, commitMessage: "feat: test message" },
    });
    assert.equal(openToolOutput.isError, undefined);
    assert.equal(openToolOutput.structuredContent.repoRoot, repo);
    assert.equal(openToolOutput.structuredContent.commitMessage, "feat: test message");
    assert.equal(openToolOutput.structuredContent.counts.unstaged, 1);
    assert.equal("stagedFiles" in openToolOutput.structuredContent, false);
  } finally {
    await client.close();
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(storageFolder, { recursive: true, force: true });
  }
});

test("readFileContextLines returns clamped context lines for staged and unstaged sections", () => {
  const repo = createTempRepo(true);
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "gw-data-"));
  try {
    const lines = Array.from({ length: 12 }, (_, idx) => `line ${idx + 1}`).join("\n") + "\n";
    fs.writeFileSync(path.join(repo, "README.md"), lines, "utf8");
    git(["add", "README.md"], repo);
    fs.writeFileSync(
      path.join(repo, "README.md"),
      lines + "extra line 13\n",
      "utf8",
    );

    const state = loadGitState(repo, dataDir);
    const stagedFile = state.stagedFiles.find((f) => f.path === "README.md");
    const unstagedFile = state.unstagedFiles.find((f) => f.path === "README.md");
    assert.equal(stagedFile.totalNewLines, 12);
    assert.equal(unstagedFile.totalNewLines, 13);

    const stagedCtx = readFileContextLines(repo, "README.md", "staged", 10, 50);
    assert.equal(stagedCtx.totalLines, 12);
    assert.deepEqual(stagedCtx.lines, [
      { lineNumber: 10, text: "line 10" },
      { lineNumber: 11, text: "line 11" },
      { lineNumber: 12, text: "line 12" },
    ]);

    const unstagedCtx = readFileContextLines(repo, "README.md", "unstaged", 12, 13);
    assert.equal(unstagedCtx.totalLines, 13);
    assert.deepEqual(unstagedCtx.lines, [
      { lineNumber: 12, text: "line 12" },
      { lineNumber: 13, text: "extra line 13" },
    ]);

    assert.throws(
      () => readFileContextLines(repo, "../secret.txt", "unstaged", 1, 5),
      /escapes/i,
    );
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});

test("github-ops parses remote URLs, detects GitHub repos, and protects main/master", () => {
  assert.deepEqual(parseGitHubRepoFromRemoteUrl("https://github.com/octocat/example-repo.git"), {
    owner: "octocat",
    repo: "example-repo",
    fullName: "octocat/example-repo",
  });
  assert.deepEqual(parseGitHubRepoFromRemoteUrl("git@github.com:octocat/example-repo.git"), {
    owner: "octocat",
    repo: "example-repo",
    fullName: "octocat/example-repo",
  });
  assert.equal(parseGitHubRepoFromRemoteUrl("https://gitlab.com/org/repo.git"), null);

  const repo = createTempRepo(true);
  try {
    const noRemote = detectGitHubRepo(repo);
    assert.equal(noRemote.supported, false);

    git(["remote", "add", "origin", "https://github.com/octocat/example-repo.git"], repo);
    const withRemote = detectGitHubRepo(repo);
    assert.equal(withRemote.supported, true);
    assert.equal(withRemote.fullName, "octocat/example-repo");

    assert.throws(() => deleteRemoteBranch(repo, "main"), /protected/i);
    assert.throws(() => deleteRemoteBranch(repo, "master"), /protected/i);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

test("loadGitState automatically falls back to main repo when active worktree is deleted", () => {
  const mainRepo = createTempRepo(true);
  const wtParent = fs.mkdtempSync(path.join(os.tmpdir(), "gw-wt-del-"));
  const wtPath = path.join(wtParent, "deleted-branch");
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "gw-data-del-"));
  try {
    git(["worktree", "add", "-b", "feat/to-delete", wtPath], mainRepo);
    const resolvedWt = resolveRepoRoot(wtPath);

    const wtState = loadGitState(resolvedWt, dataDir);
    assert.equal(wtState.repoRoot, resolvedWt);
    assert.equal(wtState.branch, "feat/to-delete");
    assert.equal(wtState.fallbackFrom, "");

    git(["worktree", "remove", "--force", resolvedWt], mainRepo);

    const fallbackState = loadGitState(resolvedWt, dataDir);
    assert.equal(fallbackState.repoRoot, mainRepo);
    assert.equal(fallbackState.branch, "main");
    assert.equal(fallbackState.fallbackFrom, resolvedWt);
  } finally {
    fs.rmSync(mainRepo, { recursive: true, force: true });
    fs.rmSync(wtParent, { recursive: true, force: true });
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});

test("parseGitHubBlobImageUrl parses blob and raw URLs and rejects unrelated hosts", () => {
  assert.deepEqual(
    parseGitHubBlobImageUrl(
      "https://github.com/octocat/example-repo/blob/pr-assets/pr-90/home-health-card.png?raw=true",
    ),
    {
      owner: "octocat",
      repo: "example-repo",
      ref: "pr-assets",
      filePath: "pr-90/home-health-card.png",
    },
  );
  assert.deepEqual(
    parseGitHubBlobImageUrl(
      "https://raw.githubusercontent.com/octocat/example-repo/main/docs/shot.jpg",
    ),
    {
      owner: "octocat",
      repo: "example-repo",
      ref: "main",
      filePath: "docs/shot.jpg",
    },
  );
  assert.equal(parseGitHubBlobImageUrl("https://example.com/img.png"), null);
});

test("batch diff parses modified, added, deleted, renamed, spaced paths and preserves totalNewLines", () => {
  const repo = createTempRepo(true);
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "gw-data-batch-"));
  try {
    fs.writeFileSync(path.join(repo, "keep me.txt"), "a\nb\n", "utf8");
    fs.writeFileSync(path.join(repo, "to-rename.txt"), "old1\nold2\n", "utf8");
    fs.writeFileSync(path.join(repo, "to-delete.txt"), "bye\n", "utf8");
    git(["add", "keep me.txt", "to-rename.txt", "to-delete.txt"], repo);
    git(["commit", "-m", "setup files"], repo);

    fs.writeFileSync(path.join(repo, "keep me.txt"), "a\nb\nc\n", "utf8");
    git(["mv", "to-rename.txt", "renamed file.txt"], repo);
    fs.rmSync(path.join(repo, "to-delete.txt"));
    fs.writeFileSync(path.join(repo, "README.md"), "# initial\nstaged line\n", "utf8");
    git(["add", "keep me.txt", "to-delete.txt", "README.md"], repo);
    fs.writeFileSync(path.join(repo, "README.md"), "# initial\nstaged line\nunstaged line\n", "utf8");

    const state = loadGitState(repo, dataDir);
    const keepStaged = state.stagedFiles.find((f) => f.path === "keep me.txt");
    const renamedStaged = state.stagedFiles.find((f) => f.path === "renamed file.txt");
    const deletedStaged = state.stagedFiles.find((f) => f.path === "to-delete.txt");
    const readmeStaged = state.stagedFiles.find((f) => f.path === "README.md");
    const readmeUnstaged = state.unstagedFiles.find((f) => f.path === "README.md");

    assert.ok(keepStaged && keepStaged.hunks.length === 1);
    assert.equal(keepStaged.totalNewLines, 3);
    assert.ok(renamedStaged && renamedStaged.status === "R");
    assert.equal(renamedStaged.oldPath, "to-rename.txt");
    assert.ok(deletedStaged && deletedStaged.status === "D");
    assert.equal(deletedStaged.totalNewLines, 0);
    assert.equal(readmeStaged.totalNewLines, 2);
    assert.equal(readmeUnstaged.totalNewLines, 3);
    assert.ok(readmeStaged.contentHash && readmeUnstaged.contentHash);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});

test("getGitFingerprint stays stable when unchanged and changes on edit or staging", () => {
  const repo = createTempRepo(true);
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "gw-data-fp-"));
  try {
    fs.writeFileSync(path.join(repo, "README.md"), "edit 1\n", "utf8");
    const state1 = loadGitState(repo, dataDir);
    const fp1 = getGitFingerprint(repo, dataDir);
    const fp2 = getGitFingerprint(repo, dataDir);
    assert.equal(fp1.exists, true);
    assert.equal(fp1.fingerprint, state1.fingerprint);
    assert.equal(fp2.fingerprint, fp1.fingerprint);

    fs.writeFileSync(path.join(repo, "README.md"), "edit 1 and more\n", "utf8");
    const fp3 = getGitFingerprint(repo, dataDir);
    assert.notEqual(fp3.fingerprint, fp1.fingerprint);

    stageFiles(repo, ["README.md"]);
    const fp4 = getGitFingerprint(repo, dataDir);
    assert.notEqual(fp4.fingerprint, fp3.fingerprint);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});

test("loadGitState handles 50 unstaged files quickly using batched diff", () => {
  const repo = createTempRepo(true);
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "gw-data-perf-"));
  try {
    for (let i = 0; i < 50; i += 1) {
      fs.writeFileSync(path.join(repo, `file-${i}.txt`), `line 1\nline 2\nfile ${i}\n`, "utf8");
    }
    git(["add", "."], repo);
    git(["commit", "-m", "add 50 files"], repo);

    for (let i = 0; i < 50; i += 1) {
      fs.writeFileSync(path.join(repo, `file-${i}.txt`), `line 1\nline 2 changed\nfile ${i}\n`, "utf8");
    }

    const start = performance.now();
    const state = loadGitState(repo, dataDir);
    const elapsedMs = performance.now() - start;

    assert.equal(state.unstagedFiles.length, 50);
    assert.equal(state.counts.unstaged, 50);
    assert.ok(elapsedMs < 1000, `Expected < 1000ms for 50 files, got ${elapsedMs.toFixed(1)}ms`);
    console.log(`  [bench] git loadGitState 50 unstaged files: ${elapsedMs.toFixed(1)}ms`);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});

test("detectGitHubRepo falls back to main repo when active worktree is deleted", () => {
  const mainRepo = createTempRepo(true);
  const wtParent = fs.mkdtempSync(path.join(os.tmpdir(), "gw-gh-wt-"));
  const wtPath = path.join(wtParent, "deleted-branch");
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "gw-gh-data-"));
  try {
    git(["remote", "add", "origin", "https://github.com/octocat/example-repo.git"], mainRepo);
    git(["worktree", "add", "-b", "feat/to-delete-gh", wtPath], mainRepo);
    const resolvedWt = resolveRepoRoot(wtPath);
    loadGitState(resolvedWt, dataDir);

    git(["worktree", "remove", "--force", resolvedWt], mainRepo);

    const detected = detectGitHubRepo(resolvedWt, dataDir);
    assert.equal(detected.supported, true);
    assert.equal(detected.fullName, "octocat/example-repo");
    assert.equal(detected.repoRoot, mainRepo);
    assert.equal(detected.fallbackFrom, resolvedWt);
  } finally {
    fs.rmSync(mainRepo, { recursive: true, force: true });
    fs.rmSync(wtParent, { recursive: true, force: true });
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});

test("fetchGitHubImage tolerates a deleted repoPath without failing path resolution", async () => {
  await assert.rejects(
    () => fetchGitHubImage("/nonexistent/deleted-worktree", "https://example.com/a.png"),
    /Unsupported image host/i,
  );
});

test("readImageDiff returns before/after data URLs for untracked, modified, staged, and deleted images", () => {
  const repo = createTempRepo(true);
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "gw-img-data-"));
  try {
    const pngV1 = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x0d, 0x0a, 0x1a, 0x0a, 0x01]);
    const pngV2 = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x0d, 0x0a, 0x1a, 0x0a, 0x02, 0x03]);
    fs.writeFileSync(path.join(repo, "shot.webp"), pngV1);

    const untrackedState = loadGitState(repo, dataDir);
    const untrackedFile = untrackedState.unstagedFiles.find((f) => f.path === "shot.webp");
    assert.equal(untrackedFile.binary, true);
    assert.equal(untrackedFile.isImage, true);

    const untrackedDiff = readImageDiff(repo, "shot.webp", "unstaged", "", "A", true, dataDir);
    assert.equal(untrackedDiff.mime, "image/webp");
    assert.equal(untrackedDiff.oldDataUrl, "");
    assert.ok(untrackedDiff.newDataUrl.startsWith("data:image/webp;base64,"));
    assert.equal(untrackedDiff.newBytes, pngV1.byteLength);

    git(["add", "shot.webp"], repo);
    git(["commit", "-m", "add shot"], repo);

    fs.writeFileSync(path.join(repo, "shot.webp"), pngV2);
    const unstagedDiff = readImageDiff(repo, "shot.webp", "unstaged", "", "M", false, dataDir);
    assert.equal(unstagedDiff.oldBytes, pngV1.byteLength);
    assert.equal(unstagedDiff.newBytes, pngV2.byteLength);
    assert.notEqual(unstagedDiff.oldDataUrl, unstagedDiff.newDataUrl);

    stageFiles(repo, ["shot.webp"]);
    const stagedDiff = readImageDiff(repo, "shot.webp", "staged", "", "M", false, dataDir);
    assert.equal(stagedDiff.oldBytes, pngV1.byteLength);
    assert.equal(stagedDiff.newBytes, pngV2.byteLength);

    fs.rmSync(path.join(repo, "shot.webp"));
    const deletedDiff = readImageDiff(repo, "shot.webp", "unstaged", "", "D", false, dataDir);
    assert.equal(deletedDiff.oldBytes, pngV2.byteLength);
    assert.equal(deletedDiff.newDataUrl, "");
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});

test("deleted worktree falls back to its own parent repo even when another repo on main is more recent", () => {
  const repoA = createTempRepo(true);
  const repoB = createTempRepo(true);
  const wtParent = fs.mkdtempSync(path.join(os.tmpdir(), "gw-multi-wt-"));
  const wtA = path.join(wtParent, "wt-a");
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "gw-multi-data-"));
  try {
    git(["remote", "add", "origin", "https://github.com/octocat/repo-a.git"], repoA);
    git(["remote", "add", "origin", "https://github.com/octocat/repo-b.git"], repoB);
    git(["worktree", "add", "-b", "feat/branch-a", wtA], repoA);
    const resolvedWtA = resolveRepoRoot(wtA);

    loadGitState(resolvedWtA, dataDir);
    const repoBState = loadGitState(repoB, dataDir);
    assert.equal(repoBState.repoGroups.length, 2);
    assert.equal(repoBState.repoGroups[0].projectRoot, repoB);
    assert.equal(repoBState.repoGroups[1].projectRoot, repoA);
    assert.equal(repoBState.repoGroups[1].worktrees.length, 2);
    assert.equal(repoBState.repoGroups[1].worktrees[0].isMain, true);
    assert.equal(repoBState.repoGroups[1].worktrees[1].branch, "feat/branch-a");

    git(["worktree", "remove", "--force", resolvedWtA], repoA);

    const stateAfterDelete = loadGitState(resolvedWtA, dataDir);
    assert.equal(stateAfterDelete.repoRoot, repoA);
    assert.equal(stateAfterDelete.branch, "main");
    assert.equal(stateAfterDelete.fallbackFrom, resolvedWtA);

    const detectedAfterDelete = detectGitHubRepo(resolvedWtA, dataDir);
    assert.equal(detectedAfterDelete.supported, true);
    assert.equal(detectedAfterDelete.fullName, "octocat/repo-a");
    assert.equal(detectedAfterDelete.repoRoot, repoA);
  } finally {
    fs.rmSync(repoA, { recursive: true, force: true });
    fs.rmSync(repoB, { recursive: true, force: true });
    fs.rmSync(wtParent, { recursive: true, force: true });
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});

test("loadQuickActions reads optional quick-actions.json safely and exposes it in loadGitState", () => {
  const repo = createTempRepo(true);
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "gw-qa-data-"));
  try {
    assert.deepEqual(loadQuickActions(dataDir), {
      toolbar: [],
      postCommit: [],
      postMerge: [],
    });

    const qaPath = path.join(dataDir, "quick-actions.json");
    fs.writeFileSync(qaPath, "{not valid json", "utf8");
    assert.deepEqual(loadQuickActions(dataDir), {
      toolbar: [],
      postCommit: [],
      postMerge: [],
    });

    fs.writeFileSync(
      qaPath,
      JSON.stringify({
        toolbar: [
          { label: "Check", message: "Run checks", title: "Run all checks" },
          { label: "", message: "ignored" },
        ],
        postCommit: [{ label: "Notify", message: "Committed {{shortHash}}" }],
        postMerge: [{ label: "Cleanup", message: "Clean {{branch}}" }],
      }),
      "utf8",
    );

    const state = loadGitState(repo, dataDir);
    assert.deepEqual(state.quickActions, {
      toolbar: [{ label: "Check", message: "Run checks", title: "Run all checks" }],
      postCommit: [{ label: "Notify", message: "Committed {{shortHash}}", title: "" }],
      postMerge: [{ label: "Cleanup", message: "Clean {{branch}}", title: "" }],
    });
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});
