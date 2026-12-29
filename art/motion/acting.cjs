// First eight exposures enter from the intro. Last eight play after KO.
// [height, ink centre, clearance, source cell] in native sprite pixels.
// For acrobatic poses the ground contact is a wrist or a supporting knee.
module.exports={
  kairo:[
    [145,-4,0,0],[146,-4,0,1],[147,-2,0,2],[148,-2,0,3],
    [143,-2,0,4],[145,-3,0,5],[145,-3,0,6],[145,-4,0,7],
    [145,-5,0,8],[145,-5,0,9],[146,-5,0,10],[136,-2,0,11],
    [143,-1,0,12],[149,-4,0,13],[151,-5,0,14],[147,-4,0,15]
  ],
  nyx:[
    [97,-12,0,0],[109,-7,0,1],[114,-3,0,2],[120,3,0,3],
    [160,-4,0,4],[106,2,0,5],[130,2,0,6],[117,7,0,7],
    [110,-1,0,8],[121,1,0,9],[159,2,0,10],[157,-1,0,11],
    [147,-6,0,12],[161,-8,0,13],[164,-7,0,14],[153,-7,0,15]
  ],
  brass:[
    [109,4,0,0],[118,5,0,1],[128,5,0,2],[137,-2,0,3],
    [142,3,0,4],[141,3,0,5],[140,3,0,6],[134,1,0,7],
    [143,-3,0,8],[160,-3,0,9],[138,-3,0,10],[134,-1,0,11],
    [153,-2,0,12],[144,-4,0,13],[138,-4,0,14],[142,-7,0,15]
  ],
  zuri:[
    [146,6,0,0],[148,-5,0,1],[141,10,0,2],[139,15,0,3],
    [144,0,0,4],[117,6,0,5],[136,2,0,6],[137,2,0,7],
    [141,-2,0,8],[142,-3,0,9],[142,0,0,10],[149,3,0,11],
    [118,1,0,12],[120,1,0,13],[149,-1,0,14],[149,-6,0,15]
  ],
  rook:[
    [140,-6,0,0],[141,-7,0,1],[110,3,0,2],[142,-3,0,3],
    [149,-7,0,4],[161,-3,0,5],[129,0,0,6],[120,0,0,7],
    [142,-2,0,8],[145,-5,0,9],[146,-5,0,10],[145,-6,0,11],
    [134,-3,0,12],[120,0,0,13],[129,-1,0,14],[137,0,0,15]
  ],
  akari:[
    [163,-5,0,0],[139,5,0,1],[157,1,0,2],[144,1,0,3],
    [147,2,0,4],[164,4,0,5],[164,-5,0,6],[143,-2,0,7],
    [139,0,0,8],[145,-3,0,9],[138,-1,0,10],[150,0,0,11],
    [137,-2,0,12],[156,1,0,13],[154,-1,0,14],[160,-1,0,15]
  ],
  hex:[
    [130,-3,5,0],[137,-6,7,1],[121,-7,14,2],[133,-8,15,3],
    [133,-5,15,4],[136,-7,11,5],[134,-8,10,6],[134,-9,8,7],
    [135,-8,8,8],[136,-7,8,9],[128,-6,18,10],[127,-4,13,11],
    [134,-6,6,12],[119,-5,6,13],[119,-6,15,14],[99,-3,30,15]
  ],
  volt:[
    [109,-2,0,0],[111,-2,0,1],[110,-3,0,2],[132,-4,0,3],
    [145,1,0,4],[113,6,0,5],[93,6,0,6],[118,1,0,7],
    [113,1,0,8],[137,5,0,9],[139,3,0,10],[131,0,0,11],
    [127,1,0,12],[158,4,0,13],[156,6,0,14],[157,9,0,15]
  ]
}

// A stance change can move a foot. A grin, a raised sleeve, or a change
// of expression should not. Register each planted sole separately during
// packing. The shoe moves intact and the correction falls away at the knee.
// [between legs, depth, left dx, right dx, left dy, right dy].
function plant(pixels,w,h,[split,depth,lx,rx,ly=0,ry=0]){
  const copy=Buffer.from(pixels)
  for(let v=h-depth;v<h;v++){
    const t=Math.min(1,(v-h+depth)/(.66*depth))
    for(let x=0;x<w;x++){
      const left=x<split
      const u=x-Math.round(t*(left?lx:rx)),y=v-Math.round(t*(left?ly:ry))
      const empty=u<0||u>=w||y>=h||(u<split)!==left
      pixels.writeUInt32BE(empty?0:copy.readUInt32BE((y*w+u)*4),(v*w+x)*4)
    }
  }
}
const plants={
  kairo:{15:[55,40,8,-9]},
  zuri:{13:[59,28,4,-3],14:[58,30,1,0]},
  akari:{
    7:[51,24,4,-3],8:[54,23,4,-3],9:[48,25,4,-6],
    10:[56,18,-1,1],11:[57,26,6,-5],12:[52,25,2,-2]
  }
}
module.exports.plant=plant

// The planted hand stays on one mark through the entire breakdance
// freeze. Three orange pads, the same spread as in the neutral squat.
const voltColors={
  '#':0x030000ff,b:0x512000ff,d:0xa74a03ff,t:0xd36a05ff,o:0xff951cff,
  a:0xffc12bff,y:0xffeb65ff,w:0xfffbd3ff,g:0x768000ff,G:0xaebc05ff,L:0xdef111ff
}
const voltPalm=[
  '##bbggGGGggb##',
  '##bgGGLLLGGgb##',
  '##gGLLLLLGGgb##',
  '##GGLLyLLLGGgb##',
  '##GLLyyLLLGGgb##',
  '##gGLLLLLLGGgb##',
  '##gGGLLLGGggbb##',
  '##gGGLLLLLLGGGg##',
  '##gGLLLyyLLLLGGgg##',
  '##gGLLyaayLLLGyLGGgb##',
  '##gGLyaaaaGaLyaaayGGgb##',
  '##gGyaoobGaayyaaoobGyaGgb##',
  '######Gyaaob##Gyaoab##bboaaGG######',
  '##baaaaboaab###gyaaodb###bdoaabaabaaab##',
  '##oywyaoodb###.##yaao##.###bdoaaywyaao##',
  '#baywyaootb##..##baaob##..##bdoaywyaaob#',
  '#toaaaaootb#...#baaaaaab#...#btoaaaoott#',
  '#toooooottb#..##aywwyaao##..#btooooootd#',
  '#dtoooottd#...#boayyyaaob#...#dttooottd#',
  '##dttttdb#....#toaaaaaaot#....#bdttttd##',
  '##bbbb##.....#toooooooot#.....##bbbb##',
  '######.......#dtoooottd#.......######',
  '##dttttd##',
  '######'
]
// The hand may tilt above the contact. Keep all three pads planted
// while the wrist leans, and leave the other hand's pixels intact.
function plantPalm(p,w,h,x,depth,wrist=x,start=0,end=w){
  for(let y=1;y<=depth;y++){
    const row=voltPalm[voltPalm.length-y]
    const line=(h-y)*w
    const origin=line+x+Math.round((wrist-x)*Math.max(0,y-12)/(depth-12))
    p.fill(0,(line+start)*4,(line+end)*4)
    for(let i=0;i<row.length;i++)
      p.writeUInt32BE(voltColors[row[i]]||0,4*(origin-(row.length>>1)+i))
  }
}
module.exports.plantPalm=plantPalm
module.exports.adjust=(name,j,pixels,w,h)=>{
  if(name==='volt'){
    if(j===5){
      // Keep the heel immediately behind the nearer palm.
      for(let y=1;y<=12;y++)pixels.fill(0,4*((h-y)*w+18),4*((h-y)*w+27))
      plantPalm(pixels,w,h,41,18,41,27,62)
      plantPalm(pixels,w,h,83,18,77,62)
    }
    if(j>=12)plantPalm(pixels,w,h,[79,83,77,60][j-12],[24,17,17,16][j-12])
  }
  // When Brass leans on the front glove, both boots share its baseline.
  if(name==='brass'&&j===2){
    plant(pixels,w,h,[19,32,0,0,4,0])
    plant(pixels,w,h,[76,35,0,0,0,4])
  }
  // Remove a stray pixel at the edge of the folded cloak.
  if(name==='hex'&&j===0)pixels.writeUInt32BE(0,4*(84*w+1))
  const mark=plants[name]?.[j]
  if(mark)plant(pixels,w,h,mark)
}
