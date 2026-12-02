/*
 * One continuous geometric cable. Layout follows DOM anchors, rather than a
 * stretched desktop picture. The tube is shaded with stacked rounded strokes.
 * Main line and individual category branches are recomputed only on layout changes.
 */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.BartCable=api;
})(globalThis,()=>{
  'use strict';
  const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
  const n=x=>Math.round(x*10)/10;
  const pt=(x,y)=>n(x)+' '+n(y);
  function buildRoute(L){
    const {width:W,height:H,compact,hero,inlet,outlet,origin,nodes,footer,catalogPort,contentLeft}=L;
    const left=clamp(contentLeft-(compact?24:35),10,W*.13);
    const right=W-(compact?12:29),wire=compact?12.5:24,branch=compact?8:12;
    const radius=compact?23:65,topY=hero.top+(compact?25:36),baseY=Math.max(outlet.y+20,hero.captionTop-(compact?19:34));
    const topEnd=right-radius;
    const p=[];
    const M=(x,y)=>p.push('M '+pt(x,y)),line=(x,y)=>p.push('L '+pt(x,y)),curve=(x1,y1,x2,y2,x,y)=>p.push('C '+pt(x1,y1)+' '+pt(x2,y2)+' '+pt(x,y)),quad=(x1,y1,x,y)=>p.push('Q '+pt(x1,y1)+' '+pt(x,y));
    M(origin.x, origin.y);
    curve(origin.x,topY-6,origin.x+radius*.25,topY,Math.min(origin.x+radius,topEnd-8),topY);
    line(topEnd,topY);quad(right,topY,right,topY+radius);
    // The top cable curves into the copper terminal; the middle segment passes
    // behind the hero asset, then exits at the opposite copper terminal.
    const bendStart=Math.max(topY+radius,inlet.y-(compact?60:95));
    if(bendStart>topY+radius+1)line(right,bendStart);
    const arm=clamp((right-inlet.x)*.64,16,compact?66:125);
    curve(right,Math.max(bendStart+12,inlet.y+5),inlet.x+arm,inlet.y-24,inlet.x,inlet.y);
    curve(inlet.x-(compact?18:42),inlet.y+(outlet.y-inlet.y)*.31,
      outlet.x+Math.max(15,(inlet.x-outlet.x)*.34),outlet.y-(outlet.y-inlet.y)*.28,
      outlet.x,outlet.y);
    const returnX=Math.max(left+radius+12,outlet.x-(compact?42:140));
    curve(outlet.x-4,Math.min(baseY-2,outlet.y+(compact?40:72)),returnX+(compact?18:86),baseY,returnX,baseY);
    line(left+radius,baseY);quad(left,baseY,left,baseY+radius);
    // Trunk continues beside categories and catalogue, with enough reserved
    // gutter that it never crosses readable text or controls.
    const end=footer.y,turn=clamp(footer.x-left-1,8,compact?18:37);
    line(left,Math.max(baseY+radius,end-turn));
    quad(left,end,left+turn,end);line(footer.x,end);
    const branches=[],joints=[];
    if(compact){
      for(const item of nodes){
        const x=item.x,y=item.y;
        const d='M '+pt(left,y-20)+' C '+pt(left,y-5)+' '+pt(Math.max(left+3,x-9),y)+' '+pt(x,y);
        branches.push({id:item.id,members:[item.id],d,w:branch});
      }
    }else{
      const rows=[];
      for(const node of [...nodes].sort((a,b)=>a.y-b.y||a.x-b.x)){
        let row=rows.find(a=>Math.abs(a[0].y-node.y)<9);
        if(!row){row=[];rows.push(row);}
        row.push(node);
      }
      rows.forEach((row,index)=>{
        row.sort((a,b)=>a.x-b.x);
        const y=Math.min(...row.map(v=>v.y))-36,last=row[row.length-1],turn=Math.min(17,(last.y-y)/2);
        const d='M '+pt(left,y-26)+' Q '+pt(left,y)+' '+pt(left+28,y)+' L '+pt(last.x-turn,y)+' Q '+pt(last.x,y)+' '+pt(last.x,y+turn)+' L '+pt(last.x,last.y);
        branches.push({id:'bus-'+index,members:row.map(o=>o.id),d,w:branch+1.5});
        joints.push({x:left,y:y-26,r:branch*.63});
        for(const v of row.slice(0,-1)){
          branches.push({id:v.id,members:[v.id],d:'M '+pt(v.x,y)+' L '+pt(v.x,v.y),w:branch});
          joints.push({x:v.x,y,r:branch*.52});
        }
      });
    }
    if(catalogPort){
      const {x,y}=catalogPort;
      branches.push({id:'catalog',members:[],w:branch,d:'M '+pt(left,y-24)+' Q '+pt(left,y)+' '+pt(Math.min(x,left+25),y)+' L '+pt(x,y)});
    }
    return {main:p.join(' '),branches,joints,left,right,width:wire,height:H};
  }
  const NS='http://www.w3.org/2000/svg';
  const node=(tag,attrs={})=>{const e=document.createElementNS(NS,tag);for(const [key,value] of Object.entries(attrs))e.setAttribute(key,String(value));return e;};
  function addStroke(group,d,width,stroke,opacity=1,dx=0,dy=0,extra={}){
    const a={d,fill:'none',stroke,'stroke-width':n(width),'stroke-linecap':'round','stroke-linejoin':'round',opacity,...extra};
    if(dx||dy)a.transform='translate('+pt(dx,dy)+')';
    const path=node('path',a);group.append(path);return path;
  }
  function tube(group,d,w,{branch=false}={}){
    // Directional lighting: dark rounded silhouette, soft shadow, warm mantle
    // and narrow offset highlights simulate a real glossy cylindrical cable.
    const k=w/24;
    addStroke(group,d,w+11*k,'#090e10',.16,4*k,6*k);
    addStroke(group,d,w+5*k,'#060a0b',.35,3.5*k,5*k);
    addStroke(group,d,w,'#6b4709');
    addStroke(group,d,w-2*k,'#a26b09');
    addStroke(group,d,w*.88,'#cf920e',1,-.3*k,-.3*k);
    addStroke(group,d,w*.71,'#f5b917',1,-.8*k,-1.05*k);
    addStroke(group,d,w*.47,'#ffd743',.97,-1.6*k,-2*k);
    addStroke(group,d,w*.18,'#fff0a3',.76,-2.8*k,-3*k);
    addStroke(group,d,Math.max(.7,w*.057),'#fff9dc',.5,-3.4*k,-3.6*k);
    if(branch)addStroke(group,d,Math.max(1.4,w*.14),'#fff6bd',.2,-1.1*k,-1.2*k,{class:'branch-light'});
  }
  let svg=null,page=null,mainPath=null,pulse=null,route=null,frame=0,scrollFrame=0,active='',hover='',length=0,samples=[],mounted=false;
  const $=s=>document.querySelector(s);
  function refreshStates(){
    if(!svg)return;
    svg.querySelectorAll('.cable-branch').forEach(g=>{
      const items=g.dataset.members.split('|');
      g.classList.toggle('selected',!!active&&items.includes(active));
      g.classList.toggle('hot',!!hover&&items.includes(hover));
    });
  }
  function select(id){active=id||'';refreshStates();}
  function layout(){
    frame=0;if(!page||!svg||!page.isConnected)return;
    const pr=page.getBoundingClientRect(),width=pr.width,height=Math.ceil(pr.height);
    if(width<200||height<100)return;
    const rect=selector=>{const r=$(selector).getBoundingClientRect();return {x:r.left-pr.left,y:r.top-pr.top,w:r.width,h:r.height};};
    const center=selector=>{const r=rect(selector);return {x:r.x+r.w/2,y:r.y+r.h/2};};
    if(!$('#hero-inlet')||!$('#footer-port'))return;
    const hero=rect('#home'),caption=rect('.hero-line-caption'),o=center('#cable-origin'),footer=rect('#footer-port'),catalogPort=center('#catalog-port');
    const compact=matchMedia('(max-width:800px)').matches;
    const nodes=[...document.querySelectorAll('[data-wire-node]')].map(p=>{
      const r=p.getBoundingClientRect();return {id:p.dataset.wireNode,x:r.left-pr.left+r.width/2,y:r.top-pr.top+r.height/2};
    });
    route=buildRoute({width,height,compact,hero:{top:hero.y,bottom:hero.y+hero.h,captionTop:caption.y},origin:{x:o.x,y:$('#site-header').offsetHeight-1},inlet:center('#hero-inlet'),outlet:center('#hero-outlet'),nodes,footer:{x:footer.x+3,y:footer.y+footer.h/2},catalogPort,contentLeft:rect('#directions-inner').x});
    svg.setAttribute('viewBox','0 0 '+n(width)+' '+height);svg.setAttribute('width',n(width));svg.setAttribute('height',height);
    svg.replaceChildren();
    const main=node('g',{class:'cable-main'});svg.append(main);tube(main,route.main,route.width);
    for(const b of route.branches){const g=node('g',{class:'cable-branch','data-id':b.id,'data-members':b.members.join('|')});svg.append(g);tube(g,b.d,b.w,{branch:true});}
    // Metallic junction sleeves keep the branch transitions visually attached.
    for(const j of route.joints){
      const g=node('g');g.append(node('circle',{cx:n(j.x+1.4),cy:n(j.y+2),r:n(j.r+1),'fill':'#090d0d',opacity:'.55'}));
      g.append(node('circle',{cx:n(j.x),cy:n(j.y),r:n(j.r),fill:'#9c741d',stroke:'#463b20','stroke-width':'1'}));
      g.append(node('circle',{cx:n(j.x-.7),cy:n(j.y-1),r:n(j.r*.53),fill:'#e1bc59',stroke:'#ffdf88','stroke-width':'.8'}));svg.append(g);
    }
    mainPath=main.querySelector('path');length=mainPath.getTotalLength();samples=[];
    // Arc-length samples let the little current highlight stay within the
    // section being viewed, even after responsive reflow or catalogue filtering.
    const count=clamp(Math.ceil(length/38),70,280);
    for(let i=0;i<=count;i++){const dist=length*i/count,p=mainPath.getPointAtLength(dist);samples.push({dist,y:p.y,x:p.x});}
    pulse=addStroke(svg,route.main,Math.max(2,route.width*.16),'#fff4b8',.9,-1.6*route.width/24,-2*route.width/24,{class:'cable-pulse','stroke-dasharray':Math.min(72,length*.1)+' '+(length+200),'stroke-dashoffset':'0'});
    refreshStates();paintPulse();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(layout);}
  function paintPulse(){
    scrollFrame=0;if(!pulse||!page||!samples.length)return;
    const pr=page.getBoundingClientRect();$('#site-header')?.classList.toggle('scrolled',pr.top < -35);const target=clamp(innerHeight*.44-pr.top,0,route.height);
    let closest=samples[0],best=Infinity;
    for(const p of samples){const distance=Math.abs(p.y-target);if(distance<best){closest=p;best=distance;}}
    const dist=clamp(closest.dist-27,0,Math.max(0,length-70));
    pulse.setAttribute('stroke-dashoffset',String(-n(dist)));
  }
  function onScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(paintPulse);}
  function mount(){
    if(mounted){schedule();return;}
    if(typeof document==='undefined')return;
    page=$('#site-shell');svg=$('#cable-layer');if(!page||!svg)return;
    mounted=true;
    window.addEventListener('resize',schedule,{passive:true});
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('bart:layout',schedule);
    window.addEventListener('pageshow',schedule);
    document.fonts?.ready.then(schedule);
    if('ResizeObserver' in window){const observer=new ResizeObserver(schedule);for(const selector of ['#site-shell','#home','#directions-inner','#catalog','#about','#contact']){const el=$(selector);if(el)observer.observe(el);}}
    const grid=$('#direction-grid');
    grid?.addEventListener('pointerover',e=>{const c=e.target.closest('[data-wire-node]')?.parentElement||e.target.closest('.direction-card');if(c){hover=c.dataset.id||'';refreshStates();}});
    grid?.addEventListener('pointerleave',()=>{hover='';refreshStates();});
    grid?.addEventListener('focusin',e=>{hover=e.target.closest('.direction-card')?.dataset.id||'';refreshStates();});
    grid?.addEventListener('focusout',()=>{hover='';refreshStates();});
    // Motion stays subtle and is not needed to use the catalogue.
    const hero=$('#home'),machine=$('#hero-machine');
    let motionFrame=0,offsetX=0,offsetY=0;
    hero?.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||matchMedia('(max-width:800px)').matches||document.documentElement.dataset.motion==='off')return;
      const r=hero.getBoundingClientRect();offsetX=clamp((e.clientX-r.left)/r.width-.5,-.5,.5);offsetY=clamp((e.clientY-r.top)/r.height-.5,-.5,.5);
      if(!motionFrame)motionFrame=requestAnimationFrame(()=>{motionFrame=0;machine.style.setProperty('--machine-x',(offsetX*11).toFixed(1)+'px');machine.style.setProperty('--machine-y',(offsetY*8).toFixed(1)+'px');machine.style.setProperty('--machine-r',(offsetX*1.5).toFixed(2)+'deg');});
    },{passive:true});
    hero?.addEventListener('pointerleave',()=>{offsetX=offsetY=0;for(const k of ['--machine-x','--machine-y','--machine-r'])machine.style.removeProperty(k);});
    schedule();
  }
  return{buildRoute,mount,select};
});
