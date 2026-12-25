"""Turns the drawing of a sticker into a toy: every part of it becomes a thick shiny piece with a dark rim, the next one lies on top of it.
The drawings come from `node scripts/stickers.mjs`, the language is explained in src/garage/pen.ts."""
import json
import os

from forms import *

import bpy
import shapely
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from shapely.affinity import affine_transform
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union
from svgelements import Path

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, '..', '..', 'node_modules', '@fontsource', 'kanit', 'files', 'kanit-latin-800-italic.woff2')
INK, LINE = '#221c26', 3.4
SIZE = 1 / 25  # a drawing is 100 units wide, a toy 4
font = None


def lines(d):
    """Points of every piece of a path, and whether it is closed."""
    for sub in Path(d).as_subpaths():
        sub = Path(sub)
        points = []
        closed = False
        for seg in sub:
            kind = type(seg).__name__
            if kind == 'Move':
                points.append((seg.end.x, seg.end.y))
            elif kind in ('Line', 'Close'):
                closed = closed or kind == 'Close'
                if seg.end is not None:
                    points.append((seg.end.x, seg.end.y))
            else:
                n = max(5, min(40, int(seg.length(error=1e-2) / 1.6)))
                points += [(q.x, q.y) for q in (seg.point(i / n) for i in range(1, n + 1))]
        points = [p for i, p in enumerate(points) if i == 0 or math.dist(p, points[i - 1]) > 1e-3]
        if len(points) > 1:
            yield points, closed


def filled(d):
    """The area a canvas would fill: pieces in the same direction add up, the other direction cuts a hole."""
    pieces = [Polygon(p) for p, _ in lines(d) if len(p) > 2]
    pieces = sorted((p for p in pieces if p.area > .01), key=lambda p: -p.area)
    area = None
    for piece in pieces:
        whole = piece.buffer(0)
        if area is None or piece.exterior.is_ccw == pieces[0].exterior.is_ccw:
            area = whole if area is None else area.union(whole)
        else:
            area = area.difference(whole)
    return area


def stroked(d, width):
    drawn = []
    for points, closed in lines(d):
        if closed and math.dist(points[0], points[-1]) > 1e-3:
            points = points + [points[0]]
        drawn.append(LineString(points).buffer(width / 2, quad_segs=6))
    return unary_union(drawn)


def letters(word):
    """The outline of a word, turned and centred as the canvas does it."""
    global font
    font = font or TTFont(FONT)
    glyphs, cmap, units = font.getGlyphSet(), font.getBestCmap(), font['head'].unitsPerEm
    x, shapes = 0, []
    for letter in word['text']:
        name = cmap.get(ord(letter), '.notdef')
        pen = SVGPathPen(glyphs)
        glyphs[name].draw(pen)
        if pen.getCommands():
            shapes.append(affine_transform(filled(pen.getCommands()), (1, 0, 0, 1, x, 0)))
        x += glyphs[name].width
    k = word['size'] / units
    middle = (font['OS/2'].sTypoAscender + font['OS/2'].sTypoDescender) / 2
    a = math.radians(word['turn'])
    flat = affine_transform(unary_union(shapes), (k, 0, 0, -k, -x * k / 2, middle * k))
    return affine_transform(flat, (math.cos(a), -math.sin(a), math.sin(a), math.cos(a), word['x'], word['y']))


def slab(area, mat, back, front, soft=.10):
    """A piece with the outline `area`, from `back` to `front` towards the player."""
    area = shapely.simplify(area, .06)
    for piece in getattr(area, 'geoms', [area]):
        if piece.is_empty or piece.geom_type != 'Polygon' or piece.area < .25:
            continue
        narrow = 2 * piece.area / piece.length * SIZE  # half of its usual width
        bevel = min(soft, narrow * .62, (front - back) * .45)
        shrunk = lambda b: piece.buffer(-1.35 * b / SIZE).buffer(.35 * b / SIZE, quad_segs=3)  # without sharp corners, the bevel would shoot out of them
        while shrunk(bevel).buffer(bevel / SIZE).area < piece.area * .95 and bevel > .012:
            bevel *= .75  # small letters and thin rays keep their shape
        face_ = shrunk(bevel)
        curve = bpy.data.curves.new('piece', 'CURVE')
        curve.dimensions, curve.fill_mode = '2D', 'BOTH'
        curve.extrude, curve.bevel_depth, curve.bevel_resolution = (front - back) / 2 - bevel, bevel, 3
        for part in getattr(face_, 'geoms', [face_]):
            for ring_ in (part.exterior, *part.interiors):
                points = [((x - 50) * SIZE, (50 - y) * SIZE) for x, y in ring_.coords[:-1]]
                line = curve.splines.new('POLY')
                line.points.add(len(points) - 1)
                for q, (x, y) in zip(line.points, points):
                    q.co = (x, y, 0, 1)
                line.use_cyclic_u = True
        ob = bpy.data.objects.new('piece', curve)
        bpy.context.collection.objects.link(ob)
        bpy.context.view_layer.update()
        mesh = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        bm = bmesh.new()
        bm.from_mesh(mesh)
        for v in bm.verts:
            v.co = V((front + back) / 2 + v.co.z, v.co.x, v.co.y)
        bpy.data.objects.remove(ob)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        finish('piece', bm, mat, bevel=0, angle=40, sharp=55)


def toy(parts):
    """`parts` in the order in which a pen would draw them."""
    pieces = []  # area, colour, whether it has a dark rim
    for part in parts:
        if isinstance(part, dict):
            pieces.append((letters(part), part['color'], True))
            continue
        color, d, width, flip = (*part, None, None)[:4]
        area = filled(d) if not width else stroked(d, abs(width))
        if area is None or area.is_empty:
            continue
        if flip:
            area = affine_transform(area, (-1, 0, 0, 1, 100, 0))
        pieces.append((area, color, width is None or width < 0))
    dark = candy('ink', INK, edge=.12)
    levels = []  # a piece lies only on those it covers
    for i, (area, _, _) in enumerate(pieces):
        levels.append(1 + max((levels[k] for k in range(i) if pieces[k][0].intersection(area).area > 1.5), default=-1))
    step_ = min(.14, 1.0 / max(1, max(levels)))
    whole = unary_union([a.buffer(LINE * .62) for a, _, _ in pieces])
    slab(whole, dark, -.42, .06, .12)
    for (area, color, rim), level in zip(pieces, levels):
        front = .24 + level * step_
        if rim:
            slab(area.buffer(LINE * .5), dark, 0, front - .11, .05)
            area = area.buffer(-LINE * .22)
        slab(area, dark if color.lower() == INK else candy('c' + color, color, edge=.35), 0, front, .13)


def load(path):
    return {name: (lambda parts=parts: toy(parts)) for name, parts in json.load(open(path)).items()}
