"""The home garage before the repair: everything old, bent and forgotten. Things look along +x, their back is at x = 0."""
import random

from paper import *

RND = random.Random(4)
OLD = dict(rough=.85, edge=.9, wear=.45, scratch=.9, dirt=.7, tone=.4)

PICTURE = 1408


def wood(name='oldwood', color='#8a6a48', **kw):
    grain = lambda g, b: g.scale(b, g.add(.86, g.mul(g.noise(3.2, 4, .6, vec=g.stretched(.5, 3.5, 3.5)), .34)))
    return surface(name, color, **{**OLD, 'edge_color': '#d8b88a', 'wear_color': '#b89a70', 'wear_metal': 0, 'custom': grain, 'wheel': True, **kw})


def rusty(name='rusty', color='#8d7f78', **kw):
    return steel(name, color, **{**dict(rust=.75, wear=.3, edge=.8, dirt=.6), **kw})


def carton(name='carton'):
    return surface(name, '#c0915a', **{**OLD, 'edge_color': '#ecc894', 'wear_color': '#a87848', 'wear_metal': 0, 'wheel': True})


def junk():
    """A heap: torn boxes, a bag, a bald tyre, planks, tins."""
    o = spot('junk')
    k = dict(node='junk')
    box_ = carton()
    for size, at, turn in (((1.5, 1.7, 1.2), (.1, -.9, .6), 14), ((1.2, 1.2, .95), (-.5, 1.0, .48), -20), ((1.0, 1.1, .8), (.0, -.6, 1.62), 32), ((.9, 1.3, .7), (1.2, .5, .35), 8)):
        box('box', size, o + V(*at), box_, rot=(0, 0, turn), bevel=.03, seg=2, **k)
        for s in (-1, 1):
            a = math.radians(turn)
            edge = V(math.cos(a), math.sin(a), 0) * s * size[0] * .5
            plate('flap', [o + V(*at) + V(0, 0, size[2] / 2) + edge * q + V(-math.sin(a), math.cos(a), 0) * w * size[1] * .48 + V(0, 0, z) for q, w, z in ((1, -1, 0), (1, 1, 0), (1.55, 1, .22), (1.55, -1, .30))], box_, thick=.04, **k)
        box('tape', (size[0] * 1.01, .16, size[2] * 1.01), o + V(*at), surface('tape_', '#d8c090', rough=.5, edge=.3, wear=.2, wear_metal=0, dirt=.5), rot=(0, 0, turn), bevel=0, **k)
    bag = surface('bag', '#3a3f4a', rough=.35, edge=.6, edge_color='#8a94a8', wear=0, scratch=.2, dirt=.3, tone=.3, wheel=True)
    lathe('bag', [(0, .0001), (0, .55), (.2, .78), (.55, .84), (.9, .62), (1.12, .26), (1.22, .12), (1.36, .22), (1.42, .0001)], bag, origin=o + V(1.0, -1.75, 0), axis=(0, 0, 1), seg=18, sharp=80, squash=lambda t: 1 + .07 * math.sin(t * 5), **k)
    ring('bald', o + V(1.45, 1.75, .28), (0, 0, 1), .62, .28, rubber('bald', '#4a464e', edge=.5), seg=28, sides=12, **k)
    for a, b in (((-.9, -2.0, .1), (.6, .9, 2.35)), ((-1.0, -.4, .1), (.2, 2.0, 1.9)), ((1.9, -1.0, .06), (1.7, 1.5, .10))):
        beam('plank', o + V(*a), o + V(*b), .30, .08, wood(), bevel=.015, **k)
    for x, y, c in ((2.0, -.5, '#b8382a'), (2.2, .1, '#4a7a9a')):
        cyl('tin', o + V(x, y, 0), o + V(x, y, .34), .16, steel('tin' + c, c, rust=.5), seg=16, bevel=.02, **k)


def oldbeam():
    """A piece of the roof that hangs down, and a bucket for the rain."""
    o = spot('oldbeam')
    k = dict(node='oldbeam')
    beam('beam', o + V(-3.2, 0, 5.2), o + V(2.6, .5, 3.1), .34, .42, wood(), bevel=.03, **k)
    for i in range(5):
        x = -2.6 + i * 1.05
        beam('batten', o + V(x, -1.3 + RND.random() * .5, 5.0 - i * .36), o + V(x + .2, 1.5 + RND.random() * .5, 5.2 - i * .40 - RND.random() * .5), .26, .07, wood(), bevel=.01, **k)
    zinc = rusty('zinc', '#9aa4ac', rust=.35)
    lathe('bucket', [(0, .0001), (0, .42), (.05, .45), (.85, .62), (.9, .66), (.9, .58), (.2, .42), (.2, .0001)], zinc, origin=o + V(2.2, .4, 0), axis=(0, 0, 1), seg=26, sharp=40, **k)
    ring('hoop', o + V(2.2, .4, .84), (1, 0, .25), .60, .025, zinc, arc=(-90, 90), seg=16, sides=6, **k)


def oldgate():
    """Rolling door with bent slats, boards nailed across it. 5 m wide."""
    o = spot('oldgate')
    k = dict(node='oldgate')
    frame_, slat = rusty('frame', '#6a625e'), rusty('slat', '#a08a7c')
    for y in (-2.65, 2.65):
        box('post', (.4, .3, 4.5), o + V(.2, y, 2.25), frame_, bevel=.03, **k)
    box('drum', (.9, 5.6, .8), o + V(.45, 0, 4.6), frame_, bevel=.06, **k)
    for i in range(12):
        z = .2 + i * .345
        bent = V(.10 * math.sin(i * 1.7), 0, 0)
        tilt = 3.2 if i == 3 else -2.2 if i == 7 else 0
        if i != 5:
            box('slat', (.10, 5.1, .30), o + V(.14, 0, z) + bent, slat, rot=(tilt, 0, 0), bevel=.035, **k)
    for a, b in (((.34, -2.4, 1.0), (.34, 2.3, 2.5)), ((.40, -2.3, 2.7), (.40, 2.5, 1.5))):
        beam('board', o + V(*a), o + V(*b), .07, .34, wood(), bevel=.015, **k)
        for q in (.06, .94):
            ball('nail', o + V(*a).lerp(V(*b), q) + V(.05, 0, 0), .05, black('nail'), seg=(8, 6), **k)


def oldbench():
    """Table on three legs, the fourth lies beside it."""
    o = spot('oldbench')
    k = dict(node='oldbench')
    m = place((0, 0, 0), (7, 0, 0))
    at = lambda x, y, z: o + m @ V(x, y, z)
    for i in range(4):
        hull('top', [at(.18 + i * .38 + d, y, 1.32 + z) for d in (0, .35) for y in (-2.1, 2.1 - (i % 2) * .35) for z in (0, .12)], wood(), bevel=.015, **k)
    for x, y in ((.3, 1.9), (1.45, 1.9), (.3, -1.9)):
        beam('leg', at(x, y, 1.32), V(at(x, y, 0).x, at(x, y, 0).y, .0), .20, .20, wood(), bevel=.02, **k)
    beam('fallen', o + V(1.9, -2.4, .10), o + V(2.7, -1.2, .10), .20, .20, wood(), bevel=.02, **k)
    rag = surface('rag', '#8a5a5a', rough=.95, edge=.3, wear=0, dirt=.8, tone=.4, wheel=True)
    loft('rag', [[at(.5 + .5 * math.cos(t) * q, .7 + .7 * math.sin(t) * q, 1.45 + h + .04 * math.sin(3 * t)) for t in (math.tau * i / 14 for i in range(14))] for q, h in ((1, 0), (.8, .08), (.3, .12))], rag, sub=1, **k)
    cyl('paint', at(.9, -.9, 1.60), at(1.0, -1.45, 1.62), .19, rusty('paint', '#6f8a5a'), seg=18, bevel=.02, **k)
    box('drawer', (.9, 1.0, .3), o + V(1.5, .9, .16), wood(), rot=(0, 0, 24), bevel=.02, **k)


def oldsofa():
    """Armchair that has lost its stuffing."""
    o = spot('oldsofa')
    k = dict(node='oldsofa')
    cloth = surface('cloth', '#6f7a5a', rough=.95, edge=.5, edge_color='#b8c49a', wear=.35, wear_color='#c8b89a', wear_metal=0, scratch=.3, dirt=.75, tone=.45, wheel=True)
    foam = surface('foam', '#e0c070', rough=.95, edge=.4, wear=0, dirt=.5, tone=.3)
    box('seat', (1.7, 1.7, .55), o + V(1.05, 0, .62), cloth, rot=(0, 4, 0), bevel=.14, seg=3, **k)
    box('back', (.55, 1.9, 1.7), o + V(.30, 0, 1.25), cloth, rot=(0, -10, 3), bevel=.16, seg=3, **k)
    for y in (-1.08, 1.08):
        box('arm', (1.7, .42, .75), o + V(1.0, y, .80), cloth, rot=(0, 0, 3 * y), bevel=.14, seg=3, **k)
    for x, y, r in ((1.4, .3, .20), (1.0, -.45, .15)):
        ball('foam', o + V(x, y, .90), r, foam, scale=(1.3, 1, .6), seg=(12, 8), **k)
    spring = [o + V(1.45 + math.cos(t) * .11, -.1 + math.sin(t) * .11, .85 + t * .028) for t in (i * .5 for i in range(38))]
    tube('spring', spring, .022, rusty(), corner=0, sides=6, **k)
    for x, y in ((.3, .8), (1.7, .8), (1.7, -.8)):
        box('foot', (.16, .16, .36), o + V(x, y, .18), wood(), bevel=.02, **k)


def oldshelf():
    """A board that hangs on one bracket."""
    o = spot('oldshelf')
    k = dict(node='oldshelf')
    m = place((0, 0, 0), (-16, 0, 0))
    at = lambda x, y, z: o + m @ V(x, y, z)
    hull('board', [at(x, y, z) for x in (.02, .85) for y in (-2.2, 2.2) for z in (0, .12)], wood(), bevel=.015, **k)
    beam('bracket', at(.05, 1.6, -.05), at(.75, 1.6, -.05), .1, .08, rusty(), bevel=.01, **k)
    beam('bracket', at(.06, 1.6, -.75), at(.70, 1.6, -.08), .08, .07, rusty(), bevel=.01, **k)
    beam('bracket', o + V(.06, -1.7, .75), o + V(.06, -1.6, -.1), .1, .08, rusty(), bevel=.01, **k)
    dusty = gold('dusty', '#8a7a58', wear=.3)
    lathe('cup', [(0, .0001), (0, .22), (.08, .22), (.12, .06), (.32, .06), (.40, .20), (.78, .30), (.78, .24), (.45, .0001)], dusty, origin=at(.45, -1.9, .12), axis=m.to_3x3() @ V(0, 0, 1), seg=22, sharp=40, **k)


def oldtank():
    """Aquarium without water: a cracked frame on a crate, dust and a bone."""
    o = spot('oldtank')
    k = dict(node='oldtank')
    for z in (.18, .62, 1.06):
        for x, y, sx, sy in ((.72, 0, .08, 3.6), (-.72, 0, .08, 3.6), (0, 1.8, 1.5, .08), (0, -1.8, 1.5, .08)):
            box('slat', (sx, sy, .34), o + V(x + .8, y, z), wood(), bevel=.015, **k)
    box('lid', (1.6, 3.7, .10), o + V(.8, 0, 1.30), wood(), bevel=.015, **k)
    bar = rusty('bar', '#5f6468')
    for x in (.12, 1.48):
        for y in (-1.7, 1.7):
            beam('bar', o + V(x, y, 1.35), o + V(x, y, 3.05), .09, .09, bar, bevel=.01, **k)
        beam('bar', o + V(x, -1.7, 1.40), o + V(x, 1.7, 1.40), .10, .09, bar, bevel=.01, **k)
        beam('bar', o + V(x, -1.7, 3.05), o + V(x, 1.7, 3.05), .10, .09, bar, bevel=.01, **k)
    sand = surface('oldsand', '#9a8a62', rough=1, edge=.2, wear=0, scratch=0, dirt=.6, tone=.4, wheel=True)
    loft('sand', [[o + V(.8 + .62 * math.cos(t) * q, 1.62 * math.sin(t) * q, 1.42 + h + .05 * math.sin(3 * t)) for t in (math.tau * i / 24 for i in range(24))] for q, h in ((1, 0), (.8, .12), (.3, .18), (.01, .19))], sand, **k)
    bone = surface('bone', '#e8dfc4', rough=.7, edge=.4, wear=0, dirt=.3)
    tube('spine', [o + V(.9, -.7, 1.72), o + V(.8, .5, 1.76)], .04, bone, corner=0, sides=7, **k)
    for i in range(5):
        y = -.45 + i * .2
        beam('rib', o + V(.66, y, 1.76), o + V(1.06, y, 1.76), .03, .03, bone, bevel=0, **k)
    ball('skull', o + V(.78, .66, 1.78), .17, bone, scale=(.8, 1.2, .8), seg=(12, 8), **k)


def oldlamp():
    """Dead lamp on a cable; the origin is where it hangs."""
    o = spot('oldlamp')
    k = dict(node='oldlamp')
    tube('cable', [o, o + V(.1, 0, -.9), o + V(-.05, .1, -1.8)], .035, black('cable'), corner=.3, sides=6, **k)
    d = V(.35, .2, -1).normalized()
    lathe('shade', [(-.1, .0001), (-.1, .13), (.05, .16), (.20, .36), (.50, .82), (.56, .84), (.52, .76), (.22, .30), (.16, .0001)], rusty('shade', '#6f8a7a'), origin=o + V(-.05, .1, -1.8), axis=d, seg=26, sharp=45, **k)


def build():
    junk()
    oldbeam()
    oldgate()
    oldbench()
    oldsofa()
    oldshelf()
    oldtank()
    oldlamp()
