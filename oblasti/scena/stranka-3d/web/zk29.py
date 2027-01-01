# kamera: kolečko dojede k tomu, na co se díváš, a kamera nevjede do ničeho, co je v místnosti vidět. Běží bez vykreslování, na konci udělá jeden kontrolní obrázek ve 4K
from playwright.sync_api import sync_playwright as P
import os,random,math,time
from obrazek import obrazek
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900},reduced_motion='reduce');er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=120000);g.wait_for_timeout(1000)
    g.evaluate('()=>{window.__kresli=__t.R.render;__t.R.render=(s,k)=>{s.updateMatrixWorld();k.updateMatrixWorld()}}')
    chyby=[]
    def ok(n,a):
        print('OK ' if a else 'CHYBA',n,flush=True)
        if not a:chyby.append(n)
    E=g.evaluate;KDE=lambda:E('__t.kde()');VOL=lambda q:E('q=>__t.volno(...q)',[q[0],q[1],q[2]-.04])*100
    E('scrollTo(0,0)');r=g.locator('#p').bounding_box();cx,cy=r['x']+r['width']*.5,r['y']+r['height']*.5
    vm=lambda q:.148<=q[1]<=3.882 and .148<=q[0]<=2.80+.04*q[1]/4.03-.148
    def kol(n,d=-100):
        for i in range(n):g.mouse.wheel(0,d)
        g.wait_for_timeout(60)
    # dojezd: z místa p se dívá na c a kolečkem jede až na doraz
    for n,p0,c in(('kamna',[1.4,2.6,1.4],[2.1,.52,.8]),('pilíř',[1.6,2.6,1.5],[2.62,.35,1.4]),('stolek s pípou',None,None),('zadní zeď',[1.0,2.4,1.9],[1.0,.0,1.9])):
        if p0:E('q=>__t.postav(...q)',[p0,c])
        else:
            s=E('()=>{const b=new __t.THREE.Box3().setFromObject(__t.VG),v=b.getCenter(new __t.THREE.Vector3());return[v.x,-v.z,v.y]}');print('   výčep',[round(v,2) for v in s]);E('q=>__t.postav(...q)',[[1.4,2.0,1.6],s])
        g.mouse.move(cx,cy);z=KDE();t=time.time();k=0
        while k<80:
            a=KDE();kol(1);k+=1;q=KDE()
            if math.dist(a[:3],q[:3])<.002:break
        kol(5);q=KDE();v=min(VOL(q),30);zd=min(q[0],q[1],2.8-q[0])*100
        ok(f'{n}: kolečko dojelo za {k} kliknutí, ujelo {math.dist(z[:3],q[:3])*100:.0f} cm, k nejbližší věci {v:.0f} cm, ke zdi {zd:.0f} cm',(9.7<v<14 or n=='zadní zeď' and zd<17) and vm(q))
        kol(6,100);w=KDE();ok(f'{n}: kolečkem zpátky couvne o {math.dist(w[:3],q[:3])*100:.0f} cm',math.dist(w[:3],q[:3])>.1 and VOL(w)>9.7)
    # po otočení jede jinam, ne k původnímu středu
    E('__t.celek()');y=r['y']+20
    for i in range(4):g.mouse.move(cx,y);g.mouse.down();g.mouse.move(cx+r['height']/8,y,steps=4);g.mouse.up()
    g.mouse.move(cx,cy);a=KDE();kol(80);q=KDE();ok(f'po otočení o půl otáčky ujede {math.dist(a[:3],q[:3])*100:.0f} cm, k nejbližší věci {min(VOL(q),30):.0f} cm',math.dist(a[:3],q[:3])>.8 and VOL(q)>9.7 and vm(q))
    # skrytý předmět nepřekáží, ukázaný kameru odsune
    E("__t.vid(__t.kamna,false)");E('__t.postav([2.1,1.2,.8],[2.1,.2,.8])');g.mouse.move(cx,cy);kol(60);q=KDE();ok(f'skrytými kamny projede: {q[1]*100:.0f} cm od zadní zdi',q[1]<.56)
    E("__t.vid(__t.kamna,true)");q=KDE();ok(f'ukázaná kamna kameru odsunou, volno {min(VOL(q),30):.0f} cm',VOL(q)>9.7 and vm(q))
    # náhodné tahy odevšad
    random.seed(7);poh=0;nej=99;cas=0;vid=['__t.celek()','__t.kLavici()','__t.postav([1.3,1.9,1.3],[2.1,.3,.8])','__t.postav([1.4,2.0,1.6],[%f,%f,%f])'%tuple(s),'__t.zblizka()','__t.postav([1.4,3.0,.5],[1.0,2.5,.4])']
    E('__t.vid(__t.clovek,true)')
    for k,s0 in enumerate(vid):
        E(s0)
        for i in range(50):
            a=KDE();t=random.random();dx,dy=random.randint(-350,350),random.randint(-200,200);g.mouse.move(cx,r['y']+40);T=time.time()
            if t<.7:
                m='left' if t<.4 else 'right';g.keyboard.down('Shift') if m=='left' else 0;g.keyboard.up('Shift');g.mouse.move(cx,cy);g.mouse.down(button=m);g.mouse.move(cx+dx,cy+dy,steps=3);g.mouse.up(button=m)
            else:kol(random.randint(1,12),random.choice((-100,-100,100)))
            cas=max(cas,time.time()-T);q=KDE();poh+=q!=a;v=VOL(q);nej=min(nej,v)
            if v<9.5 or not vm(q) or not all(map(math.isfinite,q)):ok(f'kamera {k}.{i} {[round(x,2) for x in q]} volno {v:.1f}',False);E(s0)
        for n in('svetla','stul','zidle','stolek','sud','lavice','mrizka','postava'):E(f"document.querySelector('.k[data-id={n}] .res')?.click()")
    ok(f'300 tahů a kolečko: kamera se pohnula {poh}krát, nejblíž byla {nej:.1f} cm od předmětu, nejdelší krok {cas:.2f} s',poh>150 and nej>9.5)
    # odezva
    E('q=>__t.postav(...q)',[[1.4,2.0,1.6],s]);u=KDE();m=E('()=>{const c=document.querySelector("#p");let n=0;for(let i=0;i<30;i++){const t=performance.now();c.dispatchEvent(new WheelEvent("wheel",{deltaY:i%2?100:-100,bubbles:true,cancelable:true,clientX:500,clientY:300}));__t.R.render(__t.S,__t.K);n=Math.max(n,performance.now()-t)}return n}');ok(f'jedno kliknutí kolečka se spočítá nejdéle za {m:.0f} ms',m<60)
    E("()=>{document.querySelectorAll('.res').forEach(q=>q.click());const o=__t.KMG.userData.ohen;let c=performance.now()/1000+1;for(let i=0;i<60;i++){c+=1/20;o.cas(c,__t.R)}}")
    E('q=>__t.postav(...q)',[[1.4,2.0,1.6],s]);g.mouse.move(cx,cy);kol(80);E('()=>{__t.R.render=window.__kresli}')
    obrazek(g,'web/zk29.jpg');ok('bez chyb '+str(er),er==[]);print('NEPROSLO',len(chyby))
