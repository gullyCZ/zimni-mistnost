from pathlib import Path
from lxml import html
import json,re
name=Path('revision-name.txt').read_text(); s=Path('revout',name+'.html').read_text();head=s.split('<script>',1)[0];root=html.fromstring(head);panel=root.get_element_by_id('settingsPanel')
ids=root.xpath('//*[@id]/@id');assert len(ids)==len(set(ids))
old=html.fromstring(Path('zimni-posezeni-voditka-pricne-20261227-1132.html').read_text().split('<script>',1)[0]);assert set(old.xpath('//*[@id]/@id'))<=set(ids)
assert len(panel.xpath('./details'))==6
assert 'Schválen' not in panel.text_content()
# Simulate dynamic JS-generated element labels with same types/IDs as the prototype.
for id in ['L-V1','L-V2','P-V1','P-V2','L-Z1','L-Z2','L-Z3','L-Z4','P-Z1','P-Z2']:
 kind='vypínač' if '-V' in id else 'zásuvka'; label=html.fragment_fromstring(f'<label class="layer-row"><input id="fit-{id}" type="checkbox" checked>{id} · {kind}</label>')
 root.get_element_by_id('fitIndividual').append(label)
for id in ['L1','L2','L3','L4','L5','L6','L7','P1','P2','P3','P4','P5','P6','C1','C2']:
 root.get_element_by_id('boxIndividual').append(html.fragment_fromstring(f'<label class="layer-row"><input id="box-{id}" type="checkbox" checked>{id} · krabice</label>'))
def enc(el):return {'tag':el.tag,'attrs':dict(el.attrib),'text':el.text_content(),'children':[enc(x) for x in el if isinstance(x.tag,str)]}
Path('panel-tree.json').write_text(json.dumps(enc(panel),ensure_ascii=False))
print('Six groups, all original control IDs present, no approval text.')
