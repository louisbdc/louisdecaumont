"""Images des pages du site (Cycles). Lancer après mac.py ; refermer ensuite avec rendu.py pour retrouver le studio animé."""
import bpy, math
from mathutils import Vector
OUT, ONLY, WIDTH, SAMPLES = "@OUT@", "@ONLY@", 2400, 96
S = bpy.context.scene
for o in [o for o in bpy.data.objects if o.type in {"LIGHT", "CAMERA", "EMPTY"} or o.name.startswith("Sol")]:
    bpy.data.objects.remove(o, do_unlink=True)
def look(ob, t):
    ob.rotation_euler = (Vector(t) - ob.location).to_track_quat("-Z", "Y").to_euler()
def area(loc, target, size, power, color=(1, 1, 1)):
    d = bpy.data.lights.new("l", "AREA"); d.shape = "RECTANGLE"; d.size, d.size_y = size; d.energy = power; d.color = color
    o = bpy.data.objects.new("l", d); o.location = loc; bpy.context.collection.objects.link(o); look(o, target)

bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -0.02)); floor = bpy.context.object; floor.name = "Sol"
m = bpy.data.materials.get("Sol") or bpy.data.materials.new("Sol"); m.use_nodes = True
b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (0.005, 0.005, 0.005, 1); b.inputs["Roughness"].default_value = 0.28
floor.data.materials.append(m)
S.world = S.world or bpy.data.worlds.new("w"); S.world.use_nodes = True
S.world.node_tree.nodes["Background"].inputs[0].default_value = (0.0005, 0.0005, 0.0005, 1)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); bpy.context.collection.objects.link(cam); S.camera = cam
S.render.engine = "CYCLES"; S.cycles.device = "GPU"; S.cycles.samples = SAMPLES; S.cycles.use_denoising = True
S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"
S.render.resolution_x, S.render.resolution_y = WIDTH, WIDTH * 9 // 16
S.render.image_settings.file_format = "PNG"

glow = bpy.data.objects["Ecran"].data.materials[0].node_tree.nodes["Principled BSDF"]
before = (tuple(glow.inputs["Emission Color"].default_value), glow.inputs["Emission Strength"].default_value)
glow.inputs["Emission Color"].default_value = (0.93, 0.96, 1, 1)

WARM, COOL = (1, 0.97, 0.93), (0.9, 0.95, 1)
# nom : image de l'animation, caméra, cible, focale, (ouverture, mise au point), force de l'écran, lumières
SHOTS = {
    "contact": (17, (0.5, -5.6, 0.5), (-0.75, 0, 0.62), 50, None, 2.2, [((2.5, 3.5, 2.6), (0, 0, 0.3), (0.4, 4), 90, WARM)]),
    "blog": (90, (-1.5, -2.0, 0.85), (-0.45, 0.35, 0.2), 48, (2.2, (-0.3, 0.25, 0.12)), 0.6, [((3.4, 1.6, 0.9), (0.4, 0.2, 0.1), (0.3, 3), 45, WARM)]),
    "methode": (50, (6.2, -0.9, 0.62), (0, -0.55, 0.66), 50, None, 1.6, [((1.5, 4.5, 2.6), (0, 0.8, 0.4), (0.4, 4), 160, WARM), ((3.5, 3.5, 0.6), (1, 0.8, 0.1), (0.3, 2), 40, COOL)]),
    "projets": (90, (-1.9, -6.8, 1.7), (-0.85, 0.1, 0.78), 46, None, 0.85, [((-4.5, 1.5, 3), (0, 0, 0.4), (0.4, 4), 170, WARM), ((4.5, 2.5, 2), (0.5, 0, 0.4), (0.3, 4), 110, COOL)]),
    "freelance": (90, (4.2, -2.3, 0.62), (0.95, 0.4, 0.26), 55, (3.5, (1.56, 0.5, 0.08)), 0.8, [((4.5, 2.6, 1.6), (1.5, 0.5, 0.1), (0.3, 3), 110, WARM), ((2, -3.5, 2.5), (1, 0, 0), (2, 0.3), 35, COOL)]),
}
frame, loc, target, lens, blur, power, lights = SHOTS[ONLY]
for light in lights:
    area(*light)
S.frame_set(frame)
glow.inputs["Emission Strength"].default_value = power
cam.location = loc; cam.data.lens = lens; look(cam, target)
if blur:
    cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = blur[0] / 10
    cam.data.dof.focus_distance = (Vector(blur[1]) - cam.location).length
S.render.filepath = f"{OUT}/{ONLY}.png"
bpy.ops.render.render(write_still=True)
glow.inputs["Emission Color"].default_value, glow.inputs["Emission Strength"].default_value = before
S.frame_set(1)
print("ok", ONLY)
