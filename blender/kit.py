"""Geometry toolkit. Author in metres, y up, with the garden at negative z."""
from math import *
import math, random
import bpy
from mathutils import Vector, Euler
blocks=[]
cache={}
def block(x1,z1,x2,z2):
    blocks.append([min(x1,x2),min(z1,z2),max(x1,x2),max(z1,z2)])
def mat(m):
    if not isinstance(m,str): return m
    if m in cache:return cache[m]
    value=bpy.data.materials.new(m)
    cache[m]=value
    return value
def vec(p):return Vector((p[0],-p[2],p[1]))
def mesh(verts,faces,m,smooth=False):
    data=bpy.data.meshes.new('Form')
    data.from_pydata([vec(v) for v in verts],[],faces)
    data.update()
    if smooth:data.polygons.foreach_set('use_smooth',[True]*len(faces))
    ob=bpy.data.objects.new('Part',data)
    bpy.context.collection.objects.link(ob)
    data.materials.append(mat(m))
    return ob
def move(ob,x,y,z,ry=0,rx=0,rz=0):
    ob.location=vec((x,y,z))
    ob.rotation_euler=Euler((rx,-rz,ry),'XZY')
    return ob
def box(x,y,z,w,h,d,mat,r=.01,ry=0,rx=0,rz=0):
    verts=[(a*w/2,b*h/2,c*d/2) for c in (-1,1) for b in (-1,1) for a in (-1,1)]
    ob=mesh(verts,[(0,2,3,1),(4,5,7,6),(2,6,7,3),(0,1,5,4),(0,4,6,2),(1,3,7,5)],mat)
    if r>0:
        mod=ob.modifiers.new('Edge','BEVEL')
        mod.width=min(r,min(w,h,d)*.49)
        mod.segments=2 if r<.025 else 4
        mod.harden_normals=True
        norm=ob.modifiers.new('Plane','WEIGHTED_NORMAL')
        norm.keep_sharp=True
    return move(ob,x,y,z,ry,rx,rz)
def lathe(x,y,z,profile,mat,n=32):
    vs=[]; fs=[]
    for j,(r,dy) in enumerate(profile):
        for i in range(n):
            vs.append((r*cos(tau*i/n),dy,r*sin(tau*i/n)))
            if j:
                k=n*(j-1)+i
                l=n*(j-1)+(i+1)%n
                fs.append((k,k+n,l+n,l))
    return move(mesh(vs,fs,mat,True),x,y,z)
def cyl(x,y,z,rt,rb,h,mat,n=24,ry=0,rx=0,rz=0):
    ob=lathe(0,0,0,[(0,-h/2),(rb,-h/2),(rb,-h/2),(rt,h/2),(rt,h/2),(0,h/2)],mat,n)
    return move(ob,x,y,z,ry,rx,rz)
def ball(x,y,z,rx,ry,rz,mat,n=16):
    count=max(5,n//2)
    ob=lathe(x,y,z,[(cos(pi*i/count-pi/2),ry*sin(pi*i/count-pi/2)) for i in range(count+1)],mat,n)
    ob.scale=(rx,rz,1)
    return ob
def rod(a,b,r,mat,n=12):
    half=[(v+w)/2 for v,w in zip(a,b)]
    delta=vec(b)-vec(a)
    ob=cyl(*half,r,r,delta.length,mat,n)
    ob.rotation_euler=delta.to_track_quat('Z','Y').to_euler()
    return ob
def path(points,r,mat):
    rings=[]; faces=[]; norm=Vector((1,0,0)); pts=[Vector(p) for p in points]
    for j,p in enumerate(pts):
        t=(pts[min(j+1,len(pts)-1)]-pts[max(0,j-1)]).normalized()
        if abs(t.dot(norm))>.98:norm=t.orthogonal().normalized()
        bi=t.cross(norm).normalized()
        norm=bi.cross(t).normalized()
        for i in range(8):
            rings.append(p+r*(norm*cos(i*pi/4)+bi*sin(i*pi/4)))
            if j:
                k=8*(j-1)+i; l=8*(j-1)+(i+1)%8
                faces.append((k,l,l+8,k+8))
    return mesh(rings,faces,mat,True)
def plant(x,y,z,height):
    H=height; R=min(.24,H*.17); p=min(.4,H*.32)
    rnd=random.Random(int((x+z)*1000))
    lathe(x,y,z,[(0,0),(.72*R,0),(.76*R,.012),(R,p*.96),(.99*R,p),(.91*R,p),(.9*R,p-.08*H),(0,p-.08*H)],'plaster:#b99979')
    cyl(x,y+p*.92,z,R*.92,R*.92,.012,'#403425')
    for j in range(5):
        a=j*2.4; t=H*(1-j*.115)
        def stem(f):return Vector((x+cos(a)*R*f,y+p*.91+(t-p)*f,z+sin(a)*R*f))
        rod(stem(0),stem(1),.004*H,'#5b5336',7)
        for i in range(7):
            o=stem(.14+.14*i); angle=2.4*i+a
            v=Vector((cos(angle),rnd.uniform(.12,.87),sin(angle)))*H*rnd.uniform(.10,.22)
            side=Vector((-sin(angle),0,cos(angle)))*H*rnd.uniform(.027,.055)
            vertices=[]; faces=[]
            for q in range(6):
                s=q*.2
                for b in [-1,0,1]:
                    vertices.append(o+s*v+sin(pi*s)*b*side+Vector((0,H*(.044*sin(pi*s)-.018*abs(b)*sin(pi*s)-.048*s**3),0)))
                if q:
                    for k in [3*q,3*q+1]:faces.append((k-3,k,k+1,k-2))
            mesh(vertices,faces,rnd.choice(['#46562b','#62753d','#374923','#86914e','#303e22']),True)
