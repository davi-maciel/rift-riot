// Reproduce a wall super jump without letting new animation frames mask
// a camera error. SHOTS writes matched launch, apex and recovery views.
const {mkdirSync,writeFileSync}=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const {once}=require('node:events')
const open=require('./browser.cjs'),serve=require('./serve.cjs')
const opt=k=>process.argv.includes('--'+k)
const out=process.env.SHOTS
async function check(){
  const server=opt('portable')?null:serve(0)
  let browser
  try{
    if(server)await once(server,'listening')
    const base=server?'http://127.0.0.1:'+server.address().port+'/'+(opt('site')?'build/site/':''):
      pathToFileURL(resolve(__dirname,'../Rift Riot.html')).href
    const run=await open(base+'#capture'),page=run.page
    browser=run.browser
    await page.waitForFunction(()=>window.game)
    if(out)mkdirSync(out,{recursive:true})
    for(let stage=0;stage<8;stage++){
      const {name,shots,markers,drift,sheet}=await page.evaluate(({stage,mode,save,full})=>{
        const {Match,B,viewStage,stages,crossing,Sets:S}=Riot
        const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
        const name=stages[stage].name,p=new Riot.Paint(c,game.paint.img)
        p.renderer=mode
        c.canvas.width=1280;c.canvas.height=720
        let shots=0,markers=0,drift=0
        const grid=save?document.createElement('canvas'):null
        if(grid){grid.width=1920;grid.height=1080}
        for(const side of [-1,0,1])for(const high of [false,true])for(const low of [false,true]){
          p.lowFX=low
          const g=new Match({stage,skip:true,p1:[2,1,0]})
          g.point(0).x=416+330*side;g.point(1).x=544+330*side
          for(let i=-128;i<0;i++)g.step(high&&i>=-3?B.down:0)
          // At 2s the two lane lamps are clear of police vehicles, the
          // blackout and the late TV. Sample other phases on alternate runs.
          const lamps=stage===2&&high
          const t=lamps?2:[2,crossing[stage],56][side+1]
          const scene=viewStage(stage,t,t,-1,true)
          const draw=()=>{p.begin(scene.tick);p.backdrop(scene);p.world.front()}
          scene.camera=g.camera
          // Warm the broadcast atlas and canvas before measuring. Chrome
          // can switch rasterizers on its first live video texture.
          draw()
          let before,apex=false
          for(let i=0;i<=150;i++){
            if(i)g.step(i===1?B.up:0)
            const turn=!apex&&g.point(0).y>0&&g.point(0).vy<=0
            if(turn){
              if(high&&g.camera.zoom>.75)throw Error('Missing super jump on '+name)
              apex=true
            }
            const cell=!i?0:turn?1:i===150?2:-1
            if(cell<0&&!full)continue
            draw()
            const w=p.world
            if(mode==='gpu'&&(w.fallback||w.basic||!w.gpu?.stats.cinema||w.gpu.gl.getError()))throw Error('WebGL failed on '+name)
            shots++
            if(lamps)for(const d of [-1,1]){
              const k=1+601/S.focal
              const x=Math.round(2*(320+(d*213-.83*w.pan)/k))
              const y=Math.round(2*(S.axis+(304+g.camera.y-21-S.axis)/k))
              const rgb=c.getImageData(x-5,y-5,11,11).data
              let strongest=0
              for(let j=0;j<rgb.length;j+=4){
                const r=rgb[j],v=rgb[j+1],b=rgb[j+2]
                strongest=Math.max(strongest,d<0?r-v:Math.min(v,b)-r)
              }
              if(strongest<90)throw Error('Neon Ward lane lamp '+d+' drifted at '+[side,i,low,x,y,strongest])
              markers++
            }
            if(!i||i===150){
              const pixels=c.getImageData(0,0,1280,720).data
              if(before){
                let sum=0
                for(let j=0;j<pixels.length;j+=4)for(let v=0;v<3;v++)sum+=Math.abs(before[j+v]-pixels[j+v])
                drift=Math.max(drift,sum/(1280*720*3))
              }else before=pixels
            }
            if(grid&&high&&!low&&cell>=0)grid.getContext('2d').drawImage(c.canvas,640*cell,360*(side+1),640,360)
          }
          if(!apex||g.point(0).y!==0)throw Error('Incomplete jump on '+name)
        }
        if(drift>.25)throw Error(name+' failed to recover after landing, mean channel shift '+drift)
        return {name,shots,markers,drift,sheet:grid?.toDataURL('image/png').split(',')[1]}
      },{stage,mode:opt('vector')?'vector':'gpu',save:!!out,full:opt('full')})
      if(out)writeFileSync(resolve(out,'jump-'+stage+'.png'),Buffer.from(sheet,'base64'))
      console.log(name,shots+' frames',drift.toFixed(4)+' mean channel shift on recovery',markers?markers+' lane probes':'')
    }
  }finally{
    await browser?.close()
    server?.close()
  }
}
check().catch(e=>{console.error(e);process.exitCode=1})
