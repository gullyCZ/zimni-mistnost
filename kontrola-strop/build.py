from pathlib import Path
import base64,re,datetime
from zoneinfo import ZoneInfo
root=Path.cwd()
base=next(Path('input').glob('*.html'))
s=base.read_text()
stamp=datetime.datetime.now(ZoneInfo('Europe/Prague')).strftime('%Y%m%d-%H%M%S')
name='zimni-posezeni-stropni-svitidla-'+stamp
Path('work/name').write_text(name)
def url(p):return 'data:image/webp;base64,'+base64.b64encode(p.read_bytes()).decode()
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:150],s.count(a))
 s=s.replace(a,b)
source='const ceilingSource='+repr(url(Path('light-check/Rabalux 8736 Oslo.webp')))+',ceilingBulbSource='+repr(url(Path('light-check/EGLO12242.webp')))+',ceilingDiagram='+repr(url(Path('light-check/image(20261226-210259).webp')))+',ceilingSpecs='+repr(url(Path('light-check/image(20261226-210303).webp')))+';\n'
old=Path('work/previous-ceil.js').read_text()
a=old.index('const depthFromWallMount');b=old.index('function initCeilingPhoto')
old=old[:a]+'''// Same beam-axis midpoint formula and same transverse guide records as correctedGuides().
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
''' +old[b:]
a=old.index('function drawCeiling(c)'); b=old.index('function ceilingManifest')
old=old[:a]+'''function drawCeiling(c){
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
''' +old[b:]
old=old.replace('ceilingRecords.map(r=>({...r,projection:ceilingPlacement(r)}))','ceilingRecordsFromGuides().map(r=>({...r,projection:ceilingPlacement(r)}))').replace('state:ceilingVisible','state:{bodies:ceilingBodies,bulbs:ceilingBulbs}').replace('for(const r of ceilingRecords){','for(const r of ceilingRecordsFromGuides()){')
old=old.replace("note:'Kontrolní revize: pouze čtyři nová stropní světla, jejich těleso a žárovka. Bez elektroinstalace, bez změny ostatních vrstev; bez dodatečných světelných efektů. Odvozená perspektiva z existujících fotografií.'","formula:'x = střed sousedních os trámů, y = H, z = transverseGuideRecords().z, mount = P(x,H,z); shodné s vykreslenými vodítky',note:'Osm nezávislých vrstev. Rozměry: průměr 240 mm, 215 mm platí s původním krytem; výška upraveného tělesa a zakrytí závitu odvozeny z fotografie. Obrazová projekce, nikoli kompletní 3D model. Bez kabeláže a nové záře.'")
old=old.replace("{name:'stropni-svitidla/teleso-raster.png'","{name:'stropni-svitidla/originaly/rozmerovy-vykres.webp',data:bytesFromDataUrl(ceilingDiagram)},{name:'stropni-svitidla/originaly/technicke-parametry.webp',data:bytesFromDataUrl(ceilingSpecs)},{name:'stropni-svitidla/teleso-raster.png'")
Path('work/ceiling.js').write_text(old)
# add controls within the existing lighting group, no redesign.
def row(id,label,search='stropní světla svítidla žárovky'):
 return f'<label class="layer-row search-item" data-search="{search}"><input type="checkbox" id="{id}" checked> {label}</label>'
controls='<div class="control-section search-section" id="ceilingControls"><h3>Stropní svítidla</h3>'+row('ceiling-all','Všechna stropní svítidla a žárovky')+row('ceiling-body-all','Všechna tělesa','stropní svítidla tělesa Rabalux Oslo 8736')+row('ceiling-bulb-all','Všechny žárovky','stropní žárovky EGLO 12242')+'<details class="search-nested"><summary>Jednotlivá stropní svítidla</summary>'
for id,loc in zip(['S5','S6','S7','S8'],['levé přední','pravé přední','levé zadní','pravé zadní']):
 controls+=row('ceiling-body-'+id,id+' · Těleso · '+loc,'stropní svítidlo Rabalux Oslo 8736')+row('ceiling-bulb-'+id,id+' · Žárovka · '+loc,'stropní žárovka EGLO 12242')
controls+='</details></div>'
sub('<p class="muted search-item" data-search="stropní svítidla světla osvětlení">Stropní svítidla nejsou v tomto výchozím prototypu začleněna.</p>',controls)
sub('> Všechna čtyři svítidla</label>','> Všechna čtyři nástěnná svítidla</label>')
sub('> Všechna svítidla a technická zařízení</label>','> Nástěnná svítidla a technická zařízení</label>')
sub('const img=src=>',source+old+'\nconst img=src=>')
sub('ready=true;render();exportBtn.disabled=false','ceilingPhoto=await img(ceilingSource);ceilingBulb=await img(ceilingBulbSource);initCeilingPhoto();ready=true;render();exportBtn.disabled=false')
sub('drawBoxes(c);drawFittings(c);drawStage4(c);if(boxPorts)','drawBoxes(c);drawFittings(c);drawStage4(c);drawCeiling(c);if(boxPorts)')
sub('syncBoxUI();syncFitUI();syncCorrectionUI();','syncBoxUI();syncFitUI();syncCorrectionUI();syncCeilingUI();')
sub('function numberedItems(current){\n const a=[];','function numberedItems(current){\n const a=[];\n if(current==="stage5b")for(const r of ceilingRecordsFromGuides())if(ceilingBodies[r.id]||ceilingBulbs[r.id])a.push({id:r.id,source:r.id,point:r.mount,color:"#e9b9ff",group:"ceiling"});')
sub('files.push(...boxZip(),...fitZip(),...correctionZip());','files.push(...boxZip(),...fitZip(),...correctionZip(),...ceilingZip());')
s=s.replace('zimni-posezeni-voditka-panel-20261227-121009',name)
s=s.replace('Etapa 5B připravena ke kontrole.','Stropní svítidla připravena ke kontrole.')
Path('output',name+'.html').write_text(s)
print(name)
