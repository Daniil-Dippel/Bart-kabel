(function(root,factory){const value=factory();if(typeof module==='object'&&module.exports)module.exports=value;else root.BartCore=value;})(globalThis,()=>{
  'use strict';
  const QUANTITY_LIMIT=9999,COMPARE_LIMIT=4,PAGE_SIZE=12;
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const local=(record,lang='ru')=>typeof record==='object'&&record!==null?(record[lang]||record.ru||record.en||''):String(record??'');
  const number=value=>value!==null&&value!==''&&value!==undefined&&typeof value!=='boolean'&&Number.isFinite(Number(value))?Number(value):null;
  const parts=value=>String(value??'').toLowerCase().normalize('NFKC').replace(/ё/g,'е').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const compact=value=>parts(value).replace(/ /g,'');
  function normalizeQuery(q){return parts(q).split(/\s+/).filter(Boolean);}
  const product=(data,id)=>data.products.find(p=>p.id===Number(id));
  const category=(data,id)=>data.categories.find(c=>c.id===Number(id));
  const group=(data,id)=>data.groups.find(g=>g.id===id);
  const groupOf=(data,cat)=>data.groups.find(g=>g.categories.includes(Number(cat)));
  function matches(p,query,cat){const q=normalizeQuery(query);if(!q.length)return true;const attrs=p.attrs||{},str=[...Object.values(p.title||{}),...Object.values(cat?.name||{}),p.model,p.sku,...Object.values(attrs),attrs.current!=null?`${attrs.current} А ${attrs.current}A`:null,attrs.voltage!=null?`${attrs.voltage} кВ ${attrs.voltage} kV`:null].filter(v=>v!==null&&v!==undefined).join(' '),s=parts(str),all=compact(str);return q.every(term=>s.includes(term))||all.includes(q.join(''));}
  const SOLUTIONS={distribution:[1,5,6,7,8,9],lines:[2,3,4],service:[2,3,10]};
  function bounds(min,max){const lo=number(min),hi=number(max);return{min:lo,max:hi,valid:(lo===null||lo>=0)&&(hi===null||hi>=0)&&(lo===null||hi===null||lo<=hi)&&(min===''||min==null||lo!==null)&&(max===''||max==null||hi!==null)};}
  function selectProducts(data,filters={},lang='ru'){
    const selected=group(data,filters.group),selection=SOLUTIONS[filters.solution],allowed=selected?.categories||selection||null,cat=number(filters.category),voltage=number(filters.voltage),range=bounds(filters.min,filters.max);
    if(!range.valid)return [];
    let result=data.products.filter(p=>{if(allowed&&!allowed.includes(p.category))return false;if(cat!==null&&cat>0&&p.category!==cat)return false;if(!matches(p,filters.query||'',category(data,p.category)))return false;const current=number(p.attrs?.current),v=number(p.attrs?.voltage);if(range.min!==null&&(current===null||current<range.min))return false;if(range.max!==null&&(current===null||current>range.max))return false;if(voltage!==null&&v!==voltage)return false;return true;});
    const sort=filters.sort||'featured',order=new Map((data.featuredOrder||[]).map((id,i)=>[id,i])),rank=p=>order.has(p.id)?order.get(p.id):10000-p.id;
    const missingLast=(a,b,f)=>{const av=f(a),bv=f(b);return av===null?bv===null?0:1:bv===null?-1:av-bv;};
    result.sort((a,b)=>sort==='name'?local(a.title,lang).localeCompare(local(b.title,lang),lang==='kg'?'ky':lang)||a.id-b.id:sort==='current'?missingLast(a,b,p=>number(p.attrs?.current))||rank(a)-rank(b):sort==='price'?missingLast(a,b,p=>number(p.price)>0?number(p.price):null)||rank(a)-rank(b):rank(a)-rank(b));return result;
  }
  function groupCount(data,g){return data.products.filter(p=>g.categories.includes(p.category)).length;}
  function qty(n){const v=Math.trunc(Number(n));return Number.isFinite(v)?Math.min(QUANTITY_LIMIT,Math.max(1,v)):1;}
  function normalizeQuote(raw,data){const out=new Map();if(Array.isArray(raw))for(const item of raw){const id=Number(item?.id);if(product(data,id)&&number(item.quantity)>0)out.set(id,Math.min(QUANTITY_LIMIT,(out.get(id)||0)+qty(item.quantity)));}return [...out].map(([id,quantity])=>({id,quantity}));}
  function normalizeCompare(raw,data){return Array.isArray(raw)?[...new Set(raw.map(Number).filter(id=>product(data,id)))].slice(0,COMPARE_LIMIT):[];}
  function addQuote(raw,id,count,data){const rows=normalizeQuote(raw,data),p=product(data,id);if(!p)return rows;const existing=rows.find(x=>x.id===p.id);if(existing)existing.quantity=Math.min(QUANTITY_LIMIT,existing.quantity+qty(count));else rows.push({id:p.id,quantity:qty(count)});return rows;}
  function setQuantity(raw,id,count,data){const n=number(count);return normalizeQuote(raw,data).flatMap(row=>row.id!==Number(id)?[row]:n===null||n<=0?[]:[{id:row.id,quantity:qty(n)}]);}
  function totals(rows,data){let known=0,unpriced=0,units=0,priced=0;const normalized=normalizeQuote(rows,data);for(const x of normalized){const p=product(data,x.id),price=number(p.price);units+=x.quantity;if(price!==null&&price>0){known+=price*x.quantity;priced++;}else unpriced++;}return{positions:normalized.length,units,known,unpriced,priced};}
  function formatNumber(value,lang){return new Intl.NumberFormat(lang==='en'?'en-US':lang==='kg'?'ky-KG':'ru-RU',{maximumFractionDigits:2}).format(value);}
  function money(price,lang,t){return number(price)>0?formatNumber(price,lang)+' '+t('currency'):t('priceRequest');}
  function specFields(p,data,lang,t){const a=p.attrs||{},m=local(p.model),out={category:local(category(data,p.category)?.name,lang),marking:m||'',brand:local(a.brand),current:'',voltage:'',poles:'',material:'',section:'',price:money(p.price,lang,t)};
    if(number(a.current)!==null)out.current=formatNumber(number(a.current),lang)+' '+t('ampere');if(number(a.voltage)!==null)out.voltage=formatNumber(number(a.voltage),lang)+' '+t('kilovolt');if(number(a.poles)!==null)out.poles=String(number(a.poles));
    const materials={'Полимер':{en:'Polymer',kg:'Полимер'},'Металл':{en:'Metal',kg:'Металл'},'Карболит':{en:'Carbolite',kg:'Карболит'}};out.material=materials[a.material]?.[lang]||local(a.material);
    if(number(a.sectionMin)!==null||number(a.sectionMax)!==null){const lo=number(a.sectionMin),hi=number(a.sectionMax);out.section=(lo!==null&&hi!==null&&lo!==hi?formatNumber(lo,lang)+'–'+formatNumber(hi,lang):formatNumber(lo??hi,lang))+' '+t('sqmm');}return out;
  }
  function comparisonRows(list,data,lang,t,onlyDifferences=false){const specs=list.map(p=>specFields(p,data,lang,t)),labels={category:'category',marking:'marking',brand:'brand',current:'currentLabel',voltage:'voltageLabel',poles:'poles',material:'material',section:'section',price:'price'};return Object.keys(labels).flatMap(key=>{const values=specs.map(s=>s[key]),known=values.filter(v=>v!==''&&v!==null);if(!known.length)return[];const differs=list.length>1&&(known.length<values.length||new Set(known).size>1);if(onlyDifferences&&!differs)return[];return[{key,label:t(labels[key]),values:values.map(v=>v||t('noData')),differs}];});}
  function csvCell(v){let s=String(v??'');if(/^[\s\uFEFF]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
  function quoteText(rows,data,lang,t,form={},ref=''){
    const normalized=normalizeQuote(rows,data),sum=totals(normalized,data),lines=[t('demoQuoteHeader'),ref?t('quoteNumber')+': '+ref:'',form.name?t('quoteName')+': '+form.name:'',form.contact?t('quoteContact')+': '+form.contact:'',''];
    for(let i=0;i<normalized.length;i++){const x=normalized[i],p=product(data,x.id);lines.push(`${i+1}. ${local(p.title,lang)}${p.model?' ('+p.model+')':''} — ${x.quantity} ${t('pieces')} — ${money(p.price,lang,t)}`);}
    if(sum.priced)lines.push('',t('knownSubtotal')+': '+formatNumber(sum.known,lang)+' '+t('currency'));if(sum.unpriced)lines.push(t('askPrice',{n:sum.unpriced}));if(form.comment)lines.push('',t('quoteComment')+': '+form.comment);lines.push('',t('quoteFormNote'));return lines.join('\n');
  }
  function quoteCSV(rows,data,lang,t,form={},ref=''){
    const normalized=normalizeQuote(rows,data),sum=totals(normalized,data),lines=[];const line=(...v)=>lines.push(v.map(csvCell).join(';'));
    line(t('demoQuoteHeader'));if(ref)line(t('quoteNumber'),ref);if(form.name)line(t('quoteName'),form.name);if(form.contact)line(t('quoteContact'),form.contact);if(form.comment)line(t('quoteComment'),form.comment);line(t('row'),t('product'),t('marking'),t('category'),t('quantity'),t('price'),t('lineTotal'));
    normalized.forEach((x,i)=>{const p=product(data,x.id);line(i+1,local(p.title,lang),p.model||'',local(category(data,p.category)?.name,lang),x.quantity,money(p.price,lang,t),number(p.price)>0?formatNumber(number(p.price)*x.quantity,lang)+' '+t('currency'):t('priceRequest'));});
    if(sum.priced)line(t('knownSubtotal'),formatNumber(sum.known,lang)+' '+t('currency'));if(sum.unpriced)line(t('askPrice',{n:sum.unpriced}));return '\ufeff'+lines.join('\r\n');
  }
  return{QUANTITY_LIMIT,COMPARE_LIMIT,PAGE_SIZE,SOLUTIONS,esc,local,number,parts,normalizeQuery,product,category,group,groupOf,matches,bounds,selectProducts,groupCount,qty,normalizeQuote,normalizeCompare,addQuote,setQuantity,totals,formatNumber,money,specFields,comparisonRows,csvCell,quoteText,quoteCSV};
});
