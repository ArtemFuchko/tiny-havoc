"""Two giants of the jungle: an elephant that sleeps beside the road with its trunk across it (body, head and trunk apart), and the head, eyes and tail of a snake as long as a street."""
from junglekit import *

PICTURE, SHARP = 2560, True


def skin(name='elephant_skin', color='#8d86a8', light='#d8d2f0', rings=0.0):
    """`rings`: dark folds across a trunk that lies along x, so many metres apart."""
    def look(g, b):
        folds = g.noise(2.2, 4, .6, offset=6)
        if rings:
            x, y, _ = g.split(g.pos)
            wave = g.math('FRACT', g.mul(g.add(x, g.mul(g.noise(1.4, 2, .5), .16)), 1 / rings))
            line = g.inv(g.smooth(.07, .13, g.abs(g.sub(wave, .5))))
            b = g.mix(g.mul(line, .62), b, '#5d5680')
            b = g.mix(g.mul(g.mul(g.smooth(.16, .22, g.abs(g.sub(wave, .5))), g.inv(g.smooth(.30, .40, g.abs(g.sub(wave, .5))))), .30), b, '#c0b8e0')
        b = g.mix(g.mul(g.smooth(.54, .66, folds), .35), b, '#a8a0c4')
        x, y, z = g.split(g.normal)
        return g.mix(g.mul(g.smooth(.55, .95, z), .28), b, '#c4bce0')
    return surface(name, color, rough=.7, edge=.5, edge_color=light, wear=0, scratch=.1, dirt=.12, tone=.2, shadow='#3a3358', wheel=True, custom=look, ink=.05)


def rosy():
    return plain('elephant_pink', '#ff9a90', '#ffd8d0', rough=.7, shadow='#b84a5a')


def nail():
    return plain('elephant_nail', '#ffe8cc', '#ffffff', rough=.5, shadow='#b88a78')


def leg(o, points, r, way, node):
    arm('leg', [o + V(*p) for p in points], [r * 1.15, r * 1.05, r], skin(), node, sides=14)
    end = o + V(*points[-1])
    m = frame(end, V(*way))
    lathe('foot', [(-.10, r * .98), (.10, r * 1.18), (.22, r * 1.14), (.26, .0001)], skin(), origin=end, axis=V(*way), seg=18, sharp=60, node=node)
    ball('sole', m @ V(.235, 0, 0), r * .72, rosy(), (.12, 1, 1), seg=(14, 8), node=node)
    for i in range(3):
        ball('nail', m @ V(.17, (i - 1) * r * .62, r * (.98 if i == 1 else .82)), r * .27, nail(), (.7, 1, .55), seg=(10, 7), node=node)


def elephant_body():
    """Lies on its belly, looks along +x, eight times smaller than in the game: 3 long, 1.7 high."""
    n = 'elephant_body'
    o, k = spot(n), dict(node='elephant_body')
    rings = []
    for x, w, h, z in ((-1.62, .02, .02, .72), (-1.58, .42, .46, .74), (-1.35, .82, .74, .78), (-.9, 1.06, .90, .84), (-.3, 1.10, .93, .88), (.3, 1.00, .88, .90), (.8, .80, .74, .96), (1.1, .58, .56, 1.02), (1.2, .02, .02, 1.04)):
        rings.append([o + V(x, math.cos(a) * w, max(-.02, z + math.sin(a) * h * (1 if math.sin(a) > 0 else .92))) for a in (math.tau * i / 26 for i in range(26))])
    loft('body', rings, skin(), bevel=0, sharp=180, **k)
    for s in (-1, 1):
        leg(o, [(.55, s * .78, .55), (1.05, s * 1.06, .34), (1.62, s * 1.08, .30)], .27, (1, s * .12, .10), n)
        leg(o, [(-1.0, s * .82, .50), (-.75, s * 1.22, .30), (-.28, s * 1.36, .28)], .28, (1, s * .25, .10), n)
    tube('tail', [o + V(-1.50, 0, 1.05), o + V(-1.86, .12, .85), o + V(-1.96, .20, .34)], .055, skin(), corner=.3, sides=8, **k)
    ball('tuft', o + V(-1.97, .21, .26), .12, plain('elephant_hair', '#4a3f6a', '#8a80b0', rough=.8), (.8, .8, 1.3), seg=(10, 8), **k)
    # He has slept here for so long that plants grow on him.
    for i, (x, y, z) in enumerate(((-.62, .12, 1.76), (-.10, -.40, 1.72), (-1.05, -.35, 1.54), (.25, .30, 1.72))):
        ball('moss', o + V(x, y, z - .03), .30, moss_mat(), (1.2, 1, .28), seg=(16, 8), **k)
        rosette(o + V(x, y, z), .62, n, 7, seed=i, turn=i)
        if i % 2 == 0:
            hibiscus(frame(o + V(x + .12, y + .08, z + .22), V(.7, .2, .8)), .22, n)
    pebbles(o, [(1.9, .3, .26), (-1.9, -.6, .30), (-1.2, 1.7, .24), (.3, -1.75, .28), (1.2, 1.75, .20)], n, 5)
    for i, (x, y) in enumerate(((-1.75, .75), (-.5, -1.62), (.55, 1.7), (1.75, -1.5), (-1.55, -1.2))):
        rosette(o + V(x, y, 0), .58, n, 7, seed=30 + i, turn=i * 1.3)


def rounded(points, steps=4):
    """A closed soft line through points of (x, y, z)."""
    p, out = [V(*q) for q in points], []
    for i in range(len(p)):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % len(p)], p[(i + 2) % len(p)]
        out += [(b * 2 + (c - a) * t + (a * 2 - b * 5 + c * 4 - d) * t * t + (b * 3 - a - c * 3 + d) * t ** 3) * .5 for t in (k / steps for k in range(steps))]
    return out


def elephant_head():
    """The origin is the neck; +x is ahead. The trunk hangs out of its face as a piece of its own."""
    n = 'elephant_head'
    o, k = spot(n, 1.3, turns=True), dict(node='elephant_head')
    ball('skull', o + V(.30, 0, .10), .72, skin(), (.96, .98, 1.0), seg=(30, 20), **k)
    ball('front', o + V(.62, 0, .32), .46, skin(), (.9, 1.05, .92), seg=(24, 16), **k)
    pink, dark_ = rosy(), plain('elephant_lash', '#2a2040', '#6a5a8a', rough=.6)
    for s in (-1, 1):
        # Big ears, a little rolled at their edge
        rim = rounded([(.05, .62, .55), (-.10, 1.05, .74), (-.22, 1.42, .52), (-.24, 1.52, .05), (-.16, 1.30, -.42), (-.04, .98, -.62), (.04, .70, -.40)])
        loft('ear', [[o + V(x + t, s * (.62 + (y - .62) * q), z * q + .06 * (1 - q)) for x, y, z in rim] for t, q in ((-.06, .30), (-.10, .97), (-.03, 1.0), (.03, .97))], skin(), bevel=0, sharp=60, **k)
        loft('inner', [[o + V(x + t, s * (.70 + (y - .62) * q), z * q + .06) for x, y, z in rim] for t, q in ((.035, .84), (.06, .70), (.055, .05))], pink, bevel=0, sharp=60, **k)
        ball('cheek', o + V(.70, s * .46, -.22), .34, skin(), (.95, .95, .88), seg=(20, 14), **k)
        ball('blush', o + V(.955, s * .58, -.18), .13, pink, (.35, 1, .85), seg=(12, 8), rot=(0, 0, s * 32), **k)
        tube('lid', [o + V(1.02, s * .16, .30), o + V(1.03, s * .27, .40), o + V(.96, s * .40, .32)], .040, dark_, corner=.12, sides=8, **k)
        tube('brow', [o + V(.98, s * .16, .60), o + V(.96, s * .30, .67), o + V(.88, s * .43, .60)], .045, dark_, corner=.1, sides=8, **k)
        lathe('tusk', [(0, .10), (.16, .095), (.27, .06), (.31, .0001)], nail(), origin=o + V(.88, s * .30, -.36), axis=(1, s * .1, .12), seg=12, sharp=60, **k)
    tube('mouth', [o + V(.93, -.24, -.50), o + V(1.0, 0, -.60), o + V(.93, .24, -.50)], .05, plain('elephant_mouth', '#7a2a48', '#c86a80', ink=0), corner=.15, sides=8, **k)
    for i, (x, y, z) in enumerate(((.12, .1, .80), (.35, -.22, .82), (-.12, -.15, .76))):
        big_leaf(o + V(x, y, z), (.3 * (-1) ** i, .5 - i * .4, 1), .62, .26, n, GREENERY[i], droop=.4, n=5)


# What the trunk rests on: metres along the road behind its end, height of its back, as `TRUNK` in src/maps/jungle/tricks (56 long, 5.6 high), eight times smaller
LONG, HIGH, HALF = 7.0, .70, .575


def elephant_trunk():
    """Comes from the head beside the road (+y is the side of the elephant), lies along +x and lifts its end; its back is flat enough to drive on. The origin is its end on the ground."""
    n = 'elephant_trunk'
    o = spot(n)
    back = lambda x: HIGH * max(0, x / LONG + 1) ** 2
    path = []
    for i in range(27):  # along the road
        x = -LONG + LONG * i / 26
        path.append((x, 0, back(x), HALF * (1.04 - .06 * i / 26), i / 26))
    before = [(-LONG - 2.25, 2.62, .98, .50, 0), (-LONG - 1.95, 2.0, .62, .53, 0), (-LONG - 1.50, 1.15, .30, .56, 0), (-LONG - .85, .38, .10, .58, 0), (-LONG - .40, .08, .02, .60, 0)]
    rows = []
    path = before + path
    for i, (x, y, top, half, t) in enumerate(path):
        a, b = path[max(0, i - 1)], path[min(len(path) - 1, i + 1)]
        d = V(b[0] - a[0], b[1] - a[1], 0).normalized()
        side = V(-d.y, d.x, 0)
        deep = min(top + .06, .62) if i >= len(before) else .5
        deep = max(deep, .05)
        fold = 1 + (.035 if i % 2 else -.02)
        row = []
        for u, v in ((-1.0, -.55), (-1.08, -.22), (-.98, -.03), (-.62, .0), (0, .012), (.62, .0), (.98, -.03), (1.08, -.22), (1.0, -.55), (.72, -.92), (0, -1.0), (-.72, -.92)):
            row.append(o + V(x, y, top) + side * u * half * fold + V(0, 0, v * deep))
        rows.append(row)
    loft('trunk', rows, skin('trunk_skin', '#857da4', rings=.36), bevel=0, sharp=50, node=n, detail=1.2)
    # The end with two nostrils looks up and ahead.
    tip = V(.22, 0, HIGH + .06 - .30)
    lathe('rim', [(-.24, .60), (-.02, .66), (.08, .62), (.10, .50), (.02, .44)], skin(), origin=o + tip, axis=(1, 0, .18), seg=26, sharp=60, squash=lambda t: 1 - .32 * abs(math.sin(t)), node=n)
    ball('end', o + tip + V(-.02, 0, 0), .46, rosy(), (.18, 1.0, .72), seg=(20, 12), node=n)
    for s in (-1, 1):
        ball('nostril', o + tip + V(.075, s * .19, .0), .14, black('elephant_nostril', '#3a1430'), (.35, .9, 1.25), seg=(14, 10), node=n)


GREEN, PINK, CREAM = '#5cb82a', '#ff5f8a', '#ffeab0'


def diamonds(g, b, o, places, bend=0.0):
    """Pink diamonds with a pale line around them on the back: [(x, half length, half width)...]; `bend` is how far aside the back goes over 5 metres."""
    x, y, _ = g.split(g.pos)
    x, y = g.add(x, -o.x), g.add(y, -o.y)
    if bend:
        y = g.add(y, g.mul(g.math('SINE', g.mul(x, 3.4 / 5)), -bend))
    best = None
    for at, long, wide in places:
        d = g.add(g.mul(g.abs(g.add(x, -at)), 1 / long), g.mul(g.abs(y), 1 / wide))
        best = d if best is None else g.min(best, d)
    up = g.smooth(.05, .2, g.split(g.normal)[2])
    b = g.mix(g.mul(g.inv(g.smooth(1.16, 1.20, best)), up), b, '#e8ff9a')
    return g.mix(g.mul(g.inv(g.smooth(.98, 1.02, best)), up), b, PINK)


def scales(name='snake_skin', o=None, places=()):
    """Green with pink diamonds, every scale drawn."""
    def look(g, b):
        b = g.mix(g.mul(g.smooth(.55, .9, g.split(g.normal)[2]), .3), b, '#a4e04a')
        if places:
            b = diamonds(g, b, o, places)
        return g.scale(b, g.add(.72, g.mul(g.smooth(.0, .5, g.voronoi(5.5)), .42)))
    return surface(name, GREEN, rough=.42, edge=.5, edge_color='#d4ff8a', wear=0, scratch=0, dirt=0, tone=.16, shadow='#1c5a20', wheel=True, custom=look, ink=.05)


def snake_head():
    """Rests on the ground, looks along +x, seven times smaller than in the game: 3 long, 2.4 wide."""
    n = 'snake_head'
    o, k = spot(n, turns=True), dict(node='snake_head')
    lines = ((-1.55, .74, .50, .62), (-1.2, .80, .54, .66), (-.7, .98, .66, .74), (-.1, 1.14, .74, .78), (.45, 1.06, .66, .72), (.95, .84, .50, .60), (1.35, .55, .34, .50), (1.55, .22, .16, .44), (1.60, .02, .02, .42))
    top = [[o + V(x, math.cos(a) * w, z + math.sin(a) * h) for a in (math.pi * (i / 16) for i in range(17))] for x, w, h, z in lines]
    low = [[o + V(x, math.cos(a) * w * 1.03, z + math.sin(a) * z * .98) for a in (math.pi * (1 + i / 16) for i in range(17))] for x, w, h, z in lines]
    loft('top', top, scales('snake_top', o, ((-1.05, .52, .46), (-.02, .42, .34), (.92, .22, .16))), closed=True, bevel=0, sharp=70, **k)
    loft('jaw', low, plain('snake_cream', CREAM, '#ffffff', rough=.5, shadow='#b88a4a'), closed=True, bevel=0, sharp=70, **k)
    smile = [o + V(x, s * w * 1.02, z + .015 + (.10 if x < -.3 else 0)) for s in (-1,) for x, w, h, z in lines[2:-1]] + [o + V(x, w * 1.02, z + .015 + (.10 if x < -.3 else 0)) for x, w, h, z in reversed(lines[2:-1])]
    tube('smile', smile, .045, plain('snake_mouth', '#8a1a3a', '#d8607a', ink=0), corner=.2, sides=7, **k)
    for s in (-1, 1):
        ball('bump', o + V(.42, s * .56, 1.24), .42, scales(), (1, .92, .86), seg=(22, 14), **k)
        ball('nostril', o + V(1.36, s * .20, .80), .07, black('snake_nostril', '#1c3a14'), (1.2, .8, .5), seg=(10, 7), **k)


def snake_lids():
    """Closed eyes of `snake_head`, from the same origin."""
    n = 'snake_lids'
    o = V(PIVOTS['snake_head']) if TOGETHER else spot(n, turns=True)
    for s in (-1, 1):
        ball('lid', o + V(.62, s * .60, 1.27), .335, plain('snake_lid', '#7ed03a', '#e0ff9a', rough=.4, shadow='#2a7a20'), (.95, .92, .92), seg=(20, 14), node=n)
        arc = [o + V(.62 + .33 * math.cos(a * .8), s * .60 + .32 * math.sin(a) , 1.22 - .10 * math.cos(a)) for a in (-1.2, -.6, 0, .6, 1.2)]
        tube('lash', arc, .040, plain('snake_lash', '#1c3a14', '#5a8a40'), corner=.08, sides=7, node=n)


def snake_eyes():
    """Wide open."""
    n = 'snake_eyes'
    o = V(PIVOTS['snake_head']) if TOGETHER else spot(n, turns=True)
    for s in (-1, 1):
        ball('eye', o + V(.62, s * .60, 1.30), .36, plain('snake_white', '#ffffff', '#ffffff', rough=.1, shadow='#c8d0b8'), (.92, .95, 1.06), seg=(30, 20), node=n)
        ball('iris', o + V(.80, s * .58, 1.32), .235, plain('snake_iris', '#ffb81c', '#fff0a0', rough=.12, shadow='#c8601a'), (.75, 1, 1.1), seg=(28, 18), node=n)
        ball('pupil', o + V(.90, s * .57, 1.32), .16, plain('snake_pupil', '#24160c', '#6a4a30', rough=.1), (.6, .62, 1.2), seg=(14, 10), node=n)
        ball('spark', o + V(.985, s * .57 + .05, 1.44), .045, plain('snake_white', '#ffffff', '#ffffff'), seg=(8, 6), node=n)
        arm('tongue', [o + V(1.45, 0, .52), o + V(1.95, 0, .50), o + V(2.35, s * .06, .40), o + V(2.72, s * .30, .46)], [.10, .085, .07, .03], plain('snake_tongue', '#ff4a6a', '#ffb0c0', rough=.4), n, steps=4, sides=8)


def snake_tail():
    """5 long along +x from its thick end, slightly bent, a rattle at the end; the origin lies on the ground under the thick end."""
    n = 'snake_tail'
    o, k = spot(n, turns=True), dict(node='snake_tail')
    r = lambda t: .46 * (1 - t) ** .75 + .07
    path = [V(5 * t, .50 * math.sin(t * 3.4), 0) for t in (i / 22 for i in range(23))]
    rows = [[o + p + V(0, math.cos(a) * r(i / 22), r(i / 22) * 1.0 + math.sin(a) * r(i / 22)) for a in (math.tau * j / 18 for j in range(18))] for i, p in enumerate(path)]
    def belly(g, b):
        b = diamonds(g, b, o, [(.35 + i * .62, .30 - i * .03, .34 - i * .042) for i in range(7)], .50)
        b = g.scale(b, g.add(.72, g.mul(g.smooth(.0, .5, g.voronoi(5.5)), .42)))
        return g.mix(g.smooth(.30, .45, g.mul(g.split(g.normal)[2], -1)), b, CREAM)
    loft('tail', rows, surface('tail_skin', GREEN, rough=.42, edge=.5, edge_color='#d4ff8a', wear=0, scratch=0, dirt=0, tone=.16, shadow='#1c5a20', wheel=True, custom=belly, ink=.05), bevel=0, sharp=180, **k)
    for i in range(3):
        ball('rattle', o + path[-1] + V(.05 + i * .16, .02, .13 + i * .02), .15 - i * .028, plain('snake_cream', CREAM, '#ffffff', rough=.5, shadow='#b88a4a'), (.8, 1, 1), seg=(12, 8), **k)


TOGETHER = False


def build():
    for make in (elephant_body, elephant_head, elephant_trunk, snake_head, snake_lids, snake_eyes, snake_tail):
        make()
