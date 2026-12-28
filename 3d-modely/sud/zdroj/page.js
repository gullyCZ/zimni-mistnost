import * as THREE from 'three';
import {TrackballControls} from 'three/examples/jsm/controls/TrackballControls.js';
import {sud,studio} from './sud.js';
const $=q=>document.querySelector(q),c=$('#p');let R;
try{R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})}catch(e){$('#chyba').hidden=false;throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setClearColor(0xe9ebed);
const S=new THREE.Scene(),M=new THREE.Group();M.rotation.x=-Math.PI/2;S.add(M);
const sv=(x,y,z)=>new THREE.Vector3(x/100,z/100,-y/100),K=new THREE.PerspectiveCamera(36,1.6,.05,60),O=new TrackballControls(K,c);O.staticMoving=true;O.rotateSpeed=2.6;O.zoomSpeed=1.1;O.panSpeed=.5;O.minDistance=.4;O.maxDistance=8;/* volné otáčení všemi směry */
/* odlesky a světla drží s pohledem, jako když sud otáčíš v ruce v ateliéru; zůstane tak stříbrný i zespodu */
const Q0=new THREE.Quaternion(),Q=new THREE.Quaternion(),EU=new THREE.Euler(),SV=[];let MA=null;
function vykresli(){if(MA){Q.copy(K.quaternion).multiply(Q0);EU.setFromQuaternion(Q);for(const m of MA)m.envMapRotation.copy(EU);for(const[l,v]of SV)l.position.copy(v).applyQuaternion(Q)}R.render(S,K)}
let w=0;const kresli=()=>{if(!w){w=1;requestAnimationFrame(()=>{w=0;vykresli();koty()})}};O.addEventListener('change',kresli);
const env=studio(R);
S.add(new THREE.HemisphereLight(0xffffff,0x8a857e,.5));{const l=new THREE.DirectionalLight(0xffffff,.14);l.position.set(1.2,2.2,1.6);S.add(l)}
const V=sud(env);M.add(V);MA=new Set();V.traverse(o=>{if(o.isMesh&&o.material.envMap)MA.add(o.material)});S.traverse(o=>{if(o.isLight)SV.push([o,o.position.clone()])});{const z=K.clone();z.position.copy(sv(0,-215,92));z.up.set(0,1,0);z.lookAt(sv(0,0,25.5));Q0.copy(z.quaternion).invert()}
{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),g=q.createRadialGradient(128,128,40,128,128,126);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(.5,'rgba(0,0,0,.4)');g.addColorStop(.7,'rgba(0,0,0,.1)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,256,256);const o=new THREE.Mesh(new THREE.PlaneGeometry(.6,.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));o.position.set(.015,.02,-.0005);M.add(o)}
window.__hotovo=1;
/* kóty */
const KO=[[[30,8,0],[30,8,53.2],'výška 53'],[[-20.4,-27,0],[20.4,-27,0],'průměr 41']];
const svg=$('#k');let kot=false;
function koty(){if(!kot){svg.innerHTML='';return}const W=c.clientWidth,H=c.clientHeight;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);const P=a=>{const v=sv(...a).project(K);return[(v.x+1)/2*W,(1-v.y)/2*H,v.z]};svg.innerHTML=KO.map(([a,b,t])=>{const p=P(a),q=P(b);if(p[2]>1||q[2]>1)return'';const x=(p[0]+q[0])/2,y=(p[1]+q[1])/2,L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nx=-(q[1]-p[1])/L*6,ny=(q[0]-p[0])/L*6,s=t.length*8.4+14;return`<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}M${p[0]-nx} ${p[1]-ny}L${p[0]+nx} ${p[1]+ny}M${q[0]-nx} ${q[1]-ny}L${q[0]+nx} ${q[1]+ny}" stroke="#111" stroke-width="2"/><rect x="${x-s/2}" y="${y-13}" width="${s}" height="26" rx="5" fill="#fff"/><text x="${x}" y="${y+5}" text-anchor="middle">${t}</text>`}).join('')}
/* pohledy: pozice, cíl */
const PO={cela:[[0,-215,92],[0,0,25.5],19],vzor:[[-30,-330,70],[0,0,26],12],blizko:[[4,-92,104],[0,-2,45],26],zespodu:[[10,-60,150],[0,0,46],26],dno:[[18,-150,-108],[0,0,25],24,-1],zbok:[[190,-60,40],[0,0,26],20]};
function pohled(n){const[a,b,f,u=1]=PO[n];K.clearViewOffset();K.fov=f;K.up.set(0,u,0);K.position.copy(sv(...a));O.target.copy(sv(...b));K.updateProjectionMatrix();O.update();kresli()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p)pohled(b.dataset.p);if(b.id==='kb'){kot=!kot;b.setAttribute('aria-pressed',kot);kresli()}});
new ResizeObserver(()=>{const W=c.clientWidth,H=c.clientHeight;if(W&&H){R.setSize(W,H,false);O.handleResize();K.aspect=W/H;K.updateProjectionMatrix();vykresli();koty()}}).observe(c);
pohled('cela');window.__t={K,O,pohled,PO,koty:v=>{kot=v;kresli()}};

(function smycka(){requestAnimationFrame(smycka);O.update()})();
