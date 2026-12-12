"use strict";

const themeToggle = document.querySelector("#theme-toggle");
const settingsToggle = document.querySelector("#settings-toggle");
const settingsPanel = document.querySelector("#settings-panel");
const autoScrollToggle = document.querySelector("#auto-scroll-toggle");
const settingsStorageKey = "gh300-settings";
let autoScrollOnCorrect = true;

function saveSettings(changes = {}) {
  try {
    let stored = {};
    try {
      stored = JSON.parse(localStorage.getItem(settingsStorageKey) ?? "{}") ?? {};
    } catch {
      // Replace malformed stored data with the current valid settings.
    }
    localStorage.setItem(settingsStorageKey, JSON.stringify({
      theme: stored.theme ?? document.documentElement.dataset.theme,
      autoScrollOnCorrect: stored.autoScrollOnCorrect ?? autoScrollOnCorrect,
      ...changes
    }));
  } catch {
    // Settings remain active for this page view when browser storage is unavailable.
  }
}

function setTheme(theme, save = true) {
  document.documentElement.dataset.theme = theme;
  const dark = theme === "dark";
  const label = dark ? "Activer le thème clair" : "Activer le thème sombre";
  themeToggle.textContent = dark ? "☀" : "☾";
  themeToggle.setAttribute("aria-label", label);
  themeToggle.title = label;
  if (save) {
    try {
      saveSettings({ theme });
    } catch {
      // The selected theme remains active for this page view.
    }
  }
}

function applySettings(settings) {
  setTheme(settings.theme === "dark" ? "dark" : "light", false);
  autoScrollOnCorrect = settings.autoScrollOnCorrect !== false;
  autoScrollToggle.checked = autoScrollOnCorrect;
}

function readSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(settingsStorageKey) ?? "null");
    if (saved && typeof saved === "object") return saved;
    return { theme: localStorage.getItem("gh300-theme") === "dark" ? "dark" : "light" };
  } catch {
    // Use defaults when browser storage is unavailable or malformed.
    return { theme: "light", autoScrollOnCorrect: true };
  }
}

themeToggle.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});
settingsToggle.addEventListener("click", () => {
  const open = settingsPanel.hidden;
  settingsPanel.hidden = !open;
  settingsToggle.setAttribute("aria-expanded", String(open));
  if (open) autoScrollToggle.focus();
});
autoScrollToggle.addEventListener("change", () => {
  autoScrollOnCorrect = autoScrollToggle.checked;
  saveSettings({ autoScrollOnCorrect });
});
document.addEventListener("click", event => {
  if (!settingsPanel.hidden && !event.target.closest(".settings-menu")) {
    settingsPanel.hidden = true;
    settingsToggle.setAttribute("aria-expanded", "false");
  }
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !settingsPanel.hidden) {
    settingsPanel.hidden = true;
    settingsToggle.setAttribute("aria-expanded", "false");
    settingsToggle.focus();
  }
});
window.addEventListener("storage", event => {
  if (event.key !== settingsStorageKey && event.key !== null) return;
  applySettings(readSettings());
});
