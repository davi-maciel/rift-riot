// One WebGL 2 device per game. All eight arenas share geometry, programs and
// targets. The Ward TV's small, live program is independent of the stage.
'use strict'
;((R)=>{
  const S=R.Sets
  function program(gl,vs,fs,bindings){
    const p=gl.createProgram(),list=[]
    for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const sh=gl.createShader(type)
      gl.shaderSource(sh,src);gl.compileShader(sh)
      gl.attachShader(p,sh);list.push(sh)
    }
    gl.linkProgram(p)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)){
      const messages=list.map(sh=>gl.getShaderInfoLog(sh)).filter(Boolean)
      throw Error('Arena shader failed. '+messages.join(' ')+gl.getProgramInfoLog(p))
    }
    for(const sh of list)gl.deleteShader(sh)
    gl.useProgram(p)
    const uniforms={}
    for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){
      const {name}=gl.getActiveUniform(p,i)
      const u=gl.getUniformLocation(p,name)
      if(name in bindings)gl.uniform1i(u,bindings[name])
      else uniforms[name.replace(/\[0\]$/,'')]=u
    }
    return {p,uniforms}
  }
  function bind(gl,slot,texture){
    gl.activeTexture(gl.TEXTURE0+slot)
    gl.bindTexture(gl.TEXTURE_2D,texture)
  }
  function texture(gl,slot,w,h,format,filter,wrap=gl.CLAMP_TO_EDGE){
    const id=gl.createTexture()
    bind(gl,slot,id)
    const levels=filter===gl.LINEAR_MIPMAP_LINEAR?1+Math.floor(Math.log2(Math.max(w,h))):1
    gl.texStorage2D(gl.TEXTURE_2D,levels,format,w,h)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter===gl.NEAREST?gl.NEAREST:gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap)
    return id
  }
  function target(gl,slot,w,h,{depth=false,format=gl.RGBA8,mips=!depth,check=true}={}){
    const fbo=gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
    const image=texture(gl,slot,w,h,format,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,image,0)
    const z=depth?texture(gl,slot+1,w,h,gl.DEPTH_COMPONENT24,gl.NEAREST):null
    if(z)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,z,0)
    if(check&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Arena framebuffer unavailable')
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    return {fbo,image,z,w,h,slot}
  }
  function shadowMap(gl,w,h){
    const fbo=gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
    const image=texture(gl,6,w,h,gl.DEPTH_COMPONENT24,gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,image,0)
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Light depth target unavailable')
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    return {fbo,image,w,h,slot:6}
  }
  const define=(text,name)=>text.replace('#version 300 es','#version 300 es\n#define '+name)
  function free(gl,obj){
    if(!obj)return
    gl.deleteTexture(obj.image);if(obj.z)gl.deleteTexture(obj.z)
    gl.deleteFramebuffer(obj.fbo)
    if(obj.material)gl.deleteTexture(obj.material)
    if(obj.receive)gl.deleteFramebuffer(obj.receive)
  }
  const surfaces=['main','preview','glow','aerial','halation','scaled']
  function releaseTargets(gl,pool){
    if(pool)for(const name of surfaces)free(gl,pool[name])
  }
  function setupBatch(gl,b){
    const vao=gl.createVertexArray()
    gl.bindVertexArray(vao)
    const {vertices,indices}=b.model
    const surface=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,surface)
    gl.bufferData(gl.ARRAY_BUFFER,vertices,b.model.dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
    for(let i=0;i<3;i++){
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,32,i*12)
    }
    const buffer=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    for(let i=0;i<5;i++){
      gl.enableVertexAttribArray(i+3)
      gl.vertexAttribPointer(i+3,4,gl.FLOAT,false,S.stride*4,i*16)
      gl.vertexAttribDivisor(i+3,1)
    }
    return {vao,surface,buffer,size:0,count:indices.length,type:indices.BYTES_PER_ELEMENT===4?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT}
  }
  class Device{
    constructor(){
      const canvas=this.canvas=document.createElement('canvas')
      const gl=this.gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false})
      if(!gl)throw Error('WebGL 2 unavailable')
      canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true})
      canvas.addEventListener('webglcontextrestored',()=>{
        try{this.setup();this.lost=false}catch(e){this.error=e.message}
      })
      this.setup()
    }
    setup(){
      const {gl}=this
      this.layout=new Map()
      this.main=this.preview=this.glow=this.aerial=this.halation=this.scaled=null
      this.standby=null
      this.cinema=null;this.cinemaError=null;this.lightPass=null
      this.hdr=!!gl.getExtension('EXT_color_buffer_float')
      const inputs=this.inputs={grain:0,paths:1,mirror:2,scatter:3,image:4,depthMap:5,
        blockers:6,aerial:7,bodies:8,actionInk:9,litInk:10,halation:11,material:12,scaled:13,wardFeed:14}
      this.sky=program(gl,define(S.fullscreen,'DOME'),S.sky(),inputs)
      this.mesh=program(gl,S.solidVertex,S.solidFragment,inputs)
      this.effects=program(gl,S.solidVertex,S.particleFragment,inputs)
      this.final=program(gl,S.fullscreen,S.finish,inputs)
      this.present=program(gl,S.fullscreen,S.present,inputs)
      // Values for procedural noise and geodesics. Neither table contains
      // projected artwork. Seed is fixed and independent of the combat RNG.
      let state=0x9ebace5
      const data=new Uint8Array(512*512*2)
      for(let i=0;i<data.length;i++){
        state^=state<<13;state^=state>>>17;state^=state<<5
        data[i]=state&255
      }
      texture(gl,0,512,512,gl.RG8,gl.LINEAR_MIPMAP_LINEAR,gl.REPEAT)
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,512,512,gl.RG,gl.UNSIGNED_BYTE,data)
      gl.generateMipmap(gl.TEXTURE_2D)
      const rays=R.lightPaths()
      texture(gl,1,rays.width,rays.height,gl.RG8,gl.LINEAR)
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,rays.width,rays.height,gl.RG,gl.UNSIGNED_BYTE,rays.data)
      this.wardWidth=256
      this.wardFeed=texture(gl,14,this.wardWidth,128,gl.RGBA8,gl.LINEAR)
      gl.disable(gl.CULL_FACE);gl.disable(gl.DITHER)
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
    }
    cinemaSetup(){
      if(this.cinema)return true
      if(this.cinemaError||this.lost)return false
      const {gl,inputs}=this
      try{
        const depth=program(gl,define(S.solidVertex,'LIGHT_CAMERA'),S.depthOnly,inputs)
        const solid=program(gl,S.solidVertex,define(S.solidFragment,'CINEMA'),inputs)
        const cast=program(gl,S.fullscreen,S.actors,inputs)
        const lamps=program(gl,S.lampVertex,S.lampFragment,inputs)
        const air=program(gl,S.fullscreen,S.air,inputs)
        const bloom=program(gl,S.fullscreen,S.bloom,inputs)
        const display=program(gl,S.fullscreen,define(S.finish,'CINEMA'),inputs)
        this.shadow=shadowMap(gl,2048,1536)
        this.body=texture(gl,8,640,360,gl.RGBA8,gl.LINEAR_MIPMAP_LINEAR)
        this.ink=texture(gl,9,640,360,gl.RGBA8,gl.NEAREST)
        this.cast=target(gl,10,640,360)
        this.cinema={depth,solid,cast,air,bloom,display,lamps}
        return true
      }catch(err){
        this.cinemaError=err.message
        console.warn('Base lighting only.',err.message)
        return false
      }
    }
    resize(displayW,displayH,w,h,lit,paired){
      const {canvas,gl}=this
      const display=this.main&&canvas.width===displayW&&canvas.height===displayH
      const same=display&&this.main.w===w&&this.main.h===h
      if(!paired||!same){releaseTargets(gl,this.standby);this.standby=null}
      if(same&&this.lightPass===lit)return
      // A downshift happens when the GPU is already behind. Synchronous
      // status queries can drain several queued frames at this exact point.
      // The same formats have worked at a larger size on this display.
      // Validate every new display, pipeline and increase in dimensions.
      const check=!(display&&!paired&&this.lightPass===lit&&w<this.main.w&&h<=this.main.h)
      // A/B playback switches pipelines twice per tick. Keep one set of
      // targets per format while comparing, then release the inactive set.
      // Base keeps its original 8-bit clipping and Cinema keeps HDR.
      if(same&&paired){
        const parked=this.standby
        this.standby=Object.fromEntries(surfaces.map(k=>[k,this[k]]))
        if(parked){
          Object.assign(this,parked)
          this.lightPass=lit
          for(const name of surfaces){
            const t=this[name]
            if(t)bind(gl,t.slot,t.image)
          }
          bind(gl,5,this.main.z)
          if(lit)bind(gl,12,this.main.material)
          return
        }
      }else releaseTargets(gl,this)
      for(const name of surfaces)this[name]=null
      if(canvas.width!==displayW)canvas.width=displayW
      if(canvas.height!==displayH)canvas.height=displayH
      if(!display&&(gl.drawingBufferWidth!==displayW||gl.drawingBufferHeight!==displayH))throw Error('Insufficient GPU memory for requested display size')
      if(w<displayW)this.scaled=target(gl,13,w,h,{mips:false,check})
      const format=this.hdr&&lit?gl.RGBA16F:gl.RGBA8
      this.main=target(gl,4,w,h,{depth:true,format,check})
      const width=Math.min(800,Math.ceil(w/2)),height=Math.ceil(width*h/w)
      const half=slot=>target(gl,slot,width,height,{format,check})
      this.preview=half(2)
      this.glow=half(3)
      if(lit){
        const targetImage=this.main
        gl.bindFramebuffer(gl.FRAMEBUFFER,targetImage.fbo)
        targetImage.material=texture(gl,12,w,h,gl.RGBA8,gl.NEAREST)
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,targetImage.material,0)
        if(check&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Surface properties unavailable')
        // Blend light into the existing HDR colour attachment with the
        // normal and depth buffers both detached, ready to be sampled.
        targetImage.receive=gl.createFramebuffer()
        gl.bindFramebuffer(gl.FRAMEBUFFER,targetImage.receive)
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,targetImage.image,0)
        gl.bindFramebuffer(gl.FRAMEBUFFER,null)
        this.halation=half(11)
        this.aerial=target(gl,7,Math.ceil(width*.6),Math.ceil(height*.6),{format,mips:false,check})
      }
      this.lightPass=lit
      gl.viewport(0,0,w,h)
    }
    use(prog,params){
      const {gl}=this
      gl.useProgram(prog.p)
      for(const name in prog.uniforms){
        const u=prog.uniforms[name],a=params[name]
        if(name==='district')gl.uniform1i(u,a)
        else if(a.length===3)gl.uniform3fv(u,a)
        else gl.uniform4fv(u,a)
      }
    }
    copy(dst){
      const {gl,main}=this
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,dst.fbo)
      gl.blitFramebuffer(0,0,main.w,main.h,0,0,dst.w,dst.h,gl.COLOR_BUFFER_BIT,gl.LINEAR)
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,main.fbo)
      bind(gl,dst.slot,dst.image)
      gl.generateMipmap(gl.TEXTURE_2D)
    }
    drawTarget(target,program,params,mips=false){
      const {gl}=this
      gl.bindFramebuffer(gl.FRAMEBUFFER,target.fbo);gl.viewport(0,0,target.w,target.h)
      gl.bindVertexArray(null)
      this.use(program,params)
      gl.drawArrays(gl.TRIANGLES,0,3)
      if(mips){bind(gl,target.slot,target.image);gl.generateMipmap(gl.TEXTURE_2D)}
    }
    upload(scene){
      // There can be two batches of the same shape, one above the water
      // and another in the foreground. Each keeps its buffer for reuse by
      // both the light camera and the main camera.
      const {gl}=this
      let triangles=0,instances=0,calls=0
      for(const [key,b] of scene.cache){
        if(!b.count)continue
        let mesh=this.layout.get(key)
        if(!mesh){mesh=setupBatch(gl,b);this.layout.set(key,mesh)}
        else if(b.model.dynamic){
          // Shadows, reflections and the color pass all consume this pose.
          gl.bindBuffer(gl.ARRAY_BUFFER,mesh.surface)
          gl.bufferSubData(gl.ARRAY_BUFFER,0,b.model.vertices)
        }
        gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer)
        if(mesh.size<b.data.byteLength){
          mesh.size=b.data.byteLength;gl.bufferData(gl.ARRAY_BUFFER,mesh.size,gl.DYNAMIC_DRAW)
        }
        gl.bufferSubData(gl.ARRAY_BUFFER,0,b.data,0,b.count*S.stride)
        triangles+=mesh.count*b.count/3;instances+=b.count;calls++
      }
      this.stats={triangles,instances,calls}
    }
    drawBatch(scene,pass){
      const {gl}=this
      for(const [key,b] of scene.cache){
        if(!b.count||b.pass!==pass)continue
        const mesh=this.layout.get(key)
        gl.bindVertexArray(mesh.vao)
        gl.drawElementsInstanced(gl.TRIANGLES,mesh.count,mesh.type,0,b.count)
      }
    }
    sunPass(scene,params){
      const {gl,shadow}=this
      gl.bindFramebuffer(gl.FRAMEBUFFER,shadow.fbo)
      gl.viewport(0,0,shadow.w,shadow.h)
      gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.34,3)
      this.use(this.cinema.depth,params)
      this.drawBatch(scene,0);this.drawBatch(scene,2)
      gl.disable(gl.POLYGON_OFFSET_FILL);gl.disable(gl.DEPTH_TEST)
    }
    pointPass(params){
      const {gl,main}=this
      gl.drawBuffers([gl.COLOR_ATTACHMENT0])
      if(!params.film[0])return
      gl.bindFramebuffer(gl.FRAMEBUFFER,main.receive)
      gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE,gl.ONE)
      gl.bindVertexArray(null)
      this.use(this.cinema.lamps,params)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,params.film[0])
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
      gl.enable(gl.DEPTH_TEST)
      gl.bindFramebuffer(gl.FRAMEBUFFER,main.fbo)
    }
    inkPass(layers,params){
      const {gl}=this
      // Both textures are top row first. Keep ordinary non-premultiplied
      // colour here so the final pass can use exact texelFetch at any size.
      bind(gl,8,this.body)
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,layers.body)
      gl.generateMipmap(gl.TEXTURE_2D)
      bind(gl,9,this.ink)
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,layers.action)
      this.drawTarget(this.cast,this.cinema.cast,params,true)
    }
    render(scene,w,h,params,lit=false,layers=null,split=false){
      const {gl}=this
      if(this.lost||gl.isContextLost())return null
      const sw=Math.min(w,scene.w.p.stageWidth||w),sh=Math.round(h*sw/w)
      this.resize(w,h,sw,sh,lit,split||scene.w.p.paired)
      params.windowPx[0]=sw;params.windowPx[1]=sh;params.windowPx[3]=0
      params.optics[2]=this.scaled?1:0;params.optics[3]=layers&&lit?1:0
      this.upload(scene)
      // The base and cinema halves of a split-screen draw share one upload.
      // This is a display surface in the scene, so its light, rain occlusion
      // and reflection go through the same passes as every other sign.
      const world=scene.w
      if(world.s===2&&world.reveal&&R.broadcastFeed&&(!lit||!split)){
        const image=R.broadcastFeed(world.p.img,world.g,R.broadcastStyle,world.low,world.ward)
        if(image.width!==this.wardWidth){
          gl.deleteTexture(this.wardFeed)
          this.wardWidth=image.width
          this.wardFeed=texture(gl,14,image.width,image.height,gl.RGBA8,gl.LINEAR)
        }else bind(gl,14,this.wardFeed)
        gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,image)
      }
      this.stats.width=sw;this.stats.height=sh;this.stats.cinema=lit
      if(lit){
        this.sunPass(scene,params)
        if(layers)this.inkPass(layers,params)
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.main.fbo)
      gl.viewport(0,0,sw,sh)
      gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST)
      for(let pass=0;pass<4;pass++){
        if(pass===2){
          // Only this frame's reflection is valid. Before the copy the
          // texture still holds the previous camera (or a different arena).
          this.copy(this.preview)
          params.windowPx[3]=1
        }
        if(pass&1){gl.enable(gl.BLEND);gl.depthMask(false)}
        else{gl.disable(gl.BLEND);gl.depthMask(true)}
        if(lit&&!(pass&1)){
          gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])
          gl.clearBufferfv(gl.COLOR,1,[0,0,0,0])
        }
        this.use(pass&1?this.effects:lit?this.cinema.solid:this.mesh,params)
        this.drawBatch(scene,pass)
        if(pass===0){
          // Expensive sky rays are visible only where the first solid
          // pass left the far plane clear. Resolve them before particles
          // and the reflection capture so both still see the entire sky.
          if(lit)gl.drawBuffers([gl.COLOR_ATTACHMENT0])
          gl.depthFunc(gl.EQUAL)
          this.drawTarget(this.main,this.sky,params)
          gl.depthFunc(gl.LESS)
        }
        if(lit&&!(pass&1))this.pointPass(params)
      }
      gl.disable(gl.BLEND);gl.depthMask(true);gl.disable(gl.DEPTH_TEST)
      this.copy(this.glow)
      if(lit){
        this.drawTarget(this.halation,this.cinema.bloom,params,true)
        this.drawTarget(this.aerial,this.cinema.air,params)
      }
      const display={fbo:null,w,h}
      this.drawTarget(this.scaled||display,lit?this.cinema.display:this.final,params)
      if(this.scaled)this.drawTarget(display,this.present,params)
      return this.canvas
    }
  }
  S.Device=Device
})(globalThis.Riot)
