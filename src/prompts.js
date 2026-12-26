// Keycaps and controller symbols share one coordinate system in every menu,
// the live training readout and the command lists. No symbol fonts required.
'use strict'
;((R)=>{
  const {B,ink,cream,aqua,pink,gold}=R
  const commands=['Light punch','Light kick','Heavy punch','Heavy kick','Special','Hyper','Assist 1','Assist 2','Dash','Throw']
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
      this.bar(442,301,178,25,ink+'ed',8)
      this.bar(438,301,3,25,aqua,8)
      this.glyph(binding('P',this.scheme),461,313.8,15)
      this.label('Button prompts',477,313.5,9.4,cream,'left',87)
      this.label(labels[a.input.prompts],611,313.5,9.5,gold,'right',43)
      this.zone(437,299,191,31,'prompts')
    }
    padPreview(method,x,y){
      const c=this.c,ps=method==='ps4',keys=controls[method]
      c.save();c.translate(x,y);c.scale(.94,.94)
      for(const side of [-1,1]){
        const u=83*side
        this.pill(u-19,-65,38,25,8,'#202642')
        this.pill(u-22,-58,44,16,7,'#687497')
        this.label(keys[side>0?5:7],u,-60,9,cream,'center')
        this.pill(u-21,-54,42,13,5,'#2f3858')
        this.label(keys[side>0?4:6],u,-48.2,9,cream,'center')
      }
      // Mirrored shoulders, hand grips and a central bridge.
      const shell=new Path2D('M 0 -41 L 79 -45 C 115 -49 122 -10 133 34 Q 142 80 116 73 C 101 71 95 47 75 29 Q 43 37 19 21 L -19 21 Q -43 37 -75 29 C -95 47 -101 71 -116 73 Q -142 80 -133 34 C -122 -10 -115 -49 -79 -45 Z')
      c.fillStyle=this.grad(0,-42,0,71,'#656f93','#303958','#131933','#151734')
      c.fill(shell);c.lineWidth=2;c.strokeStyle='#9099c5';c.stroke(shell)
      for(const side of [-1,1]){
        c.save();c.scale(side,1)
        this.poly([94,27,118,9,129,41,128,59,120,67,112,64],ink+'65')
        this.circle(84,-7,34,'#181e38')
        this.circle(84,-7,32,'#3d4769')
        c.restore()
      }
      if(ps){
        this.pill(-37,-37,74,36,6,'#171c34')
        this.pill(-34,-34,68,30,5,'#242a47')
        for(let a=-30;a<33;a+=4)for(let b=-30;b<-6;b+=4)this.rect(a,b,1,1,'#414866')
        this.rect(-27,-38,54,2,aqua)
        for(const d of [-1,1])this.pill(d*46-3,-32,6,12,3,'#16192f')
      }else{
        for(const d of [-1,1])this.pill(d*21-6,-11,12,7,4,'#111630')
        this.circle(0,-26,10,ink)
      }
      this.circle(0,ps?11:-26,7,aqua)
      this.poly([-1,-6,4,-6,-1,0,3,0,-3,6,-1,1,-4,1].map((v,i)=>i%2?v+(ps?11:-26):v),ink)
      const stick=(u,v,label)=>{
        this.circle(u,v,19,'#151931');this.circle(u,v,17,'#606989')
        this.circle(u,v,15,'#1f2741');this.circle(u,v,12,'#0b1029')
        this.label(label,u,v,9.2,cream,'center')
      }
      stick(39,22,keys[8]);stick(ps?-39:-84,ps?22:-7,keys[9])
      const dx=ps?-84:-40,dy=ps?-7:21
      this.circle(dx,dy,23,ink);this.glyph('dpad',dx,dy,31)
      ;[[66,-7],[84,11],[84,-25],[102,-7]].forEach(([u,v],i)=>this.glyph(keys[i],u,v,21.6))
      c.restore()
    }
    keysPreview(method,x,y){
      const c=this.c,touch=method==='touch'
      c.save();c.translate(x,y)
      this.pill(-143,-49,286,108,14,'#171933')
      this.pill(-143,-54,286,108,14,'#454e77')
      this.pill(-138,-49,276,98,11,'#242947')
      if(touch){
        this.glyph('dpad',-88,0,55)
        controls.touch.forEach((key,i)=>this.glyph(key,-20+i%5*34,i<5?-17:17,12.4))
      }else{
        for(const [i,row] of ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].entries()){
          for(const [j,k] of [...row].entries()){
            const l=-115+j*25+i*8,t=-32+i*22
            const lit='QWEASDUIOHJKL'.includes(k)
            this.pill(l-11,t-9,22,19,3,lit?cream:'#484e74')
            this.label(k,l,t,10.5,lit?ink:'#abb3d4','center')
          }
        }
        this.pill(-72,25,139,17,3,cream);this.label('Space',-2.5,34,10,ink,'center')
      }
      c.restore()
    }
    prompts(a){
      const choice=R.promptModes[a.index],method=a.input.resolve(choice)
      const n=a.input.layouts.length,keys=controls[method]
      this.menuBG('#364bbf')
      this.header('Button prompts',n?n+(n>1?' controllers connected':' controller connected'):'Press a controller button to connect')
      this.bar(22,55,205,24,ink+'c0')
      this.label('Current',36,67,10,aqua)
      this.label(names[a.input.prompts],212,67,10.4,cream,'right')
      R.promptModes.forEach((mode,i)=>this.option(names[mode],24,91+i*35,186,a.index===i,i,29))
      this.big(choice==='auto'?'Auto detect':'Fixed icons',27,255,17,gold)
      const lines=choice==='auto'?['Prompts follow the last device','you used.']:['Keep these buttons on screen','even when you switch devices.']
      lines.forEach((line,i)=>this.text(line,28,277+i*15,12,cream,'left','Condensed'))
      this.label('All controls stay active',28,315,10,aqua)
      this.bar(241,53,364,264,'#0b1235e6',16)
      this.bar(243,53,359,146,this.grad(300,55,543,201,'#242e61','#353f83','#20285d'),10)
      this.bar(254,53,364,2,aqua,1)
      this.label('Preview',273,71,9.5,aqua)
      this.label(labels[method],597,71,9.5,cream,'right')
      if(R.isPad(method))this.padPreview(method,431,123)
      else this.keysPreview(method,431,127)
      for(const [i,name] of commands.entries()){
        const x=i<5?284:458,y=217+(i%5)*21
        if(i%2===0)this.bar(x-22,y-9,160,18,'#30346882',3)
        this.glyph(keys[i],x,y,16)
        this.label(name,x+24,y,10.6,cream)
      }
      this.footer([['W S','Choose'],['Enter','Apply','ok'],['Esc','Cancel','back']])
    }
  }
  Object.assign(R,{PromptPaint,controls,commands,chord,binding,options,share,promptNames:names})
})(globalThis.Riot)
