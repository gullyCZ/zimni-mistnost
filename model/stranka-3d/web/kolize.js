/* Kolize: běžný postup z her. Každý předmět je těleso v knihovně Rapier a jeho kolizní tvar je složený z konvexních obalů skutečných dílů modelu
   (prkno, noha, příčka...), takže se nic nepíše zvlášť pro jednotlivé předměty. Pohyb jde po malých krocích a zastaví se o první překážku. Všechno v cm, z = nad novou dlažbou. */
import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
const svet=new RAPIER.World({x:0,y:0,z:0}),CM=.01,VYSKA_REZU=24;
/* směry pro zjednodušení dílu s mnoha body: v každém směru zůstane nejvzdálenější bod */
const SMERY=Array.from({length:150},(_,i)=>{const z=1-2*(i+.5)/150,r=Math.sqrt(1-z*z),a=i*2.399963;return[r*Math.cos(a),r*Math.sin(a),z]});
function zjednodus(b){if(b.length<=220)return b;const s=new Set();for(const[x,y,z]of SMERY){let m=-1e9,k=0;for(let i=0;i<b.length;i++){const q=b[i],h=q[0]*x+q[1]*y+q[2]*z;if(h>m){m=h;k=i}}s.add(k)}return[...s].map(i=>b[i])}
function meze3(b){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const q of b)for(let j=0;j<3;j++){if(q[j]<lo[j])lo[j]=q[j];if(q[j]>hi[j])hi[j]=q[j]}return{lo,hi}}
export const dilZBodu=(b,v)=>({b:zjednodus(b),v,...meze3(b)});
/* rozloží model na díly: souvislé kusy sítě; vysoké kusy se nařežou, aby prohnutý díl (opěradlo židle) nebyl tlustší než ve skutečnosti */
export function rozloz(G,bere=()=>true){const o=[],v=new THREE.Vector3();
 for(const m of G.children){if(!m.isMesh||!bere(m))continue;m.updateMatrix();const P=m.geometry.attributes.position,I=m.geometry.index?.array,n=P.count,B=[];
  for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(m.matrix).multiplyScalar(G.scale.x*100);B.push([v.x,v.y,v.z])}
  const r=new Int32Array(n).map((_,i)=>i),kor=i=>{while(r[i]!==i){r[i]=r[r[i]];i=r[i]}return i};if(I)for(let t=0;t<I.length;t+=3){const a=kor(I[t]);r[kor(I[t+1])]=a;r[kor(I[t+2])]=a}else r.fill(0);
  const K=new Map();for(let i=0;i<n;i++){const k=kor(i);if(!K.has(k))K.set(k,{b:[],t:[]});K.get(k).b.push(B[i])}if(I)for(let t=0;t<I.length;t+=3)K.get(kor(I[t])).t.push([B[I[t]],B[I[t+1]],B[I[t+2]]]);
  for(const{b,t}of K.values()){const{lo,hi}=meze3(b),h=hi[2]-lo[2];if(h<=VYSKA_REZU*1.6||!t.length){o.push(dilZBodu(b,m.userData.v));continue}
   const N=Math.round(h/VYSKA_REZU);for(let i=0;i<N;i++){const z0=lo[2]+h*i/N,z1=lo[2]+h*(i+1)/N,q=b.filter(p=>p[2]>=z0&&p[2]<=z1);for(const tr of t)for(let k=0;k<3;k++){const a=tr[k],c=tr[(k+1)%3];for(const z of[z0,z1])if((a[2]<z)!==(c[2]<z)){const f=(z-a[2])/(c[2]-a[2]);q.push([a[0]+(c[0]-a[0])*f,a[1]+(c[1]-a[1])*f,z])}}if(q.length>3)o.push(dilZBodu(q,m.userData.v))}}}
 /* díl schovaný celý v jiném nic nepřidá */
 const uv=(a,b)=>a.v===b.v&&[0,1,2].every(j=>a.lo[j]>=b.lo[j]-.15&&a.hi[j]<=b.hi[j]+.15);return o.filter((a,i)=>!o.some((b,j)=>i!==j&&uv(a,b)&&!(uv(b,a)&&i<j)))}
export class Teleso{
 /* id, data = stav předmětu, dily, poza() -> [x, y, z, natočení], videt(), jmeno() v 1. pádu; plati(díl) = který díl je zrovna vidět */
 constructor(q){Object.assign(this,{plati:()=>true,osy:[]},q);this.telo=svet.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased());this.k=[];this.tvar(q.dily)}
 tvar(dily,f=1){for(const k of this.k)svet.removeCollider(k.c,false);this.k=[];this.f=f;for(const d of dily){const p=new Float32Array(d.b.length*3);d.b.forEach((q,i)=>{for(let j=0;j<3;j++)p[3*i+j]=q[j]*f*CM});let c;try{c=svet.createCollider(RAPIER.ColliderDesc.convexHull(p),this.telo)}catch(e){continue}      // úplně ploché kousky (štítky) nemají objem
  this.k.push({c,v:d.v,lo:d.lo.map(x=>x*f),hi:d.hi.map(x=>x*f)})}this.p=null}
 srovnej(){const p=this.poza();if(this.p&&p.every((x,i)=>x===this.p[i]))return;this.p=p;const[x,y,z,u]=p,c=Math.cos(u),s=Math.sin(u);this.telo.setTranslation({x:x*CM,y:y*CM,z:z*CM},false);this.telo.setRotation({x:0,y:0,z:Math.sin(u/2),w:Math.cos(u/2)},false);
  this.o=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const k of this.k){const X=[],Y=[];for(const a of[k.lo[0],k.hi[0]])for(const b of[k.lo[1],k.hi[1]]){X.push(x+a*c-b*s);Y.push(y+a*s+b*c)}k.o=[Math.min(...X),Math.min(...Y),z+k.lo[2],Math.max(...X),Math.max(...Y),z+k.hi[2]];for(let j=0;j<3;j++){this.o[j]=Math.min(this.o[j],k.o[j]);this.o[j+3]=Math.max(this.o[j+3],k.o[j+3])}}}
}
const mimo=(a,b,m)=>a[0]>b[3]+m||b[0]>a[3]+m||a[1]>b[4]+m||b[1]>a[4]+m||a[2]>b[5]+m||b[2]>a[5]+m;
/* narazí do sebe dvě tělesa? mezera = nejmenší dovolená vzdálenost v cm, záporná odpustí nerovnosti dřeva */
export function narazi(a,b,mezera){const r=Math.max(mezera,0)+.05;if(mimo(a.o,b.o,r))return false;for(const p of a.k){if(!a.plati(p.v)||mimo(p.o,b.o,r))continue;for(const q of b.k){if(!b.plati(q.v)||mimo(p.o,q.o,r))continue;const k=p.c.contactCollider(q.c,r*CM);if(k&&k.distance/CM<mezera-1e-3)return true}}return false}
export const dorovnej=t=>{for(const x of t)x.srovnej();svet.propagateModifiedBodyPositionsToColliders()};
/* první viditelné těleso, které zasáhne paprsek od kamery (počátek a směr v cm); vrátí [těleso, vzdálenost v cm] */
export function zasah(T,p,s){let naj=null,d0=1e9;const ray=new RAPIER.Ray({x:p[0]*CM,y:p[1]*CM,z:p[2]*CM},{x:s[0],y:s[1],z:s[2]});
 const kvadr=o=>{let a=0,b=d0;for(let j=0;j<3;j++){if(Math.abs(s[j])<1e-9){if(p[j]<o[j]||p[j]>o[j+3])return false;continue}let u=(o[j]-p[j])/s[j],v=(o[j+3]-p[j])/s[j];if(u>v)[u,v]=[v,u];a=Math.max(a,u);b=Math.min(b,v)}return a<=b};
 for(const t of T){if(!t.videt()||!kvadr(t.o))continue;for(const k of t.k){if(!t.plati(k.v)||!kvadr(k.o))continue;const h=k.c.castRay(ray,20,true);if(h>=0&&h/CM<d0){d0=h/CM;naj=t}}}return naj?[naj,d0]:null}
/* nejmenší vzdálenost bodu od viditelných těles; p a výsledek v cm, uvnitř tělesa je záporná; n = směr ven. Co je dál než max, se nepočítá přesně */
export function odstup(T,p,max=30){let d0=max,n=null;const b={x:p[0]*CM,y:p[1]*CM,z:p[2]*CM};
 const kv=o=>{let s=0;for(let j=0;j<3;j++){const q=Math.max(o[j]-p[j],0,p[j]-o[j+3]);s+=q*q}return Math.sqrt(s)};
 for(const t of T){if(!t.videt()||kv(t.o)>=d0)continue;for(const k of t.k){if(!t.plati(k.v)||kv(k.o)>=d0)continue;const q=k.c.projectPoint(b,false);if(!q)continue;const v=[q.point.x-b.x,q.point.y-b.y,q.point.z-b.z],l=Math.hypot(...v)/CM,d=q.isInside?-l:l;if(d<d0){d0=d;const s=(q.isInside?1:-1)/Math.max(l*CM,1e-9);n=l>1e-6?v.map(x=>x*s):null}}}return{d:d0,n}}
