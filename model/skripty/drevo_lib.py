import os
KOREN=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZD=os.path.join(KOREN,'zdroje','');TX=os.path.join(KOREN,'textury','')
import cv2,numpy as np
from scipy.ndimage import gaussian_filter as gf
FO=cv2.imread(ZD+'stare-drevo-foto.png').astype('f4');PC=7.0      # fotka cca 7 px/cm
HR=[((12,14),(97,104),0,620),((98,105),(169,177),0,622),((171,179),(248,247),0,684),((250,249),(337,337),0,684),((339,339),(420,416),0,684),((424,420),(515,515),6,678)]
def zdroj(i):
    (l0,r0),(l1,r1),x0,x1=HR[i];h=(l1-l0+r1-r0)/2;W=int((x1-x0));H=int(h);t=lambda a,b,x:a+(b-a)*x/684
    M=cv2.getPerspectiveTransform(np.float32([[x0,t(l0,r0,x0)+1],[x1,t(l0,r0,x1)+1],[x1,t(l1,r1,x1)-1],[x0,t(l1,r1,x0)-1]]),np.float32([[0,0],[W*4,0],[W*4,H*4],[0,H*4]]))
    return cv2.warpPerspective(FO,M,(W*4,H*4),flags=cv2.INTER_CUBIC)      # 28 px/cm
Z=[zdroj(i) for i in range(6)]
Z.append(Z[0][:,int(126*4):])      # 6 = prkno 0 bez světlého pruhu po lati
def prkno(delka,sirka,i,C,r,x=None):
    """kus prkna delka x sirka cm z fotky i, C px/cm; vrací (barva BGR, reliéf)"""
    s=Z[i];Lc=s.shape[1]/28;sx=max(r.uniform(.94,1.20),delka/(Lc-.1));nd=min(delka/sx,Lc-.1);x=r.uniform(0,Lc-nd) if x is None else x;a=s[:,int(x*28):int((x+nd)*28)]
    if r.random()<.5:a=a[:,::-1]
    if r.random()<.5:a=a[::-1]
    W,H=int(round(delka*C)),int(round(sirka*C));a=cv2.resize(np.ascontiguousarray(a),(W,H),interpolation=cv2.INTER_AREA if C<28 else cv2.INTER_CUBIC)
    a=np.clip(a+.55*(a-gf(a,(1.6,1.6,0))),0,255)
    n=lambda sy,sx_:(lambda q:(q-q.mean())/q.std())(gf(r.standard_normal((H,W),dtype='f4'),(sy,sx_)))
    vl=.045*n(.7*C/16,9*C/16)+.03*n(.45*C/16,26*C/16)+.02*n(.8*C/16,1.2*C/16)      # jemná kartáčovaná vlákna
    a=a*(1+vl)[...,None]*(1+r.normal(0,.05))*np.array([1+r.normal(0,.007),1,1+r.normal(0,.007)],'f4')
    g=a.mean(2);h=(g-gf(g,(C*.55,C*1.6)))/60+vl*2.2
    return a.clip(0,255),h
def rozvrh(delka,SIR,seed):
    q=np.random.default_rng(1000+seed)
    while True:
        s=[];
        while sum(s)<delka:s.append(float(q.choice(SIR)))
        z=delka-sum(s[:-1]);tri=any(s[k]==s[k+1]==s[k+2] for k in range(len(s)-2))
        if (z>=9 or delka<150) and not tri:return s
def strop(sirka,delka,C,seed,SIR=(10,12,15),useky=None,pruhu=99):
    """plocha sirka (podél prken) x delka (napříč); useky=[(od,do)] v cm jsou pole mezi trámy, řada je z jednoho prkna"""
    r=np.random.default_rng(seed);W,H=int(sirka*C),int(delka*C);im=np.zeros((H,W,3),'f4')+18;hh=np.zeros((H,W),'f4');useky=useky or [(0,sirka)];y=0;SI=rozvrh(delka,SIR,seed);last=[];info=[];fr=[];pr=0
    while y<delka-.01:
        b=min(SI.pop(0),delka-y)
        
        if not fr:
            fr=list(r.permutation(6))
            while last and fr[0] in last:fr=list(r.permutation(6))
        i=int(fr.pop(0));last=(last+[i])[-2:]
        if i==0:
            pr+=1
            if pr>pruhu:i=6
        for u,v in useky:
            q=i
            if i==0 and pruhu<99 and v-u<60:q=6          # světlý pruh jen v jednom poli
            a,h=prkno(v-u,b,q,C,r);Y=int(round(y*C));X=int(round(u*C));h_=min(a.shape[0],H-Y);w_=min(a.shape[1],W-X);im[Y:Y+h_,X:X+w_]=a[:h_,:w_]
            vy=r.normal(0,.03);e=np.minimum(np.arange(h_),h_-1-np.arange(h_))/C      # spoj pero a drážka: úzká tmavá linka
            j=np.exp(-(e/.055)**2);im[Y:Y+h_,X:X+w_]*=(1-.72*j)[:,None,None];hh[Y:Y+h_,X:X+w_]=h[:h_,:w_]*.35+vy*6-2.2*np.exp(-(e/.09)**2)[:,None]
        info.append((i,b));y+=b
    return im.clip(0,255).astype('u1'),hh,info
