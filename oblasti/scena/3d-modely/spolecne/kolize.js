/* Kolize podle společného pravidla (/oblasti/aplikace/dokumentace/pravidla.md#k44a448), společné pro všechny náhledy.
   Díl má jako kolizní síť svoji renderovanou síť, kamera je koule. Díly i kamera se smějí jen dotýkat; pohyb se před proniknutím zastaví.
   Použití: const k=kolize(THREE); k.pridej(sit,()=>jeVidet); k.draha(nastav,odkud,kam,krok); k.koule(bod,polomer) */
export function kolize(THREE){
const EPS=2e-6,dily=[],V=THREE.Vector3;
function rovina(S,z){const e1=S[z+3]-S[z],e2=S[z+4]-S[z+1],e3=S[z+5]-S[z+2],f1=S[z+6]-S[z],f2=S[z+7]-S[z+1],f3=S[z+8]-S[z+2],x=e2*f3-e3*f2,y=e3*f1-e1*f3,w=e1*f2-e2*f1,l=Math.hypot(x,y,w)||1;S[z+9]=x/l;S[z+10]=y/l;S[z+11]=w/l;S[z+12]=-(x*S[z]+y*S[z+1]+w*S[z+2])/l}
/* strom obalových kvádrů nad trojúhelníky dílu, v souřadnicích dílu */
function strom(g){const p=g.attributes.position,ix=g.index,n=ix.count/3,T=new Float64Array(n*9),st=new Float64Array(n*3);
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){const v=ix.getX(i*3+j);T[i*9+j*3]=p.getX(v);T[i*9+j*3+1]=p.getY(v);T[i*9+j*3+2]=p.getZ(v)}
 for(let i=0;i<n;i++)for(let o=0;o<3;o++)st[i*3+o]=(T[i*9+o]+T[i*9+3+o]+T[i*9+6+o])/3;
 const por=Uint32Array.from({length:n},(_,i)=>i),uz=[];
 const stav=(a,b)=>{const q=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=a;i<b;i++)for(let j=0;j<9;j++){const h=T[por[i]*9+j],o=j%3;if(h<q[o])q[o]=h;if(h>q[o+3])q[o+3]=h}
  const u={s:[(q[0]+q[3])/2,(q[1]+q[4])/2,(q[2]+q[5])/2],h:[(q[3]-q[0])/2,(q[4]-q[1])/2,(q[5]-q[2])/2],a,b,l:null,r:null};
  if(b-a>4){const o=u.h[0]>u.h[1]?(u.h[0]>u.h[2]?0:2):(u.h[1]>u.h[2]?1:2);por.subarray(a,b).sort((x,y)=>st[x*3+o]-st[y*3+o]);const m=(a+b)>>1;u.l=stav(a,m);u.r=stav(m,b)}return u};
 const koren=stav(0,n),S=new Float64Array(n*13); /* trojúhelníky seřazené podle stromu: 9 souřadnic, jednotková normála a její posun */
 for(let i=0;i<n;i++){const q=por[i]*9,z=i*13;for(let j=0;j<9;j++)S[z+j]=T[q+j];rovina(S,z)}return{S,koren}}
/* skupina: díly složené napevno do jednoho kusu, mezi sebou se nekontrolují */
const pridej=(o,jen=()=>true,sk=null)=>{o.updateWorldMatrix(true,false);dily.push({o,jen,sk,...strom(o.geometry)})};
/* hrany trojúhelníku P (od p) proti trojúhelníku Q (od q): hrana proniká, když její konce leží na opačných stranách víc než o EPS a projde vnitřkem víc než EPS od okraje; dotyk plochou, hranou ani vrcholem se nepočítá */
const D3=[0,0,0];
function strany(P,p,Q,q){let k=0,z=0;for(let i=0;i<3;i++){const d=D3[i]=P[p+i*3]*Q[q+9]+P[p+i*3+1]*Q[q+10]+P[p+i*3+2]*Q[q+11]+Q[q+12];if(d>EPS)k++;else if(d<-EPS)z++}return k>0&&z>0}
function hrany(P,p,Q,q){for(let i=0;i<3;i++){const j=(i+1)%3,da=D3[i],db=D3[j];if(!(da>EPS&&db<-EPS||da<-EPS&&db>EPS))continue;const t=da/(da-db),a=p+i*3,b=p+j*3,x=P[a]+(P[b]-P[a])*t,y=P[a+1]+(P[b+1]-P[a+1])*t,z=P[a+2]+(P[b+2]-P[a+2])*t;let uv=true;
  for(let e=0;e<3&&uv;e++){const u=q+e*3,v=q+(e+1)%3*3,ex=Q[v]-Q[u],ey=Q[v+1]-Q[u+1],ez=Q[v+2]-Q[u+2],wx=x-Q[u],wy=y-Q[u+1],wz=z-Q[u+2];if((ey*wz-ez*wy)*Q[q+9]+(ez*wx-ex*wz)*Q[q+10]+(ex*wy-ey*wx)*Q[q+11]<EPS*Math.hypot(ex,ey,ez))uv=false}
  if(uv)return true}return false}
const M=new THREE.Matrix4(),W=new Float64Array(52),A9=new Float64Array(9);
function dvojice(A,B){M.copy(A.o.matrixWorld).invert().multiply(B.o.matrixWorld);const m=M.elements;for(let i=0;i<9;i++)A9[i]=Math.abs(m[(i/3|0)*4+i%3])+1e-12;
 const pr=(a,b)=>{const g=b.s,h=b.h,x=m[0]*g[0]+m[4]*g[1]+m[8]*g[2]+m[12]-a.s[0],y=m[1]*g[0]+m[5]*g[1]+m[9]*g[2]+m[13]-a.s[1],z=m[2]*g[0]+m[6]*g[1]+m[10]*g[2]+m[14]-a.s[2],k=a.h;
  if(Math.abs(x)>k[0]+A9[0]*h[0]+A9[3]*h[1]+A9[6]*h[2]||Math.abs(y)>k[1]+A9[1]*h[0]+A9[4]*h[1]+A9[7]*h[2]||Math.abs(z)>k[2]+A9[2]*h[0]+A9[5]*h[1]+A9[8]*h[2])return false;
  for(let i=0;i<3;i++)if(Math.abs(x*m[i*4]+y*m[i*4+1]+z*m[i*4+2])>h[i]+A9[i*3]*k[0]+A9[i*3+1]*k[1]+A9[i*3+2]*k[2])return false;return true};
 const jdi=(a,b)=>{if(!pr(a,b))return false;if(a.l&&(!b.l||a.h[0]+a.h[1]+a.h[2]>b.h[0]+b.h[1]+b.h[2]))return jdi(a.l,b)||jdi(a.r,b);if(b.l)return jdi(a,b.l)||jdi(a,b.r);
  const S=A.S,R=B.S,n=b.b-b.a;for(let j=0;j<n;j++){const q=(b.a+j)*13,w=j*13;for(let k=0;k<9;k+=3){const x=R[q+k],y=R[q+k+1],z=R[q+k+2];for(let o=0;o<3;o++)W[w+k+o]=m[o]*x+m[4+o]*y+m[8+o]*z+m[12+o]}rovina(W,w)}
  for(let i=a.a;i<a.b;i++)for(let j=0;j<n;j++){const p=i*13,w=j*13;if(!strany(W,w,S,p))continue;if(hrany(W,w,S,p))return true;if(strany(S,p,W,w)&&hrany(S,p,W,w))return true}
  return false};return jdi(A.koren,B.koren)}
const zije=d=>d.jen();
/* první dvojice, která se protíná; s minulými polohami se přeskočí dvojice, které se vůči sobě nepohnuly */
function prolnuti(pred){const h=pred&&dily.map((d,i)=>!d.o.matrixWorld.equals(pred[i]));for(let i=0;i<dily.length;i++)for(let j=i+1;j<dily.length;j++){const a=dily[i],b=dily[j];if(!zije(a)||!zije(b)||a.sk&&a.sk===b.sk||(h&&!h[i]&&!h[j]))continue;if(dvojice(a,b))return[a.o,b.o]}return null}
/* pohyb po dráze: nastav(s) dá díly do polohy s. Jde po krocích, při proniknutí najde půlením místo dotyku a tam zůstane. Vrátí {s, naraz} */
function draha(nastav,odkud,kam,krok){const n=Math.max(1,Math.ceil(Math.abs(kam-odkud)/krok)),pred=dily.map(d=>d.o.matrixWorld.clone());let dobra=odkud;
 for(let i=1;i<=n;i++){const s=i===n?kam:odkud+(kam-odkud)*i/n;nastav(s);const p=prolnuti(pred);
  if(p){let a=dobra,b=s;for(let q=0;q<24;q++){const c=(a+b)/2;nastav(c);if(prolnuti())b=c;else a=c}nastav(a);return{s:a,naraz:p}}dily.forEach((d,k)=>pred[k].copy(d.o.matrixWorld));dobra=s}
 return{s:kam,naraz:null}}
/* koule (kamera) proti všem dílům */
const c=new V(),t=new THREE.Triangle(),bod=new V(),inv=new THREE.Matrix4();
function koule(p,r){for(const d of dily){if(!zije(d))continue;c.copy(p).applyMatrix4(inv.copy(d.o.matrixWorld).invert());const C=[c.x,c.y,c.z];
  const jdi=u=>{let q=0;for(let o=0;o<3;o++){const e=Math.abs(C[o]-u.s[o])-u.h[o];if(e>0)q+=e*e}if(q>=r*r)return false;if(u.l)return jdi(u.l)||jdi(u.r);
   for(let i=u.a;i<u.b;i++){const k=i*13,T=d.S;t.a.set(T[k],T[k+1],T[k+2]);t.b.set(T[k+3],T[k+4],T[k+5]);t.c.set(T[k+6],T[k+7],T[k+8]);if(t.closestPointToPoint(c,bod).distanceToSquared(c)<r*r)return true}return false};
  if(jdi(d.koren))return true}return false}
return{pridej,prolnuti,draha,koule,dily}}
