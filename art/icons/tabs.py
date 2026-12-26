"""Toys for the menu tabs: a piece of track with a pin, a bucket of paint, stickers. Every toy stands at the origin."""
from forms import *
from house import house


def track():
    """A tile of a toy racing track with a big pin in the middle."""
    k = dict(node='track')
    turf = lacquer('turf', '#4fb84a', rough=.7, edge=.9, edge_color='#c8f08a', tone=.3)
    side = lacquer('tile', '#e08a34', rough=.5, edge=.9, edge_color='#ffd79a', wear=.2, wear_metal=0)
    corner = lambda r, z, s=1.75: [V(cx * (s - r) + math.cos(a) * r, cy * (s - r) + math.sin(a) * r, z)
                                  for cx, cy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in (math.radians(a0 + i * 15) for i in range(7))]
    loft('tile', [corner(.6, -.42), corner(.6, 0)], side, bevel=.05, **k)
    loft('turf', [corner(.56, 0, 1.70), corner(.56, .1, 1.70)], turf, bevel=.05, **k)
    loop = [V(math.cos(t) * 1.14, math.sin(t) * 1.14, .1) for t in (math.tau * i / 48 for i in range(49))]
    sweep('road', loop, [(-.40, 0), (-.40, .07), (.40, .07), (.40, 0)], lacquer('road', '#4a4a58', rough=.8, edge=.2, tone=.2), bevel=0, caps=False, **k)
    red, white = lacquer('kerb_red', '#e8322b'), lacquer('kerb_white', '#fff8ee')
    for i in range(20):
        t = math.tau * i / 20
        box('kerb', (.16, .50, .17), (math.cos(t) * 1.56, math.sin(t) * 1.56, .15), red if i % 2 else white, rot=(0, 0, math.degrees(t)), bevel=.035, **k)
    for i in range(1, 9):
        t = math.tau * i / 9
        box('dash', (.07, .30, .02), (math.cos(t) * 1.14, math.sin(t) * 1.14, .18), white, rot=(0, 0, math.degrees(t)), bevel=.005, **k)
    ink_ = lacquer('check', '#26222c', rough=.5, edge=.1)
    for i in range(6):
        for j in range(3):  # the start line, in front of the camera
            box('check', (.80 / 6, .13, .02), (1.14 - .40 + (i + .5) * .80 / 6, (j - 1) * .13, .18), white if (i + j) % 2 else ink_, bevel=0, **k)
    glossy = lacquer('pin', '#f0322c', rough=.14, edge=.2, wear=0, scratch=0, dirt=0, tone=.06, shade=.6)
    pin = [(0, .0001), (.02, .07)] + [(.30 + .62 * i / 4, .16 + .44 * i / 4) for i in range(5)]
    c, r = 1.52, .84
    pin += [(c + math.sin(a) * r, math.cos(a) * r) for a in (math.radians(-38 + i * 8) for i in range(16))] + [(c + r, .0001)]
    lathe('pin', pin, glossy, origin=(0, 0, .12), axis=(0, 0, 1), seg=44, sharp=80, **k)
    look = V(9, 1.2, 5.6).normalized()  # towards the camera
    ball('dot', V(0, 0, .12 + c) + look * .56, .42, lacquer('pin_white', '#ffffff', rough=.2, wear=0, scratch=0, dirt=0), seg=(28, 18), **k)


def paint_bucket():
    """Bucket that runs over, a thick brush across it."""
    k = dict(node='paint')
    up = dict(axis=(0, 0, 1), seg=44, sharp=40, **k)
    tin = steel('tin', '#aeb2c4', rust=0, wear=.12, edge=1.0, edge_color='#ffffff')
    wet = lacquer('wet', '#1f9bff', rough=.1, edge=.35, wear=0, scratch=0, dirt=0, tone=.08, shade=.75)
    lathe('tin', [(0, .0001), (0, .98), (.06, 1.03), (.16, 1.0), (1.86, 1.18), (1.92, 1.26), (2.02, 1.26), (2.06, 1.18)], tin, **up)
    lathe('band', [(.34, 1.045), (.34, 1.075), (.95, 1.14), (.95, 1.10)], lacquer('band', '#ffc21c', rough=.3), **up)
    ring('lip', (0, 0, 2.04), (0, 0, 1), 1.19, .115, wet, seg=44, sides=12, **k)
    lathe('pool', [(2.05, 1.18), (2.08, .6), (2.08, .0001)], wet, **up)
    for deg, long, r in ((64, .62, .17), (38, 1.20, .20), (12, .78, .17), (-14, 1.55, .22), (-42, .70, .17), (-68, 1.05, .20), (92, 1.0, .18), (-98, .7, .18)):
        a = math.radians(deg)
        path = [V(math.cos(a) * d, math.sin(a) * d, z) for d, z in ((1.20, 2.08), (1.27, 1.96), (1.25 - long * .09, 1.96 - long))]
        tube('drip', path, r, wet, corner=.05, sides=12, radii=None, **k)
        ball('drop', path[-1], r * 1.12, wet, scale=(1, 1, 1.25), seg=(16, 12), **k)
        for turn in (-1, 1):  # paint gathers where a drip begins
            b = a + turn * .17
            ball('neck', (math.cos(b) * 1.22, math.sin(b) * 1.22, 1.96), .15, wet, seg=(12, 10), **k)
    m = place((.12, .1, 2.42), (0, -17, 118))
    wood = lacquer('handle', '#ff8a1c', rough=.25, edge_color='#ffe0a0')
    lathe('handle', [(.28, .0001), (.28, .20), (.6, .17), (1.0, .20), (1.5, .27), (1.9, .25), (2.12, .14), (2.16, .0001)], wood, origin=m @ V(0, 0, 0), axis=m.to_3x3() @ V(1, 0, 0), seg=20, sharp=50, **k)
    at = lambda x, y, z: m @ V(x, y, z)
    hull('ferrule', [at(x, y, z) for x, w, h in ((-.34, .56, .19), (.32, .40, .19)) for y in (-w, w) for z in (-h, h)], gold('brass', '#e2b04a', wear=.1), bevel=.05, **k)
    hull('hair', [at(x, y, z) for x, w, h in ((-.36, .52, .16), (-1.0, .60, .15)) for y in (-w, w) for z in (-h, h)], lacquer('hair', '#fff0cf', rough=.8), bevel=.05, **k)
    hull('dip', [at(x, y, z) for x, w, h in ((-.72, .62, .19), (-1.28, .56, .13), (-1.40, .34, .07)) for y in (-w, w) for z in (-h, h)], wet, bevel=.07, seg=3, **k)


def curl(part, start, along, radius):
    """Rolls everything of a flat sheet that lies behind the line through `start` up around a cylinder."""
    along = V(along).normalized()
    bm = bmesh.new()
    bm.from_mesh(part.mesh)
    for i in range(14):
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=V(start) + along * i * .085, plane_no=along)
    for v in bm.verts:
        d = (v.co - V(start)).dot(along)
        if d > 0:
            a, r = d / radius, radius - v.co.z
            v.co = v.co + along * (math.sin(a) * r - d) + V(0, 0, radius - math.cos(a) * r - v.co.z)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
    bm.to_mesh(part.mesh)
    bm.free()


def flat(name, outline, z0, z1, mat, curl_=None, m=None, **kw):
    """Sheet cut along `outline`, curled at one corner and then turned by `m`. A second material is for its back."""
    n = len(outline)
    v = [(x, y, z) for z in (z0, z1) for x, y in outline]
    f = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    part = finish(name, kit._bm(v, f, [1] + [0] * (n + 1)), mat, **kw)
    if curl_:
        curl(part, *curl_)
    if m is not None:
        part.mesh.transform(m)
    return part


def stickers():
    """A star that is being peeled off, a round one with a bolt behind it. They stand and look at the camera."""
    k = dict(node='stickers', bevel=0, sharp=60)
    paper = lacquer('white', '#fffdf6', rough=.35, edge=0, wear=0, scratch=0, dirt=0, tone=.04, shade=.8, shadow='#8a84a8')
    yellow = lacquer('yellow', '#ffc21c', rough=.2, edge=0, wear=0, scratch=0, dirt=0, tone=.10)
    amber = lacquer('amber', '#ff9414', rough=.2, edge=0, wear=0, scratch=0, dirt=0, tone=.06)
    behind = lacquer('back', '#b9b2d6', rough=.6, edge=0, wear=0, scratch=0, dirt=0, tone=.10, shade=.6)
    red = lacquer('red', '#e8322b', rough=.2, edge=0, wear=0, scratch=0, dirt=0, tone=.10)
    stand = place((0, 0, 0), (90, 0, 90))  # x of the drawing to +y, y up, its face towards +x
    circle = lambda r: [(math.cos(t) * r, math.sin(t) * r) for t in (math.tau * i / 48 for i in range(48))]
    back = place((-.35, 1.12, 2.40), (0, 0, 0)) @ stand @ place((0, 0, 0), (0, 0, -14))
    flat('round', circle(1.16), -.04, .04, paper, m=back, **k)
    flat('round', circle(.98), .03, .06, red, m=back, **k)
    bolt = [(.18, .82), (-.52, -.10), (-.08, -.10), (-.22, -.80), (.52, .16), (.06, .16)]
    flat('bolt', rounded(bolt, .06), .05, .09, paper, m=back, **k)
    front = place((.25, -.38, 1.42), (0, 0, 0)) @ stand @ place((0, 0, 0), (0, 0, 8))
    tip = V(math.cos(math.radians(306)), math.sin(math.radians(306)), 0)
    fold = (tip * .80, tip, .27)
    flat('star', rounded(star(1.78, 1.02), .34), -.04, .04, [paper, behind], fold, front, **k)
    flat('star', rounded(star(1.42, .74), .22), .03, .06, yellow, fold, front, **k)
    flat('heart', rounded(star(.80, .42), .12), .05, .08, amber, fold, front, **k)


def style():
    """The bucket of paint wears a big star: colours and stickers live on one tab."""
    paint_bucket()
    k = dict(node='paint', bevel=0, sharp=60)
    paper = lacquer('white', '#fffdf6', rough=.35, edge=0, wear=0, scratch=0, dirt=0, tone=.04, shade=.8, shadow='#8a84a8')
    red = lacquer('star_red', '#ff3d2e', rough=.2, edge=0, wear=0, scratch=0, dirt=0, tone=.10)
    amber = lacquer('amber', '#ffc21c', rough=.2, edge=0, wear=0, scratch=0, dirt=0, tone=.06)
    front = place((1.44, -.62, .62), (0, 0, -9)) @ place((0, 0, 0), (90, 0, 90)) @ place((0, 0, 0), (0, 0, 10))
    flat('star', rounded(star(1.22, .70), .22), -.04, .04, paper, m=front, **k)
    flat('star', rounded(star(.98, .52), .15), .03, .07, red, m=front, **k)
    flat('heart', rounded(star(.54, .28), .08), .06, .10, amber, m=front, **k)


def hall():
    """A golden car on a plinth: the statues of the hall of triumph."""
    k = dict(node='hall')
    up = dict(axis=(0, 0, 1), seg=44, sharp=40, **k)
    marble = lacquer('marble', '#f2ecff', rough=.3, edge=.8, edge_color='#ffffff', shadow='#8a7fb8')
    velvet = lacquer('velvet', '#d8202e', rough=.5, edge=.6, edge_color='#ff8a80')
    gold_ = gold('statue', '#ffc02a', wear=0)
    lathe('step', [(0, .0001), (0, 1.86), (.10, 1.92), (.34, 1.92), (.42, 1.84), (.42, .0001)], marble, **up)
    lathe('drum', [(.42, 1.52), (.52, 1.46), (1.06, 1.46), (1.16, 1.56), (1.16, .0001)], velvet, **up)
    lathe('rim', [(1.10, 1.50), (1.12, 1.72), (1.20, 1.78), (1.34, 1.78), (1.40, 1.70), (1.40, .0001)], marble, **up)
    ring('band', (0, 0, .74), (0, 0, 1), 1.48, .09, gold_, seg=44, sides=10, **k)
    m = place((0, 0, 1.44), (0, 0, 62), (1.06,) * 3)
    at = lambda x, y, z: m @ V(x, y, z)
    hull('body', [at(x, s * w, z) for x, w, z in ((-1.5, .62, .42), (-1.56, .66, .78), (-1.2, .66, .98), (.35, .70, .96), (1.28, .64, .72), (1.56, .56, .52), (1.5, .52, .34), (-1.4, .56, .34)) for s in (-1, 1)], gold_, bevel=.12, seg=3, **k)
    hull('cabin', [at(x, s * w, z) for x, w, z in ((-.98, .56, .92), (.48, .56, .92), (.10, .42, 1.46), (-.72, .42, 1.46)) for s in (-1, 1)], gold_, bevel=.10, seg=3, **k)
    dark_ = lacquer('glass', '#7a3f0a', rough=.15, edge=0, wear=0, scratch=0, dirt=0, tone=.1)
    for s in (-1, 1):
        plate('window', [at(-.70, s * .53, 1.00), at(.26, s * .53, 1.00), at(.02, s * .455, 1.34), at(-.62, s * .455, 1.34)], dark_, thick=.05, direction=m.to_3x3() @ V(0, s, .25), **k)
        for x, r in ((-.95, .46), (.92, .42)):
            cyl('wheel', at(x, s * .52, r), at(x, s * .90, r), r, gold('tyre', '#d98a14', wear=0), seg=28, bevel=.07, **k)
            cyl('hub', at(x, s * .88, r), at(x, s * .95, r), r * .48, gold_, seg=20, bevel=.03, **k)
    plate('shield', [at(.40, -.52, .98), at(.40, .52, .98), at(.14, .40, 1.36), at(.14, -.40, 1.36)], dark_, thick=.05, direction=m.to_3x3() @ V(1, 0, .6), **k)
    hull('wing', [at(x, s * .72, z) for x, z in ((-1.75, 1.36), (-1.20, 1.28), (-1.20, 1.36), (-1.75, 1.46)) for s in (-1, 1)], gold_, bevel=.03, **k)
    for s in (-1, 1):
        beam('post', at(-1.42, s * .4, .92), at(-1.45, s * .4, 1.34), .12, .08, gold_, bevel=.02, **k)
    pts = rounded(star(.50, .25), .06)
    front = place((1.50, 0, .78), (0, 0, 0)) @ place((0, 0, 0), (90, 0, 90))
    flat('badge', pts, -.03, .05, gold_, m=front, node='hall', bevel=0, sharp=60)


TOYS = {'maps': track, 'style': style, 'hall': hall, 'home': house}
