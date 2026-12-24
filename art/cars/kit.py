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


def reset():
    PARTS.clear()
    PIVOTS.clear()
    MARKS.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)


def V(*a):
    return Vector(a[0] if len(a) == 1 else a)


# ---------------------------------------------------------------- finishing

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


# ---------------------------------------------------------------- shapes

def box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.02, taper=(1, 1), top_shift=(0, 0), **kw):
    """Box; `taper` scales the top face, `top_shift` slides it."""
    x, y, z = (s / 2 for s in size)
    v = []
    for sz in (-1, 1):
        tx, ty = taper if sz > 0 else (1, 1)
        ox, oy = top_shift if sz > 0 else (0, 0)
        for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            v.append((sx * x * tx + ox, sy * y * ty + oy, sz * z))
    f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return finish(name, _bm(v, f), mat, bevel=bevel, xform=place(loc, rot), **kw)


def hull(name, points, mat, bevel=0.02, **kw):
    """Smallest solid around the points: armour plates, wedges, spikes."""
    bm = bmesh.new()
    for p in points:
        bm.verts.new(p)
    res = bmesh.ops.convex_hull(bm, input=bm.verts)
    junk = [g for g in res['geom_interior'] + res['geom_unused'] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.delete(bm, geom=list(set(junk)), context='VERTS')
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(1.5), verts=bm.verts, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return finish(name, bm, mat, bevel=bevel, **kw)


def mirrored(points):
    return [V(p) for p in points] + [V(p[0], -p[1], p[2]) for p in points]


def prism(name, outline, mat, y0, y1, bevel=0.02, shrink=1.0, **kw):
    """Side outline [(x, z)...] pushed from y0 to y1; `shrink` scales the far side around its middle."""
    n = len(outline)
    cx = sum(p[0] for p in outline) / n
    cz = sum(p[1] for p in outline) / n
    v = [(x, y0, z) for x, z in outline] + [(cx + (x - cx) * shrink, y1, cz + (z - cz) * shrink) for x, z in outline]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    return finish(name, _bm(v, f), mat, bevel=bevel, **kw)


def plate(name, corners, mat, thick=0.05, bevel=0.012, direction=None, **kw):
    """Flat (or slightly bent) polygon in space with thickness."""
    p = [V(c) for c in corners]
    n = V(direction) if direction else sum(((p[i] - p[0]).cross(p[i + 1] - p[0]) for i in range(1, len(p) - 1)), V(0, 0, 0))
    n = n.normalized() * thick / 2
    k = len(p)
    v = [q + n for q in p] + [q - n for q in p]
    bent = max(abs((q - p[0]).dot(n.normalized())) for q in p) > 0.004
    if bent:  # fold both faces along the same diagonal, otherwise the thickness varies
        f = [(0, i, i + 1) for i in range(1, k - 1)] + [(k, k + i + 1, k + i) for i in range(1, k - 1)]
    else:
        f = [tuple(range(k)), tuple(range(2 * k - 1, k - 1, -1))]
    f += [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)]
    return finish(name, _bm(v, f), mat, bevel=bevel, **kw)


def loft(name, rings, mat, caps=True, closed=True, bevel=0.0, sub=0, crease=None, **kw):
    """Skin over a list of rings with equal point counts. `crease`: {point index: 0..1} for lines along the skin."""
    n = len(rings[0])
    v = [p for r in rings for p in r]
    f = []
    m = n if closed else n - 1
    for i in range(len(rings) - 1):
        for k in range(m):
            f.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    if caps:
        f += [tuple(range(n - 1, -1, -1)), tuple((len(rings) - 1) * n + k for k in range(n))]
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in v]
    for q in f:
        bm.faces.new([vs[k] for k in q])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if sub and crease:
        layer = bm.edges.layers.float.get('crease_edge') or bm.edges.layers.float.new('crease_edge')
        index = {vert: i for i, vert in enumerate(vs)}
        for e in bm.edges:
            a, b = (index[x] for x in e.verts)
            if a % n == b % n and a % n in crease:
                e[layer] = crease[a % n]
            if a // n == b // n and a // n in (0, len(rings) - 1):
                e[layer] = max(e[layer], crease.get('ends', 0.5))
    return finish(name, bm, mat, bevel=bevel, sub=sub, **kw)


def cyl(name, a, b, r, mat, r2=None, seg=24, bevel=0.015, caps=True, **kw):
    """Cylinder or cone between two points."""
    a, b = V(a), V(b)
    m = frame(a, b - a)
    h = (b - a).length
    r2 = r if r2 is None else r2
    ring = lambda x, q: [m @ V(x, math.cos(t) * q, math.sin(t) * q) for t in (2 * math.pi * k / seg for k in range(seg))]
    kw.setdefault('angle', 40)
    return loft(name, [ring(0, r), ring(h, max(r2, 1e-4))], mat, caps=caps, bevel=bevel, **kw)


def lathe(name, profile, mat, origin=(0, 0, 0), axis=(1, 0, 0), seg=32, bevel=0.0, mats=None, squash=None, **kw):
    """Profile [(along axis, radius)...] spun around the axis. `mats`: material index per profile segment."""
    m = frame(origin, axis)
    n = len(profile)
    v = []
    for k in range(seg):
        t = 2 * math.pi * k / seg
        for x, r in profile:
            q = r * (squash(t) if squash else 1)
            v.append(m @ V(x, math.cos(t) * q, math.sin(t) * q))
    f, mi = [], []
    for k in range(seg):
        for i in range(n - 1):
            f.append((k * n + i, k * n + i + 1, ((k + 1) % seg) * n + i + 1, ((k + 1) % seg) * n + i))
            mi.append(mats[i] if mats else 0)
    kw.setdefault('angle', 40)
    return finish(name, _bm(v, f, mi), mat, bevel=bevel, **kw)


def ball(name, center, r, mat, scale=(1, 1, 1), rot=(0, 0, 0), seg=(20, 12), **kw):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg[0], v_segments=seg[1], radius=r)
    return finish(name, bm, mat, xform=place(center, rot, scale), **kw)


def ring(name, center, axis, R, r, mat, seg=28, sides=8, arc=(0, 360), flat=1.0, **kw):
    """Torus or a part of it. `flat` squeezes the tube along the axis."""
    m = frame(center, axis)
    a0, a1 = (math.radians(a) for a in arc)
    full = abs(a1 - a0 - 2 * math.pi) < 1e-3
    steps = seg if full else seg + 1
    rings = []
    for k in range(steps):
        t = a0 + (a1 - a0) * k / seg
        rings.append([m @ V(math.sin(s) * r * flat, math.cos(t) * (R + math.cos(s) * r), math.sin(t) * (R + math.cos(s) * r))
                      for s in (2 * math.pi * i / sides for i in range(sides))])
    if full:
        rings.append(rings[0])
    return loft(name, rings, mat, caps=not full, **kw)


def round_path(points, radius, steps=4):
    """Polyline with rounded corners."""
    p = [V(q) for q in points]
    out = [p[0]]
    for i in range(1, len(p) - 1):
        a, b = p[i - 1] - p[i], p[i + 1] - p[i]
        d = min(radius, a.length * 0.49, b.length * 0.49)
        s, e = p[i] + a.normalized() * d, p[i] + b.normalized() * d
        for k in range(steps + 1):
            t = k / steps
            out.append(s * (1 - t) ** 2 + p[i] * 2 * t * (1 - t) + e * t * t)
    return out + [p[-1]]


def tube(name, points, r, mat, corner=0.12, steps=4, sides=10, closed=False, caps=True, radii=None, bevel=0.0, **kw):
    """Pipe along a path; `radii` overrides the radius for every path point."""
    path = round_path(points, corner, steps) if corner else [V(q) for q in points]
    rings = []
    up = None
    for i, p in enumerate(path):
        d = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        if up is None:
            up = d.orthogonal().normalized()
        up = (up - d * up.dot(d)).normalized()
        side = d.cross(up)
        q = radii[i] if radii else r
        rings.append([p + (up * math.cos(t) + side * math.sin(t)) * q for t in (2 * math.pi * k / sides for k in range(sides))])
    if closed:
        rings.append(rings[0])
    return loft(name, rings, mat, caps=caps and not closed, bevel=bevel, **kw)


def sweep(name, path, profile, mat, up=(0, 0, 1), caps=True, bevel=0.01, **kw):
    """Flat profile [(side, height)...] moved along a path."""
    path = [V(q) for q in path]
    rings = []
    for i, p in enumerate(path):
        d = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        side = V(up).cross(d).normalized()
        top = d.cross(side)
        rings.append([p + side * a + top * b for a, b in profile])
    return loft(name, rings, mat, caps=caps, bevel=bevel, **kw)


def fender(name, cx, cz, mat, r, y_in, y_out, a0=-8, a1=188, steps=12, lip=0.06, swell=0.10, peak=90, flat=0.62, fall=0.10, front=0.0, back=0.0, sub=1, bevel=0.0, **kw):
    """Muscular wheel arch: rolled lip, short outer wall, almost flat top that runs into the body.

    r: opening radius, swell: height of the meat above the lip, peak: angle where it is thickest,
    flat: share of the width that stays level, front/back: extra height towards the nose/tail."""
    rings = []
    for k in range(steps + 1):
        t = k / steps
        deg = a0 + (a1 - a0) * t
        a = math.radians(deg)
        c, s = math.cos(a), math.sin(a)
        bulge = max(0.0, math.cos(math.radians((deg - peak) * 0.92)))
        meat = swell * (0.35 + 0.65 * bulge) + front * max(0, c) * max(0, s) + back * max(0, -c) * max(0, s)
        width = y_out - fall * (1 - bulge ** 0.5)
        inner = width - (width - y_in) * (1 - flat)
        prof = [(r, y_in), (r, width - 0.035), (r + lip * 0.3, width), (r + lip, width - 0.004), (r + lip + meat * 0.62, width - 0.055),
                (r + lip + meat * 0.98, width - 0.17), (r + lip + meat * 1.04, (inner + width) / 2 - 0.05), (r + lip + meat * 0.92, y_in)]
        rings.append([(cx + c * q, y, cz + s * q) for q, y in prof])
    return loft(name, rings, mat, bevel=bevel, sub=sub, crease={0: 1, 1: .9, 2: .55, 3: .8, 4: .25, 7: 1, 'ends': .85} if sub else None, **kw)


def spike(name, base, tip, r, mat, sides=6, **kw):
    """Double-ended steel spike with a wide middle, like a crystal."""
    a, b = V(base), V(tip)
    mid = a.lerp(b, 0.34)
    m = frame(mid, b - a)
    ringp = [m @ V(0, math.cos(t) * r, math.sin(t) * r) for t in (2 * math.pi * k / sides for k in range(sides))]
    return hull(name, [a, b, *ringp], mat, bevel=kw.pop('bevel', 0.008), seg=1, **kw)


def bolts(name, spots, r, mat, **kw):
    """Dome bolts; spots: [(position, normal)...]. All of them share one painted bolt."""
    first, *rest = spots
    base = frame(first[0], first[1])
    prof = [(-0.3 * r, r), (0.25 * r, r), (0.62 * r, 0.66 * r), (0.78 * r, 0.0001)]
    copies = [frame(p, n) @ base.inverted() for p, n in rest]
    return lathe(name, prof, mat, origin=first[0], axis=first[1], seg=8, copies=copies, detail=kw.pop('detail', 1.2), **kw)


def link(name, center, along, flat, size, wire, mat, copies=(), **kw):
    """One oval chain link."""
    m = frame(center, along, flat)
    path = []
    for k in range(8):
        t = 2 * math.pi * (k + 0.5) / 8
        x, z = math.cos(t) * size * 0.5, math.sin(t) * size * 0.5
        path.append(m @ V(x + math.copysign(size * 0.3, x) if abs(x) > 1e-6 else x, 0, z))
    return tube(name, path, wire, mat, corner=0, sides=4, closed=True, copies=copies, **kw)


def chain(name, points, size, wire, mat, **kw):
    """Hanging or wrapped chain: links along the path, every second one turned."""
    pts = [V(p) for p in points]
    step = size * 1.02
    spots, carry = [], step / 2
    for a, b in zip(pts, pts[1:]):
        d = b - a
        while carry <= d.length:
            spots.append((a + d.normalized() * carry, d.normalized()))
            carry += step
        carry -= d.length
    frames = []
    for i, (p, d) in enumerate(spots):
        ref = d.orthogonal() if abs(d.z) > 0.95 else V(0, 0, 1)
        up = ref if i % 2 else d.cross(ref)
        frames.append(frame(p, d, up))
    base = frames[0]
    return link(name, base.translation, base.col[0].to_3d(), base.col[2].to_3d(), size, wire, mat,
                copies=[f @ base.inverted() for f in frames[1:]], detail=kw.pop('detail', 1.3), **kw)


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


def lamp(name, corners, color, rim, push=0.02, inset=0.78, out=None, **kw):
    """Glowing panel: bright middle, coloured edge. Painted with vertex colours, not with the texture."""
    p = [V(c) for c in corners]
    n = sum(((p[i] - p[0]).cross(p[i + 1] - p[0]) for i in range(1, len(p) - 1)), V(0, 0, 0)).normalized()
    mid = sum(p, V(0, 0, 0)) / len(p)
    if n.dot(V(out) if out else V(mid.x, mid.y * 0.2, 0)) < 0:
        p.reverse()
        n = -n
    k = len(p)
    v = [q + n * push for q in p] + [mid + (q - mid) * inset + n * push * 1.2 for q in p]
    f = [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)] + [tuple(range(k, 2 * k))]
    return _glow(name, v, f, [rim] * k + [color] * k, **kw)


def eye(name, quad, frame_mat, color, rim, depth=0.25, border=0.045, out=None, **kw):
    """Framed light: dark housing around a glowing panel. quad: four corners of the housing face."""
    p = [V(c) for c in quad]
    n = (p[1] - p[0]).cross(p[2] - p[0]).normalized()
    mid = sum(p, V(0, 0, 0)) / 4
    if n.dot(V(out) if out else V(mid.x, mid.y * 0.2, 0)) < 0:
        n = -n
    p = [q - n * (q - mid).dot(n) for q in p]  # keep it flat
    hull(name + '_box', p + [q - n * depth for q in p], frame_mat, bevel=0.014, **kw)
    inner = []
    for i, q in enumerate(p):
        a, b = (p[i - 1] - q).normalized(), (p[(i + 1) % 4] - q).normalized()
        inner.append(q + (a + b) * border)
    return lamp(name, inner, color, rim, push=0.006, out=n, **{k: v for k, v in kw.items() if k in ('sym', 'node', 'copies')})


def bulb(name, center, axis, r, color, rim, seg=16, dome=0.25, **kw):
    """Round glowing lens."""
    m = frame(center, axis)
    v = [m @ V(r * dome, 0, 0)]
    c = [color]
    for q, h, col in ((0.62, 0.8, color), (1.0, 0.0, rim)):
        for i in range(seg):
            t = 2 * math.pi * i / seg
            v.append(m @ V(r * dome * h, math.cos(t) * r * q, math.sin(t) * r * q))
            c.append(col)
    f = [(0, 1 + i, 1 + (i + 1) % seg) for i in range(seg)]
    f += [(1 + i, 1 + seg + i, 1 + seg + (i + 1) % seg, 1 + (i + 1) % seg) for i in range(seg)]
    return _glow(name, v, f, c, **kw)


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


def beam(name, a, b, w, h, mat, up=(0, 0, 1), taper=1.0, bevel=0.02, **kw):
    """Box between two points: w is its thickness sideways, h along `up`."""
    m = frame(a, V(b) - V(a), up)
    n = (V(b) - V(a)).length
    pts = [m @ V(0, sy * w / 2, sz * h / 2) for sy in (-1, 1) for sz in (-1, 1)]
    pts += [m @ V(n, sy * w / 2 * taper, sz * h / 2 * taper) for sy in (-1, 1) for sz in (-1, 1)]
    return hull(name, pts, mat, bevel=bevel, **kw)


def side_offset(path, d):
    """Side path [(x, z)...] moved by d along its own normal; a path that runs backwards over a wheel moves up."""
    out = []
    for i, (x, z) in enumerate(path):
        ns = []
        for (ax, az), (bx, bz) in ((path[max(i - 1, 0)], path[max(i, 1)]), (path[min(i, len(path) - 2)], path[min(i + 1, len(path) - 1)])):
            q = Vector((bz - az, ax - bx)).normalized()
            ns.append(q)
        n = (ns[0] + ns[1]).normalized()
        k = d / max(0.6, n.dot(ns[0]))
        out.append((x + n.x * k, z + n.y * k))
    return out


def guard(name, path, y0, y1, mat, thick=0.06, drop=0.03, bevel=0.016, **kw):
    """Folded sheet-metal mudguard: side path [(x, z)...] with a width from y0 to y1."""
    low, edge, under = side_offset(path, -thick), side_offset(path, -drop), side_offset(path, -drop - thick)
    rings = [[(*a[:1], y0, a[1]), (e[0], y1, e[1]), (u[0], y1, u[1]), (b[0], y0, b[1])] for a, b, e, u in zip(path, low, edge, under)]
    return loft(name, rings, mat, bevel=bevel, **kw)


def dots(name, spots, r, mat, **kw):
    """Flat round holes."""
    first, *rest = spots
    base = frame(first[0], first[1])
    return lathe(name, [(0.0, r), (0.004, r * 0.96), (0.004, 0.0001)], mat, origin=first[0], axis=first[1], seg=8,
                 copies=[frame(p, n) @ base.inverted() for p, n in rest], detail=kw.pop('detail', 0.6), **kw)
