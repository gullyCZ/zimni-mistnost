import base64,os
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']);g=b.new_page(viewport={'width':760,'height':620});g.set_default_timeout(200000);er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type in('error','warning') else 0)
    g.goto('file://'+os.getcwd()+'/i.html');g.wait_for_function('window.__ok')
    for n in('lavice','stul','zidle','stolek','vycep','sud','narazec'):
        s=g.evaluate('n=>vyrob(n)',n);open(n+'.glb','wb').write(base64.b64decode(s));print(n,len(s)*3//4//1024,'kB',g.evaluate('s=>over(s)',s));g.locator('canvas').screenshot(path=n+'.png')
    print({e[:160] for e in er if 'GPU stall' not in e})
