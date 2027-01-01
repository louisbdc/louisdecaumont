"""Montre automatique imaginée pour l'article « comment fonctionne une montre automatique ».
Mouvement simplifié mais complet : rotor, barillet, rouage, échappement, balancier. Aucune marque.
blender -b --factory-startup --python blender/montre.py -- <dossier> <largeur> <échantillons> <vue> [<vue>...]
Vues : montre, montre-eclatee, montre-mouvement. Une unité = un centimètre."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import atelier
from atelier import *


def brushed(m, axis="Z", amount=.75):
    """Satinage : reflets étirés autour de l'axe de la pièce."""
    nt = m.node_tree; t = nt.nodes.new("ShaderNodeTangent"); t.direction_type = "RADIAL"; t.axis = axis
    nt.links.new(t.outputs[0], nt.nodes["Principled BSDF"].inputs["Tangent"]); nt.nodes["Principled BSDF"].inputs["Anisotropic"].default_value = amount; return m


def striped(m, scale=3.4, depth=.02):
    """Côtes de Genève : vagues parallèles gravées."""
    nt = m.node_tree; co, w, b = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeTexWave"), nt.nodes.new("ShaderNodeBump")
    w.inputs["Scale"].default_value = scale; w.inputs["Distortion"].default_value = 0; b.inputs["Distance"].default_value = depth; b.inputs["Strength"].default_value = .05; r = nt.nodes.new("ShaderNodeMapRange"); r.inputs["To Min"].default_value, r.inputs["To Max"].default_value = .20, .46; nt.links.new(w.outputs["Fac"], r.inputs[0]); nt.links.new(r.outputs[0], nt.nodes["Principled BSDF"].inputs["Roughness"])
    nt.links.new(co.outputs["Object"], w.inputs["Vector"]); nt.links.new(w.outputs["Fac"], b.inputs["Height"]); nt.links.new(b.outputs[0], nt.nodes["Principled BSDF"].inputs["Normal"]); return m


POLI, SATINE = mat("Acier poli", (.60, .60, .61), .12, 1.0), brushed(mat("Acier satine", (.50, .50, .51), .30, 1.0))
CADRAN = brushed(mat("Cadran soleil", (.012, .035, .095), .32, .85, Coat_Weight=1.0), amount=.9)
PLATINE, PONT = mat("Platine rhodiee", (.34, .34, .35), .36, 1.0), striped(mat("Ponts", (.40, .40, .41), .28, 1.0), 3.4)
OR, RUBIS = mat("Laiton dore", (.80, .56, .26), .24, 1.0), mat("Rubis", (.55, .012, .05), .05, Transmission_Weight=.5, IOR=1.76, Coat_Weight=1.0)
ROTOR, BLEUI = striped(mat("Masse", (.60, .40, .20), .26, 1.0), 3.4), mat("Acier bleui", (.02, .045, .30), .2, 1.0)
SAPHIR = mat("Saphir", (1, 1, 1), .0, Transmission_Weight=1.0, IOR=1.16); LUMI = mat("Luminova", (.72, .80, .70), .6)
TAN, DOUBLURE = mat("Cuir brun", (.16, .07, .03), .48, Coat_Weight=.15), mat("Doublure", (.36, .24, .14), .7)


def flat(name, outlines, z, h, m, bevel=.008, loc=(0, 0), turn=0.0):
    """Pièce découpée à plat et anglée : premier contour plein, les suivants percés."""
    c = bpy.data.curves.new(name, "CURVE"); c.dimensions = "2D"; c.fill_mode = "BOTH"; c.extrude = max(.0005, h / 2 - bevel); c.bevel_depth = bevel; c.bevel_resolution = 2; c.offset = -bevel
    for pts in outlines:
        s = c.splines.new("POLY"); s.points.add(len(pts) - 1); s.use_cyclic_u = True
        for p, (x, y) in zip(s.points, pts): p.co = (x, y, 0, 1)
    return add(name, c, m, (*loc, z + h / 2), (0, 0, turn))


def circle(r, x=0.0, y=0.0, n=64, a0=0.0, a1=math.tau): return [(x + r * math.cos(a0 + (a1 - a0) * i / n), y + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + (a1 - a0 < math.tau - .01))]


def toothed(r, teeth, depth):
    out = []
    for k in range(teeth):
        for f, q in ((.0, -depth), (.18, -depth), (.34, -.25 * depth), (.46, 0), (.54, 0), (.66, -.25 * depth), (.82, -depth)): a = (k + f) / teeth * math.tau; out.append(((r + q) * math.cos(a), (r + q) * math.sin(a)))
    return out


def spoked(rim, hub, count, width):
    """Évidements entre les bras d'une roue."""
    holes = []
    for k in range(count):
        a0, a1 = k / count * math.tau, (k + 1) / count * math.tau; go, gi = width / rim / 2, width / hub / 2
        holes.append(circle(rim, n=18, a0=a0 + go, a1=a1 - go) + circle(hub, n=6, a0=a1 - gi, a1=a0 + gi)[::1])
    return holes


def wheel(x, y, r, teeth, z, m=OR, pinion=.08, spokes=5, h=.035, turn=0.0, arbor=True):
    flat("roue", [toothed(r, teeth, r * .075 if teeth < 70 else .03), *spoked(r * .80, max(.11, r * .28), spokes, r * .14)], z, h, m, .004, (x, y), turn)
    if arbor: flat("pignon", [toothed(pinion, 9, pinion * .32)], z - .12, .13, ACIER, .003, (x, y)); cyl(x, y, .018, z - .2, z + .15, ACIER, n=20)


def jewel(x, y, z, r=.062):
    """Rubis serti dans son chaton doré."""
    lathe("chaton", rounded(r * 1.55, 0, .012, .004, hole=r), OR, (x, y, z), 40); lathe("rubis", [(.016, .004), (.022, .012), (r * .7, .014), (r, .004), (r, -.02), (.016, -.02), (.016, .004)], RUBIS, (x, y, z), 40)


def slotted(x, y, z, r=.06, turn=.6):
    cyl(x, y, r, z, z + .03, BLEUI, k=.006, n=40); cube(x, y, z + .0225, r * 1.9, r * .26, .009, NOIR, turn, k=.001)


# Centres du rouage : chaque roue engrène sur le pignon de la suivante
BARREL, CENTER, THIRD, FOURTH, ESCAPE, ANCHOR, BALANCE = (-.72, .58), (0, 0), (.573, -.209), (.35, -.61), (-.06, -.72), (-.36, -.77), (-.76, -.66)


def crystal(z):
    part("Glace", z); o = lathe("saphir", [(.0001, .0), (1.64, 0), (1.68, .03), (1.68, .12), (1.62, .16), *[(1.60 * math.cos(a) ** .9, .16 + .05 * math.sin(a)) for a in (i / 12 * math.pi / 2 for i in range(1, 12))], (.0001, .21)], SAPHIR, n=200); o.visible_shadow = False


def bezel(z):
    part("Lunette", z); lathe("lunette", [(1.69, 0), (1.99, 0), (2.02, .03), (2.00, .07), (1.80, .22), (1.72, .235), (1.69, .21), (1.69, 0)], POLI, n=240)


def case(z):
    part("Carrure", z); lathe("carrure", [(1.70, .0), (1.96, .0), (2.04, .05), (2.06, .14), (2.06, .64), (2.03, .71), (1.97, .74), (1.70, .74), (1.70, 0)], SATINE, n=240)
    for sx in (-1, 1):
        for sy in (-1, 1):                            # cornes
            pts = [(1.50, .74, .0), (1.85, .68, .0), (2.20, .48, -.05), (2.48, .22, -.15), (2.58, .05, -.20)]; rings = []
            for k, (y, top, low) in enumerate(pts): w = .20 - .018 * k; x = sx * (1.16 + .01 * k); rings.append([(x + w * power(math.cos(a), .45), sy * y, (top + low) / 2 + (top - low) / 2 * power(math.sin(a), .45)) for a in (i / 32 * math.tau for i in range(32))])
            skin("corne", rings if sy > 0 else [r[::-1] for r in rings], POLI)
    for sy in (-1, 1): lathe("barrette", rounded(.045, -1.0, 1.0, .01), ACIER, (0, sy * 2.38, .08), 24, (0, math.pi / 2, 0))
    lathe("tube", rounded(.11, 0, .16, .01), ACIER, (2.02, 0, .30), 40, (0, math.pi / 2, 0)); lathe("couronne", rounded(.27, 0, .30, .04), POLI, (2.14, 0, .30), 720, (0, math.pi / 2, 0), (36, .022, .24))
    lathe("fond de couronne", rounded(.16, .295, .312, .005), SATINE, (2.14, 0, .30), 60, (0, math.pi / 2, 0))


def hands(z):
    part("Aiguilles", z)
    for length, w, turn, h, lume in ((.98, .105, math.radians(54), .0, .60), (1.42, .085, math.radians(-54), .05, .95)):
        v = [(0, -.26, 0), (-w, 0, 0), (0, length, 0), (w, 0, 0), (0, -.26, .022), (0, length, .012), (-w, 0, -.004), (w, 0, -.004), (0, 0, .034)]; me = bpy.data.meshes.new("aiguille")
        me.from_pydata([(x, y, q + h) for x, y, q in v], [], [(0, 1, 8), (1, 2, 8), (2, 3, 8), (3, 0, 8), (0, 3, 2, 1)]); add("aiguille", me, POLI, rot=(0, 0, turn))
    o = flat("trotteuse", [[(-.008, 1.50), (.008, 1.50), (.016, 0), (.030, -.34), (-.030, -.34), (-.016, 0)]], .10, .012, mat("Trotteuse", (.72, .15, .03), .35), .002, turn=math.radians(150)); cyl(0, 0, .085, -.02, .035, POLI); cyl(0, 0, .060, .03, .135, POLI)


def dial(z):
    part("Cadran", z); lathe("cadran", rounded(1.66, -.045, 0, .01), CADRAN, n=200); lathe("rehaut", [(1.60, .0), (1.68, .0), (1.68, .12), (1.66, .12), (1.60, .0)], SATINE, n=200)
    for k in range(60):
        a = math.pi / 2 - k / 60 * math.tau; big = k % 5 == 0
        cube(1.535 * math.cos(a), 1.535 * math.sin(a), 0, .07 if big else .045, .012 if big else .007, .003, SERIG, a, k=.0005)
    for k in range(12):
        a = math.pi / 2 - k / 12 * math.tau
        for off in ((-.055, .055) if k == 0 else (0,)):
            x, y = 1.27 * math.cos(a) - off * math.sin(a), 1.27 * math.sin(a) + off * math.cos(a); long = .36 if k % 3 == 0 else .30
            cube(x, y, 0, long, .078, .045, POLI, a, k=.016); cube(x, y, .0455, long * .78, .026, .003, LUMI, a, k=.001)
    label("AUTOMATIQUE", 0, -.60, .001, .105, SERIG); label("28 800 alt/h", 0, -.76, .001, .075, SERIG)
    for x, y in ((-.9, .9), (.95, -.8)): cyl(x, y, .03, -.22, -.045, ACIER, n=24)


def plate(z):
    """Platine : tout le mouvement est vissé dessus. Le rouage se trouve sous elle, côté fond."""
    part("Platine", z); holes = [circle(.045, *p, 24) for p in (CENTER, THIRD, FOURTH, ESCAPE, ANCHOR, BALANCE)]
    flat("platine", [circle(1.60, n=160), *holes, circle(.50, *BARREL, 64), circle(.30, .95, .78, 48), circle(.16, -.1, 1.22, 32), circle(.12, 1.25, -.55, 32)], -.09, .09, PLATINE, .01)
    for k, (x, y) in enumerate((CENTER, THIRD, FOURTH, ESCAPE, ANCHOR, BALANCE)): jewel(x, y, .001, .05); jewel(x, y, -.092, .05)
    for x, y, a in ring(7, 1.47, .35): slotted(x, y, 0, .05, a)
    wheel(.95, .78, .25, 24, .0, ACIER, .07, 4, arbor=False); wheel(.60, 1.02, .17, 18, .0, ACIER, .05, 3, arbor=False)
    wheel(0, 0, .30, 30, -.112, OR, .07, 4, .02, arbor=False); wheel(.42, .18, .17, 20, -.112, ACIER, .05, 3, .02, arbor=False); wheel(.72, .42, .20, 22, -.112, ACIER, .05, 3, .02, arbor=False)   # minuterie, sous le cadran
    for k in range(70):                               # perlage
        x, y = 1.44 * math.sqrt((k * .618) % 1) * math.cos(k * 2.4), 1.44 * math.sqrt((k * .618) % 1) * math.sin(k * 2.4)
        if all(math.dist((x, y), p) > .16 for p in (CENTER, THIRD, FOURTH, ESCAPE, ANCHOR, BALANCE)) and math.dist((x, y), BARREL) > .58 and math.dist((x, y), (.95, .78)) > .36: lathe("perle", [(.02, .0008), (.075, .0016), (.08, .0002)], PLATINE, (x, y, 0), 24)


def train(z):
    """Barillet, roues du rouage et roue d'échappement."""
    part("Rouage", z); x, y = BARREL
    flat("barillet", [toothed(.72, 84, .035), circle(.09, n=24)], -.19, .05, OR, .004, BARREL); lathe("tambour", rounded(.63, -.14, .02, .012), OR, (x, y, 0), 100); cyl(x, y, .10, .0, .06, ACIER)
    for k in range(40): a = k / 40 * math.tau; lathe("ressort", [(.18 + .0105 * k, .0205), (.184 + .0105 * k, .0225), (.188 + .0105 * k, .0205)], ACIER, (x, y, 0), 64)
    wheel(*CENTER, .52, 72, -.06, pinion=.17); wheel(*THIRD, .38, 64, -.14, pinion=.09); wheel(*FOURTH, .35, 60, -.02, pinion=.08, spokes=4)
    teeth = [q for k in range(20) for q in ((.17, 0), (.235, .55), (.245, .80), (.225, .84), (.175, .62))]; pts = [(r * math.cos((i // 5 + f) / 20 * math.tau), r * math.sin((i // 5 + f) / 20 * math.tau)) for i, (r, f) in enumerate(teeth)]
    flat("roue d'echappement", [pts, *spoked(.145, .06, 4, .03)], -.10, .022, ACIER, .002, ESCAPE); flat("pignon", [toothed(.055, 7, .02)], -.2, .1, ACIER, .002, ESCAPE)


def regulator(z):
    """Ancre, balancier et spiral : ils libèrent l'énergie huit fois par seconde."""
    part("Organe reglant", z); ax, ay = ANCHOR
    flat("ancre", [[(-.34, .022), (-.38, .05), (-.38, .018), (-.33, .0), (-.38, -.018), (-.38, -.05), (-.34, -.022), (-.05, -.02), (.0, -.20), (.05, -.20), (.045, -.03), (.045, .03), (.05, .20), (.0, .20), (-.05, .02)]], .0, .03, ACIER, .003, ANCHOR, .14)
    for s in (-1, 1): cube(ax + .05, ay + s * .18, .0, .075, .028, .034, RUBIS, s * .25, k=.002)
    flat("balancier", [circle(.45, n=120), *spoked(.385, .07, 3, .05)], .08, .055, OR, .008, BALANCE); x, y = BALANCE
    for a in range(12): q = (a + .5) / 12 * math.tau; lathe("vis de reglage", rounded(.026, 0, .04, .006), OR, (x + .45 * math.cos(q), y + .45 * math.sin(q), .1075), 20, (0, math.pi / 2, q))
    wire([Vector((x + (.045 + .0195 * t) * math.cos(t * math.tau * 1.0), y + (.045 + .0195 * t) * math.sin(t * math.tau * 1.0), .165)) for t in (i / 12 for i in range(12 * 12))], .0036, BLEUI); cyl(x, y, .032, -.05, .25, ACIER, n=24); cyl(x, y, .075, .135, .15, ACIER, n=32)


def bridges(z):
    """Ponts côté fond : ils tiennent les pivots du rouage et du balancier."""
    part("Ponts", z); a0, a1 = math.radians(18), math.radians(196)
    flat("pont de barillet", [circle(1.56, n=80, a0=a0, a1=a1) + [(-.95, -.12), (-.45, -.10), (-.15, -.05), (.18, .16), (.60, .26)], circle(.10, *BARREL, 32), circle(.055, CENTER[0] - .0, .30, 20)], .0, .085, PONT, .014)
    flat("pont de rouage", [circle(1.56, n=50, a0=math.radians(-96), a1=math.radians(12)) + [(.70, .14), (.20, .02), (-.16, -.16), (-.20, -.46), (-.30, -.52), (-.28, -.98), (-.17, -1.20)], circle(.05, *THIRD, 20), circle(.05, *FOURTH, 20), circle(.05, *ESCAPE, 20)], .0, .085, PONT, .014)
    flat("coq", [[(-1.48, -.42), (-1.40, -.68), (-1.18, -.90), (-.84, -.78), (-.66, -.76), (-.62, -.64), (-.70, -.55), (-.88, -.53), (-1.10, -.48), (-1.24, -.32)], circle(.05, *BALANCE, 20)], .10, .07, PONT, .012)
    for p, h in ((THIRD, .086), (FOURTH, .086), (ESCAPE, .086), (BALANCE, .171), ((0, .30), .086)): jewel(*p, h, .05)
    for x, y, h in ((-1.05, 1.02, .085), (.55, 1.28, .085), (1.25, .55, .085), (-1.35, .16, .085), (1.33, -.45, .085), (.45, -1.32, .085), (-1.27, -.62, .17)): slotted(x, y, h, .075, x * 3)
    flat("rochet", [toothed(.40, 46, .035), circle(.07, n=4)], .086, .03, SATINE, .003, BARREL); slotted(*BARREL, .115, .085, .9); cyl(0, 0, .16, .08, .19, ACIER)
    label("26 RUBIS", .80, -.95, .0862, .085, NOIR, .75)


def rotor(z):
    """Masse oscillante : elle tourne avec les gestes et remonte le ressort."""
    part("Masse oscillante", z); a0, a1 = math.radians(-182), math.radians(2)
    windows = [circle(1.02, n=20, a0=math.radians(s), a1=math.radians(s + 48)) + circle(.48, n=10, a0=math.radians(s + 44), a1=math.radians(s + 4)) for s in (-172, -114, -56)]
    flat("masse", [circle(1.52, n=100, a0=a0, a1=a1) + [(.34, .10), (.26, .24), (0, .32), (-.26, .24), (-.34, .10)], *windows, circle(.16, n=40)], .0, .07, ROTOR, .012)
    flat("segment lourd", [circle(1.52, n=100, a0=a0, a1=a1) + circle(1.20, n=100, a0=a1, a1=a0)], .05, .09, ROTOR, .016)
    lathe("roulement", rounded(.24, -.03, .085, .01, hole=.17), POLI, n=80); cyl(0, 0, .12, -.04, .09, POLI)
    for x, y, _ in ring(9, .145): lathe("bille", [(.024 * math.sin(a), .07 + .024 * math.cos(a)) for a in (.01 + i / 12 * 3.12 for i in range(13))], ACIER, (x, y, 0), 20)
    slotted(0, 0, .088, .085, .4)


def back(z):
    part("Fond", z); lathe("fond", [(1.42, 0), (1.90, 0), (1.94, .03), (1.94, .07), (1.84, .15), (1.46, .17), (1.42, .15), (1.42, 0)], SATINE, n=200); o = lathe("saphir", rounded(1.43, .03, .13, .01), SAPHIR, n=160); o.visible_shadow = False
    for x, y, a in ring(6, 1.77, .3): cube(x, y, .11, .10, .15, .05, NOIR, a, k=.01)
    for k, t in enumerate(("ACIER 316L", "VERRE SAPHIR", "AUTOMATIQUE")): a = math.pi / 2 - k * math.tau / 3; label(t, 1.60 * math.cos(a), 1.60 * math.sin(a), .168, .09, NOIR, a - math.pi / 2)


def strap(z):
    part("Bracelet", z); path = [(2.34, .10), (2.60, .07), (3.0, -.05), (3.5, -.17), (4.4, -.20), (6.0, -.20), (8.5, -.20)]; fine = []
    for a, b, c, d in zip([path[0], *path], path, path[1:], [*path[2:], path[-1]]): fine += [tuple(.5 * (2 * q + (r - o) * t + (2 * o - 5 * q + 4 * r - s) * t * t + (3 * q - o - 3 * r + s) * t ** 3) for o, q, r, s in zip(a, b, c, d)) for t in (i / 10 for i in range(10))]
    for sy in (-1, 1):
        for m, top, low, inset in ((TAN, .10, -.03, 0), (DOUBLURE, -.03, -.08, .03)):
            rings = []
            for y, h in fine:
                w = 1.0 - .03 * min(3, y - 2.3) - inset; rings.append([(w * power(math.cos(a), .18), sy * y, h + (top + low) / 2 + (top - low) / 2 * power(math.sin(a), .55)) for a in (i / 48 * math.tau for i in range(48))])
            skin("lanière", rings if sy > 0 else [r[::-1] for r in rings], m)
        for y, h in fine[2::2]:
            w = 1.0 - .03 * min(3, y - 2.3)
            for sx in (-1, 1): wire([(sx * (w - .10), sy * y, h + .094), (sx * (w - .10), sy * (y + .045), h + .104), (sx * (w - .10), sy * (y + .09), h + .094)], .011, FIL)


# Chaque pièce : hauteur montée, hauteur éclatée, retournée (les pièces du mouvement regardent le fond)
STACK = ((back, -.14, .0, 1), (rotor, .02, 1.9, 1), (bridges, .21, 3.7, 1), (regulator, .36, 5.1, 1), (train, .28, 6.5, 1), (plate, .52, 8.5, 1), (dial, .685, 10.2, 0), (hands, .71, 11.3, 0), (case, -.14, 13.0, 0), (bezel, .60, 14.3, 0), (crystal, .81, 15.6, 0))


def watch(t, only=None):
    s, parts = smooth(t), []
    for make, closed, opened, flipped in STACK:
        if only and make not in only: continue
        make(closed + (opened - closed) * s)
        if flipped: atelier.PART.rotation_euler.y = math.pi
        parts.append(atelier.PART)
    return parts, closed + (opened - closed) * s


def main(out, width, samples, *views):
    for name in views:
        setup(width, samples, 1.6); clear()
        if name == "montre":
            parts, _ = watch(0); strap(-.06); group("montre", parts + [atelier.PART], Matrix.Rotation(math.radians(-24), 4, "Z") @ Matrix.Translation((0, 0, .28))); backdrop(0, 9, (.05, .047, .044))
            area((-3.5, 5.5, 7), (0, 0, .5), (5, 3), 420, (1, .97, .93)); area((6, -1, 3.2), (0, 0, .5), (3, 5), 260, (.86, .93, 1)); area((-6, -2, 3), (0, 0, .5), (3, 5), 220, (1, .92, .82)); area((0, -7, 2.2), (0, 0, .5), (6, 1.2), 70, (1, .95, .9)); area((0, 7, 9), (0, 16, 5), (9, 4), 500, (1, .92, .84))
            camera((0, -9.4, 7.8), (.05, .0, .35), 62)
        elif name == "montre-mouvement":
            parts, _ = watch(0, (rotor, bridges, regulator, train, plate)); parts[0].rotation_euler.z = math.radians(-118)
            group("mouvement", parts, Matrix.Translation((0, 0, 1.0)) @ Matrix.Rotation(math.pi, 4, "Y")); backdrop(-.6, 9); area((-2.5, 4.5, 6), (0, 0, .5), (4, 2.5), 170, (1, .97, .93)); area((5, -2, 4), (0, 0, .5), (1, 4), 130, (.86, .93, 1)); area((-5, -3, 3), (0, 0, .5), (1, 4), 110, (1, .9, .78))
            camera((1.2, -5.4, 5.9), (-.05, -.06, .62), 76); d = S.camera.data.dof; d.use_dof, d.focus_distance, d.aperture_fstop = True, 7.1, 2.8
        else:
            parts, top = watch(1); turn = view_axis(51, 23); root = group("axe", parts, Matrix.Translation(turn @ Vector((0, 0, -top / 2)) + Vector((0, 0, 2))) @ turn.to_4x4()); backdrop(-9, 7)
            area((-6.5, -5.5, 8), (-.5, 0, 2), (4, 4), 1100, (1, .96, .9)); area((7, -3, 5), (1, 0, 1.6), (1.5, 5), 700, (.86, .93, 1)); area((0, 3.6, 9), (0, 0, 2), (9, 1.5), 800); area((0, -9, 0), (0, 0, 2), (9, 4), 520, (1, .94, .87)); area((-9, 0, 2), (0, 0, 2), (4, 6), 420); area((9, 1, 1), (0, 0, 2), (4, 6), 420, (.9, .95, 1)); area((-.5, 6, 2), (-.5, 13, 2), (6, 4), 500, (1, .9, .8))
            camera((0, -18, 3.2), (0, 0, 2), 70); fit(root, .05, 190)
        render(f"{out}/{name}.png")


if __name__ == "__main__": main(*arguments())
