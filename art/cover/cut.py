"""Cuts the cover and the icon out of the key art: python cut.py -> public/icons/*

`key-art.jpg` was painted with ChatGPT from pictures of our own cars. The icon is its hero alone:
the name above it and the small cars below it are painted over with fire."""
import os

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'public', 'icons')
ICON = (478, 176, 1092, 790)  # left, top, right, bottom on the art

HERO = [(460, 430), (560, 350), (575, 200), (610, 200), (612, 250), (700, 200), (780, 215), (900, 235), (900, 310), (1110, 420), (1116, 600), (1096, 690),
        (1010, 722), (930, 690), (905, 655), (890, 680), (800, 682), (770, 650), (700, 640), (600, 668), (530, 650), (500, 612), (462, 600)]
REST = [[(420, 0), (1330, 0), (1330, 170), (1000, 178), (800, 200), (400, 214)],
        [(400, 668), (560, 668), (612, 700), (606, 860), (400, 860)],
        [(606, 712), (700, 712), (790, 745), (790, 860), (606, 860)],
        [(786, 742), (850, 704), (930, 704), (945, 722), (1012, 775), (1012, 900), (786, 900)],
        [(1000, 755), (1210, 755), (1210, 900), (1000, 900)],
        [(380, 778), (1240, 778), (1240, 941), (380, 941)]]


def hero_alone(art):
    """The art with fire in place of everything around the hero."""
    size = art.shape[:2]
    gone, hero = np.zeros(size, np.uint8), np.zeros(size, np.uint8)
    for shape in REST:
        cv2.fillPoly(gone, [np.array(shape, np.int32)], 255)
    cv2.fillPoly(hero, [np.array(HERO, np.int32)], 255)
    gone[hero > 0] = 0
    small = cv2.resize(art, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA)
    hole = cv2.dilate(cv2.resize(gone, None, fx=.25, fy=.25, interpolation=cv2.INTER_NEAREST), np.ones((3, 3)))
    fire = cv2.resize(cv2.inpaint(small, hole, 5, cv2.INPAINT_TELEA), size[::-1], interpolation=cv2.INTER_CUBIC).astype(np.float32)
    piece = art[202:254, 322:424]  # brush strokes from a clean place, so the new fire is not smooth
    quad = np.vstack([np.hstack([piece, piece[:, ::-1]]), np.hstack([piece[::-1], piece[::-1, ::-1]])]).astype(np.float32)
    quad = quad.mean(axis=2, keepdims=True)  # light and dark only, the colour comes from around
    strokes = np.tile(quad, (size[0] // quad.shape[0] + 1, size[1] // quad.shape[1] + 1, 1))[:size[0], :size[1]]
    fire = np.clip(fire + (strokes - cv2.GaussianBlur(strokes, (0, 0), 14)[..., None]) * .4, 0, 255)
    soft = cv2.GaussianBlur(cv2.dilate(gone, np.ones((5, 5))), (0, 0), 3).astype(np.float32) / 255
    soft *= 1 - cv2.GaussianBlur(hero, (0, 0), 1.5).astype(np.float32) / 255
    return (art * (1 - soft[..., None]) + fire * soft[..., None]).astype(np.uint8)


def save(name, picture, size, quality=None):
    small = cv2.resize(picture, size, interpolation=cv2.INTER_AREA)
    file = os.path.join(OUT, name)
    cv2.imwrite(file, small, [cv2.IMWRITE_JPEG_QUALITY, quality, cv2.IMWRITE_JPEG_PROGRESSIVE, 1] if quality else [cv2.IMWRITE_PNG_COMPRESSION, 9])
    print(name, f'{os.path.getsize(file) / 1024:.0f} KB')


art = cv2.imread(os.path.join(HERE, 'key-art.jpg'))
x0, y0, x1, y1 = ICON
clean = hero_alone(art)
icon = clean[y0:y1, x0:x1]
edge = 46  # more room around the hero for places that cut a circle
room = clean[y0 - edge:y1 + edge, x0 - edge:x1 + edge]
save('icon-512.png', icon, (512, 512))
save('icon-round-512.png', room, (512, 512))
save('icon-192.png', icon, (192, 192))
save('apple-touch-icon.png', icon, (180, 180))
save('favicon.png', icon, (48, 48))
save('cover.jpg', art, (1280, 720), 86)
