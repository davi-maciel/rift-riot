// Independent animal motion. Coordinates passed to foxPath are seconds,
// not scene progression, so hit bonuses never skip a landing or a step.
'use strict'
;((R)=>{
  const {sin,cos,min,max,floor,abs,PI}=Math
  const {World,mod,fade,smooth,hash,tau}=R
  function foxPath(seconds){
    const t=mod(seconds,22)
    const legs=[
      // launch, landing, rail start, rail end, rise
      [0,1.28,880,618,76],[5,5.86,618,486,51],[6.15,7.2,486,342,67],
      [12.36,13.48,342,490,64],[13.7,14.65,490,616,43],[18.16,19.62,616,887,84]
    ]
    let x=880,dir=-1,since=0
    for(const [a,b,start,end,rise] of legs){
      if(t<a){
        const wait=a-t
        const k=since<.13?6:since<.4?7:wait<.16?2:wait<.42?7:
          since<1?8:since<1.61?1:since<2.34?0:8
        if(wait<.79)dir=Math.sign(end-start)
        return {x,height:0,dir,k,phase:'rail'}
      }
      if(t<=b){
        const u=(t-a)/(b-a),h=4*u*(1-u)
        const k=u<.13?3:u<.35?4:u<.56?5:u<.83?4:3
        return {x:start+(end-start)*u,height:h*rise,dir:Math.sign(end-start),k,phase:'leap'}
      }
      x=end;since=t-b;dir=Math.sign(end-start)
    }
    return {x,height:0,dir,k:8,phase:'away'}
  }
  // Ease the turnaround of the flukes. The second sheet fills the fast
  // part of the stroke between the horizontal and downward key poses.
  const whale=[0,0,1,8,2,3,4,11,12,13,14,5,5,15,6,16,7,17,10,9,3,2,8,1]
  const shark=[0,1,3,2,2,3,1,4,5,6,6,5,8,7,4,1]
  function swimPose(name,phase){
    const set=name==='skywhale'?whale:shark
    return set[floor(mod(phase,1)*set.length)]
  }
  Object.assign(World.prototype,{
    wildCel(name,k,x,y,w,angle,alpha,dir=1,px=152,py=122){
      if(alpha<=0||x< -w||x>640+w)return
      const c=this.c,scale=w/284
      c.save();c.globalAlpha*=fade(alpha)
      c.translate(x,y);c.rotate(angle);c.scale(dir*scale,scale)
      c.drawImage(this.img[name],k%3*304,floor(k/3)*244,304,244,-px,-py,304,244)
      c.restore()
    },
    swim(name,x,y,w,tilt,alpha,phase){
      const flying=name==='skywhale',k=swimPose(name,phase)
      const pump=sin(phase*tau-.8)
      // The fluke pulls, then the chest lifts and the calf answers. The
      // atlas is registered to the eye so the chin doesn't jump as it turns.
      const angle=tilt+.049*pump
      const cx=x+w*(flying?.205:.314),cy=y+w*(flying?-.071:-.023)+sin(phase*tau-1.7)*w*.035
      this.wildCel(k>=9?'flukes':name,k%9,cx,cy,w,angle,alpha,1,flying?211:241,flying?104:122)
      if(alpha<=0||this.low)return
      const {p,c,t}=this
      c.save();c.globalAlpha*=fade(alpha)
      if(flying&&w>130){
        // A short puff comes from the blowhole just after the crest.
        const u=mod(phase+.16,2)
        if(u<.39)for(let i=0;i<14;i++){
          const q=fade((u-hash(i)*.09)/.3),r=(hash(i+6)-.5)*w*.33
          if(q<=0||q>=1)continue
          const xx=cx+w*.048+r*q,yy=cy-w*.084-w*.27*4*q*(1-q*.81)
          p.circle(xx,yy,(1-q)*2.1+.4,i%2?'#fffddd':'#aafaffbd')
        }
      }
      for(let i=0;i<14;i++){
        const q=mod(t*.66+hash(i+45),1),stamp=phase-q*.59
        const xx=x-w*(.38+q*.48),yy=y+w*.18*sin(tau*stamp-1.71)+10*sin(i)-q*28
        p.circle(xx,yy,.4+1.36*(1-q),flying?'#ffebaeaa':'#c3ffeead',flying?0:.8)
      }
      c.restore()
    },
    shrineFox(map){
      const {t,p,c,z}=this,path=foxPath(t)
      if(path.phase==='away')return
      const x=map.X(path.x),y=map.Y(318.6-path.height)
      const jumping=path.phase==='leap'
      // The shadow stays on the wood below its paws. Both the contact
      // point and the animal use the exact same camera as the railing.
      const w=jumping?83:72
      p.circle(x,map.Y(318.6),z*(18-.13*path.height),'#25175a91',0,.11)
      for(let j=5;j>=1&&jumping;j--){
        const tail=foxPath(t-j*.063)
        this.glint(map.X(tail.x),map.Y(301-tail.height),3+j*.47,'#96f9ff',.74-j*.12)
      }
      this.wildCel('fox',path.k,x,y,w*z,0,1,path.dir,jumping?152:190,228)
      c.save()
      for(let i=0;i<3;i++){
        const u=t*1.46+i*tau/3
        const xx=x+z*(cos(u)*39-path.dir*7),yy=y+z*(-27+sin(u*1.4)*16)
        p.glow(xx,yy,10*z,'#50f7ffd2');p.circle(xx,yy,1.7*z,'#f7ffff')
      }
      c.restore()
    }
  })
  Object.assign(R,{foxPath,swimPose})
})(globalThis.Riot)

;((R)=>{
  const {World,mod,tau}=R
  const {sin,cos,abs,floor,PI}=Math
  const poses={
    koi:['tide',0,1.32,1.14],angler:['tide',1,.51,1.16],
    ray:['reefDance',0,.57,1.22],jelly:['reefDance',1,.71,1.21],
    octopus:['abyssDance',0,.62,1.23],kraken:['abyssDance',1,.2,1.19],
    lucky:['crew',0,1.17,1.16],mechanic:['crew',1,.86,1.18],
    cosmo:['visitors',0,.94,1.24],welder:['visitors',1,1.18,1.2]
  }
  function motionCel(id,t,phase=0,angry=false){
    if(id==='kraken'){
      const q=mod(t+1.2,5.67)
      return angry?3:q<.056?1:q<.19?2:q<.28?1:q>4.6&&q<5.18?3:0
    }
    const u=mod(t*poses[id][2]+phase,1)
    const index=floor(u*8)
    return (id==='jelly'?[0,1,2,3,3,2,1,1]:id==='angler'?[0,0,1,2,3,2,1,0]:[0,0,1,2,3,3,2,1])[index]
  }
  Object.assign(World.prototype,{
    mill(w,h,ax,ay){
      const {p,c,t,img}=this,[key,sx,sy,sw,sh]=R.tiles.windmill
      // Separate the sails from the tower. The old diagonal sails occupied
      // the top left corner of the island, down to the edge of the roof.
      c.save();c.translate(-ax*w,-ay*h);c.scale(w/sw,h/sh)
      c.save();c.beginPath()
      c.moveTo(0,0);c.lineTo(45,0);c.lineTo(45,84);c.lineTo(76,84)
      c.lineTo(78,74);c.lineTo(95,74);c.lineTo(106,82);c.lineTo(117,70)
      c.lineTo(117,0);c.lineTo(sw,0);c.lineTo(sw,sh);c.lineTo(0,sh)
      c.closePath();c.clip();c.drawImage(img[key],sx,sy,sw,sh,0,0,sw,sh)
      c.restore()
      p.poly([75,82,79,42,96,41,106,82],'#421c38')
      p.poly([78,82,80,44,94,42,103,82],'#b66537')
      p.poly([80,81,81,44,90,43,95,81],'#ffdc96')
      p.poly([73,46,86,21,102,46],'#56223d')
      p.poly([76,44,86,23,93,44],'#f95621')
      for(let y=55;y<=76;y+=14){p.rect(84,y,5,8,'#60244a');p.rect(85,y,2,7,'#ffe49c')}
      c.translate(82,45);c.rotate(-t*1.41)
      for(let j=0;j<4;j++){
        c.rotate(PI/2)
        p.poly([-2,1,-10,-39,9,-44,2,0],'#442141')
        p.poly([-1,-6,-8,-38,7,-41,1,-5],'#ffb057')
        p.poly([0,-7,-5,-36,6,-39,2,-10],'#fff4c1')
        p.rect(-1,-43,2,43,'#a3582b')
        for(let k=2;k<=5;k++)p.poly([-k*1.6,-k*7,k*1.4,-k*7-2],'#7c3e2d',1.1)
      }
      p.circle(0,0,5,'#381631');p.circle(0,0,3,'#ffc55d')
      c.restore()
    },
    animatedTile(id,w,h,ax,ay){
      if(id==='windmill'){this.mill(w,h,ax,ay);return true}
      const spec=poses[id]
      if(!spec)return false
      const [sheet,row,,scale]=spec
      const k=motionCel(id,this.t,w*.0178,this.pulse>.35||this.boost<.93)
      const size=scale*w
      const x=(.5-ax)*w,y=(.5-ay)*h+(id==='ray'?.09:0)*w
      this.c.drawImage(this.img[sheet],260*k,260*row,260,260,x-size*.5,y-size*.5,size,size)
      return true
    },
    gulls(x,y){
      const {p,c,t}=this
      for(let i=0;i<4;i++){
        const flap=sin(t*6.7+i*2.4),bend=sin(t*6.7+i*2.4-.87),s=1-.087*i
        c.save();c.translate(x-14*i,y+sin(t*2+i)*5+8*i);c.scale(s,s)
        const dx=10+2*cos(t*6.7+i)
        p.poly([-5,1,-6+dx*.46,-flap*7,dx,-bend*12,3,-flap*2,7,1],'#8badce')
        p.poly([-9,1,-4,-2,5,-1,7,1,-4,3],'#feffdf')
        p.poly([-1,1,-7,flap*6,-16,bend*12,-10,bend*6,-4,1],'#fff9cc')
        p.rect(6,0,3,1,'#ff9c4e')
        c.restore()
      }
    },
    // Additional moving mechanisms are drawn in each object's own 100-unit
    // frame. Rotor centres and lights move with its bank and heading.
    parts(id,w,h,ax,ay){
      const {c,p,t}=this
      if(!mechanisms.has(id))return
      c.save();c.translate(-ax*w,-ay*h);c.scale(w/100,w/100)
      const stroke=(x,y,X,Y,col,n=1)=>p.poly([x,y,X,Y],col,n)
      const prop=(x,y,r,k,aspect=.24,col='#fff18c')=>{
        c.save();c.translate(x,y);c.scale(aspect,1)
        const a=t*k
        p.circle(0,0,r,'#c0fcff27')
        p.circle(0,0,r,'#f5fffd73',.6)
        for(let j=0;j<3;j++){
          const u=a+j*tau/3,dx=cos(u),dy=sin(u)
          stroke(0,0,r*dx,r*dy,'#192644',3.6)
          stroke(0,0,r*.88*dx,r*.88*dy,col,2.1)
          stroke(r*.73*dx,r*.73*dy,r*dx,r*dy,'#ffffff',1.5)
        }
        c.restore();p.circle(x,y,2,'#482143');p.circle(x,y,1.16,col)
      }
      const wheel=(x,y,r,omega)=>{
        c.save();c.translate(x,y)
        p.circle(0,0,r,'#0c0c28')
        p.circle(0,0,r-.9,'#c3d6fa',1)
        for(let j=0;j<6;j++){
          const a=t*omega+j*PI/3
          stroke(0,0,(r-1)*cos(a),(r-1)*sin(a),j%2?'#7a8cc9':'#fff3c7',1)
        }
        p.circle(0,0,r*.23,'#ff4a96');c.restore()
      }
      const pennant=(x,y,v,col)=>{
        const top=[],bottom=[]
        for(let j=0;j<=6;j++){
          const xx=x-j*v*.19,yy=y+sin(t*7-j*.9+x)*j*v*.024
          top.push(xx,yy);bottom.unshift(xx,yy+v*.3*(1-j/6))
        }
        p.poly(top.concat(bottom),col);stroke(x,y,x,y+v*.43,'#fff2c5',.84)
      }
      if(id==='ferry'){
        const a=sin(t*3.7)
        stroke(30,8,30+a*7,8,'#18132b',1.7)
        p.circle(30+7*a,8,1,'#fbf789')
        pennant(21,12,13,'#ff2f52')
        for(let i=0;i<4;i++)p.rect(33+i*8,30,4,2,sin(i+t*5)>0?'#fff4ac':'#91d8ea')
      }else if(id==='liner'||id==='coach'||id==='rapid'||id==='rapidCar'){
        for(const xx of [18,23,76,81])wheel(xx,h/w*100-1,1.51,13)
        const x=mod(t*56,98)
        stroke(x,3,x-2,7,'#e7ffff94',1.6)
        stroke(x+2,3,x,7,'#fff8e057',.9)
      }else if(id==='zeppelin'||id==='billboard'){
        prop(6,26,10,31)
        for(let i=0;i<3;i++)p.rect(36+i*10,41+sin(i+t)*1.4,4,1.7,sin(i+t*3)>0?'#ffab37':'#fffbac')
      }else if(id==='plane')prop(92,27,16,48)
      else if(id==='ace')prop(95,37,19,54)
      else if(id==='submarine'){
        prop(7,53,18,23,.42,'#ffc24f')
        const k=sin(t*2.8)
        stroke(24,17,24+7*k,12,'#9c5c17',3)
        p.circle(24+7*k,12,2.2,'#7fffff')
      }else if(id==='butterfly'){
        const a=sin(t*10+w)
        p.poly([24,34,2+11*abs(a),19+6*a,3+9*abs(a),53+6*a,22,44],'#ffc349')
        stroke(21,36,5+10*abs(a),37+5*a,'#fffbc0',5)
      }else if(id==='taxi'||id==='patrol'){
        for(const x of id==='taxi'?[26,67]:[16,85]){
          c.save();c.translate(x,id==='taxi'?42:52);c.rotate(PI/2)
          prop(0,0,12,x<30?29:-31,.26,'#89ffff');c.restore()
        }
        if(id==='patrol'){
          const x=53+sin(t*4)*6
          stroke(55,57,x,68,'#152043',4);p.circle(x,68,3,'#ff72af')
        }
      }else if(id==='coupe'){
        for(const x of [17,64])wheel(x,24,7.4,26)
      }else if(id==='courier'){
        for(const x of [20,83])wheel(x,87,8.6,13)
        pennant(24,32,18,'#fff9bc')
      }else if(id==='drone'){
        for(const d of [-1,1]){
          const x=50+d*32,y=51+sin(t*8+d)*2
          c.save();c.translate(x,y);c.rotate(PI/2)
          prop(0,0,12,d*43,.21,'#ffad27');c.restore()
          const a=sin(t*3.8+d)
          for(const j of [-1,1])stroke(50+d*20,79,50+d*20+j*(6+3*a),89,'#d69434',3.2)
        }
      }else if(id==='satellite'){
        const sweep=sin(t*2)
        p.circle(49,17,11,'#2d365a',0,.41,.4*sweep)
        p.circle(49,16,10,'#d4e1fd',1.5,.38,.4*sweep)
        stroke(49,16,49+11*sweep,4,'#eee0ba',1.9)
        p.circle(49+11*sweep,4,1.9,'#ffc64e')
        for(const d of [-1,1])stroke(50+d*(33+11*sweep),33,50+d*(33+11*sweep),50,'#caf8ff92',1.9)
      }else if(id==='saucer'){
        for(let i=0;i<9;i++){
          const a=t*3.7+i*tau/9
          if(sin(a)<0)continue
          p.circle(50+42*cos(a),42+5*sin(a),1.9,i%2?'#c2ffff':'#d6ff33')
        }
        const k=sin(t*6)
        stroke(60,26,64+k*5,19,'#bbff53',2.1)
        p.circle(64+k*5,19,2.4,'#eaed3c')
      }else if(id==='clipper'){
        for(const [x,y] of [[42,10],[66,21],[83,26]])pennant(x,y,12,'#47edff')
        for(const x of [30,53])prop(x,79,6,tau*3.5,.63,'#55dcff')
      }else{
        const cruiser=id==='cruiser'
        const r=cruiser?4.8:3.8
        for(const y of cruiser?[24,37,48]:[27,39])prop(5,y,r,23,.65,cruiser?'#62ecff':'#ff8f37')
        const a=sin(t*2.5)
        stroke(26,14,30+5*a,8+4*a,'#526485',1.5)
        p.circle(30+5*a,8+4*a,1.1,'#ffed8a')
      }
      c.restore()
    }
  })
  const mechanisms=new Set('ferry liner coach rapid rapidCar zeppelin billboard plane ace submarine butterfly taxi patrol coupe courier drone satellite saucer clipper cruiser shuttle racer'.split(' '))
  R.motionCel=motionCel
})(globalThis.Riot)
