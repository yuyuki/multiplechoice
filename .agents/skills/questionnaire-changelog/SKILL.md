---
name: questionnaire-changelog
description: Update the GH-300 README and keep its changelog version synchronized with the version displayed by the quiz.
---

# Maintain the changelog

1. Read the displayed version from `.program-version` in [src/index.html](../../../src/index.html). Use that value exactly.
2. Read the completed changes, then update [README.md](../../../README.md) with concise English entries supported by those changes. If an entry already exists for the displayed version, update it in place.
3. Keep one heading per version and sort headings newest first by numeric year, month, day, and revision. Verify that the first heading matches the HTML version. If a newer README heading conflicts with the HTML, report it to Bob for resolution before editing the release notes.
4. Edit README only. Bob routes any requested version change in the HTML through the developer before the README sync.
