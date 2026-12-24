"""Writes the finished car as a GLB: merged shapes per moving node, glow with vertex colours, sticker patches, and notes for the game."""
import json
import struct

import numpy as np
from mathutils import Matrix

from bodywork import HUBS, SHIFT, STICKERS
from pack import flat_area
from kit import MARKS, MIRROR, PARTS, PIVOTS, V


def _game(a):
    """Our axes (x nose, y left, z up) to the game's (x nose, y up, z right)."""
    return np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1)


def _corners(part, seen):
    """Triangles of a part as flat corner arrays: position, normal, uv or colour."""
    me = part.mesh
    me.calc_loop_triangles()
    tri = np.empty(len(me.loop_triangles) * 3, np.int32)
    me.loop_triangles.foreach_get('loops', tri)
    poly = np.empty(len(me.loop_triangles), np.int32)
    me.loop_triangles.foreach_get('polygon_index', poly)
    if not part.glow:
        tri = tri.reshape(-1, 3)[np.array(seen, bool)[poly]].ravel()
    vi = np.empty(len(me.loops), np.int32)
    me.loops.foreach_get('vertex_index', vi)
    co = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get('co', co)
    no = np.empty(len(me.loops) * 3, np.float32)
    me.corner_normals.foreach_get('vector', no)
    pos, nor = co.reshape(-1, 3)[vi[tri]], no.reshape(-1, 3)[tri]
    if part.sym == 'center':  # no visible seam where the two halves meet
        middle = (np.abs(pos[:, 1]) < 1e-4) & (np.abs(nor[:, 1]) < 0.5)
        nor[middle, 1] = 0
        nor /= np.linalg.norm(nor, axis=1, keepdims=True) + 1e-9
    if part.glow:
        col = np.empty(len(me.vertices) * 4, np.float32)
        me.color_attributes['Color'].data.foreach_get('color', col)
        extra = col.reshape(-1, 4)[vi[tri]][:, :3]
    else:
        uv = np.empty(len(me.loops) * 2, np.float32)
        me.uv_layers[0].uv.foreach_get('vector', uv)
        extra = uv.reshape(-1, 2)[tri]
        extra = np.stack([extra[:, 0], 1 - extra[:, 1]], 1)
    return pos, nor, extra


def _place(m, pos, nor, extra):
    a = np.array(m, np.float32)
    pos2 = pos @ a[:3, :3].T + a[:3, 3]
    nor2 = nor @ np.linalg.inv(a[:3, :3]).astype(np.float32)
    nor2 /= np.linalg.norm(nor2, axis=1, keepdims=True) + 1e-9
    if np.linalg.det(a[:3, :3]) < 0:
        flip = np.arange(len(pos)).reshape(-1, 3)[:, ::-1].ravel()
        return pos2[flip], nor2[flip], extra[flip]
    return pos2, nor2, extra


def coverage(seen):
    return sum(flat_area(_corners(p, seen[id(p)])[2].reshape(-1, 3, 2)) for p in PARTS if not p.glow)


class Glb:
    def __init__(self):
        self.blob = bytearray()
        self.j = dict(asset=dict(version='2.0', generator='tiny-havoc art'), scene=0, scenes=[dict(nodes=[], extras={})], nodes=[], meshes=[], accessors=[], bufferViews=[], materials=[dict(name='paint'), dict(name='glow'), dict(name='sticker')])

    def accessor(self, arr, target, kind):
        while len(self.blob) % 4:
            self.blob.append(0)
        self.j['bufferViews'].append(dict(buffer=0, byteOffset=len(self.blob), byteLength=arr.nbytes, target=target))
        self.blob += arr.tobytes()
        a = dict(bufferView=len(self.j['bufferViews']) - 1, componentType=5126 if arr.dtype == np.float32 else 5125, count=len(arr) if arr.ndim > 1 else arr.size, type=kind)
        if kind == 'VEC3':
            a['min'], a['max'] = arr.min(0).tolist(), arr.max(0).tolist()
        self.j['accessors'].append(a)
        return len(self.j['accessors']) - 1

    def primitive(self, pos, nor, extra, material):
        if len(pos) == 0:
            return None
        key = np.concatenate([np.round(pos, 5), np.round(nor, 2), np.round(extra, 5)], 1)
        _, first, back = np.unique(key, axis=0, return_index=True, return_inverse=True)
        pos, nor, extra = pos[first], nor[first], extra[first]
        at = dict(POSITION=self.accessor(pos.astype(np.float32), 34962, 'VEC3'), NORMAL=self.accessor(nor.astype(np.float32), 34962, 'VEC3'))
        if extra.shape[1] == 2:
            at['TEXCOORD_0'] = self.accessor(extra.astype(np.float32), 34962, 'VEC2')
        else:
            at['COLOR_0'] = self.accessor(extra.astype(np.float32), 34962, 'VEC3')
        return dict(attributes=at, indices=self.accessor(back.astype(np.uint32).ravel(), 34963, 'SCALAR'), material=material)

    def node(self, name, prims):
        prims = [p for p in prims if p]
        if not prims:
            return
        self.j['meshes'].append(dict(name=name, primitives=prims))
        n = dict(name=name, mesh=len(self.j['meshes']) - 1)
        self.j['scenes'][0]['nodes'].append(len(self.j['nodes']))
        self.j['nodes'].append(n)

    def save(self, path):
        while len(self.blob) % 4:
            self.blob.append(0)
        self.j['buffers'] = [dict(byteLength=len(self.blob))]
        text = json.dumps(self.j, separators=(',', ':')).encode()
        text += b' ' * (-len(text) % 4)
        with open(path, 'wb') as f:
            f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(text) + len(self.blob)))
            f.write(struct.pack('<II', len(text), 0x4E4F534A) + text)
            f.write(struct.pack('<II', len(self.blob), 0x004E4942) + bytes(self.blob))


def _spot(p, k):
    return [round(float(q) * k, 4) for q in (p[0], p[2], -p[1])]


def write_glb(path, seen, scale):
    groups = {}
    for part in PARTS:
        data = _corners(part, seen[id(part)])
        copies = [Matrix(), *part.copies]
        if part.node in SHIFT:
            back = Matrix.Translation((0, -SHIFT[part.node], 0))
            jobs = [(part.node, back @ m) for m in copies]
        elif part.node.endswith('_left'):
            jobs = [(part.node, m) for m in copies] + [(part.node[:-5] + '_right', MIRROR @ m) for m in copies]
        else:
            jobs = [(part.node, m) for m in copies + ([MIRROR @ m for m in copies] if part.sym != 'none' else [])]
        for node, m in jobs:
            groups.setdefault(node, ([], []))[1 if part.glow else 0].append(_place(m, *data))
    g = Glb()
    pivots = dict(PIVOTS)
    for k, p in PIVOTS.items():
        if k.endswith('_left'):
            pivots[k[:-5] + '_right'] = V(p.x, -p.y, p.z)
    for node, lists in groups.items():
        at = np.array(pivots.get(node, (0, 0, 0)), np.float32)
        prims = []
        for material, chunk in enumerate(lists):
            if chunk:
                pos, nor, extra = (np.concatenate([c[i] for c in chunk]) for i in range(3))
                prims.append(g.primitive(_game(pos - at) * scale, _game(nor), extra, material))
        g.node(node, prims)
    for name, (verts, uvs, faces) in STICKERS.items():
        p = _game(np.array([tuple(v) for v in verts], np.float32)) * scale
        idx = np.array([(a, b, c, a, c, d) for a, b, c, d in faces]).ravel()
        t = p[idx].reshape(-1, 3, 3)
        n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]).sum(0)
        want = np.array([0, 1, 0]) if name == 'hood' else np.array([0, 0, -1 if name == 'left' else 1])
        if n @ want < 0:
            idx = idx.reshape(-1, 3)[:, ::-1].ravel()
        smooth = np.zeros_like(p)
        tri = idx.reshape(-1, 3)
        fn = np.cross(p[tri[:, 1]] - p[tri[:, 0]], p[tri[:, 2]] - p[tri[:, 0]])
        for k in range(3):
            np.add.at(smooth, tri[:, k], fn)
        smooth /= np.linalg.norm(smooth, axis=1, keepdims=True) + 1e-9
        uv = np.array(uvs, np.float32)
        uv[:, 1] = 1 - uv[:, 1]
        g.node('sticker_' + name, [g.primitive(p[idx], smooth[idx], uv[idx], 2)])
    g.j['scenes'][0]['extras'] = dict(
        hubs=[dict(kind=h['kind'], at=_spot(h['pos'], scale), r=round(h['r'] * scale, 4), steer=h['steer'], camber=round(h['camber'], 4)) for h in HUBS],
        marks={k: dict(at=_spot(p, scale), dir=_spot(d, 1), size=round(s * scale, 4)) for k, (p, d, s) in MARKS.items()},
        pivots={k: _spot(p, scale) for k, p in pivots.items() if k in groups})
    g.save(path)
