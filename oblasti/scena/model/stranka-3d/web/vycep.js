/* Výčepní zařízení uživatele podle jeho fotky a kótovaného výkresu, v mm. x = šířka (střed 0), y = hloubka (0 = čelo skříně, vpředu záporné), z = od desky stolku.
   Skříň 181 x 311 x 334, s madlem 376, s odkapávačem hloubka 458, hubice 228 nad deskou. Značka ani samolepka na modelu nejsou. */
import * as THREE from 'three';
import {spojka,SPOJ} from './spojka.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
/* rychlospojky na zadní straně podle fotky Lindr Pygmy: vlevo pivo, vpravo vzduch (při pohledu zepředu). x od středu, z nad deskou, y = odkud začíná hadice a kde končí spojka */
export const SPOJKY={x:60,z:45,sed:311+SPOJ.dno-SPOJ.telo+5,konec:311+SPOJ.konec-SPOJ.telo+5};
export const MIRY={sirka:18.1,hloubka:45.8,skrin:31.1,vyska:33.4,madlo:37.6,paka:40.6,hubice:22.8};
export function vycep(env){
 const G=new THREE.Group(),st=(c,r,m,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMap:env,envMapIntensity:1.3,...o});
 const NEREZ=st(0xd6d6d4,.24,1),LESK=st(0xe2e2e2,.09,1),CHROM=st(0xe8e8ea,.06,1),CERNA=st(0x0d0d0e,.32,0),PLAST=st(0x18181a,.55,0),TMA=st(0x08080a,.9,0);
 const add=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);G.add(o);return o};
 const cyl=(r1,r2,h,n=40)=>new THREE.CylinderGeometry(r1,r2,h,n),poY=(r1,r2,a,b,z,m,n)=>add(cyl(r1,r2,b-a,n),m,0,(a+b)/2,z);     // válec podél hloubky
 const poZ=(r1,r2,a,b,x,y,m,n)=>{const o=add(cyl(r1,r2,b-a,n),m,x,y,(a+b)/2);o.rotation.x=Math.PI/2;return o};                 // svislý, r1 nahoře
 const lathe=(p,x,y,z,m)=>{const o=add(new THREE.LatheGeometry(p.map(([r,h])=>new THREE.Vector2(r,h)),48),m,x,y,z);o.rotation.x=Math.PI/2;return o};
 const platno=(w,h,k,f)=>{const c=document.createElement('canvas');c.width=w*k;c.height=h*k;const q=c.getContext('2d');q.scale(k,k);f(q);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 /* skříň: plášť, vsazené leštěné čelo, nožky */
 add(new RoundedBoxGeometry(181,311,321.5,4,3),NEREZ,0,155.5,12.5+160.75);
 add(new THREE.BoxGeometry(175,1,314),TMA,0,-.2,12.5+160.75);add(new RoundedBoxGeometry(172.5,3,311.5,3,1.2),LESK,0,-.4,12.5+160.75);
 for(const x of[-68,68])for(const y of[22,287])poZ(11,12,0,12.8,x,y,PLAST,28);
 /* větrací štěrbiny na bocích podle výkresu: dole schody od čela, nahoře vzadu */
 const vet=platno(311,322,4,q=>{q.fillStyle='#050506';const s=(x,z,l)=>{q.beginPath();q.roundRect(x,z,l,3.6,1.8);q.fill()};
  [1,2,2,3,4,5,5,6].forEach((n,r)=>{for(let i=0;i<n;i++)s(30+i*31.5+(r%2?2:0),219+r*10.2,26)});[[199,3],[226,2],[253,1]].forEach(([x,n],r)=>{for(let i=0;i<n;i++)s(x+i*28,17+r*8,24)})});
 for(const sg of[1,-1]){const p=add(new THREE.PlaneGeometry(311,322),new THREE.MeshStandardMaterial({map:vet,transparent:true,roughness:.9,metalness:0,alphaTest:.02,depthWrite:false}),sg*90.75,155.5,12.5+160.75);const m=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(1,0,0));p.setRotationFromMatrix(m);if(sg<0){p.material=p.material.clone();p.material.side=THREE.BackSide}p.userData.v='nalepka'}
 /* tlakoměr na pravém boku */
 {const o=add(cyl(14.5,14.5,7,40),CHROM,93,280,50);o.rotation.z=Math.PI/2;const c=add(cyl(11.5,11.5,.6,40),new THREE.MeshStandardMaterial({color:0xf2f0ea,roughness:.4}),96.8,280,50);c.rotation.z=Math.PI/2;const r=add(new THREE.BoxGeometry(.5,1.4,10),TMA,97.3,278,53);r.rotation.x=.6}
 /* ovládací panel s knoflíkem */
 const pan=platno(49,151,10,q=>{q.fillStyle='#0b0b0c';q.beginPath();q.roundRect(0,0,49,151,3);q.fill();q.translate(24.5,41);q.strokeStyle='#e9e9e9';q.fillStyle='#e9e9e9';q.lineWidth=.6;q.font='600 4.6px system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';for(let i=0;i<8;i++){const a=(-225+i*270/7)*Math.PI/180;q.beginPath();q.moveTo(16*Math.cos(a),16*Math.sin(a));q.lineTo(17.6*Math.cos(a),17.6*Math.sin(a));q.stroke();q.fillText(i,20.8*Math.cos(a),20.8*Math.sin(a))}});
 {const o=add(new THREE.PlaneGeometry(49,151),new THREE.MeshStandardMaterial({map:pan,roughness:.3,metalness:0,envMap:env,transparent:true}),0,-2.3,104.5);o.rotation.x=Math.PI/2;poY(13,15,-13.5,-2.3,139,PLAST,40).rotation.x=Math.PI;const z=add(new THREE.BoxGeometry(1.4,.6,11),new THREE.MeshBasicMaterial({color:0xeeeeee}),-4,-13.8,143);z.rotation.y=-.75}
 /* odkapávač 175 x 149 x 16 s mřížkou */
 const mr=platno(175,149,8,q=>{q.fillStyle='#c9c9c8';q.fillRect(0,0,175,149);q.fillStyle='#0a0a0b';for(let r=0;r<13;r++)for(let i=0;i<4;i++){const o=r%2?4:0;q.beginPath();q.roundRect(11+i*39+o,12+r*10,32,4.4,2.2);q.fill()}});
 const tz=-147/2;add(new RoundedBoxGeometry(175,4,16,2,1),LESK,0,-147,8);for(const s of[-1,1])add(new RoundedBoxGeometry(3,147,16,2,1),LESK,s*86,tz-1,8);add(new THREE.BoxGeometry(171,144,2),NEREZ,0,tz-1,1.2);
 add(new THREE.PlaneGeometry(170,143),new THREE.MeshStandardMaterial({map:mr,roughness:.25,metalness:.75,envMap:env}),0,tz-1,13.6);
 /* madlo */
 {const s=new THREE.Shape();[[-74,-1],[-73,12],[-62,36],[-52,42],[52,42],[62,36],[73,12],[74,-1]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));[[53,-1],[50,17],[43,28],[-43,28],[-50,17],[-53,-1]].forEach(([x,y])=>s.lineTo(x,y));s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:22,bevelEnabled:true,bevelThickness:3,bevelSize:2.4,bevelOffset:-2.4,bevelSegments:4});const o=add(g,PLAST,0,154,334);o.rotation.x=Math.PI/2}
 /* kohout */
 poY(19.5,19.5,-3.5,-1.5,310,CHROM,48);{const n=36;for(let i=0;i<n;i++){const a=2*Math.PI*i/n,o=add(new THREE.BoxGeometry(1.7,14,1.7),CHROM,17*Math.cos(a),-13,310+17*Math.sin(a));o.rotation.y=-a+Math.PI/4}}poY(17,17,-21,-4,310,CHROM,48);
 poY(11,11,-44,-20,310,CHROM);poY(13.5,13.5,-50,-42,310,CHROM,6);poY(9.5,9.5,-70,-48,310,CHROM);add(new THREE.SphereGeometry(14,40,28),CHROM,0,-74,310);poY(8,8,-95,-80,310,CHROM);poY(10,10,-103,-93,310,CHROM,24);
 {const o=add(cyl(6,6,17,28),CHROM,16,-74,310);o.rotation.z=Math.PI/2;const k=add(cyl(8.5,8.5,6,28),CHROM,25,-74,310);k.rotation.z=Math.PI/2}
 poZ(6,7.5,318,334,0,-77,CHROM);lathe([[0,330],[9,330],[9.6,333],[9.2,337],[0,337]],0,-77,0,CHROM);
 lathe([[8.2,336],[9.5,340],[11.5,350],[14.6,366],[16.6,382],[16.8,390],[15.2,398],[11.5,403.2],[6,405.6],[0,406]],0,-77,0,CERNA);
 {const v=(y,z)=>new THREE.Vector3(0,y,z),c=new THREE.CatmullRomCurve3([v(-70,304),v(-73,290),v(-79,268),v(-84,246),v(-87.5,228)]);add(new THREE.TubeGeometry(c,40,6.6,28),CHROM);
  const a=c.getPointAt(.52),b=c.getPointAt(1),d=b.clone().sub(a),o=add(cyl(8.3,7.8,d.length(),32),CHROM);o.position.copy(a.clone().add(b).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),d.normalize());const i=add(cyl(6,6,.6,28),TMA);i.position.copy(b).add(d.clone().multiplyScalar(.2));i.quaternion.copy(o.quaternion)}
 for(const[d,x]of[['pivo',-SPOJKY.x],['plyn',SPOJKY.x]]){const g=spojka(G,d,true);g.position.set(x,311-SPOJ.telo+5,SPOJKY.z);g.rotation.x=-Math.PI/2;g.updateMatrixWorld(true);for(const o of[...g.children])G.attach(o);G.remove(g)}
 G.scale.setScalar(.001);return G}
