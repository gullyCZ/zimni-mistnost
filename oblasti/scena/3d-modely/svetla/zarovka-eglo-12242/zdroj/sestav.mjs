// Složí GLB ze sítí a textur, které vyrobil textury.py: node sestav.mjs <pracovní složka> <výstup.glb>
import fs from 'node:fs';
import {Document,NodeIO} from '@gltf-transform/core';
import {KHRMaterialsTransmission,KHRMaterialsIOR,KHRMaterialsEmissiveStrength,KHRLightsPunctual} from '@gltf-transform/extensions';
const ROZ=[KHRMaterialsTransmission,KHRMaterialsIOR,KHRMaterialsEmissiveStrength,KHRLightsPunctual];
const [,,W,OUT]=process.argv,S=JSON.parse(fs.readFileSync(W+'/site.json')),ID='zarovka-eglo-12242';
const d=new Document(),buf=d.createBuffer(),scena=d.createScene(ID),koren=d.createNode(ID);scena.addChild(koren);d.getRoot().setDefaultScene(scena);
const E=Object.fromEntries(ROZ.map(x=>[x.EXTENSION_NAME,d.createExtension(x)]));
const lin=c=>c.map(x=>+((x/255)**2.2).toFixed(4)),obr=(n,f)=>d.createTexture(n).setImage(fs.readFileSync(`${W}/${f}`)).setMimeType(f.endsWith('.png')?'image/png':'image/jpeg');
const mat=(n,c,kov,drs)=>d.createMaterial(n).setBaseColorFactor([...c,1]).setMetallicFactor(kov).setRoughnessFactor(drs);
// barva světla: souřadnice x 0,5044 a y 0,4173 z technického listu převedené do lineárního BT.709
const xy=[.5044,.4173],XYZ=[xy[0]/xy[1],1,(1-xy[0]-xy[1])/xy[1]],rgb=[[3.2406,-1.5372,-.4986],[-.9689,1.8758,.0415],[.0557,-.204,1.057]].map(r=>r.reduce((a,q,i)=>a+q*XYZ[i],0)),SVETLO=rgb.map(q=>+(q/Math.max(...rgb)).toFixed(4));
// sklo podle KHR_materials_transmission a KHR_materials_ior; jantar je zabarvení jedné stěny, světlo jde skrz přední a zadní.
// Za vnitřním sklem three.js zadní stěnu baňky nevykreslí, proto má vnitřní sklo stejný odstín, jen o trochu tmavší
const JANTAR=[.95,.845,.635],sklo=(n,c,drs=0)=>mat(n,c,0,drs).setDoubleSided(true).setExtension('KHR_materials_transmission',E.KHR_materials_transmission.createTransmission().setTransmissionFactor(1)).setExtension('KHR_materials_ior',E.KHR_materials_ior.createIOR().setIOR(1.52));
// pásek svítí za jantarovým sklem, proto je jeho barva o odstín skla posunutá: venku vyjde barva z technického listu
const pas=SVETLO.map((q,i)=>q/JANTAR[i]),SVIT=pas.map(q=>+(q/Math.max(...pas)).toFixed(4));
const pb=obr('patice barva','patice-barva.jpg'),pp=obr('patice stiny, drsnost, kov','patice-povrch.jpg');
const M={
 sklo:sklo('Jantarove sklo',JANTAR).setBaseColorTexture(obr('potisk','potisk.png')),
 nozka:sklo('Vnitrni sklo',JANTAR.map((q,i)=>+(q*[.91,.94,.92][i]).toFixed(4))),
 mosaz:mat('Mosaz',[1,1,1],1,1).setDoubleSided(true).setBaseColorTexture(pb).setMetallicRoughnessTexture(pp).setOcclusionTexture(pp),
 vnitrek:mat('Vnitrek patice',lin([88,86,66]),0,.8),
 plast:mat('Plast',lin([186,185,188]),0,.45),
 kontakt:mat('Mosaz kontaktu',lin([226,184,92]),1,.3),
 drat:mat('Drat',lin([164,157,141]),1,.36),
 med:mat('Med',lin([214,150,118]),1,.35),
 pasek:mat('LED pasek',[1,1,1],0,.42).setBaseColorTexture(obr('pasek barva','pasek-barva.jpg')).setEmissiveTexture(obr('pasek svit','pasek-svit.jpg')).setEmissiveFactor(SVIT).setExtension('KHR_materials_emissive_strength',E.KHR_materials_emissive_strength.createEmissiveStrength().setEmissiveStrength(40))};
for(const m of Object.values(M))for(const i of[m.getBaseColorTextureInfo(),m.getMetallicRoughnessTextureInfo(),m.getOcclusionTextureInfo(),m.getEmissiveTextureInfo()])i?.setMinFilter(9987).setMagFilter(9729).setWrapS(10497).setWrapT(33071);
// názvy dílů v modelu, náhled je vypisuje v panelu
const NAZVY={Banka:'Baňka',Nozka:'Nožka','Izolace vodicu':'Izolace vodičů','Vnitrek patice':'Vnitřek patice',Izolator:'Izolátor','LED pasek':'LED pásek',Dratky:'Drátky',Uvazy:'Úvazy','Medeny drat':'Měděný drát',Buzirka:'Bužírka'};
for(const[k,q]of Object.entries(S)){
 const n=NAZVY[k]??k;
 const a=(t,x)=>d.createAccessor().setType(t).setArray(x).setBuffer(buf),p=d.createPrimitive().setMaterial(M[q.m]).setIndices(a('SCALAR',Uint16Array.from(q.t))).setAttribute('POSITION',a('VEC3',Float32Array.from(q.p))).setAttribute('NORMAL',a('VEC3',Float32Array.from(q.n)));
 if(['mosaz','pasek','sklo'].includes(q.m))p.setAttribute('TEXCOORD_0',a('VEC2',Float32Array.from(q.u)));
 koren.addChild(d.createNode(n).setMesh(d.createMesh(n).addPrimitive(p)));
}
// zdroj světla uprostřed spirály: 360 lm do všech stran je 360 / 4π kandel
koren.addChild(d.createNode('Světlo').setTranslation([0,-.097,0]).setExtension('KHR_lights_punctual',E.KHR_lights_punctual.createLight('Světlo').setType('point').setColor(SVETLO).setIntensity(+(360/(4*Math.PI)).toFixed(3))));
fs.writeFileSync(OUT,await new NodeIO().registerExtensions(ROZ).writeBinary(d));console.log(OUT,fs.statSync(OUT).size,'barva světla',SVETLO,'svit pásku',SVIT);
