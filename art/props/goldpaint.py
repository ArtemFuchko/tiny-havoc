"""Paints of the golden penguin: polished gold with painted reflections, the light face and belly on it, wool, glass."""
from festive import *


def smoothed(points, steps=4):
    """A round line through the points of a profile."""
    p = [points[0], *points, points[-1]]
    out = []
    for i in range(1, len(p) - 2):
        for k in range(steps):
            t = k / steps
            out.append(tuple(max(.0001 if j else -9, .5 * (2 * p[i][j] + (p[i + 1][j] - p[i - 1][j]) * t + (2 * p[i - 1][j] - 5 * p[i][j] + 4 * p[i + 1][j] - p[i + 2][j]) * t * t + (3 * p[i][j] - p[i - 1][j] - 3 * p[i + 1][j] + p[i + 2][j]) * t ** 3)) for j in (0, 1)))
    return out + [points[-1]]


def polished(g):
    """Gold like a cup: painted reflections, dark below, a sharp light above."""
    t = g.add(g.split(g.normal)[2], g.mul(g.sub(g.noise(2.0, 1.0), .5), .25))
    c = g.mix(g.smooth(-1.05, -.50, t), '#a05c08', '#d08a0e')
    c = g.mix(g.smooth(-.30, .05, t), c, '#e8a212')
    c = g.mix(g.smooth(.12, .45, t), c, '#ffc226')
    c = g.mix(g.smooth(.58, .78, t), c, '#ffe466')
    return g.mix(g.mul(g.smooth(.80, .86, t), g.inv(g.smooth(.93, .97, t))), c, '#fffbdc')


def far(g, a, b):
    return g.pow(g.add(g.pow(g.abs(a), 2.0), g.pow(g.abs(b), 2.0)), .5)


def gold(name='penguin_gold', o=None, pale=(), gleam=None):
    """`pale`: light places in front, ellipses (y, z, half width, half height) around the origin `o`, with a drawn line around them. `gleam`: a soft light seen from the side (x, z, half width, half height)."""
    def look(g, base):
        c = polished(g)
        if o is None:
            return c
        x, y, z = g.split(g.pos)
        x, y, z = g.add(x, -o.x), g.abs(g.add(y, -o.y)), g.add(z, -o.z)
        if gleam:
            gx, gz, rx, rz = gleam
            c = g.mix(g.mul(g.inv(g.smooth(.25, 1.0, far(g, g.mul(g.add(x, -gx), 1 / rx), g.mul(g.add(z, -gz), 1 / rz)))), .85), c, '#fff0a0')
        near = None
        for cy, cz, ry, rz in pale:
            d = far(g, g.mul(g.add(y, -cy), 1 / ry), g.mul(g.add(z, -cz), 1 / rz))
            near = d if near is None else g.min(near, d)
        if near is None:
            return c
        front = g.smooth(.0, .04, x)
        c = g.mix(g.mul(g.inv(g.smooth(1.035, 1.055, near)), front), c, '#7a4206')
        cream = g.mix(g.smooth(-.6, .5, g.split(g.normal)[2]), '#fbd98c', '#fff6d0')
        return g.mix(g.mul(g.inv(g.smooth(.985, 1.0, near)), front), c, cream)
    return surface(name, '#ffb814', rough=.18, metal=.35, edge=.4, edge_color='#fff6c0', wear=0, scratch=0, dirt=0, tone=.05, gradient=0, shadow='#b8620a', wheel=True, custom=look, ink=.05)


def plain(name, color, light, **kw):
    return surface(name, color, **{**dict(rough=.4, edge=.6, edge_color=light, wear=0, scratch=0, dirt=0, tone=.12, wheel=True, ink=.045), **kw})


def cloth():
    return plain('penguin_scarf', '#e0203a', '#ff8a90', rough=.85, shadow='#7a0a24')


def orange():
    return plain('penguin_beak', '#ff9216', '#ffd68a', rough=.28, shadow='#c04408')


def lens(at, dark='#1a6fd0', light='#9adcff'):
    """Blue glass, two white bars of light across it."""
    def look(g, base):
        x, y, z = g.split(g.pos)
        c = g.mix(g.smooth(-.20, .20, g.add(z, -at.z)), dark, light)
        t = g.add(g.add(y, -at.y), g.mul(g.add(z, -at.z), -.8))
        bar = lambda a, b: g.mul(g.smooth(a, a + .012, t), g.inv(g.smooth(b, b + .012, t)))
        return g.mix(g.max(bar(-.10, -.02), bar(.02, .05)), c, '#ffffff')
    return surface(f'penguin_glass{at.y > 0}{dark}', '#4ab0ff', rough=.08, edge=0, wear=0, scratch=0, dirt=0, tone=0, gradient=0, shade=.4, ink=0, wheel=True, custom=look)


def pressed():
    """Snow that was pushed aside, bluish in its folds."""
    return surface('pressed_snow', '#e9f0ff', rough=.9, edge=.35, edge_color='#ffffff', wear=0, scratch=0, dirt=0, tone=.08, shade=1.0, shadow='#5f7ee0', gradient=.35, wheel=True)
