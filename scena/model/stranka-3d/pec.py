"""Zapeče měkké neutrální světlo a stíny (bez barvy dřeva) do st0, st1 a do stínu na podlaze a zdi."""
import bpy,numpy as np,os,cv2
d=np.load('lavice.npz');bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=128;S.cycles.use_denoising=False
def mat(im):
    m=bpy.data.materials.new('m');m.use_nodes=True;t=m.node_tree;b=[q for q in t.nodes if q.type=='BSDF_PRINCIPLED'][0];b.inputs['Base Color'].default_value=(.42,.42,.42,1);b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0
    i=t.nodes.new('ShaderNodeTexImage');i.image=im;t.nodes.active=i;return m
def ob(n,v,u,f,W,H):
    me=bpy.data.meshes.new(n);me.from_pydata((v*.01).tolist(),[],f.tolist());l=me.uv_layers.new();l.data.foreach_set('uv',u[f.ravel()].astype('f4').ravel());me.shade_smooth();im=bpy.data.images.new(n,W,H,float_buffer=True);me.materials.append(mat(im));o=bpy.data.objects.new(n,me);S.collection.objects.link(o);return o,im
A=[ob('st0',d['v0'],d['u0'],d['f0'],1536,1200),ob('st1',d['v1'],d['u1'],d['f1'],1024,1024)]
q=np.array([[0,0],[1,0],[1,1],[0,1.]]);F=np.array([[0,1,2],[0,2,3]])
A.append(ob('pod',np.array([[0,-80,0],[200,-80,0],[200,440,0],[0,440,0.]]),q,F,400,1040))
A.append(ob('zed',np.array([[0,440,0],[0,-80,0],[0,-80,170],[0,440,170.]])[[0,1,2,3]],q,F[:,::-1],1040,340))
n=[p.normal.copy() for p in A[3][0].data.polygons];print('zed n',n[0],'pod n',A[2][0].data.polygons[0].normal)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
def area(p,cil,vel,e):
    from mathutils import Vector as V
    l=bpy.data.lights.new('a','AREA');l.shape='DISK';l.size=vel;l.energy=e;o=bpy.data.objects.new('a',l);S.collection.objects.link(o);o.location=p;o.rotation_euler=(V(cil)-V(p)).to_track_quat('-Z','Y').to_euler()
area((2.2,.2,2.6),(.25,1.8,.5),1.1,95);area((2.6,3.6,2.0),(.25,1.8,.4),1.6,22)
S.render.bake.use_pass_direct=True;S.render.bake.use_pass_indirect=True;S.render.bake.use_pass_color=False;S.render.bake.margin=6
import sys
for o,im in A:
    if len(sys.argv)>1 and o.name not in sys.argv[1:]:continue
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'})
    p=np.empty(im.size[0]*im.size[1]*4,'f4');im.pixels.foreach_get(p);p=p.reshape(im.size[1],im.size[0],4)[::-1,:,:3].mean(2);print(o.name,p.min(),np.percentile(p,[5,50,95]),p.max());p=cv2.bilateralFilter(p,7,.08,2.2) if o.name[0]=='s' else cv2.GaussianBlur(p,(0,0),1.6)
    cv2.imwrite(o.name+'.png',(np.clip(p/1.6,0,1)**(1/2.2)*255).astype('u1'))
