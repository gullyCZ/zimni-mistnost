/* Rychlospojky na pivní hadice (podle fotek DMfit F5/8 a zadní strany výčepu Lindr) a dutá hadice. mm; osa z = směr hadice ven.
   Hadice se do spojky jen zasune na doraz, asi 15 mm. Tvar je odměřený z fotek, tedy odhad; průměry hadic jsou z návodu Lindr (pivo 9,5, vzduch 8 mm).
   Každý díl je uzavřené těleso a s ostatními se jen dotýká. */
import * as THREE from 'three';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const SPOJ={zavit:11.55,sed:12,dno:25,konec:43,vule:.05,telo:19},HAD={pivo:{r:4.75,v:3.3},plyn:{r:4,v:3}};
const PI=Math.PI;
export function spojka(par,druh,panel=false){
 const S=SPOJ,rh=HAD[druh].r+S.vule,k=druh==='pivo'?1.05:1,SEDA=new THREE.MeshStandardMaterial({color:0xc3c8bd,roughness:.42,metalness:0}),KROUZEK=new THREE.MeshStandardMaterial({color:0xb4b9af,roughness:.38,metalness:0});
 const G=new THREE.Group();par.add(G);const add=(g,m)=>{const o=new THREE.Mesh(g,m);G.add(o);return o};
 /* těleso z uzavřeného profilu [poloměr, z, šestihran?]; u šestihranu je poloměr k hraně */
 const N=96,teleso=(f,m)=>{const p=[],ix=[],n=f.length;for(let i=0;i<N;i++){const a=2*PI*i/N,b=((a+PI/6)%(PI/3)+PI/3)%(PI/3)-PI/6,h=Math.cos(PI/6)/Math.cos(PI/6-Math.abs(b));for(const[r,z,s]of f){const q=s?r*h:r;p.push(q*Math.cos(a),q*Math.sin(a),z)}}
  for(let i=0;i<N;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n,c=((i+1)%N)*n+k,d=((i+1)%N)*n+(k+1)%n;ix.push(a,c,d,a,d,b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);return add(toCreasedNormals(g,.6),m)};
 const vrsek=[[7.8*k,S.dno+.2],[9.4*k,S.dno+1],[9.7*k,S.dno+1.8],[9.7*k,33.6],[9.2*k,34.4],[9.2*k,39.2],[8.6*k,40],[rh,40],[rh,S.dno],[3,S.dno]],z0=S.telo-5;
 if(panel)teleso([[3,z0],[14.8,z0,1],[15.6,z0+.7,1],[15.6,S.telo-1,1],[14.4,S.telo,1],[10.6*k,S.telo],[10.2*k,S.telo+1.6],[7.8*k,S.telo+2.6],...vrsek],SEDA);                                                // šestihran opřený o plech výčepu
 else teleso([[3,S.sed],[S.zavit,S.sed],[S.zavit,.8],[S.zavit+.7,0],[15.2,0,1],[16.2,.9,1],[16.2,15.2,1],[15.4,16.6,1],[12.6,17.8],[10.4,19],[8.6*k,20.4],[7.8*k,22],...vrsek],SEDA);                                  // matice s vnitřním závitem na naražeč
 teleso([[rh,40.05],[7.2*k,40.05],[7.9*k,40.7],[7.9*k,42.3],[7.3*k,S.konec],[rh+.5,S.konec],[rh,S.konec-.5]],KROUZEK);      // kroužek na uvolnění hadice
 return G}
/* dutá hadice podél křivky, na obou koncích rovně seříznutá */
export function hadice(krivka,druh,m,n=160,K=28){const{r,v}=HAD[druh],F=krivka.computeFrenetFrames(n,false),p=[],no=[],ix=[],N=(n+1)*K,q=new THREE.Vector3(),w=new THREE.Vector3();
 for(const[a,s]of[[r,1],[v,-1]])for(let i=0;i<=n;i++){krivka.getPointAt(i/n,q);for(let k=0;k<K;k++){const u=2*PI*k/K;w.copy(F.normals[i]).multiplyScalar(Math.cos(u)).addScaledVector(F.binormals[i],Math.sin(u));p.push(q.x+a*w.x,q.y+a*w.y,q.z+a*w.z);no.push(s*w.x,s*w.y,s*w.z)}}
 for(let i=0;i<n;i++)for(let k=0;k<K;k++){const l=(k+1)%K,a=i*K+k,b=i*K+l,c=a+K,d=b+K;ix.push(a,b,d,a,d,c,N+a,N+d,N+b,N+a,N+c,N+d)}
 for(let k=0;k<K;k++){const l=(k+1)%K,e=n*K;ix.push(k,N+k,N+l,k,N+l,l,e+k,N+e+l,N+e+k,e+k,e+l,N+e+l)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(no,3));g.setIndex(ix);return new THREE.Mesh(g,m)}
