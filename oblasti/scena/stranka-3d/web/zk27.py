# kamera jen uvnitř místnosti, záběr normální a široký, postava po otevření skrytá, sekce Vzhled. Běží bez vykreslování, na konci udělá jeden kontrolní obrázek ve 4K
from playwright.sync_api import sync_playwright as P
import os,random,math
from obrazek import obrazek
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900},reduced_motion='reduce');er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else 0)
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=60000);g.wait_for_timeout(1500);g.evaluate('()=>{window.__kresli=__t.R.render;__t.R.render=(s,k)=>{s.updateMatrixWorld();k.updateMatrixWorld()}}')
    def ok(n,a):print('OK ' if a else 'CHYBA',n);assert a,n
    KDE=lambda:g.evaluate('__t.kde()');FOV=lambda:g.evaluate('__t.K.fov')
    def uvnitr(q,e=.002):x,y,z=q[:3];return .15-e<=x<=2.80+.04*y/4.03-.15+e and .15-e<=y<=3.88+e and .19-e<=z<=2.17+e
    def cilv(q,e=.36):x,y,z=q[3:];return -e<=x<=2.84+e and -e<=y<=4.03+e and .04-e<=z<=2.3+e
    ok('postava je po otevření skrytá',not g.evaluate('__t.clovek.videt') and not g.is_checked('.k[data-id=postava] .zap input'));ok('druhá sekce se jmenuje Vzhled',g.evaluate("[...document.querySelectorAll('.sn')].map(q=>q.textContent)")==['Objekty','Vzhled'])
    k0=KDE();print('začátek',[round(v,2) for v in k0]);ok('počáteční pohled je zevnitř a široký',uvnitr(k0) and FOV()==75)
    g.click('#zaber >> text=Normální');ok('normální záběr, kamera stojí',abs(FOV()-49.3)<1e-6 and KDE()==k0 and g.get_attribute('[data-zaber=normalni]','aria-pressed')=='true');g.click('#zaber >> text=Široký');ok('zpátky široký',FOV()==75)
    # tlačítka pohledů v obou záběrech
    for z in('normalni','siroky'):
        g.click(f'[data-zaber={z}]')
        for t in('celek','blizko','lavice','vycep','postava'):
            g.click(f'[data-p={t}]');q=KDE();ok(f'{z} {t} {[round(v,2) for v in q]}',uvnitr(q) and cilv(q))
    ok('Pohled k postavě ji ukáže',g.evaluate('__t.clovek.videt'));ok('postava do ničeho nenaráží',g.evaluate("__t.VZ.map(o=>[o.jmeno(),__t.prekazka([o])?.jmeno()]).filter(q=>q[1])")==[] and g.evaluate('[__t.clovek.x,__t.clovek.y]')==[238,200])
    for i in range(6):
        g.evaluate(f'__t.set({i});__t.zblizka()');ok(f'přiblížené světlo {i+1}',uvnitr(KDE()))
    for y in(20,60,120,240,330):
        g.evaluate(f'__t.prenes(__t.clovek,{{x:225,y:{y}}})');g.click('[data-p=postava]');q=KDE();c=g.evaluate('[__t.clovek.x,__t.clovek.y]');ok(f'pohled k postavě u {c}, vzdálenost {math.hypot(q[0]-c[0]/100,q[1]-c[1]/100):.2f} m',uvnitr(q) and math.hypot(q[0]-c[0]/100,q[1]-c[1]/100)>.9)
    g.click('.k[data-id=postava] .res');ok('reset postavu zase skryje a vrátí',g.evaluate('[__t.clovek.videt,__t.clovek.x,__t.clovek.y]')==[False,238,200])
    # otáčení dokola: kamera se přiblíží u zdi a zase vrátí
    g.click('[data-p=celek]');r=g.locator('#p').bounding_box();cx,cy=r['x']+r['width']*.5,r['y']+r['height']*.30;d=lambda q:math.dist(q[:3],q[3:]);D0=d(KDE())
    def tah(dx,dy,tl='left',n=8):g.mouse.move(cx,cy);g.mouse.down(button=tl);g.mouse.move(cx+dx,cy+dy,steps=n);g.mouse.up(button=tl)
    v=[]
    for i in range(12):tah(133.5,0);q=KDE();v.append(round(d(q),2));assert uvnitr(q),q
    print('vzdálenosti při otočení dokola',v);ok('u bočních zdí se přiblíží, cíl stojí',min(v)<1.5 and all(abs(a-c)<.01 for a,c in zip(KDE()[3:],k0[3:])));print('po otočce',round(D0,3),round(d(KDE()),3))
    g.click('[data-p=celek]');a=KDE();tah(200,0);m=KDE();tah(-200,0);e=KDE();ok(f'tam a zpátky: {d(a):.2f} -> {d(m):.2f} -> {d(e):.2f}',abs(d(a)-d(e))<.01 and d(m)<d(a)-.3 and math.dist(a[:3],e[:3])<.02)
    g.mouse.move(cx,cy)
    for i in range(25):g.mouse.wheel(0,300)
    g.wait_for_timeout(200);q=KDE();ok('oddálit jde nejdál ke zdi',uvnitr(q) and math.dist(q[:3],a[:3])<.02)
    for i in range(6):g.mouse.wheel(0,-200)
    g.wait_for_timeout(200);q=KDE();ok(f'přiblížit jde, kamera ujela {math.dist(q[:3],a[:3]):.2f} m',math.dist(q[:3],a[:3])>1.5 and uvnitr(q));w=lambda q:math.atan2(q[4]-q[1],q[3]-q[0]);tah(300,0);e=KDE();ok('po přiblížení se pohled otočí a kamera zůstane uvnitř',uvnitr(e) and abs(w(e)-w(q))>1)
    # náhodně: otáčení, kolečko, posun do strany, srovnání pohledu
    random.seed(7);g.click('[data-p=celek]');nej=[9,9,9,-9,-9,-9]
    for i in range(90):
        t=random.random()
        if t<.45:tah(random.randint(-350,350),random.randint(-250,250),n=3)
        elif t<.7:tah(random.randint(-500,500),random.randint(-200,200),'right',3)
        elif t<.95:g.mouse.move(cx,cy);g.mouse.wheel(0,random.choice((-900,-300,300,900,2500)))
        else:g.evaluate("document.querySelector('#reset').click()")
        q=KDE()
        if not(uvnitr(q) and cilv(q) and all(map(math.isfinite,q)) and d(q)>.34):ok(f'krok {i} {q} {d(q)}',False)
        nej=[min(nej[k],q[k]) for k in range(3)]+[max(nej[k+3],q[k]) for k in range(3)]
    print('kamera byla v rozsahu',[round(v,2) for v in nej]);ok('90 náhodných pohybů, kamera nikdy nevyjela',True)
    for k in g.query_selector_all('.res'):k.click()
    # srovnání pohledu nechá kameru stát
    for i in range(4):
        g.click('[data-p=celek]');tah(random.randint(-300,300),random.randint(-100,150));a=KDE();g.evaluate("document.querySelector('#reset').click()");q=KDE();f=[q[k+3]-q[k] for k in range(3)];ok(f'srovnáno {i+1}',math.dist(a[:3],q[:3])<1e-6 and abs(f[2])<1e-6 and min(abs(f[0]),abs(f[1]))<1e-6)
    g.click('[data-p=celek]');ok('Celá místnost vrátí začátek',math.dist(KDE(),k0)<1e-6)
    g.evaluate("document.querySelector('#cela').click()");g.wait_for_timeout(900);g.keyboard.press('Escape');g.wait_for_timeout(500)
    g.set_viewport_size({'width':390,'height':844});g.wait_for_timeout(500);ok('mobil bez vodorovného posunu',g.evaluate('document.documentElement.scrollWidth')<=390)
    g.evaluate('()=>{__t.R.render=window.__kresli;__t.celek()}');obrazek(g,'web/zk27.jpg')
    print(er);ok('bez chyb',er==[])
