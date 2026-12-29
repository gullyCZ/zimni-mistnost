/* Oheň v kamnech: polena, uhlíky, pohyblivé plameny a záře. Souřadnice v mm jako v kamna.js.
   Záře se nepočítá přes světla ve scéně, ale přímo v materiálech: ví, kde je otvor topeniště, a kde jsou
   právě dvířka a sklo, takže ven svítí jen tudy. Místnost zatím neosvětluje (to je úkol 14, světlo a tma). */
import * as THREE from 'three';
export function ohen(G,dv){                                                  // dv = skupina dvířek v souřadnicích zavřeného stavu
 const U={uCas:{value:0},uSila:{value:1},uM:{value:new THREE.Vector3(1,1,1)},uGi:{value:new THREE.Matrix4()},uDi:{value:new THREE.Matrix4()}};
 const FCE=`
uniform float uSila;uniform vec3 uM;uniform mat4 uGi,uDi;varying vec3 vOh;
float ohB(vec2 p,vec4 b,float m){vec2 a=smoothstep(b.xy-m,b.xy+m,p)*(1.-smoothstep(b.zw-m,b.zw+m,p));return a.x*a.y;}
float ohP(vec3 P,vec3 F){
 if(P.z<368.)return abs(P.x)<218.&&P.y>408.&&P.y<708.?1.:0.;
 vec3 c=mix(P,F,(369.-P.z)/(F.z-P.z));float m=ohB(c.xy,vec4(-141.,462.,141.,644.),4.);
 vec3 p=(uDi*vec4(P,1.)).xyz,f=(uDi*vec4(F,1.)).xyz;
 if((p.z-399.)*(f.z-399.)<0.){c=mix(p,f,(399.-p.z)/(f.z-p.z));m*=1.-ohB(c.xy,vec4(-149.,412.,149.,676.),2.)*(1.-.8*ohB(c.xy,vec4(-87.,470.,87.,620.),3.));}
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
 float s=.5+.62*smoothstep(-.15,.8,v+(n-.5)*1.1)+.3*smoothstep(95.,190.,abs(P.x))+(m-.5)*.3;
 float x=P.x/85.,y=(P.y-490.)/62.;s-=.34*exp(-x*x-y*y)*(1.-smoothstep(30.,130.,P.z));
 vec3 saze=mix(c*vec3(.72,.66,.6),vec3(.017,.014,.012),clamp(s,0.,.97));
 return mix(saze,popel,1.-step(441.5,P.y));}
vec3 saLak(vec3 c,vec3 P){vec3 p=(uDi*vec4(P,1.)).xyz;float n=saF(P/26.),s=0.;
 if(p.z<396.8&&p.z>372.&&abs(p.x)<147.&&p.y>414.&&p.y<674.)s=.5+.5*n;
 if(P.z<370.&&P.z>360.){vec2 d=max(vec2(abs(P.x)-141.,abs(P.y-553.)-91.),0.);s=max(s,(1.-smoothstep(0.,16.,length(d)+(n-.5)*16.))*.8);}
 return mix(c,vec3(.012,.01,.009),clamp(s,0.,.95));}`;
 const zare=(m,k=1,sa='')=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uGi;varying vec3 vOh;').replace('#include <project_vertex>','#include <project_vertex>\nvOh=(uGi*modelMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+FCE+(sa?SAZE:'')).replace('#include <map_fragment>','#include <map_fragment>'+(sa?`\ndiffuseColor.rgb=${sa}(diffuseColor.rgb,vOh);`:'')).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\nif(uSila>0.)totalEmissiveRadiance+=diffuseColor.rgb*${k.toFixed(2)}*ohZ(vOh,normalize(mat3(uGi)*inverseTransformDirection(normal,viewMatrix)));`)};
  m.customProgramCacheKey=()=>'ohen'+k+sa;return m};
 /* ---------- textura ohořelého dřeva: praskliny a žár v nich ---------- */
 let s=41;const nah=()=>(s=(s*16807)%2147483647)/2147483647;
 const N=256,bod=Array.from({length:210},()=>[nah()*N,nah()*N]),C=[0,1].map(()=>{const c=document.createElement('canvas');c.width=c.height=N;return c});
 {const q=C.map(c=>c.getContext('2d')),d=q.map(x=>x.createImageData(N,N));
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let a=1e9,b=1e9;for(const[u,v]of bod){let X=Math.abs(x-u),Y=Math.abs(y-v);X=Math.min(X,N-X)*1.25;Y=Math.min(Y,N-Y);const e=X*X+Y*Y;if(e<a){b=a;a=e}else if(e<b)b=e}
   const w=x/N*2*Math.PI,q2=y/N*2*Math.PI,ms=.5+.28*Math.sin(w+2*Math.sin(q2))+.3*Math.sin(2*q2+1.3*Math.sin(w*2)+1)+.12*Math.sin(5*w+3*q2),zm=Math.max(0,Math.min(1,(ms-.42)*2.1)),t=Math.sqrt(b)-Math.sqrt(a)+nah()*.9,z=Math.max(0,1-t/2.6)*zm,i=(y*N+x)*4,pp=Math.max(0,.35-ms)*150,g=20+Math.min(26,t*3)+nah()*20+pp*(.6+nah()*.4);
   d[0].data.set([g*1.05,g*.97,g*.9,255],i);d[1].data.set([Math.min(255,255*z+26*zm),130*z*z+3*zm,30*z*z*z,255],i)}
  q.forEach((x,i)=>x.putImageData(d[i],0,0))}
 const tx=C.map(c=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t});
 const UHL=zare(new THREE.MeshStandardMaterial({map:tx[0],emissiveMap:tx[1],emissive:0xffffff,emissiveIntensity:1.1,roughness:1}),2.2);UHL.name='ohorele-drevo';
 const ZHA=new THREE.MeshStandardMaterial({map:tx[0],emissiveMap:tx[1],emissive:0xffa060,emissiveIntensity:2,roughness:1,vertexColors:true});ZHA.name='uhliky';
 const O=new THREE.Group();O.name='ohen';G.add(O);
 /* poleno: štípaný klín s nerovným povrchem */
 const poleno=(a,b,r,tv)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),l=A.distanceTo(B),g=new THREE.CylinderGeometry(r,r,l,28,18),p=g.attributes.position,f=nah()*9;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=Math.atan2(z,x),R=Math.hypot(x,z);if(R<.1)continue;const kl=1+.13*Math.cos(3*(h+tv))+.05*Math.cos(6*(h+tv)+1),v=kl+.05*Math.sin(h*7+f)+.035*Math.sin(y*.05+h*3+f)+.03*Math.sin(y*.13+h*5);p.setXYZ(i,x*v,y+4*Math.sin(h*2+f)*(Math.abs(y)>l/2-1?1:0),z*v)}
  const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1.6,u.getY(i)*l/170);g.computeVertexNormals();
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize()));g.translate(...A.add(B).multiplyScalar(.5).toArray());const o=new THREE.Mesh(g,UHL);o.name='poleno';o.castShadow=o.receiveShadow=true;O.add(o)};
 poleno([-72,466,276],[-46,467,66],22,.3);poleno([70,465,270],[54,467,68],23,1.4);poleno([4,461,262],[-6,463,86],18,2.6);poleno([-98,487,232],[92,520,176],21,2.1);poleno([84,496,214],[-46,562,112],18,.9);
 /* uhlíky na roštu */
 {const P=[],NN=[],T=[],K=[];for(let k=0;k<260;k++){const r=4+nah()*8,g=new THREE.IcosahedronGeometry(r,1),f=nah()*9;{const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),v=1+.28*Math.sin(X/r*3.1+f)*Math.sin(Y/r*2.7+f*2)+.2*Math.sin(Z/r*4+f*3);p.setXYZ(i,X*v,Y*v,Z*v)}g.computeVertexNormals()}const x=(nah()*2-1)*108,z=66+nah()*236,y=438+r*.5+nah()*7*(1-Math.abs(x)/140);g.scale(1,.6+nah()*.4,.8+nah()*.5);g.rotateY(nah()*6);const a=g.attributes,j=.12+Math.pow(nah(),2.2)*2.1*(1-Math.abs(x)/190);for(let i=0;i<a.position.count;i++){P.push(a.position.getX(i)+x,a.position.getY(i)+y,a.position.getZ(i)+z);NN.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));T.push(a.uv.getX(i)*.8+k*.37,a.uv.getY(i)*.8+k*.21);K.push(j,j,j)}}
  const g=new THREE.BufferGeometry();[['position',P,3],['normal',NN,3],['uv',T,2],['color',K,3]].forEach(([n,d,m])=>g.setAttribute(n,new THREE.Float32BufferAttribute(d,m)));const o=new THREE.Mesh(g,ZHA);o.name='uhliky';O.add(o);
  ZHA.onBeforeCompile=s=>{Object.assign(s.uniforms,{uCas:U.uCas});s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uCas;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=(totalEmissiveRadiance+vec3(.62,.13,.014))*vColor.rgb*(.35+.65*clamp(normal.y,0.,1.))*(.8+.25*sin(uCas*1.7+vColor.r*40.));')}}
 /* ---------- plameny: listy natočené ke kameře ---------- */
 const PLA=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uCas:U.uCas},
  vertexShader:`attribute vec3 stred;attribute vec4 list;varying vec2 vU;varying float vS;
void main(){vU=uv*2.-1.;vU.y=uv.y;vS=list.z;vec4 w=modelMatrix*vec4(stred,1.);float m=length(modelMatrix[1].xyz);vec3 k=cameraPosition-w.xyz;vec3 r=normalize(vec3(k.z,0.,-k.x)+vec3(1e-5,0.,0.));
 w.xyz+=r*vU.x*list.x*m;w.y+=vU.y*list.y*m;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform float uCas;varying vec2 vU;varying float vS;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec2 u=vU;float t=uCas*(1.+.15*sin(vS*5.))+vS*17.;
 float w=fb(vec2(u.x*1.3+vS*3.,u.y*1.6-t*1.15));u.x+=(w-.47)*1.5*smoothstep(.02,.9,u.y);
 float j=fb(vec2(u.x*2.4+vS*9.,u.y*1.9-t*1.9));
 float v=.62+.38*n(vec2(vS*7.+t*.55,u.x*1.4+vS));                        /* jak vysoko plamen právě šlehá */
 float y=u.y/v,sir=mix(.78,.07,pow(clamp(y,0.,1.),.95))*(1.+.25*sin(t*1.3));
 float e=1.-abs(u.x)/max(sir,.02);
 float f=e*.95+(j-.5)*1.7*(.3+y)-y*y*.4;
 f*=smoothstep(0.,.2,u.y+.08*w)*(1.-smoothstep(.82,1.,u.y))*(1.-smoothstep(.75,1.,abs(vU.x)));
 float a=smoothstep(.03,.42,f),z=smoothstep(.12,1.05,f)*(1.-.35*y);
 vec3 c=mix(vec3(.75,.1,.005),vec3(1.,.42,.03),smoothstep(0.,.55,z));c=mix(c,vec3(1.,.74,.2),smoothstep(.55,1.1,z));
 a*=mix(.72,.5,y)*(.55+.6*z);gl_FragColor=vec4(c*a,a*.8);
 #include <colorspace_fragment>
 }`});PLA.name='plameny';
 {const L=[[-58,448,292,52,112],[60,448,290,56,130],[-2,446,298,46,88],[-30,476,240,84,190],[46,480,225,82,196],[4,488,165,92,190],[-84,470,190,60,165],[88,474,190,58,160]],P=[],ST=[],LI=[],T=[],IX=[];
  L.forEach(([x,y,z,w,v],i)=>{for(const[a,b]of[[0,0],[1,0],[1,1],[0,1]]){P.push(x+(a*2-1)*w,y+b*v,z);ST.push(x,y,z);LI.push(w,v,.13+i*.617%1,0);T.push(a,b)}const k=i*4;IX.push(k,k+1,k+2,k,k+2,k+3)});
  const g=new THREE.BufferGeometry();[['position',P,3],['stred',ST,3],['list',LI,4],['uv',T,2]].forEach(([n,d,m])=>g.setAttribute(n,new THREE.Float32BufferAttribute(d,m)));g.setIndex(IX);const o=new THREE.Mesh(g,PLA);o.name='plameny';o.renderOrder=1;o.frustumCulled=false;O.add(o)}
 /* záře na podlaze před kamny */
 const ZEM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:U,vertexShader:'uniform mat4 uGi;varying vec3 vOh;void main(){vec4 w=modelMatrix*vec4(position,1.);vOh=(uGi*w).xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:FCE+'void main(){gl_FragColor=vec4(ohZ(vOh,vec3(0.,1.,0.))*2.2,1.);\n#include <colorspace_fragment>\n}'});ZEM.name='zare-na-zemi';
 let zap=true;const M=new THREE.Matrix4(),vln=(t,f)=>.86+.16*Math.sin(t*7.1+f)*Math.sin(t*3.3+f*2)+.12*Math.sin(t*13.7+f*3)*Math.sin(t*1.9+f)+.06*Math.sin(t*23+f);
 return{zare,zem:ZEM,skupina:O,zapni:v=>{zap=v;O.visible=v;U.uSila.value=v?1:0},hori:()=>zap,
  cas:t=>{U.uCas.value=t;U.uM.value.set(vln(t,0),vln(t,2.1),vln(t,4.4));UHL.emissiveIntensity=.75+.35*vln(t*.4,1);G.updateMatrixWorld();U.uGi.value.copy(G.matrixWorld).invert();U.uDi.value.copy(dv.matrixWorld).invert().multiply(M.copy(G.matrixWorld))}}}
