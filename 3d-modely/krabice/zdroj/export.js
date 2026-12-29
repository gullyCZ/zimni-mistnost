import * as THREE from 'three';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import {krabice} from './krabice.js';
window.hotovo=async()=>{const G=krabice(null);G.name='Rozvodna krabice 6455-11';G.traverse(o=>{if(o.isMesh)o.material.bumpMap=null});const b=await new GLTFExporter().parseAsync(G,{binary:true});let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
