"""The aquarium of the home garage and its fish. The glass and the water are made by the game. Fish look along +x."""
from homenew import DARK, RED, YELLOW, paintwork, planks, shine
from paper import *

PICTURE = 1408


def tank():
    """Cabinet, frame, sand, stones, plants, a castle and a chest. The water is 1.5 deep, 3.9 long and 1.75 high, its bottom at z = 1.5."""
    o = spot('tank')
    k = dict(node='tank')
    box('cabinet', (1.8, 4.3, 1.3), o + V(.95, 0, .67), paintwork('#2f7fd8'), bevel=.07, seg=3, **k)
    for y in (-1.05, 1.05):
        box('door', (.08, 1.9, 1.02), o + V(1.86, y, .68), paintwork('#4a98ee'), bevel=.04, **k)
        ball('knob', o + V(1.94, y - math.copysign(.75, y), .72), .09, gold('knob', '#ffc21c', wear=0), seg=(12, 8), **k)
    box('base', (1.95, 4.45, .16), o + V(.95, 0, 1.40), planks(), bevel=.05, seg=3, **k)
    bar = paintwork(DARK)
    for x in (.14, 1.76):
        for y in (-2.0, 2.0):
            beam('bar', o + V(x, y, 1.46), o + V(x, y, 3.42), .10, .10, bar, bevel=.02, **k)
    box('lid', (1.86, 4.24, .20), o + V(.95, 0, 3.50), bar, bevel=.06, seg=3, **k)
    kit._glow('tube', [o + V(x, y, 3.395) for x, y in ((.4, -1.8), (1.5, -1.8), (1.5, 1.8), (.4, 1.8))], [(3, 2, 1, 0)], ['#eafcff'] * 4, node='tank')
    sand = surface('sand', '#ffdf9a', rough=.95, edge=.2, wear=0, scratch=0, dirt=0, tone=.18, wheel=True)
    n = 30
    rows = [[o + V(.95 + (.76 if abs(math.cos(t)) > .38 else 2 * abs(math.cos(t))) * math.copysign(1, math.cos(t)) * q, max(-1.94, min(1.94, 2.6 * math.sin(t))) * q, 1.50 + h + .05 * math.sin(4 * t) * (q < 1)) for t in (math.tau * i / n for i in range(n))] for q, h in ((1, .10), (.8, .18), (.4, .24), (.01, .22))]
    loft('sand', rows, sand, **k)
    stone = surface('stone', '#8a90b8', rough=.7, edge=.7, edge_color='#d8dcff', wear=0, dirt=.1, tone=.3)
    for x, y, r in ((.5, -1.45, .26), (.85, -1.60, .18), (.55, 1.62, .22), (1.35, .55, .14), (1.4, -.35, .10)):
        ball('stone', o + V(x, y, 1.72), r, stone, scale=(1, 1.2, .8), seg=(14, 10), **k)
    for x, y, h, c, turn in ((.42, -1.05, 1.25, '#3fbf4a', 0), (.60, -.80, .9, '#6ad84a', 2), (.40, 1.20, 1.35, '#2fa85a', 1), (.62, 1.42, .95, '#8ae04a', 3), (1.35, -1.55, .7, '#ff5fa8', 1)):
        leaf = lacquer('leaf' + c, c, rough=.5, edge=.6, edge_color='#e8ffb0', wear=0)
        for j in range(3):
            a = turn + j * 2.1
            path = [o + V(x + .06 * math.cos(a) + .10 * math.sin(a + q * 5) * q, y + .10 * math.sin(a) + .14 * math.cos(a + q * 4) * q, 1.66 + h * q * (1 - .12 * j)) for q in (i / 9 for i in range(10))]
            tube('plant', path, .05, leaf, corner=0, sides=7, radii=[.055 * (1 - .75 * i / 9) for i in range(10)], **k)
    rock, roof = lacquer('castle', '#ffb8d0', rough=.6), paintwork('#8b45e0')
    for y, z, r in ((-.20, .95, .22), (.42, .70, .18)):
        p = o + V(.72, y, 1.66)
        cyl('tower', p, p + V(0, 0, z), r, rock, seg=18, bevel=.03, **k)
        lathe('roof', [(0, .0001), (0, r * 1.35), (r * 1.9, .0001)], roof, origin=p + V(0, 0, z), axis=(0, 0, 1), seg=18, sharp=40, **k)
        ball('window', p + V(r * .92, 0, z * .62), .07, black('hole', '#3a2458'), seg=(10, 8), scale=(.5, 1, 1.4), **k)
    box('wall', (.24, .5, .5), o + V(.72, .10, 1.88), rock, bevel=.03, **k)
    ball('gate', o + V(.85, .10, 1.78), .15, black('hole', '#3a2458'), scale=(.4, 1, 1.5), seg=(12, 8), **k)
    box('treasure', (.34, .5, .26), o + V(1.30, 1.15, 1.80), planks('chestwood', '#8a4a20'), rot=(0, 0, -14), bevel=.03, **k)
    box('treasure', (.30, .46, .10), o + V(1.30, 1.15, 1.96), gold('coins', '#ffc21c', wear=0), rot=(0, 0, -14), bevel=.04, **k)


def fish(name, body, stripe, fin, tall, long):
    """A round toy fish about 0.6 m long, its origin in the middle."""
    o = spot(name, 1.0)
    k = dict(node=name)
    skin = lacquer(name + 'skin', body, rough=.25, edge=.3, wear=0, custom=lambda g, b: g.mix(g.smooth(.55, .62, g.math('FRACT', g.mul(g.sub(g.split(g.pos)[0], o.x), 3.2 / long))), b, stripe), wheel=True)
    ball('body', o, .22, skin, scale=(1.25 * long, .62, tall), seg=(24, 16), **k)
    fins = lacquer(name + 'fin', fin, rough=.35, edge=.6, wear=0)
    tail = .24 * long
    for s in (-1, 1):
        hull('tail', [o + V(-tail, 0, 0), o + V(-tail - .20, .02, s * .20), o + V(-tail - .20, -.02, s * .20), o + V(-tail - .12, 0, 0), o + V(-tail - .02, .02, s * .05), o + V(-tail - .02, -.02, s * .05)], fins, bevel=.012, **k)
        hull('side', [o + V(.06, s * .11, -.02), o + V(-.08, s * .20, -.10), o + V(-.10, s * .20, .02), o + V(-.02, s * .12, .04)], fins, bevel=.01, **k)
        ball('eye', o + V(.17 * long, s * .10, .05), .062, lacquer('eyewhite', '#ffffff', rough=.2, wear=0), seg=(12, 8), **k)
        ball('pupil', o + V(.195 * long, s * .145, .055), .034, black('pupil', '#1a1626', edge=0), seg=(10, 6), **k)
    hull('back', [o + V(x, y, z) for x, z in ((.10, .20 * tall), (-.16 * long, .19 * tall), (-.12, .20 * tall + .13), (-.02, .20 * tall + .11)) for y in (-.018, .018)], fins, bevel=.01, **k)


def build():
    tank()
    fish('fish_orange', '#ff7a1c', '#fff6e8', '#ffb03a', .95, 1.0)
    fish('fish_blue', '#1f6fe0', '#ffd23a', '#ffd23a', 1.25, .9)
    fish('fish_pink', '#ff5fa8', '#ffc0dc', '#8b45e0', .85, 1.1)
    fish('fish_green', '#3fbf4a', '#d8f04a', '#ff7a1c', .75, 1.35)
    fish('fish_purple', '#8b45e0', '#c89aff', '#2fd0d0', 1.1, 1.0)
