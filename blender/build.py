"""blender -b -P blender/build.py -- shell public/shell.glb"""
import bpy, sys, os, importlib, json
sys.path.insert(0,os.path.dirname(__file__))
from kit import *
part,out=sys.argv[sys.argv.index('--')+1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
importlib.import_module(part)
bpy.context.view_layer.update()
# Evaluate bevels, join by surface and set world-scale UVs.
dg=bpy.context.evaluated_depsgraph_get()
objects=list(bpy.context.scene.objects)
buckets={}
for ob in objects:
    ev=ob.evaluated_get(dg)
    if ob.type!='MESH':continue
    data=ev.data
    verts,faces,normals=buckets.setdefault(data.materials[0].name,([],[],[]))
    offset=len(verts); mw=ev.matrix_world; nm=mw.to_3x3().inverted_safe().transposed()
    verts.extend([mw@v.co for v in data.vertices])
    for face in data.polygons:
        if face.area<1.e-11:continue
        faces.append(tuple(i+offset for i in face.vertices))
        normals.extend([(nm@data.corner_normals[i].vector).normalized() for i in face.loop_indices])
for ob in objects:bpy.data.objects.remove(ob,do_unlink=True)
for m,(vs,fs,ns) in buckets.items():
    if not fs:continue
    data=bpy.data.meshes.new(m)
    data.from_pydata(vs,[],fs)
    data.update()
    data.polygons.foreach_set('use_smooth',[True]*len(fs))
    data.normals_split_custom_set(ns)
    uv=data.uv_layers.new()
    for f in data.polygons:
        ax=max(range(3),key=lambda i:abs(f.normal[i]))
        for i in f.loop_indices:
            x,y,z=vs[data.loops[i].vertex_index]
            uv.data[i].uv=[(-y,z),(x,z),(x,y)][ax]
    ob=bpy.data.objects.new(m,data)
    bpy.context.collection.objects.link(ob)
    data.materials.append(mat(m))
with open(os.path.splitext(out)[0]+'.json','w') as f:json.dump(blocks,f)
bpy.ops.export_scene.gltf(filepath=os.path.abspath(out),export_format='GLB',export_materials='EXPORT',export_yup=True,export_cameras=False,export_lights=False,export_attributes=True)
