"""The hat of the golden sloth: an explorer's felt hat with a leather band and two fresh leaves in it."""
from goldpaint import *
from junglekit import leaf_mat

HIGH, TILT = 2.31, -7


def hat(o, k):
    """An explorer's felt hat with a leather band, two fresh leaves stuck in it."""
    felt = plain('sloth_felt', '#d98a34', '#ffd894', rough=.85, shadow='#8a4a12')
    leather = plain('penguin_leather', '#7a3f1c', '#d08a50', rough=.7, scratch=.3, tone=.25, shadow='#2a1008')
    m = place(o + V(-.05, 0, HIGH), (0, TILT, 0))
    up = (m.to_3x3() @ V(0, 0, 1)).normalized()
    n = 40
    def loop(r, z, wave=0.0, pinch=0.0):
        out = []
        for i in range(n):
            a = math.tau * i / n
            q = r * (1 + pinch * math.cos(2 * a))
            out.append(m @ V(math.cos(a) * q * .94, math.sin(a) * q * 1.04, z + wave * (math.cos(2 * a) * -.6 - .4)))
        return out
    brim = [loop(.60, .02), loop(.80, -.01, .05), loop(.95, .02, .12), loop(1.0, .05, .13), loop(.99, .085, .13), loop(.93, .075, .11), loop(.80, .055, .05), loop(.62, .07)]
    loft('brim', brim, felt, caps=False, bevel=0, sharp=180, detail=1.2, **k)
    crown = [loop(.635, .03), loop(.63, .20), loop(.60, .34, 0, .02), loop(.55, .45, 0, .05), loop(.45, .525, 0, .10), loop(.30, .52, 0, .16), loop(.14, .46, 0, .2), loop(.01, .44)]
    loft('crown', crown, felt, caps=False, bevel=0, sharp=180, detail=1.2, **k)
    strap = [loop(.632, .06), loop(.665, .07), loop(.66, .185), loop(.625, .195)]
    loft('band', strap, leather, caps=False, bevel=0, sharp=40, **k)
    brass = plain('sloth_brass', '#ffc83a', '#fff0a8', rough=.25, metal=.5, shadow='#8a5208')
    box('buckle', (.04, .15, .15), m @ V(.64, -.02, .125), brass, rot=(0, TILT, 0), bevel=.03, **k)
    box('hole', (.04, .08, .08), m @ V(.652, -.02, .125), leather, rot=(0, TILT, 0), bevel=.015, **k)
    for way, long, color in (((.18, 1.0, .75), .56, '#3cc03a'), ((-.45, .75, .95), .46, '#5fd63c')):
        leaf(m @ V(.10, .60, .16), V(way), long, long * .52, color, 'sloth_head')


def leaf(p, way, long, wide, color, node, thick=.028):
    way = V(way).normalized()
    side = way.cross(V(1, .1, .2)).normalized()
    top = side.cross(way).normalized()
    rows = []
    for i in range(8):
        t = i / 7
        w = wide * .5 * max(.03, math.sin(math.pi * min(1, t * .94 + .06) ** .85))
        c = V(p) + way * long * t + top * long * (.16 * math.sin(t * 2.6))
        front = [c + side * w * s + top * (abs(s) * w * .28) for s in (-1, -.5, 0, .5, 1)]
        rows.append(front + [q - top * thick for q in reversed(front)])
    loft('hatleaf', rows, leaf_mat(color), bevel=0, sharp=40, node=node, detail=1.3)
    tube('hatrib', [(r[2] + top * .008) for r in rows[:-1]], .018, leaf_mat('#c8f06a', '#f4ffb0'), radii=[.022 - .0024 * i for i in range(7)], corner=0, sides=6, node=node)
