"""Nakreslí textury patice a LED pásku a uloží sítě pro sestav.mjs. Použití: python3 textury.py <pracovní složka>"""
import sys,json,io,numpy as np,resvg_py
from scipy.ndimage import gaussian_filter
from PIL import Image,ImageChops,ImageDraw,ImageFont,ImageFilter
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
# potisk na skle: kreslí se jako na fotce rozsvicena.webp, tedy paticí dolů, a nakonec se otočí o 180 stupňů
# vodorovně úhel kolem baňky (0 vepředu), svisle vzdálenost od špičky kontaktu v mm; průsvitná barva jen ztmaví sklo
W,V=4096,645;R0=21.8;mm=W/(2*pi*R0);PX=lambda u:(u+180)/360*W;PY=lambda q:(-POTISK[1]-q)*mm
o=Image.new('L',(W,V),0);k=ImageDraw.Draw(o);pismo=lambda v:ImageFont.load_default(v*mm)
for r,napis in[(61.6,'ST64 220-240V~50/60Hz'),(59.9,'E27 4.9W 44mA 360lm'),(58.2,'2200-6500K 12242'),(56.5,'128649 22204c'),(54.8,'Eglo Leuchten GmbH'),(53.1,'Heiligkreuz 22,'),(51.4,'6136 Pill/Austria')]:k.text((PX(-163),PY(r)),napis,fill=185,font=pismo(1.45),anchor='lm')
# trojúhelník u adresy: body jsou odečtené z fotky a srovnané do rovnostranného trojúhelníku, s je podíl šířky a v podíl výšky; význam znaku není ověřený
TV=4.2*mm;tr=lambda s,v:(PX(-125.5)+(s-.5)*TV*1.1547,PY(49.1)-v*TV);cara=lambda b,w,f=185:k.line([tr(*p)for p in b],fill=f,width=w,joint='curve')
cara([(0,0),(1,0),(.5,1),(0,0),(1,0)],4)
sx,sy=tr(.525,.325);r=.32*TV;k.ellipse((sx-r,sy-r,sx+r,sy+r),outline=185,width=4)
cara([(.281,.556),(.528,.347),(.705,.152)],4);cara([(.66,.53),(.528,.347),(.346,.149)],4)
k.arc((sx-.8*r,sy-.8*r,sx+.8*r,sy+.8*r),215,325,fill=185,width=5);cara([(.778,.59),(.737,.37)],12)
# značka CE podle nařízení (ES) č. 765/2008, příloha II: výška 20 dílů, oblouky o poloměrech 10 a 7, středy C a E 17 dílů od sebe
c_=Image.new('L',(1120,800),0);q=ImageDraw.Draw(c_);K_=40
for x0 in(10,27):
    q.ellipse([(x0-10)*K_,0,(x0+10)*K_-1,799],fill=255);q.ellipse([(x0-7)*K_,3*K_,(x0+7)*K_-1,17*K_-1],fill=0);q.rectangle([(x0+1)*K_,0,1120,800],fill=0)
q.rectangle([19.8*K_,8.5*K_,26*K_-1,11.5*K_-1],fill=255)
h=4.7*mm;c_=c_.resize((round(h*1.4),round(h)),Image.LANCZOS).point(lambda x:x*235//255);o.paste(c_,(round(PX(122)),round(PY(55)-h/2)))
ob=lambda u,q,a,b,f=235:k.rounded_rectangle((PX(u)-a*mm,PY(q)-b*mm,PX(u)+a*mm,PY(q)+b*mm),min(a,b)*.5*mm,fill=f)
for r,napis in(48.6,'certified'),(47,'product'):k.text((PX(14),PY(r)),napis,fill=185,font=pismo(1.5),anchor='lm')
ob(117.5,55,.25,2.35)   # svislá čára vedle značky CE, je na fotce
# loga Zigbee a Bluetooth z původních SVG: tvar se nemění, jen dostane stejný odstín jako značka CE; převodník nezná jednotku pt v záhlaví SVG, proto se vynechá; u je úhel středu, q výška středu, v výška loga v mm
polomer=lambda q:np.interp(-q,Y([b[0]for b in OBRYS]),[b[1]*SH for b in OBRYS])
def logo(soubor,u,q,v,maska):
    a=np.asarray(Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=open(soubor).read().replace('pt"','"'),height=1000)))).convert('RGBA'),float)/255;m=Image.fromarray((maska(a)*235+.5).astype('u1'))
    h=v*mm;m=m.resize((round(h*m.width/m.height*R0/polomer(q)),round(h)),Image.LANCZOS);l=Image.new('L',(W,V),0);l.paste(m,(round(PX(u)-m.width/2),round(PY(q)-m.height/2)));o.paste(ImageChops.lighter(o,l))
logo('zigbee.svg',9,50.8,4.4,lambda a:a[...,3])
logo('bluetooth.svg',131,60.1,4.9,lambda a:a[...,3]*np.clip((1-a[...,0])/(1-10/255),0,1))   # bílý znak uvnitř je čisté sklo
h_=(np.asarray(o.filter(ImageFilter.GaussianBlur(.8)).resize((W,512),Image.LANCZOS))/255.)[...,None];h_[:6]=h_[-6:]=0
T=np.array([1,1,1.])*(1-h_)+lin((168,157,147))*h_;T=np.roll(T[::-1,::-1],W//2,1)
Image.fromarray((np.clip(T,0,1)**(1/2.2)*255+.5).astype('u1')).quantize(64,dither=Image.Dither.NONE).convert('RGB').save(OUT+'/potisk.png',optimize=True)
json.dump({n:{'m':m,'p':(s.P/1000).round(7).ravel().tolist(),'n':s.N.round(5).ravel().tolist(),'u':s.U.round(5).ravel().tolist(),'t':s.T.ravel().tolist()}for n,(s,m)in D.items()},open(OUT+'/site.json','w'))
print(sum(len(s.T)for s,_ in D.values()),'trojúhelníků, pásek',round(t.delka),'mm')
