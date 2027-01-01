# hadice a rychlospojky: hadice jsou duté, uzavřené, ve spojkách jen zasunuté a nekříží se. Běží bez vykreslování, na konci udělá kontrolní obrázky ve 4K
from playwright.sync_api import sync_playwright as P
import os,sys,json
sys.path.insert(0,'web')
from obrazek import obrazek
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);er=[]
    g=b.new_page(viewport={'width':1600,'height':900},reduced_motion='reduce');g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=120000)
    g.evaluate("()=>{__t.render0=__t.R.render;__t.R.render=(s,k)=>{s.updateMatrixWorld();k.updateMatrixWorld()};window.sit=()=>{__t.vse();__t.S.updateMatrixWorld(true);const v=[],q=new __t.THREE.Vector3();for(const[G,n]of[[__t.HG,'hadice'],[__t.VG,'výčep'],[__t.NG,'naražeč'],[__t.TG,'stolek'],[__t.KG,'sud']]){if(!G)continue;let i=0;G.traverse(o=>{if(!o.isMesh||!o.visible||o.userData.stin||o.userData.v==='nalepka')return;const a=o.geometry.attributes.position,p=[];for(let k=0;k<a.count;k++){q.fromBufferAttribute(a,k).applyMatrix4(o.matrixWorld);p.push(+(q.x*1000).toFixed(3),+(-q.z*1000).toFixed(3),+(q.y*1000-40).toFixed(3))}v.push({n:n+' '+i++,c:o.material.color?.getHexString(),p,i:o.geometry.index?[...o.geometry.index.array]:null})})}return v}}")
    stavy={'výchozí':"()=>{}",'výčep vlevo':"()=>{__t.vycep.x=__t.vycep.chx=0}",'výčep natočený':"()=>{__t.vycep.x=__t.vycep.chx=31;__t.vycep.uhel=50}",'natočený na druhou stranu':"()=>{__t.vycep.uhel=-50}",'vpravo a natočený':"()=>{__t.vycep.x=__t.vycep.chx=55;__t.vycep.uhel=-30}",'vzadu':"()=>{__t.vycep.x=__t.vycep.chx=31;__t.vycep.uhel=0;__t.vycep.y=__t.vycep.chy=12}",'naražeč visí':"()=>{__t.vycep.y=__t.vycep.chy=5;__t.sud.y-=60}"}
    o={}
    for n,f in stavy.items():
        g.evaluate(f);o[n]=g.evaluate('()=>sit()')
    json.dump(o,open(sys.argv[1] if len(sys.argv)>1 else '/tmp/hadice.json','w'))
    g.evaluate("()=>{__t.sud.y+=60;__t.R.render=__t.render0;__t.vse()}")
    g.evaluate("()=>{__t.vid(__t.stolek,true);__t.TG.visible=false;__t.K.position.set(1.55,1.0,-2.95);__t.K.lookAt(2.42,.86,-3.8);__t.O.enabled=false}");obrazek(g,'web/zk35.jpg')
    g.evaluate("()=>{__t.TG.visible=true;__t.K.position.set(1.72,1.12,-3.78);__t.K.lookAt(2.42,.78,-3.72)}");obrazek(g,'web/zk35-bok.jpg')
    print('chyby:',er);assert not er
