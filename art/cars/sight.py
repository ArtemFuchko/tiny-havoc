"""What can be seen from outside: hides the rest and turns open sheets the right way."""
import math

from mathutils import Matrix
from mathutils.bvhtree import BVHTree

from bodywork import SHIFT
from kit import KEEP, PARTS, STATIC, V
from studio import every_placement


def _directions(n=40):
    golden = math.pi * (3 - math.sqrt(5))
    out = []
    for i in range(n):
        z = 1 - 2 * (i + 0.5) / n
        r = math.sqrt(1 - z * z)
        out.append(V(math.cos(golden * i) * r, math.sin(golden * i) * r, z))
    return out


def _tree(parts, wheel=None):
    v, f = [], []
    for p in parts:
        for m in ([Matrix(), *p.copies] if wheel else every_placement(p)):
            k = len(v)
            v += [m @ q.co for q in p.mesh.vertices]
            f += [[k + i for i in poly.vertices] for poly in p.mesh.polygons]
    return BVHTree.FromPolygons(v, f)


def turn_sheets():
    """Open shapes (barrels, bowls, cloth) must show their painted side: the one that sees more of the sky."""
    rays = _directions(24)
    body = _tree(PARTS)
    own = {k: _tree([p for p in PARTS if p.node == k], wheel=True) for k in SHIFT}
    turned = []
    for part in PARTS:
        if part.glow:
            continue
        me = part.mesh
        uses = {}
        for poly in me.polygons:
            for e in poly.edge_keys:
                uses[e] = uses.get(e, 0) + 1
        middle = lambda e: part.sym == 'center' and all(abs(me.vertices[i].co.y) < 1e-3 for i in e)
        if not any(n == 1 and not middle(e) for e, n in uses.items()):
            continue
        tree = own.get(part.node, body)
        sky = [d for d in rays if d.y > 0.1] if part.node in own else rays  # wheels are looked at from outside
        front = back = 0.0
        for poly in list(me.polygons)[::max(1, len(me.polygons) // 60)]:
            for side in (1, -1):
                n = poly.normal * side
                free = sum(d.dot(n) for d in sky if d.dot(n) > 0.05 and tree.ray_cast(poly.center + n * 0.004, d, 9.0)[0] is None)
                if side > 0:
                    front += free * poly.area
                else:
                    back += free * poly.area
        if back > front:
            me.flip_normals()
            turned.append(part.name)
    return turned


def _places(poly, corners):
    """Where a face is looked at. Something may stand on the middle of a big one and leave only its rim free, like an attic on a ledge."""
    if poly.area < 1:
        return [poly.center] + [poly.center.lerp(c, .85) for c in corners]
    ends = corners + [(a + b) / 2 for a, b in zip(corners, corners[1:] + corners[:1])]
    return [poly.center] + [poly.center.lerp(c, k) for k in (.98, .93, .85, .7, .55, .4, .25, .1) for c in ends]


def seen_faces():
    """For every part: which faces can be seen from above the ground, from any side."""
    rays = _directions()
    body = _tree(PARTS)
    own = {k: _tree([p for p in PARTS if p.node == k], wheel=True) for k in SHIFT}
    seen = {}
    for part in PARTS:
        flags = []
        spins = part.node in SHIFT
        moves = part.node != 'body' and not spins and part.node not in STATIC
        tree = own[part.node] if spins else body
        places = [Matrix(), *part.copies]
        places = [places[i] for i in sorted({0, len(places) // 2, len(places) - 1})]
        for poly in part.mesh.polygons:
            ok = moves or part.name in KEEP
            if not ok and not (part.node in STATIC and poly.normal.z < -0.9 and poly.center.z < 0.04):  # what lies on the ground hides its underside
                corners = [part.mesh.vertices[i].co for i in poly.vertices]
                pts = _places(poly, corners)
                over = .004 + max(abs((c - poly.center).dot(poly.normal)) for c in corners)  # a warped face must not hide itself
                for m in places:
                    n = (m.to_3x3() @ poly.normal).normalized()
                    for q in pts:
                        o = m @ q + n * over
                        for d in rays:
                            if d.dot(n) > 0.05 and (spins or d.z > -0.12) and tree.ray_cast(o, d, 9.0)[0] is None:
                                ok = True
                                break
                        if ok:
                            break
                    if ok:
                        break
            flags.append(ok)
        seen[id(part)] = flags
    return seen
