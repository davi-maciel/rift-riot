// One pixel here is one unit of the fight plane, facing right. moveFX
// handles the camera and mirroring. Marks are measured on the registered
// drawings at each fighter's actual scale, including the follow-through.
'use strict'
;((R)=>{
  const {Paint}=R
  const {palettes,dot,line,flare,oval}=R.pixel
  const {min,floor,round,abs}=Math
  const darts=[[65,-87],[49,-83],[55,-124],[49,-143]]
  const bloom=[[49,-74],[63,-101],[62,-101]]

  // A loose strand flows out of the hand and breaks free in three ticks.
  // The control point defines the throw, the end is the real projectile.
  function strand(c,x,y,u,v,X,Y,t,p,light,style){
    if(t>2||abs(X-x)>86||abs(Y-y)>92)return
    const fire=style==='cinder',paper=style==='needles'||style==='petal'
    const n=light?4:(fire||paper?10:7)
    let a=x,b=y
    for(let i=1;i<=n;i++){
      const r=i/n,q=1-r
      const h=q*q*x+2*q*r*u+r*r*X,k=q*q*y+2*q*r*v+r*r*Y
      const beat=(i+3*t)%5
      if(fire&&!light){
        // The breath breaks into hot, ragged tufts from the throat out.
        if(i>=t*2&&!(t===2&&beat===0)){
          line(c,a,b,h,k,5-2*t+beat%3,p[1])
          line(c,a,b,h,k,4-t,p[2])
          line(c,a,b,h,k,t?1:2,p[4])
        }
        if(i<n&&beat%2===1){
          const dx=beat===1?-4:6
          line(c,h,k,h+dx,k-7+t,3-t,p[3])
          dot(c,h+dx,k-11,2,2,p[4])
        }
      }else if(paper&&!light){
        // White folded edges turn to red backs as they fall.
        const d=beat<2?1:-1
        if(beat!==1&&beat!==4){
          line(c,a,b,h,k,3-t,p[2])
          line(c,a,b,h+4*d,k-2,1,p[4])
        }
        if(beat===3)dot(c,h-4*d,k-4,2,2,p[3])
      }else{
        if(!light&&t<2)line(c,a,b,h,k,3-t,p[2])
        line(c,a,b,h,k,1,p[i<n/2?4:3])
      }
      a=h;b=k
    }
  }

  Paint.prototype.releaseFX=function(f,g){
    const a=f.action
    if(!a?.m.projectile)return
    const {m}=a,elapsed=a.t-m.start
    if(elapsed<0)return
    const last=(m.volley||1)-1,index=min(last,floor(elapsed/m.interval))
    const t=elapsed-index*m.interval
    if(t>4)return
    // moveShots advances on the firing tick. Identity matters during an
    // assist, a mirror match, or a volley where an earlier shot survived.
    const s=g?.shots?.find(s=>s.source===a&&s.age===t+1&&!s.dead)
    const X=s&&(round(s.x)-round(f.x))*f.dir,Y=s&&-round(s.y)-round(-f.y)
    const c=this.c,p=palettes[f.id],light=this.lowFX
    const k=1-t/(index<last?min(5,m.interval):5),r=(m.heavy?7:5)*k
    // A clash still gets its brief hand accent, never a phantom trail.
    const trace=(x,y,u,v)=>{if(s)strand(c,x,y,u,v,X,Y,t,p,light,m.id)}
    c.save()
    c.globalAlpha*=min(1,1.6*k)
    switch(m.id){
      case 'flare':{
        const x=t<3?60:56,y=t<3?-78:-83
        flare(c,x,y,r,p[5])
        trace(x,y,x+16,y-6)
        for(let j=0;j<(light?1:3);j++){
          const h=x+4+t*(3+j)+j*5,v=y-5-j*4-t*3
          line(c,h,v,h-4*k,v-8*k,3*k,p[j+2])
          dot(c,h,v,2,2,p[4])
        }
        break
      }
      case 'cinder':{
        // On the recovery drawing only the loose embers remain aloft.
        if(t===4){
          dot(c,33,-135,2,2,p[3]);dot(c,40,-125,2,2,p[4])
          break
        }
        const jaw=R.cinderAnchor(f)
        if(!jaw)break
        const {x,y}=jaw
        trace(x,y,x+19+21*index,y-4-6*index)
        flare(c,x,y,r,p[4])
        for(let j=-1;j<=1;j+=2){
          const h=x+5+t*4,v=y+j*(3+t)
          line(c,h,v,h+8*k,v+j*5*k,2,p[j+3])
          if(!light)dot(c,h+9+t*2,v-7-t,2,2,p[3])
        }
        break
      }
      case 'ice':{
        const x=t<2?68:63,y=t<2?-53:-61
        trace(x,y,x+13,y)
        flare(c,x,y,r,p[5])
        line(c,x+2,y-2,x+2+19*k,y-4,1,p[3])
        if(!light)flare(c,x+10+5*t,y+5+t,3*k,p[4])
        break
      }
      case 'sleet':
        // The skater reaches past the initial ice ridge. Skim the floor
        // back towards it, keeping this entire cue below the forearm.
        trace(105,-13,103,-1)
        flare(c,105,-13,r,p[5])
        if(s)line(c,X,-2,105,-2,2*k,p[3])
        if(!light)for(let j=0;j<3;j++){
          const h=96-9*j+t*(2+j),v=-6-t*(4-j)
          line(c,h,v,h+4*k,v-6*k,2,p[j+3])
        }
        break
      case 'rocket':
        flare(c,64,-72,r,p[4])
        // Paired steam jets leave the gauntlet above and below the ball.
        for(let j=-1;j<=1;j+=2){
          const x=78-3*t,y=-72+j*(25+t*3)
          line(c,x,y,x+11*k,y+j*11*k,3*k,p[4])
          line(c,x,y,x+8*k,y+j*9*k,1,p[5])
          if(!light)dot(c,x-5,y+j*7,3,2,p[3])
        }
        break
      case 'ring':{
        const x=t<3?59:52,y=t<3?-78:-83
        flare(c,x,y,r,p[5])
        oval(c,x+3+t*3,y,3+2*t,11+4*t,p[3],1)
        if(!light)oval(c,x+5+t*5,y,5+2*t,17+4*t,p[4],1)
        break
      }
      case 'cymbal':
        trace(59,-108,86,-113)
        if(t<3)flare(c,59,-108,r,p[5])
        oval(c,61+4*t,-109+t*t,8+3*t,3+t,p[3],1)
        break
      case 'claw':
        // Three different claw tips on the first downward rake.
        for(let j=0;j<3;j++){
          const x=89-j*(2*j+3),y=-63+j*(14-2*j)
          const h=x+1+t*4,v=y-3-t*2
          if(t<4)flare(c,x,y,r*.66,p[4])
          line(c,h,v,h+12*k,v-(18-3*j)*k,3*k,p[2])
          if(!light)line(c,h,v,h+10*k,v-(16-3*j)*k,1,p[5])
        }
        break
      case 'petal':
      case 'needles':{
        const fan=m.id==='petal'
        const [x,y]=(fan?bloom:darts)[index]
        trace(x,y,x+16+index*4,y-6)
        if(t<3||fan&&!index)flare(c,x,y,r,p[5])
        if(fan&&index===2&&t<3)flare(c,48,-102,r*.7,p[4])
        // Folded flecks tumble away from the sleeve as the hand opens.
        for(let j=0;j<(light?1:2);j++){
          const h=x+5+t*(3+j),v=y-8+j*13-t*(3-j),d=(j?1:-1)*(3-t)
          line(c,h,v,h+d,v-4*k,3*k,p[2])
          dot(c,h+1,v,2,2,p[4])
        }
        break
      }
      case 'orb':
        trace(43,-85,31,-58)
        if(!light)trace(66,-97,86,-95)
        if(t<4)flare(c,43,-85,r*.8,p[4])
        flare(c,t===4?58:66,t===4?-103:-97,r,p[5])
        break
      case 'snare':
        // No projectile crosses the lane. Keep the sigil's empty center
        // and the gap to the caster clear until the real trap arms.
        for(let j=-1;j<=1;j+=2){
          const x=j<0?12:57,y=j<0?-66:-69
          flare(c,x,y,r,p[4])
          if(!light)dot(c,x+2*j,y+7+t*5,2,4,p[3])
          if(s)flare(c,X+j*(26+2*t),Y+9-2*t,r*.8,p[4])
        }
        break
      case 'bolt':{
        const x=t<3?63:72,y=t<3?-56:-44
        flare(c,x,y,r,p[5])
        if(s&&t<3){
          const h=x+8+4*t,v=y-7
          line(c,x,y,h,v,2,p[3])
          line(c,h,v,h-8,v-2,2,p[4])
          line(c,h-8,v-2,X,Y,2,p[5])
          if(!light)line(c,67,-36,h,v,1,p[4])
        }
        break
      }
      case 'pond':
        trace(70,-86,91,-95)
        if(t<3)flare(c,70,-86,r,p[4])
        for(let j=0;j<(light?1:3);j++){
          const h=64+t*(2+j)+9*j,v=-102+6*j+(j-7)*t+t*t
          oval(c,h,v,2,3*k,p[j+2])
          dot(c,h,v-1,1,1,p[5])
        }
        break
    }
    c.restore()
  }
})(globalThis.Riot)
