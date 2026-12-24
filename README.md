# TINY HAVOC

**Grab. Blast. Last.**

TINY HAVOC is an arcade combat racer starring miniature toy cars. Eight drivers compete on a closed circuit over four laps. The goal is to finish first; shooting and power-ups add chaos along the way.

## Current playable prototype

The first race prototype includes:

- Ten distinct toy-car SVG sprites in `src/assets/cars/`.
- One closed canyon-style circuit with asphalt, red-and-white curbs, a start/finish line and trackside scenery.
- Eight cars on the grid: the player and seven AI rivals.
- Four-lap race progression and position/lap HUD.
- Basic shooting that slows a hit rival.
- Desktop keyboard and mobile touch controls.
- A race-end screen and restart flow.

This is an early gameplay slice. AI racing lines, collisions, weapons, balancing, sound, multiple tracks and CrazyGames integration still need iteration. The current shooting implementation is intentionally simple and is a prototype, not the final weapon system.

## Car roster

| Car | Visual identity |
| --- | --- |
| **Speedster** | Red sports car with white racing stripes |
| **Racer** | Blue modern racing coupe |
| **Bandit** | Yellow muscle car |
| **Tank** | Green off-road truck |
| **Nightrider** | Purple futuristic racer |
| **Drifter** | White-and-orange performance car |
| **Pirate** | Turquoise pirate-themed car |
| **Cute** | Pink car with playful heart details |
| **Rebel** | Dark sports car with red accents |
| **Military** | Olive utility vehicle |

## Core game vision

- Eight participants race on a defined, closed track.
- Races last three to four laps.
- The winner is the first driver to complete the required laps.
- Drivers can fire while driving and collect weapons or power-ups.
- Carry one active weapon at a time.
- Track themes should make the cars feel like toy vehicles in an oversized world: a bedroom floor, miniature canyon, sandy castle route or snowy course.
- The game should be readable and fun on desktop and mobile browsers.

## Controls

- WASD / arrow keys: steer and drive.
- Space: fire.
- Shift: boost.
- Mobile: on-screen steering, fire and boost buttons.

## Run locally

```bash
npm ci
npm run dev
npm run ci
```

## Project structure

```
src/
  core/      game state, loop, input, canvas, math, particles
  scenes/    menu, race, results
  vehicles/  cars and rendering
  weapons/   projectiles and pickups
  powerups/  boosts
  maps/      tracks and environments
  ai/        rival cars
  ui/        HUD and styles
  audio/     sounds and music
  platform/  CrazyGames integration
  assets/
    cars/    ten individual toy-car SVG sprites
tests/       Playwright smoke tests
```

## Workflow

- All changes go through a pull request into `main`; direct pushes are blocked.
- CI (`.github/workflows/ci.yml`) runs typecheck, build and the smoke test on every PR.
- After merge, `.github/workflows/pages.yml` builds `dist/` and deploys it to GitHub Pages.
