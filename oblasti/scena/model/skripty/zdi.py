import os
KOREN=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZD=os.path.join(KOREN,'zdroje','');TX=os.path.join(KOREN,'textury','')
# Schválená textura zdi v souvislém pásu: levá 403 + čelní 284 + pravá 402 cm, výška 240 cm
import cv2,numpy as np
from scipy.ndimage import gaussian_filter as gf0, distance_transform_edt as edt
rng=np.random.default_rng(41)
C=10;K=C/16
DEL=[403,284,402];VYS=240
M=3*C;TW=sum(DEL)*C+2*M;TH=VYS*C+2*M
gf=lambda a,s:gf0(a,s*K)
def nz(s,sx=None,h=None,w=None):
    h=h or TH;w=w or TW;sy=s*K;sx=(sx or s)*K;f=max(1,int(min(sy,sx)/3.5))
    a=rng.standard_normal((h//f+2,w//f+2),dtype='f4');a=gf0(a,(sy/f,sx/f))
    if f>1:a=cv2.resize(a,((w//f+2)*f,(h//f+2)*f),interpolation=cv2.INTER_CUBIC)
    a=a[:h,:w];return (a-a.mean())/a.std()
S=cv2.imread(ZD+'cihly-vyrez.png').astype('f4');low=cv2.GaussianBlur(S,(0,0),150,borderType=cv2.BORDER_REFLECT);S=S/low*S.mean((0,1))
v=1339/1500;rows=[48,106,164,225,286,347,406,465,524,582]
J={0:[(910,1088),(1088,1322)],1:[(622,815),(815,1000),(1000,1187),(1187,1328)],2:[(582,745),(745,912),(912,1100)],3:[(1080,1265),(1265,1447)],4:[(838,1110),(1110,1318),(540,838)],5:[(412,612),(612,822),(1185,1435)],6:[(303,480),(480,703),(703,905),(905,1045),(1045,1197),(1197,1357)],7:[(905,1095),(1095,1320)],8:[(848,1030),(1030,1205),(1205,1340)]}
F=[]
for i,l in J.items():
    for a,b in l:a,b=int(a*v),int(b*v);F.append(S[rows[i]+10:rows[i+1]-11,a+13:b-13])
ew=(nz(5)*1.7+nz(14)*2.6+nz(2)*.7)*K;eh=(nz(5)*1.6+nz(16)*2.4+nz(2)*.7)*K+nz(70,160)*C*.28
alb=np.zeros((TH,TW,3),'f4');mask=np.zeros((TH,TW),'f4');brk=np.zeros((TH,TW),'f4');tilt=np.zeros((TH,TW),'f4')
y=-2.0*C;r=0;delky=[];vysky=[];lastf=[]
while y<TH:
    rh=(6.5+rng.normal(0,.22))*C;vysky.append(rh/C);x=-rng.uniform(3,27)*C if r%2 else -rng.uniform(12,18)*C
    while x<TW:
        u=rng.random();typ='cela' if u<.62 else 'pul' if u<.83 else 'zlomek'
        Lc={'cela':29+rng.normal(0,.5),'pul':14+rng.normal(0,.7),'zlomek':rng.uniform(9,23)}[typ];L=Lc*C;g=rng.uniform(.7,1.7)*C
        if typ=='cela':delky.append(Lc)
        cx,cy=x+L/2,y+rh/2;an=rng.normal(0,.009);p=int(2.2*C)
        x0,x1=max(0,int(cx-L/2-p)),min(TW,int(cx+L/2+p));y0,y1=max(0,int(cy-rh/2-p)),min(TH,int(cy+rh/2+p))
        if x1-x0>4 and y1-y0>4:
            sl=(slice(y0,y1),slice(x0,x1));gx,gy=np.meshgrid(np.arange(x0,x1,dtype='f4'),np.arange(y0,y1,dtype='f4'))
            XX=(gx-cx)*np.cos(an)+(gy-cy)*np.sin(an)+ew[sl];YY=(gy-cy)-(gx-cx)*np.sin(an)+eh[sl];h_,w_=XX.shape;n=lambda s,sx=None:nz(s,sx,h_,w_)
            dx=L/2-np.abs(XX);dy=rh/2-np.abs(YY);R=rng.uniform(.5,1.1)*C
            s=np.where((dx<R)&(dy<R),R-np.hypot(np.maximum(R-dx,0),np.maximum(R-dy,0)),np.minimum(dx,dy));ch=np.zeros_like(s)
            blob=lambda px,py,rx,ry:1-np.hypot((XX-px)/rx,(YY-py)/ry)+n(6)*.16+n(2.2)*.07
            if typ=='zlomek':
                sg=rng.choice([-1,1]);q=rng.uniform(-.9,.9);s=np.minimum(s,(L/2-abs(q)*rh*.3)-sg*XX+q*YY+(n(9)*4+n(3)*1.6)*K)
            for _ in range(rng.choice([0,1,1,2,3])):
                e=rng.choice(['roh','roh','hrana']);sx_,sy_=rng.choice([-1,1]),rng.choice([-1,1])
                b=blob(sx_*L/2,sy_*rh/2,rng.uniform(1.2,3.6)*C,rng.uniform(.9,2.6)*C) if e=='roh' else blob(rng.uniform(-.4,.4)*L,sy_*rh/2,rng.uniform(1.5,4.5)*C,rng.uniform(.4,1.3)*C)
                if rng.random()<.5:s=np.minimum(s,-b*18*K)
                else:ch=np.maximum(ch,np.clip(b*5,0,1))
            if rng.random()<.16:ch=np.maximum(ch,np.clip(blob(rng.uniform(-.3,.3)*L,rng.uniform(-.2,.2)*rh,rng.uniform(2,5)*C,rng.uniform(1,2.2)*C)*4,0,1))
            m=np.clip(s/(1.6*max(K,.6))+.5,0,1)
            fi=int(rng.choice([j for j in range(len(F)) if j not in lastf]));lastf=(lastf+[fi])[-8:];f=F[fi]
            if rng.random()<.5:f=f[:,::-1]
            part=min(1,Lc/29);o=int(rng.uniform(0,1-part)*f.shape[1]);f=f[:,o:o+max(20,int(f.shape[1]*part))]
            t=cv2.resize(f,(int(L+2*p),int(rh+2*p)),interpolation=cv2.INTER_AREA if C<8 else cv2.INTER_CUBIC);ox,oy=x0-int(cx-L/2-p),y0-int(cy-rh/2-p);t=t[oy:oy+h_,ox:ox+w_];t=cv2.copyMakeBorder(t,0,h_-t.shape[0],0,w_-t.shape[1],cv2.BORDER_REPLICATE)
            t=t*(1+rng.normal(0,.085))*np.array([1+rng.normal(.10,.08),1+rng.normal(.03,.035),1],'f4')
            if rng.random()<.13:t=t*rng.uniform(.68,.82)
            nw=m>mask[sl];alb[sl][nw]=t[nw];brk[sl][nw]=ch[nw];tilt[sl][nw]=((XX/L)*rng.normal(0,1.6)+(YY/rh)*rng.normal(0,1.2)+rng.normal(0,1.1))[nw];mask[sl]=np.maximum(mask[sl],m)
        x+=L+g
    y+=rh+rng.uniform(.75,1.35)*C;r+=1
print('radek',r,'cihla',np.mean(delky).round(2),'x',np.mean(vysky).round(2))
del ew,eh
g2=nz(2.4);g3=nz(7,12);g1=nz(.8)
alb*=(1+.055*g1+.05*g2+.05*g3)[...,None]
pv=np.clip(.55+.55*nz(40),0,1);pit=np.clip(nz(1.5)-2.15,0,1.2)*mask*pv;pit2=np.clip(nz(5,8)+.35*nz(1.8)-2.35,0,1)*mask
fresh=(1+.10*nz(1.3)+.10*nz(5))
for c,fv in enumerate((44,92,176)):alb[...,c]=(alb[...,c]*(1-.72*brk)+fv*fresh*.72*brk)*(1-.40*np.clip(pit,0,1)-.35*pit2)
big=nz(22,34);md=nz(6);base=1+.075*big+.07*md+.075*nz(.9)+.05*nz(2.2);wm=nz(30)
gr=1-.42*np.clip(nz(1.3)-2.3,0,1);gr2=np.clip(nz(1.3)-2.2,0,1)*.5
inside=edt(mask>.5).astype('f4')/K;out=edt(mask<=.5).astype('f4')/K
sm=np.clip((nz(11,17)-.95)*1.3,0,1)*np.exp(-inside/12)*(mask>.5)*np.clip(.75+.35*nz(2),0,1);sm=gf(sm,.8)
haze=np.clip(nz(26,40)-.8,0,1.4)*.10*np.clip(.8+.5*nz(1.6),0,1.6);cov=np.clip(sm+haze*mask,0,.92)
cz=np.clip((nz(26,30)-1.45)*1.6,0,1);crack=cz*np.exp(-((out-3.5+1.2*nz(5))/2.3)**2)*np.clip(.9+.5*nz(4),0,1)*(mask<.5);dk=1-.42*np.clip(gf(crack*1.3,1.8),0,1)
al=np.empty_like(alb)
for c,(mc,mw,lt) in enumerate(((88,3,170),(121,2,190),(158,-2,205))):
    mo=(mc*base+mw*wm)*gr*(1-gr2)+lt*gr2;al[...,c]=((mo*(1-mask)+alb[...,c]*mask)*(1-cov)+mo*1.03*cov)*dk
del alb,base,gr,gr2,haze,cz,pv,fresh
edge=1-np.exp(-inside/7.);H=mask*(7.5+3.2*edge+tilt+.55*g2+.9*g3+.28*g1-7.0*brk*(.75+.2*g2)-3.2*pit-3.0*pit2)
hm=2.2+2.0*big+1.1*md+.45*nz(1.5)-11*gf(np.clip(crack,0,.75),1.0)
H=H+(1-mask)*hm;H=np.where(sm>.25,np.maximum(H,8+.6*md),H);H=gf(H,.7)      # výška v jednotkách 1/16 cm
dy_,dx_=np.gradient(H*K);nn=np.sqrt((.62*dx_)**2+(.62*dy_)**2+1);Ld=np.array([-.38,-.62,.95]);Ld/=np.linalg.norm(Ld)
sh=np.clip((-.62*dx_*Ld[0]-.62*dy_*Ld[1]+Ld[2])/nn,0,1)/Ld[2]
ao=np.clip((H-gf(H,9))*.028+(H-gf(H,26))*.016,-.42,.10);sd=np.zeros_like(H)
for q in range(1,7):sd=np.maximum(sd,np.roll(np.roll(H,q,0),int(q*.6),1)-H-q/K*1.05)
sd=gf(np.clip(sd/6,0,1),1.2);lit=(.42+.58*sh*(1-.55*sd))*(1+ao)*.93
for c in range(3):al[...,c]*=lit
L_=al.mean(2);
for c in range(3):al[...,c]=L_+(al[...,c]-L_)*.93
im=al[M:-M,M:-M].clip(0,255).astype('u1');x=0
for n,d in zip(('leva','celni','prava'),DEL):cv2.imwrite(TX+f'zed-{n}.png',im[:,x:x+d*C]);print(n,im[:,x:x+d*C].shape);x+=d*C
