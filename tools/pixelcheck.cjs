// Check the real sprites and compositor, without pixel-diffing fonts or a sky
// that may vary with browser color management. Covers all 56 skills, 24
// hypers, both facing directions and the wider lens at super jump height.
const assert=require('node:assert/strict')
const path=require('node:path'),{pathToFileURL}=require('node:url')
const {once}=require('node:events'),{createHash}=require('node:crypto')
const sharp=require('sharp')
const open=require('./browser.cjs'),serve=require('./serve.cjs')
const base=path.resolve(__dirname,'..')
const portable=process.argv.includes('--portable')
async function assets(){
  require('../src/data.js')
  require('../src/registry.js')
  const {sheets}=require('../art/motion/keys.cjs')
  let count=0
  async function packed({name,id}){
    const f=name.toLowerCase(),cells=Riot.atlas[id]
    const {data,info}=await sharp(path.join(base,'assets/motion',f+'.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true})
    assert.equal(cells.length,sheets.length*16,name)
    assert.ok(info.width<=4096&&info.height<=4096,name)
    const colors=new Set(),unique=new Set()
    for(const [i,[sx,sy,w,h]] of cells.entries()){
      const label=name+' #'+(i+65),hash=createHash('sha256')
      let ink=0
      for(let y=0;y<h;y++){
        const start=((sy+y)*info.width+sx)*4
        const row=data.subarray(start,start+w*4)
        hash.update(row)
        for(let x=0;x<row.length;x+=4){
          if(!row[x+3])continue
          if(row[x+3]!==255)throw Error(label+' has an antialiased edge')
          colors.add(row.readUIntBE(x,3))
          ink++
        }
      }
      assert.ok(ink>1000,label+' incomplete')
      unique.add(hash.digest('hex'))
    }
    assert.ok(colors.size<=256,name+' palette overflow')
    assert.equal(unique.size,cells.length,name+' duplicate drawing')
    count+=unique.size
  }
  const check=async(file,cols,rows,w,h,palette)=>{
    const {data,info}=await sharp(path.join(base,'assets',file+'.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true})
    assert.deepEqual([info.width,info.height],[cols*w,rows*h],file)
    const unique=new Set(),stance=file.startsWith('stances/'),ground=[]
    for(let k=0;k<cols*rows;k++){
      const colors=new Set(),hash=createHash('sha256')
      let left=w,right=0,bottom=0
      for(let y=0;y<h;y++){
        const start=((Math.floor(k/cols)*h+y)*info.width+(k%cols)*w)*4
        const slice=data.subarray(start,start+4*w)
        hash.update(slice)
        for(let i=3;i<slice.length;i+=4){
          if(!slice[i])continue
          if(slice[i]!==255)throw Error(file+' '+k+' has an antialiased edge')
          colors.add(slice.readUIntBE(i-3,3))
          if(stance&&y>=150){
            left=Math.min(left,i>>2);right=Math.max(right,i>>2)
            bottom=y
          }
        }
      }
      assert.ok(colors.size>=3&&colors.size<=palette,file+' '+k+' has '+colors.size+' colors')
      if(stance){
        assert.equal(bottom,157,file+' '+k+' feet left the sprite baseline')
        ground.push([left,right])
      }
      unique.add(hash.digest('hex'))
    }
    // Hex is drawn hovering above the floor. The seven grounded stances
    // keep the midpoint between their soles within one pixel of the pivot.
    if(stance&&file!=='stances/hex')for(const [l,r] of ground){
      assert.ok(Math.abs((l+r)/2-92)<=1,file+' slipped')
    }
    assert.equal(unique.size,cols*rows,file)
    count+=unique.size
  }
  await check('effects',4,12,88,88,6)
  await check('signatures',4,8,144,144,176)
  await check('hypers',4,4,128,128,256)
  await check('cutin',4,2,216,216,256)
  for(const f of Riot.fighters){
    const name=f.name.toLowerCase()
    await packed(f)
    await check('travel/'+name,4,2,200,164,256)
    await check('stances/'+name,3,3,184,164,256)
    if(f.id===3||f.id===5)await check('spirits/'+name,8,2,256,192,256)
    await check('fighters/'+name,8,6,256,192,256)
  }
  console.log(count+' distinct hard-edged cels across the roster, motion, travel, stances, cut-ins and effects')
}
async function verify(){
  await assets()
  const server=portable?null:serve(0)
  let browser
  try{
    if(server)await once(server,'listening')
    const url=portable?pathToFileURL(path.join(base,'Rift Riot.html')).href:'http://127.0.0.1:'+server.address().port+'/'
    const run=await open(url+'#capture'),page=run.page
    browser=run.browser
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.waitForFunction(()=>!!window.game)
    const result=await page.evaluate(()=>{
      const p=game.paint,{B,Match,fighters,active}=Riot
      // Isolate the action render pass over a solid flat background. Every
      // 2x2 presentation block must agree, even at a fractional camera zoom.
      p.world={front(){}}
      p.backdrop=g=>({x:323.69,y:311.08,zoom:g.camera.zoom})
      p.hud=()=>{};p.lowFX=true
      const canvas=document.createElement('canvas')
      canvas.width=1280;canvas.height=720
      const c=canvas.getContext('2d',{willReadFrequently:true})
      const moves=new Set(),crests=new Set(),original=p.crest
      p.crest=function(id,...args){crests.add(id);original.call(this,id,...args)}
      let samples=0
      for(const {id} of fighters)for(const side of [0,1]){
        const team=[id,(id+1)%8,(id+2)%8],opponent=[(id+4)%8,(id+5)%8,(id+6)%8]
        // Use the authored distance and starting jump, then feed the
        // mirrored cabinet commands into a fresh match on each side.
        for(const entry of Riot.guideMoves[id].slice(1)){
          const {move,code,row}=entry
          const preview=new Riot.MovePreview(id,row)
          const g=new Match({p1:side?opponent:team,p2:side?team:opponent,training:true,skip:true})
          g.point(0).x=preview.game.point(0).x;g.point(1).x=preview.game.point(1).x
          const presses=code?Riot.motionSequence(code,false,side?-1:1):entry.inputs
          const step=(self=0,other=0)=>g.step(side?other:self,side?self:other)
          const f=g.point(side)
          for(let i=0;i<=preview.fireAt;i++){
            step(i===0&&move.airOnly?B.up:presses[i-preview.fireAt+presses.length-1])
          }
          step()
          const key=g.teams[side].lastMove?.id
          if(key!==move.id)throw Error('Expected '+move.id+' for side '+side+', got '+key)
          if(key!=='trinity')moves.add(key)
          let drew=false,cutIn=false
          for(let i=0;i<142;i++){
            if(g.cinema?.left===18){
              p.begin(g.tick);p.fight(g)
              if(!p.bannerLayer)throw Error('No pixel cut-in for '+key)
              cutIn=true
            }
            if(active(f.action)&&f.action.t-f.action.m.start>=(key==='trinity'?21:2)){
              if(move.cost&&!cutIn)throw Error('Missing cinematic for '+key)
              g.camera.zoom=side?.7345:1
              p.begin(g.tick);p.fight(g)
              if(p.actionLayer.canvas.width!==640||p.actionLayer.canvas.height!==360)throw Error('Unexpected action layer size')
              c.drawImage(p.c.canvas,0,0)
              const rgb=new Uint32Array(c.getImageData(0,0,1280,720).data.buffer)
              let painted=0
              for(let y=0;y<720;y+=2)for(let x=0;x<1280;x+=2){
                const k=y*1280+x,v=rgb[k]
                if(v!==rgb[k+1]||v!==rgb[k+1280]||v!==rgb[k+1281])throw Error('Subpixel smoothing on '+key+' at '+x+', '+y)
                if(v!==rgb[0])painted++
              }
              if(painted<6000)throw Error('Empty frame for '+key)
              drew=true;samples++
              break
            }
            step(0,i===0&&(move.counter||move.parry)?B.hp:0)
          }
          if(!drew)throw Error('Missing active pose for '+key)
        }
      }
      return {samples,techniques:moves.size,signatures:crests.size}
    })
    assert.deepEqual(result,{samples:176,techniques:80,signatures:8})
    console.log('Pixel-aligned combat in both directions',result)
    const guide=await page.evaluate(()=>{
      // Look at the actual opaque outline of each cel, including the extended
      // poses of throws. Cache by fighter and pose to avoid per-frame readback.
      const canvas=document.createElement('canvas')
      canvas.width=342;canvas.height=262
      const c=canvas.getContext('2d',{willReadFrequently:true})
      const p=new Riot.Paint(c,game.paint.img),bounds=new Map(),effects=new Set()
      function outline(f,g){
        const d=Riot.drawing(f,g),k=d.pose,key=f.id+'_'+k+'_'+d.scale
        if(bounds.has(key))return bounds.get(key)
        c.clearRect(0,0,342,262)
        p.sprite(f.id,k,154,222,1,f.def.scale*d.scale)
        const im=new Uint32Array(c.getImageData(0,0,342,262).data.buffer)
        let min=Infinity,max=-Infinity
        for(let i=0;i<im.length;i++)if(im[i]>>>24){
          const y=Math.floor(i/342)-222
          min=Math.min(min,y);max=Math.max(max,y)
        }
        if(min>max)throw Error('Missing outline for '+key)
        bounds.set(key,[min,max])
        return [min,max]
      }
      let examples=0
      for(const {id} of Riot.fighters)for(let row=0;row<Riot.guideMoves[id].length;row++){
        const v=new Riot.MovePreview(id,row),m=v.entry.move
        let drew=false
        while(!v.hold&&v.game.tick<290){
          v.step()
          const g=v.view(),cam=g.camera
          // Leave four extra pixels for the moving deck, whose displacement
          // is independent of the camera and of impact shake.
          const deck=304+cam.y+Math.sin(g.tick*1.75)*g.shake*.75
          const cast=Riot.renderCast(g)
          for(const f of cast){
            if(f.flight||f.role==='exit')continue
            const [min,max]=outline(f,g),altitude=f.y-Riot.drawing(f,g).y
            if(deck+(min-altitude)*cam.zoom<55||deck+(max-altitude)*cam.zoom>305)
              throw Error('Guide HUD overlaps '+f.def.name+' in '+m.name+' at '+g.tick)
          }
          const f=cast.find(f=>f.side===0)
          if(drew||!m.style||m.cost||!Riot.active(f?.action))continue
          // Isolate a single attack effect at a normalized origin, without
          // the fighters or scenery. Two different moves must not match.
          const shot=g.shots[0]
          c.clearRect(0,0,342,262);c.save()
          c.translate(171,229)
          if(shot)p.shot({...shot,x:0,y:76,dir:1})
          else p.moveFX({...f,x:0,y:0,dir:1,action:{...f.action,target:0}},g)
          c.restore()
          if(!c.getImageData(0,0,342,262).data.some(x=>x))throw Error('Missing art for '+m.name)
          const pixels=canvas.toDataURL()
          if(effects.has(pixels))throw Error('Repeated effect for '+m.name)
          effects.add(pixels)
          drew=true
        }
        if(!v.hold)throw Error('Guide example failed to settle '+m.id)
        examples++
      }
      return {examples,effects:effects.size}
    })
    assert.deepEqual(guide,{examples:96,effects:56})
    console.log('Guide framing and isolated special art',guide)
    // The check above reads a fixed capture surface. Also verify what a
    // player sees after the browser has composited a real, resizable tab.
    await page.goto(url)
    await page.waitForFunction(()=>window.game?.tick>0)
    await page.evaluate(()=>{
      const p=game.paint,g=game.game=new Riot.Match({skip:true})
      game.mode=2;game.go('fight')
      g.step(Riot.B.hyper)
      for(let i=0;i<56;i++)g.step()
      game.update=()=>{}
      p.world={front(){}}
      p.backdrop=()=>({x:320,y:304,zoom:1})
      p.hud=()=>{}
      p.draw(game)
    })
    for(const w of [960,1680,2560,3200,1280]){
      await page.setViewportSize({width:w,height:w*9/16})
      await page.waitForFunction(w=>{
        const c=game.paint.c.canvas
        return c.width===Math.min(2560,w)&&c.height===c.width*9/16&&
          c.style.imageRendering===(w>2560?'pixelated':'auto')
      },w)
      if(w%640)continue
      const factor=w/640
      const frame=await page.screenshot({clip:{x:140*factor,y:121*factor,width:360*factor,height:128*factor}})
      const rgb=await sharp(frame).ensureAlpha().raw().toBuffer()
      const row=360*factor
      let detail=0
      for(let y=0;y<128*factor;y++)for(let x=0;x<row;x++){
        const first=(y-y%factor)*row+x-x%factor
        if(rgb.readUInt32LE(4*(y*row+x))!==rgb.readUInt32LE(4*first))
          throw Error('Browser smoothing at '+w+' px, '+x+', '+y)
        if(rgb[4*first]>215)detail++
      }
      assert.ok(detail>factor*factor*400,'Missing attack on screen')
    }
    console.log('Live display scaling verified at 960, 1280, 1680, 2560 and 3200 px')
    assert.deepEqual(errors,[])
  }finally{if(browser)await browser.close();server?.close()}
}
verify().catch(err=>{console.error(err);process.exitCode=1})
