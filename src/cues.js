'use strict'
;((R)=>{
  // Cue direction is independent of the renderer, the browser clock and the
  // match RNG. Given the same events, a replay gets the same performances.
  const variants={hit:6,kick:5,heavy:6,heavykick:5,flurry:6,guard:4,swing:5,swingHeavy:4,
    dash:3,jump:3,land:3,tag:2,crash:4,step:4}
  const gains={
    cursor:-12,back:-8,select:-8,pick:-8,deny:-9,pause:-9,resume:-10,
    step:-22,swing:-14,swingHeavy:-11,jump:-10,dash:-9,land:-12,tag:-7,assist:-9,
    guard:-7,clash:-5,reflect:-4,armor:-6,burst:-4,push:-5,cancel:-6,wall:-4,
    hit:-5.4,kick:-5.2,heavy:-2.1,heavykick:-2.1,flurry:-10.1,crash:-1.3,
    spike:-2.6,snap:-3,launcher:-2.75,throw:-2.7,shot:-9,beam:-9,
    hyper:-6.3,team:-6,ko:-3,down:-5,ready:-9,fight:-5.2,versus:-6.5,lose:-7,win:-7
  }
  const busNames={music:'Music',effects:'Effects',fighters:'Fighters',announcer:'Announcer',ambience:'Arena ambience'}
  const tracks=[
    ['title','Rift Riot!','Title',116,16],
    ['menu','Light the City Up','Team select',116,32],
    ['0','Westbound at Six','Sunset Line',126,48],
    ['1','Lanterns in the Rain','Moonfall',109,40],
    ['2','Overtime on Ninth','Neon Ward',162,64],
    ['3','Cascada!','Titan Falls',152,56],
    ['4','A Mile Above','Cloud Express',136,48],
    ['5','Down in Blue','Hadal Lift',114,40],
    ['6','Redline Boogie','Midnight Masque',144,48],
    ['7','Slingshot','Orbit Break',174,64],
    ['win','Take It Higher','Victory',116,16],
    ['loss','One More Credit','Continue',92,12]
  ].map(([id,title,scene,bpm,bars])=>({id,title,scene,bpm,duration:240*bars/bpm}))
  const cast=R.fighters.map(f=>f.name.toLowerCase())
  const impactful=new Set(['hit','kick','heavy','heavykick','crash','spike','throw','snap','launcher','flurry'])
  // The named calls belong to the original moves. Each added move gets a
  // performance from that fighter's own recording, fitted to the action.
  const calls={
    meteor:'throw',caldera:'intro',cinder:'cast',tail:'break',comet:'rush',
    prism:'intro',mirror:'rush',lance:'assist',sleet:'cast',flutter:'tag',
    rail:'intro',anvil:'throw',exhaust:'break',hook:'assist',booster:'rush',
    anthem:'pick',encore:'last',cymbal:'cast',sub:'throw',solo:'assist',
    pack:'pick',summit:'throw',tusk:'cast',stalk:'rush',tremor:'break',
    dragon:'intro',lotus:'pick',needles:'rush',shoji:'break',feather:'throw',
    reaper:'rush',gate:'last',snag:'throw',omen:'tag',snare:'break',
    pinball:'intro',bubble:'throw',tongue:'assist',spring:'rush',pond:'cast'
  }
  const hyperCuts={}
  for(const f of R.fighters)for(const id of f.hypers){
    const strike='strike_'+id,finish='finish_'+id
    const contacts=[strike]
    if(id!=='summit'){
      contacts.push(strike+'2',strike+'3')
      variants[strike]=contacts.length
    }
    impactful.add(strike);impactful.add(finish)
    hyperCuts[id]=['start_'+id,'move_'+id,...contacts,finish]
  }
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
  class CueSheet{
    constructor(){
      this.seed=1431;this.last={};this.next={};this.voices={};this.recent={};this.lastContact=-1;this.called={}
    }
    roll(){
      this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0
      return this.seed/4294967296
    }
    take(key,n,first=false){
      let i=Math.floor(this.roll()*n)+1
      if(i===this.last[key])i=i%n+1
      this.last[key]=i
      return key+(i===1&&!first?'':i)
    }
    available(key,t,hold){
      if((this.next[key]??-1)>t)return false
      this.next[key]=t+hold
      return true
    }
    cues(e,t){
      const out=[],type=e.type,side=e.side??0,name=cast[e.id],body='side'+side
      // Separation follows the camera. Keep both players legible over one
      // speaker and the announcer dead center, even at the edge of the stage.
      const x=clamp(e.pan??0,-1,1)
      const pan=x*.62
      const fx=(key,gain=gains[key],rate=1,p=pan,delay=0)=>{
        const plain=key
        if(variants[key]){
          key=this.take(key,variants[key])
          rate*=.951+this.roll()*.098
        }
        if(impactful.has(plain)){
          if(t-this.lastContact<.035)gain-=5
          if(e.fatal)gain-=2.1
          this.lastContact=t
        }
        out.push({bank:'effects',bus:'effects',key,at:t+delay,gain,rate,pan:p})
      }
      // Slots only arbitrate speech. A super can displace an exertion, but
      // neither a hit nor an assist can interrupt the name of the super.
      const voice=(key,priority,level,options={})=>{
        const ann=key.startsWith('ann.'),slot=options.slot||(ann?'ann':body)
        const busy=this.voices[slot]
        const at=t+(options.delay||0)
        const length=R.banks.voices[key]?.[1]
        if(!length)throw Error('Missing voice '+key)
        if(busy&&at<busy.end-.03){
          if(priority<busy.priority||priority===busy.priority&&priority<5)return
        }
        if(!options.force){
          // Give the first clear phrase space to finish. Assistant move calls
          // and short efforts still use the dedicated impact sounds.
          if(!ann&&priority<=4&&at<(this.next.spoken??-1)-.092)return
          if(ann&&priority<=2&&at<(this.next.spoken??-1)-.11)return
          if((this.recent[key]??-10)+(.28+(priority>=5?0:.79))>t)return
          if(!ann&&priority<4&&(this.next.chatter??-1)>t)return
          if(!ann&&priority<3&&(this.voices.ann?.end??-1)>t)return
          if(ann&&priority<=2&&(this.next.commentary??-1)>t)return
        }
        const rate=options.rate||1
        this.voices[slot]={priority,end:at+length/rate}
        this.recent[key]=t
        if(priority>=3||ann)this.next.spoken=at+length/rate
        if(!ann&&priority>=2)this.next.chatter=at+Math.min(.79,length*.72)
        if(priority>=4&&!ann)this.next.commentary=at+length*.82
        if(ann&&priority>2)this.next.chatter=at+length*.68
        const trim=key.startsWith('hex.')||key.startsWith('rook.')?1.25:0
        out.push({bank:'voices',bus:ann?'announcer':'fighters',key,slot,at,
          gain:level+trim,rate,pan:options.pan??(ann?0:x*.46),
          duck:options.duck??(priority>=5?2.9:priority>1?1.65:0)})
      }
      const speak=(id,priority,gain,opts)=>voice(name+'.'+id,priority,gain,opts)
      const ann=(key,gain=0,delay=.025,priority=7)=>voice('ann.'+key,priority,gain,{delay,force:priority>=5})
      // Contacts arrive from the simulation, independently of the release.
      // A blocked or interrupted hyper never plays its finishing blow.
      if(hyperCuts[e.move]&&impactful.has(type)){
        const last=e.last??(type==='crash'),hit=e.hit||1
        const key=(last?'finish_':'strike_')+e.move
        // A single swing can reach the opposing point and both assists. Do
        // not stack three phase-locked copies on the same simulation tick.
        if(!this.available(key+side,t,.025))return out
        const gain=last?-3.8:hit%4===1?-10.65:-13.1
        const rate=last?1:.933+.042*(hit%4)
        fx(key,gain-(e.team?3.5:0),rate,pan*(last?.49:.88))
        return out
      }
      switch(type){
        case 'encore':
        case 'arrival':
        case 'sighting':{
          const arrived=type==='arrival',id=e.stage
          const key=(arrived?'route':type==='encore'?'encore':'visit')+id
          // These are environmental events. Even a hyper-triggered encounter
          // belongs on the ambience fader, away from voices and impact slots.
          const gain=arrived?[-16,-17,-17,-14,-15,-14,-14,-10][id]
            :type==='encore'?[-19,-16,-17,-15,-14,-14,-10.5,-13][id]
            :id===6?-14:-17.5
          out.push({bank:'effects',bus:'ambience',key,slot:type,at:t,gain,rate:1,pan:0})
          break
        }
        case 'preview':{
          if(e.bank==='effects'){
            out.push({bank:'effects',bus:'effects',key:e.key,slot:'audition',at:t,gain:e.gain??-4,rate:1,pan:e.pan||0})
          }else voice(e.key,10,0,{slot:'audition',force:true,pan:0})
          break
        }
        case 'title':ann('title',.38,.04);break
        case 'draft':ann('select',.3,.012);break
        case 'pick':
          fx('pick',-8,.955+(e.size||1)*.052)
          if(name)speak('pick',7,-.12,{slot:'ann',force:true,delay:.036,duck:4.5})
          break
        case 'versus':
          fx('versus')
          if(e.intro&&name)speak('intro',7,.35,{slot:'ann',force:true,delay:.125})
          else ann('versus',0,.13)
          break
        case 'ready':case 'fight':
          fx(type);ann(type,.7,.01);break
        case 'tag':case 'assist':
          fx(type)
          if(!e.relay&&name){
            if(e.last)speak('last',5,.41,{delay:.057,force:true})
            else if(type==='tag'&&!e.incoming&&this.roll()<.17&&this.available('tag',t,12))ann('tag',-.68,.02,2)
            else speak(type,3,-1.55,{delay:.044})
          }
          break
        case 'attack':{
          const m=R.moves[e.move]
          if(m.cost){
            speak(m.id==='trinity'?'team':calls[e.move]||e.move,6,.94,{force:true,delay:.049,duck:3.7})
          }else if(m.style||m.id.startsWith('cmd')){
            if(this.available('call'+side,t,.53)){
              const id=name+'.'+m.id
              // Use the short bark on repeated casts, then return to the name.
              const repeat=t-(this.called[id]??-20)<8
              let line=calls[m.id]||m.id
              if(repeat)line=calls[m.id]?this.take('atk',5,true):m.projectile?'cast':m.throw?'throw':'rush'
              speak(line,4,-.76,{rate:1.012,delay:.007})
              if(out.length)this.called[id]=repeat?-20:t
            }
          }else if(m.throw){
            speak('throw',3,-1.38,{delay:.038})
          }else if(!m.snap&&this.available('effort'+side,t,m.rank<3?.39:.36)){
            if(m.rank<3&&this.roll()<.37)break
            speak(this.take('atk',5,true),1,m.rank<3?-5.85:-3.8,{rate:.972+this.roll()*.08})
          }
          break
        }
        case 'technique':{
          const m=R.moves[e.move],volley=e.volley||0
          // These two releases already contain the whole spray. Keep the
          // separate projectiles but avoid playing 3–4 sprays at once.
          if(volley&&(m.id==='cinder'||m.id==='needles'))break
          const gain=e.group?-10.8:m.cost?-6.32:m.rank<5?-7.85:-6.23
          fx('move_'+e.move,gain-(volley?5:0)+(e.heavy?.6:0),(e.heavy?.893:1)+volley*.046,pan*(m.cost?.47:.9))
          break
        }
        case 'hurt':
          if(this.available('hurt'+side,t,e.rapid?.62:.42)){
            if(!e.heavy&&this.roll()<.4)break
            speak(this.take('hurt',3,true),1,(e.point?-4.4:-7.5)-(e.rapid?1.9:0),{delay:.041,rate:.966+this.roll()*.088})
          }
          break
        case 'defeated':speak('ko',8,-1.84,{delay:.018,force:true,duck:3});break
        case 'burst':case 'push':case 'reflect':
          fx(type)
          if(this.available('escape'+side,t,3.6))speak('break',4,-1.06,{delay:.031})
          break
        case 'danger':
          if(this.available('danger',t,16))ann('danger',-.68,.09,2)
          break
        case 'combo':{
          const tier=e.count>=15?4:e.count>=10?3:e.count>=6?2:1
          if(this.available('combo',t,e.training?11:5.3)){
            const key='combo'+tier
            let take=key
            if(e.air&&this.available('aerial',t,14))take='air'
            else if(this.last.commentary===key)take=['','great','wild','amazing','amazing'][tier]
            ann(take,-1.48,.085,2)
            if(out.length)this.last.commentary=take
          }
          break
        }
        case 'down':case 'ko':
          fx(type)
          ann(e.time?'time':type,.83,type==='ko'?.27:.255,8)
          if(type==='ko'&&(e.perfect||e.hyperFinish))
            voice(e.perfect?'ann.perfect':'ann.finish',8,.26,{delay:1.37,slot:'finish',force:true})
          break
        case 'result':{
          fx(e.win?'win':'lose')
          const call=e.draw?'draw':e.local?'p'+(side+1):e.arcade?'arcade':e.win?'win':'lose'
          // The result sting hits on the cut. Let a long "Hyper finish!"
          // resolve before the verdict, then hand the mic to the winner.
          const delay=Math.max(.064,(this.voices.finish?.end??-1)-t+.104)
          ann(call,.64,delay)
          if(!e.draw&&name)speak('win',8,-.15,{delay:delay+R.banks.voices['ann.'+call][1]+.166,force:true,pan:0})
          break
        }
        case 'hyper':
          // A v15 replay can still emit the original event with no move ID.
          if(hyperCuts[e.move])fx('start_'+e.move,-7.31,1,pan*.42)
          else fx('hyper',gains.hyper,1,pan*.42)
          break
        case 'team':fx('team',gains.team,1,pan*.42);break
        case 'jump':fx(type,e.high?-8.2:-10.4,e.high?.90:e.air?1.1:1);break
        case 'dash':fx(type,gains.dash,e.air?1.08:1);break
        case 'step':if(this.available('walk'+side,t,.12))fx('step');break
        case 'land':fx(type,e.hard?-6.1:-12.3,e.hard?.92:1.02);break
        case 'guard':fx(type,e.rapid?-10.5:e.heavy?-6.3:-7.35,e.heavy?.956:1.035);break
        case 'swing':case 'swingHeavy':fx(type,gains[type],e.kick?.925:1.025);break
        default:
          if(gains[type]!==undefined)fx(type,gains[type]-(type==='flurry'&&e.hit%3===2?1.85:0),
            type==='flurry'?.87+(e.hit%5)*.055:1)
      }
      return out
    }
  }
  Object.assign(R,{CueSheet,tracks,busNames,variants,gains,hyperCuts})
})(globalThis.Riot)
