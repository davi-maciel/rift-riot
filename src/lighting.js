// Procedural materials. All surface patterns are derived from coordinates,
// time and a repeatable noise table. No art textures enter this renderer.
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
        float w=sat(position.x+.45);
        q.z+=w*.27*sin(time*3.+data.w+4.*q.x);
        q.y+=w*.12*sin(time*2.8+data.w+6.*q.x);
      }
      if(data.z>4.5&&data.z<5.5){
        float w=sat(abs(position.z)/38.);
        q.y-=24.*w*w*sin(data.w-1.88*w);
        n.z+=n.y*sign(q.z)*w*(1.26*sin(data.w-1.88*w)-1.19*w*cos(data.w-1.88*w));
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
      N=normalize(basis*(n/max(sc*sc,vec3(.000001)))+vec3(0.,0.,-1e-10));
      float z=1.+location.z/580.;
      vec2 p=(location.xy-lens)+(lens+cam.zw-vec2(320.,180.))*z;
      gl_Position=vec4(p.x/320.,-p.y/180.,.9996*z-.815,z);
      ink=paint;custom=data;
      #endif
    }`
  S.solidFragment=`#version 300 es
    ${S.uniforms}
    uniform sampler2D mirror;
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
        vec2 flow=position*vec2(.42,.15)+vec2(.6*time,-.38*time);
        float lava=fbm(flow+2.1*noise2(flow+u*.12)+wave);
        float edge=abs(lava-.49);
        vec3 hot=palette(sat(.92-edge*3.5),vec3(.075,.022,.064),vec3(1.,.144,.014),vec3(1.65,.94,.23));
        hot+=vec3(.86,.22,.04)*strength;
        hot+=vec3(.94,.24,.06)*bell(edge*28.);
        return mix(hot,reflected,.14);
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
      float size=1.+world.z/580.;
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
      }else if(kind==12){
        float ribs=lines(local.x*.27,.053);
        float gutter=lines(local.y*.37,.086);
        base*=.83+.29*ribs-.33*gutter;
        metal=.26;gloss=.38;
      }else if(kind==13){
        base*=.81+.33*f3(plane*2.);gloss=.16;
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
        vec2 q=vec2(tex.x*13.+id,3.73*sqrt(max(.0,tex.y))-.9*time);
        float v=n2(q*vec2(1.,.69));
        vec2 f=q*vec2(3.4,1.86)+vec2(.3*v,-time*1.2);
        float veil=n2(f);
        float col=v+.29*veil+.14*fbm(f*1.6);
        base*=.61+col*.52;
        emission=kind==22?.94:1.22;
        float mist=.36*bell(tex.y*36.)+.55*pow(tex.y,5.);
        lit+=vec3(.56,.57,.62)*(smoothstep(.67,1.14,col)+mist);
        lit+=vec3(.34,.5,.57)*smoothstep(.74,.91,veil)*v;
        if(district==6)lit*=vec3(1.,.59,.072);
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
        float fire=sat(normal.y*.81+.13+.33*progress);
        col+=vec3(1.,.21,.015)*fire*fire*(.23+.13*n2(world.xz/41.+time)+.14*power);
      }
      if(district==2){
        float flick=.6+.31*cos(3.*time+.021*world.x);
        col+=(.19*rim+metal*.11)*mix(vec3(1.,.16,.45),vec3(.08,.88,1.),flick)*(1.-illumination.z);
      }
      // The visible plane has its own roughness, streaks and edge glints.
      if((world.z<150.||district==2&&kind==8)&&world.y>floorLine.y-10.&&normal.y<-.64){
        float y=p.y-floorLine.y;
        vec2 warp=vec2(n2(world.xz*.14)-.5,fbm(world.xz*.07)-.5);
        float clear=illumination.w;
        vec3 ref=reflection(vec2(p.x,249.-5.4*abs(y+27.))+warp*vec2(5.,18.),1.65);
        if(district==2){
          float puddle=f3(world.xz*vec2(.018,.13));
          vec2 point=vec2(p.x,203.-1.18*(y+94.))+warp*vec2(6.,28.)+vec2(0.,12.)*puddle;
          ref=reflection(point,.56+1.49*puddle);
          ref+=.17*reflection(point+vec2(0.,31.),2.42);
          clear*=(.49+.49*puddle)*mix(.98,.5,smoothstep(190.,920.,world.z));
        }
        col=mix(col,ref,sat(clear*(.48+warp.y*.28+.22*rim)));
        col+=clear*vec3(.24,.17,.27)*bell((y+22.)*.18);
        col+=clear*vec3(.24,.67,.9)*sq(bell((p.x-source.x)*.014))*(.66+warp.x*.51)*(1.-illumination.z)*(district==2?.29:1.);
        #ifdef CINEMA
        if(world.z<145.)col=floorLight(col,world,p,warp,clear);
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
