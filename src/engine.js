'use strict'
;((R) => {
  const {fighters,moves,B}=R
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
  const toward=(f,side=1)=>f.dir*side>0?B.right:B.left
  const signX=bits=>Number(!!(bits&B.right))-Number(!!(bits&B.left))
  const gravity=.5, width=960, ceiling=252
  // Ease toward the projected apex, using the 119px open landing cel plus
  // a small margin. Don't feed discrete cel changes back into the camera.
  function headroom(f){
    const rise=Math.max(0,f.vy),n=Math.min(9,rise/gravity)
    return Math.min(ceiling,f.y+n*(rise-gravity*n*.5))+122*f.def.scale
  }
  const live=(f)=>f.hp>0
  function member(id,side,x,assist){
    const def=fighters[id]
    return {def,id,side,x,assist:assist||def.assist,dir:side?-1:1,hp:def.hp,red:def.hp,trail:def.hp,cool:0,
      role:'bench',y:0,vx:0,vy:0,action:null,stun:0,block:0,fall:false,down:0,
      flash:0,inv:0,walk:0,crouch:false,jumps:0,airdash:0,dash:0,enter:0,invThrow:0,
      shadow:[],hurt:0,lock:0,bounce:false,exit:0,jab:0,airchain:0,grounded:0}
  }
  function team(ids,side,assists){
    const units=ids.map(id=>member(id,side,side?606:354,assists?.[side]?.[id]))
    units[0].role='point'
    return {units,side,meter:1,buttons:0,old:0,queue:[],history:[],combo:0,airHits:0,damage:0,best:0,
      recent:0,readout:0,comboTime:0,call:'',callTime:0,tagLock:0,assistLock:0,
      lastMove:null,route:[],lead:ids[0],up:0,inputLog:[],throwAt:-100,resetUsed:false}
  }
  function makeAction(m){
    return {m,t:0,hit:false,confirmed:false,armor:m.armor||0,contacts:new Map(),target:null}
  }
  function locked(f){return f.stun||f.block||f.down||f.enter||f.lock||f.fall||!live(f)}
  function active(a){return a&&a.t>=a.m.start&&a.t<a.m.start+a.m.active}
  function standing(f){return f.y<=0 && f.vy<=0}
  function visible(f){return f.role!=='bench'}
  function hurtbox(f){
    let h=f.def.height*(f.crouch?.58:f.y>0?.84:.92)
    if(f.down)h=25
    return {x:f.x,y:f.y+h/2,w:21*f.def.scale,h:h/2}
  }
  function attackbox(f,a=f.action){
    if(!active(a))return
    const m=a.m
    if(m.projectile||m.counter&&!a.reversal)return
    const reach=(m.reach+(f.def.scale-1)*(m.throw?10:58))
    let left=-8,right=reach,lo=f.y+m.low,hi=f.y+m.high
    if(m.type==='beam'||m.type==='team'){left=0;right=700}
    if(m.target)return {x:a.target,y:hi/2,w:m.type?84:50,h:hi/2}
    if(m.pillar||m.type==='spin')left=-right
    return {x:f.x+f.dir*(left+right)/2,y:(lo+hi)/2,w:(right-left)/2,h:(hi-lo)/2}
  }
  const touch=(a,b)=>a&&b&&Math.abs(a.x-b.x)<=a.w+b.w&&Math.abs(a.y-b.y)<=a.h+b.h
  // The scenery follows simulation time, including hit stop. It never reads
  // the match RNG. Big exchanges bring the next location closer, smoothly.
  class Scene{
    constructor(stage){
      this.stage=stage;this.age=0;this.bonus=0;this.goal=0;this.pulse=0;this.best=0;this.entered=null
      this.secret=this.superAt=this.koAt=this.hitAt=-9999
      this.pan=0;this.hits=0;this.firstDown=null;this.encore=null
    }
    step(tick){
      this.bonus+=Math.min(this.goal-this.bonus,1.25)
      this.age=(tick+this.bonus)/60
      if(this.entered===null&&this.age>=R.crossing[this.stage])this.entered=tick
      // Hold the first destination long enough to see it even after a very
      // early knockout. Tour, practice and stalemates use a timed fallback.
      if(this.encore===null&&this.age>=R.shifts[this.stage][1]+6&&
         (tick>=R.encoreAt*60||this.firstDown!==null&&tick>=this.firstDown+69))this.encore=tick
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
      if(e.type==='down'&&this.firstDown===null)this.firstDown=tick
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
    constructor({p1=[0,1,2],p2=[4,3,5],stage=0,training=false,skip=false,seed=1234,assists}={}){
      this.stage=stage;this.scene=new Scene(stage)
      this.seed=seed>>>0
      this.training=training
      this.teams=[team(p1,0,assists),team(p2,1,assists)]
      if(training)this.teams.forEach(t=>t.meter=5)
      this.clock=99*60
      this.frame=0;this.tick=0;this.intro=skip||training?0:102
      this.freeze=0;this.cinema=null;this.ko=0;this.winner=null;this.done=false
      this.shots=[];this.fx=[];this.sounds=[]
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
      const down=!!(b&B.down),input=dir*f.dir+(down?5:0)
      const hist=t.history.filter(e=>this.frame-e.at<19)
      const last=hist[hist.length-1]
      if(!last||input!==last.input)hist.push({input,at:this.frame})
      t.history=hist
      const add=(key,ttl=9)=>t.queue.push({key,b,ttl})
      if(press&B.up)t.up=10
      if(dir&&dir!==old&&hist.slice(-3,-2).some(e=>e.input===input&&this.frame-e.at<12)&&!down&&last?.input===0)add('dash',5)
      if(press&B.dash)add('dash',6)
      if(press&(B.a1|B.a2)){
        if((b&B.a1)&&(b&B.a2)){
          t.queue=t.queue.filter(q=>q.key!=='a1'&&q.key!=='a2')
          add('both')
        }else add(press&B.a1?'a1':'a2')
      }
      const two=!!((b&B.lp)&&(b&B.lk)&&((press&B.lp)&&(press&B.lk)||this.tick-(t.inputLog[1]?.at??0)<3))
      // Accept a rolled direction or a short keyboard gap. A stale crouch,
      // reversal or long neutral pause must not turn a normal into a special.
      const side=dir*f.dir
      let qcf=false,qcb=false
      if(side&&!down&&press&(B.lp|B.lk|B.hp|B.hk)){
        let i=hist.length-2
        if(hist[i]?.input===0&&hist[i+1].at-hist[i].at<=3)i--
        if(hist[i]?.input===5+side)i--
        if(hist[i]?.input===5&&this.frame-hist.at(-1).at<=7){
          qcf=side===1;qcb=side===-1
        }
      }
      if(press&B.hyper)add('hyper',13)
      else if(press&B.grab||two&&(press&(B.lp|B.lk))){add('grab');t.throwAt=this.frame}
      else if(press&B.skill)add('skill',11)
      else for(const key of ['hp','hk','lp','lk']){
        if(!(press&B[key]))continue
        if(qcf||qcb){
          add((qcf?'qf':'qb')+(key.endsWith('k')?'K':'P'),10)
          t.history=[]
        }else add(key)
        break
      }
      if(t.queue.length>6)t.queue.shift()
    }
    resolve(f,req){
      const {key,b}=req,def=f.def,low=b&B.down
      if(key==='grab')return f.y>0?moves.airgrab:moves.grab
      if(key==='both')return moves.snap
      if(key==='hyper')return moves[low?'trinity':def.hyper]
      if(key==='skill')return moves[def.skills[low?2:b&toward(f)?1:b&toward(f,-1)?3:0]]
      if(key==='hp'&&b&toward(f)&&!low&&!f.y)return moves[def.command]
      if(key[0]==='q')return moves[def.skills[['qfP','qfK','qbP','qbK'].indexOf(key)]]
      return moves[(f.y>0?'a':low?'c':'')+key]
    }
    canStart(t,f,m){
      if(!m||locked(f)||m.cost&&t.meter<m.cost)return false
      if((m.throw&&!m.airThrow||m.pillar||m.leap||m.counter)&&f.y>0)return false
      if(m.snap&&(t.meter<1||!this.teams[1-t.side].units.slice(1).some(u=>live(u)&&u.role==='bench')))return false
      if(m.cost===3&&t.units.some(u=>!live(u)||u.role==='assist'))return false
      const a=f.action
      if(!a)return true
      if(!a.hit||m.throw||a.m.throw)return false
      if(m.rank===6)return a.m.rank<6
      if(m.rank===5)return a.m.rank<5
      if(a.m.rank===1&&m.rank===1&&f.jab<2)return true
      return m.rank>a.m.rank&&a.m.rank<5
    }
    start(f,m){
      const t=this.teams[f.side],o=this.foe(f)
      const a=f.action=makeAction(m)
      f.walk=0;f.dash=0;f.crouch=/^c[lh][pk]$/.test(m.id)||m.id==='cmd1'||m.id==='glide'
      f.jab=m.rank===1?f.jab+1:0
      if(f.y>0){f.vx*=.55; f.vy=Math.max(f.vy,-2)}
      else f.vx=0
      if(m.leap)f.vy=m.leap
      if(m.snap)this.meter(t,-1)
      if(m.inv)f.inv=Math.max(f.inv,m.inv)
      if(m.target)a.target=f.x+f.dir*clamp((o.x-f.x)*f.dir,45,m.target)
      if(f.role==='point'){
        t.lastMove=m;t.history=[]
        if(!t.combo){t.route=[];t.lead=f.id}
      }
      if(f.role==='point'&&m.id!=='tag')this.sound('attack',f,{move:m.id})
      if(m.cost){
        this.meter(t,-m.cost)
        this.cinema={side:f.side,id:f.id,m,left:m.cost===3?57:36}
        this.sound(m.cost===3?'team':'hyper',f)
        this.light=5
        f.vy=0;f.vx=0
      }else if(m.rank===5&&f.role==='point'&&m.id!=='tag')this.call(t,m.name,43)
    }
    jump(t,f,chase=false){
      const fromFloor=standing(f)
      const high=fromFloor&&(chase||t.history.some(i=>i.input>=4&&this.frame-i.at<9))
      f.dir=this.foe(f).x>=f.x?1:-1
      if(chase){
        const o=this.foe(f)
        f.vx=clamp((o.x-f.x-f.dir*73)/12+o.vx,-6,6)
        f.vy=Math.max(9,o.vy+1.6+o.y*.026)
        this.call(t,'Air chase!')
      }else{
        f.vy=high?14:fromFloor?11.2:9
        f.vx=signX(t.buttons)*(high?5.5:4)
      }
      f.jumps++;f.action=null;f.crouch=false;f.walk=0;f.dash=0;t.up=0
      this.sound('jump',f,{high,air:!fromFloor})
      this.effect('dust',f.x,f.y,'#fff6e0',-f.dir,17,high?1.6:1)
    }
    partner(t,slot,tag){
      const f=t.units[0],u=t.units[slot],a=f.action
      if(!u||!live(u)||u.cool>0||u.role!=='bench'||locked(f)||t.units.some(o=>o.role==='assist'))return false
      if(tag){
        if(t.tagLock)return false
        const relay=a?.m.cost===1&&a.confirmed&&t.meter>=1
        if(a&&!a.confirmed||a?.m.cost&&!relay||f.y>0&&!a)return false
        f.role='exit';f.exit=16;f.action=null;f.inv=16;f.cool=170
        t.units[slot]=f;t.units[0]=u;t.tagLock=142
        Object.assign(u,{role:'point',x:clamp(f.x-f.dir*(relay?10:63),32,width-32),y:f.y,dir:f.dir,vy:0,vx:0,inv:relay?15:8,jumps:f.jumps})
        this.start(u,moves[relay?u.def.hyper:'tag'])
        t.up=0;this.call(t,relay?'Hyper relay!':'Switch!')
      }else{
        if(t.assistLock||a?.m.cost)return false
        const x=clamp(f.x-f.dir*64,30,width-30)
        Object.assign(u,{role:'assist',x,y:0,vx:0,vy:0,inv:6,dir:f.dir,enter:7})
        t.assistLock=70
        this.call(t,u.def.name+' assist!')
      }
      this.sound(tag?'tag':'assist',u,{relay:!!u.action?.m.cost})
      this.effect('dust',u.x,u.y,u.def.color,u.dir,14)
      return true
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
        }
        this.shots=this.shots.filter(s=>s.f.side===t.side)
        this.effect('burst',f.x,f.y+67,f.def.color,f.dir,18,2.25)
        this.effect('ring',f.x,f.y+67,'#fffbde',f.dir,20,3)
        this.sound('burst',f);this.call(t,'Burst!');this.freeze=6;this.shake=8;return
      }
      if(f.block&&t.queue.some(q=>q.key==='dash')){
        const o=this.foe(f)
        o.vx=f.dir*14;f.block=3;f.inv=9;t.queue=[]
        this.call(t,'Push block!');this.sound('push',f)
        this.effect('guard',f.x+f.dir*36,f.y+72,'#7dfeff',f.dir,18,2)
        return
      }
      if(locked(f))return
      if(!a&&!f.dash)f.dir=f.x<=this.foe(f).x?1:-1
      if(a?.m.launch&&a.confirmed&&(t.up||t.buttons&B.up)){
        this.jump(t,f,true);return
      }
      for(let i=0;i<t.queue.length;i++){
        const req=t.queue[i]
        if(req.key==='a1'||req.key==='a2'){
          if(this.partner(t,Number(req.key[1]),!!(req.b&B.down))){
            t.queue.splice(i,1);return
          }
          continue
        }
        if(req.key==='dash'){
          // Spend one bar to link another series, once per combo.
          if(a?.confirmed&&a.m.rank<=5&&!a.m.throw&&!a.m.snap&&!t.resetUsed&&t.meter>=1){
            this.meter(t,-1);t.resetUsed=true;f.action=null;f.jab=0;f.dash=7
            f.vx=(signX(req.b)||f.dir)*6.6;f.vy=0
            this.effect('ring',f.x,f.y+60,f.def.color,f.dir,18,2.2)
            this.call(t,'Rush cancel!');this.sound('cancel',f);t.queue.splice(i,1);return
          }
          if(!a&&!f.dash&&(!f.y||!f.airdash)){
            if(f.y>0)f.airdash=1
            f.dash=11;f.vx=(signX(req.b)||f.dir)*(f.def.speed+5.4);f.vy=0;f.crouch=false
            this.effect('dust',f.x,f.y,'#fff',-Math.sign(f.vx))
            this.sound('dash',f,{air:!!f.y});t.queue.splice(i,1);return
          }
          continue
        }
        const m=this.resolve(f,req)
        if(this.canStart(t,f,m)){
          t.queue.splice(i,1);this.start(f,m);return
        }
      }
      if(a)return
      if(t.up&&f.jumps<2&&f.y<180){this.jump(t,f);return}
      if(f.dash)return
      f.crouch=!f.y&&!!(t.buttons&B.down)
      if(!f.y){
        f.walk=f.crouch||t.guardOnly?0:dir
        f.vx=f.walk*f.def.speed*(dir===f.dir?1:.81)
        if(f.walk&&(this.frame+f.id*3)%10===4)this.sound('step',f)
        f.jab=0
      }else if(dir)f.vx=clamp(f.vx+.26*dir,-5,5)
    }
    fire(f,a){
      const m=a.m
      const shot={...makeAction(m),f,dir:f.dir,x:f.x+f.dir*52,y:f.y+(m.style==='disc'?62:69),
        life:m.lifetime||123,age:0,dead:false,vx:m.speed*f.dir,source:a,w:m.radius,h:m.radius}
      this.shots.push(shot)
      this.sound('technique',f,{move:m.id,volley:Math.max(0,(a.t-m.start)/m.interval)})
    }
    act(f){
      const a=f.action,m=a.m,age=++a.t-m.start,o=this.foe(f)
      if(a.t>=m.total){f.action=null;f.vx*=.35;f.jab=0;return}
      if(age<0){
        if(m.step||m.retreat)f.vx=f.dir*(m.step||-m.retreat)
        if(m.rank>=5&&!m.throw&&a.t%3===0)this.effect('charge',f.x+f.dir*4,f.y+65,f.def.color,f.dir,10)
      }
      if(age===0){
        if(m.warp){
          f.x=clamp(o.x+f.dir*58,34,width-34);f.dir=o.x>=f.x?1:-1
          this.effect('burst',f.x,f.y+61,f.def.color,f.dir,17)
        }
        if(m.rise)f.vy=m.rise
        if(!m.projectile){
          if(m.style||m.id===f.def.command)this.sound('technique',f,{move:m.id})
          else this.sound(m.rank>=3?'swingHeavy':'swing',f,{kick:m.id.endsWith('k')})
        }
        if(m.rank>=5)this.effect('dust',f.x,f.y,f.def.color,-f.dir,15,1.35)
      }
      if(m.projectile&&age>=0&&age%m.interval===0&&age/m.interval<(m.volley||1))this.fire(f,a)
      if(active(a)&&m.drive){
        const dist=(o.x-f.x)*f.dir
        f.vx=f.dir*(dist>64?Math.min(m.drive,dist-54):dist<0?m.drive:Math.min(m.drive,1.4))
        if(m.type==='blitz'&&a.confirmed&&age%8===7&&o.x>100&&o.x<width-100){
          this.effect('burst',f.x,f.y+62,f.def.color,f.dir,12)
          f.x=o.x+f.dir*64;f.dir*=-1
        }
      }else if(age>=0&&!m.leap)f.vx*=.67
      if(m.cost&&age>=0&&age<m.active&&age%4===0){
        this.shake=Math.max(this.shake,2)
        this.effect('ring',f.x+f.dir*60,f.y+70,f.def.color,f.dir,15,1.6)
      }
    }
    retreat(f){
      const saved={hp:f.hp,red:f.red,trail:f.trail,cool:Math.max(f.cool,165)}
      Object.assign(f,member(f.id,f.side,f.x,f.assist),saved)
    }
    advance(f){
      if(f.role==='exit'){
        f.x-=f.dir*9;f.y+=5;f.inv=9
        if(--f.exit<=0)this.retreat(f)
        return
      }
      for(const key of ['flash','inv','invThrow','lock'])if(f[key]>0)f[key]--
      if(f.down>0){
        if(f.role==='assist'&&!live(f)&&f.down<=140){this.retreat(f);return}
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
        if(--f.enter===0&&f.role==='assist')this.start(f,moves[f.assist])
      }else if(f.action)this.act(f)
      else if(f.dash){if(--f.dash===0)f.vx*=.35}
      else if(f.role==='assist'&&standing(f)){
        f.role='exit';f.exit=16;return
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
      if(!float&&!f.dash&&(f.y>0||f.vy>0||f.fall)){
        f.y+=f.vy;f.vy-=gravity
        if(f.y>=ceiling){f.y=ceiling;f.vy=Math.min(0,f.vy)}
        if(f.y<=0){
          f.y=f.vy=f.airdash=f.jumps=f.airchain=0
          this.effect('dust',f.x,0,'#fff1dd',-f.dir,15,f.fall?1.65:.75)
          if(f.fall||!live(f)){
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
    contact(f,a,v,box,shot){
      const m=a.m,tc=this.teams[f.side],tv=this.teams[v.side]
      const info=a.contacts.get(v)||{count:0,last:-100}
      if(info.count>=m.hits||a.t-info.last<m.interval)return
      if(!live(v)||v.inv||v.down||v.role==='exit')return
      if(m.throw&&(v.stun||v.block||v.invThrow||!!v.y!==!!m.airThrow||v.role!=='point'))return
      info.count++;info.last=a.t;a.contacts.set(v,info)
      const isLast=info.count===m.hits, dir=shot?a.dir:f.dir
      if(shot&&isLast&&!m.returning)a.dead=true
      else if(shot&&!isLast)a.vx*=.24
      const dist=Math.abs(f.x-v.x),p=v.role==='point',t=tv.buttons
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
      const back=shot?dir:f.x<=v.x?1:-1
      const guarded=blockable&&signX(t)===back&&(m.guard==='low'?crouch:!high||!crouch)
      const x=v.x-dir*15,y=clamp(box.y,v.y+17,v.y+v.def.height*.82)
      const big=m.rank>=3
      if((m.id==='grab'||m.airThrow)&&this.frame-tv.throwAt<=6){
        this.call(tv,'Throw break!');v.vx=dir*13;v.inv=10;v.block=6;v.action=null
        f.action=null;f.block=6;f.vx=-dir*13;f.inv=10
        tv.queue=[];this.sound('clash',v);this.effect('guard',x,y,'#70ffff',-dir);return
      }
      a.hit=true
      if(shot)a.source.hit=true
      this.freeze=Math.max(this.freeze,m.cost?2:guarded?4:m.hits>1?3:big?7:4)
      if(guarded){
        v.block=big?15:10;v.invThrow=17;v.crouch=crouch;v.vx=dir*(m.hits>1?2:5)
        if(m.rank>=5)v.hp=Math.max(1,v.hp-Math.floor(m.damage*.15))
        this.effect('guard',x,y,'#5feaff',-dir,14,big?1.25:.89)
        this.sound('guard',v,{heavy:big,rapid:!isLast});this.meter(tv,.045);this.meter(tc,m.cost?0:.035)
        if(!shot&&dist<68)f.vx=-dir*3
        return
      }
      if(v.action?.armor>0&&!m.throw&&!m.cost&&v.hp>m.damage){
        v.action.armor--;v.hp-=Math.ceil(m.damage*.45)
        this.call(tv,'Armor!');this.sound('armor',v);v.flash=4
        this.effect('ring',x,y,'#ffeb74');return
      }
      a.confirmed=true
      if(shot)a.source.confirmed=true
      const scale=Math.max(m.cost?.52:.31,1-.059*tc.combo)
      const damage=Math.round(m.damage*scale*f.def.power*(f.role==='assist'?.76:1))
      if(p){
        // Count the first confirmed hit of each move, including projectiles.
        // Whiffs, guards and subsequent hits of a flurry don't advance a lesson.
        const source=shot?a.source:a
        if(!tc.combo){tc.route=[];tc.airHits=0;tc.lead=tc.units[0].id}
        if(f.y>0&&m.rank<5)tc.airHits++
        if(!source.listed&&f.role==='point'){
          tc.route.push(m.id)
          source.listed=true
        }
        tc.combo++;tc.damage+=damage;tc.best=Math.max(tc.best,tc.combo)
        tc.recent=tc.combo;tc.readout=tc.damage;tc.comboTime=69
        if(this.first){this.call(tc,'First hit!');this.first=false}
        if(tc.combo===6)this.call(tc,'Excellent!')
        if(tc.combo===12)this.call(tc,'Unreal!')
      }
      const danger=p&&!this.training&&v.hp>v.def.hp*.22
      v.hp=Math.max(this.training?1:0,v.hp-damage)
      if(danger&&v.hp>0&&v.hp<=v.def.hp*.22&&tv.units.filter(live).length===1)
        this.sound('danger',v)
      v.red=Math.max(v.hp,v.red-damage*.55)
      if(!v.hp)v.red=0
      v.action=null;v.stun=Math.max(9,m.stun-Math.max(0,tc.combo-6));v.block=v.walk=v.dash=v.enter=0
      v.hurt=tc.combo%2;v.flash=big?5:3;v.crouch=false
      v.dir=-dir
      const air=f.y>0&&m.rank<5
      if(!isLast){
        v.vy=m.rise?f.vy+.8:v.y>0?1.3:0
        v.vx=dir*(m.drive?.95:.42)
        if(m.drive&&v.y>0)v.vy=1.65
      }else if(air&&!m.spike){
        v.vy=3.45;v.vx=dir*m.push
        f.vy=2.9;f.vx=dir*1.75;v.stun=22
      }else{
        v.vx=dir*m.push
        v.vy=m.spike?-11:m.lift||(v.y>0?3.2:0)
        if(m.launch)v.stun=44
        if(m.knock||m.spike){v.fall=true;v.stun=58}
        if(m.bounce)v.bounce=true
      }
      if(m.throw){
        v.x=clamp(f.x-dir*46,32,width-32);v.dir=dir;v.vx*=-1
        f.dir=-dir;v.y=f.y+32;v.fall=true
        this.call(tc,m.name)
      }
      if(!live(v)){v.fall=true;v.vy=8;v.vx=dir*7;v.stun=90;this.freeze=13}
      else if(m.snap&&p){
        const idx=tv.units.findIndex((u,j)=>j>0&&live(u)&&u.role==='bench')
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
      if(p){tv.queue=[];tv.up=0}
      this.shake=Math.max(this.shake,(m.cost?4:m.throw?9:big?5:2))
      this.effect('hit',x,y,m.rank>=5?f.def.color:'#ffaf17',dir,14,big?1.28:.87)
      if(isLast&&big)this.effect('ring',x,y,'#fff8b7',dir,12,1.2)
      const impact=!isLast?'flurry':m.cost?'crash':m.throw?'throw':m.snap?'snap':m.launch?'launcher':
        m.spike?'spike':m.id.endsWith('k')&&m.rank<5?(big?'heavykick':'kick'):big?'heavy':'hit'
      this.sound(impact,v,{move:m.id,hit:info.count,combo:tc.combo,fatal:!live(v)})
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
        if(v.side!==s.f.side&&!s.dead&&touch(s,hurtbox(v)))pending.push([s.f,s,v,s,true])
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
    follow(){
      const a=this.point(0),b=this.point(1),cam=this.camera
      const top=Math.max(headroom(a),headroom(b))
      const rise=clamp((top-185)/72,0,1)
      // 304 px to the deck + 19 px of travel - 63 px of HUD and 4 px
      // of breathing room. At full extension the lens fits the whole arena.
      const fit=256,zoom=clamp(fit/top,640/width,1)
      // Both targets come from the same height. Feeding the last frame's
      // zoom into the lift made the camera reverse before a jump peaked.
      const lift=19*rise*rise*(3-2*rise)+Math.max(0,top*zoom-fit)
      cam.zoom+=(zoom-cam.zoom)*(zoom<cam.zoom?.19:.105)
      cam.y+=clamp((lift-cam.y)*(lift>cam.y?.19:.13),-1.6,1.6)
      // Follow horizontal motion independently. At a wall a wider lens
      // must show more of the arena, but that isn't a sideways camera pan.
      cam.track+=(clamp((a.x+b.x)/2,320,width-320)-cam.track)*.17
      const half=320/cam.zoom
      cam.x=clamp(cam.track,half,width-half)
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
        t.combo=0;t.damage=0;t.resetUsed=false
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
        t.resetUsed=false;t.route=[];t.lead=f.id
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
        if(--this.cinema.left===0){this.cinema=null;this.light=4}
        return
      }
      if(this.freeze){this.freeze--;return}
      this.frame++
      if(!this.training&&this.clock>0)this.clock--
      for(const t of this.teams){
        this.upkeep(t)
        this.control(t)
      }
      if(this.cinema)return
      for(const f of this.cast()){
        const trail=f.dash||f.action?.m.drive||f.action?.m.cost||f.action?.m.rise
        if(trail&&this.frame%2===0)f.shadow.unshift({x:f.x,y:f.y,dir:f.dir,pose:pose(f,this)})
        if(!trail||f.shadow.length>4)f.shadow.pop()
        this.advance(f)
      }
      this.separate();this.moveShots();this.collisions();this.follow()
      this.checkKO()
    }
  }

  // Dwell in 60 Hz ticks. Take two breaths, add the last row's signature
  // gesture to the second one, then settle. No game RNG or wall clock.
  const idleFirst=48,idleCount=9
  const rhythms=[
    [17,10,10,16,10,12, 9,17,9], // Kairo beckons
    [14,10,9,13,9,11, 10,14,10], // Nyx's scarf catches the wind
    [19,13,12,17,12,15, 11,17,12], // Brass resets a piston
    [14,9,10,14,10,12, 9,13,9], // Zuri shifts through her ginga
    [18,11,12,16,11,13, 10,16,11], // Rook flexes his claws
    [19,14,12,19,13,16, 13,18,13], // Akari turns her palm
    [18,13,12,18,12,12, 13,13,11], // Hex levitates
    [13,9,9,12,9,11, 9,11,9]      // Volt nods to the beat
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
  function pose(f,game){
    const n=game.frame+f.id*3
    if(f.down)return f.down<5&&live(f)?4:30
    if(!live(f)||f.fall||f.stun)return f.y>0?13:f.hurt?12:29
    if(f.block)return 3
    if(game.winner===f.side&&game.ko<88)return 31
    if(game.intro>55)return game.intro>72?44:47
    if(f.role==='exit')return 6
    if(f.enter)return 2
    if(f.action){
      const {m,t,reversal}=f.action,seq=m.anim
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
    if(f.walk)return [32,33,34,35][Math.floor(n/5)%4]
    return idlePose(f.id,idleTime(game),f.side)
  }
  Object.assign(R,{Match,Scene,pose,idlePose,idleAccent,idleTime,idleFirst,idleCount,clamp,locked,attackbox,hurtbox,active,toward,width})
})(globalThis.Riot)

