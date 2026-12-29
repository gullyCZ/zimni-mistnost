"""Složí cihly, povrch zdiva a trám T4 do data.js."""
import base64,json,numpy as np
j=lambda n:'data:image/jpeg;base64,'+base64.b64encode(open(n,'rb').read()).decode();d=np.load('povrch.npz');T=json.load(open('tram-t4.json'))
q=lambda a:base64.b64encode(np.clip(np.round(a*80)+128,0,255).astype('u1').tobytes()).decode()
open('data.js','w').write('export default '+json.dumps(dict(bok=j('bok.jpg'),celo=j('celo.jpg'),hb=q(d['bok']),hc=q(d['celo']),od=q(d['oder']-1),b4=T['b4'],t4=T['t4'])))
