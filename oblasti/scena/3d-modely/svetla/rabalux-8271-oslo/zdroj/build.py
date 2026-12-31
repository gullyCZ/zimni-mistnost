# Sestaví náhled ../nahled.html. Předtím v téhle složce: npm install three@0.188.0 esbuild@0.28.2
import subprocess
subprocess.run('npx esbuild page.js --bundle --minify --format=iife --loader:.jpg=dataurl --outfile=out.js --log-level=error',shell=True,check=True)
H='''<!DOCTYPE html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rabalux 8271 Oslo</title><style>
*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0;background:#1b1410;color:#f3e9de;font:16px/1.4 system-ui,sans-serif;padding:14px}main{max-width:1300px;margin:auto}h1{font-size:20px;margin:0 0 10px}
canvas{width:100%;aspect-ratio:16/10;display:block;border-radius:8px;touch-action:none;cursor:grab}
.r{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}.r>span{flex:0 0 70px;color:#d2bfad}button{min-height:42px;padding:6px 13px;border-radius:8px;border:1px solid #7b6250;background:transparent;color:inherit;font:inherit;cursor:pointer}button[aria-pressed=true]{background:#d79a55;color:#1b1410;border-color:#d79a55;font-weight:600}button:disabled{opacity:.45;cursor:default}button:focus-visible{outline:3px solid #fff}
p{margin:12px 0 0;color:#d2bfad}</style></head><body><main><h1>Rabalux 8271 Oslo</h1><canvas id="p" role="img" aria-label="Nástěnné světlo Rabalux 8271 Oslo ve 3D"></canvas><p id="chyba" hidden>Tenhle prohlížeč neumí zobrazit 3D.</p>
<div class="r"><span>Pohled</span><button data-p="sikmo">Šikmo</button><button data-p="predek">Zepředu</button><button data-p="bok">Z boku</button><button data-p="zespodu">Zespodu</button></div>
<div class="r"><span>Baňka</span><button data-b="1">Nasazená</button><button data-b="0">Sundaná</button></div>
<div class="r"><span>Žárovka</span><button data-z="cira">Obyčejná čirá</button><button data-z="mlecna">Obyčejná mléčná</button><button data-z="eglo">EGLO 12242</button><button data-z="zadna">Žádná</button></div>
<p>Myší nebo prstem světlo otočíš a přiblížíš. EGLO se pod baňku nevejde.</p></main><script>'''
open('../nahled.html','w',encoding='utf8').write(H+open('out.js',encoding='utf8').read().replace('</script','<\\/script')+'</script></body></html>')
