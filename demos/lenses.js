// Reproducible views of the game's own models. Seconds on the stage
// clock, target in 640 × 360 stage units, magnification, optional guest
// age, tracking speed (x/y), and half-length of the inspection loop.
'use strict'
;((R)=>{
  const groups=[
    [
      ['skyline','Clock tower',22,442,94,2.29],
      ['bridge','Suspension bridge',6.3,151,130,2.08],
      ['railway','Viaduct & signals',10,111,195,2.14],
      ['trains','Westbound local',3.07,310,223,2.93,-1,257,0,.85],
      ['harbor','Paddle steamer',55.6,320,135,1.89,-1,71],
      ['flight','Score blimp',32,290,97,2.14,5,94],
      ['platform','Station platform',9,269,295,2.56],
      ['fireworks','Harbor lights',31],
      ['band','Brass section',55.8,355,152,4.31,-1,71],
      ['comet','Racing monoplane',1.13,515,112,4.25,-1,72,-10,.69],
      ['blue','Blue express',20.27,310,223,3.2,-1,257,0,.73],
      ['pantograph','Roof pickup',21.4,319,204,5,-1,268,0,.6],
      ['ferry','Night ferry',26,378,179,4.04,-1,44]
    ],[
      ['halls','Temple roofs',18,491,96,2.51],
      ['pilgrimage','Lake crossing',4,187,184,2.67],
      ['torii','Shrine gate',19.8,161,119,1.81],
      ['blossoms','Cherry blossoms',9,564,65,3.07],
      ['fox','Shrine fox',3.3,477,213,3.8,-1,0,0,1.43],
      ['procession','Paper lanterns',26.3,334,151,1.52],
      ['koi','Spirit koi',52.4,343,97,2.34,-1,70,6],
      ['dragon','River dragon',27,278,109,1.64,4.16,109],
      ['terrace','Temple terrace',8.4,361,283,2.54],
      ['eclipse','Eclipse',17.3],
      ['whiskers','Dragon mask',26,345,112,3.37,4.1,112],
      ['leap','Rail jump',5.54,428,182,2.71,-1,-84,0,.87],
      ['pilgrims','Lantern bearers',17.3,159,158,4.09,-1,11]
    ],[
      ['city','Sector 09',6.22,302,116,1.55],
      ['market','Arcade cabinets',5.78,534,210,2.99],
      ['neon','Lucky cat',6.8,107,86,2.61],
      ['traffic','High pursuit',54.31,318,225,1.32,-1,311,0,.39],
      ['delivery','Express courier',29,322,205,2.67,4.2,108],
      ['broadcast','Ward TV',55.18,320,114,2.38],
      ['road','Rain & roadwork',32,313,284,2.3],
      ['power','Blackout',15.27],
      ['cab','Air taxi',27.12,320,125,3.16,-1,-94],
      ['ramen','Noodle bar',8.69,128,206,3.04],
      ['chase','Police interceptor',54.95,385,226,3.04,-1,315,0,.42],
      ['regular','Arcade regular',15.27,577,198,5.92,-1,0,0,2.78],
      ['chef','Noodle chef',8.68,86,183,5.8]
    ],[
      ['islands','Sky islands',3.61,227,94,2.02],
      ['basin','Rainbow falls',6,547,162,1.98],
      ['titan','Awakened guardian',27,165,117,1.58],
      ['offering','The offering',55,443,137,1.49],
      ['parrots','Macaws',5.2,330,121,2.30,-1,77],
      ['technician','Field technician',30,329,141,2.39,4.425,0,0,.54],
      ['temple','Inlaid sun seal',20.8,321,299,2.96],
      ['mist','Mist & sunlight',16.2],
      ['eyes','Guardian optics',22,193,114,2.62],
      ['fingers','Wrist & knuckles',56.4,448,158,2.49],
      ['wings','Flight feathers',5.82,285,111,4.46,-1,77]
    ],[
      ['mills','Windmill',6.98,363,138,1.78,-1,-57],
      ['city-sky','Sky city',4.11,518,106,2.14],
      ['terminal','Terminal clock',28.2,459,94,2.08,-1,-41],
      ['rail','Sky rail',34.3,265,161,2.62,-1,4,0,1.21],
      ['ace','Flying ace',18,327,116,2.42,5.67,80],
      ['fleet','Storm clippers',54,325,117,1.79,-1,82,-9],
      ['humpbacks','Humpback & calf',27.68,253,155,1.46,-1,62,11],
      ['carriage','Armillary rail',11,225,262,2.89],
      ['clouds','Lightning',50.78],
      ['airship','RR airship',3.55,369,142,2.77,-1,37],
      ['pleats','Whale in flight',27.21,304,159,1.92,-1,62,11],
      ['bank','Cockpit',18,374,130,4.85,6.38,80,0,1.26],
      ['calf','Skywhale calf',28.15,148,181,2.97,-1,62]
    ],[
      ['angler','Lantern angler',27.8,317,138,1.84,-1,-74,-17],
      ['leviathan','Leviathan',55,320,156,1.04],
      ['shark','Whale shark',5.38,310,103,1.76,-1,59],
      ['mantas','Manta rays',11.6,192,68,4.31,-1,-62],
      ['shoals','Reef shoal',2.52,278,215,3.55,-1,-87],
      ['jellies','Jellyfish',31,306,165,3.27,-1,0,-43],
      ['ruins','Sunken arcades',5,108,185,2.76],
      ['wrecks','The lost fleet',33.1,191,168,1.78],
      ['sub','Bathyscaphe',32,305,155,2.31,5.36,83,26],
      ['descent','Guide rails',34.6,587,232,3.12],
      ['lift','Pressure hatch',18.6,318,296,3.19],
      ['depths','Shafts & caustics',9.58],
      ['teeth','Jaws & sockets',27.6,266,166,3.61,-1,-74,-21],
      ['suckers','Arm & suckers',55.9,475,116,2.16],
      ['rise','First contact',51.4,307,162,1.06],
      ['crown','Mantle & eyes',56.4,289,117,2.07,-1,9]
    ],[
      ['canal','Grand canal',4.3,335,144,1.18],
      ['rower','Gondola',9.55,399,205,3.05,-1,52,0,.98],
      ['basilica','Rose window',14,549,112,2.96,-1,-29],
      ['arcade','Bridge vaults',20,320,104,1.64,-1,-355,0,0.72],
      ['gallery','Opera boxes',26,49,114,3.03],
      ['murano','Chandelier',28,120,39,4.13],
      ['orologio','Midnight clock',31,320,106,1.76],
      ['gondolier','Masked gondolier',28,306,136,2.11,4.37,0,0,1.73],
      ['ballroom','Marble ballroom',4.55,308,303,2.34],
      ['pavone','Clockwork peacock',52.2,320,141,1.04,-1,0,0,2.1],
      ['regalia','Crown and mask',55.5,327,78,3.71],
      ['ocelli','Peacock eyes',54.2,494,109,3.18]
    ],[
      ['gantry','Launch gantry',4,96,133,2.04],
      ['relay','Relay Seven',16.3,311,142,1.25],
      ['racers','Racing squadron',53.57,327,144,1.62,-1,123,-8,.92],
      ['aurora','Aurora',27.26,314,118,1.76,-1,51],
      ['satellite','Satellite',.75,494.3,113,3.51,-1,31,0,.74],
      ['rocks','Asteroid belt',32,340,103,2.68,-1,-82],
      ['rescue','Orbital rescue',34.1,324,146,1.82,5.48,-10,0,1.23],
      ['flight-deck','Flight deck',24,315,300,2.81],
      ['horizon','Event horizon',55.6],
      ['pilot','Visitor cockpit',34,323,89,4.43,5.99,0,0,1.24],
      ['planet','Atmospheric bands',38.2,407,148,1.28],
      ['nozzle','Vectoring thrusters',7.52,312,204,2.92,-1,62,-9],
      ['hatch','Airlock',34.9,323,132,4.23,6.16,0,0,1.13]
    ]
  ]
  const views=groups.map((group,stage)=>group.map(([id,title,t,x=320,y=180,zoom=1,guest=-1,vx=0,vy=0,span=1.5])=>({
    id,title,stage,x,y,zoom,guest,vx,vy,tick:Math.round(t*60),radius:Math.round(span*60)
  })))
  const byId=Object.fromEntries(views.flat().map(v=>[v.id,v]))
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
  function crop(x,y,zoom){
    const w=640/zoom,h=360/zoom
    return [clamp(x-w/2,0,640-w),clamp(y-h/2,0,360-h),w,h]
  }
  function track(v,delta,zoom=v.zoom){
    const dt=delta/60,u=v.guest+dt
    let x=v.x+v.vx*dt,y=v.y+v.vy*dt
    // Follow the same acceleration, lane changes and banked turns as the
    // live scenery. A fixed speed crop drifts off a braking car or a diver.
    if(v.stage===0){
      const t=(v.tick+delta)/60,c=R.Sets.crossings
      if(v.id==='trains'||v.id==='blue'||v.id==='pantograph'){
        x=c.railway(t).x-(v.id==='pantograph'?351:57)
      }else if(v.id==='comet'){
        const plane=c.comet(t,0)
        x=plane.x-5;y=plane.y
      }else if(v.id==='flight'){
        const blimp=c.blimps(t-R.crossing[0],u).guest
        x=blimp.x;y=blimp.y-14
      }else if(v.id==='ferry'||v.id==='harbor'||v.id==='band'){
        const boat=c.boat(t,t-R.encoreAt,v.id!=='ferry')
        x=boat.x+(v.id==='band'?20:0)
        y=boat.y-(v.id==='ferry'?23:v.id==='band'?51:68)
      }
    }else if(v.stage===2){
      const t=(v.tick+delta)/60,c=R.Sets.crossings
      if(v.id==='traffic'||v.id==='chase'){
        const [car,cop]=c.chase(t-R.crossing[2],false)
        x=v.id==='chase'?cop.x:(car.x+cop.x)*.5
      }else if(v.id==='delivery'){
        const bike=c.delivery(u)
        x=bike.x-2;y=205-bike.shock
      }else if(v.id==='cab'){
        const cab=c.taxi(t)
        x=cab.x;y=cab.y-6
      }
    }else if(v.stage===7){
      const t=(v.tick+delta)/60,c=R.Sets.crossings
      if(v.id==='satellite'){
        const sat=c.satellite(t,0)
        x=sat.x;y=sat.y
      }else if(v.id==='nozzle'){
        const ship=c.launch(t,0)
        x=ship.x-7;y=ship.y
      }else if(v.id==='aurora'){
        const ship=c.carrier(t-R.crossing[7],1,0)
        x=ship.x-5;y=ship.y+3
      }else if(v.id==='rocks'){
        const rock=c.rock(12,t,0,1)
        x=rock.x-32;y=rock.y
      }else if(v.id==='racers'){
        const a=c.squadron(t-R.encoreAt,0),b=c.squadron(t-R.encoreAt,1),d=c.squadron(t-R.encoreAt,2)
        x=(a.x+d.x)/2;y=(a.y+b.y+d.y)/3
      }else if(v.id==='rescue'||v.id==='pilot'||v.id==='hatch'){
        const craft=c.rescue(u)
        x=craft.x;y=craft.y+(v.id==='rescue'?53:v.id==='pilot'?-8:craft.py+10)
      }
    }else if(v.id==='technician'){
      const pose=R.Sets.technicianPose(u),a=pose.a,b=a+pose.lean
      x=pose.x-344*Math.sin(a)+11*Math.cos(b)-36*Math.sin(b)
      y=pose.y+344*Math.cos(a)+11*Math.sin(b)+36*Math.cos(b)
    }else if(v.id==='whiskers'||v.id==='dragon'){
      const [dx,dy]=R.Sets.dragonPath(u)
      x=dx+(v.id==='dragon'?-73:5)
      y=v.id==='dragon'?90+(dy-90)*.45:dy
    }else if(v.stage===4){
      const p=R.Sets.expressPaths,t=v.tick/60+dt
      if(v.id==='ace'||v.id==='bank'){
        const plane=p.ace(u)
        x=plane.x;y=plane.y
        if(v.id==='bank'){
          x-=9*Math.cos(plane.pitch)-7*Math.sin(plane.pitch)
          y-=9*Math.sin(plane.pitch)+7*Math.cos(plane.pitch)
        }
      }else if(v.id==='airship'){
        const ship=p.ship(t)
        x=ship.x;y=ship.y+9
      }else if(v.id==='fleet'){
        const ship=p.clipper(t-R.encoreAt)
        x=ship.x;y=ship.y-27
      }else if(v.id==='calf'||v.id==='pleats'||v.id==='humpbacks'){
        const whale=p.whale(t-R.crossing[4],v.id==='calf')
        x=whale.x-6;y=whale.y
        if(v.id==='humpbacks'){
          const calf=p.whale(t-R.crossing[4],true)
          x=(whale.x+calf.x)*.5+7;y=(whale.y+calf.y)*.5
        }
      }
    }else if(v.id==='wings'||v.id==='parrots'){
      const t=v.tick/60+dt,tail=R.Sets.macawPath(t,2)
      if(v.id==='wings'){x=tail.x-8;y=tail.y-3}
      else {
        const head=R.Sets.macawPath(t,0),blue=R.Sets.macawPath(t,1)
        x=(head.x+tail.x)/2-7;y=(head.y+tail.y+blue.y)/3-4
      }
    }
    else if(v.stage===5){
      const p=R.Sets.hadalPaths,t=v.tick/60+dt
      if(v.id==='mantas'){
        const ray=p.ray(t)
        x=ray.x+8;y=ray.y
      }else if(v.id==='shark'){
        const fish=p.shark(t)
        x=fish.x-9;y=fish.y
      }else if(v.id==='shoals'){
        const group=p.shoal(t)
        x=group.x+61;y=group.y
      }else if(v.id==='jellies'){
        const jelly=p.jelly(t)
        x=jelly.x;y=jelly.y+14
      }else if(v.id==='sub'){
        const boat=p.sub(u)
        x=boat.x;y=boat.y
      }else if(v.id==='teeth'||v.id==='angler'){
        const a=p.angler(t-R.crossing[5])
        if(v.id==='teeth'){
          x=a.x-61*Math.cos(a.pitch)-14*Math.sin(a.pitch)
          y=a.y+14*Math.cos(a.pitch)-61*Math.sin(a.pitch)
        }else{x=a.x;y=a.y-12}
      }
    }
    else if(v.stage===6){
      const gala=R.Sets.regatta,time=v.tick/60+dt
      if(v.id==='gondolier'){
        const a=gala.visitState(u)
        x=a.x+2;y=a.y-25
      }else if(v.id==='rower'){
        const a=gala.boatState(time,0)
        x=a.x;y=a.y-17
      }else if(v.id==='arcade'){
        x=gala.cuedX({leg:(time-16)/8},0)
      }
    }
    else if(v.id==='koi'){
      const a=(v.tick/60+dt-48.9)/6.4
      const fish=R.Sets.koiPath(0,a)
      x=fish.x;y=fish.y+8
    }else if(v.id==='leap'){
      const fox=R.Sets.foxPath(v.tick/60+dt)
      x=320+fox.x*.81;y=146+(141+fox.y)*.81
    }
    return crop(x,y,zoom)
  }
  function project(p,R,v,delta){
    const time=(v.tick+delta)/60,age=v.guest<0?-1:v.guest+delta/60
    const game=R.viewStage(v.stage,time,time,age,true)
    p.begin(game.tick);p.backdrop(game);p.world.front()
    return p.c.canvas
  }
  function camera(R,width){
    const canvas=document.createElement('canvas')
    canvas.width=width;canvas.height=width*9/16
    const p=new Riot.Paint(canvas.getContext('2d',{alpha:false}),{})
    p.renderer='gpu'
    p.world=new R.World(p)
    return p
  }
  R.study={views,byId,crop,track,project,camera}
})(globalThis.Riot)
