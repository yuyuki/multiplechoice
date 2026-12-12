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

