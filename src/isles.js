// The Lost Isles. Stone, vines and flowers share the guardian's transforms.
// The eye sockets, fingertips and rotating offering have independent pivots.
'use strict'
;((S)=>{
  const {MAT,hash,smooth,mix,mod,tau,tint,shade,loft,prism}=S
  const {sin,cos,abs,PI,min,max}=Math
  const {METAL,GOLD,GLASS,LAMP,WOOD,ROCK,LEAF,GEM,LEATHER,BRICK}=MAT
  const bronze=0x7f4021,gold=0xec8a20,deep=0x122939,stone=0x8f8478,pale=0xb69c81
  const emerald=0x1fffbc,jade=0x087858,blue=0x0070c6,red=0xe52815
  S.skies[3]=`
    vec3 sky3(vec2 p){
      vec2 uv=p+vec2(cam.x*.051,-cam.y*.074);
      vec3 c=palette(uv.y/226.,rgb(0x1246b1),rgb(0x12a7ee),rgb(0xb6f8e6));
      c+=halo(p-source.xy,vec3(.87,.74,.37),46.);
      c=billows(c,uv,74.,104.,.078,rgb(0x3678bc),vec3(1.18,1.16,1.21),33.);
      c=billows(c,uv,122.,68.,.126,rgb(0x669dd7),vec3(1.25,1.19,1.11),71.);
      c=mountains(c,p,rgb(0x2a9499),rgb(0x86ccd2),148.,122.,38.,.17);
      c=mountains(c,p,rgb(0x146171),rgb(0x107b80),191.,98.,59.,.22);
      c+=vec3(.26,.68,.76)*bell((p.y-189.)*.046)*(.64+.74*fbm(uv*.045+time*.061));
      return c;
    }
  `

  // Paired cuts split the edge of each leaf without splitting the central
  // rib. Keep a light silhouette mesh for the farther two layers of jungle.
  for(const n of [10,24]){
    const leaf=new S.Model(n===10?'palmLeaf':'frond')
    leaf.grid(n,n===10?2:4,(u,v,i)=>{
      const a=(v-.5)*2,k=sin(u*PI)**.69,cut=n===24&&i%3===2?.58+.16*hash(i):1
      const span=a*k*(1-(1-cut)*abs(a)**4)
      return [[u,-.46*sin(u*PI)+.32*u*u+abs(span)*(.18+.026*cos(u*31)),span]]
    },true)
    leaf.outline=S.spline([[0,0,0],[.3,-.34,-.63],[.55,-.34,-.93],[.88,.06,-.46],[1,.32,0],
      [.79,-.023,.66],[.47,-.34,1],[.21,-.26,.56]],2)
  }
  const spear=new S.Model('heliconia')
  spear.grid(7,4,(u,v)=>{
    const x=.46*(v-.5)
    return [[x*sin(u*PI)**.52,-u,.34*u*u+.14*abs(x)]]
  })
  function flower(s,x,y,z,r,spin){
    s.group(x,y,z,()=>{
      for(let j=0;j<7;j++)s.put('heliconia',0,0,0,1,.8+.2*cos(j*2),1,j%2?0xff9923:0xed2627,
        MAT.FROND,.31,2.4*j,.29*sin(1.8*j),j)
      s.put('oval',0,-.36,0,.21,.36,.21,0xffb023,GOLD)
    },0,spin,0,r)
  }
  function palm(s,t,x,y,z,size,seed,n=8){
    s.group(x,y,z,()=>{
      for(let i=0;i<n;i++){
        const a=i*2.4+seed,w=hash(i*32+seed),r=22+22*w
        const c=tint(0x095228,0x91c629,hash(i+seed+34))
        s.put(size>.88?'frond':'palmLeaf',0,0,0,r,22+11*w,4+w*6,c,MAT.FROND,.46*sin(a),a,
          -.36+w*.71+.091*sin(t*1.43+i+seed),i)
      }
      if(size>=1&&seed%3===0)flower(s,0,0,-2,13,seed)
    },0,0,0,size)
  }
  function vine(s,t,a,len,k,seed=0){
    let prev=a
    for(let j=1;j<=10;j++){
      const u=j*.1
      const p=[a[0]+8*sin(j*.82+seed)*u+7*u*u*sin(t*1.1+seed),a[1]+len*u,a[2]-u*6]
      s.rod(prev,p,(1.53-.74*u)*k,0x29491c,WOOD)
      const d=j%2?1:-1,r=k*(1.2-.43*u),ay=.31*sin(j*47)
      s.put('palmLeaf',...p,12*r*d,7*r,4.82*r,j%2?0x489722:0x85ba19,MAT.FROND,1+ay,ay,d*(.61+.18*cos(j+t)),j)
      if(j%5===2){
        s.dot(p[0],p[1]+1,p[2]-1,2.1*k,j===2?red:0xffac23)
        s.dot(p[0]+2.1*k,p[1]+2.74*k,p[2]-2,1.7*k,0xff6418)
      }
      prev=p
    }
  }
  S.palm=palm;S.vine=vine
  // Weathered shelf with a thick moss cap and rock strata falling away
  // into a taper. Split hanging roots follow the shelf's slight bob.
  const karst=new S.Model('karst')
  const layers=[[-1,.012],[-.8,.75],[-.54,1],[-.49,.91],[-.39,.99],[-.05,.89],[.14,.82],[.24,.67],[.59,.46],[.88,.19],[1,.004]]
  karst.outline=[1,-1].flatMap(d=>(d>0?layers:layers.slice().reverse()).map(([y,r])=>[r*d+.095*(y+1),y]))
  karst.grid(13,layers.length-1,(u,v,i,j)=>{
    const a=tau*u,[y,r]=layers[j],b=r*(.92+.16*sin(a*5)+.087*cos(a*3+j*.74))
    return [[b*cos(a)+v*.19,y+b*.061*cos(3*a+j*.24),b*sin(a)]]
  },false,true)
  S.sweep('orchidRoot',[[0,0,0,1.3],[2,7,0,1.12],[-2,11,-2,.96],[-3,16,-2,.81],[1,24,-1,.5],[1,33,-3,.06]],6,2)
  function island(s,w,x,y,z,r,id){
    const {t}=w
    // Each island settles under its own weight. Leave the cascade,
    // trees and split roots fixed to the shelf throughout the drift.
    const u=t/(7.8+4*r)+id*.59,q=Math.floor(u)
    const lift=mix(hash(71*q+id),hash(71*(q+1)+id),S.glide(0,1,u-q,.44))-.5
    s.at(x,y+12*lift,z,()=>{
      for(let j=-2;j<=2;j++){
        const k=hash(j+id),x=19*j,h=32+k*24
        s.put('karst',x,h*.67-14,0,24,h,24,tint(0x0b353f,0x53644a,k),ROCK,.1,.31,j*.14,id)
        s.put('bush',x,-14,0,27,14,28,0x43842d,LEAF)
        s.put('orchidRoot',x,-9,-24,1.8,1.1+k,.81,0x375929,WOOD,0,3*j,.11*cos(t*1.6+j))
        if(j%2===0)vine(s,t,[x,-12,-24],36+k*21,.79,id+j)
        palm(s,t,x,-23,-9,.39+.22*k,id+j+11,5)
      }
      s.line([[1,-14,0],[9,-33,-1],[11,-53,2]],3,0x7a4f22,WOOD,'bell')
      palm(s,t,11,-51,2,.97,44)
      if(id%2===0){
        for(let j=0;j<4;j++)s.cut(-13,-29-j*9,4,21-j*1.52,8.87,19,j%2?pale:stone,BASALT)
        s.cut(-13,-61,4,23,5,23,bronze,ALLOY)
        s.put('lozenge',-13,-44,-6,13,23,5,gold,GOLD)
        s.put('lozenge',-13,-44,-8.5,8,16,3,teal,PRISM)
        s.put('bush',-13,-64,2,14,4,11,0x71a131,LEAF)
      }
      S.waterfall(s,t,-21,-14,-26,13,242,0x91dbe0,id)
      for(let i=0;i<3;i++)s.put('bush',i*24-24,-15,-26,12,6+7*hash(id*137+i),13,0x64ab38,LEAF)
    },r)
  }
  function landscape(s,w){
    const {t,pan}=w
    for(let [i,[x,y,r]] of [[91,67,.63],[262,66,.41],[383,81,.54],[539,46,.33],[707,86,.66]].entries())island(s,w,x,y,2245+i*281,r,i)
    for(let i=0;i<3;i++){
      const y=198-22*i
      s.at(320,y,2410-i*387,()=>{
        for(let j=0;j<12;j++){
          const x=j*79-452,r=hash(31*j+7*i)
          const yy=27*sin(x*.016+i*4.8)+22*r+17*Number(abs(x)<67)
          s.put('rock',x,yy+61,0,72,80,52,tint(0x0e5858,0x527458,r),ROCK,.11*r,0,.13,i)
          for(let a=-1;a<=1;a++){
            const k=hash(18*j+i+a*71),l=18+23*k
            s.put('bush',x+a*27,yy-7-12*k,-19,29+12*k,l*.59,27,tint(0x0b3c2e,0x649221,k),LEAF,0,0,.2*a,i*7+j)
            if(k>.45)palm(s,t,x+a*26,yy-27,-31,.43+k*.44,j,5)
          }
          if(j%3===1){
            s.put('rock',x+22,yy+7,-35,21,19,19,0x365346,ROCK,.23,.1)
            s.cut(x+23,yy-10,-43,20,3,22,0x6abed7,MAT.CASCADE)
            for(const d of [-1,1])s.put('bush',x+23+d*13,yy-11,-47,8,7,11,0x457f33,LEAF)
            S.waterfall(s,t,x+23,yy-11,-54,19,133,0x8dcddd,i+j,218)
          }
        }
      })
    }
    for(let d of [-1,1])s.at(320+347*d,129,1270,()=>s.group(0,0,0,()=>{
      for(let i=0;i<9;i++){
        const xx=i*28,h=i*15+11*hash(i+d*51)-94
        s.put('karst',xx,102+h,5,43,108,41,tint(0x173c3c,0x64754c,hash(i)),ROCK,.16,0,.07,i)
        for(let j=0;j<3;j++){
          const k=hash(j*13+i)
          s.put('rock',xx+17*k,h+18+47*j,-31,24+11*k,14+11*k,26,0x375045,ROCK,0,k,.13,i+j)
          s.put('bush',xx+17*k,h+5+47*j,-48,23,7+5*k,14,tint(0x165238,0x63a11e,k),LEAF)
          if(k>.42)s.put('orchidRoot',xx+17*k,h+7+47*j,-54,1.4,1+k,.86,0x335522,WOOD,0,i,.063*cos(t*1.71+i))
        }
        s.put('bush',xx,h,-19,35,19,31,tint(0x024629,0x497c26,hash(i+61)),LEAF,0,i)
        palm(s,t,xx,h-6,-29,.88,i+13*d,7)
        if(i%3===1)vine(s,t,[xx,h+4,-58],63,.93,i*3+d)
        const bend=d<0?6:5
        if(i===2||i===3||i===bend||i===7){
          const k=i===3||i===2?42:16+hash(i+d)*9
          // The spring seat shares an edge with the leading row of the
          // cascade. Irregular rubble and fans break up either bank.
          s.cut(xx,h+3,-46,k+5,16,39,0x384b39,ROCK)
          s.cut(xx,h-6,-48,k,1.53,39,0x58c9df,MAT.CASCADE,0,0,0,i)
          for(let a of [-1,1]){
            const x=xx+a*(k/2+5)
            s.put('rock',x,h-2,-58,10,9+hash(i+a)*6,13,0x4b5342,ROCK,.61,a*.2)
            s.put('bush',x,h-8,-59,10,5,12,0x709721,LEAF)
            if(i%2===1)palm(s,t,x,h-9,-49,.53,3*i+a,5)
          }
          S.waterfall(s,t,xx,h-6.5,-66,k,112-h,0x439bd9,i,218)
        }
      }
      for(let j=0;j<14;j++){
        const x=hash(j+14)*268
        s.light(x,87+sin(j+t)*7,-96,67,49,0xc9ffff,.47,0,9,j+2)
      }
    },0,0,0,-d,1,1))
    S.water(s,w,218,0x098589,375)
    s.at(740,335,432,()=>s.light(0,0,0,328,328,0xfff6ee,.83,0,13))
    for(let d of [-1,1])s.at(320+d*347,-12,183,()=>{
      s.put('orchidRoot',11,-1,0,4,2.8,4,0x4a2c12,WOOD,0,0,.17)
      s.rod([-90,-51,0],[104,2,0],14,0x2f211d,WOOD,'taper')
      for(let i=0;i<5;i++){
        palm(s,t,i*28,1+9*sin(i),0,1.48-i*.12,i*22+3)
        if(i<3)vine(s,t,[i*42,8,-7],102-i*36,1.21-i*.14,i*17)
      }
    },1,0,d===1?PI:0)
  }


  const {BASALT,INLAY,PRISM,ALLOY}=MAT
  // The mask is cut in courses. Each row is a section from the midline
  // out to the temple. Turn a deep return on every exposed edge so the
  // silhouette holds when the head tips back or turns towards the jewel.
  function course(name,rows,depth,both=false){
    const g=new S.Model(name)
    const side=rows
    if(both)rows=rows.map(row=>row.slice(1).reverse().map(([x,y,z])=>[-x,y,z]).concat(row))
    const end=rows.length-1,n=rows[0].length-1
    // Keep the actual front sections for the Canvas renderer. Every
    // stone shares the head pivot, so a single outline loses its relief.
    g.carving={rows,both}
    const edge=g.outline=rows[0].concat(rows.slice(1,-1).map(row=>row[n]),
      rows[end].slice().reverse(),rows.slice(1,-1).reverse().map(row=>row[0]))
    const back=([x,y,z])=>[x,y,z+depth]
    g.grid(n,end,(_u,_v,i,j)=>[rows[j][i]],true,true)
    g.grid(n,end,(_u,_v,i,j)=>[back(rows[j][i])],false,true)
    for(let j=0;j<edge.length;j++){
      const a=edge[j],b=edge[(j+1)%edge.length]
      g.face([a,b,back(b),back(a)])
    }
    // Trace the same diagonal as grid() to seat the fine incisions
    // on the masonry, including at the bevel of the jaw.
    return (u,v)=>{
      const x=min(Math.floor(u),side[0].length-2),y=min(Math.floor(v),end-1)
      const a=u-x,b=v-y
      const l=side[y][x],r=side[y][x+1],p=side[y+1][x],q=side[y+1][x+1]
      if(both)return l.map((c,i)=>a>b?c*(1-a)+r[i]*(a-b)+q[i]*b:c*(1-b)+p[i]*(b-a)+q[i]*a)
      return l.map((c,i)=>a+b<1?c*(1-a-b)+r[i]*a+p[i]*b:q[i]*(a+b-1)+r[i]*(1-b)+p[i]*(1-a))
    }
  }
  const browPlate=course('archStone',[
    [[0,-73,-74],[12,-74,-73],[39,-72,-69],[64,-68,-50],[75,-61,-27]],
    [[0,-68,-81],[12,-69,-80],[41,-67,-75],[65,-63,-55],[78,-58,-30]],
    [[0,-39,-95],[11,-40,-94],[39,-41,-86],[64,-38,-63],[79,-33,-34]],
    [[0,-36,-95],[11,-37,-94],[39,-38,-86],[65,-35,-62],[79,-30,-34]],
    [[0,-12,-98],[10,-11,-98],[38,-19,-89],[66,-21,-66],[79,-26,-33]],
    [[0,-9,-95],[10,-9,-95],[38,-17,-86],[65,-19,-64],[78,-24,-33]]
  ],28,true)
  const cheekPlate=course('cheekStone',[
    [[7,-5,-91],[13,1,-89],[30,4,-83],[47,0,-75],[65,-11,-59],[77,-20,-33]],
    [[7,-2,-93],[13,4,-91],[30,8,-86],[47,4,-77],[66,-8,-59],[77,-17,-33]],
    [[8,16,-93],[15,21,-92],[33,24,-87],[48,23,-77],[67,14,-55],[76,4,-33]],
    [[9,19,-91],[16,23,-91],[34,26,-84],[49,25,-75],[66,17,-54],[75,7,-32]]
  ],21)
  const templePlate=course('templeStone',[
    [[45,25,-74],[52,23,-70],[67,13,-53],[76,0,-25]],
    [[47,27,-76],[54,24,-71],[69,15,-54],[77,3,-25]],
    [[40,72,-71],[49,69,-65],[61,58,-45],[69,47,-26]],
    [[38,76,-68],[49,71,-61],[59,60,-44],[68,50,-25]]
  ],23)
  const bridgePlate=course('noseStone',[
    [[0,-38,-94],[4,-38,-94],[6,-38,-94],[10,-36,-89]],
    [[0,-12,-103],[5,-12,-103],[8,-12,-100],[10,-12,-87]],
    [[0,15,-119],[6,15,-119],[9,15,-116],[13,16,-90]],
    [[0,19,-121],[7,19,-121],[12,19,-117],[17,21,-99]],
    [[0,25,-120],[8,25,-120],[14,24,-115],[17,26,-100]],
    [[0,31,-107],[6,31,-106],[13,30,-101],[17,28,-93]]
  ],16,true)
  const jawPlate=course('jawStone',[
    [[0,11,-96],[11,15,-95],[27,18,-90],[35,21,-84],[42,23,-72]],
    [[0,33,-102],[11,33,-100],[26,35,-94],[35,36,-85],[41,37,-73]],
    [[0,45,-108],[11,45,-106],[26,48,-99],[33,52,-91],[39,53,-77]],
    [[0,47,-105],[11,47,-104],[26,50,-98],[33,54,-90],[39,55,-76]],
    [[0,49,-100],[11,49,-100],[26,52,-96],[33,56,-89],[39,57,-76]],
    [[0,52,-106],[11,52,-105],[26,54,-99],[33,57,-90],[39,59,-76]],
    [[0,60,-108],[11,60,-107],[26,60,-100],[33,62,-89],[39,63,-76]],
    [[0,63,-102],[11,63,-102],[26,64,-99],[33,65,-87],[39,66,-76]],
    [[0,67,-102],[11,67,-102],[26,68,-98],[33,69,-85],[39,70,-74]],
    [[0,71,-107],[11,71,-107],[26,71,-101],[33,72,-85],[39,73,-74]],
    [[0,82,-108],[11,82,-108],[26,82,-99],[34,82,-84],[43,80,-73]],
    [[0,86,-104],[11,86,-104],[26,86,-96],[34,86,-81],[43,84,-70]],
    [[0,89,-77],[11,89,-77],[26,88,-75],[34,88,-70],[43,85,-61]]
  ],39,true)
  course('mouthSeam',[
    [[0,46,-105.8],[11,46,-104.8],[26,49,-98.6],[33,53,-90.5]],
    [[0,47,-106.2],[11,47,-105.2],[26,50,-98.6],[33,54,-90.5]],
    [[0,51.8,-106],[11,51.8,-105],[26,54,-99],[33,57,-90]]
  ],6,true)
  course('stoneVent',[
    [[5,27,-117.8],[9,26,-117],[12,25,-115.5],[13,24.9,-115]],
    [[4,30,-111],[8,30,-110],[12,29,-108],[14,27,-110]]
  ],1.6)

  // Riven joints and folded copper on the eye, jaw and temple.
  const cracks=new S.Model('stoneFissure'),trim=new S.Model('templeBronze')
  function score(g,face,r,...path){
    let prev
    for(let i=1;i<path.length;i++){
      const [u,v]=path[i-1],[x,y]=path[i]
      const n=Math.ceil(5*Math.hypot(x-u,y-v))
      for(let j=i>1?1:0;j<=n;j++){
        const t=j/n,p=face(mix(u,x,t),mix(v,y,t))
        const k=g===cracks?.83*(1-.97*(i+t-1)/(path.length-1))+.17:1
        p[2]-=.27
        if(prev){
          const [dx,dy]=S.norm([p[1]-prev[1],prev[0]-p[0],0])
          const vertex=(a,d)=>[a[0]+dx*r*d*k,a[1]+dy*r*d*k,a[2]]
          g.face([vertex(prev,-1),vertex(prev,1),vertex(p,1),vertex(p,-1)])
        }
        prev=p
      }
    }
  }
  score(cracks,browPlate,.85,[1.28,0],[1.33,1.37],[1.23,1.49],[1.39,1.84],[1.34,2.96],[1.44,3.42],[1.26,4.69])
  score(cracks,browPlate,.52,[1.31,1.65],[1.04,1.83],[.51,1.9],[.3,1.86])
  score(cracks,browPlate,1.08,[3.1,4.84],[2.85,3.51],[2.88,2.13],[2.76,1.82],[2.82,.26])
  score(cracks,cheekPlate,.82,[2.45,2.67],[2.26,1.72],[2.3,1.59],[2.11,.11])
  score(cracks,templePlate,.71,[0,1.51],[.6,1.5],[1.31,1.47],[1.73,1.54],[2.74,1.46])
  score(cracks,templePlate,.8,[1.45,.14],[1.69,1.53],[1.43,1.58],[1.74,1.7],[1.56,2.9])
  score(cracks,jawPlate,.91,[2.7,11.54],[2.58,10.23],[2.66,9.81],[2.43,8.86],[2.54,7.41],[2.5,5.9])
  score(cracks,jawPlate,.71,[.45,11.59],[.36,9.14],[.46,7.93],[.33,7.1])
  score(cracks,jawPlate,.77,[1.84,.04],[1.67,1.06],[1.86,1.34],[1.36,1.87])
  score(trim,browPlate,1.25,[.21,4.29],[1,4.29],[2,4.29],[3,4.29],[4,4.29])
  score(trim,browPlate,1.16,[.17,2.71],[1,2.71],[2,2.71],[3,2.71],[4,2.71])
  score(trim,browPlate,.64,[2.05,.34],[2.05,4.33])
  score(trim,bridgePlate,1.02,[1.68,.4],[1.68,2.71],[2.07,3.41],[2.56,3.64])
  score(trim,cheekPlate,1.04,[.02,2.32],[1,2.32],[2,2.32],[3,2.32],[4,2.32],[5,2.32])
  score(trim,jawPlate,1.64,[3.21,.26],[3.21,8.1],[2.84,10.61])
  score(trim,templePlate,1.36,[.79,.12],[.79,2.69])
  // The luminous enamel ends in a knife edge on either side. Both the
  // orbit and its brass rim follow this surface, even as the shutter opens.
  function lens(x,v){
    const u=x/24,k=1-u*u
    return [x,-2.5*u+(12.2*v-5.3)*k,-4.1*k*(1-(2*v-1)**2)]
  }
  const orbit=new S.Model('sunLens')
  orbit.grid(36,9,(u,v)=>[lens(47.98*(u-.5),v)],true)
  orbit.outline=[0,1].flatMap(v=>Array.from({length:25},(_,j)=>lens((v?12-j:j-12)*2,v)))
  const shutter=new S.Model('sunShutter')
  const lid=(u,v)=>{
    const a=2*u-1,k=1-a*a
    return [25.3*a,(-3.29-7.4*v)*k,-1.7-k*(5.96+1.81*sin(v*PI))]
  }
  shutter.grid(32,6,(u,v)=>[lid(u,v)])
  shutter.outline=[0,1].flatMap(v=>Array.from({length:21},(_,j)=>lid((v?20-j:j)/20,v)))
  S.relief('labrum',[[-.5,-.31],[-.14,-.5],[.14,-.5],[.5,-.31],[.44,.41],[0,.52],[-.44,.41]],.18,.18)
  S.relief('bracelet',[[-.4,-.35],[-.29,-.5],[.31,-.5],[.49,-.22],[.49,.27],[.26,.48],[-.42,.48],[-.5,.15]],.18,.21)
  S.lathe('sunFlange',[[-20,15],[-20,21],[-14,22],[-13,29],[-16,30],[-16,34],[-12,35],[-12,41],
    [-9,44],[2,44],[8,41],[9,18],[6,12]],32)
  S.lathe('rainCrown',[[-36,14],[-33,43],[-28,65],[-22,77],[-16,81],[-11,81],[-9,79],
    [-6,79],[-5,82],[0,83],[8,82],[11,83],[16,84],[18,79],[18,53]],48)
  S.lathe('stoneIris',[[-2,.06],[-2,.24],[-1.9,.58],[-1.67,.89],[-1,1],[1,1],[2,.83],[2,.01]],28)
  const malachite=0x09796b,teal=0x02d4ac,sand=0xdaba80,ochre=0x975227
  const limestone=0xc9bf9d,clay=0xe1c590,basin=0x192429,rust=0xbc6225,sun=0xff9418
  const headDepth=761,handDepth=575,headUnits=1+headDepth/S.focal,handUnits=.94*(1+handDepth/S.focal)
  function ear(s,w,d,power){
    const release=S.glide(13.1,17.64,w.age)+.5*S.glide(.07,3.94,w.ending)
    s.group(d*70,7,4,()=>{
      s.put('sunFlange',0,0,0,1,1,1,stone,BASALT)
      s.disc(0,0,-11,35,7,deep,METAL)
      s.ring(0,0,-14,40,2.27,ochre,ALLOY)
      s.ring(0,0,-16,34,1.38,gold,GOLD)
      s.ring(0,0,-21,28,1.6,bronze,ALLOY)
      s.put('hub',0,0,-19,24,24,7,0xaaa684,BASALT,0,0,0,911,headUnits)
      s.disc(0,0,-22.2,14,2,0xb3b6a2,BASALT)
      s.ring(0,0,-23,14,.54,bronze,GOLD)
      s.group(0,0,0,()=>{
        for(let j=0;j<24;j++){
          const a=tau*j/24
          s.cut(30*cos(a),30*sin(a),-19.5,5.7,7.1,7,j%3?ochre:rust,ALLOY,a)
          s.cut(38*cos(a),38*sin(a),-12.8,6,1.4,2,bronze,GOLD,a)
          if(j%4===0)s.dot(30*cos(a),30*sin(a),-23.1,1.31,tint(ochre,sun,power),LAMP)
        }
      },0,0,-release*PI/3)
      s.line([[-19,14,-22.8],[-5,9,-23.53],[-2,3,-23.53],[11,-8,-23.53],[14,-18,-22.8]],.48,deep,BASALT)
      s.line([[-2,3,-23.5],[9,1,-23.5],[21,4,-22.9]],.37,deep,BASALT)
    },0,-d*1.48,0,.87)
  }
  function brow(s,w,d,power,look,gaze){
    const open=.84+.16*power
    s.group(35,-8,-77,()=>{
      // The dark recess stays behind the entire lens. The converging
      // copper shutters slide under the brow rather than blinking.
      s.put('pod',0,0,7,31,16,5,0x101319,BASALT)
      s.put('sunLens',0,0,1.2,1.22,2.03,1.05,rust,ALLOY)
      s.put('sunLens',0,0,.41,1.14,1.68,1.04,0x1c120d,METAL)
      s.group(0,0,0,()=>{
        const x=d*look
        s.put('sunLens',0,0,-.73,1,1.18,1,0xff9213,MAT.IRIS,0,0,0,x,1+power)
        s.group(x,gaze,-3.94+.0071*x*x,()=>{
          s.put('stoneIris',0,0,0,5.19,4.97,1,0xe18a0a,MAT.IRIS,0,0,0,power)
          s.ring(0,0,-1.75,4.97,.4,0xa4450a,ALLOY)
          s.ring(0,0,-2,3.98,.52,0xffc444,LAMP)
          s.disc(0,0,-2.39,1.65,1.01,0x280d02)
          s.dot(-.98,-1.15,-2.92,.49,0xffffb9,LAMP)
        },0,-.06)
      },0,0,0,1,open,1)
      for(const side of [-1,1]){
        const y=side*(-1.11+1.94*power)+1
        s.put('sunShutter',0,y,0,1,-side*1.08,1,0x251c19,METAL,0,0,-.084)
        s.put('sunShutter',0,y+1.4*side,-.37,1,-side*.8,1,0xab581c,ALLOY,0,0,-.084)
      }
      s.light(0,-.1,-5.7,38,10,0xff6d02,.08+.11*power)
      s.illuminate(-4,-1,-6.6,56,sun,.39+.63*power,.092)
      s.flare(d*look,gaze,-5.45,20,sun,.12+.18*power)
    },0,-.481)
  }
  function crown(s,w){
    const {age,t}=w
    s.group(0,-67,-3,()=>{
      s.put('rainCrown',0,0,0,1,1,1,0xab8964,BASALT,-PI/2)
      for(const [y,r] of [[-14,81],[-7,80],[8,82],[12,83]]){
        s.ring(0,y,0,r,y===8?.69:1.69,y===12?bronze:gold,ALLOY,PI/2)
      }
      for(let i=-7;i<=7;i++){
        const a=i*.18,awake=smooth(14.47,15.72,age-.095*abs(i))
        s.group(82*sin(a),1,-82*cos(a),()=>{
          s.cut(0,0,0,14.1,11.8,5,i%3?stone:clay,BASALT)
          if(i%3===0){
            s.put('lozenge',0,0,-2.8,8,8,3,ochre,ALLOY)
            s.put('lozenge',0,0,-4,4,4,1,tint(bronze,sun,awake),LAMP)
          }
        },0,-a)
      }
    })
    // Ferns collect on the upper ledges. Young growth trails around the
    // temple and the ear, leaving a clean profile over the nose and eye.
    for(let j=0;j<12;j++){
      const a=j*.74+1,x=63*sin(a),z=56*cos(a),r=hash(j+45)
      s.put('bush',x,-83+4*sin(j*31),z,21,12+8*r,22,tint(0x135128,0x66ac28,r),LEAF)
      if(j%2===0)palm(s,t,x,-92,z,1.1+r*.54,j*43)
    }
    for(const [x,y,z,r] of [[-73,-49,-30,1.33],[-61,-47,-65,1.23],[-26,-76,-76,.93],
      [-74,-36,35,1.14],[-64,-64,46,1.27],[-84,31,26,.94],[-82,49,-14,.66],[-67,52,-46,.72]]){
      s.put('bush',x,y,z,12*r,6*r,12*r,0x458226,LEAF)
      palm(s,t,x,y-3,z,r*1.03,x+45,8)
    }
    for(const [x,y,z,h,r] of [[-82,-39,-24,38,.55],[-77,-48,-52,63,.57],[-69,-53,-67,56,.68],
      [-52,-67,-74,28,.42],[-22,-75,-84,16,.27],[-78,-63,47,107,.81],
      [-84,25,22,81,.53],[-74,44,-42,53,.61],[-66,48,-49,69,.53]]){
      vine(s,t,[x,y,z],h,r,x)
    }
  }
  function face(s,w){
    const {age,ending:e}=w
    const awake=smooth(12.72,16.13,age),charge=smooth(13.73,15.06,age)*smooth(16.7,15.41,age)
    const focus=smooth(.19,1.92,e),lift=smooth(2.35,5.18,e)
    const power=.26+.59*awake+.15*charge+.11*lift
    const survey=S.glide(19.85,22.33,age)-.62*S.glide(29,32.46,age)+.37*S.glide(39.27,41.83,age)
    const look=mix(1.3+survey*3.4,6.04,focus)
    const gaze=mix(.73+1.15*survey,1.86-1.77*lift,focus)
    s.put('pod',0,-3,0,75,88,70,stone,BASALT)
    s.put('pod',0,-22,-22,74,58,45,stone,BASALT,0,0,0,128)
    s.put('jawStone',0,0,0,1,1,1,limestone,BASALT,0,0,0,905,headUnits)
    s.put('mouthSeam',0,0,0,1,1,1,0x141613,BASALT)
    s.put('noseStone',0,0,0,1,1,1,0xd8c8a3,BASALT,0,0,0,916,headUnits)
    s.put('archStone',0,0,0,1,1,1,0xc6b590,BASALT,0,0,0,918,headUnits)
    for(const d of [-1,1]){
      s.group(0,0,0,()=>{
        s.put('cheekStone',0,0,0,1,1,1,limestone,BASALT,0,0,0,903+d,headUnits)
        s.put('templeStone',0,0,0,1,1,1,0x9f9778,BASALT,0,0,0,906+d,headUnits)
        // Bronze coupling exposed by the two separated cheek slabs.
        s.rod([42,24,-73],[38,80,-73],4.74,basin,METAL,'drum')
        for(let j=0;j<11;j++)s.disc(42-j*.39,26+j*4.93,-73,6.32,4.13,j%4?rust:gold,ALLOY,PI/2)
        s.put('stoneVent',0,0,0,1,1,1,basin,BASALT)
        s.put('stoneFissure',0,0,0,1,1,1,0x353222,BASALT)
        s.put('templeBronze',0,0,0,1,1,1,0xcf6821,ALLOY)
        s.line([[16,4,-91],[31,8,-86],[47,4,-77],[64,-7,-60]],.93,ochre,GOLD)
        brow(s,w,d,power,look,gaze)
      },0,0,0,d,1,1)
      ear(s,w,d,power)
    }
    s.illuminate(-134,-52,-77,193,0xfcd390,.42,.034)
    crown(s,w)
  }
  // Take the attachment point in world coordinates, then let the water
  // fall vertically even as its parent turns. The lake hides the runoff.
  function drips(s,t,id,x,y,z,wet){
    if(wet<=0||s.w.low)return
    const [px,py,pz]=S.point(s.m,x,y,z),k=1+pz/S.focal
    s.at(320+(px-320)/k,S.axis+(py-S.axis)/k,pz,()=>{
      for(let j=0;j<6;j++){
        const a=mod(t*1.34+hash(51*j+id),1)
        const dx=hash(id*37+j)*12-6
        s.light(dx+1.6*sin(t+j),a*a*122,0,1.68,3+a*6,0xcbffff,
          wet*smooth(0,.16,a)*smooth(1,.78,a)*.8)
      }
    },1,0,0,0,0,0)
  }
  S.lathe('guardianNeck',[[-51,76],[-33,69],[-17,56],[0,48],[29,51],[40,58],[51,52]],24)
  function shoulders(s,w){
    // The neck continues below water even at maximum pitch. The left
    // pauldron surfaces first, followed by the collar and its broad rim.
    s.put('guardianNeck',0,87,1,1.21,1.13,1,0x796c4f,BASALT,PI/2)
    for(let j=0;j<3;j++)s.ring(0,75+j*11,1,60+j,3.7,j===1?malachite:ochre,j===1?INLAY:ALLOY,PI/2)
    for(let d of [-1,1]){
      s.group(60*d,103,5,()=>{
        s.put('pod',0,0,0,61,32,54,stone,BASALT)
        s.put('pod',0,-12,0,55,21,48,bronze,ALLOY)
        s.put('pod',0,-14,0,53,21,46,0x786948,BASALT)
        for(let j=-2;j<=2;j++)s.put('lozenge',j*14,-12,-46+1.17*j*j,12,19,5,j%2?gold:malachite,j%2?GOLD:INLAY,0,-.19*j)
        s.put('bush',12,-33,0,24,7,26,0x345627,LEAF)
        palm(s,w.t,9,-36,-21,.61,12,5)
      },0,0,d*.13,d,1,1)
    }
  }
  function giant(s,w){
    const {t,age,ending:e}=w
    const rise=S.glide(12.48,21.47,age,.36),lift=sin(rise*PI)
    const turn=smooth(.5,2.84,e),watch=turn-smooth(2.84,5.45,e)
    const swivel=S.glide(14.76,23.68,age,.29)
    const bow=S.glide(35,44,age)-turn
    const roll=-.19+.133*swivel-.032*turn+.025*bow
    const pitch=-.237+.19*swivel+.175*watch-.15*turn+.039*bow
    const yaw=-1.29+.21*swivel+.052*S.glide(24.7,31,age)-.22*turn
    const y=198-77*rise-5.6*lift-2.4*turn+2.9*bow
    s.at(157+18*rise,y,headDepth,()=>{
      shoulders(s,w)
      face(s,w)
      for(const d of [-1,1])drips(s,t,67+d,d*52,47,-87,lift)
    },1,pitch,yaw,roll)
    s.at(193,218,454,()=>{
      for(let d of [-1,1])S.foam(s,t+d,82*d,-4,0,1+lift)
      for(let j=0;j<29;j++){
        const r=hash(j),k=hash(j+43),u=mod(hash(j+111)+t*(.41+.32*k),1)
        const x=(176*r-88)*(1+.62*u)+7*sin(6*u+j)
        s.light(x,-3-(23+37*k)*lift*u*(2-u),-3,19+9*r,9+11*k,0xc2f8ff,
          lift*.44*sin(PI*u),0,8,j)
        if(!w.low)s.light(x,-3-(28+41*k)*lift*4*u*(1-u),-5,
          1+r,2+3*k,0xc4ffff,lift*.81*sin(PI*u),(.5-r)*cos(PI*u))
      }
    },1,0,0,0,.83,.39)
  }

  // Supinated left hand. In palm coordinates +X goes to the fingertips,
  // -Y is the open side and +Z goes from little finger to index and thumb.
  // The knuckles fan out on release. Positive yaw would instead force
  // the outer fingertips across the middle ones as the hand opens.
  S.form('fingerBone',[[-3,0,6,6],[0,0,9,9],[6,0,10,10],[14,0,9.4,9.2],[21,0,8,8],[24,0,5.4,5.3]],12,.47,2)
  S.form('stoneNail',[[-3,0,6,6],[0,0,8,8.3],[8,.3,9,9.2],[15,0,7.5,7.3],[21,-1,4.3,4],[23,-1,.1,.1]],12,.62,2)
  S.lathe('handCuff',[[.58,.79],[.58,.93],[.47,1],[.36,1],[.34,.91],[-.32,.91],[-.41,1],[-.58,1],[-.58,.79]],20)
  function finger(s,w,i,open,pour){
    const a=i-1.5,k=[.79,.96,1.05,.93][i],width=[.89,.95,1,.96][i]
    function bone(j){
      s.put('orb',0,0,0,9.3,9.45,9.2,0x453c32,ALLOY)
      s.put(j===2?'stoneNail':'fingerBone',0,0,0,1,1,1,j===2?clay:limestone,BASALT,0,0,0,920+14*i+j,handUnits)
      s.rod([0,0,-10.1],[0,0,10.1],5.5,ochre,ALLOY,'drum')
      s.disc(0,0,-10.18,3.1,.97,gold,GOLD)
      s.disc(0,0,-10.68,1.68,.88,deep,METAL)
      if(j<2){
        s.put('handCuff',12,0,0,11.81,11.81,6.4,bronze,GOLD,0,PI/2)
        s.put('lozenge',12,0,-10,6,7,1.8,malachite,INLAY)
        s.group(22,0,0,()=>bone(j+1),0,.016*a,-(.14+.23*(1-open))*(1-j*.22))
      }else{
        s.put('lozenge',10,7.5,0,17,13,3.8,bronze,GOLD,PI/2,0,-.12)
        s.put('lozenge',10,9.31,0,11,8,2.1,malachite,INLAY,PI/2,0,-.12)
        drips(s,w.t,37+i,17,4,-1,pour)
      }
    }
    s.group(48.4-4.8*a*a,-2+i*.21,22*a,()=>{
      s.put('bracelet',-10,2,0,36,24,21,stone,BASALT)
      bone(0)
    },0,-a*(.047+.089*open),-.09-.079*i-.15*(1-open),k,width,width)
  }
  // A flared forearm goes all the way through the surface. The joint
  // above the bracer stays visible even when the camera follows a jump.
  S.form('stoneForearm',[[-46,0,11,13],[-42,0,25,26],[-34,0,31,33],[-21,0,33,35],
    [-12,0,34,36],[9,0,34,35],[14,0,37,39],[32,0,39,41],[98,0,48,50]],16,.79,2)
  S.form('guardianPalm',[[-75,18,4,6],[-65,14,18,29],[-48,11,23,35],
    [-25,10,26,42],[0,7,22,45],[24,5,21,46],[38,3,17,42],[48,2,12,27],[50,2,3,12]],20,.57,2)
  function wrist(s,w,pulse,pour){
    s.group(-69,45,2,()=>{
      s.put('stoneForearm',0,0,0,1,1,1,stone,BASALT,0,0,PI/2,11)
      s.put('handCuff',0,-9,0,40,42,26,bronze,ALLOY,PI/2)
      for(let j of [-1,1]){
        s.ring(0,-9+j*14,0,39.54,1.46,gold,GOLD,PI/2)
        s.ring(0,-9+j*10,0,38.61,1.89,deep,METAL,PI/2)
      }
      for(let j=-4;j<=4;j++){
        const a=j*.41
        s.group(36.4*sin(a),-9,-38.3*cos(a),()=>{
          s.put('lozenge',0,0,0,17,20,5,gold,GOLD)
          s.put('lozenge',0,0,-2.33,12,15,2.9,malachite,INLAY)
          if(j%2===0)s.put('jewel',0,0,-3.63,2.76,4.16,2.3,tint(jade,teal,pulse),PRISM)
        },0,-a)
      }
      drips(s,w.t,53,-19,1,-36,pour)
    },.088,.11,.58)
    s.put('guardianPalm',0,0,0,1,1,1,limestone,BASALT,0,0,0,977,handUnits)
    s.put('guardianPalm',-1,4,0,.99,.96,1.009,ochre,ALLOY)
    s.put('guardianPalm',-2,7,0,.96,.94,.974,stone,BASALT)
    s.group(-16,9,-43,()=>{
      s.put('sunFlange',0,0,0,.44,.44,.6,bronze,ALLOY)
      s.disc(0,0,-9,14,6,deep,METAL)
      s.ring(0,0,-12,12,1.6,gold,GOLD)
      s.put('jewel',0,0,-13,10,10,4,tint(jade,teal,pulse),PRISM)
      s.ring(0,0,-9,16.8,1.5,ochre,ALLOY)
      for(let j=0;j<8;j++)s.dot(16.8*cos(j*PI/4),16.8*sin(j*PI/4),-10.3,1.21,sand,GOLD)
      s.glow(0,0,-19,24,emerald,.6*pulse)
    },-.12,.11,-.17)
    for(let j of [-1,1]){
      s.group(0,0,0,()=>{
        s.line([[-44,-8,-24],[-24,-14,-24],[5,-13,-25],[24,-13,-25],[37,-10,-25]],1.49,rust,ALLOY)
        s.line([[13,-15,0],[17,-15,-25],[21,-9,-41],[21,2,-45]],.74,basin,BASALT)
        s.line([[-44,-9,-18],[-29,-16,-18],[-15,-15,-18]],.85,gold,GOLD)
      },0,0,0,1,1,j)
    }
    s.group(14,11,-45,()=>{
      s.put('bracelet',0,0,0,31,19,6,bronze,ALLOY)
      s.put('bracelet',0,0,-2,28,16,5,0xa89869,BASALT)
      for(let i=-1;i<=1;i++){
        s.put('lozenge',i*8,0,-4.7,7,10,1.7,ochre,GOLD)
        s.put('lozenge',i*8,0,-5.48,4,6,1.1,malachite,INLAY)
      }
    },0,.05,-.12)
    s.put('bush',-53,-4,-24,12,7,13,0x3b6a25,LEAF)
    palm(s,w.t,-53,-9,-25,.5,7,6)
    vine(s,w.t,[-50,-3,-35],34,.52,54)
    const release=smooth(2.64,4.11,w.ending)
    s.group(-55,0,32,()=>{
      s.put('bracelet',-4,-11,0,32,42,30,limestone,BASALT,0,0,-.34)
      s.put('lozenge',-7,-14,-15,16,26,6,bronze,ALLOY,0,0,-.41)
      s.group(-11,-29,0,()=>{
        s.put('oval',0,0,0,12.2,12,12,deep,METAL)
        s.put('handCuff',0,-2,0,16.2,15.21,11,gold,GOLD,PI/2)
        s.put('stoneNail',0,-6,0,1.31,1.53,1.44,pale,BASALT,0,0,-PI/2)
        s.put('lozenge',1,-18,-11,14,19,4,bronze,ALLOY)
        s.put('lozenge',1,-18,-13,9,13,2,malachite,INLAY)
        drips(s,w.t,74,-3,-26,-9,pour)
      },.13,.08,.9-.47*release)
    },-.51-.27*release,.17,.12-.39*release)
  }
  S.lathe('gemSocket',[[-4,6],[-4,13],[-2,17],[1,20],[4,20],[5,15],[3,12],[2,6]],22)
  function offering(s,w){
    const {t,ending:e}=w
    const raise=S.glide(.21,3.81,e,.35),float=S.glide(3.14,5.52,e,.41)
    const pulse=smooth(2.42,3.61,e),pour=smooth(1.94,2.61,e)*smooth(4.57,3.69,e)
    const extend=S.glide(1.46,4.96,e),settle=smooth(4.15,6.5,e)
    const x=418+28*extend-3.7*settle,y=390-231*raise+7*settle
    // Concentric waves precede the hand. Each impact has its own
    // travelling front, followed by a smaller wake around the wrist.
    s.at(x,218,361,()=>{
      for(let i=0;i<5;i++){
        const a=(e-.57*i)/2.9
        if(a<=0||a>=1)continue
        const r=14+148*a
        s.light(i<3?0:-19,1+i,0,r,r*.093,0xbffff4,.63*sin(a*PI),0,6)
      }
      const foam=smooth(1.41,2.36,e)
      if(foam>0)s.radiance(foam,()=>{
        S.foam(s,t,-87,-3,0,.95+1.24*pour)
        s.radiance(pour,()=>S.foam(s,t+.6,45,-2,0,2.37))
      })
    },1,0,0,0,.83,.39)
    s.at(x,y,handDepth,()=>{
      wrist(s,w,pulse,pour)
      for(let i=0;i<4;i++)finger(s,w,i,smooth(2.37,4.45,e-i*.16),pour)
      s.put('gemSocket',0,-17,0,1,1,1,bronze,GOLD,PI/2)
      s.disc(0,-18,0,14,2,malachite,INLAY,PI/2)
      s.ring(0,-20,0,11,1.53,tint(deep,teal,pulse),LAMP,PI/2)
      // Carry the cut stone and all three closed rings on the socket.
      // Extend the same coordinate frame through the levitation arc.
      const gap=float*(39-2.6*sin(t*2))
      s.group(4*float,-52-gap,0,()=>{
        s.light(-2*float,32+gap*.5,0,27,1+gap*.51,0x5fffcf,.53*float,PI+.085,2)
        s.glow(0,0,20,78,0x0affbe,.34*pulse)
        s.illuminate(0,0,-16,146,emerald,pulse*(.98+.21*sin(2.7*t)),.79)
        for(let j=0;j<3;j++){
          // Delay the tilt until the crystal clears the palm. Expanding
          // the rings by one amount keeps their stone settings apart.
          const open=smooth(3.88,5.44,e-.18*j)
          s.group(0,0,0,()=>{
            const r=29.5+10*j+8.4*float
            s.ring(0,0,0,r,1.78,j===0?tint(jade,teal,pulse):ochre,j===0?INLAY:ALLOY)
            s.ring(0,0,0,r-2.1,.62,gold,GOLD)
            for(let k=0;k<20;k++){
              if(k%5===0)continue
              const a=tau*k/20
              s.cut(r*cos(a),r*sin(a),0,5.4,2.26,2.14,k%2?gold:malachite,k%2?GOLD:INLAY,a)
            }
            for(let i=0;i<4;i++){
              const a=tau*i/4
              s.put('lozenge',r*cos(a),r*sin(a),0,14,8.36,6,gold,GOLD,0,0,a+PI*.5)
              s.put('jewel',r*cos(a),r*sin(a),-3,3.1,3.1,3.1,malachite,PRISM)
              s.flare(r*cos(a),r*sin(a),-4,9,0xf9ffc7,.59*open)
            }
          },mix(1.57,.82+j*.46+sin(t+j)*.47,open),.57*sin(t*1.39+j)*open,
          j*.6*open+(1-j*.73)*max(0,e-3-.26*j)*open)
        }
        s.put('jewel',0,0,0,18,29,21,tint(0x064c56,0x03b59c,pulse),PRISM,.05*float,t*1.53,-.04*float)
        for(let d of [-1,1]){
          s.put('jewel',0,d*23,0,8.8,9.5,8.8,ochre,ALLOY,.05*float,t*1.53,-.04*float)
          s.ring(0,d*22,0,8,1.04,gold,GOLD,PI/2)
        }
        s.flare(1,-11,-22,22,0xbaffde,pulse*(.88+.27*cos(t*2)))
      })
    },.94,.19+.19*extend,.26-.14*settle,.17*(1-raise)-.057*float,.83,.45)
  }


  S.form('macaw',[[-17,1.6,.1,.1],[-11,1,3.6,4],[-4,.17,5.8,6.1],[4,-.63,7.4,7],
    [10,-1.7,6,5],[14,-2.1,2.2,2.3],[14.6,-2.5,.1,.1]],14,1,2)
  S.foil('macawBill',[[-4,0,1.2,.98],[-2,1.8,4.2,3.5],[1,2,4.7,4.2],
    [3.3,3.2,2.6,2.73],[6,3.34,1.4,1.3],[8,1.97,.16,.1]],true,10,2)
  S.foil('macawWing',[[0,-2,6.3,3.1],[5,-3,9.3,2.5],[12,-1,10,1.9,-1.2],[18,.6,7.3,1.6,-1.3],[20,2,2.4,.58,-1.3]],false,10,2)
  S.foil('flightFeather',[[0,.1,.079,.047],[.18,.14,.78,.57],[.48,.1,1,.69],[.84,-.14,.62,.38],[1,-.48,.01,.01]],false,8,2)
  // A beat is 1.5 seconds. The three routes hold formation through the
  // turns, with a separate depth and choice of flight stroke per bird.
  // Columns are X, resting / awakened / offering height, Z, glide and bank.
  const flightRoutes=[
    [[-271,98,81,81,181,0,0],[-120,96,74,74,153,.14,.18],[12,123,87,87,144,.91,.28],
      [131,86,44,48,198,.13,-.28],[257,61,41,39,206,.68,-.39],[350,87,74,30,174,.96,.09],
      [492,137,109,29,139,.38,.51],[644,64,67,61,190,.06,-.41],[771,62,57,57,221,.72,-.25],
      [905,81,67,67,188,1,.12],[1020,85,82,82,181,.16,0],[1160,72,72,72,165,0,0]],
    [[-351,135,127,126,121,0,0],[-210,151,141,143,125,0,0],[-85,68,71,73,124,.15,.16],
      [36,107,109,115,143,.81,.42],[158,166,162,164,182,1,-.04],[269,173,169,177,156,.11,-.49],
      [398,91,115,198,117,.13,.18],[535,102,68,204,144,.88,.37],[674,149,104,121,194,.21,-.39],
      [803,78,91,80,185,.04,-.17],[923,73,68,59,142,.84,.11],[1063,91,84,86,144,.18,0]],
    [[-443,85,94,94,154,.06,0],[-301,117,119,113,151,.26,.16],[-182,145,148,148,136,.89,.17],
      [-62,151,128,123,125,.02,-.39],[67,83,64,63,126,.13,.09],[178,71,57,43,153,.84,.28],
      [299,124,144,108,168,.33,-.34],[437,157,159,162,118,.18,-.42],[573,81,119,77,113,.09,-.1],
      [713,43,52,41,151,.73,.52],[836,76,56,59,202,.85,.12],[968,65,62,66,221,0,0]]
  ].map(knots=>S.spline(knots,36,true))
  function sample(route,u){
    const n=max(0,min(route.length-1,u)),i=min(route.length-2,Math.floor(n))
    return route[i].map((a,j)=>mix(a,route[i+1][j],n-i))
  }
  function macawPath(t,id,awake=0,reveal=0){
    const lap=Math.floor((t+3)/16.5),r=(t+3)/16.5-lap
    const breeze=lap?hash(lap*29)-.5:0
    const u=(11*r+2.9*breeze*r*(1-r))*36,route=flightRoutes[id]
    const height=a=>mix(mix(a[1],a[2],awake),a[3],reveal)
    const m=sample(route,u),a=sample(route,u-4),b=sample(route,u+4)
    const dx=b[0]-a[0],dy=height(b)-height(a)
    const cycle=t*(6.83+.35*id)+2.13*id+.014*m[0]
    const glide=m[5],fan=smooth(.45,-.32,dy/dx)*(1-.43*glide)
    const gust=lap?15*(hash(lap*31+id*17)-.5)*(1-.6*reveal):0
    const y=height(m)+gust+(1-glide)*1.63*sin(cycle-.98)
    return {x:m[0],y,z:m[4],cycle,glide,fan,
      roll:m[6],yaw:-.58*Math.atan2(b[4]-a[4],dx),pitch:.76*Math.atan2(dy,dx)}
  }
  S.macawPath=macawPath
  function parrot(s,pose,id){
    const [plumage,breast,cap,quill,bar]=[
      [0xeb2817,0xff5e16,0xbe1013,0x104ac2,0xffc210],[0x087abb,0xffae0e,0x109770,0x182986,0x03c9cd],
      [0x0aae70,0xc4e615,0xf83219,0x063e94,0x08c8c9]][id]
    const {cycle,glide,fan,roll,pitch,yaw}=pose
    const beat=1-.96*glide,wing=sin(cycle)*beat,bend=sin(cycle-.84)*beat
    s.put('macaw',0,0,0,1,1,1,plumage,MAT.LEATHER)
    s.ball(4,1.44,0,9,5.41,6.76,breast,MAT.LEATHER,-.23)
    s.group(10,-6,0,()=>{
      s.ball(.4,0,0,7.7,7.37,6.64,id===1?breast:plumage,MAT.LEATHER)
      s.ball(1,-4,0,6.4,3.81,5.8,cap,MAT.LEATHER)
      s.ball(6.64,2.11,0,3.6,3.1,4.51,deep)
      s.put('macawBill',5,-1,0,1,1,1,id===0?0xffcb89:0x141524,MAT.ENAMEL)
      for(let d of [-1,1]){
        s.ball(3,-.49,4.69*d,4.4,4.37,2.2,0xffeed1)
        for(let j=0;j<3;j++)s.ball(j*.57,-1+j*1.21,6.43*d,1.23,.32,.47,deep,0,.58)
        s.dot(3.33,-1.59,6.5*d,2,gold,GOLD)
        s.dot(3.67,-1.58,7.3*d,1.51,0x090419)
        s.dot(4,-2.13,8.55*d,.46,0xfff6da,LAMP)
        s.dot(7.45,-2.6,3.84*d,.45,deep)
      }
    },-.61*roll,-.29-.4*yaw,-.59*pitch+.073*beat*cos(cycle))
    for(let d of [-1,1]){
      s.group(2.38,-3,d*3,()=>s.group(0,0,0,()=>{
        s.put('macawWing',0,0,0,1,1,1,plumage,MAT.LEATHER)
        s.group(.21,-1.11,13,()=>{
          for(let i=0;i<8;i++){
            const k=i/7
            s.put('flightFeather',6.76-15*k,0,-2,3.5,.94,24-9*k,quill,MAT.PLUME,-.05,.14-.74*k,.11*k)
            s.put('flightFeather',6.76-15*k,-.56,-3,3.38,1.56,14-4*k,bar,MAT.PLUME,0,.14-.67*k,.17)
            s.put('flightFeather',6.76-15*k,-1.02,-6,3.66,1.43,11-3*k,plumage,MAT.PLUME,0,.14-.48*k)
          }
        },.45*(bend-wing)+.16-.31*glide,-.22-.16*wing-.11*glide)
      },.19+.96*wing+.06*glide-d*.21*roll,.03,-.075),0,0,0,1,1,d)
      s.rod([-3,2,d*2],[-10,4,d*3],1.32,0x58413f,LEATHER,'taper')
      s.rod([-10,4,d*3],[-8,5.1,d*3],.67,deep)
      for(let i=0;i<3;i++){
        s.put('flightFeather',-9,1+i*.85,d*(1+i),2.6,1.22,37-7*i,i===1?quill:plumage,MAT.PLUME,
          -.14+sin(cycle-.9)*beat*.054+.37*pitch,-PI/2-d*(.03+(.052+.086*fan)*i),.06)
      }
    }
  }

  // One hand stays at the suspension point. The weight of the pack lags
  // behind it and the free hand holds a spanner by the forged handle.
  S.form('pithHelmet',[[-12,0,.11,.11],[-11,0,6,6],[-8,0,10,10],[-3,0,12.7,11.8],
    [-1,0,13,12.7],[0,.3,14.5,15],[2,.2,14.6,15.3],[2.5,0,11,11]],16,.85,2)
  S.relief('bootSole',[[-.49,.5],[-.5,-.21],[-.32,-.5],[.04,-.44],[.48,.09],[.49,.49]],.15,.23)
  S.relief('wrenchEnd',[[-.5,.1],[-.46,-.5],[-.18,-.32],[.02,.42],[-.28,.5]],.25,.27)
  // First pass is a running start. Pump at the right apex, then tuck
  // just before the second crossing. One loop ends high out of frame.
  const swing=S.spline([1.67,1.55,1.18,.8,.38,-.087,-.52,-.86,-1.13,-1.29,-1.36,
    -1.31,-1.12,-.81,-.42,0,.47,.88,1.19,1.51,1.67].map(a=>[a]),32,true)
  function technicianPose(e){
    const u=e/5.9*(swing.length-1),a=sample(swing,u)[0]
    const speed=(sample(swing,u-3)[0]-sample(swing,u+3)[0])*12
    const approach=smooth(.88,0,e)+smooth(5.02,5.9,e)
    const away=smooth(.4,0,e)+smooth(5.5,5.9,e)
    const pump=smooth(1.78,2.88,e)*smooth(3.78,2.95,e)
    const tuck=smooth(3.62,4.18,e)*smooth(4.8,4.27,e)
    const signal=smooth(.91,1.36,e)*smooth(2.11,1.59,e)
    const lean=-.56*a+.24*speed+.19*pump-.14*tuck
    return {a,speed,lean,pump,tuck,signal,x:320-166*approach,y:-229-244*away}
  }
  S.technicianPose=technicianPose
  function technician(s,t,pose){
    const {a,speed,signal,tuck,pump}=pose
    const orange=0xeb5a0e,silver=0xadc6ce,pipe=0x12454e
    s.put('pod',0,-3,1,10.5,12,8,orange,LEATHER)
    s.cut(-3,-3,8,19,18,12,0x594126,LEATHER)
    s.rod([-14,-10,10],[9,-10,10],3.86,0x578576,LEATHER,'drum')
    s.put('pod',0,4,0,11.4,3.2,8.24,deep,LEATHER)
    s.cut(0,4,-8,6,5,2,gold,ALLOY)
    s.cut(0,4,-9.2,3.6,2.9,1,deep,METAL)
    for(let d of [-1,1]){
      s.rod([d*8,-11,-4],[d*4,5,-7],1.73,0x6e4126,LEATHER)
      s.cut(d*6,-4,-7,4,2.31,2,silver,ALLOY)
      s.put('pod',9*d,5,-4,3.77,4.4,3.67,0x9b5828,LEATHER)
    }
    s.group(0,-17,0,()=>{
      s.put('pod',0,0,0,11,11.8,10.5,0x0e202b,METAL)
      s.put('pod',0,0,-4,11.5,7.8,8.4,0x748f99,ALLOY)
      s.put('pod',0,0,-5.5,10.4,6.6,8,0x092538,GLASS)
      s.put('pithHelmet',0,-6,0,1,1,1,0xf8940e,ALLOY,0,0,PI/2)
      s.ring(0,-9,0,12.71,.97,deep,METAL,PI/2)
      s.disc(0,-10,-12.6,3.8,3.4,deep,ALLOY)
      s.disc(0,-10,-14.5,2.54,1.3,0xfff9a7,LAMP)
      s.glow(0,-10,-16,9,0xffb72c,.65)
      for(let d of [-1,1]){
        s.disc(12.1*d,0,0,5.5,2.4,pipe,ALLOY,0,PI/2)
        s.disc(13*d,0,0,4.5,1.6,0xffba2c,ALLOY,0,PI/2)
        s.ball(4*d,-.67,-13.3,1.34,.36+2.83*smooth(.15,.31,abs(t-4)),.94,emerald,LAMP)
      }
    },-.11-.2*signal+.17*tuck,-.21-.32*speed+.45*pump,-.27*a-.14*signal)
    // The fingers wrap from behind the hanging vine.
    s.rod([-8,-7,0],[-17,-19,-2],5,orange,LEATHER,'bell')
    s.dot(-17,-19,-2,3.9,pipe,ALLOY)
    s.rod([-17,-19,-2],[-11,-35,0],4.2,0xff921f,ALLOY,'bell')
    s.ball(-11,-36,0,5.92,6,4.6,deep,LEATHER)
    for(let j=-1;j<=1;j++)s.ball(-10.72,-36+j*2.57,-3.14,4.93,1.51,2,0x6b441e,LEATHER)
    const raise=.36+.63*signal-.47*tuck+.29*pump
    s.group(9,-8,0,()=>{
      s.rod([-1,0,0],[12,8,-3],4.97,orange,LEATHER,'bell')
      s.ball(11.3,8,-3,3.97,3.59,3.82,deep)
      s.rod([12,8,-3],[19,-1,-8],4.62,0xffb71e,ALLOY,'bell')
      s.group(19,-1,-8,()=>{
        s.ball(0,0,1,5.61,5.6,4.93,deep,LEATHER)
        s.rod([0,8,0],[0,-23,0],2.57,silver,ALLOY,'drum')
        s.rod([0,-7,0],[0,-19,0],1.92,pipe,ALLOY)
        s.ring(0,10,0,3.34,1.65,silver,ALLOY)
        s.put('labrum',0,-23,0,14,7,5,silver,ALLOY)
        for(let d of [-1,1])s.put('wrenchEnd',d*3.5,-27,0,-d*9,11,6,silver,ALLOY)
        s.flare(7,-30,-4,11,0xffffcc,.55+.43*sin(t*11))
        for(let j=-1;j<=1;j++)s.ball(0,j*2.51,-3.51,4.45,1.44,2.19,0x855725,LEATHER)
      },0,0,.32+.43*signal+.18*speed-.47*tuck)
    },0,0,-raise)
    for(let d of [-1,1]){
      const k=.42*speed-d*(.36*tuck+.27*pump)-.19*a
      s.group(d*5.1,6,1,()=>{
        s.rod([0,-2,0],[0,12,-1],5.4,pipe,LEATHER,'bell')
        s.put('pod',0,11,-3,4.3,4.2,4.7,0x365a61,ALLOY)
        s.group(0,11,0,()=>{
          s.rod([0,0,0],[0,12,1],4.3,deep,LEATHER)
          s.put('bootSole',1.8,12,-1,14,10,11,0x934821,LEATHER)
          s.cut(2,16.34,-1,14.5,2.86,11.3,deep,METAL)
          s.cut(0,9,-6.1,6.7,2.6,2,gold,GOLD)
        },0,0,-.15-.43*speed+.52*tuck-.38*pump)
      },.14*d-.35*tuck,.12*d,-d*.31+k)
    }
  }
  function mechanic(s,w){
    const {egg:e}=w
    if(e<0||e>5.9)return
    // The low sun can throw a shadow of the vine onto the water before
    // it enters the frame. Clear the light's view during the high return.
    const pose=technicianPose(e),{x,y,a,lean}=pose
    s.at(x,y,214,()=>s.group(0,0,0,()=>{
      s.rod([0,0,0],[0,361,0],2.71,0x754421,MAT.CABLE,'drum')
      for(let y=0;y<2;y++)s.rod([0,327+24*y,0],[0,337+24*y,0],3.36,0x635024,WOOD,'bell')
      for(let i=0;i<17;i++){
        const d=i%2===0?-1:1
        s.put('frond',0,144+i*11,0,d*(13+hash(i)*6),9,5.3,0x67a223,MAT.FROND,-1,0,d*(.42+.21*cos(e*4+i)))
      }
      s.group(0,344,0,()=>s.group(11,36,0,()=>technician(s,e,pose)),0,.18,lean)
    },0,0,a))
  }
  S.scenes[3]=(s,w)=>{
    const {t}=w
    w.lighting(0xffdebb,0x6a7bb0,0x2d566a,0x408cbd,.00035,[.89,-.74,-.34],[414-w.pan*.092,49+w.air*.14],.22)
    landscape(s,w);giant(s,w)
    if(w.reveal>0)offering(s,w)
    for(let i=0;i<3;i++){
      const bird=macawPath(t,i,w.change,w.reveal)
      const {x,y,z,roll,yaw,pitch}=bird
      s.at(x,y,z,()=>parrot(s,bird,i),.72+i*.18,roll,yaw,pitch)
      if(i===1&&y>183&&!w.low)s.at(x,223,z,()=>{
        const wake=smooth(183,203,y)
        for(let j=0;j<3;j++)s.light(-6-j*19,0,0,18+j*5,2+j*.58,0xb6fafa,wake*(.49-.11*j),0,6)
      },1,0,0,0,.83,.31)
    }
    mechanic(s,w)
    // Tumbled leaves build speed in a gust, stall in the cool spray,
    // then drift back down. Respawn outside both camera limits.
    for(let j=0;j<43;j++){
      const time=hash(j+7)+t*(.059+.053*hash(j)),a=mod(time,1),seed=j*73+Math.floor(time)*5
      const k=hash(seed+19),b=hash(seed+43),push=smooth(.07+.18*k,.62+.14*k,a)
      const x=1064*hash(seed+27)-321+149*a+122*push+11*b*sin(34*a+j)
      const spray=smooth(111,24,abs(x-569))*smooth(.12,.44,a)
      const y=-67+517*a-56*b*push-37*spray+5.4*sin(a*25+j)
      s.at(x,y,129+hash(j)*471,()=>s.light(0,0,0,2.82,1.69,k<.4?0x92e641:0xffea32,
        .31+.29*k,3*push+.84*spray+(1.4+b)*cos(a*23+j),5,j))
    }
  }
})(globalThis.Riot.Sets)
