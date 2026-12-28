"""Drifter, its super is ready: tyres spin in the corners and smoke rolls along the edges."""
from superkit import *

PICTURE = 1024


def cloud(name, puffs):
    o, k = piece(name)
    white = surface('dr_smoke', '#f6fffd', rough=.9, edge=.5, edge_color='#ffffff', wear=0, scratch=0, dirt=0, tone=.06, shade=1.0, shadow='#2fa89c', wheel=True, ink=.05)
    for x, y, z, r in puffs:
        ball('puff', at(o, x, y, z), r, white, seg=(20, 12), **k)


def wheel_():
    """A thin tyre on a large rim, it turns around x."""
    o, k = piece('dr_wheel', True)
    gum, mint, gild = rubber('dr_gum', '#37333f', edge=.8), shiny('dr_mint', '#22dcc0', '#d8fff6', metal=.2), shiny('dr_gold', '#ffc22e', '#fff4b8', metal=.3)
    lathe('tyre', [(-.26, 1.05), (-.32, 1.18), (-.26, 1.34), (0, 1.38), (.24, 1.34), (.31, 1.20), (.27, 1.06), (.20, 1.02)], gum, origin=o, axis=FRONT, seg=36, sharp=60, **k)
    base = frame(o, FRONT)
    first = [base @ V(q, math.cos(a) * s, math.sin(a) * s) for q in (-.20, .20) for a in (-.07, .07) for s in (1.32, 1.45)]
    hull('lug', first, gum, bevel=.02, seg=1, copies=[base @ Matrix.Rotation(math.tau * i / 18, 4, 'X') @ base.inverted() for i in range(1, 18)], **k)
    lathe('lip', [(.18, 1.04), (.30, 1.05), (.33, .98), (.24, .90), (.02, .86)], gild, origin=o, axis=FRONT, seg=36, sharp=40, **k)
    lathe('dish', [(-.10, .0001), (-.06, .88), (.03, .88), (-.02, .0001)], black('dr_hole', '#12302f'), origin=o, axis=FRONT, seg=28, detail=.5, **k)
    blade = [base @ V(q, math.cos(a) * s, math.sin(a) * s) for q, s, a in ((.05, .16, -.55), (.05, .16, .55), (.05, .92, -.02), (.05, .92, .26), (.24, .16, -.50), (.24, .16, .50), (.16, .92, .0), (.16, .92, .22))]
    hull('spoke', blade, mint, bevel=.03, seg=2, copies=[base @ Matrix.Rotation(math.tau * i / 7, 4, 'X') @ base.inverted() for i in range(1, 7)], detail=1.2, **k)
    lathe('hub', [(.16, .27), (.32, .25), (.38, .16), (.40, .0001)], gild, origin=o, axis=FRONT, seg=18, sharp=40, **k)


def build():
    cloud('dr_puff_a', ((0, 0, .10, .72), (.12, -.74, .0, .52), (.16, .72, -.02, .56), (.24, -.32, .52, .46), (.20, .40, .48, .50), (.34, .02, .24, .44)))
    cloud('dr_puff_b', ((0, 0, .06, .58), (.14, -.50, .16, .40), (.10, .54, -.02, .44), (.26, .16, .44, .36)))
    cloud('dr_puff_c', ((0, 0, 0, .34), (.10, .28, .10, .22), (.08, -.24, .14, .20)))
    wheel_()
