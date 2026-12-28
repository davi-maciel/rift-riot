'use strict'
;((R)=>{
  const {ink,cream,gold,aqua,pink,teams,fighters,moves,fade}=R
  const roles=['Lead','Assist 1','Assist 2','Locked']
  const keys=[['WASD','J','K','R','C'],['Arrows','1','2','5','4']]
  const slots=side=>side?'P2':'P1'
  const help=[['Pick','ok'],['Undo','back'],['Auto','random'],['Moves','guide']]
  const padKeys=['WASD','Enter','Esc','R','C']
  function device(a,side){
    const {layouts,method,prompts}=a.input
    if(a.online||prompts!=='auto')return side&&method==='keyboard'&&!a.online?'second':method
    // A single local controller is P2 in combat too.
    return layouts[layouts.length===1?side-1:side]||(method==='touch'?'touch':side?'second':'keyboard')
  }
  Object.assign(R.Screens.prototype,{
    teamSelect(a){
      const d=a.selection,c=this.c,t=this.lowFX?0:this.now
      this.rect(0,0,640,360,this.grad(0,0,640,0,'#123c7d','#11143d','#10102c','#30153d','#771941'))
      this.glow(312,172,264,'#454db2c5')
      this.speedLines(t*.12,317,145,'#b6bcff1e',62)
      for(let i=-7;i<34;i++)this.bar(i*22,0,1,340,'#bcdeff0c',106)
      for(const s of [0,1]){
        const color=teams[s],dir=s?-1:1
        c.save()
        if(s){c.translate(640,0);c.scale(-1,1)}
        this.poly([0,240,80,240,248,13,271,13,126,278,0,284],color+'31')
        for(let j=0;j<4;j++)this.bar(178+j*6,32,3,190,color+'20',65)
        this.rect(0,244,320,88,this.grad(0,244,0,329,'#080921f8','#0c0b29',color+'46'))
        this.rect(0,244,284,1.5,color)
        this.bar(-25,0,190,39,color,16)
        c.restore()
        this.teamWing(a,s,dir)
      }
      this.bar(174,0,278,40,ink,12)
      this.rect(160,0,320,33,ink)
      for(let j=0;j<3;j++){
        this.bar(192+j*6,10,3,21,j===2?aqua:'#2773a1',8)
        this.bar(426+j*6,10,3,21,j===0?pink:'#95324c',8)
      }
      this.big('Team',313,20,25,cream,'right')
      this.big('Select',320,20,25,gold)
      for(let id=0;id<fighters.length;id++)this.teamCard(a,id)
      this.teamStatus(a)
      for(const s of [0,1])this.teamTray(a,s)
      this.poly([287,294,322,255,350,294,318,324],ink)
      this.big('VS',319,295,26,pink,'center',3)
      this.big('VS',319,293,26,gold,'center')
      this.rect(0,332,640,28,ink)
      if(a.online){
        this.footer([['WASD','Move'],['Enter','Pick','ok'],['Esc','Undo','back'],['R','Auto pick','random'],['C',d.moves[a.side]?'Close':'Moves','guide']])
      }else for(const s of [0,1])this.teamControls(a,s)
    },
    teamWing(a,s,dir){
      const d=a.selection,c=this.c,col=teams[s],list=a.picks[s],id=d.cursor[s],f=fighters[id]
      const x=s?483:0,align=s?'right':'left',edge=s?631:9,inside=s?523:117
      const active=!a.online||s===a.side,local=a.online&&s===a.side
      if(!a.online)this.zone(x,0,157,244,'focus',s)
      this.rect(x,37,157,207,ink)
      this.rect(x+(s?-3:157),36,3,207,col)
      this.rect(x,34,157,3,ink)
      const locked=d.full(s),denied=a.tick-d.denied[s]<42
      this.big(slots(s),edge,17,22,ink,align)
      this.label(local?'You':a.online?'Rival':'Player '+(s+1),edge+dir*35,17,10,ink,align)
      this.bar(x+3,28,149,7,ink,4)
      const badge=s?x+6:x+98
      this.bar(badge,6,51,22,locked?gold:ink,5)
      this.big(roles[list.length],badge+28,17,11.5,locked?ink:cream,'center',0,47)
      if(d.moves[s]){
        const dev=device(a,s)
        this.big(f.name,x+9,52,16,col)
        this.label('Moves',x+147,52,9.6,cream,'right')
        const rows=R.guideMoves[id],h=174/rows.length
        rows.forEach((entry,j)=>{
          const {move}=entry
          const y=65+j*h
          if(!(j%2))this.rect(x,y,157,h,'#ffffff13')
          const input=R.notation(entry,dev,dir,dev==='touch'||a.input.quick)
          const col=x+151-Math.min(76,this.inputWidth(input,12.3))
          this.text(move.name,x+6,y+h/2,10.8,move.cost?gold:cream,'left','Condensed',0,0,col-x-10)
          this.sequence(input,col,y+h/2,12.3,76)
        })
        if(active)this.zone(x,36,157,207,'guide',s)
        return
      }
      c.save()
      this.rect(x,37,157,207,ink)
      c.beginPath();c.rect(x,37,157,207);c.clip()
      const shift=this.lowFX?0:7*(1-fade((a.tick-d.moved[s])/7))**2
      this.face(id,x-dir*shift,37,157,157,!!s)
      this.rect(x,119,157,81,this.grad(0,119,0,199,ink+'00',ink+'47',ink,ink))
      this.rect(x,193,157,52,ink)
      this.glow(inside,213,77,col+'65')
      this.poly([x,212,x+157,179,x+157,192,x,222],col+'12')
      this.circle(inside,234,40,'#050321c0',0,.13)
      const scale=Math.min(.65*f.scale,39/[60,79,72,59,85,57,67,62][id])
      const t=this.lowFX?0:this.now
      this.emblem(id,t,inside,233,dir,scale)
      this.sprite(id,R.idlePose(id,t,s),inside,233,dir,scale,1,s&&d.cursor[0]===id?'alt':null)
      this.gesture(id,t,s,inside,233,dir,scale)
      c.restore()
      this.big(f.name,edge,166,30,cream,align,4,79)
      this.label(f.style,edge,187,9.3,col,align,76)
      this.label(f.hp+' HP',edge,201,9.5,cream,align)
      this.label('Assist',edge,218,8.4,gold,align)
      this.big(moves[a.assists[s][id]].name,edge,232,11.6,cream,align,1,78)
      if(denied){
        this.rect(x,105,157,24,ink+'ec')
        this.big('Already on team',x+78.5,117,13,gold,'center')
      }
    },
    teamCard(a,id){
      const c=this.c,d=a.selection,row=id>>2,x=172+75*(id%4)-5*row,y=52+85*row
      const aiming=[0,1].filter(s=>d.cursor[s]===id&&!d.full(s))
      const flash=[0,1].some(s=>a.picks[s].at(-1)===id&&a.tick-d.picked[s]<10)
      const w=68,h=76
      const outline=(pad,color)=>this.bar(x-pad,y-pad,w+pad*2,h+pad*2,color,6)
      outline(2,ink)
      for(const s of aiming){
        c.save()
        if(aiming.length===2){
          c.beginPath();c.rect(x+(s?37:-7),y-7,44,90);c.clip()
        }
        outline(3.5,teams[s])
        if(!this.lowFX)outline(2.5,cream+Math.round(104+93*Math.sin(this.now*.11)).toString(16).padStart(2,'0'))
        c.restore()
      }
      outline(0,ink)
      c.save()
      this.bar(x+2.5,y+1.5,w-3,57,ink,4.5)
      c.clip()
      this.face(id,x+2,y+1,71,58)
      if(flash&&!this.lowFX)this.rect(x,y,74,60,'#fffcbd55')
      c.restore()
      for(const s of [0,1]){
        const slot=a.picks[s].indexOf(id)
        if(slot>=0){
          const left=x+(s?54:2)
          this.bar(left,y+42,16,16,ink,2)
          this.bar(left+1,y+43,14,14,teams[s],2)
          this.big(slot+1,left+9,y+50,10.8,ink,'center')
        }
      }
      this.big(fighters[id].name,x+34,y+67,12,aiming.length?gold:cream,'center')
      for(const s of aiming){
        const tx=x+(s?50:1),ty=y-7
        this.bar(tx-1,ty-1,24,16,ink,4)
        this.bar(tx,ty,22,14,teams[s],4)
        this.big(slots(s),tx+13,ty+7,10.3,ink,'center')
      }
      this.zone(x,y-3,w+6,h+8,'pick',id)
    },
    teamStatus(a){
      const d=a.selection
      this.bar(171,220,289,22,ink+'eb',7)
      if(d.complete){
        this.big(a.online?'Teams locked':'Choose arena',320,231,13,gold,'center')
        this.bar(246,240,148*fade(1-(d.finishAt-a.tick)/36),1.5,gold)
      }else if(d.exiting){
        this.label('Press back again to exit',320,231,10,gold,'center')
        this.zone(171,220,296,22,'leave')
      }else{
        this.label(a.online?'Online versus':'Local versus',184,231,9.6,cream)
        if(a.online){
          this.label('You  /  '+slots(a.side),349,231,10,teams[a.side],'center')
        }else{
          this.label(this.scheme==='touch'?'Tap for':'Mouse',318,231,9,'#c0c7e4','right')
          for(const s of [0,1]){
            const left=326+s*30,on=d.pointer===s
            this.bar(left,223,25,16,on?teams[s]:'#303353',4)
            this.big(slots(s),left+14,231,10.7,on?ink:cream,'center')
            this.zone(left,219,29,24,'focus',s)
          }
        }
        this.bar(399,223,51,16,'#292744',5)
        this.label(a.online?'Leave':'Exit',427,231,9,cream,'center')
        this.zone(398,219,57,24,'leave')
      }
    },
    teamTray(a,s){
      const d=a.selection,col=teams[s],c=this.c,list=a.picks[s]
      for(let i=0;i<3;i++){
        const x=s?546-i*96:7+i*96,y=264,on=i===list.length,id=list[i],w=87,h=60
        this.label(roles[i],x+44,255,9.3,on?gold:id!==undefined?col:'#a2a7c9','center')
        this.bar(x-1,y-1,w+2,h+2,on?gold:id!==undefined?col:'#515074',5)
        this.bar(x,y,w,h,ink,5)
        if(id!==undefined){
          c.save();this.bar(x+1,y+1,w-2,h-2,ink,5);c.clip()
          this.face(id,x,y,92,59,!!s)
          this.rect(x,y+23,w+5,37,this.grad(0,y+23,0,y+60,ink+'00',ink+'8b',ink))
          if(!this.lowFX&&i===list.length-1){
            const dx=(a.tick-d.picked[s])/14
            if(dx<1)this.bar(x+122*dx-40,y,18,h,cream+'94',23)
          }
          c.restore()
          this.big(fighters[id].name,x+44,313,14,cream,'center',2)
        }else{
          this.bar(x+2,y+2,w-4,h-4,on?col+'20':'#12122f',5)
          this.big('+',x+46,294,20,on?gold:'#545879','center')
          if(on)this.bar(x,322,w,2,gold,1)
        }
        if(!a.online)this.zone(x,245,w+5,84,'focus',s)
      }
    },
    teamControls(a,s){
      const x=s?322:2,col=teams[s],dev=device(a,s),touch=dev==='touch',pad=R.isPad(dev)
      const row=pad?padKeys.map(k=>R.binding(k,dev)):keys[s]
      this.bar(x+4,338,24,16,col,4)
      this.big(slots(s),x+18,346,10.5,ink,'center')
      this.zone(x,333,76,27,'focus',s)
      if(touch)this.label('Drag',x+53,346,9,cream,'center')
      else this.glyph(row[0],x+54,346,pad?16:13.5)
      for(let j=0;j<4;j++){
        const [txt,cmd]=help[j],left=x+79+j*59,open=cmd==='guide'&&a.selection.moves[s]
        if(!touch)this.glyph(row[j+1],left+8,346,14)
        this.label(open?'Close':txt,left+(touch?27:21),346,touch?10:9.5,open?gold:cream,touch?'center':'left',touch?52:36)
        this.zone(left-3,333,59,27,cmd,s)
      }
    }
  })
})(globalThis.Riot)
