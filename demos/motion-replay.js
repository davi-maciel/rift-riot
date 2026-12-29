// Motion Lab and tools/celcheck.cjs run the same isolated matches. Save
// the two drawings at each simulation tick before moving on to the next.
// No live game, network state, camera easing or wall time enters the replay.
'use strict'
;((R)=>{
  const {B,fighters,moves}=R
  function clips(id){
    const def=fighters[id],items=[]
    const add=(group,kind,id,name,opts)=>{
      // Turning is a cross-up. The rest of Move and Round are solo studies.
      const rival=id==='turn'||!['movement','round','routine'].includes(kind)
      items.push({id,name,group,kind,rival,...opts})
    }
    const move=(key,name)=>add('Move','movement',key,name)
    move('jump','Jump')
    move('superJump','Super jump')
    move('airDash','Air dash')
    move('backAirDash','Back air dash')
    move('dash','Dash')
    move('backdash','Backdash')
    move('walk','Walk')
    move('retreat','Walk back')
    move('crouch','Crouch')
    move('turn','Turn')
    move('idle','Stance')
    if(def.jumps>1)move('doubleJump','Double jump')
    if(def.jumps>2)move('tripleJump','Triple jump')
    if(id===4)move('wallSpring','Wall spring')
    if(def.dashes>1)move('doubleDash','Twin air dash')
    if(id===0)move('diveDash','Dive dash')
    if(id===2)move('fastFall','Fast fall')
    if(def.glide)move('riseDash','Upward dash')
    if(def.glide||id===5)move('float','Float')
    for(const [key,name] of Object.entries({
      guard:'High guard',lowGuard:'Low guard',airGuard:'Air guard',push:'Push block',
      hit:'Head hit',bodyHit:'Body hit',lowHit:'Low hit',launch:'Launched',knockdown:'Knockdown'
    }))add('Guard','response',key,name)
    for(const [prefix,group] of [['','Standing'],['c','Low'],['a','Air']]){
      for(const button of ['lp','mp','hp','lk','mk','hk']){
        const m=def.normals[prefix+button]
        add(group,'normal',m.id,m.name)
      }
      if(!prefix)add(group,'command',def.command,moves[def.command].name,{row:0})
    }
    const guide=R.guideMoves[id]
    for(const heavy of [false,true])for(const {move:m,row} of guide.slice(1,8)){
      if(!heavy||R.heavies[m.id])add(heavy?'Heavy':'Specials','special',m.id+(heavy?'+':''),m.name,{row,heavy})
    }
    for(const {move:m,row} of guide.slice(8))add('Hypers',m.id==='trinity'?'team':'hyper',
      m.id,m.id==='trinity'?'Team hyper':m.name,{row})
    add('Combo','combo','chain','Five-hit chain')
    for(const {name,index} of R.trials[id])add('Combo','combo','trial'+index,name,{trial:index})
    for(const key of ['grab','airgrab','snap'])add('Team','system',key,moves[key].name)
    add('Team','team','tag','Tag in',{partner:true})
    def.assists.forEach((assist,i)=>add('Team','team','assist'+(i+1),R.assistTypes[assist],{partner:true,assist}))
    // Include moves whose performance changes on a catch or reversal.
    // These are distinct bouts, not a playback of the hit with its victim hidden.
    for(const m of [moves.grab,moves.airgrab,...guide.map(entry=>entry.move)]){
      if(!(m.throw||m.counter||m.parry||m.id==='pinball'))continue
      add('Miss','miss','miss-'+m.id,m.name,{miss:m.id})
      if(R.heavies[m.id])add('Miss','miss','miss-'+m.id+'+',m.name,{miss:m.id,heavy:true})
    }
    for(const [key,name] of [['intro','Entrance'],['victory','Victory'],['ko','KO']])add('Round','round',key,name)
    if(R.forms)add('Round','routine','routine','Warmup')
    return items
  }

  // An open claw or wing can extend well past a grab's collision range.
  // Leave a visible gap between the silhouettes in both takes, even on
  // the furthest reach. Each row is for the same matchup as the hit.
  const missGaps={
    grab:[119,165,146,128,158,122,125,150],
    airgrab:[111,148,144,103,150,100,105,129]
  }
  function match(id,item){
    const team=[0,1,2,3,4,5].map(n=>(id+n)%fighters.length)
    if(item.partner)[team[0],team[1]]=[team[1],team[0]]
    const training=item.trial!==undefined
    const g=new R.Match({p1:team.slice(0,3),p2:team.slice(3),skip:item.id!=='intro',training,seed:97})
    let gap=training?80:item.id==='turn'?120:item.kind==='movement'?320:item.partner?170:62
    if(item.miss){
      const m=(item.heavy?R.heavies:moves)[item.miss]
      gap=missGaps[m.id]?.[id]??{mirror:151,summit:148,ward:138,pinball:114,press:151,maul:161}[m.id]??m.reach+14
    }
    // Leave Volt room to run under his opponent and reach the far corner.
    const center=item.miss==='pinball'?417:480
    g.point(0).x=center-gap/2;g.point(1).x=center+gap/2
    // Keep the opponent within camera range so separation does not pull
    // the fighter away from the wall during the lead-in.
    if(item.id==='wallSpring'){g.point(0).x=33;g.point(1).x=180}
    return g
  }
  function selected(item,f,g){
    switch(item.kind){
      case 'movement':
        if(item.id==='idle')return true
        if(item.id==='crouch')return f.crouch
        if(item.id==='walk'||item.id==='retreat')return f.walk
        if(item.id==='dash'||item.id==='backdash')return f.dash
        return f.y
      case 'response':return f.block||f.stun||f.fall||f.down||f.lock
      case 'round':return g.ko||g.intro
      default:return f.action||f.role==='assist'||f.role==='exit'
    }
  }
  function phase(item,f,g,started){
    if(g.intro)return g.intro>55?'Entrance':'Ready'
    if(g.ko&&g.winner===f.side)return g.ko<88?'Victory':'Finish'
    if(f.down)return f.down<5&&f.hp?'Get up':'Down'
    if(!f.hp)return 'KO'
    if(f.stun&&item.id==='bodyHit')return f.hurt?'Jab':'Body hit'
    if(f.stun&&item.id==='lowHit')return 'Low hit'
    if(f.stun||f.fall)return f.y?'Air hit':'Hit'
    if(f.block)return item.id==='push'&&f.inv?'Push':'Block'
    if(f.role==='exit')return 'Exit'
    if(f.enter)return 'Entry'
    if(item.kind==='combo'&&f.action){
      const m=f.action.m
      return f.def.normals[m.id]?m.name:m.cost?'Hyper':m.id===f.def.command?'Command':'Special'
    }
    if(f.action&&R.active(f.action))return item.kind==='miss'?'Miss':'Active'
    if(f.action)return f.action.t<f.action.m.start?'Startup':'Recovery'
    if(f.dash)return f.y?'Air dash':'Dash'
    if(f.y){
      if(f.vy>1)return f.wallSpring?'Spring':f.jumps>2?'Triple':f.jumps>1?'Double':'Rise'
      return f.vy>=-1?'Apex':item.id==='float'?'Float':'Fall'
    }
    if(f.lock)return 'Recover'
    if(f.crouch)return 'Crouch'
    // A roll can register one stride during a release. Name the pose
    // being shown, even on the last locked simulation tick.
    if(f.walk&&R.duckPose?.(f,g)!=null)return 'Recover'
    if(f.walk)return f.walk*f.dir>0?'Forward':'Back'
    return item.id==='idle'?'Stance':started?'Settle':'Ready'
  }
  function snapshot(g,f,body){
    if(body)return {x:f.x,y:f.y,dir:f.dir,...body}
    const before={pose:(R.legacyPose||R.pose)(f,g),x:0,y:0,scale:1}
    const after=R.drawing?{...R.drawing(f,g)}:before
    return {x:f.x,y:f.y,dir:f.dir,before,after}
  }
  function paired(g,f){
    // Resolve the point fighter afresh on every sample (including snapback).
    // At the catch the simulation has already switched sides. renderCast
    // supplies the victim's path, facing and tumble inside those seven ticks.
    const v=g.point(1)
    const shown=f.grip?R.renderCast(g).find(u=>u.id===v.id&&u.side===v.side):v
    return {...snapshot(g,f),rival:{id:v.id,...snapshot(g,shown||v)}}
  }
  function ensemble(g,f){
    // Use the live stagger, approach and recovery of each partner. The
    // offstage hop can travel an entire screen past the action. Fade just
    // that exit, so the fixed camera can stay close to the performance.
    const allies=[]
    for(const u of R.renderCast(g)){
      if(u.side!==f.side||u.id===f.id)continue
      const exit=u.role==='exit'?u.flight.age:0
      if(exit<4)allies.push({id:u.id,alpha:.85*(1-exit/4),...snapshot(g,u)})
    }
    return {...paired(g,f),allies}
  }
  function miss(g,f,item,step,hold){
    // The rival hops clear of Summit, backdashes out of the throw and
    // briefly crouches as a feint against Akari. Pinball needs a super
    // jump, then air steering back across the rush at its apex.
    const key=item.miss,code=R.motionById[key]
    if(key==='airgrab'){step(B.up,B.up|B.right);hold(4)}
    if(key==='pinball'){step(0,B.down);step();step(0,B.up);hold(6)}
    const inputs=code?R.motionSequence(code,item.heavy):[B.grab]
    const bait=key==='summit'?B.up|B.right:key==='ward'?B.down:0
    inputs.forEach((buttons,i)=>step(buttons,i===0?bait:0))
    const start=g.frame
    // A single attack button may be held in the input buffer for one
    // tick while the game checks for a two-button hyper.
    do{
      const t=g.frame-start
      let evade=0
      if(key==='grab'&&t===0||key==='mirror'&&t===6)evade=B.right|B.dash
      if((key==='tongue'||key==='press'||key==='maul')&&t<10)evade=B.right
      if(key==='summit'&&t<18)evade=B.left
      if(key==='ward'&&t<6)evade=B.down
      if(key==='pinball'&&t>=22&&t<48)evade=t<35?B.left:B.right
      step(0,evade)
    }while(f.action||f.y)
  }
  function routine(id,item,probe){
    // Follow a full four bars at the title tempo, including the opening
    // and closing breaths. The title reel has a different camera distance
    // per fighter. Both exposures share that same distance.
    const length=Math.round(16*3600/R.tracks[0].bpm),frames=[]
    const g=match(id,item),f=g.point(0)
    const offset=[0,1,4,3,6,2,7,5][id]*length
    function transform(form){
      return {pose:form.pose,x:form.x,y:-form.height,scale:form.scale/f.def.scale}
    }
    for(let i=0;i<length;i++){
      g.tick=g.frame=offset+i
      const args=[id,i/length,g.tick]
      const after=R.forms.form(...args),before=(R.legacyForms||R.forms).form(...args)
      const body={before:transform(before),after:transform(after)}
      frames.push({...probe(g,f,body),t:i,keep:true,phase:after.idle?'Stance':after.y?'Air':'Drill',air:after.y>0})
    }
    return {frames,throwTicks:0}
  }
  function capture(id,item,probe=snapshot,inspect,showTeam=false){
    if(item.kind==='routine')return routine(id,item,probe)
    const {id:key,kind,row,heavy}=item
    const preview=row===undefined?null:new R.MovePreview(id,row,[],heavy)
    const g=preview?preview.game:match(id,item),f=g.teams[0].units[item.partner?1:0]
    const frames=[],round=kind==='round'
    if(item.assist)f.assist=item.assist
    let started=false,landed=-Infinity,turned=-Infinity,throwTicks=0,partnerEnd=-1
    function sample(){
      if(f.role==='bench')return
      if(key==='turn'&&!started&&f.dir<0)turned=g.frame
      const keep=key==='turn'?g.frame-turned<6:!!selected(item,f,g)
      started||=keep
      if(!f.y&&frames.at(-1)?.air)landed=g.frame
      let label=key==='turn'&&keep?'Turn':phase(item,f,g,started)
      if(label==='Settle'&&(g.frame-landed<5||R.flightLand?.(f,g)!=null))label='Land'
      // A throw changes facing and hand position inside the impact freeze.
      // Preserve the same seven rendered samples in both takes.
      const shown=f.action?.toss&&g.freeze?R.renderCast(g).find(u=>u.id===f.id&&u.side===f.side):f
      if(shown?.grip)label=shown.grip.progress<.3?'Catch':'Throw'
      if(showTeam&&key==='trinity'&&g.teams[0].units.some(u=>u.role==='partner'))partnerEnd=frames.length
      frames.push({...probe(g,shown||f),t:round?g.tick:g.frame+throwTicks,keep,phase:label,air:f.y>0})
    }
    function step(a=0,b=0){
      if(g.tick>=480)throw Error('Unfinished motion '+f.def.name+' / '+key)
      const clock=g.frame
      if(preview)preview.step()
      else g.step(a,b)
      inspect?.(g)
      // Omit repeated renders during hit stop and cinematic cut-ins.
      // Entrances and knockouts use g.tick while the fight clock is stopped.
      if(round||g.frame!==clock)sample()
      else if(g.freeze&&f.action?.toss&&g.tick-f.action.toss.tick<7){throwTicks++;sample()}
    }
    function hold(n,buttons=0){for(let i=0;i<n;i++)step(buttons)}
    sample()
    if(preview){
      while(!preview.hold)step()
      // End on the fighter's return to stance. A projectile can outlive
      // its caster's recovery by several seconds, with no body movement.
      // Only the Rival team take follows the last partner's recovery.
      // The lead's own exposure and its solo cutoff stay independent.
      const last=Math.max(partnerEnd,frames.findLastIndex(s=>s.keep||s.air))
      frames.length=Math.min(frames.length,last+10)
    }else if(key==='intro'){
      while(g.intro)step()
      hold(9)
    }else if(key==='idle'){
      // One complete breathing cycle, including the signature gesture.
      const poses=Array.from({length:720},(_,i)=>R.idlePose(id,i))
      const period=poses.findIndex((_,n)=>n>0&&n<=360&&poses.every((v,i)=>v===poses[i%n]))
      hold((period>0?period:240)-1)
    }else{
      hold(7)
      if(kind==='movement'){
        if(key==='walk'||key==='retreat'){
          const back=key==='retreat'
          hold(Math.ceil(f.def.stride*f.def.scale/(f.def.speed*(back?.81:1)))+1,back?B.left:B.right)
        }else if(key==='turn'){
          // The other player jumps over us. Only the change of facing
          // matters to the replay, independent of any animation clocks.
          step(0,B.down);step();step(0,B.up|B.left)
          while(f.dir>0&&g.point(1).y)step(0,B.left)
          frames.splice(0,Math.max(0,frames.length-9))
          hold(5)
        }else if(key==='crouch')hold(42,B.down) // Brass takes 41 ticks to sink and breathe out.
        else if(key==='dash'||key==='backdash'){
          step(B.dash|(key==='dash'?0:B.left))
          while(f.dash)step()
        }else{
          if(key==='superJump'){step(B.down);step()}
          const taps={
            airDash:{10:B.dash},backAirDash:{10:B.left|B.dash},doubleDash:{10:B.dash,23:B.dash},
            diveDash:{10:B.dash|B.down},riseDash:{10:B.dash|B.up},
            doubleJump:{10:B.up},tripleJump:{10:B.up,20:B.up},wallSpring:{8:B.up}
          }[key]
          step(B.up)
          for(let i=1;f.y;i++)step(key==='float'?B.up:key==='fastFall'?B.down:taps?.[i])
        }
      }else if(kind==='miss'){
        miss(g,f,item,step,hold)
      }else if(kind==='response'){
        const low=key==='lowGuard',air=key==='airGuard',block=low||air||key==='guard'||key==='push'
        if(air){step(B.up,B.up);hold(4)}
        const attack=low||key==='lowHit'?B.down|B.lk:block||key==='bodyHit'?B.lp:
          key==='launch'?B.down|B.hp:key==='knockdown'?B.down|B.hk:B.hp
        const defend=block?B.left|(low?B.down:0):0
        step(defend,attack)
        while(!started&&g.point(1).action)step(defend)
        // Cancel the jab into a real medium so the victim doubles over.
        if(key==='bodyHit'){
          while(g.freeze)step()
          step(0,B.lp)
        }
        if(key==='push')step(defend|B.lp|B.hp)
        while(selected(item,f,g)||f.y)step()
      }else if(kind==='round'){
        const side=key==='ko'?0:1
        for(const u of g.teams[side].units)u.hp=u.role==='point'?1:0
        step(side?B.lp:0,side?0:B.lp)
        while(!g.done)step()
      }else if(item.partner){
        step(item.assist?B.a1:B.lp|B.lk)
        while(item.assist?f.role!=='bench':f.action||f.y)step()
      }else if(item.trial!==undefined){
        // Practice inputs include hit stop and super freezes. Feed them at
        // full rate even though the body comparison omits those repeats.
        const lesson=R.trials[id][item.trial],team=g.teams[0]
        let connected=false
        for(let t=0;!connected||f.action||f.y||f.role==='exit';t++){
          step(lesson.inputs[t])
          if(team.combo&&R.progress(team,lesson)===lesson.steps.length)connected=true
        }
      }else if(kind==='combo'){
        const next={lp:B.lp,mp:B.lk,lk:B.lk,mk:B.hp}
        step(B.lp)
        while(f.action)step(!g.freeze&&f.action.confirmed?next[f.action.m.id]:0)
      }else{
        // Start the requested normal directly so mediums can be viewed
        // alone. Both players jump for an air hit. Match handles the rest.
        if(key.startsWith('a')){step(B.up,B.up);hold(4)}
        if(key.startsWith('c'))step(B.down)
        g.start(f,f.def.normals[key]||moves[key])
        while(f.action||f.y)step()
      }
      // Leave a clean stance after even the longest landing (Hex, 11 ticks).
      if(!g.done&&f.role!=='bench')hold(kind==='movement'&&Number.isFinite(landed)?14:9)
    }
    if(!started)throw Error('Missing motion '+f.def.name+' / '+key)
    return {frames,throwTicks,best:g.teams[0].best,damage:preview?preview.damage:Math.max(...g.teams[1].units.map(u=>u.def.hp-u.hp)),winner:g.winner}
  }

  // Old checkouts have no shared source-rectangle helper. Ask Paint for
  // the atlas crop and pivot rather than maintaining another lookup table.
  function legacyCell(id,k){
    let rect
    const ctx={save(){},restore(){},translate(){},scale(){},drawImage(image,sx,sy,w,h,x,y){
      rect={image,sx,sy,w,h,px:-x,py:-y}
    }}
    const images=new Proxy({},{get:(_,key)=>key})
    new R.Paint(ctx,images).sprite(id,k,0,0)
    return rect
  }
  const cell=R.cell||legacyCell
  const sheets={sprite:'fighters',stance:'stances',walk:'travel',motion:'motion'}
  const loading=new Map()
  async function load(key,id){
    const dir=sheets[key.replace(/\d+$/,'')]
    if(!dir)throw Error('Unknown fighter atlas '+key)
    const image=new Image()
    image.src=R.asset(dir+'/'+fighters[id].name.toLowerCase()+'.png')
    await image.decode()
    return image
  }
  async function clip(id,key,withRival=false,track=false){
    const item=clips(id).find(m=>m.id===key)
    if(!item)throw Error('Unknown motion '+key)
    const pair=withRival&&item.rival,team=pair&&item.id==='trinity'
    const {frames:raw}=capture(id,item,team?ensemble:pair?paired:snapshot,undefined,team)
    // In the eight-up view each narrow column has a horizontal dolly. Retain
    // short shifts of weight. For long steps let the floor move by the
    // remainder of the original displacement. Both takes share that camera.
    const travel=track?raw.map(f=>f.x-raw[0].x):[]
    const span=track?Math.max(...travel)-Math.min(...travel):0
    const pan=travel.map(x=>span>28?Math.round(x*(1-28/span)):0)
    const frames=track?raw.map((f,i)=>({...f,x:f.x-pan[i]})):raw
    const phases=[],cells=[],sources=new Map(),images=new Map()
    // The union of *both* takes defines a single fixed aperture. Never
    // stretch a pose to fit, follow the hips or change zoom during a jump.
    let left=Infinity,right=-Infinity,top=0,bottom=0
    function include(f,id){
      const bank=cells[id]??=[],scale=fighters[id].scale
      if(pair||track){
        const radius=46*scale/(1+f.y/220)
        left=Math.min(left,f.x-radius);right=Math.max(right,f.x+radius)
      }
      for(const d of [f.before,f.after]){
        const c=bank[d.pose]??=cell(id,d.pose),s=scale*d.scale
        sources.set(c.image,id)
        const x=f.x+f.dir*d.x-(f.dir>0?c.px:c.w-c.px)*s,y=-f.y+d.y-c.py*s
        // In wider paired views exclude only the shared clear border of
        // old fixed-size sheets from the lens. The source crop stays intact.
        // No canvas pixel reads here, so this also works from a file URL.
        const border=(pair||track)&&d.pose<65?(d.pose<48?16:4):0
        const headroom=(pair||track)&&d.pose<65?(d.pose<48?26:10):0
        left=Math.min(left,x+border*s);right=Math.max(right,x+(c.w-border)*s)
        top=Math.min(top,y+headroom*s);bottom=Math.max(bottom,y+c.h*s)
      }
    }
    for(const [i,f] of frames.entries()){
      if(i===0||f.phase!==frames[i-1].phase)phases.push({frame:i,name:f.phase})
      include(f,id)
      if(f.rival)include(f.rival,f.rival.id)
      if(f.allies)for(const u of f.allies)include(u,u.id)
    }
    await Promise.all([...sources].map(async ([key,id])=>{
      if(!loading.has(key))loading.set(key,load(key,id))
      images.set(key,await loading.get(key))
    }))
    const width=Math.max(track?0:pair?280:320,Math.ceil(right-left)+16)
    const ground=Math.max(track?0:pair?156:184,Math.ceil(-top)+12),height=ground+Math.max(22,Math.ceil(bottom)+8)
    const origin=Math.round((width-left-right)*.5)
    const body=(f,after)=>after?f.after:f.before
    function shadow(ctx,f,id){
      const weight=1/(1+f.y/220)
      ctx.fillStyle='rgba(4,4,29,'+(.38*weight)+')'
      ctx.beginPath();ctx.ellipse(origin+f.x,ground+1,46*fighters[id].scale*weight,5*weight,0,0,Math.PI*2);ctx.fill()
    }
    function sprite(ctx,f,id,after){
      const d=body(f,after),c=cells[id][d.pose],s=d.scale*fighters[id].scale
      ctx.translate(Math.round(origin+f.x+d.x*f.dir),Math.round(ground-f.y+d.y));ctx.scale(s*f.dir,s)
      ctx.drawImage(images.get(c.image),c.sx,c.sy,c.w,c.h,-c.px,-c.py,c.w,c.h)
    }
    const airborne=item.kind==='movement'&&frames.filter(f=>f.air)
    const airCounts=airborne?.length?['before','after'].map(key=>new Set(airborne.map(f=>f[key].pose)).size):null
    return {length:frames.length,width,height,ground,phases,airCounts,pan,
      rival:pair?i=>fighters[frames[i].rival.id].name:null,
      partners:team?frames.find(s=>s.allies.length).allies.map(u=>fighters[u.id].name):[],
      cel(i,after){return body(frames[i],after).pose},
      draw(ctx,i,after,solo=false){
        const f=frames[i],v=!solo&&f.rival
        ctx.save()
        ctx.imageSmoothingEnabled=false
        shadow(ctx,f,id)
        if(v){
          shadow(ctx,v,v.id)
          if(f.allies){
            for(const u of f.allies){
              ctx.save()
              ctx.globalAlpha*=u.alpha
              shadow(ctx,u,u.id)
              ctx.restore()
            }
            for(const u of f.allies){
              ctx.save()
              ctx.globalAlpha*=u.alpha
              sprite(ctx,u,u.id,after)
              ctx.restore()
            }
          }
          ctx.save()
          ctx.globalAlpha*=.8
          sprite(ctx,v,v.id,after)
          ctx.restore()
        }
        sprite(ctx,f,id,after)
        ctx.restore()
      }
    }
  }
  // Use shared move IDs for locomotion and responses. The special, command,
  // hyper, assist and trial slots deliberately contain different techniques.
  // Never substitute an unrelated clip for a character-only action.
  let common
  function shared(id){
    if(!common){
      const lists=fighters.map(f=>clips(f.id))
      common=lists.map(list=>list.filter(m=>!['Move','Miss'].includes(m.group)||
        lists.every(l=>l.some(other=>other.group===m.group&&other.id===m.id))))
    }
    return common[id]
  }
  async function lineup(id,key){
    const slot=shared(id).findIndex(m=>m.id===key)
    if(slot<0)throw Error('No cast comparison for '+key)
    const members=await Promise.all(fighters.map(async f=>{
      const item=shared(f.id)[slot]
      if(item.group!==shared(id)[slot].group)throw Error('Mismatched groups for '+key)
      const take=await clip(f.id,item.id,false,true)
      return {id:f.id,name:f.name,color:f.color,item,take}
    }))
    const focus=members[id].take,repeat=key==='idle'
    const max=fn=>Math.max(...members.map(({take})=>fn(take)))
    const length=max(t=>t.length),width=max(t=>t.width),ground=max(t=>t.ground)
    const height=ground+max(t=>t.height-t.ground)
    const local=(t,take)=>repeat?t%take.length:Math.min(t,take.length-1)
    const phases=focus.phases.slice()
    if(!repeat&&focus.length<length)phases.push({frame:focus.length,name:'Done'})
    return {members,phases,length,width,ground,height,partners:[],repeat,
      trackLength:repeat?length:focus.length,
      cel(t,after){return t<focus.length||repeat?focus.cel(local(t,focus),after):null},
      drawMember(ctx,i,t,after,ghost=false){
        const take=members[i].take,at=local(t,take)
        ctx.save()
        ctx.translate(Math.round((width-take.width)/2),ground-take.ground)
        take.draw(ctx,at,after,ghost)
        ctx.restore()
        return take.pan[at]
      },
      draw(ctx,t,after,ghost=false){this.drawMember(ctx,id,t,after,ghost)}
    }
  }
  const player={clips,clip,shared,lineup}
  R.motion={capture,clips,cell,async open(){return player}}
})(globalThis.Riot)
