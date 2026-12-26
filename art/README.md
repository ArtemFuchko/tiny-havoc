# Car and prop models

The eight cars and the things on the maps are drawn by code. Python scripts build the shapes in Blender (the `bpy` package, no Blender window needed), paint them and bake the paint into pictures. Nothing here runs in the browser and nothing here is needed to build the game: the finished files are committed in `src/assets/cars/` and `src/assets/maps/`.

| File | Job |
| --- | --- |
| `cars/<car>.py` | One car: `livery()` draws the pattern, `build()` puts the parts together |
| `cars/kit.py`, `cars/shapes.py`, `cars/trim.py` | Finishing and symmetry; boxes, plates, lathes, tubes; mudguards, spikes, chains, lamps |
| `cars/bodywork.py`, `cars/windows.py`, `cars/wheels.py` | Body shells, vents, sticker areas; cabins and windows; wheels |
| `cars/nodes.py`, `cars/paint.py` | Shader language; materials with worn edges, scratches, rust, dirt, chrome |
| `cars/sheets.py` | Pattern drawings seen from the top, side, front and rear |
| `cars/studio.py`, `cars/look.py` | Quick preview pictures |
| `cars/sight.py`, `cars/atlas.py`, `cars/pack.py`, `cars/export.py`, `cars/build.py` | Drop hidden faces, unwrap, pack, bake and save one car |
| `props/tools.py`, `props/parts.py`, `props/redcar.py` | Things in the garage. One script is one paint picture, `spot(name)` starts a new prop |
| `props/street.py`, `props/winter.py`, `props/boot.py`, `props/bluecar.py`, `props/houses.py` | Things on the snowy street; `props/frost.py` has their snow, icicles, bricks and knitting |
| `props/books.py`, `props/desk.py`, `props/school.py`, `props/case.py` | Things on the school desk; `props/paper.py` has their covers, pages and squared paper |
| `props/festive.py`, `props/xmas.py`, `props/cabins.py` | The winter world: bulbs, stripes, bows and logs; tree, presents, lantern; houses and the arch |
| `props/garagekit.py`, `props/garagesa.py`, `props/garagesb.py` | The garages of the town: walls, gate and roof of each |
| `props/townhouses.py`, `props/towngreen.py` | Houses, trees, fences, benches and lamps of the town, the podium and the cups |
| `props/ironkit.py` | Words for props of the quality of a car: wavy sheets, riveted plates, tyres with lugs, drums, windows, rust with a rim |
| `props/garagetank.py`, `props/thingstank.py` | The garage of the Tank and its own things, the first ones of this quality |
| `props/fences.py` | The fences of the eight garages: a piece, what stands on its post, the gate |
| `props/rooftops.py` | The weapon of every car, large, for the roof of its garage |
| `props/ownthings1.py` to `props/ownthings4.py` | Things that only one car can put around its garage, two cars in each script |
| `props/weekthings.py` | Prizes for the events of the week |
| `props/yardbig.py`, `props/yardjunk.py` | The yard of the repair shop: workshop, look-out, pipe, truck, tyres, boxes |
| `ground/tile.py`, `ground/shoot.py`, `ground/frozen.py`, `ground/garage.py`, `ground/yard.py` | Roads, walls and ground: a piece is modelled like a toy, photographed from above and repeats without a seam. `python shoot.py w_ice` in `ground/`, `--draft` for a small one in `/tmp/surfaces` |
| `worlds/scene.py`, `worlds/land.py`, `worlds/winter.py`, `worlds/yard.py` | The picture of a world for its screen, put together from the props: `python winter.py` in `worlds/`; `--piece` takes only a part of it anew |
| `icons/tabs.py`, `icons/skills.py`, `icons/supers.py`, `icons/prizes.py`, `icons/medals.py`, `icons/forms.py`, `icons/shoot.py` | Toys for the tabs, the buttons and the signs, the shapes they share, and their photographs with an ink line: `python shoot.py rocket shield` in `icons/` |
| `cover/key-art.jpg`, `cover/cut.py` | Key art, painted with ChatGPT from pictures of our cars, and the script that cuts the cover and the icon out of it |
| `ship.mjs` | Adds the light version for far cars and packs the shape |

## Change a car

```bash
uv venv --python 3.13 .venv && uv pip install --python .venv/bin/python bpy numpy pillow
cd cars
../.venv/bin/python look.py pirate front back   # preview in /tmp/r_pirate_*.png
../.venv/bin/python build.py pirate             # about 5 minutes: pictures and the raw shape
../.venv/bin/python build.py ../props/tools     # props work the same way
cd .. && npm ci && node ship.mjs pirate tools   # packs the shapes into src/assets
```

## What the game expects

- Axes in the scripts: +x is the nose, +y the left side, z is up, metres. The export turns them into the game's axes.
- `<car>.glb` holds the nodes `body`, `wheel_front`, `wheel_rear` (left wheels at the origin), moving parts (`fan`, `dish`, `antenna`, `bow`, `sail`, `flag`, `harpoon`, `swing_left`, `swing_right`), sticker patches `sticker_hood`, `sticker_left`, `sticker_right`, and a `_far` twin of every painted node.
- Scene notes: `hubs` (where wheels sit), `pivots` (what moving parts turn around), `marks` (`flame_*`, `smoke_*`, `underglow`).
- `<car>_color.webp` is the paint, `<car>_sharp.webp` the same twice as sharp for the player's car, `<car>_data.webp` has red = may be repainted, green = roughness, blue = metal.
- `PAINT` in the script and `color` in `src/vehicles/specs.ts` must be the same colour, otherwise repainting looks wrong.
- The shape and the paint must come from the same `build.py` run.
- A new moving part needs a line in `src/vehicles/moves.ts`.
