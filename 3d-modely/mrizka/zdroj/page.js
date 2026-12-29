import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {mrizka} from './mrizka.js';
const $=q=>document.querySelector(q),c=$('#p');let R;
try{R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})}catch(e){$('#chyba').hidden=false;throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setClearColor(0xdedad4);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
const S=new THREE.Scene(),K=new THREE.PerspectiveCamera(26,1.6,.02,20),O=new OrbitControls(K,c);O.enableDamping=false;O.minDistance=.12;O.maxDistance=3;O.minAzimuthAngle=-1.5;O.maxAzimuthAngle=1.5;
let w=0;const kresli=()=>{if(!w){w=1;requestAnimationFrame(()=>{w=0;R.render(S,K);koty()})}};O.addEventListener('change',kresli);
/* klidné okolí pro kov: světlejší strop, tmavší zem, měkká okna po stranách */
const env=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const q=c.getContext('2d'),g=q.createLinearGradient(0,0,0,512);[[0,'#b4b4b3'],[.3,'#a9a9a8'],[.47,'#a2a2a1'],[.56,'#8a8a89'],[.75,'#646362'],[1,'#454443']].forEach(([p,b])=>g.addColorStop(p,b));q.fillStyle=g;q.fillRect(0,0,1024,512);q.filter='blur(26px)';q.fillStyle='rgba(255,255,255,.55)';q.fillRect(90,70,130,190);q.fillRect(610,60,110,200);q.fillStyle='rgba(20,18,16,.5)';q.fillRect(330,120,90,230);q.fillRect(840,150,100,200);const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;return new THREE.PMREMGenerator(R).fromEquirectangular(t).texture})();
S.add(new THREE.HemisphereLight(0xffffff,0x9a948c,1.9));{const l=new THREE.DirectionalLight(0xffffff,.75);l.position.set(-.35,.5,.55);l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-.24,right:.24,top:.24,bottom:-.24,near:.1,far:1.6});l.shadow.bias=-.0004;l.shadow.normalBias=.0004;l.shadow.radius=5;S.add(l)}
S.add(mrizka(env));
{const z=new THREE.Mesh(new THREE.PlaneGeometry(4,4),new THREE.ShadowMaterial({opacity:.34}));z.receiveShadow=true;S.add(z)}
/* kóty v mm od středu */
const KO=[[[-152.5,-166,1],[152.5,-166,1],'30,5 cm'],[[-168,-152.5,1],[-168,152.5,1],'30,5 cm'],[[160,150,0],[160,150,7],'hloubka 0,7 cm']],svg=$('#k');let kot=false;
function koty(){if(!kot){svg.innerHTML='';return}const W=c.clientWidth,H=c.clientHeight;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);const P=a=>{const v=new THREE.Vector3(...a).multiplyScalar(.001).project(K);return[(v.x+1)/2*W,(1-v.y)/2*H,v.z]};svg.innerHTML=KO.map(([a,b,t])=>{const p=P(a),q=P(b);if(p[2]>1||q[2]>1)return'';const L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<(t.startsWith('hl')?9:60))return'';const x=(p[0]+q[0])/2,y=(p[1]+q[1])/2,nx=-(q[1]-p[1])/L*6,ny=(q[0]-p[0])/L*6,s=t.length*8.4+14;return`<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}M${p[0]-nx} ${p[1]-ny}L${p[0]+nx} ${p[1]+ny}M${q[0]-nx} ${q[1]-ny}L${q[0]+nx} ${q[1]+ny}" stroke="#111" stroke-width="2"/><rect x="${x-s/2}" y="${y-13}" width="${s}" height="26" rx="5" fill="#fff"/><text x="${x}" y="${y+5}" text-anchor="middle">${t}</text>`}).join('')}
const PO={predek:[[0,0,.86],[0,0,0]],sikmo:[[.4,.17,.78],[0,-.004,0]],zespodu:[[.12,-.52,.5],[0,-.01,0]],blizko:[[-.2,.13,.21],[-.095,.105,0]]};
function pohled(n){const[a,b]=PO[n];K.up.set(0,1,0);K.position.set(...a);O.target.set(...b);O.update();kresli()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p)pohled(b.dataset.p);if(b.id==='kb'){kot=!kot;b.setAttribute('aria-pressed',kot);kresli()}});
new ResizeObserver(()=>{const W=c.clientWidth,H=c.clientHeight;if(W&&H){R.setSize(W,H,false);K.aspect=W/H;K.updateProjectionMatrix();R.render(S,K);koty()}}).observe(c);
pohled('sikmo');window.__t={K,O,pohled,koty:v=>{kot=v;kresli()},S,THREE};
