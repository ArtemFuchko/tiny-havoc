"""Packer: fits flat islands into a square by their real outline, so small pieces go inside rings and corners."""
import math

import numpy as np
from PIL import Image, ImageDraw

GRID = 512
ROOM = 720


def flat_area(t):
    """Total area of triangles (n, 3, 2)."""
    a, b = t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]
    return float(np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]).sum() / 2)


def _turned(tris, a):
    c, s = math.cos(a), math.sin(a)
    out = tris @ np.array([[c, s], [-s, c]])
    return out - out.reshape(-1, 2).min(0)


def _snug(tris):
    """Angle at which the bounding box of the island is the smallest."""
    p = tris.reshape(-1, 2)
    best = min(np.linspace(0, math.pi / 2, 18, endpoint=False), key=lambda a: np.prod(np.ptp(p @ np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]]), axis=0)))
    return float(best)


def _mask(tris, k, gap):
    p = tris * k + gap + 0.5
    w, h = (int(math.ceil(v)) + gap + 2 for v in p.reshape(-1, 2).max(0))
    im = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(im)
    for t in p:
        d.polygon([tuple(q) for q in t], fill=1, outline=1)
    m = np.asarray(im).astype(bool)
    for _ in range(gap):
        n = m.copy()
        n[1:] |= m[:-1]
        n[:-1] |= m[1:]
        n[:, 1:] |= m[:, :-1]
        n[:, :-1] |= m[:, 1:]
        m = n
    return m


def pack(islands, gap=1):
    """islands: list of arrays (triangles, 3, 2) in one common scale. Returns (angle, dx, dy, scale) for each:
    new = turned(old, angle) * scale + (dx, dy), everything inside the unit square."""
    area = sum(map(flat_area, islands))
    k = math.sqrt(0.60 * GRID * GRID / area)
    order = sorted(range(len(islands)), key=lambda i: -np.prod(np.ptp(islands[i].reshape(-1, 2), axis=0)))
    taken = np.zeros((ROOM, ROOM), np.float32)
    ys, xs = np.mgrid[0:ROOM, 0:ROOM]
    spots, used = {}, 1
    for i in order:
        a0 = _snug(islands[i])
        spectrum = np.fft.rfft2(taken)
        best = None
        for a in (a0, a0 + math.pi / 2):
            t = _turned(islands[i], a)
            m = _mask(t, k, gap)
            h, w = m.shape
            clash = np.fft.irfft2(spectrum * np.conj(np.fft.rfft2(m.astype(np.float32), (ROOM, ROOM))), (ROOM, ROOM))[:ROOM - h, :ROOM - w]
            cost = np.maximum(np.maximum(xs[:ROOM - h, :ROOM - w] + w, ys[:ROOM - h, :ROOM - w] + h), used) * 4.0 + (xs[:ROOM - h, :ROOM - w] + ys[:ROOM - h, :ROOM - w]) * 0.001
            cost = np.where(clash < 0.5, cost, np.inf)
            at = int(cost.argmin())
            y, x = divmod(at, cost.shape[1])
            if best is None or cost[y, x] < best[0]:
                best = (cost[y, x], a, x, y, m)
        if not np.isfinite(best[0]):
            raise RuntimeError('no room, enlarge ROOM')
        _, a, x, y, m = best
        taken[y:y + m.shape[0], x:x + m.shape[1]] += m
        used = max(used, x + m.shape[1], y + m.shape[0])
        spots[i] = (a, x + gap + 0.5, y + gap + 0.5)
    return [(spots[i][0], spots[i][1] / used, spots[i][2] / used, k / used) for i in range(len(islands))]
