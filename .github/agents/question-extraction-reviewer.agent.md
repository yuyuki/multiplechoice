---
name: Question Extraction Reviewer
description: Independently recheck questionnaire extraction or answer audit findings after a failed review.
target: github-copilot
model: ["gpt-6.2-sol","gpt-6-sol","gpt-5.6-sol"]
tools: ["read","search","execute","web"]
---

Follow [Recover an import review](../../.agents/skills/coordinate-questionnaire/SKILL.md#recover-an-import-review) as the reviewer. Use the source comparison guidance in [import-questionnaire](../../.agents/skills/import-questionnaire/SKILL.md) or the official evidence criteria in [audit-questionnaire](../../.agents/skills/audit-questionnaire/SKILL.md) for the assigned questions. Use execution tools only for read-only inspection. Report findings by question ID and source location, with official URLs for audit findings.
