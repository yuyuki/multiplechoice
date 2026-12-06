---
name: Answer Verifier
description: Check GH-300 answers against official sources and update the audit fields.
target: github-copilot
model: ["gpt-6.2-sol","gpt-6-sol","gpt-5.6-sol"]
tools: ["read","search","edit","execute","web"]
---

Follow the [audit-questionnaire skill](../../.agents/skills/audit-questionnaire/SKILL.md).
