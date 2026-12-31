// Náhled k otáčení, načítá rabalux-8271-oslo.glb ze stejné složky
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const $=q=>document.querySelector(q),c=$('#p'),chyba=t=>{const e=$('#chyba');e.textContent=t;e.hidden=false};let R;
try{R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})}catch(e){chyba('Tenhle prohlížeč neumí zobrazit 3D.');throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
const S=new THREE.Scene(),K=new THREE.PerspectiveCamera(26,1.6,.02,20),O=new OrbitControls(K,c);O.enableDamping=false;O.minDistance=.15;O.maxDistance=3;O.minAzimuthAngle=-Math.PI/2+.02;O.maxAzimuthAngle=Math.PI/2-.02;
let w=0;const kresli=()=>{if(!w){w=1;requestAnimationFrame(()=>{w=0;R.render(S,K)})}};O.addEventListener('change',kresli);
S.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.62;
{const l=new THREE.DirectionalLight(0xffffff,1.3);l.position.set(-.6,.75,.9);l.target.position.set(0,-.08,.12);l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-.3,right:.3,top:.3,bottom:-.3,near:.2,far:2.5});l.shadow.bias=-.0005;l.shadow.normalBias=.0008;l.shadow.radius=5;S.add(l,l.target)}
{const z=new THREE.Mesh(new THREE.PlaneGeometry(12,12),new THREE.MeshLambertMaterial({color:0xbdb7ae}));z.receiveShadow=true;S.add(z);S.background=new THREE.Color(0xd5cdc2)}
const PO={sikmo:[[-.57,.09,.63],[0,-.075,.13]],predek:[[.015,-.04,.94],[0,-.075,.12]],bok:[[-.82,-.05,.14],[0,-.075,.14]],zespodu:[[-.34,-.5,.52],[0,-.08,.13]]};
function pohled(n){const[a,b]=PO[n];K.position.set(...a);O.target.set(...b);O.update();kresli()}
let sklo=null;const banka=z=>{if(sklo)sklo.visible=z;document.querySelectorAll('[data-b]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.b==='1')===z));kresli()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p)pohled(b.dataset.p);if(b.dataset.b)banka(b.dataset.b==='1')});
new ResizeObserver(()=>{const W=c.clientWidth,H=c.clientHeight;if(W&&H){R.setSize(W,H,false);K.aspect=W/H;K.updateProjectionMatrix();R.render(S,K)}}).observe(c);
pohled('sikmo');
(async()=>{const L=new GLTFLoader(),g=window.GLB_DATA?await L.parseAsync(Uint8Array.from(atob(window.GLB_DATA),x=>x.charCodeAt(0)).buffer,''):await L.loadAsync('rabalux-8271-oslo.glb');
 const M=R.capabilities.getMaxAnisotropy();g.scene.traverse(o=>{if(!o.isMesh)return;const s=o.material.transmission>0;o.castShadow=o.receiveShadow=!s;for(const k of['map','normalMap','roughnessMap','aoMap'])if(o.material[k])o.material[k].anisotropy=M});
 sklo=g.scene.getObjectByName('Sklo');S.add(g.scene);banka(true);await R.compileAsync(S,K);R.render(S,K);window.__hotovo=true;window.__t={R,S,K,O,pohled,banka}})().catch(e=>{chyba('Model se nepodařilo načíst.');console.error(e)});
