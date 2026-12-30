/* Větrací mřížka HACO NVM 300 x 300 K (kartáčovaný nerez), v mm. x doprava, y nahoru, z = od zdi do místnosti (0 = zeď).
   305 x 305 x 7 podle technického listu. Poloha a počet lamel, žebro, prolis a dírky jsou odměřené z fotky výrobku,
   rozdělení hloubky a tloušťka plechu jsou odhad. Značka výrobce na modelu není. */
import * as THREE from 'three';
export const MIRY={sirka:30.5,vyska:30.5,hloubka:.7};
export function mrizka(env){
 const G=new THREE.Group(),PI=Math.PI,A=152.5,TL=.6,PZ=2.9,MAX=7;      // půl šířky, plech, líc prolisu, celková hloubka
 const LAM={n:24,y0:135.6,roz:11.33,x0:9,x1:134.4,h:6.7,mez:2.6};       // lamely: počet, horní hrana první, rozteč, okraje, výška, mezera pod ní
 const ZEB={w:5.4,y0:-136.3,y1:134.8,r:1.6};
 const sm=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
 /* svislé kartáčování */
 const kart=(()=>{const W=1024,H=256,mk=(f)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d'),d=q.createImageData(W,H);f(d.data);q.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=16;return t};
  let s=11;const nah=()=>(s=(s*16807)%2147483647)/2147483647;const v=new Float32Array(W*H);
  for(let k=0;k<9000;k++){const x=nah()*W|0,y=nah()*H|0,l=30+nah()*190|0,a=(nah()-.5)*.55;for(let i=0;i<l;i++)v[((y+i)%H)*W+x]+=a*Math.sin(PI*i/l)}
  const pl=(z,r)=>d=>{for(let i=0;i<W*H;i++){const h=Math.max(0,Math.min(255,z+v[i]*r));d[i*4]=d[i*4+1]=d[i*4+2]=h;d[i*4+3]=255}};
  const map=mk(pl(238,11));map.colorSpace=THREE.SRGBColorSpace;return{map,rough:mk(pl(200,34)),bump:mk(pl(128,70))}})();
 const NEREZ=new THREE.MeshStandardMaterial({color:0xd2d2cf,roughness:.46,metalness:1,envMap:env,envMapIntensity:1.25,map:kart.map,roughnessMap:kart.rough,bumpMap:kart.bump,bumpScale:.12,side:THREE.DoubleSide});
 const TMA=new THREE.MeshStandardMaterial({color:0x050505,roughness:1,metalness:0});
 const add=(g,m,n,p=G)=>{const a=g.attributes.position,u=new Float32Array(a.count*2);for(let i=0;i<a.count;i++){u[i*2]=a.getX(i)/160;u[i*2+1]=a.getY(i)/110}g.setAttribute('uv',new THREE.BufferAttribute(u,2));const o=new THREE.Mesh(g,m);o.name=n;o.castShadow=o.receiveShadow=true;p.add(o);return o};
 const geo=(p,ix)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
 /* zaoblený obdélník jako uzavřená řada bodů proti směru hodin */
 const obd=(x0,y0,x1,y1,r,n=10)=>[[x1-r,y1-r,0],[x0+r,y1-r,1],[x0+r,y0+r,2],[x1-r,y0+r,3]].flatMap(([x,y,k])=>Array.from({length:n+1},(_,i)=>{const a=(k+i/n)*PI/2;return[x+r*Math.cos(a),y+r*Math.sin(a)]}));
 const cesta=(b,T=THREE.Path)=>{const s=new T();b.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s};
 /* plocha mezi obrysy: [[body], z] */
 const plast=(L)=>{const n=L[0][0].length,p=[],ix=[];L.forEach(([b,z],k)=>b.forEach(([x,y],i)=>{p.push(x,y,z);if(k){const j=(i+1)%n,a=(k-1)*n,c=k*n;ix.push(a+i,a+j,c+j,a+i,c+j,c+i)}}));return geo(p,ix)};
 const ct=(o,r)=>obd(-A+o,-A+o,A-o,A-o,r);
 /* rámeček u zdi se čtyřmi dírkami */
 const IN=8.6,ram=cesta(ct(0.15,6.9),THREE.Shape);ram.holes.push(cesta(ct(IN,4.6)));
 for(const x of[-1,1])for(const y of[-1,1]){const h=new THREE.Path();h.absellipse(x*(A-6.2),y*(A-6.2),1.75,1.75,0,2*PI);ram.holes.push(h)}
 add(new THREE.ShapeGeometry(ram,24),NEREZ,'ramecek').position.z=TL;
 add(plast([[ct(0,7),0],[ct(0,7),TL-.15],[ct(.15,6.9),TL]]),NEREZ,'hrana');
 for(const x of[-1,1])for(const y of[-1,1]){const g=new THREE.CylinderGeometry(1.75,1.75,TL,28,1,true);g.rotateX(PI/2);g.translate(x*(A-6.2),y*(A-6.2),TL/2);add(g,NEREZ,'dirka');const d=new THREE.CircleGeometry(1.75,28);d.translate(x*(A-6.2),y*(A-6.2),.05);add(d,TMA,'dirka-dno')}
 /* prolis: zaoblený schod z rámečku na vystouplou plochu */
 const S=[];for(let i=0;i<=12;i++){const t=i/12;S.push([ct(IN+3.1*t,4.6-1.2*t),TL+(PZ-TL)*sm(t)])}add(plast(S),NEREZ,'prolis');
 /* plocha s výřezy pro lamely a žebro */
 const pl=cesta(ct(IN+3.1,3.4),THREE.Shape),{n,y0,roz,x0,x1,h,mez}=LAM,H=h+mez;
 for(const s of[-1,1])for(let i=0;i<n;i++){const y=y0-i*roz,a=s<0?-x1:x0,b=s<0?-x0:x1;pl.holes.push(cesta([[a,y],[a,y-h],[a+mez,y-H],[b-mez,y-H],[b,y-h],[b,y]]))}
 pl.holes.push(cesta(obd(-ZEB.w,ZEB.y0,ZEB.w,ZEB.y1,ZEB.r,6)));
 add(new THREE.ShapeGeometry(pl,8),NEREZ,'plocha').position.z=PZ;
 {const zad=pl.clone(),o=add(new THREE.ShapeGeometry(zad,8),NEREZ,'plocha-rub');o.position.z=PZ-TL}
 /* hrany výřezů, aby byla v mezerách vidět tloušťka plechu */
 {const p=[],ix=[];for(const s of[-1,1])for(let i=0;i<n;i++){const y=y0-i*roz,a=s<0?-x1:x0,b=s<0?-x0:x1,L=[[a,y-h],[a+mez,y-H],[b-mez,y-H],[b,y-h]];const z=p.length/3;L.forEach(([X,Y])=>p.push(X,Y,PZ,X,Y,PZ-TL));for(let k=0;k<3;k++){const q=z+k*2;ix.push(q,q+1,q+3,q,q+3,q+2)}}add(geo(p,ix).toNonIndexed(),NEREZ,'hrany').geometry.computeVertexNormals()}
 /* lamela: nahoře a po stranách drží v plechu, spodní hrana je vyklenutá ven */
 const NX=64,NY=14,W=x1-x0,KON=6.5,p=[],ix=[],D=MAX-PZ;
 const ux=Array.from({length:NX+1},(_,i)=>{const t=i/NX;return t<.3?KON*t/.3:t>.7?W-KON*(1-t)/.3:KON+(W-2*KON)*(t-.3)/.4});
 const zl=(u,v)=>PZ+D*sm(v/h*.93)/sm(.93)*Math.pow(sm(Math.min(u,W-u)/KON),.8);
 for(const o of[0,-TL])for(let j=0;j<=NY;j++)for(const u of ux)p.push(u,-h*j/NY,zl(u,h*j/NY)+o);
 const M=(NX+1)*(NY+1);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,b,b+1,a,b+1,a+1,M+a,M+b+1,M+b,M+a,M+a+1,M+b+1)}
 const lam=geo(p,ix),hr=(()=>{const q=[],k=[];ux.forEach((u,i)=>{const z=zl(u,h);q.push(u,-h,z,u,-h,z-TL);if(i)k.push(i*2-2,i*2-1,i*2+1,i*2-2,i*2+1,i*2)});return geo(q,k)})();
 for(const s of[-1,1])for(let i=0;i<n;i++)for(const g of[lam,hr]){const c=g.clone();c.translate(s<0?-x1:x0,y0-i*roz,0);add(c,NEREZ,'lamela')}
 /* svislé žebro uprostřed */
 {const L=[],zz=5.2;for(let i=0;i<=8;i++){const t=i/8;L.push([obd(-ZEB.w+1.7*t,ZEB.y0+1.7*t,ZEB.w-1.7*t,ZEB.y1-1.7*t,ZEB.r-.8*t,6),PZ+(zz-PZ)*sm(t)])}add(plast(L),NEREZ,'zebro');add(new THREE.ShapeGeometry(cesta(L[8][0],THREE.Shape)),NEREZ,'zebro-vrch').position.z=zz}
 /* tma za mezerami, otvor ve zdi se udělá až podle mřížky */
 {const g=new THREE.PlaneGeometry(2*A-24,2*A-24);g.translate(0,0,.1);const o=add(g,TMA,'tma');o.castShadow=false}
 G.scale.setScalar(.001);return G}
