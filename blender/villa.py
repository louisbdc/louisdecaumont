"""Maison et jardin imaginés pour les pages 3D du site (Cycles).
blender -b --factory-startup --python blender/villa.py -- <dossier> <largeur> <échantillons> <vue> [<vue>...]"""
import bpy, math, random, sys
from mathutils import Vector, Matrix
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

CREPI = mat("Enduit", (0.78, 0.75, 0.70), 0.85, 0.04, 30, 0.25)
BOIS = mat("Bardage", (0.30, 0.165, 0.085), 0.55, 0.35, 3, 0.3, stretch=(14, 14, 0.7))
PIERRE = mat("Dalles", (0.55, 0.51, 0.45), 0.7, 0.14, 2.2, 0.2)
ALU = mat("Aluminium", (0.03, 0.03, 0.032), 0.4, metal=0.6)
TOIT = mat("Toit", (0.24, 0.235, 0.23), 0.9, 0.2, 20, 0.4)
PARQUET = mat("Parquet", (0.42, 0.27, 0.15), 0.45, 0.25, 3, 0, stretch=(0.6, 9, 1))
BLANC = mat("Blanc", (0.8, 0.79, 0.77), 0.8)
TISSU = mat("Tissu", (0.52, 0.49, 0.44), 0.95, 0.08, 40, 0.3)
RIDEAU = mat("Rideau", (0.8, 0.77, 0.72), 0.9, Transmission_Weight=0.25)
TERRE = mat("Terre", (0.10, 0.085, 0.04), 0.95, 0.4, 1.2, 0.6)
ECORCE = mat("Ecorce", (0.13, 0.095, 0.065), 0.9, 0.4, 12, 0.9)
BASSIN = mat("Bassin", (0.34, 0.56, 0.58), 0.5, 0.06, 6)
VERRE = mat("Verre", (0.92, 0.96, 0.95), 0.0, IOR=1.45, Transmission_Weight=1.0)
EAU = mat("Eau", (0.75, 0.94, 0.94), 0.02, 0, 3.2, 0.35, IOR=1.33, Transmission_Weight=1.0)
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
box(-8, 8, 0, 8, -0.05, 0.12, PARQUET)
box(-8, 8, 7.8, 8, 0, 3, CREPI); box(7.8, 8, 3, 7.8, 0, 3, CREPI); box(-8, -7.8, 0, 7.8, 0, 3, CREPI)
box(-7.8, -4.4, 0, 0.3, 0, 3, CREPI)
glazing(-4.4, 7.9, 0.15, 0.1, 2.85, 7); glazing(0.15, 3, 7.9, 0.1, 2.85, 2, "y")
box(-1.5, -1.35, 3, 7.8, 0.1, 3, BLANC)
box(-8.4, 9.4, -2.4, 8.3, 3.0, 3.34, CREPI, bevel=0.02); box(-8.2, 9.2, -2.2, 8.1, 3.34, 3.36, TOIT, bevel=0)
box(9.0, 9.22, -2.1, -1.88, 0, 3, ALU); box(4.0, 4.1, -2.1, -2.0, 0, 3, ALU)
box(-7.6, 2.6, -0.9, 7.4, 3.36, 3.5, BLANC)
for x0, x1, y0, y1 in ((-7.6, 2.6, 7.25, 7.4), (-7.6, -7.45, -0.9, 7.4), (2.45, 2.6, -0.9, 7.4)): box(x0, x1, y0, y1, 3.5, 6.3, BOIS)
box(-7.6, -5.9, -0.9, -0.7, 3.5, 6.3, BOIS); box(-3.1, -1.7, -0.9, -0.7, 3.5, 6.3, BOIS); box(1.6, 2.6, -0.9, -0.7, 3.5, 6.3, BOIS)
for a, b in ((-5.9, -3.1), (-1.7, 1.6)):
    glazing(a, b, -0.72, 3.55, 6.1, 2); box(a, b, -0.9, -0.7, 6.1, 6.3, BOIS)
x = -7.6
while x < 2.6:                                   # joints verticaux du bardage
    if not (-5.95 < x < -3.1 or -1.75 < x < 1.6): box(x, x + 0.018, -0.925, -0.895, 3.5, 6.3, ALU, bevel=0)
    x += 0.14
y = -0.8
while y < 7.4:
    box(2.595, 2.625, y, y + 0.018, 3.5, 6.3, ALU, bevel=0); box(-7.625, -7.595, y, y + 0.018, 3.5, 6.3, ALU, bevel=0); y += 0.14
box(-7.9, 2.9, -1.35, 7.7, 6.3, 6.52, CREPI, bevel=0.02); box(-7.7, 2.7, -1.15, 7.5, 6.52, 6.54, TOIT, bevel=0)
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
LIGHTS = []
for loc, size, power in (((1.5, 3.5, 2.9), 3, 90), ((6, 3.4, 2.9), 2, 70), ((-4.5, 2.5, 6.1), 2, 60), ((0, 2.5, 6.1), 2, 60), ((4.5, -1, 2.95), 1.5, 25)):
    d = bpy.data.lights.new("l", "AREA"); d.size = size; d.color = (1, 0.75, 0.48); d.energy = power
    o = bpy.data.objects.new("l", d); o.location = loc; HOUSE.objects.link(o); LIGHTS.append((d, power))

# --- Terrasse, bassin et mobilier (le quadrillage de 2 m sert aussi à semer l'herbe)
def slabs(x0, x1, y0, y1, w, d, hole=None):
    nx, ny = round((x1 - x0) / w), round((y1 - y0) / d)
    for i in range(nx):
        for j in range(ny):
            a, b = x0 + i * w, y0 + j * d
            if hole and a + w > hole[0] + .01 and a < hole[1] - .01 and b + d > hole[2] + .01 and b < hole[3] - .01: continue
            box(a + .004, a + w - .004, b + .004, b + d - .004, -0.05, 0.06 + random.uniform(0, .002), PIERRE, bevel=0.005)
slabs(-8, 10, -6, 0, 1, 0.5); slabs(0, 12, -12, -6, 1, 0.5, hole=(1, 11, -11, -7))
for a in ((0.9, 1, -11, -7), (11, 11.1, -11, -7), (0.9, 11.1, -11.1, -11), (0.9, 11.1, -7, -6.9)): box(*a, -1.5, 0.04, BASSIN, bevel=0)
box(0.9, 11.1, -11.1, -6.9, -1.6, -1.5, BASSIN, bevel=0)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=2, y_subdivisions=2, size=1, location=(6, -9, -0.06)); o = bpy.context.object; o.scale = (10, 4, 1)
o.data.materials.append(EAU); S.collection.objects.unlink(o); HOUSE.objects.link(o)
for x in (-6.2, -3.6):                           # bains de soleil
    box(x, x + 0.75, -5.2, -3.9, 0.28, 0.40, TISSU, bevel=0.04); k = box(0, 0.75, 0, 0.75, 0, 0.12, TISSU, bevel=0.04)
    k.location = (x, -3.92, 0.28); k.rotation_euler.x = math.radians(42)
    for a in (x + .05, x + .64):
        for b in (-5.1, -3.95): box(a, a + .05, b, b + .05, 0.06, 0.28, BOIS, bevel=0)
box(5.0, 7.6, -4.6, -3.7, 0.72, 0.78, BOIS)
for x in (5.1, 7.44):
    for y in (-4.5, -3.86): box(x, x + .06, y, y + .06, 0.06, 0.72, ALU, bevel=0)
for x in (5.3, 6.1, 6.9):
    for y in (-5.2, -3.5): box(x, x + .48, y, y + .48, 0.46, 0.52, TISSU, bevel=0.02); box(x, x + .48, y + (0 if y < -4 else .43), y + (.05 if y < -4 else .48), 0.5, 0.92, TISSU, bevel=0.02)

# --- Végétation : brins et feuilles en vraies surfaces, copiés par instances
def blades(name, m, n, size, h0, h1, w):
    v, f = [], []
    for _ in range(n):
        x, y, a, h = random.uniform(0, size), random.uniform(0, size), random.uniform(0, 6.283), random.uniform(h0, h1)
        dx, dy, lx, ly = math.cos(a) * w, math.sin(a) * w, random.gauss(0, .3) * h, random.gauss(0, .3) * h
        i = len(v); v += [(x - dx, y - dy, 0), (x + dx, y + dy, 0), (x + dx * .6 + lx * .5, y + dy * .6 + ly * .5, h * .6), (x - dx * .6 + lx * .5, y - dy * .6 + ly * .5, h * .6), (x + lx, y + ly, h)]
        f += [(i, i + 1, i + 2, i + 3), (i + 3, i + 2, i + 4)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(m); return me
LAWN = [blades("g", HERBE, 5200, 2, 0.035, 0.085, 0.004) for _ in range(4)]
MEADOW = [blades("m", FRICHE, 2600, 2, 0.08, 0.42, 0.006) for _ in range(4)]
BUILT = ((-8, 10, -6, 8), (0, 12, -12, -6))
def put(me, col, loc, rot=0, s=1.0):
    o = bpy.data.objects.new("i", me); o.location = loc; o.rotation_euler.z = rot; o.scale = (s, s, s); col.objects.link(o); return o
for i in range(-17, 17):
    for j in range(-13, 14):
        x, y = i * 2, j * 2
        put(random.choice(MEADOW), WILD, (x, y, 0))
        if not any(x + 2 > a and x < b and y + 2 > c and y < d for a, b, c, d in BUILT): put(random.choice(LAWN), HOUSE, (x, y, 0))
me = bpy.data.meshes.new("sol"); R = 400
me.from_pydata([(-R, -R, 0), (R, -R, 0), (R, -12, 0), (-R, -12, 0), (-R, -6, 0), (0, -12, 0), (0, -6, 0), (12, -12, 0), (12, -6, 0), (R, -6, 0), (R, R, 0), (-R, R, 0)], [], [(0, 1, 2, 7, 5, 3), (3, 5, 6, 4), (7, 2, 9, 8), (4, 6, 8, 9, 10, 11)])
me.materials.append(TERRE); me.materials.clear(); me.materials.append(mat("Sous-herbe", (.05, .085, .018), 1, .25, 1.5)); HOUSE.objects.link(bpy.data.objects.new("sol", me))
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
plant(OLIVES, HOUSE, -11, -4.5, 1.1); plant(OLIVES, HOUSE, 13.4, -3.2, 1.05); plant(OLIVES, HOUSE, -11.5, 2.5, .9)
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
# Massif le long du bassin, pas japonais, arbres d'ombrage et galets
for i in range(15): put(random.choice(ROUND), HOUSE, (13.0 + random.uniform(0, 1.6), -11.6 + i * .62, 0), random.uniform(0, 6), random.uniform(.55, 1.1))
for i in range(11): put(random.choice(ROUND), HOUSE, (-9.7 + random.uniform(-1, .2), -1 + i * .85, 0), random.uniform(0, 6), random.uniform(.6, 1.1))
for i in range(9): box(-5.3 - .35 * i, -4.2 - .35 * i, -7.9 - i * .8, -7.45 - i * .8, 0, .07, PIERRE, bevel=.02)
plant(BIG, HOUSE, -14, -9.5, .5); plant(OLIVES, HOUSE, 15.5, -13.5, .9)
v, f, n = [], [], 220                            # collines
for ring, (dist, high) in enumerate(((150, 9), (260, 26))):
    b = len(v)
    for i in range(n + 1):
        a = i / n * 6.283; h = high * (.55 + .28 * math.sin(a * 5 + ring) + .17 * math.sin(a * 13 + ring * 2)); v += [(math.cos(a) * dist, math.sin(a) * dist, -1), (math.cos(a) * (dist + 40), math.sin(a) * (dist + 40), h)]
    f += [(b + 2 * i, b + 2 * i + 2, b + 2 * i + 3, b + 2 * i + 1) for i in range(n)]
me = bpy.data.meshes.new("collines"); me.from_pydata(v, [], f); me.shade_smooth(); me.materials.append(mat("Collines", (.085, .115, .075), 1, .35, .09)); PLOT.objects.link(bpy.data.objects.new("collines", me))
SHRUB = blades("lav", LAVANDE, 900, .7, .3, .62, .005)
for i in range(13): put(SHRUB, HOUSE, (-8.9 + random.uniform(-.08, .08), -6 + i * .62, 0), random.uniform(0, 1))
for i in range(9): put(SHRUB, HOUSE, (-7.9 + i * .68, -6.85 + random.uniform(-.08, .08), 0), random.uniform(0, 1))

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
    "jardin": ((-17, -20, 11.5), (1.2, -3.2, 0.4), 32, 30, 232, -3.0, 1.6),
}
for name in VIEWS:
    loc, target, lens, sun, turn, ev, ratio = SHOTS[name]
    sky.sun_elevation, sky.sun_rotation = math.radians(sun), math.radians(turn); S.view_settings.exposure = ev
    cam.location = loc; cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    cam.data.type = "PERSP" if lens else "ORTHO"
    if lens: cam.data.lens = lens
    else: cam.data.ortho_scale = 34; cam.rotation_euler = (0, 0, 0)
    for d, power in LIGHTS: d.energy = power * (3.2 if sun < 5 else 1.5)
    HOUSE.hide_render, WILD.hide_render = name == "terrain", name != "terrain"
    S.view_layers[0].material_override = CLAY if name == "blanche" else None
    S.render.resolution_x, S.render.resolution_y = int(WIDTH), round(int(WIDTH) / ratio)
    S.render.filepath = f"{OUT}/{name}.png"; bpy.ops.render.render(write_still=True); print("ok", name, flush=True)
