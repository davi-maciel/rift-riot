// Midnight Masque • the astronomical opera and mechanical peacock.
'use strict'
;((S)=>{
  const {MAT,hash,mod,mix,smooth,glide,tint,shade,tau,form,lathe,sweep,relief,Model}=S
  const {PI,sin,cos,sqrt,abs,min,max,floor}=Math
  const {MARBLE,GILT,MURANO,GEM,LAMP,GOLD,METAL,WOOD,LACQUER,PRISM,GLASS,EYESPOT,ZODIAC,VELVET}=MAT
  const {canal,bridge,guest,lamp,glass,colors}=S.regatta
  const {ink,indigo,navy,ruby,carmine,mint,sea,gold,light,bronze,ivory}=colors
  const cue=globalThis.Riot.encoreSound[6]/60
  // Projected clock time accelerates smoothly as the orchestra approaches
  // the last bar. The hands stay bolted to a hollow face when it recedes.
  lathe('astrolabe',[[0,76],[1,79],[4,79],[6,75],[11,74],[13,72],[15,72],[16,76],[20,76],[20,82],
    [15,83],[12,85],[6,86],[2,86],[1,81],[0,80],[0,76]],72).aperture=75
  relief('starHand',[[-3.4,5],[-2,-32],[0,-46],[2,-32],[3.4,5],[0,15]],.19,.16)
  relief('foilRay',[[0,-1],[.66,-.26],[.75,.34],[0,.61],[-.75,.34],[-.66,-.26]],.15,.22)
  const curtainShape=(u,v)=>{
    const folds=5.36*tau*u+.43*v
    const hem=-13*cos(PI*u*2)-2.9*cos(folds)
    const drape=sin(v*PI*.79)**1.7
    return [(u-.5)*112*(1-.53*drape)+23*drape,
      (v-.5)*283+hem*v**6,7*cos(folds)+2.3*sin(2*folds)+12*drape]
  }
  const cloth=new Model('operaCurtain')
  cloth.grid(64,19,(u,v)=>[curtainShape(u,v)],true)
  cloth.outline=Array.from({length:65},(_,i)=>curtainShape(i/64,0)).concat(Array.from({length:65},(_,i)=>curtainShape(1-i/64,1)).reverse())
  const border=new Model('embroideredHem')
  border.grid(64,1,(u,v)=>{
    const [x,y,z]=curtainShape(u,.951+.031*v)
    return [[x,y,z-1.3]]
  },true)
  border.outline=Array.from({length:65},(_,i)=>curtainShape(i/64,.95)).concat(Array.from({length:65},(_,i)=>curtainShape(1-i/64,.98)).reverse())
  const valance=new Model('velvetSwag')
  const swagPoint=(u,v)=>{
    const fold=.5+.5*cos((v-.13*u)*tau*4.8)
    return [(u-.5)*178,-38+(v-.5)*52+47*sin(u*PI)*(v*.57+.53),5*fold+7*v*v]
  }
  valance.grid(32,23,(u,v)=>[swagPoint(u,v)],true)
  valance.outline=[[-89,-64],[89,-64],[89,-12],[0,39],[-89,-12]]
  sweep('swagTrim',Array.from({length:13},(_,i)=>{
    const [x,y,z]=swagPoint(i/12,.97)
    return [x,y,z-2.3,1.45]
  }),7,3)
  lathe('crystalBowl',[[0,2],[.4,10],[2,13],[6,16],[8,18],[9,18],[11,15],[10,11],[7,8],[7,1.9]],24)
  lathe('crystalDrop',[[-9,.18],[-4,3.13],[0,3.4],[5,1.4],[7,.84]],7)
  sweep('chandelierArm',[[0,0,0,1.3],[4,5,0,1.2],[13,9,0,.94],[23,6,0,.82],[26,0,0,.89],[25,-5,0,.94]],7,3)
  function pendant(s,w,k){
    const t=w.t
    s.put('bar',0,-44,0,.96,.96,103,gold,GILT,PI/2)
    s.put('crystalBowl',0,4,0,.46,.46,.94,gold,GILT,PI/2)
    s.put('crystalBowl',0,41,0,1,1,.86,bronze,GILT,PI/2)
    for(const i of [0,1,2])s.disc(0,35+i*2,0,17-1.3*i,1,i===1?ivory:gold,i===1?LAMP:GILT,PI/2)
    s.put('galaLamp',0,20,0,.81,.81,1.8,light,LAMP,PI/2)
    s.flare(0,20,-7,33,light,.87)
    s.ring(0,26,0,25,1,gold,GILT,PI/2)
    const phase=t*.13+k*.31
    for(let i=0;i<10;i++){
      s.group(0,29,0,()=>{
        s.put('chandelierArm',0,0,0,1,1,1,gold,GILT)
        s.rod([3,-28,0],[25,-3,0],.43,gold,GILT)
        for(let j=1;j<=3;j++)s.ball(3+j*5.5,-28+6.25*j,0,.85,1.68,.85,ivory,GEM,-.74)
        s.put('crystalDrop',25,5,0,.74,.74,.93,i%3===0?mint:ivory,GEM,PI/2)
        s.put('crystalDrop',13,17,0,.72,.72,1.26,0x83e7ff,PRISM,PI/2)
        s.disc(25,-5,0,2.3,2,bronze,GOLD,PI/2)
        s.ball(25,-9,0,1.29,3.4,1.3,light,LAMP)
        s.flare(25,-11,0,6,gold,.67+.24*cos(t*3.17+i))
      },0,i*tau/10+phase)
    }
    s.rod([0,35,0],[0,48,0],1.8,gold,GILT)
    s.put('crystalDrop',0,55,0,1.33,1.33,1.7,light,GEM,PI/2)
    s.illuminate(0,30,-21,169,0xffcc78,.68,.66)
  }
  function clockFace(s,w){
    const {t}=w,end=smooth(.51,2.13,w.ending)
    // An early knockout can call the last chime before the ordinary
    // tour time. Finish the hands' travel as the dial begins to rise.
    const time=min(0,w.sec-w.late-globalThis.Riot.encoreAt),theta=time*tau/24
    const snap=smooth(0,.94,w.ending)
    s.group(0,-86-145*end,-32+12*end,()=>{
      s.put('astrolabe',0,0,0,1,1,1,gold,GILT)
      s.disc(0,0,6.6,76,15,0x131e54,ZODIAC)
      s.disc(0,0,38,10,56,bronze,GILT)
      s.disc(0,0,-4,4,15,bronze,GILT)
      for(const r of [51,70,75,87])s.ring(0,0,-1,r,r===75?1.56:.87,r===70?mint:gold,r===70?GEM:GILT)
      for(let j=0;j<60;j++){
        const b=j*tau/60,ring=j%5===0
        s.put('lozenge',63*sin(b),-63*cos(b),-2,ring?7:1.56,ring?14:4,1,ring?light:gold,ring?LAMP:GILT,0,0,b,.97)
        if(!ring)continue
        s.group(0,0,-1.5,()=>{
          s.put('foilRay',0,-93,0,6.1,19,3,gold,GILT)
          s.put('lozenge',0,-93,-1.8,6.9,17,1.8,sea,GEM)
          s.dot(0,-79,-2,2.32,mint,GEM)
          s.put('lozenge',0,-39,-1.8,6.1,21,1.8,bronze,GILT)
          s.put('lozenge',0,-38,-3,2,13,.93,ivory,MURANO)
        },0,0,b)
      }
      for(let i=0;i<18;i++){
        const b=t*.13+i*2.4,r=105+hash(137+i)*35
        s.flare(r*sin(b),-r*cos(b),-1,1.3+2*hash(i),i%2?mint:ivory,1.1)
      }
      for(let i=0;i<2;i++){
        const from=i?theta*.17:theta
        const a=from-snap*Math.atan2(sin(from),cos(from))
        s.put('starHand',0,0,-6-i*4,i?1.36:1,i?.71:1.25,2.9,gold,GILT,0,0,a)
        s.put('starHand',0,0,-7.7-i*4,i?.61:.5,i?.54:1.05,.65,i?0xff697f:mint,LAMP,0,0,a,.89)
      }
      s.disc(0,0,-11,8,4,gold,GILT)
      s.ball(0,0,-13,6,6,4,mint,GEM)
      s.flare(0,0,-18,21,mint,.53)
    },0,0,0,1.1-.4*end)
  }
  function spectator(s,w,j){
    const {t,low}=w,col=[0x2838a5,ruby,sea,indigo][mod(j,4)]
    const excitement=low?0:smooth(.33,1,w.scene.alert)+.34*w.reveal
    const sway=.5+.5*cos(t*(2.08+hash(j)*.56)+j*5.1)
    s.ball(0,-1.5,0,5.02,8.65,3.96,col,LACQUER)
    s.group(0,-9.4-sway*.89-excitement*1.75,0,()=>{
      s.ball(0,0,0,3.48,4.27,3.61,ink,WOOD)
      s.ball(0,-.3,-2.36,3.52,2.36,1.6,j%3?ivory:gold,GILT)
      for(let d of [-1,1])s.ball(1.43*d,-.59,-3.86,1,.48,.51,ink,METAL,-.26*d)
      if(j%2===0){
        s.put('lozenge',-2.37,-5,-.16,3,9,.91,ruby,WOOD,0,0,-.33)
        s.dot(-3,-8,0,1.37,light,LAMP)
      }else s.disc(0,-3.27,0,4.3,.92,ink,WOOD,PI/2)
    },0,.1,.09*(sway-.5))
    // The first row applauds in small groups on a hit. Shoulders stay
    // inside the boxes even if the finale is brought forward by a KO.
    for(const d of [-1,1]){
      const clap=excitement*(.6+.4*sin(13*t+j)),hand=[(3.6-2.41*clap)*d,-3.6-excitement*6.52,-5.1]
      s.rod([3.1*d,-2,0],hand,1.33,col)
      s.dot(...hand,1.21,ivory)
      if(d===1&&mod(j,4)===0){
        s.group(...hand,()=>{
          for(let k=-2;k<=2;k++)s.put('marbleLeaf',1.9*k,-3.5,-.7,2.41,5.75,.85,k%2?light:ruby,GILT,0,0,k*.4)
        },0,0,.57+.45*cos(t*3.6+j))
      }
    }
  }
  function galleries(s,w,side){
    s.group(0,0,0,()=>{
      for(let i=0;i<3;i++){
        const x=247+i*104
        s.group(x,-2,-17-17*i,()=>{
          s.box(0,-97,9,104,217,15,indigo,VELVET)
          for(let j=0;j<3;j++){
            const y=-24-j*76
            glass(s,0,y,1,45,72,ink,4+j,'operaLight',gold)
            s.put('operaCurtain',35,y-34,-2,.19,.27,.27,ruby,VELVET)
            s.put('operaCurtain',-35,y-34,-2,-.19,.27,.27,ruby,VELVET)
            lamp(s,0,y-54,-3,.46,light,w.t+x)
            for(let k=-2;k<=2;k++){
              s.group(k*13,y-6,-6+abs(k)*1.1,()=>spectator(s,w,side*(47*i+19*j+k+83)),0,-.18*side,0,1.11)
            }
            s.cut(0,y+4,-9,106,15,19,carmine,LACQUER)
            s.box(0,y+6,48,104,9,104,bronze,GILT)
            for(const d of [-1,1])s.cut(0,y+4+7*d,-12,109,2.4,22,gold,GILT)
            for(let n=-3;n<=3;n++)s.put('lozenge',n*13,y+3,-19,6.2,9,1,light,GILT)
            s.put('galaColumn',-51,y+7,-11,1.16,1.16,1,ivory,MARBLE,PI/2)
          }
        },0,-.105)
      }
    },0,0,0,side,1,1)
  }
  function opera(s,w){
    const q=glide(.15,.96,w.leg,.33),{t}=w,x=320+1103*(1-q)
    const b=glide(.21,2.91,w.ending,.31)
    if(x>1327)return
    s.at(x,205,1498,()=>{
      s.box(0,-148,72,1127,339,89,0x33183e,MARBLE)
      s.box(0,-138,27,399,311,17,0x100832,VELVET)
      for(let i=-6;i<=6;i++){
        const h=125+92*(1-abs(i/7)),dx=i*27
        s.put('galaColumn',dx,2,16,1.43,1.47,h/78,0x7b5638,GILT,PI/2)
        s.put('ogeeLight',dx,-4,12,7,h-6,1,0x132568,MURANO,0,0,0,i+56)
        s.put('lozenge',dx,-h,12,13,21,2,mint,GEM)
      }
      for(const d of [-1,1]){
        galleries(s,w,d)
        s.put('galaColumn',d*201,4,-13,2.26,2.26,3.57,bronze,GILT,PI/2)
      }
      clockFace(s,w)
      for(let i=-6;i<=6;i++){
        const dx=i*79
        s.cut(dx,1,-41,79,22,25,indigo,MARBLE)
        s.cut(dx,-10,-49,81,2,15,gold,GILT)
        s.light(dx,-19,-58,23,85,i%2?0xff7639:0x41aaff,.41+.16*sin(t*2.4+i),.27*sin(t*.58+i),2)
        s.flare(dx,-11,-59,8,light,.9)
        for(let k=-1;k<=1;k++){
          s.put('marbleLeaf',dx+k*22,-4,-54,8,4,1.6,bronze,GILT,0,0,k*1.57)
          s.dot(dx+k*22,-4,-55,1.68,light,LAMP)
        }
      }
    },1,0,0,0,.76,.63)
    s.at(x,205,622,()=>{
      // The overhead fly rail carries the velvet drops and both sets of
      // suspension chains, even with the curtains at their widest point.
      s.box(0,-254,0,1110,9,16,ink,METAL)
      s.box(0,-218-24*b,-32,1104,7,17,indigo,WOOD)
      for(const d of [-1,1]){
        s.rod([325*d,-254,0],[325*d,-218-24*b,-32],2.55,gold,GILT)
        s.cut((189+71*b)*d,-254,-22,25,10,63,bronze,GILT)
      }
      for(const d of [-1,1]){
        s.group((173+152*b)*d,-132,0,()=>{
          const sway=.016*sin(1.58*t+d)+.034*sin(b*PI)
          s.group(0,0,0,()=>{
            s.put('operaCurtain',0,0,0,1,1,1,ruby,VELVET)
            s.put('embroideredHem',0,0,0,1,1,1,gold,GILT)
            s.cut(22,34,-1,67,8,24,gold,GILT,-.12)
            s.put('lozenge',5,36,-14,10,38,3,ivory,GILT)
            s.put('lozenge',5,36,-16,7,27,2,sea,GEM)
          },0,0,sway)
        },0,0,0,d,1,1)
        s.group((189+71*b)*d,-169,-47,()=>pendant(s,w,d),0,0,.076*sin(t*1.06+d))
      }
      for(let i=-3;i<=3;i++){
        const xx=i*173
        s.put('velvetSwag',xx,-169-24*b,-32,1,1,1,i%2?ruby:carmine,VELVET)
        s.put('swagTrim',xx,-169-24*b,-32,1,1,1,light,GILT)
      }
    },1,0,0,0,.57,.37)
    if(w.late>0)peacock(s,w)
  }
  // Automaton. Every train feather revolves about the same axle. The
  // shorter second tier has its own cam and closes some of the visible
  // gaps between the outer shafts. Stagger seventeen pairs on the chime.
  const azure=0x114acc,sapphire=0x11177a,teal=0x09b6ab,turquoise=0x26e7dd
  lathe('royalBarge',[[0,42],[1,46],[4,52],[7,62],[9,63],[11,61],[11,56],[16,52],[20,48],[25,36],[27,31]],32)
  const widthTable=[.16,.29,.33,.35,.38,.41,.47,.52,.57,.64,.72,.84,.94,1,.99,.87,.64,.042]
  const plumePoint=(u,v)=>{
    const a=17*v,i=min(16,floor(a)),x=2*u-1
    const width=mix(widthTable[i],widthTable[i+1],a-i)
    const cut=1-.065*abs(x)**3*(1+sin(v*PI*35))
    return [x*width*cut,-v+.008*x*x*sin(v*PI),.028*sin(PI*v)+x*x*width*.008]
  }
  const vane=new Model('trainVane')
  vane.grid(8,34,(u,v)=>[plumePoint(u,v)])
  vane.outline=Array.from({length:18},(_,i)=>plumePoint(0,i/17)).concat(
    Array.from({length:18},(_,i)=>plumePoint(1,i/17)).reverse())
  // The moving head and the flexible throat meet at the same spherical
  // bearing. The beak is assembled around a real jaw pivot.
  form('pavoneHead',[[-22,1,.64,1.2],[-19,-1,6.9,7],[-12,-3,11.2,12],[-5,-3,14.9,15.3],
    [2,-3,14.2,14],[9,-1,9.5,11],[14,1,5.9,7],[16,2,3.3,4]],24,.95,3)
  form('pavoneBill',[[0,0,5.1,7],[4,0,6.1,7.5],[10,.35,4.43,5.6],[18,2.21,2.76,3.16],
    [23,5,1.94,1.47],[25,8,.41,.31]],16,.76)
  form('pavoneJaw',[[0,1,3.22,5.7],[6,1.36,3.41,5.87],[13,1.44,2.23,3.45],[21,2.11,.31,.27]],14,.87)
  form('pavoneWing',[[0,0,5,7],[12,-3,14,9.5],[35,-3,13,8],[59,-5,8,6.46],[88,-13,.24,.48]],16,.81)
  form('pavoneBreast',[[-45,3,.41,.45],[-40,2,17,20],[-29,0,31,27],[-8,0,36,31],
    [14,-1,34,29],[36,3,20,21],[45,4,.44,.73]],24)
  sweep('pavoneBrow',[[-19,-5,-9,1.22],[-10,-7,-14,1.73],[-3,-9,-14.6,2.24],
    [2,-8.7,-14.12,1.92],[7,-5,-12,1.68],[10,-2,-9,.58]],8,4)
  sweep('pavoneCheek',[[-16,-2,-10,1],[-12,.39,-12.5,2],[-5,4,-14.63,2],[1,4.22,-14.25,1.33],[9,2,-9.84,1.24]],8,3)
  sweep('pavoneCrest',[[0,0,0,1],[-2,-7,0,.87],[-4.5,-13,0,.58],[-9,-18,0,.56]],7,3)
  function galaPose(w){
    const u=w.ending,brake=smooth(cue,cue+.69,u),rest=max(0,u-cue),hush=w.low?.23:1
    const lift=glide(0,1.95,u,.39),spread=glide(.74,cue,u,.39)
    const reaction=(w.scene.alert||0)*hush
    const dip=6*sin(rest*.94)**2*brake*hush+reaction*9
    const turn=.18*cos(.67*rest)*brake*hush-.13
    const aim=10*brake*sin(rest*.8)*hush
    const head=[7+aim,-120+dip+26*(1-spread),-16+4*turn]
    return {lift,spread,head,turn,dip,brake,rest,reaction,hush,rootY:199+244*(1-lift)}
  }
  function galaVane(w,pose,index,inner){
    const i=abs(index),sign=index<0?-1:1
    const step=inner?.119:.0886,j=inner?13:17
    const goal=(i/j)**1.04*step*j
    const u=w.ending
    const lag=i*.033+(inner?.16:0)
    const open=glide(.38+lag,cue-.031*(j-i),u,.37)
    const settle=max(0,u-cue),wave=w.low?0:.011*cos(2.1*settle-i*.51)*smooth(0,1,settle)
    const r=sign*(goal*(.047+.953*open)+wave*(i/j))
    const length=(inner?142+11*cos(i*2.2):213+(i%2?-23:6)+9*sin(i*.59)+25*(i/j)**1.5)
    const tilt=mix(-.53-i*.019,-.092+.062*cos(PI*i)+.012*sin(settle*1.9+i*.51),open)
    const pair=max(0,(i-1)/(j-1))
    const click=cue+.048+.734*(.45*pair+.55*pair*pair)
    return {r,tilt,length,width:inner?9.65:12.45,depth:(inner?-21:0)+(i%2)*6,click}
  }
  function spreadTrain(s,w,pose,inner){
    const total=inner?13:17
    s.group(0,-2,0,()=>{
      for(let i=-total;i<=total;i++){
        const {r,tilt,length:L,width:W,depth,click}=galaVane(w,pose,i,inner)
        s.group(0,0,depth,()=>{
          const n=i+total+(inner?35:0)
          s.put('trainVane',0,0,0,W,L,L,i%2?0x104896:0x0a3899,EYESPOT,0,0,0,n)
          s.rod([0,0,-.21],[0,-L*.61,.024*L],.85,bronze,GILT)
          s.rod([0,-L*.55,.024*L],[0,-L*.71,.018*L],.42,light,GOLD)
          // A slightly proud cabochon catches a line of light as each
          // vane latches. Its tiny pupil and glint ride the same pivot.
          s.group(0,-L*.823,L*.014,()=>{
            s.put('oval',0,0,0,W*.49,L*.059,2.67,ink,LACQUER)
            s.put('oval',0,-.4,-1,W*.38,L*.046,2.4,azure,GEM)
            s.put('oval',0,-.8,-2.1,W*.26,L*.03,2.3,sapphire,LACQUER)
            s.ball(-W*.11,-2,-4.2,.95,1.55,.38,ivory,LAMP)
            const flash=1-smooth(.02,.22,abs(w.ending-(inner?cue-.026*(total-abs(i)):click)))
            const a=.24+.76*max(0,cos(w.t*1.6-i*.39))**5
            if(!w.low)s.flare(-W*.16,-2,-4.8,5+13*flash,turquoise,a*.48+flash)
          })
        },tilt,0,r)
      }
    },0,0,0,1.32,1,1)
  }
  function royalHead(s,w,pose){
    const {rest,brake,dip,hush,reaction,turn,head}=pose
    const blink=1-.89*smooth(.167,.024,abs(mod(rest+2.2,4.44)-2.22))*brake
    const jaw=.077+brake*(.068+.061*sin(2.42*rest))*hush+.21*reaction
    const rotation=-.08+.021*dip
    // Distribute the nod over the entire throat. Fixed-height beads
    // pinch the outer skin when the head tucks between closed wings.
    const neck=[25,21,17,14.8,13,11.8,10.3,9.7,11.6].map((r,i)=>{
      const u=i/8,bend=sin(PI*u)*(.96+.18*cos(PI*u))
      const x=-17.5*bend+head[0]*smooth(.21,1,u)
      return [x,mix(-25,head[1],u),mix(-6,head[2],u*u),r]
    })
    const curve=s.tube('pavoneNeck',neck,azure,GEM,22,5)
    for(let i=0;i<6;i++){
      const {pos,tangent,r}=curve.seat(.25+i*.105,0,0)
      const theta=Math.atan2(tangent[0],-tangent[1])
      s.ring(...pos,r+.32,i?1:1.93,i%2?mint:gold,i%2?GEM:GILT,PI/2,0,theta)
      s.put('lozenge',pos[0],pos[1],pos[2]-r-.94,5.2,9,1.5,light,GILT,0,0,theta)
    }
    s.group(...head,()=>{
      s.put('pavoneHead',0,0,0,1,1,1,0x144ca3,GEM)
      s.put('pavoneBill',10,.57,-1,1,1,1,gold,GILT)
      s.put('pavoneJaw',11,5,-1,1,1,1,bronze,GILT,0,0,jaw)
      s.ball(16,-.1,-8.6,1.63,.68,.59,ink,METAL)
      for(const d of [-1,1]){
        s.group(0,0,0,()=>{
          s.put('pavoneBrow',0,0,0,1,1,1,light,GILT)
          s.put('pavoneCheek',0,0,0,1,1,1,ivory,MARBLE)
          s.group(-1.3,-2.37,-14.9,()=>{
            s.ball(0,0,0,7.85,5.36,2.05,ink,WOOD)
            s.ball(.1,0,-.67,6.77,3.73*blink,2.14,0xffbe36,LAMP)
            s.ball(1.7,0,-2.47,2.74,3.59*blink,1.18,ink,LACQUER)
            s.ball(2.54,-1.21*blink,-3.39,.81,.81*blink,.68,ivory,LAMP)
            s.glow(1,-.4,-4,11,gold,.28*blink)
          },0,0,.151)
          s.ball(-13,3.7,-11,3.7,4.92,1.42,teal,GEM)
        },0,0,0,1,1,d)
      }
      for(let j=-2;j<=2;j++){
        const a=j*.31-.2-.11*cos(w.t*2.6+j)*hush+.21*reaction
        s.group(-7,-14,0,()=>{
          s.put('pavoneCrest',0,0,0,1,1,1,gold,GILT)
          s.ball(-9,-18,0,2.63,4.68,2.68,bronze,GILT,-.72)
          s.ball(-9,-18,-1.5,2.09,3.56,2.62,mint,GEM,-.72)
          s.dot(-10,-19,-3.94,.94,light,LAMP)
        },0,.057*j,a)
      }
      s.put('lozenge',-4,-13,-11,5,8,3.64,ruby,GEM)
    },.054,turn,rotation,1.1)
  }
  function peacock(s,w){
    const pose=galaPose(w),{rootY,spread,rest,reaction}=pose
    s.at(320,rootY,756,()=>{
      spreadTrain(s,w,pose,false)
      spreadTrain(s,w,pose,true)
      s.put('royalBarge',0,16,-32,1,1,1,navy,LACQUER,PI/2)
      for(const [r,h] of [[51,11],[63,7],[55,3],[38,-8]])s.ring(0,h,-32,r,1.44,gold,GILT,PI/2)
      for(let j=-10;j<=10;j++){
        const a=j*.152,x=53*sin(a),z=-32-53*cos(a)
        s.group(x,0,z,()=>{
          s.put('marbleLeaf',0,-6,0,8.3,18,4,gold,GILT)
          s.put('marbleLeaf',0,-6,-1.4,6,14,3,j%2?ruby:sea,GEM)
          s.dot(0,-4,-4,1.81,light,LAMP)
        },-.28,-a,.08*sin(j*tau/12))
      }
      s.group(0,0,-39,()=>{
        for(const d of [-1,1]){
          const wing=.37*(1-spread)-.24+.082*sin(rest*2.33)*pose.hush-.36*reaction
          s.group(23*d,-25,1,()=>{
            s.put('pavoneWing',0,0,0,1,1,1,navy,LACQUER)
            for(let i=0;i<11;i++){
              const a=1.22+i*.104,dx=8+i*3.1,dy=-7+i*.44
              s.group(dx,dy,-15-.38*i,()=>{
                const L=94-2.9*i
                s.put('trainVane',0,0,0,10.7,L,L,azure,EYESPOT,0,0,0,62+i)
                s.rod([0,0,0],[0,-L*.91,.25],.61,gold,GILT)
                s.put('marbleLeaf',0,-L*.819,-1,9,L*.184,1.8,gold,GILT)
                s.put('marbleLeaf',0,-L*.819,-2,7.3,L*.144,1.8,turquoise,GEM)
              },.058,0,a)
            }
            for(let j=0;j<8;j++){
              const r=7.3-j*.42
              s.put('foilRay',12+j*8,-7.6-j*.63,-20,r,11.5,4,gold,GILT,0,0,2.03)
              s.put('foilRay',12+j*8,-7.6-j*.63,-22,r*.8,8,3,sea,GEM,0,0,2.03)
            }
          },-.33,0,wing*d,d,1,1)
        }
        s.put('pavoneBreast',0,-19,0,1,1,1,0x2259b5,GEM)
        royalHead(s,w,pose)
        for(let j=0;j<3;j++)for(let i=-3;i<=3;i++){
          const x=i*(10-j),y=-38+j*13-5*abs(i)
          const z=-37+abs(i)*3.1+j*.7
          s.put('foilRay',x,y,z,9,18,4,gold,GILT,0,0,PI-.18*i)
          s.put('foilRay',x,y,z-1.9,7.76,14,3,i%2?sea:azure,GEM,0,0,PI-.18*i)
        }
        s.put('lozenge',0,-31,-41,21,33,5,gold,GILT)
        s.put('lozenge',0,-31,-43,17,27,5,turquoise,GEM)
        s.flare(0,-31,-47,13+22*w.params.illumination[0],mint,.74+.38*w.params.illumination[0])
        s.illuminate(0,-38,-67,196,mint,.71,.37)
      })
    },1,0,0,0,.52,.49)
    // Surface displacement as the carriage lifts. Its reflection and
    // these specular arcs share the water's horizon, even at full jump.
    const wake=smooth(.91,1.4,w.ending)*smooth(3.22,1.88,w.ending)
    s.at(320,205,484,()=>{
      for(const d of [-1,1]){
        if(wake>.001&&!w.low)s.radiance(wake,()=>S.foam(s,w.t,d*56,1,0,.8,0x69e4ff))
        for(let i=0;i<12;i++){
          const u=mod(w.t*.68+hash(113+i),1),r=i*3
          s.light(d*(37+30*u+r+24*wake),1+7*u,0,8+16*u,.59,i%2?0x7efffc:light,
            pose.lift*(.31+wake)*sin(PI*u))
        }
      }
    },1,0,0,0,.43,.39)
    if(!w.low)confetti(s,w)
  }
  // One burst on the last chime. A later hyper fires the same two
  // dispensers. Fragments carry their initial momentum, then tumble.
  function confetti(s,w){
    const t=w.ending-cue
    if(t<0)return
    const age=t<4.8?t:w.boost
    if(age<0||age>5.1)return
    for(const d of [-1,1]){
      s.at(320+d*231,204,512,()=>{
        for(let i=0;i<60;i++){
          const id=i+553+108*d,u=age-.31*hash(id)
          if(u<=0)continue
          const k=hash(id+231),v=hash(id+159)
          const drift=(1-Math.exp(-u*1.9))*(81-293*k)
          const x=d*drift+u*4+sin(v*18+u*(3+k))*min(14,6*u)
          const y=u*61-(171+149*v)*(1-Math.exp(-u*2.54))
          if(y>9||y< -269)continue
          const spin=u*(6+14*k)+i
          const col=[mint,light,0xff2b75,gold,ivory][i%5]
          s.put('lozenge',x,y,k*56,2.6+k,4.4+v,1,col,GILT,spin,.67*spin,spin*1.24)
          s.glow(x,y,k*56-1.4,6,col,.4*max(0,cos(spin))**6)
        }
      },1,0,0,0,.48,.41)
    }
  }
  S.galaPose=galaPose;S.galaVane=galaVane


  S.scenes[6]=(s,w)=>{
    const {t,leg,late,ending,pan,air,low,reveal:b}=w
    const q=glide(.15,.96,leg,.33)
    const source=[309-pan*.12+17*sin(t*.14),85+air*.13]
    const shine=smooth(cue-.29,cue,late)*smooth(cue+1.48,cue,late)*(low?.29:1)
    w.lighting(tint(0xa9dcff,0xffd59a,q),tint(0x9990fc,0x9176c9,q),tint(0x306cc0,0xba366e,q),
      tint(0x613986,0x291458,q),mix(.00026,.00012,q),[-.67,-.72,-.46],source,.37)
    w.params.illumination[0]=shine
    S.water(s,w,205,0x092954,492,MAT.LAGOON)
    if(q<1)canal(s,w)
    if(q>0)opera(s,w)
    bridge(s,w)
    guest(s,w)
  }
})(globalThis.Riot.Sets)
