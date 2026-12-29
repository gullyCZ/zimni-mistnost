import * as THREE from 'three';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {kamna} from './kamna.js';
/* oheň a saze počítá až stránka, v GLB proto nejsou */
window.hotovo=async()=>{const G=kamna(null);G.name='Krbova kamna BLIST B10 EKO';G.remove(G.userData.ohen.skupina);G.userData={};G.traverse(o=>{if(o.isMesh){o.material.bumpMap=null;if(!o.geometry.index)o.geometry=mergeVertices(o.geometry)}});const b=await new GLTFExporter().parseAsync(G,{binary:true});let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
