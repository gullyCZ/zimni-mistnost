"""Stolek pod výčep ve stylu stolu, surové dřevo. x = šířka, y = hloubka (0 = vpředu, 60 = ke zdi), z = nad novou dlažbou, cm. Uloží stolek.npz a dil0.png"""
from drevo_nabytek import *
# ---- ROZMĚRY (výšku, tloušťku desky a nohy určil uživatel, ostatní je odhad) ----
SIRKA=80;HLOUBKA=60;VYSKA=96;TL_DESKA=7;NOHA=12;PRESAH=2;LUB=(4,10);PRICKA=(4,8);PRICKA_Z=20
FOSNY=np.array([.34,.32,.34])*HLOUBKA      # tři široké fošny napříč, stejný ráz jako stůl
def uprav(a,predni,zadni,r=3.2):           # fošny k sobě těsně doléhají, vnější rohy desky jsou ohlazené
    def f(V):
        V=V.copy();u=V[...,0];d=np.minimum(u,SIRKA-u);t=np.clip(1-d/r,0,1);pul=r*.7*(1-np.sqrt(1-t*t*.98));v=V[...,1].copy()
        for sg,vnejsi in((-1,predni),(1,zadni)):
            if vnejsi:V[...,1]-=sg*pul*np.clip(v*sg/a+.5,0,1)
            else:m=np.abs(np.where(v*sg>0,v,0)).max(1,keepdims=True);V[...,1]=np.where(v*sg>0,V[...,1]*(a/2)/m,V[...,1])
        return V
    return f
D=[];C=[];y=0;r=np.random.default_rng(8);sp=VYSKA-TL_DESKA
for i,w in enumerate(FOSNY):
    n=int(r.integers(2,5));se=517+13*i
    while any(k[0]<14 or k[0]>SIRKA-14 for k in Drevo(se,SIRKA,w-.05,TL_DESKA,n).K):se+=100      # suky ne až u čela fošny
    D.append(do(dil(SIRKA,w-.05,TL_DESKA,se,n,R=.5,opotreb=.9,uprava=uprav(w-.05,i==0,i==len(FOSNY)-1)),(0,y+w/2,sp+TL_DESKA/2+r.uniform(-.05,.05)),X,Yy,Zz));C+=[(i,'c0'),(i,'c1')];y+=w
    T=D[-1]['T'];b,a=int(TL_DESKA*PX),T.shape[0]//2-int(TL_DESKA*PX)
    if i<len(FOSNY)-1:T[2:b-2]*=.7
    if i:T[b+a+2:2*b+a-2]*=.7
o=PRESAH+NOHA/2
for j,(x,y) in enumerate([(o,o),(SIRKA-o,o),(o,HLOUBKA-o),(SIRKA-o,HLOUBKA-o)]):D.append(do(dil(sp+.4,NOHA,NOHA,610+7*j,4,R=.8),(x,y,0),Zz,X,Yy))
zl=sp-LUB[1]/2+.05;u=PRESAH+1+LUB[0]/2;m=PRESAH+NOHA-.5     # lub je 1 cm za lícem nohou
for j,y in enumerate((u,HLOUBKA-u)):D.append(do(dil(SIRKA-2*m,LUB[1],LUB[0],660+7*j,2,R=.35),(m,y,zl),X,Zz,Yy))
for j,x in enumerate((u,SIRKA-u)):D.append(do(dil(HLOUBKA-2*m,LUB[1],LUB[0],690+7*j,1,R=.35),(x,m,zl),Yy,Zz,X))
for j,x in enumerate((o,SIRKA-o)):D.append(do(dil(HLOUBKA-2*m,PRICKA[1],PRICKA[0],720+7*j,1,R=.35),(x,m,PRICKA_Z+PRICKA[1]/2),Yy,Zz,X))   # příčky jen po stranách, zepředu je volno na sud
W=H=2560;A,pos=atlas(D,W,H,[(i,k,D[i]['C'][0 if k=='c0' else 1]) for i,k in C]);v,q,f=sit(D,pos,W,H,{k:pos[k] for k in C})
np.savez('stolek.npz',v0=v,u0=q,f0=f);cv2.imwrite('dil0.png',(A*255).astype('u1'));print(len(v),len(f),v.min(0),v.max(0),max(p[1]+p[3] for p in pos.values()))
