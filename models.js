/* Lightweight original 3D category illustrations. These are not engineering CAD models. */
(function(root,factory){const value=factory();if(typeof module==='object'&&module.exports)module.exports=value;else root.BartModels=value;})(globalThis,()=>{
  'use strict';
  const PI=Math.PI;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function createModel(T,kind){
    const group=new T.Group();group.name='BART '+kind+' illustration';
    const material=(color,metalness=0,roughness=.4)=>new T.MeshStandardMaterial({color,metalness,roughness,envMapIntensity:1.25});
    const M={shell:material(0xe9e7df,0,.36),light:material(0xf7f6ed,0,.3),seam:material(0x929ca1,.1,.6),black:material(0x252c31,0,.52),rubber:material(0x202529,0,.8),dark:material(0x10171b,0,.4),yellow:material(0xffca17,.03,.32),steel:material(0xadb9c0,.91,.27),polished:material(0xdfe6e9,.94,.17),copper:material(0xcc8a56,.94,.28),ceramic:material(0xf1ebe0,.05,.19),brown:material(0x413a34,.08,.3),lcd:material(0x637d74,.15,.2),red:material(0xc93629,.04,.38)};
    function mesh(geometry,mat,x=0,y=0,z=0,parent=group){const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
    function rect(w,h,d,mat,x=0,y=0,z=0,parent=group,r=.055){const bevel=Math.min(r,d*.27,w*.15,h*.15),ww=w/2-bevel,hh=h/2-bevel,rr=Math.min(r,ww*.75,hh*.75),s=new T.Shape();s.moveTo(-ww+rr,-hh);s.lineTo(ww-rr,-hh);s.quadraticCurveTo(ww,-hh,ww,-hh+rr);s.lineTo(ww,hh-rr);s.quadraticCurveTo(ww,hh,ww-rr,hh);s.lineTo(-ww+rr,hh);s.quadraticCurveTo(-ww,hh,-ww,hh-rr);s.lineTo(-ww,-hh+rr);s.quadraticCurveTo(-ww,-hh,-ww+rr,-hh);const g=new T.ExtrudeGeometry(s,{depth:Math.max(.0005,d-2*bevel),curveSegments:5,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,steps:1});g.translate(0,0,-(d-2*bevel)/2);g.computeVertexNormals();return mesh(g,mat,x,y,z,parent);}
    const box=(w,h,d,mat,x=0,y=0,z=0,parent=group)=>mesh(new T.BoxGeometry(w,h,d),mat,x,y,z,parent);
    function cyl(r1,r2,h,mat,x=0,y=0,z=0,parent=group,axis='y',segments=32){const o=mesh(new T.CylinderGeometry(r1,r2,h,segments),mat,x,y,z,parent);if(axis==='z')o.rotation.x=PI/2;if(axis==='x')o.rotation.z=PI/2;return o;}
    function torus(r,t,mat,x,y,z,parent=group,arc=2*PI){return mesh(new T.TorusGeometry(r,t,12,64,arc),mat,x,y,z,parent);}
    function screwZ(x,y,z,r,parent=group){cyl(r*1.17,r*1.17,.023,M.dark,x,y,z,parent,'z');cyl(r,r,.038,M.polished,x,y,z+.013,parent,'z');box(r*1.42,r*.19,.004,M.black,x,y,z+.034,parent).rotation.z=.43;box(r*.19,r*1.42,.004,M.black,x,y,z+.034,parent).rotation.z=.43;}
    function boltY(x,y,z,r,parent=group){cyl(r*1.25,r*1.25,.04,M.steel,x,y,z,parent,'y',24);cyl(r*.76,r*.76,.07,M.polished,x,y+.043,z,parent,'y',6);}
    function breaker(parent=group){
      const unit=new T.Group();parent.add(unit);
      rect(1.87,1.99,.45,M.black,0,0,-.20,unit,.045);
      rect(1.78,.16,.17,M.steel,0,0,-.52,unit,.025);
      for(let i=-1;i<=1;i++){const x=i*.61;
        rect(.597,2.04,.65,M.shell,x,0,0,unit,.038);
        rect(.557,.42,.16,M.light,x,.77,.32,unit,.025);rect(.557,.42,.16,M.light,x,-.77,.32,unit,.025);
        rect(.565,.93,.18,M.light,x,.04,.34,unit,.035);
        for(const y of [-.79,.79])screwZ(x,y,.414,.105,unit);
        rect(.39,.31,.035,M.dark,x,-.20,.454,unit,.036);
        const lever=rect(.325,.31,.19,M.yellow,x,-.18,.529,unit,.032);lever.rotation.x=-.24;
        rect(.36,.04,.015,M.seam,x,.45,.449,unit,.004);
        box(.155,.012,.008,M.black,x,.35,.44,unit);box(.012,.10,.008,M.seam,x-.035,.24,.443,unit);
        for(let y=.31;y>.01;y-=.045)box(.032,.013,.05,M.seam,x-.285,y,.27,unit);
        rect(.38,.04,.12,M.shell,x,.99,-.03,unit,.012);rect(.38,.04,.12,M.shell,x,-.99,-.03,unit,.012);
      }
      rect(1.63,.14,.19,M.yellow,0,-.30,.63,unit,.026);for(let x=-.7;x<.74;x+=.105)rect(.025,.075,.018,M.yellow,x,-.302,.736,unit,.006);
      return unit;
    }
    function porcelain(length=1.9,radius=.4,ribs=7,mat=M.ceramic,parent=group){
      const points=[new T.Vector2(0,-length/2),new T.Vector2(radius*.48,-length/2),new T.Vector2(radius*.5,-length/2+.07)];const pitch=(length-.20)/ribs;
      for(let i=0;i<ribs;i++){const y=-length/2+.10+i*pitch;for(const [r,t] of [[.46,0],[.57,.12],[.82,.28],[1,.45],[1.02,.52],[.88,.65],[.57,.84],[.47,1]])points.push(new T.Vector2(radius*r,y+t*pitch));}
      points.push(new T.Vector2(radius*.5,length/2-.07),new T.Vector2(radius*.46,length/2),new T.Vector2(0,length/2));return mesh(new T.LatheGeometry(points,48),mat,0,0,0,parent);
    }
    function disconnect(){
      rect(3.5,.16,1.52,M.steel,0,-.91,0,group,.06);
      for(const z of [-.65,.65])rect(3.5,.18,.18,M.steel,0,-.82,z,group,.026);
      for(const x of [-1.45,1.45]){rect(.34,.15,1.7,M.polished,x,-.92,0,group,.045);for(const z of [-.62,.62])boltY(x,-.81,z,.065);}
      for(let j=-1;j<=1;j++){const x=j*1.08;for(const z of [-.48,.48]){cyl(.23,.23,.09,M.steel,x,-.72,z,group);const support=new T.Group();support.position.set(x,-.25,z);group.add(support);porcelain(.76,.26,5,M.brown,support);cyl(.16,.19,.1,M.steel,x,.19,z);rect(.36,.095,.39,M.polished,x,.29,z,group,.02);boltY(x,.35,z,.07);}
        rect(.185,.095,1.13,M.copper,x,.37,.01,group,.023);rect(.105,.045,.99,M.polished,x,.421,.01,group,.012);
        for(const z of [-.48,.48]){cyl(.085,.085,.04,M.steel,x,.46,z,group,'y',24);cyl(.048,.048,.055,M.polished,x,.50,z,group,'y',6);}
      }
      cyl(.045,.045,3.18,M.steel,0,-.18,.03,group,'x',24);const link=rect(.12,.12,.79,M.steel,1.69,-.16,.37,group,.016);link.rotation.y=.14;const handle=rect(.17,.22,.52,M.black,1.76,-.09,.82,group,.08);handle.rotation.y=.13;
    }
    function meter(){
      rect(.90,2.19,.48,M.rubber,0,-.38,0,group,.13);rect(.79,1.98,.095,M.black,0,-.38,.26,group,.095);
      const y=1.02,ring1=torus(.43,.145,M.yellow,0,y,0,group,PI-.025);ring1.scale.y=1.26;ring1.rotation.z=.014;const ring2=torus(.43,.145,M.yellow,0,y,0,group,PI-.025);ring2.scale.y=1.26;ring2.rotation.z=PI+.014;
      rect(.99,.24,.46,M.rubber,0,.54,0,group,.075);const trigger=rect(.19,.47,.34,M.yellow,-.52,.25,-.013,group,.052);trigger.rotation.z=-.15;
      rect(.65,.47,.045,M.dark,0,-.91,.325,group,.04);rect(.56,.36,.026,M.lcd,0,-.91,.362,group,.018);
      cyl(.265,.265,.065,M.dark,0,.01,.329,group,'z',48);cyl(.238,.238,.075,M.black,0,.01,.385,group,'z',48);
      const grip=rect(.36,.105,.074,M.rubber,0,.01,.45,group,.045);grip.rotation.z=1.0;const tick=rect(.10,.029,.009,M.yellow,.085,.142,.5,group,.008);tick.rotation.z=1;
      for(let i=0;i<9;i++){const a=-.6+i*.54;const line=box(.012,.044,.012,M.seam,Math.cos(a)*.315,Math.sin(a)*.315+.01,.34);line.rotation.z=a-PI/2;}
      for(let i=-1;i<=1;i++)rect(.159,.107,.038,i===0?M.seam:M.yellow,i*.205,-.43,.327,group,.025);
      for(const x of [-.20,.20]){cyl(.092,.092,.028,x<0?M.seam:M.red,x,-1.25,.328,group,'z');cyl(.055,.055,.034,M.dark,x,-1.25,.349,group,'z');}
      for(const x of [-.413,.413])for(let i=0;i<12;i++)rect(.032,.045,.20,M.black,x,-.2-i*.091,.02,group,.009);
    }
    function cable(){
      const points=[];const turns=4.2;for(let i=0;i<=200;i++){const f=i/200,a=f*turns*2*PI+.25,r=.58+.62*f;points.push(new T.Vector3(Math.cos(a)*r,Math.sin(a)*r,Math.sin(a*.2)*.024));}
      const end=points[points.length-1];points.push(new T.Vector3(end.x*1.1,end.y*1.1,0),new T.Vector3(1.36,-.96,.02),new T.Vector3(1.63,-1.11,.02));
      mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),280,.078,12,false),M.yellow);
      const lug=new T.Group();lug.position.set(1.74,-1.15,.035);lug.rotation.z=-.4;group.add(lug);cyl(.098,.098,.24,M.polished,-.13,0,0,lug,'x',32);rect(.20,.28,.08,M.steel,.025,0,0,lug,.035);const ring=torus(.121,.069,M.polished,.18,0,0,lug);ring.scale.y=1.09;
      const spare=new T.Group();spare.position.set(1.48,-.43,.02);spare.rotation.z=.6;group.add(spare);cyl(.095,.095,.28,M.steel,-.13,0,0,spare,'x');torus(.124,.069,M.polished,.14,0,0,spare);
    }
    function insulator(){porcelain(2.18,.37,8,M.ceramic,group);for(const side of [-1,1]){cyl(.193,.193,.19,M.steel,0,side*1.14,0,group,'y',32);cyl(.179,.179,.09,M.polished,0,side*1.24,0,group,'y',6);torus(.21,.085,M.polished,0,side*1.53,0);rect(.22,.24,.13,M.steel,0,side*1.30,0,group,.03);}group.rotation.z=-PI*.48;}
    function cabinet(){
      const frame=new T.Group();group.add(frame);rect(2.25,2.6,.09,M.steel,0,0,-.47,frame,.025);for(const x of [-1.09,1.09])rect(.09,2.6,.96,M.shell,x,0,0,frame,.028);for(const y of [-1.26,1.26])rect(2.25,.09,.96,M.shell,0,y,0,frame,.026);
      for(const y of [-.57,.57]){rect(1.98,.16,.11,M.polished,0,y,-.23,frame,.018);for(let x=-.9;x<=.9;x+=.22)box(.08,.03,.018,M.dark,x,y,-.168,frame);}
      const b=breaker(frame);b.scale.setScalar(.48);b.position.set(-.39,.25,-.03);const b2=breaker(frame);b2.scale.setScalar(.48);b2.position.set(.55,.25,-.03);
      for(let i=-3;i<=3;i++)rect(.20,.21,.18,M.shell,i*.27,-.65,-.04,frame,.025);
      const door=new T.Group();door.position.set(1.12,0,.46);door.rotation.y=-1.27;frame.add(door);rect(2.22,2.55,.09,M.light,1.11,0,0,door,.045);rect(.085,.35,.065,M.steel,2.04,0,.06,door,.022);cyl(.074,.074,.035,M.dark,2.04,-.23,.06,door,'z');
      for(const y of [-.86,.86])cyl(.045,.045,.20,M.dark,1.12,y,.47,frame,'y');
    }
    switch(kind){case 'disconnect':disconnect();break;case 'meter':meter();break;case 'cable':cable();break;case 'insulator':insulator();break;case 'cabinet':cabinet();break;default:breaker();}
    return group;
  }
  let pendingLibrary;
  function loadThree(){if(globalThis.THREE)return Promise.resolve(globalThis.THREE);if(pendingLibrary)return pendingLibrary;pendingLibrary=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='assets/vendor/three.min.js';script.async=true;script.onload=()=>globalThis.THREE?resolve(globalThis.THREE):reject(Error('3D unavailable'));script.onerror=()=>reject(Error('3D unavailable'));document.head.append(script);});pendingLibrary.catch(()=>{pendingLibrary=null;});return pendingLibrary;}
  function disposeTree(tree){const geometries=new Set(),materials=new Set();tree?.traverse?.(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m));});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}
  function createEnvironment(T,renderer){const env=new T.Scene();env.background=new T.Color(0xa1adb5);const room=new T.Mesh(new T.BoxGeometry(24,24,24),new T.MeshBasicMaterial({color:0xa5b3bb,side:T.BackSide}));env.add(room);
    for(const [w,h,intensity,x,y,z]of [[7,9,2.4,5,6,6],[9,7,1.6,-5,4,-5],[8,12,1.3,-9,1,4]]){const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(1,1,1).multiplyScalar(intensity),side:T.DoubleSide}));plane.position.set(x,y,z);plane.lookAt(0,0,0);env.add(plane);}
    const pmrem=new T.PMREMGenerator(renderer),result=pmrem.fromScene(env,.04);pmrem.dispose();disposeTree(env);return result;
  }
  function mount(stage,{kind='breaker',translate=(v)=>v,status=()=>{},motion=true}={}){
    let alive=true,renderer=null,software=null,library=null,scene=null,object=null,camera=null,environment=null,observer=null,frame=0,rotation=false,yaw=.47,polar=1.06,zoomLevel=1,lastTime=0,dirty=true,lossHandler=null,mode='loading';const art=stage.querySelector('.model-fallback-art');const pointers=new Map();let previousPinch=0,previousDistance=0;
    const addEvent=(target,type,fn,options)=>{target.addEventListener(type,fn,options);return()=>target.removeEventListener(type,fn,options);};const cleanup=[];
    function resize(){if(software){invalidate();return;}if(!renderer||!camera)return;const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight),aspect=w/h,span=2.28;camera.left=-span*aspect;camera.right=span*aspect;camera.top=span;camera.bottom=-span;camera.updateProjectionMatrix();renderer.setSize(w,h,false);invalidate();}
    function paint(){if(!alive)return;if(renderer&&camera){const radius=7.5;camera.position.set(Math.sin(polar)*Math.sin(yaw)*radius,Math.cos(polar)*radius,Math.sin(polar)*Math.cos(yaw)*radius);camera.zoom=zoomLevel;camera.updateProjectionMatrix();camera.lookAt(0,0,0);renderer.render(scene,camera);}else if(software){software.render(yaw,polar,zoomLevel);}else if(art){const y=rotation?Math.sin(yaw)*.72:clamp(yaw-.47,-.72,.72),x=clamp((polar-1.06)*-.62,-.36,.36);art.style.transform=`perspective(800px) rotateY(${y}rad) rotateX(${x}rad) scale(${zoomLevel})`;}}
    function tick(time){frame=0;if(!alive)return;if(rotation){if(lastTime)yaw+=(Math.min(40,time-lastTime)*.00045);dirty=true;}lastTime=time;if(dirty){dirty=false;try{paint();}catch{useFallback(renderer?library:null);}}if(rotation&&!frame)frame=requestAnimationFrame(tick);}
    function invalidate(){dirty=true;if(!frame){lastTime=0;frame=requestAnimationFrame(tick);}}
    function useFallback(T){if(!alive)return;
      if(renderer){try{renderer.domElement.removeEventListener('webglcontextlost',lossHandler);renderer.dispose();renderer.domElement.remove();}catch{}}
      renderer=null;disposeTree(scene);scene=null;environment?.dispose();environment=null;camera=null;observer?.disconnect();observer=null;
      software?.dispose();software=null;
      if(T&&globalThis.BartRaster){let tree;try{tree=createModel(T,kind);software=globalThis.BartRaster.mount(stage,T,tree);disposeTree(tree);mode='software';if(art)art.hidden=true;status(translate('modelSoftware'));observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;observer?.observe(stage);invalidate();return;}catch{disposeTree(tree);software?.dispose();software=null;}}
      mode='fallback';if(art)art.hidden=false;status(translate('modelFallback'));invalidate();
    }
    function recordDown(event){if(!alive||event.button>0)return;rotation=false;const r=stage.closest('.detail-visual')?.querySelector('[data-action="model-rotate"]');r?.classList.remove('active');r?.setAttribute('aria-pressed','false');pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});try{stage.setPointerCapture(event.pointerId);}catch{}if(pointers.size===2){const a=[...pointers.values()];previousPinch=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);previousDistance=zoomLevel;}stage.style.cursor='grabbing';event.preventDefault();}
    function recordMove(event){const old=pointers.get(event.pointerId);if(!old)return;pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});if(pointers.size>=2){const a=[...pointers.values()],dist=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(previousPinch>0)zoomLevel=clamp(previousDistance*dist/previousPinch,.65,2.4);}else{yaw+=(event.clientX-old.x)*.012;polar=clamp(polar+(event.clientY-old.y)*.009,.25,Math.PI-.28);}invalidate();event.preventDefault();}
    function recordUp(event){pointers.delete(event.pointerId);if(pointers.size<2)previousPinch=0;stage.style.cursor=pointers.size?'grabbing':'grab';}
    function zoom(step){zoomLevel=clamp(zoomLevel*(step>0?1.16:1/1.16),.65,2.4);invalidate();}
    function reset(){rotation=false;yaw=.47;polar=1.06;zoomLevel=1;invalidate();}
    cleanup.push(addEvent(stage,'pointerdown',recordDown),addEvent(stage,'pointermove',recordMove),addEvent(stage,'pointerup',recordUp),addEvent(stage,'pointercancel',recordUp),addEvent(stage,'lostpointercapture',recordUp));
    cleanup.push(addEvent(stage,'wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1:-1);},{passive:false}));
    cleanup.push(addEvent(stage,'keydown',e=>{if(e.key==='ArrowLeft')yaw-=.18;else if(e.key==='ArrowRight')yaw+=.18;else if(e.key==='ArrowUp')polar=clamp(polar-.14,.25,PI-.28);else if(e.key==='ArrowDown')polar=clamp(polar+.14,.25,PI-.28);else if(e.key==='+'||e.key==='=')zoom(1);else if(e.key==='-')zoom(-1);else return;e.preventDefault();invalidate();}));
    cleanup.push(addEvent(document,'visibilitychange',()=>{lastTime=0;if(!document.hidden)invalidate();}));
    stage.style.cursor='grab';
    const ready=loadThree().then(T=>{if(!alive||!stage.isConnected)return;library=T;let canvas;try{
        canvas=document.createElement('canvas');const context=(canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})||canvas.getContext('webgl',{antialias:true,alpha:true,powerPreference:'low-power'}));if(!context){useFallback(T);return;}renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.setClearColor(0x000000,0);
        scene=new T.Scene();environment=createEnvironment(T,renderer);scene.environment=environment.texture;
        object=createModel(T,kind);object.updateMatrixWorld(true);let bounds=new T.Box3().setFromObject(object),size=new T.Vector3(),center=new T.Vector3();bounds.getSize(size);bounds.getCenter(center);const scale=2.95/Math.max(size.x,size.y,size.z,.001),centered=new T.Group();object.position.sub(center);centered.add(object);centered.scale.setScalar(scale);scene.add(centered);const bottom=-size.y*scale/2-.10;
        const ground=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({color:0x20313b,opacity:.20}));ground.rotation.x=-PI/2;ground.position.y=bottom;ground.receiveShadow=true;scene.add(ground);
        scene.add(new T.HemisphereLight(0xe9f3ff,0x81909b,1.75));const key=new T.DirectionalLight(0xfff9ed,2.6);key.position.set(-3.5,6,4.2);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-4;key.shadow.camera.right=4;key.shadow.camera.top=4;key.shadow.camera.bottom=-4;key.shadow.camera.near=.1;key.shadow.camera.far=20;key.shadow.normalBias=.022;key.shadow.bias=-.0002;scene.add(key);const fill=new T.DirectionalLight(0xd6e8ff,1.05);fill.position.set(5,2,-4);scene.add(fill);
        camera=new T.OrthographicCamera(-2,2,2,-2,.01,60);lossHandler=e=>{e.preventDefault();useFallback(T);};renderer.domElement.addEventListener('webglcontextlost',lossHandler);stage.insertBefore(canvas,stage.firstChild);art.hidden=true;mode='webgl';status(translate('modelHint'));observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;observer?.observe(stage);resize();invalidate();
      }catch{useFallback(T);}}).catch(()=>useFallback());
    invalidate();
    return{ready,zoom,reset,toggle(){if(!motion){yaw+=.6;invalidate();return false;}rotation=!rotation;lastTime=0;invalidate();return rotation;},get mode(){return mode;},dispose(){if(!alive)return;alive=false;rotation=false;if(frame)cancelAnimationFrame(frame);observer?.disconnect();cleanup.forEach(fn=>fn());if(renderer){renderer.domElement.removeEventListener('webglcontextlost',lossHandler);renderer.dispose();renderer.domElement.remove();}software?.dispose();disposeTree(scene);environment?.dispose();pointers.clear();}};
  }
  return{createModel,mount};
});
