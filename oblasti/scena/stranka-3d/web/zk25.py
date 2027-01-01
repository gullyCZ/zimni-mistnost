# tři světla na každé zdi: polohy, kolize, výběr v panelu i v místnosti, reset, mobil
from playwright.sync_api import sync_playwright as P
import os
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else 0)
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=60000);g.wait_for_timeout(1500);g.mouse.move(5,5)
    def ok(n,a):print('OK ' if a else 'CHYBA',n);assert a,n
    F=lambda n:(g.wait_for_timeout(600),g.locator('#p').screenshot(path=f'web/{n}.png'))
    L=lambda:g.evaluate("__t.lampy.map(l=>[l.id,l.zed,l.od,l.top,l.banka,l.zarovka,l.videt])")
    V0=[[i+1,'leva' if i<3 else 'prava',(109,226,343)[i%3],215,False,'eglo',True] for i in range(6)]
    ok('šest světel na schválených místech, bez baňky, EGLO',L()==V0)
    naraz="__t.VZ.map(o=>[o.jmeno(),__t.prekazka([o])?.jmeno()]).filter(q=>q[1])"
    ok('na začátku nic do ničeho nenaráží',g.evaluate(naraz)==[]);F('s1')
    # skutečná poloha modelů: svisle spodek 187,8, vzdálenost od zadní zdi podle středu lampy (pravá zeď je kratší, její zadní roh je v modelu o 1 cm dál, měří se od něj)
    M=g.evaluate("()=>{const t=__t,r=[];t.GG.parent.updateMatrixWorld(true);t.GG.parent.children.filter(o=>o.userData.l).forEach(o=>{const b=new t.THREE.Box3();o.traverse(q=>{if(q.isMesh&&q.visible&&!q.material.map?.isCanvasTexture)b.expandByObject(q,true)});r.push([o.userData.l.id,b.min.x*100,b.max.x*100,-(b.min.z+b.max.z)*50,b.min.y*100-4])});return r}")
    for q in M:print([round(v,1) for v in q])
    ok('modely stojí, kde mají',len(M)==6 and all(abs(q[3]-(109,226,343)[i%3]-(1.2 if i>2 else 0))<.6 and abs(q[4]-187.77)<.1 for i,q in enumerate(M)) and all(abs(q[1])<.5 for q in M[:3]) and all(280<=q[2]<=284 for q in M[3:]))
    g.fill('#hledej','svetla');g.wait_for_timeout(300)
    ok('v panelu je šest tlačítek',g.locator('#vyber button').count()==6)
    for i in range(6):
        g.click(f'#vyber [data-l="{i}"]');t=g.inner_text('#nazev');print(t,g.input_value('#on'),g.input_value('#vn'));ok(f'výběr {i+1}',t.startswith(f'Světlo {i+1}:') and g.input_value('#on')==str(V0[i][2]) and g.input_value('#vn')=='187')
    g.fill('#hledej','')
    for i,q in enumerate(V0):
        if i in(2,):g.evaluate('__t.vid(__t.clovek,false)')
        lx=.16 if q[1]=='leva' else 2.64;g.evaluate(f'__t.postav([1.4,{max(.2,q[2]/100-1.1)},1.6],[{lx},{q[2]/100},1.95])');g.wait_for_timeout(150)
        x,y=g.evaluate(f"__t.bod({.16 if q[1]=='leva' else 2.80-.16+.04*q[2]/402},{q[2]/100},2.0)");g.mouse.click(x,y);g.wait_for_timeout(300);v=g.evaluate('__t.vyber()[0]');ok(f'klik v místnosti na světlo {i+1} (vybráno {v})',v==i+1)
    g.evaluate("for(const l of __t.lampy){l.od-=10;l.top=200;l.videt=false}__t.vse()");g.click('.k[data-id=svetla] .res');ok('reset vrátí všech šest',L()==V0)
    print('narazi do souseda:',g.evaluate("__t.jed(__t.lampy[3],{od:385})"),L()[3][2]);ok('světlo se zastaví o sousední',L()[3][2]<226-20);g.click('.k[data-id=svetla] .res')
    for n,k,o in(('s2','.set(2.3,1.7,-.3)','.3,2.6,1.75'),('s3','.set(.4,1.7,-.3)','2.6,2.6,1.75')):
        g.evaluate(f'__t.K.clearViewOffset();__t.K.position{k}');g.evaluate(f'__t.oci({o})');F(n)
    g.set_viewport_size({'width':390,'height':844});g.fill('#hledej','svetla');g.wait_for_timeout(400);ok('mobil bez vodorovného posunu',g.evaluate('document.documentElement.scrollWidth')<=390)
    q=[e.bounding_box() for e in g.query_selector_all('#vyber button')];print([(round(r['x']),round(r['y']),round(r['width'])) for r in q]);ok('na mobilu je všech šest tlačítek v jedné řadě',len({round(r['y']) for r in q})==1);g.locator('#vyber').scroll_into_view_if_needed();g.screenshot(path='web/s4.png')
    print(er);ok('bez chyb',er==[])
