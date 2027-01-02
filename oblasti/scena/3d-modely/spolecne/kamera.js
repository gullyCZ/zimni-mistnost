/* Kamera, její ovládání a záběr podle společných pravidel (/oblasti/aplikace/dokumentace/pravidla.md), společné pro všechny náhledy.
   Kamera je koule. Každý pohyb jde po krocích kratších než její poloměr a zastaví se na dotyku. Vzdálenosti jsou v metrech.
   Použití: const k=kamera(THREE,{platno,narazi:(bod,polomer)=>bool,site:()=>[sítě, na které se jde dívat],zmena:()=>{}});
   k.K kamera pro vykreslení, k.pohled(odkud,kam) nový pohled, k.velikost(šířka,výška) po změně plátna */
export const KOULE=.03;
const SVISLY=49.3,VODOROVNY=102,KROK=.005,NEJBLIZ=.06,NEJDAL=3,MEZ=89.5*Math.PI/180;
export function kamera(THREE,{platno,narazi,site,zmena}){
const V=THREE.Vector3,K=new THREE.PerspectiveCamera(SVISLY,1.6,.01,20),paprsek=new THREE.Raycaster(),tg=u=>Math.tan(u*Math.PI/360);
/* směr pohledu určují úhly vodor a svis, stred = vzdálenost místa, kolem kterého se otáčí, leží vždy uprostřed obrazu */
let vodor=0,svis=0,stred=1;const p=K.position,smer=(a=vodor,b=svis)=>new V(-Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b));
const volno=q=>!narazi(q,KOULE),srovnej=()=>{K.rotation.set(svis,vodor,0,'YXZ');K.updateMatrixWorld()};
/* projde dráhu misto(0..1) dlouhou nejvýš delka a vrátí, kam až se dá dojít: 1 = celá, jinak místo dotyku */
function dojdi(misto,delka){const n=Math.max(1,Math.ceil(delka/KROK));let a=0;for(let i=1;i<=n;i++){let b=i/n;if(!volno(misto(b))){for(let q=0;q<16;q++){const c=(a+b)/2;if(volno(misto(c)))a=c;else b=c}return a}a=b}return 1}
/* přímý posun o v, vrátí ujetou část */
function posun(v){const z=p.clone(),t=dojdi(s=>z.clone().addScaledVector(v,s),v.length());p.copy(z).addScaledVector(v,t);return t}
/* jak daleko je to, na co se kamera dívá */
function pred(){srovnej();paprsek.set(p,smer());return paprsek.intersectObjects(site(),false).find(h=>h.object.visible)?.distance??Infinity}
/* jízda ve směru pohledu, kladná dopředu. Když dojede ke středu otáčení, posune se střed na to, co je před ní */
function jed(d){d=Math.max(d,stred-NEJDAL);const t=posun(smer().multiplyScalar(d));stred-=d*t;if(stred<NEJBLIZ)stred=Math.max(NEJBLIZ,Math.min(1,pred()));hotovo()}
/* otáčení kolem středu: kamera jede po oblouku */
function otoc(a,b){const c=p.clone().addScaledVector(smer(),stred),x=vodor,y=svis;b=Math.max(-MEZ,Math.min(MEZ,y+b))-y;const na=s=>c.clone().addScaledVector(smer(x+a*s,y+b*s),-stred),t=dojdi(na,(Math.abs(a)+Math.abs(b))*stred);p.copy(na(t));vodor=x+a*t;svis=y+b*t;hotovo()}
/* posun do stran, nahoru a dolů: místo uprostřed obrazu drží pod myší */
function bokem(x,y){const k=2*stred*tg(K.fov)/platno.clientHeight;srovnej();posun(new V(-x*k,y*k,0).applyQuaternion(K.quaternion));hotovo()}
function hotovo(){srovnej();zmena()}
function pohled(odkud,kam){p.set(...odkud);const f=new V(...kam).sub(p);stred=f.length();f.divideScalar(stred);svis=Math.asin(f.y);vodor=Math.atan2(-f.x,-f.z);hotovo()}
/* záběr: svislý úhel je daný, v širokém okně se zmenší podle vodorovného. Kreslí se od koule dál, proto je přední rovina i s rohy uvnitř koule */
function velikost(w,h){const a=w/h,y=Math.min(tg(SVISLY),tg(VODOROVNY)/a);K.aspect=a;K.fov=Math.atan(y)*360/Math.PI;K.near=.99*KOULE/Math.sqrt(1+y*y*(1+a*a));K.updateProjectionMatrix()}
/* myš: levé tlačítko otáčí, pravé posouvá, kolečko jede ve směru pohledu. Prst otáčí, dva prsty posouvají a jedou */
const prsty=new Map(),dva=()=>{const[a,b]=[...prsty.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}};
platno.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0&&e.button!==2||prsty.size>1)return;prsty.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.button});platno.setPointerCapture(e.pointerId)});
platno.addEventListener('pointermove',e=>{const q=prsty.get(e.pointerId);if(!q)return;const x=e.clientX-q.x,y=e.clientY-q.y;if(!x&&!y)return;
 if(prsty.size===2){const a=dva();q.x=e.clientX;q.y=e.clientY;const b=dva();bokem(b.x-a.x,b.y-a.y);if(a.d>0&&b.d>0)jed(stred*(1-a.d/b.d));return}
 q.x=e.clientX;q.y=e.clientY;if(q.t===2)bokem(x,y);else{const k=2*Math.PI/platno.clientHeight;otoc(-x*k,-y*k)}});
for(const t of['pointerup','pointercancel'])platno.addEventListener(t,e=>prsty.delete(e.pointerId));
platno.addEventListener('contextmenu',e=>e.preventDefault());
platno.addEventListener('wheel',e=>{e.preventDefault();const n=Math.max(-3,Math.min(3,-e.deltaY*[1,33,800][e.deltaMode]/100));if(n)jed(n*Math.max(.003,.12*(n>0?Math.min(pred(),1):stred)))},{passive:false});
return{K,pohled,velikost,volno:()=>volno(p),stav:()=>({vodor,svis,stred})}}
