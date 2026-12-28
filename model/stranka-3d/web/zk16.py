# stolek pod výčep a výčep v místnosti: vzhled, posun, sud jede se stolkem, hadice, uhýbání, klik, skupiny, dvojklik
from playwright.sync_api import sync_playwright as P
import os
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else 0)
    g.goto('file://'+os.getcwd()+'/mistnost-svetla.html');g.wait_for_timeout(12000)
    S=lambda:g.evaluate('(()=>{const t=__t;return{st:[t.stolek.x,t.stolek.y],sud:[t.sud.x,t.sud.y],vyc:[t.vycep.x,t.vycep.y],had:t.HG.visible,post:[t.clovek.x,t.clovek.y]}})()');I=lambda i:g.evaluate(f"document.querySelector('{i}').textContent")
    F=lambda n:(g.wait_for_timeout(500),g.locator('#p').screenshot(path=f'web/{n}.png'))
    print(S(),I('#tinfo'),I('#pinfo'),I('#kinfo'));F('w1')
    g.evaluate('__t.clovek.videt=false;__t.vse()');g.click('[data-p=vycep]');F('w2')
    g.evaluate('__t.naraz.hadice=true;__t.vse()');print('hadice',S()['had']);F('w3')
    g.evaluate('__t.K.position.set(1.72,1.75,-3.62)');g.evaluate('__t.oci(2.42,3.95,.95)');F('w4')
    g.evaluate('__t.K.position.set(.6,1.5,-1.2)');g.evaluate('__t.oci(2.4,3.6,.8)');F('w5')
    print(g.evaluate('''()=>{const t=__t,T=t.THREE,m=G=>{G.updateMatrixWorld(true);const b=new T.Box3();for(const o of G.children)if(o.visible&&!o.userData.stin)b.expandByObject(o,true);return[b.min.x,b.max.x,-b.max.z,-b.min.z,b.min.y-.04,b.max.y-.04].map(v=>+(v*100).toFixed(1))};return{stolek:m(t.TG),vycep:m(t.VG),hadice:m(t.HG),narazec:m(t.NG)}}'''))
    g.evaluate('__t.celek()');g.wait_for_timeout(300)
    for x,y,z,n in((2.5,3.34,.93,'stolek'),(2.40,3.53,1.10,'vycep'),(2.40,3.44,.35,'sud')):
        q=g.evaluate(f'__t.bod({x},{y},{z}+.04)');g.mouse.click(*q);g.wait_for_timeout(700);print('klik',n,g.evaluate("[...document.querySelectorAll('.k.sviti')].map(k=>k.dataset.id)"))
        g.wait_for_timeout(1700)
    g.locator('#txr').fill('150');print('stolek doleva',S(),I('#tinfo'));F('w6');g.locator('#txn').dblclick(position={'x':15,'y':15});print('dvojklik',S())
    g.locator('#tyr').fill('200');print('stolek do zidli',S(),I('#tinfo'));g.locator('#tyn').dblclick(position={'x':15,'y':15});print('zpet',S())
    g.evaluate("for(const z of __t.zidle)z.videt=false;__t.stul.x=170;__t.stul.od=160;__t.vse()");print('stul najel',S());g.evaluate("for(const z of __t.zidle)z.videt=true;__t.stul.x=48;__t.stul.od=103;__t.vse()");print('stul zpet',S())
    g.evaluate("__t.sud.chx=235;__t.sud.chy=250;__t.vse()");print('sud ven',S());g.evaluate("__t.sud.chx=205;__t.sud.chy=345;__t.vse()");print('sud do nohy',S());g.evaluate("__t.sud.chx=220;__t.sud.chy=344;__t.vse()")
    if g.evaluate("document.querySelector('#telo-vycep').hidden"):g.click('[aria-controls=telo-vycep]')
    g.locator('#pxr').fill('55');g.locator('#pyr').fill('12');print('vycep posun',S());F('w7');g.locator('#pxr').dblclick();g.locator('#pyr').dblclick();print('dvojklik',S())
    g.click('.k[data-id=stolek] .zap');g.wait_for_timeout(200);print('bez stolku',I('#pinfo'),g.evaluate('[__t.TG.visible,__t.VG.visible,__t.HG.visible]'));g.click('.k[data-id=stolek] .zap');print(g.evaluate('[__t.TG.visible,__t.VG.visible,__t.HG.visible]'))
    g.evaluate("__t.clovek.videt=true;__t.clovek.x=240;__t.clovek.y=350;__t.vse()");print('postava ke stolku',S()['post'],I('#cinfo'));g.click('[data-p=vycep]');F('w8')
    for h in('stol','vyc','piv'):g.fill('#hledej',h);g.wait_for_timeout(150);print(h,g.evaluate("[...document.querySelectorAll('#panel .k')].filter(k=>!k.hidden).map(k=>k.dataset.id)"))
    g.set_viewport_size({'width':390,'height':844});g.wait_for_timeout(300);print(g.evaluate('document.documentElement.scrollWidth'),er)
