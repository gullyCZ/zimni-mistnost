// Náhled k otáčení, načítá zarovka-eglo-12242.glb ze stejné složky
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const $=q=>document.querySelector(q),c=$('#p'),chyba=t=>{const e=$('#chyba');e.textContent=t;e.hidden=false};let R;
try{R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})}catch(e){chyba('Tenhle prohlížeč neumí zobrazit 3D.');throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new THREE.Scene(),K=new THREE.PerspectiveCamera(26,1.6,.005,20),O=new OrbitControls(K,c);O.enableDamping=false;O.minDistance=.05;O.maxDistance=1.5;
// záře kolem rozsvíceného pásku; v modelu není, GLB ji uložit neumí
const C=new EffectComposer(R,new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:4}));C.addPass(new RenderPass(S,K));C.addPass(new UnrealBloomPass(new THREE.Vector2(1,1),.018,.3,1));C.addPass(new OutputPass());let sviti=false;
const obraz=()=>sviti?C.render():R.render(S,K);let w=0;const kresli=()=>{if(!w){w=1;requestAnimationFrame(()=>{w=0;obraz()})}};O.addEventListener('change',kresli);
S.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.02).texture;
const slunce=new THREE.DirectionalLight(0xffffff,1.1);slunce.position.set(-.6,.75,.9);S.add(slunce);S.environmentRotation.y=1.9;
const PO={sikmo:[[-.15,-.02,.36],[0,-.071,0]],predek:[[0,-.071,.38],[0,-.071,0]],zespodu:[[-.11,-.37,.21],[0,-.076,0]],patice:[[-.09,.1,.17],[0,-.016,0]]};
function pohled(n){const[a,b]=PO[n];K.position.set(...a);O.target.set(...b);O.update();kresli()}
// zhasnutí jen vypne svit pásku a zdroj světla, které jsou v modelu; svítivost v kandelách se pro oko náhledu zeslabí
const CITLIVOST=1/900;let pas=null,zdroj=null,sila=0,cd=0;
const rozsvit=z=>{sviti=z;if(pas){pas.emissiveIntensity=z?sila:0;zdroj.intensity=z?cd*CITLIVOST:0}S.background=new THREE.Color(z?0x2a221c:0xd5cdc2);S.environmentIntensity=z?.05:.62;slunce.intensity=z?.08:1.1;document.querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.s==='1')===z));kresli()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p)pohled(b.dataset.p);if(b.dataset.s)rozsvit(b.dataset.s==='1')});
new ResizeObserver(()=>{const W=c.clientWidth,H=c.clientHeight;if(W&&H){R.setSize(W,H,false);C.setPixelRatio(R.getPixelRatio());C.setSize(W,H);K.aspect=W/H;K.updateProjectionMatrix();obraz()}}).observe(c);
pohled('sikmo');
(async()=>{const L=new GLTFLoader(),g=window.GLB_DATA?await L.parseAsync(Uint8Array.from(atob(window.GLB_DATA),x=>x.charCodeAt(0)).buffer,''):await L.loadAsync('zarovka-eglo-12242.glb');
 const M=R.capabilities.getMaxAnisotropy();g.scene.traverse(o=>{if(o.isPointLight){zdroj=o;cd=o.intensity}if(!o.isMesh)return;if(o.material.name==='LED pasek'){pas=o.material;sila=pas.emissiveIntensity}for(const k of['map','roughnessMap','aoMap','emissiveMap'])if(o.material[k])o.material[k].anisotropy=M});
 S.add(g.scene);rozsvit(false);await R.compileAsync(S,K);R.render(S,K);window.__hotovo=true;window.__t={R,S,K,O,C,pohled,rozsvit,obraz}})().catch(e=>{chyba('Model se nepodařilo načíst.');console.error(e)});
