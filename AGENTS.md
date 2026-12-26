# Rules for every AI agent (ChatGPT, Codex, Claude) working on TINY HAVOC

This is the single source of rules. `CLAUDE.md` only points here. Read it before writing code.

## Hard rules (`npm run typecheck` fails when they are broken)

- TypeScript strict only. No `.js` / `.jsx` / `.mjs` files in `src/`.
- No `@ts-nocheck`, `@ts-ignore` or `any` to silence the compiler.
- No imports from a CDN or any URL. Libraries come from npm (`three` is already installed).
- One file, one job, 250 lines at most, the scripts in `art/` too. Split a file before it grows past that.

## Where code goes

| Folder | Owns | Does not own |
| --- | --- | --- |
| `src/main.ts` | Wiring only | Any game logic |
| `src/core/` | Renderer, camera, loop, input, shared state and types, math, effects, `screen` (what happens on the glass, pure data), `lens` and `streaks` (draw it over the frame), `models` (loads files made by `art/`), `state` (also who is ahead in which mode), `bird` (the view from above) | Game rules |
| `src/builder/` | The player's own desk, pure data without drawing: `catalog` (things, their size in cells), `grid` (cells: heights, what blocks a road, who owns them), `store` (saved things and tracks), and how a drawn line becomes a track: `detour` (around tall things), `line` (smooth, no sharp bends), `profile` (heights, bridges), `route` (jumps, start, the finished `TrackPlan`, what is wrong with it) | Screens, 3D |
| `src/modes/` | `modes` (race, hunt, ghost, knockout), `referee` (who has arrived, who blows up), `ghost` (records the best drive and shows it), `ghostLook` (its bright colour and ink line, easy to see on every road) | Screens |
| `src/scenes/` | Menu, `world` (the screen of a world: tracks, medals, modes), `builder` (the desk from above; `builderHand` moves things, `builderView` looks, `builderPen` draws with the keys, `builderTrial` lets bots try a new road), `mapShelf` (one card per world, own tracks lie under it like a stack), `deal` (a random car and map for every visit), `stickerShop`, `offer` (pay with stars or a video), showroom, `pause`, results, `lessons` (the first race of a new player), `race` (screen side of a race), `rules` (grid and one step of a race, no screen) | Physics, drawing |
| `src/vehicles/` | `specs` (roster), `physics` (handling), `flight` (ramps, falls, landing), `library` (loads the models), `model` (puts a car together), `moves` (swinging and waving parts), `materials` (paint, repainting, stickers), `exhaust` | Track, weapons |
| `src/maps/` | `plans/` (one file per map: points, heights, jumps, shortcuts), `plan` (what a map can say), `sizes`, `track` (geometry maths), `heights`, `forks` (a shortcut takes its heights from the main road), `borders` (where barriers open), `roofs` (the camera stays under them), `road`, `curls` (the shape of dead loops and walls), `stunts` (moves flat places of the race to real ones), `sweep` (pulls a shape along the road), `ribbon` (the same through loops and up walls), `ground` (pictures of roads and ground made by `art/ground`), `gantry`, `jumps` (arrows and sides of ramps), `textures`, `world` (holds the current map), `circuit` (list of maps, swapping), `kit` (props from `art/`), `detail` (fine grain over big props), `pieces` (boxes, light), `open/` (what every open-air world is built of: `land` hills and canyons, `way` the road, `rows` things beside it, `heaven` sky and mountains), one folder of surroundings per map or world (`winter/`, `yard/`, `stadium/`, `garage/`, `street/`, `desk/`) | Cars |
| `src/garage/` | `profile` (coins, saved paint and stickers), `stickers` (rarity, prices, pictures), `pen` (drawing language, a square of 100 by 100, y down), `packs/` (one file per pack or group of themes) | Car models, menu |
| `src/career/` | What the player has reached, without drawing: `worlds` (tracks, what is open), `medals` (goals and what is won), `daily` (track of the day, double stars), `cups` (leagues, cups for a place), `tasks` (three a day, the same for everybody), `box` (what a surprise box holds), `gifts` (presents after races), `week` (the event of a week and its prize), `store`. Screens are in `scenes/`: `league`, `gains` (on the results), `gift` | Screens |
| `src/town/` | The town of garages, the place of the menu: `layout` (blocks, houses, trees; the house in front of every plot), `things` (catalog: name, price, its box on the ground), `zones` (which things are posts or arches, what really touches the ground), `places` (the ground of a plot: its fence, whether a thing fits, the nearest place for it), `plots` (stages of a garage, land, hits, nuts, what stands where; saved), `tops` (the weapon for the roof), all pure data; `streets` (asphalt, kerbs, lawns), `town` (puts it all together, close plots with full details), `held` (the thing in the hand and the ground that glows), `parked` (the other cars), `view` (camera), `party` (confetti). Screens are in `scenes/`: `townTab` (card and shelf), `townFingers` (fingers and keys), `townHand` (the thing in the hand) | Races |
| `src/weapons/` | `abilities` (what both buttons do, charges, super meter), `projectiles`, `hazards` (places that spin a car, how a picture lies on the road), `strike` (the three bombs), `damage` (armor, spin, shield), `pickups`, `threats`, `looks` | Driving |
| `src/audio/` | Everything is synthesised in code, no audio files: `synth` (turns a recipe into samples), `recipes` (every effect as layers), `sounds` (plays them from their place on the road, clicks of buttons), `motors` (the engine of every car), `engine` (engine, wind, tyres, the rival next to the player), `mixer` (volume, compressor, mute) | |
| `src/ai/` | `rivals` (steering, dodging), `tactics` (when to press a button), `skill` (how good they are in every league); drives through the same `vehicles/physics` as the player | Its own physics |
| `src/ui/` | HUD, minimap, `tips` (one line at the top: what a button has just done, news from behind), `glass` (snow, oil, ice on the screen), `tags` (over cars and the warning), `abilityInfo` (names, hints), `infoCard`, `splash` (key art while loading), `settings` (sound, graphics, places of the buttons), `charge/` (the frame around the screen when the super is ready, one painter per car), `thumbs`, `option` (a card on a shelf), `shelf` (scrolls sideways, cards can be pulled out of it), `gestures`, `keys` (the whole game without a mouse), `help` (the card behind the (i): keys and rules), rotate screen, `css/` (`base` for everything shared, then `race`, `menu`, `panels`), `skins/` (buttons in the style of every car: `shapes` cut them, `materials` paint them, `extras` add spikes and bows, `icons` finds the toys of `assets/icons`, `dress` hands them to CSS) | Game rules |
| `src/platform/` | What the place around the game wants: ads (CrazyGames later), `telegram` (whole screen, its buttons in the corners) | |
| `src/assets/` | Images, 3D models, sounds. `cars/` and `maps/` are generated, never edit them by hand | Code |
| `public/` | Home screen icons, cover for link previews, `manifest.webmanifest`. `icons/` is cut out of the key art by `art/cover/cut.py` | Code |
| `bot/` | The Telegram bot in Go: answers /start with a button that opens the game, see `bot/README.md`. No libraries, the token only comes from the environment | Game code |
| `art/` | Scripts that model, paint and bake cars and map props, `ground/` photographs roads and walls from above, `worlds/` the picture of a whole world for its screen, `icons/` models and photographs the toys on tabs and buttons, `cover/` holds the key art, see `art/README.md` | Game code |

New system, new module in the folder that owns it. Extend existing modules; never add a second parallel version of the game.

## Look and feel

- Reference: hand-painted toy cars with worn edges and exaggerated shapes, saturated colours, low chase camera behind the car, wide road.
- Phones play in landscape only; an upright phone sees the "rotate" screen and the game pauses.
- Exactly eight cars, and all eight start every race: players take theirs first, bots take the rest. A car can be in a race only once.
- Two buttons: ACTION costs a charge, SUPER fills by itself. Nobody starts with a charge. What they do belongs to the car, a crate gives the same charge to everyone. Only Speedster can speed up with ACTION, and its burning nose is its weapon (`isComet` in `weapons/abilities`).
- The weapon must be visible on the body, so a car can be recognised by its look.
- A new sticker is one line in a pack: id, name, rarity (0 is for a video), parts. Then its toy for the shop: `node scripts/stickers.mjs` and `python art/icons/shoot.py --stickers /tmp/stickers.json <id>`. Ids are saved in players' browsers, never rename them. No real brands and no known characters.
- The colours of the name: TINY is white, HAVOC goes from yellow to orange, a thick ink line around both.
- The interface wears the chosen car: buttons and plates are `.knob` and `.plate` with the pictures of `skins/`, everything to read lies on paper (`.card`). A switched off choice is the same part in grey. Every icon is a 3D toy with an ink line from `art/icons`, never a flat drawing; the CARS tab shows the chosen car itself. Their places are the same for all cars, the player chooses one of two layouts: arrows on both sides (default) or both on the left. No plain CSS buttons, no other fonts, no text under 11 px.
- `node scripts/thumbs.mjs` takes the small pictures of cars, maps and things of the desk again after they have changed (`thumbs.mjs things` only the last ones, `thumbs.mjs town` those for the plots, `thumbs.mjs prizes` the large ones for the screen of a present), `node scripts/logo.mjs` the name for the menu.
- Each car has its own pattern. Paint and stickers (hood and doors only) never change the car's pattern, shape or strength.
- All cars together stay under 6 MB of downloads and under 25 000 triangles each; far cars use the light version.
- Cups are for races on the maps of the game only, own tracks give none. Leagues make rivals better, never cars. Change `ai/skill` or the ladder in `career/cups` only after measuring where a beginner and a strong driver end up: nobody should win everything, nobody should lose for ever. Surprise boxes are only won, never sold.
- A new thing for the plots: a model in `art/props`, its set in `maps/kit`, a line in `town/things` with its box on the ground in metres (looking along +x), then `node scripts/thumbs.mjs town` and `prizes` with its name. Ids are saved in browsers, never rename them. Things never change a race. Fences are no things: every plot has one, it gets better by levels (`FENCES` in `town/plots`, models `f_`, `h_`, `g_` in `art/props/fences`). Things that only one car has are six for every car but Tank, prizes of events (`shelf: 'event'`) are never sold.
- Everything on a plot is placed in half metres from its middle, the gate looks along +x, the camera stands at +x +z. Walls and the car keep their ground free (`WALLS`, `CAR` in `town/places`). More land is only added in front, where the house stood, so neither the plot nor the places on it ever move.
- A thing in the hand is never refused: `nearest` finds the nearest place where it may stand. A new arch or lamp needs a line in `town/zones`, a thing that is wider above than on the ground its feet too. After a change there put random things on random plots and check that `nearest` always fits.
- Crates are thrown on the road at random (`weapons/pickups`), never in rows.
- Building tracks is a tool for us, players see it only with `?build`.
- Props that stand next to a car look as good as it: thick shapes with a clear outline, dark lines in the gaps (`ink=` in `art/cars/paint`, words in `art/props/ironkit`), crisp stripes, tyres with lugs. About 100 points of the picture on a metre of a wall, 180 on small things (`detail=`), half of that on phones: `SHARP = True` in the script writes both pictures. Bake with `--spp=4 --ao=8`, less gives white specks on the edges.
- No power upgrades. After any change to speed, armor, weapons, AI or a map run `npm run balance -- 1500 <map>` for every map (`winter1` to `winter5`, `yard1` to `yard5`): every car should win about 12.5% of bot races (10 to 15% is fine).
- Every hit has to be felt: it costs more than half of the speed, the last piece of armor means a full stop.
- **Loops and walls.** The race is flat: `car.x`, `car.z`, `offset` and `progress` never leave the flat road, also in a loop. Whatever is drawn asks `real`, `above` or `lift` from `maps/stunts` for its real place, distances between cars ask `between`, steps forward ask `advance`. How far aside a car may go is `edgesAt`, never `WALL`.
- A track of a world is drawn with `plans/pen`: `go`, `left`, `right`, `loop`, `jump`, `wall`, `home`. Roads stay 90 m apart, bends wider than 60 m, a loop needs level ground. Everything around it builds itself. After a change run `npm run balance -- 300 winter3` and look at `par`.
- Worlds are out of doors under the open sky, no rooms. Everything that is seen comes from Blender (`art/`), also roads, walls and ground.
- Medal goals are measured with bots: about every second race of a good driver gets them. The times of the ghost start where a clean drive along the middle ends: the last one needs the inside of the bends.
- Nothing may assume a flat road: take the height from `car.y`, `car.road` or `pointAt().y`. A jump must be passable at 80% of the top speed of the slowest car; a fall costs about two seconds.
- Effects on the screen never change the race and never hide the road ahead: they stay at the edges.
- In a race on a phone the middle of the screen belongs to the road: the map stands at the left edge, place, way and medals go down the right one, below the buttons of Telegram (`--up`).
- `slowDown` in `core/screen` stops time for a moment when the player shoots, always gradually: no step between two frames above 0.08. It works because nobody else plays in the same race; a race with other people has to do without it.
- Every weapon has its own sound and every car its own engine. A new effect is one entry in `audio/recipes`; it must stand out from the engine by about 6 dB and never be longer than two seconds.
- Pictures painted in code: never set the `filter` of a canvas, Safari on phones does not know it and draws hard black patches. Use `blurred` from `maps/textures`, once for all strokes, otherwise a map takes many seconds to open.
- A new world: five tracks in `plans/`, a folder of surroundings, a theme in `circuit.ts`, a line in `career/worlds`, its picture from `art/worlds` with the places of `PADS`, `trophy_<id>` from `art/icons`, `cup_<id>` for the square and eight things in `town/things`.
- A new map: a file in `plans/`, a folder of surroundings, a line in `circuit.ts`. Shortcuts start and end on the main road and leave it by more than its own width. Everything a map adds goes through `add()` of `world`. Nothing solid stands closer to the middle than `RAIL` (or `laneEdge` on a shortcut), and there is ground up to it.
- Worlds: every map becomes a world that the player can build in, so far only the desk. One world has the map itself in its own corner (always there, never changed) and up to five tracks of the player. Tracks never share ground; OK locks a track with everything under it, EDIT frees both. Things make the track more interesting, never the cars stronger, and a track can be drawn on the empty desk too.
- Tracks of a player are named by the game, the world and a number (School desk 1), and keep their number for good. Players never type a text that others could see; whose track it is says whose world it is.
- Everything that builds a road on the desk works for any `TrackPlan`: `lend(track, work)` in `maps/desk/own` makes another track the current one for a moment. Never write places of the first track into shared builders.
- After a change in `src/builder/` draw many random lines and let `testDrive` try them: nobody may get stuck, and a line that cannot become a road has to say why.
- The Stadium, the Garage, the Snowy street and the School desk are hidden, open them with `?track=stadium` and so on. Keep them working until their worlds replace them.
- `?track=first` (the beginning of any name) opens a track directly, also the hidden old ones `garage`, `snowy`, `school`; `?all` opens every track and mode, `?track=proving` opens a test track with heights, two jumps and a shortcut. `?car=tank` opens a car. Without them every visit deals a random car and map, so tests and scripts name what they need.
- On a computer everything works without a mouse, `ui/keys` walks over all buttons by itself. A new screen gets a line in `SCREENS` there, a button that opens at once is a tab or an `.option`. SPACE attacks, Q is the super; these two and the main buttons of a screen (`data-hint`) carry a small quiet label with their key, and only on a computer; numbers on tabs and other keys look cheap there. All keys and rules stand on the card behind the (i), `ui/help`.
- On the desk nobody has to press OK for a thing: it goes down as soon as the player does something else.
- Shadows are drawn about 170 m ahead (`aimSun` in `core/renderer`), a shadow that appears next to the car is a bug.
- Holding a steering button must build the turn up gradually and never spin the car.

## Workflow

- Never push to `main`. Work on a branch (`feat/...`, `fix/...`, `chore/...`) and open a PR into `main`.
- Before pushing run `npm run ci` (rules check, typecheck, build, Playwright smoke test).
- An agent may merge its PR only when the `check` job is green. Use squash merge.
- Merge to `main` deploys to GitHub Pages automatically; don't run the deploy by hand.
- Build output must use relative paths (Vite `base: './'`), the game also runs inside the CrazyGames iframe.
- Delete code you replace, and update `README.md` when behaviour or structure changes.
