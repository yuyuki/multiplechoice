---
name: audit-questionnaire
description: Verify every assigned GH-300 question against current official sources and update its existing audit field for errors, doubts, or obsolete features.
---

# Audit answers

Read the [JSON instructions](../../../.github/instructions/json.instructions.md) and [schema](../../../src/questionnaires.schema.jsonc). Enumerate the requested question IDs. After an import, every imported question is in scope. For each, compare the marked answer, plausible alternatives, and explanation against current official product documentation or official release notes (for GitHub Copilot, use GitHub Docs, GitHub Changelog, Microsoft Learn, or official release notes). Check dates and scope such as plan, IDE, product surface, or preview status. The imported answer sheet is not an authoritative product source. Reuse opened sources for related questions and track coverage by ID.

Update only `questions[].audit` for newly supported or revised findings:

| Status | Use |
| --- | --- |
| `incorrect` | Official evidence contradicts the marked answer or explanation. |
| `doubtful` | Available evidence conflicts or leaves a material ambiguity. |
| `obsolete` | A feature or behavior relied on by the answer was retired. |
| `outdated` | The wording or scope needs updating while the core feature still exists. |

Record the checked scope, an English note with the discrepancy or ambiguity, the review date, and labeled source URLs. Record an effective date only when a source establishes it. Otherwise use `null` and explain the uncertainty in `dateNote` when useful. Preserve existing findings when source access is blocked. Remove a finding only if current evidence resolves it, and report the change.

Keep the question text, source answers, and scoring intact. Run `python scripts/validate_questionnaire.py <path>`. Return checked and unverified counts, affected IDs and statuses, and the evidence for any new or changed findings. Chat is the default place to notify the requester.
