"""The tab of the hall of triumph: the chosen car itself, cast in gold, on a red plinth. The cars are those of `art/cars`."""
import importlib

from forms import *

import kit
import paint
import studio

CARS = ('speedster', 'tank', 'nightrider', 'drifter', 'pirate', 'cute', 'rebel', 'military')
LONG = 4.7  # metres of a statue from nose to tail
TOP = 1.44  # of the plinth
DEEP, BRIGHT = (0xc0, 0x6c, 0x08), (0xff, 0xcc, 0x34)


def cast(color):
    """Dark places of a car stay darker in gold, so its shape can be read."""
    r, g, b = (int(color[i:i + 2], 16) / 255 for i in (1, 3, 5))
    k = min(1, max(0, (r * .3 + g * .59 + b * .11) * 1.7 - .06))
    return '#%02x%02x%02x' % tuple(round(a + (c - a) * k) for a, c in zip(DEEP, BRIGHT))


def golden(build):
    """Runs the script of a car, every paint in it becomes gold."""
    usual = paint.surface

    def surface(name, color='#ffffff', *_, **kw):
        return usual(f'gold_{name}', cast(color), rough=.2, metal=.55, edge=.8, edge_color='#fff2b0', wear=0, scratch=0, dirt=0, tone=.08, shadow='#8f4a04')

    users = [m for m in list(sys.modules.values()) if getattr(m, 'surface', None) is usual]
    for module in users:
        module.surface = surface
    paint.MATERIALS['glow'] = surface('glow', '#fff0c0')
    try:
        build()
    finally:
        for module in users:
            module.surface = usual


def plinth():
    k = dict(axis=(0, 0, 1), seg=52, sharp=40, node='hall')
    marble = lacquer('marble', '#f2ecff', rough=.3, edge=.8, edge_color='#ffffff', shadow='#8a7fb8')
    velvet = lacquer('velvet', '#d8202e', rough=.5, edge=.6, edge_color='#ff8a80')
    metal = gold('statue', '#ffc02a', wear=0)
    lathe('step', [(0, .0001), (0, 2.26), (.10, 2.32), (.34, 2.32), (.42, 2.24), (.42, .0001)], marble, **k)
    lathe('drum', [(.42, 1.90), (.52, 1.84), (1.06, 1.84), (1.16, 1.94), (1.16, .0001)], velvet, **k)
    lathe('rim', [(1.10, 1.88), (1.12, 2.10), (1.20, 2.16), (1.34, 2.16), (1.40, 2.08), (1.40, .0001)], marble, **k)
    ring('band', (0, 0, .74), (0, 0, 1), 1.86, .09, metal, seg=52, sides=10, node='hall')
    front = place((1.88, 0, .78), (0, 0, 0)) @ place((0, 0, 0), (90, 0, 90))
    flat('badge', rounded(star(.56, .28), .06), -.03, .05, metal, m=front, node='hall', bevel=0, sharp=60)


def statue(car):
    golden(importlib.import_module(car).build)
    seats = [studio.every_placement(part) for part in kit.PARTS]  # wheels are modelled beside the car
    ends = [p @ v.co for part, places in zip(kit.PARTS, seats) for p in places for v in part.mesh.vertices]
    nose, tail, floor = max(p.x for p in ends), min(p.x for p in ends), min(p.z for p in ends)
    by = place((0, 0, TOP), (0, 0, 62), (LONG / (nose - tail),) * 3) @ place((-(nose + tail) / 2, 0, -floor), (0, 0, 0))
    for part, places in zip(kit.PARTS, seats):
        first = by @ places[0]
        part.copies = [by @ p @ first.inverted() for p in places[1:]]
        part.mesh.transform(first)
        if part.glow:
            part.mesh.materials.clear()
            part.mesh.materials.append(paint.MATERIALS['glow'])
    plinth()
