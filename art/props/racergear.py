"""What all golden racers wear: old goggles pushed up on the forehead, and how their pieces come to their places."""
from goldpaint import *

TOGETHER = [False]  # the icons and pictures build an animal in one piece


def seat(places, name, height=1.0):
    """Origin of a piece: a place of its own, or on the body."""
    if not TOGETHER[0]:
        return spot(name, height, turns=True)
    pivot(name, V(places.get(name, (0, 0, 0))))
    return V(places.get(name, (0, 0, 0)))


def goggles(o, wide, low, rise, front, aside, high, node, glass=lens, flat=lambda a: 1.0):
    """The strap follows the head, whose radius at a height is `wide(z)`, and has a buckle behind. It lies `low` above the ears and climbs by `rise` to the front;
    the glasses sit `front` ahead, `aside` from the middle, `high`. `flat(a)` makes a head wider than deep."""
    k = dict(node=node)
    leather = plain('penguin_leather', '#7a3f1c', '#d08a50', rough=.7, scratch=.3, tone=.25, shadow='#2a1008')
    steel_ = plain('penguin_steel', '#a9b2c4', '#ffffff', rough=.22, metal=.6, chrome=.7, shadow='#3a3a50')
    def strap(a, h, out):
        z = low
        for _ in range(8):
            z = low + rise * wide(z) * flat(a) * math.cos(a)
        r = wide(z + h) * flat(a) + out
        return o + V(math.cos(a) * r, math.sin(a) * r, z + h)
    rows = [[strap(a, h, out) for h, out in ((-.10, .0), (-.10, .035), (-.06, .055), (.06, .055), (.10, .035), (.10, .0))] for a in (math.tau * i / 36 for i in range(36))]
    loft('strap', rows + [rows[0]], leather, caps=False, sharp=70, **k)
    back, up = strap(math.pi, 0, .07), (strap(math.pi, .08, 0) - strap(math.pi, -.08, 0)).normalized()
    for s in (-1, 1):
        cyl('buckle', back + V(0, s * .13, 0) - up * .14, back + V(0, s * .13, 0) + up * .14, .028, steel_, seg=8, bevel=.008, **k)
        cyl('buckle', back + up * s * .13 - V(0, .15, 0), back + up * s * .13 + V(0, .15, 0), .028, steel_, seg=8, bevel=.008, **k)
    cyl('pin', back - V(.02, .12, 0), back + V(-.02, .06, 0), .022, steel_, seg=8, bevel=.006, **k)
    for s in (-1, 1):
        at, way = o + V(front, s * aside, high), V(1, s * .30, .62).normalized()
        h = dict(origin=at - way * .10, axis=way, seg=24, sharp=40, **k)
        lathe('pad', [(-.10, .0001), (-.08, .22), (.03, .262), (.07, .25), (.07, .0001)], leather, **h)
        lathe('rim', [(.06, .235), (.10, .252), (.19, .245), (.215, .222), (.205, .190), (.16, .182), (.15, .0001)], steel_, **h)
        lathe('glass', [(.165, .186), (.185, .13), (.195, .0001)], glass(at), detail=1.6, **h)
        side = strap(s * 1.02, 0, .06)
        box('slide', (.07, .11, .22), side, steel_, rot=(0, -14, math.degrees(s * 1.02)), bevel=.02, **k)
    beam('bridge', o + V(front + .20, -.09, high - .025), o + V(front + .20, .09, high - .025), .07, .08, leather, bevel=.02, **k)
