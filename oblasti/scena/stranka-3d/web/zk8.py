# tahání židle a postavy nesmí přeskočit panel ani otočit kameru
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=180000);g.wait_for_timeout(1500);S=lambda:g.evaluate("[__t.zidle.map(q=>q.y),[__t.clovek.x,__t.clovek.y],__t.K.position.toArray().map(x=>+x.toFixed(3)),document.querySelectorAll('.telo:not([hidden])').length]")
    print(S())
    def T(x,y,z,dx,dy):q=g.evaluate(f'__t.bod({x},{y},{z})');g.mouse.move(*q);g.mouse.down();g.mouse.move(q[0]+dx,q[1]+dy,steps=6);g.mouse.up();g.wait_for_timeout(300);print(S())
    T(1.50,1.28,.9,40,120);T(2.0,2.0,1.3,60,0);print(er)
