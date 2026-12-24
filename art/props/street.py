"""Things on a snowy sidewalk: hydrant, traffic cone, coffee to go, trash can, street lamp."""
from frost import *


def hydrant():
    o = spot('hydrant')
    red = surface('hydrant_red', '#d0211c', rough=.32, edge=.8, edge_color='#ff9a80', wear=.2, tone=.16, scratch=.3, dirt=.1, custom=frosted(.12))
    k = dict(origin=o, axis=(0, 0, 1), node='hydrant')
    lathe('foot', [(0, .0001), (0, .86), (.05, .9), (.2, .9), (.26, .84), (.3, .66), (.34, .62)], red, seg=28, sharp=35, **k)
    lathe('barrel', [(.3, .62), (.36, .58), (1.5, .56), (1.56, .6), (1.6, .72), (1.72, .74), (1.78, .7), (1.8, .58)], red, seg=28, sharp=35, **k)
    lathe('dome', [(1.78, .62), (1.86, .62), (2.0, .57), (2.16, .43), (2.24, .26), (2.27, .18), (2.42, .17), (2.44, .13), (2.44, .0001)], red, seg=28, sharp=40, **k)
    for i in range(6):
        a = math.pi / 3 * i
        cyl('bolt', o + V(math.cos(a) * .76, math.sin(a) * .76, .24), o + V(math.cos(a) * .76, math.sin(a) * .76, .32), .075, red, seg=6, bevel=.01, node='hydrant')
    for axis, r, at in (((1, 0, 0), .33, 1.12), ((0, 1, 0), .25, 1.24), ((0, -1, 0), .25, 1.24)):
        lathe('nozzle', [(.45, r), (.62, r), (.64, r * 1.22), (.76, r * 1.22), (.8, r * 1.1), (.86, r * 1.0), (.88, r * .3), (1.0, r * .28), (1.0, .0001)], red, origin=o + V(0, 0, at), axis=axis, seg=18, sharp=35, node='hydrant')
    cap('snow_top', o + V(0, 0, 2.16), .42, .42, 'hydrant', seed=1)
    cap('snow_nozzle', o + V(.72, 0, 1.44), .26, .16, 'hydrant', seg=14, seed=2)
    for s in (-1, 1):
        cap('snow_nozzle', o + V(0, s * .72, 1.48), .2, .13, 'hydrant', seg=12, seed=3 + s)
    cap('snow_foot', o + V(.1, 0, -.02), 1.25, .3, 'hydrant', seg=26, seed=5)


def cone():
    o = spot('cone')
    orange = surface('cone_orange', '#f26a12', rough=.45, edge=.7, edge_color='#ffc48a', wear=.12, wear_color='#a04a18', tone=.15, scratch=.3, dirt=.25)
    white = surface('cone_white', '#f0eef0', rough=.45, edge=.5, edge_color='#ffffff', wear=.1, tone=.1, scratch=.3, dirt=.3)
    box('base', (1.5, 1.5, .16), o + V(0, 0, .1), orange, bevel=.05, seg=3, node='cone')
    r = lambda z: .56 - (z - .18) * .2
    for z0, z1, m, up in ((.18, .7, orange, 0), (.7, 1.12, white, .012), (1.12, 1.5, orange, 0), (1.5, 1.84, white, .012), (1.84, 2.5, orange, 0)):
        end = [(z1, r(z1)), (z1 + .03, r(z1) - .04), (z1 + .03, .0001)] if z1 == 2.5 else [(z1, r(z1) + up)]
        lathe('ring', [(z0, r(z0) + up), *end], m, origin=o, axis=(0, 0, 1), seg=26, sharp=35, node='cone')
    cap('snow_tip', o + V(0, 0, 2.5), .13, .1, 'cone', seg=12, seed=1)
    slab('snow_base', (.42, 1.4, .16), o + V(-.56, 0, .17), 'cone')
    slab('snow_base', (1.0, .36, .12), o + V(.2, .6, .17), 'cone')


def coffee():
    o = spot('coffee')
    paper = surface('paper', '#f2ede4', rough=.7, edge=.3, wear=0, tone=.07, scratch=.1, dirt=.15)
    sleeve = surface('sleeve', '#b9762f', rough=.8, edge=.5, edge_color='#ffd9a0', wear=.06, wear_color='#e8c48e', tone=.22, scratch=.25, dirt=.2,
                     custom=lambda g, b: g.mix(g.mul(g.smooth(.7, .95, g.math('FRACT', g.mul(g.split(g.pos)[1], 9.0))), .35), b, '#6e4016'))
    lid = dark('lid', '#2b2a33', edge=.8, edge_color='#a09cb0', wear=.04, rough=.35)
    k = dict(origin=o, axis=(0, 0, 1), node='coffee', seg=30)
    lathe('cup', [(0, .0001), (0, .62), (.04, .64), (2.05, .9), (2.1, .9)], paper, sharp=40, **k)
    lathe('sleeve', [(.62, .72), (.62, .755), (1.5, .87), (1.5, .84)], sleeve, sharp=40, **k)
    lathe('lid', [(2.02, .9), (2.02, .98), (2.12, .99), (2.16, .94), (2.34, .9), (2.4, .86), (2.4, .78), (2.34, .74), (2.34, .0001)], lid, sharp=35, **k)
    box('sip', (.12, .3, .03), o + V(.6, 0, 2.35), black(), bevel=.01, node='coffee')
    flat_shape('heart', heart(.2, 18), frame(o + V(.80, 0, 1.08), V(1, 0, -.13)), paper, -.02, .035, bevel=.012, node='coffee')
    cap('snow_foot', o + V(0, 0, -.03), .95, .2, 'coffee', seg=26, seed=3)
    cap('snow_lid', o + V(-.3, .2, 2.33), .46, .16, 'coffee', seg=16, seed=4)


def bin_():
    o = spot('bin')
    tin = steel('tin', '#5d6d80', rust=.12, wear=.2, edge=.9, edge_color='#dbe8ff', custom=frosted(.1))
    k = dict(origin=o, axis=(0, 0, 1), node='bin')
    lathe('can', [(0, .0001), (0, .86), (.06, .92), (.14, .92), (.18, .88), (2.0, 1.02), (2.04, 1.08), (2.14, 1.08), (2.16, 1.02)], tin, seg=32, sharp=35, **k)
    for i in range(16):
        a = math.pi / 8 * i
        out = V(math.cos(a), math.sin(a), 0)
        beam('rib', o + out * .9 + V(0, 0, .22), o + out * 1.03 + V(0, 0, 1.96), .13, .1, tin, up=out, bevel=.03, node='bin')
    lathe('lid', [(2.1, 1.0), (2.1, 1.16), (2.24, 1.18), (2.3, 1.12), (2.46, .8), (2.54, .4), (2.56, .0001)], tin, seg=32, sharp=35, **k)
    tube('grip', [o + V(0, -.3, 2.46), o + V(0, -.3, 2.72), o + V(0, .3, 2.72), o + V(0, .3, 2.46)], .05, tin, corner=.1, sides=8, node='bin')
    for s in (-1, 1):
        tube('handle', [o + V(-.26, s * .98, 1.6), o + V(-.26, s * 1.2, 1.5), o + V(.26, s * 1.2, 1.5), o + V(.26, s * .98, 1.6)], .05, tin, corner=.08, sides=8, node='bin')
    cap('snow_lid', o + V(0, 0, 2.34), 1.1, .42, 'bin', seg=26, seed=2)
    cap('snow_foot', o + V(.1, 0, -.03), 1.3, .26, 'bin', seg=26, seed=6)
    icicles('icicle', [(o + V(math.cos(a) * 1.14, math.sin(a) * 1.14, 2.14), l) for a, l in ((.2, .34), (.45, .22), (1.4, .28), (2.6, .36), (2.9, .2), (4.0, .3), (5.2, .25))], 'bin')


def lamp_post():
    """Street lamp, the lantern hangs at +x."""
    o = spot('post')
    iron = surface('iron', '#3a3f55', rough=.5, metal=.3, edge=.9, edge_color='#9fb0e0', wear=.12, wear_color='#8088a8', tone=.15, scratch=.3, dirt=.1, custom=frosted(.1))
    k = dict(origin=o, axis=(0, 0, 1), node='post')
    lathe('foot', [(0, .0001), (0, .62), (.2, .62), (.26, .52), (.7, .46), (.8, .34), (1.3, .26), (1.36, .3), (1.46, .3), (1.52, .2)], iron, seg=16, sharp=30, **k)
    lathe('pole', [(1.5, .19), (4.6, .15), (4.62, .23), (4.76, .23), (4.8, .15), (7.6, .12), (7.62, .2), (7.72, .2), (7.8, .12), (8.0, .1), (8.12, .05), (8.14, .0001)], iron, seg=14, sharp=30, **k)
    tube('arm', [o + V(0, 0, 6.6), o + V(.35, 0, 7.4), o + V(1.2, 0, 7.8), o + V(2.0, 0, 7.6), o + V(2.05, 0, 7.1)], .085, iron, corner=.5, sides=8, node='post')
    ring('curl', o + V(.62, 0, 6.95), (0, 1, 0), .26, .05, iron, seg=16, sides=6, node='post')
    lathe('shade', [(7.2, .1), (7.12, .16), (7.0, .2), (6.92, .42), (6.66, .84), (6.56, .9), (6.54, .86), (6.64, .78), (6.86, .38), (6.88, .0001)], iron, origin=o + V(2.05, 0, 0), axis=(0, 0, 1), seg=24, sharp=40, node='post')
    bulb('light', o + V(2.05, 0, 6.68), (0, 0, -1), .62, '#fff1c0', '#ffb040', dome=.7, node='post')
    cap('snow_shade', o + V(2.05, 0, 6.84), .56, .3, 'post', seg=18, seed=1)
    cap('snow_foot', o + V(0, 0, -.03), 1.0, .34, 'post', seg=20, seed=4)
    icicles('icicle', [(o + V(2.05 + math.cos(a) * .86, math.sin(a) * .86, 6.58), l) for a, l in ((.6, .3), (1.0, .2), (2.8, .34), (4.4, .26))], 'post')


def build():
    for make in (hydrant, cone, coffee, bin_, lamp_post):
        make()
