"""Vykreslí místnost bez světla. Spuštění: python mistnost.py strop=drevo|palubky vyska=230 out=obrazek.png"""
import os
KOREN=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZD=os.path.join(KOREN,'zdroje','');TX=os.path.join(KOREN,'textury','')
import sys
ARG=dict(strop='drevo',vyska='230',out='mistnost.png');ARG.update(a.split('=') for a in sys.argv[1:] if '=' in a)
import bpy,math,json,os
from mathutils import Vector as V
from bpy_extras.object_utils import world_to_camera_view as w2c
# naměřené míry v cm
CELNI,ZADNI,LEVA,PRAVA,VYSKA=284,280,403,402,240
# půdorys: levá stěna kolmo k čelní (roh neměřen), pravý zadní roh dopočten ze tří délek
A=V((0,0));B=V((0,LEVA));C=V((CELNI,LEVA))
d=(C-A).length;a=(ZADNI**2-PRAVA**2+d*d)/(2*d);h=math.sqrt(ZADNI**2-a*a);e=(C-A)/d;D=A+e*a+V((e.y,-e.x))*h
kontrola=dict(celni=(C-B).length,zadni=(D-A).length,leva=(B-A).length,prava=(D-C).length,pravy_zadni_roh=[round(D.x,1),round(D.y,1)])
print('KONTROLA',{k:(round(v,2) if isinstance(v,float) else v) for k,v in kontrola.items()})
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;m_=.01
def mat(n,c=None,tex=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');em=t.nodes.new('ShaderNodeEmission');t.links.new(em.outputs[0],o.inputs[0])
    if tex:i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.abspath(tex));i.extension='EXTEND';t.links.new(i.outputs[0],em.inputs[0])
    else:em.inputs[0].default_value=(*c,1)
    return m
def quad(n,p,m):
    me=bpy.data.meshes.new(n);me.from_pydata([V(q)*m_ for q in p],[],[(0,1,2,3)]);uv=me.uv_layers.new()
    for i,u in enumerate(((0,0),(1,0),(1,1),(0,1))):uv.data[i].uv=u
    me.materials.append(m);o=bpy.data.objects.new(n,me);S.collection.objects.link(o);return o
p=lambda q,z:(q.x,q.y,z)
quad('leva',[p(A,0),p(B,0),p(B,VYSKA),p(A,VYSKA)],mat('l',tex=TX+'zed-leva.png'))
quad('celni',[p(B,0),p(C,0),p(C,VYSKA),p(B,VYSKA)],mat('c',tex=TX+'zed-celni.png'))
quad('prava',[p(C,0),p(D,0),p(D,VYSKA),p(C,VYSKA)],mat('p',tex=TX+'zed-prava.png'))
FZ=4
f=quad('podlaha',[p(A,FZ),p(D,FZ),p(C,FZ),p(B,FZ)],mat('f',tex=TX+'podlaha.png'))
for i,k in enumerate((A,D,C,B)):f.data.uv_layers[0].data[i].uv=(k.x/284,k.y/403)
NS=float(ARG['vyska'])   # nový strop: zakryje horních 10 z 18 cm trámu, vidět zůstane 8
f=quad('strop',[p(A,NS),p(D,NS),p(C,NS),p(B,NS)],mat('s',tex=TX+'strop-'+ARG['strop']+'.png'))
for i,k in enumerate((A,D,C,B)):f.data.uv_layers[0].data[i].uv=(k.x/284,k.y/403)
import numpy as np
def tram(name,levy):
    d=np.load(TX+name+'.npz');X,Z,y,s=d['X'],d['Z'],d['y'],d['s'];Ny,Ns=X.shape;Y=np.repeat(y[:,None],Ns,1)
    co=np.stack([X+levy+8,Y,Z+222],2)*m_;i=(np.arange(Ny-1)[:,None]*Ns+np.arange(Ns-1)[None]);F=np.stack([i,i+Ns,i+Ns+1,i+1],2).reshape(-1,4)
    gy=np.gradient(co,axis=0);gs=np.gradient(co,axis=1);n=np.cross(gs,gy);n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-9
    if n[Ny//2,Ns//2,2]>0:n=-n
    # jen měkké odlišení ploch, aby byl vidět tvar; žádné světlo ani lesk
    sh=.80+.20*np.clip(-n[...,2],0,1)+.16*np.clip(1-np.abs(-n[...,2]-.68)/.32,0,1);sh=np.clip(sh,.6,1.15)
    me=bpy.data.meshes.new(name);me.vertices.add(Ny*Ns);me.vertices.foreach_set('co',co.astype('f4').ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.astype('i4').ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype='i4'));me.update(calc_edges=True)
    uv=me.uv_layers.new();U=np.stack([np.repeat(s[None],Ny,0),np.repeat((y/y[-1])[:,None],Ns,1)],2).reshape(-1,2);uv.data.foreach_set('uv',U[F.ravel()].astype('f4').ravel())
    at=me.attributes.new('sh','FLOAT','POINT');at.data.foreach_set('value',sh.astype('f4').ravel())
    m=mat(name,tex=TX+name+'.png');nt=m.node_tree;em=[q for q in nt.nodes if q.type=='EMISSION'][0];an=nt.nodes.new('ShaderNodeAttribute');an.attribute_name='sh';nt.links.new(an.outputs['Fac'],em.inputs[1]);me.materials.append(m)
    o=bpy.data.objects.new(name,me);S.collection.objects.link(o)
for n_,x_ in zip(('T1','T2','T3','T4'),(0,41,142,243)):tram(n_,x_)
cam=bpy.data.cameras.new('k');co=bpy.data.objects.new('k',cam);S.collection.objects.link(co);S.camera=co
co.location=(1.40,-1.50,1.36);co.rotation_euler=(math.radians(90),0,0);cam.sensor_width=36;cam.lens=36*1090/1500;cam.shift_y=-.018
S.render.resolution_x,S.render.resolution_y=1800,1200;S.render.engine='CYCLES';S.cycles.samples=96;S.cycles.use_denoising=False;S.cycles.use_adaptive_sampling=False;S.cycles.max_bounces=0
S.view_settings.view_transform='Standard';S.render.filepath=os.path.abspath(ARG['out']);bpy.context.view_layer.update()
Q={n+z:[w2c(S,co,V(p(q,h_))*m_).x*1800,(1-w2c(S,co,V(p(q,h_))*m_).y)*1200] for n,q in(('B',B),('C',C),('A',V((0,60))),('D',C+(D-C)*(342/402))) for z,h_ in(('0',0),('1',VYSKA))}
bpy.ops.render.render(write_still=True)
