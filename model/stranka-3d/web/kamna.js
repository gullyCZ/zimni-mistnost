/* Krbová kamna BLIST B10 EKO, 8 kW, antracit, v mm. x doprava, y nahoru od podlahy, z dopředu (0 = zadní strana).
   465 x 970 x 390 a trubka 120 podle obchodu. Dvířka, popelník, římsa, sloupky, štěrbiny, hrdlo a klika jsou
   odměřené ze dvou fotek výrobku (sedí na sebe asi na 5 mm). Zadní strana, vnitřek topeniště, rošt, popelník
   uvnitř a tloušťky plechů jsou odhad. Značka výrobce na modelu není. */
import * as THREE from 'three';
import {ohen} from './ohen.js';
import {drevo} from './drevo.js';
export const MIRY={sirka:46.5,vyska:97,hloubka:39,trubka:12};
export function kamna(env){
 const G=new THREE.Group(),PI=Math.PI,V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const B=226,ZB=7,ZF=383,ZD=369,YL=722,YH=743,R=227,SL=199,PD=185;   // půl těla, zadek a líc těla, zapuštěná deska, římsa, oblouk, sloupek
 /* ---------- textury ---------- */
 let s=7;const nah=()=>(s=(s*16807)%2147483647)/2147483647;
 const tex=(n,f,barva)=>{const c=document.createElement('canvas');c.width=c.height=n;const q=c.getContext('2d');f(q,n);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(barva)t.colorSpace=THREE.SRGBColorSpace;return t};
 const zrno=tex(256,(q,n)=>{const d=q.createImageData(n,n);for(let i=0;i<n*n;i++){const v=128+(nah()+nah()-1)*70;d.data.set([v,v,v,255],i*4)}q.putImageData(d,0,0)});
 const cihla=tex(512,(q,n)=>{q.fillStyle='#d9bf98';q.fillRect(0,0,n,n);for(let i=0;i<260;i++){const r=20+nah()*70,x=nah()*n,y=nah()*n,g=q.createRadialGradient(x,y,0,x,y,r),t=nah()<.5?'120,84,48':'255,240,214';g.addColorStop(0,`rgba(${t},.03)`);g.addColorStop(1,`rgba(${t},0)`);q.fillStyle=g;q.fillRect(0,0,n,n)}for(let i=0;i<2600;i++){q.fillStyle=`rgba(${nah()<.6?'96,66,40':'255,246,226'},${.12+nah()*.25})`;const r=.4+nah()*1.3;q.fillRect(nah()*n,nah()*n,r,r)}},true);
 /* ---------- materiály ---------- */
 const mat=(o)=>new THREE.MeshStandardMaterial({envMap:env,...o});
 const LAK=mat({color:0x5a5b5d,roughness:.5,metalness:.35,envMapIntensity:1,bumpMap:zrno,bumpScale:.35,side:THREE.DoubleSide});LAK.name='antracit';
 const LAT=mat({color:0x3a3b3d,roughness:.7,metalness:.2,envMapIntensity:.45,bumpMap:zrno,bumpScale:.35,side:THREE.DoubleSide});LAT.name='antracit-uvnitr';  // stejný lak, jen ve stínu
 const CER=mat({color:0x17181a,roughness:.85,metalness:.1,envMapIntensity:.4,side:THREE.DoubleSide});CER.name='cerna';
 const SAM=mat({color:0xb5aa9c,map:cihla,roughness:.95,metalness:0,envMapIntensity:.4});SAM.name='samot';
 const SRO=mat({color:0xc9c9c6,roughness:.32,metalness:1});SRO.name='sroub';
 const SNU=mat({color:0x4a4540,roughness:1,metalness:0});SNU.name='snura';
 const LIT=mat({color:0x2a2a2b,roughness:.8,metalness:.4,envMapIntensity:.6});LIT.name='litina';
 /* začouzené sklo: okraje a rohy hnědočerné, uprostřed jen slabý závoj a svislé šmouhy, dole tmavý pás */
 const kour=(()=>{const W=384,H=336,c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d'),d=q.createImageData(W,H),g=(w,h)=>{const a=Array.from({length:(w+1)*(h+1)},nah);return(x,y)=>{x*=w;y*=h;const i=Math.min(w-1,x|0),j=Math.min(h-1,y|0),S=t=>t*t*(3-2*t),u=S(x-i),v=S(y-j),k=j*(w+1)+i;return(a[k]*(1-u)+a[k+1]*u)*(1-v)+(a[k+w+1]*(1-u)+a[k+w+2]*u)*v}},n1=g(6,5),n2=g(17,14),n3=g(52,44),sm=g(46,3);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x/W,Y=y/H,n=n1(X,Y)*.55+n2(X,Y)*.3+n3(X,Y)*.15,ex=Math.min(X,1-X)-.045,ey=Math.min(Y,1-Y)-.05,o=1/(1+Math.exp((Math.min(ex*1.05,ey*.95)+ex*ey*2.2-.05-(n-.5)*.19)*30)),r=Math.exp(-(ex*ex*1.2+ey*ey)*42)*(Y>.5?.5:.32);
   /* dole u žhavých uhlíků je sklo zakouřené nejvíc: nerovný tmavý pás, který se nahoru ztrácí */
   const v=1-Y-.054,z=Math.exp(-Math.max(0,v)/(.06+.12*n2(X*.8,.3)+.05*n1(X,.7)))*(.72+.5*n),a=.17+.14*n+.10*(sm(X,Y)-.5)+.74*o+r*.55+.62*z*(1-.3*o),i=(y*W+x)*4,t=Math.max(0,1-a*1.1);d.data.set([15+50*t,10+31*t,6+15*t,255*Math.min(.97,Math.max(.1,a))],i)}
  q.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t})();
 const SKL=mat({color:0xffffff,map:kour,roughness:.38,metalness:0,transparent:true,envMapIntensity:.45,depthWrite:false});SKL.name='sklo';
 /* ---------- pomůcky ---------- */
 const uv=(g)=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();const a=g.attributes.position,n=g.attributes.normal,u=new Float32Array(a.count*2);for(let i=0;i<a.count;i+=3){const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i));for(let k=i;k<i+3;k++){const X=a.getX(k),Y=a.getY(k),Z=a.getZ(k),[p,q]=z>=x&&z>=y?[X,Y]:x>=y?[Z,Y]:[X,Z];u[k*2]=p/110;u[k*2+1]=q/110}}g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g};
 const add=(g,m,n,p=G)=>{const o=new THREE.Mesh(g,m);o.name=n;o.castShadow=o.receiveShadow=true;p.add(o);return o};
 const ob=(x0,x1,y0,y1,r=0,T=THREE.Shape)=>{const p=new T();if(!r){p.moveTo(x0,y0);p.lineTo(x1,y0);p.lineTo(x1,y1);p.lineTo(x0,y1);p.closePath();return p}
  p.moveTo(x0+r,y0);p.lineTo(x1-r,y0);p.absarc(x1-r,y0+r,r,-PI/2,0);p.lineTo(x1,y1-r);p.absarc(x1-r,y1-r,r,0,PI/2);p.lineTo(x0+r,y1);p.absarc(x0+r,y1-r,r,PI/2,PI);p.lineTo(x0,y0+r);p.absarc(x0+r,y0+r,r,PI,1.5*PI);return p};
 const D=(a,b,c,d,r=0)=>ob(a,b,c,d,r,THREE.Path);
 /* plech: tvar v rovině xy, líc v z = z1, tloušťka t dozadu, jemně zaoblené hrany */
 const plech=(sh,z1,t,m,n,p,b=.5)=>{const g=new THREE.ExtrudeGeometry(sh,{depth:t-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:2,curveSegments:72});g.translate(0,0,z1-t+b);return add(uv(g),m,n,p)};
 const kv=(x0,x1,y0,y1,z0,z1,m,n,p,b=.5)=>plech(ob(x0,x1,y0,y1),z1,z1-z0,m,n,p,Math.min(b,(z1-z0)/3,(x1-x0)/3,(y1-y0)/3));
 const val=(r,h,m,n,p,x,y,z,osa='y',seg=36)=>{const g=new THREE.CylinderGeometry(r,r,h,seg);if(osa==='z')g.rotateX(PI/2);if(osa==='x')g.rotateZ(PI/2);g.translate(x,y,z);return add(g,m,n,p)};
 const sroub=(x,y,z,r,p,n='sroub')=>{const g=new THREE.SphereGeometry(r,20,8,0,2*PI,0,PI/2);g.scale(1,.55,1);g.rotateX(PI/2);g.translate(x,y,z);add(g,SRO,n,p);const k=new THREE.PlaneGeometry(r*1.3,r*.26);k.translate(x,y,z+r*.56);add(k,CER,n+'-drazka',p)};
 /* ---------- skříň ---------- */
 for(const S of[-1,1]){                                                     // bok přechází do sloupku se zkosenou vnitřní hranou
  const L=[[B,ZB],[B,ZF-1.5],[B-1.5,ZF],[SL,ZF],[PD,ZD],[PD,ZD-3.2],[PD+1.4,ZD-3.2],[SL+.8,ZF-2],[B-2,ZF-2],[B-2,ZB]],sh=new THREE.Shape();
  L.forEach(([x,z],i)=>sh[i?'lineTo':'moveTo'](S*x,-z));sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:YL,bevelEnabled:false});g.rotateX(-PI/2);add(uv(g),LAK,S<0?'bok-levy':'bok-pravy')}
 kv(-B+2,B-2,0,YL,ZB,ZB+2,LAK,'zada');
 for(const S of[-1,1])kv(S<0?-B+2:B-3,S<0?-B+3:B-2,15,214,ZB+2,ZD-3,LAT,'nika-bok',G,.2);kv(-B+3,B-3,15,214,ZB+2,ZB+3,LAT,'nika-zada',G,.2);
 const pl=ob(-PD-3,PD+3,214,YL);
 pl.holes.push(D(-141,141,462,644,2),D(-107,107,274,354,1),D(155,163,566,582,1),D(155,163,532,561,1));
 plech(pl,ZD,3,LAK,'predni-deska');
 kv(-141,141,434,461,ZD,ZD+3,LAK,'prah',G);
 for(const y of[595,518])sroub(159,y,ZD,4,G,'sroub-zamku');
 kv(146,172,510,603,ZD-8,ZD-4,CER,'zamek-zezadu');
 kv(-B+2,B-2,214,217,ZB+2,ZD-3,LAT,'strop-niky');kv(-B+2,B-2,13,15,ZB+2,ZF-3,LAT,'dno-niky');kv(-SL,SL,1,16,ZF-3,ZF-.4,LAK,'lista-dole');
 /* ---------- topeniště ---------- */
 const z0=19,z1=ZD-4,y0=440,y1=690;
 kv(-B+3,B-3,y0-30,y0-26,z0-8,z1,CER,'dno-pece');
 {const w=380/3;for(let i=0;i<3;i++)kv(i?-190+i*w+.04:-215,i<2?-190+(i+1)*w-.04:215,y0,y1,z0-8,z0+17,SAM,'samot-zada',G,1.2)}
 for(const S of[-1,1])for(let i=0;i<2;i++){const l=(z1-z0-17)/2,a=z0+17+i*l;kv(Math.min(S*190,S*215),Math.max(S*190,S*215),y0,y1,a+.4,a+l-.4,SAM,'samot-bok',G,1.2)}
 for(const[a,b,c,d]of[[-215,-95,z0-8,z1],[95,215,z0-8,z1],[-95,95,z0-8,z0+85],[-95,95,z1-85,z1]])kv(a+.4,b-.4,y0-25,y0,c+.4,d-.4,SAM,'samot-dno',G,1.2);
 for(let i=0;i<11;i++)kv(-91+i*16.6,-81+i*16.6+4,y0-14,y0-3,z0+86,z1-86,LIT,'rost',G,1);
 for(const z of[z0+88,z1-98])kv(-94,94,y0-15,y0-4,z,z+10,LIT,'rost-pricka',G,1);
 kv(-214,214,y1+2,y1+6,z0+60,z1,CER,'clona');kv(-B+3,B-3,YL-4,YL-2,ZB+2,ZD-3,CER,'strop-pece');
 /* ---------- římsa ---------- */
 {const o=ob(-232.5,232.5,-390,0);o.holes.push(D(-57,57,-ZB-170,-ZB-56,56.9));const g=new THREE.ExtrudeGeometry(o,{depth:1.2,bevelEnabled:true,bevelThickness:.4,bevelSize:.4,bevelOffset:-.4,bevelSegments:2,curveSegments:24});g.rotateX(-PI/2);g.translate(0,YH-1.6,0);add(uv(g),LAK,'rimsa')}
 kv(-232.5,232.5,YL,YH-.6,388,390,LAK,'rimsa-predek');kv(-232.5,232.5,YL,YH-.6,0,2,LAK,'rimsa-zadek');
 for(const S of[-1,1])kv(S<0?-232.5:230.5,S<0?-230.5:232.5,YL,YH-.6,2,388,LAK,'rimsa-bok');
 kv(-231,231,YL,YL+1,1,389,LAK,'rimsa-spodek');
 /* ---------- oblouk nad kamny ---------- */
 const ZH=ZF-263,RH=71;                                                     // osa hrdla od zadní strany, otvor v oblouku
 {const p=new THREE.Shape();p.moveTo(R,0);p.absarc(0,0,R,0,PI);p.lineTo(-R+36,0);p.absarc(0,0,R-36,PI,0,true);p.closePath();const o=plech(p,ZF,2,LAK,'oblouk-celo');o.geometry.translate(0,YH,0);
  const q=new THREE.Shape();q.moveTo(R-2.3,0);q.absarc(0,0,R-2.3,0,PI);q.closePath();plech(q,ZB+2,2,LAK,'oblouk-zada').geometry.translate(0,YH,0);const w=new THREE.ShapeGeometry(q,40);w.translate(0,YH,ZB+2.3);add(uv(w),LAT,'oblouk-zada-uvnitr')}
 {const N=8,sw=14,sr=sw/2,A0=23.5*PI/180,A1=47.5*PI/180,za=i=>ZF-376*(.13+.7*i/(N-1)),P=[],NO=[],IV=[],IU=[];
  const hr=[ZB,ZF-1];for(let i=0;i<N;i++)for(let k=0;k<=8;k++)hr.push(za(i)-sr*Math.cos(PI*k/8));for(let k=0;k<=28;k++)hr.push(ZH-RH*Math.cos(PI*k/28));
  const zs=[...new Set(hr.map(v=>+v.toFixed(4)))].sort((a,b)=>a-b);
  const useky=(z,st,di)=>{const e=[0];if(st!==null){const d=Math.min(sr,Math.abs(z-za(st))),k=(sr-Math.sqrt(Math.max(0,sr*sr-d*d)))/R;e.push(A0+k,A1-k)}let r=[...e];if(di){const x=Math.sqrt(Math.max(0,RH*RH-(z-ZH)**2)),f=Math.asin(x/R);r.push(PI/2-f,PI/2+f)}if(st!==null)r.push(PI-e[2],PI-e[1]);r.push(PI);return r};
  const bod=(r,a,z,n)=>{P.push(r*Math.cos(a),YH+r*Math.sin(a),z);NO.push(...n);return P.length/3-1};
  for(let j=0;j+1<zs.length;j++){const a=zs[j],b=zs[j+1];if(b-a<1e-3)continue;const m=(a+b)/2;let st=null;for(let i=0;i<N;i++)if(Math.abs(m-za(i))<sr)st=i;const di=Math.abs(m-ZH)<RH,ua=useky(a,st,di),ub=useky(b,st,di);
   for(let k=0;k<ua.length;k+=2){const n=Math.max(2,Math.ceil((Math.max(ua[k+1]-ua[k],ub[k+1]-ub[k]))/(1.6*PI/180)));
    for(const[r,zn,IX]of[[R,1,IV],[R-2,-1,IU]]){const i0=P.length/3;for(let i=0;i<=n;i++){const t=i/n,x=ua[k]+(ua[k+1]-ua[k])*t,y=ub[k]+(ub[k+1]-ub[k])*t;bod(r,x,a,[zn*Math.cos(x),zn*Math.sin(x),0]);bod(r,y,b,[zn*Math.cos(y),zn*Math.sin(y),0])}
     for(let i=0;i<n;i++){const q=i0+2*i;zn>0?IX.push(q,q+1,q+3,q,q+3,q+2):IX.push(q,q+3,q+1,q,q+2,q+3)}}
    for(const[e,zn]of[[k,-1],[k+1,1]]){const x=ua[e],y=ub[e];if(x<1e-6||x>PI-1e-6)continue;const n1=[-zn*Math.sin(x),zn*Math.cos(x),0],i0=P.length/3;bod(R,x,a,n1);bod(R,y,b,n1);bod(R-2,x,a,n1);bod(R-2,y,b,n1);IV.push(i0,i0+1,i0+3,i0,i0+3,i0+2)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(NO,3));const u=[];for(let i=0;i<P.length;i+=3)u.push(P[i+2]/110,Math.atan2(P[i+1]-YH,P[i])*R/110);g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));for(const[ix,m,n]of[[IV,LAK,'oblouk'],[IU,LAT,'oblouk-uvnitr']]){const o=new THREE.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(ix);add(o,m,n)}}
 /* hrdlo na trubku */
 {const g=new THREE.LatheGeometry([[57.5,-20],[57.5,69.6],[58,70],[59.6,70],[60,69.6],[60,0]].map(([r,y])=>new THREE.Vector2(r,y)),72);g.translate(0,YH,ZH);add(g,LAK,'hrdlo');const v=new THREE.TorusGeometry(60.5,1.4,8,72);v.rotateX(PI/2);v.translate(0,YH+.4,ZH);add(v,LAK,'hrdlo-svar')}
 /* ---------- dvířka: osa pantů vlevo ---------- */
 const DV=new THREE.Group();DV.name='dvirka';const ox=-155,oz=ZD+9;DV.position.set(ox,0,oz);G.add(DV);
 const DVZ=new THREE.Group();{const q=DVZ;q.position.set(-ox,0,-oz);DV.add(q);const f=399,t=2.5,x0=-149,x1=149,a=412,b=676;
  const sh=ob(x0,x1,a,b,1.5);sh.holes.push(D(-87,87,470,620,4));for(const x of[-71,0,71])sh.holes.push(D(x-18,x+18,644,650,2.9));plech(sh,f,t,LAK,'dvirka-celo',q,.8);
  const r=ob(x0,x1,a,b,1.5);r.holes.push(D(x0+2.5,x1-2.5,a+2.5,b-2.5));plech(r,f-1,24,LAK,'dvirka-lem',q,.4);
  const k=ob(-108,108,450,637,3);k.holes.push(D(-87,87,470,620,4));plech(k,f-t,5,LAK,'dvirka-ram',q,.5);
  {const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ob(-93,93,464,626,9).getSpacedPoints(90).slice(0,-1).map(p=>V(p.x,p.y,f-9.5)),true),180,3.6,8,true);add(g,SNU,'tesnici-snura',q)}
  {const o=plech(ob(-96,96,461,629,2),f-10,4,SKL,'sklo',q,.6),a=o.geometry.attributes;o.castShadow=false;for(let i=0;i<a.uv.count;i++)a.uv.setXY(i,(a.position.getX(i)+96)/192,(a.position.getY(i)-461)/168)}
  for(const x of[-45,45])for(const S of[0,1]){const y=S?637:453;kv(x-14,x+14,S?y-14:y-6,S?y+6:y+14,f-17,f-14.5,CER,'prichytka',q);kv(x-14,x+14,S?y+4:y-6,S?y+6:y-4,f-15,f-7,CER,'prichytka-noha',q);val(3.4,7,SRO,'prichytka-sroub',q,x,S?y-1:y+1,f-17,'z',18)}
  /* klika: tvarovaný plech před pravou hranou dvířek, ohyb dozadu do zámku */
  const h=new THREE.Shape();[[142,572],[150,572]].forEach(([x,y],i)=>h[i?'lineTo':'moveTo'](x,y));h.quadraticCurveTo(163,570,163,556);h.lineTo(163,510);h.quadraticCurveTo(163,505,168,501);h.lineTo(172,498);h.quadraticCurveTo(175,495,175,490);h.lineTo(175,431);h.quadraticCurveTo(175,423,167,423);h.lineTo(153,423);h.quadraticCurveTo(145,423,145,431);h.lineTo(145,545);h.lineTo(142,549);h.closePath();
  const o=new THREE.Path();o.moveTo(154,433);o.lineTo(165,433);o.lineTo(165,494);o.quadraticCurveTo(156,494,154,484);o.closePath();h.holes.push(o);plech(h,f+7,3,LAK,'klika',q,.6);
  {const p=new THREE.Shape();[[-(f+5),570],[-(f-21),560],[-(f-36),556],[-(f-36),540],[-(f-21),540],[-(f-14),530],[-(f+5),536]].forEach(([x,y],i)=>p[i?'lineTo':'moveTo'](x,y));p.closePath();const g=new THREE.ExtrudeGeometry(p,{depth:3,bevelEnabled:true,bevelThickness:.4,bevelSize:.4,bevelOffset:-.4,bevelSegments:2});g.rotateY(PI/2);g.translate(157.5,0,0);add(uv(g),LAK,'klika-ohyb',q)}
  val(3.5,12,SRO,'klika-cep',q,153,552,f-8,'x',18);
  for(const[y,l]of[[465,44],[624,44]]){val(5,l/2-.6,LAK,'pant',q,ox,y+l/4+.3,oz);kv(ox,ox+8,y,y+l/2-1,oz-1.5,oz+1.5,LAK,'pant-dvirka',q)}}
 for(const y of[465,624]){val(5,21.4,LAK,'pant',G,ox,y-11.3,oz);kv(ox-4,ox+4,y-22,y-.6,ZD,oz-2,LAK,'pant-skrin')}
 /* ---------- popelník: čelo, regulace vzduchu, madlo a zásuvka ---------- */
 const PO=new THREE.Group();PO.name='popelnik';G.add(PO);
 {const f=390,x0=-117,x1=117,a=265,b=363;plech(ob(x0,x1,a,b,1),f,2,LAK,'popelnik-celo',PO,.7);const r=ob(x0,x1,a,b,1);r.holes.push(D(x0+2,x1-2,a+2,b-2));plech(r,f-1,18.5,LAK,'popelnik-lem',PO,.4);
  const k=new THREE.Shape();k.absarc(-6,321,27,0,2*PI);for(const y of[337,305])k.holes.push(D(-15,3,y-5,y+5,4.4));
  plech(k,f+2.6,2,LAK,'regulace',PO,.4);{const g=new THREE.CircleGeometry(24,40);g.translate(-6,321,f+.15);add(g,LIT,'regulace-pod',PO)}
  val(5,5,LAK,'regulace-cep',PO,-6,321,f+4,'z',6);for(const x of[-37,25])val(3.2,5,LAK,'regulace-doraz',PO,x,321,f+2,'z',16);
  {const y=288,z=f+31,c=new THREE.CurvePath(),A=V(-72,y,f),A1=V(-72,y,z-9),A2=V(-63,y,z),B2=V(43,y,z),B1=V(52,y,z-9),E=V(52,y,f);c.add(new THREE.LineCurve3(A,A1));c.add(new THREE.QuadraticBezierCurve3(A1,V(-72,y,z),A2));c.add(new THREE.LineCurve3(A2,B2));c.add(new THREE.QuadraticBezierCurve3(B2,V(52,y,z),B1));c.add(new THREE.LineCurve3(B1,E));add(new THREE.TubeGeometry(c,120,4.5,14),LAK,'madlo',PO)}
  kv(-103,103,276,278,45,f-20,CER,'zasuvka-dno',PO);kv(-103,103,278,338,45,47,CER,'zasuvka-zada',PO);kv(-103,103,278,338,f-24,f-22,CER,'zasuvka-predek',PO);for(const S of[-1,1])kv(S<0?-105:103,S<0?-103:105,276,338,45,f-22,CER,'zasuvka-bok',PO)}
 const OH=ohen(G,DVZ);for(const m of[LAT,CER,LIT,SNU])OH.zare(m);OH.zare(LAK,1,'saLak');OH.zare(SAM,1.6,'saSam');
 G.traverse(o=>{if(o.name==='sklo')o.renderOrder=2});
 const DR=drevo(env,366);G.add(DR);
 G.userData={ohen:OH,drevo:v=>{DR.visible=v},dvirka:u=>{DV.rotation.y=-u*PI/180},popelnik:d=>{PO.position.z=d*10},lak:LAK};
 G.scale.setScalar(.001);return G}
