/*
 * The deep field plate is an original, procedurally exposed sky. Its lunar disc
 * was lit on a sphere using a multiscale height field for crater relief. The
 * distant plate moves as a single exposure; closer stellar shells carry
 * parallax in world coordinates.
 */
const FIELD_URL = './deep-space.webp';
const plateVertex = `
  varying vec2 screenUV;
  void main() {
    screenUV=uv;
    gl_Position=vec4(position.xy,0.99999,1.0);
  }
`;
const plateFragment = `
  uniform sampler2D plate;
  uniform vec2 fieldShift;
  uniform float viewportAspect;
  uniform float ready;
  varying vec2 screenUV;
  vec2 limitUV(vec2 p) {
    return 1.-abs(1.-mod(p,2.));
  }
  void main() {
    float imageAspect=1.777778;
    vec2 extent=vec2(min(viewportAspect/imageAspect,1.),min(imageAspect/viewportAspect,1.));
    vec2 anchor=vec2(mix(.795,.50,smoothstep(.56,1.52,viewportAspect)),.50);
    vec2 uv=(screenUV-anchor)*extent+anchor;
    vec2 deep=limitUV(uv+fieldShift);
    vec3 color=texture2D(plate,deep).rgb;
    gl_FragColor=vec4(mix(vec3(.00243,.00368,.00802),color,ready),1.);
    #include <colorspace_fragment>
  }
`;
const dustVertex = `
  attribute float starSize;
  attribute float starFlux;
  attribute vec3 tint;
  uniform vec3 home;
  uniform float parallax;
  uniform float density;
  uniform float viewportAspect;
  varying float flux;
  varying vec3 spectral;
  void main() {
    vec3 absolutePosition=home+position+(cameraPosition-home)*(1.-parallax);
    vec4 eye=viewMatrix*vec4(absolutePosition,1.);
    if(eye.z>=-.1) {
      gl_Position=vec4(2.,2.,2.,1.);
    } else if(projectionMatrix[2][3]<-.5) {
      gl_Position=projectionMatrix*eye;
      gl_Position.z=min(gl_Position.z,gl_Position.w*.99997);
    } else {
      vec2 projected=eye.xy/(-eye.z*vec2(.49*viewportAspect,.49));
      gl_Position=vec4(projected,.99996,1.);
    }
    gl_PointSize=max(1.2,starSize*density);
    spectral=tint;
    flux=starFlux;
  }
`;
const dustFragment = `
  varying vec3 spectral;
  varying float flux;
  void main(){
    vec2 p=(gl_PointCoord-.5)*2.;
    float r=dot(p,p);
    float intensity=exp(-4.4*r)*(1.-smoothstep(.66,1.,r));
    gl_FragColor=vec4(spectral,flux*intensity);
    #include <colorspace_fragment>
  }
`;

function rng(seed) {
  let value=seed;
  return () => {
    value=(Math.imul(value,1664525)+1013904223)>>>0;
    return value/4294967296;
  };
}

function starShell(T, index) {
  const random=rng(2801+index*883);
  const count=[2050,1050,550][index];
  const radius=[365,158,81][index];
  const positions=new Float32Array(count*3), tones=new Float32Array(count*3);
  const sizes=new Float32Array(count), flux=new Float32Array(count);
  const palette=[[.57,.67,.82],[.70,.73,.76],[.83,.70,.56],[.42,.57,.83]];
  for(let i=0;i<count;i++) {
    const z=2*random()-1, longitude=random()*Math.PI*2;
    const r=radius*(.74+.51*random()),ring=Math.sqrt(1-z*z)*r;
    positions.set([Math.cos(longitude)*ring,z*r,Math.sin(longitude)*ring],i*3);
    tones.set(palette[Math.floor(random()*palette.length)],i*3);
    const strength=random()**2;
    sizes[i]=1.05+index*.18+strength*(1.7+index*.24);
    flux[i]=.12+strength*(.48+index*.06);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(positions,3));
  geometry.setAttribute('tint',new T.BufferAttribute(tones,3));
  geometry.setAttribute('starFlux',new T.BufferAttribute(flux,1));
  geometry.setAttribute('starSize',new T.BufferAttribute(sizes,1));
  const uniforms={
    home:{value:new T.Vector3()},
    parallax:{value:[.43,.68,1][index]},
    density:{value:1},
    viewportAspect:{value:1.7778}
  };
  const material=new T.ShaderMaterial({
    uniforms,vertexShader:dustVertex,fragmentShader:dustFragment,transparent:true,
    blending:T.AdditiveBlending,depthWrite:false,depthTest:true,toneMapped:false
  });
  const stars=new T.Points(geometry,material);
  stars.frustumCulled=false;stars.renderOrder=-700+index;
  return stars;
}

export function buildCosmos(T,scene) {
  const uniforms={
    plate:{value:null},ready:{value:0},fieldShift:{value:new T.Vector2()},
    viewportAspect:{value:1.7778}
  };
  const surface=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,vertexShader:plateVertex,fragmentShader:plateFragment,
    depthWrite:false,depthTest:false,toneMapped:false
  }));
  surface.frustumCulled=false;surface.renderOrder=-10000;
  const stars=[0,1,2].map(index=>starShell(T,index));
  scene.add(surface,...stars);
  let tex=null,disposed=false;
  if(typeof document!=='undefined'&&typeof document.createElementNS==='function') {
    const url=globalThis.ATLAS_SKY_URL||FIELD_URL;
    tex=new T.TextureLoader().load(url,texture=>{
      if(disposed)return;
      texture.colorSpace=T.SRGBColorSpace;
      uniforms.plate.value=texture;uniforms.ready.value=1;
    });
  }
  const initial=new T.Vector3(),direction=new T.Vector3(),delta=new T.Vector3();
  let anchored=false,firstYaw=0,firstPitch=0;
  function update(camera) {
    camera.getWorldDirection(direction);
    const yaw=Math.atan2(direction.x,-direction.z);
    const pitch=Math.asin(Math.min(1,Math.max(-1,direction.y)));
    if(!anchored) {
      initial.copy(camera.position);firstYaw=yaw;firstPitch=pitch;
      stars.forEach(points=>points.material.uniforms.home.value.copy(initial));
      anchored=true;
    }
    delta.subVectors(camera.position,initial);
    const turn=Math.atan2(Math.sin(yaw-firstYaw),Math.cos(yaw-firstYaw));
    const tilt=pitch-firstPitch;
    const aspect=camera.isPerspectiveCamera?camera.aspect:(camera.right-camera.left)/(camera.top-camera.bottom);
    uniforms.viewportAspect.value=aspect;
    uniforms.fieldShift.value.set(
      Math.tanh(turn*.65+delta.x*.00085)*.057,
      Math.tanh(tilt*.88+delta.y*.0013)*.051
    );
    const dpr=Math.min(2,globalThis.devicePixelRatio||1);
    for(const shell of stars) {
      shell.material.uniforms.viewportAspect.value=aspect;
      shell.material.uniforms.density.value=dpr;
    }
  }
  function dispose() {
    disposed=true;
    scene.remove(surface,...stars);
    for(const object of [surface,...stars]){object.geometry.dispose();object.material.dispose();}
    tex?.dispose();
  }
  return {update,dispose};
}
