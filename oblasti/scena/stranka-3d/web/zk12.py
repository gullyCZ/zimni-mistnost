# zaškrtávátko u skupiny: skryje vše, vrátí původní stav
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=180000);g.wait_for_timeout(1500);g.evaluate('__t.vid(__t.clovek,true)')
    V=lambda:g.evaluate("({svetla:__t.lampy.map(l=>+l.videt).join(''),zidle:__t.zidle.map(l=>+l.videt+':'+l.y).join(' '),tramy:__t.tramy.map(l=>+l.videt).join(''),ost:[__t.clovek,__t.lavice,__t.stul,__t.sud].map(o=>+o.videt).join(''),chk:[...document.querySelectorAll('.zap input')].map(c=>+c.checked).join('')})")
    Z=lambda i:(g.click(f'.k[data-id={i}] .zap'),g.wait_for_timeout(250))
    print('zacatek',V());g.screenshot(path='web/w1.png')
    g.evaluate("__t.lampy[1].videt=false;__t.zidle[2].videt=false;__t.tramy[0].videt=false;__t.vse()");print('neco skryto',V())
    ids=['postava','svetla','lavice','stul','zidle','sud','strop']
    for i in ids:Z(i)
    print('vse vypnuto',V());print('sbalene',g.evaluate("[...document.querySelectorAll('.telo')].map(t=>+t.hidden).join('')"));g.screenshot(path='web/w2.png')
    for i in ids:Z(i)
    print('zapnuto zpet',V())
    Z('svetla');g.click('.k[data-id=svetla] .hl');g.click('.k[data-id=svetla] [data-l="1"]');g.click('.k[data-id=svetla] [data-v="1"]');g.wait_for_timeout(200);print('jednotlive pri vypnute',V())
    Z('sud');g.click('.k[data-id=sud] .hl');g.click('[data-j="1"]');g.click('[data-j="0"]');g.wait_for_timeout(200);print('sud skryt tlacitkem',V());Z('sud');print('sud zpet',V())
    g.locator('.k[data-id=stul] .zap input').focus();g.keyboard.press('Space');g.wait_for_timeout(200);print('klavesnici',V());g.keyboard.press('Space')
    g.fill('#hledej','zid');g.wait_for_timeout(200);print(g.evaluate("[...document.querySelectorAll('#panel .k')].filter(k=>!k.hidden).map(k=>k.dataset.id)"))
    g.set_viewport_size({'width':390,'height':844});g.wait_for_timeout(300);print(g.evaluate('document.documentElement.scrollWidth'),er)
