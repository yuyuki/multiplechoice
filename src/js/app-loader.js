"use strict";

async function loadQuestions() {
  if (location.protocol === "file:") {
    loadStatus.textContent = "Sélectionnez le fichier questions.json fourni avec cette page.";
    filePanel.hidden = false;
    return;
  }
  try {
    const response = await fetch("./questions.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    startQuiz(await response.json());
  } catch {
    loadStatus.textContent = "Chargement automatique impossible. Ouvrez le fichier questions.json fourni.";
    filePanel.hidden = false;
  }
}

fileInput.addEventListener("change", async () => {
  const [file] = fileInput.files;
  if (!file) return;
  try {
    startQuiz(JSON.parse(await file.text()));
    pageTitle.focus();
  } catch {
    loadStatus.textContent = "Ce fichier est illisible ou invalide. Sélectionnez le questions.json fourni.";
    fileInput.value = "";
  }
});
