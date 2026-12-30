/* Plameny: skutečná simulace proudění horkého plynu, počítá ji grafická karta v malé mřížce.
   Oheň vychází z pevných míst mezi poleny (zdroje), plyn stoupá, stáčí se, chladne a trhá se.
   Tři vrstvy v jedné textuře: R vzadu, G uprostřed, B vpředu. Oblast je 340 x 250 mm nad roštem. */
import * as THREE from 'three';
const LX=340,LY=250,VW=136,VH=100,DW=408,DH=300,NZ=26;
export function plameny(zdroje){                                            // zdroj: [x, y, šířka, vrstva 0 až 2, síla]
 const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const SUM=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
 const L=`const vec2 L=vec2(${LX}.,${LY}.);const vec2 px=vec2(${(1/VW).toFixed(8)},${(1/VH).toFixed(8)});const vec2 mm=vec2(${(LX/VW).toFixed(6)},${(LY/VH).toFixed(6)});`;
 const u1=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{value:v}]));
 const mat=(f,un)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 u;'+L+f,uniforms:u1(un),depthTest:false,depthWrite:false,blending:THREE.NoBlending,toneMapped:false});
 const zd=Array.from({length:NZ},(_,i)=>{const z=zdroje[i];return z?new THREE.Vector4(z[0]+LX/2,z[1],z[2],z[3]):new THREE.Vector4(0,-99,0,0)}),si=new Float32Array(NZ);
 const mV=mat(SUM+`uniform sampler2D V,T;uniform float dt,t;
float rt(vec2 p){return(texture2D(V,p+vec2(px.x,0.)).y-texture2D(V,p-vec2(px.x,0.)).y)/(2.*mm.x)-(texture2D(V,p+vec2(0.,px.y)).x-texture2D(V,p-vec2(0.,px.y)).x)/(2.*mm.y);}
void main(){vec2 v0=texture2D(V,u).xy;vec2 q=u-dt*(texture2D(V,u-.5*dt*v0/L).xy+vec2(0.,140.))/L;vec2 v=texture2D(V,q).xy;
 vec3 d=texture2D(T,u).rgb;float T1=max(d.r,max(d.g,d.b));
 v.y+=dt*4300.*T1;                                                                    /* vztlak */
 vec2 g=vec2(abs(rt(u+vec2(px.x,0.)))-abs(rt(u-vec2(px.x,0.))),abs(rt(u+vec2(0.,px.y)))-abs(rt(u-vec2(0.,px.y))));float w=rt(u);g/=length(g)+1.;
 v+=dt*15.*vec2(g.y,-g.x)*w*mm.x;                                                      /* víry se neztrácejí */
 vec2 p=u*L;v.x+=dt*(5200.*(ns(vec2(p.x*.026+t*1.3,p.y*.02-t*3.))-.5)+3400.*(ns(vec2(p.x*.06+30.,p.y*.05-t*5.))-.5))*smoothstep(.02,.3,T1);
 v.x-=dt*2.2*v.x;
 v*=1.-dt*(.8+3.*(1.-smoothstep(0.,.25,T1)));
 float k=smoothstep(0.,.03,u.x)*smoothstep(0.,.03,1.-u.x);v.x*=k;float vm=length(v);v*=min(1.,820./max(vm,1.));gl_FragColor=vec4(v,0.,1.);}`,{V:null,T:null,dt:0,t:0});
 const mD=mat(`uniform sampler2D V;void main(){float a=texture2D(V,u+vec2(px.x,0.)).x-texture2D(V,u-vec2(px.x,0.)).x,b=texture2D(V,u+vec2(0.,px.y)).y-texture2D(V,u-vec2(0.,px.y)).y;gl_FragColor=vec4(.5*(a/mm.x+b/mm.y),0.,0.,1.);}`,{V:null});
 const mP=mat(`uniform sampler2D P,D;void main(){float s=texture2D(P,u+vec2(px.x,0.)).x+texture2D(P,u-vec2(px.x,0.)).x+texture2D(P,u+vec2(0.,px.y)).x+texture2D(P,u-vec2(0.,px.y)).x;float p=(s-mm.x*mm.y*texture2D(D,u).x)*.25;if(u.y>1.-px.y)p=0.;gl_FragColor=vec4(p,0.,0.,1.);}`,{P:null,D:null});
 const mG=mat(`uniform sampler2D V,P;void main(){vec2 v=texture2D(V,u).xy;v-=.5*vec2((texture2D(P,u+vec2(px.x,0.)).x-texture2D(P,u-vec2(px.x,0.)).x)/mm.x,(texture2D(P,u+vec2(0.,px.y)).x-texture2D(P,u-vec2(0.,px.y)).x)/mm.y);if(u.y<px.y)v.y=max(v.y,0.);gl_FragColor=vec4(v,0.,1.);}`,{V:null,P:null});
 const mT=mat(SUM+`uniform sampler2D V,T;uniform float dt,t;uniform vec4 Z[${NZ}];uniform float S[${NZ}];
void main(){vec2 v=texture2D(V,u).xy;v=texture2D(V,u-.5*dt*v/L).xy+vec2(0.,140.);vec3 d=texture2D(T,u-dt*v/L).rgb;vec2 p=u*L;
 vec3 c=vec3(ns(vec2(p.x*.04,p.y*.022-t*7.)),ns(vec2(p.x*.045+40.,p.y*.025-t*6.5)),ns(vec2(p.x*.06+80.,p.y*.04-t*6.)));
 d-=dt*(vec3(.8,.95,2.0)+vec3(2.9)*c*c+.8*d);                                     /* chladnutí, nerovnoměrné: tím se plameny trhají */
 for(int i=0;i<${NZ};i++){vec4 z=Z[i];vec2 e=p-z.xy;if(S[i]<.02||abs(e.y)>16.)continue;e.x+=3.*(ns(vec2(t*3.+float(i)*7.,p.y*.1))-.5);float r=length(e/vec2(z.z,min(z.z*1.1,13.)));float m=S[i]*(1.-smoothstep(.2,1.,r))*(.4+.95*ns(vec2(p.x*.14+float(i)*5.,t*3.-p.y*.03)));
  if(z.w<.5)d.r=max(d.r,m);else if(z.w<1.5)d.g=max(d.g,m);else d.b=max(d.b,m);}
 gl_FragColor=vec4(clamp(d,0.,1.2),1.);}`,{V:null,T:null,dt:0,t:0,Z:zd,S:si});
 const rt=(w,h,f=THREE.RGBAFormat)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,format:f,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false});
 let v0=rt(VW,VH),v1=rt(VW,VH),p0=rt(VW,VH),p1=rt(VW,VH),t0=rt(DW,DH),t1=rt(DW,DH);const dv=rt(VW,VH);
 const sc=new THREE.Scene(),ka=new THREE.Camera(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mV);q.frustumCulled=false;sc.add(q);
 const kr=(R,m,c)=>{q.material=m;R.setRenderTarget(c);R.render(sc,ka)};
 const TEX={value:t0.texture};let cas=null,sim=0;
 /* síla zdrojů: každý plamen žije sám, oheň jako celek se zvolna rozhoří a zase opadne */
 const sm=(x)=>x-Math.floor(x),hs=n=>sm(Math.sin(n*127.1)*43758.5),nz=(x)=>{const i=Math.floor(x),f=x-i,s=f*f*(3-2*f);return hs(i)*(1-s)+hs(i+1)*s};
 function sila(t){const c=.62+.55*nz(t*.33+5);for(let i=0;i<NZ;i++){const z=zdroje[i];if(!z){si[i]=0;continue}const a=nz(t*.55+i*17.3),b=nz(t*2.3+i*31.7),o=Math.max(0,Math.min(1,(a*c*1.75-.2)*2.6));si[i]=z[4]*o*(.72+.42*b)}}
 function krok(R,dt){sim+=dt;sila(sim);let u=mV.uniforms;u.V.value=v0.texture;u.T.value=t0.texture;u.dt.value=dt;u.t.value=sim;kr(R,mV,v1);
  mD.uniforms.V.value=v1.texture;kr(R,mD,dv);mP.uniforms.D.value=dv.texture;for(let i=0;i<18;i++){mP.uniforms.P.value=p0.texture;kr(R,mP,p1);[p0,p1]=[p1,p0]}
  u=mG.uniforms;u.V.value=v1.texture;u.P.value=p0.texture;kr(R,mG,v0);
  u=mT.uniforms;u.V.value=v0.texture;u.T.value=t0.texture;u.dt.value=dt;u.t.value=sim;kr(R,mT,t1);[t0,t1]=[t1,t0];TEX.value=t0.texture}
 return{TEX,LX,LY,DW,DH,sila:()=>si,
  umi:R=>R.extensions.has('EXT_color_buffer_float')||R.extensions.has('EXT_color_buffer_half_float'),
 bez(R,t){const c=R.getRenderTarget(),a=R.autoClear,s=R.shadowMap.autoUpdate;R.autoClear=false;R.shadowMap.autoUpdate=false;const H=1/60;
   let n=cas===null?110:Math.min(3,Math.max(0,Math.round((t-cas)/H)));if(cas===null)cas=t;else if(t-cas>.2)cas=t;else cas+=n*H;
   for(let i=0;i<n;i++)krok(R,H);R.autoClear=a;R.shadowMap.autoUpdate=s;R.setRenderTarget(c);return n}}}
