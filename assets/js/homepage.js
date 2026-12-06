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
    if (window.location.hash === "#preprints") {
      showPanel("preprints");
    } else if (window.location.hash === "#publications") {
      showPanel("pub-all");
    }
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const panelId = button.getAttribute("aria-controls");
      showPanel(panelId);
      if (panelId === "preprints" || window.location.hash === "#preprints") {
        const hash = panelId === "preprints" ? "#preprints" : "#publications";
        window.history.replaceState(window.history.state, "", hash);
      }
    });
  }

  syncResearchHash();
  window.addEventListener("hashchange", syncResearchHash);
  if (window.location.hash === "#preprints") {
    window.requestAnimationFrame(() => research.scrollIntoView());
  }

  const scholar = research.querySelector("[data-scholar-snapshot]");
  const savedDate = research.querySelector("[data-scholar-date]");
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

    const counts = new Map();
    for (const publication of publications) {
      const { id, title, citations } = publication ?? {};
      if (
        typeof id !== "string" || !id.startsWith(authorId + ":") ||
        typeof title !== "string" || !title.trim() ||
        !Number.isSafeInteger(citations) || citations < 0
      ) return;
      const key = titleKey(title);
      counts.set(key, counts.has(key) ? null : citations);
    }

    if (timestamp >= Date.parse(savedDate.dateTime)) {
      research.querySelector("[data-scholar-total]").textContent = total.toLocaleString("en-US");
      research.querySelector("[data-scholar-date-label]").textContent = "Synced";
      savedDate.dateTime = updated;
      savedDate.textContent = dateFormat.format(new Date(timestamp));
    }

    for (const paper of research.querySelectorAll("[data-paper-title]")) {
      const count = counts.get(titleKey(paper.dataset.paperTitle));
      if (!Number.isSafeInteger(count)) continue;
      const badge = paper.querySelector("[data-paper-citations]");
      badge.textContent = count.toLocaleString("en-US") + " citations";
      badge.hidden = false;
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
