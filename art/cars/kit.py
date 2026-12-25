"""Modelling kit: small functions that build toy-car parts as Blender meshes.

Axes: +x is the nose of the car, +y its left side, z is up. Units are metres.
Every part is registered in PARTS. A part is painted once and can be reused:
  sym="mirror"  the part sits on the left side, a mirrored twin appears on the right
  sym="center"  the part crosses the middle, only its left half is painted and mirrored
  copies=[...]  extra placements that share the same painted surface
"""
import math
from dataclasses import dataclass, field

import bpy
import bmesh
from mathutils import Matrix, Quaternion, Vector

MIRROR = Matrix.Diagonal((1, -1, 1, 1))


@dataclass
class Part:
    name: str
    mesh: bpy.types.Mesh
    sym: str = "none"
    node: str = "body"
    copies: list = field(default_factory=list)
    detail: float = 1.0  # share of texture this part deserves
    glow: bool = False


PARTS: list[Part] = []
PIVOTS: dict[str, Vector] = {}
MARKS: dict[str, tuple] = {}
KEEP: set[str] = set()  # parts whose hidden faces stay, such as the inside of a tunnel
STATIC: set[str] = set()  # nodes of their own that never move, such as props on a map


def reset():
    PARTS.clear()
    PIVOTS.clear()
    MARKS.clear()
    STATIC.clear()
    KEEP.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)


def V(*a):
    return Vector(a[0] if len(a) == 1 else a)


def _sharp_edges(bm, angle):
    return [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > angle]


def finish(name, bm, mat, bevel=0.0, seg=2, angle=28, sharp=48, sub=0, weighted=True, sym="none", node="body",
           copies=(), detail=1.0, glow=False, xform=None):
    """Bevels, smooths and registers a mesh. `mat` is a material or a list used by face.material_index."""
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    if xform is not None:
        bm.transform(xform)
        if xform.to_3x3().determinant() < 0:
            bmesh.ops.reverse_faces(bm, faces=bm.faces)
    if bevel > 0:
        edges = _sharp_edges(bm, math.radians(angle))
        if edges:
            bmesh.ops.bevel(bm, geom=edges, offset=bevel, offset_type='OFFSET', segments=seg, profile=0.5,
                            affect='EDGES', clamp_overlap=True)
    if sub:
        me = bpy.data.meshes.new(name)
        bm.to_mesh(me)
        ob = bpy.data.objects.new(name, me)
        bpy.context.collection.objects.link(ob)
        m = ob.modifiers.new('s', 'SUBSURF')
        m.levels = m.render_levels = sub
        m.uv_smooth = 'NONE'
        out = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bpy.data.objects.remove(ob)
        bm.free()
        bm = bmesh.new()
        bm.from_mesh(out)
    if sym == "center":
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-4, plane_co=(0, 0, 0), plane_no=(0, 1, 0), clear_inner=True)
        for v in bm.verts:
            if abs(v.co.y) < 2e-4:
                v.co.y = 0
    for f in bm.faces:
        f.smooth = True
    lim = math.radians(sharp)
    for e in bm.edges:
        e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0) > lim)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for m in (mat if isinstance(mat, (list, tuple)) else [mat]):
        me.materials.append(m)
    if weighted and bevel > 0:
        ob = bpy.data.objects.new(name, me)
        bpy.context.collection.objects.link(ob)
        w = ob.modifiers.new('w', 'WEIGHTED_NORMAL')
        w.keep_sharp = True
        w.weight = 60
        out = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bpy.data.objects.remove(ob)
        me = out
    part = Part(name, me, sym, node, [Matrix(c) for c in copies], detail, glow)
    PARTS.append(part)
    return part


def _bm(verts, faces, mats=None):
    bm = bmesh.new()
    vs = [bm.verts.new(v) for v in verts]
    for i, f in enumerate(faces):
        try:
            face = bm.faces.new([vs[k] for k in f])
        except ValueError:
            continue
        if mats:
            face.material_index = mats[i]
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def place(loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    """Matrix from location, rotation in degrees (x, y, z) and scale."""
    r = [math.radians(a) for a in rot]
    m = Matrix.Translation(loc) @ Matrix.Rotation(r[2], 4, 'Z') @ Matrix.Rotation(r[1], 4, 'Y') @ Matrix.Rotation(r[0], 4, 'X')
    s = (scale,) * 3 if isinstance(scale, (int, float)) else scale
    return m @ Matrix.Diagonal((*s, 1))


def frame(origin, direction, up=(0, 0, 1)):
    """Matrix whose x axis looks along `direction`."""
    x = V(direction).normalized()
    u = V(up)
    if abs(x.dot(u)) > 0.98:
        u = V(1, 0, 0)
    y = u.cross(x).normalized()
    z = x.cross(y)
    m = Matrix((x, y, z)).transposed().to_4x4()
    m.translation = V(origin)
    return m


def cut(part, cutter_verts_faces, inner):
    """Cuts a solid (verts, faces) out of a part; the new walls get the `inner` material."""
    v, f = cutter_verts_faces
    a = bpy.data.objects.new('a', part.mesh)
    cm = bpy.data.meshes.new('c')
    bm = _bm(v, f)
    bm.to_mesh(cm)
    bm.free()
    cm.materials.append(inner)
    b = bpy.data.objects.new('b', cm)
    for o in (a, b):
        bpy.context.collection.objects.link(o)
    m = a.modifiers.new('b', 'BOOLEAN')
    m.operation, m.object, m.solver = 'DIFFERENCE', b, 'EXACT'
    m.material_mode = 'TRANSFER'
    out = bpy.data.meshes.new_from_object(a.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(a)
    bpy.data.objects.remove(b)
    part.mesh = out
    return part


def drum(cx, cz, r, y0, y1, seg=32):
    """Cutter for a wheel well."""
    v = [(cx + math.cos(2 * math.pi * k / seg) * r, y, cz + math.sin(2 * math.pi * k / seg) * r) for y in (y0, y1) for k in range(seg)]
    f = [tuple(range(seg)), tuple(range(2 * seg - 1, seg - 1, -1))] + [(k, (k + 1) % seg, (k + 1) % seg + seg, k + seg) for k in range(seg)]
    return v, f


def _glow(name, v, f, colors, sym="none", node="body", copies=()):
    me = bpy.data.meshes.new(name)
    me.from_pydata([V(p) for p in v], [], f)
    # Faces must look away from the car for the lamp to be seen.
    layer = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(colors):
        layer.data[i].color = (*[((x / 255) ** 2.2) for x in hex_rgb(c)], 1)
    for poly in me.polygons:
        poly.use_smooth = True
    part = Part(name, me, sym, node, [Matrix(c) for c in copies], 0, True)
    PARTS.append(part)
    return part


def hex_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mark(name, position, direction=(-1, 0, 0), size=1.0):
    """Named spot for the game: exhaust flames, pivots and so on."""
    MARKS[name] = (V(position), V(direction).normalized(), size)


def pivot(node, position):
    PIVOTS[node] = V(position)
