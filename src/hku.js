import {buildHKUHills, hkuCampus} from './hku-hills.js';

export function buildHKU(k) {
  const { THREE: T, group: island, box, cylinder, ball, mesh } = k;
  const pi = Math.PI;
  function surface(color, type, roughness, metalness = 0, emission, strength = 0) {
    const m = new T.MeshStandardMaterial({color, roughness, metalness,
      emissive: emission || 0, emissiveIntensity: strength, side: T.DoubleSide});
    m.userData.surface = type;
    return m;
  }
  const brick = surface('#9a604f', 'brick', .92);
  const brickShadow = surface('#744b3e', 'brick', .91);
  const brickLight = surface('#a97057', 'brick', .89);
  const stone = surface('#ccbf9f', 'stone', .82);
  const chalk = surface('#e2d7bb', 'stone', .80);
  const floor = surface('#b5a88d', 'stone', .94);
  const dark = surface('#333c38', 'metal', .54, .26);
  const lead = surface('#456961', 'metal', .48, .41);
  const roof = surface('#894636', 'roof', .86);
  const roofHigh = surface('#b57157', 'roof', .68);
  const roofDark = surface('#694033', 'roof', .90);
  const panes = [
    surface('#263d41','glass',.22,.23,'#244b53',.10),
    surface('#805f3e','glass',.30,.12,'#ffb766',.47),
    surface('#a47c4b','glass',.27,.13,'#ffc27b',.73),
    surface('#354a4d','glass',.23,.22,'#2c555e',.18)
  ];
  const lampGlass = surface('#dcb67c','glass',.26,.05,'#ffb65c',1.40);
  const iron = surface('#37403d','metal',.55,.43);
  const timber = surface('#6d4d38','wood',.80);
  const mortarBrick = ['#975640','#aa6651','#b57356','#9d5846','#ab6c53','#8b4d3c','#985d4a']
    .map(c => surface(c,'brick',.89));
  const firedClay = ['#a35942','#995542','#a86349','#a15d4b','#aa644c','#904e3d']
    .map(c => surface(c,'roof',.80));
  const hourHands = [], minuteHands = [], occupiedRooms=[];
  const campus=hkuCampus;
  const hillWater=buildHKUHills(k);
  function campusGroup() {
    const node=group(island,campus.x,campus.y,campus.z);
    node.scale.set(campus.sx,campus.sy,campus.sz);
    return node;
  }
  const clockAnchor=[campus.x,campus.y+4.55*campus.sy,campus.z+1.20*campus.sz];
  const clockGlass = surface('#dbc79c','glass',.30,.14,'#ffcb81',.30);

  const hash = (a,b) => {
    const r = Math.sin(a*127.1+b*311.7)*43758.5453;
    return r-Math.floor(r);
  };
  function triangleSoup(parent, batches, materials) {
    batches.forEach((v,i) => {
      if (!v.length) return;
      const geom = new T.BufferGeometry();
      geom.setAttribute('position', new T.Float32BufferAttribute(v,3));geom.computeVertexNormals();
      mesh(parent,geom,materials[i]);
    });
  }
  function fixedPlaneBricks(parent, width, low, high, atZ, phase = 0) {
    const batches=mortarBrick.map(()=>[]);
    const dy=.107, dx=.285;
    const minX=-width/2,maxX=width/2;
    for(let r=0;low+r*dy<high;r++){
      for(let c=-1;c*dx<width+dx;c++){
        const x=minX+dx*(c+.5*(r%2)),y=low+r*dy;
        const l=Math.max(minX,x+.008),h=Math.min(high,y+dy-.012),ri=Math.min(maxX,x+dx-.008);
        if(ri<=l||h<=y+.01) continue;
        const shade=Math.floor(hash(c+phase,r)*batches.length);
        const row=batches[shade],z=atZ+.002*hash(r,c);
        row.push(l,y+.006,z,ri,y+.006,z,ri,h,z,l,y+.006,z,ri,h,z,l,h,z);
      }
    }
    triangleSoup(parent,batches,mortarBrick);
  }

  function group(parent, x = 0, y = 0, z = 0, turn = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.y = turn;
    parent.add(g);
    return g;
  }

  function bar(parent, a, b, radius, color, sides = 7) {
    const vector = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const shaft = cylinder(parent, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2, radius, radius, vector.length(), color, sides);
    shaft.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vector.normalize());
    return shaft;
  }

  function poly(parent, points, depth, color, x, y, z) {
    const shape = new T.Shape();
    points.forEach(([px, py], i) => i ? shape.lineTo(px, py) : shape.moveTo(px, py));
    shape.closePath();
    return mesh(parent, new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 8 }), color, x, y, z);
  }

  function roofHip(parent, x, y, z, w, d, height, turn = 0) {
    const g = group(parent, x, y, z, turn);
    const a = w / 2, b = d / 2, ridge = Math.max(0.08, a - b * .78);
    const a0 = [-a, 0, b], a1 = [a, 0, b], a2 = [a, 0, -b], a3 = [-a, 0, -b];
    const r0 = [-ridge, height, 0], r1 = [ridge, height, 0];
    const verts = [];
    function face(p, q, r) {
      const normal = new T.Vector3().crossVectors(new T.Vector3().fromArray(q).sub(new T.Vector3().fromArray(p)), new T.Vector3().fromArray(r).sub(new T.Vector3().fromArray(p)));
      if (normal.y < 0) verts.push(...p, ...r, ...q);
      else verts.push(...p, ...q, ...r);
    }
    face(a0, a1, r1); face(a0, r1, r0); face(a1, a2, r1);
    face(a2, a3, r0); face(a2, r0, r1); face(a3, a0, r0);
    const geom = new T.BufferGeometry();
    geom.setAttribute('position', new T.Float32BufferAttribute(verts, 3)); geom.computeVertexNormals();
    mesh(g, geom, roof);
    // Curved overlapping clay pans follow each pitched face, including the hipped ends.
    // Each tonal batch is one mesh; shallow curvature catches the grazing evening light.
    const tiles = firedClay.map(()=>[]);
    function tileFace(v0,v1,v2,v3,cols,rows,seed) {
      function sample(s,t,rise){
        return [
          (v0[0]*(1-s)+v1[0]*s)*(1-t)+(v3[0]*(1-s)+v2[0]*s)*t,
          (v0[1]*(1-s)+v1[1]*s)*(1-t)+(v3[1]*(1-s)+v2[1]*s)*t+rise,
          (v0[2]*(1-s)+v1[2]*s)*(1-t)+(v3[2]*(1-s)+v2[2]*s)*t
        ];
      }
      for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
        const batch=tiles[Math.floor(hash(col+seed,row)*tiles.length)];
        const lo=row/rows, hi=(row+.965)/rows;
        let p0,p1;
        for(let s=0;s<5;s++){
          const u=(col+.5*s/2)/cols,arch=Math.cos((s/4-.5)*pi)*.020;
          const q0=sample(u,lo,.012+arch),q1=sample(u,hi,.005+arch);
          if(p0){batch.push(...p0,...q0,...q1,...p0,...q1,...p1);}
          p0=q0;p1=q1;
        }
      }
    }
    const cols=Math.max(16,Math.ceil(w/.19));
    const rows=Math.max(5,Math.ceil(Math.hypot(height,b)/.205));
    tileFace(a0,a1,r1,r0,cols,rows,17);
    tileFace(a2,a3,r0,r1,cols,rows,33);
    tileFace(a1,a2,r1,r1,Math.ceil(d/.20),rows,48);
    tileFace(a3,a0,r0,r0,Math.ceil(d/.20),rows,54);
    triangleSoup(g,tiles,firedClay);
    box(g, 0, -.035, 0, w, .075, d, roofDark);
    bar(g, r0, r1, .043, roofHigh);
    for (const [corner, end] of [[a0, r0], [a1, r1], [a2, r1], [a3, r0]]) {
      bar(g, corner, end, .036, roofHigh);
    }
    for(const s of [-1,1])bar(g,[-a,-.060,s*b],[a,-.060,s*b],.035,lead);
  }

  // A dark arched reveal sits behind a lighter, proud masonry archivolt.
  const archCache = new Map();
  function archGeometry(radius, straight, rim, solid) {
    const key = [radius, straight, rim, solid].join(',');
    if (archCache.has(key)) return archCache.get(key);
    const s = new T.Shape();
    s.moveTo(-radius, 0); s.lineTo(-radius, straight);
    s.absarc(0, straight, radius, pi, 0, true); s.lineTo(radius, 0);
    if (!solid) {
      s.lineTo(radius - rim, 0); s.lineTo(radius - rim, straight);
      s.absarc(0, straight, radius - rim, 0, pi, false); s.lineTo(-radius + rim, 0);
    }
    s.closePath();
    const geo = new T.ExtrudeGeometry(s, { depth: solid ? .018 : .065, bevelEnabled: false, curveSegments: 9 });
    archCache.set(key, geo);
    return geo;
  }

  function arch(parent, x, y, z, radius, straight, rim, style = 'window') {
    const open = style === 'opening';
    if(!open) {
      const idx=Math.floor(hash(Math.round(x*31)+2.2,Math.round(y*21))*panes.length);
      const pane=style==='door'?timber:style==='arcade'?panes[1]:panes[idx];
      const glowingRoom=style==='window' && y>1.4 && radius>.26 && (idx===1 || idx===2);
      const finish=glowingRoom?pane.clone():pane;
      const glazing=mesh(parent, archGeometry(radius, straight, rim, true), finish, x, y, z);
      if(glowingRoom){
        glazing.userData.dynamic=true;k.dynamic?.(glazing);
        occupiedRooms.push({material:finish,phase:hash(x*32,y*17)*19});
      }
      if(style==='window' && idx>0 && radius>.21) {
        // A lowered roller blind in a few occupied rooms and a narrow sash shadow.
        const blindH=straight*(.14+.21*hash(x*89,y*43));
        box(parent,x,y+straight-blindH/2,z+.024,2*(radius-rim)*.97,blindH,.012,
          idx===2?'#9c784e':'#655f4d');
      }
    }
    mesh(parent, archGeometry(radius, straight, rim, false), open ? chalk : stone, x, y, z + .018);
    const inner = radius - rim;
    const depth = z + .054;
    if (!open) {
      box(parent, x, y + (straight + inner) / 2, depth, rim * .36, straight + inner, .023, lead);
      box(parent, x, y + straight - .025, depth, 2 * inner, .026, .028, lead);
      if (style === 'window') {
        box(parent, x, y + straight * .43, depth, 2 * inner, .020, .025, lead);
        if(radius>.20) for(const sign of [-1,1]) {
          bar(parent,[x,y+straight,depth],[x+sign*inner*.68,y+straight+inner*.70,depth],.0095,lead,5);
        }
      } else if(style==='door'){
        for(const sign of [-1,1]){
          box(parent,x+sign*inner*.47,y+.25,depth,inner*.70,.30,.021,'#513f30');
          box(parent,x+sign*.06,y+.45,depth+.025,.014,.093,.025,'#b09154');
        }
      }
    }
    if(!open)box(parent, x, y - .013, z + .06, 2 * radius + .11, .065, .13, stone);
    if(radius>.22){
      poly(parent,[[-.035,0],[.035,0],[.060,.115],[-.060,.115]],.037,chalk,
        x,y+straight+radius-.051,z+.085);
    }
  }

  function pilaster(parent, x, z, base, height, w = .19) {
    box(parent, x, base + height / 2, z, w, height, .17, stone);
    box(parent, x, base + .07, z + .015, w + .105, .14, .22, floor);
    box(parent, x, base + height - .06, z + .016, w + .11, .12, .23, chalk);
  }

  function gable(parent, x, base, z, width, height) {
    const a = width / 2;
    poly(parent, [[-a, 0], [a, 0], [0, height]], .12, stone, x, base, z);
    poly(parent, [[-.75 * a, .075], [.75 * a, .075], [0, .76 * height]], .024, brickLight, x, base, z + .121);
    bar(parent, [x - a, base, z + .095], [x, base + height, z + .095], .048, chalk);
    bar(parent, [x, base + height, z + .095], [x + a, base, z + .095], .048, chalk);
    box(parent, x, base, z + .07, width + .1, .09, .2, chalk);
  }

  const building = campusGroup();
  // Long gallery wings; the little sidelit recesses keep the arcade visibly deep.
  box(building, 0, .075, -.24, 12.16, .15, 4.43, floor);
  box(building, 0, 1.38, -.49, 11.93, 2.53, 3.72, brick);
  box(building, 0, .28, -.45, 12.03, .26, 3.86, '#b8a98f');
  box(building, 0, 1.29, -.46, 12.05, .13, 3.92, stone);
  box(building, 0, 2.57, -.4, 12.12, .125, 4.03, chalk);
  for (const side of [-1, 1]) {
    const cx = side * 3.04;
    box(building, cx, 1.94, 1.385, 3.67, 1.12, .07, brickShadow);
    box(building, cx, .74, 1.405, 3.67, .97, .08, '#786957');
    box(building, cx, 1.34, 1.62, 3.73, .16, .62, stone);
    box(building, cx, .15, 1.65, 3.76, .16, .62, stone);
    box(building, cx, 2.54, 1.63, 3.78, .14, .62, stone);
    fixedPlaneBricks(group(building,cx,0,1.421),3.67,1.37,2.48,0,side*19);
    for (let n = 0; n < 4; n++) {
      const x = side * (1.7 + .85 * n);
      arch(building, x, .225, 1.455, .36, .61, .084, 'arcade');
      arch(building, x, 1.44, 1.445, .342, .595, .071);
      arch(building, x, .22, 1.831, .405, .60, .073, 'opening');
    }
    for (let n = 0; n < 5; n++) {
      const x = side * (1.275 + n * .85);
      pilaster(building, x, 1.89, .23, .70, .16);
      box(building, x, 1.92, 1.54, .115, 1.08, .19, stone);
    }
  }
  roofHip(building, 0, 2.70, -.40, 12.11, 4.14, .86);

  // End pavilions project forward and show full ornament on their exposed side walls.
  for (const side of [-1, 1]) {
    const cx = side * 5.09;
    box(building, cx, 1.40, -.14, 2.10, 2.75, 4.61, brick);
    box(building, cx, .22, -.14, 2.18, .29, 4.72, '#bfac92');
    box(building, cx, 1.34, -.14, 2.19, .125, 4.72, stone);
    box(building, cx, 2.68, -.14, 2.22, .15, 4.76, chalk);
    const front = 2.163;
    fixedPlaneBricks(group(building,cx,0,front+.004),2.06,.36,2.63,0,side*14);
    for (const off of [-.463, .463]) {
      arch(building, cx + off, .36, front + .012, .308, .49, .060);
      arch(building, cx + off, 1.56, front + .012, .308, .56, .060);
    }
    for (const off of [-.99, .99]) {
      for (let band = 0; band < 8; band++) {
        box(building, cx + off, .43 + band * .27, front - .065, band % 2 ? .20 : .28, .115, .27, stone);
      }
    }
    const sideWall = group(building, cx + side * 1.053, 0, -.13, side * pi / 2);
    fixedPlaneBricks(sideWall,4.57,.36,2.63,.002,side*27);
    for (let i = -1; i <= 1; i++) {
      arch(sideWall, i * 1.15, .36, .014, .303, .50, .058);
      arch(sideWall, i * 1.15, 1.55, .014, .303, .56, .058);
    }
    roofHip(building, cx, 2.79, -.14, 4.89, 2.40, .89, pi / 2);
    gable(building, cx, 2.77, 2.17, 2.17, .53);
    const oculus = cylinder(building, cx, 2.97, 2.303, .101, .101, .012, lead, 16);
    oculus.rotation.x = pi / 2;
    // Two low brick chimneys give the roofline a readable silhouette.
    const chimX = cx - side * .60;
    box(building, chimX, 3.40, -1.46, .25, .65, .32, brickShadow);
    box(building, chimX, 3.74, -1.46, .35, .09, .40, stone);
  }

  // Main entrance, broad staircase and projecting classical portico.
  box(building, 0, 1.45, .36, 2.72, 2.86, 3.83, brick);
  fixedPlaneBricks(group(building,0,0,2.279),2.70,.39,2.85,0,42);
  for (let i = 0; i < 5; i++) {
    const depth = 1.17 - i * .185;
    box(building, 0, .043 + i * .084, 2.36 + depth / 2, 2.84 - i * .065, .085, depth, floor);
  }
  for (const s of [-1, 1]) {
    box(building, s * 1.45, .22, 2.83, .16, .42, 1.22, floor);
    box(building, s * 1.45, .45, 2.84, .21, .055, 1.24, chalk);
  }
  arch(building, 0, .43, 2.291, .51, .65, .09, 'door');
  for (const x of [-.93, .93]) arch(building, x, .55, 2.291, .26, .49, .055);
  box(building, 0, 1.81, 2.18, 2.88, .17, 1.12, stone);
  box(building, 0, 1.90, 2.24, 2.97, .06, 1.09, chalk);
  for (const x of [-1.22, -.653, .653, 1.22]) {
    cylinder(building, x, .50, 2.65, .152, .168, .15, floor, 12);
    cylinder(building, x, 1.086, 2.65, .094, .119, 1.10, stone, 12);
    cylinder(building, x, 1.67, 2.65, .159, .130, .13, chalk, 12);
  }
  // Balustraded balcony and three tall central doors.
  for (const x of [-.83, 0, .83]) arch(building, x, 1.96, 2.284, .282, .48, .057);
  for (let i = -7; i <= 7; i++) {
    cylinder(building, i * .169, 2.09, 2.69, .032, .052, .24, stone, 8);
  }
  box(building, 0, 2.245, 2.69, 2.65, .078, .105, chalk);
  for (const s of [-1, 1]) {
    for (const z of [2.69, 2.38]) box(building, s * 1.31, 2.09, z, .13, .31, .15, chalk);
  }
  box(building, 0, 2.90, .55, 2.90, .17, 3.71, stone);
  gable(building, 0, 2.99, 2.33, 3.0, .64);
  box(building, 0, 3.15, .31, 2.45, .5, 2.72, brickShadow);
  box(building, 0, 3.40, .31, 2.57, .105, 2.82, stone);

  // Square bell tower, four clock faces and a rounded oxidized copper cupola.
  const tower = group(building, 0, 0, .29);
  const brass = surface('#92744a','metal',.37,.65);
  const copper = surface('#55796d','metal',.49,.48);
  const copperEdge = surface('#719384','metal',.38,.44);
  for(const x of [-.68,.68])for(const z of [-.65,.65]){
    box(tower,x,3.80,z,.21,.48,.20,stone);
  }
  box(tower,0,3.98,0,1.49,.12,1.44,chalk);
  const bell = group(tower,0,3.987,0);
  const bellProfile = [[.024,0],[.05,-.055],[.095,-.08],[.110,-.135],
    [.145,-.24],[.22,-.298],[.205,-.322],[.148,-.289],[.08,-.175]];
  const bellMesh=mesh(bell,new T.LatheGeometry(bellProfile.map(([x,y])=>new T.Vector2(x,y)),18),brass);
  const clapper=bar(bell,[0,-.10,0],[0,-.319,0],.016,dark);
  const tongue=ball(bell,0,-.329,0,.040,.040,.040,brass);
  for(const part of [bell,bellMesh,clapper,tongue])part.userData.dynamic=true;
  box(tower, 0, 3.56, 0, 1.72, .13, 1.66, chalk);
  box(tower, 0, 4.04, 0, 1.72, .10, 1.66, stone);
  for (const [turn, radius] of [[0, .746], [pi, .746], [pi / 2, .776], [-pi / 2, .776]]) {
    const side = group(tower, Math.sin(turn) * radius, 0, Math.cos(turn) * radius, turn);
    for (const x of [-.36, .36]) {
      arch(side, x, 3.605, .003, .264, .176, .052, 'opening');
    }
    box(side,0,3.80,.02,.139,.38,.11,stone);
  }
  box(tower, 0, 4.55, 0, 1.47, .94, 1.43, '#d5bd99');
  for (const [turn, radius] of [[0, .715], [pi, .715], [pi / 2, .735], [-pi / 2, .735]]) {
    const side = group(tower, Math.sin(turn) * radius, 4.55, Math.cos(turn) * radius, turn);
    for (const x of [-.635, .635]) pilaster(side, x, .018, -.46, .87, .107);
    const rim = cylinder(side, 0, .006, .065, .406, .406, .085, lead, 32);
    rim.rotation.x = pi / 2;
    const dial = cylinder(side, 0, .006, .121, .352, .352, .030, clockGlass, 48);
    dial.rotation.x = pi / 2;
    dial.userData.dynamic = true;
    for (let i = 0; i < 60; i++) {
      const a = i * pi / 30;
      const pos = i%5===0?.281:.315;
      const tick = box(side, Math.sin(a) * pos, .006 + Math.cos(a) * pos, .142,
        i%15===0?.025:i%5===0?.019:.007, i%15===0?.085:i%5===0?.060:.020, .014, dark);
      tick.rotation.z = -a;
    }
    const hand=(length,width,depth) => {
      const needle=poly(side,[[-width,-.038],[width,-.038],[width*.56,length*.31],
        [width*.90,length*.72],[0,length],[-width*.90,length*.72],[-width*.56,length*.31]],
        .013,dark,0,.006,depth);
      needle.userData.dynamic=true;
      return needle;
    };
    const hour=hand(.206,.030,.155),minute=hand(.269,.022,.174);
    hour.rotation.z=.87;minute.rotation.z=-.81;
    hourHands.push(hour);minuteHands.push(minute);
    ball(side, 0, .006, .196, .032, .032, .017, brass);
  }
  box(tower, 0, 5.046, 0, 1.63, .10, 1.60, chalk);
  box(tower, 0, 5.118, 0, 1.71, .063, 1.67, lead);
  const domeProfile = [[.02, 0], [.76, 0], [.81, .055], [.74, .115],
    [.66, .21], [.59, .39], [.48, .53], [.33, .65], [.15, .74], [.08, .81], [.03, .85], [0, .85]];
  mesh(tower, new T.LatheGeometry(domeProfile.map(([r, h]) => new T.Vector2(r, h)), 48), copper, 0, 5.145, 0);
  for (let i = 0; i < 8; i++) {
    const angle = i * pi / 4;
    for (let j = 3; j < domeProfile.length - 3; j++) {
      const [r0, h0] = domeProfile[j], [r1, h1] = domeProfile[j + 1];
      bar(tower, [Math.cos(angle) * r0, 5.145 + h0, Math.sin(angle) * r0],
        [Math.cos(angle) * r1, 5.145 + h1, Math.sin(angle) * r1], .013, copperEdge, 6);
    }
  }
  cylinder(tower, 0, 6.095, 0, .052, .092, .28, lead, 10);
  ball(tower, 0, 6.243, 0, .077, .081, .077, '#b39451');
  cylinder(tower, 0, 6.42, 0, .005, .025, .32, '#806c4d', 8);
  let gearTime=0,previousTime;
  k.hit?.('clock',tower);
  k.landmark?.('clock',clockAnchor,(engagement,time)=>{
    const dt=previousTime===undefined?0:Math.max(0,Math.min(.12,time-previousTime));
    gearTime+=dt*engagement;previousTime=time;
    for(const part of hourHands)part.rotation.z=.87-gearTime*.076;
    for(const part of minuteHands)part.rotation.z=-.81-gearTime*.912;
    bell.rotation.z=Math.sin(gearTime*3.1)*.31*engagement;
    clockGlass.emissiveIntensity=.30+engagement*.98;
  });

  // A modest collegiate forecourt and scale figures animate the model's foreground.
  const court = campusGroup();
  box(court, 0, .024, 3.65, 2.61, .045, .92, '#ddceb4');
  const wetStone = ['#9c9b88','#b3aa94','#aaa38b','#aba795'].map(c=>surface(c,'stone',.51));
  for(let row=0;row<3;row++)for(let j=-2;j<=2;j++){
    const x=j*.57+(row%2?.24:0);
    const l=Math.max(-1.30,x-.279),r=Math.min(1.30,x+.279);
    if(r>l)box(court,(l+r)/2,.046,3.37+row*.294,r-l,.012,.286,wetStone[(row+j+3)%4]);
  }
  for (const side of [-1, 1]) {
    box(court, side * 3.96, .025, 2.72, 3.89, .05, .68, '#d8cbb4');
    for (let n = 0; n < 4; n++) {
      const x = side * (2.04 + n * .93);
      box(court, x, .053, 2.71, .016, .006, .66, '#bfad91');
    }
    if(side>0)continue;
    const bench = group(court, side * 2.84, 0, 2.78,-.06);
    for(let slat=0;slat<4;slat++)box(bench,0,.24,-.10+slat*.075,.91,.054,.062,timber);
    for(let slat=0;slat<2;slat++)box(bench,0,.35+.062*slat,-.14,.91,.051,.04,timber);
    for (const x of [-.32, .32]) {
      box(bench, x, .115, .018, .07, .23, .15, '#626c5f');
      box(bench, x, .26, -.116, .044, .41, .05, '#626c5f');
    }
  }
  function graduate(x, z, turn, sash) {
    const g = group(court, x, .045, z, turn);
    for (const dx of [-.053, .053]) cylinder(g, dx, .104, 0, .036, .042, .19, dark, 8);
    cylinder(g, 0, .286, 0, .082, .128, .28, '#354947', 10);
    box(g, .043, .347, .081, .036, .185, .016, sash).rotation.z = -.32;
    ball(g, 0, .497, 0, .073, .087, .073, '#c38c69');
    box(g, 0, .576, 0, .185, .022, .185, dark).rotation.y = pi / 4;
  }
  graduate(-.71, 3.62, .52, '#c28e50');
  graduate(-1.03, 3.68, -.72, '#b6604c');

  // Gas-style wall lanterns share the same warm milk-glass material. The physical
  // little wash lights remain legible as brass fixtures even in the daylight view.
  for(const [x,y,z] of [[-1.02,1.29,2.77],[1.02,1.29,2.77],
    [-5.1,1.48,2.20],[5.1,1.48,2.20],[-2.96,1.31,1.99],[2.96,1.31,1.99]]){
    bar(court,[x,y,z],[x,y+.05,z+.11],.020,iron);
    cylinder(court,x,y-.004,z+.12,.057,.045,.13,lampGlass,6);
    cylinder(court,x,y+.080,z+.12,.025,.080,.047,iron,6);
    cylinder(court,x,y-.082,z+.12,.051,.023,.041,iron,6);
  }

  // The crown follows the actual forks of the banyan. Individual folded leaves
  // leave gaps at the fringe and between the low spreading secondary branches.
  const garden=group(court,-5.24,0,3.12);
  garden.scale.z=.83;
  const bark=surface('#655a48','wood',.96);
  const leaves=['#485d48','#536849','#60734f','#70815a','#586c4c','#788662']
    .map(color=>surface(color,'leaf',.91));
  const leafy=leaves.map(()=>[]);
  function blade(batches,tone,base,azimuth,length,width,rise){
    const [x,y,z]=base,dx=Math.cos(azimuth),dz=Math.sin(azimuth);
    const tip=[x+dx*length,y+rise,z+dz*length];
    const cx=x+dx*length*.48,cz=z+dz*length*.48,cy=y+rise*.59+width*.39;
    const left=[cx-dz*width,cy,cz+dx*width],right=[cx+dz*width,cy,cz-dx*width];
    const spine=[cx,cy+width*.51,cz];
    const row=batches[tone];
    row.push(...base,...left,...spine,...base,...spine,...right,...spine,...left,...tip,...spine,...tip,...right);
  }
  for(let i=0;i<8;i++){
    const a=i*2.39;
    const mid=[Math.cos(a)*.10,.20,Math.sin(a)*.09];
    bar(garden,[-.02,.51,-.03],mid,.065,bark,8);
    bar(garden,mid,[Math.cos(a)*(.25+.10*hash(i,3)),.020,Math.sin(a)*.30],.039,bark,7);
  }
  const trunk=[.065,.85,-.04];
  bar(garden,[0,.08,0],[-.035,.53,-.04],.113,bark,11);
  bar(garden,[-.035,.53,-.04],trunk,.092,bark,9);
  for(let stem=0;stem<11;stem++){
    const az=stem*2.39+.33*hash(stem,2),qx=Math.cos(az),qz=Math.sin(az);
    const reach=.52+.54*hash(stem,16);
    const start=[trunk[0],trunk[1]-.31*hash(stem,4),trunk[2]];
    const elbow=[-.04+qx*reach*.51,start[1]+.31+.17*hash(stem,14),qz*reach*.37];
    const fork=[-.09+qx*reach*.79,1.27+.48*hash(stem,21),qz*reach*.54];
    bar(garden,start,elbow,.048+.025*hash(stem,13),bark,8);
    bar(garden,elbow,fork,.035,bark,7);
    for(let twig=0;twig<5;twig++){
      const q=stem*17+twig*59, angle=az+(hash(q,17)-.5)*2.32;
      const radius=.13+.29*hash(q,73);
      const tip=[fork[0]+Math.cos(angle)*radius,fork[1]+.10+.17*hash(q,21),
        fork[2]+Math.sin(angle)*radius*.82];
      bar(garden,fork,tip,.014+.008*hash(q,10),bark,6);
      for(let n=0;n<49;n++){
        const j=twig*107+n+stem*431,p=hash(j,91)*pi*2;
        const u=Math.sqrt(hash(j,38))*(.19+.16*hash(q,36));
        const x=tip[0]+Math.cos(p)*u,z=tip[2]+Math.sin(p)*u*.84;
        const y=tip[1]+(hash(j,46)-.46)*.27-.08*(u/.35);
        const l=.075+.106*hash(j,34),width=l*(.19+.04*hash(j,67));
        const shade=Math.min(5,Math.floor((.62*hash(j,8)+.38*hash(q,28))*6));
        blade(leafy,shade,[x,y,z],p+.57*(hash(j,57)-.5),l,width,(hash(j,49)-.48)*.095);
      }
    }
  }
  const windCrown=group(garden);
  triangleSoup(windCrown,leafy,leaves);
  windCrown.userData.dynamic=true;k.dynamic?.(windCrown);
  // Ferns spill from the edge of the bed; their low arching fronds keep the
  // bench, stone stairs and working exhibit visible from the promenade.
  const groundLeaves=leaves.map(()=>[]);
  const soil=surface('#797057','earth',.98);
  const patches=[[-6.15,3.23,.36],[-5.76,3.47,.34],[-5.23,3.56,.38],[-4.67,3.54,.36],
    [-4.20,3.46,.27],[-3.88,3.56,.24],[5.59,3.43,.24],[6.03,3.20,.36],[6.37,2.92,.24]];
  for(let patch=0;patch<patches.length;patch++){
    const [px,pz,spread]=patches[patch];
    ball(court,px,.016,pz,spread*1.34,.036,spread*.66,soil);
    for(let tuft=0;tuft<4;tuft++){
      const cx=px+(hash(patch,tuft+40)-.5)*spread,cz=pz+(hash(patch,tuft+83)-.5)*spread*.65;
      for(let frond=0;frond<5;frond++){
        const seed=patch*193+tuft*19+frond;
        const a=frond*2.39+hash(seed,23),len=spread*(.63+.48*hash(seed,27));
        const dx=Math.cos(a),dz=Math.sin(a);
        const axis=t=>[cx+len*dx*t,.031+len*(1.33*t-.92*t*t),cz+len*dz*t];
        bar(court,axis(0),axis(.52),.006,leaves[1],4);
        bar(court,axis(.52),axis(1),.0045,leaves[2],4);
        for(let l=1;l<=7;l++){
          const t=l/8,base=axis(t);
          const size=len*(.24+.27*Math.sin(pi*t))*(1-.43*t);
          for(const side of [-1,1]){
            const tint=Math.floor(hash(seed+side,l+5)*leaves.length);
            blade(groundLeaves,tint,base,a+side*(.91-.27*t),size,size*.17,.018-.026*t);
          }
        }
      }
    }
  }
  triangleSoup(court,groundLeaves,leaves);

  // The second focal point is an outdoor electronics demonstration bench.
  // A hooded CRT, input sockets, probes and a solderless breadboard explain the
  // subject without a floating icon. The beam is genuine dynamic phosphor geometry.
  const demo=group(island,4.01,1.126,2.74,.085);
  const steel=surface('#747d76','metal',.49,.38);
  const enamel=surface('#bec1ae','metal',.57,.21);
  const consoleFace=surface('#b9b5a0','metal',.46,.31);
  const bluePlastic=surface('#34505e','metal',.56,.12);
  const blackRubber=surface('#262d2d','wood',.91);
  box(demo,0,.039,0,2.63,.078,1.135,wetStone[1]);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    box(demo,sx*1.04,.346,sz*.325,.066,.54,.066,steel);
    box(demo,sx*1.04,.105,sz*.325,.112,.043,.116,blackRubber);
  }
  for(const sx of [-1,1])box(demo,sx*1.04,.228,0,.064,.071,.69,steel);
  box(demo,0,.569,0,2.26,.091,.80,timber);
  box(demo,0,.622,0,2.29,.025,.825,'#ad9570');
  for(const sx of [-1,1])box(demo,sx*1.08,.573,.399,.081,.055,.045,brass);
  // Two rear uprights carry a reading light and narrow copper rain hood.
  for(const x of [-1.07,1.07]) {
    box(demo,x,.938,-.42,.045,1.70,.045,iron);
    bar(demo,[x,1.46,-.41],[x,1.70,-.03],.020,iron);
  }
  const hood=box(demo,0,1.775,-.253,2.29,.045,.542,copper);
  hood.rotation.x=-.10;
  box(demo,0,1.706,-.206,1.12,.043,.084,iron);
  box(demo,0,1.680,-.206,1.055,.019,.050,lampGlass);
  // Scope enclosure, bezel, control block and four BNC plugs.
  const scope=group(demo,.10,.635,-.011);
  for(const x of [-.61,.61])box(scope,x,.035,.017,.11,.07,.434,blackRubber);
  box(scope,0,.359,0,1.52,.612,.527,enamel);
  box(scope,0,.646,.044,1.56,.066,.58,steel);
  box(scope,0,.356,.278,1.46,.558,.057,consoleFace);
  box(scope,-.211,.363,.306,.914,.483,.054,blackRubber);
  const phosphor=surface('#183537','glass',.27,.16,'#177b65',.16);
  const screen=box(scope,-.211,.363,.340,.823,.395,.022,phosphor);
  screen.userData.dynamic=true;
  const grid=surface('#416c59','glass',.39,.09,'#529b78',.24);
  for(let i=1;i<8;i++)box(scope,-.612+i*.100,.363,.353,.006,.377,.003,grid);
  for(let i=1;i<4;i++)box(scope,-.211,.168+i*.097,.354,.800,.005,.003,grid);
  const crtGlint=surface('#718a75','glass',.31,.11,'#60856e',.10);
  bar(scope,[-.593,.538,.357],[-.473,.538,.357],.0045,crtGlint,5);
  for(let r=0;r<2;r++)for(let c=0;c<2;c++){
    const x=.389+c*.191,y=.506-r*.157;
    const collar=cylinder(scope,x,y,.328,.072,.072,.029,steel,16);collar.rotation.x=pi/2;
    const knob=cylinder(scope,x,y,.357,.052,.060,.048,bluePlastic,16);knob.rotation.x=pi/2;
    bar(scope,[x,y,.383],[x+.025*(r?1:-1),y+.032,.383],.006,stone,6);
  }
  for(let j=0;j<4;j++){
    const x=.295+j*.114,cy=.192;
    const socket=cylinder(scope,x,cy,.331,.032,.041,.047,brass,12);socket.rotation.x=pi/2;
    const hollow=cylinder(scope,x,cy,.357,.021,.021,.011,blackRubber,10);hollow.rotation.x=pi/2;
  }
  const power=surface('#97a37c','glass',.27,.06,'#6bc996',.12);
  const diode=ball(scope,.651,.570,.324,.016,.016,.012,power);diode.userData.dynamic=true;
  for(let i=0;i<8;i++)box(scope,.18+i*.058,.671,-.12,.024,.004,.166,blackRubber);
  // Ribbed cable jackets, the breadboard and small red / black grabber probes.
  function cable(points,r,color) {
    const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)));
    mesh(demo,new T.TubeGeometry(curve,20,r,6,false),color);
  }
  box(demo,-.91,.665,.030,.258,.050,.427,'#d8cdb6');
  for(let j=0;j<10;j++)for(const x of [-.965,-.916,-.863]){
    box(demo,x,.693,-.136+j*.036,.015,.003,.013,blackRubber);
  }
  const redCable=surface('#9e4a36','wood',.64);
  cable([[.393,.828,.355],[.43,.727,.412],[.31,.649,.426],[-.44,.648,.39],[-.86,.70,.143]],.012,redCable);
  cable([[.50,.828,.355],[.59,.693,.385],[.43,.650,.347],[-.65,.65,.328],[-.969,.70,-.115]],.012,blackRubber);
  cable([[-.97,.72,-.110],[-.94,.78,-.025],[-.86,.72,.021]],.011,bluePlastic);

  const phosphorLight=surface('#bad9a1','glass',.25,.05,'#6effaf',1.05);
  const traces=64;
  const beamGeom=new T.BufferGeometry(),samplePositions=new Float32Array(traces*2*3);
  const sampleIndices=[];
  for(let i=0;i<traces-1;i++){const a=i*2;sampleIndices.push(a,a+3,a+1,a,a+2,a+3);}
  beamGeom.setAttribute('position',new T.BufferAttribute(samplePositions,3).setUsage(T.DynamicDrawUsage));
  const beamNormals=new Float32Array(traces*2*3);
  for(let i=2;i<beamNormals.length;i+=3)beamNormals[i]=1;
  beamGeom.setAttribute('normal',new T.BufferAttribute(beamNormals,3));
  beamGeom.setIndex(sampleIndices);
  const trace=mesh(scope,beamGeom,phosphorLight,-.211,.363,.359);
  trace.userData.dynamic=true;trace.frustumCulled=false;
  function drawSignal(e,t){
    for(let i=0;i<traces;i++){
      const u=i/(traces-1),alpha=Math.max(.045,Math.min(1,e*3.0));
      const x=-.393+u*.786*alpha,phase=u*pi*4.27-t*2.4;
      const h=e*(.111*Math.sin(phase)+.017*Math.sin(phase*2));
      const thickness=.0037+.002*e;const p=i*6;
      samplePositions[p]=samplePositions[p+3]=x;
      samplePositions[p+1]=h-thickness;samplePositions[p+4]=h+thickness;
    }
    beamGeom.attributes.position.needsUpdate=true;
  }
  drawSignal(0,0);
  beamGeom.computeBoundingSphere();
  beamGeom.boundingSphere.radius=.52;
  k.hit?.('scope',demo);
  k.landmark?.('scope',[4.01,2.125,3.08],(engagement,time)=>{
    screen.material.emissiveIntensity=.16+.59*engagement;
    power.emissiveIntensity=.12+1.62*engagement;
    phosphorLight.emissiveIntensity=.22+1.30*engagement;
    drawSignal(engagement,time);
  });

  // The street condenses the campus and the western district into a walkable model.
  // Letterforms are small pre-rasterized shop and transit stencils. Stamping them
  // into actual geometry keeps them legible in offline and close-up renderings.
  const prints={"北角":[59,31,"AAAAAAAAAAAAAAAABwAAAcGAAAHAAAA4MAAAP/wABwYAAA//gADgwAADgGAAHBgAAOAcAAODAIA4BwAAcGA4DgHAAA4MHgP///3/wYeB////v/gxwDsBwHAHBvACYDgMAOD8AAwHAYAcHgABgOAwA4MAAD///gBwYAAH///ADgwAAMBwGAHBgAAYDgMAODAAAwHAYAcGAABgOAwA4MAAD///gHwYBgP///A/gwDAYBwGH3BgGAwDgM+ODAMDgHAZwcGAYGAOAyA4MBwcAcBgBwf/BwA5/ADgf8DABz+AHAAAAAAAAA=="],"NORTH POINT":[103,18,"44fD+P+44D+D4c47/8cfx/n/ccB/j+Ocd//Of8/7/uOA/z/nPO//nOOccOHHAcdxznnDjznHOOHDjgOO45zzhx9zjnHDhxwHHcc59w4+5xzjhw44DjuOc+4cfc45xw4f8Bx3HOfcOP+cc/wcP+A/zjnP+HH/OOf4OH/Af5xzn/DjvnHP4HDjgP445zvhx3zjncDhxwHAcc53w475xznBw44DgOOc74cc845zg4ccBwHHOc8OOecc5wcOOA4DjnOeHHHP+ccOHHAcB/znHDjjj+OOHDjgOAfxzjhxxw+HHjhxwHAHw5xw4A=="],"水街":[62,31,"AAAAAAAAAAAADAAACBgAAAAwAABwcAAAAMAAA4HB/gADAAAMBwf4AAwAAHAcAAAAMAQDh/8AAADAGBwf/AAAA4DgYwcAAf/OBwAMHAAH/zg4AHBw/8AM8cADgcP/AHPOAAz/+OABjfAAc//jgAY3gAPAAA4AOMwAHwHAOADDOADsBwDgBwxgAzAcA4AYMcAAz/+OAODDgAM//jgHAwcADAcA4DgMDgAwHAOBwDAcAMBwDg8AwDwDAcI4eAMAeAwH+OHADADgMP/DggAwAQHf8A4AAMAAB3wAOAB/AAAcAB/AAfgAAHAAPwAAAAABwAAAAA=="],"WATER STREET":[121,18,"444cP+/z+AD4/7+H+f7/uccOH/f5/gD+f9/j/P9/3OOPD/v8/4D/v+/5/n+/7nHHgOHAccBxw4cc4DgDhzzD4HDgOOA44cOOcBwBw57h8DhwHHAcAOHHOA4A4d9w+Bw4DjgOAHDjnAcAcO+47A4fxxwHwDhxz+P4ODbcdgcP4/wB+Bw/x/H8HBt+M4OH8f4APg4f4/j+Dg+/GcHDgP4AB4cP4cBwBwffH+DhwHcAAcOHcOA4A4Pnj/Bw4DnAAOHDnHAcAcHzx/w4cBzgHHDhzjgOAOBx444cOA5wDjhw5xwHAHA484cOH+ccB/w4cc/z/DgcecOHD/OOAfwcOOf5/hwOGODjh/nHgHwOHHv8/w4A"],"西環":[63,30,"AAAAAAAAAAAAAAAAAH//8f///+P+///D////x/2GMYABjgAAwwxjAAMcAAGGGMYABjgAAw///AAMcAAGH//8ABjgAAwAAAA////AGAAAAH///4Ax///wwMcDA////8GDjgYH+AAAAwYcDAGAAAAGDDgYAwf/+AwYcDAGD//wGHDgYAwYAGAwwcDAGDAAwGOB/4Awf/+A3gP/AGD//wG4AAYA3A+BAwAADAH4e4cGAAAYD8fDnAwAADB+fwPwGAAAYOD2A4A////AAAwDgH///4AAGePAwAADAAA/w+GAAAYAAHwBwwAADAAAgAAA"],"冰":[30,29,"AABgAAADgAIADgAcADgAOADgAHADgIDgDgMDgDgcBf7g4Af7xwAAbxgAAb7gAA7/AAAz+AAAzsAABzuABhjmABjjnADjDjgDHDhwHODhwGcDg4OcDgeM4DgPcQDgG4ADgAYADgAAA/gAAA/AAA=="],"室":[30,30,"AAAAAAAYAAAAcAAAAMAAP///8P///8MAAAMMAAAMMAAAMN///sB///gADgAAAHA4AAOAcAAcAOAB4P/gD///wD/wAwAAMAAAAMAAAAMAAD///wD///wAAMAAAAMAAAAMAAAAMAAAAMAAf///+f///+A="],"SAI WAN":[67,18,"PgODgcccODjv4HBwHOOHBx/+Hg4DnHHg8/HDwcBzjjwefjh8OA55h8PPwA+HAc9w+H34AfDgO+4fD7/AdhwHfcdh934Ow4BtuOw/4+GccA2/Gcf8HjOOAffjOO+Bz/HAPvj/HfA5/jgHzx/jv8c/5wD54/5z+Occ4A48cc5//cOcAcecOcd/OHOAOPOHOOfHB3AHDHB3HA=="],"CAFE":[40,18,"PgOD/P9/A4P8//8Hg/z/44eDgODjh8OA4OAHw4Dg4AfDgODgDsOA/uAOw/j+4Azj+P7gDOP44OAf44Dg4B/jgODjn/OA4OOcc4Dg/zhzgP9/OHOA/z44O4D/"],"107":[28,18,"PA8P98H4//w/z/3DnOccOc5xw5wOHDnA4cOcDhw5wcHDnBwcOcHBw5wcHDnDgcOcOBw5w4HD/HgcH4cBwPBw"],"香港電車":[126,31,"AAADgAAGBgAAAAAAAAMAAAAD/wDAGBgAf///gAAMAAD//+ADwGBgAf///AAAMAAD/+AAB4GBgAABwAAAAMAAAAMAAAf///AABwAAf///+AAMAAAL///B////4f///+AAMAAAAGBgB////4AAMAAf///+AAGBgBgBwA4AAMAAf///+AAGBgBn93+4D///wAB/AAOAGBgBgBwA4D///wADtwAHn///xgBwA4DAMAwAHM4AD3///wH93+ADAMAwAeMeAA4GDgAEBwAADAMAwB8MPgAQGBgAAAAAAD///wHwMD4AAMAwAP///AD///wfAAA+AAcA4AP///ADAMAwd///OAA//+AMBwDADAMAwA///AAD///gMBwDADAMAwAwADAAHYAzwP///AD///wAwADAAWYAxgP///AD///wAwADAA4YAwAMBwDAAAMAAA///AAwf/wAMBwDAAAMAAA///ABwf/wAMBwDAAAMAAAwADABgYAGAP///Qf///+AwADABgYAGAP///Yf///+AwADADgYAGAMBwAYAAMAAA///AHAcAOAMBwAYAAMAAA///AHAf/+AABwA4AAMAABwADACAP/8AAA//wAAMAABwADgAAAAAAAAf/gAAMAAAAAAAAAAAAAAAAAAAAAAAA"],"HONG KONG TRAMWAYS":[188,18,"44fDjh8AccPhxw+Af9/AcHA7jjhw4cfOOP444/gHHH8ccfwH/f4HBwOc44cHHP7jn/POf8Bzj/nnP+B/3/DweHnOOPBx3/45xzznHAc4455zjgDhxw8Hh5zjjwc5x+Occ85xwHcOOec44A4ccPh4ec8w+DucfjnHPucAB3Djn3OAAOHHD4fPnPcPg7HA45xz7nAAfg459zgADhxw+Hz533D4HxwP+cc+5wAH4OOfc4AA4ccdh8+d9x2B8fD/nHP+d8B+Djn/O+AOH+HYf/jbcdgeD8/5xz/nfAfw45/zvgDh/hnH/42/GcDgPuOcc753wH8OOd874A4fwZx3uPvxnA4A/jnHO+ccBzDjnfOOAOHcP8d7j74/wOAH45xzvnHAc4453zjgDhzj/He4+eP8DgB+Occ55xwHOOOc844A4c4/5zOPnj/g4cfjnHOeccBxzjnPOOAOHOOOczhx444OHH45/zjn/Acc/5xz/gDhx3DnA4cecODh/+OP444/gHHH8ccfwA4cdw5wOHHnDg4P7jh8OOHwBw4+HHD4AOHH8HcDhwxwcOB8"]};
  const stampGeometry=new Map();
  function stamp(parent,words,x,y,z,width,height,paint) {
    if(!stampGeometry.has(words)) {
      const [w,h,data]=prints[words],bits=atob(data),v=[];
      const bit=(i)=>bits.charCodeAt(i>>3)&(128>>(i&7));
      for(let row=0;row<h;row++)for(let col=0;col<w;){
        if(!bit(row*w+col)){col++;continue;}
        const from=col;while(col<w&&bit(row*w+col))col++;
        const l=from/w-.5,r=col/w-.5,hi=.5-row/h,lo=.5-(row+1)/h;
        v.push(l,lo,0,r,lo,0,r,hi,0,l,lo,0,r,hi,0,l,hi,0);
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
      geo.computeVertexNormals();stampGeometry.set(words,geo);
    }
    const ink=mesh(parent,stampGeometry.get(words),paint,x,y,z);
    ink.scale.set(width,height,1);return ink;
  }
  function planPlate(parent,x,y,z,width,depth,h,rad,mat) {
    const a=width/2,b=depth/2,r=Math.min(rad,a,b),s=new T.Shape();
    s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);
    s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);
    s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
    const geo=new T.ExtrudeGeometry(s,{depth:h,curveSegments:5,bevelEnabled:false});
    geo.rotateX(-Math.PI/2);return mesh(parent,geo,mat,x,y,z);
  }
  // All rigid parts of the moving tram can be drawn by material instead of a
  // separate draw for every window mullion, seat rail or stencil.
  function groupRigidParts(parent) {
    parent.updateWorldMatrix(true,true);
    const inv=parent.matrixWorld.clone().invert(),runs=new Map();
    parent.traverse(part=>{
      if(!part.isMesh)return;
      const run=runs.get(part.material)||[];
      run.push(part);runs.set(part.material,run);
    });
    const point=new T.Vector3(),normal=new T.Vector3(),matrix=new T.Matrix4(),normalMatrix=new T.Matrix3();
    for(const [mat,parts] of runs) {
      const count=parts.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count),0);
      const v=new Float32Array(count*3),ns=new Float32Array(count*3);
      let off=0;
      for(const part of parts) {
        matrix.multiplyMatrices(inv,part.matrixWorld);normalMatrix.getNormalMatrix(matrix);
        const geo=part.geometry,p=geo.attributes.position;
        if(!geo.attributes.normal)geo.computeVertexNormals();
        const normals=geo.attributes.normal,idx=geo.index,N=idx?.count??p.count;
        for(let j=0;j<N;j++,off+=3){
          const i=idx?idx.getX(j):j;
          point.fromBufferAttribute(p,i).applyMatrix4(matrix).toArray(v,off);
          normal.fromBufferAttribute(normals,i).applyMatrix3(normalMatrix).normalize().toArray(ns,off);
        }
        part.removeFromParent();
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.BufferAttribute(v,3));geo.setAttribute('normal',new T.BufferAttribute(ns,3));
      const merged=mesh(parent,geo,mat);merged.userData.dynamic=true;
    }
  }

  const street=group(island);
  const asphalt=surface('#3d4444','stone',.43,.15);
  const steelTrack=surface('#878c80','metal',.23,.69);
  const rain=surface('#384947','glass',.14,.35);
  const creamInk=surface('#ebdab1','metal',.43,.08);
  const redEnamel=surface('#8c3d36','metal',.45,.23);
  const gutterIron=surface('#424d49','metal',.55,.44);
  const trackZ=5.07,roadY=.100;
  planPlate(street,-.33,-.025,trackZ,13.31,1.34,.125,.27,asphalt);
  // The pavement is wide enough for an avatar and continuous from the gate to the café.
  planPlate(street,.05,-.017,4.103,13.92,.65,.136,.21,'#88877b');
  for(let i=-12;i<13;i++) {
    const x=i*.545;
    for(let j=0;j<2;j++)box(street,x+(j?.12:0),.122,3.97+j*.260,.533,.012,.247,
      wetStone[(i+j+20)%wetStone.length]);
  }
  for(let i=-12;i<12;i++){
    box(street,i*.548+.21,.135,4.397,.536,.088,.085,'#b8b29e');
  }
  // A rail line embedded in sealed asphalt has a black flangeway and steel head.
  for(const off of [-.28,.28]){
    box(street,-.33,roadY+.004,trackZ+off,12.96,.014,.092,'#292e2e');
    box(street,-.33,roadY+.015,trackZ+off-.012,12.96,.017,.037,steelTrack);
  }
  const yellow=surface('#b3a46d','stone',.61);
  for(const x of [-5.95,-5.20,4.14,4.90]){
    box(street,x,roadY+.007,5.588,.53,.008,.018,yellow);
    box(street,x,roadY+.007,5.626,.53,.008,.018,yellow);
  }
  for(const x of [-5.73,1.39,5.05]){
    box(street,x,roadY+.012,4.545,.40,.026,.139,gutterIron);
    for(let i=0;i<9;i++)box(street,x-.16+i*.040,roadY+.029,4.546,.017,.004,.089,'#262f2e');
  }
  for(let n=0;n<15;n++){
    const x=-5.87+hash(n,41)*11.81,z=trackZ+(hash(n,58)-.50)*1.09;
    const points=[],size=.13+hash(n,7)*.32,deep=.020+.052*hash(n,22);
    for(let i=0;i<9;i++){
      const a=i/9*pi*2,rad=.67+.33*hash(n*17+i,84);
      points.push([x+Math.cos(a)*size*rad,roadY+.006,z+Math.sin(a)*deep*rad]);
    }
    const pv=[];for(let i=1;i<points.length-1;i++)pv.push(...points[0],...points[i+1],...points[i]);
    const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(pv,3));ge.computeVertexNormals();mesh(street,ge,rain);
  }
  const cover=cylinder(street,.75,roadY+.007,5.48,.135,.135,.02,gutterIron,24);
  for(let n=-3;n<=3;n++)box(street,.75+n*.03,roadY+.021,5.48,.011,.008,.102*Math.sqrt(1-(n/4)**2),steelTrack);

  // Granite steps of a western-district hillside lane, with thin galvanized handrails.
  const flight=group(street,-6.70,0,1.23);
  for(let i=0;i<22;i++){
    const y=.13+i*.120,z=2.56-i*.22;
    box(flight,0,y/2,z,.91,y,.224,wetStone[(i+1)%4]);
    box(flight,0,y+.002,z+.097,.92,.032,.04,stone);
  }
  for(const x of [-.423,.423]){
    for(const i of [0,4,8,12,16,21]){
      const y=.13+i*.120,z=2.56-i*.22;
      bar(flight,[x,y,z],[x,y+.455,z],.017,steel);
      cylinder(flight,x,y+.008,z,.044,.048,.026,gutterIron,10);
    }
    bar(flight,[x,.587,2.57],[x,3.106,-2.064],.023,steel,8);
    bar(flight,[x,.395,2.57],[x,2.91,-2.064],.012,steel,6);
  }
  for(let i=0;i<22;i++)
    box(flight,-.58,(.215+i*.120)/2,2.56-i*.22,.25,.215+i*.120,.229,'#827967');

  // Trolley wire, cantilever arms and ceramic insulators are built in real space.
  const wire=surface('#584838','metal',.48,.53);
  const poleEnamel=surface('#49584f','metal',.57,.32);
  const wireY=2.63;
  for(const poleX of [-6.48,5.48]){
    const z=4.54;
    cylinder(street,poleX,1.48,z,.046,.066,2.73,poleEnamel,10);
    cylinder(street,poleX,.225,z,.096,.126,.24,iron,12);
    bar(street,[poleX,2.76,z],[poleX,2.76,trackZ+.107],.021,iron);
    bar(street,[poleX,2.43,z],[poleX,2.76,trackZ+.074],.014,iron);
    cylinder(street,poleX,2.69,trackZ,.034,.034,.11,creamInk,10);
    for(let ring=0;ring<3;ring++)cylinder(street,poleX,2.66+ring*.03,trackZ,.048,.048,.012,'#8d9078',10);
  }
  bar(street,[-6.51,wireY,trackZ],[5.53,wireY,trackZ],.0094,wire,7);
  // Red-and-ivory Water Street tram-stop flag on its own cast-iron post.
  const stop=group(street,-.56,.136,4.277);
  cylinder(stop,0,.674,0,.022,.032,1.36,poleEnamel,10);
  cylinder(stop,0,.044,0,.076,.091,.087,iron,12);
  const flag=group(stop,.005,1.11,0,.12);
  box(flag,0,0,0,.373,.432,.048,redEnamel);
  box(flag,0,.004,.030,.333,.222,.017,'#e7ddc3');
  stamp(flag,'水街',0,.032,.041,.24,.108,redEnamel);
  stamp(flag,'WATER STREET',0,-.058,.041,.295,.033,dark);
  box(flag,0,.146,.031,.171,.033,.011,creamInk);
  box(flag,0,-.148,.031,.137,.016,.011,creamInk);

  // A double-deck tram with open sightlines, teak seating, riveted panels,
  // front vestibules and an inclined trolley pole contacting the wire overhead.
  const tramRestX=-3.15,tram=group(street,tramRestX,roadY+.014,trackZ);
  const green=surface('#225343','metal',.39,.32),darkGreen=surface('#234435','metal',.43,.30);
  const trim=surface('#c4ad78','metal',.35,.37);
  const varnish=surface('#765434','wood',.43,.09);
  const glassBlue=surface('#596f68','glass',.18,.14);
  glassBlue.transparent=true;glassBlue.opacity=.29;glassBlue.depthWrite=false;
  const routeInk=surface('#dfcd9f','glass',.35,.07,'#ffce8f',.47);
  const lamp=surface('#f8c484','glass',.25,.09,'#ffb75f',.72);
  const backupLamp=surface('#ba4435','glass',.27,.14,'#ed5135',.58);
  const L=3.27,D=.80;
  const frame=group(tram);
  box(frame,0,.21,0,2.73,.138,.604,iron);
  for(const x of [-.985,.985]) {
    bar(frame,[x,.174,-.32],[x,.174,.32],.041,iron,8);
    for(const s of [-1,1]){
      const wheel=cylinder(frame,x,.169,s*.275,.160,.161,.083,blackRubber,20);
      wheel.rotation.x=pi/2;
      const flange=cylinder(frame,x,.169,s*.241,.170,.170,.027,steel,20);
      flange.rotation.x=pi/2;
    }
  }
  planPlate(frame,0,.26,0,L,D,.055,.10,darkGreen);
  planPlate(frame,0,.323,0,L-.014,D-.008,.225,.102,green);
  planPlate(frame,0,.548,0,L+.008,D+.004,.037,.105,trim);
  planPlate(frame,0,1.038,0,L,D,.166,.103,green);
  planPlate(frame,0,1.055,0,L+.012,D+.018,.027,.106,trim);
  planPlate(frame,0,1.188,0,L+.012,D+.018,.027,.106,trim);
  planPlate(frame,0,1.715,0,L+.060,D+.058,.061,.124,creamInk);
  planPlate(frame,0,1.770,0,L+.003,D+.035,.051,.103,'#adb0a2');
  planPlate(frame,0,1.817,0,L-.14,D-.10,.028,.118,'#87958a');
  for(const direction of [-1,1]){
    // Fortified wheel fenders and sprung bumpers on both curved ends.
    box(frame,direction*1.62,.264,0,.089,.119,.525,darkGreen);
    for(const side of [-1,1])box(frame,direction*1.647,.270,side*.245,.038,.048,.101,trim);
    const cab=group(frame,direction*(L/2-.080),0,0,direction*pi/2);
    for(const m of [-1,1]) {
      box(cab,m*.164,.795,.082,.292,.438,.013,glassBlue);
      box(cab,m*.164,1.450,.082,.288,.447,.013,glassBlue);
      for(const y of [.635,1.34])box(cab,m*.165,y,.088,.297,.017,.014,varnish);
    }
    for(const x of [-.315,0,.315]){
      box(cab,x,.801,.087,.029,.502,.034,green);
      box(cab,x,1.460,.087,.030,.506,.034,varnish);
    }
    for(const y of [.594,.995,1.228,1.688])box(cab,0,y,.086,.658,.022,.024,trim);
    const rim=cylinder(cab,0,.449,.105,.098,.10,.055,trim,20);rim.rotation.x=pi/2;
    const bulb=cylinder(cab,0,.448,.138,.072,.080,.040,direction>0?lamp:backupLamp,20);bulb.rotation.x=pi/2;
    for(const x of [-.253,.253]){
      const marker=cylinder(cab,x,.427,.107,.028,.028,.032,direction>0?lamp:backupLamp,10);
      marker.rotation.x=pi/2;
    }
    box(cab,0,1.644,.099,.532,.153,.034,darkGreen);
    stamp(cab,'北角',0,1.668,.119,.194,.071,routeInk);
    stamp(cab,'NORTH POINT',0,1.602,.119,.287,.038,routeInk);
    stamp(cab,'107',0,1.118,.100,.197,.071,creamInk);
    // Windscreen wiper and brass rail inside the front lower vestibule.
    bar(cab,[.019,.590,.118],[.158,.827,.118],.0074,iron,5);
    bar(cab,[-.290,.65,-.006],[.275,.65,-.006],.010,brass,6);
  }
  for(const side of [-1,1]){
    const wall=group(frame,0,0,side*.400,side<0?pi:0);
    const doorX=-1.12;
    for(let n=0;n<8;n++){
      const x=-1.382+n*.395,door=Math.abs(x-doorX)<.274;
      if(!door)box(wall,x,.795,.004,.355,.443,.017,glassBlue);
      box(wall,x,1.452,.003,.352,.444,.016,glassBlue);
      box(wall,x+.184,.807,.012,.028,.467,.032,green);
      box(wall,x+.184,1.457,.011,.026,.489,.031,varnish);
      box(wall,x,1.344,.015,.351,.018,.017,trim);
      if(!door)box(wall,x,.669,.016,.357,.017,.019,varnish);
    }
    for(const x of [-1.548,1.551]){
      box(wall,x,.806,.008,.035,.49,.033,green);
      box(wall,x,1.454,.012,.033,.497,.035,varnish);
    }
    box(wall,doorX,.773,.020,.338,.503,.025,dark);
    for(const s of [-1,1]){
      box(wall,doorX+s*.075,.817,.040,.126,.338,.017,glassBlue);
      box(wall,doorX+s*.149,.752,.055,.014,.395,.016,trim);
    }
    box(wall,doorX,.57,.038,.32,.020,.085,steel);
    for(const x of [-1.36,-.73,.75,1.36]){
      for(const y of [.372,.492,1.096,1.163])box(wall,x,y,.012,.016,.012,.014,trim);
    }
    stamp(wall,'香港電車',.03,1.132,.016,.584,.091,creamInk);
    stamp(wall,'107',1.314,.437,.018,.151,.069,creamInk);
    stamp(wall,'HONG KONG TRAMWAYS',.17,.442,.018,.876,.065,creamInk);
    box(wall,-.51,.463,.017,.092,.038,.017,trim);
  }
  for(const deck of [.321,1.215]){
    box(frame,0,deck,0,2.96,.030,.697,varnish);
    for(let j=0;j<7;j++){
      const x=-1.22+j*.385;
      box(frame,x,deck+.136,0,.189,.055,.508,varnish);
      box(frame,x+.097,deck+.214,0,.038,.184,.500,varnish);
      for(const sz of [-1,1])bar(frame,[x+.05,deck+.109,sz*.235],[x+.05,deck+.205,sz*.235],.006,brass,5);
    }
  }
  for(let n=0;n<9;n++){
    box(frame,-.31+n*.073,1.853,0,.033,.024,.193,gutterIron);
  }
  bar(frame,[.63,1.849,0],[-.27,wireY-roadY-.027,0],.021,iron);
  const shoe=cylinder(frame,-.27,wireY-roadY-.038,0,.043,.043,.070,brass,12);shoe.rotation.x=pi/2;
  bar(frame,[.54,1.849,0],[.32,2.143,0],.014,wire);
  groupRigidParts(frame);tram.userData.dynamic=true;
  k.hit?.('tram',tram);
  let tramEngagement=0;
  function tramMotion(time){
    const cruising=.96*Math.sin(time*.51);
    const atStop=.68+.24*Math.sin(time*1.48);
    tram.position.x=tramRestX+cruising*(1-tramEngagement)+atStop*tramEngagement;
    lamp.emissiveIntensity=.77+tramEngagement*(1.20+.26*Math.sin(time*7.2));
    routeInk.emissiveIntensity=.50+.48*tramEngagement;
  }
  k.landmark?.('tram',[tramRestX,1.22,trackZ],(engagement,time)=>{
    tramEngagement=engagement;tramMotion(time);
  });

  // A narrow tong-lau storefront sits at the foot of the lane. A blade sign
  // projects over a canvas awning, with the two neon characters on separate circuits.
  const shop=group(street,7.09,0,2.44);
  const plaster=surface('#8d8a77','stone',.86);
  const tile=surface('#788e83','stone',.59,.07);
  const zinc=surface('#8c9189','metal',.56,.43);
  const shutter=surface('#626761','metal',.49,.45);
  const shopWindow=surface('#5d705f','glass',.29,.19,'#bd8e55',.16);
  const canRed=surface('#99493c','wood',.73);
  box(shop,0,1.25,0,1.445,2.50,1.78,plaster);
  box(shop,0,.120,0,1.52,.24,1.86,stone);
  box(shop,0,2.51,0,1.54,.092,1.86,zinc);
  box(shop,0,.645,.896,1.37,.806,.052,shutter);
  for(let y=.265;y<1.04;y+=.072)box(shop,.415,y,.930,.453,.031,.024,'#6b6c61');
  box(shop,-.195,.722,.946,.667,.513,.020,shopWindow);
  box(shop,-.195,.435,.971,.785,.069,.078,trim);
  for(const x of [-.551,-.200,.171])box(shop,x,.723,.967,.027,.541,.027,iron);
  box(shop,-.196,.803,.970,.746,.023,.024,timber);
  for(const x of [-.67,.65]){
    for(let y=.31;y<1.08;y+=.157)box(shop,x,y,.932,.092,.142,.039,tile);
  }
  const frontPanel=group(shop,-.002,1.177,.936);
  box(frontPanel,0,0,.008,1.42,.187,.073,'#41554f');
  stamp(frontPanel,'西環',-.286,.003,.049,.318,.112,creamInk);
  stamp(frontPanel,'SAI WAN',.243,.035,.049,.473,.049,creamInk);
  stamp(frontPanel,'CAFE',.241,-.036,.049,.235,.046,creamInk);
  for(let i=0;i<8;i++){
    const x=-.635+i*.180;
    const awning=box(shop,x,1.08,1.091,.179,.035,.454,i%2?creamInk:canRed);
    awning.rotation.x=.16;
    box(shop,x,.984,1.312,.179,.089,.029,i%2?creamInk:canRed);
  }
  for(const x of [-.345,.345]){
    box(shop,x,1.81,.911,.487,.681,.075,iron);
    box(shop,x,1.817,.954,.414,.576,.015,shopWindow);
    for(const u of [-.19,0,.19])box(shop,x+u,1.817,.968,.014,.572,.018,zinc);
    for(const h of [1.680,1.955])box(shop,x,h,.968,.414,.014,.018,zinc);
    box(shop,x,1.474,.980,.538,.052,.165,stone);
  }
  box(shop,.459,1.384,.980,.38,.176,.168,zinc);
  for(let l=0;l<7;l++)box(shop,.320+l*.046,1.385,1.071,.018,.121,.017,shutter);
  for(const x of [-.616,.60])box(shop,x,2.270,.968,.032,.311,.042,iron);
  bar(shop,[-.623,2.255,.988],[.619,2.255,.988],.011,steel);
  for(let i=0;i<3;i++){
    const towel=box(shop,-.108+i*.191,2.156,1.005,.141,.200,.012,['#7b8177','#bdac8d','#787c82'][i]);
    towel.rotation.z=(i-1)*.056;
  }
  // A compact service vent, side outlet, rainwater downpipe and old cable runs.
  box(shop,.747,1.58,.42,.12,.221,.34,zinc);
  for(let l=0;l<6;l++)box(shop,.816,1.58,.293+l*.047,.022,.16,.015,shutter);
  bar(shop,[.748,.19,.788],[.748,2.495,.788],.027,shutter);
  for(const y of [.42,1.45,2.22])box(shop,.745,y,.789,.083,.045,.088,iron);
  const shopPlate=box(shop,-.235,.094,1.113,.824,.046,.360,wetStone[2]);
  box(shop,.427,.345,1.075,.288,.18,.218,'#86704b');
  for(const dx of [-.103,0,.103])for(const dz of [-.051,.047])
    ball(shop,.427+dx,.454,1.075+dz,.040,.038,.043,'#b48f4e');

  const signCenter=[6.76,2.45,3.70];
  const neonSign=group(street,...signCenter,.31);
  const signBack=surface('#303a37','metal',.47,.40);
  const cherry=surface('#995e44','glass',.26,.08,'#ff6848',.70);
  const jade=surface('#779c86','glass',.26,.07,'#5cdea9',.66);
  const rimLight=surface('#a98058','glass',.31,.08,'#e69955',.46);
  const neonFaces=[];
  // Bent-steel cantilevers, transformer enclosure and explicit return wires.
  for(const yy of [-.43,.49]){
    bar(neonSign,[-.02,yy,.00],[.16,yy,-.57],.030,iron);
    bar(neonSign,[.09,yy-.14,-.49],[-.16,yy,-.052],.014,iron);
  }
  box(neonSign,0,0,0,.749,1.41,.113,signBack);
  box(neonSign,0,0,.061,.681,1.327,.021,'#3f4540');
  box(neonSign,.282,-.008,-.093,.142,.364,.109,iron);
  for(const x of [-.324,.324]){
    bar(neonSign,[x,-.616,.092],[x,.620,.092],.013,rimLight,8);
  }
  for(const y of [-.620,.620])bar(neonSign,[-.321,y,.092],[.321,y,.092],.013,rimLight,8);
  const ice=stamp(neonSign,'冰',0,.285,.095,.461,.451,cherry);
  const room=stamp(neonSign,'室',0,-.213,.095,.458,.449,jade);
  stamp(neonSign,'SAI WAN',0,-.509,.095,.366,.056,creamInk);
  for(const part of [ice,room])part.userData.dynamic=true;
  k.hit?.('sign',neonSign);
  k.landmark?.('sign',signCenter,(engagement,time)=>{
    const litA=Math.min(1,engagement*2.9);
    const litB=Math.max(0,Math.min(1,(engagement-.25)*2.35));
    cherry.emissiveIntensity=.70+litA*(1.75+.08*Math.cos(time*12.1));
    jade.emissiveIntensity=.66+litB*(1.85+.11*Math.sin(time*15.4));
  });
  // A pennant shows the wind at the upper terrace. It is fixed to the halyard
  // along its entire leading edge, with the free end lifting around each gust.
  const mastX=-2.96,mastZ=1.02,mastY=campus.y;
  cylinder(island,mastX,mastY+1.20,mastZ,.026,.042,2.42,iron,10);
  ball(island,mastX,mastY+2.443,mastZ,.055,.061,.055,brass);
  const cols=14,rows=5,clothGeometry=new T.PlaneGeometry(1,.41,cols,rows);
  const fabric=surface('#a6543e','wood',.82);
  const pennant=mesh(island,clothGeometry,fabric,mastX+.034,mastY+2.36,mastZ);
  pennant.frustumCulled=false;pennant.userData.dynamic=true;k.dynamic?.(pennant);
  function environment(time) {
    tramMotion(time);hillWater(time);
    windCrown.rotation.z=.018*Math.sin(time*1.34)+.010*Math.sin(time*2.63+.7);
    windCrown.rotation.x=.013*Math.sin(time*1.02+.65);
    for(const room of occupiedRooms){
      const dusk=.5+.5*Math.sin(time*.36+room.phase);
      room.material.emissiveIntensity=.16+.78*dusk*dusk;
    }
    const pos=clothGeometry.attributes.position;
    for(let row=0;row<=rows;row++)for(let col=0;col<=cols;col++){
      const i=row*(cols+1)+col,u=col/cols,v=row/rows,angle=u*7.3-time*4.1+v*.36;
      pos.setXYZ(i,u*(.80-.06*v),-.38*v-u*.073+u*.065*Math.sin(angle),u*(.11*Math.sin(angle)+.050*Math.sin(angle*1.8)));
    }
    pos.needsUpdate=true;clothGeometry.computeVertexNormals();
  }
  environment(0);
  k.ambient?.(environment);

}
