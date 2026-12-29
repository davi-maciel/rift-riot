// Run with SHOTS=... node tools/homecheck.cjs [--portable] [--vector].
// Walk the title clock without advancing a match or relying on wall time.
const {strict:assert}=require('node:assert')
const {mkdirSync}=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const open=require('./browser.cjs')
const opt=name=>process.argv.includes('--'+name)
const out=resolve(process.env.SHOTS||'build/home')

// A constant scale argument alone misses cels packed at different sizes.
// Read the isolated sprites once each, without trails, lighting or scenery.
// Check the whole routine, leaving room for moving hair, wings and robes.
function checkProportions(length){
  const canvas=document.createElement('canvas')
  canvas.width=440;canvas.height=380
  const c=canvas.getContext('2d',{willReadFrequently:true})
  const p=new Riot.Paint(c,game.paint.img)
  for(const {id,name} of Riot.fighters){
    const drawings=new Map()
    let last
    for(let n=0;n<length;n++){
      const f=Riot.forms.form(id,n/length,n)
      if(!drawings.has(f.pose)){
        c.clearRect(0,0,440,380)
        p.sprite(id,f.pose,200,360,1,f.scale)
        const pixels=c.getImageData(0,0,440,380).data
        let area=0,sum=0
        for(let i=3;i<pixels.length;i+=4)if(pixels[i]>=128){
          area++;sum+=Math.floor(i/(440*4))
        }
        if(!area)throw Error(name+' empty drawing '+f.pose)
        drawings.set(f.pose,{area,center:sum/area})
      }
      const {area,center}=drawings.get(f.pose),y=center-f.height
      if(last){
        const label=name+' '+last.pose+' → '+f.pose
        const ratio=Math.max(area,last.area)/Math.min(area,last.area)
        if(ratio>1.2)throw Error(label+' abrupt change in visible area ×'+ratio.toFixed(2))
        if(last.air&&f.y>0&&Math.abs(y-last.y)>16)throw Error(label+' discontinuous jump')
      }
      last={pose:f.pose,area,y,air:f.y>0}
    }
  }
}

async function run(){
  const url=pathToFileURL(resolve(__dirname,'..',opt('portable')?'Rift Riot.html':'index.html')).href
  const {browser,page}=await open(url+'#capture')
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  mkdirSync(out,{recursive:true})
  try{
    if(opt('vector')){
      await page.addInitScript(()=>{
        const get=HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext=function(name,...args){
          return name==='webgl2'?null:get.call(this,name,...args)
        }
      })
      await page.reload()
    }
    await page.waitForFunction(()=>window.game)
    const length=await page.evaluate(()=>Math.round(16*60*60/Riot.tracks[0].bpm))
    await page.evaluate(checkProportions,length)
    const snap=name=>page.screenshot({path:resolve(out,name+'.png')})
    const sample=(tick,reduced=false)=>page.evaluate(({tick,reduced})=>{
      const p=game.paint,words=[],ids=[],poses=[],text=p.text,sprite=p.sprite
      p.text=function(word,...rest){words.push(String(word));text.call(this,word,...rest)}
      p.sprite=function(id,...rest){
        ids.push(id);poses.push(rest[0])
        const t=reduced?60:tick+58,length=Math.round(16*3600/Riot.tracks[0].bpm)
        const f=Riot.forms.form(id,t%length/length,t,reduced)
        if(rest[4]!==f.scale||rest[2]!==Math.round(p.world.floor.y)-f.height)
          throw Error('Unregistered body for '+Riot.fighters[id].name+' pose '+f.pose)
        sprite.call(this,id,...rest)
      }
      game.tick=game.elapsed=tick;game.lowFX=reduced
      const before=[p.stageWidth,game.game,game.sightings]
      try{p.draw(game)}finally{p.text=text;p.sprite=sprite}
      if(p.renderer!=='gpu'||p.zones.some(z=>z.action==='renderer')||!p.zones.some(z=>z.action==='orbitTour')){
        throw Error('The title must open Stage Tour with fixed Cinema lighting')
      }
      return {stage:p.world.s,clock:p.world.g.tick,id:ids[0],pose:poses[0],words,
        same:before.every((a,i)=>a===[p.stageWidth,game.game,game.sightings][i]),
        controls:p.zones.filter(z=>z.action==='choice').map(z=>z.index),
        fallback:p.world.fallback,screen:game.screen}
    },{tick,reduced})
    const stages=new Set(),fighters=new Set()
    for(let i=0;i<8;i++){
      const start=i*length
      const first=await sample(start)
      assert.equal(first.screen,'home');assert.ok(first.same)
      if(opt('vector'))assert.ok(first.fallback)
      assert.deepEqual(first.controls,[0,1,2,3,4,5])
      assert.doesNotMatch(first.words.join(' '),/3\s+on\s+3|tag team arcade/i)
      stages.add(first.stage);fighters.add(first.id)
      await snap('hero-'+first.id)
      // Choose a characteristic beat for each fighter. Check what the
      // renderer actually drew, not just the data in the exposure sheet.
      const [mark,pose]=[[244,260],[130,268],[149,331],[191,72],[210,316],[245,172],[213,363],[220,226]][first.id]
      const drill=await sample(start+Math.round(mark*length/384)-58)
      assert.equal(drill.id,first.id)
      assert.equal(drill.pose,pose)
      assert.ok(drill.same)
      assert.deepEqual(drill.controls,first.controls)
      await snap('form-'+first.id)
      const live=await sample(start+273)
      assert.equal(live.stage,first.stage)
      assert.equal(live.id,first.id)
      assert.notEqual(live.pose,first.pose)
      assert.equal(live.clock-first.clock,273)
      await snap('arena-'+first.stage)
      // The stage changes behind the incoming full-width comic panel.
      const cut=await sample(start+length-58)
      assert.notEqual(cut.stage,first.stage)
      assert.deepEqual(cut.controls,first.controls)
      await snap('cut-'+cut.id)
    }
    assert.equal(stages.size,8);assert.equal(fighters.size,8)
    assert.ok((await sample(0)).same)
    await sample(2,true)
    const held=await snap('reduced')
    await sample(length*5,true)
    assert.ok((await snap('reduced-later')).equals(held))
    await page.keyboard.press('ArrowDown')
    await sample(length*5+1,true)
    assert.ok(!(await snap('reduced-active')).equals(held))
    await page.keyboard.press('ArrowUp')
    await sample(length*2)
    // Reuse the menu's WebGL device and sprite buffers in a normal match.
    for(const key of ['Enter','r','Enter','Enter'])await page.keyboard.press(key)
    assert.deepEqual(await page.evaluate(()=>{
      for(let i=0;i<130;i++)game.update()
      game.paint.draw(game)
      return [game.screen,game.paint.world.g===game.game]
    }),['fight',true])
    await snap('after')
    // Following a link during a match must leave the current fight intact.
    await page.goto(url+'#versus')
    assert.equal(await page.evaluate(()=>game.screen),'fight')
    await page.reload()
    await page.waitForFunction(()=>globalThis.game?.screen==='select')
    assert.deepEqual(await page.evaluate(()=>[game.mode,!!game.selection]),[2,true])
    assert.deepEqual(errors,[])
    console.log('Checked all eight title drills, proportions, flight, controls, reduced motion, first fight and versus link.')
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
