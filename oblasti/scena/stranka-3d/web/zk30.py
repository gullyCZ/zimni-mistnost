# uložení pohledu do obrázku PNG. Běží bez vykreslování, na konci uloží jeden skutečný obrázek ve 4K přes tlačítko a porovná ho s přímým vykreslením
from playwright.sync_api import sync_playwright as P
import os,struct,time,io
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900},reduced_motion='reduce',accept_downloads=True);er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=120000);g.wait_for_timeout(1000)
    E=g.evaluate;E('()=>{window.__kresli=__t.R.render;window.__n=0;__t.R.render=(s,k)=>{window.__n++;s.updateMatrixWorld();k.updateMatrixWorld()}}')
    chyby=[]
    def ok(n,a):
        print('OK ' if a else 'CHYBA',n,flush=True)
        if not a:chyby.append(n)
    zvol=lambda:E("()=>[...document.querySelectorAll('#kvalita button')].map(b=>[+b.dataset.nas,b.getAttribute('aria-pressed')==='true',b.disabled])")
    rozm=lambda:E("()=>[document.querySelector('#p').width,document.querySelector('#p').height]")
    def uloz():
        with g.expect_download(timeout=300000) as d:g.click('#uloz')
        f=d.value.path();h=open(f,'rb').read(33);return d.value.suggested_filename,h[:8]==b'\x89PNG\r\n\x1a\n',struct.unpack('>II',h[16:24]),f
    g.hover('#p');g.click('#foto');w,h=rozm();z=zvol();ok(f'nabídka se otevře, výchozí na počítači je nejvyšší: plátno {w} x {h}, {z}',g.is_visible('#fotom') and [q[0] for q in z if q[1]]==[8] and not any(q[2] for q in z))
    pred=E('JSON.stringify([__t.kde(),__t.K.aspect,__t.K.zoom,__t.K.view,__t.stav()])')
    for n in(2,4,8):
        g.click(f'#kvalita [data-nas="{n}"]');E('window.__n=0');t=time.time();j,png,r,_=uloz();ok(f'{n}x: {j}, PNG {png}, {r[0]} x {r[1]}, dílů {n*n}, {time.time()-t:.1f} s',png and r==(w*n,h*n) and E('window.__n')>=n*n and j.startswith('zimni-mistnost-2'))
    g.wait_for_function("document.querySelector('#fotoi').textContent.startsWith('Hotovo')");ok('po uložení je kamera i nastavení beze změny',pred==E('JSON.stringify([__t.kde(),__t.K.aspect,__t.K.zoom,__t.K.view,__t.stav()])'))
    g.click('#kvalita [data-nas="4"]');g.keyboard.press('Escape');ok('Escape nabídku zavře',not g.is_visible('#fotom'));g.click('#foto');ok('zvolená kvalita zůstane',[q[0] for q in zvol() if q[1]]==[4])
    g.mouse.click(300,300);ok('klik do místnosti nabídku zavře',not g.is_visible('#fotom'))
    # celá obrazovka: ve 4K se osminásobek do prohlížeče nevejde, je zašedlý a nabídne se nižší
    E("()=>{__t.foto.zvolil=false;document.querySelector('.s').classList.add('plna')}");g.set_viewport_size({'width':3840,'height':2160});g.wait_for_timeout(300);g.click('#foto');z=zvol();ok(f'plátno {rozm()}: {z}',z==[[2,False,False],[4,True,False],[8,False,True]]);g.keyboard.press('Escape');ok('Escape zavřel jen nabídku, celá obrazovka zůstala',E("document.querySelector('.s').classList.contains('plna')"))
    # mobil
    m=b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,has_touch=True,is_mobile=True,reduced_motion='reduce').new_page();m.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');m.wait_for_function('window.__t',timeout=120000);m.evaluate('()=>{__t.R.render=(s,k)=>{s.updateMatrixWorld();k.updateMatrixWorld()}}');m.tap('#foto')
    q=m.evaluate("()=>{const b=document.querySelector('#kvalita [aria-pressed=true]'),r=document.querySelector('#fotom').getBoundingClientRect();return[+b.dataset.nas,b.textContent,r.left>=0&&r.right<=innerWidth,matchMedia('(pointer:coarse)').matches]}");ok(f'mobil: výchozí {q}',q[0]<8 and q[2] and q[3]);m.context.close()
    # skutečný obrázek 3840 x 2160 z okna 1920 x 1080
    g.set_viewport_size({'width':1920,'height':1080});g.wait_for_timeout(300);E("()=>{const o=__t.KMG.userData.ohen;let c=performance.now()/1000+1;__t.R.render=window.__kresli;for(let i=0;i<60;i++){c+=1/20;o.cas(c,__t.R)}o.cas=()=>{};__t.R.render(__t.S,__t.K)}")
    g.click('#foto');g.click('#kvalita [data-nas="2"]');g.screenshot(path='web/zk30-nabidka.png');j,png,r,f=uloz();a=Image.open(f).convert('RGB');a.save('web/zk30.png')
    g.wait_for_function("document.querySelector('#fotoi').textContent.startsWith('Hotovo')")
    import base64
    d=E("()=>{const t=__t,p=document.querySelector('#p');t.R.setPixelRatio(2);t.R.setSize(1920,1080,false);t.R.render(t.S,t.K);return p.toDataURL('image/png')}")
    c=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB');ro=np.abs(np.asarray(a,int)-np.asarray(c,int));ok(f'obrázek {r} sedí s přímým vykreslením: průměrný rozdíl {ro.mean():.3f} z 255, bodů s rozdílem nad 24: {(ro.max(2)>24).mean()*100:.3f} %',r==(3840,2160) and ro.mean()<.5 and (ro.max(2)>24).mean()<.003)
    ok('bez chyb '+str(er),er==[]);print('NEPROSLO',len(chyby))
