// Schválené předlohy uživatele, netknuté původní rastry.
const ceilingModel={name:'Rabalux Oslo 8736',diameter:.240,heightWithOriginalGlobe:.215,capRadius:.057,shadeDrop:.151,photoDimensions:[1326,1186],source:'Rabalux 8736 Oslo.webp',libraryId:'libfile_dca5a90c2d00819190fa326d9817d479',bulb:{name:'EGLO 12242 Connect-Z',diameter:.064,length:.142,source:'EGLO12242.webp',dimensions:[747,1604]},note:'Schválené těleso bez krycí baňky, svislá objímka. Žárovka s otočením 180°. Přibližná perspektivní transformace dodaných fotografií; nejedná se o 3D model. Rozměry místnosti a pozice odpovídají předchozímu modelu.'};
const depthFromWallMount=l=>((l.wall==='left'?-1:1)*RW/2)*F/(l.mount[0]+l.mount[2]/2-VP.x)-CAM;
const ceilingRecords=[];
for(const [row,pair] of [['predni',['svetlo-leve-predni','svetlo-prave-predni']],['zadni',['svetlo-leve-zadni','svetlo-prave-zadni']]]){
 const zL=depthFromWallMount(stage4Manifest.lamps.find(l=>l.id===pair[0])),zR=depthFromWallMount(stage4Manifest.lamps.find(l=>l.id===pair[1]));
 for(const j of [1,2]){
  const x=(beams[j].x+beams[j].w+beams[j+1].x)/2,z=zL+(zR-zL)*x/RW;
  ceilingRecords.push({id:'S'+(5+ceilingRecords.length),row,gap:[j+1,j+2],x,z,zL,zR,y:H,mount:P(x,H,z),pair});
 }
}
const ceilingVisible=Object.fromEntries(ceilingRecords.map(r=>[r.id,true]));let ceilingShadows=true,ceilingGuide=false,ceilingPhoto,ceilingBulb,ceilingMasked,ceilingBulbDown;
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
function drawCeiling(c){for(const r of ceilingRecords)if(ceilingVisible[r.id]){if(ceilingShadows)drawCeilingShadow(c,r);drawOneCeiling(c,r);}}
function drawCeilingGuides(c){
 c.save();c.lineWidth=1.5;c.setLineDash([6,5]);
 for(const r of ceilingRecords.filter(r=>r.gap[0]===2))stroke(c,[P(0,H,r.zL),P(RW,H,r.zR)],'#79f0e2',1.8);
 for(const r of ceilingRecords){stroke(c,[P(r.x,H,0),P(r.x,H,D)],'#edd28b',1.2);c.beginPath();c.arc(...r.mount,4,0,Math.PI*2);c.fillStyle='#ffde83';c.fill();}
 c.restore();
}
function syncCeilingUI(){
 const active=mode==='stage5b';const master=document.getElementById('ceilingAll');master.checked=Object.values(ceilingVisible).every(Boolean);master.indeterminate=!master.checked&&Object.values(ceilingVisible).some(Boolean);master.disabled=!active;
 for(const r of ceilingRecords){const b=document.getElementById('ceiling-'+r.id);b.checked=ceilingVisible[r.id];b.disabled=!active}
 for(const [id,val] of [['ceilingShadows',ceilingShadows],['ceilingGuide',ceilingGuide]]){const el=document.getElementById(id);el.checked=val;el.disabled=!active}
}
document.getElementById('ceilingAll').addEventListener('change',e=>{for(const r of ceilingRecords)ceilingVisible[r.id]=e.target.checked;render()});
for(const r of ceilingRecords)document.getElementById('ceiling-'+r.id).addEventListener('change',e=>{ceilingVisible[r.id]=e.target.checked;render()});
document.getElementById('ceilingShadows').addEventListener('change',e=>{ceilingShadows=e.target.checked;render()});
document.getElementById('ceilingGuide').addEventListener('change',e=>{ceilingGuide=e.target.checked;render()});
function ceilingManifest(){return {model:ceilingModel,positions:ceilingRecords.map(r=>({...r,projection:ceilingPlacement(r)})),state:ceilingVisible,sourceRaster:'1326x1186 and 747x1604, original WebP',note:'Kontrolní revize: pouze čtyři nová stropní světla, jejich těleso a žárovka. Bez elektroinstalace, bez změny ostatních vrstev; bez dodatečných světelných efektů. Odvozená perspektiva z existujících fotografií.'}}
function ceilingZip(){
 const files=[{name:'stropni-svitidla/manifest.json',data:dataEncoder.encode(JSON.stringify(ceilingManifest(),null,2))},{name:'stropni-svitidla/originaly/Rabalux 8736 Oslo.webp',data:bytesFromDataUrl(ceilingSource)},{name:'stropni-svitidla/originaly/EGLO12242.webp',data:bytesFromDataUrl(ceilingBulbSource)},{name:'stropni-svitidla/teleso-raster.png',data:pngBytes(ceilingMasked)},{name:'stropni-svitidla/zarovka-svisle.png',data:pngBytes(ceilingBulbDown)}];
 for(const r of ceilingRecords){for(const part of ['svitidlo','teleso','zarovka','stin','maska']){const c=layerCanvas(),g=c.getContext('2d');if(part==='stin')drawCeilingShadow(g,r);else if(part==='teleso')drawCeilingBody(g,r);else if(part==='zarovka')drawCeilingBulb(g,r);else drawOneCeiling(g,r);if(part==='maska'){g.globalCompositeOperation='source-in';g.fillStyle='white';g.fillRect(0,0,GW,GH)}files.push({name:'stropni-svitidla/vrstvy/'+r.id+'-'+part+'.png',data:pngBytes(c)})}}return files;
}
