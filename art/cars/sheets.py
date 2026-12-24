"""Flat drawings that are projected onto the bodywork: stripes, panel gaps, vents, handles.

Four views in metres: top (x, |y|), side (x, z), front and rear (|y|, z)."""
import os
import tempfile

import bpy
from PIL import Image, ImageDraw

from kit import hex_rgb

SCALE = 300  # pixels per metre
SUPER = 2


class Sheet:
    size = {'top': (6.6, 1.9), 'side': (6.6, 3.8), 'front': (1.9, 3.8), 'rear': (1.9, 3.8)}
    origin = {'top': (-3.3, 0.0), 'side': (-3.3, 0.0), 'front': (0.0, 0.0), 'rear': (0.0, 0.0)}

    def __init__(self, name, base, base_paint=True):
        """`base` is the main paint: the colour a player can change later."""
        self.name = name
        self.base = base
        self.images = {}
        self.pic = {}
        for view, (w, h) in self.size.items():
            px = (int(w * SCALE * SUPER), int(h * SCALE * SUPER))
            color = Image.new('RGB', px, hex_rgb(base))
            data = Image.new('RGB', px, (255 if base_paint else 0, 0, 0))  # red: main paint, green: dark line, blue: light line
            self.pic[view] = (color, data, ImageDraw.Draw(color), ImageDraw.Draw(data))

    def _p(self, view, points):
        ox, oy = self.origin[view]
        h = self.size[view][1]
        k = SCALE * SUPER
        return [((x - ox) * k, (h - (y - oy)) * k) for x, y in points]

    def fill(self, view, points, color, paint=False):
        """Coloured area. `paint=True` keeps it repaintable."""
        c, d = self.pic[view][2:]
        p = self._p(view, points)
        c.polygon(p, fill=hex_rgb(color))
        d.polygon(p, fill=(255 if paint else 0, 0, 0))

    def oval(self, view, center, rx, ry, color, paint=False):
        c, d = self.pic[view][2:]
        (x0, y0), (x1, y1) = self._p(view, [(center[0] - rx, center[1] + ry), (center[0] + rx, center[1] - ry)])
        c.ellipse((x0, y0, x1, y1), fill=hex_rgb(color))
        d.ellipse((x0, y0, x1, y1), fill=(255 if paint else 0, 0, 0))

    def _line(self, view, points, width, channel, shift=(0, 0), level=255):
        """Adds a line to one channel of the data picture without touching the others."""
        data = self.pic[view][1]
        k = SCALE * SUPER
        one = Image.new('L', data.size, 0)
        dr = ImageDraw.Draw(one)
        p = [(a + shift[0] * k, b + shift[1] * k) for a, b in self._p(view, points)]
        dr.line(p, fill=level, width=max(1, int(width * k)), joint='curve')
        r = width * k / 2
        for a, b in p:
            dr.ellipse((a - r, b - r, a + r, b + r), fill=level)
        bands = list(data.split())
        bands[channel] = Image.composite(one, bands[channel], one)
        merged = Image.merge('RGB', bands)
        data.paste(merged)

    def seam(self, view, points, width=0.016, light=True):
        """Gap between two panels: a dark line with a light lower edge."""
        if light:
            self._line(view, points, width * 0.8, 2, (width * 0.55, width * 0.75), 200)
        self._line(view, points, width, 1)

    def dark(self, view, points):
        """Dark opening."""
        d = self.pic[view][1]
        one = Image.new('L', d.size, 0)
        ImageDraw.Draw(one).polygon(self._p(view, points), fill=255)
        bands = list(d.split())
        bands[1] = Image.composite(one, bands[1], one)
        d.paste(Image.merge('RGB', bands))

    def rivets(self, view, points, r=0.014):
        for x, y in points:
            self._line(view, [(x, y), (x + 0.0005, y)], r * 2, 1)
            self._line(view, [(x - r * 0.3, y + r * 0.35), (x, y + r * 0.35)], r * 0.7, 2)

    def ready(self):
        folder = tempfile.mkdtemp()
        for view, (color, data, *_) in self.pic.items():
            w, h = color.size
            self.images[view] = {}
            for kind, img in (('color', color), ('data', data)):
                path = os.path.join(folder, f'{self.name}_{view}_{kind}.png')
                img.resize((w // SUPER, h // SUPER), Image.LANCZOS).save(path)
                loaded = bpy.data.images.load(path)
                loaded.colorspace_settings.name = 'sRGB' if kind == 'color' else 'Non-Color'
                loaded.pack()
                self.images[view][kind] = loaded
        return self
