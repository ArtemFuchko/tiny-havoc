"""What throws and what rolls in the jungle: a mushroom (cap and stem apart, the cap is squeezed when a car lands on it), a coconut with a face, its half shell."""
from junglekit import *

PICTURE, SHARP = 2048, True
R, TOP = 1.45, .46  # of the cap: its radius and how high its middle is over the rim


def dome(r):
    """Height of the cap this far from its middle."""
    return TOP * (1 - (r / R) ** 2.6)


def shroom_cap():
    """Its rim lies at z = 0."""
    n = 'shroom_cap'
    o, k = spot(n, 1.2, turns=True), dict(node='shroom_cap')
    red = surface('shroom_red', '#e3211c', rough=.22, edge=.35, edge_color='#ff9a80', wear=0, scratch=.1, dirt=0, tone=.16, shadow='#7a0a14', wheel=True, gradient=.2, ink=.05,
                  custom=lambda g, b: g.mix(g.mul(g.smooth(.45, .95, g.split(g.normal)[2]), .5), b, '#ff5a36'))
    line = [(dome(R * t), R * t) for t in (0.0001, .16, .32, .48, .62, .74, .84, .92, .97)]
    lathe('cap', [*[(z, r) for z, r in line], (.02, R * 1.0), (-.06, R * .985), (-.10, R * .94)], red, origin=o, axis=(0, 0, 1), seg=44, sharp=180, detail=1.3, **k)

    def gills(g, b):
        x, y, _ = g.split(g.pos)
        a = g.math('ARCTAN2', g.add(y, -o.y), g.add(x, -o.x))
        wave = g.math('SINE', g.mul(a, 46))
        return g.mix(g.mul(g.smooth(.1, .8, wave), .75), b, '#c08a52')
    cream = surface('shroom_gills', '#f6e2b4', rough=.8, edge=.2, wear=0, scratch=0, dirt=0, tone=.1, shadow='#8a5a34', wheel=True, custom=gills, ink=.05)
    lathe('gills', [(-.09, R * .95), (.05, R * .60), (.10, R * .26), (.10, .0001)], cream, origin=o, axis=(0, 0, 1), seg=44, sharp=180, **k)
    white = surface('shroom_spot', '#fffaf0', rough=.5, edge=.5, edge_color='#ffffff', wear=0, scratch=0, dirt=0, tone=.1, shadow='#d8b0a0', wheel=True, ink=.045)
    for r, a, size in ((.10, 40, .27), (.58, 5, .20), (.62, 78, .24), (.55, 150, .18), (.66, 205, .25), (.60, 262, .17), (.64, 318, .22), (1.05, 38, .20), (1.08, 112, .16), (1.02, 172, .19), (1.10, 236, .20), (1.04, 290, .17), (1.10, 345, .15)):
        a = math.radians(a)
        slope = -TOP * 2.6 * (r / R) ** 1.6 / R
        out = V(-slope * math.cos(a), -slope * math.sin(a), 1).normalized()
        lathe('spot', [(-.04, size * 1.0), (.012, size * .98), (.040, size * .80), (.052, size * .45), (.054, .0001)], white, origin=o + V(math.cos(a) * r, math.sin(a) * r, dome(r)), axis=out, seg=16, sharp=180, **k)


def shroom_stem():
    """1.6 high; it stands between broken stones and leaves."""
    n = 'shroom_stem'
    o, k = spot(n), dict(node='shroom_stem')
    skin = surface('shroom_stem', '#fbeccc', rough=.6, edge=.5, edge_color='#ffffff', wear=0, scratch=0, dirt=.1, tone=.16, shadow='#a8794a', wheel=True, ink=.05,
                   custom=lambda g, b: g.mix(g.mul(g.smooth(.55, .75, g.noise(2.2, 3, .6, vec=g.stretched(4, 4, .35))), .45), b, '#dcb684'))
    lathe('stem', smoothed([(-.1, .52), (.12, .47), (.45, .36), (.9, .31), (1.35, .33), (1.6, .40), (1.62, .0001)], 3), skin, origin=o, axis=(0, 0, 1), seg=24, sharp=180, squash=lambda t: 1 + .05 * math.sin(3 * t), **k)
    lathe('skirt', [(1.24, .33), (1.20, .46), (1.08, .60), (1.03, .62), (1.06, .52), (1.12, .34)], skin, origin=o, axis=(0, 0, 1), seg=24, sharp=70, squash=lambda t: 1 + .07 * math.sin(7 * t), **k)
    pebbles(o, [(math.cos(a) * r, math.sin(a) * r, s) for a, r, s in ((.3, .62, .17), (1.5, .60, .13), (2.4, .66, .18), (3.5, .60, .12), (4.4, .66, .16), (5.5, .62, .14))], n)
    for i, a in enumerate((.9, 2.0, 3.0, 4.0, 5.0, 6.0)):
        rosette(o + V(math.cos(a) * .60, math.sin(a) * .60, 0), .30, n, 5, seed=i, turn=a)


def husk(name='nut_husk'):
    """Brown hair of a coconut, combed from pole to pole."""
    look = lambda g, b: g.mix(g.mul(g.smooth(.52, .62, g.noise(5, 4, .7, vec=g.stretched(3.6, 3.6, .30), offset=3)), .65), b, '#d89a58')
    return surface(name, '#9a5a2c', rough=.9, edge=.5, edge_color='#f0b878', wear=0, scratch=.2, dirt=0, tone=.24, shadow='#3a1a0c', wheel=True, custom=look, ink=.05)


def nut():
    """Radius 1; its face looks along +x, its top is +z."""
    n = 'nut'
    o, k = spot(n, 1.3, turns=True), dict(node='nut')
    ball('nut', o, 1, husk(), (.98, .98, 1.04), seg=(30, 20), detail=1.3, **k)
    white, dark_ = plain('nut_eye', '#ffffff', '#ffffff', rough=.15, shadow='#c8b8c8'), plain('nut_pupil', '#2a1408', '#8a5a3a', rough=.12)
    for s, r in ((-1, .27), (1, .31)):
        at = V(.86, s * .31, .24).normalized() * .93
        ball('eye', o + at, r, white, (.62, 1, 1.12), seg=(18, 12), **k)
        ball('pupil', o + at * 1.13 + V(.03, -s * .06, .02), r * .50, dark_, (.6, 1, 1.1), seg=(14, 10), **k)
        ball('spark', o + at * 1.24 + V(.04, -s * .06 + .05, .09), r * .14, white, seg=(8, 6), **k)
        tube('brow', [o + V(.80, s * .60, .62), o + V(.78, s * .36, .74), o + V(.80, s * .14, .62)], .075, plain('nut_brow', '#4a2410', '#9a6038', rough=.8), corner=.1, sides=7, **k)
    smile = [V(math.sqrt(max(.01, 1 - y * y - z * z)) * 1.0, y, z) for y, z in ((-.52, -.16), (-.34, -.36), (0, -.46), (.34, -.36), (.52, -.16))]
    tube('mouth', [o + p for p in smile], .085, plain('nut_mouth', '#3a120c', '#7a3020', rough=.5, ink=0), corner=.15, sides=8, **k)
    ball('tongue', o + V(.93, .06, -.44), .13, plain('nut_tongue', '#ff6a6a', '#ffc8c0', ink=0), (.5, 1.3, .7), seg=(12, 8), **k)
    for i in range(7):
        a = i * .9
        big_leaf(o + V(math.cos(a) * .10, math.sin(a) * .10, 1.0), (math.cos(a), math.sin(a), .5), .52, .26, n, GREENERY[i % 3], droop=.5, thick=.02, n=4)
    cyl('stalk', o + V(0, 0, .98), o + V(.06, .04, 1.30), .10, bark_mat('nut_stalk'), r2=.13, seg=9, **k)


def nut_half():
    """Half a shell, open upwards along +z, radius 1, white inside."""
    n = 'nut_half'
    o, k = spot(n, 1.2, turns=True), dict(node='nut_half')
    flesh = surface('nut_flesh', '#fffdf4', rough=.35, edge=.3, wear=0, scratch=0, dirt=0, tone=.08, shadow='#c8b89a', wheel=True, ink=0)
    arc = [math.radians(a) for a in (-90, -72, -54, -36, -18, -4)]
    lathe('husk', [(math.sin(a), max(.0001, math.cos(a))) for a in arc], husk(), origin=o, axis=(0, 0, 1), seg=28, sharp=180, **k)
    rim = lambda t: .035 * math.sin(9 * t) + .02 * math.sin(23 * t)
    lathe('rind', [(-.05, 1.0), (.02, .985), (.03, .92), (-.04, .87)], plain('nut_rind', '#7a4420', '#e8b070', rough=.8), origin=o, axis=(0, 0, 1), seg=28, sharp=60, squash=lambda t: 1 + rim(t) * .4, **k)
    lathe('flesh', [(-.03, .868), (-.10, .83), *[(math.sin(a) * .80, max(.0001, math.cos(a) * .80)) for a in reversed(arc[:-1])]], flesh, origin=o, axis=(0, 0, 1), seg=28, sharp=60, **k)


def build():
    for make in (shroom_cap, shroom_stem, nut, nut_half):
        make()
