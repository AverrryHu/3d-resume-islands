// The hand-modelled cliffs carry the large forms and strata. These fine-scale
// signals vary exposed mineral, dampness and grain in local island metres.
const rocks=[
  `float fleck=smoothstep(.67,.88,fine);
    float damp=smoothstep(.46,.73,deposit+.11*(coarse-.5));
    diffuseColor.rgb*=mix(vec3(.86,.90,.88),vec3(1.12,1.08,1.02),coarse);
    diffuseColor.rgb+=vec3(.030,.025,.017)*fleck;
    diffuseColor.rgb*=1.-.17*damp;
    microHeight=.007*(medium-.5)+.0013*fleck;
    surfaceRoughness=mix(.87,.53,damp);`,
  `float fracture=smoothstep(.46,.50,deposit)*(1.-smoothstep(.50,.54,deposit));
    float crystals=smoothstep(.75,.90,fine);
    diffuseColor.rgb*=vec3(.94,.97,1.04)*(.88+.23*medium-.10*fracture);
    diffuseColor.rgb+=vec3(.014,.017,.022)*crystals;
    microHeight=.004*(medium-.5)-.002*fracture;
    surfaceRoughness=.69+.19*coarse;`,
  `float phase=p.y*20.+2.1*coarse+.9*sin(p.x*.8+p.z*.34);
    float layer=sin(phase)*exp(-1.3*fwidth(phase));
    float wet=(1.-smoothstep(-2.8,-.65,p.y+.85*(deposit-.5)))*(.48+.50*coarse);
    diffuseColor.rgb*=mix(vec3(.84,.92,.92),vec3(1.09,1.05,.96),coarse)*(.99+.08*layer-.20*wet);
    microHeight=.004*layer+.002*(medium-.5);
    surfaceRoughness=mix(.83,.37,wet);`,
  `float tilt=.15*p.x-.07*p.z+.40*sin(p.x*.52+p.z*.18);
    float phase=9.6*(p.y+tilt)+2.5*(coarse-.5);
    float seam=sin(phase)*exp(-1.5*fwidth(phase));
    float iron=smoothstep(.52,.75,deposit);
    diffuseColor.rgb*=mix(vec3(1.1,1.05,.96),vec3(.97,.82,.71),iron)*(.98+.11*seam+.14*(medium-.5));
    microHeight=.006*seam+.004*(medium-.5);
    surfaceRoughness=.87+.09*fine;`
];
const soils=[
  `float wet=smoothstep(.46,.75,deposit);diffuseColor.rgb*=mix(vec3(1.04,1.04,.96),vec3(.79,.87,.80),wet);surfaceRoughness=mix(.9,.64,wet);`,
  `diffuseColor.rgb*=vec3(.94,.96,1.02)*(.88+.19*medium);surfaceRoughness=.79+.14*coarse;`,
  `float wet=smoothstep(.41,.71,coarse);diffuseColor.rgb*=mix(vec3(1.09,1.06,.98),vec3(.72,.82,.82),wet);surfaceRoughness=mix(.84,.43,wet);`,
  `diffuseColor.rgb*=mix(vec3(.95,.85,.73),vec3(1.12,1.08,.98),deposit)*(.94+.12*medium);surfaceRoughness=.9+.07*coarse;`
];

export function finishIslandGround(mat,grain,stage,soil){
  const pattern=soil?soils[stage]:rocks[stage];
  mat.metalness=0;
  mat.onBeforeCompile=shader=>{
    shader.uniforms.atlasBedNoise={value:grain};
    shader.vertexShader='varying vec3 vLocalBed;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLocalBed=position;');
    shader.fragmentShader='uniform sampler2D atlasBedNoise;varying vec3 vLocalBed;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 p=vLocalBed;
        vec2 uv=vec2(.80*p.x+.43*p.z,.79*p.y+.57*p.z);
        float coarse=texture2D(atlasBedNoise,uv*.009).r;
        float deposit=texture2D(atlasBedNoise,uv*.018+vec2(.17,.63)).r;
        float medium=texture2D(atlasBedNoise,uv*.083+vec2(.21,.37)).r;
        float fine=texture2D(atlasBedNoise,uv*.86+vec2(.71,.19)).r;
        float microHeight=.003*(medium-.5);float surfaceRoughness=.85;
        ${pattern}`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=surfaceRoughness;')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition);
        vec3 sx=cross(dpy,normal),sy=cross(normal,dpx);
        float area=dot(dpx,sx);
        if(abs(area)>1e-7)normal=normalize(abs(area)*normal-sign(area)*(dFdx(microHeight)*sx+dFdy(microHeight)*sy));`);
  };
  mat.customProgramCacheKey=()=>'natural-ground-'+stage+'-'+Number(soil);
}
