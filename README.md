# Questionnaire Practice Tool

A static browser app for importing question banks, creating questionnaires, and practicing with them. Question data is stored as JSON and can cover any subject.

## Run locally

Open [src/index.html](src/index.html) in your browser and select a questionnaire JSON file from `src/questionnaires/` using the file picker. The French interface labels the picker “Ouvrir questions.json”. The quiz and answer key work offline. Embedded images render offline, while image URLs and external references require internet access.

A multiple-choice answer is correct when you select every correct option and no extra options. For questions with inline menus, every menu must match its source answer. Your selections persist across pages until you reload. Audit badges show evidence about the answer key's accuracy or current applicability. Scoring follows the questionnaire's source answer key.

## Create or import a questionnaire

Questionnaires can be created from PDFs, spreadsheets, delimited text files, or web pages. Questions can include Markdown formatting and fenced code, images, and inline dropdowns within configuration text. Preserve the source wording, order, answer key, explanations, and provenance when creating a questionnaire in its own JSON file under `src/questionnaires/`. Use a distinct filename for each new questionnaire so an existing bank remains intact. See the [JSON format instructions](.github/instructions/json.instructions.md) for image and menu details.

The JSON format is documented in [the questionnaire schema](src/questionnaires.schema.jsonc). For a command-line check, install `jsonschema` in your Python environment with `python -m pip install jsonschema`, then run:

```sh
python scripts/validate_questionnaire.py src/questionnaires/<questionnaire>.json
```

The validator checks the schema, unique question and option IDs, and whether every correct answer identifies an option on the same question.

## Use Bob

- **GitHub Copilot in VS Code:** Open the workspace, select the Copilot harness, and choose **Bob** from the agent picker. The specialist agents can also be selected individually.
- **Codex:** Start a session at the workspace root and ask “Act as Bob using `$coordinate-questionnaire` and delegate to the configured specialists.” The session agent can orchestrate directly. If you spawn the Bob profile as a subagent, it hands assignments back to the main session when nested delegation is unavailable.

Both use the [shared skills](.agents/skills/) and [project instructions](AGENTS.md). Model availability depends on your client and subscription. Copilot profiles restrict tools by role. Codex roles inherit session permissions and MCP access, and their profiles disable supported capabilities where practical. The import and audit workflows use built-in tools and require web access for online sources.

## Changelog

### 2026.12.12.1

- Split the JavaScript into files by responsibility while retaining classic deferred scripts and the no-build local-file workflow.

### 2026.12.12

- Added a settings panel for the theme and a saved auto-scroll preference, synchronized across tabs; auto-scroll is skipped for questions with audit findings.

### 2026.12.07

- Added Markdown, images, and inline dropdowns in configuration questions.
- Added PDF question preparation guidance and documented that all inline menus must be answered correctly.

### 2026.12.06.2

- Added the app favicon.

### 2026.12.06.1

- Added an incorrect-answer review mode that resets answers for retry and keeps unresolved mistakes available.

### 2026.12.04.0

- Documented the reusable questionnaire workflow and validation steps.
- Clarified that each imported or created questionnaire should use its own file.
