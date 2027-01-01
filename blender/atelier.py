"""Outils communs aux objets du site : matières, pièces tournées, vis, fils, studio, cadrage et rendu (Cycles)."""
import bpy, math, sys
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

def arguments(): return sys.argv[sys.argv.index("--") + 1:]
def smooth(t): t = min(1, max(0, t)); return t * t * t * (t * (6 * t - 15) + 10)

def mat(name, color, rough=.5, metal=0.0, **extra):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    for k, v in extra.items(): b.inputs[k.replace("_", " ")].default_value = v
    return m

def pattern(m, across, up, depth, dark):
    """Maille régulière : relief et creux plus sombres, d'après les coordonnées de la pièce."""
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; uv, sep = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(uv.outputs["UV"], sep.inputs[0])
    def op(kind, a, k):
        n = nt.nodes.new("ShaderNodeMath"); n.operation = kind
        for i, v in enumerate((a, k)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: nt.links.new(v, n.inputs[i])
        return n.outputs[0]
    u, v = op("MULTIPLY", sep.outputs[0], across * math.pi), op("MULTIPLY", sep.outputs[1], up * math.pi)
    h = op("ABSOLUTE", op("MULTIPLY", op("SINE", op("ADD", u, v), None), op("SINE", op("SUBTRACT", u, v), None)), None)
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Distance"].default_value = depth; nt.links.new(h, bump.inputs["Height"]); nt.links.new(bump.outputs[0], b.inputs["Normal"])
    ramp = nt.nodes.new("ShaderNodeValToRGB"); c = b.inputs["Base Color"].default_value
    ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (*[x * dark for x in c[:3]], 1), c
    ramp.color_ramp.elements[1].position = .45; nt.links.new(h, ramp.inputs[0]); nt.links.new(ramp.outputs[0], b.inputs["Base Color"])
    return m

PART = None                                       # pièce en cours : tout ce qui est créé s'y accroche
def add(name, data, m=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    o = bpy.data.objects.new(name, data); S.collection.objects.link(o); o.parent = PART; o.location = loc; o.rotation_euler = rot
    if m: data.materials.append(m)
    return o

def part(name, z):
    global PART
    PART = None; PART = add(name, None, loc=(0, 0, z)); return PART

def lathe(name, profile, m, loc=(0, 0, 0), n=160, rot=(0, 0, 0), knurl=None):
    """Pièce tournée ; knurl = (crans, profondeur, rayon à partir duquel la tranche est crantée)."""
    def radius(r, i): return r - knurl[1] * (.5 + .5 * math.cos(i / n * math.tau * knurl[0])) if knurl and r > knurl[2] else r
    v = [(radius(r, i) * math.cos(i / n * math.tau), radius(r, i) * math.sin(i / n * math.tau), h) for r, h in profile for i in range(n)]
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(profile) - 1) for i in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.shade_smooth()
    length = [0.0]
    for p, q in zip(profile, profile[1:]): length.append(length[-1] + math.dist(p, q))
    uv = me.uv_layers.new().data
    for k in range(len(f)):
        i, j = k % n, k // n
        for loop, side, up in zip(me.polygons[k].loop_indices, (0, 1, 1, 0), (0, 0, 1, 1)): uv[loop].uv = ((i + side) / n, length[j + up] / length[-1])
    o = add(name, me, m, loc, rot); o.modifiers.new("n", "WEIGHTED_NORMAL"); return o

def power(x, e): return math.copysign(abs(x) ** e, x)

def skin(name, rings, m, caps=True):
    """Peau tendue sur une suite d'anneaux de même nombre de points."""
    n, k = len(rings[0]), len(rings)
    f = [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(k - 1) for i in range(n)]
    if caps: f += [tuple(range(n)), tuple(reversed(range((k - 1) * n, k * n)))]
    me = bpy.data.meshes.new(name); me.from_pydata([p for r in rings for p in r], [], f); me.shade_smooth()
    o = add(name, me, m); o.modifiers.new("n", "WEIGHTED_NORMAL"); return o

def rounded(r, h0, h1, k, steps=6, hole=0.0001):
    """Profil d'un cylindre aux arêtes arrondies, percé au centre si hole est donné."""
    low = [(r - k + k * math.sin(a), h0 + k - k * math.cos(a)) for a in (i / steps * math.pi / 2 for i in range(steps + 1))]
    high = [(r - k + k * math.cos(a), h1 - k + k * math.sin(a)) for a in (i / steps * math.pi / 2 for i in range(steps + 1))]
    return [(hole, h0), *low, *high, (hole, h1)] + ([(hole, h0)] if hole > .001 else [])

def cyl(x, y, r, h0, h1, m, k=.004, n=40, **kw): return lathe("cyl", rounded(r, h0, h1, min(k, r * .45, (h1 - h0) * .45), 3, **kw), m, (x, y, 0), n)

def cube(x, y, z, w, d, h, m, turn=0.0, k=.003):
    v = [(sx * w / 2, sy * d / 2, sz * h) for sz in (0, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    me = bpy.data.meshes.new("c"); me.from_pydata(v, [], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    o = add("c", me, m, (x, y, z), (0, 0, turn)); b = o.modifiers.new("k", "BEVEL"); b.width = min(k, w * .3, d * .3, h * .3); b.segments = 6 if b.width > .012 else 2; b.harden_normals = True; me.shade_smooth(); return o

def wire(points, r, m):
    c = bpy.data.curves.new("fil", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 4
    s = c.splines.new("BEZIER"); s.bezier_points.add(len(points) - 1)
    for p, q in zip(s.bezier_points, points): p.co = q; p.handle_left_type = p.handle_right_type = "AUTO"
    return add("fil", c, m)

def label(text, x, y, z, size, m, turn=0.0):
    c = bpy.data.curves.new("texte", "FONT"); c.body = text; c.size = size; c.align_x = c.align_y = "CENTER"; c.extrude = .0004
    return add("texte", c, m, (x, y, z), (0, 0, turn))

def screw(x, y, z, r, m, length=0.0):
    """Vis à six pans creux, avec sa tige filetée si length est donné."""
    lathe("tête", [(.0001, -.0), (r, 0), (r, r * .75), (r * .85, r * .95), (r * .55, r * .95), (r * .5, r * .9)], m, (x, y, z), 32)
    lathe("empreinte", [(r * .52, r * .92), (r * .5, r * .3), (.0001, r * .3)], NOIR, (x, y, z), 6)
    if length:
        turns = int(length / (r * .28)); lathe("tige", [(r * (.5 if i % 2 else .38), -length * i / (turns * 2)) for i in range(turns * 2 + 1)] + [(.0001, -length * 1.04)], m, (x, y, z), 24)

def ring(count, r, start=0.0): return [(r * math.cos(start + i / count * math.tau), r * math.sin(start + i / count * math.tau), start + i / count * math.tau) for i in range(count)]

NOIR, ALU, LAITON = mat("Noir", (.012, .012, .013), .42), mat("Alu", (.62, .62, .63), .28, 1.0), mat("Laiton", (.78, .55, .28), .25, 1.0)
SOMBRE = mat("Alu anodise noir", (.06, .06, .065), .32, 1.0); ACIER = mat("Acier", (.45, .45, .47), .22, 1.0); CUIVRE = mat("Cuivre", (.72, .30, .16), .25, 1.0)
GLACE = mat("Verre noir", (.004, .004, .005), .08, Coat_Weight=1.0); CAOUT = mat("Caoutchouc", (.018, .018, .02), .7); COQUE = mat("Coque", (.022, .022, .025), .5)
CARTE = mat("Vernis epargne", (.006, .016, .032), .35, Coat_Weight=.4); PISTE = mat("Pistes", (.03, .075, .13), .35, .3); SERIG = mat("Serigraphie", (.75, .76, .78), .6)
BLANC = mat("Connecteur", (.68, .66, .60), .5); FILR, FILN = mat("Fil rouge", (.42, .02, .015), .4), mat("Fil noir", (.02, .02, .022), .4)
FERRITE = mat("Ferrite", (.035, .035, .038), .6); SPIDER = mat("Spider", (.50, .26, .07), .8); DOME = mat("Soie", (.05, .035, .03), .55, Sheen_Weight=.5)
GAINE = mat("Gaine des cellules", (.075, .15, .24), .3, Coat_Weight=.5); NAPPE = mat("Nappe", (.55, .20, .04), .35, Coat_Weight=.6)
LED, LEDP = mat("Led", (1, 1, 1), .4, Emission_Color=(1, .9, .75, 1), Emission_Strength=3.0), mat("Led carte", (1, 1, 1), .4, Emission_Color=(1, .82, .55, 1), Emission_Strength=2.2)
CUIR, FIL = mat("Cuir", (.23, .105, .045), .5), mat("Couture", (.62, .48, .32), .8)
def area(loc, target, size, power, color=(1, 1, 1)):
    d = bpy.data.lights.new("l", "AREA"); d.shape = "RECTANGLE"; d.size, d.size_y = size; d.energy = power; d.color = color
    o = bpy.data.objects.new("l", d); o.location = loc; o.rotation_euler = (Vector(target) - o.location).to_track_quat("-Z", "Y").to_euler(); S.collection.objects.link(o); return o

def setup(width, samples, ratio=1.6):
    p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "METAL"; p.get_devices()
    for d in p.devices: d.use = d.type == "METAL"
    S.render.engine = "CYCLES"; S.cycles.device = "GPU"; S.cycles.samples = int(samples); S.cycles.use_denoising = True; S.render.use_persistent_data = True
    S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.render.image_settings.file_format = "PNG"
    S.world = bpy.data.worlds.new("w"); S.world.use_nodes = True; S.world.node_tree.nodes["Background"].inputs[0].default_value = (.012, .012, .013, 1)
    S.render.resolution_x, S.render.resolution_y = int(width), round(int(width) / ratio / 2) * 2

def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)

def backdrop(low=0.0, back=4.0, color=(.035, .034, .033), rough=.6):
    """Fond de studio courbe, sans ligne d'horizon."""
    global PART
    PART, n = None, 32; curve = [(-30, low), (back, low)] + [(back + 6 * math.sin(a), low + 6 - 6 * math.cos(a)) for a in (i / n * math.pi / 2 for i in range(1, n + 1))] + [(back + 6, low + 40)]
    me = bpy.data.meshes.new("fond"); me.from_pydata([(x, y, z) for y, z in curve for x in (-60, 60)], [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(curve) - 1)])
    me.shade_smooth(); return add("fond", me, mat("Fond", color, rough))

def camera(loc, target, lens):
    c = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); S.collection.objects.link(c); S.camera = c
    c.location = loc; c.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); c.data.lens = lens; return c

def group(name, parts, matrix):
    o = bpy.data.objects.new(name, None); S.collection.objects.link(o); o.matrix_world = matrix
    for p in parts: p.parent = o
    return o

def fit(root, margin=.07, zoom=400.0):
    """Recadre l'objectif (focale et décalage) pour que toutes les pièces tiennent, avec une marge."""
    bpy.context.view_layer.update(); cam = S.camera; ratio = S.render.resolution_y / S.render.resolution_x
    points = [o.matrix_world @ Vector(c) for o in root.children_recursive if o.type in ("MESH", "CURVE", "FONT") for c in o.bound_box]
    for _ in range(4):
        at = [world_to_camera_view(S, cam, p) for p in points]; x0, x1 = min(p.x for p in at), max(p.x for p in at); y0, y1 = min(p.y for p in at), max(p.y for p in at)
        cam.data.shift_x += (x0 + x1) / 2 - .5; cam.data.shift_y += ((y0 + y1) / 2 - .5) * ratio
        k = min((1 - 2 * margin) / (x1 - x0), (1 - 2 * margin) / (y1 - y0)); k = min(k, zoom / cam.data.lens)
        cam.data.lens *= k; cam.data.shift_x *= k; cam.data.shift_y *= k; bpy.context.view_layer.update()

def view_axis(depth, rise):
    """Repère de la vue éclatée : l'axe monte vers la gauche et vient vers l'objectif."""
    d, r = math.radians(depth), math.radians(rise); z = Vector((-math.cos(d) * math.cos(r), -math.sin(d) * math.cos(r), math.sin(r)))
    x = (Vector((0, 0, 1)) - z * z.z).normalized(); return Matrix((x, z.cross(x), z)).transposed()

def render(path): S.render.filepath = path; bpy.ops.render.render(write_still=True); print("ok", path.rsplit("/", 1)[-1], flush=True)
