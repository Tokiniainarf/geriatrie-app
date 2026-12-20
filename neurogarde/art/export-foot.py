"""Rebuild just the leg used in the examination and care scenes.

blender --background --factory-startup --threads 2 --python-exit-code 1 \
  --python neurogarde/art/export-foot.py -- /path/to/base.obj
Source: MakeHuman community, hm08, mesh released under CC0 (see OBJ header)
https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/3dobjs/base.obj
https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/LICENSE.md#c-the-license-for-the-bundled-assets
Only the left foot and calf are retained. The rest of the model, materials
and textures are neither imported into the scene nor included in this game.
"""
import base64
import hashlib
import math
from pathlib import Path
import struct
import sys

import bpy
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def source_mesh(obj):
    if hashlib.sha256(obj.read_bytes()).hexdigest() != '8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c':
        raise ValueError('Expected the verified CC0 hm08 mesh (see module docstring)')
    indices, vertices, faces = {}, [], []
    group, vertex_id = '', 0
    for line in obj.read_text(encoding='utf-8').splitlines():
        p = line.split()
        if not p:
            continue
        if p[0] == 'v':
            vertex_id += 1
            x, y, z = [float(v) for v in p[1:]]
            if x > 0 and y < -3.48:
                # The ankle is the origin. Correct the abduction of the leg in
                # the source A-pose above the ankle, preserving plantar contact.
                h = y + 7.4479
                r = min(1., max(0., h/.7))
                indices[vertex_id] = len(vertices)
                x = x-2.1962+.164*h*r
                z = z+.0091+.053*h*r
                # A non-weight-bearing medial arch and relaxed forefoot.
                plantar = max(0., min(1., -h/.51))
                arch = math.exp(-((z-.47)/.358)**2) * plantar
                medial = min(1., max(0., (.21-x)/.54))
                h += .108*arch*medial
                x += .097*arch*medial
                # Close the wide A-pose spacing of the toe bases, retaining
                # individual joints and a slightly longer first toe.
                ball = math.exp(-((z-1.11)/.34)**2)*plantar
                x += .042*math.tanh(6*x)*ball
                z += .069*math.exp(-((z-1.35)/.218)**2)*plantar
                z -= .065*min(1., max(0., (z-1.39)/.47))*min(1., max(0., (x+.17)/.09))
                vertices.append((x, h, z))
        if p[0] == 'g':
            group = p[1]
        if p[0] == 'f' and group == 'body':
            face = [int(i.split('/')[0]) for i in p[1:]]
            if all(i in indices for i in face):
                faces.append([indices[i] for i in face])
    mesh = bpy.data.meshes.new('Pied et mollet')
    used = sorted({i for f in faces for i in f})
    to_idx = {v: i for i, v in enumerate(used)}
    mesh.from_pydata([vertices[i] for i in used], [], [[to_idx[j] for j in f] for f in faces])
    mesh.update()
    assert not mesh.validate()
    return mesh


def sculpt(mesh,ratio=.352):
    obj = bpy.data.objects.new('Pied gauche', mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    sub = obj.modifiers.new('Smooth surface', 'SUBSURF')
    sub.levels = 1
    sub.subdivision_type = 'CATMULL_CLARK'
    dec = obj.modifiers.new('Mobile mesh', 'DECIMATE')
    dec.ratio = ratio
    dec.use_collapse_triangulate = True
    dg = bpy.context.evaluated_depsgraph_get()
    high = obj.evaluated_get(dg)
    bm = bmesh.new()
    bm.from_mesh(high.data)
    bmesh.ops.triangulate(bm, faces=list(bm.faces))
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.verts.index_update()
    bm.normal_update()
    assert len(bm.verts) < 2250
    return bm


def ambient(mesh):
    # Local occlusion in the digital folds. No shadow or lesion is baked in.
    bvh = BVHTree.FromBMesh(mesh)
    up = Vector((0, 0, 1))
    rays = []
    for i in range(48):
        t = 2.39996323 * i
        r = math.sqrt((i+.5)/48)
        rays.append(Vector((r*math.cos(t), r*math.sin(t), math.sqrt(1-r*r))))
    for v in mesh.verts:
        q = up.rotation_difference(v.normal)
        start = v.co + .002*v.normal
        dark = 0.
        for ray in rays:
            dist = bvh.ray_cast(start, q @ ray, .18)[3]
            if dist is not None:
                dark += 1-dist/.18
        yield round(255 * (1.-.6*dark/len(rays)))


def export(mesh):
    # 0.1 mm resolution, then one byte for contact shading. Short shank for
    # characters and sole inspections, complete shank when teaching offloading.
    verts, indices = bytearray(), bytearray()
    for v, shade in zip(mesh.verts, ambient(mesh)):
        verts.extend(struct.pack('<hhhB', *(round(1000*x) for x in v.co), shade))
    for f in mesh.faces:
        indices.extend(struct.pack('<HHH', *(v.index for v in f.verts)))
    encoded = base64.b64encode(verts + indices).decode('ascii')
    out = Path(__file__).resolve().parents[1] / 'src/foot-mesh.js'
    out.write_text('// Adapted from the CC0 MakeHuman hm08 mesh. See art/export-foot.py for attribution and reproducible export.\n'
                   f'export const count={len(mesh.verts)},packed="{encoded}";\n')
    print(len(mesh.verts), 'vertices,', len(mesh.faces), 'triangles,', len(encoded), 'bytes')


if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    export(sculpt(source_mesh(Path(sys.argv[sys.argv.index('--')+1]))))
