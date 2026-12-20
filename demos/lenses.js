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
      ['comet','Racing monoplane',1.13,515,112,4.65,-1,72,-10,1.04],
      ['blue','Blue express',20.27,310,223,3.2,-1,257,0,.85],
      ['pantograph','Roof pickup',21.4,319,204,5,-1,268,0,.9],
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
      ['traffic','High pursuit',54.42,318,225,1.36,-1,311,0,.66],
      ['delivery','Express courier',29,322,205,2.67,4.2,108],
      ['broadcast','Ward TV',55.18,320,114,2.38],
      ['road','Rain & roadwork',32,313,284,2.3],
      ['power','Blackout',15.27],
      ['cab','Air taxi',27.12,320,125,3.16,-1,-94],
      ['ramen','Noodle bar',8.69,128,206,3.04],
      ['chase','Police interceptor',54.95,358,226,3.04,-1,315,0,.74],
      ['regular','Arcade regular',15.27,577,198,5.92,-1,0,0,2.78],
      ['chef','Noodle chef',8.68,86,183,5.8]
    ],[
      ['islands','Sky islands',3.61,227,94,2.02],
      ['basin','Rainbow falls',6,547,162,1.98],
      ['titan','Awakened guardian',27,197,138,1.64],
      ['offering','The offering',55,443,137,1.49],
      ['parrots','Macaws',5.2,330,121,2.30,-1,77],
      ['technician','Field technician',30,329,141,2.39,4.425,0,0,.54],
      ['temple','Inlaid sun seal',20.8,321,299,2.96],
      ['mist','Mist & sunlight',16.2],
      ['eyes','Guardian optics',22,196,117,2.8],
      ['fingers','Wrist & knuckles',56.4,477,176,2.49],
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
      ['works','Blast furnaces',7.2,396,139,1.56],
      ['transport','Pouring ladle',6.31,267,104,2.28,-1,-90],
      ['tunnel','Gear train',20.65,320,152,1.37],
      ['caldera','Eruption',29.6,320,123,1.46],
      ['forge','Power hammer',51.73,320,139,1.24],
      ['firebird','Firebird',28,280,124,2.01,5.18,92],
      ['welder','Welder drone',3.3,315,165,2.36,-1,76],
      ['plates','Heat shields',9.63,338,304,2.87],
      ['embers','Ash & embers',25.76],
      ['threads','Twin screws',54.15,497,126,2.23],
      ['steel','Impact',51.57,325,191,1.86,-1,0,0,.81],
      ['engagement','Gear teeth',20.65,336,47,4.51,-1,-405,0,.54]
    ],[
      ['gantry','Launch gantry',4,96,133,2.04],
      ['relay','Relay Seven',16.3,311,142,1.25],
      ['racers','Racing squadron',53.82,355,127,1.82,-1,123,-8],
      ['aurora','Aurora',27.26,314,118,1.76,-1,51],
      ['satellite','Satellite',.75,494.3,113,3.51,-1,31,0,.74],
      ['rocks','Asteroid belt',32,340,103,2.68,-1,-82],
      ['rescue','Orbital rescue',34.1,324,146,1.91,5.48,-10],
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
    if(v.id==='technician'){
      const a=1.34*Math.cos(u*2*Math.PI/5.9)
      x=329-374*Math.sin(a);y=-229+373*Math.cos(a)
    }else if(v.id==='whiskers'||v.id==='dragon'){
      y=100+(42*Math.sin(u*1.57+.4)-13*Math.sin(3*u))*(v.id==='dragon'?.32:.93)
    }else if(v.id==='bank')y=102+29*Math.sin(2.2*u)
    else if(v.id==='calf'){
      const t=v.tick/60+dt
      x=(t-19)*62-420-7*Math.cos(t*.71)
      y=183+27*Math.cos((t-19)*.61-.83)
    }else if(v.id==='wings')y=119+27*Math.sin((v.tick/60+dt)*1.37+2)
    else if(v.id==='mantas')y=77+18*Math.cos((v.tick/60+dt)*1.28)
    else if(v.id==='hatch')y=162+5*Math.sin(2.3*u)-54*R.Sets.smooth(5,7.2,u)
    else if(v.id==='firebird')y=116+32*Math.cos(u*1.47)
    else if(v.id==='sub')y=139+Math.sin(u*1.56)*19+40*Math.cos(u*.9)
    else if(v.id==='teeth'||v.id==='angler'){
      const a=1.2*(v.tick/60+dt-19.85)
      y=(v.id==='teeth'?155:137)+21*Math.sin(a)
    }else if(v.id==='koi'){
      const a=(v.tick/60+dt-48.9)/6.4
      y=231-4*a*(1-a)*(151+8*Math.sin(8*a))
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
