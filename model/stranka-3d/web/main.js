import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import D from './data.js';
import POS from './chlap.js';
import LAV from './lavice.js';
import STU from './stul.js';
import ZID from './zidle.js';
import STO from './stolek.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {vycep as vyrobVycep} from './vycep.js';
import {sud as vyrobSud,studio} from './sud.js';
import {narazec as vyrobNarazec} from './narazec.js';
const $=q=>document.querySelector(q),meze=(v,a,b)=>Math.min(b,Math.max(a,Math.round(v)));
/* ---- nastavení světel: každá lampa a každý její prvek zvlášť. top = horní okraj lampy nad dlažbou (cm), od = od zadní zdi (cm) */
const TOPMAX=215,TOPMIN=165;
const lampy=[
 {id:1,nazev:'levá zeď, bližší',zed:'leva',od:155,top:215,videt:true,banka:true,zarovka:'cira'},
 {id:2,nazev:'levá zeď, vzdálenější',zed:'leva',od:320,top:215,videt:true,banka:true,zarovka:'cira'},
 {id:3,nazev:'pravá zeď, bližší',zed:'prava',od:155,top:215,videt:true,banka:true,zarovka:'cira'},
 {id:4,nazev:'pravá zeď, vzdálenější',zed:'prava',od:320,top:215,videt:true,banka:true,zarovka:'cira'}];
const Z={cira:'Obyčejná čirá',mlecna:'Obyčejná mléčná',eglo:'EGLO 12242',zadna:'Žádná'};
const vyska=l=>l.zarovka==='eglo'?29:l.banka?26.5:l.zarovka==='zadna'?20.1:25.3;   // od horního okraje k nejnižšímu bodu
const spodek=l=>Math.floor(l.top-vyska(l)+1e-6);
let strop='palubky',vyb=0;const stropV={desky:true,get videt(){return this.desky},set videt(v){this.desky=v}};let tvyb=0;   // strop: desky jsou jedna vrstva, každý trám je samostatný objekt
const tramy=['u levé zdi','druhý zleva','třetí zleva','poslední vpravo'].map((nazev,i)=>({id:i+1,nazev,videt:true}));
/* ---- scéna, souřadnice místnosti v metrech: x zleva doprava, y od zadní zdi dopředu, z nahoru */
const platno=$('#p');let R;
try{R=new THREE.WebGLRenderer({canvas:platno,antialias:true,preserveDrawingBuffer:true})}catch(e){$('#chyba').hidden=false;throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setClearColor(0x15100d);
const S=new THREE.Scene(),M=new THREE.Group();M.rotation.x=-Math.PI/2;S.add(M);
const sv=(x,y,z)=>new THREE.Vector3(x,z,-y);
const K=new THREE.PerspectiveCamera(49.3,1.5,.05,40);const O=new OrbitControls(K,platno);O.enableDamping=false;O.minDistance=.35;O.maxDistance=7;O.addEventListener('change',kresli);
let ceka=0;function kresli(){if(!ceka){ceka=1;requestAnimationFrame(()=>{ceka=0;R.render(S,K)})}}
const nac=new THREE.LoadingManager(kresli);const TL=new THREE.TextureLoader(nac);
const tex=n=>{const t=TL.load(D.tex[n],kresli);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();return t};
const LV=4.03,PR=4.02,CE=2.84,ZA=2.80,H=2.4,A=[0,0],B=[0,LV],C=[CE,LV];
const DD=(()=>{const d=Math.hypot(CE,LV),a=(ZA*ZA-PR*PR+d*d)/(2*d),h=Math.sqrt(ZA*ZA-a*a),e=[CE/d,LV/d];return[e[0]*a+e[1]*h,e[1]*a-e[0]*h]})();
function plocha(p,uv,m){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv.flat(),2));g.setIndex([0,1,2,0,2,3]);const o=new THREE.Mesh(g,m);M.add(o);return o}
const zak=(n)=>new THREE.MeshBasicMaterial({map:tex(n),side:THREE.DoubleSide});const U=[[0,0],[1,0],[1,1],[0,1]];
const v3=(q,z)=>[q[0],q[1],z];
const zdi=[plocha([v3(A,0),v3(B,0),v3(B,H),v3(A,H)],U,zak('leva')),plocha([v3(B,0),v3(C,0),v3(C,H),v3(B,H)],U,zak('celni')),plocha([v3(C,0),v3(DD,0),v3(DD,H),v3(C,H)],U,zak('prava'))];
const uvp=[A,DD,C,B].map(k=>[k[0]/2.84,k[1]/4.03]);
plocha([A,DD,C,B].map(k=>v3(k,.04)),uvp,zak('podlaha'));
const mS={drevo:zak('drevo'),palubky:zak('palubky')};const oS=plocha([A,DD,C,B].map(k=>v3(k,2.30)),uvp,mS.drevo);
const bin=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
/* trámy: 'lak' je dnešní schválený vzhled beze změny. Pro jinou barvu se z textury vezme jen kresba, praskliny a suky (barva v ní leží mezi tmavou a světlou, viz tramy.py) a obarví se stejně jako nábytek; tvar se nemění */
const tramyB={barva:'lak'},trb={value:new THREE.Color()},TRM=[];
const TR=[];
[0,.41,1.42,2.43].forEach((lx,i)=>{const b=D['b'+(i+1)],X=bin(b.X,Int16Array),Zz=bin(b.Z,Int16Array),y=bin(b.y,Int16Array),s=bin(b.s,Int16Array),sh=bin(b.sh,Uint8Array),p=[],u=[],c=[],ix=[];
 const ym=y[b.ny-1];for(let j=0;j<b.ny;j++)for(let k=0;k<b.ns;k++){const q=j*b.ns+k;p.push(X[q]/50000+lx+.08,y[j]/5000,Zz[q]/50000+2.22);u.push(s[k]/30000,y[j]/ym);const h=sh[q]/200;c.push(h,h,h);if(j&&k)ix.push(q,q-1,q-b.ns-1,q,q-b.ns-1,q-b.ns)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);
 const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex('t'+(i+1)),vertexColors:true,side:THREE.DoubleSide}));TR.push(o);M.add(o);
 TRM.push([o.material,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{d:{value:o.material.map},b:trb},vertexShader:'attribute vec3 color;varying vec2 u;varying float h;void main(){u=uv;h=color.r;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D d;uniform vec3 b;varying vec2 u;varying float h;void main(){float r=texture2D(d,u).r,v=clamp((r-.034)/.171,0.,1.),t=pow(clamp(r/.05,0.,1.),.75);vec3 k=vec3(clamp(.74+.42*v,0.,1.))*mix(vec3(.34,.24,.16),vec3(1.),t);float g=dot(k,vec3(.33));gl_FragColor=vec4(k*pow(b,vec3(1.+.55*(1.-g)))*h*.92,1.);\n#include <colorspace_fragment>\n}'})])});
/* ---- lampa Rabalux Oslo 8271, rozměry v mm: od zdi 280, výška 265, klobouk 240 */
S.add(new THREE.HemisphereLight(0xfff6ec,0x5a4a40,1.25));for(const[p,i]of[[[1.4,2.5,1.0],1.15],[[1.4,2.0,-3.4],.35]]){const l=new THREE.DirectionalLight(0xffffff,i);l.position.set(p[0],p[1],p[2]);l.target.position.set(1.4,1.7,-2);S.add(l,l.target)}
const AX=160;
const opak=n=>{const t=tex(n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(9,9);return t};
const KOV=new THREE.MeshStandardMaterial({map:opak('kov'),metalness:.15,roughness:.55,side:THREE.DoubleSide}),HRANA=new THREE.MeshStandardMaterial({map:opak('hrana'),metalness:.15,roughness:.5,side:THREE.DoubleSide});
const VNITREK=KOV.clone();VNITREK.color.set(0x9a8f88);
const barva=(c,r=.5,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,side:THREE.DoubleSide,emissive:c,emissiveIntensity:e});
const sklo=(b,kraj,z)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{b:{value:new THREE.Color(b)},k:{value:kraj},z:{value:z}},
 vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
 fragmentShader:'uniform vec3 b;uniform float k,z;varying vec3 n,v;void main(){float f=abs(dot(normalize(n),normalize(v)));vec3 N=normalize(n)*(dot(n,v)<0.?-1.:1.);float h=pow(max(dot(reflect(-normalize(vec3(.5,.55,.65)),N),normalize(v)),0.),70.)*.55;float a=z+k*pow(1.-f,3.);gl_FragColor=vec4(mix(b,vec3(1.),h),clamp(a+h,0.,1.));\n#include <colorspace_fragment>\n}'});
const sit=(p,u,ix)=>{let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);return toCreasedNormals(g,.61)};
function soustruh(prof,osa='z',c=[AX,0,0],N=72){const p=[],u=[],ix=[];let s=0;prof.forEach(([r,h],k)=>{if(k)s+=Math.hypot(r-prof[k-1][0],h-prof[k-1][1]);for(let j=0;j<=N;j++){const a=2*Math.PI*j/N+Math.PI,co=Math.cos(a),si=Math.sin(a);p.push(...(osa==='z'?[c[0]+r*co,c[1]+r*si,c[2]+h]:[c[0]+h,c[1]+r*co,c[2]+r*si]).map(q=>q/1000));u.push(Math.max(r,8)*(a-Math.PI)/1000,s/1000);if(k&&j){const q=k*(N+1)+j;ix.push(q,q-1,q-N-2,q,q-N-2,q-N-1)}}});return sit(p,u,ix)}
const arc=(cx,cz,rx,rz,a0,a1,n=12)=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180;return[cx+rx*Math.cos(a),cz+rz*Math.sin(a)]});
const hladce=(p,n=6)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(i-1,0)],b=p[i],c=p[i+1],d=p[Math.min(i+2,p.length-1)];for(let k=0;k<n;k++){const t=k/n;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t**3)))}}o.push(p[p.length-1]);return o};
const dil=[];const T_=(g,m,v='teleso')=>dil.push([g,m,v]);
T_(soustruh([[0,28],[48,28],...arc(48,24,5,4,90,0,6),[53,5],[55,4.5],[55,0]],'x',[0,0,210]),KOV);T_(soustruh(arc(49.6,25.6,3.4,2.7,95,-5,6),'x',[.4,0,210]),HRANA);
for(const y of[-43,43])T_(soustruh([[0,9],...arc(0,5,4,4,88,0,6),[4,0]],'x',[27.5,y,210],20),HRANA);
T_(soustruh([[7,0],[7,AX-28]],'x',[28,0,210],32),KOV);T_(soustruh([[7,4],[10,1],[10.5,0]],'x',[28,0,210],32),HRANA);
T_(soustruh([[9.5,199],[9.5,220],...arc(8.5,220,1,1.5,0,90,4),[6,222],[6.5,224],...arc(0,224,6.5,4.4,0,85,8)]),KOV);T_(soustruh([[3.6,229],...arc(0,234,3.6,3.2,0,90,6)],'z',[AX,0,0],20),HRANA);
T_(soustruh([[12,191],...arc(13.5,193.5,2,2.5,-90,0,4),...arc(13.5,196.5,2,2.5,0,90,4),[9,199]]),HRANA);
T_(soustruh([[28,160],[31.5,160],[31.5,164],...arc(0,164,31.5,29,0,66,18),[12,192]]),KOV);T_(soustruh(arc(31.3,161.3,1,1.3,-90,90,6)),HRANA);T_(soustruh([[28.5,162],[28.5,125.5],[30.5,124],[30.5,103]]),KOV);
const h1=[[30,104.5],[48,100],[65,93.5]],h2=[[66,90.5],[92,81],[112,71],[119,66.8]],hh=[...hladce(h1),...hladce(h2)];
T_(soustruh(hh,'z',[AX,0,0],120),KOV);T_(soustruh(hh.map(([r,z])=>[r,z-1.6]).reverse(),'z',[AX,0,0],120),VNITREK);T_(soustruh(arc(118.6,66,1.4,1.4,-180,180,10),'z',[AX,0,0],120),HRANA);T_(soustruh(arc(65,92,1.5,1.5,-60,100,8),'z',[AX,0,0],96),HRANA);
T_(soustruh([[14,88],[17,84],[18,86],[18,104]]),barva(0x1a1a1a));
{const b=hladce([[113,176],[96,166],[75,163],[52,173],[39,190],[35.5,210],[39,231],[51,252],[72,263.8],[95,256],[114,240.5],[135,231],[158,229],[180,232],[195,242],[196,253.5],[187,259.5],[177,257]],9),p=[],u=[],ix=[];let s=0;
 b.forEach((q,i)=>{const a=b[Math.max(i-1,0)],c=b[Math.min(i+1,b.length-1)],l=Math.hypot(c[0]-a[0],c[1]-a[1]),nx=-(c[1]-a[1])/l,nz=(c[0]-a[0])/l;if(i)s+=Math.hypot(q[0]-a[0],q[1]-a[1]);[[-7,-1.1],[7,-1.1],[7,1.1],[-7,1.1]].forEach(([y,t],j)=>{p.push((q[0]+nx*t)/1000,y/1000,(q[1]+nz*t)/1000);u.push(s/1000,j*.007);if(i){const f=i*4+j,g=i*4+(j+1)%4;ix.push(f,g,g-4,f,g-4,f-4)}})});ix.push(0,1,2,0,2,3);const e=(b.length-1)*4;ix.push(e,e+1,e+2,e,e+2,e+3);T_(sit(p,u,ix),HRANA)}
const SK=sklo(0xf2f2ee,.42,.03);T_(soustruh([...arc(0,72,72,72,-90,0,28),[72,77],[86,77.5]],'z',[AX,0,0],96),SK,'banka');T_(soustruh(arc(0,72,72.6,1.2,-90,90,4),'z',[AX,0,0],96),sklo(0xffffff,.12,.05),'banka');
const DNO=117,A60=[[0,.01],[4.5,16],[16,27],[30,30],[44,27],[57,20],[68,15.5],[79,13.5]],EG=[[0,.01],[1,4.5],[3,7.3],[5,10.2],[8,17.5],[12,23.4],[18,28.3],[25,31.2],[32,32],[40,30.8],[50,28.9],[60,27.1],[70,25.3],[80,23.5],[90,21.5],[100,19.5],[108,17.6],[113,14.5],[116,13]];
const zar=(t,d)=>soustruh(hladce(t.map(([x,r])=>[r,DNO-d+x])),'z',[AX,0,0],56),VL=barva(0xe0a03c,.5,.45);
T_(zar(A60,105),sklo(0xf4f2ea,.5,.05),'cira');T_(soustruh([[0,40],[2.2,41],[2.6,70],[7,84]],'z',[AX,0,0],20),sklo(0xffffff,.3,.12),'cira');
for(const a of[45,135,225,315]){const c=a*Math.PI/180;T_(soustruh([[0,30],[1,30.3],[1,62],[0,62.3]],'z',[AX+8*Math.cos(c),8*Math.sin(c),0],8),VL,'cira')}
T_(zar(A60,105),barva(0xeeebe2,.5,.12),'mlecna');
T_(zar(EG,142),sklo(0xd9973f,.45,.24),'eglo');T_(soustruh([[0,23],[1.6,24],[2,63],[7,87]],'z',[AX,0,0],20),sklo(0xffe6b8,.3,.15),'eglo');
{const p=[],u=[],ix=[],n=220;for(let q=0;q<=n;q++){const t=q/n,a=8*Math.PI*t,r=7+9*Math.sin(Math.PI*Math.min(t*1.15+.12,1)),z=DNO-142+24+62*t;[[-.5,-2],[.5,-2],[.5,2],[-.5,2]].forEach(([dr,dz],j)=>{p.push((AX+(r+dr)*Math.cos(a))/1000,(r+dr)*Math.sin(a)/1000,(z+dz)/1000);u.push(0,0);if(q){const f=q*4+j,g=q*4+(j+1)%4;ix.push(f,g,g-4,f,g-4,f-4)}})}T_(sit(p,u,ix),VL,'eglo')}
/* měkký stín na zdi, aby lampa neplavala; posouvá se s lampou */
const stin=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,6,64,64,64);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.55,'rgba(0,0,0,.38)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
const uz=lampy.map(l=>{const g=new THREE.Group();g.userData.l=l;for(const[q,m,v]of dil){const o=new THREE.Mesh(q,m);o.userData.v=v;if(v==='banka')o.renderOrder=3;else if(m.isShaderMaterial)o.renderOrder=2;g.add(o)}
 for(const[w,h,z,a]of[[.17,.17,.198,.75],[.34,.17,.062,.6]]){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:stin,transparent:true,opacity:a,depthWrite:false}));o.rotation.set(Math.PI/2,Math.PI/2,0,'YXZ');o.rotation.set(0,0,0);const b=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(1,0,0));o.setRotationFromMatrix(b);o.position.set(.0015,0,z);o.userData.v='teleso';o.renderOrder=1;g.add(o)}
 M.add(g);return g});
/* ---- postava z MakeHumanu, 184 cm naboso, 188 cm v botách a s vlasy: samostatná vrstva, dá se přetáhnout. x = od levé zdi, y = od zadní zdi (cm) */
const clovek={videt:true,x:98,y:63,v:184},VMIN=150,VMAX=210,POST=()=>clovek.v+4;   // v = výška naboso (cm), boty a vlasy přidají 4 cm; model je vytvořený pro 184 cm a zvětšuje se celý
const PG=new THREE.Group();M.add(PG);
{for(const q of Object.values(POS)){const g=new THREE.BufferGeometry(),t=TL.load(q.t,kresli);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();
  g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(bin(q.v,Int16Array),x=>x/15000),3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(bin(q.n,Int8Array),x=>x/126),3));g.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(bin(q.u,Uint16Array),x=>x/65535),2));g.setIndex(new THREE.BufferAttribute(bin(q.i,Uint16Array),1));
  PG.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,color:new THREE.Color(1.4,1.4,1.4),roughness:q.r,metalness:0,side:THREE.DoubleSide,alphaTest:q.a?.5:0})))}
 const o=new THREE.Mesh(new THREE.PlaneGeometry(.75,.55),new THREE.MeshBasicMaterial({map:stin,transparent:true,opacity:.6,depthWrite:false}));o.position.z=.003;o.userData.stin=1;PG.add(o);PG.traverse(q=>q.frustumCulled=false)}
/* ---- lavice k levé zdi: samostatná vrstva, výchozí surové dřevo jako palubky (bez barvy a laku). od = konec lavice od zadní zdi (cm), barva jen násobí neutrální kresbu dřeva */
const lavice={videt:true,od:43,barva:'#ebd1a7',lak:0},LD=360,LH=50,ODMAX=403-LD;
const BARVY={'Bez barvy':'#ebd1a7','Medová':'#bd7a42','Ořech':'#8a5a37','Jako trámy':'#6d4529','Tmavě zelená':'#5c6f4c'};
/* ---- stůl: samostatná vrstva, surové dřevo. x = levý okraj desky od levé zdi, od = bližší konec od zadní zdi (cm) */
const stul={videt:true,x:48,od:103,barva:'#ebd1a7',lak:0},SL=240,SS=80,SXMAX=280-SS,SODMAX=402-SL;
/* ---- židle: se stolem jedou jen napříč (x). y = bližší bok od zadní zdi, každá zvlášť; chce = požadované vysunutí od úplně zasunuté polohy (cm), u nohou stolu se vysunou samy */
const zidle=[126,175,225,274].map((y,i)=>({id:i+1,videt:true,y,chce:10,ven:10})),ZS=46,ZX=48,ZH=46,ZVEN=60,ZYMAX=402-46,zidleB={barva:'#ebd1a7',lak:0};let zvyb=0;
/* ---- stolek pod výčep: samostatná vrstva, surové dřevo. x = levý okraj desky od levé zdi, y = přední okraj od zadní zdi (cm); chx, chy = kam ho uživatel chce, nábytku uhne. Za deskou zůstává 8 cm na hadice */
const stolek={videt:true,x:200,y:334,chx:200,chy:334,barva:'#ebd1a7'},TS=80,TH=60,TV=96,TYMAX=402-TH,TG=new THREE.Group(),tb={value:new THREE.Color()},tdl={value:0};M.add(TG);
/* ---- výčep Lindr Pygmy: samostatná vrstva, stojí na stolku a jezdí s ním. x = levý bok skříně od levého okraje desky, y = odkapávač od předního okraje desky (cm), platí pro výčep natočený rovně; uhel = natočení kolem svislé osy ve stupních, kladné je čelem doprava. chx, chy = kam ho uživatel chce; natočený výčep se u kraje posune, aby celý zůstal na desce */
const vycep={videt:true,x:31,y:5,chx:31,chy:5,uhel:0},VUMAX=50,VOX=9.05,VOY=30.4,VS=18,VH=46,VG=vyrobVycep(new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.03).texture);M.add(VG);
{const m=new Set();VG.traverse(o=>{if(o.isMesh&&o.material.envMap)m.add(o.material)});for(const q of m){q.color.multiply(new THREE.Color(.8,.78,.748));q.envMapIntensity*=.6}
 const o=new THREE.Mesh(new THREE.PlaneGeometry(330,620),new THREE.MeshBasicMaterial({map:stin,transparent:true,opacity:.75,depthWrite:false}));o.position.set(0,82,3);o.userData.stin=1;o.renderOrder=1;VG.add(o)}
const LG=new THREE.Group(),SG=new THREE.Group(),ZT=new THREE.Group();M.add(LG,SG);const zb={value:new THREE.Color()},zl={value:0};const lb={value:new THREE.Color()},ll={value:0},sb={value:new THREE.Color()},sl={value:0};
{const t=(q,c)=>{const t=TL.load(q,kresli);t.colorSpace=c?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();return t};
 const drevo=(Q,G,b,lak)=>Q.g.forEach((q,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(bin(q.v,Int16Array),x=>x/8000),3));g.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(bin(q.u,Uint16Array),x=>x/65535),2));g.setIndex(new THREE.BufferAttribute(bin(q.f,Uint32Array),1));g.computeVertexNormals();
  G.add(new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{d:{value:t(Q.dil[i],1)},s:{value:t(Q.st[i],0)},b,lak},vertexShader:'varying vec2 u;varying vec3 n,p;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
   fragmentShader:`uniform sampler2D d,s;uniform vec3 b;uniform float lak;varying vec2 u;varying vec3 n,p;void main(){vec3 k=texture2D(d,u).rgb;float g=dot(k,vec3(.33)),l=.97*pow(pow(texture2D(s,u).r,2.2)*1.6/1.3,.5);vec3 N=normalize(n),V=normalize(cameraPosition-p),L=normalize(vec3(2.2,2.6,-.2)-p);float h=pow(max(dot(reflect(-L,N),V),0.),14.)*(.35+.65*g)*l;gl_FragColor=vec4(k*pow(b,vec3(1.+.55*(1.-g)))*l+lak*h,1.);\n#include <colorspace_fragment>\n}`})))});drevo(LAV,LG,lb,ll);drevo(STU,SG,sb,sl);drevo(ZID,ZT,zb,zl);drevo(STO,TG,tb,tdl);
 /* měkký stín lavice na dlažbě a na zdi, posouvá se s ní a končí u čelní stěny */
 const st=(p,q,E,G=LG)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);const o=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{s:{value:t(q,0)}},vertexShader:'varying vec2 u;varying float y,x;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);y=-q.z;x=q.x;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`uniform sampler2D s;varying vec2 u;varying float y,x;void main(){if(y>4.03||y<0.||x<0.||x>2.8+.01*y)discard;float l=pow(texture2D(s,u).r,2.2)*1.6;vec2 e=min(u,1.-u);gl_FragColor=vec4(0.,0.,0.,clamp(1.-l*.86,0.,1.)*.8*smoothstep(0.,.12,${E}));}`}));o.userData.stin=1;o.renderOrder=1;G.add(o)};
 st([[-.9,-.9,.005],[1.7,-.9,.005],[1.7,3.3,.005],[-.9,3.3,.005]],STU.st[1],'min(e.x,e.y)',SG);st([[-.7,-.7,.006],[1.3,-.7,.006],[1.3,1.2,.006],[-.7,1.2,.006]],ZID.st[1],'min(e.x,e.y)',ZT);st([[-.9,-.9,.004],[1.7,-.9,.004],[1.7,1.5,.004],[-.9,1.5,.004]],STO.st[1],'min(e.x,e.y)',TG);
 st([[0,-.8,.003],[2,-.8,.003],[2,4.4,.003],[0,4.4,.003]],LAV.st[2],'1.-u.x');st([[.002,4.4,0],[.002,-.8,0],[.002,-.8,1.7],[.002,4.4,1.7]],LAV.st[3],'1.-u.y')}
const ZG=zidle.map(q=>{const g=ZT.clone();g.userData.z=q;M.add(g);return g});
const vidZ=()=>zidle.filter(q=>q.videt),nohy=q=>stul.videt&&[[5,21],[SL-21,SL-5]].some(([a,b])=>q.y<stul.od+b&&q.y+ZS>stul.od+a)?30:0;      // krajní židle narazí na nohy stolu, musí zůstat aspoň 30 cm vysunutá
const mezery=q=>{const o=vidZ().filter(p=>p!==q).map(p=>p.y).sort((a,b)=>a-b),m=[];let a=0;for(const y of[...o,ZYMAX+ZS]){if(y-ZS>=a)m.push([a,y-ZS]);a=y+ZS}return m};   // volná místa pro židli podél stolu
const mezZ=q=>mezery(q).find(([a,b])=>q.y>=a&&q.y<=b)||[q.y,q.y];
function posunZ(q,y){const[a,b]=mezZ(q);q.y=meze(y,a,b)}                          // zastaví se o sousední židli, nikoho netlačí
function ukazZ(q){const m=mezery(q).map(([a,b])=>meze(q.y,a,b)).sort((a,b)=>Math.abs(a-q.y)-Math.abs(b-q.y));if(m.length){q.y=m[0];q.videt=true}else plno=true}
let plno=false;
const sxMax=()=>{const v=vidZ();return v.length?280-ZX-ZH-Math.max(...v.map(nohy)):SXMAX};
const venMax=()=>Math.min(ZVEN,280-stul.x-ZX-ZH);
function umistiZidle(){zidle.forEach((q,i)=>{q.chce=meze(q.chce,0,ZVEN);q.ven=Math.min(Math.max(q.chce,nohy(q)),venMax());const g=ZG[i];g.visible=q.videt;g.position.set((stul.x+ZX+q.ven)/100,q.y/100,.04)});zb.value.set(zidleB.barva);zl.value=zidleB.lak}
/* ---- sud 50 l: samostatná vrstva. x, y = bližší kraje od levé a zadní zdi (cm); chx, chy = kam ho uživatel chce, když tam stojí nábytek, uhne na nejbližší volné místo a pak se vrátí */
const sud={videt:true,x:220,y:344,chx:220,chy:344},KS=41,KYMAX=402-KS,OKOLI=studio(R),KG=vyrobSud(OKOLI,2048);M.add(KG);
/* ---- naražeč: samostatná vrstva, sedí na hrdle sudu a jezdí s ním. Vršek hrdla je 51,9 cm nad dlažbou; hadice jdou zapnout zvlášť */
const naraz={videt:true,hadice:true},NG=vyrobNarazec(OKOLI),HRDLO=51.9,trubky={};M.add(NG);NG.traverse(o=>{if(o.isMesh&&o.geometry.type==='TubeGeometry'){let h=o;while(h&&h!==NG.userData.hadice)h=h.parent;if(h){o.userData.trubka=1;trubky[o.material.transparent?'pivo':'plyn']=o.material}}});
{NG.updateMatrixWorld(true);const m=[],hd=new Set();NG.traverse(o=>{if(o.isMesh)m.push(o)});NG.userData.hadice.traverse(o=>{if(o.isMesh)hd.add(o)});for(const o of m){NG.attach(o);o.matrixAutoUpdate=true;o.userData.hadice=hd.has(o)}for(const g of[...NG.children])if(!g.isMesh)NG.remove(g)}
{const m=new Set();for(const G of[KG,NG])G.traverse(o=>{if(o.isMesh&&o.material.envMap)m.add(o.material)});for(const q of m){q.color.multiply(new THREE.Color(1,.975,.935));q.envMapIntensity*=.72}      // světlo v místnosti je slabší a teplejší než v ateliéru
 const o=new THREE.Mesh(new THREE.PlaneGeometry(760,760),new THREE.MeshBasicMaterial({map:stin,transparent:true,opacity:.8,depthWrite:false}));o.position.z=3;o.userData.stin=1;o.renderOrder=1;KG.add(o)}
const kxMax=y=>Math.floor(Math.min(sirka(y),sirka(y+KS)))-KS;
const sirkaTX=y=>Math.floor(Math.min(sirka(y),sirka(y+TH)))-TS;
const podStolkem=(x=stolek.x,y=stolek.y)=>sud.x+KS/2>x+10&&sud.x+KS/2<x+TS-10&&sud.y+KS/2>y+5&&sud.y+KS/2<y+TH-5;
/* stolek uhne lavici, stolu a židlím na nejbližší volné místo a pak se vrátí; sud, který stojí pod ním, jede s ním */
function umistiStolek(){stolek.chy=meze(stolek.chy,0,TYMAX);stolek.chx=meze(stolek.chx,0,sirkaTX(stolek.chy));let x=stolek.chx,y=stolek.chy;const byl=stolek.videt&&podStolkem(),x1=stolek.x,y1=stolek.y;
 if(stolek.videt){const ob=nabytek(),v=(x,y)=>x>=0&&y>=0&&y<=TYMAX&&x<=sirkaTX(y)&&!ob.some(([a,b,c,d])=>x<b&&x+TS>a&&y<d&&y+TH>c);
  if(!v(x,y)){const x0=x,y0=y;h:for(let q=1;q<420;q++)for(let k=0,n=Math.max(8,Math.min(72,q*3));k<n;k++){const a=2*Math.PI*k/n,X=Math.round(x0+q*Math.cos(a)),Y=Math.round(y0+q*Math.sin(a));if(v(X,Y)){x=X;y=Y;break h}}}}
 stolek.x=x;stolek.y=y;if(byl&&(x!==x1||y!==y1)){sud.chx=sud.x+x-x1;sud.chy=sud.y+y-y1}
 TG.visible=stolek.videt;TG.position.set(x/100,y/100,.04);tb.value.set(stolek.barva);
 vycep.uhel=meze(vycep.uhel,-VUMAX,VUMAX);const m=mezV();vycep.x=meze(vycep.chx,m[0],m[1]);vycep.y=meze(vycep.chy,m[2],m[3]);const[px,py]=bodV(0,-15.5);VG.visible=vycep.videt&&stolek.videt;VG.position.set(px/100,py/100,.04+TV/100);VG.rotation.z=vycep.uhel*Math.PI/180}
/* bod výčepu v místnosti; u, v = od středu skříně doprava a dozadu, otáčí se kolem středu skříně */
function bodV(u,v,o=[stolek.x+vycep.x+VOX,stolek.y+vycep.y+VOY]){const a=vycep.uhel*Math.PI/180,c=Math.cos(a),n=Math.sin(a);return[o[0]+u*c-v*n,o[1]+u*n+v*c]}
const rohyV=(l=-VOY,o)=>[[-VOX,l],[VOX,l],[VOX,15.6],[-VOX,15.6]].map(([u,v])=>bodV(u,v,o));
function mezV(){const[a,b,c,d]=meziOsami(rohyV(-VOY,[0,0]));return[Math.ceil(-a-VOX-.2),Math.floor(TS-b-VOX+.2),Math.ceil(-c-VOY-.2),Math.floor(TH-d-VOY+.2)]}
/* hadice: když sud stojí pod stolkem, vedou dozadu, mezerou za deskou nahoru a zezadu k výčepu; jinak zůstanou jen krátké konce. Vedení je odhad */
const HG=new THREE.Group();M.add(HG);let hKlic='';
function vedHadice(){const dl=NG.visible&&naraz.hadice&&stolek.videt&&podStolkem()&&402-stolek.y-TH>=3;for(const o of NG.children)if(o.userData.trubka)o.visible=naraz.hadice&&!dl;HG.visible=dl;if(!dl)return;
 const sx=sud.x+KS/2,sy=sud.y+KS/2,za=stolek.y+TH+Math.min(4,(402-stolek.y-TH)/2),vy=vycep.videt?[stolek.x+vycep.x+VOX,stolek.y+vycep.y+46]:null,k=[sx,sy,za,stolek.x,vy,vycep.uhel].join();if(k===hKlic)return;hKlic=k;for(const o of HG.children)o.geometry.dispose();HG.clear();
 const konec=(x,dx,z)=>{const X=vy?vy[0]+dx:x;if(vy){const k=bodV(dx,15.3),o=bodV(dx,15.3+Math.max(4,Math.min(9,(za-vy[1])*.75))),A=[X,za,TV+z-8],B=[X,za,TV+z+1.5],C=[...o,TV+z+.6],E=[...k,TV+z];return[[X,za,TV-8],...Array.from({length:9},(_,i)=>{const t=i/8,u=1-t;return A.map((q,j)=>u*u*u*q+3*u*u*t*B[j]+3*u*t*t*C[j]+t*t*t*E[j])})]}return[[x,za,TV-6],[x,za,TV+5]]};
 const pivo=[[sx,sy,HRDLO+11.8],[sx,sy,HRDLO+13],[sx,sy+.2,HRDLO+14.6],[sx,sy+1.4,HRDLO+16.6],[sx+.3,sy+4,HRDLO+17.9],[sx+.5,sy+9,HRDLO+18.4],[sx+.9,Math.min(sy+20,za-9),HRDLO+18.2],[sx+1.2,za-5.5,HRDLO+18.7],[sx+1.4,za-1.6,HRDLO+21.4],[sx+1.5,za,HRDLO+27],...konec(sx+1.5,-3,9)],
  plyn=[[sx+.95,sy+5.3,HRDLO+5],[sx+1.2,sy+6.8,HRDLO+5.4],[sx+1.5,sy+8.4,HRDLO+5.8],[sx+2.4,sy+12.5,HRDLO+6.2],[sx+4,Math.min(sy+20.5,za-9),HRDLO+6.4],[sx+4.8,za-5.5,HRDLO+7.2],[sx+5.4,za-1.6,HRDLO+10.4],[sx+5.5,za,HRDLO+16.5],...konec(sx+5.5,3,6)];
 for(const[b,r,m]of[[pivo,.64,trubky.pivo],[plyn,.56,trubky.plyn]])HG.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(b.map(q=>new THREE.Vector3(q[0]/100,q[1]/100,q[2]/100+.04)),false,'centripetal'),160,r/100,20,false),m))}
function umistiSud(){sud.chy=meze(sud.chy,0,KYMAX);sud.chx=meze(sud.chx,0,kxMax(sud.chy));let x=sud.chx,y=sud.chy;
 if(sud.videt){const ob=prekazky(),v=(x,y)=>x>=0&&y>=0&&y<=KYMAX&&x<=kxMax(y)&&!ob.some(([a,b,c,d])=>{const X=x+KS/2,Y=y+KS/2,dx=Math.max(a-X,0,X-b),dy=Math.max(c-Y,0,Y-d);return dx*dx+dy*dy<KS*KS/4});
  if(!v(x,y)){const x0=x,y0=y;h:for(let q=1;q<420;q++)for(let k=0,n=Math.max(8,Math.min(72,q*3));k<n;k++){const a=2*Math.PI*k/n,X=Math.round(x0+q*Math.cos(a)),Y=Math.round(y0+q*Math.sin(a));if(v(X,Y)){x=X;y=Y;break h}}}}
 sud.x=x;sud.y=y;KG.visible=sud.videt;KG.position.set((x+KS/2)/100,(y+KS/2)/100,.04);KG.rotation.z=1.23;
 NG.visible=naraz.videt&&sud.videt;NG.position.set((x+KS/2)/100,(y+KS/2)/100,.04+HRDLO/100);NG.rotation.z=-Math.PI/2;for(const o of NG.children)o.visible=!o.userData.hadice||naraz.hadice;vedHadice()}
const sirka=y=>284-4*(403-y)/403;                      // vnitřní šířka místnosti v dané vzdálenosti od zadní zdi
function nabytek(){const o=[];if(lavice.videt)o.push([-50,LH,lavice.od,lavice.od+LD]);if(stul.videt)o.push([stul.x,stul.x+SS,stul.od,stul.od+SL]);for(const q of vidZ())o.push([stul.x+ZX+q.ven-3,stul.x+ZX+q.ven+ZH,q.y,q.y+ZS]);return o}
/* ---- kolize postavy: bere se skutečný obrys modelu shora (i s botama a rukama), a to jen z té výšky, kterou má i překážka. Lampa tak zastaví jen toho, kdo do ní opravdu narazí. Obrys je konvexní, odstup je 1 cm */
const ODSTUP=1;
/* body sítě ve výškách z0 až z1 (cm) včetně hran, které hranici protínají; f = zvětšení */
function pas(sit,z0,z1,f=1){const o=[],q=100*f;for(const g of sit){const P=g.attributes.position.array,I=g.index.array,n=P.length/3;for(let i=0;i<n;i++){const z=P[3*i+2]*q;if(z>=z0&&z<=z1)o.push([P[3*i]*q,P[3*i+1]*q])}
 for(let t=0;t<I.length;t+=3)for(let k=0;k<3;k++){const a=3*I[t+k],b=3*I[t+(k+1)%3],za=P[a+2]*q,zb=P[b+2]*q;for(const z of[z0,z1])if((za<z)!==(zb<z)){const h=(z-za)/(zb-za);o.push([(P[a]+(P[b]-P[a])*h)*q,(P[a+1]+(P[b+1]-P[a+1])*h)*q])}}}return o}
function obal(b){if(b.length<3)return b;const p=b.slice().sort((a,c)=>a[0]-c[0]||a[1]-c[1]),kr=(o,a,c)=>(a[0]-o[0])*(c[1]-o[1])-(a[1]-o[1])*(c[0]-o[0]),pul=p=>{const h=[];for(const q of p){while(h.length>1&&kr(h[h.length-2],h[h.length-1],q)<=.02)h.pop();h.push(q)}h.pop();return h};return[...pul(p),...pul(p.reverse())]}
const meziOsami=p=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const[x,y]of p){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}return[a,b,c,d]},hranol=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]],kruh=(x,y,r,n=20)=>{const q=r/Math.cos(Math.PI/n);return Array.from({length:n},(_,i)=>[x+q*Math.cos(2*Math.PI*i/n),y+q*Math.sin(2*Math.PI*i/n)])};
const sitP=PG.children.filter(o=>!o.userData.stin).map(o=>o.geometry),pametO=new Map();
/* obrys postavy v pásu výšek, natočený jako postava; [body, meze] nebo null, když tam postava nesahá */
function obrys(z0,z1,uhel){const k=[clovek.v,z0.toFixed(1),z1.toFixed(1),uhel.toFixed(2)].join();if(!pametO.has(k)){if(pametO.size>400)pametO.clear();const c=Math.cos(uhel),n=Math.sin(uhel),b=obal(pas(sitP,z0,z1,POST()/188)).map(([x,y])=>[x*c-y*n,x*n+y*c]);pametO.set(k,b.length>2?[b,meziOsami(b)]:null)}return pametO.get(k)}
/* nábytek: obdélníky po pásech výšek podle skutečného tvaru modelu */
const pasy=(G,z)=>{const g=G.children.filter(o=>!o.userData.stin).map(o=>o.geometry);return z.slice(1).map((h,i)=>[...meziOsami(pas(g,z[i],h)),z[i],h])},PASY={lavice:pasy(LG,[0,37,47,97]),stul:pasy(SG,[0,58,77]),zidle:pasy(ZT,[0,40,49,72,98]),stolek:pasy(TG,[0,78,97])};
/* seznam překážek: [obrys, spodek, vršek, název, lampa] */
function telesaKolize(){const o=[],nab=(P,x,y,n)=>{for(const[a,b,c,d,z0,z1]of P)o.push([hranol(x+a,x+b,y+c,y+d),z0,z1,n])};
 if(lavice.videt)nab(PASY.lavice,.3,lavice.od,'u lavice');if(stul.videt)nab(PASY.stul,stul.x,stul.od,'u stolu');for(const q of vidZ())nab(PASY.zidle,stul.x+ZX+q.ven,q.y,'u židle');
 if(stolek.videt){nab(PASY.stolek,stolek.x,stolek.y,'u stolku');if(vycep.videt)o.push([rohyV(),TV,TV+16,'u výčepu'],[rohyV(-VOY+3),TV+16,TV+40.6,'u výčepu'])}
 if(sud.videt){const x=sud.x+KS/2,y=sud.y+KS/2;o.push([kruh(x,y,20.4),0,53.2,'u sudu']);if(naraz.videt)o.push([kruh(x,y,8.5),53.2,naraz.hadice?71:65.2,'u naražeče'])}
 for(const l of lampy){if(!l.videt)continue;const[x,y]=osa(l),d=l.top-26.5,s=l.top-vyska(l)+.5,n='u světla '+l.id,w=l.zed==='leva'?0:sirka(l.od);      // půl centimetru dole je zaokrouhlení
  if(l.zarovka!=='zadna'||l.banka)o.push([kruh(x,y,l.banka?8.7:3.3),s,d+10.3,n,l]);o.push([kruh(x,y,12),d+6.5,d+10.5,n,l],[kruh(x,y,3.5),d+10.4,d+22.9,n,l],[hranol(Math.min(x,w),Math.max(x,w),y-1.5,y+1.5),d+15.5,l.top,n,l])}
 return o.map(t=>[...t.slice(0,3),t[3],t[4],meziOsami(t[0])])}
/* dva konvexní obrysy, a posunutý o (x, y): true, když je mezi nimi menší mezera než odstup */
function dotyk(a,x,y,b){for(const[p,q,u,v]of[[a,b,x,y],[b,a,-x,-y]])for(let i=0,n=p.length;i<n;i++){const c=p[i],d=p[(i+1)%n],ex=d[0]-c[0],ey=d[1]-c[1],l=Math.hypot(ex,ey);if(l<1e-6)continue;const nx=ey/l,ny=-ex/l,h=(c[0]+u)*nx+(c[1]+v)*ny;let m=1e9;for(const r of q){const k=r[0]*nx+r[1]*ny;if(k<m)m=k;if(m<h+ODSTUP-1e-6)break}if(m>=h+ODSTUP-1e-6)return false}return true}
/* u zdi a u lavice se postava otočí zády k ní, jinak by se tam na šířku nevešla */
const pulka=()=>{const m=obrys(0,300,0)[1];return Math.max(-m[0],m[1])+1},natoceni=(x,y,w)=>x<w+(lavice.videt&&y>lavice.od-28?LH:0)?Math.PI/2:sirka(y)-x<w?-Math.PI/2:0;
let opora='',narazil=null;
function mezeX(){const w=pulka(),T=telesaKolize(),kolize=(x,y)=>{const u=natoceni(x,y,w),m=obrys(0,300,u)[1];if(x+m[0]<0||y+m[2]<0||y+m[3]>402||x+m[1]>Math.min(sirka(y+m[2]),sirka(y+m[3])))return['u zdi'];
  for(const[b,z0,z1,n,l,q]of T){const o=obrys(z0,z1,u);if(!o)continue;const e=o[1];if(x+e[0]>q[1]+ODSTUP||x+e[1]<q[0]-ODSTUP||y+e[2]>q[3]+ODSTUP||y+e[3]<q[2]-ODSTUP)continue;if(dotyk(o[0],x,y,b))return[n,l]}return null};
 let y=meze(clovek.y,0,402),x=meze(clovek.x,0,Math.floor(sirka(y)));opora='';narazil=null;const k=clovek.videt&&kolize(x,y);
 if(k){const x0=x,y0=y;hledej:for(let q=1;q<420;q++)for(let i=0,n=Math.max(8,Math.min(72,q*3));i<n;i++){const a=2*Math.PI*i/n,X=Math.round(x0+q*Math.cos(a)),Y=Math.round(y0+q*Math.sin(a));if(!kolize(X,Y)){x=X;y=Y;opora=k[0];narazil=k[1]||lampy.find(l=>{const o=osa(l);return l.videt&&l.top-vyska(l)+.5<POST()&&Math.hypot(o[0]-x0,o[1]-y0)<20})||null;break hledej}}}   // nejbližší volné místo
 clovek.x=x;clovek.y=y;return natoceni(x,y,w)}
function postava(){clovek.v=meze(clovek.v,VMIN,VMAX);PG.scale.setScalar(POST()/188);const u=mezeX();PG.visible=clovek.videt;PG.position.set(clovek.x/100,clovek.y/100,.04);PG.rotation.z=u}
/* překážky pro sud: nábytek a boky stolku (nohy s příčkami), mezi ně se sud vejde */
function prekazky(){const o=nabytek();if(stolek.videt)for(const x of[2,TS-14])o.push([stolek.x+x,stolek.x+x+12,stolek.y+2,stolek.y+TH-2]);return o}
const osa=l=>l.zed==='leva'?[16,l.od]:[sirka(l.od)-16,l.od];   // střed lampy v půdorysu
function podLampou(){let t='';for(const l of lampy){if(!l.videt)continue;const o=osa(l),d=Math.hypot(o[0]-clovek.x,o[1]-clovek.y);if(d<20){const m=Math.floor(l.top-vyska(l)-POST()+1e-6);t=m>=0?`Hlava je pod světlem ${l.id}, zbývá ${m} cm.`:`Pozor, hlavou narazí do světla ${l.id}, chybí ${-m} cm.`}}if(narazil){const m=POST()-Math.floor(narazil.top-vyska(narazil)+1e-6);return`Hlavou by narazila do světla ${narazil.id}`+(m>0?`, je o ${m} cm vyšší než jeho spodek`:'')+'. Stojí na nejbližším volném místě.'}return(t||'Hlava není pod žádným světlem.')+(opora?` Stojí těsně ${opora}, dál nemůže.`:'')}
function umisti(){lavice.od=meze(lavice.od,0,ODMAX);LG.visible=lavice.videt;LG.position.set(.003,lavice.od/100,.04);lb.value.set(lavice.barva);ll.value=lavice.lak;stul.x=meze(stul.x,0,sxMax());stul.od=meze(stul.od,0,SODMAX);umistiZidle();umistiStolek();SG.visible=stul.videt;SG.position.set(stul.x/100,stul.od/100,.04);sb.value.set(stul.barva);sl.value=stul.lak;umistiSud();postava();lampy.forEach((l,i)=>{const g=uz[i];g.visible=l.videt;const s=l.od/100,z=l.top/100+.04-.265;
 if(l.zed==='leva'){g.position.set(0,s,z);g.rotation.z=0}else{const t=(PR-s)/PR;g.position.set(C[0]+(DD[0]-C[0])*t,C[1]+(DD[1]-C[1])*t,z);g.rotation.z=Math.atan2(C[0]-DD[0],-(C[1]-DD[1]))}
 g.children.forEach(o=>{const v=o.userData.v;o.visible=v==='teleso'||(v==='banka'?l.banka:v===l.zarovka)})});oS.material=mS[strop];oS.visible=stropV.desky;{const l=tramyB.barva==='lak';if(!l)trb.value.set(tramyB.barva);TR.forEach((o,i)=>{o.visible=tramy[i].videt;o.material=TRM[i][l?0:1]})}kresli()}
/* ---- pohledy */
function celek(){K.position.copy(sv(1.4,-1.5,1.36));O.target.copy(sv(1.4,2,1.36));K.setViewOffset(1800,1200,0,32,1800,1200);pomer();O.update();kresli()}
function pomer(){const w=platno.clientWidth,h=platno.clientHeight;if(w&&h){K.aspect=w/h;K.zoom=Math.max(1,w/h/1.9);K.updateProjectionMatrix()}}
function zblizka(){const l=lampy[vyb],s=l.od/100,z=l.top/100+.04-.13,L=l.zed==='leva';K.clearViewOffset();const x=L?.14:2.68;K.position.copy(sv(L?.80:2.02,s-.46,z-.18));O.target.copy(sv(x,s,z));O.update();kresli()}
function uPostavy(){K.clearViewOffset();const x=clovek.x/100,y=clovek.y/100,s=x<1.4?1:-1;K.position.copy(sv(Math.min(2.6,Math.max(.2,x+s*1.25)),y-1.45,1.62*POST()/188));O.target.copy(sv(x,y,1.50*POST()/188));O.update();kresli()}
function kVycepu(){K.clearViewOffset();const x=stolek.x/100,y=stolek.y/100;K.position.copy(sv(Math.max(.25,x-.75),Math.max(.2,y-1.75),1.55));O.target.copy(sv(x+.42,y+.3,.74));O.update();kresli()}
function kLavici(){K.clearViewOffset();K.position.copy(sv(2.62,.30,1.62));O.target.copy(sv(.42,2.45,.55));O.update();kresli()}
/* ---- skupiny: zaškrtávátko u názvu skryje celou skupinu a po zapnutí vrátí, co v ní bylo vidět předtím */
const SKUP={svetla:lampy,postava:[clovek],lavice:[lavice],stul:[stul],zidle,stolek:[stolek],vycep:[vycep],sud:[sud],narazec:[naraz],strop:[stropV,...tramy]},pamet={};
const zapnuta=id=>SKUP[id].some(q=>q.videt);
function ukaz(id,co){for(const q of SKUP[id])q.videt=false;plno=false;for(const q of co)if(id==='zidle')ukazZ(q);else q.videt=true}      // židle si najdou volné místo, kdyby jim ho mezitím něco zabralo
function vypni(id){pamet[id]=SKUP[id].filter(q=>q.videt);ukaz(id,[])}
function zapni(id){ukaz(id,pamet[id]?.length?pamet[id]:SKUP[id]);delete pamet[id]}
/* reset: vrátí celou skupinu do stavu, ve kterém se stránka načetla (viditelnost, polohy, barvy i typy). Stolku a sudu se vrací jen přání polohy, na místo je usadí umístění, takže sud pod stolkem jede s ním */
const DRUHStropu={get druh(){return strop},set druh(v){strop=v}},RES={svetla:lampy,postava:[clovek],lavice:[lavice],stul:[stul],zidle:[...zidle,zidleB],stolek:[stolek],vycep:[vycep],sud:[sud],narazec:[naraz],strop:[stropV,...tramy,tramyB,DRUHStropu]},VYCH=Object.fromEntries(Object.entries(RES).map(([k,o])=>[k,o.map(q=>({...q}))]));
function resetuj(id){delete pamet[id];plno=false;RES[id].forEach((q,i)=>{for(const[k,v]of Object.entries(VYCH[id][i]))if(!(id==='stolek'&&(k==='x'||k==='y')||id==='sud'&&(k==='x'||k==='y')))q[k]=v})}
/* ---- ovládání */
const tl=(d,t,on,dis)=>`<button type="button" ${d} aria-pressed="${on}" ${dis?'disabled':''}>${t}</button>`;
function panel(){const l=lampy[vyb],m=Math.floor(TOPMAX-vyska(l)+1e-6),n=Math.floor(TOPMIN-vyska(l)+1e-6),v=spodek(l);
 $('#vyber').innerHTML=lampy.map((q,i)=>tl(`data-l="${i}"`,`${q.id}`,i===vyb)).join('');$('#nazev').textContent=`Světlo ${l.id}: ${l.nazev}`;
 $('#videt').innerHTML=tl('data-v="1"','Zobrazená',l.videt)+tl('data-v="0"','Skrytá',!l.videt);
 $('#banka').innerHTML=tl('data-b="1"','Nasazená',l.banka,l.zarovka==='eglo')+tl('data-b="0"','Sundaná',!l.banka);
 $('#zarovka').innerHTML=Object.entries(Z).map(([k,t])=>tl(`data-z="${k}"`,t,l.zarovka===k)).join('');
 for(const e of[$('#vr'),$('#vn')]){e.min=n;e.max=m;if(document.activeElement!==e||e.type==='range')e.value=v}for(const e of[$('#or'),$('#on')])if(document.activeElement!==e||e.type==='range')e.value=l.od;
 const z=v-POST();$('#info').textContent=(z>=0?`Nad postavou (${POST()} cm v botách a s vlasy) zbývá ${z} cm.`:`Je o ${-z} cm níž než hlava postavy (${POST()} cm v botách a s vlasy).`)+(l.zarovka==='eglo'?' EGLO je na baňku moc dlouhá, proto je baňka sundaná.':'');
 $('#postava').innerHTML=tl('data-c="1"','Zobrazená',clovek.videt)+tl('data-c="0"','Skrytá',!clovek.videt);
 for(const[r,n,k]of[['#xr','#xn','x'],['#yr','#yn','y']])for(const e of[$(r),$(n)]){if(k==='x'){e.max=Math.floor(sirka(clovek.y));e.min=0}if(document.activeElement!==e||e.type==='range')e.value=clovek[k]}
 for(const e of[$('#vyr'),$('#vyn')])if(document.activeElement!==e||e.type==='range')e.value=clovek.v;$('#vyinfo').textContent=`V botách a s vlasy měří ${POST()} cm.`;
 $('#cinfo').textContent=clovek.videt?podLampou():'';
 $('#lavice').innerHTML=tl('data-q="1"','Zobrazená',lavice.videt)+tl('data-q="0"','Skrytá',!lavice.videt);$('#lbarva').innerHTML=Object.entries(BARVY).map(([n,h])=>tl(`data-h="${h}"`,`<i style="background:${h}"></i>${n}`,lavice.barva===h)).join('');if(document.activeElement!==$('#lv'))$('#lv').value=lavice.barva;
 for(const e of[$('#lr'),$('#ln')]){e.max=ODMAX;if(document.activeElement!==e||e.type==='range')e.value=lavice.od}$('#linfo').textContent=`Lavice je dlouhá ${LD} cm. K zadní zdi zbývá ${lavice.od} cm, k čelní ${ODMAX-lavice.od} cm.`;
 $('#stul').innerHTML=tl('data-t="1"','Zobrazený',stul.videt)+tl('data-t="0"','Skrytý',!stul.videt);$('#sbarva').innerHTML=Object.entries(BARVY).map(([n,h])=>tl(`data-g="${h}"`,`<i style="background:${h}"></i>${n}`,stul.barva===h)).join('');if(document.activeElement!==$('#sv'))$('#sv').value=stul.barva;
 for(const[r,n,k,m]of[['#sxr','#sxn','x',sxMax()],['#syr','#syn','od',SODMAX]])for(const e of[$(r),$(n)]){e.max=m;if(document.activeElement!==e||e.type==='range')e.value=stul[k]}
 $('#sinfo').textContent=`Stůl je ${SL} × ${SS} cm. Od desky k pravé zdi zbývá ${Math.floor(Math.min(sirka(stul.od),sirka(stul.od+SL)))-stul.x-SS} cm, k čelní ${403-stul.od-SL} cm.`;
 {const z=zidle[zvyb],zv=vidZ(),[za,zc]=z.videt?mezZ(z):[0,ZYMAX];$('#zvyber').innerHTML=zidle.map((q,i)=>tl(`data-n="${i}"`,`${q.id}`,i===zvyb)).join('');$('#zidle').innerHTML=tl('data-m="1"','Zobrazená',z.videt)+tl('data-m="0"','Skrytá',!z.videt);
 $('#zbarva').innerHTML=Object.entries(BARVY).map(([n,h])=>tl(`data-f="${h}"`,`<i style="background:${h}"></i>${n}`,zidleB.barva===h)).join('');if(document.activeElement!==$('#zv'))$('#zv').value=zidleB.barva;
 for(const[r,n,k,a,b]of[['#zyr','#zyn','y',za,zc],['#zxr','#zxn','ven',nohy(z),venMax()]])for(const e of[$(r),$(n)]){e.min=a;e.max=b;if(document.activeElement!==e||e.type==='range')e.value=z[k]}
 $('#zinfo').textContent=(plno?'Mezi židlemi není místo, nejdřív některou posuň. ':'')+(nohy(z)&&z.videt?'Stojí u nohy stolu, úplně zasunout nejde. ':'')+(zv.length?`Za židlemi zbývá k pravé zdi ${Math.min(...zv.map(q=>Math.floor(Math.min(sirka(q.y),sirka(q.y+ZS)))-stul.x-ZX-ZH-q.ven))} cm.`:'Všechny židle jsou skryté.');}
 $('#stolek').innerHTML=tl('data-u="1"','Zobrazený',stolek.videt)+tl('data-u="0"','Skrytý',!stolek.videt);$('#tbarva').innerHTML=Object.entries(BARVY).map(([n,h])=>tl(`data-o="${h}"`,`<i style="background:${h}"></i>${n}`,stolek.barva===h)).join('');if(document.activeElement!==$('#tv'))$('#tv').value=stolek.barva;
 for(const[r,n,q,k,m,mi=0]of[['#txr','#txn',stolek,'x',sirkaTX(stolek.y)],['#tyr','#tyn',stolek,'y',TYMAX],['#pxr','#pxn',vycep,'x',mezV()[1],mezV()[0]],['#pyr','#pyn',vycep,'y',mezV()[3],mezV()[2]],['#pur','#pun',vycep,'uhel',VUMAX,-VUMAX]])for(const e of[$(r),$(n)]){e.min=mi;e.max=m;if(document.activeElement!==e||e.type==='range')e.value=q[k]}
 $('#tinfo').textContent=(stolek.videt&&(stolek.x!==stolek.chx||stolek.y!==stolek.chy)?'Tam stojí nábytek, stolek je na nejbližším volném místě. ':'')+`Stolek je ${TS} × ${TH} cm, vysoký ${TV}. K pravé zdi zbývá ${sirkaTX(stolek.y)-stolek.x} cm, k čelní ${402-stolek.y-TH} cm.`;
 $('#vycep').innerHTML=tl('data-x="1"','Zobrazený',vycep.videt)+tl('data-x="0"','Skrytý',!vycep.videt);$('#pinfo').textContent=(vycep.videt&&!stolek.videt?'Stolek je skrytý, výčep se ukáže až s ním. ':'')+`Vršek páky je asi ${Math.round(TV+40.6)} cm nad dlažbou, madlo na skříni ${Math.round(TV+37.6)} cm, hubice asi ${Math.round(TV+22.8)} cm.`;
 $('#sud').innerHTML=tl('data-j="1"','Zobrazený',sud.videt)+tl('data-j="0"','Skrytý',!sud.videt);for(const[r,n,k,m]of[['#kxr','#kxn','x',kxMax(sud.y)],['#kyr','#kyn','y',KYMAX]])for(const e of[$(r),$(n)]){e.max=m;if(document.activeElement!==e||e.type==='range')e.value=sud[k]}
 $('#kinfo').textContent=(sud.videt&&(sud.x!==sud.chx||sud.y!==sud.chy)?'Tam stojí nábytek, sud je na nejbližším volném místě. ':'')+`K pravé zdi zbývá ${kxMax(sud.y)-sud.x} cm, k čelní ${KYMAX-sud.y} cm.`;
 $('#narazec').innerHTML=tl('data-k="1"','Zobrazený',naraz.videt)+tl('data-k="0"','Skrytý',!naraz.videt);$('#hadice').innerHTML=tl('data-w="1"','Zobrazené',naraz.hadice)+tl('data-w="0"','Skryté',!naraz.hadice);$('#ninfo').textContent=(naraz.videt&&!sud.videt?'Sud je skrytý, naražeč se ukáže až s ním. ':'')+`Závit na pivo je asi ${Math.round(HRDLO+11)} cm nad dlažbou, nejvyšší místo páky asi ${Math.round(HRDLO+13.2)} cm.`;
 $('#desky').innerHTML=tl('data-d="1"','Zobrazené',stropV.desky)+tl('data-d="0"','Skryté',!stropV.desky);{const t=tramy[tvyb],n=tramy.filter(q=>q.videt).length;$('#tvyber').innerHTML=tramy.map((q,i)=>tl(`data-i="${i}"`,`T${q.id}`,i===tvyb)).join('');$('#tnazev').textContent=`Trám T${t.id}: ${t.nazev}`;$('#tramy').innerHTML=tl('data-r="1"','Zobrazený',t.videt)+tl('data-r="0"','Skrytý',!t.videt);$('#tvse').innerHTML=tl('data-a="1"','Zobrazené',n===4)+tl('data-a="0"','Skryté',n===0)}
 $('#rbarva').innerHTML=tl('data-e="lak"','<i style="background:#5d3c25"></i>Lakovaná',tramyB.barva==='lak')+Object.entries(BARVY).filter(([n])=>n!=='Jako trámy').map(([n,h])=>tl(`data-e="${h}"`,`<i style="background:${h}"></i>${n}`,tramyB.barva===h)).join('');if(document.activeElement!==$('#rv'))$('#rv').value=tramyB.barva==='lak'?'#5d3c25':tramyB.barva;
 $('#strop').innerHTML=tl('data-s="drevo"','Staré dřevo',strop==='drevo')+tl('data-s="palubky"','Palubky',strop==='palubky')}
const vse=()=>{umisti();panel();for(const k of document.querySelectorAll('#panel .k[data-id]')){const z=zapnuta(k.dataset.id);if(z)delete pamet[k.dataset.id];k.classList.toggle('vyp',!z);k.querySelector('.zap input').checked=z}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,l=lampy[vyb];if([d.v,d.c,d.q,d.t,d.m,d.j,d.k,d.d,d.r,d.u,d.x].includes('1')){const id=b.closest('.k')?.dataset.id;if(id&&pamet[id])zapni(id)}if(d.l)vyb=+d.l;if(d.v)l.videt=d.v==='1';if(d.b)l.banka=d.b==='1';if(d.z){l.zarovka=d.z;if(d.z==='eglo')l.banka=false}if(d.s)strop=d.s;if(d.d)stropV.desky=d.d==='1';if(d.i)tvyb=+d.i;if(d.r)tramy[tvyb].videt=d.r==='1';if(d.a)for(const t of tramy)t.videt=d.a==='1';if(d.q)lavice.videt=d.q==='1';if(d.h)lavice.barva=d.h;if(d.t)stul.videt=d.t==='1';if(d.g)stul.barva=d.g;if(d.n)zvyb=+d.n;if(d.m){plno=false;if(d.m==='1')ukazZ(zidle[zvyb]);else zidle[zvyb].videt=false}if(d.f)zidleB.barva=d.f;if(d.j)sud.videt=d.j==='1';if(d.k)naraz.videt=d.k==='1';if(d.w)naraz.hadice=d.w==='1';if(d.p==='lavice')kLavici();if(d.p==='vycep')kVycepu();if(d.u)stolek.videt=d.u==='1';if(d.o)stolek.barva=d.o;if(d.x)vycep.videt=d.x==='1';if(d.e)tramyB.barva=d.e;if(d.c)clovek.videt=d.c==='1';if(d.p==='pod'){const o=osa(l);clovek.videt=true;clovek.x=Math.round(o[0]);clovek.y=o[1]}if(d.p==='celek')celek();if(d.p==='blizko')zblizka();if(d.p==='postava')uPostavy();const q=b.outerHTML.match(/data-[a-z]="[^"]*"/);vse();if(q&&!d.p){const n=document.querySelector(`button[${q[0]}]`);n&&n.focus({preventScroll:true})}});
for(const[r,n,k,c]of[['#kxr','#kxn','x','chx'],['#kyr','#kyn','y','chy']])for(const e of[$(r),$(n)])e.addEventListener(e.type==='range'?'input':'change',()=>{if(e.value!==''&&!isNaN(e.value)){sud.chx=sud.x;sud.chy=sud.y;sud[c]=+e.value}vse();if(e.type!=='range')e.value=sud[k]});
$('#rv').addEventListener('input',e=>{tramyB.barva=e.target.value;vse()});
$('#tv').addEventListener('input',e=>{stolek.barva=e.target.value;vse()});
for(const[r,n,k,c]of[['#txr','#txn','x','chx'],['#tyr','#tyn','y','chy']])for(const e of[$(r),$(n)])e.addEventListener(e.type==='range'?'input':'change',()=>{if(e.value!==''&&!isNaN(e.value)){stolek.chx=stolek.x;stolek.chy=stolek.y;stolek[c]=+e.value}vse();e.value=stolek[k]});
for(const[r,n,k,c]of[['#pxr','#pxn','x','chx'],['#pyr','#pyn','y','chy'],['#pur','#pun','uhel','uhel']])for(const e of[$(r),$(n)])e.addEventListener(e.type==='range'?'input':'change',()=>{if(e.value!==''&&!isNaN(e.value)){if(k!=='uhel'){vycep.chx=vycep.x;vycep.chy=vycep.y}vycep[c]=+e.value}vse();e.value=vycep[k]});
$('#zv').addEventListener('input',e=>{zidleB.barva=e.target.value;vse()});
for(const[r,n,k]of[['#zyr','#zyn','y'],['#zxr','#zxn','chce']])for(const e of[$(r),$(n)])e.addEventListener(e.type==='range'?'input':'change',()=>{const q=zidle[zvyb];if(e.value!==''&&!isNaN(e.value)){plno=false;if(k!=='y')q[k]=+e.value;else if(q.videt)posunZ(q,+e.value);else q.y=meze(e.value,0,ZYMAX)}vse();e.value=k==='y'?q.y:q.ven});
$('#sv').addEventListener('input',e=>{stul.barva=e.target.value;vse()});for(const[r,n,k]of[['#sxr','#sxn','x'],['#syr','#syn','od']])for(const e of[$(r),$(n)])e.addEventListener(e.type==='range'?'input':'change',()=>{if(e.value!==''&&!isNaN(e.value))stul[k]=+e.value;vse();e.value=stul[k]});
$('#lv').addEventListener('input',e=>{lavice.barva=e.target.value;vse()});for(const e of[$('#lr'),$('#ln')])e.addEventListener(e.type==='range'?'input':'change',()=>{if(e.value!==''&&!isNaN(e.value))lavice.od=+e.value;vse();e.value=lavice.od});
for(const e of[$('#vr'),$('#vn')])e.addEventListener(e.type==='range'?'input':'change',()=>{const l=lampy[vyb];if(e.value!==''&&!isNaN(e.value))l.top=meze(meze(e.value,+e.min,+e.max)+Math.ceil(vyska(l)-1e-6),TOPMIN,TOPMAX);vse();e.value=spodek(l)});
for(const e of[$('#or'),$('#on')])e.addEventListener(e.type==='range'?'input':'change',()=>{const l=lampy[vyb];if(e.value!==''&&!isNaN(e.value))l.od=meze(e.value,15,385);vse();e.value=l.od});
for(const[r,n,k]of[['#xr','#xn','x'],['#yr','#yn','y'],['#vyr','#vyn','v']])for(const e of[$(r),$(n)])e.addEventListener(e.type==='range'?'input':'change',()=>{if(e.value!==''&&!isNaN(e.value))clovek[k]=+e.value;vse();e.value=clovek[k]});
/* dvojklik na posuvník nebo číslo vrátí hodnotu, se kterou se stránka načetla; u světel a židlí každému kusu tu jeho */
{const L0=lampy.map(l=>({...l})),Z0=zidle.map(q=>({...q})),C0={...clovek},A0={...lavice},T0={...stul},S0={...sud},TT0={...stolek},P0={...vycep},nast=(id,v)=>{const e=$(id);e.value=v;e.dispatchEvent(new Event('change'))};
 const V={v:()=>{lampy[vyb].top=L0[vyb].top;vse();$('#vn').value=spodek(lampy[vyb])},o:()=>nast('#on',L0[vyb].od),x:()=>nast('#xn',C0.x),y:()=>nast('#yn',C0.y),vy:()=>nast('#vyn',C0.v),l:()=>nast('#ln',A0.od),sx:()=>nast('#sxn',T0.x),sy:()=>nast('#syn',T0.od),zy:()=>nast('#zyn',Z0[zvyb].y),zx:()=>nast('#zxn',Z0[zvyb].chce),tx:()=>nast('#txn',TT0.chx),ty:()=>nast('#tyn',TT0.chy),px:()=>{vycep.chx=P0.chx;vse();$('#pxn').value=vycep.x},py:()=>{vycep.chy=P0.chy;vse();$('#pyn').value=vycep.y},pu:()=>nast('#pun',P0.uhel),kx:()=>nast('#kxn',S0.chx),ky:()=>nast('#kyn',S0.chy)};
 for(const[k,f]of Object.entries(V))for(const e of[$(`#${k}r`),$(`#${k}n`)]){e.title='Dvojklikem vrátíš výchozí hodnotu';e.addEventListener('dblclick',q=>{if(e.type==='number'&&q.offsetX>e.clientWidth-24)return;f()})}}      // šipky u čísla jen krokují
/* přetažení postavy po podlaze: chodidla sledují myš */
const paprsek=e=>{const r=platno.getBoundingClientRect(),q=new THREE.Raycaster();q.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),K);return q};
let tahZ=null;const telesa=g=>g.children.filter(o=>o.visible&&!o.userData.stin),telStolek=()=>[TG,VG,HG].filter(g=>g.visible).flatMap(telesa),telSud=()=>[...(KG.visible?telesa(KG):[]),...(NG.visible?telesa(NG):[])];
platno.addEventListener('pointerdown',e=>{if(e.button||tah)return;const q=paprsek(e),h=q.intersectObjects([...ZG.filter(g=>g.visible).flatMap(telesa),...(SG.visible?telesa(SG):[]),...(LG.visible?telesa(LG):[]),...telSud(),...telStolek(),...(PG.visible?telesa(PG):[])])[0];if(!h||!ZG.includes(h.object.parent))return;
 const z=h.object.parent.userData.z,b=q.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-h.point.y),new THREE.Vector3());zvyb=zidle.indexOf(z);tahZ={z,v:h.point.y,d:z.y+b.z*100};O.enabled=false;platno.setPointerCapture(e.pointerId);platno.style.cursor='grabbing';e.stopImmediatePropagation();vse()},true);
platno.addEventListener('pointermove',e=>{if(!tahZ)return;const b=paprsek(e).ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-tahZ.v),new THREE.Vector3());if(!b||b.distanceTo(K.position)>12)return;posunZ(tahZ.z,tahZ.d-b.z*100);vse()});
for(const t of['pointerup','pointercancel'])platno.addEventListener(t,()=>{if(tahZ){tahZ=null;O.enabled=true;platno.style.cursor=''}});
let tah=null;platno.addEventListener('pointerdown',e=>{if(!clovek.videt||e.button)return;const q=paprsek(e),h=q.intersectObjects([...PG.children.filter(o=>!o.userData.stin),...ZG.filter(g=>g.visible).flatMap(telesa),...telSud(),...telStolek(),...uz.filter(g=>g.visible).flatMap(g=>g.children.filter(o=>o.visible))])[0];if(!h||h.object.parent!==PG)return;
 const r=platno.getBoundingClientRect(),n=sv(clovek.x/100,clovek.y/100,.04).project(K);tah={dx:r.left+(n.x+1)/2*r.width-e.clientX,dy:r.top+(1-n.y)/2*r.height-e.clientY};O.enabled=false;platno.setPointerCapture(e.pointerId);platno.style.cursor='grabbing';e.stopImmediatePropagation()},true);
const podlaha=new THREE.Plane(new THREE.Vector3(0,1,0),-.04);
platno.addEventListener('pointermove',e=>{if(!tah)return;const b=paprsek({clientX:e.clientX+tah.dx,clientY:e.clientY+tah.dy}).ray.intersectPlane(podlaha,new THREE.Vector3());if(!b)return;clovek.x=b.x*100;clovek.y=-b.z*100;vse()});
for(const t of['pointerup','pointercancel'])platno.addEventListener(t,()=>{if(tah){tah=null;O.enabled=true;platno.style.cursor=''}});
/* výčep se tažením myší natáčí na místě, nejvýš o VUMAX na každou stranu; kurzor nad ním je otočná šipka. Bližší strana jde za myší */
let tahV=null;const OTOC=`url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="0 0 34 34" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#fff" stroke-width="6"><path d="M6.5 10C6.5 26 27.5 26 27.5 10"/><path d="M2 14.5 6.5 9 11 14.5M23 14.5 27.5 9 32 14.5"/></g><g stroke="#1b1410" stroke-width="2.6"><path d="M6.5 10C6.5 26 27.5 26 27.5 10"/><path d="M2 14.5 6.5 9 11 14.5M23 14.5 27.5 9 32 14.5"/></g></svg>')}") 17 18, ew-resize`;
const naVycepu=e=>{if(!VG.visible)return false;const q=paprsek(e);if(!q.intersectObjects(telesa(VG),false).length)return false;const h=q.intersectObjects([...telesa(VG),...ZG.filter(g=>g.visible).flatMap(telesa),...[TG,SG,LG,PG].filter(g=>g.visible).flatMap(telesa),...uz.filter(g=>g.visible).flatMap(telesa)],false)[0];return VG.children.includes(h.object)};
platno.addEventListener('pointerdown',e=>{if(e.button||tah||tahZ||!naVycepu(e))return;tahV={x:e.clientX,u:vycep.uhel};O.enabled=false;platno.setPointerCapture(e.pointerId);platno.style.cursor=OTOC;e.stopImmediatePropagation()},true);
platno.addEventListener('pointermove',e=>{if(!tahV)return;const u=meze(tahV.u+(e.clientX-tahV.x)*.5,-VUMAX,VUMAX);if(u!==vycep.uhel){vycep.uhel=u;vse()}});
for(const t of['pointerup','pointercancel'])platno.addEventListener(t,()=>{if(tahV){tahV=null;O.enabled=true;platno.style.cursor=''}});
let hled=0;platno.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch'||hled)return;hled=1;requestAnimationFrame(()=>{hled=0;if(!tahV&&!tahZ&&!tah&&!tahS)platno.style.cursor=naVycepu(e)?OTOC:''})});
/* sud se chytí stejně jako postava, klouže po podlaze a nábytek obejde */
let tahS=null;platno.addEventListener('pointerdown',e=>{if(!KG.visible||e.button||tah||tahZ||tahV)return;const h=paprsek(e).intersectObjects([...telSud(),...telStolek(),...ZG.filter(g=>g.visible).flatMap(telesa),...(SG.visible?telesa(SG):[]),...(LG.visible?telesa(LG):[]),...(PG.visible?telesa(PG):[])])[0];if(!h||h.object.parent!==KG&&h.object.parent!==NG)return;
 const r=platno.getBoundingClientRect(),n=sv((sud.x+KS/2)/100,(sud.y+KS/2)/100,.04).project(K);tahS={dx:r.left+(n.x+1)/2*r.width-e.clientX,dy:r.top+(1-n.y)/2*r.height-e.clientY};O.enabled=false;platno.setPointerCapture(e.pointerId);platno.style.cursor='grabbing';e.stopImmediatePropagation()},true);
platno.addEventListener('pointermove',e=>{if(!tahS)return;const b=paprsek({clientX:e.clientX+tahS.dx,clientY:e.clientY+tahS.dy}).ray.intersectPlane(podlaha,new THREE.Vector3());if(!b||b.distanceTo(K.position)>12)return;sud.chx=b.x*100-KS/2;sud.chy=-b.z*100-KS/2;vse()});
for(const t of['pointerup','pointercancel'])platno.addEventListener(t,()=>{if(tahS){tahS=null;sud.chx=sud.x;sud.chy=sud.y;O.enabled=true;platno.style.cursor='';vse()}});
new ResizeObserver(()=>{const w=platno.clientWidth,h=platno.clientHeight;if(w&&h){R.setSize(w,h,false);pomer();R.render(S,K)}}).observe(platno);
/* ---- celá obrazovka: panel zmizí, zpátky klávesou Escape nebo stejnou ikonou. Kde to prohlížeč nedovolí, roztáhne se pohled aspoň přes celé okno */
{const obal=$('.s'),bt=$('#cela'),stav=z=>{obal.classList.toggle('plna',z);document.body.style.overflow=z?'hidden':'';const t=z?'Zpět z celé obrazovky':'Celá obrazovka';bt.title=t;bt.setAttribute('aria-label',t);$('#sipky').setAttribute('d',z?'M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7':'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7')};
 const zpet=()=>{if(document.fullscreenElement)document.exitFullscreen();stav(false)};
 bt.addEventListener('click',()=>{if(obal.classList.contains('plna'))return zpet();stav(true);try{obal.requestFullscreen?.()?.catch(()=>{})}catch(e){}});
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)stav(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&obal.classList.contains('plna'))zpet()})}
/* ---- panel: skupiny jdou sbalit a rozbalit, klik na předmět v místnosti skočí na jeho skupinu */
const holy=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),SLOVA={svetla:'světlo lampa lampy svítidlo baňka žárovka oslo eglo',postava:'člověk chlap osoba výška velikost',lavice:'nábytek dřevo barva sezení',stul:'stolu nábytek dřevo barva deska',zidle:'židlí nábytek dřevo barva sezení',stolek:'stolku výčep nábytek dřevo barva deska',vycep:'výčepu lindr pygmy pivo kohout pípa chlazení',sud:'sudu keg bečka pivo padesátka nerez',narazec:'naražeče naražení hadice pivo plyn páka',strop:'desky trámy palubky staré dřevo prkna'},karty={};
for(const k of document.querySelectorAll('#panel .k')){const h=k.querySelector('h1,h2'),n=h.textContent,id=holy(n).split(' ')[0],t=document.createElement('div'),bt=document.createElement('button');t.className='telo';t.id='telo-'+id;while(h.nextSibling)t.append(h.nextSibling);k.append(t);bt.type='button';bt.className='hl';bt.textContent=n;bt.setAttribute('aria-controls',t.id);k.dataset.id=id;const zp=document.createElement('label'),ch=document.createElement('input');zp.className='zap';zp.title='Zobrazit nebo skrýt celou skupinu';ch.type='checkbox';ch.checked=true;ch.setAttribute('aria-label',`${n}: zobrazit celou skupinu`);zp.append(ch);ch.addEventListener('change',()=>{ch.checked?zapni(id):vypni(id);vse()});const hr=document.createElement('div');hr.className='hr';h.replaceWith(hr);const rs=document.createElement('button');rs.type='button';rs.className='res';rs.title='Vrátit celou skupinu na výchozí hodnoty';rs.setAttribute('aria-label',`${n}: vrátit celou skupinu na výchozí hodnoty`);rs.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/></svg>';rs.addEventListener('click',()=>{resetuj(id);vse()});hr.append(zp,rs,h);h.style.cssText='flex:1;display:flex;min-width:0';h.replaceChildren(bt);
 const c=karty[id]={k,slova:holy(n+' '+SLOVA[id]).split(/\s+/),otevri:o=>{t.hidden=!o;bt.setAttribute('aria-expanded',o)}};c.otevri(false);bt.addEventListener('click',()=>c.otevri(t.hidden))}
/* hledání: stačí začátek slova, na háčky, čárky a velikost písmen se nehledí; jediná nalezená skupina se rovnou rozbalí */
const pole=$('#hledej');
function filtr(){const h=holy(pole.value).split(/\s+/).filter(Boolean),n=Object.values(karty).filter(c=>{const ok=h.every(t=>c.slova.some(x=>x.startsWith(t)));c.k.hidden=!ok;return ok});$('#nic').hidden=n.length>0;if(h.length&&n.length===1)n[0].otevri(true)}
pole.addEventListener('input',filtr);pole.addEventListener('keydown',e=>{if(e.key==='Escape'&&pole.value){pole.value='';filtr();e.preventDefault()}});
function skoc(id){const c=karty[id];if(c.k.hidden){pole.value='';filtr()}c.otevri(true);for(const x of Object.values(karty))x.k.classList.toggle('sviti',x===c);clearTimeout(skoc.t);skoc.t=setTimeout(()=>c.k.classList.remove('sviti'),1600);if(!$('.s').classList.contains('plna'))c.k.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
let klik=null;addEventListener('pointerdown',e=>{klik=e.target===platno&&!e.button&&e.isPrimary?[e.clientX,e.clientY]:null},true);
addEventListener('pointerup',e=>{if(!klik||Math.hypot(e.clientX-klik[0],e.clientY-klik[1])>5)return;klik=null;
 const co=[[LG,'lavice'],[SG,'stul'],[PG,'postava'],[KG,'sud'],[NG,'narazec'],[HG,'narazec'],[TG,'stolek'],[VG,'vycep'],...ZG.map(g=>[g,'zidle']),...uz.map(g=>[g,'svetla'])].filter(([g])=>g.visible),m=new Map();for(const[g,n]of co)for(const o of g.children)if(o.visible&&!o.userData.stin)m.set(o,[g,n]);for(const o of[oS,...TR])if(o.visible)m.set(o,[null,'strop']);
 const h=paprsek(e).intersectObjects([...m.keys(),...zdi],false)[0],v=h&&m.get(h.object);if(!v)return;const[g,n]=v;if(n==='svetla')vyb=lampy.indexOf(g.userData.l);if(n==='zidle')zvyb=zidle.indexOf(g.userData.z);if(TR.includes(h.object))tvyb=TR.indexOf(h.object);panel();skoc(n)});
$('#reset').addEventListener('click',()=>celek());
celek();vse();window.__t={bodV,rohyV,tramyB,stav:()=>JSON.stringify(RES),obrys,postava:PG,opora:()=>opora,vyber:()=>[vyb+1,zvyb+1],tramy,clovek,lavice,stul,zidle,sud,naraz,stolek,vycep,HG,TG,VG,NG,THREE,kLavici,K,oci:(x,y,z)=>{O.target.copy(sv(x,y,z));O.update();kresli()},mer:()=>{S.updateMatrixWorld(true);const m=o=>{const b=new THREE.Box3();o.traverse(q=>{if(q.isMesh&&q.visible&&!q.material.map?.isCanvasTexture)b.expandByObject(q,true)});const v=b.getSize(new THREE.Vector3());return[v.x,v.z,v.y,b.min.y,b.max.y].map(a=>+(a*100).toFixed(1))};return{lampy:uz.map(m),postava:m(PG)}},bod:(x,y,z)=>{const v=sv(x,y,z).project(K),r=platno.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]},lampy,vse,celek,zblizka,set:i=>{vyb=i}};
