// Four bars of solo practice for each member of the roster. This is an
// exposure sheet, independent of input, match clocks and gameplay RNG.
// Cue positions are in 24ths of a beat. Negative poses are the fighter's
// breathing cycle. Each successive drawing has its own hold and foot mark.
'use strict'
;((R)=>{
  const {sin,cos,round,PI}=Math
  const {fade,hash,pixel}=R
  const {dot,line,oval,flare,shard,paper,bolt,swipe,palettes}=pixel
  const count=384
  const rest=-1
  // Each drawing in the combat atlas was packed to a target bounding
  // height. That makes a fist above the head shrink the torso, for example.
  // Register the artwork once against each fighter's neutral model. These
  // percentages follow the head, shoulders and limb thickness, allowing
  // spread wings, fabric and foreshortening to change the silhouette.
  // A drawing keeps its registration throughout every hold and repetition.
  const framing=[1.51,1.38,1.44,1.60,1.34,1.63,1.49,1.49]
  const registration=[
    {0:103,3:104,4:120,5:114,8:104,9:108,10:114,14:102,22:93,26:97,36:99,37:91,38:86,42:117}, // Kairo
    {0:109,3:106,4:118,6:125,11:112,14:114,23:107,24:110,25:108,27:102,28:119,32:100,39:95,40:113,41:106,42:118}, // Nyx
    {0:104,3:106,4:130,8:103,14:118,22:106,28:130,31:106,36:102,37:103,38:97,44:121,45:111}, // Brass
    {0:104,3:100,4:117,8:102,11:104,14:109,22:102,23:108,24:105,27:97,31:99,36:96,37:95,40:106,41:104,42:113,43:105,44:109,45:96,47:97}, // Zuri
    {3:108,4:116,5:128,8:106,9:110,14:115,15:107,22:109,26:123,28:123,35:128,36:108,37:106,38:103,45:114,46:101}, // Rook
    {0:100,3:102,8:98,11:107,14:103,15:99,22:98,23:108,24:105,36:101,40:112,44:111,46:89,47:98}, // Akari
    {3:96,5:106,6:96,14:96,15:91,22:89,26:101,27:96,31:89,36:86,38:77,44:103,45:95,46:82,47:85}, // Hex
    {0:104,3:103,4:121,5:121,6:103,14:112,22:104,23:112,24:113,27:105,28:120,35:90,37:95,38:95,41:112,42:126,43:108} // Volt
  ]
  // Stage-space foot mark and the supporting sole's x in each source
  // drawing. Keep that contact still as the other leg extends and retracts.
  const kicks={
    1:[6,{23:11,24:1,11:12,40:-3,42:-3}],
    3:[-10,{23:-4,24:-12,11:-8,40:-10}],
    5:[-18,{23:-1,24:-8,11:-1,40:-21}],
    7:[-20,{23:-12,24:-13}]
  }
  // In the air the body follows the arc. Folded legs raise the bottom
  // edge of the drawing relative to the hips. Measurements in stage pixels.
  const tuck=[
    {26:36}, {27:30,41:23}, {}, {27:46,41:32,43:21},
    {26:21}, {}, {}, {6:49,27:59,41:37,43:16}
  ]
  const float={3:6,5:-9,6:25,14:20,15:12,22:15,26:2,27:33,31:7,36:14,38:24,44:19,45:7,46:17,47:18}
  const forms=[
    // Kairo. Guard, two jab-cross intervals, a duck under the return,
    // then drive up from the crouch into a flaming uppercut.
    [
      [0,rest],[55,0],[61,3,4],[70,22],[74,8,1],[81,36,-5],[86,3,4],
      [92,22],[96,37,-7],[102,8,1],[107,36,-5],[114,0],[122,3,4],
      [136,14,5],[143,4,-6],[151,38,-5],[158,14,5],[164,0],[174,3,4],
      [187,22],[192,8,1],[198,36,-5],[204,37,-7],[211,22],[216,9,6],
      [223,14,5],[229,4,-6],[233,3],[236,42,2],[242,10],[255,5],[261,26,-9],[269,4,-6],
      [275,38,-5],[282,14,5],[293,3,4],[307,0],[319,rest]
    ],
    // Nyx. Chamber and extend the same leg twice without setting it down.
    // A low gliding pass leads into a heel kick, then a wing-assisted reset.
    [
      [0,rest],[54,14,-5],[62,0,-4],[70,3],[78,23],[93,24],[103,23],
      [111,11],[127,40],[138,11],[147,24],[154,23],[164,0,-4],
      [173,14,-5],[181,4,-7],[190,28,-6],[198,39,14],[211,25,-16],[218,14,-5],[226,23],
      [235,42],[241,40],[252,11],[262,23],[269,14,-5],[276,4,-7],
      [281,14,-5],[284,32],[291,27],[299,41,5],[305,6],[310,14,-5],[313,4,-7],[318,14,-5],[328,rest]
    ],
    // Brass. Brace the frame and cycle the pneumatic fists independently.
    // Two slow piston extensions, a double pump and a floor strike.
    [
      [0,rest],[52,0,5],[61,44],[71,3],[79,22,10],[86,36,-5],[94,8,-3],
      [109,36,-5],[116,0,5],[126,3],[137,22,10],[143,37,-5],[157,8,-3],[165,36,-5],
      [176,3],[188,22,10],[192,8,-3],[201,36,-5],[206,22,10],[211,37,-5],[220,36,-5],
      [227,3],[236,44],[246,45,17],[266,31,8],[271,38,-3],[278,4,3],[291,28,-14],
      [300,38,-3],[312,14,-3],[324,0,5],[337,rest]
    ],
    // Zuri. Footwork on the offbeats, knee lifts on the downbeats.
    // Keep the standing heel in the same spot through the high-low phrase.
    [
      [0,rest],[49,47],[57,44,-3],[65,0],[72,23],[84,24],[92,23],[100,0],
      [107,22,3],[114,8,-7],[121,22,3],[126,36,-5],[132,37,-6],[142,0],[151,3],
      [160,14],[166,4,-6],[170,3],[173,42],[179,27],[188,41,6],[196,43],[204,4,-6],
      [211,14],[219,0],[228,23],[234,24],[240,11],[248,40],
      [258,11],[265,24],[273,23],[280,0],[289,47],[298,44,-3],[312,45],
      [322,31],[329,44],[338,rest]
    ],
    // Rook. Settle into a low tiger stance, rake from each shoulder,
    // bound across the mat and finish with a rooted two-claw strike.
    [
      [0,rest],[52,14,-3],[63,38],[74,4],[85,28,-7],[95,4],[101,38],
      [113,14,-3],[121,22],[126,8,-6],[134,36,-4],[141,3],[150,22],
      [155,37,-6],[163,9,4],[171,14,-3],[181,4],[188,14],[191,3],[194,35],[201,5],
      [208,26,-4],[224,38],[229,4],[240,28,-7],[248,4],[257,14,-3],
      [267,22],[277,45],[288,46,6],[296,15,-6],[311,14,-3],[323,38],[334,rest]
    ],
    // Akari. Open hand kata. Salute, alternate blocks and palm strikes,
    // balance on one foot, extend the leg, close the form with a bow.
    [
      [0,rest],[61,44],[73,3],[84,47],[92,22],[98,15,5],[111,36],
      [121,44],[132,3],[141,22],[146,8],[156,36],[165,47],
      [177,14],[187,0],[196,23],[214,24],[226,11],[240,40],
      [250,11],[258,24],[264,23],[275,0],[286,47],[294,46],
      [301,15],[314,47],[322,44],[330,3],[341,rest]
    ],
    // Hex. A floating seal is divided, drawn into a spiral and rejoined.
    // Suspended poses use a separate slow altitude envelope.
    [
      [0,rest],[59,44,-9],[72,47],[83,3],[96,45],[116,31],[128,46],
      [142,15],[151,36],[158,22],[167,47],[181,44,-9],[191,3],[204,45],
      [223,5],[233,27],[249,26],[258,6],[269,14],[280,38,-6],[290,14],
      [299,46],[308,15],[319,47],[329,44,-9],[341,rest]
    ],
    // Volt. Frog hops with a loaded squat between landings, then
    // a tucked front somersault and an electric flying side kick.
    [
      [0,rest],[50,4,-3],[58,38,-6],[64,35],[67,0],[70,5],[81,6,10],[91,4,-3],
      [103,14],[110,0],[119,4,-3],[122,0],[125,42],[136,24],[146,23],
      [155,0],[162,14],[171,4,-3],[179,28,-12],[187,4,-3],[190,35],[192,0],[195,5],
      [207,27],[217,41,17],[223,43,-3],[232,38,-6],[237,4,-3],[249,28,-12],
      [258,4,-3],[266,14],[273,0],[283,23],[290,24],[300,23],[307,0],
      [313,3],[320,22],[325,37,-9],[334,14],[341,rest]
    ]
  ]
  // Takeoff, landing, distance and apex in stage pixels. A ballistic arc
  // and a uniform horizontal velocity keep the turn and touchdown readable.
  const leaps=[
    [[236,269,41,29]],
    [[284,310,-66,41]],
    [],
    [[173,204,34,53]],
    [[194,224,68,55]],
    [],
    [],
    [[70,91,29,42],[125,155,-19,40],[195,232,61,54]]
  ]
  function ease(t){const k=fade(t);return k*k*(3-2*k)}
  function form(id,n,t,still=false){
    const u=still?0:count*n,list=forms[id]
    let i=0
    while(i+1<list.length&&list[i+1][0]<=u)i++
    const [start,key,pin=0]=list[i]
    const idle=key===rest,pose=idle?(R.legacyIdlePose||R.idlePose)(id,t):key
    const base=framing[id],scale=idle?base:base*registration[id][pose]/100
    const kick=kicks[id],sole=kick?.[1][pose]
    let x=sole==null?pin:kick[0]-round(sole*scale),y=0,follow=0,land=1000
    let lift=0
    if(id===1){
      x+=66*ease((u-187)/31)
      follow+=66*ease((u-178)/43)
    }
    if(id===6&&!idle){
      y=(15+6*sin(.076*u)+41*ease((u-185)/50)*(1-ease((u-239)/38)))*ease((u-55)/20)*(1-ease((u-304)/37))
      lift=float[pose]
    }
    for(const [from,to,travel,height] of leaps[id]){
      const k=fade((u-from)/(to-from))
      x+=travel*k;y+=4*k*(1-k)*height
      if(u>=from&&u<to)lift=(tuck[id][pose]||0)*fade((to-u)/8)
      // A longer, eased camera move begins before the push-off and
      // settles after landing, leaving the actor room to travel on screen.
      follow+=travel*ease((u-from+14)/(to-from+28))
      if(u>=to)land=u-to
    }
    // Snap the body and its shadow to the same ground contact. Hex
    // levitates even when the flight arc is at rest.
    const height=round(y)||id===6?round(y+lift):0
    return {id,u,pose,idle,base,scale,x:round(x),y:round(y),height,follow,age:u-start,land}
  }

  // Glove and boot tips relative to the same origin as Paint.sprite.
  // Marks on the body follow the registered cel. Free-floating effects
  // follow the stage and the flight arc instead of bobbing with a tuck.
  const tips={
    0:{8:[78,-103],9:[79,-87],37:[108,-99]},
    1:{11:[114,-111],40:[53,-140],41:[69,-64]},
    2:{8:[99,-112],37:[117,-102]},
    3:{11:[100,-120],24:[85,-88],40:[36,-138],41:[68,-64]},
    4:{8:[92,-107],9:[91,-98],15:[83,-111],37:[108,-106]},
    7:{23:[43,-46],24:[87,-77],37:[117,-98],41:[64,-73],43:[70,-11]}
  }
  // One short signature per drill. Nothing on this layer is a hit, a real
  // projectile or a cue for the announcer. Work in native screen pixels for
  // the same hard rim and flat color ramps as the fighting plane.
  function accent(p,f,x,feet,t,back){
    const {id,u,pose,age,land,idle,height,scale,base}=f,c=p.c,P=palettes[id]
    if(idle||p.lowFX)return
    const tip=tips[id]?.[pose],dx=tip&&tip[0]*scale,dy=tip&&tip[1]*scale
    const at=(lo,hi)=>fade((u-lo)/(hi-lo)),span=(lo,hi)=>u>=lo&&u<hi
    c.save();c.translate(x,feet-height)
    if(id===6)c.translate(-f.x,height-f.y)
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
          line(c,66*cos(a),-80*base+68*sin(a),r*cos(a),-80*base+r*sin(a),3,j%2?P[2]:P[3])
        }
      }
      if(id===6){
        const h=14*sin(u*.15),k=sin(at(63,326)*PI)
        if(k>0)for(let i=0;i<2;i++)oval(c,0,f.y-3,round((91-i*9)*k),12-i*3,P[2+i],2)
        if(span(190,279))swipe(c,0,-74*base,69*base,69*base,h*.26,5.1,5,P)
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
    if((id===1||id===3)&&tip){
      const hip=(pose===41?-44:-70)*scale
      const r=Math.hypot(dx,dy-hip),angle=Math.atan2(dy-hip,dx)
      const sweep=pose===40?1.37:.88
      swipe(c,0,hip,r,r,angle+sweep,-sweep-.07,(id===1?9:6)*(1-fade(age/14)),P)
    }
    switch(id){
      case 0:{
        if(tip){
          const q=1-fade(age/9)
          for(let j=0;j<9;j++){
            const k=hash(j+3),h=(j-4)*4
            line(c,dx-(32+k*47)*q,dy+h*1.31,dx-7,dy+h,2.5*q,P[j%3+1])
          }
          flare(c,dx,dy,12*q,P[4])
        }
        if(span(230,259)){
          const k=at(230,259)
          swipe(c,0,-61*base,70*base,97*base,.8-1.1*k,-2.45*k,12*sin(k*PI),P)
          if(pose===10)flare(c,24*scale,-149*scale,10*(1-fade(age/13)),P[4])
          for(let j=0;j<16;j++){
            const f=hash(j),d=hash(j+8)
            flare(c,26+97*f-12*k,-80-150*d*k,4*sin(k*PI),P[j%3+2])
          }
        }
        break
      }
      case 1:{
        if(tip){
          const r=1-fade(age/13)
          for(let i=0;i<6;i++)flare(c,dx+(hash(i)-.4)*44,dy+(hash(i+3)-.4)*53,4*r,P[4])
        }
        break
      }
      case 2:{
        if(tip){
          for(let i=0;i<6;i++){
            const k=(age+hash(i)*8)/19
            if(k>1)continue
            oval(c,-49-35*k-27*hash(i),-111-k*111,round(3+10*k),round(2+8*k),P[k>.6?2:4],2)
          }
          flare(c,dx,dy,10*(1-fade(age/12)),P[4])
        }
        if(span(271,300)){
          const k=at(271,300),impact=65*base-f.x
          for(let i=0;i<13;i++){
            const d=i%2?1:-1,r=impact+d*(18+hash(i)*73)*k
            line(c,r,-(i%3)*4,r+d*25*(1-k),-3-(i%3)*4,3,P[i%3+2])
            dot(c,r,-4-(8+47*hash(i+2))*4*k*(1-k),4,4,P[i%2+2])
          }
        }
        break
      }
      case 3:{
        if(tip){
          const k=fade(age/16)
          oval(c,dx+5+42*k,dy,6+13*k,8+33*k,P[3],2)
        }
        break
      }
      case 4:{
        if(tip){
          const q=1-fade(age/11)
          for(let j=-1;j<=1;j++)swipe(c,dx-70*base,dy+(16+j*11)*base,79*base,49*base,pose===9?.72:-1.48,pose===9?-1.92:2.17,7*q,P)
        }
        break
      }
      case 5:{
        if(span(90,156)||span(212,272)||span(294,327)){
          const k=span(90,156)?at(90,156):span(212,272)?at(212,272):at(294,327)
          for(let i=0;i<4;i++){
            const r=fade(k*1.65-.19*i),w=round((7+2*i)*sin(r*PI))
            if(w)paper(c,(61+57*r)*base,-90*base-87*r-38*sin(6*r+i),w,t*.63+i*4)
          }
        }
        break
      }
      case 6:{
        const u1=ease((u-66)/38)*(1-ease((u-140)/22)),u2=ease((u-177)/25)*(1-ease((u-292)/28))
        const k=u1+u2
        if(k>0)for(let i=0;i<2;i++){
          const a=u*.066+PI*i,r=k*base
          const x=(28+51*cos(a))*r,y=(-103-33*sin(a))*base
          p.cel(6,t/6+i,x,y,38*k)
          flare(c,x,y,6*k,P[5])
          for(let j=1;j<9;j++)flare(c,(28+50*cos(a-j*.105))*r,(-103-33*sin(a-j*.105))*base,k*(5-.5*j),P[4-j%3])
        }
        break
      }
      case 7:{
        if(tip){
          bolt(c,dx-29*base,dy+(pose===43?-24:8)*base,dx+7*base,dy-5*base,t,P,4)
          flare(c,dx,dy,7,P[4])
        }
        break
      }
    }
    c.restore()
  }
  R.forms={form,accent}
})(globalThis.Riot)
