"""
Render the honey kit of the Advance tier with Blender (developer-time only).

  /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/render_honey_kit.py -- <out-dir>

Every unit is built from data, so its cells can be trusted: a drop is 1 cell, a strip 10, a frame
10 x 10 and a hive box holds 10 frames. Tone "a" is the first harvest, "b" the lighter second one.
"""
import math
import sys
import bpy

OUT = sys.argv[sys.argv.index('--') + 1]
R = 0.5                       # outer radius of a cell
W = math.sqrt(3) * R          # width of a pointy-top cell


def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c) + (1,)


def material(name, colour, rough=0.5, coat=0.0, glow=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(colour)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Emission Color'].default_value = srgb(colour)
    b.inputs['Emission Strength'].default_value = glow
    return m


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = 48
    s.cycles.use_denoising = True
    s.render.film_transparent = True
    s.view_settings.view_transform = 'Standard'
    s.world = bpy.data.worlds.new('w')
    s.world.use_nodes = True
    bg = s.world.node_tree.nodes['Background']
    bg.inputs[0].default_value = srgb('#fff4dc')
    bg.inputs[1].default_value = 0.75
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
    sun.data.energy = 2.6
    sun.data.angle = 0.5
    sun.rotation_euler = (math.radians(38), math.radians(-28), 0)
    s.collection.objects.link(sun)
    return s


def tone(t):
    return {
        'honey': material('honey', '#f5a31a' if t == 'a' else '#ffd668', 0.16, 1.0, 0.12),
        'wax': material('wax', '#c97a12' if t == 'a' else '#dca23a', 0.55),
        'bar': material('bar', '#f3cf86' if t == 'a' else '#f7e2ad', 0.6),
        'wood': material('wood', '#b9773a', 0.65),
        'dark': material('dark', '#7d4b22', 0.7),
    }


def hexagon(x, y, z, r, depth, mat, bevel=0.05):
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=r, depth=depth, location=(x, y, z))
    o = bpy.context.object
    o.data.materials.append(mat)
    b = o.modifiers.new('b', 'BEVEL')
    b.width = bevel
    b.segments = 3
    return o


def cell(x, y, m, z=0.0, scale=1.0):
    """one wax cell with a pillow of honey in it"""
    hexagon(x, y, z, R * 0.985 * scale, 0.30, m['wax'], 0.03)
    hexagon(x, y, z + 0.12, R * 0.80 * scale, 0.26, m['honey'], 0.12)


def box(x, y, z, sx, sy, sz, mat, bevel=0.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z))
    o = bpy.context.object
    o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(mat)
    b = o.modifiers.new('b', 'BEVEL')
    b.width = bevel
    b.segments = 3
    return o


def shoot(scene, name, width, height, px, tilt=16, centre=(0, 0), turn=0):
    """orthographic camera looking down at the unit, leaning a little so it has depth"""
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = max(width, height)
    a, b = math.radians(tilt), math.radians(turn)
    d = 30
    cam.location = (centre[0] + d * math.sin(a) * math.sin(b), centre[1] - d * math.sin(a) * math.cos(b), d * math.cos(a))
    cam.rotation_euler = (a, 0, b)
    scene.collection.objects.link(cam)
    scene.camera = cam
    scene.render.resolution_x = px
    scene.render.resolution_y = round(px * height / width)
    scene.render.filepath = f'{OUT}/{name}.png'
    bpy.ops.render.render(write_still=True)


def drop(t):
    s = reset()
    cell(0, 0, tone(t))
    shoot(s, f'honey_drop_{t}', 1.08, 1.12, 160)


def strip(t):
    s = reset()
    m = tone(t)
    n = 10
    box(0, 0, -0.16, n * W + 0.34, 2 * R + 0.24, 0.2, m['bar'], 0.09)
    for i in range(n):
        cell((i - (n - 1) / 2) * W, 0, m)
    assert sum(o.data.materials[0] is m['honey'] for o in bpy.data.objects if o.type == 'MESH') == 10
    shoot(s, f'honey_strip_{t}', n * W + 0.5, 1.5, 640)


def frame_at(m, z=0.0):
    n = 10
    pw, ph = n * W + W / 2, (n - 1) * 1.5 * R + 2 * R
    box(0, 0, z - 0.2, pw + 0.3, ph + 0.3, 0.14, m['bar'], 0.03)
    for r in range(n):
        for c in range(n):
            cell((c - (n - 1) / 2) * W + (W / 4 if r % 2 else -W / 4), (r - (n - 1) / 2) * 1.5 * R, m, z)
    t = 0.62
    for sy in (-1, 1):
        box(0, sy * (ph / 2 + t / 2), z, pw + 2 * t, t, 0.6, m['wood'], 0.1)
    for sx in (-1, 1):
        box(sx * (pw / 2 + t / 2), 0, z, t, ph, 0.56, m['wood'], 0.1)
    return pw + 2 * t, ph + 2 * t


def frame(t):
    s = reset()
    m = tone(t)
    w, h = frame_at(m)
    assert sum(o.data.materials[0] is m['honey'] for o in bpy.data.objects if o.type == 'MESH') == 100
    shoot(s, f'honey_frame_{t}', w + 0.4, h + 0.7, 360, 12)


def hive_box(t):
    """an open hive box: ten frames stand in it, their honey showing along the top"""
    s = reset()
    m = tone(t)
    n, gap = 10, 0.86
    depth = n * gap + 0.5
    wide = 9.0
    high = 5.4
    for i in range(n):
        y = (i - (n - 1) / 2) * gap
        box(0, y, 0.1, wide - 0.5, 0.42, high - 0.2, m['honey'], 0.12)
        box(0, y, high / 2 + 0.12, wide - 0.2, 0.52, 0.34, m['bar'], 0.08)
    k = 0.55
    for sy in (-1, 1):
        box(0, sy * (depth / 2 + k / 2), 0, wide + 2 * k, k, high, m['wood'], 0.12)
        box(0, sy * (depth / 2 + k + 0.02), 0.6, 2.4, 0.16, 0.5, m['dark'], 0.08)
    for sx in (-1, 1):
        box(sx * (wide / 2 + k / 2), 0, 0, k, depth, high, m['wood'], 0.12)
    shoot(s, f'honey_box_{t}', 14.2, 13.8, 420, 44, (0, -0.1), 16)


for t in ('a', 'b'):
    drop(t)
    strip(t)
    frame(t)
    hive_box(t)
print('HONEY KIT DONE')
