"""What grows and stands along the streets and what every garage can have: trees, flowers, benches, lanterns, fences, the cups on the square."""
from garagekit import *
from townhouses import blossom, plaster

PICTURE = 1536


def leaves(name, color, light):
    """Crown of a tree: clusters of leaves painted on, bright towards the sun."""
    def look(g, base):
        cell = g.voronoi(3.4)
        fine = g.voronoi(8.5)
        base = g.mix(g.mul(g.inv(g.smooth(.05, .42, cell)), .75), base, light)
        base = g.scale(base, g.add(.72, g.mul(g.inv(g.smooth(.1, .5, fine)), .42)))
        return base
    return surface(name, color, rough=.85, edge=.6, edge_color=light, wear=0, scratch=0, dirt=0, tone=.22, shadow='#14401a', custom=look, gradient=.22, wheel=True)


def crown(o, blobs, mat, node):
    for x, y, z, r in blobs:
        n = 9
        ball('crown', o + V(x, y, z), r, mat, (1, 1, .92), rot=(x * 40, y * 40, z * 30), seg=(16, 11), node=node)
        for i in range(n):  # knobs, so the outline is not round
            a, b = i * 2.4 + x * 3, math.acos(1 - 1.7 * (i + .5) / n)
            ball('knob', o + V(x + math.sin(b) * math.cos(a) * r * .82, y + math.sin(b) * math.sin(a) * r * .82, z + math.cos(b) * r * .78), r * .38, mat, seg=(9, 7), node=node)


def tree():
    o = spot('tree')
    bark, crown_ = surface('tree_bark', '#8a5a30', rough=.9, edge=.7, edge_color='#e0b080', wear=0, tone=.32, scratch=.2, dirt=.2), leaves('tree_leaf', '#5fc02c', '#c8f45a')
    lathe('trunk', [(-.1, .62), (.12, .44), (.7, .30), (1.7, .27), (2.4, .22)], bark, origin=o, axis=(0, 0, 1), seg=12, squash=lambda t: 1 + .14 * math.sin(5 * t), node='tree')
    for y, x, z in ((1.0, .2, 3.0), (-.9, -.3, 2.9), (.1, .9, 3.1)):
        tube('branch', [o + V(0, 0, 1.6), o + V(x * .5, y * .5, 2.3), o + V(x, y, z)], .13, bark, corner=.2, sides=7, node='tree')
    crown(o, ((0, 0, 4.2, 1.45), (.9, .75, 3.35, 1.05), (-.85, .8, 3.4, 1.0), (.2, -1.15, 3.3, 1.1), (-.8, -.6, 3.65, .95)), crown_, 'tree')
    for i in range(3):
        tuft(o + V(math.cos(i * 2.1) * .75, math.sin(i * 2.1) * .75, 0), 'tree', .28, i)


def sapling():
    """Slim young tree like a green flame."""
    o = spot('sapling')
    bark, crown_ = surface('tree_bark', '#8a5a30', rough=.9, edge=.7, edge_color='#e0b080', wear=0, tone=.32, scratch=.2, dirt=.2), leaves('tree_leaf2', '#43a848', '#a4ec68')
    cyl('trunk', o, o + V(0, 0, 1.0), .16, bark, r2=.12, seg=10, node='sapling')
    crown(o, ((0, 0, 1.55, .78), (.05, .05, 2.25, .62), (0, 0, 2.85, .42)), crown_, 'sapling')


def hedge():
    o = spot('hedge')
    crown(o, ((0, -.75, .42, .55), (.05, 0, .50, .62), (0, .75, .40, .54)), leaves('tree_leaf', '#5fc02c', '#c8f45a'), 'hedge')


def planter():
    """Wooden box full of flowers, 2.2 long."""
    o = spot('planter')
    wood = surface('planter_wood', '#b8713a', rough=.7, edge=.9, edge_color='#ffd8a0', wear=.05, tone=.26, scratch=.3, dirt=.2)
    for s in (-1, 1):
        for z in (.18, .46):
            box('board', (.12, 2.2, .26), o + V(s * .45, 0, z), wood, bevel=.03, node='planter')
        box('end', (1.0, .12, .56), o + V(0, s * 1.08, .32), wood, bevel=.03, node='planter')
        for e in (-1, 1):
            box('post', (.18, .18, .68), o + V(s * .46, e * 1.08, .34), wood, bevel=.04, node='planter')
    box('soil', (.8, 2.0, .3), o + V(0, 0, .38), surface('soil', '#5a3820', rough=1, wear=0, scratch=0, tone=.3), bevel=.02, node='planter')
    for i in range(14):
        blossom(o + V(-.28 + .28 * (i % 3), -.92 + i * .142, .78 + .10 * math.sin(i * 2.3)), 'planter', (i * 3) % 5, .15)


def parkbench():
    """Looks along +x."""
    o = spot('parkbench')
    wood, iron = surface('planter_wood', '#b8713a', rough=.7, edge=.9, edge_color='#ffd8a0', wear=.05, tone=.26, scratch=.3, dirt=.2), dark('park_iron', '#34323e', edge=.8, edge_color='#a8a6bc')
    k = dict(node='parkbench')
    for i in range(3):
        box('seat', (.24, 2.3, .11), o + V(-.05 + i * .28, 0, .66), wood, bevel=.03, **k)
        box('back', (.10, 2.3, .22), o + V(-.36 - i * .07, 0, .92 + i * .27), wood, rot=(0, -14, 0), bevel=.03, **k)
    for y in (-.95, .95):
        tube('leg', [o + V(.55, y, 0), o + V(.50, y, .58), o + V(-.25, y, .58), o + V(-.58, y, 1.55)], .06, iron, corner=.1, sides=8, **k)
        tube('leg', [o + V(-.42, y, 0), o + V(-.25, y, .58)], .06, iron, sides=8, **k)
        tube('arm', [o + V(.50, y, .58), o + V(.55, y, .98), o + V(-.40, y, 1.02)], .05, iron, corner=.12, sides=8, **k)


def streetlamp():
    o = spot('streetlamp')
    iron = dark('park_iron', '#34323e', edge=.8, edge_color='#a8a6bc')
    k = dict(node='streetlamp')
    lathe('foot', [(0, .0001), (0, .42), (.2, .42), (.26, .30), (.6, .26), (.7, .18), (.8, .18), (.88, .11), (3.3, .085), (3.36, .18), (3.46, .18), (3.5, .0001)], iron, origin=o, axis=(0, 0, 1), seg=16, sharp=30, **k)
    for i in range(4):
        a, b = math.pi / 4 + i * math.pi / 2, math.pi / 4 + (i + 1) * math.pi / 2
        p = lambda t, r, z: o + V(math.cos(t) * r, math.sin(t) * r, z)
        beam('rib', p(a, .24, 3.5), p(a, .42, 4.3), .055, .055, iron, bevel=.012, **k)
        lamp('pane', [p(a, .23, 3.54), p(b, .23, 3.54), p(b, .40, 4.28), p(a, .40, 4.28)], '#fff8d0', '#ffd060', out=p((a + b) / 2, 1, 0) - o, inset=.55, **k)
    lathe('roof', [(4.28, .0001), (4.28, .58), (4.36, .60), (4.68, .22), (4.76, .09), (4.94, .09), (5.0, .0001)], iron, origin=o, axis=(0, 0, 1), seg=16, sharp=30, **k)


def fence(name, color, tip, post):
    """2 m of garden fence along y."""
    o = spot(name)
    wood = surface(name, color, rough=.7, edge=.9, edge_color='#ffffff' if tip else '#ffd8a0', wear=0, tone=.18, scratch=.25, dirt=.12)
    for z in (.38, .82):
        box('rail', (.09, 2.0, .15), o + V(-.06, 0, z), wood, bevel=.02, node=name)
    for i in range(4):
        y = -.75 + i * .5
        h = 1.05 + (0 if tip else .10 * math.sin(i * 2.4))
        if tip:
            hull('pale', [o + V(x, y + a, z) for x in (0, .09) for a, z in ((-.15, .06), (.15, .06), (.15, h), (-.15, h), (0, h + .18))], wood, bevel=.02, node=name)
        else:
            box('pale', (.10, .42, h), o + V(.03, y, h / 2 + .04), wood, rot=(math.sin(i * 1.7) * 1.4, 0, 0), bevel=.03, node=name)
    box('post', (.24, .24, 1.35), o + V(0, -1.0, .67), wood if tip else surface('post_white', '#f0ebe0', rough=.7, edge=.7, wear=.05, tone=.14, scratch=.2, dirt=.15), bevel=.04, taper=(.9, .9), node=name)


def cup(o, at, size, node, emblem):
    m = V(at)
    gold_, dark_ = surface('cup_gold', '#ffc42a', rough=.25, metal=.4, edge=.6, edge_color='#fff6c0', wear=0, tone=.14, scratch=.1, dirt=.05), surface('cup_base', '#3a3444', rough=.5, edge=.8, wear=.1, tone=.14)
    k = dict(origin=o + m, axis=(0, 0, 1), node=node, seg=26, sharp=35)
    s = size
    box('foot', (.95 * s, .95 * s, .42 * s), o + m + V(0, 0, .21 * s), dark_, bevel=.05, taper=(.86, .86), node=node)
    lathe('cup', [(z * s, r * s) for z, r in ((.42, .0001), (.42, .32), (.52, .34), (.62, .16), (.85, .10), (1.02, .20), (1.10, .16), (1.2, .40), (1.5, .60), (1.95, .68), (2.1, .74), (2.16, .70), (2.12, .60), (1.7, .52), (1.35, .0001))], gold_, **k)
    for e in (-1, 1):
        tube('handle', [o + m + V(0, e * y * s, z * s) for y, z in ((.62, 1.95), (1.02, 1.98), (.98, 1.45), (.42, 1.28))], .07 * s, gold_, corner=.2 * s, sides=8, node=node)
    if emblem == 'snow':
        for i in range(3):
            beam('flake', o + m + V(.70 * s, 0, 1.7 * s) + V(0, math.cos(i * math.pi / 3), math.sin(i * math.pi / 3)) * -.26 * s, o + m + V(.70 * s, 0, 1.7 * s) + V(0, math.cos(i * math.pi / 3), math.sin(i * math.pi / 3)) * .26 * s, .06 * s, .07 * s, surface('flake', '#f4fbff', rough=.4, wear=0, scratch=0), up=(1, 0, 0), bevel=.01, node=node)


def podium():
    """The two cups on the square stand on their own, so they can be missing."""
    o = spot('podium')
    stone = plaster('podium_stone', '#dccdb4')
    k = dict(origin=o, axis=(0, 0, 1), node='podium', sharp=30, seg=40)
    lathe('step', [(0, .0001), (0, 3.4), (.28, 3.4), (.32, 3.3), (.32, .0001)], stone, **k)
    check = surface('podium_check', '#f6f2ee', rough=.5, edge=.6, wear=.1, tone=.12, scratch=.2, dirt=.15, custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.math('ARCTAN2', g.sub(g.split(g.pos)[1], o.y), g.sub(g.split(g.pos)[0], o.x)), 14 / math.tau)), .5), b, '#2c2a34'), wheel=True)
    lathe('drum', [(.3, .0001), (.3, 2.5), (1.0, 2.5), (1.0, .0001)], check, **k)
    lathe('top', [(1.0, .0001), (1.0, 2.62), (1.2, 2.62), (1.24, 2.5), (1.24, .0001)], stone, **k)
    for name, emblem in (('cup_winter', 'snow'), ('cup_town', '')):
        p = spot(name)
        cup(p, (0, 0, 0), 1.15, name, emblem)


def cone_():
    o = spot('roadcone')
    orange = surface('cone_orange', '#f2561c', rough=.45, edge=.7, edge_color='#ffd0a0', wear=.1, tone=.12, scratch=.2, dirt=.15, custom=lambda g, b: g.mix(g.mul(g.smooth(.42, .44, g.split(g.pos)[2]), g.inv(g.smooth(.66, .68, g.split(g.pos)[2]))), b, '#fff6ee'))
    box('base', (.95, .95, .14), o + V(0, 0, .07), orange, bevel=.05, node='roadcone')
    lathe('cone', [(.12, .36), (1.10, .10), (1.12, .0001)], orange, origin=o, axis=(0, 0, 1), seg=20, sharp=40, node='roadcone')


def mailbox():
    o = spot('mailbox')
    red, wood = surface('mail_red', '#dc2a22', rough=.35, edge=.8, edge_color='#ffc0b0', wear=.1, tone=.14, scratch=.2, dirt=.1), surface('planter_wood', '#b8713a', rough=.7, edge=.9, edge_color='#ffd8a0', wear=.05, tone=.26, scratch=.3, dirt=.2)
    box('post', (.24, .24, 1.3), o + V(0, 0, .65), wood, bevel=.04, node='mailbox')
    prof = [(math.cos(t) * .42, .42 + math.sin(t) * .42) for t in (math.pi * i / 12 for i in range(13))] + [(-.42, 0), (.42, 0)]
    loft('box', [[o + V(x, y, 1.3 + z) for y, z in prof] for x in (-.7, .7)], red, bevel=.04, sharp=40, node='mailbox')
    box('flag', (.10, .06, .62), o + V(-.1, -.48, 1.95), red, bevel=.02, node='mailbox')
    box('flag', (.40, .06, .26), o + V(.05, -.48, 2.16), red, bevel=.03, node='mailbox')
    ball('knob', o + V(.74, 0, 1.75), .07, gold('brass'), seg=(10, 8), node='mailbox')
    for i in range(2):
        tuft(o + V(.2, -.3 + i * .6, 0), 'mailbox', .3, i)


def rug_():
    """Red carpet with a star, 3 by 2."""
    o = spot('starmat')
    cloth = surface('mat_red', '#cf2a26', rough=.95, edge=.4, edge_color='#ff9a80', wear=0, scratch=.1, dirt=.1, tone=.16,
                    custom=lambda g, b: g.mix(g.max(g.mul(g.smooth(1.20, 1.21, g.abs(g.sub(g.split(g.pos)[1], o.y))), g.inv(g.smooth(1.32, 1.33, g.abs(g.sub(g.split(g.pos)[1], o.y))))), g.mul(g.smooth(.72, .73, g.abs(g.sub(g.split(g.pos)[0], o.x))), g.inv(g.smooth(.84, .85, g.abs(g.sub(g.split(g.pos)[0], o.x)))))), b, '#ffc83a'))
    box('mat', (2.0, 3.0, .09), o + V(0, 0, .05), cloth, bevel=.03, node='starmat')
    pts = [(math.cos(math.pi * i / 5) * (.55 if i % 2 == 0 else .24), math.sin(math.pi * i / 5) * (.55 if i % 2 == 0 else .24)) for i in range(10)]
    deck('star', [(o.x + x, o.y + y) for x, y in pts], .08, .115, surface('mat_gold', '#ffc83a', rough=.9, wear=0, scratch=0, tone=.12), bevel=.01, node='starmat')


def workbench():
    o = spot('workbench')
    wood, red, tool = surface('planter_wood', '#b8713a', rough=.7, edge=.9, edge_color='#ffd8a0', wear=.05, tone=.26, scratch=.3, dirt=.2), surface('mail_red', '#dc2a22', rough=.35, edge=.8, edge_color='#ffc0b0', wear=.1, tone=.14, scratch=.2, dirt=.1), steel('tool', '#b4b6c4', rust=.05, wear=.2)
    k = dict(node='workbench')
    box('top', (1.1, 2.8, .16), o + V(0, 0, 1.05), wood, bevel=.04, **k)
    box('back', (.12, 2.6, 1.2), o + V(-.52, 0, 1.75), wood, bevel=.04, **k)
    for x in (-.4, .4):
        for y in (-1.25, 1.25):
            box('leg', (.2, .2, 1.0), o + V(x, y, .5), wood, bevel=.03, **k)
    box('drawers', (.9, 1.1, .62), o + V(0, .6, .66), surface('drawer', '#3f7fc8', rough=.5, edge=.8, wear=.1, tone=.14, scratch=.2), bevel=.04, **k)
    for z in (.52, .82):
        box('pull', (.08, .5, .07), o + V(.48, .6, z), tool, bevel=.02, **k)
    box('case', (.55, .85, .5), o + V(0, -.85, 1.38), red, bevel=.05, **k)
    tube('grip', [o + V(0, -1.05, 1.62), o + V(0, -1.0, 1.80), o + V(0, -.70, 1.80), o + V(0, -.65, 1.62)], .04, tool, corner=.05, sides=6, **k)
    for i in range(4):
        y = .0 + i * .32
        cyl('wrench', o + V(-.42, y, 1.45), o + V(-.42, y, 2.0), .045, tool, seg=8, **k)
        ring('jaw', o + V(-.42, y, 2.08), (1, 0, 0), .09, .035, tool, seg=12, sides=6, arc=(0, 270), **k)


def lights():
    """Two posts with a string of coloured bulbs, 4 m along y."""
    o = spot('partylights')
    wood = surface('planter_wood', '#b8713a', rough=.7, edge=.9, edge_color='#ffd8a0', wear=.05, tone=.26, scratch=.3, dirt=.2)
    for y in (-2, 2):
        box('post', (.24, .24, 2.6), o + V(0, y, 1.3), wood, bevel=.04, node='partylights')
        tuft(o + V(.15, y, 0), 'partylights', .32, y)
    string([o + V(.14, -2 + 4 * i / 16, 2.45 - .75 * math.sin(math.pi * i / 16)) for i in range(17)], 'partylights', 7, r=.15)


def build():
    for make in (tree, sapling, hedge, planter, parkbench, streetlamp, podium, cone_, mailbox, rug_, workbench, lights):
        make()
    fence('woodfence', '#c98444', False, None)
    fence('whitefence', '#f6f2ea', True, None)
