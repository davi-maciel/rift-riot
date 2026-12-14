// One WebGL 2 device per game. All eight arenas share geometry, programs and
// targets. Animated instances update their transforms without uploading art.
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
      else uniforms[name]=u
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
  function target(gl,slot,w,h,depth=false){
    const fbo=gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
    const image=texture(gl,slot,w,h,gl.RGBA8,depth?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,image,0)
    const z=depth?texture(gl,slot+1,w,h,gl.DEPTH_COMPONENT24,gl.NEAREST):null
    if(z)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,z,0)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Arena framebuffer unavailable')
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    return {fbo,image,z,w,h,slot}
  }
  function free(gl,obj){
    if(!obj)return
    gl.deleteTexture(obj.image);if(obj.z)gl.deleteTexture(obj.z)
    gl.deleteFramebuffer(obj.fbo)
  }
  function setupBatch(gl,b){
    const vao=gl.createVertexArray()
    gl.bindVertexArray(vao)
    const {vertices,indices}=b.model
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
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
    return {vao,buffer,size:0,count:indices.length,type:indices.BYTES_PER_ELEMENT===4?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT}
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
      this.main=this.preview=this.glow=null
      const inputs={grain:0,paths:1,mirror:2,scatter:3,image:4,depthMap:5}
      this.sky=program(gl,S.fullscreen,S.sky(),inputs)
      this.mesh=program(gl,S.solidVertex,S.solidFragment,inputs)
      this.effects=program(gl,S.solidVertex,S.particleFragment,inputs)
      this.final=program(gl,S.fullscreen,S.finish,inputs)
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
      gl.disable(gl.CULL_FACE);gl.disable(gl.DITHER)
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
    }
    resize(w,h){
      const {canvas,gl}=this
      if(this.main&&canvas.width===w&&canvas.height===h)return
      free(gl,this.main);free(gl,this.preview);free(gl,this.glow)
      if(canvas.width!==w)canvas.width=w
      if(canvas.height!==h)canvas.height=h
      if(gl.drawingBufferWidth!==w||gl.drawingBufferHeight!==h)throw Error('Insufficient GPU memory for requested display size')
      this.main=target(gl,4,w,h,true)
      const width=Math.min(800,Math.ceil(w/2)),height=Math.ceil(width*h/w)
      this.preview=target(gl,2,width,height)
      this.glow=target(gl,3,width,height)
      gl.viewport(0,0,w,h)
    }
    use(prog,params){
      const {gl}=this
      gl.useProgram(prog.p)
      for(const name in prog.uniforms){
        const u=prog.uniforms[name],a=params[name]
        if(name==='district')gl.uniform1i(u,a)
        else if(a.length===4)gl.uniform4fv(u,a)
        else gl.uniform3fv(u,a)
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
    render(scene,w,h,params){
      const {gl}=this
      if(this.lost||gl.isContextLost())return null
      this.resize(w,h)
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.main.fbo)
      gl.bindVertexArray(null)
      gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND)
      this.use(this.sky,params)
      gl.drawArrays(gl.TRIANGLES,0,3)
      gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST)
      let triangles=0,instances=0,calls=0
      for(let pass=0;pass<4;pass++){
        if(pass===2)this.copy(this.preview)
        if(pass&1){gl.enable(gl.BLEND);gl.depthMask(false)}
        else{gl.disable(gl.BLEND);gl.depthMask(true)}
        this.use(pass&1?this.effects:this.mesh,params)
        for(const b of scene.cache.values()){
          if(!b.count||b.pass!==pass)continue
          let mesh=this.layout.get(b.model)
          if(!mesh){mesh=setupBatch(gl,b);this.layout.set(b.model,mesh)}
          gl.bindVertexArray(mesh.vao)
          gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer)
          if(mesh.size<b.data.byteLength){
            mesh.size=b.data.byteLength;gl.bufferData(gl.ARRAY_BUFFER,mesh.size,gl.DYNAMIC_DRAW)
          }
          gl.bufferSubData(gl.ARRAY_BUFFER,0,b.data,0,b.count*S.stride)
          gl.drawElementsInstanced(gl.TRIANGLES,mesh.count,mesh.type,0,b.count)
          triangles+=mesh.count*b.count/3;instances+=b.count;calls++
        }
      }
      this.stats={triangles,instances,calls}
      gl.disable(gl.BLEND);gl.depthMask(true);gl.disable(gl.DEPTH_TEST)
      this.copy(this.glow)
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindVertexArray(null)
      this.use(this.final,params)
      gl.drawArrays(gl.TRIANGLES,0,3)
      return this.canvas
    }
  }
  S.Device=Device
})(globalThis.Riot)
