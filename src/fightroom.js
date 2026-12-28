// A live face-off between team select and the versus card. Render the
// two actual leads on the arena's action plane, independent of a Match.
'use strict'
;((R)=>{
  const {ink,cream,gold,pink,aqua,teams,fighters,assistTypes,stages,roomOptions}=R
  const {sin,cos,round,PI}=Math
  const mark=s=>s?530:110
  // Radius at the widest stance of each fighter, plus clearance for a boot.
  const footlights=[61,80,91,65,94,62,60,67]

  // Start a new camera take on entry, even when returning to the same
  // venue after the guide or a finished match. Keep effects local to paint.
  function frame(p,a){
    const start=a.tick-a.elapsed,id=a.arena
    let shot=p.roomView
    if(!shot||shot.start!==start){
      shot=p.roomView={start,id,at:start,direction:0,readyAt:[null,null]}
    }
    if(id!==shot.id){
      shot.direction=(id+stages.length-shot.id)%stages.length===1?1:-1
      shot.at=p.now;shot.id=id
    }
    for(let s=0;s<2;s++){
      if(!a.online.ready[s]||p.lowFX)shot.readyAt[s]=null
      else if(shot.readyAt[s]===null)shot.readyAt[s]=p.now
    }
    return shot
  }
  function readySpark(p,id,s,t,x,y){
    const col=teams[s],c=p.c,r=footlights[id]+2.6*sin(t*.057)
    c.save()
    p.circle(x,y,r,col+'5b',0,.104)
    p.circle(x,y,r,col,1.5,.104)
    if(!p.lowFX){
      for(let i=0;i<18;i++){
        const u=(R.hash(i)+t/69)%1,h=R.hash(i+12),angle=i*1.62+t*.013
        c.globalAlpha=.73*sin(u*PI)
        p.bar(x+cos(angle)*r,y-u*(58+38*h),1.5,3+7*h,col,1)
      }
    }
    c.restore()
  }
  function arena(p,a,t,shot){
    const stage=a.arena,c=p.c,seconds=p.lowFX?2:2+(p.now-shot.at)/60
    const g=R.viewStage(stage,seconds,seconds,-1,true)
    // The camera can pan past distant scenery. The marks and the floor
    // stay together, including on the four moving decks.
    if(!p.lowFX)g.camera.track=480+65*sin(t*.0049+stage*1.7)
    if(!p.world)p.world=new R.World(p)
    c.save();c.translate(0,-76)
    const lit=p.world.plan?.(g),floor=lit||p.backdrop(g)
    const feet=round(floor.y),body=lit&&p.raster('bodyLayer')
    const action=p.c=p.raster('actionLayer')
    for(let s=0;s<2;s++){
      const id=a.picks[s][0],f=fighters[id]
      if(!f)continue
      const x=mark(s),dir=s?-1:1,scale=f.scale,pose=R.idlePose(id,t,s)
      if(!lit){
        p.circle(x,feet,58*scale,ink+'79',0,.14)
        p.circle(x,feet,40*scale,ink+'b3',0,.13)
      }
      if(a.online.ready[s])readySpark(p,id,s,t,x,feet)
      p.emblem(id,t,x,feet,dir,scale)
      if(lit)p.c=body
      p.sprite(id,pose,x,feet,dir,scale,1,s&&id===a.picks[0][0]?'alt':null)
      p.c=action
    }
    if(lit)action.drawImage(body.canvas,0,0)
    for(let s=0;s<2;s++){
      const id=a.picks[s][0],f=fighters[id]
      if(f)p.gesture(id,t,s,mark(s),feet,s?-1:1,f.scale)
    }
    p.c=c
    if(lit)p.world.draw(g,{action:action.canvas,body:body.canvas})
    else{
      c.save();c.imageSmoothingEnabled=false;c.drawImage(action.canvas,0,0);c.restore()
    }
    p.world.front()
    c.restore()
    if(!p.lowFX&&shot.direction&&p.now-shot.at<16){
      const x=-140+890*(p.now-shot.at)/16,dir=shot.direction
      c.save()
      if(dir<0){c.translate(640,0);c.scale(-1,1)}
      p.bar(x-50,0,87,275,stages[stage].tint+'29',64)
      p.bar(x+40,0,6,275,cream+'49',64)
      c.restore()
    }
    p.rect(0,0,640,90,p.grad(0,0,0,90,ink+'e6',ink+'3f',ink+'00'))
    p.rect(0,224,640,62,p.grad(0,224,0,286,ink+'00',ink+'35',ink))
    p.rect(0,281,640,54,p.grad(0,281,0,334,ink,'#15164f'))
  }

  function names(p,a,s,flash){
    const n=a.online,c=p.c,col=teams[s],ready=n.ready[s],me=a.side===s
    const name=n.names?.[s]||'Player '+(s+1)
    const dark=s?'#681433':'#125077'
    c.save()
    if(s){c.translate(640,0);c.scale(-1,1)}
    p.bar(-18,8,264,32,ink+'ef',9)
    p.bar(-18,8,264,32,p.grad(0,0,246,0,dark+'c7',dark+'19',dark+'00'),9)
    p.bar(-18,8,63,32,col,9)
    p.bar(-18,40,264,2,col,1)
    p.bar(249,8,3,32,col,9);p.bar(255,8,1.5,32,col,9)
    p.bar(-18,42,148,18,ready?col:ink+'e4',6)
    if(flash<1){
      c.save();p.bar(-18,8,264,32,col+'36',9);c.clip()
      p.bar(291*flash-36,8,24,32,cream+'55',10)
      p.bar(291*flash-43,8,4,32,cream+'77',10)
      c.restore()
    }
    c.restore()
    const x=v=>s?640-v:v
    p.big('P'+(s+1),x(26),25,18,ink,'center')
    // Usernames can include emoji, non-Latin glyphs and stacked accents.
    // Isolate the type from the seat number and the readiness tab.
    c.save();c.beginPath();c.rect(s?399:59,8,182,32);c.clip()
    p.big(name,x(65),25,21,cream,s?'right':'left',0,170)
    c.restore()
    const status=ready?'Ready':a.picks[s].length===3?'Standby':'Picking'
    p.label(me?'You':'Rival',x(25),51,9.3,ready?ink:col,'center')
    p.rect(x(51),46,1,10,ready?ink+'80':cream+'7f')
    if(ready){
      p.poly([x(66)-4,51,x(66)-1,54,x(66)+5,47],ink,2)
      p.label(status,x(96),51,10.3,ink,'center')
    }else p.label(status,x(90),51,9.7,cream,'center')
  }
  function board(p,a){
    const n=a.online,[l,r,d]=n.record||[0,0,0]
    p.poly([258,0,382,0,366,56,345,61,295,61,274,56],ink+'fb')
    p.big(n.wins[0],299,21,26,aqua,'center',0,30)
    p.big(n.wins[1],341,21,26,pink,'center',0,30)
    p.bar(317,14,4,15,cream,4)
    p.label(roomOptions[2].text(n.rules.target),320,46,9.8,gold,'center')
    const draws=d?'     /     '+d+(d===1?' draw':' draws'):''
    if(l||r||d){
      const hw=d?96:65
      p.bar(317-hw,60,hw*2,17,ink+'ed',6)
      p.label('All time     '+l+'  –  '+r+draws,320,69,9.5,cream,'center',hw*2-13)
    }
  }
  function lineup(p,a,s,flash){
    const col=teams[s],c=p.c,base=s?416:15,list=a.picks[s]
    for(let j=0;j<3;j++){
      const x=base+69*(s?2-j:j),y=246
      const id=list[j],f=fighters[id],w=61
      p.bar(x-1,y-1,w+2,61,col,6)
      p.bar(x,y,w,59,ink,6)
      if(f){
        c.save()
        p.bar(x+1,y+1,w-2,57,ink,6);c.clip()
        p.face(id,x,y,w+6,60,!!s)
        p.rect(x,y+25,w+9,36,p.grad(0,y+25,0,y+60,ink+'00',ink+'74',ink))
        if(flash<1){
          const q=242*flash-69*j
          if(s){c.translate(2*x+w+6,0);c.scale(-1,1)}
          p.bar(x+q-28,y,22,60,cream+'60',15)
          p.bar(x+q-39,y,6,60,col+'67',15)
        }
        c.restore()
        p.big(f.name,x+32,y+49,14,cream,'center',2,w-3)
        p.text(assistTypes[a.assists[s][id]].toUpperCase(),x+31,317,9.1,col,'center','Tech',0,1,66)
      }else p.big(j+1,x+32,y+30,20,col,'center')
    }
  }
  function selector(p,a,ready){
    const n=a.online,id=a.arena,arena=stages[id],y=127
    p.bar(259,y-37,116,16,ink+'ea',6)
    p.label(n.ready[0]?'Arena locked':a.side?'P1 chooses arena':'Choose arena',320,y-29,9.5,gold,'center')
    p.big(arena.name,320,y+1,31,ink,'center',5,166)
    p.big(arena.name,320,y,31,p.grad(0,-12,0,19,cream,cream,arena.tint),'center',4,166)
    p.bar(259,y+20,119,8,ink+'d4',3)
    for(let j=0;j<stages.length;j++)p.bar(263+14*j,y+22,11,4,j===id?gold:'#b7c6e8a3',1)
    if(!a.side&&!ready){
      for(const d of [-1,1]){
        const x=320+103*d
        p.bar(x-16.5,y-17,26,31,ink+'ed',7)
        p.poly([x-d*4,y-9,x+d*3,y-2,x-d*4,y+5],gold,3)
        p.zone(x-18,y-21,36,42,d===1?'right':'left')
      }
    }
    if(id===2&&R.broadcastStyles){
      if(p.scheme!=='touch')p.wardStation(230,164)
      else{
        p.bar(245,163,144,24,ink+'ee',6)
        p.label('TV',265,175,10,aqua,'center')
        p.big(R.broadcastStyles[R.broadcastStyle],326,175,12,cream,'center',0,85)
        p.poly([374,171,380,175,374,179],gold)
        p.zone(245,160,150,30,'station')
      }
    }
    p.bar(235,197,164,26,ink+'ed',7)
    if(n.canEdit){
      p.bar(235,197,3,26,aqua,7)
      p.zone(235,192,172,36,'rules')
    }
    for(let i=0;i<2;i++){
      const x=254+80*i,o=roomOptions[i]
      R.ruleIcon(p,i,x,210,aqua)
      p.big(o.text(n.rules[o.key]),x+36,211,13.7,cream,'center',0,52)
    }
    p.rect(319,202,1,15,'#707aaa')
  }
  function actions(p,a){
    const n=a.online,ready=n.ready[a.side],full=a.picks[a.side].length===3
    const options=[n.offered?'Starting':ready?'Cancel ready':full?'Ready up':'Pick team','Edit team']
    if(n.side&&!ready&&!n.offered&&performance.now()<n.rulesNoticeUntil){
      p.bar(258,221,118,14,gold,6)
      p.label('P1 updated rules',320,228,9.3,ink,'center')
    }
    options.forEach((label,i)=>{
      if(i&&(ready||!full))return
      const on=a.index===i,y=239+i*32
      p.bar(234,y+2,164,27,on?pink:ink,8)
      p.bar(234,y,164,27,on?gold:'#141337',8)
      if(on&&!n.offered){
        const cursor=p.lowFX?0:1.6*sin(p.now*.098)
        p.poly([247+cursor,y+7,255+cursor,y+13,247+cursor,y+20],ink)
        p.bar(394,y,4,27,ink,8)
      }
      p.big(label,320,y+14,16,on?ink:cream,'center')
      if(!n.offered)p.zone(235,y-2,171,31,'choice',i)
    })
    if(ready)p.label(n.offered?'Syncing':'Waiting for rival',320,286,10,aqua,'center')
    else{
      p.bar(234,303,164,24,ink,8)
      const touch=p.scheme==='touch'
      if(!touch)p.glyph(R.binding('C',p.scheme),254,315,15)
      p.label('Controls & combos',touch?320:331,315,touch?10.9:10,aqua,'center',touch?150:129)
      p.zone(235,302,170,29,'guide')
    }
    footer(p,a,ready,full)
  }
  function footer(p,a,ready,full){
    const n=a.online
    if(p.scheme==='touch'){
      p.rect(0,332,640,28,'#07071bf7')
      const commands=[...(n.canEdit?[['Rules','rules']]:[]),...(!ready?[['Leave','back']]:[]),
        [a.sound.mute?'Sound off':'Sound on','mute'],['Full screen','fullscreen']]
      commands.forEach(([label,key],i)=>{
        const x=10+i*110
        p.bar(x,335,99,22,'#1d1a4a',7)
        p.label(label,x+53,346,10,key==='back'?pink:cream,'center',94)
        p.zone(x,333,107,27,key)
      })
    }else p.footer([...(a.side||ready?[]:[['A D','Arena']]),...(!ready&&full?[['W S','Move']]:[]),
      ...(n.canEdit?[['R','Match rules','rules']]:[]),
      ...(n.offered?[]:[['Enter',ready?'Cancel ready':'Select','ok']]),...(ready?[['M',a.sound.mute?'Sound off':'Sound on','mute'],['F','Full screen','fullscreen']]:[['Esc','Leave','back']])])
    const ms=n.ping
    p.signal(560,351,ms>160?pink:ms>90?gold:aqua,ms>160?2:ms>90?3:4)
    p.label(ms+' ms',585,346,9.5,cream,'left',43)
  }
  R.fightRoom=(p,a)=>{
    const n=a.online,ready=n.ready[a.side],shot=frame(p,a)
    arena(p,a,p.lowFX?0:p.now,shot)
    for(let s=0;s<2;s++){
      const at=shot.readyAt[s],flash=at===null?1:(p.now-at)/26
      names(p,a,s,flash)
      lineup(p,a,s,flash)
    }
    board(p,a)
    selector(p,a,ready)
    actions(p,a)
  }

  // The online invite uses the same armillary as Team Select. The local
  // fighter is solid and a hologram marks the open seat. The rule editor
  // uses both players’ chosen leads once the draft is complete.
  const pairs=[[0,4],[5,6],[1,7],[3,2]]
  const cycle=540,scanTicks=20
  R.roomSky=(p,a)=>{
    R.versusBackdrop(p,a)
    // Keep the orbit luminous at each shoulder, with enough falloff
    // under both short messages and the long rule descriptions.
    p.rect(0,0,640,333,p.grad(0,0,640,0,ink+'36',ink+'24',ink+'99',ink+'24',ink+'36'))
    p.rect(0,214,640,119,p.grad(0,214,0,333,ink+'00',ink+'a9',ink+'dd'))
  }
  function platform(p,x,y,t,col,solid){
    const c=p.c
    c.save()
    p.glow(x,y-88,103,col+(solid?'2f':'3f'))
    p.poly([x-72,y,x-52,y-170,x+52,y-170,x+72,y],p.grad(0,y-170,0,y,col+'00',col+'12',col+(solid?'33':'5a')))
    for(let i=0;i<28;i++){
      const k=(t/133+R.hash(53+i))%1,h=R.hash(i)
      const u=x+(i%2?-1:1)*(42+h*30)*(1-k*.24)
      c.globalAlpha=(.16+.5*h)*sin(k*PI)
      p.rect(u,y-k*166,1,2+9*h,i%4?col:cream)
    }
    c.globalAlpha=1
    c.translate(x,y);c.scale(1,.147)
    p.circle(0,27,80,ink)
    p.circle(0,23,77,col+'99',2.6)
    p.circle(0,15,80,ink)
    p.circle(0,10,79,col+'a1',2.2)
    p.circle(0,4,80,ink)
    p.circle(0,0,80,col,1.8)
    p.circle(0,0,76,ink)
    p.circle(0,0,72,col+'68',2.5)
    p.circle(0,0,66,col+'46')
    p.circle(0,0,54,ink+'a9')
    for(let j=0;j<8;j++){
      const u=t*.011+PI*.25*j
      c.strokeStyle=j%3?col:cream;c.lineWidth=4
      c.beginPath();c.arc(0,0,75,u,u+.4);c.stroke()
    }
    c.restore()
    c.save();c.globalCompositeOperation='lighter'
    for(const i of [-1,1])p.glow(x+i*66,y,19,col+(solid?'4f':'78'))
    c.restore()
  }
  function projection(p,id,s,x,y,t,solid,mirror,visible){
    const c=p.c,f=fighters[id],col=teams[s],dir=s?-1:1
    const scale=id===4?1:f.scale,k=R.idlePose(id,t,s)
    const layer=p.c=p.raster('projection',192,184)
    layer.save()
    p.emblem(id,t,96,174,dir,scale)
    p.sprite(id,k,96,174,dir,scale,1,mirror?'alt':null)
    p.gesture(id,t,s,96,174,dir,scale)
    if(!solid){
      layer.globalCompositeOperation='source-atop'
      p.rect(0,0,192,184,p.grad(0,0,0,184,col+'28',col+'5d',col+'b5'))
      for(let i=0;i<184;i+=3)p.rect(0,i,192,1,ink+'57')
      const scan=194-t%230
      p.rect(0,scan-8,192,17,p.grad(0,scan-8,0,scan+9,col+'00',cream+'4b',col+'00'))
      p.rect(0,scan,192,1,cream+'bd')
    }
    // Leave a fading afterimage above the sweep, including the loose hair
    // and costume edges. Only the projection dissolves, never the podium.
    const edge=174*(1-visible),strength=Math.min(1,4*visible)
    if(visible<1){
      layer.globalCompositeOperation='source-atop'
      p.rect(0,0,192,184,p.grad(0,edge-12,0,edge+14,col+'cf',cream+'87',col+'00'))
      layer.globalCompositeOperation='destination-in'
      const veil='rgba(0,0,0,'+visible*.48+')'
      p.rect(0,0,192,184,p.grad(0,edge-42,0,edge+10,veil,veil,'#000a',ink))
    }
    layer.restore()
    p.c=c
    const top=y-174+edge
    c.save();c.imageSmoothingEnabled=false
    if(!solid&&visible===1)p.sprite(id,k,x-dir,y-1,dir,scale,.55,'white')
    c.globalAlpha=strength*(solid?1:.88)
    c.drawImage(layer.canvas,x-96,y-174)
    if(!solid){
      c.globalCompositeOperation='lighter';c.globalAlpha=.18*strength
      c.drawImage(layer.canvas,x-96,y-174)
    }
    c.restore()
    if(visible<1){
      c.save()
      c.globalCompositeOperation='lighter'
      for(let j=0;j<29;j++){
        const u=(R.hash(j)+t*.042)%1
        c.globalAlpha=(1-u)*sin(visible*PI)
        p.rect(x+140*R.hash(j+7)-70,top-u*34,1+2*R.hash(j+4),2,j%3?col:cream)
      }
      c.globalAlpha=1-visible**4
      c.translate(x,top);c.scale(1,.14)
      p.glow(0,0,82,col)
      p.rect(-78,-6,156,12,p.grad(-78,0,78,0,col+'00',cream,col+'00'))
      c.restore()
    }
  }
  R.roomSeats=(p,a)=>{
    const n=a.online,t=p.lowFX?0:p.now
    for(let s=0;s<2;s++){
      const x=s?551:89,y=212,col=teams[s]
      const solid=!!n.editing||n.side===s
      // Stagger the two projectors. Each outgoing sprite clears the
      // pedestal before the next one is drawn from the ground up.
      const age=n.editing||p.lowFX?0:Math.max(0,a.elapsed-(solid?58:0))
      const frame=age%cycle,slot=Math.floor(age/cycle)
      const visible=age<scanTicks?1:Math.min(1,frame/scanTicks,(cycle-frame)/scanTicks)
      const id=(n.editing?a.picks[s][0]:null)??pairs[slot%pairs.length][s]
      platform(p,x,y,t,col,solid)
      projection(p,id,s,x,y,t,solid,s&&n.editing&&id===a.picks[0][0],visible)
    }
  }
})(globalThis.Riot)
