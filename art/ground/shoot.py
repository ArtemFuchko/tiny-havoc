"""python shoot.py [names] [--draft] -> src/assets/surfaces/<name>_color.webp and _normal.webp, see tile.py. A draft is four times smaller and goes to /tmp only."""
import sys

import asphalt
import garden
import jungle
import junglelawn
import snowyard
import tile
import yard
import frozen

PICTURES = {**asphalt.PICTURES, **frozen.PICTURES, **garden.PICTURES, **jungle.PICTURES, **junglelawn.PICTURES, **snowyard.PICTURES, **yard.PICTURES}
names = [a for a in sys.argv[1:] if not a.startswith('--')] or PICTURES
draft = '--draft' in sys.argv
if draft:
    tile.OUT = '/tmp/surfaces'
for name in names:
    model, size, px, *more = PICTURES[name]
    tile.shoot(name, model, size, tuple(p // (4 if draft else 1) for p in px), **(more[0] if more else {}))
