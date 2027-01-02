/* Panel nad náhledem: číslo a plánek shora podle metodiky (/oblasti/scena/dokumentace/metodika-vytvoreni-3d-modelu.md#k10ba05), rozměry, vzdálenost kamery a sklon pohledu, společný pro všechny náhledy.
   Plánek je natočený podle pohledu: nahoře je směr, kam se kamera dívá. Trojúhelník je kamera, leží vůči modelu v přesném směru, vzdálenost je zmenšená, aby se vešla celá.
   Použití: const P=planek(prvek,{cislo:1,smery,stred:[střed modelu],velikost:půlka největšího rozměru,narazi:(bod,polomer)=>jestli je model k bodu blíž než polomer});
   P.ukaz(poloha kamery,{vodor,svis}) po každém pohybu, P.celek(název,rozměry) a P.dil(název,rozměry) vypíšou rozměry [šířka,výška,hloubka] celého modelu a vybraného dílu, P.dil() řádek dílu schová, P.udaj(text) přidá údaj, prázdný ho schová. Délky jsou v metrech, úhly v radiánech */
const BARVY={denni:['#ffcd28','Denní světlo'],okolni:['#5abeff','Okolní světlo']},KAMERA='#c8c8c8',OKRAJ=29;
const VZHLED='.planek{display:flex;flex-wrap:wrap;align-items:center;gap:6px 26px;padding:8px 22px;background:#141414;color:#fff;font-size:15px}.planek b{font-size:54px;line-height:1;font-weight:400}.planek svg{height:128px}.planek ul{list-style:none;margin:0;padding:0}.planek i{display:inline-block;width:22px;height:5px;margin-right:9px;vertical-align:middle}.planek output{font-variant-numeric:tabular-nums}';
const cislo2=(x,m)=>x.toFixed(m).replace('.',',');
/* rozměr pod centimetr je v milimetrech */
const mira=d=>d<.00995?cislo2(d*1000,1)+' mm':delka(d),rozmery=(n,[s,v,h])=>`${n}: šířka ${mira(s)}, výška ${mira(v)}, hloubka ${mira(h)}`;
const delka=d=>d<1?cislo2(d*100,1)+' cm':cislo2(d,2)+' m';
const sklon=u=>{const s=Math.round(Math.abs(u)*180/Math.PI);return s+'° '+(s?u>0?'zdola':'shora':'vodorovně')};
export function planek(prvek,{cislo,smery,stred,velikost,narazi}){
if(!document.getElementById('planek-vzhled')){const s=document.createElement('style');s.id='planek-vzhled';s.textContent=VZHLED;document.head.append(s)}
const klic=Object.keys(smery),radek=(b,t)=>`<li><i style="background:${b}"></i>${t}</li>`;prvek.classList.add('planek');
prvek.innerHTML=`<b>${cislo}</b><svg viewBox="-54 -54 108 108" role="img" aria-label="Plánek shora: kde je kamera a odkud na model svítí denní a okolní světlo"><circle r="6" fill="#fff"/>${klic.map(k=>`<g data-k="${k}" stroke="${BARVY[k][0]}" fill="${BARVY[k][0]}"><path d="M0 53V44" stroke-width="5"/><path d="M0 35l7 11h-14z" stroke="none"/></g>`).join('')}<path data-kamera d="M0 -5l6 10h-12z" fill="${KAMERA}" stroke="#141414"/></svg><ul>${klic.map(k=>radek(...BARVY[k])).join('')}${radek(KAMERA,'Kamera')}</ul><ul><li data-celek hidden></li><li data-dil hidden></li><li>Vzdálenost kamery od nejbližšího bodu modelu: <output data-delka></output></li><li>Sklon pohledu: <output data-sklon></output></li><li data-udaj hidden></li></ul>`;
const q=s=>prvek.querySelector(s),ven={delka:q('[data-delka]'),sklon:q('[data-sklon]'),udaj:q('[data-udaj]'),celek:q('[data-celek]'),dil:q('[data-dil]'),kamera:q('[data-kamera]')};
/* nejbližší bod modelu: největší koule kolem kamery, která do modelu nezasahuje, hledá se půlením */
function nejbliz(p){let a=0,b=Math.hypot(p.x-stred[0],p.y-stred[1],p.z-stred[2])+2*velikost;if(!narazi(p,b))return null;while(b-a>1e-4){const c=(a+b)/2;if(narazi(p,c))b=c;else a=c}return(a+b)/2}
const napis=(k,t)=>{ven[k].textContent=t;ven[k].hidden=!t};
return{udaj:t=>napis('udaj',t),celek:(n,r)=>napis('celek',rozmery(n,r)),dil:(n,r)=>napis('dil',n?rozmery(n,r):''),
ukaz(p,{vodor,svis}){for(const k of klic){const[x,,z]=smery[k];q(`[data-k=${k}]`).setAttribute('transform',`rotate(${((vodor-Math.atan2(x,z))*180/Math.PI).toFixed(1)})`)}
 const x=p.x-stred[0],z=p.z-stred[2],d=Math.hypot(x,z),m=OKRAJ/(d+velikost),c=Math.cos(vodor),s=Math.sin(vodor);
 ven.kamera.setAttribute('transform',`translate(${((x*c-z*s)*m).toFixed(2)} ${((x*s+z*c)*m).toFixed(2)})`);
 const v=nejbliz(p);ven.delka.textContent=v===null?'':delka(v);ven.sklon.textContent=sklon(svis)}}}
/* Výběr dílu kliknutím, bez pohnutí myší. Vybere se díl, který je pod ní nejblíž, další kliknutí na stejné místo vybere díl za ním. Kliknutí mimo model výběr zruší.
   Použití: vyber(THREE,{platno,K,dily:()=>[sítě dílů],zmena:díl nebo null=>{}}) */
export function vyber(THREE,{platno,K,dily,zmena}){
const paprsek=new THREE.Raycaster(),bod=new THREE.Vector2(),videl=new THREE.Matrix4(),VULE=3;let dole=null,misto=null,ted=null;
platno.addEventListener('pointerdown',e=>{dole=dole||!e.isPrimary||e.button!==0?null:{x:e.clientX,y:e.clientY}});
platno.addEventListener('pointermove',e=>{if(dole&&Math.hypot(e.clientX-dole.x,e.clientY-dole.y)>VULE)dole=null});
platno.addEventListener('pointercancel',()=>{dole=null});
platno.addEventListener('pointerup',e=>{if(!dole)return;dole=null;const r=platno.getBoundingClientRect();bod.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);K.updateMatrixWorld();paprsek.setFromCamera(bod,K);
 const rada=[...new Set(paprsek.intersectObjects(dily(),false).filter(h=>h.object.visible).map(h=>h.object))],znovu=misto&&videl.equals(K.matrixWorld)&&Math.hypot(e.clientX-misto.x,e.clientY-misto.y)<=VULE;
 ted=rada.length?rada[znovu?(rada.indexOf(ted)+1)%rada.length:0]:null;misto={x:e.clientX,y:e.clientY};videl.copy(K.matrixWorld);zmena(ted)})}
