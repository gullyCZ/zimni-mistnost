import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import D from './data.js';
import POS from './chlap.js';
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
let strop='drevo',vyb=0;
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
plocha([v3(A,0),v3(B,0),v3(B,H),v3(A,H)],U,zak('leva'));plocha([v3(B,0),v3(C,0),v3(C,H),v3(B,H)],U,zak('celni'));plocha([v3(C,0),v3(DD,0),v3(DD,H),v3(C,H)],U,zak('prava'));
const uvp=[A,DD,C,B].map(k=>[k[0]/2.84,k[1]/4.03]);
plocha([A,DD,C,B].map(k=>v3(k,.04)),uvp,zak('podlaha'));
const mS={drevo:zak('drevo'),palubky:zak('palubky')};const oS=plocha([A,DD,C,B].map(k=>v3(k,2.30)),uvp,mS.drevo);
const bin=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
[0,.41,1.42,2.43].forEach((lx,i)=>{const b=D['b'+(i+1)],X=bin(b.X,Int16Array),Zz=bin(b.Z,Int16Array),y=bin(b.y,Int16Array),s=bin(b.s,Int16Array),sh=bin(b.sh,Uint8Array),p=[],u=[],c=[],ix=[];
 const ym=y[b.ny-1];for(let j=0;j<b.ny;j++)for(let k=0;k<b.ns;k++){const q=j*b.ns+k;p.push(X[q]/50000+lx+.08,y[j]/5000,Zz[q]/50000+2.22);u.push(s[k]/30000,y[j]/ym);const h=sh[q]/200;c.push(h,h,h);if(j&&k)ix.push(q,q-1,q-b.ns-1,q,q-b.ns-1,q-b.ns)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);
 M.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex('t'+(i+1)),vertexColors:true,side:THREE.DoubleSide})))});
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
const clovek={videt:true,x:200,y:200},POST=188;   // cm, nejvyšší člověk (184 cm naboso) v botách a s vlasy
const PG=new THREE.Group();M.add(PG);
{for(const q of Object.values(POS)){const g=new THREE.BufferGeometry(),t=TL.load(q.t,kresli);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();
  g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(bin(q.v,Int16Array),x=>x/15000),3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(bin(q.n,Int8Array),x=>x/126),3));g.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(bin(q.u,Uint16Array),x=>x/65535),2));g.setIndex(new THREE.BufferAttribute(bin(q.i,Uint16Array),1));
  PG.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,color:new THREE.Color(1.4,1.4,1.4),roughness:q.r,metalness:0,side:THREE.DoubleSide,alphaTest:q.a?.5:0})))}
 const o=new THREE.Mesh(new THREE.PlaneGeometry(.75,.55),new THREE.MeshBasicMaterial({map:stin,transparent:true,opacity:.6,depthWrite:false}));o.position.z=.003;o.userData.stin=1;PG.add(o);PG.traverse(q=>q.frustumCulled=false)}
const sirka=y=>284-4*(403-y)/403;                      // vnitřní šířka místnosti v dané vzdálenosti od zadní zdi
function mezeX(){clovek.y=meze(clovek.y,28,375);clovek.x=meze(clovek.x,18,Math.floor(sirka(clovek.y))-18)}
function postava(){mezeX();PG.visible=clovek.videt;PG.position.set(clovek.x/100,clovek.y/100,.04);const v=sirka(clovek.y)-clovek.x;PG.rotation.z=clovek.x<36?Math.PI/2:v<36?-Math.PI/2:0}
const osa=l=>l.zed==='leva'?[16,l.od]:[sirka(l.od)-16,l.od];   // střed lampy v půdorysu
function podLampou(){let t='';for(const l of lampy){if(!l.videt)continue;const o=osa(l),d=Math.hypot(o[0]-clovek.x,o[1]-clovek.y);if(d<20){const m=Math.floor(l.top-vyska(l)-POST+1e-6);t=m>=0?`Hlava je pod světlem ${l.id}, zbývá ${m} cm.`:`Pozor, hlavou narazí do světla ${l.id}, chybí ${-m} cm.`}}return t||'Hlava není pod žádným světlem.'}
function umisti(){postava();lampy.forEach((l,i)=>{const g=uz[i];g.visible=l.videt;const s=l.od/100,z=l.top/100+.04-.265;
 if(l.zed==='leva'){g.position.set(0,s,z);g.rotation.z=0}else{const t=(PR-s)/PR;g.position.set(C[0]+(DD[0]-C[0])*t,C[1]+(DD[1]-C[1])*t,z);g.rotation.z=Math.atan2(C[0]-DD[0],-(C[1]-DD[1]))}
 g.children.forEach(o=>{const v=o.userData.v;o.visible=v==='teleso'||(v==='banka'?l.banka:v===l.zarovka)})});oS.material=mS[strop];kresli()}
/* ---- pohledy */
function celek(){K.position.copy(sv(1.4,-1.5,1.36));O.target.copy(sv(1.4,2,1.36));K.setViewOffset(1800,1200,0,32,1800,1200);O.update();kresli()}
function zblizka(){const l=lampy[vyb],s=l.od/100,z=l.top/100+.04-.13,L=l.zed==='leva';K.clearViewOffset();const x=L?.14:2.68;K.position.copy(sv(L?.80:2.02,s-.46,z-.18));O.target.copy(sv(x,s,z));O.update();kresli()}
function uPostavy(){K.clearViewOffset();const x=clovek.x/100,y=clovek.y/100,s=x<1.4?1:-1;K.position.copy(sv(Math.min(2.6,Math.max(.2,x+s*1.25)),y-1.45,1.62));O.target.copy(sv(x,y,1.50));O.update();kresli()}
/* ---- ovládání */
const tl=(d,t,on,dis)=>`<button type="button" ${d} aria-pressed="${on}" ${dis?'disabled':''}>${t}</button>`;
function panel(){const l=lampy[vyb],m=Math.floor(TOPMAX-vyska(l)+1e-6),n=Math.floor(TOPMIN-vyska(l)+1e-6),v=spodek(l);
 $('#vyber').innerHTML=lampy.map((q,i)=>tl(`data-l="${i}"`,`${q.id}`,i===vyb)).join('');$('#nazev').textContent=`Světlo ${l.id}: ${l.nazev}`;
 $('#videt').innerHTML=tl('data-v="1"','Zobrazená',l.videt)+tl('data-v="0"','Skrytá',!l.videt);
 $('#banka').innerHTML=tl('data-b="1"','Nasazená',l.banka,l.zarovka==='eglo')+tl('data-b="0"','Sundaná',!l.banka);
 $('#zarovka').innerHTML=Object.entries(Z).map(([k,t])=>tl(`data-z="${k}"`,t,l.zarovka===k)).join('');
 for(const e of[$('#vr'),$('#vn')]){e.min=n;e.max=m;if(document.activeElement!==e||e.type==='range')e.value=v}for(const e of[$('#or'),$('#on')])if(document.activeElement!==e||e.type==='range')e.value=l.od;
 const z=v-POST;$('#info').textContent=(z>=0?`Nad postavou (${POST} cm v botách a s vlasy) zbývá ${z} cm.`:`Je o ${-z} cm níž než hlava postavy (${POST} cm v botách a s vlasy).`)+(l.zarovka==='eglo'?' EGLO je na baňku moc dlouhá, proto je baňka sundaná.':'');
 $('#postava').innerHTML=tl('data-c="1"','Zobrazená',clovek.videt)+tl('data-c="0"','Skrytá',!clovek.videt);
 for(const[r,n,k]of[['#xr','#xn','x'],['#yr','#yn','y']])for(const e of[$(r),$(n)]){if(k==='x')e.max=Math.floor(sirka(clovek.y))-18;if(document.activeElement!==e||e.type==='range')e.value=clovek[k]}
 $('#cinfo').textContent=clovek.videt?podLampou():'';
 $('#strop').innerHTML=tl('data-s="drevo"','Staré dřevo',strop==='drevo')+tl('data-s="palubky"','Palubky',strop==='palubky')}
const vse=()=>{umisti();panel()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,l=lampy[vyb];if(d.l)vyb=+d.l;if(d.v)l.videt=d.v==='1';if(d.b)l.banka=d.b==='1';if(d.z){l.zarovka=d.z;if(d.z==='eglo')l.banka=false}if(d.s)strop=d.s;if(d.c)clovek.videt=d.c==='1';if(d.p==='pod'){const o=osa(l);clovek.videt=true;clovek.x=Math.round(o[0]);clovek.y=o[1]}if(d.p==='celek')celek();if(d.p==='blizko')zblizka();if(d.p==='postava')uPostavy();const q=b.outerHTML.match(/data-[a-z]="[^"]*"/);vse();if(q&&!d.p){const n=document.querySelector(`button[${q[0]}]`);n&&n.focus({preventScroll:true})}});
for(const e of[$('#vr'),$('#vn')])e.addEventListener(e.type==='range'?'input':'change',()=>{const l=lampy[vyb];if(e.value!==''&&!isNaN(e.value))l.top=meze(meze(e.value,+e.min,+e.max)+Math.ceil(vyska(l)-1e-6),TOPMIN,TOPMAX);vse();e.value=spodek(l)});
for(const e of[$('#or'),$('#on')])e.addEventListener(e.type==='range'?'input':'change',()=>{const l=lampy[vyb];if(e.value!==''&&!isNaN(e.value))l.od=meze(e.value,15,385);vse();e.value=l.od});
for(const[r,n,k]of[['#xr','#xn','x'],['#yr','#yn','y']])for(const e of[$(r),$(n)])e.addEventListener(e.type==='range'?'input':'change',()=>{if(e.value!==''&&!isNaN(e.value))clovek[k]=+e.value;vse();e.value=clovek[k]});
/* přetažení postavy po podlaze: chodidla sledují myš */
const paprsek=e=>{const r=platno.getBoundingClientRect(),q=new THREE.Raycaster();q.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),K);return q};
let tah=null;platno.addEventListener('pointerdown',e=>{if(!clovek.videt||e.button)return;const q=paprsek(e),h=q.intersectObjects([...PG.children.filter(o=>!o.userData.stin),...uz.filter(g=>g.visible).flatMap(g=>g.children.filter(o=>o.visible))])[0];if(!h||h.object.parent!==PG)return;
 const r=platno.getBoundingClientRect(),n=sv(clovek.x/100,clovek.y/100,.04).project(K);tah={dx:r.left+(n.x+1)/2*r.width-e.clientX,dy:r.top+(1-n.y)/2*r.height-e.clientY};O.enabled=false;platno.setPointerCapture(e.pointerId);platno.style.cursor='grabbing';e.stopImmediatePropagation()},true);
const podlaha=new THREE.Plane(new THREE.Vector3(0,1,0),-.04);
platno.addEventListener('pointermove',e=>{if(!tah)return;const b=paprsek({clientX:e.clientX+tah.dx,clientY:e.clientY+tah.dy}).ray.intersectPlane(podlaha,new THREE.Vector3());if(!b)return;clovek.x=b.x*100;clovek.y=-b.z*100;vse()});
for(const t of['pointerup','pointercancel'])platno.addEventListener(t,()=>{if(tah){tah=null;O.enabled=true;platno.style.cursor=''}});
let st=null;platno.addEventListener('pointerdown',e=>st=[e.clientX,e.clientY]);platno.addEventListener('pointerup',e=>{if(!st||Math.hypot(e.clientX-st[0],e.clientY-st[1])>5)return;const r=platno.getBoundingClientRect(),q=new THREE.Raycaster();q.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),K);const h=q.intersectObjects(uz.filter(g=>g.visible).flatMap(g=>g.children.filter(o=>o.visible)))[0];if(h){vyb=lampy.indexOf(h.object.parent.userData.l);panel()}});
new ResizeObserver(()=>{const w=platno.clientWidth,h=platno.clientHeight;if(w&&h){R.setSize(w,h,false);K.aspect=w/h;K.updateProjectionMatrix();R.render(S,K)}}).observe(platno);
celek();vse();window.__t={clovek,K,oci:(x,y,z)=>{O.target.copy(sv(x,y,z));O.update();kresli()},mer:()=>{S.updateMatrixWorld(true);const m=o=>{const b=new THREE.Box3();o.traverse(q=>{if(q.isMesh&&q.visible&&!q.material.map?.isCanvasTexture)b.expandByObject(q,true)});const v=b.getSize(new THREE.Vector3());return[v.x,v.z,v.y,b.min.y,b.max.y].map(a=>+(a*100).toFixed(1))};return{lampy:uz.map(m),postava:m(PG)}},bod:(x,y,z)=>{const v=sv(x,y,z).project(K),r=platno.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]},lampy,vse,celek,zblizka,set:i=>{vyb=i}};
