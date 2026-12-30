"""Rabalux Oslo 8271, samostatný náhled na levé zdi pod trámem T1. python oslo.py pohled=3d|bok|celo out=x.png"""
import sys,math,bpy,numpy as np
from mathutils import Vector as V
A=dict(pohled='3d',out='x.png',mezera='3',banka='1',zarovka='a60',px='1100',sm='96');A.update(a.split('=') for a in sys.argv[1:] if '=' in a)
M='../textury/'
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
Y0=2.0; TOP=2.22-float(A['mezera'])/100; Z0=TOP-.265     # výšky od dnešní podlahy, m
AX=160                                                    # osa lampy od zdi, mm (280 - 240/2)
def nodes(n):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;return m,t,[q for q in t.nodes if q.type=='BSDF_PRINCIPLED'][0]
def plain(n,c,r=.6,me=0,tex=None):
    m,t,b=nodes(n);b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=me
    if tex:
        i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(tex);i.extension='EXTEND';t.links.new(i.outputs[0],b.inputs['Base Color'])
        b.inputs['Specular IOR Level'].default_value=.15
        bw=t.nodes.new('ShaderNodeBump');bw.inputs['Strength'].default_value=.25;bw.inputs['Distance'].default_value=.004;t.links.new(i.outputs[0],bw.inputs['Height']);t.links.new(bw.outputs[0],b.inputs['Normal'])
    return m
def patina(n,prah):
    m,t,b=nodes(n);L=t.links.new;uv=t.nodes.new('ShaderNodeUVMap');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(34,900,1);L(uv.outputs[0],mp.inputs[0])
    a=t.nodes.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=1;a.inputs['Detail'].default_value=6;a.inputs['Roughness'].default_value=.7;L(mp.outputs[0],a.inputs['Vector'])
    m2=t.nodes.new('ShaderNodeMapping');m2.inputs['Scale'].default_value=(30,30,1);L(uv.outputs[0],m2.inputs[0]);c=t.nodes.new('ShaderNodeTexNoise');c.inputs['Scale'].default_value=1;c.inputs['Detail'].default_value=4;L(m2.outputs[0],c.inputs['Vector'])
    s=t.nodes.new('ShaderNodeMath');s.operation='MULTIPLY_ADD';s.inputs[1].default_value=.55;L(c.outputs[0],s.inputs[0]);L(a.outputs[0],s.inputs[2])
    r=t.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=prah;e[0].color=(.050,.029,.019,1);e[1].position=prah+.24;e[1].color=(.36,.21,.10,1);k=e.new(prah+.10);k.color=(.12,.068,.038,1)
    L(s.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Base Color']);b.inputs['Metallic'].default_value=.55;b.inputs['Roughness'].default_value=.48;return m
KOV=patina('kov',.76);HRANA=patina('hrana',.60)
def sklo(n,okraj,tint=(1,1,1),barva=(.95,.95,.93)):
    """Čiré sklo bez černých hran: průhledné, k okraji světle zakalené, odlesk jen z vnější strany."""
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new
    def mat(op,a,b):
        q=N('ShaderNodeMath');q.operation=op
        for k,x in enumerate((a,b)):
            if x is None:continue
            if isinstance(x,(int,float)):q.inputs[k].default_value=x
            else:L(x,q.inputs[k])
        return q.outputs[0]
    g=N('ShaderNodeNewGeometry');d=N('ShaderNodeVectorMath');d.operation='DOT_PRODUCT';L(g.outputs['Normal'],d.inputs[0]);L(g.outputs['Incoming'],d.inputs[1])
    f=mat('ABSOLUTE',d.outputs['Value'],None);hr=mat('POWER',mat('SUBTRACT',1.,f),3.5)
    tr=N('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=(*tint,1);df=N('ShaderNodeBsdfDiffuse');df.inputs[0].default_value=(*barva,1);em=N('ShaderNodeEmission');em.inputs[0].default_value=(*barva,1);em.inputs[1].default_value=.55
    mx0=N('ShaderNodeMixShader');mx0.inputs[0].default_value=.6;L(df.outputs[0],mx0.inputs[1]);L(em.outputs[0],mx0.inputs[2])
    mx=N('ShaderNodeMixShader');L(mat('MULTIPLY',hr,okraj),mx.inputs[0]);L(tr.outputs[0],mx.inputs[1]);L(mx0.outputs[0],mx.inputs[2])
    gl=N('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.06;m2=N('ShaderNodeMixShader')
    L(mat('MULTIPLY',mat('SUBTRACT',1.,g.outputs['Backfacing']),mat('MULTIPLY',.05,f)),m2.inputs[0]);L(mx.outputs[0],m2.inputs[1]);L(gl.outputs[0],m2.inputs[2]);o=N('ShaderNodeOutputMaterial');L(m2.outputs[0],o.inputs[0]);return m
def ven(o):
    import bmesh
    b=bmesh.new();b.from_mesh(o.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-6);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(o.data);b.free();return o
def mesh(n,v,f,uv,mat,ang=35):
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);u=me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices:u.data[li].uv=uv[li] if len(uv)==len(me.loops) else uv[me.loops[li].vertex_index]
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(mat);me.validate();me.update();me.set_sharp_from_angle(angle=math.radians(ang))
    o=bpy.data.objects.new(n,me);S.collection.objects.link(o);return o
P=lambda x,y,z:(x/1000,Y0+y/1000,Z0+z/1000)      # mm lampy -> m místnosti
def opal():
    m,t,b=nodes('opal');b.inputs['Base Color'].default_value=(.84,.82,.77,1);b.inputs['Roughness'].default_value=.45;b.inputs['Emission Color'].default_value=(1,.98,.94,1);b.inputs['Emission Strength'].default_value=.10;return m
def soustruh(n,prof,mat,osa='z',c=(AX,0,0),N=128):
    v=[];uv=[];f=[];s=0;K=len(prof)
    for k,(r,h) in enumerate(prof):
        if k:s+=math.dist(prof[k-1],prof[k])
        for j in range(N+1):
            a=2*math.pi*j/N;q=(c[0]+r*math.cos(a),c[1]+r*math.sin(a),c[2]+h) if osa=='z' else (c[0]+h,c[1]+r*math.cos(a),c[2]+r*math.sin(a))
            v.append(P(*q));uv.append((max(r,8)*a/1000,s/1000))
    for k in range(K-1):
        for j in range(N):i=k*(N+1)+j;f.append((i,i+1,i+N+2,i+N+1))
    return mesh(n,v,f,uv,mat)
arc=lambda cx,cz,rx,rz,a0,a1,n=16:[(cx+rx*math.cos(math.radians(a0+(a1-a0)*i/n)),cz+rz*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
# --- deska na zdi, průměr 110, hloubka 28 (odhad z fotek)
soustruh('deska',[(0,28),(48,28)]+arc(48,24,5,4,90,0,6)+[(53,5),(55,4.5),(55,0)],KOV,'x',(0,0,210))
soustruh('deska-hrana',arc(49.6,25.6,3.4,2.7,95,-5,6),HRANA,'x',(.25,0,210))
for y in(-43,43):soustruh('sroub',[(0,9)]+arc(0,5,4,4,88,0,6)+[(4,0)],HRANA,'x',(27.5,y,210),24)
# --- rameno a krk
soustruh('rameno',[(7,0),(7,AX-28)],KOV,'x',(28,0,210),48);soustruh('rameno-pata',[(7,4),(10,1),(10.5,0)],HRANA,'x',(28,0,210),48)
soustruh('krk',[(9.5,199),(9.5,220)]+arc(8.5,220,1,1.5,0,90,4)+[(6,222),(6.5,224)]+arc(0,224,6.5,4.4,0,85,8),KOV)
soustruh('matka',[(3.6,229)]+arc(0,234,3.6,3.2,0,90,6),HRANA)
soustruh('limec',[(12,191)]+arc(13.5,193.5,2,2.5,-90,0,4)+arc(13.5,196.5,2,2.5,0,90,4)+[(9,199)],HRANA)
# --- kopule, tubus
soustruh('kopule',[(28,160),(31.5,160),(31.5,164)]+arc(0,164,31.5,29,0,66,20)+[(12,192)],KOV);soustruh('kopule-hrana',arc(31.3,161.3,1,1.3,-90,90,6),HRANA)
soustruh('tubus',[(28.5,162),(28.5,125.5),(30.5,124),(30.5,103)],KOV)
for a in(35,155,275):
    c=math.radians(a);bpy.ops.mesh.primitive_uv_sphere_add(radius=.0028,location=P(AX+31*math.cos(c),31*math.sin(c),113));bpy.context.object.data.materials.append(HRANA);bpy.ops.object.shade_smooth()
# --- klobouk, průměr 240
h=[(30,104.5),(48,100),(65,93.5),(66,90.5),(92,81),(112,71),(119,66.8)]
def hladce(p,n=7):
    o=[]
    for i in range(len(p)-1):
        a,b,c,d=p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for k in range(n):
            t=k/n;o.append(tuple(.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t**3) for q in range(len(b))))
    return o+[p[-1]]
hh=hladce(h[:3])+hladce(h[3:]);soustruh('klobouk',hh,KOV,N=192);soustruh('klobouk-vnitrek',[(r,z-1.6) for r,z in hh][::-1],KOV,N=192)
soustruh('klobouk-okraj',arc(118.6,66,1.4,1.4,-180,180,12),HRANA,N=192);soustruh('klobouk-stupen',arc(65,92,1.5,1.5,-60,100,8),HRANA,N=192)
# --- baňka: samostatná vrstva, jde sundat
if A['banka']=='1':
    SK=sklo('banka',.42);soustruh('banka',[(r,z) for r,z in arc(0,72,72,72,-90,0,40)]+[(72,77),(86,77.5)],SK,N=160);ven(bpy.data.objects['banka']);soustruh('banka2',[(70.2,70),(70.2,77)],sklo('lem',.2),N=160)
# --- objímka E27 a žárovka: samostatná vrstva, jde vyměnit. DNO = konec závitu žárovky v objímce (odhad z fotek výrobce)
DNO=117
EGLO=[(0,.01),(1,4.5),(3,7.3),(5,10.2),(8,17.5),(12,23.4),(18,28.3),(25,31.2),(32,32),(40,30.8),(50,28.9),(60,27.1),(70,25.3),(80,23.5),(90,21.5),(100,19.5),(108,17.6),(113,14.5),(116,13)]
soustruh('objimka',[(14,88),(17,84),(18,86),(18,104)],plain('plast',(.02,.02,.02),.5))
def zav(d,delka,mat,N=96):return ven(soustruh('zarovka',hladce([(max(r,.01),DNO-delka+x) for x,r in d],8),mat,N=N))
def patice(delka,c):soustruh('patice',[(13,DNO-26),(13.2,DNO-20),(12.6,DNO-10),(9,DNO)],plain('patice',c,.3,.9),N=48)
if A['zarovka'] in('a60','mlecna'):
    tvar=[(0,.01),(4.5,16),(16,27),(30,30),(44,27),(57,20),(68,15.5),(79,13.5)]
    patice(105,(.6,.6,.6))
    if A['zarovka']=='mlecna':zav(tvar,105,opal())
    else:
        zav(tvar,105,sklo('zar',.5,(1,.985,.95)));soustruh('drik',[(0,40),(2.2,41),(2.6,70),(7,84)],sklo('drik',.3),N=24)
        for a in(45,135,225,315):
            c=math.radians(a);soustruh('vlakno',[(0,30),(1,30.3),(1,62),(0,62.3)],plain('vl',(.75,.42,.08),.5),c=(AX+8*math.cos(c),8*math.sin(c),0),N=12)
if A['zarovka']=='eglo':        # EGLO 12242, 64 x 142 mm, tvar z fotky výrobce
    patice(142,(.70,.48,.16));zav(EGLO,142,sklo('jantar',.5,(1,.86,.58),(.93,.62,.27)));o=DNO-142
    soustruh('drik',[(0,o+48),(1.6,o+49),(2,o+88),(7,o+112)],sklo('drik',.3,(1,.93,.78),(.95,.75,.45)),N=24)
    n=260;v=[];f=[];uv=[]
    for q in range(n+1):
        t=q/n;a=2*math.pi*4*t;r=7+9*math.sin(math.pi*min(t*1.15+.12,1));zc=o+24+62*t
        for dr,dz in((-.5,-2),(.5,-2),(.5,2),(-.5,2)):v.append(P(AX+(r+dr)*math.cos(a),(r+dr)*math.sin(a),zc+dz));uv.append((0,0))
        if q<n:f+=[(q*4+w,q*4+(w+1)%4,q*4+4+(w+1)%4,q*4+4+w) for w in range(4)]
    mesh('spirala',v,f,uv,plain('sp',(.80,.45,.09),.5))
# --- ozdobný pásek 14 x 2,2 mm
b=[(113,176),(96,166),(75,163),(52,173),(39,190),(35.5,210),(39,231),(51,252),(72,263.8),(95,256),(114,240.5),(135,231),(158,229),(180,232),(195,242),(196,253.5),(187,259.5),(177,257)]
c=np.array(hladce(b,10));T=np.gradient(c,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];Nn=np.stack([-T[:,1],T[:,0]],1);v=[];uv=[];f=[];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]
kr=[(-7,-1.1),(7,-1.1),(7,1.1),(-7,1.1)]
for i,(p,n_) in enumerate(zip(c,Nn)):
    for j,(y,t) in enumerate(kr):q=p+n_*t;v.append(P(q[0],y,q[1]));uv.append((s[i]/1000,j*.007))
for i in range(len(c)-1):
    for j in range(4):f.append((i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j))
f+=[(3,2,1,0),tuple(4*(len(c)-1)+q for q in range(4))];mesh('pasek',v,f,uv,HRANA,30)
bpy.context.view_layer.update();co=np.array([o.matrix_world@q.co for o in S.objects if o.type=='MESH' for q in o.data.vertices])
print('KONTROLA mm: od zdi %.1f | sirka %.1f | vyska %.1f | horni bod %.1f cm | spodek %.1f cm od dnesni podlahy, %.1f nad dlazbou'%((co[:,0].max()-0)*1000,np.ptp(co[:,1])*1000,np.ptp(co[:,2])*1000,co[:,2].max()*100,co[:,2].min()*100,co[:,2].min()*100-4))
# --- zeď, strop, trám T1 z modelu místnosti
def quad(n,p,uv,mat):return mesh(n,p,[(0,1,2,3)],uv,mat)
ZED=plain('zed',(1,1,1),.95,tex=M+'textury-schvalene/zed-leva.jpg');quad('zed',[(0,0,0),(0,4.03,0),(0,4.03,2.4),(0,0,2.4)],[(0,0),(1,0),(1,1),(0,1)],ZED)
quad('strop',[(0,0,2.3),(2.84,0,2.3),(2.84,4.03,2.3),(0,4.03,2.3)],[(0,0),(1,0),(1,1),(0,1)],plain('strop',(1,1,1),.9,tex=M+'textury-schvalene/strop-stare-drevo.jpg'))
d=np.load(M+'textury/T1.npz');X,Z,y,sc=d['X'],d['Z'],d['y'],d['s']
REZ=180.
if A['pohled']=='bok':k=y>=REZ;X,Z=X[k],Z[k];yy=y[k]
else:yy=y
Ny,Ns=X.shape;co=np.stack([X+8,np.repeat(yy[:,None],Ns,1),Z+222],2)/100;i=(np.arange(Ny-1)[:,None]*Ns+np.arange(Ns-1)[None]);F=np.stack([i,i+Ns,i+Ns+1,i+1],2).reshape(-1,4)
uvs=np.stack([np.repeat(sc[None],Ny,0),np.repeat((yy/y[-1])[:,None],Ns,1)],2).reshape(-1,2)
TR=plain('tram',(1,1,1),.6,tex=M+'textury-schvalene/tram-1.jpg');me=bpy.data.meshes.new('T1');me.from_pydata(co.reshape(-1,3).tolist(),[],F.tolist());u=me.uv_layers.new(name='UVMap');u.data.foreach_set('uv',uvs[F.ravel()].astype('f4').ravel());me.polygons.foreach_set('use_smooth',[True]*len(F));me.materials.append(TR);S.collection.objects.link(bpy.data.objects.new('T1',me))
print('T1 spodek u lampy cm',round(float((d['Z'][abs(y-200)<14].min())+222),1),'presah od zdi cm',round(float(d['X'][abs(y-200)<14].max()+8),1))
if A['pohled']=='bok':
    def em(n,c):
        m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*c,1);t.links.new(e.outputs[0],o.inputs[0]);return m
    r=[(a[0],REZ/100-.001,min(a[2],2.4)) for a in co[0].tolist()];mesh('rez-tram',r,[tuple(range(len(r)))],[(0,0)]*len(r),em('rt',(.16,.085,.045)))
    yq=REZ/100-.002;quad('rez-zed',[(-.10,yq,1.5),(0,yq,1.5),(0,yq,2.4),(-.10,yq,2.4)],[(0,0)]*4,em('rz',(.30,.085,.04)))
    quad('rez-strop',[(.165,yq,2.3),(.9,yq,2.3),(.9,yq,2.32),(.165,yq,2.32)],[(0,0)]*4,em('rs',(.20,.16,.12)))
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);W.node_tree.nodes['Background'].inputs[1].default_value=.62
def area(p,cil,vel,e):
    l=bpy.data.lights.new('l','AREA');l.size=vel;l.energy=e;o=bpy.data.objects.new('l',l);o.visible_camera=False;o.visible_glossy=True;S.collection.objects.link(o);o.location=p;o.rotation_euler=(V(cil)-V(p)).to_track_quat('-Z','Y').to_euler()
stred=(.13,Y0,Z0+.13);area((1.5,1.0,2.15),stred,.7,17);area((1.6,3.1,1.7),stred,1.0,6)
cam=bpy.data.cameras.new('k');k=bpy.data.objects.new('k',cam);S.collection.objects.link(k);S.camera=k;px=int(A['px'])
def mir(p,c):k.location=p;k.rotation_euler=(V(c)-V(p)).to_track_quat('-Z','Y').to_euler()
S.render.resolution_x=S.render.resolution_y=px
if A['pohled']=='3d':mir((1.20,1.22,1.74),(.10,Y0+.01,2.085));cam.lens=80
if A['pohled']=='bok':cam.type='ORTHO';cam.ortho_scale=.62;mir((.17,REZ/100-1,2.08),(.17,Y0,2.08));cam.clip_start=.9;W.node_tree.nodes['Background'].inputs[1].default_value=.8
if A['pohled']=='celo':cam.type='ORTHO';cam.ortho_scale=.62;mir((2,Y0,2.08),(0,Y0,2.08))
S.render.engine='CYCLES';S.cycles.samples=int(A['sm']);S.cycles.use_denoising=True;S.cycles.transparent_max_bounces=24;S.cycles.max_bounces=12;S.cycles.glossy_bounces=6;S.cycles.transmission_bounces=8
S.view_settings.view_transform='Standard';S.render.filepath=A['out'];bpy.ops.render.render(write_still=True)
