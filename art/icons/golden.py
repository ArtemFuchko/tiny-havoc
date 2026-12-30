"""The secrets of the worlds as toys: the golden animals and one footprint of each. The models are those of the game, `art/props/penguin`, `art/props/raccoon` and `art/props/sloth`."""
from forms import *

import kit
import penguin
import paws
import raccoon
import sloth
import slothprint
from racergear import TOGETHER
from mathutils import Matrix


def turned(model, node, by):
    """The parts of a piece turn around the place where it sits on the body."""
    at = Matrix.Translation(V(model.PLACES[node]))
    for part in kit.PARTS:
        if part.node == node:
            part.mesh.transform(at @ by @ at.inverted())


def twin(model, node, hang, wave):
    """A piece for one side (+y) as `wave` says, and mirrored for the other one as `hang` says."""
    at = Matrix.Translation(V(model.PLACES[node]))
    turned(model, node, wave)
    mirror = Matrix.Diagonal((1, -1, 1, 1))
    for part in kit.PARTS:
        if part.node == node:
            part.copies = [Matrix.Identity(4), mirror @ at @ hang @ wave.inverted() @ at.inverted()]


def turn(degrees, axis):
    return Matrix.Rotation(math.radians(degrees), 4, axis)


def assembled(*pieces):
    TOGETHER[0] = True
    for piece in pieces:
        piece()
    TOGETHER[0] = False


def golden_penguin():
    """He laughs and waves with one wing."""
    m = penguin
    assembled(m.body, m.head, m.laugh, m.wing, m.foot, m.scarf)
    twin(m, 'penguin_wing', turn(26, 'X'), turn(150, 'X'))
    twin(m, 'penguin_foot', turn(14, 'Z'), turn(14, 'Z'))
    turned(m, 'penguin_scarf', turn(24, 'Y'))


def golden_raccoon():
    """He laughs and holds his spanner up."""
    m = raccoon
    assembled(m.body, m.head, m.laugh, m.arm, m.leg, m.tail, m.ends, m.wrench)
    up = turn(146, 'X')
    twin(m, 'raccoon_arm', turn(20, 'X'), up)
    twin(m, 'raccoon_leg', turn(12, 'Z'), turn(12, 'Z'))
    turned(m, 'raccoon_tail', turn(-34, 'Z'))
    at = Matrix.Translation(V(m.PLACES['raccoon_arm']))  # it hangs on the arm
    for part in kit.PARTS:
        if part.node == 'raccoon_wrench':
            part.mesh.transform(at @ up @ at.inverted())


def golden_sloth():
    """He laughs and waves with his long claws."""
    m = sloth
    assembled(m.body, m.head, m.laugh, m.arms, m.leg, m.ends)
    twin(m, 'sloth_arm', turn(14, 'X'), turn(140, 'X'))
    twin(m, 'sloth_leg', turn(14, 'Z'), turn(14, 'Z'))


def from_above(gold, rim, first, second):
    """Both halves of a print over each other; the toes point up."""
    first()
    second()
    by = Matrix.Translation(kit.PIVOTS[gold] - kit.PIVOTS[rim])
    for part in kit.PARTS:
        if part.node == rim:
            part.mesh.transform(by)


GOLDEN = {'golden_penguin': golden_penguin, 'golden_raccoon': golden_raccoon, 'golden_sloth': golden_sloth, 'golden_claw': lambda: from_above('sloth_print', 'sloth_moss', slothprint.claw_print, slothprint.moss_rim),
          'golden_print': lambda: from_above('penguin_print', 'penguin_snow', penguin.footprint, penguin.snowrim), 'golden_paw': lambda: from_above('raccoon_paw', 'raccoon_oil', paws.paw, paws.oil)}
