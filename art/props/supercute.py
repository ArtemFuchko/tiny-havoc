"""Cute, its super is ready: shiny hearts, sweets and a bow in every corner, all of them beat."""
from superkit import *

PICTURE = 1024
HEART_ = [(0, -.62), (.40, -.24), (.66, .12), (.62, .50), (.34, .64), (.10, .52), (0, .36), (-.10, .52), (-.34, .64), (-.62, .50), (-.66, .12), (-.40, -.24)]


def heart_(name, color, light, size=1.0):
    o, k = piece(name, True)
    soft('heart', [(y * size, z * size) for y, z in curve(HEART_, 4)], shiny('cu' + color, color, light, rough=.1, shadow='#a01860'), o, .42 * size, middle=(0, .08), **k)
    ball('shine', at(o, .30 * size, -.30 * size, .34 * size), .13 * size, surface('cu_shine', '#fff2f8', rough=.1, wear=0, scratch=0, dirt=0, tone=.02, shade=0, edge=0, ink=0), (.45, 1.35, .8), rot=(38, 0, 0), seg=(12, 8), **k)


def sweet():
    """A round sweet with a swirl on a stick."""
    o, k = piece('cu_sweet', True)
    swirl = lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.add(g.mul(g.math('ARCTAN2', g.sub(g.split(g.pos)[2], o.z), g.sub(g.split(g.pos)[1], o.y)), 3 / math.tau), g.mul(g.math('SQRT', g.add(g.pow(g.sub(g.split(g.pos)[2], o.z), 2), g.pow(g.sub(g.split(g.pos)[1], o.y), 2))), 1.1))), .5), b, '#ff5fa8')
    ball('sweet', o, .60, shiny('cu_swirl', '#fff4f8', '#ffffff', rough=.1, custom=swirl), (.62, 1, 1), seg=(28, 18), **k)
    ring('rim', o, FRONT, .56, .10, shiny('cu_rim', '#ff8fc4', '#ffe0ee'), seg=28, sides=9, **k)


def star_():
    o, k = piece('cu_star', True)
    soft('star', rounded(star(.60, .34), .16, 4), shiny('cu_star', '#ffd23a', '#fff8c0', rough=.12), o, .30, **k)


def corner():
    """A big bow with ribbons."""
    o, k = piece('cu_corner')
    pink, deep = shiny('cu_bow', '#ff3f94', '#ffc4de', rough=.2, shadow='#8f1450'), shiny('cu_bow2', '#d81c74', '#ff9cc8', rough=.25)
    c = at(o, .3, 1.15, 1.15)
    side, up = V(0, .7071, -.7071), V(0, .7071, .7071)
    flat = lambda pts, s: [((side * (y * s) + up * z).y + 1.15, (side * (y * s) + up * z).z + 1.15) for y, z in pts]
    for s in (-1, 1):
        soft('tail', flat(curve([(.05, -.1), (.50, -.62), (.86, -1.30), (.58, -1.24), (.42, -1.44), (.10, -.80), (-.08, -.2)], 4), s), deep, o, .22, .10, middle=(1.15, 1.15), **k)
        loop = curve([(.10, .02), (.56, .60), (1.30, .74), (1.58, .28), (1.50, -.34), (1.02, -.52), (.42, -.26)], 5)
        mid = side * (.92 * s) + up * .10 + V(0, 1.15, 1.15)
        soft('loop', flat(loop, s), pink, o, .44, .24, middle=(mid.y, mid.z), **k)
        fold = curve([(.34, .04), (.78, .30), (1.16, .26), (1.20, -.06), (.80, -.16)], 4)
        soft('fold', flat(fold, s), deep, o, .16, .58, middle=(mid.y, mid.z), **k)
    ball('knot', c + V(.34, 0, 0), .36, pink, (.85, 1, 1.05), seg=(20, 14), **k)


def build():
    heart_('cu_heart_a', '#ff4a9a', '#ffd0e6')
    heart_('cu_heart_b', '#ff2f5a', '#ffb8c8')
    heart_('cu_heart_c', '#ffb0d8', '#ffffff')
    sweet()
    star_()
    corner()
