# naražeč na sudu: jezdí s ním, klik, hadice, skrývání
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=180000);g.wait_for_timeout(1500);g.evaluate('__t.clovek.videt=false;__t.vse()')
    B=lambda x,y,z:g.evaluate(f'__t.bod({x},{y},{z})');O=lambda:g.evaluate("[...document.querySelectorAll('.k:not(#konf)')].filter(k=>!k.querySelector('.telo').hidden).map(k=>k.dataset.id)")
    g.evaluate('__t.K.position.set(1.75,1.35,-2.45)');g.evaluate('__t.oci(2.42,3.72,.45)');g.wait_for_timeout(500);g.locator('#p').screenshot(path='web/w1.png')
    q=B(2.445,3.725,.04+.519+.05);g.mouse.click(*q);g.wait_for_timeout(400);print('klik na narazec',O(),g.inner_text('#ninfo'))
    g.click('[data-w="1"]');g.wait_for_timeout(300);g.locator('#p').screenshot(path='web/w2.png');g.click('[data-w="0"]')
    s0=g.evaluate('[__t.sud.x,__t.sud.y]');g.mouse.move(*q);g.mouse.down()
    for i in range(8):g.mouse.move(q[0]-i*18,q[1]+i*12);g.wait_for_timeout(50)
    g.mouse.up();g.wait_for_timeout(300);print('tah za narazec',s0,g.evaluate('[__t.sud.x,__t.sud.y]'));g.locator('#p').screenshot(path='web/w3.png')
    g.click('.k[data-id=sud] .zap');g.wait_for_timeout(200);print('bez sudu',g.inner_text('#ninfo'));g.click('.k[data-id=sud] .zap');g.click('.k[data-id=narazec] .zap');g.wait_for_timeout(200);print(g.evaluate('[__t.sud.videt,__t.naraz.videt]'));g.click('.k[data-id=narazec] .zap')
    g.evaluate("__t.sud.chx=224;__t.sud.chy=352;__t.vse()")
    g.fill('#hledej','naraz');g.wait_for_timeout(200);print(g.evaluate("[...document.querySelectorAll('#panel .k:not(#konf)')].filter(k=>!k.hidden).map(k=>k.dataset.id)"))
    g.set_viewport_size({'width':390,'height':844});g.wait_for_timeout(300);print(g.evaluate('document.documentElement.scrollWidth'),er)
