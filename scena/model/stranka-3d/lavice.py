"""Lavice k levé zdi podle vzoru: tvar a neutrální kresba dřeva (barva se násobí až v zobrazení).
x = od zdi, y = podél zdi, z = nad novou dlažbou, vše v cm. Uloží lavice.npz, dil0.png, dil1.png"""
import numpy as np,cv2
from scipy.ndimage import gaussian_filter as gf, gaussian_filter1d as g1
# ---- ROZMĚRY (odhad podle vzoru) ----
DELKA=360;VYSKA=95;SEDAK=45;TL_SEDAK=6;TL_OPER=5;HL_SEDAK=45;PRICNIK=10;NOHA=12;LUB=(3,12);NOHY=(20,127,233,340)
PX=11
def n1(r,n,sig):q=g1(r.standard_normal(n+int(8*sig)),sig,mode='reflect')[int(4*sig):int(4*sig)+n];return (q-q.mean())/(q.std()+1e-9)
def n2(r,sh,sy,sx):
    fy,fx=max(1,int(sy/4)),max(1,int(sx/4));q=gf(r.standard_normal((sh[0]//fy+4,sh[1]//fx+4),dtype='f4'),(sy/fy,sx/fx))
    if fy*fx>1:q=cv2.resize(q,(q.shape[1]*fx,q.shape[0]*fy),interpolation=cv2.INTER_CUBIC)
    q=q[:sh[0],:sh[1]];return (q-q.mean())/(q.std()+1e-9)
class Drevo:
    """prostorová kresba smrku: letokruhy kolem dřeně, suky jako větve; čelo i plochy na sebe navazují"""
    def __init__(s,seed,L,a,b,suku):
        r=s.r=np.random.default_rng(seed);s.L=L;s.U=np.linspace(0,L,max(int(L*2),8));n=len(s.U)
        s.vc=r.uniform(-.22,.22)*a+r.uniform(-.012,.012)*(s.U-L/2)+.9*n1(r,n,70);sg=r.choice([-1,1])
        s.wc=sg*(b/2+r.uniform(1.5,5))+r.uniform(-.012,.012)*(s.U-L/2)+.55*n1(r,n,50)
        s.rw=r.uniform(.42,.56);s.K=[]
        for u in np.sort(r.uniform(0,L,suku)):s.K.append((u,np.arctan2(-sg,0)+r.uniform(-1.25,1.25),r.uniform(.35,1.15),r.random()<.35))
    def __call__(s,u,v,w,sum_):
        vc=np.interp(u,s.U,s.vc).astype('f4');wc=np.interp(u,s.U,s.wc).astype('f4');dv,dw=v-vc,w-wc;R=np.hypot(dv,dw)+sum_;jad=np.zeros_like(R);lem=np.zeros_like(R);kr=np.zeros_like(R)
        for u0,th,rk,mrtvy in s.K:
            m=np.abs(u-u0)<16
            if not m.any():continue
            al=dv[m]*np.cos(th)+dw[m]*np.sin(th);t=-dv[m]*np.sin(th)+dw[m]*np.cos(th);q=rk*np.clip(al/7,.25,1.1);d=np.hypot((u[m]-u0-.22*al)/1.25,t);d=np.where(al>0,d,99)
            R[m]-=1.5*q*np.exp(-(d/(2.3*q))**1.6);c=np.clip((q-d)*7,0,1);jad[m]=np.maximum(jad[m],c);kr[m]=np.where(c>0,d/.13,kr[m]);lem[m]=np.maximum(lem[m],np.maximum(np.exp(-((d-q)/.10)**2)*(1. if mrtvy else .30),.16*np.exp(-np.clip(d-q,0,None)/(.8*q))))
        f=(R/s.rw)%1;let=np.where(f<.86,(f/.86)**2.6,1-(f-.86)/.14);let=let*(.75+.25*np.sin(R/s.rw*.9+1.3*np.sin(R/s.rw*.31)))
        return let,jad,lem,.5+.5*np.sin(kr*2*np.pi)
def barva(D,u,v,w,r,celo=False,hrana=None):
    sh=u.shape;px=PX;y=(lambda sy,sx:n2(r,sh,sy*px,sx*px))
    let,jad,lem,kr=D(u,v,w,(.10*y(1.6,28)+.045*y(.5,7)) if not celo else .05*y(1,1))
    if celo:t=.80+.17*(1-let);t*=1+.018*y(.12,.12)
    else:t=1-.095*let*(.55+.45*np.clip(.5+.6*y(2.5,30),0,1.4));t*=1+.014*y(.05,7)+.012*y(.10,2.2)+.014*y(.9,22)+.014*y(5,14)   # surové dřevo: kresba jemná jako na palubkách
    t=t*(1-.36*jad)*(1-.30*kr*jad)*(1-.42*lem)
    s=np.ones(sh,'f4')
    if not celo:                                      # stopy používání: tmavší šmouhy po letech, otlučená místa, dírky, vlasové praskliny
        sm=.85*np.clip(y(.55,3.6)+.55*y(2.5,9)-1.15,0,1.6);s*=1-.035*sm*np.clip(.5+.5*y(4,14),0,1.2);s*=1-.05*np.clip(y(.07,1.6)-1.95,0,1)
        for _ in range(int(sh[0]*sh[1]/px**2/900)):
            a,b=r.integers(3,sh[0]-3),r.integers(5,sh[1]-5);cv2.ellipse(s,(int(b),int(a)),(int(r.integers(1,4)),1),float(r.uniform(-20,20)),0,360,float(r.uniform(.35,.7)),-1,cv2.LINE_AA)
        for _ in range(int(sh[0]*sh[1]/px**2/5000)):
            a,b,l=r.integers(6,sh[0]-6),r.integers(0,sh[1]-10),int(r.uniform(10,45)*px);X=np.arange(0,l,6);Y=a+np.cumsum(r.normal(0,.35,len(X)));cv2.polylines(s,[np.int32(np.c_[(b+X)*8,Y*8])],False,.42,1,cv2.LINE_AA,3)
    if hrana is not None:t=t*(1+0*hrana*(1+.5*(0 if celo else y(.5,5))))        # ohlazené hrany jsou světlejší
    t=np.clip(t*s,.05,1.12)[...,None];zem=np.array([.80,.90,1.]);k=np.clip((1-t)*1.25,0,1);zem=zem*(1-jad[...,None]*np.array([.42,.16,0.]))      # tmavé partie teplejší (BGR)
    return np.clip(t*(1-k*(1-zem)*.9)*.97,0,1)
def dil(L,a,b,seed,suku,R=.7,opotreb=1.,uprava=None):
    """hranol délky L, šířka a (v), tloušťka b (w); zaoblené nerovné hrany"""
    r=np.random.default_rng(seed+7);D=Drevo(seed,L,a,b,suku);ys=np.unique(np.r_[0,.12,.3,.6,np.linspace(1.2,L-1.2,max(int(L/2.2),16)),L-.6,L-.3,L-.12,L]);n=len(ys);vtl=np.interp(ys,[0,.12,.3,.6,L-.6,L-.3,L-.12,L],[.42,.2,.08,0,0,.08,.2,.42])
    P=[];S=[];per=2*(a+b);rad=[np.clip(R*(1+opotreb*(.28*n1(r,n,9)+.22*n1(r,n,2.2))),.25,2.2) for _ in range(4)];vl=[opotreb*(.11*n1(r,n,16)+.035*n1(r,n,4)) for _ in range(4)]
    rohy=[(1,-1),(1,1),(-1,1),(-1,-1)];s0=0
    for k in range(4):                       # stěna k: 0 = +v... pořadí po obvodu
        (p,q),(p2,q2)=rohy[k],rohy[(k+1)%4];l=b if k%2==0 else a;m=6
        # půlka zaoblení, rovina, půlka zaoblení
        fl=np.linspace(0,1,max(3,int(l/3)));nn=((1,0),(0,1),(-1,0),(0,-1))[k];np_=((0,-1),(1,0),(0,1),(-1,0))[k];nq=((0,1),(-1,0),(0,-1),(1,0))[k]
        A=np.array([p*a/2,q*b/2]);B=np.array([p2*a/2,q2*b/2]);r1,r2=rad[k],rad[(k+1)%4];tt=np.array(nq)
        for j in range(m):
            g=np.pi/4*(1-j/m);c=A[None]+r1[:,None]*(tt-np.array(nn));P.append(c+r1[:,None]*(np.cos(g)*np.array(nn)-np.sin(g)*tt)+(vl[k]*np.cos(2*g))[:,None]*np.array(nn));S.append(s0+R*j/m)
        for f in fl:
            P.append((A[None]+r1[:,None]*tt)*(1-f)+(B[None]-r2[:,None]*tt)*f+vl[k][:,None]*np.array(nn));S.append(s0+R+(l-2*R)*f)
        for j in range(1,m+1):
            g=np.pi/4*j/m;c=B[None]+r2[:,None]*(-tt-np.array(nn));P.append(c+r2[:,None]*(np.cos(g)*np.array(nn)+np.sin(g)*tt)+(vl[k]*np.cos(2*g))[:,None]*np.array(nn));S.append(s0+l-R+R*j/m)
        s0+=l
    P=np.array(P).transpose(1,0,2);S=np.array(S);P=P*(1-vtl[:,None,None]*2/np.array([a,b]))
    Y=np.repeat(ys[:,None],len(S),1);V=np.stack([Y,P[...,0],P[...,1]],2)
    if uprava:V=uprava(V)
    H,W=int(round(per*PX)),int(round(L*PX));sv=(np.arange(H)+.5)/PX;vv=np.interp(sv,[0,b,b+a,2*b+a,per],[a/2,a/2,-a/2,-a/2,a/2]);ww=np.interp(sv,[0,b,b+a,2*b+a,per],[-b/2,b/2,b/2,-b/2,-b/2])
    he=np.zeros(H)
    for e in(0,b,b+a,2*b+a,per):he=np.maximum(he,np.exp(-((sv-e)/(R*.9))**2))
    uu=np.repeat(((np.arange(W)+.5)/PX)[None],H,0).astype('f4');T=barva(D,uu,np.repeat(vv[:,None],W,1).astype('f4'),np.repeat(ww[:,None],W,1).astype('f4'),r,hrana=np.repeat(he[:,None],W,1))
    C=[]
    for u in(0,L):
        h,w=max(int(b*PX),4),max(int(a*PX),4);v_,w_=np.meshgrid(np.linspace(-a/2,a/2,w),np.linspace(-b/2,b/2,h));C.append(barva(D,np.full(v_.shape,u,'f4'),v_.astype('f4'),w_.astype('f4'),r,celo=True))
    return dict(V=V,S=S,ys=ys,T=T,C=C,a=a,b=b,L=L)
# ---- sestava: osy (délka, šířka v, tloušťka w) -> místnost ----
def do(d,o,eu,ev,ew):d['O']=np.array(o,float);d['E']=np.array([eu,ev,ew],float);return d
X,Yy,Zz=(1,0,0),(0,1,0),(0,0,1);G=TL_OPER+HL_SEDAK;st=HL_SEDAK/2-.15
velke=[];male=[]
hz=SEDAK-TL_SEDAK-4;velke.append(do(dil(DELKA,VYSKA-hz,TL_OPER,11,11,R=.8),(TL_OPER/2,0,(VYSKA+hz)/2),Yy,Zz,X))
velke.append(do(dil(DELKA,st,TL_SEDAK,23,9,R=.55),(TL_OPER+.45+st/2,0,SEDAK-TL_SEDAK/2),Yy,X,(0,0,1)))
velke.append(do(dil(DELKA,st,TL_SEDAK,35,8,R=1.0,opotreb=1.25),(G-st/2,0,SEDAK-TL_SEDAK/2),Yy,X,(0,0,1)))
xl=G-2-3-NOHA-LUB[0]/2;velke.append(do(dil(DELKA-16,LUB[1],LUB[0],47,9,R=.4),(xl,8,SEDAK-TL_SEDAK-LUB[1]/2),Yy,Zz,X))
def konec(V):                                  # seříznutý přední konec příčníku jako ve vzoru
    V=V.copy();L=HL_SEDAK-2.3;t=np.clip((V[...,0]-(L-4.2))/4.2,0,1);dno=-PRICNIK/2+4.4*t**1.7;q=(V[...,1]+PRICNIK/2)/PRICNIK;V[...,1]=dno+q*(PRICNIK/2-dno);return V
hp=SEDAK-TL_SEDAK-PRICNIK
for i,y in enumerate(NOHY):
    male.append(do(dil(HL_SEDAK-2.3,PRICNIK,NOHA,60+i,2,R=.5,uprava=konec),(TL_OPER+.3,y,hp+PRICNIK/2),X,Zz,Yy))
    for j,x in enumerate((TL_OPER+.5+NOHA/2,G-2-3-NOHA/2)):male.append(do(dil(hp+.8,NOHA,NOHA,80+10*i+j,2,R=.55),(x,y,0),Zz,X,Yy))
# ---- atlasy ----
def atlas(D,W,H,kusy):
    A=np.zeros((H,W,3),'f4');out=[];x=y=rh=0
    polozky=[(i,'t',d['T']) for i,d in enumerate(D)]+kusy
    pos={}
    for i,k,t in sorted(polozky,key=lambda q:-q[2].shape[0]):
        h,w=t.shape[:2]
        if x+w+4>W:x=0;y+=rh+4;rh=0
        assert y+h<=H,(y+h,H);A[y:y+h,x:x+w]=t;pos[i,k]=(x,y,w,h)
        # přesah okrajů kvůli zmenšování
        A[y:y+h,x+w:min(x+w+4,W)]=t[:,-1:];A[y+h:min(y+h+4,H),x:x+w]=t[-1:];x+=w+4;rh=max(rh,h)
    return A,pos
def sit(D,pos,W,H,cap):
    v=[];uv=[];f=[];n0=0
    for i,d in enumerate(D):
        ny,ns=d['V'].shape[:2];Q=d['V'].reshape(-1,3)@d['E']+d['O'];x,y,w,h=pos[i,'t'];per=2*(d['a']+d['b']);U=np.stack([np.repeat((x+np.clip(d['ys']/d['L'],.0005,.9995)*w)[:,None],ns,1),np.repeat((y+np.clip(d['S']/per,.0005,.9995)*h)[None],ny,0)],2).reshape(-1,2)
        I=np.arange(ny*ns).reshape(ny,ns);a,b,c,e=I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:];F=np.concatenate([np.stack([a,b,c],2).reshape(-1,3),np.stack([a,c,e],2).reshape(-1,3)])
        rucka=np.sign(np.linalg.det(d['E']));F=F if rucka<0 else F[:,::-1]
        v.append(Q);uv.append(U);f.append(F+n0);n0+=len(Q)
        for k,yi in(('c0',0),('c1',ny-1)):
            if (i,k) not in cap:continue
            x,y,w,h=cap[i,k];K=d['V'][yi];mid=K.mean(0,keepdims=True);KK=np.r_[K,mid];Uv=np.c_[x+np.clip(KK[:,1]/d['a']+.5,.01,.99)*w,y+np.clip(KK[:,2]/d['b']+.5,.02,.98)*h];m=len(K);t=np.arange(m-1);F=np.c_[t,t+1,np.full(m-1,m)];F=np.r_[F,[[m-1,0,m]]]
            if (k=='c0')==(rucka>0):F=F[:,::-1]
            v.append(KK@d['E']+d['O']);uv.append(Uv);f.append((('m' in k) and F or F)+n0);n0+=len(KK)
    uv=np.concatenate(uv)/[W,H];uv[:,1]=1-uv[:,1];return np.concatenate(v),uv,np.concatenate(f)
W0,H0,W1,H1=4096,3200,2048,2048
A0,p0=atlas(velke,W0,H0,[])
cp=[(('v',i),k,d['C'][j]) for i,d in enumerate(velke) for j,k in enumerate(('c0','c1'))]+[(('m',i),'c1',d['C'][1]) for i,d in enumerate(male) if i%3==0]
A1=np.zeros((H1,W1,3),'f4');x=y=rh=0;p1={}
for i,k,t in sorted([(i,'t',d['T']) for i,d in enumerate(male)]+cp,key=lambda q:-q[2].shape[0]):
    h,w=t.shape[:2]
    if x+w+5>W1:x=0;y+=rh+5;rh=0
    assert y+h<=H1;A1[y:y+h,x:x+w]=t;p1[i,k]=(x,y,w,h);A1[y:y+h,x+w:x+w+4]=t[:,-1:];A1[y+h:y+h+4,x:x+w]=t[-1:];x+=w+5;rh=max(rh,h)
print('atlas1 vyuzito',y+rh)
v0,u0,f0=sit(velke,p0,W0,H0,{})
v1,u1,f1=sit(male,{k:q for k,q in p1.items() if k[1]=='t'},W1,H1,{(i[1],k):q for (i,k),q in p1.items() if k!='t' and i[0]=='m'})
# čela velkých desek leží v malém atlasu
for i,d in enumerate(velke):
    c=sit([d],{(0,'t'):(0,0,1,1)},W1,H1,{(0,k):p1[('v',i),k] for k in('c0','c1')});n=d['V'].shape[0]*d['V'].shape[1];F=c[2][(c[2]>=n).all(1)]-n;f1=np.r_[f1,F+len(v1)];v1=np.r_[v1,c[0][n:]];u1=np.r_[u1,c[1][n:]]
np.savez('lavice.npz',v0=v0,u0=u0,f0=f0,v1=v1,u1=u1,f1=f1)
for i,A in enumerate((A0,A1)):cv2.imwrite(f'dil{i}.png',(A*255).astype('u1'))
print(len(v0),len(f0),len(v1),len(f1),v0.min(0),v0.max(0),v1.min(0),v1.max(0),A0[A0.sum(2)>0].mean(0))
