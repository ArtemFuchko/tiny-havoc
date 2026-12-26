"""Words for everything green: a crown or a bush is a dark uneven body under hundreds of leaves in three shades, dark below and light on top."""
import random

import bmesh

from props import *

GREENS = {  # low leaves, most leaves, top leaves, the body behind them
    'oak': ('#3b8c25', '#5cb92c', '#a2e03c', '#2a6a22'),
    'bush': ('#2f7d33', '#48a636', '#8fd348', '#235a2a'),
    'spruce': ('#23734a', '#38a05a', '#7fd47c', '#1a5638'),
}
LEAF = [(-.06, 0, 0), (.22, .27, -.03), (.62, .27, -.04), (1, 0, -.16), (.62, -.27, -.04), (.22, -.27, -.03), (.44, 0, .10)]
FACES = [(0, 1, 6), (1, 2, 6), (2, 3, 6), (3, 4, 6), (4, 5, 6), (5, 0, 6)]


def _leaf(name, color, p, axis, long):
    """A painted leaf: dark where it grows out, light at the tip."""
    def look(g, base):
        x, y, z = g.split(g.pos)
        along = g.math('DIVIDE', g.add(g.mul(g.sub(x, p.x), axis.x), g.add(g.mul(g.sub(y, p.y), axis.y), g.mul(g.sub(z, p.z), axis.z))), long)
        base = g.scale(base, g.add(.46, g.mul(g.smooth(.0, .62, along), .62)))
        return g.mix(g.mul(g.smooth(.55, 1.0, along), .28), base, '#f4ffb0')
    return surface(name, color, rough=.8, edge=.25, edge_color='#f2ffc0', wear=0, scratch=0, dirt=0, tone=.14, shade=.30, shadow='#12381a', gradient=0, custom=look, wheel=True)


def _body(p, r, mat, node, seed):
    """Uneven ball behind the leaves, so nobody looks through them."""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r)
    for v in bm.verts:
        v.co *= 1 + .08 * math.sin(v.co.x * 5.1 / r + seed) * math.cos(v.co.y * 4.3 / r + seed * 2)
    finish('body', bm, mat, xform=Matrix.Translation(V(p)), sharp=180, detail=.4, node=node)


def foliage(o, lumps, node, green='bush', leaf=.30, dense=1.0, seed=1, ground=.05, painted=5):
    """`lumps`: [(x, y, z, r)...], `leaf`: how long a leaf is in metres."""
    *shades, inner = GREENS[green]
    r_ = random.Random(seed)
    dapple = lambda g, b: g.mix(g.inv(g.smooth(.10, .34, g.voronoi(1.3 / leaf))), b, shades[1])
    body = surface('green_' + green, inner, rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.3, shade=.6, shadow='#0c2a14', wheel=True, custom=dapple)
    top, low = max(z + r for _, _, z, r in lumps), min(z - r for _, _, z, r in lumps)
    groups = ([], [], [])
    for i, (x, y, z, r) in enumerate(lumps):
        c = V(x, y, z)
        _body(o + c, r * .84, body, node, seed + i)
        n = max(20, round(dense * 38 * (r / leaf) ** 2))
        for k in range(n):
            h, a = 1 - 2 * (k + .5) / n, k * 2.39996 + i
            d = V(math.sqrt(1 - h * h) * math.cos(a), math.sqrt(1 - h * h) * math.sin(a), h)
            p = c + d * r * r_.uniform(.80, .93)
            if d.z < -.40 or p.z < ground or any(j != i and (p - V(*q[:3])).length < q[3] * .80 for j, q in enumerate(lumps)):
                continue
            # Leaves hang outwards and down like tiles on a roof, those on the very top point away from the middle.
            down = V(0, 0, -1) + d * d.z
            down = down.normalized() if down.length > .12 else V(math.cos(a), math.sin(a), 0)
            turn = r_.gauss(0, .55)
            axis = ((down * math.cos(turn) + d.cross(down) * math.sin(turn)) * .86 + d * r_.uniform(.25, .70)).normalized()
            tone = .55 * d.z + .70 * (p.z - low) / (top - low) + r_.uniform(-.20, .20)
            groups[0 if tone < .34 else 1 if tone < .86 else 2].append(frame(o + p, axis, d) @ Matrix.Diagonal((*(leaf * r_.uniform(.85, 1.2),) * 3, 1)))
    for t, (group, color) in enumerate(zip(groups, shades)):
        for q in range(min(painted, len(group))):  # several leaves are painted, so they do not all look the same
            m, *more = group[q::painted]
            bm = kit._bm([m @ V(*v) for v in LEAF], FACES)
            if sum((f.normal for f in bm.faces), V(0, 0, 0)).dot(m.to_3x3() @ V(0, 0, 1)) < 0:
                bmesh.ops.reverse_faces(bm, faces=bm.faces)
            axis = m.to_3x3() @ V(1, 0, 0)
            finish('leaf', bm, _leaf(f'leaf_{node}_{t}_{q}', color, m.translation, axis.normalized(), axis.length), sharp=180, node=node, copies=[c @ m.inverted() for c in more], detail=1.5)


def petals(p, node, color, r=.10):
    """Little flower with five petals, looks along +x of the matrix `p` or straight up."""
    m = p if isinstance(p, Matrix) else frame(p, (0, 0, 1))
    mat = surface('petals' + color, color, rough=.6, edge=0, wear=0, scratch=0, dirt=0, tone=.14, shade=.4, wheel=True)
    line = [(math.cos(math.tau * i / 10) * r * (1 if i % 2 else .6), math.sin(math.tau * i / 10) * r * (1 if i % 2 else .6)) for i in range(10)]
    flat_shape('petals', line, m, mat, 0, r * .3, bevel=0, detail=1.6, node=node)
    ball('eye', m @ V(r * .3, 0, 0), r * .32, surface('flower_eye', '#ffd23a', rough=.6, wear=0, scratch=0, dirt=0), seg=(7, 5), detail=1.6, node=node)
