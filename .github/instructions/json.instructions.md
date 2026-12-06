---
applyTo: "src/**/*.json,src/**/*.jsonc"
---

# Questionnaire JSON

- Use UTF-8 strict JSON for datasets and follow [the questionnaire schema](../../src/questionnaires.schema.jsonc). Keep question and option IDs stable and preserve source order and provenance.
- Use positive unique question IDs and unique option IDs per question. Each answer ID must match an option on the same question. Run `python scripts/validate_questionnaire.py <path>` after data or schema changes.
- Keep original answer keys and explanations intact during an audit. Store verified discrepancies in the question's existing `audit` object.
- Omit unknown optional metadata and use `null` where the schema expresses unknown values. Keep labels and explanations in English for GH-300 additions.
