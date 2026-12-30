/* Plochý naražeč (nasouvá se na hrdlo sudu ze strany). Jediná změřená míra: 110 mm od spodního okraje kužele po horní závit, ostatní je odhad z fotky.
   mm; z = 0 je spodní okraj kužele, tedy vršek hrdla sudu; x = směr páky, y = dozadu */
import * as THREE from 'three';
export const MIRY={zavit:11,paka:13.2,pakaStrana:8.4,plyn:7,kuzel:8.3};
/* ateliérové okolí: svislé světlé a tmavé pásy, aby nerez vypadal jako na předloze */
export function studio(R){
 const c=document.createElement('canvas');c.width=1024;c.height=512;const q=c.getContext('2d');
 const g=q.createLinearGradient(0,0,1024,0),P=[[0,132],[.05,205],[.085,240],[.12,170],[.19,92],[.25,120],[.3,215],[.335,248],[.37,172],[.44,96],[.5,118],[.55,208],[.58,150],[.63,100],[.68,186],[.72,244],[.755,178],[.82,88],[.88,116],[.93,192],[1,132]];
 for(const[p,v]of P)g.addColorStop(p,`rgb(${v},${v},${v})`);q.fillStyle=g;q.fillRect(0,0,1024,512);
 const u=q.createLinearGradient(0,0,0,512);u.addColorStop(0,'rgba(168,170,173,.75)');u.addColorStop(.1,'rgba(196,198,201,.62)');u.addColorStop(.2,'rgba(236,238,241,.6)');u.addColorStop(.28,'rgba(240,242,245,.42)');u.addColorStop(.36,'rgba(214,216,219,.25)');u.addColorStop(.43,'rgba(110,113,118,.35)');u.addColorStop(.5,'rgba(110,113,118,.12)');u.addColorStop(.72,'rgba(128,131,136,.06)');u.addColorStop(.86,'rgba(176,178,181,.5)');u.addColorStop(1,'rgba(196,198,201,.85)');q.fillStyle=u;q.fillRect(0,0,1024,512);
 const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;const pm=new THREE.PMREMGenerator(R);return pm.fromEquirectangular(t).texture}
/* vedeni: nepovinné dráhy hadic v mm {pivo:[...],plyn:[...]}, jinak jen krátké konce */
export function narazec(env,vedeni){
 const G=new THREE.Group(),V=THREE.Vector3,PI=Math.PI;
 const mat=(color,roughness,k=1.2,o={})=>new THREE.MeshStandardMaterial({color,roughness,metalness:1,envMap:env,envMapIntensity:k,side:THREE.DoubleSide,...o});
 const N=mat(0xe6e4e2,.13),L=mat(0xf0efee,.1),M=mat(0xe2e0de,.24,1.3),TM=mat(0x8b8a89,.42,.8),ZT=mat(0xdddcda,.3,1.25),C=mat(0x232426,.42,.75,{metalness:0}),CH=mat(0x0c0c0d,.7,.4,{metalness:0});
 const add=(g,m,p=G)=>{const o=new THREE.Mesh(g,m);p.add(o);return o};
 const hlad=(p,n)=>new THREE.CatmullRomCurve3(p.map(([r,z])=>new V(r,z,0)),false,'centripetal').getPoints(n).map(v=>[v.x,v.y]);
 const lat=(p,m,n=96,par=G,a0=0,da=2*PI)=>{const o=add(new THREE.LatheGeometry(p.map(([r,z])=>new THREE.Vector2(r,z)),n,a0,da),m,par);o.rotation.x=PI/2;return o};
 /* hrana s malým zaoblením: válec r od z0 do z1 */
 const val=(r,z0,z1,m,par=G,n=72,b=.7)=>lat([[0,z0],[r-b,z0],...Array.from({length:5},(_,i)=>{const t=PI/2*i/4;return[r-b+b*Math.sin(t),z0+b-b*Math.cos(t)]}),...Array.from({length:5},(_,i)=>{const t=PI/2*i/4;return[r-b+b*Math.cos(t),z1-b+b*Math.sin(t)]}),[0,z1]],m,n,par);
 /* deska ve svislé rovině x-z, tlustá d ve směru y, střed y0 */
 const deska=(b,d,y0,m,bev=1,par=G,hladka=false)=>{const s=new THREE.Shape();if(hladka){const c=new THREE.CatmullRomCurve3(b.map(([x,z])=>new V(x,z,0)),true,'centripetal').getPoints(120);s.setFromPoints(c.map(v=>new THREE.Vector2(v.x,v.y)))}else s.setFromPoints(b.map(q=>new THREE.Vector2(...q)));
  const g=new THREE.ExtrudeGeometry(s,{depth:d-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:5,curveSegments:12});const o=add(g,m,par);o.rotation.x=PI/2;o.position.y=y0+d/2-bev;return o};
 /* kužel s vyhrnutým okrajem */
 lat(hlad([[33,2.5],[34.5,.6],[37,0],[38.8,1.2],[39.2,3],[38.2,4.8],[36.4,5.2],[35.2,5.6]],36),L,144);
 lat([[35.3,5.5],[33,8.5],[18.6,26.5]],N,144);lat([[33,2.5],[31,5],[15,23]],TM,96);
 /* čelist, která se nasune pod límec hrdla: jen kus obvodu, vepředu vlevo je otevřená */
 {const p=[[37.6,3.6],[40.3,3.4],[41.4,2],[41.4,-11.2],[40.2,-13],[31,-13],[30.4,-12],[31,-10.6],[37.6,-10.6]],a0=.2,da=3.62;lat([...p,p[0]],N,96,G,a0,da);
  for(const a of[a0,a0+da]){const s=new THREE.Shape(p.map(q=>new THREE.Vector2(...q))),o=add(new THREE.ShapeGeometry(s),L);o.rotation.set(PI/2,a-PI/2,0,'ZYX');o.matrixAutoUpdate=false;const e=new V(Math.sin(a),-Math.cos(a),0);o.matrix.makeBasis(e,new V(0,0,1),new V().crossVectors(e,new V(0,0,1)))}}
 /* tělo */
 val(17.8,25.5,29.5,L);val(16.2,28,44,N);val(17,43.4,53.5,N);val(15.2,53,57,L);
 lat([[15.2,57],[14.6,57.2],[11.9,57]],M);
 /* boční ramena rámu */
 deska([[13,30],[19.5,32],[21.5,48],[21,62],[23.4,66],[23.4,80],[20.5,87],[14,88],[12.6,80],[13.4,60]],17,0,N,1.4);
 deska([[-13,30],[-19.5,34],[-21.5,46],[-21,58],[-19.5,66],[-15,68.5],[-12.8,64]],17,0,N,1.4);
 /* sonda: trubka s drážkami a nahoře závit na hadici s pivem */
 val(12.2,50,78,M);val(11.3,70,94.6,N);val(10.9,94,95.4,TM);val(11.3,95,101,N);
 {const t=[[10.4,100]];for(let i=0;i<5;i++){const z=100.4+i*1.82;t.push([10.4,z],[11.45,z+.62],[11.45,z+.92],[10.4,z+1.6])}t.push([10.6,109.4],[10,110],[8.7,110],[8.2,109.2],[8.2,88],[0,88]);lat(t,N,96)}
 lat([[8.15,108],[8.15,90],[0,90]],TM,64);
 /* páka: dvě lišty po stranách sondy, vpředu spojené černou gumou, vzadu nese černé madlo */
 const LP=[[-17,66.3],[-13.6,63.2],[-10.6,63.6],[21.5,82.5],[24.5,87.4],[23,92.4],[19.4,94],[15,92.6],[-15.6,74.6],[-18,71]];
 for(const y of[-17.4,17.4])deska(LP,5.2,y,N,1.1);
 for(const y of[-20.6,20.6]){const o=val(3.4,-.9,.9,L,new THREE.Group(),40,.5);const g=o.parent;g.rotation.x=PI/2;g.position.set(18.2,y,87.6);G.add(g)}
 {const u=new THREE.Group();G.add(u);u.position.set(24.5,0,94.5);u.rotation.y=-.62;                       // místní x = podél madla
  const kv=(x0,x1,y,z,m,b=1)=>{const s=[[x0,-z/2],[x1,-z/2],[x1,z/2],[x0,z/2]];return deska(s,y,0,m,b,u)};kv(-9.5,1.5,40,8.4,N,1.6);kv(-1,8,20,12.5,L,1.8)}
 const HP=[[29.6,103.8],[36,108],[44,113.4],[52,119],[60,125.6],[66,130.2],[71,131.8],[76,130],[80,124],[82.6,114],[84,103],[83.8,92.6],[81.6,86.6],[76.6,84],[71,85],[66,86.8],[58,86.2],[50,85.6],[44.6,84],[40.4,81.4],[37.2,82.6],[34,89],[30.6,96]];
 deska(HP,24,0,C,5.2,G,true);
 {const c=new THREE.CatmullRomCurve3(HP.map(([x,z])=>new V(x,0,z)),true,'centripetal');add(new THREE.TubeGeometry(c,200,.34,6,true),CH)}
 /* guma přes konce lišt */
 {const u=new THREE.Group();G.add(u);u.position.set(-16.6,0,68.2);u.rotation.y=-.55;{const ob=(x0,x1,z0,z1,q)=>{const o=[];for(const[cx,cz,a]of[[x1-q,z1-q,0],[x0+q,z1-q,1],[x0+q,z0+q,2],[x1-q,z0+q,3]])for(let i=0;i<=6;i++){const t=PI/2*(a+i/6);o.push([cx+q*Math.cos(t),cz+q*Math.sin(t)])}return o};deska(ob(-3.6,1.8,-6.8,6.8,2.4),46.5,0,C,2.4,u)}for(const y of[-21,21])deska([[-3,-5.6],[4,-5.9],[6.2,-4],[6.2,3],[4,4.8],[-3,5.6]],3.8,y,C,1.6,u)}
 /* vývod na plyn: jde do strany proti páce, mírně nahoru; matice a hadičník */
 const smer=new V(-.95,.17,.26).normalize(),PL=new THREE.Group();PL.quaternion.setFromUnitVectors(new V(0,0,1),smer);PL.position.set(0,0,35);G.add(PL);
 const sest=(R,z0,z1,m,par,b=1.3)=>{const s=new THREE.Shape(Array.from({length:6},(_,i)=>new THREE.Vector2(R*Math.cos(i*PI/3+.3),R*Math.sin(i*PI/3+.3)))),o=add(new THREE.ExtrudeGeometry(s,{depth:z1-z0-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:4}),m,par);o.position.z=z0+b;return o};
 val(9.2,8,38,N,PL);val(10,33,37.4,L,PL);sest(14.6,37.6,50,M,PL);val(9.2,49.6,50.6,L,PL,48,.4);
 {const t=[[4.4,50]];for(let i=0;i<4;i++){const z=56+i*3.6;t.push([3.9,z],[4.5,z+.5],[4,z+3.4])}t.push([3.9,70.6],[3.4,71.4],[2.4,71.4],[2.4,60],[0,60]);lat(t,L,48,PL)}lat([[2.35,71],[2.35,62],[0,62]],TM,32,PL);
 /* zátka zpětného ventilu na boku */
 {const o=val(7.4,0,4,ZT,new THREE.Group(),56,1.2),g=o.parent;g.quaternion.setFromUnitVectors(new V(0,0,1),new V(-.42,-.907,0));g.position.set(-15.5,-9.5,34);G.add(g);const q=val(8.6,-9,1.2,N,g,56,1)}
 /* hadice: samostatná vrstva, jde skrýt */
 const HG=new THREE.Group();G.add(HG);const PE=new THREE.MeshPhysicalMaterial({color:0xe9ecec,roughness:.35,envMap:env,envMapIntensity:.8,transparent:true,opacity:.86}),MO=new THREE.MeshStandardMaterial({color:0x2b5f9e,roughness:.4,envMap:env,envMapIntensity:.8});
 sest(15.4,101.5,116,M,HG);val(9,115.6,118,L,HG,48,.6);
 const had=(b,r,m,par)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(b.map(q=>new V(...q)),false,'centripetal'),90,r,24,false),m,par);
 had(vedeni?.pivo||[[0,0,117.5],[0,0,130],[-2,0,146],[-12,2,166],[-32,5,180],[-58,8,186]],6.4,PE,HG);
 const PH=new THREE.Group();PH.quaternion.copy(PL.quaternion);PH.position.copy(PL.position);HG.add(PH);vedeni?.plyn?had(vedeni.plyn,5.6,MO,HG):had([[0,0,56],[0,0,72],[0,0,86],[2,1,104],[10,2,120]],5.6,MO,PH);val(6.9,58,65,L,PH,40,.5);
 G.userData.hadice=HG;HG.visible=false;
 G.scale.setScalar(.001);return G}
