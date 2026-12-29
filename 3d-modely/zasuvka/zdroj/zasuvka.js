/* Zásuvka s odklápěcím víčkem z bakelitu, v mm. x doprava, y nahoru, z = od zdi do místnosti (0 = zeď), střed = osa dutiny.
   Změřil uživatel: výška bez matice 83, hloubka od zdi po vršek jazýčku 65, spára mezi spodkem a krytem 38 od zdi. Tvar podle fotky zepředu a podle fotek skutečného kusu (zboku, zezadu, otevřená).
   Průměr krytu 65 je převzatý z vypínače, dutina 43 a rozteč zdířek 19 podle běžné zásuvky; ostatní je odhad z fotek.
   G.userData.vicko(stupně) otevře víčko, G.userData.matice(mm) vyšroubuje matici, G.userData.barva(hex) změní barvu. */
import * as THREE from 'three';
import {toCreasedNormals as ostre,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const toCreasedNormals=(g,u)=>mergeVertices(ostre(g,u),1e-5);
export const MIRY={sirka:8,vyska:8.3,kryt:6.5,hloubka:6.5,spara:3.8};
export function zasuvka(env){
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
 const R=32.5,SY=[28.2,-30.7],VIC=d=>[[0,0,R-d],[0,-31.9,6.7-d]],SP=38,VR=45;                            // SP = spára mezi spodkem a víčkem, VR = plocha oušek
 const tvar=O=>{const q=new THREE.Shape();O.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();return q};
 /* spodek: vzadu plný kosočtverec, jeho boky přecházejí asi v půlce vývodky do válce; v rozích je šikmá plocha a v ní otvor pro šroub */
 const DES=d=>[[34.5,0,5.5-d],[-34.5,0,5.5-d],[14.5,25.5,2-d*.6],[-14.5,25.5,2-d*.6],[0,-33,4.6-d]],PAT=10,HR=19.6,OT=[34.9,3,7.5],LEM=[-1.36,1.03];     // PAT = tloušťka rohu, HR = kde začíná hladký válec, OT = otvor pro šroub [x, poloměr, dno]
 {const N=800,V=obalK(VIC(1)),H=obalK(VIC(1.9)),D=obalK(DES(0)),hl=t=>t<=0?0:t>=1?1:t*t*(3-2*t),K=8.6/(HR-PAT);
  const pol=(O,a)=>polomer(O,a),tvarR=(d,v,h)=>{if(h<=PAT)return d;if(d<=v)return d+(v-d)*hl((h-PAT)/(21.5-PAT));const f=v+Math.max(0,K*(HR-h)),k=.8;return Math.max(v,Math.min(d,f)-Math.max(0,k-Math.abs(d-f))**2/(4*k))};
  const z=[-1];for(let i=1;i<=6;i++)z.push(2+(PAT-2)*i/6);for(let i=1;i<=48;i++)z.push(PAT+(HR-PAT)*i/48);for(let i=1;i<=24;i++)z.push(HR+(SP-.8-HR)*i/24);z.push(SP-.2);
  const rD=[],rV=[],rH=[],lem=[];for(let j=0;j<=N;j++){const a=2*PI*j/N,b=a>PI?a-2*PI:a,c=Math.cos(b)<0?(b>0?PI-b:-PI-b):b;rD.push(pol(D,a));rV.push(pol(V,a));rH.push(pol(H,a));lem.push(c>LEM[0]&&c<LEM[1])}
  /* výřez sítě kolem otvoru v obou rozích */
  const J=Math.round(.128*N/(2*PI)),I0=8,I1=6+47,vyr=(i,j)=>i>I0&&i<=I1&&[0,N/2].some(m=>{let q=j-1-m;if(q>N/2)q-=N;return q>=-J&&q<J});
  const p=[],ix=[];z.forEach((h0,i)=>{for(let j=0;j<=N;j++){const a=2*PI*j/N,h=i?h0:lem[j]?0:2,r=i===z.length-1?rH[j]:tvarR(rD[j],rV[j],h);p.push(r*Math.cos(a),r*Math.sin(a),h);if(i&&j&&!vyr(i,j)){const q=i*(N+1)+j;ix.push(q,q-1,q-N-1,q-1,q-N-2,q-N-1)}}});
  for(const m of[0,PI]){const o=[],da=2*PI/N;for(let j=-J;j<J;j++)o.push([j*da,z[I0]]);for(let i=I0;i<I1;i++)o.push([J*da,z[i]]);for(let j=J;j>-J;j--)o.push([j*da,z[I1]]);for(let i=I1;i>I0;i--)o.push([-J*da,z[i]]);
   const v0=pol(V,0),zs=HR-(OT[0]-v0)/K,kru=o.map(([a,h])=>{const u=Math.atan2(a/.128,(zs-h)/((z[I1]-z[I0])/2)),x=OT[0]+OT[1]*Math.cos(u),y=OT[1]*Math.sin(u),b=Math.atan2(y,x);return[b,HR-(Math.hypot(x,y)-pol(V,b))/K,x,y]}),n=o.length,T=10,f=p.length/3,sg=m?-1:1;
   for(let t=0;t<=T;t++)o.forEach(([a,h],k)=>{const w=t/T,b=a+(kru[k][0]-a)*w,g=h+(kru[k][1]-h)*w,r=t===T?Math.hypot(kru[k][2],kru[k][3]):tvarR(pol(D,b),pol(V,b),g);p.push(sg*r*Math.cos(b),sg*r*Math.sin(b),g);if(t){const e=f+t*n+k,l=f+t*n+(k+n-1)%n;ix.push(l,l-n,e,e,l-n,e-n)}});
   /* stěna otvoru a jeho dno, stejný bakelit */
   const q=[],iq=[];kru.forEach(([,g,x,y])=>q.push(sg*x,sg*y,g));kru.forEach(([,,x,y])=>q.push(sg*x,sg*y,OT[2]));for(let k=0;k<n;k++){const e=k,l=(k+n-1)%n;iq.push(l,e,l+n,e,e+n,l+n)}add(sit(q,iq,.6),BD);
   const d=add(new THREE.RingGeometry(1.7,OT[1]+.02,48),BD);d.position.set(sg*OT[0],0,OT[2]);const c=add(new THREE.CircleGeometry(1.75,32),TMA);c.position.set(sg*OT[0],0,OT[2]-.05);const c2=add(new THREE.CircleGeometry(1.7,32),TMA);c2.rotation.y=PI;c2.position.set(sg*OT[0],0,-.03)}
  add(sit(p,ix,.6),B);
  /* zadní strana: vyvýšený okraj, uvnitř zapuštěné dno se dvěma kruhy a čtyřmi důlky */
  const dno=add(new THREE.ShapeGeometry(tvar(obalK(DES(.02)))),BD);dno.rotation.y=PI;dno.position.z=2;
  const O=obalK(DES(.04)),I=obalK(DES(3.4)),A=[];for(let i=0;i<=400;i++)A.push(-PI+2*PI*i/400);
  for(const s of[1,-1]){const bod=(Q,a)=>{const r=polomer(Q,a);return[r*Math.cos(a),r*Math.sin(a)]},[a0,a1]=LEM,n=90,V1=[];for(let i=0;i<=n;i++)V1.push(bod(O,a0+(a1-a0)*i/n));for(let i=n;i>=0;i--)V1.push(bod(I,a0+(a1-a0)*i/n));const o=vytah(tvar(s>0?V1:V1.map(([x,y])=>[-x,y]).reverse()),0,2.5,0,B,G,2)}
  const kr=(x,y,r0,r1,h)=>{const o=add(new THREE.LatheGeometry([[r1,0],[r1-.35,h],[r0,h],[r0,0]].map(q=>new V2(...q)),48),BD);o.rotation.x=-PI/2;o.position.set(x,y,2.02);return o};
  for(const x of[-18.6,18.6]){kr(x,0,0,6.1,.55);kr(x,0,6.7,7.2,.18)}
  for(const[x,y]of[[-6.6,21.5],[6.2,21.5],[-6.4,-22.6],[6.4,-22.6]]){const o=add(new THREE.CircleGeometry(2.3,32),TMA);o.rotation.y=PI;o.position.set(x,y,1.97);kr(x,y,2.3,2.6,.2)}}
 const lat=(pr,m,par=G,n=128)=>{const o=add(new THREE.LatheGeometry(pr.map(q=>new V2(...q)),n),m,par);o.rotation.x=PI/2;return o};
 const krivka=(b,n)=>new THREE.CatmullRomCurve3(b.map(([r,z])=>new THREE.Vector3(r,z,0)),false,'centripetal').getPoints(n).map(v=>[v.x,v.y]);
 /* hladká křivka danými body [x, hodnota] bez vlnek a překmitů */
 const mezi=(T,x)=>{const n=T.length;if(x<=T[0][0])return T[0][1];if(x>=T[n-1][0])return T[n-1][1];const sk=i=>(T[i+1][1]-T[i][1])/(T[i+1][0]-T[i][0]),m=i=>{if(i===0)return sk(0);if(i===n-1)return sk(n-2);const a=sk(i-1),b=sk(i);return a*b<=0?0:2*a*b/(a+b)};let i=1;while(x>T[i][0])i++;const h=T[i][0]-T[i-1][0],t=(x-T[i-1][0])/h,u=1-t;return T[i-1][1]*(1+2*t)*u*u+m(i-1)*h*t*u*u+T[i][1]*t*t*(3-2*t)-m(i)*h*t*t*u};
 const OCEL=kov(0xb4b2ad,.3);
 /* zrnitý povrch pásku na víčku */
 const zrno=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.fillStyle='#808080';q.fillRect(0,0,256,256);let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;q.filter='blur(2px)';for(let i=0;i<1500;i++){const v=90+r()*90|0;q.fillStyle=`rgb(${v},${v},${v})`;q.beginPath();q.arc(r()*256,r()*256,1+r()*4,0,7);q.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
 const BV=lesk(0x070708,.4,.22,{clearcoat:.3,clearcoatRoughness:.3});
 const BP=lesk(0x080809,.42,.45,{clearcoat:.22,clearcoatRoughness:.4,bumpMap:zrno,bumpScale:.5});
 /* kryt: spára, spodní lem s ouškem, klenba, osazení pro víčko a dutina */
 vytah(tvar(obalK(VIC(1.7))),SP-.9,SP+.4,0,TMA);
 {const s=tvar(obalK([[0,0,R-.9],[0,-31.9,6.7]]));const h=new THREE.Path();h.absarc(0,SY[1],3.9,0,2*PI,true);s.holes.push(h);const d=new THREE.Path();d.absarc(0,0,24,0,2*PI,true);s.holes.push(d);vytah(s,SP,VR,1,B)}
 const OSA=[35.5,52.5],LED=53.6,DNO=38.2;                                          // osa závěsu [y, z], osazení pod víčkem, dno dutiny
 {const c=[[R-1.4,SP+.02],[R-.5,SP+.1],...krivka([[R-.1,SP+.6],[R,41.5],[31.9,45],[31.1,48.2],[29.7,51],[27.8,53.3],[26.2,54.7],[25.2,55.2],[24.7,55.15],[24.45,54.8]],80),[24.4,LED+.25],[24.15,LED],[22,LED],[21.6,LED-.15],[21.45,LED-.5],[21.1,46],[20.8,DNO+1],[20.5,DNO+.25],[19.9,DNO],[19.2,DNO]];
  const N=540,p=[],ix=[];c.forEach(([r,z],i)=>{for(let j=0;j<=N;j++){const a=2*PI*j/N,x=r*Math.cos(a),y=r*Math.sin(a);let h=z;if(r>21.7){if(y>0){const t=Math.max(0,Math.min(1,(Math.abs(x)-9.4)/4.2));h=Math.min(h,LED+(55.6-LED)*t*t*(3-2*t))}for(const sy of SY){const d=Math.hypot(x,y-sy),q=sy>0?3.6:3.95;if(d<q+1.25){const t=Math.max(0,Math.min(1,(d-q)/1.25));h=Math.min(h,40+(h-40)*t*t*(3-2*t))}}}p.push(x,y,h);if(i&&j){const q=i*(N+1)+j;ix.push(q,q-1,q-N-1,q-1,q-N-2,q-N-1)}}});
  add(sit(p,ix,.8),B);
  /* dno dutiny s otvory */
  const D=new THREE.Shape();D.absarc(0,0,19.4,0,2*PI,false);for(const[x,y,r]of[[-9.5,0,3],[9.5,0,3],[0,10.2,2.75]]){const h=new THREE.Path();h.absarc(x,y,r,0,2*PI,true);D.holes.push(h)}const o=vytah(D,DNO-3,DNO+.35,.25,BD);
  for(const x of[-9.5,9.5]){const S=new THREE.Group();S.position.set(x,0,0);G.add(S);lat([[2.98,DNO-2.9],[2.98,DNO-.5],[2.4,DNO-.7],[2.4,DNO-2.9]],OCEL,S,40);lat([[3,DNO-2.9],[0,DNO-2.9]],TMA,S,32);lat([[3,DNO+.3],[3.6,DNO+.62],[3.9,DNO+.3]],BD,S,48)}
  const K=new THREE.Group();K.position.set(0,10.2,0);G.add(K);lat([[2.75,DNO-2.5],[0,DNO-2.5]],TMA,K,32);lat([[2.4,DNO-2.5],[2.4,DNO+12],[2.25,DNO+13],[1.7,DNO+13.9],[.9,DNO+14.35],[0,DNO+14.45]],OCEL,K,48)}
 /* šrouby krytu */
 SY.forEach((y,i)=>{const S=new THREE.Group();S.position.set(0,y,0);S.rotation.z=[1.2,-.35][i];G.add(S);const h=i?VR-1.2:47.5;lat([[4,h-3],[0,h-3]],TMA,S,40);lat([[3.2,h-3],[3.2,h-.7],[2.9,h-.3],[1.7,h-.05],[0,h]],SR,S,48);const o=add(new THREE.BoxGeometry(6.3,.75,.5),TMA,S);o.position.z=h-.12;o.castShadow=false});
 /* závěs: krček se šroubem, dvě velká zaoblená ouška, která vyrůstají z klenby, a příčka, která je nahoře spojuje */
 {const a0=Math.acos(11.6/23),y0=Math.sqrt(23*23-11.6*11.6),obd=(x,y1,y2,z1,z2,b)=>{const q=new THREE.Shape();q.moveTo(-x,y1);q.lineTo(x,y1);q.lineTo(x,y2);q.lineTo(-x,y2);q.closePath();return vytah(q,z1,z2,b,B,G,2)};   // dvě plošky, mezi nimi zůstává zaoblený kryt
  const m=new THREE.Shape();m.moveTo(11.6,y0);m.lineTo(13.2,21.6);m.quadraticCurveTo(14.2,26.5,11.8,32.3);m.lineTo(-11.8,32.3);m.quadraticCurveTo(-14.2,26.5,-13.2,21.6);m.lineTo(-11.6,y0);m.absarc(0,0,23,PI-a0,a0,true);const h2=new THREE.Path();h2.absarc(0,SY[0],3.6,0,2*PI,true);m.holes.push(h2);vytah(m,42,LED+.02,.3,B,G,2);
  for(const q of[1,-1]){const o=obd(1.9,26,33,SP+.4,43.6,.25);o.position.x=q*10.5}
  const zad=[[39,43.4],[40.9,44.2],[42.5,45.9],[43.7,48.3],[44.3,51]],pri=new THREE.Shape();[[31.5,43.4],...Array.from({length:22},(_,i)=>{const y=39+5.3*i/21;return[y,mezi(zad,y)]}),[44.4,52.9],[44.2,53.6],[43.6,54],[42.2,54],[42.2,51.6],[41.6,49.4],[40.4,47.6],[38.6,46.5],[36.5,46.2],[31.5,46.2]].forEach((q,i)=>i?pri.lineTo(...q):pri.moveTo(...q));pri.closePath();const o=add(new THREE.ExtrudeGeometry(pri,{depth:22.4,bevelEnabled:false}),B);{const M=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(1,0,0));o.applyMatrix4(M);o.position.x=-11.2}
  for(const q of[1,-1]){const cesta=new THREE.CatmullRomCurve3([[28.6,12.2],[25.6,17.6],[21.8,21.9],[18,25],[15.2,28],[13.9,31.2],[13.6,35.5],[13.35,39.5],[13.2,44.4]].map(([x,y])=>new THREE.Vector3(x,y,0)),false,'centripetal').getPoints(220),p=[],ix=[];let n=0;
   cesta.forEach((b,i)=>{const A=cesta[Math.max(0,i-1)],C=cesta[Math.min(cesta.length-1,i+1)],l=Math.hypot(C.x-A.x,C.y-A.y),nx=-(C.y-A.y)/l,ny=(C.x-A.x)/l,y=b.y,horni=y<41.35?mezi([[12.2,48.4],[17.6,51.2],[21.9,53.8],[25,56],[28,57.3],[31.5,58.2],[35,58.55],[38,57.9],[40,56.6],[41.3,54.8]],y):y>43.5?54-1.1*((y-43.5)/.9)**2:54,dolni=y<39?43.4:mezi(zad,y),tl=mezi([[12.2,.5],[18,2],[25,3.3],[35.5,3.8],[40,3.3],[44.4,3]],y),rr=Math.min(1.2,tl*.42),r2=y>30?.8:.05,pr=[[r2,dolni]];
    for(let k=1;k<=4;k++){const a=PI/2*k/4;pr.push([r2-r2*Math.sin(a),dolni+r2-r2*Math.cos(a)])}
    for(let k=0;k<=7;k++){const a=PI/2*k/7;pr.push([rr-rr*Math.cos(a),horni-rr+rr*Math.sin(a)])}for(let k=0;k<=7;k++){const a=PI/2*k/7;pr.push([tl-rr+rr*Math.sin(a),horni-rr+rr*Math.cos(a)])}pr.push([tl,dolni]);n=pr.length;
    pr.forEach(([d,h],j)=>{p.push(q*(b.x+nx*d),b.y+ny*d,h);if(i&&j){const e=i*n+j;q<0?ix.push(e,e-1,e-n,e-1,e-n-1,e-n):ix.push(e,e-n,e-1,e-1,e-n,e-n-1)}if(i&&j===n-1){const e=i*n+j,f=i*n;q<0?ix.push(f,e,f-n,e,e-n,f-n):ix.push(f,f-n,e,e,f-n,e-n)}})});
   const z0=(cesta.length-1)*n;for(let j=1;j<n-1;j++)q>0?ix.push(z0,z0+j+1,z0+j):ix.push(z0,z0+j,z0+j+1);add(sit(p,ix,.75),B)}
  /* osička závěsu a pružina */
  const c=(r,l,m2,x,sg=28)=>{const o=add(new THREE.CylinderGeometry(r,r,l,sg),m2);o.rotation.z=PI/2;o.position.set(x,...OSA);return o};c(1.15,28.1,OCEL,0);for(const q of[1,-1])c(1.55,.1,TMA,q*13.62);
  const pz=[];for(let i=0;i<=360;i++){const a=2*PI*i/36;pz.push(new THREE.Vector3(-4.6+9.2*i/360,OSA[0]+2.3*Math.cos(a),OSA[1]+2.3*Math.sin(a)))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pz),720,.42,8),OCEL)}
 /* hrdlo pro kabel a matice jako samostatný díl */
 {const VZ=21,N=128,prst=(L,m,par=G)=>{const p=[],ix=[];L.forEach(([y,r],i)=>{for(let j=0;j<=N;j++){const a=2*PI*j/N;p.push(r*Math.cos(a),y,VZ+r*Math.sin(a));if(i&&j){const q=i*(N+1)+j;ix.push(q,q-N-1,q-1,q-1,q-N-1,q-N-2)}}});return add(sit(p,ix,.6),m,par)};
  prst([[18,13],[43.4,13],[43.9,12.85],[44.25,12.5],[44.4,12],[44.4,8]],B);
  {const Z=new THREE.Group();Z.position.set(0,0,VZ);Z.rotation.x=-PI/2;G.add(Z);vytah(tvar(obalK([[0,0,12.9],[12.5,8.7,.8],[-12.5,8.7,.8]])),18,43.5,.5,B,Z,4)}
  const MA=new THREE.Group();G.add(MA);const h=new THREE.Shape(Array.from({length:6},(_,i)=>new V2(11.7*Math.cos(i*PI/3),11.7*Math.sin(i*PI/3)))),d=new THREE.Path();d.absarc(0,0,7.4,0,2*PI,true);h.holes.push(d);const A=new THREE.Group();A.position.set(0,0,VZ);A.rotation.x=-PI/2;MA.add(A);vytah(h,46.5,51.2,.5,MT,A,4);prst([[44.75,8],[44.75,11.3],[45,11.7],[46.3,11.7],[46.6,11.4],[46.65,10],[46.8,8]],MT,MA);
  const zv=[];for(let y=34;y<44.5;y+=.75)zv.push([y,9.6],[y+.38,10.05]);prst(zv,MT,MA);const t=add(new THREE.CircleGeometry(7.5,40),TMA,A);t.position.z=47.5;G.userData.matice=mm=>{MA.position.y=mm}}
 /* odklápěcí víčko: otáčí se kolem osy závěsu */
 {const W=new THREE.Group();W.position.set(0,...OSA);G.add(W);const V=new THREE.Group();V.position.set(0,-OSA[0],-OSA[1]);W.add(V);
  const SK=.079,pr=[[0,56.6],[18.4,56.6],[18.7,56.3],[18.8,52.2],[19.2,51.8],[20.1,51.8],[20.5,52.2],[20.6,LED+.2],[23.3,LED+.2],[23.8,LED+.6],...krivka([[23.95,55.2],[23.95,56.4],[23.7,57.5],[23,58.5],[21.8,59.15],[19.5,59.55],[14,59.8],[7,59.95],[0,60]],60)],nv=200,pv=[],iv=[];
  pr.forEach(([r,h],i)=>{const w=i<8?0:Math.max(0,Math.min(1,(h-55.2)/2.8));for(let j=0;j<=nv;j++){const a=2*PI*j/nv,y=r*Math.sin(a);pv.push(r*Math.cos(a),y,h-SK*y*w);if(i&&j){const q=i*(nv+1)+j;iv.push(q,q-1,q-nv-1,q-1,q-nv-2,q-nv-1)}}});add(sit(pv,iv,.7),BV,V);
  /* pásek od závěsu přes celé víčko až k jazýčku */
  const val=(y,r,z0)=>z0+Math.sqrt(Math.max(0,r*r-(y-OSA[0])**2)),TOP=[[-31,64.2],[-30.75,64.75],[-30.2,65],[-29.2,64.85],[-27.6,64.15],[-25.6,62.95],[-24,62.1],[-23.2,61.9],[-22.75,61.95],[-22.45,62.6],[-22.1,62.78],...[-15,-5,5,15,25,35.5].map(y=>[y,58.2+SK*(35.5-y)])],SPO=[[-31,63.6],[-30.4,62.6],[-29.4,61.9],[-28,61],[-26.8,59.9],[-25.9,58.5],[-25.3,57.2],[-24.6,56.9],[-20,56.9],[18,56.6],[26,55.9],[32,55.6],[35.5,55.5]],SIR=[[-30.9,5.8],[-29.6,6.9],[-27,7.3],[-20,7.6],[0,8.1],[20,8.7],[35,9.1],[42,9.1]],p=[],uv=[],ix=[],M=190;let n=0;
  for(let i=0;i<=M;i++){const y=i<=70?-31+9.2*i/70:i<=150?-21.8+57.3*(i-70)/80:35.5+5.65*Math.sin(PI/2*(i-150)/40),e=i<14?Math.sqrt(1-(1-i/14)**2):1,w=mezi(SIR,y)*(.55+.45*e),h=y>35.5?val(y,5.7,OSA[1]):mezi(TOP,y),d=y>35.5?Math.min(h-.3,val(y,3,OSA[1])):mezi(SPO,y),rr=Math.min(1,(h-d)*.42),o=[[w,d]];for(let k=0;k<=6;k++){const a=PI/2*k/6;o.push([w-rr+rr*Math.cos(a),h-rr+rr*Math.sin(a)])}for(let k=1;k<8;k++){const x=(w-rr)*(1-k/8);o.push([x,h+.1*(1-(x/(w-rr))**2)])}const v=[...o,[0,h+.1],...o.slice().reverse().map(([x,z])=>[-x,z])];n=v.length;v.forEach(([x,z],j)=>{p.push(x,y,z);uv.push(x/16,y/16+z/40);if(i&&j){const q=i*n+j;ix.push(q,q-n,q-1,q-1,q-n,q-n-1)}});if(i){const f=i*n,g=f+n-1;ix.push(f,f-n,g,g,f-n,g-n)}}
  for(let j=1;j<n-1;j++){ix.push(0,j,j+1);const f=M*n;ix.push(f,f+j+1,f+j)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);add(toCreasedNormals(g,.7),BP,V);
  /* oka závěsu na osičce */
  for(const x of[-7.2,7.2]){const o=add(new THREE.CylinderGeometry(3.6,3.6,3.9,36),B,V);o.rotation.z=PI/2;o.position.set(x,...OSA)}
  /* vystouplá značka kapky */
  const k=new THREE.Shape();k.moveTo(0,2.7);k.bezierCurveTo(.35,1.1,1,.1,1,-.8);k.bezierCurveTo(1,-1.6,.55,-2,0,-2);k.bezierCurveTo(-.55,-2,-1,-1.6,-1,-.8);k.bezierCurveTo(-1,.1,-.35,1.1,0,2.7);const kp=vytah(k,57.6,59.35,.28,BP,V,3);kp.position.y=26.6;
  G.userData.vicko=st=>{W.rotation.x=-st*PI/180}}
 /* barva těla, krytu i víčka; bez hodnoty se vrátí výchozí černá */
 const MM=[B,BD,BP,BV],CC=MM.map(m=>m.color.clone());G.userData.barva=b=>MM.forEach((m,i)=>b?m.color.set(b):m.color.copy(CC[i]));
 G.scale.setScalar(.001);return G}
