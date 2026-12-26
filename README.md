# TINY HAVOC

**Grab. Blast. Last.**

Play: https://artemfuchko.github.io/tiny-havoc/ or in Telegram: https://t.me/tiny_havoc_bot

## Concept

TINY HAVOC is an arcade combat race of toy cars. Eight tiny machines fight over a few laps, and speed alone does not win: every car has its own weapon, its own super attack and its own way to the finish line. First place is the best place in the race and the most dangerous one.

**Eight cars, always.** Every race starts with the same eight cars. You pick one, bots take the other seven. In the future online mode players choose in the order they joined, and bots fill what is left. No car appears twice, so you always know who you are up against.

**You can read a car by its look.** Cannons on the sides mean a broadside, a plough on the nose means stay away, rocket pods on the roof mean watch your back. Nothing is hidden in numbers.

**Two buttons.** ACTION uses a charge, SUPER fills by itself. Golden crates give everybody the same charge, but each car turns it into something different.

**No favourite.** Fast cars are fragile, slow ones are hard to stop, and some weapons reach the leader anywhere on the track. There are no power upgrades: stars buy stickers and repair the player's own garage, so a new player is as strong as an old one.

**A small world seen from a toy's height.** The cars are toys, and the tracks will show it: a child's room, a sand castle, a snowy yard with human footprints, a kitchen table.

## The cars

| Car | Speed | Armor | Action | Super | How it wins |
| --- | --- | --- | --- | --- | --- |
| **Speedster** | 221.8 | 1 | Turbo, no attack | Oil lake over half of the road | The only one with a turbo: runs away, but any hit spins it |
| **Pirate** | 224 | 3 | Cannonball | Broadside: seven balls ahead and to the sides | Strongest in a crowd |
| **Cute** | 220.5 | 2 | Homing heart | Swaps left and right for the three nearest cars | Collects crates from further away |
| **Rebel** | 224.1 | 2 | Three spikes | Harpoon: slows the target, drags itself forward | Lives off the car in front |
| **Military** | 218 | 3 | Homing rocket | Air strike: three bombs hunt the leader | Nobody is safe in first place |
| **Drifter** | 224.6 | 2 | Fire tyre that bounces off rails | Tyres in all directions | Gets free charges for clean corners |
| **Nightrider** | 221 | 2 | Fast plasma shot | Trades places with the car one position ahead | Slow, but jumps up the order |
| **Tank** | 215.3 | 4 | Spiked ball behind, works as a mine | Ram: faster, unstoppable, throws everyone to the left and right of the plough | Almost never stops |

**How they look**

- **Speedster**: red muscle car with white stripes, a jet engine on the back and oil barrels.
- **Tank**: rusty six-wheeler from after the end of the world, wedge plough, chained wheels, wrecking balls on a crane.
- **Nightrider**: low black and purple night hunter with barred windows, plasma guns and cyan light under the body.
- **Drifter**: white and teal, tilted deep chrome wheels, spare tyres strapped to the roof, smokes on the start line and in corners.
- **Pirate**: a wooden ship on wheels with a bow cannon, side guns, a mast, a black sail and a red pennant.
- **Cute**: puffed-up pink retro car with a giant bow, heart wheels and heart cannons.
- **Rebel**: yellow expedition truck on huge muddy tyres, roll cage, roof lamps, winch and a harpoon turret.
- **Military**: wide camouflaged truck with two rocket pods, a turning dish and a long antenna.

The numbers come from thousands of simulated bot races (`npm run balance`). With these values every car wins about one race in eight.

## The maps

- **Garage**: 1140 m on workbenches in a car repair shop, 3 laps. The road goes from the bench over a pit onto the hood of a big red car and down again.
  - Two jumps. A car that has just been hit is too slow and falls into the pit; it comes back behind the hole and loses about two seconds.
  - Two shortcuts: a rusty exhaust pipe (a little shorter, safe) and a giant wrench over the pit (much shorter, no barriers). Rivals use both.

- **Snowy street**: 1370 m on the sidewalk of a big city on a winter evening, 3 laps. A figure eight: the lower road goes through a tunnel in a snow heap, the upper one flies over a hole in its roof, so there is no way from one to the other.
  - Two jumps: over the tunnel, and from a high wall over a frozen puddle.
  - Two shortcuts: through an old boot (safe) and along an icy plank over a storm drain (no barriers).
- **School desk**: 1240 m on a pupil's desk on a sunny day, 3 laps. Up a cliff of books, once around the globe and over the own road on a cardboard bridge.
  - Two jumps: over an open drawer full of pencils, and over spilled ink.
  - Two shortcuts: through a pencil case (safe) and down a steel ruler (no barriers).

Next: a child's playroom. After that the **Stadium** (825 m of flat raceway in a forest, 4 laps) comes back reworked; for now it is hidden and opens only with `?track=stadium`.

## Rules of combat

- A hit takes one piece of armor and more than half of the speed. The last piece makes the car spin for 1.5 seconds; after that the armor is whole again and the car cannot be hit for 2 seconds.
- Oil, the air strike and the ram spin a car at once.
- The air strike drops three bombs, one after another. A yellow mark runs along the road in front of the leader and follows every turn; when it stops and becomes red, the bomb lands there in about a second. Steering alone rarely helps, braking in time does, and it costs the lead. A shield stops the whole strike.
- Blue crates near the edge of the road give a shield: it blocks one attack and lasts 8 seconds.
- The super meter fills in about 35 seconds, up to 40% faster for the last places.
- Shots follow the road up and down, they never dive into a climb.
- Homing weapons reach about 80 metres. Only the air strike and the swap work at any distance.
- The swap does not work in the last 100 metres.
- A red sign over the car warns about an attack, its arrow shows the direction, and it blinks and beeps faster as the danger comes closer.
- A mine dropped in time destroys the missile behind you.
- Crates lie in other places in every race, in no pattern. When one is taken, another one falls from the sky somewhere else.

## Cups, tasks and boxes

- Every car collects its own cups: 10 for a win, less for the next places, and once it has 40 of them the last places cost some. Leaving a race after ten seconds counts as the last place.
- All cups together decide the league: Cardboard, Wooden, Tin, Bronze, Silver, Golden, Havoc. Every league has better rivals: they drive closer to the limit, see more dangers and shoot sooner.
- Three tasks a day, the same for everybody, 60 stars each.
- A surprise box comes for all three tasks, for every third win and for a new league. Inside are 80 to 400 stars or a sticker the player does not have. Boxes cannot be bought.

## The player's garage

The menu is a place: the chosen car stands in a garage of the player's own. It starts old and gloomy, with a roof that drips, peeling walls and an armchair without its stuffing, and stars put it right corner by corner. HOME shows the whole room with prices over the broken things.

| Repair | Stars | | Repair | Stars |
| --- | --- | --- | --- | --- |
| Junk goes out | 60 | | New gate | 300 |
| Roof, coloured lights | 90 | | Sofa, rug and popcorn | 360 |
| Tiled floor | 120 | | Turning stage for the car | 420 |
| Painted walls, a window | 160 | | Shelf with cups | 500 |
| Lamps | 200 | | Neon sign | 600 |
| Workbench | 250 | | Aquarium | 800 |

- Three repairs can be chosen at a time, every fourth one brings a surprise box.
- The room gets lighter and the sky outside friendlier with every repair.
- The aquarium comes with a first fish, four more cost 300 to 900. Once a day they are hungry and pay 20 stars for their food.
- Nothing in the garage changes a race.

## Paint and stickers

Free repainting in 12 colours and a sticker shop for the hood and the doors. A car keeps its pattern and shape in any colour. Stars come from race results, hits, tasks and boxes and are saved in the browser.

**Stickers**: 245 of them in 28 packs, all drawn in code. In the shop and in the surprise boxes they are 3D toys made from the same drawing, on a car they are printed flat. Eight packs of 15 follow the cars, but every sticker fits every car; 30 classics; 19 themes of 5 (holidays, seasons, space, rock, dinosaurs and so on). A tap tries a sticker on, buying is a separate button.

| Rarity | Price |
| --- | --- |
| Common | 500 |
| Rare | 1000 |
| Epic | 2000 |
| Legendary | 4000 |
| Video | free for a video, or 900 stars |

A race pays 25 to 120 stars and 5 for every hit. When stars are missing for a sticker or a repair, a video gives 100 more; there is a minute between two videos. On the game's own page a five second pause stands in for the video, real ones come with CrazyGames.

## Controls

| Action | Desktop | Phone |
| --- | --- | --- |
| Steer | A / D or left / right arrows | Left button under the left thumb, right button under the right |
| Gas | W or up arrow | Automatic |
| Brake, reverse | S or down arrow | Small button with a stop sign |
| Action | Space | Round button on the right |
| Super | Q | Round button on the left, fills with colour while it charges |
| Pause | Esc or P | Button at the top |

The (i) in the menu and on the pause screen opens a card with the keys and the rules. On a computer SPACE and Q are also written on the buttons they press.

Phones play in landscape: an upright phone is asked to rotate.

After the finish an autopilot drives the player's car on, the camera walks around it and a table fills up with the time of everybody who arrives.

The race also pauses by itself when the player leaves the tab. The pause screen has restart, menu, sound, the rules and settings.

**Settings**: arrows on both sides of the phone or both on the left with the attacks on the right.

**The interface wears the chosen car**: rusty iron with spikes for the Tank, neon for the Nightrider, planks for the Pirate, candy with a bow for the Cute and so on. The buttons stay in the same places.

**Graphics** in the settings: HIGH (the default) always draws the best picture, AUTO makes it simpler while the game is slow and brings it back when it runs smoothly again.

## Effects on the screen

| What happens | What the player sees |
| --- | --- |
| Turbo, ram, pull of a harpoon | The edges blur and white speed lines fly past; the car and its neighbours stay sharp |
| Usual top speed | A light blur at the edges, for every car |
| A hit | Red edges, and what the road is covered with lands on the glass: snow, oil, mud or ink. So do hard landings and driving on the edge |
| Driving into an oil lake | Drops of oil that run down |
| The car spins | The colours fade |
| The player spins a rival nearby | Time slows down for 0.4 seconds, at most once in 3 seconds |
| The player shoots | Time almost stands still for half a second (0.85 for a super), the camera leans in and sounds get dull. The clock of the race slows down too, so it changes nothing in the race |
| A swap | Violet flash and ripples |
| A fall on the snowy map | Ice grows from the edges and melts |
| SUPER is ready | Golden edges |

None of them changes the race. Slow devices keep the blur for turbo only, the slowest ones lose the blur, the ripples and the faded colours. People who ask their system for less motion see no blur, lines, ripples or flashes.

## Where it is now

Done: three maps, Garage, Snowy street and School desk (road 26 m wide), jumps, falls and shortcuts, eight cars, combat, bots, garage, synthesised sounds, minimap, picture quality HIGH or AUTO.

While the game is being made, every browser gets 10 000 stars once to try everything (`TEST_STARS` in `src/garage/profile.ts`, out before the release).

Every time the game opens, the car and the map are dealt at random, never the same ones as last time. The player can still choose others.

`?track=garage`, `?track=snowy` or `?track=school` opens a map directly, `?track=proving` opens a test track, `?car=tank` opens a car.

`?build` opens the workshop for tracks (MAPS → BUILD), hidden from players for now: the school desk from above. Pull books, pencils and other things onto it, draw a loop with one finger and race on it. The game rounds the bends, climbs over books, leaps down from them and over pencils, goes around tall things and builds a bridge where the road crosses itself. Up to five tracks, named by the game (School desk 1, 2...), saved in the browser. Under MAPS they lie under the card of the desk like a stack, two arrows turn it.

On a computer no mouse is needed: arrows or WASD walk over all buttons, SPACE does the main thing, ESC goes back, 1 to 5 open the tabs, B opens the desk. A track can be drawn by driving the pen with left and right. After the finish SPACE races again and Q opens the menu.

Next: more speed, roads that climb walls and turn upside down, worlds of five tracks passed one after another (four sprints and a final of two laps), music, records of friends, CrazyGames release.

## Run locally

```bash
npm ci
npm run dev              # local server
npm run ci               # rules check, typecheck, build, smoke test
npm run balance -- 1500 garage  # bot races on a map, share of wins per car
```

## Project structure

```
src/
  core/      renderer, camera, loop, input, state, math, effects
  scenes/    menu, what a visit starts with, race rules and flow, pause, results
  vehicles/  car roster, physics, model loading, moving parts, repainting
  weapons/   abilities, projectiles, hazards, damage, crates, threats
  garage/    coins, saved looks, stickers
  career/    cups, leagues, tasks of the day, surprise boxes
  home/      the player's garage: repairs, room, aquarium
  builder/   the player's own desk: cells, things, a drawn line becomes a track
  maps/      track data (`plans/`), road building, one folder of surroundings per map
  ai/        rival driving and tactics
  ui/        HUD, tags, minimap, styles (`css/`), buttons in the style of every car (`skins/`)
  audio/     synthesised sounds
  platform/  Telegram Mini App, CrazyGames integration
  assets/    models of cars and map props with their paint, generated by `art/`
art/         scripts that model and paint cars and props (Python and Blender, no manual work)
bot/         Telegram bot that opens the game (Go)
public/      home screen icons, cover, web app manifest
scripts/     project rules check, balance test, small pictures and the name for the menu
tests/       Playwright smoke tests
```

Which code belongs where, and the rules for AI agents: [AGENTS.md](AGENTS.md).

## Workflow

- All changes go through a pull request into `main`; direct pushes are blocked.
- CI (`.github/workflows/ci.yml`) runs typecheck, build and the smoke test on every PR.
- After merge, `.github/workflows/pages.yml` builds `dist/` and deploys it to GitHub Pages.
