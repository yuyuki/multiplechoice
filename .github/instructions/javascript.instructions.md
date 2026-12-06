---
applyTo: "src/**/*.js"
---

# JavaScript

- Keep browser-native JavaScript and the existing no-build entry point. Give each function one responsibility and keep data validation, UI state, and DOM rendering distinct.
- Reuse the existing helpers and state model. Keep error paths explicit and preserve usable state after an invalid import.
- Treat imported content as untrusted. Render text with `textContent` or DOM nodes and allow only validated HTTP(S) links. Avoid `innerHTML` for imported content and avoid dynamic code execution.
- Preserve older compatible imports, exact-set scoring, and selections across pages when touching those paths. Run `node --check src/app.js` and exercise changed behavior in the browser when available.
