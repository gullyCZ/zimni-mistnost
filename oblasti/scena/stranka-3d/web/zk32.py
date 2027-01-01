# strop ve čtyřech polích, tloušťka zdí a dlažby. Běží bez vykreslování, na konci udělá kontrolní obrázky ve 4K
from playwright.sync_api import sync_playwright as P
import os,sys,json
sys.path.insert(0,'web')
from obrazek import obrazek
F=sys.argv[1] if len(sys.argv)>1 else 'index.html';V=sys.argv[2] if len(sys.argv)>2 else 'web/zk32'
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);er=[]
    g=b.new_page(viewport={'width':1600,'height':900},reduced_motion='reduce');g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8000/oblasti/scena/stranka-3d/'+F);g.wait_for_function('window.__t',timeout=120000)
    if 'pred' not in F:
        g.evaluate("()=>{__t.render0=__t.R.render;__t.R.render=(s,k)=>{s.updateMatrixWorld();k.updateMatrixWorld()}}")
        o=g.evaluate("""()=>{const t=__t,M=t.strop().parent,v=[],vyber=(o,n)=>{const g=o.geometry;v.push({n,p:[...g.attributes.position.array].map(x=>x*100),i:[...g.index.array]})};
          vyber(t.strop(),t.stav().includes('"druh":"drevo"')?'drevo':'palubky');document.querySelector('#strop [data-s=drevo]').click();vyber(t.strop(),'drevo');document.querySelector('#strop [data-s=palubky]').click();
          M.children.filter(o=>o.isMesh&&o.geometry.index?.count===36&&o.geometry.attributes.position.count===8).forEach((o,i)=>vyber(o,'deska'+i));return v}""")
        json.dump(o,open(V+'.json','w'))
        for q in o:
            h={}
            for k in range(0,len(q['i']),3):
                t=q['i'][k:k+3]
                for a,c in((0,1),(1,2),(2,0)):h[(t[a],t[c])]=h.get((t[a],t[c]),0)+1
            ok=all(n==1 and h.get((e[1],e[0]))==1 for e,n in h.items())
            P_=q['p'];vol=0
            for k in range(0,len(q['i']),3):
                a,b_,c=[P_[3*i:3*i+3] for i in q['i'][k:k+3]];vol+=(a[0]*(b_[1]*c[2]-b_[2]*c[1])-a[1]*(b_[0]*c[2]-b_[2]*c[0])+a[2]*(b_[0]*c[1]-b_[1]*c[0]))/6
            print(q['n'],'uzavřená' if ok else 'OTEVŘENÁ','objem',round(vol/1e6,3),'m3');assert ok
        g.evaluate("()=>{__t.R.render=__t.render0;__t.vse()}")
    g.evaluate("()=>{const t=__t;t.K.position.set(1.42,1.45,-.25)}")
    obrazek(g,V+'-cela.jpg')
    g.evaluate("()=>{const t=__t;t.postav([1.5,.9,1.55],[1.35,2.4,2.3])}");obrazek(g,V+'-strop.jpg')
    print('chyby:',er);assert not er
