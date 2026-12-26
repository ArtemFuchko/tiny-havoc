"""Prizes: the cup of every league in its own material, the surprise box closed and open, the list of tasks."""
from forms import *

CARDBOARD, WOOD, TIN, BRONZE, SILVER, GOLD, HAVOC = range(7)


def look(league):
    """Body, trim and star of a cup."""
    star_ = candy(f'star{league}', ('#ff4a30', '#7cd23a', '#2f9bff', '#ffe04a', '#ff4fa0', '#f0301c', '#ffe04a')[league])
    body, trim = {
        CARDBOARD: (lacquer('card', '#e2b27c', rough=.85, edge=.9, edge_color='#fbe2bd', tone=.25), lacquer('card2', '#c08a52', rough=.9, edge=.5)),
        WOOD: (lacquer('wood', '#9c5520', rough=.45, edge=.9, edge_color='#e0a05c', tone=.4), lacquer('wood2', '#7a3f18', rough=.5, edge=.7)),
        TIN: (steel('tin', '#8fa3b8', rust=.25, wear=.2, edge=.9), steel('tin2', '#62707f', rust=.2, wear=.2)),
        BRONZE: (gold('bronze', '#d9783a', wear=0), gold('bronze2', '#9a4a20', wear=0)),
        SILVER: (steel('silver', '#eef1fa', rust=0, wear=0, edge=1), steel('silver2', '#a9b2c8', rust=0, wear=0)),
        GOLD: (gold('gold', '#ffc21c', wear=0), gold('gold2', '#e08a10', wear=0)),
        HAVOC: (candy('havoc', '#7a2be8', tone=.2), gold('havoc2', '#ffc21c', wear=0)),
    }[league]
    return body, trim, star_


def cup(league):
    def model():
        body, trim, star_ = look(league)
        up = dict(axis=(0, 0, 1), seg=44, sharp=40)
        if league == HAVOC:
            for at, size, turn in (((-1.25, 1.1), .95, 24), ((1.25, 1.1), .95, -24), ((0, 1.75), 1.15, 0)):
                flame(at, size, turn, x=-.75)
        box('foot', (1.5, 1.7, .42), (0, 0, -1.72), trim, bevel=.10)
        lathe('stem', [(-1.52, .0001), (-1.52, .62), (-1.36, .66), (-1.22, .40), (-.95, .20), (-.70, .22), (-.58, .42), (-.46, .30)], body, **up)
        lathe('bowl', [(-.52, .0001), (-.50, .46), (-.28, .86), (.10, 1.10), (.62, 1.22), (1.18, 1.27), (1.32, 1.36), (1.46, 1.34), (1.46, 1.16), (1.0, 1.04), (.6, .0001)], body, **up)
        ring('lip', (0, 0, 1.40), (0, 0, 1), 1.27, .12, trim, seg=44, sides=12)
        for s in (-1, 1):
            tube('handle', [V(0, s * 1.18, .98), V(0, s * 1.98, 1.02), V(0, s * 1.92, .02), V(0, s * .92, -.20)], .16, trim, corner=.42, steps=8, sides=12)
        cutout('star', rounded(star(.74, .38), .10), star_, deep=.34, x=1.28, bevel=.10)
        bpy_shift(.36)
    return model


def bpy_shift(z):
    """The star was drawn around the origin: lift it into the middle of the bowl."""
    import studio
    for part in studio.PARTS:
        if part.mesh.name.startswith('star'):
            part.mesh.transform(place((0, 0, z), (0, 0, 0)))


RED, PAPER = '#f0301c', '#ffc21c'


def crate(open_):
    def model():
        side, edge_, ribbon = candy('side', '#8a2be8', tone=.16), candy('edge', '#5a12b4'), candy('ribbon', PAPER)
        box('side', (2.5, 2.5, 1.9), (0, 0, -.75), side, bevel=.10)
        for y in (-1.07, 1.07):
            box('post', (2.6, .46, 1.94), (0, y, -.75), edge_, bevel=.07)
        box('band', (2.66, .56, 1.98), (0, 0, -.75), ribbon, bevel=.06)
        for y, z, r in ((-.64, -.7, .17), (.64, -.7, .17)):
            cutout('spot', turn2(star(r * 1.7, r * .85), 12, (y, z)), candy('white', '#ffffff'), deep=.10, x=1.28, bevel=.03)
        lid = lambda m: (box('lid', (2.86, 2.86, .56), (0, 0, .36), side, bevel=.12), box('lidband', (2.92, .60, .60), (0, 0, .36), ribbon, bevel=.07), box('lidcross', (.60, 2.92, .60), (0, 0, .36), ribbon, bevel=.07))
        if open_:
            import studio
            before = len(studio.PARTS)
            lid(None)
            for part in studio.PARTS[before:]:
                part.mesh.transform(place((-1.5, .2, 1.5), (10, -64, 0)))
            box('dark', (2.2, 2.2, .1), (0, 0, .18), candy('dark', '#2a0a55'), bevel=.02)
            for at, r, c, t in (((-.62, .95), .62, '#ffc21c', 14), ((.70, .80), .52, '#ff4fa0', -16), ((.05, 1.75), .72, '#ffe04a', 0), ((-1.10, 1.85), .30, '#2fd0ff', 20), ((1.15, 1.75), .32, '#7cd23a', -10)):
                cutout('star', rounded(turn2(star(r, r * .52), t, at), .06), candy('s' + c, c), deep=.3, x=.35, bevel=.08)
            return
        lid(None)
        for s in (-1, 1):
            loop = curve([(0, 0), (s * .55, .72), (s * 1.18, .78), (s * 1.12, .16), (s * .5, -.02)], 8)
            puffy('bow', [(y, z + .72) for y, z in (loop if s < 0 else loop[::-1])], candy('bow', RED), deep=.42, x=.1, middle=(s * .7, 1.1))
        ball('knot', (.25, 0, .82), .30, candy('bow', RED), seg=(24, 16))
    return model


def tasks():
    """A clipboard with three lines, two of them done."""
    board, paper_, clip = candy('board', '#e0732a', tone=.2), lacquer('sheet', '#fffaf0', rough=.5, edge=0, wear=0, scratch=0, dirt=0), steel('clip', '#cfd4e4', rust=0, wear=0)
    cutout('board', rounded([(-1.45, -1.85), (1.45, -1.85), (1.45, 1.75), (-1.45, 1.75)], .34), board, deep=.34, bevel=.10)
    cutout('sheet', rounded([(-1.15, -1.55), (1.15, -1.55), (1.15, 1.35), (-1.15, 1.35)], .12), paper_, deep=.12, x=.22, bevel=.03)
    cutout('clip', rounded([(-.62, 1.30), (.62, 1.30), (.46, 1.98), (-.46, 1.98)], .16), clip, deep=.42, x=.26, bevel=.10)
    green, grey, ink_ = candy('green', '#3fbf3a'), candy('grey', '#c9c4d6'), candy('ink', '#3a3448')
    for i, z in enumerate((.72, -.16, -1.04)):
        cutout('line', rounded([(-.18, z - .13), (.98, z - .13), (.98, z + .13), (-.18, z + .13)], .12), ink_ if i < 2 else grey, deep=.12, x=.32, bevel=.04)
        if i < 2:
            cutout('tick', turn2([(-.40, .02), (-.22, .20), (-.04, 0), (.40, .50), (.58, .32), (-.04, -.36)], 0, (-.66, z), .92), green, deep=.26, x=.40, bevel=.07)
        else:
            cutout('empty', turn2(rounded([(-.26, -.26), (.26, -.26), (.26, .26), (-.26, .26)], .10), 0, (-.64, z)), grey, deep=.14, x=.32, bevel=.05)


def land():
    """A piece of lawn with a fence, a young tree and an arrow: more room."""
    turf, soil, white = candy('turf', '#5cc832', rough=.6, edge=.9, edge_color='#c8f08a', tone=.3), candy('soil', '#a8622c', rough=.6, tone=.3), candy('white', '#fff8ee')
    box('soil', (3.0, 3.4, .56), (0, 0, -1.25), soil, bevel=.12)
    box('turf', (3.06, 3.46, .30), (0, 0, -.88), turf, bevel=.12)
    for i in range(5):
        cutout('board', rounded([(-1.52 + i * .40, -.80), (-1.22 + i * .40, -.80), (-1.22 + i * .40, .12), (-1.37 + i * .40, .30), (-1.52 + i * .40, .12)], .05), white, deep=.14, x=-1.15, bevel=.04)
    for z in (-.50, -.10):
        cutout('rail', rounded([(-1.62, z - .07), (.48, z - .07), (.48, z + .07), (-1.62, z + .07)], .04), white, deep=.10, x=-1.28, bevel=.03)
    cyl('trunk', (-.55, 1.02, -.8), (-.55, 1.02, .2), .15, soil, seg=16, bevel=.02)
    for at, r in (((-.55, 1.02, .55), .66), ((-.35, .66, .20), .42), ((-.35, 1.42, .24), .40), ((-.5, 1.0, 1.10), .42)):
        ball('leaves', at, r, turf, seg=(24, 16))
    arrow = [(-.95, -.26), (.10, -.26), (.10, -.62), (.92, 0), (.10, .62), (.10, .26), (-.95, .26)]
    part = cutout('arrow', rounded(arrow, .07), candy('arrow', PAPER), deep=.30, bevel=.09)
    part.mesh.transform(place((.62, -.42, -.42), (0, -52, 0), 1.0))


PRIZES = {**{f'cup{i}': cup(i) for i in range(7)}, 'box': crate(False), 'boxopen': crate(True), 'tasks': tasks, 'land': land}
