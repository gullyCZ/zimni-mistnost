# kamna, pilíř s trubkou a zadní zeď: panel, oheň, dvířka a popelník, překážky, kamera. Běží bez vykreslování, na konci udělá jeden kontrolní obrázek ve 4K
from playwright.sync_api import sync_playwright as P
import os,random,math
from obrazek import obrazek
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type in('error','warning') and 'GPU stall' not in m.text else 0)
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=120000);g.wait_for_timeout(1500)
    # místo kreslení se jen srovnají polohy a počítá se, kolikrát by se místnost překreslila
    g.evaluate('()=>{window.__n=0;window.__kresli=__t.R.render;__t.R.render=(s,k)=>{if(s===__t.S)__n++;s.updateMatrixWorld();k.updateMatrixWorld()}}')
    def ok(n,a):print('OK ' if a else 'CHYBA',n);assert a,n
    E=g.evaluate;N=lambda:E('__n');C=lambda m=300:g.wait_for_timeout(m);VID=lambda n:E(f"(()=>{{let v=null;__t.KMG.traverse(o=>{{if(o.name==='{n}'&&!o.isMesh)v=o.visible}});return v}})()")
    def bezi():C(300);a=N();C(400);return N()-a
    ok('na začátku nic do ničeho nenaráží',E("__t.VZ.map(o=>[o.jmeno(),__t.prekazka([o])?.jmeno()]).filter(q=>q[1])")==[])
    ok('kamna, pilíř i oheň jsou po otevření zapnuté',E('[__t.kamna.videt,__t.pilir.videt,__t.kamna.ohen,__t.kamna.polinka]')==[True]*4)
    ok('kamna mimo záběr: stránka se zbytečně nepřekresluje',bezi()==0)
    E('__t.postav([1.3,1.9,1.3],[2.1,.3,.8])');n=bezi();ok(f'kamna v záběru: oheň běží, {n} překreslení za 0,4 s',n>3)
    otevri=lambda id:(g.click(f'.k[data-id={id}] .hl') if E(f"document.querySelector('.k[data-id={id}] .telo').hidden") else 0)
    otevri('kamna');g.click('[data-oh="0"]');ok('zhasnutý oheň stojí a není vidět',bezi()==0 and VID('ohen') is False);g.click('[data-oh="1"]');ok('zapálený zase běží',bezi()>3 and VID('ohen'));g.click('[data-oh="0"]')
    g.click('[data-po="0"]');ok('polínka jdou skrýt',VID('drevo') is False);g.click('[data-po="1"]');ok('a vrátit',VID('drevo'))
    g.fill('#dvn','90');g.press('#dvn','Enter');ok('dvířka na 90 stupňů',E('__t.dvirka.uhel')==90 and g.input_value('#dvr')=='90');g.fill('#popn','20');g.press('#popn','Enter');ok('popelník vysunutý 20 cm',E('__t.popelnik.ven')==20 and g.input_value('#popr')=='20')
    g.fill('#dvn','500');g.press('#dvn','Enter');ok('dvířka nejdou dál než na 110',E('__t.dvirka.uhel')==110)
    g.dblclick('#dvr');ok('dvojklik dvířka zavře',E('__t.dvirka.uhel')==0)
    g.click('.k[data-id=kamna] .zap');ok('zaškrtávátko kamna skryje',not E('__t.kamna.videt') and not E('__t.KMG.visible'));g.click('.k[data-id=kamna] .zap');ok('a vrátí',E('__t.kamna.videt') and E('__t.KMG.visible'))
    g.click('[data-po="0"]');g.click('.k[data-id=kamna] .res');ok('reset skupiny vrátí všechno',E('[__t.dvirka.uhel,__t.popelnik.ven,__t.kamna.ohen,__t.kamna.polinka]')==[0,0,True,True])
    otevri('pilir')
    for t in('#1d1d1e','plech','#5a5b5d'):g.click(f'[data-tb="{t}"]');ok(f'trubka {t}',E('__t.pilir.trubka')==t and g.get_attribute(f'[data-tb="{t}"]','aria-pressed')=='true')
    E("(()=>{const e=document.querySelector('#trv');e.value='#336699';e.dispatchEvent(new Event('input',{bubbles:true}))})()");ok('trubka vlastní barva',E('__t.pilir.trubka')=='#336699');g.click('.k[data-id=pilir] .res');ok('reset pilíře vrátí antracit',E('__t.pilir.trubka')=='#5a5b5d')
    g.click('.k[data-id=pilir] .zap');ok('pilíř jde skrýt',not E('__t.PIG.visible'));g.click('.k[data-id=pilir] .zap');ok('a vrátit',E('__t.PIG.visible'))
    g.fill('#hledej','komin');ok('hledání najde pilíř',E("[...document.querySelectorAll('#panel .k')].filter(k=>!k.hidden).map(k=>k.dataset.id)")==['pilir']);g.fill('#hledej','')
    E('__t.kamna.ohen=false;__t.vse()')
    # klik v místnosti skočí na skupinu
    for n,q in(('kamna',(2.0,.52,.85)),('pilir',(2.62,.5,1.3))):
        E('scrollTo(0,0)');C(900);x,y=E('q=>__t.bod(...q)',list(q));g.mouse.click(x,y);C(200);ok(f'klik na {n}',E(f"document.querySelector('.k[data-id={n}]').classList.contains('sviti')"))
    # překážky
    J=lambda d,h:E(f'__t.jed(__t.{d},{h})');E('__t.vid(__t.clovek,true)')
    J('clovek','{x:210,y:150}');q=J('clovek','{y:20}');ok(f'postava se zastaví: {q}, {E("__t.clovek.y")} cm od zadní zdi',q in('kamna','popelník','dvířka kamen') and E('__t.clovek.y')>55)
    q=J('dvirka','{uhel:110}');ok(f'dvířka se zastaví: {q}, {E("__t.dvirka.uhel")} stupňů',q=='postava' and E('__t.dvirka.uhel')<110);J('dvirka','{uhel:0}')
    q=J('popelnik','{ven:25}');ok(f'popelník se zastaví: {q}, {E("__t.popelnik.ven")} cm',q=='postava' and E('__t.popelnik.ven')<25);J('popelnik','{ven:0}')
    E('__t.vid(__t.lampy[3],false)');J('clovek','{y:150}');J('clovek','{x:262}');q=J('clovek','{y:10}');ok(f'postava se zastaví: {q}, {E("__t.clovek.y")} cm',q=='pilíř s trubkou' and E('__t.clovek.y')>50);E('__t.vid(__t.clovek,false);__t.vid(__t.lampy[3],true)')
    q=J('lampy[3]','{od:15}');ok(f'světlo 4 se zastaví: {q}, {E("__t.lampy[3].od")} cm',q=='pilíř s trubkou' and E('__t.lampy[3].od')>50);J('lampy[3]','{od:109}')
    E('for(const q of [...__t.zidle,__t.stolek])__t.vid(q,false)');J('stul','{x:140}');q=J('stul','{od:0}');ok(f'stůl se zastaví: {q}, {E("[__t.stul.x,__t.stul.od]")}',q in('kamna','popelník','dvířka kamen'));E("for(const n of['stul','zidle','stolek'])document.querySelector(`.k[data-id=${n}] .res`).click()")
    ok('na konci překážek nic do ničeho nenaráží',E("__t.VZ.map(o=>[o.jmeno(),__t.prekazka([o])?.jmeno()]).filter(q=>q[1])")==[])
    # kamera nevjede do pilíře, trubky ani kamen a zůstane v místnosti
    random.seed(5);KDE=lambda:E('__t.kde()')
    def venku(q,e=.002):
        x,y,z=q[:3];return not(x>2.43 and y<.50) and not(1.86<x<2.34 and y<.56 and z<1.01) and .15-e<=y<=3.88+e and .15-e<=x<=2.80+.04*y/4.03-.15+e and all(map(math.isfinite,q))
    for z in('normalni','siroky'):
        g.click(f'[data-zaber={z}]')
        for t in('celek','blizko','lavice','vycep','postava'):g.click(f'[data-p={t}]');ok(f'{z} {t}',venku(KDE()))
    E('__t.vid(__t.clovek,false);scrollTo(0,0)');C(300);r=g.locator('#p').bounding_box();cx,cy=r['x']+r['width']*.5,r['y']+r['height']*.12;pohyb=0
    for k,s in enumerate(['__t.celek()','__t.postav([1.3,1.9,1.3],[2.1,.3,.8])','__t.kLavici()','__t.postav([2.5,1.2,1.5],[2.5,.4,1.5])']):
        E(s)
        for i in range(60):
            a=KDE();t=random.random();dx,dy=random.randint(-350,350),random.randint(-200,200)
            if t<.8:
                m='left' if t<.45 else 'right';g.mouse.move(cx,cy);g.mouse.down(button=m);g.mouse.move(cx+dx,cy+dy,steps=3);g.mouse.up(button=m)
            else:g.mouse.move(cx,cy);g.mouse.wheel(0,random.choice((-600,300,900,2500)));C(20)
            q=KDE();pohyb+=q!=a
            if not venku(q):ok(f'kamera {k}.{i} {q}',False)
        for n in('svetla','stul','zidle','stolek','sud','lavice','mrizka'):E(f"document.querySelector('.k[data-id={n}] .res').click()")
    ok(f'240 tahů myší, kamera se pohnula {pohyb}krát a nikdy nebyla v pilíři, v kamnech ani mimo místnost',pohyb>120)
    g.set_viewport_size({'width':390,'height':844});C();ok('mobil bez vodorovného posunu',E('document.documentElement.scrollWidth')<=390)
    # jeden kontrolní obrázek: kamna, pilíř a zadní zeď
    E("()=>{const t=__t,o=t.KMG.userData.ohen;document.querySelectorAll('.res').forEach(q=>q.click());t.R.render=(s,k)=>{};t.zmenZaber('siroky');t.postav([1.8,1.45,1.0],[2.13,.3,.8]);t.R.render=window.__kresli;let c=performance.now()/1000+1;for(let i=0;i<60;i++){c+=1/20;o.cas(c,t.R)}}")
    obrazek(g,'web/zk28.jpg');print(er);ok('bez chyb',er==[])
