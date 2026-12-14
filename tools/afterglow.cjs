// The same interactive edit as the light desk. A rolling wipe introduces
// each location, with labels confined to the top of the frame.
for(const name of ['data','engine','trials','cues'])require('../src/'+name+'.js')
require('../demos/light-replay.js')
const {frames,chart}=Riot.lightReplay
function install({frames}){
  const {lightReplay:{replay,draw},ink,gold,cream,pink,aqua}=Riot
  const a=game,p=a.paint,c=p.c,events=window.events=[]
  const plate=document.createElement('canvas')
  plate.width=c.canvas.width;plate.height=c.canvas.height
  const base=plate.getContext('2d',{alpha:false})
  let at=0
  a.sound.emit=e=>events.push([at/60,e])
  const seek=replay(a,t=>{a.tick=at=t})
  const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
  function title(id,u){
    const meta=Riot.stages[id],opacity=ease((1-u)*6)
    c.save();c.globalAlpha=opacity;c.translate((opacity-1)*68,0)
    p.bar(-24,12,252,43,ink+'e6',11)
    p.bar(221,12,4,43,meta.tint,11)
    p.bar(228,12,1.6,43,cream,11)
    p.bar(-24,12,79,43,gold,11)
    p.big('0'+(id+1),25,34,25,ink,'center')
    p.big(meta.name,66,30,21,cream,'left',0,146)
    p.label(meta.track,63,47,8.2,meta.tint,'left')
    c.restore()
  }
  function reveal(frame,state,u){
    // Hold the centre for a moment, then finish the move just as the
    // opening attack lands. Same geometry, seed, poses and camera on both.
    const edge=700-380*ease((u-.052)/.26)-380*ease((u-.53)/.3)
    if(edge> -39){
      draw(p,frame,state,'classic')
      base.drawImage(c.canvas,0,0)
    }
    draw(p,frame,state,'gpu')
    if(edge> -39){
      c.save()
      c.beginPath();c.moveTo(0,0);c.lineTo(edge+38,0)
      c.lineTo(edge-38,360);c.lineTo(0,360);c.closePath();c.clip()
      c.drawImage(plate,0,0,640,360)
      c.restore()
      p.bar(edge-39,0,1.5,360,cream,76)
      p.bar(edge-37.5,0,1.5,360,aqua,76)
    }
    title(state.shot.stage,u)
    c.save()
    if(edge>36){
      c.globalAlpha=ease((edge-36)/93)
      p.bar(-18,326,98,23,gold,6);p.big('Base',37,338,14,ink,'center')
    }
    c.globalAlpha=ease((585-edge)/100)*ease((1-u)*7)
    p.bar(551,326,110,23,aqua,6);p.big('Cinema',596,338,14,ink,'center')
    c.restore()
  }
  window.capture=(frame,audioOnly=false)=>{
    const state=seek(frame,audioOnly)
    if(audioOnly)return
    const {cut,shot}=state
    if(!cut.i)reveal(frame,state,(frame-cut.at)/(cut.end-cut.at))
    else draw(p,frame,state,'gpu')
    if(!state.g.cinema){
      c.save();c.globalAlpha=.83;c.drawImage(p.img.logo,566,6,66,44);c.restore()
    }
    const n=frame<shot.start+6?frame-shot.start:frame-shot.end
    if(n>=-5&&n<6&&frame>5&&frame<frames-6){
      const x=-25+n*143
      p.bar(x-29,0,651,360,pink,94);p.bar(x-16,0,666,360,ink,94)
      p.bar(x+614,0,42,360,gold,94);p.bar(x+662,0,9,360,cream,94)
    }
    if(frame<9||frame>=frames-35)p.rect(0,0,640,360,'rgba(4,3,20,'+(frame<9?ease(1-frame/9):ease((frame-frames+36)/35))+')')
    return c.canvas.toDataURL('image/jpeg',.981).split(',')[1]
  }
}
module.exports={frames,clips:()=>chart.sections,install}
