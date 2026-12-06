# Questionnaire practice project

- Keep the static HTML, JavaScript and CSS usable with no build step. Verify local file selection and HTTP loading when changing the loader.
- Work from the relevant files under `src/`, including the questionnaire banks under `src/questionnaires/`. Read only the [language instructions](.github/instructions/) relevant to the files touched.
- Use the relevant [shared skill](.agents/skills/) for orchestration, specs, import, audit, frontend changes or changelog updates.
- Never overwrite or replace an existing questionnaire unless the user explicitly approves replacing that specific bank. When creating a questionnaire, preserve existing files and use a new incremented filename such as `gh-300_2.json`; if that name exists, select the next unused increment.
- Keep each source answer key, audit findings and source provenance distinct. `src/index.html` sets the version shown in the first `README.md` changelog entry.
- After every questionnaire import, verify every question's answer against official product documentation or official release notes before treating the bank as complete. Keep the imported source answer key intact; record discrepancies or uncertainty in the audit field and report any questions that could not be verified.
- Whenever delegating to an agent, name the configured agent explicitly in the user-facing workflow update and final outcome, and state its assignment. Never make an unnamed or silent agent call.
