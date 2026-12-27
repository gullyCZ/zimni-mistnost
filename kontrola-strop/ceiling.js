// Schválené předlohy uživatele, netknuté původní rastry.
const ceilingModel={name:'Rabalux Oslo 8736',diameter:.240,heightWithOriginalGlobe:.215,capRadius:.057,shadeDrop:.151,photoDimensions:[1326,1186],source:'Rabalux 8736 Oslo.webp',libraryId:'libfile_dca5a90c2d00819190fa326d9817d479',bulb:{name:'EGLO 12242 Connect-Z',diameter:.064,length:.142,source:'EGLO12242.webp',dimensions:[747,1604]},note:'Schválené těleso bez krycí baňky, svislá objímka. Žárovka s otočením 180°. Přibližná perspektivní transformace dodaných fotografií; nejedná se o 3D model. Rozměry místnosti a pozice odpovídají předchozímu modelu.'};
// Same beam-axis midpoint formula and same transverse guide records as correctedGuides().
function ceilingRecordsFromGuides(){
 const axes=beams.map(b=>b.x+b.w/2);
 const rows=transverseGuideRecords().filter(g=>['svetlo-leve-predni','svetlo-leve-zadni'].includes(g.id));
 return rows.flatMap((g,i)=>[1,2].map((j,k)=>{
  const x=(axes[j]+axes[j+1])/2,z=g.z;
  return {id:'S'+(5+i*2+k),row:i?'zadni':'predni',side:k?'prava':'leva',gap:[j+1,j+2],x,y:H,z,mount:P(x,H,z),transverseGuide:g.id,longitudinalGuide:j+1,futureSupply:'Příslušná rozvodná krabice na stejné straně a v téže příčné rovině; bez kabeláže.'};
 }));
}
const ceilingIds=['S5','S6','S7','S8'];
const ceilingBodies=Object.fromEntries(ceilingIds.map(id=>[id,true]));
const ceilingBulbs=Object.fromEntries(ceilingIds.map(id=>[id,true]));
let ceilingPhoto,ceilingBulb,ceilingMasked,ceilingBulbDown;
function initCeilingPhoto(){
 const c=document.createElement('canvas');c.width=1326;c.height=1186;c.getContext('2d').drawImage(ceilingPhoto,0,0);ceilingMasked=c;
 const b=document.createElement('canvas');b.width=747;b.height=1604;const g=b.getContext('2d');g.translate(747,1604);g.rotate(Math.PI);g.drawImage(ceilingBulb,0,0);ceilingBulbDown=b;
}
function ceilingRing(r,y,radius,n=120){return Array.from({length:n},(_,i)=>{const a=i*Math.PI*2/n;return P(r.x+radius*Math.cos(a),y,r.z+radius*Math.sin(a))})}
function extent(p){return {l:Math.min(...p.map(v=>v[0])),t:Math.min(...p.map(v=>v[1])),r:Math.max(...p.map(v=>v[0])),b:Math.max(...p.map(v=>v[1]))}}
function ceilingPlacement(r){
 const rim=extent(ceilingRing(r,H-ceilingModel.shadeDrop,.12)),top=extent(ceilingRing(r,H,.057)),k=F/(CAM+r.z);
 // Restrained band projection: canopy contact, vertical housing, shade rim and socket.
 // No imagery is synthesized for unseen surfaces.
 const sy=[59,104,240,375,640,790,854],dy=[top.t,top.t+Math.max(1,(top.b-top.t)*.42),P(r.x,H-.036,r.z)[1],P(r.x,H-.061,r.z)[1],Math.min(rim.t-2,P(r.x,H-.106,r.z)[1]),rim.t,rim.b];
 for(let i=1;i<dy.length;i++)dy[i]=Math.max(dy[i],dy[i-1]+.35);
 const socket=dy[5]+(836-790)/(854-790)*(dy[6]-dy[5]);const bulbW=.064*k,bulbH=.142*k;
 return {rim,top,sy,dy,x:rim.l,w:rim.r-rim.l,mount:r.mount,bulb:{x:r.mount[0]-bulbW/2,y:socket,w:bulbW,h:bulbH*(1604-306)/1604,sourceTop:306},viewElevation:Math.atan2(H-EYE,Math.hypot(CAM+r.z,r.x-RW/2))*180/Math.PI};
}
function drawCeilingShadow(c,r){
 const mount=r.mount,ring=extent(ceilingRing(r,H,.11));const cx=(ring.l+ring.r)/2,cy=(ring.t+ring.b)/2,rx=(ring.r-ring.l)/2,ry=(ring.b-ring.t)/2;
 c.save();c.translate(cx,cy);c.scale(rx,Math.max(3,ry));const grad=c.createRadialGradient(0,0,.24,0,0,1);grad.addColorStop(0,'rgba(24,12,5,.67)');grad.addColorStop(.47,'rgba(24,12,5,.50)');grad.addColorStop(1,'rgba(24,12,5,0)');c.fillStyle=grad;c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.fill();c.restore();
}
function drawCeilingBody(c,r){
 const q=ceilingPlacement(r);c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 for(let i=0;i<q.sy.length-1;i++){let s0=q.sy[i],s1=q.sy[i+1],d0=q.dy[i],d1=q.dy[i+1];c.drawImage(ceilingMasked,71,s0,1173,s1-s0,q.x,d0,q.w,d1-d0+.06);}c.restore();
}
function drawCeilingBulb(c,r){
 const b=ceilingPlacement(r).bulb;c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(ceilingBulbDown,0,b.sourceTop,747,1604-b.sourceTop,b.x,b.y-.3,b.w,b.h);c.restore();
}
function drawOneCeiling(c,r){drawCeilingBody(c,r);drawCeilingBulb(c,r)}
function drawCeiling(c){
 const records=ceilingRecordsFromGuides();
 for(const r of records)if(ceilingBodies[r.id])drawCeilingShadow(c,r);
 for(const r of records){if(ceilingBodies[r.id])drawCeilingBody(c,r);if(ceilingBulbs[r.id])drawCeilingBulb(c,r);}
}
function syncCeilingUI(){
 const active=mode==='stage5b';
 for(const [prefix,state] of [['body',ceilingBodies],['bulb',ceilingBulbs]]){
  const master=document.getElementById('ceiling-'+prefix+'-all');
  master.checked=ceilingIds.every(id=>state[id]);master.indeterminate=!master.checked&&ceilingIds.some(id=>state[id]);master.disabled=!active;
  for(const id of ceilingIds){const el=document.getElementById('ceiling-'+prefix+'-'+id);el.checked=state[id];el.disabled=!active;}
 }
 const master=document.getElementById('ceiling-all');const values=[...Object.values(ceilingBodies),...Object.values(ceilingBulbs)];master.checked=values.every(Boolean);master.indeterminate=!master.checked&&values.some(Boolean);master.disabled=!active;
}
for(const [prefix,state] of [['body',ceilingBodies],['bulb',ceilingBulbs]]){
 document.getElementById('ceiling-'+prefix+'-all').addEventListener('change',e=>{for(const id of ceilingIds)state[id]=e.target.checked;render()});
 for(const id of ceilingIds)document.getElementById('ceiling-'+prefix+'-'+id).addEventListener('change',e=>{state[id]=e.target.checked;render()});
}
document.getElementById('ceiling-all').addEventListener('change',e=>{for(const id of ceilingIds)ceilingBodies[id]=ceilingBulbs[id]=e.target.checked;render()});
function ceilingManifest(){return {model:ceilingModel,positions:ceilingRecordsFromGuides().map(r=>({...r,projection:ceilingPlacement(r)})),state:{bodies:ceilingBodies,bulbs:ceilingBulbs},sourceRaster:'1326x1186 and 747x1604, original WebP',formula:'x = střed sousedních os trámů, y = H, z = transverseGuideRecords().z, mount = P(x,H,z); shodné s vykreslenými vodítky',note:'Osm nezávislých vrstev. Rozměry: průměr 240 mm, 215 mm platí s původním krytem; výška upraveného tělesa a zakrytí závitu odvozeny z fotografie. Obrazová projekce, nikoli kompletní 3D model. Bez kabeláže a nové záře.'}}
function ceilingZip(){
 const files=[{name:'stropni-svitidla/manifest.json',data:dataEncoder.encode(JSON.stringify(ceilingManifest(),null,2))},{name:'stropni-svitidla/originaly/Rabalux 8736 Oslo.webp',data:bytesFromDataUrl(ceilingSource)},{name:'stropni-svitidla/originaly/EGLO12242.webp',data:bytesFromDataUrl(ceilingBulbSource)},{name:'stropni-svitidla/originaly/rozmerovy-vykres.webp',data:bytesFromDataUrl(ceilingDiagram)},{name:'stropni-svitidla/originaly/technicke-parametry.webp',data:bytesFromDataUrl(ceilingSpecs)},{name:'stropni-svitidla/teleso-raster.png',data:pngBytes(ceilingMasked)},{name:'stropni-svitidla/zarovka-svisle.png',data:pngBytes(ceilingBulbDown)}];
 for(const r of ceilingRecordsFromGuides()){for(const part of ['svitidlo','teleso','zarovka','stin','maska']){const c=layerCanvas(),g=c.getContext('2d');if(part==='stin')drawCeilingShadow(g,r);else if(part==='teleso')drawCeilingBody(g,r);else if(part==='zarovka')drawCeilingBulb(g,r);else drawOneCeiling(g,r);if(part==='maska'){g.globalCompositeOperation='source-in';g.fillStyle='white';g.fillRect(0,0,GW,GH)}files.push({name:'stropni-svitidla/vrstvy/'+r.id+'-'+part+'.png',data:pngBytes(c)})}}return files;
}
