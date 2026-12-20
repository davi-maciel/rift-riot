// Exercise the actual GPU skinning and lighting normals. Transform feedback
// captures these before rasterization, including the back of every strand.
// A tiny triangle on the far side of a fin need not cover a single pixel.
'use strict'
const open=require('./browser.cjs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')

function inspect(poses){
  const {Sets:S,World,viewStage}=Riot
  const w=new World({c:{}}),rigs=new Map()
  for(let s=0;s<8;s++)for(let i=0;i<24;i++){
    const t=i*2.7
    w.prepare(viewStage(s,t,t,4.3,true))
    for(const b of w.list.cache.values())for(let j=0;j<b.count;j++){
      const r=b.data[j*S.stride+18]
      if(r)rigs.set(b.model.name,r)
    }
  }

  const gl=document.createElement('canvas').getContext('webgl2')
  if(!gl)throw Error('WebGL 2 required for the surface check')
  const program=gl.createProgram()
  for(const [type,source] of [[gl.VERTEX_SHADER,S.solidVertex],[gl.FRAGMENT_SHADER,
    '#version 300 es\nprecision highp float; out vec4 frag;void main(){frag=vec4(0.);}']]){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
  }
  gl.transformFeedbackVaryings(program,['world','N'],gl.INTERLEAVED_ATTRIBS)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.enable(gl.RASTERIZER_DISCARD)
  gl.vertexAttrib4f(3,1,0,0,0);gl.vertexAttrib4f(4,0,1,0,0);gl.vertexAttrib4f(5,0,0,1,0)
  gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2)
  const input=gl.createBuffer(),output=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,input)
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0)
  gl.vertexAttribPointer(1,3,gl.FLOAT,false,32,12)
  gl.vertexAttribPointer(2,2,gl.FLOAT,false,32,24)
  const time=gl.getUniformLocation(program,'clock')
  let triangles=0
  const errors=[]
  for(const [name,rig] of rigs){
    const {vertices,indices}=S.models.get(name).pack(),count=vertices.length/8
    const v=new Float32Array(count*6*poses)
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
    gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,output)
    gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,v.byteLength,gl.STREAM_READ)
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,output)
    gl.beginTransformFeedback(gl.POINTS)
    for(let i=0;i<poses;i++){
      const phase=i*2*Math.PI/poses
      gl.uniform4f(time,phase*3.36,0,0,0)
      gl.vertexAttrib4f(7,0,0,rig,phase)
      gl.drawArrays(gl.POINTS,0,count)
    }
    gl.endTransformFeedback()
    gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,v)
    const failure=gl.getError()
    if(failure)throw Error('GL '+failure+' on '+name)
    let inverted=0,collapsed=0,worst=1,when
    for(let i=0;i<poses;i++){
      const start=i*count*6
      for(let k=0;k<indices.length;k+=3){
        const a=start+indices[k]*6,b=start+indices[k+1]*6,c=start+indices[k+2]*6
        const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
        const u=v[c]-v[a],q=v[c+1]-v[a+1],r=v[c+2]-v[a+2]
        const A=y*r-z*q,B=z*u-x*r,C=x*q-y*u
        const d=A*(v[a+3]+v[b+3]+v[c+3])+B*(v[a+4]+v[b+4]+v[c+4])+C*(v[a+5]+v[b+5]+v[c+5])
        const area=Math.hypot(A,B,C)
        if(!(area>1e-12))collapsed++
        if(!(d>0))inverted++
        if(d/area<worst){worst=d/area;when=[i,k/3]}
        triangles++
      }
    }
    if(inverted||collapsed)errors.push({name,rig,inverted,collapsed,worst,when})
  }
  return {meshes:rigs.size,rigs:[...new Set(rigs.values())],poses,triangles,errors}
}

async function check(){
  const file=process.argv.includes('--portable')?'Rift Riot.html':'index.html'
  const {page,browser}=await open(pathToFileURL(resolve(__dirname,'..',file)).href+'#capture')
  try{
    await page.waitForFunction(()=>!!window.game)
    const result=await page.evaluate(inspect,96)
    console.log(JSON.stringify(result,null,2))
    if(result.meshes<31||result.rigs.length<10||result.errors.length)throw Error('Check the animated surface report')
  }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
