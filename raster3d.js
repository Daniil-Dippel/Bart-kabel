/*
 * Compact CPU rasterizer for the category viewer on devices without WebGL.
 * Real model geometry, orthographic orbit camera, depth testing and vertex lighting.
 * No remote services; the render surface is capped to keep memory and frame cost low.
 */
(function(root,factory){
  const value=factory();
  if(typeof module==='object'&&module.exports)module.exports=value;
  else root.BartRaster=value;
})(globalThis,()=>{
  'use strict';
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function prepare(T,tree){
    tree.updateMatrixWorld(true);
    const bounds=new T.Box3().setFromObject(tree),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3()),scale=2.95/Math.max(size.x,size.y,size.z,.001);
    const meshes=[];
    tree.traverse(o=>{
      if(!o.isMesh||!o.geometry?.attributes.position)return;
      const geo=o.geometry,attribute=geo.attributes.position;
      if(!geo.attributes.normal)geo.computeVertexNormals();
      const normal=geo.attributes.normal,matrix=new T.Matrix3().getNormalMatrix(o.matrixWorld),v=new T.Vector3(),n=new T.Vector3(),count=attribute.count;
      const positions=new Float32Array(count*3),normals=new Float32Array(count*3);
      for(let i=0;i<count;i++){
        v.fromBufferAttribute(attribute,i).applyMatrix4(o.matrixWorld).sub(center).multiplyScalar(scale);
        n.fromBufferAttribute(normal,i).applyMatrix3(matrix).normalize();
        v.toArray(positions,i*3);n.toArray(normals,i*3);
      }
      const mat=Array.isArray(o.material)?o.material[0]:o.material,hex=mat.color?.getHex()??0xb0b3b7;
      const indices=geo.index?.array?.slice()||Uint32Array.from({length:count},(_,i)=>i);
      meshes.push({positions,normals,indices,projection:new Float32Array(count*3),rgb:new Float32Array(count*3),
        color:[hex>>>16&255,hex>>>8&255,hex&255],metal:mat.metalness||0,rough:mat.roughness??.4});
    });
    return {meshes,size:[size.x*scale,size.y*scale,size.z*scale]};
  }
  function frame(prepared,width,height,yaw=.47,polar=1.06,zoom=1,target,depth){
    const total=width*height;
    const rgba=target&&target.length===total*4?target:new Uint8ClampedArray(total*4);
    depth=depth&&depth.length===total?depth:new Float32Array(total);
    rgba.fill(0);depth.fill(-Infinity);
    const sx=Math.sin(yaw),cx=Math.cos(yaw),sy=Math.sin(polar),cy=Math.cos(polar);
    const ex=sy*sx,ey=cy,ez=sy*cx,ux=-cy*sx,uy=sy,uz=-cy*cx;
    const k=height*zoom/4.56,cpx=width/2,cpy=height/2;
    // A soft contact shadow on the ground plane (the background stays transparent).
    const shY=cpy-(-prepared.size[1]/2-.07)*uy*k,shX=cpx;
    const shW=Math.max(7,Math.hypot(prepared.size[0]*cx,prepared.size[2]*sx)*k*.63);
    const shH=Math.max(4,Math.hypot(prepared.size[0]*sx,prepared.size[2]*cx)*k*Math.abs(cy)*.44+5);
    for(let y=Math.max(0,Math.floor(shY-shH));y<=Math.min(height-1,Math.ceil(shY+shH));y++){
      for(let x=Math.max(0,Math.floor(shX-shW));x<=Math.min(width-1,Math.ceil(shX+shW));x++){
        const r2=((x-shX)/shW)**2+((y-shY)/shH)**2;
        if(r2<1){const off=(y*width+x)*4;rgba[off]=23;rgba[off+1]=37;rgba[off+2]=46;rgba[off+3]=Math.round(60*(Math.exp(-3.8*r2)-Math.exp(-3.8)));}
      }
    }
    const lx=-.41,ly=.78,lz=.474,fx=.82,fy=.26,fz=-.51;
    const hx0=lx+ex,hy0=ly+ey,hz0=lz+ez,hn=Math.hypot(hx0,hy0,hz0)||1;
    const hx=hx0/hn,hy=hy0/hn,hz=hz0/hn;
    for(const mesh of prepared.meshes){
      const {positions:p,normals:n,indices,projection:q,rgb,color,metal,rough}=mesh;
      const shininess=6+(1-rough)*24,reflect=.08+.21*metal+.14*(1-rough);
      for(let i=0;i<p.length;i+=3){
        const x=p[i],y=p[i+1],z=p[i+2],nx=n[i],ny=n[i+1],nz=n[i+2];
        q[i]=cpx+(x*cx-z*sx)*k;q[i+1]=cpy-(x*ux+y*uy+z*uz)*k;q[i+2]=x*ex+y*ey+z*ez;
        const key=Math.max(0,nx*lx+ny*ly+nz*lz),fill=Math.max(0,nx*fx+ny*fy+nz*fz),view=Math.max(0,nx*ex+ny*ey+nz*ez);
        const spec=Math.pow(Math.max(0,nx*hx+ny*hy+nz*hz),shininess)*reflect;
        const rim=(1-view)*(1-view)*(.035+.085*metal);
        const light=.44+.12*ny+.56*key+.23*fill-.10*metal;
        const sky=255*(spec+rim);
        rgb[i]=clamp(color[0]*light+sky,0,255);
        rgb[i+1]=clamp(color[1]*light+sky,0,255);
        rgb[i+2]=clamp(color[2]*light+sky*1.04+8*metal,0,255);
      }
      for(let t=0;t<indices.length;t+=3){
        const a=indices[t]*3,b=indices[t+1]*3,c=indices[t+2]*3;
        const ax=q[a],ay=q[a+1],bx=q[b],by=q[b+1],cx=q[c],cy=q[c+1];
        const area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
        if(area>=-.001)continue; // projecting into a Y-down canvas reverses winding
        const minX=Math.max(0,Math.floor(Math.min(ax,bx,cx))),maxX=Math.min(width-1,Math.ceil(Math.max(ax,bx,cx)));
        const minY=Math.max(0,Math.floor(Math.min(ay,by,cy))),maxY=Math.min(height-1,Math.ceil(Math.max(ay,by,cy)));
        if(maxX<minX||maxY<minY)continue;
        const inv=1/area,du=(by-cy)*inv,dv=(cy-ay)*inv;
        const za=q[a+2],zb=q[b+2],zc=q[c+2],ar=rgb[a],ag=rgb[a+1],ab=rgb[a+2],br=rgb[b],bg=rgb[b+1],bb=rgb[b+2],cr=rgb[c],cg=rgb[c+1],cb=rgb[c+2];
        for(let y=minY;y<=maxY;y++){
          const py=y+.5,px=minX+.5;
          let u=((bx-px)*(cy-py)-(by-py)*(cx-px))*inv;
          let v=((cx-px)*(ay-py)-(cy-py)*(ax-px))*inv;
          let index=y*width+minX;
          for(let x=minX;x<=maxX;x++,index++,u+=du,v+=dv){
            const w=1-u-v;
            if(u<-.00001||v<-.00001||w<-.00001)continue;
            const z=u*za+v*zb+w*zc;
            if(z<=depth[index])continue;
            depth[index]=z;const i=index*4;
            rgba[i]=u*ar+v*br+w*cr;rgba[i+1]=u*ag+v*bg+w*cg;rgba[i+2]=u*ab+v*bb+w*cb;rgba[i+3]=255;
          }
        }
      }
    }
    return rgba;
  }
  function mount(stage,T,tree){
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:true});
    if(!ctx)throw Error('Canvas unavailable');
    const prepared=prepare(T,tree);
    let image,z,width=0,height=0,disposed=false;
    canvas.setAttribute('aria-hidden','true');
    canvas.className='software-model';
    stage.insertBefore(canvas,stage.firstChild);
    function resize(){
      const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight),ratio=Math.min(1.1,400/Math.max(w,h));
      const nw=Math.max(1,Math.round(w*ratio)),nh=Math.max(1,Math.round(h*ratio));
      if(nw===width&&nh===height&&image)return;
      width=canvas.width=nw;height=canvas.height=nh;
      image=ctx.createImageData(width,height);z=new Float32Array(width*height);
    }
    return {render(yaw,polar,zoom){if(disposed)return;resize();frame(prepared,width,height,yaw,polar,zoom,image.data,z);ctx.putImageData(image,0,0);},dispose(){disposed=true;canvas.remove();image=z=null;prepared.meshes.length=0;}};
  }
  return{prepare,frame,mount};
});
