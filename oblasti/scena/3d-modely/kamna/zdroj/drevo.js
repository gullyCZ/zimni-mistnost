/* Polena v prostoru pod popelníkem: štípané dřevo s kůrou. Poloha je spočítaná, aby na sobě opravdu ležela.
   Povrch je spočítaný jako reliéf v mm: z jedné výškové mapy je tvar sítě, normály i barva, proto to sedí i zblízka. */
import * as THREE from 'three';
import {KUSY,prurez} from './polena-tvar.js';
import {POLOHA} from './polena-poloha.js';
export function drevo(env,Z1){
 let s=23;const nah=()=>(s=(s*16807)%2147483647)/2147483647,PI=Math.PI,G=new THREE.Group();G.name='drevo';
 const mez=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,DU=170,DV=330;   // rozměr textury v mm: napříč a podél vláken
 /* šum, který na okrajích navazuje; w a h jsou počty buněk na texturu */
 const sum=(w,h)=>{const a=Float32Array.from({length:w*h},nah);return(x,y)=>{x=(x-Math.floor(x))*w;y=(y-Math.floor(y))*h;const i=Math.min(w-1,x|0),j=Math.min(h-1,y|0),i2=(i+1)%w,j2=(j+1)%h,u=x-i,v=y-j,p=u*u*(3-2*u),q=v*v*(3-2*v);return(a[j*w+i]*(1-p)+a[j*w+i2]*p)*(1-q)+(a[j2*w+i]*(1-p)+a[j2*w+i2]*p)*q}};
 /* rozpukané šupiny: vrací vzdálenost od spáry a náhodné číslo šupiny */
 const supiny=(w,h)=>{const a=Float32Array.from({length:w*h*3},nah);return(x,y)=>{x=(x-Math.floor(x))*w;y=(y-Math.floor(y))*h;const i=x|0,j=y|0;let d1=9,d2=9,id=0;for(let m=-1;m<2;m++)for(let n=-1;n<2;n++){const k=(((j+m+h)%h)*w+(i+n+w)%w)*3,X=i+n+.15+.7*a[k]-x,Y=j+m+.15+.7*a[k+1]-y,d=Math.sqrt(X*X+Y*Y);if(d<d1){d2=d1;d1=d;id=a[k+2]}else if(d<d2)d2=d}return[d2-d1,id]}};
 const tx=(c,b)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(b)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 const cisla=(W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d',{willReadFrequently:true});return{c,q,d:q.createImageData(W,H)}};
 /* normály z výšky v mm; mu, mv = kolik mm má bod */
 const normaly=(V,W,H,mu,mv)=>{const{c,q,d}=cisla(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=(V[y*W+(x+W-1)%W]-V[y*W+(x+1)%W])/(2*mu),Y=(V[((y+1)%H)*W+x]-V[((y+H-1)%H)*W+x])/(2*mv),l=127.5/Math.sqrt(X*X+Y*Y+1),i=(y*W+x)*4;d.data[i]=127.5+X*l;d.data[i+1]=127.5+Y*l;d.data[i+2]=127.5+l;d.data[i+3]=255}q.putImageData(d,0,0);return tx(c)};
 const povrch=(W,H,f)=>{const V=new Float32Array(W*H),{c,q,d}=cisla(W,H),o=[0,0,0,0];for(let y=0;y<H;y++)for(let x=0;x<W;x++){f(x/W,1-(y+.5)/H,o);V[y*W+x]=o[3];const i=(y*W+x)*4;d.data[i]=o[0];d.data[i+1]=o[1];d.data[i+2]=o[2];d.data[i+3]=255}q.putImageData(d,0,0);
  return{map:tx(c,1),nor:normaly(V,W,H,DU/W,DV/H),v:(u,v)=>{u=(u-Math.floor(u))*W;v=(1-(v-Math.floor(v)))*H-.5;const i=u|0,j=((v|0)+H)%H,a=u-i,b=Math.max(0,v-(v|0)),i2=(i+1)%W,j2=(j+1)%H;return(V[j*W+i%W]*(1-a)+V[j*W+i2]*a)*(1-b)+(V[j2*W+i%W]*(1-a)+V[j2*W+i2]*a)*b}}};
 /* ---------- štípaná plocha: odtržené třísky, vlákna a léta podél polena ---------- */
 const STIP=(()=>{const kr=sum(5,3),t1=sum(15,3),t2=sum(38,5),v1=sum(130,5),v2=sum(380,26),le=sum(52,1),vl=sum(210,7),sk=sum(300,9),sp=sum(4,3),tr=sum(70,4),tm=sum(9,5);
  return povrch(768,1024,(u,v,o)=>{const U=u+(kr(u,v)-.5)*.045,a=t1(U,v)*5,b=t2(U,v)*4,A=Math.floor(a),B=Math.floor(b);
   const tri=(A+mez(.80,1,a-A))/5,dro=(B+mez(.7,1,b-B))/4,f1=v1(U,v),f2=v2(U,v),l=le(U,v),pr=mez(.80,.93,tr(U,v))*mez(.45,.7,sp(u,v)),ja=mez(.70,.86,vl(U,v)),jb=mez(.72,.9,sk(U,v));
   const h=tri*1.7+dro*.6+f1*.45+f2*.3-pr*1.6-ja*.4-jb*.22;
   const hr=mez(.80,.86,a-A)*(1-mez(.93,1,a-A)),let_=mez(.52,.68,l),sv=.86+.16*(f1-.3)+.30*(f2-.5)+.05*dro-.20*hr-.44*pr-.20*ja-.16*jb,sed=mez(.45,.85,tm(u,v))*.3;
   const R=mix(222,186,let_*.75),Gr=mix(183,136,let_*.75),Bl=mix(134,86,let_*.75);o[0]=mix(R,168,sed)*sv;o[1]=mix(Gr,150,sed)*sv;o[2]=mix(Bl,124,sed)*sv;o[3]=h})})();
 /* ---------- kůra: protáhlé šupiny, mezi nimi hluboké spáry ---------- */
 const KURA=(()=>{const w1=sum(7,7),w2=sum(9,9),w3=sum(34,40),s1=supiny(12,5),s2=supiny(30,15),j1=sum(60,64),j2=sum(190,220),vr=sum(80,14),li=sum(5,4),ls=sum(48,56);
  return povrch(768,1024,(u,v,o)=>{const du=(w1(u,v)-.5)*.11+(w3(u,v)-.5)*.022,dv=(w2(u,v)-.5)*.13+(w3(u+.3,v+.6)-.5)*.02,[e,id]=s1(u+du,v+dv),[g,ie]=s2(u+du*1.2,v+dv);
   const sup=mez(.02,.20,e),ma=mez(.02,.15,g),z1=j1(u,v),z2=j2(u,v),vv=vr(u+du,v);
   const h=sup*(1.9+1.0*id)+ma*sup*(.35+.75*ie)+z1*.35+z2*.32+vv*.6,sv=(.30+.70*sup)*(.70+.30*ma)*(.72+.22*z1+.36*(z2-.5)+.26*vv);
   const lis=mez(.60,.80,li(u,v)*.65+ls(u,v)*.35)*sup*.55,t=.35*id+.3*ie+.35*z1;
   let R=mix(104,150,t),Gr=mix(80,126,t),Bl=mix(62,104,t);R=mix(78,R,sup);Gr=mix(48,Gr,sup);Bl=mix(32,Bl,sup);o[0]=mix(R,150,lis)*sv;o[1]=mix(Gr,154,lis)*sv;o[2]=mix(Bl,134,lis)*sv;o[3]=h})})();
 /* ---------- řez: letokruhy kolem středu kmene, rozeschlé praskliny a stopy po pile ---------- */
 const CELO=(()=>{const W=1024,mm=.168,V=new Float32Array(W*W),K=cisla(W,W),{c,q,d}=K,a1=sum(9,9),a2=sum(28,28),a3=sum(120,120),a4=sum(400,400),po=sum(260,40),sk=sum(5,5);
  /* léta mají různou šířku: 1,1 až 3,6 mm */
  const LE=[0];while(LE[LE.length-1]<110)LE.push(LE[LE.length-1]+1.1+2.5*Math.pow(nah(),1.5)*(LE.length<14?1:.75));const kde=new Float32Array(1200),cis=new Float32Array(1200);for(let i=0,k=0;i<1200;i++){const r=i/10;while(k<LE.length-2&&LE[k+1]<r)k++;kde[i]=(r-LE[k])/(LE[k+1]-LE[k]);cis[i]=(k*.618)%1}
  /* praskliny: masky namalované zvlášť */
  const P=cisla(W,W).c,p=P.getContext('2d',{willReadFrequently:true});p.fillStyle='#000';p.fillRect(0,0,W,W);p.fillStyle='#fff';
  const pras=(a,r0,r1,si)=>{const L=[],R=[];let b=a,r=r0;const n=Math.ceil((r1-r0)/7);for(let k=0;k<=n;k++){const t=k/n,w=si*Math.pow(Math.sin(PI*Math.min(1,.04+t*.96)),.7)*(.7+.6*nah())/2,X=W/2+r*Math.cos(b),Y=W/2+r*Math.sin(b);L.push([X-Math.sin(b)*w,Y+Math.cos(b)*w]);R.unshift([X+Math.sin(b)*w,Y-Math.cos(b)*w]);r+=7;b+=(nah()-.5)*4.2/Math.max(30,r)}p.beginPath();[...L,...R].forEach(([x,y],i)=>p[i?'lineTo':'moveTo'](x,y));p.closePath();p.fill()};
  for(let i=0;i<9;i++)pras(i*2*PI/9+(nah()-.5)*.45,10+nah()*60,300+nah()*170,2.5+nah()*4.5);for(let i=0;i<34;i++){const r=60+nah()*280;pras(nah()*2*PI,r,r+50+nah()*150,1.2+nah()*2)}
  const pd=p.getImageData(0,0,W,W).data;
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const X=(x-W/2)*mm,Y=(y-W/2)*mm,u=x/W,v=y/W,a=Math.atan2(Y,X),n1=a1(u,v),n2=a2(u,v),n3=a3(u,v),n4=a4(u,v),r=Math.hypot(X,Y)*(1+.045*Math.sin(2*a+.7)+.025*Math.sin(5*a+2))+(n1-.5)*5+(n2-.5)*.45,ri=Math.max(0,Math.min(1199,r*10|0)),t=kde[ri],k=cis[ri];
   const poz=mez(.45,.93,t)*(1-mez(.95,1,t)),jad=1-mez(33,40,r+(n2-.5)*7),pap=po(a/(2*PI)+.5,r/110),pi=.5+.5*Math.sin((X*.86+Y*.5+.0016*(Y*.86-X*.5)**2)*3.1+n1*3),spi=mez(.5,.86,sk(u,v)+.18*(n2-.5)),pk=pd[(y*W+x)*4]/255;
   const sv=(.93+.10*(n3-.5)+.15*(n4-.5)+.07*(pap-.5)+.05*(k-.5)+.045*(pi-.5))*(1-.13*spi),i=(y*W+x)*4;
   let R=mix(219,186,jad),Gr=mix(183,136,jad),B=mix(136,90,jad);R=mix(R,R*.74,poz);Gr=mix(Gr,Gr*.64,poz);B=mix(B,B*.54,poz);R=mix(R,186,spi*.35);Gr=mix(Gr,168,spi*.35);B=mix(B,142,spi*.35);const z=sv*(1-.86*pk);
   d.data[i]=R*z;d.data[i+1]=Gr*z;d.data[i+2]=B*z*(1-.1*pk);d.data[i+3]=255;V[y*W+x]=poz*.05+n3*.13+n4*.15+pi*.10+n2*.3-pk*1.2}
  q.putImageData(d,0,0);return{map:tx(c,1),nor:normaly(V,W,W,mm,mm)}})();
 const mt=(T,n)=>{const m=new THREE.MeshStandardMaterial({map:T.map,normalMap:T.nor,roughness:.94,metalness:0,envMap:env,envMapIntensity:.45,vertexColors:true,side:THREE.DoubleSide});m.name=n;return m};
 const MC=mt(CELO,'drevo-celo'),MS=mt(STIP,'drevo-stipane'),MK=mt(KURA,'drevo-kura');
 const stin=(z,y)=>Math.min(1,.16+.84*Math.pow(Math.max(0,1-(Z1-z)/330),1.25))*(.70+.30*Math.min(1,y/110));  // hlouběji v prostoru je tma
 /* obrysy všech polen v prostoru: kde se polena skoro dotýkají, je mezi nimi tma */
 const OBR=POLOHA.map(([px,py,ro],i)=>prurez(i).body.map(([x,y])=>[px+x*Math.cos(ro)-y*Math.sin(ro),py+x*Math.sin(ro)+y*Math.cos(ro)]));
 const dal=(x,y,i)=>{let m=y*y;OBR.forEach((B,j)=>{if(j!==i)B.forEach((a,k)=>{const b=B[(k+1)%B.length],u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v)));m=Math.min(m,(x-a[0]-u*t)**2+(y-a[1]-v*t)**2)})});return Math.sqrt(m)};
 const sit=(P,T,C,I,M,n,N)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);if(N)g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));else g.computeVertexNormals();const o=new THREE.Mesh(g,M);o.name=n;o.castShadow=o.receiveShadow=true;G.add(o)};
 POLOHA.forEach(([px,py,ro],i)=>{const{body,dren,r}=prurez(i),L=KUSY[i][2],z1=Z1-3-((i*37)%23),co=Math.cos(ro),si=Math.sin(ro),f=i*2.7,NZ=84;
  const ton=.9+.17*((i*.618+.2)%1),tep=((i*.37)%1-.5)*.09,TS=[ton*(1+tep),ton,ton*(1-tep)],TK=[ton*(1-tep),ton,ton*(1+tep)];   // každé poleno má trochu jiný odstín
  const vzo=(L,n)=>{const D=[0];for(let k=1;k<L.length;k++)D.push(D[k-1]+Math.hypot(L[k][0]-L[k-1][0],L[k][1]-L[k-1][1]));const e=D[D.length-1];return Array.from({length:n+1},(_,j)=>{const t=e*j/n;let k=1;while(k<D.length-1&&D[k]<t)k++;const w=(t-D[k-1])/(D[k]-D[k-1]);return[mix(L[k-1][0],L[k][0],w),mix(L[k-1][1],L[k][1],w),t]})};
  const kur=body.slice(1),jad=body[0],zac=kur[0],kon=kur[kur.length-1],PLO=[[vzo([jad,zac],32),MS,'s',i*3],[vzo(kur,62),MK,'k',i*3+1],[vzo([kon,jad],32),MS,'s',i*3+2]];
  const b3=(x,y,z)=>[px+x*co-y*si,py+x*si+y*co,z];
  /* hrany mezi plochami jsou otlučené, obě plochy se na nich přesně potkají */
  const hrana=(c,z)=>{const q=Math.hypot(c[0],c[1]),v=.5+1.1*(.5+.5*Math.sin(z*.043+f+c[0]))+.8*(.5+.5*Math.sin(z*.17+f*2+c[1]))+.5*(.5+.5*Math.sin(z*.41+c[0]*3));return[-c[0]/q*v,-c[1]/q*v]};
  const obv=[];
  for(const[B,M,t,id]of PLO){const P=[],T=[],C=[],I=[],n=B.length,A=B[0],Z=B[n-1],u0=id*.317,v0=id*.171,S=t==='s',ln=Math.hypot(Z[0]-A[0],Z[1]-A[1]);
   for(let k=0;k<n;k++){const[x,y,d]=B[k],w=k/(n-1),e=mez(0,.075,Math.min(w,1-w));let nx,ny;if(S){nx=(Z[1]-A[1])/ln;ny=-(Z[0]-A[0])/ln}else{nx=x-dren[0];ny=y-dren[1];const q=Math.hypot(nx,ny);nx/=q;ny/=q}
    const tma=.30+.70*mez(0,15,dal(...b3(x,y,0).slice(0,2),i));
    for(let j=0;j<=NZ;j++){const z=z1-L*j/NZ,u=u0+d/DU,v=v0-L*j/NZ/DV,h=S?STIP.v(u,v)-3.2-Math.sin(PI*w)*(1.3+1.3*Math.sin(z*.017+f+w*4)):KURA.v(u,v)-5.6-.6*Math.sin(z*.03+f+w*9),H=hrana(w<.5?A:Z,z),X=x+mix(H[0],nx*Math.min(0,h),e),Y=y+mix(H[1],ny*Math.min(0,h),e),p=b3(X,Y,z),c=stin(z,p[1])*tma,Q=S?TS:TK;
     P.push(...p);T.push(u,v);C.push(c*Q[0],c*Q[1],c*Q[2]);if(!j||j===NZ){(obv[j?1:0]??=[]).push([X,Y,S?0:e,tma,x,y])}if(k&&j){const a=(k-1)*(NZ+1)+j-1,b=k*(NZ+1)+j-1;I.push(a,a+1,b+1,a,b+1,b)}}}
   sit(P,T,C,I,M,S?'poleno-stipane':'poleno-kura')}
  /* řez: dřevo a po obvodu tmavý proužek kůry */
  for(const K of[0,1]){const z=K?z1-L:z1,ot=i*2.4+K,cs=Math.cos(ot),sn=Math.sin(ot),zn=K?-1:1,P=[],T=[],C=[],N=[],I=[],O=obv[K],n=O.length,
   bod=(x,y,c,nr)=>{const p=b3(x,y,z),X=(x-dren[0])/172,Y=(y-dren[1])/172,l=stin(z,p[1]);P.push(...p);T.push(.5+X*cs-Y*sn,.5+X*sn+Y*cs);C.push(l*c[0],l*c[1],l*c[2]);const q=Math.hypot(x,y)||1,a=nr*x/q,b=nr*y/q,m=Math.hypot(nr,1);N.push((a*co-b*si)/m,(a*si+b*co)/m,zn/m)};
   bod(0,0,TS,0);O.forEach(([x,y,kk,tm,x0,y0],k)=>{const q=Math.hypot(x,y),t=.55+.45*tm,ku=kk&&Math.max(.6,q-Math.hypot(x0,y0)+mix(1.4,6.9,kk)+.35*Math.sin(k*.5+f)),b=[.40*t,.30*t,.24*t],w=TS.map(c=>c*t),m=kk>0;
    for(const[od,c,nr]of[[0,m?b:w.map(c=>c*.86),.55],[m?ku:.9,m?b.map(c=>c*.85):w,.06],[(m?ku:.9)+.5,w,0]])bod(x*(1-od/q),y*(1-od/q),c,nr)});
   for(let k=0;k<n;k++){const a=1+k*3,b=1+((k+1)%n)*3,F=(x,y,z)=>K?I.push(x,z,y):I.push(x,y,z);F(0,a+2,b+2);for(const o of[1,0]){F(a+o+1,a+o,b+o);F(a+o+1,b+o,b+o+1)}}
   sit(P,T,C,I,MC,'poleno-celo',N)}});
 return G}
