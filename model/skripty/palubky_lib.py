import os
KOREN=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZD=os.path.join(KOREN,'zdroje','');TX=os.path.join(KOREN,'textury','')
import cv2,numpy as np
from scipy.ndimage import gaussian_filter as gf
# ---- NASTAVENÍ BARVY A LAKU (tvar, suky ani kresba se tím nemění) ----
BARVA=dict(odstin=(1.,1.,1.),sytost=1.,tmavost=1.)     # odstin = RGB lazury; tmavost >1 = tmavší
LAK=0.                                                 # 0 = surové dřevo, 1 = vysoký lesk
KRYCI=8.8
_f=cv2.imread(ZD+'palubky-tatran-textura.png').astype('f4');_k=1878/1792
def _zdroje():
    y0,y1=int(150*_k),int(1905*_k);LN=[744,970,1206,1442,1679];L=[]
    for a,b in zip(LN,LN[1:]):L.append(cv2.resize(_f[y0:y1,a+4:b+4],(234,y1-y0),interpolation=cv2.INTER_CUBIC))
    p=_f[y0:y1,1683:1683+178];q=L[0][:,-46:];r=np.linspace(0,1,14)[None,:,None];m=np.zeros((y1-y0,234,3),'f4');m[:,:178]=p;m[:,188:]=q;m[:,174:188]=p[:,-1:]*(1-r)+q[:,:1]*r;L.append(m)
    o=[]
    for z in L:
        z=np.rot90(z).copy()[::-1]                    # vlákna vodorovně, spára dole
        l=gf(z,(60,230,0),mode='nearest');o.append(np.clip(z/l*np.array([148,193,220],'f4'),0,255))   # srovnané osvětlení fotky
    return o
ZP=_zdroje();PP=234/KRYCI
def obarvi(a,B=None):
    B=B or BARVA;x=(a/255.)**2.2;g=x.mean(-1,keepdims=True);x=g+(x-g)*B['sytost'];x=np.clip(x,0,1)**B['tmavost'];x=x*np.array(B['odstin'][::-1],'f4');return np.clip(x,0,1)**(1/2.2)*255
def palubka(delka,i,C,r):
    s=ZP[i];Lc=s.shape[1]/PP;sx=max(r.uniform(.97,1.08),delka/(Lc-.1));n=min(delka/sx,Lc-.1);x=r.uniform(0,Lc-n);a=s[:,int(x*PP):int((x+n)*PP)]
    if r.random()<.5:a=a[:,::-1]
    W,H=int(round(delka*C)),int(round(KRYCI*C));a=cv2.resize(np.ascontiguousarray(a),(W,H),interpolation=cv2.INTER_AREA if C<PP else cv2.INTER_CUBIC);a=a+.9*(a-gf(a,(1.5,1.5,0)))
    m=lambda sy,sx_:(lambda q:(q-q.mean())/q.std())(gf(r.standard_normal((H,W),dtype='f4'),(sy*C/24,sx_*C/24)))
    v=.013*m(1.0,34)+.010*m(2.6,70)+.007*m(.7,5);a=a*(1+v)[...,None]*(1+r.normal(0,.028))*np.array([1+r.normal(0,.012),1,1],'f4');g=a.mean(2)
    return a,(g-gf(g,(C*.4,C*1.2)))/70+v*6
def strop(sirka,delka,C,seed,useky=None,y0=0.):
    r=np.random.default_rng(seed);W,H=int(sirka*C),int(delka*C);im=np.zeros((H,W,3),'f4');hh=np.zeros((H,W),'f4');useky=useky or [(0,sirka)];y=-y0;fr=[];last=[];n=0
    while y<delka:
        if not fr:
            fr=list(r.permutation(5))
            while last and fr[0]==last[-1]:fr=list(r.permutation(5))
        i=int(fr.pop(0));last.append(i);n+=1
        for u,v in useky:
            a,h=palubka(v-u,(i+(0 if len(useky)<3 else int(r.integers(2))))%5,C,r);Y=int(round(y*C));X=int(round(u*C));c=max(0,-Y);a,h=a[c:],h[c:];Y=max(0,Y);h_=min(a.shape[0],H-Y);w_=min(a.shape[1],W-X)
            if h_>0:im[Y:Y+h_,X:X+w_]=a[:h_,:w_];hh[Y:Y+h_,X:X+w_]=h[:h_,:w_]
        y+=KRYCI
    return obarvi(im.clip(0,255)).astype('u1'),hh,n
