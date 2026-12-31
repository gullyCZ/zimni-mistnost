/* Uloží model pro Blender: metry, osa Y nahoru, zeď je x = 0. Tělo, baňka a obyčejná čirá žárovka jsou samostatné části.
   npx esbuild export.js --bundle --loader:.jpg=dataurl --outfile=out-export.js, načíst v prázdné stránce a zavolat hotovo() */
import * as THREE from 'three';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import {oslo,ID} from './rabalux-8271-oslo.js';
import kov from './kov.jpg';
import hrana from './hrana.jpg';
const nacti=async u=>{const t=await new THREE.TextureLoader().loadAsync(u);t.colorSpace=THREE.SRGBColorSpace;t.userData.mimeType='image/jpeg';return t};
window.hotovo=async()=>{const P=new THREE.Group();P.name=ID;P.userData.model=ID;P.rotation.x=-Math.PI/2;const V={teleso:'Telo',banka:'Banka',cira:'Zarovka'},C={};for(const[k,n]of Object.entries(V)){C[k]=new THREE.Group();C[k].name=n;P.add(C[k])}
 /* sklo je ve scéně vlastní shader, ten do GLB uložit nejde, proto obyčejný průhledný materiál */
 const sklo=new Map(),mat=m=>{if(!m.isShaderMaterial)return m;if(!sklo.has(m))sklo.set(m,new THREE.MeshStandardMaterial({color:m.uniforms.b.value,transparent:true,opacity:.22,roughness:.05,metalness:0,side:THREE.DoubleSide,depthWrite:false}));return sklo.get(m)};
 for(const[g,m,v]of oslo(await nacti(kov),await nacti(hrana)).dily)if(C[v])C[v].add(new THREE.Mesh(g,mat(m)));
 P.updateMatrixWorld(true);const b=await new GLTFExporter().parseAsync(P,{binary:true});let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
