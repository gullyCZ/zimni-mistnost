"""Rozloží povrch do jedné textury, nakreslí povrch podle fotek, spočítá stíny v koutech a uloží data pro sestav.mjs.
Použití: python3 textury.py <pracovní složka>. Štít a rukojeť mají jednu texturu, oska opakovanou dlaždici holého kovu a vlastní texturu stínů, červík malou vlastní texturu.  Potřebuje numpy, scipy, Pillow, rectpack, shapely, trimesh, embreex."""
import sys,json,numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates,distance_transform_edt
from scipy.spatial import cKDTree
from PIL import Image
from rectpack import newPacker,SORT_LSIDE
import tvar as t
from tvar import pi,ZK
OUT=sys.argv[1];V=4096;OKRAJ=10;rng=np.random.default_rng(12016);D=t.dily();HK={k:D.pop(k) for k in('cervik','oska')};KS=[k for ks in D.values() for k in ks]
# ---- rozložení do textury
def rozloz(S):
    p=newPacker(rotation=True,sort_algo=SORT_LSIDE)
    for i,k in enumerate(KS):
        k.o=k.uv.min(0);k.s=S*k.k.get('mira',1.);w,h=np.maximum(3,np.ceil(np.ptp(k.uv,0)*k.s)).astype(int)+2*OKRAJ;k.wh=(int(w),int(h));p.add_rect(*k.wh,i)
    p.add_bin(V,V);p.pack();q=p.rect_list();return q if len(q)==len(KS) else None
S=28.
while not(q:=rozloz(S)):S*=.99
print('texturních bodů na mm',round(S,2))
for _,x,y,w,h,i in q:
    k=KS[i];a=(k.uv-k.o)*k.s+OKRAJ;k.px=np.c_[x+a[:,1],y+a[:,0]] if (w,h)!=k.wh else np.c_[x+a[:,0],y+a[:,1]]
# ---- poloha a normála každého bodu textury
TYP=['patina','hrana','ruzice','celo','otvor','krouzek','zavit','vyvrt'];POS=np.zeros((V,V,3),'f4');NOR=np.zeros((V,V,3),'f4');KDO=np.full((V,V),-1,'i1');DIL=np.full((V,V),-1,'i1')
for n,k in enumerate(KS):
    A=k.px[k.T];ty=TYP.index(k.k.get('typ','patina'));di=list(D).index(k.k['d'])
    for T,a in zip(k.T,A):
        x0,y0=np.floor(a.min(0)-1.5).astype(int);x1,y1=np.ceil(a.max(0)+1.5).astype(int);X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));e1,e2=a[1]-a[0],a[2]-a[0];d=e1[0]*e2[1]-e1[1]*e2[0]
        if abs(d)<1e-9:continue
        p=np.stack([X+.5-a[0,0],Y+.5-a[0,1]]);b=(p[0]*e2[1]-p[1]*e2[0])/d;c=(e1[0]*p[1]-e1[1]*p[0])/d;w=np.stack([1-b-c,b,c],-1);m=(w>-1e-6).all(-1)
        if k.k.get('mira',1)<.5 or min(np.ptp(a,0))<3:m|=(np.abs(p[0]*e1[1]-p[1]*e1[0])/max(np.hypot(*e1),1e-9)<.8)&(w>-.05).all(-1)
        r,s=Y[m],X[m];POS[r,s]=w[m]@k.P[T];NOR[r,s]=w[m]@k.N[T];KDO[r,s]=ty;DIL[r,s]=di
plno=KDO>=0;I=distance_transform_edt(~plno,return_distances=False,return_indices=True);print('zaplněno',round(plno.mean(),2))
p=POS[plno];nn=NOR[plno];nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9;ty=KDO[plno];di=DIL[plno]
# ---- šum v prostoru, proto nemá švy ani se u pólů nemačká
def sum3(mm,na=7.,c=72):
    """náhodné pole se zrnem mm; dvě otočené dlaždice, aby se neopakovalo"""
    o=0
    for _ in range(2):
        f=gaussian_filter(rng.standard_normal((c,)*3),c/na/2.2,mode='wrap');f/=f.std();Q=np.linalg.qr(rng.standard_normal((3,3)))[0];o=o+map_coordinates(f,((p@Q/(mm*na)+rng.random(3))*c).T,order=1,mode='grid-wrap')
    return o/2**.5
nab=lambda x,a,b:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
j=sum3(.14,34,220);j2=sum3(.20,28,190);ji=sum3(.10,38,210);vel=sum3(9,5);str_=sum3(3.2,5)
# ---- odřené hrany
E=np.zeros(len(p));
def hr(d,w,s=1.):
    global E;E=np.maximum(E,s*np.exp(-(d/w)**2))
ob=lambda o:cKDTree(np.vstack([np.c_[np.interp(np.linspace(0,1,400),np.linspace(0,1,len(a)),a[:,0]),np.interp(np.linspace(0,1,400),np.linspace(0,1,len(a)),a[:,1])]for a in t.posun(o)]))
st=(di==0)&(p[:,2]<4)
for o,z,w,s in((1.85,2.95,.28,1.),(.06,1.25,.3,.75)):d=np.full(len(p),9.);d[st]=np.hypot(ob(o).query(p[st,:2])[0],p[st,2]-z);hr(d,w,s)
rz=np.hypot(p[:,0],p[:,1]);rx=np.hypot(p[:,1],p[:,2]-ZK)
for r,z,w,s,q in((13.2,t.RUZ-.2,.3,.9,0),(t.OTV+.08,t.RUZ-.08,.16,1.1,0),(t.OTV+.1,.1,.3,.8,0),(t.KR[0],0,.3,.8,0),(6.0,t.ZKK,.35,.9,1),(8.05,t.ZKK+.65,.3,.7,1),(t.RL,t.ZLH,.32,1,1),(t.RL-.05,t.ZLD+.15,.4,.8,1),(9.05,ZK-31.8,.7,.55,1)):d=np.full(len(p),9.);m=di==q;d[m]=np.hypot(rz[m]-r,p[m,2]-z);hr(d,w,s)
for r,x,w,s in((t.RE-.35,t.XT-.35,.5,.85),(t.RC,t.XC+.1,.35,.95)):d=np.full(len(p),9.);m=(di==1)&(rz>8.9);d[m]=np.hypot(rx[m]-r,p[m,0]-x);hr(d,w,s)
d=np.full(len(p),9.);m=(di==1)&(p[:,2]<20);d[m]=abs(np.hypot(p[m,0],p[m,2]-t.ZC)-t.DIRA)+9*(p[m,1]>-8.5);hr(d,.3,.5)
# ---- barva: tmavý podklad (nekov), na vystouplých místech obnažený světlý kov; neutrální podle fotky výrobce
lin=lambda c:(np.array(c)/255.)**2.2
TM,SV=lin((33,34,33)),lin((150,151,148));
zila=.72*np.exp(-(j/.45)**2)+.30*np.clip(j2,-2,2)+.16*np.clip(ji,-2,2);zd=.035*vel+.04*str_
pr=np.where(di==1,.62,.84);kov=nab(zila+zd+.42*E,pr-.52,pr+.50)
# v prohlubních barva drží
zl=(di==1)&(rz<10)&(p[:,2]>ZK-37.2)&(p[:,2]<ZK-33.1);kov[zl]*=.35;kov[ty==4]*=.15;kov[ty==5]=np.maximum(kov[ty==5],nab(zila[ty==5]+.55*E[ty==5],.25,1.05))
B=TM*(1+.16*np.clip(j2,-2,2))[:,None]*(1-kov[:,None])+SV*(1+.10*np.clip(ji,-2,2))[:,None]*kov[:,None];H=.75*nab(zila,.1,1.1)+.12*np.clip(ji,-2,2)*.5;DR=.38-.04*kov+.05*np.clip(j2,-2,2)*.5+.16*E;M=kov.copy()
# vršek růžice: černý, hladký, jemné stopy po opracování, odřená jen hrana otvoru
b=ty==3;st=np.sin(p[b]@[9.,31.,0]+1.2*sum3(1.2,6)[b])*.5+.5;o=nab(E[b]+.12*ji[b],.45,1.05);o[np.hypot(p[b,0],p[b,1])>11.5]*=.5;B[b]=lin((37,36,38))*(1+.10*st+.05*sum3(2.,5)[b])[:,None]*(1-o[:,None])+SV*o[:,None];M[b]=o;DR[b]=.40+.05*st;H[b]=.05*st
# závit v otvoru pro červík
b=ty==6;B[b]=lin((62,61,59))*(1+.10*ji[b])[:,None];M[b]=.7;DR[b]=.5;H[b]=2.4*(.5+.5*np.cos(2*pi*p[b,1]/t.SP+np.arctan2(p[b,2]-t.ZC,p[b,0])))
# vnitřek otvoru pro osku: surový odlitek
b=ty==7;B[b]=lin((74,71,66))*(1+.2*np.clip(j[b],-2,2))[:,None];M[b]=.7;DR[b]=.55;H[b]=.5*nab(j[b],-1,1)
# ---- stíny v koutech; díly se dají rozebrat, proto si každý stíní jen sám
import trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
def sit(ks,pos=(0,0,0)):
    P=[];T=[];n=0
    for k in ks:P.append(k.P+np.array(pos));T.append(k.T+n);n+=len(k.P)
    return np.vstack(P),np.vstack(T)
def spoj(*a):
    n=0;P=[];T=[]
    for q,r in a:P.append(q);T.append(r+n);n+=len(q)
    return RayMeshIntersector(trimesh.Trimesh(np.vstack(P),np.vstack(T),process=False))
SC={0:spoj(sit(D['stit'])),1:spoj(sit(D['klika']))};n=96;i=np.arange(n)+.5;f=i*pi*(1+5**.5);z=np.sqrt(1-i/n);c=np.sqrt(i/n)
AO=np.ones((V,V));Y,X=np.nonzero(plno);hru=(Y%8==1)&(X%8==1);ao=np.ones(len(p))
for q in(0,1):
    m=np.flatnonzero(hru&(di==q));
    N=nn[m];a=np.cross(N,np.where(abs(N[:,:1])<.8,[[1.,0,0]],[[0,1.,0]]));a/=np.linalg.norm(a,axis=1)[:,None];b=np.cross(N,a);r=(a[:,None]*(c*np.cos(f))[None,:,None]+b[:,None]*(c*np.sin(f))[None,:,None]+N[:,None]*z[None,:,None]).reshape(-1,3)
    h=SC[q].intersects_any(np.repeat(p[m]+N*.06,n,0),r).reshape(-1,n).mean(1);al=np.flatnonzero(di==q);d_,ii=cKDTree(np.c_[p[m],nn[m]*2]).query(np.c_[p[al],nn[al]*2],k=min(6,len(m)));w=1/(d_+.12)**2;ao[al]=1-(h[ii]*w).sum(1)/w.sum(1)
def mapa(a):
    o=np.zeros((V,V)+a.shape[1:],'f4');o[plno]=a;return o[I[0],I[1]]
BAR,KOV,DRS,VYS,STI=mapa(B),mapa(M),mapa(DR),mapa(H),mapa(ao);PO=mapa(p)
im=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1'))
im(BAR**(1/2.2)).save(OUT+'/barva.jpg',quality=88,subsampling=0,optimize=True);im(np.stack([STI,DRS,KOV],-1)).resize((V//2,V//2),Image.BOX).save(OUT+'/povrch.jpg',quality=88,subsampling=0,optimize=True)
del BAR,KOV,DRS,STI,B,M,DR,H,ao,POS,NOR,j,j2,ji,vel,str_,E,kov,zila,nn  # velká pole, dál nejsou potřeba
# reliéf: sklon výšky podle skutečné vzdálenosti sousedních bodů, hloubka 0,06 mm
g=gaussian_filter(VYS,1.2)*.06;gy,gx=np.gradient(g);ly=np.linalg.norm(np.gradient(PO,axis=0),axis=-1);lx=np.linalg.norm(np.gradient(PO,axis=1),axis=-1);ok=distance_transform_edt(plno)>1.5;ok=ok[...] ;mn=.35/S;gx=np.where(ok,gx/np.maximum(lx,mn),0);gy=np.where(ok,gy/np.maximum(ly,mn),0);gx,gy=np.clip(gx,-.9,.9),np.clip(gy,-.9,.9)
N=np.stack([-gx,gy,np.ones_like(gx)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True);im(N*.5+.5).resize((V//2,V//2),Image.BOX).save(OUT+'/relief.jpg',quality=88,subsampling=0,optimize=True)
del PO,VYS,g,gx,gy,lx,ly,N,I,p,plno
# ---- sítě: body, normály, uv, tečny (bitečna v obrázku nahoru)
def sit_dilu(d,ks,uv,dalsi=None):
    P,N,U,T,Q=[],[],[],[],[];o=0
    for k in ks:P.append(k.P/1000);N.append(k.N);U.append(uv(k));T.append(k.T+o);o+=len(k.P);Q.append(dalsi(k) if dalsi else U[-1])
    P,N,U,T,Q=map(np.vstack,(P,N,U,T,Q));N/=np.linalg.norm(N,axis=1)[:,None];po=np.unique(T);mp=np.full(len(P),-1);mp[po]=np.arange(len(po));P,N,U,Q,T=P[po],N[po],U[po],Q[po],mp[T]
    a,b,c=(P[T[:,i]]for i in range(3));ua,ub,uc=(U[T[:,i]]for i in range(3));e1,e2,d1,d2=b-a,c-a,ub-ua,uc-ua;f=d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1];ok=abs(f)>1e-14;f=np.where(ok,f,1)[:,None];tu=(e1*d2[:,1:]-e2*d1[:,1:])/f;tv=(e2*d1[:,:1]-e1*d2[:,:1])/f;A=np.zeros_like(P);Bt=np.zeros_like(P);ar=np.linalg.norm(np.cross(e1,e2),axis=1)[:,None]
    for i in range(3):np.add.at(A,T[ok,i],(tu*ar)[ok]);np.add.at(Bt,T[ok,i],(tv*ar)[ok])
    A-=N*(A*N).sum(1,keepdims=True);l=np.linalg.norm(A,axis=1,keepdims=True);z0=np.cross(N,np.where(abs(N[:,:1])<.8,[[1.,0,0]],[[0,1.,0]]));A=np.where(l<1e-12,z0/np.linalg.norm(z0,axis=1,keepdims=True),A/np.maximum(l,1e-20));g=np.c_[A,np.where((np.cross(N,A)*-Bt).sum(1)<0,-1.,1.)]
    print(d,len(P),'bodů',len(T),'trojúhelníků');o={'p':P.round(7).ravel().tolist(),'n':N.round(5).ravel().tolist(),'u':U.round(6).ravel().tolist(),'g':g.round(6).ravel().tolist(),'t':T.ravel().tolist()}
    if dalsi:o['u1']=Q.round(6).ravel().tolist()
    return o
data={d:sit_dilu(d,ks,lambda k:k.px/V) for d,ks in D.items()}
# ---- holý kov: opakovaná dlaždice 32 x 16 mm podle fotek osky: matný válcovaný povrch, krátké zrno podél, drobné vrypy
DW,DH=2048,1024;BMM=DW/t.KOVX;FX,FY=np.meshgrid(np.fft.fftfreq(DW)*BMM,np.fft.fftfreq(DH)*BMM)
def zrno(podel,napric):
    """periodický šum se zrnem dané délky a šířky v mm"""
    q=np.fft.ifft2(np.fft.fft2(rng.standard_normal((DH,DW)))*np.exp(-2*(pi*FX*podel/2.5)**2-2*(pi*FY*napric/2.5)**2)).real;return q/q.std()
z1,z2,z3,z4=zrno(.26,.085),zrno(.8,.15),zrno(.06,.05),zrno(5,2.2)
VR=np.zeros((DH,DW));yy,xx=np.mgrid[0:DH,0:DW]
for _ in range(34):   # vrypy: krátké, většinou šikmé, různě hluboké
    x0,y0=rng.random(2)*[DW,DH];uh=rng.choice([-1,1])*rng.uniform(.25,1.2);dl=rng.uniform(.25,1.1)*BMM;si=rng.uniform(.012,.03)*BMM;dx=(xx-x0+DW/2)%DW-DW/2;dy=(yy-y0+DH/2)%DH-DH/2;po=dx*np.cos(uh)+dy*np.sin(uh);na_=-dx*np.sin(uh)+dy*np.cos(uh);VR=np.maximum(VR,rng.uniform(.35,1)*np.exp(-(na_/si)**2)*np.clip(1.5-abs(po)/(dl/2)*1.5,0,1))
KH=.0052*z1+.0020*z2+.0026*z3-.016*VR       # výška v mm
gx=(np.roll(KH,-1,1)-np.roll(KH,1,1))*BMM/2;gy=(np.roll(KH,-1,0)-np.roll(KH,1,0))*BMM/2;N=np.stack([-gx,gy,np.ones_like(gx)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True);im(N*.5+.5).save(OUT+'/kov-relief.png',optimize=True);print('kov: bodů na mm',BMM,'sklon',np.hypot(gx,gy).std().round(3))
KB=lin((212,212,210))*(1+.11*z1+.05*z2+.05*z3+.03*z4+.10*np.clip(VR,0,1))[...,None]*(1-.10*np.clip(-z1-1.5,0,2))[...,None];im(KB**(1/2.2)).save(OUT+'/kov-barva.jpg',quality=94,subsampling=0,optimize=True)
im(np.stack([np.ones_like(z1),.46+.06*z1+.03*z2+.03*z3+.02*z4-.12*VR,np.ones_like(z1)],-1)).save(OUT+'/kov-povrch.jpg',quality=92,subsampling=0,optimize=True)
# malá textura pro jeden díl: rozloží ho do čtverce a vrátí polohy, druhy ploch a stíny v koutech
n=96;i=np.arange(n)+.5;f=i*pi*(1+5**.5);z=np.sqrt(1-i/n);c=np.sqrt(i/n)
def maly(ks,W,s):
    while True:
        p_=newPacker(rotation=True,sort_algo=SORT_LSIDE)
        for i,k in enumerate(ks):
            k.o=k.uv.min(0);w,h=np.maximum(2,np.ceil(np.ptp(k.uv,0)*s)).astype(int)+6;k.wh=(int(w),int(h));p_.add_rect(*k.wh,i)
        p_.add_bin(W,W);p_.pack();q=p_.rect_list()
        if len(q)==len(ks):break
        s*=.98
    A=np.ones((W,W));PP=np.zeros((W,W,3));TT=np.full((W,W),'',dtype='U8');Z=np.zeros((W,W),bool);R_=spoj(sit(ks))
    for _,x,y,w,h,i in q:k=ks[i];a=(k.uv-k.o)*s+3;k.px=np.c_[x+a[:,1],y+a[:,0]] if (w,h)!=k.wh else np.c_[x+a[:,0],y+a[:,1]]
    for k in ks:
        for T in k.T:
            a=k.px[T];x0,y0=np.floor(a.min(0)-1).astype(int);x1,y1=np.ceil(a.max(0)+1).astype(int);X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));e1,e2=a[1]-a[0],a[2]-a[0];d=e1[0]*e2[1]-e1[1]*e2[0]
            if abs(d)<1e-9:continue
            u=np.stack([X+.5-a[0,0],Y+.5-a[0,1]]);b=(u[0]*e2[1]-u[1]*e2[0])/d;c_=(e1[0]*u[1]-e1[1]*u[0])/d;w=np.stack([1-b-c_,b,c_],-1);m=(w>-.02).all(-1)
            if not m.any():w=np.array([[1,1,1]])/3;r_,s_=[int(a[:,1].mean())],[int(a[:,0].mean())]
            else:w=np.clip(w[m],0,1);w/=w.sum(1)[:,None];r_,s_=Y[m],X[m]
            pp=w@k.P[T];nn_=w@k.N[T];nn_/=np.linalg.norm(nn_,axis=1)[:,None];a=np.cross(nn_,np.where(abs(nn_[:,:1])<.8,[[1.,0,0]],[[0,1.,0]]));a/=np.linalg.norm(a,axis=1)[:,None];b=np.cross(nn_,a)
            o=np.zeros(len(pp))
            for j0 in range(0,len(pp),4000):
                v=slice(j0,j0+4000);rr=(a[v][:,None]*(c*np.cos(f))[None,:,None]+b[v][:,None]*(c*np.sin(f))[None,:,None]+nn_[v][:,None]*z[None,:,None]).reshape(-1,3);o[v]=1-R_.intersects_any(np.repeat(pp[v]+nn_[v]*.03,n,0),rr).reshape(-1,n).mean(1)
            A[r_,s_]=o;PP[r_,s_]=pp;TT[r_,s_]=k.k.get('typ','');Z[r_,s_]=True
    I_=distance_transform_edt(~Z,return_distances=False,return_indices=True);g_=lambda q:q[I_[0],I_[1]];print('malá textura: bodů na mm',round(s,1));return gaussian_filter(g_(A),.7),g_(PP),g_(TT)
A_,_,_=maly(HK['oska'],1024,12.);im(A_).save(OUT+'/kov-stiny.png',optimize=True);data['oska']=sit_dilu('oska',HK['oska'],lambda k:k.k['kov'],lambda k:k.px/1024)
# ---- červík podle fotek: hladká černěná ocel, teplé odlesky, odřené vrcholy závitu a hrany, jemné stopy po soustružení
WC=1024;A_,P_,T_=maly(HK['cervik'],WC,48.);ra=np.hypot(P_[...,0],P_[...,2]);y_=P_[...,1];uh=np.arctan2(P_[...,2],P_[...,0]);sv=gaussian_filter(rng.standard_normal((WC,WC)),5);sv/=sv.std();jm=gaussian_filter(rng.standard_normal((WC,WC)),1.1);jm/=jm.std()
OD=np.zeros((WC,WC));OD=np.maximum(OD,.85*np.exp(-((ra-t.RCE)/.06)**2)*((T_=='vrchol')|(T_=='bok')));OD=np.maximum(OD,.9*np.exp(-(np.hypot(ra-t.CEL,y_)/.07)**2));OD=np.maximum(OD,.6*np.exp(-(np.hypot(ra-t.RD,y_-t.DC+.05)/.10)**2));OD=np.clip(OD*(.75+.30*sv)+.0*jm,0,1)
st_=np.sin(np.where(np.isin(T_,['ukos']),ra*70,y_*70)+.8*sv)*np.isin(T_,['ukos','cipek']);CB=lin((74,66,61))*(1+.07*sv+.03*jm+.05*st_)[...,None]*(1-OD[...,None])+lin((150,144,138))*OD[...,None];b=T_=='imbus';CB[b]*=.8
im(CB**(1/2.2)).save(OUT+'/cervik-barva.jpg',quality=94,subsampling=0,optimize=True);im(np.stack([A_,.33+.03*sv+.02*jm+.05*st_+.05*OD,np.ones_like(A_)],-1)).save(OUT+'/cervik-povrch.jpg',quality=94,subsampling=0,optimize=True)
data['cervik']=sit_dilu('cervik',HK['cervik'],lambda k:k.px/WC)
json.dump(data,open(OUT+'/site.json','w'));json.dump({'cervik':[0,t.YC/1000,t.ZC/1000],'oska':[0,0,t.ZO/1000]},open(OUT+'/umisteni.json','w'))
