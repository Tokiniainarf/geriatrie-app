"""Deux vues de la même scène que le jeu.

node neurogarde/art/pose-heel.mjs /tmp/exemple
blender -b --factory-startup --threads 2 --python-exit-code 1 \
  --python neurogarde/art/render-heel.py -- /tmp/exemple
"""
from pathlib import Path
import json
import sys
import bpy
import bmesh
from mathutils import Vector

folder = Path(sys.argv[sys.argv.index('--')+1])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 42
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 3
scene.render.resolution_x = 864
scene.render.resolution_y = 600
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.quality = 94
scene.render.image_settings.color_mode = 'RGBA'
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.world = bpy.data.worlds.new('Clarté ambiante')
scene.world.use_nodes = True
bg = scene.world.node_tree.nodes.get('Background')
bg.inputs['Color'].default_value = (.78, .87, 1., 1.)
bg.inputs['Strength'].default_value = .7


def place(name, data, pos, target):
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = pos
    obj.rotation_euler = (Vector(target)-Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    return obj


def light(name, pos, energy, size, color):
    data = bpy.data.lights.new(name, 'AREA')
    data.energy = energy
    data.shape = 'DISK'
    data.size = size
    data.color = color
    place(name, data, pos, (0, 0, 0))


light('Fenêtre', (-2.4, -2.6, 3.6), 220, 4., (1., .91, .8))
light('Reflet', (2., .9, 2.85), 178, 2.5, (.83, .91, 1.))
light('Remplissage', (3., -2., 1.4), 54, 2., (1., .86, .77))
scene.camera = place('Lecture', bpy.data.cameras.new('Lecture'), (-.18, -8, .83), (-.18, 0, .165))
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = 3.48

mat = bpy.data.materials.new('Teintes du jeu')
mat.use_nodes = True
nodes = mat.node_tree.nodes
paint = nodes.new('ShaderNodeVertexColor')
paint.layer_name = 'Tonalite'
shader = nodes.get('Principled BSDF')
shader.inputs['Roughness'].default_value = .73
mat.node_tree.links.new(paint.outputs[0], shader.inputs['Base Color'])


def triples(seq):
    return zip(seq[::3], seq[1::3], seq[2::3])


def element(data):
    mesh = bpy.data.meshes.new('Détail')
    mesh.from_pydata([(x, -z, y) for x, y, z in triples(data['points'])], [], list(triples(data['index'])))
    mesh.materials.append(mat)
    layer = mesh.color_attributes.new('Tonalite', 'FLOAT_COLOR', 'POINT')
    values = data['colors']
    for i, p in enumerate(layer.data):
        c = 3*i if len(values) > 3 else 0
        p.color = (*values[c:c+3], 1)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=.00003)
    bm.to_mesh(mesh)
    bm.free()
    for poly in mesh.polygons:
        poly.use_smooth = True
    obj = bpy.data.objects.new('Installation', mesh)
    scene.collection.objects.link(obj)
    return obj


for state in [0, 1]:
    parts = [element(mesh) for mesh in json.loads((folder/f'pose-{state}.json').read_text())]
    scene.render.filepath = str(folder/f'evc-pub-talon-{state}.webp')
    bpy.ops.render.render(write_still=True)
    for obj in parts:
        bpy.data.objects.remove(obj, do_unlink=True)
