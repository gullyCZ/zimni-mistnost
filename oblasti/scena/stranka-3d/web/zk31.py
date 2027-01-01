# uložení a načtení celého nastavení (JSON). Běží bez vykreslování, na konci udělá jeden kontrolní obrázek ve 4K
from playwright.sync_api import sync_playwright as P
import os,sys,json
sys.path.insert(0,'web')
from obrazek import obrazek
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);er=[];chyby=[]
    def otevri():
        g=b.new_page(viewport={'width':1600,'height':900},reduced_motion='reduce',accept_downloads=True);g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=120000);g.wait_for_timeout(1000);g.evaluate('()=>{window.__umi=[typeof window.showSaveFilePicker,isSecureContext];window.showSaveFilePicker=undefined}')      # okno prohlížeče ve zkoušce otevřít nejde, soubor se proto stahuje; okno se zkouší zvlášť
        g.evaluate('()=>{window.__kresli=__t.R.render;__t.R.render=(s,k)=>{s.updateMatrixWorld();k.updateMatrixWorld()}}');return g
    def ok(n,a):
        print('OK ' if a else 'CHYBA',n,flush=True)
        if not a:chyby.append(n)
    def uloz(g):
        with g.expect_download() as d:g.click('#konfu')
        return d.value.suggested_filename,open(d.value.path(),encoding='utf-8').read()
    def nacti(g,t,n='nastaveni.json'):
        with g.expect_file_chooser() as c:g.click('#konfn')
        g.evaluate("document.querySelector('#konfi').textContent=''");c.value.set_files({'name':n,'mimeType':'application/json','buffer':t.encode() if isinstance(t,str) else t});g.wait_for_function("document.querySelector('#konfi').textContent");return g.inner_text('#konfi')
    ST=lambda g:json.loads(g.evaluate('__t.stav()'));ZB=lambda g:g.evaluate("document.querySelector('#zaber [aria-pressed=true]').textContent")
    bezcasu=lambda t:{k:v for k,v in json.loads(t).items() if k!='ulozeno'}
    g=otevri();s0=ST(g);n0,t0=uloz(g);ok(f'soubor {n0}, {len(t0)} znaků',n0.startswith('zimni-mistnost-2') and n0.endswith('.json'))
    ok('stažení: '+g.inner_text('#konfi'),g.inner_text('#konfi')==f'Stahuje se soubor {n0}.');ok(f"okno Uložit jako jde otevřít i ze souboru na disku {g.evaluate('window.__umi')}",g.evaluate('window.__umi')==['function',True])
    # okno Uložit jako: zpráva až po skutečném zápisu, po zrušení nic
    g.evaluate('''()=>{window.__o={zapsano:''};const ceka=k=>new Promise((r,x)=>{__o[k]=v=>v?x(new DOMException('',v)):r()});window.showSaveFilePicker=async o=>{__o.navrh=o.suggestedName;await ceka('okno');return{name:'moje.json',createWritable:async()=>({write:async b=>{__o.zapsano=await b.text()},close:()=>ceka('zapis')})}}}''')
    I=lambda:(g.wait_for_timeout(80),g.evaluate("[document.querySelector('#konfi').textContent,document.querySelector('#konfu').disabled]"))[1]
    g.click('#konfu');q=I();g.evaluate('__o.okno()');r=I();g.evaluate('__o.zapis()');u=I();ok(f'zpráva při otevřeném okně {q}, při zápisu {r}, po zápisu {u}',q==['',True] and r==['',True] and u==['Uloženo do souboru moje.json.',False])
    ok('zapsaný obsah a navržený název sedí',{k:v for k,v in json.loads(g.evaluate('__o.zapsano')).items() if k!='ulozeno'}=={k:v for k,v in json.loads(t0).items() if k!='ulozeno'} and g.evaluate('__o.navrh').startswith('zimni-mistnost-2'))
    g.click('#konfu');I();g.evaluate("__o.okno('AbortError')");ok(f'po zrušení se neukáže nic {I()}',I()==['',False])
    g.click('#konfu');I();g.evaluate('__o.okno()');I();g.evaluate("__o.zapis('NoModificationAllowedError')");ok(f'nepovedený zápis {I()}',I()==['Soubor se nepodařilo uložit.',False])
    with g.expect_download():g.click('#konfu');I();g.evaluate("__o.okno('SecurityError')")
    ok(f'kde prohlížeč okno nedovolí, soubor se stáhne {I()}',I()[0].startswith('Stahuje se soubor'));g.evaluate('()=>{window.showSaveFilePicker=undefined}')
    # změní se úplně všechno, co jde v panelu nastavit
    g.evaluate("""()=>{const t=__t;
      t.vid(t.clovek,true);t.jed(t.clovek,{v:170});t.jed(t.clovek,{x:215,y:120});
      t.lampy.forEach((l,i)=>{t.jed(l,{od:l.od+(i%3===2?-9:7)});t.jed(l,{top:195-i});l.zarovka=['zadna','eglo','zadna','eglo','zadna','eglo'][i];l.banka=i%4===0});t.vid(t.lampy[1],false);
      t.jed(t.lavice,{od:20});t.lavice.barva='#112233';t.jed(t.stul,{x:44});t.jed(t.stul,{od:108});t.stul.barva='#223344';
      t.jed(t.zidle[3],{y:300});t.jed(t.zidle[0],{y:120});t.jed(t.zidle[2],{ven:22});t.jed(t.zidle[1],{ven:3});t.vid(t.zidle[1],false);
      t.jed(t.sud,{x:180,y:300});t.jed(t.stolek,{x:190});t.stolek.barva='#334455';t.jed(t.vycep,{chx:12,chy:9});t.jed(t.vycep,{uhel:33});
      t.naraz.hadice=false;t.jed(t.mrizka,{x:190});t.jed(t.mrizka,{z:140});t.kamna.ohen=false;t.kamna.polinka=false;t.jed(t.dvirka,{uhel:40});t.jed(t.popelnik,{ven:9});t.vse()}""")
    def barva(sel,h):g.evaluate(f"(()=>{{const e=document.querySelector('{sel}');e.value='{h}';e.dispatchEvent(new Event('input'))}})()")
    barva('#zv','#445566');barva('#trv','#556677');barva('#rv','#667788');barva('#bv','#778899')
    g.evaluate("()=>{for(const q of ['[data-s=drevo]','[data-zaber=normalni]'])document.querySelector(q).click()}");barva('#bv','#8899aa')
    g.evaluate("()=>{const t=__t;t.tramy[2].videt=false;t.vse();for(const id of['svetla','zidle','stul','narazec'])document.querySelector(`.k[data-id=${id}] .zap input`).click()}")
    a=ST(g);n,t=uloz(g)
    # nic z panelu v souboru nechybí: každá vlastnost, kterou vrací reset skupin, je i v konfiguraci (lak se v panelu nenastavuje, x a y výčepu se dopočítají)
    chybi=g.evaluate("""()=>{const t=__t,z=[];const O={lampy:t.lampy,clovek:[t.clovek],lavice:[t.lavice],stul:[t.stul],zidle:t.zidle,stolek:[t.stolek],vycep:[t.vycep],sud:[t.sud],naraz:[t.naraz],mrizka:[t.mrizka],kamna:[t.kamna],dvirka:[t.dvirka],popelnik:[t.popelnik],pilir:[t.pilir],tramy:t.tramy,tramyB:[t.tramyB],drevo:t.DREVO};
      for(const k in O)for(const o of O[k])for(const v in o)if(!['id','nazev','zed','lak'].includes(v)&&!t.KONF.some(r=>r.o===o&&r.k===v))z.push(k+'.'+v);return z}""")
    ok(f'mimo konfiguraci zůstává jen dopočítané: {sorted(set(chybi))}',set(chybi)=={'vycep.x','vycep.y','clovek.uhel'})
    # čistá stránka, načtení přes tlačítko
    h=otevri();ok('nová stránka je ve výchozím stavu',ST(h)==s0);k0=h.evaluate('__t.kde()');z=nacti(h,t,n);print('  ',z);b1=ST(h)
    ok('po načtení sedí úplně všechno',b1==a and ZB(h)=='Normální')
    if b1!=a:print({q:(a[q],b1[q]) for q in a if a[q]!=b1[q]})
    ok('nic se neposunulo a hláška to říká',z==f'Načteno ze souboru {n}.');ok('kamera zůstala na místě',max(abs(x-y) for x,y in zip(k0,h.evaluate('__t.kde()')))<1e-6)
    ok('znovu uložený soubor je stejný',bezcasu(uloz(h)[1])==bezcasu(t))
    # skrytá skupina se po zapnutí ukáže tak, jak byla
    for q in(g,h):q.evaluate("()=>{for(const id of['svetla','zidle','stul','narazec'])document.querySelector(`.k[data-id=${id}] .zap input`).click()}")
    ok(f"po zapnutí skrytých skupin je vidět totéž: světla {[l['videt'] for l in ST(h)['svetla']]}, židle {[q['videt'] for q in ST(h)['zidle'][:4]]}",ST(h)==ST(g) and [l['videt'] for l in ST(h)['svetla']]==[True,False,True,True,True,True])
    # každá hodnota zvlášť: v souboru se změní jen ona a po načtení se změní právě ta
    q=h.evaluate('''v=>{const t=__t,z=[];for(const r of t.KONF){t.nactiKonf(v);const d=JSON.parse(v),c=r.cesta.split('.'),p=c.pop(),o=c.reduce((q,n)=>q[n],d),a=o[p],pred=t.KONF.map(q=>q.o[q.k]);let ok=false;
      for(const n of typeof a==='boolean'?[!a]:typeof a==='number'?(r.cesta==='postava.natoceni'?[90]:[a-1,a+1]):a[0]==='#'?['#123456']:({zaber:['normalni'],zarovka:['zadna'],druh:['drevo'],barva:['#123456']}[p])){o[p]=n;t.nactiKonf(JSON.stringify(d));const po=t.KONF.map(q=>q.o[q.k]);if(r.o[r.k]===n&&po.every((x,i)=>x===pred[i]||t.KONF[i]===r))ok=true}
      if(!ok)z.push(r.cesta)}t.nactiKonf(v);return[t.KONF.length,z]}''',t0);ok(f'každá z {q[0]} hodnot se ukládá a načítá zvlášť; baňka se k EGLO nenasadí ani ze souboru: {q[1]}',q[1]==[f'svetla.{i}.banka' for i in range(1,7)]);nacti(h,t,n)
    # špatné soubory nic nezmění
    pred=ST(h);ji=lambda f:(lambda d:(f(d),json.dumps(d))[1])(json.loads(t))
    for jm,s in{'není JSON':'ahoj','obrázek':b'\x89PNG\r\n\x1a\n\xff\xfe','prázdný':'','null':'null','pole':'[]','cizí JSON':'{"a":1}','jiná verze':ji(lambda d:d.update(verze=2)),'text místo čísla':ji(lambda d:d['stul'].update(x='48')),'null místo čísla':ji(lambda d:d['sud'].update(y=None)),'neznámá žárovka':ji(lambda d:d['svetla']['3'].update(zarovka='x')),'špatná barva':ji(lambda d:d['lavice'].update(barva='red;')),'text místo předmětu':ji(lambda d:d.update(stolek='x'))}.items():
        z=nacti(h,s);ok(f'{jm}: {z}',z.endswith('Nic se nezměnilo.') and ST(h)==pred)
    # výchozí soubor vrátí všechno zpátky
    nacti(h,t0,n0);ok('výchozí soubor vrátí výchozí stav',ST(h)==s0 and ZB(h)=='Široký')
    # starší soubor s čirou nebo mléčnou žárovkou: načte se EGLO bez baňky
    z=nacti(h,ji(lambda d:[d['svetla'][k].update(zarovka=v,banka=b) for k,v,b in(('1','cira',True),('2','mlecna',True),('3','cira',False),('4','zadna',True))]));q=[(l['zarovka'],l['banka']) for l in ST(h)['svetla']];ok(f'čirá a mléčná ze staršího souboru: {q[:4]}',q[:4]==[('eglo',False)]*3+[('zadna',True)]);nacti(h,t0,n0)
    # starší soubor bez některých předmětů, hodnoty mimo meze a předmět navíc
    z=nacti(h,ji(lambda d:[d.pop('mrizka'),d.pop('kamna'),d['stul'].update(x=9999),d.update(gauc={'x':1})]));q=ST(h);print('  ',z);ok('co v souboru chybí, je výchozí',q['mrizka']==s0['mrizka'] and q['kamna']==s0['kamna']);ok(f"hodnota mimo meze se srovná: stůl {q['stul'][0]['x']}",q['stul'][0]['x']==204)
    # předmět, který v souboru chybí, má výchozí místo obsazené: stolek i s výčepem uhne, stůl ze souboru zůstane
    D=json.loads(t0);D.pop('stolek');D['stul'].update(x=190,od=160);D['sud'].update(x=100,y=20);D['zidle']={k:dict(v,videt=False) if k!='barva' else v for k,v in D['zidle'].items()};z=nacti(h,json.dumps(D));q=ST(h);print('  ',z,q['stolek'][0])
    kol=h.evaluate("()=>__t.VZ.filter(o=>o.id!=='zed'&&o.id!=='tram'&&o.videt()).map(o=>[o.jmeno(),__t.prekazka([o])?.jmeno()]).filter(q=>q[1])");ok(f'překážející předmět uhnul, nic se nepřekrývá {kol}',z.endswith('volném: stolek.') and kol==[] and (q['stul'][0]['x'],q['stul'][0]['od'])==(190,160))
    # 60 náhodných stavů: uložit, vrátit výchozí, načíst
    spatne=h.evaluate("""([v,n])=>{let s=7;const r=(a,b)=>{s=(s*16807)%2147483647;return a+Math.floor(s/2147483647*(b-a+1))},t=__t,z=[];
      const M={svetla:['od','top'],postava:['x','y'],lavice:['od'],stul:['x','od'],zidle:['y','ven'],stolek:['x','y'],vycep:['chx','chy','uhel'],sud:['x','y'],mrizka:['x','z'],dvirka:['uhel'],popelnik:['ven']},T=t.VZ.filter(o=>M[o.id]);t.nactiKonf(v);
      for(let i=0;i<n;i++){for(let k=0;k<12;k++){const o=T[r(0,T.length-1)],c={};for(const q of M[o.id])c[q]=(o.data[q]||0)+r(-60,60);t.jed(o.data,c);if(r(0,5)===0&&'videt'in o.data)t.vid(o.data,!o.data.videt)}
       const a=t.stav(),u=JSON.stringify(t.slozKonf());t.nactiKonf(v);const x=t.nactiKonf(u);if(t.stav()!==a||x.jinde.length||x.skryte.length)z.push([i,x,a,t.stav()])}return z}""",[t0,60]);ok(f'60 náhodných stavů se vrátí beze změny, neshod {len(spatne)}',spatne==[])
    for q in spatne[:2]:
        x,y=json.loads(q[2]),json.loads(q[3]);print(q[0],q[1],{k:(x[k],y[k]) for k in x if x[k]!=y[k]})
    # hledání a mobil
    h.fill('#hledej','ulož');ok('hledání najde sekci Konfigurace',h.is_visible('#konfu') and h.locator('#panel .k:visible').count()==1);h.fill('#hledej','');ok('po smazání hledání je vidět všechno',h.locator('.sek:visible').count()==3)
    h.set_viewport_size({'width':390,'height':844});h.wait_for_timeout(300);h.locator('#konf').scroll_into_view_if_needed();ok('mobil: nic nepřetéká',h.evaluate('document.documentElement.scrollWidth')==390)
    # kontrolní obrázky: panel a místnost po načtení změněného nastavení
    h.set_viewport_size({'width':1920,'height':1080});nacti(h,t0,n0);h.evaluate("()=>{__t.R.render=window.__kresli;__t.vse()}");h.locator('#konf').scroll_into_view_if_needed();h.wait_for_timeout(2500);h.screenshot(path='web/zk31-panel.png',timeout=120000)
    nacti(h,ji(lambda d:[d.pop('poZapnuti'),d['stul'].update(videt=True),[d['zidle'][k].update(videt=True) for k in('1','3','4')],[d['svetla'][k].update(videt=True) for k in'13456'],d['narazec'].update(videt=True),d.update(zaber='siroky'),d['stul'].update(barva='#8a5a37'),d['lavice'].update(barva='#8a5a37'),d['stolek'].update(barva='#5c6f4c'),d['zidle'].update(barva='#5c6f4c'),d['strop']['tramy'].update(barva='lak'),d['strop']['desky']['barva'].update(drevo='#ebd1a7')]),n);obrazek(h,'web/zk31.jpg')
    ok('bez chyb '+str(er),er==[]);print('NEPROSLO',len(chyby),chyby)
