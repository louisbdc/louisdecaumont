"""Haut-parleur électrodynamique en coupe, pour l'article « comment fonctionne un haut-parleur ».
blender -b --factory-startup --python blender/haut_parleur.py -- <dossier> <largeur> <échantillons> <vue> [<vue>...]
Vues : haut-parleur (entier), haut-parleur-coupe (quart retiré), haut-parleur-eclate. Une unité = un décimètre."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import atelier
from atelier import *

OPEN = 0.0                                              # angle retiré pour montrer l'intérieur
MAT_CONE = pattern(mat("Membrane tissee", (.055, .055, .06), .45, Coat_Weight=.4), 110, 30, .002, .35)
SUSP, ZINC, AIMANT = mat("Suspension", (.02, .02, .022), .55), mat("Acier zingue", (.52, .51, .48), .3, 1.0), mat("Ferrite", (.045, .045, .05), .55)
SPI, KAPTON, FIL_CU = mat("Spider", (.60, .33, .08), .85), mat("Support de bobine", (.55, .24, .05), .35, Coat_Weight=.6), mat("Bobine", (.80, .33, .15), .22, 1.0)
SALADIER, MOUSSE = mat("Saladier", (.035, .035, .038), .42, .3), mat("Joint", (.03, .03, .032), .95)


def turned(name, outline, m, n=220):
    """Révolution d'un contour fermé (r, z) ; les deux faces de coupe sont bouchées par le contour."""
    sweep = math.tau - OPEN; full = OPEN == 0; k = len(outline); steps = n if full else n + 1; start = -math.pi / 2 + OPEN / 2
    v = [(r * math.cos(start + sweep * i / n), r * math.sin(start + sweep * i / n), z) for i in range(steps) for r, z in outline]
    f = [(i * k + j, ((i + 1) % steps) * k + j, ((i + 1) % steps) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(n) for j in range(k)]
    if not full: f += [tuple(reversed(range(k))), tuple(range(n * k, n * k + k))]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); uv = me.uv_layers.new().data
    for p in me.polygons[:n * k]:
        i, j = divmod(p.index, k); p.use_smooth = True
        for loop, a, b in zip(p.loop_indices, (0, 1, 1, 0), (0, 0, 1, 1)): uv[loop].uv = ((i + a) / n, abs(((j + b) / k) * 2 - 1))
    o = add(name, me, m); e = o.modifiers.new("n", "EDGE_SPLIT"); e.split_angle = math.radians(38); return o


def sheet(points, t):
    """Contour fermé d'une feuille mince suivant une ligne (r, z)."""
    up, low = [], []
    for i, p in enumerate(points):
        a, b = Vector(points[max(0, i - 1)]), Vector(points[min(len(points) - 1, i + 1)]); d = (b - a).normalized(); nrm = Vector((-d.y, d.x)) * t / 2; q = Vector(p); up.append(tuple(q + nrm)); low.append(tuple(q - nrm))
    return up + low[::-1]


def box(r0, r1, z0, z1, k=.012): return [(r0 + k, z0), (r1 - k, z0), (r1, z0 + k), (r1, z1 - k), (r1 - k, z1), (r0 + k, z1), (r0, z1 - k), (r0, z0 + k)]


def yoke(z):
    part("Culasse", z); turned("culasse", [(.0001, -.14), (.60, -.14), (.64, -.11), (.64, -.01), (.62, 0), (.245, 0), (.245, .42), (.225, .44), (.0001, .44)], ZINC)


def magnet(z): part("Aimant", z); turned("aimant", box(.36, .80, .0, .26, .02), AIMANT)


def plate(z): part("Plaque de champ", z); turned("plaque", box(.292, .66, .0, .11), ZINC)


def basket(z):
    """Saladier : couronne, branches et cuvette."""
    part("Saladier", z); turned("fond", [(.36, .0), (.74, .0), (.80, .10), (.80, .16), (.775, .16), (.72, .03), (.36, .03)], SALADIER); turned("couronne", [(1.30, .74), (1.62, .74), (1.64, .76), (1.64, .80), (1.62, .82), (1.34, .82), (1.30, .78)], SALADIER); turned("portee", box(.74, .86, .13, .17, .008), SALADIER)
    for k in range(6):
        a = -math.pi / 2 + OPEN / 2 + (math.tau - OPEN) * (k + .5) / 6; c, s = math.cos(a), math.sin(a); rings = []
        for t in (i / 20 for i in range(21)):
            r, h, w = .80 + .55 * t ** .8, .10 + .68 * t, .12 + .05 * math.cos(t * math.tau); rings.append([(r * c - s * w * u + c * q, r * s + c * w * u + s * q, h - q * .6) for u, q in ((-1, 0), (-.8, .03), (.8, .03), (1, 0), (.8, -.03), (-.8, -.03))])
        skin("branche", rings, SALADIER).modifiers.new("b", "BEVEL").width = .008
    for k in range(8):
        a = -math.pi / 2 + OPEN / 2 + (math.tau - OPEN) * (k + .5) / 8; lathe("oeillet", rounded(.045, .815, .823, .002), NOIR, (1.53 * math.cos(a), 1.53 * math.sin(a), 0), 32)


def coil(z):
    part("Bobine mobile", z); turned("support", box(.262, .268, .0, .52, .001), KAPTON)
    for k in range(18): turned("spire", [(.276 + .0075 * math.cos(q), .055 + k * .0152 + .0075 * math.sin(q)) for q in (i / 10 * math.tau for i in range(10))], FIL_CU, 160)


def spider(z): part("Spider", z); turned("spider", sheet([(.268 + .53 * i / 120, .030 * math.sin(i / 120 * math.tau * 5.5)) for i in range(121)], .009), SPI)


def cone(z):
    part("Membrane", z); turned("membrane", sheet([(.268 + .84 * t, .46 * t ** .78) for t in (i / 40 for i in range(41))], .014), MAT_CONE)
    turned("suspension", sheet([(1.09, .455), (1.13, .462)] + [(1.25 - .12 * math.cos(a), .465 + .12 * math.sin(a)) for a in (i / 28 * math.pi for i in range(29))] + [(1.40, .462), (1.56, .462)], .016), SUSP)


def cap(z): part("Cache-noyau", z); turned("dome", sheet([(.44 * math.sin(a) / math.sin(1.0), .30 * (math.cos(a) - math.cos(1.0)) / (1 - math.cos(1.0))) for a in (.0005 + i / 30 for i in range(31))], .012), mat("Dome", (.035, .035, .038), .3, Coat_Weight=.8))


def gasket(z): part("Joint", z); turned("joint", box(1.41, 1.62, .0, .05), MOUSSE)


# Pièce, hauteur montée, hauteur éclatée
STACK = ((yoke, 0, 0), (magnet, .0, .62), (plate, .26, 1.15), (coil, .22, 1.55), (basket, .37, 2.25), (spider, .54, 3.35), (cone, .72, 3.85), (cap, .905, 4.75), (gasket, 1.19, 5.15))


def speaker(t, opening=0.0):
    global OPEN
    OPEN, s, parts = opening, smooth(t), []
    for make, a, b in STACK: make(a + (b - a) * s); parts.append(atelier.PART)
    return parts


def main(out, width, samples, *views):
    for name in views:
        setup(width, samples, 1.6); clear()
        if name == "haut-parleur-eclate":
            parts = speaker(1); turn = view_axis(40, 22); root = group("axe", parts, Matrix.Translation(turn @ Vector((0, 0, -2.6)) + Vector((0, 0, 2))) @ turn.to_4x4()); backdrop(-6, 6)
            area((-5.5, -4.5, 6), (-.5, 0, 2), (3, 3), 700, (1, .95, .88)); area((5, -2.5, 4.2), (1, 0, 1.6), (1.2, 4), 460, (.86, .93, 1)); area((0, 2.8, 7), (0, 0, 2), (7, 1.2), 460); area((0, -7, -1.5), (0, 0, 2), (8, 1.5), 160, (1, .92, .84)); area((-.5, 5, 2), (-.5, 11, 2), (5, 3), 380, (1, .9, .8)); camera((0, -15, 2.6), (0, 0, 2), 70)
        else:
            parts = speaker(0, math.radians(112) if name == "haut-parleur-coupe" else 0); root = group("hp", parts, Matrix.Translation((0, 0, .15)) @ Matrix.Rotation(math.radians(14), 4, "Z")); backdrop(0, 7)
            area((-3.5, -2.8, 4.2), (0, 0, .6), (2, 2), 260, (1, .95, .88)); area((4, -1.5, 2.6), (0, 0, .6), (.8, 3), 200, (.86, .93, 1)); area((0, 2.6, 4.6), (0, 0, .7), (4, 1), 220); area((0, -4.5, 1.2), (0, 0, .6), (2.5, 1.2), 130, (1, .94, .87)); area((0, 6, 7), (0, 13, 3), (8, 4), 420, (1, .93, .85)); camera((0, -7.2, 3.9 if OPEN else 5.0), (0, 0, .6), 70)
        fit(root, .09, 190); render(f"{out}/{name}.png")


if __name__ == "__main__": main(*arguments())
