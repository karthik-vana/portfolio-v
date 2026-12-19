# Karthik Vana · From signals to systems

A React portfolio with a scroll-linked Three.js camera and WebGL2 point field. The scene evolves from an electrical signal into four project illustrations. The controls use native anchors and disclosures. The artwork is illustrative and contains no customer data.

## Local development

Use Node 24 LTS. Install with `npm ci`, then run `npm run dev`. Build with `npm run build` and inspect the result with `npm run preview`. Vite and the Vercel function use the same server handler.

Copy `.env.example` to `.env.local` if you have a Groq key. In Vercel, configure the following separately for Preview and Production. Never use a client-prefixed key or commit a local environment file.

- `GROQ_API_KEY` enables server-side chat.
- `GROQ_MODEL` defaults to `openai/gpt-oss-120b`. Check account availability and [Groq limits](https://console.groq.com/docs/rate-limits) before rollout.

Without a key the interface uses a labelled local portfolio lookup. The browser keeps the last turns in memory until the visitor clears or reloads. Only the last nine messages go to the server. Dictation uses browser speech recognition when supported and requires a separate send action. The browser or OS may use its own speech service.

The API limits body size, message roles and length. It filters streamed events and returns generic errors. The short per-IP limit is local to each warm function instance. Configure a shared Vercel Firewall limit if strict cross-instance enforcement is required. Rotate any previous browser-prefixed credential and remove outdated variables from Vercel. Do not reuse a key that may have been bundled.

## Maintenance

- Edit public facts in `src/portfolio.js` and `src/certifications.js`. Update the contextual selection in `src/knowledge.js` when introducing new topics. Do not publish model scores without comparable validation evidence.
- Regenerate the download with `node scripts/resume.js` after installing Playwright Chromium. Check the resulting one-page PDF. The earlier résumé and original media are preserved in public for existing URLs.
- `src/scene/field.js` defines seed data and shaders. `mount.js` owns the GPU buffer, camera, resizing, animation, suspension and disposal. The static WebP frames mirror each phase for reduced motion, data saving and unavailable WebGL.
- `build.txt` is an archived design brief. The build uses Vite and `vercel.json`.
- Deploy a branch preview through the connected Vercel project. Validate its chat environment before promoting it. Production is independent of this branch.

## Tests

Run `npm run lint`, `npm test`, `npm audit` and `npm run build`. Install browser binaries with `npx playwright install chromium firefox webkit`, then run `npx playwright test`. Set `BROWSER_CHANNEL=chrome` to use installed Chrome. Optionally set `TEST_URL` to an accessible preview deployment. Browser tests intercept model requests to avoid spending quota. They cover navigation, projects, the CV, chat, layout, accessibility and WebGL fallback.

