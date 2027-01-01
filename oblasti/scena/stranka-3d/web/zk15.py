# dvojklik na posuvník i číslo vrátí výchozí hodnotu; nezávislá kontrola vrcholů postavy proti sudu, lampám a židlím
from playwright.sync_api import sync_playwright as P
import os,random
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=180000);g.wait_for_timeout(1500);g.evaluate('__t.vid(__t.clovek,true)')
    for k in g.query_selector_all('#panel .k .hl'):
        if k.get_attribute('aria-expanded')!='true':k.click()
    zm={'v':180,'o':170,'vy':200,'x':110,'y':60,'l':40,'sx':50,'sy':101,'zy':125,'zx':25,'tx':180,'ty':330,'px':50,'py':12,'pu':-20,'kx':225,'ky':348}
    spatne=[];V0={k:g.input_value(f'#{k}n') for k in zm}
    for druh in 'rn':
        for sel in('',"[data-l='2']"):
            if sel:g.click(sel);g.click("[data-n='3']")
            for k in zm:
                e=g.locator(f'#{k}{druh}');d=V0[k] if k not in('zy','zx','v','o') else g.input_value(f'#{k}n')
                n=g.locator(f'#{k}n');n.fill(str(zm[k] if not(k=='zy' and int(V0[k])!=int(g.input_value('#zyn'))) else 272));n.press('Enter');z=g.input_value(f'#{k}n')
                e.scroll_into_view_if_needed();r=e.bounding_box();e.dblclick(position={'x':r['width']*(.3 if druh=='r' else .25),'y':r['height']/2});g.wait_for_timeout(60)
                v=g.input_value(f'#{k}n'),g.input_value(f'#{k}r')
                if druh=='r' and not sel:print(k,d,'->',z,'-> dvojklik',v)
                if v!=(d,d):spatne.append((druh,sel,k,d,z,v))
                if z==d:print('nezmenilo se',k)
    print('spatne',spatne)
    n=g.locator('#xn');n.fill('110');n.press('Enter');r=n.bounding_box();n.hover();n.dblclick(position={'x':r['width']-8,'y':10});print('sipka u cisla nevraci vychozi',g.input_value('#xn'))
    print('pruniky',g.evaluate('''()=>{const t=__t,c=t.clovek,S=t.K;let nej=0,poc=0,kde=[];t.lampy.forEach(l=>l.videt=true);const PG=t.postava;for(let i=0;i<60;i++){t.jed(c,{v:150+Math.floor(Math.random()*61)});t.jed(c,{x:20+Math.random()*260,y:20+Math.random()*370});PG.updateMatrixWorld(true);const vv=[];for(const o of PG.children){if(o.userData.stin)continue;const P=o.geometry.attributes.position;const e=o.matrixWorld.elements;for(let k=0;k<P.count;k+=2){const x=P.getX(k),y=P.getY(k),z=P.getZ(k);vv.push([(e[0]*x+e[4]*y+e[8]*z+e[12])*100,-(e[2]*x+e[6]*y+e[10]*z+e[14])*100,(e[1]*x+e[5]*y+e[9]*z+e[13])*100-4])}}
      const kx=t.sud.x+20.5,ky=t.sud.y+20.5;let n=0;for(const[x,y,z]of vv){if(z<53&&Math.hypot(x-kx,y-ky)<20.4)n++;if(x<-.01||y<-.01||y>403||x>284-4*(403-y)/403+.1)n++;for(const l of t.lampy){const lx=l.zed==='leva'?16:284-4*(403-l.od)/403-16,r=Math.hypot(x-lx,y-l.od),d=l.top-26.5;if(z>d+7&&z<d+10&&r<11.5||z>l.top-26&&z<d+8&&r<6.5)n++}for(const q of t.zidle)if(q.videt&&x>t.stul.x+48+q.ven+3&&x<t.stul.x+48+q.ven+43&&y>q.y+3&&y<q.y+43&&z<45)n++;if(t.stolek.videt&&x>t.stolek.x+2&&x<t.stolek.x+78&&y>t.stolek.y+2&&y<t.stolek.y+58&&z<95)n++;if(x>t.stul.x&&x<t.stul.x+80&&y>t.stul.od&&y<t.stul.od+240&&z>70&&z<75)n++}
      if(n){poc++;kde.push([c.x,c.y,c.v,n])}}return[poc,kde.slice(0,5)]}'''),er)
    g.set_viewport_size({'width':390,'height':844});g.wait_for_timeout(300);print(g.evaluate('document.documentElement.scrollWidth'),er)
