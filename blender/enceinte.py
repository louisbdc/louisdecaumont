"""Enceinte imaginée pour la page « produit » (Cycles) : trois coloris et une vue éclatée.
blender -b --factory-startup --python blender/enceinte.py -- <dossier> <largeur> <échantillons> <vue> [<vue>...]"""
import bpy, math, sys
from mathutils import Vector
OUT, WIDTH, SAMPLES, *VIEWS = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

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

def lathe(name, profile, m, z=0.0, n=160, axis="Z"):
    v = [(r * math.cos(i / n * math.tau), r * math.sin(i / n * math.tau), h) for r, h in profile for i in range(n)]
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(profile) - 1) for i in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(m); me.shade_smooth()
    uv = me.uv_layers.new().data; h0, h1 = min(p[1] for p in profile), max(p[1] for p in profile)
    for k, face in enumerate(f):
        i = k % n
        for loop, vert, side in zip(me.polygons[k].loop_indices, face, (0, 1, 1, 0)): uv[loop].uv = ((i + side) / n, (v[vert][2] - h0) / max(h1 - h0, 1e-6))
    o = bpy.data.objects.new(name, me); o.location.z = z; S.collection.objects.link(o)
    o.modifiers.new("n", "WEIGHTED_NORMAL")
    if axis == "Y": o.rotation_euler.x = math.pi / 2
    return o

def rounded(r, h0, h1, k, steps=8):
    """Profil d'un cylindre aux arêtes arrondies, fermé en haut et en bas."""
    low = [(r - k + k * math.sin(a), h0 + k - k * math.cos(a)) for a in (i / steps * math.pi / 2 for i in range(steps + 1))]
    high = [(r - k + k * math.cos(a), h1 - k + k * math.sin(a)) for a in (i / steps * math.pi / 2 for i in range(steps + 1))]
    return [(0.0001, h0), *low, *high, (0.0001, h1)]

def tube(name, points, r, m, parent=None):
    c = bpy.data.curves.new(name, "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 6
    s = c.splines.new("BEZIER"); s.bezier_points.add(len(points) - 1)
    for p, q in zip(s.bezier_points, points): p.co = q; p.handle_left_type = p.handle_right_type = "AUTO"
    c.materials.append(m); o = bpy.data.objects.new(name, c); S.collection.objects.link(o); o.parent = parent; return o

NOIR, ALU, LAITON = mat("Noir", (.012, .012, .013), .42), mat("Alu", (.62, .62, .63), .28, 1.0), mat("Laiton", (.78, .55, .28), .25, 1.0)
CAOUT, CARTE, PILE = mat("Caoutchouc", (.018, .018, .02), .75), mat("Carte", (.012, .05, .09), .45), mat("Batterie", (.55, .57, .6), .4)
CONE, LED = mat("Cone", (.03, .03, .033), .6), mat("Led", (1, 1, 1), .4, Emission_Color=(1, .9, .75, 1), Emission_Strength=3.0)
CUIR = mat("Cuir", (.23, .105, .045), .5)
TINTS = {"sable": (.50, .42, .32), "terre": (.40, .125, .06), "nuit": (.03, .05, .095)}

def speaker(tint, gap=0.0):
    """Les pièces, de bas en haut ; gap les écarte pour la vue éclatée."""
    cloth = pattern(mat("Tissu", TINTS[tint], .9, Sheen_Weight=.35), 110, 62, .006, .22)
    lathe("Socle", rounded(.50, 0, .07, .03), CAOUT); lathe("Cerclage", rounded(.535, .07, .12, .012), ALU, gap * .55)
    body = lathe("Tissu", [(.50, .10), (.545, .13), (.56, .2), (.56, 1.34), (.545, 1.41), (.50, 1.44)] + ([(.48, 1.43), (.48, .11), (.50, .10)] if gap else []), cloth, gap * 5.1)
    lathe("Couronne", rounded(.535, 1.42, 1.47, .012), ALU, gap * 6.1); top = lathe("Dessus", rounded(.49, 1.455, 1.495, .018), NOIR, gap * 6.5)
    lathe("Anneau lumineux", [(.30, 1.4965), (.312, 1.4965)], LED, gap * 6.5)
    for x, y, w, h in ((-.17, 0, .09, .014), (.17, 0, .09, .014), (.17, 0, .014, .09)):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, 1.4965 + gap * 6.5)); o = bpy.context.object; o.scale = (w, h, .002); o.data.materials.append(ALU)
    strap = tube("Dragonne", [(.552, 0, 1.18), (.66, -.02, 1.0), (.69, -.04, .72), (.63, -.03, .5), (.552, 0, .42)], .024, CUIR, body); strap.scale = (1, 1, 1)
    for z in (1.18, .42):
        k = lathe("Rivet", rounded(.04, 0, .03, .01), LAITON, 0, 48); k.parent = body; k.location = (.55, 0, z); k.rotation_euler.y = math.pi / 2
    if not gap: return
    def driver(z, r, name):
        lathe(name, [(r * 1.18, .02), (r * 1.18, .06), (r * 1.05, .065), (r, .085), (r * .9, .065), (r * .32, -.06), (r * .30, -.05), (r * .2, -.02), (.0001, -.012)], CONE, z)
        lathe(name + " bague", rounded(r * 1.2, -.005, .03, .008), ALU, z); lathe(name + " aimant", rounded(r * .62, -.24, -.06, .015), PILE, z); lathe(name + " panier", [(r * 1.1, 0), (r * .6, -.1)], NOIR, z)
    lathe("Batterie", rounded(.2, .0, .42, .03), PILE, gap * 1.25); lathe("Borne", rounded(.07, .42, .44, .006), LAITON, gap * 1.25)
    z = gap * 2.55; lathe("Carte", rounded(.40, 0, .022, .004), CARTE, z)
    for x, y, a, b, h, m in ((-.1, .05, .2, .2, .03, NOIR), (.2, .12, .1, .14, .05, NOIR), (.16, -.16, .16, .08, .035, ALU), (-.24, -.14, .09, .09, .08, PILE), (-.05, -.24, .14, .06, .03, NOIR), (-.27, .14, .05, .1, .03, LAITON)):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + .022 + h / 2)); o = bpy.context.object; o.scale = (a, b, h); o.data.materials.append(m)
    driver(gap * 3.85, .36, "Grave"); driver(gap * 4.75, .2, "Aigu")

def area(loc, target, size, power, color=(1, 1, 1)):
    d = bpy.data.lights.new("l", "AREA"); d.shape = "RECTANGLE"; d.size, d.size_y = size; d.energy = power; d.color = color
    o = bpy.data.objects.new("l", d); o.location = loc; o.rotation_euler = (Vector(target) - o.location).to_track_quat("-Z", "Y").to_euler(); S.collection.objects.link(o)

p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "METAL"; p.get_devices()
for d in p.devices: d.use = d.type == "METAL"
S.render.engine = "CYCLES"; S.cycles.device = "GPU"; S.cycles.samples = int(SAMPLES); S.cycles.use_denoising = True
S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.render.image_settings.file_format = "PNG"
S.world = bpy.data.worlds.new("w"); S.world.use_nodes = True; S.world.node_tree.nodes["Background"].inputs[0].default_value = (.012, .012, .013, 1)
for name in VIEWS:
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    wide = name == "eclatee-tete"; exploded = name.startswith("eclatee"); gap = .58 if exploded else 0
    speaker("terre" if exploded else name, gap)
    if exploded:                                  # pièces alignées à l'horizontale, à hauteur des yeux
        axis = bpy.data.objects.new("axe", None); S.collection.objects.link(axis)
        for o in [o for o in bpy.data.objects if o.parent is None and o is not axis]: o.parent = axis
        axis.rotation_euler = (0, math.radians(-90), math.radians(27)); axis.location = (2.5, 1.15, 1.95)
    n, curve = 24, [(-14, 0)]                     # fond de studio sans angle
    curve = [(-14, 0), (5, 0)] + [(5 + 3 * math.sin(a), 3 - 3 * math.cos(a)) for a in (i / n * math.pi / 2 for i in range(1, n + 1))] + [(8, 16)]
    me = bpy.data.meshes.new("fond"); me.from_pydata([(x, y, z) for y, z in curve for x in (-24, 24)], [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(curve) - 1)])
    me.shade_smooth(); me.materials.append(mat("Fond", (.035, .034, .033), .5)); S.collection.objects.link(bpy.data.objects.new("fond", me))
    mid = 1.95 if exploded else .74; k = 1.5 if exploded else 1
    area((-3.2, -2.2, mid + 1.6), (0, 0, mid), (1.2, 3.5 * (1.4 if exploded else 1)), 210 * k, (1, .95, .88)); area((3.4, .6, mid + .9), (0, 0, mid), (.5, 3.5), 190 * k, (.88, .94, 1))
    area((0, 1.6, mid + 4), (0, 0, mid), (3, 1), 120 * k); area((0, 4.5, .6), (0, 8, 3), (7, 1), 120 * (2 if exploded else 1), (1, .93, .85))
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); S.collection.objects.link(cam); S.camera = cam
    target = Vector((-.35 if wide else 0, 0, mid - (.35 if wide else .02) if exploded else mid - .02)); cam.location = (target.x, -14, mid + 2.2) if exploded else (1.5, -6.6, 2.35)
    cam.data.lens = (70 if wide else 84) if exploded else 74; cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
    S.render.resolution_x, S.render.resolution_y = int(WIDTH), round(int(WIDTH) * (9 / 16 if wide else 10 / 16))
    S.render.filepath = f"{OUT}/{name}.png"; bpy.ops.render.render(write_still=True); print("ok", name, flush=True)
