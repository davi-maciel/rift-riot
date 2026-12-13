'use strict'
globalThis.Riot = {}
;((R) => {
  // Frame data uses fixed 60 Hz simulation ticks. Coordinates are in stage pixels.
  const keys = ['left','right','up','down','lp','lk','hp','hk','skill','hyper','a1','a2','dash','grab']
  const B = Object.fromEntries(keys.map((name,i)=>[name,1<<i]))
  const fighters = [
    // Name, style, aura, accent, height, life, walk speed, power, assist, skills, hyper
    ['Kairo','Magma drake','#ff432f','#ffbf34',145,1000,3.65,.985,'rise',['flare','burn','rise','recoil'],'nova'],
    ['Nyx','Glasswing','#05e6ed','#3777ff',139,975,4.35,1.08,'glide',['ice','glide','geyser','blink'],'zero'],
    ['Brass','Steam colossus','#ffb419','#0ac7ff',164,1040,2.65,.94,'quake',['rocket','armor','quake','press'],'piston'],
    ['Zuri','Echo summoner','#b959ff','#ffcc18',146,985,4,1,'spin',['ring','spin','wheel','flip'],'tempo'],
    ['Rook','Avalanche tiger','#558dff','#a7efff',157,1020,3.2,.99,'fang',['claw','fang','roar','maul'],'king'],
    ['Akari','Paper oracle','#ff476e','#ffe3ad',144,985,3.58,1,'petal',['petal','fan','bloom','ward'],'sun'],
    ['Hex','Void weaver','#d456ff','#ff2890',152,995,3.35,1.09,'rift',['orb','rift','abyss','warp'],'eclipse'],
    ['Volt','Thunder frog','#baff22','#16fcd2',141,965,4.2,1.06,'bolt',['bolt','spark','storm','zip'],'live']
  ].map(([name,style,color,accent,height,hp,speed,power,assist,skills,hyper],id)=>
    ({name,style,color,accent,height,hp,speed,power,assist,assists:skills.slice(0,3),skills,hyper,id,scale:height/144}))
  // Travel distances describe one complete stride at native resolution.
  // Air routes are per fighter. Super jumps always use one grounded launch.
  const motion=[
    [136,1,1,'Draft','Dash in the air to surge forward. Hold down to dive.','Backdraft slips away before striking. Burn Drive pushes through.'],
    [172,1,1,'Glass wings','Air dash in eight directions. Hold up to slow your fall.','Ghost Step crosses sides. Cold Snap locks a rival in ice.'],
    [158,1,1,'Ballast','Hold down while falling to drop fast. Air dash is short.','Your heavy cross absorbs a hit. Vice Grip beats a standing guard.'],
    [164,2,1,'Encore','Jump again in midair. Your returning wave covers a second approach.','Cancel a clean Break Spin into Pinwheel for a rising encore.'],
    [191,1,1,'Wall spring','Tap up at a wall to leap off it during a regular jump.','Pride Rush bounces. King of Beasts springs up, then slams down.'],
    [167,2,1,'Paper wings','Jump twice or hold up during descent to float on a paper wing.','Your paper crane casts a spread. Sacred Mirror reflects a hit.'],
    [171,1,2,'Levitation','Two eight-way air dashes. Hold up for a slow, drifting descent.','Draw a rival into Total Eclipse or use Phase Shift to switch sides.'],
    [175,3,1,'Coil spring','Two midair hops after a regular jump. Steer each hop separately.','Arc Flash rebounds off the floor. High Voltage calls a thunderhead.']
  ]
  fighters.forEach((f,id)=>{
    const [stride,jumps,dashes,trait,air,tactic]=motion[id]
    Object.assign(f,{stride,jumps,dashes,trait,air,tactic,glide:id===1||id===6})
  })
  const stages=[
    ['Sunset Line','Pacific coast','#fc925b','Westbound at Six',
      ['Last train','Blue hour','Harbor lights','Harbor swing'],'Land a six-hit combo','High score blimp'],
    ['Moonfall','Mt. Tsukiyo','#a8aeff','Lanterns in the Rain',
      ['Moonrise','Lantern festival','Celestial procession','Spirit tide'],'Use a hyper','The river dragon'],
    ['Neon Ward','Sector 09','#fd73b4','Overtime on Ninth',
      ['Night market','Power cut','Hot pursuit','On the air'],'Tag in a teammate','Express delivery'],
    ['Titan Falls','The lost isles','#50efe0','Cascada!',
      ['Emerald lagoon','Awakening','Guardian online','The offering'],'Super jump','Field technician'],
    ['Cloud Express','The free cities','#ffcf56','A Mile Above',
      ['Island railway','Through the clouds','Solstice terminal','Storm front'],'Call an assist','The flying ace'],
    ['Hadal Lift','Pelagos trench','#72ffff','Down in Blue',
      ['Marble shallows','The thermocline','Lost fleet','Leviathan'],'Use a hyper','Deep sea explorer'],
    ['Furnace Rush','Iron district','#ff9947','Redline Boogie',
      ['Steel works','Blast tunnel','The caldera','World forge'],'Wall bounce or eight hits','Firebird'],
    ['Orbit Break','Relay seven','#d6a4ff','Slingshot',
      ['Low orbit','Jump gate','The outer rings','Event horizon'],'Land a seven-hit combo','Close encounter']
  ].map(([name,tag,tint,track,phases,hint,secret],id)=>({name,tag,tint,track,phases,hint,secret,id}))
  const shifts=[[17,26],[10,21],[13,18],[12,22],[16,24],[15,27],[16,24],[15,24]]
  const encoreAt=48
  const encoreSound=[103,54,75,128,167,146,194,127]
  const phaseAt=(stage,t)=>Number(t>=shifts[stage][0])+Number(t>=shifts[stage][1])+Number(t>=encoreAt)
  const encounter=[72,58,66,40,58,77,77,229]
  const crossing=[20.5,12.3,13.46,14.5,19,19.85,17.62,18.19]
  const moves={}
  function move(id,name,rank,start,active,recovery,damage,reach,low,high,anim,extra={}){
    moves[id]={id,name,rank,start,active,recovery,total:start+active+recovery,
      damage,reach,low,high,anim,hits:1,interval:4,push:3.5,stun:19,step:0,...extra}
  }
  // The first pose is anticipation, then strike, then recovery. Longer lists
  // encode the active animation between the first and last poses.
  move('lp','Jab',1,3,3,9,39,77,64,123,[32,8,36],{stun:16,push:1.8,step:1.8})
  move('lk','Front kick',2,5,4,10,49,94,40,104,[23,24,23],{step:2.8,push:2.5})
  move('hp','Cross',3,7,5,14,70,90,48,123,[22,9,37,36],{step:4.6,stun:23,push:4.1})
  move('hk','Roundhouse',4,9,5,16,82,102,57,144,[23,11,40,23],{step:3.8,push:6,stun:24,lift:4.5})
  move('clp','Low jab',1,3,3,8,34,78,22,73,[4,28,4],{push:1.6,stun:17,step:2})
  move('clk','Low kick',2,5,4,10,45,89,0,41,[4,7,4],{guard:'low',step:2.5,push:2.4})
  move('chp','Launcher',3,7,6,15,63,79,5,156,[4,10,10,23],{step:4.8,lift:11.9,push:2.35,stun:42,launch:true})
  move('chk','Sweep',4,8,7,17,72,100,0,45,[4,39,7,4],{guard:'low',step:5,push:6,lift:4,knock:true})
  move('alp','Air jab',1,3,4,8,36,80,7,123,[5,26,5],{push:1.5})
  move('alk','Air kick',2,4,5,9,46,104,0,103,[23,25,23],{push:2})
  move('ahp','Hammer fist',3,6,6,11,62,89,-20,116,[22,26,38,5],{push:2.5})
  move('ahk','Dive kick',4,6,9,13,82,101,-34,118,[27,43,25,6],{spike:true,knock:true,push:6})
  // A second matching light after contact gives a medium. Keep separate
  // actions so the combo meter and trials distinguish them from rapid jabs.
  move('mp','Straight',1.5,4,4,11,48,86,52,122,[22,37,36],{stun:17,push:1.9,step:2.6})
  move('mk','Knee',2.5,6,4,12,59,96,29,121,[4,42,23],{stun:20,push:2.8,step:3.5})
  move('cmp','Low straight',1.5,4,4,10,44,88,16,81,[4,28,37,4],{step:3.4,push:2.3})
  move('cmk','Ankle reap',2.5,6,5,13,52,95,0,48,[4,39,4],{step:3.4,guard:'low',push:2})
  move('amp','Sky cross',1.5,4,4,10,48,91,-4,126,[5,37,5],{push:1.4})
  move('amk','Sky knee',2.5,5,5,10,53,107,-8,111,[27,42,25,6],{push:2.3})
  const normals=['lp','mp','lk','mk','hp','hk','clp','cmp','clk','cmk','chp','chk','alp','amp','alk','amk','ahp','ahk']
  // Reach, advance, power, attack cels and one signature property. These
  // apply to the player's buttons, the CPU and training playback equally.
  const form=[
    [  3,1.10,1.00, 8,37,11,{hk:{lift:6.2,bounce:true,push:8},ahp:{step:3.2}}],
    [  7,1.22, .94, 8, 9,41,{chk:{drive:7.2},mk:{guard:'low',high:54,anim:[4,7,4]}}],
    [  4, .86,1.10,37, 9,24,{hp:{armor:1},ahk:{push:9,bounce:true}}],
    [  6,1.08, .98, 8,46,41,{mk:{lift:4,guard:'high'},ahk:{drive:4}}],
    [ 10,1.03,1.04,46,37,11,{hk:{push:10,bounce:true},clp:{reach:99}}],
    [  5,1.04, .97, 8,46,40,{mp:{step:4.2,stun:22},ahp:{push:-1}}],
    [ 13, .90, .96,46,15,24,{hp:{push:-3.1,stun:26},mk:{push:-3.4}}],
    [  1,1.28, .95, 8, 9,25,{clk:{drive:5},mk:{launch:true,lift:10.2,stun:38}}]
  ]
  fighters.forEach((fighter,i)=>{
    const [extension,step,power,jab,cross,kick,unique]=form[i]
    fighter.normals={}
    for(const key of normals){
      const base=moves[key],anim=base.anim.slice()
      if(key==='lp'){anim[0]=16;anim[1]=jab}
      if(key==='hp')anim.splice(1,2,cross,cross===37?9:37)
      if(key==='hk')anim.splice(1,2,kick,kick===41?11:41)
      const reach=base.reach+extension
      fighter.normals[key]={...base,anim,reach,step:base.step*step,
        damage:Math.round(base.damage*power),...unique[key]}
    }
  })
  move('grab','Back throw',5,4,3,22,111,64,0,110,[0,46,22],{throw:true,knock:true,lift:7.5,push:8})
  move('airgrab','Sky throw',5,3,4,17,123,68,-8,119,[5,46,27,6],{airThrow:true,throw:true,knock:true,lift:-7,push:8})
  move('snap','Snapback',5,8,6,21,72,99,6,132,[22,37,9,36],{snap:true,step:4,push:11,lift:8,knock:true})
  // Command normals branch the ground chain. They can cancel into a kick,
  // special, partner attack or hyper just like the regular heavy punch.
  const commands=[
    ['Flash knuckle',10,7,76,92,[22,37,9,36],{drive:6.8,push:6,stun:26}],
    ['Under ice',8,6,61,93,[4,39,7,4],{drive:6.6,guard:'low',high:40}],
    ['Steel hammer',16,7,102,94,[45,38,4],{armor:1,guard:'high',lift:4,stun:28}],
    ['Offbeat',11,10,41,106,[27,40,41,23],{guard:'high',hits:2,interval:6}],
    ['Pride rush',12,7,80,107,[2,46,9,22],{drive:6.5,bounce:true,push:11,lift:6}],
    ['Bell palm',8,8,37,96,[14,46,15,36],{hits:2,interval:5,step:2.8,stun:26}],
    ['Gravitation',13,7,58,137,[14,46,15,36],{push:-9,stun:29}],
    ['Skip beat',9,7,65,91,[4,42,10,23],{step:4.7,launch:true,lift:11,stun:39}]
  ]
  commands.forEach(([name,start,active,damage,reach,anim,opts],id)=>{
    fighters[id].command='cmd'+id
    move('cmd'+id,name,3,start,active,17,damage,reach,4,121,anim,opts)
  })
  move('tag','Tag strike',5,6,12,17,62,93,18,115,[2,25,6],{drive:9,push:6,lift:5})
  const special=(id,name,style,start,active,recovery,damage,anim,opts={})=>
    move(id,name,5,start,active,recovery,damage,97,0,128,anim,{style,stun:23,...opts})
  const shot=(id,name,style,speed,start,damage,radius,opts={})=>
    special(id,name,style,start,5,17,damage,[14,15,36],{projectile:true,speed,radius,push:6,...opts})
  const rush=(id,name,style,drive,hits,damage,anim,opts={})=>
    special(id,name,style,7,8+(hits-1)*5,18,damage,anim,{drive,hits,interval:5,lift:5,push:6,knock:true,...opts})
  const rise=(id,name,style,hits,damage,anim,opts={})=>
    special(id,name,style,5,16,22,damage,anim,{rise:9.4,drive:3,hits,interval:4,high:166,low:-16,inv:8,lift:9,knock:true,...opts})
  const pillar=(id,name,style,hits,damage,opts={})=>
    special(id,name,style,13,20,21,damage,[4,38,4],{pillar:true,hits,interval:5,high:184,lift:8,push:4,knock:true,...opts})
  shot('flare','Solar flare','fire',7.5,11,82,21)
  rush('burn','Burn drive','fire',9,3,40,[22,9,37,10,36])
  rise('rise','Helix upper','fire',3,43,[4,42,10,10,6])
  special('recoil','Backdraft','fire',10,10,16,98,[14,24,25,6],{retreat:5,drive:11,lift:6,knock:true})
  shot('ice','Frost disc','disc',10,9,48,15,{hits:2,interval:4})
  rush('glide','Ice slide','ice',10,2,59,[4,39,7,4],{guard:'low',high:57})
  pillar('geyser','Cold snap','ice',3,38,{target:137,iceLock:true,stun:30})
  rush('blink','Ghost step','ice',6,3,39,[3,41,11,25,23],{warp:true,inv:9})
  shot('rocket','Boiler shot','plasma',5.3,16,46,29,{hits:2})
  rush('armor','Freight train','plasma',7.2,2,58,[22,37,9,22],{armor:1,push:10,bounce:true})
  pillar('quake','Fault line','stone',2,53,{high:69,reach:188,guard:'low',armor:1})
  special('press','Vice grip','stone',5,4,28,166,[22,46,38],{throw:true,reach:72,push:5,lift:10,knock:true})
  shot('ring','Sound wave','ring',6.4,10,80,25,{returning:true})
  rush('spin','Break spin','ring',6,4,32,[23,11,41,24,41,23],{reach:108})
  rise('wheel','Pinwheel','ring',4,33,[4,40,27,41,6])
  special('flip','Heel drop','ring',13,8,12,102,[27,43,38,4],{leap:5.5,drive:6,guard:'high',spike:true,knock:true})
  shot('claw','Wind fang','claw',8.3,11,84,30,{lifetime:34})
  rush('fang','Wild pounce','claw',8.4,3,44,[4,46,9,26,4],{leap:4.2,guard:'high'})
  pillar('roar','Avalanche','claw',3,46,{inv:9,reach:122,high:172})
  special('maul','Tiger suplex','claw',4,4,25,165,[0,46,45,28],{throw:true,reach:71,push:7,lift:9,knock:true})
  shot('petal','Spirit bloom','petal',5.9,10,33,19,{volley:3,interval:5,spread:true})
  rush('fan','Fan dance','petal',7.6,3,39,[22,46,37,11,36])
  rise('bloom','Sky blossom','petal',3,42,[4,40,10,6])
  special('ward','Sacred mirror','petal',2,19,15,125,[14,3,15],{counter:true,reach:162,high:172,lift:8,knock:true})
  shot('orb','Dark matter','void',3.7,12,34,27,{hits:3,interval:6,stun:25})
  pillar('rift','Rift spike','void',2,59,{target:268,high:180})
  pillar('abyss','Event horizon','void',4,31,{reach:91,high:210,push:-2,inv:8})
  rush('warp','Phase shift','void',5,2,48,[14,15,37,36],{warp:true,inv:12,lift:7})
  shot('bolt','Arc flash','bolt',11,8,70,15,{skip:true})
  rush('spark','Overclock','bolt',11,4,29,[2,37,24,9,11,23])
  rise('storm','Short circuit','bolt',3,42,[4,42,10,6])
  special('zip','Rail kick','bolt',8,11,14,100,[23,25,43,6],{retreat:4,leap:3.5,drive:12,knock:true,lift:6})
  function hyper(id,name,style,type,hits,damage,anim,opts={}){
    move(id,name,6,7,8+hits*4,24,damage,116,-20,163,anim,
      {style,type,hits,interval:4,inv:15,push:9,lift:7,stun:28,knock:true,cost:1,...opts})
  }
  hyper('nova','Supernova','fire','beam',12,29,[14,15,36])
  hyper('zero','Absolute zero','ice','blitz',10,37,[3,41,11,25,37,43,23],{drive:16})
  hyper('piston','Max pressure','plasma','flurry',9,37,[22,9,8,37,8,9,10,36],{drive:8,armor:2,bounce:true})
  hyper('tempo','Beat breaker','ring','spin',12,28,[23,41,11,40,27,24,41,23],{drive:9})
  hyper('king','King of beasts','claw','pounce',8,46,[4,46,9,37,26,10,22],{drive:13,low:-92,bounce:true,push:13})
  hyper('sun','Thousand petals','petal','flock',11,30,[14,45,15,36],{target:560,high:231})
  hyper('eclipse','Total eclipse','void','vortex',10,35,[14,45,47,14],{target:520,push:-4,high:254})
  hyper('live','High voltage','bolt','thunder',15,23,[4,42,45,10,45,4],{target:510,high:350})
  // A team request only. It never becomes a hitbox.
  move('trinity','Rift riot',6,0,0,0,0,0,0,0,[],{cost:3,hits:0})
  Object.assign(R,{keys,B,fighters,stages,shifts,phaseAt,encoreAt,encoreSound,crossing,encounter,moves})
})(globalThis.Riot)
