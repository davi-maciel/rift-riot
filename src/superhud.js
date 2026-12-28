// Super Neon. Draw in the native 256 x 128 grid, including portraits and type.
// These 20 x 18 head tiles are independent of the match and menu atlases.
'use strict'
;((R)=>{
  const {round,min,max,floor,ceil}=Math
  const ink='#100924',navy='#231646',steel='#6456a6',silver='#b4b7ef',ice='#edfcff'
  const gold='#ffb51d',lemon='#fff68e',white='#fffde8'
  const swatch={
    '#':ink,'+':navy,A:steel,B:silver,W:white,Y:gold,y:lemon,O:'#f37616',o:'#ac450e',
    R:'#ef1839',C:'#ff5841',r:'#951135',m:'#581434',D:'#362062',P:'#813497',
    p:'#c54af5',H:'#ff249b',h:'#ff9bdf',K:'#66303e',S:'#bc552d',s:'#943436',
    F:'#ffac68',f:'#ffddb1',a:'#affffe',T:'#10ebe8',t:'#0288ae',b:'#075079',
    g:'#22652d',l:'#72ac05',L:'#c7f620',G:'#777094',d:'#423c5e',u:'#e2d3e0'
  }
  const tiles=[
    [ // Kairo, swept horn and furnace grin
      '..#...#Y#.#Y#.......',
      '..#B#..#YO#yY#.#....',
      '..#dAB####YyyY#Y#...',
      '.#O#ddAAG##YyyYY#...',
      '#yyY####d++#OYYY#...',
      '.#YyyYO#CRRRC#OYC#..',
      '#OYYO##RRC##CCR#R#..',
      'YYO##C#RRR#yY###CR#.',
      'O#YYO#RCRC#WWY#RRCC#',
      '#YOO#RRRRRR###RRC#R#',
      'OO#r#RRR##RRRRRRRRR#',
      'O#mmr#rRR#W####RRr#.',
      '###rmm##Rr#WWuW###..',
      'CRR##mmo#Rr#uWWu#...',
      'Rrrr#rROO##RRrr##...',
      'rm###rmRYOr##RR#....',
      'Rr#CR#rOrYYrm##.....',
      'm#RCrr#mrOYm#.......'
    ],
    [ // Nyx, twin feelers and a cut-glass visor
      'aaaTt#.......Ta#....',
      '...#TTt#......#T#...',
      '......#Tt#.....T#...',
      '.#BBBBBA#T#AA#..T#..',
      '..#ADDDDD#t#DAA#T#..',
      '...#+AAADD#t#DDA#t#.',
      'aa#.#++DDA#T#DDD#T#.',
      'Taaa###+D#aaa#DDA#b#',
      'tTTTaa#++#WaTT#DA#T#',
      'bbttt###+##aaTT#D#T#',
      'T###b#D#+++##TTT##t#',
      'taaaaT###++DD##T##..',
      'aaTtttaTT#+++DD##...',
      'Tb#btttTaaT###D#....',
      'b#BBA#btttaTT##tt#..',
      '#WuuBB###btttTTTT#..',
      'WBBGDD+##b####bbb#..',
      'BGD+###++#t#++###...'
    ],
    [ // Brass, riveted ear cap and furnace visor
      '.......######.......',
      '.....##yWWyyy##.....',
      '....#YyYyYOYyWY#....',
      '...#YYOYYYYYYyYY#...',
      '...#Y####YY######...',
      '..#y#WWGd##aaaaT#...',
      '###O#u#GG#bTTTTT#...',
      'Oy#O#Gd+d#Y#####O#..',
      'Y#d##ddd#YyYYYYYO#..',
      '#BGd+###OYyYY#YYO#..',
      '#d+#Gd+###YOO#OOo#..',
      '#GG+#d+#++#######...',
      'OO####d##d#d+#d+##..',
      'yYYyWWyyY#######yY#.',
      'YOYYYYYYYyyyyyyYYY##',
      'O##YYYOYYOYY####YOoY',
      'WGd##YYYYYY#WaTt#ooY',
      'G#Gd+##YYY#bTTTTb#O#'
    ],
    [ // Zuri, band of gold, cheek bolt and hoops
      'PPDPDDDPPDDPDDPP#...',
      'D#DPPD++DpPDDDDPPD#.',
      '#PDD+DPP#######DDPD#',
      'PDDD++##YyyyyYYO#D+#',
      'DPPDD#OYYO#####OY#D#',
      'D+D+#OY##sSSFFFS#O##',
      'PDD##O#sSSSSSSFFF#D#',
      'D+#S##sSS###SSSSS#D#',
      '+#SFS#SSS#W##SSS##D#',
      '#D#sK#SYSS#uW#SS#W##',
      'D+##YY#YYOSSSSSFF#D#',
      'D#Y#s#Y#YSSSSSFS#PD#',
      '+#y++#YSSSSS####SY##',
      'D#Y+#YSsSSSSS#WWS#Y#',
      '#+OYY#sKsSSSSSSS##y#',
      '###sSSSs##sSSSS#Y#Y#',
      '#FfFFSSSSs#####.#YO#',
      'SSFFSSS#YYOsS#...##.'
    ],
    [ // Rook, striped brow, muzzle and fangs
      '....##.......#B#....',
      '...#WW##B####W##....',
      '..#WFFS#WWW##WWB#...',
      '##BWKS#WW#WWWW#WW#..',
      '.#BBW#WWW##WW#WWB#..',
      '#BBBWWW#WWW#WWWWB#..',
      'BA##BW###WW###WW##..',
      '##AB#WWWWB#yYY##Y#..',
      'AABBWWW#WWW###BW#B#.',
      '#BB#WWWWWW#BWWWWFSS#',
      'BA##BW#WWWWW#WWWW##.',
      '##BBWW##WWBWWW#WWW#.',
      'ABWWWBWW###BWWWWW#..',
      '#BBWBB#W#m#W####W#..',
      'BA#BBBW##mmW#mm##...',
      '###A#BBBW#mrrC#W#...',
      'KSf##BBWWB#WWW##....',
      'ffKSf###BBWWW##.....'
    ],
    [ // Akari, scarlet paper bow and blunt fringe
      '##...##.....##......',
      'RC##.#R##.##R#......',
      'rRRC###R##Rr#.......',
      'rrRRR##AA#####......',
      'RRrr#AA#DD++AA##....',
      'r#R#+D+++###++DA#...',
      '##R#D+#++#F#F#++A#..',
      'r#+#++#+#SF#Ff#+D#..',
      'r#A#D##+#F##FfFF##..',
      '##D+#FS#Ff#W##F#W#..',
      '#+D+#S##Fff#B#FS#...',
      '#A+##SF##FfffffFF#..',
      '#+++#SF##FfffFS##...',
      '#D#D#sFF#Ffff#u#....',
      'A#+##sSFFfff#rC#....',
      '#W##FSsS#FfF#C#.....',
      'WWuW#FSsS##ff#......',
      'WRRuW#FFsS###.......'
    ],
    [ // Hex, a porcelain point and spectral eyes
      '....#Pp#......##....',
      '...#pP#..#####pP#...',
      '..#pP####PPPPPPPD#..',
      '..#P#DDPP##PPDDPD#..',
      '.#pDDDPP#DPP#####D#.',
      '#PDDPPPPP###uuBG#PD#',
      'DPPPPD###GBWWuB#DD#.',
      'PPDD##+#BG#WWuB#D#..',
      'DD###+#Gu##WWu##D#..',
      '###P#D#uW#hH##h#D#..',
      'OYY##D#BWu#HH#G#D#..',
      'PD#YY##GuWWuBB#DPP#.',
      'DDPD#O#+BuWuBG#D#DP#',
      'pPPPD#D#+BuWG#DD####',
      'DDDD#Pp##+BuG#D#OYO#',
      'PP##DP#DD##B#D#O###D',
      '#OYODDPPD#P##D#DPPDD',
      'Y#DY#D#PPD+++#DD#DDD'
    ],
    [ // Volt, lime face, copper earphones and laughing mouth
      '.......#######......',
      '.....##uBG#yYY#.....',
      '....#uGG#YYyWYY#.#..',
      '...#uG#l#YYYYYOO#L#.',
      '..#uG#LL#Y#####Y#lY#',
      '.#####Ll#YYYYYYY#LY#',
      '#OyyY##l#OYYYYO#lLO#',
      '#YYOYO##Ll####lLLLl#',
      '#YOYOo#G#LLLlLLL#LL#',
      '#OOOo#dG#l#lLyYLLLl#',
      '#Ooo#Gd#ll#LY#####Y#',
      '.###dd##glLYf#WuuW#.',
      'LLL###g#glYff#rr##..',
      'lLLL##glLYYfff#CC#..',
      '#llLL##glYYffff##...',
      'l#llLL#glOYYffY#....',
      'L#OgLL#gg##OYY#.....',
      'l##gLl#YYSs###Y#....'
    ]
  ]


  // Five-bit scanlines for the slanted enamel nameplates. The numerals
  // on the clock use their own taller, seven-bit stencil.
  const letters={
    A:[14,27,27,31,27,27,27],B:[30,27,27,30,27,27,30],E:[31,24,24,30,24,24,31],
    H:[27,27,27,31,27,27,27],I:[15,6,6,6,6,6,15],K:[27,27,30,28,30,27,27],
    L:[24,24,24,24,24,24,31],N:[17,25,29,31,23,19,17],O:[14,27,27,27,27,27,14],
    R:[30,27,27,30,28,30,27],S:[15,24,24,14,3,3,30],T:[31,12,12,12,12,12,12],
    U:[27,27,27,27,27,27,14],V:[27,27,27,27,27,14,4],X:[27,27,14,4,14,27,27],
    Y:[27,27,27,14,4,4,4],Z:[31,3,6,12,24,24,31],
    0:[14,27,27,27,27,27,14],1:[6,14,6,6,6,6,15],2:[30,3,3,14,24,24,31],
    3:[30,3,3,14,3,3,30],4:[6,14,22,22,31,6,6],5:[31,24,24,30,3,3,30]
  }
  const tall=[
    [62,127,99,99,99,99,99,99,127,62],
    [12,28,60,12,12,12,12,12,63,63],
    [126,127,3,3,15,60,112,96,127,127],
    [126,127,3,3,30,30,3,3,127,126],
    [14,30,54,102,102,127,127,6,6,6],
    [127,127,96,96,126,127,3,3,127,126],
    [30,62,96,96,126,127,99,99,127,62],
    [127,127,3,7,6,14,12,12,24,24],
    [62,127,99,99,62,127,99,99,127,62],
    [62,127,99,99,127,63,3,7,62,60]
  ]
  const warm=[white,lemon,'#ffdf36',gold,'#ff7330']
  const molten=['#fff1bc','#ffad61','#ff6132','#fe303c','#de1448']
  const frost=[white,ice,'#daf9ff','#c4deff','#8b9bec']
  const colors=[
    ['#c4ffff','#43faff','#05bfff','#2a6af4','#3435a9'],
    ['#ffdfd9','#ff8094','#ff406f','#d81770','#8f184c']
  ]
  function type(b,str,x,y,ramp,big=false){
    const width=big?7:5,h=big?10:7
    for(const ch of String(str).toUpperCase()){
      const glyph=big?tall[ch]:letters[ch]
      if(glyph)for(let j=0;j<h;j++){
        const u=x+floor((h-j-1)/4)
        const col=ramp[floor(j*ramp.length/h)]
        for(let i=0;i<width;i++)if(glyph[j]&(1<<(width-i-1)))b.dot(u+i,y+j,col)
      }
      x+=width+1
    }
  }
  const plates=[[],[]],clocks=[],hits=[[],[]]
  function bitmap(w,h){return new R.telecast.Bitmap(w,h)}
  const edge=(side,x,width=1)=>side?256-x-width:x
  function plate(side,f){
    const b=bitmap(114,22),c=colors[side]
    const x=(u,w=1)=>side?114-u-w:u
    const rect=(u,y,w,h,k)=>b.box(x(u,w),y,w,h,k)
    // Taper each rail into a short stepped point under the clock wing.
    for(let j=0;j<22;j++){
      const end=j<8?110+floor(j/2):113-floor((j-8)/3)
      rect(7,j,end-7,1,ink)
      if(j>0&&j<8)rect(23,j,end-24,1,j===1?steel:j===2?'#3c2d82':navy)
      if(j>15&&j<21)rect(23,j,end-24,1,'#211641')
    }
    const name=f.def.name
    const width=name.length*6
    type(b,name,x(27,width),2,[ink])
    type(b,name,x(26,width),1,frost)
    // Fine speed bars stand clear of both the name and the seat badge.
    for(let j=0;j<3;j++){
      const u=58+5*j+max(0,width-28)
      rect(u,4+j,86-u,1,c[4])
      rect(u+11,4+j,75-u,1,c[3])
      rect(88-j,4+j,3,1,c[2])
      rect(93-j,4+j,2,1,c[1])
    }
    b.text(side?'2P':'1P',x(99,7),2,c[1])
    // The miniature has its own backlight, cut corners and metal edging.
    for(let j=0;j<22;j++){
      const i=max(0,2-min(j,21-j))
      rect(1+i,j,24-2*i,1,ink)
      if(j&&j<21)rect(2+i,j,22-2*i,1,j===1?c[0]:j===20?c[3]:c[1])
      if(j>1&&j<20){
        rect(3,j,20,1,c[j<9?3:4])
        rect(3+floor(j*.48),j,3,1,c[j<9?2:3])
      }
    }
    for(const [j,row] of tiles[f.id].entries())for(let i=0;i<20;i++){
      if(row[i]!=='.')b.dot(x(3+i),2+j,swatch[row[i]])
    }
    rect(2,2,2,1,white)
    rect(22,19,2,1,c[0])
    return b
  }

  function life(b,side,f){
    const amount=n=>n>0?max(1,min(84,round(n*84/f.def.hp))):0
    const hp=amount(f.hp),red=amount(f.red),trail=amount(f.trail)
    const paint=hp<19?molten:warm
    for(let i=0;i<6;i++){
      const x=26+floor((5-i)/2),y=i+9
      const fill=(u,w,col)=>{if(w>0)b.box(edge(side,x+u,w),y,w,1,col)}
      fill(0,84,i===5?'#413976':'#271548')
      fill(0,trail,i<2?'#ffadca':'#b84892')
      fill(0,red,i<2?'#ff5275':'#b31956')
      fill(0,hp,i===5?'#ad3b32':f.flash&&i<3?white:paint[i])
      for(let k=12;k<84;k+=12){
        if(i>1)fill(k-1,1,k<=hp?'#d76521':'#130b2e')
      }
      if(hp>0&&hp<84)fill(hp-1,1,i<4?white:gold)
    }
    if(f.flash){
      b.box(edge(side,3,20),1,20,1,white)
      b.box(edge(side,3,20),20,20,1,white)
    }
  }
  function partners(b,team){
    const side=team.side,c=colors[side]
    for(let j=1;j<=2;j++){
      const f=team.units[j],u=27+42*(j-1)
      if(!f)continue
      const ready=f.hp&&!f.cool&&!team.assistLock&&f.role==='bench'
      b.text(f.def.name,edge(side,u),16,f.hp?(ready?c[0]:'#ae99cd'):steel,1,side)
      const l=u+21,r=round(17*f.hp/f.def.hp)
      b.box(edge(side,l,17),17,17,3,'#543568')
      if(f.hp){
        const n=max(1,r),left=edge(side,l,n)
        b.box(left,17,n,1,ready?c[0]:silver)
        b.box(left,18,n,1,ready?c[1]:steel)
        b.box(left,19,n,1,ready?c[3]:'#473878')
      }else{
        b.box(edge(side,l,17),18,17,1,'#da3357')
        b.line(edge(side,l+6),20,edge(side,l+10),16,'#ff7086')
        b.line(edge(side,l+6),16,edge(side,l+10),20,'#ff7086')
      }
    }
  }
  function clock(g){
    const seconds=g.training||g.clock<0?-1:ceil(g.clock/60)
    if(clocks[seconds])return clocks[seconds]
    const b=bitmap(34,22)
    const rim=[silver,'#7f7cec',steel,'#422f88','#293580']
    for(let i=0;i<21;i++){
      const s=max(0,3-i,floor((i-4)/3),i-13)
      b.box(s,i,34-2*s,1,ink)
      if(i&&i<20)b.box(s+1,i,32-2*s,1,rim[min(4,floor(i/3))])
      if(i>1&&i<19)b.box(s+2,i,30-2*s,1,navy)
      if(i>2&&i<17)b.box(s+3,i,28-2*s,1,ink)
    }
    b.box(8,1,18,1,ice)
    if(seconds===-1){
      for(const x of [13,21]){
        b.oval(x,9,5,4,lemon);b.oval(x,9,3,2,ink)
      }
    }else{
      const label=String(seconds).padStart(2,'0')
      const x=label.length===3?4:8
      type(b,label,x+1,6,['#8e274b'],true)
      type(b,label,x,4,seconds<10?molten:warm,true)
    }
    b.box(9,17,16,1,'#4357ce');b.box(12,18,10,1,'#5b94ff')
    b.box(15,18,4,1,gold);b.box(16,19,2,1,lemon)
    return clocks[seconds]=b
  }


  // The gauge stores five whole stocks. The leading cell shows fractional
  // charge instead of going dark when a new stock completes.
  function charge(b,team,t){
    const side=team.side,power=team.meter,level=floor(power)
    const c=power>=5&&t%44<10?warm:colors[side]
    const rect=(u,y,w,h,col)=>b.box(edge(side,u,w),y,w,h,col)
    for(let y=0;y<11;y++){
      const q=floor(y/3),x=1+max(0,2-y,y-8)
      rect(x,117+y,108-x-q,1,ink)
      if(y>0&&y<10)rect(3,117+y,103-q,1,y===1?steel:y===9?c[4]:navy)
    }
    // Lightning emblem.
    for(let j=0;j<7;j++){
      const a=[7,6,5,4,7,6,5][j],w=[5,5,4,8,4,3,2][j]
      rect(a,j+119,w,1,j<4?lemon:gold)
    }
    b.text(level>=5?'MAX':'HYPER',edge(side,14),120,level>=5?lemon:c[0],1,side)
    type(b,level,edge(side,35,6),119,warm)
    for(let j=0;j<5;j++){
      const n=round(min(1,max(0,power-j))*11)
      for(let k=0;k<5;k++){
        const u=44+12*j+floor((4-k)/2)
        rect(u,120+k,11,1,k===0?'#150e34':'#514271')
        if(n>0)rect(u,120+k,n,1,c[k])
        if(n===11&&(floor(t/3)-j*3+75)%63<3)rect(u+3,120+k,2,1,c[0])
      }
    }
  }
  function streak(side,n){
    const digits=String(n),w=digits.length*8+38,b=bitmap(w,16)
    const c=colors[side],start=4+digits.length*8
    // Hand-ink the heavy outline so it survives a white hyper flash.
    for(let j=0;j<11;j++){
      const u=floor((10-j)/3)
      b.box(1+u,j+2,w-7,1,ink)
      if(j>=2&&j<=8)b.box(start+u-1,j+2,25,1,c[j===2?3:4])
    }
    for(const [word,x,y,col,tall] of [[digits,3,1,warm,true],['HITS',start+2,5,frost,false]]){
      for(const [dx,dy] of [[-1,0],[0,-1],[1,0],[0,1],[1,2]])type(b,word,x+dx,y+dy,[ink],tall)
      type(b,word,x,y,col,tall)
    }
    b.box(start+27,6,3,1,c[1]);b.box(start+26,8,2,1,c[2])
    b.box(0,13,start+17,1,c[2])
    b.box(1,14,start+14,1,ink)
    return b
  }
  function live(b,t){
    b.box(111,119,34,8,ink)
    b.box(113,118,30,1,steel)
    b.box(113,127,30,1,navy)
    b.box(112,120,2,6,'#35347a');b.box(142,120,2,6,'#35347a')
    const on=t%60<42
    b.oval(118,122,2,2,on?'#ff264d':'#ac1859')
    b.box(117,121,2,1,on?'#ffc7ca':'#fb6185')
    b.text('LIVE',123,120,white)
  }

  R.superHUD=(b,g,t,images)=>{
    for(const team of g.teams){
      const side=team.side,f=team.units[0]
      const tile=plates[side][f.id]??=plate(side,f)
      b.layer(tile,edge(side,0,114),0)
      life(b,side,f);partners(b,team);charge(b,team,t)
      const count=team.comboTime?team.recent:team.combo
      if(count>=2){
        const art=hits[side][count]??=streak(side,count)
        const lead=team.comboTime>64?team.comboTime-64:0
        b.layer(art,edge(side,6+lead,art.canvas.width),26-floor(lead*.5))
      }
    }
    b.layer(clock(g),111,0)
    live(b,t)
  }
})(globalThis.Riot)
