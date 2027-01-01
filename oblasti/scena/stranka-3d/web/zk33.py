# pilíř jako jedno uzavřené těleso s vybráním pro trám T4 a otvorem pro trubku. Běží bez vykreslování, na konci udělá kontrolní obrázky ve 4K
from playwright.sync_api import sync_playwright as P
import os,sys
sys.path.insert(0,'web')
from obrazek import obrazek
F=sys.argv[1] if len(sys.argv)>1 else 'index.html';V=sys.argv[2] if len(sys.argv)>2 else 'web/zk33'
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);er=[]
    g=b.new_page(viewport={'width':1600,'height':900},reduced_motion='reduce');g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8000/oblasti/scena/stranka-3d/'+F);g.wait_for_function('window.__t',timeout=120000)
    if 'pred' not in F:
        r=g.evaluate("""()=>{const h=new Map(),id=new Map();let n=0,o=0;
          for(const m of __t.PIG.children.filter(o=>/pilir-|jadro/.test(o.name))){const p=m.geometry.attributes.position.array,ix=m.geometry.index?m.geometry.index.array:[...Array(p.length/3).keys()];
           const k=i=>{const s=[0,1,2].map(q=>Math.round(p[3*i+q]*2000)).join();if(!id.has(s))id.set(s,id.size);return id.get(s)};
           for(let i=0;i<ix.length;i+=3){const t=[k(ix[i]),k(ix[i+1]),k(ix[i+2])];n++;for(let a=0;a<3;a++){const e=t[a]+'_'+t[(a+1)%3];h.set(e,(h.get(e)||0)+1)}}}
          for(const[e,c]of h){const[a,b]=e.split('_');if(h.get(b+'_'+a)!==c)o++}return[n,o]}""")
        print('trojúhelníků',r[0],'otevřených hran',r[1]);assert r[1]==0
    g.evaluate("()=>__t.postav([1.55,1.35,1.6],[2.43,.3,2.12])");obrazek(g,V+'-pilir.jpg')
    if 'pred' not in F:
        g.evaluate("()=>{__t.vid(__t.tramy[3],false);const t=__t.PIG.children.find(o=>o.name==='trubka');t.visible=false;__t.vse()}");g.evaluate("()=>__t.postav([1.6,1.2,1.75],[2.43,.3,2.1])");obrazek(g,V+'-otvory.jpg')
    if 'pred' not in F:
        g.evaluate("()=>{const t=__t;t.vid(t.tramy[3],true);t.PIG.children.find(o=>o.name==='trubka').visible=true;t.strop().visible=false;t.K.position.set(2.2,3.7,-.85);t.K.lookAt(2.6,2.3,-.24);t.K.updateMatrixWorld()}");g.evaluate("()=>{__t.O.enabled=false}");obrazek(g,V+'-pruduch.jpg')
    print('chyby:',er);assert not er
