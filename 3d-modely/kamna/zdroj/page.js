import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {kamna} from './kamna.js';
const $=q=>document.querySelector(q),c=$('#p');let R;
try{R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})}catch(e){$('#chyba').hidden=false;throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setClearColor(0xdedad4);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
const S=new THREE.Scene(),K=new THREE.PerspectiveCamera(26,1.6,.05,30),O=new OrbitControls(K,c);O.enableDamping=false;O.minDistance=.35;O.maxDistance=6;O.maxPolarAngle=1.62;
let w=0;const kresli=()=>{if(!w){w=1;requestAnimationFrame(()=>{w=0;R.render(S,K)})}};O.addEventListener('change',kresli);
const env=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const q=c.getContext('2d'),g=q.createLinearGradient(0,0,0,512);[[0,'#c9c9c8'],[.3,'#b2b2b1'],[.47,'#a2a2a1'],[.56,'#8a8a89'],[.75,'#646362'],[1,'#4a4948']].forEach(([p,b])=>g.addColorStop(p,b));q.fillStyle=g;q.fillRect(0,0,1024,512);q.filter='blur(22px)';q.fillStyle='rgba(255,255,255,.7)';q.fillRect(90,60,130,210);q.fillRect(610,50,120,220);q.fillStyle='rgba(20,18,16,.45)';q.fillRect(330,120,90,230);q.fillRect(840,150,100,200);const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;return new THREE.PMREMGenerator(R).fromEquirectangular(t).texture})();
S.add(new THREE.HemisphereLight(0xffffff,0x8d8881,1.15));{const l=new THREE.DirectionalLight(0xffffff,1.9);l.position.set(.95,2.9,2.0);l.target.position.set(0,.45,.2);l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-.9,right:.9,top:.9,bottom:-.9,near:.5,far:5});l.shadow.bias=-.0006;l.shadow.normalBias=.0012;l.shadow.radius=5;S.add(l,l.target);const m=new THREE.DirectionalLight(0xffffff,.85);m.position.set(-.8,.9,2.4);S.add(m)}
const M=kamna(env),OH=M.userData.ohen;S.add(M);
/* oheň: běží jen když hoří a stránka je vidět, stíny se přepočítají jen po posunutí dílu */
R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;
{const z=new THREE.Mesh(new THREE.PlaneGeometry(4,4),OH.zem);z.rotation.x=-Math.PI/2;z.position.y=.001;S.add(z)}
const klid=matchMedia('(prefers-reduced-motion: reduce)').matches;let smy=0;OH.cas(3,R);
function hor(t){smy=0;if(!OH.hori()||document.hidden)return;OH.cas(t/1000,R);R.render(S,K);if(!klid)smy=requestAnimationFrame(hor)}
const zapal=()=>{if(!smy&&OH.hori()&&!document.hidden)smy=requestAnimationFrame(hor)};document.addEventListener('visibilitychange',zapal);
{const z=new THREE.Mesh(new THREE.PlaneGeometry(12,12),new THREE.ShadowMaterial({opacity:.3}));z.rotation.x=-Math.PI/2;z.position.y=-.0005;z.receiveShadow=true;S.add(z);
 const k=document.createElement('canvas');k.width=k.height=256;const q=k.getContext('2d');q.filter='blur(16px)';q.fillStyle='rgba(0,0,0,.6)';q.fillRect(48,48,160,160);const o=new THREE.Mesh(new THREE.PlaneGeometry(.72,.62),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(k),transparent:true,depthWrite:false}));o.rotation.x=-Math.PI/2;o.position.set(0,.0004,.195);S.add(o)}
const PO={sikmo:[[1.32,.92,2.33],[0,.475,.2]],predek:[[0,.6,2.75],[0,.485,.2]],shora:[[1.25,2.1,2.1],[0,.5,.2]],zbok:[[2.7,.7,.2],[0,.485,.2]],zezadu:[[-1.5,1.1,-2.3],[0,.47,.2]],blizko:[[.42,.75,1.45],[0,.5,.38]]};
function pohled(n){const[a,b]=PO[n],k=K.aspect<1?1.12:1,t=new THREE.Vector3(...b);K.up.set(0,1,0);K.position.set(...a).sub(t).multiplyScalar(k).add(t);O.target.copy(t);O.update();kresli()}
/* otevírání je plynulé, posuvník i tlačítko */
for(const[id,f]of[['dv',M.userData.dvirka],['po',M.userData.popelnik]]){const r=$('#'+id),o=$('#'+id+'o');r.addEventListener('input',()=>{f(+r.value);OH.cas(performance.now()/1000,R);R.shadowMap.needsUpdate=true;o.textContent=r.value+(id==='dv'?'°':' cm');kresli()})}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p)pohled(b.dataset.p);if(b.id==='oh'){const v=!OH.hori();OH.zapni(v);b.setAttribute('aria-pressed',v);R.shadowMap.needsUpdate=true;kresli();zapal()}if(b.id==='dr'){const v=b.getAttribute('aria-pressed')!=='true';M.userData.drevo(v);b.setAttribute('aria-pressed',v);R.shadowMap.needsUpdate=true;kresli()}});
new ResizeObserver(()=>{const W=c.clientWidth,H=c.clientHeight;if(W&&H){R.setSize(W,H,false);K.aspect=W/H;K.updateProjectionMatrix();R.render(S,K)}}).observe(c);
pohled('sikmo');zapal();window.__t={K,O,pohled,M,kresli,S,THREE,R};
