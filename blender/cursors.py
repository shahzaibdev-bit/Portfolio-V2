"""Renders the site's 3D mouse pointers. Run:
blender -b --factory-startup -P blender/cursors.py -- <output folder>
Prints each pointer's hot spot as a fraction of the picture."""
import bpy, math, sys, os
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

out = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.samples = 48; sc.cycles.use_denoising = True
sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = 176
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"; sc.view_settings.view_transform = "Standard"

def mat(name, rgb, rough=.22, coat=.8):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Coat Weight"].default_value = coat; return m
pearl, graphite, orange = mat("pearl", (.86, .87, .9)), mat("graphite", (.035, .036, .042)), mat("orange", (1, .16, .035))

world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True; world.node_tree.nodes["Background"].inputs[0].default_value = (.55, .6, .75, 1); world.node_tree.nodes["Background"].inputs[1].default_value = .55
def light(loc, size, power, rgb=(1, 1, 1)):
    d = bpy.data.lights.new("l", "AREA"); d.size = size; d.energy = power; d.color = rgb; o = bpy.data.objects.new("l", d); o.location = loc; o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); sc.collection.objects.link(o)
light((-3, 4, 6), 3, 420); light((5, -1, 4), 2, 130, (.7, .8, 1)); light((-2, -5, 3), 2, 110, (1, .8, .7))
cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = 3.3; co = bpy.data.objects.new("c", cam); co.location = (0, 0, 10); sc.collection.objects.link(co); sc.camera = co

def add(o, m): sc.collection.objects.link(o) if o.name not in sc.collection.objects else None; o.data.materials.clear(); o.data.materials.append(m); return o
def arrow(m):
    pts = [(-.78, 1.15), (-.78, -.86), (-.3, -.42), (.02, -1.14), (.4, -.97), (.09, -.27), (.72, -.24)]
    c = bpy.data.curves.new("arrow", "CURVE"); c.dimensions = "2D"; c.fill_mode = "BOTH"; s = c.splines.new("POLY"); s.points.add(len(pts) - 1)
    for p, (x, y) in zip(s.points, pts): p.co = (x, y, 0, 1)
    s.use_cyclic_u = True; c.extrude = .17; c.bevel_depth = .1; c.bevel_resolution = 6; c.offset = -.06
    return add(bpy.data.objects.new("arrow", c), m)
def hand(m, pointing):
    parts = []
    def cap(a, b, r):
        a, b = Vector(a), Vector(b); d = b - a
        for p in (a, b): bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=p, segments=32, ring_count=20); parts.append(bpy.context.object)
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, location=(a + b) / 2, vertices=32); o = bpy.context.object; o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); parts.append(o)
    cap((-.36, -.1, .05), (-.36, 1.12 if pointing else .34, .05), .2); cap((-.0, -.1, .12), (0, .38, .1), .205); cap((.35, -.12, .12), (.35, .3, .1), .2); cap((.68, -.2, .08), (.68, .16, .06), .18)
    cap((-.5, -.75, 0), (-.86, -.12, .08), .185); cap((-.3, -.3, 0), (.56, -.3, 0), .3); cap((-.24, -.66, 0), (.5, -.66, 0), .32)
    bpy.ops.object.select_all(action="DESELECT")
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); o = bpy.context.object
    r = o.modifiers.new("r", "REMESH"); r.mode = "VOXEL"; r.voxel_size = .03; r.use_smooth_shade = True; s = o.modifiers.new("s", "SMOOTH"); s.iterations = 5; s.factor = .5
    o.data.materials.clear(); o.data.materials.append(m)
    bpy.ops.mesh.primitive_torus_add(location=(.13, -1.06, 0), rotation=(math.pi / 2, 0, 0), major_radius=.4, minor_radius=.13, major_segments=48); k = bpy.context.object; k.scale = (1.12, .8, 1); k.data.materials.append(orange)
    for p in k.data.polygons: p.use_smooth = True
    k.parent = o; return o

shots = [("arrow", lambda m: arrow(m), (-.78, 1.15, .1)), ("hand", lambda m: hand(m, True), (-.36, 1.3, .05)), ("grab", lambda m: hand(m, False), (0, 0, .1))]
for tone, m in (("light", pearl), ("dark", graphite)):
    for name, make, tip in shots:
        o = make(m); o.rotation_euler = (math.radians(-24), math.radians(26), math.radians(4 if name == "arrow" else 12)); bpy.context.view_layer.update()
        p = world_to_camera_view(sc, co, o.matrix_world @ Vector(tip)); print("HOT", name, tone, round(p.x, 3), round(1 - p.y, 3))
        sc.render.filepath = os.path.join(out, f"{name}-{tone}.png"); bpy.ops.render.render(write_still=True)
        for q in [o, *o.children]: bpy.data.objects.remove(q, do_unlink=True)
