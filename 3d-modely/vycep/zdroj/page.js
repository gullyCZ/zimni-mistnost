import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {vycep} from './vycep.js';
const $=q=>document.querySelector(q),c=$('#p');let R;
try{R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})}catch(e){$('#chyba').hidden=false;throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setClearColor(0xcfcac3);
const S=new THREE.Scene(),M=new THREE.Group();M.rotation.x=-Math.PI/2;S.add(M);
const sv=(x,y,z)=>new THREE.Vector3(x/100,z/100,-y/100),K=new THREE.PerspectiveCamera(36,1.6,.05,60),O=new OrbitControls(K,c);O.enableDamping=false;O.minDistance=.4;O.maxDistance=8;O.maxPolarAngle=1.62;
let w=0;const kresli=()=>{if(!w){w=1;requestAnimationFrame(()=>{w=0;R.render(S,K);koty()})}};O.addEventListener('change',kresli);
const pm=new THREE.PMREMGenerator(R);S.environment=null;const env=pm.fromScene(new RoomEnvironment(),.03).texture;
S.add(new THREE.HemisphereLight(0xffffff,0x8a857e,.9));{const l=new THREE.DirectionalLight(0xffffff,1.6);l.position.set(1.2,2.2,1.6);S.add(l)}
M.add(vycep(env));
{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.filter='blur(14px)';q.fillStyle='rgba(0,0,0,.62)';q.fillRect(70,46,116,164);const o=new THREE.Mesh(new THREE.PlaneGeometry(.40,.71),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));o.position.set(.012,.075,-.0005);M.add(o)}
window.__hotovo=1;
/* kóty */
const KO=[[[-9,-19,0],[9,-19,0],'šířka 18'],[[14,-14.7,0],[14,31.1,0],'hloubka 46'],[[13.5,31.1,0],[13.5,31.1,33.4],'výška 33'],[[23,31.1,0],[23,31.1,37.6],'s madlem 38'],[[-14,-8.8,1.6],[-14,-8.8,22.8],'pod kohoutem 21']];
const svg=$('#k');let kot=false;
function koty(){if(!kot){svg.innerHTML='';return}const W=c.clientWidth,H=c.clientHeight;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);const P=a=>{const v=sv(...a).project(K);return[(v.x+1)/2*W,(1-v.y)/2*H,v.z]};svg.innerHTML=KO.map(([a,b,t])=>{const p=P(a),q=P(b);if(p[2]>1||q[2]>1)return'';const x=(p[0]+q[0])/2,y=(p[1]+q[1])/2,L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nx=-(q[1]-p[1])/L*6,ny=(q[0]-p[0])/L*6,s=t.length*8.4+14;return`<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}M${p[0]-nx} ${p[1]-ny}L${p[0]+nx} ${p[1]+ny}M${q[0]-nx} ${q[1]-ny}L${q[0]+nx} ${q[1]+ny}" stroke="#111" stroke-width="2"/><rect x="${x-s/2}" y="${y-13}" width="${s}" height="26" rx="5" fill="#fff"/><text x="${x}" y="${y+5}" text-anchor="middle">${t}</text>`}).join('')}
/* pohledy: pozice, cíl */
const PO={cela:[[80,-140,78],[1,5,17],20],vzor:[[-120,-100,62],[0,6,18],20],blizko:[[30,-52,46],[0,-4,27],24],zespodu:[[-45,118,60],[0,12,18],22],zbok:[[170,6,30],[0,8,19],17]};
function pohled(n){const[a,b,f]=PO[n];K.clearViewOffset();K.fov=f;O.enabled=true;K.position.copy(sv(...a));O.target.copy(sv(...b));K.updateProjectionMatrix();O.update();kresli()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p)pohled(b.dataset.p);if(b.id==='kb'){kot=!kot;b.setAttribute('aria-pressed',kot);kresli()}});
new ResizeObserver(()=>{const W=c.clientWidth,H=c.clientHeight;if(W&&H){R.setSize(W,H,false);K.aspect=W/H;K.updateProjectionMatrix();R.render(S,K);koty()}}).observe(c);
pohled('cela');window.__t={K,O,pohled,PO,koty:v=>{kot=v;kresli()}};
