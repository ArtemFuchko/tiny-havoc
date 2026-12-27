# TINY HAVOC

**Grab. Blast. Last.**

Play: https://artemfuchko.github.io/tiny-havoc/ or in Telegram: https://t.me/tiny_havoc_bot

## Concept

TINY HAVOC is an arcade combat race of toy cars. Eight tiny machines fight over a few laps, and speed alone does not win: every car has its own weapon, its own super attack and its own way to the finish line. First place is the best place in the race and the most dangerous one.

**Eight cars, always.** Every race starts with the same eight cars. You pick one, bots take the other seven. In the future online mode players choose in the order they joined, and bots fill what is left. No car appears twice, so you always know who you are up against.

**You can read a car by its look.** Cannons on the sides mean a broadside, a plough on the nose means stay away, rocket pods on the roof mean watch your back. Nothing is hidden in numbers.

**Two buttons.** ACTION uses a charge, SUPER fills by itself. Golden crates give everybody the same charge, but each car turns it into something different.

**No favourite.** Fast cars are fragile, slow ones are hard to stop, and some weapons reach the leader anywhere on the track. There are no power upgrades: stars buy stickers and build garages, so a new player is as strong as an old one.

**A small world seen from a toy's height.** The cars are toys, and the tracks will show it: a child's room, a sand castle, a snowy yard with human footprints, a kitchen table.

## The cars

| Car | Speed | Armor | Action | Super | How it wins |
| --- | --- | --- | --- | --- | --- |
| **Speedster** | 221.8 | 1 | Turbo, no attack | Oil lake over half of the road | The only one with a turbo: runs away, but any hit spins it |
| **Pirate** | 224 | 3 | Cannonball | Broadside: seven balls ahead and to the sides | Strongest in a crowd |
| **Cute** | 220.9 | 2 | Homing heart | Swaps left and right for the three nearest cars | Collects crates from further away |
| **Rebel** | 224.1 | 2 | Three spikes | Harpoon on a rope of 320 m: slows the target, pulls itself forward | Lives off the car in front |
| **Military** | 218 | 3 | Homing rocket | Air strike: three bombs hunt the leader | Nobody is safe in first place |
| **Drifter** | 224.6 | 2 | Fire tyre that bounces off rails | Tyres in all directions | Gets free charges for clean corners |
| **Nightrider** | 222.9 | 2 | Fast plasma shot | Trades places with the car one position ahead | Slow, but jumps up the order |
| **Tank** | 213.3 | 4 | Spiked ball behind, works as a mine | Ram: faster, unstoppable, throws everyone to the left and right of the plough | Almost never stops |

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

## Worlds and tracks

A world is one theme with five long tracks: four sprints of about a minute and a final over two laps. The cars stay tiny toys, the worlds are out of doors under the open sky.

**Winter** is the first one: a snowy town with lit windows, decorated trees, presents and candy stripes, everything modelled in Blender. Its road is 38 m wide, everybody drives 1.9 times as fast as elsewhere, and every track has a sky of its own and one big stunt.

| Track | Metres | Sky | What it has |
| --- | --- | --- | --- |
| First Snow | 4700 | Night | Every kind of way once: a loop, a spiral, a lake, a bridge |
| Frozen River | 4340 | Green northern lights | A river beside the road, **a tunnel under the ice**, a bridge |
| Gift Run | 4380 | Amber evening, slow snow | Five holes to jump over, the last one **inside a giant present** |
| Double Loop | 4650 | Violet, a huge moon | **Two loops side by side**, a bridge, a lake, a pond |
| Blizzard Cup | 2 x 3070 | A blizzard, then the morning | A loop, a bridge, a spiral; at the end of the first lap **an avalanche** comes down and leaves a ramp |

**Yard** opens with 15 medals: the yard of a car repair shop on a summer day, patched asphalt, boards and plates, walls of tin, heaps and rings of old tyres with lugs.

| Track | Metres | What it has |
| --- | --- | --- |
| Tyre Alley | 2540 | A jump, two walls, a ring of tyres |
| Scrap Loop | 2560 | Two rings, a wall, a jump |
| Rusty Wall | 2100 | Four walls and hardly any level road |
| Oil Pit | 2350 | Three jumps over oil, a ring, a wall |
| Wrench Cup | 2 x 2150 | The final with everything |

- **Walls**: beside some bends the road goes up into a bank of ice, 45 degrees at its top. The higher a car drives, the faster it gets, so the longer way around the outside costs no time, and a charge and a shield always wait up there. Slow cars slide down.
- **Dead loops**: cars go through a ring upside down and keep their speed.

**Modes.** Every track can be driven in four ways:

| Mode | Who wins |
| --- | --- |
| Race | The first at the finish |
| Hunt | Whoever has hit most rivals after 75 seconds. Weapons load by themselves |
| Ghost | Nobody else is there, so it is no win: beat the times. A see-through car drives one of them through the inside of the bends; it is faster at the start and has to be caught. From the first drive that is worth a medal it is the own best one |
| Knockout | Every 10 seconds the last car blows up, the one that is left wins. The place counts only cars that are left, and gets red for the last one |

**Rivals come after you.** Two rivals of every race are hunters, nobody knows which. They keep out of fights, take the free road and the inside of the bends and save their weapons for whoever leads. Right behind another car the air pulls along, for everybody: that is how one comes closer again.

**Ways to choose from.** On the winter tracks the road becomes two again and again, and nobody has to do a stunt: a loop, a spiral that takes cars from high up a wall upside down over the road, a frozen lake or river where tyres hardly grip, a bridge that crosses the main road and a tunnel below it. Both roads take the same time. The second one is for getting away from the crowd, and on loops, spirals and jumps a charge and a shield wait for whoever comes first. Bots choose too.

**Medals.** Three for every track, mode and car: for the first place, for hits and for crates, in the ghost mode for three times. That makes 60 for a car and 480 for a world, 40 stars for each. A medal opens the next track and the next mode, no matter with which car; a tap on a lock leads straight into the race where its key can be won. `?all` in the address opens everything, for testing.

**A secret.** Somebody golden lives in the winter world. Whoever sees his footprints at the start is close, the rest is for the players to find. What he leaves behind (a passenger for the roof, a sticker, golden paint) is saved in the browser.

**Every day** one track with one mode brings double stars (it is open even if it was not before), and the first race of every car does too.

The older maps are hidden and open only by their address: `?track=garage`, `?track=snowy`, `?track=school`, `?track=stadium`. The Yard has taken the place of the garage.

## Rules of combat

- A hit takes one piece of armor and more than half of the speed. The last piece makes the car spin for 1.5 seconds, it slides on about 40 metres and loses its speed down to nothing; after that the armor is whole again and the car cannot be hit for 2 seconds.
- Oil, the air strike and the ram spin a car at once.
- The air strike drops three bombs, one after another. A yellow mark runs along the road in front of the leader and follows every turn; when it stops and becomes red, the bomb lands there in about a second. Steering alone rarely helps, braking in time does, and it costs the lead. A shield stops the whole strike.
- Blue crates near the edge of the road give a shield: it blocks one attack and lasts 8 seconds.
- The super meter fills in about 35 seconds, up to 40% faster for the last places.
- Shots follow the road up and down, they never dive into a climb.
- Homing weapons reach about 80 metres. Only the air strike and the swap work at any distance.
- The swap does not work in the last 100 metres.
- A red sign over the car warns about an attack, its arrow shows the direction, and it blinks and beeps faster as the danger comes closer.
- Nobody has a charge at the start: the first crate decides who shoots first.
- The turbo of Speedster burns: whoever its nose touches takes a hit and flies aside, and every hit keeps the fire going.
- The mace of the Tank throws its mine over the cabin onto the road ahead, so everybody sees where it lies. The Tank drives over it unharmed, whoever follows does not. The mines of the player blink on the small map, and a line at the top tells who has hit one. A mine thrown in time destroys the missile behind you.
- Crates lie in other places in every race, in no pattern. When one is taken, another one falls from the sky somewhere else.

## Cups, tasks and boxes

- Every car collects its own cups: 10 for a win, less for the next places, and once it has 40 of them the last places cost some. Leaving a race after ten seconds counts as the last place.
- All cups together decide the league: Cardboard, Wooden, Tin, Bronze, Silver, Golden, Havoc. Every league has better rivals: they drive closer to the limit, see more dangers and shoot sooner.
- Three tasks a day, the same for everybody, 60 stars each.
- One larger task for a week, the same for everybody. Its prize is a thing for a garage that no star can buy: a tin robot, a hot-air balloon, a flying saucer, an arcade machine, a bath duck, a dinosaur. After six weeks they come around again.
- A surprise box comes for all three tasks, for every third win and for a new league. Inside are 80 to 400 stars or a sticker the player does not have. Boxes cannot be bought.

## The town

The menu is a place: a toy town with streets, seen from above. Every car has its own plot there, between cottages, a bakery and a kiosk, around a square with a podium. The arrows ride along the street from garage to garage, that is how a car is chosen. The map button shows the whole town, a tap on a garage goes there.

- **A plot starts empty**, only a parking place is painted on the grass. Walls (100), gate (150) and roof (250) build the garage, every car has its own: Tank lives behind rusty plates, Cute under pink icing.
- **More land** comes after the roof: the house next door moves away and the yard gets six metres deeper (400), then four more (800). It joins the yard in front of the garage, nothing that stands there moves.
- **30 things** can stand on a plot, inside the garage too. They are pulled from the shelf, turned and moved with a finger; the roof goes away meanwhile. Moving and putting away costs nothing. A thing always goes to the nearest place where it may stand, and the ground glows where that is.
- **The fence** comes with the walls and gets better in two steps: first the own fence of the car (150), wavy sheets for Tank, candy canes for Cute, then something on every post and a gate over the way (350). Lamps, flags and the letter box may stand in the line of the fence, so they take nothing from the yard. Party lights hang under the edge of the roof.
- **The weapon of the car, two metres large**, can be bought for the roof (600) after 50 hits with this car: a mace for Tank, a winged heart for Cute.
- One finger or the mouse slides the plot, two fingers or the right button turn it, the wheel brings it closer.
- **46 things belong to one car only**, six for most: a lighthouse for Pirate, a disco ball for Nightrider, a carousel for Cute. 12 more are for everybody, and seven come from every world, they open with its medals.
- **Five nuts** rate a garage: it is built, 8 things, 18 things, all 30 places taken, all own things together with the great fence. More than four of one kind do not count.
- The cup for all medals of a world and the cup for owning everything stand on the square.
- Nothing in the town changes a race.

## The first races

A new player goes straight into a race on First Snow. One line at a time tells what to do, rivals are slower and the super is nearly full. After it a present waits, whatever the place was, and stands on the plot at once. The first five races bring one each, later every third race and the first one of every day.

## The hall of triumph

The first button of the menu. Every world has a room there, every car a statue in it: under a cloth at first, wooden from 5 medals of this car in this world, bronze from 20, silver from 40, golden with all 60. When a statue is ready the button gets a red dot and the results a way to it: the car drives in and pulls off the cloth. Only what is won stands in the room, and there are no numbers.

## Style: paint and stickers

One screen for both: the car in the middle, paint below it, stickers beside it. Free repainting in 12 colours and a sticker shop for the hood and the doors. A car keeps its pattern and shape in any colour. Stars come from race results, hits, tasks and boxes and are saved in the browser.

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
| Charmed by Cute | Hearts all around the picture, the arrows of the buttons change sides. They take the place of the frame of a ready super, which comes back afterwards |
| The player spins a rival nearby | Time slows down for a moment, at most once in 3 seconds |
| The player shoots | Time slows down little by little, almost stands still and comes back the same way, one second in all (one and a half for a super), the camera leans in and sounds get dull. The clock of the race slows down too, so it changes nothing in the race |
| A swap | Violet flash and ripples |
| A fall on the snowy map | Ice grows from the edges and melts |
| SUPER is ready | A frame in the style of the car bursts in and lives in its own rhythm until the super is used |

None of them changes the race. Slow devices keep the blur for turbo only, the slowest ones lose the blur, the ripples and the faded colours. People who ask their system for less motion see no blur, lines, ripples or flashes.

## Languages

The game speaks the language of the device by itself, in Telegram the one of Telegram: English, Ukrainian, Spanish, Portuguese, French, German, Italian, Polish, Turkish, Dutch, Indonesian, Romanian, Czech, Hungarian, Swedish, Vietnamese, Japanese and Korean. For everybody else it is English. Another one can be chosen in the settings, `?lang=de` tries one. Names of cars and stickers are the same everywhere.

## Where it is now

Done: two worlds with five tracks each, ways to choose from, dead loops, walls to drive on, four modes and medals, jumps, falls and shortcuts, a town with a garage for every car, presents, eight cars, combat, bots, synthesised sounds, minimap, picture quality HIGH or AUTO.

While the game is being made, every browser gets 10 000 stars once to try everything (`TEST_STARS` in `src/garage/profile.ts`, out before the release).

Every time the game opens, the car and one of the open tracks are dealt at random, never the same ones as last time. The player can still choose others.

`?track=double` (the beginning of any name) opens a track directly, `?track=proving` opens a test track, `?car=tank` opens a car, `?all` opens all tracks, modes and things for good in this browser, `?first` starts with the race that teaches.

`?build` opens the workshop for tracks (MAPS → BUILD), hidden from players for now: the school desk from above. Pull books, pencils and other things onto it, draw a loop with one finger and race on it. The game rounds the bends, climbs over books, leaps down from them and over pencils, goes around tall things and builds a bridge where the road crosses itself. Up to five tracks, named by the game (School desk 1, 2...), saved in the browser. Under MAPS they lie under the card of the desk like a stack, two arrows turn it.

On a computer no mouse is needed: arrows or WASD walk over all buttons, SPACE does the main thing, ESC goes back, 1 to 5 open the tabs from top to bottom, left and right ride through the town, R turns a thing, M shows the whole town. A track can be drawn by driving the pen with left and right. After the finish Q goes on to the next mode, after the fourth one to the next track, SPACE races again; the menu is for the mouse.

Next: a third world; music; records of friends; CrazyGames release.

## Run locally

```bash
npm ci
npm run dev              # local server
npm run ci               # rules check, typecheck, build, smoke test
npm run balance -- 1500 winter1  # bot races on a map, share of wins per car
```

## Project structure

```
src/
  core/      renderer, camera, loop, input, state, math, effects
  modes/     race, hunt, ghost, knockout: who wins and when
  scenes/    menu, the screen of a world, what a visit starts with, race rules and flow, pause, results
  vehicles/  car roster, physics, model loading, moving parts, repainting
  weapons/   abilities, projectiles, hazards, damage, crates, threats
  garage/    coins, saved looks, stickers
  career/    worlds, medals, cups, leagues, tasks of the day, surprise boxes, presents
  hall/      the hall of triumph: its room, statues and how a new one is unveiled
  secret/    the golden penguin of the winter world
  town/      the town of garages: its streets, plots, land, things and where they may stand, camera
  builder/   the player's own desk: cells, things, a drawn line becomes a track
  maps/      track data (`plans/`), road building, one folder of surroundings per map
  ai/        rival driving and tactics
  ui/        HUD, tags, minimap, styles (`css/`), buttons in the style of every car (`skins/`)
  audio/     synthesised sounds
  i18n/      texts in 18 languages
  platform/  Telegram Mini App, CrazyGames integration
  assets/    models of cars and map props with their paint, generated by `art/`
art/         scripts that model and paint cars and props (Python and Blender, no manual work)
bot/         Telegram bot that opens the game (Go)
public/      home screen icons, cover, web app manifest
scripts/     checks of project rules and translations, balance test, small pictures and the name for the menu
tests/       Playwright smoke tests
```

Which code belongs where, and the rules for AI agents: [AGENTS.md](AGENTS.md).

## Workflow

- All changes go through a pull request into `main`; direct pushes are blocked.
- CI (`.github/workflows/ci.yml`) runs typecheck, build and the smoke test on every PR.
- After merge, `.github/workflows/pages.yml` builds `dist/` and deploys it to GitHub Pages.
