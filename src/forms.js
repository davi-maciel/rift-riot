// Four bars of solo practice for each member of the roster. This is an
// exposure sheet, independent of input, match clocks and gameplay RNG.
// Cue positions are in 24ths of a beat. Negative poses are the fighter's
// breathing cycle. Each successive drawing has its own hold and foot mark.
'use strict'
;((R)=>{
  const {sin,cos,round,min,max,PI}=Math
  const {fade,hash,pixel}=R
  const {dot,line,oval,flare,shard,paper,bolt,swipe,palettes}=pixel
  const count=384
  const rest=-1
  const forms=[
    // Kairo. Guard, two jab-cross intervals, a duck under the return,
    // then drive up from the crouch into a flaming uppercut.
    [
      [0,rest],[55,0],[61,3],[70,22,5],[74,8,4],[81,36,2],[86,3],
      [92,22,4],[96,37,12],[102,8,12],[107,36,8],[114,0,6],[122,3,6],
      [136,14,8],[143,4,6],[151,38,7],[158,14,8],[164,0,4],[174,3,3],
      [187,22,6],[192,8,3],[198,36,1],[204,37,10],[211,22,5],[216,9,8],
      [223,14,8],[229,4,5],[236,42,2],[242,10],[255,5],[263,6],[269,4],
      [275,38,5],[282,14,4],[293,3,1],[307,0],[319,rest]
    ],
    // Nyx. Chamber and extend the same leg twice without setting it down.
    // A low gliding pass leads into a heel kick, then a wing-assisted reset.
    [
      [0,rest],[54,14],[62,0],[70,3],[78,23,-8],[93,24,-1],[103,23,-8],
      [111,11,-9],[127,40,5],[138,11,-9],[147,24,-1],[154,23,-8],[164,0],
      [173,14],[181,4],[190,28],[198,39,10],[211,25,-4],[218,14],[226,23,2],
      [235,42,14],[241,40,12],[252,41,-10],[262,23],[269,4],[276,14],
      [284,32],[291,27],[301,6],[310,4],[318,14],[328,rest]
    ],
    // Brass. Brace the frame and cycle the pneumatic fists independently.
    // Two slow piston extensions, a double pump and a floor strike.
    [
      [0,rest],[52,0],[61,44],[71,3],[79,22],[86,36,2],[94,8,2],
      [109,36],[116,0],[126,3],[137,22],[143,37,6],[157,8,4],[165,36],
      [176,3],[188,22],[192,8,2],[201,36],[206,22],[211,37,5],[220,36],
      [227,3],[236,44],[246,45],[266,31],[271,38],[278,4],[291,28],
      [300,38],[312,14],[324,0],[337,rest]
    ],
    // Zuri. Footwork on the offbeats, knee lifts on the downbeats.
    // Keep the standing heel in the same spot through the high-low phrase.
    [
      [0,rest],[49,47],[57,44],[65,0],[72,23],[84,24,9],[92,23],[100,0],
      [107,22],[114,8],[121,22],[126,36],[132,37,3],[142,0],[151,3],
      [160,14],[166,4],[173,42],[179,27],[188,41],[196,6],[204,4],
      [211,14],[219,0],[228,23],[234,24,9],[240,11,4],[248,40,10],
      [258,11,4],[265,24,9],[273,23],[280,0],[289,47],[298,44],[312,45],
      [322,31],[329,44],[338,rest]
    ],
    // Rook. Settle into a low tiger stance, rake from each shoulder,
    // bound across the mat and finish with a rooted two-claw strike.
    [
      [0,rest],[52,14],[63,38],[74,4],[85,28,4],[95,4],[101,38],
      [113,14],[121,22],[126,8,-4],[134,36,1],[141,3],[150,22],
      [155,37,4],[163,9,9],[171,14,3],[181,4],[194,35],[201,5],
      [208,26],[215,6],[224,38],[229,4],[240,28],[248,4],[257,14],
      [267,22],[277,45],[288,46,5],[296,15,7],[311,14],[323,38],[334,rest]
    ],
    // Akari. Open hand kata. Salute, alternate blocks and palm strikes,
    // balance on one foot, extend the leg, close the form with a bow.
    [
      [0,rest],[61,44],[73,3],[84,47],[92,22],[98,15,5],[111,36],
      [121,44],[132,3],[141,22],[146,8],[156,36],[165,47],
      [177,14],[187,0],[196,23],[214,24,7],[226,11],[240,40,20],
      [250,11],[258,24,7],[264,23],[275,0],[286,47],[294,46],
      [301,15],[314,47],[322,44],[330,3],[341,rest]
    ],
    // Hex. A floating seal is divided, drawn into a spiral and rejoined.
    // Suspended poses use a separate slow altitude envelope.
    [
      [0,rest],[59,47],[72,44],[83,3],[96,45],[116,31],[128,46],
      [142,15],[151,36],[158,22],[167,47],[181,44],[191,3],[204,45],
      [223,5],[233,27],[249,26],[258,6],[269,14],[280,38,-6],[290,14],
      [299,46],[308,15],[319,47],[329,44],[341,rest]
    ],
    // Volt. Frog hops with a loaded squat between landings, then
    // a tucked front somersault and an electric flying side kick.
    [
      [0,rest],[50,4],[58,38],[65,4],[70,35],[74,5],[83,6],[91,4],
      [103,14],[110,0],[119,4],[125,35],[129,42],[136,24],[146,23],
      [155,0],[162,14],[171,4],[179,28],[187,4],[195,35],[201,5],
      [207,27],[217,41,6],[223,43],[232,38],[237,4],[249,28],
      [258,4],[266,14],[273,0],[283,23],[290,24,1],[300,23],[307,0],
      [313,3],[320,22],[325,37,7],[334,14],[341,rest]
    ]
  ]
  // Takeoff, landing, distance and apex in stage pixels. A ballistic arc
  // and a uniform horizontal velocity keep the turn and touchdown readable.
  const leaps=[
    [[236,269,41,46]],
    [[284,310,-66,41]],
    [],
    [[173,204,34,53]],
    [[194,224,68,55]],
    [],
    [],
    [[70,91,29,45],[125,155,-19,42],[195,232,61,70]]
  ]
  function ease(t){const k=fade(t);return k*k*(3-2*k)}
  function form(id,n,t,still=false){
    const u=still?0:count*n,list=forms[id]
    let i=0
    while(i+1<list.length&&list[i+1][0]<=u)i++
    const [start,key,pin=0]=list[i]
    const idle=key===rest,pose=idle?R.idlePose(id,t):key
    let x=pin,y=0,follow=0,land=1000
    if(id===1){
      x+=66*ease((u-187)/31)
      follow+=66*ease((u-178)/43)
    }
    if(id===6&&!idle)y=(15+6*sin(.076*u)+41*ease((u-185)/50)*(1-ease((u-239)/38)))*ease((u-55)/20)*(1-ease((u-304)/37))
    for(const [from,to,travel,height] of leaps[id]){
      const k=fade((u-from)/(to-from))
      x+=travel*k;y+=4*k*(1-k)*height
      // A longer, eased camera move begins before the push-off and
      // settles after landing, leaving the actor room to travel on screen.
      follow+=travel*ease((u-from+14)/(to-from+28))
      if(u>=to)land=u-to
    }
    // Keep each landing planted through the recovery.
    return {id,u,pose,idle,x:round(x),y:round(y),follow,age:u-start,land}
  }

  // One short signature per drill. Nothing on this layer is a hit, a real
  // projectile or a cue for the announcer. Work in native screen pixels for
  // the same hard rim and flat color ramps as the fighting plane.
  function accent(p,f,x,feet,size,t,back){
    const {id,u,pose,age,land,idle,y:height}=f,c=p.c,P=palettes[id]
    const at=(lo,hi)=>fade((u-lo)/(hi-lo)),span=(lo,hi)=>u>=lo&&u<hi
    const dotAt=(a,b,r,col)=>flare(c,a*size,b*size,r,col)
    const arc=(cx,cy,rx,ry,a,d,w)=>swipe(c,cx*size,cy*size,rx*size,ry*size,a,d,w,P)
    if(idle||p.lowFX)return
    c.save();c.translate(x,feet-height)
    if(back){
      if(id===1&&span(188,219)){
        const k=sin(PI*at(188,219))
        for(let j=0;j<7;j++){
          const dx=-100-j*16
          shard(c,dx,0,4*k,(13+38*hash(j))*k,-14*k,P)
          flare(c,dx,-62*hash(j)*k,k*4,P[j%3+3])
        }
      }
      if(id===3&&(span(102,148)||span(227,278))){
        // Traveling equalizer bars follow the kick rhythm.
        for(let j=0;j<24;j++){
          const a=j*PI/12+t*.013,k=.5+.5*sin(.27*t+.8*j),r=74+k**2*17
          line(c,66*cos(a),-80*size+68*sin(a),r*cos(a),-80*size+r*sin(a),3,j%2?P[2]:P[3])
        }
      }
      if(id===6){
        const h=14*sin(u*.15),k=sin(at(63,326)*PI)
        if(k>0)for(let i=0;i<2;i++)oval(c,0,height-3,round((91-i*9)*k),12-i*3,P[2+i],2)
        if(span(190,279))arc(0,-66,69,69,h*.26,5.1,5)
      }
      if(height>3&&id===7)for(let i=0;i<4;i++){
        const x=-55-i*11
        line(c,x,38-height*.35,x+25,14-height*.58,2,P[2+i%3])
      }
      c.restore();return
    }
    if(land<14){
      const r=land/14
      for(const d of [-1,1]){
        for(let i=0;i<7;i++){
          const dx=d*(19+(45+hash(i)*88)*r)
          const y=height-2-(5+34*hash(i+5))*4*r*(1-r)
          dot(c,dx,y,round((1-r)*10),round(3-r*2),P[i%3+2])
        }
        if(id===7)bolt(c,d*29,-3,d*(53+r*70),-5-4*sin(PI*r),t,P,3)
      }
    }
    switch(id){
      case 0:{
        if([8,37,9].includes(pose)){
          const q=1-fade(age/9)
          const dx=(pose===37?99:pose===9?81:89)*size,dy=-(pose===9?79:94)*size
          for(let j=0;j<9;j++){
            const k=hash(j+3),h=(j-4)*4
            line(c,dx-(32+k*47)*q,dy+h*1.31,dx-7,dy+h,2.5*q,P[j%3+1])
          }
          flare(c,dx,dy,12*q,P[4])
        }
        if(span(230,259)){
          const k=at(230,259)
          arc(4,-61,70,97,.8-1.1*k,-2.45*k,12*sin(k*PI))
          for(let j=0;j<16;j++){
            const f=hash(j),d=hash(j+8)
            flare(c,26+97*f-12*k,-80-150*d*k,4*sin(k*PI),P[j%3+2])
          }
        }
        break
      }
      case 1:{
        if(pose===11||pose===40||pose===41){
          const r=1-fade(age/13)
          arc(3,-70,89,68,.32,-1.55,r*9)
          for(let i=0;i<6;i++)dotAt(53+37*hash(i),-89-52*hash(i+3),4*r,P[4])
        }
        break
      }
      case 2:{
        if(pose===37||pose===8){
          for(let i=0;i<6;i++){
            const k=(age+hash(i)*8)/19
            if(k>1)continue
            oval(c,-49-35*k-27*hash(i),-111-k*111,round(3+10*k),round(2+8*k),P[k>.6?2:4],2)
          }
          dotAt(62,-100,10*(1-fade(age/12)),P[4])
        }
        if(span(271,300)){
          const k=at(271,300)
          for(let i=0;i<13;i++){
            const r=(34+hash(i)*138)*k
            line(c,6+r,-(i%3)*4,6+r+25*(1-k),-3-(i%3)*4,3,P[i%3+2])
            dot(c,10+r,-4-(8+47*hash(i+2))*4*k*(1-k),4,4,P[i%2+2])
          }
        }
        break
      }
      case 3:{
        if([11,24,40,41].includes(pose)){
          const k=fade(age/16)
          oval(c,124+52*k,pose===40?-213:pose===11?-190:-129,6+13*k,8+33*k,P[3],2)
          arc(0,-73,88,76,.23,-1.57,6*(1-k))
        }
        break
      }
      case 4:{
        if([8,37,9,15].includes(pose)){
          const q=1-fade(age/11)
          for(let j=-1;j<=1;j++)arc(32,-87+j*11,88,49,pose===9?.72:-1.48,pose===9?-1.92:2.17,7*q)
        }
        break
      }
      case 5:{
        if(span(90,156)||span(212,272)||span(294,327)){
          const k=span(90,156)?at(90,156):span(212,272)?at(212,272):at(294,327)
          for(let i=0;i<4;i++){
            const r=fade(k*1.65-.19*i),w=round((7+2*i)*sin(r*PI))
            if(w)paper(c,(61+57*r)*size,-90*size-87*r-38*sin(6*r+i),w,t*.63+i*4)
          }
        }
        break
      }
      case 6:{
        const u1=ease((u-66)/38)*(1-ease((u-140)/22)),u2=ease((u-177)/25)*(1-ease((u-292)/28))
        const k=u1+u2
        if(k>0)for(let i=0;i<2;i++){
          const a=u*.066+PI*i,r=k*size
          const x=(28+51*cos(a))*r,y=(-103-33*sin(a))*size
          p.cel(6,t/6+i,x,y,38*k)
          dotAt(x/size,y/size,6*k,P[5])
          for(let j=1;j<9;j++)dotAt(28+50*cos(a-j*.105),-103-33*sin(a-j*.105),k*(5-.5*j),P[4-j%3])
        }
        break
      }
      case 7:{
        if([23,24,41,43,37].includes(pose)){
          const x=pose===23?21:85,y=pose===43?-16:pose===37?-96:-74
          bolt(c,(x-33)*size,(y+8)*size,(x+8)*size,(y-6)*size,t,P,4)
          dotAt(x,y,7,P[4])
        }
        break
      }
    }
    c.restore()
  }
  R.forms={form,accent}
})(globalThis.Riot)
