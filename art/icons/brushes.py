"""What can be drawn on the ground of a plot, as toys for its shelf: square pieces of ground, short rows, a rubber and a brush."""
import math

from forms import *
from leafkit import foliage, petals
from ironkit import tread_tyre
from thingkit import boulder
import yardrows

STONE = '#d9cfba'


def piece(color, edge='#ffffff', soil='#a8622c', high=.34):
    """A square of ground, 3 by 3, its top at 0."""
    box('soil', (3.0, 3.0, .34), (0, 0, -.52), candy('soil', soil, rough=.7, tone=.3), bevel=.08)
    top = candy('top' + color, color, rough=.75, edge=.8, edge_color=edge, tone=.2)
    box('top', (3.04, 3.04, high), (0, 0, -high / 2 - .02), top, bevel=.07)


def rim(make):
    """Something all around the square: `make(x, y, along x, length)`."""
    for s in (-1, 1):
        for i in range(3):
            make(-1.0 + i, s * 1.42, True, .94)
            make(s * 1.42, -1.0 + i, False, .94)


def curbs(color=STONE, other=None):
    looks = [candy('curb' + c, c, rough=.7, tone=.25) for c in (color, other or color)]
    count = [0]

    def stone(x, y, along, long):
        count[0] += 1
        box('curb', (long, .32, .34) if along else (.32, long, .34), (x, y, .06), looks[count[0] % 2], bevel=.08)
    rim(stone)


def slabs():
    piece('#8a9a56')
    mats = [candy(f'slab{i}', c, rough=.8, tone=.2) for i, c in enumerate(('#d2c8b8', '#c2b8aa'))]
    for i in range(3):
        for k in range(3):
            box('slab', (.80, .80, .16), (-.86 + i * .86, -.86 + k * .86, .02), mats[(i + k) % 2], bevel=.05)
    curbs()


def gravel():
    piece('#dcae70', '#fff0d0')
    mats = [candy(f'pebble{i}', c, rough=.8, tone=.2) for i, c in enumerate(('#f0e4cc', '#a89c90', '#c8b49a'))]
    for i in range(16):
        a, r = i * 2.4, .28 * math.sqrt(i + .4)
        ball('pebble', (math.cos(a) * r, math.sin(a) * r, .02), .15 + .05 * (i % 3), mats[i % 3], (1.2, .95, .6), seg=(14, 9))
    curbs('#e8dcc4', '#c9b08a')


def mown():
    piece('#58b32a', '#c8f08a')
    light = candy('mown_light', '#a4e23e', rough=.75, edge=.7, edge_color='#e4ffa0', tone=.15)
    for i in (-1, 0, 1):
        box('stripe', (.52, 3.02, .12), (i * 1.02, 0, .0), light, bevel=.03)


def plate():
    piece('#8d94a8')
    rib, bolt = candy('rib', '#d6dcea', rough=.35, tone=.1), candy('bolt', '#eef0f8', rough=.35)
    for i in range(5):
        for k in range(5):
            box('rib', (.40, .12, .10), (-.92 + i * .46, -.92 + k * .46, .02), rib, rot=(0, 0, 45 if (i + k) % 2 else -45), bevel=.03)
    curbs('#f7b51e', '#2e2a34')
    for a in (-1, 1):
        for b in (-1, 1):
            ball('bolt', (a * 1.42, b * 1.42, .24), .17, bolt, (1, 1, .6), seg=(14, 9))


def track():
    piece('#56535f')
    white = candy('white', '#fff8ee', rough=.6)
    for i in range(6):
        for k in range(2):
            if (i + k) % 2:
                box('check', (.42, .42, .06), (.62 + k * .42, -1.05 + i * .42, .0), white, bevel=.01)
    for y in (-.62, .62):
        box('dash', (.90, .20, .06), (-.55, y, .0), white, bevel=.02)
    curbs('#e2382a', '#fff4e6')


def water():
    piece('#3fb0f6', '#c8f0ff', '#8a7a6a')
    foam = candy('foam', '#c8f0ff', rough=.3)
    for x, y, r in ((-.4, .3, .46), (.5, -.35, .34)):
        ring('foam', (x, y, .0), (0, 0, 1), r, .035, foam, seg=22, sides=6)
    grey = candy('stone', '#a8a2ae', rough=.8, tone=.25)
    for i in range(12):
        a = math.tau * i / 12
        k = 1.42 / max(abs(math.cos(a)), abs(math.sin(a)))
        boulder((math.cos(a) * k, math.sin(a) * k, .06), .34 + .06 * (i % 3), 'body', i, grey)
    pad = candy('pad', '#5cc23a', edge_color='#d0f27a')
    lathe('pad', [(0, .0001), (0, .40), (.07, .38), (.08, .0001)], pad, origin=(.35, .55, .0), axis=(0, 0, 1), seg=20)
    petals(V(.35, .55, .12), 'body', '#ff8fc0', .26)


def row(make, count, step):
    """The links of the game side by side; they are modelled at a place of their own."""
    import kit
    first = len(kit.PARTS)
    make()
    for part in kit.PARTS[first:]:
        moves = [Matrix.Translation(V(0, (i - (count - 1) / 2) * step, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Z') for i in range(count)]
        whole = [Matrix(), *part.copies]
        part.mesh.transform(moves[0])
        part.copies = [m @ c @ moves[0].inverted() for m in moves for c in whole][1:]


def tyres():
    for i, (color, light) in enumerate((('#e0382c', '#ffb4a4'), ('#f4eee2', '#ffffff'), ('#e0382c', '#ffb4a4'))):
        tread_tyre(V(.16, (i - 1) * .96, .02), 'body', .52, .34, axis=(-1, 0, 0), plain=True, color=color, light=light)
    box('soil', (.92, 3.1, .5), (0, 0, -.36), candy('soil', '#a8622c', rough=.7, tone=.3), bevel=.08)
    box('turf', (.96, 3.14, .24), (0, 0, -.06), candy('turf', '#5cc832', rough=.6, edge=.9, edge_color='#c8f08a', tone=.3), bevel=.08)


def rubber():
    """A rubber in two colours with a paper sleeve."""
    pink, blue, paper_ = candy('rubber_pink', '#ff7aa8', rough=.6, tone=.2), candy('rubber_blue', '#4f8ff0', rough=.6, tone=.2), candy('sleeve', '#fff6e6', rough=.7)
    turn = (0, 28, 24)
    m = place((0, 0, 0), turn)
    box('pink', (1.5, 1.2, .72), m @ V(-.95, 0, 0), pink, rot=turn, bevel=.20, seg=5)
    box('sleeve', (1.05, 1.28, .80), m @ V(.20, 0, 0), paper_, rot=turn, bevel=.06)
    box('blue', (.9, 1.2, .72), m @ V(1.0, 0, 0), blue, rot=turn, bevel=.14, seg=4)
    box('band', (.24, 1.31, .83), m @ V(.20, 0, 0), candy('band', '#ffb31e'), rot=turn, bevel=.04)


def brush():
    wood, steel_, tip = candy('handle', '#e0342a'), candy('ferrule', '#d8dce8', rough=.3), candy('hair', '#ffb31e', rough=.6)
    d = V(0, .62, .78).normalized()
    lathe('handle', [(-.2, .0001), (-.2, .16), (.5, .26), (1.4, .17), (1.7, .12), (1.8, .0001)], wood, origin=V(0, 0, 0), axis=d, seg=20)
    lathe('ferrule', [(-.75, .30), (-.15, .22), (-.10, .0001)], steel_, origin=V(0, 0, 0), axis=d, seg=20, sharp=40)
    lathe('hair', [(-1.75, .0001), (-1.5, .16), (-1.1, .36), (-.74, .30), (-.70, .0001)], tip, origin=V(0, 0, 0), axis=d, seg=20)


BRUSHES = {'draw_slabs': slabs, 'draw_gravel': gravel, 'draw_mown': mown, 'draw_plate': plate, 'draw_track': track, 'draw_water': water, 'draw_bloom': lambda: row(yardrows.bloom, 3, .98),
           'draw_halftyres': tyres, 'draw_posts': lambda: row(yardrows.post, 3, 1.0), 'draw_rubber': rubber, 'brush': brush}
