"""The home garage after the repair. Things look along +x, their back is at x = 0."""
import os
import sys

from paper import *

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'icons'))

RED, CREAM, DARK, YELLOW, BLUE = '#d8281f', '#fff1d6', '#3a3646', '#ffc21c', '#2f7fd8'
CLEAN = dict(wear=.04, scratch=.12, dirt=.05)

PICTURE = 1408


def paintwork(color, name=None, **kw):
    return lacquer(name or 'p' + color, color, **{**CLEAN, **kw})


def planks(name='planks', color='#c98544', **kw):
    grain = lambda g, b: g.scale(b, g.add(.88, g.mul(g.noise(2.6, 4, .55, vec=g.stretched(.5, 3, 3)), .28)))
    return surface(name, color, **{**dict(rough=.45, edge=.8, edge_color='#ffdca0', wear=.05, wear_metal=0, scratch=.2, dirt=.08, tone=.24, custom=grain, wheel=True), **kw})


def shine(name='shine', color='#c4cad8'):
    return steel(name, color, rust=0, wear=.02, edge=1)


def bin_():
    """Clean corner: a red bin with a pedal and a broom."""
    o = spot('homebin')
    k = dict(node='homebin')
    lathe('bin', [(0, .0001), (0, .58), (.10, .62), (1.5, .66), (1.56, .70), (1.64, .70), (1.80, .56), (1.92, .26), (1.95, .0001)], paintwork(RED), origin=o, axis=(0, 0, 1), seg=36, sharp=45, **k)
    ring('band', o + V(0, 0, 1.52), (0, 0, 1), .69, .05, shine(), seg=36, sides=8, **k)
    box('pedal', (.42, .30, .08), o + V(.72, 0, .07), shine(), bevel=.02, **k)
    tube('broom', [o + V(-.1, 1.3, .55), o + V(-.45, 1.1, 3.4)], .055, planks(), corner=0, sides=10, **k)
    hull('brush', [o + V(x, 1.35 + y, z) for x, y, z in ((-.22, -.45, .55), (.12, -.45, .55), (-.22, .45, .55), (.12, .45, .55), (-.3, -.58, 0), (.2, -.58, 0), (-.3, .58, 0), (.2, .58, 0))], surface('straw', '#e8b94a', rough=.95, edge=.5, wear=0, dirt=.1, tone=.5), bevel=.03, **k)


def gate():
    """Red rolling door with a white stripe and windows. 5 m wide."""
    o = spot('gate')
    k = dict(node='gate')
    frame_ = paintwork(DARK)
    for y in (-2.7, 2.7):
        box('post', (.46, .40, 4.6), o + V(.22, y, 2.3), frame_, bevel=.05, seg=3, **k)
        for i in range(5):
            hull('hazard', [o + V(.46, y + dy, .3 + i * .5 + z) for dy, z in ((-.17, 0), (-.17, .2), (.17, .22), (.17, .42))] + [o + V(.44, y + dy, .3 + i * .5 + z) for dy, z in ((-.17, 0), (-.17, .2), (.17, .22), (.17, .42))], paintwork(YELLOW), bevel=0, **k)
    box('drum', (1.0, 5.8, .84), o + V(.5, 0, 4.72), frame_, bevel=.10, seg=3, **k)
    for i in range(12):
        z = .2 + i * .345
        box('slat', (.12, 5.0, .325), o + V(.14, 0, z), paintwork(CREAM if i in (5, 6) else RED), bevel=.05, seg=3, **k)
    for y in (-1.5, -.5, .5, 1.5):
        hull('window', [o + V(.215, y + dy, 3.3 + dz) for dy in (-.36, .36) for dz in (-.20, .20)] + [o + V(.1, y + dy, 3.3 + dz) for dy in (-.36, .36) for dz in (-.20, .20)], glass('pane', '#5a8fc8'), bevel=.03, **k)
    box('grip', (.14, .9, .10), o + V(.26, 0, .62), shine(), bevel=.04, **k)


def bench():
    """Workbench with drawers, a vise and a board full of tools."""
    o = spot('bench')
    k = dict(node='bench')
    box('top', (1.75, 4.6, .18), o + V(.9, 0, 1.36), planks(), bevel=.05, seg=3, **k)
    for y in (-1.55, 1.55):
        box('chest', (1.45, 1.3, 1.24), o + V(.85, y, .64), paintwork(BLUE), bevel=.05, seg=3, **k)
        for i in range(3):
            box('drawer', (.06, 1.14, .32), o + V(1.59, y, .32 + i * .38), paintwork('#4a98ee'), bevel=.025, **k)
            box('grip', (.07, .5, .06), o + V(1.65, y, .38 + i * .38), shine(), bevel=.02, **k)
    box('step', (1.1, 1.8, .08), o + V(.7, 0, .35), planks(), bevel=.02, **k)
    iron = paintwork('#4a5468', 'iron')
    box('vise', (.5, .42, .30), o + V(1.35, .9, 1.60), iron, bevel=.05, **k)
    for x in (1.28, 1.62):
        box('jaw', (.14, .62, .26), o + V(x, .9, 1.80), iron, bevel=.03, **k)
    cyl('screw', o + V(1.6, .9, 1.62), o + V(2.0, .9, 1.62), .05, shine(), seg=12, **k)
    cyl('bar', o + V(1.95, .62, 1.62), o + V(1.95, 1.18, 1.62), .03, shine(), seg=8, **k)
    box('board', (.10, 4.4, 2.1), o + V(.06, 0, 2.95), paintwork('#ffd98a', rough=.7), bevel=.03, **k)
    box('rail', (.16, 4.6, .12), o + V(.08, 0, 4.03), paintwork(DARK), bevel=.03, **k)
    for i, y in enumerate((-1.9, -1.55, -1.2, -.85)):  # spanners by size
        n = 1.15 - i * .17
        beam('spanner', o + V(.15, y, 3.75), o + V(.15, y, 3.75 - n), .10, .05, shine(), bevel=.015, **k)
        for z in (3.75, 3.75 - n):
            ring('eye', o + V(.15, y, z), (1, 0, 0), .10, .045, shine(), seg=14, sides=6, **k)
    beam('hammer', o + V(.15, -.25, 2.35), o + V(.15, -.25, 3.55), .09, .09, planks(), bevel=.02, **k)
    box('head', (.24, .72, .24), o + V(.18, -.25, 3.62), shine('head', '#9aa2b4'), bevel=.05, **k)
    for i, (y, c) in enumerate(((.35, RED), (.62, YELLOW), (.89, '#3fbf4a'))):
        cyl('driver', o + V(.16, y, 3.0), o + V(.16, y, 3.6), .10, paintwork(c), seg=12, bevel=.03, **k)
        cyl('blade', o + V(.16, y, 2.45), o + V(.16, y, 3.0), .035, shine(), seg=8, **k)
    ring('tape', o + V(.18, 1.55, 3.4), (1, 0, 0), .30, .12, paintwork('#ff7a1c'), seg=26, sides=10, **k)
    for i, c in enumerate((RED, BLUE, YELLOW)):
        lathe('pot', [(0, .0001), (0, .19), (.36, .19), (.38, .21), (.40, .19), (.40, .0001)], paintwork(c), origin=o + V(.45, -.75 + i * .5, 1.45), axis=(0, 0, 1), seg=20, sharp=40, **k)


def sign():
    """TINY HAVOC in glowing letters on a dark board, 7 m wide; the board is one node, the light of the letters another."""
    from stamps import letters
    import shapely
    from slabs import slab_at
    o = spot('sign')
    for light in ('sign_on', 'sign_off'):
        pivot(light, o)
        kit.STATIC.add(light)
    k = dict(node='sign')
    hull('board', [o + V(x, y, z) for x in (.05, .30) for y, z in ((-3.6, -1.2), (3.6, -1.2), (3.85, -.9), (3.85, .9), (3.6, 1.2), (-3.6, 1.2), (-3.85, .9), (-3.85, -.9))], paintwork('#2a2438', rough=.4), bevel=.08, seg=3, **k)
    word = letters(dict(text='TINY HAVOC', x=50, y=50, size=26, turn=0))
    slab_at(word.buffer(1.0), paintwork('#4a4460'), o, .30, .42, .052, **k)
    for letter in shapely.get_parts(word):
        color = '#fff6e8' if letter.centroid.x < 38 else '#ffa31c'
        slab_at(letter.buffer(-.55), color, o, .42, .50, .052, node='sign_on')
        slab_at(letter.buffer(-.55), surface('dead', '#77728a', rough=.3, wear=0, dirt=.5), o, .42, .50, .052, node='sign_off')


def turntable():
    """Round stage under the car, 6.6 m wide, with a checkered edge."""
    o = spot('turntable')
    k = dict(node='turntable')
    up = dict(origin=o, axis=(0, 0, 1), seg=64, sharp=35)
    lathe('foot', [(0, .0001), (0, 3.5), (.10, 3.5), (.16, 3.42)], paintwork(DARK), **up, **k)
    lathe('top', [(.16, 3.42), (.26, 3.36), (.30, 3.28), (.30, 3.0)], paintwork(YELLOW), **up, **k)
    lathe('plate', [(.30, 3.0), (.285, 2.95), (.285, .0001)], shine('plate', '#8f97a8'), **up, **k)
    for i in range(36):
        if i % 2:
            a, b = (math.tau * (i + d) / 36 for d in (0, 1))
            plate('check', [o + V(math.cos(t) * r, math.sin(t) * r, .306) for t, r in ((a, 3.02), (b, 3.02), (b, 3.26), (a, 3.26))], paintwork('#1d1a24'), thick=.01, bevel=0, **k)
    for i in range(12):
        t = math.tau * i / 12
        beam('rib', o + V(math.cos(t) * .6, math.sin(t) * .6, .29), o + V(math.cos(t) * 2.8, math.sin(t) * 2.8, .29), .07, .02, shine('rib', '#c8cede'), bevel=0, **k)


def build():
    bin_()
    gate()
    bench()
    sign()
    turntable()
