# kurzory podle směru a tažení všech předmětů myší
from playwright.sync_api import sync_playwright as P
import os,urllib.parse,re
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else 0)
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=60000);g.wait_for_timeout(1500);g.evaluate('__t.vid(__t.clovek,true)')
    B=lambda x,y,z:tuple(g.evaluate(f'__t.bod({x},{y},{z}+.04)'));C=lambda:urllib.parse.unquote(g.evaluate("document.querySelector('#p').style.cursor"));K=lambda:g.evaluate('__t.K.position.toArray()');R=lambda:g.evaluate("document.querySelector('#p').style.cursor");skryj=[]
    def druh():
        c=C()
        if not c:return 'ruka'
        r=re.findall(r'rotate\((-?\d+)',c);return 'otočná' if not r else 'šipky '+'+'.join(dict.fromkeys(r))
    ST='''(()=>{const t=__t;return{postava:[t.clovek.x,t.clovek.y],stul:[t.stul.x,t.stul.od],lavice:[t.lavice.od],zidle1:[t.zidle[0].y,t.zidle[0].ven],stolek:[t.stolek.x,t.stolek.y],vycep:[t.vycep.uhel],sud:[t.sud.x,t.sud.y],svetla:t.lampy.map(l=>[l.od,l.top])}})()'''
    obr=[]
    def zk(n,q,dx,dy):
        g.mouse.move(*q);g.wait_for_timeout(350);d=druh();obr.append((n,R()));a=g.evaluate(ST);k=K();g.mouse.down();g.mouse.move(q[0]+dx,q[1]+dy,steps=8);g.wait_for_timeout(100);g.mouse.up();g.wait_for_timeout(150);z=g.evaluate(ST);print(f'{n}: kurzor {d} | tah {dx},{dy} ->',{i:(a[i],z[i]) for i in a if a[i]!=z[i]},'pohled',k!=K())
        for r in('postava','svetla','lavice','stul','zidle','stolek','vycep','sud'):g.click(f'.k[data-id={r}] .res')
        g.evaluate('__t.celek()')
        g.evaluate(f"__t.vid(__t.clovek,{'false' if skryj else 'true'})")
        g.wait_for_timeout(250)
    zk('zeď',B(1.9,4.0,1.6),40,0);zk('postava',B(2.38,2.0,1.3),60,0);skryj.append(1);g.evaluate('__t.vid(__t.clovek,false)')
    zk('stůl doprava',B(.9,1.3,.76),80,0);zk('stůl k sobě',B(.9,1.3,.76),0,40);zk('lavice',B(.04,1.5,.8),60,60);zk('židle',B(1.5,1.4,.9),60,80);zk('stolek',B(2.1,3.36,.9),-60,0);zk('výčep',B(2.40,3.53,1.16),40,0);zk('sud',B(2.405,3.45,.3),-20,25)
    zk('světlo 2 podél',B(.16,2.26,2.03),40,20);zk('světlo 5 dolů',B(2.66,2.27,2.03),0,40);zk('světlo 5 podél i dolů',B(2.66,2.27,2.03),-40,30);zk('trám',B(1.5,1.8,2.2),30,0)
    g.evaluate('__t.K.clearViewOffset();__t.K.position.set(1.4,3.2,-1.9)');g.evaluate('__t.oci(1.4,2.0,.5)');g.wait_for_timeout(300)
    for n,q in(('stůl shora',B(.9,1.5,.76)),('lavice shora',B(.3,1.5,.44)),('stolek shora',B(2.1,3.4,.96))):
        g.mouse.move(*q);g.wait_for_timeout(350);print(n,druh());obr.append((n,R()))
    print(er);t=g.evaluate("()=>{const r=document.querySelector('#p').getBoundingClientRect(),a=performance.now();for(let i=0;i<100;i++)__t.podMysi({clientX:r.left+r.width*(.1+.8*Math.random()),clientY:r.top+r.height*Math.random()});return (performance.now()-a)/100}");print('ms na zjisteni predmetu',round(t,2))
    h=''.join(f'<div style="display:inline-block;margin:8px;text-align:center;font:13px sans-serif;width:120px"><img width=72 src=\'{c[5:c.index(chr(34)+")")]}\'><br>{n}</div>' for n,c in obr if c)
    w=b.new_page(viewport={'width':1120,'height':330});w.set_content('<body style="background:#c9b48f">'+h);w.wait_for_timeout(300);w.screenshot(path='web/w1.png')
