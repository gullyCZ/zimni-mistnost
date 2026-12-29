import * as THREE from 'three';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import {pilir} from './pilir.js';
import D from './data.js';
/* kamna mají vlastní GLB, tady je pilíř, kus trámu a trubka; zesvětlení cihel se zapeče do textury, GLB barvu nad 1 neumí */
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,srgb=v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055;
const zapec=(t,k)=>{const c=document.createElement('canvas');c.width=t.image.width;c.height=t.image.height;const q=c.getContext('2d');q.drawImage(t.image,0,0);const d=q.getImageData(0,0,c.width,c.height),L=Array.from({length:256},(_,i)=>Math.round(255*Math.min(1,srgb(Math.min(1,lin(i/255)*k)))));for(let i=0;i<d.data.length;i++)if(i%4<3)d.data[i]=L[d.data[i]];q.putImageData(d,0,0);const n=new THREE.CanvasTexture(c);n.colorSpace=THREE.SRGBColorSpace;return n};
window.hotovo=async()=>{const G=pilir(D,null,()=>{});G.name='Pilir s trubkou';const M=new Map(),mapy=[];G.traverse(o=>o.isMesh&&o.material.map&&mapy.push(o.material.map));
 while(mapy.some(t=>!t.image||!(t.image.complete??true)||!t.image.width))await new Promise(r=>setTimeout(r,50));
 G.traverse(o=>{if(!o.isMesh)return;let m=o.material;if(!m.isMeshStandardMaterial){if(!M.has(m)){const k=Math.max(m.color.r,m.color.g,m.color.b),n=new THREE.MeshStandardMaterial({roughness:.9,metalness:0,side:m.side,vertexColors:m.vertexColors,map:m.map&&k>1?zapec(m.map,k):m.map});if(!(k>1))n.color.copy(m.color);n.name=m.name;M.set(m,n)}o.material=M.get(m)}});
 G.userData={};const b=await new GLTFExporter().parseAsync(G,{binary:true});let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
