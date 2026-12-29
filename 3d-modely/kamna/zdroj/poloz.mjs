/* spočítá, jak polena v kamnech leží na sobě: nechá je spadnout do prostoru na dřevo */
import R from '@dimforge/rapier3d-compat';import fs from 'fs';import {KUSY,prurez} from './polena-tvar.js';
await R.init();const S=100,w=new R.World({x:0,y:-9.81,z:0});
const zed=(x,y,z,a,b,c)=>w.createCollider(R.ColliderDesc.cuboid(a/S,b/S,c/S).setTranslation(x/S,y/S,z/S).setFriction(.7));
zed(0,5,0,400,10,400);zed(-207-20,300,0,20,300,400);zed(207+20,300,0,20,300,400);
const X=[-140,-45,48,140,-92,2,96,-40,60],U=[95,70,110,85,-80,100,75,-95,-70],T=[];
for(let i=0;i<KUSY.length-2;i++){const b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(X[i]/S,(90+(i>3)*110)/S,0).setRotation({x:0,y:0,z:Math.sin(U[i]*Math.PI/360),w:Math.cos(U[i]*Math.PI/360)}).enabledTranslations(true,true,false).enabledRotations(false,false,true).setAngularDamping(1).setLinearDamping(.4));
 const l=KUSY[i][2]/2,p=[];for(const[x,y]of prurez(i).body)for(const z of[-l,l])p.push(x*1.015/S,y*1.015/S,z/S);w.createCollider(R.ColliderDesc.convexHull(new Float32Array(p)).setFriction(.75).setDensity(6),b);T.push(b);if(i===3)for(let k=0;k<400;k++)w.step()}
for(let k=0;k<1500;k++)w.step();
const V=T.map((b,i)=>{const t=b.translation(),q=b.rotation();return[+(t.x*S).toFixed(1),+(t.y*S).toFixed(1),+(2*Math.atan2(q.z,q.w)).toFixed(3)]});
let max=0;V.forEach(([x,y,a],i)=>prurez(i).body.forEach(([u,v])=>max=Math.max(max,y+u*Math.sin(a)+v*Math.cos(a))));
fs.writeFileSync('polena-poloha.js','/* vyrobil poloz.mjs: x, y (mm), natočení */\nexport const POLOHA='+JSON.stringify(V)+';\n');console.log(V.join(' | '),'vršek',max.toFixed(0),'pohyb',Math.max(...T.map(b=>Math.hypot(b.linvel().x,b.linvel().y))).toFixed(4));
