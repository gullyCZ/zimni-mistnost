# stolek pod výčep: tvar a kresba z ../stolek.py, stíny z ../pec-stolek.py a na dlažbě z ../pec-stolek-mistnost.py -> web/stolek.js (spouštět ze složky, kde leží stolek.npz, dil0.png, st0.png a podm.png)
import numpy as np,cv2,base64,json,sys
d=np.load('stolek.npz');e=lambda q,t:base64.b64encode(np.ascontiguousarray(q).astype(t).tobytes()).decode()
j=lambda f,q:'data:image/jpeg;base64,'+base64.b64encode(cv2.imencode('.jpg',cv2.imread(f),[1,q])[1]).decode()
D=dict(g=[dict(v=e(np.round(d['v0']*80),'<i2'),u=e(np.round(d['u0'].clip(0,1)*65535),'<u2'),f=e(d['f0'],'<u4'))],dil=[j('dil0.png',80)],st=[j('st0.png',88),j('podm.png',88)])
open(sys.argv[1],'w').write('export default '+json.dumps(D))
