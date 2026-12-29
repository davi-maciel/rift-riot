const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const name of ['data','engine','footwork'])require('../src/'+name+'.js')
const {B,Match,fighters,footwork,brake}=Riot

test('walks follow actual travel, changing lead and retaining the sound contact frames',()=>{
  for(const {id,name,stride,scale,glide} of fighters)for(const dir of [1,-1]){
    const g=new Match({skip:true,p1:[id,(id+1)%8,(id+2)%8]})
    const f=g.point(0)
    f.x=350;g.point(1).x=720
    const seen=new Set(),first=dir===1?113:121
    let last
    for(let i=0;i<130&&Math.abs(f.x-350)<stride*scale;i++){
      g.step(dir>0?B.right:B.left)
      const before=f.stride
      const d=footwork(f,g)
      assert.equal(f.stride,before)
      assert.deepEqual(footwork({...f,walk:-f.walk,dir:-f.dir},g),d)
      assert.equal(d.scale,1)
      assert.ok(glide?d.y<0:d.y===0,name)
      assert.ok(Math.abs(d.x)<2.5,name)
      if(last){
        const dx=(f.x+d.x-last)*dir
        assert.ok(dx>0&&dx<2*f.def.speed,name+' root reversed or jumped by '+dx)
      }
      last=f.x+d.x
      const k=d.pose-first
      if(g.sounds.some(s=>s.type==='step'))assert.ok(!glide&&(k===0||k===4),name)
      seen.add(k)
    }
    assert.deepEqual([...seen].sort((a,b)=>a-b),[0,1,2,3,4,5,6,7],name)
  }
})

test('each dash reads through all four drawings on both the normal and shortened timers',()=>{
  for(const def of fighters)for(const air of [false,true])for(const dir of [1,-1,0]){
    if(!dir&&(!air||!def.glide))continue
    const first=129+(air?8:0)+(dir>0?0:4)
    for(const n of [6,10]){
      const sequence=new Set()
      for(let t=0;t<n;t++){
        const motion={dash:57,dashDir:dir}
        const f={id:def.id,def,dir:-1,dash:n-t,y:air?60:0,vx:-dir*9,motion}
        const frame=t+57,d=footwork(f,{frame,tick:frame})
        assert.deepEqual(footwork(f,{frame,tick:frame+20}),d)
        assert.ok(Number.isFinite(d.x+d.y)&&d.scale===1)
        sequence.add(d.pose-first)
      }
      assert.deepEqual([...sequence],[0,1,2,3],def.name)
    }
  }
})

test('the stride and dash registers cover every source cel once for each fighter',()=>{
  for(const sheet of ['stride','dash','passing']){
    const register=require('../art/motion/'+sheet+'.cjs')
    for(const {name} of fighters){
      const row=register[name.toLowerCase()]
      assert.deepEqual(row.map(key=>key[3]).sort((a,b)=>a-b),Array.from({length:16},(_,i)=>i))
      for(const key of row){
        assert.ok(key.every(Number.isInteger)&&key[0]!==0,name)
        if(sheet!=='dash')assert.equal(key[2],0)
      }
    }
  }
})

test('a very low air dash clears the toes without a per-cel vertical snap',()=>{
  const original=Riot.atlas
  try{
    const keys=require('../art/motion/dash.cjs')
    Riot.atlas=fighters.map(({name})=>{
      const sheet=[]
      for(const [, ,y,k] of keys[name.toLowerCase()])sheet[129-65+k]=[0,0,150,150,75,150+y]
      return sheet
    })
    for(const def of fighters)for(const dir of [1,-1]){
      const motion={dash:17,dashing:true,dashDir:dir},ticks=def.id===2?6:10
      const heights=[]
      for(let t=0;t<ticks;t++){
        const f={id:def.id,def,y:.125,dir:1,dash:ticks-t,motion}
        const {pose,y}=footwork(f,{frame:17+t})
        const tile=Riot.atlas[f.id][pose-65]
        assert.ok(f.y-y>=(tile[3]-tile[5])*def.scale,def.name)
        heights.push(y)
      }
      assert.equal(new Set(heights).size,1)
    }
  }finally{Riot.atlas=original}
})

test('a dash shadow captures the current direction before the first motion stamp',()=>{
  const prior=Riot.drawing
  try{
    Riot.drawing=footwork
    for(const back of [false,true]){
      const g=new Match({skip:true}),f=g.point(0)
      g.step()
      g.step(B.dash|(back?B.left:0))
      assert.equal(f.shadow[0].pose,back?133:129)
      while(f.dash){
        const previous=footwork(f,g)
        g.step()
        if(g.frame%2===0)assert.equal(f.shadow[0].pose,previous.pose)
      }
      assert.ok(brake(f,g))
    }
  }finally{Riot.drawing=prior}
})

test('the brief stop is visual only and yields to the next action immediately',()=>{
  for(const def of fighters)for(const dash of [false,true]){
    const motion={brake:34,dash:dash?24:0,walk:2,walkDir:1,dashDir:-1}
    const f=Object.freeze({id:def.id,def,dir:1,stride:.37,motion:Object.freeze(motion)})
    assert.ok(brake(f,{frame:34}))
    assert.equal(brake(f,{frame:39}),null)
    for(const key of ['walk','dash','y','action','crouch','block','stun']){
      assert.equal(brake({...f,[key]:1},{frame:35}),null)
    }
  }
})

test('packed strides use sixteen distinct drawings per direction without changing the two footfalls',()=>{
  const original=Riot.atlas
  require('../src/registry.js')
  try{
    for(const {id,name,glide,speed,stride,scale} of fighters){
      const seen=new Set()
      for(const dir of [1,-1]){
        const g=new Match({skip:true,p1:[id,(id+1)%8,(id+2)%8]})
        const f=g.point(0)
        f.x=320;g.point(1).x=640
        const count=Math.ceil(stride*scale/(speed*(dir>0?1:.81)))
        const poses=new Map(),contacts=[]
        let last
        for(let i=0;i<count;i++){
          g.step(dir>0?B.right:B.left)
          const d=footwork(f,g),p=d.pose
          const k=(16+dir*Math.round(f.stride*16))%16
          assert.ok(Riot.atlas[id][p-65],name+' #'+p)
          if(poses.has(k))assert.equal(p,poses.get(k))
          poses.set(k,p);seen.add(p)
          if(last!=null){
            const travel=(f.x+d.x-last)*dir
            assert.ok(travel>0&&travel<2*speed,name+' '+travel)
          }
          last=f.x+d.x
          assert.equal(d.scale,1)
          assert.equal(d.y<0,glide)
          assert.deepEqual(d,footwork({...f,dir:-1,walk:-f.walk},g))
          if(g.sounds.some(s=>s.type==='step'))contacts.push(k)
        }
        assert.equal(poses.size,16,name)
        assert.equal(new Set(poses.values()).size,16,name)
        assert.ok(contacts.every(k=>[0,1,7].includes(k%8)))
        if(glide)assert.equal(contacts.length,0)
        else assert.ok(contacts.includes(7)||contacts.includes(8))
      }
      assert.equal(seen.size,32,name)
    }
  }finally{Riot.atlas=original}
})
