# kolize postavy podle skutečného obrysu: žádná část modelu nesmí být v lampě, sudu, židli ani v jiném nábytku
from playwright.sync_api import sync_playwright as P
import os
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('file://'+os.getcwd()+'/mistnost-svetla.html');g.wait_for_timeout(11000)
    for v in(150,184,205):print('obrys',v,g.evaluate(f"(()=>{{__t.clovek.v={v};return __t.obrys(0,300,0)[1].map(x=>+x.toFixed(1))}})()"))
    J=lambda:g.evaluate('[__t.clovek.x,__t.clovek.y,document.querySelector("#cinfo").textContent]')
    def dej(x,y,v=184):g.evaluate(f'(()=>{{const c=__t.clovek;c.v={v};c.x={x};c.y={y};__t.vse()}})()');return J()
    for t in[(200,200),(200,250),(262,155),(262,155,205),(30,155,205),(225,345),(175,240),(160,200),(100,200),(20,60),(275,380)]:print(t,dej(*t))
    # cesta uličkou podél pravé zdi se světly, malá a vysoká postava
    for v in(170,184,205):print('ulička',v,[dej(255,y,v)[:2] for y in range(60,345,15)])
    t=g.evaluate('''()=>{const c=__t.clovek;c.v=205;const a=performance.now();let n=0;for(let x=20;x<280;x+=12)for(let y=20;y<390;y+=12){c.x=x;c.y=y;__t.vse();n++}return (performance.now()-a)/n}''');print('ms na posun',t)
    def foto(n,k,o):g.evaluate('__t.K.clearViewOffset()');g.evaluate(f'__t.K.position.set({k[0]},{k[2]},{-k[1]})');g.evaluate(f'__t.oci({o[0]},{o[1]},{o[2]})');g.wait_for_timeout(500);g.locator('#p').screenshot(path=f'web/{n}.png')
    print(dej(262,155,205));foto('w1',(1.5,.2,1.9),(2.6,1.6,1.7))
    print(dej(225,345));foto('w2',(1.7,2.2,1.0),(2.4,3.5,.35))
    print(dej(170,240));foto('w3',(1.9,.9,1.2),(1.7,2.5,.6))
    print(dej(262,155));foto('w4',(1.5,.2,1.9),(2.6,1.6,1.5));print(er)
