// Náhled k otáčení, načítá rabalux-8271-oslo.glb ze stejné složky
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {kolize} from '../../../spolecne/kolize.js';
import {kamera,KOULE} from '../../../spolecne/kamera.js';
import {svetlo} from '../../../spolecne/svetlo.js';
import {sklo as dveVrstvy} from '../../../../stranka-3d/web/modely.js';
const $=q=>document.querySelector(q),c=$('#p'),chyba=t=>{const e=$('#chyba');e.textContent=t;e.hidden=false};let R;
try{R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})}catch(e){chyba('Tenhle prohlížeč neumí zobrazit 3D.');throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new THREE.Scene(),KOL=kolize(THREE),hlaska=t=>{const e=$('#hlaska');e.textContent=t;e.hidden=!t};S.background=new THREE.Color(0xd5cdc2);
svetlo(THREE,RoomEnvironment,R,S,{stred:[0,-.08,.12],rozsah:.3});
const zed=new THREE.Mesh(new THREE.PlaneGeometry(12,12),new THREE.MeshLambertMaterial({color:0xbdb7ae}));zed.receiveShadow=true;S.add(zed);
const {K,pohled,velikost}=kamera(THREE,{platno:c,narazi:(p,r)=>p.z<r||KOL.koule(p,r),site:()=>[zed,...KOL.dily.map(d=>d.o)],zmena:()=>{hlaska('');kresli()}});
let w=0;function kresli(){if(!w){w=1;requestAnimationFrame(()=>{w=0;R.render(S,K)})}}
const PO={sikmo:[[-.287,.008,.381],[0,-.075,.13]],predek:[[.008,-.057,.532],[0,-.075,.12]],bok:[[-.412,-.062,.14],[0,-.075,.14]],zespodu:[[-.171,-.291,.326],[0,-.08,.13]]};
/* baňka: nejde nasadit přes kameru. Místo baňky je válec kolem ní, větší o kouli kamery */
let sklo=null;const mistoBanky=p=>{const b=new THREE.Box3().setFromObject(sklo),s=b.getCenter(new THREE.Vector3());return p.y>b.min.y-KOULE&&p.y<b.max.y+KOULE&&Math.hypot(p.x-s.x,p.z-s.z)<(b.max.x-b.min.x)/2+KOULE};
function banka(z){if(!sklo)return;const nejde=z&&!sklo.visible&&mistoBanky(K.position);hlaska(nejde?'Baňka teď nejde nasadit, v jejím místě je kamera. Odjeď kolečkem dozadu.':'');if(!nejde)sklo.visible=z;document.querySelectorAll('[data-b]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.b==='1')===sklo.visible));kresli()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p)pohled(...PO[b.dataset.p]);if(b.dataset.b)banka(b.dataset.b==='1')});
new ResizeObserver(()=>{const W=c.clientWidth,H=c.clientHeight;if(W&&H){R.setSize(W,H,false);velikost(W,H);R.render(S,K)}}).observe(c);
pohled(...PO.sikmo);
(async()=>{const L=new GLTFLoader(),g=window.GLB_DATA?await L.parseAsync(Uint8Array.from(atob(window.GLB_DATA),x=>x.charCodeAt(0)).buffer,''):await L.loadAsync('rabalux-8271-oslo.glb');
 const M=R.capabilities.getMaxAnisotropy(),dily=[];g.scene.traverse(o=>{if(o.isMesh)dily.push(o)});S.add(g.scene);
 for(const o of dily){const s=o.material.transmission>0;o.castShadow=o.receiveShadow=!s;for(const k of['map','normalMap','roughnessMap','aoMap'])if(o.material[k])o.material[k].anisotropy=M;
  KOL.pridej(o,()=>o.visible);if(!s)continue;sklo=o;const[barva,odlesk]=dveVrstvy(o.material),q=new THREE.Mesh(o.geometry,barva);o.material=odlesk;o.renderOrder=3;q.renderOrder=2;o.add(q)}
 banka(true);await R.compileAsync(S,K);R.render(S,K);window.__hotovo=true;window.__t={R,S,K,KOL,pohled,banka,PO,sklo,mistoBanky}})().catch(e=>{chyba('Model se nepodařilo načíst.');console.error(e)});
