"""Couvertures des articles du blog, en 3:2 : Blender -b --python couvertures.py -- <dossier> <largeur> <échantillons> <vues…>"""
import os, random
sys_path = os.path.dirname(os.path.abspath(__file__)); import sys; sys.path.insert(0, sys_path)
import atelier
from atelier import *

TERRE, SABLE, BLEU, GRIS = mat("Terre cuite", (.50, .15, .06), .5), mat("Sable", (.56, .46, .34), .6), mat("Bleu nuit", (.04, .085, .16), .45), mat("Gris", (.16, .16, .17), .55)
PAPIER, ENCRE, CARTON = mat("Papier", (.80, .77, .70), .7), mat("Encre", (.05, .05, .06), .6), mat("Carton", (.42, .26, .13), .8)
OR, VERRE = mat("Or", (.80, .52, .20), .24, 1.0), mat("Verre", (1, 1, 1), .0, Transmission_Weight=1.0, IOR=1.45)
OEIL = mat("Voyant", (1, 1, 1), .4, Emission_Color=(1, .55, .25, 1), Emission_Strength=5.0)

def plaque(w, h, r, depth, m, loc=(0, 0, 0), rot=(0, 0, 0), k=.012):
    """Plaque aux coins ronds, centrée, épaisse de depth selon son axe z."""
    c = bpy.data.curves.new("plaque", "CURVE"); c.dimensions = "2D"; c.fill_mode = "BOTH"; k = min(k, depth * .45); c.extrude = depth / 2 - k; c.bevel_depth = k; c.bevel_resolution = 4; c.offset = -k
    pts = [(sx * (w / 2 - r) + r * math.cos(a), sy * (h / 2 - r) + r * math.sin(a)) for q, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))) for a in ((q + i / 10) * math.pi / 2 for i in range(11))]
    s = c.splines.new("POLY"); s.points.add(len(pts) - 1); s.use_cyclic_u = True
    for p, (x, y) in zip(s.points, pts): p.co = (x, y, 0, 1)
    return add("plaque", c, m, loc, rot)

def ecrit(text, size, m, loc, rot=(0, 0, 0), depth=.01, align="CENTER"):
    c = bpy.data.curves.new("texte", "FONT"); c.body = text; c.size = size; c.align_x = align; c.align_y = "CENTER"; c.extrude = depth; c.bevel_depth = min(.004, depth * .4); return add("texte", c, m, loc, rot)

def studio(cam, target, lens, warm=420, cold=260):
    backdrop(0, 5); camera(cam, target, lens)
    area((-4, -2.5, 6), target, (3.5, 2.5), warm, (1, .95, .88)); area((5, 1, 3.5), target, (1.2, 4), cold, (.84, .92, 1)); area((-5, 2.5, 2), target, (.8, 4), 160, (1, .85, .7)); area((0, -7, 1.5), target, (6, 1), 60)

TILT = math.radians(78)
def seo():
    """Une loupe devant une barre de recherche."""
    plaque(4.2, .84, .42, .16, PAPIER, (0, .2, .62), (TILT, 0, 0), .05); atelier.PART = None
    ecrit("pourquoi pas moi ?", .30, ENCRE, (-1.72, .105, .64), (TILT, 0, 0), .006, "LEFT")
    for x, h in ((-1.5, .36), (-.2, .5), (1.15, .28)): plaque(1.15, h * .6, .06, .1, (GRIS, TERRE, BLEU)[int(x * 2) % 3], (x, .9, 1.45 + h * .3), (TILT, 0, 0), .02)
    root = part("loupe", 0); lathe("anneau", [(.62, -.07), (.70, -.07), (.73, -.04), (.73, .04), (.70, .07), (.62, .07), (.60, .04), (.60, -.04), (.62, -.07)], LAITON); lathe("lentille", [(.0001, -.03), (.60, -.03), (.60, .03), (.0001, .03)], mat("Lentille", (1, 1, 1), .0, Transmission_Weight=1.0, IOR=1.08, Coat_Weight=.6))
    lathe("virole", rounded(.085, .70, .95, .02), LAITON, (0, 0, 0), 48, (math.pi / 2, 0, 0)); lathe("manche", [(.0001, .92), (.075, .92), (.09, 1.05), (.12, 1.4), (.125, 1.8), (.10, 2.02), (.05, 2.07), (.0001, 2.07)], TERRE, (0, 0, 0), 64, (math.pi / 2, 0, 0))
    root.location = (.95, -.75, 1.52); root.rotation_euler = (math.radians(80), math.radians(-38), math.radians(8)); studio((-.9, -8.6, 2.1), (.35, 0, .86), 60)

def refonte():
    """Une page web ouverte comme un objet : fond, images, textes, boutons."""
    root = bpy.data.objects.new("page", None); S.collection.objects.link(root)
    def couche(z): o = part("couche", z); o.parent = root; return o
    couche(0); plaque(3.0, 4.0, .16, .10, GRIS, k=.03)
    for x in range(-6, 7): cube(x * .22, 0, .055, .006, 3.6, .002, SOMBRE, k=.0005)
    couche(.75); plaque(3.0, 4.0, .16, .05, VERRE, k=.02); plaque(2.6, 1.35, .10, .07, TERRE, (0, .98, .05)); plaque(1.22, .9, .08, .07, BLEU, (-.69, -.35, .05)); plaque(1.22, .9, .08, .07, SABLE, (.69, -.35, .05))
    couche(1.5); plaque(2.6, .26, .08, .05, PAPIER, (0, 1.72, 0)); plaque(1.6, .17, .06, .05, PAPIER, (-.42, 1.15, 0)); plaque(1.1, .10, .05, .05, PAPIER, (-.67, .88, 0))
    for y, w in ((-1.05, 2.5), (-1.25, 2.3), (-1.45, 1.5)): plaque(w, .09, .04, .05, PAPIER, ((w - 2.6) / 2, y, 0))
    couche(2.15); plaque(.95, .30, .14, .10, OR, (-.74, .52, 0), k=.03); plaque(.95, .30, .14, .10, OR, (.78, -1.45, 0), k=.03)
    root.rotation_euler = (math.radians(38), math.radians(0), math.radians(38)); root.location = (0, 0, 2.2); studio((0, -11, 4.2), (0, 0, 2.6), 62, 700, 420); bpy.context.view_layer.update(); fit(root, .09)

def prix():
    """Des piles de pièces qui montent, et une étiquette."""
    random.seed(4)
    for i, n in enumerate((3, 6, 10, 15)):
        for k in range(n):
            x, y = -1.75 + i * .98 + random.uniform(-.03, .03), random.uniform(-.03, .03); m = (ACIER, LAITON, OR, OR)[i]
            lathe("pièce", [(.0001, 0), (.37, 0), (.385, .012), (.385, .088), (.37, .1), (.33, .1), (.32, .086), (.0001, .086)], m, (x, y, k * .103), 160, (0, 0, random.uniform(0, 6)), (90, .008, .38))
        ecrit("€", .34, m, (-1.75 + i * .98, 0, n * .103 - .012), (0, 0, random.uniform(-.5, .5)), .008)
    root = part("étiquette", 0); plaque(1.15, .68, .10, .045, TERRE, k=.015); lathe("œillet", [(.05, -.03), (.09, -.03), (.09, .03), (.05, .03), (.05, -.03)], LAITON, (-.42, 0, 0), 48); ecrit("devis", .25, PAPIER, (.09, 0, .024), (0, 0, 0), .004)
    wire([(-.42, 0, .05), (-.75, .18, .10), (-1.0, .05, .03), (-.78, -.14, .0), (-.42, 0, -.02)], .012, FIL); root.location = (-.95, -.95, .05); root.rotation_euler = (0, 0, math.radians(16)); studio((-2.1, -7.4, 3.1), (-.15, 0, .62), 58)

def colis():
    """Un colis ouvert, prêt à partir : la boutique en ligne."""
    w, d, h, t = 2.0, 1.4, 1.1, .035
    for x, y, a, b in ((0, -d / 2, w, t), (0, d / 2, w, t), (-w / 2, 0, t, d), (w / 2, 0, t, d)): cube(x, y, 0, a, b, h, CARTON, k=.006)
    cube(0, 0, 0, w, d, t, CARTON)
    for s in (-1, 1):
        plaque(w, .68, .02, t, CARTON, (0, s * (d / 2 + .25), h + .22), (s * math.radians(-42), 0, 0), .006); plaque(.66, d, .02, t, CARTON, (s * (w / 2 + .27), 0, h + .16), (0, s * math.radians(30), 0), .006)
    cube(0, -d / 2 - .019, .0, .26, .004, h, SABLE, k=.001); plaque(.62, .42, .02, .006, PAPIER, (.56, -d / 2 - .022, .66), (math.pi / 2, 0, 0), .001)
    for i in range(16): cube(.33 + i * .029, -d / 2 - .0265, .55, .006 + .009 * (i * 7 % 3) / 2, .002, .16, ENCRE, k=.0002)
    for x, r, c, z in ((-.5, .30, TERRE, 1.25), (.12, .22, BLEU, 1.42), (.58, .25, SABLE, 1.15)): cyl(x, .1, r, .1, z, c, .05, 96); cyl(x, .1, r * .55, z, z + .14, LAITON, .02, 64)
    studio((-3.2, -7, 3.3), (0, 0, .82), 62)

def cahier():
    """Une planchette, une liste cochée, un stylo."""
    plaque(2.5, 3.4, .12, .07, CUIR, (0, 0, .05), k=.02); plaque(2.2, 2.95, .03, .012, PAPIER, (0, -.12, .095), k=.003); plaque(2.2, 2.95, .03, .008, PAPIER, (.03, -.14, .086), (0, 0, .012), .002)
    plaque(1.0, .24, .06, .07, ACIER, (0, 1.5, .13), k=.02); lathe("rouleau", rounded(.07, -.42, .42, .02), ACIER, (0, 1.44, .19), 48, (0, math.pi / 2, 0)); plaque(1.35, .15, .05, .005, ENCRE, (-.25, 1.02, .104), k=.001)
    for i in range(6):
        y = .66 - i * .34; plaque(.17, .17, .03, .008, TERRE if i < 4 else GRIS, (-.84, y, .104), k=.002); plaque((1.35, 1.1, 1.45, .9, 1.25, 1.0)[i], .06, .03, .004, GRIS, (-.6 + (1.35, 1.1, 1.45, .9, 1.25, 1.0)[i] / 2, y, .103), k=.001)
        if i < 4: wire([(-.885, y, .115), (-.85, y - .04, .115), (-.785, y + .05, .115)], .012, PAPIER)
    lathe("stylo", [(.0001, 0), (.012, .03), (.02, .12), (.065, .34), (.075, .5), (.075, 1.75), (.06, 1.8), (.06, 1.83), (.078, 1.84), (.078, 2.35), (.05, 2.42), (.0001, 2.42)], BLEU, (.34, -1.05, .18), 64, (math.radians(90), 0, math.radians(146))); studio((-1.5, -5.8, 5.0), (.02, -.05, .1), 60)

def choisir():
    """Des pions semblables, un seul qui convient."""
    pion = [(.0001, 0), (.36, 0), (.38, .03), (.38, .10), (.34, .15), (.30, .17), (.30, .21), (.23, .27), (.16, .42), (.125, .62), (.12, .74), (.20, .79), (.21, .82), (.20, .85), (.13, .88)] + [(.225 * math.sin(a), 1.075 - .225 * math.cos(a)) for a in (.55 + i / 24 * (math.pi - .55) for i in range(25))]
    for i in range(7):
        for j in range(3):
            x, y = (i - 3) * 1.02 + (j % 2) * .5, j * 1.05
            if (i, j) != (3, 0): lathe("pion", pion, GRIS, (x, y, 0), 128)
    lathe("élu", [(r * 1.08, h * 1.08) for r, h in pion], TERRE, (0, -.75, 0), 160); studio((-1.7, -6.6, 2.0), (.1, 0, .55), 62); c = S.camera.data.dof; c.use_dof, c.focus_distance, c.aperture_fstop = True, 6.35, .35

def vitesse():
    """Un compteur : trois mesures, une aiguille dans la bonne zone."""
    root = part("compteur", 0); lathe("boîtier", [(.0001, -.3), (1.5, -.3), (1.66, -.22), (1.7, -.05), (1.7, .12), (1.64, .2), (1.52, .2), (1.48, .12), (1.46, .0), (.0001, .0)], SOMBRE); lathe("lunette", [(1.5, .17), (1.72, .17), (1.72, .22), (1.66, .25), (1.52, .25), (1.5, .17)], ACIER)
    for k in range(41):
        a = math.radians(225 - k * 6.75); big = k % 5 == 0; r = 1.3 if big else 1.34; m = TERRE if k < 14 else SABLE if k < 27 else PAPIER; cube(r * math.cos(a), r * math.sin(a), .0, .16 if big else .08, .03 if big else .014, .02, m, a, .002)
        if k % 10 == 0: ecrit(str(k * 5 // 2), .17, PAPIER, (1.03 * math.cos(a), 1.03 * math.sin(a), .008), depth=.003)
    for i, (nom, v) in enumerate((("LCP", .85), ("INP", .92), ("CLS", .97))): ecrit(nom, .105, PAPIER, (-.42, -.42 - i * .19, .008), depth=.002); plaque(.62, .05, .024, .008, GRIS, (.13, -.42 - i * .19, .006), k=.002); plaque(.62 * v, .05, .024, .012, OR, (.13 - .31 * (1 - v), -.42 - i * .19, .008), k=.002)
    a = math.radians(225 - 37.5 * 6.75); plaque(1.3, .055, .024, .02, TERRE, (.47 * math.cos(a), .47 * math.sin(a), .07), (0, 0, a), .006); cyl(0, 0, .12, .0, .13, ACIER, .03, 64); atelier.PART = None; root.location = (0, 0, 1.62); root.rotation_euler = (math.radians(66), 0, math.radians(-14)); cube(0, .45, 0, 1.9, 1.5, .14, SOMBRE, k=.04); cube(.05, .62, .1, .5, .3, 1.5, SOMBRE, k=.05); studio((-1.1, -9.2, 2.6), (0, 0, 1.5), 62)

def delai():
    """Un sablier."""
    verre = [(.05, 1.5), (.07, 1.62), (.2, 1.8), (.46, 2.02), (.62, 2.3), (.64, 2.62), (.60, 2.78)]; flip = [(r, 3.0 - h) for r, h in reversed(verre)]
    lathe("verre", [(r, h) for r, h in flip] + verre + [(r - .03, h) for r, h in reversed(verre)] + [(r - .03 if r > .06 else .03, h) for r, h in reversed(flip)], VERRE, n=128)
    lathe("sable haut", [(.0001, 1.56), (.035, 1.58), (.16, 1.80), (.42, 2.02), (.50, 2.14), (.25, 2.06), (.0001, 2.0)], TERRE, n=96); lathe("sable bas", [(.0001, .24), (.56, .24), (.60, .42), (.58, .50), (.35, .68), (.12, .88), (.0001, .95)], TERRE, n=96); cyl(0, 0, .012, .9, 1.57, TERRE, n=12)
    for z in (0, 2.8): cyl(0, 0, .86, z, z + .2, CUIR, .05, 128); cyl(0, 0, .70, z + (.2 if z == 0 else -.03), z + (.23 if z == 0 else .0), LAITON, .008, 128)
    for x, y, a in ring(3, .74, .5): lathe("colonne", [(.04, .2), (.07, .24), (.05, .36), (.04, .8), (.055, 1.5), (.04, 2.2), (.05, 2.64), (.07, 2.76), (.04, 2.8)], LAITON, (x, y, 0), 48)
    for i in range(3): plaque(.9, .9, .06, .14, (PAPIER, SABLE, GRIS)[i], (1.75 + i * .09, .5 - i * .08, .08 + i * .15), (0, 0, .2 + i * .24), .02)
    studio((-1.6, -8.4, 2.8), (.45, 0, 1.45), 60, 560, 380)

def serveurs():
    """Une baie de serveurs."""
    random.seed(8)
    for c, x in enumerate((-1.45, 0, 1.45)):
        cube(x, .5, 0, 1.3, 1.6, 3.3, SOMBRE, k=.03)
        for r in range(10):
            z = .18 + r * .31; cube(x, -.32, z, 1.16, .1, .27, (GRIS, COQUE)[(r + c) % 2], k=.012)
            if (r + c) % 3 == 0:
                for k in range(4): plaque(.25, .19, .02, .03, SOMBRE, (x - .40 + k * .27, -.38, z + .135), (math.pi / 2, 0, 0), .006); cube(x - .49 + k * .27, -.40, z + .06, .03, .01, .03, OEIL if random.random() < .6 else NOIR, k=.003)
            else:
                for k in range(17): cube(x - .48 + k * .045, -.372, z + .05, .018, .01, .17, NOIR, k=.001)
                for k in range(3): cube(x + .38 + k * .06, -.373, z + .17, .028, .012, .028, OEIL if random.random() < .75 else LEDP, k=.004)
    studio((-4.2, -9.6, 2.4), (.0, 0, 1.62), 58, 640, 520)

def migration():
    """Les vieux blocs passent sous un portique et ressortent neufs."""
    cube(0, 0, .0, 6.6, 1.3, .22, SOMBRE, k=.05); cube(0, 0, .22, 6.5, 1.0, .05, CAOUT, k=.01); random.seed(3)
    for k in range(27): cyl(-3.1 + k * .24, -.64, .05, .06, .16, ACIER, n=24)
    for s in (-1, 1): cube(0, s * .78, .0, .85, .24, 1.75, PAPIER, k=.05)
    cube(0, 0, 1.6, .95, 1.85, .34, PAPIER, k=.06); cube(0, -.915, .35, .05, .02, 1.15, OEIL, k=.004); cube(-.478, 0, 1.58, .02, 1.3, .04, OEIL, k=.004)
    for i, x in enumerate((-2.75, -1.95, -1.15)): cube(x, random.uniform(-.06, .06), .27, .56, .56, .56, GRIS, random.uniform(-.3, .3), .012)
    for x in (.95, 1.8, 2.65): cube(x, 0, .27, .62, .62, .62, TERRE, 0, .09); plaque(.30, .30, .07, .02, PAPIER, (x, -.312, .58), (math.pi / 2, 0, 0), .006)
    studio((-2.9, -8.2, 3.3), (-.05, 0, .72), 54)

def balance():
    """Deux façons de faire un site, sur une balance."""
    cyl(0, 0, .75, 0, .12, SOMBRE, .04, 128); lathe("mât", [(.16, .12), (.10, .2), (.06, .5), (.05, 1.6), (.06, 2.35), (.10, 2.45), (.10, 2.55), (.0001, 2.62)], LAITON, n=64); tilt = math.radians(-5); cube(0, 0, 2.43, .1, .1, .1, LAITON)
    plaque(3.5, .12, .05, .08, LAITON, (0, 0, 2.5), (math.pi / 2, tilt, 0), .02)
    for s in (-1, 1):
        x, z = s * 1.68 * math.cos(tilt), 2.5 - s * 1.68 * math.sin(tilt); cyl(x, 0, .72, z - 1.55, z - 1.5, LAITON, .02, 128); lathe("bord", [(.70, -.03), (.75, .0), (.74, .07), (.70, .05)], LAITON, (x, 0, z - 1.52))
        for px, py, a in ring(3, .70, .5): wire([(x, 0, z - .04), (x + px, py, z - 1.48)], .009, LAITON)
        if s < 0: cube(x, 0, z - 1.5, .62, .62, .62, NOIR, .45, .05); ecrit("N", .42, PAPIER, (x + .314 * math.sin(.45), -.314 * math.cos(.45), z - 1.19), (math.pi / 2, 0, .45), .006)
        else:
            for k in range(3): cube(x, 0, z - 1.5 + k * .2, .78 - k * .07, .6 - k * .04, .19, (BLEU, SABLE, TERRE)[k], k * .14, .02)
            ecrit("W", .3, PAPIER, (x + .03, -.02, z - .895), (0, 0, .25), .006)
    studio((-1.5, -8.2, 2.9), (0, 0, 1.45), 60, 560, 360)

def lent():
    """Un escargot sur une barre de chargement."""
    plaque(4.9, .62, .31, .22, GRIS, (0, 0, .12), k=.05); plaque(1.9, .40, .19, .06, TERRE, (-1.38, 0, .24), k=.02)
    n, k = 28, 260; rings = []
    for j in range(k):
        t = j / (k - 1); a = -2.3 + t * 3.3 * math.tau; grow = math.exp((t - 1) * 2.9); R, r = .60 * grow, .315 * grow; side = -.36 * (1 - grow)
        c = Vector((R * math.cos(a), side, R * math.sin(a))); u = Vector((math.cos(a), 0, math.sin(a))); rib = 1 + .018 * math.sin(t * 190); rings.append([tuple(c + (u * math.cos(b) + Vector((0, 1, 0)) * math.sin(b)) * r * rib) for b in (i / n * math.tau for i in range(n))])
    coquille = skin("coquille", rings, mat("Coquille", (.46, .24, .10), .3, Coat_Weight=.6)); coquille.location = (-.52, .0, 1.14); coquille.rotation_euler = (0, math.radians(20), 0); corps = []
    for x, z, w, h in ((-1.75, .29, .02, .01), (-1.5, .31, .13, .04), (-1.1, .35, .23, .09), (-.6, .42, .28, .16), (-.1, .43, .28, .17), (.25, .44, .25, .18), (.5, .53, .22, .20), (.68, .70, .19, .19), (.80, .88, .17, .17), (.92, .99, .13, .13), (1.0, 1.03, .07, .07), (1.03, 1.04, .01, .01)): corps.append([(x - (.5 * h * math.sin(b) if x > .4 else 0), w * math.cos(b), z + h * math.sin(b)) for b in (i / 32 * math.tau for i in range(32))])
    peau = mat("Peau", (.34, .25, .17), .42, Coat_Weight=.5, Subsurface_Weight=.2); o = skin("corps", corps, peau); s = o.modifiers.new("s", "SUBSURF"); s.levels = s.render_levels = 2
    for s in (-1, 1): wire([(.84, s * .07, 1.0), (.93, s * .11, 1.22), (1.02, s * .15, 1.42)], .024, peau); lathe("œil", [(.045 * math.sin(a), -.045 * math.cos(a)) for a in (i / 12 * math.pi for i in range(13))], GLACE, (1.02, s * .15, 1.44), 32); wire([(.98, s * .06, .93), (1.09, s * .09, .86)], .018, peau)
    studio((1.3, -7.0, 1.9), (-.05, 0, .74), 62)

def local():
    """Un repère planté dans un quartier traversé par un fleuve."""
    random.seed(12); cube(0, 0, 0, 6.4, 4.6, .12, GRIS, k=.05); eau = mat("Eau", (.03, .09, .14), .08, Coat_Weight=1.0)
    def fleuve(y): return 1.15 + .5 * math.sin(y * 1.1)
    bord = [(fleuve(y / 10) - .34, y / 10) for y in range(-22, 23)] + [(fleuve(y / 10) + .34, y / 10) for y in range(22, -23, -1)]; me = bpy.data.meshes.new("eau"); me.from_pydata([(x, y, .124) for x, y in bord], [], [(i, i + 1, len(bord) - 2 - i, len(bord) - 1 - i) for i in range(44)]); add("eau", me, eau)
    for i in range(13):
        for j in range(9):
            x, y = -2.85 + i * .475, -1.95 + j * .487
            if abs(x - fleuve(y)) < .62 or math.hypot(x + .5, y + .1) < .5 or (y < 0 and -1.15 < x < -.35 and y > -1.7): continue
            cube(x, y, .12, .36, .37, random.choice((.18, .25, .32, .4, .5)) * (1.5 if random.random() < .1 else 1), random.choice((PAPIER, SABLE, SABLE, PAPIER, TERRE)), 0, .018)
    for y in (-1.2, .55): plaque(1.0, .13, .02, .05, PAPIER, (fleuve(y), y, .2), k=.012)
    lathe("repère", [(.0001, .14), (.012, .15)] + [(.5 * math.cos(a), 1.45 + .5 * math.sin(a)) for a in (math.radians(-22.5 + i * 112.5 / 40) for i in range(40))] + [(.0001, 1.95)], mat("Repère", (.55, .13, .05), .25, Coat_Weight=.8), (-.5, -.1, 0), 128)
    lathe("pastille", rounded(.21, 0, .05, .02), PAPIER, (-.5, -.56, 1.46), 64, (math.pi / 2, 0, 0)); lathe("socle", [(.14, .125), (.30, .125), (.30, .14), (.14, .14)], OEIL, (-.5, -.1, 0), 96); studio((-2.6, -7.2, 4.4), (.0, -.1, .55), 58, 560, 360)

def formats():
    """Une fenêtre de site et un téléphone."""
    r = (math.radians(82), 0, math.radians(14)); root = part("fenêtre", 0); plaque(3.5, 2.35, .12, .09, PAPIER, k=.02); plaque(3.5, .26, .10, .10, GRIS, (0, 1.045, .004), k=.02)
    for i, m in enumerate((TERRE, SABLE, BLEU)): cyl(-1.6 + i * .14, 1.045, .04, .05, .062, m, .004, 32)
    plaque(1.9, .11, .05, .01, SOMBRE, (.1, 1.045, .057), k=.002); plaque(1.5, 1.05, .06, .03, TERRE, (.84, .18, .055), k=.01); plaque(1.3, .15, .05, .02, ENCRE, (-.9, .56, .05), k=.004)
    for i, w in enumerate((1.4, 1.25, .9)): plaque(w, .06, .03, .01, SABLE, (-1.55 + w / 2, .28 - i * .13, .05), k=.002)
    plaque(.62, .2, .09, .03, OR, (-1.24, -.2, .055), k=.01)
    for i, m in enumerate((SABLE, BLEU, GRIS)): plaque(1.0, .42, .05, .02, m, (-1.09 + i * 1.09, -.78, .05), k=.006)
    root.location = (-.55, .35, 1.22); root.rotation_euler = r; tel = part("téléphone", 0); plaque(1.02, 2.1, .17, .11, SOMBRE, k=.03); plaque(.95, 2.03, .14, .012, GLACE, (0, 0, .054), k=.003); plaque(.26, .07, .034, .006, NOIR, (0, .88, .064), k=.001); plaque(.8, .62, .07, .02, TERRE, (0, .42, .066), k=.005)
    for i in range(3): plaque(.8, .2, .06, .012, (SABLE, PAPIER, SABLE)[i], (0, -.06 - i * .26, .064), k=.003)
    for i in range(4): cyl(-.3 + i * .2, -.87, .045, .062, .072, OR if i == 0 else GRIS, .003, 32)
    tel.location = (1.5, -.75, 1.07); tel.rotation_euler = (math.radians(80), 0, math.radians(-16)); studio((-.4, -8.2, 2.1), (.1, 0, 1.12), 60, 460, 300)

VUES = dict(seo=seo, refonte=refonte, prix=prix, colis=colis, cahier=cahier, choisir=choisir, vitesse=vitesse, delai=delai, serveurs=serveurs, migration=migration, balance=balance, lent=lent, local=local, formats=formats)
def main(out, width, samples, *names):
    setup(width, samples, 1.5)
    for name in names or VUES: clear(); atelier.PART = None; VUES[name](); render(f"{out}/blog-{name}.png")

if __name__ == "__main__": main(*arguments())
