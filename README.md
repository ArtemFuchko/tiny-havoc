# TINY HAVOC

**Grab. Blast. Last.**

Play: https://artemfuchko.github.io/tiny-havoc/ or in Telegram: https://t.me/tiny_havoc_bot

## Concept

TINY HAVOC is an arcade combat race of toy cars. Eight tiny machines fight over a few laps, and speed alone does not win: every car has its own weapon, its own super attack and its own way to the finish line. First place is the best place in the race and the most dangerous one.

**Eight cars, always.** Every race starts with the same eight cars. You pick one, bots take the other seven. In the future online mode players choose in the order they joined, and bots fill what is left. No car appears twice, so you always know who you are up against.

**You can read a car by its look.** Cannons on the sides mean a broadside, a plough on the nose means stay away, rocket pods on the roof mean watch your back. Nothing is hidden in numbers.

**Two buttons.** ACTION uses a charge, SUPER fills by itself. Golden crates give everybody the same charge, but each car turns it into something different.

**No favourite.** Fast cars are fragile, slow ones are hard to stop, and some weapons reach the leader anywhere on the track. There are no power upgrades: stars buy stickers and build garages, so a new player is as strong as an old one.

**A small world seen from a toy's height.** The cars are toys, and everything around them is one too: houses like out of a present, heaps of tyres, a loop of tin. All of it stands out of doors under the open sky.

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
| **Tank** | 213.3 | 4 | Spiked ball thrown ahead, works as a mine | Ram: faster, unstoppable, throws everyone to the left and right of the plough | Almost never stops |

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
| First Snow | 4700 | Night | **Snowman bowling** under the eyes of a giant snowman, and every kind of way once: a loop, a spiral, a lake, a bridge |
| Frozen River | 4340 | Green northern lights | A river beside the road, **a tunnel under the ice**, a bridge |
| Gift Run | 4380 | Amber evening, slow snow | Five holes to jump over, the last one **inside a giant present** with something else in it every time: confetti, balloons, stars or rubber balls |
| Double Loop | 4680 | Violet, a huge moon | **Two loops side by side** (two charges wait in the pink one, two shields in the mint one), a bridge, a lake, two ponds |
| Blizzard Cup | 2 x 3070 | A blizzard, then the morning | A loop, a bridge, a spiral; at the end of the first lap **an avalanche** comes down and leaves a ramp |

**Yard** opens with 8 medals: the yards of car repair shops in summer, patched asphalt, boards and plates, walls of tin, heaps of old tyres with lugs. As wide and as fast as Winter, and again every track has a sky and a stunt of its own.

| Track | Metres | Sky | What it has |
| --- | --- | --- | --- |
| Tyre Alley | 4220 | Noon | **A car wash** to drive through: turning brushes, foam in the air, water on the glass; a loop, a bridge, two jumps over oil |
| Scrap Loop | 4340 | Golden dust | **Two scrap presses** over the road: whoever is under a plate when it comes down drives on flat as a pancake for three seconds and pops back; a loop, a spiral, a bridge |
| Rusty Wall | 4170 | A shower in the sun, a rainbow | **A giant pipe** one can drive up to its ceiling, four walls of tin, a spiral, a lake of oil |
| Oil Pit | 4430 | Sunset | **A bridge without its middle** that throws cars over everybody else; nodding pumps, a lake of oil, a loop, three jumps |
| Wrench Cup | 2 x 3240 | Morning, then evening | At the end of the first lap **a giant truck tips its load** and leaves a ramp; a leap, a loop, a press, a lake |

**Jungle** opens with 30 medals: somebody watered the flowers, forgot his toys, and the flower bed has become a jungle. Warm slabs with moss between them, bamboo tied with rope for an edge, hibiscus as large as cars. No dead loops here, instead somebody or something lives on every track.

| Track | Metres | Sky | What it has |
| --- | --- | --- | --- |
| Mushroom Hop | 4650 | A morning as green as mint | Twice **three giant mushrooms** that throw cars from one to the next, higher every time, over the heads of everybody else; a bridge, a swamp |
| Monkey Toll | 4830 | Mist | Five **monkeys** swing over one half of the road, steal a charge and throw it far ahead: whoever is there first gets it. The last car and a car with a shield are left alone; a spiral of bark, a swamp |
| Coconut Rush | 3850 | Coral sunset | Twice **coconuts** three times as tall as a car roll along the road. Whoever runs into one rolls on inside its shell, whoever shoots one leaves two halves for those behind; the road goes through half a coconut, two bridges, one without its middle |
| Elephant Sneeze | 4470 | A violet storm | Twice an **elephant** lies beside the road, its trunk is a ramp: it breathes in, sneezes, and the car flies 190 m. A way behind a **waterfall** out of a giant watering can, a spiral |
| Serpent Cup | 2 x 2770 | Noon, then an eclipse | A way over the back of a **giant snake**. It sleeps through the first lap; then the sun goes out, it wakes up, humps run over its back and throw cars, and its tail sweeps over the road |

- **Walls**: beside some bends the road goes up into a bank of ice, 45 degrees at its top. The higher a car drives, the faster it gets, so the longer way around the outside costs no time, and a charge and a shield always wait up there. Slow cars slide down.
- **Snowman bowling**: ten snowmen stand like skittles on one half of the road, ten more on the other half a second later. Every one costs a little speed and fills the super a little; one from every row is a strike, all ten fly and the super gets a lot more. Whoever is in a hurry drives past. They pop up again right behind the car, so everybody can have a strike.
- **Fireworks** go up beside the road after every trick: a loop, a spiral, a leap over a torn bridge, the giant present, a strike, three mushrooms, a sneeze.
- **Dead loops**: cars go through a ring upside down and keep their speed.

**Modes.** Every track can be driven in four ways:

| Mode | Who wins |
| --- | --- |
| Race | The first at the finish |
| Hunt | Whoever has hit most rivals after 75 seconds. Weapons load by themselves, every 3 seconds at the fastest, those that find their target on their own every 8 or 9; cars that miss more get their super sooner. Only shields lie on the road. The air strike goes to whoever drives in front, not to whoever has most hits |
| Ghost | Nobody else is there, so it is no win: beat the times. A see-through car drives one of them through the inside of the bends, over the jumps and through the stunts beside the road; it is faster at the start and has to be caught. From the first drive that is worth a medal it is the own best one |
| Knockout | Every 10 seconds the last car blows up, the one that is left wins. The place counts only cars that are left, and gets red for the last one |

**Rivals come after you.** Two rivals of every race are hunters, nobody knows which. They keep out of fights, take the free road and the inside of the bends and save their weapons for whoever leads. Right behind another car the air pulls along, for everybody: that is how one comes closer again. The first car also cuts the air for everybody far behind it, up to 5 % at 76 metres, for a player too. And when a player gets away, the nearest three wake up: as fast as their car can, through the inside of the bends, with loaded weapons, until they are close behind him.

**Ways to choose from.** The road becomes two again and again, and nobody has to do a stunt: a loop, a spiral that takes cars from high up a wall upside down over the road, a lake of ice or oil where tyres hardly grip, a bridge that crosses the main road (or has lost its middle: too slow means a fall onto the main road below), a tunnel under it, a pipe, a car wash. Both roads take the same time. The second one is for getting away from the crowd, and on loops, spirals and jumps a charge and a shield wait for whoever comes first. Bots choose too.

**Medals.** Three for every track, mode and car: for the first place, for hits and for crates, in the ghost mode for three times. That makes 60 for a car and 480 for a world, 40 stars for each. A race opens the next track, whatever the place was; a medal opens the next mode. No matter with which car. The mode in which a track is met for the first time is always open. A tap on a lock leads straight into the race that opens it. `?all` in the address opens everything, for testing.

**A secret.** Somebody golden lives in the winter world, and somebody else in the Yard. Whoever sees footprints at the start is close, the rest is for the players to find. What they leave behind (a passenger for the roof, a sticker, golden or chrome paint) is saved in the browser.

**Every day** one track with one mode brings double stars (it is open even if it was not before), and the first race of every car does too.

## Rules of combat

- **A car falls to pieces** with its last piece of armor: the wheels roll away, the roof flies off with whoever sits on it, sails, bows and maces too, and the body slides on over the road on its belly. When the spin is over everything jumps back onto it. Of a car that blows up in a knockout a black wreck burns for a while, and the player sees his own one before the camera goes to the leader. Oil only spins a car.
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
- In a hunt weapons load by themselves, so only blue crates lie on the road there.
- Crates lie in other places in every race, in no pattern. When one is taken, another one falls from the sky somewhere else.

## Cups, tasks and boxes

- Every car collects its own cups: 10 for a win, less for the next places, and once it has 40 of them the last places cost some. Leaving a race after ten seconds counts as the last place.
- All cups together decide the league: Cardboard, Wooden, Tin, Bronze, Silver, Golden, Havoc. Every league has better rivals: they drive closer to the limit, see more dangers and shoot sooner.
- Three tasks a day, the same for everybody, 60 stars each.
- One larger task for a week, the same for everybody. Its prize is a thing for a garage that no star can buy: a tin robot, a hot-air balloon, a flying saucer, an arcade machine, a bath duck, a dinosaur. After six weeks they come around again.
- A surprise box comes for all three tasks, for every third win and for a new league. Inside are 80 to 400 stars or a sticker the player does not have. Boxes cannot be bought.

## The towns

**One tap and the race begins.** PLAY starts on the track that the card beside it shows; a tap on that card opens the picture of the world with its five tracks and four modes. On the left are the cars (with their style), the town (with the garage) and the hall of triumph.

The menu is a place: a toy town with streets, seen from above. **Every world has a town of its own**: the winter town lies under snow, with ice on the river, lit lamps, falling flakes and thick caps on the roofs of the garages; the town of the Yard is green; the town of the jungle has streets of warm slabs, huts under straw and a wide river. Every car has a plot in each of them, along winding streets with alleys, wooden bridges and a roundabout. The arrows ride from garage to garage, that is how a car is chosen. The TOWN tab shows the whole town, a tap on a garage goes there, arrows change the town. After a race the menu opens in the town of the world that was driven.

- **Nothing goes from one town to another**: garages, land, things and brushes are bought in each of them. Only stars are common.
- **A plot in the winter town or in the jungle opens with the first medal** of its car in that world. In the town of the Yard all of them are open.
- **The middle of the town grows with every medal of its world**: a tree with presents around it in winter, a tower of tyres in the Yard, eight storeys high at the end, a flower in a cracked pot in the jungle, whose bud opens when half of all medals are won, while ladybirds come to look.
- **Four shops** wait at every square. The player opens one for stars (300 to 1500), then some stars lie there every day (15 to 75).
- Cars are on their way through the streets: a snow plough or a tow truck and a red delivery van.

- **A plot starts empty**, only a parking place is painted on the grass. Walls (100), gate (150) and roof (250) build the garage, every car has its own: Tank lives behind rusty plates, Cute under pink icing.
- **More land** comes after the roof, in seven pieces (400 to 1500): the yard grows from 18 by 16 to 44 by 40 metres, room for a small park. It joins the yard in front of the garage, nothing that stands there moves; trees and a house on the meadow make room.
- **Drawing on the ground** with a finger: stone paths, gravel, a striped lawn, steel plates, a race track, water, rows of hedges, tyres and posts. The winter town has cobbles, trodden snow, planks, a chequered floor, ice, snowy hedges, low walls and posts of ice; the jungle has stepping stones in moss, chips of bark, a floor of bamboo, a mosaic, a pond, hibiscus hedges, low bamboo and toadstools. A brush is bought once for a whole town and then draws for nothing. Lines get straight and corners round by themselves, stones appear along every edge, reeds and lilies at the water, a hedge leaves a gap for the car and for arches. A rubber and a button to take strokes back.
- **150 things** can stand in a yard, none inside the garage: its roof stays on. They are pulled from the shelf, turned and moved with a finger. Moving and putting away costs nothing. A thing always goes to the nearest place where it may stand, and the ground glows where that is.
- **The fence** comes with the walls and gets better in two steps: first the own fence of the car (150), wavy sheets for Tank, candy canes for Cute, then something on every post and a gate over the way (350). Lamps, flags and the letter box may stand in the line of the fence, so they take nothing from the yard. Party lights hang under the edge of the roof.
- **The weapon of the car, two metres large**, can be bought for the roof (600) after 50 hits with this car: a mace for Tank, a winged heart for Cute.
- One finger or the mouse slides the plot, two fingers or the right button turn it, the wheel brings it closer.
- **78 things belong to one car only**, six for most in all towns, two more in winter and two more in the jungle: a lighthouse for Pirate, a disco ball for Nightrider, a carousel for Cute, a frozen ship, a neon rink, a pink igloo, a skull rock full of gold, a ramp guarded by a cobra, a small volcano. The rest is for everybody, but every town has its own garden: bridges, hills, a rose arch and a fountain of old parts in the Yard; an igloo, a slide, an ice bear and a warm fire in winter; a swing with a seat of a leaf, an elephant whose trunk is a slide and a fountain of frogs in the jungle. Seven things come from every world, they open with its medals and are sold only in its town.
- **Five nuts** rate a garage: it is built, 8 things, 18 things, 30 things, all own things together with the great fence. More than four of one kind do not count.
- The cup for all medals of a world and the cup for owning everything stand on the square of the Yard.
- Nothing in the town changes a race.

## The first races

A new player goes straight into a race on First Snow with a car that was dealt at random; from then on the car that was driven last waits. One line at a time tells what to do, the first one while the lights still count, rivals are slower and the super is nearly full. After it a present waits, whatever the place was, and stands on the plot at once. The first five races bring one each, later every third race and the first one of every day.

**The big tour.** NEXT always leads to a track that has not been raced yet, through all open worlds, and its button says which one. Hunts and knockouts come along the way, each at first on a track that suits it. When every open track has been raced NEXT leads to the nearest medal that this car can still win. SPACE races the same one again.

**Nobody drives alone.** In the first races two rivals stay near the player, a little in front of him, so there is somebody to shoot at and to overtake; in the lowest two leagues everybody who is far ahead waits a little. No car is ever faster than usual for it, so a good driver does not feel any of it. A small mirror below the car shows who comes from behind, how far away and on which side.

**Duels with friends.** After a race or a drive against the ghost a button sends this drive to a friend as a link: over the window of the phone, through Telegram or by copying it. The friend sees a picture of the car as its owner has painted it, takes the same car and drives beside it, with the name over it. Whoever wins can strike back with his own drive. There is no server behind it: car, paint, stickers, track and all moves stand in the link itself, about 700 letters. A link of a road that has been drawn anew since then opens nothing. The name is typed by the player and goes only into his own links, on CrazyGames it is the one of his account.

**A photo of the car**, with paint, stickers and whoever rides on its roof: the toy camera in the STYLE tab. A phone sends it straight to friends, a computer saves it.

**A leader shoots back.** With nobody in front and somebody close behind, whatever flies out of a car flies backwards. A small arrow on the button says so, and the mirror shows how the rival tumbles. Rivals do it too, only not as often.

**A new day** begins with the menu, nothing lies over PLAY. The first race brings a present as a surprise, the track of the day with double stars is marked in the picture of its world, the three tasks stand behind the cup.

## The hall of triumph

The third button of the menu. Every world has a hall of its own under the open sky: on the ice in a winter evening, on steel plates at sunset, between old trees. All eight cars stand there, each in its place that never changes, on a carpet in its colour. A car starts as a figure of snow, cement or moss, becomes a wooden statue with 5 medals of this car in this world, bronze with 20, silver with 40 and golden with all 60. Five stars on the plinth fill up on the way to the next one, whoever has a statue also has a flag. A new statue waits under a cloth that stirs, and a finger pulls it off. A tap brings a car close, PLAY then leads to the first medal it can still win in this world. Beside the statues stands somebody large from a track: the snowman, the dump truck or the snake.

## Style: paint and stickers

Two toys on the right choose what lies on the shelf below the car: paint or stickers (with their packs above, and hood or doors). Free repainting in 12 colours and a sticker shop for the hood and the doors. A car keeps its pattern and shape in any colour. Stars come from race results, hits, tasks and boxes and are saved in the browser.

**Stickers**: 245 of them in 28 packs, all drawn in code. In the shop and in the surprise boxes they are 3D toys made from the same drawing, on a car they are printed flat. Eight packs of 15 follow the cars, but every sticker fits every car; 30 classics; 19 themes of 5 (holidays, seasons, space, rock, dinosaurs and so on). A tap tries a sticker on, buying is a separate button.

| Rarity | Price |
| --- | --- |
| Common | 500 |
| Rare | 1000 |
| Epic | 2000 |
| Legendary | 4000 |
| Video | free for a video, or 900 stars |

A race pays 25 to 120 stars and 5 for every hit. When stars are missing for a sticker or a repair, a video gives 100 more; there is a minute between two videos. Videos exist only on CrazyGames; everywhere else no button asks for one and those stickers cost their stars. `?ads` in the address tries them out with a pause of five seconds.

## Controls

| Action | Desktop | Phone |
| --- | --- | --- |
| Steer | A / D or left / right arrows | Left button under the left thumb, right button under the right |
| Gas | Automatic | Automatic |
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

**Graphics** in the settings: AUTO (the default) draws the best picture, makes it simpler when fewer than 25 pictures a second are drawn and brings it back later; it does not look while files arrive, and when a simpler picture does not help it goes back to the best one; HIGH always draws the best one.

## Effects on the screen

| What happens | What the player sees |
| --- | --- |
| Turbo, ram, pull of a harpoon | The edges blur and white speed lines fly past; the car and its neighbours stay sharp |
| Usual top speed | A light blur at the edges, for every car |
| A hit | Red edges, and what the road is covered with lands on the glass: thick lumps of snow, mud or oil that hold on, run down and are blown aside by the wind. So do hard landings |
| Rain, or the car wash | Drops that hang, run down and are blown aside; the wash pours water over the whole glass |
| Driving into an oil lake | Oil with all colours in its edges runs down the glass |
| The car spins | The colours fade |
| Charmed by Cute | Hearts all around the picture, the arrows of the buttons change sides. They take the place of the frame of a ready super, which comes back afterwards |
| The player spins a rival nearby | Time slows down for a moment, at most once in 3 seconds |
| The player shoots | Time slows down little by little, almost stands still and comes back the same way, one second in all (one and a half for a super), the camera leans in and sounds get dull. The clock of the race slows down too, so it changes nothing in the race |
| A swap | Violet flash and ripples |
| A fall under a jump | In winter a sheet of water runs off, shards of ice grow from the edges, melt and drip; in the Yard oil runs down the glass |
| SUPER is ready | Real models stand around the picture, every car has its own: fire climbs from chrome exhausts (Speedster), rusty armour with spikes slams shut (Tank), neon tubes flicker on and lightning jumps (Nightrider), tyres spin in smoke (Drifter), rails of a ship with gold (Pirate), hearts and bows beat (Cute), striped barriers with warning lamps (Rebel), leaves with bombs and a sight (Military). They come in a wave from the button of the super, a lamp runs around them, and they fly apart when it is used |

None of them changes the race. Slow devices keep the blur for turbo only, the slowest ones lose the blur, the ripples and the faded colours. People who ask their system for less motion see no blur, lines, ripples or flashes.

## Languages

The game speaks the language of the device by itself, in Telegram the one of Telegram: English, Ukrainian, Spanish, Portuguese, French, German, Italian, Polish, Turkish, Dutch, Indonesian, Romanian, Czech, Hungarian, Swedish, Vietnamese, Japanese and Korean. For everybody else it is English. Another one can be chosen in the settings, `?lang=de` tries one. Names of cars and stickers are the same everywhere.

## Where it is now

Done: three worlds with five tracks each, ways to choose from, dead loops, walls to drive on, four modes and medals, jumps, falls and shortcuts, a town for every world with a garage for every car, presents, eight cars, combat, bots, synthesised sounds, minimap, picture quality HIGH or AUTO.

**On CrazyGames** the game loads their module (`src/platform/crazy.ts`) before anything else: it says when somebody plays, keeps everything with the account of the player instead of the browser, takes the language and the silence of the page and shows ads. An ad comes only between two races, not before the fourth and at most every three minutes. When the module does not answer the game goes on without it. `?useLocalSdk=true` tries it out on this computer. Test switches like `?all` do nothing there.

When the game opens, the car that was driven last waits and PLAY goes on where the tour has stopped. The player can still choose others.

`?track=double` (the beginning of any name) opens a track directly, `?car=tank` opens a car, `?all` opens all tracks, modes and things for good in this browser and gives 10 000 stars once, `?first` starts with the race that teaches. `?player=2` (any word) is a game of its own in the same browser: several people can try the game on one phone, each from the beginning.

The files come in turns (`core/queue`): first what the picture of the menu shows, about 4 MB, then the cars and the track of the race behind PLAY, then the rest of the town. While a race is going on the files of the next track are fetched. A lost signal is tried again for about 20 seconds, a bar shows how far it is.

On a computer no mouse is needed: arrows or WASD walk over all buttons, SPACE does the main thing, ESC goes back, 1 to 3 open the tabs, 4 what belongs to the open one (style, garage), M the tracks, left and right ride through the town (and from town to town on its map), R turns a thing. After the finish Q goes on to the next track, SPACE races again; the menu is for the mouse.

Next: music; CrazyGames release.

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
  hall/      the halls of triumph: places, statues, light and how a new one is unveiled
  secret/    the golden animals of the worlds
  town/      the towns of garages, one for every world: streets, shops, the middle that grows, plots, land, things and where they may stand, what is drawn on the ground, camera
  maps/      track data (`plans/`), road building, one folder of surroundings per world
  ai/        rival driving and tactics
  ui/        HUD, tags, minimap, styles (`css/`), buttons in the style of every car (`skins/`)
  audio/     synthesised sounds
  i18n/      texts in 18 languages
  platform/  Telegram Mini App, CrazyGames integration
  assets/    models of cars and map props with their paint, generated by `art/`
art/         scripts that model and paint cars and props (Python and Blender, no manual work)
bot/         Telegram bot that opens the game (Go)
stats/       Server and panel of the statistics (Go, React), off until the build knows its address
public/      home screen icons, cover, web app manifest
scripts/     checks of project rules and translations, balance test, small pictures and the name for the menu
tests/       Playwright smoke tests
```

Which code belongs where, and the rules for AI agents: [AGENTS.md](AGENTS.md).

## Workflow

- All changes go through a pull request into `main`; direct pushes are blocked.
- CI (`.github/workflows/ci.yml`) runs typecheck, build and the smoke test on every PR.
- After merge, `.github/workflows/pages.yml` builds `dist/` and deploys it to GitHub Pages.
