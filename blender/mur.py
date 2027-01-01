"""Mur à ossature bois, couche par couche, pour l'article « composition d'un mur à ossature bois ».
blender -b --factory-startup --python blender/mur.py -- <dossier> <largeur> <échantillons> <vue> [<vue>...]
Vues : mur (écorché), mur-eclate (couches écartées). Une unité = un mètre ; x le long du mur, y négatif vers l'extérieur."""
import os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import atelier
from atelier import *

random.seed(11)


def grained(name, color, rough, scale, spread, bump, stretch):
    """Matière naturelle : grain bruité étiré, et nuance propre à chaque pièce."""
    m = mat(name, color, rough); nt = m.node_tree; b = nt.nodes["Principled BSDF"]; co, mp, n, ramp = (nt.nodes.new(k) for k in ("ShaderNodeTexCoord", "ShaderNodeMapping", "ShaderNodeTexNoise", "ShaderNodeValToRGB"))
    info, hsv, rng, bp, shift = (nt.nodes.new(k) for k in ("ShaderNodeObjectInfo", "ShaderNodeHueSaturation", "ShaderNodeMapRange", "ShaderNodeBump", "ShaderNodeVectorMath"))
    mp.inputs["Scale"].default_value = stretch; n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 9; n.inputs["Roughness"].default_value = .62
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = .32, .70; ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (*[c * (1 - spread) for c in color], 1), (*[min(1, c * (1 + spread * .6)) for c in color], 1)
    rng.inputs["To Min"].default_value, rng.inputs["To Max"].default_value = .80, 1.16; bp.inputs["Distance"].default_value = bump; shift.operation = "ADD"
    for a, c in ((co.outputs["Object"], mp.inputs[0]), (mp.outputs[0], shift.inputs[0]), (info.outputs["Random"], shift.inputs[1]), (shift.outputs[0], n.inputs["Vector"]), (n.outputs[0], ramp.inputs[0]), (ramp.outputs[0], hsv.inputs["Color"]), (info.outputs["Random"], rng.inputs[0]),
                 (rng.outputs[0], hsv.inputs["Value"]), (hsv.outputs[0], b.inputs["Base Color"]), (n.outputs[0], bp.inputs["Height"]), (bp.outputs[0], b.inputs["Normal"])): nt.links.new(a, c)
    return m


SAPIN = grained("Sapin", (.56, .37, .19), .62, 5, .30, .002, (14, 14, .7)); SAPIN_H = grained("Sapin horizontal", (.56, .37, .19), .62, 5, .30, .002, (.7, 14, 14))
MELEZE = grained("Meleze", (.36, .185, .085), .55, 4, .42, .003, (.6, 12, 16)); OSB = mat("OSB", (.45, .29, .135), .7)
def strands(m):
    """Lamelles de bois pressées dans tous les sens : cellules allongées, chacune avec sa teinte."""
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; co, turn, noise_, v, ramp, sep, bp = (nt.nodes.new(k) for k in ("ShaderNodeTexCoord", "ShaderNodeMapping", "ShaderNodeTexNoise", "ShaderNodeTexVoronoi", "ShaderNodeValToRGB", "ShaderNodeSeparateColor", "ShaderNodeBump"))
    turn.inputs["Scale"].default_value = (34, 1, 11); noise_.inputs["Scale"].default_value = 7; mix = nt.nodes.new("ShaderNodeVectorMath"); mix.operation = "MULTIPLY_ADD"; mix.inputs[1].default_value = (.8, 0, .8)
    for k, c in enumerate(((.24, .135, .055), (.40, .24, .105), (.55, .36, .175), (.66, .46, .25))): (ramp.color_ramp.elements[k] if k < 2 else ramp.color_ramp.elements.new(k / 3)).color = (*c, 1)
    for k, e in enumerate(ramp.color_ramp.elements): e.position = k / 3
    bp.inputs["Distance"].default_value = .002; bp.inputs["Strength"].default_value = .5
    for a, c in ((co.outputs["Object"], turn.inputs[0]), (co.outputs["Object"], noise_.inputs["Vector"]), (noise_.outputs["Color"], mix.inputs[0]), (turn.outputs[0], mix.inputs[2]), (mix.outputs[0], v.inputs["Vector"]), (v.outputs["Color"], sep.inputs[0]), (sep.outputs[0], ramp.inputs[0]), (ramp.outputs[0], b.inputs["Base Color"]), (sep.outputs[1], bp.inputs["Height"]), (bp.outputs[0], b.inputs["Normal"])): nt.links.new(a, c)
strands(OSB)
ISOLANT = grained("Fibre de bois", (.30, .185, .085), .98, 60, .45, .010, (1, 1, 1)); PLATRE = mat("Plaque de platre", (.70, .69, .66), .85); COEUR = mat("Coeur de platre", (.62, .61, .58), .95)
PAREPLUIE = mat("Pare-pluie", (.045, .048, .055), .55, Sheen_Weight=.3); VAPEUR = mat("Frein-vapeur", (.10, .22, .36), .48); ADHESIF = mat("Adhesif", (.50, .53, .56), .3, .4)
GRILLE, GAINE_E, BOITE = mat("Grille anti-rongeurs", (.05, .05, .055), .4, .8), mat("Gaine electrique", (.06, .16, .42), .45), mat("Boite electrique", (.55, .18, .03), .5)
H, W, STUD, GAP = 2.5, 3.0, .045, .60                  # montants de 45 mm tous les 60 cm d'axe en axe


def bar(x0, x1, y0, y1, z0, z1, m, k=.0025):
    o = cube((x0 + x1) / 2, (y0 + y1) / 2, 0, x1 - x0, y1 - y0, z1 - z0, m, k=k); o.location.z = z0; return o


def film(x0, x1, y, m, laps, name):
    """Membrane souple : légères ondulations, lés recouverts et adhésivés."""
    nx, nz = 90, 70; v = [(x0 + (x1 - x0) * i / nx, y - .0011 * math.sin(i * .9 + 1.7 * math.sin(j * .21)) * math.sin(j * .33 + i * .11), H * j / nz) for j in range(nz + 1) for i in range(nx + 1)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)]); me.shade_smooth(); add(name, me, m)
    for z in laps: bar(x0, x1, y - .006, y - .004, z, z + .06, ADHESIF, .0005)


def lining(x1, y):
    part("Parement", 0)
    for a, b in ((0, 1.2), (1.2, 2.4), (2.4, W)):
        if a < x1: bar(a + .001, min(b, x1) - .001, y - .013, y, 0, H, PLATRE, .002)
    for x in (i * GAP + .03 for i in range(6)):
        for k in range(9):
            if x < x1: lathe("vis", rounded(.005, 0, .0006, .0002), ACIER, (x, y - .0135, .1 + k * .285), 16, (math.pi / 2, 0, 0))


def service(x1, y):
    """Vide technique : liteaux, gaines et boîte électrique."""
    part("Vide technique", 0)
    for k in range(5): z = .02 + k * (H - .085) / 4; bar(0, x1, y - .040, y, z, z + .045, SAPIN_H)
    for dx in (0, .05): wire([(x1 - .55 + dx, y - .024, H), (x1 - .54 + dx, y - .030, 1.9), (x1 - .58 + dx, y - .030, 1.55), (x1 - .50 + dx * .4, y - .024, 1.22)], .0105, GAINE_E)
    lathe("boite", rounded(.036, 0, .038, .003, hole=.031), BOITE, (x1 - .48, y - .038, 1.17), 48, (-math.pi / 2, 0, 0)); lathe("fond", rounded(.034, .0, .004, .001), BOITE, (x1 - .48, y - .038, 1.17), 48, (-math.pi / 2, 0, 0))


def vapour(x1, y): part("Frein-vapeur", 0); film(0, x1, y, VAPEUR, (.9, 1.8), "frein-vapeur")


def frame_(x1, y, bare):
    """Ossature : lisses, montants et isolant entre les montants ; la dernière travée reste vide pour montrer le bois."""
    part("Ossature", 0); d = .145; bar(0, x1, y - d, y, 0, .045, SAPIN_H); bar(0, x1, y - d, y, H - .045, H, SAPIN_H); bar(0, x1, y - d, y, H - .09, H - .046, SAPIN_H)
    xs = [x for x in (k * GAP for k in range(6)) if x + STUD <= x1 + .001]
    if x1 - xs[-1] > .2: xs.append(x1 - STUD)
    for x in xs: bar(x, x + STUD, y - d, y, .046, H - .091, SAPIN)
    for a, b in list(zip(xs, xs[1:]))[:-1 if bare else None]:
        z = .047
        while z < H - .1: top = min(H - .092, z + .6); bar(a + STUD + .001, b - .001, y - d + .002, y - .002, z, top - .002, ISOLANT, .008); z = top


def bracing(x1, y):
    part("Contreventement", 0)
    for a, b in ((0, 1.222), (1.225, 2.447), (2.45, W)):
        if a < x1: bar(a, min(b, x1), y - .012, y, .0, H, OSB, .001)
    for x in (.02, .62, 1.21, 1.24, 1.82, 2.42):
        for k in range(17):
            if x < x1 - .01: lathe("pointe", rounded(.0042, 0, .0008, .0002), ACIER, (x, y - .0125, .06 + k * .148), 12, (math.pi / 2, 0, 0))


def rain(x1, y): part("Pare-pluie", 0); film(0, x1, y, PAREPLUIE, (.85, 1.75), "pare-pluie")


def battens(x1, y):
    part("Tasseaux", 0)
    for x in (k * GAP for k in range(6)):
        if x + STUD <= x1 + .001: bar(x, x + STUD, y - .027, y, .03, H - .03, SAPIN)
    bar(0, x1, y - .027, y - .002, .0, .018, GRILLE, .002)


def cladding(x1, y):
    part("Bardage", 0); z = .012
    while z < H - .05:
        x = 0
        for cut in ((1.22 if int(z * 10) % 3 else x1), x1):
            cut = min(cut, x1)
            if cut - x > .05: bar(x + .0008, cut - .0008, y - .021, y, z, min(H, z + .126), MELEZE, .003)
            x = cut
        for x in (k * GAP + .0225 for k in range(6)):
            if x < x1:
                for dz in (.03, .10) if z < H - .11 else (.03,): lathe("vis", rounded(.0042, 0, .001, .0004), ACIER, (x, y - .0215, z + dz), 16, (math.pi / 2, 0, 0))
        z += .134


# De l'intérieur vers l'extérieur : pose, recul de la face, longueur visible en écorché
LAYERS = ((lining, 0, 3.0), (service, -.013, 2.72), (vapour, -.055, 2.42), (lambda x, y: frame_(x, y, True), -.058, 2.12), (bracing, -.204, 1.62), (rain, -.219, 1.28), (battens, -.222, 1.245), (cladding, -.250, .58))


def wall(split):
    parts = []
    for k, (make, y, length) in enumerate(LAYERS):
        if split: make(1.845, y); atelier.PART.location.y = -k * .52
        else: make(length, y)
        parts.append(atelier.PART)
    return parts


def main(out, width, samples, *views):
    for name in views:
        setup(width, samples, 1.6); clear(); split = name == "mur-eclate"; parts = wall(split)
        if split:
            root = group("mur", parts, Matrix.Rotation(math.radians(52), 4, "Z") @ Matrix.Translation((-.92, 1.9, 0))); backdrop(0, 7, (.20, .195, .185))
            camera((0, -11.5, 4.1), (0, 0, 1.2), 60)
        else:
            root = group("mur", parts, Matrix.Rotation(math.radians(24), 4, "Z") @ Matrix.Translation((-1.5, .1, 0))); backdrop(0, 5, (.20, .195, .185)); camera((.2, -8.2, 2.5), (0, 0, 1.2), 60)
        area((-4.5, -5.5, 5), (0, 0, 1.1), (2.5, 2.5), 880, (1, .95, .88)); area((5.5, -3.5, 3.2), (0, 0, 1.1), (1.5, 3.5), 420, (.86, .93, 1)); area((0, 1.0, 6.5), (0, 0, .8), (6, 2), 260); area((0, 5, 6), (0, 11, 3), (8, 4), 420, (1, .95, .9))
        fit(root, .06, 190); render(f"{out}/{name}.png")


if __name__ == "__main__": main(*arguments())
