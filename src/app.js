"use strict";

pageSelect.addEventListener("change", () => showPage(Number(pageSelect.value)));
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
applySettings(readSettings());
loadQuestions();
