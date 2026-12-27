const fs=require('fs'),vm=require('vm'),assert=require('assert');
class E{
 constructor(o,p){this.tag=o.tag;this.attrs=o.attrs;this.textContent=o.text;this.parent=p;this.id=o.attrs.id;this.classes=new Set((o.attrs.class||'').split(' '));this.classList={add:x=>this.classes.add(x)};this.dataset={search:o.attrs['data-search'],groupSearch:o.attrs['data-group-search']};this.open='open' in o.attrs;this.hidden='hidden' in o.attrs;this.checked='checked' in o.attrs;this.value='';this.listeners={};this.children=o.children.map(x=>new E(x,this));}
 all(){return this.children.flatMap(x=>[x,...x.all()])}
 matches(s){const m=s.match(/^([\w-]+)?(?:([.#])([\w-]+))?$/);if(!m)throw Error(s);return (!m[1]||m[1]===this.tag)&&(!m[2]||(m[2]==='.'?this.classes.has(m[3]):this.id===m[3]))}
 closest(s){for(let e=this;e;e=e.parent)if(e.matches(s))return e;return null}
 querySelectorAll(s){return this.all().filter(e=>s.split(',').some(t=>{const parts=t.trim().split(/\s+/);return e.matches(parts.pop())&&(!parts.length||e.parent?.closest(parts[0]))}))}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 addEventListener(n,f){this.listeners[n]=f}
 focus(){}
}
const panel=new E(JSON.parse(fs.readFileSync('panel-tree.json','utf8')),null);
const doc={getElementById:id=>id===panel.id?panel:panel.all().find(e=>e.id===id)};
const s=fs.readFileSync('revision.js','utf8'), code=s.slice(s.indexOf('const foldSearch='),s.indexOf('syncFullscreenControls();applyZoom();start();'));
vm.runInNewContext(code,{document:doc});
const input=doc.getElementById('layerSearch'),groups=panel.querySelectorAll('details.display-group'),initial=groups.map(g=>g.open);
const search=q=>{input.value=q;input.listeners.input();return panel.querySelectorAll('.search-item').filter(e=>!e.hidden)};
let matches=search('ZÁSUVKY');assert(matches.some(e=>e.querySelector('input')?.id==='fit-L-Z1'));assert(!matches.some(e=>e.querySelector('input')?.id==='fit-L-V1'));assert(!matches.some(e=>e.querySelector('input')?.id==='svetlo-leve-predni'));assert(groups[1].open);assert(doc.getElementById('fit-L-Z1').checked);
matches=search('vypí');assert(matches.some(e=>e.querySelector('input')?.id==='fit-L-V2'));assert(!matches.some(e=>e.querySelector('input')?.id==='fit-L-Z1'));
matches=search('SVĚTLA');assert(matches.some(e=>e.querySelector('input')?.id==='svetlo-leve-predni'));
matches=search('vodít');assert(matches.some(e=>e.querySelector('input')?.id==='showGuides'));assert(!matches.some(e=>e.querySelector('input')?.id==='fit-L-Z1'));
assert(search('nic-nenalezeno').length===0);assert(!doc.getElementById('searchEmpty').hidden);
doc.getElementById('clearLayerSearch').listeners.click();assert(input.value==='');assert.deepStrictEqual(groups.map(g=>g.open),initial);assert(panel.querySelectorAll('.search-item').every(e=>!e.hidden));
console.log('PASS: case/partial/diacritic search, matching dynamic rows, zero results, expand/restore and clear; checkbox states preserved.');
