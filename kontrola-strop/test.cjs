const fs=require('fs'),vm=require('vm'),crypto=require('crypto');
const {createCanvas,Image}=require('@napi-rs/canvas');
const file=process.argv[2], prefix=process.argv[3];
const html=fs.readFileSync(file,'utf8');
let js=html.split('<script>')[1].split('</script>')[0];
class El {
 constructor(){this.style={setProperty(){}};this.classList={add(){},remove(){},toggle(){}};this.dataset={};this.checked=false;this.value='';this.children=[];this.clientWidth=1500;this.clientHeight=1000;this.events={};}
 setAttribute(){} addEventListener(n,f){this.events[n]=f} append(...x){this.children.push(...x)} appendChild(x){this.children.push(x)} setPointerCapture(){} querySelectorAll(){return []}
}
function canvas(){let c=createCanvas(1500,1000),e=new El(); for(let k of Object.keys(e))c[k]=e[k];for(let k of ['setAttribute','addEventListener','setPointerCapture']) c[k]=e[k].bind(e);return c}
const els=new Map();const get=id=>{if(!els.has(id))els.set(id,id==='canvas'?canvas():new El());return els.get(id)};
const document={getElementById:get,createElement:n=>n==='canvas'?canvas():new El(),createTextNode:s=>s,querySelectorAll:()=>[],addEventListener(){},documentElement:{outerHTML:html},exitFullscreen(){}};
const context=vm.createContext({document,window:{addEventListener(){}},Image,console,TextEncoder,Uint8Array,Uint8ClampedArray,DataView,Blob,URL,atob,btoa,setTimeout,clearTimeout});
js=js.replace('syncFullscreenControls();applyZoom();start();','syncFullscreenControls();applyZoom();globalThis.done=start();');
vm.runInContext(js,context,{filename:file});
(async()=>{
 await context.done;
 if(!vm.runInContext('ready',context))throw new Error(get('status').textContent);
 const run=code=>vm.runInContext(code,context);
 const hash=c=>crypto.createHash('sha256').update(c.getContext('2d').getImageData(0,0,c.width,c.height).data).digest('hex');

 const output=prefix, path=require('path');
 const save=(n,c)=>fs.writeFileSync(path.join(output,n),c.toBuffer('image/png'));
 const data=()=>Buffer.from(run('canvas.getContext("2d").getImageData(0,0,GW,GH).data'));
 const off=()=>run('for(const id of ceilingIds)ceilingBodies[id]=ceilingBulbs[id]=false;render()');
 const on=()=>run('for(const id of ceilingIds)ceilingBodies[id]=ceilingBulbs[id]=true;render()');
 const records=run('ceilingRecordsFromGuides()');
 const geometry=run('({axes:beams.map(b=>b.x+b.w/2),guides:transverseGuideRecords(),H,RW})');
 for(const r of records){const g=geometry.guides.find(g=>g.id===r.transverseGuide),j=r.gap[0]-1;
 if(r.z!==g.z||r.y!==geometry.H||r.x!==(geometry.axes[j]+geometry.axes[j+1])/2)throw Error('Incorrect intersection '+r.id);}
 off();save('off.png',run('canvas'));const b=data();
 run('guidesVisible=true;render()');save('off-guides.png',run('canvas'));run('guidesVisible=false;render()');
 const results={records,geometry,individual:[]};
 for(const id of ['S5','S6','S7','S8'])for(const kind of ['body','bulb']){
  off();get('ceiling-'+kind+'-'+id).events.change({target:{checked:true}});const a=data();let count=0; for(let i=0;i<a.length;i+=4)if(!a.subarray(i,i+4).equals(b.subarray(i,i+4)))count++;
  if(!count)throw Error('No visible layer '+id+' '+kind);results.individual.push({id,kind,count});}
 off();get('ceiling-all').events.change({target:{checked:true}});save('preview.png',run('canvas'));
 run('guidesVisible=true;render()');save('guides.png',run('canvas'));run('guidesVisible=false;render()');
 run('labelsVisible=true;render()');save('labels.png',run('canvas'));run('labelsVisible=false;render()');
 const ids=run('numberedItems("stage5b").map(x=>x.id)');if(new Set(ids).size!==ids.length||!['S5','S6','S7','S8'].every(id=>ids.includes(id)))throw Error('label collision');
 get('ceiling-body-all').events.change({target:{checked:false}});if(run('Object.values(ceilingBodies).some(Boolean)||!Object.values(ceilingBulbs).every(Boolean)'))throw Error('master body independence');
 get('ceiling-bulb-all').events.change({target:{checked:false}});if(!data().equals(b))throw Error('not restored');on();
 const files=run('ceilingZip()');for(const f of files){const p=path.join(output,f.name);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,Buffer.from(f.data));}
 console.log('Geometry',JSON.stringify(records));console.log('individual',JSON.stringify(results.individual));console.log('CEILING ZIP',files.length);
 fs.writeFileSync(path.join(output,'test-results.json'),JSON.stringify(results,null,2));
 const large=run('(()=>{const c=document.createElement("canvas");c.width=7680;c.height=5120;renderTo(c.getContext("2d"),7680/GW,mode);return c})()');
 fs.writeFileSync(path.join(output,'8k.png'),await large.encode('png'));console.log('8K rendered',large.width,large.height);
})().catch(e=>{console.error(e);process.exitCode=1});
