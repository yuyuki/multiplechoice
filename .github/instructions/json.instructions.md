---
applyTo: "src/**/*.json,src/**/*.jsonc"
---

# Questionnaire JSON

- Use UTF-8 strict JSON for datasets and follow [the questionnaire schema](../../src/questionnaires.schema.jsonc). Keep question and option IDs stable and preserve source order and provenance.
- Preserve existing questionnaire files. Never overwrite an existing bank unless the user explicitly approves replacing that specific file; create a separate, incremented filename for each new questionnaire.
- After every import, verify all imported answers against official product documentation or official release notes. The supplied answer key is not a substitute for this audit; retain it and put discrepancies or uncertainty in `audit`.
- Use positive unique question IDs and unique option IDs per question. Each answer ID must match an option on the same question. Run `python scripts/validate_questionnaire.py <path>` after data or schema changes.
- Keep original answer keys and explanations intact during an audit. Store verified discrepancies in the question's existing `audit` object.
- Omit unknown optional metadata and use `null` where the schema expresses unknown values. Keep labels and explanations in English for new questionnaire additions.

## Rich question content

- Keep `question` as the plain-text prompt. Put supplemental material in the optional `content` array, in display order.
- Use `{"type":"markdown","text":"..."}` for formatted text and fenced code blocks. Transcribe textual screenshots as fenced code with the original line breaks. Use Markdown syntax for formatting and a dedicated image block for images.
- Use `{"type":"image","src":"...","alt":"..."}` for diagrams and other visual evidence. Give the image meaningful alternative text. Embed PNG, JPEG, WebP, or GIF as a base64 data URL for offline use, or use an absolute HTTP(S) URL for an online image.
- For an interactive configuration, use `{"type":"configuration","lines":[["tools: ["],["  ",{"label":"First tool","optionIds":["tool-1-agent","tool-1-edit","tool-1-search"]},","],["]"]]}`. Each line contains literal text and menus in display order. Use separate lines and preserve indentation and punctuation.
- Each menu uses the referenced IDs from `options` in display order. Give every option to exactly one menu when the question has menus. Options with identical text in different menus need distinct IDs. Put exactly one correct option ID per menu in `correctAnswers` and preserve the source key separately from any audit finding.
