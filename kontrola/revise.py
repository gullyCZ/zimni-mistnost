from pathlib import Path
from lxml import html, etree
import re, json, datetime, zoneinfo
src=Path('out/zimni-posezeni-voditka-pricne-20261227-1132(1).html')
s=src.read_text(); stamp=datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Prague')).strftime('%Y%m%d-%H%M%S')
name='zimni-posezeni-voditka-panel-'+stamp
Path('revision-name.txt').write_text(name)
head,script=s.split('<script>',1)
a=head.index('<aside class="panel"'); b=head.index('</aside>',a)+len('</aside>')
panel=html.fragment_fromstring(head[a:b])
def byid(id): return panel.xpath(f'.//*[@id="{id}"]')[0]
def row(id): return byid(id).getparent()
def wrap(nodes,alias='', cls='search-item'):
 el=html.Element('div',{'class':cls,'data-search':alias})
 for n in nodes:el.append(n)
 return el
def group(title,children,alias='',open=False):
 el=html.Element('details',{'class':'display-group','data-group-search':alias})
 if open:el.set('open','')
 summary=html.Element('summary');summary.text=title;el.append(summary)
 content=html.Element('div',{'class':'display-group-content'})
 for child in children:content.append(child)
 el.append(content);return el
def modes(ids):
 nodes=[]
 for id,caption in ids:
  n=panel.xpath(f'.//button[@data-mode="{id}"]')[0];n.text=caption;n.set('class','mode search-item');nodes.append(n)
 return nodes
def item(n,alias=''):
 n.set('class',(n.get('class','')+' search-item').strip());n.set('data-search',alias);return n
def rows(ids,alias=''):
 return [item(row(id),alias) for id in ids]
def sub(title,id,alias=''):
 el=byid(id); d=el.getparent();d[0].text=title;d.set('class','search-nested');d.set('data-group-search',alias);return d
# Move controls, preserving all original IDs and bindings.
lighting=rows(['allLights','svetlo-leve-predni','svetlo-leve-zadni','svetlo-prave-zadni','svetlo-prave-predni'],'světla světlo svítidla nástěnná osvětlení')
lighting+=rows(['wallGlow','glassCovers'],'světla světelné efekty osvětlení')
lighting.append(item(html.fragment_fromstring('<p class="muted">Stropní svítidla nejsou v tomto výchozím prototypu začleněna.</p>'),'stropní svítidla světla osvětlení'))
# fit controls kept in same id container for disabling.
fit=byid('fittingControls'); fit[0].text='Zásuvky a vypínače';fit[0].tag='h3'
for n in list(fit):
 if n.tag=='label':
  id=n.xpath('.//input')[0].get('id')
  aliases={'fitSwitch':'vypínače vypínač','fitSocket':'zásuvky zásuvka','fitLeft':'levá stěna zásuvky vypínače','fitRight':'pravá stěna zásuvky vypínače','fitAll':'zásuvky vypínače','fitPorts':'připojovací body zásuvky vypínače'}
  item(n,aliases.get(id,''))
 elif n.tag=='details':n.set('class','search-nested');n[0].text='Jednotlivé zásuvky a vypínače'
 elif n.tag=='p':fit.remove(n)
fit.set('class','control-section search-section')
box=byid('boxControls');box[0].tag='h3';box[0].text='Rozvodné krabice'
for n in list(box):
 if n.tag=='label' and n.get('for')!='boxHeight':item(n,'rozvodné krabice krabice')
 elif n.tag=='details':n.set('class','search-nested');n.set('data-group-search','krabice')
 elif n.tag=='p':box.remove(n)
# Height label, slider and reset as one coherent matching item.
height_label=box.xpath('./label[@for="boxHeight"]')[0]; height_point=byid('boxHeight').getparent(); reset=byid('boxReset'); idx=box.index(height_label)
box.insert(idx,wrap([height_label,height_point,reset],'krabice výška strop'))
box.set('class','control-section search-section')
electro=[fit,box,item(html.fragment_fromstring('<p class="muted">Kabely a příchytky zatím nejsou v prototypu navrženy.</p>'),'kabely kabeláž příchytky')]
tech=rows(['allDevices','klimatizace','ventilace','tv'])
tech[0].xpath('.//input')[0].tail=' Všechna svítidla a technická zařízení'
tech[0].set('data-search','světla svítidla technická zařízení')
equip=rows(['allEquipment','seating','tap'])
equip[1].set('data-search','nábytek lavice stůl židle textilie doplňky polštáře deka krýgly karafa popelníky')
equip[2].set('data-search','výčep stolík stolek box Lindr krýgl bečka')
equip.append(item(byid('equipmentHelp'),'nábytek doplňky posezení'))
construction=rows(['allBeams','beam0','beam1','beam2','beam3'],'trámy konstrukce')
construction+=modes([('candidate','Čistá místnost'),('rawCandidate','Předloha rekonstrukce bez registrace'),('registeredOnly','Rekonstrukce po registraci'),('model','Geometrický model'),('before','Geometrický model před úpravou'),('actual','Fotografie skutečného stropu'),('plan','Porovnání rozestupů trámů')])
construction.append(item(byid('layerHelp'),'trámy konstrukce'))
# Keep model dimensions.
for n in panel.xpath('./div[@class="controls"]/div[@class="point"]'):
 if 'Modelová výška' in n.text_content() or 'Odvozená šířka' in n.text_content() or 'Předpokládaná délka' in n.text_content():construction.append(item(n,'rozměry konstrukce'))
pers=byid('perspectiveControls');pers[0].tag='h3';pers[0].text='Perspektivní korekce'
for n in list(pers):
 if n.tag=='p':pers.remove(n)
 elif n.tag=='details':n.set('class','search-nested');n.set('data-group-search','perspektiva korekce')
for id,alias in [('perspectiveScope','perspektiva korekce'),('rightSocketReference','zásuvky z5 z6 perspektiva')]:
 n=byid(id);lab=pers.xpath(f'./label[@for="{id}"]')[0];idx=pers.index(lab);pers.insert(idx,wrap([lab,n],alias))
pers.set('class','control-section search-section')
control=rows(['showGuides','elementLabels'])
control+=modes([('stage5b','Kompletní návrh · perspektivní korekce'),('stage5a','Návrh s krabicemi, bez vypínačů a zásuvek'),('stage4','Návrh bez elektroinstalačních prvků'),('stage3','Místnost s vybavením'),('corrected','Geometrický model s vodítky'),('original','Původní návrh'),('measured','Původní návrh · naměřené linie'),('target','Původní návrh · cílové linie')])
control.append(pers)
legend=panel.xpath('./div[@class="legend"]')[0];control.append(item(legend,'vodítka legenda perspektiva'))
actions=html.Element('div',{'class':'panel-actions'})
for id in ['full','export','exportSources','status']:actions.append(byid(id))
byid_dummy=None
new=html.Element('aside',dict(panel.attrib));title=html.Element('h2');title.text='Zobrazení';new.append(title)
search=html.fragment_fromstring('<div class="panel-search"><label for="layerSearch">Vyhledat položku</label><div class="search-field"><input id="layerSearch" type="search" placeholder="Např. světla, zásuvky, vodítka" autocomplete="off"><button type="button" id="clearLayerSearch" aria-label="Vymazat vyhledávání" title="Vymazat vyhledávání">×</button></div><p id="searchEmpty" class="muted" role="status" hidden>Žádné odpovídající položky.</p></div>');new.append(search)
for title,children,alias,opened in [('Osvětlení',lighting,'osvětlení světla svítidla',False),('Elektroinstalace',electro,'elektroinstalace',True),('Technická zařízení',tech,'technická zařízení',False),('Nábytek a vybavení',equip,'nábytek vybavení',False),('Konstrukce místnosti',construction,'konstrukce místnosti',False),('Kontrolní nástroje',control,'kontrolní nástroje',True)]:
 new.append(group(title,children,alias,opened))
new.append(actions)
# Preserve original unique IDs exactly.
old_ids=set(re.findall(r'\bid="([^"]+)"',head[a:b])); new_ids=set(new.xpath('.//*[@id]/@id'))|{new.get('id')}
assert old_ids<=new_ids,(old_ids-new_ids)
panel_html=html.tostring(new,encoding='unicode',method='html')
head=head[:a]+panel_html+head[b:]
css='''
.panel-search{position:sticky;top:-17px;z-index:4;background:#251f19;padding:8px 0 12px;margin-bottom:8px;border-bottom:1px solid var(--edge)}
.panel-search label{display:block;color:#dbccb9;font-size:12px;margin-bottom:5px}.search-field{display:flex;gap:5px}.search-field input{min-width:0;width:100%;background:#181613;border:1px solid #77604a;color:#fff;padding:9px 8px;border-radius:6px;font:inherit}.search-field input::-webkit-search-cancel-button{display:none}.search-field button{background:#34291f;border:1px solid #77604a;color:#fff;border-radius:6px;width:32px;font-size:20px;cursor:pointer}
.display-group{border:1px solid var(--edge);border-radius:8px;margin:8px 0;background:#211b16}.display-group>summary{cursor:pointer;padding:12px 10px;font-weight:650;color:#f6ddd0}.display-group[open]>summary{border-bottom:1px solid var(--edge)}.display-group-content{padding:7px 10px 10px}.control-section{margin:8px 0 12px}.control-section h3{margin:7px 0;font-size:13px;color:#e5b174}.search-nested{padding:6px 0}.search-nested summary{cursor:pointer;color:#d9c2a8;font-size:12px}.panel-actions{margin-top:16px;border-top:1px solid var(--edge);padding-top:8px}.panel [hidden]{display:none!important}.display-group-content .mode{font-size:12px;padding:8px}.panel .muted{margin:7px 0}
'''
head=head.replace('</style>',css+'</style>',1)
script=script.replace('guides.push({id,reference:[0,r.height,r.z],z:r.z});','''// Reference is the actual projected center of the corrected visible fitting, not its wall-plane origin.
  const a=correctedFitAsset(r),[sx,sy]=fitCorrectedPoint(r,a.width/2,a.height/2);
  const k=(sx-VP.x)/(0-RW/2),z=F/k-CAM,y=EYE-(sy-VP.y)/k;
  guides.push({id,reference:[0,y,z],screenReference:[sx,sy],originalZ:r.z,z});''',1)
# Search only panel rows, not state; accent-fold and case-fold; retain manually expanded state after clearing.
searchjs=r'''
const foldSearch=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('cs').trim();
const searchTerms=(query,text)=>foldSearch(query).split(/\s+/).filter(Boolean).every(term=>foldSearch(text).includes(term));
function initPanelSearch(){
 const panel=document.getElementById('settingsPanel'),field=document.getElementById('layerSearch'),clear=document.getElementById('clearLayerSearch'),empty=document.getElementById('searchEmpty');
 // Dynamic rows are generated by the unchanged component-control code.
 for(const el of panel.querySelectorAll('#fitIndividual .layer-row,#boxIndividual .layer-row,#perspectiveIndividual .layer-row')){
  el.classList.add('search-item');const txt=foldSearch(el.textContent);
  const id=el.querySelector('input')?.id||'';
  el.dataset.search=(txt.includes('zasuvka')||/L-Z|P-Z/.test(id)?'zásuvky zásuvka ':txt.includes('vypinac')||/L-V|P-V/.test(id)?'vypínače vypínač ':id.startsWith('box-')?'krabice rozvodné krabice ':'')+(id.startsWith('corr-')?' perspektiva korekce':'');
 }
 let previous=null;
 function apply(){
  const q=foldSearch(field.value), groups=[...panel.querySelectorAll('details.display-group,details.search-nested')], items=[...panel.querySelectorAll('.search-item')];
  if(q&&!previous)previous=new Map(groups.map(g=>[g,g.open]));
  if(!q){
   for(const el of panel.querySelectorAll('.search-item,.search-section,details.display-group,details.search-nested'))el.hidden=false;
   if(previous){for(const [g,open] of previous)g.open=open;previous=null}
   empty.hidden=true;return;
  }
  let count=0;
  for(const el of items){
   const group=el.closest('.display-group'), nested=el.closest('.search-nested');
   const own=el.textContent+' '+(el.dataset.search||'');
   const matching=searchTerms(q,own)||searchTerms(q,group?.dataset.groupSearch||'')||Boolean(nested?.dataset.groupSearch&&searchTerms(q,nested.dataset.groupSearch));
   el.hidden=!matching;if(matching)count++;
  }
  for(const g of [...groups].reverse()){const visible=[...g.querySelectorAll('.search-item')].some(el=>!el.hidden);g.hidden=!visible;if(visible)g.open=true}
  for(const el of panel.querySelectorAll('.search-section'))el.hidden=![...el.querySelectorAll('.search-item')].some(x=>!x.hidden);
  empty.hidden=count!==0;
 }
 field.addEventListener('input',apply);clear.addEventListener('click',()=>{field.value='';apply();field.focus()});field.addEventListener('keydown',e=>{if(e.key==='Escape'&&field.value){e.stopPropagation();field.value='';apply()}});apply();
}
initPanelSearch();
'''
script=script.replace('syncFullscreenControls();applyZoom();start();',searchjs+'\nsyncFullscreenControls();applyZoom();start();',1)
script=script.replace('name:"zimni-posezeni-voditka-pricne-20261227-1132.html"',f'name:"{name}.html"',1)
script=script.replace("a.download='zimni-posezeni-etapa-5B-zdroje.zip'",f"a.download='{name}-zdroje.zip'",1)
# No change to other source or rendering data.
out=Path('revout');out.mkdir(exist_ok=True)
p=out/(name+'.html');p.write_text(head+'<script>'+script)
print(p,p.stat().st_size)
Path('revision.js').write_text(script.split('</script>',1)[0])
