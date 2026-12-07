---
name: frontend-change
description: Implement or independently review changes to the GH-300 static HTML, browser JavaScript, and CSS.
---

# Change or review the frontend

Read the applicable [language instructions](../../../.github/instructions/).

## Developer

Edit the assigned HTML, JavaScript, and CSS. Reuse existing DOM hooks and state functions. For every code change, update `.program-version` in `src/index.html` using the daily version rule below. Do not bump again for review-only corrections within the same change. Check only relevant paths from the list below and report changed files, the version, and verification evidence.

- Use `YYYY.MM.dd` for the first version of the day.
- Use `YYYY.MM.dd.1` for the second version of the same day. Increment the suffix for each subsequent version that day.
- Start with the date alone when the day changes. For example, after `2026.12.07`, `2026.12.07.1`, and `2026.12.07.2`, the first version on the following day is `2026.12.08`.

## Reviewer

After the developer completes implementation and version bump, independently inspect the complete diff and affected behavior with read-only tools. Confirm the displayed version follows the daily version rule, including the suffix for the current day's revision. Prioritize correctness, security, accessibility, and regressions. Give each actionable finding a severity, file and line, and the behavior that fails. Route findings to the developer and review the corrections. State when there are no actionable findings and list any checks you could not run.

## Release handoff

After implementation and review settle, hand the complete change summary and displayed version to `changelog-maintainer`. It updates the README changelog and verifies that its first version heading matches `src/index.html`. The version bump belongs to the developer; the changelog maintainer synchronizes release notes only after that value is settled.

## Relevant checks

- Local file selection, HTTP loading, and invalid-import recovery.
- Single-choice and exact multiple-choice scoring, saved selections across pages, and the display of audit evidence.
- Keyboard and focus behavior, narrow layouts, both themes, and safe rendering of imported content.
- Rich-content questions with fenced code, an embedded image, and multiple menus inside a configuration. Check indentation, menu order, validation after every menu has a selection, feedback for each menu, and restored selections across pages. Check Markdown with raw HTML disabled and offline use of the bundled renderer.
- `node --check src/app.js` for JavaScript changes. Use a browser when available for affected user flows.
