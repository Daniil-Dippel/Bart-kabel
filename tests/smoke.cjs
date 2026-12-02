'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'..');
require(path.join(base,'data.js'));require(path.join(base,'i18n.js'));
const D=globalThis.BART_DATA,I=globalThis.BartI18n,C=require(path.join(base,'core.js')),M=require(path.join(base,'models.js')),R=require(path.join(base,'raster3d.js')),T=require(path.join(base,'assets/vendor/three.min.js'));
const tr=(lang='ru')=>(k,a)=>I.translate(lang,k,a);
const langs=['ru','kg','en'];
const f=(p)=>fs.readFileSync(path.join(base,p),'utf8');
function exists(p){assert(fs.existsSync(path.join(base,p)),p+' missing');}
assert.equal(D.products.length,47);assert.equal(D.categories.length,10);assert.equal(D.groups.length,5);
assert.equal(new Set(D.products.map(p=>p.id)).size,47);
const partition=D.groups.flatMap(g=>g.categories);assert.equal(new Set(partition).size,10);assert.equal(partition.length,10);
assert.equal(D.groups.map(g=>C.groupCount(D,g)).reduce((a,b)=>a+b,0),47);
assert.deepEqual(D.groups.map(g=>C.groupCount(D,g)),[16,8,12,7,4]);
for(const g of D.groups){assert(g.categories.includes(C.product(D,g.featured).category));}
for(const p of D.products){
  assert(C.category(D,p.category));assert(C.groupOf(D,p.category));exists('assets/products/'+p.image);
  for(const lang of langs){assert(p.title[lang]?.length>2);assert(p.description[lang]?.length>20);}
}
for(const c of D.categories)for(const lang of langs)assert(c.name[lang]);
assert.equal(C.selectProducts(D,{}).length,47);
assert.equal(C.selectProducts(D,{group:'switching'}).length,8);
assert.equal(C.selectProducts(D,{category:'10'}).length,4);
assert(C.selectProducts(D,{query:'РЛНД-10/400'}).some(p=>p.id===47));
assert(C.selectProducts(D,{query:'RLND-10/400'},'en').some(p=>p.id===47));
assert.equal(C.selectProducts(D,{query:'UT502A'}).length,1);
assert.equal(C.selectProducts(D,{query:'impossible-no-result-product'}).length,0);
const range=C.selectProducts(D,{min:'160',max:'160'});assert(range.length>0);assert(range.every(p=>p.attrs.current===160));
assert.equal(C.selectProducts(D,{min:'600',max:'200'}).length,0);
assert.equal(C.bounds('600','200').valid,false);assert.equal(C.bounds('-5','').valid,false);
assert.equal(C.bounds('','').valid,true);
const voltage=C.selectProducts(D,{voltage:'10'});assert(voltage.length>0&&voltage.every(p=>p.attrs.voltage===10));
assert.equal(C.selectProducts(D,{sort:'price'})[0].id,32);
assert(C.selectProducts(D,{solution:'lines'}).every(p=>C.SOLUTIONS.lines.includes(p.category)));
let rows=C.addQuote([],32,2,D);rows=C.addQuote(rows,47,3,D);
assert.deepEqual(C.totals(rows,D),{positions:2,units:5,known:40000,unpriced:1,priced:1});
assert.equal(C.setQuantity(rows,32,0,D).length,1);
assert.equal(C.addQuote([{id:32,quantity:9998}],32,100,D)[0].quantity,C.QUANTITY_LIMIT);
assert.equal(C.qty(NaN),1);assert.equal(C.qty(-4),1);
assert.deepEqual(C.normalizeQuote([{id:47,quantity:2},{id:47,quantity:3},{id:100000,quantity:2},null],D),[{id:47,quantity:5}]);
assert.deepEqual(C.normalizeCompare([1,2,2,3,4,5,100000],D),[1,2,3,4]);
let comparison=C.comparisonRows([C.product(D,47),C.product(D,42)],D,'ru',tr(),true);
assert(comparison.some(r=>r.key==='current'&&r.differs));assert(comparison.every(r=>r.differs));
const csv=C.quoteCSV(rows,D,'ru',tr(),{name:'=1+1',comment:'строка; "текст"\nещё'},'BART-TEST');
assert(csv.startsWith('\ufeff'));assert(csv.includes('"\'=1+1"'));assert(csv.includes('""текст""'));assert(csv.includes('BART-TEST'));assert(csv.includes('договорная'));assert(!csv.includes('"undefined"'));
assert(C.quoteText(rows,D,'ru',tr(),{name:'Тест'},'BART-TEST').includes('Тест'));
const markup=f('index.html');
for(const m of markup.matchAll(/(?:src|href)=["']([^"'#]+)["']/g))if(!/^[a-z]+:/i.test(m[1]))exists(m[1]);
for(const m of f('styles.css').matchAll(/url\(['"]?([^)'"]+)['"]?\)/g))if(!m[1].startsWith('data:'))exists(m[1]);
for(const m of markup.matchAll(/data-(?:i18n|title|placeholder)=["']([^"']+)["']/g))assert(I.dict[m[1]],'translation missing: '+m[1]);
for(const m of f('app.js').matchAll(/\bT\(['"]([\w]+)['"]/g))assert(I.dict[m[1]],'translation missing: '+m[1]);
for(const [key,record] of Object.entries(I.dict))for(const lang of langs)assert(record[lang],key+' '+lang);
for(const kind of ['breaker','disconnect','meter','cable','insulator','cabinet']){
 const model=M.createModel(T,kind),p=R.prepare(T,model);
 assert(p.meshes.length>0);assert(p.size.every(n=>Number.isFinite(n)&&n>0));
 for(const m of p.meshes){assert(m.positions.every(Number.isFinite));assert(m.normals.every(Number.isFinite));}
 const a=R.frame(p,260,260,.47,1.06,1),b=R.frame(p,260,260,1.27,1.38,1),c=R.frame(p,260,260,.47,1.06,1.2);
 let visible=0;for(let i=3;i<a.length;i+=4)if(a[i]===255)visible++;
 assert(visible>700,kind+' rendered no visible model');
 assert.notDeepEqual(a,b,kind+' rotation did not change render');
 assert.notDeepEqual(a,c,kind+' zoom did not change render');
 console.log('3D: '+kind+' — '+visible+' visible pixels; rotation and zoom verified');
}
console.log('PASS: catalogue, languages, all asset paths, search, technical filters, quote totals, comparison, CSV and six renderable 3D models.');

/* Verify that the continuous trunk and branch model adapts to real viewport geometries. */
const Cable=require(path.join(base,'cable.js'));
for(const width of [320,390,560,800,900,1348,1920]){
  const compact=width<=800,left=compact?36:Math.max(60,width*.062);
  const height=6300,footerY=height-280;
  const nodeList=compact?Array.from({length:5},(_,i)=>({id:D.groups[i].id,x:left,y:1350+i*145})):
    Array.from({length:5},(_,i)=>({id:D.groups[i].id,x:left+110+i*(width-2*left-220)/4,y:1220}));
  const route=Cable.buildRoute({width,height,compact,hero:{top:78,bottom:compact?930:850,captionTop:compact?880:801},origin:{x:150,y:77},inlet:{x:width*.77,y:compact?650:245},outlet:{x:width*.58,y:compact?800:645},nodes:nodeList,footer:{x:left+3,y:footerY},catalogPort:{x:left,y:2200},contentLeft:left});
  const covered=new Set(route.branches.flatMap(b=>b.members));
  assert(D.groups.every(g=>covered.has(g.id)));
  assert(!route.main.includes('NaN'));
  assert(route.main.startsWith('M 150 77'));
  assert(route.main.endsWith('L '+Math.round((left+3)*10)/10+' '+footerY));
  assert(route.left>=route.width/2);
  assert(route.right<width);
  for(const b of route.branches)assert(b.d.startsWith('M ')&&!b.d.includes('NaN'));
  console.log('Cable route:',width,'px,',route.branches.length,'branches; all five categories joined.');
}
assert(!f('index.html').includes('id="quote-form"'));
assert(!f('app.js').includes('function prepareQuote'));
assert(f('app.js').includes('function addQuote'));
assert(f('app.js').includes('function renderQuote'));
for(const m of f('catalog.css').matchAll(/url\(['"]?([^)'"]+)['"]?\)/g))if(!m[1].startsWith('data:'))exists(m[1]);
console.log('PASS: continuous route, all responsive branches and optional-only quote list.');
