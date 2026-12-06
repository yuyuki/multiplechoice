---
name: frontend-change
description: Implement or independently review changes to the GH-300 static HTML, browser JavaScript, and CSS.
---

# Change or review the frontend

Read the applicable [language instructions](../../../.github/instructions/).

## Developer

Edit the assigned HTML, JavaScript, and CSS. Reuse existing DOM hooks and state functions. For every code change, update `.program-version` in `src/index.html` using `YYYY.MM.DD.N`: set the date to today and increment the final integer by one from the previous displayed version (do not reset it when the date changes). For example, `2026.12.04.0` becomes `2026.12.06.1` on 2026-12-06. Do not bump again for review-only corrections within the same change. Check only relevant paths from the list below and report changed files, the version, and verification evidence.

## Reviewer

After the developer completes implementation and version bump, independently inspect the complete diff and affected behavior with read-only tools. Confirm the displayed version is today's date and the final integer increased from the previous version. Prioritize correctness, security, accessibility, and regressions. Give each actionable finding a severity, file and line, and the behavior that fails. Route findings to the developer and review the corrections. State when there are no actionable findings and list any checks you could not run.

## Release handoff

After implementation and review settle, hand the complete change summary and displayed version to `changelog-maintainer`. It updates the README changelog and verifies that its first version heading matches `src/index.html`. The version bump belongs to the developer; the changelog maintainer synchronizes release notes only after that value is settled.

## Relevant checks

- Local file selection, HTTP loading, and invalid-import recovery.
- Single-choice and exact multiple-choice scoring, saved selections across pages, and the display of audit evidence.
- Keyboard and focus behavior, narrow layouts, both themes, and safe rendering of imported content.
- `node --check src/app.js` for JavaScript changes. Use a browser when available for affected user flows.
