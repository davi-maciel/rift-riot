// Neon Ward's television. Every channel sees the same rainy street.
// Build the layers once, then sample the live stage cues on each frame.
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

  const lcd=['#14271f','#486442','#94b457','#e1f792']
  const deep='#090b29',ink='#13113d',night='#19194f',shade='#222465',
    steel='#39438d',chrome='#7071ae',mist='#a8b9f7',blue='#2451a3',ocean='#1c84c6',
    sea='#16406f',teal='#137399',sky='#31bdde',ice='#59f5ff',white='#d7ffff',
    port='#481840',plum='#481852',wine='#79205c',grape='#342265',purple='#6940ab',
    iris='#ab68d4',ruby='#bd235c',rose='#ff2975',pink='#ff69ab',peach='#ffbbcf',
    rust='#99334f',flame='#ed513c',orange='#ff8943',gold='#ffcb59',lemon='#fff5a7'
  const {mod,hash,tau}=R.Sets
  function tile(w,h,ox,oy,draw){
    const b=new Bitmap(w,h)
    b.c.translate(ox,oy);draw(b)
    return (dst,x,y)=>dst.layer(b,x-ox,y-oy)
  }
  function pixels(b,x,y,pal,rows){
    for(const s of rows){
      for(let i=0;i<s.length;i++)if(pal[s[i]])b.dot(x+i,y,pal[s[i]])
      y++
    }
  }
  function dotRing(b,x,y,r,col){
    for(let i=0;i<36;i++){
      const a=i*tau/36
      b.line(x+r*cos(a),y+r*sin(a),x+r*cos(a+tau/36),y+r*sin(a+tau/36),col)
    }
  }
  function bolt(b,x,y,c,hi){
    b.box(x-2,y,5,1,c);b.box(x,y-2,1,5,c);b.dot(x,y,hi)
  }
  // Stepped rooflines, aerials, window banks, utility gantries. Far-left
  // and far-right clusters move at a different depth from the shopfronts.
  function city(b,near){
    if(!near){
      b.gradient(-54,156,[deep,night,'#192760','#193474','#1c4896','#2466a7',ocean,sky])
      for(let i=0;i<37;i++){
        const x=i*12-58,y=round(7+random(i+6)*52),w=9+floor(random(i)*13)
        b.box(x,y,w,104-y,blue)
        b.box(x+3,y-3,w-7,4,teal);b.box(x+7,y-13,1,13,blue)
        b.box(x+w-2,y+4,1,66,sky);b.box(x+1,y,w-3,1,ocean)
        for(let l=y+4;l<90;l+=5){
          b.box(x+2,l,w-4,3,sea)
          for(let k=2;k<w-3;k+=3){
            const v=random(79*i+l*3+k)
            if(v>.52)b.box(x+k,l,2,2,v>.95?pink:v>.73?sky:ocean)
          }
        }
        if(i%4===0)b.dot(x+7,y-13,peach)
      }
    }
    for(const d of [-1,1]){
      for(let i=0;i<14;i++){
        if((i%3===2)!==near)continue
        const x=round(160+d*(19+hash(i*34+d)*136-i%3*2))
        const y=round(47-hash(i*17+d)*102)
        const w=round(9+hash(i*75+d)*12)
        const lo=near?night:sea,mid=near?steel:blue,edge=near?wine:teal
        const neon=near?rose:sky,light=near?pink:ice
        b.box(x-w,y,2*w,94-y,lo);b.box(x-w,y,5,94-y,mid)
        b.box(x-w+2,y,1,94-y,edge);b.box(x+w-2,y,1,94-y,neon)
        b.box(x-w+4,y-6,w*2-8,7,lo);b.box(x-w+4,y-6,w*2-8,1,neon)
        b.box(x-1,y-22,1,16,lo);b.box(x-5,y-14,9,1,mid)
        b.box(x-4,y-11,6,1,lo);b.dot(x-1,y-22,pink)
        for(let l=y+3;l<90;l+=6){
          b.box(x-w+5,l,w*2-9,4,near?ink:night)
          for(let k=-w+6;k<w-6;k+=4){
            const q=random(47*l+19*k+i)
            if(q<.21)continue
            b.box(x+k,l,3,3,q<.52?mid:q<.66?edge:q<.84?teal:q<.94?neon:sky)
            if(q>.92)b.box(x+k,l,2,1,light)
          }
          if((l-y-3)%30===0)b.box(x-w,l-2,2*w,1,edge)
        }
        if(i%5===0)for(let l=y+2;l<69;l+=24){
          b.line(x-w+3,l,x+w-2,l+24,mid);b.line(x+w-2,l,x-w+3,l+24,edge)
        }
      }
    }
  }
  function overpass(b){
    for(let i=-16;i<=16;i++){
      const x=round(11.5*i)
      if(Math.abs(i)%5===3){
        b.box(x-3,4,6,37,night);b.box(x-2,4,2,37,steel)
        b.poly(night,x-14,3,x+15,3,x+2,15,x-2,15)
        b.line(x-12,4,x-2,14,blue)
        b.box(x-5,7,11,2,shade);b.box(x-5,7,11,1,teal)
        b.box(x,-20,1,20,ink);b.box(x-2,-19,5,1,steel);b.dot(x,-19,ice)
      }
    }
    b.box(-245,-14,490,1,shade)
    b.box(-245,0,490,6,deep);b.box(-245,0,490,1,ice);b.box(-245,5,490,1,blue)
    for(let i=-21;i<=21;i++){
      const x=round(11.5*i)
      b.box(x,2,8,1,rose);b.box(x+1,2,5,1,pink);b.box(x+9,0,1,6,steel)
    }
  }
  // The tube lettering is a small custom seven-dot kana font. Text and
  // placement follow the same storefronts as the three-dimensional street.
  const kana={
    'カ':[8,8,127,9,9,17,38],'ラ':[62,0,127,1,2,4,24],
    'オ':[4,4,127,12,20,36,76],'ケ':[32,32,63,68,4,8,16],
    'ー':[8,8,8,8,8,8,8],'メ':[2,2,36,20,8,20,98],
    'ン':[32,17,1,2,4,8,48],'ゲ':[37,34,32,63,68,4,24],
    'ム':[8,8,16,16,34,37,121]
  }
  function lantern(b,x,y,label,warm){
    const hi=warm?peach:white,edge=warm?rose:sky,lo=warm?wine:sea
    const h=10*label.length+7
    b.box(x-9,y-3,19,h+6,deep);b.box(x-8,y-2,17,h+4,lo)
    b.box(x-7,y-1,15,h+2,edge);b.box(x-6,y,13,h,lo)
    b.box(x-5,y+1,11,h-2,warm?ruby:teal)
    b.box(x-6,y,1,h,hi);b.box(x-5,y,10,1,hi)
    for(let j=0;j<label.length;j++){
      const letters=kana[label[j]]
      for(let v=0;v<7;v++)for(let u=0;u<7;u++){
        if(letters[v]&(64>>u))b.dot(x+u-3,y+5+v+j*10,hi)
      }
    }
    b.box(x-8,y+h+2,17,1,steel)
    b.dot(x-6,y+h+2,ice);b.dot(x+6,y+h+2,pink)
  }

  // Lucky paw on the left, Sector 09 on the right. The outline, bloom
  // shoulders and hot tube centers are all authored on the pixel grid.
  function lucky(b){
    b.oval(-9,-57,23,23,deep);b.oval(-9,-57,21,21,wine)
    dotRing(b,-9,-57,20,rose);dotRing(b,-9,-57,19,pink)
    b.oval(-9,-57,18,18,port);b.oval(-9,-58,16,16,plum)
    pixels(b,-23,-70,{x:rose,y:pink,h:peach,b:wine,k:ink,l:gold,n:lemon},[
      '..xx...................xx..',
      '..hyxx...............xxyh..',
      '..hybyxx..xxxxxxxxx.xxyby..',
      '..xybbyyyyhhhhhhhhyyybbby..',
      '..xykbbkkkkkkkkkkkkkbbkby..',
      '..xykkkkkkkkkkkkkkkkkkkby..',
      '..xykkkkkkkkkkkkkkkkkkkby..',
      '.xybkkkkkkkkkkkkkkkkkkkbby.',
      '.xykkkkkkkkkkkkkkkkkkkkkby.',
      '.xykkkkkkkkkkkkkkkkkkkkkby.',
      '.xykkkkkkkkkkkkkkkkkkkkkby.',
      '.xykbbkkkkkkkkkkkkkkkkbbby.',
      'xyyyhhykkkkkyyykkkkkyhhyyyy',
      'xxkkkkyykkkkkhkkkkkyykkkkxx',
      'xyyyhhykkkkllllllllkyhhyyyy',
      '.xykkkkkkkkkknkkkkkkkkkky..',
      '..xyhyykkkkkkkkkkkkkyyhyy..',
      '...xyyykkkkkkkkkkkkkkbyy...',
      '..yx..xhyyyyyyyyyyyyyhy.xy.',
      '......xxxyyyyyyyyyyyxxx....',
      '...........xllllx..........',
      '...........lnnlll..........',
      '...........lkkkkl..........',
      '............xllx...........'
    ])
    bolt(b,-25,-69,rose,white);bolt(b,2,-43,rose,lemon)
  }
  function face(b,t){
    const open=mod(t,4.17)>.16,dy=round(1.6*sin(t*2.7))
    for(const x of [-16,-3]){
      b.box(x-2,-61,5,1,peach)
      if(open){
        b.box(x-1,-62,3,1,white);b.dot(x-2,-60,pink);b.dot(x+2,-60,pink)
      }
    }
    b.line(-11,-56,-9,-54,lemon);b.line(-9,-54,-7,-56,lemon)
    b.line(1,-45,9,-52+dy,rose);b.line(3,-44,10,-51+dy,pink)
    b.oval(10,-53+dy,6,6,wine);dotRing(b,10,-53+dy,6,rose)
    b.oval(10,-52+dy,2,1,pink)
    b.box(9,-56+dy,2,2,peach);b.dot(7,-54+dy,pink);b.dot(13,-54+dy,pink)
  }
  function sector(b){
    b.oval(10,-63,19,19,deep);b.oval(10,-63,17,17,port)
    dotRing(b,10,-63,17,rose);dotRing(b,10,-63,16,ruby)
    b.oval(10,-63,15,15,night);dotRing(b,10,-63,14,ice)
    b.text('09',10,-67,teal,3,.5);b.text('09',10,-68,ice,3,.5)
    b.box(-13,-49,49,13,ink);b.box(-12,-48,47,11,wine)
    b.box(-11,-47,45,9,port)
    b.text('ARCADE',12,-45,pink,1,.5)
    b.box(-10,-45,7,1,rose);b.box(-10,-43,7,1,ruby)
    b.box(27,-45,7,1,rose);b.box(27,-43,7,1,ruby)
  }
  function noodle(b){
    b.oval(-6,-52,13,12,wine);dotRing(b,-6,-52,12,rose)
    b.box(-13,-52,15,2,peach)
    b.poly(ruby,-13,-50,2,-50,-3,-45,-9,-45)
    b.box(-10,-48,9,1,lemon);b.box(-9,-45,7,1,peach)
    for(let j=0;j<3;j++){
      const x=j*4-10
      b.line(x,-54,x+1,-56,pink);b.line(x+1,-56,x,-59,orange)
    }
    b.line(-1,-52,3,-59,lemon)
  }
  // Street-level cel details. The counter has a cooking surface, fluted
  // lanterns, noodle bowls and stools with little chrome foot rests.
  function counter(b){
    b.box(-35,-29,71,28,port)
    for(let x=-33;x<35;x+=6){
      b.box(x,-27,4,17,rust);b.box(x,-25,3,11,ruby)
      b.box(x+1,-24,1,10,flame)
    }
    b.box(-34,-21,69,1,wine)
    for(const x of [-30,30]){
      b.box(x-1,-32,2,8,deep)
      b.oval(x,-23,4,6,ruby);b.oval(x,-23,3,5,flame)
      b.oval(x+1,-23,1,5,orange)
      for(let k=0;k<3;k++)b.box(x-3,-26+k*3,7,1,rose)
      b.box(x-2,-29,5,1,ink);b.box(x-2,-17,5,1,ink)
    }
    b.box(-35,-13,70,12,deep)
    for(let x=-34;x<35;x+=4){
      b.box(x,-11,3,10,port);b.box(x,-10,1,8,wine)
    }
    b.box(-35,-14,70,1,lemon);b.box(-35,-13,70,1,orange)
    b.box(-35,-11,70,1,rust)
    for(const x of [-22,-12,12,22]){
      b.box(x-2,-16,5,2,peach);b.box(x-3,-17,7,1,lemon)
      b.box(x-2,-16,4,1,iris);b.line(x+1,-18,x+3,-21,gold)
    }
    for(let i=-2;i<=2;i++){
      const x=13*i
      b.box(x-5,-1,11,2,deep);b.box(x-1,-7,3,6,ink);b.box(x-1,-6,1,6,chrome)
      b.box(x-3,-2,7,1,steel);b.box(x-4,-8,9,3,port)
      b.box(x-4,-8,9,1,peach);b.box(x-4,-7,7,1,ruby)
    }
  }
  function cabinets(b){
    b.box(-35,-29,71,28,ink)
    for(let i=-2;i<=2;i++){
      const x=14*i,c=[ice,pink,gold][(i+3)%3]
      b.box(x-6,-26,12,26,steel);b.box(x-5,-25,10,25,shade)
      b.box(x-6,-26,12,1,chrome);b.box(x-6,-25,1,14,mist)
      b.box(x-4,-25,8,3,deep);b.box(x-3,-24,6,1,c)
      b.box(x-5,-21,10,9,deep);b.box(x-4,-20,8,7,night)
      b.box(x-6,-11,12,3,deep);b.box(x-6,-11,12,1,c)
      b.box(x-4,-8,8,7,deep);b.box(x+1,-6,2,3,steel)
      b.dot(x+1,-6,c);b.box(x-5,-1,10,1,teal)
    }
  }
  function storefront(b,d,k){
    const shop=d<0,edge=shop?rose:sky,light=shop?peach:ice,shadow=shop?wine:sea
    b.box(-37,-177,75,178,deep);b.box(-35,-160,71,150,shade)
    for(let y=-161;y<=-45;y+=19){
      b.box(-32,y,65,16,night);b.box(-31,y,63,1,steel)
      b.box(-32,y+16,65,2,ink);b.box(-32,y+17,65,1,shadow)
      for(let u=-28;u<29;u+=9){
        b.box(u,y+2,7,12,ink)
        for(let j=0;j<2;j++)for(let i=0;i<2;i++){
          const c=random(y*11+u*14+k+i*5+j)
          b.box(u+i*4,y+3+j*6,3,4,c>.85?edge:c>.72?teal:c>.56?shadow:shade)
        }
      }
      b.box(-24*d-6,y+6,14,9,ink);b.box(-24*d-5,y+6,12,7,steel)
      b.oval(-24*d,y+9,3,3,night);b.line(-24*d-2,y+7,-24*d+2,y+11,chrome)
    }
    for(const u of [-35,34]){
      b.box(u,-153,3,155,ink);b.box(u,-135,1,98,edge);b.box(u+1,-130,1,95,shadow)
      for(let j=0;j<6;j++)b.box(u-1,j*18-137,5,2,steel)
    }
    b.box(-39,-4,79,5,shade);b.box(-39,0,79,2,ink);b.box(-38,0,77,1,chrome)
    if(shop)counter(b)
    else cabinets(b)
    b.box(-37,-36,75,5,deep);b.box(-36,-35,73,2,edge);b.box(-35,-35,71,1,light)
    for(let j=0;j<13;j++){
      const x=j*6-36,c=shop?(j%2?port:ruby):(j%2?night:sea)
      b.box(x,-32,6,5,c);b.box(x+1,-27,4,1,c)
      if(j%2)b.box(x+2,-30,2,2,shop?lemon:ice)
    }
    if(shop&&k===2)lucky(b)
    else if(shop&&k===1)noodle(b)
    else if(!shop&&k===2)sector(b)
    else{
      b.box(-31,-59,63,21,deep);b.box(-30,-58,61,19,wine);b.box(-29,-57,59,17,port)
      b.text(shop?'OPEN':k?'WARD 09':'CLUB',0,-53,pink,2,.5)
      b.box(-27,-56,55,1,ruby);b.box(-27,-42,55,1,rose)
    }
    if(k<2){
      const label=[['ゲーム','ラーメン','カラオケ'],['カラオケ','ゲーム','ラーメン']][shop?0:1][k]
      lantern(b,-d*26,-85,label,shop!==(k%2===1))
    }
  }
  // Work at the final display pitch for the two closest light boxes.
  // Decimating a one-pixel glyph would erase strokes as the camera pans.
  function tubeSign(b,d,camera,w,h){
    const sx=w/320,sy=h/144
    const left=d<0,small=w===160
    const text=left?'カラオケ':'ラーメン'
    const x=round((camera.x-25*d)*sx),y=round((camera.y-72)*sy)
    const hi=left?peach:white,lo=left?wine:sea,mid=left?ruby:teal,edge=left?rose:sky
    const r=small?4:6,spacing=small?5:9,length=4*spacing+(small?2:3)
    b.box(x-r-2,y-3,r*2+5,length+6,deep)
    b.box(x-r-1,y-2,r*2+3,length+4,lo)
    b.box(x-r,y-1,r*2+1,length+2,edge)
    b.box(x-r+1,y,r*2-1,length,mid);b.box(x-r+1,y,1,length,hi)
    b.box(x-r+1,y,r*2-2,1,hi)
    for(let j=0;j<4;j++){
      const row=kana[text[j]]
      for(let l=0;l<7;l++)for(let k=0;k<7;k++){
        if(row[l]&(64>>k))b.dot(x+(k-3)*(small?.6:1),y+spacing*j+(small?1+l*.5:3+l),hi)
      }
    }
    if(left)return
    const ax=round((camera.x+11)*sx),ay=round((camera.y-41)*sy)
    b.box(ax-13,ay-3,27,7,port)
    b.text('Arcade',ax,ay-2,pink,1,.5)
  }

  function bustle(b,d,k,t,age){
    if(d<0){
      if(k===2)face(b,t)
      // Chef lifts a strand of noodles from the bowl.
      const hand=round(2.3*sin(t*3)),lift=round(1.08*cos(t*3))
      b.line(2,-17,10,-20-hand,orange);b.line(7,-21-hand,13,-21-hand,lemon)
      b.box(12,-21-hand,1,4+hand,gold)
      b.oval(0,-19+lift,5,4,flame);b.oval(0,-20+lift,4,3,orange)
      b.box(-5,-23+lift,10,2,peach);b.box(-1,-23+lift,2,2,ruby)
      b.box(-3,-20+lift,2,2,deep);b.box(2,-20+lift,2,2,deep)
      b.oval(0,-17+lift,1,1,gold);b.dot(0,-17+lift,rust)
      b.line(-4,-18,-8,-16,pink)
      for(let i=0;i<2;i++){
        const u=mod(t*9+i*5,10)
        b.dot(-11+round(sin(.75*u)),-19-u,u>5?iris:peach)
      }
    }else{
      if(k===2){
        for(let i=0;i<12;i++){
          const a=t*.31+i*tau/12
          b.box(9+12*cos(a),-64+12*sin(a),2,2,i%3?teal:sky)
        }
        for(let i=0;i<13;i++){
          const x=-11+i*4
          b.dot(x,-48,mod(i+t*7,4)<2?gold:ice);b.dot(x,-38,mod(i-t*7,4)<2?ice:gold)
        }
      }
      for(let i=-2;i<=2;i++){
        const x=i*14,f=sin(t*4+i)
        if(i%2===0){
          b.box(x-4,-18,8,4,wine)
          b.oval(x,-17,2,2,pink);b.box(x-4,-15,8,2,shade)
          b.dot(x-2,-17-f,lemon);b.dot(x+2,-17+f,ice)
        }else{
          b.line(x-4,-14,x+1,-19,blue);b.oval(x,-16,2,1,sky)
          b.dot(x+f*2,-18,lemon);b.dot(x-f*2,-14,pink)
        }
      }
      if(k===2){
        const dx=age>14.5&&age<17.6?1:-1
        b.box(4,-11,3,10,deep);b.box(3,-7,8,2,blue)
        b.box(5,-14,5,7,shade);b.line(6,-9,9,-12,gold)
        b.oval(7,-17,4,4,ocean);b.oval(7+dx,-17,4,3,deep)
        b.dot(6+dx,-17,ice);b.dot(9+dx,-17,ice)
      }
    }
  }
  function wires(b){
    for(let j=0;j<5;j++){
      const y=x=>round(j*5-38+(36+j*4)*cos(x*PI/260))
      for(let x=-130;x<130;x+=5)b.line(x,y(x),x+5,y(x+5),j<2?shade:deep)
      if(j===4)for(let i=-3;i<=3;i++){
        const x=i*26,v=y(x)
        b.box(x,v,1,5,deep);b.box(x-1,v+3,3,2,ink)
        bolt(b,x,v+6,ruby,peach);b.box(x-1,v+5,3,1,rose)
      }
    }
  }
  // Vertical streaks of light in the rain. Each puddle is a grouping of
  // broken horizontal runs, with more pavement visible near the camera.
  function asphalt(b){
    for(let i=0;i<8;i++)b.box(-94,i*10,508,10,[teal,blue,sea,shade,night,shade,night,ink][i])
    for(let j=0;j<2500;j++){
      const x=floor(random(j)*503)-94,y=floor(random(133*j+71)*80)
      const w=floor(1+random(j*136+2)*(3+y*.21))
      const l=random(137*j+3)
      const ramp=x<134?[grape,wine,ruby,iris]:x>186?[blue,teal,ocean,sky]:[sea,blue,steel,ocean]
      const ref=(.5+.5*cos(x*.17))**2
      b.box(x,y,w,1,l<.47?shade:ramp[floor((l-.43)*4+ref*1.39)])
    }
    for(let j=0;j<26;j++){
      const x=round(random(j+97)*450)-70,y=round(random(j+101)*65)
      for(let i=0;i<9;i++){
        const off=round(random(51*j+i)*9)
        b.box(x-off,y+i,off+round(2+6*random(173*i+j)),1,x<161?i%3?wine:ruby:i%3?teal:ocean)
      }
    }
    for(let d of [-1,1]){
      b.poly(sea,160+39*d,0,160+48*d,0,160+95*d,35,160+83*d,35)
      b.line(160+40*d,0,160+81*d,34,mist)
      for(let i=0;i<8;i++){
        const u=i+i*i*.44
        b.box(160+u*.72*d-(d<0?23:0),2+u,21+u*.45,1,steel)
        b.box(160+u*.72*d-(d<0?23:0),3+u,20+u*.45,1,blue)
        const x=160+d*(43+u*1.34),y=1+u
        b.box(x-1,y-5,3,7,deep);b.box(x,y-4,1,4,steel)
        b.box(x-1,y-5,3,2,d<0?rose:sky);b.dot(x,y-5,d<0?peach:ice)
      }
    }
  }
  function paintLines(b){
    b.box(-250,-14,820,3,ink)
    b.box(-250,-14,820,1,'#e88d75');b.box(-250,-12,820,1,'#966287')
    for(let i=-9;i<=9;i++)b.box(46*i,-20,25,1,chrome)
    for(let j=0;j<3;j++){
      const y=j*14-6
      b.box(-250,y,820,1,night)
      for(let i=-6;i<=6;i++){
        const x=(i+.5)*(70+j*10)
        b.line(x,y,x*1.12,y+14,night)
        if(!j){
          b.box(x-12,y-1,25,3,deep)
          for(let k=-11;k<=11;k+=3)b.box(x+k,y,1,2,steel)
        }
      }
    }
    b.oval(55,4,17,4,deep);b.oval(55,4,16,3,chrome);b.oval(55,4,15,3,shade)
    for(let i=0;i<3;i++)for(let j=-3;j<4;j++)b.box(54+j*3+i,2+i*2,2,1,night)
    b.box(44,7,15,1,teal);b.box(50,1,17,1,iris)
    b.box(-250,14,820,1,steel);b.box(-250,15,820,1,deep)
    for(let i=-8;i<=8;i++){
      const x=52*i
      b.box(x,17,45,2,deep);b.box(x+4,17,36,1,i%2?pink:sky)
    }
  }
  function drizzle(b,street,ground){
    const {t,low,project}=street
    for(let i=0;i<(low?9:42);i++){
      const k=mod(t*2.24+hash(i),1),x=hash(i+331)*1129-571
      const {x:u}=project(320+x,304,527*hash(i*73)-85)
      const y=ground+18-40*hash(i*73),w=round(k*5)
      if(k>.69)continue
      b.box(u-w,y,w*2+1,1,k<.33?mist:steel)
      if(w>1){b.dot(u+w+1,y-1,chrome);b.dot(u-w-1,y-1,chrome)}
    }
    const c=b.c
    c.globalAlpha=.38
    for(let i=0;i<(low?22:104);i++){
      const u=hash(i),x=mod(hash(i*33)*921-t*(94+61*u),892)-128,y=mod(hash(i*48)*377+t*(336+216*u),377)-20
      const p=project(x,y,113+988*hash(i+63))
      b.line(p.x,p.y,p.x-1,p.y+2+3*u,i%3?mist:pink)
    }
    c.globalAlpha=1
  }

  function build(){
    const skyline=tile(448,173,64,64,b=>city(b,false))
    const towers=tile(448,173,64,64,b=>city(b,true))
    const bridge=tile(480,66,240,23,overpass)
    const spans=tile(266,76,133,40,wires)
    const block=[]
    for(let i=0;i<8;i++)block.push(tile(82,182,41,178,b=>storefront(b,i<4?-1:1,i%4)))
    const road=tile(508,80,94,0,asphalt),stripes=tile(820,49,250,24,paintLines)
    const b=new Bitmap(320,144,true)
    return (dst,cues,lift)=>{
      const {t,pan,air,age,spots,alarm,flicker,outage}=cues
      const {width,height}=dst.canvas
      // Same lens/depth relation as BatchList.at. Compress the vertical
      // field into the strip above the playfield so the signs clear the HUD.
      const project=(x,y,z)=>{
        const parallax=.83/(1+z/R.Sets.focal)
        return {x:round((x-pan*parallax)*.5),y:round(125+.385*(y-304+air*parallax)),scale:.5}
      }
      const street={...cues,project}
      const ground=125+lift,c=b.c
      b.box(0,0,320,144,night)
      for(const [layer,z] of [[skyline,2950],[towers,1840]]){
        const a=project(0,304,z)
        layer(b,a.x,a.y-125)
      }
      const track=project(320,166,1158)
      bridge(b,track.x,track.y)
      R.wardTraffic(b,street,'rail')
      const lane=project(320,street.road(1050),1050)
      road(b,lane.x-160,track.y+6)
      // Align the sidewalk and hanging signs with the depth and width of
      // each row on the physical street. Paint the shops from back to front.
      for(let k=0;k<4;k++)for(const d of [-1,1]){
        const z=[1450,880,538,327][k],a=project(320+d*[97,158,243,398][k],street.road(z),z)
        if(a.x< -51||a.x>371)continue
        const w=[.52,.72,.96,1.12][k]
        c.save();c.translate(a.x,a.y);c.scale(w,w)
        block[k+(d>0?4:0)](b,0,0)
        bustle(b,d,k,t,age)
        c.restore()
      }
      dst.c.drawImage(b.canvas,0,0,width,height)
      for(const d of [-1,1])tubeSign(dst,d,project(320+d*243,street.road(538),538),width,height)
      // Suspended cables, the cab and the rain pass in front of the tubes.
      c.clearRect(0,0,320,144)
      const wire=project(321,53,420)
      spans(b,wire.x,wire.y)
      R.wardTraffic(b,street,'air')
      stripes(b,160-round(.5*pan),ground)
      if(outage>.01)b.box(0,0,320,144,'rgba(3,4,28,'+outage*.83+')')
      if(alarm>.01){
        for(let i=0;i<2;i++){
          const x=project(i?527:113,0,328).x,end=project(spots[i],0,328).x
          c.globalAlpha=alarm*.09*(.72+(i?flicker:1-flicker))
          b.poly(i?pink:sky,x-11,0,x+11,0,end+42,ground,end-38,ground)
        }
        c.globalAlpha=1
      }
      R.wardTraffic(b,street,'road')
      drizzle(b,street,ground)
      dst.c.drawImage(b.canvas,0,0,width,height)
    }
  }
  const encode=hex=>parseInt(hex.slice(1),16)
  const mono=lcd.map(encode)
  const cool=[deep,'#162341','#223866','#2e4d71','#45698d','#64a8ab','#a8ddd5','#fff0bd'].map(encode)
  const warm=['#180e28','#361332','#6c1237','#9c1734','#c9272c','#ed4535','#ff9345','#ffe7a0'].map(encode)
  const matrix=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
  let cityFrame
  // Each program remaps the *same* camera plate at a different native
  // resolution. Ink uses two sets of print tones and a screen of fine dots.
  function streetFrame(b,style,g,low,lift,cues){
    if(!cityFrame)cityFrame=build()
    if(!cues){
      const w={p:{lowFX:low}}
      R.World.prototype.state.call(w,g)
      cues=R.Sets.wardCues(w)
    }
    const {width:w,height:h}=b.canvas
    cityFrame(b,cues,lift)
    if(!style){
      b.box(0,0,w,h,'#100c373b')
      return
    }
    const img=b.c.getImageData(0,0,w,h),p=img.data
    for(let i=0,y=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
      const r=p[i],g=p[i+1],bl=p[i+2],v=matrix[(y&3)*4+(x&3)]
      const l=(r*3+g*5+bl*2)*.1
      let color
      if(style===1){
        const band=min(7,max(0,floor((l+v*.83-21)/28)))
        color=(r*1.1>bl?warm:cool)[band]
      }else{
        const value=l+v*2.25
        color=mono[value<48?0:value<98?1:value<178?2:3]
      }
      p[i]=color>>16;p[i+1]=color>>8&255;p[i+2]=color&255
    }
    b.c.putImageData(img,0,0)
  }
  R.telecast={Bitmap,streetFrame,lcd}
})(globalThis.Riot)
