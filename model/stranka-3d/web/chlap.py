# model z MakeHumanu (OBJ + textury) -> chlap.js; chodidla na z=0, celkem 188 cm vcetne bot a vlasu
import numpy as np,cv2,json,base64
Q='chlap/';b64=lambda b:base64.b64encode(b).decode()
V=[];T=[];F={};m=None
for r in open(Q+'chlap.obj'):
    a=r.split()
    if not a:continue
    if a[0]=='v':V.append([float(x) for x in a[1:4]])
    elif a[0]=='vt':T.append([float(x) for x in a[1:3]])
    elif a[0]=='usemtl':m=a[1];F.setdefault(m,[])
    elif a[0]=='f':
        k=[tuple(int(q or 0) for q in x.split('/')[:2]) for x in a[1:]]
        for i in range(1,len(k)-1):F[m].append((k[0],k[i],k[i+1]))
V=np.array(V);T=np.array(T);V=np.c_[V[:,0],-V[:,2],V[:,1]];V[:,2]-=V[:,2].min()
b=[];
print('rozmery cm',np.ptp(V,0).round(1))
V[:,1]-=1.5                      # osa tela nad stredem chodidel
TX={'middleage_asian_male':('kuze','middleage_lightskinned_male_diffuse2.png',1024,0,.65),'short02':('vlasy','short02_diffuse.png',1024,1,.8),'Eye_brown':('oci','brown_eye.png',256,1,.3),'male_casualsuit04':('obleceni','male_casualsuit04_diffuse.png',1024,0,.9),'Shoes02':('boty','shoes02_diffuse.png',512,0,.6)}
out={}
for m,(n,t,px,al,r) in TX.items():
    f=np.array(F[m]).reshape(-1,3,2)-1;p=f[:,:,0];N=np.zeros_like(V);fn=np.cross(V[p[:,1]]-V[p[:,0]],V[p[:,2]]-V[p[:,0]])
    for j in range(3):np.add.at(N,p[:,j],fn)
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    u,ix=np.unique(f.reshape(-1,2),axis=0,return_inverse=True);assert len(u)<65536
    im=cv2.imread(Q+'textures/'+t,cv2.IMREAD_UNCHANGED if al else cv2.IMREAD_COLOR);im=cv2.resize(im,(px,px),interpolation=cv2.INTER_AREA)
    e=cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,88])[1].tobytes()
    uv=T[u[:,1]];assert uv.min()>-.01 and uv.max()<1.01,(n,uv.min(),uv.max())
    out[n]=dict(v=b64((V[u[:,0]]/100*15000).round().astype('<i2').tobytes()),n=b64((N[u[:,0]]*126).round().astype('i1').tobytes()),u=b64((uv.clip(0,1)*65535).round().astype('<u2').tobytes()),i=b64(ix.astype('<u2').tobytes()),t='data:image/webp;base64,'+b64(e),a=al,r=r)
    print(n,len(u),len(f),V[p.ravel()].min(0).round(1),V[p.ravel()].max(0).round(1),len(e)//1024,'kB')
open('web/chlap.js','w').write('export default '+json.dumps(out))
