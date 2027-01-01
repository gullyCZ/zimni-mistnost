# barva trámů a reset celé skupiny
from playwright.sync_api import sync_playwright as P
import os,cv2,numpy as np,json
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else 0)
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=180000);g.wait_for_timeout(1500);F=lambda n:(g.mouse.move(5,5),g.wait_for_timeout(500),g.locator('#p').screenshot(path=f'web/{n}.png'));ST=lambda:json.loads(g.evaluate('__t.stav()'));s0=ST();F('w1');BEZ=lambda q:{k:v for k,v in q.items() if k!='postava'}          # posunutý nábytek smí postavu odstrčit
    g.click('[aria-controls=telo-strop]')
    for i,h in enumerate(('#ebd1a7','#bd7a42','#5c6f4c')):g.click(f'[data-e="{h}"]');F(f'w{i+2}')
    g.evaluate("(()=>{const e=document.querySelector('#rv');e.value='#335577';e.dispatchEvent(new Event('input'))})()");print('vlastni',ST()['strop'][5]);g.click('[data-e="#ebd1a7"]')
    g.evaluate("(()=>{__t.K.clearViewOffset();__t.K.position.set(1.4,1.5,-1.2)})()");g.evaluate('__t.oci(1.5,2.6,2.3)');F('w5');g.click('[data-e=lak]');F('w6');g.evaluate('__t.celek()');F('w7')
    print('lakovana je stejna jako na zacatku',int(np.abs(cv2.imread('web/w1.png').astype(int)-cv2.imread('web/w7.png')).max()))
    zmen={'svetla':"for(const l of t.lampy){l.top=190;l.od=l.od-20;l.banka=false;l.zarovka='eglo';l.videt=l.id!==2}",'postava':'t.clovek.v=200;t.clovek.x=200;t.clovek.y=60;t.clovek.videt=false','lavice':"t.lavice.od=10;t.lavice.barva='#123456'",'stul':"t.stul.x=52;t.stul.od=101;t.stul.barva='#123456'",'zidle':"t.zidle[1].videt=false;t.zidle[2].ven=40;t.jed(t.zidle[3],{y:276})",'stolek':"t.jed(t.stolek,{x:180});t.stolek.barva='#123456'",'vycep':"t.vycep.chx=5;t.vycep.chy=0;t.vycep.uhel=30;t.vycep.videt=false",'narazec':'t.naraz.hadice=false;t.naraz.videt=false','strop':"t.tramy[1].videt=false;t.tramyB.barva='#123456'"}
    for k,c in zmen.items():
        g.evaluate(f'(()=>{{const t=__t;{c};t.vse()}})()');a=ST();g.click(f'.k[data-id={k}] .res');z=ST();ok=z==s0 if k=='postava' else BEZ(z)==BEZ(s0);print(k,'zmeneno',a[k]!=s0[k],'vse zpet',ok)
        if not ok:print({q:(s0[q],z[q]) for q in z if z[q]!=s0[q]});
    g.evaluate("__t.jed(__t.sud,{x:200,y:200})");a=ST()['sud'];g.click('.k[data-id=sud] .res');print('sud',a,BEZ(ST())==BEZ(s0))
    g.click('[data-s=drevo]');g.click('.k[data-id=strop] .res');print('strop',BEZ(ST())==BEZ(s0));g.click('.k[data-id=stul] .zap');g.click('.k[data-id=stul] .res');print('skryta skupina a reset',BEZ(ST())==BEZ(s0))
    g.locator('#panel').screenshot(path='web/w8.png')
    g.set_viewport_size({'width':390,'height':844});g.wait_for_timeout(300);print(g.evaluate('document.documentElement.scrollWidth'),er)
