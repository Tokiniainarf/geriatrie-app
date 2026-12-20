"""Fémur gauche pédagogique original, limité à la région proximale.

blender --background --factory-startup --threads 2 --python-exit-code 1 \
  --python neurogarde/art/export-femur.py

Repère de Three.js : +Y vers la tête, +Z en avant, +X latéral à gauche.
La direction du col fait environ 126° avec la diaphyse. Repères anatomiques
https://www.ncbi.nlm.nih.gov/books/NBK532982/
Schéma paramétrique, sans fichier médical ni modèle anatomique importé.
"""
import base64
from pathlib import Path
from math import sin, cos, pi, exp
import struct
import bpy
import bmesh
from mathutils import Vector

points, faces = [], []

def loft(rings, u=(1, 0, 0), v=(0, 0, 1), sides=48):
    start = len(points)
    for k, (x, y, z, a, b) in enumerate(rings):
        for i in range(sides):
            angle = 2*pi*i/sides
            p = Vector((x,y,z)) + Vector(u)*a*cos(angle) + Vector(v)*b*sin(angle)
            points.append(p)
            if k:
                a0, a1 = start+k*sides+i, start+k*sides+(i+1)%sides
                faces.append((a0-sides,a0,a1,a1-sides))
    faces.append(tuple(range(start,start+sides)))
    faces.append(tuple(reversed(range(len(points)-sides,len(points)))))

def dome(center, axes):
    rings=[]
    for i in range(1,36):
        f=pi*(i/36-.5)
        rings.append((center[0],center[1]+axes[1]*sin(f),center[2],axes[0]*cos(f),axes[2]*cos(f)))
    loft(rings)

# Corps diaphysaire, ligne intertrochantérique, aile et sommet du grand
# trochanter. Le petit trochanter est postérieur et médial.
loft([(.465,-1.67,.019,.204,.212),(.486,-1.41,.016,.206,.209),
      (.517,-1.07,.008,.21,.214),(.538,-.794,-.012,.219,.225),
      (.546,-.648,-.018,.231,.239),(.536,-.538,-.02,.261,.266),
      (.535,-.377,-.015,.315,.295),(.553,-.218,-.024,.339,.324),
      (.58,-.106,-.025,.362,.326),(.622,.014,-.042,.337,.295),
      (.683,.123,-.053,.276,.239),(.744,.251,-.069,.214,.185),
      (.739,.314,-.091,.161,.129),(.703,.361,-.091,.068,.063),
      (.689,.368,-.094,.019,.029)])
dome((.771,.143,-.147),(.171,.21,.161))
loft([(.341,-.588,-.145,.046,.054),(.293,-.536,-.213,.079,.084),
      (.24,-.444,-.264,.127,.123),(.256,-.362,-.241,.129,.15),
      (.309,-.29,-.196,.13,.142),(.424,-.188,-.142,.112,.117)])
loft([(.28,-.401,.062,.015,.041),(.323,-.286,.178,.035,.074),
      (.436,-.184,.224,.056,.084),(.547,-.084,.241,.069,.077),
      (.663,.033,.229,.052,.059),(.732,.133,.159,.033,.028)])
# Le col se rétrécit puis s'évase dans la région trochantérienne.
base=Vector((-.353,.374,.134))
axis=Vector((.789,-.563,-.155)).normalized()
u=axis.cross(Vector((0,0,-1))).normalized()
v=axis.cross(u).normalized()
loft([(*tuple(base+axis*d),h,z) for d,h,z in [
      (.19,.245,.224),(.291,.302,.272),(.387,.29,.232),
      (.49,.264,.209),(.612,.269,.216),(.729,.303,.236),
      (.871,.346,.272),(1.008,.306,.236)]],u,v)
dome(tuple(base),(.404,.399,.402))

data=bpy.data.meshes.new("Left femur")
data.from_pydata(points,[],faces)
data.update()
obj=bpy.data.objects.new("Schéma proximal",data)
bpy.context.scene.collection.objects.link(obj)
bpy.context.view_layer.objects.active=obj
obj.select_set(True)
data.remesh_voxel_size=.014
bpy.ops.object.voxel_remesh()
for factor,count in [(.67,37),(.49,18)]:
    mod=obj.modifiers.new("Fusion","SMOOTH")
    mod.factor=factor
    mod.iterations=count
    bpy.ops.object.modifier_apply(modifier=mod.name)
for vtx in obj.data.vertices:
    x,y,z=vtx.co
    # Dépression trochantérique en arrière et fossette de la tête fémorale.
    vtx.co.z+=.076*exp(-((x-.496)**2/.019+(y+.035)**2/.042+(z+.242)**2/.043))
    vtx.co.x+=.048*exp(-((x+.73)**2/.018+(y-.283)**2/.0029+(z-.147)**2/.0039))
    vtx.co.y+=.005*sin(z*31+x*13)*exp(-((x-.704)**2/.035+(y-.15)**2/.128))
    if y<-1.49:vtx.co.y=-1.49+(y+1.49)*.3
mod=obj.modifiers.new("Mobile","DECIMATE")
mod.ratio=min(1.,3300/len(obj.data.polygons))
bpy.ops.object.modifier_apply(modifier=mod.name)
g=bmesh.new()
g.from_mesh(obj.data)
bmesh.ops.triangulate(g,faces=list(g.faces))
bmesh.ops.recalc_face_normals(g,faces=list(g.faces))
g.verts.index_update()
assert g.calc_volume(signed=True)>0
assert all(e.is_manifold for e in g.edges)
assert 600<len(g.verts)<4000,len(g.verts)
data=bytearray()
for p in g.verts:data.extend(struct.pack('<hhh',*(round(c*10000) for c in p.co)))
for f in g.faces:data.extend(struct.pack('<HHH',*(p.index for p in f.verts)))
file=Path(__file__).resolve().parents[1]/'src/femur-mesh.js'
file.write_text('// Schéma 3D original, voir art/export-femur.py\nexport const count='+str(len(g.verts))+
                ";\nexport const packed='"+base64.b64encode(data).decode('ascii')+"';\n")
print(len(g.verts),'points,',len(g.faces),'triangles')
g.free()
