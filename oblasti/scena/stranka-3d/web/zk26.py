# sekce panelu a společná barva dřeva: předvolby, vlastní barva, kapátko (odkud smí a odkud ne), reset, žádné tažení s kapátkem, mobil. Běží bez vykreslování, na konci udělá jeden kontrolní obrázek
from playwright.sync_api import sync_playwright as P
import os,json
from obrazek import obrazek
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900},reduced_motion='reduce');er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else 0)
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=60000);g.wait_for_timeout(1500);g.evaluate('()=>{window.__kresli=__t.R.render;__t.R.render=(s,k)=>{s.updateMatrixWorld();k.updateMatrixWorld()}}')      # místo kreslení se jen srovnají polohy
    def ok(n,a):print('OK ' if a else 'CHYBA',n);assert a,n
    B=lambda:g.evaluate('__t.DREVO.map(q=>q.barva)');I=lambda:g.inner_text('#binfo');T=lambda:g.evaluate('__t.tramyB.barva');SUR='#ebd1a7'
    SEK=lambda:g.evaluate("[...document.querySelectorAll('.sek')].filter(q=>!q.hidden).map(q=>[q.querySelector('.sn').textContent,[...q.querySelectorAll('.k')].filter(k=>!k.hidden).map(k=>k.querySelector('.hl')?.textContent||k.id)])")
    OBJ=['Postava','Světla','Lavice','Stůl','Židle','Stolek pod výčep','Výčep','Sud 50 litrů','Naražeč','Mřížka','Kamna','Pilíř','Strop'];ok('panel má sekce Objekty, Vzhled a Konfigurace',SEK()==[['Objekty',OBJ],['Vzhled',['Barva dřeva']],['Konfigurace',['konf']]])
    g.fill('#hledej','sud');ok('hledání schová prázdnou sekci Vzhled',SEK()==[['Objekty',['Sud 50 litrů']]]);g.fill('#hledej','kapatko');ok('hledání schová prázdnou sekci Objekty',SEK()==[['Vzhled',['Barva dřeva']]]);g.fill('#hledej','xyz');ok('nic nenalezeno, žádná sekce',SEK()==[] and g.is_visible('#nic'));g.fill('#hledej','');ok('po smazání zase všechny',len(SEK())==3)
    g.click('.k[data-id=barva] .hl')if g.is_visible('#vbarva') else 0
    s0=g.evaluate('__t.stav()');ok('po otevření surové dřevo a lakované trámy',B()==[SUR]*6 and T()=='lak')
    g.fill('#hledej','barva dreva');g.wait_for_timeout(300);ok('hledání skupinu najde a rozbalí',g.is_visible('#vbarva'));ok('skupina nemá zaškrtávátko, šipku ano',g.locator('.k[data-id=barva] .zap').count()==0 and g.locator('.k[data-id=barva] .res').count()==1)
    ok('předvolby',[x.strip() for x in g.locator('#vbarva button').all_inner_texts()]==['Bez barvy','Medová','Ořech','Jako trámy','Tmavě zelená'])
    for n,h in(('Medová','#bd7a42'),('Ořech','#8a5a37'),('Jako trámy','#6d4529'),('Tmavě zelená','#5c6f4c')):
        g.click(f'#vbarva >> text={n}');ok(f'{n} obarví nábytek i strop, trámy ne',B()==[h]*6 and T()=='lak' and g.get_attribute(f'#vbarva [data-vsem="{h}"]','aria-pressed')=='true')
    ok('panel stolu ukazuje stejnou barvu',g.get_attribute('#sbarva [data-g="#5c6f4c"]','aria-pressed')=='true')
    g.evaluate("(()=>{const e=document.querySelector('#vv');e.value='#336699';e.dispatchEvent(new Event('input',{bubbles:true}))})()");ok('vlastní barva',B()==['#336699']*6 and 'stejnou vlastní' in I())
    g.evaluate("document.querySelector('#sbarva [data-g=\"#bd7a42\"]').click()");ok('stůl zvlášť',B()==['#336699','#bd7a42','#336699','#336699','#336699','#336699'] and 'nemají všude' in I() and g.locator('#vbarva [aria-pressed=true]').count()==0)
    g.click('.k[data-id=barva] .res');ok('šipka vrátí surové dřevo a nic jiného nezmění',B()==[SUR]*6 and g.evaluate('__t.stav()')==s0)
    # kapátko: vybrané body v místnosti, nejdřív ověřit, co pod nimi opravdu je
    g.evaluate('__t.vid(__t.clovek,false)');kap=lambda:g.click('#kapatko button');zap=lambda:g.get_attribute('#kapatko button','aria-pressed')=='true'
    # body v místnosti (m), kde má předmět být; kapátko musí říct, že je to opravdu on
    MISTA={'lavice':(.05,2.6,.8),'stul':(.75,1.9,.81),'zidle':(1.50,1.28,.92),'stolek':(2.1,3.36,.95),'tramy':(1.5,1.6,2.22),'desky':(1.05,2.2,2.34),'lampa':(2.66,2.27,2.125),'banka':(2.66,2.27,1.98),'zarovka':(2.66,2.27,1.95),'vycep':(2.40,3.60,1.2),'sud':(2.30,3.45,.3),'mrizka':(2.55,4.02,1.89),'postava':(2.38,2.0,1.3),'zed':(1.6,4.03,1.5),'podlaha':(2.0,2.0,.04),'narazec':(2.405,3.645,.62),'hadice':(2.4,3.8,.75),'kamna':(2.0,.52,.85),'pilir':(2.62,.5,1.3)}
    CO=lambda q:g.evaluate('q=>__t.podKapatkem({clientX:q[0],clientY:q[1]})',q)
    def najdi(co,_=0):
        x,y=g.evaluate('q=>__t.bod(...q)',list(MISTA[co]));v=[]
        for d in range(0,31,3):
            for a,c in {(d,0),(-d,0),(0,d),(0,-d),(d,d),(-d,-d),(d,-d),(-d,d)}:
                t=CO([x+a,y+c]);v.append(t)
                if t==co and all(CO([x+a+i,y+c+k])==co for i,k in((1,0),(0,1))):return[x+a,y+c]
        raise AssertionError((co,set(map(str,v))))
    barvy={'lavice':'#8a5a37','stul':'#5c6f4c','zidle':'#123456','stolek':'#abcdef'}
    def rozdel():g.evaluate("b=>{['lavice','stul','zidle','stolek'].forEach((k,i)=>__t.DREVO[i].barva=b[k]);__t.vse()}",barvy)
    g.fill('#hledej','barva dreva')
    for co,h in barvy.items():
        rozdel();q=najdi(co);kap();ok(f'{co}: kapátko zapnuté',zap());a=g.evaluate('__t.stav()');g.mouse.click(*q);ok(f'{co}: převzatá barva {B()[0]} | {I()}',B()==[h]*6 and not zap())
    rozdel();q=najdi('tramy');kap();g.mouse.click(*q);ok(f'lakované trámy: {B()[0]} | {I()}',B()==['#6d4529']*6 and T()=='lak')
    g.evaluate("__t.tramyB.barva='#445566';__t.vse()");kap();g.mouse.click(*q);ok('obarvené trámy',B()==['#445566']*6);g.evaluate("__t.tramyB.barva='lak';__t.vse()")
    g.click('.k[data-id=barva] .res');q=najdi('desky');kap();g.mouse.click(*q);ok(f'palubky: {B()[0]}',B()==[SUR]*6)
    g.evaluate("document.querySelector('[data-s=drevo]').click()");kap();g.mouse.click(*q);sd=B();ok(f'staré dřevo: {sd[0]} | {I()}',len(set(sd))==1 and sd[0]!=SUR);g.evaluate("document.querySelector('[data-s=palubky]').click()")
    # strop: obarví se oba druhy, bez barvy je přesně podle textury
    U=lambda:g.evaluate("()=>{const m=__t.strop().material;return[m.userData.u.sm.value,'#'+m.userData.u.sb.value.getHexString()]}")
    for s in('drevo','palubky'):
        g.evaluate(f"document.querySelector('[data-s={s}]').click()");g.evaluate("document.querySelector('[data-vsem=\"#8a5a37\"]').click()");u=U();ok(f'strop {s} obarvený: {u}',u[0]>0 and u[1]=='#8a5a37')
        g.evaluate("document.querySelector('[data-vsem=\"#ebd1a7\"]').click()");ok(f'strop {s} bez barvy je původní',U()[0]==0)
    g.evaluate("document.querySelector('[data-vsem=\"#5c6f4c\"]').click()");g.fill('#hledej','barva dreva');q=najdi('desky');g.evaluate("for(const i of[0,1,2,3])__t.DREVO[i].barva='#123456';__t.vse()");kap();g.mouse.click(*q);ok(f'kapátko z obarveného stropu: {B()[0]}',B()==['#5c6f4c']*6)
    L=lambda:g.evaluate("document.querySelector('#dbn').textContent");db=lambda h:g.evaluate(f"document.querySelector('[data-db=\"{h}\"]').click()");druh=lambda s:g.evaluate(f"document.querySelector('[data-s={s}]').click()")
    db('#bd7a42');ok('barva palubek zvlášť: staré dřevo, nábytek ani trámy ne',B()==['#5c6f4c']*4+['#bd7a42','#5c6f4c'] and T()=='lak' and U()[1]=='#bd7a42' and L()=='Barva palubek' and 'nemají všude' in I())
    druh('drevo');ok('staré dřevo má svou barvu',U()[1]=='#5c6f4c' and L()=='Barva starého dřeva' and g.get_attribute('[data-db="#5c6f4c"]','aria-pressed')=='true')
    g.evaluate("(()=>{const e=document.querySelector('#bv');e.value='#336699';e.dispatchEvent(new Event('input',{bubbles:true}))})()");ok('staré dřevo vlastní barva',B()==['#5c6f4c']*4+['#bd7a42','#336699'] and U()[1]=='#336699')
    druh('palubky');ok('palubky si svou barvu pamatují',U()[1]=='#bd7a42');g.evaluate("document.querySelector('[data-vsem=\"#8a5a37\"]').click()");ok('společná barva přebarví nábytek i oba druhy desek',B()==['#8a5a37']*6);g.evaluate("document.querySelector('[data-vsem=\"#5c6f4c\"]').click()")
    g.evaluate("document.querySelector('.k[data-id=strop] .res').click()");ok('reset stropu vrátí surové desky, nábytek nechá',B()==['#5c6f4c']*4+[SUR]*2);g.click('.k[data-id=barva] .res')
    g.fill('#hledej','barva dreva');q=najdi('lampa',5);kap();g.mouse.click(*q);la=B();ok(f'lampa: {la[0]} | {I()}',len(set(la))==1 and la[0] not in(SUR,sd[0]))
    print('ms na jedno zjištění',round(g.evaluate("()=>{const a=performance.now();for(let i=0;i<10;i++)__t.podKapatkem({clientX:300+i*40,clientY:400});return(performance.now()-a)/10}"),1))
    # odkud ne
    g.click('.k[data-id=barva] .res');g.evaluate("for(const l of __t.lampy){l.zarovka='zadna';l.banka=true}__t.clovek.videt=true;__t.vse()");z=B()
    for co in('banka','vycep','sud','mrizka','postava','zed','podlaha'):
        q=najdi(co,5);assert q,co;kap() if not zap() else 0;g.mouse.click(*q);ok(f'{co} odmítnuto: {I()}',B()==z and zap() and 'barvu vzít nejde' in I())
    g.evaluate("for(const l of __t.lampy){l.zarovka='eglo';l.banka=false}__t.vse()");q=najdi('zarovka',3);g.mouse.click(*q);ok(f'žárovka odmítnuta: {I()}',B()==z and zap() and 'žárovky' in I())
    g.evaluate("__t.K.clearViewOffset();__t.K.position.set(2.0,.75,-2.6);__t.vid(__t.clovek,false)");g.evaluate('__t.oci(2.35,3.6,.65)');g.wait_for_timeout(300)
    for co in('narazec','hadice'):
        q=najdi(co,4);assert q,co;g.mouse.click(*q);ok(f'{co} odmítnuto: {I()}',B()==z and zap())
    g.evaluate('__t.postav([1.3,1.9,1.3],[2.1,.3,.8])');g.wait_for_timeout(300)
    for co in('kamna','pilir'):
        q=najdi(co);g.mouse.click(*q);ok(f'{co} odmítnuto: {I()}',B()==z and zap() and 'barvu vzít nejde' in I())
    g.evaluate('__t.celek()');g.wait_for_timeout(200)
    # EGLO a baňka k sobě nejdou: nic se nezmění a ukáže se proč
    g.keyboard.press('Escape');g.fill('#hledej','svetla');g.wait_for_timeout(200);L=lambda:g.evaluate("(({banka,zarovka})=>[banka,zarovka])(__t.lampy[__t.vyber()[0]-1])");N=lambda:g.inner_text('#nejde')
    g.evaluate("for(const l of __t.lampy){l.zarovka='eglo';l.banka=false}__t.vse()");ok('ve výběru je jen EGLO a žádná, hláška není vidět',g.locator('#zarovka button').all_inner_texts()==['EGLO 12242','Žádná'] and N()=='')
    g.click('[data-b="1"]');ok(f'baňka s EGLO: {N()}',L()==[False,'eglo'] and N()=='Baňka nejde nasadit, žárovka EGLO je na ni moc dlouhá. Nejdřív u žárovky vyber Žádná.')
    g.click('[data-z=zadna]');ok('po změně žárovky hláška zmizí',L()==[False,'zadna'] and N()=='');g.click('[data-b="1"]');ok('bez žárovky se baňka nasadí',L()==[True,'zadna'] and N()=='')
    g.click('[data-z=eglo]');ok(f'EGLO pod baňku: {N()}',L()==[True,'zadna'] and N()=='Žárovka EGLO nejde nasadit, pod baňku se nevejde. Nejdřív baňku sundej.')
    i=g.evaluate('__t.vyber()[0]');g.click(f'#vyber [data-l="{i%6}"]');ok('u jiného světla hláška není',N()=='');g.click(f'#vyber [data-l="{i-1}"]');ok('a po návratu se neukáže znovu',N()=='')
    g.click('[data-z=eglo]');g.evaluate("__t.jed(__t.lampy[__t.vyber()[0]-1],{top:200})");ok('po posunutí světla hláška zmizí',N()=='');g.click('[data-b="0"]');g.click('[data-z=eglo]');ok('po sundání baňky se EGLO nasadí',L()==[False,'eglo'] and N()=='');g.click('.k[data-id=svetla] .res');g.fill('#hledej','barva dreva');g.wait_for_timeout(200)
    kap() if not zap() else 0
    # s kapátkem se nic neposune, tažením se jen otáčí pohled
    q=najdi('stul');a=g.evaluate('__t.stav()');k=g.evaluate('__t.K.position.toArray()');cur=g.evaluate("document.querySelector('#p').style.cursor");g.mouse.move(*q);g.mouse.down();g.mouse.move(q[0]+90,q[1]+10,steps=6);g.mouse.up();g.wait_for_timeout(200)
    ok('tažení s kapátkem otočí pohled, stůl stojí a barva se nezmění',g.evaluate('__t.stav()')==a and g.evaluate('__t.K.position.toArray()')!=k and zap());ok('kurzor kapátka','url(' in cur)
    g.keyboard.press('Escape');ok('Escape kapátko vypne',not zap() and I()=='' and g.evaluate("document.querySelector('#p').style.cursor")=='')
    g.evaluate('__t.celek()');g.wait_for_timeout(200);g.mouse.click(*q);g.wait_for_timeout(300);ok('bez kapátka klik zase skočí na skupinu Stůl',g.is_visible('#sbarva'))
    g.set_viewport_size({'width':390,'height':844});g.fill('#hledej','barva dreva');g.wait_for_timeout(500);ok('mobil bez vodorovného posunu',g.evaluate('document.documentElement.scrollWidth')<=390);g.fill('#hledej','');g.locator('#sek2').scroll_into_view_if_needed()
    # jeden kontrolní obrázek: nábytek a strop v barvě Ořech
    g.evaluate("__t.celek();__t.R.render=window.__kresli;for(const q of __t.DREVO)q.barva='#8a5a37';__t.vse()");obrazek(g,'web/zk26.jpg')
    print(er);ok('bez chyb',er==[])
