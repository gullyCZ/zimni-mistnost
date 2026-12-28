/* Sud KEG Euro 50 l: výška 532, průměr 408 mm. Tvar podle obrázku od uživatele , detaily jsou odhad. z = od podlahy, střed v ose. */
import * as THREE from 'three';
export const MIRY={vyska:53.2,prumer:40.8};
/* ateliérové okolí: svislé světlé a tmavé pásy, aby nerez vypadal jako na předloze */
export function studio(R){
 const c=document.createElement('canvas');c.width=1024;c.height=512;const q=c.getContext('2d');
 const g=q.createLinearGradient(0,0,1024,0),P=[[0,132],[.05,205],[.085,240],[.12,170],[.19,92],[.25,120],[.3,215],[.335,248],[.37,172],[.44,96],[.5,118],[.55,208],[.58,150],[.63,100],[.68,186],[.72,244],[.755,178],[.82,88],[.88,116],[.93,192],[1,132]];
 for(const[p,v]of P)g.addColorStop(p,`rgb(${v},${v},${v})`);q.fillStyle=g;q.fillRect(0,0,1024,512);
 const u=q.createLinearGradient(0,0,0,512);u.addColorStop(0,'rgba(168,170,173,.75)');u.addColorStop(.1,'rgba(196,198,201,.62)');u.addColorStop(.2,'rgba(236,238,241,.6)');u.addColorStop(.28,'rgba(240,242,245,.42)');u.addColorStop(.36,'rgba(214,216,219,.25)');u.addColorStop(.43,'rgba(110,113,118,.35)');u.addColorStop(.5,'rgba(110,113,118,.12)');u.addColorStop(.72,'rgba(128,131,136,.06)');u.addColorStop(.86,'rgba(176,178,181,.5)');u.addColorStop(1,'rgba(196,198,201,.85)');q.fillStyle=u;q.fillRect(0,0,1024,512);
 const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;const pm=new THREE.PMREMGenerator(R);return pm.fromEquirectangular(t).texture}
export function sud(env,w=4096){
 const G=new THREE.Group(),H=532,R0=194,RP=204,RL=197.5,TL=2.6,UZ=476;
 const mat=(color,roughness,k=1.15,o={})=>new THREE.MeshStandardMaterial({color,roughness,metalness:1,envMap:env,envMapIntensity:k,side:THREE.DoubleSide,...o});
 const N=mat(0xe5e6e7,.17),L=mat(0xeff0f1,.13),I=mat(0x9b9c9e,.3,.9),T=new THREE.MeshStandardMaterial({color:0x1b1b1c,roughness:.6});
 const add=(g,m)=>{const o=new THREE.Mesh(g,m);G.add(o);return o};
 /* hladká křivka profilu: body [r,z], mezi nimi zaoblené přechody */
 const hlad=(p,n)=>new THREE.CatmullRomCurve3(p.map(([r,z])=>new THREE.Vector3(r,z,0)),false,'centripetal').getPoints(n).map(v=>[v.x,v.y]);
 const lat=(p,m,n=200,z0,vys)=>{const g=new THREE.LatheGeometry(p.map(([r,z])=>new THREE.Vector2(r,z)),n);if(vys){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,(p[i%p.length][1]-z0)/vys)}const o=add(g,m);o.rotation.x=Math.PI/2;return o};
 /* obruč: rovné boky, oblá špička, u těla drobný přechod */
 const obruc=z=>hlad([[R0,z-21],[R0+.6,z-18],[R0+3.6,z-14],[RP-2.4,z-6.5],[RP-.2,z-2],[RP-.2,z+2],[RP-2.4,z+6.5],[R0+3.6,z+14],[R0+.6,z+18],[R0,z+21]],54);
 const svar=z=>[[R0,z-2],[R0-.9,z-.6],[R0-.9,z+.6],[R0,z+2]];
 const rovne=(a,b)=>{const n=Math.max(2,Math.round((b-a)/12));return Array.from({length:n-1},(_,i)=>[R0,a+(b-a)*(i+1)/n])};
 lat([...hlad([[190,42],[191.5,46],[196.2,49],[196.8,52],[195,55.5],[R0,59]],24),...rovne(59,167),...obruc(188),...rovne(209,260),...svar(262),...rovne(264,317),...obruc(338),...rovne(359,414),...svar(416),...hlad([[R0,420],[195.4,424],[196.6,429],[195,434],[191,438],[189.6,442]],24)],N);
 /* lemy s úchyty a odtokovými otvory */
 const h=w/8,otv=[-.62,Math.PI-.62];
 const maska=(z0,vys,D)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,w,h);q.fillStyle='#000';const kx=w/(2*Math.PI*RL),ky=h/vys;
  for(const[a,z,dx,dz]of D)for(const o of[-w,0,w]){const r=dz/2,x=((a/(2*Math.PI)+1)%1)*w+o,y=h-(z-z0)*ky,s=dx/2-r;q.beginPath();q.ellipse(x+s*kx,y,r*kx,r*ky,0,-Math.PI/2,Math.PI/2);q.ellipse(x-s*kx,y,r*kx,r*ky,0,Math.PI/2,Math.PI*1.5);q.fill()}
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t};
 const lem=(p,z0,vys,D,e1=0,e2=0)=>{for(const[m,d,e]of[[N,0,e1],[I,TL,e2]]){const k=m.clone();k.alphaMap=maska(z0,vys,D.map(([a,z,x,y])=>[a,z,x+2*e,y+2*e]));k.alphaTest=.5;lat(p.map(([r,z])=>[r-d,z]),k,240,z0,vys)}};
 const UD=112,UV=33;
 lem(hlad([[189.6,440],[190.4,444],[194,451],[196.8,459],[RL,468],[RL,490],[RL,508],[RL,522]],70),440,82,otv.map(a=>[a,UZ+4,UD,UV]),6,2.2);
 lem(hlad([[RL-1,8],[RL,14],[RL,24],[196.6,31],[193.5,37],[190.4,41],[190,44]],60),8,36,[-.95,1.15,3.2,4.7].map(a=>[a,33,24,9]));
 /* horní okraj stočený dovnitř, zvenku plynule navazuje na lem */
 lat(hlad([[RL,518],[RL-.2,523],[RL-2.5,528],[RL-7,531.3],[RL-11.5,531.6],[RL-16,529],[RL-18,524.5],[RL-17,519.5],[RL-13,516.5],[RL-8,516],[RL-3,517.5]],70),L,240);
 lat(hlad([[RL-1,9],[RL-1.6,5],[RL-4.5,1.5],[RL-9,.2],[RL-13.5,1.8],[RL-16,6],[RL-14,11],[RL-8,13]],44),N,240);
 /* úchyty: výlis z téhož plechu, okraj otvoru se plynule ohýbá dovnitř */
 for(const a of otv){const r=UV/2,s=UD/2-r,n=28,o=[];
  for(let i=0;i<n;i++)o.push([-s+2*s*i/n,-r,0,-1]);for(let i=0;i<n;i++){const t=-Math.PI/2+Math.PI*i/n;o.push([s+r*Math.cos(t),r*Math.sin(t),Math.cos(t),Math.sin(t)])}
  for(let i=0;i<n;i++)o.push([s-2*s*i/n,r,0,1]);for(let i=0;i<n;i++){const t=Math.PI/2+Math.PI*i/n;o.push([-s+r*Math.cos(t),r*Math.sin(t),Math.cos(t),Math.sin(t)])}
  const B=6.6,pr=[[B+.6,-.06]];for(let i=0;i<=12;i++){const t=Math.PI/2*i/12;pr.push([B-B*Math.sin(t),-.06+B-B*Math.cos(t)-.0])}pr.push([0,B+2],[0,B+3.4]);
  const P=[],X=[],m=pr.length,k=o.length;for(const[x,z,nx,nz]of o)for(const[e,d]of pr){const f=a+(x+nx*e)/RL,q=RL-d;P.push(q*Math.sin(f),-q*Math.cos(f),UZ+4+z+nz*e)}
  for(let i=0;i<k;i++)for(let j=0;j<m-1;j++){const A=i*m+j,C=(i+1)%k*m+j;X.push(A,C,A+1,C,C+1,A+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(X);g.computeVertexNormals();add(g,N)}
 /* víko a dno; u lemu je víko tmavší, protože tam nedopadá světlo */
 const klen=hlad([[193,438],[186,446],[172,455],[150,463],[110,472],[70,478.5],[40,481.5],[0,482]],60);
 {const g=new THREE.LatheGeometry(klen.map(([r,z])=>new THREE.Vector2(r,z)),160),n=g.attributes.position.count,f=new Float32Array(n*3);for(let i=0;i<n;i++){const r=klen[i%klen.length][0],s=1-.68*THREE.MathUtils.smoothstep(r,105,182)-.35*(1-THREE.MathUtils.smoothstep(r,40,62));f[3*i]=f[3*i+1]=f[3*i+2]=s}g.setAttribute('color',new THREE.BufferAttribute(f,3));const o=add(g,mat(0xe6e7e8,.4,.98,{vertexColors:true}));o.rotation.x=Math.PI/2}
 {const d=hlad([[191,47],[185,45],[172,38],[150,31],[110,23.5],[60,18.5],[0,17]],50),g=new THREE.LatheGeometry(d.map(([r,z])=>new THREE.Vector2(r,z)),160),n=g.attributes.position.count,f=new Float32Array(n*3);for(let i=0;i<n;i++){const s=1-.6*THREE.MathUtils.smoothstep(d[i%d.length][0],120,186);f[3*i]=f[3*i+1]=f[3*i+2]=s}g.setAttribute('color',new THREE.BufferAttribute(f,3));add(g,mat(0xe6e7e8,.4,1.0,{vertexColors:true})).rotation.x=Math.PI/2}
 /* hrdlo: kuželová příruba, válec a široký límec s ventilem */
 lat(hlad([[45,480],[44.5,484],[41,489],[35,493],[30,495],[28.4,498]],30),N,96);
 lat([[28.4,497],[28.4,511]],N,96);
 lat(hlad([[28.4,510],[31,511.5],[35,513.2],[36.4,515.5],[35.6,518],[33.5,519]],26),L,96);
 lat([[33.6,519],[18.2,519],[17.6,518.4],[17.6,515]],L,96);
 lat([[17.8,515.6],[11.4,515.6]],T,64);lat(hlad([[11.8,514.5],[11.6,517.4],[10.4,518.6],[6,519],[0,519]],16),L,64);
 G.scale.setScalar(.001);return G}
