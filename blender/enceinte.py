"""Enceinte imaginée pour la page « produit » : trois coloris, vue éclatée et images du démontage.
blender -b --factory-startup --python blender/enceinte.py -- <dossier> <largeur> <échantillons> <vue> [<vue>...]
Vues : sable, terre, nuit, eclatee, eclatee-tete, demontage (une image par position du curseur), film (film23 : une image sur 23)."""
import os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import atelier
from atelier import *

CONE = pattern(mat("Cone tisse", (.075, .075, .08), .38, Coat_Weight=.5), 90, 26, .002, .25)
TINTS = {"sable": (.50, .42, .32), "terre": (.40, .125, .06), "nuit": (.03, .05, .095)}

def glass_top(z):
    part("Dessus", z); lathe("Dalle", rounded(.492, 0, .036, .012), GLACE); lathe("Lisere", rounded(.499, .004, .02, .004, hole=.48), SOMBRE)
    lathe("Anneau lumineux", [(.30, .0368), (.312, .0368)], LED)
    for x, y, w, h in ((-.17, 0, .08, .012), (.17, 0, .08, .012), (.17, 0, .012, .08)): cube(x, y, .0355, w, h, .0016, SERIG, k=0.0002)
    me = bpy.data.meshes.new("lecture"); me.from_pydata([(-.03, -.045, .0368), (.05, 0, .0368), (-.03, .045, .0368)], [], [(0, 1, 2)]); add("lecture", me, SERIG)
    for x, y, _ in ring(4, .415, math.pi / 4): cyl(x, y, .008, .0345, .0366, ACIER, n=20)

def crown(z):
    part("Couronne", z); lathe("Couronne", rounded(.535, 0, .05, .010, hole=.455), ALU, n=2400, knurl=(300, .0035, .53))
    lathe("Filet", rounded(.5375, .020, .030, .003, hole=.5), LAITON)
    for x, y, _ in ring(6, .473): cyl(x, y, .011, .046, .0512, NOIR, n=24)

def led_board(z):
    part("Carte lumineuse", z); lathe("Anneau", rounded(.43, 0, .016, .003, hole=.20), CARTE)
    lathe("Diffuseur", rounded(.322, .016, .03, .004, hole=.292), mat("Diffuseur", (.8, .78, .72), .5, Emission_Color=(1, .86, .66, 1), Emission_Strength=1.1))
    for x, y, a in ring(36, .307): cube(x, y, .018, .022, .016, .0135, LEDP, a)
    for x, y, a in ring(36, .352): cube(x, y, .016, .016, .009, .007, NOIR, a)
    for x, y, a in ring(18, .268, .1): cube(x, y, .016, .014, .008, .006, BLANC, a)
    for x, y, a in ring(6, .40, .3): cyl(x, y, .02, .015, .0168, LAITON, n=32); cyl(x, y, .011, .0165, .0172, NOIR, n=24)
    for x, y, a in ring(3, .385, 1.1): cube(x, y, .016, .05, .07, .016, NOIR, a)
    n = 30; v = [(.235 - .05 * t * t * 4, s * .045, .016 - .36 * t + .05 * math.sin(t * 7)) for t in (i / n for i in range(n + 1)) for s in (-1, 1)]
    me = bpy.data.meshes.new("nappe"); me.from_pydata(v, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)]); me.shade_smooth(); o = add("nappe", me, NAPPE); o.modifiers.new("e", "SOLIDIFY").thickness = .004

def sleeve(z, tint, open_ends):
    """Le tissu tendu, la dragonne cousue et l'étiquette."""
    part("Tissu", z); cloth = pattern(mat("Tissu", TINTS[tint], .9, Sheen_Weight=.35), 190, 107, .0035, .34)
    k, r, h, st = .07, .56, 1.34, 12
    side = [(r - k + k * math.sin(a), k - k * math.cos(a)) for a in (i / st * math.pi / 2 for i in range(st + 1))] + [(r, h * i / 12) for i in range(1, 12)] + [(r - k + k * math.cos(a), h - k + k * math.sin(a)) for a in (i / st * math.pi / 2 for i in range(st + 1))]
    lathe("Maille", side, cloth, n=200)
    if open_ends:
        lathe("Doublure", [(.49, 0), (.478, .012), (.478, h - .012), (.49, h)], pattern(mat("Doublure", (.07, .05, .04), .95), 150, 80, .003, .5))
        for zz in (.004, h - .004): lathe("Ourlet", [(.49 + .011 * math.cos(a), zz + .011 * math.sin(a)) for a in (i / 12 * math.tau for i in range(13))], COQUE)
    n, w, t = 60, .034, .011                       # dragonne : lanière plate, cousue sur les deux bords
    def path(s): return Vector((.565 + .15 * math.sin(math.pi * s) ** .75, 0, .28 + .78 * s))
    v, f = [], []
    for i in range(n + 1):
        s = i / n; c = path(s); d = (path(min(1, s + .01)) - path(max(0, s - .01))).normalized(); nrm = Vector((d.z, 0, -d.x))
        for a, b in ((-1, -.6), (-.9, -1), (.9, -1), (1, -.6), (1, .6), (.9, 1), (-.9, 1), (-1, .6)): v.append(c + Vector((0, a * w, 0)) + nrm * b * t)
        if 3 < i < n - 3 and i % 2:
            for a in (-.78, .78): q = c + Vector((0, a * w, 0)) + nrm * t; wire([q - d * .007, q + nrm * .0008, q + d * .007], .0016, FIL)
    for i in range(n): f += [(i * 8 + j, i * 8 + (j + 1) % 8, (i + 1) * 8 + (j + 1) % 8, (i + 1) * 8 + j) for j in range(8)]
    me = bpy.data.meshes.new("dragonne"); me.from_pydata(v, [], f); me.shade_smooth(); add("dragonne", me, CUIR)
    for zz in (.29, 1.05):
        lathe("Platine", rounded(.05, 0, .014, .005), LAITON, (.556, 0, zz), 64, (0, math.pi / 2, 0)); lathe("Rivet", rounded(.02, .01, .034, .008), LAITON, (.56, 0, zz), 40, (0, math.pi / 2, 0))

def frame(z, facing):
    """Châssis acoustique : grille perforée et radiateur passif tourné vers l'objectif."""
    part("Chassis acoustique", z); n, rows, r, h = 120, 40, .47, 1.06; v, f = [], []
    for j in range(rows + 1): v += [(r * math.cos(i / n * math.tau), r * math.sin(i / n * math.tau), h * j / rows) for i in range(n)]
    def solid(i, j):
        a = ((i + .5) / n * math.tau - facing + math.pi) % math.tau - math.pi; d = math.hypot(a * r, (j + .5) / rows * h - h / 2)
        if j < 4 or j > rows - 5 or i % 30 in (0, 1, 2): return d > .255
        return d > .255 and (d < .34 or not ((i + (j // 2) % 2 * 1) % 2 == 0 and j % 2 == 0))
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(rows) for i in range(n) if solid(i, j)]
    me = bpy.data.meshes.new("grille"); me.from_pydata(v, [], f); me.shade_smooth(); o = add("grille", me, COQUE)
    k = o.modifiers.new("e", "SOLIDIFY"); k.thickness = .022; k = o.modifiers.new("s", "SUBSURF"); k.levels = k.render_levels = 2
    for zz in (0, h): lathe("Bride", rounded(.492, zz - .022, zz + .022, .008, hole=.43), SOMBRE)
    for x, y, a in ring(8, .461, .2): screw(x, y, h + .02, .014, ACIER)
    c, q = math.cos(facing), (0, math.pi / 2, facing); at = (.40 * c, .40 * math.sin(facing), h / 2)
    lathe("Collerette", rounded(.262, -.02, .086, .012, hole=.235), SOMBRE, at, 128, q)
    lathe("Suspension", [(.237, .07)] + [(.215 - .022 * math.cos(math.pi - a) * 1, .07 + .024 * math.sin(a)) for a in (i / 12 * math.pi for i in range(13))] + [(.19, .07)], CAOUT, at, 128, q)
    lathe("Membrane passive", [(.195, .07), (.18, .074), (.172, .066), (.11, .058), (.105, .064), (.0001, .066)], ALU, at, 128, q)

def tweeter(z):
    part("Aigu", z); lathe("Facade", [(.262, 0), (.27, .006), (.27, .022), (.262, .028), (.205, .028), (.19, .018), (.135, -.012), (.118, -.014)], SOMBRE)
    lathe("Anneau", rounded(.124, -.018, -.006, .003, hole=.1), CUIVRE); lathe("Dome", [(.104 * math.cos(a), -.014 + .075 * math.sin(a)) for a in (i / 20 * math.pi / 2 for i in range(20))] + [(.0001, .061)], DOME)
    for x, y, a in ring(4, .235, math.pi / 4): screw(x, y, .026, .017, ACIER)
    lathe("Culasse", rounded(.165, -.07, 0, .008), ACIER); lathe("Aimant", rounded(.15, -.16, -.07, .008), FERRITE); lathe("Plaque", rounded(.165, -.19, -.16, .006), ACIER)
    lathe("Refroidisseur", rounded(.13, -.26, -.19, .01), SOMBRE, n=480, knurl=(40, .022, .11))

def woofer(z):
    part("Grave", z); lathe("Saladier", rounded(.462, -.012, .026, .008, hole=.385), SOMBRE)
    for x, y, a in ring(8, .436, .2): screw(x, y, .024, .018, ACIER)
    lathe("Joint", rounded(.405, .024, .036, .004, hole=.38), CAOUT)
    lathe("Suspension", [(.392, .03)] + [(.352 + .038 * math.cos(a), .03 + .042 * math.sin(a)) for a in (i / 16 * math.pi for i in range(17))] + [(.31, .026)], CAOUT)
    lathe("Cone", [(.316 - .196 * t, .028 - .135 * t ** 1.25) for t in (i / 14 for i in range(15))], CONE); lathe("Jonc", rounded(.128, -.105, -.088, .005, hole=.112), CUIVRE)
    lathe("Cache noyau", [(.118 * math.cos(a), -.096 + .062 * math.sin(a)) for a in (i / 16 * math.pi / 2 for i in range(16))] + [(.0001, -.034)], ALU)
    for i, (x, y, a) in enumerate(ring(8, .0)):    # branches du saladier, puis moteur
        b = [Vector((r * math.cos(a), r * math.sin(a), h)) for r, h in ((.425, -.01), (.40, -.07), (.30, -.17), (.225, -.20))]; side = Vector((-math.sin(a), math.cos(a), 0)) * .032
        v = [q + side * s + Vector((0, 0, d)) for q in b for s, d in ((-1, 0), (1, 0), (1, -.02), (-1, -.02))]; me = bpy.data.meshes.new("branche")
        me.from_pydata(v, [], [(j * 4 + k, j * 4 + (k + 1) % 4, j * 4 + 4 + (k + 1) % 4, j * 4 + 4 + k) for j in range(3) for k in range(4)]); o = add("branche", me, SOMBRE); m = o.modifiers.new("k", "BEVEL"); m.width = .005; m.segments = 2
    lathe("Spider", [(.27 - .012 * i, -.15 + (.01 if i % 2 else -.006)) for i in range(13)], SPIDER); lathe("Bobine", rounded(.122, -.2, -.1, .003), CUIVRE, n=128)
    lathe("Plaque avant", rounded(.25, -.225, -.195, .006), ACIER); lathe("Aimant", rounded(.272, -.325, -.225, .012), FERRITE); lathe("Aimant 2", rounded(.24, -.40, -.33, .01), FERRITE); lathe("Culasse", rounded(.25, -.43, -.40, .008), ACIER)

def main_board(z):
    """Carte mère : pistes, puces à pattes, condensateurs, bobines et prise USB-C."""
    part("Carte", z); rnd = random.Random(4); lathe("Substrat", rounded(.445, 0, .02, .003), CARTE); top = .0202; lathe("Plan de masse", [(.430, top), (.441, top)], LAITON)
    for x, y, a in ring(4, .385, math.pi / 4): cyl(x, y, .03, .019, .0212, LAITON, n=40); screw(x, y, .021, .021, ACIER)
    v, f = [], []
    def strip(p, q, w):
        d = Vector((q[0] - p[0], q[1] - p[1])); n = Vector((-d.y, d.x)).normalized() * w / 2; i = len(v)
        v.extend([(p[0] + n.x, p[1] + n.y, top), (p[0] - n.x, p[1] - n.y, top), (q[0] - n.x, q[1] - n.y, top), (q[0] + n.x, q[1] + n.y, top)]); f.append((i, i + 1, i + 2, i + 3))
    for _ in range(46):                            # faisceaux de pistes parallèles, coudés à 45°
        x, y, a = rnd.uniform(-.36, .36), rnd.uniform(-.36, .36), rnd.randrange(8); lines = rnd.choice((1, 2, 4, 6))
        for _ in range(rnd.choice((2, 3))):
            L = rnd.uniform(.05, .17); dx, dy = math.cos(a * math.pi / 4), math.sin(a * math.pi / 4)
            for k in range(lines):
                o = (k - lines / 2) * .009; p, q = (x - dy * o, y + dx * o), (x + dx * L - dy * o, y + dy * L + dx * o)
                if max(math.hypot(*p), math.hypot(*q)) < .42: strip(p, q, .0042)
            x, y, a = x + dx * L, y + dy * L, (a + rnd.choice((-1, 1))) % 8
    me = bpy.data.meshes.new("pistes"); me.from_pydata(v, [], f); add("pistes", me, PISTE)
    used = [(x, y, .05) for x, y, _ in ring(4, .385, math.pi / 4)]
    def chip(x, y, w, d, h, legs, name=""):
        used.append((x, y, math.hypot(w, d) * .5)); cube(x, y, top + .004, w, d, h, NOIR); cyl(x - w * .36, y + d * .36, .006, top + h, top + h + .0045, SOMBRE, n=16)
        for k in range(legs):
            t = (k + .5) / legs - .5
            for s in (-1, 1): cube(x + t * w * .92, y + s * (d / 2 + .008), top, w / legs * .45, .02, .010, ACIER, k=.001); cube(x + s * (w / 2 + .008), y + t * d * .92, top, .02, d / legs * .45, .010, ACIER, k=.001)
        if name: label(name, x, y, top + h + .0042, min(w, d) * .2, SERIG)
    chip(-.06, .05, .19, .19, .022, 14, "DSP"); chip(.19, .16, .12, .10, .02, 8, "AMP"); chip(-.25, -.10, .09, .09, .018, 7)
    cube(.02, -.20, top, .19, .12, .034, ALU, k=.006); cube(.02, -.20, top + .033, .165, .095, .002, ACIER); used.append((.02, -.20, .12)); label("BT 2.4 GHz", .02, -.20, top + .0355, .022, NOIR)
    for x, y, r, h in ((.29, .0, .045, .11), (.29, -.105, .045, .11), (-.21, .24, .04, .09), (-.12, .28, .04, .09)):
        used.append((x, y, r)); cyl(x, y, r * 1.1, top, top + .012, NOIR); cyl(x, y, r, top + .01, top + h, SOMBRE, .008, 48); cyl(x, y, r * .86, top + h - .002, top + h + .001, ALU, n=40); cube(x, y, top + h, r * 1.3, .003, .002, FERRITE, .6); cube(x, y, top + h, .003, r * 1.3, .002, FERRITE, .6)
    for x, y in ((.05, .28), (.14, .30)): used.append((x, y, .05)); cube(x, y, top, .075, .075, .045, FERRITE, k=.01); cyl(x, y, .026, top + .04, top + .0465, CUIVRE, n=32)
    tx, ty = -.31, .07; used.append((tx, ty, .07)); lathe("Tore", [(.042 + .016 * math.cos(a), .022 + .018 * math.sin(a)) for a in (i / 12 * math.tau for i in range(13))], FERRITE, (tx, ty, top), 48)
    for x, y, a in ring(22, .042): wire([(tx + x + math.cos(a) * .0185 * math.cos(b), ty + y + math.sin(a) * .0185 * math.cos(b), top + .022 + .0205 * math.sin(b)) for b in (i / 8 * math.tau for i in range(9))], .0042, CUIVRE)
    used.append((-.17, -.32, .07)); cube(-.17, -.345, top, .10, .085, .036, ACIER, k=.012); cube(-.17, -.386, top + .009, .07, .01, .018, NOIR, k=.006)
    for x, y, w in ((.22, -.27, .11), (.34, .14, .06)):
        used.append((x, y, w * .7)); cube(x, y, top, w, .05, .045, BLANC)
        for k in range(4): cube(x + (k - 1.5) * w * .21, y, top + .044, w * .1, .022, .002, LAITON, k=.0005)
    for k in range(150):                           # petits composants, là où il reste de la place
        x, y = rnd.uniform(-.41, .41), rnd.uniform(-.41, .41); big = rnd.random() < .25; w, d = (.030, .017) if big else (.018, .010)
        if math.hypot(x, y) > .405 or any(math.hypot(x - a, y - b) < r + .024 for a, b, r in used): continue
        used.append((x, y, .012)); t = rnd.choice((0, math.pi / 2)); m = rnd.choice((BLANC, NOIR, SPIDER, NOIR)); cube(x, y, top, w, d, .009, ACIER, t, .001); cube(x, y, top, w * .58, d * 1.04, .010, m, t, .001)
    label("LC-01  REV C", -.02, .375, top + .0004, .034, SERIG)
    for s, m in ((-1, FILR), (1, FILN)): wire([(.22 + s * .022, -.27, top + .03), (.25 + s * .02, -.33, .10), (.33 + s * .015, -.36, .0), (.28 + s * .012, -.30, -.28)], .008, m)

def battery(z):
    part("Batterie", z); h = .50
    for zz, m in ((.02, COQUE), (h - .05, COQUE)): cube(0, 0, zz, .50, .50, .045, m, k=.02)
    for i, (x, y) in enumerate(((-.122, -.122), (.122, -.122), (.122, .122), (-.122, .122))):
        cyl(x, y, .114, 0, h, GAINE, .010, 72); lathe("Collerette", rounded(.096, h - .004, h + .004, .002), BLANC, (x, y, 0), 64); cyl(x, y, .058, h, h + .02, ACIER, .005, 48)
    for y in (-.122, .122):
        cube(0, y, h + .02, .33, .062, .004, ALU, k=.001)
        for x in (-.122, .122):
            for a, b in ((-.016, -.012), (.016, -.012), (-.016, .012), (.016, .012)): cyl(x + a, y + b, .006, h + .0235, h + .0255, SOMBRE, n=16)
    cube(0, 0, h - .004, .30, .11, .012, CARTE); cube(-.08, 0, h + .008, .05, .05, .012, NOIR); cube(.03, 0, h + .008, .06, .035, .01, NOIR); cube(.11, 0, h + .008, .03, .06, .02, BLANC)
    for s, m in ((-1, FILR), (1, FILN)): wire([(.11, s * .016, h + .02), (.17, s * .02, h + .09), (.28, s * .022, h + .07), (.33, s * .022, h - .08), (.30, s * .022, h - .25)], .010, m)

def chassis(z, full):
    part("Cerclage", z)
    if not full:
        lathe("Plateau", rounded(.535, 0, .05, .010), ALU, n=2400, knurl=(300, .0035, .53)); lathe("Filet", rounded(.5375, .020, .030, .003, hole=.5), LAITON); return
    lathe("Plateau", [(.0001, 0), (.52, 0), (.535, .012), (.535, .07), (.525, .08), (.50, .08), (.492, .072), (.492, .03), (.0001, .03)], ALU, n=2400, knurl=(300, .0035, .53)); lathe("Filet", rounded(.5375, .034, .044, .003, hole=.5), LAITON)
    for x, y, a in ring(12, .30): cube(x, y, .028, .37, .012, .032, ALU, a)
    for r in (.15, .33): lathe("Nervure", rounded(r, .028, .062, .003, hole=r - .014), ALU)
    for x, y, a in ring(6, .415, math.pi / 12): cyl(x, y, .034, .028, .082, ALU, n=40); screw(x, y, .081, .021, SOMBRE)
    cyl(0, 0, .09, .028, .066, SOMBRE); cyl(0, 0, .03, .06, .074, LAITON)

def foot(z, full):
    part("Socle", z); lathe("Socle", rounded(.50, 0, .07, .03) if not full else [(.0001, 0), (.47, 0), (.50, .03), (.50, .06), (.49, .07), (.465, .07)] + [(.465 - .0135 * i, .07 if i % 4 < 2 else .058) for i in range(1, 15)] + [(.27, .05), (.0001, .05)], CAOUT)
    if not full: return
    lathe("Lest", rounded(.245, .05, .075, .006), ACIER); label("LC-01", 0, .06, .0755, .07, NOIR); label("20 V   3 A", 0, -.05, .0755, .042, NOIR)
    for x, y, a in ring(3, .0): cyl(.045 * (a - math.tau / 3) / 1.2, -.14, .012, .074, .084, LAITON, n=24)
    for x, y, a in ring(6, .44, math.pi / 12): cyl(x, y, .02, .05, .0715, NOIR, n=32)

# Chaque pièce : fabrication, hauteur montée, hauteur éclatée, quart de tour pour lire les inscriptions
FACING = math.atan2(*reversed((view_axis(38, 25).transposed() @ Vector((0, -1, .1))).xy))
STEPS = ((lambda z: foot(z, True), 0, 0, 1), (lambda z: chassis(z, True), .07, .52, 0), (battery, .16, 1.06, 0), (main_board, .74, 2.12, 1), (woofer, 1.12, 3.12, 0), (lambda z: frame(z, FACING), .17, 3.74, 0),
         (tweeter, 1.33, 5.36, 0), (None, .11, 5.98, 0), (crown, 1.435, 7.72, 0), (led_board, 1.42, 8.18, 1), (glass_top, 1.457, 8.66, 1))

def speaker(tint, t=0.0):
    """Montée à t = 0 ; sinon toutes les pièces internes sont construites puis placées par pose()."""
    if t <= 0:
        foot(0, False); chassis(.07, False); sleeve(.11, tint, False); crown(1.435); glass_top(1.457); return None
    parts = []
    for make, closed, opened, quarter in STEPS:
        make(closed) if make else sleeve(closed, tint, True); o = atelier.PART; o.rotation_euler.z = -math.pi / 2 * quarter; o["bas"], o["haut"] = closed, opened; parts.append(o)
    for x, y, a in ring(4, .46, .5): o = part("Vis", .05); screw(x, y, 0, .024, ACIER, .15); o["bas"], o["haut"] = .05, .38; parts.append(o)
    root = group("axe", parts, Matrix()); pose(root, t); return root

def pose(root, t, lean=1.0):
    """Écarte les pièces le long de l'axe (t) et incline l'ensemble (lean)."""
    s, turn = smooth(t), view_axis(38, 25).to_quaternion(); middle = .75 + 3.7 * s
    for o in root.children:
        o.location.z = o["bas"] + (o["haut"] - o["bas"]) * s
        if o.name.startswith("Vis"): o.scale.z = max(.01, min(1, s * 3))      # rentrées tant que l'enceinte est fermée
    turn = Matrix().to_quaternion().slerp(turn, lean).to_matrix(); root.matrix_world = Matrix.Translation(turn @ Vector((0, 0, -middle)) + Vector((0, 0, 2))) @ turn.to_4x4()

def exploded_lights():
    area((-5.5, -4.5, 5.5), (-.5, 0, 2), (3, 3), 620, (1, .95, .88)); area((5, -2.5, 4.2), (1, 0, 1.6), (1.2, 4), 420, (.86, .93, 1)); area((0, 2.6, 6.5), (0, 0, 2), (7, 1.2), 420)
    area((0, -7, -1.5), (0, 0, 2), (8, 1.5), 130, (1, .92, .84)); area((-.5, 4, 2), (-.5, 10, 2), (4, 3), 300, (1, .9, .8))

def closed_lights():
    area((-3.2, -2.2, 2.34), (0, 0, .74), (1.2, 3.5), 210, (1, .95, .88)); area((3.4, .6, 1.64), (0, 0, .74), (.5, 3.5), 190, (.88, .94, 1)); area((0, 1.6, 4.74), (0, 0, .74), (3, 1), 120)
    area((-.3, -3.6, 1.5), (0, 0, .8), (.8, 2.4), 28, (1, .93, .85)); area((0, 3, 7), (0, 9, 2.5), (6, 3), 420, (1, .93, .85))

def strength(m, value): m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = value
def mix(a, b, t): return Vector(a).lerp(Vector(b), t)
def aim(o, loc, target): o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

def macro():
    """Plan 1 : dans le noir, une lumière glisse sur le tissu et l'aluminium cranté."""
    speaker("terre"); backdrop(); cam = camera((1, -2, 2), (0, 0, 1), 85); d = cam.data.dof; d.use_dof, d.focus_distance, d.aperture_fstop = True, 1.75, .9; slide, rim = area((0, 0, 3), (0, 0, 1), (.25, 1.6), 46, (1, .93, .84)), area((2.4, 1.2, 2.6), (0, 0, 1.3), (.6, 2), 60, (.82, .9, 1))
    def at(t): strength(LED, 0); aim(slide, (-2.6 + 4.4 * smooth(t), -1.9, 2.3), (.05, -.4, 1.25)); aim(cam, mix((.95, -2.02, 1.86), (.35, -2.10, 1.70), t), mix((.16, -.5, 1.38), (-.04, -.5, 1.30), t))
    return at

def wake():
    """Plan 2 : l'anneau s'allume, vu de dessus."""
    speaker("terre"); backdrop(); cam = camera((1, -2, 3), (0, 0, 1.4), 70); area((-2.5, 1.5, 4), (0, 0, 1.4), (1.5, 1.5), 40, (1, .94, .86)); area((2.6, .8, 2.6), (0, 0, 1.3), (.4, 2.4), 60, (.82, .9, 1)); glow = bpy.data.lights.new("g", "POINT"); glow.color = (1, .8, .55); glow.shadow_soft_size = .3; o = bpy.data.objects.new("g", glow); o.location = (0, 0, 1.95); o.visible_glossy = False; S.collection.objects.link(o)
    def at(t): k = smooth((t - .18) / .35); strength(LED, 4.5 * k); glow.energy = 5 * k; aim(cam, mix((-1.15, -2.5, 3.1), (-.35, -2.75, 2.75), smooth(t)), (0, -.02, 1.42))
    return at

def colour(tint, turn):
    """Plan 3 : les trois coloris, même cadrage."""
    def build():
        speaker(tint); backdrop(); closed_lights(); cam = camera((1.5, -6.6, 2.35), (0, 0, .72), 72); strength(LED, 3)
        def at(t): a = turn + .22 * t; aim(cam, (6.7 * math.sin(a), -6.7 * math.cos(a), 2.25), (0, 0, .74))
        return at
    return build

def teardown():
    """Plan 4 : l'enceinte s'incline, s'ouvre pièce par pièce, tient la pose puis se referme."""
    root = speaker("terre", .0001); backdrop(-6); exploded_lights(); cam = camera((0, -15, 2.6), (0, 0, 2), 70); strength(LED, 3); views = []
    for t in (.0001, 1): cam.data.lens, cam.data.shift_x, cam.data.shift_y = 70, 0, 0; pose(root, t); fit(root, .05 if t > .5 else .2, 190); views.append((cam.data.lens, cam.data.shift_x, cam.data.shift_y))
    def at(t):
        s = min(1, t / .46) if t < .5 else 1 - max(0, (t - .64) / .36); pose(root, s); k = smooth(s); cam.data.lens, cam.data.shift_x, cam.data.shift_y = (a + (b - a) * k ** .7 for a, b in zip(*views)); aim(cam, (.9 * (t - .5), -15, 2.6), (0, 0, 2))
    return at

def last():
    """Plan 5 : plan final, la lumière monte puis s'éteint."""
    speaker("terre"); backdrop(); closed_lights(); cam = camera((0, -7, 1.6), (0, 0, .75), 70); lamps = [(o.data, o.data.energy) for o in S.objects if o.type == "LIGHT"]
    def at(t):
        k = smooth(t / .3) * (1 - smooth((t - .8) / .2))
        for d, e in lamps: d.energy = e * k
        strength(LED, 3 * (1 - smooth((t - .88) / .12))); aim(cam, mix((-1.3, -7.4, 1.9), (-.6, -6.6, 1.75), t), (0, 0, .74))
    return at

SHOTS = ((macro, 76), (wake, 62), (colour("terre", -.12), 22), (colour("sable", .06), 22), (colour("nuit", .22), 26), (teardown, 156), (last, 68))
def film(out, step, backwards=False):
    """Images du film, à 24 par seconde ; step > 1 n'en calcule qu'une sur step, pour vérifier.
    Une image déjà présente est gardée : deux Blender peuvent se partager le film, l'un depuis la fin."""
    os.makedirs(f"{out}/film", exist_ok=True); starts = [sum(c for _, c in SHOTS[:k]) for k in range(len(SHOTS))]; order = list(zip(starts, SHOTS))
    for first, (build, count) in reversed(order) if backwards else order:
        clear(); at = build()
        for i in range(0, count, step):
            path = f"{out}/film/{first + i:04d}.png"
            if not os.path.exists(path): at(i / (count - 1)); render(path)

FRAMES = 32
def main(out, width, samples, *views):
    for name in views:
        setup(width, samples, 16 / 9 if name == "eclatee-tete" or name.startswith("film") else 1.6)
        if name.startswith("film"): film(out, int(name[4:].strip("-") or 1), name.endswith("-")); continue
        if name in TINTS:
            clear(); speaker(name); backdrop(); closed_lights(); camera((1.5, -6.6, 2.35), (0, 0, .72), 74); render(f"{out}/{name}.png"); continue
        for i in range(FRAMES) if name == "demontage" else (FRAMES - 1,):
            clear(); root = speaker("terre", max(i / (FRAMES - 1), .0001)); backdrop(-6); exploded_lights(); camera((0, -15, 2.6), (0, 0, 2), 70)
            fit(root, .045, 190); render(f"{out}/{name}-{i:02d}.png" if name == "demontage" else f"{out}/{name}.png")

if __name__ == "__main__": main(*arguments())
