// A read-only snapshot of the constructed set. Coordinates and material colours
// are baked in island space. Its companion near group remains the picking model.
export function buildDistantIsland(T,nearGroup){
  if(!nearGroup)return null;
  nearGroup.updateWorldMatrix(true,true);
  const root=new T.Group();root.name='Distant '+nearGroup.name;
  root.position.copy(nearGroup.position);root.quaternion.copy(nearGroup.quaternion);root.scale.copy(nearGroup.scale);
  const inverse=nearGroup.matrixWorld.clone().invert(),relative=new T.Matrix4(),instance=new T.Matrix4();
  const transform=new T.Matrix4(),normalMatrix=new T.Matrix3(),p=new T.Vector3(),n=new T.Vector3();
  const meshes=[],largeTerrain=new Map(),buckets=new Map();
  nearGroup.traverse(o=>{
    const m=o.material,g=o.geometry;
    if(!o.isMesh||!g?.attributes?.position||!m||Array.isArray(m)||m.visible===false||m.opacity<.16)return;
    for(let q=o;q&&q!==nearGroup;q=q.parent)if(!q.visible)return;
    // Rain droplets, light shafts and helper shaders do not describe solid structures.
    if(m.isShaderMaterial||m.isRawShaderMaterial||o.isSkinnedMesh)return;
    meshes.push(o);
    const family=m.userData.surface||g.userData.surface;
    if(!o.isInstancedMesh&&!o.userData.hitId&&(family==='stone'||family==='earth')&&!m.map&&!m.transparent&&g.attributes.position.count>10000){
      const existing=largeTerrain.get(family);
      if(!existing||existing.geometry.attributes.position.count<g.attributes.position.count)largeTerrain.set(family,o);
    }
  });
  const shared=new Set(largeTerrain.values());
  for(const o of shared){
    // Rock faces and the cap are large, already batched, immutable, and important to the outline.
    const src=o.material,mat=new T.MeshLambertMaterial({color:src.color,vertexColors:src.vertexColors,side:src.side});
    const out=new T.Mesh(o.geometry,mat);relative.multiplyMatrices(inverse,o.matrixWorld);
    out.matrixAutoUpdate=false;out.matrix.copy(relative);root.add(out);
  }
  function keyFor(m){
    const energy=m.emissive?(m.emissive.r*.21+m.emissive.g*.71+m.emissive.b*.08)*(m.emissiveIntensity??1):0;
    const glow=m.isMeshBasicMaterial||energy>.28||m.blending===T.AdditiveBlending;
    const opacity=m.transparent?m.opacity:1;
    const alpha=opacity>.88?1:opacity>.56?.72:opacity>.32?.46:.24;
    return [m.map||null,m.alphaMap||null,alpha,glow];
  }
  function bucket(m){
    const [map,alphaMap,alpha,glow]=keyFor(m),key=[map?.id??'-',alphaMap?.id??'-',alpha,+glow].join('/');
    let b=buckets.get(key);if(b)return b;
    const settings={vertexColors:true,map,alphaMap,alphaTest:m.alphaTest||0,transparent:alpha<1||!!alphaMap,opacity:alpha,depthWrite:alpha>=1,side:T.DoubleSide};
    const material=glow?new T.MeshBasicMaterial(settings):new T.MeshLambertMaterial(settings);
    material.forceSinglePass=true;
    b={material,pos:[],norm:[],rgb:[],uv:map||alphaMap?[]:null,idx:[]};buckets.set(key,b);return b;
  }
  function bake(o,matrix){
    const g=o.geometry,m=o.material,ps=g.attributes.position,ns=g.attributes.normal,cs=m.vertexColors?g.attributes.color:null,uv=g.attributes.uv;
    const b=bucket(m),family=m.userData.surface||g.userData.surface;
    const foliage=family==='leaf',cell=foliage?.072:.036,grid=1/cell;
    const base=m.color||{r:1,g:1,b:1},em=m.emissive,k=m.emissiveIntensity??1;
    const red=(em?.r||0)*k,green=(em?.g||0)*k,blue=(em?.b||0)*k;
    const verts=new Int32Array(ps.count);verts.fill(-1);
    const cells=new Map(),local=[];normalMatrix.getNormalMatrix(matrix);
    // Source vertices often repeat six times around foliage, masonry seams and
    // material boundaries. Weld locally to a grid, retaining normal octants and
    // UV coordinates at texture seams. Keep the first authored vertex position.
    function index(i){
      let id=verts[i];if(id>=0)return id;
      p.fromBufferAttribute(ps,i).applyMatrix4(matrix);
      if(ns)n.fromBufferAttribute(ns,i).applyMatrix3(normalMatrix).normalize();else n.set(0,1,0);
      const x=Math.round(p.x*grid)+1024,y=Math.round(p.y*grid)+1024,z=Math.round(p.z*grid)+1024;
      const face=(Math.abs(n.x)>Math.abs(n.y)&&Math.abs(n.x)>Math.abs(n.z))?(n.x<0?0:1):Math.abs(n.y)>Math.abs(n.z)?(n.y<0?2:3):(n.z<0?4:5);
      let code=((x*4096+y)*4096+z)*8+face;
      // Textured source planes need their duplicated seam vertices intact.
      if(b.uv)code=i;
      id=cells.get(code);
      if(id===undefined){
        id=local.length;cells.set(code,id);
        let r=base.r*(cs?cs.getX(i):1)+red,gg=base.g*(cs?cs.getY(i):1)+green,bb=base.b*(cs?cs.getZ(i):1)+blue;
        const peak=Math.max(1,r,gg,bb);r/=peak;gg/=peak;bb/=peak;
        local.push([p.x,p.y,p.z,Math.round(n.x*127),Math.round(n.y*127),Math.round(n.z*127),Math.round(r*255),Math.round(gg*255),Math.round(bb*255),b.uv&&uv?uv.getX(i):0,b.uv&&uv?uv.getY(i):0,-1]);
      }
      verts[i]=id;return id;
    }
    function emit(id){
      const v=local[id];if(v[11]<0){v[11]=b.pos.length/3;b.pos.push(v[0],v[1],v[2]);b.norm.push(v[3],v[4],v[5]);b.rgb.push(v[6],v[7],v[8]);if(b.uv)b.uv.push(v[9],v[10]);}return v[11];
    }
    const ix=g.index?.array,first=Math.max(0,g.drawRange.start||0),end=Math.min(ix?.length??ps.count,first+g.drawRange.count);
    const flip=matrix.determinant()<0;
    for(let j=first;j+2<end;j+=3){
      const a=index(ix?ix[j]:j),c=index(ix?ix[j+1]:j+1),d=index(ix?ix[j+2]:j+2);
      if(a===c||c===d||d===a)continue;
      b.idx.push(emit(a),emit(flip?d:c),emit(flip?c:d));
    }
  }
  for(const o of meshes){
    if(shared.has(o))continue;
    relative.multiplyMatrices(inverse,o.matrixWorld);
    if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,instance);bake(o,transform.multiplyMatrices(relative,instance));}}
    else bake(o,relative);
  }
  for(const b of buckets.values()){
    if(!b.idx.length){b.material.dispose();continue;}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
    g.setAttribute('normal',new T.Int8BufferAttribute(b.norm,3,true));g.setAttribute('color',new T.Uint8BufferAttribute(b.rgb,3,true));
    if(b.uv)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    const IndexType=b.pos.length/3>65535?Uint32Array:Uint16Array;g.setIndex(new T.BufferAttribute(new IndexType(b.idx),1));g.computeBoundingSphere();root.add(new T.Mesh(g,b.material));
  }
  return root.children.length?root:null;
}
