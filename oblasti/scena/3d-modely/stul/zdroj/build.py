import numpy as np,cv2,base64,json,subprocess
d=np.load('stul.npz');e=lambda q,t:base64.b64encode(np.ascontiguousarray(q).astype(t).tobytes()).decode()
j=lambda f,q:'data:image/jpeg;base64,'+base64.b64encode(cv2.imencode('.jpg',cv2.imread(f),[1,q])[1]).decode()
D=dict(g=[dict(v=e(np.round(d[f'v{i}']*80),'<i2'),u=e(np.round(d[f'u{i}'].clip(0,1)*65535),'<u2'),f=e(d[f'f{i}'],'<u4')) for i in(0,)],dil=[j('dil0.png',84)],st=[j(f+'.png',90) for f in('st0','pod')])
open('data.js','w').write('export default '+json.dumps(D))
subprocess.run('npx esbuild page.js --bundle --minify --format=iife --outfile=out.js --log-level=error',shell=True,check=True)
H='''<!DOCTYPE html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Návrh stolu</title><style>
*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0;background:#1b1410;color:#f3e9de;font:16px/1.4 system-ui,sans-serif;padding:14px}main{max-width:1300px;margin:auto}h1{font-size:20px;margin:0 0 10px}
.s{position:relative}canvas{width:100%;aspect-ratio:16/10;display:block;border-radius:8px;touch-action:none;cursor:grab}svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;font:600 15px system-ui,sans-serif}
.r{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}.r>span{flex:0 0 62px;color:#d2bfad}button,label{min-height:42px;padding:6px 13px;border-radius:8px;border:1px solid #7b6250;background:transparent;color:inherit;font:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:8px}button[aria-pressed=true]{background:#d79a55;color:#1b1410;border-color:#d79a55;font-weight:600}button:focus-visible,input:focus-visible{outline:3px solid #fff}
i{width:20px;height:20px;border-radius:50%;border:1px solid #0006}input[type=color]{width:34px;height:28px;padding:0;border:0;background:none;cursor:pointer}p{margin:12px 0 0;color:#d2bfad}</style></head><body><main><h1>Stůl: návrh k posouzení</h1><div class="s"><canvas id="p" role="img" aria-label="Stůl ve 3D"></canvas><svg id="k" aria-hidden="true"></svg></div><p id="chyba" hidden>Tenhle prohlížeč neumí zobrazit 3D.</p>
<div class="r"><span>Barva</span><div class="r" id="b" style="margin:0"></div><label>Vlastní <input type="color" id="v"></label></div><div class="r"><span>Pohled</span><button data-p="cela">Celý</button><button data-p="vzor">Jako na vzoru</button><button data-p="blizko">Zblízka</button><button data-p="zespodu">Nohy</button><button data-p="zbok">Z boku</button><button id="kb" aria-pressed="false">Kóty</button></div>
<p>Rozměry jsou v centimetrech, výšky nad novou dlažbou. Všechny jsou odhad podle vzoru. Dřevo je surové, bez barvy a bez laku, stejné jako palubky na stropě. Myší nebo prstem stůl otočíš a přiblížíš.</p></main><script>'''
open('nahled-stul.html','w').write(H+open('out.js').read().replace('</script','<\\/script')+'</script></body></html>')
import os;print(os.path.getsize('nahled-stul.html')//1024,'kB')
