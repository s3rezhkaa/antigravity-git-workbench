import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  commitChanges,
  discardFiles,
  getGitFingerprint,
  loadGitState,
  readFileContextLines,
  readImageDiff,
  stageFiles,
  unstageFiles,
} from "./git-ops.mjs";
import {
  cancelWorkflowRun,
  commentOnIssue,
  deleteRemoteBranch,
  fetchGitHubImage,
  getIssueDetail,
  getPullRequestDetail,
  getWorkflowRunDetail,
  getWorkflowRunFailedLogs,
  listIssues,
  listPullRequests,
  listWorkflowRuns,
  mergePullRequest,
  replyToReviewThread,
  rerunFailedWorkflowJobs,
  resolveReviewThread,
  setIssueState,
} from "./github-ops.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, "..");
const APP_URI = "ui://git-workbench/app.html";

function parseDataDir(argv) {
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith("--data-dir=")) {
      return arg.slice("--data-dir=".length);
    }
    if (arg === "--data-dir" && argv[i + 1]) {
      return argv[i + 1];
    }
  }
  return path.join(os.homedir(), ".gemini", "config", "plugins", "git-workbench", ".data");
}

function readAppHtml() {
  const htmlPath = process.env.GIT_WORKBENCH_HTML || path.join(PLUGIN_ROOT, "dist", "app.html");
  if (!fs.existsSync(htmlPath)) {
    throw new Error(`UI bundle not found at ${htmlPath}. Run 'npm run build:ui' first.`);
  }
  return fs.readFileSync(htmlPath, "utf8");
}

function formatErrorResult(error) {
  const message = error instanceof Error ? error.message : String(error);
  return {
    isError: true,
    content: [{ type: "text", text: message }],
  };
}

const DATA_DIR = parseDataDir(process.argv.slice(2));

const server = new McpServer({
  name: "git-workbench",
  version: "1.0.0",
});

server.registerResource(
  "Git Workbench UI",
  APP_URI,
  {
    title: "Git Workbench",
    description: "Interactive GitHub-styled git diff, staging, and commit panel.",
    mimeType: "text/html;profile=mcp-app",
    _meta: {
      ui: {
        prefersBorder: false,
        csp: {
          resourceDomains: [
            "https://github.com",
            "https://*.githubusercontent.com",
            "https://*.githubassets.com",
          ],
        },
      },
    },
  },
  async (uri) => ({
    contents: [
      {
        uri: uri.href,
        mimeType: "text/html;profile=mcp-app",
        text: readAppHtml(),
      },
    ],
  }),
);

server.registerTool(
  "open_git_workbench",
  {
    title: "Git Workbench",
    description:
      "Open the interactive GitHub-styled Git Workbench panel for reviewing diffs, staging/unstaging files, and committing changes in a repository or worktree.",
    inputSchema: {
      repoPath: z
        .string()
        .optional()
        .describe("Optional path to the repository or active worktree."),
      commitMessage: z
        .string()
        .optional()
        .describe("Optional suggested commit message to pre-fill in the commit box."),
    },
    _meta: {
      ui: {
        resourceUri: APP_URI,
      },
      "com.google.antigravity/ui": {
        entrypoints: [
          { type: "aux_pane", title: "Git Workbench" },
          { type: "global", title: "Git Workbench" },
        ],
      },
    },
  },
  async ({ repoPath, commitMessage } = {}) => {
    try {
      const state = loadGitState(repoPath, DATA_DIR);
      const summary = state.repoRoot
        ? `Git Workbench opened for ${state.repoName} (${state.branch}): staged ${state.counts.staged}, unstaged ${state.counts.unstaged}, +${state.counts.additions} / -${state.counts.deletions}.`
        : "Git Workbench opened. Select a repository or worktree.";
      return {
        content: [{ type: "text", text: summary }],
        structuredContent: {
          repoRoot: state.repoRoot,
          repoName: state.repoName,
          branch: state.branch,
          commitMessage: typeof commitMessage === "string" ? commitMessage : "",
          counts: state.counts,
        },
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "git_check_fingerprint",
  {
    title: "Check git fingerprint",
    description: "Quickly check whether git repository state changed without parsing diffs.",
    inputSchema: {
      repoPath: z.string().optional(),
    },
    _meta: {
      ui: { visibility: ["app"] },
    },
  },
  async ({ repoPath } = {}) => {
    try {
      const fp = getGitFingerprint(repoPath, DATA_DIR);
      return {
        content: [{ type: "text", text: fp.fingerprint || "none" }],
        structuredContent: fp,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "git_load_state",
  {
    title: "Load git state",
    description: "Load worktrees, staged/unstaged/untracked files, and diff hunks.",
    inputSchema: {
      repoPath: z.string().optional(),
    },
    _meta: {
      ui: { visibility: ["app"] },
    },
  },
  async ({ repoPath } = {}) => {
    try {
      const state = loadGitState(repoPath, DATA_DIR);
      return {
        content: [{ type: "text", text: `Loaded git state for ${state.repoRoot || "none"}` }],
        structuredContent: state,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "git_stage_files",
  {
    title: "Stage files",
    description: "Stage one or more files or all changes.",
    inputSchema: {
      repoPath: z.string(),
      paths: z.array(z.string()).optional(),
      all: z.boolean().optional(),
    },
    _meta: {
      ui: { visibility: ["app"] },
    },
  },
  async ({ repoPath, paths, all }) => {
    try {
      stageFiles(repoPath, paths, Boolean(all));
      const state = loadGitState(repoPath, DATA_DIR);
      return {
        content: [{ type: "text", text: "Staged changes." }],
        structuredContent: state,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "git_unstage_files",
  {
    title: "Unstage files",
    description: "Unstage one or more files or all staged changes.",
    inputSchema: {
      repoPath: z.string(),
      paths: z.array(z.string()).optional(),
      all: z.boolean().optional(),
    },
    _meta: {
      ui: { visibility: ["app"] },
    },
  },
  async ({ repoPath, paths, all }) => {
    try {
      unstageFiles(repoPath, paths, Boolean(all));
      const state = loadGitState(repoPath, DATA_DIR);
      return {
        content: [{ type: "text", text: "Unstaged changes." }],
        structuredContent: state,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "git_discard_files",
  {
    title: "Discard working tree changes",
    description: "Revert tracked changes or delete untracked files.",
    inputSchema: {
      repoPath: z.string(),
      items: z.array(
        z.object({
          path: z.string(),
          untracked: z.boolean().optional(),
        }),
      ),
    },
    _meta: {
      ui: { visibility: ["app"] },
    },
  },
  async ({ repoPath, items }) => {
    try {
      discardFiles(repoPath, items);
      const state = loadGitState(repoPath, DATA_DIR);
      return {
        content: [{ type: "text", text: "Discarded changes." }],
        structuredContent: state,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "git_commit",
  {
    title: "Commit staged changes",
    description: "Create a git commit with the staged changes and provided message.",
    inputSchema: {
      repoPath: z.string(),
      message: z.string(),
    },
    _meta: {
      ui: { visibility: ["app"] },
    },
  },
  async ({ repoPath, message }) => {
    try {
      const commit = commitChanges(repoPath, message);
      const state = loadGitState(repoPath, DATA_DIR);
      return {
        content: [{ type: "text", text: `Committed ${commit.shortHash}: ${commit.summary}` }],
        structuredContent: { commit, state },
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "git_read_context",
  {
    title: "Read context lines",
    description: "Read hidden context lines from a file for diff expansion.",
    inputSchema: {
      repoPath: z.string(),
      path: z.string(),
      section: z.enum(["staged", "unstaged"]),
      startLine: z.number().int().min(1),
      endLine: z.number().int().min(1),
    },
    _meta: {
      ui: { visibility: ["app"] },
    },
  },
  async ({ repoPath, path: relPath, section, startLine, endLine }) => {
    try {
      const result = readFileContextLines(repoPath, relPath, section, startLine, endLine);
      return {
        content: [{ type: "text", text: `Read ${result.lines.length} context lines.` }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "git_read_image_diff",
  {
    title: "Read image diff",
    description: "Read before/after binary image data URLs for an image file change.",
    inputSchema: {
      repoPath: z.string(),
      path: z.string(),
      oldPath: z.string().optional(),
      section: z.enum(["staged", "unstaged"]),
      status: z.string().optional(),
      untracked: z.boolean().optional(),
    },
    _meta: {
      ui: { visibility: ["app"] },
    },
  },
  async ({ repoPath, path: relPath, oldPath, section, status, untracked }) => {
    try {
      const result = readImageDiff(
        repoPath,
        relPath,
        section,
        oldPath || "",
        status || "M",
        Boolean(untracked),
        DATA_DIR,
      );
      return {
        content: [{ type: "text", text: `Loaded image diff (${result.mime})` }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "gh_list_prs",
  {
    title: "List pull requests",
    description: "List paginated pull requests for the GitHub repository.",
    inputSchema: {
      repoPath: z.string(),
      page: z.number().int().min(1).optional(),
      perPage: z.number().int().min(1).max(50).optional(),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ repoPath, page, perPage }) => {
    try {
      const result = listPullRequests(repoPath, page ?? 1, perPage ?? 15, DATA_DIR);
      return {
        content: [{ type: "text", text: `Loaded ${result.pullRequests.length} pull requests.` }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "gh_get_pr_detail",
  {
    title: "Get pull request detail",
    description: "Get pull request description, checks, and review threads.",
    inputSchema: {
      repoPath: z.string(),
      prNumber: z.number().int().min(1),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ repoPath, prNumber }) => {
    try {
      const result = getPullRequestDetail(repoPath, prNumber, DATA_DIR);
      return {
        content: [{ type: "text", text: `Loaded PR #${prNumber}.` }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "gh_resolve_thread",
  {
    title: "Resolve or unresolve review thread",
    description: "Resolve or unresolve a pull request review thread.",
    inputSchema: {
      repoPath: z.string(),
      threadId: z.string(),
      resolve: z.boolean(),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ repoPath, threadId, resolve }) => {
    try {
      const result = resolveReviewThread(repoPath, threadId, resolve, DATA_DIR);
      return {
        content: [{ type: "text", text: resolve ? "Thread resolved." : "Thread unresolved." }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "gh_reply_thread",
  {
    title: "Reply to review thread",
    description: "Post a reply to a pull request review thread.",
    inputSchema: {
      repoPath: z.string(),
      threadId: z.string(),
      body: z.string(),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ repoPath, threadId, body }) => {
    try {
      const result = replyToReviewThread(repoPath, threadId, body, DATA_DIR);
      return {
        content: [{ type: "text", text: "Reply posted." }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "gh_merge_pr",
  {
    title: "Merge pull request",
    description: "Merge a pull request using merge, squash, or rebase.",
    inputSchema: {
      repoPath: z.string(),
      prNumber: z.number().int().min(1),
      method: z.enum(["merge", "squash", "rebase"]).default("merge"),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ repoPath, prNumber, method }) => {
    try {
      const result = mergePullRequest(repoPath, prNumber, method, DATA_DIR);
      return {
        content: [{ type: "text", text: `Merged PR #${prNumber} (${method}).` }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "gh_delete_remote_branch",
  {
    title: "Delete remote branch",
    description: "Delete a non-protected branch on GitHub.",
    inputSchema: {
      repoPath: z.string(),
      branchName: z.string(),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ repoPath, branchName }) => {
    try {
      const result = deleteRemoteBranch(repoPath, branchName, DATA_DIR);
      return {
        content: [{ type: "text", text: `Deleted branch ${branchName}.` }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "gh_list_runs",
  {
    title: "List GitHub Actions workflow runs",
    description: "List paginated workflow runs for the repository or a specific branch.",
    inputSchema: {
      repoPath: z.string(),
      branch: z.string().optional(),
      page: z.number().int().min(1).optional(),
      perPage: z.number().int().min(1).max(50).optional(),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ repoPath, branch, page, perPage }) => {
    try {
      const result = listWorkflowRuns(repoPath, branch || "", page ?? 1, perPage ?? 20, DATA_DIR);
      return {
        content: [{ type: "text", text: `Loaded ${result.runs.length} workflow runs.` }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "gh_get_run_detail",
  {
    title: "Get workflow run detail",
    description: "Get jobs and steps for a GitHub Actions workflow run.",
    inputSchema: {
      repoPath: z.string(),
      runId: z.number().int().min(1),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ repoPath, runId }) => {
    try {
      const result = getWorkflowRunDetail(repoPath, runId, DATA_DIR);
      return {
        content: [{ type: "text", text: `Loaded run #${runId}.` }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "gh_get_run_failed_logs",
  {
    title: "Get failed workflow logs",
    description: "Load failed step logs for a workflow run or specific job.",
    inputSchema: {
      repoPath: z.string(),
      runId: z.number().int().min(1),
      jobId: z.number().int().min(1).optional(),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ repoPath, runId, jobId }) => {
    try {
      const result = getWorkflowRunFailedLogs(repoPath, runId, jobId ?? null, DATA_DIR);
      return {
        content: [{ type: "text", text: "Loaded failed logs." }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "gh_rerun_failed",
  {
    title: "Re-run failed workflow jobs",
    description: "Re-run failed jobs in a GitHub Actions workflow run.",
    inputSchema: {
      repoPath: z.string(),
      runId: z.number().int().min(1),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ repoPath, runId }) => {
    try {
      const result = rerunFailedWorkflowJobs(repoPath, runId, DATA_DIR);
      return {
        content: [{ type: "text", text: `Re-running failed jobs for #${runId}.` }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "gh_cancel_run",
  {
    title: "Cancel workflow run",
    description: "Cancel an in-progress GitHub Actions workflow run.",
    inputSchema: {
      repoPath: z.string(),
      runId: z.number().int().min(1),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ repoPath, runId }) => {
    try {
      const result = cancelWorkflowRun(repoPath, runId, DATA_DIR);
      return {
        content: [{ type: "text", text: `Cancelled run #${runId}.` }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "gh_list_issues",
  {
    title: "List GitHub issues",
    description: "List paginated GitHub issues by state filter.",
    inputSchema: {
      repoPath: z.string(),
      stateFilter: z.enum(["open", "closed", "all"]).optional(),
      page: z.number().int().min(1).optional(),
      perPage: z.number().int().min(1).max(50).optional(),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ repoPath, stateFilter, page, perPage }) => {
    try {
      const result = listIssues(repoPath, stateFilter || "open", page ?? 1, perPage ?? 15, DATA_DIR);
      return {
        content: [{ type: "text", text: `Loaded ${result.issues.length} issues.` }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "gh_get_issue_detail",
  {
    title: "Get GitHub issue detail",
    description: "Get issue body, labels, and comments.",
    inputSchema: {
      repoPath: z.string(),
      issueNumber: z.number().int().min(1),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ repoPath, issueNumber }) => {
    try {
      const result = getIssueDetail(repoPath, issueNumber, DATA_DIR);
      return {
        content: [{ type: "text", text: `Loaded issue #${issueNumber}.` }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "gh_comment_issue",
  {
    title: "Comment on GitHub issue",
    description: "Post a comment on a GitHub issue.",
    inputSchema: {
      repoPath: z.string(),
      issueNumber: z.number().int().min(1),
      body: z.string(),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ repoPath, issueNumber, body }) => {
    try {
      const result = commentOnIssue(repoPath, issueNumber, body, DATA_DIR);
      return {
        content: [{ type: "text", text: `Commented on issue #${issueNumber}.` }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "gh_set_issue_state",
  {
    title: "Close or reopen GitHub issue",
    description: "Set a GitHub issue state to open or closed.",
    inputSchema: {
      repoPath: z.string(),
      issueNumber: z.number().int().min(1),
      state: z.enum(["open", "closed"]),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ repoPath, issueNumber, state: targetState }) => {
    try {
      const result = setIssueState(repoPath, issueNumber, targetState, DATA_DIR);
      return {
        content: [{ type: "text", text: `Issue #${issueNumber} set to ${targetState}.` }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

server.registerTool(
  "gh_fetch_image",
  {
    title: "Fetch GitHub image",
    description: "Fetch a private GitHub image via authenticated gh CLI and return a data URL.",
    inputSchema: {
      repoPath: z.string(),
      url: z.string(),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ repoPath, url }) => {
    try {
      const result = await fetchGitHubImage(repoPath, url);
      return {
        content: [{ type: "text", text: "Loaded image." }],
        structuredContent: result,
      };
    } catch (error) {
      return formatErrorResult(error);
    }
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
