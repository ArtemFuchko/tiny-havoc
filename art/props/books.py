"""Closed books that make the cliffs of the desk, an open textbook and a spiral notebook. They lie flat, the long side along x."""
from paper import *

L, W, T = 4.4, 3.3, .62  # length, width and thickness of a closed book


def book(name, color, line='#f4cf6a', t=T):
    o = spot(name)
    skin = cover(name + '_skin', color, o, (L / 2, W / 2), line)
    k = dict(node=name)
    for z in (.05, t - .05):
        box('board', (L, W, .10), o + V(0, 0, z), skin, bevel=.03, seg=2, **k)
    box('pages', (L - .18, W - .24, t - .18), o + V(0, .03, t / 2), pages(), bevel=.015, **k)
    ring_ = lambda x: [o + V(x, -W / 2 + .03 - math.sin(a) * .13, t / 2 - math.cos(a) * (t / 2)) for a in (math.pi * i / 8 for i in range(9))]
    loft('spine', [ring_(-L / 2) + [o + V(-L / 2, -W / 2 + .1, t - .02), o + V(-L / 2, -W / 2 + .1, .02)], ring_(L / 2) + [o + V(L / 2, -W / 2 + .1, t - .02), o + V(L / 2, -W / 2 + .1, .02)]], skin, bevel=.012, **k)
    trim_ = surface(name + '_trim', line, rough=.45, edge=.7, edge_color='#ffffff', wear=.2, wear_metal=0, tone=.18, scratch=.2, dirt=.2, wheel=True)
    for x in (-1.5, -1.2, 1.2, 1.5):
        beam('rib', o + V(x, -W / 2 - .115, .10), o + V(x, -W / 2 - .115, t - .10), .12, .03, trim_, up=(0, 1, 0), bevel=.012, **k)
    for sx in (-1, 1):
        for z in (0, t):
            c = o + V(sx * (L / 2 + .012), W / 2 + .012, z + (.012 if z else -.012))
            deck('corner', [(c.x, c.y), (c.x - sx * .46, c.y), (c.x, c.y - .46)][::sx], z + o.z - .012 if not z else o.z + t - .10, z + o.z + .11 if not z else o.z + t + .014, trim_, bevel=.01, **k)


def textbook():
    """Open in the middle, the pages bend up from the fold. The fold runs along x."""
    o = spot('textbook')
    k = dict(node='textbook')
    skin = cover('text_skin', '#2f8f5b', o, (2.3, 3.2))
    box('board', (4.6, 6.4, .10), o + V(0, 0, .05), skin, bevel=.03, **k)

    def print_(g, base):
        x, y, z = g.split(g.pos)
        u, v = g.sub(y, o.y), g.sub(x, o.x)
        row = g.mul(v, 4.2)
        text = g.mul(g.smooth(.30, .36, g.math('FRACT', row)), g.inv(g.smooth(.60, .66, g.math('FRACT', row))))
        words = g.smooth(.40, .46, g.noise(1.0, 0, vec=g.vec(g.mul(u, 4.5), g.mul(g.math('FLOOR', row), 7.7), 0.0), offset=2))
        inside = g.mul(g.mul(g.smooth(.45, .47, g.abs(u)), g.inv(g.smooth(2.62, 2.64, g.abs(u)))), g.inv(g.smooth(1.80, 1.82, g.abs(v))))
        out = g.mix(g.mul(g.mul(text, words), g.mul(inside, .8)), base, '#4a4a66')
        pic = lambda u0, u1, v0, v1: g.mul(g.mul(g.math('GREATER_THAN', u, u0), g.math('LESS_THAN', u, u1)), g.mul(g.math('GREATER_THAN', v, v0), g.math('LESS_THAN', v, v1)))
        out = g.mix(pic(.6, 2.5, .1, 1.7), out, g.mix(g.smooth(.45, .5, g.noise(1.6, 2, offset=9)), '#7fc4ee', '#58b368'))
        return g.mix(pic(-2.4, -1.5, -1.6, -.6), out, g.mix(g.smooth(.48, .5, g.noise(2.4, 1, offset=4)), '#f0a63a', '#e2574a'))
    sheet_ = surface('print', '#fbf6e8', rough=.85, edge=.3, edge_color='#ffffff', wear=0, scratch=0, dirt=.05, tone=.05, shade=.9, shadow='#8a7aa0', custom=print_, wheel=True)
    side = pages()
    line = [(0, .16), (.10, .40), (.35, .62), (.9, .74), (1.7, .70), (2.5, .54), (3.05, .40)]
    for s in (-1, 1):
        rings = [[o + V(x, s * y, z) for y, z in line] + [o + V(x, s * 3.08, .11), o + V(x, 0, .11)] for x in (-2.18, 2.18)]
        loft('block', rings, side, bevel=.012, **k)
        rings = [[o + V(x, s * y, z + .012) for y, z in line] for x in (-2.19, -.7, .7, 2.19)]
        loft('page', rings, sheet_, caps=False, closed=False, **k)
    red = surface('ribbon', '#d8302a', rough=.6, edge=.5, wear=0, tone=.1)
    loft('ribbon', [[o + V(x, y - .07, z), o + V(x, y + .07, z), o + V(x, y + .07, z - .02), o + V(x, y - .07, z - .02)] for x, y, z in ((2.1, .3, .66), (2.4, .32, .58), (2.75, .36, .2), (3.1, .42, .03))], red, sub=1, **k)


def notebook():
    """Squared, with a wire spiral along the far long side and ink doodles."""
    o = spot('notebook')
    k = dict(node='notebook')
    skin = lacquer('note_skin', '#3f6fd8')
    box('board', (4.6, 3.3, .06), o + V(0, 0, .03), skin, bevel=.02, **k)
    paper = squared('squares', o, margin=-1.2)
    box('sheets', (4.5, 3.14, .14), o + V(0, -.03, .13), pages(), bevel=.01, **k)
    deck('page', [(o.x - 2.25, o.y - 1.6), (o.x + 2.25, o.y - 1.6), (o.x + 2.25, o.y + 1.54), (o.x - 2.25, o.y + 1.54)], .195, .21, paper, bevel=.004, **k)
    wire = steel('wire', '#c9ccd8', rust=0, wear=0)
    for i in range(15):
        ring('coil', o + V(-2.1 + i * .3, 1.55, .15), (1, 0, .12), .15, .025, wire, seg=14, sides=6, **k)
    ink = surface('ink', '#2b3fa8', rough=.5, edge=0, wear=0, scratch=0, tone=.1, dirt=0, shade=0, wheel=True)
    draw = lambda pts, r=.022: tube('line', [o + V(x, y, .213) for x, y in pts], r, ink, corner=.06, sides=5, **k)
    star = [(1.3 + math.sin(math.pi * 4 * i / 5) * .34, .5 + math.cos(math.pi * 4 * i / 5) * .34) for i in range(6)]
    draw(star)
    draw([(-1.6 + i * .16, .55 + .22 * math.sin(i * 1.6)) for i in range(13)])
    draw([(-1.5, -.5), (-1.5, -1.0), (-.9, -1.0), (-.9, -.5), (-1.2, -.2), (-1.5, -.5)])
    for a, b in (((-.4, -.7), (.0, -.7)), ((-.2, -.9), (-.2, -.5)), ((.3, -.62), (.7, -.62)), ((.3, -.78), (.7, -.78))):
        draw([a, b])


def build():
    book('book_red', '#c8322c')
    book('book_blue', '#2a63c9', '#ffffff')
    book('book_green', '#2c8a58')
    book('book_orange', '#ee8a1f', '#fff2c8', t=.5)
    book('book_violet', '#7a45c0', '#ffd45e', t=.74)
    textbook()
    notebook()
