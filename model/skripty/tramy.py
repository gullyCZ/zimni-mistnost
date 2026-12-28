import os
KOREN=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZD=os.path.join(KOREN,'zdroje','');TX=os.path.join(KOREN,'textury','')
# Trám jako skutečné těleso: šířka 16, výška 18 cm; nepravidelný, jemně zabroušený. Vrací souřadnice (cm) + textury.
import numpy as np,cv2
from scipy.ndimage import gaussian_filter as gf, gaussian_filter1d as g1
import sys
NEROVNOST=float(sys.argv[1]) if len(sys.argv)>1 else .5   # schválená varianta C
ZOUBKY=float(sys.argv[2]) if len(sys.argv)>2 else .15   # drobné zoubkování hran
#  # 1 = první verze; mění jen nerovnost hran a šířky
def tram(delka,seed,name,W=16.,H=18.,px=32,step=.12):
    r=np.random.default_rng(seed);S=2*H+W;Ny=int(delka/step)+1;Ns=int(S/step)+1
    y=np.linspace(0,delka,Ny);s=np.linspace(0,S,Ns)
    def n1(sig,n=Ny,d=delka):a=g1(r.standard_normal(n+0),sig/(d/n),mode='reflect');return (a-a.mean())/a.std()
    def n2(sy,ss,shape,cm):
        a,b=max(sy/cm,.4),max(ss/cm,.4);fy,fx=max(1,int(a/4)),max(1,int(b/4))
        q=gf(r.standard_normal((shape[0]//fy+3,shape[1]//fx+3),dtype='f4'),(a/fy,b/fx),mode='reflect')
        if fy>1 or fx>1:q=cv2.resize(q,(q.shape[1]*fx,q.shape[0]*fy),interpolation=cv2.INTER_LINEAR)
        q=q[:shape[0],:shape[1]];return (q-q.mean())/q.std()
    # obrys
    x=np.where(s<H,-W/2,np.where(s>H+W,W/2,s-H-W/2));z=np.where(s<H,H-s,np.where(s>H+W,s-H-W,0.))
    nx=np.where(s<H,-1.,np.where(s>H+W,1.,0.));nz=np.where((s>=H)&(s<=H+W),-1.,0.)
    f=1/step;nx=g1(nx,.8*f,mode='nearest');nz=g1(nz,.8*f,mode='nearest');q=np.hypot(nx,nz);nx/=q;nz/=q
    X=np.repeat(x[None],Ny,0);Z=np.repeat(z[None],Ny,0)
    wL=NEROVNOST*(.34*n1(34)+.08*n1(8));wR=NEROVNOST*(.34*n1(30)+.08*n1(8));X+=np.where(X<0,-wL[:,None],wR[:,None])*np.clip(np.abs(X)/(W/2),0,1);Z+=NEROVNOST*(.30*n1(24)+.10*n1(7))[:,None]*np.clip(1-Z/H,0,1)
    # osekané plochy: mělké vlny; po zabroušení plynulé
    dis=.085*n2(10,4,X.shape,step)+.045*n2(3.4,1.5,X.shape,step)
    # sražené, nepravidelné hrany a odštípnutá místa
    for sg in(-1,1):
        c=np.clip(1.9+.62*n1(17)+(.5+.5*ZOUBKY)*.34*n1(4.5)+ZOUBKY*.20*n1(1.3),.8,4.2);zak=1.9
        for _ in range(r.poisson(delka/42)+1):
            y0=r.uniform(0,delka);l=r.uniform(4,11);c=c+r.uniform(.8,2.0)*np.exp(-np.abs((y-y0)/l)**2.6)
        c=zak+NEROVNOST*(c-zak)
        sk=.5+.13*n1(12);e=(W/2+(wR if sg>0 else wL))[:,None]-sg*X;v=Z-Z[:,Ns//2][:,None]*0
        qn=(1-sk)[:,None]*2*e*.5*1.0+sk[:,None]*2*v*.5;d=c[:,None]*.5+NEROVNOST*ZOUBKY*.075*n2(2.0,.7,X.shape,step)-qn;t=.13;push=t*np.logaddexp(0,np.clip(d/t,-40,40))
        near=(sg*X>0);X-=np.where(near,sg*push*1.0,0);Z+=np.where(near,push*1.0,0)
    # výsušné praskliny podél vláken
    crk=np.zeros_like(X);cdk=np.zeros_like(X);K=max(4,int(delka/100*11))
    for i in range(K):
        big=i<max(3,delka/38);L=r.uniform(38,min(delka*.95,120)) if big else r.uniform(9,34);y0=r.uniform(-8,delka-L*.5);s0=[H+W/2,H*.45,S-H*.5][i%3]+r.uniform(-5.5,5.5)
        t=(y-y0)/L;en=np.clip(np.sin(np.pi*np.clip(t,0,1)),0,1)**.55*np.clip(.75+.3*n1(5),.15,1.3);pth=s0+.30*n1(18)+.06*n1(2.2)+.03*n1(.7)+r.uniform(-.012,.012)*(y-y0)
        w=(r.uniform(.17,.30) if big else r.uniform(.07,.12))*np.clip(en,.25,1);dst=np.abs(s[None]-pth[:,None]);pr=np.exp(-(dst/(w[:,None]*1.25))**2)*en[:,None]
        crk=np.maximum(crk,pr*(r.uniform(.8,1.5) if big else r.uniform(.25,.5)));cdk=np.maximum(cdk,np.exp(-(dst/(w[:,None]*1.0))**2)*np.clip(en*1.4,0,1)[:,None])
    dis-=crk;X+=nx[None]*dis;Z+=nz[None]*dis
    # --- textura: podél y, napříč s
    TH,TW=int(delka*px),int(S*px);cm=1/px
    a=n2(7,.055,(TH,TW),cm);b=n2(16,.16,(TH,TW),cm);wv=n2(30,3.5,(TH,TW),cm)*.55;big=n2(9,2.6,(TH,TW),cm);fine=n2(.9,.04,(TH,TW),cm);mid=n2(3,.7,(TH,TW),cm)
    sg=np.arange(TW)[None]*cm+wv
    ring=np.zeros((TH,TW),'f4');dk=np.zeros((TH,TW),'f4')
    for _ in range(max(2,int(delka/45))):                                    # suky, léta je obtékají
        ky,ks=r.uniform(0,TH),r.uniform(3*px,TW-3*px);ry,rs=r.uniform(1.3,2.4)*px,r.uniform(.6,1.0)*px;yy=(np.arange(TH)[:,None]-ky)/ry;ss=(np.arange(TW)[None]-ks)/rs;rr=np.sqrt(yy**2+ss**2)
        sg=sg+np.sign(ss)*.55*np.exp(-(yy/3.2)**2-(ss/2.6)**2)*np.clip(np.abs(ss),0,1);dk=np.maximum(dk,np.clip((1.0-rr)*2.2,0,1)*(.72+.12*np.sin(rr*9+ky)))
    ring=(sg/.48+.35*np.sin(sg*1.7))%1;ring=np.where(ring<.8,1-(ring/.8)**1.8*.85,.15+.85*(ring-.8)/.2);ring=gf(ring,(0,.8))
    v=.40+.075*a+.055*b+.25*(ring-.4)+.055*big+.10*fine+.05*mid+.075*n2(2.5,.028,(TH,TW),cm)
    # dobroušené vyvýšeniny jsou světlejší, prohlubně zůstaly tmavé
    ds=cv2.resize((dis+crk-gf(dis+crk,(6/step,2.5/step))).astype('f4'),(TW,TH),interpolation=cv2.INTER_CUBIC);ds/=ds.std()+1e-6
    hr=np.zeros(TW);
    for e in(H*px,(H+W)*px):hr=np.maximum(hr,np.exp(-((np.arange(TW)-e)/(1.5*px))**2))
    v=v+.09*ds+.13*hr[None]*(1+.5*mid);v=np.clip(v,0,1.15)[...,None]
    tm=np.array([.034,.0125,.0052]);sv=np.array([.205,.088,.036]);al=tm*(1-v)+sv*v
    al*=(1-.62*dk)[...,None];cd=cv2.resize(cdk.astype('f4'),(TW,TH),interpolation=cv2.INTER_CUBIC);al*=(1-.86*np.clip(gf(cd,(1.5,.8))*1.25,0,1))[...,None]
    pr=np.clip(n2(3.5,.035,(TH,TW),cm)-1.7,0,1);al*=(1-.42*pr)[...,None]                       # drobné vlasové pórky
    rgb=np.clip(al,0,1);rgb=np.where(rgb<=.0031308,rgb*12.92,1.055*rgb**(1/2.4)-.055);cv2.imwrite(name+'.png',(rgb[...,::-1]*255).astype('u1')[::-1])
    h=.5+.07*a+.05*fine+.10*(ring-.5)-.25*pr-.25*dk*.4;cv2.imwrite(name+'_h.png',(np.clip(h,0,1)*255).astype('u1')[::-1])
    np.savez(name+'.npz',X=X.astype('f4'),Z=Z.astype('f4'),y=y,s=s/S)
    lo,hi=X.min(1),X.max(1);print(name,'sirka min/prum/max',(hi-lo).min().round(1),(hi-lo).mean().round(1),(hi-lo).max().round(1),'vyska',(H-Z.min(1)).mean().round(1),'jas',(rgb.mean((0,1))*255).round())
if __name__=='__main__':
    for i,sd in enumerate((101,202,303,404),1):tram(403,sd,TX+f'T{i}',px=24,step=.2)
