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
 const files=run('sourcesForZip()');
 console.log('entries',files.length);
 const fresh=files.find(f=>f.name==='voditka/pricna-geometrie.json');
 if(!fresh)throw Error('missing geometry'); console.log('geometry',JSON.parse(Buffer.from(fresh.data)).guides.length);
 // Serialize the generated entries individually for a compressed CRC-checked archive.
 const root='source-export-revised';fs.mkdirSync(root,{recursive:true});
 for(const f of files){if(f.name.endsWith('.html'))continue;const path=require('path').join(root,f.name);fs.mkdirSync(require('path').dirname(path),{recursive:true});fs.writeFileSync(path,Buffer.from(f.data));}
 console.log('entries written');
})().catch(e=>{console.error(e);process.exitCode=1});
