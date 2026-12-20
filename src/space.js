// Relay Seven. A procedurally lit planet, a storm system on a tilted sphere
// and a moving disk with two relativistic light paths for every camera ray.
'use strict'
;((S)=>{
  const {MAT,hash,smooth,mix,mod,tau,tint,loft}=S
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
      vec2 v=eyeOfStorm(st,vec2(.564,.635),.054);
      v=eyeOfStorm(v,vec2(.412,.418),.031);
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
    float ringBands(float x){
      float a=smoothstep(1.2,1.46,x)*(1.-smoothstep(2.26,2.6,x));
      return a*smoothstep(.02,.036,abs(x-1.72))*smoothstep(.034,.058,abs(x-2.11));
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
        q.yz=turn(asin(opening))*n.yz;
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
        // Trace each sunward ray to the moving ring plane. Its two
        // largest divisions let bands of light through onto the clouds.
        vec3 lamp=light;
        lamp.yz=turn(asin(opening))*light.yz;
        float reach=-q.y/lamp.y;
        float hit=length(q.xz+lamp.xz*reach);
        float shade=ringBands(hit)*step(0.,reach);
        float frost=n2(vec2(83.*hit,4.));
        col*=1.-vec3(.96,.93,.65)*shade*(.49+.084*frost+.054*cos(hit*131.));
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
        float cover=ringBands(x)*(.21+.52*stripes+.22*lane+.085*rock);
        vec3 ice=mix(vec3(.19,.076,.56),vec3(1.03,.64,.89),lane);
        ice+=vec3(.23,.37,.39)*stripes+.094*rock;
        float sparkle=bell((rad-1.94)*43.)+.8*bell((rad-1.51)*129.);
        float heat=bell((x-1.86)*159.)+.96*bell((x-2.24)*186.);
        vec3 pos=vec3(d,-plane.y*sqrt(1.-opening*opening));
        float shadow=(1.-smoothstep(.94,1.03,length(cross(pos,light))))*smoothstep(.0,.16,-dot(pos,light));
        col=mix(col,ice*(1.-shadow*.68),sat(cover));
        col+=(vec3(1.23,.52,.18)*heat+vec3(.39,.45,.78)*sparkle)*(1.-.84*shadow);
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

  const {CERAMIC,PHOTON,SOLAR,LENS,TITANIUM,PLASMA,REGOLITH,SUIT}=MAT
  const white=0xe2ebff,indigo=0x38386e,amber=0xea8427,teal=0x1194b6
  // A hollow load ring, a race for each rotor and a channelled throat.
  // At the closest pass the inner lip fills the screen. Its segments are
  // much finer than a ship's circular trim to keep the edge continuous.
  S.lathe('cyclotron',[[-14,83],[-13,86],[-9,88],[-9,100],[-7,105],[-1,108],[6,108],
    [8,105],[11,105],[14,103],[16,100],[16,81],[11,75],[6,73.4],[-5,73.4],[-8,75],
    [-8,82],[-13,83],[-14,83]],144).aperture=73.4
  S.lathe('fieldGap',[[-11,73.6],[-11,71.8],[-10.5,71.4],[-8.43,71.4],[-8,72.8],[6,72.8],
    [9,71.4],[11,71.4],[12,73.7],[-11,73.6]],144).aperture=71.4
  S.lathe('relayLight',[[-11.71,72.9],[-11.71,71.31],[-10.4,70.65],[-8.59,70.65],[-8.59,72.9]],128).aperture=70.65
  S.lathe('busBar',[[-1,86.46],[-1,85.63],[-.1,85.23],[1,85.23],[1,86.46]],112).aperture=85.23
  S.relief('relayTrim',[[0,-5.8],[4,-7.24],[15,-7.9],[19,-5.42],[19,5],[16,7.8],[3,7],[0,4.17]],.093,.17)
  S.relief('repeater',[[0,-4.3],[3,-7.1],[19,-7.1],[31,-5.4],[34,-3.5],[34,3.5],[29,5.7],[17,7.1],[2,7.1],[0,4.3]],.137,.19)
  S.relief('coupler',[[-6.84,-5.8],[-5.45,-7.04],[4,-8.36],[6,-6.43],[6,6.43],[4,8.36],[-5.45,7.04],[-6.84,5.8]],.123,.19)
  S.lathe('locator',[[-6,.05],[-6,2.47],[-5.7,3.7],[-4.3,4.17],[-4.2,4.51],[-2.1,4.83],
    [-1,5],[-1,5.82],[1.6,5.82],[2.7,4.37],[5,3.64]],16)
  function pylon(s,t,charge){
    s.put('repeater',92,0,-6,1,1,22,steel,CERAMIC)
    s.put('repeater',96,0,-18,.92,.93,6.7,carbon,TITANIUM)
    s.put('repeater',97,0,-21,.56,.65,2.1,indigo,METAL)
    s.box(109.5,0,-22,2.4,8,2.28,gold,MAT.STRIPE)
    for(let d of [-1,1]){
      s.rod([99,d*5.3,-20.2],[116,d*4.44,-20.2],.73,copper,GOLD)
      s.cut(110,6.88*d,-2,13,2.09,18,gold,GOLD)
      s.cut(123,4.6*d,-1,11,3.34,15,white,CERAMIC,-.16*d)
      s.put('bar',106,d*3.71,-22,.74,.74,.72,silver,TITANIUM)
    }
    s.put('locator',118,0,-21.8,1,1,1,copper,GOLD)
    s.ring(118,0,-26,3.96,.59,silver,CERAMIC)
    s.disc(118,0,-27.77,2.97,2.4,0xffca3f,LAMP)
    s.ball(118,0,-28.1,2.72,2.72,1.7,0xfff278,GLASS)
    s.flare(118,0,-30,13,gold,.86+.32*charge)
    s.text('7',102.4,0,-22.57,6.9,white)
  }
  function stator(s,t,charge){
    s.put('cyclotron',0,0,0,1,1,1,indigo,TITANIUM)
    s.put('fieldGap',0,0,0,1,1,1,0x0e2e66,TITANIUM)
    s.put('relayLight',0,0,0,1,1,1,0x3fe6ff,LAMP)
    s.put('relayLight',0,0,17,1,1,1,0x275ff9,LAMP)
    s.put('busBar',0,0,-18.2,1,1,1,gold,GOLD)
    s.put('busBar',0,0,-8,1.25,1.25,1,silver,CERAMIC)
    s.ring(0,0,7,106,2.6,steel,COIL)
    s.ring(0,0,-1,108,1.1,gold,GOLD)
    s.ring(0,0,10,109,.89,silver,CERAMIC)
    s.ring(0,0,-12,86,1.1,carbon,TITANIUM)
    s.ring(0,0,-14.1,86.4,.51,copper,GOLD)
    for(let i=0;i<40;i++){
      s.group(0,0,0,()=>{
        const edge=i%5===0,race=.6+.4*cos(6.4*t+tau*i*.125)
        s.put('relayTrim',87,0,-9,1,1,14,edge?gold:i%2?steel:0x454981,CERAMIC)
        s.put('relayTrim',88,0,-15.73,.91,.93,3,carbon,TITANIUM)
        s.cut(90.7,0,-17.16,3.2,11.7,2.6,indigo,GRATE)
        s.cut(90.6,0,-18.6,1.98,9.42,.83,edge?0xffdb97:0x65caff,LAMP,0,0,0,.66+race*.96)
        for(const d of [-1,1]){
          s.box(98,d*5.12,-17.52,7.67,.79,.94,copper,GOLD)
          s.put('bar',103,d*3.94,-17.87,1.13,1.13,2,silver,METAL)
        }
        for(let k=0;k<3;k++)s.cut(95+k*2.1,0,-17.74,1.12,6.3,1.12,k===0?teal:steel,CERAMIC,-.28)
        s.cut(105,0,3,7.85,9.27,18,steel,MAT.ENGINE)
        s.box(109,0,4,2,6,2,edge?red:cyan,LAMP)
        if(edge)pylon(s,t,charge)
      },0,0,tau*i/40+t*.29)
    }
  }
  function conductor(s,t,warp){
    // Turn the poles against the chassis. The emitters ride on rails
    // and retract radially into the outer collar before the jump.
    for(let i=0;i<30;i++){
      s.group(0,0,0,()=>{
        s.put('coupler',79,0,-12,1,1,14,silver,CERAMIC)
        s.put('coupler',79.2,0,-18.6,.93,.89,4.7,carbon,TITANIUM)
        const x=77.42+1.57*warp
        s.cut(x,0,-21.34,9.22,12.11,3.76,i%3===1?0x2468e5:teal,CERAMIC)
        s.cut(x,0,-23.32,7.74,10.5,1.26,i%3===1?0x1555c7:0x058be5,PHOTON,0,0,0,i)
        s.cut(x+4.16,0,-23.36,1.3,11.48,2.61,silver,TITANIUM)
        s.cut(x-4.26,0,-22.71,1.4,11.26,2.81,0xe1ffff,LAMP)
        s.rod([x-4.9,-5.18,-18.17],[x-5.63,-4.84,1.27],.85,silver,CERAMIC)
        for(let d of [-1,1]){
          s.cut(79,d*6.52,-21,9.74,1.17,2.6,0x94a8dc,TITANIUM)
          s.put('bar',84.2,d*4.56,-21.32,.8,.8,1.12,gold,GOLD)
        }
        s.glow(x-4,0,-25,19.4,cyan,.22+.091*sin(i*2.36-t*5)+warp*.29)
        if(i%10===0)s.illuminate(72,0,-32,96,cyan,.83+.33*warp,.34)
      },0,0,tau*i/30-t*.56-warp*1.6)
    }
  }
  function portal(s,w,x,y,approach){
    const {t,leg}=w
    const r=60+70*approach+548*S.glide(.105,.595,leg,.32)
    w.params.illumination[0]=r
    // Keep the rim until even the far corners have passed inside it.
    if(r>657)return
    const warp=w.warp()
    s.radiance(smooth(648,237,r),()=>s.at(x,y,2200-1290*approach,()=>{
      stator(s,t,warp)
      conductor(s,t,warp)
      s.light(0,0,12,89,89,cyan,.74+warp,0,10)
      s.light(0,0,-29,136,136,0x60bfff,.22+warp*.24,0,10)
      s.glow(0,0,-34,113,0x7e22ff,.16+.74*warp)
    },r/100,.22*cos(t*.51)*(1-approach),(.47-.12*sin(t*.61))*(1-approach),0,0,0))
  }

  S.relief('picket',[[-1,-.68],[-.57,-1],[.66,-1],[1,-.73],[1,.63],[.5,1],[-.38,1],[-1,.66]],.15)
  S.relief('umbilical',[[-57,-3.9],[-33,-6.8],[-2,-8.9],[4,-7],[4,7],[-2,8.9],[-33,6.8],[-57,3.9]],.14)
  S.relief('vJaw',[[-8,-3],[1,2],[2,-4],[-2,-7],[-10,-8],[-17,-5],[-16,-2]],.1)
  S.sweep('coolant',[[-16,-30,-9,1.37],[-17,-20,-18,1.32],[-17,9,-21,1.43],
    [-17,19,-21,1.45],[-13,23,-17,1.3],[-8,26,-13,1.39]],8,3)
  function umbilical(s,w,i){
    const u=smooth(i,3+i,w.age),fold=smooth(.24,.96,u)*1.36+.03*u
    const p=[-23,0,-24],pivot=[p[0]-31*cos(fold),31*sin(fold),-34]
    const fixed=[-13,-31,-34],ferrule=fixed.map((x,j)=>mix(x,pivot[j],.49+.31*(1-u)))
    s.cut(-19,-19,-8,17,42,37,carbon,TITANIUM)
    s.cut(-19,-17,-27,13,33,6,amber,MAT.STRIPE)
    s.disc(-23,0,-11,11.28,32,steel,TITANIUM)
    s.group(...p,()=>{
      s.put('umbilical',0,0,0,1,1,11,0xf49521,CERAMIC)
      s.put('umbilical',-6,0,-5,.83,.68,4,carbon,METAL)
      for(let j=0;j<6;j++)s.cut(-45+j*5,.6,-7,2.77,5.48,1.92,j===4?gold:steel,TITANIUM,-.29)
      s.disc(0,0,-4,8,11,indigo,TITANIUM)
      s.ring(0,0,-9,6.4,.97,silver,CERAMIC)
      s.put('bar',0,0,-10,4.28,4.28,3,amber,GOLD,0,0,fold*3)
      s.disc(-54,0,-2,8.51,12.6,steel,TITANIUM)
      s.ring(-54,0,-8.41,5.61,1,indigo,METAL)
      s.disc(-54,0,-8.96,4,2.13,cyan,LAMP)
      s.flare(-54,0,-11,13,cyan,.77-.36*u)
      for(const d of [-1,1]){
        const angle=d*.64*smooth(0,.16,u)*(1-smooth(.22,.73,u))
        s.group(-56,-4*d,0,()=>{
          s.put('vJaw',0,0,0,1,1,7,silver,TITANIUM)
          s.cut(-14,-4,-2,4,3,6,gold,GOLD,-.31)
          s.put('bar',-4,-4,-4,1.77,1.77,1.6,carbon,METAL)
        },0,0,angle,1,d,1)
      }
    },0,0,-fold)
    s.disc(fixed[0],fixed[1],-28,5.9,15,steel,TITANIUM)
    s.rod(fixed,pivot,1.89,white,TITANIUM,'drum')
    s.rod(fixed,ferrule,3.78,copper,COIL,'drum',i)
    s.rod(ferrule,ferrule.map((x,j)=>mix(x,pivot[j],.09)),4.1,steel,TITANIUM,'drum')
    for(const [x,y,z] of [fixed,pivot]){
      s.disc(x,y,z,4.39,9.4,indigo,TITANIUM)
      s.put('bar',x,y,z-5,2.59,2.59,3,gold,GOLD)
    }
  }
  function collar(s,t,i){
    const c=i%2?0x8a9ec1:0x42507d
    s.cut(0,0,0,43,79,33,carbon,GRATE)
    s.put('picket',0,0,-11,16,34,19,c,CERAMIC)
    s.put('picket',0,0,-20,13,31,6,carbon,TITANIUM)
    s.put('picket',0,0,-23,8,28,4,steel,COIL)
    s.put('picket',0,0,-25,4.6,25,2.8,0x098ab8,PHOTON,0,0,0,i+2)
    s.box(0,0,-27,1.3,41,1,cyan,LAMP)
    s.cut(0,36,-4,58,8,51,silver,CERAMIC)
    s.box(0,36,-30,47,4,1,0xfeb252,MAT.STRIPE)
    s.put('coolant',0,0,0,1,1,1,copper,GOLD)
    for(let d of [-1,1]){
      s.disc(d*19,0,-17,3.93,75,copper,TITANIUM,PI/2)
      for(let k of [-1,1]){
        s.cut(19*d,k*23,-22,11,12,11,steel,CERAMIC)
        s.put('bar',d*19,k*23,-28,3.51,3.51,2.15,carbon,TITANIUM)
        s.dot(d*19,k*23,-29,2,k===1?red:silver,k===1?LAMP:METAL)
        if(k===1)s.put('bar',d*24.3,36,-30,2.78,2.78,4,indigo,METAL)
      }
      s.glow(19*d,23,-33,11,red,.62+.45*sin(t*5.13+i))
    }
    s.rod([26,-40,0],[43,2,28],3.33,steel,METAL)
    s.rod([43,2,28],[26,39,0],3.33,silver,TITANIUM)
    s.cut(43,2,25,19,21,12,steel,METAL)
    s.box(43,2,18,6,11,4,0xff8333,LAMP)
    for(let k=-2;k<3;k++)s.cut(19,k*6,-21,9,2.8,4,silver,TITANIUM,.19)
  }
  function gantry(s,w){
    const lift=1-smooth(4,10,w.age)
    if(!lift)return
    // The arms release sequentially. Keep the entire column on its rail
    // until the nearest end of the folded clamp clears both tracking limits.
    const slide=1-lift
    for(let d of [-1,1]){
      s.at(320+d*(276+slide*(126+129*slide)),136+304*slide,230,()=>{
        s.group(0,0,0,()=>{
          for(let j=-3;j<=3;j++)s.group(0,j*79,0,()=>collar(s,w.t,j))
          s.cut(54,0,59,35,702,60,carbon,DECK)
          s.disc(32,0,-6,3,691,silver,TITANIUM,PI/2)
          s.disc(39,0,7,2.7,691,copper,GOLD,PI/2)
          for(let j=-12;j<=12;j++){
            s.cut(35,j*24,1,13,2.8,19,steel,METAL,0,.54)
          }
          for(let i=0;i<3;i++)s.group(0,-85+i*130,-15,()=>umbilical(s,w,i))
        },0,0,0,d,1,1)
      },1,0,-.12*d)
    }
  }
  S.lathe('vectorBell',[[-15,4.91],[-15,6.12],[-14,6.57],[-11,6.42],[-6,5.64],[-3.8,6],
    [-2.8,6.7],[.8,6.7],[3,5.71],[8,5.2],[8,2.3],[-5,2.71],[-14,4.76],[-15,4.91]],20)
  S.form('ionCore',[[-28,0,.01,.01],[-19,0,1.25,1.25],[-15,0,.79,.79],[-11,0,2.04,2.04],
    [-8,0,1.62,1.62],[-4.25,0,3.03,3.03],[0,0,4.23,4.23],[3,0,3.89,3.89]],12,1,2)
  function drive(s,x,y,z,size,t){
    s.group(x,y,z,()=>{
      s.put('vectorBell',0,0,0,1,1,1,indigo,TITANIUM,0,PI/2)
      s.disc(-13,0,0,4.6,1.34,white,LAMP,0,PI/2)
      s.ring(-14,0,0,6.29,.43,silver,TITANIUM,0,PI/2)
      s.ring(-3,0,0,6.4,.69,gold,GOLD,0,PI/2)
      s.ring(-.2,0,0,6.74,.44,cyan,LAMP,0,PI/2)
      const thrust=.96+.087*sin(t*13)+.036*cos(t*23)
      for(let i=0;i<10;i++){
        s.group(0,0,0,()=>{
          s.cut(-9,6.03,0,8.87,1,2.65,i%2?silver:steel,TITANIUM,-.124)
          s.box(-10,6.75,0,4,.39,.81,i%2?cyan:teal,LAMP,-.124)
        },i*tau/10)
      }
      s.put('ionCore',-13,0,0,thrust,1,1,0x2784ff,PLASMA,0,0,0,t)
      // The light cards face the camera. Project two points on the
      // engine's axis so both trail and exhaust stay lined up in a turn.
      const m=s.m,a=S.point(m,-14,0,0),b=S.point(m,-61,0,0)
      const k=1+a[2]/S.focal,h=1+b[2]/S.focal
      const angle=Math.atan2((b[1]-146)/h-(a[1]-146)/k,(b[0]-320)/h-(a[0]-320)/k)
      s.glow(-16,0,-3,13.73,cyan,1.07)
      s.light(-28,0,0,31,4.51,0x40aeff,.98,angle)
      s.light(-58,0,0,77,1.67,0x2281ff,.96,angle)
      s.light(-44,0,.1,44,.74,0xb6feff,1,angle)
    },0,0,0,size)
  }
  S.form('kiteHull',[[-47,1,1.21,2.2],[-41,.5,5.4,7],[-27,0,8.7,10.43],[-13,0,10.7,11.9],
    [-3,-.48,10.3,11.41],[11,-.53,8.8,9.8],[23,.12,6.38,6.9],[36,1.3,3.86,4.4],
    [47,2,2.21,2.13],[57,2.59,.11,.13]],20,.78)
  S.form('racingGlass',[[-16,-7,.43,1],[-8,-8.3,3.47,5.1],[4,-9.3,6.16,7.2],[13,-8.3,6.11,6.5],
    [22,-6.22,3.46,5.1],[30,-4.2,.42,.55]],18,.93)
  S.form('outrigger',[[-43,.33,3,3.33],[-38,.19,6.1,5.3],[-24,0,6.9,6.6],
    [-9,-.27,5.61,5.77],[3,-.1,3.8,4.32],[11,.18,1.64,2.6],[15,0,.18,.27]],14,.68,2)
  S.foil('deltaWing',[[0,-4,33,3.79],[8,-12,32,4.7,-.24],[14,-19,23.1,3.25,-1.25],
    [23,-26,17,2.05,-3.27],[34,-34,9.1,.99,-5.11],[39,-37,5.36,.68,-5.9],[40,-37,2.3,.37,-6.1]],false,14,2)
  S.foil('controlFin',[[0,-21,15,2.61],[7,-25,14.7,1.91],[13,-31,11.38,1.57],
    [23,-40,5,.82],[26,-42,3,.27]],true,12,2)
  S.foil('canard',[[0,0,11,1.61],[6,-3,7.3,.88,-.3],[11,-8,4,.59,-1.33],[15,-12,1.3,.22,-2.17]],false,10,2)
  S.sweep('hoopFrame',Array.from({length:13},(_,j)=>{
    const a=.03+j*(PI-.06)/12
    return [-4+sin(a)*2.39,-9.37-5.2*sin(a),6.74*cos(a),.63]
  }),7,1)
  function flightSurface(s,t,d,hull){
    s.group(-2,3,7*d,()=>{
      s.put('deltaWing',0,0,0,1,1,1,hull,MAT.FLIGHT)
      s.put('outrigger',0,-1,10,1,1,1,hull,CERAMIC)
      s.put('outrigger',-.33,.68,10,.969,.78,1.024,silver,TITANIUM)
      s.rod([-36,-1,16.01],[-11,-1,16.01],1.42,copper,GOLD,'bell')
      s.cut(-21,-4.1,15.4,18.6,2.13,1.24,carbon,METAL)
      for(let j=0;j<5;j++)s.cut(-28+j*3.37,-4,16,2.07,1.31,.81,j===0?white:cyan,LAMP,-.37)
      s.group(0,-4,10,()=>{
        s.put('controlFin',0,0,0,1,-1,1,hull,MAT.FLIGHT)
        s.put('controlFin',-6,-.22,.2,.86,-.71,1.05,indigo,TITANIUM)
        s.rod([-43,-24,0],[-36,-21,0],1.09,gold,GOLD,'bell')
        s.dot(-44,-24,0,1.21,d===1?red:cyan,LAMP)
        s.glow(-44,-24,0,5.51,d===1?red:cyan,.69)
      },-.39-.09*cos(t*2.7))
      drive(s,-40,-.58,10,.83,t+d)
      // Wingtip lance, set into the reinforced last two wing stations.
      s.put('outrigger',-23,-5.8,38.3,.54,.34,.31,white,TITANIUM)
      s.rod([-38,-7.71,38.5],[-21,-7.12,38.5],.72,gold,GOLD,'taper')
      s.rod([-45,-5.85,38.35],[-55,-5.87,38.35],1.45,0x579aff,PLASMA,'tip')
      s.glow(-47,-5.82,38.35,6,cyan,.72)
      s.put('canard',21,-2.09,0,1,1,1,silver,MAT.FLIGHT,.066*cos(t*3))
    },.047+.062*sin(t*1.86),0,0,1,1,d)
  }
  function racer(s,t,hull=0x285ff0,number='07'){
    s.put('kiteHull',0,0,0,1,1,1,hull,CERAMIC)
    s.put('kiteHull',.76,2.11,0,.99,.72,1.009,silver,TITANIUM)
    s.put('kiteHull',1,-.59,0,.994,.18,1.022,gold,GOLD)
    s.put('racingGlass',0,.37,0,1.1,1.03,1.09,carbon,TITANIUM)
    s.put('racingGlass',0,-.35,0,1,1,1,0x096a94,LENS,0,0,0,9)
    s.put('hoopFrame',0,-.09,0,1,1,1,0xf9ac43,GOLD)
    s.rod([36,1.13,0],[60,2.77,0],1.34,steel,TITANIUM,'taper')
    s.rod([-27,-8,0],[-16,-12,0],1.39,steel,METAL,'bell')
    s.cut(-21,-10,0,10,3,4,steel,METAL,-.19)
    s.box(-18,-12,0,3,1,1,cyan,LAMP)
    for(let d of [-1,1]){
      flightSurface(s,t,d,hull)
      s.cut(7.4,-4.34,9.24*d,12.6,6.41,1.93,carbon,TITANIUM,0,.156*d,.19*d)
      s.group(7.4,-4.34,10.41*d,()=>s.text(number,0,0,0,4.86,white,LAMP),.19*d,.156*d)
      s.rod([13.5,-5.73,8.15*d],[21.8,-4.27,5.83*d],.66,gold,GOLD,'bell')
      s.rod([30,-1,4.67*d],[51,1.82,.93*d],.84,silver,CERAMIC,'taper')
      s.cut(-13,-8,7*d,13,3.73,2,carbon,GRATE)
      for(let j=-2;j<=2;j++)s.cut(-13+j*2.33,-8.36,8*d,1.41,2.93,1.07,steel,TITANIUM,-.56)
    }
    s.illuminate(-48,-1,-16,118,0x17bcff,1.13,.64)
  }

  // Aurora. The sheer lines and cabin ribbons follow the very same
  // stations as the hull. Coordinates are evaluated once, before flight.
  const hullStations=S.spline([[-135,1,.71,.53],[-132,1,10,20],[-122,1,15,26],
    [-101,1,22,29],[-77,1,25.7,35.6],[-47,1,26.2,36],[-14,2,24.6,34],
    [13,1.6,22.55,31],[43,2,18.7,27.1],[85,.3,15.7,20.45],
    [116,-2,12.3,15.6],[138,-4.3,8.3,9.52],[151,-7,4,4.1],[156,-8.4,.07,.1]],4,true)
  const chine=(x,a=0,off=0)=>S.section(hullStations,x,PI*.5+a,.67,off)
  loft('aurora',hullStations,32,.67)
  function strake(name,lo,hi,start,end,depth){
    const g=new S.Model(name)
    const p=(u,v)=>chine(mix(lo,hi,u),mix(start,end,v),depth)
    g.grid(50,5,(u,v)=>[p(u,v),null,u,v])
    g.outline=[0,1].flatMap(v=>Array.from({length:32},(_,i)=>p((v?31-i:i)/31,v)))
  }
  strake('waterline',-129,151,-.22,.21,.65)
  strake('upperRail',-125,149,.226,.289,.71)
  strake('goldRail',-123,151,-.261,-.216,.84)
  strake('auroraKeel',-121,127,-1.48,-.307,.77)
  S.form('citadel',[[-.51,0,.09,.09],[-.48,0,.77,.61],[-.38,0,.99,.92],[-.14,0,1,1],
    [.19,0,.93,.97],[.37,-.1,.81,.84],[.48,-.31,.43,.42],[.5,-.38,.1,.14]],14,.58,2)
  S.form('bowKeel',[[-78,0,.32,.21],[-55,1,8,16],[-31,1,11.2,19],[16,-2,9.13,17.1],
    [54,-3.71,4.8,8.61],[82,-8,.4,.7]],16,.61,3)
  S.foil('spar',[[0,-48,58,7.3],[14,-54,48,6.89,1.6],[36,-65,34,5.8,6.57],
    [52,-76,26,4.7,7.13],[57,-73,11,3.1,7.33]],false,14,2)
  S.form('booster',[[-63,1,5,5],[-59,1,9.52,9.79],[-51,1,10.41,11.87],
    [-11,-.6,12.03,12.2],[27,.73,8,9.33],[49,-2,3.81,4.8],[57,-3.89,.11,.52]],16,.74,3)
  S.foil('auroraFin',[[0,-17,28,3.57],[8,-24,24.51,2],[14,-30,19.33,1.9],
    [26,-48,10,1.35],[31,-56,4.81,.48]],true,12,3)
  S.lathe('mastBase',[[-3,8],[-1,9.13],[1,9.32],[2,7],[6,5.8],[7,6],[7,.1]],16)
  function terrace(s,t,i,x,y,l,r){
    const tint=i===3?0x36c9ef:0x182e5b
    s.put('citadel',x,y,0,l,6.3,r,white,CERAMIC)
    s.put('citadel',x+1,y-.47,0,l+1,3.52,r+1.68,tint,i===3?LENS:CABIN,0,0,0,i+4)
    s.put('citadel',x-1,y-3.41,0,l+1.3,.73,r+1.16,gold,GOLD)
    for(let d of [-1,1]){
      for(let j=-4;j<=3;j++){
        const u=j/11
        const z=r*(1-.4*u*u)
        s.rod([x+l*u,y-3.7,d*z],[x+1.35+l*u,y+3.27,d*z],.54,copper,GOLD)
      }
    }
  }
  function bridge(s,t){
    s.put('citadel',-40,-21,0,159,12,25,steel,TITANIUM)
    for(let d of [-1,1]){
      s.rod([-74,-26,24*d],[3,-25.71,24*d],.79,gold,GOLD)
      for(let i=0;i<8;i++){
        const x=8.4*i-62
        s.cut(x,-23.51,24.66*d,7.6,5.8,2.9,0x203153,TITANIUM)
        s.cut(x,-24.41,26.23*d,4.8,1.61,1.13,i%3?cyan:gold,LAMP)
        s.rod([x-3,-26,26*d],[x-1,-21,26*d],.47,copper,GOLD)
      }
    }
    terrace(s,t,0,-38,-28,134,23)
    terrace(s,t,1,-47,-36,108,20)
    terrace(s,t,2,-52,-44,76,17)
    terrace(s,t,3,-54,-52,61,14)
    s.put('citadel',-57,-58,0,44,3,13,steel,CERAMIC)
    s.put('mastBase',-65,-62,0,1,1,1,indigo,TITANIUM,PI/2)
    s.disc(-65,-67,0,6,2.67,0x31f1ff,LAMP,PI/2)
    s.rod([-65,-63,0],[-69,-89,0],2.62,silver,CERAMIC,'taper')
    s.rod([-69,-89,0],[-70,-97,0],.81,steel,TITANIUM,'taper')
    s.group(-66,-75,0,()=>{
      s.cut(0,0,0,21,4.13,4,indigo,TITANIUM)
      s.cut(0,-.13,-2,17,2.71,1,cyan,LAMP)
      s.cut(0,-.13,2,17,2.71,1,red,LAMP)
    },0,t*1.39)
    for(let d of [-1,1]){
      s.rod([-49,-58,d*6],[-47,-73,d*6],1.76,gold,GOLD,'taper')
      s.rod([-39,-55,5*d],[-39,-65,5*d],1.27,steel,CERAMIC,'taper')
      s.dot(-47,-73,6*d,1.29,cyan,LAMP)
      s.dot(-39,-65,5*d,1.27,red,LAMP)
    }
    s.dot(-70,-97,0,1.53,red,LAMP)
    s.flare(-70,-97,-2,11,red,.59+.49*cos(t*4))
    // A gimballed observatory on the bow.
    s.group(38,-16,0,()=>{
      s.disc(0,0,0,18.67,11,indigo,TITANIUM,PI/2)
      s.ring(0,-4,0,18.3,1.47,gold,GOLD,PI/2)
      s.ring(0,-6,0,15.3,1.19,cyan,LAMP,PI/2)
      for(let d of [-1,1]){
        s.disc(0,-5,d*17,3,4.11,steel,TITANIUM)
        s.put('bar',0,-5,d*19,1.79,1.79,2,amber,GOLD)
      }
      s.ball(0,-5,0,13,10.4,13,0x0e82bb,LENS)
      for(let i=0;i<3;i++){
        s.ring(0,-5,0,15.42+i,.81,i?steel:white,CERAMIC,1.1-.31*i,0,t*.53+i*tau/3)
      }
    })
  }
  function nacelle(s,t,d){
    s.put('spar',0,2,18,1,1,1,steel,TITANIUM)
    s.put('spar',-5,1.6,19,.93,1.06,1,silver,MAT.FLIGHT)
    s.group(-73,8,71,()=>{
      s.put('booster',0,0,0,1,1,1,silver,CERAMIC)
      s.put('booster',0,3.27,-.29,.97,.89,1.03,0x333577,TITANIUM)
      s.put('booster',2,0,.34,.93,.18,1.052,gold,GOLD)
      s.put('auroraFin',0,-7,-1,1,-1,1,indigo,MAT.FLIGHT,-.36)
      s.cut(-23,-4,11,43,6.4,3,carbon,GRATE)
      for(let j=-2;j<=2;j++){
        s.cut(-23+j*7.9,-4.3,12.51,5.71,1.57,1.9,cyan,LAMP,-.34)
        s.disc(-31+j*7,7,9,2,3,steel,TITANIUM)
      }
      s.cut(19,.1,10,12,7,3,carbon,TITANIUM,0,.14)
      s.cut(19,.1,11.73,10,3.2,2,0xff8932,LAMP,0,.14)
      drive(s,-58,1,0,1.47,t+d*.71)
      for(const x of [-52,-46]){
        s.ring(x,1,0,11.14,1.71,steel,TITANIUM,0,PI/2)
      }
    })
    drive(s,-128,1,13.8,1.81,t+d*1.31)
    s.group(-126,1,13.8,()=>{
      s.disc(1,0,0,13.41,17.83,indigo,MAT.ENGINE,0,PI/2)
      s.ring(-6,0,0,13.2,1.44,amber,GOLD,0,PI/2)
    })
  }
  function promenade(s,t,d){
    s.put('waterline',0,0,0,1,1,1,0x212547,CABIN,0,0,0,d+11)
    s.put('upperRail',0,0,0,1,1,1,white,CERAMIC)
    s.put('goldRail',0,0,0,1,1,1,amber,GOLD)
    s.put('auroraKeel',0,0,0,1,1,1,indigo,MAT.ENGINE)
    for(let j=0;j<14;j++){
      const x=j*14.1-94
      const p=chine(x,.15,1),q=chine(x+2,.15,1)
      const yaw=-Math.atan2(q[2]-p[2],2)
      s.group(...p,()=>{
        s.cut(0,0,0,13,4.88,3,carbon,GRATE)
        s.cut(0,-.3,1.7,9.8,1.73,1,j%3?0xffcd6a:cyan,LAMP)
        s.rod([-6,-2.13,1],[-3,1.91,1],.8,copper,GOLD)
      },-.13,yaw)
    }
    for(let j=0;j<8;j++){
      const p=chine(-114+j*14.17,.53,.13)
      s.cut(...p,12.8,6.91,5,silver,CERAMIC,0,j<3?-.19:0)
      s.cut(p[0],p[1],p[2]+2.51,8.3,4.8,2,0x1b3257,GRATE)
      s.put('bar',p[0],p[1],p[2]+3.64,1.86,1.86,2.4,copper,GOLD)
      s.rod(chine(p[0]-5,.62,.4),chine(p[0]+1,.27,.82),.82,copper,GOLD)
    }
    s.group(...chine(68,-.029,1),()=>{
      s.cut(0,0,0,64,14,3.7,0xc07b35,GOLD)
      s.cut(0,0,1.37,61,12.3,3,0x101935,METAL)
      if(d<0)s.text('AURORA',0,0,3.26,9.17,0xffd390)
      else s.group(0,0,3.26,()=>s.text('AURORA',0,0,0,9.17,0xffd390),0,PI)
      for(let k of [-1,1]){
        s.put('lozenge',k*26.3,0,3.4,3.91,7.61,1.51,silver,CERAMIC)
      }
    },0,.163,-.039)
    s.rod(chine(105,-.1,.91),chine(141,.03,1),1.64,amber,GOLD,'bell')
    s.rod(chine(111,.17,.68),chine(142,.19,.87),1.16,white,CERAMIC,'bell')
    s.dot(...chine(135,.082,1.1),1.68,0xffcb65,LAMP)
    s.flare(...chine(135,.082,2.22),16,0xffc059,.83)
  }
  function cruiser(s,t){
    s.put('aurora',0,0,0,1,1,1,0x8689be,CERAMIC)
    s.put('bowKeel',-5,20.1,0,1,1,1,carbon,TITANIUM)
    s.put('bowKeel',-6,23,0,.79,.94,.89,steel,MAT.ENGINE)
    s.cut(-16,32,0,41,4,8,0x31729d,TITANIUM)
    s.cut(-16,34,-2,29,1.74,5,cyan,LAMP)
    bridge(s,t)
    for(let d of [-1,1]){
      s.group(0,0,0,()=>{
        promenade(s,t,d)
        nacelle(s,t,d)
      },0,0,0,1,1,d)
    }
    s.illuminate(-126,-2,-46,133,0x19cdff,.98,.34)
  }
  S.lathe('collector',[[-3.87,.2],[-3.69,3],[-3.03,5.52],[-1.97,7.84],[-.83,9.52],[.63,11.83],
    [1.16,12.36],[1.66,11.74],[.88,10.66],[-.36,8.75],[-1.42,6.6],[-2.31,3.19],[-2.61,.12]],28)
  S.lathe('starScope',[[-4.22,2.6],[-4.32,4.2],[-3.86,4.73],[-1.51,5.01],[-.92,5.79],
    [1.4,5.92],[1.53,6.45],[4.69,6.65],[5.28,6.11]],24)
  S.lathe('satBus',[[-7,.11],[-7,9],[-4.5,11],[3.78,11.14],[6.99,8.95],[6.99,.1]],8)
  const cell=new S.Model('solarWing')
  cell.grid(1,1,(u,v)=>[[(u-.5)*10,(v-.5)*21.6,0],[0,0,-1],u,v],true)
  cell.outline=[[-5,-10.8],[5,-10.8],[5,10.8],[-5,10.8]]
  function telescope(s,t){
    s.disc(0,-9,0,4.71,5.13,indigo,TITANIUM,PI/2)
    s.ring(0,-10.7,0,4.32,.63,gold,GOLD,PI/2)
    s.group(0,-12,0,()=>{
      s.disc(0,0,0,2.82,8,steel,TITANIUM)
      s.rod([0,0,0],[0,-5,0],2.25,silver,CERAMIC,'drum')
      s.group(0,-6.81,0,()=>{
        s.put('collector',0,0,0,1,1,1,white,CERAMIC)
        s.ring(0,0,1.03,11.83,.61,amber,GOLD)
        for(let j=0;j<4;j++){
          s.group(0,0,0,()=>{
            s.rod([.63,0,-6.39],[10,0,-.39],.61,steel,TITANIUM)
            s.rod([9.4,0,.1],[0,0,7.21],.28,indigo,TITANIUM)
          },0,0,tau*j/4)
        }
        s.disc(0,0,7.21,1.44,3.73,copper,GOLD)
        s.dot(0,0,9.2,1.07,red,LAMP)
        s.flare(0,0,9.4,6,red,.5+.43*cos(5*t))
      },PI/2)
    },-.36+.31*cos(t*.51),0,-.4+.36*sin(t*.77))
  }
  function solarArray(s,t,d){
    s.rod([7*d,0,0],[50*d,0,0],1.32,copper,GOLD,'drum')
    s.disc(d*12,0,0,3.18,4.83,silver,TITANIUM,0,PI/2)
    s.ring(d*13.6,0,0,3.18,.59,amber,GOLD,0,PI/2)
    s.group(d*15,0,0,()=>{
      for(let side of [-1,1]){
        s.rod([0,0,0],[3*d,10.3*side,0],.71,steel,METAL)
        s.rod([2*d,10*side,0],[37*d,10*side,0],.63,copper,GOLD)
      }
      for(let i=0;i<3;i++){
        const x=(7.3+i*11.8)*d
        s.cut(x,0,0,11,22.84,1.59,silver,CERAMIC)
        s.put('solarWing',x,0,-.83,1,1,1,i===2?0x174dd7:0x163ba8,SOLAR,0,0,0,i)
        for(let j of [-1,1]){
          s.cut(x-5.89*d,j*7,0,2.04,3.19,2.31,gold,GOLD)
          s.cut(x,11.12*j,0,8,.62,1.93,0x4fd2ff,GLASS)
        }
      }
    },.62*cos(t*.88+d*.32))
  }
  function satellite(s,t){
    s.put('satBus',0,0,0,1,1,1,0xd5832f,MAT.INSULATION)
    for(let j=0;j<8;j++)s.group(0,0,0,()=>{
      s.cut(10.14,0,0,1.88,3.09,13,copper,GOLD)
      s.cut(8.17,0,-7.1,2.41,4.34,2.92,steel,CERAMIC)
      s.put('bar',8.36,0,-8.6,1.14,1.14,1.2,j%3===0?cyan:gold,j%3===0?LAMP:GOLD)
    },0,0,j*tau/8)
    s.disc(0,0,6.4,7.83,9.67,steel,COIL)
    s.put('starScope',0,0,-9.23,1,1,1,indigo,TITANIUM)
    s.ring(0,0,-12.8,4.6,.71,white,CERAMIC)
    s.ball(0,0,-12.86,3.8,3.8,2.23,0x1475db,LENS)
    s.glow(0,0,-15,6,cyan,.36+.23*cos(t*3))
    s.rod([4,8,1],[7,19,1],.64,silver,METAL)
    s.dot(7,19,1,1.14,red,LAMP)
    telescope(s,t)
    for(let d of [-1,1])solarArray(s,t,d)
  }

  // A subdivided icosahedron has no pinched poles or meridian seam.
  // Weld each midpoint before displacement. An impact cuts a bowl,
  // throws up a lip and leaves smaller scallops across the older rim.
  function impactBody(id){
    const g=new S.Model('meteoroid'+id),phi=(1+Math.sqrt(5))*.5
    const points=[[-1,phi,0],[1,phi,0],[-1,-phi,0],[1,-phi,0],[0,-1,phi],[0,1,phi],
      [0,-1,-phi],[0,1,-phi],[phi,0,-1],[phi,0,1],[-phi,0,-1],[-phi,0,1]].map(S.norm)
    let faces=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],
      [11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
      [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]
    const shared=new Map()
    function middle(i,j){
      const k=min(i,j)*4096+max(i,j)
      if(!shared.has(k)){
        shared.set(k,points.length)
        points.push(S.norm(points[i].map((a,d)=>a+points[j][d])))
      }
      return shared.get(k)
    }
    for(let i=0;i<4;i++){
      const next=[]
      for(const [a,b,c] of faces){
        const x=middle(a,b),y=middle(b,c),z=middle(a,c)
        next.push([a,x,z],[b,y,x],[c,z,y],[x,y,z])
      }
      faces=next
    }
    const count=13+3*id
    const holes=Array.from({length:count},(_,j)=>{
      const seed=1+id*39+j,a=j*2.39996+id*3.8+.93*(hash(seed+2)-.5)
      const dy=(2*j+1+1.061*(hash(seed+95)-.5))/count-1,r=Math.sqrt(1-dy*dy)
      const size=j===id+4?.48:.122+.31*hash(seed)**1.7
      return [cos(a)*r,dy,sin(a)*r,size]
    })
    const surface=[],shade=[]
    for(const [x,y,z] of points){
      const f=sin(6*x+5*y+id)+cos(5*z-3*y)+.36*sin(12*x-8*z+id)
      const near=sin(13*x+16*y)*cos(11*z+14*y)+.63*cos(23*x+12*z+id)
      const shear=Math.max(0,.51+x*cos(id*3.6)+z*sin(id*3.6)-.37*y)
      let k=1.053+.085*f+.036*near+.071*cos(4*y+id)*sin(7*z+id)-.17*shear
      let depth=0,rim=0
      for(const [cx,cy,cz,r] of holes){
        const d=2*(1-x*cx-y*cy-z*cz)/(r*r)
        if(d>3.1)continue
        const p=d*(1+.17*near+.079*f)
        const bowl=Math.exp(-2.39*p*p),lip=Math.exp(-9.86*(p-1.1)**2)
        k+=r*(.16*lip-.49*bowl)
        depth=max(bowl,depth)
        rim=max(lip,rim)
      }
      surface.push([x*k,y*k,z*k]);shade.push([depth,rim])
    }
    const normals=points.map(()=>[0,0,0])
    for(const [a,b,c] of faces){
      const p=surface[a],sub=i=>surface[i].map((n,j)=>n-p[j])
      const n=S.cross(sub(b),sub(c))
      for(const k of [a,b,c])for(let j=0;j<3;j++)normals[k][j]+=n[j]
      g.tri(a,b,c)
    }
    for(let i=0;i<points.length;i++)g.vert(surface[i],S.norm(normals[i]),...shade[i])
    g.extent=1.46
  }
  for(let i=0;i<6;i++)impactBody(i)
  function stone(s,w,x,y,z,a,r,i){
    const margin=2*r+136/(1+z/S.focal)
    if(r<.52||x< -margin||x>640+margin||y< -margin||y>342+margin)return
    const grey=tint(0x4e496c,i%3?0x9b8baa:0xab9dcb,hash(i*27))
    s.at(x,y,z,()=>{
      s.put('meteoroid'+i%6,0,0,0,1,.74+hash(i+2)*.32,.76+.23*hash(i+7),grey,REGOLITH,
        a*.43,a*.76,i,i+1,1+r*(1+z/S.focal))
    },r,a*.37,.32*sin(a),a)
  }

  // Close encounter. The dome and the lifting cone are transparent
  // surfaces. They share the ship's camera and the solid depth buffer.
  S.lathe('discHull',[[-17,12],[-14,24],[-11,33],[-6,42],[-4,51],[-1,54],
    [2,54],[4,51],[5,44],[7,41],[11,29],[11,22],[8,20],[8,.1]],56)
  S.lathe('flightDome',[[0,22.8],[5,22],[10,20.83],[15,17.6],[18,14.51],
    [20,11.7],[21.73,7.91],[22.83,4.32],[23,.02]],40)
  S.lathe('liftWell',[[-19,10.9],[-19,13.1],[-17,16.78],[-16,18.77],[-13.2,20.1],[-12.1,11],[-2,11]],32)
  S.relief('bayDoor',[[-.46,-.33],[-.38,-.5],[.41,-.5],[.5,-.29],[.5,.29],[.41,.5],[-.38,.5],[-.46,.33]],.1)
  const cone=new S.Model('tractor')
  cone.grid(48,5,(u,v)=>{
    const a=tau*u,c=cos(a),z=sin(a),r=10.4+v*32
    return [[r*c,v,r*z],S.norm([c,-32,z]),u,v]
  },true)
  function visitor(s,e){
    s.disc(0,-10,0,21,4,carbon,TITANIUM,PI/2)
    s.ball(0,-11.7,3,13,7.3,9,indigo,MAT.LEATHER)
    s.group(0,-20,0,()=>{
      const blink=1-.91*smooth(.78,.93,cos(e*3.57))
      s.ball(0,.77,0,10.73,8.33,8.43,0x37dcac,MAT.SKIN)
      s.ball(0,3,-5,6.4,4,4,0xc6ffd3,MAT.SKIN)
      for(let d of [-1,1]){
        s.ball(d*4,-.47,-6,3.71,4.77*blink,3.16,0x0f1033,METAL,.29*d)
        if(blink>.2){
          s.ball(d*4,-.25,-8.62,1.67,2.41*blink,.83,indigo,GLASS,.29*d)
          s.dot(d*4-.82,-1.48,-9.4,.94,white,LAMP)
        }
        s.rod([d*5,-5,0],[d*8.8,-8.9,-1],.91,0x1e8967,METAL,'bell')
        s.dot(d*8.8,-8.9,-1,1.62,0xc9ff71,LAMP)
        s.disc(d*10,0,0,4,3.64,0x974fcb,TITANIUM,0,PI/2)
      }
      s.ball(0,4.48,-8.79,2.23,.63+.58*sin(6*e),.73,indigo)
    },0,.31*cos(e*1.9),.14*sin(e*4))
    for(const d of [-1,1]){
      s.group(d*8,-12,-2,()=>{
        const wave=d===1?smooth(5.1,5.98,e)*smooth(8.6,7.39,e):0
        s.rod([0,0,0],[5*d,0,-4],1.92,0x2dac95,MAT.SKIN)
        s.group(5*d,0,-4,()=>{
          s.rod([0,0,0],[0,-5,-5],1.62,0x65cc9b,MAT.SKIN)
          s.ball(0,-5,-5,2.38,2.34,1.77,0x74ecaa,MAT.SKIN)
          for(let j=-1;j<=1;j++)s.rod([0,-5,-5],[j*2,-9+abs(j),-5],.79,0x67fab1,MAT.SKIN)
        },-.89+.94*wave,.3,.41*wave*sin(e*10.43))
      })
      s.cut(d*9,-11.1,-12,14,6,5,steel,TITANIUM,0,-.41*d)
      s.cut(d*9,-11.6,-14.71,6,2,2,0xcef168,LAMP)
    }
    s.layer(1,()=>s.put('flightDome',0,-10,0,1,1,1,0x6bffc2,MAT.CANOPY,PI/2,0,0,.86))
  }
  function saucer(s,e,lock,depart){
    visitor(s,e)
    s.put('discHull',0,0,0,1,1,1,0x9b83e6,CERAMIC,PI/2)
    s.ring(0,-10,0,24,2.43,silver,TITANIUM,PI/2)
    s.ring(0,-10.3,0,26,.83,0x38ff9b,LAMP,PI/2)
    s.ring(0,-1,0,52.8,1.71,indigo,TITANIUM,PI/2)
    s.ring(0,1.39,0,52.8,1.74,gold,GOLD,PI/2)
    s.ring(0,6,0,42,1.79,carbon,METAL,PI/2)
    s.ring(0,8.36,0,39,1,0x26e689,LAMP,PI/2)
    for(let j=0;j<20;j++){
      s.group(0,0,0,()=>{
        const c=j%4===0?0xff778a:j%2===0?cyan:0xb8ff43
        s.cut(49,-.4,0,12.4,8.7,14.03,indigo,TITANIUM)
        s.put('bayDoor',55,.3,0,13,5.66,2,silver,CERAMIC,0,PI/2)
        s.cut(56.3,.21,0,2.23,3.73,8.6,carbon,METAL)
        s.ball(57,0,0,1.7,1.56,3.05,c,LAMP)
        s.glow(57.67,0,0,7.41,c,.44+.29*sin(j+e*4.66))
        s.cut(36,-7,0,10.92,2.77,6.7,j%2?steel:0x7457a9,CERAMIC,.31)
        s.box(35,-8.92,0,8,1,1.2,0xdabbff,LAMP,.31)
        s.put('bar',43.61,-4.94,0,1.33,1.33,2.51,white,CERAMIC,PI/2)
      },0,j*tau/20+e*(.81+.64*depart))
    }
    s.put('liftWell',0,0,0,1,1,1,0x433573,TITANIUM,PI/2)
    s.ring(0,16.31,0,18.53,1.16,gold,GOLD,PI/2)
    s.ring(0,18.72,0,12.63,1.14,0xbfff57,LAMP,PI/2)
    for(let i=0;i<8;i++)s.group(0,0,0,()=>{
      s.cut(8.2+11.8*lock,16.73,0,15.44,2.71,7.63,carbon,TITANIUM)
      s.cut(15.1+8.7*lock,18.33,0,4.1,2.1,6.4,0xbfff3a,LAMP)
    },0,i*tau/8)
    const light=0xa2ff7e
    const load=lock*(1-.49*smooth(5.25,6.23,e))
    s.flare(0,18,-9,23,light,.17+.49*load)
    s.illuminate(0,25,-24,143,light,.12*smooth(0,.74,e)+load*.43,.36)
    if(lock>0){
      s.layer(1,()=>s.put('tractor',0,19,0,1,122,1,0xb7ff56,MAT.TRACTOR,0,0,0,lock))
      for(let i=0;i<23;i++){
        const a=mod(hash(i+142)-e*(.43+.39*hash(i+6)),1)
        const az=i*2.41+e*3,r=(10+31*a)*(.31+.63*hash(i))
        s.light(r*cos(az),21+110*a,r*sin(az),.8,2.31,0xd7ff86,lock*1.22*sin(PI*a))
      }
    }
  }

  S.lathe('elbow',[[-4,2.1],[-3.87,3.37],[-3.1,4.41],[-1.9,4],[-.7,4.24],
    [.27,3.71],[1.72,4.13],[2.83,3.46],[4,3.41],[4,1]],12)
  S.form('evaTorso',[[-12,0,5.13,5],[-8,0,9.77,8],[-2,.11,10.27,8.53],
    [5,.31,9.34,8.04],[10,.13,8.23,7.1],[11,0,6.25,5.54]],16,.63,2)
  S.sweep('airline',[[7,-8,6,1.06],[11,-4,4,1.09],[11.5,3,-1,1.1],
    [10,7.1,-6,1.06],[7,7.7,-9,1.04],[4,6,-8,1.12]],7,3)
  function arm(s,e,d,pickup){
    const a=.19+.44*cos(e*2.36+d)
    s.group(9*d,-1,0,()=>{
      s.rod([0,0,0],[0,9,0],4.28,white,SUIT,'drum')
      s.ball(0,.4,0,4.51,4.45,4.51,white,SUIT)
      s.disc(0,4,0,4.45,2,amber,GOLD,PI/2)
      s.group(0,9,0,()=>{
        s.put('elbow',0,0,0,1,1,1,silver,SUIT,PI/2)
        s.rod([0,1,0],[0,8,-1],3.8,white,SUIT,'bell')
        s.disc(0,6,-.72,3.63,2.37,0xdc5a26,CERAMIC,PI/2)
        s.ball(0,9,-1,3.21,3.61,3.11,silver,SUIT)
        s.ball(3*d,9,-1,1.67,2.27,1.81,carbon,MAT.RUBBER,-.41*d)
        for(let j=-1;j<=1;j++)s.ball(j*1.97,11.84,-1,1.22,1.87,1.62,carbon,MAT.RUBBER)
      },-.37,.17,-d*(.91+.44*cos(e*4.18+d))*(1-.67*pickup))
    },-.29,.17*d,-d*(.84+a)*(1-pickup*.82))
  }
  function boot(s,e,d,pickup){
    const swing=.41*sin(d*1.42+3.78*e)*(1-pickup)
    s.group(d*4.37,8.1,1,()=>{
      s.rod([0,0,0],[0,9,0],4.46,white,SUIT,'drum')
      s.disc(0,5,0,4.62,1.47,red,CERAMIC,PI/2)
      s.group(0,9,0,()=>{
        s.put('elbow',0,0,0,1.09,1.09,1,silver,SUIT,PI/2)
        s.rod([0,1,0],[0,9,0],3.97,white,SUIT,'drum')
        s.cut(0,2,-3.27,6.78,5.67,2.14,steel,TITANIUM)
        s.cut(0,9,-1,8.84,7,10,0xe26129,CERAMIC)
        s.cut(0,11,-2.14,9,5,13,white,SUIT)
        s.cut(0,13,-2.41,9.1,2.2,13,carbon,MAT.RUBBER)
        for(let j of [-1,1])s.box(0,14.2,-2.1+j*3,6,1.32,1.8,steel,METAL)
      },.19+.42*cos(3*e+d),0,.26*d-.43*swing)
    },-.28+swing*.84,0,-d*(.34-.28*pickup)+swing*.59)
  }
  function astronaut(s,e,pickup){
    s.put('evaTorso',0,.19,0,1,1,1,white,SUIT,0,0,PI/2)
    s.cut(0,-3,8,21,24,14,steel,TITANIUM)
    s.cut(0,-4,13,17,17,7,white,SUIT)
    s.disc(0,8,0,9.7,3.41,indigo,TITANIUM,PI/2)
    s.cut(0,1,-8,12,10,5,steel,TITANIUM)
    s.cut(0,1,-10.43,9,7.61,2.51,carbon,METAL)
    s.put('lozenge',0,0,-12,4.33,4.33,1.32,amber,GOLD)
    s.box(0,3,-12,6.41,1.21,1,cyan,LAMP)
    for(let d of [-1,1]){
      s.disc(d*9,-2,9,3.9,19.79,silver,TITANIUM,PI/2)
      s.disc(d*9,-1,9,4.14,7.16,amber,CERAMIC,PI/2)
      s.put('airline',0,0,0,d,1,1,indigo,COIL)
      s.disc(d*5.14,7,-7,1.82,3.77,gold,GOLD)
      arm(s,e,d,pickup)
      boot(s,e,d,pickup)
    }
    s.disc(0,-9,0,11.74,4.03,steel,TITANIUM,PI/2)
    s.ring(0,-8,0,11.22,1.24,amber,GOLD,PI/2)
    s.group(0,-17,-.7,()=>{
      s.put('sphere',0,0,0,13.8,12.77,12.63,white,SUIT)
      s.ball(0,.1,-6,12.91,10.7,8.06,carbon,TITANIUM)
      s.put('sphere',0,.1,-7.11,11.97,9.92,8.4,0x9b4016,LENS)
      s.cut(0,-10,-8,11.39,3.64,6.11,silver,TITANIUM)
      s.cut(0,-10,-11,7.4,2.1,1.61,0xffefbb,LAMP,0,0,0,.87)
      for(let d of [-1,1]){
        s.disc(d*12.67,1,0,5.72,4.1,steel,TITANIUM,0,PI/2)
        s.disc(d*14.14,1,0,4.11,2.61,white,CERAMIC,0,PI/2)
        s.dot(d*12.7,3,-4.4,1.24,red,LAMP)
      }
    },-.19-.21*pickup,.29*cos(e*2),.07*cos(e*3.7))
  }
  function rescue(s,w){
    const {egg:e}=w
    if(e<0||e>11.8)return
    const halt=smooth(0,4.6,e),depart=smooth(8.1,11,e)
    const lift=smooth(5,7.2,e),lock=smooth(4,4.7,e)*smooth(8,7.25,e)
    // The projected rim extends past the hull at a screen edge. Leave
    // room for the outboard lamps, even with the camera at the right wall.
    const entry=64*(1-smooth(.08,2.46,e))
    const ux=804-halt*481-578*depart+entry,uy=97+sin(e*2.3)*5-108*depart
    const align=smooth(3.88,5.17,e)
    const px=(815+entry-492*smooth(.7,4.94,e)-ux)*(1-align),py=mix(191+14*sin(e*1.64)-uy,3,lift)
    const size=1.03-.72*lift
    const bank=(-.09*sin(e*2.1)-.27*depart)*(1-.83*lock)
    s.at(ux,uy,128,()=>{
      saucer(s,e,lock,depart)
      if(lift<1){
        const angle=mix(e*1.33,tau+.16*sin(e*4.6),align)
        s.group(px,py,0,()=>astronaut(s,e,lift),.14*cos(e*3.25),.24*sin(e*2.46),angle,size)
        if(lock>0)s.glow(0,20,-12,29,0xcbff68,lock*.16)
      }
    },1,.13+.09*cos(e),0,bank)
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
          ()=>racer(s,t,j===1?0x5c31d3:0x114bf3,j===1?'06':'08'),(.62-.13*j)*launch,.62*sin(t*1.3-j)+.75*bank,.06,.22*cos(.007*u)-.79*bank))
      }
      for(let i=0;i<(low?7:18);i++){
        const u=hash(i+24),size=10+u*u*52,speed=21+size*1.08
        const pull=smooth(.05+u*.95,2.65+u*1.3,e),a=pull*(low?.13:1.07)
        // Lock the wrapping lane at the onset of the pull. A wrapped rock
        // must never reappear halfway down an inward arc.
        const lane=mod(i*279-(t-e*w.motion)*speed,1262)-203
        const dx=lane-e*w.motion*speed-hx,dy=35+218*hash(i+638)+11*sin(i+t*.82)-hy
        const scaleOut=(1-pull)*(1-pull*.34)
        const x=hx+(dx*cos(a)-dy*sin(a))*(1-pull),y=hy+(dy*cos(a)+dx*sin(a))*(1-pull)
        // Keep the clear travel lane for the flagship between the two
        // orbital shells. Shed a feather of ablated dust during capture.
        const z=(u>.47?656-492*(u-.47):1632-717*u)+418*pull
        const r=size*.5*scale*scaleOut
        stone(s,w,x,y,z,i+t*(.64-u*1.36)+a,r,i)
        const streak=sin(PI*pull)
        if(!low&&streak>.02&&r>1&&x> -80&&x<720){
          const tx=(x-hx)+(y-hy)*(1-pull)*1.07,ty=(y-hy)-(x-hx)*(1-pull)*1.07
          const az=Math.atan2(ty,tx)
          s.at(x,y,z+1,()=>{
            for(let h=0;h<5;h++){
              const p=mod(h*.211+t*1.89,1),k=az+(hash(i*9+h)-.5)*.42
              const length=r*(.5+p)+p*streak*33
              const a=length*cos(k),b=length*sin(k)
              s.light(a,b,0,2+8*p,.75,h%2?0xffb234:0xa3cdff,streak*(1-p),k)
              s.glow(a,b,0,4,0xff7423,.47*streak*(1-p))
            }
          })
        }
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
        if(u<10.8)s.at(-278+124*u,180+69*sin(u*.84)-15*j,260+119*j,()=>racer(s,t,[0x0e52de,0xe8ae22,red][j],['07','13','29'][j]),
          .91*k,.52*sin(u*1.4),.1,.36*cos(u*.84))
      }
    }
    rescue(s,w)
  }
})(globalThis.Riot.Sets)
