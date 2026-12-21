# Karthik Vana — portfolio

React, Vite, Three.js, GSAP ScrollTrigger and a same-origin Vercel function. The review branch is `review/signal-to-learning`. Its starting point is `9d036a2` on `main`. No deployment is required for local review.

## Run locally

Use Node 24 and npm. Run these commands in the directory containing this file.

```sh
npm ci
npm run dev
```

The quick answers, portfolio and all navigation work without external AI access. For live answers, create a **fresh** restricted Groq key and set `GROQ_API_KEY` in an ignored `.env.local` file or the server environment. Restart Vite after changing it. Avoid the VITE_ prefix for any credential. The example file contains no key. Never paste credentials into shell history or commit environment files.

## Build and verify

```sh
npm run lint
npm run build
npm test
npm audit
npx playwright install chromium firefox webkit
npm run test:browser
npm run preview
```

The browser suite starts and closes its own local production preview. Use `npm run test:browser -- chromium` for one engine. The media checks need working codecs. The test suite uses synthetic replies for provider errors and retry, and a synthetic recognition event for microphone input. It never submits a real contact message. The production build must exist before the browser tests. To view only the website, use the HTTP URL printed by Vite.

## Deploy a preview on Vercel

1. In the Vercel project linked to `karthik-vana/portfolio-v`, confirm the production branch stays `main`. Use the Vite preset, the repository root, Node 24, `npm ci`, `npm run build` and output directory `dist`. Deploy the repository so Vercel also builds the function in `api/chat.js`. Uploading only the static output omits Nova’s backend.
2. Revoke any previously shared credential in the [Groq console](https://console.groq.com/keys). Under Project Settings → Environment Variables, set a new **sensitive** `GROQ_API_KEY` in **Preview**, optionally scoped to this branch. Remove obsolete client-prefixed Groq variables from the preview scope. The optional server variable `GROQ_MODEL` defaults to `openai/gpt-oss-120b`. Check [current plan limits](https://console.groq.com/docs/rate-limits) and project model permissions.
3. When ready to publish the branch for review, run the following in the Git checkout. The archive alone has no Git remote or history.

   ```sh
   git switch review/signal-to-learning
   git push -u origin review/signal-to-learning
   ```

   With Git integration enabled this creates a preview. If needed, use the Vercel CLI from the linked project with `vercel deploy --target=preview`. Keep production promotion disabled. Redeploy the preview after changing variables.
4. Open the preview URL on a phone and desktop. Verify the first film, consent-based footsteps and replay, reversible scroll, every project, PDF downloads, contact paths, and a microphone permission prompt on HTTPS. In Nova, try “Where did Karthik do his research fellowship?” and “What did he design there?” Check the POST to `/api/chat` for streamed text. Verify the browser sends no Groq authorization header. The retired endpoint returns 410.
5. Review the restricted credential links and project claims before approval. For a later production cutover, configure a separate production secret and a shared edge limit for POST requests to `/api/chat`. Merge only after accepting the preview. Keep the previous deployment available for rollback.

See [Vercel environments](https://vercel.com/docs/deployments/environments), [Node functions](https://vercel.com/docs/functions/runtimes/node-js) and [Groq security guidance](https://console.groq.com/docs/production-readiness/security-onboarding).

## Maintenance

- Edit `src/profile.js` for education, experience, research, skills, credentials, projects and social destinations. The site and Nova share this record. The document references are in `public`. Do not change case or spaces in their filenames.
- `src/faq.js` covers common questions without credentials. `api/chat.js` sets the system context, validates only alternating visitor and assistant turns, limits input and reply length, cancels disconnected requests and streams text as newline-delimited JSON. The browser sends at most five recent turns. There is no conversation database. Browser voice recognition can use the browser vendor’s speech service.
- The in-memory throttle admits eight API requests per minute per client address per warm instance. It resets when instances recycle and cannot enforce a global budget. Configure Vercel Firewall or a shared limiter for higher traffic. Live replies depend on provider quotas. Inspect any unexpected provider failures on the server without logging credentials, prompts or visitor content.
- `src/scene/instrument.js` builds one on-demand WebGL scene. `GalaxyBackground.jsx` keeps the historical import path for progressive enhancement. `useLenis.js` now contains native-scroll and visibility hooks. No wheel or touch interception is needed. The 2D schematic is available without WebGL and defaults on for reduced motion and constrained devices.
- Hero recordings, audio and wallpapers keep the original filenames. Small WebM copies, stills and a cropped orb loop live under `public/media`. The four featured project illustrations were extracted from page 2 of the supplied portfolio. Maintain the original files alongside derivatives. All original public file digests are in `tests/public.json`.
- The legacy files `build.txt`, `tailwind.config.js` and `postcss.config.js` retain their paths. `build.txt` is a historical design note. The current UI uses authored CSS and self-hosted fonts. TTS is removed. `api/tts.js` only returns HTTP 410 to old clients.
- The eight original and updated project destinations use the owner’s GitHub repositories. The telecom and credit systems each have one entry under the updated name. Avoid adding accuracy or latency figures until the experiment, dataset and evaluation protocol are verified.
