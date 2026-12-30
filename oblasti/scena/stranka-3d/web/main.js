import * as THREE from 'three';
import {Teleso,rozloz,dilZBodu,narazi,dorovnej,zasah,odstup} from './kolize.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {toCreasedNormals,mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import D from './data.js';
import POS from './chlap.js';
import LAV from './lavice.js';
import STU from './stul.js';
import ZID from './zidle.js';
import STO from './stolek.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {vycep as vyrobVycep,SPOJKY} from './vycep.js';
import {hadice,SPOJ,HAD} from './spojka.js';
import {sud as vyrobSud,studio} from './sud.js';
import {narazec as vyrobNarazec} from './narazec.js';
import {mrizka as vyrobMrizku} from './mrizka.js';
import {kamna as vyrobKamna} from './kamna.js';
import {STROP} from './strop.js';
import {pilir as vyrobPilir,P as PIL,ANTRACIT} from './pilir.js';
import PD from './pilir-data.js';
const $=q=>document.querySelector(q),meze=(v,a,b)=>Math.min(b,Math.max(a,Math.round(v)));
/* ---- nastavení světel: každá lampa a každý její prvek zvlášť. top = horní okraj lampy nad dlažbou (cm), od = od zadní zdi (cm) */
const TOPMAX=215,TOPMIN=165;
const lampy=[
 {id:1,nazev:'levá zeď, nejbližší',zed:'leva',od:109,top:215,videt:true,banka:false,zarovka:'eglo'},
 {id:2,nazev:'levá zeď, prostřední',zed:'leva',od:226,top:215,videt:true,banka:false,zarovka:'eglo'},
 {id:3,nazev:'levá zeď, nejvzdálenější',zed:'leva',od:343,top:215,videt:true,banka:false,zarovka:'eglo'},
 {id:4,nazev:'pravá zeď, nejbližší',zed:'prava',od:109,top:215,videt:true,banka:false,zarovka:'eglo'},
 {id:5,nazev:'pravá zeď, prostřední',zed:'prava',od:226,top:215,videt:true,banka:false,zarovka:'eglo'},
 {id:6,nazev:'pravá zeď, nejvzdálenější',zed:'prava',od:343,top:215,videt:true,banka:false,zarovka:'eglo'}];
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
const K=new THREE.PerspectiveCamera(49.3,1.5,.05,40);const O=new OrbitControls(K,platno);O.enableDamping=false;O.minDistance=.02;O.maxDistance=7;O.addEventListener('change',()=>{hlidej();kresli()});
/* oheň běží, jen když hoří, stránka je vidět a kamna jsou v záběru; jinak se překresluje jen po změně */
const klid=matchMedia('(prefers-reduced-motion: reduce)').matches;let ohen=null;
let ceka=0;function kresli(){if(!ceka){ceka=1;requestAnimationFrame(()=>{ceka=0;const h=ohen&&ohen();R.render(S,K);if(h&&!klid&&!document.hidden)kresli()})}}document.addEventListener('visibilitychange',()=>kresli());
const nac=new THREE.LoadingManager(kresli);const TL=new THREE.TextureLoader(nac);
const tex=n=>{const t=TL.load(D.tex[n],kresli);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();return t};
const LV=4.03,PR=4.02,CE=2.84,ZA=2.80,H=2.4,A=[0,0],B=[0,LV],C=[CE,LV];
const DD=(()=>{const d=Math.hypot(CE,LV),a=(ZA*ZA-PR*PR+d*d)/(2*d),h=Math.sqrt(ZA*ZA-a*a),e=[CE/d,LV/d];return[e[0]*a+e[1]*h,e[1]*a-e[0]*h]})();
/* deska: p = strana do místnosti, q = protější strana, takže má tloušťku a uzavřený povrch */
function plocha(p,uv,m,q){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...p,...q].flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([...uv,...uv].flat(),2));g.setIndex([0,1,2,0,2,3,4,6,5,4,7,6,...[0,1,2,3].flatMap(i=>{const j=(i+1)%4;return[i,i+4,j+4,i,j+4,j]})]);const o=new THREE.Mesh(g,m);M.add(o);return o}
const zak=(n)=>new THREE.MeshBasicMaterial({map:tex(n),side:THREE.DoubleSide});const U=[[0,0],[1,0],[1,1],[0,1]];
const v3=(q,z)=>[q[0],q[1],z];
const bin=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
/* trámy: body povrchu v cm (x od levé zdi, z nad holou podlahou), řady po délce. Konce jsou uložené v kapsách ve zdech, ULOZ = jak hluboko (odhad, z místnosti není vidět) */
const TLZDI=.2,ULOZ=.15,TRB=[0,.41,1.42,2.43].map((lx,i)=>{const b=D['b'+(i+1)],X=bin(b.X,Int16Array),Zz=bin(b.Z,Int16Array),y=bin(b.y,Int16Array);return{b,ns:b.ns,ny:b.ny,x:q=>X[q]/50000+lx+.08,z:q=>Zz[q]/50000+2.22,y:j=>y[j]/5000}});
/* kapsa ve zdi: obrys konce trámu rovnými čarami po 15 stupních, o milimetr větší než trám, nahoře otevřená */
const kapsa=(t,konec)=>{const p=[];for(let j=0;j<t.ny;j++)if(konec?t.y(j)>LV-.025:t.y(j)<.02)for(let k=0;k<t.ns;k++)p.push([t.x(j*t.ns+k),t.z(j*t.ns+k)]);
 const c=[];for(let a=180;a<=360;a+=15){const u=Math.cos(a*Math.PI/180),w=Math.sin(a*Math.PI/180);c.push([u,w,Math.max(...p.map(q=>q[0]*u+q[1]*w))+.001])}
 const o=[[-c[0][2],H]];for(let i=0;i+1<c.length;i++){const[a,b,e]=c[i],[f,g,h]=c[i+1],d=a*g-b*f;o.push([(e*g-b*h)/d,(a*h-e*f)/d])}o.push([c[c.length-1][2],H]);return o};
/* zadní a čelní zeď: rovná stěna do místnosti, kapsy pro trámy a tloušťka směrem ven. lic(x) = kde je stěna, ven = -1 dozadu, 1 dopředu; o = vnější rohy, u(x) = místo v obrázku cihel */
const zadni=x=>DD[1]*x/DD[0],prava=y=>DD[0]+(C[0]-DD[0])*(y-DD[1])/(C[1]-DD[1]);
function zedSKapsami(xa,xb,lic,ven,o,u,m){const P=[],V=[],K=TRB.map(t=>kapsa(t,ven>0)),yk=ven>0?LV+ULOZ+.0005:-ULOZ-.0005,tr=(a,b,c)=>{for(const e of ven>0?[a,b,c]:[a,c,b]){P.push(...e);V.push(u(e[0]),e[2]/H)}},ct=(a,b,c,d)=>{tr(a,b,c);tr(a,c,d)};
 const v2=(o,i,j)=>o.map(e=>new THREE.Vector2(e[i],e[j])),mnoho=(o,i,j,zn)=>{const w=v2(o,i,j);for(const[a,b,c]of THREE.ShapeUtils.triangulateShape(w,[])){const s=(w[b].x-w[a].x)*(w[c].y-w[a].y)-(w[b].y-w[a].y)*(w[c].x-w[a].x);s*zn>0?tr(o[a],o[b],o[c]):tr(o[a],o[c],o[b])}};
 const L=(x,z)=>[x,lic(x),z],G=(x,z)=>[x,yk,z],[oa,ob]=o,rez=K.map(k=>k.map(([x,z])=>[L(x,z),G(x,z)]));
 mnoho([L(xa,0),L(xa,H),...rez.flatMap(k=>k.map(e=>e[0])),L(xb,H),L(xb,0)],0,2,1);                                                        // stěna do místnosti
 for(const k of rez){for(let i=0;i+1<k.length;i++)ct(k[i][0],k[i+1][0],k[i+1][1],k[i][1]);mnoho(k.map(e=>e[1]),0,2,1)}                      // kapsy
 mnoho([L(xa,H),...rez.flatMap(k=>[k[0][0],k[0][1],k[k.length-1][1],k[k.length-1][0]]),L(xb,H),[...ob,H],[...oa,H]],0,1,ven);                // vršek
 ct(L(xa,0),[...oa,0],[...ob,0],L(xb,0));ct([...oa,0],[...oa,H],[...ob,H],[...ob,0]);ct(L(xa,0),L(xa,H),[...oa,H],[...oa,0]);ct(L(xb,0),[...ob,0],[...ob,H],L(xb,H));
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(V,2));const q=new THREE.Mesh(g,m);M.add(q);return q}
/* levá zeď: trám T1 leží přímo u ní a je nerovný, zeď má proto podél něj mělkou drážku, aby se jí jen dotýkal */
function levaZed(m){const t=TRB[0],W=.0022,Y=[];for(let y=0;y<LV-.03;y+=.05)Y.push(y);Y.push(LV);let zb=H;const mi=Y.map(()=>0);
 for(let j=0;j<t.ny;j++)for(let k=0;k<t.ns;k++){const x=t.x(j*t.ns+k),z=t.z(j*t.ns+k);if(x<W+.0005)zb=Math.min(zb,z-W);Y.forEach((y,i)=>{if(Math.abs(y-t.y(j))<.055)mi[i]=Math.min(mi[i],x-W)})}
 const P=[],V=[],ix=[];Y.forEach((y,i)=>{const g=Math.min(mi[i],-.0002);for(const[x,z]of[[0,0],[0,zb],[g,zb],[g,H],[-TLZDI,H],[-TLZDI,0]]){const w=i?y:zadni(x);P.push(x,w,z);V.push(w/LV,z/H)}});
 for(let i=0;i+1<Y.length;i++)for(let k=0;k<6;k++){const a=6*i+k,b=6*i+(k+1)%6;ix.push(a,a+6,b+6,a,b+6,b)}
 const e=6*Y.length-6;ix.push(0,1,5, 1,4,5, 1,2,4, 2,3,4, e,e+5,e+1, e+1,e+5,e+4, e+1,e+4,e+2, e+2,e+4,e+3);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(V,2));g.setIndex(ix);const o=new THREE.Mesh(g,m);M.add(o);return o}
/* boční zdi stojí mezi čelní a zadní; pravý vnější bok je rovnoběžný s pravou zdí */
const PV=(()=>{const x=C[0]-DD[0],y=C[1]-DD[1],l=Math.hypot(x,y),q=w=>prava(w)+TLZDI*l/y;let b=0;for(let i=0;i<20;i++)b=zadni(q(b));return[[q(b),b],[q(LV),LV]]})();
const zdi=[levaZed(zak('leva')),zedSKapsami(-TLZDI,PV[1][0],()=>LV,1,[[-TLZDI,LV+TLZDI],[PV[1][0],LV+TLZDI]],x=>x/CE,zak('celni')),
 plocha([v3(C,0),v3(DD,0),v3(DD,H),v3(C,H)],U,zak('prava'),[v3(PV[1],0),v3(PV[0],0),v3(PV[0],H),v3(PV[1],H)]),
 /* zadní zeď ze stejných cihel, zatím bez dveří a okna; obrázek je pohled z místnosti, vlevo je tedy pravá zeď */
 zedSKapsami(-TLZDI,PV[0][0],zadni,-1,[[-TLZDI,zadni(-TLZDI)-TLZDI],[PV[0][0],PV[0][1]-TLZDI]],x=>1-x/DD[0],(()=>{const t=TL.load(PD.zadni,kresli);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();return new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide})})())];
const uvp=[A,DD,C,B].map(k=>[k[0]/2.84,k[1]/4.03]);
const dlazba=plocha([A,DD,C,B].map(k=>v3(k,.04)),uvp,zak('podlaha'),[A,DD,C,B].map(k=>v3(k,.005)));      // dlažba je tlustá 3,5 cm
const mS={drevo:zak('drevo'),palubky:zak('palubky')};
/* strop: čtyři pole mezi trámy, prkna jsou doražená k jejich bokům. Spodek je ve 230 cm, palubky a staré dřevo mají každé svou tloušťku */
const poleStropu=(()=>{const bok=prava;return d=>{const p=[],u=[],ix=[],m=a=>a.map(x=>x/10000),Y=d.y.map(y=>y/100),Y4=d.y4.map(y=>y/100);
 for(const[l,r,y]of[[m(d.T1P),m(d.T2L),Y],[m(d.T2P),m(d.T3L),Y],[m(d.T3P),m(d.T4L),Y],[m(d.T4P),Y4.map(bok),Y4]]){const o=p.length/3,n=y.length;
  y.forEach((v,i)=>{for(const h of[l,r]){let x=h[i],w=v;if(!i&&y===Y){w=zadni(x);x+=(h[1]-x)*w/y[1]}for(const z of[2.3,2.3+d.t/100]){p.push(x,w,z);u.push(x/2.84,w/4.03)}}});      // 0 vlevo dole, 1 vlevo nahoře, 2 vpravo dole, 3 vpravo nahoře
  const q=(a,b,c,e)=>ix.push(o+a,o+b,o+c,o+a,o+c,o+e);for(let i=0;i<n-1;i++){const a=4*i,b=a+4;q(a,b,b+2,a+2);q(a+1,a+3,b+3,b+1);q(a,a+1,b+1,b);q(a+2,b+2,b+3,a+3)}const e=4*n-4;q(0,2,3,1);q(e,e+1,e+3,e+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);return g}})();
const gS={drevo:poleStropu(STROP.drevo),palubky:poleStropu(STROP.palubky)},oS=new THREE.Mesh(gS.palubky,mS.palubky);M.add(oS);
/* strop: bez barvy jsou desky přesně podle textury. S barvou se z textury vezme kresba dřeva a obarví se stejným vzorcem jako nábytek (palubky i staré dřevo) */
const SUROVA='#ebd1a7',deskyB={palubky:{barva:SUROVA},drevo:{barva:SUROVA}};      // každý druh desek má svou barvu
for(const k in mS){const m=mS[k];m.userData.u={sb:{value:new THREE.Color(SUROVA)},su:{value:new THREE.Color(SUROVA)},sm:{value:0},ss:{value:1}};m.customProgramCacheKey=()=>'strop-'+k;m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.userData.u);s.fragmentShader='uniform vec3 sb,su;uniform float sm,ss;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(sm>0.){vec3 k='+(k==='palubky'?'diffuseColor.rgb/su':'vec3(ss*pow(dot(diffuseColor.rgb,vec3(.33))*sm,.6))')+';float g=min(dot(k,vec3(.33)),1.);diffuseColor.rgb=min(k*pow(sb,vec3(1.+'+(k==='palubky'?'.55':'.25')+'*(1.-g))),vec3(1.));}')}}
/* trámy: 'lak' je dnešní schválený vzhled beze změny. Pro jinou barvu se z textury vezme jen kresba, praskliny a suky (barva v ní leží mezi tmavou a světlou, viz tramy.py) a obarví se stejně jako nábytek; tvar se nemění */
const tramyB={barva:'lak'},trb={value:new THREE.Color()},TRM=[];
const TR=[];
TRB.forEach((t,i)=>{const{b,ns,ny}=t,s=bin(b.s,Int16Array),sh=bin(b.sh,Uint8Array),p=[],u=[],c=[],ix=[],ym=t.y(ny-1);
 /* řady po délce, na obou koncích jedna navíc: konec uložený ve zdi */
 const rada=(j,y)=>{for(let k=0;k<ns;k++){const q=j*ns+k,h=sh[q]/200;p.push(t.x(q),y,t.z(q));u.push(s[k]/30000,y/ym);c.push(h,h,h)}};rada(0,-ULOZ);for(let j=0;j<ny;j++)rada(j,t.y(j));rada(ny-1,ym+ULOZ);const N=ny+2;
 for(let j=1;j<N;j++){for(let k=1;k<ns;k++){const q=j*ns+k;ix.push(q,q-ns-1,q-1,q,q-ns,q-ns-1)}const a=j*ns,e=a+ns-1;ix.push(a,e-ns,e,a,a-ns,e-ns)}          // boky a spodek, potom rovný vršek
 for(const j of[0,N-1]){const w=[];for(let k=0;k<ns;k++)w.push(new THREE.Vector2(p[(j*ns+k)*3],p[(j*ns+k)*3+2]));for(const[a,b,e]of THREE.ShapeUtils.triangulateShape(w,[])){const z=(w[b].x-w[a].x)*(w[e].y-w[a].y)-(w[b].y-w[a].y)*(w[e].x-w[a].x);z*(j?-1:1)>0?ix.push(j*ns+a,j*ns+b,j*ns+e):ix.push(j*ns+a,j*ns+e,j*ns+b)}}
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
const clovek={videt:false,x:238,y:200,v:184,uhel:0},VMIN=150,VMAX=210,POST=()=>clovek.v+4;   // v = výška naboso (cm), boty a vlasy přidají 4 cm; model je vytvořený pro 184 cm a zvětšuje se celý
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
/* ---- židle: se stolem jedou jen napříč (x). y = bližší bok od zadní zdi, každá zvlášť; ven = vysunutí od úplně zasunuté polohy (cm) */
const zidle=[126,175,225,274].map((y,i)=>({id:i+1,videt:true,y,ven:10})),ZS=46,ZX=48,ZH=46,ZVEN=60,ZYMAX=402-46,zidleB={barva:'#ebd1a7',lak:0};let zvyb=0;
/* ---- stolek pod výčep: samostatná vrstva, surové dřevo. x = levý okraj desky od levé zdi, y = přední okraj od zadní zdi (cm);  Za deskou zůstává 8 cm na hadice, nejméně 2 cm, aby se tam vešly */
const stolek={videt:true,x:200,y:334,barva:'#ebd1a7'},TS=80,TH=60,TV=96,TYMAX=400-TH,TG=new THREE.Group(),tb={value:new THREE.Color()},tdl={value:0};M.add(TG);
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
const vidZ=()=>zidle.filter(q=>q.videt);
function umistiZidle(){zidle.forEach((q,i)=>{const g=ZG[i];g.visible=q.videt;g.position.set((stul.x+ZX+q.ven)/100,q.y/100,.04)});zb.value.set(zidleB.barva);zl.value=zidleB.lak}
/* ---- sud 50 l: samostatná vrstva. x, y = bližší kraje od levé a zadní zdi (cm) */
const sud={videt:true,x:220,y:344},KS=41,KYMAX=402-KS,OKOLI=studio(R),KG=vyrobSud(OKOLI,2048);M.add(KG);
/* ---- naražeč: samostatná vrstva, sedí na hrdle sudu a jezdí s ním. Vršek hrdla je 51,9 cm nad dlažbou; hadice jdou zapnout zvlášť.
   Když osa sudu přejede spojnici středů předních noh stolku (NOHY = cm od předního okraje desky), naražeč se odpojí a visí na hadicích pod stolkem; na stejné čáře se zase nasadí. VIS = kde visí (od levého a předního okraje desky, spodek nad dlažbou); výška vychází z délky hadic, takže se při odpojení nenatáhnou ani nezkrátí */
const naraz={videt:true,hadice:true},NG=vyrobNarazec(OKOLI),HRDLO=51.9,NOHY=8,VIS=[TS/2,42,18],trubky={};M.add(NG);NG.traverse(o=>{if(o.userData.kus){o.userData.trubka=1;trubky[o.userData.kus]=o.material}});
{NG.updateMatrixWorld(true);const m=[],hd=new Set();NG.traverse(o=>{if(o.isMesh)m.push(o)});NG.userData.hadice.traverse(o=>{if(o.isMesh)hd.add(o)});for(const o of m){NG.attach(o);o.matrixAutoUpdate=true;o.userData.hadice=hd.has(o)}for(const g of[...NG.children])if(!g.isMesh||g.userData.trubka)NG.remove(g)}      // krátké konce hadic z modelu se tu nepoužívají, hadice buď vedou celé, nebo nejsou vidět
{const m=new Set();for(const G of[KG,NG])G.traverse(o=>{if(o.isMesh&&o.material.envMap)m.add(o.material)});for(const q of m){q.color.multiply(new THREE.Color(1,.975,.935));q.envMapIntensity*=.72}      // světlo v místnosti je slabší a teplejší než v ateliéru
 const o=new THREE.Mesh(new THREE.PlaneGeometry(760,760),new THREE.MeshBasicMaterial({map:stin,transparent:true,opacity:.8,depthWrite:false}));o.position.z=3;o.userData.stin=1;o.renderOrder=1;KG.add(o)}
/* ---- větrací mřížka: samostatná vrstva, jezdí jen po čelní stěně. x = levý okraj od levé zdi, z = spodní okraj nad dlažbou (cm); nejníž je spodním okrajem v polovině výšky stěny (226 / 2). Výchozí místo určil uživatel */
const mrizka={videt:true,zed:'celni',x:240,z:170},GS=30.5,GZMIN=113,GZMAX=195,GXMAX=Math.floor(CE*100-GS),GG=new THREE.Group();GG.scale.setScalar(.001);M.add(GG);
const dilyMrizky=(()=>{const src=vyrobMrizku(new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.03).texture),kus=new Map(),K=new THREE.Group();K.scale.copy(GG.scale);
 for(const o of[...src.children]){o.updateMatrix();const g=o.geometry.clone().applyMatrix4(o.matrix).rotateX(Math.PI/2).translate(GS*5,0,GS*5);if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);if(['hrana','prolis','lamela','zebro'].includes(o.name))K.add(new THREE.Mesh(g));if(!kus.has(o.material))kus.set(o.material,[]);kus.get(o.material).push(g)}
 for(const[m,g]of kus){if(m.envMap){m.color.setRGB(.26,.256,.25);m.envMapIntensity=.7}GG.add(new THREE.Mesh(mergeGeometries(g),m))}
 /* měkký stín na zdi kolem mřížky */
 const n=128,c=document.createElement('canvas');c.width=c.height=n;const q=c.getContext('2d'),d=q.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const f=k=>Math.max(0,Math.abs(k+.5-n/2)-n*.4)/(n*.1),a=Math.max(0,1-Math.hypot(f(i),f(j)));d.data[(j*n+i)*4+3]=255*a*a}q.putImageData(d,0,0);
 const o=new THREE.Mesh(new THREE.PlaneGeometry(355,355),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:.6,depthWrite:false}));o.rotation.x=Math.PI/2;o.position.set(GS*5,.2,GS*5-5);o.userData.stin=1;o.renderOrder=1;GG.add(o);
 return rozloz(K)})();
function umistiMrizku(){GG.visible=mrizka.videt;GG.position.set(mrizka.x/100,LV-.0005,mrizka.z/100+.04)}
/* ---- pilíř s trubkou a kamna: samostatné vrstvy, stojí napevno v pravém zadním rohu jako ve schválených náhledech (3d-modely/pilir a 3d-modely/kamna). Modely mají osu x opačně a y nahoru, proto stojí rovnou ve scéně, otočené o 180 stupňů */
const pilir={videt:true,trubka:ANTRACIT},kamna={videt:true,ohen:true,polinka:true},dvirka={uhel:0},popelnik={ven:0},BT={'Antracit':ANTRACIT,'Černá':'#1d1d1e','Holý plech':'plech'};
const OKAMEN=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const q=c.getContext('2d'),g=q.createLinearGradient(0,0,0,512);[[0,'#c9c9c8'],[.3,'#b2b2b1'],[.47,'#a2a2a1'],[.56,'#8a8a89'],[.75,'#646362'],[1,'#4a4948']].forEach(([p,b])=>g.addColorStop(p,b));q.fillStyle=g;q.fillRect(0,0,1024,512);q.filter='blur(22px)';q.fillStyle='rgba(255,255,255,.7)';q.fillRect(90,60,130,210);q.fillRect(610,50,120,220);q.fillStyle='rgba(20,18,16,.45)';q.fillRect(330,120,90,230);q.fillRect(840,150,100,200);const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;return new THREE.PMREMGenerator(R).fromEquirectangular(t).texture})();
const PIG=vyrobPilir({...PD,b4:D.b4,t4:D.tex.t4},OKAMEN,kresli,{zadni,prava:y=>100*prava(y/100)}),KMG=vyrobKamna(OKAMEN),KMU=KMG.userData;for(const g of[PIG,KMG]){g.rotation.y=Math.PI;g.position.y=.04;S.add(g)}KMG.position.set(PIL.kamna.x/100,.04,-PIL.kamna.odZdi/100);
{/* trám T4 je v místnosti celý, kus z náhledu pilíře tu není. Cihly mají stíny už v textuře jako zdi, proto se dál neosvětlují; bok je v místnosti o kousek tmavší */
 for(const o of[...PIG.children])if(o.name.startsWith('tram'))PIG.remove(o);
 for(const o of PIG.children)if(o.material.isMeshLambertMaterial){const m=o.material,n=new THREE.MeshBasicMaterial({map:m.map,side:THREE.DoubleSide,color:o.name==='pilir-bok'?0xd6d3d0:o.name==='jadro'?0x6f6252:o.name==='jadro-pruduch'?0x171310:0xffffff});n.name=m.name;o.material=n}
 /* světlo v místnosti je slabší a teplejší než v náhledu */
 const m=new Set();for(const g of[PIG,KMG])g.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)m.add(o.material)});for(const q of m){q.envMapIntensity*=.9;
  /* světla scény svítí i zezadu skrz zeď, na kamnech a trubce by dělala bílé hrany */
  const z=q.onBeforeCompile,k=q.customProgramCacheKey();q.onBeforeCompile=(s,r)=>{z.call(q,s,r);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=.1;')};q.customProgramCacheKey=()=>k+'mistnost'}
 /* měkké stíny na dlažbě a na zdech */
 const st=(G,w,h,p,r,a,k)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w*k,h*k),new THREE.MeshBasicMaterial({map:stin,transparent:true,opacity:a,depthWrite:false}));o.position.set(...p).multiplyScalar(k);o.rotation.set(...r);o.userData.stin=1;o.renderOrder=1;G.add(o)};
 st(KMG,.78,.72,[0,.0035,.195],[-Math.PI/2,0,0],.9,1000);st(KMG,.8,1.2,[0,.45,-.127],[0,0,0],.5,1000);
 st(PIG,.62,.95,[-2.6,.003,.27],[-Math.PI/2,0,0],.75,100);st(PIG,.5,3.4,[-2.43,1.2,.004],[0,0,0],.55,100);st(PIG,.4,3.4,[-2.803,1.2,.5],[0,Math.PI/2,0],.5,100)}
ohen=()=>{if(!kamna.videt)return false;const h=kamna.ohen&&vZaberu();if(h||!kamna.ohen)KMU.ohen.cas(performance.now()/1000,R);return h};
const ZAB=new THREE.Frustum(),KOULE=new THREE.Sphere(sv(PIL.kamna.x/100,PIL.kamna.odZdi/100+.2,.6),.34),ZM=new THREE.Matrix4(),vZaberu=()=>{K.updateMatrixWorld();return ZAB.setFromProjectionMatrix(ZM.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse)).intersectsSphere(KOULE)};
let trB='';function umistiKamna(){KMG.visible=kamna.videt;PIG.visible=pilir.videt;KMU.dvirka(dvirka.uhel);KMU.popelnik(popelnik.ven);KMU.drevo(kamna.polinka);if(KMU.ohen.hori()!==kamna.ohen)KMU.ohen.zapni(kamna.ohen);if(trB!==pilir.trubka){trB=pilir.trubka;PIG.userData.trubka(trB)}}
const kxMax=y=>Math.floor(Math.min(sirka(y),sirka(y+KS)))-KS;
const sirkaTX=y=>Math.floor(Math.min(sirka(y),sirka(y+TH)))-TS;
const podStolkem=(x=stolek.x,y=stolek.y)=>sud.x+KS/2>x+10&&sud.x+KS/2<x+TS-10&&sud.y+KS/2>=y+NOHY&&sud.y+KS/2<y+TH-5;
const narazVidet=()=>naraz.videt&&(podStolkem()?sud.videt:stolek.videt),mistoN=()=>podStolkem()?[sud.x+KS/2,sud.y+KS/2,HRDLO]:[stolek.x+VIS[0],stolek.y+VIS[1],VIS[2]];
function umistiStolek(){TG.visible=stolek.videt;TG.position.set(stolek.x/100,stolek.y/100,.04);tb.value.set(stolek.barva);srovnejVycep();const[px,py]=bodV(0,-15.5);VG.visible=vycep.videt&&stolek.videt;VG.position.set(px/100,py/100,.04+TV/100);VG.rotation.z=vycep.uhel*Math.PI/180}
function srovnejVycep(){vycep.uhel=meze(vycep.uhel,-VUMAX,VUMAX);const m=mezV();vycep.x=meze(vycep.chx,m[0],m[1]);vycep.y=meze(vycep.chy,m[2],m[3])}
/* bod výčepu v místnosti; u, v = od středu skříně doprava a dozadu, otáčí se kolem středu skříně */
function bodV(u,v,o=[stolek.x+vycep.x+VOX,stolek.y+vycep.y+VOY]){const a=vycep.uhel*Math.PI/180,c=Math.cos(a),n=Math.sin(a);return[o[0]+u*c-v*n,o[1]+u*n+v*c]}
const rohyV=(l=-VOY,o)=>[[-VOX,l],[VOX,l],[VOX,15.6],[-VOX,15.6]].map(([u,v])=>bodV(u,v,o));
function mezV(){const[a,b,c,d]=meziOsami(rohyV(-VOY,[0,0]));return[Math.ceil(-a-VOX-.2),Math.floor(TS-b-VOX+.2),Math.ceil(-c-VOY-.2),Math.floor(TH-d-VOY+.2)]}
/* hadice: ze spojek na naražeči vedou dozadu, za deskou nahoru a zezadu do spojek výčepu, ať je naražeč na sudu, nebo visí. Se skrytým stolkem nejsou vidět. Vedení je odhad.
   Jsou z tvrdšího plastu: ze spojek vycházejí rovně a zatáčejí jen velkými oblouky (OHYB = největší poloměr v cm, menší je jen tam, kde není místo). */
const HG=new THREE.Group();M.add(HG);const OHYB=13;let hKlic='',hBody=[];      // hBody = body hadic v cm a jejich poloměr, hlídá je kamera
/* lomená čára se zaoblenými rohy: rovné úseky a kruhové oblouky */
function trasa(b,volno=()=>true){const V=b.map(q=>new THREE.Vector3(q[0]*10,q[1]*10,q[2]*10+40)),n=V.length,D=[],l=[];for(let i=0;i+1<n;i++){const d=V[i+1].clone().sub(V[i]);l.push(d.length());D.push(d.normalize())}
 const u=[],t=[0];for(let i=1;i+1<n;i++){u[i]=Math.acos(Math.max(-1,Math.min(1,D[i-1].dot(D[i]))));t[i]=OHYB*10*Math.tan(u[i]/2)}t[n-1]=0;
 t[1]=Math.min(t[1],l[0]-22);t[n-2]=Math.min(t[n-2],l[n-2]-22);for(let i=1;i+2<n;i++){const m=t[i]+t[i+1];if(m>l[i]-2){const f=(l[i]-2)/m;if(t[i]*f<t[i+1]*f){t[i+1]=Math.max(t[i+1]*f,l[i]-2-t[i])}else t[i]=Math.max(t[i]*f,l[i]-2-t[i+1]);const m2=t[i]+t[i+1];if(m2>l[i]-2){t[i]*=(l[i]-2)/m2;t[i+1]*=(l[i]-2)/m2}}}
 const k=new THREE.CurvePath(),oblouk=(i,t)=>{const p=V[i].clone().addScaledVector(D[i-1],-t),q=V[i].clone().addScaledVector(D[i],t),h=4/3*Math.tan(u[i]/4)*t/Math.tan(u[i]/2);return new THREE.CubicBezierCurve3(p,p.clone().addScaledVector(D[i-1],h),q.clone().addScaledVector(D[i],-h),q)};
 /* oblouk, který by zasáhl do desky stolku, se o kousek zmenší */
 let a=V[0];for(let i=1;i+1<n;i++){if(u[i]<1e-3)continue;let c=oblouk(i,t[i]);for(let f=.95;f>.3&&!c.getPoints(24).every(volno);f-=.05)c=oblouk(i,t[i]*f);k.add(new THREE.LineCurve3(a,c.v0));k.add(c);a=c.v3}
 k.add(new THREE.LineCurve3(a,V[n-1]));return k}
function vedHadice(){HG.visible=NG.visible&&naraz.hadice&&stolek.videt;if(!HG.visible)return;
 const na=podStolkem(),[sx,sy,sz]=mistoN(),v=y=>y/10-15.5,ven=[-1,1].map(q=>[SPOJKY.sed,SPOJKY.konec,SPOJKY.konec+100].map(y=>bodV(q*SPOJKY.x/10,v(y)))),zad=stolek.y+TH,dal=Math.max(...ven.map(q=>q[1][1]));
 let za=zad+Math.max(1,Math.min(6,402-zad-1.3));if(vycep.videt)za=Math.max(za,Math.min(400.7,dal+11));const k=[sx,sy,sz,za,vycep.videt&&ven.join()].join();if(k===hKlic)return;hKlic=k;for(const o of HG.children)o.geometry.dispose();HG.clear();hBody=[];
 const ZV=TV+SPOJKY.z/10,g=[.17,.95,.26].map(q=>q/Math.hypot(.17,.95,.26)),t0=(50-SPOJ.sed+SPOJ.dno)/10,PZ=[sx,sy,sz+3.5],bok=t=>PZ.map((q,i)=>q+g[i]*t),SX=x=>Math.min(sirka(za)-1.5,Math.max(1.5,x));
 /* kam za deskou dojde osa spojky na výčepu */
 const roh=q=>{const[,e,w]=ven[q],d=[w[0]-e[0],w[1]-e[1]],m=Math.hypot(...d),n=t=>[e[0]+d[0]/m*t,e[1]+d[1]/m*t,ZV],f=(za-e[1])/d[1]*m,x=n(f)[0],y=SX(x);if(y===x)return[[x,za,ZV]];
  const c=n((y-e[0])/d[0]*m);return c[1]>zad+1?[c]:[[y,za,ZV],n(Math.min(8,(y-e[0])/d[0]*m))]},konec=(x,q)=>vycep.videt?[...roh(q),[...ven[q][0],ZV]]:[[x,za,TV+5]];
 const dole=bok((za-PZ[1])/g[1]),ZP=78,xp=vycep.videt?dole[0]+(roh(1)[0][0]-dole[0])*(ZP-dole[2])/(ZV-dole[2]):dole[0],xl=Math.min(sx,xp-4);       // pivo zůstává vlevo od vzduchu, proto se nekříží
 const pivo=[[sx,sy,sz+(110-SPOJ.sed+SPOJ.dno)/10],[sx,sy,ZP],[xl,za,ZP],...konec(xl,0)],plyn=[bok(t0),dole,...konec(dole[0],1)];
 for(const[b,d,m]of[[pivo,'pivo',trubky.pivo],[plyn,'plyn',trubky.plyn]]){const k=trasa(b,q=>q.y/10>zad+HAD[d].r/10+.2||q.z/10-4>TV+HAD[d].r/10+.2||q.z/10-4<TV-7.4),o=hadice(k,d,m,260,18);o.scale.setScalar(.001);HG.add(o);for(let i=0;i<=60;i++){const q=k.getPointAt(i/60);hBody.push([q.x/10,q.y/10,q.z/10-4,HAD[d].r/10])}}}
function umistiSud(){const x=(sud.x+KS/2)/100,y=(sud.y+KS/2)/100;KG.visible=sud.videt;KG.position.set(x,y,.04);KG.rotation.z=1.23;
 NG.visible=narazVidet();{const m=mistoN();NG.position.set(m[0]/100,m[1]/100,.04+m[2]/100)}NG.rotation.z=-Math.PI/2;for(const o of NG.children)o.visible=!o.userData.hadice||naraz.hadice;vedHadice()}
const sirka=y=>284-4*(403-y)/403;                      // vnitřní šířka místnosti v dané vzdálenosti od zadní zdi
/* body sítě ve výškách z0 až z1 (cm) včetně hran, které hranici protínají; f = zvětšení */
function pas(sit,z0,z1,f=1){const o=[],q=100*f;for(const g of sit){const P=g.attributes.position.array,I=g.index.array,n=P.length/3;for(let i=0;i<n;i++){const z=P[3*i+2]*q;if(z>=z0&&z<=z1)o.push([P[3*i]*q,P[3*i+1]*q])}
 for(let t=0;t<I.length;t+=3)for(let k=0;k<3;k++){const a=3*I[t+k],b=3*I[t+(k+1)%3],za=P[a+2]*q,zb=P[b+2]*q;for(const z of[z0,z1])if((za<z)!==(zb<z)){const h=(z-za)/(zb-za);o.push([(P[a]+(P[b]-P[a])*h)*q,(P[a+1]+(P[b+1]-P[a+1])*h)*q])}}}return o}
function obal(b){if(b.length<3)return b;const p=b.slice().sort((a,c)=>a[0]-c[0]||a[1]-c[1]),kr=(o,a,c)=>(a[0]-o[0])*(c[1]-o[1])-(a[1]-o[1])*(c[0]-o[0]),pul=p=>{const h=[];for(const q of p){while(h.length>1&&kr(h[h.length-2],h[h.length-1],q)<=.02)h.pop();h.push(q)}h.pop();return h};return[...pul(p),...pul(p.reverse())]}
const meziOsami=p=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const[x,y]of p){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}return[a,b,c,d]},hranol=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]],kruh=(x,y,r,n=20)=>{const q=r/Math.cos(Math.PI/n);return Array.from({length:n},(_,i)=>[x+q*Math.cos(2*Math.PI*i/n),y+q*Math.sin(2*Math.PI*i/n)])};
/* ---- tělesa pro kolize: díly si každý předmět vezme ze svého modelu, tady je jen to, kde stojí a jak se jmenuje. Nový předmět stačí přidat sem */
const pozaL=l=>{const s=l.od/100;if(l.zed==='leva')return[0,l.od,l.top-26.5,0];const t=(PR-s)/PR;return[(C[0]+(DD[0]-C[0])*t)*100,(C[1]+(DD[1]-C[1])*t)*100,l.top-26.5,Math.atan2(C[0]-DD[0],-(C[1]-DD[1]))]};
const VZ=[],bezStinu=m=>!m.userData.stin&&!m.userData.hadice&&m.material.map!==stin,telo=q=>{const t=new Teleso(q);VZ.push(t);return t};
/* postava: vodorovné řezy po 4 cm, u každého obrys shora i s rukama a botama */
const rezyP=(()=>{const g=PG.children.filter(o=>!o.userData.stin).map(o=>o.geometry);let h=0;for(const q of g){const a=q.attributes.position.array;for(let i=2;i<a.length;i+=3)h=Math.max(h,a[i]*100)}const n=Math.round(h/4);return Array.from({length:n},(_,i)=>{const a=h*i/n,b=h*(i+1)/n,o=obal(pas(g,a,b));return dilZBodu([...o.map(([x,y])=>[x,y,a]),...o.map(([x,y])=>[x,y,b])])})})();
const oPostava=telo({id:'postava',data:clovek,dily:rezyP,osy:['x','y'],jmeno:()=>'postava',videt:()=>clovek.videt,poza:()=>[clovek.x,clovek.y,0,clovek.uhel]});
telo({id:'lavice',data:lavice,dily:rozloz(LG,bezStinu),osy:['od'],jmeno:()=>'lavice',videt:()=>lavice.videt,poza:()=>[.3,lavice.od,0,0]});
telo({id:'stul',data:stul,dily:rozloz(SG,bezStinu),osy:['x','od'],jmeno:()=>'stůl',videt:()=>stul.videt,poza:()=>[stul.x,stul.od,0,0]});
{const d=rozloz(ZT,bezStinu);for(const q of zidle)telo({id:'zidle',data:q,dily:d,osy:['y','ven'],jmeno:()=>'židle '+q.id,videt:()=>q.videt,poza:()=>[stul.x+ZX+q.ven,q.y,0,0]})}
telo({id:'stolek',data:stolek,dily:rozloz(TG,bezStinu),osy:['x','y'],jmeno:()=>'stolek',videt:()=>stolek.videt,poza:()=>[stolek.x,stolek.y,0,0]});
telo({id:'vycep',data:vycep,dily:rozloz(VG,bezStinu),jmeno:()=>'výčep',videt:()=>vycep.videt&&stolek.videt,poza:()=>[...bodV(0,-15.5),TV,vycep.uhel*Math.PI/180]});
telo({id:'sud',data:sud,dily:rozloz(KG,bezStinu),osy:['x','y'],jmeno:()=>'sud',videt:()=>sud.videt,poza:()=>[sud.x+KS/2,sud.y+KS/2,0,1.23]});
telo({id:'narazec',data:naraz,dily:rozloz(NG,bezStinu),jmeno:()=>'naražeč',videt:narazVidet,poza:()=>[...mistoN(),-Math.PI/2]});
telo({id:'mrizka',data:mrizka,dily:dilyMrizky,osy:['x','z'],jmeno:()=>'mřížka',videt:()=>mrizka.videt,poza:()=>[mrizka.x,LV*100-.05,mrizka.z,0]});
{const d=rozloz(uz[0],bezStinu);for(const l of lampy)telo({id:'svetla',data:l,dily:d,osy:['od'],jmeno:()=>'světlo '+l.id,videt:()=>l.videt,poza:()=>pozaL(l),plati:v=>v==='teleso'||(v==='banka'?l.banka:v===l.zarovka)})}
TR.forEach((o,i)=>telo({id:'tram',data:tramy[i],dily:[dilZBodu(Array.from({length:TRB[i].ny*TRB[i].ns},(_,q)=>[TRB[i].x(q)*100,TRB[i].y(q/TRB[i].ns|0)*100,TRB[i].z(q)*100]))],jmeno:()=>'trám T'+(i+1),videt:()=>tramy[i].videt,poza:()=>[0,0,-4,0]}));
/* pilíř s trubkou a kamna: stojí napevno, dvířka a popelník jsou zvláštní tělesa, aby se zastavily o překážku */
{const kv=(a,b,c,d,e,f)=>dilZBodu([a,b].flatMap(x=>[c,d].flatMap(y=>[e,f].map(z=>[x,y,z])))),X=PIL.kamna.x,Y=PIL.kamna.odZdi,PX=X+15.5,PY=Y+37.8,tr=PIG.children.find(o=>o.name==='trubka').geometry.attributes.position,rad=73,n=tr.count/rad,roury=[];
 for(let i=0;i<n-1;i+=12){const b=[];for(const j of[i,Math.min(n-1,i+12)])for(let k=0;k<rad;k+=6){const q=j*rad+k;b.push([-tr.getX(q),tr.getZ(q),tr.getY(q)])}roury.push(dilZBodu(b))}
 const kopule=[];for(const y of[0,39])for(let i=0;i<=16;i++){const a=Math.PI*i/16;kopule.push([22.7*Math.cos(a),y,74.3+22.7*Math.sin(a)])}
 telo({id:'pilir',data:pilir,dily:[kv(PIL.licna,281,0,PIL.hloubka,0,PIL.vyska),...roury],jmeno:()=>'pilíř s trubkou',videt:()=>pilir.videt,poza:()=>[0,0,0,0]});
 telo({id:'kamna',data:kamna,dily:[kv(-23.3,23.3,0,39,0,74.3),dilZBodu(kopule)],jmeno:()=>'kamna',videt:()=>kamna.videt,poza:()=>[X,Y,0,0]});
 telo({id:'dvirka',data:dvirka,dily:[kv(-33,-.6,-.3,4.8,41.2,67.6)],osy:['uhel'],jmeno:()=>'dvířka kamen',videt:()=>kamna.videt,poza:()=>[PX,PY,0,-dvirka.uhel*Math.PI/180]});
 telo({id:'popelnik',data:popelnik,dily:[kv(-11.7,11.7,37,39,26.5,36.3),kv(-10.5,10.5,4.5,37,27.6,33.8),kv(-5.7,7.7,39,42.6,28.3,29.3)],osy:['ven'],jmeno:()=>'popelník',videt:()=>kamna.videt,poza:()=>[X,Y+popelnik.ven,0,0]})}
{const c=k=>[k[0]*100,k[1]*100],sloup=b=>dilZBodu([0,240].flatMap(z=>b.map(([x,y])=>[x,y,z]))),a=c(A),b=c(B),e=c(C),f=c(DD);telo({id:'zed',data:{},jmeno:()=>'zeď',videt:()=>true,poza:()=>[0,0,0,0],dily:[sloup([a,b,[-20,b[1]],[-20,a[1]]]),sloup([b,e,[e[0],e[1]+20],[0,b[1]+20]]),sloup([e,f,[f[0]+20,f[1]],[e[0]+20,e[1]]]),sloup([a,f,[f[0],f[1]-20],[0,-20]])]})}
const OB=d=>VZ.find(o=>o.data===d),ID=id=>VZ.filter(o=>o.id===id);
/* co k sobě patří a smí se dotýkat: naražeč na sudu, výčep na stolku, lampa a mřížka na zdi */
const PATRI=new Set(['kamna|pilir','dvirka|kamna','kamna|popelnik','dvirka|popelnik','pilir|zed','pilir|tram','stolek|vycep','svetla|zed','mrizka|zed','tram|zed','tram|tram']),patri=(a,b)=>{const k=[a.id,b.id].sort().join('|');return k==='narazec|sud'?podStolkem():PATRI.has(k)};      // odpojený naražeč už k sudu nepatří
const mezera=(a,b)=>{const d=[a.id,b.id];return!d.includes('postava')?-.3:d.includes('svetla')||d.includes('zed')||d.includes('tram')?0:1};      // postava si drží 1 cm odstup, u dřeva se odpustí 3 mm nerovností
/* první překážka, do které některé z těles naráží (kromě těch, co jedou s ním) */
const srovnejVse=()=>{if(oPostava.f!==POST()/188)oPostava.tvar(rezyP,POST()/188);dorovnej(VZ)};
function prekazka(co,krome){srovnejVse();for(const a of co)if(a.videt())for(const b of VZ)if(!co.includes(b)&&b!==krome&&b.videt()&&!patri(a,b)&&narazi(a,b,mezera(a,b)))return b;
 if(!podStolkem()){const a=co.find(q=>q.id==='sud'),b=co.find(q=>q.id==='narazec');if(a&&b&&b!==krome&&a.videt()&&b.videt()&&narazi(a,b,-.3))return b}return null}
/* co jede s předmětem: židle se stolem napříč, výčep a sud pod stolkem se stolkem, naražeč se sudem, odpojený se stolkem */
function nese(o,k){const v=[];if(o.id==='stul'&&k.includes('x'))v.push(...ID('zidle'));if(o.id==='stolek'){v.push(...ID('vycep'));if(stolek.videt&&sud.videt&&podStolkem())v.push(...ID('sud'))}if(o.id==='sud'||o.id==='stolek')v.push(...ID('narazec'));if(o.id==='kamna')v.push(...ID('dvirka'),...ID('popelnik'));return v}
/* u zdi a u lavice se postava otočí zády k ní, jinak by se tam na šířku nevešla */
const pulka=()=>Math.max(...rezyP.map(d=>Math.max(-d.lo[0],d.hi[0])))*POST()/188+1,natoceni=(x,y,w)=>x<w+(lavice.videt&&y>lavice.od-28?LH:0)?Math.PI/2:sirka(y)-x<w?-Math.PI/2:0;
function nastav(o,h,s){const x=stolek.x,y=stolek.y;Object.assign(o.data,h);if(o.id==='postava')clovek.uhel=natoceni(clovek.x,clovek.y,pulka());if(o.id==='vycep')srovnejVycep();if(o.id==='stolek'&&s.some(q=>q.id==='sud')){sud.x+=stolek.x-x;sud.y+=stolek.y-y}}
const zprava=new Map();let narazil=null;
/* pohyb k cíli po krocích 1 cm (1 stupeň); zastaví se o první překážku a když to jde, klouže podél ní */
function jed(o,cil,klouze=true){const k=Object.keys(cil),d=o.data,z={},c={};for(const q of k){z[q]=d[q];c[q]=meze(cil[q],...MEZE[o.id][q])}const s=nese(o,k),co=[o,...s],n=Math.max(...k.map(q=>Math.abs(c[q]-z[q])));if(o.id==='postava')narazil=null;zprava.delete(o);if(!n)return null;
 const uz0=o.videt()?prekazka(co):null;let ted={...z},blok=null;      // kdyby už na začátku něco překáželo, smí z toho ven
 for(let i=1;i<=n;i++){const h={};for(const q of k)h[q]=Math.round(z[q]+(c[q]-z[q])*i/n);nastav(o,h,s);blok=prekazka(co,uz0);if(blok){nastav(o,ted,s);break}ted=h;if(o.id==='stolek'&&sud.videt&&stolek.videt&&!s.some(q=>q.id==='sud')&&podStolkem()){const q=OB(sud);s.push(q);co.push(q)}}      // stolek najel nad sud: naražeč se nasadil a sud jede dál s ním
 if(blok&&klouze&&k.length>1)for(const q of k.sort((a,b)=>Math.abs(c[b]-d[b])-Math.abs(c[a]-d[a])))if(d[q]!==c[q])jed(o,{[q]:c[q]},false);
 if(blok)zprava.set(o,`Dál to nejde, překáží ${blok.jmeno()}.`);return blok}
/* přenesení rovnou na místo (výchozí hodnota, reset); když tam něco stojí, nic se nestane */
function prenes(o,h){const s=nese(o,Object.keys(h)),z={};for(const q in h)z[q]=o.data[q];nastav(o,h,s);const b=prekazka([o,...s]);if(b){nastav(o,z,s);zprava.set(o,`Výchozí místo je obsazené, překáží ${b.jmeno()}.`)}else zprava.delete(o);if(o.id==='postava')narazil=null;return b}
/* nejbližší volné místo, když se předmět zapne tam, kde mezitím něco stojí */
function usad(o){const s=nese(o,[]).filter(q=>q.id!=='sud'),co=[o,...s],z={};for(const q of o.osy)z[q]=o.data[q];const b=prekazka(co);if(!b)return null;const M=o.osy.map(q=>MEZE[o.id][q]),[p,r]=o.osy;
 if(p)for(let q=1;q<400;q+=q<30?1:4){const n=r?Math.max(8,Math.min(48,q*3)):2;for(let i=0;i<n;i++){const a=2*Math.PI*i/n,h={[p]:Math.round(z[p]+q*Math.cos(a))};if(r)h[r]=Math.round(z[r]+q*Math.sin(a));if(o.osy.some((k,j)=>h[k]<M[j][0]||h[k]>M[j][1]))continue;nastav(o,h,[]);if(!prekazka(co)){zprava.set(o,`Na původním místě překáží ${b.jmeno()}, stojí na nejbližším volném.`);return b}}}
 nastav(o,z,[]);o.data.videt=false;zprava.set(o,`Nejde zobrazit, překáží ${b.jmeno()}.`);return b}
function vid(d,on){d.videt=on;const o=OB(d);if(!o)return;zprava.delete(o);if(on)usad(o)}
/* změna tvaru (baňka, žárovka): když by do něčeho narazila, nestane se */
function zmen(d,h){const o=OB(d),z={};for(const q in h)z[q]=d[q];Object.assign(d,h);zprava.delete(o);const b=o.videt()&&prekazka([o]);if(b){Object.assign(d,z);zprava.set(o,`Takhle se tam nevejde, překáží ${b.jmeno()}.`)}}
const MEZE={dvirka:{uhel:[0,110]},popelnik:{ven:[0,25]},svetla:{od:[15,385],top:[TOPMIN,TOPMAX]},postava:{x:[0,284],y:[0,402],v:[VMIN,VMAX]},lavice:{od:[0,ODMAX]},stul:{x:[0,204],od:[0,SODMAX]},zidle:{y:[0,ZYMAX],ven:[0,ZVEN]},stolek:{x:[0,204],y:[0,TYMAX]},vycep:{chx:[0,TS-VS],chy:[0,TH-VH],uhel:[-VUMAX,VUMAX]},sud:{x:[0,243],y:[0,KYMAX]},mrizka:{x:[0,GXMAX],z:[GZMIN,GZMAX]}};
function postava(){PG.scale.setScalar(POST()/188);PG.visible=clovek.videt;PG.position.set(clovek.x/100,clovek.y/100,.04);PG.rotation.z=clovek.uhel}
const osa=l=>l.zed==='leva'?[16,l.od]:[sirka(l.od)-16,l.od];   // střed lampy v půdorysu
function podLampou(){let t='';for(const l of lampy){if(!l.videt)continue;const o=osa(l),d=Math.hypot(o[0]-clovek.x,o[1]-clovek.y);if(d<20){const m=Math.floor(l.top-vyska(l)-POST()+1e-6);t=m>=0?`Hlava je pod světlem ${l.id}, zbývá ${m} cm.`:`Pozor, hlavou narazí do světla ${l.id}, chybí ${-m} cm.`}}if(narazil){const m=POST()-Math.floor(narazil.top-vyska(narazil)+1e-6);return`Hlavou by narazila do světla ${narazil.id}, je o ${m} cm vyšší než jeho spodek. Stojí na nejbližším volném místě.`}return t||'Hlava není pod žádným světlem.'}
function umisti(){LG.visible=lavice.videt;LG.position.set(.003,lavice.od/100,.04);lb.value.set(lavice.barva);ll.value=lavice.lak;umistiZidle();umistiStolek();SG.visible=stul.videt;SG.position.set(stul.x/100,stul.od/100,.04);sb.value.set(stul.barva);sl.value=stul.lak;umistiSud();umistiMrizku();umistiKamna();postava();lampy.forEach((l,i)=>{const g=uz[i];g.visible=l.videt;const[x,y,z,u]=pozaL(l);g.position.set(x/100,y/100,z/100+.04);g.rotation.z=u;
 g.children.forEach(o=>{const v=o.userData.v;o.visible=v==='teleso'||(v==='banka'?l.banka:v===l.zarovka)})});oS.material=mS[strop];oS.geometry=gS[strop];{const u=mS[strop].userData.u;u.sm.value=deskyB[strop].barva===SUROVA?0:1;if(u.sm.value&&strop==='drevo')[u.sm.value,u.ss.value]=kresbaStropu();u.sb.value.set(deskyB[strop].barva)}oS.visible=stropV.desky;{const l=tramyB.barva==='lak';if(!l)trb.value.set(tramyB.barva);TR.forEach((o,i)=>{o.visible=tramy[i].videt;o.material=TRM[i][l?0:1]})}kresli()}
/* ---- pohledy */
/* ---- kamera zůstává uvnitř místnosti: 15 cm před zdmi a nad dlažbou, nahoře 5 cm pod trámy. Roviny jsou [normála ven, vzdálenost] v souřadnicích scény.
   Při otáčení kolem místa, na které se dívá, se před zdí přiblíží, a když je zase místo, vrátí se na vzdálenost, kterou si uživatel nastavil (prani) */
const ODSTUP=.15,rovina=(x,y,z,d)=>({n:sv(x,y,z),d}),PRAVA=(()=>{const x=C[0]-DD[0],y=C[1]-DD[1],l=Math.hypot(x,y);return[y/l,-x/l]})(),PRD=PRAVA[0]*C[0]+PRAVA[1]*C[1];
const MISTNOST=[rovina(-1,0,0,0),rovina(PRAVA[0],PRAVA[1],0,PRD),rovina(0,-1,0,0),rovina(0,1,0,LV),rovina(0,0,-1,-.04),rovina(0,0,1,2.30)],MEZKAM=[...MISTNOST.slice(0,5).map(q=>({n:q.n,d:q.d-ODSTUP})),rovina(0,0,1,2.17)];
const dovnitr=(p,R)=>{for(const q of R){const o=q.n.dot(p)-q.d;if(o>0)p.addScaledVector(q.n,-o)}return p};
/* jak daleko se dá z bodu p jet směrem v, než přijde první rovina; 0 = nikam */
const dosah=(p,v,R)=>{let a=Infinity,b=0;for(const q of R){const k=q.n.dot(v),o=q.d-q.n.dot(p);if(k>1e-9)a=Math.min(a,Math.max(0,o/k));else if(o<-1e-9){if(k>-1e-9)return 0;b=Math.max(b,o/k)}}return a>=b?a:0};
/* ---- kamera nevjede do ničeho, co je v místnosti vidět: je to koule o poloměru KAMR a hlídá stejné tvary jako kolize, navíc hadice. Zdi, podlahu a trámy hlídají roviny výš */
const KAMR=.10,MIND=.35,PREK=()=>VZ.filter(o=>o.id!=='zed'&&o.id!=='tram'),kam=p=>[p.x*100,-p.z*100,(p.y-.04)*100];
/* volné místo kolem bodu p (m) a směr od nejbližší překážky ven */
function volno(p,T){const q=kam(p),o=odstup(T,q,KAMR*100+1);let d=o.d,n=o.n;if(HG.visible)for(const h of hBody){const v=[q[0]-h[0],q[1]-h[1],q[2]-h[2]],l=Math.hypot(...v),e=l-h[3];if(e<d){d=e;n=l>1e-6?v.map(x=>x/l):[0,0,1]}}return{d:d/100,n:n&&new THREE.Vector3(n[0],n[2],-n[1])}}
const mimoP=(p,T)=>volno(p,T).d>=KAMR-1e-4,vMist=p=>MEZKAM.every(q=>q.n.dot(p)-q.d<1e-4);
/* nejbližší volné místo k bodu, který je v překážce nebo těsně u ní */
const SMERK=Array.from({length:64},(_,i)=>{const z=1-2*(i+.5)/64,r=Math.sqrt(1-z*z),a=i*2.399963;return new THREE.Vector3(r*Math.cos(a),z,r*Math.sin(a))});
function vytlac(p){srovnejVse();const T=PREK();if(mimoP(p,T))return p;const q=new THREE.Vector3();for(let r=.02;r<2;r+=r<.3?.02:.06)for(const s of SMERK){q.copy(p).addScaledVector(s,r);if(vMist(q)&&mimoP(q,T))return p.copy(q)}return p}
/* jízda z bodu p směrem v o délku s: zastaví se o překážku, a když se jí dotýká jen bokem, objede ji. Vrací ujetou dráhu */
function popojed(p,v,s){srovnejVse();const T=PREK(),q=new THREE.Vector3(),z=p.clone(),n=Math.max(1,Math.ceil(s/.02)),k=s/n;
 for(let i=0;i<n;i++){q.copy(p).addScaledVector(v,k);dovnitr(q,MEZKAM);let o=volno(q,T);if(o.d<KAMR-1e-4){if(!o.n||o.n.dot(v)<-.75)break;q.addScaledVector(o.n,KAMR-o.d+1e-4);dovnitr(q,MEZKAM);if(volno(q,T).d<KAMR-2e-3)break}
  if(q.clone().sub(p).dot(v)<k*.15)break;p.copy(q)}return p.distanceTo(z)}
/* největší vzdálenost od cíle c ve směru v, nejvýš t, kde má kamera volno; 0 = nikde */
function volnaDalka(c,v,t){srovnejVse();const T=PREK(),q=new THREE.Vector3();for(;t>=MIND;t-=.02)if(vMist(q.copy(c).addScaledVector(v,t))&&mimoP(q,T))return t;return 0}
/* jak daleko je to, na co se kamera dívá */
const predKamerou=(p,f)=>{srovnejVse();const h=zasah(PREK(),kam(p),[f.x,-f.z,f.y]);return Math.min(h?h[1]/100:Infinity,dosah(p,f,MISTNOST))};
let prani=2,akt=2;const cilPred=new THREE.Vector3();
function hlidej(){const c=O.target,p=K.position,f=c.clone().sub(p),r=f.length();if(r<1e-6)return;f.divideScalar(r);
 if(c.distanceToSquared(cilPred)>1e-10){/* posun pohledu do strany: kamera jede z původního místa a zastaví se o překážku, směr pohledu zůstane */
  const z=cilPred.clone().addScaledVector(f,-akt),v=p.clone().sub(z),s=v.length();if(s>1e-6){popojed(z,v.divideScalar(s),s);p.copy(z)}prani=akt=Math.max(MIND,Math.min(r,dosah(p,f,MISTNOST)));c.copy(p).addScaledVector(f,akt)}
 else if(Math.abs(r-akt)>1e-4){/* kolečko nebo dva prsty: jede se tam, kam se kamera dívá, až k překážce. Když dojede k cíli, cíl se posune na to, co je před ní, a otáčí se pak kolem toho */
  const n=Math.log(akt/r)/Math.log(1/.95);p.copy(c).addScaledVector(f,-akt);
  if(n>0){popojed(p,f,Math.min(1.2,n*Math.min(.35,Math.max(.03,predKamerou(p,f)*.12))));const d=c.clone().sub(p).dot(f);akt=d>=MIND*1.5?d:Math.max(MIND,Math.min(1.2,predKamerou(p,f)+.12))}
  else{popojed(p,f.clone().negate(),Math.min(1.2,-n*Math.min(.35,Math.max(.06,akt*.12))));akt=Math.max(MIND,c.clone().sub(p).dot(f))}
  prani=akt;c.copy(p).addScaledVector(f,akt)}
 else{/* otáčení: u zdi nebo u překážky se kamera přiblíží k cíli, a když je zase místo, vrátí se */
  const z=f.clone().negate(),m=Math.min(prani,dosah(c,z,MEZKAM)),t=volnaDalka(c,z,m);if(t)p.copy(c).addScaledVector(z,akt=t);else{vytlac(dovnitr(p.copy(c).addScaledVector(z,Math.max(MIND,m)),MEZKAM));akt=Math.max(MIND,Math.min(akt,dosah(p,f,MISTNOST)));prani=akt;c.copy(p).addScaledVector(f,akt)}}
 cilPred.copy(c);K.updateMatrixWorld()}
/* předmět se přesunul nebo ukázal tam, kde je kamera: kamera uhne, směr pohledu zůstane */
function uhni(){const p=K.position.clone();if(vytlac(p).distanceToSquared(K.position)<1e-10)return;const d=p.clone().sub(K.position);K.position.copy(p);O.target.add(d);cilPred.copy(O.target);O.update();K.updateMatrixWorld()}
/* nový pohled: kamera v p, dívá se na c. Obojí se srovná dovnitř místnosti */
function postav(p,c){vytlac(dovnitr(K.position.copy(p),MEZKAM));const f=c.clone().sub(K.position),r=f.length();f.divideScalar(r);prani=akt=Math.max(MIND,Math.min(r,dosah(K.position,f,MISTNOST)));O.target.copy(K.position).addScaledVector(f,akt);cilPred.copy(O.target);O.update();hlidej();kresli()}
/* záběr: svislý úhel kamery ve stupních */
const ZABERY={normalni:['Normální',49.3],siroky:['Široký',75]};let zaber='siroky';
function celek(){postav(sv(1.4,.15,1.5),sv(1.4,2.1,1.354))}
function pomer(){const w=platno.clientWidth,h=platno.clientHeight;if(w&&h){K.aspect=w/h;K.fov=ZABERY[zaber][1];K.zoom=Math.max(1,w/h/(zaber==='siroky'?1.6:1.9));K.updateProjectionMatrix()}}
/* reset pohledu: kamera zůstane na svém místě, jen se narovná vodorovně a kolmo ke zdi, ke které je nejvíc natočená */
function srovnejPohled(){const d=O.target.clone().sub(K.position),l=d.length();if(Math.hypot(d.x,d.z)<l*.02)d.set(0,1,0).applyQuaternion(K.quaternion);Math.abs(d.x)>Math.abs(d.z)?d.set(Math.sign(d.x)*l,0,0):d.set(0,0,Math.sign(d.z)*l);postav(K.position.clone(),K.position.clone().add(d))}
function zblizka(){const l=lampy[vyb],s=l.od/100,z=l.top/100+.04-.13,L=l.zed==='leva';const x=L?.14:2.68,k=Math.tan(49.3*Math.PI/360)/Math.tan(K.fov*Math.PI/360);postav(sv(x+(L?.66:-.66)*k,s-.46*k,z-.18*k),sv(x,s,z))}
function uPostavy(){const x=clovek.x/100,y=clovek.y/100,s=x<1.4?1:-1;postav(sv(Math.min(2.6,Math.max(.2,x+s*1.25)),y-1.45<ODSTUP&&y<2?y+1.45:y-1.45,1.62*POST()/188),sv(x,y,(zaber==='siroky'?1.3:1.5)*POST()/188))}
function kVycepu(){const x=stolek.x/100,y=stolek.y/100;postav(sv(Math.max(.25,x-.75),Math.max(.2,y-1.75),1.55),sv(x+.42,y+.3,.74))}
function kLavici(){postav(sv(2.62,pilir.videt?.62:.30,1.62),sv(.42,2.45,.55))}
/* ---- skupiny: zaškrtávátko u názvu skryje celou skupinu a po zapnutí vrátí, co v ní bylo vidět předtím */
const SKUP={svetla:lampy,postava:[clovek],lavice:[lavice],stul:[stul],zidle,stolek:[stolek],vycep:[vycep],sud:[sud],narazec:[naraz],mrizka:[mrizka],kamna:[kamna],pilir:[pilir],strop:[stropV,...tramy]},pamet={};
const zapnuta=id=>SKUP[id].some(q=>q.videt);
function ukaz(id,co){for(const q of SKUP[id])q.videt=false;for(const q of co)vid(q,true)}
function vypni(id){pamet[id]=SKUP[id].filter(q=>q.videt);ukaz(id,[])}
function zapni(id){ukaz(id,pamet[id]?.length?pamet[id]:SKUP[id]);delete pamet[id]}
/* reset: vrátí celou skupinu do stavu, ve kterém se stránka načetla (viditelnost, polohy, barvy i typy). Když výchozí místo mezitím obsadilo něco jiného, polohy zůstanou, jak jsou */
/* ---- společná barva dřeva: obarví najednou lavici, stůl, židle, stolek a desky na stropě (oba druhy), každý kus i strop jde potom dál měnit zvlášť. Trámy barvu jen dávají, polínka se jí netýkají */
const DREVO=[lavice,stul,zidleB,stolek,deskyB.palubky,deskyB.drevo],SPOLECNA=DREVO.map(q=>({get barva(){return q.barva},set barva(v){q.barva=v}})),obarvi=h=>{for(const q of DREVO)q.barva=h};
let kapatko=false,kapZprava='';
/* průměrná barva textury přepočítaná tak, aby v ní nábytek vyšel stejně jako předloha: surový nábytek (Bez barvy) odpovídá palubkám */
const linearni=t=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(t.image,0,0,32,32);const d=x.getImageData(0,0,32,32).data,o=[0,0,0],q=new THREE.Color();for(let i=0;i<d.length;i+=4){q.setRGB(d[i]/255,d[i+1]/255,d[i+2]/255,THREE.SRGBColorSpace);o[0]+=q.r;o[1]+=q.g;o[2]+=q.b}return o.map(v=>v*4/d.length)};
/* staré dřevo má mnohem větší rozdíly mezi prkny než palubky: v barvě se zmírní a srovnají na jas palubek, ať strop ladí s nábytkem */
let kStropu=null;const kresbaStropu=()=>{if(kStropu)return kStropu;const s=new THREE.Color(SUROVA),a=linearni(mS.palubky.map),b=linearni(mS.drevo.map);return kStropu=[1/((b[0]+b[1]+b[2])*.33),(a[0]/s.r+a[1]/s.g+a[2]/s.b)/3]};
const podleTextury=t=>{const a=linearni(t),b=linearni(mS.palubky.map),c=new THREE.Color(BARVY['Bez barvy']);return'#'+c.setRGB(...['r','g','b'].map((k,i)=>Math.min(1,c[k]*a[i]/b[i]))).getHexString()};
/* odkud se smí barva brát (určil uživatel 29. 12. 2026); všechno ostatní kapátko odmítne */
const ZDROJE={lavice:['z lavice',()=>lavice.barva],stul:['ze stolu',()=>stul.barva],zidle:['ze židlí',()=>zidleB.barva],stolek:['ze stolku pod výčep',()=>stolek.barva],tramy:['z trámů',()=>tramyB.barva==='lak'?BARVY['Jako trámy']:tramyB.barva],desky:['z desek na stropě',()=>deskyB[strop].barva!==SUROVA?deskyB[strop].barva:strop==='palubky'?BARVY['Bez barvy']:podleTextury(mS.drevo.map)],lampa:['z lampy',()=>podleTextury(KOV.map)]};
const NEBRAT={banka:'Z baňky',zarovka:'Ze žárovky',vycep:'Z výčepu',sud:'Ze sudu',narazec:'Z naražeče',hadice:'Z hadic',mrizka:'Z mřížky',kamna:'Z kamen',pilir:'Z pilíře ani z trubky',postava:'Z postavy',zed:'Ze zdi',podlaha:'Z podlahy'};
const kapPrepni=z=>{kapatko=z;platno.style.cursor=z?kurzor('kapatko','<path d="M18 18l1.5-5.5 7-7 4 4-7 7zM24.500 3.500l8 8"/>','crosshair'):''};
function naber(co){const z=ZDROJE[co];if(!z){kapZprava=co?`${NEBRAT[co]} barvu vzít nejde. Klikni na nábytek, trám, desky na stropě nebo lampu.`:'Tady nic není. Klikni na nábytek, trám, desky na stropě nebo lampu.';return}
 obarvi(z[1]());kapPrepni(false);kapZprava=`Barva je převzatá ${z[0]}. Mají ji teď lavice, stůl, židle, stolek i strop.`}
const DRUHStropu={get druh(){return strop},set druh(v){strop=v}},RES={svetla:lampy,postava:[clovek],barva:SPOLECNA,lavice:[lavice],stul:[stul],zidle:[...zidle,zidleB],stolek:[stolek],vycep:[vycep],sud:[sud],narazec:[naraz],mrizka:[mrizka],kamna:[kamna,dvirka,popelnik],pilir:[pilir],strop:[stropV,...tramy,tramyB,deskyB.palubky,deskyB.drevo,DRUHStropu]},VYCH=Object.fromEntries(Object.entries(RES).map(([k,o])=>[k,o.map(q=>({...q}))]));
function resetuj(id){delete pamet[id];if(id==='barva'){kapPrepni(false);kapZprava=''}const R=RES[id],T=R.map(OB).filter(Boolean),z=R.map(q=>({...q})),s=T.flatMap(o=>nese(o,['x'])),sx=sud.x,sy=sud.y,tx=stolek.x,ty=stolek.y;for(const o of T)zprava.delete(o);R.forEach((q,i)=>Object.assign(q,VYCH[id][i]));
 if(id==='postava')narazil=null;if(id==='vycep')srovnejVycep();if(id==='stolek'&&s.some(q=>q.id==='sud')){sud.x+=stolek.x-tx;sud.y+=stolek.y-ty}if(id==='strop')return;const b=T.length&&prekazka([...T,...s]);if(!b)return;
 sud.x=sx;sud.y=sy;R.forEach((q,i)=>{const o=OB(q);if(o)for(const k of[...Object.keys(MEZE[o.id]||{}),'x','y','uhel'])if(k in q)q[k]=z[i][k]});for(const o of T)usad(o);zprava.set(T[0],`Výchozí místo je obsazené, překáží ${b.jmeno()}. Vrátilo se všechno kromě polohy.`)}
/* ---- ovládání */
const tl=(d,t,on,dis)=>`<button type="button" ${d} aria-pressed="${on}" ${dis?'disabled':''}>${t}</button>`;
function panel(){const l=lampy[vyb],m=Math.floor(TOPMAX-vyska(l)+1e-6),n=Math.floor(TOPMIN-vyska(l)+1e-6),v=spodek(l);
 $('#vyber').innerHTML=lampy.map((q,i)=>tl(`data-l="${i}"`,`${q.id}`,i===vyb)).join('');$('#nazev').textContent=`Světlo ${l.id}: ${l.nazev}`;
 $('#videt').innerHTML=tl('data-v="1"','Zobrazená',l.videt)+tl('data-v="0"','Skrytá',!l.videt);
 $('#banka').innerHTML=tl('data-b="1"','Nasazená',l.banka,l.zarovka==='eglo')+tl('data-b="0"','Sundaná',!l.banka);
 $('#zarovka').innerHTML=Object.entries(Z).map(([k,t])=>tl(`data-z="${k}"`,t,l.zarovka===k)).join('');
 for(const e of[$('#vr'),$('#vn')]){e.min=n;e.max=m;if(document.activeElement!==e||e.type==='range')e.value=v}for(const e of[$('#or'),$('#on')])if(document.activeElement!==e||e.type==='range')e.value=l.od;
 const zp=o=>zprava.has(OB(o))?' '+zprava.get(OB(o)):'';
 const z=v-POST();$('#info').textContent=(z>=0?`Nad postavou (${POST()} cm v botách a s vlasy) zbývá ${z} cm.`:`Je o ${-z} cm níž než hlava postavy (${POST()} cm v botách a s vlasy).`)+(l.zarovka==='eglo'?' EGLO je na baňku moc dlouhá, proto je baňka sundaná.':'')+zp(l);
 $('#postava').innerHTML=tl('data-c="1"','Zobrazená',clovek.videt)+tl('data-c="0"','Skrytá',!clovek.videt);
 for(const[r,n,k]of[['#xr','#xn','x'],['#yr','#yn','y']])for(const e of[$(r),$(n)]){e.max=MEZE.postava[k][1];if(document.activeElement!==e||e.type==='range')e.value=clovek[k]}
 for(const e of[$('#vyr'),$('#vyn')])if(document.activeElement!==e||e.type==='range')e.value=clovek.v;$('#vyinfo').textContent=`V botách a s vlasy měří ${POST()} cm.`;
 $('#cinfo').textContent=(clovek.videt?podLampou():'')+(narazil?'':zp(clovek));
 {const b=lavice.barva,st=DREVO.every(q=>q.barva===b||q===deskyB[strop==='drevo'?'palubky':'drevo']),n=Object.keys(BARVY).find(k=>BARVY[k]===b);$('#vbarva').innerHTML=Object.entries(BARVY).map(([n,h])=>tl(`data-vsem="${h}"`,`<i style="background:${h}"></i>${n}`,st&&b===h)).join('');if(document.activeElement!==$('#vv'))$('#vv').value=b;
  $('#kapatko').innerHTML=tl('data-kap="1"',kapatko?'Klikni v místnosti, odkud barvu vzít':'Vzít barvu z místnosti',kapatko);$('#binfo').textContent=kapZprava||(st?(n?'':'Nábytek i strop mají stejnou vlastní barvu.'):'Nábytek a strop teď nemají všude stejnou barvu.')}
 $('#lavice').innerHTML=tl('data-q="1"','Zobrazená',lavice.videt)+tl('data-q="0"','Skrytá',!lavice.videt);$('#lbarva').innerHTML=Object.entries(BARVY).map(([n,h])=>tl(`data-h="${h}"`,`<i style="background:${h}"></i>${n}`,lavice.barva===h)).join('');if(document.activeElement!==$('#lv'))$('#lv').value=lavice.barva;
 for(const e of[$('#lr'),$('#ln')]){e.max=ODMAX;if(document.activeElement!==e||e.type==='range')e.value=lavice.od}$('#linfo').textContent=`Lavice je dlouhá ${LD} cm. K zadní zdi zbývá ${lavice.od} cm, k čelní ${ODMAX-lavice.od} cm.`+zp(lavice);
 $('#stul').innerHTML=tl('data-t="1"','Zobrazený',stul.videt)+tl('data-t="0"','Skrytý',!stul.videt);$('#sbarva').innerHTML=Object.entries(BARVY).map(([n,h])=>tl(`data-g="${h}"`,`<i style="background:${h}"></i>${n}`,stul.barva===h)).join('');if(document.activeElement!==$('#sv'))$('#sv').value=stul.barva;
 for(const[r,n,k,m]of[['#sxr','#sxn','x',MEZE.stul.x[1]],['#syr','#syn','od',SODMAX]])for(const e of[$(r),$(n)]){e.max=m;if(document.activeElement!==e||e.type==='range')e.value=stul[k]}
 $('#sinfo').textContent=`Stůl je ${SL} × ${SS} cm. Od desky k pravé zdi zbývá ${Math.floor(Math.min(sirka(stul.od),sirka(stul.od+SL)))-stul.x-SS} cm, k čelní ${403-stul.od-SL} cm.`+zp(stul);
 {const z=zidle[zvyb],zv=vidZ();$('#zvyber').innerHTML=zidle.map((q,i)=>tl(`data-n="${i}"`,`${q.id}`,i===zvyb)).join('');$('#zidle').innerHTML=tl('data-m="1"','Zobrazená',z.videt)+tl('data-m="0"','Skrytá',!z.videt);
 $('#zbarva').innerHTML=Object.entries(BARVY).map(([n,h])=>tl(`data-f="${h}"`,`<i style="background:${h}"></i>${n}`,zidleB.barva===h)).join('');if(document.activeElement!==$('#zv'))$('#zv').value=zidleB.barva;
 for(const[r,n,k,a,b]of[['#zyr','#zyn','y',0,ZYMAX],['#zxr','#zxn','ven',0,ZVEN]])for(const e of[$(r),$(n)]){e.min=a;e.max=b;if(document.activeElement!==e||e.type==='range')e.value=z[k]}
 $('#zinfo').textContent=(zv.length?`Za židlemi zbývá k pravé zdi ${Math.min(...zv.map(q=>Math.floor(Math.min(sirka(q.y),sirka(q.y+ZS)))-stul.x-ZX-ZH-q.ven))} cm.`:'Všechny židle jsou skryté.')+zp(z);}
 $('#stolek').innerHTML=tl('data-u="1"','Zobrazený',stolek.videt)+tl('data-u="0"','Skrytý',!stolek.videt);$('#tbarva').innerHTML=Object.entries(BARVY).map(([n,h])=>tl(`data-o="${h}"`,`<i style="background:${h}"></i>${n}`,stolek.barva===h)).join('');if(document.activeElement!==$('#tv'))$('#tv').value=stolek.barva;
 for(const[r,n,q,k,m,mi=0]of[['#txr','#txn',stolek,'x',MEZE.stolek.x[1]],['#tyr','#tyn',stolek,'y',TYMAX],['#pxr','#pxn',vycep,'x',mezV()[1],mezV()[0]],['#pyr','#pyn',vycep,'y',mezV()[3],mezV()[2]],['#pur','#pun',vycep,'uhel',VUMAX,-VUMAX]])for(const e of[$(r),$(n)]){e.min=mi;e.max=m;if(document.activeElement!==e||e.type==='range')e.value=q[k]}
 $('#tinfo').textContent=`Stolek je ${TS} × ${TH} cm, vysoký ${TV}. K pravé zdi zbývá ${sirkaTX(stolek.y)-stolek.x} cm, k čelní ${402-stolek.y-TH} cm.`+zp(stolek);
 $('#vycep').innerHTML=tl('data-x="1"','Zobrazený',vycep.videt)+tl('data-x="0"','Skrytý',!vycep.videt);$('#pinfo').textContent=(vycep.videt&&!stolek.videt?'Stolek je skrytý, výčep se ukáže až s ním. ':'')+`Vršek páky je asi ${Math.round(TV+40.6)} cm nad dlažbou, madlo na skříni ${Math.round(TV+37.6)} cm, hubice asi ${Math.round(TV+22.8)} cm.`+zp(vycep);
 $('#sud').innerHTML=tl('data-j="1"','Zobrazený',sud.videt)+tl('data-j="0"','Skrytý',!sud.videt);for(const[r,n,k,m]of[['#kxr','#kxn','x',MEZE.sud.x[1]],['#kyr','#kyn','y',KYMAX]])for(const e of[$(r),$(n)]){e.max=m;if(document.activeElement!==e||e.type==='range')e.value=sud[k]}
 $('#kinfo').textContent=`K pravé zdi zbývá ${kxMax(sud.y)-sud.x} cm, k čelní ${KYMAX-sud.y} cm.`+zp(sud);
 $('#narazec').innerHTML=tl('data-k="1"','Zobrazený',naraz.videt)+tl('data-k="0"','Skrytý',!naraz.videt);$('#hadice').innerHTML=tl('data-w="1"','Zobrazené',naraz.hadice)+tl('data-w="0"','Skryté',!naraz.hadice);$('#ninfo').textContent=!podStolkem()?(stolek.videt?'Naražeč je odpojený a visí pod stolkem. Nasadí se, až sud zasuneš zpátky.':'Naražeč je odpojený. Stolek je skrytý, naražeč se ukáže až s ním.')+zp(naraz):(naraz.videt&&!sud.videt?'Sud je skrytý, naražeč se ukáže až s ním. ':'')+`Závit na pivo je asi ${Math.round(HRDLO+11)} cm nad dlažbou, nejvyšší místo páky asi ${Math.round(HRDLO+13.2)} cm.`+zp(naraz);
 $('#mrizka').innerHTML=tl('data-y="1"','Zobrazená',mrizka.videt)+tl('data-y="0"','Skrytá',!mrizka.videt);for(const[r,n,k]of[['#mxr','#mxn','x'],['#mzr','#mzn','z']])for(const e of[$(r),$(n)]){[e.min,e.max]=MEZE.mrizka[k];if(document.activeElement!==e||e.type==='range')e.value=mrizka[k]}
 $('#minfo').textContent=`Nejníž může být ${GZMIN} cm, to je polovina výšky stěny. K pravé zdi zbývá ${Math.floor(CE*100-GS-mrizka.x)} cm.`+zp(mrizka);
 $('#kamna').innerHTML=tl('data-kv="1"','Zobrazená',kamna.videt)+tl('data-kv="0"','Skrytá',!kamna.videt);$('#ohen').innerHTML=tl('data-oh="1"','Hoří',kamna.ohen)+tl('data-oh="0"','Zhasnutý',!kamna.ohen);$('#polinka').innerHTML=tl('data-po="1"','Zobrazená',kamna.polinka)+tl('data-po="0"','Skrytá',!kamna.polinka);
 for(const[r,n,q,k]of[['#dvr','#dvn',dvirka,'uhel'],['#popr','#popn',popelnik,'ven']])for(const e of[$(r),$(n)])if(document.activeElement!==e||e.type==='range')e.value=q[k];
 $('#kminfo').textContent=(zp(kamna)+zp(dvirka)+zp(popelnik)).trim();
 $('#pilir').innerHTML=tl('data-pv="1"','Zobrazený',pilir.videt)+tl('data-pv="0"','Skrytý',!pilir.videt);$('#trubka').innerHTML=Object.entries(BT).map(([n,h])=>tl(`data-tb="${h}"`,`<i style="background:${h==='plech'?'#c4c3bf':h}"></i>${n}`,pilir.trubka===h)).join('');if(document.activeElement!==$('#trv'))$('#trv').value=pilir.trubka==='plech'?'#c4c3bf':pilir.trubka;$('#plinfo').textContent=zp(pilir).trim();
 $('#desky').innerHTML=tl('data-d="1"','Zobrazené',stropV.desky)+tl('data-d="0"','Skryté',!stropV.desky);{const t=tramy[tvyb],n=tramy.filter(q=>q.videt).length;$('#tvyber').innerHTML=tramy.map((q,i)=>tl(`data-i="${i}"`,`T${q.id}`,i===tvyb)).join('');$('#tnazev').textContent=`Trám T${t.id}: ${t.nazev}`;$('#tramy').innerHTML=tl('data-r="1"','Zobrazený',t.videt)+tl('data-r="0"','Skrytý',!t.videt);$('#tvse').innerHTML=tl('data-a="1"','Zobrazené',n===4)+tl('data-a="0"','Skryté',n===0)}
 $('#rbarva').innerHTML=tl('data-e="lak"','<i style="background:#5d3c25"></i>Lakovaná',tramyB.barva==='lak')+Object.entries(BARVY).filter(([n])=>n!=='Jako trámy').map(([n,h])=>tl(`data-e="${h}"`,`<i style="background:${h}"></i>${n}`,tramyB.barva===h)).join('');if(document.activeElement!==$('#rv'))$('#rv').value=tramyB.barva==='lak'?'#5d3c25':tramyB.barva;
 $('#dbn').textContent=strop==='palubky'?'Barva palubek':'Barva starého dřeva';$('#dbarva').innerHTML=Object.entries(BARVY).map(([n,h])=>tl(`data-db="${h}"`,`<i style="background:${h}"></i>${n}`,deskyB[strop].barva===h)).join('');if(document.activeElement!==$('#bv'))$('#bv').value=deskyB[strop].barva;
 $('#zaber').innerHTML=Object.entries(ZABERY).map(([k,[n]])=>tl(`data-zaber="${k}"`,n,zaber===k)).join('');
 $('#strop').innerHTML=tl('data-s="drevo"','Staré dřevo',strop==='drevo')+tl('data-s="palubky"','Palubky',strop==='palubky')}
const vse=()=>{umisti();if(!tah)uhni();panel();for(const k of document.querySelectorAll('#panel .k[data-id]')){if(!SKUP[k.dataset.id])continue;const z=zapnuta(k.dataset.id);if(z)delete pamet[k.dataset.id];k.classList.toggle('vyp',!z);k.querySelector('.zap input').checked=z}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,l=lampy[vyb];if(d.kap){kapPrepni(!kapatko);kapZprava=''}else if(/^(barva|h|g|f|o|db|vsem)$/.test(Object.keys(d)[0]))kapZprava='';if(d.vsem)obarvi(d.vsem);if(d.db)deskyB[strop].barva=d.db;if([d.v,d.c,d.q,d.t,d.m,d.j,d.k,d.d,d.r,d.u,d.x,d.y,d.kv,d.pv].includes('1')){const id=b.closest('.k')?.dataset.id;if(id&&pamet[id])zapni(id)}if(d.l)vyb=+d.l;if(d.v)vid(l,d.v==='1');if(d.b)zmen(l,{banka:d.b==='1'});if(d.z)zmen(l,d.z==='eglo'?{zarovka:d.z,banka:false}:{zarovka:d.z});if(d.s)strop=d.s;if(d.d)stropV.desky=d.d==='1';if(d.i)tvyb=+d.i;if(d.r)tramy[tvyb].videt=d.r==='1';if(d.a)for(const t of tramy)t.videt=d.a==='1';if(d.q)vid(lavice,d.q==='1');if(d.h)lavice.barva=d.h;if(d.t)vid(stul,d.t==='1');if(d.g)stul.barva=d.g;if(d.n)zvyb=+d.n;if(d.m)vid(zidle[zvyb],d.m==='1');if(d.f)zidleB.barva=d.f;if(d.j)vid(sud,d.j==='1');if(d.k)vid(naraz,d.k==='1');if(d.y)vid(mrizka,d.y==='1');if(d.w)naraz.hadice=d.w==='1';if(d.kv)vid(kamna,d.kv==='1');if(d.oh)kamna.ohen=d.oh==='1';if(d.po)kamna.polinka=d.po==='1';if(d.pv)vid(pilir,d.pv==='1');if(d.tb)pilir.trubka=d.tb;if(d.p==='lavice')kLavici();if(d.p==='vycep')kVycepu();if(d.u)vid(stolek,d.u==='1');if(d.o)stolek.barva=d.o;if(d.x)vid(vycep,d.x==='1');if(d.e)tramyB.barva=d.e;if(d.c)vid(clovek,d.c==='1');if(d.p==='pod'){const o=osa(l);clovek.videt=true;nastav(oPostava,{x:Math.round(o[0]),y:o[1]},[]);const nizko=l.videt&&l.top-vyska(l)<POST()-.5;narazil=null;const b=usad(oPostava);if(b&&nizko)narazil=l}if(d.p==='celek')celek();if(d.p==='blizko')zblizka();if(d.p==='postava'){if(!clovek.videt)vid(clovek,true);uPostavy()}if(d.zaber){zaber=d.zaber;pomer();kresli()}const q=b.outerHTML.match(/data-[a-z]+="[^"]*"/);vse();if(q&&!d.p){const n=document.querySelector(`button[${q[0]}]`);n&&n.focus({preventScroll:true})}});
/* posuvníky a čísla: [prvek, předmět, co se mění]; číslo i posuvník jedou k cíli a zastaví se o překážku */
const POSUV={o:[()=>lampy[vyb],'od'],x:[()=>clovek,'x'],y:[()=>clovek,'y'],vy:[()=>clovek,'v'],l:[()=>lavice,'od'],sx:[()=>stul,'x'],sy:[()=>stul,'od'],zy:[()=>zidle[zvyb],'y'],zx:[()=>zidle[zvyb],'ven'],tx:[()=>stolek,'x'],ty:[()=>stolek,'y'],px:[()=>vycep,'chx','x'],py:[()=>vycep,'chy','y'],pu:[()=>vycep,'uhel'],kx:[()=>sud,'x'],ky:[()=>sud,'y'],mx:[()=>mrizka,'x'],mz:[()=>mrizka,'z'],dv:[()=>dvirka,'uhel'],pop:[()=>popelnik,'ven'],v:[()=>lampy[vyb],'top']};
for(const[id,[kdo,k,uk=k]]of Object.entries(POSUV))for(const e of[$(`#${id}r`),$(`#${id}n`)]){const ted=()=>id==='v'?spodek(kdo()):kdo()[uk];
 e.addEventListener(e.type==='range'?'input':'change',()=>{const d=kdo(),v=e.value;if(d===vycep&&k!=='uhel'){vycep.chx=vycep.x;vycep.chy=vycep.y}if(v!==''&&!isNaN(v))jed(OB(d),{[k]:id==='v'?meze(v,+e.min,+e.max)+Math.ceil(vyska(d)-1e-6):+v});vse();e.value=ted()});
 /* dvojklik vrátí hodnotu, se kterou se stránka načetla; u světel a židlí každému kusu tu jeho */
 e.title='Dvojklikem vrátíš výchozí hodnotu';e.addEventListener('dblclick',q=>{if(e.type==='number'&&q.offsetX>e.clientWidth-24)return;const d=kdo(),i=Object.values(RES).flat().indexOf(d);prenes(OB(d),{[k]:Object.values(VYCH).flat()[i][k]});vse();e.value=ted()})}      // šipky u čísla jen krokují
$('#trv').addEventListener('input',e=>{pilir.trubka=e.target.value;vse()});
$('#rv').addEventListener('input',e=>{tramyB.barva=e.target.value;vse()});
$('#tv').addEventListener('input',e=>{stolek.barva=e.target.value;kapZprava='';vse()});
$('#zv').addEventListener('input',e=>{zidleB.barva=e.target.value;kapZprava='';vse()});
$('#sv').addEventListener('input',e=>{stul.barva=e.target.value;kapZprava='';vse()});
$('#bv').addEventListener('input',e=>{deskyB[strop].barva=e.target.value;kapZprava='';vse()});$('#vv').addEventListener('input',e=>{obarvi(e.target.value);kapZprava='';vse()});
$('#lv').addEventListener('input',e=>{lavice.barva=e.target.value;kapZprava='';vse()});
/* přetažení postavy po podlaze: chodidla sledují myš */
const paprsek=e=>{const r=platno.getBoundingClientRect(),q=new THREE.Raycaster();q.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),K);return q};
/* ---- tažení myší i prstem: chytí se všechno, co jde posunout posuvníkem. smery = kterým směrem předmět jezdí: x napříč, y podél místnosti, z nahoru; výčep se natáčí */
const PO_ZDI=(()=>{const x=C[0]-DD[0],y=C[1]-DD[1],l=Math.hypot(x,y);return[x/l,y/l,0]})(),podel=l=>l.zed==='leva'?[0,1,0]:l.zed==='celni'?[1,0,0]:PO_ZDI;
const stred=(x,y)=>[x,y,0],TAH={
 postava:{k:['x','y'],kotva:()=>stred(clovek.x,clovek.y)},sud:{k:['x','y'],kotva:()=>stred(sud.x+KS/2,sud.y+KS/2)},stolek:{k:['x','y'],kotva:()=>stred(stolek.x+TS/2,stolek.y+TH/2)},stul:{k:['x','od'],kotva:()=>stred(stul.x+SS/2,stul.od+SL/2)},
 lavice:{k:[null,'od'],kotva:()=>stred(LH/2,lavice.od+LD/2)},zidle:{k:[null,'y'],kotva:q=>stred(stul.x+ZX+q.ven+ZH/2,q.y+ZS/2)},svetla:{k:['od','top'],zed:1,kotva:l=>[...osa(l),l.top-13]},mrizka:{k:['x','z'],zed:1,kotva:()=>[mrizka.x+GS/2,LV*100,mrizka.z+GS/2]},vycep:{otoc:1}};
const cil=o=>o.id!=='narazec'?o:podStolkem()?OB(sud):null,smery=(o,t)=>t.zed?[podel(o.data),[0,0,1]]:[[1,0,0],[0,1,0]].filter((_,i)=>t.k[i]),naScene=(x,y,z)=>sv(x/100,y/100,z/100+.04),naPlatne=v=>{const r=platno.getBoundingClientRect(),n=v.project(K);return[r.left+(n.x+1)/2*r.width,r.top+(1-n.y)/2*r.height]};
/* co je pod myší: stejné tvary jako pro kolize, takže kurzor vždycky říká pravdu */
function podMysi(e){srovnejVse();const{origin:a,direction:d}=paprsek(e).ray,h=zasah(VZ.filter(o=>o.id!=='zed'),[a.x*100,-a.z*100,(a.y-.04)*100],[d.x,-d.z,d.y]);const o=h&&cil(h[0]);return o&&TAH[o.id]?o:null}
/* kurzor: šipky ve směru, kterým se předmět na obrazovce opravdu pohne; výčep má otočnou šipku */
const KURZORY=new Map(),kurzor=(k,telo,nahrada)=>{if(!KURZORY.has(k)){const c=(b,w)=>`<g stroke="${b}" stroke-width="${w}">${telo}</g>`;KURZORY.set(k,`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36" fill="none" stroke-linecap="round" stroke-linejoin="round">${c('#fff',6)}${c('#1b1410',2.6)}</svg>`)}") 18 18, ${nahrada}`)}return KURZORY.get(k)};
const sipka=u=>`<path transform="rotate(${u} 18 18)" d="M4 18H32M9 13 4 18l5 5M27 13l5 5-5 5"/>`;
function kurzorPro(o){const t=TAH[o.id];if(t.otoc){/* oblouk kolem svislé osy, jak ho vidí kamera: shora kulatý, z výšky očí skoro plochý, zespodu obrácený */
  const[x,y]=bodV(0,0),v=naScene(x,y,TV+18).sub(K.position),e=Math.round(Math.asin(-v.y/v.length())*36/Math.PI)*5,q=Math.sin(e*Math.PI/180),h=13*(Math.abs(q)<.3?(q<0?-.3:.3):q),B=u=>[18+13.5*Math.sin(u),18+h*(Math.cos(u)-.35)],P=Array.from({length:19},(_,i)=>B((-105+i*210/18)*Math.PI/180)),f=q=>q.map(n=>n.toFixed(1)).join(' ');
  const hrot=(k,z)=>{const a=Math.atan2(z[1]-k[1],z[0]-k[0]),r=d=>f([k[0]+6*Math.cos(a+d),k[1]+6*Math.sin(a+d)]);return`<path d="M${r(.65)}L${f(k)}L${r(-.65)}"/>`};return kurzor('otoc'+e,`<path d="M${P.map(f).join('L')}"/>${hrot(P[0],P[3])}${hrot(P[18],P[15])}`,'ew-resize')}
 const p=t.kotva(o.data),a=naPlatne(naScene(...p)),u=smery(o,t).map(d=>{const b=naPlatne(naScene(p[0]+d[0]*8,p[1]+d[1]*8,p[2]+d[2]*8));return((Math.round(Math.atan2(b[1]-a[1],b[0]-a[0])*36/Math.PI)*5)%180+180)%180});
 if(u.length>1){const r=((u[1]-u[0])%180+180)%180;if(r<40)u[1]=u[0]+40;else if(r>140)u[1]=u[0]-40}      // aby šlo oba směry rozeznat i při pohledu skoro z boku
 return kurzor(u.join(),u.map(sipka).join(''),u.length>1?'move':'ew-resize')}
const podlaha=new THREE.Plane(new THREE.Vector3(0,1,0),-.04);let tah=null;
platno.addEventListener('pointerdown',e=>{if(e.button||tah||kapatko||!e.isPrimary)return;const o=podMysi(e);if(!o)return;const t=TAH[o.id],d=o.data;tah={o,t,x:e.clientX,id:e.pointerId};if(o.id==='svetla')vyb=lampy.indexOf(d);if(o.id==='zidle')zvyb=zidle.indexOf(d);
 if(t.otoc)tah.u=d.uhel;else{const p=naScene(...t.kotva(d)),a=naPlatne(p.clone());tah.dx=a[0]-e.clientX;tah.dy=a[1]-e.clientY;tah.p=p;tah.z=t.k.map(k=>k?d[k]:0);const w=podel(d);tah.r=t.zed?new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(w[1],0,w[0]),p):podlaha}
 O.enabled=false;platno.setPointerCapture(e.pointerId);platno.style.cursor=kurzorPro(o);e.stopImmediatePropagation();vse()},true);
platno.addEventListener('pointermove',e=>{if(!tah||e.pointerId!==tah.id)return;const{o,t,z}=tah;if(t.otoc){jed(o,{uhel:tah.u+(e.clientX-tah.x)*.5});return vse()}
 const b=paprsek({clientX:e.clientX+tah.dx,clientY:e.clientY+tah.dy}).ray.intersectPlane(tah.r,new THREE.Vector3());if(!b||b.distanceTo(K.position)>12)return;b.sub(tah.p).multiplyScalar(100);const w=podel(o.data),h=t.zed?[b.x*w[0]-b.z*w[1],b.y]:[b.x,-b.z],c={};t.k.forEach((k,i)=>{if(k)c[k]=z[i]+h[i]});jed(o,c);vse()});
for(const t of['pointerup','pointercancel'])platno.addEventListener(t,e=>{if(tah&&e.pointerId===tah.id){tah=null;O.enabled=true;platno.style.cursor='';uhni();kresli()}});
let hled=0;platno.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch'||hled||kapatko)return;hled=1;requestAnimationFrame(()=>{hled=0;if(tah||kapatko)return;const o=podMysi(e);platno.style.cursor=o?kurzorPro(o):''})});
new ResizeObserver(()=>{const w=platno.clientWidth,h=platno.clientHeight;if(w&&h){R.setSize(w,h,false);pomer();R.render(S,K)}}).observe(platno);
/* ---- celá obrazovka: panel zmizí, zpátky klávesou Escape nebo stejnou ikonou. Kde to prohlížeč nedovolí, roztáhne se pohled aspoň přes celé okno */
{const obal=$('.s'),bt=$('#cela'),stav=z=>{obal.classList.toggle('plna',z);document.body.style.overflow=z?'hidden':'';const t=z?'Zpět z celé obrazovky':'Celá obrazovka';bt.title=t;bt.setAttribute('aria-label',t);$('#sipky').setAttribute('d',z?'M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7':'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7')};
 const zpet=()=>{if(document.fullscreenElement)document.exitFullscreen();stav(false)};
 bt.addEventListener('click',()=>{if(obal.classList.contains('plna'))return zpet();stav(true);try{obal.requestFullscreen?.()?.catch(()=>{})}catch(e){}});
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)stav(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&obal.classList.contains('plna'))zpet()})}
/* ---- uložení pohledu do obrázku PNG. Obrázek se skládá z dílů velkých jako plátno, proto ho neomezuje grafická karta, jen největší plátno, které prohlížeč zvládne.
   Kreslí se naráz, takže se oheň mezi díly nepohne. Kamera je kopie, pohled na stránce zůstane, jak je */
const foto={nas:0,zvolil:false,umi:{}};
/* název souboru podle data a času; stahni soubor pošle prohlížeči ke stažení a vrátí jeho název */
const nazevSouboru=pripona=>{const t=new Date(),d=v=>String(v).padStart(2,'0');return`zimni-mistnost-${t.getFullYear()}-${d(t.getMonth()+1)}-${d(t.getDate())}-${d(t.getHours())}${d(t.getMinutes())}${d(t.getSeconds())}.${pripona}`};
function stahni(b,pripona){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nazevSouboru(pripona);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return a.download}
const unese=(w,h)=>{const c=document.createElement('canvas');try{c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.fillRect(w-1,h-1,1,1);return x.getImageData(w-1,h-1,1,1).data[3]===255}catch(e){return false}finally{c.width=c.height=0}};
const bezpecne=()=>(matchMedia('(pointer:coarse)').matches?16.7:(navigator.deviceMemory||8)<8?70:140)*1e6;   // kolik bodů obrázku se nabídne samo: mobil a tablet, slabší počítač, počítač
function vyfot(n){const w=platno.width,h=platno.height,c=document.createElement('canvas');c.width=w*n;c.height=h*n;const x=c.getContext('2d',{willReadFrequently:true}),k=K.clone();
 try{for(let j=0;j<n;j++)for(let i=0;i<n;i++){k.setViewOffset(w*n,h*n,i*w,j*h,w,h);R.render(S,k);if(R.getContext().isContextLost())throw Error('kontext');x.drawImage(platno,i*w,j*h)}}finally{R.render(S,K)}return c}
{const m=$('#fotom'),bt=$('#foto'),inf=$('#fotoi'),ul=$('#uloz'),cis=v=>v.toLocaleString('cs-CZ');let bezi=false;
 const nabidka=()=>{const w=platno.width,h=platno.height,kl=w+'x'+h;if(foto.kl!==kl){foto.kl=kl;for(const n of[2,4,8])foto.umi[n]=unese(w*n,h*n)}
  const jde=[8,4,2].filter(n=>foto.umi[n]);if(!foto.zvolil||!foto.umi[foto.nas])foto.nas=jde.find(n=>w*n*h*n<=bezpecne())||jde.at(-1)||0;
  $('#kvalita').innerHTML=[2,4,8].map(n=>`<button type="button" data-nas="${n}" aria-pressed="${n===foto.nas}" ${foto.umi[n]&&!bezi?'':'disabled'}><span>${n}×</span><span>${cis(w*n)} × ${cis(h*n)}</span></button>`).join('');ul.disabled=bezi||!foto.nas};
 const otevri=z=>{m.hidden=!z;bt.setAttribute('aria-expanded',z);if(z){inf.textContent='';nabidka()}};
 bt.addEventListener('click',()=>otevri(m.hidden));
 m.addEventListener('click',e=>{const b=e.target.closest('[data-nas]');if(b){foto.nas=+b.dataset.nas;foto.zvolil=true;inf.textContent='';nabidka();$(`#kvalita [data-nas="${foto.nas}"]`).focus()}});
 document.addEventListener('pointerdown',e=>{if(!m.hidden&&!bezi&&!m.contains(e.target)&&!bt.contains(e.target))otevri(false)},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden&&!bezi){e.stopImmediatePropagation();otevri(false);bt.focus()}},true);
 new ResizeObserver(()=>{if(!m.hidden&&!bezi)nabidka()}).observe(platno);
 ul.addEventListener('click',async()=>{if(bezi)return;nabidka();const n=foto.nas;if(!n)return;bezi=true;nabidka();inf.textContent='Generuji obrázek, chvilku to potrvá.';let c;
  try{await new Promise(r=>setTimeout(r,60));c=vyfot(n);const w=c.width,h=c.height,b=await new Promise(r=>c.toBlob(r,'image/png'));if(!b)throw Error('png');
   stahni(b,'png');
   inf.textContent=`Hotovo, ${cis(w)} × ${cis(h)} bodů.`}
  catch(e){inf.textContent='Obrázek se nepovedlo uložit, zkus nižší kvalitu.'}
  finally{if(c)c.width=c.height=0;bezi=false;nabidka();kresli()}})}
/* ---- panel: skupiny jdou sbalit a rozbalit, klik na předmět v místnosti skočí na jeho skupinu */
const holy=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),SLOVA={barva:'dřeva nábytek dřevo obarvit kapátko společná',svetla:'světlo lampa lampy svítidlo baňka žárovka oslo eglo',postava:'člověk chlap osoba výška velikost',lavice:'nábytek dřevo barva sezení',stul:'stolu nábytek dřevo barva deska',zidle:'židlí nábytek dřevo barva sezení',stolek:'stolku výčep nábytek dřevo barva deska',vycep:'výčepu lindr pygmy pivo kohout pípa chlazení',sud:'sudu keg bečka pivo padesátka nerez',narazec:'naražeče naražení hadice pivo plyn páka',kamna:'kamen krb krbová oheň plameny polínka dřevo dvířka popelník sklo blist topení trubka',pilir:'pilíře komín cihly trubka kouřovod roura krb',mrizka:'mřížky větrací ventilační větrání ventilátor nerez haco nvm otvor',strop:'desky trámy palubky staré dřevo prkna'},karty={};
for(const k of document.querySelectorAll('#panel .k:not(#konf)')){const h=k.querySelector('h1,h2'),n=h.textContent,id=holy(n).split(' ')[0],t=document.createElement('div'),bt=document.createElement('button');t.className='telo';t.id='telo-'+id;while(h.nextSibling)t.append(h.nextSibling);k.append(t);bt.type='button';bt.className='hl';bt.textContent=n;bt.setAttribute('aria-controls',t.id);k.dataset.id=id;const zp=document.createElement('label'),ch=document.createElement('input');zp.className='zap';zp.title='Zobrazit nebo skrýt celou skupinu';ch.type='checkbox';ch.checked=true;ch.setAttribute('aria-label',`${n}: zobrazit celou skupinu`);zp.append(ch);ch.addEventListener('change',()=>{ch.checked?zapni(id):vypni(id);vse()});const hr=document.createElement('div');hr.className='hr';h.replaceWith(hr);const rs=document.createElement('button');rs.type='button';rs.className='res';rs.title='Vrátit celou skupinu na výchozí hodnoty';rs.setAttribute('aria-label',`${n}: vrátit celou skupinu na výchozí hodnoty`);rs.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/></svg>';rs.addEventListener('click',()=>{resetuj(id);vse()});hr.append(...(SKUP[id]?[zp]:[]),rs,h);h.style.cssText='flex:1;display:flex;min-width:0';h.replaceChildren(bt);
 const c=karty[id]={k,slova:holy(n+' '+SLOVA[id]).split(/\s+/),otevri:o=>{t.hidden=!o;bt.setAttribute('aria-expanded',o)}};c.otevri(false);bt.addEventListener('click',()=>c.otevri(t.hidden))}
/* hledání: stačí začátek slova, na háčky, čárky a velikost písmen se nehledí; jediná nalezená skupina se rovnou rozbalí */
const pole=$('#hledej');
function filtr(){const h=holy(pole.value).split(/\s+/).filter(Boolean),n=Object.values(karty).filter(c=>{const ok=h.every(t=>c.slova.some(x=>x.startsWith(t)));c.k.hidden=!ok;return ok});for(const q of document.querySelectorAll('.sek'))q.hidden=!q.querySelector('.k:not([hidden])');$('#nic').hidden=n.length>0;if(h.length&&n.length===1)n[0].otevri(true)}
pole.addEventListener('input',filtr);pole.addEventListener('keydown',e=>{if(e.key==='Escape'&&pole.value){pole.value='';filtr();e.preventDefault()}});
function skoc(id){const c=karty[id];if(c.k.hidden){pole.value='';filtr()}c.otevri(true);for(const x of Object.values(karty))x.k.classList.toggle('sviti',x===c);clearTimeout(skoc.t);skoc.t=setTimeout(()=>c.k.classList.remove('sviti'),1600);if(!$('.s').classList.contains('plna'))c.k.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
/* ---- uložení a načtení celého nastavení (soubor JSON). Každý řádek KONF je jedna hodnota: [cesta v souboru, předmět, vlastnost, kontrola]. Nový předmět nebo ovladač stačí přidat sem.
   Co v souboru chybí, dostane výchozí hodnotu; když hodnota nesedí, soubor se nenačte celý. Místo kamery se neukládá, jen záběr */
const KONF=(()=>{const cislo=(id,k)=>v=>Number.isFinite(v)?meze(v,...MEZE[id][k]):undefined,ano=v=>typeof v==='boolean'?v:undefined,barvy=(...m)=>v=>m.includes(v)||typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:undefined,jedno=(...m)=>v=>m.includes(v)?v:undefined,b=barvy(),r=[];
 const cisla=(c,o,id,...k)=>{for(const q of k){const[n,p=n]=[].concat(q);r.push([c+'.'+n,o,p,cislo(id,p)])}},vidi=(c,o)=>r.push([c+'.videt',o,'videt',ano]);
 r.push(['zaber',{get zaber(){return zaber},set zaber(v){zaber=v}},'zaber',jedno(...Object.keys(ZABERY))]);
 vidi('postava',clovek);cisla('postava',clovek,'postava',['vyska','v'],'x','y');r.push(['postava.natoceni',{get uhel(){return Math.round(clovek.uhel*180/Math.PI)},set uhel(v){clovek.uhel=v*Math.PI/180}},'uhel',jedno(0,90,-90)]);
 for(const l of lampy){const c='svetla.'+l.id;vidi(c,l);cisla(c,l,'svetla','od','top');r.push([c+'.banka',l,'banka',ano],[c+'.zarovka',l,'zarovka',jedno(...Object.keys(Z))])}
 vidi('lavice',lavice);cisla('lavice',lavice,'lavice','od');r.push(['lavice.barva',lavice,'barva',b]);
 vidi('stul',stul);cisla('stul',stul,'stul','x','od');r.push(['stul.barva',stul,'barva',b],['zidle.barva',zidleB,'barva',b]);
 for(const q of zidle){vidi('zidle.'+q.id,q);cisla('zidle.'+q.id,q,'zidle',['od','y'],['vysunuti','ven'])}
 vidi('stolek',stolek);cisla('stolek',stolek,'stolek','x','y');r.push(['stolek.barva',stolek,'barva',b]);
 vidi('vycep',vycep);cisla('vycep',vycep,'vycep',['x','chx'],['y','chy'],['natoceni','uhel']);
 vidi('sud',sud);cisla('sud',sud,'sud','x','y');vidi('narazec',naraz);r.push(['narazec.hadice',naraz,'hadice',ano]);
 vidi('mrizka',mrizka);cisla('mrizka',mrizka,'mrizka','x','z');
 vidi('kamna',kamna);r.push(['kamna.ohen',kamna,'ohen',ano],['kamna.polinka',kamna,'polinka',ano]);cisla('kamna',dvirka,'dvirka',['dvirka','uhel']);cisla('kamna',popelnik,'popelnik',['popelnik','ven']);
 vidi('pilir',pilir);r.push(['pilir.trubka',pilir,'trubka',barvy('plech')]);
 r.push(['strop.desky.videt',stropV,'desky',ano],['strop.desky.druh',DRUHStropu,'druh',jedno(...Object.keys(deskyB))]);for(const k in deskyB)r.push([`strop.desky.barva.${k}`,deskyB[k],'barva',b]);
 for(const t of tramy)vidi('strop.tramy.T'+t.id,t);r.push(['strop.tramy.barva',tramyB,'barva',barvy('lak')]);
 return r.map(([cesta,o,k,test])=>({cesta,o,k,test,vych:o[k]}))})();
/* skrytá skupina si pamatuje, co se má po zapnutí ukázat; ukládá se to pořadím kusů ve skupině. Co se překrývalo už při uložení, je v prekryvaSe a při načtení se neposouvá, aby se vrátilo přesně to, co bylo uložené */
const KVOLNU=()=>VZ.filter(o=>o.id!=='zed'&&o.id!=='tram'&&o.videt());
const slozKonf=()=>{const d={aplikace:'zimni-mistnost',verze:1,ulozeno:new Date().toISOString()};for(const{cesta,o,k}of KONF){const c=cesta.split('.'),p=c.pop();let q=d;for(const n of c)q=q[n]??={};q[p]=o[k]}
 const p=Object.entries(pamet).filter(([id,v])=>v.length&&!zapnuta(id));if(p.length)d.poZapnuti=Object.fromEntries(p.map(([id,v])=>[id,v.map(q=>SKUP[id].indexOf(q)+1)]));const k=KVOLNU().filter(o=>prekazka([o])).map(o=>o.jmeno());if(k.length)d.prekryvaSe=k;return d};
function nactiKonf(text){let d;const spatne=t=>{throw Error(t+' Nic se nezměnilo.')},objekt=q=>q!==null&&typeof q==='object'&&!Array.isArray(q);
 try{d=JSON.parse(text)}catch(e){spatne('Soubor nejde načíst, není to uložené nastavení.')}
 if(!objekt(d)||d.aplikace!=='zimni-mistnost')spatne('Soubor nejde načíst, není to nastavení téhle místnosti.');if(d.verze!==1)spatne('Soubor nejde načíst, je z jiné verze stránky.');
 const chybi=new Set(),nove=KONF.map(({cesta,o,test,vych})=>{let q=d;for(const n of cesta.split('.')){if(!objekt(q))spatne(`Soubor nejde načíst, nesedí v něm hodnota „${cesta}“.`);q=Object.hasOwn(q,n)?q[n]:undefined;if(q===undefined){chybi.add(o);return vych}}const v=test(q);if(v===undefined)spatne(`Soubor nejde načíst, nesedí v něm hodnota „${cesta}“.`);return v});
 KONF.forEach(({o,k},i)=>o[k]=nove[i]);for(const l of lampy)if(l.zarovka==='eglo')l.banka=false;
 for(const id in pamet)delete pamet[id];if(objekt(d.poZapnuti))for(const id in SKUP){const v=d.poZapnuti[id];if(Array.isArray(v))pamet[id]=SKUP[id].filter((_,i)=>v.includes(i+1))}
 srovnejVycep();zprava.clear();narazil=null;kapPrepni(false);kapZprava='';
 /* kdyby něco překáželo (třeba nový předmět, který v souboru ještě není), posune se to; nejdřív předměty, které v souboru chybí, úplně nakonec ty, co stojí napevno */
 const rad=o=>(o.osy?0:2)+(chybi.has(o.data)?0:1),jinde=[],skryte=[],znam=Array.isArray(d.prekryvaSe)?d.prekryvaSe:[];for(const o of KVOLNU().sort((a,b)=>rad(a)-rad(b)))if(o.videt()&&!znam.includes(o.jmeno())&&usad(o))(o.data.videt===false?skryte:jinde).push(o.jmeno());
 pomer();vse();return{jinde,skryte}}
{const inf=$('#konfi'),sb=$('#konfs');karty.konfigurace={k:$('#konf'),slova:holy('Konfigurace nastavení uložit uložení načíst načtení soubor json záloha').split(' '),otevri(){}};
 /* okno Uložit jako otevírá stránka sama, aby poznala, že se soubor opravdu zapsal; zpráva se ukáže až potom a po zrušení se neukáže nic. Kde to prohlížeč neumí nebo nedovolí, soubor se jen stáhne */
 $('#konfu').addEventListener('click',async()=>{const bt=$('#konfu'),b=new Blob([JSON.stringify(slozKonf(),null,2)],{type:'application/json'}),stazeni=()=>{inf.textContent=`Stahuje se soubor ${stahni(b,'json')}.`};inf.textContent='';if(typeof window.showSaveFilePicker!=='function')return stazeni();
  bt.disabled=true;try{let h;try{h=await window.showSaveFilePicker({suggestedName:nazevSouboru('json'),types:[{description:'Nastavení místnosti',accept:{'application/json':['.json']}}]})}catch(e){if(e.name==='AbortError')return;if(e.name==='SecurityError')return stazeni();throw e}
   const w=await h.createWritable();await w.write(b);await w.close();inf.textContent=`Uloženo do souboru ${h.name}.`}
  catch(e){inf.textContent='Soubor se nepodařilo uložit.'}finally{bt.disabled=false}});
 $('#konfn').addEventListener('click',()=>sb.click());
 sb.addEventListener('change',async()=>{const f=sb.files[0];if(!f)return;try{const{jinde,skryte}=nactiKonf(await f.text());inf.textContent=`Načteno ze souboru ${f.name}.`+(jinde.length?` Na svém místě neměly volno a stojí na nejbližším volném: ${jinde.join(', ')}.`:'')+(skryte.length?` Nevešly se a jsou skryté: ${skryte.join(', ')}.`:'')}catch(e){inf.textContent=e.message}finally{sb.value=''}})}
let klik=null;addEventListener('pointerdown',e=>{klik=e.target===platno&&!e.button&&e.isPrimary?[e.clientX,e.clientY]:null},true);
addEventListener('pointerup',e=>{if(!klik||Math.hypot(e.clientX-klik[0],e.clientY-klik[1])>5)return;klik=null;
 if(kapatko){naber(podKapatkem(e));return vse()}
 const m=terce(),h=paprsek(e).intersectObjects([...m.keys(),...zdi],false)[0],v=h&&m.get(h.object);if(!v)return;const[g,n]=v;if(n==='svetla')vyb=lampy.indexOf(g.userData.l);if(n==='zidle')zvyb=zidle.indexOf(g.userData.z);if(TR.includes(h.object))tvyb=TR.indexOf(h.object);panel();skoc(n)});
/* viditelné díly v místnosti a skupina, ke které patří */
function terce(){const co=[[LG,'lavice'],[SG,'stul'],[PG,'postava'],[KG,'sud'],[NG,'narazec'],[HG,'narazec'],[TG,'stolek'],[VG,'vycep'],[GG,'mrizka'],...ZG.map(g=>[g,'zidle']),...uz.map(g=>[g,'svetla'])].filter(([g])=>g.visible),m=new Map();for(const[g,n]of co)for(const o of g.children)if(o.visible&&!o.userData.stin)m.set(o,[g,n]);for(const[g,n]of[[KMG,'kamna'],[PIG,'pilir']])g.traverseVisible(o=>{if(o.isMesh&&!o.userData.stin)m.set(o,[g,n])});for(const o of[oS,...TR])if(o.visible)m.set(o,[null,'strop']);return m}
/* na co přesně ukazuje kapátko: u světla rozliší lampu, baňku a žárovku, stíny na zdi přeskočí */
function podKapatkem(e){const m=terce(),h=paprsek(e).intersectObjects([...[...m.keys()].filter(o=>o.material?.map!==stin),...zdi,dlazba],false)[0],o=h?.object;if(!o)return null;if(zdi.includes(o))return'zed';if(o===dlazba)return'podlaha';if(o===oS)return'desky';if(TR.includes(o))return'tramy';const[g,n]=m.get(o);if(g===HG||o.userData.hadice)return'hadice';return n==='svetla'?{teleso:'lampa',banka:'banka'}[o.userData.v]||'zarovka':n}
addEventListener('keydown',e=>{if(e.key==='Escape'&&kapatko){kapPrepni(false);kapZprava='';vse()}});
$('#reset').addEventListener('click',srovnejPohled);
celek();vse();window.__t={foto,vyfot,slozKonf,nactiKonf,KONF,pamet,strop:()=>oS,podMysi,podKapatkem,podleTextury,DREVO,bodV,VZ,prekazka,narazi,jed:(d,c)=>{const b=jed(OB(d),c);vse();return b?b.jmeno():null},prenes:(d,c)=>{const b=prenes(OB(d),c);vse();return b?b.jmeno():null},vid:(d,o)=>{vid(d,o);vse()},zprava:d=>zprava.get(OB(d))||'',tramyB,stav:()=>JSON.stringify(RES),postava:PG,KG,vyber:()=>[vyb+1,zvyb+1],tramy,clovek,lavice,stul,zidle,sud,naraz,stolek,vycep,mrizka,kamna,dvirka,popelnik,pilir,KMG,PIG,R,S,vZaberu,GG,O,HG,TG,VG,NG,THREE,kLavici,K,oci:(x,y,z)=>{O.target.copy(sv(x,y,z));cilPred.copy(O.target);prani=akt=K.position.distanceTo(O.target);O.update();kresli()},postav:(p,c)=>postav(sv(...p),sv(...c)),volno:(x,y,z)=>{srovnejVse();return volno(sv(x,y,z+.04),PREK()).d},kde:()=>[K.position.x,-K.position.z,K.position.y,O.target.x,-O.target.z,O.target.y],zmenZaber:z=>{zaber=z;pomer();vse()},mer:()=>{S.updateMatrixWorld(true);const m=o=>{const b=new THREE.Box3();o.traverse(q=>{if(q.isMesh&&q.visible&&!q.material.map?.isCanvasTexture)b.expandByObject(q,true)});const v=b.getSize(new THREE.Vector3());return[v.x,v.z,v.y,b.min.y,b.max.y].map(a=>+(a*100).toFixed(1))};return{lampy:uz.map(m),postava:m(PG)}},bod:(x,y,z)=>{const v=sv(x,y,z).project(K),r=platno.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]},lampy,vse,celek,zblizka,set:i=>{vyb=i}};
