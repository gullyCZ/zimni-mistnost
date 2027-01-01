"""Tvar žárovky EGLO 12242. Míry v mm, osy podle glTF: X do strany, Y nahoru, Z dopředu.
Žárovka visí paticí nahoru, počátek je na špičce kontaktu patice. Průměr 64 a délka 142 jsou z technického listu.
Tvary jsou odečtené z fotky zarovka-eglo-12242.webp v obrazových bodech; fotka se jen otočí o 180 stupňů, protože je na ní patice dole.
Hloubka (Z) na fotce vidět není a je to odhad."""
import numpy as np
from scipy.interpolate import CubicSpline,PchipInterpolator
pi=np.pi;OSA=374.;PY0,PY1=4.5,1601.5;SH=64/743;SV=142/(PY1-PY0)   # fotka má proti listu zkreslení 3 %, proto má každý směr vlastní měřítko
Y=lambda py:-(PY1-np.asarray(py,float))*SV
X=lambda px:-(np.asarray(px,float)-OSA)*SH
def bod(px,py,z):return np.array([X(px),Y(py),z],float)
class Sit:
    def __init__(s,P,N,U,T):s.P,s.N,s.U,s.T=P,N,U,T
def mrizka(P,N,U):
    """P[v,u,3] -> síť; líc trojúhelníků podle normál, prázdné trojúhelníky se vynechají"""
    v,u=P.shape[:2];i=np.arange(v*u).reshape(v,u);a,b,c,d=i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]
    T=np.concatenate([np.stack([a,b,c],-1).reshape(-1,3),np.stack([a,c,d],-1).reshape(-1,3)]);p,n=P.reshape(-1,3),N.reshape(-1,3)
    n=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12);k=np.cross(p[T[:,1]]-p[T[:,0]],p[T[:,2]]-p[T[:,0]]);dobre=np.linalg.norm(k,axis=1)>1e-7;T,k=T[dobre],k[dobre]
    o=(k*n[T].sum(1)).sum(1)<0;T[o]=T[o][:,[0,2,1]];return Sit(p,n,U.reshape(-1,2),T)
def spoj(*s):
    o=0;T=[]
    for q in s:T.append(q.T+o);o+=len(q.P)
    return Sit(np.vstack([q.P for q in s]),np.vstack([q.N for q in s]),np.vstack([q.U for q in s]),np.vstack(T))
def rotace(prof,seg=48,rz=None,dovnitr=False):
    """prof = [(poloměr, y)]; rz = poloměr do hloubky, když průřez není kruh"""
    p=np.array(prof,float);rx=p[:,0];rz=rx if rz is None else np.array(rz,float);y=p[:,1];a=np.linspace(0,2*pi,seg+1);s_,c_=np.sin(a),np.cos(a);s_[-1],c_[-1]=0,1
    L=np.r_[0,np.cumsum(np.hypot(np.diff(rx),np.diff(y)))];g=lambda q:np.gradient(q,L)
    P=np.stack([rx[:,None]*s_,np.repeat(y[:,None],seg+1,1),rz[:,None]*c_],-1);dv=np.stack([g(rx)[:,None]*s_,np.repeat(g(y)[:,None],seg+1,1),g(rz)[:,None]*c_],-1)
    rr=np.maximum(np.maximum(rx,rz),1e-3);du=np.stack([(np.maximum(rx,1e-3)/rr)[:,None]*c_,np.zeros_like(P[...,0]),-(np.maximum(rz,1e-3)/rr)[:,None]*s_],-1);N=np.cross(du,dv)
    stred=np.stack([s_,0*s_,c_],-1);sg=np.sign((N*stred[None]).sum((1,2)));sg[sg==0]=1;zn=1 if np.median(sg)>=0 else -1;N=N*zn*(-1 if dovnitr else 1)
    return mrizka(P,N,np.stack(np.broadcast_arrays((a/(2*pi))[None],(L/L[-1])[:,None]),-1))
def trubka(body,r,seg=6,krok=1.2,konce=True):
    """drát vedený hladce zadanými body"""
    q=np.array(body,float);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];n=max(2,int(t[-1]/krok)+1);C=PchipInterpolator(t,q)(np.linspace(0,t[-1],n+1));C[1:-1]=(C[:-2]+2*C[1:-1]+C[2:])/4;D=np.gradient(C,axis=0);D/=np.linalg.norm(D,axis=1,keepdims=True)
    e=np.cross(D[0],[0,0,1.] if abs(D[0][2])<.8 else [1.,0,0]);E=[]
    for d in D:e=e-d*(e@d);e=e/np.linalg.norm(e);E.append(e)
    E=np.array(E);F=np.cross(D,E);a=np.linspace(0,2*pi,seg+1);N=E[:,None]*np.cos(a)[None,:,None]+F[:,None]*np.sin(a)[None,:,None];P=C[:,None]+r*N;l=np.linspace(0,t[-1],n+1)
    o=[mrizka(P,N,np.stack(np.broadcast_arrays((a/(2*pi))[None],l[:,None]),-1))]
    if konce:
        for i,z in((0,-1),(-1,1)):o.append(mrizka(np.stack([np.repeat(C[i][None],seg+1,0),P[i]]),np.repeat((D[i]*z)[None,None],2,0).repeat(seg+1,1),np.zeros((2,seg+1,2))))
    return spoj(*o)
def pasek(a,b,sirka,tl,nahoru=(0,1,0)):
    """plochý plíšek mezi dvěma body"""
    a,b=np.array(a,float),np.array(b,float);d=(b-a)/np.linalg.norm(b-a);n=np.cross(d,nahoru);n/=np.linalg.norm(n);w=np.cross(n,d);o=[];s=(a+b)/2;os_=[(d,np.linalg.norm(b-a)/2),(w,sirka/2),(n,tl/2)]
    for i in range(3):
        (e,h),(f,j),(g,k)=os_[i],os_[(i+1)%3],os_[(i+2)%3]
        for z in(-1,1):o.append(mrizka(np.array([[s+z*h*e+p*j*f+q*k*g for q in(-1,1)]for p in(-1,1)]),np.broadcast_to(z*e,(2,2,3)).copy(),np.zeros((2,2,2))))
    return spoj(*o)
def normaly(s):
    k=np.cross(s.P[s.T[:,1]]-s.P[s.T[:,0]],s.P[s.T[:,2]]-s.P[s.T[:,0]]);_,j=np.unique(s.P.round(5),axis=0,return_inverse=True);j=j.ravel();M=np.zeros((j.max()+1,3))
    for i in range(3):np.add.at(M,j[s.T[:,i]],k)
    N=M[j];return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
# ---- baňka: polovina šířky obrysu na fotce (obrazové body)
OBRYS=[(4.5,0),(5,12),(10,36),(15,48.5),(20,58),(30,73),(40,84.5),(50,97.5),(60,113),(80,168),(100,213.5),(120,246),(140,271.5),(160,292),(180,308.5),(200,323),(240,346),(280,360),(320,368.5),(360,371.5),(400,368),(440,360.5),(520,344.5),(600,329),(680,313.5),(760,298.5),(840,284),(920,269),(1000,253.5),(1080,237),(1160,220),(1200,210),(1240,191.5),(1258,178),(1270,165),(1277,155),(1284,147.5),(1292,143)]
POTISK=(-43.5,-65.)                                        # výška pásu s potiskem
def banka():
    q=np.array(OBRYS,float);r,y=q[:,1]*SH,Y(q[:,0]);t=np.r_[0,np.cumsum(np.hypot(np.diff(r),np.diff(y)))];cr,cy=CubicSpline(t,r),CubicSpline(t,y);u=np.linspace(0,t[-1],3000);R,H=np.maximum(cr(u),0),cy(u)
    R*=32/R.max();uh=np.unwrap(np.arctan2(np.gradient(H),np.gradient(R)));w=np.r_[0,np.cumsum(np.abs(np.diff(uh))*9+np.diff(u)*.16)];k=np.interp(np.linspace(0,w[-1],57),w,np.arange(3000));s=rotace([(np.interp(i,range(3000),R),np.interp(i,range(3000),H))for i in k],72)
    s.U[:,1]=(POTISK[0]-s.P[:,1])/(POTISK[0]-POTISK[1]);return s   # textura potisku kryje jen svůj pás, jinde se opakuje její čistý okraj
# ---- skleněná nožka: rozšířené hrdlo, válec, stisknutá část a trubička; [obrazový řádek, poloměr do šířky, poloměr do hloubky] v mm
NOZKA=[(1289,12.2,12.2),(1286,10.8,10.8),(1280,8.6,8.6),(1270,6.7,6.7),(1255,5.9,5.9),(1235,5.7,5.7),(1120,5.7,5.7),(1000,5.7,5.7),(980,5.6,5.4),(963,5.1,4.4),(945,4.6,3.2),(928,4.4,2.5),(919,4.45,2.5),(910,4.55,2.5),(901,4.68,2.65),(892,4.75,2.75),(882,4.75,2.75),(872,4.7,2.75),(864,4.55,2.65),(858,4.3,2.5),(850,3.3,2.2),(846,2.3,1.95),(842,1.78,1.78),(835,1.72,1.72),(600,1.72,1.72),(290,1.72,1.72),(278,1.66,1.66),(271,1.35,1.35),(267.5,.8,.8),(266.5,0,0)]
def nozka():
    q=np.array(NOZKA,float);s=rotace(np.c_[q[:,1],Y(q[:,0])],40,q[:,2])
    # stisknutá část je nerovná jako na fotce
    y=s.P[:,1];a=np.arctan2(s.P[:,0],s.P[:,2]);o=np.exp(-((y-Y(895))/2.6)**4);k=1+.11*o*np.sin(2*a+.55*y+.6)+.05*o*np.sin(5*a-.9*y);s.P[:,0]*=k;s.P[:,2]*=k;s.N=normaly(s)
    return spoj(s,rotace([(1.7,Y(1290)),(1.7,Y(1100)),(1.7,Y(950)),(1.5,Y(938))],24))
# ---- patice
STOUPANI=3.63;VRCH,DNO=13.2,12.15;SK=-70.3                  # závit jde do objímky světla Oslo (12,2 až 13,35 mm), SK je výška jejího kontaktu
def patice():
    a=np.linspace(0,2*pi,73);horni=[(12.5,Y(1290.5)),(13.35,Y(1284)),(13.45,Y(1285.5)),(13.3,Y(1288)),(12.75,Y(1291)),(12.65,Y(1296)),(12.65,Y(1338)),(12.6,Y(1344))]
    dolni=[(12.1,Y(1503)),(11.75,Y(1509)),(11.2,Y(1516)),(10.35,Y(1527)),(9.4,Y(1538)),(8.5,Y(1545.5)),(7.9,Y(1550)),(7.6,Y(1551.5)),(7.3,Y(1551))]
    yz=np.linspace(Y(1348),Y(1498),50);m=np.clip(np.minimum(yz-yz[0],yz[-1]-yz)/1.8,0,1);m=m*m*(3-2*m)
    def zavit(y,m):f=2*pi*(y+SK)/STOUPANI-a;zak=12.55 if y<yz.mean() else DNO;return zak*(1-m)+m*(VRCH-(VRCH-DNO)/2*(1+np.cos(f)))
    R=np.vstack([np.full((1,73),r)for r,_ in horni]+[zavit(y,q)[None]for y,q in zip(yz,m)]+[np.full((1,73),r)for r,_ in dolni]);H=np.r_[[y for _,y in horni],yz,[y for _,y in dolni]]
    P=np.stack([R*np.sin(a),np.repeat(H[:,None],73,1),R*np.cos(a)],-1);L=np.r_[0,np.cumsum(np.hypot(np.diff(R.mean(1)),np.diff(H)))];dv=np.gradient(P,L,axis=0);Q=np.concatenate([P[:,-2:-1],P,P[:,1:2]],1);du=(Q[:,2:]-Q[:,:-2]);N=np.cross(du,dv)
    if (N[...,0]*np.sin(a)+N[...,2]*np.cos(a)).mean()<0:N=-N
    s=mrizka(P,N,np.stack(np.broadcast_arrays((a/(2*pi))[None],(L/L[-1])[:,None]),-1));s.R,s.L=R,L/L[-1];return s
izolator=lambda:rotace([(7.5,Y(1550.5)),(7.6,Y(1553)),(7.1,Y(1564)),(6.35,Y(1576)),(5.5,Y(1588)),(5.05,Y(1594)),(4.6,Y(1597)),(3.9,Y(1597.4))],48)
kontakt=lambda:rotace([(4.05,Y(1597.6)),(4.0,-.22),(3.6,-.1),(2.4,-.035),(1.2,-.008),(0,0)],32)
vnitrek=lambda:rotace([(12.45,Y(1291)),(11.5,Y(1293)),(8,Y(1294)),(4,Y(1294)),(0,Y(1294))],48,dovnitr=True)
# ---- LED pásek: [úhel / pi, poloměr vnější hrany, řádek středu], úhel 0 je vepředu
SPIRALA=[(-.86,50,268),(-.5,60,291),(0,78,319),(.5,96,350),(1,110,375),(1.5,125,412),(2,136,460),(2.5,145,477),(3,153,492),(3.5,159,527),(4,155,569),(4.5,148,582),(5,138,597),(5.5,125,617),(6,107,659),(6.5,91,715),(6.73,87,755)]
VYSKA,TLOUSTKA=3.35,1.5
def draha():
    q=np.array(SPIRALA);t=q[:,0]*pi;r=PchipInterpolator(t,q[:,1]*SH-TLOUSTKA/2);y=PchipInterpolator(t,Y(q[:,2]));return t[0],t[-1],r,y
def misto(t):
    _,_,r,y=draha();return np.array([-r(t)*np.sin(t),y(t),r(t)*np.cos(t)])
def spirala():
    t0,t1,r,y=draha();n=150;t=np.linspace(t0,t1,n+1);C=np.stack([-r(t)*np.sin(t),y(t),r(t)*np.cos(t)],1);D=np.gradient(C,axis=0);D/=np.linalg.norm(D,axis=1,keepdims=True)
    E=np.stack([-np.sin(t),0*t,np.cos(t)],1);E-=D*(E*D).sum(1,keepdims=True);E/=np.linalg.norm(E,axis=1,keepdims=True);W=np.cross(D,E);W*=np.sign(W[:,1:2])   # W míří nahoru, k patici
    # průřez: zevnitř rovný, zvenku dva oblé pruhy vedle sebe
    h=VYSKA/2;o0=-TLOUSTKA/2;b=[(o0+.55+(TLOUSTKA-.55)*np.sin(q)**.8,h/2+h/2*np.cos(q))for q in np.linspace(.12,pi-.25,8)];pr=[(o0,0),(o0,h*.8),(o0+.12,h*.97),(o0+.4,h)]+b+[(b[-1][0]-.02,0)]
    pr=np.array(pr+[(x,-w)for x,w in b[::-1]]+[(o0+.4,-h),(o0+.12,-h*.97),(o0,-h*.8),(o0,0)]);v=np.r_[0,np.cumsum(np.hypot(*np.diff(pr,axis=0).T))];v/=v[-1]
    P=C[:,None]+E[:,None]*pr[None,:,:1]+W[:,None]*pr[None,:,1:];d=np.gradient(np.vstack([pr[-2],pr,pr[1]]),axis=0)[1:-1];nn=np.stack([-d[:,1],d[:,0]],1);nn*=np.sign((nn*(pr-[-.1,0])).sum());N=E[:,None]*nn[None,:,:1]+W[:,None]*nn[None,:,1:]
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];s=[mrizka(P,N,np.stack(np.broadcast_arrays((L/20)[:,None],v[None]),-1))]
    for i,z in((0,-1),(-1,1)):s.append(mrizka(np.stack([np.repeat(C[i][None],len(pr),0),P[i]]),np.broadcast_to(D[i]*z,(2,len(pr),3)).copy(),np.stack([np.zeros((2,len(pr))),np.stack([v,v])],-1)))
    s=spoj(*s);s.delka=L[-1];s.obvod=np.hypot(*np.diff(pr,axis=0).T).sum();return s
# ---- kovové díly uvnitř, body [obrazový bod x, řádek, hloubka v mm]
B=lambda q:[bod(*p)for p in q]
def dratky():
    z=[trubka(B([(366,282,-2.2),(368,254,-2.2),(377,239,-2.2),(393,235,-2.2),(415,235,-2.2),(425,243,-2.2),(427,285,-2.2)]),.21,krok=.6),
       trubka(B([(393,229,-2.0),(395,250,-1.7),(399,290,.3),(393,345,1.75),(384,400,1.95),(380,440,1.95),(379,550,1.95),(377,580,1.95),(363,643,1.8),(353,700,.9),(350,740,1.0)]),.13),
       pasek(misto(draha()[0]),bod(389,262,-2.6),.95,.25),pasek(bod(386,262,-2.6),bod(443,263,-2.6),.85,.2)]
    k=draha()[1]                                        # spodní konec pásku: dvě svorky, každý barevný pruh má svou
    for a,b,c in((misto(k-.25)+[0,-.6,0],bod(421,732,-2.3),bod(394,748,-2.3)),(misto(k),bod(432,770,-4.2),bod(419,777,-3.7))):
        d=np.array(a)*.45+np.array(b)*.55;z+=[pasek(a,b,.7,.3),pasek(d,b,1.5,.8),pasek(b,c,.75,.2)]
    P=[[(344,730,1.6),(350,755,1.4),(347,785,1.3),(340,830,1.2),(332,865,1.0)],[(351,740,1.2),(352,785,1.0),(350,820,1.0),(344,845,1.0),(333,868,1.0)],
       [(394,742,-2.3),(397,762,-2.2),(396,838,-1.2),(405,853,-.6),(400,885,-.2),(401,905,0),(396,945,.4),(397,992,.8)],[(420,774,-3.7),(424,792,-3.2),(417,825,-1.8),(419,850,-1),(419,892,-.4),(424,912,0),(410,947,.4),(406,992,1.2)]]
    z+=[trubka(B(p),.17)for p in P]
    J=[[(329,955,1.0),(334,987,1.2),(342,1067,1.6),(360,1160,2.2),(375,1217,2.4),(395,1262,2.0),(398,1285,1.8)],[(397,990,.8),(399,1055,1.0),(404,1117,1.6),(409,1192,2.0),(412,1285,2.0)],[(406,990,1.2),(406,1067,-.4),(412,1130,-1.2),(419,1205,-1.4),(422,1285,-1.4)]]
    z+=[trubka(B(p),.15)for p in J];s=spoj(*z);iz=spoj(*[trubka(B(p)[0 if i else 1:],.62,seg=10,krok=1.5,konce=False)for i,p in enumerate(J)]);return s,iz
med=lambda:trubka(B([(333,866,1.0),(330,880,1.0),(330,905,1.0),(328,957,1.0)]),.24,seg=8)
buzirka=lambda:trubka(B([(329,1152,2.2),(332,1185,2.2),(339,1230,2.2),(347,1268,2.0),(352,1287,1.8)]),.68,seg=14)
def uvazy():
    """tenké drátky, které drží pásek u trubičky"""
    z=[]
    for k in range(4):
        for d in(-1/3,1/3,2/3,4/3):
            t=(2*k+d)*pi
            if not draha()[0]+.5<t<draha()[1]-.9:continue
            c=misto(t);e=np.array([-np.sin(t),0,np.cos(t)]);a=np.linspace(.6,2*pi+.75,15);z.append(trubka([c+e*(-.05+1.05*np.cos(q))+np.array([0,1.95,0])*np.sin(q)for q in a],.07,seg=4,krok=.7,konce=False))
            z.append(trubka([c-e*.9+[0,.9*(1 if d in(-1/3,1/3)else -1),0],np.r_[0,c[1]+1.2,0]+e*3.2,np.r_[0,c[1]+1.3,0]+e*1.72],.07,seg=4,konce=False))
    return spoj(*z)
def dily():
    d,iz=dratky();return{'Banka':(banka(),'sklo'),'Nozka':(nozka(),'nozka'),'Izolace vodicu':(iz,'nozka'),'Patice':(patice(),'mosaz'),'Vnitrek patice':(vnitrek(),'vnitrek'),'Izolator':(izolator(),'plast'),'Kontakt':(kontakt(),'kontakt'),
        'LED pasek':(spirala(),'pasek'),'Dratky':(d,'drat'),'Uvazy':(uvazy(),'drat'),'Medeny drat':(med(),'med'),'Buzirka':(buzirka(),'plast')}
if __name__=='__main__':
    for n,(s,m)in dily().items():print(f'{n:16s}{m:9s}{len(s.P):6d} bodů {len(s.T):6d} trojúhelníků',s.P.min(0).round(2),s.P.max(0).round(2))
