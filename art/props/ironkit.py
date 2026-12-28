"""Words for props that stand next to a car and have to look as good as it: drawn dark lines, wavy sheets, riveted plates, tyres with lugs."""
from props import *

INK = '#17121c'
LINE = .075  # metres, wide enough to be seen from the camera over the town


def rust_spots(amount=.5, colors=('#8f3a18', '#bb5a22'), offset=7, then=None, high=.55):
    """Big patches of rust with a hard dark rim: they still read from far above."""
    def draw(g, base):
        base = then(g, base) if then else base
        field = g.noise(1.15, 4, .60, vec=g.stretched(1, 1, high), offset=offset)
        level = .66 - amount * .22
        spot_ = g.smooth(level, level + .012, field)
        rim = g.sub(g.smooth(level - .020, level - .008, field), spot_)
        inner = g.mix(g.smooth(.42, .58, g.noise(5.5, 5, .65, offset=offset + 3)), *colors)
        return g.mix(g.mul(rim, .55), g.mix(spot_, base, inner), '#2a1612')
    return draw


def stripes_(wide=.57, dark='#28232c'):
    """Warning stripes across all sides."""
    def draw(g, base):
        x, y, z = g.split(g.pos)
        return g.mix(g.math('GREATER_THAN', g.math('FRACT', g.math('DIVIDE', g.add(g.add(x, y), z), wide)), .5), base, dark)
    return draw


def iron(name, color, amount=.5, offset=7, **kw):
    """Painted sheet iron with rust."""
    return surface(name, color, **{**dict(rough=.5, metal=.35, edge=.95, edge_color='#efe4e0', wear=.30, wear_color='#cfcad2', tone=.22, scratch=.75, dirt=.30, wheel=True, ink=LINE, custom=rust_spots(amount, offset=offset) if amount else None), **kw})


def hazard(name='hazard', color='#f7b51e', wide=.57, **kw):
    return surface(name, color, **{**dict(rough=.5, edge=.95, edge_color='#fff0a8', wear=.30, wear_color='#b8b2ba', tone=.12, scratch=.45, dirt=.18, wheel=True, ink=LINE, custom=stripes_(wide)), **kw})


def bolt_mat():
    return surface('bolt_head', '#d5d1dc', rough=.35, metal=.5, edge=.8, edge_color='#ffffff', wear=0, tone=.08, scratch=.1, dirt=.1, wheel=True, ink=.04)


def timber(name='timber', color='#8a4d28', edge_color='#e8b27c', **kw):
    """Thick beams with a drawn grain."""
    grain = lambda g, b: g.scale(b, g.add(.74, g.mul(g.noise(1.6, 5, .6, vec=g.stretched(4, 4, .5), offset=4), .55)))
    return surface(name, color, **{**dict(rough=.7, edge=.95, edge_color=edge_color, wear=.12, tone=.26, scratch=.4, dirt=.2, wheel=True, ink=LINE, custom=grain), **kw})


def sheet(o, a, b, z0, z1, mat, seed, wave=.36, deep=.055, thick=.05, name='sheet', **kw):
    """Wavy iron between two points of the ground plan, its face looks to the right of a -> b. The edges are cut unevenly."""
    a, b = V(a), V(b)
    along, n = (b - a).normalized(), (b - a).length
    out = V(along.y, -along.x, 0)
    us, u = [], 0.0
    while u < n:
        us += [(u + wave * k, h) for k, h in ((0, 0), (.34, 0), (.50, 1), (.84, 1)) if u + wave * k < n]
        u += wave
    us.append((n, us[-1][1]))
    rings = []
    for u, h in us:
        low, top = z0 + .035 * math.sin(u * 2.3 + seed * 1.7), z1 + .05 * math.sin(u * 1.4 + seed * 2.9)
        p = o + a + along * u + out * (h * deep)
        rings.append([p + out * thick + V(0, 0, low), p + out * thick + V(0, 0, top), p + V(0, 0, top), p + V(0, 0, low)])
    return loft(name, rings, mat, sharp=24, **kw)


def patch(at, size, out, mat, turn=0, thick=.09, node='body', detail=1.0, bolt_r=.062):
    """Riveted plate with two cut corners and four big bolts; the first bolt is painted for all, so it has to be in the light."""
    w, h = size
    m = frame(at, out) @ place((0, 0, 0), (turn, 0, 0))
    c = min(w, h) * .16
    outline = [(-w / 2 + c, -h / 2), (w / 2, -h / 2), (w / 2, h / 2 - c), (w / 2 - c, h / 2), (-w / 2, h / 2), (-w / 2, -h / 2 + c)]
    flat_shape('patch', outline, m, mat, 0, thick, bevel=.022, node=node, detail=detail)
    bolts('bolt', [(m @ V(thick, x * (w / 2 - bolt_r * 2.4), z * (h / 2 - bolt_r * 2.4)), V(out)) for z in (1, -1) for x in (-1, 1)], bolt_r, bolt_mat(), detail=1.6, node=node)


def tread_tyre(at, node, r=.60, h=.42, turn=0.0, rim=None, axis=(0, 0, 1), n=13, detail=1.0, plain=False, color='#322e36', light='#8f8894'):
    """The tyre of a car: lugs over the shoulders, a bead, a ring on its side. `at` is the middle of its lower side; `rim` puts a wheel of that colour into it.
    A `plain` one has a third of the triangles, for heaps that stand beside a road in rows."""
    rub = surface('tread_rubber' + (color if color != '#322e36' else ''), color, rough=.86, edge=.75, edge_color=light, wear=0, scratch=.12, tone=.2, dirt=.30, wheel=True, ink=.05)
    axis = V(axis).normalized()
    o, k = V(at) + axis * h / 2, dict(node=node)
    s, b = h / 2, r - .055 * r / .6
    prof = [(-s * .62, r * .56), (-s, r * .62), (-s * 1.04, r * .72), (-s, b * .84), (-s * .82, b * .965), (-s * .5, b), (s * .5, b), (s * .82, b * .965), (s, b * .84), (s * 1.06, b * .80), (s * 1.06, b * .735), (s, b * .71),
            (s, r * .62), (s * .62, r * .56), (s * .3, r * .60), (-s * .3, r * .60), (-s * .62, r * .56)]
    if plain:
        n, prof = min(n, 10), [(-s * .5, r * .58), (-s, r * .64), (-s, b * .84), (-s * .7, b), (s * .7, b), (s, b * .84), (s * 1.08, b * .79), (s, b * .73), (s, r * .64), (s * .5, r * .58), (-s * .5, r * .58)]
    lathe('tyre', prof, rub, origin=o, axis=axis, seg=20 if plain else 26, sharp=40, detail=1.7 * detail, **k)
    base = frame(o, axis)
    spun = lambda count: [base @ Matrix.Rotation(math.tau * i / count, 4, 'X') @ base.inverted() for i in range(1, count)]
    for side in (-1, 1):
        da = math.pi / n * .62
        pts = []
        for a in (-da, da):
            for x, rr in ((.02, r * 1.025), (s * .80, r), (s * 1.08, b * .90), (s * 1.02, b * .82), (.02, b * .96)):
                q = a + .30 * (x / s)
                pts.append(base @ Matrix.Rotation(turn + (math.pi / n if side < 0 else 0), 4, 'X') @ V(side * x, math.cos(q) * rr, math.sin(q) * rr))
        hull('lug', pts, rub, bevel=0 if plain else .014, seg=1, copies=spun(n), detail=1.9 * detail, **k)
    if not rim:
        return
    if plain:
        return plate_rim(o, base, s, r * .60, rim, node, detail)
    gold_, hole = surface('rim' + rim, rim, rough=.45, metal=.45, edge=.9, edge_color='#ffd890', wear=.28, tone=.25, rust=.2, wheel=True, ink=.05), black()
    q = r * .57
    lathe('lip', [(s * .5, q * .98), (s * .98, q * 1.05), (s * 1.02, q * .98), (s * .86, q * .84), (s * .45, q * .80)], gold_, origin=o, axis=axis, seg=24, sharp=40, detail=1.6 * detail, **k)
    lathe('dish', [(s * .30, .0001), (s * .34, q * .86), (s * .40, q * .86), (s * .36, .0001)], hole, origin=o, axis=axis, seg=20, detail=.5, **k)
    spoke = [base @ V(x, y, z) for x, y, wide in ((s * .62, .05, .075), (s * .72, q * .90, .055), (s * .30, .05, .085), (s * .40, q * .90, .065)) for z in (-wide, wide)]
    hull('spoke', spoke, gold_, bevel=.012, seg=1, copies=spun(5), detail=1.8 * detail, **k)
    lathe('hub', [(s * .5, q * .30), (s * .84, q * .27), (s * .98, q * .16), (s * 1.0, .0001)], gold_, origin=o, axis=axis, seg=14, sharp=40, detail=1.8 * detail, **k)


def turning_wheel(name, r, h, rim):
    """A wheel of its own that the game turns, see `town/wheels`. It lies with its rim up while it is painted, so its light is the same all around."""
    tread_tyre(spot(name, 1.0, turns=True), name, r, h, n=13, rim=rim)


def plate_rim(o, base, s, q, color, node, detail):
    """A wheel of one pressed plate, its five holes are painted: it stays whole in the light version."""
    side, up = base.to_3x3() @ V(0, 1, 0), base.to_3x3() @ V(0, 0, 1)

    def look(g, b):
        flat = lambda d: g.sub(sum_(g, [g.mul(c, k) for c, k in zip(g.split(g.pos), d)]), V(o).dot(d))
        y, z = flat(side), flat(up)
        away = g.math('SQRT', g.add(g.pow(y, 2), g.pow(z, 2)))
        turn = g.mul(g.abs(g.sub(g.math('FRACT', g.add(g.mul(g.math('ARCTAN2', z, y), 5 / math.tau), .25)), .5)), math.tau / 5)
        far = g.math('SQRT', g.add(g.pow(g.mul(turn, away), 2), g.pow(g.sub(away, q * .58), 2)))
        return g.mix(g.inv(g.smooth(q * .17, q * .19, far)), b, '#1d1822')
    mat = surface(f'plate_rim{node}{len(kit.PARTS)}', color, rough=.45, metal=.2, edge=.8, edge_color='#ffe0a0', wear=.2, tone=.2, dirt=.2, wheel=True, ink=.05, custom=look)
    lathe('rim', [(s * .5, q * .97), (s * .98, q * 1.05), (s * 1.02, q * .96), (s * .70, q * .84), (s * .62, q * .32), (s * .92, q * .26), (s * .96, .0001)], mat, origin=o, axis=base.to_3x3() @ V(1, 0, 0), seg=18, sharp=35, detail=1.8 * detail, node=node)


def sum_(g, values):
    total = values[0]
    for value in values[1:]:
        total = g.add(total, value)
    return total


def again(moves, make):
    """Builds a thing once and puts it also wherever the matrices `moves` take it: one painting for all, so it can be a sharp one."""
    first = len(kit.PARTS)
    make()
    for part in kit.PARTS[first:]:
        part.copies = part.copies + [m @ c for m in moves for c in (Matrix(), *part.copies)]


def tyre_pile(o, stacks, node, r, h, **kw):
    """Stacks of plain tyres [(x, y, how many)...], each one a little crooked on the one below."""
    seats = []
    for q, (x, y, n) in enumerate(stacks):
        for i in range(n):
            t = i * 2.4 + q * 1.3
            seats.append(place(V(o) + V(x + .07 * r * math.sin(t), y + .07 * r * math.cos(t * .7), i * h * 1.07), (2.2 * math.sin(t), 2.2 * math.cos(t * 1.3), math.degrees(t))))
    top = seats[stacks[0][2] - 1]  # this one is painted: the light falls on it
    again([m @ top.inverted() for m in seats if m is not top], lambda: tread_tyre(top.translation, node, r=r, h=h, axis=top.to_3x3() @ V(0, 0, 1), plain=True, **kw))


def drum(at, node, r=.46, h=1.22, color='#cf2a20', band=True, lid=True, detail=1.0, seg=28):
    """Oil drum: two fat hoops, a rolled edge, a lid with caps, a dent and a painted band."""
    def paint_(g, base):
        x, y, z = g.split(g.pos)
        z = g.sub(z, V(at).z)
        inside = g.mul(g.smooth(h * .405, h * .41, z), g.inv(g.smooth(h * .625, h * .63, z)))
        t = g.math('FRACT', g.add(g.mul(g.math('ARCTAN2', g.sub(y, V(at).y), g.sub(x, V(at).x)), 12 / math.tau), g.mul(z, 3.6)))
        base = g.mix(g.mul(inside, g.inv(g.smooth(.49, .50, t))), g.mix(g.mul(inside, .97), base, '#f2b01c'), '#28232c') if band else base
        return rust_spots(.34, offset=21)(g, base)
    mat = surface('drum' + color + node, color, rough=.42, metal=.15, edge=.95, edge_color='#ffc8b0', wear=.34, wear_color='#b9b2ba', tone=.18, scratch=.6, dirt=.25, ink=.07, custom=paint_)
    dent = lambda t: 1 - .10 * max(0, math.cos(t - 3.9)) ** 14
    top = [(h - .05, r * .93), (h - .05, .0001)] if lid else [(h - .01, r * .80), (h * .55, r * .78), (h * .55, .0001)]
    lathe('barrel', [(0, r * .94), (.03, r * 1.05), (.09, r * 1.05), (.12, r * .97), (h * .33, r * .97), (h * .345, r * 1.09), (h * .385, r * 1.09), (h * .40, r * .97), (h * .635, r * .97), (h * .65, r * 1.09), (h * .69, r * 1.09), (h * .705, r * .97),
                     (h - .10, r * .97), (h - .08, r * 1.06), (h, r * 1.06), (h + .01, r * .98), *top], mat, origin=at, axis=(0, 0, 1), seg=seg, sharp=36, squash=dent, detail=1.5 * detail, node=node)
    if not lid:
        return
    cap = steel('drum_cap', '#b8b4bf', rust=.1, wear=.2, ink=.05)
    lathe('cap', [(0, .105), (.05, .105), (.06, .08), (.06, .0001)], cap, origin=V(at) + V(r * .48, .05, h - .05), axis=(0, 0, 1), seg=10, sharp=30, detail=1.6 * detail, node=node)
    lathe('cap', [(0, .06), (.04, .06), (.045, .0001)], cap, origin=V(at) + V(-r * .5, -.08, h - .05), axis=(0, 0, 1), seg=8, sharp=30, detail=1.6 * detail, node=node)


def pane(p, w, h, frame_, node, side):
    """Window in a wall across y, in one iron frame with a cross and four bolts; nothing lies in the same plane as something else."""
    glass_ = surface('pane_glass', '#3f9fe6', rough=.15, edge=.4, edge_color='#d8f4ff', wear=0, scratch=0, dirt=0, tone=.2, wheel=True, ink=.09,
                     custom=lambda g, b: g.mix(g.smooth(.62, .64, g.math('FRACT', g.mul(g.add(g.split(g.pos)[0], g.split(g.pos)[2]), .95))), b, '#a8e4ff'))
    box('glass', (w, .06, h), p + V(0, side * .02, 0), glass_, bevel=0, detail=.8, node=node)
    m = frame(p, (0, side, 0))
    flat_shape('frame', [(-w / 2 - .16, -h / 2 - .16), (w / 2 + .16, -h / 2 - .16), (w / 2 + .16, h / 2 + .16), (-w / 2 - .16, h / 2 + .16)], m, frame_, -.02, .17, bevel=.03, hole=.70, detail=1.2, node=node)
    box('bar', (.09, .08, h + .1), p + V(0, side * .08, 0), frame_, bevel=.018, node=node)
    box('bar', (w + .1, .06, .09), p + V(0, side * .07, 0), frame_, bevel=.018, node=node)
    bolts('bolt', [(m @ V(.17, a * (w / 2 + .07), b * (h / 2 + .07)), V(0, side, 0)) for b in (1, -1) for a in (-1, 1)], .05, bolt_mat(), detail=1.5, node=node)
