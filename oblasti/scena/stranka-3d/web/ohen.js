/* Oheň v kamnech: polena, uhlíky, pohyblivé plameny a záře. Souřadnice v mm jako v kamna.js.
   Záře se nepočítá přes světla ve scéně, ale přímo v materiálech: ví, kde je otvor topeniště, a kde jsou
   právě dvířka a sklo, takže ven svítí jen tudy. Místnost zatím neosvětluje (to je úkol 14, světlo a tma). */
import * as THREE from 'three';
import {plameny} from './plameny.js';
import {BARVA} from './plamen-barva.js';
export function ohen(G,dv){                                                  // dv = skupina dvířek v souřadnicích zavřeného stavu
 const U={uCas:{value:0},uSila:{value:1},uM:{value:new THREE.Vector3(1,1,1)},uGi:{value:new THREE.Matrix4()},uDi:{value:new THREE.Matrix4()}};
 const FCE=`
uniform float uSila;uniform vec3 uM;uniform mat4 uGi,uDi;varying vec3 vOh;
float ohB(vec2 p,vec4 b,float m){vec2 a=smoothstep(b.xy-m,b.xy+m,p)*(1.-smoothstep(b.zw-m,b.zw+m,p));return a.x*a.y;}
float ohP(vec3 P,vec3 F){
 if(P.z<368.)return abs(P.x)<218.&&P.y>408.&&P.y<708.?1.:0.;
 vec3 c=mix(P,F,(369.-P.z)/(F.z-P.z));float m=ohB(c.xy,vec4(-141.,462.,141.,644.),4.);
 vec3 p=(uDi*vec4(P,1.)).xyz,f=(uDi*vec4(F,1.)).xyz;
 /* rovina uprostřed plechu dvířek: přesně v jejich líci (399) rozhodovalo zaokrouhlení a na dvířkách byla mřížka */
 if((p.z-397.75)*(f.z-397.75)<0.){c=mix(p,f,(397.75-p.z)/(f.z-p.z));m*=1.-ohB(c.xy,vec4(-149.,412.,149.,676.),2.)*(1.-.8*ohB(c.xy,vec4(-87.,470.,87.,620.),3.));}
 return m;}
vec3 ohZ(vec3 P,vec3 N){vec3 s=vec3(0.);
 for(int i=0;i<3;i++){vec3 F=i==0?vec3(-62.,515.,215.):i==1?vec3(4.,560.,170.):vec3(66.,505.,205.);float k=i==0?uM.x:i==1?uM.y:uM.z;
  vec3 L=F-P;float d=dot(L,L);s+=k*(max(dot(N,normalize(L)),0.)*.85+.15)*ohP(P,F)*15000./(d+9000.);}
 return s*vec3(1.,.42,.1)*uSila;}`;
 /* saze: šamot nahoře a v rozích černý, uprostřed vzadu vypálený, dole popel; dvířka zevnitř a okraj otvoru očouzené */
 const SAZE=`
float saH(vec3 p){p=fract(p*.3183+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float saN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(saH(i),saH(i+vec3(1,0,0)),f.x),mix(saH(i+vec3(0,1,0)),saH(i+vec3(1,1,0)),f.x),f.y),mix(mix(saH(i+vec3(0,0,1)),saH(i+vec3(1,0,1)),f.x),mix(saH(i+vec3(0,1,1)),saH(i+vec3(1,1,1)),f.x),f.y),f.z);}
float saF(vec3 p){return saN(p)*.5+saN(p*2.1+3.)*.28+saN(p*4.3+9.)*.15+saN(p*9.1)*.07;}
vec3 saSam(vec3 c,vec3 P){float n=saF(P/42.),m=saF(P/9.),a=smoothstep(.3,.62,saF(P/22.)),v=(P.y-440.)/200.;
 vec3 popel=mix(c*.14,vec3(.15,.143,.135)*(.55+.8*m),a*.8);
 /* bez teček a skvrn: uprostřed vypálená teplá plocha, k rohům a nahoru plynule do černé */
 vec3 cc=mix(c,vec3(.33,.225,.125),.75);float x=P.x/168.,y=(P.y-505.)/(P.y>505.?150.:120.),ven=sqrt(x*x+y*y)+(saF(P/95.)-.5)*.4+(saF(vec3(P.x/26.,P.y/170.,P.z/60.))-.5)*.22;
 float s=mix(.70+.29*smoothstep(470.,640.,P.y)+.12*(n-.5),smoothstep(.05,1.12,ven),1.-smoothstep(20.,120.,P.z));
 vec3 saze=mix(cc*vec3(.62,.5,.4)*(.92+.16*n),vec3(.0022,.0018,.0015),clamp(s,0.,.985));
 return mix(saze,popel,1.-step(441.5,P.y));}
vec3 saZadna(vec3 c,vec3 P){return c;}
vec3 saLak(vec3 c,vec3 P){vec3 p=(uDi*vec4(P,1.)).xyz;float n=saF(P/26.),s=0.;
 if(p.z<396.8&&p.z>372.&&abs(p.x)<147.&&p.y>414.&&p.y<674.)s=.5+.5*n;
 if(P.z<370.&&P.z>360.){vec2 d=max(vec2(abs(P.x)-141.,abs(P.y-553.)-91.),0.);s=max(s,(1.-smoothstep(0.,16.,length(d)+(n-.5)*16.))*.8);}
 return mix(c,vec3(.012,.01,.009),clamp(s,0.,.95));}`;
 const zare=(m,k=1,sa='')=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uGi;varying vec3 vOh;').replace('#include <project_vertex>','#include <project_vertex>\nvOh=(uGi*modelMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+FCE+(sa?SAZE:'')).replace('#include <map_fragment>','#include <map_fragment>'+(sa?`\ndiffuseColor.rgb=${sa}(diffuseColor.rgb,vOh);`:'')).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\nif(uSila>0.)totalEmissiveRadiance+=diffuseColor.rgb*${k.toFixed(2)}*ohZ(vOh,normalize(mat3(uGi)*inverseTransformDirection(normal,viewMatrix)));`)
    /* začouzený šamot se neleskne, jinak by černá byla šedá */
    .replace('#include <opaque_fragment>',(sa==='saSam'?'outgoingLight-=totalSpecular*.9;\n':'')+'#include <opaque_fragment>')};
  m.customProgramCacheKey=()=>'ohen'+k+sa;return m};
 let s=41;const nah=()=>(s=(s*16807)%2147483647)/2147483647;
 /* žhavost 0 až 1 na barvu: temně rudá, oranžová, žlutá */
 const ZAR=`
vec3 zhav(float x){x=clamp(x,0.,1.3);vec3 c=mix(vec3(0.),vec3(.30,.014,.001),smoothstep(.04,.28,x));c=mix(c,vec3(.95,.135,.01),smoothstep(.25,.55,x));c=mix(c,vec3(1.25,.42,.05),smoothstep(.5,.82,x));c=mix(c,vec3(1.6,.9,.32),smoothstep(.82,1.2,x));return 1.-exp(-1.25*c);}
vec2 kos(vec2 p){vec2 n=floor(p),f=fract(p);float a=9.,b=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),q=n+g;vec2 o=fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5);vec2 r=g+.5+(o-.5)*vec2(.34,.5)-f;float d=max(abs(r.x),abs(r.y))*.88+length(r)*.12;if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}
vec3 hrb(vec3 N,float h,float k){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-k*g);}`;
 const vloz=(m,klic,barva,zar)=>{const z=m.onBeforeCompile;m.onBeforeCompile=q=>{z&&z.call(m,q);Object.assign(q.uniforms,U);
   q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 pol;varying vec4 vPol;').replace('#include <project_vertex>','#include <project_vertex>\nvPol=pol;');
   q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vPol;uniform float uCas;').replace('void main() {',ZAR+'\nvoid main() {').replace('#include <map_fragment>','#include <map_fragment>\n'+barva).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=hrb(normal,vys,vysK);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nvec3 nG=normalize(mat3(uGi)*inverseTransformDirection(normalize(vNormal),viewMatrix));if(!gl_FrontFacing)nG=-nG;\n'+zar)};m.customProgramCacheKey=()=>klic;return m};
 const O=new THREE.Group();O.name='ohen';G.add(O);
 /* poleno: černé, popraskané do kostiček, na hranách popel, žhne zespodu a ve škvírách */
 const UHL=vloz(zare(new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0}),2.6,'saZadna'),'poleno',`
 vec2 q=vPol.xy/vec2(13.5,8.6);q+=vec2(saN(vOh/21.),saN(vOh/21.+7.))*1.15;q.x+=.5*step(1.,mod(floor(q.y),2.));vec2 k=kos(q);float sp=1.-smoothstep(.03,.24,k.y+.12*(saF(vOh/4.)-.5)),jem=saF(vOh/5.),vel=saF(vOh/31.+vPol.w);
 float kon=vPol.z,vys=(1.-kon)*(smoothstep(0.,.3,k.y)*1.7+jem*1.1)+kon*jem*1.4,vysK=1.;
 float pop=smoothstep(.42,.72,vel+.35*jem-.1)*smoothstep(.08,.22,k.y)*(.45+.9*jem);
 vec3 drv=mix(vec3(.0085,.0068,.0058),vec3(.085,.076,.067),pop*.5);drv*=1.-.88*sp;
 float okr=smoothstep(.72,1.,kon*length(vPol.xy));drv=mix(drv,mix(vec3(.0035,.003,.0028),vec3(.05,.044,.038)*jem*1.6,okr),step(.5,kon));
 diffuseColor.rgb=drv;`,`
 {float dole=smoothstep(.25,-.85,nG.y),tep=smoothstep(505.,452.,vOh.y),pul=.86+.2*sin(uCas*1.1+vel*17.)+.1*sin(uCas*2.7+vPol.w*3.);
 float t=(dole*(.35+.75*tep)+.22*smoothstep(.55,.8,vel))*(.25+.95*smoothstep(.25,.7,saF(vOh/13.+3.)));t*=mix(.52+.62*sp+.25*(1.-jem),1.,0.);t*=1.-.75*step(.5,kon);
 if(uSila>0.)totalEmissiveRadiance+=zhav(t*pul*1.12);}`);UHL.name='ohorele-drevo';
 const poleno=(a,b,r,tv,id)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),l=A.distanceTo(B),f=nah()*9,NS=44,NL=34,P=[],Q=[],I=[];
  const ob=(h,y)=>r*(1+.12*Math.cos(3*(h+tv))+.05*Math.cos(6*(h+tv)+1)+.04*Math.sin(h*5+f)+.03*Math.sin(y*.045+h*3+f)+.022*Math.sin(y*.12+h*6));
  for(let j=0;j<=NL;j++)for(let i=0;i<=NS;i++){const h=2*Math.PI*(i%NS)/NS,y=l*(j/NL-.5),o=ob(h,y)*(j===0||j===NL?.94:1);P.push(o*Math.cos(h),y+(j===0||j===NL?3*Math.sin(h*2+f)+1.6*Math.sin(h*5):0),o*Math.sin(h));Q.push(r*2*Math.PI*i/NS+id*50,y+id*37,0,id);if(i&&j){const w=NS+1,k=j*w+i;I.push(k,k-w-1,k-1,k,k-w,k-w-1)}}
  for(const e of[0,NL]){const z=e*(NS+1),n0=P.length/3,y=l*(e/NL-.5);P.push(0,y,0);Q.push(0,0,1,id);for(let i=0;i<=NS;i++){P.push(P[(z+i)*3],P[(z+i)*3+1],P[(z+i)*3+2]);const h=2*Math.PI*i/NS;Q.push(Math.cos(h),Math.sin(h),1,id);if(i)e?I.push(n0,n0+i+1,n0+i):I.push(n0,n0+i,n0+i+1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('pol',new THREE.Float32BufferAttribute(Q,4));g.setIndex(I);g.computeVertexNormals();
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize()));g.translate(...A.add(B).multiplyScalar(.5).toArray());const o=new THREE.Mesh(g,UHL);o.name='poleno';o.castShadow=o.receiveShadow=true;O.add(o)};
 poleno([-74,474,274],[-48,475,68],24,.3,1);poleno([73,473,268],[56,475,70],25,1.4,2);poleno([2,468,262],[-6,470,86],20,2.6,3);poleno([-104,499,228],[88,535,176],23,2.1,4);poleno([86,506,208],[-46,570,116],19,.9,5);
 /* uhlíky: souvislá žhavá vrstva a na ní kousky, některé vyhaslé a šedé */
 const ZHA=vloz(new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0}),'uhliky','',''),zhaZ=ZHA.onBeforeCompile;
 ZHA.onBeforeCompile=q=>{zhaZ.call(ZHA,q);q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uGi;varying vec3 vOh;').replace('#include <project_vertex>','#include <project_vertex>\nvOh=(uGi*modelMatrix*vec4(transformed,1.)).xyz;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSila;uniform mat4 uGi;varying vec3 vOh;'+SAZE.slice(0,SAZE.indexOf('vec3 saSam'))).replace('#include <map_fragment>','#include <map_fragment>\nfloat jem=saF(vOh/4.2),vel=saF(vOh/24.);vec2 k=kos(vOh.xz/vec2(9.,8.)+vec2(saN(vOh/9.),saN(vOh/9.+5.))*1.1);float sp=1.-smoothstep(.02,.2,k.y),vys=jem*2.2+smoothstep(0.,.3,k.y)*1.2,vysK=1.;diffuseColor.rgb=mix(vec3(.012,.0095,.008),vec3(.1,.092,.084),smoothstep(.35,.8,jem)*vPol.y)*(1.-.7*sp);')
   .replace('vec3 nG=normalize','{float dal=1.-.55*smoothstep(95.,175.,abs(vOh.x)),pul=1.+.13*sin(uCas*.9+vel*21.)+.07*sin(uCas*2.1+vOh.x*.09);float t=(.20+.54*smoothstep(.25,.75,vel)+.62*(jem-.45)+.2*sp)*dal*pul*vPol.x;if(uSila>0.)totalEmissiveRadiance+=zhav(t*1.12);}\nvec3 nG=normalize')};ZHA.name='uhliky';
 {const P=[],Q=[],I=[],vl=(x,z)=>449+4.5*Math.sin(x*.05+1)*Math.sin(z*.04)+3*Math.sin(x*.13+z*.07)+2.2*Math.sin(z*.19-x*.11)-10*Math.pow(Math.abs(x)/186,4),NX=70,NZ=60;
  for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=-186+372*i/NX,z=44+306*j/NZ;P.push(x,vl(x,z)+nah()*2.4,z);Q.push(1,.25,0,0);if(i&&j){const w=NX+1,k=j*w+i;I.push(k,k-w,k-w-1,k,k-w-1,k-1)}}
  const TV=new THREE.IcosahedronGeometry(1,1).attributes.position;for(let n=0;n<340;n++){const r=3.5+Math.pow(nah(),2)*9,x=(nah()*2-1)*172,z=54+nah()*286,f=nah()*9,y=vl(x,z)+r*.35,w=nah()*6,c=Math.cos(w),q=Math.sin(w),pl=.5+nah()*.5,st=nah()<.3?.16+nah()*.3:.75+nah()*.45,b=P.length/3;
   for(let i=0;i<TV.count;i++){let X=TV.getX(i),Y=TV.getY(i),Z=TV.getZ(i);const v=r*(1+.26*Math.sin(X*3.3+f)*Math.sin(Y*2.9+f*2)+.18*Math.sin(Z*4.1+f*3));X*=v*1.25;Y*=v*pl;Z*=v;P.push(x+X*c-Z*q,y+Y,z+X*q+Z*c);Q.push(st,st<.5?1:.35,0,n);if(i%3===2)I.push(b+i-2,b+i-1,b+i)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('pol',new THREE.Float32BufferAttribute(Q,4));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,ZHA);o.name='uhliky';o.receiveShadow=true;O.add(o)}
 /* ---------- plameny: tři průsvitné listy v různé hloubce, natočené ke kameře; tvar počítá plameny.js ---------- */
 const PZ=[118,196,280],ZD=[[-104,30,20,0,.95],[-68,36,26,0,1],[-28,34,26,0,1],[14,42,26,0,1],[54,34,26,0,1],[96,30,20,0,.9],[-90,28,16,1,.9],[-34,30,20,1,1],[-8,28,18,1,1],[30,30,20,1,1],[102,28,14,1,.9],[-98,22,7,2,.8],[-50,20,7,2,.8],[48,20,7,2,.8],[98,22,7,2,.8],[-18,16,6,2,.75],[23,16,6,2,.75]];
 const PLM=plameny(ZD),PLA=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{T:PLM.TEX,uGi:U.uGi},
  vertexShader:`attribute vec2 hl;uniform mat4 uGi;varying vec2 vU;varying float vI;varying vec3 vP;
void main(){vU=uv;vI=hl.y;vec4 w=modelMatrix*vec4(0.,440.,hl.x,1.);float m=length(modelMatrix[1].xyz);vec3 k=cameraPosition-w.xyz;vec3 r=normalize(vec3(k.z,0.,-k.x)+vec3(1e-5,0.,0.));
 w.xyz+=r*(uv.x-.5)*${PLM.LX}.*m;w.y+=uv.y*${PLM.LY}.*m;vP=(uGi*w).xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:'uniform sampler2D T;varying vec2 vU;varying float vI;varying vec3 vP;'+BARVA+`
void main(){vec4 f=plamen(T,vU,int(vI+.5));f*=(1.-smoothstep(168.,186.,abs(vP.x)))*smoothstep(38.,52.,vP.z)*(1.-smoothstep(350.,364.,vP.z))*smoothstep(0.,.06,vU.y)*(1.-smoothstep(.9,1.,vU.y));if(f.a+f.r<.003)discard;gl_FragColor=f;
 #include <colorspace_fragment>
 }`});PLA.name='plameny';
 {const P=[],H=[],T=[],I=[];PZ.forEach((z,i)=>{for(const[a,b]of[[0,0],[1,0],[1,1],[0,1]]){P.push((a-.5)*340,440+b*250,z);H.push(z,i);T.push(a,b)}const k=i*4;I.push(k,k+1,k+2,k,k+2,k+3)});
  const g=new THREE.BufferGeometry();[['position',P,3],['hl',H,2],['uv',T,2]].forEach(([n,d,m])=>g.setAttribute(n,new THREE.Float32BufferAttribute(d,m)));g.setIndex(I);const o=new THREE.Mesh(g,PLA);o.name='plameny';o.renderOrder=1;o.frustumCulled=false;O.add(o)}
 /* jiskry: jen občas, po pár kusech a pokaždé z jiného místa */
 const NJ=26,JI=Array.from({length:NJ},()=>({z:0})),jg=new THREE.BufferGeometry(),jp=new Float32Array(NJ*6),jc=new Float32Array(NJ*6);jg.setAttribute('position',new THREE.BufferAttribute(jp,3));jg.setAttribute('color',new THREE.BufferAttribute(jc,3));
 {const o=new THREE.LineSegments(jg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));o.name='jiskry';o.renderOrder=1;o.frustumCulled=false;O.add(o)}
 let dalsi=1.2;const jiskry=(t,dt)=>{if(t>dalsi){dalsi=t+1.6+Math.random()*4.5;const x=(Math.random()*2-1)*105,z=100+Math.random()*150;let n=3+Math.floor(Math.random()*8);for(const j of JI)if(j.z<=0&&n-->0)Object.assign(j,{x:x+(Math.random()-.5)*34,y:470+Math.random()*40,Z:z+(Math.random()-.5)*40,vx:(Math.random()-.5)*150,vy:190+Math.random()*260,vz:(Math.random()-.5)*60,z:.45+Math.random()*.75,f:Math.random()*9})}
  JI.forEach((j,i)=>{const a=i*6;if(j.z>0){j.z-=dt;j.vx+=dt*520*Math.sin(t*9+j.f);j.vy*=1-dt*.7;j.x+=j.vx*dt;j.y+=j.vy*dt;j.Z+=j.vz*dt;if(j.y>686||Math.abs(j.x)>180||j.Z<34)j.z=0}const k=Math.max(0,Math.min(1,j.z*2.6)),d=.02;if(j.z>0){jp[a]=j.x;jp[a+1]=j.y;jp[a+2]=j.Z;jp[a+3]=j.x-j.vx*d;jp[a+4]=j.y-j.vy*d;jp[a+5]=j.Z-j.vz*d}else jp.fill(0,a,a+6);jc[a]=k*1.4;jc[a+1]=k*.75;jc[a+2]=k*.36;jc[a+3]=k*.5;jc[a+4]=k*.16;jc[a+5]=k*.04});jg.attributes.position.needsUpdate=jg.attributes.color.needsUpdate=true};
 /* záře na podlaze před kamny */
 const ZEM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:U,vertexShader:'uniform mat4 uGi;varying vec3 vOh;void main(){vec4 w=modelMatrix*vec4(position,1.);vOh=(uGi*w).xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:FCE+'void main(){gl_FragColor=vec4(ohZ(vOh,vec3(0.,1.,0.))*2.2,1.);\n#include <colorspace_fragment>\n}'});ZEM.name='zare-na-zemi';
 let zap=true,cp=null;const M=new THREE.Matrix4(),sv=[.9,.9,.9];
 return{zare,zem:ZEM,skupina:O,zapni:v=>{zap=v;O.visible=v;U.uSila.value=v?1:0},hori:()=>zap,
  /* t v sekundách, R je WebGLRenderer: bez něj se plameny nehýbou */
  cas:(t,R)=>{const dt=cp===null?0:Math.min(.05,Math.max(0,t-cp));cp=t;U.uCas.value=t;G.updateMatrixWorld();U.uGi.value.copy(G.matrixWorld).invert();U.uDi.value.copy(dv.matrixWorld).invert().multiply(M.copy(G.matrixWorld));
   if(!R||!zap)return;if(PLM.umi(R))PLM.bez(R,t);jiskry(t,dt);
   /* záře na šamotu se mihotá podle toho, kde plameny právě šlehají */
   const S=PLM.sila(),c=[0,0,0],n=[0,0,0];ZD.forEach((z,i)=>{const k=z[0]<-40?0:z[0]<44?1:2;c[k]+=S[i]*z[2];n[k]+=z[2]});for(let k=0;k<3;k++){const v=.5+.85*c[k]/n[k];sv[k]+=(v-sv[k])*(dt?Math.min(1,dt*9):1)}U.uM.value.set(sv[0],sv[1],sv[2])}}}
