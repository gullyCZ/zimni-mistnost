"""Tvar světla Rabalux 8271 Oslo. Míry v mm, osy podle glTF: X do strany, Y nahoru, Z od zdi do místnosti.
Počátek je střed nástěnné destičky na zdi. Z výkresu: 280 od zdi, výška 265, klobouk 240. Ostatní je odhad z fotky a z montážního návodu.
Každý kus povrchu je mřížka bodů s vlastním obdélníkem v textuře."""
import numpy as np
AX=160.                 # osa klobouku od zdi = 280 - 240/2
SPODEK=-205.            # nejnižší bod skla, horní okraj stuhy je +60, dohromady 265
RSKLA=72.5
pi=np.pi
def oblouk(cx,cy,r,a0,a1,n):
    a=np.radians(np.linspace(a0,a1,n+1));return[(cx+r*np.cos(t),cy+r*np.sin(t))for t in a]
def hladce(p,n=6):
    p=np.array(p,float);q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(q)-2):
        a,b,c,d=q[i-1:i+3]
        for k in range(n):
            t=k/n;o.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return o+[tuple(p[-1])]
class Kus:
    """mřížka P[v,u,3], N[v,u,3]; mm = délky (u,v) pro texturu; druh: valec | kruh | pas; tahy = směr škrábanců; hrany = kde se kov odřel (v mm podél v)"""
    def __init__(s,P,N,mm,druh,tahy,hrany=(),mira=1.,uv=None,wrap=False,**k):s.P,s.N,s.mm,s.druh,s.tahy,s.hrany,s.mira,s.uv,s.wrap=P,N,mm,druh,tahy,hrany,mira,uv,wrap;s.k=k
def rotace(prof,seg,osa='y',stred=(0,0,AX),tahy='u',hrany=(),kruh=False,mira=1.,**k):
    """prof = [(poloměr, výška)] tak, aby povrch koukal vlevo od směru profilu ven"""
    p=np.array(prof,float);d=np.gradient(p,axis=0) if len(p)>2 else np.repeat(p[1:]-p[:1],2,0)
    d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-9);nr,nh=d[:,1],-d[:,0]
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];a=np.linspace(0,2*pi,seg+1);co,si=np.cos(a),np.sin(a);co[-1],si[-1]=co[0],si[0]
    r=p[:,:1];h=np.repeat(p[:,1:],seg+1,1);e=np.array(stred,float)
    def slozit(R,H):
        return np.stack([R*si,H,R*co],-1) if osa=='y' else np.stack([R*co,R*si,H],-1)
    P=slozit(r,h)+e;N=slozit(nr[:,None],np.repeat(nh[:,None],seg+1,1))
    if kruh:
        # rozvinutí do roviny: vzdálenost od středu po povrchu
        q=s+p[0,0] if p[-1,0]>p[0,0] else s[-1]-s+p[-1,0]
        m=q.max();uv=np.stack([.5+.5*(q[:,None]/m)*co,.5+.5*(q[:,None]/m)*si],-1);return Kus(P,N,(2*m,2*m),'kruh',tahy,hrany,mira,uv,smer=p[-1,0]>p[0,0],q0=q.min(),**k)
    uv=np.stack(np.broadcast_arrays(np.linspace(0,1,seg+1)[None,:],(s/s[-1])[:,None]),-1)
    return Kus(P,N,(2*pi*p[:,0].max(),s[-1]),'valec',tahy,hrany,mira,uv,wrap=True,**k)
# ---- stuha: přední hrana odečtená z fotky a promítnutá do svislé roviny (Z, Y)
STOPA=[(107.4,-34.1),(97.8,-38.2),(86.8,-43.1),(77.3,-46.7),(70.1,-47.5),(62.1,-46.9),(54,-44.9),(45.8,-40.4),(37.6,-32.1),(31.5,-20),(28.3,-4.4),(28,4.1),(29,15.4),(32.5,28.1),(38.5,42.6),(45.6,52.2),(55,58),(65.1,60.4),(73.1,60.7),(81,59.9),(86.8,58.3),(94.5,54.5),(102.2,50.2),(109.8,43.9),(117.3,37.3),(124.7,31.3),(132.1,27.2),(139.5,24.7),(146.7,22.7),(153.9,21.9),(161.1,21.3),(167.1,21.2),(173.1,21.9),(178.7,23.6),(185.6,27.1),(189,32.2),(189.7,37.3),(188.3,41.9),(183.9,46.1),(179.7,48.5)]
SIRKA,TL=15.,2.
def stuha():
    from scipy.interpolate import splprep,splev
    q=np.array(STOPA);y=q[:,1];y=np.where(y>21.3,22.2+(y-21.3)*(59-22.2)/(60.7-21.3),y+.9*(y+47.5)/68.8);q=np.c_[np.maximum(q[:,0],28),y]
    tck,_=splprep(q.T,s=6);u=np.linspace(-.012,1.008,2000);c=np.array(splev(u,tck)).T
    c[:,0]=np.maximum(c[:,0],28.);c[:,1]=np.minimum(c[:,1],59.)
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]
    # body hustěji v obloucích
    d=np.gradient(c,L,axis=0);kr=np.linalg.norm(np.gradient(d,L,axis=0),axis=1);w=np.r_[0,np.cumsum(np.diff(L)*(.25+np.sqrt(np.convolve(kr,np.ones(25)/25,'same')[1:])*2.2))]
    n=84;l=np.interp(np.linspace(0,w[-1],n+1),w,L);l=np.sort(np.r_[l,[1,2.5,4.5,L[-1]-1,L[-1]-2.5,L[-1]-4.5]])
    C=np.c_[np.interp(l,L,c[:,0]),np.interp(l,L,c[:,1])];D=np.c_[np.interp(l,L,d[:,0]),np.interp(l,L,d[:,1])];D/=np.linalg.norm(D,axis=1,keepdims=True)
    n2=np.c_[-D[:,1],D[:,0]]   # kolmo k pásu
    kon=np.minimum(l,L[-1]-l);b=SIRKA/2*np.where(kon<6,np.sqrt(np.clip(1-(1-kon/6)**2,.06,1)),1)   # zaoblené konce
    f=.45  # sražení hran
    def pas(sg):
        x=np.stack([-b,-b+f,b-f,b],1);o=np.array([-f,0,0,-f])+TL/2
        if sg<0:x=x[:,::-1]
        P=np.stack([x,C[:,1,None]+sg*n2[:,1,None]*o,C[:,0,None]+sg*n2[:,0,None]*o],-1)
        nn=np.array([.6,0,0,.6])*np.array([-1,0,0,1])*(1 if sg>0 else -1);N=np.stack([np.broadcast_to(nn,x.shape),sg*np.repeat(n2[:,1:],4,1),sg*np.repeat(n2[:,:1],4,1)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True)
        uv=np.stack(np.broadcast_arrays((x-x.min())/SIRKA*1.,(l/L[-1])[:,None]),-1);uv[...,0]=.5+x/SIRKA
        return Kus(P[:,::-1],N[:,::-1],(SIRKA,L[-1]),'pas','v',(),1.,uv[:,::-1])
    def bok(sg):
        x=sg*b;o=np.array([-(TL/2-f),TL/2-f])
        P=np.stack([np.repeat(x[:,None],2,1),C[:,1,None]+n2[:,1,None]*o,C[:,0,None]+n2[:,0,None]*o],-1);N=np.zeros_like(P);N[...,0]=sg
        uv=np.stack(np.broadcast_arrays(np.array([0,1.])[None],(l/L[-1])[:,None]),-1)
        return Kus(P[:,::-sg],N,(TL-2*f,L[-1]),'pas','v',(),.6,uv[:,::-sg],odreno=.9)
    ks=[pas(1),pas(-1),bok(1),bok(-1)]
    for i,sg in((0,-1),(-1,1)):   # čela konců
        t=D[i]*sg;P=np.array([[[z*w,C[i,1]+n2[i,1]*k,C[i,0]+n2[i,0]*k]for z in(-1,1)]for k,w in((-TL/2,b[i]-f),(-TL/2+f,b[i]),(TL/2-f,b[i]),(TL/2,b[i]-f))]);N=np.zeros_like(P);N[...,1]=t[1];N[...,2]=t[0]
        ks.append(Kus(P,N,(4,TL),'pas','v',(),1.,np.array([[[0,v],[1,v]]for v in(0,.225,.775,1.)]),odreno=.9))
    return ks
def matice():
    """uzavřená matice, osa +Y, dosedá na y = 0"""
    R=4.2;ks=[];a=np.radians(np.arange(7)*60);y=[0,3.1]
    for i in range(6):
        p=np.array([[[R*np.sin(t),h,R*np.cos(t)]for t in(a[i],a[i+1])]for h in y]);m=(a[i]+a[i+1])/2;N=np.zeros_like(p);N[...,0]=np.sin(m);N[...,2]=np.cos(m)
        ks.append(Kus(p,N,(R,3.1),'pas','u',(),1.,np.array([[[i/6,0],[(i+1)/6,0]],[[i/6,1],[(i+1)/6,1.]]]),skup='sestihran',cele=(6*R,3.1),odreno=.1))
    # horní plocha šestihranu až do rohů, čepička na ní stojí
    p=np.array([[[r*np.sin(t),3.1,r*np.cos(t)]for t in a]for r in(2.6,R)]);N=np.zeros_like(p);N[...,1]=1
    ks.append(Kus(p,N,(6*R,R-2.6),'pas','u',(),1.,np.array([[[i/6,v]for i in range(7)]for v in(0,1.)]),odreno=.35))
    ks.append(rotace([(3.3,3.1),(3.2,3.5),(3.1,3.8)]+oblouk(0,3.8,3.1,0,90,6),20,stred=(0,0,0),kruh=True,tahy='nahodne',mira=1.3,odreno=.1));return ks
def sroubek():
    """půlkulatá hlava s křížovou drážkou, osa +Y"""
    return[rotace([(3.7,0),(3.7,.8),(3.35,1.6),(2.5,2.25),(1.3,2.6),(0,2.7)],20,stred=(0,0,0),kruh=True,mira=1.8,kriz=True,odreno=-.15)]
def zavit(r0=12.2,r1=13.35,s=3.63,y0=-86.6,y1=-67.5,nu=36,nv=44):
    """kovová vložka se závitem E27, rozměry závitu jsou odhad; na koncích závit plynule mizí"""
    a=np.linspace(0,2*pi,nu+1);y=np.linspace(y0,y1,nv+1);A,Y=np.meshgrid(a,y);m=np.clip(np.minimum(Y-y0,y1-Y)/2.2,0,1);m=m*m*(3-2*m);f=2*pi*Y/s-A
    c=(r1-r0)/2;R=r1-c*m*(1+np.cos(f));dA=-c*m*np.sin(f);dY=c*m*np.sin(f)*2*pi/s-c*np.gradient(m,y,axis=0)*(1+np.cos(f))
    P=np.stack([R*np.sin(A),Y,AX+R*np.cos(A)],-1);P[:,-1]=P[:,0]
    N=-np.stack([np.sin(A)-dA/R*np.cos(A),-dY,np.cos(A)+dA/R*np.sin(A)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True)
    return Kus(P,N,(2*pi*r1,y1-y0),'valec','u',(),.8,np.stack(np.broadcast_arrays((a/(2*pi))[None],((y-y0)/(y1-y0))[:,None]),-1),wrap=True,barva='mosaz')
def dily():
    """název dílu -> kusy povrchu"""
    d={}
    d['desticka']=[rotace([(55.6,0),(55.6,1.6),(55.1,2)],72,'z',(0,0,0),hrany=(1,),rev=1),
        rotace([(55.1,2),(54.8,22.5)]+oblouk(50.3,22.5,4.5,10,90,6),72,'z',(0,0,0),hrany=(20.5+4,),rev=1),
        rotace([(50.3,27),(47,27),(40,27),(20,27),(0,27)],72,'z',(0,0,0),kruh=True,tahy='nahodne',hrany=('okraj',),rev=1)]
    d['tyc']=[rotace([(6.1,26.9),(6.1,155)],28,'z',(0,0,0),tahy='v',rev=1,odreno=.05)]
    d['stuha']=stuha()
    d['telo']=[rotace([(9.2,-6.5),(9.1,-3),(9.1,12)]+hladce([(9.1,12.5),(8.4,14.6),(7.2,16.2),(6.4,18.2),(4.6,20.2),(2.6,21.1),(0,21.2)],3),36,hrany=(16,)),
        rotace([(14.2,-15),(14.7,-14.6),(14.7,-9)]+oblouk(12.7,-9,2,10,90,4)+oblouk(11,-4.9,2.1,270,200,4),40,hrany=(7,)),
        rotace([(30,-47),(31.1,-47),(31.2,-46.4),(30.6,-43.6),(29.5,-41)]+hladce([(29.2,-40),(28.2,-35.6),(26.5,-28.9),(23.6,-22.7),(19.6,-17.7),(14,-15)],2),56,hrany=(2,6)),
        rotace([(27.3,-83),(27.3,-46.5)],56,hrany=()),
        rotace([(26.2,-47),(30,-47)],56,rev=1,mira=.5),
        rotace([(0,-55),(12,-55),(26.3,-55),(26.3,-101)],40,mira=.45,temne=1)]
    top=hladce([(29,-100.2),(40,-104.6),(52,-109),(64,-113.3)],2)+[(65.6,-114),(66.3,-115),(66.4,-116.2)]+hladce([(67.6,-116.9),(80,-120.6),(100,-128),(112,-132.8),(118.6,-135.6)],2)
    spod=[(a-.25,b-1.) for a,b in top];spod=[(26.2,-101),(28.6,-101.2)]+spod[1:-1]+[(119,-136.6)]
    d['klobouk']=[rotace([(28.2,-102),(30,-102),(30,-83.4)]+oblouk(28.6,-83,1.4,0,90,4)+[(27.3,-81.6)],56,hrany=(20.5,)),
        rotace(top[::-1],104,kruh=True,tahy='klobouk',hrany=('schod','okraj')),
        rotace([(118.4,-137),(119.4,-137.5),(120,-136.8),(119.8,-136),(118.6,-135.6)],104,odreno=.8,zkrat=.45),
        rotace(spod,56,kruh=True,tahy='klobouk',mira=.45,temne=1),
        # držák skla: vnější límec, vnitřní límec a tři úchytky
        rotace([(81.2,-122.3),(81.2,-132),(82,-132),(82,-122.6)],64,mira=.4,zkrat=.7,temne=1),
        rotace([(65.2,-114),(65.2,-127),(66,-127),(66,-116.5)],56,mira=.4,temne=1)]
    for k in range(3):
        a0=2*pi*k/3+pi/3;ks=[]
        t=np.linspace(-.085,.085,4)+a0;R=[74.5,81.3];Y=[-130.4,-131.8]
        g=lambda r,y:np.array([[r*np.sin(q),y,AX+r*np.cos(q)]for q in t])
        for A,B,n in((g(R[0],Y[1]),g(R[1],Y[1]),(0,-1,0)),(g(R[1],Y[0]),g(R[0],Y[0]),(0,1,0)),(g(R[0],Y[0]),g(R[0],Y[1]),None)):
            P=np.stack([A,B]);N=np.zeros_like(P)
            if n:N[:]=n
            else:N[...,0]=-np.sin(t);N[...,2]=-np.cos(t)
            d['klobouk'].append(Kus(P,N,(14,7),'pas','u',(),.5,np.stack(np.broadcast_arrays(np.linspace(0,1,4)[None],np.array([0,1.])[:,None]),-1),temne=1))
    d['matice']=matice();d['sroubek']=sroubek()
    d['objimka']=[rotace([(0,-68),(5,-68),(14,-68)],32,mira=.6,barva='bakelit'),zavit(),
        rotace([(0,-70.3),(1.6,-70.2),(3,-69.7),(3.8,-69),(4,-67.9)],20,kruh=True,mira=1.2,barva='mosaz'),
        rotace([(12.9,-86.6),(14.2,-86.9),(14.3,-90),(14.9,-90.6),(17.6,-90.6),(18.6,-89.6),(18.6,-56)],40,mira=.6,barva='bakelit')]
    return d
def sklo():
    """koule a nahoře lem se třemi výřezy pro úchytky; jedna plocha, tenké sklo podle KHR_materials_transmission"""
    ys=SPODEK+RSKLA;p=[(RSKLA*np.sin(t),ys-RSKLA*np.cos(t))for t in np.radians(np.linspace(0,90,19))]+[(72.5,-127.4)]
    ks=[rotace(p,64,bez=1)]
    R0,R1,Y0,Y1=72.5,79.8,-127.4,-124.4;m=20
    for k in range(3):
        s=2*pi*k/3;t=np.linspace(s+.11,s+2*pi/3-.11,m)
        ring=lambda r,y:np.stack([r*np.sin(t),np.full(m,y),AX+r*np.cos(t)],-1)
        def pl(A,B,n):
            P=np.stack([A,B]);N=np.zeros_like(P)
            if isinstance(n,str):f=1 if n=='ven' else -1;N[...,0]=f*np.sin(t);N[...,2]=f*np.cos(t)
            else:N[:]=n
            ks.append(Kus(P,N,(1,1),'pas','u',bez=1,uv=np.zeros(P.shape[:2]+(2,))))
        pl(ring(R0,Y0),ring(R1,Y0),(0,-1,0));pl(ring(R1,Y0),ring(R1,Y1),'ven');pl(ring(R1,Y1),ring(R0,Y1),(0,1,0));pl(ring(R0,Y1),ring(R0,Y0),'dovnitr')
        for q,f in((t[0],-1),(t[-1],1)):
            z=lambda r,y:[r*np.sin(q),y,AX+r*np.cos(q)];P=np.array([[z(R0,Y0),z(R1,Y0)],[z(R0,Y1),z(R1,Y1)]]);N=np.zeros_like(P);N[...,0]=f*np.cos(q);N[...,2]=-f*np.sin(q);ks.append(Kus(P,N,(1,1),'pas','u',bez=1,uv=np.zeros((2,2,2))))
    return ks
def troj(k):
    """trojúhelníky mřížky, otočené tak, aby líc souhlasil s normálami; prázdné (ve středu kruhu) se vynechají"""
    v,u=k.P.shape[:2];i=np.arange(v*u).reshape(v,u);a,b,c,d=i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]
    T=np.concatenate([np.stack([a,b,c],-1).reshape(-1,3),np.stack([a,c,d],-1).reshape(-1,3)]);P=k.P.reshape(-1,3);N=k.N.reshape(-1,3)
    n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);T=T[np.linalg.norm(n,axis=1)>1e-6];n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    s=(n*N[T].sum(1)).sum(1)
    if (s<0).mean()>.5:T=T[:,[0,2,1]];s=-s
    return T,(s<0).sum()
