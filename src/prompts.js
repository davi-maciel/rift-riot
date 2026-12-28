// Keycaps and controller symbols share one coordinate system in every menu,
// the live training readout and the command lists. No symbol fonts required.
'use strict'
;((R)=>{
  const {B,ink,cream,aqua,pink,gold}=R
  const commands=['Light punch','Light kick','Heavy punch','Heavy kick','Special','Hyper','Assist 1','Assist 2','Dash','Throw']
  const actionNames=quick=>quick?commands:commands.map((n,i)=>i===4?'Both punches':i===5?'Both kicks':n)
  // Same order as R.keys after the four direction bits.
  const controls={
    keyboard:['J','K','U','I','L','O','Q','E','Space','H'],
    second:['1','2','4','5','3','6','7','9','0','8'],
    touch:['LP','LK','HP','HK','SP','HYP','A1','A2','Dash','TH'],
    ps4:['square','cross','triangle','circle','R1','R2','L1','L2','R3','L3'],
    xbox:['xbX','xbA','xbY','xbB','RB','RT','LB','LT','RS','LS']
  }
  const names={auto:'Automatic',keyboard:'Keyboard',touch:'Touch',ps4:'PlayStation 4',xbox:'Xbox'}
  const labels={...names,auto:'Auto',ps4:'PS4'}
  const face={square:'#ff98cf',cross:'#7dbeff',circle:'#ff777e',triangle:'#5ef3c5',
    xbA:'#88ed60',xbB:'#ff6464',xbX:'#70bbff',xbY:'#ffdc48'}
  const arrows={right:0,downRight:1,down:2,downLeft:3,left:4,upLeft:5,up:6,upRight:7}
  const options=method=>method==='ps4'?'Options':'Menu'
  const share=method=>method==='ps4'?'Share':'View'
  function binding(key,method){
    if(!R.isPad(method))return key
    const [lp,lk,hp,hk,skill,,a1,,dash,grab]=controls[method]
    return {Enter:lk,Esc:hk,C:lp,R:hp,Z:hp,B:skill,V:a1,G:controls[method][7],N:share(method),M:grab,P:dash,O:controls[method][5],
      'W S':'vertical','A D':'horizontal',WASD:'dpad',F:'expand'}[key]
  }
  function chord(bits,method,dir=1){
    const right=!!(bits&B.right),left=!!(bits&B.left)
    const v=bits&B.down?'down':bits&B.up?'up':''
    const h=right===left?'':right===(dir===1)?'right':'left'
    const arrow=h&&v?v+(h==='right'?'Right':'Left'):v||h
    const buttons=controls[method].filter((_,i)=>bits&(16<<i))
    if(arrow)buttons.unshift(arrow)
    return buttons
  }
  // Arrow runs represent a sequence, + is reserved for buttons pressed
  // together. A gold bracket marks a half-second charge. The last input
  // can show the physical PP or KK macro in the arcade layout.
  function notation(entry,method,dir=1,quick=false,heavy=false){
    const {code}=entry
    if(!code||quick&&!heavy&&entry.quick){
      const bits=quick&&entry.quick||entry.buttons
      return {roll:[],keys:chord(bits,method,dir)}
    }
    const moves=code.replace(/[PK]/g,''),hold=moves[0]==='['
    const digits=moves.replace(/[\[\]]/g,'')
    const arrows=[null,'downLeft','down','downRight','left',null,'right','upLeft','up','upRight']
    const roll=[...digits].map(n=>arrows[dir===1?+n:+n+2*(1-(n-1)%3)])
    const bits=code.endsWith('PP')&&!quick?B.skill:code.endsWith('KK')&&!quick?B.hyper:
      heavy?R.motionSequence(code,true).at(-1):entry.buttons
    return {roll,keys:chord(bits&~15,method),hold}
  }
  const cap=(key,h)=>h*(key in face||key in arrows?1:
    ['dpad','horizontal','vertical','expand'].includes(key)?1.15:
    Math.max(1.34,key.length*.439+.62))

  class PromptPaint extends R.Paint{
    pill(x,y,w,h,r,color,line=0){
      const c=this.c
      c.beginPath();c.roundRect(x,y,w,h,r)
      if(line){c.strokeStyle=color;c.lineWidth=line;c.stroke()}
      else{c.fillStyle=color;c.fill()}
    }
    glyph(key,x,y,h=16){
      const c=this.c,w=cap(key,16),col=face[key]
      c.save();c.translate(x,y);c.scale(h/16,h/16)
      if(col){
        this.circle(0,.5,8,'#050518')
        this.circle(0,-.4,7.3,'#131733')
        this.circle(0,-.4,7.3,'#777da1',.72)
        c.lineCap='round'
        if(key==='circle')this.circle(0,-.25,4.1,col,1.8)
        else if(key==='cross'){
          this.poly([-3.25,-3.5,3.25,3],col,2)
          this.poly([3.25,-3.5,-3.25,3],col,2)
        }else if(key==='square')this.poly([-3.48,-3.72,3.48,-3.72,3.48,3.24,-3.48,3.24,-3.48,-3.72],col,1.8)
        else if(key==='triangle')this.poly([0,-4.9,4.28,3,-4.28,3,0,-4.9],col,1.73)
        else this.text(key.at(-1),0,0,11,col,'center')
      }else if(key in arrows){
        c.rotate(arrows[key]*Math.PI/4)
        this.poly([-6,-1.38,0,-1.38,0,-5.5,6.2,0,0,5.5,0,1.38,-6,1.38],cream)
      }else if(['dpad','horizontal','vertical'].includes(key)){
        for(let i=0;i<4;i++){
          const lit=key==='dpad'||(key==='horizontal'?i%2===0:i%2===1)
          this.poly([1,0,3.4,-2.64,8,-2.64,8,2.64,3.4,2.64],lit?cream:'#696d93')
          c.rotate(Math.PI*.5)
        }
      }else if(key==='expand'){
        for(let i=0;i<4;i++){
          this.poly([2,-6,7,-6,7,-1.5],cream,2)
          c.rotate(Math.PI*.5)
        }
      }else if(['R1','L1','R2','L2','RB','LB','RT','LT','R3','L3','LS','RS','Options','Menu','Share','View'].includes(key)){
        const r=key.length>2||['L3','R3','LS','RS'].includes(key)?6:3
        this.pill(-w*.5,-6.6,w,14.7,r,'#646784')
        this.pill(-w*.5,-7.3,w,13.5,r,cream)
        this.label(key,0,-.1,9.7,ink,'center',w-4)
      }else{
        this.bar(-w*.5-1,-7.4,w,14.8,cream,3)
        this.label(key,.5,.35,9.8,ink,'center',w-3)
      }
      c.restore()
    }
    chordWidth(tokens,h){return tokens.reduce((v,k)=>v+cap(k,h),0)+Math.max(tokens.length-1,0)*.58*h}
    inputWidth({roll,hold,keys},h){
      return this.chordWidth(keys,h)+(roll.length?roll.length*.88+.58+(hold?.36:0):0)*h
    }
    sequence(input,x,y,h=16,limit=Infinity){
      const {roll,hold,keys}=input
      h=Math.min(h,limit/this.inputWidth(input,1))
      for(const [i,key] of roll.entries()){
        const held=!i&&hold
        if(held){this.pill(x,y-.49*h,1.23*h,h,2,'#c78214');x+=h*.18}
        this.glyph(key,x+.44*h,y,h)
        x+=h*(held?1.06:.88)
      }
      if(roll.length){this.label('+',x+h*.29,y,h*.65,aqua,'center');x+=h*.58}
      return this.chord(keys,x,y,h)
    }
    chord(tokens,x,y,h=16,limit=Infinity){
      const w=this.chordWidth(tokens,h)
      if(w>limit)h*=limit/w
      tokens.forEach((key,i)=>{
        if(i){
          this.label('+',x+h*.29,y,h*.64,aqua,'center')
          x+=h*.58
        }
        const width=cap(key,h)
        this.glyph(key,x+width/2,y,h);x+=width
      })
      return x
    }
    touchFooter(items){
      this.rect(0,332,640,28,'#07071bf7')
      const w=640/items.length
      items.forEach(([text,action,index],i)=>{
        if(i)this.rect(i*w,338,1,16,'#3c3b72')
        this.label(text,w*(i+.5),346,10.6,aqua,'center',w-12)
        this.zone(w*i,332,w,28,action,index)
      })
    }
    footer(items){
      this.rect(0,332,640,28,'#07071bf7')
      const c=this.c
      c.save();c.font='9.5px Tech, sans-serif'
      const cells=items.map(([key,caption,act])=>{
        const icon=binding(key,this.scheme),w=cap(icon,16)
        return {icon,w,caption,act,text:c.measureText(caption.toUpperCase()).width}
      })
      c.restore()
      const target=612
      const fixed=cells.reduce((sum,r)=>sum+r.w+5,0)
      const captions=cells.reduce((sum,r)=>sum+r.text,0)
      const factor=Math.min(1,(target-fixed-(cells.length-1)*9)/captions)
      const gap=Math.min(25,(target-fixed-captions*factor)/(cells.length-1))
      let x=14
      for(const {icon,w,caption,act,text} of cells){
        const width=w+5+text*factor
        this.glyph(icon,x+w/2,346)
        this.label(caption,x+w+5,346,9.5,'#e4e6f6','left',text*factor)
        if(act)this.zone(x-gap*.5,333,width+gap,26,act)
        x+=width+gap
      }
    }
    promptShortcut(a){
      const start=a.screen==='home'?467:442
      this.bar(start,301,620-start,25,ink+'ed',8)
      this.bar(start-4,301,3,25,aqua,8)
      this.glyph(binding('P',this.scheme),start+17,313.8,15)
      this.label('Controls',start+33,313.5,9.3,cream,'left',45)
      const style=a.input.quick?'Quick':'Arcade'
      const device=this.scheme==='keyboard'?'Keys':labels[this.scheme]
      this.label(style+' / '+device,615,313.5,9.3,gold,'right',532-start)
      this.zone(start-5,299,633-start,31,'prompts')
    }
    prompts(a){
      const input=a.input,h=input.haptics,choice=R.promptModes[a.index],method=input.resolve(choice)
      const touch=method==='touch',quick=touch||input.quick
      const test=input.check&&{bits:input.tested,stick:input.check.stick}
      this.menuBG('#27377b')
      this.bar(-10,9,134,28,ink,9)
      this.bar(-4,9,7,28,pink,9)
      this.big('Controls',17,24,21.8)
      ;[gold,aqua,aqua].forEach((col,i)=>this.bar(120+i*6,9,4,28,col,9))
      const option=(x,w,key,action,name,value)=>{
        this.bar(x,9,w,28,ink+'eb',8)
        this.glyph(binding(key,this.scheme),x+21,23.5,17)
        this.label(name,x+39,23,10.2,cream)
        if(value)this.big(value,x+w-8,23.8,13.4,action==='haptics'&&h.mode==='Off'?'#aaaec6':aqua,'right')
        this.zone(x,7,w+5,32,action)
      }
      if(test){
        this.bar(148,9,472,28,ink+'ed',8)
        this.circle(167,23,4,test.bits?gold:aqua)
        this.big('Check buttons',179,24,14,aqua)
        this.label('Press a button or tap an action to light it up',611,23.5,10.4,cream,'right',317)
      }else{
        option(148,153,'V','style',touch?'Pad style':'Style',input.quick?'Quick':'Arcade')
        option(306,176,'R','haptics','Haptics',h.mode)
        option(487,133,'C','test','Test rumble')
      }
      this.label('Button prompts',15,58.5,10.2,cream,'left',103)
      for(const [i,mode] of R.promptModes.entries()){
        const x=122+i*125,y=46,active=i===a.index,applied=mode===input.prompts
        if(active)this.bar(x-1,y+2,120,25,pink,8)
        this.bar(x,y,120,25,active?gold:ink+'d6',8)
        if(applied){
          this.poly([x+12,y+13,x+15,y+16,x+21,y+9],active?ink:aqua,2.2)
        }
        const caption=mode==='auto'?'Auto / '+labels[input.last]:names[mode]
        this.big(caption,x+(applied?69:64),y+13,13.1,active?ink:cream,'center',0,applied?89:106)
        if(!test)this.zone(x+2,y-1,124,28,'choice',i)
      }
      this.controlMap(method,quick,test)
      const keys=controls[method],special=keys[4],hyper=keys[5]
      const hint=quick?
        [['Special','Direction + '+special],['Hyper',hyper+' alone, forward or back + '+hyper],['Team','Down + '+hyper]]:
        [['Special','Motion + punch or kick'],['Hyper','Motion + two punches or two kicks'],['Team','Down + both assists']]
      this.rect(0,292,640,37,'#090a25d9')
      const starts=[15,214,472,639]
      hint.forEach(([title,detail],i)=>{
        const x=starts[i],w=starts[i+1]-x
        if(i)this.bar(x-10,301,2,18,'#54588b',4)
        this.big(title,x,311,12.6,gold)
        const offset=[51,44,37][i]
        this.text(detail,x+offset,311,11.1,cream,'left','Condensed',0,0,w-offset-17)
      })
      if(test){
        this.rect(0,332,640,28,'#07071bf7')
        const pad=R.isPad(input.last)
        this.glyph(pad?options(input.last):'Esc',38,346,15)
        this.label('Finish check',71,346,10.3,cream)
        this.zone(0,332,175,28,'check')
      }else this.footer([['A D','Device'],['Enter','Apply icons','ok'],['G','Check buttons','check'],['Esc','Back','back']])
      this.label(h.status,623,346,9.6,input.layouts.length?aqua:'#bdc3df','right',200)
    }
  }
  Object.assign(R,{PromptPaint,controls,commands,actionNames,chord,notation,binding,options,share,promptNames:names})
})(globalThis.Riot)
