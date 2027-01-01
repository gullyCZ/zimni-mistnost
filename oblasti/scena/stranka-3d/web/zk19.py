# natáčení výčepu myší a výchozí místo postavy
from playwright.sync_api import sync_playwright as P
import os
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else 0)
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=180000);g.wait_for_timeout(1500);C=lambda:g.evaluate("document.querySelector('#p').style.cursor.slice(0,24)");U=lambda:g.evaluate('__t.vycep.uhel')
    print('postava',g.evaluate('[__t.clovek.x,__t.clovek.y]'));g.locator('#p').screenshot(path='web/w1.png')
    q=g.evaluate('__t.bod(2.40,3.53,1.16)');k0=g.evaluate('__t.K.position.toArray()');g.mouse.move(400,500);g.wait_for_timeout(300);print('kurzor jinde',repr(C()));g.mouse.move(*q);g.wait_for_timeout(400);print('kurzor na vycepu',C())
    for d in(40,300,-400):
        g.mouse.move(*q);g.mouse.down();g.mouse.move(q[0]+d,q[1],steps=6);print('tah',d,'uhel',U(),'kurzor',C());g.mouse.up();g.wait_for_timeout(200)
        if d==-400:g.locator('#p').screenshot(path='web/w2.png')
        g.click('.k[data-id=vycep] .res');q=g.evaluate('__t.bod(2.40,3.53,1.16)')
    print('kamera stoji',k0==g.evaluate('__t.K.position.toArray()'));g.mouse.dblclick(*q);print('dvojklik',U());g.wait_for_timeout(500);print('klik vybral',g.evaluate("!document.querySelector('#telo-vycep').hidden"))
    g.mouse.move(300,600);g.mouse.down();g.mouse.move(360,600,steps=4);g.mouse.up();print('otaceni pohledu funguje',k0!=g.evaluate('__t.K.position.toArray()'),U());print(er)
