# TINY HAVOC

**Grab. Blast. Last.**

TINY HAVOC is an arcade **combat racing** game starring small, stylized toy cars. Eight drivers compete on compact, closed race tracks. The goal is to finish first, but getting there is messy: drivers can shoot at rivals, collect weapons and power-ups, and use the track to gain an advantage.

> **Core idea:** race first, fight while racing. TINY HAVOC is not an endless driving arena or a free-roam shooter.

## Game vision

Each match is a proper race:

- **8 cars** take part in one race: the player and seven rivals.
- Cars line up on a **starting grid** and race around a defined, closed circuit.
- A race lasts **3–4 laps**.
- The winner is the driver who crosses the finish line first after completing the required laps.
- Drivers can attack one another while driving. Combat adds chaos and tactical choices, but destroying rivals is not the main objective.
- The track contains weapon and power-up pickups, boost opportunities, hazards and obstacles.
- The game should be easy to pick up, fast-paced and readable, with short, exciting races.

## Race tracks

Tracks are a central part of the game, not an optional arena around which cars can drive endlessly.

Every track should have a clear route and race structure:

- A visible start/finish line and a defined direction of travel.
- A closed circuit with straights, corners, turns and different racing lines.
- Track boundaries that keep the race focused on the route.
- Distinct visual themes and recognizable landmarks.
- Pickups, hazards and obstacles placed to create interesting decisions without making the route confusing.
- A minimap or track overview so players can understand the circuit and the positions of the racers.

Possible environments include a toy-racing circuit across a child's bedroom floor, a sandy route around miniature castles, or a snowy course marked by oversized footprints. The surroundings should make the cars feel small, like toy vehicles racing through a much larger world.

## Cars

Cars should look like expressive, miniature toy vehicles rather than realistic simulation cars. They need clear silhouettes, bold colors and recognizable details. Different models can have different driving characteristics.

Initial car concepts:

| Car | Visual identity | Gameplay direction |
| --- | --- | --- |
| **Speedster** | Classic red sports car | Balanced all-rounder |
| **Racer** | Modern blue racing coupe | High top speed |
| **Bandit** | Yellow muscle car | Strong acceleration |
| **Tank** | Chunky green off-road vehicle | High durability, heavier handling |
| **Nightrider** | Purple futuristic car | Agile, responsive handling |
| **Drifter** | White-and-orange performance car | Strong cornering and drifting |
| **Pirate** | Turquoise car with playful pirate styling | Distinctive themed option |
| **Rebel** | Dark aggressive sports car | Combat-oriented character |

These are initial design directions, not final balance specifications. Exact stats and abilities should be tuned through playtesting. Cars should remain visually distinct and fair to race.

## Combat and pickups

Combat happens **during the race**. Players should be able to keep driving, steer around corners and attack rivals without switching into a separate battle mode.

Planned mechanics:

- Shoot at opponents while driving.
- Collect weapons and power-ups placed around the track.
- Carry **one active weapon at a time**.
- Pick up a different weapon when available, replacing or dropping the current one according to the final control design.
- Use temporary boosts to gain speed or recover position.
- Avoid or use track hazards such as mines and oil slicks.

Possible pickup types:

- **Weapons:** projectiles and other attacks with different tactical uses.
- **Boost:** a temporary speed increase.
- **Mine:** a hazard that can slow down or disrupt a rival.
- **Oil slick:** makes the track slippery for cars that drive over it.

The weapon set, effects, cooldowns and balancing are subject to prototyping. Attacks should create opportunities and disruption, not make driving or racing irrelevant.

## Camera and visual style

- Use an elevated overhead or slightly angled camera.
- Keep the player's car, nearby rivals and upcoming track readable.
- Show enough of the road ahead to make steering and combat possible.
- Use a colorful, polished, toy-scale art direction with exaggerated proportions and clear effects.
- Communicate important events clearly: hits, damage, pickups, boosts, lap changes and race position.

The camera should support racing on a defined track. It should not create the impression of an endless open arena.

## Race HUD

The in-race interface should communicate the essentials without covering the track:

- Current position, for example **3 / 8**.
- Current lap and total laps, for example **2 / 4**.
- Speed or boost state where useful.
- Current weapon and pickup feedback.
- Health or vehicle condition, if damage is part of the selected race rules.
- A minimap showing the circuit and the racers' positions.

## Controls and platforms

The game is intended for both desktop and mobile browsers.

**Desktop (initial control proposal)**

- WASD / arrow keys: steer and drive.
- Space: fire.
- E: pick up or interact with a nearby weapon.
- Shift: boost.

**Mobile**

- On-screen steering controls.
- Dedicated fire and boost buttons.
- Controls should be comfortable to use with thumbs and should not obscure the racing view.

Controls may be adjusted as the driving model and combat systems evolve.

## Core match flow

1. Select a car.
2. Enter a race with eight participants.
3. Start from the grid.
4. Race the closed circuit and complete the required 3–4 laps.
5. Collect pickups, use boosts and attack rivals while maintaining racing position.
6. Cross the finish line.
7. Show the final standings and race result.

## Development priorities

A sensible implementation order is:

1. **Track racing foundation:** one complete closed circuit, start grid, checkpoints, lap counting and finish detection.
2. **Driving feel:** responsive acceleration, steering, braking, collisions and readable camera behavior.
3. **Eight-car race:** player plus seven AI opponents that follow the track and compete for position.
4. **Race HUD:** position, lap counter, minimap and race state.
5. **Combat:** firing, projectiles, hit feedback and basic vehicle damage or disruption.
6. **Pickups:** weapons, boosts, mines and oil slicks.
7. **Car variety:** distinct models and balanced driving characteristics.
8. **Presentation:** polished toy-car visuals, effects, sound and themed tracks.
9. **Mobile and platform polish:** touch controls, performance and CrazyGames SDK integration.

The first strong milestone is a complete, replayable race on one track with eight cars, several laps, a finish condition and basic shooting. More tracks, weapons and car variety can follow.

## Out of scope for the core concept

- An endless world with no start, finish or lap structure.
- Free-roam driving as the main game mode.
- A stationary arena shooter where racing is secondary.
- Making destruction the primary win condition.

The defining experience is **a competitive circuit race with combat happening along the way**.

## Current prototype status

The repository contains an early playable prototype. It is a technical starting point for experimentation, not yet the complete game described above. The full race structure, finished circuit system, eight-car competition, complete combat and pickup behavior, multiple tracks, audio and CrazyGames integration remain development work. The roadmap above describes the intended direction; it should not be read as a claim that every feature is already implemented.

## Run locally

```bash
npm ci            # install dependencies
npm run dev       # dev server with hot reload
npm run ci        # typecheck + build + Playwright smoke test
```

## Project structure

```
src/
  core/      game state, loop, input, canvas, math, particles
  scenes/    menu, race, results
  vehicles/  cars and their physics
  weapons/   bullets, mines, oil, pickups
  powerups/  boosts
  maps/      tracks and environments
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
