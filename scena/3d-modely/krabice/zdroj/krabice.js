/* Rozvodná krabice 6455-11 (černý plast), v mm. x doprava, y nahoru, z = od zdi do místnosti (0 = zeď).
   Podle obchodu 125 x 125 x 45 i s vývodkami; tvar a poměry podle čelní a šikmé fotky, detaily jsou odhad. Značka výrobce na modelu není. */
import * as THREE from 'three';
export const MIRY={sirka:12.5,telo:8.8,hloubka:4.5};
export function krabice(env){
 const G=new THREE.Group(),PI=Math.PI,V2=THREE.Vector2,V3=THREE.Vector3;
 /* jemné zrno plastu */
 const zrno=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),d=q.createImageData(256,256);let s=7;for(let i=0;i<d.data.length;i+=4){s=(s*16807)%2147483647;const v=110+(s%90);d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}q.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t})();
 const plast=(color,roughness,k,o={})=>new THREE.MeshStandardMaterial({color,roughness,metalness:0,envMap:env,envMapIntensity:k,...o});
 const zr=r=>{const t=zrno.clone();t.repeat.set(r,r);t.needsUpdate=true;return t};
 const P=plast(0x0f0f10,.5,.75,{bumpMap:zr(.045),bumpScale:.35}),PK=plast(0x0f0f10,.48,.75,{bumpMap:zr(6),bumpScale:.35}),LESK=plast(0x09090a,.34,.8),MAT=plast(0x0b0b0c,.46,.75),TMA=plast(0x070708,.9,.4),KOV=new THREE.MeshStandardMaterial({color:0xd9d9d8,roughness:.24,metalness:1,envMap:env,envMapIntensity:1.3});
 const add=(g,m,p=G)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;p.add(o);return o};
 /* mnohoúhelník se zaoblenými rohy: body [x, y, poloměr] */
 const zaobli=(b,T=THREE.Shape)=>{const s=new T(),n=b.length;b.forEach(([x,y,r],i)=>{const a=b[(i+n-1)%n],c=b[(i+1)%n],u=new V2(a[0]-x,a[1]-y).normalize(),w=new V2(c[0]-x,c[1]-y).normalize(),uh=Math.acos(Math.max(-1,Math.min(1,u.dot(w)))),d=r/Math.tan(uh/2),p=[x+u.x*d,y+u.y*d],q=[x+w.x*d,y+w.y*d];i?s.lineTo(...p):s.moveTo(...p);const k=4/3*Math.tan((PI-uh)/4)*r;s.bezierCurveTo(p[0]-u.x*k,p[1]-u.y*k,q[0]-w.x*k,q[1]-w.y*k,...q)});s.closePath();return s};
 const osmi=(a,c,r)=>zaobli([[a,-a+c,r],[a,a-c,r],[a-c,a,r],[-a+c,a,r],[-a,a-c,r],[-a,-a+c,r],[-a+c,-a,r],[a-c,-a,r]]);
 const vytah=(s,z0,z1,b,m,p=G,seg=4)=>{const o=add(new THREE.ExtrudeGeometry(s,{depth:z1-z0-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:seg,curveSegments:14}),m,p);o.position.z=z0+b;return o};
 const soustruh=(p,m,par=G,n=96)=>{const o=add(new THREE.LatheGeometry(p.map(q=>new V2(...q)),n),m,par);o.rotation.x=PI/2;return o};   // osa míří od zdi
 const oblouk=(cx,cz,r,a0,a1,n=6)=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*PI/180;return[cx+r*Math.cos(a),cz+r*Math.sin(a)]});
 /* spodek krabice a patky na přišroubování v protilehlých rozích */
 const T=44,VIKO=29.5,VRCH=36.2;
 vytah(osmi(42.6,19,7),0,VIKO+.4,.8,P);
 for(const s of[1,-1]){const t=zaobli([[20,-24,1],[24,-44.6,2],[37,-44.6,3],[39.5,-46.4,2.6],[46.4,-46.4,4],[46.4,-39.5,2.6],[44.6,-37,3],[44.6,-24,2],[24,-20,1]]);const h=new THREE.Path();h.absellipse(41,-41,2.5,2.5,0,2*PI);t.holes.push(h);const h2=new THREE.Path();h2.absellipse(35.2,-42.2,1.2,1.2,0,2*PI);t.holes.push(h2);const o=vytah(t,0,3.2,.5,P);o.rotation.z=s>0?0:PI}
 /* víčko: tenká spára, deska s oblou hranou, nahoře zapuštěné pole na označení */
 vytah(osmi(41.8,19,7),VIKO,VIKO+1,0,TMA);
 vytah(osmi(T,20.5,8),VIKO+.8,VRCH-1.4,.7,P);
 const R=34,H=8.6;                                            // vypouklý střed: poloměr a výška
 const horni=osmi(T,20.5,8),pole=new THREE.Path(),a1=Math.asin(18/35.2),yk=35.2*Math.cos(Math.asin(19.4/35.2));
 pole.moveTo(-19.4,yk);pole.lineTo(-19.4,40.4);pole.quadraticCurveTo(-19.4,41.6,-18.2,41.6);pole.lineTo(18.2,41.6);pole.quadraticCurveTo(19.4,41.6,19.4,40.4);pole.lineTo(19.4,yk);{const a=Math.asin(19.4/35.2);for(let i=1;i<24;i++){const t=a-2*a*i/24;pole.lineTo(35.2*Math.sin(t),35.2*Math.cos(t))}}pole.closePath();horni.holes.push(pole);
 vytah(horni,VRCH-1.9,VRCH,.55,P,G,5);
 {const r=(R*R+H*H)/(2*H),am=Math.asin((R+.2)/r)*180/PI,p=oblouk(0,VRCH+H-r,r,90,90-am,40).map(([x,z])=>[Math.max(x,0),z]);p.push([R+.3,VRCH-1.2]);soustruh(p.reverse(),PK,G,160)}
 /* nápisy: jemně vystouplé písmo ve stejném plastu */
 const napis=(w,h,f,lesk)=>{const k=16,mk=(bg,kr)=>{const c=document.createElement('canvas');c.width=w*k;c.height=h*k;const q=c.getContext('2d');q.scale(k,k);q.fillStyle=bg;q.fillRect(0,0,w,h);kr(q);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t};
  const pis=(q,b,dx=0,dy=0)=>{q.save();q.translate(dx,dy);q.fillStyle=q.strokeStyle=b;q.textAlign='center';q.textBaseline='middle';q.lineCap='round';f(q);q.restore()};
  const map=mk(lesk?'#0f0f10':'#141416',q=>{pis(q,'rgba(255,255,255,.26)',-.11,-.11);pis(q,'#050506',.12,.13);pis(q,lesk?'#161618':'#1a1a1c')}),bump=mk('#606060',q=>{q.filter='blur(1px)';pis(q,'#ffffff')});map.colorSpace=THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w,h),plast(0xffffff,lesk?.36:.5,.75,{map,bumpMap:bump,bumpScale:2.2,polygonOffset:true,polygonOffsetFactor:-1}))};
 {const p=new THREE.Shape();p.moveTo(-20,24);p.lineTo(20,24);p.lineTo(20,42);p.lineTo(-20,42);const o=add(new THREE.ShapeGeometry(p),LESK);o.position.z=VRCH-1.15;const n=napis(29,6.2,q=>{q.font='300 6.1px "DejaVu Sans","Liberation Sans",Arial,sans-serif';q.fillText('6455-x.P',14.5,3.3,28)},true);n.position.set(0,38.1,VRCH-1.1);n.receiveShadow=true;G.add(n)}
 /* čtyři ramena se šrouby v rozích */
 for(let i=0;i<4;i++){const A=new THREE.Group();G.add(A);A.rotation.z=PI/4+i*PI/2;const r0=26.4,r1=47.6,rh=6.4,s=new THREE.Shape();            // místní x = ven od středu
  const u=Math.atan2(rh-7.2,r1-r0)*-1,a=PI/2-u;s.moveTo(r0+.8,-7.4);s.lineTo(r1+rh*Math.cos(-a),rh*Math.sin(-a));s.absarc(r1,0,rh,-a,a,false);s.lineTo(r0+.8,7.4);s.quadraticCurveTo(r0,7.4,r0,6.6);s.lineTo(r0,-6.6);s.quadraticCurveTo(r0,-7.4,r0+.8,-7.4);
  const h=new THREE.Path();h.absarc(r1,0,3.9,0,2*PI,true);s.holes.push(h);const top=VRCH+5;vytah(s,VRCH-7,top,.75,P,A,5);
  const c=soustruh([[0,VRCH-6.9],[4.4,VRCH-6.9],[4.4,VRCH-7]],TMA,A,40);c.position.x=r1;const sl=soustruh([[7.1,0],[7.1,VRCH-7.2],[6.2,VRCH-6.6]].map(([r,z])=>[r-1.1,z]),P,A,40);sl.position.x=r1;
  /* šroub s křížovou drážkou */
  const S=new THREE.Group();S.position.set(r1,0,0);S.rotation.z=.35+i*.9;A.add(S);const hl=top-1.5;soustruh([[2.95,hl-3],[2.95,hl-.75],...oblouk(2.3,hl-.65,.65,0,80,5),[1.4,hl+.12],[0,hl+.16]],KOV,S,48);
  for(const w of[0,PI/2]){const o=add(new THREE.BoxGeometry(3.3,.72,.5),TMA,S);o.position.z=hl-.05;o.rotation.z=w;o.castShadow=false}soustruh([[0,hl+.21],[.75,hl+.21],[.75,hl]],TMA,S,20).castShadow=false;
  if(i===2){const n=napis(13.4,6.6,q=>{q.font='300 5.3px "DejaVu Sans","Liberation Sans",Arial,sans-serif';q.fillText('IP67',6.7,3.5,12.4)});n.position.set(35.1,0,top+.03);n.rotation.z=PI;n.receiveShadow=true;A.add(n)}}
 /* čtyři vývodky: závitový krček a převlečná matice s vroubkováním, na konci zaslepený těsnicí kroužek */
 const matice=(()=>{const N=288,L=[[45.4,.93,0],[46,.985,.4],[46.6,1,1],[55.2,1,1],[56.6,.985,.8],[58.2,.945,.4],[59.8,.885,.1],[61.2,.8,0],[62.1,.71,0],[62.5,.62,0]],p=[],ix=[];
  const pr=a=>{const d=((a%(PI/3))+PI/3)%(PI/3)-PI/6,f=Math.abs(d),h=PI/6-f;if(h<.2)return[13.05/Math.cos(h),0];const t=Math.min(1,(h-.2)/.04)*Math.min(1,(PI/6-h)/.001+1);return[13.75,t*(.5+.5*Math.cos((f)*62))]};        // šest hladkých plošek, mezi nimi vroubky
  L.forEach(([z,f,v],k)=>{for(let j=0;j<=N;j++){const a=2*PI*j/N,[r,d]=pr(a),q=(r-d*.75*v)*f;p.push(q*Math.cos(a),q*Math.sin(a),z);if(k&&j){const e=k*(N+1)+j;ix.push(e,e-N-2,e-N-1,e,e-1,e-N-2)}}});
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g=g.toNonIndexed();return hrany(g,.5)})();
 for(let i=0;i<4;i++){const A=new THREE.Group();G.add(A);A.position.z=16.5;A.rotation.set(0,PI/2,0);A.rotation.order='ZYX';A.rotation.z=i*PI/2;
  soustruh([[14.2,41.8],[14.2,42.9],[13.6,43.4],[11.6,43.4],[11.6,46]],P,A);const z=[];for(let k=0;k<3;k++)z.push([10.9,43.3+k*.85],[11.7,43.7+k*.85]);soustruh(z,MAT,A);
  add(matice,MAT,A);soustruh([[13.2,45.45],[9,45.45]],TMA,A);
  soustruh([[8.6,62.4],[8.2,62.5],[7.7,62.1],[7.5,60.6],[6.6,60.4],[0,60.4]],LESK,A,64)}
 G.scale.setScalar(.001);return G}
/* hladké stínování, ostré hrany jen tam, kde se plochy lámou víc než o daný úhel */
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
function hrany(g,u){return toCreasedNormals(g,u)}
