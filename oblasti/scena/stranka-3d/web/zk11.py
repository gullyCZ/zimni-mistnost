# výška postavy 150 až 210 cm
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=180000);g.wait_for_timeout(1500);g.evaluate('__t.vid(__t.clovek,true)');g.fill('#hledej','postava');g.wait_for_timeout(300)
    S=lambda:(g.input_value('#vyr'),g.input_value('#vyn'),g.inner_text('#vyinfo'),g.evaluate('__t.mer().postava'),g.inner_text('#cinfo'))
    print(S())
    for v in('150','205','210','400','10','184'):
        g.fill('#vyn',v);g.press('#vyn','Enter');g.locator('#vyn').blur();g.wait_for_timeout(300);print(v,S())
        if v in('150','205'):g.screenshot(path=f'web/w{v}.png')
    g.locator('#vyr').fill('205');g.click('[data-p="pod"]');g.wait_for_timeout(300);print('pod svetlem',S())
    g.set_viewport_size({'width':390,'height':844});g.wait_for_timeout(300);print(g.evaluate('document.documentElement.scrollWidth'),er)
