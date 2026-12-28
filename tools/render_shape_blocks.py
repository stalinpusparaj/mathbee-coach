"""
Render the shapes chapter's icon: a wooden cube, a cylinder, a cone and a ball (developer-time only).

  /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/render_shape_blocks.py -- <out.png>
"""
import math
import sys
import bpy

OUT = sys.argv[sys.argv.index('--') + 1]


def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c) + (1,)


def material(name, colour, rough=0.45, coat=0.35, glow=0.08):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(colour)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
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


def finish(mat, bevel=0.07):
    o = bpy.context.object
    o.data.materials.append(mat)
    b = o.modifiers.new('b', 'BEVEL')
    b.width, b.segments, b.limit_method = bevel, 5, 'ANGLE'
    bpy.ops.object.shade_auto_smooth(angle=math.radians(40))


bpy.ops.mesh.primitive_cube_add(size=1.5, location=(-0.72, 0.1, 0.75), rotation=(0, 0, math.radians(24)))
finish(material('honey', '#f4b62c'))
bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=0.62, depth=1.75, location=(0.86, 0.35, 0.875))
finish(material('sky', '#6fb9e2'))
bpy.ops.mesh.primitive_cone_add(vertices=128, radius1=0.68, radius2=0.03, depth=1.35, location=(-0.72, 0.1, 2.175))
finish(material('coral', '#e8674c'), 0.05)
bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=0.52, location=(0.34, -1.02, 0.52))
bpy.context.object.data.materials.append(material('leaf', '#7fbf5f'))
bpy.ops.object.shade_smooth()

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
cam.data.type = 'ORTHO'
cam.data.ortho_scale = 3.75
cam.location = (0, -8, 4.5)
cam.rotation_euler = (math.radians(66), 0, 0)
s.collection.objects.link(cam)
s.camera = cam
s.render.filepath = OUT
bpy.ops.render.render(write_still=True)
