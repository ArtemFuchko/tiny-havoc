"""School words for the props: covers, pages, squared paper."""
from props import *


def pages(name='pages', lines=26.0):
    """Side of a thick block of paper: thin uneven lines."""
    def paint_(g, base):
        z = g.split(g.pos)[2]
        sheet_ = g.math('FRACT', g.add(g.mul(z, lines), g.mul(g.noise(1.2, 2, offset=7), .8)))
        return g.mix(g.mul(g.smooth(.72, .95, sheet_), .55), base, '#a8855a')
    return surface(name, '#f0e2c0', rough=.9, edge=.4, edge_color='#ffffff', wear=0, scratch=0, dirt=.2, dirt_color='#b08a5a', tone=.14, shadow='#6a4a50', custom=paint_, wheel=True)


def cover(name, color, o, half, line='#f4cf6a', **kw):
    """Hard cover with a frame line; `o` is the middle of the book, `half` its half length and half width."""
    def paint_(g, base):
        x, y, z = g.split(g.pos)
        dx = g.sub(half[0], g.abs(g.sub(x, o.x)))
        dy = g.sub(half[1], g.abs(g.sub(y, o.y)))
        d = g.min(dx, dy)
        up = g.math('GREATER_THAN', g.abs(g.split(g.normal)[2]), .7)
        band = g.max(g.mul(g.smooth(.15, .16, d), g.inv(g.smooth(.19, .20, d))), g.mul(g.smooth(.235, .24, d), g.inv(g.smooth(.255, .26, d))))
        cloth = g.mul(g.sub(g.noise(60, 1, vec=g.stretched(1, .25, 1), offset=5), .5), .5)
        return g.mix(g.mul(band, up), g.scale(base, g.add(1.0, cloth)), line)
    return surface(name, color, **{**dict(rough=.55, edge=.7, edge_color='#ffe6c0', wear=.3, wear_color='#d8c09a', wear_metal=0, tone=.16, scratch=.35, dirt=.2, custom=paint_, wheel=True), **kw})


def squared(name, o, step=.16, ink='#6fa8e0', margin=None):
    """Squared paper of a maths notebook."""
    def paint_(g, base):
        x, y, z = g.split(g.pos)
        line = lambda v, at: g.smooth(.42, .47, g.abs(g.sub(g.math('FRACT', g.math('DIVIDE', g.sub(v, at), step)), .5)))
        out = g.mix(g.mul(g.max(line(x, o.x), line(y, o.y)), .6), base, ink)
        if margin is not None:
            out = g.mix(g.inv(g.smooth(.012, .022, g.abs(g.sub(y, o.y + margin)))), out, '#e0443a')
        return out
    return surface(name, '#fbf8ee', rough=.85, edge=.3, edge_color='#ffffff', wear=0, scratch=0, dirt=.06, tone=.05, shade=.8, shadow='#8a90c0', custom=paint_, wheel=True)


def lacquer(name, color, **kw):
    """Painted wood and shiny plastic."""
    return surface(name, color, **{**dict(rough=.32, edge=.75, edge_color='#ffffff', wear=.1, wear_metal=0, tone=.14, scratch=.25, dirt=.12, wheel=True), **kw})
