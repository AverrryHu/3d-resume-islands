// Depth is measured from the summit down through the exposed cut. Each number
// pair measures depth and the remaining radius on that layer of the formation.
const sections=[
  [[0,1],[.042,.995],[.10,.966],[.185,.936],[.28,.947],[.39,.87],[.51,.795],[.64,.67],[.76,.51],[.86,.40],[.94,.23],[1,.062]],
  [[0,1],[.048,.991],[.081,.98],[.12,.950],[.19,.94],[.34,.914],[.52,.893],[.65,.85],[.68,.78],[.79,.72],[.81,.61],[.90,.52],[.92,.36],[1,.21]],
  [[0,1],[.046,.996],[.10,.991],[.13,.966],[.19,.958],[.24,.922],[.30,.922],[.35,.888],[.42,.875],[.50,.871],[.54,.814],[.62,.795],[.67,.755],[.74,.748],[.78,.677],[.83,.64],[.87,.595],[.92,.47],[1,.275]],
  [[0,1],[.033,1.005],[.092,1.012],[.119,.925],[.20,.905],[.26,.914],[.29,.847],[.37,.828],[.405,.841],[.46,.681],[.55,.66],[.58,.678],[.625,.569],[.74,.54],[.78,.451],[.90,.42],[.935,.274],[1,.14]]
];
const depths=[8.55,7.48,4.48,7.73];
const roots=[[-2.62,.94],[.78,-.64],[-.31,-.47],[3.47,-1.60]];
export const profiles=sections.map((section,i)=>({section,depth:depths[i],root:roots[i],layers:section.slice(1).map(v=>v[0])}));
const sin=Math.sin,cos=Math.cos,pi=Math.PI, tau=2*pi;

export function crossSection(id,a,d){
  const {section,root,depth}=profiles[id];let j=1;
  while(j<section.length-1 && section[j][0]<d)j++;
  const [lo,s0]=section[j-1],[hi,s1]=section[j],w=Math.min(1,Math.max(0,(d-lo)/(hi-lo)));
  let size=s0+(s1-s0)*w, tilt=0,dx=0,dz=0;
  const middle=sin(d*pi);
  if(id===0){ // Joint-separated tors: deep lobes, softly rounded shoulders.
    size+=middle*(.057*cos(4*a-.58)+.036*cos(7*a+.83)+.022*cos(13*a-d));
    tilt=middle*(.31*cos(4*a)+.24*sin(7*a+.52));
  }else if(id===1){ // Long facets and one tall, prismatic keel.
    size+=middle*(.021*cos(6*a)+.015*cos(12*a));tilt=middle*.16*cos(6*a+.4);
  }else if(id===2){ // A shallow lens with quiet, continuously undulating beds.
    size+=middle*(.025*cos(a*2-.8)+.012*sin(a*5));
    tilt=sin(pi*Math.min(1,d*2.8))*.17*cos(2*a-.4)+middle*.11*cos(a*3+.9-d*2.3);
    dx=-middle*.47;dz=middle*.19;
  }else{ // Dipping bedding planes and an offset foot beneath resistant caprock.
    size+=middle*(.046*cos(3*a-.13)+.028*cos(6*a+.56));
    tilt=middle*(.68*sin(a-.38)+.14*cos(a*4+d));dx=middle*.64;dz=-middle*.40;
  }
  return [size,root[0]*d**1.42+dx,root[1]*d**1.37+dz,-d*depth+tilt];
}
const sediment=['#756c59','#817a62','#566469','#7e7766','#a29476','#596663','#8a8471','#b2a389','#657477','#838775','#595e57','#858474','#9e9377','#657575','#777266','#968c73','#607072','#74746a'];
const sandstone=['#8c674c','#b18462','#bd8c66','#985e49','#b17551','#cd9568','#905b46','#a47251','#c78f67','#884e3c','#a56446','#cd9265','#975c44','#b88459','#95553e','#af7856','#82513e'];
export function stratumColor(id,layer,a,rock){
  if(id===2)return sediment[Math.min(layer,sediment.length-1)];
  if(id===3)return sandstone[Math.min(layer,sandstone.length-1)];
  const field=id===0?1.7+sin(4*a+.43)*.76+cos(7*a+layer*.36)*.89:1.6+sin(5*a+.73)*.69+cos(2*a+layer*.23)*.82;
  return rock[Math.min(rock.length-1,Math.max(0,Math.floor(field)))];
}

export function addOutcrops({id,patch,project,stone,random:r,rock}){
  function lip(a,d,lift){const p=project(a,d,id);p[0]+=cos(a)*lift;p[2]+=sin(a)*lift;return p;}
  function ribbon(a0,span,d0,slope,width,paint,waves,curve){
    let pair;
    for(let i=0;i<=18;i++){
      const u=i/18,a=a0+span*u,d=d0+slope*(u-.5)+waves*sin(2*pi*u+curve),feather=.2+.8*sin(pi*u);
      const lo=lip(a,d,.070),hi=lip(a,d+width*feather,.075);
      if(pair)patch.quad(pair[0],lo,hi,pair[1],paint,.92);
      pair=[lo,hi];
    }
  }
  if(id===0){
    // Weathered granite breaks into stacked corestones with dark, open joints.
    for(let q=0;q<12;q++){
      const centre=q*tau/12+.08*r(),depth=.24+r()*.41;
      for(let j=0;j<4;j++){
        const a=centre+(r()-.5)*.18,d=Math.min(.86,Math.max(.14,depth+(r()-.5)*.28));
        const v=lip(a,d,.09),scale=.54+.65*r();
        stone(patch,v,scale*(1.10+.4*r()),scale*(1.13+.76*r()),scale*(1+.36*r()),r,rock);
      }
      ribbon(centre-.16,.23+r()*.23,.19+r()*.52,-.09-r()*.13,.009,'#cac3b4',.01,r()*tau);
    }
  }else if(id===1){
    // Contiguous six-sided column faces, bevelled broken caps and uneven basal
    // ends. Angular cross-sections stay visible as the camera orbits the block.
    const count=100,series=['#434556','#515161','#3f444f','#5a5968','#626170','#484e5c'];
    for(let j=0;j<count;j++){
      const a=(j+.19*sin(j*1.84))*tau/count, d0=.105+.055*(.5+.5*sin(4*a+.53))+.087*r();
      const d1=.51+.25*(.5+.5*cos(3*a-.74))+.078*r();
      const top=lip(a,d0,.15),bottom=lip(a,d1,.19),rad=.26+.18*r(),ring=[];
      const phase=.15+.18*r();
      for(const [f,scale] of [[0,.78],[.025,1],[.91,.97],[1,.77]]){
        const cx=top[0]+(bottom[0]-top[0])*f,cy=top[1]+(bottom[1]-top[1])*f,cz=top[2]+(bottom[2]-top[2])*f;
        ring.push(Array.from({length:6},(_,n)=>{const t=phase+n*tau/6;return [cx+cos(t)*rad*scale,cy+.13*rad*cos(t+.44),cz+sin(t)*rad*scale];}));
      }
      const color=series[j%series.length];
      for(let h=0;h<3;h++)for(let n=0;n<6;n++){const k=(n+1)%6;patch.quad(ring[h][n],ring[h][k],ring[h+1][k],ring[h+1][n],color,.82+.12*cos(n-j*.31)+(h===0?.1:0));}
      for(let n=1;n<5;n++){patch.triangle(ring[0][0],ring[0][n+1],ring[0][n],'#7e7882',.94);patch.triangle(ring[3][0],ring[3][n],ring[3][n+1],color,.72);}
    }
  }else if(id===2){
    // Discontinuous sand lenses pinch out between laminae of wetter blue clay.
    for(let j=0;j<47;j++){
      const a=r()*tau,d=.14+r()*.72,span=.19+.69*r();
      ribbon(a,span,d,(r()-.5)*.047,.009+r()*.012,j%3?'#b1ab94':'#596e72',.010,r()*tau);
    }
    for(let j=0;j<29;j++){
      const a=r()*tau,d=.13+r()*.59,size=.12+.21*r();
      stone(patch,lip(a,d,.08),size*2.0,size*.64,size*1.25,r,['#aaa78e','#b9a788','#646d68']);
    }
  }else{
    // Rust-red beds carry shallow cross-stratification dipping into the ledges.
    for(let j=0;j<45;j++){
      const d=[.17,.33,.51,.68,.84][j%5]+.013*r();
      ribbon(r()*tau,.23+.64*r(),d,.045+.042*r(),.009+r()*.008,j%4?'#cb9671':'#854c37',.006,r()*tau);
    }
    for(let j=0;j<30;j++){
      const a=r()*tau,d=[.122,.294,.462,.63,.785][j%5],s=.30+.45*r();
      stone(patch,lip(a,d,.12),s*1.5,s*.55,s*1.12,r,['#ab6e4d','#b8825b','#966149']);
    }
  }
}
