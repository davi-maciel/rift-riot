// Lighting directors. Positions use the same lens and matrix stack as the
// scenery. Each lamp follows its parent, including tilt, dolly and parallax.
'use strict'
;((R)=>{
  const S=R.Sets,{norm,point,tint,smooth,mod,mix}=S
  const {hypot,cos,sin,abs,min,max}=Math
  // Neon Ward can show the counter light, both cars, two beacons,
  // the courier, the broadcast and all three street lamps at once.
  // Reserve the same eight combat lights and optional inspection lamp.
  const scenic=12,count=scenic+9
  const rgb=c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]
  const dye=s=>typeof s==='string'?parseInt(s.slice(1),16):s
  const bolts=[0xff5724,0x20d7ff,0x42dfff,0xe24bff,0x54aaff,0xff4777,0xb936ff,0xcbff25]
  const impact={hit:1.3,guard:.83,burst:1.2,frost:.62,phase:.65,lift:.53,ring:.34,launch:.8}
  function row(v,center,span){
    return [v[0]/span,v[1]/span,v[2]/span,-(v[0]*center[0]+v[1]*center[1]+v[2]*center[2])/span]
  }
  class Rig{
    constructor(){
      this.positions=new Float32Array(count*4)
      this.colors=new Float32Array(count*4)
    }
    begin(w){
      this.w=w;this.total=0;this.limit=scenic
    }
    lamp(x,y,z,radius,c,strength,mist=.4){
      if(this.total>=this.limit||strength<.004||radius<1||z< -550)return
      const k=1+z/S.focal
      if(abs(x-320)>340*k+radius||abs(y-146)>248*k+radius)return
      const a=this.total++*4,p=this.positions,h=this.colors
      p[a]=x;p[a+1]=y;p[a+2]=z;p[a+3]=radius
      h[a]=(c>>16&255)*strength/255;h[a+1]=(c>>8&255)*strength/255
      h[a+2]=(c&255)*strength/255;h[a+3]=mist
    }
    combat(){
      const {g,low,floor,ox,oy}=this.w
      if(!g.teams||low)return
      const z=floor.zoom,left=floor.x-ox-g.camera.x*z,ground=floor.y-oy
      const add=(x,y,r,col,i,fog=.3)=>this.lamp(left+x*z,ground-y*z,-21*z,z*r,col,i,fog)
      // The active hit box is also the light source. Remote pillars, assists
      // and simultaneous team hypers each use their own target and colour.
      for(const f of g.cast()){
        const a=f.action,m=a?.m
        if(!m||m.rank<5||m.throw||a.t<=0||a.t>=m.start+m.active)continue
        const box=R.attackbox(f),color=bolts[f.id]
        if(a.t<m.start){
          const strength=smooth(0,m.start,a.t)
          add(f.x+27*f.dir,f.y+76,m.cost?169:121,color,strength*(m.cost?1.25:.74))
        }else if(box){
          const s=smooth(m.active+1,m.active-min(6,m.active*.37),a.t-m.start)
          if(m.type==='beam'){
            for(let j=0;j<3;j++)add(f.x+f.dir*(72+201*j),f.y+72,238,color,s*1.67,.56)
          }else{
            const r=m.cost?246:m.pillar?191:145
            add(box.x,box.y,r,color,s*(m.cost?1.87:1.08),m.cost?.65:.29)
          }
        }
      }
      for(const s of g.shots)if(!s.dead)add(s.x,s.y,124+1.9*s.w,bolts[s.f.id],s.m.spread?.69:1.37,.62)
      for(let i=g.fx.length-1;i>=0&&this.total<count;i--){
        const fx=g.fx[i],level=impact[fx.kind]
        if(!level)continue
        const glow=level*(1-fx.age/fx.life)**2
        if(glow>.04)add(fx.x,fx.y,109+42*min(2,fx.size),dye(fx.color),1.45*glow,.64)
      }
    }
    finish(){
      const w=this.w,{params:p,low,pan,air,s,t,change:q,reveal:b,age,late}=w
      const {source,illumination}=p
      let [x,y]=source
      p.search=[0,0,0,0]
      let tone=0xffffff,gain=1,soft=.45,ray=.4,haze=.4,star=.25
      let dir=[-.59,-.7,.77],shade=0x516ca4,spill=0,reflect=.23
      // Light angle controls both volumetric visibility and the length of
      // cast shadows. The focal point can be offscreen, as under the sea.
      if(s===0){
        const night=smooth(.24,.85,q),d=1-night
        x=mix(x,source[2],night);y=mix(y,source[3],night)
        dir=[-.64,-.47-.39*night,1.04]
        tone=tint(0xffb45f,0x8aafff,night);shade=tint(0x7451a6,0x3941ac,night)
        gain=.76+.51*d;soft=.65;ray=.26+.54*d;haze=.24+.31*d;star=.17+.69*d;reflect=.59
        this.lamp(652,169,42,405,0xff5366,.23+night*.19,.32)
      }else if(s===1){
        const eclipse=q*(1-b)
        dir=[-.73,-.65,.91]
        tone=tint(0x99caff,0xff7149,eclipse);shade=0x623696
        gain=1.1-.17*eclipse;soft=.63;ray=.71-.15*eclipse;haze=.67;star=.47;reflect=.39
        this.lamp(112-.58*pan,196+air*.46,113,342,0xf7433b,.58,.3)
        this.lamp(545-.74*pan,105+air*.57,125,311,0xff7251,.62,.52)
      }else if(s===2){
        const dark=illumination[2],v=1-.94*dark
        x=324;y=37;dir=[.3,-.83,.57]
        shade=0x432977;tone=0x49cfff
        gain=.56*v+.11;ray=.23*v;haze=.38*v;soft=.5;star=0;reflect=.82
        this.lamp(33-.5*pan,98+air*.38,89,465,0xff1164,v*1.21,.63)
        this.lamp(564-.48*pan,100+air*.38,74,442,0x06ccff,v*1.24,.68)
        this.lamp(360,236,218,329,0x6c32ff,.65*v,.37)
        // Two independently steered cones descend through the rain. Their
        // centres briefly cross on the action plane during the blackout.
        const sweep=smooth(13,14.04,age)*smooth(22.47,17.74,age)
        const [blue,pink]=S.crossings.spots(t)
        p.search=[blue-.39*pan,pink-.39*pan,
          14+.081*(pink-blue),sweep*(low?.38:.68+.46*dark)]
      }else if(s===3){
        dir=[.48,-1.19,.65]
        shade=0x285b9d;tone=0xffedab
        gain=1.14;ray=.94;haze=.89;star=.58;soft=.77;reflect=.12
        this.lamp(381+56*sin(t*.72),310,159,380,0x00efd9,.36,.38)
      }else if(s===4){
        const night=smooth(.33,.75,b),clouds=1-.91*sin(night*Math.PI)
        x=mix(x,source[2],night)-.084*pan;y=mix(y,source[3],night)+.097*air
        dir=[mix(-.78,.53,b),-.72+.29*q-.52*b,1.07]
        tone=tint(tint(0xffeaa7,0xff9963,q),0x79b8ff,b);shade=tint(0x6a659e,0x3a367b,b)
        spill=illumination[0]
        gain=1.16-.36*b+spill*.87;ray=(.83-.29*b)*clouds;haze=.56+.29*b;star=(.72-.41*b)*clouds;soft=.64;reflect=.31
        if(spill)this.lamp(illumination[1]+12,27,85,813,0x7aaaff,1.13*spill,.92)
      }else if(s===5){
        dir=[.27,-1.46,.53]
        tone=tint(0x6ffaff,0x677aff,q);shade=tint(0x0b3971,0x3b2989,q)
        gain=1.17-.43*q;soft=.65;ray=.81-.32*q;haze=.88-.29*q;star=0;reflect=.49
        for(const d of [-1,1])this.lamp(320+d*242,291,68,286,0x00cbff,.62+.15*b,.79)
      }else if(s===6){
        const bloom=illumination[0],gala=smooth(.06,.96,q)
        dir=[-.56+.71*gala,-1.01,.82]
        x=mix(source[0],319,gala);y=mix(source[1],36,gala)
        shade=tint(0x453f9e,0x472669,gala);tone=tint(0x92ccff,0xffd08a,gala)
        gain=1.03+.16*bloom;soft=.73;ray=.26+.12*gala;haze=.44;star=.12+.08*bloom;reflect=.42
        for(const d of [-1,1]){
          this.lamp(320+238*d,195+18*cos(t*.68+d),149,385,d>0?0xff816b:0x369dff,.63+.25*gala,.49)
          this.lamp(320+166*d,265,82,330,0x2fffe4,.17+.49*b+.36*bloom,.4)
        }
      }else{
        const surge=illumination[1]
        x=mix(mix(472-.09*pan,source[0],surge),source[2]-73,b)
        y=mix(mix(173-min(age*2.7,35)+.12*air,source[1],surge),source[3]+33,b)
        dir=[.67-.97*b,-.48,1.15]
        tone=tint(tint(0xffbd7e,0x7de9ff,q),0xff8b35,b);shade=0x503e9c
        gain=1.21+.23*surge;soft=.75;ray=.18+.52*surge;haze=.13;star=.53+.16*surge;reflect=.53
        this.lamp(source[0],source[1],137,482,0x42acff,.46*(1-q)+.91*surge,.59)
        this.lamp(552,145,181,528,0x6defff,.22+.53*q,.29)
      }
      const L=norm(dir),right=norm([L[2],0,-L[0]]),up=S.cross(right,L)
      const centre=[320,143,443]
      p.lightX=row(right,centre,1030)
      p.lightY=row(up,centre,772.5)
      p.lightZ=row(L,centre,-3720)
      p.lightDir=L
      p.sunlight=[...rgb(tone).map(v=>v*gain),soft]
      p.penumbra=[...rgb(shade),reflect]
      p.airlight=[x+w.ox*.46,y+w.oy*.46,ray,star]
      p.optics=[haze,spill,0,0]
      const set=this.total
      this.limit=count-1
      this.combat()
      // Only the live lighting desk supplies an additional, movable lamp.
      // Project its screen position onto the selected depth plane.
      const work=w.p.workLight
      if(work){
        const k=1+work.z/S.focal
        this.limit=count
        this.lamp(320+(work.x-w.ox-320)*k,146+(work.y-w.oy-146)*k,
          work.z,work.range,work.tint,work.strength,.39)
      }
      p.film=[this.total,set,0,0]
      p.lampAt=this.positions;p.lampRGB=this.colors
    }
  }
  S.BatchList.prototype.illuminate=function(x,y,z,r,color,intensity,mist){
    const m=this.m,k=hypot(m[0],m[4],m[8])
    this.w.rig.lamp(...point(m,x,y,z),k*r,color,intensity*this.strength,mist)
  }
  S.Rig=Rig;S.lampLimit=count
})(globalThis.Riot)
