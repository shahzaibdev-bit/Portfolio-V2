"""Builds the keycaps and case used by the site. Run:
blender -b --factory-startup -P blender/keyboard.py -- public/models/keyboard.glb
1 unit = 1 key (19.05 mm). Top faces carry a 0..1 UV for the legend, sides use UV (-1,-1)."""
import bpy, math, sys

out = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)

def rrect(w, d, r, seg=7):
    r = min(r, w / 2 - 1e-4, d / 2 - 1e-4)
    pts = []
    for cx, cy, a0 in ((w/2-r, d/2-r, 0), (-w/2+r, d/2-r, 90), (-w/2+r, -d/2+r, 180), (w/2-r, -d/2+r, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def loft(name, loops, cap_from=None, uvbox=None, mat=None):
    """loops: list of (points2d, z or z-function, y-offset). Final loop collapses to a centre point."""
    n = len(loops[0][0]); verts = []; faces = []; top = set()
    for pts, z, oy in loops:
        verts += [(x, y + oy, z(x, y) if callable(z) else z) for x, y in pts]
    for l in range(len(loops) - 1):
        for i in range(n):
            j = (i + 1) % n
            if cap_from is not None and l >= cap_from: top.add(len(faces))
            faces.append((l*n+i, l*n+j, (l+1)*n+j, (l+1)*n+i))
    if cap_from is not None: top.add(len(faces))
    faces.append(tuple((len(loops)-1)*n + i for i in range(n)))
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.validate()
    uv = me.uv_layers.new(name="UVMap")
    for p in me.polygons:
        p.use_smooth = True
        for li in p.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co
            if uvbox and p.index in top:
                w, d, oy = uvbox
                uv.data[li].uv = (v.x / w + .5, (v.y - oy) / d + .5)
            else:
                uv.data[li].uv = (-1, -1)
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    if mat: me.materials.append(mat)
    return ob

def keycap(u):
    gap = .055; w, d = u - gap, 1 - gap
    H, inx, iny, oy = .46, .135, .125, .035
    tw, td = w - 2*inx, d - 2*iny
    convex = u > 3                         # the space bar is convex, the rest are dished
    def topz(x, y, k=1.0):
        nx = x / (tw/2)
        if convex: return H - .035 * (y / (td/2))**2
        r2 = min(1, (min(abs(x), tw/2) - max(0, tw/2 - td/2))**2 / (td/2)**2 if abs(x) > tw/2 - td/2 else 0)
        return H - .052 + .052 * min(1.15, r2 * .75 + (y/(td/2))**2 * .55)
    L = [(rrect(w-.03, d-.03, .09), 0, 0), (rrect(w, d, .1), .018, 0)]
    for t in (.25, .5, .75, .92):
        e = t ** 1.15
        L.append((rrect(w-2*inx*e, d-2*iny*e, .1+.05*t), H*t*.97, oy*t))
    for k, z in ((.985, -.012), (.955, -.002)):
        L.append((rrect(tw*k+.0, td*k, .15), (lambda dz: lambda x, y: topz(x, y) + dz)(z), oy))
    cap = len(L) - 1
    for k in (.86, .72, .56, .4, .24, .1):
        L.append((rrect(max(tw - td*(1-k), .02), td*k, .15*k), topz, oy))
    return loft("cap_%s" % str(u).replace(".", "_"), L, cap_from=cap, uvbox=(tw, td, oy))

for u in (1, 1.25, 1.5, 1.75, 2, 2.25, 2.75, 6.25):
    keycap(u)

def case(name, W, D):
    m = .34
    ow, od = W + 2*m, D + 2*m
    L = [(rrect(ow-.5, od-.5, .3, 10), -.62, 0), (rrect(ow-.12, od-.12, .42, 10), -.56, 0), (rrect(ow, od, .46, 10), -.42, 0),
         (rrect(ow, od, .46, 10), .12, 0), (rrect(ow-.05, od-.05, .44, 10), .165, 0), (rrect(ow-.12, od-.12, .41, 10), .18, 0),
         (rrect(W+.16, D+.16, .2, 10), .18, 0), (rrect(W+.1, D+.1, .17, 10), .15, 0), (rrect(W+.08, D+.08, .16, 10), -.12, 0)]
    return loft(name, L)

case("case_60", 15, 5)
case("case_75", 16, 6)
case("case_skills", 6, 4)
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_yup=True, export_materials="NONE", export_apply=True)
print("EXPORTED", [(o.name, len(o.data.vertices)) for o in bpy.data.objects])
