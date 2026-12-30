"""Cihly pilíře: stejný postup, odstíny i omítání jako u schválených zdí (textury/skripty/zdi.py), jen s vazbou přes roh.
Vyrobí boční stěnu (50 cm, od zadní zdi k rohu) a čelní stěnu (37 cm, od rohu k pravé zdi), výška 236 cm nad dlažbou, a výšky povrchu."""
import cv2,numpy as np,sys,os
from scipy.ndimage import gaussian_filter as gf0, distance_transform_edt as edt
VZOR=sys.argv[1] if len(sys.argv)>1 else '../../../textury/zdroje/cihly-vyrez.png'
rng=np.random.default_rng(77);C=14;K=C/16;VYS=236;M=3*C;TH=VYS*C+2*M
BOK,CELO=50,37;ROURA=(25,196,6.1)                      # střed trubky na boční stěně: od zadní zdi, výška, poloměr
gf=lambda a,s:gf0(a,s*K)
S=cv2.imread(VZOR).astype('f4');low=cv2.GaussianBlur(S,(0,0),150,borderType=cv2.BORDER_REFLECT);S=S/low*S.mean((0,1))
v=1339/1500;rows=[48,106,164,225,286,347,406,465,524,582]
J={0:[(910,1088),(1088,1322)],1:[(622,815),(815,1000),(1000,1187),(1187,1328)],2:[(582,745),(745,912),(912,1100)],3:[(1080,1265),(1265,1447)],4:[(838,1110),(1110,1318),(540,838)],5:[(412,612),(612,822),(1185,1435)],6:[(303,480),(480,703),(703,905),(905,1045),(1045,1197),(1197,1357)],7:[(905,1095),(1095,1320)],8:[(848,1030),(1030,1205),(1205,1340)]}
F=[]
for i,l in J.items():
    for a,b in l:a,b=int(a*v),int(b*v);F.append(S[rows[i]+10:rows[i+1]-11,a+13:b-13])
# společné řady a rohové cihly: jednou dlouhá strana na boku, jednou na čele
RADY=[];z=-1.0
while z<VYS+3:
    rh=6.5+rng.normal(0,.2);RADY.append((z,rh));z+=rh+rng.uniform(.8,1.25)
ROH=[(int(rng.integers(len(F))),1+rng.normal(0,.085),1+rng.normal(.10,.08),1+rng.normal(.03,.035),rng.uniform(.68,.82) if rng.random()<.13 else 1) for _ in RADY]
t=np.arange(TH)/C-3                                       # opotřebení rohu podle výšky (cm), odshora
w=.55+.22*gf0(rng.standard_normal(TH),5*C)*np.sqrt(5*C)*1.9+.12*gf0(rng.standard_normal(TH),1.2*C)*np.sqrt(1.2*C)*1.9
for _ in range(9):h0,l=rng.uniform(0,VYS),rng.uniform(1.5,3.2);w+=rng.uniform(.6,1.5)*np.exp(-np.abs((t-h0)/l)**2.4)
ODER=np.clip(w,.25,2.3)
def stena(sirka,strana):
    TW=sirka*C+2*M
    def nz(s,sx=None,h=None,w=None):
        h=h or TH;w=w or TW;sy=s*K;sx=(sx or s)*K;f=max(1,int(min(sy,sx)/3.5))
        a=rng.standard_normal((h//f+4,w//f+4),dtype='f4');a=gf0(a,(sy/f,sx/f))
        if f>1:a=cv2.resize(a,((w//f+4)*f,(h//f+4)*f),interpolation=cv2.INTER_CUBIC)
        a=a[:h,:w];return (a-a.mean())/(a.std()+1e-6)
    ew=(nz(5)*1.7+nz(14)*2.6+nz(2)*.7)*K*.8;eh=(nz(5)*1.6+nz(16)*2.4+nz(2)*.7)*K*.8
    alb=np.zeros((TH,TW,3),'f4');mask=np.zeros((TH,TW),'f4');brk=np.zeros((TH,TW),'f4');tilt=np.zeros((TH,TW),'f4')
    for r,(zz,rh_) in enumerate(RADY):
        dl=(r%2==0)==(strana=='bok');cih=[];x=0.                       # vzdálenost od rohu
        for L_ in ((29,29,29) if dl else (14,29,29)):
            if x>sirka+2:break
            cih.append((x,L_+(rng.normal(0,.35) if x else 0)));x+=cih[-1][1]+rng.uniform(.75,1.35)
        for k,(x_,L_) in enumerate(cih):
            roh=k==0;ext=2.6 if roh else 0;Lc=L_+ext;L=Lc*C;rh=rh_*C            # rohová cihla přesahuje přes hranu, aby v rohu nebyla spára
            c0=x_-ext+Lc/2;cx=((sirka-c0) if strana=='bok' else c0)*C+M;cy=TH-M-(zz+rh_/2)*C
            an=rng.normal(0,.006);p=int(2.2*C);x0,x1=max(0,int(cx-L/2-p)),min(TW,int(cx+L/2+p));y0,y1=max(0,int(cy-rh/2-p)),min(TH,int(cy+rh/2+p))
            if x1-x0<5 or y1-y0<5:continue
            sl=(slice(y0,y1),slice(x0,x1));gx,gy=np.meshgrid(np.arange(x0,x1,dtype='f4'),np.arange(y0,y1,dtype='f4'))
            XX=(gx-cx)*np.cos(an)+(gy-cy)*np.sin(an)+ew[sl];YY=(gy-cy)-(gx-cx)*np.sin(an)+eh[sl];h_,w_=XX.shape;n=lambda s,sx=None:nz(s,sx,h_,w_)
            dx=L/2-np.abs(XX);dy=rh/2-np.abs(YY);R=rng.uniform(.5,1.1)*C
            s=np.where((dx<R)&(dy<R),R-np.hypot(np.maximum(R-dx,0),np.maximum(R-dy,0)),np.minimum(dx,dy));ch=np.zeros_like(s)
            blob=lambda px,py,rx,ry:1-np.hypot((XX-px)/rx,(YY-py)/ry)+n(6)*.16+n(2.2)*.07
            for _ in range(rng.choice([0,1,1,2,3])):
                e=rng.choice(['roh','roh','hrana']);sx_,sy_=rng.choice([-1,1]),rng.choice([-1,1])
                b=blob(sx_*L/2,sy_*rh/2,rng.uniform(1.2,3.6)*C,rng.uniform(.9,2.6)*C) if e=='roh' else blob(rng.uniform(-.4,.4)*L,sy_*rh/2,rng.uniform(1.5,4.5)*C,rng.uniform(.4,1.3)*C)
                if rng.random()<.5:s=np.minimum(s,-b*18*K)
                else:ch=np.maximum(ch,np.clip(b*5,0,1))
            if rng.random()<.16:ch=np.maximum(ch,np.clip(blob(rng.uniform(-.3,.3)*L,rng.uniform(-.2,.2)*rh,rng.uniform(2,5)*C,rng.uniform(1,2.2)*C)*4,0,1))
            m=np.clip(s/(1.6*max(K,.6))+.5,0,1);fi,j1,j2,j3,j4=ROH[r] if roh else (int(rng.integers(len(F))),1+rng.normal(0,.085),1+rng.normal(.10,.08),1+rng.normal(.03,.035),rng.uniform(.68,.82) if rng.random()<.13 else 1)
            f=F[fi]
            if rng.random()<.5:f=f[:,::-1]
            part=min(1,Lc/29);o=int(rng.uniform(0,1-part)*f.shape[1]);f=f[:,o:o+max(20,int(f.shape[1]*part))]
            q=cv2.resize(f,(int(L+2*p),int(rh+2*p)),interpolation=cv2.INTER_CUBIC);ox,oy=x0-int(cx-L/2-p),y0-int(cy-rh/2-p);q=q[max(oy,0):max(oy,0)+h_,max(ox,0):max(ox,0)+w_];q=cv2.copyMakeBorder(q,0,h_-q.shape[0],0,w_-q.shape[1],cv2.BORDER_REPLICATE)
            q=q*j1*np.array([j2,j3,1],'f4')*j4
            nw=m>mask[sl];alb[sl][nw]=q[nw];brk[sl][nw]=ch[nw];tilt[sl][nw]=((XX/L)*rng.normal(0,1.6)+(YY/rh)*rng.normal(0,1.2)+rng.normal(0,1.1))[nw];mask[sl]=np.maximum(mask[sl],m)
    # otlučený roh: čerstvý lom
    a_=np.abs(np.arange(TW)-(TW-M if strana=='bok' else M))[None]/C;lom=np.clip((ODER[:,None]*1.15-a_+.35*nz(3)+.15*nz(1.3))*2.2,0,1)*np.clip((ODER[:,None]-.55)*2.5,0,1);brk=np.maximum(brk,lom*(mask>.5)*.9)
    if strana=='bok':                                      # trubka je do zdiva zamazaná maltou
        gx,gy=np.meshgrid(np.arange(TW),np.arange(TH));d=np.hypot((gx-M)/C-ROURA[0],(TH-M-gy)/C-ROURA[1])-ROURA[2];mal=np.clip((1.9-d+.75*nz(9)+.3*nz(3))*2.5,0,1);mask=mask*(1-mal);brk*=1-mal
    g2=nz(2.4);g3=nz(7,12);g1=nz(.8);alb*=(1+.055*g1+.05*g2+.05*g3)[...,None]
    pv=np.clip(.55+.55*nz(40),0,1);pit=np.clip(nz(1.5)-2.15,0,1.2)*mask*pv;pit2=np.clip(nz(5,8)+.35*nz(1.8)-2.35,0,1)*mask;fresh=(1+.10*nz(1.3)+.10*nz(5))
    for c,fv in enumerate((44,92,176)):alb[...,c]=(alb[...,c]*(1-.72*brk)+fv*fresh*.72*brk)*(1-.40*np.clip(pit,0,1)-.35*pit2)
    big=nz(22,34);md=nz(6);base=1+.075*big+.07*md+.075*nz(.9)+.05*nz(2.2);wm=nz(30);gr=1-.42*np.clip(nz(1.3)-2.3,0,1);gr2=np.clip(nz(1.3)-2.2,0,1)*.5
    inside=edt(mask>.5).astype('f4')/K;out=edt(mask<=.5).astype('f4')/K
    sm=np.clip((nz(11,17)-.95)*1.3,0,1)*np.exp(-inside/12)*(mask>.5)*np.clip(.75+.35*nz(2),0,1);sm=gf(sm,.8)
    haze=np.clip(nz(26,40)-.8,0,1.4)*.10*np.clip(.8+.5*nz(1.6),0,1.6);cov=np.clip(sm+haze*mask,0,.92)
    cz=np.clip((nz(26,30)-1.45)*1.6,0,1);crack=cz*np.exp(-((out-3.5+1.2*nz(5))/2.3)**2)*np.clip(.9+.5*nz(4),0,1)*(mask<.5);dk=1-.42*np.clip(gf(crack*1.3,1.8),0,1)
    al=np.empty_like(alb)
    for c,(mc,mw,lt) in enumerate(((88,3,170),(121,2,190),(158,-2,205))):
        mo=(mc*base+mw*wm)*gr*(1-gr2)+lt*gr2;al[...,c]=((mo*(1-mask)+alb[...,c]*mask)*(1-cov)+mo*1.03*cov)*dk
    edge=1-np.exp(-inside/7.);H=mask*(7.5+3.2*edge+tilt+.55*g2+.9*g3+.28*g1-7.0*brk*(.75+.2*g2)-3.2*pit-3.0*pit2)
    hm=2.2+2.0*big+1.1*md+.45*nz(1.5)-11*gf(np.clip(crack,0,.75),1.0);H=H+(1-mask)*hm;H=np.where(sm>.25,np.maximum(H,8+.6*md),H);H=gf(H,.7)
    dy_,dx_=np.gradient(H*K);nn=np.sqrt((.62*dx_)**2+(.62*dy_)**2+1);Ld=np.array([-.38,-.62,.95]);Ld/=np.linalg.norm(Ld)
    sh=np.clip((-.62*dx_*Ld[0]-.62*dy_*Ld[1]+Ld[2])/nn,0,1)/Ld[2];ao=np.clip((H-gf(H,9))*.028+(H-gf(H,26))*.016,-.42,.10);sd=np.zeros_like(H)
    for q in range(1,7):sd=np.maximum(sd,np.roll(np.roll(H,q,0),int(q*.6),1)-H-q/K*1.05)
    sd=gf(np.clip(sd/6,0,1),1.2);lit=(.42+.58*sh*(1-.55*sd))*(1+ao)*.93
    for c in range(3):al[...,c]*=lit
    L_=al.mean(2)
    for c in range(3):al[...,c]=L_+(al[...,c]-L_)*.93
    im=al[M:-M,M:-M].clip(0,255).astype('u1');cv2.imwrite(f'{strana}.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,88])
    h=gf0(H,.18*C)[M:-M,M:-M];h=cv2.resize(h,(sirka*2+1,VYS*2+1),interpolation=cv2.INTER_AREA);return im,(h-9)/16.     # odchylka povrchu v cm, po půl centimetru
B,hb=stena(BOK,'bok');E,hc=stena(CELO,'celo');od=np.interp(np.linspace(0,VYS,VYS*2+1),t[M:-M],ODER[M:-M])
np.savez('povrch.npz',bok=hb.astype('f4'),celo=hc.astype('f4'),oder=od.astype('f4'))
cv2.imwrite('vazba.png',np.hstack([B,E]));print(B.shape,E.shape,hb.min().round(2),hb.max().round(2),od.min().round(2),od.max().round(2),'jas',B.mean((0,1)).round(),E.mean((0,1)).round())
