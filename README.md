# TINY HAVOC

**Grab. Blast. Last.**

A top-down toy-car combat racing prototype.

## Run locally

```bash
npm ci            # install dependencies
npm run dev       # dev server with hot reload
npm run ci        # typecheck + build + Playwright smoke test
```

## Structure

```
src/
  core/      game state, loop, input, canvas, math, particles
  scenes/    menu, race, results
  vehicles/  cars and their physics
  weapons/   bullets, mines, oil, pickups
  powerups/  boosts
  maps/      arenas and environment
  ai/        rival cars
  ui/        HUD, DOM helpers, styles
  audio/     sounds and music
  platform/  CrazyGames integration
  assets/    sprites and other resources
tests/       Playwright smoke tests
```

## Workflow

- All changes go through a pull request into `main`; direct pushes are blocked.
- CI (`.github/workflows/ci.yml`) runs typecheck, build and the smoke test on every PR; screenshots are uploaded as an artifact.
- A PR can be merged (by Artem or an AI agent) only when CI is green.
- After merge, `.github/workflows/pages.yml` builds `dist/` and deploys it to GitHub Pages.

## Controls

- WASD / arrow keys: steer and drive
- Space: fire
- E: pick up a nearby weapon
- Shift: boost
- Touch controls are available on mobile

## Prototype scope

This first playable slice establishes the overhead camera, toy-car look, arena, rival cars, shooting, pickups, score and hull points. Multiplayer, full weapon behavior, track variety, audio and CrazyGames SDK integration are not implemented yet.
