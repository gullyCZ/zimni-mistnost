# kapsy pro trámy v zadní a čelní zdi, drážka podél T1. Běží bez vykreslování, na konci udělá kontrolní obrázky ve 4K
from playwright.sync_api import sync_playwright as P
import os,sys
sys.path.insert(0,'web')
from obrazek import obrazek
F=sys.argv[1] if len(sys.argv)>1 else 'index.html';V=sys.argv[2] if len(sys.argv)>2 else 'web/zk34'
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);er=[]
    g=b.new_page(viewport={'width':1600,'height':900},reduced_motion='reduce');g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8000/oblasti/scena/stranka-3d/'+F);g.wait_for_function('window.__t',timeout=120000)
    if 'pred' not in F:
        r=g.evaluate("""()=>__t.strop().parent.children.filter(o=>o.isMesh).map(m=>{const h=new Map(),id=new Map(),p=m.geometry.attributes.position.array,ix=m.geometry.index?m.geometry.index.array:[...Array(p.length/3).keys()];let o=0;
           const k=i=>{const s=[0,1,2].map(q=>Math.round(p[3*i+q]*200000)).join();if(!id.has(s))id.set(s,id.size);return id.get(s)};
           for(let i=0;i<ix.length;i+=3){const t=[k(ix[i]),k(ix[i+1]),k(ix[i+2])];if(t[0]===t[1]||t[1]===t[2]||t[0]===t[2])continue;for(let a=0;a<3;a++){const e=t[a]+'_'+t[(a+1)%3];h.set(e,(h.get(e)||0)+1)}}
           for(const[e,c]of h){const[a,b]=e.split('_');if(h.get(b+'_'+a)!==c)o++}return o})""")
        print('otevřených hran: zdi, dlažba, strop, trámy',r);assert len(r)==10 and not any(r)
    g.evaluate("()=>__t.postav([1.5,.9,1.55],[1.35,2.4,2.3])");obrazek(g,V+'-celni.jpg')
    if 'pred' not in F:
        g.evaluate("()=>{for(const t of __t.tramy)__t.vid(t,false);__t.postav([1.5,2.2,1.6],[1.2,0,2.2])}");obrazek(g,V+'-kapsy.jpg')
    print('chyby:',er);assert not er
