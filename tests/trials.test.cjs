const {test}=require('node:test')
const assert=require('node:assert/strict')
for(const file of ['data','engine','trials'])require('../src/'+file+'.js')
const {Match,B,trials,progress,fighters}=Riot
function training(id,sidekick,defender){
  const spare=(id+1)%8
  const m=new Match({training:true,p1:[id,sidekick,spare===sidekick?(id+2)%8:spare],
    p2:[defender,(defender+1)%8,(defender+2)%8]})
  m.point(0).x=440;m.point(1).x=520
  return m
}
test('all ten lesson recordings connect against all fighters and with every relay partner',()=>{
  let checks=0
  for(const f of fighters)for(const rival of fighters)for(const lesson of trials[f.id]){
    const partners=lesson.name==='Hyper relay'?fighters.filter(p=>p!==f):[fighters[(f.id+1)%8]]
    for(const partner of partners){
      const m=training(f.id,partner.id,rival.id),t=m.teams[0]
      let passed=false
      for(let i=0;i<=lesson.steps.at(-1).at+150;i++){
        m.step(lesson.inputs[i]||0)
        if(t.combo&&progress(t,lesson)===lesson.steps.length){passed=true;break}
      }
      assert.ok(passed,[f.name,partner.name,rival.name,lesson.name,t.route.join(' ')].join(' / '))
      checks++
    }
  }
  assert.equal(checks,1024)
})
test('a long flurry or a whiff does not advance a challenge by itself',()=>{
  const m=training(0,2,4),t=m.teams[0]
  const relay=trials[0][8]
  for(let i=0;i<150;i++)m.step(i<90?relay.inputs[i]||0:0)
  assert.ok(t.best>10)
  assert.equal(progress(t,relay),4)
  assert.equal(t.route.length,4)
  const g=training(0,3,7)
  g.point(0).x=109
  g.step(B.hp)
  for(let i=0;i<50;i++)g.step()
  assert.deepEqual(g.teams[0].route,[])
})
test('a standing command normal retains a standing hurtbox and slides stay low',()=>{
  const m=training(0,3,1)
  m.step(B.hp|B.right,B.hp|B.left)
  assert.equal(m.point(0).crouch,false)
  assert.equal(m.point(1).crouch,true)
})
