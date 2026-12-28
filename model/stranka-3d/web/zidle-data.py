# židle: tvar a kresba z ../zidle.py, stíny z ../pec-zidle.py -> web/zidle.js (spouštět ze složky, kde leží zidle.npz, dil0.png, st0.png a pod.png)
import numpy as np,cv2,base64,json,sys
d=np.load('zidle.npz');e=lambda q,t:base64.b64encode(np.ascontiguousarray(q).astype(t).tobytes()).decode()
j=lambda f,q:'data:image/jpeg;base64,'+base64.b64encode(cv2.imencode('.jpg',cv2.imread(f),[1,q])[1]).decode()
D=dict(g=[dict(v=e(np.round(d['v0']*80),'<i2'),u=e(np.round(d['u0'].clip(0,1)*65535),'<u2'),f=e(d['f0'],'<u4'))],dil=[j('dil0.png',80)],st=[j('st0.png',88),j('pod.png',88)])
open(sys.argv[1],'w').write('export default '+json.dumps(D))
