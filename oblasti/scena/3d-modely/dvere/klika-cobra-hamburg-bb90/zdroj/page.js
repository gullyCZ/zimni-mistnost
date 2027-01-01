// Náhled k otáčení, načítá klika-cobra-hamburg-bb90.glb ze stejné složky
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {kolize} from '../../../spolecne/kolize.js';
const $=q=>document.querySelector(q),c=$('#p'),chyba=t=>{const e=$('#chyba');e.textContent=t;e.hidden=false};let R;
try{R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})}catch(e){chyba('Tenhle prohlížeč neumí zobrazit 3D.');throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
const S=new THREE.Scene(),K=new THREE.PerspectiveCamera(26,1.6,.01,20),O=new OrbitControls(K,c);O.enableDamping=false;O.minDistance=.03;O.maxDistance=1.5;
let w=0;const kresli=()=>{if(!w){w=1;requestAnimationFrame(()=>{w=0;R.render(S,K)})}};
/* kolize všech dílů, šroubováku a kamery: kamera je koule o poloměru KOULE */
const KOULE=.03,KOL=kolize(THREE),smer=new THREE.Vector3(),zkus=new THREE.Vector3(),volno=p=>!KOL.koule(p,KOULE);let chci=0,je=0;
const naMisto=d=>zkus.copy(O.target).addScaledVector(smer,d);
function hlidej(){smer.copy(K.position).sub(O.target);const r=smer.length();if(r<1e-9)return;smer.divideScalar(r);const krok=.001;let d;
 if(Math.abs(r-je)>1e-6&&r<je){/* přiblížení: jede se od místa, kde kamera byla, k prvnímu dotyku */
  d=je;while(d>r&&volno(naMisto(Math.max(r,d-krok))))d=Math.max(r,d-krok);chci=d}
 else{/* oddálení, otočení a posun: kamera drží vzdálenost, kterou si člověk nastavil, a před povrchem uhne dál */
  if(Math.abs(r-je)>1e-6)chci=r;d=chci;while(d<O.maxDistance&&!volno(naMisto(d)))d+=krok}
 K.position.copy(naMisto(d));K.lookAt(O.target);je=K.position.distanceTo(O.target)}
O.addEventListener('change',()=>{hlidej();kresli()});
S.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.62;
{const l=new THREE.DirectionalLight(0xffffff,1.3);l.position.set(-.6,.75,.9);l.target.position.set(.02,-.03,.02);l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-.2,right:.2,top:.2,bottom:-.2,near:.2,far:2.5});l.shadow.bias=-.0003;l.shadow.normalBias=.0003;l.shadow.radius=5;S.add(l,l.target)}
{const l=new THREE.DirectionalLight(0xffffff,1);l.position.set(.6,.6,-.9);S.add(l)}S.background=new THREE.Color(0xd5cdc2);
const PO={sikmo:[[-.3,.13,.47],[.022,-.033,.0]],predek:[[.03,-.033,.62],[.03,-.033,0]],bok:[[-.62,-.02,.06],[0,-.033,0]],zespodu:[[.06,-.25,.2],[.02,-.003,.02]],zezadu:[[.36,.13,-.5],[.022,-.033,-.02]]};
function pohled(n){const[a,b]=PO[n];K.position.set(...a);O.target.set(...b);chci=je=K.position.distanceTo(O.target);O.update();hlidej();kresli()}
/* rozebírání nářadím; stav: 0 složená, 1 červík venku, 2 rukojeť sundaná, 3 oska vytažená. Jde jen popořadě tam i zpátky. Pohyb je jen v náhledu, v modelu animace není. */
const STOUP=.001,ZAVIT=.0071,CAS=[3.8,1.9,2.1],KROK=[.0012,.003,.003];let D=null,stav=0,bezi=false,ruka=null,tah=null,pod=null,mys=[0,0];
const plyn=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
function umisti(s){if(!D)return;const u=Math.min(s,1),v=s-1,w=s-2,a=plyn((u-.15)/.6)*ZAVIT,y=a+plyn((u-.75)/.25)*.018,rz=plyn(v/.6)*.06,rx=plyn((v-.5)/.5)*.045,oz=plyn(w/.7)*.092,ox=-plyn((w-.65)/.35)*.045;
 D.Rukojet.position.set(rx,0,rz);D.Cervik.position.set(-rx,D.c.y-y,D.c.z-rz);D.Cervik.rotation.y=-a/STOUP*2*Math.PI;D.Oska.position.set(ox-rx,0,D.o+oz-rz);
 const n=D.nastroj;n.visible=u>0&&u<1;n.position.set(0,D.c.y-y-(1-plyn(u/.15))*.05,D.c.z);n.rotation.y=D.Cervik.rotation.y;D.koren.updateMatrixWorld(true);n.updateMatrixWorld(true);SVETLO.ruk.value.copy(D.Rukojet.matrixWorld).invert()}
/* imbusový šroubovák, jen pomůcka náhledu: šestihran, dřík a rukojeť, počátek v čele červíku, míří dolů */
function sroubovak(){const g=new THREE.Group(),v=(r,y0,y1,n,m)=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(r,r,y1-y0,n),m);t.position.y=(y0+y1)/2;if(n===6)t.rotation.y=0;t.castShadow=true;g.add(t)},kov=new THREE.MeshStandardMaterial({color:0xb9bcbf,metalness:1,roughness:.3});
 v(.00139,-.03,.0028,6,kov);v(.002,-.05,-.03,24,kov);const p=[[0,-.128],[.005,-.1275],[.0074,-.125],[.0078,-.119],[.0076,-.105],[.0066,-.092],[.0066,-.072],[.0076,-.062],[.0074,-.055],[.0056,-.0515],[.0032,-.05],[0,-.05]].map(q=>new THREE.Vector2(...q)),r=new THREE.Mesh(new THREE.LatheGeometry(p,40),new THREE.MeshStandardMaterial({color:0xc8541c,roughness:.45}));r.castShadow=true;g.add(r);g.visible=false;return g}
const NAR={imbus:{nazev:'Imbusový šroubovák'},rukavice:{nazev:'Pracovní rukavice'}},POP={cervik:['Vyšroubovat červík','Zašroubovat červík'],rukojet:['Sundat rukojeť','Nasadit rukojeť'],oska:['Vytáhnout osku','Zasunout osku']};
/* co jde nářadím na dílu právě teď: [popis, nový stav]; bez stavu je to jen vysvětlení, proč to nejde */
function co(n,d){if(n==='imbus'){if(d!=='cervik')return null;return stav===0?[POP.cervik[0],1]:stav===1?[POP.cervik[1],0]:['Nejdřív nasaď rukojeť']}
 if(d==='cervik')return stav===0?['Na červík vezmi šroubovák']:null;
 if(d==='rukojet')return stav===0?['Nejdřív vyšroubuj červík']:stav===1?[POP.rukojet[0],2]:stav===2?[POP.rukojet[1],1]:['Nejdřív zasuň osku'];
 if(d==='oska')return stav<2?[stav?'Nejdřív sundej rukojeť':'Nejdřív vyšroubuj červík']:stav===2?[POP.oska[0],3]:[POP.oska[1],2];return null}
const muze=n=>{const r=[];for(const d of['oska','rukojet','cervik']){const q=co(n,d);if(q&&q.length>1)r.push(q[0])}return r};
const popisIkony=n=>{const m=muze(n);if(m.length)return m.length>1?m[0]+' nebo '+m[1].toLowerCase():m[0];return n==='imbus'?'Nejdřív '+(stav===3?'zasuň osku a nasaď rukojeť':'nasaď rukojeť'):'Nejdřív vyšroubuj červík'};
const bub=$('#bublina'),vr=$('#vruce');
function bublina(t,x,y){bub.hidden=!t;if(!t)return;bub.textContent=t;const w=bub.offsetWidth;bub.style.left=Math.max(6,Math.min(innerWidth-w-6,x-w/2))+'px';bub.style.top=Math.max(6,y-bub.offsetHeight-16)+'px'}
function ukaz(){document.querySelectorAll('[data-n]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.n===ruka);b.setAttribute('aria-label',NAR[b.dataset.n].nazev+': '+popisIkony(b.dataset.n))});if(ruka)vr.innerHTML=$(`[data-n=${ruka}]`).innerHTML;kurzor();
 $('#rada').textContent=['Vezmi šroubovák a vyšroubuj červík. Je zespodu na krku rukojeti.','Červík je venku. Rukavicí sundej rukojeť, nebo červík zašroubuj zpátky.','Rukavicí vytáhni osku, nebo nasaď rukojeť zpátky.','Klika je rozebraná. Zpátky začni oskou.'][stav]}
/* nářadí v ruce je vidět jen nad scénou, tam nahrazuje kurzor; jinde je kurzor obyčejný */
const nadScenou=()=>document.elementFromPoint(...mys)===c;
function kurzor(){const v=!!ruka&&!bezi&&nadScenou();c.style.cursor=v?'none':'';if(!bezi)vr.hidden=!v}
const posunVr=(x,y)=>{vr.style.left=x+'px';vr.style.top=y+'px'};
/* světlo v otvorech: díl zasunutý do krku, závitového otvoru nebo růžice dostane jen tolik světla, kolik k němu otvorem projde.
   Poloha se bere v souřadnicích rukojeti (štít stojí), takže to platí i při vysouvání. Rozměry v metrech odpovídají modelu. */
const SVETLO={ruk:{value:new THREE.Matrix4()}};
function zastin(m){m.onBeforeCompile=s=>{s.uniforms.ruk=SVETLO.ruk;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSv;').replace('#include <project_vertex>','#include <project_vertex>\nvSv=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vSv;uniform mat4 ruk;
float kruh(float r,float h,float e){return r*r/(r*r+h*h+e*e);}
float svetlo(){vec3 p=(ruk*vec4(vSv,1.)).xyz*1000.,q=vSv*1000.;float v=1.;vec2 o=vec2(p.x,p.z-13.05);float h=10.4+p.y;
 if(max(abs(p.x),abs(p.y))<4.7&&p.z>1.5&&p.z<41.){float ustim=.5*kruh(1.2,p.z-1.5,0.),dirou=p.y<0.?kruh(3.07,h,1.6*max(0.,length(o)-1.)):0.;v=max(ustim,dirou)+.015;}
 else if(length(o)<3.07&&p.y<0.&&h>0.)v=kruh(3.07,h,0.);
 if(length(q.xy)<10.1&&q.z>0.&&q.z<9.6)v*=kruh(10.1,min(q.z,9.6-q.z),0.)*.75+.25;
 return v;}`).replace('#include <aomap_fragment>','#include <aomap_fragment>\n{float sv=svetlo();reflectedLight.indirectDiffuse*=sv;reflectedLight.indirectSpecular*=sv;reflectedLight.directDiffuse*=sv;reflectedLight.directSpecular*=sv;}')}}
const ray=new THREE.Raycaster(),V2=new THREE.Vector2(),bodS=new THREE.Vector3();
const naObr=p=>{const r=c.getBoundingClientRect();bodS.copy(p).project(K);return[r.left+(bodS.x+1)/2*r.width,r.top+(1-bodS.y)/2*r.height]};
function dil(x,y){const r=c.getBoundingClientRect();if(!D||x<r.left||x>r.right||y<r.top||y>r.bottom)return null;const m=[D.Stit,D.Rukojet,D.Cervik,D.Oska],kdo=o=>o===D.Cervik?'cervik':o===D.Oska?'oska':o===D.Rukojet?'rukojet':'stit',vid=(px,py)=>{V2.set((px-r.left)/r.width*2-1,1-(py-r.top)/r.height*2);ray.setFromCamera(V2,K);const h=ray.intersectObjects(m,false)[0];return h?kdo(h.object):null};
 const st=naObr(D.Cervik.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,stav?.003:0,0))); /* červík je malý, stačí trefit se k němu */
 if(ruka==='imbus'&&Math.hypot(st[0]-x,st[1]-y)<26&&vid(...st)==='cervik')return'cervik';const d=vid(x,y);
 if(ruka==='rukavice'&&stav>=2&&d!=='oska')for(const[a,b]of[[10,0],[-10,0],[0,10],[0,-10]])if(vid(x+a,y+b)==='oska')return'oska';return d==='stit'?null:d}
function zvyrazni(d){if(d===pod)return;pod=d;const j={cervik:'Cervik',rukojet:'Rukojet',oska:'Oska'};for(const k in j)D[j[k]].material.emissive.setHex(k===d?0x3a2408:0);kresli()}
function najed(x,y){if(!ruka||bezi){if(D)zvyrazni(null);return}const d=dil(x,y),q=d&&co(ruka,d);zvyrazni(q&&q.length>1?d:null);bublina(q?q[0]:'',x,y-18)}
function pouzij(x,y){if(!ruka||bezi)return;const d=dil(x,y),q=d&&co(ruka,d);if(q&&q.length>1)udelej(q[1],d);else if(q)bublina(q[0],x,y-18)}
function udelej(k,d){const z=stav,i=Math.min(z,k),dl=CAS[i]*1000,t0=performance.now(),kotva=new THREE.Vector3();bezi=true;zvyrazni(null);bublina('');vr.classList.add('drzi');kurzor();vr.hidden=ruka==='imbus';
 const f=t=>{let u=Math.min(1,Math.max(0,(t-t0)/dl));const v=KOL.draha(umisti,stav,z+(k-z)*u,KROK[i]);stav=v.s;if(v.naraz){narazil(v.naraz,z);return}hlidej();R.render(S,K);if(ruka==='rukavice'){const o=d==='oska'?D.Oska:D.Rukojet;posunVr(...naObr(o.localToWorld(d==='oska'?kotva.set(0,0,-.006):kotva.set(0,0,.055))))}
  if(u<1)requestAnimationFrame(f);else{stav=k;umisti(k);bezi=false;vr.classList.remove('drzi');ukaz();posunVr(...mys);kresli()}};requestAnimationFrame(f)}
/* dráhy jsou volné, takže sem se dojde jen při chybě: díl zůstane na dotyku, řekne se to a vrátí se, odkud vyšel */
const JMENO={Stit:'štít',Rukojet:'rukojeť',Cervik:'červík',Oska:'oska'};
function narazil(p,zpet){const j=o=>JMENO[o.name]||'šroubovák';bublina('Dál to nejde: '+j(p[0])+' a '+j(p[1])+' se dotýkají',...mys);R.render(S,K);setTimeout(()=>{KOL.draha(umisti,stav,zpet,.002);stav=zpet;umisti(stav);bezi=false;vr.classList.remove('drzi');ukaz();hlidej();kresli()},1500)}
const odloz=()=>{ruka=null;bublina('');if(D)zvyrazni(null);ukaz()};
document.querySelectorAll('[data-n]').forEach(b=>{const n=b.dataset.n,nad=()=>{if(tah||bezi)return;const r=b.getBoundingClientRect();bublina(popisIkony(n),r.left+r.width/2,r.top+6)};
 b.addEventListener('pointerenter',nad);b.addEventListener('focus',nad);b.addEventListener('pointerleave',()=>{if(!tah)bublina('')});b.addEventListener('blur',()=>bublina(''));
 b.addEventListener('pointerdown',e=>{if(bezi||e.button)return;e.preventDefault();tah={n,mel:ruka===n,x:e.clientX,y:e.clientY};ruka=n;ukaz();mys=[e.clientX,e.clientY];posunVr(...mys)});
 b.addEventListener('click',e=>{if(e.detail||bezi)return;const q=['cervik','rukojet','oska'].map(d=>[co(n,d),d]).filter(a=>a[0]&&a[0].length>1);if(q.length){ruka=n;ukaz();const[a,d]=q[q.length-1];udelej(a[1],d)}})});
addEventListener('pointermove',e=>{mys=[e.clientX,e.clientY];if(!ruka||bezi)return;posunVr(...mys);kurzor();if(tah||(e.target===c&&!e.buttons))najed(...mys);else if(e.buttons)bublina('')});
addEventListener('blur',()=>{if(!bezi)vr.hidden=true});document.addEventListener('mouseleave',()=>{mys=[-1,-1];if(!bezi)vr.hidden=true});
addEventListener('pointerup',e=>{if(!tah)return;const t=tah;tah=null;if(Math.hypot(e.clientX-t.x,e.clientY-t.y)<8){if(t.mel)odloz();return}pouzij(e.clientX,e.clientY)});addEventListener('pointercancel',()=>{tah=null});
let dolu=null;c.addEventListener('pointerdown',e=>{dolu=[e.clientX,e.clientY]});c.addEventListener('pointerup',e=>{if(dolu&&!tah&&Math.hypot(e.clientX-dolu[0],e.clientY-dolu[1])<6){if(e.pointerType!=='mouse')posunVr(e.clientX,e.clientY);pouzij(e.clientX,e.clientY)}dolu=null});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!bezi)odloz()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.p)pohled(b.dataset.p)});
new ResizeObserver(()=>{const W=c.clientWidth,H=c.clientHeight;if(W&&H){R.setSize(W,H,false);K.aspect=W/H;K.updateProjectionMatrix();R.render(S,K)}}).observe(c);
pohled('sikmo');
(async()=>{const L=new GLTFLoader(),g=window.GLB_DATA?await L.parseAsync(Uint8Array.from(atob(window.GLB_DATA),x=>x.charCodeAt(0)).buffer,''):await L.loadAsync('klika-cobra-hamburg-bb90.glb');
 const M=R.capabilities.getMaxAnisotropy();g.scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;for(const k of['map','normalMap','roughnessMap','metalnessMap','aoMap'])if(o.material[k])o.material[k].anisotropy=M});
 S.add(g.scene);{const u=n=>g.scene.getObjectByName(n);D={koren:g.scene,Stit:u('Stit'),Rukojet:u('Rukojet'),Cervik:u('Cervik'),Oska:u('Oska'),nastroj:sroubovak()};D.c=D.Cervik.position.clone();D.o=D.Oska.position.z;for(const n of['Stit','Rukojet','Cervik','Oska'])D[n].material=D[n].material.clone();zastin(D.Oska.material);zastin(D.Cervik.material);S.add(D.nastroj)}umisti(0);for(const n of['Stit','Rukojet','Cervik','Oska'])KOL.pridej(D[n]);D.nastroj.traverse(o=>{if(o.isMesh)KOL.pridej(o,()=>D.nastroj.visible,D.nastroj)});hlidej();ukaz();await R.compileAsync(S,K);R.render(S,K);window.__hotovo=true;window.__t={R,S,K,O,pohled,volno,KOL,umisti,sitTroj:THREE.Triangle,skok:n=>{stav=n;umisti(n);hlidej();ukaz()},stav:()=>stav,naObr,D,bezi:()=>bezi}})().catch(e=>{chyba('Model se nepodařilo načíst.');console.error(e)});
