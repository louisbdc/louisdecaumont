"""Studio et rendus de contrôle du Mac (Cycles). Lancer après mac.py."""
import bpy, math
from mathutils import Vector
OUT = "@OUT@"
S = bpy.context.scene
for o in [o for o in bpy.data.objects if o.type in {"LIGHT", "CAMERA", "EMPTY"} or o.name.startswith("Sol")]:
    bpy.data.objects.remove(o, do_unlink=True)
def look(ob, t):
    ob.rotation_euler = (Vector(t) - ob.location).to_track_quat("-Z", "Y").to_euler()
def area(loc, target, size, power, color=(1, 1, 1)):
    d = bpy.data.lights.new("l", "AREA"); d.shape = "RECTANGLE"; d.size, d.size_y = size; d.energy = power; d.color = color
    o = bpy.data.objects.new("l", d); o.location = loc; bpy.context.collection.objects.link(o); look(o, target)
# Noir autour ; deux bandes tournent autour du Mac, un contre-jour fixe dessine l'arête.
ring = bpy.data.objects.new("Manege", None); bpy.context.collection.objects.link(ring)
for angle, power, height, color in ((0, 260, 2.6, (1, 0.96, 0.9)), (165, 130, 1.5, (0.72, 1, 0.86))):
    a = math.radians(angle)
    area((5 * math.sin(a), 5 * math.cos(a), height), (0, 0, 0.3), (0.35, 4.5), power, color)
    bpy.context.collection.objects[-1].parent = ring
area((0, 0.6, 5.5), (0, 0.2, 0), (2.2, 0.25), 55)
ring.rotation_mode = "XYZ"
for frame, turn in ((1, 0), (241, 360)):
    ring.rotation_euler.z = math.radians(turn); ring.keyframe_insert("rotation_euler", index=2, frame=frame)
for layer in ring.animation_data.action.layers:
    for strip in layer.strips:
        for bag in strip.channelbags:
            for curve in bag.fcurves:
                for k in curve.keyframe_points: k.interpolation = "LINEAR"
S.frame_end = 240
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -0.02)); g = bpy.context.object; g.name = "Sol"
m = bpy.data.materials.get("Sol") or bpy.data.materials.new("Sol"); m.use_nodes = True
b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (0.006, 0.009, 0.008, 1); b.inputs["Roughness"].default_value = 0.32
g.data.materials.append(m)
S.world = S.world or bpy.data.worlds.new("w"); S.world.use_nodes = True
S.world.node_tree.nodes["Background"].inputs[0].default_value = (0.0006, 0.001, 0.0008, 1)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); bpy.context.collection.objects.link(cam); S.camera = cam
S.render.engine = "CYCLES"; S.cycles.samples = 32; S.cycles.use_denoising = True
S.view_settings.view_transform = "AgX"
S.render.resolution_x, S.render.resolution_y = 1280, 800
S.render.image_settings.file_format = "PNG"
for name, frame, loc, target, lens in (
    ("ouvert", 90, (2.6, -5.6, 2.9), (0, 0.25, 0.75), 42),
    ("clavier", 90, (0.5, -2.0, 1.9), (0.05, 0.1, 0.1), 40),
    ("ferme", 1, (2.6, 4.8, 2.6), (0, 0, 0.05), 45),
    ("mi-course", 34, (4.8, -3.4, 1.5), (0, 0.3, 0.6), 42),
    ("charniere", 90, (2.6, 2.5, 0.75), (1.2, 1.05, 0.12), 60),
    ("dos", 90, (-2.2, 5.6, 2.2), (0, 0.6, 0.85), 45)):
    S.frame_set(frame)
    cam.location = loc; cam.data.lens = lens; look(cam, target)
    S.render.filepath = f"{OUT}/{name}.png"
    bpy.ops.render.render(write_still=True)
S.frame_set(1)
print("ok")
