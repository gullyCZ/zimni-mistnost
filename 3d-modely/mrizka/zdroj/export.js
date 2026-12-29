import * as THREE from 'three';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import {mrizka} from './mrizka.js';
window.hotovo=async()=>{const G=mrizka(null);G.name='Vetraci mrizka HACO NVM 300x300 K';G.traverse(o=>{if(o.isMesh)o.material.bumpMap=null});const b=await new GLTFExporter().parseAsync(G,{binary:true});let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
