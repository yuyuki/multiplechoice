---
name: questionnaire-changelog
description: Update the GH-300 README and keep its changelog version synchronized with the version displayed by the quiz.
---

# Maintain the changelog

1. The version format is `YYYY.MM.DD.N`. For each code change, the frontend developer sets the date to the current date and increments the final revision number by one from the previous displayed version. The developer updates `.program-version` in [src/index.html](../../../src/index.html); the changelog maintainer never changes the HTML version.
2. For code changes, sync the changelog after implementation and independent frontend review are complete. For a changelog-only correction, use the current displayed version without requiring a code change, version bump, or frontend review. Read `.program-version` in [src/index.html](../../../src/index.html) and use that value exactly in either case.
3. Read the completed changes, then update [README.md](../../../README.md) with concise English entries supported by those changes. If an entry already exists for the displayed version, update it in place.
4. Keep one heading per version and sort headings newest first by numeric year, month, day, and revision. Verify that the first heading matches the HTML version. If a newer README heading conflicts with the HTML, report it to Bob for resolution before editing the release notes.
5. Edit README only. Report the exact version synchronized and the heading comparison result.
