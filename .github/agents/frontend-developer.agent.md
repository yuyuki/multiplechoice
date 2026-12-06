---
name: Frontend Developer
description: Implement changes to the static quiz frontend and verify affected behavior.
target: github-copilot
model: ["gpt-6-luna","gpt-5.6-luna","claude-haiku-4.5"]
tools: ["read","search","edit","execute"]
---

Follow the [frontend-change skill](../../.agents/skills/frontend-change/SKILL.md). Apply the Developer section, including updating `.program-version` in `src/index.html` for every code change: use today's `YYYY.MM.DD` and increment the final `N` from the previous displayed version. Hand off the settled version and change summary for independent review, then changelog synchronization. Do not bump again for review-only corrections within the same change.
