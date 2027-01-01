# větrací mřížka na čelní stěně (posun, meze, kolize s trámy, tažení, panel) a srovnání pohledu bez posunu kamery
from playwright.sync_api import sync_playwright as P
import os
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else 0)
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=60000);g.wait_for_timeout(1500)
    def ok(n,a):print('OK ' if a else 'CHYBA',n);assert a,n
    F=lambda n:(g.wait_for_timeout(500),g.locator('#p').screenshot(path=f'web/{n}.png'));J=lambda h:g.evaluate(f'__t.jed(__t.mrizka,{h})');S=lambda:g.evaluate('[__t.mrizka.x,__t.mrizka.z]')
    # skutečné místo modelu v místnosti (cm)
    B=lambda:g.evaluate("()=>{const t=__t,b=new t.THREE.Box3();t.GG.updateWorldMatrix(true,true);for(const o of t.GG.children)if(!o.userData.stin)b.expandByObject(o,true);return[b.min.x,b.max.x,-b.max.z,-b.min.z,b.min.y-.04,b.max.y-.04].map(v=>+(v*100).toFixed(1))}")
    q=B();print('model',q);ok('leží na čelní stěně 30,5 x 30,5 x 0,7, výchozí místo 240 a 170',q[:2]==[240,270.5] and 402<=q[2]<402.5 and q[3]<=403 and q[4:]==[170,200.5]);ok('výchozí světla: bez baňky, EGLO',g.evaluate("__t.lampy.every(l=>!l.banka&&l.zarovka==='eglo')"));F('m1')
    J('{z:20}');ok('nejníž 113',S()==[240,113] and B()[4]==113);J('{x:-50}');ok('vlevo až ke zdi',S()==[0,113]);J('{x:900}');ok('vpravo až ke zdi',S()==[253,113] and B()[1]<=284)
    r=J('{z:195}');s=S();print('pod T4',s,r);ok('zastaví se pod trámem T4',r=='trám T4' and s[1]+30.5<=219.5);J('{z:164}');J('{x:180}');r=J('{z:195}');s=S();print('mezi trámy',s,r,B());ok('mezi trámy až ke stropu',r is None and s[1]==195 and B()[5]<=226)
    r=J('{x:253}');print(S(),r);ok('nahoře ji do strany zastaví trám',r=='trám T4');J('{z:164}');J('{x:191}')
    # tažení myší do obou směrů
    B2=lambda x,y,z:g.evaluate(f'__t.bod({x},{y},{z})');a=B2(2.06,4.02,1.80+.04);c=B2(1.66,4.02,1.50+.04);g.mouse.move(*a);g.wait_for_timeout(300);print('kurzor',g.evaluate("document.querySelector('#p').style.cursor.slice(-5)"));g.mouse.down();g.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,steps=6);g.mouse.move(*c,steps=6);g.mouse.up();s=S();print('tažení',s);ok('jede za myší vodorovně i svisle',abs(s[0]-151)<=2 and abs(s[1]-134)<=2);g.wait_for_timeout(500)
    g.mouse.click(*c);g.wait_for_timeout(600);ok('klik otevřel skupinu Mřížka',g.evaluate("!document.querySelector('#telo-mrizka').hidden"));F('m2')
    g.fill('#mzn','170');g.keyboard.press('Tab');ok('číslo v panelu',S()[1]==170);g.fill('#mzn','50');g.keyboard.press('Tab');ok('číslo pod mezí skončí na 113',S()[1]==113 and g.input_value('#mzn')=='113')
    g.click('.k[data-id=mrizka] .res');ok('reset skupiny',S()==[240,170]);g.click('.k[data-id=mrizka] .zap');ok('skrytá',not g.evaluate('__t.GG.visible'));g.click('.k[data-id=mrizka] .zap');ok('zase vidět',g.evaluate('__t.GG.visible'))
    for t in('vetr','mriz','nerez'):g.fill('#hledej',t);ok('hledání '+t,g.is_visible('.k[data-id=mrizka]'))
    g.fill('#hledej','')
    # srovnání pohledu
    g.evaluate('scrollTo(0,0)');C=lambda:g.evaluate('(()=>{const t=__t,d=t.O.target.clone().sub(t.K.position);return{p:t.K.position.toArray(),d:d.toArray(),l:d.length()}})()');bl=lambda x,y:all(abs(i-j)<1e-6 for i,j in zip(x,y))
    for i,(pos,cil,smer) in enumerate([((1.2,-2.1,-.6),(1.6,1.0,-3.6),(0,0,-1)),((2.2,1.9,-1.2),(.3,.8,-1.9),(-1,0,0)),((.5,1.4,-2.0),(2.6,1.7,-2.9),(1,0,0)),((1.4,1.5,-3.2),(1.2,.6,-.3),(0,0,1))]):
        pos=(pos[0],abs(pos[1]),pos[2]);g.evaluate(f'__t.K.position.set({pos[0]},{pos[1]},{pos[2]})');g.evaluate(f'__t.oci({cil[0]},{-cil[2]},{cil[1]})');a=C();
        if i==1:F('m3')
        g.hover('#p');g.click('#reset');c=C();ok(f'srovnáno {i+1}: kamera stojí, pohled rovně',bl(a['p'],c['p']) and bl([v/c['l'] for v in c['d']],smer))
        if i==1:F('m4')
    m=S();g.evaluate('__t.O.object.position.set(1.4,2.2,-2)');g.evaluate('__t.oci(1.4,2.0,.04)');a=C();g.click('#reset');c=C();ok('i při pohledu kolmo dolů',bl(a['p'],c['p']) and abs(c['d'][1])<1e-6);ok('předměty se nehnuly',S()==m)
    g.click('[data-p=celek]');ok('Celá místnost vrátí začátek',bl(C()['p'],[1.4,1.5,-.15]));g.evaluate('__t.K.position.set(1.75,1.55,-2.6)');g.evaluate('__t.oci(2.1,4.03,1.7)');F('m5')
    ok('bez chyb',er==[])
