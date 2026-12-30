"""Words for the halls of triumph: every world has a place under the open sky with eight plinths, all of the same size, so that cloths, stars and coloured bands fit each of them. +x looks at the player."""
from thingkit import *

LONG, WIDE, HIGH = 5.9, 3.8, .82  # of a plinth, a statue stands on it
BAND = (.585, .715)  # where the band in the colour of the car lies
STARS = [(i - 2) * .62 for i in range(5)]  # sideways on the short front, .31 m high
STAR = .27


def rounded_box(o, long, wide, z0, z1, mat, node, r=.45, bevel=.05, **kw):
    q = [V(sx * (long / 2 - r) + math.cos(a) * r, sy * (wide / 2 - r) + math.sin(a) * r, 0) for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in (math.radians(a0 + i * 15) for i in range(7))]
    return loft('slab', [[o + p + V(0, 0, z) for p in q] for z in (z0, z1)], mat, bevel=bevel, sharp=60, node=node, **kw)


def star_points(r, inner=.50):
    return [(math.sin(math.pi * i / 5) * r * (1 if i % 2 == 0 else inner), math.cos(math.pi * i / 5) * r * (1 if i % 2 == 0 else inner)) for i in range(10)]


def star_at(m, r, mat, node, thick=.08, **kw):
    """A thick star with a ridge on every arm; it looks along x of the matrix `m`."""
    flat = star_points(r)
    rows = [[m @ V(x * thick, a * q, b * q) for a, b in flat] for x, q in ((-.25, .98), (.45, 1.0), (.80, .90), (1.5, .12), (1.55, .01))]
    loft('star', rows, mat, caps=False, bevel=0, sharp=30, node=node, **kw)


def lamp_board(o, node, mat):
    """The dark board in the front, five lamps of the game hang on it."""
    r, half, high = .10, 1.62, .23
    q = [(sy * (half - r) + math.cos(a) * r, sz * (high - r) + math.sin(a) * r) for sy, sz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in (math.radians(a0 + i * 30) for i in range(4))]
    loft('board', [[o + V(LONG / 2 + x, y * k, .31 + z * k) for y, z in q] for x, k in ((-.12, 1), (-.02, 1), (.01, .985))], mat, bevel=0, sharp=30, node=node)
