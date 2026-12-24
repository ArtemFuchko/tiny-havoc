# Car models

The eight cars are drawn by code. Python scripts build the shapes in Blender (the `bpy` package, no Blender window needed), paint them and bake the paint into pictures. Nothing here runs in the browser and nothing here is needed to build the game: the finished files are committed in `src/assets/cars/`.

| File | Job |
| --- | --- |
| `cars/<car>.py` | One car: `livery()` draws the pattern, `build()` puts the parts together |
| `cars/kit.py` | Basic parts: boxes, plates, lathes, tubes, chains, lamps |
| `cars/bodywork.py` | Car parts: body shells, cabins, wheels, vents, sticker areas |
| `cars/paint.py` | Materials: worn edges, scratches, rust, dirt, chrome |
| `cars/sheets.py` | Pattern drawings seen from the top, side, front and rear |
| `cars/studio.py`, `cars/look.py` | Quick preview pictures |
| `cars/atlas.py`, `cars/pack.py`, `cars/export.py`, `cars/build.py` | Bake one car into game files |
| `ship.mjs` | Adds the light version for far cars and packs the shape |

## Change a car

```bash
uv venv --python 3.13 .venv && uv pip install --python .venv/bin/python bpy numpy pillow
cd cars
../.venv/bin/python look.py pirate front back   # preview in /tmp/r_pirate_*.png
../.venv/bin/python build.py pirate             # about 5 minutes: pictures and the raw shape
cd .. && npm ci && node ship.mjs pirate         # packs the shape into src/assets/cars
```

## What the game expects

- Axes in the scripts: +x is the nose, +y the left side, z is up, metres. The export turns them into the game's axes.
- `<car>.glb` holds the nodes `body`, `wheel_front`, `wheel_rear` (left wheels at the origin), moving parts (`fan`, `dish`, `antenna`, `bow`, `sail`, `flag`, `harpoon`, `swing_left`, `swing_right`), sticker patches `sticker_hood`, `sticker_left`, `sticker_right`, and a `_far` twin of every painted node.
- Scene notes: `hubs` (where wheels sit), `pivots` (what moving parts turn around), `marks` (`flame_*`, `smoke_*`, `underglow`).
- `<car>_color.webp` is the paint, `<car>_sharp.webp` the same twice as sharp for the player's car, `<car>_data.webp` has red = may be repainted, green = roughness, blue = metal.
- `PAINT` in the script and `color` in `src/vehicles/specs.ts` must be the same colour, otherwise repainting looks wrong.
- A new moving part needs a line in `src/vehicles/moves.ts`.
