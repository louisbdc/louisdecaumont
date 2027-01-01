"""Drone pliable à caméra, dessiné pour l'article « comment fonctionne un drone ».
Forme inspirée des drones grand public ; intérieur simplifié, aucune marque.
blender -b --factory-startup --python blender/drone.py -- <dossier> <largeur> <échantillons> <vue> [<vue>...]
Vues : drone, drone-eclate, drone-nacelle. Une unité = un décimètre."""
import os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import atelier
from atelier import *

random.seed(4)
GRIS = mat("Coque grise", (.155, .16, .168), .42, Coat_Weight=.15); GRIS2 = mat("Coque sombre", (.05, .052, .056), .48); BRAS = mat("Bras", (.12, .124, .13), .45)
HELICE = mat("Helice", (.022, .022, .025), .38, Coat_Weight=.3); ORANGE = mat("Bout de pale", (.75, .20, .03), .45)
LENTILLE = mat("Lentille", (.005, .006, .012), .03, Coat_Weight=1.0); VITRE = mat("Capteur", (.006, .006, .008), .06, Coat_Weight=1.0)
VERRE_OPT = mat("Verre optique", (.9, .95, 1), .0, Transmission_Weight=1.0, IOR=1.5)
VOYANT = mat("Voyant", (.2, 1, .4), .4, Emission_Color=(.15, 1, .35, 1), Emission_Strength=5.0); ROUGE = mat("Voyant rouge", (1, .1, .05), .4, Emission_Color=(1, .06, .02, 1), Emission_Strength=6.0)
CERAM = mat("Antenne GPS", (.62, .55, .42), .6); MAGNESIUM = mat("Magnesium", (.36, .365, .375), .42, 1.0); ETIQUETTE = mat("Etiquette", (.30, .31, .32), .6)


def loft(name, sections, m, sharp=3.2, n=96):
    """Coque lissée : sections (y, demi-largeur, bas, haut) reliées, en superellipse."""
    return skin(name, [[(w * power(math.cos(a), 2 / sharp), y, (lo + hi) / 2 + (hi - lo) / 2 * power(math.sin(a), 2 / sharp)) for a in (i / n * math.tau for i in range(n))] for y, w, lo, hi in sections], m)


def spline(points, steps=14):
    """Interpole des sections clés (Catmull-Rom) pour des galbes sans facettes."""
    out, p = [], [points[0], *points, points[-1]]
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for i in range(steps):
            t = i / steps; out.append(tuple(.5 * (2 * q + (r - o) * t + (2 * o - 5 * q + 4 * r - s) * t * t + (3 * q - o - 3 * r + s) * t ** 3) for o, q, r, s in zip(a, b, c, d)))
    return out + [points[-1]]


def shell(name, side, m, sharp=3.6, n=72):
    """Demi-coque haute (1) ou basse (-1) : elle part du plan de joint, avec une épaisseur et un bord net."""
    rings = [[(w * power(math.cos(a), 2 / sharp), y, SEAM + ((hi if side > 0 else lo) - SEAM) * math.sin(a) ** (2 / sharp)) for a in (i / (n - 1) * math.pi for i in range(n))] for y, w, lo, hi in BODY]
    k = len(rings); f = [(j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1)[::side] for j in range(k - 1) for i in range(n - 1)] + [tuple(range(n))[::side], tuple(range((k - 1) * n, k * n))[::-side]]
    me = bpy.data.meshes.new(name); me.from_pydata([q for g in rings for q in g], [], f); me.shade_smooth(); o = add(name, me, m)
    e = o.modifiers.new("e", "SOLIDIFY"); e.thickness, e.offset = .028, -1; o.modifiers.new("n", "WEIGHTED_NORMAL"); return o


def roof(y):
    """Hauteur et pente du dessus à cette abscisse, pour y poser les capteurs."""
    a, b = next((a, b) for a, b in zip(BODY, BODY[1:]) if a[0] <= y <= b[0]); t = (y - a[0]) / (b[0] - a[0]); return a[3] + (b[3] - a[3]) * t, math.atan2(b[3] - a[3], b[0] - a[0])


BODY = spline([(-1.16, .17, -.005, .075), (-1.08, .33, -.05, .155), (-.86, .415, -.145, .235), (-.38, .44, -.225, .285), (.25, .435, -.235, .295), (.75, .395, -.215, .27), (1.04, .32, -.15, .20), (1.13, .19, -.06, .12)])
SEAM = .03


def dome(r, h, steps=12): return [(.0001, h)] + [(r * math.sin(a), h * math.cos(a)) for a in (i / steps * math.pi / 2 for i in range(1, steps + 1))]


def sensor(x, y, z, rot, r=.05, gap=.21):
    """Paire de capteurs de vision dans leur cadre noir."""
    turn = Matrix.Rotation(rot[2], 3, "Z") @ Matrix.Rotation(rot[1], 3, "Y") @ Matrix.Rotation(rot[0], 3, "X")
    o = cube(x, y, z, gap + .15, .13, .014, VITRE, k=.006); o.rotation_euler = rot
    for s in (-1, 1):
        p = Vector((x, y, z)) + turn @ Vector((s * gap / 2, 0, .012))
        lathe("bague", rounded(r, 0, .014, .004, hole=r * .7), SOMBRE, p, 40, rot); lathe("oeil", dome(r * .72, .016), LENTILLE, p, 40, rot)


def top_shell(z):
    part("Coque superieure", z); shell("dessus", 1, GRIS); h, _ = roof(.42)
    lathe("bouton", rounded(.062, -.01, .010, .005), GRIS2, (0, .42, h), 48); lathe("anneau", [(.040, .0105), (.046, .0105)], VOYANT, (0, .42, h), 48)
    for k in range(4): cube(-.09 + k * .06, .28, h - .002, .026, .010, .005, VOYANT, k=.001)
    h, tilt = roof(-.84); sensor(0, -.84, h - .008, (tilt, 0, 0)); h, tilt = roof(.84); sensor(0, .84, h - .008, (tilt, 0, 0))
    for k in range(6): h, tilt = roof(.56 + k * .03); cube(0, .56 + k * .03, h - .006, .26, .011, .009, NOIR, k=.002).rotation_euler.x = tilt


def bottom_shell(z):
    part("Coque inferieure", z); shell("dessous", -1, GRIS2)
    for side in (-1, 1):
        for k in range(9): cube(side * .434, -.28 + k * .055, -.12, .012, .022, .11, NOIR, k=.003)
        for y in (-.45, .58): lathe("insert", rounded(.03, 0, .09, .004, hole=.014), LAITON, (side * .28, y, -.20), 28)
    for y in (-.25, .05, .38): cube(0, y, -.212, .60, .014, .05, GRIS2)
    sensor(0, .35, -.232, (math.pi, 0, 0)); cube(0, .58, -.236, .12, .07, .012, VITRE)


def battery(z):
    part("Batterie", z); cube(0, .22, -.04, .56, 1.02, .24, GRIS2, k=.04); cube(0, .22, .199, .40, .74, .004, ETIQUETTE, k=.001)
    label("Li-Po", 0, .40, .2042, .07, NOIR); label("BATTERIE", 0, .26, .2042, .06, NOIR)
    for k in range(4): cyl(-.09 + k * .06, .03, .013, .202, .206, VOYANT, n=24)
    for side in (-1, 1): cube(side * .285, .50, .03, .02, .22, .09, GRIS, k=.008)
    for k in range(6): cube(-.10 + k * .04, -.298, .03, .018, .012, .09, LAITON, k=.002)


def flight_board(z):
    """Carte principale : contrôleur de vol, centrale inertielle, processeur vidéo, variateurs et connecteurs."""
    part("Carte principale", z); cube(0, 0, 0, .66, 1.18, .018, CARTE, k=.004)
    for x, y in ((-.28, -.54), (.28, -.54), (-.28, .54), (.28, .54)): cyl(x, y, .032, .0175, .0195, LAITON, n=32); screw(x, y, .019, .018, ACIER)
    for a in range(46):
        x, y, w = random.uniform(-.24, .24), random.uniform(-.48, .48), random.uniform(.06, .18)
        cube(x, y, .0172, *((w, .0045) if a % 2 else (.0045, w)), .0012, PISTE, k=.0002)
    for x, y, w, t in ((0, -.20, .22, "VIDEO"), (-.19, .06, .12, "RAM"), (.19, .06, .12, "FLASH"), (0, .10, .13, "VOL")):
        cube(x, y, .018, w, w, .022, NOIR, k=.004); label(t, x, y, .0405, w * .24, SERIG)
    cube(.19, -.20, .018, .13, .16, .055, MAGNESIUM, k=.008); label("IMU", .19, -.20, .0735, .036, NOIR)
    for x in (-.22, -.075, .075, .22):
        cube(x, .37, .018, .11, .15, .012, NOIR, k=.003); label("ESC", x, .405, .0305, .026, SERIG)
        for q in (-.036, 0, .036): cube(x + q, .335, .03, .024, .03, .008, MAGNESIUM, k=.002); cube(x + q, .48, .018, .02, .03, .012, LAITON, k=.002)
    for x, y in ((-.24, -.36), (-.15, -.36), (.15, -.37), (.24, -.37)): cyl(x, y, .03, .018, .085, ACIER, n=32); cyl(x, y, .0285, .084, .0862, NOIR, n=32)
    for x, y, a in ((-.24, -.20, 0), (0, -.47, math.pi / 2)): cube(x, y, .018, .06, .19, .045, BLANC, a, k=.004); cube(x, y, .0625, .035, .16, .002, NOIR, a, k=.001)
    for _ in range(90): cube(random.uniform(-.30, .30), random.uniform(-.55, .55), .0175, .018, .010, .008, random.choice((NOIR, CERAM, BLANC)), random.choice((0, math.pi / 2)), k=.001)


def heat_sink(z):
    part("Dissipateur", z); cube(0, -.10, 0, .56, .62, .022, MAGNESIUM, k=.006)
    for k in range(17): cube(-.24 + k * .03, -.14, .02, .008, .46, .05, MAGNESIUM, k=.002)
    for x in (-.25, .25): screw(x, .17, .022, .02, ACIER)
    lathe("ventilateur", rounded(.13, .02, .09, .01, hole=.105), GRIS2, (0, .09, .004), 64); cyl(0, .09, .045, .025, .09, GRIS2)
    for k in range(13): a = k / 13 * math.tau; cube(.074 * math.cos(a), .09 + .074 * math.sin(a), .03, .055, .004, .052, GRIS2, a + .5, k=.001)


def gps(z):
    part("GPS", z); cube(0, 0, 0, .34, .34, .014, CARTE, k=.004); cube(0, 0, .014, .25, .25, .05, CERAM, k=.006); cube(0, 0, .064, .19, .19, .003, ALU, k=.001); cyl(.02, 0, .011, .066, .071, LAITON, n=24)
    for x, y in ((-.145, -.145), (.145, -.145), (-.145, .145), (.145, .145)): cyl(x, y, .012, .0135, .0155, LAITON, n=24)


def propeller(x, y, z, turn, hand):
    n, m, rings = 64, 14, []
    for i in range(n + 1):
        t = i / n; r = .035 + .72 * t
        chord = (.034 + .085 * math.sin(math.pi * min(1, t * 1.12 + .06) ** .62) * (1 - .35 * t)) * math.sqrt(max(.02, 1 - max(0, (t - .93) / .07) ** 2))
        twist, sweep, row = math.radians(21 - 14 * t), .05 * math.sin(math.pi * t) - .045 * t * t, []
        for a in (j / m * math.tau for j in range(m)):
            c = math.cos(a) * .5 * chord; h = .0075 * (1 - .5 * t) * math.sin(a) + .006 * (1 - (2 * c / chord) ** 2); c += sweep
            row.append((r, hand * (c * math.cos(twist) - h * math.sin(twist)), h * math.cos(twist) + c * math.sin(twist) + .012 * t * t))
        rings.append(row)
    o = skin("pale", rings, HELICE); o.data.materials.append(ORANGE); o.location = (x, y, z); o.rotation_euler.z = turn
    for p in o.data.polygons: p.material_index = int(n * m * .93 < p.index < n * m)


def motor(x, y, z, gap, spin, hand):
    """Moteur sans balais : stator bobiné, cloche à aimants, axe, puis l'hélice à deux pales."""
    lathe("embase", rounded(.135, 0, .035, .008), BRAS, (x, y, z), 64); s = z + .035 + gap * .42
    for k in range(12):
        a = k / 12 * math.tau; cube(x + .068 * math.cos(a), y + .068 * math.sin(a), s, .052, .021, .075, CUIVRE, a, k=.008)
        cube(x + .1 * math.cos(a), y + .1 * math.sin(a), s + .004, .010, .036, .067, ACIER, a, k=.002)
    cyl(x, y, .04, s - .004, s + .079, ACIER, n=40); lathe("axe", rounded(.013, -.02, .17, .003), ACIER, (x, y, s), 24); b = s + .006 + gap * .62
    lathe("cloche", [(.128, 0), (.134, .004), (.134, .085), (.126, .097), (.05, .102), (.05, .094), (.116, .088), (.116, 0), (.128, 0)], SOMBRE, (x, y, b), 96)
    for k in range(14): a = k / 14 * math.tau; cube(x + .111 * math.cos(a), y + .111 * math.sin(a), b + .01, .009, .042, .068, FERRITE if k % 2 else ACIER, a, k=.002)
    for k in range(6): a = k / 6 * math.tau + .2; cube(x + .084 * math.cos(a), y + .084 * math.sin(a), b + .094, .05, .016, .008, NOIR, a, k=.003)
    h = b + .100 + gap * .85
    lathe("moyeu", rounded(.05, 0, .05, .012), GRIS2, (x, y, h), 48); lathe("repere", [(.030, .0506), (.036, .0506)], ORANGE if hand > 0 else SERIG, (x, y, h), 40)
    for side in (0, math.pi): propeller(x, y, h + .018, spin + side, hand)


SPIN = {(-1, -1): .5, (1, -1): 2.2, (-1, 1): 2.75, (1, 1): .95}   # angle de chaque hélice ; les diagonales tournent dans le même sens
def arm(sx, sy, z, out, gap):
    """Bras profilé, charnière, moteur, pied et voyant."""
    part("Bras", z).location = (sx * out, sy * out * .55, z); front = sy < 0
    a, b = (Vector((sx * .385, -.66, .09)), Vector((sx * 1.52, -1.18, .10))) if front else (Vector((sx * .38, .62, -.04)), Vector((sx * 1.50, 1.02, -.02)))
    lathe("charniere", rounded(.13, -.12, .12, .03), BRAS, a, 64); lathe("vis", rounded(.05, .118, .126, .003), SOMBRE, a, 40)
    d = (b - a).normalized(); side = Vector((-d.y, d.x, 0)).normalized(); up = d.cross(side); up = up if up.z > 0 else -up; rings = []
    for t in (i / 28 for i in range(29)):
        bow = math.sin(math.pi * t); c = a.lerp(b, t) + Vector((0, 0, .03 * bow)); w, h = .105 - .035 * bow + .01 * t, .075 - .022 * bow
        rings.append([c + side * w * power(math.cos(q), .7) + up * h * power(math.sin(q), .7) for q in (j / 30 * math.tau for j in range(30))])
    skin("bras", rings, BRAS); lathe("nacelle moteur", rounded(.15, -.10, .055, .03), BRAS, b, 64); motor(b.x, b.y, b.z + .052, gap, SPIN[(sx, sy)], sx * sy)
    if front: loft("pied", [(-.035, .05, -.40, -.09), (.0, .055, -.42, -.07), (.035, .05, -.40, -.09)], BRAS, 2.6, 40).location = b; lathe("tampon", rounded(.045, -.435, -.405, .012), CAOUT, b, 40)
    cube(b.x, b.y + sy * .145, b.z - .07, .07, .016, .05, ROUGE if front else VOYANT, k=.006)


def camera_block(x, y, z, g):
    cube(x, y, z - .16, .38, .30, .32, GRIS2, k=.05); f = y - .15 - g * .05; facing = (math.pi / 2, 0, 0)
    for dx, dz, r in ((-.06, .035, .098), (.105, .07, .046), (.105, -.055, .046)):
        for rr, t, m in ((r, .045, SOMBRE), (r * .86, .052, NOIR)): lathe("fut", rounded(rr, 0, t, .006, hole=rr * .78), m, (x + dx, f, z + dz), 72, facing)
        if not g: lathe("frontale", [(q, .030 + h) for q, h in dome(r * .76, .016)], LENTILLE, (x + dx, f, z + dz), 72, facing); continue
        for k in range(4):                         # lentilles séparées sur l'axe optique
            rr = r * (.80 - .07 * k); lathe("lentille", dome(rr, .018) + [(q, -h * .55) for q, h in reversed(dome(rr, .018))][1:], VERRE_OPT, (x + dx, f - .10 - k * .085, z + dz), 64, facing); lathe("bague", rounded(rr * 1.07, -.012, .012, .003, hole=rr * .97), ALU, (x + dx, f - .10 - k * .085, z + dz), 64, facing)


def gimbal(z, out, g):
    """Nacelle trois axes : plaque amortie, bras moteurs et caméra."""
    part("Nacelle", z).location = (0, .13 + out, z - .115 * (1 - g)); cube(0, -1.16, .10, .34, .20, .022, SOMBRE, k=.01)
    for x in (-.14, .14):
        for y in (-1.23, -1.09): lathe("silentbloc", [(.018, 0), (.030, .012), (.022, .026), (.030, .040), (.018, .052)], CAOUT, (x, y, .12), 32)
    lathe("moteur lacet", rounded(.075, -.10, 0, .012), SOMBRE, (0, -1.16, .10 - g * .22), 56); cz = -.10 - g * .42
    cube(0, -1.05, cz + .02, .10, .05, .12, MAGNESIUM, k=.015); cube(.12, -1.05, cz - .04, .32, .045, .07, MAGNESIUM, k=.02)
    lathe("moteur roulis", rounded(.07, 0, .07, .012), SOMBRE, (0, -1.03, cz), 56, (math.pi / 2, 0, 0))
    cube(.27, -1.14, cz - .04, .045, .22, .07, MAGNESIUM, k=.018); lathe("moteur tangage", rounded(.07, 0, .065, .012), SOMBRE, (.19 + g * .15, -1.22, cz), 56, (0, math.pi / 2, 0))
    camera_block(0, -1.22 - g * .42, cz, g)


def drone(t):
    """Monté à t = 0, éclaté à t = 1."""
    s, parts = smooth(t), []
    def keep(make, *a): make(*a); parts.append(atelier.PART)
    keep(bottom_shell, -1.0 * s); keep(battery, -.06 + .36 * s); keep(flight_board, -.06 + 1.02 * s); keep(heat_sink, 1.36 * s); keep(gps, .10 + 1.80 * s); keep(top_shell, 2.62 * s)
    for sx, sy in SPIN: keep(arm, sx, sy, .18 * s, .55 * s, .36 * s)
    keep(gimbal, -.18 * s, -.55 * s, s)
    return group("drone", parts, Matrix.Translation((0, 0, 2)) @ Matrix.Rotation(math.radians(-34), 4, "Z"))


def lights(split):
    area((-5, -4, 6.5), (0, 0, 2.2), (3.5, 3.5), 560, (1, .95, .88)); area((5.5, -2, 4), (0, 0, 2.2), (1.5, 4), 460, (.84, .92, 1)); area((0, 3.5, 6), (0, 0, 2.2), (7, 1.5), 620)
    area((0, -7, .3) if split else (0, -7, 3), (0, 0, 2), (7, 1.2), 110, (1, .93, .86))
    if split: area((-.5, 5, 2.5), (-.5, 11, 2.5), (5, 3), 420, (1, .9, .8))
    else: area((0, 7, 9), (0, 16, 5), (9, 4), 900, (1, .92, .84))


def main(out, width, samples, *views):
    for name in views:
        setup(width, samples, 1.6); clear(); split = name == "drone-eclate"; root = drone(1 if split else 0); backdrop(-4.5, 5) if split else backdrop(1.1, 9); lights(split)
        if name == "drone-nacelle":
            camera((-3.5, -4.0, 2.35), (-.60, -.88, 1.92), 84); dof = S.camera.data.dof; dof.use_dof, dof.focus_distance, dof.aperture_fstop = True, 4.45, 1.1
        else: camera((0, -12.4, 9.2) if split else (0, -13, 6.0), (0, 0, 2), 70); fit(root, .06, 190)
        render(f"{out}/{name}.png")


if __name__ == "__main__": main(*arguments())
