import os
KOREN=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZD=os.path.join(KOREN,'zdroje','');TX=os.path.join(KOREN,'textury','')
import cv2,numpy as np
from scipy.ndimage import gaussian_filter as gf
Q=cv2.imread(ZD+'dlazdice-rovna.png').astype('f4')[14:-14,14:-14]
def polozit(sirka,delka,x0,y0,C,seed=3,A=30.0,SP=.3):
    """dlažba 30x30 cm se spárou SP; (x0,y0) = roh některé celé dlaždice; vrací obraz v C px/cm"""
    r=np.random.default_rng(seed);W,H=int(sirka*C),int(delka*C);k=C/16
    n=lambda s,h=H,w=W:(lambda a:(a-a.mean())/a.std())(gf(r.standard_normal((h,w),dtype='f4'),max(s*k,.35)))
    sp=np.array([78,84,88],'f4')*(1+.10*n(1.1)+.08*n(5))[...,None];out=sp.copy()     # spára: jemný písek ve stínu
    px=int(round(A*C));yy,xx=np.mgrid[0:px+12,0:px+12].astype('f4')-6
    P=A+SP;ia=int(np.floor(-x0/P))-1;ja=int(np.floor(-y0/P))-1
    for j in range(ja,ja+int(delka/P)+4):
        for i in range(ia,ia+int(sirka/P)+4):
            X=(x0+i*P+r.normal(0,.018))*C;Y=(y0+j*P+r.normal(0,.018))*C;rot=int(r.integers(4));fl=r.random()<.5;tn=1+r.normal(0,.022);an=r.normal(0,.0004)
            ox,oy=int(np.floor(X))-6,int(np.floor(Y))-6
            if ox>=W or oy>=H or ox+px+12<=0 or oy+px+12<=0:continue
            t=np.rot90(Q,rot);t=t[:,::-1] if fl else t
            t=cv2.resize(np.ascontiguousarray(t),(px+12,px+12),interpolation=cv2.INTER_CUBIC if C>20 else cv2.INTER_AREA)
            lum=t.mean((0,1));t=lum+(gf(t,(9*k,9*k,0))-lum)*.55
            fx=X-np.floor(X);fy=Y-np.floor(Y);u=xx-fx;v=yy-fy;u,v=u+an*v,v-an*u
            e=np.minimum(np.minimum(u,px-u),np.minimum(v,px-v))
            wv=gf(r.standard_normal(e.shape).astype('f4'),6*k+.3);e=e+wv/wv.std()*.45*k-np.clip(gf(r.standard_normal(e.shape).astype('f4'),2.2*k+.3)*(2.2*k*3.5)-1.6,0,1.2)*2.2*k
            q=np.maximum(0,.35*C-np.maximum(0,np.minimum(u,px-u)))**2+np.maximum(0,.35*C-np.maximum(0,np.minimum(v,px-v)))**2;e=np.minimum(e,.35*C-np.sqrt(q)+.0) if C>4 else e
            m=np.clip(e+.5,0,1)[...,None]
            hr=np.exp(-np.maximum(e,0)/(.13*C));sm=np.where((v<px/2)&(v<u)&(v<px-u)|(u<v)&(u<px-v)&(u<px/2),1.,-1.)   # sražená hrana
            t=t*tn*(1-.10*hr)[...,None]
            a0,b0=max(0,-oy),max(0,-ox);a1,b1=min(px+12,H-oy),min(px+12,W-ox);s=(slice(oy+a0,oy+a1),slice(ox+b0,ox+b1))
            out[s]=out[s]*(1-m[a0:a1,b0:b1])+t[a0:a1,b0:b1]*m[a0:a1,b0:b1]
    # surový beton: písek a drobný štěrk vystupují, mezi nimi póry; matné, bez odlesků
    zr=n(1.15);hr_=n(2.1);je=n(.6)
    h=np.tanh(zr*.9)*.9+np.tanh(hr_*.8)*1.15+.30*je
    ka=np.clip(n(2.0)-1.75,0,1.1);por=np.clip(n(1.25)-1.9,0,1);dira=np.clip(n(2.8)-2.75,0,.9)
    h=h+1.3*ka-1.9*por-3.2*dira
    gy,gx=np.gradient(h);st=np.clip((-gx*.45-gy*.8),-1.3,1.3)
    zem=n(3.2);bar=np.stack([1+.0015*zem,1+.0005*zem,1-.0015*zem],2)
    f=1+.082*st+.036*np.tanh(h*.7)+.040*je+.030*zr+.045*ka-.20*por-.42*dira+.008*n(30)
    out*=f[...,None]*bar
    return out.clip(0,255).astype('u1')
