// The arena display has its own lens, pixel grids, inks and HUDs.
// It samples the same simulation snapshot as the main fight, never a second
// live match or a copy of the final screen. This also avoids optical feedback.
'use strict'
;((R)=>{
  const {min,max,round,floor}=Math
  const {Bitmap,streetFrame,lcd}=R.telecast
  const navy='#101538',gold='#ffb812',lemon='#fff471',ice='#fffdeb',blue='#38dfff'
  const ink='#170e24',blood='#c51438',ivory='#ffe7a3',indigo='#1e4662'
  const palettes=[
    // Deep plum contour, cool metal, warm faces, then the roster's
    // contrasting costume and aura ramps. Quantize after resolving coverage.
    ['#100920','#21133c','#342759','#504272','#7677a4','#a999b8','#bfc6e9','#edf3ff',ice,
      '#611d43','#9e1633','#d92639','#ff4438','#ff7531','#ffad55','#ffe89c',
      '#5d2537','#8c372a','#ba552d','#eb824a','#ffaf78','#ffdbac','#ffebd4',
      '#b96514',gold,lemon,'#9dca25','#ccff37','#41ac40','#0a7753','#2cffba',
      '#064564','#096e91','#00a5a6','#00d5c9','#32f7da','#b5fffe',
      '#163888','#235de4','#408cff','#58bfff',blue,
      '#562093','#732bc4','#a039f3','#ca77ff','#efaaff','#a9187d','#ff3995','#ffa4c3'],
    // High-contrast print inks. Deliberately remove the green and violet
    // midtones, giving highlights warm paper and shadows blue-black ink.
    [ink,'#3c1837','#712032',blood,'#fa451a','#ff9332',ivory,'#fffce6',
      '#25334e',indigo,'#2e8296','#71dddd','#c1efe4','#825b6f','#ae4c69','#ed9990'],
    lcd
  ]
  function rgb(col){return parseInt(col.slice(1),16)}
  // Six seconds of play let the last hit of Nova land and the opponent
  // recover. Leave a short handle at either end for the station ID.
  const program=396,lead=18
  const dac=Uint8Array.from({length:256},(_,i)=>(i&248)|(i>>5))
  function rgb555(b){
    const pixels=b.c.getImageData(0,0,b.canvas.width,b.canvas.height),p=pixels.data
    for(let i=0;i<p.length;i+=4){
      p[i]=dac[p[i]];p[i+1]=dac[p[i+1]];p[i+2]=dac[p[i+2]]
    }
    b.c.putImageData(pixels,0,0)
  }
  class Cabinet{
    constructor(style){
      this.style=style
      this.scale=style===2?2:1
      const w=this.w=style===0?256:320/this.scale,h=this.h=style===0?128:144/this.scale
      this.image=new Bitmap(w,h,true)
      this.display=style===2?new Bitmap(320,144):this.image
      this.action=new Bitmap(w,h,true)
      this.work=style===0?new Bitmap(w*2,h*2,true):this.action
      this.frame=this.action.c.createImageData(w,h)
      this.colors=palettes[style].map(rgb)
      this.lookup=new Uint32Array(32768)
    }
    nearest(key){
      // Cache encountered 15-bit colors only. No per-frame palette search.
      const r=(key>>10)*8+4,g=(key>>5&31)*8+4,b=(key&31)*8+4
      const contrast=this.style?1.18:1.12
      let least=Infinity,result
      for(const col of this.colors){
        const dr=(r-91)*contrast+91-(col>>16),dg=(g-91)*contrast+91-(col>>8&255),db=(b-91)*contrast+91-(col&255)
        const d=dr*dr*3+dg*dg*4+db*db*2
        if(d<least){least=d;result=col}
      }
      return this.lookup[key]=result
    }
    ink(){
      const {action:{c},w,h,frame,colors,lookup,style}=this
      const p=c.getImageData(0,0,w,h).data,out=frame.data,step=w*4
      for(let y=0,j=0;y<h;y++)for(let x=0;x<w;x++,j+=4){
        const a=p[j+3]
        let color
        if(a<(style?30:84)){
          const above=y<h-1&&p[j+step+3]>=215
          if(!above&&(x===0||p[j-1]<215)&&(x===w-1||p[j+7]<215)&&(y===0||p[j-step+3]<215)){
            out[j+3]=0;continue
          }
          // A single exterior key line, lit along the top in the two-ink
          // print, separates the players from the scenery on a busy LCD.
          color=style===2?colors[3]:style===1&&above?colors[5]:colors[0]
        }else if(style===2){
          // Alternating threshold on the LCD's native 160 x 72 pixel grid.
          const l=3*p[j]+5*p[j+1]+2*p[j+2]+((x+y)&1?110:-90)
          if(a<96&&((x+y)&1)){out[j+3]=0;continue}
          const edge=x>0&&p[j-1]<30||x<w-1&&p[j+7]<30||y>0&&p[j-step+3]<30||y<h-1&&p[j+step+3]<30
          color=colors[edge?0:a<98?1:l<365?0:l<890?1:l<1480?2:3]
        }else{
          let r=p[j],g=p[j+1],b=p[j+2]
          if(style===0){
            // The 2x resolve gives good coverage but averages away ink.
            // Restore local contrast at a one-dot radius *before* choosing
            // a palette entry. Transparent neighbors must not add a halo.
            if(x&&y&&x<w-1&&y<h-1&&a>192){
              const n=j-step,s=j+step,l=j-4,h=j+4
              const boost=(4*r-p[n]-p[s]-p[l]-p[h]
                +2*(4*g-p[n+1]-p[s+1]-p[l+1]-p[h+1])
                +4*b-p[n+2]-p[s+2]-p[l+2]-p[h+2])*.046
              const k=min(26,max(-29,boost)),gray=(r+2*g+b)*.25
              r=min(255,max(0,r+(r-gray)*.16+k))
              g=min(255,max(0,g+(g-gray)*.16+k))
              b=min(255,max(0,b+(b-gray)*.16+k))
            }
          }
          const key=(r>>3)<<10|(g>>3)<<5|b>>3
          color=lookup[key]||this.nearest(key)
          if(style===1&&a<92)color=colors[3]
          if(!style&&a<176)color=colors[0]
        }
        out[j]=color>>16;out[j+1]=color>>8&255;out[j+2]=color&255
        out[j+3]=style!==1||a>=152||a<30?255:min(255,a*1.75)
      }
      c.putImageData(frame,0,0)
    }
    actionFrame(images,g,low,cast,sx,sy,floor,left){
      // Paint.actor supplies the exact stance/walk/attack cel, direction,
      // alternate colors, hit flashes and history. No World render is called.
      const {work:{c},w,h,action}=this
      const k=c.canvas.width/w
      if(this.paint?.img!==images)this.paint=new R.Paint(c,images)
      const p=this.paint
      p.lowFX=low;p.now=g.tick
      c.clearRect(0,0,w*k,h*k)
      c.save()
      c.setTransform(sx*k,0,0,sy*k,left*k,floor*k)
      for(const f of cast)p.hyperArt?.(f,g)
      for(const f of cast)p.aura(f,g,R.pose(f,g))
      for(const f of cast)if(p.behind(f))p.moveFX(f,g)
      for(const f of cast)p.actor(f,g)
      for(const s of g.shots)p.shot(s)
      for(const e of g.fx)p.effect(e)
      c.restore()
      if(k>1){
        // Resolve four coverage samples before applying the sprite palette.
        // Thin arms, eyes and ribbons survive subpixel motion on a 256-wide TV.
        action.c.clearRect(0,0,w,h)
        action.c.imageSmoothingEnabled=true
        action.c.drawImage(c.canvas,0,0,w,h)
      }
      this.ink()
      if(this.style===0){
        const dst=this.image.c
        dst.save();dst.translate(0,floor);dst.scale(1,-.44);dst.globalAlpha=.32
        dst.drawImage(action.canvas,0,-floor)
        dst.restore()
      }
      this.image.layer(this.action)
    }
    draw(images,source,reduced,street){
      const b=this.image,t=source.tick,style=this.style,s=this.scale
      const sample=!!(!source.teams&&images?.sprite0)
      const slot=reduced?106:t%program
      const live=source.teams?source:sample?preview(max(0,slot-lead)):null
      const g=live||source,cam=g.camera
      const lift=min(round(cam.y*.3),10)
      // Only the sightseeing loop freezes. In real matches this follows
      // the actual arena's motion setting and the current rollback snapshot.
      const still=!source.teams&&reduced
      streetFrame(b,style,still?R.viewStage(2,55,55,-1,true):source,reduced,lift,still?null:street)
      if(live&&images?.sprite0&&R.Paint?.prototype.aura){
        const cast=R.renderCast(g).sort((a,b)=>(a.role==='point')-(b.role==='point')||!!a.action-!!b.action)
        const floor=round((125+lift)*this.h/144)
        // One transform for the whole action. Fit high launches without
        // flattening jump arcs or cropping the upper fighter behind the HUD.
        const top=max(...cast.filter(f=>f.role==='point').map(f=>f.y+f.def.height),155)
        const sy=min(.5*cam.zoom*this.h/144,(floor-(style?19/s:23))/top)
        const sx=sy*this.w/this.h*144/320
        const left=round(this.w*.5-cam.x*sx)
        for(const f of cast){
          const rx=round(max(13,52*f.def.scale-f.y*.09)*sx)
          b.oval(left+f.x*sx,floor,rx,s===1?3:1,[navy,'#0e0819',lcd[0]][style])
        }
        // A missing local atlas in old preview pages must never taint the
        // GPU texture. Present a cabinet title card if the pixels are opaque
        // to the browser's origin policy. The game supplies same-origin art.
        try{
          this.actionFrame(images,g,reduced,cast,sx,sy,floor,left)
          this.hud(g,sample&&reduced?0:t)
          if(sample)this.station(slot)
        }catch(e){
          if(e.name!=='SecurityError')throw e
          this.marquee(t)
        }
      }else this.marquee(t)
      if(style===0)rgb555(this.image)
      if(s===2)this.display.c.drawImage(b.canvas,0,0,320,144)
      return this.display.canvas
    }
    station(slot){
      const distance=min(slot,program-slot)
      if(distance>=34)return
      const s=this.scale,i=this.style,w=this.w,h=this.h
      if(!this.ident){
        const id=this.ident=new Bitmap(w,h)
        const dark=[navy,ink,lcd[0]][i],mid=[blue,blood,lcd[2]][i],light=[lemon,ivory,lcd[3]][i]
        id.box(0,0,w,h,dark)
        for(const d of [-1,1]){
          const y=h/2+38*d/s
          id.box(0,y,w,2/s,mid)
          for(let k=0;k<8;k++)id.box((8+40*k)/s,y+8*d/s,24/s,2/s,light)
          for(let k=0;k<3;k++){
            const x=w/2+d*((i?101:91)+13*k)/s
            id.poly(mid,x-5/s,54/s,x+1/s,54/s,x+9/s,76/s,x+3/s,76/s)
          }
        }
        id.text('WARD TV',w/2,h/2-24/s,light,6/s,.5)
        id.text(R.broadcastStyles[i],w/2,h/2+14/s,mid,2/s,.5)
        this.masks=[]
        this.fade=new Bitmap(w,h)
      }
      // A repeating 8 × 8 ordered dissolve keeps every pixel inside
      // the cabinet palette, including the four-tone LCD.
      const mix=min(1,(34-distance)/24),c=this.image.c
      if(mix===1){c.drawImage(this.ident.canvas,0,0);return}
      const limit=round(64*mix*mix*(3-2*mix))
      const f=this.fade.c
      if(!this.masks[limit]){
        const tile=new Bitmap(8,8)
        for(let k=0;k<limit;k++){
          let x=0,y=0
          for(let j=0;j<6;j+=2){
            const q=k>>j&3
            x=x*2+((q^(q>>1))&1);y=y*2+(q&1)
          }
          tile.dot(x,y,navy)
        }
        this.masks[limit]=f.createPattern(tile.canvas,'repeat')
      }
      f.globalCompositeOperation='copy'
      f.drawImage(this.ident.canvas,0,0)
      f.globalCompositeOperation='destination-in'
      f.fillStyle=this.masks[limit];f.fillRect(0,0,w,h)
      c.drawImage(this.fade.canvas,0,0)
    }
    marquee(t){
      const b=this.image,s=this.scale,i=this.style,x=this.w/2
      const dark=palettes[i][0],col=[lemon,ivory,lcd[3]][i]
      b.box(x-101/s,47/s,202/s,47/s,dark)
      b.box(x-101/s,48/s,202/s,2/s,col);b.box(x-101/s,90/s,202/s,2/s,col)
      b.text('RIFT RIOT',x,55/s,col,4/s,.5)
      b.text('WARD TV  /  '+R.broadcastStyles[i],x,79/s,col,2/s,.5)
      if((t%90)<70)b.text('ON AIR',x,109/s,dark,2/s,.5)
    }
    hud(g,t){
      const timer=g.training||g.clock<0?null:String(Math.ceil(g.clock/60)).padStart(2,'0')
      const b=this.image
      if(this.style===0)R.superHUD(b,g,t,this.paint.img)
      else if(this.style===1)print(b,g,timer)
      else handheld(b,g,timer)
    }
  }
  function timerBadge(b,timer,x,y,fg,bg,compact=false){
    if(timer){
      const s=timer.length===3&&compact?1:2
      b.text(timer,x,y+(s===1?3:0),fg,s,.5)
    }else for(const d of [-1,1]){
      b.oval(x+d*3,y+5,4,3,fg)
      b.oval(x+d*3,y+5,2,1,bg)
    }
  }
  function print(b,g,timer){
    for(const team of g.teams){
      const side=team.side,f=team.units[0],accent=side?'#51e5e9':'#ff6047'
      const x=(u,w=0)=>side?320-u-w:u
      for(let y=0;y<12;y++){
        const start=8+round((11-y)*.46),w=136-round(y*.55)-start
        const h=round(w*f.hp/f.def.hp),r=round(w*f.red/f.def.hp)
        b.box(x(start-y%3-5,w+10),4+y,w+10,1,ink)
        if(y===0||y===11)continue
        b.box(x(start,w),4+y,w,1,side?indigo:'#76132d')
        b.box(x(start,r),4+y,r,1,accent)
        b.box(x(start,h),4+y,h,1,y<4?'#fffde4':ivory)
      }
      b.box(x(8,33),16,33,8,ink);b.text(f.def.name,x(11),17,ivory,1,side)
      for(let j=1;j<3;j++){
        const u=team.units[j],r=round(32*u.hp/u.def.hp),left=58+35*(j-1)
        b.box(x(left,35),16,35,4,ink);b.box(x(left+1,r),17,r,2,accent)
      }
      for(let i=0;i<5;i++){
        const u=12+i*15
        b.oval(x(u),135,6,6,ink);b.oval(x(u),135,4,4,i<floor(team.meter)?accent:'#563146')
        if(i<floor(team.meter))b.oval(x(u),135,2,2,ivory)
      }
      if(team.combo>=2){
        b.box(x(12,36),33,36,10,blood)
        b.text(team.combo+' HITS',x(14),35,ivory,1,side)
      }
    }
    b.poly(ink,139,2,181,2,184,10,160,27,136,10)
    b.poly(blood,143,3,177,3,180,10,160,24,140,10)
    timerBadge(b,timer,160,5,ivory,blood)
    b.box(145,133,30,9,blood);b.text('ON AIR',160,135,ivory,1,.5)
  }
  function handheld(b,g,timer){
    const [black,dark,light,paper]=lcd
    for(const team of g.teams){
      const side=team.side,f=team.units[0],x=(u,w=0)=>side?160-u-w:u
      b.box(x(2,69),2,69,7,black)
      for(let j=0;j<16;j++)b.box(x(5+j*4,3),3,3,4,j<round(16*f.hp/f.def.hp)?paper:dark)
      b.box(x(2,28),8,28,7,black)
      b.text(f.def.name,x(4),9,paper,1,side)
      for(let i=0;i<5;i++){
        const u=3+i*7
        b.box(x(u,6),65,6,6,black);b.box(x(u+1,4),66,4,4,i<floor(team.meter)?paper:dark)
      }
      for(let i=1;i<3;i++){
        const u=34+(i-1)*10
        b.box(x(u,8),8,8,3,black);b.box(x(u+1,6),9,6,1,team.units[i].hp?light:dark)
      }
      if(team.combo>=2){
        b.box(x(2,30),17,30,7,black)
        b.text(team.combo+' HIT',x(4),18,paper,1,side)
      }
    }
    b.box(71,1,18,14,black);timerBadge(b,timer,80,3,paper,black,true)
    b.box(68,65,24,7,black);b.text('LIVE',80,66,paper,1,.5)
  }
  // Sightseeing and stage previews have no competitors. Show a short local
  // attract sequence there only. Arbitrary seeks rebuild it from the start.
  let demo
  function preview(end){
    const B=R.B
    if(!demo||demo.tick>end)demo=new R.Match({p1:[0,1,3],p2:[4,5,6],stage:2,skip:true,seed:5721})
    while(demo.tick<end&&!demo.done){
      const n=demo.tick
      const p1=n===4?B.skill:n===38?B.a1:n===116?B.up|B.right:n===137?B.hk:n===170?B.hyper:0
      const p2=n===6?B.a1:n===49?B.right:n===72?B.skill:n===164?B.hp:0
      demo.step(p1,p2)
    }
    return demo
  }
  const cabinets=[]
  R.broadcastStyles=['Super Neon','Crimson Ink','Pocket Circuit']
  R.broadcastStyle=0
  R.broadcastFeed=(images,g,style=R.broadcastStyle,reduced=false,street)=>{
    if(!Number.isInteger(style)||!R.broadcastStyles[style])style=0
    if(!cabinets[style])cabinets[style]=new Cabinet(style)
    return cabinets[style].draw(images,g,reduced,street)
  }
})(globalThis.Riot)
