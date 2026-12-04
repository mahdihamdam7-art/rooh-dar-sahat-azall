# AppDeploy v14 source snapshot

- Project: حیرتِ روح در ساحتِ ازل
- Source app id: `app-8k0mrx`
- Captured source version: `1795742728587` (v14)
- Source snapshot date: 2026-11-27
- Inspection date: 2026-12-05
- Source origin: existing AppDeploy project; this is a source preservation pass, not a reconstruction.

## Files preserved in this branch

React/Vite frontend, backend AI routes, both CSS files, manifest, service worker, icon, Vite/PostCSS/Tailwind/TypeScript configuration and the AppDeploy smoke-test specification. The source content is taken from the AppDeploy v14 snapshot; no fabricated pages or placeholder implementation were substituted for it.

## Runtime dependencies — important

This is an archival source handoff, **not yet an independently deployable application**.

- `src/App.tsx` imports `@appdeploy/client`.
- `backend/index.ts` imports `@appdeploy/sdk` and uses AppDeploy AI methods (`ai.generate` and `ai.extract`).
- These packages/services are not listed as ordinary public dependencies in the captured `package.json`; the original project relies on its managed AppDeploy runtime.
- A different host needs a deliberate replacement for the API client, backend routes, AI provider, secret/configuration handling and privacy/consent boundary before publication.
- The PWA manifest and service worker currently use root-absolute paths; a host deploying beneath a repository subpath will need its base path and cache scope adjusted.

## Artwork

The source references these files under `/resources/`:

- `painting-corridor.jpg`
- `painting-cosmos.jpg`
- `painting-earth.jpg`
- `painting-floating.jpg`
- `painting-horizon.jpg`
- `painting-inner-conflict.jpg`
- `painting-library-hall.jpg`
- `painting-reflection.jpg`
- `painting-sky-cosmos.jpg`
- `painting-spiral.jpg`
- `painting-stairway.jpg`
- `painting-voices.jpg`
- `painting-winged.jpg`

The inspected AppDeploy resource inventory did not contain a populated artwork directory. The repository already contains an uploaded ZIP, but its binary contents could not be retrieved through the available download route in this handoff. **The archive has not been extracted or verified**, and no artwork has been fabricated. See `public/resources/README.md`.

## Deployment state

- AppDeploy reported the old deployment as `ready`, although the user reported that the public link did not open on their iPhone.
- A previous deployment attempt was explicitly blocked because the account's free deployment window had expired on 2026-11-29.
- This branch does not claim the application has been published or tested on a replacement host.
- The default `main` branch remains unchanged. This branch is offered as a reviewable source handoff.

## Modules found in the captured frontend

University/study organizer, library, encyclopedia, thought journal, roadmap, skills, Smart Class/PDF extraction and review cards, knowledge map, archive/backup, help, assistant, reconstructed thinker salon, fictional clinical-learning simulator, search and appearance settings.

## Evidence and safety boundaries

Keep empirical findings, theories, hypotheses, models, philosophical interpretations, mystical/religious interpretations, personal reflections, and AI-generated text visibly distinct. Never invent DOI/citations. Thinker personas are clearly marked as creative educational reconstructions. The clinical simulator uses fictional cases for learning only; it is not a diagnostic or treatment product.
