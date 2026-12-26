"""Paint and small words that the things of several cars share: wood of a pier, twisted rope, steel, sacks, pastel sweets."""
from garagekit import *
from ironkit import hazard, timber


def dockwood():
    return timber('dock_wood', '#b8763a', '#ffd9a0', wear=.05, ink=.05)


def bedwood():
    return timber('planter_wood', '#c07c3e', '#ffdca8', wear=.05, ink=.05)


def twine():
    """Twisted strands."""
    return surface('rope', '#e2c084', rough=.95, edge=.5, wear=0, tone=.2, scratch=0, dirt=.08, wheel=True, custom=lambda g, b: g.scale(b, g.add(.66, g.mul(g.smooth(.1, .5, g.abs(g.sub(g.math('FRACT', g.mul(g.add(g.add(g.split(g.pos)[0], g.split(g.pos)[1]), g.mul(g.split(g.pos)[2], 1.6)), 7.0)), .5))), .5))))


def rock():
    return surface('rock', '#98929e', rough=.9, edge=.9, edge_color='#f0ecf6', wear=0, tone=.28, scratch=.3, dirt=.2, wheel=True)


def bright():
    """Clean light steel."""
    return steel('own_steel2', '#ccd0dc', rust=.03, wear=.12, edge=.95, wheel=True)


def grey_():
    return steel('own_steel', '#77748a', rust=.2, wear=.3, edge=.95, wheel=True)


def pastel(name, color, light='#ffffff', **kw):
    return surface(name, color, **{**dict(rough=.25, edge=.7, edge_color=light, wear=0, scratch=.08, dirt=.03, tone=.12, shadow='#c2487f', wheel=True), **kw})


def enamel(name, color, light='#ffffff', **kw):
    """Painted iron of machines, a little scratched."""
    return surface(name, color, **{**dict(rough=.35, edge=.9, edge_color=light, wear=.18, wear_color='#c9c4cc', tone=.15, scratch=.5, dirt=.14, wheel=True), **kw})


def heads(m, spots, node, r=.05, out=None):
    """Bolt heads at points of a matrix that looks along +x."""
    out = out or m.to_3x3() @ V(1, 0, 0)
    bolts('bolt', [(m @ V(*p), out) for p in spots], r, bolt_mat(), detail=1.5, node=node)


def woodcrate(p, s, node, turn=0, wood=None, high=1.0):
    """Box of boards: three on every side, a frame around them, a slat across; stands on `p`."""
    wood, h = wood or dockwood(), s * high
    m, k = place(V(p), (0, 0, turn)), dict(node=node, seg=1)
    b, t = s * .15, s * .055
    box('dark', (s * .88, s * .88, h * .9), m @ V(0, 0, h * .5), dark('crate_dark', '#3a2618'), rot=(0, 0, turn), bevel=0, detail=.3, node=node)
    for q in range(4):
        side = place(m @ V(0, 0, 0), (0, 0, turn + q * 90))
        for i in range(3):
            box('board', (t, s - b * 1.1, h / 3 - .015), side @ V(s * .455, 0, h * (i + .5) / 3), wood, rot=(0, 0, turn + q * 90), bevel=.012, detail=.9, **k)
        box('post', (b, b, h), side @ V(s * .5 - b * .36, s * .5 - b * .36, h / 2), wood, rot=(0, 0, turn + q * 90), bevel=.022, **k)
        for z in (b / 2 + .004, h - b / 2 - .004):
            box('edge', (b * .8, s - b * 1.5, b), side @ V(s * .5 - b * .30, 0, z), wood, rot=(0, 0, turn + q * 90), bevel=.02, **k)
        beam('slat', side @ V(s * .492, -s * .33, b), side @ V(s * .492, s * .33, h - b), b * .85, t, wood, up=side.to_3x3() @ V(1, 0, 0), bevel=.014, **k)
        heads(side, [(s * .5 + b * .16, s * .5 - b * .36, z) for z in (b * .55, h - b * .55)], node, s * .026)
    for i in range(3):
        box('top', (s - b * 1.5, (s - b * 1.5) / 3 - .015, t), m @ V(0, (i - 1) * (s - b * 1.5) / 3, h - t * .7), wood, rot=(0, 0, turn), bevel=.012, **k)


def boulder(p, r, node, seed=0, mat=None, flat=.8):
    """Stone with broad flat sides."""
    import random
    r_ = random.Random(seed * 7 + 3)
    pts = []
    for i in range(14):
        h, a = 1 - 2 * (i + .5) / 14, i * 2.39996 + seed
        q = math.sqrt(1 - h * h)
        pts.append(V(p) + V(math.cos(a) * q, math.sin(a) * q, h * flat) * r * r_.uniform(.88, 1.10))
    hull('stone', pts, mat or rock(), bevel=r * .10, seg=2, node=node)
