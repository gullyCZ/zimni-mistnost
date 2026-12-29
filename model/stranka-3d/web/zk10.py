# sud: klik, tažení myší, zastaví se o nábytek, skrytí a zapnutí na obsazeném místě
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else 0)
    g.goto('file://'+__import__('os').getcwd()+'/mistnost-svetla.html');g.wait_for_function('window.__t',timeout=60000);g.wait_for_timeout(1500);S=lambda:g.evaluate('[__t.sud.x,__t.sud.y,__t.sud.videt]');I=lambda:g.evaluate("document.querySelector('#kinfo').textContent")
    g.evaluate('__t.vid(__t.clovek,false)');B=lambda x,y,z:g.evaluate(f'__t.bod({x},{y},{z})');q=B(2.405,3.45,.36);g.mouse.click(*q);g.wait_for_timeout(500);print('klik otevrel sud',g.evaluate("!document.querySelector('#telo-sud').hidden"),S())
    k0=g.evaluate('__t.K.position.toArray()');a=B(2.405,3.645,.04);c=B(2.2,1.0,.04);g.mouse.move(*q);g.mouse.down()
    for i in range(1,11):g.mouse.move(q[0]+(c[0]-a[0])*i/10,q[1]+(c[1]-a[1])*i/10);g.wait_for_timeout(60)
    g.mouse.up();g.wait_for_timeout(300);print('tah',S(),'kamera stoji',k0==g.evaluate('__t.K.position.toArray()'))
    print('do zidli',g.evaluate('__t.jed(__t.sud,{x:60})'),S(),I());g.click('.k[data-id=sud] .res');print('reset',S())
    g.click('[data-j="0"]');print('skryty',S());print('stolek doleva',g.evaluate('__t.jed(__t.stolek,{x:180})'));g.click('[data-j="1"]');print('zapnuty u nohy',S(),I());g.click('.k[data-id=stolek] .res');g.click('.k[data-id=sud] .res');print('reset',S())
    g.fill('#hledej','bec');g.wait_for_timeout(200);print('hledani',g.evaluate("[...document.querySelectorAll('#panel .k')].filter(k=>!k.hidden).map(k=>k.querySelector('h1,h2').textContent)"))
    g.set_viewport_size({'width':390,'height':844});g.wait_for_timeout(300);print(g.evaluate('document.documentElement.scrollWidth'),er)
