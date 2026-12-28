// The armillary sits behind the fighters. Its clock is purely visual and
// shared by both screens. No selection, match or replay state is mutated.
'use strict'
;((R)=>{
  const {sin,cos,PI}=Math,tau=PI*2,eye=920
  const width=1280,height=720
  const surface=()=>{
    const canvas=document.createElement('canvas')
    canvas.width=width;canvas.height=height
    return canvas
  }
  // Columns of the orbit's local frame, looking down the camera's -Z.
  function frame(bank,incline){
    const x=cos(bank),y=sin(bank),a=cos(incline),b=sin(incline)
    return [x,y,0,-y*a,x*a,b,y*b,-x*b,a]
  }
  const along=(m,r,theta)=>{
    const x=r*cos(theta),y=r*sin(theta)
    return [m[0]*x+m[3]*y,m[1]*x+m[4]*y,m[5]*y]
  }
  function orbits(t){
    const high=frame(.35+.21*sin(t*.21+.57),1.07+.14*sin(t*.23))
    const low=frame(-.48+.23*sin(t*.17-.52),-1.11+.16*cos(t*.24+.25))
    const polar=frame(1.3+.48*cos(t*.18),.61+.29*sin(t*.24))
    const wide=frame(-.22+.1*cos(t*.18),1.28+.06*sin(t*.31))
    // Frame, radius, band half-width, bevel depth, spin, material, jewel.
    return [
      [high,238,8,4.5,.049*t,0],
      [high,255,1.55,1,.049*t,1,5],
      [high,262,.59,.44,.034*t,1],
      [low,205,5,3.4,-.037*t+.3,0],
      [low,218,1.1,.86,-.057*t+.6,1,4],
      [polar,153,2.8,1.6,.064*t+.2,0],
      [polar,160,.76,.55,.064*t,1],
      [wide,305,.77,.5,-.025*t+.4,2,3.6],
      [wide,312,.44,.3,-.025*t,2]
    ]
  }
  // Painted once at startup. Use the same sky behind both render paths.
  function atmosphere(){
    const canvas=surface(),c=canvas.getContext('2d')
    c.scale(width/640,height/360)
    c.fillStyle='#06051c';c.fillRect(0,0,640,360)
    const light=(x,y,w,h,angle,color)=>{
      c.save();c.translate(x,y);c.rotate(angle);c.scale(w,h)
      const g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    }
    c.globalCompositeOperation='lighter'
    light(300,172,430,214,-.22,'#15134e')
    light(50,128,186,98,-.47,'#04456da8')
    light(583,166,190,110,-.45,'#740e43a3')
    light(370,258,349,76,-.23,'#31146192')
    light(226,65,267,68,-.36,'#1828858b')
    let seed=15473
    const rand=()=>((seed=seed*16807%2147483647)/2147483647)
    for(let i=0;i<460;i++){
      const x=rand()*640,y=rand()*360,r=rand()**5*.68+.18
      c.globalAlpha=.14+.52*rand()
      c.fillStyle=i%4?'#98c5ff':'#fedcff'
      c.beginPath();c.arc(x,y,r,0,tau);c.fill()
      if(r>.66){
        light(x,y,6,6,0,'#405ed48f')
        if(i%2)light(x,y,10,.4,0,'#bad3ff7b')
      }
    }
    c.globalAlpha=1
    light(318,163,240,184,0,'#23108178')
    light(236,121,138,122,-.34,'#1232a165')
    light(423,205,154,99,-.52,'#7c0c6357')
    for(const [x,y,col] of [[221,96,'#24ceff'],[418,223,'#ff247c']]){
      light(x,y,95,52,-.12,col+'33')
      light(x,y,186,2,-.05,col+'31')
      light(x,y,132,.46,-.05,col+'64')
    }
    const g=c.createRadialGradient(320,160,95,320,160,150)
    g.addColorStop(0,'#243aae20');g.addColorStop(.44,'#4366fb97')
    g.addColorStop(.55,'#5140dd58');g.addColorStop(1,'#15036800')
    c.fillStyle=g;c.fillRect(160,0,320,320)
    return canvas
  }

  const vertex=`#version 300 es
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec2 uv;
    uniform mat3 basis;
    uniform vec3 offset;
    uniform vec4 shape;
    uniform int part;
    out vec3 world,axis;
    out vec2 st;
    void main(){
      st=uv;
      axis=basis*normal;
      if(part==0){
        gl_Position=vec4(position.xy,1.,1.);
        return;
      }
      vec3 q=position*shape.x;
      if(part==1)q=vec3(position.xy*(shape.x+shape.y*uv.y),position.z*shape.z);
      world=basis*q+offset;
      float w=1.-world.z/920.;
      gl_Position=vec4(world.x/320.,world.y/180.+w/9.,-world.z/650.,w);
    }`
  const fragment=`#version 300 es
    precision highp float;
    precision highp int;
    uniform sampler2D sky;
    uniform highp sampler3D grain;
    uniform vec4 shape;
    uniform float time,phase;
    uniform int part;
    uniform mat3 basis;
    in vec3 world,axis;
    in vec2 st;
    out vec4 color;
    const vec3 ice=vec3(.17,.9,1.);
    const vec3 ruby=vec3(1.,.16,.43);
    const vec3 pearl=vec3(.86,.91,1.);
    const vec3 night=vec3(.025,.031,.13);
    const vec3 lilac=vec3(.65,.52,1.);
    float sq(float v){return v*v;}
    float line(float v,float halfWidth){
      float aa=max(.0001,fwidth(v)*.58);
      return 1.-smoothstep(halfWidth-aa,halfWidth+aa,abs(v));
    }
    // Long rectangular studio lights, reflected across the polished bevels.
    vec3 studio(vec3 r,vec3 hue){
      float v=r.y+.43*r.x-.27*r.z;
      vec3 c=night+vec3(.16,.15,.42)*(.5+.5*r.y);
      c+=hue*(.56*line(v-.45,.17)+.31*line(v+.23,.23));
      c+=pearl*(.85*line(v-.69,.055)+.51*line(v+.55,.093));
      c+=vec3(.44,.36,.87)*line(v+.85,.11);
      c+=mix(ice,ruby,.5+.5*r.z)*.68*line(r.x-r.z*.55-.16,.096);
      return c;
    }
    vec3 band(vec3 n,vec3 view,vec3 hue){
      vec3 reflected=reflect(-view,n);
      float tilt=abs(dot(n,view));
      float u=st.x-phase;
      float edge=abs(st.y);
      float angular=6.283185*u;
      float glint=pow(.5+.5*cos(angular*3.+phase*5.),27.);
      vec3 metal=studio(reflected,hue);
      vec3 film=.5+.5*cos(vec3(4.8,2.1,1.)+tilt*5.+2.4*sin(angular*2.));
      metal*=.64+.36*film;
      metal+=.08*film+.36*glint*hue;
      // Two enamel inlays, machined joints and polished connector plates.
      if(shape.w<.5){
        float d=abs(fract(u*9.)-.5);
        float stripe=line(edge-.44,.097);
        float seam=line(d-.473,.012);
        float plated=smoothstep(.445,.459,d);
        float outer=smoothstep(.69,.85,edge);
        vec3 gold=vec3(.67,.4,.13)+metal*vec3(.55,.4,.29);
        metal=mix(metal,gold,plated);
        metal*=1.-.76*seam;
        metal=mix(metal,night+.15*hue,stripe*(1.-plated));
        metal+=hue*.81*line(edge-.44,.044)*(1.-plated);
        metal+=outer*(.09+.19*glint)*hue;
        metal+=pearl*line(edge-.75,.036)*.52;
      }else{
        metal=mix(metal,hue,.53)+.12*pearl;
        metal*=shape.w>1.5?.52:.8;
      }
      float depth=smoothstep(-240.,210.,world.z);
      return mix(night,metal,.4+.41*depth)+.12*glint*pearl;
    }
    float field(vec3 u){return texture(grain,u).r;}
    // A second, refracted set of meridians on the back wall of the glass.
    float meridians(vec3 v){
      vec2 degrees=vec2(atan(v.z,v.x),asin(clamp(v.y,-1.,1.)));
      vec2 angle=degrees*vec2(10.,10.);
      vec2 d=sin(angle);
      return max(line(d.x,.018),line(d.y,.018))*(1.-smoothstep(.94,1.,abs(v.y)));
    }
    vec3 glass(vec3 n,vec3 view,vec3 hue){
      float facing=max(0.,dot(n,view));
      float rim=pow(1.-facing,1.9);
      vec3 lens=refract(-view,n,1./1.38);
      vec3 back=normalize(n-2.*dot(lens,n)*lens);
      vec3 dir=normalize(transpose(basis)*n);
      vec3 other=transpose(basis)*back;
      // Curl the vapor inside the sphere separately from the longitude cage.
      vec3 p=dir*.117+vec3(.19,.42,.75);
      float a=field(p+time*.0015);
      vec3 q=p+vec3(.039*a,-.019*a+time*.0011,.013*a);
      float cloud=.46*a+.29*field(q*2.2)+.16*field(q*5.4)+.09*field(q*13.);
      float vein=smoothstep(.4,.76,cloud);
      vec3 surface=mix(night,vec3(.24,.1,.59),vein);
      surface+=hue*(.19*vein+smoothstep(.64,.8,cloud)*.46);
      surface+=.08*pearl*meridians(other)+.22*(hue+pearl)*meridians(dir);
      float seam=dot(normalize(vec3(.17,.8,.25)),dir);
      surface+=.45*hue*line(seam,.008)+.23*pearl*line(seam+.017,.002);
      vec3 r=reflect(-view,n);
      vec3 glints=studio(r,hue);
      surface+=glints*(.08+.55*rim);
      surface+=hue*(.19+.78*rim)*pow(1.-facing,.7);
      surface+=pearl*.44*pow(1.-facing,5.);
      float fresnel=line(facing-.14,.036);
      surface+=fresnel*hue*.38;
      return surface;
    }
    void main(){
      if(part==0){
        color=texture(sky,st);
        return;
      }
      if(part==4){
        vec2 p=st*2.-1.;
        float r=length(p),taper=1.-smoothstep(.15,1.,r);
        float flare=.48/(1.+90.*r*r)+.85/(1.+sq(116.*p.y)+sq(p.x*2.6));
        flare+=.54/(1.+sq(120.*p.x)+sq(p.y*7.));
        color=vec4(mix(ice,ruby,smoothstep(-90.,90.,world.x))*flare*taper,1.);
        return;
      }
      vec3 n=normalize(axis),view=normalize(vec3(0.,0.,920.)-world);
      vec3 hue=mix(ice,ruby,smoothstep(-155.,155.,world.x));
      vec3 c;
      if(part==1)c=band(n,view,hue);
      else if(part==2)c=glass(n,view,hue);
      else c=studio(reflect(-view,n),hue)*.54+hue*(.4+.36*abs(dot(n,view)));
      // Shape the light behind both fighter silhouettes and the top title
      // without baking UI silhouettes into the planet or the star field.
      vec2 q=world.xy/(1.-world.z/920.);
      float title=smoothstep(83.,145.,q.y)*(1.-smoothstep(55.,175.,abs(q.x)));
      float wings=smoothstep(106.,195.,abs(q.x));
      float faces=wings*(1.-smoothstep(55.,147.,abs(q.y-23.)));
      float shade=.93-.12*wings-.22*faces-.38*title;
      color=vec4(c*shade,1.);
    }`

  // Three indexed surfaces use the same vertex layout. The ring's cross
  // section carries its own radial coordinate so each rail can be sized
  // without rebuilding the mesh. The jewels use flat, triangular facets.
  function mesh(gl,vertices,indices){
    const vao=gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW)
    for(let i=0;i<3;i++){
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,32,i*12)
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
    return {vao,count:indices.length}
  }
  function lathe(gl,profile,steps){
    const vertices=[],indices=[],rows=profile.length
    for(let i=0;i<=steps;i++){
      const u=i/steps,x=cos(tau*u),y=sin(tau*u)
      for(let j=0;j<rows;j++){
        const [r,h,n,v,s]=profile[j]
        vertices.push(r*x,r*y,h,n*x,n*y,v,u,s)
        if(i&&j){
          const k=i*rows+j
          indices.push(k-rows-1,k-1,k,k-rows-1,k,k-rows)
        }
      }
    }
    return mesh(gl,vertices,indices)
  }
  function jewel(gl){
    const vertices=[],indices=[]
    for(let i=0;i<6;i++)for(const sign of [-1,1]){
      const a=i*tau/6,b=a+tau/6
      const nx=cos((a+b)/2),ny=sin((a+b)/2)
      for(const [x,y,z] of [[cos(a),sin(a),0],[cos(b),sin(b),0],[0,0,sign*1.55]]){
        indices.push(indices.length)
        vertices.push(x,y,z,nx,ny,sign*.56,0,0)
      }
    }
    return mesh(gl,vertices,indices)
  }
  function gpu(sky){
    const canvas=surface()
    const gl=canvas.getContext('webgl2',{alpha:false,depth:true,antialias:true,preserveDrawingBuffer:true})
    if(!gl)return null
    const program=gl.createProgram()
    for(const [name,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(name)
      gl.shaderSource(shader,source);gl.compileShader(shader)
      gl.attachShader(program,shader);gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    const u={}
    for(const name of ['basis','offset','shape','part','time','phase'])u[name]=gl.getUniformLocation(program,name)
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sky)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    // A small periodic volume keeps the vapor seamless as the globe turns.
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_3D,gl.createTexture())
    gl.uniform1i(gl.getUniformLocation(program,'grain'),1)
    let seed=57
    const pixels=new Uint8Array(64*64*64)
    for(let i=0;i<pixels.length;i++){
      seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5
      pixels[i]=seed&255
    }
    gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,64,64,64,0,gl.RED,gl.UNSIGNED_BYTE,pixels)
    gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.generateMipmap(gl.TEXTURE_3D)
    const quad=mesh(gl,[-1,1,0,0,0,1,0,0,-1,-1,0,0,0,1,0,1,1,-1,0,0,0,1,1,1,1,1,0,0,0,1,1,0],[0,1,2,0,2,3])
    const globe=lathe(gl,Array.from({length:61},(_,i)=>{
      const a=(i/60-.5)*PI
      return [cos(a),sin(a),cos(a),sin(a),0]
    }),112)
    const ring=lathe(gl,[
      [1,.44,1,0,1],[1,.8,.83,.56,.92],[1,1,0,1,.69],[1,1,0,1,-.69],
      [1,.8,-.83,.56,-.92],[1,.44,-1,0,-1],[1,-.44,-1,0,-1],
      [1,-.8,-.83,-.56,-.92],[1,-1,0,-1,-.69],[1,-1,0,-1,.69],
      [1,-.8,.83,-.56,.92],[1,-.44,1,0,1],[1,.44,1,0,1]
    ],192)
    const gem=jewel(gl),flat=frame(0,0),origin=[0,0,0]
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LEQUAL)
    gl.blendFunc(gl.ONE,gl.ONE)
    function draw(part,model,m,r,originPt=origin,w=0,h=0,material=0){
      gl.uniform1i(u.part,part)
      gl.uniformMatrix3fv(u.basis,false,m)
      gl.uniform3fv(u.offset,originPt)
      gl.uniform4f(u.shape,r,w,h,material)
      gl.bindVertexArray(model.vao)
      gl.drawElements(gl.TRIANGLES,model.count,gl.UNSIGNED_SHORT,0)
    }
    return {canvas,lost:()=>gl.isContextLost(),draw(t,shot){
      gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.uniform1f(u.time,t)
      draw(0,quad,flat,1)
      draw(2,globe,frame(-.52,t*.22),119+shot*4)
      const lights=[]
      for(const [m,r,w,h,spin,material,size] of orbits(t)){
        gl.uniform1f(u.phase,spin)
        draw(1,ring,m,r,origin,w,h,material)
        if(size)for(const side of [0,1]){
          const pos=along(m,r,spin*tau+side*PI)
          draw(3,gem,frame(t*.7+side,t*.81+spin),size,pos)
          lights.push([pos,size])
        }
      }
      gl.enable(gl.BLEND)
      gl.depthMask(false)
      for(const [pos,size] of lights){
        pos[2]+=size
        draw(4,quad,flat,size*6,pos)
      }
      gl.depthMask(true)
      gl.disable(gl.BLEND)
    }}
  }
  // Approximate the volume for the software path with two counter-rotating
  // layers. Sample a small smooth noise tile only once, never per frame.
  function mist(){
    const layer=document.createElement('canvas')
    layer.width=layer.height=256
    const c=layer.getContext('2d'),image=c.createImageData(256,256)
    let seed=149
    const tile=Float32Array.from({length:4096},()=>(seed=seed*16807%2147483647)/2147483647)
    const texel=(x,y)=>tile[(y&63)*64+(x&63)]
    function field(x,y){
      const i=Math.floor(x),j=Math.floor(y)
      x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y)
      return (texel(i,j)*(1-x)+texel(i+1,j)*x)*(1-y)+(texel(i,j+1)*(1-x)+texel(i+1,j+1)*x)*y
    }
    for(let k=0;k<65536;k++){
      const x=(k&255)/20,y=(k>>8)/20
      const a=field(x,y),u=x+a*1.9,v=y-a*.76
      const w=.46*a+.31*field(2*u,2*v)+.15*field(5*u,5*v)+.08*field(11*u,11*v)
      const intensity=1.75*Math.max(0,w-.34)
      image.data.set([103*intensity,62*intensity,163*intensity,255],k*4)
    }
    c.putImageData(image,0,0)
    return layer
  }
  // A depth split at the equator keeps the near and far rails on the
  // correct sides of the planet even when a GPU context is unavailable.
  function projected(sky){
    const canvas=surface(),c=canvas.getContext('2d',{alpha:false})
    c.scale(width/640,height/360)
    const point=([x,y,z])=>[320+x*eye/(eye-z),160-y*eye/(eye-z)]
    const polish=c.createLinearGradient(36,280,604,40)
    ;['#3a5b96','#66eeff','#1a2462','#859eed','#622977','#e677a5','#811958'].forEach((col,i)=>polish.addColorStop(i/6,col))
    const cloud=mist(),orb=c.createRadialGradient(320,160,5,320,160,126)
    ;['#080922','#100939','#201358','#4438a9','#9a8bff'].forEach((col,i)=>orb.addColorStop([0,.53,.8,.92,1][i],col))
    const edge=c.createLinearGradient(201,160,439,160)
    ;['#41f1ffca','#236ffc45','#6633de0c','#d413a84c','#ff75e7b0'].forEach((col,i)=>edge.addColorStop(i/4,col))
    const stroke=(w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.stroke()}
    function rail(m,r,w,spin,material,front){
      const start=(m[5]>0)===front?0:PI
      c.beginPath()
      for(let i=0;i<=88;i++)c.lineTo(...point(along(m,r,start+i*PI/88)))
      c.globalAlpha=(front?.75:.43)*(material===2?.65:1)
      if(material===0){
        const thick=w*(front?1.46:1.06)
        stroke(thick+1.2,'#08082b')
        stroke(thick,polish)
        stroke(thick*.64,'#12154ebf')
        c.setLineDash([r*.46,r*.056])
        c.lineDashOffset=spin*tau*r
        stroke(thick*.25,polish)
        c.setLineDash([])
      }else stroke(w,polish)
      c.globalAlpha=1
    }
    function planet(r,t){
      c.save()
      c.beginPath();c.arc(320,160,r,0,tau)
      c.fillStyle=orb;c.fill();c.clip()
      c.globalCompositeOperation='lighter'
      c.globalAlpha=.63
      c.fillStyle=edge;c.fill()
      stroke(2.7,'#d6e5ff')
      for(const a of [t*.11,-t*.08]){
        c.save();c.translate(320,160);c.rotate(a)
        c.globalAlpha=.45;c.drawImage(cloud,-r,-r,r*2,r*2);c.restore()
      }
      const m=frame(-.52,t*.22+.84)
      for(let i=-8;i<=8;i++){
        if(i>=0){
          const a=i*PI/9
          c.beginPath()
          for(let j=0;j<=72;j++){
            const b=j*PI/36,x=r*cos(a)*cos(b),y=r*sin(a)*cos(b),z=r*sin(b)
            c.lineTo(...point([x*m[0]+y*m[3]+z*m[6],x*m[1]+y*m[4]+z*m[7],y*m[5]+z*m[8]]))
          }
          stroke(.55,'#a4bfff66')
        }
        c.beginPath()
        const a=i*PI/18
        for(let j=0;j<=72;j++){
          const p=along(m,r*cos(a),j*PI/36)
          c.lineTo(...point(p.map((v,k)=>v+r*sin(a)*m[k+6])))
        }
        stroke(i?.55:1,i?'#a4bfff66':'#ffe5b4ae')
      }
      c.restore()
    }
    return {canvas,draw(t,shot){
      c.drawImage(sky,0,0,640,360)
      const rings=orbits(t)
      for(const front of [false,true]){
        if(front)planet(119+shot*4,t)
        for(const [m,r,w,,spin,material,size] of rings){
          rail(m,r,w,spin,material,front)
          if(!size)continue
          const p=along(m,r,spin*tau)
          const [x,y]=point((p[2]>0)===front?p:p.map(v=>-v))
          c.save();c.translate(x,y)
          const jewel=x<320?'#4cfafe':'#ff5188'
          const glow=c.createRadialGradient(0,0,0,0,0,size*4)
          glow.addColorStop(0,jewel+'7e');glow.addColorStop(1,jewel+'00')
          c.fillStyle=glow;c.fillRect(-size*4,-size*4,size*8,size*8)
          c.scale(size*(.73+.23*sin(t)),size)
          c.beginPath();c.moveTo(0,-1);c.lineTo(1,.1);c.lineTo(0,1);c.lineTo(-1,.1);c.closePath()
          c.fillStyle=jewel;c.fill()
          c.beginPath();c.moveTo(0,-1);c.lineTo(1,.1);c.lineTo(0,.1);c.fillStyle='#fff';c.fill()
          c.restore()
        }
      }
    }}
  }
  let sky,device,lastTime,lastShot
  R.versusBackdrop=(p,a)=>{
    if(!sky){
      sky=atmosphere()
      try{device=gpu(sky)}catch(e){console.warn('Using projected orbits.',e)}
      if(!device)device=projected(sky)
    }
    const shot=a.screen==='versus'?1:0
    const t=p.lowFX?0:a.tick/60+shot*Math.min(a.elapsed||0,90)/48
    // A lost context also invalidates a cached, reduced-motion frame.
    if(device.lost?.()){
      device=projected(sky)
      lastTime=undefined
    }
    if(lastTime!==t||lastShot!==shot){
      device.draw(t,shot)
      lastTime=t;lastShot=shot
    }
    const c=p.c
    c.save()
    c.globalAlpha=1;c.globalCompositeOperation='source-over';c.imageSmoothingEnabled=true
    c.drawImage(device.canvas,0,0,640,360)
    // The solo picker puts unboxed type above and below the moving rings.
    // Give those regions negative fill, leaving the middle at full exposure.
    if(a.screen==='select'&&a.selection===null){
      const fade=c.createLinearGradient(0,0,0,320)
      fade.addColorStop(0,'#05032186')
      fade.addColorStop(.08,'#050321a3')
      fade.addColorStop(.21,'#05032100')
      fade.addColorStop(.67,'#05032100')
      fade.addColorStop(.79,'#050321be')
      fade.addColorStop(.83,'#050321aa')
      fade.addColorStop(.95,'#05032100')
      c.fillStyle=fade;c.fillRect(0,0,640,320)
    }
    c.restore()
  }
})(globalThis.Riot)
