import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const MAX_RECENT_REPOS = 15;
const MAX_WORKTREE_PARENTS = 50;
const MAX_QUICK_ACTIONS = 12;
const MAX_PREVIEW_BYTES = 256 * 1024;
const MAX_IMAGE_DIFF_BYTES = 5 * 1024 * 1024;

const IMAGE_MIME_BY_EXT = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".avif": "image/avif",
  ".bmp": "image/bmp",
};

function isImagePath(relPath) {
  const ext = path.extname(String(relPath || "")).toLowerCase();
  return Object.prototype.hasOwnProperty.call(IMAGE_MIME_BY_EXT, ext);
}

function inferImageMime(relPath) {
  const ext = path.extname(String(relPath || "")).toLowerCase();
  return IMAGE_MIME_BY_EXT[ext] || "image/png";
}

function tryExecGitBuffer(args, cwd) {
  try {
    return execFileSync("git", args, {
      cwd,
      encoding: null,
      maxBuffer: MAX_IMAGE_DIFF_BYTES + 1024 * 1024,
      stdio: ["pipe", "pipe", "pipe"],
    });
  } catch {
    return null;
  }
}

function execGit(args, cwd, options = {}) {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 50 * 1024 * 1024,
    stdio: ["pipe", "pipe", "pipe"],
    ...options,
  });
}

function hashText(text) {
  return crypto.createHash("sha1").update(text).digest("hex").slice(0, 16);
}

function tryExecGit(args, cwd) {
  try {
    return { ok: true, stdout: execGit(args, cwd) };
  } catch (error) {
    return {
      ok: false,
      stdout: error.stdout ? String(error.stdout) : "",
      stderr: error.stderr ? String(error.stderr) : String(error.message),
      status: error.status ?? 1,
    };
  }
}

export function resolveRepoRoot(targetPath) {
  if (!targetPath || typeof targetPath !== "string") {
    throw new Error("Repository path is required");
  }
  const expanded = path.resolve(targetPath);
  if (!fs.existsSync(expanded)) {
    throw new Error(`Path does not exist: ${expanded}`);
  }
  const stat = fs.statSync(expanded);
  const cwd = stat.isDirectory() ? expanded : path.dirname(expanded);
  const res = tryExecGit(["rev-parse", "--show-toplevel"], cwd);
  if (!res.ok) {
    throw new Error(`Not a git repository: ${cwd}`);
  }
  return fs.realpathSync(res.stdout.trim());
}

export function assertSafeRelativePath(repoRoot, relPath) {
  if (!relPath || typeof relPath !== "string") {
    throw new Error("File path must be a non-empty string");
  }
  if (path.isAbsolute(relPath)) {
    throw new Error(`Absolute file path is not allowed: ${relPath}`);
  }
  if (relPath.includes("\0")) {
    throw new Error("Invalid null byte in file path");
  }
  const resolvedRoot = fs.realpathSync(repoRoot);
  const resolved = path.resolve(resolvedRoot, relPath);
  if (resolved === resolvedRoot || !resolved.startsWith(resolvedRoot + path.sep)) {
    throw new Error(`Path escapes repository root: ${relPath}`);
  }
  return resolved;
}

export function listWorktrees(repoRoot) {
  const res = tryExecGit(["worktree", "list", "--porcelain"], repoRoot);
  if (!res.ok) {
    return [
      {
        path: repoRoot,
        branch: getCurrentBranch(repoRoot),
        head: "",
        isBare: false,
        isCurrent: true,
      },
    ];
  }
  const blocks = res.stdout.trim().split(/\n\n+/);
  const items = [];
  for (const block of blocks) {
    if (!block.trim()) continue;
    let wtPath = "";
    let head = "";
    let branch = "";
    let isBare = false;
    let isDetached = false;
    for (const line of block.split("\n")) {
      if (line.startsWith("worktree ")) {
        wtPath = line.slice("worktree ".length).trim();
      } else if (line.startsWith("HEAD ")) {
        head = line.slice("HEAD ".length).trim().slice(0, 7);
      } else if (line.startsWith("branch ")) {
        branch = line.slice("branch ".length).trim().replace(/^refs\/heads\//, "");
      } else if (line === "bare") {
        isBare = true;
      } else if (line === "detached") {
        isDetached = true;
      }
    }
    if (!wtPath) continue;
    let normalizedPath = wtPath;
    try {
      normalizedPath = fs.realpathSync(wtPath);
    } catch {
      // Keep original path if worktree directory is missing on disk.
    }
    items.push({
      path: normalizedPath,
      branch: isBare ? "(bare)" : branch || (isDetached ? `detached@${head}` : "(unknown)"),
      head,
      isBare,
      isCurrent: normalizedPath === repoRoot,
    });
  }
  return items;
}

export function getCurrentBranch(repoRoot) {
  const sym = tryExecGit(["symbolic-ref", "--short", "HEAD"], repoRoot);
  if (sym.ok && sym.stdout.trim()) {
    return sym.stdout.trim();
  }
  const rev = tryExecGit(["rev-parse", "--short", "HEAD"], repoRoot);
  if (rev.ok && rev.stdout.trim()) {
    return `detached@${rev.stdout.trim()}`;
  }
  return "HEAD (unborn)";
}

function getRecentReposFilePath(dataDir) {
  return path.join(dataDir, "recent-repos.json");
}

function getWorktreeParentsFilePath(dataDir) {
  return path.join(dataDir, "worktree-parents.json");
}

function loadWorktreeParents(dataDir) {
  if (!dataDir) return {};
  const filePath = getWorktreeParentsFilePath(dataDir);
  if (!fs.existsSync(filePath)) return {};
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function saveWorktreeParent(dataDir, worktreePath, mainRepoPath) {
  if (!dataDir || !worktreePath || !mainRepoPath || worktreePath === mainRepoPath) return;
  fs.mkdirSync(dataDir, { recursive: true });
  const map = loadWorktreeParents(dataDir);
  delete map[worktreePath];
  map[worktreePath] = mainRepoPath;
  const keys = Object.keys(map);
  while (keys.length > MAX_WORKTREE_PARENTS) {
    const oldest = keys.shift();
    delete map[oldest];
  }
  fs.writeFileSync(getWorktreeParentsFilePath(dataDir), JSON.stringify(map, null, 2), "utf8");
}

function normalizeQuickActionList(rawList) {
  if (!Array.isArray(rawList)) return [];
  const items = [];
  for (const item of rawList) {
    if (!item || typeof item !== "object") continue;
    const label = typeof item.label === "string" ? item.label.trim() : "";
    const message = typeof item.message === "string" ? item.message.trim() : "";
    if (!label || !message) continue;
    const title = typeof item.title === "string" ? item.title.trim() : "";
    items.push({ label, message, title });
    if (items.length >= MAX_QUICK_ACTIONS) break;
  }
  return items;
}

export function loadQuickActions(dataDir) {
  const empty = { toolbar: [], postCommit: [], postMerge: [] };
  if (!dataDir) return empty;
  const filePath = path.join(dataDir, "quick-actions.json");
  if (!fs.existsSync(filePath)) return empty;
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return empty;
    return {
      toolbar: normalizeQuickActionList(parsed.toolbar),
      postCommit: normalizeQuickActionList(parsed.postCommit),
      postMerge: normalizeQuickActionList(parsed.postMerge),
    };
  } catch {
    return empty;
  }
}

export function loadRecentRepos(dataDir) {
  if (!dataDir) return [];
  const filePath = getRecentReposFilePath(dataDir);
  if (!fs.existsSync(filePath)) return [];
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = [];
    for (const entry of parsed) {
      if (typeof entry === "string" && fs.existsSync(entry)) {
        valid.push(entry);
      }
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveRecentRepo(dataDir, repoRoot) {
  if (!dataDir || !repoRoot) return;
  fs.mkdirSync(dataDir, { recursive: true });
  const existing = loadRecentRepos(dataDir).filter((item) => item !== repoRoot);
  const updated = [repoRoot, ...existing].slice(0, MAX_RECENT_REPOS);
  fs.writeFileSync(getRecentReposFilePath(dataDir), JSON.stringify(updated, null, 2), "utf8");
}

function tokenizeForIntraline(text) {
  return text.match(/[A-Za-z0-9_]+|\s+|./g) || [];
}

function lcsDiffTokens(oldTokens, newTokens) {
  const n = oldTokens.length;
  const m = newTokens.length;
  if (n * m > 40000) {
    return null;
  }
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      if (oldTokens[i] === newTokens[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }
  const oldSegs = [];
  const newSegs = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (oldTokens[i] === newTokens[j]) {
      appendSegment(oldSegs, false, oldTokens[i]);
      appendSegment(newSegs, false, newTokens[j]);
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      appendSegment(oldSegs, true, oldTokens[i]);
      i += 1;
    } else {
      appendSegment(newSegs, true, newTokens[j]);
      j += 1;
    }
  }
  while (i < n) {
    appendSegment(oldSegs, true, oldTokens[i]);
    i += 1;
  }
  while (j < m) {
    appendSegment(newSegs, true, newTokens[j]);
    j += 1;
  }
  return [oldSegs, newSegs];
}

function appendSegment(segments, changed, text) {
  if (!text) return;
  if (segments.length > 0 && segments[segments.length - 1][0] === changed) {
    segments[segments.length - 1][1] += text;
  } else {
    segments.push([changed, text]);
  }
}

export function computeIntralineSegments(oldText, newText) {
  if (!oldText && !newText) {
    return [[], []];
  }
  const oldTokens = tokenizeForIntraline(oldText);
  const newTokens = tokenizeForIntraline(newText);
  const result = lcsDiffTokens(oldTokens, newTokens);
  if (result) {
    return result;
  }
  return [
    oldText ? [[true, oldText]] : [],
    newText ? [[true, newText]] : [],
  ];
}

function addIntralineToHunk(lines) {
  let index = 0;
  const total = lines.length;
  while (index < total) {
    if (lines[index].type !== "del") {
      index += 1;
      continue;
    }
    const delStart = index;
    while (index < total && lines[index].type === "del") {
      index += 1;
    }
    const addStart = index;
    while (index < total && lines[index].type === "add") {
      index += 1;
    }
    const pairCount = Math.min(addStart - delStart, index - addStart);
    for (let offset = 0; offset < pairCount; offset += 1) {
      const delLine = lines[delStart + offset];
      const addLine = lines[addStart + offset];
      const [oldSegs, newSegs] = computeIntralineSegments(delLine.text, addLine.text);
      delLine.segs = oldSegs;
      addLine.segs = newSegs;
    }
  }
}

function parseHunkHeader(line) {
  const match = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
  if (!match) return null;
  return {
    oldStart: Number.parseInt(match[1], 10),
    newStart: Number.parseInt(match[2], 10),
  };
}

function parseSingleFileDiff(diffText, section, filePath, oldPath, statusChar) {
  const entry = {
    id: `${section}:${filePath}`,
    section,
    path: filePath,
    oldPath: oldPath && oldPath !== filePath ? oldPath : "",
    status: statusChar || "M",
    additions: 0,
    deletions: 0,
    binary: false,
    isImage: isImagePath(filePath),
    truncated: false,
    untracked: false,
    hunks: [],
  };

  if (!diffText || !diffText.trim()) {
    return entry;
  }
  if (diffText.length > MAX_PREVIEW_BYTES) {
    entry.truncated = true;
    return entry;
  }

  let currentHunk = null;
  let oldLine = 0;
  let newLine = 0;

  for (const rawLine of diffText.split("\n")) {
    if (
      rawLine.startsWith("Binary files ") ||
      rawLine === "GIT binary patch"
    ) {
      entry.binary = true;
      continue;
    }
    if (rawLine.startsWith("@@ ")) {
      const parsed = parseHunkHeader(rawLine);
      if (parsed) {
        if (currentHunk) {
          addIntralineToHunk(currentHunk.lines);
        }
        currentHunk = {
          header: rawLine,
          oldStart: parsed.oldStart,
          newStart: parsed.newStart,
          lines: [],
        };
        oldLine = parsed.oldStart;
        newLine = parsed.newStart;
        entry.hunks.push(currentHunk);
      }
      continue;
    }
    if (!currentHunk) {
      continue;
    }
    if (rawLine.startsWith("+")) {
      currentHunk.lines.push({
        type: "add",
        oldLine: null,
        newLine,
        text: rawLine.slice(1),
      });
      newLine += 1;
      entry.additions += 1;
    } else if (rawLine.startsWith("-")) {
      currentHunk.lines.push({
        type: "del",
        oldLine,
        newLine: null,
        text: rawLine.slice(1),
      });
      oldLine += 1;
      entry.deletions += 1;
    } else if (rawLine.startsWith(" ")) {
      currentHunk.lines.push({
        type: "ctx",
        oldLine,
        newLine,
        text: rawLine.slice(1),
      });
      oldLine += 1;
      newLine += 1;
    }
  }

  if (currentHunk) {
    addIntralineToHunk(currentHunk.lines);
  }
  return entry;
}

function buildUntrackedFileEntry(repoRoot, relPath) {
  const entry = {
    id: `unstaged:${relPath}`,
    section: "unstaged",
    path: relPath,
    oldPath: "",
    status: "A",
    additions: 0,
    deletions: 0,
    binary: false,
    isImage: isImagePath(relPath),
    truncated: false,
    untracked: true,
    totalNewLines: 0,
    hunks: [],
  };

  let fullPath;
  try {
    fullPath = assertSafeRelativePath(repoRoot, relPath);
  } catch {
    return entry;
  }

  let stat;
  try {
    stat = fs.lstatSync(fullPath);
  } catch {
    return entry;
  }

  if (stat.isSymbolicLink() || stat.isDirectory()) {
    return entry;
  }
  if (stat.size > MAX_PREVIEW_BYTES) {
    entry.truncated = true;
    return entry;
  }

  const buffer = fs.readFileSync(fullPath);
  if (buffer.includes(0) || entry.isImage) {
    entry.binary = true;
    return entry;
  }

  const content = buffer.toString("utf8");
  const rawLines = content === "" ? [] : content.split(/\r?\n/);
  if (rawLines.length > 0 && rawLines[rawLines.length - 1] === "") {
    rawLines.pop();
  }
  if (rawLines.length === 0) {
    return entry;
  }

  const hunkLines = rawLines.map((lineText, idx) => ({
    type: "add",
    oldLine: null,
    newLine: idx + 1,
    text: lineText,
  }));
  entry.additions = rawLines.length;
  entry.totalNewLines = rawLines.length;
  entry.hunks.push({
    header: `@@ -0,0 +1,${rawLines.length} @@`,
    oldStart: 0,
    newStart: 1,
    lines: hunkLines,
  });
  return entry;
}

function parsePorcelainStatusZ(rawOutput) {
  const records = [];
  const tokens = rawOutput.split("\0");
  let index = 0;
  while (index < tokens.length) {
    const token = tokens[index];
    index += 1;
    if (!token || token.length < 4) continue;
    const x = token[0];
    const y = token[1];
    const filePath = token.slice(3);
    let oldPath = "";
    if (x === "R" || x === "C" || y === "R" || y === "C") {
      oldPath = tokens[index] || "";
      index += 1;
    }
    records.push({ x, y, path: filePath, oldPath });
  }
  return records;
}

function normalizeStatusChar(char) {
  if (char === "A" || char === "M" || char === "D" || char === "R" || char === "C") {
    return char;
  }
  return "M";
}

function findFallbackRepoRoot(dataDir, failedPath = "") {
  if (failedPath) {
    const parents = loadWorktreeParents(dataDir);
    const parentCandidate = parents[failedPath] || parents[path.resolve(failedPath)];
    if (parentCandidate) {
      try {
        return resolveRepoRoot(parentCandidate);
      } catch {
        // Parent repo no longer exists; fall back to recent repos.
      }
    }
  }
  const validRoots = [];
  for (const candidate of loadRecentRepos(dataDir)) {
    try {
      const root = resolveRepoRoot(candidate);
      validRoots.push(root);
    } catch {
      // Skip stale recent repository path.
    }
  }
  for (const root of validRoots) {
    const branch = getCurrentBranch(root);
    if (branch === "main" || branch === "master") {
      return root;
    }
  }
  if (validRoots.length > 0) {
    return validRoots[0];
  }
  try {
    return resolveRepoRoot(process.cwd());
  } catch {
    return null;
  }
}

function unquoteGitPath(rawPath) {
  if (!rawPath) return "";
  const cleaned = rawPath.replace(/\t$/, "");
  if (cleaned.startsWith('"') && cleaned.endsWith('"') && cleaned.length >= 2) {
    return cleaned.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  }
  return cleaned;
}

function splitGitBatchDiff(rawOutput) {
  const map = new Map();
  if (!rawOutput) return map;

  const chunks = rawOutput.split(/(?=^diff --git )/m);
  for (const chunk of chunks) {
    if (!chunk.startsWith("diff --git ")) continue;
    const headerEnd = chunk.indexOf("\n");
    const headerLine = headerEnd === -1 ? chunk : chunk.slice(0, headerEnd);
    const lines = chunk.split("\n");

    let targetPath = "";
    let plusPath = "";
    let minusPath = "";
    for (let i = 1; i < lines.length && i < 16; i += 1) {
      const line = lines[i];
      if (line.startsWith("@@ ") || line.startsWith("Binary files ") || line === "GIT binary patch") {
        break;
      }
      if (line.startsWith("rename to ")) {
        targetPath = unquoteGitPath(line.slice("rename to ".length));
        break;
      }
      if (line.startsWith("copy to ")) {
        targetPath = unquoteGitPath(line.slice("copy to ".length));
        break;
      }
      if (line.startsWith("+++ b/")) {
        plusPath = unquoteGitPath(line.slice("+++ b/".length));
      } else if (line.startsWith("--- a/")) {
        minusPath = unquoteGitPath(line.slice("--- a/".length));
      }
    }

    if (!targetPath) {
      if (plusPath && plusPath !== "/dev/null") {
        targetPath = plusPath;
      } else if (minusPath && minusPath !== "/dev/null") {
        targetPath = minusPath;
      } else {
        const bMatch = / b\/(.+)$/.exec(headerLine);
        if (bMatch) {
          targetPath = unquoteGitPath(bMatch[1]);
        }
      }
    }

    if (targetPath) {
      map.set(targetPath, chunk);
    }
  }
  return map;
}

function countLinesOnDisk(repoRoot, relPath) {
  let fullPath;
  try {
    fullPath = assertSafeRelativePath(repoRoot, relPath);
  } catch {
    return 0;
  }
  let stat;
  try {
    stat = fs.lstatSync(fullPath);
  } catch {
    return 0;
  }
  if (stat.isSymbolicLink() || stat.isDirectory() || stat.size === 0) {
    return 0;
  }
  const buf = fs.readFileSync(fullPath);
  if (buf.includes(0)) {
    return 0;
  }
  return splitFileLines(buf.toString("utf8")).length;
}

function computeFileContentHash(entry) {
  return hashText(
    JSON.stringify([
      entry.section,
      entry.path,
      entry.oldPath,
      entry.status,
      entry.binary,
      entry.truncated,
      entry.totalNewLines,
      entry.hunks,
    ]),
  );
}

function computeFingerprintFromParts(repoRoot, branch, worktreeStdout, statusStdout, records) {
  const parts = [repoRoot, branch, worktreeStdout || "", statusStdout || ""];
  const indexRes = tryExecGit(["rev-parse", "--git-path", "index"], repoRoot);
  if (indexRes.ok && indexRes.stdout.trim()) {
    const indexPath = path.resolve(repoRoot, indexRes.stdout.trim());
    try {
      const idxStat = fs.lstatSync(indexPath);
      parts.push(`idx:${idxStat.mtimeMs}:${idxStat.size}`);
    } catch {
      parts.push("idx:missing");
    }
  }
  for (const rec of records) {
    try {
      const full = assertSafeRelativePath(repoRoot, rec.path);
      const st = fs.lstatSync(full);
      parts.push(`${rec.x}${rec.y}:${rec.path}:${st.mtimeMs}:${st.size}`);
    } catch {
      parts.push(`${rec.x}${rec.y}:${rec.path}:missing`);
    }
  }
  return hashText(parts.join("\0"));
}

export function resolveRepoRootOrFallback(repoPath, dataDir) {
  let repoRoot = null;
  let fallbackFrom = "";
  if (repoPath) {
    try {
      repoRoot = resolveRepoRoot(repoPath);
    } catch {
      fallbackFrom = repoPath;
      repoRoot = findFallbackRepoRoot(dataDir, repoPath);
    }
  } else {
    repoRoot = findFallbackRepoRoot(dataDir);
  }
  return { repoRoot, fallbackFrom };
}

export function getGitFingerprint(repoPath, dataDir) {
  let repoRoot = null;
  if (repoPath) {
    if (!fs.existsSync(path.resolve(repoPath))) {
      return { exists: false, repoRoot: null, fingerprint: "" };
    }
    try {
      repoRoot = resolveRepoRoot(repoPath);
    } catch {
      return { exists: false, repoRoot: null, fingerprint: "" };
    }
  } else {
    repoRoot = findFallbackRepoRoot(dataDir);
  }
  if (!repoRoot) {
    return { exists: false, repoRoot: null, fingerprint: "" };
  }

  const branch = getCurrentBranch(repoRoot);
  const wtRes = tryExecGit(["worktree", "list", "--porcelain"], repoRoot);
  const statusRes = tryExecGit(
    ["--no-optional-locks", "-c", "core.quotepath=false", "status", "--porcelain=v1", "-z", "-uall"],
    repoRoot,
  );
  const statusOut = statusRes.ok ? statusRes.stdout : "";
  const records = statusRes.ok ? parsePorcelainStatusZ(statusOut) : [];
  const fingerprint = computeFingerprintFromParts(
    repoRoot,
    branch,
    wtRes.ok ? wtRes.stdout : "",
    statusOut,
    records,
  );
  return { exists: true, repoRoot, fingerprint };
}

function buildProjectGroupEntry(worktrees) {
  const valid = (worktrees || []).filter((w) => w && !w.isBare && w.path);
  if (!valid.length) return null;
  const mainRoot = valid[0].path;
  const sorted = [
    valid[0],
    ...valid.slice(1).sort((a, b) => String(a.branch || "").localeCompare(String(b.branch || ""))),
  ];
  return {
    projectRoot: mainRoot,
    projectName: path.basename(mainRoot) || mainRoot,
    worktrees: sorted.map((w) => ({
      path: w.path,
      branch: w.branch || "",
      isMain: w.path === mainRoot,
    })),
  };
}

function buildRepoGroups(activeRepoRoot, activeWorktrees, recentRepos) {
  const groups = [];
  const seenProjects = new Set();
  const seenWorktrees = new Set();

  function addGroupFromWorktrees(wts) {
    const group = buildProjectGroupEntry(wts);
    if (!group || seenProjects.has(group.projectRoot)) return;
    seenProjects.add(group.projectRoot);
    for (const wt of group.worktrees) {
      seenWorktrees.add(wt.path);
    }
    groups.push(group);
  }

  if (activeRepoRoot && activeWorktrees?.length) {
    addGroupFromWorktrees(activeWorktrees);
  }

  for (const candidate of recentRepos || []) {
    if (!candidate || seenWorktrees.has(candidate)) continue;
    try {
      const root = resolveRepoRoot(candidate);
      if (seenWorktrees.has(root)) continue;
      const wts = listWorktrees(root);
      addGroupFromWorktrees(wts);
    } catch {
      // Skip stale recent repository path.
    }
  }

  return groups;
}

export function loadGitState(repoPath, dataDir) {
  const { repoRoot, fallbackFrom } = resolveRepoRootOrFallback(repoPath, dataDir);

  if (!repoRoot) {
    return {
      repoRoot: null,
      repoName: "",
      branch: "",
      fallbackFrom,
      fingerprint: "",
      worktrees: [],
      recentRepos: loadRecentRepos(dataDir),
      repoGroups: [],
      quickActions: loadQuickActions(dataDir),
      counts: { staged: 0, unstaged: 0, untracked: 0, additions: 0, deletions: 0 },
      stagedFiles: [],
      unstagedFiles: [],
    };
  }

  const branch = getCurrentBranch(repoRoot);
  const wtRes = tryExecGit(["worktree", "list", "--porcelain"], repoRoot);
  const worktrees = listWorktrees(repoRoot);
  if (worktrees.length > 0 && !worktrees[0].isBare) {
    const mainWtPath = worktrees[0].path;
    if (mainWtPath !== repoRoot) {
      saveRecentRepo(dataDir, mainWtPath);
    }
    for (const wt of worktrees) {
      if (wt.path && wt.path !== mainWtPath) {
        saveWorktreeParent(dataDir, wt.path, mainWtPath);
      }
    }
  }
  saveRecentRepo(dataDir, repoRoot);
  const recentRepos = loadRecentRepos(dataDir);

  const statusRes = tryExecGit(
    ["--no-optional-locks", "-c", "core.quotepath=false", "status", "--porcelain=v1", "-z", "-uall"],
    repoRoot,
  );
  const statusOut = statusRes.ok ? statusRes.stdout : "";
  const records = statusRes.ok ? parsePorcelainStatusZ(statusOut) : [];

  const hasStaged = records.some((rec) => rec.x !== " " && rec.x !== "?");
  const hasUnstaged = records.some((rec) => rec.y !== " " && rec.y !== "?");

  const stagedDiffMap = hasStaged
    ? splitGitBatchDiff(
        tryExecGit(
          [
            "-c",
            "core.quotepath=false",
            "diff",
            "--cached",
            "--no-color",
            "-U3",
            "--find-renames",
            "--no-ext-diff",
          ],
          repoRoot,
        ).stdout,
      )
    : new Map();

  const unstagedDiffMap = hasUnstaged
    ? splitGitBatchDiff(
        tryExecGit(
          [
            "-c",
            "core.quotepath=false",
            "diff",
            "--no-color",
            "-U3",
            "--no-ext-diff",
          ],
          repoRoot,
        ).stdout,
      )
    : new Map();

  const stagedFiles = [];
  const unstagedFiles = [];
  const unstagedPaths = new Set();
  let untrackedCount = 0;

  for (const rec of records) {
    if (rec.x === "?" && rec.y === "?") {
      untrackedCount += 1;
      unstagedFiles.push(buildUntrackedFileEntry(repoRoot, rec.path));
      continue;
    }

    if (rec.x !== " " && rec.x !== "?") {
      const diffChunk = stagedDiffMap.get(rec.path) || "";
      stagedFiles.push(
        parseSingleFileDiff(
          diffChunk,
          "staged",
          rec.path,
          rec.oldPath,
          normalizeStatusChar(rec.x),
        ),
      );
    }

    if (rec.y !== " " && rec.y !== "?") {
      unstagedPaths.add(rec.path);
      const diffChunk = unstagedDiffMap.get(rec.path) || "";
      unstagedFiles.push(
        parseSingleFileDiff(
          diffChunk,
          "unstaged",
          rec.path,
          "",
          normalizeStatusChar(rec.y),
        ),
      );
    }
  }

  let additions = 0;
  let deletions = 0;
  for (const file of [...stagedFiles, ...unstagedFiles]) {
    additions += file.additions;
    deletions += file.deletions;
    if (file.binary || file.truncated || file.status === "D") {
      file.totalNewLines = 0;
    } else if (!file.untracked) {
      if (file.section === "unstaged" || !unstagedPaths.has(file.path)) {
        file.totalNewLines = countLinesOnDisk(repoRoot, file.path);
      } else {
        const text = readFileTextForSection(repoRoot, file.path, "staged");
        file.totalNewLines = text === null ? 0 : splitFileLines(text).length;
      }
    }
    file.contentHash = computeFileContentHash(file);
  }

  const fingerprint = computeFingerprintFromParts(
    repoRoot,
    branch,
    wtRes.ok ? wtRes.stdout : "",
    statusOut,
    records,
  );

  const repoGroups = buildRepoGroups(repoRoot, worktrees, recentRepos);

  return {
    repoRoot,
    repoName: path.basename(repoRoot),
    branch,
    fallbackFrom,
    fingerprint,
    worktrees,
    recentRepos,
    repoGroups,
    quickActions: loadQuickActions(dataDir),
    counts: {
      staged: stagedFiles.length,
      unstaged: unstagedFiles.length,
      untracked: untrackedCount,
      additions,
      deletions,
    },
    stagedFiles,
    unstagedFiles,
  };
}

function splitFileLines(text) {
  if (!text) return [];
  const lines = text.split(/\r?\n/);
  if (lines.length > 0 && lines[lines.length - 1] === "") {
    lines.pop();
  }
  return lines;
}

function readFileTextForSection(repoRoot, relPath, section) {
  const resolved = assertSafeRelativePath(repoRoot, relPath);
  if (section === "staged") {
    const idxRes = tryExecGit(["show", `:${relPath}`], repoRoot);
    if (idxRes.ok) return idxRes.stdout;
    const headRes = tryExecGit(["show", `HEAD:${relPath}`], repoRoot);
    return headRes.ok ? headRes.stdout : null;
  }
  if (fs.existsSync(resolved)) {
    const stat = fs.lstatSync(resolved);
    if (!stat.isDirectory() && !stat.isSymbolicLink()) {
      const buf = fs.readFileSync(resolved);
      if (!buf.includes(0)) {
        return buf.toString("utf8");
      }
      return null;
    }
  }
  const idxRes = tryExecGit(["show", `:${relPath}`], repoRoot);
  return idxRes.ok ? idxRes.stdout : null;
}

export function readFileContextLines(repoPath, relPath, section, startLine, endLine) {
  const repoRoot = resolveRepoRoot(repoPath);
  const text = readFileTextForSection(repoRoot, relPath, section);
  if (text === null) {
    return { totalLines: 0, lines: [] };
  }
  const allLines = splitFileLines(text);
  const totalLines = allLines.length;
  if (totalLines === 0) {
    return { totalLines: 0, lines: [] };
  }
  const start = Math.max(1, Math.min(totalLines, Number(startLine) || 1));
  const end = Math.max(start, Math.min(totalLines, Number(endLine) || start));
  const lines = [];
  for (let ln = start; ln <= end; ln += 1) {
    lines.push({ lineNumber: ln, text: allLines[ln - 1] });
  }
  return { totalLines, lines };
}

export function stageFiles(repoPath, paths = [], all = false) {
  const repoRoot = resolveRepoRoot(repoPath);
  if (all) {
    execGit(["add", "-A"], repoRoot);
    return;
  }
  if (!Array.isArray(paths) || paths.length === 0) {
    throw new Error("No paths provided to stage");
  }
  for (const relPath of paths) {
    assertSafeRelativePath(repoRoot, relPath);
  }
  execGit(["add", "--", ...paths], repoRoot);
}

export function unstageFiles(repoPath, paths = [], all = false) {
  const repoRoot = resolveRepoRoot(repoPath);
  const hasHead = tryExecGit(["rev-parse", "--verify", "HEAD"], repoRoot).ok;

  if (all) {
    if (hasHead) {
      execGit(["reset", "-q", "HEAD"], repoRoot);
    } else {
      tryExecGit(["rm", "-rq", "--cached", "."], repoRoot);
    }
    return;
  }

  if (!Array.isArray(paths) || paths.length === 0) {
    throw new Error("No paths provided to unstage");
  }
  for (const relPath of paths) {
    assertSafeRelativePath(repoRoot, relPath);
  }
  if (hasHead) {
    execGit(["reset", "-q", "HEAD", "--", ...paths], repoRoot);
  } else {
    execGit(["rm", "-q", "--cached", "--", ...paths], repoRoot);
  }
}

export function discardFiles(repoPath, items = []) {
  const repoRoot = resolveRepoRoot(repoPath);
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("No items provided to discard");
  }
  for (const item of items) {
    const relPath = item?.path;
    const resolved = assertSafeRelativePath(repoRoot, relPath);
    if (item?.untracked) {
      fs.rmSync(resolved, { recursive: true, force: false });
    } else {
      execGit(["checkout", "--", relPath], repoRoot);
    }
  }
}

export function commitChanges(repoPath, message) {
  const repoRoot = resolveRepoRoot(repoPath);
  const trimmed = typeof message === "string" ? message.trim() : "";
  if (!trimmed) {
    throw new Error("Commit message cannot be empty");
  }
  const stagedNames = execGit(["diff", "--cached", "--name-only"], repoRoot).trim();
  if (!stagedNames) {
    throw new Error("No staged changes to commit");
  }
  execGit(["commit", "-F", "-"], repoRoot, { input: `${trimmed}\n` });
  const hash = execGit(["rev-parse", "HEAD"], repoRoot).trim();
  const shortHash = execGit(["rev-parse", "--short", "HEAD"], repoRoot).trim();
  const summary = execGit(["log", "-1", "--pretty=%s"], repoRoot).trim();
  const branch = getCurrentBranch(repoRoot);
  return { hash, shortHash, summary, branch };
}

export function readImageDiff(
  repoPath,
  relPath,
  section,
  oldPath = "",
  status = "M",
  untracked = false,
  dataDir = "",
) {
  const { repoRoot } = resolveRepoRootOrFallback(repoPath, dataDir);
  if (!repoRoot) {
    throw new Error("Repository not found");
  }
  assertSafeRelativePath(repoRoot, relPath);
  if (oldPath) {
    assertSafeRelativePath(repoRoot, oldPath);
  }

  const mime = inferImageMime(relPath);
  let oldBuf = null;
  let newBuf = null;

  if (section === "staged") {
    if (status !== "A") {
      oldBuf = tryExecGitBuffer(["show", `HEAD:${oldPath || relPath}`], repoRoot);
    }
    if (status !== "D") {
      newBuf = tryExecGitBuffer(["show", `:${relPath}`], repoRoot);
    }
  } else {
    if (!untracked && status !== "A") {
      oldBuf = tryExecGitBuffer(["show", `:${relPath}`], repoRoot);
      if (!oldBuf) {
        oldBuf = tryExecGitBuffer(["show", `HEAD:${relPath}`], repoRoot);
      }
    }
    if (status !== "D") {
      try {
        const fullPath = assertSafeRelativePath(repoRoot, relPath);
        const stat = fs.lstatSync(fullPath);
        if (!stat.isSymbolicLink() && !stat.isDirectory()) {
          newBuf = fs.readFileSync(fullPath);
        }
      } catch {
        newBuf = null;
      }
    }
  }

  let truncated = false;
  let oldDataUrl = "";
  let oldBytes = 0;
  if (oldBuf) {
    oldBytes = oldBuf.byteLength;
    if (oldBytes > MAX_IMAGE_DIFF_BYTES) {
      truncated = true;
    } else {
      oldDataUrl = `data:${mime};base64,${oldBuf.toString("base64")}`;
    }
  }

  let newDataUrl = "";
  let newBytes = 0;
  if (newBuf) {
    newBytes = newBuf.byteLength;
    if (newBytes > MAX_IMAGE_DIFF_BYTES) {
      truncated = true;
    } else {
      newDataUrl = `data:${mime};base64,${newBuf.toString("base64")}`;
    }
  }

  return { mime, oldDataUrl, oldBytes, newDataUrl, newBytes, truncated };
}
