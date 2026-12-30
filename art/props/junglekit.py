"""Words for the jungle that grew out of a flower bed: bamboo tied with rope, banana leaves, hibiscus, rosettes of fat leaves, lilac stones."""
import random

from goldpaint import plain, smoothed
from ironkit import again, black
from leafkit import foliage
from thingkit import *

GREENERY = ('#2f9a3a', '#46b83a', '#7ad03e')


def bamboo_mat(name='bamboo', color='#dda23a', light='#ffeab0'):
    """Yellow cane, browner towards every joint."""
    look = lambda g, b: g.mix(g.mul(g.smooth(.52, .72, g.noise(1.6, 3, .6, vec=g.stretched(4, 4, .7))), .4), b, '#b8742a')
    return surface(name, color, rough=.5, edge=.8, edge_color=light, wear=.04, scratch=.2, dirt=.08, tone=.2, shadow='#7a3f12', wheel=True, custom=look, ink=.05)


def cane(a, b, r, node, mat=None, step=None, cap=True):
    """A pole of bamboo with thick joints and a hollow end."""
    a, b = V(a), V(b)
    long, step = (b - a).length, step or r * 6
    n = max(1, round(long / step))
    line = []
    for i in range(n):
        s, e = long * i / n, long * (i + 1) / n
        line += [(s + .02 * r, r * 1.16), (s + .22 * r, r * 1.0), ((s + e) / 2, r * .95), (e - .24 * r, r * 1.0), (e - .04 * r, r * 1.16)]
    lathe('cane', [(0, .0001), (0, r * 1.05), *line, (long, r * 1.02), (long, r * .74), (long - r * .3, r * .7), (long - r * .3, .0001)], mat or bamboo_mat(), origin=a, axis=(b - a).normalized(), seg=14, sharp=50, node=node)


def lashing(at, axis, r, node, n=3, thick=None):
    """Rope wound around a pole."""
    axis, t = V(axis).normalized(), thick or r * .26
    for i in range(n):
        ring('rope', V(at) + axis * (i - (n - 1) / 2) * t * 1.7, axis, r + t * .5, t, twine(), seg=16, sides=7, node=node)


def arm(name, points, radii, mat, node, steps=5, sides=12, **kw):
    """A soft tube through all points with a thickness of its own at each of them."""
    p = [V(q) for q in points]
    line, thick = [], []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        for k in range(steps + (i == len(p) - 2)):
            t = k / steps
            line.append((b * 2 + (c - a) * t + (a * 2 - b * 5 + c * 4 - d) * t * t + (b * 3 - a - c * 3 + d) * t ** 3) * .5)
            thick.append(radii[i] + (radii[i + 1] - radii[i]) * t)
    tube(name, line, radii[0], mat, radii=thick, corner=0, sides=sides, node=node, **kw)


def leaf_mat(color, light='#d4f77a', rib='#c8ee6e'):
    return surface('jungle_leaf' + color, color, rough=.42, edge=.55, edge_color=light, wear=0, scratch=0, dirt=0, tone=.2, shade=.5, shadow='#0f4420', gradient=.12, wheel=True, ink=.03)


def big_leaf(p, way, long, wide, node, color=GREENERY[0], droop=.5, up=(0, 0, 1), copies=(), thick=.035, n=7, mats=None):
    """A banana leaf: grows from `p` along `way`, bends down by `droop` of its length; its middle rib stands out, both halves hang a little. `mats`: paint of the leaf and of its rib, for feathers."""
    way = V(way).normalized()
    side = way.cross(V(up)).normalized()
    top = side.cross(way).normalized()
    rows, back = [], []
    for i in range(n + 1):
        t = i / n
        w = wide * .5 * max(.02, math.sin(math.pi * min(1, t * .92 + .08) ** .8)) * (1 - .15 * t)
        c = V(p) + way * long * t + top * long * (.22 * math.sin(t * 2.2) - droop * t * t)
        row = [c + side * w * s + top * (-abs(s) ** 1.4 * w * .34 + (.10 * w if s == 0 else 0)) for s in (-1, -.55, 0, .55, 1)]
        rows.append(row)
        back.append([q - top * thick * (1 if abs(s) < 1 else .4) for q, s in zip(row, (-1, -.55, 0, .55, 1))])
    loops = [r + list(reversed(b)) for r, b in zip(rows, back)]
    skin, rib = mats or (leaf_mat(color), leaf_mat('#a8dc52', '#f4ffb0'))
    loft('bigleaf', loops, skin, bevel=0, sharp=34, node=node, copies=copies, detail=1.2)
    tube('rib', [r[2] + top * thick * .3 for r in rows[:-1]], thick * .8, rib, radii=[thick * (1.0 - .75 * i / n) for i in range(n)], corner=0, sides=6, node=node, copies=copies, detail=1.2)


def rosette(o, r, node, n=8, color=GREENERY[1], rise=.85, wide=.42, seed=1, turn=0.0):
    """Fat pointed leaves around one place on the ground."""
    rnd = random.Random(seed)
    for i in range(n):
        a = math.tau * i / n + turn + rnd.uniform(-.2, .2)
        up = rise * rnd.uniform(.7, 1.25)
        big_leaf(V(o) + V(math.cos(a) * r * .08, math.sin(a) * r * .08, .02), (math.cos(a), math.sin(a), up), r * rnd.uniform(.85, 1.15), r * wide, node, color if i % 3 else GREENERY[2], droop=.42, thick=r * .03, n=5)


def hibiscus(m, size, node, color='#ff2e74', light='#ffa0bc', copies=()):
    """Five wide petals with a wavy edge and a long yellow stamen; looks along +x of the matrix `m`."""
    def look(g, b):
        x, y, z = g.split(g.pos)
        c = m.translation
        d = g.math('SQRT', g.add(g.add(g.math('POWER', g.add(x, -c.x), 2), g.math('POWER', g.add(y, -c.y), 2)), g.math('POWER', g.add(z, -c.z), 2)))
        return g.mix(g.inv(g.smooth(size * .10, size * .42, d)), b, '#b00c34')
    mat = surface(f'petal{color}{round(m.translation.x * 7)}{round(m.translation.y * 7)}{round(m.translation.z * 7)}', color, rough=.45, edge=.6, edge_color=light, wear=0, scratch=0, dirt=0, tone=.14, shade=.4, shadow='#8a1040', gradient=0, wheel=True, custom=look, ink=.03)
    for k in range(5):
        a0 = math.tau * k / 5
        rows = []
        for i in range(6):
            t = i / 5
            w = size * (.10 + .50 * math.sin(min(1, t * 1.02 + .02) * math.pi * .62) - .16 * max(0, t - .8) / .2)
            out = size * (.08 + .92 * t)
            x = size * (.10 + .26 * math.sin(t * 1.9) - .22 * t * t) + size * .035 * k
            row = [m @ V(x + size * (.10 * abs(s) ** 1.5 + .05 * math.sin(s * 7 + k)) * t, math.cos(a0) * out - math.sin(a0) * w * s, math.sin(a0) * out + math.cos(a0) * w * s) for s in (-1, -.5, 0, .5, 1)]
            rows.append(row + [q - m.to_3x3() @ V(size * .04, 0, 0) for q in reversed(row)])
        loft('petal', rows, mat, bevel=0, sharp=60, node=node, copies=copies, detail=1.3)
    yellow = plain('stamen', '#ffd02e', '#fff6b8', rough=.5, shadow='#c8741a', ink=.02)
    tube('stamen', [m @ V(size * .12, 0, 0), m @ V(size * .55, 0, size * .10), m @ V(size * .95, 0, size * .30)], size * .055, yellow, corner=.2, sides=7, node=node, copies=copies)
    for i in range(6):
        a = i * 1.05
        ball('dust', m @ V(size * (.72 + .05 * i), math.cos(a) * size * .085, size * (.18 + .024 * i) + math.sin(a) * size * .085), size * .06, yellow, seg=(8, 6), node=node, copies=copies)


def pebbles(o, spots, node, seed=3):
    """Lilac grey stones: [(x, y, r)...]."""
    mat = surface('jungle_stone', '#a59aa4', rough=.85, edge=.9, edge_color='#f0e8ec', wear=0, scratch=.3, dirt=.15, tone=.24, shadow='#4a3f52', wheel=True, ink=.05)
    for i, (x, y, r) in enumerate(spots):
        boulder(V(o) + V(x, y, r * .28), r, node, seed=seed + i, mat=mat, flat=.78)


def bark_mat(name='jungle_bark', color='#8a5230', light='#e0a26a'):
    """Broad ridges of bark that run upwards, moss in some of them."""
    def look(g, b):
        ridges = g.noise(2.6, 4, .62, vec=g.stretched(3.2, 3.2, .4), offset=4)
        b = g.scale(b, g.add(.62, g.mul(ridges, .78)))
        return g.mix(g.mul(g.smooth(.60, .68, g.noise(1.4, 3, .6, offset=11)), .7), b, '#6fa832')
    return surface(name, color, rough=.88, edge=.7, edge_color=light, wear=0, scratch=.2, dirt=.15, tone=.26, shadow='#33180c', wheel=True, custom=look, ink=.06)


def moss_mat():
    return surface('moss', '#6fb82e', rough=.95, edge=.5, edge_color='#d0f06a', wear=0, scratch=0, dirt=0, tone=.32, shadow='#2a5a18', wheel=True, ink=.03)
