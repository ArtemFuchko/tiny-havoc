"""Speedster, its super is ready: fire climbs up from chrome exhausts."""
from superkit import *

PICTURE = 1024
TONGUES = {'sp_flame_a': [(-.62, -.5), (-.70, .1), (-.50, .72), (-.58, 1.18), (-.40, 1.62), (.06, 2.30), (.02, 1.70), (.30, 1.36), (.42, .96), (.66, 1.12), (.70, .5), (.62, -.5)],
           'sp_flame_b': [(-.50, -.5), (-.62, .2), (-.70, .82), (-.42, .70), (-.34, 1.10), (.10, 1.50), (.42, 1.96), (.36, 1.40), (.56, .90), (.58, .2), (.50, -.5)]}


def tongue(name, points):
    """Fire of three thick layers, the inner ones stand out."""
    o, k = piece(name)
    shape = curve(points, 5)
    for q, color, light, lift, deep in ((1, '#f02a16', '#ff7a3a', 0, .42), (.70, '#ff8410', '#ffc04a', .26, .36), (.40, '#ffdc3c', '#fff6b0', .50, .28)):
        soft('flame', [(y * q, z * (q + (1 - q) * .16) - .1) for y, z in shape], shiny('fire' + color, color, light, shade=.35, ink=0, shadow='#b02010'), o, deep, lift, middle=(0, .3 * q), **k)


def ember():
    o, k = piece('sp_ember', True)
    soft('drop', [(math.cos(a) * .20, math.sin(a) * .20 + (.22 if abs(math.sin(a) - 1) < .02 else 0)) for a in (math.tau * i / 16 for i in range(16))], shiny('fire#ffdc3c', '#ffdc3c', '#fff6b0', ink=0), o, .16, **k)


def pipe():
    """A chrome exhaust with a red band; the fire comes out of it."""
    o, k = piece('sp_pipe')
    shine = chrome('sp_chrome')
    lathe('pipe', [(-.6, .40), (.10, .42), (.40, .46), (.62, .60), (.70, .60), (.68, .50), (.40, .38), (.1, .34)], shine, origin=o, axis=(0, 0, 1), seg=26, sharp=40, detail=1.3, **k)
    lathe('band', [(-.02, .42), (0, .50), (.20, .51), (.22, .43)], shiny('sp_red', '#e01f1c', '#ff9a80'), origin=o, axis=(0, 0, 1), seg=26, sharp=40, **k)
    lathe('hole', [(.42, .385), (.30, .0001)], black('sp_hole', '#3a0c08'), origin=o, axis=(0, 0, 1), seg=20, detail=.6, **k)


def build():
    for name, points in TONGUES.items():
        tongue(name, points)
    ember()
    pipe()
