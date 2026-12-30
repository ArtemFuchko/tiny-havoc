"""What all halls of triumph share: the cloth over a new statue and its golden hem, the star lamps of a plinth, the band and the pennant that take the colour of the car, the golden drum."""
from hallkit import *

PICTURE, SHARP = 2048, True


def velvet(name, color, light, shadow='#8a8296'):
    return surface(name, color, rough=.75, edge=.8, edge_color=light, wear=0, scratch=0, dirt=.02, tone=.16, shadow=shadow, ink=.05, wheel=True)


def goldleaf():
    return gold('hall_gold', '#ffc238', edge=.8, edge_color='#fff2b8', wear=0, scratch=.12, dirt=.06, rough=.26, ink=.04)


def white(name='hall_white'):
    """Everything in this paint gets its colour in the game."""
    return surface(name, '#f4f1ee', rough=.45, edge=.6, edge_color='#ffffff', wear=0, scratch=0, dirt=0, tone=.10, shadow='#8a8296', ink=.05, wheel=True)


N = 72


def _ring(o, z, x, y, wave, shift=0.0, power=2.6):
    out = []
    for i in range(N):
        t = math.tau * i / N
        c, s = math.cos(t), math.sin(t)
        q = (abs(c) ** power + abs(s) ** power) ** (-1 / power) * (1 + wave * math.sin(i * math.tau / 8 + .7 * math.sin(t * 2)))
        out.append(o + V(shift + c * q * x, s * q * y, z + .05 * wave * 6 * math.sin(i * math.tau / 8 + 1.2)))
    return out


def cloth():
    """White velvet over a car, 6 by 3.9 m, 3.3 m high; stands on a plinth."""
    o = spot('hall_cloth')
    rows = [(-.10, 3.05, 2.02, .050, 0), (.35, 2.90, 1.88, .045, 0), (.95, 2.78, 1.74, .034, 0), (1.42, 2.62, 1.62, .020, 0), (1.62, 2.35, 1.48, .012, 0), (1.76, 1.95, 1.32, .010, -.10), (2.15, 1.45, 1.10, .008, -.25), (2.50, 1.10, .86, .006, -.32), (2.72, .72, .58, .004, -.34), (2.80, .30, .26, 0, -.34), (2.82, .001, .001, 0, -.34)]
    loft('cloth', [_ring(o, z, x, y, w, sh) for z, x, y, w, sh in rows], velvet('cloth_white', '#f2eef2', '#ffffff'), bevel=0, sharp=80, node='hall_cloth')


def trim():
    """The golden hem of the cloth and a star on each side."""
    o, k, gold_ = spot('hall_trim'), dict(node='hall_trim'), goldleaf()
    tube('hem', _ring(o, -.06, 3.07, 2.04, .050), .085, gold_, corner=0, sides=8, closed=True, **k)
    for s in (-1, 1):
        star_at(frame(o + V(0, s * 1.79, 1.0), (0, s, .12)), .50, gold_, 'hall_trim', detail=1.2)
    star_at(frame(o + V(2.85, 0, 1.0), (1, 0, .12)), .50, gold_, 'hall_trim', detail=1.2)


def star():
    """One lamp, its middle is the origin, it looks along +x."""
    star_at(frame(spot('hall_star', .5), (1, 0, 0)), STAR, white(), 'hall_star')


def band():
    """Around a plinth, and the carpet on top of it; white, the game paints them."""
    o = spot('hall_band')
    carpet = velvet('carpet_white', '#efe9ee', '#ffffff')
    rounded_box(o, LONG - .72, WIDE - .66, HIGH - .01, HIGH + .035, carpet, 'hall_band', r=.4, bevel=.012)
    rounded_box(o, LONG - 1.0, WIDE - .94, HIGH + .02, HIGH + .052, white('hall_white2'), 'hall_band', r=.34, bevel=.012)
    rounded_box(o, LONG - .02, WIDE - .02, *BAND, white(), 'hall_band', bevel=.03)


def pole():
    o, k, gold_ = spot('hall_pole'), dict(node='hall_pole'), goldleaf()
    wood_ = surface('pole_wood', '#8a4a26', rough=.6, edge=.8, edge_color='#ffc890', wear=0, tone=.2, scratch=.2, dirt=.1, wheel=True)
    cyl('pole', o + V(0, 0, -.02), o + V(0, 0, 3.55), .07, wood_, seg=10, **k)
    lathe('foot', [(0, .0001), (0, .24), (.10, .22), (.20, .10), (.20, .0001)], gold_, origin=o, axis=(0, 0, 1), seg=14, sharp=40, **k)
    ball('knob', o + V(0, 0, 3.62), .14, gold_, seg=(14, 9), **k)
    for z in (3.42, 2.62):
        ring('tie', o + V(0, 0, z), (0, 0, 1), .085, .03, gold_, seg=12, sides=6, **k)


def pennant():
    """A pointed flag, 1.5 long, along +y from its pole; white."""
    o = spot('hall_pennant')
    rows = []
    for i in range(9):
        t = i / 8
        half = .42 * (1 - t) + .015
        bend = .10 * math.sin(t * 5.0) * t
        rows.append([o + V(bend + d, .06 + 1.55 * t, 3.02 + h * half - .10 * t * t) for h, d in ((-1, .02), (1, .02), (1, -.02), (-1, -.02))])
    loft('pennant', rows, white(), bevel=.006, sharp=60, node='hall_pennant')


def drum():
    """The golden drum plays the parade of the golden animals again."""
    o = spot('hall_drum')
    k = dict(node='hall_drum')
    up = dict(origin=o, axis=(0, 0, 1), seg=40, sharp=40, **k)
    gold_, red = goldleaf(), velvet('drum_red', '#d2202f', '#ff8f80', '#5a0c1c')
    skin = surface('drum_skin', '#fff4dc', rough=.6, edge=.5, edge_color='#ffffff', wear=0, scratch=.1, dirt=.05, tone=.10, ink=.05)
    lathe('foot', [(0, .0001), (0, .86), (.14, .86), (.20, .70), (.20, .0001)], red, **up)
    lathe('body', [(.20, .84), (.55, .93), (.95, .93), (1.30, .84)], gold_, **up)
    for z in (.24, 1.24):
        lathe('hoop', [(z - .08, .86), (z - .08, .98), (z + .08, .98), (z + .08, .86)], red, **up)
    lathe('skin', [(1.26, .90), (1.34, .88), (1.37, .60), (1.38, .0001)], skin, **up)
    for i in range(16):
        a, b = math.tau * i / 16, math.tau * (i + 1) / 16
        lo, hi = (.32, 1.16) if i % 2 else (1.16, .32)
        tube('cord', [o + V(math.cos(a) * .97, math.sin(a) * .97, lo), o + V(math.cos((a + b) / 2) * 1.0, math.sin((a + b) / 2) * 1.0, .74), o + V(math.cos(b) * .97, math.sin(b) * .97, hi)], .035, skin, corner=0, sides=6, **k)
    wood_ = pastel('stick', '#8a4a26', '#ffc890')
    for s in (-1, 1):
        a, b = o + V(-.55, s * .18, 1.44), o + V(.62, s * -.34, 1.52)
        cyl('stick', a, b, .05, wood_, seg=10, **k)
        ball('tip', b, .11, skin, seg=(14, 10), **k)


def build():
    for make in (cloth, trim, star, band, pole, pennant, drum):
        make()
