"use strict";
const papers = JSON.parse(document.getElementById("paper-data").textContent);
const engineering = JSON.parse(document.getElementById("engineering-data").textContent);
const layers = JSON.parse(document.getElementById("layer-data").textContent);
function legacyRoute() {
  const match = location.hash.match(/^#paper\/([A-Za-z0-9_-]+)(?:\/read)?$/);
  if (match) {
    const paper = papers.find((p) => p.id === match[1]);
    if (paper) location.replace("/research/" + paper.slug);
  } else if (location.hash === "#about") location.replace("/research/about");
}
legacyRoute();
window.addEventListener("hashchange", legacyRoute);
const search = document.getElementById("search");
if (search) {
  const validLayers = new Set(layers.map((layer) => layer.id));
  let selectedLayer = "all";
  const reset = document.getElementById("reset-filters");
  const all = document.getElementById("all-layers");
  const featured = document.getElementById("featured-papers");
  const controls = [...document.querySelectorAll("[data-layer]")];
  document.querySelectorAll("[data-enhanced]").forEach((el) => { el.hidden = false; });

  function fromUrl() {
    const params = new URLSearchParams(location.search);
    selectedLayer = validLayers.has(params.get("layer")) ? params.get("layer") : "all";
    search.value = params.get("q") || "";
  }
  function matches(item, query) {
    const names = (item.layers || []).map((id) => layers.find((layer) => layer.id === id)?.name || id);
    return (selectedLayer === "all" || item.layers.includes(selectedLayer)) &&
      [item.title, item.displayTitle, item.description, item.question, item.abstract, item.domain, ...(item.authors || []), ...names].filter(Boolean).join(" ").toLowerCase().includes(query);
  }
  function update(writeUrl = true) {
    const query = search.value.trim().toLowerCase();
    let paperCount = 0, engineeringCount = 0;
    for (const paper of papers) {
      const visible = matches(paper, query);
      const node = document.querySelector(`[data-paper="${paper.id}"]`);
      if (node) node.hidden = !visible;
      if (visible) paperCount++;
    }
    for (const article of engineering) {
      const visible = matches(article, query);
      const node = document.querySelector(`[data-engineering="${article.slug}"]`);
      if (node) node.hidden = !visible;
      if (visible) engineeringCount++;
    }
    const filtered = selectedLayer !== "all" || query !== "";
    const name = layers.find((layer) => layer.id === selectedLayer);
    const prefix = name ? `${name.id} · ${name.name}: ` : "";
    document.getElementById("result-count").textContent = filtered
      ? `${prefix}${paperCount} of ${papers.length} papers · ${engineeringCount} of ${engineering.length} engineering articles`
      : `${papers.length} flagship papers · ${engineering.length} engineering articles`;
    reset.hidden = !filtered;
    featured.hidden = filtered;
    document.getElementById("papers-empty").hidden = paperCount > 0;
    document.getElementById("engineering-empty").hidden = engineeringCount > 0;
    all.setAttribute("aria-pressed", String(selectedLayer === "all"));
    for (const button of controls) {
      const active = button.dataset.layer === selectedLayer;
      button.setAttribute("aria-pressed", String(active));
      button.closest("li").classList.toggle("active", active);
    }
    if (writeUrl) {
      const params = new URLSearchParams();
      if (selectedLayer !== "all") params.set("layer", selectedLayer);
      if (search.value.trim()) params.set("q", search.value.trim());
      history.replaceState(null, "", location.pathname + (params.size ? "?" + params.toString() : "") + location.hash);
    }
  }
  function showResults() {
    document.getElementById("collection-title").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }
  for (const button of controls) button.addEventListener("click", () => { selectedLayer = button.dataset.layer; update(); showResults(); });
  function clear() { selectedLayer = "all"; search.value = ""; update(); showResults(); }
  all.addEventListener("click", clear);
  reset.addEventListener("click", clear);
  search.addEventListener("input", () => update());
  window.addEventListener("popstate", () => { fromUrl(); update(false); });
  fromUrl(); update(false);
}

// Glass cards rise in as they scroll into view. Only content below the fold is
// hidden first, so nothing on screen flickers and nothing stays hidden without JS.
(() => {
  const items = [...document.querySelectorAll(".reveal")];
  if (!items.length || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach((entry, i) => {
      const el = entry.target;
      observer.unobserve(el);
      el.style.transitionDelay = `${Math.min(i, 6) * 70}ms`;
      el.classList.remove("reveal-pending");
      setTimeout(() => { el.style.transitionDelay = ""; }, 1200);
    });
  }, { rootMargin: "0px 0px -6% 0px" });
  for (const el of items) {
    if (el.getBoundingClientRect().top > innerHeight * 0.94) {
      el.classList.add("reveal-pending");
      observer.observe(el);
    }
  }
})();

// "Abstract" on a paper card opens a small centred note instead of expanding the
// card. Without <dialog> support the original inline <details> still works.
(() => {
  if (typeof HTMLDialogElement !== "function") return;
  const byId = new Map(papers.map((p) => [p.id, p]));
  const dialog = document.createElement("dialog");
  dialog.className = "abstract-dialog";
  dialog.setAttribute("aria-labelledby", "abstract-dialog-title");
  dialog.innerHTML = '<div class="dialog-body"><button class="dialog-close" type="button" aria-label="Close abstract"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg></button><span class="eyebrow"></span><h2 id="abstract-dialog-title"></h2><p class="dialog-abstract"></p><a class="button dialog-read" href="">Read paper <span aria-hidden="true">→</span></a></div>';
  document.body.append(dialog);
  const [eyebrow, title, text, read] = [".eyebrow", "h2", ".dialog-abstract", ".dialog-read"].map((s) => dialog.querySelector(s));

  function open(paper) {
    eyebrow.textContent = paper.domain;
    title.textContent = paper.title;
    text.textContent = paper.abstract;
    read.href = "/research/" + paper.slug;
    document.documentElement.classList.add("dialog-open");
    dialog.showModal();
    dialog.querySelector(".dialog-close").focus();
  }

  // Unlock page scrolling on every way out; the async "close" event alone is not
  // always delivered promptly (e.g. in background tabs).
  const unlock = () => document.documentElement.classList.remove("dialog-open");
  const shut = () => { dialog.close(); unlock(); };
  dialog.addEventListener("close", unlock);
  dialog.addEventListener("cancel", unlock); // Esc key
  dialog.querySelector(".dialog-close").addEventListener("click", shut);
  // A click on the dimmed backdrop (outside the note) closes it.
  dialog.addEventListener("click", (event) => { if (event.target === dialog) shut(); });
  document.addEventListener("click", (event) => {
    const summary = event.target.closest(".list-abstract > summary");
    const paper = summary && byId.get(summary.closest("[data-paper]")?.dataset.paper);
    if (!paper) return;
    event.preventDefault();
    open(paper);
  });
})();
