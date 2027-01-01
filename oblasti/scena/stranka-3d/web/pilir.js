/* Cihlový pilíř v pravém zadním rohu, trám T4 a trubka od kamen. Míry v cm, výšky od nové dlažby.
   Osy: X = vzdálenost od levé zdi s opačným znaménkem, Y nahoru, Z od zadní zdi. Pohled zepředu je tedy pohled na zadní zeď.
   Změřené: 50 cm podél pravé zdi, líc s levou hranou trámu (243 od levé zdi), spodek trámu 218, vstup trubky asi 22 pod trámem.
   Odhad: hloubka trubky v pilíři, místo kamen a tvar trubky (podle fotky), délka ukázaného kusu trámu. */
import * as THREE from 'three';
import {ZAREZ} from './pilir-zarez.js';
export const P={licna:243,zed:280,hloubka:50,vyska:236,tramDole:218,tramSirka:16,
 trubka:{r:6,y:25,z:196},kamna:{x:209.75,odZdi:13},tramKonec:125,
 /* průduch komína, rozměr i místo jsou odhad: uprostřed mezi trámem a pravou zdí, do hloubky uprostřed pilíře */
 pruduch:{a:15,x:269.75,y:25.5,dno:5}};
export const ANTRACIT='#5a5b5d';                                // stejný odstín jako lak kamen (kamna.js)
const JAS=[1.45,1.95];                                          // aby cihly v náhledu měly stejný odstín jako schválená zeď
/* nac = kdo hlídá, že jsou obrázky načtené (THREE.LoadingManager), není povinný.
   zdi = čáry zdí, u kterých pilíř stojí (cm): zadni(x) a prava(y). V náhledu jsou rovné, v místnosti trochu šikmo */
export function pilir(D,env,kresli,zdi={zadni:()=>0,prava:()=>P.zed},nac){
 const G=new THREE.Group();G.scale.setScalar(.01);const TL=new THREE.TextureLoader(nac);
 const tex=u=>{const t=TL.load(u,kresli);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 const bin=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
 const add=(g,m,n)=>{const o=new THREE.Mesh(g,m);o.name=n;o.castShadow=o.receiveShadow=true;G.add(o);return o};
 const hb=bin(D.hb,Uint8Array),hc=bin(D.hc,Uint8Array),od=bin(D.od,Uint8Array),NZ=P.vyska*2+1,WB=P.hloubka*2+1,WC=(P.zed-P.licna)*2+1;
 const v=q=>(q-128)/80,HB=(a,i)=>v(hb[i*WB+(WB-1-a)]),HC=(a,i)=>v(hc[i*WC+a]);           // a = půlcentimetry od rohu, i = řádek odshora
 const cihly=n=>{const m=new THREE.MeshLambertMaterial({map:tex(D[n]),color:new THREE.Color().setScalar(n==='bok'?JAS[0]:JAS[1])});m.name='cihly-'+n;return m};
 /* Pilíř je jedno uzavřené těleso: dvě cihlové stěny s povrchem podle skutečné hloubky spár, nepravidelně otlučený společný roh, nahoře vybrání pro trám,
    z boku otvor pro trubku a zadní a pravá strana přesně u zdí. Trám ani trubka do něj nezasahují.
    Body jsou [x od levé zdi, y od zadní zdi, z nad dlažbou], d = vzdálenost od rohu. */
 const dil=(h,W)=>(d,z)=>{const a=Math.min(d*2,W-1.001),i=Math.min((P.vyska-z)*2,NZ-1.001),a0=Math.floor(a),i0=Math.floor(i),u=a-a0,w=i-i0;return(h(a0,i0)*(1-u)+h(a0+1,i0)*u)*(1-w)+(h(a0,i0+1)*(1-u)+h(a0+1,i0+1)*u)*w};
 const hB=dil(HB,WB),hC=dil(HC,WC),ot=z=>{const i=Math.min((P.vyska-z)*2,NZ-1.001),i0=Math.floor(i);return(v(od[i0])*(1-i+i0)+v(od[i0+1])*(i-i0))+1};
 const B=(d,z)=>{const w=ot(z);return[P.licna-hB(d,z)+.5*w*Math.exp(-d/(.55*w)),P.hloubka-d+(hC(0,z)-.5*w)*Math.exp(-d/1.6),z]};         // boční stěna
 const C=(d,z)=>{const w=ot(z);return[P.licna+d-(hB(0,z)-.5*w)*Math.exp(-d/1.6),P.hloubka+hC(d,z)-.5*w*Math.exp(-d/(.55*w)),z]};             // čelní stěna
 /* vybrání: lomená čára pod trámem (z = 217) a vpravo od něj (17,5 od líce), od ní se jde k trámu o t */
 const ZK=217,DK=17.5,T0=ZAREZ,kde=(p,x)=>{let i=0;while(i<p.length-2&&p[i+1]<=x)i++;return[i,Math.min(1,Math.max(0,(x-p[i])/(p[i+1]-p[i])))]};
 const kTramu=(s,y)=>{const[i,u]=kde(T0.s,s),[j,w]=kde(T0.y,y),t=T0.t;return((t[i][j]*(1-u)+t[i+1][j]*u)*(1-w)+(t[i][j+1]*(1-u)+t[i+1][j+1]*u)*w)/1000};
 const cara=s=>{const d=Math.min(s,DK),z=ZK+Math.max(0,s-DK);let x=0,q=1;if(s>8){x=z>=227?-1:8-d;q=z>=227?0:227-z;const l=Math.hypot(x,q);x/=l;q/=l}return[d,z,x,q]};
 const O=[];for(let i=0;i<=(DK+P.vyska-ZK)*2;i++)O.push(i/2);
 const celem=O.map(s=>{const[d,z,x,q]=cara(s);let t=1;for(let k=0;k<6;k++){const e=C(d+t*x,z+t*q);t=kTramu(s<=8?Math.max(0,e[0]-P.licna):s,e[1])}return[d+t*x,z+t*q]});       // okraj vybrání v čelní stěně: d, z
 const SL=[];for(let a=0;a<WB-2;a++)SL.push(a/2);SL.push(-1);                                                       // sloupce boční stěny, poslední je až u zadní zdi
 const uZdi=(d,z)=>{let e;if(d>=0)e=B(d,z);else{let f=P.hloubka-zdi.zadni(P.licna);e=B(f,z);e[1]=zdi.zadni(e[0])}return e};
 const vrch=SL.map(d=>{let t=2;for(let k=0;k<6;k++){const e=uZdi(d,ZK+t);t=kTramu(Math.max(0,e[0]-P.licna),e[1])}return ZK+t});vrch[0]=celem[0][1];              // horní okraj boční stěny pod trámem
 const sit=()=>({p:[],u:[],ix:[]}),bod=(g,e,u,w)=>{g.p.push(-e[0],e[2],e[1]);if(u!==undefined)g.u.push(u,w);return g.p.length/3-1},ctv=(g,a,b,c,d)=>g.ix.push(a,c,b,a,d,c);
 const stena=(g,n,nx,nz)=>{const q=new THREE.BufferGeometry(),no=[];for(let i=0;i<g.p.length/3;i++)no.push(nx,0,nz);q.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(no,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));q.setIndex(g.ix);const m=cihly(n);m.side=THREE.DoubleSide;return add(q,m,'pilir-'+n)};
 const ZR=[];for(let z=0;z<=ZK;z+=.5)ZR.push(z);const PAS=4,HD=P.zed-P.licna,Vy=P.vyska;
 /* boční stěna s kruhovým otvorem pro trubku; otvor je o půl milimetru větší než trubka */
 const gb=sit(),bi=[],OT={y:P.trubka.y,z:P.trubka.z,r:6.106,x:P.pruduch.x-P.pruduch.a/2,n:72};
 for(const z of ZR)bi.push(SL.map(d=>{const e=uZdi(d,z);return bod(gb,e,1-(d<0?P.hloubka-e[1]:d)/P.hloubka,z/Vy)}));
 for(let k=1;k<=PAS;k++)bi.push(SL.map((d,a)=>{const z=ZK+(vrch[a]-ZK)*k/PAS,e=uZdi(d,z);return bod(gb,e,1-(d<0?P.hloubka-e[1]:d)/P.hloubka,z/Vy)}));
 const daleko=j=>Math.hypot(gb.p[3*j+2]-OT.y,gb.p[3*j+1]-OT.z)>OT.r+.2,hr=new Set(),hrany=new Map();
 for(let i=0;i+1<bi.length;i++)for(let a=0;a+1<SL.length;a++){const q=[bi[i][a],bi[i+1][a],bi[i+1][a+1],bi[i][a+1]];if(q.every(daleko)){ctv(gb,...q);continue}for(let k=0;k<4;k++){const e=q[k],f=q[(k+1)%4];if(!hr.delete(f+','+e))hr.add(e+','+f)}}
 for(const h of hr){const[e,f]=h.split(',').map(Number);hrany.set(e,f)}
 /* věnec mezi cihlami a otvorem */
 const kruh=[];for(let k=0;k<OT.n;k++){const a=2*Math.PI*k/OT.n,y=OT.y+OT.r*Math.cos(a),z=OT.z+OT.r*Math.sin(a),d=P.hloubka-y;kruh.push(bod(gb,[B(d,z)[0],y,z],1-d/P.hloubka,z/Vy))}
 {const o=[...hrany.keys()].slice(0,1);while(true){const n=hrany.get(o[o.length-1]);if(n===o[0]||n===undefined)break;o.push(n)}const v2=j=>new THREE.Vector2(gb.p[3*j+2],gb.p[3*j+1]),V=[...o,...kruh];
  for(const[a,b,c]of THREE.ShapeUtils.triangulateShape(o.map(v2),[kruh.map(v2)])){const A=v2(V[a]),E=v2(V[b]),F=v2(V[c]),s=(E.x-A.x)*(F.y-A.y)-(E.y-A.y)*(F.x-A.x);gb.ix.push(...(s<0?[V[a],V[b],V[c]]:[V[a],V[c],V[b]]))}}
 stena(gb,'bok',1,0);
 /* čelní stěna: rovná síť pod trámem a vpravo od něj, mezi ní a vybráním pás zakončený přesně u trámu */
 const gc=sit(),cb=(d,z)=>{const e=C(d,z);if(d>=HD){e[0]=zdi.prava(e[1])}return bod(gc,e,d/HD,z/Vy)},DS=[];for(let d=0;d<=HD;d+=.5)DS.push(d);const ci=ZR.map(z=>DS.map(d=>cb(d,z)));
 for(let i=0;i+1<ci.length;i++)for(let a=0;a+1<DS.length;a++)ctv(gc,ci[i][a],ci[i][a+1],ci[i+1][a+1],ci[i+1][a]);
 const kd=DK*2,ZH=[];for(let z=ZK;z<=Vy;z+=.5)ZH.push(z);const ch=ZH.map((z,i)=>DS.slice(kd).map((d,a)=>i?cb(d,z):ci[ZR.length-1][kd+a]));
 for(let i=0;i+1<ch.length;i++)for(let a=0;a+1<ch[0].length;a++)ctv(gc,ch[i][a],ch[i][a+1],ch[i+1][a+1],ch[i+1][a]);
 const pas=[O.map((s,i)=>i<=kd?ci[ZR.length-1][i]:ch[i-kd][0])];for(let k=1;k<=PAS;k++)pas.push(O.map((s,i)=>{const[d,z]=cara(s),[e,f]=celem[i],q=k/PAS;return cb(d+(e-d)*q,z+(f-z)*q)}));
 for(let k=0;k<PAS;k++)for(let i=0;i+1<O.length;i++)ctv(gc,pas[k][i],pas[k][i+1],pas[k+1][i+1],pas[k+1][i]);
 stena(gc,'celo',0,1);
 /* malta: vybrání, vnitřek otvoru a strany u zdí, nahoře a dole */
 {const g={p:[],ix:[]},z3=(q,j)=>[-q.p[3*j],q.p[3*j+2],q.p[3*j+1]],tr=(a,b,c)=>{for(const e of[a,b,c])g.p.push(-e[0],e[2],e[1])},ct=(a,b,c,d)=>{tr(a,c,b);tr(a,d,c)};
  const okraj=pas[PAS].map(j=>z3(gc,j)),bh=bi[bi.length-1].map(j=>z3(gb,j)),N=SL.length;
  const vyb=O.map((s,m)=>SL.map((d,a)=>{if(!a)return okraj[m];if(!m)return bh[a];const[c,z,ex,ez]=cara(s),dy=d<0?null:P.hloubka-d+(okraj[m][1]-P.hloubka)*Math.exp(-d/1.6);let x,h,y,t=1;
   for(let k=0;k<6;k++){x=P.licna+c+(bh[a][0]-P.licna)*Math.exp(-c/1.6)+t*ex;y=dy??zdi.zadni(x);t=kTramu(s<=8?Math.max(0,x-P.licna):s,y);h=z+t*ez}x=P.licna+c+(bh[a][0]-P.licna)*Math.exp(-c/1.6)+t*ex;return[x,dy??zdi.zadni(x),h]}));
  for(let m=0;m+1<O.length;m++)for(let a=0;a+1<N;a++)ct(vyb[m][a],vyb[m+1][a],vyb[m+1][a+1],vyb[m][a+1]);
  const kr=kruh.map(j=>z3(gb,j)),dno=kr.map(e=>[OT.x,e[1],e[2]]);for(let k=0;k<OT.n;k++){const l=(k+1)%OT.n;ct(kr[k],kr[l],dno[l],dno[k])}
  const roh=(()=>{let x=P.zed,y=0;for(let k=0;k<20;k++){y=zdi.zadni(x);x=zdi.prava(y)}return[x,y]})(),R=[...roh,0],RH=[...roh,Vy];
  /* rovná strana z obvodu, k = které dvě souřadnice, zn = směr ven */
  const rovna=(o,i,j,zn,dira=[])=>{const v2=e=>new THREE.Vector2(e[i],e[j]),f=THREE.ShapeUtils.triangulateShape(o.map(v2),dira.length?[dira.map(v2)]:[]);o=[...o,...dira];const w=o.map(v2);for(const[a,b,c]of f){const s=(w[b].x-w[a].x)*(w[c].y-w[a].y)-(w[b].y-w[a].y)*(w[c].x-w[a].x);s*zn>0?tr(o[a],o[b],o[c]):tr(o[a],o[c],o[b])}};
  /* průduch: svislá šachta nahoře otevřená, zleva do ní ústí otvor od trubky */
  const Q=P.pruduch,x0=Q.x-Q.a/2,x1=Q.x+Q.a/2,y0=Q.y-Q.a/2,y1=Q.y+Q.a/2,PR=z=>[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],[a0,b0,c0,d0]=PR(Q.dno),[a1,b1,c1,d1]=PR(Vy);
  const nz=g.p.length;rovna([a0,d0,d1,a1],1,2,1,dno);rovna([b0,c0,c1,b1],1,2,-1);rovna([a0,b0,b1,a1],0,2,-1);rovna([d0,c0,c1,d1],0,2,1);rovna([a0,b0,c0,d0],0,1,1);const saze=g.p.splice(nz);
  const levy=bi.map(q=>z3(gb,q[N-1])),pravy=[...ci.map(q=>z3(gc,q[DS.length-1])),...ch.slice(1).map(q=>z3(gc,q[q.length-1]))],horni=[...pas.slice(1).reverse().map(q=>z3(gc,q[O.length-1])),...ch[ch.length-1].map(j=>z3(gc,j))];
  rovna([...levy,...vyb.slice(1).map(q=>q[N-1]),RH,R],0,2,1);                                              // u zadní zdi
  rovna([...pravy,RH,R],1,2,1);                                                                            // u pravé zdi
  rovna([...vyb[O.length-1].slice(1).reverse(),...horni,RH],0,1,1,PR(Vy));                                        // nahoře
  rovna([...bi[0].map(j=>z3(gb,j)).reverse(),...ci[0].slice(1).map(j=>z3(gc,j)),R],0,1,-1);              // dole
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));q.computeVertexNormals();const M=new THREE.MeshLambertMaterial({color:0x8a7b68,side:THREE.DoubleSide});M.name='malta';add(q,M,'jadro');
  const w=new THREE.BufferGeometry();w.setAttribute('position',new THREE.Float32BufferAttribute(saze,3));w.computeVertexNormals();const N2=new THREE.MeshLambertMaterial({color:0x1c1815,side:THREE.DoubleSide});N2.name='saze';add(w,N2,'jadro-pruduch')}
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
