'use strict'
;((R)=>{
  const {PromptPaint,controls,commands,chord,ink,cream,gold,aqua,pink,teams,hash,fade,clamp,stages,fighters,moves,B,trials}=R
  const modes=['Quick fight','Arcade','Local versus','Training','Fighter guide','Online versus']
  const desc=['One battle against the CPU','Win eight battles to clear the circuit','Two players on this device','Practice combos with endless health','Controls, move lists and combo routes','Invite a friend to a private match']
  const levels=['Rookie','Normal','Expert','Master']
  const dummies=['Stand','Block','Low guard','Jump','CPU','Player 2']
  const guides=['Controls','Moves','Combos','Advanced','Style']
  function lessonInput({label,buttons},method,facing=1){
    if(method==='keyboard'&&facing===1)return label
    const keys=controls[method]
    const directions=method==='keyboard'?['A','D','W','S']:['←','→','↑','↓']
    if(facing<0)[directions[0],directions[1]]=[directions[1],directions[0]]
    return [...directions,...keys].filter((_,i)=>buttons&(1<<i)).join('+')
  }
  const effects={
    trinity:'1 bar per survivor',cmd0:'Lunging punch',cmd1:'Low slide',cmd2:'Armored overhead',cmd3:'Double overhead',
    cmd4:'Wall bounce',cmd5:'Two-palm strike',cmd6:'Pulls rival in',cmd7:'Knee launcher',
    flare:'Fast fireball',burn:'Three-hit rush',rise:'Rising reversal',recoil:'Backstep into kick',
    ice:'Two-hit disc',glide:'Low slide',geyser:'Freezing pillar',blink:'Teleport behind',
    rocket:'Two-hit blast',armor:'Armor + wall bounce',quake:'Armored low shockwave',press:'Command throw',
    ring:'Returning wave',spin:'Four-hit rush',wheel:'Rising spin',flip:'Overhead heel drop',
    claw:'Short-range wave',fang:'Overhead pounce',roar:'Close shockwave',maul:'Command throw',
    petal:'Crane spread',fan:'Advancing combo',bloom:'Rising reversal',ward:'Counter stance',
    orb:'Slow three-hit orb',rift:'Tracking pillar',abyss:'Close vortex',warp:'Teleport behind',
    bolt:'Bouncing arc',spark:'Four-hit dash',storm:'Rising reversal',zip:'Backstep into dive'
  }
  function notation(b){
    const arrow=(b&B.down?'D':b&B.up?'U':'')+(b&B.left?'L':b&B.right?'R':'')
    return [arrow&&{D:'↓',U:'↑',L:'←',R:'→',DL:'↙',DR:'↘',UL:'↖',UR:'↗'}[arrow],
      ...R.keys.slice(4).filter(k=>b&B[k]).map(k=>({skill:'S',hyper:'H',grab:'TH',dash:'DS'}[k]||k.toUpperCase()))].filter(Boolean).join(' ')
  }
  class Screens extends PromptPaint{
    menuBG(color='#263ec9'){
      const c=this.c
      this.rect(0,0,640,360,this.grad(0,25,590,340,ink,'#10174c',color))
      this.speedLines(this.now*.19,380,195,'#687efe23',56)
      c.save();c.globalAlpha=.1
      for(let i=-16;i<36;i++)this.bar(20*i,0,1,360,'#8499ff',154)
      for(let i=0;i<18;i++)this.rect(0,i*22,640,1,'#8499ff')
      c.restore()
      this.poly([0,0,120,0,0,260],ink+'64')
      this.poly([640,72,640,360,504,360],'#fe23531d')
    }
    header(title,right){
      this.bar(-20,11,306,27,ink,10);this.bar(0,10,6,29,pink,11)
      this.big(title,22,25,21.7,cream)
      this.label(right,615,24,11.5,cream,'right')
      for(let i=0;i<3;i++)this.bar(289+i*6,11,4,27,i===0?gold:aqua,10)
    }
    option(name,x,y,w,active,index,h=25,col=gold){
      const c=this.c,dx=active?5:0
      c.save();c.translate(x+dx,y)
      this.bar(0,1,w,h,active?pink:ink+'ee',8)
      if(active){
        this.bar(0,-2,w,h,col,8)
        this.poly([9,3,17,h*.44,9,h-7],ink)
        this.bar(w+4,-2,4,h,col,8)
      }
      this.big(name,active?23:16,h/2-1,15,active?ink:cream,'left',0,w-34)
      c.restore()
      this.zone(x,y-1,w+12,h+1,'choice',index)
    }
    scenerySwitch(a,x,y,home=false){
      const fallback=!home&&this.world?.fallback
      const label=home?'3D tour':fallback?'WebGL unavailable':'Lighting'
      const status=home?'WebGL 2':fallback?'2D':a.renderer==='classic'||this.world?.basic?'Base':a.renderer==='gpu'?'Cinema':'Split'
      this.bar(x,y,178,24,ink+'ed',8)
      this.bar(x-4,y,3,24,gold,8)
      this.glyph(R.binding('G',this.scheme),x+19,y+12,15)
      this.label(label,x+35,y+12,9.5,cream,'left',fallback?109:76)
      this.label(status,x+169,y+12,9.5,gold,'right',66)
      this.zone(x-4,y-1,191,26,'renderer')
    }
    home(a){
      const c=this.c,t=this.now
      c.drawImage(this.img.title,0,0,640,360)
      this.rect(0,0,320,360,this.grad(0,0,274,0,'#050422e3','#07073a92','#00042700'))
      for(let j=0;j<30;j++){
        const x=(hash(j)*700+1.2*t)%715-38,y=(hash(j*27)*400-.6*t%430+430)%430-35
        const size=1.1+hash(j)*2.7
        this.poly([x,y,x+2.4*size,y-1.1*size,x+size,y+size*.8],j%3?'#ffbe2f':'#ff3043')
      }
      c.drawImage(this.img.logo,5,3+1.4*Math.sin(t*.04),224,149)
      this.label('3  ON  3     /     TAG TEAM ARCADE',112,155,9.6,cream,'center')
      for(let i=0;i<5;i++)this.option(modes[i],26-i*2,169+i*27,146,a.index===i,i,23)
      this.onlineShortcut(a)
      this.text(desc[a.index],19,315,11.5,'#fff','left','Condensed',0,2)
      this.scenerySwitch(a,442,273,true)
      this.promptShortcut(a)
      this.footer([['W S','Move'],['Enter','Select','ok'],['V','Watch CPU','watch'],['B','Tour','tour'],['N','Sound lab','studio'],['M',a.sound.mute?'Sound off':'Sound on','mute'],['F','Full screen','fullscreen']])
    }
    select(a){
      const c=this.c,side=a.side,u=fighters[a.index],team=a.picks[side],color=teams[side],t=this.now
      this.menuBG()
      c.save()
      // Keep a square above the nameplate. Start the deep diagonal below
      // eye level, well clear of the face even on the wide silhouettes.
      this.poly([0,31,228,31,225,160,135,333,0,333],color)
      this.poly([0,31,222,31,219,160,129,333,0,333],ink);c.clip()
      this.face(u.id,0,33,220,220,!!side)
      this.rect(0,175,220,79,this.grad(0,175,0,252,'#08082100','#080821a0',ink))
      for(let i=0;i<8;i++)this.bar(6+i*24,252,1,80,color+'21',35)
      c.restore()
      this.big(u.name,16,244,41,cream,'left',5,151)
      this.label(u.style,15,270,12,color)
      this.label('ASSIST',15,291,9.5,gold)
      this.big(moves[a.assists[side][u.id]].name,14,306,14,cream,'left',2,117)
      const role=a.online?'Online   /   You   P'+(side+1):side?a.mode===2?'Player 2':'Opponent':'Player 1'
      this.header('Select your team',role+'   /   '+['Lead','Assist 1','Assist 2'][team.length])
      if(a.online)this.draftProgress(a)
      for(let i=0;i<8;i++){
        const x=233+(i%4)*73-15*Math.floor(i/4),y=66+82*Math.floor(i/4)
        const on=a.index===i,slot=team.indexOf(i)
        if(on)this.bar(x-4,y-4,75,83,gold,7)
        this.bar(x-1,y-1,69,77,slot===-1?ink:color,7)
        c.save();this.bar(x+1,y+1,65,57,ink,6);c.clip()
        this.face(i,x,y,72,60,!!side)
        if(slot!==-1)this.rect(x,y,73,58,ink+'9d')
        c.restore()
        this.big(fighters[i].name,x+33,y+66,11.7,slot!==-1?ink:on?gold:cream,'center')
        if(slot>=0)this.big(slot+1,x+36,y+29,26,color,'center',3)
        this.zone(x+2,y,68,76,'pick',i)
      }
      this.circle(579,228,55,'#05032191',0,.15)
      const previewScale=Math.min(.81*u.scale,54/[60,79,72,59,85,57,67,62][u.id])
      this.emblem(u.id,t,579,227,-1,previewScale)
      this.sprite(u.id,R.idlePose(u.id,t,side),579,227,-1,previewScale)
      this.gesture(u.id,t,side,579,227,-1,previewScale)
      this.label('HP   '+u.hp,576,246,11,cream,'center')
      for(let i=0;i<3;i++){
        const x=179+i*105
        this.bar(x,265,102,44,ink,10)
        this.label(['Lead','Assist 1','Assist 2'][i],x+9,256,9.5,i===team.length?gold:cream)
        if(i<team.length){
          this.face(team[i],x+9,269,36,36,!!side)
          this.big(fighters[team[i]].name,x+52,287,13.5,cream,'left',0,48)
        }else{
          this.big(i===team.length?'+':'–',x+55,286,20,i===team.length?gold:'#554f7c','center')
          if(i===team.length)this.bar(x,307,102,2,gold,1)
        }
      }
      this.bar(515,271,91,31,color,8)
      this.big('Auto pick',564,286,14,ink,'center')
      this.zone(516,270,99,34,'random')
      this.footer([['WASD','Move'],['Enter','Choose','ok'],['R','Auto pick','random'],['C','Move list','guide'],['Esc','Undo','back']])
    }
    stage(a){
      const c=this.c,s=stages[a.index],seen=a.sightings&(1<<a.index)
      if(this.prevStage!==a.index||!a.elapsed){this.prevStage=a.index;this.startPreview=this.now}
      const t=(this.now-this.startPreview)/60
      c.save()
      c.translate(0,-23)
      this.backdrop(R.viewStage(a.index,t+2,t+2,-1,this.lowFX))
      this.world.front()
      c.restore()
      this.rect(0,0,640,201,this.grad(0,0,0,197,'#06081dbe','#070b2200','#04052a27','#070620df'))
      this.rect(0,184,640,150,this.grad(0,184,0,332,'#070620df','#131455','#0f093d'))
      this.header('Select arena',modes[a.mode])
      this.scenerySwitch(a,432,55)
      this.big(s.name,27,145,35,cream,'left',5,361)
      this.label(s.tag,30,171,11,s.tint)
      this.bar(489,121,123,18,ink+'d8',7)
      this.label(seen?'Sighting logged':'Secret sighting',554,130,9.1,seen?gold:aqua,'center')
      this.label(seen?s.secret:s.hint,614,150,10.5,cream,'right',226)
      this.label('Music   /   '+s.track,614,171,9.8,cream,'right',238)
      for(let i=0;i<stages.length;i++){
        const x=25+i%4*149,y=192+Math.floor(i/4)*56,sel=i===a.index
        this.bar(x-3,y-3,142,51,sel?gold:'#282552',7)
        c.save();this.bar(x,y,136,45,ink,7);c.clip()
        c.drawImage(this.img['stage'+i],x-4,y-(i===5?6:10),154,76)
        if(!sel)this.rect(x,y,150,47,'#04032375')
        this.rect(x,y+29,147,17,sel?gold:ink+'e8')
        this.big(stages[i].name,x+69,y+37.5,11.7,sel?ink:cream,'center')
        this.bar(x+1,y,22,12,sel?gold:ink,4)
        this.label('0'+(i+1),x+14,y+6.7,8.4,sel?ink:cream,'center')
        if(a.sightings&(1<<i))this.poly([x+129,y+3,x+134,y+8,x+129,y+13,x+124,y+8],gold)
        c.restore()
        this.zone(x-2,y-3,147,51,'stage',i)
      }
      if(a.mode===2){
        this.label('Player 1   vs   Player 2',320,314,12,cream,'center')
      }else{
        const item=a.mode===3?'Dummy   /   '+dummies[a.dummy]:'CPU   /   '+levels[a.level]
        this.label('<    '+item+'    >',320,314,12,gold,'center')
        this.zone(230,300,90,27,'easier');this.zone(320,300,90,27,'harder')
      }
      this.footer([['A D','Arena'],['Enter','Fight','ok'],...(a.mode===2?[]:[['W S',a.mode===3?'Dummy':'CPU'],['C','Rival','rival']]),['Z','Assists','assists'],['B','Tour','tour'],['Esc','Back','back']])
    }
    tour(a){
      const t=a.tourTick/60,s=stages[a.index],seen=a.sightings&(1<<a.index)
      const phase=R.phaseAt(a.index,t)
      const draw=(seconds,visitor)=>{
        this.backdrop(R.viewStage(a.index,seconds,seconds,visitor/60,this.lowFX))
        this.world.front()
      }
      const cut=a.tourCut
      if(cut){
        // Keep both sides in motion when jumping the playhead. Clip the
        // actual scenes, including weather and the split-lighting view.
        const n=a.elapsed-cut.at
        const c=this.c,dir=cut.reverse?-1:1,edge=320-dir*324
        const x=320+dir*(768*R.Sets.glide(0,18,n)-384)
        draw(cut.from/60,cut.cameo)
        c.save()
        this.poly([edge,0,x+48,0,x-48,360,edge,360],ink)
        c.clip();draw(t,a.cameo);c.restore()
        for(const [d,w,col] of [[0,6,ink],[1,2,s.tint],[-8,1.3,gold]]){
          this.bar(x-48+d*dir,0,w,360,col,96)
        }
      }else draw(t,a.cameo)
      if(a.clean){this.zone(0,0,640,360,'ok');return}
      this.rect(0,0,640,74,this.grad(0,0,0,74,'#060723d9','#07092700'))
      this.bar(-10,11,175,22,ink,8)
      this.scenerySwitch(a,215,12)
      this.big('Stage tour',14,22.5,16,cream)
      this.label('0'+(a.index+1)+'  /  08',153,22,10,gold,'right')
      this.label('Sightings   '+stages.filter((_,i)=>a.sightings&(1<<i)).length+' / '+stages.length,617,19,10.6,gold,'right')
      this.label(seen?s.secret:s.hint,617,36,10.6,cream,'right')
      for(let i=0;i<2;i++){
        const x=i?612:6
        this.bar(x,151,21,45,ink+'ad',5)
        this.big(i?'>':'<',x+13,172,17,cream,'center')
        this.zone(i?592:0,116,48,112,i?'right':'left')
      }
      this.rect(0,253,640,79,this.grad(0,253,0,332,'#07072200','#080625f8'))
      this.big(s.name,24,298,25,cream,'left',4,244)
      this.label(s.track,26,320,10.2,s.tint,'left',212)
      if(a.tourHold||a.tourRate<1){
        this.bar(22,260,117,16,ink+'e6',5)
        this.label(a.tourHold?'Hold':(a.tourRate+'x'),30,268,9.8,gold)
        this.label('Frame '+a.tourTick,133,268,9.8,cream,'right',68)
      }
      const slots=365/s.phases.length
      const marks=[0,...R.shifts[a.index],R.encoreAt,R.encoreAt+6]
      for(let i=0;i<s.phases.length;i++){
        const x=253+slots*i,y=292,on=i===phase
        this.bar(x,y,slots-7,3,on?'#806344':'#9185bf',2)
        if(on)this.bar(x,y,Math.max(2,(slots-7)*fade((t-marks[i])/(marks[i+1]-marks[i]))),3,gold,2)
        this.label(s.phases[i],x+(slots-7)/2,y+18,9.2,on?gold:cream,'center',slots-9)
        this.zone(x-2,y-9,slots-1,45,'phase',i)
      }
      this.footer([['A D','Arena'],['W S','Chapter'],['C',a.tourHold?'Play':'Speed '+a.tourRate+'x','guide'],['V','Step','watch'],
        ['Enter','Hide UI','ok'],...(seen?[['R','Replay secret','random']]:[]),['Esc','Back','back'],['F','Full','fullscreen']])
    }
    assists(a){
      this.menuBG()
      this.header('Assist moves',a.online?'Online   /   You   P'+(a.side+1):'Choose a move for each teammate')
      if(a.online){
        this.big('Your team',27,82,23,cream)
        this.label('Pick one assist for each fighter',610,84,11,aqua,'right')
        this.label('Your rival sets their own assists',320,285,10.4,cream,'center')
      }
      for(let i=0;i<6;i++){
        const side=Math.floor(i/3),slot=i%3,id=a.picks[side][slot]
        if(a.online&&side!==a.side)continue
        const f=fighters[id],selected=a.assists[side][id],y=a.online?113+slot*52:53+i*44+side*8
        const focus=i===a.index
        this.bar(21,y,131,39,focus?gold:ink,9)
        this.face(id,33,y+2,35,35,!!side)
        const who=a.online?'P'+(side+1):side?a.mode===2?'2P':a.mode===3?'Lab':'CPU':'1P'
        this.label(who+'   /   '+['Lead','A1','A2'][slot],75,y+10,8.5,focus?ink:teams[side])
        this.big(f.name,74,y+25,14,focus?ink:cream)
        for(const [j,skill] of f.assists.entries()){
          const x=159+151*j,on=selected===skill
          this.bar(x,y,144,39,on?focus?gold:teams[side]:ink+'cd',9)
          this.big(moves[skill].name,x+78,y+13,12.7,on?ink:cream,'center',0,129)
          this.text(effects[skill],x+76,y+28,10.3,on?ink:'#bbcef6','center','Condensed',0,0,131)
          if(focus&&on)this.poly([x+10,y+13,x+16,y+19,x+10,y+25],ink)
          this.zone(x+4,y,145,40,'loadout',i*3+j)
        }
      }
      this.footer([['W S','Fighter'],['A D','Move'],['R','Defaults','random'],['Enter','Done','ok']])
    }
    versus(a){
      const g=a.game,c=this.c
      this.menuBG()
      for(let side=0;side<2;side++){
        const t=g.teams[side]
        c.save();if(side){c.translate(640,0);c.scale(-1,1)}
        c.translate(-340*(1-fade(a.elapsed/15))**3,0)
        this.poly([0,0,364,0,284,360,0,360],teams[side])
        c.save();this.poly([0,0,357,0,277,360,0,360],ink);c.clip()
        this.face(t.units[0].id,0,-10,364,364)
        this.rect(0,184,360,176,this.grad(0,184,0,360,'#03052a00','#050321'))
        c.restore()
        for(let j=1;j<3;j++)this.face(t.units[j].id,23+(j-1)*104,277,99,46)
        c.restore()
        this.big(t.units[0].def.name,side?618:22,241,39,cream,side?'right':'left',5)
      }
      this.bar(188,6,264,23,ink,6)
      this.label(a.mode===1?'Circuit    '+(a.round+1)+' / '+stages.length+'    •    '+stages[g.stage].name:stages[g.stage].name,321,18,12,cream,'center')
      this.big('VS',318,180,77,gold,'center',9)
      this.zone(0,0,640,360,'ok')
    }
    guide(a){
      const c=this.c,i=a.page,u=fighters[a.guideId],method=a.input.method
      const scheme=method==='keyboard'?(a.online?'Your keys':'Player 1 keys'):R.promptNames[method]
      const [,,heavy,,skill,hyper,first,second,dash,grab]=controls[method]
      this.menuBG()
      this.header('Fighter guide',guides[i]+'    /    0'+(i+1))
      guides.forEach((name,k)=>{
        this.bar(22+k*69,50,64,21,i===k?gold:ink)
        this.big(name,54+k*69,60,12,i===k?ink:cream,'center')
        this.zone(22+k*69,49,69,23,'page',k)
      })
      if(i===1||i===2||i===4){
        for(let k=0;k<8;k++){
          const x=376+k*30
          this.face(k,x,47,28,27)
          if(k===u.id)this.rect(x,74,28,3,gold)
          this.zone(x,46,30,32,'face',k)
        }
      }
      if(i===0){
        this.label('Input',35,87,10,aqua)
        if(method==='keyboard'){
          this.label(a.online?'Your keys':'Player 1',185,87,10,aqua,'center')
          this.label(a.online?'Alternate':'Player 2',267,87,10,aqua,'center')
        }else this.label(scheme,222,87,10,aqua,'center')
        ;['Movement',...commands].forEach((s,j)=>{
          const y=104+j*19
          if(!(j%2))this.rect(29,y-9,285,18,ink+'99')
          this.label(s,35,y,10.5,cream)
          if(method==='keyboard'){
            this.label(j?controls.keyboard[j-1]:'WASD',185,y,10.5,gold,'center')
            this.label(j?controls.second[j-1]:'Arrows',267,y,10.5,cream,'center')
          }else if(j)this.glyph(controls[method][j-1],222,y,16.8)
          else{
            this.glyph('dpad',this.onPad?175:222,y)
            if(this.onPad)this.label('or left stick',193,y,10.5,cream)
          }
        })
        const hints=[
          ['Guard','Hold back. Add down for low attacks.'],
          ['Movement','Double tap a side to dash. See Style for air movement.'],
          ['Launcher','Press down + heavy punch. Tap up on hit to chase.'],
          ['Push block','Press dash during block stun to create space.'],
          ['Tag','Hold down and tap an assist to switch fighters.'],
          ['Relay','Tag during a connecting hyper to spend another bar.'],
          ['Team hyper','Down + hyper. Each survivor uses their own hyper for one bar.']
        ]
        hints.forEach(([title,line],j)=>{
          this.label(title,336,88+j*33,10.5,aqua)
          this.text(line,336,102+j*33,11.5,cream,'left','Condensed',0,0,281)
        })
      }else if(i===1){
        this.face(u.id,30,91,184,177)
        this.bar(24,247,186,33,ink,12)
        this.big(u.name,41,263,21,cream)
        this.label(u.style,32,297,11,gold)
        const names=['Forward + '+heavy,skill,'Forward + '+skill,'Down + '+skill,'Back + '+skill,hyper,'Down + '+hyper]
        R.guideMoves[u.id].forEach(({move:m,buttons},j)=>{
          const y=99+j*26
          if(!(j%2))this.bar(230,y-12,381,25,ink+'94')
          if(j===a.guideRow)this.bar(227,y-12,4,25,gold)
          if(this.onPad)this.chord(chord(buttons,method),246,y,18)
          else this.label(names[j],243,y,10.5,gold,'left',89)
          this.big(m.name,339,y,13.5,cream,'left',0,128)
          this.text(effects[m.id]||('LV '+m.cost+'  /  '+m.hits+' hits'),474,y,11.5,aqua,'left','Condensed',0,0,121)
          this.poly([601,y-5,609,y,601,y+5],j===a.guideRow?gold:cream)
          this.zone(227,y-12,390,25,'preview',j)
        })
        this.text('Quarter-circle forward + punch or kick also triggers the first two specials.',232,286,11,cream,'left','Condensed')
        this.text('Quarter-circle back + punch or kick triggers the other two. Inputs assume you face right.',232,302,11,cream,'left','Condensed',0,0,375)
      }else if(i===2){
        this.label(u.name+'   /   '+scheme+'   /   Facing right',33,88,10.5,aqua)
        this.label('Press + inputs together',602,88,10.5,cream,'right')
        trials[u.id].forEach(({name,steps,key},j)=>{
          const y=107+19*j
          this.bar(27,y-8.5,579,17,ink+'bd')
          this.label(String(j+1).padStart(2,'0'),40,y,10,aqua)
          this.big(name,65,y,11.8,j===6||j===7?aqua:cream,'left',0,157)
          if(this.onPad){
            let x=235
            steps.forEach(({buttons},i)=>{
              if(i)this.poly([x-10,y-2.3,x-7,y,x-10,y+2.3],'#959ecd',1.1)
              x=this.chord(chord(buttons,method),x,y,15.3)+16
            })
          }else this.label(steps.map(s=>lessonInput(s,method)).join('   '),235,y,11.2,gold,'left',309)
          if(a.cleared[key])this.label('Clear!',590,y,10,aqua,'right')
        })
        this.text('Press the next attack on impact. For a relay, switch while your first hyper is hitting.',31,300,11.8,cream,'left','Condensed')
        this.label(method==='keyboard'?'Training     /     T   Next combo       G   Watch demo       R   Reset positions':
          'Pause in training to choose a combo, watch the demo or reset positions.',31,317,10,aqua)
      }else if(i===4){
        this.bar(24,89,579,87,ink+'ce')
        this.face(u.id,32,92,79,79)
        this.big(u.name,124,107,22,u.color)
        this.label(u.trait,581,107,12,gold,'right')
        this.text(u.air,124,131,13.3,cream,'left','Condensed',0,0,459)
        this.text(u.tactic,124,152,13.3,aqua,'left','Condensed',0,0,459)
        const routes=[
          ['Medium strike',[B.lp,B.lk],'Repeat a light punch or kick after it hits or is blocked.'],
          ['Dash',[B.lp|B.hp],'Press both punches to dash. During guard this pushes the rival away.'],
          ['Direct tag',[B.lp|B.lk,B.hp|B.hk],'Press both lights for partner 1 or both heavies for partner 2.'],
          ['Guard counter',[B.a1,B.a2],'During guard, spend a bar to switch into an assist attack.'],
          ['Team hyper',[B.down|B.hyper],'Each survivor casts a signature. Leave room for close-range fighters.']
        ]
        routes.forEach(([name,buttons,how],j)=>{
          const y=198+25*j
          this.bar(23,y-11,586,22,ink+'b9',5)
          this.big(name,34,y,12.4,cream)
          let x=136
          for(const [i,mask] of buttons.entries()){
            if(i){this.label('or',x+9,y,8.5,aqua,'center');x+=21}
            if(this.onPad)x=this.chord(chord(mask,method),x,y,15)
            else{
              const label=['A','D','W','S',...controls.keyboard].filter((_,i)=>mask&(1<<i)).join('+')
              this.label(label,x,y,10,gold)
              x+=label.length*7
            }
          }
          this.text(how,249,y,11.5,cream,'left','Condensed',0,0,347)
        })
      }else{
        const tech=[
          ['Super jump','Down, then up','From the floor, tap down then up for one high, steerable arc.'],
          ['Throw break',grab,'Press throw as the rival grabs you. Command throws cannot be broken.'],
          ['Sky throw','Jump + '+grab,'Catch an airborne rival at close range.'],
          ['Rush cancel',dash+' on hit','Spend one bar to dash out of a hit and restart your chain once.'],
          ['Snapback',first+' + '+second,'Force in rival 1 for one bar. Hold back to choose rival 2.'],
          ['Burst',first+' + '+second+' while hit','Spend two bars to break a combo outside of an enemy hyper.'],
          ['Red health','Down + '+first+' or '+second,'Send a hurt fighter to the bench to recover the red part of their life.']
        ]
        const pair=B.a1|B.a2
        const buttons=[0,B.grab,B.up|B.grab,B.dash,pair,pair,B.down|B.a1]
        tech.forEach(([name,btn,how],j)=>{
          const y=101+j*29
          this.bar(23,y-12,586,25,ink+'aa',6)
          this.big(name,35,y,12.5,cream)
          if(this.onPad){
            if(j===0){
              this.glyph('down',146,y)
              this.label('then',162,y,9,aqua)
              this.glyph('up',203,y)
            }else this.chord(chord(buttons[j],method),138,y,16)
          }else this.label(btn,138,y,10.5,gold,'left',99)
          this.text(how,244,y,11.5,cream,'left','Condensed',0,0,356)
        })
        this.label('Use the Style page for air options, medium strikes, direct tags and guard counters.',30,311,10,aqua)
      }
      this.footer([['A D','Page'],...(i===1||i===2||i===4?[['W S','Fighter']]:[]),
        ...(i===1?[['R','Watch move','preview']]:[]),['Enter','Next page','ok'],['Esc','Return','back']])
    }
    preview(a){
      const v=a.preview,g=v.game,u=fighters[v.id],{move,buttons,category}=v.entry
      this.fight(v.view(),null)
      this.rect(0,0,640,46,ink+'e0')
      this.bar(-15,0,295,46,ink,11)
      this.face(u.id,0,0,53,46)
      this.bar(51,0,4,46,u.color,10)
      this.label(u.name+'   /   '+category,72,11,10.4,u.color)
      this.big(move.name,69,31,20,cream,'left',0,156)
      this.chord(chord(buttons,this.scheme),234,24,21,93)
      for(let i=0;i<fighters.length;i++){
        const x=347+i*36
        this.face(i,x,6,32,32)
        if(i===u.id)this.rect(x,38,32,3,gold)
        this.zone(x,3,34,41,'face',i)
      }
      this.zone(0,47,640,258,'ok')
      for(const dir of [-1,1]){
        const x=320+303*dir
        this.bar(x-17,155,27,43,ink+'c5',7)
        this.poly([x-4*dir,168,x+4*dir,176,x-4*dir,184],cream,3)
        this.zone(x-18,132,36,88,dir<0?'left':'right')
      }
      const team=move.id==='trinity',t=g.teams[0]
      this.rect(0,309,640,23,ink+'eb')
      this.rect(0,309,640,1,u.color)
      this.bar(-4,309,97,23,v.paused?gold:u.color,6)
      this.big(v.paused?'Paused':'Playing',47,321,13,ink,'center')
      this.label(team?v.team.map(id=>fighters[id].name).join(' + '):effects[move.id]||category,109,321,10.5,cream,'left',216)
      this.label(t.best+(t.best===1?' hit':' hits')+'      '+v.damage+' dmg',462,321,11,gold,'right')
      this.label('Frame   '+String(g.tick).padStart(3,'0'),623,321,11,cream,'right')
      this.footer([['A D','Move'],['W S','Fighter'],['Enter',v.paused?'Play':'Pause','ok'],
        ['C','Step','guide'],['R','Replay','random'],['Esc','Back','back']])
    }
    training(a){
      const g=a.game,t=g.teams[0],c=this.c,m=t.lastMove
      if(g.cinema)return
      this.bar(199,66,238,17,ink+'d9',6)
      this.label('DMG   '+t.readout+'      BEST   '+t.best+'      '+(m?m.name+'   '+m.start+'F':'Ready'),320,74.5,9.5,cream,'center',221)
      this.bar(195,325,244,34,ink+'ee',7)
      const trial=a.lesson(),clear=a.cleared[trial.key]
      const end=a.demo?'Demo':clear?'Clear!':dummies[a.dummy]
      this.label((trial.index+1)+'/10   '+trial.name+'   /   '+end,320,333,9.5,a.demo?gold:clear?aqua:cream,'center',228)
      const count=R.progress(t,trial)
      const facing=g.point(0).dir
      const labels=trial.steps.map(s=>this.onPad?chord(s.buttons,this.scheme,facing):lessonInput(s,this.scheme,facing))
      const widths=labels.map(label=>this.onPad?this.chordWidth(label,13.4)+9:Math.max(17,7*label.length+7))
      const length=widths.reduce((sum,w)=>sum+w,0)+4*(widths.length-1)
      let x=320-length/2
      trial.steps.forEach(({at},i)=>{
        const lit=a.demo&&g.tick-25>=at&&g.tick-25<at+7
        const col=lit?cream:i<count?aqua:i===count?gold:'#302e61'
        if(this.onPad){
          this.bar(x,340,widths[i],17,i===count?'#644718':'#242248',3)
          this.bar(x,356,widths[i],2,col,1)
          this.chord(labels[i],x+6,348,13.4)
        }else{
          this.bar(x,341,widths[i],14,col,3)
          this.label(labels[i],x+widths[i]/2+1.5,348.5,10.5,i<=count||lit?ink:cream,'center',widths[i]-3)
        }
        x+=widths[i]+4
      })
      if(a.showInputs){
        t.inputLog.forEach((e,i)=>{
          this.bar(9,150+15*i,60,13,ink+'af',3)
          if(this.onPad)this.chord(chord(e.b,this.scheme),14,156.5+15*i,12.4,53)
          else this.text(notation(e.b),14,156+15*i,9.5,cream,'left','Tech',0,0,53)
        })
      }
      if(a.screen==='fight'){
        this.bar(200,86,234,16,ink+'d9',6)
        if(this.onPad){
          this.glyph(R.share(this.scheme),232,94,13)
          this.label('Reset',258,94,9,aqua)
          this.zone(209,85,84,19,'reset')
          this.glyph(R.options(this.scheme),329,94,13)
          this.label('Training menu',358,94,9,gold,'left',72)
          this.zone(301,85,135,19,'pause')
          return
        }
        const labels=this.scheme==='keyboard'?['R  Reset','T  Next combo',a.demo?'G  Stop':'G  Watch']:['Reset','Next combo',a.demo?'Stop':'Watch']
        labels.forEach((txt,i)=>{
          const x=[234,320,406][i]
          this.label(txt,x,94,9,i===2?gold:aqua,'center')
          this.zone(x-38,85,76,19,['reset','trial','demo'][i])
        })
      }
    }
    pause(a){
      const list=a.pauseItems()
      this.rect(0,0,640,360,ink+'ca')
      const gap=list.length>9?26:28
      const y=182-list.length*gap/2
      this.big('Pause',320,y-28,30,cream,'center',4)
      list.forEach((name,i)=>this.option(name,217,y+i*gap,191,i===a.index,i,gap-4))
      this.scenerySwitch(a,442,273)
      this.promptShortcut(a)
      this.footer([['W S','Move'],['Enter','Select','ok'],['Esc','Resume','back'],['N','Sound lab','studio'],['M',a.sound.mute?'Sound off':'Sound on','mute'],['F','Full screen','fullscreen']])
    }
    result(a){
      const g=a.game,w=g.winner,t=g.teams[w<0?0:w],c=this.c
      const won=w===(a.online?.side??0)&&a.mode!==2&&!a.watching
      this.menuBG()
      c.save()
      this.poly([0,0,347,0,213,360,0,360],gold)
      this.poly([0,0,340,0,206,360,0,360],ink);c.clip()
      this.face(t.units[0].id,-28,-2,360,360)
      this.rect(0,190,320,186,this.grad(0,190,0,360,ink+'00',ink))
      c.restore()
      if(w>=0){
        this.big(t.units[0].def.name,14,264,37,cream,'left',5)
        for(let j=1;j<=2;j++)this.face(t.units[j].id,18+(j-1)*84,288,80,42)
      }
      const title=w<0?'Draw':a.watching||a.mode===2?'Player '+(w+1)+' wins':won?(a.mode===1&&a.round===stages.length-1?'Circuit clear!':'Victory!'):'Defeat'
      this.big(title,464,70,42,won||a.mode===2?gold:cream,'center',4,271)
      this.label(stages[g.stage].name+'    /    '+(a.mode===1?'Bout '+(a.round+1)+' of '+stages.length:modes[a.mode]),461,109,10.6,aqua,'center')
      this.label('P1 best   '+g.teams[0].best+' hits      •      P2 best   '+g.teams[1].best+' hits',460,137,11,cream,'center')
      a.resultItems().forEach((name,i)=>this.option(name,363-i*5,171+i*32,181,i===a.index,i))
      if(a.online)this.setScore(a)
      this.footer([['W S','Move'],['Enter','Select','ok'],['Esc',a.online?'Room':'Main menu','back']])
    }
    discovery(a){
      const g=a.game,at=g.scene.discoveredAt
      if(at===undefined||g.tick<at||g.tick>=at+183)return false
      const n=g.tick-at,c=this.c,count=stages.filter((_,i)=>a.sightings&(1<<i)).length
      const alpha=Math.min(1,n/8,(183-n)/16)
      c.save()
      c.globalAlpha=alpha
      c.translate(320,(a.mode===3?315:345)+(this.lowFX?0:6*(1-alpha)))
      this.bar(-102,-9,199,18,ink+'f2',5)
      this.bar(-102,-9,47,18,gold,5)
      this.poly([-95,0,-91,-4,-87,0,-91,4],ink)
      this.label('New',-71,0,9.6,ink,'center')
      this.label(stages[g.stage].secret,7,0,9.5,cream,'center',105)
      this.label(count+' / '+stages.length,80,0,9.4,gold,'center')
      c.restore()
      return true
    }
    draw(a){
      this.begin(a.tick)
      this.renderer=a.renderer
      this.scheme=a.input.method
      this.onPad=R.isPad(this.scheme)
      this.assistLabels=[null,null]
      if(!a.watching){
        const local=a.mode===2||a.mode===3&&a.dummy===5
        const layouts=a.input.layouts
        const active=a.input.prompts==='auto'?layouts:[this.scheme,this.scheme]
        if(!local||layouts.length!==1)this.assistLabels[a.online?.side??0]=controls[active[0]]
        if(local)this.assistLabels[1]=controls[active[1]||active[0]]
      }
      this.debug=a.mode===3&&a.hitboxes
      this.lowFX=a.lowFX
      if(a.screen==='fight'||a.screen==='pause'){
        this.fight(a.game,a.online?(a.side?['1P','YOU']:['YOU','2P']):a.watching?['CPU 1','CPU 2']:['1P',a.mode===2?'2P':a.mode===3?'LAB':'CPU'])
        if(a.mode===3)this.training(a)
        if(a.screen==='pause')this.pause(a)
        else{
          this.zone(296,6,48,48,'pause')
          if(!a.game.cinema&&!this.discovery(a)&&a.mode!==3){
            if(a.online)this.networkHUD(a)
            else{
              this.bar(261,338,114,15,ink+'a9',5)
              this.label(a.watching?'CPU MATCH':a.mode===1?'ARCADE     '+(a.round+1)+' / '+stages.length:stages[a.game.stage].name,320,345,9,cream,'center')
            }
          }
        }
      }else this[a.screen](a)
      if(a.online)this.onlineNotice(a)
    }
  }
  Object.assign(R,{Screens,modes,levels,dummies})
})(globalThis.Riot)
