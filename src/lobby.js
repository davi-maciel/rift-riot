'use strict'
;((R)=>{
  const {ink,cream,gold,aqua,pink,teams,fighters,assistTypes,stages,Screens,roomOptions}=R
  const messages={
    invited:['Player 2','Fight invite','Join your friend’s room and pick your team.','You can reuse this link whenever they host.'],
    opening:['Online versus','Connecting','Opening a private room.',''],
    linking:['Online versus','Linking up','Connecting the two players.',''],
    left:['Room closed','Host left','The host is no longer connected.','Rejoin here when they open their room again.'],
    'offline-host':['Rejoin later','Host offline','This room isn’t open right now.','Use this link again when the host is online.'],
    'already-hosting':['Host seat busy','Room already open','You’re already hosting in another tab.','Use that tab or close it and try again.'],
    storage:['Device storage','Link unchanged','Couldn’t save a replacement invite.','Check your browser’s storage and try again.'],
    invalid:['No connection','Invalid invite','Check that you copied the entire link.','Ask your friend for a fresh invite.'],
    expired:['Room closed','Invite expired','This room is no longer available.','Ask your friend for a new link.'],
    full:['Two players','Room full','Both seats are already taken.','Try this link again when a seat opens.'],
    version:['Update needed','Version mismatch','Both players need the same game version.','Reload the game on both devices.'],
    unsupported:['Browser support','Update needed','Open the HTTPS game in a recent browser.','Allow peer connections for online play.'],
    offline:['Connection lost','Offline','Connect to the internet and try again.','Local modes work offline.'],
    unreachable:['No connection','No response','Make sure the host still has the room open.','Some networks block WebRTC.'],
    network:['Connection lost','Room unavailable','Could not reach the room service.','Check your connection and try again.'],
    timeout:['Connection lost','Fight stopped','No new inputs arrived for 20 seconds.','No winner was recorded.'],
    desync:['Fight stopped','Out of sync','The two games disagreed on the fight.','No winner was recorded.']
  }
  function ruleIcon(p,row,x,y,col){
    if(row===0){
      p.circle(x,y,6,col,1.7)
      p.poly([x,y-4,x,y,x+3,y+2],col,1.7)
    }else if(row===1){
      for(let i=0;i<3;i++)p.bar(x-8+i*5,y-2-i*2,3,8+i*2,col,2)
    }else{
      p.poly([x-4,y-6,x+4,y-6,x+3,y,x,y+3,x-3,y],col)
      p.poly([x-3,y-4,x-7,y-4,x-6,y-1,x-3,y+1,x+3,y+1,x+6,y-1,x+7,y-4,x+3,y-4],col,1.4)
      p.rect(x-1,y+2,2,3,col);p.rect(x-4,y+5,8,1.6,col)
    }
  }
  R.ruleIcon=ruleIcon
  Object.assign(Screens.prototype,{
    signal(x,y,color,lit=4){
      for(let i=0;i<4;i++)this.bar(x+4.3*i,y-3*(i+1),3,3*(i+1),i<lit?color:'#63638d',.9)
    },
    onlineShortcut(a){
      const on=a.index===5,x=on?461:467
      this.bar(x-4,221,158,45,ink,12)
      this.bar(x,219,153,43,on?gold:aqua,12)
      this.bar(x-4,219,3,43,on?pink:gold,12)
      this.glyph(R.binding('O',this.scheme),x+20,240,17)
      this.big('Online versus',x+37,234,16.2,ink,'left',0,90)
      this.label('Invite a friend',x+36,250,8.4,ink)
      this.signal(x+130,247,ink)
      this.zone(x,218,165,48,'choice',5)
    },
    lobby(a){
      const n=a.online,state=n.error||n.status,failed=!!n.error
      R.roomSky(this,a)
      if(n.profile)return this.playerCard(a)
      R.roomSeats(this,a)
      for(let i=0;i<2;i++)this.namePlate(a,i)
      this.big('Online',316,24,23,cream,'right',4)
      this.big('Versus',324,24,23,gold,'left',4)
      if(n.editing||state==='waiting')return this.roomRules(a)
      const [tag,title,line,detail]=messages[state],action=n.lobbyAction
      const light=failed?pink:aqua
      this.bar(250,60,135,19,ink+'ee',6)
      this.circle(267,69.5,3.6,light)
      if(!a.lowFX&&!failed)this.circle(267,69.5,5+(this.now%64)/17,light+'57',1)
      this.label(failed?tag:'Private room',328,70,9.6,light,'center',95)
      this.big(title,318,111,33,cream,'center',4,262)
      this.text(line,320,150,14,cream,'center','Condensed',0,2,276)
      this.text(detail,320,168,13,'#c8d8ff','center','Condensed',0,2,283)
      if(action){
        this.bar(211,199,207,38,pink,12)
        this.bar(211,195,207,38,n.copied?aqua:gold,12)
        this.big(action,322,214,18,ink,'center',0,181)
        this.zone(211,193,219,44,'ok')
      }else{
        for(let j=0;j<7;j++)this.bar(274+13*j,205,8,22,
          j===(a.lowFX?3:Math.floor(this.now/8)%7)?gold:aqua+'70',6)
      }
      if(!failed){
        this.label('Only share with a friend you trust',320,295,9.5,cream,'center')
        this.text('A direct connection can reveal your IP address.',320,311,10.8,'#bcd4ff','center','Condensed')
      }
      if(this.scheme==='touch')this.touchFooter([['Back','back'],...(n.canProfile?[['Player card','profile']]:[]),...(action?[[action,'ok']]:[])])
      else this.footer([...(action?[['Enter',action,'ok']]:[]),['Esc','Back','back'],...(n.canProfile?[['R','Player card','profile']]:[]),
        ['M',a.sound.mute?'Sound off':'Sound on','mute'],['F','Full screen','fullscreen']])
    },
    roomRules(a){
      const n=a.online,edit=n.editing,rules=edit||n.rules
      const action=edit?'Apply rules':n.lobbyAction
      this.bar(263,47,109,16,ink,5)
      this.circle(277,55,3,aqua)
      this.label(edit?'Host options':'Room open',327,55,9,aqua,'center')
      this.big(edit?'Match rules':'Invite a friend',320,80,24,cream,'center',3,230)
      roomOptions.forEach(({key,label,text},i)=>{
        const y=100+35*i,on=n.ruleRow===i,col=on?gold:cream
        this.bar(189,y,254,30,ink+'f5',8)
        this.bar(186,y,3,30,on?gold:'#7871bd',8)
        ruleIcon(this,i,207,y+15,col)
        this.label(label,221,y+15,10,col,'left',93)
        this.bar(322,y+2,118,26,on?gold:'#282859',7)
        this.big(text(rules[key]),385,y+15,15,on?ink:aqua,'center',0,72)
        for(const d of [-1,1]){
          const x=385+d*46
          this.poly([x-d*2.5,y+10,x+d*2.5,y+15,x-d*2.5,y+20],on?ink:cream,2.5)
          this.zone(x-18,y-2,36,34,d===1?'more':'less',i)
        }
        this.zone(357,y,56,30,'more',i)
      })
      const extra=edit||n.canShare,x=extra?185:210,w=extra?170:210
      this.bar(x,218,w,33,pink,9)
      this.bar(x,214,w,33,!edit&&n.copied?aqua:gold,9)
      this.big(action,x+w/2+5,231,17,ink,'center',0,w-15)
      this.zone(x,212,w+9,39,'ok')
      if(extra){
        this.bar(368,214,78,33,ink,9)
        this.big(edit?'Cancel':'Share link',411,231,13.5,cream,'center')
        this.zone(368,212,87,39,edit?'back':'share')
      }
      if(edit){
        this.text('Changes clear ready checks and reset the score.',320,273,13,cream,'center','Condensed')
        this.text('Both players use the same rules.',320,291,12,'#cbdcff','center','Condensed')
      }else{
        const tip=n.door?.saved===false?'This invite is for this session only.':
          n.replaced?'New link ready. The previous link has expired.':
          n.rival?n.rival.name+' left. They can rejoin with this link.':'Reuse this link whenever you host in this browser.'
        this.text(tip,320,268,12.3,cream,'center','Condensed',0,0,304)
        this.text('Keep this tab open while your friend joins.',320,282,11.6,'#cbdcff','center','Condensed',0,0,276)
        this.label('Only share with a friend you trust',320,298,9.4,cream,'center')
        this.text('A direct connection can reveal your IP address.',320,314,10.8,'#bcd4ff','center','Condensed')
      }
      if(this.scheme==='touch')this.touchFooter([['Back','back'],...(edit?[]:[['Player card','profile']]),[action,'ok']])
      else this.footer([['W S','Move'],['A D','Change'],['Enter',action,'ok'],['Esc',edit?'Cancel':'Back','back'],
        ...(edit?[]:[['R','Player card','profile']]),['M',a.sound.mute?'Sound off':'Sound on','mute']])
    },
    room(a){
      if(a.online.editing)return this.lobby(a)
      R.fightRoom(this,a)
    },
    setScore(a){
      const n=a.online,goal=n.rules.target
      for(const s of [0,1])this.label(n.names?.[s]||'P'+(s+1),s?498:412,282,11.3,teams[s],s?'left':'right',110)
      this.big(n.wins.join('   –   '),455,281,16,gold,'center',2,70)
      const status=n.setComplete?'Set complete':goal?'First to '+goal:'Room score'
      const [p1,p2,draws]=n.record||[]
      const record=p1||p2||draws?'    /    All time   '+p1+' – '+p2+(draws?'   '+draws+' D':''):''
      this.label(n.ready[n.side]?'Waiting for rival':n.ready[n.other]?n.setComplete?'Rival wants a new set':'Rival wants a rematch':status+record,455,306,10,cream,'center',276)
    },
    networkHUD(a){
      const n=a.online,ms=n.ping,s=this.scheme
      this.bar(213,335,211,19,ink+'e3',6)
      this.signal(227,350,ms>160?pink:ms>90?gold:aqua,ms>160?2:ms>90?3:4)
      this.label(ms+' ms',250,345,9,cream,'left',44)
      this.label(n.wins.join(' – '),313,345,10,gold,'center',46)
      this.rect(341,339,1,11,'#52507a')
      if(s!=='touch')this.glyph(this.onPad?R.options(s):'P',365,345,11)
      this.label('Pause',s==='touch'?381:404,345,9,aqua,'center')
      this.zone(342,330,83,28,'pause')
    },
    onlinePause(a){
      const n=a.online,v=n.pause,s=n.side,waiting=v.ready[s],start=v.state==='countdown'
      this.rect(0,0,640,360,ink+(start?'63':'be'))
      if(start){
        this.big('Ready',320,123,23,gold,'center',3)
        this.big(Math.max(1,v.left),317,182,82,cream,'center',7)
        return
      }
      this.bar(202,17,226,18,ink+'e9',6)
      this.label('Online versus    /    '+stages[a.game.stage].name,320,26,9.5,aqua,'center',204)
      this.big('Fight paused',320,57,31,cream,'center',4)
      for(let i=0;i<2;i++){
        const x=i?509:131,side=teams[i],f=a.game.point(i),c=this.c
        this.bar(x-60,104,115,110,ink,10)
        c.save();this.bar(x-58,106,111,106,side,10);c.clip()
        this.face(f.id,x-57,105,116,113,!!i)
        this.rect(x-65,162,140,52,this.grad(0,162,0,214,ink+'00',ink))
        c.restore()
        this.big(n.names?.[i]||'Player '+(i+1),x,197,17,cream,'center',3,99)
        this.bar(x-58,213,110,19,side,6)
        this.label('P'+(i+1)+'    /    '+(i===s?'You':'Rival'),x,223,10,ink,'center')
        this.label(v.ready[i]?'Ready':'Paused',x,246,10.5,v.ready[i]?gold:cream,'center')
      }
      v.items().forEach((name,i)=>{
        if(i&&waiting)return
        this.option(name,225-i*2,85+i*32,181,i===a.index,i,26)
      })
      if(waiting)this.big('Waiting for rival',320,172,18,cream,'center',3)
      this.text(v.ready[1-s]?'Your rival is ready to resume.':'Both players choose Resume to restart the clock.',
        320,303,13,cream,'center','Condensed')
      if(this.scheme==='touch')this.touchFooter([[waiting?'Cancel resume':'Resume','back'],['Sound','mute'],['Full screen','fullscreen']])
      else this.footer([...(waiting?[]:[['W S','Move']]),['Enter','Select','ok'],['Esc',waiting?'Cancel resume':'Resume','back'],
        ['M',a.sound.mute?'Sound off':'Sound on','mute'],['F','Full screen','fullscreen']])
    },
    leavePrompt(a){
      const n=a.online,leave=n.exitDialog.leave
      this.zones.length=0
      this.rect(0,0,640,360,ink+'bc')
      this.bar(150,107,328,141,pink,16)
      this.bar(150,102,328,141,ink,16)
      this.bar(163,102,137,3,aqua,4)
      this.big('Leave room?',320,135,26,cream,'center')
      const detail=n.playing?'This fight won’t count in your record.':'Your head-to-head record will stay saved.'
      this.text(detail,320,163,13.5,'#dadfff','center','Condensed')
      for(let i=0;i<2;i++){
        const x=177+i*146,active=leave===!!i
        this.bar(x,185,128,35,active?(i?pink:gold):'#2a2759',8)
        this.big(i?'Leave room':'Stay',x+68,203,16,active?ink:cream,'center')
        this.zone(x,182,136,41,i?'quit':'stay')
      }
      if(this.scheme==='touch')this.touchFooter([['Stay in the room','stay']])
      else this.footer([['A D','Choose'],['Enter','Confirm','ok'],['Esc','Stay','stay']])
    },
    pauseRequest(a){
      const v=a.online.pause,mine=v.state==='sent',touch=this.scheme==='touch'
      const top=69
      this.bar(158,top,315,38,ink+'f5',9)
      this.bar(155,top,4,38,mine?gold:aqua,9)
      this.label(mine?'Pause requested':(a.online.names?.[1-a.side]||'Rival')+' wants to pause',179,top+11,10,cream,'left',176)
      this.text((mine?'Waiting for rival':'Fight continues')+'    /    '+v.left+'s',179,top+26,11,'#c5d5fb','left','Condensed')
      const x=361
      this.bar(x,top+4,96,30,mine?'#393367':gold,7)
      if(!touch)this.glyph(this.onPad?R.options(this.scheme):'P',x+22,top+19,12)
      this.big(mine?'Cancel':'Accept',x+(touch?51:67),top+19,13,mine?cream:ink,'center',0,55)
      this.zone(x-6,top,113,38,'pause')
      if(!mine){
        this.bar(266,top+41,100,22,ink+'ed',6)
        if(this.onPad)this.glyph(R.share(this.scheme),296,top+52,11)
        this.label((touch||this.onPad?'':'Esc    ')+'Decline',this.onPad?338:320,top+52,9.4,cream,'center')
        this.zone(261,top+39,118,30,'decline')
      }else{
        this.bar(248,top+41,138,22,ink+'ee',5)
        if(!touch)this.glyph(this.onPad?R.share(this.scheme):'Backspace',285,top+52,11)
        this.label('Leave…',touch?320:350,top+52,9.3,'#ffc1cb','center')
        this.zone(244,top+39,154,30,'leave')
      }
    },
    onlineNotice(a){
      const n=a.online,v=n.pause
      if(n.leaving)return this.leavePrompt(a)
      if(a.screen!=='fight')return
      if(v?.pending)return this.pauseRequest(a)
      const line=n.stalled?'Waiting for your rival':v?.syncing?'Syncing pause':performance.now()<v?.noticeUntil?v.noticeText:null
      if(!line)return
      this.bar(209,71,216,28,ink+'f7',9)
      this.bar(208,71,4,28,pink,9)
      this.label(line,320,85,11,cream,'center',193)
    }
  })
})(globalThis.Riot)
