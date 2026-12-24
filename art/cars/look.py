"""Quick look at one car: python look.py speedster [front back game side top nose] [--size WxH] [--spp N]"""
import importlib
import sys
import time

names = [a for a in sys.argv[1:] if not a.startswith('--')]
opts = {a.split('=')[0][2:]: a.split('=')[1] for a in sys.argv[1:] if a.startswith('--')}
import bodywork
import paint
import studio

paint.SAMPLES['ao'] = int(opts.get('ao', 3))

t = time.time()
bodywork.fresh()
importlib.import_module(names[0]).build()
tris = sum(sum(len(p.vertices) - 2 for p in part.mesh.polygons) * len(studio.every_placement(part)) for part in bodywork.PARTS)
print('parts', len(bodywork.PARTS), 'triangles', tris, 'build', round(time.time() - t, 1))
if 'tris' in opts:
    for n, p in sorted(((sum(len(q.vertices) - 2 for q in p.mesh.polygons) * len(studio.every_placement(p)), p.name) for p in bodywork.PARTS), reverse=True)[:14]:
        print(f'{n:7d} {p}')
if 'show' in opts:
    for m in paint.MATERIALS.values():
        if 'ports' in m:
            paint.show(m, opts['show'])
studio.stage()
w, h = map(int, opts.get('size', '760x540').split('x'))
for v in names[1:] or ['front']:
    t = time.time()
    studio.shoot(f'/tmp/r_{names[0]}_{v}.png', v, (w, h), int(opts.get('spp', 10)))
    print(v, round(time.time() - t, 1))
