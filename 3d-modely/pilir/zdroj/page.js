import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {kamna} from '../../kamna/zdroj/kamna.js';
import {pilir,P} from './pilir.js';
import D from './data.js';
const $=q=>document.querySelector(q),c=$('#p');let R;
try{R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})}catch(e){$('#chyba').hidden=false;throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setClearColor(0xdedad4);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
const S=new THREE.Scene(),K=new THREE.PerspectiveCamera(30,1.6,.05,40),O=new OrbitControls(K,c);O.enableDamping=false;O.minDistance=.4;O.maxDistance=9;O.maxPolarAngle=1.75;
let w=0;const kresli=()=>{if(!w){w=1;requestAnimationFrame(()=>{w=0;R.render(S,K)})}};O.addEventListener('change',kresli);
const env=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const q=c.getContext('2d'),g=q.createLinearGradient(0,0,0,512);[[0,'#c9c9c8'],[.3,'#b2b2b1'],[.47,'#a2a2a1'],[.56,'#8a8a89'],[.75,'#646362'],[1,'#4a4948']].forEach(([p,b])=>g.addColorStop(p,b));q.fillStyle=g;q.fillRect(0,0,1024,512);q.filter='blur(22px)';q.fillStyle='rgba(255,255,255,.7)';q.fillRect(90,60,130,210);q.fillRect(610,50,120,220);q.fillStyle='rgba(20,18,16,.45)';q.fillRect(330,120,90,230);q.fillRect(840,150,100,200);const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;return new THREE.PMREMGenerator(R).fromEquirectangular(t).texture})();
S.add(new THREE.HemisphereLight(0xffffff,0xc4bcb2,2.0));{const l=new THREE.DirectionalLight(0xffffff,2.1);l.position.set(1.5,4.6,2.9);l.target.position.set(-.25,1,.3);l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-1.7,right:1.7,top:1.9,bottom:-1.7,near:.5,far:8});l.shadow.bias=-.0006;l.shadow.normalBias=.006;l.shadow.radius=9;S.add(l,l.target)}
/* střed náhledu je mezi pilířem a kamny */
const V=new THREE.Group();V.position.x=2.34;S.add(V);const G=pilir(D,env,()=>{kresli()});V.add(G);
const M=kamna(env),OH=M.userData.ohen;M.position.set(-P.kamna.x/100,0,P.kamna.odZdi/100);V.add(M);
{const z=new THREE.Mesh(new THREE.PlaneGeometry(14,14),new THREE.ShadowMaterial({opacity:.16}));z.rotation.x=-Math.PI/2;z.position.y=-.0005;z.receiveShadow=true;S.add(z);
 const st=(x,z,sx,sz)=>{const k=document.createElement('canvas');k.width=k.height=256;const q=k.getContext('2d');q.filter='blur(14px)';q.fillStyle='rgba(0,0,0,.6)';q.fillRect(44,44,168,168);const o=new THREE.Mesh(new THREE.PlaneGeometry(sx,sz),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(k),transparent:true,depthWrite:false}));o.rotation.x=-Math.PI/2;o.position.set(x,.0004+x*1e-4*0,z);V.add(o)};
 st(-(P.licna+P.zed)/200,.25,.58,.78);st(-P.kamna.x/100,P.kamna.odZdi/100+.195,.72,.62)}
R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;
const klid=matchMedia('(prefers-reduced-motion: reduce)').matches;let smy=0;OH.cas(3,R);
function hor(t){smy=0;if(document.hidden)return;OH.cas(t/1000,R);R.render(S,K);if(!klid)smy=requestAnimationFrame(hor)}
const zapal=()=>{if(!smy&&!document.hidden)smy=requestAnimationFrame(hor)};document.addEventListener('visibilitychange',zapal);
const PO={sikmo:[[2.5,1.7,5.0],[-.02,1.2,.45]],predek:[[-.02,1.3,5.6],[-.02,1.18,.3]],zboku:[[5.5,1.4,.62],[0,1.18,.55]],shora:[[2.3,5.0,4.1],[0,1.22,.45]],nahore:[[1.55,1.75,2.35],[-.02,1.93,.33]],dole:[[1.5,1.05,2.75],[.1,.62,.35]]};
function pohled(n){const[a,b]=PO[n],k=K.aspect<1?1.18:1,t=new THREE.Vector3(...b);K.position.set(...a).sub(t).multiplyScalar(k).add(t);O.target.copy(t);O.update();kresli()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p)pohled(b.dataset.p);if(b.dataset.b)barva(b.dataset.b)});
function barva(b){G.userData.trubka(b);document.querySelectorAll('[data-b]').forEach(q=>q.setAttribute('aria-pressed',q.dataset.b===b));kresli()}
$('#vl').addEventListener('input',e=>barva(e.target.value));
new ResizeObserver(()=>{const W=c.clientWidth,H=c.clientHeight;if(W&&H){R.setSize(W,H,false);K.aspect=W/H;K.updateProjectionMatrix();R.render(S,K)}}).observe(c);
pohled('sikmo');zapal();window.__t={K,O,pohled,G,M,S,THREE,R,P};
