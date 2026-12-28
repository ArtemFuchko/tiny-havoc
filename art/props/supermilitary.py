"""Military, its super is ready: leaves of the jungle hide the edges, the corners of a sight find their target, bombs hang ready."""
from superkit import *

PICTURE = 1024
GREENS = (('#6f8c2e', '#dcf08a'), ('#48661f', '#a8d060'), ('#93a83c', '#f0ffa8'))


def leaf(o, k, y, z, turn, size, color, lift, node_x=0.0):
    """One thick leaf with a rib, it hangs over the ones behind it."""
    hue, light = GREENS[color]
    shape = turn2(curve([(0, -.10), (.30, .22), (.36, .70), (.22, 1.10), (0, 1.52), (-.22, 1.10), (-.36, .70), (-.30, .22)], 3), turn, (y, z), size)
    mid = turn2([(0, .65)], turn, (y, z), size)[0]
    soft('leaf', shape, shiny('mi_leaf%d' % color, hue, light, rough=.4, shadow='#16280c'), o, .16, lift, middle=mid, **k)
    a, b = turn2([(0, 0), (0, 1.25)], turn, (y, z), size)
    tube('rib', [at(o, lift + .13, *a), at(o, lift + .17, *turn2([(0, .7)], turn, (y, z), size)[0]), at(o, lift + .10, *b)], .035 * size, shiny('mi_rib', '#e4f29a', ink=0), corner=0, sides=6, **k)


def leaves(name, plan):
    o, k = piece(name)
    for i, (y, turn, size, color) in enumerate(plan):
        leaf(o, k, y, -.30, turn, size, color, .10 + .13 * (i % 3) + .02 * i)


def bomb():
    """It hangs on its hook and looks into the picture."""
    o, k = piece('mi_bomb')
    green, red, cream = shiny('mi_green', '#7c9434', '#e4f4a0', rough=.35), shiny('mi_red', '#ee2f22', '#ffb8a0'), shiny('mi_cream', '#fff0d2')
    way = dict(origin=at(o, .25, 0, 0), axis=(0, 0, 1), sharp=40)
    lathe('body', [(-.5, .0001), (-.5, .16), (-.10, .24), (.30, .40), (.72, .40), (.92, .36)], green, seg=26, **way, **k)
    lathe('band', [(.52, .39), (.52, .435), (.68, .435), (.68, .39)], cream, seg=26, **way, **k)
    lathe('nose', [(.90, .37), (1.14, .29), (1.30, .16), (1.36, .0001)], red, seg=26, **way, **k)
    for i in range(4):
        a = math.tau * (i + .5) / 4
        u, w = V(math.cos(a), math.sin(a), 0), V(-math.sin(a), math.cos(a), 0)
        hull('fin', [at(o, .25, 0, z) + u * r + w * e for r, z in ((.14, .10), (.56, -.10), (.56, -.5), (.12, -.4)) for e in (-.045, .045)], red, bevel=.025, **k)


def sight():
    """The corner of a sight: thick dark steel with light in its groove."""
    o, k = piece('mi_corner')
    frame_ = dark('mi_steel', '#2f3626', edge=.95, edge_color='#c8dc8a', wheel=True, ink=.05)
    thick('angle', [(1.02, 1.02), (3.2, 1.02), (3.34, 1.20), (3.2, 1.46), (1.62, 1.46), (1.46, 1.62), (1.46, 3.2), (1.20, 3.34), (1.02, 3.2)], frame_, o, .30, .30, .06, **k)
    for a, b in (((1.24, 1.24), (3.06, 1.24)), ((1.24, 1.24), (1.24, 3.06))):
        glow_rod('light', at(o, .48, *a), at(o, .48, *b), .075, ['#c8ff50'] * 2, seg=10, node='mi_corner')
        glow_ball(at(o, .48, *b), .075, '#c8ff50', 'mi_corner', n=10, rows=5)
    glow_ball(at(o, .48, 1.24, 1.24), .11, '#f0ffb0', 'mi_corner', n=10, rows=6)
    for i, (y, z, turn, size, color) in enumerate(((-.2, 1.9, -70, 1.25, 1), (1.9, -.2, -20, 1.25, 1), (-.2, 1.0, -58, 1.45, 0), (1.0, -.2, -32, 1.45, 2), (-.1, -.1, -45, 1.75, 0), (-.2, 2.7, -84, 1.0, 2), (2.7, -.2, -6, 1.0, 0))):
        leaf(o, k, y, z, turn, size, color, -.16 + .06 * i)


def build():
    leaves('mi_leaves_a', ((-.80, 24, 1.0, 1), (.82, -26, .95, 1), (-.36, 8, 1.15, 0), (.42, -10, 1.05, 2), (.02, -2, .80, 1)))
    leaves('mi_leaves_b', ((-.62, 30, .95, 0), (.60, -18, 1.10, 1), (-.10, 10, .95, 2), (.28, -30, .80, 0)))
    bomb()
    sight()
