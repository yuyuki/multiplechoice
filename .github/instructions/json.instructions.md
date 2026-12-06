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
