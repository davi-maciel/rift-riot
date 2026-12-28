// Check the live two-camera desk over file:// and http://. All thumbnail
// cells are generated here from the v16 viewer, never loaded in the game.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),{once}=require('node:events')
const open=require('./browser.cjs'),serve=require('./serve.cjs')
const portable=process.argv.includes('--portable')
const root=path.resolve(__dirname,'..'),local=pathToFileURL(path.join(root,portable?'Rift Riot - In Focus.html':'demos/models.html')).href
const update=process.argv.includes('--posters'),shots=process.env.SHOTS
const docs=path.join(root,'docs/models-v16')
function pad(){
  const p={mapping:'standard',index:0,axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))}
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[p]})
  window.press=index=>p.buttons.forEach((b,i)=>{b.pressed=[index].flat().includes(i);b.value=Number(b.pressed)})
}
async function check(){
  const {page,browser}=await open('about:blank',{viewport:{width:1550,height:962}})
  const errors=[],server=serve(0)
  try{
    await once(server,'listening')
    page.setDefaultTimeout(60000)
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
    const shot=async label=>{
      if(!shots)return
      fs.mkdirSync(shots,{recursive:true})
      await page.screenshot({path:path.join(shots,label+'.jpg'),quality:96,fullPage:true})
    }
    const ready=async()=>{
      await page.waitForFunction(()=>document.querySelector('#loading')?.hidden)
      await page.evaluate(()=>document.fonts.ready)
      assert.equal(await page.textContent('#notice'),'')
      assert.deepEqual(errors,[])
    }
    const wait=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    await page.addInitScript(pad)
    const requests=new Set()
    const monitor=request=>{
      const url=request.url().split('#')[0]
      if(!/^(blob|data):/.test(url))requests.add(url===local?url:url.slice(0,180))
    }
    if(portable){
      await page.context().setOffline(true)
      page.on('request',monitor)
    }
    await page.goto(local)
    await ready()
    const button=key=>'[data-id="'+key+'"]'
    const selected=()=>page.locator('#subjects [aria-pressed=true]').getAttribute('data-id')
    const layout=()=>page.locator('#stage').getAttribute('class')
    // Verify the actual CSS images in both documents. A stale sprite can
    // otherwise pass a button count check while showing the wrong subjects.
    const atlas=async(selector,columns,w,h,n)=>{
      const size=await page.locator(selector).first().evaluate(async el=>{
        const bg=getComputedStyle(el,el.matches('#subjects button')?'::before':null).backgroundImage
        const image=new Image()
        image.src=bg.slice(5,-2)
        await image.decode()
        return [image.naturalWidth,image.naturalHeight]
      })
      assert.deepEqual(size,[columns*w,Math.ceil(n/columns)*h],selector+' thumbnail grid')
    }
    assert.equal(await selected(),'pavone')
    assert.equal(await page.textContent('[data-mode=new]'),'v16')
    assert.equal(await page.textContent('[data-mode=old]'),'v12')
    assert.equal(await layout(),'both')
    await shot('intro')
    const capture=()=>page.locator('#stage').screenshot({animations:'disabled'})
    const {all,counts,first,teeth,enamel,fan}=await page.evaluate(()=>{
      const {views,ledger,meshes}=Riot.study
      // The inventory is built from placed meshes. The camera map must
      // include the same set on every stage, including shared geometry.
      const counts=ledger.map((parts,i)=>{
        const keys=Object.keys(parts)
        if(!keys.length||keys.length!==Object.keys(meshes[i]).length||keys.some(k=>!Object.hasOwn(meshes[i],k)))
          throw Error('Camera index differs from the inventory on '+Riot.stages[i].name)
        return keys.length
      })
      const enamel=ledger.filter(parts=>parts.fang?.[2].split(' ').includes('enamel')).length
      return {all:views.flat(),counts,first:views.map(group=>group[0].id),teeth:ledger[5].fang,enamel,
        fan:ledger[6].trainVane[1]}
    })
    const meshCount=counts.reduce((a,b)=>a+b,0)
    const partsCount=n=>n+' of '+meshCount+' meshes'
    const [triangles,fangs]=teeth
    assert.equal(new Set(all.map(v=>v.id)).size,all.length)
    assert.equal(first.length,8)
    assert.equal(counts.length,first.length)
    assert.equal(await page.locator('#stages button').count(),first.length)
    assert.equal(first[6],'canal')
    assert.equal(await page.locator('#catalog').evaluate(el=>el.style.getPropertyValue('--atlas')),
      '1600% '+100*Math.ceil(meshCount/16)+'%')
    const run=await page.evaluate(async ({all,update})=>{
      const $=id=>document.getElementById(id)
      const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
      const w=256,h=144
      ctx.canvas.width=w*8;ctx.canvas.height=h*Math.ceil(all.length/8)
      const prev=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
      prev.canvas.width=w;prev.canvas.height=h
      const frame=()=>new Promise(done=>requestAnimationFrame(done))
      const checks=[]
      let stage=-1
      for(const [i,v] of all.entries()){
        if(stage!==v.stage){
          stage=v.stage;$('stages').children[stage].click()
        }
        document.querySelector('[data-id="'+v.id+'"]').click()
        await frame()
        if(location.hash!=='#'+v.id||!$('notice').hidden)throw Error(v.id+' '+$('notice').textContent)
        const x=i%8*w,y=Math.floor(i/8)*h
        ctx.imageSmoothingQuality=prev.imageSmoothingQuality='high'
        ctx.drawImage($('new'),x,y,w,h)
        prev.drawImage($('old'),0,0,w,h)
        const a=ctx.getImageData(x,y,w,h).data,b=prev.getImageData(0,0,w,h).data
        let diff=0,lit=0,light=0
        for(let j=0;j<a.length;j+=4)for(let k=j;k<j+3;k++){
          diff+=Math.abs(a[k]-b[k]);lit+=a[k];light+=b[k]
        }
        const mean=n=>+(n/(w*h*3)).toFixed(3)
        checks.push({id:v.id,previous:mean(light),current:mean(lit),difference:mean(diff)})
      }
      return {checks,atlas:update?ctx.canvas.toDataURL('image/png').split(',')[1]:null}
    },{all,update})
    for(const {id,previous,current,difference} of run.checks){
      assert.ok(previous>4&&current>4&&difference>.002,id+' empty or indistinguishable')
    }
    console.log(run.checks.length,'matched shots. Lowest mean RGB delta',Math.min(...run.checks.map(m=>m.difference)))
    assert.equal((await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--sheet'))).trim(),
      '800% '+100*Math.ceil(all.length/8)+'%')
    if(update){
      const sharp=require('sharp')
      fs.mkdirSync(docs,{recursive:true})
      await sharp(Buffer.from(run.atlas,'base64')).webp({quality:91,effort:5}).toFile(path.join(root,'demos/posters/models.webp'))
      await page.goto('about:blank')
      await page.goto(local)
      await ready()
      await shot('populated')
    }
    await atlas('#subjects button',8,256,144,all.length)
    async function compare(name,a,b){
      const panels=[]
      for(const id of [a,b]){
        await page.goto(local+'#'+id);await wait()
        assert.equal(await selected(),id)
        await shot(id)
        if(update)panels.push(await capture())
      }
      if(!update)return
      const sharp=require('sharp'),{width,height}=await sharp(panels[0]).metadata()
      await sharp({create:{width,height:height*2+4,channels:3,background:'#0a0a21'}})
        .composite(panels.map((input,i)=>({input,left:0,top:i*(height+4)})))
        .webp({quality:95,effort:5}).toFile(path.join(docs,name+'.webp'))
    }
    await compare('masque','canal','pavone')
    await compare('hadal','angler','leviathan')
    await page.keyboard.press('/')
    const search=page.locator('#query'),hits=page.locator('#results [data-shot]')
    assert.equal(await hits.count(),all.length)
    // Searching the initial Shots tab for a material should lead to
    // matching meshes, prioritizing the current stage across arenas.
    await search.fill('fang enamel')
    assert.ok(enamel>1)
    assert.equal(await page.textContent('#count'),'0 shots · '+enamel+' meshes')
    assert.equal(await hits.first().getAttribute('data-shot'),'teeth')
    assert.equal(await hits.first().getAttribute('data-mesh'),'fang')
    await shot('enamel')
    await search.press('Enter');await wait()
    assert.match(page.url(),/#teeth\/fang$/)
    assert.ok((await page.textContent('#part')).startsWith(fangs+' copies'))
    await page.keyboard.press('Escape');await wait()
    await page.keyboard.press('/')
    assert.equal(await hits.count(),all.length)
    await page.click('#components')
    assert.equal(await hits.count(),meshCount)
    await atlas('#results .piece',16,192,108,meshCount)
    for(const [id,count] of counts.entries()){
      await page.selectOption('#arena',String(id))
      assert.equal(await hits.count(),count)
      assert.equal(await page.textContent('#count'),partsCount(count))
    }
    await page.selectOption('#arena','5')
    await search.fill('leviathan tentacles')
    assert.equal(await hits.count(),8)
    await search.fill('suction cups')
    assert.equal(await hits.count(),1)
    assert.equal(await hits.first().getAttribute('data-mesh'),'sucker')
    await search.fill('tooth')
    assert.equal(await hits.first().getAttribute('data-mesh'),'fang')
    await search.fill('fang')
    assert.equal(await hits.count(),1)
    assert.equal(await hits.first().getAttribute('data-mesh'),'fang')
    assert.match(await hits.first().textContent(),new RegExp(triangles+' triangles per copy.*Peak '+fangs+'.*enamel'))
    await search.fill('kraken arm')
    assert.equal(await hits.count(),8)
    await shot('mesh-list')
    await search.fill('arm r1')
    await search.press('Enter');await wait()
    assert.match(page.url(),/#suckers\/krakenArmR1$/)
    await page.keyboard.press('Escape');await wait()
    await page.keyboard.press('/')
    await search.fill('leviathan tentacles')
    assert.equal(await hits.first().getAttribute('data-shot'),'leviathan')
    await search.fill('anglerfish teeth')
    assert.equal(await hits.count(),1)
    assert.equal(await hits.first().getAttribute('data-shot'),'teeth')
    await search.fill('suction cups')
    await page.keyboard.press('Enter');await wait()
    assert.equal(await selected(),'suckers')
    await page.click('#find')
    await page.selectOption('#arena','3')
    await search.fill('wrist')
    await shot('wrist')
    assert.deepEqual(await hits.evaluateAll(rows=>rows.map(r=>r.dataset.shot)),['offering','fingers','wings'])
    await search.press('ArrowDown')
    await search.press('Enter');await wait()
    assert.equal(await selected(),'fingers')
    await page.click('#find')
    await search.fill('Nothing matching')
    assert.equal(await hits.count(),0)
    await search.fill('sockets')
    await shot('sockets')
    await page.locator('#results [data-shot="teeth"]').click()
    await wait()
    assert.equal(await selected(),'teeth')
    await page.keyboard.press('Space')
    await wait()
    assert.equal(await page.locator('#play').getAttribute('aria-label'),'Pause')
    await page.keyboard.press('Space')
    assert.equal(await page.locator('#play').getAttribute('aria-label'),'Play')
    await page.click(button('teeth'));await wait()
    await page.click('[data-mode=wipe]');await wait()
    assert.equal(await layout(),'wipe')
    const split=page.locator('#wipe')
    await split.evaluate(e=>{e.value=38;e.dispatchEvent(new Event('input'))})
    assert.equal(await page.locator('#stage').evaluate(el=>el.style.getPropertyValue('--split')),'38%')
    await shot('wipe')
    const wiped=page.waitForEvent('download')
    await page.click('#photo')
    const exportWipe=await wiped
    const fromFile=require('sharp')(await exportWipe.path())
    const {width:ew,height:eh}=await fromFile.metadata()
    assert.deepEqual([ew,eh],[1920,1080])
    // A saved wipe contains the old pixels to the left and the new
    // pixels to the right, with no labels or controls baked into it.
    const expected=await page.evaluate(()=>{
      return [document.querySelector('#old'),document.querySelector('#new')].map((el,i)=>
        Array.from(el.getContext('2d').getImageData(i?1140:304,410,4,4).data).filter((_,j)=>j%4!==3))
    })
    for(const [i,x] of [304,1140].entries()){
      const patch=await fromFile.clone().extract({left:x,top:410,width:4,height:4}).removeAlpha().raw().toBuffer()
      assert.deepEqual([...patch],expected[i])
    }
    await exportWipe.delete()
    // Check a visible tooth and its buried root against the actual
    // illuminated pixels. Key controls must restore the exact wipe.
    const canvas=page.locator('#new'),mesh=page.locator('#meshes')
    await page.keyboard.press('i');await wait()
    assert.equal(await layout(),'inspect')
    // Both the iris and the lantern glow amber. Compare the highlighted
    // frame with its own unmarked pose to count only the inspection layer.
    const original=await canvas.evaluateHandle(el=>el.getContext('2d').getImageData(0,0,el.width,el.height).data)
    const colors=async (pick=false)=>canvas.evaluate((el,{original,pick})=>{
      const {width:w,height:h}=el,a=el.getContext('2d').getImageData(0,0,w,h).data
      const visible=j=>a[j]<165&&a[j+1]>=200&&a[j+2]>246&&original[j+2]<245
      let cyan=0,amber=0,best=Infinity,target
      for(let j=0;j<a.length;j+=4){
        if(visible(j)){
          cyan++
          // Aim inside the upper row instead of assuming the swimming
          // angler's teeth stay at a particular pixel after changes to its pose.
          if(pick&&visible(j-24)&&visible(j+24)&&visible(j-24*w)&&visible(j+24*w)){
            const u=(j/4%w+.5)/w,v=(Math.floor(j/4/w)+.5)/h
            const distance=(u-.46)**2+(v-.51)**2
            if(distance<best){best=distance;target={u,v}}
          }
        }
        if(a[j]>245&&a[j+1]>120&&a[j+2]<131&&original[j]<245)amber++
      }
      return pick?target:{cyan,amber}
    },{original,pick})
    await mesh.selectOption('fang');await wait()
    const target=await colors(true)
    assert.ok(target,'Fang surfaces are too small to inspect')
    await page.click('#clear');await wait()
    const rect=await canvas.boundingBox()
    await page.mouse.click(rect.x+target.u*rect.width,rect.y+target.v*rect.height)
    await wait()
    assert.equal(await mesh.inputValue(),'fang')
    assert.ok((await page.textContent('#part')).endsWith('of '+fangs+' · enamel · '+triangles+' triangles'))
    const one=await colors()
    assert.ok(one.cyan>300&&one.amber>100,JSON.stringify(one))
    await shot('mesh')
    const tooth=update?await capture():null
    const inspection=page.waitForEvent('download')
    await page.keyboard.press('p')
    const snapshot=await inspection
    assert.match(snapshot.suggestedFilename(),/v16 fang - \d+\.png$/)
    const sharp=require('sharp')
    const exported=await sharp(await snapshot.path()).removeAlpha().raw().toBuffer()
    const shown=Buffer.from(await canvas.evaluate(el=>el.toDataURL('image/png').split(',')[1]),'base64')
    const displayed=await sharp(shown).removeAlpha().raw().toBuffer()
    assert.ok(exported.equals(displayed),'Inspection PNG differs from selected fang and its buried root')
    await snapshot.delete()
    await page.click('#copies');await wait()
    assert.ok((await page.textContent('#part')).startsWith(fangs+' copies'))
    const many=await colors()
    assert.ok(many.cyan>one.cyan*2&&many.amber>one.amber*2,JSON.stringify({one,many}))
    await page.keyboard.press('i');await wait()
    assert.equal(await layout(),'wipe')
    assert.equal(await split.inputValue(),'38')
    assert.ok(await canvas.evaluate((el,original)=>{
      const data=el.getContext('2d').getImageData(0,0,el.width,el.height).data
      return data.length===original.length&&data.every((x,i)=>x===original[i])
    },original),'Exiting inspection must restore the exact unmarked pose')
    await original.dispose()
    await page.click('#next')
    assert.equal(await page.locator('#scrub').inputValue(),'1')
    await page.click('#play')
    await page.waitForFunction(()=>Math.abs(+document.querySelector('#scrub').value)>4)
    await page.click('#play')
    await page.click('#out');await page.click('#fit')
    assert.equal(await page.textContent('#fit'),'1×')
    await page.click('#reset')
    assert.equal(await page.textContent('#fit'),'3.61×')
    await page.click('#rate')
    assert.equal(await page.textContent('#rate'),'0.5×')
    await page.click('[data-mode=new]')
    assert.equal(await layout(),'new')
    const tap=async b=>{await page.evaluate(b=>press(b),b);await wait();await page.evaluate(()=>press(-1));await wait()}
    await tap(8);await tap(5)
    assert.equal(await page.locator('#arena').inputValue(),'0')
    await tap(13);await tap(0)
    assert.equal(await selected(),'bridge')
    await tap(8);await tap(1)
    assert.ok(await page.locator('#catalog').isHidden())
    await page.keyboard.press('Digit6')
    await tap(5)
    assert.equal(await selected(),'canal')
    await tap(13)
    assert.equal(await selected(),'rower')
    await tap(2)
    assert.equal(await layout(),'old')
    await page.keyboard.press('v')
    assert.equal(await layout(),'both')
    await page.keyboard.press('Digit8')
    assert.equal(await selected(),'gantry')
    await page.click(button('rescue'))
    await page.selectOption('#resolution','1280');await wait()
    await page.locator('#resolution').blur()
    await page.keyboard.press('r')
    assert.equal(await page.locator('#new').evaluate(el=>el.width),1280)
    const saving=page.waitForEvent('download')
    await page.click('#photo')
    const saved=await saving
    assert.match(saved.suggestedFilename(),/Orbital rescue.*v12-v16/)
    await saved.delete()
    const openMesh=async (id,key)=>{
      await page.goto(local+'#'+id+'/'+key);await wait()
      assert.equal(await selected(),id)
      assert.equal(await layout(),'inspect')
      assert.equal(await mesh.inputValue(),key)
      assert.equal(await page.textContent('#notice'),'')
    }
    await openMesh('pavone','trainVane')
    assert.ok((await page.textContent('#part')).startsWith(fan+' copies'))
    await shot('vanes')
    await openMesh('teeth','fang')
    assert.ok((await page.textContent('#part')).startsWith(fangs+' copies'))
    await page.click('#clear')
    assert.equal(await mesh.inputValue(),'')
    // A visitor is absent at this time. The menu should take the user
    // to the right clock and frame it without a manual pan.
    await mesh.selectOption('impeller');await wait()
    assert.equal(await selected(),'sub')
    assert.equal(await mesh.inputValue(),'impeller')
    assert.equal(await page.textContent('#fit'),'6×')
    await shot('hub')
    await openMesh('road','cabLight')
    assert.ok(+await page.locator('#scrub').inputValue()<0)
    await shot('cab-light')
    await openMesh('leviathan','krakenArmR1')
    await shot('arm')
    if(update){
      const sharp=require('sharp'),arm=await capture()
      const {width:w,height:h}=await sharp(tooth).metadata()
      await sharp({create:{width:2*w+6,height:h,channels:3,background:'#09091f'}})
        .composite([{input:tooth,left:0,top:0},{input:arm,left:w+6,top:0}])
        .webp({quality:94,effort:5}).toFile(path.join(docs,'attachments.webp'))
    }
    await mesh.selectOption('sucker');await wait()
    assert.match(await page.textContent('#part'),/256 copies/)
    await page.click('#locate');await wait()
    assert.match(page.url(),/#suckers\/sucker$/)
    await tap(1)
    assert.equal(await layout(),'both')
    await tap([2,6])
    assert.equal(await layout(),'inspect')
    await tap(0)
    assert.equal(await page.locator('#play').getAttribute('aria-label'),'Play')
    await tap(17)
    assert.equal(await layout(),'both')
    await tap(8);await tap(2)
    assert.equal(await page.textContent('#count'),partsCount(meshCount))
    await tap(5)
    assert.equal(await page.textContent('#count'),partsCount(counts[0]))
    await tap(1)
    await page.goto(local+'#rescue');await wait()
    console.log('Picking, visible and occluded surfaces, undo, deep links, extra poses and gamepad inspection passed.')
    for(const [width,height] of [[1280,720],[800,1000],[390,844],[320,680]]){
      await page.setViewportSize({width,height});await wait()
      const sizes=await page.evaluate(()=>{
        const [a,b]=[...document.querySelectorAll('.panel canvas')].map(q=>q.getBoundingClientRect())
        return [document.documentElement.scrollWidth,a.width/a.height,b.width/b.height]
      })
      assert.ok(sizes[0]<=width+1,JSON.stringify({width,sizes}))
      assert.ok(sizes.slice(1).every(n=>Math.abs(n-16/9)<.03),JSON.stringify(sizes))
      if(width!==320)await shot('size-'+width)
      await page.keyboard.press('i');await wait()
      await mesh.selectOption('tractor');await wait()
      assert.equal(await mesh.inputValue(),'tractor')
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      if(width===390)await shot('mesh-'+width)
      await page.keyboard.press('Escape');await wait()
      assert.equal(await layout(),'both')
      if(width<400){
        await page.click('#find')
        assert.ok(await page.locator('#catalog').evaluate(d=>d.scrollWidth<=d.clientWidth+1))
        await page.selectOption('#arena','5')
        if(width===390)await shot('catalog-'+width)
        await page.click('#components')
        assert.equal(await hits.count(),counts[5])
        assert.ok(await page.locator('#catalog').evaluate(d=>d.scrollWidth<=d.clientWidth+1))
        if(width===390)await shot('parts-'+width)
        await page.locator('#catalog form button').click()
        assert.ok(await page.locator('#catalog').isHidden())
        await page.click('#keys')
        await page.locator('#help form button').click()
        assert.ok(await page.locator('#help').isHidden())
      }
    }
    console.log('Search, stage filters, matching parts, keyboard, controller and mobile list passed.')
    if(portable){
      page.off('request',monitor)
      assert.deepEqual([...requests],[local])
      const resources=await page.evaluate(()=>[document.fonts.check('18px ImpactFace'),
        document.fonts.check('14px Tech'),document.querySelector('header img').naturalWidth>0])
      assert.ok(resources.every(Boolean))
      console.log('Portable comparison used only the offline HTML.')
      await page.context().setOffline(false)
    }
    await page.addInitScript(()=>{
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>{throw new DOMException('Permission denied','SecurityError')}})
    })
    await page.goto('http://127.0.0.1:'+server.address().port+'/demos/models.html#fox')
    await ready()
    assert.equal(await selected(),'fox')
    await page.goto(page.url().split('#')[0]+'#angler/list');await wait()
    assert.equal(await hits.count(),counts[5])
    await page.keyboard.press('Escape');await wait()
    await page.click('#keys')
    assert.ok(await page.locator('#help').isVisible())
    await page.locator('#help form button').click()
    assert.ok(await page.locator('#help').isHidden())
    assert.deepEqual(errors,[])
    console.log('Verified local files and HTTP, stacked and wide layouts, synchronized frame controls, split, export and simulated standard gamepad.')
  }finally{server.close();await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
