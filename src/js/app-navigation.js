"use strict";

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

