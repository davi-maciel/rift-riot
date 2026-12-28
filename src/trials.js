'use strict'
;((R)=>{
  const {B,fighters,moves}=R
  // Resolve each step to a full input sequence. The last frame is the
  // original cancel point. Roll the directions during the preceding hit.
  const common={
    lp:[B.lp,'J'],mp:[B.lp,'J'],lk:[B.lk,'K'],hp:[B.hp,'U'],hk:[B.hk,'I'],
    clp:[B.down|B.lp,'S+J'],clk:[B.down|B.lk,'S+K'],chp:[B.down|B.hp,'S+U'],
    up:[B.up,'W'],dash:[B.dash,'Space'],
    alp:[B.lp,'J'],alk:[B.lk,'K'],ahp:[B.hp,'U'],ahk:[B.hk,'I'],
    trinity:[B.down|B.hyper,'S+O'],relay:[B.down|B.a1,'S+Q']
  }
  const base=[
    ['First chain','lp lk hp hk',[1,9,19,37]],
    ['Low opening','clk hp hk',[1,15,32]],
    ['Hyper cancel','lp lk hp hyper',[1,9,19,33]],
    ['Air chase','lp lk chp up alp alk ahp ahk',[1,9,19,34,39,48,57,68]],
    ['Sky finish','lp lk chp up alp alk ahp hyper',[1,9,19,34,39,48,57,68]],
    ['Rush cancel','hp dash lp lk hp hk',[1,10,18,27,37,52]]
  ]
  const signatures=[
    [['lp lk cmd forward',[1,9,19,37]],['clk hp hk down hyper',[1,14,29,45,62]]],
    [['clk cmd back',[1,14,30]],['lp mp forward hyper',[1,9,17,33]]],
    [['lk cmd hk down',[1,9,36,54]],['lp lk hp forward hyper',[1,9,19,34,50]]],
    [['lp lk cmd hk',[1,9,19,43]],['lp mp lk hp forward hyper',[1,9,17,27,41,57]]],
    [['clp lk cmd forward',[1,9,19,38]],['clk hp down hyper',[1,15,31,54]]],
    [['clk cmd down',[1,13,35]],['lp lk hp neutral hyper',[1,9,19,34,56]]],
    [['lp lk cmd back',[1,9,19,39]],['lk hp neutral hyper',[1,12,28,52]]],
    [['lp lk cmd up alp alk ahp ahk',[1,9,19,36,41,50,59,70]],['clk hp forward hyper',[1,14,30,55]]]
  ]
  const team=[
    ['Hyper relay','lp lk hp hyper relay',[1,9,19,33,91]],
    ['Team finish','lp lk hp trinity',[1,9,19,33]]
  ]
  const trials=fighters.map(f=>{
    const keys={...common,
      cmd:[B.right|B.hp,'D+U',f.command],hyper:[B.hyper,'O',f.hyper],
      neutral:[B.skill,'L',f.skills[0]],forward:[B.right|B.skill,'D+L',f.skills[1]],
      down:[B.down|B.skill,'S+L',f.skills[2]],back:[B.left|B.skill,'A+L',f.skills[3]]
    }
    const unique=signatures[f.id].map((seq,i)=>[moves[i?f.hyper:f.command].name,...seq])
    return [...base,...unique,...team].map(([name,path,times],index)=>{
      const steps=path.split(' ').map((key,j)=>{
        const [buttons,label,id=key]=keys[key]
        const code=R.motionById[id]
        const inputs=code?R.motionSequence(code):[id==='trinity'?B.down|B.a1|B.a2:buttons]
        return {buttons:inputs.at(-1),quick:buttons,label,id,code,inputs,at:times[j]}
      })
      const inputs=Object.fromEntries(steps.flatMap(s=>s.inputs.map((b,i)=>[s.at-s.inputs.length+1+i,b])))
      return {index,name,steps,inputs,key:f.id+'-'+index}
    })
  })
  // Require a single unbroken combo and real contacts. Movement between
  // attacks is checked separately because it does not generate a hit.
  function progress(t,lesson){
    let n=0,i=0
    if(!t.comboTime)return 0
    for(const {id} of lesson.steps){
      if(id==='up'){
        if(!t.units[0].y&&t.route.length<=i)break
      }else if(id==='dash'){
        if(!t.resetUsed&&t.route.length<=i)break
      }else if(id==='relay'){
        if(!t.route[i]||t.route[i]===fighters[t.lead].hyper||moves[t.route[i]].cost!==1)break
      }else if(t.route[i++]!==id)break
      n++
    }
    return n
  }
  Object.assign(R,{trials,progress})
})(globalThis.Riot)
