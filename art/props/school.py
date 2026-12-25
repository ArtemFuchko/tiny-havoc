"""More things on the desk: globe, bitten apple, calculator, glue, scissors, paper ball, tape, paper plane."""
import random

import bmesh

from paper import *


def globe():
    o = spot('globe') + V(0, 0, 2.5)
    k = dict(node='globe')

    def world(g, base):
        x, y, z = g.split(g.pos)
        p = g.vec(g.sub(x, o.x), g.sub(y, o.y), g.mul(g.sub(z, o.z), .8))
        land = g.add(g.noise(.62, 5, .52, vec=p, offset=3.4, warp=.5), 0.0)
        shore, ground = g.smooth(.505, .512, land), g.smooth(.525, .533, land)
        hills = g.noise(2.2, 3, .6, vec=p, offset=8)
        green = g.mix(g.smooth(.42, .62, hills), '#4fae4a', '#e2b95a')
        sea = g.mix(g.smooth(.40, .52, land), '#1f63c4', '#3f97e6')
        out = g.mix(shore, sea, '#f7e6b0')
        out = g.mix(ground, out, green)
        ice = g.smooth(1.45, 1.55, g.add(g.abs(g.sub(z, o.z)), g.mul(hills, .25)))
        out = g.mix(ice, out, '#f4faff')
        lat = g.smooth(.47, .485, g.abs(g.sub(g.math('FRACT', g.mul(g.sub(z, o.z), 1.6)), .5)))
        lon = g.smooth(.478, .488, g.abs(g.sub(g.math('FRACT', g.mul(g.math('ARCTAN2', g.sub(y, o.y), g.sub(x, o.x)), 12 / math.tau)), .5)))
        return g.mix(g.mul(g.max(lat, lon), .3), out, '#0f2f70')
    ball('ball', o, 1.7, surface('earth', '#ffffff', rough=.3, edge=0, wear=0, scratch=.2, dirt=.06, tone=.1, custom=world, wheel=True), seg=(56, 34), **k)
    brass = gold('brass', '#dcaa48', wear=.1)
    wood = surface('stand', '#8a4b24', rough=.45, edge=.8, edge_color='#f0b070', wear=.12, wear_metal=0, tone=.28, scratch=.3, dirt=.2, wheel=True)
    axis = V(0, math.sin(.41), math.cos(.41))
    side = V(0, math.cos(.41), -math.sin(.41))
    arc = [o + (axis * math.cos(a) + side * math.sin(a)) * 1.92 for a in (math.pi * i / 24 for i in range(25))]
    tube('arc', arc, .085, brass, corner=0, sides=10, **k)
    for s in (-1, 1):
        cyl('pin', o + axis * s * 1.66, o + axis * s * 2.08, .09, brass, seg=12, **k)
        ball('knob', o + axis * s * 2.1, .16, brass, seg=(14, 10), **k)
    lathe('foot', [(0, .0001), (0, 1.25), (.08, 1.32), (.2, 1.3), (.28, 1.05), (.36, .5), (.5, .26), (.58, .2)], wood, origin=o - V(0, 0, 2.5), axis=(0, 0, 1), seg=40, sharp=45, **k)
    tube('neck', [o + V(0, 0, -2.0), o + V(0, .35, -1.98), arc[17]], .14, brass, corner=.3, sides=10, **k)


def apple():
    o = spot('apple')
    k = dict(node='apple')
    red = surface('apple_red', '#d3211f', rough=.22, edge=.2, edge_color='#ff9a80', wear=0, scratch=0, dirt=0, tone=.2, wheel=True,
                  custom=lambda g, b: g.mix(g.mul(g.smooth(.52, .66, g.noise(1.5, 3, .6, vec=g.stretched(2.4, 2.4, .5), offset=6)), .75), b, '#f2b23a'))
    flesh = surface('flesh', '#fbeec0', rough=.6, edge=.5, edge_color='#ffffff', wear=0, scratch=0, dirt=.2, dirt_color='#c08a40', tone=.12, wheel=True)
    body = lathe('body', [(.12, .0001), (.02, .28), (.0, .5), (.16, .95), (.6, 1.27), (1.2, 1.36), (1.75, 1.2), (2.05, .82), (2.08, .5), (1.95, .2), (1.80, .0001)], red, origin=o, axis=(0, 0, 1), seg=44, sharp=80, **k)
    for y, z in ((-.42, 1.5), (.05, 1.62), (.48, 1.48), (-.36, .95), (.12, .86), (.55, 1.0)):
        c, r = o + V(1.42, y, z), .46
        v = [c + V(math.cos(t) * math.cos(p), math.sin(t) * math.cos(p), math.sin(p)) * r for p in (math.pi * (i / 8 - .5) for i in range(1, 8)) for t in (math.tau * j / 14 for j in range(14))] + [c - V(0, 0, r), c + V(0, 0, r)]
        f = [(i * 14 + j, i * 14 + (j + 1) % 14, (i + 1) * 14 + (j + 1) % 14, (i + 1) * 14 + j) for i in range(6) for j in range(14)]
        f += [(98, (j + 1) % 14, j) for j in range(14)] + [(99, 84 + j, 84 + (j + 1) % 14) for j in range(14)]
        kit.cut(body, (v, f), flesh)
    tube('stem', [o + V(0, 0, 1.78), o + V(.02, .03, 2.2), o + V(.14, .16, 2.62)], .065, surface('stem', '#5a3a1e', rough=.8, edge=.6, wear=0), corner=.2, sides=7, **k)
    leaf = lacquer('leaf', '#3f9a34', rough=.5, wear=0, edge=.25, edge_color='#a8e08a')
    rows = [(0, .02, .0), (.2, .2, .05), (.5, .3, .1), (.8, .22, .06), (1.05, .02, -.06)]
    loft('leaf', [[o + V(.06 + x * .3, .08 - x, 2.3 + z + .05), o + V(.06 + x * .3 + w, .08 - x, 2.3 + z + .11), o + V(.06 + x * .3 + w, .08 - x, 2.28 + z + .11), o + V(.06 + x * .3, .08 - x, 2.27 + z + .05), o + V(.06 + x * .3 - w, .08 - x, 2.28 + z + .11), o + V(.06 + x * .3 - w, .08 - x, 2.3 + z + .11)] for x, w, z in rows], leaf, sub=1, **k)


def calculator():
    """Lies flat, the screen at +x."""
    o = spot('calculator')
    k = dict(node='calculator')
    case = lacquer('calc_case', '#3b4a7a', rough=.4)
    hull('case', [o + V(x, y, z) for x, z in ((-2.0, .3), (2.0, .55), (-2.0, 0), (2.0, 0)) for y in (-1.25, 1.25)], case, bevel=.1, seg=3, **k)
    top = lambda x: .3 + (x + 2.0) / 4 * .25
    hull('bezel', [o + V(x, y, top(x) + d) for x in (.85, 1.75) for y in (-1.0, 1.0) for d in (-.05, .06)], black('calc_dark', '#20243a'), bevel=.04, **k)
    lamp('screen', [o + V(.97, -.88, top(.97) + .064), o + V(.97, .88, top(.97) + .064), o + V(1.63, .88, top(1.63) + .064), o + V(1.63, -.88, top(1.63) + .064)], '#cfeac0', '#9fc79a', out=(0, 0, 1), push=.004, **k)
    seg7 = black('digits', '#2c3a34', edge=0)
    for i in range(4):
        y = -.55 + i * .3
        for dx, dy, lx, ly in ((.46, 0, .03, .14), (.24, 0, .03, .14), (.02, 0, .03, .14), (.35, .08, .16, .03), (.13, -.08, .16, .03)):
            x = 1.06 + dx
            box('digit', (lx, ly, .01), o + V(x, y + dy, top(x) + .076), seg7, bevel=0, **k)
    colors = ['#f4f0e8', '#f4f0e8', '#f4f0e8', '#f39a2b']
    for r in range(4):
        for c in range(4):
            x, y = .45 - r * .62, .84 - c * .56
            color = '#e5452f' if (r, c) == (0, 0) else colors[c]
            box('key', (.44, .42, .16), o + V(x, y, top(x) + .05), lacquer('key' + color, color, rough=.4), bevel=.05, seg=2, taper=(.88, .88), **k)


def glue():
    """Glue stick standing up, its cap beside it."""
    o = spot('glue')
    z = dict(axis=(0, 0, 1), node='glue', seg=32, sharp=40)
    body, label = lacquer('glue_white', '#f7f4ee'), lacquer('glue_label', '#f2a51e', rough=.5)
    lathe('knob', [(0, .0001), (0, .5), (.05, .54), (.34, .54), (.38, .5)], lacquer('glue_red', '#e03a34'), origin=o, **z)
    lathe('tube', [(.38, .52), (2.5, .52), (2.54, .48), (2.54, .42)], body, origin=o, **z)
    lathe('label', [(.62, .535), (2.2, .535)], label, origin=o, **z)
    for h in (.72, 2.05):
        lathe('line', [(h, .545), (h + .07, .545)], lacquer('glue_red', '#e03a34'), origin=o, **z)
    lathe('stick', [(2.4, .41), (2.86, .41), (2.98, .36), (3.02, .0001)], lacquer('glue_stick', '#fffdf4', rough=.6, wear=0), origin=o, **z)
    lathe('cap', [(0, .5), (0, .56), (.9, .56), (.98, .5), (.98, .0001)], lacquer('glue_red', '#e03a34'), origin=o + V(1.35, .5, 0), **z)


def scissors():
    """Lie flat and half open, blades to +x."""
    o = spot('scissors')
    k = dict(node='scissors')
    st, grip = steel('blade', '#c8ccda', rust=0, wear=.08), lacquer('scissor_grip', '#f2711c')
    for s in (-1, 1):
        m = place(o + V(0, 0, .12 + (s > 0) * .1), (0, 0, s * 13))
        hull('blade', [m @ V(x, y * s, z) for x, y in ((-.5, .16), (-.5, -.2), (.4, -.24), (3.3, -.02), (3.3, .03), (.4, .2)) for z in (0, .09)], st, bevel=.02, **k)
        path = [m @ V(-.4, -.02 * s, .05), m @ V(-1.1, -.3 * s, .05)]
        tube('shank', path, .15, grip, corner=0, sides=10, **k)
        loop = [m @ V(-1.85 + math.cos(t) * .85, (-.62 + math.sin(t) * .52) * s, .05) for t in (math.tau * i / 22 for i in range(22))]
        tube('loop', loop, .17, grip, corner=0, sides=10, closed=True, **k)
    cyl('rivet', o + V(0, 0, .06), o + V(0, 0, .40), .17, gold('rivet', '#dcaa48'), seg=16, bevel=.03, **k)


def paperball():
    o = spot('paperball') + V(0, 0, 1.0)
    dice = random.Random(5)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1.0)
    peaks = [(V(dice.gauss(0, 1), dice.gauss(0, 1), dice.gauss(0, 1)).normalized(), dice.uniform(.72, 1.12)) for _ in range(90)]
    for v in bm.verts:
        n = v.co.normalized()
        near = sorted(((n - p).length, h) for p, h in peaks)[:2]
        v.co = n * (near[0][1] + (near[1][1] - near[0][1]) * .5 * max(0, 1 - (near[1][0] - near[0][0]) * 9)) + o
    finish('ball', bm, squared('ball_paper', o, step=.2), sharp=9, node='paperball')


def tape():
    """Roll of sticky tape on its side."""
    o = spot('tape')
    k = dict(origin=o, axis=(0, 0, 1), node='tape', seg=44, sharp=40)
    lathe('roll', [(.04, .95), (.04, 1.5), (.08, 1.54), (.82, 1.54), (.86, 1.5), (.86, .95)], surface('tape', '#f4c94a', rough=.2, edge=.5, wear=0, scratch=.2, dirt=.1, tone=.12, wheel=True), **k)
    lathe('core', [(.0, .82), (0, .98), (.9, .98), (.9, .82), (0, .82)], lacquer('tape_core', '#3f8fe0'), **k)


def plane():
    """Paper plane, the nose at +x."""
    o = spot('plane') + V(0, 0, .3)
    paper = squared('plane_paper', o, step=.18)
    k = dict(node='plane', bevel=.004)
    for s in (-1, 1):
        plate('wing', [o + V(2.2, s * .02, .5), o + V(-1.7, s * 1.35, .72), o + V(-1.7, s * .10, .5)], paper, thick=.03, **k)
        plate('keel', [o + V(2.2, s * .02, .5), o + V(-1.7, s * .10, .5), o + V(-1.7, 0, -.25), o + V(1.2, 0, .28)], paper, thick=.03, **k)


def build():
    for make in (globe, apple, calculator, glue, scissors, paperball, tape, plane):
        make()
