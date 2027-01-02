// Náhled k otáčení, načítá rabalux-8271-oslo.glb ze stejné složky
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {kolize} from '../../../spolecne/kolize.js';
import {kamera,KOULE} from '../../../spolecne/kamera.js';
import {svetlo,SMERY} from '../../../spolecne/svetlo.js';
import {planek,vyber} from '../../../spolecne/planek.js';
import {sit} from '../../../spolecne/sit.js';
import {lista,pohledy,sitove,naradi} from '../../../spolecne/lista.js';
import {sklo as dveVrstvy} from '../../../../stranka-3d/web/modely.js';
const $=q=>document.querySelector(q),c=$('#p'),chyba=t=>{const e=$('#chyba');e.textContent=t;e.hidden=false};let R;
try{R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})}catch(e){chyba('Tenhle prohlížeč neumí zobrazit 3D.');throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new THREE.Scene(),KOL=kolize(THREE),hlaska=t=>{const e=$('#hlaska');e.textContent=t;e.hidden=!t};S.background=new THREE.Color(0xd5cdc2);
svetlo(THREE,RoomEnvironment,R,S,{stred:[0,-.08,.12],rozsah:.3});
// zeď se při kreslení odsune o zlomek hloubky dozadu, aby přes ni byla vidět síť, která na ní leží
const zed=new THREE.Mesh(new THREE.PlaneGeometry(12,12),new THREE.MeshLambertMaterial({color:0xbdb7ae,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:4}));zed.receiveShadow=true;S.add(zed);
// podlaha sítě je 3 cm pod světlem, aby baňka při sundávání měla kam sjet, a sahá až před sundanou baňku
const PODLAHA=-.235,SIT=sit(THREE,S,KOL,{stred:[0,PODLAHA,.25],ctverec:.01,pocet:50,volno:()=>volno()});
const narazi=(p,r)=>{SIT.postav(p);return p.z<r||KOL.koule(p,r)},PLAN=planek($('#planek'),{cislo:1,smery:SMERY,stred:[0,-.0725,.14],velikost:.14,narazi:(p,r)=>SIT.bez(()=>KOL.koule(p,r))});
const {K,pohled,velikost,stav,volno}=kamera(THREE,{platno:c,narazi,site:()=>[zed,...KOL.dily.map(d=>d.o)],zmena:()=>{SIT.postav(K.position);PLAN.ukaz(K.position,stav());hlaska('');kresli()}});
let w=0;function kresli(){if(!w){w=1;requestAnimationFrame(()=>{w=0;R.render(S,K)})}}
/* Sundání baňky: 0 nasazená, 1 pootočená o šestinu otáčky, výřezy v lemu jsou u úchytek, 2 sjetá pod klobouk, 3 vpředu před světlem, kde ji klobouk nezakrývá z žádné strany, 4 postavená na lemu dnem vzhůru, protože dno má vypouklé.
   Pohyb je jen v náhledu, v modelu animace není */
const OTOC=Math.PI/3,SJED=.018,PRED=.22,CAS=[.8,.5,1,1.3],KROK=.01,plyn=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};let banka=null,B=null,kde=0;
const osaY=new THREE.Vector3(0,1,0),osaX=new THREE.Vector3(1,0,0),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),bod=new THREE.Vector3();
function umisti(s){kde=s;const[a,b,d,e]=[0,1,2,3].map(i=>plyn(s-i)),u=e*Math.PI,pul=v=>B.r*Math.abs(Math.sin(v))+B.h*Math.abs(Math.cos(v)),dole=B.s.y-SJED,mezera=dole-pul(0)-PODLAHA;
 banka.quaternion.multiplyQuaternions(q1.setFromAxisAngle(osaX,u),q2.setFromAxisAngle(osaY,a*OTOC));bod.set(B.s.x,e?PODLAHA+pul(u)+mezera*(1-e):B.s.y-b*SJED,B.s.z+d*PRED);
 banka.position.copy(B.s).negate().applyQuaternion(banka.quaternion).add(bod);banka.updateMatrixWorld(true)}
const kameraStoji=()=>KOL.koule(K.position,KOULE);
/* dojede po dráze, kam až to jde, vrátí, co stálo v cestě */
function dojed(kam){while(kde!==kam){const z=kde,n=Math.abs(kam-z)<=KROK?kam:z+Math.sign(kam-z)*KROK,v=KOL.draha(umisti,z,n,KROK);if(v.naraz)return v.naraz;if(kameraStoji()){let a=z,b=n;for(let i=0;i<14;i++){const m=(a+b)/2;umisti(m);if(kameraStoji())b=m;else a=m}umisti(a);return'kamera'}}return null}
const snimek=()=>new Promise(requestAnimationFrame),cekej=t=>new Promise(f=>setTimeout(f,t));
async function presun(cil,posun){const smer=Math.sign(cil-kde);let t0=performance.now();while(kde!==cil){const t=await snimek(),f=Math.min(3,Math.floor(smer>0?kde:Math.ceil(kde)-1)),dt=Math.min(.05,Math.max(0,(t-t0)/1000));t0=t;const k=kde+smer*dt/CAS[Math.max(0,f)],v=dojed(smer>0?Math.min(cil,k):Math.max(cil,k));PLAN.ukaz(K.position,stav());R.render(S,K);posun(bod);if(v)return v}return null}
async function hyb(cil,posun){const zpet=kde,v=await presun(cil,posun);if(!v)return;hlaska(v==='kamera'?'Baňka dál nemůže, v cestě jí stojí kamera. Vrací se zpátky.':'Baňka dál nemůže, něčeho se dotýká. Vrací se zpátky.');await cekej(1500);await presun(zpet,posun)}
const sundavani=(n,o)=>o!==banka?null:kde>0?['Nasadit baňku',p=>hyb(0,p)]:['Sundat baňku',p=>hyb(4,p)];
new ResizeObserver(()=>{const W=c.clientWidth,H=c.clientHeight;if(W&&H){R.setSize(W,H,false);velikost(W,H);R.render(S,K)}}).observe(c);
(async()=>{const L=new GLTFLoader(),g=window.GLB_DATA?await L.parseAsync(Uint8Array.from(atob(window.GLB_DATA),x=>x.charCodeAt(0)).buffer,''):await L.loadAsync('rabalux-8271-oslo.glb');
 const M=R.capabilities.getMaxAnisotropy(),DILY=[],drzi={};g.scene.traverse(o=>{if(o.isMesh)DILY.push(o)});S.add(g.scene);
 for(const o of DILY){const s=o.material.transmission>0;o.castShadow=o.receiveShadow=!s;for(const k of['map','normalMap','roughnessMap','aoMap'])if(o.material[k])o.material[k].anisotropy=M;
  KOL.pridej(o,undefined,s?null:drzi);if(!s)continue;banka=o;const[barva,odlesk]=dveVrstvy(o.material),q=new THREE.Mesh(o.geometry,barva);o.material=odlesk;o.renderOrder=3;q.renderOrder=2;o.add(q)}
 const rozmer=b=>b.getSize(new THREE.Vector3()).toArray();{banka.geometry.computeBoundingBox();const b=banka.geometry.boundingBox,v=b.getSize(new THREE.Vector3()),s=b.getCenter(new THREE.Vector3());s.x=0;s.z=.16;B={s,r:Math.max(v.x,v.z)/2,h:v.y/2}}umisti(0);
 PLAN.celek('Světlo',rozmer(new THREE.Box3().setFromObject(g.scene,true)));
 const N=naradi(THREE,{platno:c,K,nastroje:['rukavice'],dily:()=>DILY,co:sundavani});
 vyber(THREE,{platno:c,K,dily:()=>DILY,zmena:o=>{if(N.drzi())return;if(!o)return PLAN.dil();o.geometry.computeBoundingBox();PLAN.dil(o.userData.name,rozmer(o.geometry.boundingBox))}});
 const PO=pohledy(THREE,{K,pohled,narazi:p=>narazi(p,KOULE),dily:()=>DILY,nejde:['Zezadu']});
 lista($('#lista'),[{nazev:'Pohled',tlacitka:PO},{nazev:'Síť',tlacitka:sitove({SIT,PLAN,popis:'Čtverec sítě: 1 × 1 cm',hlaska,kresli,smi:()=>!N.bezi()})},{nazev:'Nářadí',tlacitka:N.tlacitka}]);
 PO[0].akce();await R.compileAsync(S,K);R.render(S,K);window.__hotovo=true;window.__t={DILY,R,S,K,KOL,SIT,PLAN,N,stav,pohled,umisti,dojed,kde:()=>kde,banka}})().catch(e=>{chyba('Model se nepodařilo načíst.');console.error(e)});
