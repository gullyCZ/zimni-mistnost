# náhodné pohyby všeho: po každém se ověří, že se nic neprolíná (Rapier) a nezávisle i body postavy proti nábytku
from playwright.sync_api import sync_playwright as P
import os
with P() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1600,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('http://localhost:8000/oblasti/scena/stranka-3d/index.html');g.wait_for_function('window.__t',timeout=60000);g.wait_for_timeout(1500);g.evaluate('__t.vid(__t.clovek,true)')
    print(g.evaluate('''()=>{const t=__t;let s=12345;const r=()=>(s=(s*16807)%2147483647)/2147483647,c=(a,b)=>Math.round(a+(b-a)*r()),K=[()=>[t.stul,{x:c(0,204)}],()=>[t.stul,{od:c(0,162)}],()=>[t.lavice,{od:c(0,43)}],()=>[t.stolek,{x:c(0,204)}],()=>[t.stolek,{y:c(0,342)}],()=>[t.sud,{x:c(0,243),y:c(0,361)}],()=>[t.clovek,{x:c(0,284),y:c(0,402)}],()=>[t.clovek,{v:c(150,210)}],()=>[t.zidle[c(0,3)],{y:c(0,356)}],()=>[t.zidle[c(0,3)],{ven:c(0,60)}],()=>[t.lampy[c(0,3)],{od:c(15,385)}],()=>[t.lampy[c(0,3)],{top:c(165,215)}],()=>[t.vycep,{uhel:c(-50,50)}],()=>[t.vycep,{chx:c(0,62)}]];
      let max=0,sum=0,n=0,zas=0,spatne=[],kdo={};for(let i=0;i<700;i++){const[d,h]=K[c(0,K.length-1)](),a=performance.now(),b=t.jed(d,h);const q=performance.now()-a;sum+=q;max=Math.max(max,q);n++;if(b){zas++;kdo[b]=(kdo[b]||0)+1}
       if(i%25===0){const z=t.lampy[c(0,3)];t.vid(z,false);t.vid(z,true);const y=t.zidle[c(0,3)];t.vid(y,false);t.vid(y,true)}
       for(const o of t.VZ)if(o.id!=='zed'&&o.id!=='tram'&&o.videt()){const p=t.prekazka([o]);if(p){spatne.push([i,JSON.stringify(h),o.jmeno(),p.jmeno()]);break}}if(spatne.length>5)break}
      return JSON.stringify({pohybu:n,zastaveno:zas,spatne,msPrumer:+(sum/n).toFixed(1),msMax:+max.toFixed(0),kdo})}'''),er)
