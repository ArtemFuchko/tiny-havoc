"""One footprint of the golden raccoon: golden pads in a puddle of oil."""
from goldpaint import *


def paw():
    """The golden pads of one paw, the toes along +x."""
    o = spot('raccoon_paw', 1.0)
    def look(g, base):
        x, y, z = g.split(g.pos)
        up = g.split(g.normal)[2]
        return g.mix(g.smooth(.15, .85, up), '#b86a08', g.mix(g.smooth(.90, .985, up), '#ffb414', '#ffe25a'))
    metal = surface('paw_gold', '#ffcf2a', rough=.2, metal=.2, edge=0, wear=0, scratch=0, dirt=0, tone=.05, gradient=0, shade=.3, shadow='#c86a08', wheel=True, custom=look, ink=0)
    k = dict(node='raccoon_paw', detail=1.4)
    outline = [(math.cos(a) * (.25 + .035 * math.cos(3 * a)) * (1 if math.cos(a) > 0 else .92) - .14, math.sin(a) * (.32 + .03 * math.cos(3 * a))) for a in (math.tau * i / 36 for i in range(36))]
    loft('pad', [[o + V(-.14 + (x + .14) * q, y * q, z) for x, y in outline] for q, z in ((1.0, -.02), (1.0, .05), (.94, .095), (.80, .125), (.45, .145), (.02, .15))], metal, caps=False, bevel=0, sharp=180, **k)
    for y, x, turn in ((-.33, .14, -28), (-.125, .30, -8), (.125, .30, 8), (.33, .14, 28)):
        ball('toe', o + V(x, y, .035), .115, metal, (1.35, .92, .85), rot=(0, 0, turn), seg=(16, 10), **k)


def oil():
    """The puddle around it, with a ragged edge and drops."""
    o = spot('raccoon_oil', 1.0)
    def look(g, base):
        up = g.split(g.normal)[2]
        shine = g.smooth(.52, .60, g.noise(3.2, 2.0))
        return g.mix(g.smooth(.2, .9, up), '#0c0810', g.mix(g.mul(shine, .75), '#241a30', '#5a3a78'))
    mat = surface('puddle', '#2a2036', rough=.06, metal=.2, edge=.5, edge_color='#c8a8e8', wear=0, scratch=0, dirt=0, tone=.05, gradient=0, shadow='#0a0610', wheel=True, custom=look, ink=0)
    n = 72
    edge = [.62 + .055 * math.sin(math.tau * i * 7 / n) + .03 * math.sin(math.tau * i * 11 / n + 1) + .03 * math.sin(math.tau * i * 4 / n) for i in range(n)]
    rows = [[o + V(math.cos(math.tau * i / n) * (r * q if q > .5 else q) + .02, math.sin(math.tau * i / n) * (r * q if q > .5 else q), z) for i, r in enumerate(edge)] for q, z in ((1.06, -.01), (1.05, .03), (.99, .06), (.90, .058), (.80, .042), (.02, .036))]
    loft('puddle', rows, mat, caps=False, bevel=0, sharp=180, node='raccoon_oil')
    for a, r, q in ((20, .82, .05), (75, .86, .07), (130, .80, .045), (165, .84, .06), (215, .82, .07), (265, .86, .045), (310, .84, .065), (345, .90, .04)):
        ball('drop', o + V(math.cos(math.radians(a)) * r, math.sin(math.radians(a)) * r, .01), q, mat, (1.2, 1, .6), rot=(0, 0, a), seg=(10, 6), node='raccoon_oil')
