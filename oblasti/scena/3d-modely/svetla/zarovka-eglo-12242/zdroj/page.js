// Náhled k otáčení, načítá zarovka-eglo-12242.glb ze stejné složky
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {kolize} from '../../../spolecne/kolize.js';
import {kamera} from '../../../spolecne/kamera.js';
import {svetlo,SMERY} from '../../../spolecne/svetlo.js';
import {planek,vyber} from '../../../spolecne/planek.js';
import {sit} from '../../../spolecne/sit.js';
import {sklo as dveVrstvy} from '../../../../stranka-3d/web/modely.js';
const $=q=>document.querySelector(q),c=$('#p'),chyba=t=>{const e=$('#chyba');e.textContent=t;e.hidden=false};let R;
try{R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})}catch(e){chyba('Tenhle prohlížeč neumí zobrazit 3D.');throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new THREE.Scene(),KOL=kolize(THREE),STRED=[0,-.071,0],VYSKA=.142,hlaska=t=>{const e=$('#hlaska');e.textContent=t;e.hidden=!t};
// síť se dotýká nejnižšího bodu baňky
const SIT=sit(THREE,S,KOL,{stred:[0,-VYSKA,0],ctverec:.01,pocet:20,volno:()=>volno()});
const PLAN=planek($('#planek'),{cislo:1,smery:SMERY,stred:STRED,velikost:VYSKA/2,narazi:(p,r)=>SIT.bez(()=>KOL.koule(p,r))}),{K,pohled,velikost,stav,volno}=kamera(THREE,{platno:c,narazi:(p,r)=>{SIT.postav(p);return KOL.koule(p,r)},site:()=>KOL.dily.map(d=>d.o),zmena:()=>{SIT.postav(K.position);PLAN.ukaz(K.position,stav());hlaska('');kresli()}});
// záře kolem rozsvíceného pásku; v modelu není, GLB ji uložit neumí
const C=new EffectComposer(R,new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:4}));C.addPass(new RenderPass(S,K));C.addPass(new UnrealBloomPass(new THREE.Vector2(1,1),.018,.3,1));C.addPass(new OutputPass());let sviti=false;
const obraz=()=>sviti?C.render():R.render(S,K);let w=0;function kresli(){if(!w){w=1;requestAnimationFrame(()=>{w=0;obraz()})}}
const slunce=svetlo(THREE,RoomEnvironment,R,S,{stred:STRED,rozsah:.1}),den=[slunce.intensity,S.environmentIntensity];
const PO={sikmo:[[-0.075,-0.045,0.181],[0,-0.071,0]],predek:[[0,-0.071,0.191],[0,-0.071,0]],zespodu:[[-0.055,-0.224,0.106],[0,-0.076,0]],patice:[[-0.045,0.042,0.086],[0,-0.016,0]]};
// zhasnutí jen vypne svit pásku a zdroj světla, které jsou v modelu; svítivost v kandelách se pro oko náhledu zeslabí
// pásek svítí sám, proto stín z jeho světla začíná až za ním (nejvzdálenější místo pásku od zdroje je 2,7 cm)
const CITLIVOST=1/900,PASEK=.028;let pas=null,zdroj=null,sila=0,cd=0;
const rozsvit=z=>{sviti=z;if(pas){pas.emissiveIntensity=z?sila:0;zdroj.intensity=z?cd*CITLIVOST:0}S.background=new THREE.Color(z?0x2a221c:0xd5cdc2);{const k=z?.08:1;slunce.intensity=den[0]*k;S.environmentIntensity=den[1]*k}document.querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.s==='1')===z));kresli()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p)pohled(...PO[b.dataset.p]);if(b.dataset.s)rozsvit(b.dataset.s==='1');if(b.id==='sit')prepniSit()});
function prepniSit(){hlaska(SIT.prepni()?'':'Síť teď nejde zobrazit, protože je v jejím místě kamera. Posuň kameru výš nebo níž.');$('#sit').textContent=SIT.vidi()?'Skrýt síť':'Zobrazit síť';PLAN.udaj(SIT.vidi()?'Čtverec sítě: 1 × 1 cm':'');kresli()}
new ResizeObserver(()=>{const W=c.clientWidth,H=c.clientHeight;if(W&&H){R.setSize(W,H,false);C.setPixelRatio(R.getPixelRatio());C.setSize(W,H);velikost(W,H);obraz()}}).observe(c);
pohled(...PO.sikmo);
(async()=>{const L=new GLTFLoader(),g=window.GLB_DATA?await L.parseAsync(Uint8Array.from(atob(window.GLB_DATA),x=>x.charCodeAt(0)).buffer,''):await L.loadAsync('zarovka-eglo-12242.glb');
 const M=R.capabilities.getMaxAnisotropy(),skla=[];g.scene.traverse(o=>{if(o.isPointLight){zdroj=o;cd=o.intensity;o.castShadow=true;o.shadow.mapSize.set(1024,1024);Object.assign(o.shadow.camera,{near:PASEK,far:.5});o.shadow.bias=-.002;o.shadow.normalBias=.0003}if(!o.isMesh)return;if(o.material.name==='LED pasek'){pas=o.material;sila=pas.emissiveIntensity}for(const k of['map','roughnessMap','aoMap','emissiveMap'])if(o.material[k])o.material[k].anisotropy=M;const s=o.material.transmission>0;o.castShadow=o.receiveShadow=!s;KOL.pridej(o);if(s)skla.push(o)});
 S.updateMatrixWorld(true);const V=new Map();for(const o of skla){if(!V.has(o.material))V.set(o.material,dveVrstvy(o.material));const[barva,odlesk]=V.get(o.material),q=new THREE.Mesh(o.geometry,barva);o.material=odlesk;o.renderOrder=3;q.renderOrder=2;o.add(q)}
 S.add(g.scene);PLAN.celek('Žárovka',new THREE.Box3().setFromObject(g.scene,true).getSize(new THREE.Vector3()).toArray());
 const DILY=[];g.scene.traverse(o=>{if(o.isMesh&&!o.parent.isMesh)DILY.push(o)});
 vyber(THREE,{platno:c,K,dily:()=>DILY,zmena:o=>{if(!o)return PLAN.dil();o.geometry.computeBoundingBox();/* o.name má místo mezer podtržítka, název z GLB je v userData */PLAN.dil(o.userData.name,o.geometry.boundingBox.getSize(new THREE.Vector3()).toArray())}});PLAN.ukaz(K.position,stav());rozsvit(false);await R.compileAsync(S,K);R.render(S,K);window.__hotovo=true;window.__t={DILY,R,S,K,C,KOL,SIT,PLAN,stav,PO,pohled,rozsvit,obraz}})().catch(e=>{chyba('Model se nepodařilo načíst.');console.error(e)});
