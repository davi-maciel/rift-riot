// The four traveling arenas. Each route has a physical deck, at least three
// moving depth bands, an approach and a destination that persists to the KO.
'use strict'
;((R)=>{
  const {World,hash,fade,smooth,mix,mod,tau}=R
  const {sin,cos,abs,PI,min,max}=Math
  Object.assign(World.prototype,{
    deck(){
      const {p,c,t,s,floor:f,pulse}=this
      const z=f.zoom,w=990*z,h=[96,94,101,96][s-4]*z,l=f.left-w/2
      const top=f.y-[29,28,32,30][s-4]*z
      const [name,sx,sy,sw,sh]=R.tiles['deck'+s]
      const col=['#60ffef','#56edff','#ff8716','#64fcff'][s-4]
      // Light from the underside, then the solid deck over its own glow.
      for(let i=-1;i<2;i++){
        p.glow(f.left+i*204*z,top+h-4,49,col+'ac')
      }
      c.drawImage(this.img[name],sx,sy,sw,sh,l,top,w,h)
      const y=top+h*[.744,.734,.826,.772][s-4]
      const lamps=[
        [[.5,28],[.219,8],[.781,8]],
        [[.121,24],[.324,23],[.5,27],[.677,23],[.878,24]],
        [[.345,25],[.5,58],[.655,25]],
        [[.184,35],[.379,22],[.5,40],[.621,22],[.816,35]]
      ][s-4]
      for(const [u,r] of lamps){
        const x=l+w*u
        const k=.47+.22*sin(t*3+u*6)+.48*pulse
        c.save();c.globalAlpha=fade(k)
        p.glow(x,y,r*z,col+'ba')
        if(s===5||s===4)p.circle(x,y,2.8*z,'#ddfff7')
        c.restore()
      }
      const a=(s===4?this.change*.22:s===5?.19+this.change*.09:s===7?this.warp()*.41:0)
      if(a>0){
        c.save();c.globalAlpha=a
        p.rect(l,top+4,w,h-9,s===4?'#ff9445':s===5?'#1831a5':'#a591ff')
        c.restore()
      }
      if(this.low)return
      // Running lights and a pressure wave from the last confirmed attack.
      const size=(this.g.tick-this.scene.hitAt)/60
      if(size<.57){
        const x=f.x+this.scene.pan*320
        c.save();c.globalAlpha=.72*(1-size/.57)
        for(let i of [-1,1])p.glow(x+i*size*365,y,30,col+'ee')
        c.restore()
      }
      const sweep=mod(t*.18,1)
      for(let j of [-1,1]){
        const x=f.left+j*w*.5*sweep
        p.rect(x-11,top+3,22,1.15,col+'99')
        p.rect(x-4,top+3,8,.84,'#fffef6')
      }
    },
    clouds(y,count,w,speed,depth,opacity=1){
      const {t,pan,c}=this
      const spacing=1080/count
      c.save();c.globalAlpha=fade(opacity)
      for(let i=0;i<count;i++){
        const x=mod(i*spacing+spacing*.28*sin(i*67)-pan*depth-t*speed,1080)-216
        const k=hash(i+14),width=w*(.71+k*.62)
        this.tile('cloud',x,y+60*hash(i+515)+8*sin(i+t*.47),width,0,1,i%2?-1:1,.5,.51,.51+.21*hash(i+53))
      }
      c.restore()
    },
    railway(){
      const {c,p,t,floor:f,pan}=this
      const span=336,v=mod(t*231+pan*.8,span),y=f.y-111
      // Parabolic cable sag between the moving bridge towers.
      c.save()
      for(let i=-1;i<4;i++){
        const x=span*i-v+64
        const points=[]
        for(let j=0;j<=16;j++){
          const a=j/16
          points.push(x+span*a,y+27+91*a*(1-a))
        }
        p.poly(points,'#43243a',3.2)
        p.poly(points,'#d6a15c',1.14)
        for(let j=1;j<8;j++){
          const a=j/8
          p.rect(x+a*span-.8,y+27+91*a*(1-a),1.65,70,'#503848')
        }
        this.tile('spire',x,y+70,94)
        this.glint(x,y-1,12,'#ffe597',.75+.25*sin(t*8+i))
      }
      p.rect(0,f.y-48,640,16,'#312137')
      p.rect(0,f.y-46,640,4,'#987267')
      for(let i=0;i<23;i++){
        const x=i*32-mod(t*312+pan*.87,32)
        p.poly([x,f.y-47,x+17,f.y-35,x+32,f.y-47],'#dc9c57',2)
      }
      c.restore()
    },
    express(){
      const {p,c,t,pan,change:q,age,egg,finale}=this
      const fog=sin(q*PI)**2
      if(q<.57){
        const m=this.vista('stage4',-7-min(t*5.5,83),-24+6*cos(.25*t),.12,866)
        this.falls(m,[[.675,.54,.021,.21,-.008],[.761,.48,.017,.216,-.009],[.935,.535,.005,.12]],.63)
        for(const [u,v,w] of [[.901,.617,.104],[.636,.69,.068]]){
          this.tile('prop',m.u(u),m.v(v),m.w*w,t*2.31,.96,1,.5,.5,.93)
        }
      }
      if(q>.41&&this.reveal<1){
        const m=this.vista('port',32-68*smooth(20,51,age)+sin(t*.15)*22,9*sin(t*.22),.12,845,smooth(.41,.57,q))
        this.glint(m.u(.59),m.v(.23),25,'#ffe4a2',.64+sin(t*2)*.34)
        for(let i=0;i<3;i++){
          const x=mod(t*(28+i*5)+i*270,930)-130-pan*.25
          const y=125+sin(t*.9+i)*9+i*25
          this.tile('zeppelin',x,y,47+i*15,.02*sin(t+i),.85)
        }
      }
      // Floating islands pass the car at three separate depths.
      const farX=mod(324-23*t-pan*.35,1160)-149
      const farY=107+10*sin(t*.74)
      this.tile('turbineIsle',farX,farY,90,-.016*sin(t*.74),.93)
      this.tile('prop',farX-29,farY+2,56,t*3.2)
      const isleX=mod(975-57*t-pan*.55,1380)-193
      this.tile('windmill',isleX,205+sin(.9*t)*5,128,0,.88)
      if(q<.6){
        this.tile('zeppelin',mod(346+37*t-pan*.26,996)-108,140+14*cos(t*.87),117,.056*sin(.73*t))
        this.gulls(mod(416+56*t-pan*.34,910)-77,76+21*sin(t*.74))
      }
      this.clouds(257,6,197,54,.47,.73)
      if(q>.48&&this.reveal<1){
        const swim=mod(this.travel,24),x=swim*83-182,y=143+33*cos(.61*swim)
        const w=174+35*finale
        this.swim('skywhale',x,y,w,-.14*sin(.61*swim),smooth(.48,.72,q),t*.385)
        for(let i=0;i<25;i++){
          const k=mod(t*1.55+hash(i),1),xx=x-w*.47-k*110
          p.circle(xx,y-5+sin(t*3+i)*24-19*k,.24+(1-k)*1.42,'#fffbba')
        }
        // The calf joins on the first crossing, trailing the adult by
        // almost two seconds with its own, faster fluke beat.
        const calf=smooth(.69,.93,q)
        if(calf)this.swim('skywhale',x-138-15*cos(t*.71),171+35*cos(.61*swim-.83),89,
          -.18*sin(.61*swim-.83),calf,t*.57+.21)
      }
      // The cab passes through an entire cloud bank, concealing the horizon
      // change while maintaining the cables and platforms in front.
      if(fog>.001){
        c.save();c.globalAlpha=fog
        p.rect(0,0,640,360,p.grad(0,10,0,315,'#99c7ff','#dff4ff','#e997ad'))
        this.clouds(3,5,374,104,.45,.79)
        this.clouds(128,5,346,133,.49,.95)
        c.restore()
      }
      if(this.late)this.midnight()
      if(egg<11.7){
        const x=egg*80-129,y=103+29*sin(egg*2.2)
        const angle=.32*cos(egg*2.2)
        for(let i=0;i<28;i++){
          const dt=i*.075
          c.save();c.globalAlpha=.55*(1-i/28)
          p.circle(x-46-dt*88,106+26*sin((egg-dt)*2.2)-sin(i*2)*4,3+i*.23,'#fffad3')
          c.restore()
        }
        this.tile('ace',x,y,111,angle)
        p.circle(x+cos(angle)*51,y+sin(angle)*51,2,'#e0fdff9a',1.1,9,angle)
      }
      this.clouds(279,6,267,153,.72,.82)
      this.railway()
      this.deck()
    },
    bubbles(count,depth=1,near=false){
      const {p,c,t,pan}=this
      c.save()
      for(let i=0;i<count;i++){
        const k=hash(i+543),v=t*depth*(46+68*k)
        const y=382-mod(v+420*hash(i),420)
        const x=mod(hash(i+111)*820-pan*depth,820)-86+sin(i+t*2.4)*6
        const r=(.58+2.35*k*k)*depth
        c.globalAlpha=near?.28:.55
        p.circle(x,y,r,'#93f9ff',r*.24)
        p.circle(x-r*.36,y-r*.48,r*.28,'#dcffff')
      }
      c.restore()
    },
    liftRails(){
      const {c,p,t,floor:f}=this
      const z=f.zoom,top=f.y-27*z
      for(const side of [-1,1]){
        const x=f.left+side*272*z
        if(x< -26||x>666)continue
        c.save();c.translate(x,0);c.scale(z,1)
        p.rect(-6,0,12,top,'#082333');p.rect(-4,0,8,top,'#32606f')
        p.rect(-2,0,3,top,'#73afab');p.rect(4,0,1,top,'#ad724e')
        p.rect(side*11,0,2,top,'#20475d')
        // The alternating stripes scroll up while the local cable guides
        // remain fixed to the car. Every eighth bundle carries a depth mark.
        const travel=t*85
        for(let i=0;i<32;i++){
          const y=i*12-mod(travel,12)
          if(y>top)break
          p.poly([-5,y+4,4,y], '#122b42',3)
          p.poly([-4,y+6,3,y+3],'#c48355',1)
        }
        for(let i=0;i<5;i++){
          const y=i*104-mod(travel,104)
          if(y>top-20||y< -15)continue
          const n=1+i+Math.floor(travel/104)
          p.rect(-8,y,16,13,'#201e31');p.rect(-7,y+1,14,10,'#9f6032')
          p.rect(-7,y+2,14,1,'#ffd670');p.rect(-5,y+5,10,3,'#082331')
          p.rect(-3,y+6,6,1,'#66fff7')
          if(!(n%3)){
            const u=side===-1?8:-47
            p.rect(u,y-1,39,15,'#102639')
            p.rect(u+1,y,37,1,'#ba935b')
            p.label(n*25+' m',u+19,y+7,9,'#b1ffff','center',35)
          }
        }
        p.rect(-13,top-19,26,21,'#092335')
        p.rect(-11,top-18,22,17,'#ae6735');p.rect(-11,top-17,22,2,'#ffe6a0')
        p.rect(-8,top-12,16,9,'#21415c')
        p.circle(0,top-13,4,'#9cded8');p.circle(0,top-13,2.5,'#dfffff')
        p.glow(0,top-13,22,'#a6ffffcd')
        c.restore()
        this.cone(x,top-14,3,x-side*(80+50*sin(t*.57)),7,60,'#9eeeff',.33+this.change*.61)
      }
    },
    hadal(){
      const {p,c,t,pan,age,change:q,finale,egg}=this
      const deep=smooth(.32,.68,q)
      if(q<.68){
        const m=this.map(913,.14,min(-1,-min(86,4.68*t)+this.air*.1-1))
        this.plate('stage5',m)
        for(let i=0;i<11;i++){
          const x=-81+hash(i+8)*884+sin(t*.7+i)*24
          this.cone(x,-10,6+hash(i)*18,x-47-54*sin(t*.39+i*.1),243+hash(i+.7)*132,43,'#adfaff',.13+.16*sin(i+t*1.6))
        }
        if(t<15)this.ripples(-t*4,45-t*4,112,'#dbffff',29)
      }
      if(q>.32&&this.reveal<1){
        const m=this.vista('wreck',22*sin(t*.099),21-min(52,max(0,age-18)*1.7),.15,871,deep)
        for(let i=0;i<15;i++){
          const x=m.u(.106+.012*i),y=m.v(.519-.007*i)
          if(sin(i+t*3.2)>.31)this.glint(x,y,5,'#ffaaf8',deep*.75)
        }
      }
      // Losing sunlight between the reef and the wreck makes the search
      // lights and the drifting translucent fauna dominate the crossing.
      const dark=sin(PI*q)**2
      c.save();c.globalAlpha=.87*dark
      p.rect(0,0,640,360,p.grad(0,0,0,360,'#022656','#020925','#0a0121'))
      c.restore()
      const school=(x,y,count,scale,dir)=>{
        for(let i=0;i<count;i++){
          const dx=hash(i+120)*111,dy=(hash(i+91)-.5)*(dx*.52+7)
          const k=1+hash(i+22)*.72
          this.tile('butterfly',x-dx*dir*scale,y+(dy+5*sin(i+t*3.2))*scale,(11+sin(t*4+i)*.73)*k*scale,
            .14*cos(t*4+i),.91,dir)
        }
      }
      for(let i=0;i<3;i++){
        const cycle=mod(t*.058+i*.315,1)
        const x=897-cycle*1063-pan*.3,y=77+i*62+18*cos(t*1.28+i*3.12)
        this.tile('ray',x,y,54+hash(i)*30,-.08*sin(t+2*i),.89,-1)
      }
      school(mod(292+t*57-pan*.24,920)-120,123+sin(t*1.03)*17,18,.55,1)
      if(q<.58){
        const swim=mod(t+2.65,22)
        const x=-137+swim*59-pan*.43,y=109+sin(t*.85)*15
        this.swim('shark',x,y,181,.093*cos(t*.83),.93*(1-smooth(.3,.58,q)),t*.6)
      }
      // Broken colonnades sit on successive outcrops of the trench walls.
      for(let i=0;i<4;i++){
        const side=i%2?1:-1
        const xx=320+side*(228+37*hash(i))-pan*.55
        const yy=mod(484+i*236-t*38,944)-198
        const w=85+31*hash(i)
        const a=1-smooth(.12,.5,q)
        this.tile('column',xx,yy,w,.02,a,-side,.5,1)
        this.tile('coral',xx-side*44,yy-5,w*.53,0,.75+.25*a,-side,.5,1)
        this.tile('shelf',xx,yy-3,402,0,a,-side,.627,.431)
        this.tile('dropoff',xx,yy-3,402,0,1-a,-side,.627,.43)
      }
      if(q>.09){
        for(let i=0;i<15;i++){
          const w=19+hash(i+77)*40
          const y=mod(110+i*161-t*(16+w*.26),483)-58
          const x=mod(160+hash(i+404)*825-pan*(w/104),825)-93+13*cos(t+i)
          const a=smooth(.09,.42,q)
          this.tile('jelly',x,y,w,.18*cos(t+i),a*.78)
          c.save();c.globalAlpha=a*(.54+.46*sin(t*3+i))
          p.glow(x+w*.12,y-w*.2,w*.7,'#ff85ff9a')
          c.restore()
        }
      }
      if(q>.65&&this.reveal<1){
        const u=mod(this.travel,23),x=908-u*79,y=141+23*sin(u*1.2)
        const k=smooth(.65,.94,q)
        this.tile('angler',x,y,222,.08*sin(u*1.2),k,-1)
        this.glint(x-73,y-10,27,'#fff422',k*(.72+.25*sin(t*5)))
        if(finale>.01){
          for(let i=0;i<3;i++){
            const y=mod(73+i*119-t*50,580)-95,x=mod(90+t*17+92*i,720)-40
            this.tile('octopus',x,y,49+i*9,.36*sin(t*2+i),finale)
          }
        }
      }
      if(this.late)this.trench()
      school(754-mod(87*t+318,1172)-pan*.69,206+22*sin(t*.65),10,1,-1)
      if(egg<12){
        const x=83*egg-140,y=139+sin(egg*1.56)*23+44*cos(egg*.9)
        this.cone(x+31,y+5,7,x+247,y+85+26*sin(egg),61,'#fff7a3',.79)
        this.tile('submarine',x,y,98,.077*cos(egg*1.2))
        this.glint(x+38,y,11,'#fffca1',.79)
        for(let i=0;i<18;i++){
          const a=mod(egg*1.7+hash(i),1)
          p.circle(x-48-a*74,y-a*a*42+sin(i+egg*5)*6,1+hash(i+88)*2,'#aefffe84',.78)
        }
      }
      this.bubbles(73,.78)
      this.liftRails()
      this.deck()
    },
  })
})(globalThis.Riot)

;((R)=>{
  const {World,hash,fade,smooth,mod,tau}=R
  const {sin,cos,abs,PI,min,max}=Math
  Object.assign(World.prototype,{
    cinders(count,d){
      const {p,c,t,pan}=this
      c.save()
      for(let i=0;i<count;i++){
        const k=hash(i+75),a=mod(hash(i)+t*d*(.25+.32*k),1)
        const x=mod(hash(i+765)*870-t*67*d-pan*d,870)-105+13*sin(a*5+i)
        const y=345-a*(186+hash(i+555)*186)
        c.globalAlpha=(1-a)*.86
        p.poly([x+3*k,y+5*k,x,y],i%3?'#ff9b32':'#fff889',.84*d)
      }
      c.restore()
    },
    firebird(age){
      const {p,c}=this
      const x=age*92-167,y=116+36*cos(age*1.47),w=154
      const a=age*4.76,stroke=sin(a),tilt=-.2*sin(age*1.47)
      const flap=-.56+.98*stroke
      // The two brass wings hinge independently around the bearing in the
      // body. A delayed rear stroke shows through between the longer feathers.
      const pivotX=x+w*.164,pivotY=y+w*.02
      for(let i=0;i<42;i++){
        const u=mod(hash(i)+age*.9,1)
        const px=x-49-u*173,py=124+36*cos((age-u)*1.47)+(hash(i+200)-.5)*33-39*u*u
        c.save();c.globalAlpha=.85*(1-u)
        p.poly([px,py,px+6,py+2],i%2?'#ffd139':'#ff4e2b',1.7)
        c.restore()
      }
      p.glow(x-56,y+5,60,'#ff5c1ab6')
      this.tile('wing',pivotX-2,pivotY,87,-.19+.93*sin(a-.67)+tilt,.93,1,.89,.85)
      this.tile('phoenix',x,y,w,tilt)
      this.tile('wing',pivotX,pivotY,102,flap+tilt,1,1,.9,.85)
      this.glint(pivotX,pivotY,19,'#fff48a',.6+.4*stroke)
    },
    haul(){
      const {c,p,t,pan}=this
      // A row of movable overhead ladles. Trolleys stay level while the
      // hanging cables swing under them and hot droplets fall ballistically.
      for(let i=0;i<3;i++){
        const x=mod(i*537+978-t*108-pan*.67,1611)-157
        const a=.145*sin(t*2+i*1.76),y=86+24*sin(t*1.16+i)
        if(x< -91||x>735)continue
        const ox=x+sin(a)*(y+44)
        p.poly([ox,-11,x,y-36],'#19112b',5)
        p.poly([ox-1,-11,x-1,y-36],'#b47548',1.3)
        for(let j=0;j<7;j++){
          const d=j/7
          p.circle(ox+d*(x-ox),-2+d*(y-33),2.1,'#1c1025',1.5,2)
        }
        this.tile('bucket',x,y,72,a)
        p.glow(x,y+1,45+sin(t*8)*8,'#ff46088f')
        for(let j=0;j<5;j++){
          const k=mod(t*.83+hash(j),1)
          const dx=x+26+44*k+6*hash(j+42),dy=y+6+229*k*k
          p.rect(dx,dy,1.44,2+k*9,'#ffb73e')
        }
      }
    },
    tunnel(opacity){
      const {p,c,t,pan}=this
      c.save();c.globalAlpha=opacity
      p.rect(0,0,640,360,p.grad(0,0,0,281,'#100b24','#522237','#ff570a'))
      for(let j=0;j<3;j++){
        const y=35+j*89
        p.rect(0,y,640,23,'#2c1729')
        p.rect(0,y+5,640,2,'#7f3b4d')
        for(let i=0;i<8;i++){
          const x=mod(i*122-t*124-pan*.44,976)-129
          p.rect(x,y+3,8,15,'#552735')
          p.rect(x+13,y+10,71,2,'#cf541f')
        }
      }
      for(let i=0;i<6;i++){
        const x=mod(180*i-t*143-pan*.6,1080)-189
        this.tile('cog',x,169+35*(i%2),194,-t*1.6)
        this.tile('cog',x+89,46,132,t*2.2)
      }
      for(let i=0;i<4;i++){
        const x=mod(327*i-273*t-pan*.76,1308)-177
        this.tile('girder',x,152,258)
        p.rect(x+53,91,74,2,'#ffc04d')
        p.rect(x-121,212,76,3,'#ff651b')
      }
      c.restore()
    },
    eruption(m){
      const {t,p,c}=this
      const x=m.u(.491),y=m.v(.306)
      const flare=.74+.21*sin(t*2.2)+.13*sin(t*6)
      p.glow(x,y,86*flare,'#ff7022b9')
      for(let i=0;i<55;i++){
        const power=hash(i+121)
        const a=mod(hash(i+55)+t*(.24+hash(i+14)*.29),1)
        const offset=(hash(i+690)-.5)*463
        const xx=x+offset*a,yy=y+216*a*a-(156+105*power)*a
        c.save();c.globalAlpha=fade(2.2-a*2.2)
        p.poly([xx-offset*.039,yy-(432*a-156-105*power)*.039,xx,yy],'#ff743e',1.5)
        p.rect(xx-1,yy,2,1.6,'#fff995')
        c.restore()
      }
      this.burst(x,y,mod(t,3.8),74,'#ffad3c',33,89)
    },
    furnace(){
      const {c,p,t,age,egg,pan,change:q,finale}=this
      const inside=smooth(.03,.28,q)*smooth(.95,.72,q)
      if(q<.51){
        const m=this.vista('stage6',49-min(135,7.46*t),-21,.19,854)
        const lava=m.v(.751)
        this.surface(this.img.stage6,m,332,425,364)
        this.falls(m,[[.71,.484,.02,.24,-.048],[.762,.474,.016,.188,-.04],[.79,.42,.024,.231,-.054],[.839,.422,.012,.143,-.012]],.77,'#ffe65c')
        this.ripples(lava,lava+69,65,'#ffcc3c',-34)
        p.glow(m.u(.793),m.v(.418),72+10*sin(t*4),'#ff57097d')
        c.save();c.beginPath();c.rect(m.u(.103),m.v(.30),m.w*.472,m.h*.18);c.clip()
        this.train(mod(243+t*56,775)-126-pan*.16,m.v(.469),88,4)
        c.restore()
        for(const [u,v] of [[.414,.248],[.466,.113],[.56,.228],[.64,.082]]){
          for(let i=0;i<6;i++){
            const k=mod(hash(i+4)+t*.57+u,1)
            p.circle(m.u(u)+k*k*42,m.v(v)-80*k,6+23*k,'#771f351b',0,.74)
          }
        }
        this.haul()
      }else if(this.reveal<1){
        const m=this.vista('caldera',23*cos(t*.24),-30+8*sin(t*.2),.21,841)
        this.surface(this.img.caldera,m,359,430,365)
        this.ripples(253,316,62,'#ffde6b',-56)
        this.eruption(m)
        for(let i=0;i<7;i++){
          const x=mod(198*i-t*(47+hash(i+2)*49)-pan*.54,1310)-109
          const w=57+hash(i+11)*88
          this.tile('rock',x,275+7*sin(i+t*2),w,0,1,1,.5,1)
          if(i%2)this.burst(x+4,256,mod(t+i,5.6),57,'#ff8628',19,92)
        }
      }
      if(this.late)this.forge()
      if(inside>0)this.tunnel(inside)
      if(q<.5){
        c.save();c.globalAlpha=1-smooth(.24,.5,q)
        for(let i=0;i<4;i++){
          const x=mod(363*i+441-t*210-pan*.78,1452)-191
          this.tile('girder',x,276,171)
          this.tile('cog',x-19,233,89,t*3.85)
          this.glint(x,159,20,'#ff4938',sin(t*4+i)*.5+.5)
        }
        c.restore()
      }
      const dx=mod(237+t*76-pan*.47,1155)-174,dy=145+sin(t*2.6)*12
      if(egg>10){
        p.poly([dx-13,dy+18,dx-3,dy+53,dx+15,dy+14],'#301831',1.7)
        this.tile('welder',dx,dy+46,45,.17*sin(t*2.6))
        this.tile('drone',dx,dy,77,.061*cos(t*2.6))
        for(let side of [-1,1]){
          p.glow(dx+side*27,dy+12,15+sin(t*14)*6,'#ff8d1ecc')
        }
      }
      if(egg<11.5)this.firebird(egg)
      this.cinders(79,.88+finale*.21)
      for(let i=0;i<15;i++){
        const x=mod(i*73-t*344-pan*.86,1095)-88
        p.rect(x,271,54,2,'#f47218')
        p.rect(x+12,266,43,1,'#ffe34e')
      }
      this.deck()
    },
    thruster(x,y,length,col='#65fcff'){
      const {p,c,t}=this
      const k=.91+.07*sin(t*58)
      c.save()
      p.poly([x+1,y-3,x-length*k,y,x+1,y+3],p.grad(x,y,x-length,y,'#fffffb',col+'ba',col+'00'))
      p.rect(x-length*.4,y-.56,length*.37,1.12,'#fff')
      p.glow(x,y,13,col+'e7')
      c.restore()
    },
    orbitLift(){
      const {t,p,c,pan,age}=this
      const opacity=1-smooth(6,11,age)
      if(opacity<=0)return
      c.save();c.globalAlpha=opacity
      for(const d of [-1,1]){
        const x=320+d*285-pan*.5
        p.rect(x-16,0,32,360,'#16204d')
        p.rect(x-12,0,24,360,'#2a4884')
        for(let j=-1;j<=4;j++){
          const y=mod(t*178,96)+j*96
          p.poly([x-10,y,x+11,y+47,x-10,y+96],'#0b1034',7)
          p.poly([x-9,y+1,x+11,y+47,x-9,y+96],'#5885a4',1.57)
          p.rect(x-19,y,38,21,'#0e1231');p.rect(x-17,y+1,34,14,'#476da5')
          p.rect(x-12,y+4,24,13,'#111748');p.rect(x-11,y+7,22,5,'#54f4ff')
          p.glow(x,y+8,18,'#60ddffb5')
        }
        p.rect(x-17*d,0,1.5,360,'#a3c3ff')
        p.rect(x+13*d,0,2,360,'#98578e')
      }
      c.restore()
    },
    jump(x,y,power){
      const {p,t,c,change:q}=this
      if(power<=0)return
      const intensity=this.low?.3:1
      c.save();c.globalAlpha=power
      p.rect(0,0,640,360,p.grad(0,0,0,360,'#1c0758','#0c1148','#4d0b72'))
      p.glow(x,y,210,'#6870ff96')
      // Project a field of fixed 3D stars through a moving camera. Near
      // particles accelerate away from the vanishing point, with longer trails.
      for(let i=0;i<216*intensity;i++){
        const u=mod(hash(i)+q*(this.low?1:4.8),1)
        const dx=cos(i*2.4001),dy=sin(i*2.4001)
        const dist=5+hash(i+91)*38
        const r=dist/(1.012-u),tail=r-dist/(1.072-u)
        if(r>591)continue
        const col=['#92e5ff','#ff92ed','#78a8ff','#ffe6ff'][i%4]
        p.poly([x+dx*(r-tail),y+dy*(r-tail),x+dx*r,y+dy*r],col,.45+r*.005)
      }
      for(let i=0;i<3;i++){
        const u=mod(i/3+q*3.2,1)
        const w=35/(1.04-u)
        c.globalAlpha=power*.65*smooth(0,.28,u)*intensity
        p.circle(x,y,w,'#7ccfff',1.6)
        p.circle(x,y,w*.97,'#de95ff',1)
      }
      c.globalAlpha=power
      p.glow(x,y,53+16*sin(t*3),'#77faff')
      p.glow(x,y,22,'#f8ffff')
      c.restore()
    },
    orbit(){
      const {p,c,age,t,pan,egg,finale,change:q}=this
      const warp=this.warp()
      const x=320-pan*.14,y=144+this.air*.22
      if(q<.57){
        const m=this.vista('stage7',42+10*cos(t*.42),min(age*3.1,37)-32,.13,843)
        p.glow(m.u(.822),m.v(.443),59,'#ffde8876')
        const xx=mod(598+t*32-pan*.23,913)-130,yy=119+sin(t*.84)*31
        this.tile('satellite',xx,yy,89,.18*sin(t*.62))
        this.glint(xx+26,yy,21,'#91faff',sin(t*4))
        const sx=mod(t*54-pan*.49+129,1100)-136,sy=201-t*3.5+sin(t)*10
        this.thruster(sx-58,sy+7,72,'#ff9658')
        this.tile('shuttle',sx,sy,129,-.083)
      }else if(this.reveal<1){
        this.vista('rings',48*cos(t*.12),-16+14*sin(t*.21),.11,871)
        const cx=mod(180+33*t-pan*.27,1051)-176,cy=164+25*sin(t*.57)
        this.thruster(cx-100,cy,93)
        this.thruster(cx-100,cy+28,77)
        this.tile('cruiser',cx,cy,218)
      }
      for(let i=0;i<84;i++){
        const u=mod(hash(i)*873-t*(2+hash(i+55)*17)-pan*.07,875)-125
        const v=mod(hash(i+23)*436+t*4.2,436)-27
        const k=.5+.4*sin(t*3.8+i)
        if(i%10===0)this.glint(u,v,6,'#e4ccff',k)
        else p.rect(u,v,.56+hash(i),.7+hash(i+19),'#e5fbffc9')
      }
      this.jump(x,y,warp)
      if(q<.58){
        // Approach the ring on a curved trajectory and pass through its center.
        const toward=smooth(3,18,age)
        const gateX=x-(1-toward)*104,gateY=y-(1-toward)*24
        const w=103+146*toward+1124*smooth(.08,.55,q)
        const a=1-smooth(.41,.57,q)
        this.tile('portal',gateX,gateY,w,t*.33,a)
        for(let i=0;i<8;i++){
          const theta=i*tau/8+t*.33
          this.glint(gateX+cos(theta)*w*.36,gateY+sin(theta)*w*.36,12,
            i%2?'#47ecff':'#ffe683',a*(.62+.34*sin(t*3+i)))
        }
      }
      if(q>.66&&this.reveal<1){
        // A belt of tumbling bodies. Each size has a separate orbit speed.
        for(let i=0;i<14;i++){
          const u=hash(i+24),w=14+u*u*66
          const x=mod(i*279-t*(25+w*1.22)-pan*(.2+u*.53),1262)-203
          const y=48+225*hash(i+638)+11*sin(i+t*.82)
          this.tile(i%3?'stone':'crystal',x,y,w,i+t*(.7-u*1.6),smooth(.66,.94,q))
        }
        if(finale>0){
          for(let i=0;i<3;i++){
            const sx=mod(t*212-i*97,1830)-410-pan*.48,sy=144+47*sin(t*1.33-i*.48)+i*38
            this.thruster(sx-38,sy+6,91)
            this.tile('racer',sx,sy,86,.1*cos(t*1.33-i))
          }
        }
      }
      if(this.late)this.singularity()
      this.orbitLift()
      this.rescue()
      this.deck()
    },
    rescue(){
      const {egg,p,t}=this,warp=this.warp()
      // The pilot drifts into view. A saucer braking overhead collects the
      // castaway, then banks away. This small story is gated by seven hits.
      if(egg<12){
        const arrest=smooth(0,4.6,egg),depart=smooth(8.1,11,egg)
        const lift=smooth(5,7.2,egg),lock=smooth(4,4.7,egg)*smooth(8,7.25,egg)
        const ux=804-arrest*481-578*depart,uy=97+sin(egg*2.3)*5-108*depart
        const px=815-494*smooth(.7,4.94,egg),py=191+14*sin(egg*1.64)-81*lift
        this.cone(ux,uy+21,13,ux,257,61,'#beff66',lock)
        this.tile('cosmo',px,py,64-38*lift,egg*1.38,1-smooth(.65,1,lift))
        this.tile('saucer',ux,uy,113,-.09*sin(egg*2.1)-.21*depart)
        this.glint(ux,uy+24,21,'#adff54',lock)
      }
      for(let d of [-1,1]){
        const x=this.floor.left+d*217*this.z,y=this.floor.y-34*this.z
        p.poly([x-32,y+12,x-17,y-6,x+21,y-6,x+27,y+12],'#140f34')
        p.rect(x-16,y-4,35,4,'#9b90b8')
        p.rect(x-11,y-4,25,2,'#b2fcff')
        p.glow(x,y-4,24+16*warp,'#37e9ffad')
      }
    }
  })
})(globalThis.Riot)
