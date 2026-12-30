"""The secret of the winter world as toys: the golden penguin and one of his footprints. The models are those of the game, `art/props/penguin`."""
from forms import *

import kit
import penguin as model
from mathutils import Matrix


def turned(node, by):
    """The parts of a piece turn around the place where it sits on the body."""
    at = Matrix.Translation(V(model.PLACES[node]))
    for part in kit.PARTS:
        if part.node == node:
            part.mesh.transform(at @ by @ at.inverted())


def twin(node, hang, wave):
    """A piece for the right side (+y) as `wave` says, and mirrored for the left one as `hang` says."""
    at = Matrix.Translation(V(model.PLACES[node]))
    turned(node, wave)
    mirror = Matrix.Diagonal((1, -1, 1, 1))
    for part in kit.PARTS:
        if part.node == node:
            part.copies = [Matrix.Identity(4), mirror @ at @ hang @ wave.inverted() @ at.inverted()]


def turn(degrees, axis):
    return Matrix.Rotation(math.radians(degrees), 4, axis)


def penguin():
    """He laughs and waves with one wing."""
    model.TOGETHER[0] = True
    for piece in (model.body, model.head, model.laugh, model.wing, model.foot, model.scarf):
        piece()
    model.TOGETHER[0] = False
    twin('penguin_wing', turn(26, 'X'), turn(150, 'X'))
    twin('penguin_foot', turn(14, 'Z'), turn(14, 'Z'))
    turned('penguin_scarf', turn(24, 'Y'))


def footprint():
    """Seen from above, the toes point up."""
    model.footprint()
    model.snowrim()
    by = Matrix.Translation(kit.PIVOTS['penguin_print'] - kit.PIVOTS['penguin_snow'])
    for part in kit.PARTS:
        if part.node == 'penguin_snow':
            part.mesh.transform(by)


GOLDEN = {'golden_penguin': penguin, 'golden_print': footprint}
