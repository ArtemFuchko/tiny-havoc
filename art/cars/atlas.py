"""Atlas: unwraps every part into one square and bakes the paint into pictures."""
import math

import bpy
import bmesh
import numpy as np
from mathutils import Matrix

import paint
from bodywork import SHIFT
from kit import PARTS, V
from pack import flat_area, pack
from studio import every_placement

APART = 0.09  # metres of room around every part, twice of that is more than the drawn edges look around
FAINT = {'black': 0.45, 'dark': 0.8, 'glass': 0.8}


def lay_out(seen):
    """One object per part, all unwrapped into the same square. Hidden faces get no room."""
    obs = {}
    for part in PARTS:
        if part.glow:
            continue
        ob = bpy.data.objects.new('bake_' + part.name, part.mesh)
        bpy.context.collection.objects.link(ob)
        me = part.mesh
        while me.uv_layers:
            me.uv_layers.remove(me.uv_layers[0])
        me.uv_layers.new(name='atlas')
        me.polygons.foreach_set('select', seen[id(part)])
        flags = np.zeros(len(me.vertices), bool)
        for poly, s in zip(me.polygons, seen[id(part)]):
            if s:
                flags[list(poly.vertices)] = True
        me.vertices.foreach_set('select', flags)
        me.edges.foreach_set('select', np.zeros(len(me.edges), bool))
        obs[id(part)] = ob
    bpy.ops.object.select_all(action='DESELECT')
    for ob in obs.values():
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
    bpy.context.scene.tool_settings.mesh_select_mode = (False, False, True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(52), island_margin=0.0, area_weight=0.2, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    pieces = [q for part in PARTS if not part.glow for q in _islands(part, seen[id(part)])]
    for (me, loops, _), (a, dx, dy, k) in zip(pieces, pack([q[2] for q in pieces])):
        layer = me.uv_layers[0].uv
        uv = np.array([layer[i].vector for i in loops])
        c, s = math.cos(a), math.sin(a)
        uv = uv @ np.array([[c, s], [-s, c]])
        uv = (uv - uv.min(0)) * k + (dx, dy)
        for i, q in zip(loops, uv):
            layer[i].vector = q
    return obs


def _islands(part, seen):
    """Pieces of the unwrapped part in real size times the detail they deserve: (mesh, loop numbers, triangles)."""
    me = part.mesh
    bm = bmesh.new()
    bm.from_mesh(me)
    layer = bm.loops.layers.uv[0]
    bm.faces.ensure_lookup_table()
    bm.faces.index_update()
    done, found = set(), []
    for f in bm.faces:
        if f.index in done or not seen[f.index]:
            continue
        island, stack = [], [f]
        done.add(f.index)
        while stack:
            g = stack.pop()
            island.append(g)
            for lo in g.loops:
                for other in lo.edge.link_faces:
                    if other.index in done or not seen[other.index]:
                        continue
                    same = 0
                    for a in other.loops:
                        if a.vert in lo.edge.verts:
                            b = next(x for x in g.loops if x.vert == a.vert)
                            same += (a[layer].uv - b[layer].uv).length < 1e-6
                    if same == 2:
                        done.add(other.index)
                        stack.append(other)
        found.append([g.index for g in island])
    uv = np.array([lo[layer].uv[:] for g in bm.faces for lo in g.loops]) if bm.faces else np.zeros((0, 2))
    bm.free()
    out = []
    for island in found:
        polys = [me.polygons[i] for i in island]
        tri = np.array([(p.loop_start, p.loop_start + j, p.loop_start + j + 1) for p in polys for j in range(1, p.loop_total - 1)])
        flat = flat_area(uv[tri])
        real = sum(p.area for p in polys)
        k = math.sqrt(real / flat) if flat > 1e-12 else 1.0
        big = max(polys, key=lambda p: p.area)
        k *= part.detail * FAINT.get(me.materials[min(big.material_index, len(me.materials) - 1)].name, 1.0)
        n = sum((p.normal * p.area for p in polys), V(0, 0, 0))
        if part.node == 'body' and n.length > 1e-9 and n.normalized().z < -0.6:
            k *= 0.45
        loops = [i for p in polys for i in p.loop_indices]
        uv[loops] *= k
        out.append((me, loops, uv[tri]))
    for p in me.polygons:
        if not seen[p.index]:
            uv[list(p.loop_indices)] = 0
    me.uv_layers[0].uv.foreach_set('vector', uv.astype(np.float32).ravel())
    return out


def add_occluders():
    """Twins and copies only throw soft shadows while the originals are painted."""
    ground = bpy.data.meshes.new('ground')
    ground.from_pydata([(-30, -30, -0.02), (400, -30, -0.02), (400, 30, -0.02), (-30, 30, -0.02)], [], [(0, 1, 2, 3)])
    bpy.context.collection.objects.link(bpy.data.objects.new('ground', ground))
    for part in PARTS:
        places = every_placement(part)
        if part.node not in SHIFT:
            places = places[1:]
        else:
            places += part.copies
        if part.glow:
            places = every_placement(part)
        for m in places:
            ob = bpy.data.objects.new('twin', part.mesh)
            ob.matrix_world = m
            bpy.context.collection.objects.link(ob)


def join_far_ones(obs):
    """Blender prepares the whole scene again for every object it bakes. Parts that lie apart become one object, so there are dozens of them instead of hundreds.
    Parts that nearly touch stay apart: the drawn edges look only at their own object."""
    groups = []  # the boxes of the parts in each group, and the parts
    for ob in sorted(obs.values(), key=lambda ob: -len(ob.data.polygons)):
        ob.data = ob.data.copy()  # its twins keep the old one
        co = np.empty(len(ob.data.vertices) * 3, np.float32)
        ob.data.vertices.foreach_get('co', co)
        co = co.reshape(-1, 3)
        lo, hi = co.min(0) - APART, co.max(0) + APART
        for los, his, members in groups:
            if not np.any(np.all((np.array(los) < hi) & (np.array(his) > lo), axis=1)):
                break
        else:
            los, his, members = [], [], []
            groups.append((los, his, members))
        los.append(lo)
        his.append(hi)
        members.append(ob)
    whole = []
    for _, _, members in groups:
        bpy.ops.object.select_all(action='DESELECT')
        for ob in members:
            ob.select_set(True)
        bpy.context.view_layer.objects.active = members[0]
        if len(members) > 1:
            bpy.ops.object.join()
        whole.append(members[0])
    return whole


def spread(px, known, steps):
    """Grows the colours of every piece a few pixels outwards, then fills the rest with soft averages."""
    px = np.where(known[..., None], px, 0).astype(np.float32)
    known = known.copy()
    for _ in range(steps):
        total, count = np.zeros_like(px), np.zeros(known.shape, np.float32)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            near = np.roll(known, (dy, dx), (0, 1))
            total += np.roll(px, (dy, dx), (0, 1)) * near[..., None]
            count += near
        grow = ~known & (count > 0)
        px[grow] = total[grow] / count[grow][:, None]
        known |= grow
    levels = [(px * known[..., None], known.astype(np.float32))]
    while levels[-1][1].shape[0] % 2 == 0:
        c, w = levels[-1]
        n = w.shape[0] // 2
        levels.append((c.reshape(n, 2, n, 2, 3).sum((1, 3)), w.reshape(n, 2, n, 2).sum((1, 3))))
    c, w = levels[-1]
    mean = c.sum((0, 1)) / max(w.sum(), 1e-6)
    fill = np.where(w[..., None] > 0, c / np.maximum(w, 1e-6)[..., None], mean)
    for c, w in reversed(levels[:-1]):
        fill = fill.repeat(2, 0).repeat(2, 1)
        fill = np.where(w[..., None] > 0, c / np.maximum(w, 1e-6)[..., None], fill)
    return fill


def bake(obs, what, size, spp):
    """Bakes 'color' or 'data' of all objects into one picture and returns it as an array of bytes."""
    img = bpy.data.images.new(what, size, size, alpha=True, float_buffer=False)
    img.generated_color = (0, 0, 0, 0)
    img.colorspace_settings.name = 'sRGB' if what == 'color' else 'Non-Color'
    for mat in paint.MATERIALS.values():
        if 'ports' not in mat:
            continue
        paint.show(mat, what)
        t = mat.node_tree
        node = t.nodes.get('bake') or t.nodes.new('ShaderNodeTexImage')
        node.name, node.image = 'bake', img
        for n in t.nodes:
            n.select = False
        node.select = True
        t.nodes.active = node
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = spp
    s.cycles.use_adaptive_sampling = False
    s.cycles.max_bounces = 0
    s.render.use_persistent_data = True
    bpy.ops.object.select_all(action='DESELECT')
    for ob in obs:
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type='EMIT', use_clear=False, margin=0)  # Blender's own margin runs over the neighbours
    px = np.empty(size * size * 4, np.float32)
    img.pixels.foreach_get(px)
    px = px.reshape(size, size, 4)[::-1]
    return (np.clip(spread(px[..., :3], px[..., 3] > 0.5, size // 512 + 1), 0, 1) * 255 + 0.5).astype(np.uint8)
