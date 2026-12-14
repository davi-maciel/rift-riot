// Orbital skies are evaluated along camera rays at the game's display density.
// The galaxy, clouds, night lights and gas belts each move at their own rate.
'use strict'
;((R)=>{
  // Camera at infinity, radii in Schwarzschild units. Build once per page,
  // including when the driver has to restore the GL resources after a loss.
  // Reference for the orbital equation and disk crossing angles, sections
  // 3.2–3.3 of https://ebruneton.github.io/black_hole_shader/paper.pdf
  let rays
  R.lightPaths=()=>{
    if(rays)return rays
    const width=960,height=512,data=new Uint8Array(2*width*height)
    const step=2*Math.PI/(height-1),critical=1.5*Math.sqrt(3)
    const acc=u=>u*(1.5*u-1)
    for(let i=0;i<width;i++){
      // Quadratic spacing puts the extra samples close to the shadow.
      const k=3*i/(width-1)-1,r=1+k*Math.abs(k)
      let u=0,v=1/(critical*Math.max(.001,r))
      for(let j=0;j<height;j++){
        // Two normalized bytes retain precision under bilinear filtering,
        // without an extension for float-texture filtering.
        const index=2*(j*width+i),word=Math.round(u*65535)
        data[index]=word>>8;data[index+1]=word&255
        if(u>=1||j>0&&u===0)continue
        // Fourth-order Runge–Kutta on inverse radius u and du/dφ.
        const a=acc(u),b=acc(u+step*v*.5),v2=v+step*a*.5
        const c=acc(u+step*v2*.5),v3=v+step*b*.5
        const d=acc(u+step*v3),v4=v+step*c
        u=Math.max(0,Math.min(1,u+step*(v+2*v2+2*v3+v4)/6))
        v+=step*(a+2*b+2*c+d)/6
      }
    }
    return rays={width,height,data}
  }
  R.orbitSky=`#version 300 es
    precision highp float;
    in vec2 uv;
    out vec4 color;
    uniform sampler2D galaxy,atlas,mist,storm,passage,paths;
    uniform vec4 clock,cam,home,giant,lens;
    uniform vec3 flight;
    #define time clock.x
    #define progress clock.y
    #define warp clock.z
    #define finale clock.w
    const float TAU=6.283185307;
    float unit(float n){return clamp(n,0.,1.);}
    mat2 turn(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
    float band(float x){return exp2(-abs(x));}
    float dust(vec2 p){return textureLod(mist,p,0.).r;}
    float field(vec2 p){return textureLod(mist,(p+.5)/256.,0.).r;}
    float fbm(vec2 p){
      mat2 rot=mat2(1.61,-1.34,1.34,1.61);
      return .52*field(p)+.27*field(rot*p)+.14*field(rot*rot*p)+.07*field(rot*rot*rot*p);
    }
    vec3 stars(vec2 p){
      vec2 m=p/vec2(952.,476.)+vec2(.135+.043*sin(time*.046)+.000076*cam.x,.074);
      vec3 neb=textureLod(galaxy,m,0.).rgb;
      vec2 uv=(floor((p+vec2(time*3.,time*-.5))*.88)+.5)/256.;
      float grit=textureLod(mist,uv,0.).g;
      return neb*(.97+.03*cos(time*.53))+.60*vec3(.68,.83,1.)*step(.996,grit)*(.72+.28*cos(time*2.+grit*2400.));
    }
    vec3 moon(vec2 p,vec2 center,float radius,vec3 tint,vec3 base){
      vec2 d=(p-center)/radius;
      float l=dot(d,d);
      if(l>1.77)return base;
      float z=sqrt(max(0.,1.-l));
      vec3 n=vec3(d,z);
      vec2 uv=vec2(atan(n.x,n.z)/TAU+.5+time*.007,asin(clamp(n.y,-1.,1.))/3.14159+.5);
      float mineral=fbm(uv*31.)+.21*field(uv*92.);
      float key=unit(dot(n,vec3(.76,-.46,.46)));
      vec3 rock=tint*min(1.32,.28+1.56*mineral)*(.35+.94*key);
      rock+=vec3(.24,.36,.59)*pow(1.-z,3.);
      return mix(rock,base,smoothstep(.96,1.03,l))+tint*.36*band((l-1.)*6.);
    }
    vec3 earth(vec2 p){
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
      float dusk=unit(.64+.0024*(p.x-sun.x));
      vec3 air=mix(vec3(.13,.23,1.),vec3(.97,.20,.47),smoothstep(158.,551.,p.x));
      if(limb>0.){
        col+=vec3(.13,.012,.28)*band(limb*.011);
        float y=limb/32.;
        float curtain=fbm(vec2(71.*angle+time*.36,y*.23-time*.21));
        float peak=field(vec2(angle*116.+time*.2,15.));
        float glow=band(y*1.44)*smoothstep(.45,.8,curtain+.19*peak);
        col+=mix(vec3(.27,.93,.76),vec3(.46,.19,1.),unit(y))*glow*.52;
        col=moon(p,home.zw,18.7,vec3(.67,.64,.92),col);
      }else{
        // Surface distance along the curved visible cap. Only a local sector
        // fills the view so the coastlines retain their texel density.
        float arc=acos(clamp(r/radius,0.,1.));
        vec2 ll=vec2(.49+.96*angle+.054*sin(time*.135),.073+arc*1.27+.014*sin(time*.18));
        vec3 land=textureLod(atlas,ll,.02).rgb;
        float cities=unit((land.r-land.b+.06)*2.2)*unit((land.g-.14)*4.);
        float clouds=smoothstep(.51,.88,min(land.r,land.g)*land.b);
        float high=fbm(vec2(local*53.,arc*73.)+vec2(time*.47,0.));
        float puff=smoothstep(.65,.88,high+clouds*.093);
        vec3 key=mix(vec3(.54,.57,.92),vec3(1.04,.91,.95),dusk);
        col=land*key*(.89+.17*high);
        col+=cities*vec3(.89,.44,.11)*(1.28-dusk);
        col=mix(col,vec3(.82,.86,1.),puff*.47);
        col=mix(col,vec3(.32,.21,.93),.22*band(limb*.039));
        col+=vec3(.94,.28,.09)*dusk*band(limb*.038)*(.5+high);
      }
      col+=air*(.53*band(limb*.054)+.62*band(limb*.22));
      col+=vec3(.67,.93,1.)*band(limb*.86);
      vec2 s=p-sun;
      float l=length(s),rays=length(s*vec2(.112,1.));
      float k=atan(s.y,s.x);
      col=mix(col,vec3(.69,.19,.063),band(l*.014)*.78);
      col+=vec3(1.,.31,.069)*(band(l*.026)*1.06+band(l*.061)*.65);
      col+=vec3(1.,.64,.14)*(.74*band(rays*.39)+1.76*band(l*.081));
      col+=vec3(.98,.94,.76)*(1.-smoothstep(6.,13.,l));
      col+=vec3(.7,.36,.17)*(.43+.32*sin(67.*k+.23*time))*band(l*.049);
      return col;
    }
    vec3 rings(vec2 p){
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
        // ridgelines from a second sample one texel away from the star.
        float shear=.0017*cos(41.*latitude)*sin(time*.54+14.*latitude);
        vec2 tc=vec2(longitude+shear,latitude);
        vec3 a=textureLod(storm,tc,.05).rgb;
        vec3 b=textureLod(storm,tc+vec2(.0011,.0014),.45).rgb;
        float contrast=clamp(a.g-b.g,-.28,.28);
        float key=dot(n,light);
        float day=smoothstep(-.14,.66,key);
        vec3 ambient=vec3(.065,.12,.32);
        col=a*(ambient+day*vec3(.97,.92,.77))+contrast*(.3+.42*day);
        col+=vec3(.43,.29,.094)*pow(unit(key),8.)*a.b;
        // The ring shadow follows the inclination of the plane.
        float shade=smoothstep(.0,.032,q.y-.047)*(1.-smoothstep(.19,.261,q.y));
        col*=1.-shade*(.35+.092*cos(q.y*182.));
        float rim=pow(1.-n.z,2.);
        col+=vec3(.05,.6,.83)*rim;
        col+=vec3(.14,.46,.7)*pow(unit(-key),4.)*a;
        float lightning=pow(max(0.,sin(time*3.+floor(latitude*5.))),12.);
        col+=vec3(.28,.54,.78)*lightning*band(length((tc-vec2(.618,.537))*vec2(1.,1.4))*39.);
      }
      col+=vec3(.24,.96,1.)*(.76*band(abs(r-1.)*113.)+.35*band(abs(r-1.)*18.));
      vec2 plane=vec2(d.x,d.y/opening);
      float rad=length(plane);
      if((r>=1.||plane.y<0.)&&rad>1.18&&rad<2.62){
        float theta=atan(plane.y,plane.x);
        float speed=time*pow(rad,-1.5);
        float x=rad+.00064*field(vec2(rad*140.,theta*16.-speed));
        float lane=field(vec2(x*83.,4.));
        float rock=field(vec2((theta-speed*.045)*113.,x*120.));
        float annulus=smoothstep(1.2,1.46,x)*(1.-smoothstep(2.26,2.6,x));
        float stripes=.48+.28*cos(131.*x)+.24*cos(48.*x+lane);
        float cover=annulus*(.18+.43*stripes+.19*lane+.095*rock);
        cover*=smoothstep(.02,.036,abs(x-1.72))*smoothstep(.034,.058,abs(x-2.11));
        vec3 ice=mix(vec3(.35,.17,.78),vec3(1.03,.73,.9),lane);
        ice+=vec3(.19,.35,.36)*stripes+.12*rock;
        float sparkle=band((rad-1.94)*43.)+.8*band((rad-1.51)*129.);
        float heat=band((x-1.86)*159.)+.96*band((x-2.24)*186.);
        float shadow=unit(smoothstep(.19,1.2,plane.x)*smoothstep(.1,.81,plane.y));
        col=mix(col,ice*(1.-shadow*.68),unit(cover));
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
      return textureLod(mist,(uv+.5)/256.,log2(max(1.,width))).r;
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
      return pow(unit(shape*1.38-.124),2.01)*rings*fade*(1.49-.283*r);
    }
    vec3 singularity(vec2 p){
      float inclination=.138+.009*sin(time*.36);
      float tilt=-.19+.035*cos(time*.22);
      vec2 d=turn(tilt)*(p-lens.xy)/(lens.z*.824);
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
      vec3 col=stars(sky)*vec3(.58,.67,1.);
      col=mix(vec3(.011,.004,.028),col,smoothstep(.998,1.03,r));
      float a=atan(d.y,d.x);
      float noise=fbm(vec2(24.*a-time*2.,r*41.-time*3.));
      float corona=.82+.64*noise+.12*cos(a*9.+time);
      float shear=.94-.21*plane.x;
      float bright=(front*mix(.78,1.43,smoothstep(-.08,.15,d.y))+back*.5)*shear*3.67;
      float inner=band(rim*7.)*.40+band(rim*56.)*.89;
      bright+=inner*corona;
      float warm=band((max(1.,nearR)-1.48)*1.01)*min(1.,front*7.);
      col*=1.-smoothstep(.09,.86,bright)*.89;
      col+=vec3(1.,.246,.025)*bright;
      col+=vec3(.52,.64,.13)*smoothstep(.66,1.59,bright);
      col+=vec3(.5,.64,1.)*smoothstep(1.29,2.01,bright);
      col+=vec3(.54,.071,.057)*warm+vec3(.79,.088,.021)*band((r-1.13)*7.)*noise;
      col+=vec3(.92,.81,.37)*band(rim*149.);
      col+=vec3(.41,.048,.062)*band((d.y-.19)*5.6)*band(abs(d.x)*.28);
      return col;
    }
    vec3 tunnel(vec2 p){
      vec2 v=p-flight.xy;
      float d=length(v);
      float theta=atan(v.y,v.x)/TAU+.5;
      float k=.47*(progress-.48);
      vec2 uv=turn(k)*v/vec2(1034.,517.)+.5;
      vec3 col=textureLod(passage,clamp(uv,vec2(.001),vec2(.999)),0.).rgb*.84;
      // Reconstruct an infinite cylinder from the inverse radial distance.
      float z=42./(d+1.);
      float lane=floor(theta*324.);
      float phase=dust(vec2((lane+.5)/256.,.43));
      float along=fract(z*(1.3+phase)+time*.93+phase*9.);
      float taper=band((fract(theta*324.)-.5)*6.);
      float rays=taper*smoothstep(.62,1.,along)*smoothstep(17.,115.,d);
      float arc=abs(fract(z*.71+2.25*progress)-.5);
      float ring=(band(arc*91.)+.17*band(arc*24.))*smoothstep(14.,76.,d);
      col+=mix(vec3(1.,.14,.83),vec3(.14,.84,1.),phase)*rays;
      col+=vec3(.33,.71,.97)*ring*(.72+.27*cos(12.*TAU*theta+time));
      col+=vec3(.32,.88,1.)*band(d*.021);
      col+=flight.z*vec3(.31,.39,.48)*band((progress-.5)*61.);
      return col;
    }
    void main(){
      vec2 p=uv*vec2(640.,360.);
      vec3 col=vec3(0.);
      if(warp<1.){
        if(progress<.50)col=earth(p);
        else if(finale<1.){
          vec2 offset=p-lens.xy;
          float dist=length(offset),gap=dist-lens.w;
          float width=25.+max(0.,lens.w)*.097;
          float weight=mix(finale,1.-smoothstep(-width,width,gap),flight.z);
          float front=flight.z*smoothstep(0.,48.,lens.w);
          if(weight<1.)col=rings(p+offset/max(dist,1.)*(front*band(gap*.036)*19.));
          if(weight>0.)col=mix(col,singularity(p),weight);
          if(front>0.&&abs(gap)<width*2.){
            float gas=field(vec2(atan(offset.y,offset.x)*41.+time*4.,gap*.51));
            col+=front*vec3(1.,.47,.2)*((.41+gas)*band(gap*.32)+.21*band(gap*.061));
          }
        }else col=singularity(p);
      }
      if(warp>0.)col=mix(col,tunnel(p),warp);
      color=vec4(col,1.);
    }`
})(globalThis.Riot)
