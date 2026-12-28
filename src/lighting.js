// Procedural materials. All surface patterns are derived from coordinates,
// time and a repeatable noise table. The live Ward TV has its own video input.
'use strict'
;((S)=>{
  S.uniforms=`
    precision highp float;
    precision highp sampler2D;
    uniform vec4 clock,cam,windowPx,event,source,illumination,haze,floorLine,players;
    uniform vec3 key,sun,ambient,bounce;
    uniform highp int district;
    uniform sampler2D grain;
    #define time (clock.x)
    #define progress (clock.y)
    #define finale (clock.z)
    #define age (clock.w)
    #define reduced (event.y)
    #define power (event.z)
    #define late (event.w)
    const float PI=3.14159265359,TAU=6.28318530718;
    const vec2 lens=vec2(320.,146.);
    float sat(float x){return clamp(x,0.,1.);}
    vec3 sat(vec3 x){return clamp(x,0.,1.);}
    float sq(float x){return x*x;}
    float bell(float x){return exp2(-abs(x));}
    float ramp(float a,float b,float x){float u=sat((x-a)/(b-a));return u*u*(3.-2.*u);}
    // Sector 09 loses power from the left storefronts into the distance.
    // The far towers restart first. Derive the delay in scene space so
    // signs, their halos and the road reflection share a circuit.
    float wardOutage(vec3 pos){
      if(district!=2||illumination.z<=0.)return 0.;
      float side=sat(.5+(pos.x+.83*cam.x-320.)/(562.*(1.+pos.z/580.)));
      float depth=smoothstep(244.,2100.,pos.z);
      float cut=13.+.62*side+.29*depth;
      float restore=15.93+.6*(1.-depth)+.39*side;
      return illumination.y*ramp(cut,cut+.54,age)*ramp(restore+.69,restore,age);
    }
    float peak(float x){return max(0.,1.-abs(x));}
    vec3 rgb(int hex){return vec3(float((hex>>16)&255),float((hex>>8)&255),float(hex&255))/255.;}
    mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
    float hash(vec2 v){
      vec3 p=fract(v.xyx*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);
      return fract((p.x+p.y)*p.z);
    }
    float n2(vec2 p){return textureLod(grain,(p+.5)/512.,0.).r;}
    vec2 noise2(vec2 p){return textureLod(grain,(p+.5)/512.,0.).rg;}
    float fleck(vec2 p,float lod){return textureLod(grain,(p+.5)/512.,max(0.,lod)).r;}
    mat2 octave=mat2(1.63,-1.31,1.31,1.63);
    float fbm(vec2 p){
      float f=.512*n2(p);p=octave*p+9.87;f+=.26*n2(p);p=octave*p;f+=.132*n2(p);
      p=octave*p;return f+.068*n2(p)+.031*n2(octave*p);
    }
    float f3(vec2 p){return .57*n2(p)+.285*n2(octave*p)+.145*n2(octave*octave*p);}
    #ifndef VERTEX
    float lines(float u,float w){
      float s=max(.0001,fwidth(u)*.52);
      return (1.-smoothstep(w-s,w+s,abs(fract(u+.5)-.5)))*(1.-smoothstep(.25,.56,s));
    }
    #endif
    vec3 halo(vec2 d,vec3 c,float r){
      float m=length(d)/r;
      return c*(.57*bell(4.*m)+.26*bell(m)+.23*bell(d.y/r*55.)*bell(d.x/r*.51));
    }
    float streak(vec2 d,float w,float s){return bell(d.x/w)*bell(d.y/s);}
    float lum(vec3 p){return dot(p,vec3(.28,.57,.15));}
    vec3 palette(float x,vec3 a,vec3 b,vec3 c){
      return mix(mix(a,b,smoothstep(0.,.55,x)),c,smoothstep(.55,1.,x));
    }
    vec2 screen(vec3 q){return lens+(q.xy-lens)/(1.+q.z/580.)+cam.zw;}
  `
  S.fullscreen=`#version 300 es
    out vec2 uv;
    void main(){
      vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(v*2.-1.,0.,1.);
      #ifdef DOME
        gl_Position.z=1.;
      #endif
      uv=vec2(v.x,1.-v.y);
    }`
  S.solidVertex=`#version 300 es
    #define VERTEX
    ${S.uniforms}
    #ifdef LIGHT_CAMERA
    ${S.rigUniforms}
    #endif
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec2 st;
    layout(location=3) in vec4 row0;
    layout(location=4) in vec4 row1;
    layout(location=5) in vec4 row2;
    layout(location=6) in vec4 paint;
    layout(location=7) in vec4 data;
    out vec3 world,N,local;
    out vec2 tex;
    flat out vec4 ink,custom;
    float swim(float x,float phase,float rig){
      float w=clamp((38.-x)/144.,0.,1.);
      return w*w*(rig<1.5?24.:31.)*sin(phase-w*2.78);
    }
    void main(){
      vec3 q=position,n=normal;
      if(data.y>0.&&data.y<1.&&data.z<.5)q+=n*data.y;
      if(data.z>.5&&data.z<3.5){
        float y=swim(q.x,data.w,data.z),d=swim(q.x+.5,data.w,data.z)-swim(q.x-.5,data.w,data.z);
        if(data.z<1.5){q.y+=y;n.x-=d*n.y;}
        else{q.z+=y;n.x-=d*n.z;}
      }
      if(data.z>3.5&&data.z<4.5){
        float w=sat(position.x+.5);
        float k=time*3.+data.w+6.4*q.x;
        float f=time*2.8+data.w+5.*q.x;
        q.z+=w*.27*sin(k);
        q.y+=w*.12*sin(f)+.091*w*w;
        n.x-=n.z*.27*(sin(k)+w*6.4*cos(k));
        n.x-=n.y*(.12*sin(f)+w*(.6*cos(f)+.182));
      }
      if(data.z>4.5&&data.z<5.5){
        float w=sat((abs(position.z)-9.)/30.);
        q.y-=24.*w*w*sin(data.w-1.88*w);
        n.z+=n.y*sign(q.z)*w*(1.6*sin(data.w-1.88*w)-1.504*w*cos(data.w-1.88*w));
      }
      if(data.z>5.5&&data.z<6.5){
        // Each strand has an azimuth about the bell. Send one delayed
        // pulse down each centerline and carry the whole ring with it.
        float id=floor(.5*st.x)-1.,k=sin(data.w);
        float r=1.+.132*k,sy=1.-k*(q.y>0.?.078:.17);
        q.xz*=r;
        n.y*=r;
        if(q.y>0.&&id>=0.){
          float a=(id<10.?id*.1:(id-10.)*.25)*6.283185;
          vec2 radial=vec2(cos(a),sin(a)),tangent=vec2(-radial.y,radial.x);
          float p=data.w-.084*q.y,b=data.w-.118*q.y;
          vec2 current=vec2(.73*sin(p),.39*cos(p))+.42*sin(b)*radial+.22*sin(p+a)*tangent;
          vec2 slope=.084*vec2(.73*cos(p),-.39*sin(p))+.04956*cos(b)*radial+.01848*cos(p+a)*tangent;
          n.y-=.141*dot(n.xz,current-q.y*slope);
          q.xz+=.141*q.y*current;
        }
        n.y/=sy;
        q.y*=sy;
      }
      if(data.z>6.5&&data.z<7.5){
        float u=sat(-q.y),a=data.w-2.14*u,b=data.w-.91*u;
        q.x+=1.72*u*u*sin(a);
        q.z+=.45*u*cos(b);
        n.y+=n.x*1.72*u*(2.*sin(a)-2.14*u*cos(a))+n.z*.45*(cos(b)+.91*u*sin(b));
      }
      if(data.z>7.5&&data.z<8.5){
        float u=sat(q.y*.015),a=data.w*1.43+q.x*.068-u,b=data.w*1.33-u;
        q.z+=u*8.*sin(a);
        q.x+=u*u*9.*cos(b);
        n.x-=n.z*u*.544*cos(a);
        if(q.y*.015<=1.)n.y-=.12*n.z*(sin(a)-u*cos(a))+.135*n.x*u*(2.*cos(b)+u*sin(b));
      }
      if(data.z>8.5&&data.z<9.5){
        float u=sat(q.z/61.),p=data.w-u*1.54;
        q.y+=u*u*9.*sin(p);
        n.z-=n.y*.148*u*(2.*sin(p)-1.54*u*cos(p));
      }
      if(data.z>9.5&&data.z<10.5){
        float u=q.y+.5,a=data.w*2.6+q.x*4.-1.38*u,b=data.w*2.1-u*.92;
        q.z+=u*.16*sin(a);
        q.x+=u*.07*sin(b);
        n.x-=n.z*.64*u*cos(a);
        n.y-=n.z*.16*(sin(a)-1.38*u*cos(a))+.07*n.x*(sin(b)-u*.92*cos(b));
        float c=data.w+q.x*7.6;
        q.y+=u*.033*sin(c);
        n.y/=1.+.033*sin(c);
        n.x-=n.y*u*.2508*cos(c);
      }
      if(data.z>10.5&&data.z<11.5){
        float u=sat(-q.x/32.),du=q.x< -32.||q.x>0.?0.:-.03125;
        float a=data.w*9.+q.x*.24,b=data.w*6.2+q.x*.19;
        q.y+=u*3.6*sin(a);
        q.z+=u*3.1*cos(b);
        n.x-=3.6*n.y*(du*sin(a)+u*.24*cos(a))+3.1*n.z*(du*cos(b)-u*.19*sin(b));
      }
      mat3 basis=transpose(mat3(row0.xyz,row1.xyz,row2.xyz));
      vec3 sc=vec3(length(basis[0]),length(basis[1]),length(basis[2]));
      vec3 location=basis*q+vec3(row0.w,row1.w,row2.w);
      #ifdef LIGHT_CAMERA
      // Spray, glowing gas and water surfaces are translucent to the key.
      bool clear=(paint.a>=20.&&paint.a<=22.)||paint.a==30.;
      gl_Position=clear?vec4(2.,2.,2.,1.):vec4(keySpace(location),1.);
      #else
      world=location;tex=st;local=sc*q;
      // Keep the pitch of planks, deck panels and grates in model units.
      // The camera is part of a deck instance's scale, not its material.
      if(data.z<-.5)local/=floorLine.z;
      N=normalize(basis*(n/max(sc*sc,vec3(.000001)))+vec3(0.,0.,-1e-10));
      float z=1.+location.z/580.;
      vec2 p=(location.xy-lens)+(lens+cam.zw-vec2(320.,180.))*z;
      gl_Position=vec4(p.x/320.,-p.y/180.,.9996*z-.815,z);
      ink=paint;custom=data;
      #endif
    }`
  S.solidFragment=`#version 300 es
    ${S.uniforms}
    uniform sampler2D mirror,wardFeed;
    #ifdef CINEMA
    ${S.rigUniforms}
    ${S.photometry}
    ${S.planeLight}
    #endif
    in vec3 world,N,local;
    in vec2 tex;
    flat in vec4 ink,custom;
    layout(location=0) out vec4 color;
    #ifdef CINEMA
    layout(location=1) out vec4 properties;
    #endif
    vec3 reflection(vec2 p,float d){
      return textureLod(mirror,vec2(clamp(p.x/640.,0.,1.),1.-clamp(p.y/360.,0.,1.)),d).rgb*1.66667;
    }
    float gap(vec2 v,vec2 w){return max(lines(v.x,w.x),lines(v.y,w.y));}
    vec3 windows(vec2 q,vec3 base,float h,float id,float neon){
      vec2 cell=floor(q),mid=fract(q);
      float a=hash(cell+id),b=hash(cell.yx*2.7+id);
      float floorLight=smoothstep(.11,.21,mid.y)*(1.-smoothstep(.77,.86,mid.y));
      float lit=smoothstep(.12,.21,mid.x)*(1.-smoothstep(.8,.92,mid.x))*floorLight;
      float busy=step(.18+.29*hash(vec2(id,cell.y)),a);
      vec3 bulb=mix(vec3(.43,.78,1.),vec3(1.,.82,.48),step(.64,b));
      if(district==2)bulb=mix(vec3(.15,.95,1.),vec3(1.,.19,.55),step(.72,b));
      float shimmer=.92+.08*sin(1.3*time+6.*b);
      float powerLevel=1.-.95*wardOutage(world);
      if(district==0){
        float start=.1+.59*hash(cell.yx+id*17.);
        neon=.39+.61*smoothstep(start,start+.21,progress);
      }
      vec3 unlit=base*(.39+.33*(1.-mid.y))+.31*sun*(.3+.7*b)*h;
      vec3 lights=mix(unlit,bulb*shimmer*(.58+a*.85),busy*powerLevel*neon);
      return mix(base*(.74+.19*floorLight+.11*mid.x),lights,lit);
    }
    // Three attract modes on the market's curved tubes. Each has its
    // own clock. Stay readable at street scale with broad shapes.
    vec3 attract(vec2 uv,float id){
      vec2 p=uv*2.-1.;
      float t=time+id*1.35,game=mod(id,3.);
      vec3 aqua=vec3(.08,.96,1.),rose=vec3(1.,.09,.38),sunny=vec3(1.,.81,.16);
      vec3 b=vec3(.048,.061,.21);
      if(game<1.){
        // A banked sunset race with a scrolling center line.
        float s=sin(t*2.);
        p.y+=.13*s*p.x;
        float sun=length((p-vec2(.21*s,-.39))*vec2(1.31,1.));
        b+=rose*smoothstep(-1.,.07,p.y);
        b+=sunny*(1.-smoothstep(.45,.51,sun));
        if(p.y>0.){
          float x=abs(p.x-.34*s*sq(1.-p.y)),line=x-.15-p.y*.88;
          b=mix(vec3(.13,.07,.31),aqua*.69,smoothstep(0.,.12,line));
          b+=rose*bell(22.*line)+sunny*bell(17.*x)*smoothstep(.0,.32,p.y)*step(.5,fract(1./(.1+p.y)+3.*t));
          vec2 car=abs(p-vec2(-.27*s,.57));
          if(max(car.x-.31-.1*step(.52,p.y),car.y-.19)<0.)b=rose;
          b+=sunny*bell(13.*length(car-vec2(.25,.046)));
        }
      }else if(game<2.){
        // Slalom between rocks, firing at the next ring.
        vec2 stars=p-vec2(.11*t,t*1.2),cell=stars*3.9;
        b+=aqua*.58*bell(6.*length(fract(cell)-.5))*hash(floor(cell));
        float target=length((p-vec2(.54*cos(t*2.),-.42))*vec2(1.29,1.));
        b+=rose*bell(14.*(target-.29))+sunny*bell(6.*target);
        vec2 ship=p-vec2(.45*sin(t*2.),.53);
        float wing=abs(ship.x)-.19-.61*ship.y;
        b+=aqua*(1.-smoothstep(-.02,.04,max(wing,abs(ship.y)-.29)));
        b+=sunny*bell(17.*ship.x)*bell(8.*(ship.y+fract(t*3.)*1.3+.2));
      }else{
        // The shop cat on the opposite side of the road.
        p.y+=.084*sin(t*4.);
        p.x=abs(p.x);
        float face=length(p*vec2(1.24,1.))-.68;
        float ear=max(abs(p.x-.44+.23*(p.y+.72))-.12-.32*(p.y+.63),abs(p.y+.49)-.35);
        b+=rose*(1.-smoothstep(-.04,.03,min(face,ear)));
        b+=sunny*bell(17.*(p.y+.08+.11*cos((p.x-.23)*16.)))*bell((p.x-.23)*6.);
        b+=sunny*bell(12.*length((p-vec2(.015,.19))*vec2(.83,1.)));
        b+=aqua*bell(14.*(length(p-vec2(.64,.49+.21*sin(5.*t)))-.18));
      }
      float edge=dot(p,p);
      b*=1.09-.17*edge+.058*cos(uv.y*116.);
      return b+vec3(.24,.21,.42)*bell(7.*(uv.x+.65*uv.y-.31));
    }
    vec3 liquid(vec2 p,vec3 pigment,float h,int k){
      vec2 a=vec2((p.x-320.)/(1.+h*.004),h*2.5+124.);
      float u=time*(district==0?.72:1.12);
      vec2 position=a*vec2(.054,.18);
      float wave=.55*n2(position+vec2(u*1.2,-u))+.3*n2(position*1.87+vec2(-u,u))+.15*n2(position*3.85-u);
      float band=sin(a.y*.3-time*1.6+wave*6.28);
      vec2 offset=vec2((wave-.5)*14.,(wave-.5)*(7.+h*.39)+band*2.);
      float height=custom.x;
      vec3 reflected=reflection(vec2(p.x,height-h*1.36)+offset,.2+abs(wave-.5)*3.);
      float strength=smoothstep(.45,.81,wave+.05*band);
      if(k==21){
        float path=bell((p.x-source.x+offset.x*3.)/(18.+h*.38));
        float glitter=pow(sat(wave+.21+.16*band),8.);
        vec3 lamp=reflection(vec2(p.x+offset.x*.41,height-h*1.95)+offset,.45+1.39*wave);
        vec3 canal=mix(pigment,mix(reflected,lamp,.38),.72-.12*sat(h*.011));
        canal+=mix(vec3(.084,.29,.44),vec3(.96,.57,.21),progress)*glitter*.6;
        canal+=vec3(.56,.89,1.)*path*(.19+.94*strength)*(1.-progress);
        return canal+vec3(.08,.22,.27)*bell(.55*h);
      }
      float x=abs(p.x-source.x+offset.x*3.);
      float trail=bell(x/(19.+h*.39))*(.07+1.22*strength);
      float spark=pow(sat(.82*wave+.22+.12*band),13.);
      vec3 base=mix(pigment,reflected,.65-.19*sat(h*.014));
      base+=sun*(spark*.7+trail)+vec3(.21,.38,.55)*spark;
      base+=vec3(.20,.4,.52)*bell(h*.65)*(.45+.5*wave);
      return base;
    }
    void main(){
      vec3 normal=normalize(N);
      vec3 ray=normalize(world-vec3(lens,-580.));
      if(dot(normal,ray)>0.)normal=-normal;
      vec3 v=-ray;
      int kind=int(ink.a+.5);
      vec3 base=ink.rgb;
      vec2 p=vec2(gl_FragCoord.x,windowPx.y-gl_FragCoord.y)*vec2(640.,360.)/windowPx.xy;
      vec3 weights=abs(normal);
      vec2 plane=weights.y>.64?local.xz:(weights.x>.69?local.zy:local.xy);
      float id=custom.x;
      bool deck=custom.z<-.5;
      float materialZ=deck?world.z/floorLine.z:world.z;
      float size=1.+materialZ/580.;
      float detailScale=sat(1.4-.14*size);
      float ndv=sat(dot(v,normal)),rim=sq(1.-ndv);
      vec3 light=normalize(key);
      float facing=dot(normal,light);
      float wrap=sat(.47+.53*facing);
      float diffuse=mix(pow(wrap,1.5),smoothstep(.37,.53,wrap),.22);
      float hemi=.5-.5*normal.y;
      float metal=0.,gloss=0.,emission=0.;
      vec3 lit=vec3(0.);
      float backLight=smoothstep(.22,.8,dot(-normal,light));
      vec3 vLight=(.28+.52*hemi)*ambient+sun*(.76*diffuse+.054*hemi)+bounce*(1.-hemi)*.48;
      vec3 env=reflect(ray,normal);
      float graininess=0.;
      if(kind==1||kind==2||kind==15||kind==18||kind==23||kind==31){
        metal=kind==2?.77:.61;gloss=.7;
        graininess=.09;
        if(kind==2){base*=vec3(1.12,1.04,.87);gloss=.94;}
        if(kind==15){metal=.57;gloss=.91;lit+=base*(.13+rim*.59);}
        if(kind==18){
          base*=1.-.26*lines(tex.x*48.,.13);
          lit+=base*pow(sat(.5+.5*sin(70.*tex.x-time*7.+id)),4.)*.69;
        }
        if(kind==23){
          vec2 cell=plane/max(size,1.)/vec2(14.,6.);
          cell.x+=.33*floor(cell.y);
          vec2 a=fract(cell);
          float l=gap(cell,vec2(.029,.054));
          float k=hash(floor(cell));
          base*=.67+.38*k-.32*l+.09*gap(cell+.06,vec2(.028,.055));
          base+=vec3(.09,.076,.052)*step(.79,k)*lines(a.x*4.,.17);
          base*=1.-.43*ramp(.55,.94,tex.x);
          metal=.49;gloss=.59;graininess=.19;
        }
        if(kind==31){gloss=.87;metal=.63;lit+=base*(.36+rim*.76+pow(sat(.5+.5*cos(time*2.+tex.x*11.)),6.));}
      }else if(kind==3){
        emission=id==0.?1.38:id;
      }else if(kind==4){
        metal=.94;gloss=.92;
        float sheen=pow(sat(.5+.5*cos(8.*env.y+3.*env.x)),12.);
        lit+=base*(.43+rim*.8)+sun*(.13+.38*sheen)*hemi;
      }else if(kind==5||kind==29){
        float vein=f3(plane*vec2(.025,.42)+vec2(id,.26*n2(plane*.11)));
        base*=.76+.35*vein+.09*cos(vein*36.+plane.y*1.2);
        if(kind==29)base*=1.-.34*lines(plane.y/13.,.033);
        gloss=.29;graininess=.07;
      }else if(kind==6||kind==7||kind==14){
        vec2 qp=(local.xy+vec2(.63,.84)*local.z)/max(1.,size);
        float n=fbm(qp*.081+id),cracks=n2(qp*1.07+n*1.47);
        base*=.66+.6*n+.15*cracks;
        if(kind==6){
          float moss=smoothstep(.47,.78,n-.25*normal.y+.13*cracks);
          if(district==3||district==4||district==1)base=mix(base,base*vec3(.5,.94,.52),moss*.74);
          if(district==3)base*=.79;
          base*=.82+.18*smoothstep(.002,.04,abs(n-.46));
          if(district==7){
            base*=.54+.41*cracks+.28*n;
            base+=vec3(.032,.067,.131)*moss;
            base*=.81+.19*smoothstep(.0,.061,abs(n-.56));
            metal=.05;gloss=.27;
          }
        }
        if(kind==7){
          float flecks=smoothstep(.38,.86,cracks);
          base*=.75+.47*flecks;
          lit+=base*(backLight*.27+.13+.17*flecks);
        }
        if(kind==14){
          vec2 tile=plane/vec2(27.,12.);tile.x+=.5*mod(floor(tile.y),2.);
          base*=1.-.38*gap(tile,vec2(.02,.052));
          base*=.78+.33*hash(floor(tile));
        }
        graininess=.14;
      }else if(kind==8||kind==16||kind==17||kind==24){
        vec2 q=plane;
        if(kind==8||kind==16){
          vec2 scale=kind==8?vec2(47.,32.):vec2(102.,55.);
          vec2 cells=q/scale;
          float seam=gap(cells,vec2(.007,.018));
          float line=gap(cells-vec2(.011,.03),vec2(.005,.01));
          float wear=fbm(q*.096);
          base*=.65+.21*hash(floor(cells))+.31*wear;
          base*=1.+.24*line-.67*seam;
          if(kind==16){
            vec2 v=abs(fract(cells)-.5)*scale;
            float chamfer=v.x+v.y;
            base*=1.-.32*lines(chamfer/85.+.132,.005);
            float bolt=length(v-vec2(44.,21.));
            base+=vec3(.23)*bell((bolt-1.2)*4.)-vec3(.15)*bell(bolt*1.15);
            base*=1.-.21*lines(q.y*.16,.09);
          }
          metal=kind==16?.52:.15;gloss=.55;
        }
        if(kind==17){
          vec2 v=plane*vec2(.226,.206);
          float ribs=gap(v,vec2(.096,.077));
          base*=.28+.71*ribs;
          metal=.44;gloss=.48;
        }
        if(kind==24){
          float stripe=step(0.,sin(q.x*.28+q.y*.31+id));
          base=mix(vec3(.046,.046,.10),base,stripe);metal=.33;gloss=.3;
        }
        graininess=.11;
      }else if(kind==9||kind==28){
        vec2 cells=plane/(kind==9?vec2(7.3,9.5)*size:vec2(5.3,6.1)*max(size*.83,1.));
        if(hemi>.33&&hemi<.67)base=windows(cells,base,.4+.4*normal.x,id,district==0?.39+.61*progress:1.);
        emission=.95;
        lit+=ambient*hemi*.09;
      }else if(kind==10||kind==11){
        vec2 uv=tex*vec2(42.,16.);
        vec2 u=fract(uv+vec2(.5*mod(floor(uv.y),2.),0.))-.5;
        float scale=exp(-17.*sq(length(u*vec2(1.,.66))-.45));
        if(kind==10){
          base*=.86+.15*scale+.09*sin(uv.x+uv.y*2.);
          lit+=vec3(.08,.23,.19)*scale*hemi;
        }else{
          float s=n2(vec2(local.x*.24,local.z*.24)+local.y*.05);
          base=mix(base,vec3(.8,.93,.91),smoothstep(.44,.64,normal.y+.17*s));
          base=mix(base,vec3(.68,.94,1.),smoothstep(.794,.88,s)*.74);
          lit+=vec3(.055,.19,.23)*pow(sat(.31+.48*hemi+.21*s),3.);
          if(district==4){
            lit+=vec3(.31,.59,1.)*bell((normal.y-.13+.08*sin(local.x*.15))*21.);
            vec2 q=tex*vec2(31.,11.);
            vec2 speck=fract(q)-.5+.38*(noise2(floor(q))-.5);
            float lightSpot=1.-smoothstep(.086,.29,length(speck));
            lit+=vec3(.47,.68,.99)*lightSpot*smoothstep(.09,.51,s)*ramp(.34,.69,hemi);
          }else if(district==5){
            vec2 q=vec2(tex.x*26.,tex.y*15.);
            vec2 speck=fract(q)-.5+.23*(noise2(floor(q))-.5);
            float spot=1.-smoothstep(.08,.23,length(speck));
            lit+=vec3(.67,.91,.85)*spot*ramp(.26,.61,hemi);
            lit+=vec3(.21,.37,.39)*lines(tex.y*15.,.029)*hemi;
          }
        }
        metal=.18;gloss=.49;
      }else if(kind==32||kind==34||kind==35){
        // Pigment is bound to the UVs. The caustics move across the
        // animal, while the chromatophores stay with it as it swims.
        vec2 uv=tex*(kind==35?vec2(46.,13.):vec2(27.,34.));
        vec2 warp=noise2(uv*.28+id)-.5;
        uv+=warp*1.3;
        float spots=n2(uv*.42+id),mottling=n2(uv+2.*spots);
        vec2 seed=floor(uv),cell=fract(uv)-.5+.5*(noise2(seed)-.5);
        float pore=pow(sat(1.-length(cell)*3.8),2.)*smoothstep(.2,.78,hash(seed+3.));
        float band=sin(6.283185*tex.y);
        vec3 edge=vec3(.14,.57,.76);
        if(kind==32){
          float back=sat(.5-.5*cos(6.283185*tex.y));
          float flank=sin(tex.x*21.+band*.8+id)*.12+.41;
          float veil=smoothstep(.56,.92,spots+flank*.26);
          base=mix(base*vec3(1.56,.82,.86),base*vec3(.48,.71,1.21),back);
          base+=vec3(.21,.058,.12)*veil;
          lit+=vec3(.28,.61,.84)*pore*veil*hemi*.52;
          lit+=vec3(.04,.034,.068)*sin(4.6*uv.x+spots*2.1)*hemi*veil;
        }else{
          // The lighter ventral band rolls with the sockets of the cups.
          float belly=kind==35?cos(tex.y*6.283185):normal.y-.3;
          float border=belly+.12*(spots-.5);
          float bloom=smoothstep(.62,.89,spots)*.64+.26*mottling;
          base=mix(base*vec3(.62,.67,.86),base*vec3(1.31,1.,1.04),bloom);
          base=mix(base,vec3(.98,.45,.58),smoothstep(.52,.72,border)*.87);
          lit+=vec3(.76,.31,.26)*bell((border-.58)*26.)*.41;
          lit+=vec3(.28,.09,.072)*smoothstep(.52,.74,border);
          if(kind==35){
            float wave=cos(6.283185*tex.y+.34*sin(12.*tex.x+id));
            float pulse=pow(sat(.5+.5*cos(time*2.1-12.*tex.x+id)),5.);
            lit+=vec3(.17,.49,.67)*bell((wave+.23)*16.)*(.38+.47*pulse);
          }
          lit+=vec3(.23,.52,.91)*pore*smoothstep(.39,.71,spots);
          lit+=vec3(.09,.048,.22)*bloom;
          if(kind==34&&id==3.){
            float lip=bell((tex.y-.065)*32.);
            base*=.48+.52*smoothstep(.019,.06,tex.y);
            lit+=vec3(.31,.09,.16)*lip;
          }
        }
        base*=.88+.21*mottling+.27*pore;
        lit+=base*.19+edge*(.19*hemi+.68*rim)*(.55+.45*spots);
        metal=.16;gloss=.62;
      }else if(kind==33){
        float rays=abs(fract(tex.x*max(id,4.)+.5)-.5);
        float g=1.-smoothstep(.015,.14,rays);
        float fin=ramp(.13,1.,tex.y);
        base*=.51+.28*fin+.18*g+.19*n2(tex*vec2(41.,6.));
        lit+=base*(.29+fin*.69+rim*.47);
        lit+=mix(base,vec3(1.,.67,.48),.32)*(.33*g+.54*bell((tex.y-.94)*12.));
        gloss=.47;
      }else if(kind==36&&district==3){
        // The guardian's enamel dish and the brass iris use separate
        // coordinates. Center the engraved rings on the moving pupil.
        float r,angle;
        if(custom.y>1.){
          float u=tex.x*2.-1.;
          vec2 delta=vec2(24.*u-id,(12.2*tex.y-5.3)*(1.-u*u)-2.5*u-1.);
          r=length(delta);
          angle=atan(delta.y,delta.x);
        }else{
          r=length(local.xy)/2.31;
          angle=tex.x*TAU;
        }
        float fiber=f3(vec2(angle*29.+.17*r,r*.17));
        float ring=lines(.43*r,.08);
        float shine=bell(.163*max(0.,r-4.));
        vec3 brass=mix(vec3(.24,.054,.016),vec3(1.,.55,.08),shine);
        lit+=brass*(.26+1.22*shine)*(.64+.68*fiber-.52*ring);
        lit+=vec3(1.,.73,.25)*bell((r-3.83)*2.8);
        lit*=.63+.65*(custom.y>1.?custom.y-1.:id);
        base*=.21;gloss=.35;emission=.9;
      }else if(kind==36){
        // Polar iris fibers, limbal ring and a dimmer upper lid.
        float angle=tex.x*6.283185,radius=tex.y;
        float fiber=n2(vec2(tex.x*102.+radius*1.4,radius*4.));
        float ring=smoothstep(.14,.32,radius)*(1.-smoothstep(.74,.96,radius));
        float value=(.36+.64*ring)*(.49+.65*fiber+.18*sin(angle*53.));
        lit+=base*(.17+value*(.96+.52*sin(angle)))+vec3(.85,.51,.13)*bell((radius-.38)*18.);
        base*=.5;emission=.41;gloss=.67;
      }else if(kind==37){
        float root=smoothstep(.51,.96,tex.x);
        base=mix(base,base*vec3(.83,.46,.32),root*.74);
        lit+=base*(.31+.27*rim+.29*(1.-root));
        gloss=.69;
      }else if(kind==38){
        float edge=pow(tex.y,6.);
        float veins=pow(.5+.5*cos(50.26548*tex.x),12.);
        float blossom=bell((tex.y-.39-.09*cos(25.13274*tex.x))*22.);
        lit+=base*(.37+.52*rim+.35*veins+.25*edge+.57*blossom);
        lit+=vec3(.37,.31,.62)*(rim+veins*.52+edge+.7*blossom);
        base*=.73;emission=.23;gloss=.7;
      }else if(kind==39){
        float roll=bell((tex.y-.48)*6.);
        base=mix(base,vec3(.29,.032,.18),smoothstep(.62,.93,tex.y));
        lit+=vec3(.77,.37,.23)*roll+vec3(.23,.047,.071)*(1.-tex.y);
        gloss=.56;
      }else if(kind==40){
        // Irregular pearl constellations on the shark's dark dorsal skin.
        // Wings have a coarser pattern at the root and no body stripes.
        float flank=id==0.?cos(tex.y*TAU):-.4;
        vec2 grid=tex*(id==0.?vec2(25.,14.):vec2(id*6.,6.));
        grid.x+=.34*floor(grid.y)+.31*sin(grid.y*2.3);
        vec2 jitter=noise2(floor(grid))-.5;
        vec2 o=fract(grid)-.5+.46*jitter;
        float spot=1.-smoothstep(.095,.172,length(o)*(1.+.52*jitter.x));
        float tiny=bell(length(o-vec2(.26,.22))*22.);
        float milk=ramp(.15,.31,flank+.05*sin(32.*tex.x));
        base=mix(base*vec3(.8,1.14,1.23),vec3(.79,.93,.89),milk);
        float bars=pow(.5+.5*cos(tex.x*93.+sin(tex.y*6.)*4.),21.);
        base*=.76+.26*n2(grid*.78)+.17*bars;
        lit+=vec3(.49,.84,.95)*(spot*.77+tiny*.63+.091*bars)*(1.-milk);
        lit+=vec3(.13,.27,.36)*(.36+rim*2.+hemi*.25);
        metal=.19;gloss=.48;
      }else if(kind==41){
        float u=tex.x-.057*cos(tex.y*TAU);
        float stripe=1.-ramp(.054,.081,min(abs(u-.37),abs(u-.72)));
        float scale=.064*cos(tex.x*56.+sin(tex.y*TAU*13.));
        base=mix(base*(.95+scale),vec3(.032,.058,.14),stripe);
        lit+=base*(.27+.34*hemi)+vec3(.11,.26,.34)*rim;gloss=.37;
      }else if(kind==42){
        vec2 p=tex*vec2(18.,13.);
        float wing=abs(tex.x*2.-1.);
        float flash=bell((wing-.39+.17*cos(tex.y*TAU))*32.);
        float white=smoothstep(.31,.51,normal.y);
        float spot=bell(length(fract(p)-.5+.51*(noise2(floor(p))-.5))*11.);
        base=mix(base,vec3(.72,.94,.95),white);
        lit+=vec3(.39,.85,.91)*(spot*.84+.72*flash+.33*rim);
        gloss=.47;
      }else if(kind==43){
        // Riveted hulls use their own longitudinal coordinates, so a
        // rolled hull keeps its panel lines and painted waterline.
        float keel=cos(tex.y*TAU);
        vec2 panels=tex*vec2(max(7.,id),10.);
        panels.x+=.23*mod(floor(panels.y),2.);
        vec2 d=abs(fract(panels)-.5);
        float joint=gap(panels,vec2(.016,.019));
        float nail=bell(length((d-.405)*vec2(1.,1.5))*39.);
        float variation=hash(floor(panels));
        base*=.94+.12*variation-.49*joint+.11*gap(panels+.023,vec2(.022,.024));
        base=mix(base,vec3(.22,.14,.18),.54*ramp(.38,.44,keel));
        base=mix(base,vec3(.95,.8,.62),.62*(1.-ramp(.028,.044,abs(keel-.373))));
        lit+=base*(.062+.41*nail);graininess=.12;metal=.39;gloss=.72;
      }else if(kind==44){
        float swatch=smoothstep(.71,.74,tex.x)-smoothstep(.89,.92,tex.x);
        base=mix(base,vec3(1.,.73,.18),swatch);
        metal=.58;gloss=.7;lit+=base*.13;
      }else if(kind==45){
        vec2 q=plane/max(1.,size);
        float scratch=n2(q*vec2(.21,1.21));
        float ageMark=n2(q*.33+id);
        base*=.81+.25*ageMark+.16*scratch;
        base=mix(base,vec3(.1,.48,.42),.39*smoothstep(.72,.94,ageMark)*(.82-.54*hemi));
        lit+=base*.13;graininess=.17;metal=.7;gloss=.73;
      }else if(kind==46){
        float wire=tex.x*6.+local.z*.24+time*19.;
        float thread=pow(.5+.5*sin(wire*TAU),.38);
        base*=.47+.72*thread;
        metal=.36;gloss=.74*thread;
      }else if(kind==47){
        float body=1.-step(.5,id),u=tex.x,a=tex.y*TAU,h=cos(a);
        vec2 q=tex*mix(vec2(9.,7.),vec2(39.,28.),body);
        vec2 st=q+1.57*noise2(q*.19)+vec2(.52*sin(7.*a-2.6*u),.63*cos(18.*u-a));
        float field=f3(st*.43);
        float contour=h-.06*sin(25.*u)-.14*(field-.5);
        vec2 jitter=noise2(floor(st))-.5;
        float star=bell(length(fract(st)-.5+.73*jitter)*(12.+8.*jitter.x))*(.51+.79*jitter.y);
        float blaze=smoothstep(.72,.88,cos(a))*smoothstep(.31,.94,u);
        float milk=mix(blaze,ramp(.13,.32,contour),body);
        base*=.74+.55*field;
        base=mix(base,vec3(.8,.89,.95)*(.84+.19*field),milk);
        float band=bell((contour+.16)*34.)+.61*bell((contour+.31)*42.);
        float dash=pow(.5+.5*sin(u*73.-a*3.),8.);
        vec3 ice=vec3(.25,.72,1.);
        lit+=ice*mix(.085+.4*blaze,band*(.77+.67*dash),body);
        lit+=vec3(.69,.81,1.)*star*(.3+1.81*field)*(1.-milk);
        lit+=ice*(.3*rim+.115*hemi)+base*.14;
        metal=.19;gloss=.57;
      }else if(kind==48){
        float panel=tex.y*16.;
        float gore=sin(fract(panel)*PI);
        vec2 stitch=vec2(tex.x*84.,panel);
        float stripe=1.-ramp(.8,.93,abs(mod(panel+.9,4.)-1.));
        if(id<.5)base=mix(base,vec3(.82,.08,.062),stripe);
        base*=.73+.26*gore-.12*lines(stitch.y,.017);
        base*=1.-.2*gap(stitch,vec2(.1,.044));
        lit+=base*(.17+.37*backLight);gloss=.29;graininess=.17;
      }else if(kind==49){
        float u=tex.x;
        float band=ramp(.67,.69,u)-ramp(.83,.85,u);
        float join=lines(10.*u,.028);
        base=mix(base,vec3(1.,.91,.66),band);
        base*=.94+.06*sin(10.*PI*u)-.21*join;
        lit+=base*(.22+backLight*.24);gloss=.49;metal=.19;
      }else if(kind==50){
        vec2 uv=tex;
        float rimBand=ramp(.34,.35,abs(uv.y-.5));
        float seam=gap(vec2(uv.x*6.,uv.y),vec2(.019,.027));
        float hem=lines(uv.y-.13,.024)+lines(uv.y-.87,.024);
        float star=bell((abs(uv.x-.5)+abs(uv.y-.5)*.66-.182)*49.);
        base=mix(base,base*vec3(.41,.47,.74),rimBand);
        base*=1.-.37*seam;
        lit+=base*(.36+.26*backLight+.19*rim)+vec3(.55,.69,.78)*(hem+.73*star);
        graininess=.16;
      }else if(kind==51){
        vec2 q=tex*vec2(32.,11.);
        float rib=lines(q.x*.5,.034);
        float scallop=lines(q.y+.29*cos(q.x*TAU),.047);
        float verdigris=f3(q*.63);
        base=base*(.89+.23*verdigris-.24*scallop);
        base=mix(base,vec3(.94,.58,.23),rib*.52);
        lit+=base*(.26+.05*verdigris)+vec3(.29,.15,.05)*rib;
        metal=.58;gloss=.6;graininess=.086;
      }else if(kind==52||kind==53){
        vec2 uv=tex*vec2(13.,31.);
        float tuft=n2(uv*vec2(.31,1.7)+.28*sin(uv.y*3.));
        float hair=sin(tex.y*TAU*42.+2.1*tuft);
        base*=.87+.16*tuft+.041*hair;
        if(kind==53){
          float fringe=tex.x+.066*tuft+.006*hair+.041*cos(6.*TAU*tex.y);
          float fire=smoothstep(.66,.79,fringe);
          float sash=ramp(.57,.586,fringe)-ramp(.625,.649,fringe);
          vec3 tint=id<.5?vec3(.38,.68,1.):id<1.5?vec3(.67,.47,1.):vec3(.31,.9,1.);
          base=mix(base,tint,fire*.73);
          base=mix(base,vec3(.89,.14,.16),.89*sash);
          lit+=fire*tint*(.31+.41*rim);
        }
        lit+=base*(.16+.075*tuft)+vec3(.14,.17,.29)*rim;
        gloss=.17;
      }else if(kind==54||kind==55){
        bool carp=kind==54;
        vec2 scale=carp?vec2(28.,19.):vec2(52.,15.);
        vec2 st=tex*scale;
        st.x+=.5*mod(floor(st.y),2.);
        vec2 o=fract(st)-.5;
        float lip=bell((o.x-.29+.73*o.y*o.y)*31.);
        float plate=hash(floor(st));
        if(carp){
          // Three distinct koi colorways, embedded beneath the scales.
          float spot=f3(tex*vec2(6.4,7.4)+id*2.14);
          float lacquer=ramp(.502,.565,spot);
          base=mix(vec3(1.,.86,.64),base,lacquer);
          base=mix(base,vec3(.16,.09,.23),smoothstep(.67,.73,spot)*.91);
          lit+=base*(.29+.23*rim);
        }else{
          float bottom=id>0.?-sin(tex.y*TAU):.2;
          float scaleBand=lines(tex.x*45.,.06);
          base=mix(base,vec3(1.,.66,.21)*(.95-.27*scaleBand),ramp(.33,.51,bottom));
          lit+=base*.25+vec3(.12,.47,.45)*rim;
          lit+=vec3(.67,.29,.07)*bell((bottom-.4)*26.);
        }
        base*=.8+.29*plate+.081*o.x;
        lit+=mix(base,vec3(.94,.82,.59),.37)*lip*(.2+.23*hemi);
        metal=.28;gloss=.62;
      }else if(kind==56){
        float slat=lines(tex.x*18.,.052);
        float shade=lines(tex.y*9.,.061);
        float inner=pow(max(0.,sin(PI*tex.y)),.69);
        base*=.72+.22*inner-.23*slat-.33*shade;
        lit+=mix(base,vec3(1.,.76,.23),.34)*(.1+.52*inner)*(.87+.13*sin(time*3.+id));
        emission=.75;
      }else if(kind==57){
        vec2 uv=tex*vec2(19.,9.);
        uv.x+=.51*floor(uv.y);
        vec2 p=fract(uv)-.5+.22*(noise2(floor(uv))-.5);
        float n=hash(floor(uv)+id);
        float petal=length(p)+.089*cos(5.*atan(p.y,p.x));
        float shade=1.-ramp(.3,.42,petal);
        base*=.54+.36*n+.14*hemi+.23*shade;
        lit+=base*(.19+rim*.22+.15*shade)+vec3(.28,.11,.04)*bell(length(p)*14.);
        gloss=.09;
      }else if(kind==58){
        vec2 grid=tex*vec2(31.,7.);
        float arc=sin(PI*fract(grid.x));
        float seam=lines(grid.y,.067);
        base*=.61+.48*arc-.34*seam;
        lit+=vec3(.06,.081,.13)*arc*hemi;
        metal=.28;gloss=.62;
      }else if(kind==59||kind==60){
        // Cut basalt with wet moss in the pores and gold-veined turquoise.
        // Stay in the stone's own frame as it rolls out of the lake.
        bool guardian=district==3&&id>=900.;
        vec3 stone=local/(guardian?custom.y:size);
        vec2 xy=(local.xy+local.z*vec2(.52,.74))/(guardian?custom.y:size);
        float a=fbm(xy*.096+id),b=n2(xy*.94+id+1.6*a);
        if(guardian){
          // A second projection breaks up streaks along the angled jaw.
          // Keep both fields in model units through the entire neck turn.
          vec2 plane=stone.yz+stone.x*vec2(.71,-.48);
          a=mix(a,f3(plane*.086+id),.38);
          b=mix(b,n2(plane*.78+id),.46);
        }
        float vein=abs(a-.53+.023*b);
        float etch=1.-smoothstep(.001,.025,vein);
        float wet=.13+.65*ramp(.51,.66,a+.23*b);
        base*=.61+.49*a+.29*b;
        if(kind==59){
          if(guardian){
            vec2 wash=vec2(stone.x+.63*stone.z,stone.y+.11*stone.z);
            float runoff=f3(wash*vec2(.34,.076)+id);
            float pit=n2((stone.xz+.31*stone.y)*1.74+id);
            float stain=.42*runoff+.32*b+.26*pit;
            float scale=ramp(.59,.74,stain);
            base=mix(base,vec3(.91,.33,.068)*(.57+.79*pit),scale*.93);
            lit+=scale*vec3(.19,.055,.006);
            base*=.84+.32*pit;
          }
          float moss=ramp(.58,.78,a+.16*b+.17*hemi);
          base=mix(base,vec3(.12,.25,.053)*(.6+b),moss*.72);
          base*=1.-etch*.44;
          lit+=base*(.071+.14*hemi);
          metal=.12;gloss=.24+.45*wet;
        }else{
          base=mix(base,vec3(.99,.64,.19),etch*.68);
          metal=.59;gloss=.82;
          lit+=base*(.14+.38*b+.23*rim);
        }
      }else if(kind==61){
        float v=abs(tex.y-.5)*2.;
        float spine=1.-smoothstep(.02,.091,v);
        float ribs=lines(tex.x*16.-v*.73,.097);
        float cloud=f3(tex*vec2(13.,5.)+id);
        base*=.54+.52*cloud+.34*tex.x+.32*spine+.21*ribs;
        lit+=base*(.16+.48*backLight)+vec3(.073,.084,.016)*spine;
        gloss=.33;
      }else if(kind==62){
        float shaft=abs(cos(TAU*tex.y));
        float barbs=lines(13.*tex.x-shaft*2.3,.154);
        base*=.64+.27*tex.x+.16*barbs+.32*bell(shaft*21.);
        lit+=base*(.24+.31*backLight+.17*rim);
        gloss=.32;
      }else if(kind==63){
        // Internal glints on individual facets, with darker edges so the
        // crown and the large floating crystal survive their own bloom.
        float gleam=pow(sat(dot(normalize(vec3(.54,-.72,-.41)),normal)),11.);
        float edge=pow(1.-ndv,1.4);
        float planeLight=.54+.36*sin(normal.x*7.+normal.y*3.+2.2*time);
        lit+=base*(.16+.36*planeLight+.49*edge)+vec3(.64,.84,.69)*gleam;
        base*=.41+.4*planeLight;
        metal=.48;gloss=.86;
      }else if(kind==64||kind==65){
        vec2 q=local.xy/size;
        if(kind==65){
          // The rising waist line follows the roof and the folded return
          // at the tip of the cab, even when the rear unit faces backwards.
          q/=abs(id);
          float nose=ramp(64.,129.,q.x);
          float y=q.y-9.2*nose;
          vec3 pin=id<0.?vec3(.56,.84,.98):vec3(1.,.67,.17);
          float band=(1.-smoothstep(8.8,9.5,abs(y+1.5)))*(1.-nose);
          base=mix(base,base*vec3(.19,.21,.32),band*.83);
          float line=abs(y-10.+6.5*nose);
          base=mix(base,pin,1.-smoothstep(1.5,2.1,line));
          base=mix(base,pin,.89*(1.-smoothstep(.42,.92,abs(y+12.4))));
          base*=.78+.32*hemi+.22*bell((y+9.)*.43);
        }
        vec3 strip=mix(sun,vec3(.26,.64,1.),.46);
        float band=bell((env.y+.17)*13.)+.24*bell((env.y+.24)*78.);
        float grain=n2(plane*1.52+id);
        base*=.92+.13*grain;
        metal=.52;gloss=.96;
        lit+=.15*base+.21*strip*band+.084*rim;
      }else if(kind==66){
        float pane=1.-ramp(.29,.5,abs(tex.x-.5));
        float cabin=.64+.21*tex.y+.12*pane;
        float gleam=bell((tex.x-.41-.23*tex.y)*28.);
        lit+=base*cabin+vec3(.33,.23,.13)*gleam;
        lit+=.13*vec3(.72,.88,1.)*n2(vec2(id,1.));
        base*=.39;metal=.14;gloss=.62;
      }else if(kind==67){
        vec2 flag=abs((tex-vec2(.29,.5))*vec2(1.65,1.));
        float insignia=ramp(.27,.25,flag.x+flag.y*.81);
        float stripe=1.-ramp(.034,.075,abs(flag.y-.386));
        base=mix(base,vec3(1.,.79,.43),max(insignia,stripe));
        base*=.84+.24*f3(tex*vec2(43.,22.));
        lit+=base*(.28+.32*backLight);
      }else if(kind==68){
        float channel=lines(tex.x*23.+.5-3.*abs(tex.y-.53),.09);
        float road=smoothstep(.18,.45,tex.y)*ramp(.87,.65,tex.y);
        base*=.69+.58*n2(tex*vec2(46.,9.))-.49*channel*road;
        gloss=.13+.39*road-.08*channel;
        lit+=vec3(.044,.057,.078)*rim;
      }else if(kind==69){
        // Coloured glints in wet, curved glazing move with the vehicle.
        float side=env.x+.1*env.y+(world.x+cam.x*.83-320.)*.0016;
        float specular=bell(fract(side*4.)*7.)+.45*bell((env.y+.4)*13.);
        float tint=.5+.5*sin(17.*side);
        vec3 city=mix(vec3(.076,.45,1.),vec3(1.,.043,.43),tint);
        float outage=wardOutage(world);
        lit+=city*(.11+.37*specular+.14*rim)*(1.-outage);
        base*=.54+.26*hemi;
        gloss=.97;metal=.41;
      }else if(kind==70){
        // Cut velvet. Highlights run across the nap, with a woven damask
        // motif on the side drapes. UVs are sewn into each pleat.
        vec2 q=tex*vec2(7.,17.);
        float nap=sin(tex.x*TAU*117.)*sin(tex.y*TAU*242.);
        float curl=cos(q.x*TAU)+cos(q.y*PI)*.57;
        float leaf=bell(abs(curl-.08)*20.);
        base*=.79+.16*leaf+.047*nap;
        lit+=base*(.24+.46*rim+.06*hemi)+vec3(.09,.008,.044)*leaf;
        gloss=.08;graininess=.26;
      }else if(kind==71){
        // Book-matched marble. The fine veins travel with the barge.
        vec2 q=plane/max(.7,size);
        float vein=fbm(q*.038+id);
        float warp=f3(vec2(q.x*.026,q.y*.064)+vein*.81);
        float fissure=bell((warp+.2*vein-.62)*61.);
        float seam=bell((warp+.12*vein-.47)*111.);
        base=base*(.78+.28*vein+.28*warp-.25*fissure);
        base+=vec3(.17,.18,.28)*fissure+.08*seam;
        lit+=.094*base;
        metal=.15;gloss=.34;graininess=.08;
      }else if(kind==72){
        // A cast of warm and cool stained glass, with dark lead lines.
        vec2 g=tex*vec2(2.,5.);
        float lead=gap(g,vec2(.038,.035));
        float pane=n2(floor(g)+id);
        float pulse=.92+.08*cos(id+time*.73);
        float stripe=.76+.26*ramp(.06,.9,tex.y);
        base*=mix(.64,1.11,pane)*pulse*stripe;
        base=mix(base,vec3(.047,.026,.083),lead*.87);
        emission=1.06;gloss=.53;
      }else if(kind==73){
        // The eye and fine herringbone barbules use feather coordinates,
        // so a train can be folded in depth and still read as one surface.
        float x=tex.x*2.-1.,v=tex.y;
        float edge=abs(x);
        float hue=.48+.32*sin(.17*id+7.*ndv+12.*v+time*.83)+.2*rim;
        float spine=bell(x*36.);
        float barb=.49+.51*cos(v*352.-edge*31.-3.*sin(9.*v));
        float veins=.56+.44*cos(v*143.+x*1.1-edge*9.);
        float ir=clamp(hue+barb*.14,0.,1.);
        base=mix(base*.62,rgb(0x00ceae),ir*.83);
        base*=.5+.26*barb+.28*veins+.24*rim;
        base=mix(base,rgb(0xf4ae35),spine*.76);
        float band=ramp(.87,.99,edge);
        lit+=vec3(.04,.54,.52)*(.23*rim+.19*barb+.28*band);
        if(id<62.){
          vec2 at=vec2(x*1.04,(v-.823)*7.7);
          at.x*=1.+.14*at.y;
          float r=length(at);
          float plume=ramp(.96,.87,r);
          float pupil=length(at+vec2(0.,-.046));
          vec3 iris=mix(rgb(0x091746),rgb(0x3946eb),ramp(.19,.55,pupil));
          iris=mix(iris,rgb(0x08f5ed),ramp(.47,.52,r));
          iris=mix(iris,rgb(0x08637b),ramp(.59,.64,r));
          iris=mix(iris,rgb(0xf9a92a),ramp(.68,.74,r));
          iris=mix(iris,rgb(0x904621),ramp(.79,.93,r));
          base=mix(base,iris*(.91+.21*barb),plume);
          float shine=bell((v-.64-.27*sin(time*1.03+id*.2))*18.);
          lit+=vec3(.19,.32,1.)*.39*plume+vec3(.96,.67,.31)*bell((r-.74)*33.)*(.32+.5*shine);
          lit+=vec3(.07,.65,.65)*bell((r-.54)*35.);
          lit+=shine*vec3(.12,.27,.21)*(.27+plume);
        }
        metal=.38;gloss=.77;
      }else if(kind==74){
        // Fire-gilded fittings with fine chased beads and warm recesses.
        vec2 q=plane/max(.7,size);
        float n=f3(.31*q+id);
        float border=lines(abs(.63*q.x+.28*q.y),.066);
        float bead=pow(sat(sin(q.y*2.6+q.x*.91)),6.);
        base*=.77+.29*n+.12*border+.13*bead;
        lit+=base*(.18+.32*rim+.081*bead);
        metal=.62;gloss=.59;graininess=.13;
      }else if(kind==75){
        vec2 q=plane/max(.7,size);
        float d=length(q),a=atan(q.y,q.x);
        float line=bell((d-42.-13.*sin(a*12.+time*.33))*2.);
        float lattice=lines(.46*d+.59*sin(20.*a),.038);
        float night=f3(q*.036+time*.014);
        base*=.54+.73*night;
        lit+=vec3(.049,.096,.16)*(night+.63*lattice);
        lit+=vec3(.45,.24,.11)*(.51*line+.41*lattice)*smoothstep(16.,83.,d);
        gloss=.47;metal=.45;
      }else if(kind==76||kind==80){
        // Pale composite panels and rolled titanium. Hard edge highlights
        // run with the skin, fine scores run across the reflected light.
        vec2 q=plane/max(size,1.);
        vec2 sheet=q/vec2(17.,7.4)+id;
        sheet.x+=.37*floor(sheet.y);
        float joint=gap(sheet,vec2(.012,.029));
        float bevel=gap(sheet+.044,vec2(.009,.018));
        float brushed=n2(q*vec2(.21,2.4));
        float panel=hash(floor(sheet));
        float iridescence=.5+.5*sin(3.7*env.y+env.z*9.+3.*rim+brushed*.32);
        bool hard=kind==80;
        base*=.81+.21*panel+.13*brushed+.19*bevel-(hard?.39:.23)*joint;
        base+=vec3(.09,.047,.11)*iridescence*(.47+.5*hemi);
        metal=hard?.83:.38;gloss=hard?.88:.75;graininess=hard?.14:.052;
        lit+=base*(hard?.081:.17)+vec3(.06,.21,.37)*rim;
      }else if(kind==77){
        // A row of field coils passes charge from one cell to the next.
        float u=tex.x,v=tex.y;
        float wave=.5+.5*cos(TAU*(id/10.+.31*v+.05*u)-5.2*time);
        float split=lines(v*7.,.049);
        float side=lines(u,.17);
        base=mix(base,vec3(.22,.87,1.),.59*pow(wave,4.));
        base*=.84+.32*wave-.26*split+.25*side;
        emission=.88+.29*wave+.51*illumination.y;
        lit+=vec3(.71,.81,.98)*bell((u-.61)*19.)*(.76+.54*wave);
        metal=.74;gloss=.94;
      }else if(kind==78){
        vec2 tile=tex*vec2(4.,9.);
        vec2 edge=abs(fract(tile)-.5);
        float join=gap(tile,vec2(.037,.032));
        float trace=lines(tile.x*3.,.042);
        float clip=ramp(.88,.95,edge.x+edge.y);
        float f=.5+.5*cos(env.y*12.+env.x*6.);
        base*=.73+hash(floor(tile)+id)*.42;
        base=mix(base,vec3(.025,.034,.11),clip);
        base+=vec3(.21,.31,.39)*join+vec3(.11,.15,.31)*trace;
        metal=.76;gloss=.96;lit+=base*(.41+.51*f)+vec3(.09,.08,.19)*f;
      }else if(kind==79){
        // A curved optical coating. The cool sky and warm horizon
        // stay in the same frame as the key when a canopy rolls.
        vec3 d=env;
        float horizon=d.y-.24*d.x+.07;
        float sunspot=pow(sat(dot(d,light)),33.);
        float band=bell((horizon+.25)*12.)+.41*bell((horizon-.29)*19.);
        float cloud=f3(11.*d.xy+5.*d.z+vec2(time*.45,0.));
        base*=.43+.61*cloud+.64*smoothstep(-.83,.33,-horizon);
        lit+=vec3(.71,.41,.62)*bell(horizon*36.)+vec3(.44,.71,1.)*band;
        lit+=base*(.46+.47*smoothstep(.47,.68,cloud))+.71*sun*sunspot;
        lit+=vec3(.12,.34,.48)*rim;
        if(id==9.){
          vec2 q=vec2(tex.x,-cos(TAU*tex.y));
          float helmet=length((q-vec2(.44,.36))*vec2(8.2,2.6));
          float shield=ramp(.29,.31,q.y)-ramp(.54,.62,q.y);
          float seat=1.-ramp(.29,.32,q.x-.046*q.y);
          base=mix(base,vec3(.031,.045,.13),.72*seat);
          base=mix(base,mix(vec3(.09,.24,.44),vec3(.19,.12,.16),shield),.91*(1.-ramp(.9,1.,helmet)));
          lit+=vec3(.25,.49,.71)*bell((helmet-1.)*21.)*ramp(.17,.53,q.y);
          lit+=vec3(.52,.27,.08)*bell((q.x-.54+.09*q.y)*64.)*shield;
          lit+=vec3(.019,.54,.52)*bell(abs(q.x-.73+.039*q.y)*43.)*ramp(.86,.23,q.y);
        }
        metal=.67;gloss=1.;
      }else if(kind==81){
        float u=tex.x;
        float flare=.5+.5*cos(21.*u+4.*time+id);
        float core=smoothstep(.27,.91,u);
        float f=sin(35.*u-time*11.+id+.74*sin(tex.y*TAU*5.));
        base=mix(base,vec3(.72,.96,1.),core*.86+.11*f);
        lit+=base*(.53+.71*flare+.31*f)+vec3(.43,.57,.74)*core;
        emission=.48+.71*core;
      }else if(kind==82){
        // A vein stays locked to the material even as the body spirals
        // into the well and vanishes. Both masks come from the cut mesh.
        vec3 d=local/max(.0001,custom.y-1.);
        vec2 q=d.xy+vec2(.81,.47)*d.z;
        float bed=fbm(q*8.17+id+noise2(4.*d.zy));
        float patina=f3(19.*d.xz+7.*d.y+id+bed);
        float ridge=bell((bed+.27*patina-.61)*37.);
        float vein=bell((patina+.35*bed-.54)*97.);
        float ash=tex.x,sill=tex.y;
        float dust=n2(q*129.);
        float lightSide=sat(.81*dot(normal,light)+.56);
        base*=.42+.81*bed+.32*patina+.14*dust-.31*ridge;
        base*=1.-.61*ash+.26*sill;
        float ore=ramp(.47,.71,patina)*(.41*vein+.39*ridge);
        base=mix(base,vec3(.49,.74,.83),ore);
        lit+=base*(.057+.21*lightSide+.11*sill);
        lit+=mix(vec3(.11,.47,.78),vec3(.77,.22,.073),finale)*(sill*.083+rim*(.12+.62*lightSide));
        metal=.14+.33*ore;gloss=.29+.33*ore;graininess=.23;
      }else if(kind==83){
        float groove=lines(tex.y*8.,.066);
        float weave=n2(plane*1.37);
        float fold=sin(11.*tex.y+3.2*sin(tex.x*TAU*3.));
        base*=.85+.24*weave+.051*fold-.09*groove;
        lit+=base*.22+vec3(.11,.22,.3)*rim;
        gloss=.31;graininess=.14;
      }else if(kind==84){
        float u=tex.x,c=cos(TAU*tex.y)*.5+.5;
        float slash=u-.23*c;
        float line=lines(7.*u+.42*c,.024);
        float gold=smoothstep(.51,.524,slash)-smoothstep(.58,.59,slash);
        float band=smoothstep(.613,.62,slash)-smoothstep(.71,.72,slash);
        base*=.88+.19*n2(plane*.73)-.32*line;
        base=mix(base,vec3(.95,.97,1.),max(band,smoothstep(.87,.88,c)));
        base=mix(base,vec3(1.,.54,.065),max(gold,smoothstep(.93,.94,u)));
        lit+=base*.18;
        metal=.44;gloss=.73;graininess=.09;
      }else if(kind==85){
        vec2 q=tex*vec2(41.,9.);
        float seam=gap(q*vec2(.33,.5),vec2(.051,.06));
        float d=f3(q+.72*noise2(q));
        float crinkle=bell(abs(d-.51)*17.);
        base*=.54+.51*d+.58*crinkle-.22*seam;
        metal=.84;gloss=.97;
        lit+=base*(.31*crinkle+.21)+vec3(.27,.14,.05)*rim;
      }else if(kind==12){
        float ribs=lines(local.x*.27,.053);
        float gutter=lines(local.y*.37,.086);
        base*=.83+.29*ribs-.33*gutter;
        metal=.26;gloss=.38;
      }else if(kind==13){
        base*=.81+.33*f3(plane*2.);gloss=.16;
      }else if(kind==88){
        base=attract(tex,id)*(1.-.94*wardOutage(world));
        gloss=.84;emission=1.18;
      }else if(kind==27&&id==1.){
        // Preserve the broadcast pixel grid in a close-up, then blend
        // across texel boundaries as the camera pulls away from the TV.
        vec2 dim=vec2(textureSize(wardFeed,0));
        vec2 st=tex*dim,d=fract(st)-.5,aa=clamp(fwidth(st),.04,1.);
        vec2 snapped=floor(st)+.5+sign(d)*max(vec2(0.),.5-(.5-abs(d))/aa);
        base=textureLod(wardFeed,snapped/dim,0.).rgb;
        base*=1.-(.04+.04*cos(st.y*TAU))*(1.-aa.y);
        base+=vec3(.035,.042,.064)*bell(12.*(tex.x+.36*tex.y-.29));
        emission=1.04;
      }else if(kind==19||kind==27){
        float w=.96+.04*sin(p.y*2.+time*4.);
        base*=w*(1.-.8*wardOutage(world));
        if(kind==27)base*=.89+.10*cos((tex.x+tex.y)*24.-time*2.1);
        emission=1.15;
      }else if(kind==20||kind==21){
        vec3 water=liquid(p,base,max(0.,p.y-id),kind);
        #ifdef CINEMA
        if(kind==20){
          float vis=sunlightAt(world,normal);
          water*=.79+.21*vis;
        }
        properties=kind==20?receiver(normal,.33,.77):vec4(0.);
        #endif
        color=vec4(water*.6,1.);return;
      }else if(kind==22||kind==30){
        float flow=3.73*sqrt(max(.0,tex.y));
        float bend=.21*sin(tex.x*32.+id)+.072*sin(8.*tex.x+flow*7.-time*5.3);
        vec2 q=vec2(tex.x*13.+bend+id,flow-.9*time);
        float v=n2(q*vec2(1.,.69));
        vec2 f=q*vec2(3.4,1.86)+vec2(.3*v,-time*1.2);
        float veil=n2(f);
        float col=v+.29*veil+.14*fbm(f*1.6);
        float lace=lines(q.x*1.66+.54*veil,.114);
        base*=.54+col*.54+.13*lace;
        emission=kind==22?.94:1.22;
        float mist=.36*bell(tex.y*36.)+.55*pow(tex.y,5.);
        lit+=vec3(.56,.57,.62)*(smoothstep(.67,1.14,col)+mist);
        lit+=vec3(.34,.5,.57)*(smoothstep(.74,.91,veil)*v+.26*lace*veil);
      }else if(kind==25||kind==26){
        metal=.33;gloss=.34;emission=.33;
      }
      if(graininess>0.)base*=1.+graininess*(fleck(plane*.89,log2(max(size*.29,1.)))-.5);
      float glossAngle=max(0.,dot(light,env));
      vec3 spec=sun*(.17*pow(glossAngle,6.)+.85*pow(glossAngle,53.))*gloss;
      vec3 reflected=mix(bounce,ambient,smoothstep(-.28,.4,-env.y));
      reflected+=sun*.38*bell((env.y+.18)*14.);
      reflected+=vec3(.27,.51,.64)*bell((env.y-.31)*27.);
      #ifdef CINEMA
      lit+=keyLighting(world,normal,v,base,metal,gloss,emission,vLight,spec);
      #endif
      vec3 col=base*mix(vLight+vec3(.06),vec3(max(1.,emission)),sat(emission))+lit;
      col+=metal*(reflected*(.13+.53*rim)*mix(vec3(1.),base,.62)+base*.064)+spec;
      col+=sun*rim*(.25+.4*metal)*sat(.46+.54*dot(light,normal))*(1.-sat(emission));
      if(district==5){
        vec2 w=(world.xy+world.z*.19)/size;
        vec2 a=noise2(w*.049+time*.15);
        float ripple=abs(f3(.058*w+1.21*a+vec2(.18*time,-.13*time))-.52);
        col+=vec3(.13,.43,.65)*bell(ripple*69.)*(.29+hemi*.72)*(1.-progress*.74);
        col+=base*vec3(0.,.2,.32)*rim;
      }
      if(district==6){
        float shafts=sq(sat(.5+.5*cos(world.x*.019+time*.54+world.y*.006)));
        vec3 fill=mix(vec3(.18,.51,.92),vec3(1.,.36,.12),progress);
        col+=fill*(rim*.14+.064*shafts)*(.63+.61*metal);
        col+=vec3(.04,.38,.47)*finale*rim*rim;
      }
      if(district==2){
        float flick=.6+.31*cos(3.*time+.021*world.x);
        col+=(.19*rim+metal*.11)*mix(vec3(1.,.16,.45),vec3(.08,.88,1.),flick)*(1.-illumination.z);
      }
      // The visible plane has its own roughness, streaks and edge glints.
      if(windowPx.w>.5&&(materialZ<150.||district==2&&kind==8)&&world.y>floorLine.y-cam.w-10.*(deck?floorLine.z:1.)&&normal.y<-.64){
        float y=p.y-floorLine.y;
        // Undo the appropriate camera transform for each surface. A puddle
        // stays on its slab while the reflected lights move across it.
        float materialX=deck?320.+(world.x-floorLine.x+cam.z)/floorLine.z:world.x+.83*cam.x;
        vec2 surface=vec2(materialX,materialZ);
        vec2 warp=vec2(n2(surface*.14)-.5,fbm(surface*.07)-.5);
        float clear=illumination.w;
        vec3 ref=reflection(vec2(p.x,249.-5.4*abs(y+27.))+warp*vec2(5.,18.),1.65);
        if(district==2){
          float puddle=f3(surface*vec2(.018,.13));
          vec2 point=vec2(p.x,203.-1.18*(y+94.))+warp*vec2(6.,28.)+vec2(0.,12.)*puddle;
          ref=reflection(point,.56+1.49*puddle);
          ref+=.17*reflection(point+vec2(0.,31.),2.42);
          clear*=(.49+.49*puddle)*mix(.98,.5,smoothstep(190.,920.,materialZ));
        }
        col=mix(col,ref,sat(clear*(.48+warp.y*.28+.22*rim)));
        col+=clear*vec3(.24,.17,.27)*bell((y+22.)*.18);
        col+=clear*vec3(.24,.67,.9)*sq(bell((p.x-source.x)*.014))*(.66+warp.x*.51)*(1.-illumination.z)*(district==2?.29:1.);
        #ifdef CINEMA
        if(deck&&materialZ<145.)col=floorLight(col,world,p,warp,clear);
        #endif
      }
      if(district==2&&kind!=19)col*=1.-.52*mix(illumination.z,wardOutage(world),smoothstep(160.,410.,world.z));
      #ifdef CINEMA
      if(search.w>.0&&world.z<459.){
        vec3 beam=sweepLight(world);
        float top=sat(.24-.86*normal.y);
        col+=beam*(.14+.47*top+.29*gloss)*(.25+.72*base);
        if(normal.y<-.76)col+=beam*(.07+.13*n2(world.xz*.15));
      }
      #endif
      float fog=(1.-exp(-max(world.z-112.,0.)*haze.w));
      fog*=1.-.3*sat(emission);
      if(kind==75)fog*=.83-.41*ramp(.25,.82,tex.y);
      col=mix(col,haze.rgb,fog);
      #ifdef CINEMA
      float respond=(1.-.91*sat(emission))*(1.-fog);
      properties=receiver(normal,(.09+.79*lum(base)+.055*metal)*respond,gloss*respond);
      #endif
      color=vec4(.6*max(vec3(0.),col),1.);
    }`
})(globalThis.Riot.Sets)

;((S)=>{
  S.particleFragment=`#version 300 es
    ${S.uniforms}
    in vec3 world,N,local;
    in vec2 tex;
    flat in vec4 ink,custom;
    out vec4 color;
    void main(){
      vec2 q=tex*2.-1.;
      float m=dot(q,q),r=sqrt(m);
      int shape=int(ink.a+.5);
      float amount=custom.x,d=custom.y;
      if(district==2)amount*=1.-.81*mix(illumination.z,wardOutage(world),smoothstep(160.,410.,world.z));
      float f=0.,a=0.;
      vec3 base=ink.rgb;
      if(shape==86||shape==87){
        // These are curved surfaces in the transparent pass. Depth from
        // the solid pass masks the cabin and both sides of the hatch.
        vec3 n=normalize(N),ray=normalize(world-vec3(lens,-580.));
        float facing=-dot(ray,n);
        if(facing<0.){
          if(shape==86)discard;
          // Occluded by the suit, the far wall cuts glare from the star
          // or disk behind it without muting the astronaut's silhouette.
          float f=amount*(1.-smoothstep(.65,1.,tex.y))*smoothstep(.0,.26,-facing);
          color=vec4(.014*f,.074*f,.067*f,.56*f);
          return;
        }
        float rim=sq(1.-facing);
        if(shape==86){
          vec3 r=reflect(ray,n);
          float horizon=r.y+.34*r.x-.13;
          float band=bell(horizon*21.)+.44*bell((horizon+.16)*35.);
          float glint=smoothstep(.86,.97,dot(r,normalize(vec3(-.84,-.65,.16))));
          float streak=bell((r.x-.52+.41*r.y)*23.)*smoothstep(.27,.92,-r.y);
          float specular=band*.39+glint+streak*.72;
          float a=.16+rim*.66+specular*.34;
          vec3 c=base*(.12+rim*.91)+vec3(.71,.99,1.)*specular;
          color=vec4(.6*c*amount,sat(a*amount));
        }else{
          float u=tex.x,v=tex.y;
          float veil=n2(vec2(u*92.,v*3.+time*2.84));
          float line=lines(u*27.+v*1.3+time*.27,.045);
          float travel=fract(5.*v+time*.88+.11*sin(5.*TAU*u-time*2.1));
          float ring=bell((travel-.5)*27.);
          float fade=(1.-smoothstep(.55,1.,v))*(.42+.58*sq(1.-v));
          float energy=.16+rim*.54+line*.21+.27*veil+.56*ring;
          color=vec4(.47*base*energy*fade*amount,sat((.25+.17*rim)*fade*amount));
        }
        return;
      }
      if(shape==0){
        f=exp2(-8.2*m)*.68+.42*exp2(-44.*m)+.15*exp2(-2.7*m);
      }else if(shape==1){
        f=bell((r-.82)*24.)*.79+.08*(1.-sat(m));
        f+=1.25*bell(length(q+vec2(.41,.53))*12.);
        f+=.35*bell(length(q-vec2(.32,.6))*3.);
        a=sat(1.-m)*.09;
      }else if(shape==2){
        float u=tex.y;
        f=exp2(-5.*sq(q.x/(.067+u)))*(.09+1.19*sq(1.-u));
        f*=.78+.33*n2(vec2(q.x*3.4,d+u*1.2-time*.28));
      }else if(shape==3||shape==8||shape==9){
        vec2 p=q*2.6+d;
        vec2 v=noise2(p*.67+time*.17);
        float n=fbm(p+v*.78-vec2(.12*time,time*.34));
        float fade=(1.-smoothstep(.4,1.,r));
        f=smoothstep(.08,.95,n+.36-.59*r)*fade;
        base*=.59+.65*n-.17*q.y;
        a=shape==3?f*.93:shape==9?f*.72:.0;
      }else if(shape==4){
        f=bell(q.x*58.)*bell(q.y*2.4)+bell(q.y*58.)*bell(q.x*2.4)+bell(r*6.);
      }else if(shape==5){
        float k=1.-smoothstep(.67,1.,length(vec2(q.x,q.y+.23*sin(q.x*3.4+d))));
        f=k*(1.-.49*q.y);a=k;
      }else if(shape==6){
        f=bell((r-.79)*31.)*(.44+.38*cos(4.*q.y));
      }else if(shape==7){
        float u=tex.y;
        float dis=.33*(f3(q*vec2(1.,2.)+vec2(d,time*3.))-.5);
        float flame=sat(1.-abs((q.x+dis*2.)/(.03+u*.81)))*u*2.4;
        base=mix(base,vec3(1.,1.,.66),sat(flame-1.));
        f=flame*smoothstep(.0,.32,1.-u);
      }else if(shape==10){
        float angle=atan(q.y,q.x);
        f=bell((r-.79)*14.)*(.8+.27*cos(angle*22.-time*6.));
      }else if(shape==11){
        f=smoothstep(.01,.20,tex.y)*smoothstep(.01,.23,1.-tex.y)*bell(3.*q.x);
        f*=.72+.49*n2(q*vec2(12.,1.)+time*.28);
      }else if(shape==12){
        f=(1.-smoothstep(.13,.9,r))*.92;
        a=f;
      }else if(shape==13){
        float lane=r*15.-11.;
        base=.54+.46*cos(5.71*lane+vec3(0.,2.08,4.18));
        f=smoothstep(.0,.13,lane)*smoothstep(.0,.21,1.-lane)*.61;
        a=f*.5;
      }
      float edge=1.-smoothstep(.91,1.05,max(abs(q.x),abs(q.y)));
      color=vec4(.6*base*f*amount*edge,sat(a*amount*edge));
    }`
  S.lightBands=`
    vec3 gatherGlow(vec2 v,out float localLight){
      vec3 a=textureLod(scatter,v,1.15).rgb*1.666667;
      vec3 b=textureLod(scatter,v,2.7).rgb*1.666667;
      vec3 c=textureLod(scatter,v,4.3).rgb*1.666667;
      localLight=lum(a);
      return max(a-.64,vec3(0.))*.15+max(b-.51,vec3(0.))*.21+max(c-.36,vec3(0.))*.18;
    }
  `
  // Resolve at drawing-buffer density. The half-resolution pyramid supplies
  // broad light scatter and the depth texture supplies local contact shading.
  S.finish=`#version 300 es
    ${S.uniforms}
    in vec2 uv;
    out vec4 color;
    uniform sampler2D image,depthMap,scatter;
    ${S.lightBands}
    #ifdef CINEMA
    ${S.rigUniforms}
    ${S.grading}
    #endif
    vec3 sampleC(vec2 v){return texture(image,v).rgb*1.666667;}
    float depthC(vec2 v){return textureLod(depthMap,v,0.).r;}
    float occ(float q,float z){
      float d=z-q;
      return smoothstep(.0006,.005,d)*(1.-smoothstep(.009,.067,d));
    }
    void main(){
      vec2 v=vec2(uv.x,1.-uv.y),px=1./windowPx.xy;
      vec3 col=sampleC(v);
      float z=depthC(v),l=lum(col);
      // Smooth edges of silhouettes, fine grating and thin antennae.
      vec3 a=sampleC(v+vec2(-1.,-1.)*px),b=sampleC(v+vec2(1.,-1.)*px);
      vec3 c=sampleC(v+vec2(-1.,1.)*px),d=sampleC(v+px);
      #ifdef CINEMA
      // Reuse the silhouette samples for a restrained detail boost before
      // enlarging the scene. Never sharpen across fighting pixels.
      vec3 detail=clamp((col-.25*(a+b+c+d))*.21,-.047,.047);
      #endif
      float A=lum(a),B=lum(b),C=lum(c),D=lum(d);
      float lo=min(l,min(min(A,B),min(C,D))),hi=max(l,max(max(A,B),max(C,D)));
      if(hi-lo>max(.042,.115*hi)){
        vec2 dir=vec2(C+D-A-B,A+C-B-D);
        float scale=1./(min(abs(dir.x),abs(dir.y))+.024*(A+B+C+D)+.0039);
        dir=clamp(dir*scale,vec2(-5.),vec2(5.))*px;
        vec3 tap=.5*(sampleC(v-dir*.1667)+sampleC(v+dir*.1667));
        vec3 wide=.5*tap+.25*(sampleC(v-.5*dir)+sampleC(v+.5*dir));
        float w=lum(wide);
        col=mix(col,w<lo||w>hi?tap:wide,.82);
      }
      vec3 bright=vec3(0.);
      float localLight;
      #ifdef CINEMA
      if(optics.z<.5)
      #endif
        bright=gatherGlow(v,localLight);
      if(z<.998){
        vec2 stepSize=vec2(2.3/640.,2.3/360.);
        float concave=0.;
        for(int i=0;i<4;i++){
          float f=float(i),a=.4+2.36*f;
          vec2 shift=vec2(cos(a),sin(a))*stepSize*(.41+f*.49);
          float p=depthC(v+shift),q=depthC(v-shift);
          concave+=occ(p,z)*smoothstep(-.002,.002,z-q+.002)+occ(q,z)*smoothstep(-.002,.002,z-p+.002);
        }
        col*=1.-.049*concave;
      }
      vec2 p=uv*vec2(640.,360.);
      float radial=distance((uv-.5)*vec2(1.,.72),vec2(0.));
      #ifdef CINEMA
      col=grade(p,col,v,z,bright,radial);
      if(optics.z>.5)col+=detail;
      #else
      col+=bright*(1.08+.23*power);
      col=col*.965+.017*col*col;
      col+=vec3(.014,.012,.041)*max(0.,1.-lum(col)*2.);
      col=mix(vec3(lum(col)),col,1.102);
      col*=1.-.31*radial*radial;
      #endif
      float shade=0.;
      if(players.x> -200.){
        vec2 a=(p-players.xy)/vec2(79.,105.);
        vec2 b=(p-players.zw)/vec2(79.,105.);
        shade=exp2(-1.65*min(dot(a,a),dot(b,b)));
        col=mix(col,col*vec3(.69,.69,.77)+vec3(.018,.013,.035),shade);
        col*=.96-.055*(1.-smoothstep(.0,.28,uv.y));
      }
      col*=1.-.16*smoothstep(.84,1.,uv.y);
      col+=vec3((hash(gl_FragCoord.xy)-.5)*.0045);
      #ifdef CINEMA
      col=rolloff(col);
      if(film.z>.5&&optics.z<.5){
        vec4 cel=texelFetch(litInk,ivec2(clamp(p,vec2(0.),vec2(639.,359.))),0);
        col=mix(col,cel.rgb,cel.a);
      }
      #else
      // Leave soft shoulders in intense flares and in the plasma ring.
      col=min(col,vec3(.74))+.26*(1.-exp(-max(vec3(0.),col-.74)*3.84615));
      #endif
      color=vec4(max(vec3(0.),col),1.);
    }`
})(globalThis.Riot.Sets)
