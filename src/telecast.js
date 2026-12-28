// Neon Ward's three arcade cabinets. Draw into a native-resolution raster,
// including the small type, so the picture also holds up on a close camera.
'use strict'
;((R)=>{
  const {sin,cos,PI,round,floor,min,max}=Math
  const random=i=>{const n=sin(i*127.1+311.7)*43758.545;return n-floor(n)}
  const glyph={
    A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',
    J:'71152',K:'55655',L:'44447',M:'57755',N:'57775',O:'25552',P:'65644',Q:'25573',R:'65655',
    S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',
    0:'75557',1:'26227',2:'71247',3:'71317',4:'55711',5:'74617',6:'34757',7:'71122',8:'75757',
    9:'75716','!':'22202','-':'00700','+':'02720','/':'11244',':':'02020'
  }
  class Bitmap{
    constructor(width,height,read=false){
      const canvas=document.createElement('canvas')
      canvas.width=width;canvas.height=height
      this.c=canvas.getContext('2d',{willReadFrequently:read})
      this.canvas=canvas;this.c.imageSmoothingEnabled=false
    }
    box(x,y,w,h,col){
      this.c.fillStyle=col
      this.c.fillRect(round(x),round(y),round(w),round(h))
    }
    dot(x,y,col){this.box(x,y,1,1,col)}
    line(x,y,x2,y2,col){
      x=round(x);y=round(y);x2=round(x2);y2=round(y2)
      const n=max(1,Math.abs(x2-x),Math.abs(y2-y))
      for(let i=0;i<=n;i++)this.dot(x+(x2-x)*i/n,y+(y2-y)*i/n,col)
    }
    oval(x,y,rx,ry,col){
      for(let i=-ry;i<=ry;i++){
        const dx=round(rx*Math.sqrt(1-i*i/((ry+.3)*(ry+.3))))
        this.box(x-dx,y+i,dx*2+1,1,col)
      }
    }
    // Fill with horizontal pixel runs. Avoid antialiased fringes on edges.
    poly(col,...pts){
      let top=Infinity,bottom=-Infinity
      for(let i=1;i<pts.length;i+=2){top=min(top,pts[i]);bottom=max(bottom,pts[i])}
      for(let y=Math.ceil(top);y<bottom;y++){
        const x=[]
        for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
          const a=pts[i+1],b=pts[j+1]
          if((y<a)!==(y<b))x.push(round(pts[i]+(y-a)/(b-a)*(pts[j]-pts[i])))
        }
        x.sort((a,b)=>a-b)
        for(let i=0;i<x.length;i+=2)this.box(x[i],y,x[i+1]-x[i],1,col)
      }
    }
    gradient(y,h,cols){
      cols.forEach((c,i)=>this.box(-64,y+floor(i*h/cols.length),448,Math.ceil(h/cols.length),c))
    }
    text(str,x,y,col,s=1,align=0){
      str=String(str).toUpperCase()
      x-=round((str.length*4-1)*s*align)
      for(const ch of str){
        const rows=glyph[ch]
        if(rows)for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(rows[j]&(4>>i))this.box(x+i*s,y+j*s,s,s,col)
        x+=4*s
      }
    }
    layer(img,x=0,y=0){this.c.drawImage(img.canvas,round(x),round(y))}
  }
  // Independent overscan on near and far planes lets the director follow
  // the players, while the deck stays locked to the actors' feet.
  function layer(draw,pocket=false){
    const b=new Bitmap(pocket?224:448,pocket?92:184)
    b.c.translate(pocket?32:64,0);draw(b)
    return b
  }
  const white='#ffffe9',navy='#152452',shadow='#353865',red='#d62b33',yellow='#ffd240'
  function harborSky(b){
    b.gradient(0,83,['#164fa6','#1f6ac7','#2782df','#29a2f5','#44baf4','#67d5ff','#95edff','#c7fffa'])
    // Windblown banks of cumulus. Cool shadows pile onto warmer lit rims.
    for(const [x,y,w] of [[173,58,14],[259,50,31],[345,35,22],[65,44,36],[-10,40,29],[135,36,9]]){
      for(let i=0;i<10;i++){
        const dx=(i-5)*w*.4,k=max(2,round((1-Math.abs(i-5)*.14)*w*(.34+.46*random(i+x))))
        b.oval(x+dx,y-k*.4,k+3,k,white)
        b.oval(x+dx+1,y-k*.4+4,k+5,k,'#cef8fb')
        b.oval(x+dx+1,y-k*.4+8,k+7,k,'#93d3f9')
      }
      b.box(x-w*2.5,y+3,w*5,2,'#ddf9ff')
      b.box(x-w*2,y+7,w*5,1,white)
    }
    b.poly('#6faae0',-64,41,9,55,20,51,64,67,103,48,120,52,127,49,153,65,169,61,185,67,239,46,274,59,320,50,384,66,384,87,-64,87)
    b.poly('#428ebc',-64,64,70,75,82,70,106,60,121,60,139,69,159,73,215,58,264,66,299,51,384,57,384,85,-64,85)
    for(let i=0;i<88;i++){
      const x=i*5-60,w=round(3+random(i)*8),y=round(65+14*random(i+10))
      b.box(x,y,w,83-y,'#3886b0');b.box(x,y,w*.66,83-y,'#67b6d7')
      b.box(x,y,w,1,'#cff6f3')
      for(let j=1;j<w;j+=3)b.box(x+j,y+2,1,7,'#3474a2')
    }
    // Near island and the striped light.
    b.poly('#166c8f',151,84,167,76,184,77,199,69,220,76,242,76,268,84)
    for(let i=0;i<13;i++)b.oval(182+i*5,76+round(random(i)*5),8,4,i%3?'#2b9c86':'#46c483')
    b.poly('#233766',200,76,202,51,210,51,212,76)
    b.poly(white,201,76,203,51,208,51,209,76)
    b.box(202,57,7,4,red);b.box(201,66,8,4,red)
    b.box(200,51,12,2,navy);b.box(202,46,8,5,navy);b.box(203,47,4,3,yellow)
    b.poly(red,199,46,205,42,212,46);b.line(206,42,206,39,navy)
    b.gradient(82,28,['#3aaabd','#70e6e3','#48ccd7','#2aaeca','#187db3','#17529b'])
    b.box(-64,82,448,1,'#effffb')
    for(let i=0;i<440;i++){
      const y=83+random(i)*24
      b.box(random(i+239)*448-64,y,2+random(i+151)*10,1,i%5===1?'#b0fffa':y>96?'#0f6da6':'#2ebbc8')
    }
  }
  function ship(b){
    // Tugboat with a cutwater, striped funnel, guard rail, and two decks.
    b.poly(navy,-59,72,-5,72,5,75,80,75,109,69,98,86,86,91,-52,91)
    b.poly(red,-59,86,98,86,90,91,-52,91)
    b.poly('#234876',-59,74,83,76,106,71,96,82,49,83,-59,81)
    b.line(77,76,108,69,white);b.box(-59,74,80,2,white)
    b.box(20,75,58,1,white)
    for(let i=-4;i<9;i++){
      b.box(i*9,78,3,2,navy);b.dot(i*9+1,80,'#6b92ac')
      b.box(i*9,71,1,4,shadow)
    }
    b.box(-59,71,132,1,shadow);b.text('RR-02',77,79,white)
    for(const x of [1,20]){
      b.box(x,43,13,22,navy);b.box(x+1,46,10,19,red)
      b.box(x+2,46,3,19,'#ff693a');b.box(x,52,12,3,white)
      b.box(x-1,43,15,3,navy);b.box(x,43,9,1,shadow)
    }
    b.box(-6,61,68,14,navy);b.box(-4,62,64,12,'#a9c7d4')
    b.box(36,52,27,22,navy);b.box(36,52,25,20,white)
    b.box(40,63,22,10,'#edcfab')
    for(let i=-1;i<10;i++)b.box(6*i,65,4,4,'#285780')
    b.box(34,50,31,2,navy);b.box(33,50,31,1,yellow)
    for(let i=0;i<5;i++)b.box(37+5*i,54,4,5,'#285780')
    b.line(24,54,47,28,shadow);b.line(47,28,86,72,shadow)
    b.line(47,49,47,26,navy);b.line(48,49,48,28,white)
    b.box(41,35,13,1,navy);b.dot(47,25,red)
    b.line(85,72,85,57,navy);b.line(84,63,59,62,navy)
    for(let i=1;i<=7;i++){
      const x=47+i*4,y=29+i*4.5
      b.poly([red,yellow,'#24a8ff'][i%3],x,y,x+3,y+4,x-3,y+6)
    }
    for(let i=0;i<18;i++)b.box(104-i*9,90+sin(i*5),13,1,i%3?'#7be7e8':white)
  }
  function crane(b){
    for(const x of [265,288]){
      b.box(x-2,27,8,63,navy);b.box(x,26,4,60,'#b94031')
      b.box(x-1,26,2,59,'#ff9737')
    }
    for(let j=0;j<5;j++){
      const y=30+12*j
      b.line(269,y+1,286,y+12,navy);b.line(269,y,286,y+11,red)
      b.line(269,y+12,286,y,navy);b.line(269,y+11,286,y-1,'#ff9737')
    }
    b.poly(navy,203,40,207,36,334,26,338,34,203,45)
    for(let i=0;i<16;i++){
      const x=207+i*8,y=37-round(i*.083*8)
      b.line(x,y,x+4,y+5,red);b.line(x+4,y+5,x+8,y-1,'#ff8831')
    }
    b.line(204,38,337,27,yellow);b.line(204,43,337,32,'#ff6238')
    b.line(207,37,274,11,navy);b.line(274,11,335,29,navy)
    b.line(240,34,274,11,navy);b.line(274,11,281,30,red)
    b.box(284,35,19,14,navy);b.box(285,35,17,11,'#f36525')
    b.box(286,36,14,5,white);b.box(289,37,10,4,'#45b3d3')
    for(let i=0;i<5;i++){
      const x=253+24*i
      b.box(x,73,23,15,navy);b.box(x+1,74,21,13,i%2?'#cb473a':'#115d99')
      b.box(x+1,74,21,1,i%2?'#fcad57':'#80e6ff')
      for(let j=3;j<20;j+=4)b.box(x+j,75,2,11,'#453763')
    }
  }
  function pier(b){
    b.box(-64,106,448,45,navy)
    for(const y of [108,113,120,128,138,149]){
      const h=3+floor((y-108)/6)
      b.box(-64,y,448,h,'#cb774b');b.box(-64,y,448,1,'#ffda86')
      b.box(-64,y+h-1,448,1,'#8d4740')
      for(let i=0;i<20;i++){
        const x=round(random(i+y)*448)-64
        b.box(x,y+1+random(i)*(h-3),random(i+y*3)*42,1,i%5===0?'#f9b351':'#a25142')
      }
      for(let i=-1;i<=1;i++){
        const x=160+(i+(y%2===0?-.3:.2))*(180+y*.3)
        b.line(x,y,x+2,y+h,navy);b.dot(x-3,y+1,navy);b.dot(x+4,y+1,navy)
      }
    }
    for(let x=-60;x<401;x+=63){
      for(let j=0;j<63;j++)b.box(x+j,96+sin(j*PI/63)*7,1,2,'#543658')
      b.box(x-3,93,8,15,navy);b.box(x-2,93,4,13,'#b25a38')
      b.box(x-1,93,1,13,'#e1954e')
      b.box(x-4,92,10,4,navy);b.box(x-3,92,8,2,'#ffb749')
      b.box(x-3,97,8,3,'#f8cc7f');b.box(x+2,97,3,3,'#b9824e')
    }
    // Palm fronds spill in from the frame, catching the sun on one edge.
    for(const [x,y,d] of [[-5,31,1],[329,17,-1]]){
      for(let j=0;j<78;j++){
        const u=x+d*round(j*.28+sin(j*.057)*3)
        b.box(u-5,y+j,10,2,navy);b.box(u-3,y+j,7,2,j%6?'#8b4141':'#d4863b')
      }
      for(let i=0;i<8;i++){
        const angle=.51*i-1.9
        const dx=cos(angle)*d,dy=sin(angle)
        for(let j=0;j<58;j++){
          const u=x+dx*j,v=y+dy*j*.65+j*j*.011
          b.box(u,v,3,2,'#6dcd51')
          const h=(j%5?1:.55)*sin(j/59*PI)*17
          b.line(u,v+1,u+dx*h*.41,v+h+1,'#074564')
          b.line(u,v,u+dx*h*.24,v+h*.72,'#098463')
          b.line(u,v,u+dx*h*.12,v+h*.31,'#54b643')
        }
      }
    }
  }
  // Deckhands at the gangway. A row of tiny, independently timed cheers
  // gives the pier a crowd without encroaching on the playable silhouettes.
  function onlookers(b,t,pan,dy){
    for(let side=0;side<2;side++)for(let j=0;j<4;j++){
      const d=side?-1:1,x=160+d*(-155+13*j)+pan,y=dy+93+round(2*sin(t*.12+4*j+side))
      const mix=j+side*4,shirt=[white,'#1993cf',red,yellow][mix%4]
      const skin=['#9f4c33','#f6ac60','#df7940'][mix%3]
      for(const k of [-1,1]){
        const hand=x+k*7,top=y-3-round((k===d||j%2?7:0)*(.62+.53*sin(t*.12+mix)))
        b.line(x+3*k,y+3,hand,top,navy);b.line(x+3*k,y+2,hand,top-1,skin)
        b.box(hand-1,top-2,3,3,navy);b.box(hand-1,top-2,2,2,skin)
      }
      b.box(x-5,y,11,14,navy);b.box(x-4,y,9,13,shirt)
      b.box(x-4,y+4,9,2,mix%2?white:'#30509e')
      b.box(x-3,y-6,7,7,navy);b.box(x-2,y-5,5,5,skin)
      b.box(x,y-4,3*d,1,navy);b.dot(x+d,y-2,white)
      if(mix%2){b.box(x-3,y-7,7,2,white);b.box(x,y-6,5*d,1,shirt)}
    }
  }
  function harbor(){
    const sky=layer(harborSky),boat=layer(ship),dock=layer(crane),floor=layer(pier)
    return (b,t,pan,lift)=>{
      const far=round(pan*.09),near=round(pan*.22),deck=round(pan*.36),dy=round(lift*.51)
      b.layer(sky,far-64,dy)
      for(let j=0;j<48;j++){
        const x=(random(j)*361+t*.18)%361-18+far,y=dy+85+random(j+1)*21
        b.box(x,y,2+sin(j+t*.08)*2,1,j%3?'#c4ffe7':white)
      }
      const sway=round(4*sin(t*.009))+near,rise=dy+round(sin(t*.05))
      b.layer(boat,sway-64,rise)
      for(let i=0;i<11;i++)b.box(sway+48+i,rise+27+sin(i*.51-t*.13),1,6-i*.38,i<5?red:yellow)
      for(let i=0;i<5;i++){
        const k=(i*24+t)%120
        b.oval(sway+23-k*.32,rise+41-k*.18,3+round(k*.04),2+round(k*.05),k>94?'#ebfaff':'#a9d9ff')
      }
      b.layer(dock,near-64,dy)
      const hook=near+221+round(8*sin(t*.015)),drop=dy+56+round(6*sin(t*.029))
      b.box(hook,dy+42,1,drop-dy-42,navy);b.box(hook+4,dy+42,1,drop-dy-42,navy)
      b.box(hook-1,drop,7,4,navy)
      b.line(hook+2,drop+3,hook-10,drop+9,shadow);b.line(hook+2,drop+3,hook+14,drop+9,shadow)
      b.box(hook-11,drop+9,27,12,navy);b.box(hook-10,drop+10,25,10,'#ea7735')
      for(let i=0;i<6;i++)b.box(hook-9+i*4,drop+10,2,9,'#ad4032')
      for(let j=0;j<4;j++){
        const x=round((j*22+t*.25)%422)-42,y=dy+31+round(sin(j*8+t*.02)*5)+j*3
        const wing=round(2*sin(j+t*.24))
        for(const d of [-1,1]){
          b.line(x,y,x+3*d,y+wing-1,navy);b.line(x,y+1,x+4*d,y+wing,white)
        }
      }
      onlookers(b,t,deck,lift)
      b.layer(floor,deck-64,lift)
    }
  }

  const sumi='#191226',plum='#382039',violet='#572642',wine='#832640',lacquer='#bc2f31',sun='#ffb643',rice='#fff2b3'
  function dusk(b){
    b.gradient(0,92,[violet,wine,'#b62748','#d4363b','#ed4737','#fb6828','#ff8533','#ffa135','#ffbb45','#ffdf76'])
    for(let i=0;i<42;i++){
      const y=12+random(5+i)*51
      b.box(random(i+68)*435-62,y,12+random(i)*87,1+random(i*4)*2,y<28?wine:y<45?lacquer:'#ef5230')
    }
    // Burnished disk, interrupted only by the fine bands of evening cloud.
    b.oval(160,58,39,39,'#ff9d29');b.oval(160,58,36,36,'#ffd547');b.oval(160,58,33,33,rice)
    b.oval(160,58,31,31,'#fffada')
    for(const [x,y,w] of [[90,42,49],[125,44,4],[177,54,66],[180,52,45],[116,66,63],[168,67,34],[148,28,92]]){
      b.box(x,y,w,1,'#ffb934');b.box(x+4,y+2,w*.28,1,sun)
    }
    b.poly('#da4b36',-64,77,-2,44,42,53,56,48,80,56,97,43,118,63,131,59,179,81,204,59,224,66,281,35,346,62,384,41,384,98,-64,98)
    b.poly('#a32b42',-64,45,2,37,29,59,61,45,107,63,128,62,169,89,198,72,229,64,246,55,261,62,281,51,311,62,344,57,384,69,384,96,-64,96)
    b.poly(wine,-64,53,13,66,44,53,63,70,113,69,157,88,209,79,245,64,252,75,320,61,369,53,384,58,384,98,-64,98)
    for(let i=0;i<45;i++){
      const y=61+random(i)*29
      b.box(random(i+11)*432-56,y,9+random(i+22)*47,1,i%3?lacquer:'#ff8235')
    }
    b.gradient(89,29,['#d1363a','#a92a39',wine,violet,plum])
    for(let i=0;i<155;i++){
      const y=random(i+271)*20
      b.box(147+(random(i)-.5)*(50+y*3),89+y,random(i*17)*28+4,1,i%3?sun:'#fc6633')
    }
  }
  function pagoda(b,x,y,n){
    b.box(x-1,y-10,2,n*10+12,sumi);b.dot(x,y-11,sun)
    for(let i=0;i<3;i++)b.box(x-2,y-i*2-4,4,1,plum)
    for(let j=0;j<n;j++){
      const w=j*3+13,h=y+j*10
      b.box(x-w+8,h+3,w*2-16,9,sumi)
      for(let k=0;k<2*w-17;k+=4)b.box(x-w+9+k,h+7,2,3,k%3?sun:lacquer)
      for(const d of [-1,1]){
        b.poly(sumi,x,h-4,x+d*(w-5),h+2,x+d*w,h,x+d*(w-3),h+4,x,h+6)
        b.line(x,h-4,x+d*(w-6),h+1,violet)
        b.box(x+d*(w-5),h+4,1,3,lacquer);b.dot(x+d*(w-5),h+7,sun)
      }
    }
  }
  function temple(b){
    pagoda(b,52,26,6);pagoda(b,219,54,4);pagoda(b,319,38,5)
    b.poly(plum,-64,88,12,75,44,81,65,76,92,87,112,86,141,94,135,96,-64,98)
    b.poly(plum,180,98,184,94,231,88,256,79,276,82,320,64,384,86,384,98)
    for(let j=0;j<68;j++){
      const x=j*6-52
      if(x>99&&x<228)continue
      const y=round(67+random(j+35)*19)
      b.box(x,y,1,94-y,sumi)
      for(let i=0;i<4;i++)b.poly(plum,x,y+i*5-8,x+i+3,y+i*5,x-i-3,y+i*5)
      if(j%7===0)b.box(x+4,90,3,1,sun)
    }
    for(let j=0;j<6;j++){
      const x=28+j*49,y=82+j%2*4
      if(j===3)continue
      b.box(x-7,y+4,15,6,sumi);b.poly(sumi,x-12,y+4,x,y-2,x+11,y+4)
      for(let k=-5;k<6;k+=3)b.box(x+k,y+5,2,3,k%4?sun:lacquer)
    }
  }
  function gate(b){
    for(const d of [-1,1]){
      const x=160+92*d
      b.poly(sumi,x-7,8,x+7,8,x+7+d*6,112,x-7+d*6,112)
      b.poly(lacquer,x-5,8,x+5,8,x+5+d*6,110,x-5+d*6,110)
      b.poly(wine,x+1*d,9,x+6*d,9,x+13*d,110,x+6*d,110)
      for(let i=0;i<2;i++)b.line(x-d*(4-i),24,x+d*(2+i),98,sun)
      for(const y of [23,35,91,99]){
        const u=x+d*round(y*.06)
        b.box(u-8,y,17,4,sumi);b.box(u-7,y,14,1,y===91?sun:wine)
      }
      b.box(x+6*d-9,101,19,8,sumi)
      // Upturned lacquer eaves and the cross beam.
      b.poly(sumi,160,14,x+d*18,10,x+d*40,4,x+d*37,12,x+d*23,19,160,23)
      b.poly(lacquer,160,19,x+d*23,15,x+d*37,11,x+d*22,22,160,25)
      b.line(160,19,x+d*22,15,sun)
      b.line(160,22,x+d*23,18,wine)
      b.box(160,29,111*d,7,sumi);b.box(160,30,d*107,4,lacquer)
      b.box(160,30,d*107,1,sun)
      b.box(x+15*d,27,3*d,11,sumi)
      for(let j=0;j<83;j++){
        const u=160+d*j,v=48-(j/83)**2*12
        b.box(u,v,1,2,sumi);b.dot(u,v,j%4?sun:wine)
        if(j%17===6){
          b.line(u,v+1,u-1,v+5,sumi)
          b.box(u-2,v+4,3,3,rice);b.box(u-1,v+6,3,3,rice);b.box(u-2,v+8,2,2,rice)
        }
      }
    }
    b.box(153,19,15,19,sumi);b.box(154,20,13,17,sun);b.box(155,21,11,15,wine)
    b.poly(rice,160,23,164,29,160,34,156,29)
    b.poly(wine,160,26,162,29,160,32,158,29)
    for(const d of [-1,1]){
      // Plum tree trunks and scattered blossom clusters.
      const x=160+d*152
      b.poly(sumi,x+22*d,110,x-8*d,95,x-3*d,62,x-31*d,43,x-29*d,39,x-9*d,46,x-25*d,21,x-19*d,22,x+4*d,47,x+8*d,12,x+34*d,0)
      for(let i=0;i<8;i++){
        const y=23+random(i+1)*40,dx=28+random(i+24)*28
        b.line(x,y,x-d*dx,y-7,sumi);b.line(x,y+1,x-d*dx,y-7,sumi)
        for(let j=0;j<19;j++){
          const u=x-d*dx+random(i+j*19)*34-15,v=y-7+random(i*14+j)*14-9
          b.oval(u,v,3,2,[violet,wine,'#c5234c','#ed4458'][j%4])
          b.dot(u+1,v-2,j%3?'#fc8890':rice)
        }
      }
    }
  }
  function bridge(b){
    for(let x=-51;x<=380;x+=32){
      b.box(x-2,96,4,14,sumi);b.box(x-1,96,1,14,lacquer)
      b.oval(x,94,3,3,sumi);b.oval(x,93,2,2,sun);b.dot(x-1,92,rice)
      for(let i=0;i<4;i++)b.box(x+8*i,99,2,11,plum)
    }
    b.box(-64,97,448,4,sumi);b.box(-64,97,448,1,sun);b.box(-64,98,448,1,lacquer)
    b.box(-64,106,448,38,sumi)
    for(let y=107,h=2;y<145;h+=2,y+=h){
      b.box(-64,y,448,h-1,plum);b.box(-64,y,448,1,y>120?violet:wine)
      for(let i=0;i<24;i++){
        const x=random(y+i)*448-64
        b.box(x,y+random(i)*(h-2),3+random(i*17)*48,1,i%5?sumi:violet)
      }
      const w=12+random(y)*24
      b.box(160-w*.5,y,w,1,lacquer)
    }
    for(const d of [-1,1])for(let j=0;j<3;j++){
      const x=160+d*(58+j*52)
      b.line(x,108,x+(23+j*19)*d,145,sumi)
      b.line(x-d,108,x+(22+j*19)*d,145,sumi)
      for(let i=0;i<4;i++)b.dot(x+(4+i*7+j*4)*d,112+i*7,wine)
    }
  }
  function crimson(){
    const sky=layer(dusk),castle=layer(temple),torii=layer(gate),deck=layer(bridge)
    return (b,t,pan,lift)=>{
      const dy=round(lift*.5),x=round(pan*.18)
      b.layer(sky,pan*.06-64,dy)
      for(let i=0;i<12;i++)b.box(147+pan*.06+sin(t*.067+i*9)*23,dy+89+i,7+sin(i+t*.08)*4,1,rice)
      b.layer(castle,pan*.095-64,dy)
      for(let i=0;i<6;i++){
        const u=256-((t*.32+8*i)%238),v=dy+57+round(sin(i)*6),k=round(2*sin(t*.16+i))
        b.line(u-2,v+k,u,v,sumi);b.line(u,v,u+2,v+k,sumi)
      }
      b.layer(torii,x-64,lift)
      for(const d of [-1,1])for(let i=0;i<2;i++){
        const k=160+d*(109+25*i)+x,h=lift+54+8*i,u=k+round(sin(t*.048+i)*2)
        b.line(k,lift+24,u,h,sumi)
        b.oval(u,h,8,11,sumi);b.oval(u,h,7,10,lacquer);b.oval(u,h,5,10,'#fa5026')
        b.oval(u-d,h+1,4,8,sun);b.box(u-d,h-7,2,14,rice)
        for(let j=-2;j<=2;j++)b.box(u-7,h+4*j,15,1,wine)
        b.box(u-5,h-11,11,2,sumi);b.box(u-4,h+9,9,2,sumi)
        b.box(u-1,h+11,3,6,lacquer);b.box(u,h+11,1,8,sun)
      }
      b.layer(deck,pan*.36-64,lift)
      for(let i=0;i<26;i++){
        const k=t+42*i,v=(random(i)*161+k*.36)%161-10,u=(79*i+k*.48)%400+x-35+sin(k*.055)*9
        b.box(u,v,2,1,i%3?'#ff949f':'#fc544d');b.dot(u+sin(k*.15),v+1,i%2?rice:'#ff6c70')
      }
    }
  }

  const lcd=['#14271f','#486442','#94b457','#e1f792']
  const [black,dark,light,paper]=lcd
  function town(b){
    b.box(-32,0,224,47,paper)
    for(let i=0;i<11;i++){
      const x=13*i-7,y=13+random(i*2)*13
      b.box(x,y,16,1,light);b.box(x+5,y-1,9,1,light);b.box(x+8,y-2,4,1,light)
    }
    for(let i=0;i<25;i++){
      const x=9*i-32,h=25+floor(random(i)*13)
      b.box(x,h,9,47-h,light);b.box(x+2,h-2,6,2,light)
      b.box(x+7,h+1,1,41-h,dark)
      if(i%2)b.box(x+3,h-5,1,5,light)
      for(let y=h+2;y<44;y+=4)for(let j=0;j<2;j++)b.box(x+1+j*3,y,2,2,(j+i)%2?dark:paper)
    }
    for(let i=0;i<19;i++){
      const x=-27+i*12,h=37+round(random(i)*5)
      b.box(x,h,12,18,dark)
      b.poly(dark,x,h,x+12,h-6,x+12,h+1)
      b.box(x+1,h+1,8,2,light)
      if(i%7===2){
        b.box(x+6,h-18,5,19,dark);b.box(x+5,h-19,7,2,dark)
        for(let j=0;j<3;j++)b.box(x+6,h-15+j*5,5,2,light)
      }
    }
    b.box(-32,45,224,2,black);b.box(-32,47,224,8,light)
    for(let x=-32;x<192;x+=7){
      b.line(x,47,x+7,54,dark);b.line(x,54,x+7,47,dark)
      b.box(x+3,45,1,1,paper)
    }
  }
  function clockface(b){
    b.box(124,27,22,25,black);b.box(125,27,20,25,light)
    b.poly(black,121,20,135,4,149,20);b.poly(dark,125,19,135,6,135,19)
    b.box(135,4,1,4,black)
    for(const x of [127,132,137,142]){
      b.box(x-1,32,4,16,dark);b.box(x,32,2,16,black);b.box(x,38,2,1,light)
    }
    for(const y of [17,32,43]){
      b.box(122,y,26,3,black);b.box(123,y,24,1,light)
    }
    b.oval(135,24,11,11,black);b.oval(135,24,10,10,light)
    b.oval(135,24,9,9,black);b.oval(135,24,8,8,paper)
    for(let i=0;i<12;i++){
      const a=i*PI/6
      b.dot(135+sin(a)*7,24+cos(a)*7,black)
      if(i%3===0)b.dot(135+sin(a)*6,24+cos(a)*6,black)
    }
  }
  function gears(b,x,y,r,angle){
    for(let i=0;i<12;i++){
      const a=angle+i*PI/6
      b.box(x-1+cos(a)*r,y-1+sin(a)*r,3,3,black)
    }
    b.oval(x,y,r-1,r-1,black);b.oval(x,y,r-2,r-2,light);b.oval(x,y,r-3,r-3,dark)
    for(let i=0;i<6;i++){
      const a=angle+PI*i/3
      b.oval(x+(r-5)*cos(a),y+(r-5)*sin(a),r>10?2:1,r>10?2:1,black)
    }
    b.oval(x,y,3,3,black);b.oval(x,y,2,2,light);b.dot(x,y,black)
  }
  function platform(b){
    b.box(-32,52,224,20,black);b.box(-32,53,224,1,paper);b.box(-32,54,224,13,light)
    for(let x=-32;x<193;x+=10){
      b.line(x,54,x+(x-80)*.15,67,dark)
      b.line(x+1,54,x+1+(x-80)*.15,67,paper)
      b.dot(x+3,55,black);b.dot(x+6,55,black)
      for(let k=0;k<3;k++)b.line(x+2+k,68,x+k,71,light)
    }
    b.box(-32,58,224,1,dark);b.box(-32,59,224,1,paper);b.box(-32,64,224,1,dark)
    for(let x=-32;x<193;x+=14){
      b.box(x,49,5,4,black);b.box(x,49,4,1,paper);b.dot(x+2,51,light)
    }
    for(let i=0;i<12;i++)for(let x=0;x<222;x+=2)b.dot(x+(i&1)-32,66-i,i<2?dark:light)
  }
  function train(b,x,y,t){
    for(let k=0;k<4;k++){
      const u=x-k*21
      b.box(u-15,y-2,21,1,black);b.box(u-18,y-8,19,7,black)
      b.box(u-17,y-7,17,3,light);b.box(u-19,y-9,21,2,black)
      for(let j=0;j<4;j++)b.box(u-j*4-4,y-7,1,3,black)
      for(let j=0;j<2;j++)b.box(u-16+j*12,y-1,4,1,black)
    }
    b.box(x,y-7,12,6,black);b.box(x+3,y-7,6,1,light)
    b.box(x+7,y-10,3,4,black);b.box(x+6,y-11,5,2,black)
    b.box(x+12,y-6,2,4,dark);b.dot(x+13,y-5,paper);b.dot(x+13,y-4,paper)
    for(let j=0;j<3;j++){
      b.oval(x+j*4,y-2,2,2,black)
      b.dot(x+j*4+sin(t*.35),y-2+cos(t*.35),light)
    }
    for(let i=0;i<6;i++){
      const k=(t+13*i)%78,r=1+round(k*.045)
      b.oval(x+8-k*.5,y-13-k*.18,r+1,r,light)
      b.oval(x+8-k*.5,y-14-k*.18,r,r,paper)
    }
  }
  function pocket(){
    const sky=layer(town,true),tower=layer(clockface,true),deck=layer(platform,true)
    return (b,t,pan,lift)=>{
      const dy=round(lift*.42),x=round(pan*.072),gx=round(pan*.12)
      b.layer(sky,pan*.042-32,dy)
      train(b,round((t*.63)%263)-15,45+dy,t)
      b.layer(tower,x-32,dy)
      b.line(x+135,24+dy,x+135+sin(t*.009)*5,24+dy-cos(t*.009)*5,black)
      b.line(x+135,24+dy,x+135+sin(t*.108)*7,24+dy-cos(t*.108)*7,black)
      b.box(x+134,23+dy,3,3,black);b.dot(x+135,24+dy,paper)
      gears(b,gx+18,35+dy,13,t*.024)
      gears(b,gx+36,48+dy,9,-t*.0346)
      gears(b,gx+2,50+dy,9,-t*.0346)
      gears(b,gx+155,48+dy,8,-t*.039)
      b.layer(deck,pan*.18-32,lift)
    }
  }
  R.telecast={Bitmap,backgrounds:[harbor,crimson,pocket],lcd}
})(globalThis.Riot)
