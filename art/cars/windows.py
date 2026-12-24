"""Cabins with windows, and windows laid on a rounded body."""
import bmesh

from bodywork import shrink
from kit import V, finish
from shapes import round_path


def cabin(name, base, roof, mats, pillars=(0.55,), inset=0.05, crown=0.03, bevel=0.035, seg=3, rear=True, side=(0.0, 1.0), front_split=0, depth=0.03, bow=0.05, **kw):
    """Greenhouse. base/roof: (front x, rear x, half width front, half width rear, z front, z rear). mats: [paint, rubber, glass]."""
    xf, xr, wf, wr, zf, zr = base
    rf, rr, vf, vr, tf, tr = roof
    bm = bmesh.new()
    new = lambda *p: bm.verts.new(p)
    cuts = [0.0, *pillars, 1.0]
    lerp = lambda a, b, t: a + (b - a) * t
    low, high = {}, {}
    for s in (1, -1):
        for i, t in enumerate(cuts):
            low[s, i] = new(lerp(xf, xr, t), s * lerp(wf, wr, t), lerp(zf, zr, t))
            high[s, i] = new(lerp(rf, rr, t), s * lerp(vf, vr, t), lerp(tf, tr, t))
    n = len(cuts) - 1
    mid_low_f, mid_high_f = new(xf + bow, 0, zf + bow * 0.1), new(rf + bow * 0.8, 0, tf + crown)
    mid_low_r, mid_high_r = new(xr - bow * 0.5, 0, zr), new(rr - bow * 0.5, 0, tr + crown)
    tops = [mid_high_f] + [new(lerp(rf, rr, cuts[i]), 0, lerp(tf, tr, cuts[i]) + crown * 1.3) for i in range(1, n)] + [mid_high_r]
    face = lambda *v: bm.faces.new(v)
    windows = []
    windshield = [face(low[1, 0], low[-1, 0], high[-1, 0], high[1, 0])] if not bow else [face(low[1, 0], mid_low_f, mid_high_f, high[1, 0]), face(mid_low_f, low[-1, 0], high[-1, 0], mid_high_f)]
    back = [face(low[-1, n], mid_low_r, mid_high_r, high[-1, n]), face(mid_low_r, low[1, n], high[1, n], mid_high_r)]
    for i in range(n):
        for s in (1, -1):
            q = (low[s, i + 1], low[s, i], high[s, i], high[s, i + 1])
            f = face(*(q if s > 0 else reversed(q)))
            if side[0] <= i / n < side[1]:
                windows.append([f])
        face(high[1, i], tops[i], tops[i + 1], high[1, i + 1])
        face(tops[i], high[-1, i], high[-1, i + 1], tops[i + 1])
    face(*[low[1, i] for i in range(n + 1)], mid_low_r, *[low[-1, i] for i in range(n, -1, -1)], mid_low_f)
    windows.append(windshield)
    if rear:
        windows.append(back)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for group in windows:
        bmesh.ops.inset_region(bm, faces=group, thickness=inset, depth=0.0, use_even_offset=True)
        res = bmesh.ops.inset_region(bm, faces=group, thickness=0.022, depth=-depth, use_even_offset=True)
        for f in res['faces']:
            f.material_index = 1
        for f in group:
            f.material_index = 2
    return finish(name, bm, mats, bevel=bevel, seg=seg, angle=24, sym='center', **kw)


def pane(name, tree, outline, view, rim_mat, glass_mat, rim=0.045, lift=0.03, corner=0.10, sym='mirror'):
    """Window laid on a rounded body. outline: [(side, up)...] seen from the 'front', 'back' or 'side'."""
    pts = [V(a, b, 0) for a, b in outline]
    mids = [pts[i].lerp(pts[(i + 1) % len(pts)], 0.5) for i in range(len(pts))]
    path = round_path([mids[-1], *[q for i in range(len(pts)) for q in (pts[i], mids[i])]], corner, 3)[:-1]
    ring0 = [(p.x, p.y) for p in path]
    cx, cy = (sum(p[k] for p in ring0) / len(ring0) for k in (0, 1))
    scaled = lambda ol, q: [(cx + (a - cx) * q, cy + (b - cy) * q) for a, b in ol]
    inner = shrink(ring0, rim)
    levels = [(ring0, -0.03), (shrink(ring0, 0.006), lift), (shrink(ring0, rim * 0.8), lift), (inner, 0.018), (scaled(inner, 0.75), 0.02), (scaled(inner, 0.5), 0.02), (scaled(inner, 0.25), 0.02)]
    ray = {'front': lambda a, b: (V(6, a, b), V(-1, 0, 0)), 'back': lambda a, b: (V(-6, a, b), V(1, 0, 0)), 'side': lambda a, b: (V(a, 6, b), V(0, -1, 0))}[view]
    verts, faces, mats = [], [], []

    def add(a, b, up):
        o, d = ray(a, b)
        hit = tree.ray_cast(o, d)
        p, n = (hit[0], hit[1]) if hit[0] else (V(cx, 0, cy), -d)
        verts.append(p + n * up)
    for ol, up in levels:
        for a, b in ol:
            add(a, b, up)
    add(cx, cy, 0.02)
    n = len(ring0)
    for k in range(len(levels) - 1):
        for i in range(n):
            j = (i + 1) % n
            faces.append((k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i))
            mats.append(0 if k < 3 else 1)
    k = (len(levels) - 1) * n
    for i in range(n):
        faces.append((k + i, k + (i + 1) % n, k + n))
        mats.append(1)
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in verts]
    for f, m in zip(faces, mats):
        bm.faces.new([vs[i] for i in f]).material_index = m
    out = -ray(cx, cy)[1]
    if sum((f.normal * f.calc_area() for f in bm.faces if not f.normal_update()), V(0, 0, 0)).dot(out) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    return finish(name, bm, [rim_mat, glass_mat], sharp=50, sym=sym)
