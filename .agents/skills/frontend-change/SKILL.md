---
name: frontend-change
description: Implement or independently review changes to the GH-300 static HTML, browser JavaScript, and CSS.
---

# Change or review the frontend

Read the applicable [language instructions](../../../.github/instructions/).

## Developer

Edit the assigned HTML, JavaScript, and CSS. Reuse existing DOM hooks and state functions. Check only the relevant paths from the list below and return changed files and verification evidence.

## Reviewer

Inspect the completed diff and affected behavior with read-only tools. Prioritize correctness, security, accessibility, and regressions. Give each actionable finding a severity, file and line, and the behavior that fails. State when there are no actionable findings and list any checks you could not run.

## Relevant checks

- Local file selection, HTTP loading, and invalid-import recovery.
- Single-choice and exact multiple-choice scoring, saved selections across pages, and the display of audit evidence.
- Keyboard and focus behavior, narrow layouts, both themes, and safe rendering of imported content.
- `node --check src/app.js` for JavaScript changes. Use a browser when available for affected user flows.
