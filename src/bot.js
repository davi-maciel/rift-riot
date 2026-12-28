'use strict'
;((R)=>{
  const {B,toward,locked,moves}=R
  const {abs,min,max}=Math
  const delay=[16,13,10,7]
  const charge=R.fighters.map(f=>f.skills.findIndex(id=>R.motionById[id][0]==='['))
  const stored=(t,id)=>R.motionById[id][1]==='2'?t.lowSince:t.backSince
  const canCall=u=>u?.role==='bench'&&u.hp>0&&!u.cool
  const weight=(g,options)=>{
    let total=0
    for(const [,score] of options)total+=score
    let k=g.random()*total
    for(const [key,score] of options)if((k-=score)<0)return key
    return null
  }
  // Estimate time to the leading edge, allowing for flight height,
  // downward arcs and the two legs of Zuri's returning ring.
  function incoming(g,f){
    let first,eta=Infinity
    for(const s of g.shots){
      if(s.f.side===f.side||s.dead)continue
      const radius=s.w+21*f.def.scale,step=abs(s.vx),vx=f.y?f.vx:0
      const turn=s.m.returning&&s.age<35?35-s.age:0
      for(let leg=0;leg<=(turn?1:0);leg++){
        const start=leg*turn,dir=leg?-s.dir:s.dir
        const dx=(f.x-s.x+(vx-s.vx)*start)*dir,approach=step-vx*dir
        if(dx< -radius||approach<=0&&dx>radius)continue
        const n=max(start+(approach>0?max(0,(dx-radius)/approach):0),(s.m.arm||0)-s.age)
        if(n>=eta||n>38||n>s.life||turn&&!leg&&n>turn||s.m.returning&&s.age+n>76)continue
        const y=s.y+(s.vy||0)*n-.5*(s.gravity||0)*n*(n-1)
        const foot=max(0,f.y+f.vy*n-.25*n*n)
        if(y-s.h>foot+f.def.height+10||foot>max(y,s.y)+s.h+9)continue
        eta=n;first=s
      }
    }
    return {eta,shot:first}
  }
  // The CPU submits the same masks as a controller. Shortcuts cover the
  // first four techniques. Other specials and all heavy versions must
  // actually roll the stick or hold a charge before pressing a button.
  class Bot{
    constructor(side,level=1){
      this.side=side;this.level=level;this.think=0;this.hold=0
      this.next=0;this.last=null;this.strategy=0
      this.pattern=[];this.guardUntil=0;this.seen=null
      this.plan=[];this.closing=0
    }
    // Learn visible attacks, including alternating light/medium strings.
    // A third repeated action can be anticipated before it becomes active.
    observe(g,o){
      const a=o.action,now=g.frame
      if(this.rival!==o){
        this.rival=o;this.pattern=[];this.guardUntil=0
        this.read=this.volley=this.throwing=this.react=false
        this.seen=null;this.guardLow=false;this.closing=0
      }
      const list=this.pattern
      while(list.length&&now-list[0].at>158)list.shift()
      if(!list.length)this.read=this.volley=this.throwing=false
      if(!a||a===this.seen||a.t<delay[this.level])return
      this.seen=a
      const m=a.m,n=this.level===3?2:3
      list.push({at:now,id:m.id,projectile:m.projectile,grab:m.throw})
      if(list.length>7)list.shift()
      this.read=list.filter(q=>q.id===m.id).length>n
      this.volley=!!m.projectile&&list.filter(q=>q.projectile).length>=n
      this.throwing=!!m.throw&&list.filter(q=>q.grab).length>=n
      this.react=g.random()<(this.volley?[.34,.54,.68,.86]:[.11,.25,.61,.86])[this.level]
      this.guardLow=m.guard!=='high'&&!(o.y&&m.rank<5)
    }
    technique(g,f,index,heavy=false){
      const fw=toward(f),back=toward(f,-1)
      if(index<4&&!heavy)return B.skill|[0,fw,B.down,back][index]
      const code=R.motionById[f.def.skills[index]]
      const input=R.motionSequence(code,heavy,f.dir)
      if(code[0]==='['){
        // Down-back also blocks during the charge. Credit only the
        // frames really spent holding the required direction.
        const start=stored(g.teams[this.side],f.def.skills[index])
        input.fill(back|B.down,0,R.chargeFrames)
        input.splice(0,start===null?0:min(g.frame-start,R.chargeFrames))
      }
      this.hold=0;this.plan=input
      return this.plan.shift()
    }
    // Choose among the actual shapes of this fighter's three supers.
    // Ranged attacks need a clear startup window. A parry needs contact,
    // and a command throw cannot take a defender out of hitstun.
    hyper(g,f,o,d,mode,eta=Infinity){
      const t=g.teams[this.side],options=[]
      if(t.meter<1||o.down||o.inv>6||o.fall&&o.vy<0&&o.y<74)return
      const up=o.y-f.y,confirm=mode==='combo',zone=mode==='zone'
      if(confirm&&(!o.stun||o.hp<=19))return
      f.def.hypers.forEach((id,i)=>{
        const m=moves[id],a=o.action
        if(m.grounded&&f.y||m.throw&&(confirm||f.y||o.y||o.invThrow||o.stun||o.block))return
        if(zone&&f.y>135&&!m.target&&id!=='reaper'&&id!=='prism'&&id!=='mirror')return
        let w=1,impact=m.start
        if(m.target&&d>m.target+55)return
        if(m.drive){
          impact+=max(0,(d-m.reach-16)/m.drive)
          if(impact>m.start+m.active*.62||up>m.high||up< m.low-93)return
          if(zone&&impact>m.inv+5&&!m.armor)return
          w=confirm?5:2
        }
        switch(id){
          case 'nova':if(up>158||up< -116)return;w=zone?7:3;break
          case 'meteor':w=up>92?7:d>240?3:1;break
          case 'caldera':if(o.y>43)return;w=o.crouch?1:3;break
          case 'mirror':
            if(confirm||!(eta<16||d<137&&a&&a.t>=delay[this.level]&&!a.m.throw&&a.t<a.m.start+a.m.active))return
            w=14;break
          case 'prism':w=up>123||d>221?8:1;break
          case 'rail':w=d>178||zone?7:2;break
          case 'anvil':w=o.y>119||d>317?8:1;break
          case 'anthem':case 'pack':case 'dragon':case 'reaper':
            if(up>m.high+20||up< -106&&id!=='reaper')return
            impact+=max(0,(d-(id==='reaper'?254:140))/24)
            w=d>205||up>88?5:1;break
          case 'encore':w=d>162?6:2;break
          case 'summit':if(d>97)return;w=11;break
          case 'lotus':w=d<213&&o.y<54?4:1;break
          case 'gate':w=d>288||o.y>180?5:1;break
          case 'bubble':if(d>278)return;w=d<173?3:1;break
          case 'live':case 'sun':case 'eclipse':w=zone||up>112?8:3;break
        }
        if(id!=='mirror'&&!m.armor&&eta<impact+11&&eta>m.inv-1-(m.drive?7:14))return
        if(confirm&&impact>o.stun+3&&o.stun)return
        if(mode==='punish'&&impact>10)return
        options.push([i,w])
      })
      if(!options.length)return
      const i=weight(g,options)
      return B.hyper|[0,toward(f),toward(f,-1)][i]
    }
    // Judge trajectory, range, projectile travel and remaining hitstun.
    // A standing throw, a falling heel and a charge all need different
    // openings. Unavailable techniques never enter the weighted choice.
    special(g,f,o,d,mode='open'){
      const options=[],up=o.y-f.y,t=g.teams[this.side]
      const aerial=!!f.y,chain=mode==='combo',anti=mode==='anti'
      f.def.skills.forEach((id,i)=>{
        const code=R.motionById[id],charge=code[0]==='['
        const heavy=this.level>0&&g.random()<[0,.16,.29,.39][this.level]
        const m=heavy?R.heavies[id]:moves[id]
        if(m.airOnly&&!aerial||aerial&&(m.throw||m.grounded||m.leap||m.pillar||m.counter||m.rise&&f.rose))return
        const saved=stored(t,id)
        if(charge&&(saved===null||g.frame-saved<24)&&(chain||aerial||d<176||o.action))return
        if(m.throw&&(chain||o.y||o.invThrow||o.stun||o.block))return
        const reach=m.reach+15+(m.step||0)*(m.start-1)+(m.drive||0)*min(13,m.active)
        let score=1
        if(m.projectile){
          if(chain&&d<130||d<93||aerial&&f.y>o.y+72)return
          if(m.arm){
            if(abs(d-m.offset)>112)return
            score=1.7
          }else if(m.groundBurst)score=d>159?2:1
          else if(m.angle)score=up>40?4:1.8
          else score=d>194?4:1.1
        }else if(m.warp)score=d>151?5:1
        else if(m.dive){
          if(f.y<32||up>55||d>reach+84)return
          score=9
        }else if(m.counter){
          if(!o.action||o.action.t<delay[this.level]||chain||d>140||o.action.m.throw)return
          score=2
        }else{
          if(m.target?d>m.target+36:d>reach)return
          if(up>m.high+(m.rise?30:0)||up<m.low-109)return
          if(m.throw)score=o.crouch||o.walk===-o.dir?9:4
          else if(m.rise||m.high>210)score=anti?7:chain?3:1.6
          else if(m.barrier)score=o.action?.m.projectile?9:1
          else if(m.target)score=d>136?4:1
          else if(m.drive)score=d>109?4:2
          else if(m.reel)score=d>156?4:1
          else if(m.guard)score=m.guard===(o.crouch?'high':'low')?4:1.5
          else score=2
        }
        if(anti&&m.high<120&&!m.angle)return
        if(chain&&m.start+(i>3||heavy?4:0)>o.stun+4&&o.stun)return
        if(charge&&saved!==null&&g.frame-saved>=26)score*=5
        options.push([[i,heavy],score])
      })
      const choice=weight(g,options)
      if(choice)return this.technique(g,f,...choice)
      return aerial?d<123?B.hk:toward(f):d<121?B.hp:B.skill
    }
    // Nyx, Brass and Rook can bank a real charge during recovery, block
    // or stun. Cash it out if the opponent advances into the right lane.
    release(g,f,o,d){
      const i=charge[f.id],id=f.def.skills[i],since=stored(g.teams[this.side],id)
      if(since===null||g.frame-since<R.chargeFrames||o.down||o.inv>5||o.fall)return
      if(this.strategy>.42&&o.y<67&&o.vx*f.dir>-2)return
      const m=moves[id],close=d<m.reach+18+m.drive*(m.rise?6:9)
      if(!close||o.y>m.high+17||o.action?.m.cost)return
      return this.technique(g,f,i,d>m.reach||g.random()<.41)
    }
    // Navigate a projectile lane, then attack while descending. Preserve
    // momentum until the jump-in is in range. Gliders can cut diagonally
    // back down after clearing the leading projectile.
    approach(g,f,o,d,fw,back,eta,shot,reserve){
      const now=g.frame,t=g.teams[this.side],master=this.level===3
      const guard=back|(!f.y&&shot?.m.guard==='low'?B.down:0)
      if(f.y){
        // Air guard can check the top pellet of a spread on the way up.
        // Once clear, use a ground-targeted super from above the next shot.
        if(shot&&eta<6)return guard
        if(o.y>f.y+90)return back
        if(this.volley&&t.meter>=1&&f.y>155&&d>158&&eta>19&&f.vy<5){
          const punish=this.hyper(g,f,o,d,'zone',eta)
          if(punish)return punish
        }
        if(f.y<=o.y+135&&f.vy<=3&&d<117){
          this.closing=0
          if(f.y<=o.y+102&&d<96)return B.lp
          return B.hk
        }
        if(f.y>131&&f.vy<5&&d>184&&f.airdash<f.def.dashes&&eta>12){
          return B.dash|fw|(f.def.glide&&f.y>178&&d<235?B.down:0)
        }
        if(f.vy<0&&d<181&&f.y>112&&(f.id===0||f.id===5)&&
          !g.shots.some(s=>s.f.side!==this.side&&s.m.returning)&&g.random()<.25){
          this.closing=0;return this.technique(g,f,6,d<109)
        }
        if(d>79+max(0,f.vx*f.dir)*7)return fw
        return f.vx*f.dir>1?back:0
      }
      if(this.closing&&this.closing<now-60)this.closing=0
      if(this.closing>now&&t.downAt===now-1&&!(t.buttons&B.up))return B.up|fw
      const ready=!o.inv&&!o.down,a=o.action
      if(a?.m.projectile&&a.t>=delay[this.level]&&a.t<a.m.start){
        const m=a.m,travel=max(0,d-(m.offset||52)-m.radius-21)
        if(m.speed)eta=min(eta,m.start-a.t+travel/m.speed)
      }
      if(ready&&d<123){
        if(d<98&&eta>3)return B.lp
        if(eta>5)return B.lk
      }
      if(ready&&t.meter>=1&&(this.volley||eta<17)&&
         (d>123||eta<8)&&g.random()<(master?.89:.59)){
        const punish=this.hyper(g,f,o,d,'zone',eta)
        if(punish)return punish
      }
      if(ready&&f.id===5&&eta<13&&eta>=2)return B.skill|back
      if(ready&&(f.id===1||f.id===6)&&(eta<12||d>254))return B.skill|back
      // The small opening after a push block is enough to leave the
      // corner. Waiting for an entire volley to pass can pin us forever.
      if(eta<=(f.inv>=5?7:11))return guard
      if(!t.assistLock&&reserve&&d>173&&g.random()<(master?.45:.26))return reserve
      if(ready&&this.volley&&d>164&&f.id===6&&d<309&&eta>14)return fw|B.skill
      if(ready&&f.id===5&&d>195&&eta>=15&&eta<=24&&g.random()<.48)return this.technique(g,f,5)
      if(ready&&f.id===2&&d<187&&eta>8&&(!shot||shot.m.hits===1))return fw|B.skill
      this.closing=now+66;this.hold=0;this.think=0
      return B.down
    }
    defend(g,f,o,d,fw,back,reserve){
      const a=o.action,m=a?.m,level=this.level,master=level===3,now=g.frame
      const reaction=delay[level],recovery=a?a.t-m.start-m.active+1:0
      const {eta,shot}=incoming(g,f)
      const low=()=>back|(!f.y&&(shot?.m.guard==='low'||this.guardLow)?B.down:0)
      const team=g.teams[this.side]
      const response=()=>{
        const left=m.total-a.t
        const reach=k=>{
          const n=f.def.normals[k]
          return n.reach+(f.def.scale-1)*58+o.def.scale*21+n.step*(n.start-1)
        }
        if(o.y>60)return B.down|B.hp
        // This response lands during recovery. Even an armored move
        // can be punished with a normal here, so keep the meter.
        if(left>=8&&d<reach('hp')-2)return B.hp
        if(left>=5&&d<reach('lk')-2)return B.lk
        if(d<reach('lp')-1)return B.lp
        if(d<reach('lk')&&left>=2)return B.lk
        if(this.read&&d<192&&team.meter>=1)return this.hyper(g,f,o,d,'punish',eta)
        if(this.read&&d<154&&m.rank<5&&!f.y)return fw|B.skill
        return 0
      }
      if(f.block){
        this.hold=low();this.think=0
        if(f.block===7&&this.read&&d<130&&team.meter>=1&&!team.tagLock&&reserve&&g.random()<.29)return reserve
        if(!shot&&f.block===1&&recovery>0&&m.total-a.t>=4&&
          (this.read||g.random()<(master?.89:.54))){
          const move=response()
          if(move)return move
        }
        if(f.block===6&&!f.y&&(this.volley||!this.read&&g.random()<.14))return B.dash|low()
        return low()
      }
      if(f.dash)return
      // A repeated floor eruption can cover the entire gap between
      // fighters. Wait for its active column to fade, then punish the
      // recovery from range or leap over the next low wave.
      if(a&&m.target&&!m.cost&&a.t>=reaction&&this.read&&d>138){
        if(recovery<0)return low()
        if(team.meter>=1){
          const punish=this.hyper(g,f,o,d,'zone',eta)
          if(punish)return punish
        }
        if(!f.y&&m.high<162&&this.closing<=now){
          this.closing=now+62;this.hold=0;this.think=0
          return B.down
        }
      }
      if(!f.y&&charge[f.id]!==-1&&eta>7){
        const move=this.release(g,f,o,d)
        if(move)return move
      }
      if(this.throwing&&d<94&&!f.y&&!o.down&&!o.stun&&!f.invThrow){
        if(o.action?.m.throw&&recovery>0)return B.hp
        return B.up|fw
      }
      const windup=a&&a.t>=reaction&&m.projectile
      if(!o.down&&!o.stun&&(this.closing>now||this.volley||
          (windup||shot&&shot.age>=reaction)&&this.react&&d>103)){
        return this.approach(g,f,o,d,fw,back,eta,shot,reserve)
      }
      if(shot&&eta<14&&(this.react||this.read||now<this.guardUntil))return low()
      if(a&&recovery>=0&&a.t>=reaction&&d<175&&(this.read||this.react)&&!o.down){
        const hit=response()
        if(hit){this.think=0;this.hold=0;return hit}
      }
      if(now<this.guardUntil&&d<170&&(!a||recovery<0))return low()
      if(a&&recovery<0&&a.t>=reaction&&this.react&&!m.throw&&
        d<max(142,m.reach+42+(m.drive||0)*8,m.target||0,m.cost?550:0))return low()
      if(!this.read||f.y||o.down||o.stun||o.block||f.inv>5)return
      if(d<139){
        if(!a||recovery<0)return low()
      }else if(!this.think||this.think<0||this.hold===fw){
        this.hold=0;this.think=6
        if(!team.assistLock&&reserve&&g.random()<.46)return reserve
        if(team.meter>=1&&d<245&&g.random()<.65)return this.hyper(g,f,o,d,'punish',eta)
        if(d>200&&g.random()<.31)return fw|B.up
        return B.skill
      }
    }
    input(g){
      const t=g.teams[this.side],f=t.units[0],o=g.foe(f),a=f.action
      if(g.ko||g.intro||g.done||g.clinch)return this.hold
      const d=abs(f.x-o.x),up=o.y-f.y
      const fw=toward(f),back=toward(f,-1)
      const rand=()=>g.random(),pick=arr=>arr[Math.floor(rand()*arr.length)]
      const level=this.level
      // The super flash is visible for over half a second. Give the CPU
      // one delayed chance to notice it. Only the input changes. An
      // attack already in progress still has to finish its recovery.
      if(g.cinema&&g.cinema.side!==this.side){
        if(this.flash!==g.cinema){
          this.flash=g.cinema;this.notice=g.tick+delay[level];this.cover=null
        }
        if(g.tick===this.notice&&rand()<[.24,.49,.72,.89][level]){
          this.cover=o.action;this.closing=this.think=this.extend=0
          this.plan.length=0
        }
      }
      if(this.cover&&this.cover===o.action&&!a&&!f.stun&&!f.down){
        const m=this.cover.m
        if(this.cover.t<m.start+m.active){
          if(m.throw&&d<105&&!f.y)return back|B.up
          return back|(m.guard==='low'&&!f.y?B.down:0)
        }
      }
      if(g.freeze||g.cinema)return this.hold
      const charging=level>=2&&charge[f.id]!==-1&&!f.y?back|B.down:0
      if(this.last!==f){
        this.last=f;this.think=0;this.next=0;this.hold=0;this.extend=0;this.burstTried=false
        this.plan=[];this.closing=0
      }
      const skill=mode=>this.special(g,f,o,d,mode)
      const one=canCall(t.units[1]),two=canCall(t.units[2])
      const reserve=one&&(!two||t.units[1].hp>=t.units[2].hp)?B.a1:two?B.a2:0
      this.observe(g,o)
      // Lower difficulties only act on a familiar pattern occasionally.
      // Finish a jump already underway even when the next shot fools us.
      const alert=level>=2||this.closing>g.frame||this.react&&(this.read||this.volley||this.throwing)
      if(locked(f)&&this.plan.length)this.plan=[]
      if(f.block)return alert?this.defend(g,f,o,d,fw,back,reserve):
        back|(t.buttons&B.down)|(rand()<.017*level?B.dash:0)
      if(!f.stun)this.burstTried=false
      if(locked(f)){
        this.think=level===0?7:3;this.next=0;this.extend=0;this.closing=0
        if(level>=2){
          this.think=0;this.hold=0
          if(f.stun||f.down){
            this.guardLow=o.action?.m.guard!=='high'&&!o.y
            this.guardUntil=g.frame+(level===3?11:7)
          }
        }
        if(level>=2&&f.stun&&!this.burstTried&&t.meter>=2&&!o.action?.m.cost&&
          g.teams[1-this.side].combo>=4&&f.hp<f.def.hp*.52){
          this.burstTried=true
          if(rand()<(level===3?.62:.29))return B.a1|B.a2
        }
        return charging
      }
      if(this.plan.length)return this.plan.shift()
      if(this.extend)return --this.extend===0?B.lp:0
      if(a){
        if(this.lastAttack!==a){
          this.lastAttack=a;this.next=0
          this.strategy=rand()
        }
        const confirmed=a.confirmed
        if(a.m.cost===1&&!a.group&&confirmed&&!this.next&&level>=2){
          // Hand off near the last hit. Cancelling on the first spark
          // would forfeit most of an expensive multi-hit super.
          const landed=a.contacts.get(o)?.count||0
          if(landed<max(1,a.m.hits-1))return charging
          this.next=1
          if(reserve&&!t.tagLock&&t.meter>=1&&o.stun>=7&&o.hp>76&&!o.inv&&
            !o.down&&abs(up)<105&&rand()<.32){
            const follow=moves[t.units[reserve===B.a1?1:2].def.hyper]
            if(!follow.drive||d<follow.reach+follow.drive*9)return B.down|reserve
          }
          return charging
        }
        // Break Spin has a unique cancel. Take its third hit into
        // Pinwheel before the normal finish knocks the rival away.
        if(a.m.id==='spin'&&level>=2&&confirmed&&!this.next&&!f.y&&!o.fall&&o.stun&&d<128){
          if((a.contacts.get(o)?.count||0)<3)return 0
          this.next=1;return B.down|B.skill
        }
        if(a.hit&&!this.next){
          this.next=1
          if(this.strategy<[.44,.77,.95,1][level]){
            if(a.m.launch&&confirmed)return B.up
            // Repeat the same light to link its medium. A short string
            // preserves reach for a launcher or a unique command normal.
            const link=f.def.normals.mk.launch&&a.m.id==='lk'?.66:.36
            if(confirmed&&level>=1&&d<94&&a.m.rank<=2&&this.strategy<link){
              return (a.m.rank===1?B.lp:B.lk)|(a.m.id.startsWith('c')?B.down:0)
            }
            if(a.m.rank<2)return B.lk
            if(a.m.rank<3){
              if(level>=2&&confirmed&&!f.y&&d<105&&o.stun>moves[f.def.command].start&&
                this.strategy<.19)return fw|B.hp
              return B.hp|(f.y||rand()>.62?0:B.down)
            }
            if(level>=2&&confirmed&&!t.resetUsed&&t.meter>=1&&a.m.id==='hp'&&!o.y&&d<93&&rand()<.24){
              this.extend=3;return B.dash|fw
            }
            if(confirmed&&a.m.rank>=3&&a.m.rank<=5&&!a.m.throw&&t.meter>=1&&rand()<.29+.1*level){
              const superMove=this.hyper(g,f,o,d,'combo')
              if(superMove)return superMove
            }
            if(a.m.rank===3)return f.y||rand()>.36?B.hk:skill('combo')
            if(a.m.rank===4&&!f.y)return skill('combo')
          }
        }
        return charging
      }
      if(alert){
        const defense=this.defend(g,f,o,d,fw,back,reserve)
        if(defense!==undefined)return defense
      }
      const danger=(o.action&&d<138&&o.action.t>=delay[level])||
        g.shots.some(s=>s.f.side!==this.side&&(f.x-s.x)*s.dir>0&&abs(f.x-s.x)<145)
      if(level<2&&danger&&this.think>0&&this.think%4===0&&rand()<[.08,.26][level]){
        this.hold=back|(o.action?.m.guard==='low'||!o.y&&rand()<.25?B.down:0)
        this.think=7
      }
      if(f.y>0&&o.stun&&d<96&&abs(up)<65&&t.combo>0&&t.combo<5)return B.lp
      if(this.think-->0)return this.hold
      this.think=pick([6,9,12,16])+[12,3,0,-2][level]
      this.hold=0
      if(!f.y&&reserve&&f.hp<f.def.hp*.36&&t.units.some((u,j)=>j&&u.hp>f.hp+140)&&!t.tagLock&&rand()<.66)return B.down|reserve
      if(o.down>8){
        // A trap or a delayed splash takes time to arm. Set it up as
        // they land so the field becomes dangerous when they stand.
        if(!f.y&&o.down>14&&level>=1){
          if(f.id===6&&d>87&&d<310&&rand()<.46)return this.technique(g,f,6,d>192)
          if(f.id===7&&d>134&&d<391&&rand()<.46)return this.technique(g,f,6,d>258)
        }
        this.hold=d<76?back:fw;return this.hold
      }
      if(!f.y&&t.meter>=2&&d<209&&o.y<116&&!o.down&&!o.inv&&o.hp>210){
        const live=t.units.filter(u=>u.hp)
        if(live.length>1&&t.meter>=live.length&&live.every(u=>u===f||u.role==='bench')&&
          rand()<(level===0?.065:.18))return B.down|B.hyper
      }
      if(level>=2&&!f.y&&d<104&&t.meter>=1&&!o.down&&!o.inv&&o.red-o.hp>135&&
        g.teams[1-this.side].units.slice(1).some(u=>u.hp&&u.role==='bench')&&rand()<.23)return B.a1|B.a2
      if(d>138){
        const chance=rand()
        this.hold=fw
        if(!t.assistLock&&reserve&&chance<.19)return reserve|fw
        if(chance<.47&&f.y<110)return skill()
        if(chance<.62&&f.y===0)return B.up|fw
        if(chance<.8)return B.dash|fw
        return this.hold
      }
      if(up>72)return skill('anti')
      if(rand()<[.29,.16,.08,.04][level]){
        this.hold=back|(rand()<.5?B.down:0);return this.hold
      }
      if(!t.assistLock&&reserve&&rand()<.17)return reserve
      if(f.y>0)return pick([B.lp,B.hp,B.hk,B.lk])
      if(t.meter>=1&&rand()<.09){
        const superMove=this.hyper(g,f,o,d,'open')
        if(superMove)return superMove
      }
      if(d<84&&!o.y&&!o.invThrow&&!o.stun&&rand()<.2)return f.id===4||f.id===2?back|B.skill:B.grab
      if(d>95)return rand()<.46?skill():pick([B.hp,B.hk,fw|B.dash,fw|B.up])
      if(rand()<.23)return skill()
      return pick([B.lp,B.lp,B.down|B.lk,B.lk,B.hp,B.down|B.hp,B.down|B.hk])
    }
  }
  R.Bot=Bot
})(globalThis.Riot)
