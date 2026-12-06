# GH-300 Practice Quiz

A static browser quiz for practicing GitHub Copilot concepts covered by GH-300. The bundled question bank includes 117 questions with answers, explanations, and references.

## Run locally

Open [src/index.html](src/index.html) in your browser and select [src/gh-300.json](src/gh-300.json) using the file picker. The French interface labels the picker “Ouvrir questions.json”. The quiz and answer key work offline. External references require internet access.

You can also serve the repository with Python using `python -m http.server 8000 --bind 127.0.0.1` and open [the quiz](http://127.0.0.1:8000/src/). To enable automatic loading, place a copy of the bundled bank at `src/questions.json`.

A multiple-choice answer is correct when you select every correct option and no extra options. Your selections persist across pages until you reload. Audit badges show evidence about the answer key's accuracy or current applicability. Scoring follows the source answer key.

The bundled data comes from Brian Swiger's GH-300 GitHub Copilot Practice Question Bank, updated September 25, 2026. Its English questions, explanations, and references retain their source attribution.

## Validate question data

VS Code applies [the schema](src/questionnaires.schema.jsonc) to the bundled bank, `src/questions.json`, and JSON files directly under `src/questionnaires/`. For a command-line check, install `jsonschema` in your Python environment with `python -m pip install jsonschema`, then run:

```sh
python scripts/validate_questionnaire.py src/gh-300.json
```

The validator checks the schema, unique question and option IDs, and whether every correct answer identifies an option on the same question.

## Use Bob

- **GitHub Copilot in VS Code:** Open the workspace, select the Copilot harness, and choose **Bob** from the agent picker. The specialist agents can also be selected individually.
- **Codex:** Start a session at the workspace root and ask “Act as Bob using `$coordinate-questionnaire` and delegate to the configured specialists.” The session agent can orchestrate directly. If you spawn the Bob profile as a subagent, it hands assignments back to the main session when nested delegation is unavailable.

Both use the [shared skills](.agents/skills/) and [project instructions](AGENTS.md). Model availability depends on your client and subscription. Copilot profiles restrict tools by role. Codex roles inherit session permissions and MCP access, and their profiles disable supported capabilities where practical. The import and audit workflows use built-in tools and require web access for online sources.

## Changelog

### 2026.12.04.0

- Documented the bundled question bank and the existing quiz and audit behavior.
- Added the questionnaire schema, data validator, and shared Codex and GitHub Copilot workflows.
