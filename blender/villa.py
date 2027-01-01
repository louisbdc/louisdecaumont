"""Maison et jardin imaginés pour les pages 3D du site (Cycles).
blender -b --factory-startup --python blender/villa.py -- <dossier> <largeur> <échantillons> <vue> [<vue>...]
Les vues « chantier-0 » à « chantier-7 » montrent la même maison étape par étape (3D + temps)."""
import bpy, math, random, sys
from mathutils import Vector, Matrix, noise
OUT, WIDTH, SAMPLES, *VIEWS = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
random.seed(7)
HOUSE, PLOT = bpy.data.collections.new("Projet"), bpy.data.collections.new("Terrain")
WILD = bpy.data.collections.new("Friche")
for c in (HOUSE, PLOT, WILD): S.collection.children.link(c)

def mat(name, color, rough=0.6, noise=0.0, scale=8, bump=0.0, metal=0.0, stretch=None, **extra):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    for k, v in extra.items(): b.inputs[k.replace("_", " ")].default_value = v
    if noise or bump:
        tc, mp, n = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeMapping"), nt.nodes.new("ShaderNodeTexNoise")
        mp.inputs["Scale"].default_value = stretch or (1, 1, 1); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 8
        nt.links.new(tc.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs["Vector"])
        if noise:
            r = nt.nodes.new("ShaderNodeValToRGB")
            r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = 0.3, 0.7
            r.color_ramp.elements[0].color = (*[c * (1 - noise) for c in color], 1); r.color_ramp.elements[1].color = (*[min(1, c * (1 + noise)) for c in color], 1)
            nt.links.new(n.outputs["Fac"], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs["Base Color"])
        if bump:
            u = nt.nodes.new("ShaderNodeBump"); u.inputs["Strength"].default_value = bump; u.inputs["Distance"].default_value = 0.02
            nt.links.new(n.outputs["Fac"], u.inputs["Height"]); nt.links.new(u.outputs[0], b.inputs["Normal"])
    return m

def vary(m, spread):
    """Chaque pièce (dalle, lame) prend une nuance légèrement différente."""
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; info, mul, hsv = nt.nodes.new("ShaderNodeObjectInfo"), nt.nodes.new("ShaderNodeMapRange"), nt.nodes.new("ShaderNodeHueSaturation")
    mul.inputs["To Min"].default_value, mul.inputs["To Max"].default_value = 1 - spread, 1 + spread
    nt.links.new(info.outputs["Random"], mul.inputs[0]); nt.links.new(mul.outputs[0], hsv.inputs["Value"])
    nt.links.new(b.inputs["Base Color"].links[0].from_socket, hsv.inputs["Color"]); nt.links.new(hsv.outputs[0], b.inputs["Base Color"]); return m

def grid(name, color, joint, size, gap, rough=.3, metal=0.0, squash=(1, 1)):
    """Petits carreaux réguliers : mosaïque du bassin, cellules des panneaux solaires."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    geo, sep = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeTexBrick"); sep.offset = 0; sep.inputs["Scale"].default_value = 1
    sep.inputs["Brick Width"].default_value, sep.inputs["Row Height"].default_value, sep.inputs["Mortar Size"].default_value = size * squash[0], size * squash[1], gap
    sep.inputs["Color1"].default_value, sep.inputs["Color2"].default_value, sep.inputs["Mortar"].default_value = (*color, 1), (*[c * .72 for c in color], 1), (*joint, 1)
    nt.links.new(geo.outputs["Object"], sep.inputs["Vector"]); nt.links.new(sep.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; return m

CREPI = mat("Enduit", (0.78, 0.75, 0.70), 0.85, 0.04, 30, 0.25)
BOIS = mat("Bardage", (0.30, 0.165, 0.085), 0.55, 0.35, 3, 0.3, stretch=(14, 14, 0.7))
PIERRE = vary(mat("Dalles", (0.36, 0.33, 0.29), 0.75, 0.16, 2.6, 0.35), .13)
JOINT, MARGELLE = mat("Joint", (0.16, 0.145, 0.125), 0.95, 0.2, 30, .3), vary(mat("Margelle", (0.27, 0.255, 0.235), 0.6, 0.12, 5, 0.3), .08)
TECK = vary(mat("Lames de bois", (0.31, 0.185, 0.10), 0.6, 0.35, 3, 0.35, stretch=(.7, 16, 16)), .22)
CORTEN = mat("Acier corten", (0.20, 0.075, 0.03), 0.85, 0.4, 6, 0.3)
PAILLIS = mat("Paillis", (0.075, 0.042, 0.022), 0.95, 0.55, 26, 1.0)
GRAVIER = mat("Gravier", (0.30, 0.275, 0.24), 0.95, 0.5, 42, 1.0)
CERAMIQUE, TOILE, GALET = mat("Terre cuite", (0.33, 0.12, 0.06), 0.7, 0.12, 8, .1), mat("Toile", (0.60, 0.50, 0.38), 0.9, 0.05, 60, .2), mat("Galet", (0.20, 0.195, 0.185), 0.8, 0.3, 4, .3)
BETON, BLOC = mat("Beton brut", (0.30, 0.295, 0.28), 0.9, 0.2, 3, .4), mat("Bois de charpente", (0.52, 0.36, 0.19), 0.7, 0.2, 4, .2, stretch=(8, 8, .6))
BOUE = mat("Terre de chantier", (0.19, 0.125, 0.07), 0.98, 0.42, 7, 1.0)
SOLAIRE = grid("Cellules solaires", (0.008, 0.014, 0.035), (0.10, 0.11, 0.13), .166, .006, .12, .2)
ALU = mat("Aluminium", (0.03, 0.03, 0.032), 0.4, metal=0.6)
TOIT = mat("Toit", (0.24, 0.235, 0.23), 0.9, 0.2, 20, 0.4)
PARQUET = mat("Parquet", (0.42, 0.27, 0.15), 0.45, 0.25, 3, 0, stretch=(0.6, 9, 1))
BLANC = mat("Blanc", (0.8, 0.79, 0.77), 0.8)
TISSU = mat("Tissu", (0.52, 0.49, 0.44), 0.95, 0.08, 40, 0.3)
RIDEAU = mat("Rideau", (0.8, 0.77, 0.72), 0.9, Transmission_Weight=0.25)
TERRE = mat("Terre", (0.10, 0.085, 0.04), 0.95, 0.4, 1.2, 0.6)
ECORCE = mat("Ecorce", (0.13, 0.095, 0.065), 0.9, 0.4, 12, 0.9)
BASSIN = grid("Mosaique", (0.16, 0.40, 0.44), (0.34, 0.46, 0.46), .09, .006)
VERRE = mat("Verre", (0.92, 0.96, 0.95), 0.0, IOR=1.45, Transmission_Weight=1.0)
EAU = mat("Eau", (0.72, 0.93, 0.94), 0.01, 0, 2.6, 0.55, IOR=1.33, Transmission_Weight=1.0)
LAMPE = mat("Lampe", (1, 0.8, 0.55), 0.5, Emission_Color=(1, 0.72, 0.42, 1), Emission_Strength=25.0)

def leaf_mat(name, a, b):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; p = nt.nodes["Principled BSDF"]
    geo, r = nt.nodes.new("ShaderNodeNewGeometry"), nt.nodes.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = (*a, 1), (*b, 1)
    nt.links.new(geo.outputs["Random Per Island"], r.inputs[0]); nt.links.new(r.outputs[0], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = 0.55
    t, mix = nt.nodes.new("ShaderNodeBsdfTranslucent"), nt.nodes.new("ShaderNodeMixShader")
    mix.inputs[0].default_value = 0.35; nt.links.new(r.outputs[0], t.inputs[0])
    nt.links.new(p.outputs[0], mix.inputs[1]); nt.links.new(t.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], nt.nodes["Material Output"].inputs[0])
    return m
HERBE = leaf_mat("Herbe", (0.045, 0.085, 0.015), (0.11, 0.16, 0.035))
FRICHE = leaf_mat("Herbes folles", (0.10, 0.11, 0.03), (0.27, 0.22, 0.09))
FEUILLE = leaf_mat("Feuille", (0.035, 0.075, 0.015), (0.10, 0.15, 0.035))
OLIVE = leaf_mat("Olivier", (0.10, 0.13, 0.075), (0.23, 0.26, 0.17))
LAVANDE = leaf_mat("Lavande", (0.10, 0.13, 0.07), (0.22, 0.15, 0.40))

ERABLE = leaf_mat("Erable", (0.16, 0.035, 0.015), (0.34, 0.10, 0.03)); GRAMINEE = leaf_mat("Graminees", (0.22, 0.19, 0.09), (0.46, 0.38, 0.22)); SEDUM = leaf_mat("Sedum", (0.06, 0.12, 0.025), (0.24, 0.23, 0.07))
CYPRES = leaf_mat("Cypres", (0.022, 0.05, 0.018), (0.055, 0.095, 0.035)); ROSE, BLANCHE = leaf_mat("Fleurs roses", (0.42, 0.09, 0.19), (0.62, 0.26, 0.36)), leaf_mat("Fleurs blanches", (0.66, 0.63, 0.55), (0.82, 0.80, 0.74))
HERBE2 = leaf_mat("Herbe claire", (0.055, 0.10, 0.018), (0.13, 0.185, 0.042))

def stage(first, last=7):
    """Date les objets créés depuis le dernier appel : étape d'apparition et de disparition."""
    for o in HOUSE.objects:
        if "first" not in o: o["first"], o["last"] = first, last

def box(x0, x1, y0, y1, z0, z1, m, col=HOUSE, bevel=0.012):
    v = [(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
    me = bpy.data.meshes.new("b"); me.from_pydata(v, [], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    me.materials.append(m); o = bpy.data.objects.new("b", me); col.objects.link(o)
    if bevel:
        k = o.modifiers.new("k", "BEVEL"); k.width = bevel; k.segments = 2
    return o

def glazing(x0, x1, y, z0, z1, n, axis="x"):
    """Baie : montants fins et vitrage, sur une façade (axis x) ou un pignon (axis y)."""
    f = 0.05
    def b(a0, a1, d0, d1, zz0, zz1, m, k=0.004):
        return box(a0, a1, d0, d1, zz0, zz1, m, bevel=k) if axis == "x" else box(d0, d1, a0, a1, zz0, zz1, m, bevel=k)
    for i in range(n + 1):
        c = x0 + (x1 - x0) * i / n; b(c - f / 2, c + f / 2, y - 0.04, y + 0.04, z0, z1, ALU)
    for z in (z0, z1 - f): b(x0, x1, y - 0.04, y + 0.04, z, z + f, ALU)
    b(x0 + f, x1 - f, y - 0.008, y + 0.008, z0 + f, z1 - f, VERRE, 0)

# --- La maison : un rez-de-chaussée enduit, un étage en bois en porte-à-faux
box(-8, 8, 0, 8, -0.05, 0.12, PARQUET); stage(4); box(-8, 8, 0, 8, -0.05, 0.115, BETON); stage(2)
box(-8, 8, 7.8, 8, 0, 3, CREPI); box(7.8, 8, 3, 7.8, 0, 3, CREPI); box(-8, -7.8, 0, 7.8, 0, 3, CREPI)
box(-7.8, -4.4, 0, 0.3, 0, 3, CREPI); stage(2)
glazing(-4.4, 7.9, 0.15, 0.1, 2.85, 7); glazing(0.15, 3, 7.9, 0.1, 2.85, 2, "y")
stage(4); box(-1.5, -1.35, 3, 7.8, 0.1, 3, BLANC); stage(2)
box(-8.4, 9.4, -2.4, 8.3, 3.0, 3.34, CREPI, bevel=0.02); box(-8.2, 9.2, -2.2, 8.1, 3.34, 3.36, TOIT, bevel=0)
box(9.0, 9.22, -2.1, -1.88, 0, 3, ALU); box(4.0, 4.1, -2.1, -2.0, 0, 3, ALU); stage(3)
box(-7.6, 2.6, -0.9, 7.4, 3.36, 3.5, BLANC); stage(3)
for x0, x1, y0, y1 in ((-7.6, 2.6, 7.25, 7.4), (-7.6, -7.45, -0.9, 7.4), (2.45, 2.6, -0.9, 7.4)): box(x0, x1, y0, y1, 3.5, 6.3, BOIS)
box(-7.6, -5.9, -0.9, -0.7, 3.5, 6.3, BOIS); box(-3.1, -1.7, -0.9, -0.7, 3.5, 6.3, BOIS); box(1.6, 2.6, -0.9, -0.7, 3.5, 6.3, BOIS)
stage(5)
for a, b in ((-5.9, -3.1), (-1.7, 1.6)):
    glazing(a, b, -0.72, 3.55, 6.1, 2); stage(4); box(a, b, -0.9, -0.7, 6.1, 6.3, BOIS)
x = -7.6
while x < 2.6:                                   # joints verticaux du bardage
    if not (-5.95 < x < -3.1 or -1.75 < x < 1.6): box(x, x + 0.018, -0.925, -0.895, 3.5, 6.3, ALU, bevel=0)
    x += 0.14
y = -0.8
while y < 7.4:
    box(2.595, 2.625, y, y + 0.018, 3.5, 6.3, ALU, bevel=0); box(-7.625, -7.595, y, y + 0.018, 3.5, 6.3, ALU, bevel=0); y += 0.14
stage(5)
box(-7.9, 2.9, -1.35, 7.7, 6.3, 6.52, CREPI, bevel=0.02); box(-7.7, 2.7, -1.15, 7.5, 6.52, 6.54, TOIT, bevel=0); stage(4)
# Toitures : acrotères et couvertines, lit de gravier, panneaux solaires, lanterneaux, sorties d'air, toit planté
def rim(x0, x1, y0, y1, z, h=.16, w=.22):
    for a in ((x0, x1, y0, y0 + w), (x0, x1, y1 - w, y1), (x0, x0 + w, y0 + w, y1 - w), (x1 - w, x1, y0 + w, y1 - w)):
        box(*a, z - .02, z + h, CREPI, bevel=.006); box(a[0] - .02, a[1] + .02, a[2] - .02, a[3] + .02, z + h, z + h + .025, COUV, bevel=.006)
COUV = mat("Couvertine", (0.16, 0.16, 0.165), 0.35, metal=0.8)
rim(-7.9, 2.9, -1.35, 7.7, 6.52); rim(-8.4, 9.4, -2.4, 8.3, 3.34)
box(-7.66, 2.66, -1.11, 7.46, 6.53, 6.58, GRAVIER, bevel=0); box(-8.16, 3.3, -2.16, 8.06, 3.35, 3.40, GRAVIER, bevel=0)
for row in range(3):
    for k in range(5):
        for m, (x0, x1, y0, y1, z0, z1) in ((ALU, (0, 1.04, 0, 1.72, 0, .035)), (SOLAIRE, (.02, 1.02, .02, 1.70, .03, .039))):
            o = box(x0, x1, y0, y1, z0, z1, m, bevel=0); o.location = (-6.9 + k * 1.1, -.5 + row * 2.35, 6.68); o.rotation_euler.x = math.radians(11)
        for x in (.1, .9): box(-6.9 + k * 1.1 + x, -6.87 + k * 1.1 + x, 1.1 + row * 2.35, 1.13 + row * 2.35, 6.58, 6.98, ALU, bevel=0)
for x, y in ((.2, .2), (.2, 3.4)):
    box(x, x + 1.5, y, y + 1.1, 6.56, 6.78, COUV); box(x + .08, x + 1.42, y + .08, y + 1.02, 6.77, 6.82, VERRE, bevel=.01)
for x, y, z in ((1.9, 6.0, 6.56), (1.2, 6.3, 6.56), (-5.6, 6.9, 6.56), (4.6, 6.9, 3.4)):
    box(x, x + .22, y, y + .22, z, z + .42, COUV); box(x - .06, x + .28, y - .06, y + .28, z + .42, z + .47, COUV)
box(3.3, 9.16, -2.16, 8.06, 3.35, 3.42, PAILLIS, bevel=0); stage(5)
for x, y in ((-7.2, -.012), (-4.75, -.012)): box(x, x + .1, y - .09, y, 1.75, 2.05, ALU); box(x + .015, x + .085, y - .075, y - .01, 2.05, 2.055, LAMPE, bevel=0)
box(-6.75, -5.1, -.5, -.06, .43, .49, TECK)
for x in (-6.6, -5.35): box(x, x + .08, -.46, -.1, .06, .43, ALU, bevel=0)
stage(5)
# Intérieur visible : salon, salle à manger, rideaux, lampes
box(0.2, 3.0, 3.4, 4.4, 0.12, 0.5, TISSU, bevel=0.06); box(0.2, 3.0, 4.2, 4.5, 0.12, 0.95, TISSU, bevel=0.06); box(0.9, 2.2, 1.9, 2.6, 0.35, 0.42, BOIS)
box(4.9, 7.2, 3.0, 4.0, 0.8, 0.86, BOIS)
for x in (5.1, 6.9):
    for y in (3.1, 3.8): box(x, x + 0.06, y, y + 0.06, 0.12, 0.8, ALU, bevel=0)
for x in (5.2, 5.9, 6.6):
    for y in (2.5, 4.1): box(x, x + 0.45, y, y + 0.45, 0.52, 0.58, TISSU, bevel=0.02); box(x, x + 0.45, y + (0 if y < 3 else 0.4), y + (0.05 if y < 3 else 0.45), 0.55, 1.0, TISSU, bevel=0.02)
for x in (5.3, 6.05, 6.8):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.11, location=(x, 3.5, 1.9)); o = bpy.context.object; o.data.materials.append(LAMPE)
    S.collection.objects.unlink(o); HOUSE.objects.link(o); box(x - 0.005, x + 0.005, 3.495, 3.505, 2, 3, ALU, bevel=0)
box(0.1, 3.3, 7.72, 7.78, 1.1, 2.3, BOIS)
for a, b, yy, z0, z1 in ((-4.3, -3.5, 0.4, 0.12, 2.9), (-5.8, -5.3, -0.5, 3.55, 6.1), (1.0, 1.55, -0.5, 3.55, 6.1), (-1.6, -1.1, -0.5, 3.55, 6.1)):
    n = 40; v = [(a + (b - a) * i / n, yy + 0.05 * math.sin(i * 1.3), z) for z in (z0, z1) for i in range(n + 1)]
    me = bpy.data.meshes.new("r"); me.from_pydata(v, [], [(i, i + 1, i + n + 2, i + n + 1) for i in range(n)]); me.materials.append(RIDEAU); HOUSE.objects.link(bpy.data.objects.new("r", me))
stage(5)
LIGHTS = []
for loc, size, power in (((1.5, 3.5, 2.9), 3, 90), ((6, 3.4, 2.9), 2, 70), ((-4.5, 2.5, 6.1), 2, 60), ((0, 2.5, 6.1), 2, 60), ((4.5, -1, 2.95), 1.5, 25)):
    d = bpy.data.lights.new("l", "AREA"); d.size = size; d.color = (1, 0.75, 0.48); d.energy = power
    o = bpy.data.objects.new("l", d); o.location = loc; HOUSE.objects.link(o); LIGHTS.append((d, power))

stage(4)
# --- Terrasse en pierre et en bois, bassin et mobilier (le quadrillage de 2 m sert aussi à semer l'herbe)
def slabs(x0, x1, y0, y1, w, d, m=None, hole=None):
    nx, ny = round((x1 - x0) / w), round((y1 - y0) / d)
    for j in range(ny):
        for i in range(nx):
            a, b = x0 + i * w, y0 + j * d
            if hole and a + w > hole[0] + .01 and a < hole[1] - .01 and b + d > hole[2] + .01 and b < hole[3] - .01: continue
            box(a + .005, a + w - .005, b + .005, b + d - .005, 0.0, 0.06 + random.uniform(0, .003), m or PIERRE, bevel=0.006)
def deck(x0, x1, y0, y1, w=.145):
    y = y0
    while y < y1 - .01:
        x = x0; cut = random.uniform(1.2, 2.8)
        while x < x1 - .01: e = min(x1, x + cut); box(x + .003, e - .003, y + .004, min(y1, y + w) - .004, .0, .062, TECK, bevel=.006); x = e; cut = 2.9
        y += w
JO = ((-8, 10, -6, 0), (0, 1, -12, -6), (11, 12, -12, -6), (1, 11, -12, -11), (1, 11, -7, -6))
for a in JO: box(*a, -0.06, 0.035, JOINT, bevel=0)
deck(-8, -1, -6, 0); slabs(-1, 10, -6, 0, 1, .5); slabs(0, 12, -12, -6, .5, .5, hole=(.5, 11.5, -11.5, -6.5))
for a, b, c, d, w, h in ((.5, 11.5, -6.92, -6.5, 1, .42), (.5, 11.5, -11.5, -11.08, 1, .42), (.5, .92, -11.08, -6.92, .42, 1.04), (11.08, 11.5, -11.08, -6.92, .42, 1.04)): slabs(a, b, c, d, w, h, MARGELLE)
stage(6)
for a in ((0.9, 1, -11, -7), (11, 11.1, -11, -7), (0.9, 11.1, -11.1, -11), (0.9, 11.1, -7, -6.9)): box(*a, -1.5, 0.0, BASSIN, bevel=0)
box(0.9, 11.1, -11.1, -6.9, -1.6, -1.5, BASSIN, bevel=0)
for k in range(4): box(1, 1.45 + .42 * (3 - k), -11, -7, -1.5, -1.25 + .29 * k, BASSIN, bevel=.01)
stage(5)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=2, y_subdivisions=2, size=1, location=(6, -9, -0.06)); o = bpy.context.object; o.scale = (10, 4, 1)
o.data.materials.append(EAU); S.collection.objects.unlink(o); HOUSE.objects.link(o)
SPOT = mat("Spots du bassin", (1, 1, 1), .5, Emission_Color=(.75, .95, 1, 1), Emission_Strength=30.0)
for x in (3.2, 6, 8.8): box(x - .09, x + .09, -7.02, -6.995, -.75, -.57, SPOT, bevel=0)
stage(6)
def turned(name, profile, m, loc, n=40):
    v = [(r * math.cos(i / n * math.tau), r * math.sin(i / n * math.tau), h) for r, h in profile for i in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(profile) - 1) for i in range(n)])
    me.materials.append(m); me.shade_smooth(); o = bpy.data.objects.new(name, me); o.location = loc; HOUSE.objects.link(o); return o
def legs(xs, ys, z0, z1, m, w=.05):
    for x in xs:
        for y in ys: box(x, x + w, y, y + w, z0, z1, m, bevel=.004)
def lounger(x, y):
    box(x, x + .06, y, y + 1.95, .26, .33, TECK); box(x + .66, x + .72, y, y + 1.95, .26, .33, TECK)
    for k in range(9): box(x + .05, x + .67, y + .03 + k * .15, y + .13 + k * .15, .28, .31, TECK, bevel=.004)
    legs((x, x + .66), (y + .1, y + 1.6), .06, .28, TECK, .06); box(x + .04, x + .68, y + .02, y + 1.27, .33, .43, BLANC, bevel=.045)
    for a, b, c, d, m, k in ((0, .64, 0, .78, BLANC, .045), (.1, .54, .46, .72, TISSU, .05)):
        o = box(a, b, c, d, .0 if m is BLANC else .1, .1 if m is BLANC else .2, m, bevel=k); o.location = (x + .04, y + 1.24, .345); o.rotation_euler.x = math.radians(38)
    o = turned("serviette", [(.0001, 0), (.055, .005), (.06, .03), (.06, .41), (.055, .435), (.0001, .44)], CERAMIQUE, (x + .15, y + .2, .485)); o.rotation_euler.y = math.pi / 2
for x in (-7.1, -4.3): lounger(x, -5.5)
turned("table", [(.0001, .42), (.24, .42), (.25, .44), (.25, .46), (.0001, .46)], TECK, (-5.75, -4.9, .0)); turned("pied", [(.03, .06), (.03, .42)], ALU, (-5.75, -4.9, 0)); turned("carafe", [(.0001, 0), (.04, 0), (.05, .08), (.03, .17), (.035, .2)], VERRE, (-5.8, -4.87, .46))
n = 8; v = [(0, 0, 2.86)] + [(1.55 * math.cos(k / n * math.tau), 1.55 * math.sin(k / n * math.tau), 2.38) for k in range(n)] + [(1.55 * math.cos(k / n * math.tau), 1.55 * math.sin(k / n * math.tau), 2.24) for k in range(n)]   # parasol
me = bpy.data.meshes.new("parasol"); me.from_pydata(v, [], [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)] + [(1 + k, 1 + n + k, 1 + n + (k + 1) % n, 1 + (k + 1) % n) for k in range(n)]); me.materials.append(TOILE)
o = bpy.data.objects.new("parasol", me); o.location = (-5.75, -3.55, 0); HOUSE.objects.link(o); turned("mat", [(.028, .06), (.028, 2.95), (.0001, 2.96)], TECK, (-5.75, -3.55, 0)); turned("pied", [(.0001, .0), (.3, 0), (.3, .06), (.05, .09), (.05, .3)], GALET, (-5.75, -3.55, .06))
# Repas sous l'avancée, salon d'été et pots
for k in range(6): box(5.0, 7.7, -4.72 + k * .168, -4.56 + k * .168, .72, .76, TECK, bevel=.005)
legs((5.15, 7.45), (-4.6, -3.9), .06, .72, ALU, .07)
def chair(x, y, side):
    box(x, x + .5, y, y + .5, .44, .49, TISSU, bevel=.025); b = y + (.46 if side > 0 else 0); o = box(x + .02, x + .48, b, b + .04, .5, .88, TISSU, bevel=.02); legs((x + .02, x + .45), (y + .02, y + .45), .06, .44, ALU, .028)
    for a in (x - .02, x + .49): box(a, a + .03, y + .05, y + .45, .64, .67, TECK, bevel=.008); box(a, a + .03, y + (.06 if side > 0 else .42), y + (.09 if side > 0 else .45), .44, .64, ALU, bevel=0)
for x in (5.2, 6.1, 7.0): chair(x, -5.35, -1); chair(x, -3.5, 1)
for x in (5.45, 6.35, 7.2):
    for y in (-4.5, -4.05): turned("assiette", [(.0001, .762), (.09, .762), (.13, .775), (.125, .778), (.0001, .768)], BLANC, (x, y, 0), 28)
turned("vase", [(.0001, 0), (.05, 0), (.07, .08), (.035, .17), (.04, .2)], CERAMIQUE, (6.1, -4.25, .76))
box(.1, 3.7, -5.3, -2.7, .062, .072, mat("Tapis", (.44, .38, .30), .95, .18, 30, .4), bevel=0)
for x0, x1, y0, y1 in ((.3, 3.3, -3.55, -2.75), (.3, 1.1, -4.95, -3.55)): box(x0, x1, y0, y1, .12, .26, TECK, bevel=.01); box(x0 + .03, x1 - .03, y0 + .03, y1 - .03, .26, .43, BLANC, bevel=.06)
box(.3, 3.3, -2.9, -2.72, .26, .78, BLANC, bevel=.06); box(.28, .46, -4.95, -2.9, .26, .78, BLANC, bevel=.06)
for x, y, m, a in ((.62, -3.15, CERAMIQUE, .2), (1.4, -3.1, TISSU, -.15), (2.8, -3.1, CERAMIQUE, .1), (.62, -4.5, TISSU, 1.4)):
    o = box(-.23, .23, -.07, .07, 0, .42, m, bevel=.06); o.location = (x, y, .43); o.rotation_euler = (-.25, 0, a)
turned("table basse", [(.0001, .30), (.46, .30), (.48, .32), (.48, .35), (.0001, .35)], PIERRE, (2.25, -4.35, 0)); turned("fut", [(.22, .07), (.16, .3)], ALU, (2.25, -4.35, 0)); turned("bol", [(.0001, 0), (.06, 0), (.13, .06), (.12, .06), (.0001, .015)], CERAMIQUE, (2.2, -4.3, .35), 28)
POTS = ((-.45, -5.6, .30, .62), (9.55, -5.55, .34, .72), (9.6, -4.7, .22, .42), (-7.65, -.45, .26, .6), (11.75, -6.25, .22, .5), (3.75, -.5, .24, .5))
for x, y, rr, h in POTS: turned("pot", [(.0001, .0), (rr * .72, 0), (rr * .78, .03), (rr, h - .04), (rr * 1.04, h), (rr * .92, h), (rr * .9, h - .06), (.0001, h - .06)], CERAMIQUE if x < 9 else CORTEN, (x, y, .06))
box(12.35, 12.42, -6.95, -6.88, .0, 2.25, ALU); box(12.05, 12.42, -6.95, -6.88, 2.2, 2.25, ALU); turned("pomme", [(.0001, 0), (.11, 0), (.11, .02), (.0001, .03)], ALU, (12.1, -6.915, 2.17)); deck(12.02, 12.9, -7.4, -6.4)
stage(7)

# --- Végétation : brins et feuilles en vraies surfaces, copiés par instances
def blades(name, m, n, size, h0, h1, w):
    v, f = [], []
    for _ in range(n):
        x, y, a, h = random.uniform(0, size), random.uniform(0, size), random.uniform(0, 6.283), random.uniform(h0, h1)
        dx, dy, lx, ly = math.cos(a) * w, math.sin(a) * w, random.gauss(0, .3) * h, random.gauss(0, .3) * h
        i = len(v); v += [(x - dx, y - dy, 0), (x + dx, y + dy, 0), (x + dx * .6 + lx * .5, y + dy * .6 + ly * .5, h * .6), (x - dx * .6 + lx * .5, y - dy * .6 + ly * .5, h * .6), (x + lx, y + ly, h)]
        f += [(i, i + 1, i + 2, i + 3), (i + 3, i + 2, i + 4)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(m); return me
LAWN = [blades("g", HERBE, 6400, 2, 0.03, 0.075, 0.004) for _ in range(3)]
LAWN2 = [blades("g2", HERBE2, 6400, 2, 0.03, 0.07, 0.004) for _ in range(3)]
PRAIRIE = [blades("p", leaf_mat("Prairie", (.075, .10, .025), (.20, .19, .07)), 3000, 2, 0.08, 0.34, 0.006) for _ in range(3)]
MEADOW = [blades("m", FRICHE, 2600, 2, 0.08, 0.42, 0.006) for _ in range(4)]
BUILT = ((-8, 10, -6, 8), (0, 12, -12, -6), (-10, -8, -6, 0))
def put(me, col, loc, rot=0, s=1.0):
    o = bpy.data.objects.new("i", me); o.location = loc; o.rotation_euler.z = rot; o.scale = (s, s, s); col.objects.link(o); return o
for i in range(-17, 17):
    for j in range(-13, 14):
        x, y = i * 2, j * 2
        put(random.choice(MEADOW), WILD, (x, y, 0))
        if not any(x + 2 > a and x < b and y + 2 > c and y < d for a, b, c, d in BUILT): 
            outside = x >= 18 or x < -20 or y >= 14
            put(random.choice(PRAIRIE if outside else LAWN2 if i % 2 else LAWN), HOUSE, (x, y, 0)); stage(1 if outside else 7)
me = bpy.data.meshes.new("sol"); R = 400
stage(7)
me.from_pydata([(-R, -R, 0), (R, -R, 0), (R, -12, 0), (-R, -12, 0), (-R, -6, 0), (0, -12, 0), (0, -6, 0), (12, -12, 0), (12, -6, 0), (R, -6, 0), (R, R, 0), (-R, R, 0)], [], [(0, 1, 2, 7, 5, 3), (3, 5, 6, 4), (7, 2, 9, 8), (4, 6, 8, 9, 10, 11)])
me.materials.append(TERRE); me.materials.clear(); me.materials.append(mat("Sous-herbe", (.05, .085, .018), 1, .25, 1.5)); HOUSE.objects.link(bpy.data.objects.new("sol", me)); stage(1)
me = bpy.data.meshes.new("sol2"); me.from_pydata([(-R, -R, 0), (R, -R, 0), (R, R, 0), (-R, R, 0)], [], [(0, 1, 2, 3)]); me.materials.append(TERRE); WILD.objects.link(bpy.data.objects.new("sol2", me))

def tree(leaf, height, spread, count, size, trunk=0.16):
    """Arbre : branches récursives et feuilles posées autour des extrémités."""
    v, f, tips = [], [], []
    def limb(p, d, length, r, depth):
        n, ring, base = 5, 7, len(v)
        for s in range(n + 1):
            t = s / n; q = p + d * length * t + Vector((math.sin(t * 3 + p.x * 5), math.cos(t * 3 + p.y * 5), 0)) * length * .035
            ax = d.orthogonal().normalized(); ay = d.cross(ax); rr = r * (1 - .45 * t)
            for k in range(ring):
                a = k / ring * 6.283; v.append(q + ax * math.cos(a) * rr + ay * math.sin(a) * rr)
        for s in range(n):
            for k in range(ring):
                a, b = base + s * ring + k, base + s * ring + (k + 1) % ring; f.append((a, b, b + ring, a + ring))
        end = q
        if depth >= 2: tips.append((p + d * length * .5, length * .6)); tips.append((end, length * .8))
        if depth == 4: return
        for _ in range(random.choice((3, 3, 4)) if depth else 5):
            nd = (d + Vector((random.gauss(0, spread), random.gauss(0, spread), random.gauss(.12, .2)))).normalized()
            limb(p + d * length * random.uniform(.6, 1) if depth else end, nd, length * random.uniform(.58, .78), r * .5, depth + 1)
    limb(Vector((0, 0, -.1)), Vector((.03, .02, 1)).normalized(), height * .3, trunk, 0)
    wood = bpy.data.meshes.new("bois"); wood.from_pydata(v, [], f); wood.materials.append(ECORCE); wood.shade_smooth()
    lv, lf = [], []
    for _ in range(count):
        c, rad = random.choice(tips); p = c + Vector((random.gauss(0, .42), random.gauss(0, .42), random.gauss(0, .34))) * rad * 1.2
        rot = Matrix.Rotation(random.uniform(0, 6.283), 3, "Z") @ Matrix.Rotation(random.gauss(.5, .5), 3, "X"); s = size * random.uniform(.6, 1.3); i = len(lv)
        lv += [p + rot @ Vector(q) * s for q in ((0, 0, 0), (.32, .5, .07), (0, 1.15, 0), (-.32, .5, .07))]; lf += [(i, i + 1, i + 2, i + 3)]
    leaves = bpy.data.meshes.new("feuilles"); leaves.from_pydata(lv, [], lf); leaves.materials.append(leaf); return wood, leaves
BIG = [tree(FEUILLE, h, .55, 26000, .15, .2) for h in (8.5, 10, 9)]
OLIVES = [tree(OLIVE, 4.2, .62, 11000, .085, .13) for _ in range(2)]
def plant(kind, col, x, y, s=1.0):
    w, l = random.choice(kind); r = random.uniform(0, 6.28); put(w, col, (x, y, 0), r, s); put(l, col, (x, y, 0), r, s)
for x in range(-46, 50, 5): plant(BIG, PLOT, x + random.uniform(-1.5, 1.5), 19 + random.uniform(-2, 5), random.uniform(.8, 1.25))
for x in range(-60, 66, 7): plant(BIG, PLOT, x + random.uniform(-2, 2), 33 + random.uniform(-3, 5), random.uniform(1.1, 1.6))
for y in range(-8, 18, 5): plant(BIG, PLOT, 21 + random.uniform(-1, 2), y, random.uniform(.7, 1))
for y in range(2, 18, 5): plant(BIG, PLOT, -19 + random.uniform(-2, 1), y, random.uniform(.7, 1))
plant(OLIVES, HOUSE, -11, -4.5, 1.1); plant(OLIVES, HOUSE, 14, -2.6, 1.05); plant(OLIVES, HOUSE, -11.5, 2.5, .9)
ACERS = [tree(ERABLE, 3.6, .6, 9000, .10, .09)]
for _ in range(46): plant(BIG, PLOT, random.uniform(27, 75), random.uniform(-45, 45), random.uniform(.8, 1.4))
def bush(leaf, count, rx, rz, size):
    v, f = [], []
    for _ in range(count):
        a, h, k = random.uniform(0, 6.283), random.uniform(0, 1), random.uniform(.75, 1.04)
        c = Vector((math.cos(a) * rx * math.sqrt(1 - h * h) * k, math.sin(a) * rx * math.sqrt(1 - h * h) * k, h * rz * k))
        rot = Matrix.Rotation(random.uniform(0, 6.283), 3, "Z") @ Matrix.Rotation(random.gauss(.6, .5), 3, "X"); q0 = size * random.uniform(.6, 1.3); i = len(v)
        v += [c + rot @ Vector(q) * q0 for q in ((0, 0, 0), (.34, .5, .07), (0, 1.1, 0), (-.34, .5, .07))]; f += [(i, i + 1, i + 2, i + 3)]
    me = bpy.data.meshes.new("buisson"); me.from_pydata(v, [], f); me.materials.append(leaf); return me
ROUND = [bush(OLIVE, 5200, .55, .62, .075), bush(FEUILLE, 5200, .6, .7, .08)]
HEDGE = [bush(FEUILLE, 15000, 1.25, 2.3, .12) for _ in range(3)]
for x in range(-36, 44): put(random.choice(HEDGE), PLOT, (x * 1.15, 14.6 + random.uniform(-.15, .15), 0), random.uniform(0, 6), random.uniform(.92, 1.08))
for y in range(-11, 15): put(random.choice(HEDGE), PLOT, (18.6 + random.uniform(-.1, .1), y * 1.15, 0), random.uniform(0, 6), random.uniform(.75, .85))
for y in range(5): put(bush(CYPRES, 9000, .55, 5.6, .11) if not y else CY, PLOT, (16.9, -13.5 + y * 3.1, 0), random.uniform(0, 6), random.uniform(.85, 1.1)); CY = PLOT.objects[-1].data
# Massifs : paillis, bordure en acier, vivaces, graminées et boules
def flowers(name, head, n, radius, h0, h1, size):
    v, f, k = [], [], []
    for _ in range(n):
        a, d, h = random.uniform(0, 6.283), radius * math.sqrt(random.random()), random.uniform(h0, h1); x, y = d * math.cos(a), d * math.sin(a); tx, ty = x + random.gauss(0, .05), y + random.gauss(0, .05)
        i = len(v); v += [(x - .003, y, 0), (x + .003, y, 0), (tx, ty, h)]; f.append((i, i + 1, i + 2)); k.append(0)
        for _ in range(3): b = random.uniform(0, 6.283); z = h * random.uniform(.1, .55); i = len(v); v += [(x, y, z), (x + .07 * math.cos(b) - .012, y + .07 * math.sin(b), z + .06), (x + .13 * math.cos(b), y + .13 * math.sin(b), z + .03)]; f.append((i, i + 1, i + 2)); k.append(0)
        for p in range(7):
            b = p / 7 * 6.283; i = len(v); q = size * random.uniform(.8, 1.1); v += [(tx, ty, h), (tx + q * math.cos(b - .3), ty + q * math.sin(b - .3), h + .01), (tx + q * 1.1 * math.cos(b), ty + q * 1.1 * math.sin(b), h - .012), (tx + q * math.cos(b + .3), ty + q * math.sin(b + .3), h + .01)]; f.append((i, i + 1, i + 2, i + 3)); k.append(1)
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(FEUILLE); me.materials.append(head); me.polygons.foreach_set("material_index", k); return me
def tuft(m, n, r, h, w=.004):
    """Touffe de graminées, arquée vers l'extérieur."""
    v, f = [], []
    for _ in range(n):
        a, b, t = random.uniform(0, 6.283), random.uniform(0, r * .35), random.uniform(.6, 1) * h; lean = random.uniform(.15, .8) * r; c, s_ = math.cos(a), math.sin(a); i = len(v)
        for k in range(5): q = k / 4; d = b + lean * q * q * 1.6; z = t * (q - .32 * q * q * q * (lean / r)); g = w * (1 - q * .9); v += [(c * d - s_ * g, s_ * d + c * g, z), (c * d + s_ * g, s_ * d - c * g, z)]
        f += [(i + 2 * k, i + 2 * k + 1, i + 2 * k + 3, i + 2 * k + 2) for k in range(4)]
    me = bpy.data.meshes.new("touffe"); me.from_pydata(v, [], f); me.materials.append(m); return me
PINK, WHITE = [flowers("roses", ROSE, 26, .34, .35, .62, .045) for _ in range(2)], [flowers("blanches", BLANCHE, 40, .34, .25, .48, .032) for _ in range(2)]
GRASS = [tuft(GRAMINEE, 620, .55, .95) for _ in range(3)]
def bed(x0, x1, y0, y1, density):
    box(x0, x1, y0, y1, -.05, .05, PAILLIS, bevel=.02)
    for a in ((x0 - .012, x1 + .012, y0 - .012, y0), (x0 - .012, x1 + .012, y1, y1 + .012), (x0 - .012, x0, y0, y1), (x1, x1 + .012, y0, y1)): box(*a, -.05, .11, CORTEN, bevel=0)
    spots = []
    for _ in range(4000):
        x, y = random.uniform(x0 + .3, x1 - .3), random.uniform(y0 + .3, y1 - .3)
        if len(spots) >= density * (x1 - x0) * (y1 - y0): break
        if all(math.hypot(x - a, y - b) > .5 for a, b in spots): spots.append((x, y))
    for x, y in spots:
        kind = random.random(); what = GRASS if kind < .3 else PINK if kind < .52 else WHITE if kind < .72 else ROUND
        put(random.choice(what), HOUSE, (x, y, .05), random.uniform(0, 6), random.uniform(.55, .9) if what is ROUND else random.uniform(.8, 1.2))
bed(12.95, 15.3, -12.6, -1.4, 1.9); bed(-11.9, -9.55, -1.2, 9.5, 1.9); bed(-12.2, -9.7, -6.2, -2.9, 1.8)
plant(ACERS, HOUSE, 14.3, -10.9, 1.0); plant(OLIVES, HOUSE, 15.6, -16.5, .8)
for i in range(9): box(-5.35 - .35 * i, -4.15 - .35 * i, -7.95 - i * .8, -7.4 - i * .8, 0, .07, PIERRE, bevel=.02)
# Coin feu : cercle de gravier, vasque et fauteuils
def disc(x, y, r0, r1, z0, z1, m): return turned("disque", [(r0, z0), (r1, z0), (r1, z1), (r0, z1), (r0, z0)], m, (x, y, 0), 72)
FX, FY = -2.9, -11.2
disc(FX, FY, .0001, 1.85, -.02, .055, GRAVIER); disc(FX, FY, 1.85, 1.865, -.02, .11, CORTEN); turned("vasque", [(.0001, .12), (.2, .12), (.45, .42), (.46, .45), (.42, .45), (.0001, .3)], CORTEN, (FX, FY, .04))
for k in range(5): a = k * 1.3; o = box(-.03, .03, -.24, .24, 0, .06, ECORCE, bevel=.02); o.location = (FX + .06 * math.cos(a), FY + .06 * math.sin(a), .40 + .03 * k); o.rotation_euler.z = a
for k in (.35, 1.45, 2.6, 3.7):
    c = bpy.data.objects.new("fauteuil", None); HOUSE.objects.link(c); before = set(HOUSE.objects)
    box(-.34, .34, -.3, .34, .24, .29, TECK, bevel=.01); box(-.3, .3, -.27, .3, .29, .39, BLANC, bevel=.04); o = box(-.34, .34, 0, .05, 0, .55, TECK, bevel=.01); o.location = (0, .3, .28); o.rotation_euler.x = -.3; legs((-.34, .29), (-.28, .28), .05, .24, TECK, .05)
    for side in (-.36, .31): box(side, side + .05, -.3, .36, .5, .54, TECK, bevel=.01); box(side, side + .05, -.28, -.22, .24, .5, TECK, bevel=0)
    for o in set(HOUSE.objects) - before: o.parent = c
    c.location = (FX + 1.25 * math.cos(k), FY + 1.25 * math.sin(k), 0); c.rotation_euler.z = k - math.pi / 2
BORNE = mat("Borne", (1, .8, .6), .5, Emission_Color=(1, .74, .45, 1), Emission_Strength=8.0)
for x, y in ((-3.6, -8.3), (-5.0, -11.5), (-6.4, -14.7), (12.5, -12.6), (-9.3, -7.0)): box(x, x + .07, y, y + .07, 0, .5, ALU); box(x - .002, x + .072, y - .002, y + .072, .40, .46, BORNE, bevel=0)
for (x, y, rr, h) in POTS: put(random.choice(GRASS if rr > .25 else ROUND), HOUSE, (x, y, h), random.uniform(0, 6), rr * (2.3 if rr > .25 else 1.5))
SED = [blades("sedum", SEDUM, 5200, 1, .04, .11, .024) for _ in range(3)]
stage(7)
for x in range(6):
    for y in range(10): put(random.choice(SED), HOUSE, (3.3 + x * .97, -2.1 + y * 1.01, 3.42), 0)
stage(6)
v, f, n = [], [], 220                            # collines
for ring, (dist, high) in enumerate(((150, 9), (260, 26))):
    b = len(v)
    for i in range(n + 1):
        a = i / n * 6.283; h = high * (.55 + .28 * math.sin(a * 5 + ring) + .17 * math.sin(a * 13 + ring * 2)); v += [(math.cos(a) * dist, math.sin(a) * dist, -1), (math.cos(a) * (dist + 40), math.sin(a) * (dist + 40), h)]
    f += [(b + 2 * i, b + 2 * i + 2, b + 2 * i + 3, b + 2 * i + 1) for i in range(n)]
me = bpy.data.meshes.new("collines"); me.from_pydata(v, [], f); me.shade_smooth(); me.materials.append(mat("Collines", (.085, .115, .075), 1, .35, .09)); PLOT.objects.link(bpy.data.objects.new("collines", me))
SHRUB = blades("lav", LAVANDE, 900, .7, .3, .62, .005)
box(-9.3, -8.02, -7.3, .6, -.05, .045, PAILLIS, bevel=0); box(-8.02, -1.2, -7.3, -6.02, -.05, .045, PAILLIS, bevel=0)
for a in ((-9.312, -9.3, -7.3, .6), (-9.312, -1.2, -7.312, -7.3), (-1.2, -1.188, -7.312, -6.02)): box(*a, -.05, .11, CORTEN, bevel=0)
for k in range(2):
    for i in range(13): put(SHRUB, HOUSE, (-9.2 + k * .5 + random.uniform(-.08, .08), -7.0 + i * .58, 0.03), random.uniform(0, 1), random.uniform(.8, 1.05))
    for i in range(10): put(SHRUB, HOUSE, (-7.9 + i * .64, -7.2 + k * .5 + random.uniform(-.08, .08), 0.03), random.uniform(0, 1), random.uniform(.8, 1.05))
stage(7)

# --- Le chantier (étapes 1 à 5) : terrassement, ossature, échafaudage, matériaux
for a in ((-18, 0, -26, 14), (12, 17.6, -26, 14), (0, 12, -26, -12), (0, 12, -6, 14)): box(*a, -1.9, .012, BOUE, bevel=0)
stage(1, 6)
box(0, 12, -12, -6, -1.9, -1.8, BOUE, bevel=0); stage(1, 7)
for a in ((-8.2, 8.2, -.2, .5), (-8.2, 8.2, 7.5, 8.2), (-8.2, -7.5, .5, 7.5), (7.5, 8.2, .5, 7.5), (-1.8, -1.1, .5, 7.5), (8.7, 9.5, -2.4, -1.6), (3.7, 4.4, -2.4, -1.7)): box(*a, -.2, .1, BETON)
for k in range(40):                                 # aciers en attente
    x = -7.9 + k * .405
    for y in (.15, 7.85): box(x, x + .016, y, y + .016, .1, .75, CORTEN, bevel=0)
stage(1, 1)
def heap(x, y, r, h, m):
    n, rings, at = 110, 46, Vector((x, y, 0)); v = [(0, 0, h * .96)]
    for j in range(1, rings + 1):
        for i in range(n):
            a, q = i / n * math.tau, j / rings; c = Vector((math.cos(a), math.sin(a), 0)); d = c * r * q * (1 + .22 * noise.noise(c * 1.3 + at))
            z = h * (.5 + .5 * math.cos(math.pi * min(1, q ** .9))) + (.16 * noise.noise(d * 1.6 + at) + .07 * noise.noise(d * 5 + at) + .03 * noise.noise(d * 15)) * min(1, 4 * (1 - q)); v.append((d.x, d.y, z))
    f = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + (j - 1) * n + i, 1 + j * n + i, 1 + j * n + (i + 1) % n, 1 + (j - 1) * n + (i + 1) % n) for j in range(1, rings) for i in range(n)]
    me = bpy.data.meshes.new("tas"); me.from_pydata(v, [], f); me.shade_smooth(); me.materials.append(m); o = bpy.data.objects.new("tas", me); o.location = (x, y, 0); HOUSE.objects.link(o)
heap(-12.6, 4.5, 2.6, 1.9, BOUE); heap(14.8, -4, 2.3, 1.5, BOUE); stage(1, 5); heap(-6.5, -11.5, 1.6, .95, GRAVIER); stage(2, 5)
# Mini-pelle
ENGIN, CAOUTCHOUC = mat("Engin", (.62, .30, .02), .35), mat("Chenilles", (.02, .02, .022), .8)
def machine(px, py, turn):
    before = set(HOUSE.objects)
    for side in (-.95, .55): box(side, side + .4, -1.25, 1.25, .06, .62, CAOUTCHOUC, bevel=.2); box(side + .05, side + .35, -.95, .95, .2, .5, ALU, bevel=.08)
    box(-.6, .6, -.5, .5, .45, .72, ALU); box(-.9, .9, -1.35, .75, .74, 1.3, ENGIN, bevel=.12); box(-.9, .9, -1.55, -1.0, .8, 1.55, ENGIN, bevel=.15)
    box(-.82, .12, -.75, .7, 1.3, 2.45, VERRE, bevel=.06); box(-.86, .16, -.79, .74, 2.43, 2.55, ENGIN, bevel=.05)
    for x in (-.85, .09):
        for y in (-.78, .66): box(x, x + .07, y, y + .07, 1.28, 2.46, ALU, bevel=.01)
    for a, b, w in (((.45, .7, 1.1), (.45, 2.3, 2.75), .2), ((.45, 2.2, 2.75), (.45, 3.5, 1.5), .16)):
        a, b = Vector(a), Vector(b); o = box(-w / 2, w / 2, -w / 2, w / 2, 0, (b - a).length, ENGIN, bevel=.04); o.location = a; o.rotation_euler = (b - a).to_track_quat("Z", "X").to_euler()
    for a, b in (((.45, .95, .95), (.45, 1.7, 2.0)), ((.45, 1.7, 2.45), (.45, 2.5, 2.75))):
        a, b = Vector(a), Vector(b); o = box(-.04, .04, -.04, .04, 0, (b - a).length, ALU, bevel=.01); o.location = a; o.rotation_euler = (b - a).to_track_quat("Z", "X").to_euler()
    o = box(-.4, .4, -.3, .3, -.5, .1, ALU, bevel=.08); o.location = (.45, 3.5, 1.35); o.rotation_euler.x = -.5
    c = bpy.data.objects.new("mini-pelle", None); HOUSE.objects.link(c)
    for o in set(HOUSE.objects) - before - {c}: o.parent = c
    c.location = (px, py, .01); c.rotation_euler.z = turn
machine(-3.2, -9.2, -math.pi / 2); stage(1, 2)
PARPAING = grid("Parpaings", (.34, .335, .32), (.20, .195, .185), .5, .012, .95, squash=(1, .4))
for x, y in ((-11.5, -1.5), (-11.5, .2), (-13, -.8)):
    for k in range(5):
        for a in range(3): box(x + a * .42, x + a * .42 + .40, y, y + 1.0, .12 + k * .21, .32 + k * .21, BETON, bevel=.01)
    for a in (0, .55, 1.1): box(x + a, x + a + .1, y, y + 1, 0, .11, BLOC, bevel=0)
stage(2, 3)
for a in range(7): box(-3 + a * .2, -2.85 + a * .2, -12.5, -8.0, .1 + (a % 3) * .0, .25, BLOC)
for a in range(6): box(-2.9 + a * .2, -2.75 + a * .2, -12.4, -8.1, .26, .41, BLOC)
stage(3, 4)
def frame_wall(x0, x1, y, axis):                    # montants, lisses et traverses de l'étage
    def b(a0, a1, z0, z1): box(a0, a1, y - .07, y + .07, z0, z1, BLOC) if axis == "x" else box(y - .07, y + .07, a0, a1, z0, z1, BLOC)
    b(x0, x1, 3.5, 3.56); b(x0, x1, 6.18, 6.3); n = round((x1 - x0) / .6)
    for k in range(n + 1): c = x0 + (x1 - x0) * k / n; b(c - .024, c + .024, 3.5, 6.2)
frame_wall(-7.55, 2.55, -.8, "x"); frame_wall(-7.55, 2.55, 7.32, "x"); frame_wall(-.8, 7.3, -7.5, "y"); frame_wall(-.8, 7.3, 2.5, "y"); stage(3, 4)
for k in range(15): box(-7.6, 2.6, -.85 + k * .58, -.79 + k * .58, 6.08, 6.3, BLOC)
stage(3, 3)
OSB = mat("Panneaux OSB", (.47, .31, .15), .8, .45, 22, .5)
for k in range(8): box(-7.6 + .005, -7.58, -.85 + k * 1.03, .17 + k * 1.03, 3.52, 6.25, OSB, bevel=0); box(2.58, 2.6, -.85 + k * 1.03, .17 + k * 1.03, 3.52, 6.25, OSB, bevel=0)
for a, b in ((-7.6, -5.9), (-3.1, -1.7), (1.6, 2.6)): box(a, b, -.9, -.88, 3.52, 6.25, OSB, bevel=0)
stage(4, 4)
TUBE = mat("Echafaudage", (.45, .46, .47), .4, metal=.9)
for x in range(-9, 4, 2):                            # échafaudage en façade
    for y in (-3.9, -2.95): box(x, x + .05, y, y + .05, 0, 7.3, TUBE, bevel=0)
    for z in (1.9, 3.9, 5.9): box(x, x + .05, -3.9, -2.9, z, z + .05, TUBE, bevel=0)
for z in (1.95, 3.95, 5.95):
    for y in (-3.85, -3.55, -3.25): box(-9, 3.05, y, y + .27, z, z + .045, BLOC, bevel=0)
    for h in (.5, 1.0): box(-9, 3.05, -3.92, -3.88, z + h, z + h + .04, TUBE, bevel=0)
stage(3, 5)

# --- Lumière et rendu
S.world = bpy.data.worlds.new("w"); S.world.use_nodes = True; nt = S.world.node_tree
sky = nt.nodes.new("ShaderNodeTexSky"); bg = nt.nodes["Background"]; nt.links.new(sky.outputs[0], bg.inputs[0])
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); S.collection.objects.link(cam); S.camera = cam
p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "METAL"; p.get_devices()
for d in p.devices: d.use = d.type == "METAL"
S.render.engine = "CYCLES"; S.cycles.device = "GPU"; S.cycles.samples = int(SAMPLES); S.cycles.use_denoising = True
S.cycles.transparent_max_bounces = 12; S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"
S.render.image_settings.file_format = "PNG"
CLAY = mat("Maquette blanche", (0.72, 0.71, 0.69), 0.9)
FRONT, AIM = (-12.5, -20.5, 1.75), (0.6, 0, 2.55)
# vue : caméra, cible, focale, hauteur et direction du soleil, exposition, format
SHOTS = {
    "jour": (FRONT, AIM, 30, 34, 215, -3.15, 1.6),
    "blanche": (FRONT, AIM, 30, 34, 215, -4.1, 1.6),
    "terrain": (FRONT, AIM, 30, 34, 215, -3.15, 1.6),
    "soir": (FRONT, AIM, 30, 0.6, 262, 0.35, 1.6),
    "tete": ((-15.5, -22, 2.0), (-4.5, 0, 3.0), 30, 0.6, 262, 0.2, 16 / 9),
    "plan": ((1.5, -3.2, 60), (1.5, -3.2, 0), 0, 52, 225, -3.3, 1.6),
    "jardin": ((-17, -20, 11.5), (1.2, -3.2, 0.4), 32, 30, 232, -3.15, 1.6),
    "coin": ((-9.5, -15.5, 2.6), (1.5, -4.5, 1.0), 30, 9, 250, -1.9, 1.6),
}
GARDEN = []
def glow(x, y, z, power, color=(1, .72, .42), size=.12):
    d = bpy.data.lights.new("jardin", "POINT"); d.color = color; d.shadow_soft_size = size; o = bpy.data.objects.new("jardin", d); o.location = (x, y, z); HOUSE.objects.link(o); GARDEN.append((d, power))
for x, y in ((-3.6, -8.3), (-5.0, -11.5), (-6.4, -14.7), (12.5, -12.6), (-9.3, -7.0)): glow(x + .035, y + .035, .56, 22)
for x, y in ((-10.6, -5.1), (13.3, -3.3), (13.7, -11.4), (-10.9, 1.6)): glow(x, y, .35, 60, (1, .80, .55))
glow(FX, FY, .72, 80, (1, .42, .12), .2)
FLAMME = mat("Flammes", (1, .5, .1), .5, Emission_Color=(1, .20, .025, 1), Emission_Strength=5.0)
for k in range(9): a = k * 2.4; h = .22 + .05 * (k % 4); turned("flamme", [(.0001, 0), (.035, .05), (.045, .1), (.022, h * .7), (.0001, h)], FLAMME, (FX + .035 * k ** .5 * 1.6 * math.cos(a), FY + .035 * k ** .5 * 1.6 * math.sin(a), .47), 14); HOUSE.objects[-1]["soir"] = True
stage(7)
CREPI_COLOR = CREPI.node_tree.nodes["Principled BSDF"].inputs["Base Color"].links[0].from_socket
def show(step):
    """Ne garde que ce qui existe à cette étape ; l'enduit n'arrive qu'à la cinquième."""
    nt = CREPI.node_tree; b = nt.nodes["Principled BSDF"]
    for o in HOUSE.objects: o.hide_render = not o["first"] <= step <= o["last"]
    if step < 5:
        for k in list(b.inputs["Base Color"].links): nt.links.remove(k)
        b.inputs["Base Color"].default_value = (.27, .265, .25, 1)
    else: nt.links.new(CREPI_COLOR, b.inputs["Base Color"])
for name in VIEWS:
    step = int(name.split("-")[1]) if name.startswith("chantier") else 7; show(step)
    loc, target, lens, sun, turn, ev, ratio = SHOTS["jardin" if name.startswith("chantier") else name]
    sky.sun_elevation, sky.sun_rotation = math.radians(sun), math.radians(turn); S.view_settings.exposure = ev
    cam.location = loc; cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    cam.data.type = "PERSP" if lens else "ORTHO"
    if lens: cam.data.lens = lens
    else: cam.data.ortho_scale = 34; cam.rotation_euler = (0, 0, 0)
    for d, power in LIGHTS: d.energy = power * (3.2 if sun < 5 else 1.5)
    for d, power in GARDEN: d.energy = power if sun < 5 else 0
    for o in HOUSE.objects:
        if "soir" in o: o.hide_render = sun > 5
    bare = name == "terrain" or step == 0; HOUSE.hide_render, WILD.hide_render = bare, not bare
    S.view_layers[0].material_override = CLAY if name == "blanche" else None
    S.render.resolution_x, S.render.resolution_y = int(WIDTH), round(int(WIDTH) / ratio)
    S.render.filepath = f"{OUT}/{name}.png"; bpy.ops.render.render(write_still=True); print("ok", name, flush=True)
