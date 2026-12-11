import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { resolveRepoRoot, resolveRepoRootOrFallback } from "./git-ops.mjs";

const MAX_LOG_BYTES = 120 * 1024;
const GH_BIN = fs.existsSync("/opt/homebrew/bin/gh") ? "/opt/homebrew/bin/gh" : "gh";

function execGh(args, cwd) {
  return execFileSync(GH_BIN, args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
    stdio: ["pipe", "pipe", "pipe"],
  });
}

function tryExecGit(args, cwd) {
  try {
    return {
      ok: true,
      stdout: execFileSync("git", args, {
        cwd,
        encoding: "utf8",
        stdio: ["pipe", "pipe", "pipe"],
      }),
    };
  } catch {
    return { ok: false, stdout: "" };
  }
}

export function parseGitHubRepoFromRemoteUrl(url) {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  const httpsMatch = /^https?:\/\/github\.com\/([^/\s]+)\/([^/\s]+?)(?:\.git)?\/?$/i.exec(trimmed);
  if (httpsMatch) {
    return {
      owner: httpsMatch[1],
      repo: httpsMatch[2],
      fullName: `${httpsMatch[1]}/${httpsMatch[2]}`,
    };
  }
  const sshMatch = /^git@github\.com:([^/\s]+)\/([^/\s]+?)(?:\.git)?$/i.exec(trimmed);
  if (sshMatch) {
    return {
      owner: sshMatch[1],
      repo: sshMatch[2],
      fullName: `${sshMatch[1]}/${sshMatch[2]}`,
    };
  }
  return null;
}

export function detectGitHubRepo(repoPath, dataDir = "") {
  const { repoRoot, fallbackFrom } = resolveRepoRootOrFallback(repoPath, dataDir);
  if (!repoRoot) {
    return {
      supported: false,
      reason: "No git repository found.",
      repoRoot: null,
      fallbackFrom: fallbackFrom || "",
    };
  }
  const originRes = tryExecGit(["remote", "get-url", "origin"], repoRoot);
  if (originRes.ok) {
    const parsed = parseGitHubRepoFromRemoteUrl(originRes.stdout);
    if (parsed) {
      return { supported: true, ...parsed, repoRoot, fallbackFrom: fallbackFrom || "" };
    }
  }
  const allRemotes = tryExecGit(["remote", "-v"], repoRoot);
  if (allRemotes.ok) {
    for (const line of allRemotes.stdout.split("\n")) {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 2) {
        const parsed = parseGitHubRepoFromRemoteUrl(parts[1]);
        if (parsed) {
          return { supported: true, ...parsed, repoRoot, fallbackFrom: fallbackFrom || "" };
        }
      }
    }
  }
  return {
    supported: false,
    reason: "This repository has no GitHub remote.",
    repoRoot,
    fallbackFrom: fallbackFrom || "",
  };
}

function requireGitHubRepo(repoPath, dataDir = "") {
  const detected = detectGitHubRepo(repoPath, dataDir);
  if (!detected.supported) {
    throw new Error(detected.reason || "GitHub remote not found.");
  }
  return detected;
}

export function listPullRequests(repoPath, page = 1, perPage = 15, dataDir = "") {
  const detected = detectGitHubRepo(repoPath, dataDir);
  if (!detected.supported) {
    return {
      supported: false,
      reason: detected.reason,
      resolvedRepoRoot: detected.repoRoot,
      fallbackFrom: detected.fallbackFrom || "",
      page: 1,
      perPage,
      hasMore: false,
      openCount: 0,
      pullRequests: [],
    };
  }

  const safePage = Math.max(1, Number(page) || 1);
  const safePerPage = Math.min(50, Math.max(1, Number(perPage) || 15));
  const raw = execGh(
    [
      "api",
      `repos/${detected.owner}/${detected.repo}/pulls?state=all&sort=updated&direction=desc&per_page=${safePerPage}&page=${safePage}`,
    ],
    detected.repoRoot,
  );
  const items = JSON.parse(raw || "[]");
  const pullRequests = items.map((pr) => ({
    number: pr.number,
    title: pr.title,
    state: pr.merged_at ? "MERGED" : pr.state === "open" ? "OPEN" : "CLOSED",
    isDraft: Boolean(pr.draft),
    headRefName: pr.head?.ref || "",
    baseRefName: pr.base?.ref || "",
    author: pr.user?.login || "",
    updatedAt: pr.updated_at || "",
    mergedAt: pr.merged_at || null,
    url: pr.html_url || "",
  }));

  const openCount = pullRequests.filter((p) => p.state === "OPEN").length;

  return {
    supported: true,
    fullName: detected.fullName,
    resolvedRepoRoot: detected.repoRoot,
    fallbackFrom: detected.fallbackFrom || "",
    page: safePage,
    perPage: safePerPage,
    hasMore: items.length === safePerPage,
    openCount,
    pullRequests,
  };
}

const PR_DETAIL_QUERY = `
query($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      number
      title
      body
      state
      isDraft
      url
      headRefName
      baseRefName
      mergeable
      mergeStateStatus
      merged
      mergedAt
      author { login }
      headRef { id }
      commits(last: 1) {
        nodes {
          commit {
            statusCheckRollup {
              contexts(first: 50) {
                nodes {
                  __typename
                  ... on CheckRun {
                    name
                    status
                    conclusion
                    detailsUrl
                  }
                  ... on StatusContext {
                    context
                    state
                    targetUrl
                  }
                }
              }
            }
          }
        }
      }
      reviewThreads(first: 50) {
        nodes {
          id
          isResolved
          isOutdated
          path
          line
          originalLine
          comments(first: 20) {
            nodes {
              id
              body
              createdAt
              url
              author { login }
            }
          }
        }
      }
      comments(first: 50) {
        nodes {
          id
          body
          createdAt
          url
          author { login }
        }
      }
    }
  }
}`;

export function getPullRequestDetail(repoPath, prNumber, dataDir = "") {
  const detected = requireGitHubRepo(repoPath, dataDir);
  const raw = execGh(
    [
      "api",
      "graphql",
      "-f",
      `query=${PR_DETAIL_QUERY}`,
      "-F",
      `owner=${detected.owner}`,
      "-F",
      `name=${detected.repo}`,
      "-F",
      `number=${Number(prNumber)}`,
    ],
    detected.repoRoot,
  );
  const parsed = JSON.parse(raw);
  const prNode = parsed?.data?.repository?.pullRequest;
  if (!prNode) {
    throw new Error(`Pull request #${prNumber} not found in ${detected.fullName}.`);
  }

  const contextNodes =
    prNode.commits?.nodes?.[0]?.commit?.statusCheckRollup?.contexts?.nodes || [];
  const checks = contextNodes.map((node) => {
    if (node.__typename === "StatusContext") {
      return {
        name: node.context || "status",
        status: node.state === "PENDING" ? "IN_PROGRESS" : "COMPLETED",
        conclusion: node.state || "",
        url: node.targetUrl || "",
      };
    }
    return {
      name: node.name || "check",
      status: node.status || "",
      conclusion: node.conclusion || "",
      url: node.detailsUrl || "",
    };
  });

  const threads = (prNode.reviewThreads?.nodes || []).map((t) => ({
    id: t.id,
    isResolved: Boolean(t.isResolved),
    isOutdated: Boolean(t.isOutdated),
    path: t.path || "",
    line: t.line || t.originalLine || null,
    comments: (t.comments?.nodes || []).map((c) => ({
      id: c.id,
      body: c.body || "",
      createdAt: c.createdAt || "",
      url: c.url || "",
      author: c.author?.login || "unknown",
    })),
  }));

  const comments = (prNode.comments?.nodes || []).map((c) => ({
    id: c.id,
    body: c.body || "",
    createdAt: c.createdAt || "",
    url: c.url || "",
    author: c.author?.login || "unknown",
  }));

  return {
    supported: true,
    fullName: detected.fullName,
    resolvedRepoRoot: detected.repoRoot,
    fallbackFrom: detected.fallbackFrom || "",
    pr: {
      number: prNode.number,
      title: prNode.title,
      body: prNode.body || "",
      state: prNode.state,
      isDraft: Boolean(prNode.isDraft),
      url: prNode.url,
      headRefName: prNode.headRefName,
      baseRefName: prNode.baseRefName,
      mergeable: prNode.mergeable || "UNKNOWN",
      mergeStateStatus: prNode.mergeStateStatus || "UNKNOWN",
      merged: Boolean(prNode.merged),
      mergedAt: prNode.mergedAt || null,
      author: prNode.author?.login || "",
      headRefExists: Boolean(prNode.headRef),
      checks,
      threads,
      comments,
    },
  };
}

export function resolveReviewThread(repoPath, threadId, resolve = true, dataDir = "") {
  const detected = requireGitHubRepo(repoPath, dataDir);
  const mutation = resolve
    ? `mutation($threadId: ID!) { resolveReviewThread(input: { threadId: $threadId }) { thread { id isResolved } } }`
    : `mutation($threadId: ID!) { unresolveReviewThread(input: { threadId: $threadId }) { thread { id isResolved } } }`;
  execGh(
    ["api", "graphql", "-f", `query=${mutation}`, "-F", `threadId=${threadId}`],
    detected.repoRoot,
  );
  return { ok: true, threadId, isResolved: Boolean(resolve) };
}

export function replyToReviewThread(repoPath, threadId, body, dataDir = "") {
  const detected = requireGitHubRepo(repoPath, dataDir);
  const trimmed = typeof body === "string" ? body.trim() : "";
  if (!trimmed) {
    throw new Error("Reply text cannot be empty.");
  }
  const mutation = `
    mutation($threadId: ID!, $body: String!) {
      addPullRequestReviewThreadReply(input: { pullRequestReviewThreadId: $threadId, body: $body }) {
        comment { id }
      }
    }`;
  execGh(
    ["api", "graphql", "-f", `query=${mutation}`, "-F", `threadId=${threadId}`, "-F", `body=${trimmed}`],
    detected.repoRoot,
  );
  return { ok: true, threadId };
}

export function mergePullRequest(repoPath, prNumber, method = "merge", dataDir = "") {
  const detected = requireGitHubRepo(repoPath, dataDir);
  if (!["merge", "squash", "rebase"].includes(method)) {
    throw new Error(`Unsupported merge method: ${method}`);
  }
  execGh(
    ["pr", "merge", String(Number(prNumber)), "--repo", detected.fullName, `--${method}`],
    detected.repoRoot,
  );
  return { ok: true, prNumber: Number(prNumber), method };
}

export function deleteRemoteBranch(repoPath, branchName, dataDir = "") {
  const detected = requireGitHubRepo(repoPath, dataDir);
  const trimmed = typeof branchName === "string" ? branchName.trim() : "";
  if (!trimmed) {
    throw new Error("Branch name is required.");
  }
  if (trimmed === "main" || trimmed === "master") {
    throw new Error(`Refusing to delete protected branch "${trimmed}".`);
  }
  const encoded = trimmed.split("/").map(encodeURIComponent).join("/");
  execGh(
    ["api", "-X", "DELETE", `repos/${detected.owner}/${detected.repo}/git/refs/heads/${encoded}`],
    detected.repoRoot,
  );
  return { ok: true, branchName: trimmed };
}

export function listWorkflowRuns(repoPath, branch = "", page = 1, perPage = 20, dataDir = "") {
  const detected = detectGitHubRepo(repoPath, dataDir);
  if (!detected.supported) {
    return {
      supported: false,
      reason: detected.reason,
      resolvedRepoRoot: detected.repoRoot,
      fallbackFrom: detected.fallbackFrom || "",
      page: 1,
      perPage,
      totalCount: 0,
      hasMore: false,
      activeCount: 0,
      runs: [],
    };
  }
  const safePage = Math.max(1, Number(page) || 1);
  const safePerPage = Math.min(50, Math.max(1, Number(perPage) || 20));
  let endpoint = `repos/${detected.owner}/${detected.repo}/actions/runs?per_page=${safePerPage}&page=${safePage}`;
  if (branch && typeof branch === "string" && branch.trim()) {
    endpoint += `&branch=${encodeURIComponent(branch.trim())}`;
  }
  const raw = execGh(["api", endpoint], detected.repoRoot);
  const parsed = JSON.parse(raw || "{}");
  const rawRuns = Array.isArray(parsed.workflow_runs) ? parsed.workflow_runs : [];
  const totalCount = Number(parsed.total_count) || rawRuns.length;

  const runs = rawRuns.map((r) => ({
    databaseId: r.id,
    displayTitle: r.display_title || r.name || "",
    name: r.name || "",
    workflowName: r.name || "",
    status: r.status || "",
    conclusion: r.conclusion || "",
    headBranch: r.head_branch || "",
    event: r.event || "",
    createdAt: r.created_at || "",
    updatedAt: r.updated_at || "",
    url: r.html_url || "",
    number: r.run_number || 0,
  }));

  const activeCount = runs.filter(
    (r) => r.status === "in_progress" || r.status === "queued" || r.status === "waiting",
  ).length;
  return {
    supported: true,
    fullName: detected.fullName,
    resolvedRepoRoot: detected.repoRoot,
    fallbackFrom: detected.fallbackFrom || "",
    page: safePage,
    perPage: safePerPage,
    totalCount,
    hasMore: safePage * safePerPage < totalCount,
    activeCount,
    runs,
  };
}

export function getWorkflowRunDetail(repoPath, runId, dataDir = "") {
  const detected = requireGitHubRepo(repoPath, dataDir);
  const raw = execGh(
    [
      "run",
      "view",
      String(Number(runId)),
      "--repo",
      detected.fullName,
      "--json",
      "databaseId,displayTitle,workflowName,status,conclusion,headBranch,event,createdAt,updatedAt,url,jobs",
    ],
    detected.repoRoot,
  );
  const run = JSON.parse(raw);
  return {
    supported: true,
    fullName: detected.fullName,
    resolvedRepoRoot: detected.repoRoot,
    fallbackFrom: detected.fallbackFrom || "",
    run,
  };
}

export function getWorkflowRunFailedLogs(repoPath, runId, jobId = null, dataDir = "") {
  const detected = requireGitHubRepo(repoPath, dataDir);
  const args = [
    "run",
    "view",
    String(Number(runId)),
    "--repo",
    detected.fullName,
    "--log-failed",
  ];
  if (jobId !== null && jobId !== undefined) {
    args.push("--job", String(Number(jobId)));
  }
  let logs = "";
  try {
    logs = execGh(args, detected.repoRoot);
  } catch (error) {
    logs = error.stdout ? String(error.stdout) : String(error.message);
  }
  let truncated = false;
  if (logs.length > MAX_LOG_BYTES) {
    logs = logs.slice(-MAX_LOG_BYTES);
    truncated = true;
  }
  return { logs: logs || "No failed log output.", truncated };
}

export function rerunFailedWorkflowJobs(repoPath, runId, dataDir = "") {
  const detected = requireGitHubRepo(repoPath, dataDir);
  execGh(
    ["run", "rerun", String(Number(runId)), "--repo", detected.fullName, "--failed"],
    detected.repoRoot,
  );
  return { ok: true, runId: Number(runId) };
}

export function cancelWorkflowRun(repoPath, runId, dataDir = "") {
  const detected = requireGitHubRepo(repoPath, dataDir);
  execGh(
    ["run", "cancel", String(Number(runId)), "--repo", detected.fullName],
    detected.repoRoot,
  );
  return { ok: true, runId: Number(runId) };
}

export function listIssues(repoPath, stateFilter = "open", page = 1, perPage = 15, dataDir = "") {
  const detected = detectGitHubRepo(repoPath, dataDir);
  if (!detected.supported) {
    return {
      supported: false,
      reason: detected.reason,
      resolvedRepoRoot: detected.repoRoot,
      fallbackFrom: detected.fallbackFrom || "",
      page: 1,
      perPage,
      totalCount: 0,
      hasMore: false,
      openCount: 0,
      issues: [],
    };
  }
  const safePage = Math.max(1, Number(page) || 1);
  const safePerPage = Math.min(50, Math.max(1, Number(perPage) || 15));
  const normalizedFilter = ["open", "closed", "all"].includes(stateFilter) ? stateFilter : "open";
  let query = `repo:${detected.fullName} is:issue`;
  if (normalizedFilter === "open") query += " is:open";
  else if (normalizedFilter === "closed") query += " is:closed";

  const endpoint = `search/issues?q=${encodeURIComponent(query)}&sort=updated&order=desc&per_page=${safePerPage}&page=${safePage}`;
  const raw = execGh(["api", endpoint], detected.repoRoot);
  const parsed = JSON.parse(raw || "{}");
  const totalCount = Number(parsed.total_count) || 0;
  const items = Array.isArray(parsed.items) ? parsed.items : [];

  const issues = items.map((item) => ({
    number: item.number,
    title: item.title || "",
    state: item.state === "open" ? "OPEN" : "CLOSED",
    labels: (item.labels || []).map((l) => ({
      name: l.name || "",
      color: l.color || "",
    })),
    author: item.user?.login || "",
    commentsCount: item.comments || 0,
    createdAt: item.created_at || "",
    updatedAt: item.updated_at || "",
    url: item.html_url || "",
  }));

  return {
    supported: true,
    fullName: detected.fullName,
    resolvedRepoRoot: detected.repoRoot,
    fallbackFrom: detected.fallbackFrom || "",
    page: safePage,
    perPage: safePerPage,
    totalCount,
    hasMore: safePage * safePerPage < totalCount,
    openCount:
      normalizedFilter === "open"
        ? totalCount
        : issues.filter((i) => i.state === "OPEN").length,
    issues,
  };
}

export function getIssueDetail(repoPath, issueNumber, dataDir = "") {
  const detected = requireGitHubRepo(repoPath, dataDir);
  const num = Number(issueNumber);
  const rawIssue = execGh(
    ["api", `repos/${detected.owner}/${detected.repo}/issues/${num}`],
    detected.repoRoot,
  );
  const issueNode = JSON.parse(rawIssue);
  const rawComments = execGh(
    ["api", `repos/${detected.owner}/${detected.repo}/issues/${num}/comments?per_page=50`],
    detected.repoRoot,
  );
  const commentNodes = JSON.parse(rawComments || "[]");

  return {
    supported: true,
    fullName: detected.fullName,
    resolvedRepoRoot: detected.repoRoot,
    fallbackFrom: detected.fallbackFrom || "",
    issue: {
      number: issueNode.number,
      title: issueNode.title || "",
      body: issueNode.body || "",
      state: issueNode.state === "open" ? "OPEN" : "CLOSED",
      author: issueNode.user?.login || "",
      labels: (issueNode.labels || []).map((l) => ({
        name: l.name || "",
        color: l.color || "",
      })),
      createdAt: issueNode.created_at || "",
      updatedAt: issueNode.updated_at || "",
      url: issueNode.html_url || "",
      comments: commentNodes.map((c) => ({
        id: c.id,
        body: c.body || "",
        author: c.user?.login || "unknown",
        createdAt: c.created_at || "",
        url: c.html_url || "",
      })),
    },
  };
}

export function commentOnIssue(repoPath, issueNumber, body, dataDir = "") {
  const detected = requireGitHubRepo(repoPath, dataDir);
  const trimmed = typeof body === "string" ? body.trim() : "";
  if (!trimmed) {
    throw new Error("Comment text cannot be empty.");
  }
  const num = Number(issueNumber);
  execGh(
    [
      "api",
      "-X",
      "POST",
      `repos/${detected.owner}/${detected.repo}/issues/${num}/comments`,
      "-f",
      `body=${trimmed}`,
    ],
    detected.repoRoot,
  );
  return { ok: true, issueNumber: num };
}

export function setIssueState(repoPath, issueNumber, targetState, dataDir = "") {
  const detected = requireGitHubRepo(repoPath, dataDir);
  if (targetState !== "open" && targetState !== "closed") {
    throw new Error(`Unsupported issue state: ${targetState}`);
  }
  const num = Number(issueNumber);
  const cmd = targetState === "closed" ? "close" : "reopen";
  execGh(["issue", cmd, String(num), "--repo", detected.fullName], detected.repoRoot);
  return { ok: true, issueNumber: num, state: targetState === "open" ? "OPEN" : "CLOSED" };
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_HOSTS = new Set([
  "github.com",
  "raw.githubusercontent.com",
  "user-images.githubusercontent.com",
  "private-user-images.githubusercontent.com",
  "camo.githubusercontent.com",
]);

export function parseGitHubBlobImageUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;
  const host = parsed.hostname.toLowerCase();
  const segments = parsed.pathname.split("/").filter(Boolean);
  if (host === "github.com" && segments.length >= 5 && segments[2] === "blob") {
    return {
      owner: segments[0],
      repo: segments[1],
      ref: decodeURIComponent(segments[3]),
      filePath: segments.slice(4).map(decodeURIComponent).join("/"),
    };
  }
  if (host === "raw.githubusercontent.com" && segments.length >= 4) {
    return {
      owner: segments[0],
      repo: segments[1],
      ref: decodeURIComponent(segments[2]),
      filePath: segments.slice(3).map(decodeURIComponent).join("/"),
    };
  }
  return null;
}

export function inferImageMimeType(pathOrUrl) {
  const clean = String(pathOrUrl || "").split("?")[0].toLowerCase();
  if (clean.endsWith(".png")) return "image/png";
  if (clean.endsWith(".jpg") || clean.endsWith(".jpeg")) return "image/jpeg";
  if (clean.endsWith(".gif")) return "image/gif";
  if (clean.endsWith(".webp")) return "image/webp";
  if (clean.endsWith(".svg")) return "image/svg+xml";
  return "image/png";
}

export async function fetchGitHubImage(repoPath, rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error("Invalid image URL.");
  }
  if (parsed.protocol !== "https:" || !ALLOWED_IMAGE_HOSTS.has(parsed.hostname.toLowerCase())) {
    throw new Error("Unsupported image host.");
  }

  let cwd = process.cwd();
  if (repoPath) {
    try {
      cwd = resolveRepoRoot(repoPath);
    } catch {
      cwd = process.cwd();
    }
  }
  const blobInfo = parseGitHubBlobImageUrl(rawUrl);

  if (blobInfo) {
    const encodedPath = blobInfo.filePath.split("/").map(encodeURIComponent).join("/");
    const endpoint = `repos/${blobInfo.owner}/${blobInfo.repo}/contents/${encodedPath}?ref=${encodeURIComponent(blobInfo.ref)}`;
    const rawJson = execGh(["api", endpoint], cwd);
    const meta = JSON.parse(rawJson);
    if (meta.size && meta.size > MAX_IMAGE_BYTES) {
      throw new Error("Image exceeds 5 MB limit.");
    }
    let base64 = "";
    if (meta.encoding === "base64" && meta.content) {
      base64 = String(meta.content).replace(/\s+/g, "");
    } else if (meta.sha) {
      const blobJson = execGh(
        ["api", `repos/${blobInfo.owner}/${blobInfo.repo}/git/blobs/${meta.sha}`],
        cwd,
      );
      const blobData = JSON.parse(blobJson);
      base64 = String(blobData.content || "").replace(/\s+/g, "");
    }
    if (!base64) {
      throw new Error("Empty image content from GitHub.");
    }
    const mime = inferImageMimeType(blobInfo.filePath);
    return { dataUrl: `data:${mime};base64,${base64}` };
  }

  const token = execGh(["auth", "token"], cwd).trim();
  const res = await fetch(rawUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "image/*,*/*;q=0.8",
    },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch image (${res.status}).`);
  }
  const contentType = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  const mime = contentType.startsWith("image/") ? contentType : inferImageMimeType(rawUrl);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.byteLength > MAX_IMAGE_BYTES) {
    throw new Error("Image exceeds 5 MB limit.");
  }
  return { dataUrl: `data:${mime};base64,${buf.toString("base64")}` };
}
