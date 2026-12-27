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
 const plain=run('guidesVisible=false;render();canvas');
 console.log('plain',hash(plain));
 fs.writeFileSync(prefix+'-plain.png',plain.toBuffer('image/png'));
 const guide=run('guidesVisible=true;render();canvas');
 fs.writeFileSync(prefix+'-guides.png',guide.toBuffer('image/png'));
 console.log('guides',hash(guide),'size',guide.width,guide.height);
 if(prefix==='new'){
  const paths=run('transverseGuideRecords()');
  if(paths.length!==7||new Set(paths.map(g=>g.z)).size!==7||paths.some(g=>g.path[0][1]!==0||g.path[3][1]!==0||g.path.some(p=>p[2]!==g.z)))throw Error('guide geometry failed');
  fs.writeFileSync('geometry-new.json',JSON.stringify(paths,null,2)); console.log('7 distinct floor-to-floor paths',paths.map(g=>[g.id,g.z]));
  const off=run('guidesVisible=false;render();canvas');console.log('restored',hash(off)); 
  const baseline=JSON.parse(fs.readFileSync('geometry.json'));
  for(const g of paths){const old=baseline.find(r=>r.id===g.id);const point=run('P(...'+JSON.stringify(g.reference)+')');if(g.screenReference){if(Math.abs(point[0]-g.screenReference[0])>1e-8||Math.abs(point[1]-g.screenReference[1])>1e-8)throw Error('wrong anchor');if(g.z<=old.z)throw Error('not shifted right')}else if(JSON.stringify(g.path)!==JSON.stringify(old.path))throw Error('original lamp guide moved');}
  console.log('5 corrected anchors match projected centers; 2 lamp guides identical');
  /*const large=run('guidesVisible=true;(()=>{const c=document.createElement("canvas");c.width=7680;c.height=5120;renderTo(c.getContext("2d"),7680/GW,mode);return c})()');
  fs.writeFileSync('zimni-posezeni-voditka-pricne-20261227-1132.png',large.toBuffer('image/png'));console.log('8k',large.width,large.height);
  const files=run('sourcesForZip()'); const blob=run('zipStore(sourcesForZip())'); console.log('ZIP entries',files.length); fs.writeFileSync('zimni-posezeni-voditka-pricne-20261227-1132-zdroje.zip',Buffer.from(await blob.arrayBuffer()));*/
 }
})().catch(e=>{console.error(e);process.exitCode=1});
