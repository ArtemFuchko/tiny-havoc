"""Preview renders of the painted model, from the same angle as the concept and from the game camera."""
import math

import bpy
from mathutils import Matrix, Vector

from bodywork import HUBS, SHIFT
from kit import MIRROR, PARTS
from paint import MATERIALS, SAMPLES, glow_material, show


def _link(mesh, matrix=Matrix()):
    ob = bpy.data.objects.new(mesh.name, mesh)
    ob.matrix_world = matrix
    bpy.context.collection.objects.link(ob)
    return ob


def every_placement(part):
    """All matrices at which a part is visible."""
    if part.node in SHIFT:
        out = []
        for h in HUBS:
            if h['kind'] == part.node:
                seat = Matrix.Translation(h['pos']) @ Matrix.Rotation(h['camber'], 4, 'X') @ Matrix.Translation((0, -SHIFT[part.node], 0))
                out += [seat @ m for m in [Matrix(), *part.copies]]
        return out + [MIRROR @ m for m in out]
    out = [Matrix(), *part.copies]
    if part.node.endswith('_left'):
        return out + [MIRROR @ m for m in out]
    if part.sym != 'none':
        out += [MIRROR @ m for m in out]
    return out


def stage():
    for part in PARTS:
        if part.glow:
            part.mesh.materials.clear()
            part.mesh.materials.append(glow_material())
        for m in every_placement(part):
            _link(part.mesh, m)
    ground = bpy.data.meshes.new('ground')
    ground.from_pydata([(-40, -40, 0), (40, -40, 0), (40, 40, 0), (-40, 40, 0)], [], [(0, 1, 2, 3)])
    mat = bpy.data.materials.new('ground')
    mat.use_nodes = True
    mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.55, 0.55, 0.6, 1)
    ground.materials.append(mat)
    _link(ground)
    world = bpy.data.worlds.new('w')
    bpy.context.scene.world = world
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value = (0.75, 0.8, 0.9, 1)
    world.node_tree.nodes['Background'].inputs[1].default_value = 0.75
    sun = bpy.data.lights.new('sun', 'SUN')
    sun.energy, sun.angle = 2.6, 0.12
    o = bpy.data.objects.new('sun', sun)
    o.rotation_euler = (math.radians(42), math.radians(-14), math.radians(-28))
    bpy.context.collection.objects.link(o)


VIEWS = {'front': ((7.4, 5.6, 3.7), (0.05, 0.0, 0.95), 33), 'back': ((-8.2, 4.2, 5.4), (0, 0, 0.8), 34), 'game': ((-14.0, 0.0, 9.2), (0.5, 0, 0.6), 22),
         'side': ((0, 11, 1.6), (0, 0, 1.0), 32), 'top': ((0.01, 0, 12), (0, 0, 0), 32), 'nose': ((10, 0.0, 2.2), (0, 0, 1.0), 26)}


def shoot(path, view='front', size=(900, 640), spp=12):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = spp
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 3
    s.cycles.use_adaptive_sampling = True
    s.view_settings.view_transform = 'Standard'
    s.render.resolution_x, s.render.resolution_y = size
    eye, at, fov = VIEWS[view]
    cam = bpy.data.cameras.new('c')
    top = max((m @ v.co).z for part in PARTS for m in every_placement(part)[:1] for v in part.mesh.vertices)
    if view in ('front', 'back') and top > 2.75:  # tall cars need a wider look
        at, fov = (at[0], at[1], at[2] + (top - 2.6) * 0.42), fov * (1 + (top - 2.7) * 0.22)
    cam.angle = math.radians(fov)
    ob = bpy.data.objects.new('c', cam)
    ob.location = eye
    d = Vector(at) - Vector(eye)
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(ob)
    s.camera = ob
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)
