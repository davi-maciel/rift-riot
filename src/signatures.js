// Measurements on the packed drawings, at the fighter's in-game size.
// A point is relative to the actor's feet, facing right. Use the exposed
// drawing, including a team's delayed entrance, rather than a second timer.
'use strict'
;((R)=>{
  const {line}=R.pixel
  const {round,sin,min,max}=Math
  const marks={
    // Open palm, chambered hands, claw grip and the low finishing push.
    nova:{275:[74,-90],276:[51,-81],277:[77,-93],278:[76,-77]},
    // Strike tips. The two in-between poses gather the trail at the guard.
    zero:{274:[44,-65],275:[104,-76],276:[42,-84],277:[98,-135],
      278:[56,-89],279:[103,-62],280:[64,-14]},
    piston:{275:[114,-118],277:[111,-105],278:[89,-115],279:[52,-173]},
    king:{275:[106,-91],276:[63,-103],277:[113,-112],
      278:[83,-152],279:[78,-142],280:[92,-15]},
    // Zuri sings or claps on successive beats. Akari feeds the paper
    // serpent from her leading sleeve, including both recovery drawings.
    anthem:{282:[14,-119],283:[10,-117],284:[44,-89],
      285:[28,-147],286:[5,-121],287:[57,-89]},
    dragon:{281:[17,-10],282:[57,-89],283:[27,-152],284:[78,-119],
      285:[44,-83],286:[82,-109],287:[79,-103],288:[20,-93]},
    reaper:{281:[23,-120],282:[41,-106],283:[64,-80],284:[91,-121],
      285:[49,-153],286:[70,-126],287:[45,-57],288:[22,-117]},
    live:{273:[24,-6],274:[64,-75],275:[64,-140],276:[64,-117],
      277:[50,-126],278:[53,-141],279:[33,-6]}
  }
  function signatureMark(f){
    const row=marks[f.action?.m.id]
    if(!row)return null
    return row[R.finisherPose?.(f)]||null
  }

  // The ice streaks and slash pass behind Nyx as she spins through them.
  // Rook's paw stays visible above the trails, in front of the spirit.
  function strikeTrails(paint,f,t,p){
    const c=paint.c
    const mark=signatureMark(f)
    if(!mark)return
    const [x,y]=mark
    c.save();c.translate(round(f.x),round(-f.y));c.scale(f.dir,1)
    if(f.action.m.type==='blitz'){
      for(let i=0;i<4;i++){
        const h=min(y,-53)+27-i*18
        line(c,x-6-i*3,h,-94-64*R.hash(i),h+25,2,p[2+i])
      }
      const l=t%8
      paint.cel(9,l/2,max(60,x-11),R.clamp(y,-115,-41),158,173,1,l<4?1:-1)
    }else if(f.action.m.type==='pounce'){
      for(let i=0;i<3;i++){
        const sx=x+18-18*i+5*sin(t*.5),sy=min(-54,y-11+i*4)
        const end=min(sy+135,f.y*.7)
        line(c,sx,sy,sx-49,end,4,p[1])
        line(c,sx,sy,sx-49,end,2,p[4])
      }
    }
    c.restore()
  }

  // The scythe socket lies inside the gem, just above the blade pivot.
  // Keep a short section of the pole behind the grip as Hex reverses.
  function scytheGrip(f,xx,yy){
    const [x,y]=signatureMark(f)||[-14,-49]
    const hand=round(f.x)+x*f.dir,height=round(-f.y)+y
    const dx=xx-hand,dy=yy-23-height,k=13/max(1,Math.hypot(dx,dy))
    return [hand-dx*k,height-dy*k,yy-23]
  }
  // Beat Breaker passes through one ring. Split its source at the horizon
  // so the far rim and equalizer bars pass behind Zuri's inverted face.
  function tempoRing(paint,f,t,front){
    const c=paint.c,team=!!f.action.group
    const w=team?198:257,h=team?94:125,half=round(h/2)
    const frame=Math.floor(t/3)%4
    c.save()
    if(!front){
      c.translate(round(f.x),round(-f.y));c.scale(f.dir,1)
      if(team)c.globalAlpha=.9
    }
    c.imageSmoothingEnabled=false
    c.drawImage(paint.img.signatures,frame*144,3*144+(front?72:0),144,72,
      -round(w/2),front?-42:-42-half,w,front?h-half:half)
    c.restore()
  }
  Object.assign(R,{signatureMark,strikeTrails,scytheGrip,tempoRing})
})(globalThis.Riot)
