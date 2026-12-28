// Original vector front views, drawn once at high resolution. Buttons and
// annotation endpoints share hardware coordinates, in 640-unit-wide shells.
'use strict'
;((R)=>{
  const {ink,cream,aqua,gold,pink}=R
  const layouts={
    ps4:{
      y:100,s:.455,left:[-102,205],right:[102,205],dpad:[-199,118],face:[199,118,47],
      trigger:[197,-5],bumper:[220,13],menu:[131,54]
    },
    xbox:{
      y:89,s:.447,left:[-164,123],right:[83,215],dpad:[-84,224],face:[164,124,43],
      trigger:[169,2],bumper:[211,17],menu:[46,122]
    }
  }
  const tones=['#ff96d9','#89c4ff','#62f8d6','#ff7e89']
  const colors=['#49bffa','#7ae65d','#ffda32','#ff6068']
  const cache={}
  function renderPad(method){
    const ps=method==='ps4',layout=layouts[method]
    const canvas=document.createElement('canvas')
    canvas.width=1400;canvas.height=1000
    const c=canvas.getContext('2d')
    c.scale(2,2);c.translate(350,28)
    c.lineJoin=c.lineCap='round'
    const stops=(g,colors)=>{
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
      return g
    }
    const ramp=(x,y,u,v,...colors)=>stops(c.createLinearGradient(x,y,u,v),colors)
    const glow=(x,y,r,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,r),colors)
    const path=(p,fill,line,w=1)=>{
      if(typeof p==='string')p=new Path2D(p)
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
      return p
    }
    const oval=(x,y,rx,ry,...args)=>{
      const p=new Path2D()
      p.ellipse(x,y,rx,ry,0,0,Math.PI*2)
      return path(p,...args)
    }
    const dot=(x,y,r,...args)=>oval(x,y,r,r,...args)
    const round=(x,y,w,h,r,...args)=>{
      const p=new Path2D()
      p.roundRect(x,y,w,h,r)
      return path(p,...args)
    }
    const type=(text,x,y,size,col,weight='bold')=>{
      c.font=weight+' '+size+'px Arial,sans-serif'
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=col
      c.fillText(text,x,y)
    }
    const mirror=fn=>{
      for(const side of [-1,1]){
        c.save();c.scale(side,1);fn();c.restore()
      }
    }
    // Fine-grain matte polymer, kept local to this one-time raster.
    const tile=document.createElement('canvas')
    tile.width=tile.height=144
    const g=tile.getContext('2d'),noise=g.createImageData(144,144)
    let seed=3449
    for(let i=0;i<noise.data.length;i+=4){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0
      noise.data[i]=noise.data[i+1]=noise.data[i+2]=seed&256?255:0
      noise.data[i+3]=seed>>>29
    }
    g.putImageData(noise,0,0)
    const grain=c.createPattern(tile,'repeat')
    function stick(x,y){
      c.save();c.translate(x,y)
      if(ps){
        dot(0,4,60,ramp(0,-58,0,66,'#2b303c','#0e1118','#070811'),'#080b17',1.1)
        dot(0,0,56,ramp(-20,-54,9,56,'#555b6b','#292d3a','#191c26','#141720'))
        dot(0,-2,54,glow(-10,-31,71,'#494e5d','#2c3040','#141724'))
      }else{
        dot(0,3,51,ramp(0,-49,0,50,'#b0b2bd','#f4f5f9','#f5f8ff'))
        dot(0,0,48,ramp(0,-49,0,50,'#838792','#c8c9cf','#e9ebf3'))
      }
      dot(0,1,42,ramp(0,-42,0,43,'#02040b','#090a12','#383b47'),'#090b11',2)
      dot(0,2,40,'#05060b')
      dot(0,0,37.5,ramp(0,-37,0,36,'#6f7482','#1d202c','#12141d'),'#0b0d14',1.3)
      dot(0,-1,35,ramp(0,-37,-10,34,'#454c59','#353944','#282a34'))
      const cap=ps?25:24
      dot(0,-1,33,glow(1,-7,38,'#14151d','#232632','#363b48','#171a26'))
      // The soft concave top has a rolled lip on the PS4, and a band of
      // individually knurled teeth on the Xbox sticks.
      if(!ps){
        for(let i=0;i<74;i++){
          c.rotate(Math.PI/37)
          for(let j=0;j<3;j++){
            const y=-33+j*3,x=j%2===0?0:1.4
            dot(x,y,1.25,'#555965')
            dot(x,y+.8,1.1,'#12141b')
          }
        }
      }else{
        dot(0,-1,31,glow(-5,-5,35,'#242632','#363b46','#555964','#262932'))
      }
      dot(0,-1,cap,ramp(0,-25,0,25,'#0d0e16','#252936','#414551'))
      dot(0,-1,cap-1,glow(-2,14,41,'#393c45','#2e313a','#191c26','#10121a'))
      dot(0,-1,36,grain)
      c.restore()
    }
    function button(i,x,y){
      const col=(ps?tones:colors)[i]
      const r=ps?22:22.8
      c.save();c.translate(x,y)
      dot(0,1,r+2,ramp(0,-r,0,r,'#050810','#151823',ps?'#353843':'#c8c8d0'))
      dot(0,0,r,ramp(-5,-r,10,r,ps?'#737784':'#5c6068',ps?'#2d303b':'#14151c','#06060a'),'#05060c',1.8)
      dot(0,-.5,r-1.6,ps?ramp(-4,-r,3,r,'#686c7a','#454753','#313341'):
        glow(-8,15,30,'#363942','#101116','#09090b'))
      if(ps){
        const p=[
          'M-10 -10H10V10H-10Z',
          'M-10 -10L10 10 M10 -10L-10 10',
          'M0 -13 L12 9 H-12 Z',
          'M13 0 A13 13 0 1 1 -13 0 A13 13 0 1 1 13 0 Z'
        ][i]
        c.translate(0,1.2);path(p,null,'#0c0e1d8a',3.1);c.translate(0,-1.9)
        path(p,null,col,2.9)
      }else{
        type('XAYB'[i],0,2.4,36,'#030308')
        type('XAYB'[i],0,1,36,col)
      }
      path('M-14 -13 C-4 -25 16 -21 20 -5 Q20 2 15 7 Q9 -13 -14 -13',
        ramp(8,-20,5,7,'#ffffff87','#ffffff25','#ffffff03'))
      c.restore()
    }
    function dpad(x,y){
      c.save();c.translate(x,y)
      if(ps){
        for(let i=0;i<4;i++){
          path('M-10 -59 L0 -69 L10 -59 Z','#525966')
          path('M-20 -45 Q-20 -55 -11 -55 H11 Q20 -55 20 -45 V-25 L5 -8 Q0 -4 -5 -8 L-20 -25 Z','#070910')
          path('M-17 -44 Q-17 -52 -10 -52 H10 Q17 -52 17 -44 V-26 L4 -11 Q0 -8 -4 -11 L-17 -26 Z',
            ramp(-2,-54,2,-10,'#6b707d','#313541','#424550','#686d78'),'#1e212c',1.2)
          path('M-15 -40 Q-16 -50 -9 -50 H9 Q14 -50 15 -44',null,'#ffffff4d',1.8)
          c.rotate(Math.PI/2)
        }
      }else{
        dot(0,0,53,ramp(0,-53,0,52,'#a4a6b1','#f8f9ff'))
        dot(0,0,51,'#080911')
        dot(0,0,47,ramp(0,-47,0,47,'#484950','#111218'))
        const surfaces=['#434752','#363a45','#5d606a','#363944']
        for(let i=0;i<4;i++){
          path('M-15 -44 Q0 -50 15 -44 L15 -15 H-15Z',
            ramp(0,-47,0,-20,i===0?'#989ca9':surfaces[i],surfaces[i],surfaces[i]),'#151820',1)
          path('M15 -44 Q36 -37 44 -15 H21 Q15 -15 15 -21Z',
            ramp(26,-39,32,-16,i%2?'#292d34':'#181b23','#1c2029'),'#090c10',1.2)
          c.rotate(Math.PI/2)
        }
        round(-15,-15,30,30,1,'#41444d')
        dot(0,0,47,grain)
      }
      c.restore()
    }
    function mark(x,y,r,white){
      c.save();c.translate(x,y);c.scale(r/18,r/18)
      dot(0,.9,19,'#020409')
      dot(0,0,17.7,white?'#fff':ramp(-4,-17,4,17,'#373d47','#090911'),'#131524',1)
      path('M-2 -12 L9 -12 L0 -1 L7 -1 L-7 13 L-3 3 L-10 3 Z',white?'#101320':'#e8f8ff')
      c.restore()
    }
    if(ps){
      mirror(()=>{
        path('M157 13 Q157 -11 172 -13 Q198 -18 224 -12 Q237 -8 234 15 Z',
          ramp(153,0,234,0,'#363d50','#9da6ba','#343948','#242938','#7c869d'),'#1b1e2a',2)
        path('M147 29 L155 6 Q159 0 195 1 Q235 1 239 9 L247 34 Z',
          ramp(149,0,248,0,'#282c36','#6f7786','#464b59','#707788','#32374a'),'#10131f',1.3)
      })
      const body=path('M-132 22 H132 C147 22 145 13 167 13 Q229 9 241 17 L261 49 C282 78 318 227 317 302 C317 365 294 397 251 397 C209 397 190 368 159 272 Q154 254 128 254 H-128 Q-154 254 -159 272 C-190 368 -209 397 -251 397 C-294 397 -317 365 -317 302 C-318 227 -282 78 -261 49 L-241 17 Q-229 9 -167 13 C-145 13 -147 22 -132 22 Z',
        ramp(0,15,0,350,'#434958','#282c39','#11131f','#1a1d29','#0b0e18'),'#070a18',4)
      c.save();c.clip(body)
      mirror(()=>{
        dot(279,223,151,glow(279,223,151,'#444a59','#262d3b','#1a1d2a75','#10121c00'))
        c.save();c.translate(279,197);c.rotate(-.18);c.scale(.32,1)
        dot(0,0,131,glow(0,0,131,'#c4d9ff34','#828dac18','#91a2c100'))
        c.restore()
        path('M154 255 Q190 435 315 320 L327 416 H146Z',
          ramp(173,345,307,333,'#050710','#151923','#262a35'),'#090c16',1.1)
        path('M234 14 Q321 145 318 305 Q302 185 234 14','#e0ecff0d')
        oval(197,120,83,83,glow(195,116,85,'#10121d','#0a0b14','#01020980','#02021100'))
        dot(199,118,75,ramp(-0,42,0,182,'#343846','#242735','#202430'),'#070b158c',1.2)
      })
      path(body,grain)
      c.restore()
      path(body,null,ramp(0,10,0,390,'#c3d5eea6','#7085b45f','#91b5e5b5'),1.5)
      round(-108,18,216,124,12,'#070914','#13141e',2.5)
      round(-104,20,208,118,9,ramp(0,20,0,136,'#3a3f52','#161a27','#0c0f16'),'#474b5d',1)
      for(let y=47;y<=131;y+=5.7)for(let x=-97;x<=98;x+=5.7)dot(x,y,1,'#626c8472')
      round(-103,22,206,19,5,ramp(0,22,0,41,'#525a6d','#303445','#161927'))
      round(-94,39,188,3,1.5,ramp(-94,39,94,39,'#295ccd','#a0ebff','#437eff'))
      round(-100,35,200,12,5,ramp(0,35,0,46,'#0088ff00','#208aff44','#0088ff00'))
      for(const d of [-1,1]){
        const x=d*131
        type(d===1?'OPTIONS':'SHARE',x,31,8.2,'#c3cbdc')
        round(x-11,35,22,39,10,'#090b11')
        round(x-9,37,18,35,8,ramp(x-9,37,x+9,72,'#6a7082','#333744','#242831'),'#555c6c',1)
      }
      for(let i=0;i<3;i++)for(let j=0;j<5-i;j++)dot((j-2+i*.5)*11,157+i*8,3.25,'#05060d','#303140',.9)
      mark(0,208,17,false)
      round(-25,248,50,7,3,'#070912','#313643',1.4)
    }else{
      mirror(()=>{
        path('M112 18 Q127 0 137 -2 C201 -1 242 22 252 58 Z',
          ramp(118,1,235,0,'#c4c8d7','#fafbff','#d2d5df','#848794'),'#989caa',1.4)
        path('M114 18 Q210 4 249 47 L249 67 Z',
          ramp(192,12,186,43,'#f9f9ff','#c5c6ce','#8b8d98'),'#858894',1)
      })
      const body=path('M-93 14 H93 C180 14 232 26 251 56 C280 112 322 294 320 363 C319 411 303 437 258 445 C239 436 189 375 165 345 Q143 320 107 320 H-107 Q-143 320 -165 345 C-189 375 -239 436 -258 445 C-303 437 -319 411 -320 363 C-322 294 -280 112 -251 56 C-232 26 -180 14 -93 14 Z',
        ramp(0,15,0,445,'#eff0f7','#fcfcff','#f0f0f7','#dadde8','#aaaebf'),'#8f94a8',2.5)
      c.save();c.clip(body)
      mirror(()=>{
        path('M202 47 Q153 254 224 444 L336 472 L336 23Z',
          ramp(209,188,310,220,'#f7fbff00','#ffffff99','#e5e7f055','#a4abc077'))
        path('M245 45 Q334 285 317 387 L327 361 V44 Z','#7d8aaf55')
        path('M0 311 H118 Q146 311 168 335 L260 445 L0 449 Z',
          ramp(160,312,148,333,'#9ea2b1','#cfd1db','#b0b4c4'))
        path('M0 315 H110 Q145 315 165 338 L256 445',null,'#e1e4ef',2.5)
      })
      path('M-248 57 Q-209 16 -95 15 H95 Q209 16 248 57 Q207 23 90 20 H-90 Q-207 23 -248 57','#ffffff')
      path(body,grain)
      c.restore()
      const shadow=glow(-169,147,77,'#191b29ab','#37395473','#585f7b3e','#242b4300')
      dot(-169,147,77,shadow)
      dot(80,239,77,glow(80,239,77,'#191b29ab','#37395473','#585f7b3e','#242b4300'))
      mark(0,57,24,true)
      for(const d of [-1,1]){
        const x=d*46
        dot(x,122,15.2,'#262933')
        dot(x,121,13.5,ramp(0,108,0,133,'#fff','#dbdce6','#acb1c1'))
        if(d===1)for(let y=117;y<=125;y+=4)round(x-6,y,12,1.5,.6,'#343947')
        else{
          path('M-52 124 V116 H-45 V118',null,'#343947',1.4)
          round(-48,120,8,6,.6,null,'#343947',1.4)
        }
      }
      round(-18,146,36,22,11,'#323748')
      round(-16.5,147,33,18.5,9,ramp(0,147,0,165,'#fff','#e7e8ee','#b0b4c4'))
      path('M-8 155 V160 H8 V155 M0 157 V151 M-3 154 L0 151 L3 154',null,'#474a5b',1.4)
    }
    dpad(...layout.dpad)
    stick(...layout.left)
    stick(...layout.right)
    const [x,y,d]=layout.face
    ;[[-1,0],[0,1],[0,-1],[1,0]].forEach(([dx,dy],i)=>button(i,x+d*dx,y+d*dy))
    return canvas
  }

  // DIAGRAM. Keep the contour of each grip clear. Leader lines terminate at
  // the edge of a face button, so even the smallest face symbol stays visible.
  const levels=[96,129,162,195,228,261]
  function leaders(p,method){
    const ps=method==='ps4',d=layouts[method],s=d.s
    const place=([x,y],dir=1)=>[320+x*s*dir,d.y+y*s]
    const left=148,right=492
    const call=(points,col=aqua)=>{
      const [x,y]=points
      p.poly(points,'#030622be',2.25)
      p.poly(points,col,1.05)
      p.circle(x,y,2.9,ink)
      p.circle(x,y,2.1,col)
      p.circle(x,y,.92,cream)
    }
    for(const dir of [-1,1]){
      const edge=dir<0?left:right,col=dir<0?aqua:gold
      const [tx,ty]=place(d.trigger,dir),[bx,by]=place(d.bumper,dir)
      call([tx,ty,320+dir*125,ty,320+dir*(125+Math.abs(ty-levels[0])),levels[0],edge,levels[0]],col)
      call([bx,by,320+dir*123,by,320+dir*(123+levels[1]-by),levels[1],edge,levels[1]],col)
    }
    const [mx,my]=place(d.menu,-1),[dx,dy]=place(d.dpad)
    const [lx,ly]=place(d.left),[rx,ry]=place(d.right)
    const m=ps?113:117
    call([mx,my,mx-(my-m),m,208,m,208-(levels[2]-m),levels[2],left,levels[2]])
    const move=ps?3:4,grab=ps?4:3
    const end=ps?168:201
    call([dx-s*(ps?51:48),dy,end+levels[move]-dy,dy,end,levels[move],left,levels[move]])
    call([lx,ly,lx,ly+17,lx-(levels[grab]-ly-17),levels[grab],left,levels[grab]])
    call([rx,ry,rx,ry+22,rx-(levels[5]-ry-22),levels[5],left,levels[5]])
    const [fx,fy]=place(d.face),gap=d.face[2]*s,r=24*s
    const col=ps?tones:colors,kick=ps?428:416,punch=ps?449:435
    call([fx+r,fy-gap,440,fy-gap,440+levels[2]-fy+gap,levels[2],right,levels[2]],col[2])
    call([fx+gap+r,fy,punch,fy,punch+levels[3]-fy,levels[3],right,levels[3]],col[3])
    call([fx+r,fy+gap,kick,fy+gap,kick+levels[4]-fy-gap,levels[4],right,levels[4]],col[1])
    call([fx-gap,fy+r,fx-gap+6,fy+r+6,fx-gap+6,199,fx-gap+6+levels[5]-199,levels[5],right,levels[5]],col[0])
  }
  function signals(p,method,test){
    const d=layouts[method],s=d.s
    function point(x,y,size,bit,w=size){
      const u=320+x*s,v=d.y+y*s,r=size*s
      p.zone(u-w*s,v-r,w*s*2,r*2,'probe',bit)
      if(!(test.bits&bit))return
      p.glow(u,v,r*1.95,'#ffd74197')
      p.circle(u,v,w*s,ink,3,r/(w*s))
      p.circle(u,v,w*s,gold,1.7,r/(w*s))
    }
    const [x,y,gap]=d.face
    point(x-gap,y,25,R.B.lp)
    point(x,y+gap,25,R.B.lk)
    point(x,y-gap,25,R.B.hp)
    point(x+gap,y,25,R.B.hk)
    point(...d.right,39,R.B.dash)
    point(...d.left,39,R.B.grab)
    point(-d.menu[0],d.menu[1],19,65536,14)
    for(const side of [-1,1]){
      point(side*d.bumper[0],d.bumper[1]+2,9,side<0?R.B.a1:R.B.skill,24)
      point(side*d.trigger[0],d.trigger[1]-2,9,side<0?R.B.a2:R.B.hyper,25)
    }
    const [dx,dy]=d.dpad,[lx,ly]=d.left
    for(const [index,[u,v]] of [[-1,0],[1,0],[0,-1],[0,1]].entries()){
      const bit=1<<index
      p.zone(320+(dx+u*34-19)*s,d.y+(dy+v*34-19)*s,38*s,38*s,'probe',bit)
      if(!(test.bits&bit))continue
      const [x,y]=test.stick&bit?[lx+u*30,ly+v*30]:[dx+u*33,dy+v*33]
      p.circle(320+x*s,d.y+y*s,5,ink)
      p.circle(320+x*s,d.y+y*s,4,gold)
    }
  }
  function rail(p,method,quick,test){
    const keys=R.controls[method],pad=R.isPad(method),touch=method==='touch'
    const names=R.actionNames(quick)
    // The primary stick and D-pad trade places on the two controller families.
    const left=[7,6,'reset',...(method==='xbox'?[9,'move']:['move',9]),8]
    const right=[5,4,2,3,1,0],face=method==='xbox'?colors:tones
    for(const [j,indices] of [left,right].entries()){
      for(const [row,idx] of indices.entries()){
        const x=j?494:12,y=levels[row]
        const name=idx==='move'?'Move':idx==='reset'?touch?'Pause':'Training reset':names[idx]
        const col=j?row<2?gold:face[idx]:aqua
        const key=idx==='move'?pad||touch?'dpad':'WASD':
          idx==='reset'?pad?R.share(method):touch?'Ⅱ':'R':keys[idx]
        const keyX=j?x+19:x+111
        const bit=idx==='move'?15:idx==='reset'?65536:16<<idx
        const active=test?.bits&bit
        if(test)p.zone(x,y-14,133,28,'probe',idx==='move'?R.B.up:bit)
        p.bar(x-1,y-13,129,26,active?gold:ink+'f5',6)
        p.bar(x+(j?126:0)-1,y-13,3,26,active?pink:col,6)
        if(pad&&idx==='move'){
          if(active)p.bar(keyX-37,y-10,46,21,ink,3)
          p.glyph(key,keyX-27,y+1,17)
          p.label('/',keyX-14,y+1,10,cream,'center')
          p.circle(keyX,y+1,8,cream)
          p.circle(keyX,y+1,6,ink)
          p.label('L',keyX,y+1,9,cream,'center')
        }else p.glyph(key,keyX,y+1,pad&&!['Share','View'].includes(key)?18.4:15)
        p.big(name,j?x+40:x+14,y+.8,13.2,active?ink:cream,'left',0,j?83:idx==='reset'?66:74)
      }
    }
  }
  const keyboardBits={W:R.B.up,A:R.B.left,S:R.B.down,D:R.B.right,R:65536}
  R.controls.keyboard.forEach((k,i)=>keyboardBits[k]=16<<i)
  function keyboard(p,test){
    // Low-profile staggered keyboard with separate directional, assist,
    // face and motion banks. Keep the other keys visible as landmarks.
    const hues={A:aqua,D:aqua,W:aqua,S:aqua,Q:aqua,E:aqua,R:aqua,H:aqua,
      J:tones[0],K:tones[1],U:tones[2],I:tones[3],L:gold,O:gold}
    p.pill(165,118,310,145,11,'#020419')
    p.pill(165,111,310,145,11,p.grad(0,111,0,256,'#777f97','#242a45','#4c5577'))
    p.pill(168,114,304,139,9,p.grad(0,114,0,253,'#263049','#11162b','#080d1c'))
    const cap=(x,y,key,w=24,col=hues[key])=>{
      const bit=keyboardBits[key]
      if(test&&col)p.zone(x-w/2,y-12,w,28,'probe',bit)
      if(col&&(test?.bits&bit)){
        p.glow(x,y,25,'#ffde6acc')
        p.pill(x-w/2-2,y-13,w+4,30,5,cream,1.8)
        col=gold
      }
      p.pill(x-w/2-1,y-12,w+2,28,4,'#010518')
      p.pill(x-w/2,y-11,w,26,3,col?col+'b7':'#424b68')
      p.pill(x-w/2+.9,y-10,w-1.8,21,3,p.grad(0,y-10,0,y+11,col||'#394057',col?col+'d9':'#1f263c'))
      p.label(key,x,y+.6,10.5,col?ink:'#8e97b4','center',w-4)
    }
    for(const [j,row] of ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].entries()){
      for(const [i,key] of [...row].entries())cap(193+28*i+j*(j===1?14:21),134+j*31,key)
    }
    cap(320,227,'Space',153,aqua)
    for(const d of [-1,1]){cap(320+93*d,227,'');cap(320+121*d,227,'')}
  }
  function touchMap(p,test){
    p.pill(166,106,308,154,19,'#010315')
    p.pill(166,103,308,154,19,p.grad(0,103,0,257,'#888eae','#384267','#7886ac'))
    p.pill(168,105,304,150,17,'#030615')
    p.pill(173,109,294,142,14,p.grad(0,109,0,251,'#344b75','#15182f','#1c1f3d'))
    p.pill(303,112,34,5,3,'#020515')
    p.pill(289,244,62,2.2,1,'#b5c3df')
    p.circle(225,193,39,'#080b29')
    p.circle(225,193,38,aqua,1)
    p.glyph('dpad',225,193,62)
    if(test)for(const [index,[u,v]] of [[-1,0],[1,0],[0,-1],[0,1]].entries()){
      const x=225+u*22,y=193+v*22
      p.zone(x-11,y-11,22,22,'probe',1<<index)
      if(test.bits&(1<<index))p.circle(x,y,8,gold)
    }
    const button=(key,x,y,col)=>{
      const bit=key==='Ⅱ'?65536:16<<R.controls.touch.indexOf(key)
      if(test)p.zone(x-15,y-15,30,30,'probe',bit)
      const active=test?.bits&bit
      p.circle(x,y,14,active?gold:ink)
      p.circle(x,y,13.5,active?cream:col,1.5)
      p.label(key,x,y+.2,9.8,active?ink:col,'center',23.5)
    }
    const order=['A1','A2','TH','HP','HK','HYP','LP','LK','SP']
    const hues=[aqua,aqua,aqua,tones[2],tones[3],gold,tones[0],tones[1],gold]
    order.forEach((key,i)=>button(key,366+(i%3)*32,155+Math.floor(i/3)*32,hues[i]))
    button('Dash',323,217,aqua)
    button('Ⅱ',190,127,aqua)
  }
  Object.assign(R.PromptPaint.prototype,{
    controlMap(method,quick,test){
      const c=this.c,pad=R.isPad(method),xbox=method==='xbox',accent=xbox?'#67ffc5':'#53dfff'
      c.save();c.beginPath();c.rect(0,75,640,216);c.clip()
      this.glow(320,180,206,xbox?'#23d5b55f':'#336dffcc')
      for(const r of [126,131,156])this.circle(320,188,r,accent+'23',r===156?1:2)
      for(let i=0;i<80;i++){
        const a=i*Math.PI/40,x=Math.cos(a),y=Math.sin(a)
        this.poly([320+x*141,188+y*141,320+x*146,188+y*146],accent+'55',i%5?1:2)
      }
      c.restore()
      this.label(pad?xbox?'Xbox Wireless':'DualShock 4':method==='touch'?'Touch / Quick':'Keyboard',320,86,9.6,cream,'center')
      if(pad){
        const {s,y}=layouts[method]
        if(!cache[method])cache[method]=renderPad(method)
        c.save();c.imageSmoothingQuality='high'
        this.circle(320,285,147,'#01031d66',0,.038)
        c.drawImage(cache[method],320-350*s,y-28*s,700*s,500*s)
        c.restore()
        leaders(this,method)
        if(test)signals(this,method,test)
      }else if(method==='touch')touchMap(this,test)
      else keyboard(this,test)
      rail(this,method,quick,test)
    }
  })
})(globalThis.Riot)
