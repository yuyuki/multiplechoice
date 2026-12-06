"use strict";

const pageSize = 10;
const quiz = document.querySelector("#quiz");
const loader = document.querySelector("#loader");
const loadStatus = document.querySelector("#load-status");
const filePanel = document.querySelector("#file-panel");
const fileInput = document.querySelector("#question-file");
const pageSelect = document.querySelector("#page-select");
const pageTitle = document.querySelector("#page-title");
const questionsContainer = document.querySelector("#questions");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const pagePosition = document.querySelector("#page-position");
const quizSource = document.querySelector("#quiz-source");
const courseTitle = document.querySelector("#course-title");
const documentTitle = document.querySelector("#document-title");
const auditLegend = document.querySelector("#audit-legend");
const themeToggle = document.querySelector("#theme-toggle");
const mistakesToggle = document.querySelector("#mistakes-toggle");

const progress = new Map();
let questions = [];
let currentPage = 0;
let totalPages = 0;
let showingMistakes = false;
let hasMistakes = false;
let mistakeQuestionIds = new Set();
let reviewQuestionIds = new Set();

function displayedQuestions() {
  return showingMistakes
    ? questions.filter(question => reviewQuestionIds.has(question.id))
    : questions;
}

function updateMistakesToggle() {
  const count = mistakeQuestionIds.size;
  if (count > 0) hasMistakes = true;
  mistakesToggle.hidden = !hasMistakes;
  mistakesToggle.disabled = !showingMistakes && count === 0;
  mistakesToggle.textContent = showingMistakes ? "Afficher toutes les questions" : `Revoir mes erreurs (${count})`;
  mistakesToggle.setAttribute("aria-pressed", String(showingMistakes));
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
      localStorage.setItem("gh300-theme", theme);
    } catch {
      // The selected theme remains active for this page view.
    }
  }
}

function element(tag, className = "", text = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

function isText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isReference(reference) {
  if (!isText(reference?.label) || !isText(reference.url)) return false;
  try {
    return ["https:", "http:"].includes(new URL(reference.url).protocol);
  } catch {
    return false;
  }
}

function validateData(data) {
  if (!Array.isArray(data?.questions) || data.questions.length === 0) {
    throw new Error("Liste de questions manquante.");
  }
  const questionIds = new Set();
  for (const question of data.questions) {
    if (!Number.isSafeInteger(question?.id) || question.id < 1 ||
        questionIds.has(question.id) || !isText(question.question) ||
        (question.instruction != null && !isText(question.instruction)) ||
        !Array.isArray(question.options) || question.options.length < 2 ||
        !question.options.every(option => isText(option?.id) && isText(option.text)) ||
        !Array.isArray(question.correctAnswers) || question.correctAnswers.length === 0 ||
        !isText(question.explanation) || !Array.isArray(question.references) ||
        !question.references.every(isReference)) {
      throw new Error("Question incomplète ou invalide.");
    }
    const optionIds = new Set(question.options.map(option => option.id));
    const correctIds = new Set(question.correctAnswers);
    if (optionIds.size !== question.options.length ||
        correctIds.size !== question.correctAnswers.length ||
        !question.correctAnswers.every(id => optionIds.has(id))) {
      throw new Error("Options ou réponses incohérentes.");
    }
    questionIds.add(question.id);
  }
}

function appendReferences(container, references) {
  for (const [index, reference] of references.entries()) {
    if (index > 0) container.append(" · ");
    const link = element("a", "", reference.label);
    link.href = reference.url;
    link.lang = "en";
    container.append(link);
  }
}

function createQuestion(question) {
  const card = element("article", "question");
  const title = element("h3", "question-title");
  title.id = `question-${question.id}`;
  const prompt = element("span", "", question.question);
  prompt.lang = "en";
  title.append(element("span", "number", `${question.id}.`), prompt);
  card.append(title);
  card.setAttribute("aria-labelledby", title.id);

  const correctAnswers = new Set(question.correctAnswers);
  const multiple = correctAnswers.size > 1;
  const state = progress.get(question.id) ?? { selected: new Set(), validated: false };
  const optionGroup = element("div", "options");
  optionGroup.setAttribute("role", multiple ? "group" : "radiogroup");
  optionGroup.setAttribute("aria-labelledby", title.id);

  if (question.instruction || multiple) {
    const instruction = element("p", "instruction",
      question.instruction ?? `Sélectionnez ${correctAnswers.size} réponses.`);
    instruction.id = `${title.id}-instruction`;
    if (question.instruction) instruction.lang = "en";
    optionGroup.setAttribute("aria-describedby", instruction.id);
    card.append(instruction);
  }

  const rows = question.options.map((option, index) => {
    const row = element("label", "option");
    const mark = element("span", "option-mark");
    mark.setAttribute("aria-hidden", "true");
    const input = element("input");
    input.type = multiple ? "checkbox" : "radio";
    input.name = title.id;
    input.value = option.id;
    input.checked = state.selected.has(option.id);
    const text = element("span", "", option.text);
    text.lang = "en";
    const description = element("span", "sr-only");
    description.id = `${title.id}-option-${index}-result`;
    input.setAttribute("aria-describedby", description.id);
    row.append(mark, input, element("span", "option-key", option.id), text);
    optionGroup.append(row, description);
    return { row, input, mark, description };
  });

  const validate = element("button", "button", "Valider");
  validate.type = "button";
  const result = element("div", "result");
  result.setAttribute("role", "status");
  const feedback = element("div", "feedback");
  const explanation = element("p", "", question.explanation);
  explanation.lang = "en";
  feedback.append(element("h4", "", "Explication du PDF"), explanation);
  if (question.references.length > 0) {
    const references = element("p", "references");
    appendReferences(references, question.references);
    feedback.append(references);
  }
  const actionRow = element("div", "action-row");
  actionRow.append(validate);
  const actionEnd = element("div", "action-end");
  const goToNext = element("button", "button secondary", "Suivante →");
  goToNext.type = "button";
  goToNext.disabled = question.id === displayedQuestions().at(-1)?.id;
  goToNext.setAttribute("aria-label", `Passer à la question suivant la question ${question.id}`);
  goToNext.addEventListener("click", () => scrollToNextQuestion(question.id));
  actionEnd.append(goToNext);
  if (question.audit && isText(question.audit.status)) {
    const audit = question.audit;
    const labels = { obsolete: "Obsolète", incorrect: "Erroné", outdated: "À actualiser" };
    const status = labels[audit.status] ?? audit.status;
    const date = /^\d{4}-\d{2}-\d{2}$/.test(audit.effectiveDate ?? "")
      ? new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${audit.effectiveDate}T00:00:00Z`))
      : "Date non établie";
    const details = element("details", "audit");
    const summary = element("summary", "audit-badge", `${status} · ${date}`);
    summary.setAttribute("aria-label", `Audit : ${status}, ${date}. Afficher les précisions.`);
    const panel = element("div", "audit-panel");
    panel.append(element("h4", "", "Constat de l’audit"));
    if (isText(audit.scope)) panel.append(element("p", "", `Portée : ${audit.scope}`));
    if (isText(audit.note)) panel.append(element("p", "", audit.note));
    if (isText(audit.dateNote)) panel.append(element("p", "", `Datation : ${audit.dateNote}`));
    if (isText(audit.reviewedOn)) panel.append(element("p", "", `Vérifié le ${audit.reviewedOn}.`));
    if (Array.isArray(audit.sources)) {
      const sources = audit.sources.filter(isReference);
      if (sources.length) {
        const refs = element("p", "references");
        refs.append("Sources : ");
        appendReferences(refs, sources);
        panel.append(refs);
      }
    }
    details.append(summary, panel);
    actionEnd.append(details);
  }
  actionRow.append(actionEnd);
  card.append(optionGroup, actionRow, result, feedback);

  function showResult() {
    for (const { row, input, mark, description } of rows) {
      const correct = correctAnswers.has(input.value);
      const goodSelection = state.validated && correct && input.checked;
      const badSelection = state.validated && !correct && input.checked;
      const missed = state.validated && correct && !input.checked;
      row.classList.toggle("is-correct", goodSelection);
      row.classList.toggle("is-wrong", badSelection);
      row.classList.toggle("is-missed", missed);
      mark.textContent = goodSelection || missed ? "✓" : badSelection ? "×" : "";
      const prefix = question.audit ? "Selon le corrigé du PDF, " : "";
      if (goodSelection) description.textContent = `${prefix}bonne réponse sélectionnée.`;
      else if (badSelection) description.textContent = `${prefix}mauvaise réponse sélectionnée.`;
      else if (missed) description.textContent = `${prefix}bonne réponse non sélectionnée.`;
      else description.textContent = "";
    }

    feedback.hidden = !state.validated;
    result.className = "result";
    result.textContent = "";
    if (!state.validated) return;

    const matched = [...state.selected].filter(id => correctAnswers.has(id)).length;
    const exact = matched === correctAnswers.size && matched === state.selected.size;
    result.classList.add(exact ? "success" : "incomplete");
    if (exact) result.textContent = "Réponse correcte.";
    else if (state.selected.size === 0) result.textContent = "Aucune réponse sélectionnée.";
    else if (multiple) result.textContent = "Réponse incomplète ou incorrecte.";
    else result.textContent = "Réponse incorrecte.";
    if (question.audit) result.textContent += " Résultat selon le corrigé du PDF. Consultez le constat de l’audit.";
  }

  optionGroup.addEventListener("change", () => {
    state.selected = new Set(rows.filter(({ input }) => input.checked).map(({ input }) => input.value));
    state.validated = false;
    progress.set(question.id, state);
    showResult();
  });
  validate.addEventListener("click", () => {
    state.validated = true;
    progress.set(question.id, state);
    showResult();
    const matched = [...state.selected].filter(id => correctAnswers.has(id)).length;
    const exact = matched === correctAnswers.size && matched === state.selected.size;
    if (exact) mistakeQuestionIds.delete(question.id);
    else mistakeQuestionIds.add(question.id);
    updateMistakesToggle();
    if (exact) scrollToNextQuestion(question.id);
  });
  showResult();
  return card;
}

function scrollToNextQuestion(questionId) {
  const displayed = displayedQuestions();
  const index = displayed.findIndex(question => question.id === questionId);
  if (index < 0 || index === displayed.length - 1) return;

  const nextIndex = index + 1;
  const nextPage = Math.floor(nextIndex / pageSize);
  if (nextPage !== currentPage) showPage(nextPage);

  requestAnimationFrame(() => {
    document.querySelector(`#question-${displayed[nextIndex].id}`)
      ?.closest(".question")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

function showPage(index, moveFocus = false) {
  const displayed = displayedQuestions();
  totalPages = Math.max(1, Math.ceil(displayed.length / pageSize));
  index = Math.min(Math.max(index, 0), totalPages - 1);
  if (pageSelect.options.length !== totalPages) {
    pageSelect.replaceChildren();
    for (let page = 0; page < totalPages; page++) {
      const option = element("option", "", `${page + 1} / ${totalPages}`);
      option.value = String(page);
      pageSelect.append(option);
    }
  }
  currentPage = index;
  const start = index * pageSize;
  const end = Math.min(start + pageSize, displayed.length);
  pageTitle.textContent = showingMistakes
    ? `Erreurs ${start + 1} à ${end} sur ${displayed.length}`
    : `Questions ${start + 1} à ${end} sur ${questions.length}`;
  pageSelect.value = String(index);
  pagePosition.textContent = `Page ${index + 1} sur ${totalPages}`;
  previous.disabled = index === 0;
  next.disabled = index === totalPages - 1;
  questionsContainer.replaceChildren(...displayed.slice(start, end).map(createQuestion));
  if (moveFocus) pageTitle.focus();
}

function startQuiz(data) {
  validateData(data);
  questions = data.questions;
  if (isText(data.source?.title)) {
    const updated = isText(data.source.updated) ? data.source.updated : "";
    const title = updated ? `${data.source.title} (${updated})` : data.source.title;
    courseTitle.textContent = title;
    documentTitle.textContent = title;
  }
  auditLegend.hidden = !questions.some(question => question.audit && isText(question.audit.status));
  totalPages = Math.ceil(questions.length / pageSize);
  progress.clear();
  showingMistakes = false;
  hasMistakes = false;
  mistakeQuestionIds = new Set();
  reviewQuestionIds = new Set();
  updateMistakesToggle();
  pageSelect.replaceChildren();
  for (let index = 0; index < totalPages; index++) {
    const option = element("option", "", `${index + 1} / ${totalPages}`);
    option.value = String(index);
    pageSelect.append(option);
  }
  if (isText(data.source?.title)) {
    quizSource.append(element("span", "", data.source.title));
    quizSource.firstElementChild.lang = "en";
    if (isText(data.source.author)) quizSource.append(` · ${data.source.author}`);
    if (Array.isArray(data.source.references) && data.source.references.every(isReference) &&
        data.source.references.length > 0) {
      quizSource.append(" · ");
      appendReferences(quizSource, data.source.references);
    }
  }
  quizSource.hidden = !quizSource.hasChildNodes();
  loader.hidden = true;
  quiz.hidden = false;
  showPage(0);
}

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
pageSelect.addEventListener("change", () => showPage(Number(pageSelect.value)));
themeToggle.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});
previous.addEventListener("click", () => showPage(currentPage - 1, true));
next.addEventListener("click", () => showPage(currentPage + 1, true));
mistakesToggle.addEventListener("click", () => {
  if (!showingMistakes) {
    const mistakes = questions.filter(question => mistakeQuestionIds.has(question.id));
    if (mistakes.length === 0) return;
    reviewQuestionIds = new Set(mistakes.map(question => question.id));
    for (const question of mistakes) {
      progress.set(question.id, { selected: new Set(), validated: false });
    }
    showingMistakes = true;
  } else {
    showingMistakes = false;
    reviewQuestionIds = new Set();
  }
  updateMistakesToggle();
  mistakesToggle.setAttribute("aria-pressed", String(showingMistakes));
  showPage(0, true);
});
let savedTheme = "light";
try {
  savedTheme = localStorage.getItem("gh300-theme") === "dark" ? "dark" : "light";
} catch {
  // Use the light theme when browser storage is unavailable.
}
setTheme(savedTheme, false);
loadQuestions();
