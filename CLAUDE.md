# Rules for AI agents working on TINY HAVOC

- TypeScript strict only; no plain JS files in `src/`.
- Keep code in the folder that owns it (see README "Structure"). New system, new module; `src/main.ts` only wires things.
- Never push to `main`. Work on a branch (`feat/...`, `fix/...`, `chore/...`), open a PR into `main`.
- Before pushing run `npm run ci` (typecheck, build, Playwright smoke test).
- An agent may merge its PR only when the `check` job is green. Use squash merge.
- Merge to `main` deploys to GitHub Pages automatically; don't run the deploy by hand.
- Build output must use relative paths (Vite `base: './'`), the game also runs inside the CrazyGames iframe.
