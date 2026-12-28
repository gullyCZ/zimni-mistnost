# lavice: tvar a kresba z ../lavice.py, stíny z ../pec.py -> web/lavice.js (spouštět ze složky, kde leží lavice.npz, dil*.png, st*.png, pod.png a zed.png)
import numpy as np,cv2,base64,json,sys
d=np.load('lavice.npz');e=lambda q,t:base64.b64encode(np.ascontiguousarray(q).astype(t).tobytes()).decode()
j=lambda f,q:'data:image/jpeg;base64,'+base64.b64encode(cv2.imencode('.jpg',cv2.imread(f),[1,q])[1]).decode()
D=dict(g=[dict(v=e(np.round(d[f'v{i}']*80),'<i2'),u=e(np.round(d[f'u{i}'].clip(0,1)*65535),'<u2'),f=e(d[f'f{i}'],'<u4')) for i in(0,1)],dil=[j('dil0.png',80),j('dil1.png',80)],st=[j(f+'.png',88) for f in('st0','st1','pod','zed')])
open(sys.argv[1],'w').write('export default '+json.dumps(D))
