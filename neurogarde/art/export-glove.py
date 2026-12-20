"""Main de soin gantée. Aucune photo ni donnée clinique.

blender --background --factory-startup --threads 2 --python-exit-code 1 \
  --python neurogarde/art/export-glove.py -- /path/to/base.obj
Source: MakeHuman community, hm08, mesh released under CC0 (see OBJ header)
https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/3dobjs/base.obj
https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/LICENSE.md#c-the-license-for-the-bundled-assets
Only the left hand and its joint positions are extracted. Local coordinate
system uses the wrist as origin and the middle finger as the longitudinal axis.
"""
import base64
import hashlib
import json
from pathlib import Path
import runpy
import struct
import sys
import bpy
import bmesh
from mathutils import Vector

def glove(obj):
    assert hashlib.sha256(obj.read_bytes()).hexdigest() == '8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c'
    vertices, joints, faces = [], {}, []
    group = ''
    for line in obj.read_text(encoding='utf-8').splitlines():
        p = line.split()
        if not p:
            continue
        if p[0] == 'v':
            vertices.append(Vector([float(v) for v in p[1:4]]))
        if p[0] == 'g':
            group = p[1]
        if p[0] == 'f':
            f = [int(i.split('/')[0])-1 for i in p[1:]]
            if group.startswith('joint-l-'):
                joints.setdefault(group[8:], set()).update(f)
            if group == 'body' and min(vertices[i].x for i in f) > 3.25:
                faces.append(f)
    centres = {k:sum((vertices[i] for i in s), Vector())/len(s) for k,s in joints.items()}
    palm = centres['hand']
    distal = (centres['finger-3-1']-palm).normalized()
    dorsal = (centres['finger-2-1']-centres['finger-5-1']).cross(distal).normalized()
    radial = distal.cross(dorsal).normalized()
    def coord(v):
        a = v-palm
        x,y,z = [a.dot(d) for d in (radial,distal,dorsal)]
        return Vector((x,y,z + max(0.,-y)*.21))
    skeleton = [[[round(c,4) for c in coord(centres[f'finger-{i}-{j}'])]
                 for j in range(1,5)] for i in range(1,6)]
    raw = {i:coord(vertices[i]) for face in faces for i in face}
    valid = [f for f in faces if min(raw[i].y for i in f) > -.529]
    used = sorted({i for f in valid for i in f})
    idx = {i:n for n,i in enumerate(used)}
    body = bpy.data.meshes.new('Main gauche')
    body.from_pydata([raw[i] for i in used],[],[[idx[j] for j in f] for f in valid])
    body.update()
    assert not body.validate()
    bm = bmesh.new()
    bm.from_mesh(body)
    # Effacer les arêtes des ongles recouverts par le gant. Garder les articulations.
    for _ in range(2):
        bmesh.ops.smooth_vert(bm, verts=list(bm.verts),factor=.37,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    bm.normal_update()
    for v in bm.verts:
        v.co += v.normal*.006
    bm.to_mesh(body)
    bm.free()
    return body,skeleton

def export(mesh,joints,ambient):
    verts, indices = bytearray(),bytearray()
    for v, shade in zip(mesh.verts,ambient(mesh)):
        verts.extend(struct.pack('<hhhB',*(round(1000*x) for x in v.co),shade))
    for f in mesh.faces:
        indices.extend(struct.pack('<HHH',*(v.index for v in f.verts)))
    encoded = base64.b64encode(verts+indices).decode('ascii')
    out = Path(__file__).resolve().parents[1] / 'src/glove-mesh.js'
    pose = json.dumps(joints,separators=(',',':'))
    out.write_text('// Adapted from the CC0 MakeHuman hm08 mesh. See art/export-glove.py for attribution and reproducible export.\n'
                   f'export const joints={pose};\nexport const count={len(mesh.verts)},packed="{encoded}";\n')
    print(len(mesh.verts),'vertices,',len(mesh.faces),'triangles,',len(encoded),'bytes')

bpy.ops.wm.read_factory_settings(use_empty=True)
sculpt = runpy.run_path(str(Path(__file__).with_name('export-foot.py')))
mesh,joints = glove(Path(sys.argv[sys.argv.index('--')+1]))
export(sculpt['sculpt'](mesh,.254),joints,sculpt['ambient'])
