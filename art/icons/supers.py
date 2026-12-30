"""Toys for the SUPER buttons, and the signs that all cars share: brake, pause, sound, settings, armor, coins."""
from forms import *
from skills import HEART

ARROW = [(-1.5, -.34), (.25, -.34), (.25, -.92), (1.6, .12), (.25, 1.16), (.25, .58), (-1.5, .58)]


def swap():
    cutout('blue', [(y, z + .62) for y, z in rounded(ARROW, .14)], candy('blue', '#2f9bff'), deep=.62, x=.1, bevel=.14)
    cutout('pink', [(-y, z - .86) for y, z in rounded(ARROW, .14)], candy('pink', '#ff4fa0'), deep=.62, x=.55, bevel=.14)


def harpoon():
    d = V(.05, .72, .70).normalized()
    side = V(0, .70, -.72).normalized()
    out = d.cross(side).normalized()
    metal = steel('steel', '#d5d8e6', rust=0, wear=.03, edge=1)
    cyl('shaft', d * -1.9, d * .75, .15, candy('wood', '#c97a34', rough=.4), seg=20, bevel=.03)
    for a in (-1.9, -.55, .55):
        cyl('ring', d * a, d * (a + .22), .21, gold('ring', '#e8b04a', wear=0), seg=24, bevel=.03)
    hull('head', [d * a + side * b + out * c for a, b, c in ((2.15, 0, 0), (.95, .52, 0), (.95, -.52, 0), (.80, 0, .24), (.80, 0, -.24), (.70, .12, 0), (.70, -.12, 0))], metal, bevel=.03)
    for s in (-1, 1):
        hull('barb', [d * a + side * s * b + out * c for a, b in ((.98, .40), (.42, .72), (.86, .14)) for c in (-.10, .10)], metal, bevel=.03)
    rope = candy('rope', '#ffe2a8', rough=.7)
    coil = [d * -.9 + (side * math.cos(t) + out * math.sin(t)) * .27 + d * (i / 46 * .55 - .3) for i, t in ((i, i / 46 * math.tau * 4) for i in range(47))]
    tube('coil', coil, .10, rope, corner=0, sides=10)
    tube('tail', [coil[0], d * -1.2 + side * .75, d * -.55 + side * 1.15, d * -.95 + side * 1.65, d * -1.65 + side * 1.35], .10, rope, corner=.45, steps=8, sides=10)


def carousel():
    for i in range(5):
        a = math.radians(90 + i * 72)
        tyre((math.cos(a) * 1.18, math.sin(a) * 1.18), .66, x=.12, lugs=12)
    for r, k, color, x in ((1.12, .62, '#f0301c', -.15), (.84, .46, '#ff8a14', .10), (.52, .27, '#ffe04a', .34)):
        cutout('blast', star(r, r * k / .8, 10), candy('blast' + color, color, edge=0, shade=.25), deep=.3, x=x, bevel=.07)


def hearts():
    line = [(.10, 1.0), (-.30, .52), (.22, .16), (-.22, -.30), (.16, -.72), (0, -1.6)]
    whole = curve(HEART, 8)
    for s, color, tilt in ((-1, '#ff4f9e', 9), (1, '#e0327f', -9)):
        half = [p for p in whole if (p[0] - 0) * s > .02]
        half.sort(key=lambda p: math.atan2(p[1] + .1, p[0] * s))
        crack = [(y, max(-1.33, z)) for y, z in line]
        crack[0] = (.06, .70)
        points = half + crack
        shape = turn2(rounded(points, .05, 2), tilt, (s * .24, 0))
        cutout('half', shape, candy('half' + color, color, rough=.1), deep=.8, x=.1 * s, bevel=.16)
    ball('shine', V(.36, -.92, .58), .2, candy('shine', '#ffd6e8', shade=0), scale=(.4, 1.25, .75), rot=(46, 0, 0))
    for at, r in (((.10, 1.42), .15), ((-.34, 1.28), .10), ((.52, 1.30), .09)):
        cutout('bit', turn2(star(r * 1.6, r * .7, 4), 20, at), candy('spark', '#ffe04a', edge=0, shade=0), deep=.12, x=.4, bevel=.03)


def broadside():
    iron, gild = candy('iron', '#3d3946', rough=.2, edge=.6), gold('gild', '#f0b440', wear=0)
    d = V(.42, .62, .60).normalized()
    o = V(-.1, -.35, -.35)
    lathe('barrel', [(-1.35, .0001), (-1.30, .30), (-1.12, .52), (-.9, .60), (.9, .44), (1.0, .56), (1.20, .56), (1.22, .36), (.8, .32), (.8, .0001)], iron, origin=o, axis=d, seg=44, sharp=50)
    for a, r in ((-.80, .62), (-.1, .56), (1.10, .59)):
        lathe('band', [(a - .09, r - .06), (a - .08, r + .04), (a + .08, r + .04), (a + .09, r - .06)], gild, origin=o, axis=d, seg=44)
    ball('knob', o - d * 1.42, .22, gild)
    wood = candy('wood', '#a8602c', rough=.4)
    for x in (.42, -.75):
        w = V(o.x + x, -.55, -.98)
        lathe('wheel', [(-.12, .0001), (-.14, .58), (-.10, .66), (.10, .66), (.14, .58), (.12, .0001)], wood, origin=w, axis=FRONT, seg=36)
        ring('tread', w, FRONT, .64, .09, iron, seg=36)
        lathe('hub', [(.1, .22), (.24, .18), (.26, .0001)], gild, origin=w, axis=FRONT, seg=20)
    hull('bed', [V(o.x + x, y, z) for x in (-.62, .30) for y, z in ((-1.35, -.95), (.25, -.95), (.05, -.45), (-1.15, -.70))], wood, bevel=.06)
    for at, r in (((.35, 1.38), .36), ((1.12, 1.12), .42), ((1.42, .28), .36)):
        ball('shot', V(.6, *at), r, iron, seg=(28, 18))
        ball('glint', V(.6 + r * .82, at[0] - r * .28, at[1] + r * .42), r * .2, candy('glint', '#c9cbe0', shade=0))


def airstrike():
    d = V(.10, -.42, -.90).normalized()  # the bomb falls to the lower left
    side = d.cross(V(1, 0, 0)).normalized()
    out = side.cross(d)
    for r, color, h in ((1.62, '#ee2f22', 0), (1.24, '#fff8ee', .05), (.84, '#ee2f22', .10), (.44, '#fff8ee', .15)):
        lathe('target', [(0, .0001), (0, r), (.12, r), (.16, r - .05), (.16, .0001)], candy('ring' + color, color), origin=(0, -.25, -1.62 + h * .5), axis=(.34, 0, 1), seg=52, sharp=50)
    o = V(.35, .28, .55)
    green, red, cream = candy('olive', '#8aa33a'), candy('red', '#ee2f22'), candy('cream', '#ffd23e')
    lathe('bomb', [(-.75, .28), (-.35, .56), (.10, .66), (.55, .60)], green, origin=o, axis=d, seg=40, sharp=70)
    lathe('nose', [(.54, .62), (.85, .50), (1.12, .28), (1.22, .0001)], red, origin=o, axis=d, seg=40, sharp=70)
    lathe('band', [(.40, .62), (.42, .69), (.58, .67), (.60, .58)], cream, origin=o, axis=d, seg=40)
    lathe('tail', [(-1.25, .0001), (-1.25, .30), (-.70, .30)], green, origin=o, axis=d, seg=32)
    for u in (side, -side, out, -out):
        hull('fin', [o + d * a + u * b + d.cross(u) * t for a, b in ((-1.45, .28), (-.72, .28), (-1.55, .78), (-1.05, .80)) for t in (-.06, .06)], red, bevel=.04)


def ram():
    for s, x in ((-1, -.55), (1, -.55)):
        flame((s * 1.35, .55), 1.0, -s * 28, x=x)
    rusty = steel('blade', '#a8583a', rust=.55, wear=.2, metal=.3, edge=.9, edge_color='#ffc79a')
    edge_, yellow = steel('edge', '#cfd2e0', rust=0, edge=1), candy('hazard', '#ffc21c')
    for s in (-1, 1):
        plate('blade', [(1.0, 0, 1.05), (1.0, 0, -.95), (-.10, s * 1.62, -.78), (-.10, s * 1.62, .72)], rusty, thick=.26, bevel=.05)
        plate('rim', [(1.06, 0, 1.22), (1.06, 0, .94), (-.04, s * 1.70, .60), (-.04, s * 1.70, .86)], yellow, thick=.34, bevel=.05)
        for k in (.18, .5, .82):
            p = V(1.02 - 1.1 * k, s * 1.62 * k, -.86 + .12 * k)
            cyl('tooth', p + V(.05, 0, .12), p + V(.32, s * .05, -.62), .19, edge_, r2=.012, seg=10, bevel=0)
        bolts('bolt', [(V(1.14 - 1.1 * k, s * (1.62 * k + .02), z), V(.83, s * .56, 0)) for k in (.2, .8) for z in (.45, -.35)], .11, edge_)
    hull('ridge', [V(x, y, z) for x, y in ((1.32, 0), (.98, .20), (.98, -.20)) for z in (-1.0, 1.28)], edge_, bevel=.04)


def brake():
    eight = lambda r: turn2(circle(r, 8), 22.5)
    cutout('rim', eight(1.62), candy('white', '#ffffff'), deep=.42, bevel=.10)
    cutout('sign', eight(1.36), candy('red', '#ee2f22'), deep=.34, x=.16, bevel=.08)
    cutout('bar', rounded([(-.86, -.27), (.86, -.27), (.86, .27), (-.86, .27)], .12), candy('white', '#ffffff'), deep=.3, x=.32, bevel=.07)


def pause():
    for y in (-.72, .72):
        cutout('bar', rounded([(y - .46, -1.35), (y + .46, -1.35), (y + .46, 1.35), (y - .46, 1.35)], .24), candy('yellow', '#ffc21c'), deep=.75, bevel=.16)


def speaker(cone, back):
    o, d = V(0, -.55, 0), V(.42, .9, .08).normalized()
    lathe('horn', [(-.95, .0001), (-.95, .46), (-.88, .52), (-.35, .52), (.40, 1.10), (.52, 1.12), (.52, .98), (.1, .55), (.1, .0001)], cone, origin=o, axis=d, seg=48, sharp=50)
    lathe('back', [(-1.02, .0001), (-1.02, .50), (-.96, .58), (-.42, .58), (-.38, .50)], back, origin=o, axis=d, seg=48, sharp=50)
    ball('cap', o + d * .22, .40, back, scale=(1, 1, 1), seg=(28, 18))


def sound():
    speaker(candy('cone', '#fff6e2'), candy('red', '#ee2f22'))
    for r, a in ((.95, 36), (1.50, 40)):
        path = [V(.35, .30 + math.cos(t) * r, math.sin(t) * r + .05) for t in (math.radians(-a + i * 2 * a / 14) for i in range(15))]
        tube('wave', path, .16, candy('yellow', '#ffc21c'), corner=0, sides=14)
        for p in (path[0], path[-1]):
            ball('end', p, .16, candy('yellow', '#ffc21c'), seg=(16, 10))


def mute():
    speaker(candy('cone', '#c9c6d4'), candy('grey', '#7d7a8c'))
    for s in (-1, 1):
        cutout('cross', turn2(rounded([(-.80, -.19), (.80, -.19), (.80, .19), (-.80, .19)], .12), s * 45, (1.15, 0)), candy('red', '#ee2f22'), deep=.36, x=.45 + s * .06, bevel=.08)


def gear():
    metal = candy('metal', '#cdd2e2', edge=.9)
    for i in range(8):
        tooth = [(.9, -.44), (1.30, -.40), (1.60, -.26), (1.60, .26), (1.30, .40), (.9, .44)]
        cutout('tooth', turn2(rounded(tooth, .08, 3), i * 45), metal, deep=.60, bevel=.09)
    cutout('gear', circle(1.22), metal, deep=.66, bevel=.10)
    cutout('plate', circle(.86), candy('gold', '#ffc21c'), deep=.3, x=.26, bevel=.07)
    cutout('hole', circle(.40), candy('hole', '#2c2834', edge=.2), deep=.2, x=.36, bevel=.05)


def info():
    cutout('rim', circle(1.6), candy('white', '#ffffff'), deep=.42, bevel=.11)
    cutout('disc', circle(1.34), candy('blue', '#1f8dff'), deep=.34, x=.16, bevel=.08)
    light = candy('letter', '#ffffff', shade=.2)
    cutout('stem', rounded([(-.27, -.92), (.27, -.92), (.27, .24), (-.27, .24)], .13), light, deep=.34, x=.36, bevel=.08)
    ball('dot', V(.42, 0, .68), .30, light, scale=(.7, 1, 1), seg=(24, 16))


def camera():
    """A toy camera: a fat lens, a flash and a red button."""
    body, dark, metal = candy('body', '#ff9a1c'), candy('dark', '#35303c', edge=.3), candy('ring', '#e4e8f4', edge=.9)
    cutout('hump', rounded([(-.62, .55), (.62, .55), (.44, 1.30), (-.44, 1.30)], .16), body, deep=1.0, bevel=.12)
    cutout('button', rounded([(.88, .80), (1.42, .80), (1.42, 1.24), (.88, 1.24)], .12), candy('red', '#ee2f22'), deep=.5, bevel=.09)
    cutout('body', rounded([(-1.70, -1.10), (1.70, -1.10), (1.70, .95), (-1.70, .95)], .34), body, deep=1.05, bevel=.15)
    cutout('belt', [(-1.72, -.52), (1.72, -.52), (1.72, .16), (-1.72, .16)], dark, deep=1.12, bevel=.05)
    o, d = V(.45, 0, -.16), V(1, 0, 0)
    lathe('lens', [(0, .0001), (0, 1.06), (.34, 1.06), (.42, .98), (.42, .82), (.80, .80), (.88, .72), (.88, .58), (.60, .52), (.60, .0001)], metal, origin=o, axis=d, seg=48, sharp=50)
    ball('glass', o + d * .60, .56, candy('glass', '#2aa8ff', rough=.05, shade=.4), scale=(.55, 1, 1), seg=(32, 20))
    ball('shine', o + V(.90, -.18, .22), .13, candy('shine', '#ffffff', shade=0, edge=0), scale=(.4, 1.2, 1), seg=(16, 10))
    cutout('flash', rounded([(-1.44, .36), (-.86, .36), (-.86, .76), (-1.44, .76)], .10), candy('flash', '#fff6b8', shade=0), deep=.22, x=.52, bevel=.05)


def shield():
    shape = curve([(0, 1.62), (.62, 1.36), (1.32, 1.30), (1.34, .30), (.90, -.86), (0, -1.66), (-.90, -.86), (-1.34, .30), (-1.32, 1.30), (-.62, 1.36)], 6)
    puffy('rim', shape, candy('metal', '#e4e8f4', edge=.9), deep=.34)
    puffy('body', [(y * .80, z * .80) for y, z in shape], candy('blue', '#1f8dff'), deep=.42, x=.16)
    half = [(min(0, y) * .62 - .06, z * .60) for y, z in shape]
    left = [p for i, p in enumerate(half) if p != half[i - 1]]
    puffy('light', left, candy('sky', '#8fd8ff', shade=.2), deep=.30, x=.38, middle=(-.42, .1))


def coin():
    cutout('coin', circle(1.6), candy('gold', '#ffbe1a', rough=.12), deep=.50, bevel=.13)
    cutout('field', circle(1.18), candy('dark', '#e08a00', edge=.1), deep=.10, x=.235, bevel=.03)
    cutout('star', rounded(star(.98, .50), .10), candy('light', '#ffe26a'), deep=.24, x=.30, bevel=.07)


SUPERS = {'swap': swap, 'harpoon': harpoon, 'carousel': carousel, 'hearts': hearts, 'broadside': broadside, 'airstrike': airstrike, 'ram': ram,
          'brake': brake, 'pause': pause, 'sound': sound, 'mute': mute, 'gear': gear, 'info': info, 'camera': camera, 'shield': shield, 'coin': coin}
