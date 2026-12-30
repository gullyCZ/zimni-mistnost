import cv2,numpy as np,base64,json
from scipy.ndimage import gaussian_filter as G
P='../textury/';D={}
def jpg(i,q):return 'data:image/jpeg;base64,'+base64.b64encode(cv2.imencode('.jpg',i,[cv2.IMWRITE_JPEG_QUALITY,q])[1]).decode()
def T(n,w,q=80):
    i=cv2.imread(P+'textury-schvalene/'+n+'.jpg');h=round(i.shape[0]*w/i.shape[1]);return jpg(cv2.resize(i,(w,h),interpolation=cv2.INTER_AREA),q)
tex=dict(leva=T('zed-leva',2900),celni=T('zed-celni',2050),prava=T('zed-prava',2900),podlaha=T('podlaha',1700),drevo=T('strop-stare-drevo',2000),palubky=T('strop-palubky',2000))
for k in(1,2,3,4):
    i=cv2.imread(P+f'textury-schvalene/tram-{k}.jpg');tex[f't{k}']=jpg(cv2.resize(i,(620,4090),interpolation=cv2.INTER_AREA),80)
    d=np.load(P+f'textury/T{k}.npz');X,Z,y,s=d['X'],d['Z'],d['y'],d['s'];Ny,Ns=X.shape
    co=np.stack([X,np.repeat(y[:,None],Ns,1),Z],2);n=np.cross(np.gradient(co,axis=1),np.gradient(co,axis=0));n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-9
    if n[Ny//2,Ns//2,2]>0:n=-n
    sh=np.clip(.80+.20*np.clip(-n[...,2],0,1)+.16*np.clip(1-np.abs(-n[...,2]-.68)/.32,0,1),.6,1.15)
    a=np.unique(np.r_[np.arange(0,Ny,8),Ny-1]);b=np.unique(np.r_[np.arange(0,Ns,4),Ns-1]);x=np.ix_(a,b);e=lambda q,t:base64.b64encode(q.astype(t).tobytes()).decode()
    D[f'b{k}']=dict(ny=len(a),ns=len(b),X=e(X[x]*500,'<i2'),Z=e(Z[x]*500,'<i2'),y=e(y[a]*50,'<i2'),s=e(s[b]*30000,'<i2'),sh=e(sh[x]*200,'u1'))
# patina kovu: vodorovně kartáčovaná, opakovatelná
r=np.random.default_rng(8);N=1024
def sum_(sy,sx):
    q=G(r.standard_normal((N,N)),(sy,sx),mode='wrap');return (q-q.mean())/q.std()
v=.55*sum_(.8,26)+.45*sum_(1.8,60)+.35*sum_(1,6)+.6*sum_(40,40)
def pat(pr):
    t=np.clip((v-pr)/1.9+.0,0,1)[...,None];c0,c1,c2=[np.array(c) for c in((.050,.029,.019),(.12,.068,.038),(.36,.21,.10))]
    c=np.where(t<.42,c0+(c1-c0)*t/.42,c1+(c2-c1)*(t-.42)/.58);c=np.where(c<=.0031308,12.92*c,1.055*c**(1/2.4)-.055);return jpg((c[...,::-1]*255).astype('u1'),88)
tex['kov']=pat(-.35);tex['hrana']=pat(-1.25)
D['tex']=tex;open('web/data.js','w').write('export default '+json.dumps(D));print(sum(map(len,tex.values()))//1024,'kB',{k:len(v)//1024 for k,v in tex.items()})
