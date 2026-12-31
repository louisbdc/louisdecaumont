"""Les trois objectifs de l'iPhone 17 Pro en gros plan (section « Trois relecteurs »). 1 unité = 1 cm, face vers +Z.
À exécuter dans Blender (MCP : execute_blender_code). Remplace la scène ouverte."""
import bpy, bmesh, math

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

ARGENT = material("Argent", (0.70, 0.71, 0.72), 1.0, 0.34)
DOS = material("DosVerre", (0.60, 0.61, 0.61), 0.55, 0.42)
DARK = material("Noir", (0.006, 0.006, 0.007), 0.0, 0.5)
BARREL = material("Fut", (0.055, 0.056, 0.06), 0.85, 0.34)
DEEP = material("Fond", (0.004, 0.005, 0.01), 0.0, 0.08)
COVER = material("VerrePlat", (0, 0, 0), 0.0, 0.02)
FRONT = material("VerreAvant", (0, 0, 0), 0.0, 0.02)
INNER = material("VerreInterieur", (0, 0, 0), 0.0, 0.03)
FLASH = material("Flash", (0.85, 0.84, 0.78), 0.0, 0.3)
SEG = 128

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

def lathe(name, profile, mat):
    """Pièce de révolution autour de Z. Un rayon nul ferme la pièce au centre."""
    bm = bmesh.new()
    rings = [[bm.verts.new((r * math.cos(2 * math.pi * i / SEG), r * math.sin(2 * math.pi * i / SEG), z)) for i in range(SEG)]
             if r else [bm.verts.new((0, 0, z))] for r, z in profile]
    for a, b in zip(rings, rings[1:]):
        for i in range(SEG):
            j = (i + 1) % SEG
            bm.faces.new([a[i], a[j], b[0]] if len(b) == 1 else [a[i], a[j], b[j], b[i]])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(mat)
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    return ob

def dome(name, radius, base, bulge, mat, steps=14):
    return lathe(name, [(radius * math.cos(a), base + bulge * math.sin(a)) for a in (math.pi / 2 * i / steps for i in range(steps))] + [(0, base + bulge)], mat)

def ribs(r0, z0, r1, z1, count):
    """Fût strié : de petites marches qui accrochent chacune un filet de lumière."""
    out = []
    for i in range(count):
        t, u = i / count, (i + 1) / count
        r, z, zn, rn = r0 + (r1 - r0) * t, z0 + (z1 - z0) * t, z0 + (z1 - z0) * u, r0 + (r1 - r0) * u
        out += [(r, z), (r - 0.004, zn + 0.004), (r - 0.008, zn)]
        if i == count - 1: out.append((rn, zn))
    return out

def lens(index, x, y):
    parts = [
        lathe("bague", [(0.86, -0.02), (0.86, 0.2), (0.853, 0.226), (0.838, 0.243), (0.818, 0.25), (0.765, 0.25), (0.752, 0.246), (0.745, 0.236), (0.745, 0.17)], ARGENT),
        lathe("masque", [(0.746, 0.19), (0.66, 0.19), (0.645, 0.18), (0.64, 0.15)], DARK),
        lathe("fut", ribs(0.64, 0.15, 0.50, -0.06, 6) + [(0.47, -0.065)] + ribs(0.47, -0.065, 0.33, -0.27, 5) + [(0.30, -0.275)] + ribs(0.30, -0.275, 0.17, -0.5, 5), BARREL),
        lathe("fond", [(0.2, -0.5), (0.0, -0.5)], DEEP),
        dome("avant", 0.505, -0.06, 0.17, FRONT), dome("milieu", 0.33, -0.27, 0.12, INNER), dome("arriere", 0.18, -0.47, 0.07, INNER),
        lathe("vitre", [(0.745, 0.205), (0.0, 0.205)], COVER),
    ]
    group = bpy.data.objects.new(f"Objectif{index}", None); bpy.context.collection.objects.link(group)
    for part in parts:
        part.name = f"{part.name}{index}"; part.parent = group
    group.location = (x, y, 0)

SPOTS = ((-2.17, 0.89), (-2.14, -0.99), (-0.32, -0.03))   # vus de dos, centre du plateau à l'origine
plate = slab("Plateau", 6.72, 4.2, 0.24, 1.15, ARGENT, (0, 0, -0.24), bevel=0.11, seg=24, bseg=8)
body = slab("Coque", 7.19, 15.0, 0.875, 1.5, ARGENT, (0, -5.23, -1.115), bevel=0.26, seg=24, bseg=8)
slab("Dos", 6.55, 9.9, 0.02, 1.0, DOS, (0, -7.54, -0.236), seg=24)
slab("Joint", 6.60, 9.95, 0.012, 1.02, DARK, (0, -7.54, -0.24), seg=24)
for index, (x, y) in enumerate(SPOTS, 1):
    lens(index, x, y)
    bpy.ops.mesh.primitive_cylinder_add(vertices=SEG, radius=0.8, depth=1.4, location=(x, y, 0))
    cutter = bpy.context.object
    for target in (plate, body):
        cut = target.modifiers.new("trou", "BOOLEAN"); cut.object = cutter; cut.solver = "EXACT"
        with bpy.context.temp_override(object=target, active_object=target):
            bpy.ops.object.modifier_apply(modifier=cut.name)
    bpy.data.objects.remove(cutter, do_unlink=True)
lathe("Flash", [(0.32, 0.0), (0.32, 0.012), (0.3, 0.02), (0.0, 0.02)], FLASH).location = (2.28, 0.97, 0)
lathe("Lidar", [(0.34, 0.0), (0.34, 0.012), (0.32, 0.02), (0.0, 0.02)], DEEP).location = (2.24, -1.06, 0)
lathe("Micro", [(0.05, 0.004), (0.0, 0.004)], DARK).location = (2.21, -0.03, 0)

for ob in bpy.data.objects:
    if ob.type != "MESH": continue
    bm = bmesh.new(); bm.from_mesh(ob.data)
    if ob.name.startswith(("Plateau", "Coque", "Dos", "Joint")): bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data); bm.free()
    for p in ob.data.polygons: p.use_smooth = True
    with bpy.context.temp_override(object=ob, active_object=ob, selected_objects=[ob], selected_editable_objects=[ob]):
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(32))
    ob.modifiers.new("normales", "WEIGHTED_NORMAL").keep_sharp = True
print({o.name: len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH"})

if "@SITE@"[0] == "/":
    bpy.ops.export_scene.gltf(filepath="@SITE@/public/3d/objectifs.glb", export_format="GLB", export_yup=True, export_apply=True, export_animations=False, export_cameras=False, export_lights=False)
    bpy.ops.wm.save_as_mainfile(filepath="@SITE@/blender/objectifs.blend")
