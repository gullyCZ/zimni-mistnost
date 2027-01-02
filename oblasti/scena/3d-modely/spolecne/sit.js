/* Čtvercová síť kolem modelu, podle které se pozná velikost, společná pro všechny náhledy: podlaha pod modelem a dvě svislé stěny, které stojí vždycky za ním.
   Je to pomůcka náhledu, platí pro ni pravidlo kolizí (/oblasti/aplikace/dokumentace/pravidla.md#k44a448).
   Použití: const s=sit(THREE,S,KOL,{stred:[x,y,z] střed podlahy,ctverec:.01,pocet:20,volno:()=>jestli kamera do ničeho nezasahuje}); s.prepni() vrátí, jestli se to povedlo, s.vidi() jestli je síť vidět,
   s.postav(bod) postaví stěny naproti kameře v tom bodě, s.bez(f) provede f bez sítě v kolizích. ctverec = strana čtverce v metrech, pocet = čtverců v řadě */
export function sit(THREE,S,KOL,{stred,ctverec,pocet,volno}){
const r=ctverec*pocet/2,t=1e-4,cary=[],b=[],ix=[];let vid=false,pocita=true;
for(let i=0;i<=pocet;i++){const u=i*ctverec-r;for(const[x1,z1,x2,z2]of[[u,-r,u,r],[-r,u,r,u]]){cary.push(x1,0,z1,x2,0,z2);
 /* kolizní síť = tytéž čáry jako proužky široké 0,2 mm, rozdělené po čtvercích */
 for(let k=0;k<pocet;k++){const a=k/pocet,e=(k+1)/pocet,n=b.length/3,sx=x1===x2?t:0,sz=x1===x2?0:t;for(const[w,o]of[[a,-1],[a,1],[e,1],[e,-1]])b.push(x1+(x2-x1)*w+sx*o,0,z1+(z2-z1)*w+sz*o);ix.push(n,n+1,n+2,n,n+2,n+3)}}}
const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(cary,3)),m=new THREE.LineBasicMaterial({color:0x7d7166,toneMapped:false});
const kg=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(b,3)),km=new THREE.MeshBasicMaterial();kg.setIndex(ix);
const o=new THREE.Group();o.position.set(...stred);o.visible=false;S.add(o);
const plocha=(x,y,z,rx,rz)=>{const p=new THREE.LineSegments(g,m),k=new THREE.Mesh(kg,km);k.visible=false;p.add(k);p.position.set(x,y,z);p.rotation.set(rx,0,rz);o.add(p);KOL.pridej(k,()=>vid&&pocita,o);return p};
plocha(0,0,0,0,0);const bok=plocha(-r,r,0,0,Math.PI/2),zada=plocha(0,r,-r,Math.PI/2,0);
return{vidi:()=>vid,prepni(){vid=!vid;if(vid&&!volno()){vid=false;return false}o.visible=vid;return true},
postav(p){const x=p.x<stred[0]?r:-r,z=p.z<stred[2]?r:-r;if(bok.position.x!==x||zada.position.z!==z){bok.position.x=x;zada.position.z=z;o.updateMatrixWorld(true)}},
bez(f){pocita=false;try{return f()}finally{pocita=true}}}}
