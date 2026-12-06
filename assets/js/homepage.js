"use strict";

const research = document.querySelector("[data-research]");

if (research) {
  const buttons = [...research.querySelectorAll(".pub-toggle-btn")];
  const panels = [...research.querySelectorAll(".pub-panel")];

  function showPanel(panelId) {
    for (const button of buttons) {
      const active = button.getAttribute("aria-controls") === panelId;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    }
    for (const panel of panels) {
      panel.hidden = panel.id !== panelId;
    }
  }

  function syncResearchHash() {
    if (["#publications", "#preprints"].includes(window.location.hash)) {
      showPanel("pub-all");
      if (window.location.hash === "#preprints") {
        window.requestAnimationFrame(() => document.getElementById("preprints").scrollIntoView());
      }
    }
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      showPanel(button.getAttribute("aria-controls"));
      if (window.location.hash === "#preprints") {
        window.history.replaceState(window.history.state, "", "#publications");
      }
    });
  }

  syncResearchHash();
  window.addEventListener("hashchange", syncResearchHash);

  const scholar = research.querySelector("[data-scholar-snapshot]");
  const authorId = new URL(scholar.href).searchParams.get("user");
  const dateFormat = new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Shanghai",
  });

  function titleKey(title) {
    return title.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  }

  function updateCitationBadge(link, label, count, title) {
    const alt = label + ": " + count;
    if (link.querySelector("img")?.alt === alt) {
      if (title) link.title = title;
      return;
    }

    const image = new Image();
    image.className = "publication-badge";
    image.alt = alt;
    image.height = 20;
    image.addEventListener("load", () => {
      link.replaceChildren(image);
      if (title) link.title = title;
      link.hidden = false;
    }, { once: true });
    image.src = "https://img.shields.io/badge/" + encodeURIComponent(label) + "-" + count +
      "-blue?style=social&logo=googlescholar";
  }

  async function refreshScholarCounts() {
    const response = await fetch(scholar.dataset.scholarSnapshot, { cache: "no-cache" });
    if (!response.ok) return;

    const snapshot = await response.json();
    const { schemaVersion, authorId: snapshotAuthor, message, updated, publications } = snapshot ?? {};
    const timestamp = Date.parse(updated);
    const total = Number(message);
    if (
      !authorId || schemaVersion !== 1 || snapshotAuthor !== authorId ||
      typeof message !== "string" || !/^\d+$/.test(message) || !Number.isSafeInteger(total) ||
      !Number.isFinite(timestamp) || !Array.isArray(publications) || publications.length === 0
    ) return;

    const papersByTitle = new Map();
    for (const publication of publications) {
      const { id, title, citations } = publication ?? {};
      if (
        typeof id !== "string" || !id.startsWith(authorId + ":") ||
        typeof title !== "string" || !title.trim() ||
        !Number.isSafeInteger(citations) || citations < 0
      ) return;
      const key = titleKey(title);
      papersByTitle.set(key, papersByTitle.has(key) ? null : { id, citations });
    }

    if (timestamp >= Date.parse(scholar.dataset.savedOn)) {
      updateCitationBadge(scholar, "Paper Citations", total, "Synced " + dateFormat.format(new Date(timestamp)));
    }

    for (const paper of research.querySelectorAll("[data-paper-title]")) {
      const match = papersByTitle.get(titleKey(paper.dataset.paperTitle));
      if (!match) continue;
      const badge = paper.querySelector("[data-paper-citations]");
      const params = new URLSearchParams({ view_op: "view_citation", citation_for_view: match.id });
      badge.href = "https://scholar.google.com/citations?" + params;
      updateCitationBadge(badge, "citations", match.citations);
    }
  }

  refreshScholarCounts().catch(() => {});
}

const navToggle = document.querySelector("#site-nav button");
const extraLinks = document.querySelector("#more-nav-links");
if (navToggle && extraLinks) {
  const syncNavigationState = () => {
    navToggle.setAttribute("aria-expanded", String(!extraLinks.classList.contains("hidden")));
  };
  extraLinks.addEventListener("click", event => {
    if (event.target.closest("a")) navToggle.click();
  });
  new MutationObserver(syncNavigationState).observe(extraLinks, {
    attributes: true,
    attributeFilter: ["class"],
  });
}
