// Publish the move list from the exact same data as the input reader.
'use strict'
const fs=require('node:fs'),path=require('node:path')
require('../src/data.js')
const {fighters,moves,heavies,motionById}=Riot

const notes={
  flare:'Send a fireball down the lane.',burn:'Carry a short chain forward.',rise:'Climb through a jump-in.',
  recoil:'Draw a swing with a step back, then dash in.',cinder:'Fan three embers over an approach.',
  tail:'Catch low on either side and force a bounce.',comet:'Dive from a jump. Stand to guard it.',
  nova:'A horizontal fire stream. Jump the line early.',meteor:'A high meteor volley tracks between falls. Stand to guard it.',
  caldera:'A low eruption along the floor. Guard low or leave the ground.',
  ice:'A two-hit disc covers Nyx’s approach.',glide:'Slide below a standing guard.',
  geyser:'Freeze a nearby rival in a vertical burst.',blink:'Cross through the opponent to switch sides.',
  lance:'Intercept a jump with a rising crescent.',sleet:'Freeze from farther out with a low shot.',
  flutter:'Charge while blocking, then cut through the rival.',
  zero:'Dash through the target in a flurry of ice.',prism:'Beams alternate between low and high lanes every ten ticks.',
  mirror:'Catch a normal or special strike during startup to shatter the mirrors across the screen. A miss covers only close range.',
  rocket:'Walk in behind a two-hit projectile.',armor:'Armor through a hit and send the rival toward the wall.',
  quake:'An armored low shock at ground level.',press:'Grab a nearby blocker.',
  exhaust:'An armored vent above Brass.',hook:'Pull a standing rival out of midrange.',
  booster:'Charge low, then rise with armor.',
  piston:'Armored close-range piston barrage.',rail:'An armored locomotive rush. Jump clear or wait for the engine to pass.',
  anvil:'A high press aimed at the rival’s position. Move before it drops.',
  ring:'A wave can catch the rival on its return.',spin:'Keep pressure close with a spinning advance.',
  wheel:'Challenge a jump with a rising kick.',flip:'Hop over a low guard and spike downward.',
  cymbal:'A bouncing disc hits twice.',sub:'Launch a rival from below at range.',
  solo:'A three-hit low sweep on both sides.',
  tempo:'A moving spin with speakers on both sides.',anthem:'Sound travels outward from Zuri and sends opponents into the wall.',
  encore:'A pair of masks follows the target in short steps. Dash outside their reach.',
  claw:'Send a short-lived claw wave.',fang:'A high pounce over a crouching rival.',roar:'Burst upward from the ground at close range.',
  maul:'Throw from point blank.',tusk:'An armored rising strike that can bounce a rival.',
  stalk:'Charge back and spring into an armored rush.',tremor:'Send a low wave along the ground.',
  king:'Pounce behind a tiger spirit.',pack:'A pack rushes along the ground. Super jump over the line.',
  summit:'Catch a grounded defender, lift them to the peak and slam down. Jump or back away before the grab.',
  petal:'Three petals open a path forward.',fan:'Push a close string forward.',bloom:'Launch into a rising blossom.',
  ward:'Counter an incoming strike. A throw beats the stance.',needles:'Throw four paper darts in a spread.',
  shoji:'A two-hit screen intercepts incoming shots.',feather:'Dive diagonally from a jump into a bounce.',
  sun:'A flock of cranes descends around a distant rival.',dragon:'A folding dragon sweeps forward in a tall lane.',
  lotus:'An expanding bloom grows upward under the rival. Move out before it opens.',
  orb:'Follow a slow three-hit orb.',rift:'Send a pillar up at range.',abyss:'Draw the rival toward Hex with a close pillar.',
  warp:'Slip past a defender and switch sides.',snag:'Catch an airborne rival and spike them downward.',
  omen:'A delayed high strike from above.',snare:'A stationary low trap arms after 22 ticks.',
  eclipse:'Pull a distant opponent into the vortex.',reaper:'A long scythe sweeps the air and ground in front of Hex.',
  gate:'Two portals close around the original target. Escape the narrowing area early.',
  bolt:'A fast skipping projectile.',spark:'Run in with a multi-hit rush.',storm:'Intercept a jump with a rising jolt.',
  zip:'Step back and leap into a kick.',tongue:'Reel in a grounded opponent with a long grab.',
  spring:'Leap over a low guard.',pond:'An arcing shot bursts when it lands.',
  live:'Call sustained lightning down over the target.',pinball:'The first hit starts the ricochet. Guard the approach.',
  bubble:'A moving orb accelerates its expansion late in the attack.'
}
const keys={'1':'↙','2':'↓','3':'↘','4':'←','5':'·','6':'→','7':'↖','8':'↑','9':'↗'}
function format(code){
  const [_,hold,directions,end]=code.match(/^(?:\[([24])\])?(\d+)([PK]+)$/)
  return (hold?'Hold '+keys[hold]+' then ':'')+[...directions].map(n=>keys[n]).join('')+' + '+end
}
function page(){
  const rows=[`# Rift Riot move list

[Play](https://davi-maciel.github.io/rift-riot/) · [Watch all 24 hypers](https://davi-maciel.github.io/rift-riot/demos/#v16) · [Team controls and combo lessons](../README.md#build-a-combo)

Read the arrows from left to right, facing right. Mirror the horizontal directions when facing left. Press the attack on the last direction. On a keyboard, **↓↘→ + P** means hold S, add D, release S, then hit J or U while still holding D. To tap **↓↓**, release between presses. Hold a charge for half a second of active play. Holding down and back builds either charge.

| Input | DualShock 4 | Player 1 | Xbox |
| --- | --- | --- | --- |
| Punch, light or heavy | □ or △ | J or U | X or Y |
| Kick, light or heavy | ✕ or ○ | K or I | A or B |
| PP, both punches | □ + △ or R1 | J + U or L | X + Y or RB |
| KK, both kicks | ✕ + ○ or R2 | K + I or O | A + B or RT |
| Team hyper | ↓ + L1 + L2 | S + Left Shift | ↓ + LB + LT |

**Arcade** is the default. Each special has a light and a heavy version. Heavy moves take longer to start and recover. In **Fighter guide → Moves**, choose an attack and press △ or R. Toggle strength with L1 or V. Step the preview with □ or C.

**Quick** keeps the motion inputs and changes the shoulder shortcuts. Use R1 alone, toward + R1, down + R1 or back + R1 for the first four specials in each table. R2 alone, toward + R2 or back + R2 selects the three hypers in order. Down + R2 calls the team. The touch deck uses Quick with SP and HYP. Each solo hyper costs one bar. The team spends one per surviving fighter.

**Start** counts game ticks to the start of the attack, before hit stop, travel or cinematic pauses. A pair shows light / heavy. A tick is 1/60 second. Ground-only moves include grounded grabs, pillars, leaping starts and counters. A rising move can only start once per jump.
`]
  for(const f of fighters){
    rows.push('## '+f.name+'\n','| Attack | Motion | Start | What to watch |','| --- | --- | ---: | --- |')
    for(const key of [...f.skills,...f.hypers]){
      const m=moves[key],h=heavies[key]
      if(!notes[key])throw Error('Missing tactic for '+key)
      const place=m.airOnly?'Air · ':m.grounded||m.pillar||m.leap||m.counter||m.throw&&!m.airThrow?'Ground · ':''
      rows.push('| '+(m.cost?'**'+m.name+'**':m.name)+' | '+place+format(motionById[key])+' | '+m.start+(h?' / '+h.start:'')+' | '+notes[key]+' |')
    }
    rows.push('')
  }
  rows.push(`## Design references

The local llm-fight move and combo catalog indexes [SuperCombo’s Marvel vs. Capcom 2 reference](https://wiki.supercombo.gg/w/Marvel_vs_Capcom_2). It informed the light and heavy controls, repeated lights for mediums, quarter circles, charge commands, launcher chases, assists and two-button supers. Rift Riot’s attacks, timings, effects and character kits come from [its own move definitions](../src/data.js).

[Frame advantage](https://game.capcom.com/cfn/sfv/column/131611?lang=en) and [frame traps](https://glossary.infil.net/?t=Frame_trap) explain why a defender can sometimes block a follow-up before they can strike back. See [the defense tests](defense.md) for concrete cases in this game.
`)
  return rows.join('\n')
}
if(require.main===module){
  const file=path.join(__dirname,'../docs/moves.md'),output=page()
  if(process.argv.includes('--check')){
    if(fs.readFileSync(file,'utf8')!==output)throw Error('Run node tools/commands.cjs to refresh the move guide')
  }else fs.writeFileSync(file,output)
}
module.exports={page}
