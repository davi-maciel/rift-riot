// Sky domes are evaluated at the actual display resolution. Multiple octaves
// of moving density, a sunward derivative and horizon haze give the clouds
// volume. Mountains recede independently of the near geometry.
'use strict'
;((S)=>{
  S.skiesCommon=`
    uniform sampler2D paths;
    vec3 disk(vec3 base,vec2 p,vec2 centre,float size,vec3 tint){
      vec2 d=p-centre;
      float r=length(d)/size;
      float a=atan(d.y,d.x);
      float ray=n2(vec2(a*18.+time*.015,0.))+.23*cos(26.*a+time*.11);
      vec3 l=tint*(bell(r*.36)*.45+.31*bell(r*1.15));
      l+=tint*ray*.31*bell(r*.21);
      l+=tint*.31*streak(d,size*4.8,size*.043);
      vec3 face=mix(vec3(1.53,1.42,1.08),tint*1.23,smoothstep(.28,1.1,r));
      return mix(base+l,face,1.-smoothstep(.97,1.02,r));
    }
    float starLayer(vec2 p,float size,float density,float speed){
      vec2 t=p/size;
      vec2 a=floor(t),u=fract(t);
      vec2 s=noise2(a*3.0);
      float strength=smoothstep(1.-density,1.,s.x);
      float rad=length(u-.16-s.y*vec2(.46,.24)-vec2(.07,.16)*cos(s.x*346.));
      float twinkle=.81+.19*sin(s.y*55.+time*speed);
      return twinkle*strength*exp2(-sq(rad*size*1.86));
    }
    vec3 milky(vec2 p){
      float stars=starLayer(p,6.,.32,1.61)+1.2*starLayer(p*1.054+23.,11.,.17,.74);
      float shade=n2(p*.19);
      return stars*mix(vec3(1.31,.75,.54),vec3(.61,.89,1.32),shade);
    }
    vec3 moon(vec2 p,vec2 center,float radius,vec3 tint,vec3 base){
      vec2 d=(p-center)/radius;
      float l=length(d);
      if(l>1.83)return base;
      float z=sqrt(max(0.,1.-l*l));
      vec3 n=vec3(d,z);
      vec2 q=vec2(atan(n.x,n.z)/TAU+.5+time*.007,asin(clamp(n.y,-1.,1.))/PI+.5);
      float mineral=fbm(q*31.)+.21*n2(q*92.);
      float keylight=sat(dot(n,vec3(.76,-.46,.46)));
      vec3 rock=tint*min(1.32,.28+1.56*mineral)*(.35+.94*keylight);
      rock+=vec3(.24,.36,.59)*pow(max(0.,1.-z),3.);
      return mix(rock,base,smoothstep(.98,1.02,l))+tint*.33*bell((l-1.)*14.);
    }
    float ridge(float x,float id){
      float a=x*.0082+id*5.2;
      return .55*n2(vec2(a,id))+.26*n2(vec2(2.9*a,id))+.14*n2(vec2(6.1*a,id))
        +.064*n2(vec2(13.7*a,id))+.03*n2(vec2(35.1*a,id));
    }
    vec3 mountains(vec3 c,vec2 p,vec3 rock,vec3 snow,float y,float amplitude,float id,float speed){
      float x=p.x+speed*cam.x;
      float h=y+cam.y*speed-(ridge(x,id)-.42)*amplitude;
      float depth=p.y-h;
      if(depth< -2.)return c;
      float fold=ridge(x+(p.y-y)*.68,id+3.614);
      float grit=n2(vec2(x*.25,p.y*.059))*.21;
      float mask=smoothstep(.42,.77,fold+grit);
      float cap=1.-smoothstep(.0,.18,depth/amplitude+.16*fold-.053*grit);
      vec3 m=mix(rock,snow,mask*.32+.62*cap);
      m*=.77+.33*fold+.12*grit;
      return mix(c,m,smoothstep(-.4,.5,depth));
    }
    // Anisotropic billows on a sloped layer. A small second sample estimates
    // how much of the illuminated rim is visible through the dense cloud.
    vec3 clouds(vec3 c,vec2 p,float altitude,float q,float density,vec3 shade,vec3 lit){
      float d=(p.y-altitude)*q;
      vec2 uv=vec2((p.x+time*6.)*.013*q,d*.031);
      uv.x+=.54*sin(uv.y*.84+uv.x*.15);
      vec2 wind=vec2(time*.06,-time*.016);
      float n=fbm(uv+noise2(uv*.6-wind));
      float e=n+d*.0025+.12*sin(uv.x*.7);
      float cloud=smoothstep(.495,.69,e)*density;
      float north=f3(uv+noise2(uv*.6-wind)+vec2(.075,-.14));
      float edge=sat(.38+(n-north)*3.4+.48*bell((e-.56)*13.));
      float rumple=.2+.61*edge+.29*bell((e-.59)*24.);
      return mix(c,mix(shade,lit,sat(rumple)),cloud);
    }
    vec3 dust(vec2 p,vec3 tint,float strength){
      float d=starLayer(p+vec2(-time*4.26,time*7.73),12.,.55,1.1);
      return d*strength*tint;
    }
    // Shade a rolling cloud bank with a sunward density sample. Move its
    // outline, small puffs and the diffuse undersides at different speeds.
    vec4 cloudLayer(vec2 p,float line,float scale,float velocity,vec3 shadow,vec3 bright,float id){
      vec2 uv=(p-vec2(0.,line))/scale;
      if(uv.y< -1.4)return vec4(0.);
      vec2 a=uv+vec2(time*velocity+id*12.3,id);
      vec2 e=noise2(a*.97)*.83+.22*noise2(a*5.+time*.034);
      float n=fbm(a*2.+e);
      float f=fbm(a*7.7+e*2.)-.5;
      float ridge=n+.137*f+.052*n2(a*43.);
      float field=uv.y+2.03*(ridge-.54);
      if(field<=-.031)return vec4(0.);
      float rim=fbm(a*2.+e+vec2(.16,-.18))+.12*f;
      float k=sat(.49+1.68*(n-rim)-.26*uv.y+.22*f);
      vec3 cloud=mix(shadow,bright,k);
      cloud+=bright*(.32*bell(field*16.)+.13*bell((field-.12)*18.));
      return vec4(cloud,ramp(-.031,.087,field));
    }
    vec3 billows(vec3 base,vec2 p,float line,float scale,float velocity,vec3 shadow,vec3 bright,float id){
      vec4 s=cloudLayer(p,line,scale,velocity,shadow,bright,id);
      return mix(base,s.rgb,s.a);
    }
    vec3 stormBolt(vec2 p,float off,float level){
      if(level<.018)return vec3(0.);
      float y=p.y;
      float x=off+y*.22+31.*(n2(vec2(y*.03,off))-.5)+12.*(n2(vec2(y*.11,off))-.5)+4.*n2(vec2(y*.51,off));
      float d=abs(p.x-x);
      float a=bell(d*2.3)+bell(d*.24)*.38+bell(d*.023)*.34;
      return vec3(.65,.82,1.2)*a*level;
    }
  `
  S.sky=()=>`#version 300 es
    ${S.uniforms}
    in vec2 uv;
    out vec4 color;
    ${S.skiesCommon}
    ${S.skies.map((s,i)=>s||'').join('\n')}
    void main(){
      vec2 p=uv*vec2(640.,360.)-cam.zw*.46;
      vec3 col=palette(uv.y,vec3(.12,.09,.34),vec3(.97,.41,.41),vec3(1.,.86,.47));
      ${S.skies.map((s,i)=>s?'if(district=='+i+')col=sky'+i+'(p);':'').join('\n')}
      color=vec4(max(vec3(0.),col)*.6,1.);
    }`
})(globalThis.Riot.Sets)
