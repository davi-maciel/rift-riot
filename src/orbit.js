// Orbit Break, alternate WebGL 2 backdrop. A depth-buffered mesh pass sits
// between the sky shader and the game's unchanged 2D actor compositor.
// Textures belong to this renderer. The simulation owns all time and motion.
'use strict'
;((R)=>{
  const {sin,cos,PI,min,max,abs}=Math,tau=PI*2
  const {hash,smooth}=R
  const skyVertex=`#version 300 es
    out vec2 uv;
    void main(){
      vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(v*2.-1.,0.,1.);
      uv=vec2(v.x,1.-v.y);
    }`
  const skyFragment=R.orbitSky
  const meshVertex=`#version 300 es
    layout(location=0) in vec3 point;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec3 paint;
    layout(location=3) in float kind;
    uniform mat3 rotation;
    uniform vec3 size,origin;
    uniform vec2 shake;
    uniform vec4 lights;
    uniform vec3 hull;
    out vec3 n,tint,local;
    flat out float material;
    void main(){
      vec3 v=point;
      if(kind==8.){
        vec2 pivot=vec2(-.204,-.163/3.);
        float a=.32*sin(lights.x*1.29),c=cos(a),s=sin(a);
        v.xy=mat2(c,s,-s,c)*(v.xy-pivot)+pivot;
      }
      if(kind==9.){
        // The solar arrays turn on the shaft, independently of the bus.
        float a=.65*cos(lights.x*.93);
        float h=v.y+.029;
        v.y=h*cos(a)-.029;
        v.z=h*sin(a);
      }else if(kind==7.&&hull.x<3.5){
        vec2 q=vec2(v.x*2.,v.y/hull.y*2.-.27);
        v.z=.043*max(0.,1.-dot(q,q));
      }
      vec3 world=rotation*(v*size)+origin;
      vec2 vanishing=vec2(320.,148.)+shake;
      float w=1.-world.z/480.;
      vec2 proj=world.xy-vec2(320.,148.)+(vanishing-vec2(320.,180.))*w;
      gl_Position=vec4(proj*vec2(1./320.,-1./180.),.93*w-.24,w);
      n=rotation*normal;local=point;tint=paint;material=kind;
    }`
  const meshFragment=`#version 300 es
    precision highp float;
    in vec3 n,tint,local;
    flat in float material;
    uniform vec4 lights,region;
    uniform vec3 hull;
    uniform vec2 viewport;
    uniform sampler2D relay,keel,fleet,crown,reflection,trim;
    out vec4 color;
    #define time lights.x
    #define beat lights.y
    #define warp lights.z
    #define finale lights.w
    float sat(float x){return clamp(x,0.,1.);}
    float band(float x){return exp2(-abs(x));}
    float spark(vec2 uv,vec2 pos,float r){
      vec2 d=(uv-pos)*vec2(1.,hull.y);
      return band(length(d)*r)+.41*band(length(d*vec2(.33,4.))*r);
    }
    vec3 engine(vec2 uv,vec2 jet,float reach,vec3 hue){
      float d=jet.x-uv.x;
      float speed=1.+.08*sin(time*24.+jet.y*30.);
      float x=sat(d/(reach*speed));
      float flow=.77+.23*sin(125.*d+time*31.);
      float radius=(.003+(1.-x)*.021)*flow;
      float dist=abs(uv.y-jet.y)*hull.y;
      float exhaust=band(dist/radius*2.)*smoothstep(-.01,.015,d)*(1.-x);
      float halo=spark(uv,jet,61.);
      float streak=band(dist*346.)*(1.-smoothstep(.0,.52,d))*step(.0,d);
      return hue*(exhaust*1.91+.97*halo)+vec3(.73,.92,1.)*(streak+.39*halo);
    }
    vec4 ship(){
      vec2 tc=vec2(local.x,local.y/hull.y)+.5;
      float kind=hull.x;
      if(material>9.5){
        vec3 e=vec3(0.);
        if(kind<1.5){
          for(int i=0;i<4;i++)e+=engine(tc,vec2(.023,.46+.125*float(i)),.26,vec3(.08,.73,1.));
        }else if(kind<2.5){
          e=engine(tc,vec2(.048,.474),.52,vec3(1.,.33,.09))+engine(tc,vec2(.048,.673),.52,vec3(1.,.33,.09));
        }else e=engine(tc,vec2(.055,.53),.97,vec3(.14,.82,1.));
        float opacity=sat(max(e.r,max(e.g,e.b)));
        if(opacity<.015)discard;
        return vec4(e/max(.01,opacity),opacity*hull.z);
      }
      vec4 tex;
      if(kind<1.5)tex=texture(crown,tc,-.69);
      else tex=texture(fleet,tc*region.zw+region.xy,-.57);
      if(tex.a<.11)discard;
      vec3 lit=tex.rgb;
      float panel=pow(max(0.,cos(tc.x*5.+tc.y*.87+time*1.16)),33.);
      lit*=.97+.18*panel-.09*local.y;
      lit+=vec3(.29,.39,.53)*panel*smoothstep(.31,.84,tex.b);
      if(kind<1.5){
        float wave=sin(time*3.);
        lit+=vec3(1.,.21,.18)*spark(tc,vec2(.206,.04),51.)*sat(wave);
        lit+=vec3(1.,.45,.17)*spark(tc,vec2(.753,.33),61.)*sat(-wave);
        lit+=vec3(.97,.66,.22)*spark(tc,vec2(.1+.8*fract(.22*time),.574),42.);
      }
      if(kind>3.5)lit+=vec3(.5,.78,1.)*band((tc.x-.5-.46*sin(time*1.4))*46.);
      return vec4(lit,tex.a*hull.z);
    }
    vec3 steelFloor(){
      vec2 tc=vec2(local.x/1248.+.5,(local.z+122.)/216.);
      vec3 base=texture(keel,tc,-.58).rgb;
      vec2 dp=gl_FragCoord.xy/viewport;
      vec2 uv=vec2(dp.x,.27+.61*tc.y);
      float trim=smoothstep(.23,.28,tc.y)*(1.-smoothstep(.71,.77,tc.y));
      vec3 reflected=texture(reflection,uv).rgb*.52;
      reflected+=texture(reflection,uv+vec2(.004,.024)).rgb*.24;
      reflected+=texture(reflection,uv-vec2(.004,.024)).rgb*.24;
      float brushed=sin(1171.*tc.y+sin(tc.x*27.))*.017+.043*sin(71.*tc.x);
      float gloss=.12+.14*pow(tc.y,1.4)+.051*beat;
      vec3 surface=base*(.82+.14*trim);
      surface=mix(surface,reflected,gloss*trim);
      surface+=reflected*(.09+brushed);
      float track=band((tc.y-.199)*93.)+band((tc.y-.804)*93.);
      float moving=pow(abs(sin(19.*tc.x+time*2.14)),13.);
      surface+=vec3(.17,.77,1.)*track*(.28+.31*beat+.25*moving);
      surface+=vec3(.13,.05,.016)*finale+vec3(.116,.08,.23)*warp;
      return surface;
    }
    void main(){
      if(material>6.5){color=ship();return;}
      vec3 N=normalize(n);
      if(N.z<0.)N=-N;
      vec3 V=normalize(vec3(-.63,-.77,.46));
      float key=max(0.,dot(N,V));
      float rim=pow(1.-max(0.,N.z),3.);
      vec3 lit=tint*(vec3(.32,.34,.57)+key*vec3(.87,.75,.65));
      lit+=vec3(.12,.15,.28)*rim+vec3(.52,.48,.7)*pow(key,18.);
      float alpha=1.;
      if(material==1.){
        lit=tint*(1.21+.41*beat+.38*warp+.17*sin(time*4.+local.x*.33));
      }else if(material==2.){
        lit=steelFloor();
      }else if(material==3.){
        // Quantized key, crater occlusion and mineral flecks on the rocks.
        float rand=fract(sin(dot(floor(local*24.),vec3(7.34,53.17,9.46)))*581.56);
        float light=floor(6.*key+.37*rand)/6.;
        lit=tint*(vec3(.34,.32,.56)+light*vec3(1.15,1.13,.87))*(.88+.24*rand);
        lit+=vec3(.19,.35,.49)*smoothstep(.61,.94,rim+rand*.16);
        lit+=vec3(.41,.079,.008)*finale*(.28+key*.88);
        alpha=hull.z;
      }else if(material==4.){
        // Prism UVs run up each individual facet. Dark seams, coloured
        // internal reflections and the glint on a polished bevel stay put
        // as the stone rolls. Only the reflected light moves with the eye.
        float u=tint.x,v=tint.y,h=tint.z;
        float seam=min(min(u,1.-u),abs(v-.72)*2.6);
        float flash=pow(max(0.,dot(N,normalize(vec3(.24,-.38,1.)))),12.);
        float refract=sin(h*46.+v*7.+u*.77+N.x*2.);
        vec3 blue=mix(vec3(.11,.19,.69),vec3(.22,.94,1.),sat(.45+.55*refract));
        vec3 gem=mix(blue,vec3(.91,.27,.97),sat(.59-v*.57-.48*refract));
        float streak=band((v-.52+u*.12-h*.04)*24.);
        lit=gem*(.7+.26*h+.45*key)+vec3(.21,.51,.72)*rim;
        lit+=vec3(.73,.95,1.)*(flash+.53*streak+.43*band((u-.09)*36.));
        lit+=vec3(.39,.09,.043)*finale+vec3(.19,.23,.21)*step(.72,v);
        lit=mix(vec3(.09,.12,.34),lit,.52+.48*smoothstep(.0,.068,seam));
        alpha=hull.z;
      }else if(material==5.){
        vec4 tex=texture(relay,local.xy/256.+.5,-.55);
        if(tex.a<.21)discard;
        float a=atan(local.y,local.x);
        float r=length(local.xy);
        float glint=pow(max(0.,sin(2.*a+time*.64)),18.);
        float sheen=pow(max(0.,dot(N,normalize(vec3(.21,-.41,1.)))),22.);
        lit=tex.rgb*(.83+.28*key+.17*sheen)+vec3(.21,.23,.24)*glint*tex.r;
        float core=band((r-72.)*.39)*(.34+.61*warp+.25*sin(a*8.-time*4.));
        lit+=vec3(.12,.78,1.)*core;
        lit+=vec3(1.,.66,.21)*pow(abs(cos(a*4.)),115.)*band((r-112.)*.19)*(.53+.41*sin(time*3.-a*2.));
        alpha=tex.a*hull.z;
      }else if(material==6.){
        lit=texture(trim,vec2(local.x/1248.+.5,.902+.00172*local.y)).rgb*.96;
      }
      color=vec4(lit,alpha);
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
      const normal=n.map(x=>x/d),color=typeof col==='number'?rgb(col):null
      for(const [i,p] of [a,b,c].entries())this.data.push(...p,...normal,...(color||col[i]),mat)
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
  // The gate has a fluted stern and a shaped ceramic shell. UVs on its
  // front are projected from the same orthographic painting as the sprite.
  function gateway(inner){
    const g=new Geometry()
    for(let i=0;i<96;i++){
      const a=i*tau/96,b=a+tau/96
      if(inner){
        g.arc(63,67,1,13,a,b,shadow)
        if(i%2===0){
          g.arc(63.4,66.6,1.6,1,a+.01,b+.042,i%12?ice:orange,1)
          g.arc(62.5,63.5,-5,7,a,b,steel)
        }
        if(i%12===0){
          g.box(63,0,2,7,7,6,mid,0,a)
          g.box(62,0,5,2,4,2,orange,1,a)
          g.box(63,0,-6,5,4,8,ice,1,a)
        }
      }else{
        const shape=[[66,1],[71,3],[76,1],[80,-2],[91,-2],[98,2],[104,5],[112,5],[119,1],[128,1]]
        const at=(k,u)=>[cos(u)*shape[k][0],sin(u)*shape[k][0],shape[k][1]]
        for(let j=1;j<shape.length;j++)g.quad(at(j-1,a),at(j-1,b),at(j,b),at(j,a),ivory,5)
        g.arc(68,115,-3,15,a,b,i%3?mid:steel)
        g.arc(113,117,-7,3,a,b,i%4?steel:orange,i%4?0:1)
        g.arc(70,114,-16,5,a,b,shadow)
        if(i%3===0)g.box(115,0,-8,5,5,17,steel,0,a)
        if(i%12===0){
          g.box(116,0,-10,18,9,18,0xab653d,0,a)
          g.box(114,0,-15,23,5,6,orange,1,a)
        }
      }
    }
    return g
  }
  function deck(){
    const g=new Geometry()
    g.quad([-624,0,-122],[624,0,-122],[624,0,94],[-624,0,94],steel,2)
    g.quad([-624,0,94],[624,0,94],[624,40,94],[-624,40,94],mid,6)
    g.box(0,0,95,1248,2,2,shadow)
    for(let j=-10;j<=10;j++){
      const x=j*60
      g.box(x,4,96,46,4,3,shadow)
      g.box(x,4,98,28,1.1,1,j%3?ice:0xff569a,1)
    }
    return g
  }
  // Sculpt craters into the surface itself. The stone and crystal clusters
  // share the body's orientation, so peaks self-occlude as it tumbles.
  function meteor(seed,crystal){
    const g=new Geometry(),n=46,rows=27
    const random=i=>hash(i+137*seed)
    const pits=Array.from({length:27},(_,i)=>{
      const a=random(3*i)*tau,b=Math.asin(random(3*i+1)*2-1)
      return [cos(a)*cos(b),sin(b),sin(a)*cos(b),.10+random(3*i+2)**2*.28]
    })
    function core(x,y,z){
      let radius=.908+.073*sin(7*x+5*z+seed)+.057*cos(9*y-3*z+seed)
      let ao=.92
      for(const [a,b,c,width] of pits){
        const d2=2*(1-a*x-b*y-c*z)/(width*width)
        if(d2>1.62)continue
        const d=Math.sqrt(max(0,d2))
        const bowl=1-smooth(.34,.92,d),lip=1-smooth(.01,.32,abs(d-.91))
        radius+=width*(.18*lip-.52*bowl)
        ao=ao*(1-.44*bowl)+.31*lip
      }
      return [x*radius,y*radius*.86,z*radius*.87,ao]
    }
    const verts=[]
    for(let j=0;j<=rows;j++){
      const row=[],b=(j/rows-.5)*PI
      for(let i=0;i<n;i++){
        const a=(i+(j%2)*.5)*tau/n
        row.push(core(cos(a)*cos(b),sin(b),sin(a)*cos(b)))
      }
      verts.push(row)
    }
    const facet=(a,b,c)=>{
      const base=(a[3]+b[3]+c[3])/3
      const color=(Math.round(148*base)<<16)|(Math.round(132*base)<<8)|min(255,Math.round(185*base))
      g.tri(a.slice(0,3),b.slice(0,3),c.slice(0,3),color,3)
    }
    for(let r=1;r<=rows;r++)for(let i=0;i<n;i++){
      const j=(i+1)%n,A=verts[r-1],B=verts[r]
      if(r%2){facet(A[i],A[j],B[i]);facet(B[i],A[j],B[j])}
      else{facet(A[i],A[j],B[j]);facet(A[i],B[j],B[i])}
    }
    if(crystal)for(let i=0;i<7;i++){
      const tilt=i*2.4+.2,ca=cos(tilt),sa=sin(tilt),w=i===0?.235:.083+random(88+i)*.096
      const length=i===0?1.49:1.09+random(97+i)*.29
      const axis=(l,x,z)=>[(x+.29)*ca-l*sa,x*sa+(l+.03)*ca,z+.38*cos(5*i)]
      const tip=axis(length,.035,0)
      const p=(a,l)=>axis(l,cos(a)*w,sin(a)*w)
      for(let j=0;j<6;j++){
        const a=j*tau/6,b=(j+1)*tau/6,h=(j+.5)/6
        const A=p(a,length-w*1.25),B=p(b,length-w*1.25)
        g.tri(p(a,.44),p(b,.44),B,[[0,0,h],[1,0,h],[1,.72,h]],4)
        g.tri(p(a,.44),B,A,[[0,0,h],[1,.72,h],[0,.72,h]],4)
        g.tri(A,B,tip,[[0,.72,h],[1,.72,h],[.5,1,h]],4)
      }
    }
    return g
  }
  // Raised hulls retain their illustrated liveries. Local coordinates carry
  // the UVs through the ship's bank. The Crown dish has an independent pivot.
  function vessel(key){
    const g=new Geometry(),aspect=key==='crown'?1/3:R.tiles[key][4]/R.tiles[key][3]
    const quad=(left,top,right,bottom,kind,depth=0)=>{
      const point=(u,v)=>[u-.5,(v-.5)*aspect,depth]
      const nx=kind===7?10:1,ny=kind===7?6:1
      for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
        const u=left+(right-left)*i/nx,v=top+(bottom-top)*j/ny
        const x=left+(right-left)*(i+1)/nx,y=top+(bottom-top)*(j+1)/ny
        g.quad(point(u,v),point(x,v),point(x,y),point(u,y),ivory,kind)
      }
    }
    const {dish}=R
    if(key==='crown'){
      quad(0,0,dish.min,dish.v,7)
      quad(dish.max,0,1,dish.v,7)
      quad(0,dish.v,1,1,7)
      quad(dish.min,0,dish.max,dish.v,8)
    }else if(key==='satellite'){
      quad(0,0,.34,1,9)
      quad(.34,0,.65,1,7)
      quad(.65,0,1,1,9)
    }else quad(0,0,1,1,7)
    if(R.engines[key])quad(-1,.19,.24,1.09,10,.019)
    return g
  }
  // Yaw and pitch fix the axle in space. Apply the spin in local space so
  // both gate rotors keep their common axis while counter-rotating.
  function rotation(rx,ry,rz){
    const sx=sin(rx),cx=cos(rx),sy=sin(ry),cy=cos(ry),sz=sin(rz),cz=cos(rz)
    return [cy*cz+sy*sx*sz,cx*sz,-sy*cz+cy*sx*sz, -cy*sz+sy*sx*cz,cx*cz,sy*sz+cy*sx*cz,sy*cx,-sx,cy*cx]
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
    if(img){
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      if(unit!==3)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    }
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
      canvas.width=1280;canvas.height=720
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
      texture(gl,3,this.sky.storm,images.tempest)
      texture(gl,4,this.sky.passage,images.passage)
      const paths=R.lightPaths()
      gl.activeTexture(gl.TEXTURE11)
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,paths.width,paths.height,0,gl.RG,gl.UNSIGNED_BYTE,paths.data)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      gl.uniform1i(this.sky.paths,11)
      gl.useProgram(this.shader.p)
      const s=this.shader
      texture(gl,5,s.relay,images.relay)
      texture(gl,6,s.keel,images.keel)
      texture(gl,7,s.fleet,images.astral)
      texture(gl,8,s.crown,images.crown)
      texture(gl,9,s.trim,images.decks)
      // A small filtered mirror of the sky and geometry, kept on the GPU.
      // One blit, no CPU pixel transfer and no recursive deck reflections.
      this.mirror=gl.createFramebuffer()
      gl.activeTexture(gl.TEXTURE10)
      const reflected=gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D,reflected)
      gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,384,216)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
      gl.uniform1i(s.reflection,10)
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,this.mirror)
      gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,reflected,0)
      if(gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)
        throw Error('Unable to allocate deck reflection')
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null)
      this.big=upload(gl,gateway(false))
      this.small=upload(gl,gateway(true))
      this.platform=upload(gl,deck())
      this.rocks=[0,1,2,3].map(i=>upload(gl,meteor(i,i>=2)))
      this.ships={}
      for(const [i,key] of ['crown','shuttle','racer','satellite'].entries()){
        const tile=R.tiles[key]
        const rect=tile?tile.slice(1).map((x,j)=>x/(j%2?images.astral.height:images.astral.width)):[0,0,1,1]
        this.ships[key]={mesh:upload(gl,vessel(key)),rect,index:i+1}
      }
      gl.viewport(0,0,this.canvas.width,this.canvas.height)
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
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
      const dst=w.c.canvas
      if(this.canvas.width!==dst.width||this.canvas.height!==dst.height){
        this.canvas.width=dst.width;this.canvas.height=dst.height
        gl.viewport(0,0,dst.width,dst.height)
      }
      const warp=w.warp(),shakeX=f.x-320,shakeY=f.y-304-w.g.camera.y
      gl.disable(gl.DEPTH_TEST)
      gl.bindVertexArray(null)
      gl.useProgram(sky.p)
      gl.uniform4f(sky.clock,t,q,warp,reveal)
      gl.uniform4f(sky.cam,pan,air,shakeX,shakeY)
      const {home,gate,planet,hole}=w.flight
      gl.uniform4f(sky.home,home.u(.822),home.v(.443),home.u(.126),home.v(.15))
      gl.uniform4f(sky.giant,planet.x-96,planet.y-144,planet.r*.693,0)
      gl.uniform4f(sky.lens,hole.x,hole.y,hole.r,hole.front)
      gl.uniform3f(sky.flight,gate.x,gate.y,w.low?0:1)
      gl.drawArrays(gl.TRIANGLES,0,3)
      gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST)
      gl.useProgram(s.p)
      gl.uniform2f(s.shake,shakeX,shakeY)
      gl.uniform4f(s.lights,t,pulse,warp,reveal)
      gl.uniform2f(s.viewport,dst.width,dst.height)
      gl.enable(gl.BLEND)
      const {eyeX,eyeY}=w.flight.deck
      const body=b=>{
        // Reconstruct world positions at each body's depth. Each centre
        // projects to precisely the same screen point as its painted sprite.
        const k=1-b.depth/480
        const x=320+(b.x-eyeX)*k,y=148+(b.y-eyeY)*k
        if(b.key){
          const {mesh,rect,index}=this.ships[b.key]
          gl.uniform3f(s.hull,index,b.height/b.width,b.alpha)
          gl.uniform4fv(s.region,rect)
          this.draw(mesh,x,y,b.depth,b.width*k,b.bank,0,b.rotation)
        }else{
          const mesh=this.rocks[(b.crystal?2:0)+b.i%2]
          gl.uniform3f(s.hull,0,1,b.alpha)
          this.draw(mesh,x,y,b.depth,b.width*.53*k,b.i+t*.28,t*.41+b.i*.6,b.spin)
        }
      }
      for(const b of w.flight.bodies)if(b.depth< -303)body(b)
      if(gate.alpha>0){
        const z=-303,k=1-z/480
        const x=320+(gate.x-eyeX)*k,y=148+(gate.y-eyeY)*k
        const size=gate.r/128*k
        gl.uniform3f(s.hull,0,1,gate.alpha)
        this.draw(this.big,x,y,z,size,gate.tilt,gate.yaw,gate.spin)
        this.draw(this.small,x,y,z,size,gate.tilt,gate.yaw,gate.roll)
      }
      for(const b of w.flight.bodies)if(b.depth>=-303)body(b)
      gl.disable(gl.BLEND)
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,this.mirror)
      gl.blitFramebuffer(0,0,dst.width,dst.height,0,0,384,216,gl.COLOR_BUFFER_BIT,gl.LINEAR)
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      this.draw(this.platform,f.left-shakeX,f.y-shakeY,0,f.zoom,0,0,0,f.zoom,f.zoom)
      return this.canvas
    }
  }
  R.Orbit=Orbit
})(globalThis.Riot)
