/* Rabalux 8271 Oslo: nástěnné světlo, rozměry v mm: od zdi 280, výška 265, klobouk 240.
   Výsledek je v metrech, osa Z nahoru, zeď je x = 0 a z = 0 je nejnižší bod baňky.
   kov, hrana = textury patiny. Vrací dily [síť, materiál, vrstva] a kov (materiál těla).
   Vrstvy: teleso, banka a žárovky cira, mlecna, eglo. Baňka a žárovky se zapínají zvlášť.
   ID je stejné jako název složky modelu, ve scéně ho každé světlo nese v userData.model. */
import * as THREE from 'three';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const ID='rabalux-8271-oslo';
export function oslo(kov,hrana){
const AX=160;
const opak=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(9,9);return t};
const KOV=new THREE.MeshStandardMaterial({map:opak(kov),metalness:.15,roughness:.55,side:THREE.DoubleSide}),HRANA=new THREE.MeshStandardMaterial({map:opak(hrana),metalness:.15,roughness:.5,side:THREE.DoubleSide});
const VNITREK=KOV.clone();VNITREK.color.set(0x9a8f88);
const barva=(c,r=.5,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,side:THREE.DoubleSide,emissive:c,emissiveIntensity:e});
const sklo=(b,kraj,z)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{b:{value:new THREE.Color(b)},k:{value:kraj},z:{value:z}},
 vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
 fragmentShader:'uniform vec3 b;uniform float k,z;varying vec3 n,v;void main(){float f=abs(dot(normalize(n),normalize(v)));vec3 N=normalize(n)*(dot(n,v)<0.?-1.:1.);float h=pow(max(dot(reflect(-normalize(vec3(.5,.55,.65)),N),normalize(v)),0.),70.)*.55;float a=z+k*pow(1.-f,3.);gl_FragColor=vec4(mix(b,vec3(1.),h),clamp(a+h,0.,1.));\n#include <colorspace_fragment>\n}'});
const sit=(p,u,ix)=>{let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);return toCreasedNormals(g,.61)};
function soustruh(prof,osa='z',c=[AX,0,0],N=72){const p=[],u=[],ix=[];let s=0;prof.forEach(([r,h],k)=>{if(k)s+=Math.hypot(r-prof[k-1][0],h-prof[k-1][1]);for(let j=0;j<=N;j++){const a=2*Math.PI*j/N+Math.PI,co=Math.cos(a),si=Math.sin(a);p.push(...(osa==='z'?[c[0]+r*co,c[1]+r*si,c[2]+h]:[c[0]+h,c[1]+r*co,c[2]+r*si]).map(q=>q/1000));u.push(Math.max(r,8)*(a-Math.PI)/1000,s/1000);if(k&&j){const q=k*(N+1)+j;ix.push(q,q-1,q-N-2,q,q-N-2,q-N-1)}}});return sit(p,u,ix)}
const arc=(cx,cz,rx,rz,a0,a1,n=12)=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180;return[cx+rx*Math.cos(a),cz+rz*Math.sin(a)]});
const hladce=(p,n=6)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(i-1,0)],b=p[i],c=p[i+1],d=p[Math.min(i+2,p.length-1)];for(let k=0;k<n;k++){const t=k/n;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t**3)))}}o.push(p[p.length-1]);return o};
const dil=[];const T_=(g,m,v='teleso')=>dil.push([g,m,v]);
T_(soustruh([[0,28],[48,28],...arc(48,24,5,4,90,0,6),[53,5],[55,4.5],[55,0]],'x',[0,0,210]),KOV);T_(soustruh(arc(49.6,25.6,3.4,2.7,95,-5,6),'x',[.4,0,210]),HRANA);
for(const y of[-43,43])T_(soustruh([[0,9],...arc(0,5,4,4,88,0,6),[4,0]],'x',[27.5,y,210],20),HRANA);
T_(soustruh([[7,0],[7,AX-28]],'x',[28,0,210],32),KOV);T_(soustruh([[7,4],[10,1],[10.5,0]],'x',[28,0,210],32),HRANA);
T_(soustruh([[9.5,199],[9.5,220],...arc(8.5,220,1,1.5,0,90,4),[6,222],[6.5,224],...arc(0,224,6.5,4.4,0,85,8)]),KOV);T_(soustruh([[3.6,229],...arc(0,234,3.6,3.2,0,90,6)],'z',[AX,0,0],20),HRANA);
T_(soustruh([[12,191],...arc(13.5,193.5,2,2.5,-90,0,4),...arc(13.5,196.5,2,2.5,0,90,4),[9,199]]),HRANA);
T_(soustruh([[28,160],[31.5,160],[31.5,164],...arc(0,164,31.5,29,0,66,18),[12,192]]),KOV);T_(soustruh(arc(31.3,161.3,1,1.3,-90,90,6)),HRANA);T_(soustruh([[28.5,162],[28.5,125.5],[30.5,124],[30.5,103]]),KOV);
const h1=[[30,104.5],[48,100],[65,93.5]],h2=[[66,90.5],[92,81],[112,71],[119,66.8]],hh=[...hladce(h1),...hladce(h2)];
T_(soustruh(hh,'z',[AX,0,0],120),KOV);T_(soustruh(hh.map(([r,z])=>[r,z-1.6]).reverse(),'z',[AX,0,0],120),VNITREK);T_(soustruh(arc(118.6,66,1.4,1.4,-180,180,10),'z',[AX,0,0],120),HRANA);T_(soustruh(arc(65,92,1.5,1.5,-60,100,8),'z',[AX,0,0],96),HRANA);
T_(soustruh([[14,88],[17,84],[18,86],[18,104]]),barva(0x1a1a1a));
{const b=hladce([[113,176],[96,166],[75,163],[52,173],[39,190],[35.5,210],[39,231],[51,252],[72,263.8],[95,256],[114,240.5],[135,231],[158,229],[180,232],[195,242],[196,253.5],[187,259.5],[177,257]],9),p=[],u=[],ix=[];let s=0;
 b.forEach((q,i)=>{const a=b[Math.max(i-1,0)],c=b[Math.min(i+1,b.length-1)],l=Math.hypot(c[0]-a[0],c[1]-a[1]),nx=-(c[1]-a[1])/l,nz=(c[0]-a[0])/l;if(i)s+=Math.hypot(q[0]-a[0],q[1]-a[1]);[[-7,-1.1],[7,-1.1],[7,1.1],[-7,1.1]].forEach(([y,t],j)=>{p.push((q[0]+nx*t)/1000,y/1000,(q[1]+nz*t)/1000);u.push(s/1000,j*.007);if(i){const f=i*4+j,g=i*4+(j+1)%4;ix.push(f,g,g-4,f,g-4,f-4)}})});ix.push(0,1,2,0,2,3);const e=(b.length-1)*4;ix.push(e,e+1,e+2,e,e+2,e+3);T_(sit(p,u,ix),HRANA)}
const SK=sklo(0xf2f2ee,.42,.03);T_(soustruh([...arc(0,72,72,72,-90,0,28),[72,77],[86,77.5]],'z',[AX,0,0],96),SK,'banka');T_(soustruh(arc(0,72,72.6,1.2,-90,90,4),'z',[AX,0,0],96),sklo(0xffffff,.12,.05),'banka');
const DNO=117,A60=[[0,.01],[4.5,16],[16,27],[30,30],[44,27],[57,20],[68,15.5],[79,13.5]],EG=[[0,.01],[1,4.5],[3,7.3],[5,10.2],[8,17.5],[12,23.4],[18,28.3],[25,31.2],[32,32],[40,30.8],[50,28.9],[60,27.1],[70,25.3],[80,23.5],[90,21.5],[100,19.5],[108,17.6],[113,14.5],[116,13]];
const zar=(t,d)=>soustruh(hladce(t.map(([x,r])=>[r,DNO-d+x])),'z',[AX,0,0],56),VL=barva(0xe0a03c,.5,.45);
T_(zar(A60,105),sklo(0xf4f2ea,.5,.05),'cira');T_(soustruh([[0,40],[2.2,41],[2.6,70],[7,84]],'z',[AX,0,0],20),sklo(0xffffff,.3,.12),'cira');
for(const a of[45,135,225,315]){const c=a*Math.PI/180;T_(soustruh([[0,30],[1,30.3],[1,62],[0,62.3]],'z',[AX+8*Math.cos(c),8*Math.sin(c),0],8),VL,'cira')}
T_(zar(A60,105),barva(0xeeebe2,.5,.12),'mlecna');
T_(zar(EG,142),sklo(0xd9973f,.45,.24),'eglo');T_(soustruh([[0,23],[1.6,24],[2,63],[7,87]],'z',[AX,0,0],20),sklo(0xffe6b8,.3,.15),'eglo');
{const p=[],u=[],ix=[],n=220;for(let q=0;q<=n;q++){const t=q/n,a=8*Math.PI*t,r=7+9*Math.sin(Math.PI*Math.min(t*1.15+.12,1)),z=DNO-142+24+62*t;[[-.5,-2],[.5,-2],[.5,2],[-.5,2]].forEach(([dr,dz],j)=>{p.push((AX+(r+dr)*Math.cos(a))/1000,(r+dr)*Math.sin(a)/1000,(z+dz)/1000);u.push(0,0);if(q){const f=q*4+j,g=q*4+(j+1)%4;ix.push(f,g,g-4,f,g-4,f-4)}})}T_(sit(p,u,ix),VL,'eglo')}
return{dily:dil,kov:KOV}}
