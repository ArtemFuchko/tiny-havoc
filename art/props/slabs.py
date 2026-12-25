"""Letters for signs: a flat drawing (the language of the stickers) becomes a thick piece that looks along +x."""
from paper import *

import shapely


def slab_at(area, mat, o, x0, x1, size, soft=.03, node='body'):
    """`area` is drawn in a square of 100 by 100 around (50, 50). A colour instead of a material makes it glow."""
    for piece in shapely.get_parts(shapely.simplify(area, .08)):
        if piece.is_empty or piece.area < .4:
            continue
        curve = bpy.data.curves.new('piece', 'CURVE')
        curve.dimensions, curve.fill_mode, curve.extrude = '2D', 'BOTH', (x1 - x0) / 2
        for ring_ in (piece.exterior, *piece.interiors):
            points = [((x - 50) * size, (50 - y) * size) for x, y in ring_.coords[:-1]]
            line = curve.splines.new('POLY')
            line.points.add(len(points) - 1)
            for q, (x, y) in zip(line.points, points):
                q.co = (x, y, 0, 1)
            line.use_cyclic_u = True
        ob = bpy.data.objects.new('piece', curve)
        bpy.context.collection.objects.link(ob)
        bpy.context.view_layer.update()
        mesh = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        v = [o + V((x0 + x1) / 2 + q.co.z, q.co.x, q.co.y) for q in mesh.vertices]
        f = [tuple(p.vertices) for p in mesh.polygons]
        bpy.data.objects.remove(ob)
        if isinstance(mat, str):
            kit._glow('light', v, f, [mat] * len(v), node=node)
        else:
            finish('letter', kit._bm(v, f), mat, bevel=0, sharp=40, node=node)
