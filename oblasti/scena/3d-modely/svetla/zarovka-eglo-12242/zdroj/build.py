# Vyrobí celý model a náhled, s parametrem nahled jen náhled. Předtím v téhle složce: npm install, pro model i pip install numpy scipy Pillow resvg_py
import subprocess,tempfile,os,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)));ID='zarovka-eglo-12242';b=lambda *a:subprocess.run(a,check=True)
os.environ['NODE_PATH']=os.path.abspath('node_modules')  # společné soubory mimo tuhle složku berou three odtud
with tempfile.TemporaryDirectory() as t:
    if sys.argv[1:]!=['nahled']:b('python3','textury.py',t);b('node','sestav.mjs',t,t+'/m.glb');b('node','metadata.mjs',t+'/m.glb',f'../{ID}.glb')
    b('npx','esbuild','page.js','--bundle','--minify','--format=iife','--outfile='+t+'/out.js','--log-level=error');js=open(t+'/out.js',encoding='utf8').read().replace('</script','<\\/script')
H='''<!DOCTYPE html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Žárovka EGLO 12242</title><style>
*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0;background:#1b1410;color:#f3e9de;font:16px/1.4 system-ui,sans-serif;padding:14px}main{max-width:1300px;margin:auto}h1{font-size:20px;margin:0 0 10px}
#ramecek{border:3px solid #fff}
canvas{width:100%;aspect-ratio:16/10;display:block;touch-action:none;cursor:grab}
.r{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}.r>span{flex:0 0 70px;color:#d2bfad}button{min-height:42px;padding:6px 13px;border-radius:8px;border:1px solid #7b6250;background:transparent;color:inherit;font:inherit;cursor:pointer}button[aria-pressed=true]{background:#d79a55;color:#1b1410;border-color:#d79a55;font-weight:600}button:focus-visible{outline:3px solid #fff}
p{margin:12px 0 0;color:#d2bfad}</style></head><body><main><h1>Žárovka EGLO 12242</h1><div id="ramecek"><div id="planek"></div><canvas id="p" role="img" aria-label="Žárovka EGLO 12242 ve 3D"></canvas></div><p id="chyba" hidden></p><p id="hlaska" role="status" hidden></p>
<div class="r"><span>Pohled</span><button data-p="sikmo">Šikmo</button><button data-p="predek">Zepředu</button><button data-p="zespodu">Zespodu</button><button data-p="patice">Patice</button></div>
<div class="r"><span>Světlo</span><button data-s="1">Rozsvícená</button><button data-s="0">Zhasnutá</button></div>
<div class="r"><span>Síť</span><button id="sit">Zobrazit síť</button></div>
<p>Myší nebo prstem žárovku otočíš a přiblížíš.</p></main><script>'''
open('../nahled.html','w',encoding='utf8').write(H+js+'</script></body></html>')
