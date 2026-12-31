"""Modèle du Mac de la page d'accueil. 1 unité = 10 cm. À exécuter dans Blender (MCP : execute_blender_code)."""
import bpy, bmesh, math
from mathutils import Matrix, Vector

W, D, H = 3.126, 2.212, 0.115      # châssis
LID_T, R = 0.04, 0.115              # épaisseur du capot, rayon des coins
SCREEN_W, SCREEN_H = 3.02, 1.963      # dalle visible
U, KEY = 0.19, 0.165               # pas et taille des touches

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
for block in (bpy.data.meshes, bpy.data.materials, bpy.data.curves):
    for item in list(block):
        if item.users == 0:
            block.remove(item)

def material(name, color, metallic, roughness, emission=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Metallic"].default_value = metallic
    p.inputs["Roughness"].default_value = roughness
    if emission:
        p.inputs["Emission Color"].default_value = (*color, 1)
        p.inputs["Emission Strength"].default_value = emission
    return m

ALU = material("Alu", (0.60, 0.61, 0.62), 1.0, 0.33)
DARK = material("Noir", (0.008, 0.009, 0.009), 0.0, 0.55)
KEYS = material("Touches", (0.012, 0.013, 0.013), 0.0, 0.48)
GLASS = material("Verre", (0.004, 0.004, 0.005), 0.0, 0.12)
PAD = material("Pave", (0.59, 0.60, 0.61), 1.0, 0.31)
MIRROR = material("Logo", (0.75, 0.78, 0.76), 1.0, 0.08)
INK = material("Legendes", (0.8, 0.84, 0.81), 0.0, 0.6, 0.35)
ALU_NOIR = material("AluNoir", (0.06, 0.068, 0.064), 1.0, 0.32)
LENS = material("Objectif", (0.006, 0.012, 0.035), 0.0, 0.04)
IRIS = material("Iris", (0.010, 0.011, 0.014), 0.0, 0.2)
ARGENT = material("Argent", (0.70, 0.71, 0.72), 1.0, 0.36)
DOS = material("DosVerre", (0.60, 0.61, 0.61), 0.55, 0.42)
LOGO_TEL = material("LogoTel", (0.40, 0.41, 0.42), 0.8, 0.25)
FLASH = material("Flash", (0.85, 0.84, 0.78), 0.0, 0.3)
SCREEN = material("Ecran", (0.92, 0.93, 0.91), 0.0, 0.5, 1.0)

def rounded(w, d, r, seg=10):
    pts = []
    for cx, cy, a0 in ((w/2-r, d/2-r, 0), (-w/2+r, d/2-r, 90), (-w/2+r, -d/2+r, 180), (w/2-r, -d/2+r, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def slab(name, w, d, h, r, mat, loc=(0, 0, 0), bevel=0.0, seg=10, bseg=3, under=None):
    """Plaque aux coins arrondis, posée sur z = loc.z. `under` : arrondi du dessous s'il diffère."""
    bm = bmesh.new()
    bottom = [bm.verts.new((x, y, 0)) for x, y in rounded(w, d, r, seg)]
    face = bm.faces.new(bottom)
    top = [e for e in bmesh.ops.extrude_face_region(bm, geom=[face])["geom"] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=top, vec=(0, 0, h))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    under = bevel if under is None else under
    for z, size in ((h, bevel), (0, under)):
        if size:
            rim = [e for e in bm.edges if all(abs(v.co.z - z) < 1e-6 for v in e.verts)]
            bmesh.ops.bevel(bm, geom=rim, offset=size, segments=8 if size > 0.03 else bseg, profile=0.5, affect="EDGES")
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me)
    ob.location = loc
    bpy.context.collection.objects.link(ob)
    me.materials.append(mat)
    return ob

def cut(target, cutter):
    mod = target.modifiers.new("coupe", "BOOLEAN")
    mod.object, mod.operation, mod.solver = cutter, "DIFFERENCE", "EXACT"
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(target.evaluated_get(dg))
    target.modifiers.clear()
    target.data = me
    bpy.data.objects.remove(cutter, do_unlink=True)

def join(name, objs):
    with bpy.context.temp_override(active_object=objs[0], object=objs[0], selected_objects=objs, selected_editable_objects=objs):
        bpy.ops.object.join()
    objs[0].name = name
    return objs[0]

# --- Châssis -------------------------------------------------------------
kb_w, kb_d, kb_y = 14.5 * U + 0.03, 6 * U + 0.03, 0.36
base = slab("Chassis", W, D, H, R, ALU, bevel=0.0025, under=0.055, seg=16)
cut(base, slab("c1", kb_w, kb_d, 0.1, 0.03, ALU, (0, kb_y, H - 0.022)))
pad_w, pad_d, pad_y = 1.30, 0.80, -0.66
cut(base, slab("c2", pad_w + 0.012, pad_d + 0.012, 0.1, 0.05, ALU, (0, pad_y, H - 0.008)))
# Encoche avant (photos Apple) : une marche peu profonde dans le haut de la tranche, à coins en congé.
bm = bmesh.new()
NW, NZ, NY = 0.54, 0.036, 0.028
profile = [(NW/2, 0.05)]
profile += [(NW/2 - 0.030 + 0.030 * math.cos(a), -NZ + 0.030 - 0.030 * math.sin(a)) for a in [math.radians(10 * i) for i in range(10)]]
profile += [(-x, z) for x, z in reversed(profile)]
front = [bm.verts.new((x, -D/2 - 0.05, H + z)) for x, z in profile]
face = bm.faces.new(front)
back = [e for e in bmesh.ops.extrude_face_region(bm, geom=[face])["geom"] if isinstance(e, bmesh.types.BMVert)]
bmesh.ops.translate(bm, verts=back, vec=(0, 0.05 + NY, 0))
inner = [e for e in bm.edges if all(v in back for v in e.verts) and min(v.co.z for v in e.verts) < H + 0.04]
bmesh.ops.bevel(bm, geom=inner, offset=0.013, segments=6, profile=0.5, affect="EDGES")
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new("encoche_avant"); bm.to_mesh(me); bm.free(); me.materials.append(ALU)
cutter = bpy.data.objects.new("encoche_avant", me); bpy.context.collection.objects.link(cutter)
cut(base, cutter)

# Charnière : axe assez bas pour que le capot ouvert descende derrière la base, sans la toucher.
AXIS = Vector((0, D/2 - 0.022, H - 0.035))
HINGE_W, BAR_W = 2.70, 2.34
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, AXIS.y + 0.06, AXIS.z + 0.06), scale=(HINGE_W, 0.204, 0.20))
cut(base, bpy.context.object)
parts = [base]
parts.append(slab("fond_encoche", HINGE_W - 0.004, 0.06, 0.002, 0.004, DARK, (0, AXIS.y - 0.010, AXIS.z - 0.0395), seg=2))
for sx in (-1, 1):   # paliers fixes, en métal
    bpy.ops.mesh.primitive_cylinder_add(radius=0.031, depth=(HINGE_W - BAR_W) / 2 - 0.012, vertices=36, location=(sx * (HINGE_W + BAR_W) / 4, AXIS.y, AXIS.z), rotation=(0, math.pi/2, 0))
    bpy.context.object.data.materials.append(ALU_NOIR); parts.append(bpy.context.object)
parts.append(slab("fond", kb_w, kb_d, 0.002, 0.03, DARK, (0, kb_y, H - 0.022)))
parts.append(slab("pave", pad_w, pad_d, 0.006, 0.046, PAD, (0, pad_y, H - 0.007), bevel=0.002, bseg=1))
for sx in (-1, 1):
    for sy in (-1, 1):
        for r1, r2, depth, z, mat in ((0.086, 0.098, 0.010, -0.005, ALU), (0.078, 0.086, 0.007, -0.0135, DARK)):
            bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=depth, vertices=40, location=(sx * 1.3, sy * 0.846, z))
            bpy.context.object.data.materials.append(mat); parts.append(bpy.context.object)
# Ports relevés sur les vues de profil d'Apple. À gauche MagSafe, 2 USB-C, casque ; à droite SD, USB-C, HDMI.
for side, y, w, h in ((-1, 0.835, 0.16, 0.026), (-1, 0.648, 0.085, 0.028), (-1, 0.50, 0.085, 0.028), (-1, 0.37, 0.036, 0.036),
                      (1, 0.43, 0.265, 0.023), (1, 0.65, 0.085, 0.024)):
    p = slab("port", w, h, 0.004, h * 0.4, DARK, (side * (W/2 + 0.0005) - (0.004 if side > 0 else 0), y, H * 0.70), seg=6)
    p.rotation_euler = (math.pi/2, 0, math.pi/2)
    parts.append(p)
bm = bmesh.new()   # HDMI, à pans coupés
bm.faces.new([bm.verts.new((W/2 + 0.0005, 0.825 + y, H * 0.68 + z)) for y, z in ((-0.072, 0.022), (-0.072, -0.004), (-0.05, -0.022), (0.05, -0.022), (0.072, -0.004), (0.072, 0.022))][::-1])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new("hdmi"); bm.to_mesh(me); bm.free(); me.materials.append(DARK)
hdmi = bpy.data.objects.new("hdmi", me); bpy.context.collection.objects.link(hdmi); parts.append(hdmi)
# Haut-parleurs : des trous de chaque côté du clavier.
bm = bmesh.new()
for sx in (-1, 1):
    for i in range(8):
        for j in range(80):
            bmesh.ops.create_circle(bm, cap_ends=True, radius=0.0034, segments=6,
                matrix=Matrix.Translation((sx * (kb_w/2 + 0.022 + i * 0.0125), kb_y - kb_d/2 + 0.03 + j * 0.0138, H + 0.0006)))
me = bpy.data.meshes.new("hp"); bm.to_mesh(me); bm.free(); me.materials.append(DARK)
hp = bpy.data.objects.new("hp", me); bpy.context.collection.objects.link(hp); parts.append(hp)

# --- Clavier AZERTY ------------------------------------------------------
FONT = bpy.data.fonts.load("/System/Library/Fonts/Supplemental/Arial Unicode.ttf", check_existing=True)
# (légende basse, largeur en touches, légende haute)
rows = [
    [("esc", 1.5, "")] + [(f"F{i}", 1, "") for i in range(1, 13)] + [("touchid", 1, "")],
    [(low, 1, up) for low, up in zip("@&é\"'(§è!çà)-", "#1234567890°_")] + [("⌫", 1.5, "")],
    [("⇥", 1.5, "")] + [(k, 1, "") for k in "AZERTYUIOP"] + [("^", 1, "¨"), ("$", 1, "*"), ("⏎", 1, "")],
    [("⇪", 1.5, "")] + [(k, 1, "") for k in "QSDFGHJKLM"] + [("ù", 1, "%"), ("`", 1, "£")],
    [("⇧", 1.25, ""), ("<", 1, ">")] + [(k, 1, "") for k in "WXCVBN"] + [(",", 1, "?"), (";", 1, "."), (":", 1, "/"), ("=", 1, "+"), ("⇧", 2.25, "")],
    [("fn", 1, ""), ("ctrl", 1, "⌃"), ("option", 1, "⌥"), ("command", 1.25, "⌘"), ("", 5, ""), ("command", 1.25, "⌘"), ("option", 1, "⌥"), ("◀", 1, ""), ("▲▼", 1, ""), ("▶", 1, "")],
]
keys, legends = [], []
top = H - 0.02
GAP = U - KEY

def key(x, y, w, d):
    keys.append(slab("k", w, d, 0.021, 0.02, KEYS, (x, y, top), bevel=0.0045, seg=4, bseg=2))

def legend(text, x, y, size):
    cu = bpy.data.curves.new("t", "FONT")
    cu.body, cu.size, cu.font, cu.resolution_u = text, size, FONT, 2
    cu.align_x, cu.align_y = "CENTER", "CENTER"
    ob = bpy.data.objects.new("t", cu)
    ob.location = (x, y, top + 0.0216)
    bpy.context.collection.objects.link(ob)
    legends.append(ob)

for r, row in enumerate(rows):
    x = -14.5 * U / 2
    y = kb_y + (2.5 - r) * U
    for label, units, upper in row:
        w, cx = units * U, x + units * U / 2
        x += w
        if label == "touchid":
            bpy.ops.mesh.primitive_torus_add(major_radius=0.062, minor_radius=0.003, major_segments=40, minor_segments=6, location=(cx, y, top + 0.0205))
            bpy.context.object.data.materials.append(PAD); parts.append(bpy.context.object)
            key(cx, y, w - GAP, KEY); continue
        if label == "▲▼":   # flèches en T inversé, demi-hauteur
            half = (KEY - 0.012) / 2
            for sign, glyph in ((1, "▲"), (-1, "▼")):
                cy = y + sign * (half + 0.012) / 2
                key(cx, cy, w - GAP, half); legend(glyph, cx, cy, 0.03)
            continue
        if label in "◀▶" and label:
            half = (KEY - 0.012) / 2
            cy = y - (half + 0.012) / 2
            key(cx, cy, w - GAP, half); legend(label, cx, cy, 0.03); continue
        tall = label == "⏎"
        cy = y - U / 2 if tall else y
        key(cx, cy, w - GAP, KEY + (U if tall else 0))
        if not label:
            continue
        word = len(label) > 2 or label == "fn"
        if upper:
            legend(upper, cx + (0.045 if word else 0), cy + 0.036, 0.05)
            legend(label, cx, cy - (0.045 if word else 0.036), 0.03 if word else 0.05)
        else:
            legend(label, cx, cy, 0.036 if word or label.startswith("F") and label != "F" else 0.066)
dg = bpy.context.evaluated_depsgraph_get()
flat = []
for ob in legends:
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); me.materials.clear(); me.materials.append(INK)
    n = bpy.data.objects.new("l", me); n.location = ob.location; bpy.context.collection.objects.link(n); flat.append(n)
    bpy.data.objects.remove(ob, do_unlink=True)

base = join("Base", parts)
keyboard = join("Clavier", keys)
letters = join("Legendes", flat)

# --- Capot, modélisé fermé puis articulé autour de la charnière ------------
hinge = AXIS
lid = slab("capot", W, D, LID_T, R, ALU, (0, 0, H + 0.004), bevel=0.016, under=0.0025, seg=16)
gasket = slab("joint", W - 0.012, D - 0.012, 0.003, R - 0.006, DARK, (0, 0, H + 0.0022))
bezel = slab("verre", W - 0.03, D - 0.10, 0.002, R - 0.018, GLASS, (0, -0.035, H + 0.001))
bpy.ops.mesh.primitive_cylinder_add(radius=0.034, depth=BAR_W, vertices=40, location=hinge, rotation=(0, math.pi/2, 0))
bar = bpy.context.object; bar.data.materials.append(DARK)   # cache-charnière, tourne avec le capot
APPLE = [[[0.183, 0.258], [0.188, 0.258], [0.194, 0.258], [0.202, 0.257], [0.211, 0.256], [0.22, 0.255], [0.231, 0.254], [0.243, 0.252], [0.255, 0.249], [0.267, 0.245], [0.28, 0.24], [0.293, 0.235], [0.306, 0.228], [0.32, 0.22], [0.333, 0.211], [0.345, 0.2], [0.358, 0.188], [0.369, 0.174], [0.381, 0.159], [0.38, 0.158], [0.378, 0.157], [0.375, 0.154], [0.372, 0.152], [0.367, 0.149], [0.362, 0.145], [0.356, 0.141], [0.35, 0.136], [0.344, 0.13], [0.338, 0.124], [0.331, 0.118], [0.325, 0.11], [0.318, 0.102], [0.311, 0.094], [0.305, 0.084], [0.299, 0.074], [0.294, 0.064], [0.289, 0.052], [0.284, 0.04], [0.28, 0.027], [0.277, 0.014], [0.275, -0.001], [0.273, -0.016], [0.273, -0.031], [0.274, -0.049], [0.275, -0.066], [0.278, -0.083], [0.282, -0.098], [0.287, -0.112], [0.293, -0.125], [0.299, -0.138], [0.307, -0.15], [0.314, -0.16], [0.322, -0.17], [0.33, -0.179], [0.338, -0.188], [0.347, -0.195], [0.355, -0.202], [0.363, -0.208], [0.371, -0.213], [0.378, -0.218], [0.385, -0.222], [0.391, -0.225], [0.396, -0.228], [0.4, -0.23], [0.404, -0.232], [0.406, -0.233], [0.407, -0.234], [0.406, -0.236], [0.404, -0.24], [0.402, -0.246], [0.399, -0.255], [0.395, -0.266], [0.39, -0.279], [0.384, -0.294], [0.377, -0.309], [0.369, -0.325], [0.36, -0.341], [0.35, -0.358], [0.338, -0.376], [0.328, -0.391], [0.317, -0.405], [0.305, -0.42], [0.294, -0.433], [0.282, -0.447], [0.27, -0.46], [0.258, -0.472], [0.244, -0.482], [0.23, -0.489], [0.215, -0.494], [0.199, -0.498], [0.183, -0.499], [0.172, -0.498], [0.161, -0.498], [0.152, -0.496], [0.143, -0.494], [0.134, -0.492], [0.127, -0.489], [0.119, -0.485], [0.112, -0.482], [0.104, -0.479], [0.097, -0.475], [0.089, -0.472], [0.082, -0.469], [0.073, -0.466], [0.064, -0.463], [0.054, -0.461], [0.043, -0.46], [0.032, -0.459], [0.019, -0.459], [0.007, -0.459], [-0.005, -0.46], [-0.016, -0.461], [-0.026, -0.463], [-0.036, -0.466], [-0.044, -0.469], [-0.053, -0.472], [-0.061, -0.476], [-0.069, -0.479], [-0.077, -0.483], [-0.085, -0.486], [-0.093, -0.49], [-0.101, -0.493], [-0.109, -0.495], [-0.118, -0.497], [-0.127, -0.499], [-0.137, -0.5], [-0.147, -0.5], [-0.162, -0.499], [-0.177, -0.496], [-0.191, -0.491], [-0.204, -0.483], [-0.217, -0.474], [-0.229, -0.463], [-0.241, -0.45], [-0.253, -0.436], [-0.265, -0.422], [-0.277, -0.406], [-0.29, -0.39], [-0.302, -0.373], [-0.316, -0.352], [-0.329, -0.329], [-0.342, -0.304], [-0.354, -0.278], [-0.365, -0.251], [-0.376, -0.222], [-0.385, -0.192], [-0.393, -0.162], [-0.399, -0.132], [-0.403, -0.102], [-0.406, -0.072], [-0.407, -0.042], [-0.405, -0.01], [-0.402, 0.02], [-0.397, 0.048], [-0.39, 0.074], [-0.381, 0.099], [-0.37, 0.122], [-0.357, 0.143], [-0.343, 0.162], [-0.328, 0.18], [-0.311, 0.196], [-0.294, 0.21], [-0.275, 0.222], [-0.256, 0.232], [-0.236, 0.241], [-0.217, 0.247], [-0.197, 0.252], [-0.176, 0.255], [-0.156, 0.256], [-0.145, 0.255], [-0.134, 0.254], [-0.124, 0.253], [-0.114, 0.251], [-0.104, 0.248], [-0.094, 0.245], [-0.084, 0.241], [-0.075, 0.238], [-0.066, 0.234], [-0.057, 0.231], [-0.048, 0.227], [-0.039, 0.223], [-0.031, 0.22], [-0.023, 0.217], [-0.015, 0.215], [-0.008, 0.214], [-0.0, 0.213], [0.007, 0.212], [0.014, 0.213], [0.021, 0.214], [0.028, 0.215], [0.036, 0.218], [0.045, 0.221], [0.053, 0.224], [0.062, 0.228], [0.072, 0.232], [0.081, 0.236], [0.091, 0.239], [0.102, 0.243], [0.113, 0.247], [0.124, 0.25], [0.135, 0.253], [0.147, 0.255], [0.158, 0.257], [0.17, 0.258]], [[0.147, 0.34], [0.139, 0.33], [0.129, 0.321], [0.119, 0.312], [0.108, 0.304], [0.096, 0.297], [0.084, 0.289], [0.072, 0.283], [0.059, 0.278], [0.047, 0.274], [0.035, 0.271], [0.023, 0.27], [0.012, 0.269], [0.01, 0.269], [0.007, 0.269], [0.005, 0.27], [0.003, 0.27], [0.001, 0.27], [-0.002, 0.27], [-0.002, 0.271], [-0.002, 0.272], [-0.002, 0.273], [-0.002, 0.274], [-0.003, 0.276], [-0.003, 0.278], [-0.003, 0.279], [-0.003, 0.281], [-0.003, 0.283], [-0.003, 0.285], [-0.004, 0.287], [-0.004, 0.289], [-0.003, 0.301], [-0.002, 0.314], [0.001, 0.327], [0.004, 0.339], [0.008, 0.351], [0.013, 0.364], [0.019, 0.375], [0.025, 0.387], [0.031, 0.397], [0.038, 0.407], [0.044, 0.416], [0.051, 0.424], [0.061, 0.434], [0.071, 0.444], [0.082, 0.453], [0.094, 0.462], [0.106, 0.47], [0.12, 0.477], [0.133, 0.484], [0.147, 0.489], [0.16, 0.494], [0.173, 0.497], [0.186, 0.499], [0.198, 0.5], [0.199, 0.497], [0.199, 0.494], [0.2, 0.491], [0.2, 0.487], [0.2, 0.484], [0.2, 0.48], [0.2, 0.467], [0.199, 0.454], [0.196, 0.442], [0.194, 0.429], [0.19, 0.417], [0.185, 0.405], [0.18, 0.393], [0.175, 0.382], [0.168, 0.37], [0.162, 0.36], [0.155, 0.35]]]
size, z = 0.40, H + 0.004 + LID_T
bm = bmesh.new()
for contour in APPLE:   # à l'endroit quand on regarde le capot ouvert depuis l'arrière
    face = bm.faces.new([bm.verts.new((-px * size, -py * size, z)) for px, py in contour])
    top_v = [e for e in bmesh.ops.extrude_face_region(bm, geom=[face])["geom"] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=top_v, vec=(0, 0, 0.0012))
bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new("pomme"); bm.to_mesh(me); bm.free(); me.materials.append(MIRROR)
apple = bpy.data.objects.new("pomme", me); bpy.context.collection.objects.link(apple)
lid = join("Capot", [lid, gasket, bezel, bar, apple])

bm = bmesh.new()
cy = -0.0695
# Contour relevé sur la photo d'Apple : coins hauts arrondis, encoche qui sort du cadre par de petits congés.
NOTCH_W, NOTCH_H = 0.369, 0.063
def arc(cx, cd, radius, a0, a1, n=8):
    return [(cx + radius * math.cos(math.radians(a0 + (a1 - a0) * k / n)), cd + radius * math.sin(math.radians(a0 + (a1 - a0) * k / n))) for k in range(n + 1)]
# (x, distance au bord haut), moitié droite du milieu de l'encoche au bas de la dalle
half = arc(NOTCH_W/2 - 0.0185, NOTCH_H - 0.0185, 0.0185, 90, 0) + arc(NOTCH_W/2 + 0.007, 0.007, 0.007, 180, 270) + arc(SCREEN_W/2 - 0.0385, 0.0385, 0.0385, -90, 0) + [(SCREEN_W/2, SCREEN_H)]
outline = half + [(-x, d) for x, d in reversed(half)]
f = bm.faces.new([bm.verts.new((x, cy - SCREEN_H/2 + d, 0)) for x, d in outline])
if f.normal.z > 0 or (f.normal_update() or f.normal.z > 0):
    f.normal_flip()   # normale vers le clavier
uv = bm.loops.layers.uv.new()
# Le haut de l'image est du côté opposé à la charnière.
for loop in f.loops:
    v = loop.vert.co
    loop[uv].uv = (v.x / SCREEN_W + 0.5, 0.5 - (v.y - cy) / SCREEN_H)
me = bpy.data.meshes.new("Ecran"); bm.to_mesh(me); bm.free(); me.materials.append(SCREEN)
screen = bpy.data.objects.new("Ecran", me); screen.location = (0, 0, H + 0.0006); bpy.context.collection.objects.link(screen)

bpy.context.view_layer.update()   # sans quoi matrix_world ignore la position des objets neufs
for ob in (lid, screen):
    ob.data.transform(Matrix.Translation(-hinge) @ ob.matrix_world)
    ob.matrix_world = Matrix.Translation(hinge)
screen.parent = lid
screen.matrix_parent_inverse = lid.matrix_world.inverted()
# Caméra, au centre de l'encoche.
eyes = [slab("oeil", 0.028, 0.028, 0.0006, 0.01399, DARK, (0, cy - SCREEN_H/2 + 0.014, H + 0.0004), seg=8),
        slab("pupille", 0.010, 0.010, 0.0006, 0.00499, LENS, (0, cy - SCREEN_H/2 + 0.014, H + 0.0001), seg=6)]
bpy.context.view_layer.update()
for eye in eyes:
    eye.data.transform(Matrix.Translation(-hinge) @ eye.matrix_world); eye.matrix_world = Matrix.Translation(hinge)
lid = join("Capot", [lid, *eyes])

# Ouverture : départ lent (les aimants), élan, puis la charnière freine et se pose.
S = bpy.context.scene
S.render.fps, S.frame_start, S.frame_end = 30, 1, 90
lid.rotation_mode = "XYZ"
for frame, angle in ((1, 0), (10, 3), (24, 22), (44, 74), (60, 104), (70, 110.5), (80, 109.5), (90, 110)):
    lid.rotation_euler.x = -math.radians(angle)
    lid.keyframe_insert("rotation_euler", index=0, frame=frame)
lid.animation_data.action.name = "Ouverture"
S.frame_set(1)


# --- Téléphone -----------------------------------------------------------
PX = 2.45   # à droite du Mac dans la scène Blender ; remis à l'origine côté site
# iPhone 17 Pro, cotes relevées sur la photo de dos d'Apple. Vu de face, x est inversé par rapport à la photo.
TW, TH, TT = 0.719, 1.50, 0.0875
body = slab("Telephone", TW, TH, TT, 0.15, ARGENT, bevel=0.026, seg=16, bseg=5)
glass = slab("vitre", TW - 0.026, TH - 0.026, 0.002, 0.137, GLASS, (0, 0, TT - 0.0005), seg=16)
bits = [body, glass,
        slab("plateau", 0.672, 0.42, 0.024, 0.115, ARGENT, (0, 0.523, -0.022), bevel=0.012, seg=16, bseg=5),
        slab("joint_dos", 0.659, 0.994, 0.001, 0.102, DARK, (0, -0.231, -0.0006), seg=16),
        slab("dos", 0.655, 0.99, 0.002, 0.10, DOS, (0, -0.231, -0.0016), seg=16)]
for x, y in ((0.217, 0.612), (0.214, 0.424), (0.032, 0.520)):
    bits += [slab("bague", 0.168, 0.168, 0.026, 0.0839, ARGENT, (x, y, -0.046), bevel=0.007, seg=14),
             slab("verre_obj", 0.140, 0.140, 0.002, 0.0699, GLASS, (x, y, -0.0472), seg=14),
             slab("iris", 0.080, 0.080, 0.001, 0.0399, IRIS, (x, y, -0.0478), seg=12),
             slab("lentille", 0.046, 0.046, 0.001, 0.0229, LENS, (x, y, -0.0484), seg=10)]
bits += [slab("flash", 0.064, 0.064, 0.002, 0.0319, FLASH, (-0.228, 0.620, -0.0232), seg=10),
         slab("lidar", 0.068, 0.068, 0.002, 0.0339, GLASS, (-0.224, 0.417, -0.0232), seg=10),
         slab("micro", 0.010, 0.010, 0.002, 0.0049, DARK, (-0.221, 0.520, -0.0232), seg=5)]
# À gauche : action, volume + et - ; à droite : marche, commande de l'appareil photo.
for side, y, l in ((-1, 0.41, 0.06), (-1, 0.27, 0.105), (-1, 0.13, 0.105), (1, 0.20, 0.17), (1, -0.22, 0.17)):
    out = 0.008 if y > 0 else 0.001
    bits.append(slab("bouton", 0.012 + out, l, 0.034, 0.005, ARGENT, (side * (TW/2 + out/2 - 0.006), y, 0.027), bevel=0.003, seg=4))
bits.append(slab("ilot", 0.207, 0.061, 0.0012, 0.0304, GLASS, (0, 0.670, TT + 0.0027), seg=10))
bm = bmesh.new()
for contour in APPLE:   # logo au dos, à l'endroit quand on regarde le téléphone de dos
    bm.faces.new([bm.verts.new((-px * 0.2, py * 0.2 - 0.217, -0.0022)) for px, py in contour])
bm.normal_update()   # la découpe d'un contour creux a besoin de sa normale
bmesh.ops.triangulate(bm, faces=bm.faces, ngon_method="EAR_CLIP")
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
for f in bm.faces:
    if f.normal.z > 0: f.normal_flip()
me = bpy.data.meshes.new("logo_tel"); bm.to_mesh(me); bm.free(); me.materials.append(LOGO_TEL)
logo = bpy.data.objects.new("logo_tel", me); bpy.context.collection.objects.link(logo); bits.append(logo)
phone = join("Telephone", bits)
bm = bmesh.new()
sw, sh = 0.665, 1.448
f = bm.faces.new([bm.verts.new((x, y, TT + 0.0025)) for x, y in rounded(sw, sh, 0.11, 16)])
uv = bm.loops.layers.uv.new()
for loop in f.loops:
    loop[uv].uv = (loop.vert.co.x / sw + 0.5, loop.vert.co.y / sh + 0.5)
me = bpy.data.meshes.new("EcranTelephone"); bm.to_mesh(me); bm.free(); me.materials.append(SCREEN)
pscreen = bpy.data.objects.new("EcranTelephone", me); bpy.context.collection.objects.link(pscreen)
pscreen.parent = phone
phone.location = (PX, -0.2, 0)

for ob in bpy.data.objects:
    if ob.type == "MESH":
        for p in ob.data.polygons:
            p.use_smooth = True
        with bpy.context.temp_override(object=ob, active_object=ob, selected_objects=[ob], selected_editable_objects=[ob]):
            bpy.ops.object.shade_smooth_by_angle(angle=math.radians(32))
        weighted = ob.modifiers.new("normales", "WEIGHTED_NORMAL")   # faces planes vraiment planes
        weighted.keep_sharp = True
print({o.name: len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH"})

# --- Export pour le site ---------------------------------------------------
if "@SITE@"[0] == "/":
    bpy.ops.export_scene.gltf(filepath="@SITE@/public/3d/appareils.glb", export_format="GLB", export_yup=True, export_apply=True, export_animations=True, export_cameras=False, export_lights=False)
    bpy.ops.wm.save_as_mainfile(filepath="@SITE@/blender/mac.blend")
