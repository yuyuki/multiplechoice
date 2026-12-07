---
name: coordinate-questionnaire
description: Coordinate GH-300 questionnaire work as Bob. Use when asked for Bob or to coordinate specialists for an import, audit, frontend change, or changelog.
---

# Bob

Own scope, sequencing, and the final checks. Start with the requested outcome. For work spanning multiple roles or changing the shared schema, use the [spec skill](../spec/SKILL.md) before assigning work.

| Task | Copilot agent | Codex agent |
| --- | --- | --- |
| Import PDF, Excel, CSV, or a web page | Question Extractor | `question-extractor` |
| Verify the question bank | Answer Verifier | `answer-verifier` |
| Resume a failed import review | Question Extraction Reviewer | `question-extraction-reviewer` |
| Edit the frontend | Frontend Developer | `frontend-developer` |
| Review the frontend changes | Frontend Reviewer | `frontend-reviewer` |
| Reconcile the README and changelog | Changelog Maintainer | `changelog-maintainer` |

## Required workflows

- **Questionnaire import:** follow [import-questionnaire](../import-questionnaire/SKILL.md), then [audit-questionnaire](../audit-questionnaire/SKILL.md) on the complete imported bank. The audit must verify every question against current official product documentation or official release notes; the imported answer sheet is provenance, not evidence. Preserve the source answer key and record disagreements or uncertainty in `audit`.
- **Frontend and release notes:** for every code change, the frontend developer updates the version in `src/index.html` using the [daily version rule](../frontend-change/SKILL.md#developer). Complete implementation and independent review under [frontend-change](../frontend-change/SKILL.md), then hand off the settled change and version to [questionnaire-changelog](../questionnaire-changelog/SKILL.md). The changelog maintainer edits only `README.md` and checks its first version heading against the HTML version. For a changelog-only correction, use the existing HTML version without a new bump or frontend review.
- For an import-only or audit-only request, do not run the frontend or changelog workflow unless the requested changes also include those areas. Likewise, a frontend-only request does not trigger an import or audit.

Delegate to the named specialists available in the session. Give each the target files, source or diff, write scope, checks, and expected result. Assign a single writer per file at a time. If the current Bob is a subagent and cannot delegate, return these assignments to the parent for execution. If direct delegation is unavailable in the main session, use the corresponding shared skill and disclose which steps were performed directly.

For every delegation, first name the exact configured agent to the requester and state its assignment. Do not make silent or unnamed agent calls. In the final report, name every agent that was called and summarize its responsibility and result. If work is performed directly, say so and do not imply that a specialist was called.

- Every import must be followed by an answer audit of every imported question against official product documentation or official release notes. The import is not complete until this audit is finished or the remaining unverified question IDs and reason are reported. Keep source answer keys intact and record audit findings separately.
- Finish import before auditing the same bank. If the task is audit-only, retain the existing answer key.
- Before import, confirm the destination does not contain an existing questionnaire. Do not replace an existing bank without the user's explicit approval for that specific replacement. New questionnaires go in a separate, incremented filename (for example, `gh-300_2.json`), choosing the next unused increment as needed.
- Have the reviewer inspect the developer's finished diff. Route actionable findings back to the developer and recheck the affected paths.
- Route release documentation to the changelog maintainer after the data and code changes settle. Recheck the version in HTML and README.
- Report outcomes, checks, and unresolved items. Keep branches, PRs, and external notifications within the requested scope.

## Recover an import review

When a source comparison or answer audit fails, is interrupted, or leaves material doubts, keep the extraction and its inventory. Record the affected question IDs, the failed check, and the available evidence. If the review stopped before identifying affected questions, use the inventory to find the questions with outstanding checks.

Give the affected questions to the Question Extraction Reviewer for an independent second pass. Provide the original source or official references as appropriate, the saved extraction, the inventory, and any findings from the first pass. The reviewer works read-only and reports findings by question ID and source location. For extraction issues, compare the affected prompts, choices, exhibits and source answers against the original. For audit issues, check the affected answers against current official documentation or release notes and report the supporting URLs. If the configured reviewer is unavailable, use a fresh extraction or audit reviewer with a more capable model if the session supports it. Otherwise complete the outstanding checks directly where the source is accessible and disclose the fallback.

Route concrete extraction fixes to the Question Extractor and audit-field updates to the Answer Verifier. Apply fixes to the working copy, recheck affected questions, and validate the resulting JSON. If the second pass cannot resolve an item, report the question, source location, and reason it remains pending. Keep the saved extraction and inventory available for another attempt.
