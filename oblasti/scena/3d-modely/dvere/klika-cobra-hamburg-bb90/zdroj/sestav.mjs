// Složí GLB ze sítí a textur, které vyrobil textury.py: node sestav.mjs <pracovní složka> <výstup.glb>
import fs from 'node:fs';
import {Document,NodeIO} from '@gltf-transform/core';
const [,,W,OUT]=process.argv,cti=f=>JSON.parse(fs.readFileSync(`${W}/${f}`)),S=cti('site.json'),UM=cti('umisteni.json');
const ID='klika-cobra-hamburg-bb90',d=new Document(),buf=d.createBuffer(),scena=d.createScene(ID),koren=d.createNode(ID);scena.addChild(koren);d.getRoot().setDefaultScene(scena);
const obr=(n,f)=>d.createTexture(n).setImage(fs.readFileSync(`${W}/${f}`)).setMimeType(f.endsWith('png')?'image/png':'image/jpeg');
const barva=obr('barva','barva.jpg'),povrch=obr('stiny, drsnost, kov','povrch.jpg'),relief=obr('relief','relief.jpg');
const mat=d.createMaterial('Cerny kov s odrenym zrnem').setBaseColorTexture(barva).setMetallicFactor(1).setRoughnessFactor(1).setMetallicRoughnessTexture(povrch).setOcclusionTexture(povrch).setNormalTexture(relief);
for(const i of[mat.getBaseColorTextureInfo(),mat.getMetallicRoughnessTextureInfo(),mat.getOcclusionTextureInfo(),mat.getNormalTextureInfo()])i.setMinFilter(9987).setMagFilter(9729).setWrapS(33071).setWrapT(33071);
// holý kov osky: opakovaná dlaždice, reliéf bez ztrátové komprese, stíny v koutech na druhých souřadnicích
const kov=d.createMaterial('Holy kov').setBaseColorTexture(obr('kov barva','kov-barva.jpg')).setMetallicFactor(1).setRoughnessFactor(1).setMetallicRoughnessTexture(obr('kov drsnost','kov-povrch.jpg')).setNormalTexture(obr('kov relief','kov-relief.png')).setOcclusionTexture(obr('kov stiny','kov-stiny.png'));
for(const i of[kov.getBaseColorTextureInfo(),kov.getMetallicRoughnessTextureInfo(),kov.getNormalTextureInfo()])i.setMinFilter(9987).setMagFilter(9729).setWrapS(10497).setWrapT(10497);
kov.getOcclusionTextureInfo().setTexCoord(1).setMinFilter(9987).setMagFilter(9729).setWrapS(33071).setWrapT(33071);
// černěná ocel červíku
const cpov=obr('cervik stiny, drsnost, kov','cervik-povrch.jpg'),ocel=d.createMaterial('Cernena ocel').setBaseColorTexture(obr('cervik barva','cervik-barva.jpg')).setMetallicFactor(1).setRoughnessFactor(1).setMetallicRoughnessTexture(cpov).setOcclusionTexture(cpov);
for(const i of[ocel.getBaseColorTextureInfo(),ocel.getMetallicRoughnessTextureInfo(),ocel.getOcclusionTextureInfo()])i.setMinFilter(9987).setMagFilter(9729).setWrapS(33071).setWrapT(33071);
const JM={stit:'Stit',klika:'Rukojet',cervik:'Cervik',oska:'Oska'},U={};
for(const[k,q]of Object.entries(S)){
 const a=(t,x)=>d.createAccessor().setType(t).setArray(x).setBuffer(buf),p=d.createPrimitive().setMaterial(k==='oska'?kov:k==='cervik'?ocel:mat).setIndices(a('SCALAR',Uint16Array.from(q.t))).setAttribute('POSITION',a('VEC3',Float32Array.from(q.p))).setAttribute('NORMAL',a('VEC3',Float32Array.from(q.n))).setAttribute('TEXCOORD_0',a('VEC2',Float32Array.from(q.u)));
if(k!=='cervik')p.setAttribute('TANGENT',a('VEC4',Float32Array.from(q.g))); // tečny jen tam, kde je reliéf
 if(q.u1)p.setAttribute('TEXCOORD_1',a('VEC2',Float32Array.from(q.u1)));
 U[k]=d.createNode(JM[k]).setMesh(d.createMesh(JM[k]).addPrimitive(p));if(UM[k])U[k].setTranslation(UM[k]);
}
// rukojeť se otáčí kolem osy Z ve svém počátku, červík a oska se otáčejí s ní
koren.addChild(U.stit).addChild(U.klika);U.klika.addChild(U.cervik).addChild(U.oska);
fs.writeFileSync(OUT,await new NodeIO().writeBinary(d));console.log(OUT,fs.statSync(OUT).size);
