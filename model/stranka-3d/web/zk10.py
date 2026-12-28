# sud: umístění, posun, uhýbání nábytku, klik, hledání, postava jím neprojde
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else 0)
    g.goto('file://'+__import__('os').getcwd()+'/mistnost-svetla.html');g.wait_for_timeout(11000);S=lambda:g.evaluate('({x:__t.sud.x,y:__t.sud.y,v:__t.sud.videt})')
    print(S(),g.inner_text('#kinfo') or g.evaluate("document.querySelector('#kinfo').textContent"));g.screenshot(path='web/w1.png')
    g.evaluate('__t.clovek.videt=false;__t.vse()');g.wait_for_timeout(300);k0=g.evaluate('__t.K.position.toArray()');B=lambda x,y,z:g.evaluate(f'__t.bod({x},{y},{z})')
    q=B(2.445,3.725-.2,.36);g.mouse.click(*q);g.wait_for_timeout(500);print('klik otevrel sud',g.evaluate("!document.querySelector('#telo-sud').hidden"),S());g.screenshot(path='web/w2.png')
    g.evaluate('__t.K.position.set(1.5,1.25,-1.9)');g.evaluate('__t.oci(2.4,3.7,.3)');g.wait_for_timeout(500);g.locator('#p').screenshot(path='web/w4.png');g.evaluate('__t.celek()');g.wait_for_timeout(300)
    a=B(2.445,3.725,.04);c=B(2.2,1.0,.04);g.mouse.move(*q);g.mouse.down()
    for i in range(1,11):g.mouse.move(q[0]+(c[0]-a[0])*i/10,q[1]+(c[1]-a[1])*i/10);g.wait_for_timeout(60)
    g.mouse.up();g.wait_for_timeout(300);print('tah',S(),'kamera stoji',k0==g.evaluate('__t.K.position.toArray()'));g.screenshot(path='web/w3.png')
    g.evaluate("__t.sud.chx=70;__t.sud.chy=200;__t.vse()");print('na stul',S(),g.evaluate("document.querySelector('#kinfo').textContent"))
    g.evaluate("__t.sud.chx=224;__t.sud.chy=352;__t.vse()");print('zpet',S())
    g.evaluate("__t.stul.x=170;for(const z of __t.zidle)z.videt=false;__t.stul.od=160;__t.vse()");print('stul najel',S());g.evaluate("__t.stul.x=48;__t.stul.od=103;for(const z of __t.zidle)z.videt=true;__t.vse()");print('stul zpet',S())
    g.evaluate("__t.clovek.videt=true;__t.clovek.x=244;__t.clovek.y=372;__t.vse()");print('postava',g.evaluate('[__t.clovek.x,__t.clovek.y]'))
    g.click('[data-j="0"]');print('skryty',S());g.evaluate("__t.clovek.x=244;__t.clovek.y=372;__t.vse()");print('postava bez sudu',g.evaluate('[__t.clovek.x,__t.clovek.y]'));g.click('[data-j="1"]')
    g.fill('#hledej','bec');g.wait_for_timeout(200);print('hledani',g.evaluate("[...document.querySelectorAll('#panel .k')].filter(k=>!k.hidden).map(k=>k.querySelector('h1,h2').textContent)"))
    g.set_viewport_size({'width':390,'height':844});g.wait_for_timeout(300);print(g.evaluate('document.documentElement.scrollWidth'),er)
