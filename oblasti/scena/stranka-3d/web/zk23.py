# odpojení naražeče: při vytažení sudu zůstane viset pod stolkem, na stejné čáře se zase nasadí; hadice nejsou nikdy utržené
from playwright.sync_api import sync_playwright as P
import os
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else 0)
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=60000);g.wait_for_timeout(1500);g.evaluate('__t.vid(__t.clovek,false)')
    def ok(n,a):print('OK ' if a else 'CHYBA',n);assert a,n
    # kde je naražeč (cm, výška nad dlažbou), jestli hadice začínají přesně na něm a jak jsou dlouhé po místo za deskou
    S=lambda:g.evaluate('''()=>{const t=__t,n=t.NG.position,d=t.HG.children.map(m=>{const k=m.geometry.parameters.path.points,c=(q,a)=>Math.hypot(q.x-a[0],q.y-a[1],q.z-a[2])*100,L=m.geometry.parameters.path,N=600,b=L.getPoints(N);let s=0;const y=Math.max(...k.map(q=>q.y));for(let i=1;i<=N;i++){if(b[i].z>.04+.789)break;s+=b[i].distanceTo(b[i-1])*100}return[+c(k[0],[n.x,n.y,n.z]).toFixed(1),+s.toFixed(1)]});
      return{sud:[t.sud.x,t.sud.y],n:[n.x*100,n.y*100,n.z*100-4].map(v=>+v.toFixed(1)),videt:t.NG.visible,had:t.HG.visible,d,info:document.querySelector('#ninfo').textContent,utrzene:t.NG.children.some(o=>o.visible&&o.geometry.type==='TubeGeometry'&&o.userData.hadice)}}''')
    F=lambda n:(g.wait_for_timeout(500),g.locator('#p').screenshot(path=f'web/{n}.png'));J=lambda c,h:g.evaluate(f'__t.jed(__t.{c},{h})')
    na=lambda s:s['n']==[s['sud'][0]+20.5,s['sud'][1]+20.5,51.9]
    visi=lambda s:s['n']==[x+y for x,y in zip(g.evaluate('[__t.stolek.x,__t.stolek.y,0]'),[40,42,18])]
    g.evaluate('__t.K.position.set(1.05,1.0,-2.3)');g.evaluate('__t.oci(2.42,3.65,.5)')
    s=S();print(s);ok('na začátku nasazený, hadice vedou',na(s) and s['had']);F('w1')
    J('sud','{y:322}');s=S();print(s);ok('těsně za čárou ještě nasazený',na(s));L0=[q[1] for q in s['d']];F('w2')
    J('sud','{y:321}');s=S();print(s);ok('za čárou odpojený, visí pod stolkem',visi(s) and s['videt'] and s['had'] and 'visí' in s['info']);print('délka hadic na sudu',L0,'visí',[q[1] for q in s['d']]);F('w3')
    J('sud','{y:250}');J('sud','{x:150}');s=S();ok('sud jede sám',visi(s) and s['had']);print(s['sud']);F('w4')
    g.evaluate('__t.K.position.set(1.72,1.75,-3.62)');g.evaluate('__t.oci(2.42,3.95,.6)');F('w5')
    r=J('stolek','{x:180}');s=S();ok('odpojený jede se stolkem',visi(s));J('stolek','{x:200}')
    q=g.evaluate('__t.podMysi?1:0');J('sud','{x:220}');J('sud','{y:322}');s=S();ok('na stejné čáře se nasadí',na(s));J('sud','{y:344}');ok('zpátky na místě',S()['sud']==[220,344])
    # stolek najede na sud: nasadí se a sud jede dál s ním
    J('sud','{y:300}');J('stolek','{y:270}');s=S();print('stolek najel',s['sud'],g.evaluate('__t.stolek.y'));ok('nasazený a sud jede se stolkem',na(s))
    for k in g.query_selector_all('.res'):k.click()
    # skrývání
    J('sud','{y:250}');g.click('.k[data-id=stolek] .zap');s=S();ok('se skrytým stolkem odpojený naražeč není vidět',not s['videt'] and not s['had'] and not s['utrzene']);print(s['info']);g.click('.k[data-id=stolek] .zap')
    g.click('.k[data-id=sud] .zap');s=S();ok('skrytý sud: odpojený visí dál',s['videt'] and visi(s));g.click('.k[data-id=sud] .zap')
    g.click('.k[data-id=sud] .res');s=S();ok('reset sudu ho zase nasadí',na(s))
    g.click('.k[data-id=stolek] .zap');s=S();ok('sud na místě bez stolku: naražeč sedí, bez hadic',na(s) and s['videt'] and not s['had'] and not s['utrzene']);g.click('.k[data-id=stolek] .zap')
    J('stolek','{y:342}');s=S();ok('u zdi zbydou 2 cm na hadice',g.evaluate('__t.stolek.y')==340 and s['had']);g.click('.k[data-id=stolek] .res')
    # zezadu: stolek dál od zdi, sud do visícího naražeče narazí
    g.evaluate('for(const z of __t.zidle)z.videt=false;__t.stul.videt=false;__t.vse()');J('sud','{y:200}');J('stolek','{y:120}');print('sud za stolek',g.evaluate('[__t.sud.x=220,__t.sud.y=250,__t.vse()]')[:2]);r=J('sud','{y:100}');s=S();print('zezadu',r,s['sud']);ok('zezadu ho zastaví visící naražeč',r=='naražeč' and visi(s))
    for k in g.query_selector_all('.res'):k.click()
    # tažení myší tam a zpátky
    g.evaluate('__t.vid(__t.stul,false);__t.celek()');g.wait_for_timeout(300);B=lambda y:g.evaluate(f'__t.bod(2.405,{y},.04)');q=g.evaluate('__t.bod(2.405,3.45,.36)');a=B(3.645);g.mouse.move(*q);g.mouse.down()
    for y in(3.5,3.3,3.0,2.7):c=B(y);g.mouse.move(q[0]+c[0]-a[0],q[1]+c[1]-a[1]);g.wait_for_timeout(80)
    s=S();print('myší ven',s['sud']);ok('myší odpojený',visi(s));F('w6')
    for y in(3.0,3.4,3.645):c=B(y);g.mouse.move(q[0]+c[0]-a[0],q[1]+c[1]-a[1]);g.wait_for_timeout(80)
    g.mouse.up();s=S();print('myší zpět',s['sud']);ok('myší nasazený',na(s));print(er);ok('bez chyb v konzoli',not er)
