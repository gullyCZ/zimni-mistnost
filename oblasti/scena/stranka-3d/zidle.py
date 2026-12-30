"""Židle podle vzoru od uživatele (vzor-zidle.png), surové dřevo. x = od přední hrany nohou dozadu, y = šířka, z = nad novou dlažbou, cm."""
import drevo_nabytek as L;L.PX=18
from drevo_nabytek import *
# ---- kóty ze vzoru: výška 96, šířka 46, hloubka 49; ostatní odměřeno z obrázku (odhad) ----
SIRKA=46;VYSKA=96;SEDAK=46;TL=2.8;NOHA=5;PRESAH=3;HL_NOHY=38;SKLON=.167;KRAJ=1
D=[];C=[];P=NOHA/2;sp=SEDAK-TL;Y0,Y1=KRAJ+P,SIRKA-KRAJ-P;my=SIRKA-2*KRAJ-2*NOHA
def cast(d,o,eu,ev,ew,*cel):D.append(do(d,o,eu,ev,ew));C.extend((len(D)-1,c) for c in cel)
al=np.arctan(SKLON);T=np.array((np.sin(al),0,np.cos(al)));N=np.array((np.cos(al),0,-np.sin(al)));Z0=SEDAK+1
osa=lambda z:HL_NOHY-P+max(0,z-Z0)*SKLON                       # střed zadních sloupků, nad sedákem se zaklání
def sloupek(V):
    V=V.copy();u=V[...,0];t=np.clip((u-(VYSKA-3))/3,0,1);V[...,1]*=np.sqrt(1-.93*t*t);q=u-Z0;V[...,1]+=SKLON*np.where(q>3,q,np.where(q<-3,0,(q+3)**2/12));return V
for j,y in enumerate((Y0,Y1)):
    cast(dil(sp+.3,NOHA,NOHA,811+7*j,1,R=.4,opotreb=.6),(P,y,0),Zz,X,Yy)
    cast(dil(VYSKA,NOHA,NOHA,[873,866][j],2,R=.4,opotreb=.6,uprava=sloupek),(HL_NOHY-P,y,0),Zz,X,Yy,'c1')
hs=HL_NOHY-NOHA+PRESAH;w=hs/4                                  # sedák: čtyři lepené lamely napříč, vpředu zaoblené rohy
def predek(V,r=3.4):
    V=V.copy();u=V[...,0];d=np.minimum(u,SIRKA-u);t=np.clip(1-d/r,0,1);V[...,1]+=r*(1-np.sqrt(1-t*t*.98))*np.clip(.5-V[...,1]/w,0,1);return V
def tesne(V):
    V=V.copy();v=V[...,1].copy()
    for s in(-1,1):m=np.where(v*s>0,v*s,0).max(1,keepdims=True);V[...,1]=np.where(v*s>0,v*(w/2)/m,V[...,1])
    return V
s0=len(D)
for j in range(4):cast(dil(SIRKA,w,TL,872+9*j,[2,1,2,1][j],R=.22 if j else .5,opotreb=.5,uprava=(lambda V:predek(tesne(V))) if j==0 else tesne),(-PRESAH+w*(j+.5),0,sp+TL/2),Yy,X,(0,0,1),'c0','c1')
mx=HL_NOHY-2*NOHA+1;x0=NOHA-.5;yz=KRAJ+NOHA-.5
for (h,z,s) in((4,sp-1.95,911),(5,22,951)):                    # luby pod sedákem a trnože kolem dokola
    for j,x in enumerate((P-.3,HL_NOHY-NOHA+.6 if h==4 else HL_NOHY-P+.3)):cast(dil(my+1,h,2.2,s+7*j,1,R=.28,opotreb=.5),(x,yz,z),Yy,Zz,X)
    for j,y in enumerate((Y0-.3,Y1+.3)):cast(dil(mx,h,2.2,s+20+7*j,1,R=.28,opotreb=.5),(x0,y,z),X,Zz,Yy)
za,zb=58,88.4                                                  # vnitřek opěradla: nad spodní příčkou, pod horní deskou
cast(dil(my+1,4,2.5,1001,1,R=.3,opotreb=.5),(osa(za-2),yz,za-2),Yy,T,N)
def vlnka(V,a=8.1,kraj=5.2):
    V=V.copy();s=np.abs(V[...,0]/(my+1)*2-1);k=np.clip((.74-s)/.56,0,1);h=kraj+(a-kraj)*k*k*(3-2*k);V[...,1]=-a/2+(V[...,1]/a+.5)*h;return V
cast(dil(my+1,8.1,2.5,1013,1,R=.4,opotreb=.5,uprava=vlnka),(osa(zb)+4.05*T[0],yz,zb+4.05*T[2]),Yy,T,N)
zs=(za+zb)/2;vy=(zb-za)/np.cos(al);de=np.hypot(my,vy);c,s=my/de,vy/de;S=np.array((osa(zs),SIRKA/2,zs))
for j,g in enumerate((1,-1)):
    e=np.array((0,g*c,0))+s*T;cast(dil(de+.4,4.4,[2.2,1.95][j],1031+9*j,1,R=.28,opotreb=.5),S-e*(de+.4)/2,e,np.cross(N,e),N)
W,H=4096,3072;A,pos=atlas(D,W,H,[(i,k,D[i]['C'][0 if k=='c0' else 1]) for i,k in C]);v,q,f=sit(D,pos,W,H,{k:pos[k] for k in C})
np.savez('zidle.npz',v0=v,u0=q,f0=f);cv2.imwrite('dil0.png',(A*255).astype('u1'));print(len(v),len(f),v.min(0).round(1),v.max(0).round(1),max(p[1]+p[3] for p in pos.values()))
