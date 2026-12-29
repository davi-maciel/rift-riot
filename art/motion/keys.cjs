// Source order, never playback order. Schedules are in src/motion.js.
// A body register is [height, horizontal centre of mass, ground clearance].
// Negative heights specify width. Positions are in native, unscaled pixels.
// Use null to let the packer estimate from the fighter's standing ink area.
// [h, x, y, slot] overrides a drawing that went off-model in the source sheet.
const fighters=['kairo','nyx','brass','zuri','rook','akari','hex','volt']
const sheets=['flight','guard','hurt','stride','dash','hands','feet','lowhands','lowfeet','skyhands','skyfeet','arts','power','finish','secret','extra','tactic','throw','acting','rest','passing']
const size=[7850,7460,12700,7120,11950,8600,5070,9050]
// A fixed drawing ID never changes when the shelf layout changes.
const adjust={}
const edits=Object.fromEntries(fighters.map(id=>[id,{}]))
for(const sheet of sheets){
  const registration=require('./'+sheet+'.cjs')
  if(registration.adjust)adjust[sheet]=registration.adjust
  for(const name of fighters){
    const row=registration[name]
    if(row)edits[name][sheet]=row
  }
}
module.exports={fighters,sheets,size,edits,adjust}
