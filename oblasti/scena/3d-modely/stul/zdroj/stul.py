"""Stůl podle vzoru, surové dřevo. x = šířka, y = délka, z = nad novou dlažbou, cm. Uloží stul.npz a dil0.png"""
from drevo_nabytek import *
# ---- ROZMĚRY (odhad podle vzoru) ----
DELKA=240;SIRKA=80;VYSKA=76;TL_DESKA=7;NOHA=14;PRESAH=6;LUB=(4,10)
FOSNY=np.array([.24,.27,.23,.26])*SIRKA    # čtyři široké fošny, stůl má působit masivně (přání uživatele, vzor jich má šest)
def uprav(a,vlevo,vpravo,r=3.2):           # vnitřní strany fošen k sobě těsně doléhají až na konec, vnější rohy desky jsou ohlazené
    def f(V):
        V=V.copy();u=V[...,0];d=np.minimum(u,DELKA-u);t=np.clip(1-d/r,0,1);pul=r*.7*(1-np.sqrt(1-t*t*.98));v=V[...,1].copy()
        for sg,vnejsi in((-1,vlevo),(1,vpravo)):
            q=np.clip(v*sg/(a/2),0,None)
            if vnejsi:V[...,1]-=sg*pul*np.clip(v*sg/a+.5,0,1)
            else:m=np.abs(np.where(v*sg>0,v,0)).max(1,keepdims=True);V[...,1]=np.where(v*sg>0,V[...,1]*(a/2)/m,V[...,1])
        return V
    return f
D=[];C=[];x=0;r=np.random.default_rng(5);sp=VYSKA-TL_DESKA
for i,w in enumerate(FOSNY):
    D.append(do(dil(DELKA,w-.05,TL_DESKA,211+13*i,int(r.integers(6,11)),R=.5,opotreb=.9,uprava=uprav(w-.05,i==0,i==len(FOSNY)-1)),(x+w/2,0,sp+TL_DESKA/2+r.uniform(-.05,.05)),Yy,X,(0,0,1)));C+=[(i,'c0'),(i,'c1')];x+=w
    T=D[-1]['T'];b,a=int(TL_DESKA*PX),T.shape[0]//2-int(TL_DESKA*PX)        # boky fošen ve spáře jsou tmavé
    if i<len(FOSNY)-1:T[2:b-2]*=.7
    if i:T[b+a+2:2*b+a-2]*=.7
n0,n1_=PRESAH+NOHA/2,SIRKA-PRESAH-NOHA/2
for j,(x,y) in enumerate([(n0,n0),(n1_,n0),(n0,DELKA-n0),(n1_,DELKA-n0)]):D.append(do(dil(sp+.4,NOHA,NOHA,310+7*j,3,R=.8),(x,y,0),Zz,X,Yy))
zl=sp-LUB[1]/2+.05;u=PRESAH+1+LUB[0]/2                      # lub je 1 cm za lícem nohou
for j,y in enumerate((u,DELKA-u)):D.append(do(dil(SIRKA-2*PRESAH-2*NOHA+1,LUB[1],LUB[0],360+7*j,2,R=.35),(PRESAH+NOHA-.5,y,zl),X,Zz,Yy))
for j,x in enumerate((u,SIRKA-u)):D.append(do(dil(DELKA-2*PRESAH-2*NOHA+1,LUB[1],LUB[0],390+7*j,7,R=.35),(x,PRESAH+NOHA-.5,zl),Yy,Zz,X))
W=H=4096;A,pos=atlas(D,W,H,[(i,k,D[i]['C'][0 if k=='c0' else 1]) for i,k in C]);v,q,f=sit(D,pos,W,H,{k:pos[k] for k in C})
np.savez('stul.npz',v0=v,u0=q,f0=f);cv2.imwrite('dil0.png',(A*255).astype('u1'));print(len(v),len(f),v.min(0),v.max(0),max(p[1]+p[3] for p in pos.values()))
