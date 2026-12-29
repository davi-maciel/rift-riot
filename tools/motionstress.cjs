// Check the visible body in the real 60 Hz lens, not the hurtbox.
// Try every legal airborne start, the move-list demonstrations, staggered
// catches between models and the full lifetime of each helper.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8')
for(const [,src] of html.matchAll(/<script src="(src\/.+?\.js)"><\/script>/g)){
  require('../'+src)
  if(src==='src/paint.js')break
}
const {B,Match,fighters,moves,heavies,guideMoves,MovePreview,drawing,atlas,renderCast}=Riot
function stress({verbose=false}={}){
  let examined=0,starts=0,high=Infinity,low=Infinity,bad=0,zoom=1
  let pairs=0,catches=0,calls=0,groups=0
  const issues=new Map()
  function probe(g,f,label,when){
    if(g.cinema)return
    const d=drawing(f,g),cell=atlas[f.id][d.pose-65]
    if(!cell)throw Error('Unmapped drawing '+f.def.name+' #'+d.pose+' '+label+' tick '+g.tick)
    const s=f.def.scale*d.scale
    if(f.flight){
      const left=f.x+f.dir*d.x-(f.dir>0?cell[4]:cell[2]-cell[4])*s
      const half=320/g.camera.zoom
      if(left>=g.camera.x+half||left+cell[2]*s<=g.camera.x-half)return
    }
    const floor=f.y+(cell[5]-cell[3])*s-d.y
    const tag=f.role==='assist'&&!f.flight?f.def.height+16:0
    const top=304+g.camera.y-g.camera.zoom*(f.y+Math.max(tag,cell[5]*s-d.y))
    const gap=Math.min(top-63,floor)
    examined++;low=Math.min(low,floor);high=Math.min(high,top);zoom=Math.min(zoom,g.camera.zoom)
    if(gap>=-.001)return
    bad++
    const area=top<63?'HUD':'floor',name=label+' '+area
    const issue=issues.get(name)||{n:0,worst:Infinity}
    issue.n++
    if(!Number.isFinite(gap)||gap<issue.worst){
      issue.worst=gap
      issue.where=[f.def.name,f.role,'#'+d.pose,when,'tick',g.tick,'action',f.action?.t??'-','altitude',f.y.toFixed(1)].join(' ')
    }
    issues.set(name,issue)
  }
  for(const def of fighters){
    const {id,name,skills,hypers,normals}=def
    const moveset=[...Object.values(normals).filter(m=>m.id.startsWith('a')),
      ...[...skills,...hypers,'snap','airgrab'].flatMap(k=>[moves[k],heavies[k]].filter(Boolean))]
    for(const superJump of [false,true])for(let delay=1;delay<=(superJump?61:41);delay++){
      for(const m of moveset){
        if(m.grounded||m.pillar||m.counter||m.leap||m.throw&&!m.airThrow)continue
        const g=new Match({skip:true,p1:[id,1],p2:[id,2],startingMeter:5})
        const f=g.point(0),o=g.point(1)
        const sync=b=>g.step(b,m.airThrow?b:0)
        if(m.airThrow){f.x=448;o.x=512}
        else{f.x=175;o.x=700;o.inv=260}
        if(superJump){sync(B.down);sync(0)}
        sync(B.up)
        for(let n=1;n<delay;n++)sync(0)
        if(!f.y||!g.canStart(g.teams[0],f,m))continue
        g.start(f,m)
        const label=name+' '+m.id+(m.heavy?'+':''),when=(superJump?'super':'jump')+' '+delay
        starts++
        for(let i=0;i<240;i++){
          g.step()
          if(m.airThrow){
            for(const p of renderCast(g))probe(g,p,label,when)
            if(!f.action&&!o.y&&!f.y)break
          }else{
            probe(g,f,label,when)
            if(!f.action&&!f.y)break
          }
          if(i===239)throw Error(label+' never landed')
        }
      }
    }
    for(const {row,move:m} of guideMoves[id])for(const heavy of [false,true]){
      if(heavy&&!heavies[m.id])continue
      const v=new MovePreview(id,row,[],heavy),g=v.game
      starts++
      for(let i=0;!v.hold&&i<440;i++){
        v.step()
        for(const p of renderCast(g))probe(g,p,name+' '+m.id+(heavy?'+':''),'guide')
      }
      if(!v.hold)throw Error(m.id+' preview never ended')
    }
  }
  // Count back from the grab input. Neither body nor camera is moved to
  // the catch point artificially. Earlier jumpers can already be falling
  // when the second player takes off. Check the seven rendered positions
  // during hit stop, including the side switch, then follow both landings.
  const launches=[[1,5,11,17,22,31,36],[1,5,9,13,18,22,28,33,39,44,49,54,59]]
  const jump=(high,t)=>t===0?B.up:high&&t===-2?B.down:0
  for(const a of fighters)for(const b of fighters){
    if(a===b)continue
    const label=a.name+' airgrab '+b.name
    for(const one of [0,1])for(const two of [0,1]){
      const before=catches
      for(const first of launches[one])for(const second of launches[two]){
        const when=(one?'super ':'jump ')+first+' vs '+(two?'super ':'jump ')+second
        const g=new Match({skip:true,p1:[a.id],p2:[b.id]})
        const f=g.point(0),v=g.point(1)
        f.x=448;v.x=512
        for(let i=-Math.max(first,second)-2;i<0;i++)g.step(jump(one,i+first),jump(two,i+second))
        if(!f.y||!v.y||f.superJump!==!!one||v.superJump!==!!two)throw Error(label+' invalid launch '+when)
        starts++;pairs++
        let caught=0
        for(let i=0;i<90;i++){
          g.step(i?0:B.grab)
          for(const p of renderCast(g)){
            if(p.thrown!=null)caught++
            probe(g,p,label,when)
          }
          if(!f.action&&!f.y&&!v.y)break
          if(i===89)throw Error(label+' never landed '+when)
        }
        if(caught&&caught!==7)throw Error(label+' incomplete side switch '+when)
        if(caught)catches++
      }
      if(catches===before)throw Error(label+' never connected for jump types '+one+' and '+two)
    }
  }

  // Vary travel distance and hit stop. A call from the wings must not
  // move the lens until the helper reaches the fighting plane.
  // At the wall, step back and have Brass launch each projectile helper
  // as it lands. Its badge needs clearance under the reserve life bars.
  for(const {name,id,assists} of fighters)for(const move of assists)for(const distance of [98,146,380,506]){
    const punish=distance===98
    if(punish&&move!==assists[0])continue
    const label=name+' assist '+move,when='distance '+distance
    const g=new Match({skip:true,p1:[(id+1)%8,id],p2:[punish?2:(id+4)%8],assists:[{[id]:move}]})
    const center=punish?220:480
    g.point(0).x=center-distance/2;g.point(1).x=center+distance/2
    const f=g.teams[0].units[1]
    starts++;calls++
    let launched=false,juggled=false,flight,previous,falling
    for(let i=0;i<240;i++){
      g.step(!i?B.a1:punish?B.left:0,punish&&f.action?.t===0?B.down|B.hp:0)
      for(const p of renderCast(g))probe(g,p,label,when)
      if(f.flight){
        if(f.role==='assist'&&(g.camera.y||g.camera.zoom!==1))throw Error(label+' moved lens on entry')
        if(flight!==f.flight){flight=f.flight;previous=-1;falling=false}
        const height=Math.round(f.y-drawing(f,g).y)
        if(falling&&height>previous)throw Error(label+' reversed its hop '+when)
        if(height<previous)falling=true
        previous=height
      }
      if(f.action?.m.id===move)launched=true
      if(f.stun&&f.y>120)juggled=true
      if(f.role==='bench')break
    }
    if(!launched||f.role!=='bench')throw Error(label+' incomplete call '+when)
    if(punish&&!juggled)throw Error(label+' missed the launch '+when)
  }

  // All 336 team orders, at ground level, mid-ascent and near the apex.
  // The last participant often attacks after the lead has already landed.
  for(const a of fighters)for(const b of fighters)for(const c of fighters){
    if(a===b||a===c||b===c)continue
    const label=[a.name,b.name,c.name,'trinity'].join(' ')
    for(const [delay,distance] of [[0,380],[15,380],[29,152]]){
      const when='delay '+delay+' distance '+distance
      const g=new Match({skip:true,p1:[a.id,b.id,c.id],p2:[2],startingMeter:5})
      g.point(0).x=480-distance/2;g.point(1).x=480+distance/2
      if(delay)for(let t=-2;t<delay;t++)g.step(jump(1,t))
      g.step(B.down|B.hyper)
      if(g.cinema?.m.id!=='trinity')throw Error(label+' failed to start '+when)
      starts++;groups++
      for(let i=0;i<360;i++){
        g.step()
        if(g.cinema)continue
        const cast=renderCast(g)
        for(const f of cast)probe(g,f,label,when)
        if(cast.length===2&&!g.point(0).action&&!g.point(0).y&&!g.point(1).y)break
        if(i===359)throw Error(label+' never landed '+when)
      }
    }
  }
  const result={starts,frames:examined,pairs,catches,calls,groups,highest:high,lowest:low,widest:zoom}
  if(verbose||bad){
    for(const [key,{n,worst,where}] of issues)console.log(key,n,worst.toFixed(2),where)
    console.log({...result,bad})
  }
  if(bad)throw Error(bad+' poses require framing adjustments')
  return result
}
module.exports={stress}
if(require.main===module)stress({verbose:true})
