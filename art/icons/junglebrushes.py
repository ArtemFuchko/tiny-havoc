"""The brushes of the jungle town as toys: square pieces of its ground with moss, stones or bamboo around them, and short rows."""
from brushes import piece, rim, row
from forms import *
from junglekit import cane, hibiscus, moss_mat, rosette
import junglerows


def mossy_rim(color='#c8b49a'):
    """Round stones all around, moss between them."""
    looks = [candy('round%d' % i, c, rough=.8, tone=.25, edge_color='#fff2dc') for i, c in enumerate((color, '#b4a090'))]
    count = [0]

    def make(x, y, along, long):
        count[0] += 1
        for d in (-.24, .24):
            box('stone', (.46, .34, .34) if along else (.34, .46, .34), (x + d * along, y + d * (not along), .06), looks[(count[0] + (d > 0)) % 2], bevel=.13, seg=4)
        if count[0] % 3 == 0:
            ball('moss', (x * 1.02, y * 1.02, .24), .17, moss_mat(), (1.2, 1.2, .5), seg=(12, 7))
    rim(make)


def steps():
    piece('#5f9a2c', '#c8f08a', '#7a4422')
    looks = [candy(f'step{i}', c, rough=.7, tone=.2, edge_color='#fff0d2') for i, c in enumerate(('#e2bc90', '#cfa67a', '#ecd0a8'))]
    for i, (x, y, r, w) in enumerate(((-.80, -.82, .46, 1.1), (.20, -.72, .44, .9), (.95, -.10, .40, 1.0), (-.12, .22, .50, 1.05), (-.98, .40, .38, .95), (.62, .92, .46, 1.1), (-.42, 1.02, .36, 1.0))):
        lathe('step', [(-.08, .0001), (-.08, r), (.04, r), (.10, r * .88), (.11, .0001)], looks[i % 3], origin=(x, y, .0), axis=(0, 0, 1), seg=9, sharp=40, squash=lambda t: 1 + .05 * math.sin(3 * t + i))
    mossy_rim()


def chips():
    piece('#7a4422', '#d8985c', '#5a3018')
    looks = [candy(f'chip{i}', c, rough=.85, tone=.25, edge_color=e) for i, (c, e) in enumerate((('#b8703a', '#f0b880'), ('#8a4c22', '#d8985c'), ('#d08c4c', '#ffd8a8')))]
    for i in range(46):
        x, y = ((i * .7549) % 1 - .5) * 2.7, ((i * .5698 + .2) % 1 - .5) * 2.7
        box('chip', (.52, .20, .09), (x, y, .02 + .015 * (i % 5)), looks[i % 3], rot=(8 * math.sin(i), 6 * math.cos(i * 2), i * 77), bevel=.03)
    rosette(V(1.15, 1.15, 0), .62, 'body', 7, seed=3)


def canes():
    piece('#7a4a1c', '#e8b47c', '#5a3018')
    for i in range(7):
        cane(V(-1.26 + i * .42, -1.5, .08), V(-1.26 + i * .42, 1.5, .08), .19, 'body', step=1.0 + .2 * (i % 2))
    from thingkit import twine
    for y in (-.85, .85):
        tube('rope', [V(-1.5, y, .1), V(-1.5, y, .30), V(1.5, y, .30), V(1.5, y, .1)], .06, twine(), corner=.05, sides=8)


def mosaic():
    piece('#e8dcc6')
    tones = {'s': '#22a8b8', 'g': '#3fae4a', 'y': '#ffc02a', 'p': '#ff5a8a', 'w': '#fff2dc'}
    looks = {k: candy('bit' + k, c, rough=.35) for k, c in tones.items()}
    for r, line in enumerate(('gswsg', 'spwps', 'wwyww', 'spwps', 'gswsg')):
        for k, tone in enumerate(line):
            box('bit', (.48, .48, .14), (-1.02 + r * .51, -1.02 + k * .51, .02), looks[tone], bevel=.05, seg=3)
    mossy_rim()


def pond():
    piece('#2cc4b8', '#c8fff0', '#8a7a6a')
    foam = candy('foam', '#d8fff4', rough=.3)
    for x, y, r in ((-.5, -.4, .42), (.55, .45, .30)):
        ring('foam', (x, y, .0), (0, 0, 1), r, .035, foam, seg=22, sides=6)
    mossy_rim('#b4a898')
    pad = candy('pad', '#4fc04a', edge_color='#d8ff9a')
    for x, y, r in ((.42, -.42, .48), (-.30, .62, .36)):
        lathe('pad', [(0, .0001), (0, r), (.07, r * .96), (.08, .0001)], pad, origin=(x, y, .02), axis=(0, 0, 1), seg=22)
    hibiscus(frame(V(.42, -.42, .10), (.3, -.05, 1)), .42, 'body')


JUNGLE = {
    'draw_steps': steps, 'draw_chips': chips, 'draw_canes': canes, 'draw_mosaic': mosaic, 'draw_pond': pond,
    'draw_hibiscus': lambda: row(junglerows.hedge, 3, .98), 'draw_lowcanes': lambda: row(junglerows.fence, 3, 1.0), 'draw_toadstools': lambda: row(junglerows.toadstool, 3, .98),
}
