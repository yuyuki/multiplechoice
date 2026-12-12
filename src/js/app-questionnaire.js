"use strict";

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

function isImageSource(source) {
  if (typeof source !== "string") return false;
  const dataUri = /^data:image\/(?:png|jpeg|webp|gif);base64,([A-Za-z0-9+/]+={0,2})(?![\s\S])/.exec(source);
  if (dataUri) return dataUri[1].length % 4 === 0;
  return isHttpUrl(source);
}

function isHttpUrl(value) {
  if (typeof value !== "string" || !/^https?:\/\/[^/\\\s?#%]+(?:[/?#][^\\\s]*)?(?![\s\S])/.test(value)) return false;
  try {
    return ["https:", "http:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

function validateContent(question, optionIds, correctIds) {
  if (!Object.hasOwn(question, "content")) return;
  if (!Array.isArray(question.content) || question.content.length === 0) {
    throw new Error("Contenu de question invalide.");
  }

  const menuOptionIds = [];
  let menuCount = 0;
  for (const block of question.content) {
    if (block?.type === "markdown" && isText(block.text)) continue;
    if (block?.type === "image" && isImageSource(block.src) && isText(block.alt)) continue;
    if (block?.type !== "configuration" || !Array.isArray(block.lines)) {
      throw new Error("Bloc de contenu invalide.");
    }

    let blockMenuCount = 0;
    for (const line of block.lines) {
      if (!Array.isArray(line)) throw new Error("Ligne de configuration invalide.");
      for (const segment of line) {
        if (typeof segment === "string") {
          if (/[\r\n]/.test(segment)) throw new Error("Segment de configuration invalide.");
          continue;
        }
        if (!isText(segment?.label) || !Array.isArray(segment.optionIds) ||
            segment.optionIds.length < 2 || new Set(segment.optionIds).size !== segment.optionIds.length ||
            !segment.optionIds.every(id => optionIds.has(id))) {
          throw new Error("Menu de configuration invalide.");
        }
        if (segment.optionIds.filter(id => correctIds.has(id)).length !== 1) {
          throw new Error("Chaque menu doit avoir exactement une réponse correcte.");
        }
        menuOptionIds.push(...segment.optionIds);
        blockMenuCount++;
        menuCount++;
      }
    }
    if (blockMenuCount === 0) throw new Error("Un bloc de configuration doit contenir un menu.");
  }

  if (menuOptionIds.length > 0 && (
    new Set(menuOptionIds).size !== menuOptionIds.length ||
    menuOptionIds.length !== optionIds.size ||
    correctIds.size !== menuCount
  )) {
    throw new Error("Les options doivent correspondre aux menus de configuration.");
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
    validateContent(question, optionIds, correctIds);
    questionIds.add(question.id);
  }
}

function hasFilledAudit(question) {
  return question.audit !== null && typeof question.audit === "object" &&
    Object.values(question.audit).some(value => Array.isArray(value) ? value.length > 0 : isText(value));
}

