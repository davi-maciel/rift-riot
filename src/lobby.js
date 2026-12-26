'use strict'
;((R)=>{
  const {ink,cream,gold,aqua,pink,teams,fighters,moves,stages,Screens}=R
  const messages={
    waiting:['Room open','Invite a friend','Send the link and keep this tab open.','Team select starts when your friend joins.'],
    invited:['Player 2','Fight invite','Your friend has opened a private room.','Join to select your three fighters.'],
    opening:['Online versus','Connecting','Opening a private room.',''],
    linking:['Online versus','Linking up','Connecting the two players.',''],
    left:['Room closed','Rival left','The other player left this room.','Start a new room to play again.'],
    invalid:['No connection','Invalid invite','Check that you copied the entire link.','Ask your friend for a fresh invite.'],
    expired:['Room closed','Invite expired','This room is no longer available.','Ask your friend for a new link.'],
    full:['Two players','Room full','Both seats are already taken.','Ask your friend for another invite.'],
    version:['Update needed','Version mismatch','Both players need the same game version.','Reload the game and send a new link.'],
    unsupported:['Browser support','WebRTC needed','Open the game in a recent browser.','Allow peer connections for online play.'],
    offline:['Connection lost','Offline','Connect to the internet and try again.','Local modes work offline.'],
    unreachable:['No connection','No response','Make sure the host still has the room open.','Some networks block WebRTC.'],
    network:['Connection lost','Room unavailable','Could not reach the room service.','Check your connection and try again.'],
    timeout:['Connection lost','Fight stopped','No new inputs arrived for 20 seconds.','No winner was recorded.'],
    desync:['Fight stopped','Out of sync','The two games disagreed on the fight.','No winner was recorded.']
  }
  Object.assign(Screens.prototype,{
    signal(x,y,color,lit=4){
      for(let i=0;i<4;i++)this.bar(x+4.3*i,y-3*(i+1),3,3*(i+1),i<lit?color:'#63638d',.9)
    },
    onlineShortcut(a){
      const on=a.index===5,x=on?436:442
      this.bar(x-4,221,183,45,ink,12)
      this.bar(x,219,178,43,on?gold:aqua,12)
      this.bar(x-4,219,3,43,on?pink:gold,12)
      this.glyph(R.binding('O',this.scheme),x+22,240,17)
      this.big('Online versus',x+39,234,17,ink)
      this.label('Invite a friend',x+38,250,8.4,ink)
      this.signal(x+154,247,ink)
      this.zone(x,218,190,48,'choice',5)
    },
    lobby(a){
      const n=a.online,c=this.c,state=n.error||n.status,failed=!!n.error
      const [tag,title,line,detail]=messages[state],action=n.lobbyAction
      this.menuBG('#302dc6')
      // Bookend the invite with the two sides of the roster. Keep the
      // faces and the action button separate at every display density.
      for(let i=0;i<2;i++){
        c.save()
        if(i){c.translate(640,0);c.scale(-1,1)}
        const color=teams[i]
        const wedge=(s,col)=>this.poly([0,0,199+s,0,177+s,168,134+s,248,160+s,333,0,333],col)
        wedge(11,ink);wedge(9,color);wedge(4,ink)
        c.save();wedge(0,ink);c.clip()
        c.save();c.transform(1,0,-.128,1,0,0)
        this.face(i?1:0,-134,0,335,335)
        c.restore()
        this.rect(0,177,194,156,this.grad(0,177,0,333,ink+'00',ink+'f4'))
        c.restore()
        for(let j=0;j<3;j++)this.bar(137+j*7,249,4,46,[color,cream,gold][j],-13)
        c.restore()
        const me=i===n.side
        this.big('P'+(i+1),i?607:33,279,28,color,i?'right':'left',3)
        this.label(me?'You':i?'Guest':'Host',i?605:34,305,10,cream,i?'right':'left')
      }
      this.bar(446,11,200,27,ink+'e6',9)
      this.header('Online versus',n.side?'Private match   /   Guest':'Private match   /   Host')
      const light=failed?pink:aqua
      this.bar(250,60,135,19,ink+'ee',6)
      this.circle(267,69.5,3.6,light)
      if(!a.lowFX&&!failed)this.circle(267,69.5,5+(this.now%64)/17,light+'57',1)
      this.label(tag,328,70,9.6,light,'center',95)
      this.big(title,318,111,33,cream,'center',4,262)
      this.text(line,320,150,14,cream,'center','Condensed',0,0,276)
      this.text(detail,320,168,13,'#c8d8ff','center','Condensed',0,0,283)
      if(action){
        this.bar(211,199,207,38,pink,12)
        this.bar(211,195,207,38,n.copied?aqua:gold,12)
        this.big(action,322,214,18,ink,'center',0,181)
        this.zone(211,193,219,44,'ok')
        if(n.status==='waiting'&&n.canShare){
          this.bar(252,244,132,22,ink,6)
          this.label('Share link',321,255,10,aqua,'center')
          this.zone(249,241,142,28,'share')
        }
      }else{
        for(let j=0;j<7;j++)this.bar(274+13*j,205,8,22,
          j===(a.lowFX?3:Math.floor(this.now/8)%7)?gold:aqua+'70',6)
      }
      if(!failed){
        this.label('Only share with a friend you trust',320,295,9.5,cream,'center')
        this.text('A direct connection can reveal your IP address.',320,311,10.8,'#bcd4ff','center','Condensed')
      }
      this.footer([...(action?[['Enter',action,'ok']]:[]),['Esc','Back','back'],['M',a.sound.mute?'Sound off':'Sound on','mute'],['F','Full screen','fullscreen']])
    },
    draftProgress(a){
      const r=1-a.side,count=a.picks[r].length
      this.bar(385,41,221,18,ink+'e0',5)
      this.label('P'+(r+1)+'    /    '+(a.online.ready[r]?'Ready':'Picked   '+count+' / 3'),401,50,9.5,teams[r])
      for(let j=0;j<3;j++)this.bar(530+j*22,47,18,6,j<count?teams[r]:'#34375d',2)
    },
    room(a){
      const n=a.online,c=this.c,id=a.arena,arena=stages[id],ready=n.ready[a.side]
      if(this.roomStage!==id||!a.elapsed){this.roomStage=id;this.roomAt=this.now}
      const t=2+(this.now-this.roomAt)/60
      c.save()
      this.rect(0,0,640,173,ink);c.beginPath();c.rect(0,0,640,173);c.clip()
      c.translate(0,-76)
      this.backdrop(R.viewStage(id,t,t,-1,this.lowFX))
      this.world.front();c.restore()
      this.rect(0,0,640,173,this.grad(0,0,0,174,ink+'cc',ink+'28',ink+'66',ink))
      this.rect(0,157,640,178,this.grad(0,157,0,331,ink,'#16184b','#242073'))
      this.bar(487,11,158,27,ink+'df',9)
      this.header('Fight room','You   P'+(a.side+1)+'     /     '+n.ping+' ms')
      this.big(arena.name,320,73,31,cream,'center',5,284)
      this.bar(226,98,185,17,ink+'e7',6)
      this.label('0'+(id+1)+'  /  08     '+(a.side?'P1 chooses arena':'Your arena'),320,107,9.5,arena.tint,'center',166)
      for(let j=0;j<stages.length;j++)this.bar(246+19*j,120,16,3,j===id?gold:'#bbbde378',1)
      if(!a.side&&!ready){
        for(const d of [-1,1]){
          const x=320+179*d
          this.bar(x-19,57,30,31,gold,8)
          this.poly([x-d*4,65,x+d*4,72,x-d*4,80],ink,3.5)
          this.zone(x-23,48,46,47,d===1?'right':'left')
        }
      }
      for(let side=0;side<2;side++){
        const x=side?419:18,col=teams[side],ids=a.picks[side]
        const status=n.ready[side]?'Ready':ids.length===3?'Standby':'Picking'
        this.bar(x,134,198,26,col,8)
        this.big('P'+(side+1)+'   '+(side===a.side?'You':'Rival'),x+15,147,14,ink)
        this.label(status,x+190,147,10,ink,'right')
        for(let j=0;j<3;j++){
          const y=164+j*51,f=fighters[ids[j]]
          this.bar(x,y,198,47,ink+'ee',8)
          if(f){
            c.save();this.bar(x+4,y+2,55,43,col,7);c.clip()
            this.face(f.id,x+4,y+1,62,45,!!side)
            c.restore()
            this.big(f.name,x+74,y+16,15.6,cream)
            this.label(moves[a.assists[side][f.id]].name,x+74,y+33,9.3,col,'left',119)
          }else{
            this.bar(x+5,y+4,54,39,'#222447',6)
            this.big('?',x+34,y+23,20,col,'center')
            this.label(['Lead','Assist 1','Assist 2'][j],x+76,y+23,11,'#898dc5')
          }
        }
      }
      this.big(n.wins.join('   –   '),320,159,23,cream,'center',3)
      this.label(n.offered?'Syncing':ready?'Waiting for rival':'Wins',320,182,9.5,ready?aqua:gold,'center')
      const full=a.picks[a.side].length===3
      const options=[n.offered?'Starting':ready?'Cancel ready':full?'Ready up':'Pick team','Edit team','Assist moves']
      options.forEach((label,i)=>{
        if(i&&(ready||!full))return
        this.option(label,237-i*2,203+i*35,151,a.index===i,i,28)
      })
      this.footer([...(a.side||ready?[]:[['A D','Arena']]),...(!ready&&full?[['W S','Move'],['Z','Assists','assists']]:[]),
        ...(ready?[]:[['C','Controls','guide']]),
        ['Enter',ready?'Cancel ready':'Select','ok'],...(ready?[['M',a.sound.mute?'Sound off':'Sound on','mute'],['F','Full screen','fullscreen']]:[['Esc','Leave','back']])])
    },
    setScore(a){
      const n=a.online
      this.label('P1   '+n.wins[0]+'     /     '+n.wins[1]+'   P2',452,284,12,gold,'center')
      this.label(n.ready[n.side]?'Waiting for rival':n.ready[n.other]?'Rival wants a rematch':'Room score',452,304,10,aqua,'center')
    },
    networkHUD(a){
      const n=a.online,ms=n.ping
      this.bar(250,337,136,16,ink+'db',5)
      this.signal(264,350,ms>160?pink:ms>90?gold:aqua,ms>160?2:ms>90?3:4)
      this.label(ms+' ms',289,345,9.5,cream,'left',49)
      this.label(n.wins.join(' – '),373,345,9.5,gold,'right',41)
    },
    onlineNotice(a){
      const n=a.online
      if(!n.leaving&&!n.stalled)return
      const key=this.scheme==='touch'?'Tap again':this.onPad?(n.playing?
        this.scheme==='ps4'?'Press Options again':'Press menu again':'Press back again'):'Press Esc again'
      const y=n.leaving&&n.playing?293:186
      this.bar(179,y,278,30,ink+'f7',9)
      this.bar(178,y,4,30,pink,9)
      this.label(n.leaving?key+' to leave':'Waiting for your rival',320,y+15,11,cream,'center',254)
    }
  })
})(globalThis.Riot)
