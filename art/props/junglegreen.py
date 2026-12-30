"""What grows and stands beside the roads of the jungle: palm, tall tree, banana bush, hibiscus bush, bamboo, giant fern, a lantern on a cane, a post of the fence, a stone with a face."""
from housekit import lantern
from junglekit import *

PICTURE, SHARP = 2560, True


def palm():
    """5.4 high, leans a little; coconuts under the crown."""
    n = 'palm'
    o, k = spot(n), dict(node='palm')
    trunk_ = surface('palm_trunk', '#a86c3a', rough=.85, edge=.8, edge_color='#f4c890', wear=0, scratch=.2, dirt=.1, tone=.24, shadow='#4a2610', wheel=True, ink=.055)
    way = lambda t: o + V(.95 * t * t, .12 * math.sin(t * 3), 4.35 * t)
    for i in range(11):
        a, b = way(i / 11), way((i + 1.12) / 11)
        r = .34 - .15 * i / 11
        lathe('ring', [(0, .0001), (0, r * .86), ((b - a).length, r * 1.12), ((b - a).length + .02, r * .8), ((b - a).length, .0001)], trunk_, origin=a, axis=(b - a).normalized(), seg=13, sharp=40, **k)
    top = way(1.02)
    for i in range(3):
        a = i * 2.1 + .4
        ball('nut', top + V(math.cos(a) * .27, math.sin(a) * .27, -.18), .21, plain('palm_nut', '#7a4422', '#d89a60', rough=.8, shadow='#30140a'), seg=(12, 9), **k)
    for i in range(9):
        a = math.tau * i / 9 + .2
        frond(top, (math.cos(a), math.sin(a), .55 + .35 * (i % 3 == 0)), 2.35 if i % 3 else 1.9, n, GREENERY[i % 3])
    rosette(o + V(.35, .3, 0), .6, n, 6, seed=2)
    rosette(o + V(-.35, -.3, 0), .5, n, 6, seed=3)
    pebbles(o, [(-.45, .35, .20), (.4, -.45, .16)], n)


def frond(p, way, long, node, color):
    """The leaf of a palm: broad, cut into fingers on both sides."""
    way = V(way).normalized()
    side = way.cross(V(0, 0, 1)).normalized()
    top = side.cross(way)
    at = lambda t: V(p) + way * long * t + top * long * (.18 * math.sin(t * 2.4) - .62 * t * t)
    mat = leaf_mat(color)
    tube('rib', [at(t / 6) for t in range(7)], .035, leaf_mat('#a8dc52', '#f4ffb0'), radii=[.05 - .006 * i for i in range(7)], corner=0, sides=6, node=node)
    for s in (-1, 1):
        for i in range(7):
            t0, t1 = .10 + i * .125, .10 + i * .125 + .135
            w = long * .27 * math.sin(math.pi * (.16 + .80 * (i + .5) / 7.2))
            a, b = at(t0), at(t1)
            tip = at(min(1.05, t1 + .10)) + side * s * w - top * w * .42
            tip2 = at(min(1.02, t1 - .02)) + side * s * w * .97 - top * w * .40
            plate('finger', [a, b, tip, tip2] if s > 0 else [b, a, tip2, tip], mat, thick=.03, bevel=0, direction=top, node=node)


def junglefall_vine(o, a, b, node, sag=.6):
    mid = (V(a) + V(b)) * .5 - V(0, 0, sag)
    tube('vine', [o + V(*a), o + mid, o + V(*b)], .05, plain('liana', '#4a9a34', '#a8e060', rough=.7), corner=.4, sides=7, node=node)


def jungletree():
    """7 high: roots like boards, a crown like an umbrella, lianas."""
    n = 'jungletree'
    o, k, bark_ = spot(n), dict(node='jungletree'), bark_mat()
    lathe('trunk', smoothed([(-.1, .85), (.2, .56), (1.0, .38), (2.6, .33), (4.3, .28), (4.9, .0001)], 3), bark_, origin=o, axis=(0, 0, 1), seg=18, sharp=180, squash=lambda t: 1 + .10 * math.sin(5 * t), **k)
    for i in range(5):
        a = math.tau * i / 5 + .3
        d, s = V(math.cos(a), math.sin(a), 0), V(-math.sin(a), math.cos(a), 0) * .10
        hull('root', [o + d * .2 + s + V(0, 0, 1.5), o + d * .2 - s + V(0, 0, 1.5), o + d * 1.25 + s * 1.4, o + d * 1.25 - s * 1.4, o + d * .1 + s * 1.6, o + d * .1 - s * 1.6, o + d * .75 + s + V(0, 0, .42), o + d * .75 - s + V(0, 0, .42)], bark_, bevel=.05, **k)
    for i in range(5):
        a = math.tau * i / 5
        arm('branch', [o + V(0, 0, 3.6), o + V(math.cos(a) * .9, math.sin(a) * .9, 4.35), o + V(math.cos(a) * 1.7, math.sin(a) * 1.7, 4.7)], [.20, .14, .08], bark_, n, steps=3, sides=8)
    foliage(o, ((0, 0, 5.55, 1.25), (1.6, .2, 5.0, .98), (-1.5, .5, 5.05, 1.0), (.5, -1.6, 4.95, .98), (.3, 1.65, 5.05, .95), (-1.0, -1.2, 5.2, .92)), n, 'bush', .56, ground=3.8)
    for a, b, sag in (((1.4, .4, 4.5), (.3, .1, 2.4), .3), ((-1.3, .6, 4.5), (-.3, -.2, 2.9), .5), ((.5, -1.4, 4.4), (.62, -1.45, 2.6), .05)):
        junglefall_vine(o, a, b, n, sag)
    for i in range(3):
        rosette(o + V(math.cos(i * 2.1 + 1) * .95, math.sin(i * 2.1 + 1) * .95, 0), .7, n, 7, seed=i)


def bananas():
    """A bush of leaves as long as a car, 2.4 high, with a hand of bananas."""
    n = 'bananas'
    o = spot(n)
    for i in range(11):
        a, up = i * 2.4, (2.4, 1.5, .8)[i % 3]
        big_leaf(o + V(math.cos(a) * .15, math.sin(a) * .15, .05), (math.cos(a), math.sin(a), up), (2.5, 2.2, 1.8)[i % 3], .82, n, GREENERY[(i * 2) % 3], droop=(.38, .45, .5)[i % 3], thick=.045)
    yellow = plain('banana', '#ffce2a', '#fff6b0', rough=.45, shadow='#a86a14')
    for i in range(6):
        a = i * .5 - 1.3
        arm('banana', [o + V(.55 + .1 * math.cos(a), .16 * a, 1.05), o + V(.80 + .1 * math.cos(a), .24 * a, .86), o + V(.86 + .1 * math.cos(a), .26 * a, .60)], [.05, .085, .035], yellow, n, steps=3, sides=8)
    pebbles(o, [(.8, -.7, .24), (-.7, .75, .20), (-.8, -.5, .16)], n)


def hibiscusbush():
    """2 wide, 1.6 high, three giant flowers."""
    n = 'hibiscusbush'
    o = spot(n)
    foliage(o, ((0, 0, .72, .74), (.1, .68, .50, .54), (-.05, -.70, .52, .56), (-.52, .1, .55, .52)), n, 'bush', .44)
    for (x, y, z), out, size, colors in (((.70, -.12, .95), (1, -.1, .5), .68, ('#ff2e74', '#ffa0bc')), ((.40, .78, .84), (.7, .7, .5), .52, ('#ff2e74', '#ffa0bc')), ((.30, -.92, .88), (.6, -.7, .6), .50, ('#ffa012', '#ffe08a')), ((-.35, .15, 1.42), (-.3, .2, 1), .46, ('#ff2e74', '#ffa0bc'))):
        hibiscus(frame(o + V(x, y, z), V(*out)), size, n, *colors)
    pebbles(o, [(.85, .55, .20), (.75, -.75, .16), (-.8, -.6, .22)], n)


def bamboos():
    """A thicket of green cane, 4.6 high."""
    n = 'bamboos'
    o = spot(n)
    green = bamboo_mat('cane_green', '#7fb83a', '#e4ff9a')
    rnd = random.Random(8)
    for i in range(9):
        a, r = i * 2.4, .16 + .085 * i
        foot = o + V(math.cos(a) * r, math.sin(a) * r, -.1)
        high = rnd.uniform(2.8, 4.6)
        top = foot + V(math.cos(a) * .42, math.sin(a) * .42, high)
        cane(foot, top, .085 + .03 * (i % 3 == 0), n, green if i % 4 else None, step=.62)
        for j in range(3):
            t = .55 + j * .2
            b = a + j * 2.2
            big_leaf(foot.lerp(top, min(.98, t)), (math.cos(b), math.sin(b), .3), rnd.uniform(.7, 1.0), .26, n, GREENERY[(i + j) % 3], droop=.5, thick=.02, n=4)
    rosette(o + V(.6, .2, 0), .5, n, 6, seed=1)
    pebbles(o, [(.7, -.5, .20), (-.7, .4, .18)], n)


def giantfern():
    """Low and wide: 1.1 high, 2.6 across, two flowers in it."""
    n = 'giantfern'
    o = spot(n)
    for i in range(12):
        a = i * 2.4
        big_leaf(o + V(math.cos(a) * .1, math.sin(a) * .1, .03), (math.cos(a), math.sin(a), .9 if i % 2 else .45), 1.45 if i % 2 else 1.25, .40, n, GREENERY[i % 3], droop=.55, thick=.03, n=6)
    hibiscus(frame(o + V(.45, .25, .85), V(.8, .3, .7)), .34, n)
    hibiscus(frame(o + V(-.25, -.45, .82), V(-.4, -.8, .7)), .28, n, '#ffa012', '#ffe08a')


def canelamp():
    """A lantern on a cane, 3 high; it hangs over the road, that is +x."""
    n = 'canelamp'
    o = spot(n)
    cane(o + V(0, 0, -.1), o + V(0, 0, 3.05), .13, n)
    cane(o + V(-.18, 0, 2.72), o + V(.92, 0, 2.86), .075, n)
    for z in (.55, 1.7, 2.74):
        lashing(o + V(0, 0, z), (0, 0, 1), .13, n, 3)
    ring('hook', o + V(.78, 0, 2.70), (0, 1, 0), .09, .025, grey_(), seg=12, sides=6, node=n)
    lantern(frame(o + V(.45, 0, 2.52), (0, 1, 0)), (0, -.33, 0), n, 1.5)
    rosette(o, .55, n, 7, seed=4)
    pebbles(o, [(.3, .28, .14), (-.28, .22, .17), (.05, -.34, .15)], n)


def fencepost():
    """Stands in the bamboo beside every road: 1.55 high, rope around it."""
    n = 'fencepost'
    o = spot(n)
    cane(o + V(0, 0, -.2), o + V(0, 0, 1.5), .30, n, step=.8)
    lashing(o + V(0, 0, .86), (0, 0, 1), .30, n, 4, .06)
    lashing(o + V(0, 0, .86), (.55, 0, 1), .33, n, 2, .06)


def idol():
    """A stone head that somebody has forgotten here, 2.4 high, moss on its hair, looks along +x."""
    n = 'idol'
    o, k = spot(n), dict(node='idol')
    rock_ = surface('idol_stone', '#b8a894', rough=.9, edge=1.0, edge_color='#fff0d8', wear=0, scratch=.4, dirt=.25, tone=.26, shadow='#54463c', wheel=True, ink=.07)
    box('head', (1.35, 1.55, 1.9), o + V(0, 0, 1.0), rock_, bevel=.20, taper=(.86, .88), seg=3, **k)
    box('hair', (1.45, 1.62, .42), o + V(-.02, 0, 2.05), rock_, bevel=.12, taper=(.8, .8), seg=3, **k)
    box('brow', (.34, 1.42, .24), o + V(.62, 0, 1.52), rock_, rot=(0, -8, 0), bevel=.07, **k)
    box('nose', (.36, .34, .62), o + V(.74, 0, 1.12), rock_, bevel=.09, taper=(.55, .7), **k)
    for s in (-1, 1):
        ball('eye', o + V(.60, s * .36, 1.24), .17, black('idol_eye', '#2a1c18'), (.5, 1.15, .75), seg=(14, 9), **k)
        box('ear', (.42, .22, .72), o + V(-.05, s * .83, 1.15), rock_, bevel=.07, **k)
        ball('ring', o + V(-.02, s * .90, .72), .13, bamboo_mat(), seg=(10, 8), **k)
    box('mouth', (.20, .82, .22), o + V(.68, 0, .56), black('idol_mouth', '#2a1c18'), bevel=.05, **k)
    for i in range(4):
        box('tooth', (.14, .15, .15), o + V(.75, -.28 + i * .187, .57), rock_, bevel=.03, **k)
    ball('moss', o + V(-.1, .15, 2.26), .55, moss_mat(), (1.1, 1.2, .22), seg=(16, 8), **k)
    rosette(o + V(-.05, .1, 2.28), .75, n, 8, seed=6)
    rosette(o + V(.55, .85, 0), .7, n, 7, seed=7)
    rosette(o + V(.2, -1.0, 0), .75, n, 7, seed=8)
    pebbles(o, [(.95, -.55, .26), (-.9, .5, .28)], n)


def build():
    for make in (palm, jungletree, bananas, hibiscusbush, bamboos, giantfern, canelamp, fencepost, idol):
        make()
