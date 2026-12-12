"use strict";

const markdown = window.markdownit({ html: false, linkify: false, breaks: false });
markdown.disable("image");

const markdownElements = new Set([
  "A", "BLOCKQUOTE", "BR", "CODE", "DEL", "EM", "H1", "H2", "H3", "H4", "H5", "H6",
  "HR", "LI", "OL", "P", "PRE", "S", "STRONG", "TABLE", "TBODY", "TD",
  "TH", "THEAD", "TR", "UL"
]);

function appendReferences(container, references) {
  for (const [index, reference] of references.entries()) {
    if (index > 0) container.append(" · ");
    const link = element("a", "", reference.label);
    link.href = reference.url;
    link.lang = "en";
    container.append(link);
  }
}

function appendSafeMarkdown(container, source) {
  const parsed = new DOMParser().parseFromString(markdown.render(source), "text/html");

  function copyNode(node) {
    if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent);
    if (node.nodeType !== Node.ELEMENT_NODE || !markdownElements.has(node.tagName)) {
      const fragment = document.createDocumentFragment();
      for (const child of node.childNodes) fragment.append(copyNode(child));
      return fragment;
    }

    const clean = document.createElement(node.tagName.toLowerCase());
    if (node.tagName === "A") {
      const href = node.getAttribute("href");
      if (isHttpUrl(href)) {
        clean.href = href;
        clean.rel = "noopener noreferrer";
      }
    }
    if (node.tagName === "OL") {
      const start = node.getAttribute("start");
      if (/^(?:0|[1-9]\d*)$/.test(start ?? "")) clean.start = Number(start);
    }
    if (node.tagName === "CODE") {
      const languageClass = [...node.classList].find(name => /^language-[a-zA-Z0-9_-]+$/.test(name));
      if (languageClass) clean.className = languageClass;
    }
    for (const child of node.childNodes) clean.append(copyNode(child));
    return clean;
  }

  for (const child of parsed.body.childNodes) container.append(copyNode(child));
}

function appendContent(container, blocks, titleId, optionsById) {
  const menus = [];
  if (!blocks) return menus;

  for (const block of blocks) {
    if (block.type === "markdown") {
      const rendered = element("div", "question-content markdown-content");
      appendSafeMarkdown(rendered, block.text);
      container.append(rendered);
    } else if (block.type === "image") {
      const figure = element("figure", "question-content question-image");
      const image = document.createElement("img");
      image.src = block.src;
      image.alt = block.alt;
      image.loading = "lazy";
      figure.append(image);
      container.append(figure);
    } else if (block.type === "configuration") {
      const pre = element("pre", "question-content configuration");
      pre.setAttribute("role", "group");
      pre.setAttribute("aria-labelledby", titleId);
      const code = document.createElement("code");
      const blockMenus = [];
      for (const line of block.lines) {
        for (const segment of line) {
          if (typeof segment === "string") {
            code.append(document.createTextNode(segment));
            continue;
          }

          const select = document.createElement("select");
          select.id = `${titleId}-menu-${menus.length}`;
          select.className = "inline-choice";
          select.setAttribute("aria-label", segment.label);
          select.dataset.optionIds = segment.optionIds.join(" ");
          select.append(element("option", "", "Choisir…"));
          select.firstElementChild.value = "";
          for (const optionId of segment.optionIds) {
            const option = element("option", "", optionsById.get(optionId).text);
            option.value = optionId;
            select.append(option);
          }
          const menuFeedback = element("p", "menu-feedback");
          menuFeedback.hidden = true;
          blockMenus.push(menuFeedback);
          menus.push({ select, optionIds: segment.optionIds, label: segment.label, menuFeedback });
          code.append(select);
        }
        code.append(document.createTextNode("\n"));
      }
      pre.append(code);
      container.append(pre);
      if (blockMenus.length > 0) {
        const feedbackList = element("div", "configuration-feedback");
        feedbackList.append(...blockMenus);
        container.append(feedbackList);
      }
    }
  }
  return menus;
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

  const menuMode = Array.isArray(question.content) &&
    question.content.some(block => block.type === "configuration");

  const correctAnswers = new Set(question.correctAnswers);
  const multiple = correctAnswers.size > 1;
  const state = progress.get(question.id) ?? { selected: new Set(), validated: false };
  const optionGroup = element("div", "options");
  optionGroup.setAttribute("role", multiple ? "group" : "radiogroup");
  optionGroup.setAttribute("aria-labelledby", title.id);

  let instructionId;
  if (question.instruction || multiple || menuMode) {
    const instruction = element("p", "instruction",
      question.instruction ?? (menuMode
        ? "Choisissez une valeur dans chaque menu."
        : `Sélectionnez ${correctAnswers.size} réponses.`));
    instruction.id = `${title.id}-instruction`;
    instructionId = instruction.id;
    if (question.instruction) instruction.lang = "en";
    optionGroup.setAttribute("aria-describedby", instruction.id);
    card.append(instruction);
  }

  const optionsById = new Map(question.options.map(option => [option.id, option]));
  const contentMenus = appendContent(card, question.content, title.id, optionsById);

  const rows = menuMode ? [] : question.options.map((option, index) => {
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

  if (!menuMode) card.append(optionGroup);
  for (const { select, optionIds, label } of contentMenus) {
    const selected = optionIds.find(id => state.selected.has(id));
    if (selected) select.value = selected;
    const description = element("span", "sr-only");
    description.id = `${select.id}-result`;
    select.setAttribute("aria-describedby", `${instructionId} ${description.id}`);
    select.after(description);
    select.dataset.correctId = optionIds.find(id => correctAnswers.has(id));
    select.dataset.label = label;
    select.dataset.correctText = optionsById.get(select.dataset.correctId).text;
  }

  const validate = element("button", "button", "Valider");
  validate.type = "button";
  validate.disabled = menuMode && contentMenus.some(({ select }) => !select.value);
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
  card.append(actionRow, result, feedback);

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

    let exact;
    if (menuMode) {
      const evaluatedMenus = contentMenus.map(({ select, optionIds, menuFeedback }) => {
        const correct = select.dataset.correctId === select.value;
        select.classList.toggle("is-correct", state.validated && correct);
        select.classList.toggle("is-wrong", state.validated && !correct);
        const feedbackText = select.nextElementSibling;
        const selectedText = optionsById.get(select.value)?.text;
        const statusText = correct
          ? `${select.dataset.label} : bonne réponse.`
          : `${select.dataset.label} : ${selectedText ? `« ${selectedText} » sélectionné, ` : ""}réponse attendue « ${select.dataset.correctText} ».`;
        feedbackText.textContent = state.validated
          ? `${question.audit ? "Selon le corrigé du PDF, " : ""}${statusText}`
          : "";
        menuFeedback.hidden = !state.validated;
        menuFeedback.className = state.validated
          ? `menu-feedback ${correct ? "is-correct" : "is-wrong"}`
          : "menu-feedback";
        menuFeedback.textContent = state.validated
          ? `${correct ? "✓" : "×"} ${statusText}`
          : "";
        return { correct, answered: optionIds.includes(select.value) };
      });
      exact = evaluatedMenus.every(menu => menu.correct);
      validate.disabled = !evaluatedMenus.every(menu => menu.answered);
    } else {
      const matched = [...state.selected].filter(id => correctAnswers.has(id)).length;
      exact = matched === correctAnswers.size && matched === state.selected.size;
    }

    feedback.hidden = !state.validated;
    result.className = "result";
    result.textContent = "";
    if (!state.validated) return;

    result.classList.add(exact ? "success" : "incomplete");
    if (exact) result.textContent = "Réponse correcte.";
    else if (menuMode) result.textContent = "Un ou plusieurs menus sont incorrects.";
    else if (state.selected.size === 0) result.textContent = "Aucune réponse sélectionnée.";
    else if (multiple) result.textContent = "Réponse incomplète ou incorrecte.";
    else result.textContent = "Réponse incorrecte.";
    if (question.audit) result.textContent += " Résultat selon le corrigé du PDF. Consultez le constat de l’audit.";
  }

  const updateSelection = () => {
    state.selected = menuMode
      ? new Set(contentMenus.map(({ select }) => select.value).filter(Boolean))
      : new Set(rows.filter(({ input }) => input.checked).map(({ input }) => input.value));
    state.validated = false;
    progress.set(question.id, state);
    showResult();
  };
  if (menuMode) {
    for (const { select } of contentMenus) select.addEventListener("change", updateSelection);
  } else {
    optionGroup.addEventListener("change", updateSelection);
  }
  validate.addEventListener("click", () => {
    if (menuMode && contentMenus.some(({ select }) => !select.value)) return;
    state.validated = true;
    progress.set(question.id, state);
    showResult();
    const matched = [...state.selected].filter(id => correctAnswers.has(id)).length;
    const exact = menuMode
      ? contentMenus.every(({ select }) => select.value === select.dataset.correctId)
      : matched === correctAnswers.size && matched === state.selected.size;
    if (exact) mistakeQuestionIds.delete(question.id);
    else mistakeQuestionIds.add(question.id);
    updateMistakesToggle();
    if (exact && autoScrollOnCorrect && !hasFilledAudit(question)) {
      scrollToNextQuestion(question.id);
    }
  });
  showResult();
  return card;
}

