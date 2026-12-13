'use strict'
;((R)=>{
  const {B,toward,locked}=R
  // The CPU submits the same bit masks as a controller. Its reaction delay,
  // guard choices, follow-ups and risk tolerance depend on difficulty.
  class Bot{
    constructor(side,level=1){
      this.side=side;this.level=level;this.think=0;this.hold=0
      this.next=0;this.last=null;this.strategy=0
    }
    input(g){
      const t=g.teams[this.side],f=t.units[0],o=g.foe(f),a=f.action
      if(g.ko||g.intro||g.done||g.freeze||g.cinema)return this.hold
      const d=Math.abs(f.x-o.x),up=o.y-f.y
      const fw=toward(f),back=toward(f,-1)
      const rand=()=>g.random(),pick=arr=>arr[Math.floor(rand()*arr.length)]
      const level=this.level
      if(this.last!==f){
        this.last=f;this.think=0;this.next=0;this.hold=0;this.extend=0;this.burstTried=false
      }
      const skill=()=>pick([B.skill|fw,B.skill|B.down,B.skill|back,B.skill])
      const reserve=t.units[1].hp>=t.units[2].hp?B.a1:B.a2
      if(f.block)return back|(t.buttons&B.down)|(rand()<.017*level?B.dash:0)
      if(!f.stun)this.burstTried=false
      if(locked(f)){
        this.think=level===0?7:3;this.next=0;this.extend=0
        // Decide once per incoming combo. Saving meter for an escape can
        // help an expert CPU protect a lead with very little life left.
        if(level>=2&&f.stun&&!this.burstTried&&t.meter>=2&&!o.action?.m.cost&&
          g.teams[1-this.side].combo>=4&&f.hp<f.def.hp*.52){
          this.burstTried=true
          if(rand()<(level===3?.62:.29))return B.a1|B.a2
        }
        return 0
      }
      if(this.extend)return --this.extend===0?B.lp:0
      if(a){
        if(this.lastAttack!==a){
          this.lastAttack=a;this.next=0
          this.strategy=rand()
        }
        const confirmed=a.confirmed
        if(a.hit&&!this.next){
          this.next=1
          if(this.strategy<[.44,.77,.95,1][level]){
            if(a.m.launch&&confirmed)return B.up
            if(a.m.cost&&confirmed&&level>=2&&t.meter>=1&&rand()<.15)return B.down|reserve
            if(a.m.rank===1)return B.lk
            if(a.m.rank===2)return B.hp|(f.y||rand()>.62?0:B.down)
            if(level>=2&&confirmed&&!t.resetUsed&&t.meter>=1&&a.m.id==='hp'&&!o.y&&d<93&&rand()<.24){
              this.extend=3;return B.dash|fw
            }
            if(confirmed&&a.m.rank>=3&&a.m.rank<=5&&t.meter>=1&&rand()<.29+.1*level)return B.hyper
            if(a.m.rank===3)return f.y||rand()>.36?B.hk:skill()
            if(a.m.rank===4&&!f.y)return skill()
          }
        }
        return 0
      }
      const danger=(o.action&&d<138&&o.action.t>=[12,7,4,2][level])||
        g.shots.some(s=>s.f.side!==this.side&&(f.x-s.x)*s.dir>0&&Math.abs(f.x-s.x)<145)
      if(danger&&this.think>0&&this.think%4===0&&rand()<[.08,.26,.46,.66][level]){
        this.hold=back|(o.action?.m.guard==='low'||!o.y&&rand()<.25?B.down:0)
        this.think=7
      }
      if(f.y>0&&o.stun&&d<96&&Math.abs(up)<65&&t.combo>0&&t.combo<5)return B.lp
      if(this.think-->0)return this.hold
      this.think=pick([6,9,12,16])+[12,3,0,-2][level]
      this.hold=0
      if(!f.y&&f.hp<f.def.hp*.36&&t.units.some((u,j)=>j&&u.hp>f.hp+140)&&!t.tagLock&&rand()<.66)return B.down|reserve
      if(!f.y&&t.meter>=3&&t.units.every(u=>u.hp)&&rand()<(level===0?.065:.18))return B.down|B.hyper
      if(level>=2&&!f.y&&d<104&&t.meter>=1&&o.red-o.hp>135&&
        g.teams[1-this.side].units.slice(1).some(u=>u.hp&&u.role==='bench')&&rand()<.23)return B.a1|B.a2
      if(o.down>8){this.hold=d<76?back:fw;return this.hold}
      if(d>138){
        const chance=rand()
        this.hold=fw
        if(!t.assistLock&&chance<.19)return reserve|fw
        if(chance<.32&&f.y<110)return B.skill
        if(chance<.47)return fw|B.skill
        if(chance<.62&&f.y===0)return B.up|fw
        if(chance<.8)return B.dash|fw
        return this.hold
      }
      if(o.y-f.y>72)return B.down|B.skill
      if(rand()<[.29,.16,.08,.04][level]){
        this.hold=back|(rand()<.5?B.down:0);return this.hold
      }
      if(!t.assistLock&&rand()<.17)return reserve
      if(f.y>0)return pick([B.lp,B.hp,B.hk,B.lk])
      if(t.meter>=1&&rand()<.09)return B.hyper
      if(d<84&&rand()<.2)return f.id===4||f.id===2?back|B.skill:B.grab
      if(d>95)return pick([B.hp,B.hk,B.skill|fw,fw|B.dash,B.skill,fw|B.up])
      if(rand()<.23)return skill()
      return pick([B.lp,B.lp,B.down|B.lk,B.lk,B.hp,B.down|B.hp,B.down|B.hk])
    }
  }
  R.Bot=Bot
})(globalThis.Riot)
