// Orbit Break, alternate WebGL 2 backdrop. A depth-buffered mesh pass sits
// between the sky shader and the game's unchanged 2D actor compositor.
// Textures belong to this renderer. The simulation owns all time and motion.
'use strict'
;((R)=>{
  const {sin,cos,PI,min,max,abs}=Math,tau=PI*2
  const {hash,fade,smooth,mod}=R
  const skyVertex=`#version 300 es
    out vec2 uv;
    void main(){
      vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(v*2.-1.,0.,1.);
      uv=vec2(v.x,1.-v.y);
    }`
  const skyFragment=`#version 300 es
    precision highp float;
    in vec2 uv;
    out vec4 color;
    uniform sampler2D galaxy, atlas, mist;
    uniform vec4 clock,cam;
    uniform vec2 fx;
    #define time clock.x
    #define progress clock.y
    #define warp clock.z
    #define finale clock.w
    const float TAU=6.283185307;
    float unit(float n){return clamp(n,0.,1.);}
    mat2 turn(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
    float band(float x){return exp2(-abs(x));}
    float dust(vec2 p){return textureLod(mist,p,0.).r;}
    float field(vec2 p){
      vec2 uv=(floor(p)+.5)/256.,d=fract(p);
      d=d*d*(3.-2.*d);
      vec2 stepUV=vec2(1./256.,0.);
      return mix(mix(dust(uv),dust(uv+stepUV.xy),d.x),
                 mix(dust(uv+stepUV.yx),dust(uv+stepUV.xx),d.x),d.y);
    }
    vec3 stars(vec2 pos){
      vec2 m=pos/vec2(916.,483.)+vec2(.17+time*.0015+.00008*cam.x,.083);
      vec3 neb=texture(galaxy,m).rgb;
      float grit=texture(mist,(floor(pos*.88)+.5)/256.).g;
      return neb*(.81+.08*cos(time*.51))+.44*vec3(.7,.83,1.)*step(.994,grit)*(.72+.28*cos(time*2.+grit*2400.));
    }
    vec3 earth(vec2 p,vec3 base){
      vec2 center=vec2(380.-cam.x*.10+56.*sin(time*.09),750.+cam.y*.21-3.*min(time,15.));
      vec2 d=(p-center)/596.;
      float r=length(d),rim=abs(r-1.)*596.;
      vec3 col=base;
      if(r<=1.){
        // Orthographic projection onto the near hemisphere, with axial
        // tilt and a second, independently drifting cloud layer.
        vec3 n=vec3(d,sqrt(max(0.,1.-r*r)));
        vec3 q=n;q.yz=turn(1.09)*q.yz;q.xy=turn(-.21)*q.xy;
        vec2 ll=vec2(atan(q.z,q.x)/TAU+.4+time*.007,asin(clamp(q.y,-1.,1.))/3.14159+.5);
        vec3 tex=texture(atlas,ll).rgb;
        float cloud=smoothstep(.53,.74,dust(ll*vec2(.81,.42)+vec2(-time*.003,0.))*.46+dust(ll*vec2(.27,.18))*.54);
        float light=unit(dot(n,normalize(vec3(.69,-.78,-.55)))*1.69);
        float city=unit((tex.r-tex.b)*1.9)*unit((tex.g-.17)*4.);
        col=(.24+light*.83)*mix(tex,vec3(.8,.84,1.),.43*cloud);
        col+=vec3(1.,.52,.11)*city*(1.45-light);
        col=mix(col,vec3(.11,.31,.99),.57*pow(1.-n.z,3.));
      }
      col+=vec3(.09,.46,1.)*(band(rim*.126)*.85+.48*band(rim*.031));
      col+=vec3(.73,1.,1.)*band(rim*.7);
      vec2 sun=p-(center+vec2(143.,-582.));
      float rays=length(sun*vec2(.11,1.)),l=length(sun);
      col*=1.-.39*band(l*.018);
      col+=vec3(1.,.226,.038)*band(l*.031)*1.32;
      col+=vec3(1.,.72,.28)*(band(rays*.43)*1.24+band(l*.088)*2.1);
      return col;
    }
    vec3 giant(vec2 p,vec3 base){
      vec2 center=vec2(436.+40.*cos(time*.14)-cam.x*.14,157.+sin(time*.24)*23.+cam.y*.19);
      vec2 d=turn(.27)*(p-center)/121.;
      float r=length(d);
      vec3 col=base;
      vec2 ring=d*vec2(1.,4.8);
      float rad=length(ring);
      if(r<=1.){
        vec3 n=vec3(d,sqrt(max(0.,1.-r*r)));
        float lat=n.y*.94+n.z*.33,lon=atan(n.z,n.x)/TAU+time*.005;
        vec2 region=vec2(46.*lon+time*.16*cos(lat*17.),lat*26.);
        float turbulence=field(region)*.66+field(region*2.3)*.23+field(region*5.8)*.11-.5;
        float bands=lat+.17*turbulence+.04*sin(lon*47.+lat*13.);
        float stream=field(vec2(lon*31.,bands*44.));
        vec3 a=mix(vec3(.035,.11,.33),vec3(.08,.84,.88),.49+.39*cos(bands*25.)+.34*stream);
        a+=vec3(.26,.44,.27)*smoothstep(.64,.9,stream+sin(bands*105.)*.19);
        vec2 eye=vec2(fract(lon+.43)-.5,lat-.12)*vec2(21.,11.);
        float spot=length(eye)+turbulence*.55;
        a=mix(a,vec3(.3,.96,1.),.78*band((spot-1.)*4.));
        a=mix(a,vec3(.1,.26,.55),1.-smoothstep(.42,.82,spot));
        float light=unit(dot(n,normalize(vec3(-.76,-.57,.21)))*1.45);
        float shadow=1.-.5*step(.2,lat)*step(lat,.31);
        col=a*(.22+.93*light)*shadow+vec3(.06,.47,.57)*pow(1.-n.z,3.);
      }
      col+=vec3(.12,1.,1.)*(.93*band(abs(r-1.)*66.)+.24*band(abs(r-1.)*11.));
      if((r>1.||ring.y>.05)&&rad>1.34&&rad<2.84){
        float line=field(vec2(rad*53.,.47));
        float stripe=step(.08,abs(rad-2.26))*(.62+.37*sin(rad*113.));
        vec3 c=mix(vec3(.41,.22,.89),vec3(1.36,.8,.9),line)*(.72+.6*stripe);
        c+=vec3(1.4,.65,.28)*(band((rad-1.57)*64.)+band((rad-2.48)*60.));
        col=mix(col,c,(.26+.55*stripe)*(1.-smoothstep(2.58,2.84,rad)));
      }
      return col;
    }
    vec3 voidSky(vec2 p){
      vec2 center=vec2(326.-cam.x*.19+24.*sin(time*.42),137.+cam.y*.18);
      float radius=57.+fx.x*5.+6.*sin(time*.76)+finale*23.;
      vec2 d=turn(.17+.05*sin(time*.25))*(p-center)/radius;
      float r=max(length(d),.001);
      vec3 col=stars(p-39.*d/(r*r+.16))*.8;
      float rim=abs(r-1.);
      float angle=atan(d.y,d.x);
      float turbulence=dust(vec2(angle*1.9+time*.13,r*.44));
      col+=vec3(1.,.24,.035)*(1.+turbulence)*(.35*band(rim*5.)+1.15*band(rim*53.));
      if(r<.98)col=vec3(.009,.003,.045);
      // Light from the far side of the disc bends up around the silhouette.
      float lens=sqrt(max(0.,1.16-d.x*d.x));
      float v=mix(d.y,d.y+lens,1.-smoothstep(.77,1.6,abs(d.x)));
      float foreground=abs(d.y-.16+.09*cos(d.x));
      float disk=min(foreground,abs(v)*1.48);
      disk+=.017*(field(vec2(5.*d.x-time,disk*17.))-.5);
      float grain=field(vec2(d.x*2.8-time*2.5,disk*58.));
      float stripe=.38+.42*sin(133.*disk+grain*4.-time*2.)+.2*sin(333.*disk);
      vec3 gold=vec3(1.,.29,.04)*(.87+grain+stripe);
      col+=gold*(.19*band(disk*3.)+band(disk*12.))*unit(1.76-abs(d.x)*.36);
      float flare=band(abs(v)*7.)*(.55+grain);
      col+=vec3(.66,.14,.29)*flare;
      if(r>1.01)col+=vec3(1.,.24,.13)*band((r-1.-turbulence*.12)*20.)*.94;
      col+=vec3(1.,.84,.44)*band(disk*58.)*(.8+grain);
      col+=vec3(1.,.58,.32)*band(rim*136.)*1.55;
      return col;
    }
    void main(){
      vec2 p=uv*vec2(640.,360.)-cam.zw;
      vec3 col=stars(p);
      if(progress<.50)col=earth(p,col);
      else if(finale<1.)col=giant(p,col);
      if(finale>0.)col=mix(col,voidSky(p),finale);
      if(warp>.001){
        vec2 v=p-vec2(320.,148.);float d=length(v);
        float a=atan(v.y,v.x)/TAU+.5;
        float lane=dust(vec2(a*4.,.42));
        float z=fract(.0018*d-time*1.7+lane*3.);
        float tail=smoothstep(.43,1.,z)*step(.39,lane)*smoothstep(6.,58.,d);
        vec3 tunnel=vec3(.036,.047,.21)+mix(vec3(.7,.09,1.),vec3(.14,.93,1.),lane)*tail;
        tunnel+=vec3(.42,.55,1.)*(band(d*.021)+.4*band((d-66.)*.034));
        col=mix(col,tunnel,min(1.,warp*1.1));
        col+=vec3(.93,.99,1.)*band((progress-.5)*36.)*.94;
      }
      col*=1.-.21*dot(uv-.5,uv-.5);
      color=vec4(col,1.);
    }`
  const meshVertex=`#version 300 es
    layout(location=0) in vec3 point;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec3 paint;
    layout(location=3) in float kind;
    uniform mat3 rotation;
    uniform vec3 size,origin;
    uniform vec2 shake;
    out vec3 n,tint,local;
    flat out float material;
    void main(){
      vec3 world=rotation*(point*size)+origin;
      vec2 vanishing=vec2(320.,148.)+shake;
      // Positive z approaches the eye. The deck's z=0 scanline projects
      // directly to World.floor.y and has exactly the simulation's scale.
      float w=1.-world.z/480.;
      vec2 proj=world.xy-vec2(320.,148.)+(vanishing-vec2(320.,180.))*w;
      gl_Position=vec4(proj*vec2(1./320.,-1./180.),.93*w-.24,w);
      n=rotation*normal;local=point;tint=paint;material=kind;
    }`
  const meshFragment=`#version 300 es
    precision highp float;
    in vec3 n,tint,local;
    flat in float material;
    uniform vec4 lights;
    out vec4 color;
    void main(){
      vec3 N=normalize(n);
      if(N.z<0.)N=-N;
      float key=max(0.,dot(N,normalize(vec3(.53,-.73,.41))));
      float rim=pow(1.-max(0.,N.z),3.);
      vec3 lit=tint*(vec3(.31,.32,.53)+key*vec3(.89,.79,.65));
      lit+=vec3(.12,.15,.28)*rim+vec3(.52,.48,.7)*pow(key,18.);
      float beat=lights.y+.45*lights.z;
      if(material>.5&&material<1.5){
        lit=tint*(1.23+beat+.17*sin(lights.x*4.+local.x*.33));
      }else if(material>1.5&&material<2.5){
        vec2 uv=local.xz;
        vec2 grid=abs(fract(uv/vec2(76.,44.)+.5)-.5)*vec2(76.,44.);
        vec2 edge=vec2(38.,22.)-grid;
        float e=min(edge.x,edge.y);
        float panel=mod(floor((uv.x+38.)/76.)+floor((uv.y+22.)/44.),2.);
        lit=mix(vec3(.185,.186,.339),vec3(.295,.35,.56),panel*.31+.38);
        lit+=vec3(.09,.055,.13)*sin(uv.y*.026)+.04*cos(uv.x*.09+uv.y*.023);
        lit=mix(vec3(.043,.052,.13),lit,smoothstep(1.,1.9,e));
        if(e>2.&&e<3.)lit+=vec3(.22,.23,.31);
        if(length(edge-vec2(7.,7.))<1.7)lit=vec3(.54,.66,.91);
        if(grid.x<20.&&grid.y<7.)lit*=.74+.21*step(.5,fract(grid.x*.19));
        float d=abs(uv.y+84.);
        if(d<12.)lit=mix(vec3(.95,.57,.21),vec3(.078,.087,.19),step(.58,fract((uv.x+uv.y)*.048)));
        if(abs(uv.y-68.)<5.)lit=vec3(.07,.13,.27);
        if(abs(uv.y-68.)<1.9)lit=vec3(.27,.81,1.);
        float run=abs(uv.y-88.);
        lit+=vec3(.06,.48,.75)*exp2(-run*.08)*(.53+beat+pow(abs(sin(uv.x*.009-lights.x*2.)),9.));
        float arc=abs(length((uv-vec2(0.,-11.))*vec2(.56,1.))-54.);
        if(arc<2.3)lit+=vec3(.23,.31,.36);
        lit+=vec3(.28,.08,.03)*lights.w;
      }else if(material>2.5){
        float veins=fract(sin(dot(floor(local*47.),vec3(7.34,53.17,9.46)))*581.56);
        lit*=.54+.27*veins+key*.29;
        lit+=vec3(.14,.26,.48)*smoothstep(.76,.99,rim+veins*.16);
        lit+=vec3(.18,.046,.013)*lights.w*(.32+key);
      }
      color=vec4(lit,1.);
    }`
  const steel=0x849ac6,mid=0x435081,shadow=0x1b2047,ivory=0xd4e0fc,ice=0x46ecff,orange=0xff9937
  const rgb=n=>[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]
  // Faceted meshes are built once and kept in GPU buffers. All motion below
  // updates transforms, palettes and lighting, never per-frame vertex data.
  class Geometry{
    constructor(){this.data=[]}
    tri(a,b,c,col,mat=0){
      const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=c.map((v,i)=>v-a[i])
      const n=[y*w-z*v,z*u-x*w,x*v-y*u],d=Math.hypot(...n)
      if(d<1e-6)return
      const normal=n.map(x=>x/d),color=rgb(col)
      for(const p of [a,b,c])this.data.push(...p,...normal,...color,mat)
    }
    quad(a,b,c,d,col,mat=0){
      this.tri(a,b,c,col,mat);this.tri(a,c,d,col,mat)
    }
    box(x,y,z,w,h,d,col,mat=0,a=0){
      const v=(i,j,k)=>{
        const u=x+w*i*.5,v=y+h*j*.5
        return [u*cos(a)-v*sin(a),u*sin(a)+v*cos(a),z+d*k*.5]
      }
      for(const k of [-1,1]){
        this.quad(v(-1,-1,k),v(1,-1,k),v(1,1,k),v(-1,1,k),col,mat)
        this.quad(v(-1,k,-1),v(1,k,-1),v(1,k,1),v(-1,k,1),col,mat)
        this.quad(v(k,-1,-1),v(k,1,-1),v(k,1,1),v(k,-1,1),col,mat)
      }
    }
    arc(r,outer,z,d,from,to,col,mat=0){
      const xyz=(angle,r,z)=>[cos(angle)*r,sin(angle)*r,z]
      const v=[xyz(from,r,z),xyz(to,r,z),xyz(to,outer,z),xyz(from,outer,z)]
      const rear=v.map(([x,y,z])=>[x,y,z-d])
      this.quad(...v,col,mat);this.quad(...rear,col,mat)
      for(let i=0;i<4;i++){const j=(i+1)%4;this.quad(v[i],v[j],rear[j],rear[i],col,mat)}
    }
  }
  function gateway(inner){
    const geom=new Geometry()
    for(let i=0;i<64;i++){
      const a=i*tau/64,b=a+tau/64,hot=i%8===0
      if(inner){
        geom.arc(67,72,0,5,a,b,mid)
        geom.arc(68,71,1,2,a+.009,b-.009,hot?orange:ice,1)
        if(i%4===0)geom.box(70,0,0,9,4,8,ivory,0,a)
      }else{
        geom.arc(77,98,0,15,a,b,shadow)
        geom.arc(78,82,4,4,a+.002,b-.002,ice,1)
        geom.arc(85,96,5,5,a+.004,b-.004,i%2?steel:mid)
        geom.arc(96,99,-6,6,a,b,0x9869f6,1)
        geom.arc(87,90,5.6,2,a+.01,b-.01,i%4?shadow:orange,i%4?0:1)
        if(i%4===0){
          geom.box(94,0,0,hot?27:17,hot?10:6,21,hot?mid:ivory,0,a)
          geom.box(94,0,12,hot?23:11,3,4,hot?orange:ice,1,a)
          geom.box(84,0,10,5,8,6,ivory,0,a)
        }
        if(hot){
          geom.box(107,0,-4,7,9,18,shadow,0,a)
          geom.box(112,0,-3,3,6,11,ice,1,a)
        }
      }
    }
    return geom
  }
  function deck(){
    const geo=new Geometry()
    geo.quad([-687,0,-130],[687,0,-130],[687,0,105],[-687,0,105],mid,2)
    geo.box(0,26,103,1374,52,4,shadow)
    geo.box(0,4,107,1374,5,6,steel)
    geo.box(0,9,108,1374,2,6,ice,1)
    geo.box(0,-2,-127,1374,8,10,mid)
    geo.box(0,-7,-127,1374,2,8,ice,1)
    for(let i=-10;i<=10;i++){
      const x=i*64
      geo.box(x,19,109,59,9,6,i%2?mid:steel)
      geo.box(x,20,113,39,5,3,shadow)
      geo.box(x,20,115,26,2,1,i%3?ice:orange,1)
      geo.box(x,-6,-118,23,12,8,shadow)
      geo.box(x,-11,-117,19,4,7,i%3?ice:orange,1)
      if(i%3===0){
        geo.box(x,-18,-121,12,27,9,mid)
        geo.box(x,-30,-122,17,5,13,ivory)
        geo.box(x,-20,-116,3,11,2,orange,1)
      }
    }
    return geo
  }
  function meteor(seed){
    const geo=new Geometry(),v=[]
    const n=seed?8:6
    for(let row=0;row<=5;row++){
      const lat=PI*(row/5-.5),ring=[]
      for(let i=0;i<n;i++){
        const a=i*tau/n+row*.34,k=.68+.38*hash(seed*97+i+row*5)
        const r=cos(lat)*k
        ring.push([cos(a)*r,sin(lat)*.77,sin(a)*r*.79])
      }
      v.push(ring)
    }
    for(let row=1;row<=5;row++)for(let i=0;i<n;i++){
      const j=(i+1)%n,col=[0x5a517f,0x766599,0x65577c,0x4c4270][(seed+i+row)%4]
      geo.quad(v[row][i],v[row][j],v[row-1][j],v[row-1][i],col,3)
    }
    return geo
  }
  function skipper(){
    const g=new Geometry()
    const nose=[65,0,0]
    for(const d of [-1,1]){
      const tail=[-36,-7,d*9],aft=[-36,8,d*9]
      g.tri(nose,tail,[-17,-9,0],ivory)
      g.tri(nose,aft,[-26,10,0],mid)
      g.tri(nose,tail,aft,steel)
      g.tri([24,-1,d*5],[-39,2,d*46],[-27,1,d*5],ivory)
      g.tri([-1,0,d*7],[-43,2,d*46],[-32,1,d*5],0xe5335c)
      g.tri([-24,0,d*9],[-49,-22,d*11],[-41,2,d*8],0xc33951)
      g.box(-35,0,d*8,25,10,10,shadow)
      g.box(-47,0,d*8,5,7,7,ice,1)
      g.box(-56,0,d*8,15,2,3,ice,1)
      g.box(-25,0,d*11,23,2,1,orange,1)
    }
    g.box(8,-5,0,18,11,12,shadow)
    g.box(11,-10,0,15,3,11,ice,1)
    return g
  }
  function rotation(rx,ry,rz){
    const sx=sin(rx),cx=cos(rx),sy=sin(ry),cy=cos(ry),sz=sin(rz),cz=cos(rz)
    return [cy*cz,cy*sz,-sy, sx*sy*cz-cx*sz,sx*sy*sz+cx*cz,sx*cy,
      cx*sy*cz+sx*sz,cx*sy*sz-sx*cz,cx*cy]
  }
  function link(gl,vertex,fragment){
    const p=gl.createProgram()
    for(const [src,stage] of [[vertex,gl.VERTEX_SHADER],[fragment,gl.FRAGMENT_SHADER]]){
      const s=gl.createShader(stage)
      gl.shaderSource(s,src);gl.compileShader(s)
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
      gl.attachShader(p,s);gl.deleteShader(s)
    }
    gl.linkProgram(p)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
    const uniforms={}
    for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
      const {name}=gl.getActiveUniform(p,i)
      uniforms[name]=gl.getUniformLocation(p,name)
    }
    return {p,...uniforms}
  }
  function upload(gl,g){
    const vao=gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.data),gl.STATIC_DRAW)
    for(let i=0;i<4;i++){
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,i*12)
    }
    gl.bindVertexArray(null)
    return {vao,count:g.data.length/10}
  }
  function texture(gl,unit,tex,img){
    gl.activeTexture(gl.TEXTURE0+unit)
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    if(img)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
    else{
      const noise=new Uint8Array(256*256*2)
      for(let i=0;i<noise.length;i++)noise[i]=hash(i+193)*256
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,256,256,0,gl.RG,gl.UNSIGNED_BYTE,noise)
    }
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.uniform1i(tex,unit)
  }
  class Orbit{
    constructor(images){
      const canvas=document.createElement('canvas')
      canvas.width=640;canvas.height=360
      this.canvas=canvas
      this.images=images
      const gl=this.gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:true,stencil:false,preserveDrawingBuffer:false})
      if(!gl)throw Error('WebGL 2 is unavailable.')
      canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true})
      canvas.addEventListener('webglcontextrestored',()=>{
        try{this.setup();this.lost=false}catch(err){this.error=err.message}
      })
      this.setup()
    }
    setup(){
      const {gl,images}=this
      this.sky=link(gl,skyVertex,skyFragment)
      this.shader=link(gl,meshVertex,meshFragment)
      gl.useProgram(this.sky.p)
      texture(gl,0,this.sky.galaxy,images.dustlane)
      texture(gl,1,this.sky.atlas,images.pelagos)
      texture(gl,2,this.sky.mist)
      this.big=upload(gl,gateway(false))
      this.small=upload(gl,gateway(true))
      this.platform=upload(gl,deck())
      this.rocks=[0,1,2].map(i=>upload(gl,meteor(i)))
      this.ship=upload(gl,skipper())
      gl.viewport(0,0,640,360)
      gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND)
    }
    draw(mesh,x,y,z,scale,rx=0,ry=0,rz=0,sy=scale,sz=scale){
      const {gl,shader:s}=this
      gl.uniformMatrix3fv(s.rotation,false,rotation(rx,ry,rz))
      gl.uniform3f(s.size,scale,sy,sz);gl.uniform3f(s.origin,x,y,z)
      gl.bindVertexArray(mesh.vao)
      gl.drawArrays(gl.TRIANGLES,0,mesh.count)
    }
    render(w){
      const {gl,shader:s,sky}=this
      if(this.lost||gl.isContextLost())return null
      const {t,pan,age,air,pulse,change:q,floor:f,reveal}=w
      const warp=w.warp(),shakeX=f.x-320,shakeY=f.y-304-w.g.camera.y
      gl.disable(gl.DEPTH_TEST)
      gl.bindVertexArray(null)
      gl.useProgram(sky.p)
      gl.uniform4f(sky.clock,t,q,warp,reveal)
      gl.uniform4f(sky.cam,pan,air,shakeX,shakeY)
      gl.uniform2f(sky.fx,pulse,0)
      gl.drawArrays(gl.TRIANGLES,0,3)
      gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST)
      gl.useProgram(s.p)
      gl.uniform2f(s.shake,shakeX,shakeY)
      gl.uniform4f(s.lights,t,pulse,warp,reveal)
      if(q<.54){
        const u=smooth(.5,18,age),x=320-(1-u)*190-pan*.37,y=144+air*.26+17*sin(t*.42)*(1-u)
        const z=-520+440*u+59*smooth(.06,.58,q),sz=1.23+.17*u+5.8*smooth(.06,.58,q)
        this.draw(this.big,x,y,z,sz,.17*cos(t*.55)*(1-u),.5*(1-u),t*.29)
        this.draw(this.small,x,y,z+9,sz,.11*cos(t*.55)*(1-u),.41*(1-u),-t*.62)
      }
      if(warp<.93){
        for(let i=0;i<(w.low?7:21);i++){
          const k=hash(i+21),u=mod(hash(i+66)+t*(.017+.012*k),1)
          const z=-840+u*712
          let x=320+(hash(i+77)-.5)*1520+(u-.5)*224-pan*(.32+u*.22)
          let y=140+(hash(i+130)-.5)*508+air*.5
          if(q<.54||reveal>0){
            x+=Math.sign(x-320)*(q<.54?185:120)
            if(reveal>0){const a=t*(.14+k*.21)+i*1.44;x=320+cos(a)*(378+345*k)-pan*.34;y=143+sin(a)*(82+116*k)}
          }
          this.draw(this.rocks[i%3],x,y,z,(10+47*k)*(1-warp),i+t*.62,t*.31+i*.74,t*(.87-k*.47))
        }
        for(let i=0;i<3;i++){
          const u=mod(t*(.102-i*.008)-i*.119+.094,1)
          const x=-354+u*1430-pan*.38,y=86+air*.23+82*sin(u*6.3+i*.67)+i*87
          const size=(1.35-i*.21)*(1-warp)
          this.draw(this.ship,x,y,-160-76*i,size,.4+.51*sin(u*11+i),.48*cos(u*5),.22*cos(u*6.3))
        }
      }
      // Wide enough to meet either side of the arena even at minimum zoom.
      this.draw(this.platform,f.left-shakeX,f.y-shakeY,0,f.zoom,0,0,0,1,f.zoom)
      return this.canvas
    }
  }
  R.Orbit=Orbit
})(globalThis.Riot)
