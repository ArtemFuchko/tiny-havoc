"""Painter: materials that look like a hand-painted collectable toy.

Every surface gets soft shadows in the corners, light edges, chips, scratches, dirt and, if asked, rust.
A material can show three things: the finished colour, the data map (paint mask, roughness, metal) or a preview."""
import math

import bpy
from mathutils import Euler, Vector

from kit import hex_rgb

SAMPLES = {'ao': 8}
MATERIALS = {}


def lin(h):
    return tuple(((c / 255) / 12.92 if c / 255 <= 0.04045 else ((c / 255 + 0.055) / 1.055) ** 2.4) for c in hex_rgb(h))


class Graph:
    """Tiny language for shader nodes: every method returns a socket."""

    def __init__(self, mat):
        self.t = mat.node_tree
        self.t.nodes.clear()
        self.cache = {}
        g = self.node('ShaderNodeNewGeometry')
        self.pos, self.normal = g.outputs['Position'], g.outputs['Normal']

    def node(self, kind, **props):
        n = self.t.nodes.new(kind)
        for k, v in props.items():
            setattr(n, k, v)
        return n

    def put(self, socket, value):
        if isinstance(value, bpy.types.NodeSocket):
            self.t.links.new(value, socket)
        elif isinstance(value, str):
            socket.default_value = (*lin(value), 1)
        elif isinstance(value, (tuple, list)) and len(value) == 3 and socket.type == 'RGBA':
            socket.default_value = (*value, 1)
        else:
            socket.default_value = value

    def math(self, op, a, b=0.0, c=0.0, clamp=False):
        n = self.node('ShaderNodeMath', operation=op, use_clamp=clamp)
        for s, v in zip(n.inputs, (a, b, c)):
            self.put(s, v)
        return n.outputs[0]

    def add(self, a, b): return self.math('ADD', a, b)
    def sub(self, a, b): return self.math('SUBTRACT', a, b)
    def mul(self, a, b): return self.math('MULTIPLY', a, b)
    def max(self, a, b): return self.math('MAXIMUM', a, b)
    def min(self, a, b): return self.math('MINIMUM', a, b)
    def abs(self, a): return self.math('ABSOLUTE', a)
    def inv(self, a): return self.math('SUBTRACT', 1.0, a)
    def pow(self, a, b): return self.math('POWER', a, b)

    def smooth(self, lo, hi, x):
        n = self.node('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP')
        self.put(n.inputs['Value'], x)
        n.inputs['From Min'].default_value, n.inputs['From Max'].default_value = lo, hi
        return n.outputs[0]

    def mix(self, fac, a, b, mode='MIX'):
        n = self.node('ShaderNodeMix', data_type='RGBA', blend_type=mode, clamp_factor=True)
        self.put(n.inputs[0], fac)
        self.put(n.inputs[6], a)
        self.put(n.inputs[7], b)
        return n.outputs[2]

    def scale(self, color, k):
        return self.mix(1.0, color, self.grey(k), 'MULTIPLY')

    def grey(self, v):
        n = self.node('ShaderNodeCombineColor')
        for s in n.inputs:
            self.put(s, v)
        return n.outputs[0]

    def rgb(self, r, g, b):
        n = self.node('ShaderNodeCombineColor')
        for s, v in zip(n.inputs, (r, g, b)):
            self.put(s, v)
        return n.outputs[0]

    def split(self, vec):
        key = ('split', vec.as_pointer())
        if key not in self.cache:
            n = self.node('ShaderNodeSeparateXYZ')
            self.put(n.inputs[0], vec)
            self.cache[key] = n.outputs
        return self.cache[key]

    def vec(self, x, y, z):
        n = self.node('ShaderNodeCombineXYZ')
        for s, v in zip(n.inputs, (x, y, z)):
            self.put(s, v)
        return n.outputs[0]

    def stretched(self, sx, sy, sz, rot=(0, 0, 0)):
        n = self.node('ShaderNodeMapping')
        self.put(n.inputs['Vector'], self.pos)
        n.inputs['Rotation'].default_value = [math.radians(a) for a in rot]
        n.inputs['Scale'].default_value = (sx, sy, sz)
        return n.outputs[0]

    def noise(self, scale, detail=4.0, rough=0.55, vec=None, offset=0.0, warp=0.0):
        n = self.node('ShaderNodeTexNoise', noise_dimensions='4D')
        self.put(n.inputs['Vector'], vec or self.pos)
        n.inputs['W'].default_value = offset
        n.inputs['Scale'].default_value = scale
        n.inputs['Detail'].default_value = detail
        n.inputs['Roughness'].default_value = rough
        n.inputs['Distortion'].default_value = warp
        return n.outputs[0]

    def voronoi(self, scale, vec=None, feature='F1', out='Distance'):
        n = self.node('ShaderNodeTexVoronoi', feature=feature)
        self.put(n.inputs['Vector'], vec or self.pos)
        n.inputs['Scale'].default_value = scale
        return n.outputs[out]

    def ao(self, distance, inside=False, local=False):
        key = ('ao', distance, inside, local)
        if key not in self.cache:
            n = self.node('ShaderNodeAmbientOcclusion', inside=inside, only_local=local, samples=SAMPLES['ao'])
            n.inputs['Distance'].default_value = distance
            self.cache[key] = n.outputs['AO']
        return self.cache[key]

    def image(self, img, u, v):
        n = self.node('ShaderNodeTexImage', extension='EXTEND', interpolation='Cubic')
        n.image = img
        self.put(n.inputs[0], self.vec(u, v, 0.0))
        return n.outputs[0]


def _view_weights(g):
    """Which drawing covers this point: top, side, front or rear."""
    nx, ny, nz = g.split(g.normal)
    top = g.math('GREATER_THAN', nz, 0.55)
    side = g.math('GREATER_THAN', g.abs(ny), g.abs(nx))
    front = g.math('GREATER_THAN', nx, 0.0)
    return top, side, front


def _sheet(g, sheet, kind):
    """Colour of the livery drawings at this point."""
    x, y, z = g.split(g.pos)
    y = g.abs(y)
    top, side, front = _view_weights(g)

    def look(view, a, b):
        w, h = sheet.size[view]
        ox, oy = sheet.origin[view]
        return g.image(sheet.images[view][kind], g.math('DIVIDE', g.sub(a, ox), w), g.math('DIVIDE', g.sub(b, oy), h))

    fr = g.mix(front, look('rear', y, z), look('front', y, z))
    return g.mix(top, g.mix(side, fr, look('side', x, z)), look('top', x, y))


def surface(name, color, rough=0.35, metal=0.0, paint=False, sheet=None, edge=0.55, edge_color=None, wear=0.35, wear_color='#9b97a0', rust=0.0,
            dirt=0.35, dirt_color='#4a3527', tone=0.12, scratch=0.35, shade=1.0, shadow='#2a2030', custom=None, gradient=0.10, wear_metal=0.6, wheel=False, chrome=0.0):
    """Creates (once) a painted material. `custom(graph, base)` may replace the base colour."""
    if name in MATERIALS:
        return MATERIALS[name]
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    g = Graph(mat)
    nx, ny, nz = g.split(g.normal)
    x, y, z = g.split(g.pos)
    base = g.mix(0.0, color, color)
    mask = 1.0 if paint else 0.0
    lines = None
    if sheet:
        base = _sheet(g, sheet, 'color')
        data = g.node('ShaderNodeSeparateColor')
        g.put(data.inputs[0], _sheet(g, sheet, 'data'))
        mask, lines, lights = data.outputs
    if custom:
        base = custom(g, base)
        if isinstance(base, tuple):
            base, mask = base

    if chrome:
        # Painted reflections: bright sky, dark horizon, grey ground.
        ramp = g.node('ShaderNodeValToRGB')
        wobble = g.add(nz, g.mul(g.sub(g.noise(3.0, 1.0), 0.5), 0.35))
        g.put(ramp.inputs[0], g.add(g.mul(wobble, 0.5), 0.5))
        e = ramp.color_ramp.elements
        stops = [(0.0, '#5b5964'), (0.26, '#c3c1cc'), (0.42, '#8d8a98'), (0.50, '#45424f'), (0.57, '#a9a7b4'), (0.68, '#ffffff'), (0.86, '#d6d8e4'), (1.0, '#ffffff')]
        while len(e) < len(stops):
            e.new(0.5)
        for el, (p, c) in zip(e, stops):
            el.position, el.color = p, (*lin(c), 1)
        base = g.mix(chrome, base, g.mix(1.0, base, ramp.outputs[0], 'MULTIPLY'))

    # Uneven hand-painted tone
    broad = g.noise(1.6, 3.0, 0.5, offset=1.0)
    brush = g.noise(5.0, 5.0, 0.6, vec=g.stretched(1.0, 2.4, 2.4, (0, 0, 14)), offset=2.0)
    base = g.scale(base, g.add(1.0, g.mul(g.sub(g.add(g.mul(broad, 0.6), g.mul(brush, 0.4)), 0.5), tone * 2.6)))
    if gradient:
        base = g.scale(base, g.add(1.0 - gradient * 0.4, g.mul(nz, gradient)))
        if not wheel:
            base = g.scale(base, g.add(0.70, g.mul(g.smooth(0.15, 1.25, z), 0.34)))
    if lines is not None:
        base = g.mix(g.mul(lines, 0.86), base, '#17121c')
        base = g.mix(g.mul(lights, 0.16), base, '#ffffff')

    # Light, worn edges
    near = g.inv(g.ao(0.045, inside=True, local=True))
    wide = g.inv(g.ao(0.13, inside=True, local=True))
    line = g.smooth(0.10, 0.30, near)
    uneven = g.smooth(0.30, 0.62, g.noise(6.0, 4.0, 0.6, offset=5.0))
    tint = edge_color or None
    lighter = g.mix(0.8, base, tint or '#ffffff')
    base = g.mix(g.min(1.0, g.mul(g.mul(line, edge), g.add(0.65, g.mul(uneven, 0.75)))), base, lighter)
    worn = 0.0
    if wear:
        # Chips sit on the edges only and have a crisp dark outline.
        close = g.inv(g.ao(0.05, inside=True, local=True))
        chip = g.noise(9.0, 5.0, 0.62, offset=9.0)
        amount = g.add(g.mul(g.smooth(0.2, 0.5, close), 0.42), g.mul(chip, 0.8))
        level = 0.99 - wear * 0.36
        worn = g.smooth(level, level + 0.015, amount)
        rim = g.sub(g.smooth(level - 0.014, level - 0.004, amount), worn)
        base = g.mix(g.mul(rim, 0.5), base, '#1d1418')
        inner = g.mix(g.smooth(0.42, 0.6, g.noise(17.0, 2.0, offset=3.0)), wear_color, '#8a4a26')
        base = g.mix(worn, base, inner)
        mask = g.mul(mask, g.inv(worn))
    if scratch:
        cuts = None
        for i, (rot, off) in enumerate((((0, 12, 22), 1.0), ((0, -30, -48), 4.0), ((20, 0, 78), 7.0))):
            along = Euler([math.radians(a) for a in rot]).to_matrix().inverted() @ Vector((1, 0, 0))
            facing = g.abs(g.add(g.mul(nx, along.x), g.add(g.mul(ny, along.y), g.mul(nz, along.z))))
            s = g.noise(2.4, 0.0, 0.3, vec=g.stretched(0.35, 15.0, 15.0, rot), offset=off)
            gate = g.mul(g.smooth(0.60, 0.66, g.noise(1.9, 1.0, offset=off + 20)), g.smooth(0.55, 0.30, facing))
            one = g.mul(g.sub(g.smooth(0.60, 0.61, s), g.smooth(0.615, 0.63, s)), gate)
            cuts = one if cuts is None else g.max(cuts, one)
        base = g.mix(g.mul(cuts, scratch), base, g.mix(0.75, base, '#ffffff'))
    rusty = 0.0
    if rust:
        field = g.add(g.mul(g.noise(2.6, 9.0, 0.68, offset=12.0), 1.0), g.add(g.mul(g.smooth(0.15, 0.5, wide), 0.10), g.mul(g.inv(g.ao(0.3)), 0.18)))
        rusty = g.smooth(0.80 - rust * 0.36, 0.835 - rust * 0.36, field)
        ramp = g.node('ShaderNodeValToRGB')
        g.put(ramp.inputs[0], g.noise(7.0, 8.0, 0.7, offset=15.0))
        e = ramp.color_ramp.elements
        stops = [(0.28, '#2b1510'), (0.44, '#5e2a14'), (0.56, '#97441a'), (0.70, '#c96a2a')]
        while len(e) < len(stops):
            e.new(0.5)
        for el, (p, c) in zip(e, stops):
            el.position, el.color = p, (*lin(c), 1)
        base = g.mix(g.mul(rusty, 0.92), base, ramp.outputs[0])
        base = g.mix(g.mul(g.mul(line, rusty), 0.35), base, '#f0b27a')
        mask = g.mul(mask, g.inv(rusty))
    if dirt:
        low = g.inv(g.smooth(0.12, 1.0, z)) if not wheel else 0.35
        spots = g.noise(4.2, 7.0, 0.65, offset=30.0)
        mud = g.smooth(0.62, 0.86, g.add(g.mul(low, 0.42), g.mul(spots, 0.72)))
        base = g.mix(g.mul(mud, dirt), base, dirt_color)

    # Soft shadows between the parts
    if shade:
        big = g.ao(0.55)
        small = g.ao(0.09)
        occ = g.mul(g.pow(big, 1.15), g.add(0.35, g.mul(small, 0.65)))
        base = g.mix(g.mul(g.inv(occ), shade), base, g.mix(1.0, base, shadow, 'MULTIPLY'))

    r = g.add(rough, 0.0)
    if wear:
        r = g.add(r, g.mul(worn, 0.15))
    if rust:
        r = g.add(r, g.mul(rusty, 0.85 - rough))
    m = g.mul(metal, 1.0)
    if wear and wear_metal:
        m = g.max(m, g.mul(worn, wear_metal))
    if rust:
        m = g.mul(m, g.inv(rusty))

    probe = g.node('ShaderNodeEmission')
    g.put(probe.inputs[0], g.rgb(near, line, wide))
    color_out = g.node('ShaderNodeEmission')
    g.put(color_out.inputs[0], base)
    data_out = g.node('ShaderNodeEmission')
    g.put(data_out.inputs[0], g.rgb(mask, g.math('MINIMUM', r, 1.0), m))
    full = g.node('ShaderNodeBsdfPrincipled')
    g.put(full.inputs['Base Color'], base)
    g.put(full.inputs['Roughness'], r)
    g.put(full.inputs['Metallic'], m)
    out = g.node('ShaderNodeOutputMaterial')
    mat['ports'] = {'probe': probe.name, 'color': color_out.name, 'data': data_out.name, 'preview': full.name, 'out': out.name}
    MATERIALS[name] = mat
    show(mat, 'preview')
    return mat


def show(mat, what):
    """Switches a material between 'color', 'data' and 'preview'."""
    p = mat['ports']
    t = mat.node_tree
    t.links.new(t.nodes[p[what]].outputs[0], t.nodes[p['out']].inputs[0])


def glow_material():
    if 'glow' in MATERIALS:
        return MATERIALS['glow']
    mat = bpy.data.materials.new('glow')
    mat.use_nodes = True
    t = mat.node_tree
    t.nodes.clear()
    a = t.nodes.new('ShaderNodeVertexColor')
    a.layer_name = 'Color'
    e = t.nodes.new('ShaderNodeEmission')
    e.inputs[1].default_value = 1.6
    o = t.nodes.new('ShaderNodeOutputMaterial')
    t.links.new(a.outputs[0], e.inputs[0])
    t.links.new(e.outputs[0], o.inputs[0])
    MATERIALS['glow'] = mat
    return mat


# ---------------------------------------------------------------- shared surfaces

def steel(name='steel', color='#77747f', **kw):
    return surface(name, color, **{**dict(rough=0.42, metal=0.75, edge=0.9, wear=0.25, wear_color='#c9c7d0', scratch=0.55, tone=0.2, dirt=0.25, rust=0.10), **kw})


def dark(name='dark', color='#33313a', **kw):
    """Black plastic and painted iron: splitters, frames, struts."""
    return surface(name, color, **{**dict(rough=0.55, edge=0.45, edge_color='#b9a9a4', wear=0.33, wear_color='#a08a80', tone=0.16, scratch=0.3), **kw})


def black(name='black', color='#15131a', **kw):
    """Openings, wheel wells, things behind grilles."""
    return surface(name, color, **{**dict(rough=0.85, edge=0.15, wear=0.0, scratch=0.0, tone=0.1, dirt=0.15), **kw})


def rubber(name='rubber', color='#35323a', **kw):
    return surface(name, color, **{**dict(rough=0.86, edge=0.5, edge_color='#8a8288', wear=0.0, scratch=0.12, tone=0.2, dirt=0.3, wheel=True), **kw})


def chrome(name='chrome', **kw):
    return surface(name, '#ffffff', **{**dict(rough=0.16, metal=0.55, edge=0.7, wear=0.12, wear_color='#9a5a30', scratch=0.25, tone=0.06, dirt=0.12, chrome=1.0, gradient=0.0), **kw})


def gold(name='gold', color='#c98f35', **kw):
    return surface(name, color, **{**dict(rough=0.34, metal=0.7, edge=0.7, edge_color='#ffcf7a', wear=0.22, wear_color='#7a4a1e', scratch=0.4, tone=0.22, dirt=0.25), **kw})


def glass(name='glass', color='#23242e', **kw):
    def streaks(g, base):
        x, y, z = g.split(g.pos)
        d = g.add(g.mul(x, 0.8), g.add(g.mul(z, 1.5), g.mul(y, 0.9)))
        wave = g.math('FRACT', g.mul(d, 0.62))
        band = g.mul(g.smooth(0.42, 0.44, wave), g.inv(g.smooth(0.66, 0.68, wave)))
        thin = g.mul(g.smooth(0.72, 0.735, wave), g.inv(g.smooth(0.77, 0.785, wave)))
        return g.mix(g.mul(g.max(band, thin), 0.5), g.mix(g.smooth(0.9, 1.9, z), color, '#343643'), '#565a6c')
    return surface(name, color, **{**dict(rough=0.2, metal=0.0, edge=0.35, wear=0.0, scratch=0.0, tone=0.05, dirt=0.0, custom=streaks, shade=0.75), **kw})
