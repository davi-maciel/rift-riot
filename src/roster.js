// Both players choose on one board. Only the active fighter, the shared
// roster and the three team slots are visible until a player asks for more.
'use strict'
;((R)=>{
  const {ink,cream,gold,aqua,pink,teams,fighters,moves,fade,assistTypes}=R
  const roles=['Lead','Partner 1','Partner 2','Ready']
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
  // Pictograms indicate the angle or property of a call. These are move
  // roles, independent of which face button selects or calls a teammate.
  function symbol(p,type,x,y,col){
    const c=p.c
    c.save();c.translate(x,y)
    const line=(...pts)=>p.poly(pts,col,1.9)
    const arrow=()=>p.poly([-8,-2,1,-2,1,-6,9,0,1,6,1,2,-8,2],col)
    switch(type){
      case 'Projectile':
        p.circle(3,0,4.9,col);line(-9,0,-1,0);line(-6,-4,-2,-4);line(-6,4,-2,4);break
      case 'Dash':for(let i of [-7,0])p.poly([i,-6,i+4,-6,i+9,0,i+4,6,i,6,i+5,0],col);break
      case 'Armored dash':
        p.poly([-7,-5,0,-8,7,-5,6,2,0,8,-6,2],col)
        p.poly([-2,-4,4,0,-2,4,0,0],col===ink?gold:ink);break
      case 'Low':line(-9,7,9,7);c.translate(0,1);c.scale(1,.68);arrow();break
      case 'Overhead':line(-9,-2,-6,-6,0,-6,4,-1);c.translate(4,2);c.rotate(1.13);c.scale(.66,.8);arrow();break
      case 'Anti-air':line(-8,7,5,7);c.rotate(-Math.PI/3);arrow();break
      case 'Tracking':
        p.circle(0,0,6,col,1.65);p.circle(0,0,1.6,col)
        for(let j=0;j<4;j++){line(0,-9,0,-4);c.rotate(Math.PI/2)}
        break
      case 'Freeze':
        for(let j=0;j<6;j++){line(0,0,0,-9);line(-2,-6,0,-4,2,-6);c.rotate(Math.PI/3)}
        break
    }
    c.restore()
  }
  Object.assign(R.Screens.prototype,{
    assistPicker(a,s,x,y,w){
      const {id,slot}=a.pending[s],f=fighters[id],col=teams[s],owner=!a.online||s===a.side
      const center=x+w*.5
      this.big('Assist type',center,y,16,cream,'center',3)
      for(const [i,move] of f.assists.entries()){
        const type=assistTypes[move],selected=i===slot,hi=selected?owner?gold:col:ink+'eb'
        const top=y+15+34*i,left=x-(i-1)*3
        this.bar(left,top+2,w-7,30,selected?col:'#55548b99',7)
        this.bar(left,top,w-7,30,hi,7)
        this.big('ABC'[i],left+16,top+15,14,selected?ink:col,'center')
        this.rect(left+28,top+6,1,18,selected?'#160e4455':'#aaaae251')
        symbol(this,type,left+45,top+15,selected?ink:cream)
        this.big(type,left+61,top+15,15.8,selected?ink:cream,'left',0,w-75)
        if(owner)this.zone(left+2,top,w-3,33,'assist',3*s+i)
      }
      this.text(moves[f.assists[slot]].name.toUpperCase(),center,y+131,10.6,col,'center','Tech',0,3,w-6)
    },
    teamSelect(a){
      const d=a.selection
      R.versusBackdrop(this,a)
      this.big('Team',313,31,28,cream,'right',4)
      this.big('Select',320,31,28,gold,'left',4)
      for(const s of [0,1]){
        this.teamWing(a,s)
        this.teamTray(a,s)
      }
      for(let i=0;i<fighters.length;i++)this.teamCard(a,i)
      this.teamStatus(a)
      this.rect(0,332,640,28,ink)
      if(a.online){
        const pick=a.pending[a.side]
        if(this.scheme==='touch')this.touchFooter(pick?[['Confirm type','ok'],['Back','back']]:
          [['Pick','ok'],['Undo','back'],['Auto pick','random'],[d.moves[a.side]?'Close':'Moves','guide']])
        else this.footer(pick?[['WASD','Type'],['Enter','Confirm','ok'],['Esc','Back','back']]:
          [['WASD','Move'],['Enter','Pick','ok'],['Esc','Undo','back'],['R','Auto pick','random'],['C',d.moves[a.side]?'Close':'Moves','guide']])
      }else for(const s of [0,1])this.teamControls(a,s)
    },
    teamWing(a,s){
      const d=a.selection,c=this.c,col=teams[s],list=a.picks[s],id=d.cursor[s],f=fighters[id]
      const x=s?444:4,mid=x+96,dir=s?-1:1
      const locked=d.full(s),active=!a.online||a.side===s,denied=a.tick-d.denied[s]<42
      if(!a.online)this.zone(x,0,192,267,'focus',s)
      const role=(a.online?(active?'You   /   ':'Rival   /   '):'')+roles[list.length]
      if(a.online?.names)this.big(a.online.names[s],mid,12,13,col,'center',3,141)
      const width=(a.online?124:90)
      this.bar(mid-width/2-3,22,width,20,ink+'d4',6)
      this.bar(mid-width/2-3,22,29,20,col,6)
      this.big(slots(s),mid-width/2+15,32,13.5,ink,'center')
      this.label(role,mid+15,32,9.5,locked?gold:cream,'center',width-40)
      if(d.moves[s]){
        const dev=device(a,s),rows=R.guideMoves[id],h=193/rows.length
        this.bar(x+2,52,185,200,ink+'f9',3)
        rows.forEach((entry,j)=>{
          const y=55+j*h
          if(!(j%2))this.rect(x+4,y,181,h,'#ffffff0e')
          const input=R.notation(entry,dev,dir,dev==='touch'||a.input.quick)
          const edge=x+179-Math.min(88,this.inputWidth(input,12.8))
          this.text(entry.move.name,x+10,y+h/2,11.7,entry.move.cost?gold:cream,'left','Condensed',0,0,edge-x-15)
          this.sequence(input,edge,y+h/2,12.8,88)
        })
        if(active)this.zone(x,50,191,201,'guide',s)
        return
      }
      if(a.pending[s])this.assistPicker(a,s,x+14,69,164)
      else{
        const t=this.lowFX?0:this.now,travel=this.lowFX?0:(1-fade((a.tick-d.moved[s])/9))**3
        const bodyX=mid-8*dir*travel,y=209
        const scale=Math.min(1.07*f.scale,86/[60,79,72,59,85,57,67,62][id])
        c.save();c.beginPath();c.rect(x,43,192,181);c.clip()
        this.glow(mid,160,121,col+'36')
        this.circle(mid,y+1,83,ink+'b8',0,.118)
        this.circle(mid,y+1,80,col+'a6',1.4,.109)
        this.circle(mid,y+1,60,'#020220db',0,.105)
        this.emblem(id,t,bodyX,y,dir,scale)
        this.sprite(id,R.idlePose(id,t,s),bodyX,y,dir,scale,1,s&&d.cursor[0]===id?'alt':null)
        this.gesture(id,t,s,bodyX,y,dir,scale)
        c.restore()
      }
      if(denied){
        this.bar(x+13,148,160,22,ink,6)
        this.big('Already on team',mid,159,14,gold,'center')
      }
      this.big(f.name,mid,239,29,cream,'center',4,165)
    },
    teamCard(a,id){
      const c=this.c,d=a.selection,row=id>>2,x=211+56*(id%4)-5*row,y=92+60*row
      const aiming=[0,1].filter(s=>d.cursor[s]===id&&!d.full(s))
      const w=49,h=51
      const outline=(pad,col)=>this.bar(x-pad,y-pad,w+pad*2,h+pad*2,col,5)
      outline(2,ink)
      c.save()
      outline(0,ink);c.clip()
      this.face(id,x,y-1,w+5,w+5)
      if(!aiming.length)this.rect(x,y,w+6,h,ink+'35')
      if(!this.lowFX&&[0,1].some(s=>a.picks[s].at(-1)===id&&a.tick-d.picked[s]<8))
        this.rect(x,y,w+6,h,'#fffcbd66')
      c.restore()
      for(const s of [0,1]){
        const slot=a.picks[s].indexOf(id)
        if(slot>=0){
          const left=x+(s?35:0)
          this.bar(left-1,y+37,15,15,ink,2)
          this.bar(left,y+38,13,13,teams[s],2)
          this.big(slot+1,left+7,y+44.5,9.5,ink,'center')
        }
      }
      for(const s of aiming){
        c.save()
        if(aiming.length===2){
          c.beginPath();c.rect(x+(s?27:-7),y-6,34,66);c.clip()
        }
        const pulse=this.lowFX?0:.75+.75*Math.sin(this.now*.1)
        c.strokeStyle=teams[s];c.lineWidth=3+pulse;c.lineJoin='miter'
        c.beginPath();c.moveTo(x+4,y-1);c.lineTo(x+w+6,y-1);c.lineTo(x+w+1,y+h+1);c.lineTo(x-1,y+h+1);c.closePath();c.stroke()
        c.restore()
        const tx=x+(s?33:-1),ty=y-9
        this.bar(tx-1,ty-1,24,15,ink,3)
        this.bar(tx,ty,22,13,teams[s],3)
        this.big(slots(s),tx+12,ty+7,10.5,ink,'center')
      }
      this.zone(x,y-3,w+6,h+8,'pick',id)
    },
    teamStatus(a){
      const d=a.selection
      if(d.complete){
        this.big(a.online?'Teams locked':'Choose arena',320,259,17,gold,'center',3)
        this.bar(257,274,124*fade(1-(d.finishAt-a.tick)/36),2,gold)
      }else if(d.exiting){
        this.bar(238,243,160,26,ink,5)
        this.label('Back again to exit',320,256,10,gold,'center')
        this.zone(238,242,164,29,'leave')
      }else{
        if(!a.online){
          this.bar(259,229,119,22,ink+'d4',5)
          this.label(this.scheme==='touch'?'Tap for':'Mouse',294,240,9.5,'#d5dcf3','center')
          for(const s of [0,1]){
            const left=318+s*30,on=d.pointer===s
            this.bar(left,232,25,16,on?teams[s]:'#323354',4)
            this.big(slots(s),left+14,240,11,on?ink:cream,'center')
            this.zone(left,226,29,28,'focus',s)
          }
        }
        this.bar(290,290,56,21,ink+'ce',5)
        this.label(a.online?'Leave':'Exit',320,301,9.6,'#d3d7ee','center')
        this.zone(286,286,68,29,'leave')
      }
    },
    teamTray(a,s){
      const d=a.selection,col=teams[s],c=this.c,list=a.picks[s]
      for(let i=0;i<3;i++){
        const l=s?569-i*62:14+i*62,y=268,id=list[i],on=i===list.length
        const w=53,h=43
        this.bar(l-1,y-1,w+2,h+2,on?gold:id!==undefined?col:'#797bb178',5)
        this.bar(l,y,w,h,ink+'ee',5)
        if(id!==undefined){
          c.save();this.bar(l+1,y+1,w-2,h-2,ink,5);c.clip()
          this.face(id,l,y,58,45,!!s)
          if(!this.lowFX&&i===list.length-1){
            const dx=(a.tick-d.picked[s])/14
            if(dx<1)this.bar(l+88*dx-26,y,15,h,cream+'94',15)
          }
          c.restore()
          this.text(assistTypes[a.assists[s][id]].toUpperCase(),l+28,320,8.8,col,'center','Tech',0,2,59)
        }else{
          this.big(i+1,l+29,y+22,18,on?gold:'#696f93','center')
          if(on)this.bar(l,y+h-2,w,2,gold,1)
        }
        if(!a.online)this.zone(l,263,w+5,66,'focus',s)
      }
    },
    teamControls(a,s){
      const x=s?322:2,col=teams[s],dev=device(a,s),touch=dev==='touch',pad=R.isPad(dev)
      const row=pad?padKeys.map(k=>R.binding(k,dev)):keys[s]
      const choosing=!!a.pending[s]
      this.bar(x+4,338,24,16,col,4)
      this.big(slots(s),x+18,346,10.5,ink,'center')
      this.zone(x,333,76,27,'focus',s)
      if(touch)this.label(choosing?'Tap':'Drag',x+53,346,9,cream,'center')
      else this.glyph(row[0],x+54,346,pad?16:13.5)
      for(let j=0;j<(choosing?2:4);j++){
        const [txt,cmd]=help[j],left=x+79+j*(choosing?103:59),open=cmd==='guide'&&a.selection.moves[s]
        if(!touch)this.glyph(row[j+1],left+8,346,14)
        const text=choosing?(j?'Back':'Confirm'):open?'Close':txt
        this.label(text,left+(touch?27:21),346,touch?10:9.5,open?gold:cream,touch?'center':'left',choosing?77:touch?52:36)
        this.zone(left-3,333,choosing?93:59,27,cmd,s)
      }
    }
  })
})(globalThis.Riot)
