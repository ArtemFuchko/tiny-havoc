"""Pirate, its super is ready: rails of a ship with rope around them, gold in every corner."""
from superkit import *
from thingkit import dockwood, twine

PICTURE = 1024


def gilt():
    return shiny('pi_gold', '#ffbe1a', '#fff6b8', metal=.25, rough=.2)


def rail():
    o, k = piece('pi_rail')
    wood = dockwood()
    box('plank', (.34, 2.66, .92), at(o, 0, 0, -.12), wood, bevel=.07, **k)
    box('ledge', (.52, 2.66, .17), at(o, .02, 0, .36), timber('pi_dark', '#7a4420', '#e8b27c', ink=.05), bevel=.05, **k)
    for y in (-.92, .92):  # rope wound around it
        for i in range(4):
            ring('rope', at(o, .02, y - .21 + i * .14, .10), (0, 1, .10), .36, .085, twine(), seg=18, sides=8, **k)
    studs(o, [(-.40, .06), (.40, .06), (0, .06)], .085, gilt(), .17, **k)


def money(name, o, r, node, tilt=0.0):
    m = frame(o, V(math.cos(tilt), math.sin(tilt), 0))
    lathe('coin', [(-.09, .0001), (-.09, r * .94), (-.05, r), (.05, r), (.09, r * .94), (.09, r * .80), (.055, r * .76), (.055, .0001)], gilt(), origin=o, axis=m.to_3x3() @ V(1, 0, 0), seg=26, sharp=40, detail=1.2, node=node)
    for side in (-1, 1):
        flat_shape('star', star(r * .52, r * .25), m @ Matrix.Translation((side * .055, 0, 0)), shiny('pi_star', '#fff0a0', '#ffffff', ink=0), -.05, .05, bevel=.02, node=node)


def coin_():
    o, _ = piece('pi_coin', True)
    money('pi_coin', o, .46, 'pi_coin')


def gem():
    o, k = piece('pi_gem', True)
    lathe('gem', [(-.42, .0001), (0, .36), (.12, .36), (.24, .22), (.24, .0001)], surface('pi_ruby', '#ff2a4a', rough=.08, edge=1.0, edge_color='#ffc0cc', wear=0, scratch=0, dirt=0, tone=.3, wheel=True), origin=o, axis=(0, 0, 1), seg=8, sharp=15, **k)


def skull(o, k, s=1.0):
    """A friendly round one."""
    bone, hole = shiny('pi_bone', '#fff4de', '#ffffff', rough=.35, shadow='#a07850'), black('pi_hole', '#2a1a20')
    for a in (-1, 1):  # the bones behind it
        beam('bone', at(o, .10, -.86 * s, -.66 * a * s), at(o, .10, .86 * s, .66 * a * s), .20 * s, .17 * s, bone, up=(1, 0, 0), bevel=.06, **k)
        for e in (-1, 1):
            for d in (-.11, .11):
                ball('knuckle', at(o, .10, e * (.90 * s + d * a * e * s * -.5), a * e * (.68 * s) + d * s), .145 * s, bone, seg=(12, 8), **k)
    ball('head', at(o, .30, 0, .16 * s), .62 * s, bone, (.62, 1.06, .94), seg=(26, 18), **k)
    box('jaw', (.42 * s, .58 * s, .34 * s), at(o, .34, 0, -.40 * s), bone, bevel=.09, **k)
    for y in (-1, 1):
        ball('eye', at(o, .64 * s + .02, y * .24 * s, .10 * s), .19 * s, hole, (.34, .95, 1.1), seg=(14, 10), **k)
    hull('nose', [at(o, .30 + .40 * s, y * s, z * s) for y, z in ((-.07, -.15), (.07, -.15), (0, -.03))] + [at(o, .30 + .30 * s, 0, -.1 * s)], hole, bevel=0, **k)
    for y in (-.14, 0, .14):
        box('gap', (.05, .035, .24 * s), at(o, .34 + .21 * s, y * s, -.44 * s), hole, bevel=0, detail=.6, **k)


def shield():
    """A round shield with the skull, it hangs upright in every corner."""
    o, k = piece('pi_skull')
    lathe('shield', [(-.20, .0001), (-.20, 1.22), (.10, 1.22), (.14, 1.10), (.14, .0001)], timber('pi_shield', '#8f2f28', '#ffb09a', ink=.05), origin=o, axis=FRONT, seg=34, sharp=40, **k)
    ring('hoop', at(o, .06, 0, 0), FRONT, 1.18, .14, gilt(), seg=36, sides=10, **k)
    skull(o, k, 1.0)


def heap():
    """Gold heaped up in a corner, around the shield."""
    o, k = piece('pi_heap')
    for i, (y, z, r, tilt) in enumerate(((.30, 2.46, .38, .3), (2.46, .34, .40, -.3), (.26, .24, .52, .1), (2.96, .12, .34, .5), (.10, 2.98, .32, -.4), (1.0, .08, .40, -.2), (.06, 1.2, .38, .3), (1.80, .06, .36, .4), (.04, 1.86, .34, -.2))):
        money('heap', at(o, .30 + .12 * (i % 3), y, z), r, 'pi_heap', tilt)


def build():
    for make in (rail, coin_, gem, shield, heap):
        make()
