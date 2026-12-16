import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from "@modelcontextprotocol/ext-apps";

const ICON_FOLDER =
  "M1.75 1A1.75 1.75 0 0 0 0 2.75v10.5C0 14.216.784 15 1.75 15h12.5A1.75 1.75 0 0 0 16 13.25v-8.5A1.75 1.75 0 0 0 14.25 3H7.5a.25.25 0 0 1-.2-.1l-.9-1.2C6.07 1.26 5.55 1 5 1H1.75Z";
const ICON_UNFOLD =
  "m8.177.677 2.896 2.896a.25.25 0 0 1-.177.427H8.75v1.25a.75.75 0 0 1-1.5 0V4H5.104a.25.25 0 0 1-.177-.427L7.823.677a.25.25 0 0 1 .354 0ZM7.25 10.75a.75.75 0 0 1 1.5 0V12h2.146a.25.25 0 0 1 .177.427l-2.896 2.896a.25.25 0 0 1-.354 0l-2.896-2.896A.25.25 0 0 1 5.104 12H7.25v-1.25Zm-5-2a.75.75 0 0 0 0-1.5h-.5a.75.75 0 0 0 0 1.5h.5ZM6 8a.75.75 0 0 1-.75.75h-.5a.75.75 0 0 1 0-1.5h.5A.75.75 0 0 1 6 8Zm2.25.75a.75.75 0 0 0 0-1.5h-.5a.75.75 0 0 0 0 1.5h.5ZM12 8a.75.75 0 0 1-.75.75h-.5a.75.75 0 0 1 0-1.5h.5A.75.75 0 0 1 12 8Zm2.25.75a.75.75 0 0 0 0-1.5h-.5a.75.75 0 0 0 0 1.5h.5Z";
const ICON_COPY =
  "M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25Z M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z";
const ICON_CHECK =
  "M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z";

const SYN_KEYWORDS = {
  java: /^(public|private|protected|class|interface|record|enum|extends|implements|return|if|else|for|while|do|switch|case|break|continue|try|catch|finally|throw|throws|new|static|final|void|var|import|package|synchronized|default|abstract|instanceof|boolean|int|long|double|float|char|byte|short|sealed|permits)$/,
  ts: /^(import|export|from|default|const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|try|catch|finally|throw|new|class|extends|implements|interface|type|enum|async|await|typeof|keyof|readonly|as|in|of|instanceof|private|public|protected|void|never|unknown|any|string|number|boolean)$/,
  react: /^(import|export|from|default|const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|try|catch|finally|throw|new|class|extends|implements|interface|type|enum|async|await|typeof|keyof|readonly|as|in|of|instanceof|private|public|protected|void|never|unknown|any|string|number|boolean)$/,
  js: /^(import|export|from|default|const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|try|catch|finally|throw|new|class|extends|async|await|typeof|in|of|instanceof|void|yield|delete)$/,
  py: /^(def|class|return|if|elif|else|for|while|in|not|and|or|is|import|from|as|try|except|finally|raise|with|async|await|yield|pass|break|continue|lambda|global|nonlocal|assert|del|match|case)$/,
  sql: /^(SELECT|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|AS|AND|OR|NOT|IN|IS|NULL|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|ALTER|DROP|TABLE|INDEX|PRIMARY|KEY|FOREIGN|REFERENCES|UNIQUE|DEFAULT|ORDER|BY|GROUP|HAVING|LIMIT|OFFSET|UNION|ALL|CASE|WHEN|THEN|ELSE|END|EXISTS|COUNT|SUM|AVG|MIN|MAX|CASCADE|RESTRICT)$/i,
  sh: /^(if|then|else|elif|fi|for|in|do|done|while|case|esac|function|return|export|local|readonly|exit|set|unset|echo|cd|source)$/,
  cfamily: /^(public|private|protected|internal|class|struct|interface|enum|fn|func|def|end|module|namespace|using|import|package|return|if|else|elsif|elif|for|while|loop|match|switch|case|break|continue|try|catch|finally|throw|new|static|const|let|mut|var|val|void|async|await|defer|go|pub|impl|trait|where|type)$/,
};

const SYN_LITERALS = {
  java: /^(true|false|null|this|super)$/,
  ts: /^(true|false|null|undefined|this|super|NaN|Infinity)$/,
  react: /^(true|false|null|undefined|this|super|NaN|Infinity)$/,
  js: /^(true|false|null|undefined|this|super|NaN|Infinity)$/,
  py: /^(True|False|None|self|cls)$/,
  json: /^(true|false|null)$/,
  yaml: /^(true|false|null|yes|no)$/,
  sql: /^(TRUE|FALSE|NULL)$/i,
  cfamily: /^(true|false|null|nil|nullptr|self|this|super)$/,
};

const MAX_IMAGE_CACHE_ENTRIES = 20;
const MAX_IMAGE_CACHE_BYTES = 12 * 1024 * 1024;
const IMAGE_CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_JOB_LOG_ENTRIES = 5;

const state = {
  git: {
    repoRoot: null,
    repoName: "",
    branch: "",
    worktrees: [],
    recentRepos: [],
    repoGroups: [],
    quickActions: { toolbar: [], postCommit: [], postMerge: [] },
    counts: { staged: 0, unstaged: 0, untracked: 0, additions: 0, deletions: 0 },
    stagedFiles: [],
    unstagedFiles: [],
  },
  filter: "",
  treeMode: true,
  viewMode: "unified",
  scopeMode: "all",
  wrap: true,
  theme: "light",
  themePinned: false,
  sidebarHidden: false,
  activeId: "",
  viewed: {},
  collapsedCards: {},
  expandedHunks: {},
  collapsedGroups: {},
  collapsedFolders: {},
  busy: false,
  polling: false,
  lastFingerprint: "",
  lastCommit: null,
  statusMsg: "",
  statusKind: "",
  bannerTimer: null,
  confirmModal: null,
  pendingTreeAnchor: null,
  initialResultReceived: false,
  imageCache: new Map(),
  imageCacheBytes: 0,
  lightboxUrl: "",
  activeTab: "changes",
  prs: {
    loaded: false,
    loading: false,
    loadingMore: false,
    page: 1,
    hasMore: false,
    supported: true,
    reason: "",
    fullName: "",
    openCount: 0,
    items: [],
    selectedNumber: null,
    detail: null,
    detailLoading: false,
    mergingPrNumber: null,
    deletingBranchPrNumber: null,
    threadFilter: "unresolved",
    statusMsg: "",
    statusKind: "",
  },
  actions: {
    loaded: false,
    loading: false,
    loadingMore: false,
    page: 1,
    hasMore: false,
    supported: true,
    reason: "",
    fullName: "",
    activeCount: 0,
    branchFilter: "all",
    runs: [],
    selectedRunId: null,
    detail: null,
    detailLoading: false,
    jobLogs: {},
    statusMsg: "",
    statusKind: "",
  },
  issues: {
    loaded: false,
    loading: false,
    loadingMore: false,
    page: 1,
    hasMore: false,
    supported: true,
    reason: "",
    fullName: "",
    openCount: 0,
    stateFilter: "open",
    items: [],
    selectedNumber: null,
    detail: null,
    detailLoading: false,
    statusMsg: "",
    statusKind: "",
  },
};

const app = new App({ name: "Git Workbench", version: "1.0.0" }, {});

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function makeOcticon(pathData, className, size) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", String(size || 16));
  svg.setAttribute("height", String(size || 16));
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("aria-hidden", "true");
  if (className) svg.setAttribute("class", className);
  const pathEl = document.createElementNS("http://www.w3.org/2000/svg", "path");
  pathEl.setAttribute("d", pathData);
  svg.appendChild(pathEl);
  return svg;
}

function applyTheme(theme) {
  state.theme = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", state.theme);
  try {
    applyDocumentTheme(state.theme);
  } catch {
    // Ignore outside host.
  }
}

function applyHostContext(ctx) {
  if (!ctx) return;
  if (!state.themePinned && (ctx.theme === "dark" || ctx.theme === "light")) {
    applyTheme(ctx.theme);
  }
  if (ctx.styles?.variables) {
    try {
      applyHostStyleVariables(ctx.styles.variables);
    } catch {
      // Ignore outside host.
    }
  }
}

function allFiles() {
  return [...state.git.stagedFiles, ...state.git.unstagedFiles];
}

function filteredFiles(files) {
  const q = state.filter.trim().toLowerCase();
  if (!q) return files;
  return files.filter(
    (f) =>
      f.path.toLowerCase().includes(q) ||
      (f.oldPath && f.oldPath.toLowerCase().includes(q)),
  );
}

function setBanner(kind, message, autoHideMs = 0) {
  if (state.bannerTimer) {
    clearTimeout(state.bannerTimer);
    state.bannerTimer = null;
  }
  state.statusKind = kind;
  state.statusMsg = message;
  const banner = document.getElementById("status-banner");
  if (!message) {
    banner.className = "status-banner";
    banner.textContent = "";
    return;
  }
  banner.className = `status-banner visible ${kind}`;
  banner.textContent = message;
  if (autoHideMs > 0) {
    state.bannerTimer = setTimeout(() => {
      setBanner("", "");
    }, autoHideMs);
  }
}

function interpolateQuickActionMessage(template, vars = {}) {
  return String(template || "")
    .replace(/\{\{shortHash\}\}/g, vars.shortHash || "")
    .replace(/\{\{summary\}\}/g, vars.summary || "")
    .replace(/\{\{branch\}\}/g, vars.branch || "")
    .replace(/\{\{prNumber\}\}/g, vars.prNumber !== undefined ? String(vars.prNumber) : "");
}

async function sendCommitFollowUp(text) {
  try {
    await app.sendMessage({
      role: "user",
      content: [{ type: "text", text }],
    });
    state.lastCommit = null;
    updateCommitControls();
  } catch (error) {
    setBanner("error", error instanceof Error ? error.message : String(error));
  }
}

async function triggerQuickAction(buttonEl, messageText) {
  const originalText = buttonEl.textContent;
  buttonEl.disabled = true;
  try {
    await app.sendMessage({
      role: "user",
      content: [{ type: "text", text: messageText }],
    });
    buttonEl.textContent = "Sent ✓";
    setTimeout(() => {
      buttonEl.textContent = originalText;
      buttonEl.disabled = false;
    }, 1500);
  } catch (error) {
    buttonEl.disabled = false;
    setBanner("error", error instanceof Error ? error.message : String(error));
  }
}

function renderQuickActions() {
  const canMessage = Boolean(app.getHostCapabilities()?.message);
  const qa = state.git.quickActions || { toolbar: [], postCommit: [], postMerge: [] };
  const toolbarItems = canMessage ? qa.toolbar || [] : [];
  const bar = document.getElementById("quick-actions-bar");
  const divider = document.getElementById("qa-divider");
  const host = document.getElementById("qa-custom-buttons");

  if (bar) {
    bar.classList.toggle("has-custom-actions", toolbarItems.length > 0);
  }
  if (divider) {
    divider.style.display = toolbarItems.length > 0 ? "inline-block" : "none";
  }
  if (host) {
    host.textContent = "";
    for (const item of toolbarItems) {
      const btn = el("button", "btn btn-qa", item.label);
      btn.type = "button";
      if (item.title) btn.title = item.title;
      btn.addEventListener("click", (ev) => {
        const msg = interpolateQuickActionMessage(item.message, {
          branch: state.git.branch || "",
        });
        triggerQuickAction(ev.currentTarget, msg);
      });
      host.appendChild(btn);
    }
  }

  const postCommitHost = document.getElementById("post-commit-custom");
  if (postCommitHost) {
    postCommitHost.textContent = "";
    if (canMessage && state.lastCommit) {
      for (const item of qa.postCommit || []) {
        const btn = el("button", "btn btn-gate", item.label);
        btn.type = "button";
        if (item.title) btn.title = item.title;
        btn.addEventListener("click", async () => {
          if (!state.lastCommit) return;
          const msg = interpolateQuickActionMessage(item.message, {
            shortHash: state.lastCommit.shortHash || "",
            summary: state.lastCommit.summary || "",
            branch: state.git.branch || "",
          });
          await sendCommitFollowUp(msg);
        });
        postCommitHost.appendChild(btn);
      }
    }
  }
}

function updateCommitControls() {
  const input = document.getElementById("commit-message");
  const btn = document.getElementById("btn-commit");
  const stagedCount = state.git.counts.staged || 0;
  const unstagedCount = state.git.counts.unstaged || 0;
  const hasMsg = input.value.trim().length > 0;
  btn.textContent = `Commit (${stagedCount} staged, ${unstagedCount} unstaged)`;
  btn.disabled = state.busy || !state.git.repoRoot || stagedCount === 0 || !hasMsg;

  const postActions = document.getElementById("post-commit-actions");
  const canMessage = Boolean(app.getHostCapabilities()?.message);
  postActions.style.display = state.lastCommit && canMessage ? "flex" : "none";
  renderQuickActions();
}

const cardCache = new Map();
const expandedVersions = {};
let lazyObserver = null;

function fallbackStateKey(repoState) {
  if (!repoState) return "";
  const staged = (repoState.stagedFiles || []).map(
    (f) => `${f.id}:${f.status}:${f.additions}:${f.deletions}:${f.contentHash || f.hunks?.length || 0}`,
  );
  const unstaged = (repoState.unstagedFiles || []).map(
    (f) => `${f.id}:${f.status}:${f.additions}:${f.deletions}:${f.contentHash || f.hunks?.length || 0}`,
  );
  return `${repoState.repoRoot || ""}|${repoState.branch || ""}|${staged.join(",")}|${unstaged.join(",")}`;
}

function captureRowAnchor(clickedRow) {
  const fileTree = document.getElementById("file-tree");
  if (!fileTree || !clickedRow) {
    state.pendingTreeAnchor = null;
    return;
  }
  const rows = Array.from(fileTree.querySelectorAll(".file-row"));
  const idx = rows.indexOf(clickedRow);
  const neighbor =
    (idx !== -1 && rows[idx + 1]) || (idx > 0 && rows[idx - 1]) || null;
  if (!neighbor || !neighbor.dataset.fileId) {
    state.pendingTreeAnchor = null;
    return;
  }
  const treeRect = fileTree.getBoundingClientRect();
  state.pendingTreeAnchor = {
    fileId: neighbor.dataset.fileId,
    offset: neighbor.getBoundingClientRect().top - treeRect.top,
  };
}

function captureVisibleTreeAnchor() {
  const fileTree = document.getElementById("file-tree");
  if (!fileTree) return null;
  const treeRect = fileTree.getBoundingClientRect();
  const rows = fileTree.querySelectorAll(".file-row");
  for (const row of rows) {
    if (!row.dataset.fileId) continue;
    const rect = row.getBoundingClientRect();
    if (rect.bottom > treeRect.top) {
      return {
        fileId: row.dataset.fileId,
        offset: rect.top - treeRect.top,
      };
    }
  }
  return null;
}

function findTreeRowByFileId(fileTree, fileId) {
  const rows = fileTree.querySelectorAll(".file-row");
  for (const row of rows) {
    if (row.dataset.fileId === fileId) {
      return row;
    }
  }
  return null;
}

function applyNewGitState(newState) {
  const editorPane = document.getElementById("editor-pane");
  const fileTree = document.getElementById("file-tree");
  const editorScroll = editorPane ? editorPane.scrollTop : 0;
  const treeScroll = fileTree ? fileTree.scrollTop : 0;
  const anchor = state.pendingTreeAnchor || captureVisibleTreeAnchor();
  state.pendingTreeAnchor = null;

  const prevHashes = {};
  for (const f of allFiles()) {
    prevHashes[f.id] = f.contentHash || "";
  }
  const repoChanged = state.git.repoRoot !== newState.repoRoot;
  state.git = newState;
  state.lastFingerprint = newState.fingerprint || fallbackStateKey(newState);
  if (repoChanged) {
    state.expandedHunks = {};
    cardCache.clear();
    for (const k of Object.keys(expandedVersions)) {
      delete expandedVersions[k];
    }
    clearImageCache();
    state.prs.loaded = false;
    state.prs.detail = null;
    state.prs.selectedNumber = null;
    state.actions.loaded = false;
    state.actions.detail = null;
    state.actions.selectedRunId = null;
    state.actions.jobLogs = {};
    state.issues.loaded = false;
    state.issues.detail = null;
    state.issues.selectedNumber = null;
    if (newState.fallbackFrom) {
      setBanner(
        "success",
        `Worktree was removed — switched to ${newState.branch || newState.repoName}.`,
        4000,
      );
    }
  } else {
    const nextIds = new Set();
    for (const f of allFiles()) {
      nextIds.add(f.id);
      if (prevHashes[f.id] !== (f.contentHash || "")) {
        delete state.expandedHunks[f.id];
        delete expandedVersions[f.id];
        cardCache.delete(f.id);
      }
    }
    for (const key of Object.keys(state.expandedHunks)) {
      if (!nextIds.has(key)) {
        delete state.expandedHunks[key];
      }
    }
    for (const key of cardCache.keys()) {
      if (!nextIds.has(key)) {
        cardCache.delete(key);
      }
    }
  }
  const files = allFiles();
  if (state.activeId && !files.some((f) => f.id === state.activeId)) {
    state.activeId = "";
    state.scopeMode = "all";
  }
  render();

  if (editorPane) editorPane.scrollTop = editorScroll;
  if (fileTree) {
    const anchorRow = anchor ? findTreeRowByFileId(fileTree, anchor.fileId) : null;
    if (anchorRow) {
      const treeRect = fileTree.getBoundingClientRect();
      const newOffset = anchorRow.getBoundingClientRect().top - treeRect.top;
      fileTree.scrollTop += newOffset - anchor.offset;
    } else {
      fileTree.scrollTop = treeScroll;
    }
  }
}

async function callGitTool(name, args) {
  state.busy = true;
  updateCommitControls();
  try {
    const res = await app.callServerTool({ name, arguments: args });
    if (res.isError) {
      const msg = res.content?.map((c) => c.text).join("\n") || "Operation failed";
      setBanner("error", msg);
      return null;
    }
    return res.structuredContent || null;
  } catch (error) {
    setBanner("error", error instanceof Error ? error.message : String(error));
    return null;
  } finally {
    state.busy = false;
    updateCommitControls();
  }
}

async function refreshGitState(repoPath) {
  const target = repoPath !== undefined ? repoPath : state.git.repoRoot || undefined;
  const next = await callGitTool("git_load_state", target ? { repoPath: target } : {});
  if (next) {
    applyNewGitState(next);
  }
}

function syncFallbackRepoIfNeeded(data) {
  if (
    data?.fallbackFrom &&
    data?.resolvedRepoRoot &&
    data.resolvedRepoRoot !== state.git.repoRoot
  ) {
    refreshGitState(data.resolvedRepoRoot);
  }
}

async function silentRefresh() {
  if (
    state.busy ||
    state.polling ||
    document.hidden ||
    !state.git.repoRoot ||
    state.confirmModal
  ) {
    return;
  }
  state.polling = true;
  try {
    let fp = null;
    try {
      const fpRes = await app.callServerTool({
        name: "git_check_fingerprint",
        arguments: { repoPath: state.git.repoRoot },
      });
      if (!fpRes.isError && fpRes.structuredContent) {
        fp = fpRes.structuredContent;
      }
    } catch {
      fp = null;
    }
    if (fp && fp.exists) {
      if (state.activeTab !== "changes") {
        return;
      }
      if (fp.fingerprint && fp.fingerprint === state.lastFingerprint) {
        return;
      }
    }
    if (!fp && state.activeTab !== "changes") {
      return;
    }
    const res = await app.callServerTool({
      name: "git_load_state",
      arguments: { repoPath: state.git.repoRoot },
    });
    if (!res.isError && res.structuredContent) {
      const nextKey =
        res.structuredContent.fingerprint || fallbackStateKey(res.structuredContent);
      if (nextKey !== state.lastFingerprint || (fp && !fp.exists)) {
        applyNewGitState(res.structuredContent);
      }
    }
  } catch {
    // Ignore transient polling errors silently.
  } finally {
    state.polling = false;
  }
}

function statusSymbol(status) {
  if (status === "A" || status === "U") return "+";
  if (status === "D") return "-";
  if (status === "R") return "→";
  return "•";
}

function buildDiffstat(added, removed) {
  const wrap = el("span", "diffstat");
  const total = added + removed;
  let addBlocks = 0;
  let delBlocks = 0;
  if (total > 0) {
    addBlocks = Math.round((added / total) * 5);
    delBlocks = Math.round((removed / total) * 5);
    if (added > 0 && addBlocks === 0) addBlocks = 1;
    if (removed > 0 && delBlocks === 0) delBlocks = 1;
    while (addBlocks + delBlocks > 5) {
      if (addBlocks >= delBlocks) addBlocks -= 1;
      else delBlocks -= 1;
    }
  }
  if (added > 0) wrap.appendChild(el("span", "stat-add", `+${added}`));
  if (removed > 0) wrap.appendChild(el("span", "stat-del", `-${removed}`));
  const blocks = el("span", "diffstat-blocks");
  for (let i = 0; i < 5; i += 1) {
    let cls = "diffstat-block";
    if (i < addBlocks) cls += " add";
    else if (i < addBlocks + delBlocks) cls += " del";
    blocks.appendChild(el("span", cls));
  }
  wrap.appendChild(blocks);
  return wrap;
}

function populateRepoSelect(select) {
  if (!select) return;
  select.textContent = "";

  const groups = state.git.repoGroups || [];
  if (groups.length > 0) {
    for (const group of groups) {
      const optGroup = document.createElement("optgroup");
      optGroup.label = group.projectName;
      const branchCounts = new Map();
      for (const wt of group.worktrees || []) {
        branchCounts.set(wt.branch, (branchCounts.get(wt.branch) || 0) + 1);
      }
      for (const wt of group.worktrees || []) {
        const opt = document.createElement("option");
        opt.value = wt.path;
        const folder = wt.path.split("/").pop() || wt.path;
        const duplicate = (branchCounts.get(wt.branch) || 0) > 1;
        opt.textContent = duplicate
          ? `${group.projectName} | ${wt.branch} (${folder})`
          : `${group.projectName} | ${wt.branch}`;
        if (wt.path === state.git.repoRoot) opt.selected = true;
        optGroup.appendChild(opt);
      }
      select.appendChild(optGroup);
    }
  } else {
    const worktrees = state.git.worktrees || [];
    const recent = state.git.recentRepos || [];

    if (worktrees.length > 0) {
      const wtGroup = document.createElement("optgroup");
      wtGroup.label = "Worktrees";
      for (const wt of worktrees) {
        const opt = document.createElement("option");
        opt.value = wt.path;
        const folder = wt.path.split("/").pop() || wt.path;
        opt.textContent = `${wt.branch} (${folder})`;
        if (wt.path === state.git.repoRoot) opt.selected = true;
        wtGroup.appendChild(opt);
      }
      select.appendChild(wtGroup);
    }

    const wtPaths = new Set(worktrees.map((w) => w.path));
    const otherRecent = recent.filter((r) => !wtPaths.has(r));
    if (otherRecent.length > 0) {
      const recGroup = document.createElement("optgroup");
      recGroup.label = "Recent repositories";
      for (const repoPath of otherRecent) {
        const opt = document.createElement("option");
        opt.value = repoPath;
        opt.textContent = `${repoPath.split("/").pop() || repoPath} — ${repoPath}`;
        if (repoPath === state.git.repoRoot) opt.selected = true;
        recGroup.appendChild(opt);
      }
      select.appendChild(recGroup);
    }

    if (!worktrees.length && !otherRecent.length) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "No repository loaded";
      select.appendChild(opt);
    }
  }

  const otherOpt = document.createElement("option");
  otherOpt.value = "__open_other__";
  otherOpt.textContent = "+ Open another repository...";
  select.appendChild(otherOpt);

  const selectedOpt = select.options[select.selectedIndex];
  select.title = selectedOpt ? selectedOpt.textContent : "Switch repository or worktree";
}

function renderRepoSelector() {
  populateRepoSelect(document.getElementById("repo-select"));
  populateRepoSelect(document.getElementById("top-repo-select"));
}

function renderHeader() {
  document.getElementById("repo-name").textContent = state.git.repoName || "Git Workbench";
  document.getElementById("branch-name").textContent = state.git.branch || "—";

  const summary = document.getElementById("summary-text");
  summary.textContent = "";
  const totalCount = (state.git.counts.staged || 0) + (state.git.counts.unstaged || 0);
  summary.appendChild(document.createTextNode(`${totalCount} files  `));
  summary.appendChild(el("span", "stat-add", `+${state.git.counts.additions || 0}`));
  summary.appendChild(document.createTextNode(" "));
  summary.appendChild(el("span", "stat-del", `-${state.git.counts.deletions || 0}`));

  document.getElementById("btn-theme").textContent = state.theme === "dark" ? "Light" : "Dark";
  document.getElementById("btn-view-mode").textContent = state.treeMode ? "Tree" : "List";
  document.getElementById("btn-unified").classList.toggle("active", state.viewMode === "unified");
  document.getElementById("btn-split").classList.toggle("active", state.viewMode === "split");
  document.getElementById("btn-all").classList.toggle("active", state.scopeMode === "all");
  document.getElementById("btn-single").classList.toggle("active", state.scopeMode === "single");
  document.getElementById("btn-wrap").classList.toggle("active", state.wrap);
  document.getElementById("m-wrap").classList.toggle("active", state.wrap);
  document.getElementById("sidebar").classList.toggle("collapsed-desktop", state.sidebarHidden);
  for (const pane of document.querySelectorAll(".gh-list-pane")) {
    pane.classList.toggle("collapsed-desktop", state.sidebarHidden);
  }
  const mFilesBtn = document.getElementById("m-files");
  if (state.activeTab === "prs") {
    mFilesBtn.textContent = state.prs.loaded
      ? `Pull Requests (${state.prs.items.length})`
      : "Pull Requests";
  } else if (state.activeTab === "actions") {
    mFilesBtn.textContent = state.actions.loaded
      ? `Actions (${state.actions.runs.length})`
      : "Actions";
  } else if (state.activeTab === "issues") {
    mFilesBtn.textContent = state.issues.loaded
      ? `Issues (${state.issues.items.length})`
      : "Issues";
  } else {
    mFilesBtn.textContent = `Files (${totalCount})`;
  }

  document.getElementById("tab-changes").classList.toggle("active", state.activeTab === "changes");
  document.getElementById("tab-prs").classList.toggle("active", state.activeTab === "prs");
  document.getElementById("tab-actions").classList.toggle("active", state.activeTab === "actions");
  document.getElementById("tab-issues").classList.toggle("active", state.activeTab === "issues");

  const prsBadge = document.getElementById("cnt-prs");
  if (state.prs.loaded && state.prs.openCount > 0) {
    prsBadge.style.display = "inline-block";
    prsBadge.textContent = String(state.prs.openCount);
  } else {
    prsBadge.style.display = "none";
  }

  const actionsBadge = document.getElementById("cnt-actions");
  if (state.actions.loaded && state.actions.activeCount > 0) {
    actionsBadge.style.display = "inline-block";
    actionsBadge.textContent = String(state.actions.activeCount);
  } else {
    actionsBadge.style.display = "none";
  }

  const issuesBadge = document.getElementById("cnt-issues");
  if (state.issues.loaded && state.issues.openCount > 0) {
    issuesBadge.style.display = "inline-block";
    issuesBadge.textContent = String(state.issues.openCount);
  } else {
    issuesBadge.style.display = "none";
  }

  for (const node of document.querySelectorAll(".changes-only")) {
    node.style.display = state.activeTab === "changes" ? "" : "none";
  }
  const mobileBar = document.querySelector(".mobile-bottom-bar");
  if (mobileBar) {
    mobileBar.style.display = state.activeTab === "changes" ? "" : "none";
  }

  document.getElementById("changes-workspace").style.display =
    state.activeTab === "changes" ? "flex" : "none";
  document.getElementById("prs-workspace").classList.toggle("active", state.activeTab === "prs");
  document.getElementById("actions-workspace").classList.toggle("active", state.activeTab === "actions");
  document.getElementById("issues-workspace").classList.toggle("active", state.activeTab === "issues");

  updateCommitControls();
}

function buildFolderTree(items) {
  const root = { name: "", fullPath: "", folders: {}, files: [] };
  for (const file of items) {
    const parts = file.path.split("/");
    let cur = root;
    for (let i = 0; i < parts.length - 1; i += 1) {
      const seg = parts[i];
      if (!cur.folders[seg]) {
        cur.folders[seg] = {
          name: seg,
          fullPath: cur.fullPath ? `${cur.fullPath}/${seg}` : seg,
          folders: {},
          files: [],
        };
      }
      cur = cur.folders[seg];
    }
    cur.files.push({ file, fileName: parts[parts.length - 1] });
  }
  return compressFolderNode(root, true);
}

function compressFolderNode(node, isRoot) {
  const compressed = {};
  for (const k of Object.keys(node.folders).sort()) {
    const child = compressFolderNode(node.folders[k], false);
    compressed[child.name] = child;
  }
  node.folders = compressed;
  if (!isRoot && node.files.length === 0) {
    const keys = Object.keys(node.folders);
    if (keys.length === 1) {
      const only = node.folders[keys[0]];
      return {
        name: `${node.name}/${only.name}`,
        fullPath: only.fullPath,
        folders: only.folders,
        files: only.files,
      };
    }
  }
  return node;
}

function selectFile(file) {
  if (state.activeId === file.id) {
    state.activeId = "";
    state.scopeMode = "all";
    closeDrawer();
    render();
    return;
  }
  state.activeId = file.id;
  state.scopeMode = "single";
  state.collapsedCards[file.id] = false;
  closeDrawer();
  render();
  document.getElementById("editor-pane").scrollTop = 0;
}

function createFileRow(file, labelText, paddingLeft) {
  const row = el("div", `file-row${file.id === state.activeId ? " active" : ""}`);
  row.dataset.fileId = file.id;
  row.style.paddingLeft = `${paddingLeft}px`;
  row.title = file.path;

  row.appendChild(el("span", `status-square status-${file.status}`, statusSymbol(file.status)));
  row.appendChild(el("span", "file-name", labelText));

  if (state.viewed[file.id]) {
    row.appendChild(el("span", "reviewed-dot", "✓"));
  }

  const actions = el("span", "row-actions");
  if (file.section === "staged") {
    const unstageBtn = el("button", "icon-btn", "−");
    unstageBtn.type = "button";
    unstageBtn.title = "Unstage file";
    unstageBtn.addEventListener("click", async (ev) => {
      ev.stopPropagation();
      captureRowAnchor(row);
      setBanner("", "");
      const next = await callGitTool("git_unstage_files", {
        repoPath: state.git.repoRoot,
        paths: [file.path],
      });
      if (next) applyNewGitState(next);
    });
    actions.appendChild(unstageBtn);
  } else {
    const discardBtn = el("button", "icon-btn danger", "↩");
    discardBtn.type = "button";
    discardBtn.title = file.untracked ? "Delete untracked file" : "Discard changes";
    discardBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      captureRowAnchor(row);
      openDiscardModal(file);
    });
    actions.appendChild(discardBtn);

    const stageBtn = el("button", "icon-btn", "+");
    stageBtn.type = "button";
    stageBtn.title = "Stage file";
    stageBtn.addEventListener("click", async (ev) => {
      ev.stopPropagation();
      captureRowAnchor(row);
      setBanner("", "");
      const next = await callGitTool("git_stage_files", {
        repoPath: state.git.repoRoot,
        paths: [file.path],
      });
      if (next) applyNewGitState(next);
    });
    actions.appendChild(stageBtn);
  }

  row.appendChild(actions);
  row.addEventListener("click", () => selectFile(file));
  return row;
}

function collectFolderFilePaths(node) {
  const paths = [];
  for (const entry of node.files) {
    paths.push(entry.file.path);
  }
  for (const key of Object.keys(node.folders)) {
    paths.push(...collectFolderFilePaths(node.folders[key]));
  }
  return paths;
}

function renderTreeNode(node, depth, container, sectionKey) {
  for (const key of Object.keys(node.folders).sort()) {
    const child = node.folders[key];
    const folderKey = `${sectionKey}:${child.fullPath}`;
    const isCollapsed = Boolean(state.collapsedFolders[folderKey]);

    const folderRow = el("div", "tree-folder");
    folderRow.style.paddingLeft = `${8 + depth * 12}px`;
    folderRow.appendChild(el("span", "folder-chevron", isCollapsed ? "▸" : "▾"));
    folderRow.appendChild(makeOcticon(ICON_FOLDER, "folder-icon", 15));
    folderRow.appendChild(el("span", "folder-name", child.name));

    const actions = el("span", "row-actions");
    const isStaged = sectionKey === "staged";
    const folderActionBtn = el("button", "icon-btn", isStaged ? "−" : "+");
    folderActionBtn.type = "button";
    folderActionBtn.title = isStaged ? "Unstage folder" : "Stage folder";
    folderActionBtn.addEventListener("click", async (ev) => {
      ev.stopPropagation();
      const paths = collectFolderFilePaths(child);
      if (!paths.length || !state.git.repoRoot) return;
      setBanner("", "");
      const tool = isStaged ? "git_unstage_files" : "git_stage_files";
      const next = await callGitTool(tool, {
        repoPath: state.git.repoRoot,
        paths,
      });
      if (next) applyNewGitState(next);
    });
    actions.appendChild(folderActionBtn);
    folderRow.appendChild(actions);

    folderRow.addEventListener("click", () => {
      state.collapsedFolders[folderKey] = !state.collapsedFolders[folderKey];
      renderSidebar();
    });
    container.appendChild(folderRow);

    if (!isCollapsed) {
      renderTreeNode(child, depth + 1, container, sectionKey);
    }
  }

  const sortedFiles = [...node.files].sort((a, b) => a.fileName.localeCompare(b.fileName));
  for (const entry of sortedFiles) {
    container.appendChild(createFileRow(entry.file, entry.fileName, 20 + depth * 12));
  }
}

function renderSidebar() {
  const tree = document.getElementById("file-tree");
  tree.textContent = "";

  const groups = [
    { key: "staged", label: "Staged Changes", items: filteredFiles(state.git.stagedFiles) },
    { key: "unstaged", label: "Changes", items: filteredFiles(state.git.unstagedFiles) },
  ];

  let anyRendered = false;
  for (const group of groups) {
    if (group.items.length === 0) continue;
    anyRendered = true;

    const header = el("div", "group-header");
    const titleBtn = el("div", "group-title-btn");
    const arrow = state.collapsedGroups[group.key] ? "▸ " : "▾ ";
    titleBtn.appendChild(el("span", "", `${arrow}${group.label}`));
    titleBtn.appendChild(el("span", "counter-badge", String(group.items.length)));
    titleBtn.addEventListener("click", () => {
      state.collapsedGroups[group.key] = !state.collapsedGroups[group.key];
      renderSidebar();
    });
    header.appendChild(titleBtn);

    const actions = el("div", "group-actions");
    if (group.key === "staged") {
      const unstageAllBtn = el("button", "icon-btn", "−");
      unstageAllBtn.type = "button";
      unstageAllBtn.title = "Unstage all changes";
      unstageAllBtn.addEventListener("click", async (ev) => {
        ev.stopPropagation();
        setBanner("", "");
        const next = await callGitTool("git_unstage_files", {
          repoPath: state.git.repoRoot,
          all: true,
        });
        if (next) applyNewGitState(next);
      });
      actions.appendChild(unstageAllBtn);
    } else {
      const stageAllBtn = el("button", "icon-btn", "+");
      stageAllBtn.type = "button";
      stageAllBtn.title = "Stage all changes";
      stageAllBtn.addEventListener("click", async (ev) => {
        ev.stopPropagation();
        setBanner("", "");
        const next = await callGitTool("git_stage_files", {
          repoPath: state.git.repoRoot,
          all: true,
        });
        if (next) applyNewGitState(next);
      });
      actions.appendChild(stageAllBtn);
    }
    header.appendChild(actions);
    tree.appendChild(header);

    if (state.collapsedGroups[group.key]) continue;

    if (state.treeMode) {
      const rootNode = buildFolderTree(group.items);
      renderTreeNode(rootNode, 0, tree, group.key);
    } else {
      for (const file of group.items) {
        tree.appendChild(createFileRow(file, file.path, 8));
      }
    }
  }

  if (!anyRendered) {
    const empty = el("div", "banner-state");
    empty.appendChild(el("strong", "", state.git.repoRoot ? "Working tree clean" : "No repository"));
    empty.appendChild(
      document.createTextNode(
        state.filter ? "No files match the current filter." : "No staged, modified, or untracked files.",
      ),
    );
    tree.appendChild(empty);
  }
}

function detectLanguage(filePath) {
  const lower = String(filePath || "").toLowerCase();
  const dot = lower.lastIndexOf(".");
  const ext = dot === -1 ? "" : lower.slice(dot + 1);
  if (ext === "java" || ext === "kt" || ext === "kts") return "java";
  if (ext === "ts" || ext === "mts" || ext === "cts") return "ts";
  if (ext === "tsx" || ext === "jsx") return "react";
  if (ext === "js" || ext === "mjs" || ext === "cjs") return "js";
  if (ext === "py" || ext === "pyi") return "py";
  if (ext === "json" || ext === "jsonc") return "json";
  if (ext === "yml" || ext === "yaml") return "yaml";
  if (ext === "sql") return "sql";
  if (ext === "html" || ext === "htm" || ext === "xml" || ext === "svg") return "html";
  if (ext === "css" || ext === "scss" || ext === "less") return "css";
  if (ext === "sh" || ext === "bash" || ext === "zsh") return "sh";
  if (ext === "md" || ext === "mdx") return "md";
  if (["cs", "cpp", "cc", "c", "h", "hpp", "go", "rs", "swift", "php", "rb"].includes(ext)) {
    return "cfamily";
  }
  return "generic";
}

function tokenizeLine(text, lang) {
  if (!text || text.length > 1000) {
    return [["", 0, text ? text.length : 0]];
  }
  const tokens = [];
  function pushTok(cls, start, end) {
    if (start >= end) return;
    if (!cls && tokens.length && tokens[tokens.length - 1][0] === "") {
      tokens[tokens.length - 1][2] = end;
    } else {
      tokens.push([cls, start, end]);
    }
  }

  const len = text.length;
  let i = 0;
  const kwRe = SYN_KEYWORDS[lang];
  const litRe = SYN_LITERALS[lang];
  const slashComments = ["java", "ts", "react", "js", "css", "cfamily", "json"].includes(lang);
  const hashComments = ["py", "yaml", "sh", "generic"].includes(lang);

  while (i < len) {
    const ch = text[i];
    if (slashComments && ch === "/" && text[i + 1] === "/") {
      pushTok("syn-comment", i, len);
      break;
    }
    if (slashComments && ch === "/" && text[i + 1] === "*") {
      const endBlock = text.indexOf("*/", i + 2);
      const stopBlock = endBlock === -1 ? len : endBlock + 2;
      pushTok("syn-comment", i, stopBlock);
      i = stopBlock;
      continue;
    }
    if (hashComments && ch === "#") {
      pushTok(lang === "md" ? "syn-keyword" : "syn-comment", i, len);
      break;
    }
    if (lang === "md" && i === 0 && ch === "#") {
      pushTok("syn-keyword", 0, len);
      break;
    }
    if (lang === "sql" && ch === "-" && text[i + 1] === "-") {
      pushTok("syn-comment", i, len);
      break;
    }
    if ((lang === "html" || lang === "md") && ch === "<" && text.slice(i, i + 4) === "<!--") {
      const endHtml = text.indexOf("-->", i + 4);
      const stopHtml = endHtml === -1 ? len : endHtml + 3;
      pushTok("syn-comment", i, stopHtml);
      i = stopHtml;
      continue;
    }
    if (
      lang === "py" &&
      "frbFRB".includes(ch) &&
      (text[i + 1] === '"' || text[i + 1] === "'")
    ) {
      const qChar = text[i + 1];
      let j = i + 2;
      while (j < len) {
        if (text[j] === "\\") { j += 2; continue; }
        if (text[j] === qChar) { j += 1; break; }
        j += 1;
      }
      pushTok("syn-string", i, j);
      i = j;
      continue;
    }
    if (
      ch === '"' ||
      ch === "'" ||
      (ch === "`" && ["ts", "react", "js", "sh", "md"].includes(lang))
    ) {
      const quote = ch;
      let k = i + 1;
      while (k < len) {
        if (text[k] === "\\") { k += 2; continue; }
        if (text[k] === quote) { k += 1; break; }
        k += 1;
      }
      let strCls = "syn-string";
      if (lang === "json" && quote === '"' && /^\s*:/.test(text.slice(k))) {
        strCls = "syn-attr";
      }
      pushTok(strCls, i, k);
      i = k;
      continue;
    }
    if (ch === "@" && ["java", "py", "ts", "react"].includes(lang)) {
      const decMatch = text.slice(i).match(/^@[A-Za-z_][A-Za-z0-9_.]*/);
      if (decMatch) {
        pushTok("syn-decorator", i, i + decMatch[0].length);
        i += decMatch[0].length;
        continue;
      }
    }
    if ((lang === "react" || lang === "html") && ch === "<") {
      const tagMatch = text.slice(i).match(/^<\/?([A-Za-z][A-Za-z0-9_.-]*)/);
      if (tagMatch) {
        const slashLen = text[i + 1] === "/" ? 2 : 1;
        pushTok("", i, i + slashLen);
        const tagName = tagMatch[1];
        const tagCls = lang === "react" && /^[A-Z]/.test(tagName) ? "syn-type" : "syn-tag";
        pushTok(tagCls, i + slashLen, i + slashLen + tagName.length);
        i += slashLen + tagName.length;
        continue;
      }
    }
    if (/[0-9]/.test(ch)) {
      const numMatch = text
        .slice(i)
        .match(/^(0x[0-9a-fA-F_]+|\d[\d_]*(\.[\d_]+)?([eE][+-]?\d+)?[fFdDlL]?)/);
      if (numMatch) {
        pushTok("syn-number", i, i + numMatch[0].length);
        i += numMatch[0].length;
        continue;
      }
    }
    if (/[A-Za-z_$]/.test(ch)) {
      const idMatch = text.slice(i).match(/^[A-Za-z_$][A-Za-z0-9_$-]*/);
      let word = idMatch ? idMatch[0] : ch;
      if (lang !== "css" && lang !== "html" && word.includes("-")) {
        word = word.split("-")[0];
      }
      const nextPos = i + word.length;
      let tokCls = "";
      if (lang === "yaml" && /^\s*:/.test(text.slice(nextPos))) {
        tokCls = "syn-attr";
      } else if ((lang === "react" || lang === "html") && text[nextPos] === "=") {
        tokCls = "syn-attr";
      } else if (kwRe && kwRe.test(word)) {
        tokCls = "syn-keyword";
      } else if (litRe && litRe.test(word)) {
        tokCls = "syn-number";
      } else if (/^\s*\(/.test(text.slice(nextPos))) {
        tokCls = "syn-func";
      } else if (/^[A-Z][A-Za-z0-9_]*$/.test(word) && /[a-z]/.test(word)) {
        tokCls = "syn-type";
      }
      pushTok(tokCls, i, nextPos);
      i = nextPos;
      continue;
    }
    pushTok("", i, i + 1);
    i += 1;
  }
  return tokens;
}

function renderCodeSegments(cell, lineObj, hlClass, lang) {
  const text = lineObj.text || "";
  if (!text) return;
  const synSpans = tokenizeLine(text, lang);
  if (!lineObj.segs || !lineObj.segs.length) {
    for (const span of synSpans) {
      const chunk = text.slice(span[1], span[2]);
      if (span[0]) cell.appendChild(el("span", span[0], chunk));
      else cell.appendChild(document.createTextNode(chunk));
    }
    return;
  }

  const diffSpans = [];
  let offset = 0;
  for (const seg of lineObj.segs) {
    const segLen = seg[1].length;
    if (segLen > 0) {
      diffSpans.push([Boolean(seg[0]), offset, offset + segLen]);
      offset += segLen;
    }
  }

  let sIdx = 0;
  let dIdx = 0;
  let pos = 0;
  while (sIdx < synSpans.length && dIdx < diffSpans.length) {
    const syn = synSpans[sIdx];
    const diff = diffSpans[dIdx];
    const end = Math.min(syn[2], diff[2]);
    if (end > pos) {
      const piece = text.slice(pos, end);
      const cls = `${syn[0] ? `${syn[0]} ` : ""}${diff[0] ? hlClass : ""}`.trim();
      if (cls) cell.appendChild(el("span", cls, piece));
      else cell.appendChild(document.createTextNode(piece));
      pos = end;
    }
    if (syn[2] <= pos) sIdx += 1;
    if (diff[2] <= pos) dIdx += 1;
  }
}

function getDisplayHunks(file) {
  return state.expandedHunks[file.id] || file.hunks || [];
}

function getHunkLastLines(hunk) {
  let lastOld = hunk.oldStart > 0 ? hunk.oldStart - 1 : 0;
  let lastNew = hunk.newStart > 0 ? hunk.newStart - 1 : 0;
  for (const line of hunk.lines) {
    if (line.oldLine !== null && line.oldLine !== undefined) {
      lastOld = line.oldLine;
    }
    if (line.newLine !== null && line.newLine !== undefined) {
      lastNew = line.newLine;
    }
  }
  return { lastOld, lastNew };
}

async function expandHunkGap(file, hunkIndex, direction) {
  if (!state.git.repoRoot) return;
  const hunks = JSON.parse(JSON.stringify(getDisplayHunks(file)));
  if (!hunks.length) return;

  let fetchStart = 1;
  let fetchEnd = 1;
  let mergeWithPrev = false;
  let delta = 0;

  if (direction === "down") {
    const lastHunk = hunks[hunks.length - 1];
    const { lastOld, lastNew } = getHunkLastLines(lastHunk);
    if (!file.totalNewLines || lastNew >= file.totalNewLines) return;
    fetchStart = lastNew + 1;
    fetchEnd = Math.min(file.totalNewLines, lastNew + 20);
    delta = lastOld - lastNew;
  } else if (hunkIndex === 0) {
    const hunk = hunks[0];
    if (hunk.newStart <= 1) return;
    fetchStart = Math.max(1, hunk.newStart - 20);
    fetchEnd = hunk.newStart - 1;
    delta = hunk.oldStart - hunk.newStart;
  } else {
    const prevHunk = hunks[hunkIndex - 1];
    const hunk = hunks[hunkIndex];
    const { lastNew: prevLastNew } = getHunkLastLines(prevHunk);
    const gap = hunk.newStart - prevLastNew - 1;
    if (gap <= 0) return;
    delta = hunk.oldStart - hunk.newStart;
    if (gap <= 20) {
      mergeWithPrev = true;
      fetchStart = prevLastNew + 1;
      fetchEnd = hunk.newStart - 1;
    } else {
      fetchStart = hunk.newStart - 20;
      fetchEnd = hunk.newStart - 1;
    }
  }

  const res = await callGitTool("git_read_context", {
    repoPath: state.git.repoRoot,
    path: file.path,
    section: file.section,
    startLine: fetchStart,
    endLine: fetchEnd,
  });
  if (!res || !Array.isArray(res.lines) || !res.lines.length) return;

  const ctxLines = res.lines.map((item) => ({
    type: "ctx",
    oldLine: item.lineNumber + delta,
    newLine: item.lineNumber,
    text: item.text,
  }));

  if (direction === "down") {
    hunks[hunks.length - 1].lines.push(...ctxLines);
  } else if (mergeWithPrev) {
    const prevHunk = hunks[hunkIndex - 1];
    const hunk = hunks[hunkIndex];
    prevHunk.lines = [...prevHunk.lines, ...ctxLines, ...hunk.lines];
    hunks.splice(hunkIndex, 1);
  } else {
    const hunk = hunks[hunkIndex];
    hunk.lines = [...ctxLines, ...hunk.lines];
    hunk.newStart = fetchStart;
    hunk.oldStart = Math.max(1, fetchStart + delta);
  }

  const editorPane = document.getElementById("editor-pane");
  const prevScroll = editorPane ? editorPane.scrollTop : 0;
  state.expandedHunks[file.id] = hunks;
  expandedVersions[file.id] = (expandedVersions[file.id] || 0) + 1;
  renderEditor();
  if (editorPane) editorPane.scrollTop = prevScroll;
}

function createHunkRow(file, hunkIndex, direction, headerText, canExpand, lnColSpan, codeColSpan) {
  const hunkRow = el("tr", "hunk-row");
  const hunkLn = el("td", "hunk-ln");
  hunkLn.colSpan = lnColSpan;
  if (canExpand) {
    const btn = el("button", "hunk-expand-btn");
    btn.type = "button";
    btn.title = direction === "down" ? "Expand lines below" : "Expand hidden lines";
    btn.appendChild(makeOcticon(ICON_UNFOLD, "", 14));
    btn.addEventListener("click", () => {
      btn.disabled = true;
      expandHunkGap(file, hunkIndex, direction);
    });
    hunkLn.appendChild(btn);
  } else {
    hunkLn.appendChild(makeOcticon(ICON_UNFOLD, "", 14));
  }
  hunkRow.appendChild(hunkLn);
  const hunkCell = el("td", "hunk-code", headerText);
  hunkCell.colSpan = codeColSpan;
  hunkRow.appendChild(hunkCell);
  return hunkRow;
}

function buildUnifiedTable(file, hunks, lang) {
  const table = el("table", "diff-table");
  const colgroup = document.createElement("colgroup");
  for (const cls of ["col-ln", "col-ln", "col-sign", "col-code-unified"]) {
    colgroup.appendChild(el("col", cls));
  }
  table.appendChild(colgroup);

  const tbody = document.createElement("tbody");
  for (let hIdx = 0; hIdx < hunks.length; hIdx += 1) {
    const hunk = hunks[hIdx];
    const prevLastNew = hIdx > 0 ? getHunkLastLines(hunks[hIdx - 1]).lastNew : 0;
    const canExpandUp =
      file.status !== "D" &&
      (hIdx === 0 ? hunk.newStart > 1 : hunk.newStart > prevLastNew + 1);
    tbody.appendChild(createHunkRow(file, hIdx, "up", hunk.header, canExpandUp, 2, 2));

    for (const lineObj of hunk.lines) {
      const lineCls = lineObj.type === "add" ? "line-add" : lineObj.type === "del" ? "line-del" : "";
      const tr = document.createElement("tr");
      tr.appendChild(el("td", `ln-cell ${lineCls}`, lineObj.oldLine !== null ? lineObj.oldLine : ""));
      tr.appendChild(el("td", `ln-cell ${lineCls}`, lineObj.newLine !== null ? lineObj.newLine : ""));
      const sign = lineObj.type === "add" ? "+" : lineObj.type === "del" ? "-" : " ";
      tr.appendChild(el("td", `sign-cell ${lineCls}`, sign));
      const codeCell = el("td", `code-cell ${lineCls}`);
      renderCodeSegments(codeCell, lineObj, lineObj.type === "add" ? "hl-add" : "hl-del", lang);
      tr.appendChild(codeCell);
      tbody.appendChild(tr);
    }
  }

  if (hunks.length > 0 && file.status !== "D" && file.totalNewLines > 0) {
    const { lastNew } = getHunkLastLines(hunks[hunks.length - 1]);
    const remaining = file.totalNewLines - lastNew;
    if (remaining > 0) {
      tbody.appendChild(
        createHunkRow(
          file,
          hunks.length - 1,
          "down",
          `Expand down (${remaining} hidden ${remaining === 1 ? "line" : "lines"})`,
          true,
          2,
          2,
        ),
      );
    }
  }

  table.appendChild(tbody);
  return table;
}

function buildSplitRows(lines) {
  const rows = [];
  let i = 0;
  while (i < lines.length) {
    const cur = lines[i];
    if (cur.type === "ctx") {
      rows.push({ left: cur, right: cur });
      i += 1;
      continue;
    }
    const dels = [];
    const adds = [];
    while (i < lines.length && lines[i].type === "del") {
      dels.push(lines[i]);
      i += 1;
    }
    while (i < lines.length && lines[i].type === "add") {
      adds.push(lines[i]);
      i += 1;
    }
    const maxLen = Math.max(dels.length, adds.length);
    for (let k = 0; k < maxLen; k += 1) {
      rows.push({ left: dels[k] || null, right: adds[k] || null });
    }
  }
  return rows;
}

function buildSplitTable(file, hunks, lang) {
  const table = el("table", "diff-table");
  const colgroup = document.createElement("colgroup");
  for (const cls of [
    "col-ln",
    "col-sign",
    "col-code-split",
    "col-ln",
    "col-sign",
    "col-code-split",
  ]) {
    colgroup.appendChild(el("col", cls));
  }
  table.appendChild(colgroup);

  const tbody = document.createElement("tbody");
  for (let hIdx = 0; hIdx < hunks.length; hIdx += 1) {
    const hunk = hunks[hIdx];
    const prevLastNew = hIdx > 0 ? getHunkLastLines(hunks[hIdx - 1]).lastNew : 0;
    const canExpandUp =
      file.status !== "D" &&
      (hIdx === 0 ? hunk.newStart > 1 : hunk.newStart > prevLastNew + 1);
    tbody.appendChild(createHunkRow(file, hIdx, "up", hunk.header, canExpandUp, 1, 5));

    for (const pair of buildSplitRows(hunk.lines)) {
      const tr = document.createElement("tr");
      if (pair.left) {
        const lCls = pair.left.type === "del" ? "line-del" : "";
        const lSign = pair.left.type === "del" ? "-" : " ";
        tr.appendChild(el("td", `ln-cell ${lCls}`, pair.left.oldLine));
        tr.appendChild(el("td", `sign-cell ${lCls}`, lSign));
        const lCode = el("td", `code-cell ${lCls}`);
        renderCodeSegments(lCode, pair.left, "hl-del", lang);
        tr.appendChild(lCode);
      } else {
        tr.appendChild(el("td", "ln-cell line-empty", ""));
        tr.appendChild(el("td", "sign-cell line-empty", ""));
        tr.appendChild(el("td", "code-cell line-empty", ""));
      }

      if (pair.right) {
        const rCls = pair.right.type === "add" ? "line-add" : "";
        const rSign = pair.right.type === "add" ? "+" : " ";
        tr.appendChild(el("td", `ln-cell split-divider ${rCls}`, pair.right.newLine));
        tr.appendChild(el("td", `sign-cell ${rCls}`, rSign));
        const rCode = el("td", `code-cell ${rCls}`);
        renderCodeSegments(rCode, pair.right, "hl-add", lang);
        tr.appendChild(rCode);
      } else {
        tr.appendChild(el("td", "ln-cell split-divider line-empty", ""));
        tr.appendChild(el("td", "sign-cell line-empty", ""));
        tr.appendChild(el("td", "code-cell line-empty", ""));
      }
      tbody.appendChild(tr);
    }
  }

  if (hunks.length > 0 && file.status !== "D" && file.totalNewLines > 0) {
    const { lastNew } = getHunkLastLines(hunks[hunks.length - 1]);
    const remaining = file.totalNewLines - lastNew;
    if (remaining > 0) {
      tbody.appendChild(
        createHunkRow(
          file,
          hunks.length - 1,
          "down",
          `Expand down (${remaining} hidden ${remaining === 1 ? "line" : "lines"})`,
          true,
          1,
          5,
        ),
      );
    }
  }

  table.appendChild(tbody);
  return table;
}

function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function buildImageDiffPane(title, kind, dataUrl, byteLength, filePath) {
  const pane = el("div", "image-diff-pane");
  const head = el("div", `image-diff-pane-head ${kind}`);
  head.appendChild(el("span", "", title));
  const meta = el("span", "image-diff-meta", formatBytes(byteLength));
  head.appendChild(meta);
  pane.appendChild(head);

  const stage = el("div", "image-diff-stage");
  const img = document.createElement("img");
  img.src = dataUrl;
  img.alt = `${title}: ${filePath}`;
  img.addEventListener("load", () => {
    if (img.naturalWidth && img.naturalHeight) {
      meta.textContent = `${img.naturalWidth} × ${img.naturalHeight} · ${formatBytes(byteLength)}`;
    }
  });
  img.addEventListener("click", () => openImageLightbox(dataUrl, `${filePath} (${title})`, ""));
  stage.appendChild(img);
  pane.appendChild(stage);
  return pane;
}

function renderBinaryBanner(bodyHost, titleText, detailText) {
  bodyHost.textContent = "";
  const b = el("div", "banner-state");
  b.appendChild(el("strong", "", titleText));
  b.appendChild(document.createTextNode(detailText));
  bodyHost.appendChild(b);
}

function renderImageDiffInto(bodyHost, file) {
  bodyHost.appendChild(el("div", "diff-placeholder", "Loading image preview..."));
  callAppTool("git_read_image_diff", {
    repoPath: state.git.repoRoot || "",
    path: file.path,
    oldPath: file.oldPath || "",
    section: file.section,
    status: file.status || "M",
    untracked: Boolean(file.untracked),
  })
    .then((res) => {
      if (res?.truncated) {
        renderBinaryBanner(bodyHost, "Large image", "Preview omitted for large image (>5 MB).");
        return;
      }
      if (!res || (!res.oldDataUrl && !res.newDataUrl)) {
        renderBinaryBanner(bodyHost, "Binary file", "Preview is omitted for binary files.");
        return;
      }
      const grid = el("div", "image-diff-grid");
      if (res.oldDataUrl) {
        grid.appendChild(buildImageDiffPane("Before", "old", res.oldDataUrl, res.oldBytes, file.oldPath || file.path));
      }
      if (res.newDataUrl) {
        grid.appendChild(buildImageDiffPane("After", "new", res.newDataUrl, res.newBytes, file.path));
      }
      bodyHost.replaceChildren(grid);
    })
    .catch(() => {
      renderBinaryBanner(bodyHost, "Binary file", "Preview is omitted for binary files.");
    });
}

function hydrateCardBody(entry) {
  if (entry.hydrated) return;
  const { file, bodyHost } = entry;
  bodyHost.textContent = "";

  if ((file.binary || file.truncated) && file.isImage) {
    renderImageDiffInto(bodyHost, file);
  } else if (file.binary) {
    renderBinaryBanner(bodyHost, "Binary file", "Preview is omitted for binary files.");
  } else if (file.truncated) {
    renderBinaryBanner(bodyHost, "Large diff", "Preview omitted for large file (>256 KB).");
  } else if (!file.hunks || file.hunks.length === 0) {
    const b = el("div", "banner-state");
    b.appendChild(el("strong", "", "Empty or mode-only change"));
    bodyHost.appendChild(b);
  } else {
    const scrollWrap = el("div", "diff-scroll");
    const lang = detectLanguage(file.path);
    const displayHunks = getDisplayHunks(file);
    const table =
      state.viewMode === "split"
        ? buildSplitTable(file, displayHunks, lang)
        : buildUnifiedTable(file, displayHunks, lang);
    scrollWrap.appendChild(table);
    bodyHost.appendChild(scrollWrap);
  }
  entry.hydrated = true;
}

function updateCardVolatileState(entry) {
  const { file, cardEl, chevronEl, viewedLabelEl, viewedBoxEl } = entry;
  const isCollapsed = Boolean(state.collapsedCards[file.id]);
  const isActive = file.id === state.activeId;
  cardEl.classList.toggle("collapsed", isCollapsed);
  cardEl.classList.toggle("active-card", isActive);
  chevronEl.textContent = isCollapsed ? "▸" : "▾";
  const isViewed = Boolean(state.viewed[file.id]);
  viewedLabelEl.classList.toggle("checked", isViewed);
  viewedBoxEl.checked = isViewed;
}

function getOrCreateFileCard(file, hydrateNow) {
  const cacheKey = `${file.contentHash || ""}|${state.viewMode}|${expandedVersions[file.id] || 0}`;
  const cached = cardCache.get(file.id);
  if (cached && cached.cacheKey === cacheKey) {
    updateCardVolatileState(cached);
    if (hydrateNow && !cached.hydrated) {
      hydrateCardBody(cached);
    }
    return cached;
  }

  const isCollapsed = Boolean(state.collapsedCards[file.id]);
  const isActive = file.id === state.activeId;
  const card = el(
    "section",
    `file-card${isCollapsed ? " collapsed" : ""}${isActive ? " active-card" : ""}`,
  );
  card.id = `card-${encodeURIComponent(file.id)}`;
  card.dataset.fileId = file.id;

  const header = el("div", "file-header");
  const titleWrap = el("div", "file-title");

  const chevron = el("button", "chevron-btn", isCollapsed ? "▸" : "▾");
  chevron.type = "button";
  chevron.addEventListener("click", () => {
    state.collapsedCards[file.id] = !state.collapsedCards[file.id];
    const current = cardCache.get(file.id);
    if (current && !state.collapsedCards[file.id] && !current.hydrated) {
      hydrateCardBody(current);
    }
    renderEditor();
  });
  titleWrap.appendChild(chevron);

  const label = file.oldPath ? `${file.oldPath} → ${file.path}` : file.path;
  titleWrap.appendChild(el("span", "file-path-full", label));

  const copyBtn = el("button", "copy-btn");
  copyBtn.type = "button";
  copyBtn.title = "Copy file path";
  copyBtn.appendChild(makeOcticon(ICON_COPY, "", 14));
  copyBtn.addEventListener("click", () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(file.path).catch(() => {});
    }
    copyBtn.classList.add("copied");
    copyBtn.textContent = "";
    copyBtn.appendChild(makeOcticon(ICON_CHECK, "", 14));
    setTimeout(() => {
      copyBtn.classList.remove("copied");
      copyBtn.textContent = "";
      copyBtn.appendChild(makeOcticon(ICON_COPY, "", 14));
    }, 1200);
  });
  titleWrap.appendChild(copyBtn);

  const badgeText =
    file.section === "staged" ? "Staged" : file.untracked ? "Untracked" : "Unstaged";
  titleWrap.appendChild(
    el("span", `gh-label${file.section === "staged" ? " staged" : ""}`, badgeText),
  );
  header.appendChild(titleWrap);

  const actions = el("div", "file-actions");
  actions.appendChild(buildDiffstat(file.additions, file.deletions));

  const toggleStageBtn = el(
    "button",
    "btn",
    file.section === "staged" ? "Unstage" : "Stage",
  );
  toggleStageBtn.type = "button";
  toggleStageBtn.addEventListener("click", async () => {
    setBanner("", "");
    const tool = file.section === "staged" ? "git_unstage_files" : "git_stage_files";
    const next = await callGitTool(tool, {
      repoPath: state.git.repoRoot,
      paths: [file.path],
    });
    if (next) applyNewGitState(next);
  });
  actions.appendChild(toggleStageBtn);

  const viewedLabel = el("label", `viewed-pill${state.viewed[file.id] ? " checked" : ""}`);
  const viewedBox = document.createElement("input");
  viewedBox.type = "checkbox";
  viewedBox.checked = Boolean(state.viewed[file.id]);
  viewedBox.addEventListener("change", () => {
    state.viewed[file.id] = viewedBox.checked;
    if (viewedBox.checked) state.collapsedCards[file.id] = true;
    render();
  });
  viewedLabel.appendChild(viewedBox);
  viewedLabel.appendChild(document.createTextNode("Viewed"));
  actions.appendChild(viewedLabel);

  header.appendChild(actions);
  card.appendChild(header);

  const bodyHost = el("div", "card-body-host");
  card.appendChild(bodyHost);

  const entry = {
    cacheKey,
    file,
    cardEl: card,
    bodyHost,
    chevronEl: chevron,
    viewedLabelEl: viewedLabel,
    viewedBoxEl: viewedBox,
    hydrated: false,
  };

  if (hydrateNow) {
    hydrateCardBody(entry);
  } else {
    const estHeight = Math.min(600, Math.max(60, (file.additions + file.deletions + 6) * 20));
    const ph = el("div", "diff-placeholder", "Loading diff...");
    ph.style.minHeight = `${estHeight}px`;
    bodyHost.appendChild(ph);
  }

  cardCache.set(file.id, entry);
  return entry;
}

function renderEditor() {
  const pane = document.getElementById("editor-pane");
  pane.classList.toggle("wrap-on", state.wrap);
  pane.classList.toggle("wrap-off", !state.wrap);

  if (lazyObserver) {
    lazyObserver.disconnect();
    lazyObserver = null;
  }

  pane.textContent = "";

  const list = filteredFiles(allFiles());
  if (!list.length) {
    const empty = el("div", "banner-state");
    empty.appendChild(el("strong", "", state.git.repoRoot ? "No changes to display" : "No repository loaded"));
    empty.appendChild(
      document.createTextNode(
        state.git.repoRoot
          ? "Stage, modify, or create files in the repository and click Refresh."
          : "Open Git Workbench from a repository or worktree.",
      ),
    );
    pane.appendChild(empty);
    return;
  }

  let itemsToRender = list;
  if (state.scopeMode === "single") {
    const found = list.find((f) => f.id === state.activeId) || list[0];
    itemsToRender = found ? [found] : [];
  }

  const unhydratedEntries = [];
  const frag = document.createDocumentFragment();
  for (let i = 0; i < itemsToRender.length; i += 1) {
    const file = itemsToRender[i];
    const hydrateNow =
      state.scopeMode === "single" ||
      i < 6 ||
      file.id === state.activeId ||
      (!state.collapsedCards[file.id] && itemsToRender.length <= 10);
    const entry = getOrCreateFileCard(file, hydrateNow);
    frag.appendChild(entry.cardEl);
    if (!entry.hydrated) {
      unhydratedEntries.push(entry);
    }
  }
  pane.appendChild(frag);

  if (unhydratedEntries.length > 0 && typeof IntersectionObserver === "function") {
    lazyObserver = new IntersectionObserver(
      (entries) => {
        for (const obsEntry of entries) {
          if (!obsEntry.isIntersecting) continue;
          const fileId = obsEntry.target.dataset.fileId;
          const cached = fileId ? cardCache.get(fileId) : null;
          if (cached && !cached.hydrated) {
            hydrateCardBody(cached);
          }
          lazyObserver?.unobserve(obsEntry.target);
        }
      },
      { root: pane, rootMargin: "600px 0px" },
    );
    for (const entry of unhydratedEntries) {
      lazyObserver.observe(entry.cardEl);
    }
  } else if (unhydratedEntries.length > 0) {
    for (const entry of unhydratedEntries) {
      hydrateCardBody(entry);
    }
  }
}

function render() {
  renderQuickActions();
  renderRepoSelector();
  renderHeader();
  renderSidebar();
  renderEditor();
}

function getActiveDrawerElement() {
  if (state.activeTab === "prs") {
    return document.querySelector("#prs-workspace .gh-list-pane");
  }
  if (state.activeTab === "actions") {
    return document.querySelector("#actions-workspace .gh-list-pane");
  }
  if (state.activeTab === "issues") {
    return document.querySelector("#issues-workspace .gh-list-pane");
  }
  return document.getElementById("sidebar");
}

function closeDrawer() {
  document.getElementById("sidebar")?.classList.remove("open");
  for (const pane of document.querySelectorAll(".gh-list-pane")) {
    pane.classList.remove("open");
  }
  document.getElementById("drawer-backdrop")?.classList.remove("open");
}

function openDrawer() {
  closeDrawer();
  const target = getActiveDrawerElement();
  if (target) {
    target.classList.add("open");
  }
  document.getElementById("drawer-backdrop")?.classList.add("open");
}

function openConfirmModal({ title, body, confirmLabel = "Confirm", confirmDanger = true, onConfirm }) {
  state.confirmModal = { onConfirm };
  document.getElementById("confirm-modal-title").textContent = title;
  document.getElementById("confirm-modal-body").textContent = body;
  const okBtn = document.getElementById("btn-confirm-ok");
  okBtn.textContent = confirmLabel;
  okBtn.className = confirmDanger ? "btn btn-danger-solid" : "btn btn-commit-inline";
  document.getElementById("confirm-modal").classList.add("open");
}

function closeConfirmModal() {
  state.confirmModal = null;
  document.getElementById("confirm-modal").classList.remove("open");
}

function openDiscardModal(file) {
  openConfirmModal({
    title: "Discard changes?",
    body: file.untracked
      ? `Delete untracked file "${file.path}" from disk? This cannot be undone.`
      : `Discard all unstaged changes in "${file.path}"? This cannot be undone.`,
    confirmLabel: "Discard",
    confirmDanger: true,
    onConfirm: async () => {
      if (!state.git.repoRoot) return;
      setBanner("", "");
      const next = await callGitTool("git_discard_files", {
        repoPath: state.git.repoRoot,
        items: [{ path: file.path, untracked: Boolean(file.untracked) }],
      });
      if (next) applyNewGitState(next);
    },
  });
}

async function openExternalUrl(url) {
  if (!url) return;
  try {
    if (app.getHostCapabilities()?.openLinks) {
      await app.openLink({ url });
      return;
    }
  } catch {
    // Fallback to window.open below.
  }
  window.open(url, "_blank", "noopener");
}

async function callAppTool(name, args) {
  const res = await app.callServerTool({ name, arguments: args });
  if (res.isError) {
    const msg = res.content?.map((c) => c.text).join("\n") || "Operation failed";
    throw new Error(msg);
  }
  return res.structuredContent || null;
}

function formatRelativeTime(iso) {
  if (!iso) return "";
  const ms = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(ms)) return "";
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function checkStatusInfo(status, conclusion) {
  const c = String(conclusion || "").toUpperCase();
  const s = String(status || "").toUpperCase();
  if (c === "SUCCESS") return { label: "Success", cls: "pill-success", icon: "✓" };
  if (["FAILURE", "TIMED_OUT", "CANCELLED", "ACTION_REQUIRED", "STARTUP_FAILURE", "ERROR"].includes(c)) {
    return { label: c.toLowerCase().replace(/_/g, " "), cls: "pill-failure", icon: "✗" };
  }
  if (["IN_PROGRESS", "QUEUED", "PENDING", "WAITING", "REQUESTED"].includes(s) || c === "PENDING") {
    return { label: "Running", cls: "pill-pending", icon: "●" };
  }
  return { label: (c || s || "unknown").toLowerCase().replace(/_/g, " "), cls: "", icon: "•" };
}

async function loadPullRequests(preserveSelection = true) {
  if (!state.git.repoRoot) {
    state.prs.loaded = true;
    state.prs.supported = false;
    state.prs.reason = "Select a repository first.";
    renderPullRequests();
    return;
  }
  state.prs.loading = true;
  state.prs.statusMsg = "";
  renderPullRequests();
  try {
    const data = await callAppTool("gh_list_prs", {
      repoPath: state.git.repoRoot,
      page: 1,
      perPage: 15,
    });
    syncFallbackRepoIfNeeded(data);
    state.prs.loaded = true;
    state.prs.page = data?.page || 1;
    state.prs.hasMore = Boolean(data?.hasMore);
    state.prs.supported = Boolean(data?.supported);
    state.prs.reason = data?.reason || "";
    state.prs.fullName = data?.fullName || "";
    state.prs.openCount = data?.openCount || 0;
    state.prs.items = data?.pullRequests || [];

    if (!state.prs.supported) {
      state.prs.selectedNumber = null;
      state.prs.detail = null;
    } else {
      const stillExists =
        preserveSelection &&
        state.prs.selectedNumber &&
        state.prs.items.some((p) => p.number === state.prs.selectedNumber);
      if (!stillExists) {
        const branchMatch = state.prs.items.find(
          (p) => p.state === "OPEN" && p.headRefName === state.git.branch,
        );
        const firstOpen = state.prs.items.find((p) => p.state === "OPEN");
        const fallback = branchMatch || firstOpen || state.prs.items[0] || null;
        state.prs.selectedNumber = fallback ? fallback.number : null;
      }
      if (state.prs.selectedNumber) {
        await loadPullRequestDetail(state.prs.selectedNumber);
      } else {
        state.prs.detail = null;
      }
    }
  } catch (error) {
    state.prs.statusKind = "error";
    state.prs.statusMsg = error instanceof Error ? error.message : String(error);
  } finally {
    state.prs.loading = false;
    renderHeader();
    renderPullRequests();
  }
}

async function loadMorePullRequests() {
  if (
    !state.git.repoRoot ||
    !state.prs.hasMore ||
    state.prs.loadingMore ||
    state.prs.loading
  ) {
    return;
  }
  const listEl = document.getElementById("prs-list");
  const prevScroll = listEl ? listEl.scrollTop : 0;
  state.prs.loadingMore = true;
  renderPullRequests();
  if (listEl) listEl.scrollTop = prevScroll;
  try {
    const nextPage = (state.prs.page || 1) + 1;
    const data = await callAppTool("gh_list_prs", {
      repoPath: state.git.repoRoot,
      page: nextPage,
      perPage: 15,
    });
    const existingNums = new Set(state.prs.items.map((p) => p.number));
    for (const item of data?.pullRequests || []) {
      if (!existingNums.has(item.number)) {
        state.prs.items.push(item);
      }
    }
    state.prs.page = data?.page || nextPage;
    state.prs.hasMore = Boolean(data?.hasMore);
    state.prs.openCount = state.prs.items.filter((p) => p.state === "OPEN").length;
  } catch (error) {
    state.prs.statusKind = "error";
    state.prs.statusMsg = error instanceof Error ? error.message : String(error);
  } finally {
    state.prs.loadingMore = false;
    renderHeader();
    renderPullRequests();
    if (listEl) listEl.scrollTop = prevScroll;
  }
}

function pruneImageCache() {
  const now = Date.now();
  for (const [key, entry] of state.imageCache.entries()) {
    if (now - entry.ts > IMAGE_CACHE_TTL_MS) {
      state.imageCache.delete(key);
      state.imageCacheBytes = Math.max(0, state.imageCacheBytes - entry.bytes);
    }
  }
}

function getCachedImage(url) {
  const entry = state.imageCache.get(url);
  if (!entry) return null;
  if (Date.now() - entry.ts > IMAGE_CACHE_TTL_MS) {
    state.imageCache.delete(url);
    state.imageCacheBytes = Math.max(0, state.imageCacheBytes - entry.bytes);
    return null;
  }
  state.imageCache.delete(url);
  entry.ts = Date.now();
  state.imageCache.set(url, entry);
  return entry.dataUrl;
}

function setCachedImage(url, dataUrl) {
  pruneImageCache();
  const prev = state.imageCache.get(url);
  if (prev) {
    state.imageCache.delete(url);
    state.imageCacheBytes = Math.max(0, state.imageCacheBytes - prev.bytes);
  }
  const bytes = dataUrl.length;
  while (
    state.imageCache.size >= MAX_IMAGE_CACHE_ENTRIES ||
    (state.imageCache.size > 0 && state.imageCacheBytes + bytes > MAX_IMAGE_CACHE_BYTES)
  ) {
    const oldestKey = state.imageCache.keys().next().value;
    const oldest = state.imageCache.get(oldestKey);
    state.imageCache.delete(oldestKey);
    if (oldest) {
      state.imageCacheBytes = Math.max(0, state.imageCacheBytes - oldest.bytes);
    }
  }
  state.imageCache.set(url, { dataUrl, bytes, ts: Date.now() });
  state.imageCacheBytes += bytes;
}

function clearImageCache() {
  state.imageCache.clear();
  state.imageCacheBytes = 0;
}

function setCachedJobLog(key, text) {
  const logs = state.actions.jobLogs;
  if (key in logs) delete logs[key];
  const keys = Object.keys(logs);
  while (keys.length >= MAX_JOB_LOG_ENTRIES) {
    const oldestKey = keys.shift();
    delete logs[oldestKey];
  }
  logs[key] = text;
}

function openImageLightbox(src, alt, originalUrl) {
  state.lightboxUrl = originalUrl || "";
  const img = document.getElementById("lightbox-img");
  img.src = src;
  img.alt = alt || "image";
  document.getElementById("lightbox-caption").textContent = alt || "Image preview";
  const openBtn = document.getElementById("btn-lightbox-gh");
  if (openBtn) openBtn.style.display = state.lightboxUrl ? "inline-flex" : "none";
  document.getElementById("image-lightbox").classList.add("open");
}

function closeImageLightbox() {
  state.lightboxUrl = "";
  document.getElementById("image-lightbox").classList.remove("open");
  document.getElementById("lightbox-img").removeAttribute("src");
}

function createAuthenticatedImage(alt, url) {
  const label = alt || "image";
  const cached = getCachedImage(url);
  if (cached) {
    const img = document.createElement("img");
    img.className = "md-img";
    img.src = cached;
    img.alt = label;
    img.addEventListener("click", () => openImageLightbox(cached, label, url));
    return img;
  }

  const wrap = document.createElement("span");
  const placeholder = el("span", "md-img-placeholder", `Loading image (${label})...`);
  wrap.appendChild(placeholder);

  callAppTool("gh_fetch_image", {
    repoPath: state.git.repoRoot || "",
    url,
  })
    .then((res) => {
      if (res?.dataUrl) {
        setCachedImage(url, res.dataUrl);
        const img = document.createElement("img");
        img.className = "md-img";
        img.src = res.dataUrl;
        img.alt = label;
        img.addEventListener("click", () => openImageLightbox(res.dataUrl, label, url));
        wrap.replaceChildren(img);
      } else {
        throw new Error("Empty image");
      }
    })
    .catch((err) => {
      const fallbackBtn = el("button", "md-link", `Open image on GitHub (${label})`);
      fallbackBtn.type = "button";
      fallbackBtn.title = err instanceof Error ? err.message : String(err);
      fallbackBtn.addEventListener("click", () => openExternalUrl(url));
      wrap.replaceChildren(fallbackBtn);
    });

  return wrap;
}

function appendInlineMarkdown(parent, text) {
  const tokenRe = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|!\[[^\]]*\]\(https?:\/\/[^)\s]+\)|<img\b[^>]*>|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/gi;
  let lastIdx = 0;
  let match;
  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parent.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
    }
    const tok = match[0];
    if (tok.startsWith("`")) {
      parent.appendChild(el("code", "md-inline-code", tok.slice(1, -1)));
    } else if (tok.startsWith("**")) {
      parent.appendChild(el("strong", "", tok.slice(2, -2)));
    } else if (tok.startsWith("*")) {
      parent.appendChild(el("em", "", tok.slice(1, -1)));
    } else if (tok.startsWith("!")) {
      const m = /^!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)$/.exec(tok);
      if (m) {
        parent.appendChild(createAuthenticatedImage(m[1], m[2]));
      } else {
        parent.appendChild(document.createTextNode(tok));
      }
    } else if (/^<img\b/i.test(tok)) {
      const srcMatch = /\bsrc=["'](https?:\/\/[^"'\s]+)["']/i.exec(tok);
      const altMatch = /\balt=["']([^"']*)["']/i.exec(tok);
      if (srcMatch) {
        parent.appendChild(createAuthenticatedImage(altMatch ? altMatch[1] : "image", srcMatch[1]));
      } else {
        parent.appendChild(document.createTextNode(tok));
      }
    } else if (tok.startsWith("[")) {
      const m = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(tok);
      if (m) {
        const linkBtn = el("button", "md-link", m[1]);
        linkBtn.type = "button";
        linkBtn.title = m[2];
        linkBtn.addEventListener("click", () => openExternalUrl(m[2]));
        parent.appendChild(linkBtn);
      } else {
        parent.appendChild(document.createTextNode(tok));
      }
    }
    lastIdx = tokenRe.lastIndex;
  }
  if (lastIdx < text.length) {
    parent.appendChild(document.createTextNode(text.slice(lastIdx)));
  }
}

function parseTableCells(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
  return trimmed.split("|").map((c) => c.trim());
}

function isTableSeparatorLine(line) {
  const cells = parseTableCells(line);
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}

function renderMarkdown(text) {
  const container = el("div", "md-body");
  const cleaned = String(text || "")
    .replace(/\r\n/g, "\n")
    .replace(/<!--[\s\S]*?-->/g, "");
  const lines = cleaned.split("\n");
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }

    if (/^<details\b[^>]*>/i.test(line.trim())) {
      const openByDefault = /^<details\b[^>]*\bopen\b/i.test(line.trim());
      const blockLines = [];
      let foundClose = false;
      while (i < lines.length) {
        blockLines.push(lines[i]);
        if (/<\/details>/i.test(lines[i])) {
          i += 1;
          foundClose = true;
          break;
        }
        i += 1;
      }
      if (!foundClose) {
        i = lines.length;
      }
      let rawBlock = blockLines.join("\n").trim();
      rawBlock = rawBlock.replace(/^<details\b[^>]*>/i, "").replace(/<\/details>\s*$/i, "");
      let summaryText = "Details";
      const sumMatch = /<summary\b[^>]*>([\s\S]*?)<\/summary>/i.exec(rawBlock);
      if (sumMatch) {
        summaryText = sumMatch[1].trim();
        rawBlock = rawBlock.replace(sumMatch[0], "");
      }
      const detailsEl = el("details", "md-details");
      if (openByDefault) detailsEl.open = true;
      const summaryEl = el("summary", "md-summary");
      appendInlineMarkdown(summaryEl, summaryText);
      detailsEl.appendChild(summaryEl);
      const inner = rawBlock.trim();
      if (inner) {
        const bodyEl = el("div", "md-details-body");
        bodyEl.appendChild(renderMarkdown(inner));
        detailsEl.appendChild(bodyEl);
      }
      container.appendChild(detailsEl);
      continue;
    }

    if (line.trim().startsWith("```")) {
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      container.appendChild(el("pre", "md-code-block", codeLines.join("\n")));
      continue;
    }

    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(line.trim());
    if (headingMatch) {
      const level = headingMatch[1].length;
      const h = el(`h${level}`, `md-h${level}`);
      appendInlineMarkdown(h, headingMatch[2]);
      container.appendChild(h);
      i += 1;
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      container.appendChild(el("hr", "md-hr"));
      i += 1;
      continue;
    }

    if (line.trimStart().startsWith("> ")) {
      const q = el("blockquote", "md-quote");
      const qLines = [];
      while (i < lines.length && lines[i].trimStart().startsWith("> ")) {
        qLines.push(lines[i].trimStart().slice(2));
        i += 1;
      }
      appendInlineMarkdown(q, qLines.join(" "));
      container.appendChild(q);
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const ul = el("ul", "md-list");
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const li = document.createElement("li");
        appendInlineMarkdown(li, lines[i].replace(/^\s*[-*]\s+/, ""));
        ul.appendChild(li);
        i += 1;
      }
      container.appendChild(ul);
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const ol = el("ol", "md-list");
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const li = document.createElement("li");
        appendInlineMarkdown(li, lines[i].replace(/^\s*\d+\.\s+/, ""));
        ol.appendChild(li);
        i += 1;
      }
      container.appendChild(ol);
      continue;
    }

    if (
      line.trim().includes("|") &&
      i + 1 < lines.length &&
      isTableSeparatorLine(lines[i + 1])
    ) {
      const wrap = el("div", "md-table-wrap");
      const table = el("table", "md-table");
      const thead = document.createElement("thead");
      const headRow = document.createElement("tr");
      for (const cellText of parseTableCells(line)) {
        const th = document.createElement("th");
        appendInlineMarkdown(th, cellText);
        headRow.appendChild(th);
      }
      thead.appendChild(headRow);
      table.appendChild(thead);

      const tbody = document.createElement("tbody");
      i += 2;
      while (i < lines.length && lines[i].trim() && lines[i].trim().includes("|")) {
        const tr = document.createElement("tr");
        for (const cellText of parseTableCells(lines[i])) {
          const td = document.createElement("td");
          appendInlineMarkdown(td, cellText);
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
        i += 1;
      }
      table.appendChild(tbody);
      wrap.appendChild(table);
      container.appendChild(wrap);
      continue;
    }

    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !/^(#{1,4})\s+/.test(lines[i].trim()) &&
      !/^---+$/.test(lines[i].trim()) &&
      !lines[i].trimStart().startsWith("> ") &&
      !/^<details\b[^>]*>/i.test(lines[i].trim()) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !(lines[i].trim().includes("|") && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    const p = el("p", "md-p");
    appendInlineMarkdown(p, paraLines.join(" "));
    container.appendChild(p);
  }
  return container;
}

function buildLoadingState(label) {
  const wrap = el("div", "loading-state");
  wrap.appendChild(el("span", "spinner"));
  wrap.appendChild(document.createTextNode(label));
  return wrap;
}

async function loadPullRequestDetail(prNumber) {
  if (!state.git.repoRoot || !prNumber) return;
  state.prs.detail = null;
  state.prs.selectedNumber = prNumber;
  state.prs.detailLoading = true;
  renderPullRequests();
  try {
    const data = await callAppTool("gh_get_pr_detail", {
      repoPath: state.git.repoRoot,
      prNumber,
    });
    syncFallbackRepoIfNeeded(data);
    if (state.prs.selectedNumber !== prNumber) return;
    state.prs.detail = data?.pr || null;
  } catch (error) {
    if (state.prs.selectedNumber !== prNumber) return;
    state.prs.statusKind = "error";
    state.prs.statusMsg = error instanceof Error ? error.message : String(error);
  } finally {
    if (state.prs.selectedNumber === prNumber) {
      state.prs.detailLoading = false;
      renderPullRequests();
    }
  }
}

function renderPullRequests() {
  document.getElementById("prs-repo-label").textContent = state.prs.fullName || "Pull Requests";
  const listEl = document.getElementById("prs-list");
  const detailEl = document.getElementById("prs-detail");
  listEl.textContent = "";
  detailEl.textContent = "";

  if (state.prs.loading && !state.prs.loaded) {
    listEl.appendChild(buildLoadingState("Loading pull requests..."));
    detailEl.appendChild(buildLoadingState("Loading pull requests..."));
    return;
  }
  if (!state.prs.supported) {
    const b = el("div", "banner-state");
    b.appendChild(el("strong", "", "GitHub not connected"));
    b.appendChild(document.createTextNode(state.prs.reason || "No GitHub remote found."));
    detailEl.appendChild(b);
    return;
  }
  if (!state.prs.items.length) {
    listEl.appendChild(el("div", "banner-state", "No open or recently merged PRs."));
    detailEl.appendChild(el("div", "banner-state", "Select or create a pull request on GitHub."));
    return;
  }

  for (const pr of state.prs.items) {
    const card = el(
      "div",
      `gh-item-card${pr.number === state.prs.selectedNumber ? " active" : ""}`,
    );
    const top = el("div", "gh-item-top");
    top.appendChild(el("span", "", `#${pr.number}`));
    const stateCls =
      pr.state === "MERGED"
        ? "pill-merged"
        : pr.state === "CLOSED"
          ? "pill-closed"
          : pr.isDraft
            ? ""
            : "pill-open";
    const stateLabel =
      pr.state === "MERGED"
        ? "Merged"
        : pr.state === "CLOSED"
          ? "Closed"
          : pr.isDraft
            ? "Draft"
            : "Open";
    top.appendChild(el("span", `pill ${stateCls}`, stateLabel));
    card.appendChild(top);
    card.appendChild(el("div", "gh-item-title", pr.title));
    const meta = el("div", "gh-item-meta");
    meta.appendChild(el("span", "", `${pr.headRefName} → ${pr.baseRefName}`));
    if (pr.updatedAt) meta.appendChild(el("span", "", formatRelativeTime(pr.updatedAt)));
    card.appendChild(meta);
    card.addEventListener("click", () => {
      closeDrawer();
      loadPullRequestDetail(pr.number);
    });
    listEl.appendChild(card);
  }

  if (state.prs.hasMore || state.prs.loadingMore) {
    const moreWrap = el("div", "load-more-wrap");
    const moreBtn = el(
      "button",
      "btn",
      state.prs.loadingMore ? "Loading more..." : "Load more (15)",
    );
    moreBtn.type = "button";
    moreBtn.disabled = state.prs.loadingMore;
    moreBtn.addEventListener("click", loadMorePullRequests);
    moreWrap.appendChild(moreBtn);
    listEl.appendChild(moreWrap);
  }

  if (state.prs.statusMsg) {
    detailEl.appendChild(el("div", `gh-status-msg ${state.prs.statusKind || "error"}`, state.prs.statusMsg));
  }

  if (state.prs.detailLoading) {
    detailEl.appendChild(buildLoadingState(`Loading pull request #${state.prs.selectedNumber}...`));
    return;
  }

  const pr = state.prs.detail;
  if (!pr) return;

  // Merge / Delete branch card
  const actionCard = el("div", "gh-card");
  const actionHeader = el("div", "gh-card-header");
  actionHeader.appendChild(el("strong", "", pr.merged ? "Merged" : "Merge pull request"));
  const stateBadge = el(
    "span",
    `pill ${pr.merged ? "pill-merged" : pr.mergeable === "CONFLICTING" ? "pill-failure" : "pill-open"}`,
    pr.merged ? "Merged" : pr.mergeable === "CONFLICTING" ? "Conflicts" : pr.mergeStateStatus,
  );
  actionHeader.appendChild(stateBadge);
  actionCard.appendChild(actionHeader);

  const actionBody = el("div", "gh-card-body");
  const mergeBar = el("div", "merge-bar");
  if (!pr.merged && pr.state === "OPEN") {
    const isMerging = state.prs.mergingPrNumber === pr.number;
    const methodSel = document.createElement("select");
    methodSel.className = "merge-select";
    methodSel.disabled = isMerging;
    for (const [val, label] of [
      ["merge", "Create a merge commit"],
      ["squash", "Squash and merge"],
      ["rebase", "Rebase and merge"],
    ]) {
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = label;
      methodSel.appendChild(opt);
    }
    const mergeBtn = el("button", "btn btn-commit-inline");
    mergeBtn.type = "button";
    mergeBtn.disabled = isMerging || pr.isDraft || pr.mergeable === "CONFLICTING";
    if (isMerging) {
      mergeBtn.appendChild(el("span", "btn-spinner"));
      mergeBtn.appendChild(document.createTextNode("Merging..."));
    } else {
      mergeBtn.textContent = "Merge pull request";
    }
    mergeBtn.addEventListener("click", () => {
      const method = methodSel.value;
      openConfirmModal({
        title: `Merge PR #${pr.number}?`,
        body: `Merge "${pr.headRefName}" into "${pr.baseRefName}" using ${method}?`,
        confirmLabel: "Merge",
        confirmDanger: false,
        onConfirm: async () => {
          state.prs.mergingPrNumber = pr.number;
          state.prs.statusMsg = "";
          renderPullRequests();
          try {
            await callAppTool("gh_merge_pr", {
              repoPath: state.git.repoRoot,
              prNumber: pr.number,
              method,
            });
            state.prs.statusKind = "success";
            state.prs.statusMsg = `Merged PR #${pr.number} (${method}).`;
            state.prs.mergingPrNumber = null;
            await loadPullRequests(true);
          } catch (error) {
            state.prs.mergingPrNumber = null;
            state.prs.statusKind = "error";
            state.prs.statusMsg = error instanceof Error ? error.message : String(error);
            renderPullRequests();
          }
        },
      });
    });
    const methodWrap = el("div", "merge-select-wrap");
    methodWrap.appendChild(methodSel);
    methodWrap.appendChild(
      makeOcticon(
        "M12.78 5.22a.749.749 0 0 1 0 1.06l-4.25 4.25a.749.749 0 0 1-1.06 0L3.22 6.28a.749.749 0 1 1 1.06-1.06L8 8.939l3.72-3.719a.749.749 0 0 1 1.06 0Z",
        "select-chevron",
        12,
      ),
    );
    mergeBar.appendChild(methodWrap);
    mergeBar.appendChild(mergeBtn);
  } else if (pr.merged) {
    if (pr.headRefExists) {
      const isDeletingBranch = state.prs.deletingBranchPrNumber === pr.number;
      const delBranchBtn = el("button", "btn btn-danger");
      delBranchBtn.type = "button";
      delBranchBtn.disabled = isDeletingBranch;
      if (isDeletingBranch) {
        delBranchBtn.appendChild(el("span", "btn-spinner"));
        delBranchBtn.appendChild(document.createTextNode("Deleting branch..."));
      } else {
        delBranchBtn.textContent = `Delete branch (${pr.headRefName})`;
      }
      delBranchBtn.addEventListener("click", () => {
        openConfirmModal({
          title: "Delete remote branch?",
          body: `Delete branch "${pr.headRefName}" from GitHub?`,
          confirmLabel: "Delete branch",
          confirmDanger: true,
          onConfirm: async () => {
            state.prs.deletingBranchPrNumber = pr.number;
            state.prs.statusMsg = "";
            renderPullRequests();
            try {
              await callAppTool("gh_delete_remote_branch", {
                repoPath: state.git.repoRoot,
                branchName: pr.headRefName,
              });
              state.prs.statusKind = "success";
              state.prs.statusMsg = `Deleted remote branch ${pr.headRefName}.`;
              state.prs.deletingBranchPrNumber = null;
              await loadPullRequestDetail(pr.number);
            } catch (error) {
              state.prs.deletingBranchPrNumber = null;
              state.prs.statusKind = "error";
              state.prs.statusMsg = error instanceof Error ? error.message : String(error);
              renderPullRequests();
            }
          },
        });
      });
      mergeBar.appendChild(delBranchBtn);
    } else {
      mergeBar.appendChild(el("span", "summary-text", `Branch "${pr.headRefName}" deleted.`));
    }
    const postMergeItems = state.git.quickActions?.postMerge || [];
    if (app.getHostCapabilities()?.message && postMergeItems.length > 0) {
      for (const item of postMergeItems) {
        const customBtn = el("button", "btn", item.label);
        customBtn.type = "button";
        if (item.title) customBtn.title = item.title;
        customBtn.addEventListener("click", (ev) => {
          const msg = interpolateQuickActionMessage(item.message, {
            prNumber: pr.number,
            branch: pr.headRefName || "",
          });
          triggerQuickAction(ev.currentTarget, msg);
        });
        mergeBar.appendChild(customBtn);
      }
    }
  }
  actionBody.appendChild(mergeBar);
  actionCard.appendChild(actionBody);
  detailEl.appendChild(actionCard);

  // Header card
  const headCard = el("div", "gh-card");
  const headBar = el("div", "gh-card-header");
  const titleWrap = el("div", "");
  titleWrap.appendChild(el("strong", "", `#${pr.number} ${pr.title}`));
  const subMeta = el("div", "gh-item-meta");
  subMeta.appendChild(el("span", "", `${pr.author} wants to merge ${pr.headRefName} into ${pr.baseRefName}`));
  titleWrap.appendChild(subMeta);
  headBar.appendChild(titleWrap);

  const openGhBtn = el("button", "btn", "Open on GitHub");
  openGhBtn.type = "button";
  openGhBtn.addEventListener("click", () => openExternalUrl(pr.url));
  headBar.appendChild(openGhBtn);
  headCard.appendChild(headBar);

  if (pr.body && pr.body.trim()) {
    const bodyBox = el("div", "gh-card-body");
    bodyBox.appendChild(renderMarkdown(pr.body.trim()));
    headCard.appendChild(bodyBox);
  }
  detailEl.appendChild(headCard);

  // Checks card
  const checksCard = el("div", "gh-card");
  const checksHeader = el("div", "gh-card-header");
  checksHeader.appendChild(el("strong", "", `Checks (${pr.checks.length})`));
  checksCard.appendChild(checksHeader);
  const checksBody = el("div", "gh-card-body");
  if (!pr.checks.length) {
    checksBody.appendChild(el("span", "summary-text", "No checks reported."));
  } else {
    for (const chk of pr.checks) {
      const row = el("div", "check-row");
      const left = el("div", "");
      const info = checkStatusInfo(chk.status, chk.conclusion);
      left.appendChild(el("span", `pill ${info.cls}`, `${info.icon} ${info.label}`));
      left.appendChild(document.createTextNode(`  ${chk.name}`));
      row.appendChild(left);
      if (chk.url) {
        const linkBtn = el("button", "btn", "Details");
        linkBtn.type = "button";
        linkBtn.addEventListener("click", () => openExternalUrl(chk.url));
        row.appendChild(linkBtn);
      }
      checksBody.appendChild(row);
    }
  }
  checksCard.appendChild(checksBody);
  detailEl.appendChild(checksCard);

  // Review threads card
  const threadsCard = el("div", "gh-card");
  const threadsHeader = el("div", "gh-card-header");
  const unresolvedCount = pr.threads.filter((t) => !t.isResolved).length;
  threadsHeader.appendChild(
    el("strong", "", `Review threads (${unresolvedCount} unresolved / ${pr.threads.length} total)`),
  );
  const filterGroup = el("div", "seg-group");
  const btnUnres = el(
    "button",
    `btn${state.prs.threadFilter === "unresolved" ? " active" : ""}`,
    "Unresolved",
  );
  btnUnres.type = "button";
  btnUnres.addEventListener("click", () => {
    state.prs.threadFilter = "unresolved";
    renderPullRequests();
  });
  const btnAllThreads = el(
    "button",
    `btn${state.prs.threadFilter === "all" ? " active" : ""}`,
    "All",
  );
  btnAllThreads.type = "button";
  btnAllThreads.addEventListener("click", () => {
    state.prs.threadFilter = "all";
    renderPullRequests();
  });
  filterGroup.appendChild(btnUnres);
  filterGroup.appendChild(btnAllThreads);
  threadsHeader.appendChild(filterGroup);
  threadsCard.appendChild(threadsHeader);

  const threadsBody = el("div", "gh-card-body");
  const visibleThreads =
    state.prs.threadFilter === "unresolved"
      ? pr.threads.filter((t) => !t.isResolved)
      : pr.threads;

  if (!visibleThreads.length) {
    threadsBody.appendChild(
      el(
        "span",
        "summary-text",
        state.prs.threadFilter === "unresolved" ? "No unresolved threads." : "No review threads.",
      ),
    );
  } else {
    for (const thread of visibleThreads) {
      const tCard = el("div", "thread-card");
      const tHead = el("div", "thread-header");
      const loc = `${thread.path}${thread.line ? `:${thread.line}` : ""}`;
      tHead.appendChild(el("span", "", loc));
      const resBtn = el("button", "btn", thread.isResolved ? "Unresolve" : "Resolve");
      resBtn.type = "button";
      resBtn.addEventListener("click", async () => {
        resBtn.disabled = true;
        try {
          await callAppTool("gh_resolve_thread", {
            repoPath: state.git.repoRoot,
            threadId: thread.id,
            resolve: !thread.isResolved,
          });
          await loadPullRequestDetail(pr.number);
        } catch (error) {
          state.prs.statusKind = "error";
          state.prs.statusMsg = error instanceof Error ? error.message : String(error);
          renderPullRequests();
        }
      });
      tHead.appendChild(resBtn);
      tCard.appendChild(tHead);

      for (const c of thread.comments) {
        const cEl = el("div", "thread-comment");
        cEl.appendChild(
          el("div", "thread-comment-meta", `${c.author} • ${formatRelativeTime(c.createdAt)}`),
        );
        cEl.appendChild(renderMarkdown(c.body));
        tCard.appendChild(cEl);
      }

      const replyBox = el("div", "thread-reply-box");
      const replyInput = document.createElement("input");
      replyInput.type = "text";
      replyInput.className = "thread-reply-input";
      replyInput.placeholder = "Reply to thread...";
      const replyBtn = el("button", "btn", "Reply");
      replyBtn.type = "button";
      replyBtn.addEventListener("click", async () => {
        const body = replyInput.value.trim();
        if (!body) return;
        replyBtn.disabled = true;
        try {
          await callAppTool("gh_reply_thread", {
            repoPath: state.git.repoRoot,
            threadId: thread.id,
            body,
          });
          await loadPullRequestDetail(pr.number);
        } catch (error) {
          state.prs.statusKind = "error";
          state.prs.statusMsg = error instanceof Error ? error.message : String(error);
          renderPullRequests();
        }
      });
      replyBox.appendChild(replyInput);
      replyBox.appendChild(replyBtn);
      tCard.appendChild(replyBox);
      threadsBody.appendChild(tCard);
    }
  }
  threadsCard.appendChild(threadsBody);
  detailEl.appendChild(threadsCard);

  // Conversation comments card (including verification proof)
  const prComments = pr.comments || [];
  const commentsCard = el("div", "gh-card");
  const commentsHeader = el("div", "gh-card-header");
  commentsHeader.appendChild(el("strong", "", `Comments (${prComments.length})`));
  commentsCard.appendChild(commentsHeader);
  const commentsBody = el("div", "gh-card-body");

  if (!prComments.length) {
    commentsBody.appendChild(el("span", "summary-text", "No comments yet."));
  } else {
    for (const c of prComments) {
      const cBox = el("div", "thread-card");
      const cMeta = el("div", "thread-header");
      cMeta.appendChild(el("span", "", `${c.author} • ${formatRelativeTime(c.createdAt)}`));
      cBox.appendChild(cMeta);
      const cContent = el("div", "thread-comment");
      cContent.appendChild(renderMarkdown(c.body));
      cBox.appendChild(cContent);
      commentsBody.appendChild(cBox);
    }
  }

  const commentForm = el("div", "thread-reply-box");
  const commentInput = document.createElement("input");
  commentInput.type = "text";
  commentInput.className = "thread-reply-input";
  commentInput.placeholder = "Add a comment...";
  const commentBtn = el("button", "btn btn-commit-inline", "Comment");
  commentBtn.type = "button";
  commentBtn.addEventListener("click", async () => {
    const body = commentInput.value.trim();
    if (!body) return;
    commentBtn.disabled = true;
    try {
      await callAppTool("gh_comment_issue", {
        repoPath: state.git.repoRoot,
        issueNumber: pr.number,
        body,
      });
      await loadPullRequestDetail(pr.number);
    } catch (error) {
      state.prs.statusKind = "error";
      state.prs.statusMsg = error instanceof Error ? error.message : String(error);
      renderPullRequests();
    }
  });
  commentForm.appendChild(commentInput);
  commentForm.appendChild(commentBtn);
  commentsBody.appendChild(commentForm);
  commentsCard.appendChild(commentsBody);
  detailEl.appendChild(commentsCard);
}

async function loadWorkflowRuns(preserveSelection = true) {
  if (!state.git.repoRoot) {
    state.actions.loaded = true;
    state.actions.supported = false;
    state.actions.reason = "Select a repository first.";
    renderActions();
    return;
  }
  state.actions.loading = true;
  state.actions.statusMsg = "";
  renderActions();
  try {
    const branchArg =
      state.actions.branchFilter === "branch" && state.git.branch ? state.git.branch : "";
    const data = await callAppTool("gh_list_runs", {
      repoPath: state.git.repoRoot,
      branch: branchArg || undefined,
      page: 1,
      perPage: 20,
    });
    syncFallbackRepoIfNeeded(data);
    state.actions.loaded = true;
    state.actions.page = data?.page || 1;
    state.actions.hasMore = Boolean(data?.hasMore);
    state.actions.supported = Boolean(data?.supported);
    state.actions.reason = data?.reason || "";
    state.actions.fullName = data?.fullName || "";
    state.actions.activeCount = data?.activeCount || 0;
    state.actions.runs = data?.runs || [];

    if (!state.actions.supported) {
      state.actions.selectedRunId = null;
      state.actions.detail = null;
    } else {
      const stillExists =
        preserveSelection &&
        state.actions.selectedRunId &&
        state.actions.runs.some((r) => r.databaseId === state.actions.selectedRunId);
      if (!stillExists) {
        const first = state.actions.runs[0] || null;
        state.actions.selectedRunId = first ? first.databaseId : null;
      }
      if (state.actions.selectedRunId) {
        await loadWorkflowRunDetail(state.actions.selectedRunId);
      } else {
        state.actions.detail = null;
      }
    }
  } catch (error) {
    state.actions.statusKind = "error";
    state.actions.statusMsg = error instanceof Error ? error.message : String(error);
  } finally {
    state.actions.loading = false;
    renderHeader();
    renderActions();
  }
}

async function loadMoreWorkflowRuns() {
  if (
    !state.git.repoRoot ||
    !state.actions.hasMore ||
    state.actions.loadingMore ||
    state.actions.loading
  ) {
    return;
  }
  const listEl = document.getElementById("actions-list");
  const prevScroll = listEl ? listEl.scrollTop : 0;
  state.actions.loadingMore = true;
  renderActions();
  if (listEl) listEl.scrollTop = prevScroll;
  try {
    const nextPage = (state.actions.page || 1) + 1;
    const branchArg =
      state.actions.branchFilter === "branch" && state.git.branch ? state.git.branch : "";
    const data = await callAppTool("gh_list_runs", {
      repoPath: state.git.repoRoot,
      branch: branchArg || undefined,
      page: nextPage,
      perPage: 20,
    });
    const existingIds = new Set(state.actions.runs.map((r) => r.databaseId));
    for (const run of data?.runs || []) {
      if (!existingIds.has(run.databaseId)) {
        state.actions.runs.push(run);
      }
    }
    state.actions.page = data?.page || nextPage;
    state.actions.hasMore = Boolean(data?.hasMore);
  } catch (error) {
    state.actions.statusKind = "error";
    state.actions.statusMsg = error instanceof Error ? error.message : String(error);
  } finally {
    state.actions.loadingMore = false;
    renderHeader();
    renderActions();
    if (listEl) listEl.scrollTop = prevScroll;
  }
}

async function loadWorkflowRunDetail(runId) {
  if (!state.git.repoRoot || !runId) return;
  state.actions.detail = null;
  state.actions.selectedRunId = runId;
  state.actions.detailLoading = true;
  renderActions();
  try {
    const data = await callAppTool("gh_get_run_detail", {
      repoPath: state.git.repoRoot,
      runId,
    });
    if (state.actions.selectedRunId !== runId) return;
    state.actions.detail = data?.run || null;
  } catch (error) {
    if (state.actions.selectedRunId !== runId) return;
    state.actions.statusKind = "error";
    state.actions.statusMsg = error instanceof Error ? error.message : String(error);
  } finally {
    if (state.actions.selectedRunId === runId) {
      state.actions.detailLoading = false;
      renderActions();
    }
  }
}

function renderActions() {
  document.getElementById("btn-runs-all").classList.toggle(
    "active",
    state.actions.branchFilter === "all",
  );
  document.getElementById("btn-runs-branch").classList.toggle(
    "active",
    state.actions.branchFilter === "branch",
  );

  const listEl = document.getElementById("actions-list");
  const detailEl = document.getElementById("actions-detail");
  listEl.textContent = "";
  detailEl.textContent = "";

  if (state.actions.loading && !state.actions.loaded) {
    listEl.appendChild(buildLoadingState("Loading workflow runs..."));
    detailEl.appendChild(buildLoadingState("Loading workflow runs..."));
    return;
  }
  if (!state.actions.supported) {
    const b = el("div", "banner-state");
    b.appendChild(el("strong", "", "GitHub not connected"));
    b.appendChild(document.createTextNode(state.actions.reason || "No GitHub remote found."));
    detailEl.appendChild(b);
    return;
  }
  if (!state.actions.runs.length) {
    listEl.appendChild(el("div", "banner-state", "No workflow runs found."));
    detailEl.appendChild(el("div", "banner-state", "No workflow runs to display."));
    return;
  }

  for (const run of state.actions.runs) {
    const card = el(
      "div",
      `gh-item-card${run.databaseId === state.actions.selectedRunId ? " active" : ""}`,
    );
    const top = el("div", "gh-item-top");
    const info = checkStatusInfo(run.status, run.conclusion);
    top.appendChild(el("span", `pill ${info.cls}`, `${info.icon} ${info.label}`));
    top.appendChild(el("span", "summary-text", formatRelativeTime(run.updatedAt || run.createdAt)));
    card.appendChild(top);
    card.appendChild(el("div", "gh-item-title", run.displayTitle || run.workflowName));
    const meta = el("div", "gh-item-meta");
    meta.appendChild(el("span", "", run.workflowName || run.name || ""));
    if (run.headBranch) meta.appendChild(el("span", "", run.headBranch));
    card.appendChild(meta);
    card.addEventListener("click", () => {
      closeDrawer();
      loadWorkflowRunDetail(run.databaseId);
    });
    listEl.appendChild(card);
  }

  if (state.actions.hasMore || state.actions.loadingMore) {
    const moreWrap = el("div", "load-more-wrap");
    const moreBtn = el(
      "button",
      "btn",
      state.actions.loadingMore ? "Loading more..." : "Load more (20)",
    );
    moreBtn.type = "button";
    moreBtn.disabled = state.actions.loadingMore;
    moreBtn.addEventListener("click", loadMoreWorkflowRuns);
    moreWrap.appendChild(moreBtn);
    listEl.appendChild(moreWrap);
  }

  if (state.actions.statusMsg) {
    detailEl.appendChild(
      el("div", `gh-status-msg ${state.actions.statusKind || "error"}`, state.actions.statusMsg),
    );
  }

  if (state.actions.detailLoading) {
    detailEl.appendChild(buildLoadingState("Loading workflow run..."));
    return;
  }

  const run = state.actions.detail;
  if (!run) return;

  const headCard = el("div", "gh-card");
  const headBar = el("div", "gh-card-header");
  const titleWrap = el("div", "");
  titleWrap.appendChild(el("strong", "", `${run.workflowName}: ${run.displayTitle}`));
  const meta = el("div", "gh-item-meta");
  meta.appendChild(el("span", "", `${run.headBranch || ""} • ${run.event || ""}`));
  titleWrap.appendChild(meta);
  headBar.appendChild(titleWrap);

  const btnGroup = el("div", "merge-bar");
  const isRunning = ["in_progress", "queued", "waiting"].includes(String(run.status || "").toLowerCase());
  const isFailed = ["failure", "cancelled", "timed_out"].includes(String(run.conclusion || "").toLowerCase());

  if (isFailed) {
    const rerunBtn = el("button", "btn", "Re-run failed");
    rerunBtn.type = "button";
    rerunBtn.addEventListener("click", async () => {
      rerunBtn.disabled = true;
      try {
        await callAppTool("gh_rerun_failed", {
          repoPath: state.git.repoRoot,
          runId: run.databaseId,
        });
        state.actions.statusKind = "success";
        state.actions.statusMsg = "Triggered re-run of failed jobs.";
        await loadWorkflowRuns(true);
      } catch (error) {
        state.actions.statusKind = "error";
        state.actions.statusMsg = error instanceof Error ? error.message : String(error);
        renderActions();
      }
    });
    btnGroup.appendChild(rerunBtn);
  }

  if (isRunning) {
    const cancelBtn = el("button", "btn btn-danger", "Cancel");
    cancelBtn.type = "button";
    cancelBtn.addEventListener("click", async () => {
      cancelBtn.disabled = true;
      try {
        await callAppTool("gh_cancel_run", {
          repoPath: state.git.repoRoot,
          runId: run.databaseId,
        });
        state.actions.statusKind = "success";
        state.actions.statusMsg = "Cancellation requested.";
        await loadWorkflowRuns(true);
      } catch (error) {
        state.actions.statusKind = "error";
        state.actions.statusMsg = error instanceof Error ? error.message : String(error);
        renderActions();
      }
    });
    btnGroup.appendChild(cancelBtn);
  }

  const openGhBtn = el("button", "btn", "Open on GitHub");
  openGhBtn.type = "button";
  openGhBtn.addEventListener("click", () => openExternalUrl(run.url));
  btnGroup.appendChild(openGhBtn);

  headBar.appendChild(btnGroup);
  headCard.appendChild(headBar);
  detailEl.appendChild(headCard);

  const jobs = run.jobs || [];
  if (!jobs.length) {
    detailEl.appendChild(el("div", "banner-state", "No jobs found for this run."));
    return;
  }

  for (const job of jobs) {
    const jCard = el("div", "gh-card");
    const jHead = el("div", "gh-card-header");
    const jInfo = checkStatusInfo(job.status, job.conclusion);
    const left = el("div", "");
    left.appendChild(el("span", `pill ${jInfo.cls}`, `${jInfo.icon} ${jInfo.label}`));
    left.appendChild(document.createTextNode(`  ${job.name}`));
    jHead.appendChild(left);

    const jobActions = el("div", "merge-bar");
    if (String(job.conclusion || "").toLowerCase() === "failure") {
      const logKey = `${run.databaseId}:${job.databaseId}`;
      const logBtn = el(
        "button",
        "btn",
        state.actions.jobLogs[logKey] ? "Hide failed logs" : "View failed logs",
      );
      logBtn.type = "button";
      logBtn.addEventListener("click", async () => {
        if (state.actions.jobLogs[logKey]) {
          delete state.actions.jobLogs[logKey];
          renderActions();
          return;
        }
        logBtn.disabled = true;
        try {
          const logRes = await callAppTool("gh_get_run_failed_logs", {
            repoPath: state.git.repoRoot,
            runId: run.databaseId,
            jobId: job.databaseId,
          });
          setCachedJobLog(logKey, logRes?.logs || "No failed logs.");
          renderActions();
        } catch (error) {
          state.actions.statusKind = "error";
          state.actions.statusMsg = error instanceof Error ? error.message : String(error);
          renderActions();
        }
      });
      jobActions.appendChild(logBtn);
    }
    if (job.url) {
      const openJobBtn = el("button", "btn", "Job on GitHub");
      openJobBtn.type = "button";
      openJobBtn.addEventListener("click", () => openExternalUrl(job.url));
      jobActions.appendChild(openJobBtn);
    }
    jHead.appendChild(jobActions);
    jCard.appendChild(jHead);

    const jBody = el("div", "gh-card-body");
    const steps = job.steps || [];
    for (const step of steps) {
      const sRow = el("div", "step-row");
      const sInfo = checkStatusInfo(step.status, step.conclusion);
      const sLeft = el("span", "");
      sLeft.appendChild(el("span", `pill ${sInfo.cls}`, sInfo.icon));
      sLeft.appendChild(document.createTextNode(`  ${step.name}`));
      sRow.appendChild(sLeft);
      jBody.appendChild(sRow);
    }

    const logKey = `${run.databaseId}:${job.databaseId}`;
    if (state.actions.jobLogs[logKey]) {
      jBody.appendChild(el("pre", "log-pre", state.actions.jobLogs[logKey]));
    }

    jCard.appendChild(jBody);
    detailEl.appendChild(jCard);
  }
}

async function loadIssues(preserveSelection = true) {
  if (!state.git.repoRoot) {
    state.issues.loaded = true;
    state.issues.supported = false;
    state.issues.reason = "Select a repository first.";
    renderIssues();
    return;
  }
  state.issues.loading = true;
  state.issues.statusMsg = "";
  renderIssues();
  try {
    const data = await callAppTool("gh_list_issues", {
      repoPath: state.git.repoRoot,
      stateFilter: state.issues.stateFilter,
      page: 1,
      perPage: 15,
    });
    syncFallbackRepoIfNeeded(data);
    state.issues.loaded = true;
    state.issues.page = data?.page || 1;
    state.issues.hasMore = Boolean(data?.hasMore);
    state.issues.supported = Boolean(data?.supported);
    state.issues.reason = data?.reason || "";
    state.issues.fullName = data?.fullName || "";
    state.issues.openCount = data?.openCount || 0;
    state.issues.items = data?.issues || [];

    if (!state.issues.supported) {
      state.issues.selectedNumber = null;
      state.issues.detail = null;
    } else {
      const stillExists =
        preserveSelection &&
        state.issues.selectedNumber &&
        state.issues.items.some((i) => i.number === state.issues.selectedNumber);
      if (!stillExists) {
        const first = state.issues.items[0] || null;
        state.issues.selectedNumber = first ? first.number : null;
      }
      if (state.issues.selectedNumber) {
        await loadIssueDetail(state.issues.selectedNumber);
      } else {
        state.issues.detail = null;
      }
    }
  } catch (error) {
    state.issues.statusKind = "error";
    state.issues.statusMsg = error instanceof Error ? error.message : String(error);
  } finally {
    state.issues.loading = false;
    renderHeader();
    renderIssues();
  }
}

async function loadMoreIssues() {
  if (
    !state.git.repoRoot ||
    !state.issues.hasMore ||
    state.issues.loadingMore ||
    state.issues.loading
  ) {
    return;
  }
  const listEl = document.getElementById("issues-list");
  const prevScroll = listEl ? listEl.scrollTop : 0;
  state.issues.loadingMore = true;
  renderIssues();
  if (listEl) listEl.scrollTop = prevScroll;
  try {
    const nextPage = (state.issues.page || 1) + 1;
    const data = await callAppTool("gh_list_issues", {
      repoPath: state.git.repoRoot,
      stateFilter: state.issues.stateFilter,
      page: nextPage,
      perPage: 15,
    });
    const existingNums = new Set(state.issues.items.map((i) => i.number));
    for (const item of data?.issues || []) {
      if (!existingNums.has(item.number)) {
        state.issues.items.push(item);
      }
    }
    state.issues.page = data?.page || nextPage;
    state.issues.hasMore = Boolean(data?.hasMore);
  } catch (error) {
    state.issues.statusKind = "error";
    state.issues.statusMsg = error instanceof Error ? error.message : String(error);
  } finally {
    state.issues.loadingMore = false;
    renderHeader();
    renderIssues();
    if (listEl) listEl.scrollTop = prevScroll;
  }
}

async function loadIssueDetail(issueNumber) {
  if (!state.git.repoRoot || !issueNumber) return;
  state.issues.detail = null;
  state.issues.selectedNumber = issueNumber;
  state.issues.detailLoading = true;
  renderIssues();
  try {
    const data = await callAppTool("gh_get_issue_detail", {
      repoPath: state.git.repoRoot,
      issueNumber,
    });
    if (state.issues.selectedNumber !== issueNumber) return;
    state.issues.detail = data?.issue || null;
  } catch (error) {
    if (state.issues.selectedNumber !== issueNumber) return;
    state.issues.statusKind = "error";
    state.issues.statusMsg = error instanceof Error ? error.message : String(error);
  } finally {
    if (state.issues.selectedNumber === issueNumber) {
      state.issues.detailLoading = false;
      renderIssues();
    }
  }
}

function createIssueLabel(lbl) {
  const chip = el("span", "issue-label", lbl?.name || "");
  const hex = String(lbl?.color || "").trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(hex)) {
    const r = Number.parseInt(hex.slice(0, 2), 16);
    const g = Number.parseInt(hex.slice(2, 4), 16);
    const b = Number.parseInt(hex.slice(4, 6), 16);
    if (state.theme === "dark") {
      const tr = Math.round(r + (255 - r) * 0.42);
      const tg = Math.round(g + (255 - g) * 0.42);
      const tb = Math.round(b + (255 - b) * 0.42);
      chip.style.backgroundColor = `rgba(${r}, ${g}, ${b}, 0.18)`;
      chip.style.borderColor = `rgba(${r}, ${g}, ${b}, 0.45)`;
      chip.style.color = `rgb(${tr}, ${tg}, ${tb})`;
    } else {
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      chip.style.backgroundColor = `#${hex}`;
      chip.style.borderColor = "rgba(0, 0, 0, 0.08)";
      chip.style.color = lum > 0.62 ? "#1f2328" : "#ffffff";
    }
  }
  return chip;
}

function renderIssues() {
  document.getElementById("btn-issues-open").classList.toggle(
    "active",
    state.issues.stateFilter === "open",
  );
  document.getElementById("btn-issues-closed").classList.toggle(
    "active",
    state.issues.stateFilter === "closed",
  );
  document.getElementById("btn-issues-all").classList.toggle(
    "active",
    state.issues.stateFilter === "all",
  );

  const listEl = document.getElementById("issues-list");
  const detailEl = document.getElementById("issues-detail");
  listEl.textContent = "";
  detailEl.textContent = "";

  if (state.issues.loading && !state.issues.loaded) {
    listEl.appendChild(buildLoadingState("Loading issues..."));
    detailEl.appendChild(buildLoadingState("Loading issues..."));
    return;
  }
  if (!state.issues.supported) {
    const b = el("div", "banner-state");
    b.appendChild(el("strong", "", "GitHub not connected"));
    b.appendChild(document.createTextNode(state.issues.reason || "No GitHub remote found."));
    detailEl.appendChild(b);
    return;
  }
  if (!state.issues.items.length) {
    listEl.appendChild(el("div", "banner-state", "No matching issues."));
    detailEl.appendChild(el("div", "banner-state", "No issues to display."));
    return;
  }

  for (const item of state.issues.items) {
    const card = el(
      "div",
      `gh-item-card${item.number === state.issues.selectedNumber ? " active" : ""}`,
    );
    const top = el("div", "gh-item-top");
    top.appendChild(el("span", "", `#${item.number}`));
    top.appendChild(
      el(
        "span",
        `pill ${item.state === "OPEN" ? "pill-open" : "pill-closed"}`,
        item.state === "OPEN" ? "Open" : "Closed",
      ),
    );
    card.appendChild(top);
    card.appendChild(el("div", "gh-item-title", item.title));
    const meta = el("div", "gh-item-meta");
    for (const lbl of item.labels || []) {
      meta.appendChild(createIssueLabel(lbl));
    }
    if (item.commentsCount > 0) {
      meta.appendChild(el("span", "", `${item.commentsCount} comments`));
    }
    if (item.updatedAt) {
      meta.appendChild(el("span", "", formatRelativeTime(item.updatedAt)));
    }
    card.appendChild(meta);
    card.addEventListener("click", () => {
      closeDrawer();
      loadIssueDetail(item.number);
    });
    listEl.appendChild(card);
  }

  if (state.issues.hasMore || state.issues.loadingMore) {
    const moreWrap = el("div", "load-more-wrap");
    const moreBtn = el(
      "button",
      "btn",
      state.issues.loadingMore ? "Loading more..." : "Load more (15)",
    );
    moreBtn.type = "button";
    moreBtn.disabled = state.issues.loadingMore;
    moreBtn.addEventListener("click", loadMoreIssues);
    moreWrap.appendChild(moreBtn);
    listEl.appendChild(moreWrap);
  }

  if (state.issues.statusMsg) {
    detailEl.appendChild(
      el("div", `gh-status-msg ${state.issues.statusKind || "error"}`, state.issues.statusMsg),
    );
  }

  if (state.issues.detailLoading) {
    detailEl.appendChild(buildLoadingState(`Loading issue #${state.issues.selectedNumber}...`));
    return;
  }

  const issue = state.issues.detail;
  if (!issue) return;

  const headCard = el("div", "gh-card");
  const headBar = el("div", "gh-card-header");
  const titleWrap = el("div", "");
  titleWrap.appendChild(el("strong", "", `#${issue.number} ${issue.title}`));
  const subMeta = el("div", "gh-item-meta");
  subMeta.appendChild(
    el(
      "span",
      `pill ${issue.state === "OPEN" ? "pill-open" : "pill-closed"}`,
      issue.state === "OPEN" ? "Open" : "Closed",
    ),
  );
  subMeta.appendChild(el("span", "", `${issue.author} • ${formatRelativeTime(issue.createdAt)}`));
  for (const lbl of issue.labels || []) {
    subMeta.appendChild(createIssueLabel(lbl));
  }
  titleWrap.appendChild(subMeta);
  headBar.appendChild(titleWrap);

  const actionBtns = el("div", "merge-bar");
  const targetState = issue.state === "OPEN" ? "closed" : "open";
  const toggleStateBtn = el(
    "button",
    `btn ${issue.state === "OPEN" ? "btn-danger" : ""}`,
    issue.state === "OPEN" ? "Close issue" : "Reopen issue",
  );
  toggleStateBtn.type = "button";
  toggleStateBtn.addEventListener("click", () => {
    openConfirmModal({
      title: `${issue.state === "OPEN" ? "Close" : "Reopen"} issue #${issue.number}?`,
      body: issue.title,
      confirmLabel: issue.state === "OPEN" ? "Close issue" : "Reopen issue",
      confirmDanger: issue.state === "OPEN",
      onConfirm: async () => {
        try {
          await callAppTool("gh_set_issue_state", {
            repoPath: state.git.repoRoot,
            issueNumber: issue.number,
            state: targetState,
          });
          state.issues.statusKind = "success";
          state.issues.statusMsg = `Issue #${issue.number} ${targetState}.`;
          await loadIssues(true);
        } catch (error) {
          state.issues.statusKind = "error";
          state.issues.statusMsg = error instanceof Error ? error.message : String(error);
          renderIssues();
        }
      },
    });
  });
  actionBtns.appendChild(toggleStateBtn);

  const openGhBtn = el("button", "btn", "Open on GitHub");
  openGhBtn.type = "button";
  openGhBtn.addEventListener("click", () => openExternalUrl(issue.url));
  actionBtns.appendChild(openGhBtn);
  headBar.appendChild(actionBtns);
  headCard.appendChild(headBar);

  const bodyBox = el("div", "gh-card-body");
  if (issue.body && issue.body.trim()) {
    bodyBox.appendChild(renderMarkdown(issue.body.trim()));
  } else {
    bodyBox.appendChild(el("span", "summary-text", "No description provided."));
  }
  headCard.appendChild(bodyBox);
  detailEl.appendChild(headCard);

  const commentsCard = el("div", "gh-card");
  const commentsHeader = el("div", "gh-card-header");
  commentsHeader.appendChild(el("strong", "", `Comments (${issue.comments.length})`));
  commentsCard.appendChild(commentsHeader);
  const commentsBody = el("div", "gh-card-body");

  if (!issue.comments.length) {
    commentsBody.appendChild(el("span", "summary-text", "No comments yet."));
  } else {
    for (const c of issue.comments) {
      const cBox = el("div", "thread-card");
      const cMeta = el("div", "thread-header");
      cMeta.appendChild(el("span", "", `${c.author} • ${formatRelativeTime(c.createdAt)}`));
      cBox.appendChild(cMeta);
      const cContent = el("div", "thread-comment");
      cContent.appendChild(renderMarkdown(c.body));
      cBox.appendChild(cContent);
      commentsBody.appendChild(cBox);
    }
  }

  const commentForm = el("div", "thread-reply-box");
  const commentInput = document.createElement("input");
  commentInput.type = "text";
  commentInput.className = "thread-reply-input";
  commentInput.placeholder = "Add a comment...";
  const commentBtn = el("button", "btn btn-commit-inline", "Comment");
  commentBtn.type = "button";
  commentBtn.addEventListener("click", async () => {
    const body = commentInput.value.trim();
    if (!body) return;
    commentBtn.disabled = true;
    try {
      await callAppTool("gh_comment_issue", {
        repoPath: state.git.repoRoot,
        issueNumber: issue.number,
        body,
      });
      await loadIssueDetail(issue.number);
    } catch (error) {
      state.issues.statusKind = "error";
      state.issues.statusMsg = error instanceof Error ? error.message : String(error);
      renderIssues();
    }
  });
  commentForm.appendChild(commentInput);
  commentForm.appendChild(commentBtn);
  commentsBody.appendChild(commentForm);
  commentsCard.appendChild(commentsBody);
  detailEl.appendChild(commentsCard);
}

async function switchTab(tab) {
  state.activeTab = tab;
  closeDrawer();
  renderHeader();
  if (tab === "prs") {
    if (!state.prs.loaded) {
      await loadPullRequests(true);
    } else {
      renderPullRequests();
    }
  } else if (tab === "actions") {
    if (!state.actions.loaded) {
      await loadWorkflowRuns(true);
    } else {
      renderActions();
    }
  } else if (tab === "issues") {
    if (!state.issues.loaded) {
      await loadIssues(true);
    } else {
      renderIssues();
    }
  }
}

function bindEvents() {
  document.getElementById("tab-changes").addEventListener("click", () => switchTab("changes"));
  document.getElementById("tab-prs").addEventListener("click", () => switchTab("prs"));
  document.getElementById("tab-actions").addEventListener("click", () => switchTab("actions"));
  document.getElementById("tab-issues").addEventListener("click", () => switchTab("issues"));

  document.getElementById("btn-prs-refresh").addEventListener("click", () => loadPullRequests(true));
  document.getElementById("btn-actions-refresh").addEventListener("click", () => loadWorkflowRuns(true));
  document.getElementById("btn-issues-refresh").addEventListener("click", () => loadIssues(true));

  document.getElementById("btn-issues-open").addEventListener("click", () => {
    state.issues.stateFilter = "open";
    loadIssues(false);
  });
  document.getElementById("btn-issues-closed").addEventListener("click", () => {
    state.issues.stateFilter = "closed";
    loadIssues(false);
  });
  document.getElementById("btn-issues-all").addEventListener("click", () => {
    state.issues.stateFilter = "all";
    loadIssues(false);
  });

  document.getElementById("prs-list").addEventListener("scroll", (ev) => {
    const elNode = ev.currentTarget;
    if (elNode.scrollTop + elNode.clientHeight >= elNode.scrollHeight - 60) {
      loadMorePullRequests();
    }
  });
  document.getElementById("actions-list").addEventListener("scroll", (ev) => {
    const elNode = ev.currentTarget;
    if (elNode.scrollTop + elNode.clientHeight >= elNode.scrollHeight - 60) {
      loadMoreWorkflowRuns();
    }
  });
  document.getElementById("issues-list").addEventListener("scroll", (ev) => {
    const elNode = ev.currentTarget;
    if (elNode.scrollTop + elNode.clientHeight >= elNode.scrollHeight - 60) {
      loadMoreIssues();
    }
  });

  document.getElementById("btn-runs-all").addEventListener("click", () => {
    state.actions.branchFilter = "all";
    loadWorkflowRuns(false);
  });
  document.getElementById("btn-runs-branch").addEventListener("click", () => {
    state.actions.branchFilter = "branch";
    loadWorkflowRuns(false);
  });

  function openOpenRepoModal() {
    const input = document.getElementById("open-repo-input");
    const err = document.getElementById("open-repo-error");
    input.value = state.git.repoRoot || "";
    err.textContent = "";
    err.classList.remove("visible");
    document.getElementById("open-repo-modal").classList.add("open");
    input.focus();
    input.select();
  }

  function closeOpenRepoModal() {
    document.getElementById("open-repo-modal").classList.remove("open");
  }

  async function switchRepository(val, sourceSelect) {
    if (!val) return;
    if (val === "__open_other__") {
      if (sourceSelect && state.git.repoRoot) {
        sourceSelect.value = state.git.repoRoot;
      }
      openOpenRepoModal();
      return;
    }
    state.lastCommit = null;
    state.activeId = "";
    state.scopeMode = "all";
    setBanner("", "");
    await refreshGitState(val);
    if (state.activeTab === "prs") {
      await loadPullRequests(false);
    } else if (state.activeTab === "actions") {
      await loadWorkflowRuns(false);
    } else if (state.activeTab === "issues") {
      await loadIssues(false);
    }
  }

  document.getElementById("repo-select").addEventListener("change", (ev) => {
    switchRepository(ev.target.value, ev.currentTarget);
  });
  document.getElementById("top-repo-select").addEventListener("change", (ev) => {
    switchRepository(ev.target.value, ev.currentTarget);
  });

  async function submitOpenRepoModal() {
    const input = document.getElementById("open-repo-input");
    const err = document.getElementById("open-repo-error");
    const okBtn = document.getElementById("btn-open-repo-ok");
    const repoPath = input.value.trim();
    if (!repoPath) {
      err.textContent = "Please enter a repository folder path.";
      err.classList.add("visible");
      return;
    }
    okBtn.disabled = true;
    err.classList.remove("visible");
    try {
      const next = await callAppTool("git_load_state", { repoPath });
      if (!next || !next.repoRoot || next.fallbackFrom) {
        throw new Error(`Not a valid git repository: ${repoPath}`);
      }
      closeOpenRepoModal();
      state.lastCommit = null;
      state.activeId = "";
      state.scopeMode = "all";
      applyNewGitState(next);
      if (state.activeTab === "prs") {
        await loadPullRequests(false);
      } else if (state.activeTab === "actions") {
        await loadWorkflowRuns(false);
      } else if (state.activeTab === "issues") {
        await loadIssues(false);
      }
    } catch (error) {
      err.textContent = error instanceof Error ? error.message : String(error);
      err.classList.add("visible");
    } finally {
      okBtn.disabled = false;
    }
  }

  document.getElementById("btn-open-repo-cancel").addEventListener("click", closeOpenRepoModal);
  document.getElementById("btn-open-repo-ok").addEventListener("click", submitOpenRepoModal);
  document.getElementById("open-repo-input").addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") {
      ev.preventDefault();
      submitOpenRepoModal();
    }
  });

  document.getElementById("btn-refresh").addEventListener("click", async () => {
    setBanner("", "");
    await refreshGitState();
  });

  document.getElementById("m-refresh").addEventListener("click", async () => {
    setBanner("", "");
    if (state.activeTab === "prs") {
      await loadPullRequests(true);
    } else if (state.activeTab === "actions") {
      await loadWorkflowRuns(true);
    } else if (state.activeTab === "issues") {
      await loadIssues(true);
    } else {
      await refreshGitState();
    }
  });

  document.getElementById("commit-message").addEventListener("input", () => {
    updateCommitControls();
  });

  document.getElementById("btn-commit").addEventListener("click", async () => {
    const input = document.getElementById("commit-message");
    const message = input.value.trim();
    if (!message || !state.git.repoRoot) return;
    setBanner("", "");
    const res = await callGitTool("git_commit", {
      repoPath: state.git.repoRoot,
      message,
    });
    if (res && res.commit && res.state) {
      state.lastCommit = res.commit;
      input.value = "";
      setBanner("success", `Committed ${res.commit.shortHash}: ${res.commit.summary}`, 5000);
      applyNewGitState(res.state);
    }
  });

  document.getElementById("btn-qa-reload").addEventListener("click", async (ev) => {
    const btn = ev.currentTarget;
    btn.disabled = true;
    btn.textContent = "↻ Reloading...";
    try {
      state.expandedHunks = {};
      state.collapsedCards = {};
      clearImageCache();
      state.lastCommit = null;
      state.prs.loaded = false;
      state.prs.detail = null;
      state.actions.loaded = false;
      state.actions.detail = null;
      state.actions.jobLogs = {};
      state.issues.loaded = false;
      state.issues.detail = null;
      setBanner("", "");
      await refreshGitState();
      if (state.activeTab === "prs") {
        await loadPullRequests(true);
      } else if (state.activeTab === "actions") {
        await loadWorkflowRuns(true);
      } else if (state.activeTab === "issues") {
        await loadIssues(true);
      }
    } finally {
      btn.textContent = "↻ Reload";
      btn.disabled = false;
    }
  });

  document.getElementById("btn-send-continue").addEventListener("click", async () => {
    if (!state.lastCommit) return;
    await sendCommitFollowUp(
      `Committed changes (${state.lastCommit.shortHash}: ${state.lastCommit.summary}). Please continue.`,
    );
  });

  document.getElementById("filter-input").addEventListener("input", (ev) => {
    state.filter = ev.target.value || "";
    renderSidebar();
    renderEditor();
  });

  document.getElementById("btn-view-mode").addEventListener("click", () => {
    state.treeMode = !state.treeMode;
    render();
  });

  document.getElementById("btn-unified").addEventListener("click", () => {
    state.viewMode = "unified";
    render();
  });
  document.getElementById("btn-split").addEventListener("click", () => {
    state.viewMode = "split";
    render();
  });
  document.getElementById("btn-all").addEventListener("click", () => {
    state.scopeMode = "all";
    state.activeId = "";
    render();
  });
  document.getElementById("btn-single").addEventListener("click", () => {
    state.scopeMode = "single";
    if (!state.activeId) {
      const visible = filteredFiles(allFiles());
      if (visible.length) state.activeId = visible[0].id;
    }
    render();
  });

  const toggleWrap = () => {
    state.wrap = !state.wrap;
    render();
  };
  document.getElementById("btn-wrap").addEventListener("click", toggleWrap);
  document.getElementById("m-wrap").addEventListener("click", toggleWrap);

  document.getElementById("btn-theme").addEventListener("click", () => {
    state.themePinned = true;
    applyTheme(state.theme === "dark" ? "light" : "dark");
    renderHeader();
    if (state.activeTab === "issues") renderIssues();
  });

  document.getElementById("btn-sidebar-toggle").addEventListener("click", () => {
    if (window.innerWidth < 900) {
      const target = getActiveDrawerElement();
      if (target && target.classList.contains("open")) {
        closeDrawer();
      } else {
        openDrawer();
      }
      return;
    }
    state.sidebarHidden = !state.sidebarHidden;
    renderHeader();
  });

  document.getElementById("m-files").addEventListener("click", openDrawer);
  document.getElementById("drawer-backdrop").addEventListener("click", closeDrawer);

  document.getElementById("btn-confirm-cancel").addEventListener("click", closeConfirmModal);
  document.getElementById("btn-confirm-ok").addEventListener("click", async () => {
    const modal = state.confirmModal;
    closeConfirmModal();
    if (modal && typeof modal.onConfirm === "function") {
      await modal.onConfirm();
    }
  });

  document.getElementById("btn-lightbox-close").addEventListener("click", closeImageLightbox);
  document.getElementById("btn-lightbox-gh").addEventListener("click", () => {
    if (state.lightboxUrl) openExternalUrl(state.lightboxUrl);
  });
  document.getElementById("image-lightbox").addEventListener("click", (ev) => {
    if (ev.target === ev.currentTarget) closeImageLightbox();
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") closeImageLightbox();
  });
}

app.ontoolinput = () => {
  setBanner("", "");
};

app.ontoolresult = async (result) => {
  state.initialResultReceived = true;
  const sc = result?.structuredContent;
  if (sc && typeof sc.commitMessage === "string" && sc.commitMessage.trim()) {
    document.getElementById("commit-message").value = sc.commitMessage;
  }
  state.lastCommit = null;
  await refreshGitState(sc?.repoRoot || undefined);
};

app.onhostcontextchanged = (ctx) => {
  applyHostContext(ctx);
  renderHeader();
  if (state.activeTab === "issues") renderIssues();
};

async function start() {
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)")?.matches;
  applyTheme(prefersDark ? "dark" : "light");
  bindEvents();
  render();

  await app.connect();
  applyHostContext(app.getHostContext());
  renderHeader();

  setTimeout(() => {
    if (!state.initialResultReceived && !state.git.repoRoot) {
      refreshGitState();
    }
  }, 250);

  setInterval(silentRefresh, 1000);
  setInterval(pruneImageCache, 5 * 60 * 1000);
  window.addEventListener("focus", silentRefresh);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      silentRefresh();
    }
  });
}

start();
