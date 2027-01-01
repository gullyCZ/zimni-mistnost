"""Tvar kliky Cobra Hamburg BB90. Míry v mm, osy podle glTF: X doprava (kam míří rukojeť), Y nahoru, Z od dveří do místnosti.
Počátek je v ose kliky na ploše dveří. Z výkresu: štít 220 x 40 x 3, šrouby 200 od sebe a 67 nad osou, klíčový otvor 90 pod osou,
konec rukojeti 18, vyložení 63 od štítu. Změřeno: celá délka 125, délka osky 115, otvor v krku hluboký 39. Strana osky 7,5 je určená mezi změřenými 7 a 8. Ostatní je odhad z fotek, je v odhady.json.
Kus = síť s vlastním rozvinutím do roviny (uv v mm)."""
import numpy as np
from shapely.geometry import Polygon,box
from shapely import constrained_delaunay_triangles as cdt
pi=np.pi
L=3.                          # líc štítu
ZK=55.                        # střed koule nad dveřmi = 3 + 63 - 11
RK=11.
HORE,DOLE=77.,-143.           # konce štítu
RUZ=9.6                       # vršek růžice, na něj dosedá límec
OTV=10.1                      # otvor růžice
# ---- oska a otvor pro ni
CT,DO=7.5,115.                # strana čtyřhranu, délka
DVERE=40.                     # tloušťka dveří, zatím odhad; oska sahá do obou klik stejně
ZO=(DO-DVERE)/2               # konec osky v rukojeti
ZKK=ZK-53.5;HL=39.            # konec krku a hloubka otvoru od něj
CO,RV=CT/2+.075,4.58          # otvor: půlka čtverce s vůlí, poloměr vývrtu
class Kus:
    def __init__(s,P,N,uv,T,**k):s.P,s.N,s.uv,s.T,s.k=np.asarray(P,float),np.asarray(N,float),np.asarray(uv,float),np.asarray(T,int),k
def srovnej(P,N,T):
    """otočí trojúhelníky podle normál a zahodí prázdné"""
    c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);ok=np.linalg.norm(c,axis=1)>1e-7;T,c=T[ok],c[ok];f=(c*N[T].sum(1)).sum(1)<0;T=T.copy();T[f]=T[f][:,[0,2,1]];return T
def mriz(P,N,uv,**k):
    v,u=P.shape[:2];i=np.arange(v*u).reshape(v,u);a,b,c,d=i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]
    T=np.concatenate([np.stack([a,b,c],-1).reshape(-1,3),np.stack([a,c,d],-1).reshape(-1,3)]);P,N,uv=P.reshape(-1,3),N.reshape(-1,3),uv.reshape(-1,2);return Kus(P,N,uv,srovnej(P,N,T),**k)
def obl(cx,cy,r,a0,a1,n):
    a=np.radians(np.linspace(a0,a1,n+1));return[(cx+r*np.cos(t),cy+r*np.sin(t),np.cos(t),np.sin(t))for t in a]
def usek(*b):
    """rovné úseky profilu s vlastní normálou (ostré hrany)"""
    o=[]
    for (a,c),(d,e) in zip(b[:-1],b[1:]):l=np.hypot(d-a,e-c);n=((e-c)/l,-(d-a)/l);o.append([(a,c,*n),(d,e,*n)])
    return o
def rotace(prof,seg,osa,ven=1,**k):
    """prof = [(poloměr, poloha na ose, normála r, normála osa)]"""
    p=np.array(prof,float);a=np.linspace(0,2*pi,seg+1);c,s=np.cos(a),np.sin(a);c[-1],s[-1]=c[0],s[0];r,h,nr,nh=(p[:,i:i+1]for i in range(4));nr,nh=nr*ven,nh*ven
    f=(lambda R,H:np.stack([R*c,R*s,np.repeat(H,seg+1,1)],-1)) if osa=='z' else (lambda R,H:np.stack([np.repeat(H,seg+1,1),R*c,R*s],-1))
    l=np.r_[0,np.cumsum(np.hypot(*np.diff(p[:,:2],axis=0).T))];R=max(p[:,0]);uv=np.stack(np.broadcast_arrays((a*R)[None],l[:,None]),-1);return mriz(f(r,h),f(nr,nh),uv,**k)
# ---- štít
RO,YO=15.35,61.65             # oblouk na konci
def obrys():
    """úseky obrysu proti směru hodin: [body, normály]; horní polovina se zrcadlí dolů kolem středu štítu"""
    S=(HORE+DOLE)/2;t=np.radians(np.linspace(0,180,33));o=[]
    o.append(([(20,2*S-60.7),(20,60.7)],[(1,0)]*2));o.append(([(20,60.7),(RO,60.7)],[(0,1)]*2))
    o.append(([(RO,60.7)]+[(RO*np.cos(q),YO+RO*np.sin(q))for q in t]+[(-RO,60.7)],[(1,0)]+[(np.cos(q),np.sin(q))for q in t]+[(-1,0)]))
    o.append(([(-RO,60.7),(-20,60.7)],[(0,1)]*2));o.append(([(-20,60.7),(-20,2*S-60.7)],[(-1,0)]*2))
    o.append(([(-20,2*S-60.7),(-RO,2*S-60.7)],[(0,-1)]*2))
    o.append(([(-RO,2*S-60.7)]+[(-RO*np.cos(q),2*S-YO-RO*np.sin(q))for q in t]+[(RO,2*S-60.7)],[(-1,0)]+[(-np.cos(q),-np.sin(q))for q in t]+[(1,0)]))
    o.append(([(RO,2*S-60.7),(20,2*S-60.7)],[(0,-1)]*2));return[(np.array(a,float),np.array(b,float))for a,b in o]
def posun(o):
    """obrys zmenšený o o; v rozích se úseky protnou"""
    U=obrys();r=[]
    for i,(p,n) in enumerate(U):
        q=p-o*n;q[0]=p[0]-o*(n[0]+U[i-1][1][-1]);q[-1]=p[-1]-o*(n[-1]+U[(i+1)%len(U)][1][0]);r.append(q)
    return r
def klic(d=0.,n=20):
    """klíčový otvor zvětšený o d: kruh, zúžení, obdélník"""
    r=4.45;y0=-90.;w=2.6;a0=np.degrees(np.arcsin(w/r));a=np.radians(np.linspace(-90+a0,270-a0,n+1));p=[(r*np.cos(t),y0+r*np.sin(t))for t in a]
    b=np.radians(np.linspace(90,180,6));yp=p[-1][1];l=[(-w-1.85*(1-np.cos(q-pi/2)),yp-.5-2.2*np.sin(q-pi/2))for q in b]
    p+=l+[(-4.45,-107.6),(4.45,-107.6)]+[(-x,y)for x,y in l[::-1]];q=Polygon(p);return q if not d else q.buffer(d,join_style='mitre')
def kruh(x,y,r,n):t=np.arange(n)/n*2*pi;return Polygon(np.c_[x+r*np.cos(t),y+r*np.sin(t)])
SEG=64
def plocha(pol,z,nz,**k):
    V={};P=[];T=[]
    for t in cdt(pol).geoms:
        i=[]
        for x,y in t.exterior.coords[:3]:
            q=(round(x,5),round(y,5))
            if q not in V:V[q]=len(P);P.append(q)
            i.append(V[q])
        T.append(i)
    P=np.array(P);X=np.c_[P,np.full(len(P),z)];N=np.tile([0,0,nz],(len(P),1));return Kus(X,N,P*[1,-1],srovnej(X,N,np.array(T)),**k)
def stena(pol,z0,z1,o0=0.,**k):
    """stěna otvoru po celém obvodu, hrany nad 25 stupňů ostré"""
    c=np.array(pol.exterior.coords)[:-1];c=c if pol.exterior.is_ccw else c[::-1];ks=[];n=len(c);e=np.roll(c,-1,0)-c;le=np.linalg.norm(e,axis=1);m=np.c_[-e[:,1],e[:,0]]/le[:,None];P=[];N=[];U=[];T=[];l=0
    for i in range(n):
        j=(i+1)%n;h=(i-1)%n;na=m[i]+m[h] if m[i]@m[h]>.9 else m[i];nb=m[i]+m[j] if m[i]@m[j]>.9 else m[i];na,nb=na/np.linalg.norm(na),nb/np.linalg.norm(nb);b=len(P)
        for q,w,ll in((c[i],na,l),(c[j],nb,l+le[i])):
            for z in(z0,z1):P.append((*q,z));N.append((*w,0));U.append((ll,z))
        T+=[[b,b+1,b+3],[b,b+3,b+2]];l+=le[i]
    P,N=np.array(P),np.array(N);return Kus(P,N,U,srovnej(P,N,np.array(T)),**k)
KR=(11.15,11.35,11.85,12.15,.4) # kroužek vzadu kolem otvoru: okraj, žlábek od, do, jeho okraj, hloubka
def stit():
    ks=[]
    # bok a zkosená hrana: (odsazení, výška, normála ven, normála nahoru)
    c=np.array([1.55,1.75]);c/=np.linalg.norm(c);pr=[(0,0,1,0),(0,1.1,1,0),(.12,1.35,*c),(1.75,2.9,*c),(2.0,L,0,1)];pos=[posun(o)for o,*_ in pr];U=obrys()
    for i,(p,n) in enumerate(U):
        P=np.stack([np.c_[q[i],np.full(len(p),z)]for q,(_,z,*_) in zip(pos,pr)]);N=np.stack([np.c_[n*a,np.full(len(p),b)]for *_,a,b in pr]);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];s=np.r_[0,np.cumsum([np.hypot(a[0]-b[0],a[1]-b[1])for a,b in zip(pr[1:],pr)])]
        if len(p)==2 and l[-1]>150: # dlouhý bok na dvě půlky, ať se vejde do textury
            f=(P[:,:1]+P[:,1:])/2;
            for A,B,x in((P[:,:1],f,0),(f,P[:,1:],0)):ks.append(mriz(np.concatenate([A,B],1),N,np.stack(np.broadcast_arrays(np.array([0,l[-1]/2])[None],s[:,None]),-1),d='stit'))
        else:ks.append(mriz(P,N,np.stack(np.broadcast_arrays(l[None],s[:,None]),-1),d='stit'))
    ven=Polygon(np.vstack([q[:-1]for q in pos[-1]]));zad=Polygon(np.vstack([q[:-1]for q in pos[0]]))
    F=.3;lic=ven.difference(kruh(0,0,15.4,SEG)).difference(klic(F));
    for y in(67,-133):lic=lic.difference(kruh(0,y,1.9+F,20));zad=zad.difference(kruh(0,y,1.9,20))
    for a,b in((-22,160),(-160,-22)):ks.append(plocha(lic.intersection(box(-30,a,30,b)),L,1,d='stit'))
    zad=zad.difference(kruh(0,0,OTV,SEG)).difference(klic());zad=zad.difference(kruh(0,0,KR[3],SEG))
    for a,b in((-22,160),(-160,-22)):ks.append(plocha(zad.intersection(box(-30,a,30,b)),0,-1,d='stit',mira=.55))
    ks.append(plocha(kruh(0,0,KR[0],SEG).difference(kruh(0,0,OTV+.2,SEG)),0,-1,d='stit',mira=.8,typ='krouzek'))
    ks.append(rotace([(OTV+.2,0,-.7,-.7),(OTV,.2,-.7,-.7)],SEG,'z',d='stit',mira=.8,typ='krouzek'))
    for b in usek((KR[0],0),(KR[1],KR[4])),usek((KR[1],KR[4]),(KR[2],KR[4])),usek((KR[2],KR[4]),(KR[3],0)):
        q=b[0];n=np.array(q[0][2:]);n=n if n[1]<0 else -n;ks.append(rotace([(*q[0][:2],*n),(*q[1][:2],*n)],SEG,'z',d='stit',mira=.8))
    # klíčový otvor a otvory na šrouby: sražená hrana a stěna
    def okraj(A,B,**k):
        a=np.array(A.exterior.coords)[:-1];b=np.array(B.exterior.coords)[:-1];a=a[::-1] if not A.exterior.is_ccw else a;b=b[::-1] if not B.exterior.is_ccw else b;b=np.roll(b,-np.argmin(np.linalg.norm(b-a[0],axis=1)),0);a,b=np.vstack([a,a[:1]]),np.vstack([b,b[:1]])
        w=a-b;w/=np.linalg.norm(w,axis=1)[:,None];P=np.stack([np.c_[a,np.full(len(a),L-F)],np.c_[b,np.full(len(a),L)]]);N=np.stack([np.c_[w*.7,np.full(len(a),.7)]]*2);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(b,axis=0),axis=1))];return mriz(P,N,np.stack(np.broadcast_arrays(l[None],np.array([0,.45])[:,None]),-1),**k)
    ks.append(okraj(klic(),klic(F),d='stit',typ='hrana'));ks.append(stena(klic(),0,L-F,d='stit',mira=.5,typ='otvor'))
    for y in(67,-133):ks.append(okraj(kruh(0,y,1.9,20),kruh(0,y,1.9+F,20),d='stit',typ='hrana'));ks.append(stena(kruh(0,y,1.9,20),0,L-F,d='stit',mira=.5,typ='otvor'))
    # růžice: kužel, černý hladce opracovaný vršek, otvor
    nk=np.array([RUZ-L-.5,2.1]);nk/=np.linalg.norm(nk)
    ks.append(rotace([(15.4,L,*nk),(13.35,RUZ-.45,*nk),(13.05,RUZ,.5,.86)],SEG,'z',d='stit',typ='ruzice'))
    ks.append(rotace([(13.05,RUZ,0,1),(OTV+.06,RUZ,0,1)],SEG,'z',d='stit',typ='celo'));ks.append(rotace([(OTV+.06,RUZ,-.7,.7),(OTV,RUZ-.06,-.7,.7)],SEG,'z',d='stit',typ='celo'));ks.append(rotace([(OTV,RUZ-.06,1,0),(OTV,.2,1,0)],SEG,'z',ven=-1,d='stit',mira=.6,typ='otvor'));return ks
# ---- rukojeť, kusy kolem osy X ve výšce ZK
RM,XM=5.5,-19.6               # kulička, levý konec -25,1
XC,RC=-14.8,6.                # krček mezi kuličkou a koulí
RT,RE,XT,XE=6.45,9.,93.,99.9  # rukojeť u koule, na konci, konec, čep
ZLH,ZLD=ZK-37.5,RUZ           # límec shora a zdola
RL=10.4;ZC=ZK-41.95;RCE=2.95    # límec, výška červíku, jeho poloměr
def klika():
    ks=[];R=lambda p,**k:ks.append(posunz(rotace(p,SEG,'x',d='klika',**k)))
    def posunz(k):k.P[:,2]+=ZK;return k
    e=.45;xk=XC;q=np.degrees(np.arccos((xk-XM)/RM));R([(RM*np.sin(a),XM+RM*np.cos(a),np.sin(a),np.cos(a))for a in np.radians(np.linspace(180,q,20))])
    R([(RM*np.sin(np.radians(q)),xk,0,-1),(RC-.25,xk,0,-1)]);a=np.sqrt(RK**2-RC**2);R([(RC-.25,xk,-.7+1.4,-.7),(RC,xk+.25,1,0),(RC,-a,1,0)])
    t0=np.degrees(np.arccos(-a/RK));b=np.sqrt(RK**2-RT**2);t1=np.degrees(np.arccos(b/RK));R([(RK*np.sin(t),RK*np.cos(t),np.sin(t),np.cos(t))for t in np.radians(np.linspace(t0,t1,30))])
    s=np.array([XT-b,-(RE-RT)]);s/=np.linalg.norm(s);r=1.;R([(RT,b,*s),((RT+RE)/2,(b+XT)/2,*s),(RE-.01,XT-r,*s)]+[x for x in obl(RE-r,XT-r,r,0,90,5)][1:])
    rc,rz=7.1,1.9;R([(RE-r,XT,0,1),(rc,XT,0,1)]);o=obl(rc-rz,XE-rz,rz,0,90,7);R([(rc,XT,1,0)]+o);
    a=np.linspace(0,2*pi,SEG+1)[:-1];P=np.vstack([[XE,0,ZK],np.c_[np.full(SEG,XE),(rc-rz)*np.cos(a),ZK+(rc-rz)*np.sin(a)]]);T=np.array([[0,i+1,(i+1)%SEG+1]for i in range(SEG)]);N=np.tile([1,0,0],(SEG+1,1));ks.append(Kus(P,N,P[:,1:],srovnej(P,N,T),d='klika'))
    # krk kolem osy Z
    Z=lambda p,**k:ks.append(rotace(p,SEG,'z',d='klika',**k));rn=8.;z0=ZK-np.sqrt(RK**2-rn**2)-.02
    Z([(rn-.35,z0+.25,1,0),(rn-.35,z0-.2,.8,.6),(rn,z0-.5,.9,.4),(rn+.02,z0-.9,1,.02),(8.3,ZK-29.1,1,.02),(8.45,ZK-30.2,.95,.3),(8.95,ZK-31.0,.6,.8)])
    Z([(8.95,ZK-31.0,.8,.6),(9.05,ZK-31.3,1,.2),(9.02,ZK-32.4,.97,-.25),(8.8,ZK-32.8,.8,-.6)]);Z([(8.8,ZK-32.8,.85,-.5),(7.85,ZK-34.4,.9,-.4),(7.7,ZK-34.8,1,0),(7.8,ZK-35.2,.95,.3),(8.5,ZK-36.05,.6,.8),(9.4,ZK-36.85,.55,.83),(RL-.3,ZLH+.1,.55,.83)])
    Z([(RL-.3,ZLH+.1,.6,.8),(RL,ZLH-.25,1,0)])
    limec(ks);Z([(RL,ZLD+.25,1,0),(RL-.06,ZLD+.1,.95,-.3),(RL-.22,ZLD,.6,-.8)]);Z([(RL-.22,ZLD,0,-1),(8.2,ZLD,0,-1)],mira=.8);Z([(8.2,ZLD,1,0),(8.2,ZKK+.8,1,0),(7.95,ZKK+.5,.6,-.8)],mira=.8)
    # konec krku: šikmý okraj, hřebínek a mělké zahloubení, v něm ústí otvoru
    Z([(7.95,ZKK+.5,.28,-.96),(6.2,ZKK+.05,.28,-.96),(6.0,ZKK,0,-1)],mira=.8);Z([(6.0,ZKK,-.85,-.5),(5.8,ZKK+ZAH,-.85,-.5)],mira=.8)
    ks.append(plocha(kruh(0,0,5.8,SEG).difference(vrt()),ZKK+ZAH,-1,d='klika',mira=.8));vyvrt(ks);return ks
ZAH=.4                        # zahloubení konce krku
def vrt(n=64):
    """průřez otvoru: čtverec sjednocený s kulatým vývrtem"""
    return box(-CO,-CO,CO,CO).union(kruh(0,0,RV,n))
def dole(x):
    """spodní okraj průřezu otvoru v místě x"""
    p=np.array(vrt().exterior.coords)[:-1];q=p[(p[:,1]<-1)&(abs(p[:,0])<CO-1e-9)];q=q[np.argsort(q[:,0])];return np.interp(x,q[:,0],q[:,1])
DIRA=RCE+.12
def limec(ks):
    """plášť límce s otvorem na červík dole; rozvinutý do roviny a rozřezaný po úhlech, aby zůstal kulatý"""
    a0=-pi/2;h0,h1=ZLD+.25,ZLH-.25;t=np.linspace(0,2*pi,41)[:-1];al=np.arcsin(DIRA*np.cos(t)/RL);h=np.c_[al*RL,ZC+DIRA*np.sin(t)];st=2*pi/SEG;o=[]
    for p,q in zip(h,np.roll(h,-1,0)):   # body i tam, kde okraj otvoru protíná řezy, aby plášť a stěna otvoru seděly na sebe
        x=sorted([k*st*RL for k in range(-SEG,SEG) if min(p[0],q[0])+1e-9<k*st*RL<max(p[0],q[0])-1e-9],reverse=q[0]<p[0]);o+=[p]+[p+(q-p)*(v-p[0])/(q[0]-p[0]) for v in x]
    h=np.array(o);h=deleni(h);d=Polygon(h);V={};P=[];T=[]
    for i in range(SEG):
        b=box((i-SEG/2)*st*RL,h0,(i-SEG/2+1)*st*RL,h1).difference(d)
        for g in(b.geoms if hasattr(b,'geoms') else[b]):
            if g.is_empty or g.area<1e-6:continue
            for q in cdt(g).geoms:
                j=[]
                for x,y in q.exterior.coords[:3]:
                    k=(round(x,7),round(y,7));
                    if k not in V:V[k]=len(P);P.append(k)
                    j.append(V[k])
                T.append(j)
    u=np.array(P);w=u[:,0]/RL+a0;X=np.c_[RL*np.cos(w),RL*np.sin(w),u[:,1]];N=np.c_[np.cos(w),np.sin(w),0*w];ks.append(Kus(X,N,u,srovnej(X,N,np.array(T)),d='klika'))
    # závitový otvor od límce až do vývrtu
    h=np.vstack([h,h[:1]]);al=h[:,0]/RL;A=np.c_[RL*np.sin(al),-RL*np.cos(al),h[:,1]];t=np.unwrap(np.arctan2(A[:,2]-ZC,A[:,0]));B=A.copy();B[:,1]=dole(A[:,0]);N=np.c_[-np.cos(t),0*t,-np.sin(t)];ks.append(mriz(np.stack([A,B]),np.stack([N,N]),np.stack([np.c_[t*DIRA,0*t],np.c_[t*DIRA,B[:,1]-A[:,1]]]),d='klika',typ='zavit'));OKRAJ.clear();OKRAJ.append(A[:-1][:,[0,2]])
OKRAJ=[]
def deleni(h):
    """doplní do okraje otvoru body, kde ho protínají hrany vývrtu, aby plášť, stěna i vývrt seděly na sebe"""
    p=np.array(vrt().exterior.coords)[:-1];xs=sorted({round(x,9) for x,y in p if y<-1 and abs(x)<DIRA-1e-4});S=[RL*np.arcsin(x/RL) for x in xs];o=[]
    for a,b in zip(h,np.roll(h,-1,0)):
        x=sorted([v for v in S if min(a[0],b[0])+1e-9<v<max(a[0],b[0])-1e-9],reverse=b[0]<a[0]);o+=[a]+[a+(b-a)*(v-a[0])/(b[0]-a[0]) for v in x]
    return np.array(o)
def vyvrt(ks):
    """stěna a dno otvoru pro osku, ve spodní stěně je otvor pro červík"""
    z0,z1=ZKK+ZAH,ZKK+HL;q=vrt();c=np.array(q.exterior.coords)[:-1];c=c if q.exterior.is_ccw else c[::-1];n=len(c);e=np.roll(c,-1,0)-c;le=np.linalg.norm(e,axis=1);m=np.c_[-e[:,1],e[:,0]]/le[:,None];P=[];N=[];U=[];T=[];l=0;dira=Polygon(OKRAJ[0])
    for i in range(n):
        j=(i+1)%n;h=(i-1)%n;na=m[i]+m[h] if m[i]@m[h]>.9 else m[i];nb=m[i]+m[j] if m[i]@m[j]>.9 else m[i];na,nb=na/np.linalg.norm(na),nb/np.linalg.norm(nb);a,b=c[i],c[j];V={}
        pas=box(min(a[0],b[0]),z0,max(a[0],b[0]),z1) if a[1]<-1 and b[1]<-1 and abs(a[0]-b[0])>1e-6 else None
        if pas is not None and pas.intersection(dira).area>1e-9:
            g=pas.difference(dira);tr=[t.exterior.coords[:3] for k in(g.geoms if hasattr(g,'geoms') else [g]) for t in cdt(k).geoms];f=lambda x:(x-a[0])/(b[0]-a[0])
        else:tr=[[(0.,z0),(1.,z0),(1.,z1)],[(0.,z0),(1.,z1),(0.,z1)]];f=lambda x:x
        for t in tr:
            w=[]
            for x,z in t:
                k=(round(x,7),round(z,7))
                if k not in V:V[k]=len(P);u=f(x);P.append((*(a+(b-a)*u),z));N.append((*(na+(nb-na)*u),0));U.append((l+le[i]*u,z))
                w.append(V[k])
            T.append(w)
        l+=le[i]
    P,N=np.array(P),np.array(N);ks.append(Kus(P,N,U,srovnej(P,N,np.array(T)),d='klika',mira=.5,typ='vyvrt'));ks.append(plocha(q,z1,-1,d='klika',mira=.5,typ='vyvrt'))
TC,DD_,RD=7.32,1.84,1.02       # červík podle fotky: délka těla se závitem, délka čípku, poloměr čípku
DC=TC+DD_                     # celá délka
YC=-CT/2-.02-DC               # čelo červíku v ose Y, čípek se opírá o osku
SP,HZ=1.,.6                  # stoupání závitu a výška zubu
KOVX,KOVY=32.,16.             # dlaždice textury holého kovu v mm
def zavit_teleso(y0,y1,n=40):
    """plné těleso se závitem v ose Y: vrchol, bok, dno, bok; řádky sítě běží po šroubovici"""
    import manifold3d as mf
    w=(0,SP/8,SP/8+SP*5/16,SP/8+SP*5/16+SP/4);R=(RCE,RCE,RCE-HZ,RCE-HZ);m=int(np.ceil((y1-y0)/SP))+1;rad=4*m+1;V=[];F=[]
    for i in range(rad):
        for k in range(n):
            f=2*pi*k/n;V.append((R[i%4]*np.cos(f),y0+SP*(i//4)+w[i%4]+SP*k/n,-R[i%4]*np.sin(f)))  # pravý závit
    def q(i,k):return (i*n+k) if k<n else ((i+4)*n)
    # poslední čtyři řádky chybí v místě švu, proto se plášť dělá jen tam, kde má sousedy
    for i in range(rad-5):
        for k in range(n):a,b,c,d=q(i,k),q(i,k+1),q(i+1,k+1),q(i+1,k);F+=[(a,b,c),(a,c,d)]
    i1=rad-5;s0=len(V);V+=[(0,y0-.5,0),(0,y0+SP*(i1//4)+SP+.5,0)]
    dol=[q(0,k) for k in range(n)]+[q(j,0) for j in range(4,0,-1)];hor=[q(i1,k) for k in range(n)]+[i*n for i in range(i1+4,i1,-1)]
    for L_,st,ob in((dol,s0,0),(hor,s0+1,1)):
        for a,b in zip(L_,L_[1:]+L_[:1]):F.append((st,b,a) if not ob else (st,a,b))
    M=mf.Manifold(mf.Mesh(np.array(V,'f4'),np.array(F,'u4')))
    assert M.status()==mf.Error.NoError,M.status();return M if M.volume()>0 else mf.Manifold(mf.Mesh(np.array(V,'f4'),np.array(F,'u4')[:,::-1]))
CEL,HCE=1.89,1.05              # čelo: poloměr ostré hrany mezi vnějším a vnitřním úkosem, výška vnějšího úkosu
IMB,HIM=2.5,3.2                # imbus: šířka a hloubka
def cervik():
    """šroubek bez hlavy na imbus, závit, na konci čípek; čelo jsou dva úkosy bez rovné plochy. Osa Y, počátek ve středu čela, kouká dolů"""
    import manifold3d as mf
    c=IMB/2/np.cos(pi/6);ot=lambda M:M.rotate([-90,0,0]);rot=lambda p:ot(mf.Manifold.revolve(mf.CrossSection([p]),48));uk=.75*(CEL-c)  # profil v (r,y) se otočí kolem osy Y
    obal=rot([(0,0),(CEL,0),(RCE+.01,HCE),(RCE+.01,TC-.9),(1.75,TC),(RD,TC),(RD,DC-.1),(RD-.1,DC),(0,DC)])
    a=np.arange(6)*pi/3+pi/6;imb=ot(mf.Manifold.extrude(mf.CrossSection([[(c*np.cos(q),c*np.sin(q)) for q in a]]),HIM+1).translate([0,0,-1]));usti=rot([(0,-.1),(CEL-.01+.1/.75,-.1),(c-.02,uk),(0,uk)])
    g=((zavit_teleso(-2.5,DC+2.5)^obal)-imb-usti).to_mesh();P=np.array(g.vert_properties)[:,:3].astype(float);T=np.array(g.tri_verts).astype(int)
    _,ix,iv=np.unique(np.round(P/1e-4).astype(int),axis=0,return_index=True,return_inverse=True);P=P[ix];T=iv.ravel()[T];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
    n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);ar=np.linalg.norm(n,axis=1);ok=ar>1e-9;T,n,ar=T[ok],n[ok]/ar[ok][:,None],ar[ok];C=P[T].mean(1);rr=np.hypot(C[:,0],C[:,2]);nr=(n[:,0]*C[:,0]+n[:,2]*C[:,2])/np.maximum(rr,1e-9);ny=n[:,1]
    cara=lambda y,A:np.interp(y,[q for q,_ in A],[q for _,q in A]);blizko=lambda A:(abs(rr-cara(C[:,1],A))<.03)&(C[:,1]>A[0][0]-.01)&(C[:,1]<A[-1][0]+.01)
    kl=np.select([(C[:,1]<uk+.01)&(nr<-.2)&(ny<-.2),(rr<c)&(C[:,1]<HIM+.01)&(ny<-.9),(rr<c+.02)&(C[:,1]<HIM+.01)&(nr<-.2),(C[:,1]>DC-.001),(C[:,1]>TC-.001)&(rr<RD+.005)&(ny>.3),(C[:,1]>TC+.001)&(rr<RD+.02),(C[:,1]>TC-.001)&(ny>.9),blizko([(0,CEL),(HCE,RCE)])&(ny<-.3),blizko([(TC-.9,RCE),(TC,1.75)])&(ny>.3),ny>.3,ny<-.3,rr<RCE-HZ/2],[2,1,10+np.round(np.degrees(np.arctan2(n[:,2],n[:,0]))/60).astype(int)%6,3,21,20,4,5,6,7,8,19],9);ks=[]
    TY={1:'imbus',2:'ukos',3:'cipek',4:'ukos',5:'ukos',6:'ukos',7:'bok',8:'bok',9:'vrchol',19:'dno',20:'cipek',21:'cipek'}
    for a in np.unique(kl):
        m=kl==a;t=T[m];N=np.zeros_like(P)
        for j in range(3):np.add.at(N,t[:,j],n[m]*ar[m][:,None])
        N/=np.maximum(np.linalg.norm(N,axis=1),1e-12)[:,None];V=P[t].reshape(-1,3);NN=N[t].reshape(-1,3)
        if a in(1,2,3,4):uv=V[:,[0,2]]
        elif 10<=a<19:q=(a-10)*pi/3;uv=np.c_[V@[-np.sin(q),0,np.cos(q)],V[:,1]]
        else:   # plášť rozvinutý po obvodu, trojúhelník přes šev zůstane vcelku
            f=np.arctan2(V[:,2],V[:,0]).reshape(-1,3);f=np.where((np.ptp(f,1)>pi)[:,None]&(f<0),f+2*pi,f);uv=np.c_[f.ravel()*RCE,V[:,1]]
        q=np.c_[np.round(V,6),np.round(uv,6)];_,ix,iv=np.unique(q,axis=0,return_index=True,return_inverse=True);ks.append(Kus(V[ix],NN[ix],uv[ix],srovnej(V[ix],NN[ix],iv.reshape(-1,3)),d='cervik',mira=1.,typ=TY.get(int(a),'imbus')))
    return ks
# ---- oska: počátek na konci v rukojeti, míří od něj ke dveřím (-Z), vybrání dole (-Y) k červíku
ZAR=((23.8,25.9,.35,.4),(21.7,24.7,-.3,-.35)) # konec v rukojeti a druhý konec: délka zářezu, špička vybrání, posun do strany, natočení ve stupních
SZ,SV_=1.4,2.77               # šířka zářezu, půlka největší šířky vybrání (a jeho hloubka, stěny jsou pod 45 stupni)
KON=((0,2.1),(.4,2.8),(.9,3.45),(1.4,3.95),(2.0,4.6),(2.6,5.2)) # zaoblení konce: vzdálenost od konce, poloměr
def oska():
    import manifold3d as mf
    h=CT/2;s=.3;M=mf.Manifold;C=mf.CrossSection;osm=[(h,-h+s),(h,h-s),(h-s,h),(-h+s,h),(-h,h-s),(-h,-h+s),(-h+s,-h),(h-s,-h)]
    b=M.extrude(C([osm]),DO);k=[(0,0)]+[(r,z)for z,r in KON]+[(r,DO-z)for z,r in KON[::-1]]+[(0,DO)];b^=M.revolve(C([k]),96)
    for i,(dz,sp,px,ot) in enumerate(ZAR):   # tady je konec v z=0, druhý v z=DO
        R=((sp/2)**2+SV_**2)/(2*SV_);z=M.cube([SZ,20,dz+5]).translate([-SZ/2,-10,-5]);w=M.revolve(C([[(0,-R),(R,0),(0,R)]]),256).rotate([0,90,0]).translate([0,-h-R+SV_,sp/2])
        q=(z+w).rotate([0,ot,0]).translate([px,0,0]);b-=q if i==0 else q.mirror([0,0,1]).translate([0,0,DO])
    g=b.to_mesh();P=np.array(g.vert_properties)[:,:3].astype(float);T=np.array(g.tri_verts).astype(int);c=P[T].mean(1);n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);ar=np.linalg.norm(n,axis=1);ok=ar>1e-9;T,c,n=T[ok],c[ok],n[ok]/ar[ok][:,None]
    # plochy: konce, rovné stěny, zářezy, vybrání
    rr=np.hypot(c[:,0],c[:,1]);zz=np.minimum(c[:,2],DO-c[:,2]);ko=abs(rr-np.interp(zz,[a for a,_ in KON],[a for _,a in KON]))<.03;ko&=(zz<2.6)&(abs(n[:,2])>.2)|(zz<1e-3);kl=np.zeros(len(T),int);vy=(abs(n[:,1])>.35)&(abs(n[:,0])>.35)&(zz<27)&(c[:,1]<0)&(np.abs(np.abs(c[:,0])+np.abs(c[:,1])-(2*h-s))>.02)
    kl=np.where(ko,100+10*(c[:,2]>DO/2)+(zz<1e-3),np.where(vy&~ko,200+10*(c[:,2]>DO/2)+(n[:,0]>0),0));z=kl==0;sm=np.round(np.degrees(np.arctan2(n[:,1],n[:,0]))/9).astype(int);sm=np.where(abs(n[:,2])>.9,50+(c[:,2]>DO/2),sm);dr=(abs(abs(n[:,0])-1)<.02)&(abs(c[:,0])<h-.5);kl[z]=(1000+10*sm+1*dr+2*(dr&(c[:,2]>DO/2)))[z]
    ks=[]
    for a in np.unique(kl):
        t=T[kl==a];nn=n[kl==a];po,iv=np.unique(t,return_inverse=True);iv=iv.reshape(t.shape);p=P[po];N=np.zeros_like(p);w=np.linalg.norm(np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]),axis=1)
        if a<1000:
            for j in range(3):np.add.at(N,iv[:,j],nn*w[:,None])
        else:N[:]=(nn*w[:,None]).sum(0)
        N/=np.linalg.norm(N,axis=1)[:,None];av=(nn*w[:,None]).sum(0);av/=np.linalg.norm(av);u=np.cross([0,0,1.],av) if abs(av[2])<.9 else np.array([1.,0,0]);u/=np.linalg.norm(u);v=np.cross(av,u);uv=np.c_[p@u,p@v];po_=5.3*len(ks)
        fl=np.array([1,1,-1.]);ks.append(Kus(p*fl,N*fl,uv,srovnej(p*fl,N*fl,iv),d='oska',mira=1.,kov=np.c_[(uv[:,1]+1.9*po_)/KOVX,(uv[:,0]+po_)/KOVY]))
    return ks
def dily():return{'stit':stit(),'klika':klika(),'cervik':cervik(),'oska':oska()}
if __name__=='__main__':
    D=dily()
    for j,ks in D.items():
        P=np.vstack([k.P for k in ks]);print(j,len(ks),'kusů',sum(len(k.T)for k in ks),'trojúhelníků',P.min(0).round(2),P.max(0).round(2))
