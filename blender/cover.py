"""Recreate the cover using the interactive model's original furniture and maps.

    blender -b -P blender/cover.py

The sharing crop needs Pillow in the system Python 3 environment. Set
PYTHON if your preferred interpreter is not on the default path. To create
only the 1200 by 630 social preview after a render, use
    python3 blender/cover.py --share

On distributions whose Blender lacks OpenImageDenoise support, install
oidn==0.2.1 numpy pillow into a regular Python environment, and invoke
    blender -b -P blender/cover.py -- --oidn

Use -- --preview to render a contact frame during composition.
"""
import sys
from pathlib import Path
import os
from subprocess import run
import tempfile

ROOT=Path(__file__).resolve().parents[1]
MAPS=ROOT/'public'/'maps'
OUTPUT=Path(os.environ.get('COVER_OUTPUT',ROOT/'public'/'cover.webp'))

def external_oidn(source,destination):
    import oidn
    import numpy as np
    from PIL import Image
    image=np.asarray(Image.open(source).convert("RGB"),dtype=np.float32)/255
    h,w,_=image.shape
    # Work in display-linear space to preserve the AgX shoulder and toe.
    pixels=np.ascontiguousarray(np.power(image,2.2))
    result=np.empty_like(pixels)
    device=oidn.NewDevice()
    oidn.CommitDevice(device)
    denoiser=oidn.NewFilter(device,"RT")
    for channel,data in [('color',pixels),('output',result)]:
        oidn.SetSharedFilterImage(denoiser,channel,data,oidn.FORMAT_FLOAT3,w,h)
    oidn.CommitFilter(denoiser)
    oidn.ExecuteFilter(denoiser)
    if oidn.GetDeviceError(device):
        raise RuntimeError("Open Image Denoise failed")
    oidn.ReleaseFilter(denoiser)
    oidn.ReleaseDevice(device)
    values=np.rint(255*result.clip(0,1)**(1/2.2)).astype(np.uint8)
    Image.fromarray(values).save(destination,quality=92,method=6)

def share(source):
    from PIL import Image, ImageOps
    with Image.open(source) as cover:
        crop=ImageOps.fit(cover.convert('RGB'),(1200,630),Image.Resampling.LANCZOS)
        crop.save(source.with_name('house.jpg'),quality=93,progressive=True)

if sys.argv[1:2]==['--share']:
    share(OUTPUT)
    sys.exit()

if sys.argv[1:2]==['--filter']:
    external_oidn(*sys.argv[2:])
    sys.exit()

sys.path.insert(0,str(ROOT/'blender'))
from kit import *
bpy.ops.wm.read_factory_settings(use_empty=True)
import shell, social
# The animated tea service and blanket are recreated here in a still pose.
mug='#485749'
lathe(-.17,.365,-.18,[(0,0),(.03,0),(.036,.007),(.042,.088),(.041,.093),(.038,.093),(.036,.088),(.03,.013),(0,.013)],mug)
path([(-.136,.439,-.18),(-.114,.44,-.18),(-.105,.432,-.18),(-.102,.413,-.18),(-.106,.401,-.18),(-.119,.393,-.18),(-.136,.386,-.18)],.0058,mug)
lathe(.81,.754,-4.665,[(0,0),(.046,0),(.065,.009),(.083,.019),(.087,.024),(.084,.026),(.068,.019),(.047,.008),(0,.008)],'#e5dcc3')
lathe(.81,.754,-4.665,[(.086,.022),(.0874,.024),(.084,.027),(.081,.026)],'#995432')
def cloth(i,j):
    u=i/48
    v=j/64
    wave=.009*cos(u*24+v*3)+.006*sin(u*48-v*4)
    knots=[(0,.455,.27),(.22,.456,.54),(.33,.655,.552),(.40,.687,.596),(.62,.686,.749),(.69,.678,.79),(.75,.638,.812),(1,.334,.83)]
    for a,b in zip(knots,knots[1:]):
        if v<=b[0]:
            t=(v-a[0])/(b[0]-a[0])
            y=a[1]+t*(b[1]-a[1])
            z=a[2]+t*(b[2]-a[2])
            break
    return -1.782+u*.438+sin(5*v)*.013,y+wave+.003*u,z+.006*sin(13*u)+wave*.52
throw=mesh(*social.skin([[cloth(i,j) for i in range(49)] for j in range(65)],False),'fabric:#b46b46',True)
throw.data.materials.append(mat('fabric:#81432a'))
for poly in throw.data.polygons:
    if poly.index//48 in (55,57,58):
        poly.material_index=1
for i in range(48):
    x,y,z=cloth(i,64)
    rod((x,y,z),(x+sin(i*2)*.003,y-.044-.006*cos(i*.58),z+.004*sin(i*.7)),.0025,'fabric:#b46b46',6)
sc=bpy.context.scene
preview='--preview' in sys.argv
external='--oidn' in sys.argv
sc.render.engine='CYCLES'
sc.cycles.samples=11 if preview else 50
sc.cycles.max_bounces=4
sc.cycles.diffuse_bounces=3
sc.cycles.glossy_bounces=2
sc.cycles.use_denoising=not external
sc.cycles.sample_clamp_indirect=5
sc.cycles.adaptive_threshold=.039
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.render.resolution_x=2000
sc.render.resolution_y=1250
sc.render.resolution_percentage=36 if preview else 100

def color(hexcode):
    return tuple((n/255.)**2.2 for n in bytes.fromhex(hexcode.lstrip('#')))+(1,)

def load(filename,data=False):
    image=bpy.data.images.load(str(MAPS/filename),check_existing=True)
    if data: image.colorspace_settings.name='Non-Color'
    return image

def focus(ob,x,y,z):
    ob.rotation_euler=(vec((x,y,z))-ob.location).to_track_quat('-Z','Y').to_euler()

def node(t,kind):
    return t.nodes.new('ShaderNode'+kind)

def link(t,a,b):
    t.links.new(a,b)

base={
    'brass':'#c69252','steel':'#b6b7b6','black':'#24201d','lamp':'#f4dfbc',
    'white':'#f6f1ed','ceiling':'#eeeae3','ceiling-light':'#edece7','ceiling-rim':'#f4f2ed',
}
length={'oak':1.7,'walnut':1.4,'floor':2.32,'plaster':1.5,'stone':1.8,'tile':1.9,'fabric':.49}
for ob in sc.objects:
    if ob.data.materials[0].name=='window':
        ob.hide_render=True

# Cubic projection in metres keeps the grain independent of primitive dimensions.
for name,m in cache.items():
    finish,_,tint=name.partition(':')
    tint=tint or (finish if finish.startswith('#') else base.get(finish,'#ffffff'))
    m.use_nodes=True
    t=m.node_tree
    bsdf=t.nodes.get('Principled BSDF')
    b=bsdf.inputs
    b['Base Color'].default_value=color(tint)
    b['Roughness'].default_value=.56
    if finish in length:
        tc=node(t,'TexCoord')
        scale=node(t,'VectorMath')
        scale.operation='SCALE'
        scale.inputs['Scale'].default_value=1/length[finish]
        link(t,tc.outputs['Object'],scale.inputs[0])
        def channel(data_map):
            tex=node(t,'TexImage')
            tex.projection='BOX'
            tex.projection_blend=.128
            tex.image=load(finish+'.'+data_map+'.webp',data_map!='color')
            link(t,scale.outputs[0],tex.inputs['Vector'])
            return tex.outputs['Color']
        mix=node(t,'MixRGB')
        mix.blend_type='MULTIPLY'
        mix.inputs[0].default_value=1
        mix.inputs[2].default_value=color(tint)
        link(t,channel('color'),mix.inputs[1])
        link(t,mix.outputs[0],b['Base Color'])
        arm=node(t,'SeparateColor')
        link(t,channel('arm'),arm.inputs[0])
        link(t,arm.outputs[1],b['Roughness'])
        bump=node(t,'Bump')
        bump.inputs['Strength'].default_value=.35
        bump.inputs['Distance'].default_value=.0016
        link(t,arm.outputs[1],bump.inputs['Height'])
        link(t,bump.outputs['Normal'],b['Normal'])
    if finish=='fabric':
        b['Sheen Weight'].default_value=.18
        # Small variations in the linen catch the grazing afternoon light.
        linen=node(t,'TexNoise')
        linen.inputs['Scale'].default_value=124
        linen.inputs['Detail'].default_value=2.2
        link(t,tc.outputs['Object'],linen.inputs['Vector'])
        yarn=node(t,'Bump')
        yarn.inputs['Strength'].default_value=.39
        yarn.inputs['Distance'].default_value=.0021
        link(t,linen.outputs['Fac'],yarn.inputs['Height'])
        link(t,bump.outputs['Normal'],yarn.inputs['Normal'])
        link(t,yarn.outputs['Normal'],b['Normal'])
    if finish in ('steel','brass'):
        b['Metallic'].default_value=.85
        b['Roughness'].default_value=.31
    if finish=='ceiling-light':
        b['Emission Color'].default_value=color('#faf2df')
        b['Emission Strength'].default_value=.27
    if finish=='lamp':
        b['Emission Color'].default_value=color('#ffdbab')
        b['Emission Strength'].default_value=.41

# A separate visible panorama keeps detail in the trees at an interior exposure.
world=bpy.data.worlds.new('Garden')
world.use_nodes=True
sc.world=world
t=world.node_tree
co=node(t,'TexCoord')
mapping=node(t,'Mapping')
mapping.inputs['Rotation'].default_value[2]=-1.87
link(t,co.outputs['Generated'],mapping.inputs['Vector'])
sky=node(t,'MixShader')
lightpath=node(t,'LightPath')
link(t,lightpath.outputs['Is Camera Ray'],sky.inputs[0])
for index,filename,power in [(1,'garden.hdr',1.74),(2,'garden.webp',2.56)]:
    image=node(t,'TexEnvironment')
    image.image=load(filename)
    link(t,mapping.outputs[0],image.inputs['Vector'])
    background=node(t,'Background')
    link(t,image.outputs[0],background.inputs['Color'])
    background.inputs['Strength'].default_value=power
    link(t,background.outputs[0],sky.inputs[index])
link(t,sky.outputs[0],t.nodes.get('World Output').inputs[0])
def light(name,kind,where,target,energy,tint):
    l=bpy.data.lights.new(name,type=kind)
    l.energy=energy
    l.color=color(tint)[:3]
    ob=bpy.data.objects.new(name,l)
    ob.location=vec(where)
    focus(ob,*target)
    bpy.context.collection.objects.link(ob)
    return l

sun=light('Afternoon','SUN',(1.22,2.01,-7.7),(-1.87,.05,-.22),7.47,'#ffdda5')
sun.angle=.046
l=light('Sky','AREA',(.44,1.43,-6.946),(-.8,1,-2.6),309,'#f6f8ff')
l.shape='RECTANGLE'
l.size=4.78
l.size_y=2.28
l=light('Reflected daylight','AREA',(.85,2.02,1.8),(-1.36,.7,-.99),61,'#fff4e3')
l.size=3.4
cam=bpy.data.cameras.new('Architectural lens')
cam.lens=21.6
cam.clip_start=.025
c=bpy.data.objects.new('View from the foyer',cam)
bpy.context.collection.objects.link(c)
sc.camera=c
c.location=vec((1.332,1.19,2.284))
focus(c,-1.04,1.145,-2.19)

if preview: OUTPUT=Path(tempfile.gettempdir())/'cover-preview.webp'
if external:
    with tempfile.TemporaryDirectory() as tmp:
        sc.render.filepath=str(Path(tmp)/'samples.png')
        sc.render.image_settings.file_format='PNG'
        bpy.ops.render.render(write_still=True)
        run([os.environ.get('PYTHON','python3'),__file__,'--filter',sc.render.filepath,str(OUTPUT)],check=True)
else:
    sc.render.filepath=str(OUTPUT)
    sc.render.image_settings.file_format='WEBP'
    sc.render.image_settings.quality=92
    bpy.ops.render.render(write_still=True)


if not preview:
    run([os.environ.get('PYTHON','python3'),__file__,'--share'],check=True)
