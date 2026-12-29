"""Zmenší GLB: neprůhledné obrázky PNG uvnitř převede na JPEG. Použití: python3 zmensi.py vstup.glb vystup.glb"""
import struct,json,sys,cv2,numpy as np
d=open(sys.argv[1],'rb').read();n=struct.unpack('<I',d[12:16])[0];J=json.loads(d[20:20+n]);B=d[28+n:]
V=J['bufferViews'];OB={i['bufferView']:i for i in J.get('images',[])};out=bytearray()
for k,v in enumerate(V):
    b=B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
    if k in OB:
        a=cv2.imdecode(np.frombuffer(b,'u1'),cv2.IMREAD_UNCHANGED)
        if a.ndim==2 or a.shape[2]==3 or a[...,3].min()==255:
            q=cv2.imencode('.jpg',a[...,:3] if a.ndim==3 else a,[cv2.IMWRITE_JPEG_QUALITY,93])[1].tobytes()
            if len(q)<len(b):b=q;OB[k]['mimeType']='image/jpeg'
    while len(out)%4:out.append(0)
    v['byteOffset']=len(out);v['byteLength']=len(b);out+=b
while len(out)%4:out.append(0)
J['buffers']=[{'byteLength':len(out)}];j=json.dumps(J,separators=(',',':'),ensure_ascii=False).encode();j+=b' '*(-len(j)%4)
open(sys.argv[2],'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(out))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(out),b'BIN\0')+out)
