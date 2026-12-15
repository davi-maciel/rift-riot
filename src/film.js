// Material and light transport routines used by the cinematic programs.
// The baseline programs compile without these routines or their samplers.
'use strict'
;((S)=>{
  S.cinema=true
  S.rigUniforms=`
    uniform vec4 lightX, lightY, lightZ;
    uniform vec4 film, sunlight, penumbra, airlight, optics, search;
    uniform vec3 lightDir;
    uniform vec4 lampAt[${S.lampLimit}],lampRGB[${S.lampLimit}];
    vec3 keySpace(vec3 p){
      vec4 q=vec4(p,1.);
      return vec3(dot(q,lightX),dot(q,lightY),dot(q,lightZ));
    }
  `
  S.photometry=`
    precision highp sampler2DShadow;
    uniform sampler2DShadow blockers;
    // Sample the same pair of searchlights for atmospheric scattering,
    // the late street reflections, and the opaque pixels of the cast.
    vec3 sweepLight(vec3 pos){
      float h=1.+(pos.y+cam.w-floorLine.y)/374.;
      vec2 x=mix(vec2(56.,584.)-.35*cam.x,search.xy,h);
      vec2 z=mix(vec2(171.,98.),vec2(search.z,-search.z),h);
      vec2 r=vec2(16.)+max(h,0.)*vec2(67.,82.);
      vec2 dx=pos.x-x,dz=pos.z-z;
      vec2 d=(dx*dx+dz*dz)/(r*r);
      vec2 k=.5*exp2(-d*2.8)+.32*exp2(-d*.67)+.36*(1.-smoothstep(vec2(.55),vec2(1.),d));
      return (k.x*vec3(.12,.51,1.)+k.y*vec3(1.,.076,.281))*search.w;
    }
    // A tent of four bilinear hardware comparison taps. Position offsets
    // are in world units, so resolution changes do not shift the boundary.
    float sunlightAt(vec3 q,vec3 n){
      vec3 p=.5+.5*keySpace(q+n*1.01+lightDir*.46);
      float border=max(abs(p.x-.5),abs(p.y-.5));
      if(border>=.5)return 1.;
      vec2 d=1.03/vec2(textureSize(blockers,0));
      float a=texture(blockers,p+vec3(d*vec2(-.84,-.41),0.));
      a+=texture(blockers,p+vec3(d*vec2(.41,-.84),0.));
      a+=texture(blockers,p+vec3(d*vec2(.84,.41),0.));
      a+=texture(blockers,p+vec3(d*vec2(-.41,.84),0.));
      return mix(.25*a,1.,smoothstep(.44,.5,border));
    }
    // Light patterns turn with their caster and continue onto the fighters.
    // Sky train sleepers, the island canopy, and refracted sunlight.
    float cookie(vec3 pos){
      vec2 p=keySpace(pos).xy*vec2(103.,77.25);
      if(district==3){
        vec2 d=vec2(.47,-.17)*time;
        float shadow=f3(.17*p+d)+.16*n2(p+d*1.6);
        return .48+.52*smoothstep(.37,.63,shadow);
      }
      if(district==5){
        vec2 q=p*.29+vec2(.27*time,-.31*time);
        float a=f3(q+.8*noise2(q.yx+.4*time));
        float b=f3(.88*q+1.3*noise2(q.xy-.21*time));
        float line=1.-smoothstep(.0,.077,abs(.47*a+.53*b-.52));
        return mix(.49+.40*a+.68*line*line,.88,progress);
      }
      if(district==4){
        float v=cos(.146*p.x+time*3.54);
        return 1.-.34*smoothstep(.85,.94,v)*(.78+.22*cos(time*.7));
      }
      if(district==6){
        return mix(.81+.19*cos(.27*p.y+.021*p.x+time*2.42),1.,smoothstep(.55,.98,finale));
      }
      return 1.;
    }
    float attenuation(float u){
      float t=max(0.,1.-u);
      return t*t/(.92+6.*u);
    }
    // The material pass leaves a compact normal and light response. The
    // light pass can skip the sky and every occluded fragment.
    vec4 receiver(vec3 n,float diffuse,float shine){
      n/=dot(abs(n),vec3(1.));
      vec2 xy=n.z<0.?(1.-abs(n.yx))*mix(vec2(-1.),vec2(1.),step(vec2(0.),n.xy)):n.xy;
      return vec4(xy*.5+.5,shine,diffuse);
    }
    // Subpixel thickness on shiny bevels, deliberately broader on stone.
    vec3 keyLighting(vec3 q,vec3 n,vec3 eye,vec3 base,float metal,float shine,float emission,
                     inout vec3 direct,inout vec3 spec){
      float visibility=sunlightAt(q,n)*cookie(q);
      float shadow=sat(1.-visibility)*sunlight.w;
      float facing=dot(n,lightDir);
      float ambientFace=sat(.48-.52*n.y);
      float edge=1.-sat(dot(n,eye));
      float side=smoothstep(-.39,.76,facing);
      vec3 key=sunlight.rgb*visibility;
      vec3 env=mix(bounce,ambient,ambientFace);
      vec3 fill=penumbra.rgb*(.31+.13*ambientFace);
      vec3 wrapped=env*(.25+.12*ambientFace)+fill*.47+key*(.12+.7*side);
      direct=mix(direct,wrapped,.58);
      direct*=mix(vec3(1.),vec3(.31)+.28*penumbra.rgb,shadow);
      float cosine=max(0.,dot(reflect(-eye,n),lightDir));
      spec=mix(spec*(1.-shadow),key*shine*(.35*pow(cosine,8.)+1.07*pow(cosine,59.)),.47);
      float rim=pow(edge,2.14)*smoothstep(-.26,.44,facing);
      vec3 glint=key*(.52+.31*metal)*rim;
      return glint*(1.-.82*sat(emission));
    }
  `
  S.planeLight=`
    uniform sampler2D bodies,litInk;
    // Intersect the reverse key ray at the deck with the vertical action
    // plane. This keeps the cast silhouette attached to the actual stance,
    // and naturally separates an airborne character from the floor.
    vec3 floorLight(vec3 col,vec3 q,vec2 p,vec2 warp,float soft){
      if(film.z<.5)return col;
      float ground=floorLine.y;
      float z=max(.35,floorLine.z);
      float altitude=-q.z*(-lightDir.y)/max(.24,lightDir.z);
      vec2 d=vec2(q.x+cam.z+altitude*lightDir.x/(-lightDir.y),ground-altitude);
      if(altitude>-.5&&d.x>0.&&d.x<640.&&d.y>0.){
        float level=.95+2.5*smoothstep(0.,164.*z,altitude);
        float mask=textureLod(bodies,d/vec2(640.,360.),level).a;
        vec3 tint=vec3(.17)+.22*penumbra.rgb;
        col*=mix(vec3(1.),tint,mask*(.47+.39*sunlight.w)*sat(1.-altitude*.0025));
      }
      float h=p.y-ground;
      // Screened contact at the two soles. Mip coverage measures the shape
      // of the nearby feet instead of planting an ellipse under the actor.
      if(abs(h)<18.*z){
        vec2 uv=vec2(p.x,ground-3.*z)/vec2(640.,360.);
        float feet=textureLod(bodies,uv,2.88).a;
        float body=textureLod(bodies,uv-vec2(0.,.023*z),4.51).a;
        float contact=feet*bell(abs(h+1.)/(2.5*z))+body*.77*bell(abs(h+1.)/(6.*z));
        col*=1.-sat(contact)*vec3(.78,.81,.73);
      }
      if(h>=0.){
        float width=penumbra.w;
        vec2 offset=warp*vec2(3.5,24.)*(.18+.82*sat(h/48.));
        vec2 coord=vec2(p.x,ground-h*1.52)+offset;
        if(coord.y>0.){
          float level=.38+1.82*sat(h/48.)+.64*(1.-width);
          vec4 value=textureLod(litInk,coord/vec2(640.,360.),level);
          float gloss=width*sat(1.-h/(116.*z))*(.81+.32*warp.x+.13*soft);
          vec3 dye=.76+.25*ambient;
          col=mix(col,value.rgb*dye+.11*col,value.a*gloss);
        }
      }
      return col;
    }
  `
})(globalThis.Riot.Sets)

;((S)=>{
  S.halo=`
    uniform sampler2D halation;
    vec3 glare(vec2 uv,vec3 bright){
      vec3 b=textureLod(halation,uv,.64).rgb*.29+textureLod(halation,uv,2.04).rgb*.44+
             textureLod(halation,uv,3.73).rgb*.58+textureLod(halation,uv,5.13).rgb*.71;
      // Directional energy produces long streaks from wet chrome, glass and
      // the transit rings. These samples all come from the current HDR frame.
      if(district==2||district==6||district==7||district==4){
        vec3 striation=vec3(0.);
        for(int i=0;i<5;i++){
          float x=float(i)+.5;
          vec2 s=vec2(.00256*x*x,0.);
          striation+=(textureLod(halation,uv+s,1.+x*.24).rgb+
                       textureLod(halation,uv-s,1.+x*.24).rgb)/(2.+x);
        }
        b+=striation*vec3(.31,.49,.72);
      }
      float scatterScale=district==7?.51:(district==5?.54:district==0?.69:.83);
      return scatterScale*(b*(.77+.17*power)+.34*bright);
    }
  `
  S.grading=`
    ${S.halo}
    uniform sampler2D aerial,litInk;
    vec3 rolloff(vec3 c){
      c=max(vec3(0.),c);
      float maxV=max(max(c.r,c.g),c.b);
      // A shared highlight rolloff prevents a saturated lamp from turning
      // to flat white. Only a small core goes all the way to paper white.
      vec3 shoulder=min(c,vec3(.68))+.32*(1.-exp(-3.125*max(vec3(0.),c-.68)));
      return mix(shoulder,mix(c/max(.001,maxV),vec3(1.),smoothstep(1.68,4.5,maxV)),.24*smoothstep(1.,1.85,maxV));
    }
    vec3 hazeAt(vec2 v,float z){
      // Joint bilateral upsample. A dark foreground edge can interrupt a
      // shaft without borrowing the colour of the scenery behind it.
      vec2 dim=vec2(textureSize(aerial,0));
      vec2 coord=v*dim-.5,cell=floor(coord),f=fract(coord);
      vec3 sum=vec3(0.);float total=0.;
      for(int j=0;j<4;j++){
        vec2 k=vec2(j&1,j>>1),w=mix(1.-f,f,k);
        vec4 s=textureLod(aerial,(cell+k+.5)/dim,0.);
        float weight=(.01+w.x*w.y)/(.043+abs(s.w-z));
        sum+=s.rgb*weight;total+=weight;
      }
      return sum/total;
    }
    vec3 grade(vec2 p,vec3 c,vec2 uv,float depth,vec3 bright,float radial){
      vec3 fog=hazeAt(uv,depth);
      vec3 sun=sunlight.rgb;
      float grey=lum(c);
      vec3 tint=penumbra.rgb;
      vec3 masked=vec3(smoothstep(.055,.72,grey));
      // Differentiate the temperature of shaded and sunlit materials while
      // preserving night skies. Aim for dense shadows with legible detail.
      c*=mix(.73+.18*tint,.975+.064*sun,masked);
      c+=(.015*tint+.0025)*sat(1.-3.*grey);
      c=mix(vec3(lum(c)),c,1.18);
      if(optics.z<.5)c+=glare(uv,bright);
      c+=fog*(1.-.33*sat(grey));
      c*=1.-.53*radial*radial;
      return c;
    }
  `
})(globalThis.Riot.Sets)
