# TINY HAVOC

**Grab. Blast. Last.**

TINY HAVOC is an arcade combat racer starring miniature toy cars. Eight drivers compete on a closed circuit over four laps. The goal is to finish first; shooting and power-ups add chaos along the way.

## Current game

A complete single-track arcade combat-racing game is playable in the browser. The current release focuses on one stadium-shaped circuit and a four-lap championship race.

## Current playable build

The first race prototype includes:

- Ten detailed 3D toy cars built in code, each with its own body, paint job and parts.
- One closed stadium-style circuit (about 825 m, road 26 m wide): two long straights, two U-turns, a gentle S on the back straight, curbs, guardrails, cliffs and forest.
- Arcade driving with progressive steering, road assist, car contact and rail sliding.
- Low chase camera, coloured exhaust flames, explosions, `?` crates and a minimap.
- Garage in the menu: ten cars, free repainting, a sticker shop for the hood and doors. Coins come from race results and hits and are saved in the browser.
- Automatic quality: slow devices get lower resolution and no shadows.
- Phones play in landscape: an upright phone is asked to rotate.
- Eight cars on the grid: the player and seven AI rivals.
- Four-lap race progression and position/lap HUD.
- Blaster fire, collectible rocket ammo and deployable oil mines.
- Weapon crates that respawn around the circuit.
- AI rivals that race, fire back and finish the event.
- A three-second race countdown, two-row starting grid, car jostling and off-road speed penalty.
- Desktop keyboard and mobile touch controls.
- A race-end screen and restart flow.

The game is intentionally scoped to one polished circuit. Additional tracks and platform integrations are outside this release.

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

| Action | Desktop | Phone |
| --- | --- | --- |
| Steer | A / D or left / right arrows | Left button under the left thumb, right button under the right |
| Gas | W or up arrow | Automatic |
| Brake, reverse | S or down arrow | BRAKE |
| Fire | Space | FIRE |
| Boost | Shift | BOOST |

## Run locally

```bash
npm ci
npm run dev
npm run ci
```

## Project structure

```
src/
  core/      renderer, camera, loop, input, state, math, effects
  scenes/    menu, race, results
  vehicles/  car roster, physics, 3D bodies and paint
  garage/    coins, saved looks, stickers
  weapons/   projectiles and pickups
  powerups/  boost
  maps/      track layout and scenery
  ai/        rival cars
  ui/        HUD and styles
  audio/     sounds and music
  platform/  CrazyGames integration
  assets/    images and models (`cars/` holds the old SVG sprites, not used by the 3D game)
scripts/     project rules check
tests/       Playwright smoke tests
```

Which code belongs where, and the rules for AI agents: [AGENTS.md](AGENTS.md).

## Workflow

- All changes go through a pull request into `main`; direct pushes are blocked.
- CI (`.github/workflows/ci.yml`) runs typecheck, build and the smoke test on every PR.
- After merge, `.github/workflows/pages.yml` builds `dist/` and deploys it to GitHub Pages.
