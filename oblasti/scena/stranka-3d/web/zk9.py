# desky zvlášť a každý trám zvlášť
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=180000);g.wait_for_timeout(1500);T=lambda:(g.evaluate('__t.tramy.map(t=>+t.videt)'),g.inner_text('#tnazev'),g.evaluate("[...document.querySelectorAll('#tvse button')].map(b=>b.getAttribute('aria-pressed'))"))
    for x in(.08,.49,1.5,2.51):q=g.evaluate(f'__t.bod({x},1.6,2.225)');g.mouse.click(*q);g.wait_for_timeout(500);print('klik',x,T())
    g.click('[data-i="2"]');g.click('[data-r="0"]');g.wait_for_timeout(500);print('skryty T3',T());g.screenshot(path='web/w1.png')
    q=g.evaluate('__t.bod(1.5,1.6,2.28)');g.click('[data-i="0"]');g.mouse.click(*q);g.wait_for_timeout(300);print('klik na misto skryteho',T())
    g.click('[data-a="0"]');print('vse skryt',T());g.click('[data-a="1"]');g.click('[data-d="0"]');print('vse zobrazit',T());g.set_viewport_size({'width':390,'height':844});g.wait_for_timeout(300);print(g.evaluate('document.documentElement.scrollWidth'),er)
