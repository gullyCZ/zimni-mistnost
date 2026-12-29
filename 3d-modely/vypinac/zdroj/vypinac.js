/* Otočný vypínač z černého bakelitu, v mm. x doprava, y nahoru, z = od zdi do místnosti (0 = zeď), střed = osa knoflíku.
   Změřil uživatel: výška bez matice 82, průměr víčka 65, hloubka po vršek knoflíku 63. Zepředu podle fotky vypínače, boky a zadní strana podle fotek zásuvky, která má stejný spodek.
   Šířka přes patky (80) a rozdělení hloubky jsou odhad. Matice je samostatný díl, G.userData.matice(mm) ji vyšroubuje. */
import * as THREE from 'three';
import {toCreasedNormals as ostre,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const toCreasedNormals=(g,u)=>mergeVertices(ostre(g,u),1e-5);
export const MIRY={sirka:8,vyska:8.2,vicko:6.5,hloubka:6.3};
export function vypinac(env){
 const G=new THREE.Group(),PI=Math.PI,V2=THREE.Vector2;
 const lesk=(color,roughness,k,o={})=>new THREE.MeshPhysicalMaterial({color,roughness,metalness:0,clearcoat:.55,clearcoatRoughness:.16,envMap:env,envMapIntensity:k,...o});
 const B=lesk(0x070708,.3,.5),BD=lesk(0x080809,.46,.42,{clearcoat:.25,clearcoatRoughness:.35}),TMA=new THREE.MeshStandardMaterial({color:0x040404,roughness:.95,metalness:0});
 const kov=(c,r)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:1,envMap:env,envMapIntensity:1.15}),SR=kov(0xb9b7b2,.36),MT=lesk(0x22100a,.38,.5,{clearcoat:.3});
 const add=(g,m,p=G)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;p.add(o);return o};
 const vytah=(s,z0,z1,b,m,p=G,seg=5)=>{const o=add(new THREE.ExtrudeGeometry(s,{depth:z1-z0-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:seg,curveSegments:40}),m,p);o.position.z=z0+b;return o};
 const sit=(p,ix,u)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);return toCreasedNormals(g,u)};
 /* obrysy jako konvexní obal kruhů [x, y, r]; polomer(obal, úhel) = vzdálenost okraje od osy */
 const obalK=k=>{const b=[];for(const[x,y,r]of k)for(let i=0;i<360;i++){const a=i*PI/180;b.push([x+r*Math.cos(a),y+r*Math.sin(a)])}b.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);const kr=(o,a,c)=>(a[0]-o[0])*(c[1]-o[1])-(a[1]-o[1])*(c[0]-o[0]),pul=p=>{const h=[];for(const q of p){while(h.length>1&&kr(h[h.length-2],h[h.length-1],q)<=1e-9)h.pop();h.push(q)}h.pop();return h};return[...pul(b),...pul(b.slice().reverse())]};
 const polomer=(O,a)=>{const c=Math.cos(a),q=Math.sin(a);for(let i=0;i<O.length;i++){const A=O[i],B=O[(i+1)%O.length],ex=B[0]-A[0],ey=B[1]-A[1],d=c*ey-q*ex;if(Math.abs(d)<1e-12)continue;const t=(A[0]*ey-A[1]*ex)/d,u=(A[0]*q-A[1]*c)/d;if(t>0&&u>=-1e-7&&u<=1+1e-7)return t}return 0};
 const R=32.5,SY=[29.8,-30.7],VIC=d=>[[0,0,R-d],[0,29.6,6.5-d],[0,-31.9,6.7-d]],SP=36.6,VR=41.4;                            // SP = spára mezi spodkem a víčkem, VR = plocha oušek
 const tvar=O=>{const q=new THREE.Shape();O.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();return q};
 /* spodek: vzadu kosočtvercová deska s patkami, dopředu přechází do válce; nad patkami je vybrání na šroubovák */
 const DES=d=>[[34.5,0,5.5-d],[-34.5,0,5.5-d],[14.5,25.5,2-d*.6],[-14.5,25.5,2-d*.6],[0,-33,4.6-d]],PAT=9.5;
 {const N=576,V=obalK(VIC(1)),H=obalK(VIC(1.9)),D=obalK(DES(0)),hl=t=>t<=0?0:t>=1?1:t*t*(3-2*t),z=[[2,0,1.1],[2.35,0,.45],[3,0,0]];for(let i=1;i<=6;i++)z.push([3+(PAT-4.2)*i/6,0,0]);z.push([PAT-.6,0,.25],[PAT-.15,0,.8],[PAT,0,1.5]);const n0=z.length;for(let i=0;i<=56;i++)z.push([PAT+(SP-.8-PAT)*i/56,1,0]);z.push([SP-.2,2,0]);
  const rD=[],rV=[],rH=[];for(let j=0;j<=N;j++){const a=2*PI*j/N;rD.push(polomer(D,a));rV.push(polomer(V,a));rH.push(polomer(H,a))}
  const p=[],ix=[];z.forEach(([h,typ,d],i)=>{for(let j=0;j<=N;j++){const a=2*PI*j/N,x=Math.cos(a),y=Math.sin(a);let r=rD[j]-d;if(typ===2)r=rH[j];if(typ===1){const t=hl((h-PAT)/15);r=Math.min(rV[j],rD[j]+(rV[j]-rD[j])*t);if(rD[j]>rV[j])r=rV[j];const w=Math.abs(y*r)/5.2;if(Math.abs(x)>.8&&w<1){const k=Math.sqrt(1-w*w),st=PAT+6+7*k;r-=3.6*Math.min(1,k*1.5)*(1-hl((h-st+1)/3))}}p.push(r*x,r*y,h);if(i&&j){const q=i*(N+1)+j;ix.push(q,q-1,q-N-1,q-1,q-N-2,q-N-1)}}});
  add(sit(p,ix,.6),B);
  /* zadní strana: vyvýšený okraj, uvnitř zapuštěné dno se dvěma kruhy a čtyřmi důlky */
  const dno=add(new THREE.ShapeGeometry(tvar(obalK(DES(1)))),BD);dno.rotation.y=PI;dno.position.z=2;
  const O=obalK(DES(.5)),I=obalK(DES(3.4)),A=[];for(let i=0;i<=400;i++)A.push(-PI+2*PI*i/400);
  for(const s of[1,-1]){const bod=(Q,a)=>{const r=polomer(Q,a);return[r*Math.cos(a),r*Math.sin(a)]},a0=-1.36,a1=1.03,n=90,V1=[];for(let i=0;i<=n;i++)V1.push(bod(O,a0+(a1-a0)*i/n));for(let i=n;i>=0;i--)V1.push(bod(I,a0+(a1-a0)*i/n));const o=vytah(tvar(s>0?V1:V1.map(([x,y])=>[-x,y]).reverse()),0,2.5,.35,B,G,2)}
  const kr=(x,y,r0,r1,h)=>{const o=add(new THREE.LatheGeometry([[r1,0],[r1-.35,h],[r0,h],[r0,0]].map(q=>new V2(...q)),48),BD);o.rotation.x=-PI/2;o.position.set(x,y,2.02);return o};
  for(const x of[-18.6,18.6]){kr(x,0,0,6.1,.55);kr(x,0,6.7,7.2,.18)}
  for(const[x,y]of[[-6.6,21.5],[6.2,21.5],[-6.4,-22.6],[6.4,-22.6]]){const o=add(new THREE.CircleGeometry(2.3,32),TMA);o.rotation.y=PI;o.position.set(x,y,1.97);kr(x,y,2.3,2.6,.2)}
  /* otvory na přišroubování v patkách */
  for(const s of[1,-1]){const o=add(new THREE.CircleGeometry(2.1,32),TMA);o.position.set(s*33.4,0,PAT+.04);const q=add(new THREE.CircleGeometry(2.1,32),TMA);q.rotation.y=PI;q.position.set(s*33.4,0,-.03);const l=add(new THREE.RingGeometry(2.1,2.5,32),BD);l.position.set(s*33.4,0,PAT+.03)}}
 /* víčko: spára, deska s oušky na šrouby */
 vytah(tvar(obalK(VIC(1.7))),SP-.6,SP+.4,0,TMA);
 {const s=tvar(obalK(VIC(0)));for(const y of SY){const h=new THREE.Path();h.absarc(0,y,3.9,0,2*PI,true);s.holes.push(h)}vytah(s,SP,VR,1,B)}
 /* klenba stoupá od okraje až k vnitřní hraně, pak strmá stěna s jemnými stupínky a níž položená kruhová deska; kolem šroubů je vybrání */
 {const krivka=(b,n)=>new THREE.CatmullRomCurve3(b.map(([r,z])=>new THREE.Vector3(r,z,0)),false,'centripetal').getPoints(n).map(v=>[v.x,v.y]);
  const c=[...krivka([[R-.75,VR-.9],[R-.75,VR+.4],[31.6,43.5],[31.05,45.7],[29.6,48],[27.1,50.1],[24,51.6],[21.2,52.45],[19.3,52.7],[18.35,52.6],[17.85,52.15],[17.65,51.3]],88),[17.6,50.4],[17.35,50.2],[17.15,50.1],[17.1,49.3],[16.85,49.1],[16.7,49],[16.65,48.2],[16.45,48.05],[16.35,47.9],[16.3,46.2],[15.9,46.2]];
  const N=468,p=[],ix=[];c.forEach(([r,z],i)=>{for(let j=0;j<=N;j++){const a=2*PI*j/N,x=r*Math.cos(a),y=r*Math.sin(a);let h=z;for(const sy of SY){const d=Math.hypot(x,y-sy);if(d<5.35){const t=Math.max(0,Math.min(1,(d-3.95)/1.4));h=Math.min(h,VR-4.2+(z-VR+4.2)*t*t*(3-2*t))}}p.push(x,y,h);if(i&&j){const q=i*(N+1)+j;ix.push(q,q-1,q-N-1,q-1,q-N-2,q-N-1)}}});
  add(sit(p,ix,.98),B);
  const l=(pr,m,n=128)=>{const o=add(new THREE.LatheGeometry(pr.map(q=>new V2(...q)),n),m);o.rotation.x=PI/2;return o};
  l([[16.15,46],[16.1,46.9],[15.9,47.2],[15.5,47.3],[9,47.1],[0,47]],BD);l([[6,46.9],[6,49.5]],TMA,48);
  /* šrouby s rovnou drážkou */
  SY.forEach((y,i)=>{const S=new THREE.Group();S.position.set(0,y,0);S.rotation.z=[-.95,-.35][i];G.add(S);const m=(pr,mt)=>{const o=add(new THREE.LatheGeometry(pr.map(q=>new V2(...q)),48),mt,S);o.rotation.x=PI/2;return o},h=VR-1.9;m([[4,h-2.1],[0,h-2.1]],TMA);m([[3.15,h-2.2],[3.15,h-.7],[2.85,h-.3],[1.7,h-.05],[0,h]],SR);const o=add(new THREE.BoxGeometry(6.2,.75,.5),TMA,S);o.position.z=h-.14;o.castShadow=false})}
 /* hrdlo pro kabel, nahoře zúžené ústí */
 {const VZ=18.4,N=96,prst=(L,m,par=G)=>{const p=[],ix=[];L.forEach(([y,r],i)=>{for(let j=0;j<=N;j++){const a=2*PI*j/N;p.push(r*Math.cos(a),y,VZ+r*Math.sin(a));if(i&&j){const q=i*(N+1)+j;ix.push(q,q-N-1,q-1,q-1,q-N-1,q-N-2)}}});return add(sit(p,ix,.6),m,par)};
  prst([[18,13.2],[39.9,13.1],[40.7,12.7],[41,12.1],[42.7,12],[43.2,11.7],[43.4,11.2],[43.4,8]],B);
  /* matice z hnědého bakelitu je samostatný díl: závitem jde zašroubovat a vyšroubovat */
  const MA=new THREE.Group();G.add(MA);const h=new THREE.Shape(Array.from({length:6},(_,i)=>new V2(12*Math.cos(i*PI/3),12*Math.sin(i*PI/3)))),d=new THREE.Path();d.absarc(0,0,7,0,2*PI,true);h.holes.push(d);const A=new THREE.Group();A.position.set(0,0,VZ);A.rotation.x=-PI/2;MA.add(A);vytah(h,44.6,50.2,.6,MT,A,3);prst([[43.45,8],[43.45,12.1],[43.8,12.5],[44.4,12.5],[44.75,12.1],[44.8,9]],MT,MA);
  const zv=[];for(let y=33;y<43.5;y+=.75)zv.push([y,8.7],[y+.38,9.15]);prst(zv,MT,MA);const t=add(new THREE.CircleGeometry(7.1,40),TMA,A);t.position.z=44.6;
  G.userData.matice=mm=>{MA.position.y=mm};
  /* vystouplá značka kapky */
  const k=new THREE.Shape();k.moveTo(0,2.7);k.bezierCurveTo(.35,1.1,1,.1,1,-.8);k.bezierCurveTo(1,-1.6,.55,-2,0,-2);k.bezierCurveTo(-.55,-2,-1,-1.6,-1,-.8);k.bezierCurveTo(-1,.1,-.35,1.1,0,2.7);const kp=vytah(k,VZ+12.6,VZ+13.55,.28,B,G,3);kp.position.y=38.4;kp.scale.set(.75,.75,1)}
 /* knoflík: čočkovitá páčka z hnědočerného bakelitu */
 {const c=document.createElement('canvas');c.width=512;c.height=256;const q=c.getContext('2d');q.fillStyle='#120a07';q.fillRect(0,0,512,256);let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;q.filter='blur(7px)';for(let i=0;i<46;i++){q.strokeStyle=['rgba(46,22,13,.55)','rgba(8,5,4,.7)','rgba(34,17,11,.6)','rgba(70,34,19,.3)'][i%4];q.lineWidth=5+r()*20;const y=r()*256,x=r()*512-120;q.beginPath();q.moveTo(x,y);q.bezierCurveTo(x+90,y+r()*70-35,x+180,y+r()*90-45,x+300,y+r()*60-30);q.stroke()}
  const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=8;const HM=lesk(0xffffff,.3,.55,{map:T,clearcoat:.5});
  const K=new THREE.Group();K.rotation.z=-19.6*PI/180;K.scale.set(.865,.865,1);G.add(K);const L=18.4,DN=47.6,p=[],uv=[],ix=[];
  /* půdorys podle fotky: uprostřed nejširší, k tupým koncům se skoro rovně zužuje; nahoře je od středu k jednomu konci vyrytá šipka hluboká 0,4 mm */
  const SIR=new THREE.CatmullRomCurve3([[-.15,6.95],[0,7.2],[.15,6.95],[.31,6.3],[.47,5.45],[.63,4.5],[.8,3.5],[.95,2.75],[1.1,2.2]].map(q=>new THREE.Vector3(...q,0)),false,'centripetal').getPoints(400),sir=e=>{let i=1;while(i<SIR.length-1&&SIR[i].x<e)i++;const A=SIR[i-1],C=SIR[i],t=(e-A.x)/(C.x-A.x);return A.y+(C.y-A.y)*t};
  /* šipka: širší konec se zářezem u středu, krček a hrot ke kraji knoflíku; x = od středu v mm */
  const sipka=(x,y)=>{const Y=Math.abs(y),hw=x<3.8?1.32:x<4.6?1.32-.7*(x-3.8)/.8:x<7.4?.62:1.38*Math.max(0,1-(x-7.4)/5.8)**.82,z0=.9+(Y<1.1?1.1*(1-Y/1.1):0),d=Math.min(hw-Y,x-z0,13.2-x);return .4*Math.max(0,Math.min(1,d/.2))};
  const PR=66,rez=(w,top,x)=>{const rr=Math.min(1.1,w*.5),o=[[w+.9,DN],[w+.75,DN+1.5],[w+.5,DN+4],[w+.2,top-rr-1.2]];for(let i=0;i<=6;i++){const a=PI/2*i/6;o.push([w-rr+rr*Math.cos(a),top-rr+rr*Math.sin(a)])}const v=[...o],kr=.5*w/7.2,q=w-rr;for(let i=1;i<2*PR;i++){const y=q*(1-i/PR);v.push([y,top+kr*(1-(y/q)**2)-sipka(x,y)])}return[...v,...o.slice().reverse().map(([y,z])=>[-y,z])]};
  let n=0;const US2=[];{const pr=t=>.5-.5*Math.cos(PI*t);for(let i=0;i<=26;i++)US2.push(-1+.94*pr(i/26));for(let i=1;i<=170;i++)US2.push(-.06+.82*i/170);for(let i=1;i<=26;i++)US2.push(.76+.24*Math.sin(PI/2*i/26))}
  const M=US2.length-1;for(let i=0;i<=M;i++){const u=US2[i],e=Math.abs(u),k=e>.965?Math.sqrt(Math.max(0,1-((e-.965)/.035)**2)):1,w=sir(e)*(.45+.55*k),top=62.55-5*e**2.5-(1-k)*.9,z=rez(w,top,u*L);n=z.length;z.forEach(([y,h],j)=>{p.push(u*L,y,h);uv.push(.5+u*.48,.5+y/30+(h-DN)/60);if(i&&j){const q=i*n+j;ix.push(q,q-n-1,q-n,q,q-1,q-n-1)}})}
  for(const[o,f]of[[0,1],[M*n,-1]])for(let j=1;j<n-1;j++)f>0?ix.push(o,o+j,o+j+1):ix.push(o,o+j+1,o+j);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);add(toCreasedNormals(g,.8),HM,K);G.userData.knoflik=K;G.userData.barvaKnofliku=b=>{HM.map=b?null:T;HM.color.set(b||'#ffffff');HM.needsUpdate=true}}
 /* barva těla i s kruhovou deskou; bez hodnoty se vrátí výchozí černá */
 const CB=B.color.clone(),CD=BD.color.clone();G.userData.barva=b=>{b?(B.color.set(b),BD.color.set(b)):(B.color.copy(CB),BD.color.copy(CD))};
 G.scale.setScalar(.001);return G}
