"""Everything that flies out of the cars. +x is where it flies to, its origin is its middle: spike, tyre, heart, cannon ball, rocket, mine, harpoon and its rope, bomb of the air strike, bolt of plasma."""
from festive import glow_ball
from garagekit import *
from ironkit import *

PICTURE, SHARP = 2048, True
HEART = [(0, -1.35), (.45, -.95), (.85, -.55), (1.18, -.15), (1.36, .22), (1.36, .60), (1.22, .92), (.96, 1.12), (.66, 1.18), (.40, 1.08), (.18, .92), (0, .62), (-.18, .92), (-.40, 1.08), (-.66, 1.18), (-.96, 1.12), (-1.22, .92), (-1.36, .60), (-1.36, .22), (-1.18, -.15), (-.85, -.55), (-.45, -.95)]
AHEAD = dict(axis=(1, 0, 0), sharp=40)


def plain(name, color, light='#ffffff', **kw):
    return surface(name, color, **{**dict(rough=.32, edge=.9, edge_color=light, wear=.14, wear_color='#b9b2ba', tone=.14, scratch=.35, dirt=.08, wheel=True, ink=.055), **kw})


def bare():
    return surface('shot_steel', '#d3d4e2', rough=.26, metal=.55, edge=.95, edge_color='#ffffff', wear=.1, tone=.2, scratch=.5, dirt=.08, wheel=True, ink=.055)


def brass():
    return plain('shot_brass', '#eda834', '#fff0a8', metal=.45, rough=.28)


def spike_():
    """A long steel spike with a collar and three red feathers of tin."""
    o, k = spot('shot_spike'), dict(node='shot_spike')
    lathe('tip', [(-.10, .20), (.02, .235), (.10, .22), (1.12, .0001)], bare(), origin=o, seg=6, detail=1.2, **AHEAD, **k)
    lathe('shaft', [(-.95, .0001), (-.95, .10), (-.10, .12)], plain('shot_shaft', '#3c3846', '#a39cb8'), origin=o, seg=12, **AHEAD, **k)
    for x in (-.16, -.40):
        ring('collar', o + V(x, 0, 0), (1, 0, 0), .15, .06, brass(), seg=16, sides=8, **k)
    red = plain('shot_red', '#e22c22', '#ffb8a0')
    fin = [o + V(x, y, z) for x, z in ((-.46, .09), (-.66, .40), (-1.06, .46), (-.92, .09)) for y in (-.03, .03)]
    hull('feather', fin, red, bevel=.015, seg=1, copies=[Matrix.Translation(o) @ Matrix.Rotation(math.tau * i / 3, 4, 'X') @ Matrix.Translation(-o) for i in (1, 2)], **k)


def tyre_():
    """It rolls: the axle lies across. Glowing coals look out between the lugs."""
    o = spot('shot_tyre')
    tread_tyre(o - V(0, .29, 0), 'shot_tyre', r=.86, h=.58, rim='#ff7a1a', axis=(0, 1, 0), n=13)
    for side in (-1, 1):
        for i in range(9):
            a = math.tau * (i + .5) / 9
            glow_ball(o + V(math.cos(a) * .66, side * .275, math.sin(a) * .66), .055, '#ffd23a', 'shot_tyre', rim='#ff6a10', n=7, rows=4)


def heart_():
    o, k = spot('shot_heart'), dict(node='shot_heart')
    pink = plain('shot_heart', '#ff3f94', '#ffd0e6', rough=.12, wear=0, scratch=.06, dirt=0, tone=.2)
    white = plain('shot_wing', '#fff4fa', '#ffffff', wear=0, scratch=.05, dirt=0, shadow='#e8a0c8')
    puff = [(1 - (1 - math.cos(a)) * .92, math.sin(a)) for a in (math.radians(d) for d in (0, 14, 28, 42, 56, 70, 80, 87))]
    size = .74
    rings = [[o + V(h * .42 * side, y * q * size, z * q * size + .05) for y, z in HEART] for q, h, side in [(q, h, -1) for q, h in reversed(puff)] + [(q, h, 1) for q, h in puff[1:]]]
    loft('heart', rings, pink, sharp=80, detail=1.1, **k)
    for x in (-1, 1):
        ball('shine', o + V(x * .36, -.42, .50), .12, surface('shot_shine', '#ffeaf4', rough=.1, wear=0, scratch=0, dirt=0, tone=.02, shade=0), (.5, 1.4, .8), rot=(-28, 0, 0), seg=(12, 8), **k)
    # Little wings carry it
    for s in (-1, 1):
        for i, (reach, high) in enumerate(((1.62, .82), (1.52, .42), (1.32, .10))):
            pts = [o + V(x - .12 - i * .10, s * y, z) for x in (-.05, .05) for y, z in ((.72, .34 - i * .16), (.80, .10 - i * .14), (reach - .16, high + .10), (reach, high - .06))]
            hull('feather', pts, white, bevel=.05, seg=3, **k)


def ball_():
    o, k = spot('shot_ball'), dict(node='shot_ball')
    metal = iron('shot_iron', '#4a4654', .22, 6, edge_color='#b4b0c6')
    ball('ball', o, .66, metal, seg=(34, 22), detail=1.2, **k)
    band = plain('shot_band', '#8f5a26', '#ffcf8a', metal=.5)
    for axis in ((0, 1, 0), (0, 0, 1)):
        ring('band', o, axis, .655, .055, band, seg=34, sides=8, flat=1.9, **k)
    ways = [V(math.cos(a), 0, math.sin(a)) for a in (math.tau * i / 8 for i in range(8))] + [V(math.cos(a), math.sin(a), 0) for a in (math.tau * (i + .5) / 8 for i in range(8))]
    bolts('rivet', [(o + d * .70, d) for d in ways], .075, brass(), detail=1.6, **k)


def rocket_():
    o, k = spot('shot_rocket'), dict(node='shot_rocket')
    green, cream, red = plain('shot_green', '#6f8c34', '#dcf08a'), plain('shot_cream', '#fff0d2'), plain('shot_red', '#e22c22', '#ffb8a0')
    lathe('body', [(-1.00, .0001), (-1.00, .24), (-.90, .30), (-.55, .33), (.30, .33)], green, origin=o, seg=28, detail=1.2, **AHEAD, **k)
    lathe('stripe', [(.30, .30), (.30, .345), (.56, .335), (.56, .30)], cream, origin=o, seg=28, **AHEAD, **k)
    lathe('nose', [(.56, .325), (.80, .285), (1.02, .20), (1.18, .09), (1.23, .0001)], red, origin=o, seg=28, **AHEAD, **k)
    lathe('hazard', [(-.40, .30), (-.40, .352), (-.12, .352), (-.12, .30)], hazard('shot_hazard', wide=.20), origin=o, seg=28, **AHEAD, **k)
    lathe('nozzle', [(-1.20, .24), (-1.22, .19), (-.98, .15), (-.96, .22), (-1.20, .24)], plain('shot_shaft', '#3c3846', '#a39cb8'), origin=o, seg=20, **AHEAD, **k)
    glow_ball(o - V(1.06, 0, 0), .15, '#fff0a0', 'shot_rocket', rim='#ff8a10', n=12, rows=6)
    fin = [o + V(x, y, z) for x, z in ((-.42, .30), (-.80, .74), (-1.16, .80), (-.98, .28)) for y in (-.045, .045)]
    hull('fin', fin, red, bevel=.025, seg=2, copies=[Matrix.Translation(o) @ Matrix.Rotation(math.tau * i / 4, 4, 'X') @ Matrix.Translation(-o) for i in (1, 2, 3)], **k)
    bolts('bolt', [(o + V(.10, math.cos(a) * .325, math.sin(a) * .325), (0, math.cos(a), math.sin(a))) for a in (math.tau * i / 8 for i in range(8))], .045, bolt_mat(), detail=1.6, **k)


def mine_():
    """The spiked ball that hangs on the crane of Tank; its lamp on top is lit by the game. It stands on the road: the origin is .62 below its middle."""
    o, k = spot('shot_mine'), dict(node='shot_mine')
    c = o + V(0, 0, .62)
    ball('ball', c, .60, iron('shot_mace', '#5a4650', .60, 9, edge_color='#cdb0b4'), seg=(28, 18), detail=1.2, **k)
    ways = []
    for i in range(20):
        z, a = 1 - 2 * (i + .5) / 20, i * 2.39996
        if -.80 < z < .86:
            ways.append(V(math.cos(a) * math.sqrt(1 - z * z), math.sin(a) * math.sqrt(1 - z * z), z))
    first = ways[3]
    base = frame(c + first * .58, first)
    lathe('spike', [(-.02, .17), (.06, .165), (.08, .12), (.42, .0001)], bare(), origin=c + first * .58, axis=first, seg=9, sharp=30, copies=[frame(c + d * .58, d) @ base.inverted() for d in ways if d is not first], detail=1.5, **k)
    lathe('socket', [(.50, .34), (.60, .33), (.64, .26), (.64, .20)], brass(), origin=c, axis=(0, 0, 1), seg=20, sharp=30, **k)


def harpoon_():
    """A barbed head on a wooden shaft, a ring at its end where the rope is tied."""
    o, k = spot('shot_harpoon'), dict(node='shot_harpoon')
    steel_, gild = bare(), brass()
    lathe('shaft', [(-1.35, .0001), (-1.35, .105), (.45, .125), (.45, .0001)], timber('shot_wood', '#a2602c', ink=.04), origin=o, seg=16, **AHEAD, **k)
    lathe('socket', [(.22, .13), (.26, .19), (.62, .17), (.66, .10)], gild, origin=o, seg=18, **AHEAD, **k)
    # Four edges run to the point, behind every one a barb
    head = [o + V(1.95, 0, 0)] + [o + V(x, y, z) for x, r in ((.95, .26), (.60, .10)) for y, z in ((r, 0), (-r, 0), (0, r), (0, -r))]
    hull('head', head, steel_, bevel=.012, seg=1, detail=1.2, **k)
    barb = [o + V(x, y, z) for x, z in ((1.30, .13), (.98, .24), (.42, .62), (.56, .30), (.86, .12)) for y in (-.05, .05)]
    hull('barb', barb, steel_, bevel=.014, seg=1, detail=1.2, copies=[Matrix.Translation(o) @ Matrix.Rotation(math.tau * i / 4, 4, 'X') @ Matrix.Translation(-o) for i in (1, 2, 3)], **k)
    rope = twine_()
    for i in range(5):
        ring('turn', o + V(-1.08 + i * .125, 0, 0), (1, .10, 0), .155, .062, rope, seg=18, sides=8, **k)
    ring('eye', o + V(-1.50, 0, 0), (0, 1, 0), .16, .05, steel_, seg=20, sides=8, **k)
    ring('knot', o + V(-1.62, 0, 0), (0, 0, 1), .13, .075, rope, seg=16, sides=8, **k)


def twine_():
    return surface('shot_twine', '#e8bf78', rough=.95, edge=.8, edge_color='#fff0c8', wear=0, tone=.22, scratch=0, dirt=.05, shadow='#7a4a1a', wheel=True, ink=.05)


def rope_():
    """One metre of rope: three strands go once around each other, so the pieces fit one behind the other."""
    o, k = spot('shot_rope'), dict(node='shot_rope')
    rope = twine_()
    for s in range(3):
        path = [o + V(x, math.cos(a) * .085, math.sin(a) * .085) for x, a in ((i / 12 - .5, math.tau * (i / 12 + s / 3)) for i in range(13))]
        tube('strand', path, .088, rope, corner=0, sides=7, caps=False, detail=.8, **k)


def bomb_():
    """A fat toy bomb, its nose looks down (-z)."""
    o, k = spot('shot_bomb'), dict(node='shot_bomb')
    up = dict(origin=o, axis=(0, 0, 1), sharp=40)
    green, yellow, cream = plain('shot_green', '#6f8c34', '#dcf08a'), plain('shot_yellow', '#f8b81c', '#fff2a8'), plain('shot_cream', '#fff0d2')
    lathe('nose', [(-1.62, .0001), (-1.58, .30), (-1.42, .58), (-1.12, .84), (-.98, .91)], plain('shot_red', '#e22c22', '#ffb8a0'), seg=32, **up, **k)
    lathe('body', [(-.98, .91), (-.60, 1.03), (-.20, 1.07), (.40, 1.0), (.95, .80), (1.55, .52), (1.62, .44)], green, seg=32, detail=1.1, **up, **k)
    for z, r in ((-.96, .92), (-.02, 1.075)):
        lathe('band', [(z - .13, r - .08), (z - .12, r + .045), (z + .12, r + .045), (z + .13, r - .08)], yellow, seg=32, **up, **k)
    fin = [o + V(x, y, z) for x, z in ((.30, 1.05), (1.16, 1.60), (1.16, 2.35), (.30, 2.10)) for y in (-.07, .07)]
    hull('fin', fin, cream, bevel=.04, seg=2, copies=[Matrix.Translation(o) @ Matrix.Rotation(math.tau * i / 4, 4, 'Z') @ Matrix.Translation(-o) for i in (1, 2, 3)], **k)
    ring('crown', o + V(0, 0, 2.14), (0, 0, 1), 1.10, .09, yellow, seg=36, sides=10, flat=1.6, **k)
    lathe('plug', [(1.50, .40), (2.20, .34), (2.24, .0001)], plain('shot_shaft', '#3c3846', '#a39cb8'), seg=18, **up, **k)
    bolts('bolt', [(o + V(math.cos(a) * 1.115, math.sin(a) * 1.115, -.02), (math.cos(a), math.sin(a), 0)) for a in (math.tau * i / 12 for i in range(12))], .085, bolt_mat(), detail=1.3, **k)
    # Two angry eyes on the side from where players look
    white, black_ = plain('shot_eye', '#fff8ea', wear=0, scratch=.05, dirt=0), plain('shot_pupil', '#1c1822', '#6a6478', wear=0, scratch=0, dirt=0)
    for t in range(3):
        turn = Matrix.Translation(o) @ Matrix.Rotation(math.tau * t / 3, 4, 'Z')
        for s in (-1, 1):
            ball('eye', turn @ V(.97, s * .30, .42), .24, white, (.42, .9, 1.05), rot=(s * 14, 0, 120 * t), seg=(18, 12), **k)
            ball('pupil', turn @ V(1.065, s * .25, .38), .10, black_, (.5, 1, 1.1), rot=(0, 0, 120 * t), seg=(12, 8), **k)


def plasma_():
    """A bolt of light: white inside, three rings run around it."""
    o, node = spot('shot_plasma'), 'shot_plasma'
    n, prof = 14, [(-1.55, .02), (-1.0, .14), (-.35, .27), (.25, .36), (.70, .33), (1.0, .20), (1.12, .02)]
    v = [o + V(x, math.cos(a) * r, math.sin(a) * r) for x, r in prof for a in (math.tau * j / n for j in range(n))]
    f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(prof) - 1) for j in range(n)]
    colors = [c for c in ('#1a7cff', '#2fc4ff', '#8ff0ff', '#e8ffff', '#ffffff', '#f4ffff', '#c8fbff') for _ in range(n)]
    kit._glow('bolt', v, f, colors, node=node)
    for x, r, color in ((-.62, .44, '#7a4dff'), (-.02, .56, '#35e0ff'), (.56, .46, '#7a4dff')):
        w = [(o + V(x + math.cos(b) * .05, math.cos(a) * (r + math.sin(b) * .05), math.sin(a) * (r + math.sin(b) * .05))) for a in (math.tau * i / 22 for i in range(22)) for b in (math.tau * j / 6 for j in range(6))]
        q = [(i * 6 + j, i * 6 + (j + 1) % 6, ((i + 1) % 22) * 6 + (j + 1) % 6, ((i + 1) % 22) * 6 + j) for i in range(22) for j in range(6)]
        kit._glow('ring', w, q, [color] * len(w), node=node)


def swap_():
    """The ball of light that trades two cars: two rings cross around it."""
    o, node = spot('shot_swap'), 'shot_swap'
    n, rows = 18, 11
    v = [o + V(math.cos(b), math.sin(b) * math.cos(a), math.sin(b) * math.sin(a)) * .62 for b in (math.pi * (i + .5) / rows for i in range(rows)) for a in (math.tau * j / n for j in range(n))]
    f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(rows - 1) for j in range(n)] + [tuple(reversed(range(n))), tuple((rows - 1) * n + j for j in range(n))]
    colors = [('#ffffff', '#f0d4ff', '#d08aff', '#a54dff')[min(3, abs(i - 5) if (i * 3 + j) % 4 else 0)] for i in range(rows) for j in range(n)]
    kit._glow('orb', v, f, colors, node=node)
    for tilt, color in ((38, '#ffd23a'), (-38, '#35e0ff')):
        m = place(o, (tilt, 0, 90))
        w = [m @ V(math.cos(a) * (.98 + math.cos(b) * .06), math.sin(a) * (.98 + math.cos(b) * .06), math.sin(b) * .06) for a in (math.tau * i / 28 for i in range(28)) for b in (math.tau * j / 6 for j in range(6))]
        q = [(i * 6 + j, ((i + 1) % 28) * 6 + j, ((i + 1) % 28) * 6 + (j + 1) % 6, i * 6 + (j + 1) % 6) for i in range(28) for j in range(6)]
        kit._glow('ring', w, q, [color] * len(w), node=node)


def build():
    for make in (spike_, tyre_, heart_, ball_, rocket_, mine_, harpoon_, rope_, bomb_, plasma_, swap_):
        make()
