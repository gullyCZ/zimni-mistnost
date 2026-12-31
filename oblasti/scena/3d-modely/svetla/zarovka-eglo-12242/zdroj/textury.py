"""Nakreslí textury patice a LED pásku a uloží sítě pro sestav.mjs. Použití: python3 textury.py <pracovní složka>"""
import sys,json,numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image
from tvar import *
OUT=sys.argv[1];rng=np.random.default_rng(12242);D=dily();lin=lambda c:(np.array(c)/255.)**2.2
def uloz(A,f,srgb=False):Image.fromarray((np.clip(A**(1/2.2) if srgb else A,0,1)*255+.5).astype('u1')).save(f'{OUT}/{f}',quality=92,subsampling=0,optimize=True)
sum_=lambda h,w,sv,su:(lambda g:(g-g.mean())/g.std())(gaussian_filter(rng.standard_normal((h,w)),(sv,su),mode='wrap'))
# patice: mosaz, v drážkách závitu tmavší a s méně světla
p=D['Patice'][0];h,w=1024,1024;v=(np.arange(h)+.5)/h;u=(np.arange(w)+.5)/w;i=np.interp(v,p.L,np.arange(len(p.L)));j=u*(p.R.shape[1]-1)
from scipy.ndimage import map_coordinates
R=map_coordinates(p.R,np.meshgrid(i,j,indexing='ij'),order=1);hl=np.clip((VRCH-R)/(VRCH-DNO),0,1)*((R>DNO-.05)&(R<VRCH+.01));zav=(v>p.L[8])&(v<p.L[57]);hl=hl*zav[:,None]
z=sum_(h,w,1.2,9);f=sum_(h,w,40,60);M=lin((226,184,92))*(1-.16*hl[...,None])*(1+.02*z[...,None]+.025*f[...,None]);uloz(M,'patice-barva.jpg',True)
uloz(np.stack([1-.38*hl,np.clip(.21+.05*hl+.012*z+.015*f,0,1),np.ones((h,w))],-1),'patice-povrch.jpg')
# LED pásek: k patici oranžový pruh, ke špičce baňky žlutozelený; svítí hlavně ven
h,w=256,512;v=(np.arange(h)+.5)/h;t=D['LED pasek'][0];pr=np.unique(t.U[:,1]);W=np.minimum(v,1-v);ven=np.clip((np.minimum(v,1-v)-.17)/.05,0,1)
zel,ora=lin((202,196,152)),lin((232,166,118));k=np.clip((v-.5)/.012+.5,0,1)[:,None,None];C=(ora*(1-k)+zel*k)*np.ones((h,w,1));s=np.exp(-((v-.5)/.014)**2)[:,None,None]
C=C*(1-.35*s)*(1-.2*(1-ven[:,None,None]))*(1+.025*sum_(h,w,3,8)[...,None]);uloz(C,'pasek-barva.jpg',True)
E=(.42+.58*ven)[:,None,None]*(1-.45*s)*(np.array([1,1,1.])*np.ones((h,w,1)));uloz(E,'pasek-svit.jpg',True)
json.dump({n:{'m':m,'p':(s.P/1000).round(7).ravel().tolist(),'n':s.N.round(5).ravel().tolist(),'u':s.U.round(5).ravel().tolist(),'t':s.T.ravel().tolist()}for n,(s,m)in D.items()},open(OUT+'/site.json','w'))
print(sum(len(s.T)for s,_ in D.values()),'trojúhelníků, pásek',round(t.delka),'mm')
