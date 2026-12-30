# Car and prop models

The eight cars and the things on the maps are drawn by code. Python scripts build the shapes in Blender (the `bpy` package, no Blender window needed), paint them and bake the paint into pictures. Nothing here runs in the browser and nothing here is needed to build the game: the finished files are committed in `src/assets/cars/` and `src/assets/maps/`.

| File | Job |
| --- | --- |
| `cars/<car>.py` | One car: `livery()` draws the pattern, `build()` puts the parts together |
| `cars/kit.py`, `cars/shapes.py`, `cars/trim.py` | Finishing and symmetry; boxes, plates, lathes, tubes; mudguards, spikes, chains, lamps |
| `cars/bodywork.py`, `cars/windows.py`, `cars/wheels.py` | Body shells, vents, sticker areas; cabins and windows; wheels |
| `cars/nodes.py`, `cars/paint.py` | Shader language; materials with worn edges, scratches, rust, dirt, chrome |
| `cars/sheets.py` | Pattern drawings seen from the top, side, front and rear |
| `cars/studio.py`, `cars/look.py`, `cars/peek.py` | Quick preview pictures of cars and of props |
| `cars/sight.py`, `cars/atlas.py`, `cars/pack.py`, `cars/export.py`, `cars/build.py` | Drop hidden faces, unwrap, pack, bake and save one car |
| `props/props.py` | Common start of every prop script. One script is one paint picture, `spot(name)` starts a new prop |
| `props/frost.py`, `props/festive.py`, `props/winter.py`, `props/xmas.py`, `props/cabins.py` | The winter world: words for snow, icicles, bricks and knitting; for bulbs, stripes, bows and logs; snowman, sled, fir; tree, presents, lantern; houses and the arch |
| `props/goldpaint.py`, `props/penguin.py` | Polished gold with painted reflections, wool, glass and pressed snow; the golden penguin in pieces and his footprint |
| `props/racergear.py`, `props/raccoon.py`, `props/paws.py` | The goggles all golden racers wear, and how pieces come to their places (`TOGETHER[0] = True` builds an animal in one piece for a picture); the golden raccoon, his tyre, his paws in oil |
| `props/garagekit.py`, `props/garage<car>.py` | The garages of the town: what all share, then walls, gate and roof of each |
| `props/housekit.py`, `props/townhouses.py`, `props/townshops.py` | Words for houses (roof tiles one by one, stones at the corners, plaster over bricks, windows, doors, awnings, crates); cottage and villa; bakery, fruit shop, water tower, fountain |
| `props/leafkit.py`, `props/towngreen.py` | Everything green: hundreds of leaves over a dark body, flowers with petals; trees, bushes, benches and lamps of the town, the podium and the cups |
| `props/snowkit.py`, `props/winterrows.py`, `props/wintergarden.py` | Words for the winter town (caps and drifts of snow, ice with cracks, icicles, logs); hedge, wall and posts that are drawn; igloo, slide, bear, fire, arch and more |
| `props/ice<car>.py` | Two things for every car that only the winter town sells, two cars in one script |
| `props/snowroofs.py` | A cap of snow for the roof of every garage, cut from the shape of its roof |
| `props/shopkit.py`, `props/shopsyard.py`, `props/shopswinter.py` | The shops at the squares: a hut with a counter and an awning, then the giant thing on its roof |
| `props/hallkit.py`, `props/halls.py`, `props/hallprops.py` | The halls of triumph: measures that all plinths share; plinths and blocks of every world and the coils of the snake; cloth, stars, bands, carpets and flags that are white and take the colour of the car in the game, the golden drum |
| `props/towncentre.py` | The tower of tyres, storey by storey, and the tow truck |
| `props/towncars.py` | What else drives through the streets: a delivery van, a snow plough |
| `props/ironkit.py` | Words for props of the quality of a car: wavy sheets, riveted plates, tyres with lugs (`plain` ones for rows beside a road), `tyre_pile`, `again` (builds a thing once and copies it), drums, windows, rust with a rim |
| `props/fences.py` | The fences of the eight garages: a piece, what stands on its post, the gate |
| `props/rooftops.py` | The weapon of every car, large, for the roof of its garage |
| `props/thingkit.py`, `props/things<car>.py` | Things that only one car can put around its garage, and the paint and words they share (rope, crates, boulders, bolt heads) |
| `props/thingsshop.py` | The workshop shelf that fits every garage: bench, cone, carpet, bulbs |
| `props/weekthings.py` | Prizes for the events of the week |
| `props/bowling.py` | The snowman bowling of First Snow: the giant host with his arm and his hat apart, a small one that flies, its bucket |
| `props/yardbig.py`, `props/yardjunk.py` | The yard of the repair shop: workshop, look-out, pipe, truck, tyres, boxes |
| `props/yardwash.py`, `props/yardpress.py`, `props/yardtruck.py`, `props/yardoil.py` | The stunts of the Yard: the car wash with its brushes, the scrap press and cars pressed into cubes, the giant truck (body, bed and load apart, the bed turns), pumps, tanks and the torn ends of a bridge |
| `props/sloth.py`, `props/slothhat.py`, `props/slothprint.py` | The golden sloth of the jungle in pieces, his explorer's hat, the leaf he races on, his footprint with three claws |
| `props/junglehouses.py`, `props/shopsjungle.py`, `props/junglecentre.py`, `props/junglegarden.py`, `props/junglepark.py`, `props/junglerows.py` | The town of the jungle: huts, four shops, the flower that grows on its square, everything for the gardens, rows that are drawn and what lies at the water |
| `props/wild<car>.py` | Two things for every car that only the jungle town sells, two cars in one script |
| `props/junglekit.py`, `props/junglestunts.py`, `props/junglemonkey.py`, `props/junglebeasts.py`, `props/junglebig.py`, `props/junglegreen.py` | The jungle: words for bamboo, rope, banana leaves and hibiscus; mushroom and coconut; the monkey (its free arm apart) and its tree; elephant and snake in pieces; tree house, flower arch, watering can, the gate of a coconut, the cup; everything green |
| `ground/tile.py`, `ground/shoot.py`, `ground/frozen.py`, `ground/asphalt.py`, `ground/yard.py`, `ground/garden.py`, `ground/snowyard.py`, `ground/jungle.py`, `ground/junglelawn.py` | Roads, walls and ground: a piece is modelled like a toy, photographed from above and repeats without a seam. `python shoot.py w_ice` in `ground/`, `--draft` for a small one in `/tmp/surfaces` |
| `worlds/scene.py`, `worlds/land.py`, `worlds/winter.py`, `worlds/yard.py`, `worlds/jungle.py` | The picture of a world for its screen, put together from the props: `python winter.py` in `worlds/`; `--piece` takes only a part of it anew |
| `icons/tabs.py`, `icons/skills.py`, `icons/supers.py`, `icons/prizes.py`, `icons/medals.py`, `icons/forms.py`, `icons/shoot.py` | Toys for the tabs, the buttons and the signs, the shapes they share, and their photographs with an ink line: `python shoot.py rocket shield` in `icons/` |
| `cover/key-art.jpg`, `cover/cut.py` | Key art, painted with ChatGPT from pictures of our cars, and the script that cuts the cover and the icon out of it |
| `props/super<car>.py`, words in `props/superkit.py` | The frames around the screen while a super is ready. The player looks from +x, the origin lies on the edge of the screen, a metre is a tenth of its height. `ui/charge/layouts` says where the parts stand |
| `ship.mjs` | Adds the light version for far cars and packs the shape |

## Change a car

```bash
uv venv --python 3.13 .venv && uv pip install --python .venv/bin/python bpy numpy pillow
cd cars
../.venv/bin/python look.py pirate front back   # preview in /tmp/r_pirate_*.png
../.venv/bin/python build.py pirate             # about 5 minutes: pictures and the raw shape
../.venv/bin/python build.py ../props/xmas      # props work the same way
cd .. && npm ci && node ship.mjs pirate xmas   # packs the shapes into src/assets
```

## Craft notes: what has proved itself

How a prop gets as good as a car. Keep adding to this list.

- **Dark lines** in every gap: `paint.LINES = .06` at the top of the script (width in metres), or `ink=` for one material. This does more for the look than anything else.
- **Real parts instead of drawn ones** when they are larger than about 10 cm: tiles, boards, stones at the corners, leaves, bolts, stripes of an awning. Model one, give the rest as `copies=`: they share its paint, so they cost triangles but no picture. Paint 3 to 6 different ones, then nobody sees the copies.
- **Uneven on purpose**: every tile a little turned, stones of different length, boards that stand out in turns by 1 or 2 cm, a patch in the sail.
- **Bolts, clamps, caps, feet**: a plain box looks cheap, a box with a foot, a cap and four bolt heads looks like a toy.
- **Tyres** always come from `tread_tyre`, never a plain ring. In heaps and stacks `tyre_pile` paints one and copies it, so all of them are sharp. A phone only sees the light version: `THIN` in `ship.mjs` keeps enough triangles for the lugs.
- **Crowns** under hundreds of leaves go into `LEAVES` of `ship.mjs`: from far away a leaf is two triangles and only a share of them is left. Simplified like other shapes they lose their leaves first and turn into dark balls. `LOW` there makes a third version of plants that stand by the hundred, for the far end of a town (`put(..., 'low')`).
- **Green things** are never balls: `foliage` puts leaves like tiles over an uneven body, dark below, light on top.
- **Glowing parts** (`glow_rod`, `lamp`, `kit._glow`) sit in a dark frame, otherwise they look pasted on.
- **Nothing in the same plane**: two faces at the same height give black patches. Let one stand out by at least 4 mm.
- **Pale colours turn grey** in dark corners: give pink, cream and white their own `shadow=`.
- **Points of the picture**: 100 on a metre of wall, 180 on small things. `--size=2560` for a garage or two houses, 2048 for a set of six things. `SHARP = True` writes the large picture for computers and half of it for phones.
- **Baking** groups parts that do not touch (`atlas.join_far_ones`), a set takes 4 to 7 minutes. Before that every part was baked alone and it took half an hour.
- **Look first**: `python peek.py garagecute /tmp/cute.jpg` in `cars/` draws every prop of a script in a minute, without baking. `cute_walls+cute_gate+cute_roof` puts parts together.

## What the game expects

- Axes in the scripts: +x is the nose, +y the left side, z is up, metres. The export turns them into the game's axes.
- `<car>.glb` holds the nodes `body`, `wheel_front`, `wheel_rear` (left wheels at the origin), moving parts (`fan`, `dish`, `antenna`, `bow`, `sail`, `flag`, `harpoon`, `swing_left`, `swing_right`), sticker patches `sticker_hood`, `sticker_left`, `sticker_right`, and a `_far` twin of every painted node.
- Scene notes: `hubs` (where wheels sit), `pivots` (what moving parts turn around), `marks` (`flame_*`, `smoke_*`, `underglow`).
- `<car>_color.webp` is the paint, `<car>_sharp.webp` the same twice as sharp for the player's car, `<car>_data.webp` has red = may be repainted, green = roughness, blue = metal.
- `PAINT` in the script and `color` in `src/vehicles/specs.ts` must be the same colour, otherwise repainting looks wrong.
- The shape and the paint must come from the same `build.py` run.
- A new moving part needs a line in `src/vehicles/moves.ts`.
