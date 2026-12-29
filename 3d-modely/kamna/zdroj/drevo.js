/* Polena v prostoru pod popelníkem: štípané dřevo s kůrou. Poloha je spočítaná, aby na sobě opravdu ležela. */
import * as THREE from 'three';
import {KUSY,prurez} from './polena-tvar.js';
import {POLOHA} from './polena-poloha.js';
export function drevo(env,Z1){
 let s=23;const nah=()=>(s=(s*16807)%2147483647)/2147483647,PI=Math.PI,G=new THREE.Group();G.name='drevo';
 const pl=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 /* čelo: letokruhy kolem středu kmene, tmavší jádro, praskliny */
 const CELO=pl(512,512,(q,W)=>{const d=q.createImageData(W,W),r0=nah()*6;for(let y=0;y<W;y++)for(let x=0;x<W;x++){const X=x-W/2,Y=y-W/2,a=Math.atan2(Y,X),r=Math.hypot(X,Y)*(1+.03*Math.sin(3*a+r0)+.015*Math.sin(7*a)),l=.5+.5*Math.sin(r*.62+1.6*Math.sin(r*.035)),j=1/(1+Math.exp((r-118-10*Math.sin(2*a+1))/9)),k=.88+.1*l+(nah()-.5)*.13;d.data.set([(222-34*j)*k,(184-52*j)*k,(134-52*j)*k,255],(y*W+x)*4)}q.putImageData(d,0,0);
  q.lineCap='round';for(let i=0;i<26;i++){const a=nah()*2*PI;let r=20+nah()*90,b=a;const e=r+30+nah()*110;q.beginPath();q.moveTo(W/2+r*Math.cos(b),W/2+r*Math.sin(b));while(r<e){r+=9;b+=(nah()-.5)*.05;q.lineTo(W/2+r*Math.cos(b),W/2+r*Math.sin(b))}q.strokeStyle=`rgba(62,38,20,${.25+nah()*.4})`;q.lineWidth=.6+nah()*1.8;q.stroke()}});
 /* štípaná plocha: vlákna podél polena */
 const STIP=pl(512,512,(q,W)=>{q.fillStyle='#d8b27e';q.fillRect(0,0,W,W);for(let i=0;i<1500;i++){const x=nah()*W,l=60+nah()*380,y=nah()*W-l/2,t=nah();q.strokeStyle=t<.45?`rgba(120,78,40,${.05+nah()*.16})`:t<.9?`rgba(250,226,184,${.06+nah()*.2})`:`rgba(70,44,24,${.15+nah()*.25})`;q.lineWidth=.5+nah()*2.2;for(const o of[-W,0,W]){q.beginPath();q.moveTo(x,y+o);q.bezierCurveTo(x+nah()*8-4,y+o+l*.3,x+nah()*8-4,y+o+l*.6,x+nah()*6-3,y+o+l);q.stroke()}}});
 /* kůra: podélné rozpukané šupiny */
 const KURA=pl(512,512,(q,W)=>{q.fillStyle='#4a3829';q.fillRect(0,0,W,W);for(let i=0;i<900;i++){const x=nah()*W,y=nah()*W,w=5+nah()*16,h=18+nah()*60,g=70+nah()*60;q.fillStyle=`rgba(${g*1.12},${g*.9},${g*.7},${.3+nah()*.4})`;for(const o of[-W,0,W]){q.beginPath();q.ellipse(x,y+o,w/2,h/2,(nah()-.5)*.2,0,2*PI);q.fill()}}for(let i=0;i<260;i++){let x=nah()*W,y=nah()*W;q.strokeStyle=`rgba(20,13,8,${.4+nah()*.45})`;q.lineWidth=1+nah()*3.4;q.beginPath();q.moveTo(x,y);for(let k=0;k<6;k++){x+=(nah()-.5)*14;y+=10+nah()*16;q.lineTo(x,y)}q.stroke()}});
 const mt=(map,n,b)=>{const m=new THREE.MeshStandardMaterial({map,bumpMap:map,bumpScale:b,roughness:.95,metalness:0,envMap:env,envMapIntensity:.5,vertexColors:true,side:THREE.DoubleSide});m.name=n;return m};
 const MC=mt(CELO,'drevo-celo',.8),MS=mt(STIP,'drevo-stipane',1.2),MK=mt(KURA,'drevo-kura',2.5);
 const stin=(z,y)=>Math.min(1,.2+.8*Math.pow(Math.max(0,1-(Z1-z)/330),1.25))*(.72+.28*Math.min(1,y/110));  // hlouběji v prostoru je tma
 POLOHA.forEach(([px,py,ro],i)=>{const{body,dren,r}=prurez(i),L=KUSY[i][2],z1=Z1-3-((i*37)%23),co=Math.cos(ro),si=Math.sin(ro),f=i*2.7,NZ=16;
  /* obvod: dvě štípané plochy a kůra, každá zvlášť, aby zůstaly hrany */
  const kur=body.slice(1),mezi=(a,b,n)=>Array.from({length:n+1},(_,k)=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]),jad=body[0];
  const PLO=[[mezi(jad,kur[0],9),MS,'s'],[kur,MK,'k'],[mezi(kur[kur.length-1],jad,9),MS,'s']];
  const b3=(x,y,z,k)=>{const h=k?1-.0*z:1,X=x*h,Y=y*h;return[px+X*co-Y*si,py+X*si+Y*co,z]};
  const nerov=(x,y,z,t,n)=>{const e=n>0&&n<1?Math.sin(PI*n):0,v=t==='s'?-(1.1+1.1*Math.sin(z*.021+f+n*5)+.7*Math.sin(n*19+z*.008+f))*e:-(.8+.8*Math.sin(z*.05+n*14+f))*Math.min(1,e*3),q=Math.hypot(x,y)||1;return[x+x/q*v,y+y/q*v]};
  const obv=[];
  for(const[B,M,t]of PLO){const P=[],T=[],C=[],I=[],n=B.length;let d=0;for(let k=0;k<n;k++){if(k)d+=Math.hypot(B[k][0]-B[k-1][0],B[k][1]-B[k-1][1]);for(let j=0;j<=NZ;j++){const z=z1-L*j/NZ,[x,y]=nerov(B[k][0],B[k][1],z,t,k/(n-1)),p=b3(x,y,z);P.push(...p);T.push(d/170+i*.31,j/NZ*L/330+i*.17);const c=stin(z,p[1]);C.push(c,c,c);if(!j)obv.push([x,y]);if(k&&j){const a=(k-1)*(NZ+1)+j-1,b=k*(NZ+1)+j-1;I.push(a,a+1,b+1,a,b+1,b)}}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,M);o.name=t==='s'?'poleno-stipane':'poleno-kura';o.castShadow=o.receiveShadow=true;G.add(o)}
  for(const K of[0,1]){const z=K?z1-L:z1,P=[...b3(0,0,z)],T=[.5+(0-dren[0])/(2.1*r),.5+(0-dren[1])/(2.1*r)],C=[],I=[];C.push(...Array(3).fill(stin(z,py)));obv.forEach(([x,y],k)=>{const p=b3(x,y,z);P.push(...p);T.push(.5+(x-dren[0])/(2.1*r),.5+(y-dren[1])/(2.1*r));C.push(...Array(3).fill(stin(z,p[1])));const a=k+1,b=(k+1)%obv.length+1;K?I.push(0,b,a):I.push(0,a,b)});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,MC);o.name='poleno-celo';o.castShadow=o.receiveShadow=true;G.add(o)}});
 return G}
