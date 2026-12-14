// Offscreen work for Cinema. Body lighting runs at the fighting game's native
// grid. Haze uses a separate target, independent of the display resolution.
'use strict'
;((S)=>{
  S.actors=`#version 300 es
    ${S.uniforms}
    ${S.rigUniforms}
    ${S.photometry}
    uniform sampler2D bodies,actionInk;
    out vec4 colour;
    float contour(vec2 p,float d){return textureLod(bodies,p/vec2(640.,360.),d).a;}
    vec2 bevel(vec2 p,float r,float level){
      vec2 u=vec2(r,0.),v=u.yx;
      return vec2(contour(p-u,level)-contour(p+u,level),contour(p-v,level)-contour(p+v,level));
    }
    float heightAt(vec2 p){
      vec4 c=textureLod(bodies,p/vec2(640.,360.),.86);
      return lum(c.rgb)*c.a;
    }
    void main(){
      vec2 px=gl_FragCoord.xy;
      ivec2 i=ivec2(px);
      vec4 src=texelFetch(actionInk,i,0),cover=texelFetch(bodies,i,0);
      if(cover.a<.05||src.a<.05){colour=src;return;}
      // Never shade an energy cel, the flash on a hit, or a foreground
      // afterimage as if it were part of the costume underneath.
      float actor=(1.-smoothstep(.04,.27,length(src.rgb-cover.rgb)))*cover.a;
      if(actor<.01){colour=src;return;}
      vec2 fillet=bevel(px,1.,0.);
      vec2 shape=bevel(px,3.,1.58);
      vec2 volume=bevel(px,8.,3.07);
      vec2 u=vec2(1.5,0.),v=u.yx;
      vec2 relief=vec2(heightAt(px-u)-heightAt(px+u),heightAt(px-v)-heightAt(px+v));
      vec3 normal=normalize(vec3(.95*volume+shape*.84+.55*fillet+.71*relief,-1.));
      vec2 axis=normalize(lightDir.xy);
      vec3 pos=vec3(px-cam.zw,0.);
      float edge=sat(length(fillet)),inside=sat(length(shape));
      float back=sat(dot(axis,normal.xy));
      float f=lum(src.rgb),gloss=smoothstep(.32,.93,f);
      vec3 pigment=src.rgb;
      float visibility=.58+.42*sunlightAt(pos,vec3(0.,0.,-1.));
      visibility*=cookie(pos);
      vec3 key=sunlight.rgb*visibility;
      float knee=smoothstep(-.51,.81,dot(axis,normal.xy));
      vec3 fill=mix(penumbra.rgb,ambient,.53);
      vec3 halfTone=vec3(.689)+.231*fill+key*(.055+.199*knee);
      vec3 result=pigment*halfTone;
      result+=mix(fill,bounce,max(0.,normal.y))*.057*(.29+f);
      // Broad form light and a narrow two-tone highlight on the original
      // staircase edge. The outer dark ink stays intact on the unlit side.
      float contourLight=.68*edge+.26*inside+.16*sat(length(volume));
      float stepLight=floor(4.*smoothstep(.06,.79,back)+.5)*.25;
      result+=key*((.089+.13*gloss)*back+contourLight*(.105+.67*stepLight));
      result+=bounce*(.061+.29*edge)*max(0.,normal.y);
      result+=penumbra.rgb*(1.-knee)*(.13*inside+.11*edge);
      // Point lights can cross in front of the cast. Penetration into a
      // silhouette is limited so the ink still reads during a bright hit.
      vec3 spill=vec3(0.);
      for(int j=0;j<${S.lampLimit};j++){
        if(j>=int(film.x))break;
        vec4 lamp=lampAt[j];vec3 ray=lamp.xyz-pos;
        float dist=dot(ray,ray),nd=dist/(lamp.w*lamp.w);
        if(nd>=1.)continue;
        vec3 dir=ray*inversesqrt(max(.003,dist));
        float h=max(0.,dot(normal.xy,dir.xy)-min(0.,dir.z)*.5);
        float facing=smoothstep(-.18,.85,h);
        float spec=pow(max(0.,dot(reflect(vec3(0.,0.,1.),normal),dir)),11.);
        vec3 energy=lampRGB[j].rgb*attenuation(nd);
        spill+=energy*((.12+.78*facing)*(.059+.69*pigment+.31*gloss)
                 +facing*(edge*.78+inside*.31)+spec*(.18+gloss*.46));
      }
      result+=spill/(1.+.65*spill);
      if(search.w>.0)result+=sweepLight(pos)*(.09+.28*pigment+.57*edge+.29*inside)*(.67-.44*normal.y);
      result+=sunlight.rgb*optics.y*.31*(.16+knee);
      // Keep true white and the darkest ink of a battle-readable face.
      result=mix(result,max(pigment*.97,result),.8*gloss);
      result=max(pigment*.63,result);
      result=min(result,vec3(.9))+.10*(1.-exp(-10.*max(vec3(0.),result-.9)));
      colour=vec4(mix(src.rgb,result,actor),src.a);
    }`
})(globalThis.Riot.Sets)

;((S)=>{
  S.bloom=`#version 300 es
    ${S.uniforms}
    in vec2 uv;
    uniform sampler2D image;
    out vec4 color;
    void main(){
      vec2 v=vec2(uv.x,1.-uv.y);
      vec3 light=texture(image,v).rgb*1.666667;
      float a=lum(light)*.7+.3*max(light.r,max(light.g,light.b));
      float bright=max(0.,a-.72);
      float falloff=bright/(1.+.34*bright);
      color=vec4(min(vec3(2.4),light)*(.39*falloff),1.);
    }`
  S.air=`#version 300 es
    ${S.uniforms}
    ${S.rigUniforms}
    ${S.photometry}
    in vec2 uv;
    uniform sampler2D depthMap,scatter;
    ${S.lightBands}
    ${S.halo}
    out vec4 color;
    void main(){
      vec2 v=vec2(uv.x,1.-uv.y),p=uv*vec2(640.,360.);
      float z=textureLod(depthMap,v,0.).r;
      float stopAt=min(2600.,236.35/max(.00001,.9998-z));
      vec3 ray=vec3((p-lens-cam.zw)/580.,1.);
      vec3 eye=vec3(lens,-580.);
      vec2 delta=airlight.xy-p;
      float jitter=hash(floor(gl_FragCoord.xy));
      float mist=0.,shaft=0.;
      vec3 col=vec3(0.);
      // Integrate towards the first solid in view space. Both occlusion and
      // anisotropic scattering follow the same light seen by the meshes.
      float start=312.,lengthZ=max(.0,min(2050.,stopAt)-start);
      float advance=lengthZ/14.;
      vec3 stepVec=ray*advance;
      vec3 first=eye+ray*(start+advance*jitter);
      vec3 uvw=.5+.5*keySpace(first);
      vec3 deltaLight=.5*vec3(dot(stepVec,lightX.xyz),dot(stepVec,lightY.xyz),dot(stepVec,lightZ.xyz));
      for(int i=0;i<14;i++){
        float f=float(i);
        vec3 coord=uvw+deltaLight*f;
        float visible=texture(blockers,coord);
        float weight=.47+.53*n2(coord.xy*vec2(11.,9.)+time*.17);
        if(district==3||district==5){
          float leaf=n2(coord.xy*vec2(44.,32.)+vec2(.17,-.27)*time);
          weight*=.27+1.1*smoothstep(.28,.71,leaf);
        }
        mist+=visible*weight;
      }
      mist*=lengthZ/19200.;
      float d=length(delta);
      float cone=exp2(-.0056*d);
      // Sky openings are resolved against the camera depth, so bridge stays,
      // aircraft, pagoda roofs and a swimmer can break up a shaft in motion.
      if(d<534.&&airlight.z>.05){
        for(int j=0;j<21;j++){
          float t=(float(j)+jitter)/21.;
          vec2 q=p+delta*t*.93;
          vec2 tc=vec2(q.x/640.,1.-q.y/360.);
          float depth=textureLod(depthMap,tc,0.).r;
          vec3 image=textureLod(scatter,tc,.74).rgb*1.66667;
          float l=lum(image),visible=smoothstep(.88,.991,depth);
          if(district==5)visible=smoothstep(.75,.969,depth);
          float radiance=smoothstep(.33,1.12,l)*visible;
          shaft+=radiance*(.81-.31*t);
        }
        shaft*=.106*cone*ramp(534.,410.,d);
      }
      vec3 key=sunlight.rgb;
      col+=key*airlight.z*shaft*.48*smoothstep(.67,.96,z);
      col+=mix(.29*ambient,key,.69)*mist*optics.x*(.069+.23*cone);
      // Restrict the second integral to the searchlight volume in front
      // of the buildings. Near cars and pillars occlude the cones.
      if(search.w>.0){
        float span=clamp(stopAt-397.,0.,456.);
        vec3 glow=vec3(0.);
        for(int k=0;k<16;k++){
          float depth=397.+span*(float(k)+.32+.36*jitter)/16.;
          glow+=sweepLight(eye+ray*depth);
        }
        col+=glow*span*.000101;
      }
      // Integrate the visible segment through each spherical pool of light.
      // The far intersection is clipped by the current depth, including
      // when the lamp is traveling behind the railing.
      vec3 unitRay=normalize(ray);
      for(int j=0;j<${S.lampLimit};j++){
        if(j>=int(film.x))break;
        vec4 s=lampAt[j];vec3 offset=s.xyz-eye;
        float t=dot(offset,unitRay),r=s.w*.69;
        float gap=dot(offset,offset)-t*t;
        if(gap>=r*r)continue;
        float chord=sqrt(max(0.,r*r-gap));
        float travel=clamp((stopAt/unitRay.z-t+chord)/(2.*chord+.001),0.,1.);
        float a=sat(1.-gap/(r*r));
        vec4 tint=lampRGB[j];
        float scattering=j<int(film.y)?.29:.4;
        col+=tint.rgb*(travel*a*a*a*tint.w*scattering);
      }
      // Aperture response is driven by the visible sky, never by a fixed
      // overlay. An object crossing the source naturally extinguishes it.
      if(airlight.w>.001){
        vec2 src=airlight.xy/vec2(640.,360.);
        float sum=0.;
        for(int k=0;k<7;k++){
          float a=float(k)*.8976;
          vec2 sampleAt=vec2(src.x,1.-src.y)+vec2(cos(a)*.017,sin(a)*.029);
          vec3 c=textureLod(scatter,sampleAt,2.).rgb;
          sum+=smoothstep(.26,.69,lum(c))*smoothstep(.72,.98,textureLod(depthMap,sampleAt,0.).r);
        }
        float aperture=airlight.w*sum/7.;
        vec2 fromCentre=airlight.xy-vec2(320.,180.);
        vec2 a=p-vec2(320.,180.);
        float ghost=length(a+.68*fromCentre);
        float ghost2=length(a+.21*fromCentre);
        col+=aperture*key*(.16*bell(delta.x/175.)*bell(delta.y/2.1)+.09*bell(ghost2*.13));
        col+=aperture*vec3(.12,.34,.55)*(.087*bell((ghost-37.)*.41)+.058*ramp(36.,30.,ghost));
      }
      // Broad glare has very little high-frequency content. When the
      // scene is scaled, gather its long taps on the haze grid and let
      // the existing joint upsample restore the edges of occluders.
      if(optics.z>.5){
        float localLight;
        vec3 bright=gatherGlow(v,localLight);
        col+=glare(v,bright)/(1.-.33*sat(localLight));
      }
      color=vec4(col,z);
    }`
  S.depthOnly=`#version 300 es
    precision highp float;
    void main(){}
  `
})(globalThis.Riot.Sets)

;((S)=>{
  // Each instance is the conservative screen bound of one sphere. All
  // illuminated surfaces come from the camera depth, including wet pavement
  // under a moving vehicle. Fragments outside the light cost a single test.
  S.lampVertex=`#version 300 es
    #define VERTEX
    ${S.uniforms}
    ${S.rigUniforms}
    flat out vec4 lamp,tone;
    void main(){
      lamp=lampAt[gl_InstanceID];tone=lampRGB[gl_InstanceID];
      vec2 corner=2.*vec2(gl_VertexID&1,gl_VertexID>>1)-1.;
      float distanceZ=580.+lamp.z;
      vec2 offset=(lamp.xy-lens)*580./distanceZ;
      vec2 extent=lamp.w*(vec2(580.)+abs(offset))/max(.1,distanceZ-lamp.w);
      vec2 pixel=clamp(lens+offset+cam.zw+extent*corner,vec2(-1.),vec2(641.,361.));
      gl_Position=vec4(pixel/vec2(320.,-180.)+vec2(-1.,1.),0.,1.);
    }`
  S.lampFragment=`#version 300 es
    ${S.uniforms}
    uniform sampler2D material,depthMap,bodies;
    uniform vec4 film;
    flat in vec4 lamp,tone;
    out vec4 light;
    void main(){
      ivec2 tc=ivec2(gl_FragCoord.xy);
      float depth=texelFetch(depthMap,tc,0).r;
      float size=.4075/max(.00001,.9998-depth);
      vec2 px=gl_FragCoord.xy/windowPx.xy*vec2(640.,-360.)+vec2(0.,360.);
      vec3 ray=vec3(px-cam.zw-lens,580.);
      vec3 pos=vec3(lens,-580.)+ray*size;
      vec3 delta=lamp.xyz-pos;
      float d2=dot(delta,delta),fall=d2/(lamp.w*lamp.w);
      if(fall>=1.)discard;
      vec4 prop=texelFetch(material,tc,0);
      vec2 enc=prop.xy*2.-1.;
      vec3 n=vec3(enc,1.-abs(enc.x)-abs(enc.y));
      n.xy-=sign(n.xy)*max(0.,-n.z);
      n=normalize(n);
      vec3 direction=delta*inversesqrt(max(.001,d2));
      float x=max(0.,dot(reflect(normalize(ray),n),direction));
      float gloss=.46*pow(x,7.)+1.24*pow(x,41.);
      float diff=.22+.78*max(0.,dot(n,direction));
      float a=sq(1.-fall)/(.92+6.*fall);
      // Trace the segment from the receiver to the moving lamp. A body
      // occludes the light only when it actually crosses the action plane.
      if(film.z>.5&&pos.z*lamp.z<0.){
        vec2 p=mix(pos.xy,lamp.xy,-pos.z/delta.z)+cam.zw;
        vec2 uv=p/vec2(640.,360.);
        if(all(greaterThan(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)))){
          float level=1.3+2.1*sat(abs(pos.z)*.012);
          a*=1.-.86*textureLod(bodies,uv,level).a;
        }
      }
      light=vec4(tone.rgb*(1.77*diff*prop.w+prop.z*gloss)*a*.6,0.);
    }`
})(globalThis.Riot.Sets)

;((S)=>{
  // When the display cannot sustain the frame budget, reconstruct scenery
  // only. The original 640x360 action is read once per native display pixel.
  S.present=`#version 300 es
    ${S.uniforms}
    in vec2 uv;
    uniform vec4 optics;
    uniform sampler2D scaled,litInk;
    out vec4 color;
    void main(){
      vec2 v=vec2(uv.x,1.-uv.y);
      vec3 c=texture(scaled,v).rgb;
      if(optics.w>.5){
        ivec2 p=ivec2(clamp(uv*vec2(640.,360.),vec2(0.),vec2(639.,359.)));
        vec4 ink=texelFetch(litInk,p,0);
        c=mix(c,ink.rgb,ink.a);
      }
      color=vec4(c,1.);
    }`
})(globalThis.Riot.Sets)
