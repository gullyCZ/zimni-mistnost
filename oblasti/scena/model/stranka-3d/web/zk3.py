from playwright.sync_api import sync_playwright as P
import cv2
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1500,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('file://'+__import__('os').getcwd()+'/mistnost-svetla.html');g.wait_for_timeout(5000);print(er);c=g.locator('#p');J=lambda:(g.input_value('#xn'),g.input_value('#yn'),g.inner_text('#cinfo'))
    print(g.evaluate('__t.mer()'));print(J());c.screenshot(path='web/a.png')
    kam=lambda:g.evaluate('__t.K.position.toArray()');k0=kam();q=g.evaluate('__t.bod(2,2,1.2)');g.mouse.move(*q);g.mouse.down();g.mouse.move(q[0]-120,q[1]+25,steps=6);g.mouse.up();g.wait_for_timeout(300);print('tah',J(),'kamera stoji',kam()==k0);
    g.mouse.move(300,600);g.mouse.down();g.mouse.move(360,600,steps=4);g.mouse.up();print('otoceni',kam()!=k0);g.click('[data-p=celek]')
    g.click('[data-p=pod]');print(J());g.click('[data-p=postava]');g.wait_for_timeout(500);c.screenshot(path='web/b.png')
    g.fill('#vn','170');g.press('#vn','Enter');print(J());g.fill('#vn','188');g.press('#vn','Enter')
    g.click('[data-l="2"]');g.click('[data-p=pod]');print(J());g.click('[data-p=postava]');g.wait_for_timeout(500);c.screenshot(path='web/c.png')
    g.fill('#xn','999');g.press('#xn','Enter');print(J());g.fill('#xn','150');g.press('#xn','Enter');g.fill('#yn','300');g.press('#yn','Enter');g.click('[data-p=postava]');g.wait_for_timeout(500);c.screenshot(path='web/d.png')
    g.evaluate("(()=>{const t=__t;t.K.clearViewOffset();t.K.position.set(1.62,1.66,-1.95)})()");g.evaluate('__t.oci(1.5,3,1.66)');g.wait_for_timeout(400);c.screenshot(path='web/o.png');g.click('[data-c="0"]');g.wait_for_timeout(300);print('skryta',J());g.set_viewport_size({'width':390,'height':844});g.wait_for_timeout(300);print(g.evaluate('document.documentElement.scrollWidth'),er)
h=lambda n:cv2.resize(cv2.imread(f'web/{n}.png'),(900,600));cv2.imwrite('web/vse.jpg',cv2.vconcat([cv2.hconcat([h('a'),h('b')]),cv2.hconcat([h('c'),h('d')])]))
