"""Old winter boot: the sole has come off at the toe, so a road goes in through the gaping mouth and out through the torn heel.

The boot points along +x and stands on the ground. Its inside is empty: about 1 wide and .95 high for a road 0.1 above the ground."""
from frost import *

N = 22  # points of one arch


def arch(x, w, z0, z1, k=2.6):
    """Slice across the foot: an upside-down U from the left foot edge over the top to the right one."""
    pts = []
    for i in range(N + 1):
        t = math.pi * i / N
        c, s = math.cos(t), math.sin(t)
        pts.append(V(x, math.copysign(abs(c) ** (2 / k), c) * w, z0 + abs(s) ** (2 / k) * (z1 - z0)))
    return pts


def build():
    o = spot('boot')
    leather = surface('leather', '#8a4a22', rough=.55, edge=.5, edge_color='#e0a060', wear=.34, wear_color='#c99a68', tone=.34, scratch=.7, dirt=.5, dirt_color='#3a2418', custom=frosted(.12))
    toe = surface('toe', '#5a2f1c', rough=.45, edge=.7, edge_color='#d69a62', wear=.4, wear_color='#c08a58', tone=.3, scratch=.8, dirt=.4, custom=frosted(.12))
    lining = surface('lining', '#a5744a', rough=.95, edge=.3, wear=0, tone=.35, scratch=.2, dirt=.2)
    sole = rubber('sole', '#2e2b33', edge=.8, edge_color='#8f88a0', custom=frosted(.1))
    welt = surface('welt', '#d2a25c', rough=.7, edge=.6, edge_color='#ffe0a0', wear=.1, tone=.25, dirt=.4)
    fur = surface('fur', '#efe6da', rough=1, edge=.5, edge_color='#ffffff', wear=0, scratch=0, dirt=.15, tone=.3, shade=1)
    k = dict(node='boot')
    # Foot: outer skin, lining and the rolled lips that join them at both holes.
    out = [(-1.62, .74, 1.30), (-1.45, .80, 1.42), (-1.0, .82, 1.52), (-.3, .80, 1.56), (.4, .84, 1.44), (1.0, .92, 1.26), (1.5, .95, 1.20), (1.85, .92, 1.22), (2.0, .88, 1.24)]
    skin = [[o + p for p in arch(x, w, .2, h)] for x, w, h in out]
    inner = [[o + p for p in arch(x, w - .11, .2, h - .11)] for x, w, h in out]
    loft('foot', skin[:7], leather, caps=False, closed=False, **k)
    loft('toecap', [[p + V(0, 0, .02) for p in r] for r in skin[5:]], toe, caps=False, closed=False, **k)
    loft('lining', [r[::-1] for r in inner], lining, caps=False, closed=False, **k)
    tube('lip', [a.lerp(b, .5) + V(.02, 0, 0) for a, b in zip(skin[-1], inner[-1])], .085, toe, corner=0, sides=8, **k)
    # Torn heel: ragged flaps around the hole.
    tube('tear', [a.lerp(b, .5) for a, b in zip(skin[0], inner[0])], .075, lining, corner=0, sides=7, **k)
    for i in range(2, N - 1, 3):
        a, b, c = skin[0][i - 1], skin[0][i + 1], skin[0][i]
        away = (c - (o + V(-1.62, 0, .75))).normalized()
        plate('flap', [a, b, c + away * .16 + V(-.3 - .06 * (i % 2), 0, 0)], leather, thick=.05, bevel=.012, **k)
    # Stitches along the toe cap
    for i in range(2, N - 1):
        p = skin[5][i]
        n = (p - (o + V(1.0, 0, .5))).normalized()
        beam('stitch', p + n * .03 + V(-.02, 0, 0), p + n * .03 + V(-.13, 0, 0), .03, .025, welt, up=n, bevel=.008, **k)
    # Sole: two thick skids beside the road and a flat bed; at the front it hangs down like a jaw.
    edge = [(-1.75, .70), (-1.5, .88), (-.6, .88), (.2, .86), (.9, 1.0), (1.6, 1.04), (2.1, .98), (2.5, .74), (2.62, .40)]
    for s in (-1, 1):
        rings = [[o + V(x, s * y, z) for y, z in ((w, 0), (w + .03, .12), (w, .24), (w - .22, .24), (w - .22, 0))] for x, w in edge[:7]]
        loft('skid', rings, sole, bevel=.02, **k)
        tube('seam', [o + V(x, s * (w - .01), .26) for x, w in edge[:7]], .045, welt, corner=0, sides=6, **k)
        for i in range(11):
            x = -1.6 + i * .34
            w = next(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) for a, b in zip(edge, edge[1:]) if a[0] <= x <= b[0])
            box('lug', (.17, .12, .16), o + V(x, s * (w + .04), .08), sole, bevel=.03, **k)
    outline = edge + [(x, -w) for x, w in reversed(edge)]
    deck('bed', [(o.x + x, o.y + w * .97) for x, w in outline], 0, .09, sole, bevel=.02, **k)
    # Shaft with laces and a fur collar
    turn = [2 * math.pi * i / 28 for i in range(28)]
    level = lambda z, x, a, b: [o + V(x + math.cos(t) * a, math.sin(t) * b, z + (.10 * math.cos(t) if z > 1.7 else 0)) for t in turn]
    loft('shaft', [level(1.0, -.72, .74, .74), level(1.4, -.66, .82, .78), level(1.75, -.72, .74, .72), level(2.4, -.8, .70, .70), level(3.0, -.82, .76, .76), level(3.3, -.82, .80, .80)], leather, caps=False, **k)
    loft('sleeve', [level(3.36, -.82, .70, .70)[::-1], level(2.9, -.82, .66, .66)[::-1], level(2.5, -.8, .6, .6)[::-1]], black(), caps=False, **k)
    loft('pit', [level(2.5, -.8, .6, .6), level(2.48, -.8, .05, .05)], black(), caps=False, **k)
    for i in range(16):
        t = 2 * math.pi * i / 16
        ball('fur', o + V(-.82 + math.cos(t) * .78, math.sin(t) * .78, 3.36 + .10 * math.cos(t)), .25, fur, (1, 1, .95), (0, 0, i * 40), seg=(12, 8), **k)
    tongue = [(1.62, .28), (2.1, .06), (2.7, -.02), (3.25, 0)]
    loft('tongue', [[o + V(x + d, y, z + dz) for y, d in ((-.3, -.05), (0, .04), (.3, -.05))] + [o + V(x + d - .1, y, z + dz) for y, d in ((.3, -.05), (0, .04), (-.3, -.05))] for z, x, dz in ((a[0], a[1], 0) for a in tongue)], toe, bevel=.02, **k)
    lace = surface('lace', '#e9c25a', rough=.9, edge=.5, wear=0, scratch=0, tone=.25, dirt=.3)
    brass = gold('brass')
    eyes = [(1.66, .30), (1.95, .14), (2.24, .07), (2.53, .03), (2.82, .02)]
    for i, (z, x) in enumerate(eyes):
        for s in (-1, 1):
            cyl('eyelet', o + V(x - .16, s * .42, z), o + V(x + .0, s * .46, z + .02), .075, brass, seg=10, bevel=.012, **k)
        if i:
            (z0, x0) = eyes[i - 1]
            for s in (-1, 1):
                tube('lace', [o + V(x0 - .02, -s * .42, z0), o + V((x + x0) / 2 + .13, 0, (z + z0) / 2), o + V(x - .02, s * .42, z)], .04, lace, corner=.1, sides=6, **k)
    for s in (-1, 1):
        tube('bow', [o + V(.06, 0, 2.86), o + V(.3, s * .4, 3.0), o + V(.34, s * .56, 2.66), o + V(.1, s * .06, 2.82)], .04, lace, corner=.14, sides=6, **k)
        tube('end', [o + V(.08, s * .04, 2.84), o + V(.3, s * .2, 2.5), o + V(.3, s * .26, 2.1)], .04, lace, corner=.14, sides=6, **k)
    # Snow
    cap('snow', o + V(.9, .1, 1.24), .62, .26, 'boot', stretch=(1.2, 1), seed=2)
    cap('snow', o + V(1.6, -.2, 1.14), .4, .2, 'boot', stretch=(1, 1.3), seed=5)
    for s in (-1, 1):
        cap('drift', o + V(-.5, s * 1.12, -.03), .5, .34, 'boot', stretch=(2.2, .7), seg=24, seed=3 + s)
        cap('drift', o + V(-1.5, s * 1.02, -.03), .44, .46, 'boot', stretch=(1.2, .7), seg=20, seed=6 + s)
    cap('snow_top', o + V(-.82, 0, 2.62), .62, .5, 'boot', seed=8)
    icicles('icicle', [(skin[-1][i] + V(.05, 0, -.03), l) for i, l in ((7, .3), (9, .2), (12, .34), (14, .22), (16, .28))], 'boot', r=.05)
