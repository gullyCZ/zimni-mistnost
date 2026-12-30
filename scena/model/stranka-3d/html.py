import base64,io,json
from PIL import Image,ImageDraw,ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',23);s=800/.62;K=(20,20,20);im={}
X=lambda x:400+(x-.17)*s
Y=lambda z:400-(z-2.08)*s
VAR={'1_a60':(192.5,188),'1_mlecna':(192.5,188),'0_a60':(193.7,189),'0_mlecna':(193.7,189),'0_eglo':(190.0,186)}
def b64(i):
    o=io.BytesIO();i.save(o,'JPEG',quality=88);return 'data:image/jpeg;base64,'+base64.b64encode(o.getvalue()).decode()
for k,(z,n) in VAR.items():
    a=Image.open(f'v_3d_{k}.png').convert('RGB');b=Image.open(f'v_bok_{k}.png').convert('RGB');d=ImageDraw.Draw(b);y=Y(z/100);h=Y(1.84)
    d.line([(X(.16),y),(X(.42),y)],fill=K,width=2);d.line([(X(.36),y),(X(.36),h)],fill=K,width=2)
    d.text((X(.33)-0,y-32),f'spodek {n} cm',font=f,fill=K)
    for i in range(int(X(0)),800,16):d.line([(i,h),(i+9,h)],fill=(170,30,20),width=2)
    d.text((X(.012),h+8),'180 cm nad dlažbou',font=f,fill=(150,25,15));d.text((X(.375),(y+h)/2-13),f'zbývá {n-180} cm',font=f,fill=K);im[k]=[b64(a),b64(b),n]
H='''<!DOCTYPE html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lampa Oslo: baňka a žárovky</title><style>
*{box-sizing:border-box}body{margin:0;background:#231a15;color:#f3e9de;font:16px/1.4 system-ui,sans-serif;padding:16px}h1{font-size:20px;margin:0 0 4px}p{margin:0 0 14px;color:#cdbcab}
.l{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:16px;max-width:1200px}.k{background:#33261e;border-radius:10px;padding:12px}h2{font-size:17px;margin:0 0 10px}
img{width:100%;aspect-ratio:1;display:block;border-radius:6px;background:#222}.r{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0;align-items:center}.r span{flex:0 0 70px;color:#cdbcab}
button{min-height:44px;padding:8px 14px;border-radius:8px;border:1px solid #7b6250;background:transparent;color:inherit;font:inherit;cursor:pointer}button[aria-pressed=true]{background:#d79a55;color:#231a15;border-color:#d79a55;font-weight:600}button:disabled{opacity:.4;cursor:not-allowed}button:focus-visible{outline:3px solid #fff}
.i{min-height:46px;margin:0 0 10px;color:#f3e9de}</style></head><body><h1>Lampa Oslo 8271: baňka a žárovky</h1><p>Každá lampa se nastavuje zvlášť. Mezera pod trámem je 3 cm, výšky jsou nad novou dlažbou.</p><div class="l" id="l"></div><script>
const D=__D__,Z={a60:'Obyčejná čirá',mlecna:'Obyčejná mléčná',eglo:'EGLO 12242'};
const stav=[{lampa:1,banka:1,zarovka:'a60',pohled:0},{lampa:2,banka:0,zarovka:'eglo',pohled:0}];
const L=document.getElementById('l');
stav.forEach(s=>{const e=document.createElement('section');e.className='k';e.innerHTML=`<h2>Lampa ${s.lampa}</h2><img alt=""><div class="r"><span>Pohled</span><button data-p="0">Na zdi</button><button data-p="1">Z boku</button></div><div class="r"><span>Baňka</span><button data-b="1">Nasazená</button><button data-b="0">Sundaná</button></div><div class="r"><span>Žárovka</span>${Object.entries(Z).map(([k,v])=>`<button data-z="${k}">${v}</button>`).join('')}</div><p class="i" aria-live="polite"></p>`;
const K=()=>{const d=D[s.banka+'_'+s.zarovka],m=e.querySelector('img');m.src=d[s.pohled];m.alt=`Lampa ${s.lampa}, ${s.banka?'s baňkou':'bez baňky'}, žárovka ${Z[s.zarovka]}`;
e.querySelectorAll('button').forEach(b=>{const x=b.dataset;b.setAttribute('aria-pressed',x.p!==undefined?+x.p===s.pohled:x.b!==undefined?+x.b===s.banka:x.z===s.zarovka);if(x.b==='1')b.disabled=s.zarovka==='eglo'});
e.querySelector('.i').textContent=`Nejnižší bod ${d[2]} cm, nad člověkem 180 cm zbývá ${d[2]-180} cm.`+(s.zarovka==='eglo'?' EGLO je na baňku moc dlouhá, proto je sundaná.':'')};
e.onclick=v=>{const x=v.target.dataset;if(v.target.tagName!=='BUTTON')return;if(x.p!==undefined)s.pohled=+x.p;if(x.b!==undefined)s.banka=+x.b;if(x.z){s.zarovka=x.z;if(x.z==='eglo')s.banka=0}K()};K();L.append(e)});
</script></body></html>'''
open('nahled-lampa-oslo-varianty.html','w').write(H.replace('__D__',json.dumps(im)))
