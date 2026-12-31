"""Rozloží povrch do jedné textury, nakreslí patinu, dopočítá stíny v koutech a uloží data pro sestav.mjs.
Použití: python3 textury.py <pracovní složka>.  Potřebuje numpy, scipy, Pillow, rectpack, trimesh, embreex."""
import sys,json,numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates,zoom
from PIL import Image
from rectpack import newPacker
from tvar import *
OUT=sys.argv[1];V=4096;OKRAJ=10;rng=np.random.default_rng(8271)
D=dily();SK=sklo();srgb=lambda c:np.array(c)/255.
# ---- obdélníky v textuře
kusy=[];spol={}
for j,ks in D.items():
    for i,k in enumerate(ks):
        if k.k.get('bez'):continue
        s=k.k.get('skup')
        if s and (j,s) in spol:k.r=spol[(j,s)];continue
        r={'mm':k.k.get('cele',k.mm),'k':k,'dil':j};k.r=r;kusy.append(r)
        if s:spol[(j,s)]=r
def rozloz(S):
    p=newPacker(rotation=True)
    for i,r in enumerate(kusy):
        w,h=[max(4,int(np.ceil(m*S*r['k'].mira*z)))+2*OKRAJ for m,z in zip(r['mm'],(r['k'].k.get('zkrat',1),1))];r['wh']=(w,h);p.add_rect(w,h,i)
    p.add_bin(V,V);p.pack();q=p.rect_list();return q if len(q)==len(kusy) else None
S=14.
while not(q:=rozloz(S)):S*=.985
print('texturních bodů na mm',round(S,2),'obdélníků',len(kusy))
for _,x,y,w,h,i in q:kusy[i].update(x=x,y=y,ot=(w,h)!=kusy[i]['wh'])
# ---- patina: tmavý lak, přes něj nanesená měď ve škrábancích a zrnu
def sum_(h,w,sv,su,per):
    f=np.fft.fft2(rng.standard_normal((h,w)));a=np.fft.fftfreq(h)[:,None];b=np.fft.fftfreq(w)[None]
    g=np.real(np.fft.ifft2(f*np.exp(-2*pi*pi*((a*sv)**2+(b*su)**2))));g-=g.mean();return g/g.std()
def prepni(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
TMAVA,HNEDA,MED,SVETLA=[(srgb(c))**2.2 for c in((50,40,36),(88,60,42),(180,132,96),(230,188,152))]
def patina(r):
    k=r['k'];w,h=r['wh'];w-=2*OKRAJ;h-=2*OKRAJ;s=S*k.mira;mv=np.arange(h)[:,None]/s*np.ones(w);t=k.tahy;odr=k.k.get('odreno',0.);tem=k.k.get('temne',0)
    zr=sum_(h,w,max(.125*s,1.05),max(.125*s,1.05),1)*.8+sum_(h,w,.24*s,.24*s,1)*.4
    flek=sum_(h,w,4*s,4*s,1) if min(h,w)>8*s and max(h,w)>20*s else (sum_(h,w,2*s,2*s,1) if max(h,w)>20*s else np.zeros((h,w)))
    if t in('u','v'):
        su=lambda a,b:sum_(h,w,*((b*s,a*s) if t=='u' else (a*s,b*s)),1)
        tah=.5*su(2.6,.15)+.5*su(1.1,.13)+.42*su(7,.35);d=.56*tah+.26*flek+.80*zr;pr=.74;hn=.35*su(9,1.4)+.4*flek
    else:
        y,x=np.mgrid[0:h,0:w];X=(x+.5)/w*2-1;Y=(y+.5)/h*2-1;R=np.hypot(X,Y);A=np.arctan2(Y,X);m=r['mm'][0]/2;rm=R*m
        if t=='klobouk':
            # jemné zrno, slabé paprsky od středu a široké stíny
            pl=sum_(1200,4096,80,10,1);pl2=sum_(1200,4096,120,52,1);g=lambda q:map_coordinates(q,[np.clip(R,0,1)*1199,(A/(2*pi)+.5)*4096],order=1,mode='wrap')
            tah=g(pl);sir=g(pl2);d=.10*tah+.07*sir+.07*flek+.92*zr;pr=1.42;hn=.60+.12*sir+.09*tah+.10*flek
        else:
            # destička: krátké škrábance různými směry
            d=np.zeros((h,w))
            for u in(18,52,75,108,150):
                n=int(np.hypot(h,w))+8;b=sum_(n,n,.17*s,2.6*s,1);c=np.radians(u);yy=(y-h/2)*np.cos(c)-(x-w/2)*np.sin(c)+n/2;xx=(y-h/2)*np.sin(c)+(x-w/2)*np.cos(c)+n/2;d=np.maximum(d,map_coordinates(b,[yy,xx],order=1,mode='wrap')*(.75+(.25*sum_(h,w,5*s,5*s,1) if max(h,w)>20*s else 0)))
            d=.86*(d-1.1)+.12*flek+.58*zr;pr=.96;hn=.22+.22*flek
    if tem:pr+=.55;hn=hn-.3
    e=np.zeros((h,w))+odr
    for a in k.hrany:
        if isinstance(a,str):
            z=(m-rm-.2) if a=='okraj' else (rm-(r['mm'][0]/2-r['schod']));e=np.maximum(e,(1.5 if a=='okraj' else 1.9)*np.exp(-(z/(1.0 if a=='okraj' else .8))**2))
        else:e=np.maximum(e,1.4*np.exp(-((mv-a)/.9)**2))
    e=np.where(e>0,e*np.clip(.8+.22*flek,.3,1.3),e)
    c=gaussian_filter(prepni(d+e*1.05,pr-.42,pr+.75),.55);jas=prepni(d+e*.7,pr+.35,pr+1.9);hn=np.clip(hn+.3*zr,0,1)
    B=TMAVA*(1-hn[...,None])+HNEDA*hn[...,None];B=B*(1+.10*zr[...,None]);K=MED*(1-jas[...,None])+SVETLA*jas[...,None];B=B*(1-c[...,None])+K*c[...,None]
    vys=.55*c+.22*zr
    b=k.k.get('barva')
    if b=='bakelit':B=np.zeros((h,w,3))+srgb((30,28,27))**2.2;c=np.zeros((h,w));vys=np.zeros((h,w))
    if b=='mosaz':B=(srgb((196,170,118))**2.2)*(1+.05*zr[...,None]);c=np.full((h,w),2.1);vys=.1*zr
    if k.k.get('kriz'):
        y,x=np.mgrid[0:h,0:w];X=((x+.5)/w*2-1)*r['mm'][0]/2;Y=((y+.5)/h*2-1)*r['mm'][0]/2
        q=np.minimum(np.maximum(abs(X)-.42,abs(Y)-1.9),np.maximum(abs(Y)-.42,abs(X)-1.9));z=prepni(-q,-.12,.12);B=B*(1-.88*z[...,None]);c=c*(1-z);vys=vys-7*prepni(-q,-.2,.35)
    return np.clip(B,0,1),c,vys
# poloměr schodu na klobouku v rozvinutí (vzdálenost od okraje po povrchu)
for r in kusy:
    k=r['k']
    if 'schod' in k.hrany:
        p=k.P[:,0];ra=np.hypot(p[:,0],p[:,2]-AX);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];r['schod']=s[np.argmin(abs(ra-65.8))]
# ---- stíny v koutech: z každého bodu mřížky paprsky do polokoule
import trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
UM=json.load(open(__file__.replace('textury.py','umisteni.json')))
def otoc(q,v):x,y,z,w=q;u=np.array([x,y,z]);return v+2*np.cross(u,np.cross(u,v)+w*v)
VS=[];FS=[];n0=0
for j,ks in D.items():
    for m in UM.get(j,[{'t':[0,0,0],'q':[0,0,0,1]}]):
        for k in ks:
            T,_=troj(k);P=k.P.reshape(-1,3);P=otoc(m['q'],P)+np.array(m['t'])*1000 if j in UM else P;VS.append(P);FS.append(T+n0);n0+=len(P)
RI=RayMeshIntersector(trimesh.Trimesh(np.vstack(VS),np.vstack(FS),process=False))
def stin(k,j):
    m=UM.get(j,[None])[0];v,u=k.P.shape[:2];gv=np.linspace(0,v-1,max(v,min(40,int(k.mm[1])+2)));gu=np.linspace(0,u-1,min(u,57));I,J=np.meshgrid(gv,gu,indexing='ij')
    s=lambda A:np.stack([map_coordinates(A[...,q],[I,J],order=1)for q in range(3)],-1).reshape(-1,3)
    P,N=s(k.P),s(k.N)
    if m:P=otoc(m['q'],P)+np.array(m['t'])*1000;N=otoc(m['q'],N)
    N/=np.linalg.norm(N,axis=1,keepdims=True);n=160;i=np.arange(n)+.5;f=i*pi*(1+5**.5);z=np.sqrt(1-i/n);c=np.sqrt(i/n)
    t=np.cross(N,np.where(abs(N[:,:1])<.8,[[1.,0,0]],[[0,1.,0]]));t/=np.linalg.norm(t,axis=1,keepdims=True);b=np.cross(N,t)
    d=(t[:,None]*(c*np.cos(f))[None,:,None]+b[:,None]*(c*np.sin(f))[None,:,None]+N[:,None]*z[None,:,None]).reshape(-1,3);o=np.repeat(P+N*.35,n,0)
    h=RI.intersects_any(o,d).reshape(-1,n);return 1-h.mean(1).reshape(I.shape),gv,gu
BAR=np.zeros((V,V,3));MED_=np.zeros((V,V));VYS=np.zeros((V,V));AO=np.ones((V,V))
for r in kusy:
    k=r['k'];B,c,vy=patina(r);h,w=c.shape;a,gv,gu=stin(k,r['dil'])
    if k.druh=='kruh':
        y,x=np.mgrid[0:h,0:w];X=(x+.5)/w*2-1;Y=(y+.5)/h*2-1;R=np.hypot(X,Y);A=(np.arctan2(Y,X)/(2*pi))%1
        q=2*np.hypot(k.uv[:,0,0]-.5,k.uv[:,0,1]-.5);o=np.argsort(q);iv=np.interp(R,q[o],np.arange(len(q))[o]);ao=map_coordinates(a,[np.interp(iv,gv,np.arange(len(gv))),A*(len(gu)-1)],order=1,mode='nearest')
    else:
        vv=k.uv[:,0,1];uu=k.uv[0,:,0];o=np.argsort(vv);ov=np.argsort(uu);iv=np.interp((np.arange(h)+.5)/h,vv[o],np.arange(len(vv))[o]);iu=np.interp((np.arange(w)+.5)/w,uu[ov],np.arange(len(uu))[ov])
        ao=map_coordinates(a,np.meshgrid(np.interp(iv,gv,np.arange(len(gv))),np.interp(iu,gu,np.arange(len(gu))),indexing='ij'),order=1,mode='nearest')
    pad=lambda A:np.pad(np.pad(A,((0,0),(OKRAJ,)*2)+((0,0),)*(A.ndim-2),mode='wrap' if k.wrap else 'edge'),((OKRAJ,)*2,(0,0))+((0,0),)*(A.ndim-2),mode='edge')
    for C,A in((BAR,B),(MED_,c),(VYS,vy),(AO,ao)):
        A=pad(A);A=np.swapaxes(A,0,1) if r['ot'] else A;C[r['y']:r['y']+A.shape[0],r['x']:r['x']+A.shape[1]]=A
# prázdná místa vyplní průměr, aby se do okrajů neprolínala černá
pr=BAR.sum(-1)==0;BAR[pr]=TMAVA
im=lambda A:Image.fromarray((np.clip(A,0,1)*255+.5).astype('u1'))
im(BAR**(1/2.2)).save(OUT+'/barva.jpg',quality=84,subsampling=0,optimize=True)
hr=.68-.15*MED_+.05*gaussian_filter(VYS,1);im(np.stack([AO,hr,MED_*.42],-1)).resize((V//2,V//2),Image.BOX).save(OUT+'/povrch.jpg',quality=84,subsampling=0,optimize=True)
g=gaussian_filter(VYS,.6);gy,gx=np.gradient(g);gx,gy=gx*S/4.65,gy*S/4.65;n=np.stack([-gx*.55,gy*.55,np.ones_like(gx)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);im(n*.5+.5).resize((V//2,V//2),Image.BOX).save(OUT+'/relief.jpg',quality=85,subsampling=0,optimize=True)
# ---- sítě
data={}
for j,ks in list(D.items())+[('sklo',SK)]:
    P,N,U,T=[],[],[],[];o=0
    for k in ks:
        t,_=troj(k);p=k.P.reshape(-1,3)/1000;nn=k.N.reshape(-1,3);uv=k.uv.reshape(-1,2)
        if not k.k.get('bez'):
            r=k.r;w,h=r['wh'];a=OKRAJ+uv[:,0]*(w-2*OKRAJ);b=OKRAJ+uv[:,1]*(h-2*OKRAJ);uv=np.stack([r['x']+b,r['y']+a] if r['ot'] else [r['x']+a,r['y']+b],-1)/V
        pou=np.unique(t);mp=np.full(len(p),-1);mp[pou]=np.arange(len(pou));P.append(p[pou]);N.append(nn[pou]);U.append(uv[pou]);T.append(mp[t]+o);o+=len(pou)
    # tečny pro reliéf: T jde doprava v obrázku, bitečna nahoru (glTF má v obrázku V dolů)
    pp,nn,uu,tt=np.vstack(P),np.vstack(N),np.vstack(U),np.vstack(T);tg=None
    if not ks[0].k.get('bez'):
        a,b,c=(pp[tt[:,i]]for i in range(3));ua,ub,uc=(uu[tt[:,i]]for i in range(3));e1,e2,d1,d2=b-a,c-a,ub-ua,uc-ua;f=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1];ff=np.where(abs(f)<1e-14,1,f)[:,None]
        tu=(e1*d2[:,1:]-e2*d1[:,1:])/ff;tv=(e2*d1[:,:1]-e1*d2[:,:1])/ff;ok=abs(f)>=1e-14;tu/=np.maximum(np.linalg.norm(tu,axis=1,keepdims=True),1e-12);A=np.zeros_like(pp);Bt=np.zeros_like(pp)
        for i in range(3):np.add.at(A,tt[ok,i],tu[ok]);np.add.at(Bt,tt[ok,i],tv[ok])
        nn=nn/np.linalg.norm(nn,axis=1,keepdims=True);A-=nn*(A*nn).sum(1,keepdims=True);l=np.linalg.norm(A,axis=1,keepdims=True);n0=np.cross(nn,np.where(abs(nn[:,:1])<.8,[[1.,0,0]],[[0,1.,0]]));A=np.where(l<1e-6,n0/np.linalg.norm(n0,axis=1,keepdims=True),A/np.maximum(l,1e-12))
        tg=np.c_[A,np.where((np.cross(nn,A)*-Bt).sum(1)<0,-1.,1.)]
    data[j]={'g':None if tg is None else tg.round(6).ravel().tolist(),'p':np.vstack(P).round(7).ravel().tolist(),'n':np.vstack(N).round(5).ravel().tolist(),'u':np.vstack(U).round(6).ravel().tolist(),'t':np.vstack(T).ravel().tolist()}
    print(j,o,'bodů',len(data[j]['t'])//3,'trojúhelníků')
json.dump(data,open(OUT+'/site.json','w'))
