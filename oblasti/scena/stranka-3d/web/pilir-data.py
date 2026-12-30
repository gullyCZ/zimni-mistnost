"""Cihly pilíře a zadní zeď do web/pilir-data.js. Spouštět ze složky stranka-3d; trám T4 si stránka bere z data.js."""
import base64,json,cv2,numpy as np
Z='../3d-modely/pilir/zdroj/';jpg=lambda b:'data:image/jpeg;base64,'+base64.b64encode(b).decode()
d=np.load(Z+'povrch.npz');q=lambda a:base64.b64encode(np.clip(np.round(a*80)+128,0,255).astype('u1').tobytes()).decode()
i=cv2.imread('../textury/textury-schvalene/zed-zadni.jpg');z=cv2.imencode('.jpg',cv2.resize(i,(2020,round(i.shape[0]*2020/i.shape[1])),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,80])[1].tobytes()
s='export default '+json.dumps(dict(zadni=jpg(z),bok=jpg(open(Z+'bok.jpg','rb').read()),celo=jpg(open(Z+'celo.jpg','rb').read()),hb=q(d['bok']),hc=q(d['celo']),od=q(d['oder']-1)))
open('web/pilir-data.js','w').write(s);print(len(s)//1024,'kB')
