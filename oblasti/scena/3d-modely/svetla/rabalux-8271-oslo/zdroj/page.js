import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {oslo,ID} from './rabalux-8271-oslo.js';
import kov from './kov.jpg';
import hrana from './hrana.jpg';
const $=q=>document.querySelector(q),c=$('#p');let R;
try{R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})}catch(e){$('#chyba').hidden=false;throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setClearColor(0xdedad4);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
const S=new THREE.Scene(),K=new THREE.PerspectiveCamera(26,1.6,.02,20),O=new OrbitControls(K,c);O.enableDamping=false;O.minDistance=.15;O.maxDistance=3;O.minAzimuthAngle=.02;O.maxAzimuthAngle=Math.PI-.02;
let w=0;const kresli=()=>{if(!w){w=1;requestAnimationFrame(()=>{w=0;R.render(S,K)})}};O.addEventListener('change',kresli);
/* stejná síla světla jako ve scéně */
S.add(new THREE.HemisphereLight(0xfff6ec,0x5a4a40,1.25));{const l=new THREE.DirectionalLight(0xffffff,1.15);l.position.set(.9,.75,.6);l.target.position.set(.12,.13,0);l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-.3,right:.3,top:.3,bottom:-.3,near:.2,far:2.5});l.shadow.bias=-.0005;l.shadow.normalBias=.0008;l.shadow.radius=5;S.add(l,l.target)}
const TL=new THREE.TextureLoader(new THREE.LoadingManager(()=>{kresli();window.__hotovo=true})),tex=u=>{const t=TL.load(u);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();return t};
const G=new THREE.Group();G.userData.model=ID;G.rotation.x=-Math.PI/2;S.add(G);
for(const[g,m,v]of oslo(tex(kov),tex(hrana)).dily){const o=new THREE.Mesh(g,m);o.userData.v=v;if(v==='banka')o.renderOrder=3;else if(m.isShaderMaterial)o.renderOrder=2;o.castShadow=o.receiveShadow=!m.isShaderMaterial&&v==='teleso';G.add(o)}
{const z=new THREE.Mesh(new THREE.PlaneGeometry(6,6),new THREE.ShadowMaterial({opacity:.34}));z.rotation.y=Math.PI/2;z.receiveShadow=true;S.add(z)}
/* výchozí stav jako ve scéně: bez baňky, žárovka EGLO; EGLO se pod baňku nevejde */
const stav={banka:false,zarovka:'eglo'};
function vse(){for(const o of G.children){const v=o.userData.v;o.visible=v==='teleso'||(v==='banka'?stav.banka:v===stav.zarovka)}
 document.querySelectorAll('[data-b]').forEach(b=>{b.setAttribute('aria-pressed',(b.dataset.b==='1')===stav.banka);b.disabled=b.dataset.b==='1'&&stav.zarovka==='eglo'});document.querySelectorAll('[data-z]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.z===stav.zarovka));kresli()}
const PO={sikmo:[[.72,.33,.62],[.125,.128,0]],predek:[[1.05,.15,0.02],[.12,.13,0]],bok:[[.14,.14,.95],[.14,.13,0]],zespodu:[[.55,-.42,.42],[.14,.12,0]]};
function pohled(n){const[a,b]=PO[n];K.position.set(...a);O.target.set(...b);O.update();kresli()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.p)pohled(d.p);if(d.b){stav.banka=d.b==='1';vse()}if(d.z){stav.zarovka=d.z;if(d.z==='eglo')stav.banka=false;vse()}});
new ResizeObserver(()=>{const W=c.clientWidth,H=c.clientHeight;if(W&&H){R.setSize(W,H,false);K.aspect=W/H;K.updateProjectionMatrix();R.render(S,K)}}).observe(c);
pohled('sikmo');vse();window.__t={K,O,G,THREE,pohled,stav,vse};
