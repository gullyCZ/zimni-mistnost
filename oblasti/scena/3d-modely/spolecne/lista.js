/* Lišta s ovládáním pod náhledem, společná pro všechny náhledy: rámečky s názvem, v nich tlačítka. Prázdný rámeček se neukáže. Dole jsou obsahy rámečků, které jsou všude stejné: pohledy, síť a nářadí.
   Použití: const L=lista(prvek,[{nazev:'Pohled',tlacitka:[{text,akce,stisk}]}]); text může být i funkce, stisk:()=>jestli je zmáčknuté, nejde:true = nedostupné, zašedlé; L.obnov() přepíše texty a zmáčknutí podle stavu, po kliknutí se volá samo */
const VZHLED=`.lista{display:flex;flex-wrap:wrap;gap:8px 12px;margin-top:12px}.lista fieldset{display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0;margin:0;padding:4px 12px 12px;border:1px solid #7b6250;border-radius:8px}.lista legend{padding:0 6px;color:#d2bfad}
.lista button{min-height:42px;padding:6px 13px;border-radius:8px;border:1px solid #7b6250;background:transparent;color:inherit;font:inherit;cursor:pointer}.lista button[aria-pressed=true]{background:#d79a55;color:#1b1410;border-color:#d79a55;font-weight:600}.lista button:disabled{opacity:.4;cursor:default}.lista button:focus-visible{outline:3px solid #fff}
.lista .nastroj{width:56px;height:56px;padding:4px;touch-action:none;cursor:grab}.lista .nastroj[aria-pressed=true] svg{opacity:.25}.nastroj svg,.vruce svg{width:100%;height:100%;display:block;pointer-events:none}
.vruce{position:fixed;z-index:8;width:64px;height:64px;pointer-events:none;transform:translate(-50%,-45%)}.nastroj .zavrena,.vruce .zavrena,.vruce.drzi .otevrena{display:none}.vruce.drzi .zavrena{display:inline}
.bublina{position:fixed;z-index:9;padding:6px 11px;border-radius:8px;background:#1b1410;color:#fff;border:1px solid #d79a55;font-weight:600;pointer-events:none;white-space:nowrap}`;
export function lista(prvek,skupiny){
if(!document.getElementById('lista-vzhled')){const s=document.createElement('style');s.id='lista-vzhled';s.textContent=VZHLED;document.head.append(s)}
prvek.classList.add('lista');const vse=[];
const obnov=()=>{for(const[t,b]of vse){if(!t.ikona)b.textContent=typeof t.text==='function'?t.text():t.text;if(t.stisk)b.setAttribute('aria-pressed',t.stisk())}};
for(const{nazev,tlacitka}of skupiny){if(!tlacitka.length)continue;const f=document.createElement('fieldset'),l=document.createElement('legend');l.textContent=nazev;f.append(l);
 for(const t of tlacitka){const b=document.createElement('button');b.type='button';if(t.ikona){b.className='nastroj';b.innerHTML=t.ikona}b.disabled=!!t.nejde;if(t.pripoj)t.pripoj(b,obnov);else b.addEventListener('click',()=>{t.akce();obnov()});vse.push([t,b]);f.append(b)}
 prvek.append(f)}
obnov();return{obnov}}

/* Pohledy na celý model, na každý model ze stejných směrů: [otočení, výška] ve stupních, 0 je zepředu. Model je uprostřed obrazu a je vidět celý.
   Použití: pohledy(THREE,{K,pohled,narazi,dily:()=>[sítě, které mají být vidět],nejde:['Zezadu']}) vrátí tlačítka všech pohledů, první je výchozí */
const SMERY={'Zepředu':[0,0],'Zezadu':[180,0],'Zleva':[-90,0],'Zprava':[90,0],'Šikmo zleva':[-40,5],'Šikmo zprava':[40,5],'Shora':[-30,50],'Zespodu':[-30,-50]},ZAPLNI=.88;
export function pohledy(THREE,{K,pohled,narazi,dily,nejde=[]}){const V=THREE.Vector3,q=new V();
return Object.keys(SMERY).map(text=>({text,nejde:nejde.includes(text),akce(){const[a,b]=SMERY[text].map(u=>u*Math.PI/180),d=new V(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)),x=new V(Math.cos(a),0,-Math.sin(a)),y=d.clone().cross(x),h=Math.tan(K.fov*Math.PI/360)*ZAPLNI,osy=[[x,h*K.aspect],[y,h]].map(([o,k])=>({o,k,lo:1e9,hi:-1e9}));let blizko=-1e9,daleko=1e9;
 /* každý bod modelu musí být uvnitř jehlanu záběru: z krajních bodů vyjde poloha kamery do stran i vzdálenost */
 for(const s of dily()){s.updateWorldMatrix(true,false);const p=s.geometry.attributes.position;for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i).applyMatrix4(s.matrixWorld);const e=q.dot(d);blizko=Math.max(blizko,e);daleko=Math.min(daleko,e);for(const u of osy){const w=q.dot(u.o);u.hi=Math.max(u.hi,w+e*u.k);u.lo=Math.min(u.lo,w-e*u.k)}}}
 let t=Math.max(...osy.map(u=>(u.hi-u.lo)/2/u.k));const z=new V();for(const u of osy)z.addScaledVector(u.o,(u.hi+u.lo)/2);const p=()=>z.clone().addScaledVector(d,t);while(t<blizko+3&&narazi(p()))t+=.005;
 pohled(p().toArray(),z.addScaledVector(d,(blizko+daleko)/2).toArray())}}))}

/* Tlačítko pro síť ze sit.js. popis = text do panelu, smi:()=>jestli se síť teď smí přepnout */
export const sitove=({SIT,PLAN,popis,hlaska,kresli,smi=()=>true})=>[{text:()=>SIT.vidi()?'Skrýt síť':'Zobrazit síť',akce(){if(!smi())return;hlaska(SIT.prepni()?'':'Síť teď nejde zobrazit, protože je v jejím místě kamera. Posuň kameru výš nebo níž.');PLAN.udaj(SIT.vidi()?popis:'');kresli()}}];

/* Nářadí: vezme se kliknutím na tlačítko nebo se na díl přetáhne, odloží se dalším kliknutím na tlačítko nebo klávesou Esc. Nad náhledem nahrazuje kurzor. Kliknutí s nářadím v ruce provede úkon na dílu pod ním.
   Použití: const N=naradi(THREE,{platno,K,nastroje:['rukavice'],dily:()=>[sítě],co:(nástroj,díl)=>[popis,úkon] nebo null}); úkon(posun) vrátí Promise, posun(bod) posouvá ruku po obrazovce za bodem ve scéně.
   N.tlacitka patří do lišty, N.drzi() říká, jestli je něco v ruce, N.bezi() jestli se zrovna něco hýbe */
const NASTROJE={rukavice:{nazev:'Pracovní rukavice',ikona:'<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#15100c" stroke-width="1.8" stroke-linejoin="round"><g class="otevrena" fill="#e3b23c"><path d="M18 30V12q0-4 3.5-4t3.5 4v14h1V7q0-4 3.5-4t3.5 4v19h1V9q0-4 3.5-4t3.5 4v18h1V15q0-3.5 3.2-3.5T48 15v20q0 8-4 13H22q-3-3-6-8L8 29q-2-3.5 1-5t5 1z"/></g><g class="zavrena" fill="#e3b23c"><path d="M17 30v-6q0-4 3.700-4t3.800 3.5q.2-4.500 3.900-4.500t3.900 4.500q.2-4 3.900-4t3.800 4.500q.3-3.5 3.700-3.5T47 24v11q0 8-4 13H22q-4-4-6-9l-2-5q-1-4 3-4z"/><path d="M17 30q8-1 13 3t-2 6l-6-1" fill="none"/></g><path d="M20 48h25v11H20z" fill="#7a3e1d"/><path d="M20 52h25" stroke="#c98a4b"/></g></svg>'}};
export function naradi(THREE,{platno,K,nastroje,dily,co}){
const prvek=(t,r)=>{const e=document.createElement('div');e.className=t;e.hidden=true;if(r)e.setAttribute('role',r);document.body.append(e);return e},bub=prvek('bublina','status'),vr=prvek('vruce'),paprsek=new THREE.Raycaster(),V2=new THREE.Vector2(),bod=new THREE.Vector3(),VULE=6;
let ruka=null,bezi=false,tah=null,dolu=null,mys=[-1,-1],obnov=()=>{};
function bublina(t,x,y){bub.hidden=!t;if(!t)return;bub.textContent=t;const w=bub.offsetWidth;bub.style.left=Math.max(6,Math.min(innerWidth-w-6,x-w/2))+'px';bub.style.top=Math.max(6,y-bub.offsetHeight-16)+'px'}
const posunVr=(x,y)=>{vr.style.left=x+'px';vr.style.top=y+'px'},nad=()=>document.elementFromPoint(...mys)===platno;
function kurzor(){const v=!!ruka&&!bezi&&nad();platno.style.cursor=v?'none':'';if(!bezi)vr.hidden=!v}
function vezmi(n){ruka=n;bublina('');if(n)vr.innerHTML=NASTROJE[n].ikona;kurzor();obnov()}
function dil(x,y){const r=platno.getBoundingClientRect();if(x<r.left||x>r.right||y<r.top||y>r.bottom)return null;V2.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);K.updateMatrixWorld();paprsek.setFromCamera(V2,K);return paprsek.intersectObjects(dily(),false).find(h=>h.object.visible)?.object??null}
const ukon=(x,y)=>{const d=ruka&&!bezi&&dil(x,y);return d?co(ruka,d):null};
function najed(x,y){const q=ukon(x,y);bublina(q?q[0]:'',x,y-18)}
const posun=p=>{const r=platno.getBoundingClientRect();bod.copy(p).project(K);posunVr(r.left+(bod.x+1)/2*r.width,r.top+(1-bod.y)/2*r.height)};
async function proved(f){bezi=true;bublina('');platno.style.cursor='';vr.hidden=false;vr.classList.add('drzi');try{await f(posun)}finally{bezi=false;vr.classList.remove('drzi');posunVr(...mys);kurzor();obnov()}}
const pouzij=(x,y)=>{const q=ukon(x,y);if(q?.[1])proved(q[1])};
addEventListener('pointermove',e=>{mys=[e.clientX,e.clientY];if(!ruka||bezi)return;posunVr(...mys);kurzor();if(tah||e.target===platno&&!e.buttons)najed(...mys);else bublina('')});
addEventListener('pointerup',e=>{if(!tah)return;const t=tah;tah=null;if(Math.hypot(e.clientX-t.x,e.clientY-t.y)<VULE){if(t.mel)vezmi(null)}else pouzij(e.clientX,e.clientY)});
addEventListener('pointercancel',()=>{tah=null});addEventListener('keydown',e=>{if(e.key==='Escape'&&!bezi)vezmi(null)});
document.addEventListener('mouseleave',()=>{mys=[-1,-1];if(!bezi){vr.hidden=true;bublina('')}});
platno.addEventListener('pointerdown',e=>{dolu=!e.isPrimary||e.button?null:[e.clientX,e.clientY]});
platno.addEventListener('pointerup',e=>{const d=dolu;dolu=null;if(!d||!ruka||Math.hypot(e.clientX-d[0],e.clientY-d[1])>=VULE)return;mys=[e.clientX,e.clientY];posunVr(...mys);pouzij(...mys)});
/* klávesnicí: stisk tlačítka provede první úkon, který nářadím právě jde */
const klavesou=n=>{for(const d of dily()){const q=co(n,d);if(q?.[1]){vezmi(n);return proved(q[1])}}};
return{drzi:()=>!!ruka||bezi,bezi:()=>bezi,tlacitka:nastroje.map(n=>({ikona:NASTROJE[n].ikona,stisk:()=>ruka===n,pripoj(b,f){obnov=f;b.setAttribute('aria-label',NASTROJE[n].nazev);b.title=NASTROJE[n].nazev;
 b.addEventListener('pointerdown',e=>{if(bezi||e.button)return;e.preventDefault();tah={mel:ruka===n,x:e.clientX,y:e.clientY};mys=[e.clientX,e.clientY];vezmi(n);posunVr(...mys)});
 b.addEventListener('click',e=>{if(!e.detail&&!bezi)klavesou(n)})}}))}}
