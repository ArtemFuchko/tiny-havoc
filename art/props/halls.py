"""The plinths of the three halls and the blocks under those that stand higher: ice and snow, pressed scrap, temple stones with moss; and the coils of the giant snake. A block is a metre high, the game stretches it."""
from hallkit import *
from ironkit import *
from junglekit import hibiscus, moss_mat, rosette
from snowkit import cap, icicles, pillow

PICTURE, SHARP = 2560, True


def stack(o, node, mats, rows=2, wide=1.75, bevel=.05):
    """Large blocks around a dark core, in rows like bricks."""
    for side, long, off in ((0, WIDE, LONG / 2), (2, WIDE, LONG / 2), (1, LONG - 1.26, WIDE / 2), (3, LONG - 1.26, WIDE / 2)):
        m = place(o, (0, 0, side * 90))
        for row in range(rows):
            count = max(2, round(long / wide)) + row % 2
            for i in range(count):
                w = long / count
                box('block', (.62, w - .035, .985 / rows), m @ V(off - .31, -long / 2 + (i + .5) * w, (row + .5) / rows), mats[(i * 2 + row + side) % len(mats)], rot=(0, 0, side % 2 * 90), bevel=bevel, seg=2, node=node)
    box('core', (LONG - 1.2, WIDE - 1.2, .97), o + V(0, 0, .49), mats[1], bevel=.02, node=node)


# ---------- winter ----------
def ice(name, color, deep, light='#9ed4ff'):
    """Calm ice: clouds and a few long cracks, so that the statue stays the thing to look at."""
    def look(g, base):
        base = g.mix(g.mul(g.smooth(.50, .78, g.noise(.7, 3, .55, offset=3)), .7), base, light)
        base = g.mix(g.mul(g.inv(g.smooth(.22, .45, g.noise(.7, 3, .55, offset=3))), .6), base, deep)
        return g.mix(g.mul(g.inv(g.smooth(.008, .022, g.voronoi(.48, feature='DISTANCE_TO_EDGE'))), .45), base, '#e4f6ff')
    return surface(name, color, rough=.16, edge=1.0, edge_color='#e8f8ff', wear=0, scratch=.1, dirt=0, tone=.14, shade=.35, shadow='#1c3f96', custom=look, wheel=True)


def ice_plinth():
    n = 'hw_plinth'
    o = spot(n)
    deep = ice('hall_ice', '#3a7ad6', '#1c4aa8', '#6fb4f4')
    rounded_box(o, LONG - .10, WIDE - .10, 0, .60, deep, n, bevel=.07)
    rounded_box(o, LONG - .16, WIDE - .16, .58, .72, dark('hall_groove', '#1c2c5c'), n, bevel=.01)
    rounded_box(o, LONG, WIDE, .70, HIGH - .03, ice('hall_ice_top', '#5fa8ec', '#3a7ed8'), n, bevel=.05)
    lamp_board(o, n, dark('hall_socket', '#142048'))
    # Snow on its edges, and icicles where the front looks at the player
    for a, b, w in (((-2.75, -1.78), (2.70, -1.78), .34), ((-2.75, 1.78), (2.70, 1.78), .34), ((-2.80, -1.5), (-2.80, 1.5), .34)):
        pillow(o, (*a, HIGH - .02), (*b, HIGH - .02), w, n, h=.12, seed=int(a[1] * 9 + 40))
    for s in (-1, 1):
        for i, (x, r) in enumerate(((-2.6, .40), (-1.5, .32), (.3, .36), (1.7, .30))):
            cap('drift', o + V(x, s * (WIDE / 2 - .02), -.04), r, r * .55, n, seg=14, seed=i + s)
    icicles('icicle', [(o + V(LONG / 2 - .04, y, .70), l) for y, l in ((-1.72, .26), (1.70, .30), (-1.06, .13), (.98, .12))], n, r=.05)


def ice_riser():
    """Large blocks of dark ice, sawn out of a lake."""
    n = 'hw_riser'
    o = spot(n)
    stack(o, n, [ice(f'riser_ice{i}', c, d, e) for i, (c, d, e) in enumerate((('#2c58b4', '#17357c', '#4a80dc'), ('#24489c', '#142c6c', '#3f70c8'), ('#3566c4', '#1a3c8c', '#5a92e8')))])


# ---------- yard ----------
def scrap_plinth():
    n = 'hy_plinth'
    o = spot(n)
    iron_ = iron('hall_iron', '#6a6676', .35, 23)
    rounded_box(o, LONG - .10, WIDE - .10, 0, .60, iron_, n, bevel=.05)
    rounded_box(o, LONG - .16, WIDE - .16, .58, .72, dark('hall_groove2', '#221f2a'), n, bevel=.01)
    rounded_box(o, LONG, WIDE, .70, HIGH, hazard('hall_hazard', wide=.62), n, bevel=.04)
    rounded_box(o, LONG - .5, WIDE - .5, HIGH - .02, HIGH + .012, iron('hall_plate', '#4c4a58', .12, 41, wear=.0, scratch=.35, edge=.1), n, bevel=.008)
    lamp_board(o, n, dark('hall_socket2', '#1a1720'))
    # What the press has squeezed into its sides
    for s in (-1, 1):
        y = s * (WIDE / 2 - .05)
        for x, r in ((-2.0, .27), (.55, .25)):
            lathe('wheel', [(-.02, .0001), (-.02, r), (.05, r), (.07, r * .72), (.04, r * .5), (.09, r * .3), (.09, .0001)], black() if x < 0 else grey_(), origin=o + V(x, y, .30), axis=(0, s, 0), seg=18, sharp=35, node=n)
        for i, (x, w, c) in enumerate(((-1.05, .85, '#c8402a'), (1.55, .95, '#2f8f94'))):
            box('sheet', (w, .07, .40), o + V(x, y, .31), iron(f'pressed{c}', c, .4, 7 + i), rot=(0, 4 * (-1) ** i, 0), bevel=.02, node=n)
        bolts('bolt', [(o + V(x, s * (WIDE / 2 - .045), z), (0, s, 0)) for x in (-2.72, 2.60) for z in (.12, .48)], .055, bolt_mat(), detail=1.3, node=n)


def steel_riser():
    """A metre of a container: wavy sheet between two beams."""
    n = 'hy_riser'
    o = spot(n)
    sheet_, beam_ = iron('riser_sheet', '#2f6f86', .28, 13, edge_color='#b0e4f0'), iron('riser_beam', '#4a4854', .3, 31)
    for side, long, off in ((0, WIDE - .3, LONG / 2), (2, WIDE - .3, LONG / 2), (1, LONG - .3, WIDE / 2), (3, LONG - .3, WIDE / 2)):
        m = place(o, (0, 0, side * 90))
        count = round(long / .62)
        pts = []
        for i in range(count):
            y0 = -long / 2 + .16 + (long - .32) * i / count
            w = (long - .32) / count
            pts += [(y0, -.13), (y0 + w * .22, -.02), (y0 + w * .55, -.02), (y0 + w * .77, -.13)]
        pts.append((long / 2 - .16, -.13))
        loft('wave', [[m @ V(off + d, y, z) for y, d in pts] + [m @ V(off - .30, y, z) for y in (long / 2 - .16, -long / 2 + .16)] for z in (.10, .90)], sheet_, bevel=0, sharp=30, node=n)
        for z in (.07, .93):
            box('beam', (.20, long, .14), m @ V(off - .10, 0, z), beam_, rot=(0, 0, side % 2 * 90), bevel=.03, node=n)
    for x in (-1, 1):
        for y in (-1, 1):
            box('corner', (.26, .26, .99), o + V(x * (LONG / 2 - .12), y * (WIDE / 2 - .12), .495), beam_, bevel=.035, node=n)
    box('core', (LONG - .7, WIDE - .7, .97), o + V(0, 0, .49), beam_, bevel=.02, node=n)


# ---------- jungle ----------
def temple(name, color, light='#fff0dc', **kw):
    return surface(name, color, rough=.9, edge=.95, edge_color=light, wear=0, scratch=.35, dirt=.2, tone=.26, shadow='#3a3246', wheel=True, ink=.06, **kw)


def stone_plinth():
    n = 'hj_plinth'
    o = spot(n)
    mossy = lambda g, b: g.mix(g.mul(g.smooth(.56, .64, g.noise(.9, 5, .62, offset=5)), .8), b, '#6fae34')
    rounded_box(o, LONG - .10, WIDE - .10, 0, .60, temple('hall_stone', '#8f8494', custom=mossy), n, r=.30, bevel=.06)
    rounded_box(o, LONG - .16, WIDE - .16, .58, .72, dark('hall_groove3', '#2a2432'), n, bevel=.01)
    rounded_box(o, LONG, WIDE, .70, HIGH, temple('hall_slab', '#a89cac', custom=mossy), n, r=.30, bevel=.05)
    lamp_board(o, n, dark('hall_socket3', '#1e1826'))
    for s in (-1, 1):
        # A frieze: a wave and a sun, as on old temples
        for i in range(7):
            x = -2.3 + i * .66
            ring('wave', o + V(x, s * (WIDE / 2 - .06), .22 + .12 * (i % 2)), (0, s, 0), .20, .045, temple('hall_frieze', '#c4b8c0'), seg=14, sides=6, arc=(0, 200) if (i + (s > 0)) % 2 else (180, 380), node=n)
        ball('moss', o + V(-2.75, s * 1.72, HIGH), .34, moss_mat(), (1.2, .9, .3), seg=(14, 7), node=n)
        rosette(o + V(-2.70, s * 1.80, HIGH + .02), .42, n, 6, seed=s + 3)
    rosette(o + V(2.55, 2.02, 0), .50, n, 7, seed=8)
    hibiscus(frame(o + V(2.70, 2.02, .42), (1, .5, .5)), .26, n)


def stone_riser():
    n = 'hj_riser'
    o = spot(n)
    mossy = lambda g, b: g.mix(g.mul(g.smooth(.58, .66, g.noise(1.0, 5, .62, offset=8)), .85), b, '#5c9a2c')
    mats = [temple(f'riser_stone{i}', c, '#d8cce0', custom=mossy) for i, c in enumerate(('#5c5470', '#514a64', '#6a607e'))]
    stack(o, n, mats, wide=1.5, bevel=.07)


def coils():
    """The snake has rolled herself up, 7 across and 3 high; her head of the race lies on top, looking along +x."""
    n = 'hj_coils'
    o = spot(n)
    skin_ = surface('coil_skin', '#5cb82a', rough=.45, edge=.55, edge_color='#d8ff8a', wear=0, scratch=0, dirt=0, tone=.2, shadow='#1c5a14', wheel=True, ink=.045,
                    custom=lambda g, b: g.mix(g.inv(g.smooth(.25, .28, g.voronoi(.62))), g.mix(g.inv(g.smooth(.31, .34, g.voronoi(.62))), b, '#eaffa4'), '#ff4f86'))
    pts, rad = [], []
    for i in range(64):
        t = i / 63
        a = -1.2 + t * math.tau * 2.75
        r = 2.75 - 1.35 * t
        pts.append(o + V(math.cos(a) * r, math.sin(a) * r, .62 + 1.85 * t))
        rad.append(.16 + .62 * min(1, t * 5) - .10 * t)
    tube('body', pts, .7, skin_, corner=0, sides=16, radii=rad, node=n, detail=.8)
    ends = pts[-1]
    tube('neck', [ends, ends + V(.55, .25, .25), o + V(.75, .05, 2.95), o + V(1.35, 0, 3.05)], .6, skin_, corner=.3, sides=16, radii=None, node=n, detail=.8)
    for i in range(6):
        a = math.tau * i / 6 + .3
        rosette(o + V(math.cos(a) * 3.35, math.sin(a) * 3.35, 0), .75, n, 7, seed=i, turn=a)


def build():
    for make in (ice_plinth, ice_riser, scrap_plinth, steel_riser, stone_plinth, stone_riser, coils):
        make()
