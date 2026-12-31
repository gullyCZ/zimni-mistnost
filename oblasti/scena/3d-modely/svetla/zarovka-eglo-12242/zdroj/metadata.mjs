// Zapíše metadata do extras kořenového uzlu a zkontroluje, že se nic jiného nezměnilo: node metadata.mjs <vstup.glb> <výstup.glb>
import fs from 'node:fs';import {NodeIO} from '@gltf-transform/core';import {KHRMaterialsTransmission,KHRMaterialsIOR,KHRMaterialsEmissiveStrength,KHRLightsPunctual} from '@gltf-transform/extensions';import validator from 'gltf-validator';
const [,,A,B]=process.argv,ID='zarovka-eglo-12242',odhady_cm=JSON.parse(fs.readFileSync(new URL('odhady.json',import.meta.url)));
const io=new NodeIO().registerExtensions([KHRMaterialsTransmission,KHRMaterialsIOR,KHRMaterialsEmissiveStrength,KHRLightsPunctual]),d=await io.readBinary(new Uint8Array(fs.readFileSync(A)));
d.getRoot().getDefaultScene().listChildren()[0].setExtras({model:{id:ID,odhady_cm}});fs.writeFileSync(B,await io.writeBinary(d));
// porovnání souboru před zápisem a po něm
const cti=f=>{const b=fs.readFileSync(f),n=b.readUInt32LE(12);return{j:JSON.parse(b.subarray(20,20+n)),b:b.subarray(28+n)}},x=cti(A),y=cti(B),k=y.j.nodes[y.j.scenes[y.j.scene].nodes[0]],e=k.extras;delete k.extras;
console.log('metadata:',e.model.id,Object.keys(e.model.odhady_cm).length,'odhadů');console.log('popis (JSON) mimo metadata stejný:',JSON.stringify(x.j)===JSON.stringify(y.j));console.log('data (sítě a textury) stejná:',Buffer.compare(x.b,y.b)===0);
const r=await validator.validateBytes(new Uint8Array(fs.readFileSync(B)),{maxIssues:0});
console.log('validátor',r.validatorVersion,'chyby',r.issues.numErrors,'varování',r.issues.numWarnings,'informace',r.issues.numInfos,'rady',r.issues.numHints);for(const m of r.issues.messages)console.log(' ',m.severity,m.code,m.message,m.pointer);
console.log(JSON.stringify(r.info));
