// Složí GLB ze sítí a textur, které vyrobil textury.py: node sestav.mjs <pracovní složka> <výstup.glb>
import fs from 'node:fs';
import {Document,NodeIO} from '@gltf-transform/core';
import {KHRMaterialsTransmission,KHRMaterialsIOR} from '@gltf-transform/extensions';
const [,,W,OUT]=process.argv,S=JSON.parse(fs.readFileSync(W+'/site.json')),UM=JSON.parse(fs.readFileSync(new URL('umisteni.json',import.meta.url)));
const ID='rabalux-8271-oslo',d=new Document(),buf=d.createBuffer(),scena=d.createScene(ID),koren=d.createNode(ID);scena.addChild(koren);d.getRoot().setDefaultScene(scena);
const obr=(n,f)=>d.createTexture(n).setImage(fs.readFileSync(`${W}/${f}`)).setMimeType('image/jpeg');
const barva=obr('barva','barva.jpg'),povrch=obr('stiny, drsnost, kov','povrch.jpg'),relief=obr('relief','relief.jpg');
const kov=d.createMaterial('Kov s patinou').setBaseColorTexture(barva).setMetallicFactor(1).setRoughnessFactor(1).setMetallicRoughnessTexture(povrch).setOcclusionTexture(povrch).setNormalTexture(relief).setNormalScale(.6);
for(const i of[kov.getBaseColorTextureInfo(),kov.getMetallicRoughnessTextureInfo(),kov.getOcclusionTextureInfo(),kov.getNormalTextureInfo()])i.setMinFilter(9987).setMagFilter(9729).setWrapS(33071).setWrapT(33071);
// sklo jen podle KHR_materials_transmission a KHR_materials_ior; index lomu 1,52 je v dokumentu KHR_materials_ior u okenního skla
const sklo=d.createMaterial('Sklo').setBaseColorFactor([1,1,1,1]).setMetallicFactor(0).setRoughnessFactor(0).setDoubleSided(true)
 .setExtension('KHR_materials_transmission',d.createExtension(KHRMaterialsTransmission).createTransmission().setTransmissionFactor(1))
 .setExtension('KHR_materials_ior',d.createExtension(KHRMaterialsIOR).createIOR().setIOR(1.52));
const JM={desticka:'Destička',tyc:'Tyč',stuha:'Stuha',telo:'Tělo',klobouk:'Klobouk',matice:'Matice',sroubek:'Šroubek',objimka:'Objímka',sklo:'Baňka'},MAT={sklo};
for(const[k,q]of Object.entries(S)){
 const a=(t,x)=>d.createAccessor().setType(t).setArray(x).setBuffer(buf),n=q.p.length/3,p=d.createPrimitive().setMaterial(MAT[k]||kov).setIndices(a('SCALAR',(n<65535?Uint16Array:Uint32Array).from(q.t))).setAttribute('POSITION',a('VEC3',Float32Array.from(q.p))).setAttribute('NORMAL',a('VEC3',Float32Array.from(q.n)));
 if(!MAT[k])p.setAttribute('TEXCOORD_0',a('VEC2',Float32Array.from(q.u))).setAttribute('TANGENT',a('VEC4',Float32Array.from(q.g)));
 const m=d.createMesh(JM[k]).addPrimitive(p);
 for(const u of UM[k]||[{jmeno:JM[k],t:[0,0,0],q:[0,0,0,1]}])koren.addChild(d.createNode(u.jmeno).setMesh(m).setTranslation(u.t).setRotation(u.q));
}
const io=new NodeIO().registerExtensions([KHRMaterialsTransmission,KHRMaterialsIOR]);fs.writeFileSync(OUT,await io.writeBinary(d));console.log(OUT,fs.statSync(OUT).size);
