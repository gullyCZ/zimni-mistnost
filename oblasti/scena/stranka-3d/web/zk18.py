# natáčení výčepu a hadice zapnuté po otevření
from playwright.sync_api import sync_playwright as P
import os
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else 0)
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=180000);g.wait_for_timeout(1500);F=lambda n:(g.mouse.move(5,5),g.wait_for_timeout(500),g.locator('#p').screenshot(path=f'web/{n}.png'))
    print('hadice po otevreni',g.evaluate('[__t.naraz.hadice,__t.HG.visible]'));g.evaluate('__t.clovek.videt=false;__t.vse()');g.click('[data-p=vycep]');g.click('[aria-controls=telo-vycep]')
    M='''()=>{const t=__t,T=t.THREE,b=new T.Box3();t.VG.updateMatrixWorld(true);for(const o of t.VG.children)if(!o.userData.stin)b.expandByObject(o,true);const h=new T.Box3();for(const o of t.HG.children)h.expandByObject(o,true);return{u:t.vycep.uhel,xy:[t.vycep.x,t.vycep.y],naDesce:[b.min.x*100-t.stolek.x,t.stolek.x+80-b.max.x*100,-b.max.z*100-t.stolek.y,t.stolek.y+60+b.min.z*100].map(v=>+v.toFixed(1)),hadY:+(-h.min.z*100).toFixed(1)}}'''
    for i,u in enumerate((-50,0,50,-25)):g.locator('#pur').fill(str(u));print(g.evaluate(M));F(f'w{i+1}')
    g.locator('#pun').fill('200');g.press('#pun','Enter');print('mez',g.input_value('#pun'));g.fill('#pxn','0');g.press('#pxn','Enter');print('u kraje',g.evaluate(M));g.locator('#pur').fill('0');print('zpet rovne',g.evaluate(M))
    g.locator('#pur').fill('35');g.click('.k[data-id=vycep] .res');print('reset',g.evaluate(M));g.locator('#pur').fill('35');q=g.evaluate('__t.bod(2.40,3.53,1.16)');g.mouse.dblclick(*q);g.wait_for_timeout(300);print('dvojklik na vycep v mistnosti nic nemeni',g.evaluate('__t.vycep.uhel'));g.locator('#pur').dblclick();print('dvojklik v panelu',g.evaluate('__t.vycep.uhel'))
    g.locator('#pur').fill('45');g.evaluate('__t.K.clearViewOffset();__t.K.position.set(1.9,1.9,-3.95)');g.evaluate('__t.oci(2.42,3.8,1.0)');F('w5');g.locator('#pur').fill('-45');F('w6')
    g.set_viewport_size({'width':390,'height':844});g.wait_for_timeout(300);print(g.evaluate('document.documentElement.scrollWidth'),er)
