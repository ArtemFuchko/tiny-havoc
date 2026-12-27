"""The secret of the winter world as toys: the golden penguin and one of his footprints. The models are those of the game, `art/props/penguin`."""
from forms import *

import kit
import penguin as model
from mathutils import Matrix


def move(node, by):
    """The parts of a prop that was built somewhere else come to where they belong."""
    for part in kit.PARTS:
        if part.node == node:
            part.copies = [by @ c @ by.inverted() for c in part.copies]
            part.mesh.transform(by)


def penguin():
    """He waves with one wing."""
    model.body()
    body = kit.PIVOTS['penguin']
    model.wing()
    first = [p for p in kit.PARTS if p.node == 'penguin_wing']
    origin = kit.PIVOTS['penguin_wing']
    home = Matrix.Translation(-V(origin))
    for part in first:
        part.mesh.transform(home)
        # The game mirrors the wing for the left side: hanging on one, lifted on the other.
        hang = Matrix.Translation(body + V(-.02, -.74, 1.5)) @ Matrix.Rotation(math.radians(-24), 4, 'X') @ Matrix.Diagonal((1, -1, 1, 1))
        wave = Matrix.Translation(body + V(-.02, .74, 1.5)) @ Matrix.Rotation(math.radians(142), 4, 'X')
        part.mesh.transform(wave)
        part.copies = [hang @ wave.inverted()]


def footprint():
    """Upright, the toes point up."""
    model.footprint()
    o = kit.PIVOTS['penguin_print']
    move('penguin_print', Matrix.Translation(o) @ Matrix.Rotation(math.radians(-90), 4, 'Y') @ Matrix.Scale(3, 4, (0, 0, 1)) @ Matrix.Translation(-V(o)))


GOLDEN = {'golden_penguin': penguin, 'golden_print': footprint}
