"""Toys for the buttons of the cars: what ACTION and SUPER do."""
from forms import *

HEART = [(0, -1.35), (.85, -.55), (1.36, .22), (1.22, .92), (.66, 1.18), (.18, .92), (0, .62), (-.18, .92), (-.66, 1.18), (-1.22, .92), (-1.36, .22), (-.85, -.55)]


def turbo():
    pipe, inside = chrome('pipe', dirt=0, wear=0), black('inside', '#241a22')
    for y, z in ((-.78, .25), (.78, .25)):
        o, up = V(0, y, z), V(-.25, 0, 1)
        lathe('pipe', [(-.62, .40), (-.66, .50), (-.60, .60), (-.40, .60), (-.20, .46), (.9, .46), (.98, .58), (1.10, .58), (1.16, .48), (1.16, .0001)], pipe, origin=o, axis=up, seg=36)
        for h in (.05, .55):
            lathe('band', [(h, .47), (h + .02, .53), (h + .16, .53), (h + .18, .47)], candy('red', '#e8261f'), origin=o, axis=up, seg=36)
        lathe('inside', [(-.60, .40), (-.3, .3), (-.3, .0001)], inside, origin=o, axis=up, seg=24)
        flame((y, z - 1.05), .92, 180, x=.1)


def comet():
    """The nose of Speedster in flames: its turbo in a hunt."""
    for at, size, turn in (((-.95, -.45), 1.15, 122), ((-.45, -1.0), 1.05, 150), ((-1.15, .30), .95, 104), ((.15, -1.15), .85, 172)):
        flame(at, size, turn, x=-.5)
    d, o = V(.25, .80, .54).normalized(), V(.1, .12, .08)
    lathe('nose', [(-1.05, .0001), (-1.05, .84), (-.90, .96), (.1, .92), (.75, .66), (1.18, .34), (1.36, .0001)], candy('red', '#e8261f', rough=.12), origin=o, axis=d, seg=40, sharp=60)
    for h, r in ((-.52, .955), (.02, .94)):
        lathe('band', [(h, r - .02), (h + .03, r + .03), (h + .22, r + .02), (h + .25, r - .03)], candy('white', '#fff6ee'), origin=o, axis=d, seg=40)
    m = frame(o, d)
    for a in (-38, 22):
        t = math.radians(a)
        ball('lamp', m @ V(.66, math.sin(t) * .66, math.cos(t) * .66), .22, candy('lamp', '#ffe46a', shade=0, rough=.05), seg=(20, 14))


def plasma():
    d = V(0, .84, .54)
    blue = candy('plasma', '#19c8ff', rough=.08, edge=.2, shade=.35)
    lathe('comet', [(-1.75, .0001), (-1.2, .22), (-.5, .52), (.1, .74), (.6, .78), (1.02, .58), (1.24, .28), (1.30, .0001)], blue, origin=(0, 0, 0), axis=d, seg=40, sharp=80)
    ball('core', V(.42, .36, .26), .52, candy('core', '#f4ffff', shade=0, edge=0), scale=(.7, 1.15, .85), rot=(33, 0, 0), seg=(28, 18))
    violet = candy('violet', '#b04dff', edge=.2, shade=.35)
    zap = [(-.12, .62), (.30, .62), (.08, .12), (.36, .12), (-.22, -.72), (-.04, -.08), (-.32, -.08)]
    for at, turn, size in (((-.75, .92), 25, .95), ((.62, -1.0), 205, .95)):
        cutout('zap', turn2(rounded(zap, .04), turn, at, size), violet, deep=.26, x=.2, bevel=.06)
    ring('halo', V(.02, .22, .14), d, .98, .085, violet, seg=48, sides=12)


def spikes():
    metal, base = steel('steel', '#d5d8e6', rust=0, wear=.04, edge=1), candy('base', '#ffb81c')
    cutout('base', rounded([(-1.75, -.95), (1.75, -.95), (1.5, -.42), (-1.5, -.42)], .12), base, deep=1.0, bevel=.09)
    for i in range(4):
        y = -1.2 + i * .8
        cutout('stripe', [(y - .22, -.93), (y + .06, -.93), (y + .28, -.44), (y, -.44)], black('stripe', '#26222b', edge=.1), deep=.04, x=.5, bevel=0)
    for y, h, r in ((-1.02, 1.55, .40), (0, 2.35, .47), (1.02, 1.55, .40)):
        lathe('collar', [(-.45, r * 1.25), (-.26, r * 1.25), (-.2, r * 1.05)], gold('collar', '#e8b04a', wear=0), origin=(0, y, 0), axis=(0, 0, 1), seg=28)
        lathe('spike', [(-.3, r), (.1, r * .92), (h * .5, r * .5), (h, .0001)], metal, origin=(0, y, 0), axis=(0, 0, 1), seg=8, sharp=30, bevel=.015)


def fire_tyre():
    for at, size, turn, x in (((-.95, .62), 1.0, 24, -.35), ((.95, .62), 1.0, -24, -.35), ((0, 1.02), 1.25, 0, -.5)):
        flame(at, size, turn, x)
    tyre((0, -.32), 1.3, x=.25, axis=(1, .12, .1))


def heart():
    white = candy('wing', '#ffffff', shade=.6, shadow='#8a84c8')
    wing = curve([(-.1, -.1), (.36, -.26), (.80, .02), (1.06, .60), (1.10, 1.16), (.62, .96), (.10, .72)], 5)
    for s in (-1, 1):
        cutout('wing', [(s * (y + .95), z + .02) for y, z in wing], white, deep=.26, x=-.25, bevel=.08)
        cutout('feather', [(s * (y * .62 + 1.02), z * .6 - .08) for y, z in wing], candy('feather', '#dfe4ff', shade=.5), deep=.2, x=-.06, bevel=.06)
    puffy('heart', curve(HEART, 6), candy('heart', '#ff4f9e', rough=.1), deep=.72)
    ball('shine', V(.55, -.62, .56), .22, candy('shine', '#ffd6e8', shade=0), scale=(.4, 1.25, .75), rot=(38, 0, 0))


def cannonball():
    for at, size, turn in (((-1.02, -.62), 1.0, 128), ((-.62, -1.06), .92, 146), ((-1.12, -.02), .82, 112)):
        flame(at, size, turn, x=-.45)
    ball('ball', V(.1, .34, .34), 1.22, candy('iron', '#35333f', rough=.14, edge=.2), seg=(40, 26))
    ball('shine', V(1.02, -.10, .92), .24, candy('shine', '#c9cbe0', shade=0), scale=(.5, 1.3, .8), rot=(30, 0, 0))


def rocket():
    d = V(.12, .74, .70).normalized()
    side = V(0, .70, -.74).normalized()
    green, red = candy('olive', '#8aa33a'), candy('red', '#ee2f22')
    spin = dict(origin=(0, 0, 0), axis=d, seg=40, sharp=60)
    lathe('body', [(-1.0, .0001), (-1.0, .42), (-.9, .52), (-.4, .58), (.45, .56), (.62, .54)], green, **spin)
    lathe('nose', [(.60, .57), (.95, .47), (1.35, .28), (1.62, .10), (1.68, .0001)], red, **spin)
    lathe('band', [(.44, .56), (.46, .62), (.62, .62), (.64, .55)], candy('cream', '#fff3d8'), **spin)
    lathe('band2', [(-.62, .54), (-.60, .60), (-.44, .61), (-.42, .56)], candy('cream', '#fff3d8'), **spin)
    front = d.cross(side).normalized()
    for u in (side, -side, front):
        hull('fin', [d * a + u * b + d.cross(u) * t for a, b in ((-1.15, .45), (-.35, .5), (-1.45, 1.05), (-1.05, 1.08)) for t in (-.08, .08)], red, bevel=.05)
    ball('window', front * .55 + d * .08, .26, candy('window', '#bfeaff', shade=.2), scale=(.5, 1, 1), seg=(20, 14))
    ring('window_rim', front * .56 + d * .08, front, .27, .07, candy('cream', '#fff3d8'), seg=28)
    flame((-1.16, -1.10), .9, 133, x=-.2)


def mine():
    look = V(10, 2.4, 3.2).normalized()
    spiky((0, 0), 1.0, 20, candy('iron', '#4a4352', edge=.5), steel('tip', '#c8c4d4', rust=0, wear=0, edge=1), long=.5, bare=look)
    cyl('socket', look * .92, look * 1.05, .46, steel('tip', '#c8c4d4', rust=0), seg=28, bevel=.04)
    ball('button', look * 1.02, .36, candy('lamp', '#ff2a1c', shade=0, rough=.06), seg=(24, 16))


def oil():
    goo = candy('oil', '#1c1826', rough=.04, edge=.12, shade=.2)
    lake = curve([(-1.8, -.35), (-1.1, .25), (-.1, .10), (.9, .45), (1.65, .05), (1.5, -.75), (.5, -.72), (-.4, -1.08), (-1.4, -.9)], 6)
    n = len(lake)
    loft('lake', [[V(z * 1.05 * k + .35, y * k, h) for y, z in lake] for k, h in ((.94, -1.05), (1.0, -.98), (.98, -.86), (.90, -.80))], goo, sharp=80)
    d = V(.35, -.80, -.20).normalized()
    o = V(-.25, .42, .12)
    drum_, rim = candy('drum', '#ffb81c'), candy('rim', '#e8901a')
    lathe('drum', [(-1.25, .0001), (-1.25, .84), (-1.18, .9), (1.05, .9), (1.12, .84), (1.12, .70), (1.0, .68)], drum_, origin=o, axis=d, seg=44, sharp=50)
    for h in (-1.2, -.42, .36, 1.06):
        ring('hoop', o + d * h, d, .91, .075, rim, seg=44)
    lathe('inside', [(1.0, .72), (.9, .70), (.9, .0001)], goo, origin=o, axis=d, seg=32)
    tube('pour', [o + d * .9 + V(0, 0, -.25), o + d * 1.35 + V(.05, 0, -.42), o + d * 1.62 + V(.15, 0, -.72)], .44, goo, corner=.3, sides=16)
    ball('shine', V(1.35, -.75, -.80), .3, candy('sheen', '#7d6cff', shade=0, edge=0), scale=(.35, 1.3, .12))
    drop = curve([(0, .62), (.22, .18), (.34, -.12), (.2, -.40), (0, -.46), (-.2, -.40), (-.34, -.12), (-.22, .18)], 5)
    m = frame(o + d * -.35, (d.cross(V(0, 0, 1)).cross(d) * .35 + V(1, .25, .15)).normalized())
    part = cutout('mark', drop, black('mark', '#26222b', edge=0), deep=.08, bevel=.02)
    part.mesh.transform(Matrix.Translation(V(.80, .62, .40)) @ Matrix.Rotation(math.radians(-16), 4, 'Z') @ Matrix.Rotation(math.radians(-14), 4, 'Y') @ Matrix.Rotation(math.radians(-14), 4, 'X') @ Matrix.Diagonal((1, .85, .85, 1)))


SKILLS = {'turbo': turbo, 'comet': comet, 'plasma': plasma, 'spikes': spikes, 'tyre': fire_tyre, 'heart': heart, 'ball': cannonball, 'rocket': rocket, 'mine': mine, 'oil': oil}
