import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import D from './data.js';
const $=q=>document.querySelector(q),c=$('#p');let R;
try{R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})}catch(e){$('#chyba').hidden=false;throw e}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setClearColor(0xcfcac3);
const S=new THREE.Scene(),M=new THREE.Group();M.rotation.x=-Math.PI/2;S.add(M);
const sv=(x,y,z)=>new THREE.Vector3(x/100,z/100,-y/100),K=new THREE.PerspectiveCamera(36,1.6,.05,60),O=new OrbitControls(K,c);O.enableDamping=false;O.minDistance=.4;O.maxDistance=8;O.minAzimuthAngle=-.12;O.maxAzimuthAngle=Math.PI+.12;O.maxPolarAngle=1.62;
let w=0;const kresli=()=>{if(!w){w=1;requestAnimationFrame(()=>{w=0;R.render(S,K);koty()})}};O.addEventListener('change',kresli);
const TL=new THREE.TextureLoader(new THREE.LoadingManager(()=>{window.__hotovo=1;kresli()}));
const bin=(s,T)=>new T(Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer);
const T=(s,srgb)=>{const t=TL.load(s);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();return t};
/* barva lavice je jen násobek neutrální kresby, tvar ani suky se jí nemění */
const barva={value:new THREE.Color()};
const mater=(d,s)=>new THREE.ShaderMaterial({uniforms:{d:{value:T(d,1)},s:{value:T(s,0)},b:barva,lak:{value:0}},vertexShader:'varying vec2 u;varying vec3 n,p;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
fragmentShader:`uniform sampler2D d,s;uniform vec3 b;uniform float lak;varying vec2 u;varying vec3 n,p;void main(){vec3 k=texture2D(d,u).rgb;float g=dot(k,vec3(.33));float l=.97*pow(pow(texture2D(s,u).r,2.2)*1.6/1.3,.5);vec3 N=normalize(n),V=normalize(cameraPosition-p),L=normalize(vec3(2.2,2.6,-.2)-p);float h=pow(max(dot(reflect(-L,N),V),0.),14.)*(.35+.65*g)*l;float f=pow(1.-max(dot(N,V),0.),4.)*.5*l;
vec3 e=pow(b,vec3(1.+.55*(1.-g)));gl_FragColor=vec4(k*e*l*1.02+lak*h,1.);\n#include <colorspace_fragment>\n}`});
for(const i of[0,1]){const q=D.g[i],v=bin(q.v,Int16Array),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(v,x=>x/8000),3));g.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(bin(q.u,Uint16Array),x=>x/65535),2));g.setIndex(new THREE.BufferAttribute(bin(q.f,Uint32Array),1));g.computeVertexNormals();M.add(new THREE.Mesh(g,mater(D.dil[i],D.st[i])))}
/* neutrální podlaha a zeď, jen kvůli stínu */
const pl=(p,s,k,E)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat().map(x=>x/100),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{z:{value:new THREE.Color(0xcfcac3)},s:{value:T(s,0)},k:{value:new THREE.Color(k)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D s;uniform vec3 k,z;varying vec2 u;void main(){float l=pow(texture2D(s,u).r,2.2)*1.6;vec2 e=min(u,1.-u);float E='+E+';float o=smoothstep(0.,.15,E);gl_FragColor=vec4(mix(z,k*min(l*.86,1.),o),1.);\n#include <colorspace_fragment>\n}'});M.add(new THREE.Mesh(g,m))};
pl([[0,-80,0],[200,-80,0],[200,440,0],[0,440,0]],D.st[2],0xcfcac3,'min(1.-u.x,min(e.y*2.,1.))');pl([[0,440,0],[0,-80,0],[0,-80,170],[0,440,170]],D.st[3],0xcfcac3,'min(e.x*2.,1.-u.y)');
/* kóty */
const KO=[[[66,0,0],[66,360,0],'délka 360'],[[50,-14,0],[50,-14,45],'sedák 45'],[[0,380,95],[0,380,0],'celkem 95'],[[5,-14,45],[50,-14,45],'hloubka 45'],[[5,-14,45],[5,-14,95],'opěradlo 50']];
const svg=$('#k');let kot=false;
function koty(){if(!kot){svg.innerHTML='';return}const W=c.clientWidth,H=c.clientHeight;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);const P=a=>{const v=sv(...a).project(K);return[(v.x+1)/2*W,(1-v.y)/2*H,v.z]};svg.innerHTML=KO.map(([a,b,t])=>{const p=P(a),q=P(b);if(p[2]>1||q[2]>1)return'';const x=(p[0]+q[0])/2,y=(p[1]+q[1])/2,L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nx=-(q[1]-p[1])/L*6,ny=(q[0]-p[0])/L*6,s=t.length*8.4+14;return`<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}M${p[0]-nx} ${p[1]-ny}L${p[0]+nx} ${p[1]+ny}M${q[0]-nx} ${q[1]-ny}L${q[0]+nx} ${q[1]+ny}" stroke="#111" stroke-width="2"/><rect x="${x-s/2}" y="${y-13}" width="${s}" height="26" rx="5" fill="#fff"/><text x="${x}" y="${y+5}" text-anchor="middle">${t}</text>`}).join('')}
/* pohledy: pozice, cíl */
const PO={cela:[[350,-140,172],[24,178,40],36],vzor:[[140,-193,132],[140,150,132],49.3],zbok:[[40,-420,75],[40,0,46],20],blizko:[[118,-30,96],[22,62,44],36],zespodu:[[175,40,28],[25,150,28],38]};
function pohled(n){const[a,b,f]=PO[n];K.clearViewOffset();K.fov=f;if(n==='vzor'){const H=c.clientHeight,W=c.clientWidth;K.setViewOffset(W,H,0,H*.027,W,H)}O.enabled=true;K.position.copy(sv(...a));O.target.copy(sv(...b));K.updateProjectionMatrix();O.update();kresli()}
const BA={'Bez barvy':'#ebd1a7','Medová':'#bd7a42','Ořech':'#8a5a37','Jako trámy':'#6d4529','Tmavě zelená':'#5c6f4c'};
const obarvi=h=>{barva.value.set(h);$('#v').value=h;document.querySelectorAll('[data-b]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b===h));kresli()};
$('#b').innerHTML=Object.entries(BA).map(([n,h])=>`<button type="button" data-b="${h}"><i style="background:${h}"></i>${n}</button>`).join('');
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.b)obarvi(b.dataset.b);if(b.dataset.p)pohled(b.dataset.p);if(b.id==='kb'){kot=!kot;b.setAttribute('aria-pressed',kot);kresli()}});
$('#v').addEventListener('input',e=>obarvi(e.target.value));
new ResizeObserver(()=>{const W=c.clientWidth,H=c.clientHeight;if(W&&H){R.setSize(W,H,false);K.aspect=W/H;K.updateProjectionMatrix();R.render(S,K);koty()}}).observe(c);
obarvi('#ebd1a7');pohled('cela');window.__t={K,O,pohled,obarvi,PO,koty:v=>{kot=v;kresli()}};
