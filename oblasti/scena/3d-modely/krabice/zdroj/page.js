import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {krabice} from './krabice.js';
const $=q=>document.querySelector(q),c=$('#p');let R;
try{R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})}catch(e){$('#chyba').hidden=false;throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setClearColor(0xdedad4);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene(),K=new THREE.PerspectiveCamera(26,1.6,.02,20),O=new OrbitControls(K,c);O.enableDamping=false;O.minDistance=.12;O.maxDistance=1.5;O.minAzimuthAngle=-1.5;O.maxAzimuthAngle=1.5;
let w=0;const kresli=()=>{if(!w){w=1;requestAnimationFrame(()=>{w=0;R.render(S,K);koty()})}};O.addEventListener('change',kresli);
const env=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.03).texture;
S.add(new THREE.HemisphereLight(0xffffff,0x9a948c,.8));{const l=new THREE.DirectionalLight(0xffffff,2.4);l.position.set(-.35,.5,.55);l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-.13,right:.13,top:.13,bottom:-.13,near:.1,far:1.6});l.shadow.bias=-.0004;l.shadow.normalBias=.0004;l.shadow.radius=5;S.add(l)}
S.add(krabice(env));
{const z=new THREE.Mesh(new THREE.PlaneGeometry(4,4),new THREE.ShadowMaterial({opacity:.34}));z.receiveShadow=true;S.add(z)}
/* kóty v mm od středu */
const KO=[[[-62.5,-71,16.5],[62.5,-71,16.5],'12,5 cm'],[[-71,-62.5,16.5],[-71,62.5,16.5],'12,5 cm'],[[-44,71,30],[44,71,30],'tělo 9 cm'],[[74,0,0],[74,0,45],'hloubka 4,5 cm']],svg=$('#k');let kot=false;
function koty(){if(!kot){svg.innerHTML='';return}const W=c.clientWidth,H=c.clientHeight;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);const P=a=>{const v=new THREE.Vector3(...a).multiplyScalar(.001).project(K);return[(v.x+1)/2*W,(1-v.y)/2*H,v.z]};svg.innerHTML=KO.map(([a,b,t])=>{const p=P(a),q=P(b);if(p[2]>1||q[2]>1)return'';const L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<60)return'';const x=(p[0]+q[0])/2,y=(p[1]+q[1])/2,nx=-(q[1]-p[1])/L*6,ny=(q[0]-p[0])/L*6,s=t.length*8.4+14;return`<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}M${p[0]-nx} ${p[1]-ny}L${p[0]+nx} ${p[1]+ny}M${q[0]-nx} ${q[1]-ny}L${q[0]+nx} ${q[1]+ny}" stroke="#111" stroke-width="2"/><rect x="${x-s/2}" y="${y-13}" width="${s}" height="26" rx="5" fill="#fff"/><text x="${x}" y="${y+5}" text-anchor="middle">${t}</text>`}).join('')}
const PO={fotka:[[.09,-.17,.27],[0,-.004,.02]],predek:[[0,0,.4],[0,0,.02]],bok:[[.33,.03,.06],[0,0,.022]],blizko:[[-.07,.06,.17],[-.006,.02,.036]]};
function pohled(n){const[a,b]=PO[n];K.up.set(0,1,0);K.position.set(...a);O.target.set(...b);O.update();kresli()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p)pohled(b.dataset.p);if(b.id==='kb'){kot=!kot;b.setAttribute('aria-pressed',kot);kresli()}});
new ResizeObserver(()=>{const W=c.clientWidth,H=c.clientHeight;if(W&&H){R.setSize(W,H,false);K.aspect=W/H;K.updateProjectionMatrix();R.render(S,K);koty()}}).observe(c);
pohled('fotka');window.__t={K,O,pohled,koty:v=>{kot=v;kresli()},S,THREE};
