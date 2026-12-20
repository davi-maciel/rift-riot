// Offline viewer only. Reuse the posed buffers and the game's actual
// vertex shader, including its skinning. No picking work in a fight.
'use strict'
;((R)=>{
  const S=R.Sets,$=s=>document.querySelector(s)
  const finishes=Object.fromEntries(Object.entries(S.MAT).map(([name,key])=>[key,name.toLowerCase()]))
  const label=name=>name.replace(/([a-z])([A-Z0-9])/g,'$1 $2').replace(/^./,c=>c.toUpperCase())
  const list=$('#meshes'),caption=$('#part'),copies=$('#copies'),clear=$('#clear'),locate=$('#locate')
  const empty='Click a solid part or choose a mesh'
  let selection=null,request=null,cache,menu=''
  function reset(){
    request=selection=null
    list.value=''
    setCaption(empty)
  }
  function setCaption(text,n=0){
    if(caption.textContent!==text)caption.textContent=text
    locate.hidden=clear.hidden=!selection
    copies.hidden=n<2||!selection||selection.all
    if(!copies.hidden&&copies.textContent!=='All '+n)copies.textContent='All '+n
  }
  function update(items,stage){
    const names=Array.from(items.keys()).sort()
    const key=stage+' '+names.join(',')
    if(menu===key)return
    menu=key
    const index=R.study.meshes[stage],others=Object.keys(index).filter(k=>!items.has(k))
    list.replaceChildren(new Option(Object.keys(index).length+' stage meshes',''))
    for(const [title,keys] of [['This shot',names],['Other shots',others]]){
      if(!keys.length)continue
      const group=document.createElement('optgroup')
      group.label=title
      for(const name of keys){
        const option=new Option(label(name),name)
        option.title=name
        group.append(option)
      }
      list.append(group)
    }
    list.value=selection?.name||''
  }
  function setup(gpu){
    const {gl}=gpu
    const program=gl.createProgram()
    const vertex=S.solidVertex.replace('void main(){',`
      uniform highp int first;
      uniform highp vec4 crop;
      flat out highp int number;
      void pose(){
        number=first+gl_InstanceID;
    `)+`
      void main(){
        pose();
        gl_Position.xy=gl_Position.xy*crop.xy+gl_Position.w*crop.zw;
      }`
    const fragment=`#version 300 es
      precision highp float;
      precision highp int;
      uniform int phase,solo;
      flat in int number;
      out vec4 color;
      void main(){
        if(phase==0){
          color=vec4(float(number&255),float((number>>8)&255),0.,255.)/255.;
          return;
        }
        if(solo>0&&number!=solo)discard;
        if(phase==1){
          float stripe=step(.5,fract((gl_FragCoord.x-gl_FragCoord.y)/12.));
          color=vec4(vec3(.98,.52,.03)*(.25+.75*stripe),1.);
        }else{
          color=vec4(.03,.8,1.,1.);
        }
      }`
    for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(kind)
      gl.shaderSource(shader,source)
      gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    const uniform=name=>gl.getUniformLocation(program,name)
    const w=1600,h=900,fbo=gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
    for(const [slot,type] of [[gl.COLOR_ATTACHMENT0,gl.RGBA8],[gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24]]){
      const buffer=gl.createRenderbuffer()
      gl.bindRenderbuffer(gl.RENDERBUFFER,buffer)
      gl.renderbufferStorage(gl.RENDERBUFFER,type,w,h)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,slot,gl.RENDERBUFFER,buffer)
    }
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Inspection buffer unavailable')
    gl.bindRenderbuffer(gl.RENDERBUFFER,null)
    return {layout:gpu.layout,program,w,h,fbo,first:uniform('first'),solo:uniform('solo'),crop:uniform('crop'),
      phase:uniform('phase'),cam:uniform('cam'),clock:uniform('clock')}
  }
  function show(world,ctx,box,width,probe){
    const {gpu,list:scene,params}=world
    if(!gpu||gpu.lost||world.fallback){
      reset();setCaption('Mesh inspection needs WebGL 2');return
    }
    const {gl,layout}=gpu,items=new Map(),rows=[]
    // Light quads aren't physical parts. Keep glass and tractor volumes
    // in the menu, but let a click through glass reach the pilot.
    let first=1
    for(const pass of [0,2,1,3])for(const [key,b] of scene.cache){
      if(!b.count||b.pass!==pass||b.model.name==='light')continue
      const name=b.model.name
      if(!items.has(name))items.set(name,{count:0,model:b.model})
      const item=items.get(name)
      rows.push({key,b,first,name,offset:item.count})
      item.count+=b.count
      first+=b.count
    }
    if(!probe){
      update(items,world.s)
      if(selection&&!items.has(selection.name))reset()
      if(!request&&!selection)return
    }
    if(first>=65536)throw Error('Too many pieces for inspection')
    const prev=gl.isEnabled(gl.DITHER)
    try{
      if(!cache||cache.layout!==layout)cache=setup(gpu)
      const a=cache,{w,h}=a
      gl.disable(gl.DITHER);gl.disable(gl.BLEND)
      gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS)
      gl.useProgram(a.program)
      gl.bindFramebuffer(gl.FRAMEBUFFER,a.fbo)
      gl.clearBufferfv(gl.COLOR,0,[0,0,0,1]);gl.clear(gl.DEPTH_BUFFER_BIT)
      // Use the same cropped frustum as the two-camera desk. Move
      // and scale the projection without shifting the animation clock.
      const [x,y,bw,bh]=box.map(n=>n/width)
      // Zoom in clip space, even on devices with a 4096px viewport limit.
      gl.viewport(0,0,w,h)
      gl.uniform4f(a.crop,1/bw,9/16/bh,(1-2*x-bw)/bw,(2*y+bh-9/16)/bh)
      gl.uniform4fv(a.cam,params.cam);gl.uniform4fv(a.clock,params.clock)
      function batch(row){
        const mesh=layout.get(row.key)
        gl.bindVertexArray(mesh.vao)
        gl.uniform1i(a.first,row.first)
        gl.drawElementsInstanced(gl.TRIANGLES,mesh.count,mesh.type,0,row.b.count)
      }
      gl.uniform1i(a.phase,0)
      for(const row of rows)if(!(row.b.pass&1))batch(row)
      if(probe)return probe(gl,w,h,rows,name=>{
        gl.clearBufferfv(gl.COLOR,0,[0,0,0,1]);gl.clear(gl.DEPTH_BUFFER_BIT)
        for(const row of rows)if(row.name===name)batch(row)
      })
      if(request){
        const pixel=new Uint8Array(4)
        const at=(v,span)=>Math.max(0,Math.min(span-1,Math.floor(v*span)))
        gl.readPixels(at(request[0],w),at(1-request[1],h),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        const id=pixel[0]+256*pixel[1],row=rows.find(r=>id>=r.first&&id<r.first+r.b.count)
        request=null
        if(!row){reset();setCaption('Sky or light. Choose a solid surface.');return}
        const index=id-row.first
        selection={name:row.name,key:row.key,index,all:false,count:row.b.count,
          finish:row.b.data[index*S.stride+15]}
        list.value=row.name
      }
      const {name,key,index,finish}=selection
      const row=rows.find(r=>r.key===key),item=items.get(name)
      // Instances can leave the scene as the stage travels. On a change
      // in the batch, show the whole family instead of jumping to a neighbor.
      if(!row||row.b.count!==selection.count||row.b.data[index*S.stride+15]!==finish)selection.all=true
      const {all}=selection
      const title=all?(item.count===1?'1 copy':item.count+' copies'):
        (row.offset+index+1)+' of '+item.count+' · '+(finishes[finish]||'paint')
      setCaption(title+' · '+(item.model.indices.length/3).toLocaleString('en-US')+' triangles'+
        (all&&item.count>1?' each':''),item.count)
      gl.uniform1i(a.solo,all?0:row.first+index)
      gl.clearBufferfv(gl.COLOR,0,[0,0,0,1])
      gl.depthMask(false)
      for(const phase of [1,2]){
        // The solid cyan surface replaces the striped silhouette exactly
        // where the selected instance is visible to the original camera.
        gl.depthFunc(phase===1?gl.ALWAYS:gl.LEQUAL)
        gl.uniform1i(a.phase,phase)
        if(all){for(const r of rows)if(r.name===name)batch(r)}
        else batch(row)
      }
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null)
      gl.blitFramebuffer(0,0,w,h,0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.COLOR_BUFFER_BIT,gl.LINEAR)
      const dst=ctx.canvas
      ctx.save()
      ctx.fillStyle='#03051c65';ctx.fillRect(0,0,dst.width,dst.height)
      ctx.globalCompositeOperation='screen'
      ctx.drawImage(gl.canvas,0,0,dst.width,dst.height)
      ctx.restore()
    }finally{
      gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
      gl.depthMask(true);gl.depthFunc(gl.LESS);gl.disable(gl.DEPTH_TEST)
      if(prev)gl.enable(gl.DITHER)
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
      gl.useProgram(null)
    }
  }
  function attach(redraw,frame){
    copies.onclick=()=>{if(selection){selection.all=true;redraw()}}
    clear.onclick=()=>{reset();redraw()}
    locate.onclick=()=>{if(selection)frame(selection.name)}
    list.onfocus=()=>redraw(false)
    list.onchange=()=>{
      if(list.selectedOptions[0]?.parentNode.label==='Other shots'){
        frame(list.value)
        return
      }
      resetSelection(list.value)
      redraw()
    }
  }
  function resetSelection(name){
    reset()
    if(name){list.value=name;selection={name,all:true}}
  }
  R.study.inspector={reset,attach,show,select:resetSelection,pick:(x,y)=>{request=[x,y]}}
})(globalThis.Riot)
