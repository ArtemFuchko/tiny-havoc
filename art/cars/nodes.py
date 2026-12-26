"""Tiny language for shader nodes, so that materials read like formulas."""
import math

import bpy

from kit import hex_rgb

SAMPLES = {'ao': 8}
TILE = []  # width and height of a picture whose edges have to meet, see art/ground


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

    def around(self, sx=1.0, sy=1.0, offset=0.0):
        """The place on a ring in both directions: a noise that is read here repeats without a seam."""
        x, y, _ = self.split(self.pos)
        out = []
        for v, size, k in ((x, TILE[0], sx), (y, TILE[1], sy)):
            turn, r = self.mul(v, math.tau / size), size * k / math.tau
            out += [self.add(self.mul(self.math('COSINE', turn), r), offset * 3.7), self.mul(self.math('SINE', turn), r)]
        return self.vec(*out[:3]), out[3]

    def stretched(self, sx, sy, sz, rot=(0, 0, 0)):
        if TILE:
            return (sy, sx) if abs(rot[2]) > 45 else (sx, sy)
        n = self.node('ShaderNodeMapping')
        self.put(n.inputs['Vector'], self.pos)
        n.inputs['Rotation'].default_value = [math.radians(a) for a in rot]
        n.inputs['Scale'].default_value = (sx, sy, sz)
        return n.outputs[0]

    def noise(self, scale, detail=4.0, rough=0.55, vec=None, offset=0.0, warp=0.0):
        n = self.node('ShaderNodeTexNoise', noise_dimensions='4D')
        if TILE and (vec is None or isinstance(vec, tuple)):
            vec, w = self.around(*(vec or ()), offset=offset)
            self.put(n.inputs['Vector'], vec)
            self.put(n.inputs['W'], w)
        else:
            self.put(n.inputs['Vector'], vec or self.pos)
            n.inputs['W'].default_value = offset
        n.inputs['Scale'].default_value = scale
        n.inputs['Detail'].default_value = detail
        n.inputs['Roughness'].default_value = rough
        n.inputs['Distortion'].default_value = warp
        return n.outputs[0]

    def voronoi(self, scale, vec=None, feature='F1', out='Distance'):
        n = self.node('ShaderNodeTexVoronoi', feature=feature, voronoi_dimensions='4D' if TILE else '3D')
        if TILE:
            vec, w = self.around(*(vec or ()))
            self.put(n.inputs['W'], w)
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
