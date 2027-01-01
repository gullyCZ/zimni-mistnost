# společné kolize (Rapier): žádné dva předměty do sebe nezajedou, nic neuhýbá ani nepřeskakuje
from playwright.sync_api import sync_playwright as P
import os
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else 0)
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=60000);g.wait_for_timeout(1500);g.evaluate('__t.vid(__t.clovek,true)');print('chyby',er)
    print('dilu',g.evaluate("(()=>{const o={};for(const t of __t.VZ)o[t.id+(t.data.id||'')]=t.k.length;return JSON.stringify(o)})()"))
    print('na zacatku naraz',g.evaluate("__t.VZ.map(o=>[o.jmeno(),__t.prekazka([o])?.jmeno()]).filter(q=>q[1])"))
    ST="[__t.stul.x,__t.stul.od,__t.stolek.x,__t.stolek.y,__t.sud.x,__t.sud.y,__t.clovek.x,__t.clovek.y,__t.lavice.od,...__t.lampy.map(l=>l.od),...__t.zidle.map(z=>z.y),...__t.zidle.map(z=>z.ven)]"
    def j(co,cil):
        a=g.evaluate(ST);r=g.evaluate(f'__t.jed({co},{cil})');z=g.evaluate(ST);print(co,cil,'->',r,'|',{i:(x,y) for i,(x,y) in enumerate(zip(a,z)) if x!=y})
    def zpet():
        for k in g.query_selector_all('.res'):k.click()
        g.evaluate('__t.vid(__t.clovek,true)')
    j('__t.stul','{x:0}');j('__t.stul','{x:204}');zpet()
    j('__t.stul','{od:0}');zpet();j('__t.stul','{od:160}');zpet()
    j('__t.lampy[0]','{od:385}');j('__t.lampy[1]','{od:15}');zpet();j('__t.lampy[3]','{od:385}');j('__t.lampy[5]','{top:165}');zpet()
    j('__t.stolek','{x:0}');j('__t.stolek','{y:0}');zpet();j('__t.lavice','{od:0}');zpet()
    j('__t.sud','{x:0,y:344}');j('__t.sud','{x:220,y:0}');j('__t.sud','{x:0,y:200}');zpet()
    j('__t.zidle[0]','{y:300}');j('__t.zidle[0]','{y:0}');j('__t.zidle[0]','{ven:0}');zpet();j('__t.zidle[1]','{ven:0}');j('__t.zidle[1]','{ven:60}');zpet()
    j('__t.clovek','{x:200,y:60}');j('__t.clovek','{x:240,y:390}');j('__t.clovek','{x:60,y:200}');zpet()
    print('postava mezi stolem a lavici');g.evaluate("for(const z of __t.zidle)z.videt=false;__t.vse()");j('__t.stul','{x:130}');j('__t.clovek','{x:98,y:250}');j('__t.stul','{x:0}');j('__t.lavice','{od:0}');zpet()
    g.evaluate("__t.clovek.videt=false;for(const z of __t.zidle)z.videt=false;__t.vse()");print('bez zidli a postavy');j('__t.stul','{x:204}');j('__t.stul','{od:0}');j('__t.stul','{x:204}');j('__t.stul','{od:162}');zpet()
    print('po resetu naraz',g.evaluate("__t.VZ.map(o=>[o.jmeno(),__t.prekazka([o])?.jmeno()]).filter(q=>q[1])"),er)
