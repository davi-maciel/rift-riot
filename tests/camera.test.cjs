const {test}=require('node:test')
const assert=require('node:assert/strict')
require('../src/data.js')
require('../src/engine.js')
require('../src/paint.js')
require('../src/world.js')
const {Match,fighters,B,pose,width,World}=Riot

// A camera move must never shift horizontal parallax just because the lens
// is widening to frame a jumping character near either wall.
for(const jump of ['normal','super','double','late double']){
  test(jump+' jumps keep the background track steady and clear the HUD',()=>{
    for(const {id,name,scale} of fighters){
      for(const center of [150,480,810]){
        const g=new Match({training:true,p1:[id,(id+1)%8,(id+2)%8]})
        g.point(0).x=center-64;g.point(1).x=center+64
        for(let i=0;i<120;i++)g.step()
        const track=g.camera.track
        let lift=0,zoom=1,altitude=0
        for(let i=-3;i<170;i++){
          const again=jump==='double'?16:jump==='late double'?37:-4
          g.step(i<0&&jump!=='normal'?B.down:i===0||i===again?B.up:0)
          const cam=g.camera,f=g.point(0),half=320/cam.zoom
          assert.ok(Math.abs(cam.track-track)<1e-6,name)
          assert.ok(cam.x>=half-1e-6&&cam.x<=width-half+1e-6)
          assert.ok(cam.zoom>=640/width&&cam.zoom<=1)
          assert.ok(Math.abs(lift-cam.y)<=1.601)
          assert.ok(Math.abs(zoom-cam.zoom)<.025)
          if(jump==='normal')assert.ok(cam.zoom>.95)
          if(f.y){
            const h={5:136,6:119,27:116}[pose(f,g)]
            const top=304+cam.y-cam.zoom*(f.y+h*scale)
            assert.ok(top>=63,name+' '+i+' top '+top)
          }
          if(f.y>altitude)assert.ok(cam.y>=lift-1e-6,'lift reversed on ascent')
          lift=cam.y;zoom=cam.zoom;altitude=f.y
        }
        assert.ok(lift<.001&&1-zoom<.001&&altitude===0)
      }
    }
  })
}
test('the fighting plane and its landmarks use one scale around the foot line',()=>{
  const world=new World({})
  for(const zoom of [2/3,.747,.91,1])for(const anchor of [377,390,382,358]){
    const y=317,left=327
    world.floor={left,y,zoom}
    const m=world.landMap(anchor)
    assert.equal(m.X(436),left)
    assert.equal(m.Y(anchor),y)
    assert.ok(Math.abs(m.w/988-m.h/436)<1e-8)
    for(const delta of [-27,30]){
      assert.ok(Math.abs(m.Y(anchor+delta)-y-delta*zoom)<1e-8)
    }
  }
})
test('walking still pans and near scenery moves faster than the skyline',()=>{
  const world=new World({}),g=new Match({training:true})
  const x=depth=>{world.pan=g.camera.track-480;return world.map(840,depth).X(200)}
  const far=x(.14),near=x(.75)
  for(let i=0;i<30;i++)g.step(B.right,B.right)
  assert.ok(g.camera.track>545)
  assert.ok(far-x(.14)>0&&near-x(.75)>far-x(.14))
})
