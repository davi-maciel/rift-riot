// [height, ink centre, clearance, source cell] in native pixels.
// A negative dimension pins the width, useful when antennae and wings
// rise far above a body in a stationary lunge.
module.exports={
  kairo:[
    [145,-5,0,0],[146,-5,0,1],[147,-2,0,2],[148,-2,0,3],
    [146,-4,0,4],[142,-5,0,5],[143,-5,0,6],[144,-4,0,7],
    [145,-4,0,8],[145,-4,0,9],[144,-5,0,10],[144,-5,0,11],
    [143,-4,0,12],[143,-5,0,13],[144,-4,0,14],[145,-5,0,15]
  ],
  nyx:[
    [-139,6,0,0],[-139,6,0,1],[-139,7,0,7],[-139,6,0,2],
    [-139,7,0,3],[-139,8,0,4],[-139,7,0,5],[-139,8,0,6],
    [-139,8,0,8],[-139,8,0,9],[-139,7,0,10],[-139,5,0,11],
    [-139,7,0,12],[-139,4,0,13],[-139,6,0,14],[-139,9,0,15]
  ],
  brass:[
    [135,3,0,0],[138,3,0,1],[144,4,0,2],[151,2,0,4],
    [136,2,0,3],[134,3,0,5],[133,5,0,6],[134,1,0,7],
    [135,3,0,8],[138,3,0,9],[136,2,0,10],[140,0,0,11],
    [139,0,0,12],[138,-1,0,13],[136,1,0,14],[136,2,0,15]
  ],
  zuri:[
    [136,0,0,0],[136,0,0,1],[134,0,0,2],[129,2,0,3],
    [125,2,0,4],[130,2,0,5],[135,-1,0,6],[136,1,0,7],
    [136,1,0,8],[137,-1,0,9],[137,-1,0,10],[137,0,0,11],
    [137,0,0,12],[136,-1,0,13],[136,-3,0,14],[135,0,0,15]
  ],
  rook:[
    [124,-2,0,0],[128,-1,0,1],[133,-1,0,2],[142,0,0,3],
    [133,-1,0,4],[132,-1,0,5],[126,-2,0,6],[118,-1,0,7],
    [125,-2,0,8],[121,-1,0,9],[126,-3,0,10],[132,-3,0,11],
    [137,-4,0,12],[136,-1,0,13],[134,-2,0,14],[127,-1,0,15]
  ],
  akari:[
    [144,-2,0,0],[144,-2,0,1],[145,-1,0,2],[145,0,0,3],
    [143,-4,0,4],[142,-4,0,5],[143,-3,0,6],[143,-3,0,7],
    [143,-2,0,8],[143,-1,0,9],[143,-1,0,10],[143,-1,0,11],
    [143,-1,0,12],[141,-3,0,13],[143,-3,0,14],[144,-2,0,15]
  ],
  hex:[
    [136,-8,6,0],[136,-8,8,1],[136,-8,10,2],[136,-8,11,3],
    [134,-9,11,4],[133,-9,9,5],[134,-9,7,6],[136,-9,5,7],
    [136,-8,5,8],[137,-8,6,9],[136,-8,7,10],[136,-8,8,11],
    [136,-8,9,12],[140,-7,10,13],[132,-7,9,14],[136,-8,7,15]
  ],
  volt:[
    [118,1,0,0],[120,0,0,1],[123,-1,0,2],[125,-2,0,3],
    [120,1,0,4],[114,2,0,5],[108,5,0,6],[117,0,0,7],
    [118,1,0,8],[114,2,0,9],[122,-3,0,10],[124,-3,0,11],
    [118,-2,0,12],[118,-2,0,13],[119,0,0,14],[118,0,0,15]
  ]
}

// A few roughs carry an overlapping second take of an arm. Follow the
// inside ink line on those cels so only the intended gesture is packed.
// These cuts happen once, before alpha thresholding and palette lookup.
function clean(name,j,p,w,h){
  const clear=(y,x,end)=>p.fill(0,4*(y*w+x),4*(y*w+end))
  if(name==='zuri'&&j===12){
    // Bent elbow at the ear. The trailing arm is occluded in this pose.
    for(let y=58;y<=92;y++){
      const edge=y<=60?35:y<=62?36:y<=64?37:y<72?40:y<74?36:y<80?33:27
      clear(y,0,edge)
    }
  }
  if(name==='hex'&&(j===13||j===14)){
    // On the high wrist flick the lower palm is no longer visible.
    const y0=j===13?35:25
    for(let y=y0;y<y0+28;y++){
      const edge=70+Math.max(0,Math.floor((y-y0-12)/3))
      clear(y,edge,w)
    }
  }
  if(name==='volt'&&j>=10&&j<=12){
    // The hand leaves the floor to press the headphones.
    const y0=[88,90,85][j-10]
    for(let y=y0;y<h;y++){
      const d=y-y0
      const end=d<2?57:d<11?62:d<17?69:j===10?75:j===11?76:77
      clear(y,d===0?46:d<3?43:d<10?40:31,end)
    }
  }
}

const {plant}=require('./acting.cjs')
// Small sole corrections keep the rear heel and front toe registered
// independently. The boots rock onto the toes on Brass's piston stroke.
const boots=[
  [4,-3],[3,-2],[0,0],[0,8],[2,-1],[2,-2],[3,-3],[4,-2],
  [4,-3],[2,-2],[2,-2],[4,-4],[0,-1],[0,-3],[0,-1],[1,-1]
]
const paws=[
  [2,0],[0,0],[1,0],[0,1],[1,1],[0,0],[1,0],[4,-4],
  [1,1],[2,-1],[1,-1],[1,0],[1,0],[0,1],[-1,0],[-1,-1]
]
module.exports.adjust=(name,j,pixels,w,h)=>{
  clean(name,j,pixels,w,h)
  if(name==='brass')plant(pixels,w,h,[63,37,...boots[j]])
  if(name==='rook'){
    // Leave the loose red sash free to swing between the shins.
    plant(pixels,w,h,[68,27,paws[j][0],0])
    plant(pixels,w,h,[101,23,0,paws[j][1]])
  }
  if(name==='volt'&&j===6){
    plant(pixels,w,h,[35,23,3,0])
    plant(pixels,w,h,[81,23,0,-2])
  }
  if(name==='volt'&&j===12)plant(pixels,w,h,[55,24,1,-1])
}
