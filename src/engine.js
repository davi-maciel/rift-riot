'use strict'
;((R) => {
  const {fighters,moves,B}=R
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
  // Animation timestamps are rounded. A 16.6, 16.7, 16.7 ms sequence can
  // put consecutive paints either side of a tick, giving a visible 0, 2
  // stutter at a reported 60 fps. Twelve subdivisions of a game tick fit
  // 60, 90, 120, 144 and 240 Hz exactly. Carry the measuring error forward
  // and repay it once it exceeds 1 ms so other refresh rates never drift.
  class FrameClock{
    constructor(limit=6){this.units=0;this.error=0;this.limit=limit}
    step(ms){
      const elapsed=clamp(ms*.72,0,this.limit*12)
      const units=Math.round(elapsed)
      this.units+=units
      this.error+=elapsed-units
      if(Math.abs(this.error)>.72){
        this.units+=this.error
        this.error=0
      }
      const ticks=clamp(Math.floor(this.units/12),0,this.limit)
      this.units-=ticks*12
      return ticks
    }
  }
  R.FrameClock=FrameClock
  const toward=(f,side=1)=>f.dir*side>0?B.right:B.left
  const signX=bits=>Number(!!(bits&B.right))-Number(!!(bits&B.left))
  // Numpad notation always faces the opponent. This builds the same button
  // sequence for the viewer, lessons and CPU that the live buffer recognizes.
  const pairs={P:B.lp|B.hp,K:B.lk|B.hk}
  const directions=[0,B.down|B.left,B.down,B.down|B.right,B.left,0,B.right,B.up|B.left,B.up,B.up|B.right]
  function motionSequence(code,heavy=false,dir=1){
    const suffix=code.match(/[PK]+$/)[0]
    let digits=code.slice(0,-suffix.length)
    const bits=suffix.length===2?pairs[suffix[0]]:suffix==='K'?heavy?B.hk:B.lk:heavy?B.hp:B.lp
    const orient=n=>directions[dir===1?+n:+n+2*(1-(n-1)%3)]
    const result=[]
    if(digits[0]==='['){
      // Charge back from a crouch to keep the chosen spacing.
      for(let i=0;i<R.chargeFrames;i++)result.push(orient(digits[1])|B.down)
      digits=digits.slice(3)
    }
    if(digits==='22')digits='252'
    for(const digit of digits)result.push(orient(digit))
    result[result.length-1]|=bits
    return result
  }
  R.motionSequence=motionSequence
  // A neutral gap of up to three frames is legal for keyboard rolls. No
  // directions are discarded in the middle of a half circle or reversal.
  function readMotion(t,f,family,now){
    const history=t.history,kit=f.def.inputs,latest=history.at(-1)
    let end=history.length-1
    if(latest.input===5&&now-latest.at<=3)end--
    if(end<0||now-history[end].at>7)return
    const dir=history[end].input
    const test=prefix=>kit[prefix+family]
    if(dir===6&&now<=t.backCharge&&test('[4]6'))return test('[4]6')
    if(dir>=7&&now<=t.lowCharge&&test('[2]8'))return test('[2]8')
    if(dir===2&&end>=2&&history[end-1].input===5&&history[end-2].input===2&&
      now-history[end-2].at<=15&&test('22'))return test('22')
    let s=''
    // A held first direction counts right up to the release. The attack
    // still needs a fresh ending direction, checked above. An old crouch
    // therefore cannot retrigger on its own.
    for(let j=end;j>=0&&(j===end||now-history[j+1].at<=18);j--){
      const d=history[j].input
      if(d===5&&history[j+1]?.at-history[j].at<=3)continue
      s=d+s
    }
    if(/41?23?6$/.test(s)&&test('41236'))return test('41236')
    if(/63?21?4$/.test(s)&&test('63214'))return test('63214')
    // An uppercut ends on the diagonal. Walking forward into a complete
    // quarter circle must still produce a projectile.
    if(/63?23$/.test(s)&&test('623'))return test('623')
    if(/23?6$/.test(s))return test('236')
    if(/21?4$/.test(s))return test('214')
  }
  const gravity=.5, width=960, ceiling=252
  // Predict the next nine ticks without sampling individual drawings.
  // Varying the lens at cel boundaries produces a hiccup on every jump.
  function headroom(f,framing){
    const rise=Math.max(0,f.vy),n=Math.min(9,rise/gravity)
    return Math.min(ceiling,f.y+n*(rise-gravity*n*.5))+(framing?.[f.id]??122*f.def.scale)
  }
  const live=(f)=>f.hp>0
  // A small exposure clock travels with each fighter through rollback.
  // Only presentation reads this. Never gate a move on a drawing finishing.
  function motionClock(){
    return {lift:-999,land:-999,hurt:-999,low:false,down:-999,block:-999,unblock:-999,duck:-999,stand:-999,turn:-999,
      rest:-999,walk:-999,walkDir:0,dash:-999,dashDir:0,brake:-999,walking:0,dashing:false,lowStance:false}
  }
  function trackMotion(f,frame){
    const s=f.motion
    const direction=f.walk*f.dir
    // Pushback can carry the incoming backstep through the last locked
    // tick. Remember that tick without changing travel or the input queue.
    if(f.block===1&&direction)s.unblock=frame+1
    // A counter, landing or cross-up must finish before a new idle phrase.
    if(direction||f.dash||f.action||f.y||f.stun||f.fall||f.down||f.block||f.crouch||f.lock||s.turn===frame)s.rest=frame+1
    if(f.dash&&!s.dashing){
      s.dash=frame;s.dashDir=Math.sign(f.vx)*f.dir
    }
    if(direction&&direction!==s.walking){
      s.walk=frame;s.walkDir=direction
    }
    if((s.walking||s.dashing)&&!direction&&!f.dash)s.brake=frame
    if(!!f.crouch!==s.lowStance)s[f.crouch?'duck':'stand']=frame
    s.walking=direction;s.dashing=!!f.dash;s.lowStance=!!f.crouch
  }
  function member(id,side,x,assist){
    const def=fighters[id]
    return {def,id,side,x,assist:assist||def.assist,dir:side?-1:1,hp:def.hp,red:def.hp,trail:def.hp,cool:0,
      role:'bench',y:0,vx:0,vy:0,action:null,stun:0,block:0,fall:false,down:0,
      flash:0,inv:0,walk:0,stride:0,planted:true,stepAt:-60,crouch:false,jumps:0,superJump:false,wallSpring:false,rose:false,ice:0,airdash:0,dash:0,enter:0,flight:null,invThrow:0,
      shadow:[],motion:motionClock(),hurt:0,lock:0,bounce:false,exit:0,home:0}
  }
  function team(ids,side,assists,meter){
    const units=ids.map(id=>member(id,side,side?606:354,assists?.[side]?.[id]))
    units[0].role='point'
    return {units,side,meter,buttons:0,old:0,queue:[],history:[],combo:0,airHits:0,damage:0,best:0,
      recent:0,readout:0,comboTime:0,call:'',callTime:0,tagLock:0,assistLock:0,
      lastMove:null,route:[],lead:ids[0],up:0,downAt:-100,high:false,inputLog:[],throwAt:-100,resetUsed:false,launched:false,
      backSince:null,lowSince:null,backCharge:-1,lowCharge:-1,pair:null}
  }
  function makeAction(m){
    return {m,t:0,hit:false,confirmed:false,armor:m.armor||0,contacts:new Map(),target:null}
  }
  function locked(f){return f.stun||f.block||f.down||f.enter||f.lock||f.fall||!live(f)}
  function active(a){return a&&a.t>=a.m.start&&a.t<a.m.start+a.m.active}
  function tcFlank(game,f,a){
    return game.teams[f.side].units.some(u=>u!==f&&u.action?.group===a.group&&
      (u.action.m.drive||Math.abs(u.x-game.foe(f).x-f.dir*64)<76))
  }
  function standing(f){return f.y<=0 && f.vy<=0}
  function visible(f){return f.role!=='bench'}
  function hurtbox(f){
    let h=f.def.height*(f.crouch?.58:f.y>0?.84:.92)
    // The mantis and frog tuck much lower than their attack silhouettes.
    if(!f.y&&!f.action&&!f.down&&!f.stun&&!f.crouch&&!f.dash&&!f.block){
      if(f.id===1)h=105
      if(f.id===7)h=f.walk?120:110
    }
    if(f.down)h=25
    return {x:f.x,y:f.y+h/2,w:21*f.def.scale,h:h/2}
  }
  function attackbox(f,a=f.action){
    if(!active(a))return
    const m=a.m
    if(m.projectile||m.counter&&!a.reversal)return
    const reach=(m.reach+(f.def.scale-1)*(m.throw?10:58)),age=a.t-m.start
    let left=-8,right=reach,lo=f.y+m.low,hi=f.y+m.high
    // Ranges are in world units. Pixel art, replay, debug boxes, and both
    // local and remote defenders see the same moving fronts and safe lanes.
    const field=(x,w,top,base=0)=>({x,w,y:(base+top)/2,h:(top-base)/2})
    switch(m.type){
      case 'beam':left=0;right=700;break
      case 'meteor':return field(a.target,age>43?115:72,356)
      case 'caldera':return field(f.x,640,54)
      case 'prism':return field(width/2,width/2,age%20<10?173:321,age%20<10?0:52)
      case 'mirror':return field(f.x,a.reversal?614:161,a.reversal?343:152)
      case 'anvil':return field(a.target,age>21?120:87,342)
      case 'anthem':right=Math.min(670,117+age*25);lo=f.y+7;break
      case 'encore':return field(a.target,114,182)
      case 'pack':right=Math.min(675,118+age*21);break
      case 'dragon':right=Math.min(683,139+age*27);break
      case 'lotus':return field(a.target,76+age*2,Math.min(292,60+age*6))
      case 'reaper':right=Math.min(633,254+age*34);lo=0;break
      case 'gate':return field(a.target,Math.max(88,227-age*3),317)
      case 'bubble':{
        const {center,radius}=bubble(f,a)
        return field(center,radius,86+radius,Math.max(0,86-radius))
      }
    }
    if(m.target)return field(a.target,m.zone||(m.type?84:50),m.high)
    if(m.pillar||m.sweep||m.type==='spin')left=-right
    return {x:f.x+f.dir*(left+right)/2,y:(lo+hi)/2,w:(right-left)/2,h:(hi-lo)/2}
  }
  function bubble(f,a){
    const t=Math.max(0,a.t-a.m.start)
    return {center:clamp(f.x+f.dir*(111+Math.min(t,31)*5),32,width-32),
      radius:Math.min(411,47+t*3+Math.max(0,t-41)*10)}
  }
  R.bubble=bubble
  const touch=(a,b)=>a&&b&&Math.abs(a.x-b.x)<=a.w+b.w&&Math.abs(a.y-b.y)<=a.h+b.h
  // The scenery follows simulation time, including hit stop. It never reads
  // the match RNG. Big exchanges bring the next location closer, smoothly.
  class Scene{
    constructor(stage){
      this.stage=stage;this.age=0;this.bonus=0;this.goal=0;this.pulse=0;this.best=0;this.entered=null
      this.secret=this.superAt=this.koAt=this.hitAt=-9999
      this.pan=0;this.hits=0;this.firstDown=null;this.encore=null;this.pace=0;this.alert=0
    }
    step(tick){
      // Combat earns travel time. Spend it mostly on the approach and in
      // open stretches. Keep a long shot through the crossing so a hyper
      // cannot suddenly double the speed of the passing scenery.
      const left=this.goal-this.bonus
      if(left>0){
        const [start,end]=R.shifts[this.stage]
        // Brake on the ease-in and pick up speed on the ease-out. Shifts
        // are fastest in the middle, where the rate is capped at 1.4×.
        const shoulder=Math.min(1.7,(end-start)*.21)
        const road=clamp((Math.max(start-this.age,this.age-end)+shoulder)/2.6,0,1)
        const limit=.4+.76*road*road*(3-2*road),accel=.018
        // Sum the remaining n steps of a discrete braking ramp. Rounding
        // the count up and sharing the fraction avoids a last-tick snap.
        const n=Math.max(1,Math.ceil(Math.sqrt(2*left/accel+.25)-.5))
        const brake=left/n+(n-1)*accel*.5
        const next=clamp(limit,this.pace-accel,this.pace+accel)
        this.pace=Math.min(brake,next)
        this.bonus=n===1?this.goal:this.bonus+this.pace
      }else this.pace=0
      this.age=(tick+this.bonus)/60
      if(this.entered===null&&this.age>=R.crossing[this.stage])this.entered=tick
      // Hold the first destination long enough to see it even after a very
      // early knockout. Tour, practice and stalemates use a timed fallback.
      const due=this.firstDown===null?R.encoreAt*60:this.firstDown+69
      if(this.encore===null&&this.age>=R.shifts[this.stage][1]+6&&tick>=due)this.encore=tick
      // Scenery that reacts biologically takes a few ticks to register
      // an impact. Follow the strongest cue so a second hit cannot reset
      // a reaction halfway through. Instant hit sparks keep their timing.
      const stimulus=Math.max(this.pulse,tick-this.superAt<29?1:0)
      this.alert+=clamp(Math.min(1,stimulus)-this.alert,-.039,.105)
      this.pulse*=.91
    }
    react(tick,e){
      const hit=e.combo>0,special=e.type==='team'||e.type==='hyper',ko=e.type==='ko'||e.type==='down'
      if(hit){
        this.hits++;this.best=Math.max(this.best,e.combo)
        this.hitAt=tick;this.pan=e.pan
      }
      if(special)this.superAt=tick
      if(ko)this.koAt=tick
      if(e.type==='down'&&this.firstDown===null){
        this.firstDown=tick
        // Collision follows the clock on this same tick. A knockout on
        // the fallback cue still earns the whole handoff to the next
        // fighter. Once the finale has moved, never wind it back.
        if(this.encore===tick)this.encore=null
      }
      const force=ko?1.4:special||e.type==='burst'||e.type==='wall'?1:hit?e.combo>=5?.69:.42:0
      if(force){
        this.pulse=Math.max(this.pulse,force)
        this.goal=Math.min(this.goal+(ko?160:special?72:hit?7:24),780)
      }
      if(tick-this.secret<900)return
      const s=this.stage
      if(s===0&&e.combo>=6||s===1&&special||s===2&&e.type==='tag'&&!e.incoming||
         s===3&&e.type==='jump'&&e.high||s===4&&e.type==='assist'||s===5&&special||
         s===6&&(e.type==='wall'||e.combo>=8)||s===7&&e.combo>=7)this.secret=tick
    }
  }
  class Match{
    constructor({p1=[0,1,2],p2=[4,3,5],stage=0,training=false,skip=false,seed=1234,assists,seconds=99,startingMeter=1}={}){
      this.stage=stage;this.scene=new Scene(stage)
      this.seed=seed>>>0
      this.training=training
      const meter=training?5:startingMeter
      this.teams=[team(p1,0,assists,meter),team(p2,1,assists,meter)]
      // A stopped clock remains distinct from time up (0). Untimed
      // matches still have normal damage, meter, knockouts and scoring.
      this.clock=seconds===0?-1:seconds*60
      this.frame=0;this.tick=0;this.intro=skip||training?0:102
      this.freeze=0;this.cinema=null;this.ko=0;this.winner=null;this.done=false
      this.shots=[];this.fx=[];this.sounds=[];this.clinch=null
      this.shake=0;this.light=0;this.first=true
      this.camera={x:480,track:480,y:0,zoom:1}
    }
    random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296}
    point(side){return this.teams[side].units[0]}
    foe(f){return this.point(1-f.side)}
    cast(){return this.teams.flatMap(t=>t.units.filter(visible))}
    // Send snapshots, never mutable fighter references. Playback may happen
    // later in the frame, or in the offline renderer after the whole bout.
    sound(type,f,detail){
      const pan=f?clamp((f.x-this.camera.x)*this.camera.zoom/320,-1,1):0
      const cue={type,pan,...(f?{id:f.id,side:f.side}:null),...detail}
      this.scene.react(this.tick,cue)
      this.sounds.push(cue)
    }
    effect(kind,x,y,color,dir=1,life=18,size=1){
      this.fx.push({kind,x,y,color,dir,life,size,age:0,seed:(this.tick*7+this.fx.length*79)%191})
    }
    call(t,msg,time=55){t.call=msg;t.callTime=time}
    meter(t,n){t.meter=clamp(t.meter+n,0,5)}
    // Record direction changes separately. Button edges and jump requests survive hit stop.
    capture(t,b){
      const f=t.units[0],press=b&~t.buttons,dir=signX(b),old=signX(t.buttons)
      t.old=t.buttons;t.buttons=b
      if(b!==t.old&&b){
        t.inputLog.unshift({b,at:this.tick})
        t.inputLog.length=Math.min(7,t.inputLog.length)
      }
      const down=!!(b&B.down),input=5+dir*f.dir+(down?-3:b&B.up?3:0)
      const now=this.frame,hist=t.history.filter((_,i,h)=>i===h.length-1||now-h[i+1].at<25)
      const last=hist[hist.length-1]
      if(!last||input!==last.input)hist.push({input,at:this.frame})
      t.history=hist
      // Keep both charges during down-back. Count simulation frames so
      // hyper pauses and hit stop never grant a free charge.
      if(dir*f.dir===-1)t.backSince??=now
      else if(t.backSince!==null){
        if(now-t.backSince>=R.chargeFrames)t.backCharge=now+8
        t.backSince=null
      }
      if(down)t.lowSince??=now
      else if(t.lowSince!==null){
        if(now-t.lowSince>=R.chargeFrames)t.lowCharge=now+8
        t.lowSince=null
      }
      const add=(key,ttl=9)=>t.queue.push({key,b,ttl})
      if(standing(f)&&down&&!this.cinema&&!locked(f))t.downAt=this.frame
      if(press&B.up){
        t.up=10;t.high=standing(f)&&!down&&this.frame-t.downAt<=8
      }
      // Resolve rolls before dash. A punch pair after a quarter circle
      // means a super. Staggered face buttons get one frame of leniency.
      const family=press&pairs.P?'P':press&pairs.K?'K':null
      const both=family&&(b&pairs[family])===pairs[family]
      const chord=both&&t.pair?.family===family?t.pair.id:null
      if(t.pair){
        if(!chord)t.queue.push(t.pair.req)
        t.pair=null
      }
      const motion=(id,heavy=false)=>({key:'motion',b,id,heavy,ttl:moves[id].cost?13:11})
      if(both){
        const id=chord||readMotion(t,f,family+family,now)
        t.queue=t.queue.filter(q=>q.key!=='lp'&&q.key!=='hp'&&q.key!=='lk'&&q.key!=='hk')
        if(id){
          t.queue.push(motion(id));t.history=[]
        }else if(family==='P')add('dash',7)
        else if(standing(f)){t.up=10;t.high=true}
        return
      }
      if((press&(B.lp|B.lk))===(B.lp|B.lk)){add('tag1');return}
      if((press&(B.hp|B.hk))===(B.hp|B.hk)){add('tag2');return}
      if(dir&&dir!==old&&hist.slice(-3,-2).some(e=>e.input===input&&now-e.at<12)&&!down&&last?.input===5)add('dash',5)
      if(press&B.dash)add('dash',6)
      if(press&(B.a1|B.a2)){
        if((b&B.a1)&&(b&B.a2)){
          t.queue=t.queue.filter(q=>q.key!=='a1'&&q.key!=='a2')
          add(down&&!f.stun?'hyper':'both')
        }else add(press&B.a1?'a1':'a2')
      }
      if(press&B.hyper)add('hyper',13)
      else if(press&B.grab){add('grab');t.throwAt=this.frame}
      else if(press&B.skill)add('skill',11)
      else for(const key of ['hp','hk','lp','lk']){
        if(!(press&B[key]))continue
        const id=readMotion(t,f,family,now)
        const req=id?motion(id,key[0]==='h'):{key,b,ttl:9}
        if(id==='booster')t.up=0
        if(id){t.backCharge=t.lowCharge=-1}
        const hyper=readMotion(t,f,family+family,now)
        if(hyper)t.pair={req,family,id:hyper}
        else t.queue.push(req)
        break
      }
      if(t.queue.length>6)t.queue.shift()
    }
    resolve(f,req){
      const {key,b}=req,def=f.def,low=b&B.down
      if(key==='grab')return f.y>0?moves.airgrab:moves.grab
      if(key==='both')return moves.snap
      if(key==='motion'){
        // A buffered action belongs to the fighter who entered it. A tag
        // during hit stop can change the lead before this request is due.
        if(!def.skills.includes(req.id)&&!def.hypers.includes(req.id))return
        return req.heavy?R.heavies[req.id]:moves[req.id]
      }
      if(key==='hyper')return moves[low&&this.teams[f.side].units.filter(live).length>1?'trinity':
        def.hypers[low?0:b&toward(f)?1:b&toward(f,-1)?2:0]]
      if(key==='skill')return moves[def.skills[low?2:b&toward(f)?1:b&toward(f,-1)?3:0]]
      if(key==='hp'&&b&toward(f)&&!low&&!f.y)return moves[def.command]
      const prefix=f.y>0?'a':low?'c':''
      const medium=f.action?.hit&&f.action.m.id===prefix+key&&(key==='lp'||key==='lk')
      return def.normals[prefix+(medium?'m'+key[1]:key)]
    }
    canStart(t,f,m){
      if(!m||locked(f)||m.cost&&t.meter<(m.id==='trinity'?t.units.filter(live).length:m.cost))return false
      if(m.airOnly&&!f.y)return false
      // An aerial chain can end in a rising special. It cannot reset its
      // own climb at the ceiling, even when an assist prolongs hit stop.
      if(m.rise&&f.rose&&f.y>0)return false
      if((m.throw&&!m.airThrow||m.pillar||m.leap||m.counter||m.grounded)&&f.y>0)return false
      if(m.snap&&(t.meter<1||!this.teams[1-t.side].units.slice(1).some(u=>live(u)&&u.role==='bench')))return false
      if(m.cost===3&&t.units.some(u=>live(u)&&u!==f&&u.role!=='bench'))return false
      const a=f.action
      if(!a)return true
      if(!a.hit||m.throw||a.m.throw)return false
      if(a.m.id==='spin'&&m.id==='wheel'&&a.confirmed)return true
      if(m.rank===6)return a.m.rank<6
      if(m.rank===5)return a.m.rank<5
      return m.rank>a.m.rank&&a.m.rank<5
    }
    start(f,m){
      const t=this.teams[f.side],o=this.foe(f)
      const a=f.action=makeAction(m)
      f.walk=0;f.dash=0;f.crouch=/^c[lmh][pk]$/.test(m.id)||m.id==='cmd1'||m.id==='glide'
      if(f.y>0){f.vx*=.55; f.vy=Math.max(f.vy,-2)}
      else f.vx=0
      if(m.leap)f.vy=m.leap
      if(m.snap)this.meter(t,-1)
      if(m.inv)f.inv=Math.max(f.inv,m.inv)
      if(m.target)a.target=f.x+f.dir*clamp((o.x-f.x)*f.dir,45,m.target)
      if(m.type==='pinball'){a.base=f.y;a.origin=f.x}
      if(m.phase)f.inv=Math.max(f.inv,m.phase+m.start)
      if(f.role==='point'){
        t.lastMove=m;t.history=[]
        if(!t.combo){t.route=[];t.lead=f.id}
      }
      if(f.role==='point'&&m.id!=='tag')this.sound('attack',f,{move:m.id})
      if(m.cost){
        this.meter(t,-(m.id==='trinity'?t.units.filter(live).length:m.cost))
        this.cinema={side:f.side,id:f.id,m,left:m.cost===3?57:36}
        this.sound(m.cost===3?'team':'hyper',f,{move:m.id})
        this.light=5
        f.vy=0;f.vx=0
        if(m.cost===3)this.ensemble(t,f)
      }else if(m.rank===5&&f.role==='point'&&m.id!=='tag')this.call(t,m.name,43)
    }
    // One cinematic and one purchase. Every participant then runs the very
    // same action, collision and sound code as a solo signature.
    ensemble(t,lead){
      const group={listed:false},o=this.foe(lead)
      const liveTeam=t.units.filter(live),distance=Math.abs(lead.x-o.x)
      const melee=liveTeam.filter(f=>moves[f.def.hyper].drive)
      const ranged=liveTeam.filter(f=>!moves[f.def.hyper].drive)
      // Use the far side only when there really is room for the pincer.
      // A distant opponent can still evade a short-ranged teammate.
      const near=lead.dir===1?o.x-32:width-32-o.x
      const far=width-64-near,split=distance<208&&far>=148
      const flank=split?(melee.length>1?melee.at(-1):ranged.length>1?ranged.at(-1):undefined):null
      // When trapped against our own wall there is no room behind us.
      // Enter both partners from the open side and fan out by attack type.
      const reverse=f=>f!==lead&&split&&(near<182||f===flank)
      liveTeam.forEach((f,slot)=>{
        const m=moves[f.def.hyper],a=makeAction(m),close=m.drive>0
        const opposite=reverse(f),line=(close?melee:ranged).filter(u=>reverse(u)===opposite)
        const lane=line.indexOf(f)
        if(slot){
          const dir=opposite?-lead.dir:lead.dir
          const gap=close?106+38*lane:165+84*lane
          const offset=opposite?Math.min(gap,far-23):Math.max(distance+slot*38,gap)
          const x=clamp(o.x-dir*offset,32,width-32)
          const height=close?[0,58,110][lane]:lane*55
          const y=Math.min(ceiling,lead.y+height)
          Object.assign(f,{role:'partner',dir,x,y,walk:0,crouch:false,vx:0,vy:0})
        }else if(!close&&melee.length&&near>=182&&distance<165){
          a.space=clamp(o.x-f.dir*173,32,width-32)
        }
        f.action=a;f.inv=Math.max(f.inv,m.inv+slot*9)
        a.group=group;a.slot=slot;a.t=-slot*9;f.home=slot?f.dir:0
        // Two allies can strike from one side without hiding each other.
        // Leave room for the tiger's 68-pixel pounce above the low attacker.
        a.stop=close?[81,123,76][lane]:0
        if(m.target)a.target=f.x+f.dir*clamp((o.x-f.x)*f.dir,45,m.target)
      })
      t.assistLock=96
    }
    jump(t,f,chase=false){
      const fromFloor=standing(f)
      f.motion.lift=this.frame
      const high=fromFloor&&(chase||t.high)
      const spring=!fromFloor&&f.id===4
      f.dir=this.foe(f).x>=f.x?1:-1
      if(chase){
        const o=this.foe(f)
        f.vx=clamp((o.x-f.x-f.dir*73)/12+o.vx,-6,6)
        f.vy=Math.max(9,o.vy+1.6+o.y*.026)
        this.call(t,'Air chase!')
      }else{
        f.vy=high?15.1:fromFloor?10:spring?11:f.id===7?8.4:9
        f.vx=spring?(f.x<width/2?7:-7):signX(t.buttons)*(high?5.75:4)
        if(high)this.call(t,'Super jump!',31)
        if(spring){this.call(t,'Wall spring!',27);f.wallSpring=true}
      }
      f.superJump=high;f.jumps++;f.action=null;f.crouch=false;f.walk=0;f.dash=0
      t.up=0;t.high=false;t.downAt=-100
      if(high)this.effect('lift',f.x,f.y,f.def.color,f.dir,20,1.35)
      this.sound('jump',f,{high,air:!fromFloor})
      this.effect('dust',f.x,f.y,'#fff6e0',-f.dir,17,high?1.6:1)
    }
    partner(t,slot,tag){
      const f=t.units[0],u=t.units[slot],a=f.action
      if(!u||!live(u)||u.cool>0||u.role!=='bench'||locked(f)||t.units.some(o=>o.role==='assist'||o.role==='partner'))return false
      if(tag){
        if(t.tagLock)return false
        const relay=a?.m.cost===1&&!a.group&&a.confirmed&&t.meter>=1
        if(a&&!a.confirmed||a?.m.cost&&!relay||f.y>0&&!a)return false
        f.role='exit';f.exit=16;f.action=null;f.inv=16;f.cool=170
        t.units[slot]=f;t.units[0]=u;t.tagLock=142
        Object.assign(u,{role:'point',x:clamp(f.x-f.dir*(relay?10:63),32,width-32),y:f.y,dir:f.dir,vy:0,vx:0,inv:relay?15:8,jumps:f.jumps,superJump:f.superJump})
        this.start(u,moves[relay?u.def.hyper:'tag'])
        t.up=0;this.call(t,relay?'Hyper relay!':'Switch!')
      }else{
        if(t.assistLock||a?.m.cost)return false
        // The camera can see beyond either wall during a high jump. Travel
        // through that space before the arena's normal collision clamps apply.
        const x=this.wing(u,f.dir),end=clamp(f.x+f.dir*18,32,width-32)
        const n=clamp(Math.round(Math.abs(x-end)/23),12,26)
        Object.assign(u,{role:'assist',x,y:42,vx:0,vy:0,inv:n,dir:f.dir,enter:n+1,
          flight:{from:x,to:end,age:-1,n}})
        u.home=f.dir
        t.assistLock=70
        this.call(t,u.def.name+' assist!')
      }
      this.sound(tag?'tag':'assist',u,{relay:!!u.action?.m.cost})
      if(tag)this.effect('dust',u.x,u.y,u.def.color,u.dir,14)
      return true
    }
    wing(f,dir){
      const {x,zoom}=this.camera.entry||this.camera
      return x-dir*(348/zoom+147*f.def.scale)
    }
    leave(f){
      const dir=f.home||f.dir,to=this.wing(f,dir)
      const n=clamp(Math.round(Math.abs(f.x-to)/26),12,27)
      Object.assign(f,{role:'exit',flight:{from:f.x,y:f.y,age:0,n},dir,exit:n,inv:n,vx:0,vy:0,action:null})
      this.effect('dust',f.x,f.y,f.def.color,-dir,14)
    }
    transit(f){
      const path=f.flight,leaving=f.role==='exit'
      // The first rendered frame is still entirely off screen. The return
      // path follows the live edge if the camera widens during the hop.
      const u=Math.min(1,++path.age/path.n),arc=4*u*(1-u)
      if(leaving){
        f.x=path.from+(this.wing(f,f.dir)-path.from)*u
        f.y=path.y+48*u+57*arc
        if(--f.exit===0)this.retreat(f)
      }else{
        f.x=path.from+(path.to-path.from)*u
        f.y=42*(1-u)+arc*(95-f.def.scale*34)
        f.inv=2
        if(--f.enter===0){
          f.flight=null;f.inv=0;f.dir=this.foe(f).x>=f.x?1:-1
          this.start(f,moves[f.assist])
          this.effect('dust',f.x,0,f.def.color,-f.dir,16,1.12)
        }
      }
    }
    control(t){
      let f=t.units[0]
      const a=f.action,dir=signX(t.buttons)
      if(f.stun&&!f.down&&t.meter>=2&&t.queue.some(q=>q.key==='both')&&!this.foe(f).action?.m.cost){
        this.meter(t,-2)
        t.queue=[];f.stun=0;f.fall=f.bounce=false;f.inv=27;f.lock=12
        f.vy=6.2;f.vx=-f.dir*3
        for(const o of this.cast())if(o.side!==t.side&&Math.abs(o.x-f.x)<166&&o.role!=='exit'){
          o.action=null;o.stun=17;o.vx=(o.x>=f.x?1:-1)*11;o.vy=5
          o.motion.hurt=this.frame;o.motion.low=false
        }
        this.shots=this.shots.filter(s=>s.f.side===t.side)
        this.effect('burst',f.x,f.y+67,f.def.color,f.dir,18,2.25)
        this.effect('ring',f.x,f.y+67,'#fffbde',f.dir,20,3)
        this.sound('burst',f);this.call(t,'Burst!');this.freeze=6;this.shake=8;return
      }
      // One push per block. The three recovery ticks of the push itself
      // aren't another block, and the shock cannot move a distant shooter.
      if(f.block&&!f.inv&&t.queue.some(q=>q.key==='dash')){
        for(const o of this.cast())if(o.side!==t.side&&!o.flight&&Math.abs(o.x-f.x)<182)
          o.vx=(o.x>=f.x?1:-1)*14
        f.block=3;f.inv=9;t.queue=[]
        this.call(t,'Push block!');this.sound('push',f)
        this.effect('guard',f.x+f.dir*36,f.y+72,'#7dfeff',f.dir,18,2)
        return
      }
      // A blocked strike can be answered by switching straight into the
      // chosen partner's support move. A failed counter costs nothing.
      if(f.block&&t.meter>=1&&!t.tagLock&&!f.y){
        const req=t.queue.find(q=>q.key==='a1'||q.key==='a2'),slot=Number(req?.key[1]),u=t.units[slot]
        if(u&&live(u)&&!u.cool&&u.role==='bench'&&!t.units.some(v=>v.role==='assist'||v.role==='partner')){
          this.meter(t,-1);this.leave(f);f.block=0;f.cool=170
          t.units[slot]=f;t.units[0]=u;t.tagLock=142;t.up=0;t.queue=[]
          Object.assign(u,{role:'point',x:f.x,y:0,dir:f.dir,inv:14})
          this.start(u,moves[u.assist])
          this.sound('tag',u);this.call(t,'Guard counter!');return
        }
      }
      if(locked(f))return
      if(!a&&!f.dash){
        const dir=f.x<=this.foe(f).x?1:-1
        if(dir!==f.dir&&!f.y)f.motion.turn=this.frame
        f.dir=dir
      }
      if(a?.m.launch&&a.confirmed&&a.t<a.m.start+12&&t.up){
        this.jump(t,f,true);return
      }
      for(let i=0;i<t.queue.length;i++){
        const req=t.queue[i]
        if(/^(a|tag)[12]$/.test(req.key)){
          if(this.partner(t,Number(req.key.at(-1)),req.key.startsWith('tag')||!!(req.b&B.down))){
            t.queue.splice(i,1);return
          }
          continue
        }
        if(req.key==='dash'){
          // Spend one bar to link another series, once per combo.
          if(a?.confirmed&&a.m.rank<=5&&!a.m.throw&&!a.m.snap&&!t.resetUsed&&t.meter>=1){
            this.meter(t,-1);t.resetUsed=true;f.action=null;f.dash=7
            f.vx=(signX(req.b)||f.dir)*6.6;f.vy=0
            this.effect('ring',f.x,f.y+60,f.def.color,f.dir,18,2.2)
            this.call(t,'Rush cancel!');this.sound('cancel',f);t.queue.splice(i,1);return
          }
          if(!a&&!f.dash&&(!f.y||f.airdash<f.def.dashes)){
            const airborne=f.y>0,steer=airborne&&f.def.glide
            const vertical=steer?Number(!!(req.b&B.up))-Number(!!(req.b&B.down)):0
            const horizontal=signX(req.b)||(vertical?0:f.dir)
            const speed=(f.def.speed+5.4)*(horizontal&&vertical?.707:1)
            if(airborne){f.airdash++;t.up=0}
            f.dash=airborne&&f.id===2?7:11
            f.vx=horizontal*speed;f.vy=vertical*speed
            if(airborne&&f.id===0&&req.b&B.down)f.vy=-6
            f.crouch=false;f.walk=0
            this.effect('dust',f.x,f.y,'#fff',-Math.sign(f.vx))
            this.sound('dash',f,{air:!!f.y});t.queue.splice(i,1);return
          }
          continue
        }
        const m=this.resolve(f,req)
        if(this.canStart(t,f,m)){
          t.queue.splice(i,1);this.start(f,m)
          if(m.snap)f.action.slot=req.b&toward(f,-1)?2:1
          return
        }
      }
      if(a)return
      if(t.up&&!f.dash){
        const wall=f.id===4&&!f.wallSpring&&(f.x<52||f.x>width-52)
        if(standing(f)||f.jumps>0&&!f.superJump&&f.y<181&&(f.jumps<f.def.jumps||wall)){
          this.jump(t,f);return
        }
        // An extra tap cannot relaunch a super jump when it touches down.
        if(f.superJump)t.up=0
      }
      if(f.dash)return
      f.crouch=!f.y&&!!(t.buttons&B.down)
      if(!f.y){
        f.walk=f.crouch||t.guardOnly?0:dir
        f.vx=f.walk*f.def.speed*(dir===f.dir?1:.81)
      }else{
        const cap=f.superJump?6.35:5
        if(dir)f.vx=clamp(f.vx+(f.superJump?.39:.22)*dir,-cap,cap)
        if(f.id===2&&(t.buttons&B.down)&&f.vy<0)f.vy=Math.max(-14,f.vy-1.75)
        if((f.def.glide||f.id===5)&&t.buttons&B.up&&f.vy<0)f.vy=Math.max(f.vy,f.id===6?-1.35:-2.45)
      }
    }
    travel(f,before){
      const dx=(f.x-before)*f.dir
      if(!f.walk||f.action||f.y||f.dash||Math.abs(dx)<.02||Math.sign(dx)!==f.walk*f.dir){
        f.walk=0;f.planted=true;return
      }
      const phase=f.stride
      const next=phase+dx/(f.def.stride*f.def.scale)
      f.stride=(next%1+1)%1
      // Contact cels are 0 and 4 in either direction. Do not retrigger a
      // footstep by rapidly changing direction on the same heel plant.
      const heel=Math.round(f.stride*walkCount)%4===0
      const beforeHeel=Math.round(phase*walkCount)%4===0
      if(!f.def.glide&&heel&&(f.planted||!beforeHeel)&&this.frame-f.stepAt>7){
        this.sound('step',f);f.stepAt=this.frame
      }
      f.planted=false
    }
    fire(f,a){
      const m=a.m
      const shot={...makeAction(m),f,dir:f.dir,x:clamp(f.x+f.dir*(m.offset||52),8,width-8),y:f.y+(m.altitude??(m.style==='disc'?62:69)),
        life:m.lifetime||123,age:0,dead:false,vx:m.speed*f.dir,source:a,w:m.radius,h:m.radius}
      if(m.skip){shot.vy=-3.4;shot.gravity=.23}
      if(m.spread)shot.vy=[0,1.2,-1.2][(a.t-m.start)/m.interval]||0
      if(m.angle){
        shot.vy=m.angle+(m.fan||0)*((a.t-m.start)/m.interval-(m.volley-1)*.5||0)
        shot.gravity=m.gravity
      }
      // Only one waiting snare per caster can be armed at a time.
      if(m.arm)for(const s of this.shots)if(s.m.id===m.id&&s.f===f)s.dead=true
      this.shots.push(shot)
      this.sound('technique',f,{move:m.id,heavy:!!m.heavy,volley:Math.max(0,(a.t-m.start)/m.interval)})
    }
    act(f){
      const a=f.action,m=a.m,age=++a.t-m.start,o=this.foe(f)
      if(a.space!==undefined&&age<0)f.x+=(a.space-f.x)/-age
      if(a.group&&a.slot&&m.drive&&age<0){
        // Close the gap during the wind-up, maintaining distinct lanes for
        // partners that need to make physical contact.
        f.vx=f.dir*clamp((o.x-f.x)*f.dir-a.stop,0,m.drive)
      }
      if(a.t<0)return
      if(age>=0&&age<m.active){
        if(m.type==='thunder')a.target+=clamp(o.x-a.target,-3,3)
        if(m.type==='meteor'&&age%m.interval===5)a.target+=clamp(o.x-a.target,-74,74)
        if(m.type==='encore')a.target+=clamp(o.x-a.target,-1.8,1.8)
        if(m.type==='gate'&&!o.down&&!o.inv&&Math.abs(o.x-a.target)<248)
          o.x+=clamp((a.target-o.x)*.13,-6,6)
        if(m.type==='pinball'&&a.confirmed){
          // Seven rebounds. Travel through the intervening arc rather than
          // disappearing at one side and reappearing at the other.
          const k=(age-a.first)%9
          const arc=clamp(k*(9-k)*6,0,125)
          f.y=clamp(o.y+arc,0,ceiling)
          if(k===5&&o.x>109&&o.x<width-109)f.dir*=-1
          f.x=clamp(o.x-f.dir*(58+arc*.43),32,width-32)
        }
        if(m.type==='vortex'&&!o.inv&&!o.down&&Math.abs(o.x-a.target)<180){
          o.x+=clamp((a.target-o.x)*.09,-4,4)
        }
        if(m.type==='pounce'){
          if(age===0)a.base=f.y
          // Keep browser-specific last bits of sin() out of hit detection.
          const arc=Math.round(68e8*Math.sin(Math.PI*age/(m.active-1)))/1e8
          f.y=Math.min(ceiling,a.base+arc)
        }
      }
      if(a.t>=m.total){f.action=null;f.vx*=.35;return}
      if(age<0){
        if(m.step||m.retreat)f.vx=f.dir*(m.step||-m.retreat)
        if(m.rank>=5&&!m.throw&&a.t%3===0)this.effect('charge',f.x+f.dir*4,f.y+65,f.def.color,f.dir,10)
      }
      if(age===0){
        if(m.warp){
          this.effect(f.id===1?'frost':'phase',f.x,f.y+61,f.def.color,f.dir,17)
          f.x=clamp(o.x+f.dir*(m.warpGap||58),34,width-34);f.dir=o.x>=f.x?1:-1
        }
        if(m.rise){f.vy=m.rise;f.rose=true}
        if(m.dive)f.vy=-m.dive
        if(!m.projectile){
          if(m.style||m.id===f.def.command)this.sound('technique',f,{move:m.id,heavy:!!m.heavy,group:!!a.group})
          else this.sound(m.rank>=3?'swingHeavy':'swing',f,{kick:m.id.endsWith('k')})
        }
        if(m.rank>=5)this.effect('dust',f.x,f.y,f.def.color,-f.dir,15,1.35)
      }
      if(m.projectile&&age>=0&&age%m.interval===0&&age/m.interval<(m.volley||1))this.fire(f,a)
      if(active(a)&&m.drive){
        const dist=(o.x-f.x)*f.dir
        if(m.type==='pinball'&&a.confirmed)f.vx=0
        else if(m.phase&&age<m.phase)f.vx=f.dir*m.drive
        else if(m.phase&&age===m.phase){f.dir=f.x<o.x?1:-1;f.vx=0}
        else if(a.group){
          const stop=a.stop
          f.vx=f.dir*clamp(dist-stop,0,m.drive)
        }else f.vx=f.dir*(dist>64?Math.min(m.drive,dist-54):dist<0?m.drive:Math.min(m.drive,1.4))
        if(m.type==='blitz'&&a.confirmed&&(!a.group||!tcFlank(this,f,a))&&age%8===7&&o.x>100&&o.x<width-100){
          this.effect('frost',f.x,f.y+62,f.def.color,f.dir,12)
          f.x=o.x+f.dir*64;f.dir*=-1;f.vx=0
        }
      }else if(age>=0&&!m.leap)f.vx*=.67
      if(m.cost&&age>=0&&age<m.active&&age%4===0){
        this.shake=Math.max(this.shake,2)

      }
    }
    retreat(f){
      const saved={hp:f.hp,red:f.red,trail:f.trail,cool:Math.max(f.cool,165)}
      Object.assign(f,member(f.id,f.side,f.x,f.assist),saved)
    }
    advance(f){
      if(f.flight){this.transit(f);return}
      if(f.role==='exit'){this.leave(f);return}
      for(const key of ['flash','inv','invThrow','lock','ice'])if(f[key]>0)f[key]--
      if(f.down>0){
        if((f.role==='assist'||f.role==='partner')&&!live(f)&&f.down<=140){this.retreat(f);return}
        if(--f.down===0&&live(f)){
          f.inv=10;f.invThrow=18;f.lock=4;f.stun=0;f.fall=false
          this.effect('dust',f.x,0,'#fff',-f.dir)
        }
        return
      }
      if(f.stun||f.block||!live(f)){
        if(f.stun>0)f.stun--
        if(f.block>0)f.block--
        f.vx*=f.y>0?.973:.81
      }else if(f.enter){
        f.vx=f.dir*5
        f.enter--
      }else if(f.action)this.act(f)
      else if(f.dash){if(--f.dash===0)f.vx*=.35}
      else if((f.role==='assist'||f.role==='partner')&&standing(f)){
        this.leave(f);return
      }
      f.x+=f.vx
      if(f.x<32||f.x>width-32){
        if(f.bounce&&f.y>0){
          f.vx*=-.82;f.vy=6.5;f.stun=24;f.bounce=false
          this.shake=7;this.sound('wall',f);this.call(this.teams[1-f.side],'Wall bounce!')
          this.effect('hit',f.x,f.y+72,'#ffcd21',Math.sign(f.vx),18,1.5)
        }
        f.x=clamp(f.x,32,width-32)
      }
      const float=f.action?.m.cost&&f.action.t<f.action.m.start+f.action.m.active
      if(!float&&(f.y>0||f.vy>0||f.fall)){
        f.y+=f.vy;if(!f.dash)f.vy-=gravity
        if(f.y>=ceiling){f.y=ceiling;f.vy=Math.min(0,f.vy)}
        if(f.y<=0){
          f.motion.land=this.frame
          f.y=f.vy=f.airdash=f.jumps=f.dash=0
          f.superJump=f.wallSpring=f.rose=false
          this.effect('dust',f.x,0,'#fff1dd',-f.dir,15,f.fall?1.65:.75)
          if(f.action?.m.dive){
            const a=f.action
            // Resolve the landing slice before starting the recovery.
            a.t=a.m.start+a.m.active-1;f.vx*=.35
          }
          if(f.fall||!live(f)){
            f.motion.down=this.frame
            f.down=live(f)?23:160;f.stun=0;f.fall=f.bounce=false
            f.vx=0;this.shake=4;this.sound('land',f,{hard:true})
          }else{
            this.sound('land',f)
            if(f.action?.m.id.startsWith('a')&&f.action.m.rank<5){f.action=null;f.lock=3}
            if(f.stun){f.stun=0;f.inv=6}
          }
        }
      }
    }
    moveShots(){
      for(const s of this.shots){
        s.x+=s.vx;s.age++;s.t++
        if(s.vy!==undefined){
          s.y+=s.vy;s.vy-=s.gravity||0
          if(s.m.skip&&s.y<s.h){s.y=s.h;s.vy=4.2}
          if(s.m.groundBurst&&s.y<=s.h){
            s.y=25;s.vy=undefined;s.vx=0;s.w=91;s.h=45;s.burst=s.age
            s.life=18;this.effect('ring',s.x,s.y,s.f.def.color,s.dir,17,1.5)
          }else if(s.y<0)s.dead=true
        }
        const wall=this.foe(s.f)
        if(wall.action?.m.barrier&&active(wall.action)&&touch(attackbox(wall),s)){
          s.dead=true;this.sound('reflect',wall)
          this.effect('guard',s.x,s.y,wall.def.accent,wall.dir,14,1.7)
        }
        if(s.m.returning&&s.age===35){s.vx*=-1;s.dir*=-1;s.contacts.clear()}
        if(--s.life<=0||s.x<0||s.x>width||s.m.returning&&s.age>76)s.dead=true
        if(s.age%2===0)this.effect('trail',s.x,s.y,s.f.def.color,s.dir,12,s.w/21)
        for(const q of this.shots){
          if(q.dead||s.dead||q.f.side===s.f.side||!touch(s,q))continue
          s.dead=q.dead=true;this.sound('clash',s)
          this.effect('burst',s.x,s.y,'#e6ffff',s.dir,16,1.6)
        }
      }
    }
    // Summit Drop binds the two bodies to a single arc. Other actions
    // and projectiles pause as during a super flash. Pay out the damage,
    // final sound, KO and camera shake only when the slam hits the deck.
    suplex(){
      const r=this.clinch,f=this.point(r.side),v=this.foe(f),a=f.action
      const age=++r.age,u=clamp((age-5)/35,0,1)
      const arc=u<.61?1-(1-u/.61)**2:1-((u-.61)/.39)**2
      const cx=r.start+(r.end-r.start)*u,turn=clamp((age-15)/15,0,1)
      const h=arc*180,dx=(1-2*turn)*r.dir
      f.dir=turn<.5?r.dir:-r.dir;v.dir=-f.dir
      const x0=clamp(cx-31*dx,32,width-32)
      f.x=x0;v.x=clamp(cx+31*dx,32,width-32)
      f.y=h;v.y=h+Math.min(age/7,1)*(1-Math.max(0,(age-27)/13))*(29+48*(1-4*(turn-.5)**2))
      a.slam=age
      if(age<40)return
      this.clinch=null;v.stun=0
      this.contact(f,a,v,{x:v.x,y:18},false)
      this.shake=12;this.freeze=Math.max(8,this.freeze)
      this.effect('dust',v.x,0,'#bbf6ff',r.dir,24,3)
      this.effect('ring',v.x,32,f.def.accent,r.dir,17,2.8)
      this.checkKO()
    }
    contact(f,a,v,box,shot){
      if(this.clinch)return
      const m=a.m,tc=this.teams[f.side],tv=this.teams[v.side]
      const info=a.contacts.get(v)||{count:0,last:-100}
      if(info.count>=m.hits||a.t-info.last<m.interval)return
      if(!live(v)||v.inv||v.down||v.role==='exit'||v.flight)return
      if(m.throw&&(v.stun||v.block||v.invThrow||!!v.y!==!!m.airThrow||v.role!=='point'))return
      if(m.type==='summit'&&!a.slam){
        if(a!==f.action)return
        this.clinch={side:f.side,start:(f.x+v.x)*.5,end:clamp(f.x-f.dir*164,98,width-98),dir:f.dir,age:0}
        f.vx=f.vy=v.vx=v.vy=v.dash=0;v.stun=1;v.action=null
        a.slam=0;this.freeze=5
        this.sound('flurry',v,{move:m.id,hit:1,last:false})
        this.effect('hit',v.x-f.dir*22,72,f.def.accent,f.dir,11)
        for(const team of this.teams){team.pair=null;team.queue=[];team.up=0}
        return
      }
      info.count++;info.last=a.t;a.contacts.set(v,info)
      const isLast=info.count===m.hits, dir=shot?a.dir:f.dir
      if(shot&&isLast&&!m.returning)a.dead=true
      else if(shot&&!isLast)a.vx*=.24
      const dist=Math.abs(f.x-v.x),p=v.role==='point',t=tv.buttons
      if(v.action?.m.parry&&v.action.t<v.action.m.start&&!m.cost&&!m.throw){
        const guard=v.action
        guard.reversal=true;guard.t=guard.m.start-1;v.inv=32;this.freeze=8
        if(shot)a.dead=true
        this.call(tv,'Perfect mirror!',48);this.sound('reflect',v)
        this.effect('frost',v.x,v.y+60,v.def.color,v.dir,21)
        return
      }
      const deflect=v.action?.m.counter&&active(v.action)&&!v.action.reversal&&!m.cost&&!m.throw
      if(deflect){
        v.action.reversal=true;v.action.t=v.action.m.start;v.inv=18
        if(shot){a.dead=true;this.fire(v,makeAction(moves.petal))}
        this.call(tv,'Reflection!');this.freeze=6;this.sound('reflect',v)
        this.effect('guard',v.x-dir*32,v.y+70,v.def.color,-dir,20,2);return
      }
      const blockable=!m.throw&&!v.stun&&!v.fall&&!v.action&&!v.dash&&!v.enter&&p
      const high=m.guard==='high'||m.rank<5&&m.id.startsWith('a')
      const crouch=!!(t&B.down)&&!v.y
      // Hold away from the source of the pressure. A returning projectile
      // must not become an unblockable sandwich with the next one.
      const back=f.x<=v.x?1:-1
      const guarded=blockable&&signX(t)===back&&(m.guard==='low'?crouch:!high||!crouch)
      const x=v.x-dir*15,y=clamp(box.y,v.y+17,v.y+v.def.height*.82)
      const big=m.rank>=3
      if((m.id==='grab'||m.airThrow)&&this.frame-tv.throwAt<=6){
        v.motion.block=f.motion.block=this.frame
        this.call(tv,'Throw break!');v.vx=dir*13;v.inv=10;v.block=6;v.action=null
        f.action=null;f.block=6;f.vx=-dir*13;f.inv=10
        tv.queue=[];this.sound('clash',v);this.effect('guard',x,y,'#70ffff',-dir);return
      }
      a.hit=true
      if(shot)a.source.hit=true
      this.freeze=Math.max(this.freeze,a.group?1:m.cost?2:guarded?4:m.hits>1?3:big?7:4)
      if(guarded){
        v.motion.block=this.frame
        v.block=big?15:10;v.invThrow=17;v.crouch=crouch;v.vx=dir*(m.hits>1?2:5)
        if(m.rank>=5)v.hp=Math.max(1,v.hp-Math.floor(m.damage*.15))
        this.effect('guard',x,y,'#5feaff',-dir,14,big?1.25:.89)
        this.sound('guard',v,{heavy:big,rapid:!isLast});this.meter(tv,.045);this.meter(tc,m.cost?0:.035)
        // When a wall absorbs the defender's travel, return the missing
        // pushback to the attacker. A blocked light string loses contact.
        if(!shot){
          const room=dir>0?width-32-v.x:v.x-32
          if(m.rank<5&&room<20)f.vx=-dir*(9-room*.3)
          else if(dist<68)f.vx=-dir*3
        }
        return
      }
      // A missed armored strike has the same punish window as any other
      // move. Leftover charges protect startup and the last active tick.
      if(v.action?.armor>0&&v.action.t<v.action.m.start+v.action.m.active&&!m.throw&&!m.cost&&v.hp>m.damage){
        v.action.armor--;v.hp-=Math.ceil(m.damage*.45)
        this.call(tv,'Armor!');this.sound('armor',v);v.flash=4
        this.effect('ring',x,y,'#ffeb74');return
      }
      a.confirmed=true
      if(m.type==='pinball')a.first??=a.t-m.start
      if(shot)a.source.confirmed=true
      const scale=Math.max(m.cost?.52:.31,1-.059*tc.combo)
      const damage=Math.round(m.damage*scale*f.def.power*(a.group?.72:f.role==='assist'?.76:m.parry&&a.reversal?1.32:1))
      if(p){
        // Count the first confirmed hit of each move, including projectiles.
        // Whiffs, guards and subsequent hits of a flurry don't advance a lesson.
        const source=shot?a.source:a
        if(!tc.combo){tc.route=[];tc.airHits=0;tc.lead=tc.units[0].id}
        if(f.y>0&&m.rank<5)tc.airHits++
        if(a.group&&!a.group.listed){
          tc.route.push('trinity');a.group.listed=true
        }else if(!a.group&&!source.listed&&f.role==='point'){
          tc.route.push(m.id)
          source.listed=true
        }
        tc.combo++;tc.damage+=damage;tc.best=Math.max(tc.best,tc.combo)
        tc.recent=tc.combo;tc.readout=tc.damage;tc.comboTime=69
        if(this.first){this.call(tc,'First hit!');this.first=false}
        if(tc.combo===6)this.call(tc,'Excellent!')
        if(tc.combo===12)this.call(tc,'Unreal!')
      }
      v.ice=m.iceLock?17:0
      const danger=p&&!this.training&&v.hp>v.def.hp*.22
      v.hp=Math.max(this.training?1:0,v.hp-damage)
      if(danger&&v.hp>0&&v.hp<=v.def.hp*.22&&tv.units.filter(live).length===1)
        this.sound('danger',v)
      v.red=Math.max(v.hp,v.red-damage*.55)
      if(!v.hp)v.red=0
      v.motion.hurt=this.frame;v.motion.low=!!v.crouch||m.guard==='low'
      v.action=null;v.stun=Math.max(9,m.stun-Math.max(0,tc.combo-6));v.block=v.walk=v.dash=v.enter=0
      v.hurt=tc.combo%2;v.flash=a.group||m.cost&&!isLast?2:big?5:3;v.crouch=false
      v.dir=-dir
      const air=f.y>0&&m.rank<5
      // A partner's final hit should not eject the target from a teammate's
      // ongoing attack. Only the last connecting finisher gets the launch.
      const linking=a.group&&tc.units.some(u=>{
        const b=u.action
        return b!==a&&b?.group===a.group&&b.t<b.m.start+b.m.active&&
          (b.contacts.get(v)?.count||0)<b.m.hits
      })
      const exhausted=!m.cost&&v.fall&&(m.launch||m.knock||m.spike||m.bounce)&&!m.throw
      if(exhausted||m.launch&&tc.launched&&p){
        // Air recovery belongs to the defender, including an assist that
        // got caught too. A spent knockdown can't be relaunched just
        // because the attacker landed first. Meter still buys a finisher.
        v.vy=4;v.vx=dir*6;v.stun=7;v.inv=22;v.ice=0;v.bounce=v.fall=false
        if(p)this.call(tv,'Air recovery!',32)
        this.effect('ring',v.x,v.y+55,v.def.accent,dir,14,1.25)
      }else if(m.iceLock){
        v.vy=0;v.vx=0;v.stun=27
      }else if(a.group&&(!isLast||linking)){
        v.vy=v.y>0?.8:0;v.vx=dir*.19;v.stun=Math.max(17,v.stun);v.fall=v.bounce=false
      }else if(!isLast){
        v.vy=m.rise?f.vy+.8:v.y>0?1.3:0
        v.vx=dir*(m.drive?.95:.42)
        if(m.drive&&v.y>0)v.vy=1.65
        if(m.type==='rail'&&!v.y)v.vx=dir*10
        if(m.type==='prism'||m.type==='mirror'){v.ice=8;v.vx=0}
        if(m.type==='bubble')v.vx=dir*2.6
        if(m.type==='pinball')v.vx=v.vy=0
        if(m.hop){v.vy=5;f.vy=4}
      }else if(air&&!m.spike){
        // Three rising air normals can carry into a spike or super.
        // Gravity and hitstun decay then win, even if both fighters are
        // pinned to the wall. Repeated jabs cannot float the pair forever.
        const decay=clamp(tc.airHits-3,0,5)
        v.vy=3.45-decay*.96;v.vx=dir*m.push
        f.vy=2.9-decay*1.15;f.vx=dir*1.75;v.stun=Math.max(7,22-decay*4)
      }else{
        v.vx=dir*m.push
        v.vy=m.spike?-11:m.lift||(v.y>0?3.2:0)
        if(m.launch){
          v.stun=44
          if(p)tc.launched=true
        }
        if(m.knock||m.spike){v.fall=true;v.stun=58}
        if(m.bounce)v.bounce=true
      }
      if(m.throw&&m.type!=='summit'){
        // The side switch is resolved on contact. Remember the catch point
        // for the overhead arc that plays during the seven ticks of hit stop.
        a.toss={tick:this.tick,x:v.x,y:v.y}
        v.x=clamp(f.x-dir*46,32,width-32);v.dir=dir;v.vx*=-1
        f.dir=-dir;v.y=f.y+32;v.fall=true
        this.call(tc,m.name)
      }
      if(!live(v)){v.fall=true;v.vy=8;v.vx=dir*7;v.stun=90;this.freeze=13}
      else if(m.snap&&p){
        const idx=[a.slot||1,a.slot===2?1:2].find(j=>live(tv.units[j])&&tv.units[j].role==='bench')
        if(idx>0){
          const next=tv.units[idx]
          tv.units[0]=next;tv.units[idx]=v
          v.role='exit';v.exit=16;v.inv=22;v.cool=240;v.red=v.hp
          Object.assign(next,{role:'point',x:v.x,y:145,dir:-dir,vy:0,vx:0,inv:16,enter:12,cool:0})
          tv.tagLock=205;this.call(tc,'Snapback!')
        }
      }
      if(!m.cost)this.meter(tc,.04+damage/465)
      this.meter(tv,damage/315)
      if(p){tv.queue=[];tv.up=0;tv.pair=null}
      this.shake=Math.max(this.shake,(m.cost?4:m.throw?9:big?5:2))
      const rapid=(m.hits>1&&!isLast)||a.group&&linking
      if(m.throw){
        this.effect('hit',x,y,f.def.color,dir,5,.69)
        this.effect('release',v.x,v.y+63,f.def.color,-dir,17)
      }else{
        this.effect(m.type==='beam'?'scorch':'hit',x,y,m.rank>=5?f.def.color:'#ffaf17',dir,a.group?6:rapid?8:14,
          a.group?linking?.47:.81:rapid?m.cost?.63:.84:big?1.28:.87)
        if(isLast&&big&&!linking)this.effect('ring',x,y,'#fff8b7',dir,12,1.2)
      }
      const impact=!isLast?'flurry':m.cost?'crash':m.throw?'throw':m.snap?'snap':m.launch?'launcher':
        m.spike?'spike':m.id.endsWith('k')&&m.rank<5?(big?'heavykick':'kick'):big?'heavy':'hit'
      this.sound(impact,v,{move:m.id,team:!!a.group,hit:info.count,last:isLast,combo:tc.combo,fatal:!live(v)})
      if(!live(v))this.sound('defeated',v)
      else if(info.count===1||isLast&&m.hits>2)this.sound('hurt',v,{heavy:big,rapid:!isLast,point:p})
    }

    collisions(){
      const cast=this.cast(),pending=[]
      for(const f of cast){
        const box=attackbox(f)
        if(!box)continue
        for(const v of cast)if(v.side!==f.side&&touch(box,hurtbox(v)))pending.push([f,f.action,v,box,false])
      }
      for(const s of this.shots)for(const v of cast){
        if(v.side!==s.f.side&&!s.dead&&s.age>=(s.m.arm||0)&&(!s.m.groundBurst||s.burst)&&touch(s,hurtbox(v)))pending.push([s.f,s,v,s,true])
      }
      // Resolve the snapshot so simultaneous strikes can trade.
      for(const hit of pending)if(!hit[1].dead)this.contact(...hit)
      this.shots=this.shots.filter(s=>!s.dead)
    }
    separate(){
      const [a,b]=[this.point(0),this.point(1)]
      const d=Math.abs(b.x-a.x),dir=b.x>=a.x?1:-1
      const min=a.down||b.down||Math.abs(a.y-b.y)>88?0:Math.min(80,36*(a.def.scale+b.def.scale))
      const diff=d-clamp(d,min,530)
      if(diff){
        const l=dir===1?a:b,r=dir===1?b:a
        l.x=clamp(l.x+diff*.5,32,width-32-min)
        r.x=clamp(r.x-diff*.5,32+min,width-32)
        if(r.x-l.x<min)l.x=r.x-min
      }
    }
    envelope(f){
      const top=headroom(f,R.framing)
      return R.frameTop?R.frameTop(this,f,top):top
    }
    // The lens can follow a predicted arc under a super flash without
    // advancing either fighter, the assist gate or horizontal tracking.
    lens(top,rate=.19){
      const cam=this.camera,rise=clamp((top-185)/72,0,1)
      const fit=256,zoom=clamp(fit/top,R.frameTop ? .50 : 640/width,1)
      const lift=19*rise*rise*(3-2*rise)+Math.max(0,top*zoom-fit)
      cam.zoom+=(zoom-cam.zoom)*(zoom<cam.zoom?rate:.105)
      cam.y+=clamp((lift-cam.y)*(lift>cam.y?.19:.13),-1.6,1.6)
      const half=Math.min(width/2,320/cam.zoom)
      cam.x=clamp(cam.track,half,width-half)
    }
    viewTop(){
      const a=this.point(0),b=this.point(1)
      let top=Math.max(this.envelope(a),this.envelope(b))
      // Staggered team supers can outlast the lead fighter's recovery.
      // Follow each ally through the attack and descent. Transit to or
      // from the wings alone must never tug on the camera.
      if(R.frameTop)for(const {units} of this.teams){
        for(let i=1;i<units.length;i++){
          const f=units[i]
          if(!f.flight&&(f.role==='partner'||f.role==='assist'))top=Math.max(top,this.envelope(f))
        }
      }
      return top
    }
    follow(){
      const a=this.point(0),b=this.point(1),cam=this.camera
      const top=this.viewTop()
      // Entry distance determines the simulation tick on which an assist
      // attacks. Keep that distance independent of the lens used to draw
      // taller arcs, including when the other player has an older client.
      if(R.framing){
        const gate=cam.entry??={x:cam.x,zoom:cam.zoom}
        const fit=clamp(256/Math.max(headroom(a),headroom(b)),640/width,1)
        gate.zoom+=(fit-gate.zoom)*(fit<gate.zoom?.19:.105)
      }
      // Follow horizontal motion independently. At a wall a wider lens
      // must show more of the arena, but that isn't a sideways camera pan.
      let center=(a.x+b.x)/2
      if(a.action?.group||b.action?.group){
        const xs=this.cast().filter(u=>u.role==='partner'||u.role==='point').map(u=>u.x)
        const l=Math.min(...xs),r=Math.max(...xs)
        center=r-l<484?clamp(center,r-242,l+242):(l+r)/2
      }
      cam.track+=(clamp(center,320,width-320)-cam.track)*.17
      this.lens(top,R.frameTop&&(a.action?.m.airThrow||b.action?.m.airThrow) ? .32 : .19)
      if(cam.entry)cam.entry.x=clamp(cam.track,320/cam.entry.zoom,width-320/cam.entry.zoom)
    }
    upkeep(t){
      if(t.tagLock)t.tagLock--
      if(t.assistLock)t.assistLock--
      if(t.up)t.up--
      if(t.callTime)t.callTime--
      if(t.comboTime)t.comboTime--
      const v=this.point(1-t.side)
      if(!(v.stun||v.fall)&&(t.combo||t.resetUsed)){
        if(t.combo>=4)this.sound('combo',null,{count:t.combo,air:t.airHits>=3,training:this.training})
        t.combo=0;t.damage=0;t.resetUsed=t.launched=false
      }
      t.queue=t.queue.filter(q=>--q.ttl>0)
      for(const f of t.units){
        if(f.cool>0)f.cool--
        f.trail=f.hp>=f.trail?f.hp:Math.max(f.hp,f.trail-(f.stun?1:5))
        if(this.training){
          t.meter=Math.min(5,t.meter+.014)
          if(!f.stun&&!f.fall&&!f.down&&!this.teams[1-t.side].comboTime)f.hp=f.red=f.def.hp
        }
        if(f.role==='bench'&&live(f)&&f.hp<f.red)f.hp=Math.min(f.red,f.hp+.43)
      }
    }
    checkKO(){
      if(this.training)return
      const lost=this.teams.map(t=>!t.units.some(live))
      const time=this.clock===0
      if(time||lost[0]||lost[1]||this.teams.some(t=>!live(t.units[0]))){
        if(time||lost[0]||lost[1]){
          const [a,b]=this.teams.map(t=>t.units.reduce((n,f)=>n+f.hp/f.def.hp,0))
          this.winner=a===b?-1:a>b?0:1
        }
        this.ko=this.winner===null?72:142
        const perfect=this.winner>=0&&this.winner!==null&&
          this.teams[this.winner].units.every(u=>u.hp===u.def.hp)
        const hyperFinish=!time&&this.winner!==null&&this.winner>=0&&this.sounds.some(e=>e.fatal&&moves[e.move]?.cost)
        this.sound(this.winner===null?'down':'ko',null,{time,perfect,hyperFinish})
        this.light=5
        for(const t of this.teams)t.queue=[]
      }
    }
    knockout(){
      if(this.ko>108&&this.tick%3!==0){this.ko--;return}
      for(const f of this.cast()){
        if(!live(f))this.advance(f)
        else if(f.action||f.y>0){
          if(f.action?.m.cost||f.action?.m.projectile)f.action=null
          f.vx=0;this.advance(f)
        }
      }
      if(--this.ko>0)return
      if(this.winner!==null){this.done=true;return}
      for(const t of this.teams){
        const idx=t.units.findIndex(live),f=t.units[idx]
        const x=t.units[0].x
        if(idx>0){t.units[idx]=t.units[0];t.units[0]=f}
        for(const u of t.units)this.retreat(u)
        Object.assign(f,{role:'point',x,y:idx?165:0,cool:0,inv:idx?19:0,jumps:idx?1:0})
        t.tagLock=25;t.assistLock=10;t.up=t.combo=t.damage=t.comboTime=t.callTime=0;t.queue=[];t.history=[]
        t.resetUsed=t.launched=t.high=false;t.downAt=-100;t.route=[];t.lead=f.id
        t.pair=t.lowSince=t.backSince=null;t.backCharge=t.lowCharge=-1
        t.units.slice(1).forEach(u=>u.cool=0)
        if(idx){this.call(t,'Next up!');this.sound('tag',f,{incoming:true,last:t.units.filter(live).length===1})}
      }
      this.shots=[];this.freeze=0
    }
    step(p1=0,p2=0){
      this.sounds.length=0
      if(this.done)return
      this.tick++
      const before=this.scene.age,crossing=R.crossing[this.stage]
      this.scene.step(this.tick)
      if(before<crossing&&this.scene.age>=crossing)this.sounds.push({type:'arrival',stage:this.stage,pan:0})
      if(this.scene.encore!==null&&this.tick-this.scene.encore===R.encoreSound[this.stage])this.sounds.push({type:'encore',stage:this.stage,pan:0})
      if(this.tick-this.scene.secret===R.encounter[this.stage])this.sounds.push({type:'sighting',stage:this.stage,pan:0})
      if(this.light>0)this.light--
      this.shake*=.82
      this.fx=this.fx.filter(e=>++e.age<e.life)
      if(this.intro){
        if(this.intro===98)this.sound('ready')
        if(this.intro===35)this.sound('fight')
        this.intro--;this.follow();return
      }
      if(this.ko){
        this.knockout();this.follow();return
      }
      this.capture(this.teams[0],p1);this.capture(this.teams[1],p2)
      if(this.cinema){
        if(R.frameTop)this.lens(this.viewTop())
        if(--this.cinema.left===0){this.cinema=null;this.light=4}
        return
      }
      if(this.freeze){
        // Only the two-body throw keeps moving during impact stop.
        // Continue the lens, keeping the simulation's entry gate fixed.
        if(R.frameTop&&(this.point(0).action?.toss||this.point(1).action?.toss)){
          this.lens(this.viewTop(),.48)
        }
        this.freeze--;return
      }
      this.frame++
      if(this.clinch){this.suplex();this.follow();return}
      if(!this.training&&this.clock>0)this.clock--
      for(const t of this.teams){
        this.upkeep(t)
        this.control(t)
      }
      if(this.cinema)return
      const starts=this.teams.map(t=>t.units[0].x)
      for(const f of this.cast()){
        const trail=f.superJump&&f.vy>3||f.dash||f.action?.m.drive||f.action?.m.cost||f.action?.m.rise
        if(trail&&this.frame%2===0){
          const d=R.drawing?.(f,this)
          f.shadow.unshift({x:f.x+(d?.x||0)*f.dir,y:f.y-(d?.y||0),dir:f.dir,pose:d?.pose??pose(f,this),scale:d?.scale||1})
        }
        if(!trail||f.shadow.length>4)f.shadow.pop()
        this.advance(f)
      }
      this.separate()
      for(let side=0;side<2;side++)this.travel(this.point(side),starts[side])
      this.moveShots();this.collisions();this.follow()
      for(const f of this.cast())trackMotion(f,this.frame)
      this.checkKO()
    }
  }

  // Dwell in 60 Hz ticks. Take two breaths, add the last row's signature
  // gesture to the second one, then settle. No game RNG or wall clock.
  const idleFirst=48,idleCount=9,walkFirst=idleFirst+idleCount,walkCount=8
  const rhythms=[
    [17,10,10,16,10,12, 9,17,9], // Kairo stokes an ember
    [14,10,9,13,9,11, 10,14,10], // Nyx fans her wings
    [19,13,12,17,12,15, 11,17,12], // Brass resets a piston
    [14,9,10,14,10,12, 9,13,9], // Zuri shifts through her ginga
    [18,11,12,16,11,13, 10,16,11], // Rook flexes his claws
    [19,14,12,19,13,16, 13,18,13], // Akari turns her palm
    [18,13,12,18,12,12, 13,13,11], // Hex levitates
    [13,9,9,12,9,11, 9,11,9]      // Volt sparks at the fingertips
  ].map(holds=>{
    const cycle=holds.flatMap((duration,index)=>Array(duration).fill(idleFirst+index))
    const accent=holds.slice(6).reduce((n,t)=>n+t,0)
    return {frames:cycle.slice(0,-accent).concat(cycle),accent}
  })
  const beat=(id,frame,side)=>(frame+id*13+side*47)%rhythms[id].frames.length
  function idlePose(id,frame,side=0){
    return rhythms[id].frames[beat(id,frame,side)]
  }
  function idleAccent(id,frame,side=0){
    const {frames,accent}=rhythms[id]
    return Math.max(0,1+(beat(id,frame,side)-frames.length)/accent)
  }
  const idleTime=game=>game.frame+55-(game.intro||0)
  function renderCast(game){
    const cast=game.cast()
    if(!game.freeze)return cast
    for(const f of cast){
      const grip=f.action?.toss
      if(!grip)continue
      const u=(game.tick-grip.tick)/7
      if(u>=1)continue
      const v=game.foe(f),k=.5-.5*Math.cos(Math.PI*u)
      const x=grip.x+(v.x-grip.x)*k,y=grip.y+(v.y-grip.y)*u+75*Math.sin(Math.PI*u)
      cast[cast.indexOf(v)]={...v,x,y,thrown:u,dir:u<.5?-v.dir:v.dir}
      cast[cast.indexOf(f)]={...f,dir:u<.5?-f.dir:f.dir,
        grip:{x:Math.abs(x-f.x),y:f.y-y,progress:u}}
    }
    return cast
  }
  function pose(f,game){
    if(f.down)return f.down<5&&live(f)?4:30
    if(!live(f)||f.fall||f.stun)return f.y>0?13:f.hurt?12:29
    if(f.block)return 3
    if(game.winner===f.side&&game.ko<88)return 31
    if(game.intro>55)return game.intro>72?44:47
    if(f.role==='exit')return 6
    if(f.enter)return f.flight?(f.enter>f.flight.n*.5?5:6):2
    if(f.action){
      const {m,t,reversal}=f.action,seq=m.anim
      if(m.type==='summit'&&f.action.slam!==undefined){
        const s=f.action.slam
        return s<6?46:s<15?42:s<24?45:s<33?27:s<39?38:4
      }
      if(t<0)return 47
      if(t<m.start)return t<=1&&m.start>=6?(f.y?5:f.crouch?4:16):seq[0]
      if(t<m.start+m.active){
        if(reversal)return 15
        const span=(m.cost&&seq.length>4?5:m.active/(seq.length-2))
        return seq[1+Math.floor((t-m.start)/span)%(seq.length-2)]
      }
      if(t<m.start+m.active+Math.ceil(m.recovery*.62))return seq.at(-1)
      return f.y?6:f.crouch?4:19
    }
    if(f.dash)return f.vx*f.dir<0?6:[21,2,21,2][Math.floor(f.dash/3)]
    // Open out of the rising tuck as the arc slows. A double jump unrolls
    // directly into the landing pose instead of kicking off a second time.
    if(f.y)return f.airdash?6:f.jumps>=2?(f.vy>2?27:6):f.vy>5?5:6
    if(f.crouch||f.lock)return 4
    if(f.walk)return walkFirst+(Math.round(f.stride*walkCount)%walkCount)
    return idlePose(f.id,idleTime(game),f.side)
  }
  Object.assign(R,{Match,Scene,pose,renderCast,idlePose,legacyIdlePose:idlePose,idleAccent,idleTime,idleFirst,idleCount,walkFirst,walkCount,clamp,locked,attackbox,hurtbox,bubble,active,toward,width})
})(globalThis.Riot)

