"""
Render the money chapter's icon: an open cloth purse with plain coins and a daisy (developer-time only).

  /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/render_coin_purse.py -- <out.png>

The coins are blank on purpose: play money in this app never copies real currency.
"""
import math
import random
import sys
import bpy

OUT = sys.argv[sys.argv.index('--') + 1]
random.seed(4)


def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c) + (1,)


def material(name, colour, rough=0.5, coat=0.0, metal=0.0, glow=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(colour)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Metallic'].default_value = metal
    b.inputs['Emission Color'].default_value = srgb(colour)
    b.inputs['Emission Strength'].default_value = glow
    return m


bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
s.render.engine = 'CYCLES'
s.cycles.samples = 64
s.cycles.use_denoising = True
s.render.film_transparent = True
s.render.resolution_x = s.render.resolution_y = 720
s.view_settings.view_transform = 'Standard'
s.world = bpy.data.worlds.new('w')
s.world.use_nodes = True
s.world.node_tree.nodes['Background'].inputs[0].default_value = srgb('#fff4dc')
s.world.node_tree.nodes['Background'].inputs[1].default_value = 0.7
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
sun.data.energy = 2.8
sun.data.angle = 0.5
sun.rotation_euler = (math.radians(40), math.radians(-28), 0)
s.collection.objects.link(sun)

cloth = material('cloth', '#e0604a', 0.8, glow=0.05)
inside = material('inside', '#8e3426', 0.9)
gold = material('gold', '#f2b02c', 0.25, 0.8, 0.25, 0.10)
coin = material('coin', '#ffcf4d', 0.28, 0.8, 0.2, 0.14)
petal = material('petal', '#ffe27a', 0.6, glow=0.12)
heart = material('heart', '#d98a1c', 0.7)
stem = material('stem', '#5a9e43', 0.7)


def add(o, mat, smooth=True):
    o.data.materials.append(mat)
    if smooth:
        bpy.ops.object.shade_smooth()
    return o


# ---------- cloth bag: a turned profile with soft pleats that fade towards the bottom ----------
RINGS, SEG = 40, 144
profile = [(0.02, -1.0), (0.62, -0.98), (1.08, -0.78), (1.34, -0.38), (1.36, 0.05), (1.18, 0.45), (0.98, 0.72), (0.96, 0.84)]


def at(t):
    f = t * (len(profile) - 1)
    i = min(int(f), len(profile) - 2)
    u = f - i
    p = [profile[max(0, min(len(profile) - 1, i + k))] for k in (-1, 0, 1, 2)]
    return tuple(0.5 * (2 * p[1][a] + (p[2][a] - p[0][a]) * u + (2 * p[0][a] - 5 * p[1][a] + 4 * p[2][a] - p[3][a]) * u * u
                        + (3 * p[1][a] - p[0][a] - 3 * p[2][a] + p[3][a]) * u ** 3) for a in (0, 1))


verts, faces = [], []
for r in range(RINGS):
    t = r / (RINGS - 1)
    rad, z = at(t)
    fold = 0.055 * max(0, t - 0.25) / 0.75
    for k in range(SEG):
        a = 2 * math.pi * k / SEG
        q = max(rad, 0.02) * (1 + fold * math.sin(a * 16 + 0.6 * math.sin(a * 3)))
        verts.append((q * math.cos(a), 0.82 * q * math.sin(a), z))
for r in range(RINGS - 1):
    for k in range(SEG):
        faces.append((r * SEG + k, r * SEG + (k + 1) % SEG, (r + 1) * SEG + (k + 1) % SEG, (r + 1) * SEG + k))
mesh = bpy.data.meshes.new('bag')
mesh.from_pydata(verts, [], faces)
bag = bpy.data.objects.new('bag', mesh)
s.collection.objects.link(bag)
bpy.context.view_layer.objects.active = bag
bag.select_set(True)
mesh.materials.append(cloth)
mesh.polygons.foreach_set('use_smooth', [True] * len(mesh.polygons))
bag.modifiers.new('t', 'SOLIDIFY').thickness = 0.05

bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.93, depth=0.02, location=(0, 0, 0.62))
bpy.context.object.scale = (1, 0.82, 1)
add(bpy.context.object, inside)

# ---------- golden rim with its clasp ----------
bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.075, major_segments=96, minor_segments=20, location=(0, 0, 0.86))
bpy.context.object.scale = (1, 0.82, 1)
add(bpy.context.object, gold)
for x in (-0.13, 0.13):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.13, location=(x, -0.88, 0.86 + (0.05 if x > 0 else -0.05)))
    add(bpy.context.object, gold)


# ---------- plain coins ----------
def money(x, y, z, rx, ry, r=0.36):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=r, depth=0.09, location=(x, y, z), rotation=(rx, ry, 0))
    c = bpy.context.object
    b = c.modifiers.new('b', 'BEVEL')
    b.width, b.segments = 0.025, 3
    add(c, coin)
    bpy.ops.mesh.primitive_torus_add(major_radius=r * 0.8, minor_radius=0.02, major_segments=64, minor_segments=10, location=(x, y, z), rotation=(rx, ry, 0))
    ring = bpy.context.object
    ring.scale = (1, 1, 2.9)
    add(ring, gold)


for spec in [(-0.45, 0.25, 0.92, 0.5, -0.4), (0.4, 0.3, 0.92, 0.6, 0.35), (0.0, 0.38, 1.05, 0.95, 0.05), (-0.5, -0.15, 0.95, 0.85, -0.45),
             (0.52, -0.1, 0.95, 0.8, 0.5), (0.03, -0.05, 1.12, 1.05, -0.1), (-0.22, -0.38, 0.95, 1.1, -0.2), (0.3, -0.42, 0.93, 1.15, 0.25)]:
    money(*spec)
money(-1.28, -1.0, -0.93, 0.05, 0.0)
money(-1.16, -1.08, -0.83, 0.1, 0.08)

# ---------- one daisy ----------
fx, fy, fz = 1.22, -0.95, -0.1
turn = (math.radians(68), math.radians(8), 0)
from mathutils import Euler, Vector
e = Euler(turn)
for k in range(12):
    a = 2 * math.pi * k / 12
    off = Vector((0.33 * math.cos(a), 0.33 * math.sin(a), 0.0))
    off.rotate(e)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=Vector((fx, fy, fz)) + off)
    p = bpy.context.object
    p.scale = (0.22, 0.10, 0.04)
    m = Euler((0, 0, a)).to_matrix()
    p.rotation_euler = (e.to_matrix() @ m).to_euler()
    add(p, petal)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.17, location=(fx, fy - 0.03, fz + 0.02))
bpy.context.object.scale = (1, 0.65, 1)
add(bpy.context.object, heart)
curve = bpy.data.curves.new('stem', 'CURVE')
curve.dimensions = '3D'
curve.bevel_depth = 0.04
sp = curve.splines.new('BEZIER')
sp.bezier_points.add(1)
for bp, co in zip(sp.bezier_points, [(fx, fy + 0.06, fz), (fx - 0.12, fy + 0.02, -0.98)]):
    bp.co = co
    bp.handle_left_type = bp.handle_right_type = 'AUTO'
curve.materials.append(stem)
s.collection.objects.link(bpy.data.objects.new('stem', curve))
for side in (-1, 1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(fx - 0.06 + side * 0.17, fy + 0.02, -0.66), rotation=(0, side * -0.6, 0))
    bpy.context.object.scale = (0.19, 0.03, 0.08)
    add(bpy.context.object, stem)

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
cam.data.type = 'ORTHO'
cam.data.ortho_scale = 3.7
cam.location = (0, -8, 4.6)
cam.rotation_euler = (math.radians(61), 0, 0)
s.collection.objects.link(cam)
s.camera = cam
s.render.filepath = OUT
bpy.ops.render.render(write_still=True)
