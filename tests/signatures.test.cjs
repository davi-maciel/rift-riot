const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const name of [
  'data','engine','registry','airborne','response','footwork','standing','low','sky',
  'skills','technique','extensions','grapple','acting','moveset','motion','trials',
  'preview','paint','pixels','finishers','signatures'
])require('../src/'+name+'.js')
const {Match,MovePreview,Paint,fighters,moves,pose,active}=Riot
const {round,abs}=Math

// Run the actual back plane, aura and foreground in order. Keep atlas
// samples and optional bitmap spans in world coordinates for both facings.
function render(f,g,detail=false,low=false){
  const stack=[],images=[],runs=[]
  let x=0,y=0,s=1,pass='back',count=0
  const c={
    globalAlpha:1,
    save(){stack.push([x,y,s,this.globalAlpha])},
    restore(){[x,y,s,this.globalAlpha]=stack.pop()},
    translate(dx,dy){x+=s*dx;y+=dy},
    scale(k,h){s*=k;assert.equal(h,1)},
    fillRect(dx,dy,w,h){
      if(!Number.isFinite(x+y+s+dx+dy+w+h))assert.fail(f.action.m.id+' non-finite pixels')
      count++
      if(detail)runs.push([x+s*dx,y+dy,s*w,h,this.fillStyle,pass])
    },
    drawImage(img,u,v,w,h,dx,dy,dw,dh){
      assert(img&&Number.isFinite(x+y+s+u+v+w+h+dx+dy+dw+dh))
      images.push({img,x,y,s,u,v,w,h,dx,dy,dw,dh,pass})
    }
  }
  const p=new Paint(c,{effects:'fx',hypers:'art',signatures:'crest',spirit3:'zuri',spirit5:'akari'})
  p.lowFX=low
  p.hyperArt(f,g)
  p.aura(f,g,pose(f,g))
  pass=p.behind(f)?'behind':'front'
  p.moveFX(f,g)
  assert.equal(stack.length,0)
  assert.equal(c.globalAlpha,1)
  function near(dx,dy,col,tolerance=4){
    const a=round(f.x)+f.dir*dx,b=round(-f.y)+dy
    return runs.some(([x,y,w,h,color])=>(!col||color===col)&&
      abs(a-x-w*.5)<=abs(w*.5)+tolerance&&abs(b-y-h*.5)<=abs(h*.5)+tolerance)
  }
  return {images,count,runs,near}
}

function frame(key,t,dir=1,height=0){
  const {id}=fighters.find(f=>f.hypers.includes(key)||f.command===key)
  const g=new Match({skip:true,p1:[id],p2:[id]}),f=g.point(0),m=moves[key]
  f.x=448;f.dir=dir;f.y=height
  g.start(f,m)
  g.cinema=null;f.action.t=m.start+t;f.action.target=f.x+dir*212
  return {g,f}
}

test('every solo hyper and all eight ensemble roles render on their actual preview clocks',()=>{
  const seen=new Set(),team=new Set()
  let left=false,raised=false
  for(const def of fighters)for(const row of [8,9,10,11]){
    const preview=new MovePreview(def.id,row,def.id===6?[7,0]:[]),g=preview.game
    const used=new Set()
    for(let i=0;i<340&&!preview.hold;i++){
      preview.step()
      if(g.cinema)continue
      for(const f of g.teams[0].units){
        const a=f.action
        if(!a||!active(a))continue
        const mark=f.id+'-'+pose(f,g)
        if(used.has(mark))continue
        used.add(mark)
        const {images,count}=render(f,g)
        assert(images.length+count>0,a.m.id)
        if(a.group){
          team.add(f.id)
          if(a.slot&&f.dir<0)left=true
          if(a.slot&&f.y>=54&&!a.m.drive)raised=true
          assert.equal(a.m.id,f.def.hyper)
          assert(!images.some(i=>i.img==='art'),'solo back plane leaked into the ensemble')
        }else seen.add(a.m.id)
      }
    }
  }
  assert.equal(seen.size,24);assert.equal(team.size,8);assert(left&&raised)
})

test('Supernova follows each release drawing without shifting the distant beam',()=>{
  const {g,f}=frame('nova',0)
  for(const team of [true,false]){
    const widths=team?94:128,centers=[]
    for(const [t,x] of [[0,74],[5,51],[12,77],[28,76]]){
      f.action.t=moves.nova.start+t;f.action.group=team?{}:null
      const result=render(f,g,true)
      const dragon=result.images.find(i=>i.img==='crest'&&i.dw===widths)
      assert(dragon&&abs(dragon.x-f.x-x-(team?8:11))<=2)
      centers.push(dragon.x)
      const columns=result.runs.filter(([x,,w,,,pass])=>pass==='behind'&&x>=f.x+200&&w===3)
      assert(columns.length>500)
      assert(columns.some(([,y,,,color])=>y===-79&&color===Riot.pixel.palettes[0][2]))
    }
    assert(centers[1]<centers[0]-14&&centers[2]>centers[1]+14)
  }
})

test('fingertips, mouth, claps and folded sleeves remain connected while mirrored and airborne',()=>{
  for(const dir of [1,-1])for(const [key,t,x,y,col] of [
    ['live',0,64,-140],['live',6,64,-117],['live',62,33,-6],['live',65,24,-6],
    ['anthem',0,44,-89],['anthem',10,28,-147],['anthem',22,57,-89],
    ['dragon',18,79,-103,'#690e36'],['dragon',33,27,-152,'#690e36'],
    ['dragon',42,44,-83,'#690e36']
  ]){
    const {g,f}=frame(key,t,dir,55)
    for(const low of [true,false])assert(render(f,g,true,low).near(x,y,col),key+' @ '+t)
  }
})

test('Reaper’s pole passes through the gripping hand on both strokes',()=>{
  for(const dir of [1,-1])for(const [t,x,y] of [[0,64,-80],[4,91,-121],[8,49,-153],[12,70,-126],[18,45,-57]]){
    const {f,g}=frame('reaper',t,dir,42)
    assert(render(f,g,true).near(x,y,Riot.pixel.palettes[6][1],1))
    const [left,top]=Riot.scytheGrip(f,f.x+dir*259,-141)
    assert(abs(Math.hypot(left-f.x-dir*x,top+42-y)-13)<1e-6)
  }
})

test('one strike pass per swipe and one split ring keep inverted poses legible',()=>{
  for(const group of [null,{}])for(const dir of [1,-1]){
    for(const [key,t] of [['zero',3],['zero',12],['king',13]]){
      const {f,g}=frame(key,t,dir)
      f.action.group=group
      const strikes=render(f,g).images.filter(i=>i.img==='fx'&&i.v===9*88)
      assert.equal(strikes.length,1,key)
      assert.equal(strikes[0].pass,key==='zero'?'back':'front')
    }
    const {f,g}=frame('tempo',7,dir)
    f.action.group=group
    const ring=render(f,g).images.filter(i=>i.img==='crest'&&i.dw===(group?198:257))
    assert.equal(ring.length,2)
    const [back,front]=ring
    assert.equal(back.pass,'back');assert.equal(front.pass,'front')
    assert.equal(back.v+back.h,front.v)
    assert.equal(back.h+front.h,144)
    assert.equal(back.y+back.dy+back.dh,front.y+front.dy)
    assert.equal(back.dh+front.dh,group?94:125)
    assert.equal(front.s,dir);assert.equal(back.s,dir)
  }
})

test('Hex threads track the closing fist and the moving victim instead of remaining at full reach',()=>{
  for(const dir of [1,-1])for(const [t,x,y] of [[0,96,-124],[4,80,-123]]){
    const {g,f}=frame('cmd6',t,dir)
    const foe=g.foe(f)
    foe.x=f.x+dir*89
    const miss=render(f,g,true),box=Riot.attackbox(f),reach=(box.x-f.x)*dir+box.w
    assert(miss.near(x,y)&&miss.near(reach,-68))
    f.action.hit=true
    const pull=render(f,g,true)
    assert(pull.near(x,y)&&pull.near(89,-foe.def.height*.47))
    assert(!pull.near(reach,-68))
  }
})
