"""The shelf WORKSHOP: what fits beside every garage. +x is the front."""
import paint
from thingkit import *

PICTURE, SHARP = 2048, True
paint.LINES = .05


def tyre_foot(p, node, r):
    """A tyre full of concrete that holds a post."""
    tread_tyre(p, node, r=r, h=.27, turn=.2, detail=.9)
    lathe('concrete', [(.22, r * .66), (.24, r * .60), (.26, .0001)], surface('concrete', '#a7a1ad', rough=.95, edge=.5, wear=0, tone=.3, scratch=.1, dirt=.3), origin=V(p), axis=(0, 0, 1), seg=18, sharp=50, node=node)


# ---------- the workbench ----------
def pegs(o):
    """Green board with rows of holes and the painted shadow of every tool."""
    def look(g, base):
        x, y, z = g.split(g.pos)
        cell = lambda v, at: g.sub(g.math('FRACT', g.mul(g.sub(v, at), 1 / .15)), .5)
        far = g.math('SQRT', g.add(g.pow(cell(y, o.y), 2), g.pow(cell(z, o.z), 2)))
        return g.mix(g.inv(g.smooth(.17, .21, far)), base, '#14402f')
    return surface('peg_board', '#2f9c6c', rough=.6, edge=.8, edge_color='#b8ffd8', wear=.12, wear_metal=0, tone=.16, scratch=.3, dirt=.15, custom=look, wheel=True)


def spanner(m, long, mat, node):
    """Hangs on its ring: a ring above, open jaws below."""
    k = dict(node=node, detail=1.5)
    w = long * .11
    flat_shape('shaft', [(-w * .8, -long * .5), (w * .8, -long * .5), (w * .62, long * .5), (-w * .62, long * .5)], m, mat, 0, .05, bevel=.012, **k)
    ring('ring', m @ V(.03, 0, long * .56), m.to_3x3() @ V(1, 0, 0), w * 1.5, w * .55, mat, seg=16, sides=6, **k)
    for s in (-1, 1):
        flat_shape('jaw', [(s * w * .1, -long * .50), (s * w * .9, -long * .42), (s * w * 1.75, -long * .56), (s * w * 1.55, -long * .72), (s * w * .95, -long * .74), (s * w * .9, -long * .60)][::s], m, mat, -.008, .058, bevel=.012, **k)


def hammer(m, node):
    k = dict(node=node, detail=1.5)
    cyl('handle', m @ V(.06, 0, -.36), m @ V(.06, 0, .30), .042, surface('tool_red', '#e0362a', rough=.4, edge=.8, edge_color='#ffc8b8', wear=.08, tone=.1), seg=10, bevel=.01, **k)
    box('head', (.12, .30, .13), m @ V(.06, .02, .33), bright(), bevel=.022, **k)
    cyl('face', m @ V(.06, -.12, .33), m @ V(.06, -.22, .33), .078, bright(), seg=12, bevel=.012, **k)
    hull('claw', [m @ V(x, y, z) for x in (.02, .10) for y, z in ((.16, .39), (.16, .28), (.32, .25), (.31, .22))], bright(), bevel=.01, **k)


def saw(m, node):
    k = dict(node=node, detail=1.5)
    flat_shape('blade', [(-.42, .10), (-.42, -.03), (.26, -.13), (.26, .12)], m, bright(), .02, .045, bevel=.006, **k)
    flat_shape('grip', [(.22, -.18), (.40, -.20), (.50, -.10), (.50, .10), (.40, .19), (.22, .17)], m, surface('tool_orange', '#ff9a1f', rough=.45, edge=.8, edge_color='#fff0c0', wear=.05, tone=.12), .0, .075, bevel=.02, hole=.52, **k)


def vise(o, node):
    """Blue iron with two jaws and a bar to turn."""
    blue, silver = enamel('shop_blue', '#2f72dc', '#c4e0ff'), bright()
    k = dict(node=node, detail=1.3)
    cyl('foot', o, o + V(0, 0, .09), .20, blue, seg=18, bevel=.02, **k)
    box('body', (.30, .24, .22), o + V(-.06, 0, .19), blue, bevel=.04, **k)
    box('slide', (.52, .13, .12), o + V(.16, 0, .19), silver, bevel=.02, **k)
    for x in (-.04, .22):
        box('jaw', (.12, .36, .24), o + V(x, 0, .33), blue, bevel=.03, **k)
        box('teeth', (.045, .34, .09), o + V(x + (.075 if x < 0 else -.075), 0, .42), silver, bevel=.01, **k)
    cyl('screw', o + V(.28, 0, .19), o + V(.50, 0, .19), .04, silver, seg=10, **k)
    cyl('bar', o + V(.47, -.17, .13), o + V(.47, .17, .25), .022, silver, seg=8, **k)
    for y, z in ((-.17, .13), (.17, .25)):
        ball('knob', o + V(.47, y, z), .04, silver, seg=(8, 6), **k)


def workbench():
    """2.8 along y, the board with the tools at the back."""
    o, n = spot('workbench'), 'workbench'
    wood, dark_, blue, red = dockwood(), dark('shop_dark', '#3a3744', edge=.95, edge_color='#aeabc4', wheel=True), enamel('shop_blue', '#2f72dc', '#c4e0ff'), enamel('shop_red', '#dd2c24', '#ffc4b4')
    k = dict(node=n)
    for i in range(3):
        box('plank', (.355, 2.84, .17), o + V(-.37 + i * .37, 0, 1.04), wood, rot=(0, 0, .25 * (i - 1)), bevel=.035, detail=1.2, **k)
    box('apron', (.07, 2.7, .17), o + V(.52, 0, .90), hazard('shop_hazard', wide=.36), bevel=.02, detail=1.2, **k)
    heads(frame(o + V(.555, 0, .90), (1, 0, 0)), [(0, y, 0) for y in (-1.24, 1.24)], n, .042)
    heads(frame(o + V(0, 0, 1.125), (0, 0, 1), (0, 1, 0)), [(0, x, y) for x in (-.37, 0, .37) for y in (-1.28, 1.28)], n, .036)
    for x in (-.40, .40):
        for y in (-1.22, 1.22):
            box('leg', (.21, .21, .96), o + V(x, y, .48), wood, bevel=.035, **k)
            box('shoe', (.27, .27, .16), o + V(x, y, .08), dark_, bevel=.03, **k)
    for i in range(3):
        box('shelf', (.27, 1.42, .08), o + V(-.30 + i * .29, -.46, .30), wood, bevel=.02, **k)
    # Three drawers.
    box('chest', (.86, 1.02, .74), o + V(0, .60, .52), blue, bevel=.04, **k)
    for i, z in enumerate((.29, .53, .74)):
        h = .20 if i < 2 else .15
        box('drawer', (.07, .90, h), o + V(.44, .60, z), blue, bevel=.022, detail=1.3, **k)
        tube('pull', [o + V(.46, .42, z), o + V(.56, .42, z), o + V(.56, .78, z), o + V(.46, .78, z)], .024, bright(), corner=.03, sides=7, detail=1.4, **k)
    # Under the top: a wheel and a can.
    tread_tyre(o + V(.02, -.78, .35), n, r=.33, h=.24, rim='#e8a42a', axis=(.25, 0, 1), detail=.9)
    drum(o + V(.10, -.18, .34), n, r=.17, h=.44, color='#f0b020', band=False, detail=.9)
    # The board.
    board = o + V(-.50, 0, 1.78)
    box('board', (.08, 2.56, 1.18), board, pegs(board), bevel=.015, detail=1.3, **k)
    for z in (1.17, 2.39):
        box('frame', (.16, 2.80, .13), o + V(-.49, 0, z), wood, bevel=.03, **k)
    for y in (-1.34, 1.34):
        box('frame', (.16, .13, 1.34), o + V(-.49, y, 1.78), wood, bevel=.03, **k)
    heads(frame(o + V(-.41, 0, 1.78), (1, 0, 0)), [(0, y, z) for y in (-1.34, 1.34) for z in (-.61, .61)], n, .042)
    on = lambda y, z, turn=0: frame(board + V(.045, y, z), (1, 0, 0)) @ place((0, 0, 0), (turn, 0, 0))
    for i, (y, long) in enumerate(((.98, .62), (.70, .54), (.44, .46))):
        spanner(on(y, .12 + .04 * i, 4 - 3 * i), long, bright(), n)
    hammer(on(.10, .06, -5), n)
    saw(on(-.62, .30, 4), n)
    for i, c in enumerate(('#e0362a', '#ffc62a', '#37b8ff')):
        p = board + V(.10, -.30 - i * .20, -.02)
        cyl('driver', p, p + V(0, 0, -.20), .045, surface('driver' + c, c, rough=.35, edge=.8, wear=.04, tone=.1), seg=10, bevel=.012, detail=1.5, **k)
        cyl('driver_steel', p + V(0, 0, -.18), p + V(0, 0, -.40), .018, bright(), seg=8, bevel=0, detail=1.4, **k)
    # On the top: a red box, a vise, an oil can, a lamp on an arm.
    m = place(o + V(-.02, -.86, 1.125), (0, 0, 8))
    box('case', (.46, .78, .30), m @ V(0, 0, .16), red, rot=(0, 0, 8), bevel=.035, detail=1.2, **k)
    hull('lid', [m @ V(x, y, z) for z, x, y in ((.31, .23, .39), (.40, .23, .39), (.48, .13, .34)) for x in (-x, x) for y in (-y, y)], red, bevel=.025, detail=1.2, **k)
    tube('grip', [m @ V(0, -.18, .46), m @ V(0, -.18, .60), m @ V(0, .18, .60), m @ V(0, .18, .46)], .034, dark_, corner=.05, sides=8, detail=1.3, **k)
    for y in (-.22, .22):
        box('latch', (.05, .10, .15), m @ V(.235, y, .30), bright(), rot=(0, 0, 8), bevel=.015, detail=1.4, **k)
    vise(o + V(.08, .92, 1.125), n)
    can = o + V(.22, -.10, 1.125)
    lathe('oilcan', [(0, .0001), (0, .13), (.03, .14), (.16, .135), (.24, .05), (.27, .03), (.27, .0001)], enamel('shop_yellow', '#f8b820', '#fff4b0'), origin=can, axis=(0, 0, 1), seg=16, sharp=40, detail=1.4, **k)
    tube('spout', [can + V(0, 0, .25), can + V(.02, .03, .34), can + V(.14, .12, .46)], .016, bright(), corner=.03, sides=6, detail=1.3, **k)
    tube('arm', [o + V(-.38, .30, 1.13), o + V(-.34, .30, 1.75), o + V(.10, .22, 1.98)], .026, dark_, corner=.06, sides=8, **k)
    aim = V(.35, -.05, -1).normalized()
    lathe('shade', [(-.10, .05), (0, .07), (.17, .19), (.19, .19), (.16, .16), (.03, .06)], enamel('shade_red', '#c81a14', '#f06850', wear=0), origin=o + V(.10, .22, 2.00), axis=aim, seg=18, sharp=35, detail=1.3, **k)
    glow_ball(o + V(.10, .22, 2.00) + aim * .13, .085, '#fff6c8', n, rim='#ffd45a')


# ---------- small things ----------
def roadcone():
    """Two bright bands, a heavy black foot."""
    o, n = spot('roadcone'), 'roadcone'
    orange = surface('cone_orange', '#f24a06', rough=.4, edge=.7, edge_color='#ffb878', wear=.10, wear_color='#ff9a60', wear_metal=0, tone=.16, scratch=.35, dirt=.22, wheel=True)
    white = surface('cone_white', '#fff8ee', rough=.3, edge=.7, edge_color='#ffffff', wear=.10, wear_metal=0, tone=.10, scratch=.3, dirt=.22, wheel=True)
    rub = rubber('cone_rubber', '#322e36', edge=.75, edge_color='#8f8894', ink=.05)
    c, s = .16, .46
    foot = lambda q: [(q * x, q * y) for x, y in ((s, -s + c), (s, s - c), (s - c, s), (-s + c, s), (-s, s - c), (-s, -s + c), (-s + c, -s), (s - c, -s))]
    k = dict(node=n)
    loft('foot', [[o + V(x, y, z) for x, y in foot(q)] for z, q in ((0, 1), (.10, 1), (.15, .90))], rub, bevel=.02, sharp=40, **k)
    r = lambda z: .345 - (z - .14) * .262
    body = dict(origin=o, axis=(0, 0, 1), seg=30, sharp=38, detail=1.2, **k)
    lathe('skirt', [(.13, .0001), (.13, .40), (.17, .41), (.20, .36), (.24, r(.24))], orange, **body)
    for z0, z1, mat, more in ((.24, .46, orange, 0), (.46, .66, white, .012), (.66, .80, orange, 0), (.80, .93, white, .012), (.93, 1.08, orange, 0)):
        lathe('band', [(z0, r(z0) - .03), (z0, r(z0) + more), (z1, r(z1) + more), (z1, r(z1) - .03)], mat, **body)
    lathe('tip', [(1.07, .09), (1.08, .118), (1.12, .118), (1.13, .095), (1.10, .06), (1.09, .0001)], orange, **body)


def starmat():
    """Thick carpet with a chequered border, a gold star and fringes, 3 by 2."""
    o, n = spot('starmat'), 'starmat'
    def look(g, base):
        x, y = g.sub(g.split(g.pos)[0], o.x), g.sub(g.split(g.pos)[1], o.y)
        inside = lambda a, b: g.mul(g.inv(g.smooth(a, a + .008, g.abs(x))), g.inv(g.smooth(b, b + .008, g.abs(y))))
        cell = g.math('GREATER_THAN', g.math('FRACT', g.mul(g.add(g.math('FLOOR', g.mul(g.add(x, 1.0), 6.25)), g.math('FLOOR', g.mul(g.add(y, 1.44), 6.25))), .5)), .25)
        weave = g.add(.86, g.mul(g.abs(g.sub(g.math('FRACT', g.mul(y, 16)), .5)), .28))
        cloth = g.mix(inside(.60, 1.04), g.mix(cell, '#fff6ea', '#26232e'), '#ffc42e')
        return g.scale(g.mix(inside(.55, .99), cloth, base), weave)
    cloth = surface('mat_red', '#c41a1c', rough=.95, edge=.3, edge_color='#ff9a80', wear=0, scratch=0, dirt=.08, tone=.14, custom=look, wheel=True)
    box('mat', (1.86, 2.76, .10), o + V(0, 0, .05), cloth, bevel=.035, seg=3, detail=1.3, node=n)
    yarn = surface('mat_yarn', '#ffd873', rough=.95, edge=.6, wear=0, scratch=0, tone=.2, dirt=.05)
    for s in (-1, 1):
        for i in range(17):
            hull('fringe', [o + V(-.84 + i * .105 + x, s * y, z) for x, y, z in ((-.03, 1.36, .02), (.03, 1.36, .02), (-.03, 1.36, .07), (.03, 1.36, .07), (-.042, 1.50, .01), (.042, 1.50, .01), (0, 1.50, .05))], yarn, bevel=0, node=n)
    star = lambda R, r: [(o.x - math.cos(math.pi * i / 5) * (R if i % 2 == 0 else r), o.y + math.sin(math.pi * i / 5) * (R if i % 2 == 0 else r)) for i in range(10)][::-1]
    flat = dict(rough=.9, wear=0, scratch=0, dirt=.05)
    deck('star', star(.56, .27), .09, .118, surface('mat_ink', '#26232e', tone=.1, edge=.1, **flat), bevel=.008, detail=1.3, node=n)
    deck('star', star(.45, .205), .10, .140, surface('mat_gold', '#ffc83a', tone=.14, edge=.7, edge_color='#fff4b8', **flat), bevel=.012, detail=1.3, node=n)


def partylights():
    """Two posts in tyres with a string of big coloured bulbs, 4 m along y."""
    o, n = spot('partylights'), 'partylights'
    wood, dark_ = dockwood(), dark('shop_dark', '#3a3744', edge=.95, edge_color='#aeabc4', wheel=True)
    k = dict(node=n)
    for s in (-1, 1):
        p = o + V(0, s * 2.0, 0)
        tyre_foot(p, n, .31)
        box('post', (.20, .20, 2.42), p + V(0, 0, 1.36), wood, bevel=.035, **k)
        box('cap', (.29, .29, .12), p + V(0, 0, 2.60), enamel('shop_red', '#dd2c24', '#ffc4b4'), bevel=.03, **k)
        box('band', (.235, .235, .10), p + V(0, 0, 1.02), hazard('shop_hazard', wide=.36), bevel=.015, **k)
        tube('hook', [p + V(.08, 0, 2.44), p + V(.22, 0, 2.44), p + V(.22, 0, 2.36)], .024, dark_, corner=.03, sides=7, **k)
        tuft(p + V(.22, s * .20, 0), n, .22, s)
    way = [o + V(.20, -2 + 4 * i / 16, 2.40 - .62 * math.sin(math.pi * i / 16)) for i in range(17)]
    tube('wire', way, .024, dark_, corner=0, sides=6, **k)
    colors = ('#ff4a3a', '#ffd23a', '#4ae06a', '#3aa8ff', '#ff6ac8')
    for i in range(8):
        d = (i + .5) / 8 * 16
        p = way[int(d)].lerp(way[int(d) + 1], d - int(d))
        lathe('socket', [(-.02, .0001), (-.02, .045), (.03, .062), (.10, .062), (.11, .05), (.11, .0001)], dark_, origin=p, axis=(0, 0, -1), seg=10, sharp=40, detail=1.3, **k)
        glow_ball(p - V(0, 0, .22), .13, colors[i % 5], n, n=11, rows=6)


def build():
    for make in (workbench, roadcone, starmat, partylights):
        make()
