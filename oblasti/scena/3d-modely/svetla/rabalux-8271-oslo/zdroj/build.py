# Vyrobí celý model a náhled, s parametrem nahled jen náhled. Předtím v téhle složce: npm install, pro model i pip install numpy scipy Pillow rectpack trimesh embreex
import subprocess,tempfile,os,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)));ID='rabalux-8271-oslo';b=lambda *a:subprocess.run(a,check=True)
os.environ['NODE_PATH']=os.path.abspath('node_modules')  # společné soubory mimo tuhle složku berou three odtud
with tempfile.TemporaryDirectory() as t:
    if sys.argv[1:]!=['nahled']:b('python3','textury.py',t);b('node','sestav.mjs',t,t+'/m.glb');b('node','metadata.mjs',t+'/m.glb',f'../{ID}.glb')
    b('npx','esbuild','page.js','--bundle','--minify','--format=iife','--outfile='+t+'/out.js','--log-level=error');js=open(t+'/out.js',encoding='utf8').read().replace('</script','<\\/script')
H='''<!DOCTYPE html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rabalux 8271 Oslo</title><style>
*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0;background:#1b1410;color:#f3e9de;font:16px/1.4 system-ui,sans-serif;padding:14px}main{max-width:1300px;margin:auto}h1{font-size:20px;margin:0 0 10px}
#ramecek{border:3px solid #fff}
canvas{width:100%;aspect-ratio:16/10;display:block;touch-action:none;cursor:grab}
p{margin:12px 0 0;color:#d2bfad}</style></head><body><main><h1>Rabalux 8271 Oslo</h1><div id="ramecek"><div id="planek"></div><canvas id="p" role="img" aria-label="Nástěnné světlo Rabalux 8271 Oslo ve 3D"></canvas></div><p id="chyba" hidden></p><p id="hlaska" role="status" hidden></p>
<div id="lista"></div>
<p>Myší nebo prstem světlo otočíš a přiblížíš. Rukavici vezmeš kliknutím nebo ji na díl přetáhneš, odložíš ji dalším kliknutím na ikonu.</p></main><script>'''
open('../nahled.html','w',encoding='utf8').write(H+js+'</script></body></html>')
