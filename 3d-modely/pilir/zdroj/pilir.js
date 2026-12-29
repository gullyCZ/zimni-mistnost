/* Cihlový pilíř v pravém zadním rohu, trám T4 a trubka od kamen. Míry v cm, výšky od nové dlažby.
   Osy: X = vzdálenost od levé zdi s opačným znaménkem, Y nahoru, Z od zadní zdi. Pohled zepředu je tedy pohled na zadní zeď.
   Změřené: 50 cm podél pravé zdi, líc s levou hranou trámu (243 od levé zdi), spodek trámu 218, vstup trubky asi 22 pod trámem.
   Odhad: hloubka trubky v pilíři, místo kamen a tvar trubky (podle fotky), délka ukázaného kusu trámu. */
import * as THREE from 'three';
export const P={licna:243,zed:280,hloubka:50,vyska:236,tramDole:218,tramSirka:16,
 trubka:{r:6,y:25,z:196},kamna:{x:209.75,odZdi:13},tramKonec:125};
export const ANTRACIT='#5a5b5d';                                // stejný odstín jako lak kamen (kamna.js)
const JAS=[1.45,1.95];                                          // aby cihly v náhledu měly stejný odstín jako schválená zeď
export function pilir(D,env,kresli){
 const G=new THREE.Group();G.scale.setScalar(.01);const TL=new THREE.TextureLoader();
 const tex=u=>{const t=TL.load(u,kresli);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 const bin=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
 const add=(g,m,n)=>{const o=new THREE.Mesh(g,m);o.name=n;o.castShadow=o.receiveShadow=true;G.add(o);return o};
 const hb=bin(D.hb,Uint8Array),hc=bin(D.hc,Uint8Array),od=bin(D.od,Uint8Array),NZ=P.vyska*2+1,WB=P.hloubka*2+1,WC=(P.zed-P.licna)*2+1;
 const v=q=>(q-128)/80,HB=(a,i)=>v(hb[i*WB+(WB-1-a)]),HC=(a,i)=>v(hc[i*WC+a]);           // a = půlcentimetry od rohu, i = řádek odshora
 const cihly=n=>{const m=new THREE.MeshLambertMaterial({map:tex(D[n]),color:new THREE.Color().setScalar(n==='bok'?JAS[0]:JAS[1])});m.name='cihly-'+n;return m};
 /* jedna stěna: povrch podle skutečné hloubky spár, roh nepravidelně otlučený a společný pro obě stěny */
 const stena=(n,W,h1,h2,bod,nx,nz,uf,ven)=>{const p=[],u=[],no=[],ix=[];
  for(let i=0;i<NZ;i++){const w=v(od[i])+1;for(let a=0;a<W;a++){const d=a/2,ven_=h1(a,i)-.5*w*Math.exp(-d/(.55*w)),stranou=(h2(0,i)-.5*w)*Math.exp(-d/1.6);
    p.push(...bod(d,P.vyska-i/2,ven_,stranou));no.push(nx,0,nz);u.push(uf(a),1-i/(NZ-1))}}
  for(let i=0;i+1<NZ;i++)for(let a=0;a+1<W;a++){if(!ven((a+.5)/2,P.vyska-(i+.5)/2))continue;const q=i*W+a;ix.push(q,q+W,q+W+1,q,q+W+1,q+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(no,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);const m=cihly(n);m.side=THREE.DoubleSide;return add(g,m,n==='bok'?'pilir-bok':'pilir-celo')};
 const Tz=P.tramDole+1,Tx=P.tramSirka-.3;
 /* boční stěna v líci s trámem: nahoře je vidět bok trámu, pod ním cihly */
 stena('bok',WB,HB,HC,(d,z,k,pr)=>[-(P.licna-k),z,P.hloubka-d+pr],1,0,a=>1-a/(WB-1),(d,z)=>z<Tz);
 /* čelní stěna: trám do ní vchází */
 stena('celo',WC,HC,HB,(d,z,k,pr)=>[-(P.licna+d-pr),z,P.hloubka+k],0,1,a=>a/(WC-1),(d,z)=>z<Tz||d>Tx);
 /* maltové jádro, zadní a pravá strana jsou u zdí */
 {const M=new THREE.MeshLambertMaterial({color:0x8a7b68});M.name='malta';const k=(x0,x1,y0,y1,z0,z1)=>{const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);g.translate(-(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);add(g,M,'jadro')};
  k(P.licna+1.2,P.zed,0,Tz-.2,0,P.hloubka-1.2);k(P.licna+3,P.zed,Tz-.2,P.vyska-.1,0,P.hloubka-1.2)}
 /* trám T4: schválený tvar i textura, tady jen kus od zadní zdi */
 {const b=D.b4,X=bin(b.X,Int16Array),Z=bin(b.Z,Int16Array),y=bin(b.y,Int16Array),s=bin(b.s,Int16Array),sh=bin(b.sh,Uint8Array),p=[],u=[],c=[],ix=[],ym=y[b.ny-1];let N=0;while(N<b.ny&&y[N]/50<=P.tramKonec)N++;
  for(let j=0;j<N;j++)for(let k=0;k<b.ns;k++){const q=j*b.ns+k;p.push(-(X[q]/500+P.licna+8),Z[q]/500+P.tramDole,y[j]/50);u.push(s[k]/30000,y[j]/ym);const h=sh[q]/200;c.push(h,h,h);if(j&&k)ix.push(q,q-1,q-b.ns-1,q,q-b.ns-1,q-b.ns)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);
  const m=new THREE.MeshBasicMaterial({map:tex(D.t4),vertexColors:true,side:THREE.DoubleSide});m.name='tram';add(g,m,'tram-T4').receiveShadow=false;
  /* čelo uříznutého kusu a horní plocha */
  const o=[],I=(N-1)*b.ns;for(let k=0;k<b.ns;k++)o.push(new THREE.Vector2(p[(I+k)*3],p[(I+k)*3+1]));const r=new THREE.ShapeGeometry(new THREE.Shape(o));r.translate(0,0,p[I*3+2]);const rez=new THREE.MeshBasicMaterial({color:0x6b4527,side:THREE.DoubleSide});rez.name='tram-rez';add(r,rez,'tram-rez').receiveShadow=false;
  const h=[],hi=[];for(let j=0;j<N;j++){const a=j*b.ns*3,e=((j+1)*b.ns-1)*3;h.push(p[a],p[a+1],p[a+2],p[e],p[e+1],p[e+2]);if(j)hi.push(2*j-2,2*j-1,2*j+1,2*j-2,2*j+1,2*j)}const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute(h,3));t.setIndex(hi);const vr=new THREE.MeshBasicMaterial({color:0x4a2f1a,side:THREE.DoubleSide});vr.name='tram-vrch';add(t,vr,'tram-vrch').receiveShadow=false}
 /* trubka 12 cm: z hrdla svisle ven z oblouku, skládané koleno, šikmo k pilíři, skládané koleno a vodorovně do zdi */
 {const r=P.trubka.r,z1=P.trubka.z,x0=P.kamna.x,R=13,Rd=13,zs=75.2,zk=104,st=6;                       // st = rovný kousek před zdí
  const H=P.licna-x0-st-R,VV=z1-zk-R;const th=Math.atan2(H,VV),L=Math.hypot(H,VV),B=[];                 // B: x, z, směr (0 = svisle), druh
  const pus=(x,z,a,d)=>B.push([x,z,a,d]);let x=x0,z=zs;
  for(let i=0;i<=60;i++)pus(x0,zs+(zk-zs)*i/60,0,'t');
  for(let i=1;i<=60;i++){const a=th*i/60;pus(x0+Rd*(1-Math.cos(a)),zk+Rd*Math.sin(a),a,'k')}
  x=x0+Rd*(1-Math.cos(th));z=zk+Rd*Math.sin(th);for(let i=1;i<=60;i++)pus(x+L*Math.sin(th)*i/60,z+L*Math.cos(th)*i/60,th,'t');
  x+=L*Math.sin(th);z+=L*Math.cos(th);for(let i=1;i<=150;i++){const a=th+(Math.PI/2-th)*i/150;pus(x+R*(Math.cos(th)-Math.cos(a)),z+R*(Math.sin(a)-Math.sin(th)),a,'k')}
  const [ex,ez]=B[B.length-1];for(let i=1;i<=20;i++)pus(ex+(P.licna+5-ex)*i/20,ez,Math.PI/2,'t');
  let s=0;const S=B.map((b,i)=>{if(i)s+=Math.hypot(b[0]-B[i-1][0],b[1]-B[i-1][1]);return s}),kon=[];B.forEach((b,i)=>{if(i&&b[3]!==B[i-1][3])kon.push(S[i])});
  const pol=(i)=>{const b=B[i],q=S[i];let e=0;if(b[3]==='k'){const f=(q-kon[b[2]<=th+1e-6&&q<kon[1]+.01?0:2])/1.55;e=-.02+.17*Math.pow(Math.abs(Math.sin(Math.PI*f)),.7)}for(const k of kon)e+=.13*Math.exp(-(((q-k)/.28)**2));const zv=B[i][1];if(zv<81.6)e+=.22*Math.min(1,(81.6-zv)/.5);return r+e};
  const p=[],u=[],ix=[],M=72;B.forEach((b,i)=>{const c=Math.cos(b[2]),n=Math.sin(b[2]),q=pol(i);for(let k=0;k<=M;k++){const a=2*Math.PI*k/M,A=Math.cos(a)*q,E=Math.sin(a)*q;p.push(-(b[0]+A*c),b[1]-A*n,P.trubka.y+E);u.push(k/M,S[i]/40);if(i&&k){const w=M+1,j=i*w+k;ix.push(j,j-1,j-w-1,j,j-w-1,j-w)}}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
  {const n=g.attributes.normal,w=M+1;for(let i=0;i<B.length;i++){const a=i*w,b=a+M;const q=[0,1,2].map(k=>n.array[a*3+k]+n.array[b*3+k]),l=Math.hypot(...q);for(const j of[a,b])n.setXYZ(j,q[0]/l,q[1]/l,q[2]/l)}}
  /* plech: jemné podélné pruhy a stopy používání */
  const c=document.createElement('canvas');c.width=512;c.height=512;const q=c.getContext('2d');q.fillStyle='#b9b8b4';q.fillRect(0,0,512,512);let sd=5;const nah=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<900;i++){q.fillStyle=`rgba(${nah()<.5?'60,58,54':'240,240,238'},${.02+nah()*.04})`;q.fillRect(nah()*512,0,1+nah()*3,512)}for(let i=0;i<90;i++){const X=nah()*512,Y=nah()*512,w=20+nah()*70,f=q.createRadialGradient(X,Y,0,X,Y,w);f.addColorStop(0,'rgba(80,66,50,.05)');f.addColorStop(1,'rgba(80,66,50,0)');q.fillStyle=f;q.fillRect(0,0,512,512)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const m=new THREE.MeshStandardMaterial({map:t,metalness:.92,roughness:.36,envMap:env,envMapIntensity:1.25,side:THREE.DoubleSide});m.name='plech-trubky';add(g,m,'trubka');
  /* barva trubky: 'plech' je holý plech, jinak žáruvzdorný lak stejného vzhledu jako na kamnech */
  const obarvi=b=>{const h=b==='plech';m.map=h?t:null;m.color.set(h?0xffffff:b);m.metalness=h?.92:.35;m.roughness=h?.36:.5;m.envMapIntensity=h?1.25:1;m.needsUpdate=true};obarvi(ANTRACIT);
  G.userData={sklon:th*180/Math.PI,podTramem:P.tramDole-z1-r,trubka:obarvi}}
 return G}
