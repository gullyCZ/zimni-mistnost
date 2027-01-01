/* Modely z GLB. GLB ve složce modelu je jediný zdroj jeho tvaru, rozměrů i vzhledu, stránka ho načte odtamtud.
   Další model přidej do CESTY, klíč je ID modelu (stejné jako název jeho složky). */
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
export const OSLO='rabalux-8271-oslo',EGLO='zarovka-eglo-12242';
const CESTY={[OSLO]:'../3d-modely/svetla/rabalux-8271-oslo/rabalux-8271-oslo.glb',[EGLO]:'../3d-modely/svetla/zarovka-eglo-12242/zarovka-eglo-12242.glb'},MODELY={};
/* načte všechny modely, pak teprve se staví místnost. Ve stránce v jednom souboru jsou modely uvnitř, v window.GLB_DATA */
export const nactiModely=()=>Promise.all(Object.entries(CESTY).map(async([id,cesta])=>{const L=new GLTFLoader(),d=window.GLB_DATA?.[id];
 const g=d?await L.parseAsync(Uint8Array.from(atob(d),x=>x.charCodeAt(0)).buffer,''):await L.loadAsync(cesta);g.scene.updateMatrixWorld(true);MODELY[id]=g.scene}));
/* sítě modelu jako [tvar, materiál, název, matice]; m = kam model přijde. Zdroje světla z modelu se zatím nepoužívají (úkol 14) */
export function dilyModelu(id,m=new THREE.Matrix4()){const o=[];MODELY[id].traverse(q=>{if(q.isMesh)o.push([q.geometry,q.material,q.name,m.clone().multiply(q.matrixWorld)])});return o}
/* sklo bez druhého kreslení celé místnosti: KHR_materials_transmission kreslí three.js tak, že nejdřív vykreslí scénu za sklem. Tady jsou místo toho dvě vrstvy stejného tvaru.
   První násobením zabarví a ztmaví, co je za sklem (barva skla krát světlo, které se neodrazí), druhá přičte jen odlesky. Barva, potisk i index lomu jsou z GLB.
   Obě se kreslí z obou stran naráz a nezapisují hloubku, proto nezáleží na pořadí skel za sebou. */
export function sklo(m){const f0=((m.ior-1)/(m.ior+1))**2,spolecne={transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true};
 const barva=new THREE.ShaderMaterial({...spolecne,name:m.name,blending:THREE.MultiplyBlending,premultipliedAlpha:true,defines:m.map?{MAPA:1}:{},uniforms:{b:{value:m.color},f0:{value:f0},mapa:{value:m.map}},
  vertexShader:'varying vec3 n,v;varying vec2 u;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 b;uniform float f0;uniform sampler2D mapa;varying vec3 n,v;varying vec2 u;void main(){float c=clamp(abs(dot(normalize(n),normalize(v))),0.,1.);vec3 k=b*(1.-f0-(1.-f0)*pow(1.-c,5.));\n#ifdef MAPA\nk*=texture2D(mapa,u).rgb;\n#endif\ngl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'});
 const odlesk=m.clone();Object.assign(odlesk,spolecne,{transmission:0,map:null,blending:THREE.AdditiveBlending});odlesk.color.set(0);
 /* přičítá se k už převedeným barvám, proto se odlesk sám nepřevádí, jinak by sklo zmléčnělo */
 odlesk.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <colorspace_fragment>','')};odlesk.customProgramCacheKey=()=>'odlesk-skla';
 return[barva,odlesk]}
