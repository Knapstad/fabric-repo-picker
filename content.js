// content.js – adds a repository list below the "Repository URL" field in Fabric.
(() => {
  if (window.__frpLoaded) return;
  window.__frpLoaded = true;

  const PANEL_ID = "frp-panel";
  let panel = null;
  let activeInput = null;
  let repos = null;        // null = not loaded
  let filterTerm = "";
  let status = "";        // error message
  let loading = false;
  let matches = [];       // what is shown right now
  let selectedIndex = 0;
  let suppressInput = false;

  const escapeHtml = s =>
    String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const isOpen = () => !!panel && panel.style.display !== "none";

  // Finds the "Repository URL" field: via placeholder/aria-label, or via a label in the same block.
  function isRepoField(el) {
    if (!(el instanceof HTMLInputElement) || el.type === "hidden") return false;
    if (/repository url/i.test(el.placeholder || "") || /repository url/i.test(el.getAttribute("aria-label") || "")) {
      return true;
    }
    let node = el.parentElement;
    for (let depth = 0; depth < 4 && node; depth++, node = node.parentElement) {
      const text = node.textContent.trim();
      if (/^Repository URL/i.test(text) && text.length < 400) {
        return node.querySelector("input:not([type=hidden])") === el;
      }
    }
    return false;
  }

  function ensurePanel() {
    if (panel) return;
    panel = document.createElement("div");
    panel.id = PANEL_ID;
    panel.style.display = "none";
    panel.innerHTML = `
      <div class="frp-head">
        <span class="frp-title">GitHub repositories</span>
        <button type="button" class="frp-refresh" title="Reload the list">Refresh</button>
      </div>
      <div class="frp-body"></div>
      <div class="frp-foot"></div>`;

    // Keep focus in the URL field when clicking in the panel.
    panel.addEventListener("mousedown", e => e.preventDefault());
    panel.querySelector(".frp-refresh").addEventListener("click", () => load(true));
    panel.querySelector(".frp-body").addEventListener("click", e => {
      const item = e.target.closest(".frp-item");
      if (item) choose(matches[Number(item.dataset.i)]);
    });

    document.body.appendChild(panel);
    window.addEventListener("scroll", position, true);
    window.addEventListener("resize", position);
  }

  function position() {
    if (!isOpen() || !activeInput) return;
    if (!activeInput.isConnected) return hide();
    const r = activeInput.getBoundingClientRect();
    panel.style.top = `${r.bottom + 4}px`;
    panel.style.left = `${r.left}px`;
    panel.style.width = `${Math.max(r.width, 320)}px`;
  }

  function hide() {
    if (panel) panel.style.display = "none";
  }

  function currentTerm() {
    if (!activeInput) return "";
    return activeInput.value.trim().replace(/\/+$/, "").split("/").pop().toLowerCase();
  }

  function render() {
    if (!panel) return;
    const body = panel.querySelector(".frp-body");
    const foot = panel.querySelector(".frp-foot");

    if (loading || repos === null) {
      body.innerHTML = `<div class="frp-msg">Loading repositories…</div>`;
      foot.textContent = "";
      return;
    }
    if (status) {
      body.innerHTML = `<div class="frp-msg frp-error">${escapeHtml(status)}</div>`;
      foot.textContent = "";
      return;
    }

    const term = currentTerm();
    matches = repos.filter(r => r.name.toLowerCase().includes(term));
    if (selectedIndex >= matches.length) selectedIndex = 0;

    body.innerHTML = matches.length
      ? matches.map((r, i) => `
          <div class="frp-item${i === selectedIndex ? " frp-sel" : ""}" data-i="${i}" title="${escapeHtml(r.url)}">
            <span class="frp-name">${escapeHtml(r.name)}</span>
            ${r.private ? '<span class="frp-tag">private</span>' : ""}
            ${r.archived ? '<span class="frp-tag">archived</span>' : ""}
          </div>`).join("")
      : `<div class="frp-msg">No matches${term ? ` for "${escapeHtml(term)}"` : ""}.</div>`;

    foot.textContent = filterTerm
      ? `${matches.length} of ${repos.length} repositories with "${filterTerm}" in the name`
      : `${matches.length} of ${repos.length} repositories`;
  }

  function load(force) {
    if (loading) return;
    loading = true;
    repos = null;
    status = "";
    render();

    try {
      chrome.runtime.sendMessage({ type: "getRepos", force: !!force }, res => {
        loading = false;
        if (chrome.runtime.lastError) {
          status = `Could not fetch repositories: ${chrome.runtime.lastError.message}`;
          repos = [];
        } else if (!res || res.error) {
          status = res?.error || "Unknown error.";
          repos = [];
        } else {
          filterTerm = res.filter;
          repos = res.repos;
        }
        selectedIndex = 0;
        render();
      });
    } catch (err) {
      // Typically happens after the extension is updated without reloading the page.
      loading = false;
      status = "Reload the page – the extension was updated.";
      repos = [];
      render();
    }
  }

  function show(input) {
    activeInput = input;
    ensurePanel();
    panel.style.display = "flex";
    selectedIndex = 0;
    position();
    if (!loading && (repos === null || status)) load(false);
    else render();
  }

  // Sets the value so React-based fields (like Fabric) register the change.
  function setInputValue(el, value) {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    setter.call(el, value);
    suppressInput = true;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    suppressInput = false;
  }

  function choose(repo) {
    if (!repo || !activeInput) return;
    setInputValue(activeInput, repo.url);
    hide();
  }

  document.addEventListener("focusin", e => {
    if (isRepoField(e.target)) show(e.target);
  }, true);

  document.addEventListener("click", e => {
    if (isRepoField(e.target)) show(e.target);
  }, true);

  document.addEventListener("input", e => {
    if (suppressInput) return;
    if (e.target === activeInput) show(activeInput);
  }, true);

  document.addEventListener("mousedown", e => {
    if (isOpen() && panel && !panel.contains(e.target) && e.target !== activeInput) hide();
  }, true);

  document.addEventListener("focusout", e => {
    if (e.target !== activeInput) return;
    setTimeout(() => {
      const active = document.activeElement;
      if (active !== activeInput && !(panel && panel.contains(active))) hide();
    }, 150);
  }, true);

  document.addEventListener("keydown", e => {
    if (!isOpen() || e.target !== activeInput) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!matches.length) return;
      e.preventDefault();
      selectedIndex = (selectedIndex + (e.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length;
      render();
      panel.querySelector(".frp-sel")?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && matches.length) {
      e.preventDefault();
      e.stopPropagation();
      choose(matches[selectedIndex]);
    } else if (e.key === "Escape") {
      hide();
    }
  }, true);
})();
