// Relay Seven. A procedurally lit planet, a storm system on a tilted sphere
// and a moving disk with two relativistic light paths for every camera ray.
'use strict'
;((S)=>{
  const {MAT,hash,smooth,mix,mod,tau,tint,loft,prism}=S
  const {sin,cos,abs,PI,min,max}=Math
  const {METAL,GOLD,GLASS,LAMP,ROCK,DECK,GRATE,ICE,GEM,COIL,CABIN}=MAT
  S.skies[7]=`
    vec3 stars(vec2 p){
      p+=vec2(36.*sin(time*.052)+cam.x*.052,-.058*cam.y+6.*sin(time*.11));
      vec2 k=turn(-.44)*p*.0084;
      vec2 warp=noise2(k*1.18)+.36*noise2(3.81*k)+.105*noise2(17.3*k);
      float h=k.y-1.93+.28*sin(k.x*2.)+warp.y*.97;
      float a=fbm(k*vec2(2.9,6.7)+warp*2.14);
      float filaments=fbm(k*vec2(10.,22.)+warp*5.9);
      float core=bell(h*3.6)+.52*bell((h-1.6+.34*warp.x)*6.);
      float depth=.95*sat(.7*a+.41*filaments);
      vec3 cloud=mix(vec3(.18,.17,.81),vec3(1.,.025,.52),sat(warp.x+.23*abs(h)-.29));
      vec3 c=vec3(.005,.007,.072)+cloud*(.15+core*1.52)*depth;
      float flash=smoothstep(.49,.84,depth+.19*core);
      c+=flash*mix(vec3(.21,.47,.81),vec3(1.31,.63,1.),a);
      c*=.57+.25*f3(k*9.1);
      float obscurity=1.-.89*smoothstep(.54,.75,filaments+.08*a);
      c*=obscurity;
      c+=vec3(.04,.45,.82)*bell((h+.29)*9.)*filaments;
      c+=vec3(.61,.53,.84)*starLayer(p,2.18,.29,1.1)*(.52+core);
      c+=milky(p)*1.54;
      vec2 cell=p/67.,t=fract(cell)-.5;
      float spark=n2(floor(cell));
      t-=(noise2(floor(cell)+4.2)-.5)*.65;
      c+=step(.73,spark)*vec3(.7,.89,1.)*(bell(length(t)*161.)+streak(t,.04,.0039)+streak(t.yx,.03,.0044))*(1.+.46*cos(time*2.+spark*23.));
      return c;
    }
    // Turbulence follows latitude and the planet's rotation. A spiral field
    // folds the thin zonal jets around two long-lived anticyclones.
    vec2 eyeOfStorm(vec2 st,vec2 center,float radius){
      vec2 v=(st-center)*vec2(1.8,1.);
      float r=length(v);
      v=turn(4.6*exp(-r*r/(radius*radius)))*v;
      return center+v/vec2(1.8,1.);
    }
    vec3 winds(vec2 st){
      vec2 v=eyeOfStorm(st,vec2(.564,.563),.054);
      v=eyeOfStorm(v,vec2(.412,.396),.031);
      float b=fbm(v*vec2(57.,146.)+3.*noise2(v*vec2(11.,34.)));
      float y=v.y+.029*(b-.5)+.004*sin(39.*v.x+97.*v.y+2.7*b);
      float envelope=n2(vec2(y*67.,4.32));
      float belt=.26*n2(vec2(y*361.,.78))+.32*envelope+.27*b+.083*sin(y*244.+1.21*b);
      float spindrift=fbm(vec2(v.x*112.,y*520.));
      vec3 c=palette(sat(belt+.31*spindrift-.04),vec3(.043,.054,.25),vec3(.014,.69,.77),vec3(.99,1.21,.95));
      c+=vec3(.72,.41,.27)*smoothstep(.42,.78,belt+.21*spindrift);
      return c;
    }

    vec3 earth(vec2 p){
      vec4 home=vec4(472.-.09*cam.x,173.-min(age*2.7,35.)+cam.y*.12,105.-.072*cam.x,71.+cam.y*.08);
      vec2 sun=home.xy;
      vec3 col=stars(p);
      vec2 center=vec2(322.-cam.x*.091,0.);
      const float radius=1090.;
      center.y=sun.y+sqrt(radius*radius-(sun.x-center.x)*(sun.x-center.x))-3.;
      vec2 v=p-center;
      float r=length(v);
      float limb=r-radius;
      float angle=atan(v.x,-v.y);
      float local=angle+time*.0043;
      float dusk=sat(.64+.0024*(p.x-sun.x));
      vec3 air=mix(vec3(.13,.23,1.),vec3(.97,.20,.47),smoothstep(158.,551.,p.x));
      if(limb>0.){
        col+=vec3(.13,.012,.28)*bell(limb*.011);
        float y=limb/32.;
        float curtain=fbm(vec2(71.*angle+time*.36,y*.23-time*.21));
        float peak=n2(vec2(angle*116.+time*.2,15.));
        float glow=bell(y*1.44)*smoothstep(.45,.8,curtain+.19*peak);
        col+=mix(vec3(.27,.93,.76),vec3(.46,.19,1.),sat(y))*glow*.52;
        col=moon(p,home.zw,18.7,vec3(.67,.64,.92),col);
      }else{
        float arc=acos(clamp(r/radius,0.,1.));
        vec2 q=vec2(local,arc)*11.;
        float mass=fbm(q+noise2(q*2.5))+.19*fbm(q*16.);
        float coast=sat((mass-.54)*10.);
        float shoal=bell((mass-.54)*51.);
        vec3 land=mix(vec3(.011,.037,.28),vec3(.071,.24,.4),coast)+vec3(.022,.21,.31)*shoal;
        float city=n2(q*193.);
        float hubs=pow(sat(city+.61*n2(q*24.)+.21*coast-.39),8.);
        float cities=hubs*(.71+shoal*.48);
        vec2 wind=q*vec2(1.8,2.4)+vec2(time*.14,.7*sin(time*.046));
        float high=fbm(wind+noise2(wind*1.38))+.22*fbm(wind*12.);
        float puff=smoothstep(.57,.89,high);
        col=land+vec3(.064,.071,.16)*high;
        col+=cities*vec3(1.49,.96,.4)*(1.87-dusk);
        col=mix(col,mix(vec3(.44,.54,1.),vec3(1.,.76,.94),dusk)*(.75+.29*high),puff*.89);
        col=mix(col,vec3(.32,.21,.93),.22*bell(limb*.039));
        col+=vec3(.94,.28,.09)*dusk*bell(limb*.038)*(.5+high);
      }
      col+=air*(.53*bell(limb*.054)+.62*bell(limb*.22));
      col+=vec3(.67,.93,1.)*bell(limb*.86);
      vec2 s=p-sun;
      float l=length(s),rays=length(s*vec2(.112,1.));
      float k=atan(s.y,s.x);
      col=mix(col,vec3(.69,.19,.063),bell(l*.014)*.78);
      col+=vec3(1.,.31,.069)*(bell(l*.026)*1.06+bell(l*.061)*.65);
      col+=vec3(1.,.64,.14)*(.74*bell(rays*.39)+1.76*bell(l*.081));
      col+=vec3(.98,.94,.76)*(1.-smoothstep(6.,13.,l));
      col+=vec3(.7,.36,.17)*(.43+.32*sin(67.*k+.23*time))*bell(l*.049);
      return col;
    }
    vec3 rings(vec2 p){
      vec3 giant=vec3(632.-cam.x*.11+46.*cos(time*.14),205.+cam.y*.12+14.*sin(time*.21),247.);
      vec2 center=giant.xy;
      float radius=giant.z;
      vec2 d=turn(-.282)*(p-center)/radius;
      float r=length(d);
      vec3 col=stars(p*vec2(.78,.99)+vec2(211.,18.))*vec3(1.24,1.,1.04);
      col=moon(p,vec2(center.x-338.+sin(time*.14)*26.,57.+cam.y*.11),19.,vec3(.95,.48,.65),col);
      col=moon(p,vec2(center.x-292.+sin(time*.24)*37.,89.+cam.y*.15),7.8,vec3(.7,.68,1.),col);
      float opening=.133+.012*sin(time*.12);
      vec3 light=normalize(vec3(-.84,-.29,.36));
      if(r<1.){
        vec3 n=vec3(d,sqrt(max(0.,1.-dot(d,d))));
        vec3 q=n;
        q.yz=turn(-asin(opening))*n.yz;
        float latitude=asin(clamp(q.y,-1.,1.))/3.14159+.5;
        float longitude=atan(q.x,q.z)/TAU+.636+(time-31.)*.007;
        // Advect the belts independently around the axis and shade their
        // ridgelines from a second sample one sample away from the star.
        float shear=.0017*cos(41.*latitude)*sin(time*.54+14.*latitude);
        vec2 tc=vec2(longitude+shear,latitude);
        vec3 a=winds(tc);
        vec3 b=winds(tc+vec2(.0011,.0014));
        float contrast=clamp(a.g-b.g,-.28,.28);
        float key=dot(n,light);
        float day=smoothstep(-.14,.66,key);
        vec3 ambient=vec3(.065,.12,.32);
        col=a*(ambient+day*vec3(.77,.78,.67))+contrast*(.31+.35*day);
        col+=vec3(.43,.29,.094)*pow(sat(key),8.)*a.b;
        // The ring shadow follows the inclination of the plane.
        float shade=smoothstep(.0,.032,q.y-.047)*(1.-smoothstep(.19,.261,q.y));
        col*=1.-shade*(.35+.092*cos(q.y*182.));
        float rim=pow(1.-n.z,2.);
        col+=vec3(.05,.6,.83)*rim;
        col+=vec3(.14,.46,.7)*pow(sat(-key),4.)*a;
        float lightning=pow(max(0.,sin(time*3.+floor(latitude*5.))),12.);
        col+=vec3(.28,.54,.78)*lightning*bell(length((tc-vec2(.618,.537))*vec2(1.,1.4))*39.);
      }
      col+=vec3(.24,.96,1.)*(.76*bell(abs(r-1.)*113.)+.35*bell(abs(r-1.)*18.));
      vec2 plane=vec2(d.x,d.y/opening);
      float rad=length(plane);
      if((r>=1.||plane.y<0.)&&rad>1.18&&rad<2.62){
        float theta=atan(plane.y,plane.x);
        float speed=time*pow(rad,-1.5);
        float x=rad+.00064*n2(vec2(rad*140.,theta*16.-speed));
        float lane=n2(vec2(x*83.,4.));
        float rock=n2(vec2((theta-speed*.045)*113.,x*120.));
        float annulus=smoothstep(1.2,1.46,x)*(1.-smoothstep(2.26,2.6,x));
        float stripes=.48+.28*cos(131.*x)+.24*cos(48.*x+lane);
        float cover=annulus*(.18+.43*stripes+.19*lane+.095*rock);
        cover*=smoothstep(.02,.036,abs(x-1.72))*smoothstep(.034,.058,abs(x-2.11));
        vec3 ice=mix(vec3(.35,.17,.78),vec3(1.03,.73,.9),lane);
        ice+=vec3(.19,.35,.36)*stripes+.12*rock;
        float sparkle=bell((rad-1.94)*43.)+.8*bell((rad-1.51)*129.);
        float heat=bell((x-1.86)*159.)+.96*bell((x-2.24)*186.);
        float shadow=sat(smoothstep(.19,1.2,plane.x)*smoothstep(.1,.81,plane.y));
        col=mix(col,ice*(1.-shadow*.68),sat(cover));
        col+=vec3(1.23,.52,.18)*heat+vec3(.39,.45,.78)*sparkle;
        col+=vec3(.6,.28,.58)*annulus*.21;
        col+=vec3(.81,.67,.45)*smoothstep(.88,.99,rock)*annulus;
      }
      return col;
    }
    float crossing(float r,float angle){
      float k=sign(r-1.)*sqrt(abs(r-1.));
      vec2 t=vec2((k+1.)/3.,angle/TAU);
      vec2 dim=vec2(textureSize(paths,0));
      vec2 rg=textureLod(paths,(t*(dim-1.)+.5)/dim,0.).rg;
      return .38490018/max(dot(rg,vec2(256.,1.)/257.),.001);
    }
    // Two staggered parcels keep the streaks from winding infinitely tightly
    // during a long match. Brightness and palette are art-directed.
    float filtered(vec2 uv,float width){
      return textureLod(grain,(uv+.5)/512.,log2(max(1.,width))).r;
    }
    float parcel(float r,float az,float elapsed,float width){
      float a=az-elapsed*1.39/pow(r,1.5);
      vec2 point=vec2(cos(a),sin(a));
      vec2 foot=vec2(r*5.,r*2.1)+point*4.6;
      float smoke=filtered(foot,width*6.);
      float rift=filtered(vec2(r*23.+smoke*1.7,r)+point*12.,width*24.);
      float fine=filtered(vec2(r*63.+rift*1.6,r*3.)+point*36.,width*65.);
      return smoke*.31+rift*.39+fine*.30;
    }
    float emission(float r,float a){
      float width=fwidth(r);
      if(r<.77||r>4.5)return 0.;
      float t=fract(time*.12);
      float shape=mix(parcel(r,a,(t-.5)*8.33,width),parcel(r,a,(fract(t+.5)-.5)*8.33,width),abs(2.*t-1.));
      float fade=smoothstep(.77,1.07,r)*(1.-smoothstep(2.25,4.5,r));
      float rings=.79+.14*sin(116.*r+11.*shape)*(1.-smoothstep(.008,.029,width));
      rings+=.095*sin(34.*r+3.*shape)*(1.-smoothstep(.026,.097,width));
      return pow(sat(shape*1.38-.124),2.01)*rings*fade*(1.49-.283*r);
    }
    vec3 singularity(vec2 p){
      vec3 hole=vec3(source.zw,119.);
      float inclination=.138+.009*sin(time*.36);
      float tilt=-.19+.035*cos(time*.22);
      vec2 d=turn(tilt)*(p-hole.xy)/(hole.z*.824);
      float r=max(.0001,length(d));
      vec2 plane=d/r;
      float alpha=atan(tan(inclination),plane.y);
      float azimuth=atan(cos(alpha)/cos(inclination),plane.x*sin(alpha));
      // A near-side crossing and the next crossing half a revolution later.
      float nearR=crossing(r,alpha);
      float farR=crossing(r,alpha+TAU*.5);
      float front=emission(nearR,azimuth);
      float back=emission(farR,azimuth+TAU*.5);
      float rim=abs(r-1.);
      vec2 sky=p-112.*d/(r*r+.31);
      vec3 col=stars(sky)*vec3(.34,.55,.91);
      col=mix(vec3(.011,.004,.028),col,smoothstep(.998,1.03,r));
      float a=atan(d.y,d.x);
      float noise=fbm(vec2(24.*a-time*2.,r*41.-time*3.));
      float corona=.82+.64*noise+.12*cos(a*9.+time);
      float shear=.94-.21*plane.x;
      float bright=(front*mix(.78,1.43,smoothstep(-.08,.15,d.y))+back*.5)*shear*3.67;
      float inner=bell(rim*7.)*.40+bell(rim*56.)*.89;
      bright+=inner*corona;
      float warm=bell((max(1.,nearR)-1.48)*1.01)*min(1.,front*7.);
      col*=1.-smoothstep(.09,.86,bright)*.89;
      col+=vec3(1.,.246,.025)*bright;
      col+=vec3(.52,.64,.13)*smoothstep(.66,1.59,bright);
      col+=vec3(.5,.64,1.)*smoothstep(1.29,2.01,bright);
      col+=vec3(.54,.071,.057)*warm+vec3(.79,.088,.021)*bell((r-1.13)*7.)*noise;
      col+=vec3(.92,.81,.37)*bell(rim*149.);
      col+=vec3(.41,.048,.062)*bell((d.y-.19)*5.6)*bell(abs(d.x)*.28);
      return col;
    }

    vec3 tunnel(vec2 p){
      vec2 v=p-source.xy;
      float d=length(v);
      float theta=atan(v.y,v.x)/TAU+.5;
      float z=42./(d+1.);
      vec2 a=normalize(v+vec2(.0001));
      vec2 spiral=turn(.86*z+.57*time)*a;
      float plasma=fbm(spiral*4.3+vec2(time*.14+z,-z*2.4));
      float stream=fbm(a*23.+.46*z+plasma*5.);
      vec3 col=palette(sat(plasma*.94+stream*.34-.035),vec3(.017,.006,.154),vec3(.22,.044,.53),vec3(.45,.58,1.));
      col+=vec3(.41,.12,.4)*bell((plasma-.51)*28.)*stream;
      float lane=floor(theta*324.);
      float phase=n2(vec2(lane,.43));
      float along=fract(z*(1.3+phase)+time*.93+phase*9.);
      float taper=bell((fract(theta*324.)-.5)*6.);
      float rays=taper*smoothstep(.62,1.,along)*smoothstep(17.,115.,d);
      float arc=abs(fract(z*.71+2.25*progress)-.5);
      float ring=(bell(arc*91.)+.17*bell(arc*24.))*smoothstep(14.,76.,d);
      col+=mix(vec3(1.,.14,.83),vec3(.14,.84,1.),phase)*rays;
      col+=vec3(.33,.71,.97)*ring*(.72+.27*cos(12.*TAU*theta+time));
      col+=vec3(.32,.88,1.)*bell(d*.021);
      col+=(1.-reduced)*vec3(.18,.26,.33)*bell((progress-.5)*29.);
      return col;
    }
    vec3 sky7(vec2 p){
      float warp=illumination.y;
      vec2 ray=p-source.xy;
      float radial=length(ray);
      // Look through the physical aperture. First see the tunnel inside the
      // gate, then catch the ringed planet at the vanishing point on exit.
      float passage=warp;
      float fringe=0.;
      if(warp>0.&&warp<1.){
        float enter=illumination.x*.705;
        float leave=mix(-78.,502.,1.-warp);
        if(progress<.5){
          float window=1.-smoothstep(enter-26.,enter+21.,radial);
          passage=warp*mix(window,1.,smoothstep(.84,1.,warp));
        }else{
          float throat=radial-leave;
          passage=mix(smoothstep(-89.,89.,throat),warp,.26+.74*reduced);
          fringe=bell(throat*.061)*sin(warp*PI)*(.22-.19*reduced);
        }
      }
      vec3 col=vec3(0.);
      if(passage<1.){
        if(progress<.50)col=earth(p);
        else if(finale<1.){
          vec2 offset=p-source.zw;
          float dist=length(offset),edge=-36.+633.*pow(finale,1.37),gap=dist-edge;
          float width=25.+max(0.,edge)*.097;
          float weight=mix(1.-smoothstep(-width,width,gap),finale,reduced);
          float front=(1.-reduced)*smoothstep(0.,48.,edge);
          if(weight<1.)col=rings(p+offset/max(dist,1.)*(front*bell(gap*.036)*19.));
          if(weight>0.)col=mix(col,singularity(p),weight);
          if(front>0.&&abs(gap)<width*2.){
            float gas=n2(vec2(atan(offset.y,offset.x)*41.+time*4.,gap*.51));
            col+=front*vec3(1.,.47,.2)*((.41+gas)*bell(gap*.32)+.21*bell(gap*.061));
          }
        }else col=singularity(p);
      }
      if(passage>0.)col=mix(col,tunnel(p),passage);
      return col+vec3(.51,.93,1.37)*fringe;
    }
  `


  const steel=0x53648f,carbon=0x14162e,silver=0xbecce9,copper=0xab6238,gold=0xffb33c,cyan=0x22dbff,red=0xf32e52
  function portal(s,w,x,y,approach){
    const {t,leg}=w
    const r=60+70*approach+548*S.glide(.105,.595,leg,.32)
    w.params.illumination[0]=r
    // The illuminated inner rim is only 72% of the nominal radius.
    // Keep it alive until even the far corners have passed inside it.
    if(r>657)return
    const warp=w.warp()
    s.radiance(smooth(648,237,r),()=>s.at(x,y,2200-1290*approach,()=>{
      s.ring(0,0,0,91,15,carbon,GRATE)
      s.ring(0,0,6,104,6,steel,COIL)
      s.ring(0,0,-4,101,6,steel,METAL)
      s.ring(0,0,-7,109,1.4,gold,GOLD)
      for(let d of [-1,1]){
        s.ring(0,0,5*d,75,4,silver,METAL)
        s.ring(0,0,9*d,72,1.2,cyan,LAMP)
        s.ring(0,0,16*d,89,1.2,copper,GOLD)
      }
      for(let i=0;i<40;i++){
        s.group(0,0,0,()=>{
          const edge=i%5===0
          s.cut(96,0,-6,15,14.4,20,edge?gold:i%2?steel:0x44517a,METAL)
          s.cut(95.3,0,-16,12,12.7,4,carbon,GRATE)
          s.cut(91.4,0,-19,2,9,1,edge?0xffcd74:0x58bcff,LAMP)
          for(const d of [-1,1])s.box(100,d*4,-19,4,.87,1,copper,GOLD)
          if(edge){
            s.cut(107,0,-6,24,13,24,carbon,METAL)
            s.cut(111,0,-19,17,9,5,steel,METAL)
            s.disc(114,0,-23,4.7,6,0xe7a135,GOLD)
            s.disc(114,0,-27,2.8,4,0xffe356,LAMP)
            s.flare(114,0,-30,16,gold,.94)
            s.cut(116,0,4,13,7,11,silver,METAL)
            s.text('7',104,0,-22,5,silver)
          }
        },0,0,tau*i/40+t*.29)
      }
      for(let i=0;i<30;i++){
        s.group(0,0,0,()=>{
          s.cut(79,0,-12,12.8,14.6,15,steel,METAL)
          s.cut(79,0,-21,9.8,12,3.5,carbon,METAL)
          s.cut(79.1,0,-23,7,10.2,1,i%3===1?0x3179ee:cyan,LAMP)
          s.cut(79,-6,-22,11,1.4,2,0x99c0ff,METAL)
          s.box(74,-1,-21,1.5,9,1.8,0xddffff,LAMP)
          s.glow(73,0,-27,22,cyan,.38+.14*sin(i*2.36-t*5)+warp*.29)
          if(i%10===0)s.illuminate(72,0,-32,96,cyan,.83+.33*warp,.34)
        },0,0,tau*i/30-t*.56-warp*1.6)
      }
      s.light(0,0,12,89,89,cyan,.86+warp,0,10)
      s.light(0,0,-29,136,136,0x60bfff,.22+warp*.24,0,10)
      s.glow(0,0,-34,113,0x7e22ff,.16+.74*warp)
    },r/100,.22*cos(t*.51)*(1-approach),(.47-.12*sin(t*.61))*(1-approach),0,0,0))
  }
  function gantry(s,w){
    const lift=1-smooth(4,10,w.age)
    if(!lift)return
    // At full tracking the opposite tower is still on screen after a
    // 126-unit slide. Retract along the rail and carry it out past both
    // camera limits before removing the geometry and its shadows.
    const slide=1-lift
    for(let d of [-1,1]){
      s.at(320+d*(276+slide*(126+129*slide)),136+304*slide,230,()=>{
        for(let j=-2;j<=2;j++){
          const y=79*j
          s.cut(0,y,0,43,79,33,0x373655,GRATE)
          s.cut(0,y,-17,28,72,5,carbon,METAL)
          s.cut(0,y,-21,15,60,5,steel,COIL)
          s.cut(0,y,-24,5,48,3,cyan,LAMP)
          s.cut(0,y+36,-4,58,8,51,silver,METAL)
          s.box(0,y+36,-30,47,4,1,0xfeb252,MAT.STRIPE)
          for(let i of [-1,1]){
            s.rod([i*19,y-38,-16],[i*19,y+38,-16],4,copper,METAL,'drum')
            s.cut(i*19,y+23,-22,10,12,11,steel,METAL)
            s.dot(i*19,y+23,-28,2,red,LAMP)
            s.glow(i*19,y+23,-33,11,red,.62+.45*sin(w.t*5.13+j))
          }
        }
        s.cut(d*43,0,59,36,700,60,carbon,DECK)
        s.rod([d*31,-320,-6],[d*31,371,-6],3,silver,METAL)
        for(let i=0;i<3;i++){
          const arm=smooth(i,3+i,w.age)
          s.group(-d*17,-85+i*130,0,()=>{
            s.cut(-d*27,0,0,62,12,11,0xfda532,DECK)
            s.cut(-d*31,0,-6,42,6,3,carbon,GRATE)
            s.disc(-d*57,0,0,9,18,steel,METAL)
            s.disc(-d*57,0,-9,5,3,cyan,LAMP)
            s.flare(-d*57,0,-12,15,cyan,.63)
          },0,0,-d*arm*1.5)
        }
      },1,0,-.12*d)
    }
  }
  loft('jet',[[-50,-2,4,4],[-46,-1,7,7],[-12,0,10,11],[10,0,8,10],[27,1,6,7],[42,2,3,4],[57,2,.02,.02]],20,.81)
  loft('cruiser',[[-133,-3,8,23],[-108,-1,21,26],[-61,0,25,31],[-18,1,23,30],[17,2,19,28],[72,3,14,17],[130,1,7,9],[152,-4,.2,.4]],22,.67)
  prism('foil',[[-39,15],[-33,-14],[-23,-12],[36,11],[42,14]],.77)
  function drive(s,x,y,z,size,t){
    s.group(x,y,z,()=>{
      s.rod([5,0,0],[-13,0,0],6,carbon,GOLD,'drum')
      for(let i=0;i<4;i++)s.ring(-12+i*4,0,0,6.1,.9,i===3?gold:i===1?silver:steel,METAL,0,PI/2)
      s.rod([-14,0,0],[-26-4*sin(t*11),0,0],4.3,0x87ffff,LAMP,'tip')
      s.glow(-15,0,-4,18,cyan,1.05)
      s.light(-27,0,-4,44,3.8,0x6cdcff,.96)
      s.light(-54,0,-4,65,1.8,0x4385ff,.78)
    },0,0,0,size)
  }
  function racer(s,t,hull=0x285ff0){
    s.put('jet',0,0,0,1,1,1,hull,MAT.ENGINE)
    s.put('jet',.4,3,0,.95,.74,1.01,silver,METAL)
    s.ball(10,-6,0,18,7.5,7,carbon,METAL,.08)
    s.ball(12,-7,0,15,6.7,7.1,0x1176a5,GLASS,.13)
    for(let d of [-1,1]){
      s.group(-5,1,11*d,()=>{
        s.put('foil',0,0,10*d,1.2,1.25,2,hull,METAL,PI/2*d)
        s.put('foil',-3,0,10*d,1.07,.96,2.5,gold,GOLD,PI/2*d)
        s.put('fin',-26,-13,3*d,26,29,2,hull,METAL,-d*.39)
        s.put('fin',-27,-13,3*d,23,15,2.34,red,METAL,-d*.39)
        s.put('jet',-7,3,6*d,.59,.59,.65,hull,MAT.ENGINE)
        s.ball(-15,1,11*d,10,1.21,1,0xffdb63,LAMP)
        drive(s,-35,3,6*d,.88,t)
        s.rod([-45,.2,d*31],[5,.2,d*31],1.8,gold,GOLD,'taper')
        s.glow(-46,0,31*d,6,red,.78)
      })
    }
    s.text('07',3,0,-10.8,5.5,0xffffff)
    s.illuminate(-43,0,-12,121,0x17bcff,1.42,.64)
  }
  function cruiser(s,t){
    s.put('cruiser',0,0,0,1,1,1,steel,DECK)
    s.put('cruiser',0,-5,0,.985,.74,1.023,0x9995be,MAT.ENGINE)
    s.put('cruiser',5,1,0,.95,.29,1.047,0x252947,CABIN)
    s.put('cruiser',10,9,0,.91,.11,1.046,gold,GOLD)
    s.put('cruiser',-16,14,0,.72,.34,.83,0x292f4c,GRATE)
    for(let i=0;i<5;i++){
      const x=-38-i*5,y=-21-i*6.3,l=121-i*22
      s.cut(x,y,0,l,9,29-i*3,silver,METAL)
      s.cut(x,y,0,l+5,3.4,30-i*3,i===4?0x66d9ff:0x17214b,i===4?LAMP:CABIN)
      s.cut(x,y-4,0,l+5,1.2,32-i*3,copper,GOLD)
    }
    for(let j=-2;j<=2;j++){
      const x=-59+j*7,h=7+24*(1-abs(j)*.38)
      s.rod([x,-51,0],[x,-51-h,0],1.6,steel,METAL,'taper')
      s.dot(x,-51-h,0,1.2,red,LAMP)
    }
    s.flare(-59,-82,-3,11,red,.61+.5*cos(t*4))
    for(let d of [-1,1]){
      for(let i=0;i<6;i++){
        const x=-104+i*22
        s.cut(x,9,30*d,15,13,9,i%2?0x998a87:steel,DECK)
        s.cut(x,6,35*d,11,3,2,cyan,LAMP)
        s.rod([x,-15,23*d],[x+8,12,33*d],1.35,copper,GOLD)
      }
      s.put('foil',-69,3,51*d,1.47,2.38,9,silver,METAL,PI/2*d)
      s.put('cruiser',-76,2,73*d,.42,.36,.41,steel,MAT.ENGINE)
      s.rod([-124,4,82*d],[-42,4,82*d],1.8,gold,GOLD)
      drive(s,-126,1,73*d,1.51,t)
      drive(s,-132,-4,17*d,1.69,t)
    }
    for(let j=0;j<12;j++){
      const x=j*14-74,z=-33.7+Math.max(0,x+20)*.132
      s.cut(x,-10,z,12.8,4.8,4,carbon,GRATE)
      s.cut(x,-10,z-2,10,1.3,1,j%3?0xffbf41:cyan,LAMP)
      s.rod([x-5,-14,z-1],[x+4,-5,z-1],.8,copper,GOLD)
    }
    s.cut(53,-5,-23,44,8,4,carbon,DECK,0,-.16)
    s.group(53,-5,-26,()=>s.text('AURORA',0,0,0,6.5,0xffc656,LAMP),0,-.16)
    s.ball(18,-16,0,13,7,9,cyan,GLASS)
    s.ring(18,-14,0,15,1.9,gold,GOLD,1.2,.27,t)
    s.flare(133,0,-9,18,0xffcf65,.97)
  }

  function satellite(s,t){
    s.put('pod',0,0,0,11,9,10,0xc59347,GOLD)
    s.disc(0,0,-8,8.3,6,silver,METAL)
    s.disc(0,0,-11,6,5,0x074c92,GLASS)
    s.rod([0,0,0],[0,-14,0],1.7,silver,METAL)
    s.ball(0,-14,0,11,3,9,0xb3d7ff,METAL,-.3)
    s.rod([0,-14,0],[-3,-24,0],1,silver,METAL)
    s.flare(-3,-24,0,5,red,.5+.47*cos(t*4))
    for(let d of [-1,1])s.group(d*10,0,0,()=>{
      s.rod([0,0,0],[31*d,0,0],1.7,copper,GOLD)
      for(let i=0;i<3;i++){
        const x=(10+i*11)*d
        s.box(x,0,0,10.3,23,2,0x96bfd3,METAL)
        s.box(x,0,-1,9.24,21,1.1,0x1741bd,GLASS)
        for(let j=-2;j<=2;j++)s.box(x,j*4,-1.7,10,.42,.55,0x4fcaff,METAL)
      }
    },.82*cos(t*.88+d*.32))
  }
  // Model depressions on the rocks so crater rims turn through the light.
  for(let i=0;i<3;i++){
    const holes=Array.from({length:21},(_,j)=>{
      const a=j*2.4+i*3.8,y=(j-10)/10,r=Math.sqrt(1-y*y)
      return [cos(a)*r,y,sin(a)*r,.12+.31*hash(i*31+j)]
    })
    new S.Model('meteoroid'+i).grid(38,24,(u,v)=>{
      const a=u*tau,b=(v-.5)*PI,x=cos(a)*cos(b),y=sin(b),z=sin(a)*cos(b)
      let k=.97+.094*sin(x*6+y*3+i)+.071*cos(z*6-y*3)+.028*cos(x*21+z*11)
      for(const [p,q,r,w] of holes){
        const d=2*(1-(x*p+y*q+z*r))/(w*w)
        k+=w*(.16*Math.exp(-9*(d-.92)**2)-.52*Math.exp(-d*2.41))
      }
      return [[x*k,y*k,z*k]]
    },true)
  }
  function stone(s,w,x,y,z,a,r,i){
    const margin=2*r+136/(1+z/S.focal)
    if(r<.52||x< -margin||x>640+margin||y< -margin||y>342+margin)return
    const grey=tint(0x433855,0x8175a1,hash(i*27))
    s.at(x,y,z,()=>{
      s.put('meteoroid'+i%3,0,0,0,1,.76+hash(i+2)*.28,.79,grey,ROCK,a,a*.67,i,i)
      for(let j=0;j<4;j++){
        const b=j*2.4+i,u=.14+hash(j*32+i)*.33
        s.put('pebble',.63*cos(b),.61*sin(b),-.21-.19*hash(i*47+j),u*.8,u*.76,u*.8,
          j===0&&i%3===0?0xc1acf8:grey,j===0&&i%3===0?ICE:ROCK,0,b,a)
      }
    },r,a*.4,.32*sin(a),a)
  }
  function rescue(s,w){
    const {egg:e}=w
    if(e<0||e>11.8)return
    const halt=smooth(0,4.6,e),depart=smooth(8.1,11,e)
    const lift=smooth(5,7.2,e),lock=smooth(4,4.7,e)*smooth(8,7.25,e)
    const ux=804-halt*481-578*depart,uy=97+sin(e*2.3)*5-108*depart
    const px=mix(815-494*smooth(.7,4.94,e),ux,lift),py=mix(191+14*sin(e*1.64),uy,lift)
    if(lift<1)s.at(px,py,290,()=>{
      s.put('pod',0,1,0,11,12,8,silver,METAL)
      s.ball(0,-15,0,13.5,12.8,11.5,0xe2f8ff,METAL)
      s.ball(.5,-15,-6,11.7,9.4,8,0xd78a23,GOLD)
      s.cut(1,-18,-13,9,1.5,3,0xffefd0,LAMP)
      s.cut(0,1,-8,10,8,3,carbon)
      s.dot(0,1,-10,1.65,red,LAMP)
      for(let d of [-1,1]){
        const y=-6-11*sin(3*e+d)
        s.rod([8*d,-5,0],[15*d,0,0],4.5,silver,0,'drum')
        s.rod([15*d,0,0],[21*d,y,0],4,silver,0,'drum')
        s.dot(21*d,y,0,4.3,gold)
        s.rod([5*d,9,1],[8*d,22+3*d,0],4.5,silver,0,'drum')
        s.cut(8*d,23+3*d,0,10,6,13,0xab482e)
      }
    },.91-lift*.55,0,.23*sin(e),e*1.38)
    s.at(ux,uy,249,()=>{
      s.ball(0,-8,0,25,22,22,0x4feeb2,GLASS)
      s.ball(0,1,0,56,12,51,0x8370bb,METAL)
      s.ring(0,2,0,53,3,silver,METAL,PI/2)
      s.ball(0,9,0,36,8,31,0x311b69,METAL)
      for(let j=0;j<16;j++){
        const a=j*tau/16+e
        s.dot(49*cos(a),3,49*sin(a),3,j%2?0xbdff21:0xff76dc,LAMP)
      }
      s.light(0,87,-12,84,74,0x8bff25,lock*.79,0,2)
      s.flare(0,16,-7,35,0x8dff4a,.64+lock)
      s.illuminate(0,37,-27,201,0x7eff23,.36*smooth(0,.74,e)+lock,.66)
      for(let i=0;i<6;i++){
        const a=mod(22*i-e*92,115)/115
        s.light(0,21+115*a,-15,18+22*a,5,0xbfff63,lock*.7*sin(PI*a),0,6)
      }
    },1,.13+.12*cos(e),0,-.09*sin(e*2.1)-.21*depart)
  }
  S.scenes[7]=(s,w)=>{
    const {t,change:q,age,air,pan,reveal:b,ending:e,low}=w
    const approach=smooth(.35,18,age)
    const gx=320-(1-approach)*139-pan*(.32-.21*approach)*(1-smooth(.055,.55,q))
    const gy=145+air*.23+(1-approach)*(14*sin(.45*t)-14)
    const hx=290+62*smooth(0,27,w.late)-pan*.09,hy=155+sin(t*.49)*11+.105*air
    w.lighting(tint(0xffdeb8,0xff864a,b),tint(0x7088ed,0x976ed2,b),0x512e77,0x503b89,
      .000105,[.7,-.64,-.55],[gx,gy],.61,0,[hx,hy])
    gantry(s,w)
    portal(s,w,gx,gy,approach)
    if(w.leg<.51){
      const coast=S.glide(.035,.46,w.leg),bank=S.glide(.1,.49,w.leg)
      s.at(mod(605+t*31,980)-132,95+sin(t*.77)*26-273*coast,1240+311*coast,
        ()=>satellite(s,t),.91-.11*coast,.24*sin(t*.87),.23*cos(t*.39),.22*sin(t*.69))
      const u=11+t*62
      s.at(u-158+289*bank,245-115*(u/1120)**1.7+sin(t*.85)*8-407*bank,489+312*bank,
        ()=>racer(s,t,0xd3453e),1.18-.23*bank,.36*sin(t*1.07),.072,-.12+.055*cos(t*.85)-.84*sin(bank*PI))
    }
    if(q>.62&&b<1){
      // Bank out of the gravity well as the debris begins to spiral in.
      // Keep the ships at their real size until they leave the frame.
      const scale=smooth(.62,.94,q),turn=S.glide(.07,3.88,e,.31)
      const x=mod(w.travel*51+367*S.glide(.6,.997,w.leg),1830)-510
      if(x> -367&&x<1160)s.at(x,136+sin(t*.41)*19-358*turn,966,()=>cruiser(s,t),.97,
        .13+.14*sin(t*.51)+.38*turn,-.078,-.047+.03*cos(t*.41)-.72*turn)
      for(let j=0;j<2;j++){
        const u=mod(w.travel*99-j*83+389,1660)
        const bank=S.glide(.12+j*.33,3.24+j*.35,e,.34)
        const launch=smooth(.62+j*.039,.91+j*.046,q)
        if(launch>0)s.radiance(launch,()=>s.at(mix(gx,u-207,launch),
          mix(gy,202+31*sin(.007*u)+19*j,launch)-391*bank,312+j*123+1522*(1-launch),
          ()=>racer(s,t),(.62-.13*j)*launch,.62*sin(t*1.3-j)+.75*bank,.06,.22*cos(.007*u)-.79*bank))
      }
      for(let i=0;i<(low?7:18);i++){
        const u=hash(i+24),size=10+u*u*52,speed=21+size*1.08
        const pull=smooth(.05+u*.95,2.65+u*1.3,e),a=pull*(low?.13:1.07)
        // Lock the wrapping lane at the onset of the pull. A wrapped rock
        // must never reappear halfway down an inward arc.
        const lane=mod(i*279-(t-e*w.motion)*speed,1262)-203
        const dx=lane-e*w.motion*speed-hx,dy=35+218*hash(i+638)+11*sin(i+t*.82)-hy
        const scaleOut=(1-pull)*(1-pull*.34)
        stone(s,w,hx+(dx*cos(a)-dy*sin(a))*(1-pull),hy+(dy*cos(a)+dx*sin(a))*(1-pull),
          1640-u*1410+418*pull,i+t*(.64-u*1.36)+a,size*.5*scale*scaleOut,i)
      }
    }
    if(b>0){
      for(let i=0;i<(low?8:26);i++){
        const u=mod(i*.618+e*.079,1)
        const r=116+415*(1-u)**1.44,a=i*2.41+t*.3+2.5*u**3
        stone(s,w,hx+r*cos(a),hy+r*sin(a)*.79,390+1200*u,t*(.59+hash(i))+i,
          (6+36*(1-u)**2)*b*smooth(0,.14,u)*smooth(1,.79,u),i)
      }
      for(let j=0;j<3;j++){
        const u=mod(e-j*.72,14),k=.48+.67*(1+sin(u*.59))*.5
        if(u<10.8)s.at(-278+124*u,180+69*sin(u*.84)-15*j,260+119*j,()=>racer(s,t,j===2?red:0x2a43ea),
          .91*k,.52*sin(u*1.4),.1,.36*cos(u*.84))
      }
    }
    rescue(s,w)
  }
})(globalThis.Riot.Sets)
